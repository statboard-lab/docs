/**
 * StatBoard Edu — Automated Official Quote PDF Generator & Mailer (Google Apps Script, Rev. 2)
 *
 * Security & Compliance:
 *   - Japan Domestic Only 4-layer hard enforcement (CE/UKCA/FCC non-certified):
 *     Rejects any non-JP region, invalid prefecture/postalCode, missing legal pledges,
 *     or overseas shipping/export keywords with { ok: false, code: "REGION_RESTRICTED" }
 *     BEFORE PDF generation, email dispatch, or spreadsheet logging.
 *   - Server-side authoritative pricing & Class-10/20 Pack breakdown (< 100,000 JPY unit price).
 *   - Placeholder/dummy issuer info suppression (never prints T0000000000000 / 000-0000 / .example).
 *
 * Endpoints:
 *   GET  -> Health check JSON: { ok: true, service: "StatBoard Quote Mailer", ... }
 *   POST -> Validates domestic compliance, recalculates prices, generates A4 PDF,
 *           emails customer & admin via GmailApp, logs to Spreadsheet ("Quotes").
 */

var PREFECTURES_47 = [
  '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県',
  '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
  '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県',
  '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県',
  '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県',
  '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県',
  '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県'
];

var OVERSEAS_DIRECT_JP_KEYWORDS = [
  '海外発送', '国外発送', '海外送付', '国外送付', '海外配送', '国外配送',
  '海外使用', '国外使用', '海外持ち出し', '国外持ち出し', '輸出',
  '国外へ', '海外へ', '台湾へ', '韓国へ', '中国へ',
  '転送サービス', '転送コム', 'バイイー'
];

var DEALER_MIN_SUBTOTAL_EX_TAX = 50000;

// English direct overseas terms: "export" is matched ONLY in overseas/customs context (never "CSV export" / "data export").
var OVERSEAS_DIRECT_EN_REGEX = /\b(overseas|international\s+shipping|ship(?:ping)?\s+(?:abroad|overseas|to\s+(?:usa|u\.s\.a\.?|us|uk|u\.k\.|eu|europe|china|korea|taiwan|canada|australia|germany|france|singapore|hong\s+kong|india|switzerland))|outside\s+japan|export(?:ing|ed)?\s+(?:to|from\s+japan|outside|abroad|overseas|control|license|declaration)|re-?export|for\s+export|freight\s+forwarder|tenso|buyee|worldshopping|zenmarket)\b/i;

var OVERSEAS_COUNTRY_JP_KEYWORDS = [
  'アメリカ', '米国', 'イギリス', '英国', 'ヨーロッパ', '欧州',
  'ドイツ', 'フランス', 'イタリア', 'スペイン', 'オランダ', 'スイス',
  'スウェーデン', 'カナダ', 'オーストラリア', 'シンガポール', '香港',
  '台湾', '韓国', '中国'
];

var OVERSEAS_COUNTRY_JP_DIRECT_REGEX = /(アメリカ|米国|イギリス|英国|ヨーロッパ|欧州|ドイツ|フランス|イタリア|スペイン|オランダ|スイス|スウェーデン|カナダ|オーストラリア|シンガポール|香港|台湾|韓国|中国)(?:へ|に発送|に送|に配送|に納品|で使用|で利用|での使用|での利用|向け|宛|在住|駐在|出張|留学|現地)/;

var OVERSEAS_COUNTRY_EN_REGEX = /\b(usa|u\.s\.a\.?|united\s+states|united\s+kingdom|uk|u\.k\.|europe|european\s+union|eea|germany|france|italy|spain|netherlands|switzerland|sweden|norway|canada|australia|new\s+zealand|singapore|south\s+korea|korea|china|taiwan|hong\s+kong|india)\b/i;
var OVERSEAS_EU_STRICT_REGEX = /\b(?:EU\b|E\.U\.(?![A-Za-z0-9_]))/;
var OVERSEAS_CONTEXT_REGEX = /(発送|送付|配送|納品|出荷|転送|持ち出|持出|使用|利用|運用|滞在|留学|赴任|出張|現地|宛|直送|ship|shipping|deliver|delivery|send|forward|address|destination|use\s+in|used\s+in|bring\s+to|take\s+to|ship\s+to|located\s+in|based\s+in)/i;

var PLACEHOLDER_PATTERNS = [
  /T0{6,}/i,
  /000-0000/,
  /\.example\b/i,
  /正式販売開始時/,
  /公開/,
  /未設定/,
  /準備中/,
  /登録予定/,
  /正式記載/,
  /プレースホルダ/,
  /設定してください/,
  /開業届出後/,
  /本番アドレスへ置換/,
  /未入力/
];

var CONFIG = {
  // 空欄のままにすると、このスクリプトが紐づくスプレッドシートを自動使用します。
  SPREADSHEET_ID: '',
  SHEET_NAME: 'Quotes',

  // 管理者控え通知先メールアドレス（空欄時はデプロイ実行ユーザーの Gmail を使用）
  ADMIN_EMAIL: '',

  // 税率・有効期限・送料ルール（data/site-content.json の quoteConfig と一致させること）
  TAX_RATE: 0.10,
  VALID_DAYS: 30,
  FREE_SHIPPING_THRESHOLD: 50000,
  STANDARD_SHIPPING_FEE: 850,

  // レート制限（連打・スパム防止）
  RATE_LIMIT_WINDOW_SEC: 60,
  RATE_LIMIT_MAX_PER_EMAIL: 3,
  RATE_LIMIT_MAX_GLOBAL: 20,

  // 見積件名・公式サイト URL・発行元情報（実運用前に正式な事業者情報へ書き換えてください）
  // ※空欄やダミー番号（T0000... / 000-0000 / .example）は自動非表示になります。
  SUBJECT: 'StatBoard Edu（SB-EDU-20）御見積書',
  SITE_URL: 'https://statboard-lab.github.io/docs/',
  ISSUER: {
    companyName: 'StatBoard Lab',
    representative: '',
    postalCode: '',
    address: '',
    email: '',
    phone: '',
    invoiceNumber: '',
    bankInfo: '',
    stampText: 'StatBoard\nLab'
  },

  // サーバー側正規価格マスタ（クライアント送信の単価は無視し、必ずこちらで再計算）
  CATALOG: {
    'SB-EDU-20-CORE': {
      name: 'StatBoard Edu Core',
      unit: '台',
      unitPriceExTax: 16800,
      leadTime: '受注後 5–10 営業日（在庫時 3 営業日以内）',
      leadTimeMaxDays: 10,
      description: '本体（裸基板＋M3 10 mm 樹脂スペーサ）＋個別校正表・安全チェックリスト。'
    },
    'SB-EDU-20-KIT': {
      name: 'StatBoard Edu Kit',
      unit: '台',
      unitPriceExTax: 19800,
      leadTime: '受注後 5–10 営業日（在庫時 3 営業日以内）',
      leadTimeMaxDays: 10,
      description: 'Edu Core 一式＋3 芯シールド線＋USB-A to C ケーブル＋クイックスタートガイド。'
    },
    'SB-EDU-20-4P': {
      name: 'StatBoard Edu Lab 4-Pack',
      unit: 'セット',
      unitPriceExTax: 72000,
      leadTime: '受注後 10–14 営業日',
      leadTimeMaxDays: 14,
      description: 'Edu Kit × 4 台＋4 ポート USB ハブ（バスパワーまたは国内菱形 PSE 取得済品）。'
    },
    'SB-EDU-20-10P': {
      name: 'StatBoard Edu Class-10 Pack',
      unit: 'セット',
      unitPriceExTax: 176000,
      leadTime: '受注後 14–21 営業日',
      leadTimeMaxDays: 21,
      description: 'Edu Kit × 10 台＋10 台収納用保護ケース（消耗品費区分・明細分離対応）。'
    },
    'SB-EDU-20-20P': {
      name: 'StatBoard Edu Class-20 Pack',
      unit: 'セット',
      unitPriceExTax: 338000,
      leadTime: '受注後 21–30 営業日',
      leadTimeMaxDays: 30,
      description: 'Edu Kit × 20 台＋保守用予備基板 1 台＋20 台収納用保護ケース（全行単価 10 万円未満・明細分離対応）。'
    }
  },

  // Class-10 / Class-20 Pack 大学・公費会計向け明細分離マスタ（全行単価 10 万円未満）
  PACK_SPLITS: {
    'SB-EDU-20-10P': [
      {
        sku: 'SB-EDU-20-KIT-C10',
        name: 'StatBoard Edu Kit 本体（Class-10 Pack 内訳）',
        unit: '台',
        qtyPerPack: 10,
        unitPriceExTax: 16800,
        description: 'Edu Kit 構成一式（10 万円未満・消耗品費区分明細分離）'
      },
      {
        sku: 'SB-CASE-10',
        name: '10台収納用保護ケース',
        unit: '式',
        qtyPerPack: 1,
        unitPriceExTax: 8000,
        description: '番号管理（#01–#10）仕切り付き専用収納ケース'
      }
    ],
    'SB-EDU-20-20P': [
      {
        sku: 'SB-EDU-20-KIT-C20',
        name: 'StatBoard Edu Kit 本体（Class-20 Pack 内訳）',
        unit: '台',
        qtyPerPack: 20,
        unitPriceExTax: 16000,
        description: 'Edu Kit 構成一式（10 万円未満・消耗品費区分明細分離）'
      },
      {
        sku: 'SB-EDU-20-SPARE',
        name: '保守用予備基板（StatBoard Edu Core 相当）',
        unit: '台',
        qtyPerPack: 1,
        unitPriceExTax: 10000,
        description: 'Class-20 Pack 専用 保守用予備基板（本体・個別校正表付）'
      },
      {
        sku: 'SB-CASE-20',
        name: '20台収納用保護ケース',
        unit: '式',
        qtyPerPack: 1,
        unitPriceExTax: 8000,
        description: '番号管理（#01–#20）仕切り付き専用収納ケース'
      }
    ]
  },

  // 有償・無償オプション正規マスタ
  OPTIONS_CATALOG: {
    'opt-spe-starter': {
      sku: 'SB-OPT-SPE10',
      label: 'SPE 電極スターターセット（専用クリップアダプタ＋改質カーボン SPE 10 枚）',
      unit: 'セット',
      unitPriceExTax: 9000,
      quantifiable: true,
      note: '専用 3 電極クリップアダプタ＋2.54 mm ピッチ改質カーボン SPE（WE φ4 mm・Ag/AgCl 参照極）× 10 枚＋StatBoard Edu 接続色対応ガイド同梱'
    },
    'opt-academic-3docs': {
      sku: 'SB-DOC-3SET',
      label: '公費・法人検収用 3 点書類（紙原本：見積書・納品書・請求書）同梱希望',
      unit: '式',
      unitPriceExTax: 0,
      quantifiable: false,
      note: '無償対応（PDF 版は全件発行）'
    }
  },

  DEFAULT_REMARKS: [
    '【販売地域制限】日本国内限定販売。CE / UKCA / FCC 未取得のため、国外発送・輸出・持ち出し・転売は承れません。',
    '【標準構成・原産国】裸基板＋M3 10 mm 樹脂スペーサ（防滴・防水非対応、水濡れ厳禁）。原産国表示：PCB/SMT 中国（JLCPCB）／最終組立・校正 日本。',
    '【納期・発送】納期目安は正式発注書受領後またはご入金確認後を起算日とします。複数品目をご注文の場合は全品揃い次第の一括発送となります。',
    '【お支払い・振込手数料】全モデルで大学・高専・公的研究機関の公費後払い、民間企業の法人請求書払い（検収後末締め翌月末）、商社・生協経由（合計税抜 50,000 円以上）に対応します。銀行振込手数料はお客様（貴機関）ご負担となります（公費規定により別扱いが必要な場合は事前ご相談ください）。',
    '【消費税・用途】消費税は 10%（送料含む課税対象額に対し 1 円未満切捨て）で算出。教育・基礎研究および個人の学習・実験用途専用であり、医療・診断用途には使用できません。'
  ]
};

/**
 * Health check endpoint (GET)
 */
function doGet(e) {
  return jsonResponse_({
    ok: true,
    service: 'StatBoard Quote Mailer',
    version: '2.0.0',
    regionPolicy: 'JAPAN_DOMESTIC_ONLY',
    timestamp: new Date().toISOString()
  });
}

/**
 * Quote submission endpoint (POST, Content-Type: text/plain;charset=utf-8)
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  var locked = false;

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, code: 'BAD_REQUEST', error: 'リクエスト本文が空です。' });
    }

    var payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (_parseErr) {
      return jsonResponse_({ ok: false, code: 'BAD_REQUEST', error: 'JSON 形式が不正です。' });
    }

    // 入力検証・日本国内限定 4 層ハード拒否・サーバー側正規再計算
    var validated = validateAndBuildQuote_(payload);
    if (!validated.ok) {
      var errRes = {
        ok: false,
        code: validated.code || 'VALIDATION_ERROR',
        error: validated.error
      };
      if (validated.field) errRes.field = validated.field;
      if (validated.keyword) errRes.keyword = validated.keyword;
      return jsonResponse_(errRes);
    }

    // レート制限（排他ロック付き）
    locked = lock.tryLock(10000);
    if (!locked) {
      return jsonResponse_({ ok: false, code: 'BUSY', error: '現在リクエストが集中しています。少し時間を置いて再度お試しください。' });
    }

    var rateCheck = checkAndRecordRateLimit_(validated.quote.recipient.email);
    if (!rateCheck.allowed) {
      return jsonResponse_({ ok: false, code: 'RATE_LIMITED', error: rateCheck.reason });
    }

    var quote = validated.quote;

    // 正式 A4 見積書 HTML 生成 -> PDF バイナリ変換
    var pdfHtml = buildQuotePdfHtml_(quote);
    var htmlBlob = Utilities.newBlob(pdfHtml, 'text/html', quote.quoteNumber + '.html');
    var pdfBlob = htmlBlob.getAs('application/pdf').setName('御見積書_' + quote.quoteNumber + '.pdf');

    // 1. 消費者へ PDF 添付メール送付
    var issuer = CONFIG.ISSUER;
    var customerSubject = '【御見積書送付】' + quote.subject + '（' + quote.quoteNumber + '）';
    var customerBody = buildCustomerEmailBody_(quote);

    var customerMailOpts = {
      attachments: [pdfBlob],
      name: issuer.companyName
    };
    var cleanIssuerEmail = sanitizeIssuerField_(issuer.email);
    if (isValidEmail_(cleanIssuerEmail)) {
      customerMailOpts.replyTo = cleanIssuerEmail;
    }

    GmailApp.sendEmail(
      quote.recipient.email,
      customerSubject,
      customerBody,
      customerMailOpts
    );

    // 2. 管理者へ控え通知メール送付
    var adminEmail = resolveAdminEmail_();
    if (adminEmail && adminEmail.toLowerCase() !== quote.recipient.email.toLowerCase()) {
      var adminSubject = '[Quote Log] ' + quote.quoteNumber + ' / ' + (quote.recipient.organization || quote.recipient.contactName) + ' / ' + formatYen_(quote.totalIncTax);
      var adminBody = buildAdminEmailBody_(quote);
      GmailApp.sendEmail(adminEmail, adminSubject, adminBody, {
        attachments: [pdfBlob],
        name: issuer.companyName + ' Quote System',
        replyTo: quote.recipient.email
      });
    }

    // 3. Google スプレッドシートへ自動記録
    appendQuoteToSheet_(quote);

    return jsonResponse_({
      ok: true,
      quoteNumber: quote.quoteNumber,
      isOfficialQuote: quote.isOfficialQuote,
      issuedDateStr: quote.issuedDateStr,
      validUntilStr: quote.validUntilStr,
      subtotalExTax: quote.subtotalExTax,
      shippingExTax: quote.shippingExTax,
      taxableAmount: quote.taxableAmount,
      taxAmount: quote.taxAmount,
      totalIncTax: quote.totalIncTax,
      splitPackItems: quote.splitPackItems,
      sentTo: quote.recipient.email
    });
  } catch (err) {
    Logger.log('StatBoard Quote Mailer Error: ' + (err && err.stack ? err.stack : String(err)));
    return jsonResponse_({
      ok: false,
      code: 'INTERNAL_ERROR',
      error: '見積書生成またはメール送信処理でエラーが発生しました。'
    });
  } finally {
    if (locked) {
      try {
        lock.releaseLock();
      } catch (_releaseErr) {}
    }
  }
}

/* ==========================================================================
   Validation, Japan Domestic Hard Block & Authoritative Server Recalculation
   ========================================================================== */

function validateAndBuildQuote_(payload) {
  if (!payload || typeof payload !== 'object') {
    return { ok: false, code: 'BAD_REQUEST', error: '不正なリクエストデータです。' };
  }

  var rec = payload.recipient && typeof payload.recipient === 'object' ? payload.recipient : {};

  // --- LAYER 1–4: STRICT JAPAN DOMESTIC HARD BLOCK ---
  var region = sanitizeSingleLine_(payload.region !== undefined ? payload.region : rec.region, 20);
  var prefecture = sanitizeSingleLine_(payload.prefecture !== undefined ? payload.prefecture : rec.prefecture, 20);
  var rawPostal = sanitizeSingleLine_(payload.postalCode !== undefined ? payload.postalCode : rec.postalCode, 20);
  var postalNorm = normalizePostalCode_(rawPostal);
  var domesticUseAgreed = payload.domesticUseAgreed === true;
  var noExportAgreed = payload.noExportAgreed === true;

  if (region !== 'JP') {
    return {
      ok: false,
      code: 'REGION_RESTRICTED',
      error: '日本国外への販売・発送・見積書発行は法令・認証制約（CE / UKCA / FCC 未取得）により承ることができません。'
    };
  }
  if (PREFECTURES_47.indexOf(prefecture) === -1) {
    return {
      ok: false,
      code: 'REGION_RESTRICTED',
      error: '日本国内の有効な都道府県（47 都道府県）を選択してください。日本国外への発送は承れません。'
    };
  }
  if (!/^\d{3}-?\d{4}$/.test(postalNorm) || postalNorm.replace(/-/g, '') === '0000000') {
    return {
      ok: false,
      code: 'REGION_RESTRICTED',
      error: '日本国内の有効な 7 桁郵便番号（例：113-0033）を正しく入力してください。'
    };
  }
  if (!domesticUseAgreed || !noExportAgreed) {
    return {
      ok: false,
      code: 'REGION_RESTRICTED',
      error: '日本国内納品・国内使用および海外認証未取得（CE / UKCA / FCC）の 2 項目の誓約同意が必要です。'
    };
  }

  var customerType = sanitizeSingleLine_(payload.customerType || rec.customerType || 'academic', 20);
  if (customerType !== 'academic' && customerType !== 'corporate' && customerType !== 'individual') {
    customerType = 'academic';
  }
  var tradeChannel = sanitizeSingleLine_(payload.tradeChannel || rec.tradeChannel || 'direct', 20);
  tradeChannel = (customerType === 'individual') ? 'direct' : (tradeChannel === 'dealer' ? 'dealer' : 'direct');

  var organization = customerType === 'individual' ? '' : sanitizeSingleLine_(rec.organization, 120);
  var department = customerType === 'individual' ? '' : sanitizeSingleLine_(rec.department, 120);
  var contactName = sanitizeSingleLine_(rec.contactName, 80);
  var honorific = (customerType === 'individual' || !organization)
    ? '様'
    : (rec.honorific === '様' ? '様' : '御中');
  var email = sanitizeSingleLine_(rec.email, 254);
  var purpose = sanitizeMultiLine_(rec.purpose, 300);

  // 海外発送・輸出・海外国名キーワード検知（フィールド特定＋検知語返却）
  var detectedOverseas = detectOverseasField_({
    organization: organization,
    department: department,
    contactName: contactName,
    purpose: purpose
  });
  if (detectedOverseas) {
    return {
      ok: false,
      code: 'REGION_RESTRICTED',
      field: detectedOverseas.field,
      keyword: detectedOverseas.keyword,
      error: '日本国外向け・輸出に関する記載（"' + detectedOverseas.keyword + '"）が検出されました。本製品は日本国内限定販売のため見積書を発行できません。'
    };
  }

  if (customerType !== 'individual' && !organization) {
    return { ok: false, code: 'VALIDATION_ERROR', field: 'organization', error: '所属機関名が入力されていません。' };
  }
  if (!contactName) {
    return { ok: false, code: 'VALIDATION_ERROR', field: 'contactName', error: 'ご担当者名（個人購入の場合はお名前）が入力されていません。' };
  }
  if (!isValidEmail_(email)) {
    return { ok: false, code: 'VALIDATION_ERROR', field: 'email', error: '有効なメールアドレスを指定してください。' };
  }

  var rawItems = Array.isArray(payload.items) ? payload.items : [];
  if (rawItems.length === 0) {
    return { ok: false, code: 'VALIDATION_ERROR', field: 'quantities', error: '見積対象の品目を 1 点以上選択してください。' };
  }

  var splitPackItems = customerType === 'individual' ? false : (payload.splitPackItems !== false);

  // 同一 SKU の重複送信を合算しつつ正規マスタと照合
  var qtyBySku = {};
  var orderedSkus = [];
  for (var i = 0; i < rawItems.length; i++) {
    var entry = rawItems[i];
    if (!entry || typeof entry !== 'object') continue;
    var sku = sanitizeSingleLine_(entry.sku, 64);
    var qty = Math.floor(Number(entry.quantity));
    if (!sku || !Object.prototype.hasOwnProperty.call(CONFIG.CATALOG, sku)) {
      return { ok: false, code: 'VALIDATION_ERROR', error: '未登録の型番が含まれています：' + sku };
    }
    if (!isFinite(qty) || qty < 1 || qty > 999) {
      return { ok: false, code: 'VALIDATION_ERROR', error: '数量は 1〜999 の整数で指定してください。' };
    }
    if (!Object.prototype.hasOwnProperty.call(qtyBySku, sku)) {
      qtyBySku[sku] = 0;
      orderedSkus.push(sku);
    }
    qtyBySku[sku] = Math.min(999, qtyBySku[sku] + qty);
  }

  if (orderedSkus.length === 0) {
    return { ok: false, code: 'VALIDATION_ERROR', error: '有効な品目が選択されていません。' };
  }

  var lineItems = [];
  var appliedPackSplits = [];
  var subtotalExTax = 0;
  var maxLeadDays = 0;
  var maxLeadTimeLabel = '';

  for (var j = 0; j < orderedSkus.length; j++) {
    var code = orderedSkus[j];
    var master = CONFIG.CATALOG[code];
    var q = qtyBySku[code];

    if ((master.leadTimeMaxDays || 10) >= maxLeadDays) {
      maxLeadDays = master.leadTimeMaxDays || 10;
      maxLeadTimeLabel = master.leadTime || '受注後 5–10 営業日';
    }

    var splitParts = splitPackItems && CONFIG.PACK_SPLITS[code];
    if (splitParts && splitParts.length > 0) {
      appliedPackSplits.push({
        sku: code,
        name: master.name,
        quantity: q
      });
      for (var p = 0; p < splitParts.length; p++) {
        var part = splitParts[p];
        var partQty = part.qtyPerPack * q;
        var partTotal = part.unitPriceExTax * partQty;
        subtotalExTax += partTotal;
        lineItems.push({
          sku: part.sku,
          parentSku: code,
          name: part.name,
          unit: part.unit,
          description: part.description || '',
          quantity: partQty,
          unitPriceExTax: part.unitPriceExTax,
          lineTotalExTax: partTotal
        });
      }
    } else {
      var lineTotalExTax = master.unitPriceExTax * q;
      subtotalExTax += lineTotalExTax;
      lineItems.push({
        sku: code,
        name: master.name,
        unit: master.unit || '台',
        description: master.description || '',
        quantity: q,
        unitPriceExTax: master.unitPriceExTax,
        lineTotalExTax: lineTotalExTax
      });
    }
  }

  // オプション（正規マスタ登録済のみ受付。未登録オプションの任意テキスト印字は禁止）
  var selectedOptionNotes = [];
  if (Array.isArray(payload.selectedOptions)) {
    for (var s = 0; s < Math.min(10, payload.selectedOptions.length); s++) {
      var optRaw = payload.selectedOptions[s];
      if (!optRaw || typeof optRaw !== 'object') continue;
      var optId = sanitizeSingleLine_(optRaw.id, 64);
      if (!optId || !Object.prototype.hasOwnProperty.call(CONFIG.OPTIONS_CATALOG, optId)) {
        continue;
      }
      if (customerType === 'individual' && optId === 'opt-academic-3docs') {
        continue;
      }
      var optQty = Math.max(1, Math.min(999, Math.floor(Number(optRaw.quantity || 1)) || 1));
      var optMaster = CONFIG.OPTIONS_CATALOG[optId];
      if (optMaster.unitPriceExTax > 0) {
        var optTotal = optMaster.unitPriceExTax * optQty;
        subtotalExTax += optTotal;
        lineItems.push({
          sku: optMaster.sku,
          name: optMaster.label,
          unit: optMaster.unit || '個',
          description: optMaster.note || '',
          quantity: optQty,
          unitPriceExTax: optMaster.unitPriceExTax,
          lineTotalExTax: optTotal
        });
        selectedOptionNotes.push(optMaster.label + ' x ' + optQty);
      } else {
        selectedOptionNotes.push(optMaster.label + (optMaster.note ? '（' + optMaster.note + '）' : ''));
      }
    }
  }

  if (tradeChannel === 'dealer' && subtotalExTax < DEALER_MIN_SUBTOTAL_EX_TAX) {
    return {
      ok: false,
      code: 'DEALER_MIN_NOT_MET',
      field: 'tradeChannel',
      error: '理化学商社・大学生協経由は税抜 50,000 円以上が対象です。自社直販へ切り替えるか数量をご調整ください。'
    };
  }

  var shippingFree = subtotalExTax >= CONFIG.FREE_SHIPPING_THRESHOLD;
  var shippingExTax = shippingFree ? 0 : CONFIG.STANDARD_SHIPPING_FEE;
  var taxableAmount = subtotalExTax + shippingExTax;
  var taxAmount = Math.floor(taxableAmount * CONFIG.TAX_RATE);
  var totalIncTax = taxableAmount + taxAmount;

  var now = new Date();
  var validUntil = new Date(now.getTime() + CONFIG.VALID_DAYS * 24 * 60 * 60 * 1000);
  var quoteNumber = generateQuoteNumber_(now);

  var formattedPostal = formatJapanesePostalCode_(postalNorm);
  var remarks = CONFIG.DEFAULT_REMARKS.slice();
  for (var spIdx = 0; spIdx < appliedPackSplits.length; spIdx++) {
    var sp = appliedPackSplits[spIdx];
    remarks.push(
      '【明細分離内訳】' + sp.name + '（' + sp.sku + '）× ' + sp.quantity + ' セットを全行単価 10 万円未満（消耗品費区分）で展開'
    );
  }
  if (!sanitizeIssuerField_(CONFIG.ISSUER.invoiceNumber)) {
    remarks.push('適格請求書（インボイス）：適格請求書発行事業者未登録（免税事業者／登録完了時に正式記載）');
  }
  for (var k = 0; k < selectedOptionNotes.length; k++) {
    remarks.push('ご選択オプション：' + selectedOptionNotes[k]);
  }
  if (purpose) {
    remarks.push('お客様ご記入事項（用途・備考）：' + purpose);
  }

  var hasOfficialIssuer = Boolean(sanitizeIssuerField_(CONFIG.ISSUER.address) && sanitizeIssuerField_(CONFIG.ISSUER.email));
  var documentTitle = hasOfficialIssuer ? '御 見 積 書' : '御 見 積 書（参考見積）';

  return {
    ok: true,
    quote: {
      quoteNumber: quoteNumber,
      documentTitle: documentTitle,
      isOfficialQuote: hasOfficialIssuer,
      issuedAtIso: now.toISOString(),
      issuedDateStr: formatDateJP_(now),
      validUntilStr: formatDateJP_(validUntil),
      validDays: CONFIG.VALID_DAYS,
      subject: CONFIG.SUBJECT,
      leadTimeSummary: maxLeadTimeLabel || '受注後 5–10 営業日',
      deliveryLocation: '日本国内ご指定場所（' + prefecture + ' 〒' + formattedPostal + '／国外発送不可）',
      paymentTerms: resolvePaymentTerms_(customerType, tradeChannel),
      tradeChannelLabel: resolveTradeChannelLabel_(tradeChannel, customerType),
      regionRestrictionText: '日本国内限定（CE / UKCA / FCC 未取得・輸出不可）',
      splitPackItems: splitPackItems,
      appliedPackSplits: appliedPackSplits,
      selectedOptionNotes: selectedOptionNotes,
      recipient: {
        customerType: customerType,
        tradeChannel: tradeChannel,
        region: 'JP',
        prefecture: prefecture,
        postalCode: formattedPostal,
        organization: organization,
        department: department,
        contactName: contactName,
        honorific: honorific,
        email: email,
        purpose: purpose
      },
      issuer: CONFIG.ISSUER,
      lineItems: lineItems,
      subtotalExTax: subtotalExTax,
      shippingExTax: shippingExTax,
      shippingFree: shippingFree,
      taxableAmount: taxableAmount,
      taxRate: CONFIG.TAX_RATE,
      taxPercent: Math.round(CONFIG.TAX_RATE * 100),
      taxAmount: taxAmount,
      totalIncTax: totalIncTax,
      remarks: remarks
    }
  };
}

/* ==========================================================================
   Rate Limiting (PropertiesService)
   ========================================================================== */

function checkAndRecordRateLimit_(email) {
  var props = PropertiesService.getScriptProperties();
  var nowSec = Math.floor(Date.now() / 1000);
  var windowSec = CONFIG.RATE_LIMIT_WINDOW_SEC || 60;
  var key = 'RATE_LIMIT_LOG';

  var raw = props.getProperty(key);
  var entries = [];
  if (raw) {
    try {
      entries = JSON.parse(raw);
      if (!Array.isArray(entries)) entries = [];
    } catch (_e) {
      entries = [];
    }
  }

  var active = [];
  var emailLower = String(email || '').toLowerCase();
  var emailCount = 0;

  for (var i = 0; i < entries.length; i++) {
    var rec = entries[i];
    if (rec && typeof rec.t === 'number' && (nowSec - rec.t) < windowSec) {
      active.push(rec);
      if (rec.e === emailLower) emailCount++;
    }
  }

  if (emailCount >= (CONFIG.RATE_LIMIT_MAX_PER_EMAIL || 3)) {
    return {
      allowed: false,
      reason: '短時間に同一メールアドレスからの送信が続いています。1 分ほど置いてから再度お試しください。'
    };
  }

  if (active.length >= (CONFIG.RATE_LIMIT_MAX_GLOBAL || 20)) {
    return {
      allowed: false,
      reason: '現在アクセスが集中しています。1 分ほど置いてから再度お試しください。'
    };
  }

  active.push({ t: nowSec, e: emailLower });
  props.setProperty(key, JSON.stringify(active));
  return { allowed: true };
}

/* ==========================================================================
   Official A4 Portrait Japanese Quote PDF HTML Builder (Placeholder-Free)
   ========================================================================== */

function buildQuotePdfHtml_(q) {
  var issuer = q.issuer;
  var recipientHtml = '';
  if (q.recipient.customerType === 'individual' && !q.recipient.organization) {
    recipientHtml += '<div class="org">' + escapeHtml_(q.recipient.contactName) + ' 様</div>';
    if (q.recipient.department) {
      recipientHtml += '<div class="dept">' + escapeHtml_(q.recipient.department) + '</div>';
    }
  } else if (q.recipient.honorific === '御中') {
    recipientHtml += '<div class="org">' + escapeHtml_(q.recipient.organization) + (q.recipient.department ? '' : ' 御中') + '</div>';
    if (q.recipient.department) {
      recipientHtml += '<div class="dept">' + escapeHtml_(q.recipient.department) + ' 御中</div>';
    }
    recipientHtml += '<div class="contact">ご担当：' + escapeHtml_(q.recipient.contactName) + ' 様</div>';
  } else {
    if (q.recipient.organization) {
      recipientHtml += '<div class="org">' + escapeHtml_(q.recipient.organization) + '</div>';
    }
    if (q.recipient.department) {
      recipientHtml += '<div class="dept">' + escapeHtml_(q.recipient.department) + '</div>';
    }
    recipientHtml += '<div class="' + (q.recipient.organization ? 'contact' : 'org') + '">' + escapeHtml_(q.recipient.contactName) + ' 様</div>';
  }

  // Strictly suppress any empty or placeholder issuer values
  var issuerDetails = '';
  var cleanZip = sanitizeIssuerField_(issuer.postalCode);
  var cleanAddr = sanitizeIssuerField_(issuer.address);
  if (cleanZip || cleanAddr) {
    var zipFmt = cleanZip ? (cleanZip.indexOf('〒') === 0 ? cleanZip : ('〒' + cleanZip)) : '';
    issuerDetails += '<div>' + escapeHtml_([zipFmt, cleanAddr].filter(Boolean).join(' ')) + '</div>';
  } else {
    issuerDetails += '<div>日本国内（正式販売開始時に所在地を公開）</div>';
  }
  var cleanRep = sanitizeIssuerField_(issuer.representative);
  if (cleanRep) {
    issuerDetails += '<div>' + escapeHtml_(cleanRep.indexOf('代表') !== -1 ? cleanRep : ('代表：' + cleanRep)) + '</div>';
  }
  var cleanEmail = sanitizeIssuerField_(issuer.email);
  if (cleanEmail) {
    issuerDetails += '<div>Email：' + escapeHtml_(cleanEmail) + '</div>';
  }
  var cleanPhone = sanitizeIssuerField_(issuer.phone);
  if (cleanPhone) {
    var telStr = (cleanPhone.indexOf('TEL') !== -1 || cleanPhone.indexOf('電話') !== -1) ? cleanPhone : ('TEL：' + cleanPhone);
    issuerDetails += '<div>' + escapeHtml_(telStr) + '</div>';
  }
  var cleanInvoice = sanitizeIssuerField_(issuer.invoiceNumber);
  if (cleanInvoice) {
    var invStr = cleanInvoice.indexOf('登録番号') !== -1 ? cleanInvoice : ('登録番号：' + cleanInvoice);
    issuerDetails += '<div>' + escapeHtml_(invStr) + '</div>';
  }
  if (!q.isOfficialQuote && CONFIG.SITE_URL) {
    issuerDetails += '<div>URL：' + escapeHtml_(CONFIG.SITE_URL) + '</div>';
  }

  var sealCellHtml = '';
  if (q.isOfficialQuote) {
    var sealHtml = escapeHtml_(issuer.stampText || issuer.sealText || 'StatBoard\nLab').replace(/\n/g, '<br>');
    sealCellHtml = '<td style="width:14mm;"><table style="border-collapse:collapse;"><tr><td class="seal">' + sealHtml + '</td></tr></table></td>';
  }

  var rowsHtml = '';
  for (var i = 0; i < q.lineItems.length; i++) {
    var it = q.lineItems[i];
    var qtyText = it.unit ? (it.quantity + ' ' + it.unit) : String(it.quantity);
    rowsHtml += ''
      + '<tr>'
      + '  <td class="c">' + (i + 1) + '</td>'
      + '  <td>'
      + '    <div class="item-name">' + escapeHtml_(it.name) + '</div>'
      + (it.description ? '<div class="item-desc">' + escapeHtml_(it.description) + '</div>' : '')
      + '  </td>'
      + '  <td class="sku">' + escapeHtml_(it.sku) + '</td>'
      + '  <td class="c">' + escapeHtml_(qtyText) + '</td>'
      + '  <td class="r">' + escapeHtml_(formatYen_(it.unitPriceExTax)) + '</td>'
      + '  <td class="r">' + escapeHtml_(formatYen_(it.lineTotalExTax)) + '</td>'
      + '</tr>';
  }

  var shippingStr = q.shippingExTax === 0 ? '¥0（送料無料）' : formatYen_(q.shippingExTax);

  var remarksHtml = '';
  for (var r = 0; r < q.remarks.length; r++) {
    remarksHtml += '<li>' + escapeHtml_(q.remarks[r]) + '</li>';
  }

  var cleanBank = sanitizeIssuerField_(issuer.bankInfo);
  var bankHtml = cleanBank
    ? '<div class="bank">' + escapeHtml_(cleanBank.indexOf('振込先') !== -1 ? cleanBank : ('お振込先：' + cleanBank)) + '</div>'
    : '';

  return ''
    + '<!DOCTYPE html>'
    + '<html lang="ja">'
    + '<head>'
    + '<meta charset="UTF-8">'
    + '<style>'
    + '@page { size: A4 portrait; margin: 10mm 12mm; }'
    + 'body { font-family: "Noto Sans JP", "IPAGothic", "Hiragino Kaku Gothic ProN", sans-serif; color: #111111; font-size: 8.4pt; line-height: 1.4; margin: 0; padding: 0; background: #FFFFFF; }'
    + '.header { text-align: center; border-bottom: 2px solid #111111; padding-bottom: 2.2mm; margin-bottom: 3.5mm; }'
    + '.header h1 { margin: 0; font-size: 16.5pt; font-weight: 700; letter-spacing: 0.32em; text-indent: 0.32em; }'
    + 'table.top { width: 100%; border-collapse: collapse; margin-bottom: 3mm; }'
    + 'table.top td { vertical-align: top; padding: 0; }'
    + 'td.left { width: 53%; padding-right: 5mm; }'
    + 'td.right { width: 47%; }'
    + '.recipient { border-bottom: 1.5px solid #111111; padding-bottom: 1.5mm; margin-bottom: 2mm; }'
    + '.org { font-size: 11.5pt; font-weight: 700; }'
    + '.dept, .contact { font-size: 9pt; margin-top: 0.8mm; }'
    + '.greeting { margin: 1.8mm 0 1.4mm; font-size: 8.2pt; }'
    + '.subject { margin: 0 0 2.5mm; font-size: 8.6pt; }'
    + '.total-box { border-top: 2px solid #111111; border-bottom: 2px solid #111111; background: #F4F4F4; padding: 2.2mm 3mm; }'
    + 'table.total-inner { width: 100%; border-collapse: collapse; }'
    + '.total-label { font-size: 8.6pt; font-weight: 700; text-align: left; }'
    + '.total-val { font-size: 14pt; font-weight: 700; text-align: right; white-space: nowrap; }'
    + '.total-tax { font-size: 7.4pt; color: #444444; text-align: right; }'
    + 'table.meta { width: 100%; border-collapse: collapse; margin-bottom: 2.8mm; font-size: 7.8pt; }'
    + 'table.meta th { text-align: left; font-weight: normal; color: #444444; border-bottom: 1px solid #DDDDDD; padding: 0.6mm 2mm 0.6mm 0; }'
    + 'table.meta td { text-align: right; font-weight: 700; border-bottom: 1px solid #DDDDDD; padding: 0.6mm 0; white-space: nowrap; }'
    + 'table.issuer-table { width: 100%; border-collapse: collapse; }'
    + 'table.issuer-table td { vertical-align: top; padding: 0; }'
    + '.issuer-info { font-size: 7.5pt; line-height: 1.42; color: #222222; padding-right: 2mm; }'
    + '.issuer-name { font-size: 8.8pt; font-weight: 700; color: #111111; margin-bottom: 0.8mm; white-space: nowrap; }'
    + '.seal { width: 13mm; height: 13mm; border: 1px solid #777777; text-align: center; vertical-align: middle; font-size: 6pt; line-height: 1.25; color: #555555; font-weight: 700; }'
    + 'table.cond { width: 100%; border-collapse: collapse; margin-bottom: 2.8mm; font-size: 7.4pt; }'
    + 'table.cond th { width: 14%; background: #F4F4F4; border: 1px solid #CCCCCC; padding: 1.1mm 1.8mm; text-align: left; font-weight: 700; white-space: nowrap; }'
    + 'table.cond td { width: 36%; border: 1px solid #CCCCCC; padding: 1.1mm 1.8mm; }'
    + 'table.items { width: 100%; border-collapse: collapse; margin-top: 1.5mm; font-size: 8pt; }'
    + 'table.items th { background: #222222; color: #FFFFFF; border: 1px solid #222222; padding: 1.5mm 1.8mm; text-align: left; font-weight: 700; font-size: 7.6pt; }'
    + 'table.items td { border: 1px solid #CCCCCC; padding: 1.6mm 1.8mm; vertical-align: top; }'
    + '.item-name { font-weight: 700; }'
    + '.item-desc { font-size: 6.8pt; color: #555555; margin-top: 0.4mm; }'
    + '.sku { font-family: monospace; font-size: 7.4pt; white-space: nowrap; }'
    + '.c { text-align: center; white-space: nowrap; }'
    + '.r { text-align: right; white-space: nowrap; }'
    + 'table.totals { width: 48%; margin-left: auto; margin-top: 2.2mm; border-collapse: collapse; font-size: 8pt; }'
    + 'table.totals th { text-align: left; background: #F8F8F8; border: 1px solid #CCCCCC; padding: 1.3mm 2mm; font-weight: normal; }'
    + 'table.totals td { text-align: right; border: 1px solid #CCCCCC; padding: 1.3mm 2mm; font-weight: 700; white-space: nowrap; }'
    + 'table.totals tr.grand th, table.totals tr.grand td { background: #222222; color: #FFFFFF; border-color: #222222; font-weight: 700; font-size: 8.6pt; }'
    + '.remarks { margin-top: 3mm; border: 1px solid #999999; }'
    + '.remarks-head { background: #F2F2F2; border-bottom: 1px solid #999999; padding: 1mm 2.5mm; font-size: 7.5pt; font-weight: 700; }'
    + '.remarks-body { padding: 1.8mm 2.8mm; font-size: 7.2pt; line-height: 1.42; }'
    + '.remarks-body ul { margin: 0; padding-left: 4.5mm; }'
    + '.remarks-body li { margin-bottom: 0.5mm; }'
    + '.bank { margin-top: 1.5mm; padding-top: 1.4mm; border-top: 1px dashed #BBBBBB; }'
    + '.footer { margin-top: 2.5mm; text-align: right; font-size: 6.8pt; color: #555555; }'
    + '</style>'
    + '</head>'
    + '<body>'
    + '  <div class="header"><h1>' + escapeHtml_(q.documentTitle) + '</h1></div>'
    + '  <table class="top"><tr>'
    + '    <td class="left">'
    + '      <div class="recipient">' + recipientHtml + '</div>'
    + '      <div class="greeting">下記の通り御見積申し上げます。</div>'
    + '      <div class="subject"><strong>件名：</strong>' + escapeHtml_(q.subject) + '</div>'
    + '      <div class="total-box">'
    + '        <table class="total-inner"><tr>'
    + '          <td class="total-label">御見積金額（税込）</td>'
    + '          <td>'
    + '            <div class="total-val">' + escapeHtml_(formatYen_(q.totalIncTax)) + '-</div>'
    + '            <div class="total-tax">（うち消費税 ' + escapeHtml_(q.taxPercent) + '%：' + escapeHtml_(formatYen_(q.taxAmount)) + '）</div>'
    + '          </td>'
    + '        </tr></table>'
    + '      </div>'
    + '    </td>'
    + '    <td class="right">'
    + '      <table class="meta">'
    + '        <tr><th>見積番号</th><td>' + escapeHtml_(q.quoteNumber) + '</td></tr>'
    + '        <tr><th>発行日</th><td>' + escapeHtml_(q.issuedDateStr) + '</td></tr>'
    + '        <tr><th>有効期限</th><td>' + escapeHtml_(q.validUntilStr) + '（' + escapeHtml_(q.validDays) + '日間）</td></tr>'
    + '      </table>'
    + '      <table class="issuer-table"><tr>'
    + '        <td class="issuer-info"><div class="issuer-name">' + escapeHtml_(issuer.companyName) + '</div>' + issuerDetails + '</td>'
    +          sealCellHtml
    + '      </tr></table>'
    + '    </td>'
    + '  </tr></table>'
    + '  <table class="cond">'
    + '    <tr><th>納期目安</th><td>' + escapeHtml_(q.leadTimeSummary) + '</td><th>受渡場所</th><td>' + escapeHtml_(q.deliveryLocation) + '</td></tr>'
    + '    <tr><th>支払条件</th><td>' + escapeHtml_(q.paymentTerms) + '</td><th>取引形態</th><td>' + escapeHtml_(q.tradeChannelLabel) + '</td></tr>'
    + '    <tr><th>販売地域制限</th><td colspan="3">' + escapeHtml_(q.regionRestrictionText) + '</td></tr>'
    + '  </table>'
    + '  <table class="items">'
    + '    <thead><tr>'
    + '      <th class="c" style="width:5%;">No.</th>'
    + '      <th style="width:41%;">品名・仕様</th>'
    + '      <th style="width:20%;">型番</th>'
    + '      <th class="c" style="width:10%;">数量</th>'
    + '      <th class="r" style="width:12%;">単価（税抜）</th>'
    + '      <th class="r" style="width:12%;">金額（税抜）</th>'
    + '    </tr></thead>'
    + '    <tbody>' + rowsHtml + '</tbody>'
    + '  </table>'
    + '  <table class="totals">'
    + '    <tr><th>小計（税抜）</th><td>' + escapeHtml_(formatYen_(q.subtotalExTax)) + '</td></tr>'
    + '    <tr><th>送料（税抜）</th><td>' + escapeHtml_(shippingStr) + '</td></tr>'
    + '    <tr><th>課税対象額（' + escapeHtml_(q.taxPercent) + '%対象・税抜）</th><td>' + escapeHtml_(formatYen_(q.taxableAmount)) + '</td></tr>'
    + '    <tr><th>消費税（' + escapeHtml_(q.taxPercent) + '%）</th><td>' + escapeHtml_(formatYen_(q.taxAmount)) + '</td></tr>'
    + '    <tr class="grand"><th>合計金額（税込）</th><td>' + escapeHtml_(formatYen_(q.totalIncTax)) + '</td></tr>'
    + '  </table>'
    + '  <div class="remarks">'
    + '    <div class="remarks-head">備考・お取引条件</div>'
    + '    <div class="remarks-body"><ul>' + remarksHtml + '</ul>' + bankHtml + '</div>'
    + '  </div>'
    + '  <div class="footer">' + escapeHtml_(q.quoteNumber) + ' / ' + escapeHtml_(issuer.companyName) + ' / JAPAN DOMESTIC ONLY</div>'
    + '</body>'
    + '</html>';
}

/* ==========================================================================
   Email Bodies & Spreadsheet Logging
   ========================================================================== */

function buildCustomerEmailBody_(q) {
  var lines = [
    q.recipient.organization ? (q.recipient.organization + (q.recipient.department ? ' ' + q.recipient.department : '')) : null,
    q.recipient.contactName + ' 様',
    '',
    'この度は StatBoard Edu のお見積りをご依頼いただき、誠にありがとうございます。',
    'ご指定の内容にて発行いたしました御見積書（PDF）を添付にてお送りいたします。',
    '',
    '========================================',
    '見積番号　：' + q.quoteNumber,
    '発行日　　：' + q.issuedDateStr,
    '有効期限　：' + q.validUntilStr + '（' + q.validDays + '日間）',
    '納品先地域：日本国内（' + q.recipient.prefecture + ' 〒' + q.recipient.postalCode + '）',
    '納期目安　：' + q.leadTimeSummary,
    '支払条件　：' + q.paymentTerms,
    '========================================',
    '【御見積明細】'
  ].filter(function (l) { return l !== null; });

  for (var i = 0; i < q.lineItems.length; i++) {
    var it = q.lineItems[i];
    lines.push(
      (i + 1) + '. ' + it.name + ' [' + it.sku + ']'
      + '  数量：' + it.quantity + (it.unit || '')
      + '  単価(税抜)：' + formatYen_(it.unitPriceExTax)
      + '  小計(税抜)：' + formatYen_(it.lineTotalExTax)
    );
  }

  lines.push('----------------------------------------');
  lines.push('小計（税抜）　　　　　：' + formatYen_(q.subtotalExTax));
  lines.push('送料（税抜）　　　　　：' + (q.shippingExTax === 0 ? '¥0（送料無料）' : formatYen_(q.shippingExTax)));
  lines.push('課税対象額（' + q.taxPercent + '%・税抜）：' + formatYen_(q.taxableAmount));
  lines.push('消費税（' + q.taxPercent + '%）　　　　　：' + formatYen_(q.taxAmount));
  lines.push('合計金額（税込）　　　：' + formatYen_(q.totalIncTax));
  lines.push('========================================');
  if (q.selectedOptionNotes && q.selectedOptionNotes.length > 0) {
    lines.push('');
    lines.push('【ご選択オプション】');
    for (var optIdx = 0; optIdx < q.selectedOptionNotes.length; optIdx++) {
      lines.push('- ' + q.selectedOptionNotes[optIdx]);
    }
  }
  if (q.recipient.purpose) {
    lines.push('');
    lines.push('【お客様ご記入事項（用途・備考）】');
    lines.push(q.recipient.purpose);
  }
  lines.push('');
  lines.push('【重要：日本国内限定販売】');
  lines.push('本製品は CE / UKCA / FCC 等の海外規制認証を取得していない日本国内向け製品です。');
  lines.push('日本国外への発送・輸出・持ち出し・転売は承ることができません。');
  lines.push('');
  lines.push('正式ご発注・公費三点セット（見積書・納品書・請求書）や商社・生協経由の手配につきましては、');
  lines.push('本メールへそのままご返信ください。');
  lines.push('');
  lines.push('----------------------------------------');
  lines.push(q.issuer.companyName);
  var cleanEmail = sanitizeIssuerField_(q.issuer.email);
  var cleanPhone = sanitizeIssuerField_(q.issuer.phone);
  if (cleanEmail) lines.push('Email: ' + cleanEmail);
  if (cleanPhone) lines.push('TEL: ' + cleanPhone);
  lines.push('----------------------------------------');

  return lines.join('\n');
}

function buildAdminEmailBody_(q) {
  var itemSummary = q.lineItems.map(function (it) {
    return '- ' + it.sku + ' (' + it.name + ') x ' + it.quantity + (it.unit || '') + ' @ ' + formatYen_(it.unitPriceExTax) + ' = ' + formatYen_(it.lineTotalExTax);
  }).join('\n');

  return [
    'StatBoard 公式サイトより新規見積書が自動発行・送付されました（日本国内誓約確認済）。',
    '',
    '見積番号　：' + q.quoteNumber,
    '発行日時　：' + q.issuedDateStr + ' (' + q.issuedAtIso + ')',
    '購買区分　：' + q.recipient.customerType,
    '取引形態　：' + q.tradeChannelLabel,
    '納品先地域：日本国内（' + q.recipient.prefecture + ' 〒' + q.recipient.postalCode + '）',
    '明細分離　：' + (q.splitPackItems ? 'ON（全行単価10万円未満）' : 'OFF'),
    'オプション：' + (q.selectedOptionNotes && q.selectedOptionNotes.length > 0 ? q.selectedOptionNotes.join(' / ') : '（なし）'),
    '所属機関　：' + (q.recipient.organization || '（個人購入・空欄）'),
    '部署・研究：' + (q.recipient.department || '（なし）'),
    '担当者名　：' + q.recipient.contactName + '（敬称：' + q.recipient.honorific + '）',
    'メール　　：' + q.recipient.email,
    '用途・備考：' + (q.recipient.purpose || '（なし）'),
    '',
    '【明細】',
    itemSummary,
    '',
    '税抜小計　：' + formatYen_(q.subtotalExTax),
    '送料税抜　：' + formatYen_(q.shippingExTax),
    '課税対象額：' + formatYen_(q.taxableAmount),
    '消費税　　：' + formatYen_(q.taxAmount),
    '税込合計　：' + formatYen_(q.totalIncTax)
  ].join('\n');
}

function appendQuoteToSheet_(q) {
  var ss = CONFIG.SPREADSHEET_ID
    ? SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();

  if (!ss) {
    Logger.log('Spreadsheet not bound and SPREADSHEET_ID is empty; skipping log.');
    return;
  }

  var sheetName = CONFIG.SHEET_NAME || 'Quotes';
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    sheet.appendRow([
      '発行日時 (ISO)',
      '見積番号',
      '発行日',
      '有効期限',
      '地域',
      '都道府県',
      '郵便番号',
      '購買区分',
      '取引形態',
      '所属機関名',
      '部署・研究室名',
      'ご担当者名',
      '敬称',
      'メールアドレス',
      '用途・備考',
      '明細分離',
      '選択オプション',
      '明細サマリー',
      '税抜小計',
      '送料（税抜）',
      '消費税',
      '税込合計',
      '明細 JSON'
    ]);
    sheet.setFrozenRows(1);
  }

  var summaryText = q.lineItems.map(function (it) {
    return it.sku + ' x ' + it.quantity;
  }).join(', ');
  var optionsSummaryText = (q.selectedOptionNotes && q.selectedOptionNotes.length > 0)
    ? q.selectedOptionNotes.join(' / ')
    : '';

  sheet.appendRow([
    q.issuedAtIso,
    q.quoteNumber,
    q.issuedDateStr,
    q.validUntilStr,
    'JP（誓約済）',
    q.recipient.prefecture,
    q.recipient.postalCode,
    q.recipient.customerType,
    q.recipient.tradeChannel,
    q.recipient.organization,
    q.recipient.department,
    q.recipient.contactName,
    q.recipient.honorific,
    q.recipient.email,
    q.recipient.purpose,
    q.splitPackItems ? 'ON' : 'OFF',
    optionsSummaryText,
    summaryText,
    q.subtotalExTax,
    q.shippingExTax,
    q.taxAmount,
    q.totalIncTax,
    JSON.stringify(q.lineItems)
  ]);
}

/* ==========================================================================
   Helper Functions & Manual Setup Verification
   ========================================================================== */

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function escapeHtml_(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeSingleLine_(val, maxLen) {
  if (val === null || val === undefined) return '';
  var s = String(val).replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
  return maxLen && s.length > maxLen ? s.slice(0, maxLen) : s;
}

function sanitizeMultiLine_(val, maxLen) {
  if (val === null || val === undefined) return '';
  var s = String(val).replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  return maxLen && s.length > maxLen ? s.slice(0, maxLen) : s;
}

function normalizePostalCode_(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/^[〒\s]+/, '')
    .replace(/[０-９]/g, function (s) { return String.fromCharCode(s.charCodeAt(0) - 0xFEE0); })
    .replace(/[ー−‐―－]/g, '-')
    .replace(/\s+/g, '')
    .trim();
}

function formatJapanesePostalCode_(norm) {
  var digits = String(norm || '').replace(/-/g, '');
  return digits.length === 7 ? (digits.slice(0, 3) + '-' + digits.slice(3)) : norm;
}

function stripDomesticNegations_(str) {
  return String(str || '')
    .replace(/(?:日本)?(?:国外|海外)へ?(?:の)?(?:輸出|持ち出し|持出|転売|発送|配送|送付)[^。、\n]{0,14}(?:しない|しません|行わない|行いません|予定は?ない|予定は?ありません|いたしません|不可|禁止|なし)/g, '')
    .replace(/(?:海外発送|国外発送|海外持ち出し|国外持ち出し|輸出|持ち出し)(?:は|を)?(?:しない|しません|行わない|行いません|予定は?ない|予定は?ありません|いたしません|不可|禁止|なし)/g, '');
}

function detectOverseasInSingleText_(rawText) {
  var raw = String(rawText || '').trim();
  if (!raw) return null;
  var s = stripDomesticNegations_(raw);
  if (!s) return null;
  for (var j = 0; j < OVERSEAS_DIRECT_JP_KEYWORDS.length; j++) {
    if (s.indexOf(OVERSEAS_DIRECT_JP_KEYWORDS[j]) !== -1) {
      return OVERSEAS_DIRECT_JP_KEYWORDS[j];
    }
  }
  var enDirect = s.match(OVERSEAS_DIRECT_EN_REGEX);
  if (enDirect) return enDirect[0];
  var jpDirectCountry = s.match(OVERSEAS_COUNTRY_JP_DIRECT_REGEX);
  if (jpDirectCountry) return jpDirectCountry[0];
  if (OVERSEAS_CONTEXT_REGEX.test(s)) {
    for (var c = 0; c < OVERSEAS_COUNTRY_JP_KEYWORDS.length; c++) {
      if (s.indexOf(OVERSEAS_COUNTRY_JP_KEYWORDS[c]) !== -1) {
        return OVERSEAS_COUNTRY_JP_KEYWORDS[c];
      }
    }
    var euMatch = s.match(OVERSEAS_EU_STRICT_REGEX);
    if (euMatch) return euMatch[0];
    var enCountry = s.match(OVERSEAS_COUNTRY_EN_REGEX);
    if (enCountry) return enCountry[0];
  }
  return null;
}

function detectOverseasField_(fieldsMap) {
  var keys = ['organization', 'department', 'contactName', 'purpose'];
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    var kw = detectOverseasInSingleText_(fieldsMap[k]);
    if (kw) return { field: k, keyword: kw };
  }
  return null;
}

function detectOverseasKeyword_(textList) {
  for (var i = 0; i < textList.length; i++) {
    var kw = detectOverseasInSingleText_(textList[i]);
    if (kw) return kw;
  }
  return null;
}

function isPlaceholderValue_(val) {
  if (val === null || val === undefined) return true;
  var s = String(val).trim();
  if (!s) return true;
  for (var i = 0; i < PLACEHOLDER_PATTERNS.length; i++) {
    if (PLACEHOLDER_PATTERNS[i].test(s)) return true;
  }
  return false;
}

function sanitizeIssuerField_(val) {
  return isPlaceholderValue_(val) ? '' : String(val).trim();
}

function resolveTradeChannelLabel_(tradeChannel, customerType) {
  if (customerType === 'individual') {
    return '自社直販（銀行振込前払い）';
  }
  if (tradeChannel === 'dealer') {
    return '理化学商社・大学生協経由';
  }
  if (customerType === 'corporate') {
    return '自社直販（法人請求書払い / 銀行振込）';
  }
  return '自社直販（公費後払い / 銀行振込）';
}

function resolvePaymentTerms_(customerType, tradeChannel) {
  if (tradeChannel === 'dealer' && customerType !== 'individual') {
    return '理化学商社・大学生協の決済規定に準拠（税抜 50,000 円以上対象）';
  }
  if (customerType === 'academic') {
    return '公費後払い（検収後末締め翌月末払い）または銀行振込';
  }
  if (customerType === 'corporate') {
    return '法人請求書払い（検収後末締め翌月末）または銀行振込';
  }
  return '銀行振込（前払い・ご注文確定後 14 日以内）';
}

function isValidEmail_(email) {
  if (!email || typeof email !== 'string') return false;
  var trimmed = email.trim();
  if (trimmed.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

function formatYen_(amount) {
  var n = Math.round(Number(amount) || 0);
  return '¥' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function formatDateJP_(dateObj) {
  return Utilities.formatDate(dateObj, 'Asia/Tokyo', 'yyyy年MM月dd日');
}

function generateQuoteNumber_(dateObj) {
  var ymd = Utilities.formatDate(dateObj, 'Asia/Tokyo', 'yyyyMMdd');
  var rand = Math.floor(1000 + Math.random() * 9000);
  return 'QT-' + ymd + '-' + String(rand);
}

function resolveAdminEmail_() {
  if (isValidEmail_(CONFIG.ADMIN_EMAIL)) {
    return CONFIG.ADMIN_EMAIL.trim();
  }
  try {
    var active = Session.getActiveUser().getEmail();
    if (isValidEmail_(active)) return active;
  } catch (_e1) {}
  try {
    var effective = Session.getEffectiveUser().getEmail();
    if (isValidEmail_(effective)) return effective;
  } catch (_e2) {}
  return '';
}

/**
 * セットアップ確認用テスト関数（Apps Script エディタから手動実行）
 * 日本国内誓約・Class-20 明細分離・PDF 生成・スプレッドシート記録を一括検証します。
 */
function testSetupCheck() {
  var selfEmail = resolveAdminEmail_();
  if (!selfEmail) {
    throw new Error('CONFIG.ADMIN_EMAIL にテスト受信用のメールアドレスを設定してください。');
  }
  var mockEvent = {
    postData: {
      contents: JSON.stringify({
        region: 'JP',
        prefecture: '東京都',
        postalCode: '113-0033',
        domesticUseAgreed: true,
        noExportAgreed: true,
        customerType: 'academic',
        tradeChannel: 'direct',
        splitPackItems: true,
        recipient: {
          organization: 'テスト大学 工学部',
          department: '電気化学研究室',
          contactName: 'テスト 担当者',
          honorific: '御中',
          email: selfEmail,
          purpose: 'GAS セットアップ疎通テスト'
        },
        items: [
          { sku: 'SB-EDU-20-20P', quantity: 1 }
        ],
        selectedOptions: [
          { id: 'opt-academic-3docs', quantity: 1 }
        ]
      })
    }
  };
  var res = doPost(mockEvent);
  Logger.log(res.getContent());
}
