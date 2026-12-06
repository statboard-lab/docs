/**
 * StatBoard Edu — Automated Official Quote PDF Generator & Mailer (Google Apps Script)
 *
 * Endpoints:
 *   GET  -> Health check JSON: { ok: true, service: "StatBoard Quote Mailer", ... }
 *   POST -> Validates request, recalculates prices server-side, generates A4 PDF,
 *           emails customer & admin via GmailApp, logs to Spreadsheet ("Quotes").
 */

var CONFIG = {
  // 空欄のままにすると、このスクリプトが紐づくスプレッドシートを自動使用します。
  // スタンドアロン型で作成する場合はスプレッドシート ID を入力してください。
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

  // 見積件名・発行元情報（実運用前にご自身の事業者情報へ書き換えてください）
  SUBJECT: 'StatBoard Edu（SB-EDU-20）御見積書',
  ISSUER: {
    companyName: 'StatBoard Lab（スタットボード・ラボ）',
    representative: '代表者名（開業届出後に正式記載）',
    postalCode: '〒000-0000',
    address: '所在地（開業届出後に正式記載）',
    email: 'sales@statboard-lab.example',
    phone: '',
    invoiceNumber: '',
    bankInfo: '振込先口座：ご注文確定後の請求書に記載（公費後払い対応）',
    stampText: 'StatBoard Lab'
  },

  // サーバー側正規価格マスタ（クライアント送信の単価は無視し、必ずこちらで再計算）
  CATALOG: {
    'SB-EDU-20-CORE': {
      name: 'StatBoard Edu Core',
      unit: '台',
      unitPriceExTax: 16800,
      description: '本体（裸基板＋全面アクリル系防湿コート：ハヤコート Mark2 AY-302）＋M3 10 mm 樹脂スペーサ＆軟質ゴム足＋出荷校正表・安全チェックリスト。※防滴カバー類は有償オプション。'
    },
    'SB-EDU-20-KIT': {
      name: 'StatBoard Edu Kit',
      unit: '式',
      unitPriceExTax: 19800,
      description: 'Edu Core 一式＋色分け 3 芯シールドリード線（ミニワニ口／IC クリップ付）＋StatClip-SPE アダプタ＋USB-A to C ケーブル＆変換アダプタ＋教育シラバス 4 テーマ・クイックガイド。'
    },
    'SB-EDU-20-4P': {
      name: 'StatBoard Edu Lab 4-Pack',
      unit: 'セット',
      unitPriceExTax: 72000,
      description: 'Edu Kit × 4 台（単価 18,000 円相当）＋4 ポート USB ハブ（バスパワーハブまたは国内菱形 PSE 取得済製品）。'
    },
    'SB-EDU-20-10P': {
      name: 'StatBoard Edu Class-10 Pack',
      unit: 'セット',
      unitPriceExTax: 176000,
      description: 'Edu Kit × 10 台＋番号管理（#01–#10）仕切り収納ケース。明細分離により全行 10 万円未満の消耗品費区分に対応。'
    },
    'SB-EDU-20-20P': {
      name: 'StatBoard Edu Class-20 Pack',
      unit: 'セット',
      unitPriceExTax: 338000,
      description: 'Edu Kit × 20 台＋予備機 1 台無償添付（計 21 台）＋番号管理仕切り収納ケース。税込 371,800 円で 1 契約 50 万円未満を維持。'
    }
  },

  DEFAULT_REMARKS: [
    '標準構成：裸基板＋M3 10 mm 樹脂スペーサ＆軟質ゴム足＋全面アクリル系防湿コート（ハヤコート Mark2 AY-302）。防滴カバー類は有償オプションです。',
    '原産国表示：PCB/SMT 中国（JLCPCB）／最終組立・防湿コート・校正 日本。',
    '大学・高専・公的研究機関の公費後払い、および見積書・納品書・請求書の 3 点書類発行に対応しています。',
    'Class-10 Pack / Class-20 Pack は本体と収納ケースを明細分離して表記可能です（全行 10 万円未満・消耗品費区分）。',
    '消費税は 10%（1 円未満切捨て）にて計算しています。'
  ]
};

/**
 * Health check endpoint (GET)
 */
function doGet(e) {
  return jsonResponse_({
    ok: true,
    service: 'StatBoard Quote Mailer',
    version: '1.0.0',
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
      return jsonResponse_({ ok: false, error: 'リクエスト本文が空です。' });
    }

    var payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (_parseErr) {
      return jsonResponse_({ ok: false, error: 'JSON 形式が不正です。' });
    }

    // 入力検証・サニタイズ
    var validated = validateAndBuildQuote_(payload);
    if (!validated.ok) {
      return jsonResponse_({ ok: false, error: validated.error });
    }

    // レート制限（排他ロック付き）
    locked = lock.tryLock(10000);
    if (!locked) {
      return jsonResponse_({ ok: false, error: '現在リクエストが集中しています。少し時間を置いて再度お試しください。' });
    }

    var rateCheck = checkAndRecordRateLimit_(validated.quote.recipient.email);
    if (!rateCheck.allowed) {
      return jsonResponse_({ ok: false, error: rateCheck.reason });
    }

    var quote = validated.quote;

    // 正式 A4 見積書 HTML 生成 -> PDF バイナリ変換
    var pdfHtml = buildQuotePdfHtml_(quote);
    var htmlBlob = Utilities.newBlob(pdfHtml, 'text/html', quote.quoteNumber + '.html');
    var pdfBlob = htmlBlob.getAs('application/pdf').setName('御見積書_' + quote.quoteNumber + '.pdf');

    // 1. 消費者へ正式 PDF 添付メール送付
    var issuer = CONFIG.ISSUER;
    var customerSubject = '【御見積書送付】' + quote.subject + '（' + quote.quoteNumber + '）';
    var customerBody = buildCustomerEmailBody_(quote);

    var customerMailOpts = {
      attachments: [pdfBlob],
      name: issuer.companyName
    };
    if (isValidEmail_(issuer.email) && issuer.email.indexOf('.example') === -1) {
      customerMailOpts.replyTo = issuer.email;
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
      var adminSubject = '[Quote Log] ' + quote.quoteNumber + ' / ' + quote.recipient.organization + ' / ' + formatYen_(quote.totalIncTax);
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
      subtotalExTax: quote.subtotalExTax,
      shippingExTax: quote.shippingExTax,
      taxAmount: quote.taxAmount,
      totalIncTax: quote.totalIncTax,
      sentTo: quote.recipient.email
    });
  } catch (err) {
    Logger.log('StatBoard Quote Mailer Error: ' + (err && err.stack ? err.stack : String(err)));
    return jsonResponse_({
      ok: false,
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
   Validation & Authoritative Server-Side Recalculation
   ========================================================================== */

function validateAndBuildQuote_(payload) {
  if (!payload || typeof payload !== 'object') {
    return { ok: false, error: '不正なリクエストデータです。' };
  }

  var rec = payload.recipient && typeof payload.recipient === 'object' ? payload.recipient : {};
  var organization = sanitizeSingleLine_(rec.organization, 120);
  var department = sanitizeSingleLine_(rec.department, 120);
  var contactName = sanitizeSingleLine_(rec.contactName, 80);
  var honorific = rec.honorific === '様' ? '様' : '御中';
  var email = sanitizeSingleLine_(rec.email, 254);
  var purpose = sanitizeMultiLine_(rec.purpose, 600);

  if (!organization) {
    return { ok: false, error: '所属機関名が入力されていません。' };
  }
  if (!contactName) {
    return { ok: false, error: 'ご担当者名が入力されていません。' };
  }
  if (!isValidEmail_(email)) {
    return { ok: false, error: '有効なメールアドレスを指定してください。' };
  }

  var rawItems = Array.isArray(payload.items) ? payload.items : [];
  if (rawItems.length === 0) {
    return { ok: false, error: '見積対象の品目を 1 点以上選択してください。' };
  }

  // 同一 SKU の重複送信を合算しつつ正規マスタと照合
  var qtyBySku = {};
  var orderedSkus = [];
  for (var i = 0; i < rawItems.length; i++) {
    var entry = rawItems[i];
    if (!entry || typeof entry !== 'object') continue;
    var sku = sanitizeSingleLine_(entry.sku, 64);
    var qty = Math.floor(Number(entry.quantity));
    if (!sku || !Object.prototype.hasOwnProperty.call(CONFIG.CATALOG, sku)) {
      return { ok: false, error: '未登録の型番が含まれています：' + sku };
    }
    if (!isFinite(qty) || qty < 1 || qty > 999) {
      return { ok: false, error: '数量は 1〜999 の整数で指定してください。' };
    }
    if (!Object.prototype.hasOwnProperty.call(qtyBySku, sku)) {
      qtyBySku[sku] = 0;
      orderedSkus.push(sku);
    }
    qtyBySku[sku] = Math.min(999, qtyBySku[sku] + qty);
  }

  if (orderedSkus.length === 0) {
    return { ok: false, error: '有効な品目が選択されていません。' };
  }

  var lineItems = [];
  var subtotalExTax = 0;
  for (var j = 0; j < orderedSkus.length; j++) {
    var code = orderedSkus[j];
    var master = CONFIG.CATALOG[code];
    var q = qtyBySku[code];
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

  var shippingFree = subtotalExTax >= CONFIG.FREE_SHIPPING_THRESHOLD;
  var shippingExTax = shippingFree ? 0 : CONFIG.STANDARD_SHIPPING_FEE;
  var taxableAmount = subtotalExTax + shippingExTax;
  var taxAmount = Math.floor(taxableAmount * CONFIG.TAX_RATE);
  var totalIncTax = taxableAmount + taxAmount;

  var now = new Date();
  var validUntil = new Date(now.getTime() + CONFIG.VALID_DAYS * 24 * 60 * 60 * 1000);
  var quoteNumber = generateQuoteNumber_(now);

  var selectedOptions = [];
  if (Array.isArray(payload.selectedOptions)) {
    for (var s = 0; s < Math.min(10, payload.selectedOptions.length); s++) {
      var optRaw = payload.selectedOptions[s];
      var optLabel = sanitizeSingleLine_(
        typeof optRaw === 'string' ? optRaw : (optRaw && optRaw.label),
        140
      );
      if (optLabel) selectedOptions.push(optLabel);
    }
  }

  var remarks = CONFIG.DEFAULT_REMARKS.slice();
  for (var k = 0; k < selectedOptions.length; k++) {
    remarks.push('ご選択オプション：' + selectedOptions[k]);
  }
  if (purpose) {
    remarks.push('お客様ご記入事項（用途・備考）：' + purpose);
  }

  return {
    ok: true,
    quote: {
      quoteNumber: quoteNumber,
      issuedAtIso: now.toISOString(),
      issuedDateStr: formatDateJP_(now),
      validUntilStr: formatDateJP_(validUntil),
      validDays: CONFIG.VALID_DAYS,
      subject: CONFIG.SUBJECT,
      recipient: {
        organization: organization,
        department: department,
        contactName: contactName,
        honorific: honorific,
        email: email,
        purpose: purpose
      },
      issuer: CONFIG.ISSUER,
      lineItems: lineItems,
      selectedOptions: selectedOptions,
      subtotalExTax: subtotalExTax,
      shippingExTax: shippingExTax,
      shippingFree: shippingFree,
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

  // 有効期限内のログのみ保持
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
   Official A4 Portrait Japanese Quote PDF HTML Builder
   ========================================================================== */

function buildQuotePdfHtml_(q) {
  var issuer = q.issuer;
  var recipientHtml = '';
  if (q.recipient.honorific === '御中') {
    recipientHtml += '<div class="org">' + escapeHtml_(q.recipient.organization) + (q.recipient.department ? '' : ' 御中') + '</div>';
    if (q.recipient.department) {
      recipientHtml += '<div class="dept">' + escapeHtml_(q.recipient.department) + ' 御中</div>';
    }
    recipientHtml += '<div class="contact">ご担当：' + escapeHtml_(q.recipient.contactName) + ' 様</div>';
  } else {
    recipientHtml += '<div class="org">' + escapeHtml_(q.recipient.organization) + '</div>';
    if (q.recipient.department) {
      recipientHtml += '<div class="dept">' + escapeHtml_(q.recipient.department) + '</div>';
    }
    recipientHtml += '<div class="contact">' + escapeHtml_(q.recipient.contactName) + ' 様</div>';
  }

  var issuerDetails = '';
  if (issuer.postalCode || issuer.address) {
    var zip = issuer.postalCode
      ? (issuer.postalCode.indexOf('〒') === 0 ? issuer.postalCode : ('〒' + issuer.postalCode))
      : '';
    issuerDetails += '<div>' + escapeHtml_([zip, issuer.address].filter(Boolean).join(' ')) + '</div>';
  }
  if (issuer.representative) {
    var repStr = issuer.representative.indexOf('代表') !== -1 ? issuer.representative : ('代表：' + issuer.representative);
    issuerDetails += '<div>' + escapeHtml_(repStr) + '</div>';
  }
  if (issuer.email) {
    issuerDetails += '<div>Email：' + escapeHtml_(issuer.email) + '</div>';
  }
  if (issuer.phone) {
    var telStr = (issuer.phone.indexOf('TEL') !== -1 || issuer.phone.indexOf('電話') !== -1) ? issuer.phone : ('TEL：' + issuer.phone);
    issuerDetails += '<div>' + escapeHtml_(telStr) + '</div>';
  }
  if (issuer.invoiceNumber) {
    var invStr = issuer.invoiceNumber.indexOf('登録番号') !== -1 ? issuer.invoiceNumber : ('登録番号：' + issuer.invoiceNumber);
    issuerDetails += '<div>' + escapeHtml_(invStr) + '</div>';
  }

  var sealHtml = escapeHtml_(issuer.stampText || issuer.sealText || issuer.companyName || 'StatBoard\nLab').replace(/\n/g, '<br>');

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

  var bankHtml = issuer.bankInfo
    ? '<div class="bank">' + escapeHtml_(issuer.bankInfo.indexOf('振込先') !== -1 ? issuer.bankInfo : ('お振込先：' + issuer.bankInfo)) + '</div>'
    : '';

  return ''
    + '<!DOCTYPE html>'
    + '<html lang="ja">'
    + '<head>'
    + '<meta charset="UTF-8">'
    + '<style>'
    + '@page { size: A4 portrait; margin: 12mm 14mm; }'
    + 'body { font-family: "Noto Sans JP", "IPAGothic", "Hiragino Kaku Gothic ProN", sans-serif; color: #111111; font-size: 9pt; line-height: 1.5; margin: 0; padding: 0; background: #FFFFFF; }'
    + '.header { text-align: center; border-bottom: 2px solid #111111; padding-bottom: 3mm; margin-bottom: 6mm; }'
    + '.header h1 { margin: 0; font-size: 18pt; font-weight: 700; letter-spacing: 0.45em; text-indent: 0.45em; }'
    + 'table.top { width: 100%; border-collapse: collapse; margin-bottom: 5mm; }'
    + 'table.top td { vertical-align: top; padding: 0; }'
    + 'td.left { width: 57%; padding-right: 6mm; }'
    + 'td.right { width: 43%; }'
    + '.recipient { border-bottom: 1.5px solid #111111; padding-bottom: 2mm; margin-bottom: 2.5mm; }'
    + '.org { font-size: 12pt; font-weight: 700; }'
    + '.dept, .contact { font-size: 9.5pt; margin-top: 1mm; }'
    + '.greeting { margin: 2.5mm 0 2mm; font-size: 8.8pt; }'
    + '.subject { margin: 0 0 3.5mm; font-size: 9.2pt; }'
    + '.total-box { border-top: 2px solid #111111; border-bottom: 2px solid #111111; background: #F4F4F4; padding: 3mm 3.5mm; }'
    + 'table.total-inner { width: 100%; border-collapse: collapse; }'
    + '.total-label { font-size: 9.2pt; font-weight: 700; text-align: left; }'
    + '.total-val { font-size: 15pt; font-weight: 700; text-align: right; }'
    + '.total-tax { font-size: 7.8pt; color: #444444; text-align: right; }'
    + 'table.meta { width: 100%; border-collapse: collapse; margin-bottom: 4mm; font-size: 8.2pt; }'
    + 'table.meta th { text-align: left; font-weight: normal; color: #444444; border-bottom: 1px solid #DDDDDD; padding: 0.8mm 2mm 0.8mm 0; }'
    + 'table.meta td { text-align: right; font-weight: 700; border-bottom: 1px solid #DDDDDD; padding: 0.8mm 0; }'
    + 'table.issuer-table { width: 100%; border-collapse: collapse; }'
    + 'table.issuer-table td { vertical-align: top; padding: 0; }'
    + '.issuer-info { font-size: 8pt; line-height: 1.5; color: #222222; padding-right: 2mm; }'
    + '.issuer-name { font-size: 9.5pt; font-weight: 700; color: #111111; margin-bottom: 1mm; }'
    + '.seal { width: 15mm; height: 15mm; border: 1px solid #777777; text-align: center; vertical-align: middle; font-size: 6.5pt; line-height: 1.25; color: #555555; font-weight: 700; }'
    + 'table.items { width: 100%; border-collapse: collapse; margin-top: 3mm; font-size: 8.5pt; }'
    + 'table.items th { background: #222222; color: #FFFFFF; border: 1px solid #222222; padding: 2mm 2.2mm; text-align: left; font-weight: 700; font-size: 8pt; }'
    + 'table.items td { border: 1px solid #CCCCCC; padding: 2.2mm 2.2mm; vertical-align: top; }'
    + '.item-name { font-weight: 700; }'
    + '.item-desc { font-size: 7.4pt; color: #555555; margin-top: 0.6mm; }'
    + '.sku { font-family: monospace; font-size: 7.8pt; white-space: nowrap; }'
    + '.c { text-align: center; }'
    + '.r { text-align: right; white-space: nowrap; }'
    + 'table.totals { width: 48%; margin-left: auto; margin-top: 3mm; border-collapse: collapse; font-size: 8.5pt; }'
    + 'table.totals th { text-align: left; background: #F8F8F8; border: 1px solid #CCCCCC; padding: 1.6mm 2.2mm; font-weight: normal; }'
    + 'table.totals td { text-align: right; border: 1px solid #CCCCCC; padding: 1.6mm 2.2mm; font-weight: 700; }'
    + 'table.totals tr.grand th, table.totals tr.grand td { background: #222222; color: #FFFFFF; border-color: #222222; font-weight: 700; font-size: 9.2pt; }'
    + '.remarks { margin-top: 5mm; border: 1px solid #999999; }'
    + '.remarks-head { background: #F2F2F2; border-bottom: 1px solid #999999; padding: 1.4mm 3mm; font-size: 8pt; font-weight: 700; }'
    + '.remarks-body { padding: 2.5mm 3.5mm; font-size: 7.8pt; line-height: 1.55; }'
    + '.remarks-body ul { margin: 0; padding-left: 4.5mm; }'
    + '.remarks-body li { margin-bottom: 0.7mm; }'
    + '.bank { margin-top: 2mm; padding-top: 2mm; border-top: 1px dashed #BBBBBB; }'
    + '.footer { margin-top: 4mm; text-align: right; font-size: 7.2pt; color: #666666; }'
    + '</style>'
    + '</head>'
    + '<body>'
    + '  <div class="header"><h1>御 見 積 書</h1></div>'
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
    + '        <td style="width:16mm;"><table style="border-collapse:collapse;"><tr><td class="seal">' + sealHtml + '</td></tr></table></td>'
    + '      </tr></table>'
    + '    </td>'
    + '  </tr></table>'
    + '  <table class="items">'
    + '    <thead><tr>'
    + '      <th class="c" style="width:6%;">No.</th>'
    + '      <th style="width:44%;">品名・仕様</th>'
    + '      <th style="width:18%;">型番</th>'
    + '      <th class="c" style="width:8%;">数量</th>'
    + '      <th class="r" style="width:12%;">単価（税抜）</th>'
    + '      <th class="r" style="width:12%;">金額（税抜）</th>'
    + '    </tr></thead>'
    + '    <tbody>' + rowsHtml + '</tbody>'
    + '  </table>'
    + '  <table class="totals">'
    + '    <tr><th>小計（税抜）</th><td>' + escapeHtml_(formatYen_(q.subtotalExTax)) + '</td></tr>'
    + '    <tr><th>送料（税抜）</th><td>' + escapeHtml_(shippingStr) + '</td></tr>'
    + '    <tr><th>消費税（' + escapeHtml_(q.taxPercent) + '%）</th><td>' + escapeHtml_(formatYen_(q.taxAmount)) + '</td></tr>'
    + '    <tr class="grand"><th>合計金額（税込）</th><td>' + escapeHtml_(formatYen_(q.totalIncTax)) + '</td></tr>'
    + '  </table>'
    + '  <div class="remarks">'
    + '    <div class="remarks-head">備考・お取引条件</div>'
    + '    <div class="remarks-body"><ul>' + remarksHtml + '</ul>' + bankHtml + '</div>'
    + '  </div>'
    + '  <div class="footer">' + escapeHtml_(q.quoteNumber) + ' / ' + escapeHtml_(issuer.companyName) + '</div>'
    + '</body>'
    + '</html>';
}

/* ==========================================================================
   Email Bodies & Spreadsheet Logging
   ========================================================================== */

function buildCustomerEmailBody_(q) {
  var lines = [
    q.recipient.organization + (q.recipient.department ? ' ' + q.recipient.department : ''),
    q.recipient.contactName + ' 様',
    '',
    'この度は StatBoard Edu のお見積りをご依頼いただき、誠にありがとうございます。',
    'ご指定の内容にて発行いたしました正式御見積書（PDF）を添付にてお送りいたします。',
    '',
    '========================================',
    '見積番号：' + q.quoteNumber,
    '発行日　：' + q.issuedDateStr,
    '有効期限：' + q.validUntilStr + '（' + q.validDays + '日間）',
    '========================================',
    '【御見積明細】'
  ];

  for (var i = 0; i < q.lineItems.length; i++) {
    var it = q.lineItems[i];
    lines.push(
      (i + 1) + '. ' + it.name + ' [' + it.sku + ']'
      + '  数量：' + it.quantity
      + '  単価(税抜)：' + formatYen_(it.unitPriceExTax)
      + '  小計(税抜)：' + formatYen_(it.lineTotalExTax)
    );
  }

  lines.push('----------------------------------------');
  lines.push('小計（税抜）　　：' + formatYen_(q.subtotalExTax));
  lines.push('送料（税抜）　　：' + (q.shippingExTax === 0 ? '¥0（送料無料）' : formatYen_(q.shippingExTax)));
  lines.push('消費税（' + q.taxPercent + '%）　　：' + formatYen_(q.taxAmount));
  lines.push('合計金額（税込）：' + formatYen_(q.totalIncTax));
  lines.push('========================================');
  lines.push('');
  lines.push('公費・大学検収（三点セット）や理化学商社・大学生協経由でのお取引、');
  lines.push('正式ご発注・納期確認につきましては、本メールへそのままご返信ください。');
  lines.push('');
  lines.push('----------------------------------------');
  lines.push(q.issuer.companyName);
  if (q.issuer.email) lines.push('Email: ' + q.issuer.email);
  if (q.issuer.phone) lines.push('TEL: ' + q.issuer.phone);
  lines.push('----------------------------------------');

  return lines.join('\n');
}

function buildAdminEmailBody_(q) {
  var itemSummary = q.lineItems.map(function (it) {
    return '- ' + it.sku + ' (' + it.name + ') x ' + it.quantity + ' = ' + formatYen_(it.lineTotalExTax);
  }).join('\n');

  return [
    'StatBoard 公式サイトより新規見積書が自動発行・送付されました。',
    '',
    '見積番号：' + q.quoteNumber,
    '発行日時：' + q.issuedDateStr + ' (' + q.issuedAtIso + ')',
    '所属機関：' + q.recipient.organization,
    '部署・研究室：' + (q.recipient.department || '（なし）'),
    '担当者名：' + q.recipient.contactName + '（敬称：' + q.recipient.honorific + '）',
    'メール　：' + q.recipient.email,
    '用途・備考：' + (q.recipient.purpose || '（なし）'),
    '',
    '【明細】',
    itemSummary,
    '',
    '税抜小計：' + formatYen_(q.subtotalExTax),
    '送料税抜：' + formatYen_(q.shippingExTax),
    '消費税　：' + formatYen_(q.taxAmount),
    '税込合計：' + formatYen_(q.totalIncTax)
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
      '所属機関名',
      '部署・研究室名',
      'ご担当者名',
      '敬称',
      'メールアドレス',
      '用途・備考',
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

  sheet.appendRow([
    q.issuedAtIso,
    q.quoteNumber,
    q.issuedDateStr,
    q.validUntilStr,
    q.recipient.organization,
    q.recipient.department,
    q.recipient.contactName,
    q.recipient.honorific,
    q.recipient.email,
    q.recipient.purpose,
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
 * 権限承認・PDF 生成・スプレッドシート記録・自分宛テストメール送付を一括検証します。
 */
function testSetupCheck() {
  var selfEmail = resolveAdminEmail_();
  if (!selfEmail) {
    throw new Error('CONFIG.ADMIN_EMAIL にテスト受信用のメールアドレスを設定してください。');
  }
  var mockEvent = {
    postData: {
      contents: JSON.stringify({
        recipient: {
          organization: 'テスト大学 工学部',
          department: '電気化学研究室',
          contactName: 'テスト 担当者',
          honorific: '御中',
          email: selfEmail,
          purpose: 'GAS セットアップ疎通テスト'
        },
        items: [
          { sku: 'SB-EDU-20-KIT', quantity: 2 }
        ]
      })
    }
  };
  var res = doPost(mockEvent);
  Logger.log(res.getContent());
}
