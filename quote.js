/**
 * StatBoard Edu — Hybrid Quote Generation & Auto-Mailer Frontend Module (Rev. 2)
 * Features:
 *   - 4-layer Japan Domestic Only hard block (CE/UKCA/FCC non-certified)
 *   - Strict no-fallback on GAS server rejection (REGION_RESTRICTED / validation)
 *   - Class-10 / Class-20 Pack true line-item split (< 100,000 JPY unit price)
 *   - Academic / Corporate / Individual buyer modes & Direct / Dealer channels
 *   - Paid option quantity pricing & placeholder-free A4 1-page official quote
 *
 * Public API:
 *   window.StatBoardQuote = {
 *     mount(containerEl, siteContent),
 *     buildQuoteData(formState, siteContent),
 *     openPrintPreview(quoteData),
 *     closePrintPreview()
 *   }
 */
(function (global) {
  'use strict';

  var PREFECTURES_47 = [
    '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県',
    '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
    '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県',
    '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県',
    '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県',
    '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県',
    '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県'
  ];

  var DEFAULT_LINEUP_ITEMS = [
    {
      sku: 'SB-EDU-20-CORE',
      name: 'StatBoard Edu Core',
      priceExclTax: 16800,
      priceInclTax: 18480,
      unit: '台',
      leadTime: '受注後 5–10 営業日（在庫時 3 営業日以内）',
      leadTimeMaxDays: 10,
      description: '本体（裸基板＋M3 10 mm 樹脂スペーサ）＋個別校正表・安全チェックリスト。'
    },
    {
      sku: 'SB-EDU-20-KIT',
      name: 'StatBoard Edu Kit',
      priceExclTax: 19800,
      priceInclTax: 21780,
      unit: '式',
      leadTime: '受注後 5–10 営業日（在庫時 3 営業日以内）',
      leadTimeMaxDays: 10,
      description: 'Edu Core 一式＋3 芯シールド線＋StatClip-SPE アダプタ＋USB-A to C ケーブル＋クイックスタートガイド。'
    },
    {
      sku: 'SB-EDU-20-4P',
      name: 'StatBoard Edu Lab 4-Pack',
      priceExclTax: 72000,
      priceInclTax: 79200,
      unit: 'セット',
      leadTime: '受注後 10–14 営業日',
      leadTimeMaxDays: 14,
      description: 'Edu Kit × 4 台＋4 ポート USB ハブ（バスパワーまたは国内菱形 PSE 取得済品）。'
    },
    {
      sku: 'SB-EDU-20-10P',
      name: 'StatBoard Edu Class-10 Pack',
      priceExclTax: 176000,
      priceInclTax: 193600,
      unit: 'セット',
      leadTime: '受注後 14–21 営業日',
      leadTimeMaxDays: 21,
      description: 'Edu Kit × 10 台＋10 台収納用保護ケース。消耗品費区分（全行単価 10 万円未満）明細分離対応。'
    },
    {
      sku: 'SB-EDU-20-20P',
      name: 'StatBoard Edu Class-20 Pack',
      priceExclTax: 338000,
      priceInclTax: 371800,
      unit: 'セット',
      leadTime: '受注後 21–30 営業日',
      leadTimeMaxDays: 30,
      description: 'Edu Kit × 20 台＋20 台収納用保護ケース（保守予備基板 1 枚構成内包）。税込 371,800 円。'
    }
  ];

  var DEFAULT_PACK_SPLITS = {
    'SB-EDU-20-10P': [
      {
        sku: 'SB-EDU-20-KIT-C10',
        name: 'StatBoard Edu Kit 本体（Class-10 Pack 内訳）',
        unit: '台',
        qtyPerPack: 10,
        unitPriceExclTax: 16800,
        description: 'Edu Kit 構成一式（10 万円未満・消耗品費区分明細分離）'
      },
      {
        sku: 'SB-CASE-10',
        name: '10台収納用保護ケース',
        unit: '式',
        qtyPerPack: 1,
        unitPriceExclTax: 8000,
        description: '番号管理（#01–#10）仕切り付き専用収納ケース'
      }
    ],
    'SB-EDU-20-20P': [
      {
        sku: 'SB-EDU-20-KIT-C20',
        name: 'StatBoard Edu Kit 本体（Class-20 Pack 内訳）',
        unit: '台',
        qtyPerPack: 20,
        unitPriceExclTax: 16500,
        description: 'Edu Kit 構成一式（10 万円未満・消耗品費区分明細分離）'
      },
      {
        sku: 'SB-CASE-20',
        name: '20台収納用保護ケース（保守予備基板1枚構成内包）',
        unit: '式',
        qtyPerPack: 1,
        unitPriceExclTax: 8000,
        description: '番号管理仕切り付き収納ケース（保守用予備基板 1 枚構成内包）'
      }
    ]
  };

  var DEFAULT_OPTIONS = [
    {
      id: 'opt-academic-3docs',
      sku: 'SB-DOC-3SET',
      label: '公費・大学検収用 3 点書類（見積書・納品書・請求書）同梱希望',
      priceExclTax: 0,
      unit: '式',
      countable: false,
      note: '無償対応'
    }
  ];

  var DEFAULT_REMARKS = [
    '【販売地域制限】日本国内限定販売。CE / UKCA / FCC 未取得のため、国外発送・輸出・持ち出し・転売は承れません。',
    '【標準構成】裸基板＋M3 10 mm 樹脂スペーサ（防滴・防水非対応、水濡れ厳禁）。',
    '【原産国表示】PCB/SMT：中国（JLCPCB）／最終組立・校正：日本。',
    '【公費・会計対応】全モデルで大学・高専・公的研究機関の公費後払い、民間企業の法人請求書払い（検収後末締め翌月末）、商社・生協経由（税抜 50,000 円以上）に対応します。',
    '【消費税・用途】消費税は 10%（1 円未満切捨て）で算出。教育・基礎研究および個人の学習・実験用途専用であり、医療・診断用途には使用できません。'
  ];

  var DEFAULT_ISSUER = {
    companyName: 'StatBoard Lab',
    representative: '',
    postalCode: '',
    address: '',
    email: '',
    phone: '',
    invoiceNumber: '',
    bankInfo: '',
    stampText: 'StatBoard\nLab'
  };

  var DEALER_MIN_SUBTOTAL_EX_TAX = 50000;

  var OVERSEAS_JP_KEYWORDS = [
    '海外発送', '国外発送', '海外送付', '国外送付', '海外配送', '国外配送',
    '海外使用', '国外使用', '海外持ち出し', '輸出', '国外へ', '海外へ',
    'アメリカ', '米国', 'イギリス', '英国', 'ヨーロッパ', '欧州',
    'ドイツ', 'フランス', 'イタリア', 'スペイン', 'オランダ', 'スイス',
    'スウェーデン', 'カナダ', 'オーストラリア', 'シンガポール', '香港',
    '台湾へ', '韓国へ', '中国へ', '転送サービス', '転送コム', 'バイイー'
  ];

  // Note: Uppercase "EU" / "E.U." is matched case-sensitively so element symbol "Eu" (Europium) never false-positives.
  var OVERSEAS_EN_REGEX = /\b(usa|u\.s\.a\.?|united states|united kingdom|uk|u\.k\.|europe|european union|eea|germany|france|italy|spain|netherlands|switzerland|sweden|norway|canada|australia|new zealand|singapore|south korea|korea|china|taiwan|hong kong|india|overseas|international shipping|ship abroad|outside japan|export|freight forwarder|tenso|buyee|worldshopping|zenmarket)\b/i;
  var OVERSEAS_EU_STRICT_REGEX = /\b(?:EU\b|E\.U\.(?![A-Za-z0-9_]))/;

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

  var _stateStore = new WeakMap();
  var _activeContainer = null;
  var _activeModalQuote = null;
  var _globalEventsBound = false;

  /* ------------------------------------------------------------------------
     Utilities & Guards
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function parseNumeric(val, fallback) {
    if (typeof val === 'number' && isFinite(val)) return val;
    if (typeof val === 'string') {
      var cleaned = val.replace(/[^\d.-]/g, '');
      if (cleaned !== '') {
        var n = Number(cleaned);
        if (isFinite(n)) return n;
      }
    }
    return fallback;
  }

  function formatYen(amount) {
    var n = Math.round(Number(amount) || 0);
    return '¥' + n.toLocaleString('ja-JP');
  }

  function formatDateJP(dateObj) {
    var d = dateObj instanceof Date ? dateObj : new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '年' + m + '月' + day + '日';
  }

  function generateQuoteNumber(dateObj) {
    var d = dateObj instanceof Date ? dateObj : new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    var randNum = 0;
    if (global.crypto && typeof global.crypto.getRandomValues === 'function') {
      var buf = new Uint32Array(1);
      global.crypto.getRandomValues(buf);
      randNum = 1000 + (buf[0] % 9000);
    } else {
      randNum = 1000 + Math.floor(Math.random() * 9000);
    }
    return 'QT-' + y + m + day + '-' + String(randNum);
  }

  function normalizePostalCode(raw) {
    if (!raw || typeof raw !== 'string') return '';
    return raw
      .replace(/[０-９]/g, function (s) { return String.fromCharCode(s.charCodeAt(0) - 0xFEE0); })
      .replace(/[ー−‐―－]/g, '-')
      .replace(/\s+/g, '')
      .trim();
  }

  function isValidJapanesePostalCode(raw) {
    var norm = normalizePostalCode(raw);
    if (!/^\d{3}-?\d{4}$/.test(norm)) return false;
    var digits = norm.replace(/-/g, '');
    return digits !== '0000000';
  }

  function formatJapanesePostalCode(raw) {
    var digits = normalizePostalCode(raw).replace(/-/g, '');
    if (digits.length === 7) {
      return digits.slice(0, 3) + '-' + digits.slice(3);
    }
    return normalizePostalCode(raw);
  }

  function isValidPrefecture(pref) {
    return typeof pref === 'string' && PREFECTURES_47.indexOf(pref.trim()) !== -1;
  }

  function isValidEmail(email) {
    if (!email || typeof email !== 'string') return false;
    var trimmed = email.trim();
    if (trimmed.length > 254) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
  }

  function isValidGasEndpoint(url) {
    if (!url || typeof url !== 'string') return false;
    var trimmed = url.trim();
    return /^https:\/\/script\.(google|googleusercontent)\.com\/.+/.test(trimmed);
  }

  function stripDomesticNegations(str) {
    return String(str || '')
      .replace(/(?:日本)?国外へ?(?:の)?(?:輸出|持ち出し|転売|発送)[^。、\n]{0,12}(?:しない|しません|行わない|行いません|不可|禁止|なし)/g, '')
      .replace(/(?:海外発送|国外発送|海外持ち出し|輸出|持ち出し)(?:は)?(?:しない|しません|行わない|行いません|不可|禁止|なし)/g, '');
  }

  function detectOverseasKeyword(textList) {
    for (var i = 0; i < textList.length; i++) {
      var raw = String(textList[i] || '').trim();
      if (!raw) continue;
      var s = stripDomesticNegations(raw);
      if (!s) continue;
      for (var j = 0; j < OVERSEAS_JP_KEYWORDS.length; j++) {
        if (s.indexOf(OVERSEAS_JP_KEYWORDS[j]) !== -1) {
          return OVERSEAS_JP_KEYWORDS[j];
        }
      }
      var euMatch = s.match(OVERSEAS_EU_STRICT_REGEX);
      if (euMatch) {
        return euMatch[0];
      }
      var match = s.match(OVERSEAS_EN_REGEX);
      if (match) {
        return match[0];
      }
    }
    return null;
  }

  function hasValidIssuerEmail(issuer) {
    return Boolean(issuer && isValidEmail(sanitizeIssuerField(issuer.email)));
  }

  function isPlaceholderValue(val) {
    if (val === null || val === undefined) return true;
    var s = String(val).trim();
    if (!s) return true;
    for (var i = 0; i < PLACEHOLDER_PATTERNS.length; i++) {
      if (PLACEHOLDER_PATTERNS[i].test(s)) return true;
    }
    return false;
  }

  function sanitizeIssuerField(val) {
    return isPlaceholderValue(val) ? '' : String(val).trim();
  }

  function escapeAttrSelector(val) {
    if (global.CSS && typeof global.CSS.escape === 'function') {
      return global.CSS.escape(String(val));
    }
    return String(val).replace(/["\\]/g, '\\$&');
  }

  function extractMaxLeadDays(leadTimeStr) {
    if (!leadTimeStr || typeof leadTimeStr !== 'string') return 10;
    var nums = leadTimeStr.match(/\d+/g);
    if (!nums || nums.length === 0) return 10;
    var maxNum = 0;
    for (var i = 0; i < nums.length; i++) {
      var n = Number(nums[i]);
      if (isFinite(n) && n > maxNum) maxNum = n;
    }
    if (leadTimeStr.indexOf('週間') !== -1) {
      return maxNum * 7;
    }
    return maxNum || 10;
  }

  /* ------------------------------------------------------------------------
     Schema Normalization (Synced with data/site-content.json)
     ------------------------------------------------------------------------ */
  function normalizeLineupItem(raw, idx) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw.enabled === false || raw.quotable === false) return null;

    var sku = String(raw.sku || raw.code || raw.model || raw.id || ('SKU-' + (idx + 1))).trim();
    var name = String(raw.name || raw.title || sku).trim();
    var priceExclTax = parseNumeric(
      raw.priceExclTax !== undefined ? raw.priceExclTax :
      raw.priceExTax !== undefined ? raw.priceExTax :
      raw.unitPriceExTax !== undefined ? raw.unitPriceExTax :
      raw.unitPrice !== undefined ? raw.unitPrice :
      raw.price,
      NaN
    );

    if (!isFinite(priceExclTax)) {
      var inc = parseNumeric(raw.priceInclTax !== undefined ? raw.priceInclTax : raw.priceIncTax, 0);
      priceExclTax = Math.round(inc / 1.1);
    }

    var leadTime = String(raw.leadTime || raw.delivery || '受注後 5–10 営業日').trim();
    var leadTimeMaxDays = parseNumeric(
      raw.leadTimeDaysMax !== undefined ? raw.leadTimeDaysMax : raw.leadTimeMaxDays,
      extractMaxLeadDays(leadTime)
    );

    var splitLines = null;
    if (Array.isArray(raw.splitLines) && raw.splitLines.length > 0) {
      splitLines = raw.splitLines.map(function (row, sIdx) {
        return {
          sku: String(row.sku || (sku + '-' + (sIdx + 1))).trim(),
          name: String(row.name || row.label || sku).trim(),
          unit: String(row.unit || '式').trim(),
          qtyPerPack: Math.max(1, Math.floor(parseNumeric(
            row.qty !== undefined ? row.qty : (row.qtyPerPack !== undefined ? row.qtyPerPack : row.quantity),
            1
          ))),
          unitPriceExclTax: Math.max(0, Math.round(parseNumeric(
            row.unitPriceExclTax !== undefined ? row.unitPriceExclTax : row.unitPriceExTax,
            0
          ))),
          description: String(row.description || '').trim()
        };
      });
    }

    return {
      sku: sku,
      name: name,
      priceExclTax: Math.max(0, Math.round(priceExclTax)),
      unit: String(raw.unit || '台').trim(),
      description: String(raw.shortDescription || raw.description || raw.contents || raw.summary || '').trim(),
      leadTime: leadTime,
      leadTimeMaxDays: leadTimeMaxDays,
      recommended: Boolean(raw.recommended),
      splitLines: splitLines
    };
  }

  function normalizeOptionEntry(raw, idx) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw.enabled === false) return null;

    var id = String(raw.id || raw.sku || ('opt-' + (idx + 1))).trim();
    var sku = String(raw.sku || id.toUpperCase()).trim();
    var label = String(raw.label || raw.name || raw.title || id).trim();
    var priceExclTax = Math.max(0, Math.round(parseNumeric(
      raw.priceExclTax !== undefined ? raw.priceExclTax :
      raw.priceExTax !== undefined ? raw.priceExTax :
      raw.unitPrice !== undefined ? raw.unitPrice :
      raw.price,
      0
    )));
    var quantifiable = raw.countable === true || raw.quantifiable === true || raw.allowQuantity === true || priceExclTax > 0;
    var unit = String(raw.unit || (quantifiable ? '個' : '式')).trim();
    var note = String(raw.note || raw.description || '').trim();

    return {
      id: id,
      sku: sku,
      label: label,
      priceExclTax: priceExclTax,
      unit: unit,
      quantifiable: quantifiable,
      note: note
    };
  }

  function normalizePackSplits(qc, items) {
    var map = {};
    var k;
    for (k in DEFAULT_PACK_SPLITS) {
      if (Object.prototype.hasOwnProperty.call(DEFAULT_PACK_SPLITS, k)) {
        map[k] = DEFAULT_PACK_SPLITS[k];
      }
    }
    var rawSplits = (qc && (qc.packSplits || qc.packBreakdowns || qc.packSplitRules)) || null;
    if (rawSplits && typeof rawSplits === 'object') {
      for (k in rawSplits) {
        if (Object.prototype.hasOwnProperty.call(rawSplits, k) && Array.isArray(rawSplits[k]) && rawSplits[k].length > 0) {
          map[k] = rawSplits[k].map(function (row, idx) {
            return {
              sku: String(row.sku || (k + '-' + (idx + 1))).trim(),
              name: String(row.name || row.label || k).trim(),
              unit: String(row.unit || '式').trim(),
              qtyPerPack: Math.max(1, Math.floor(parseNumeric(row.qty !== undefined ? row.qty : (row.qtyPerPack !== undefined ? row.qtyPerPack : row.quantity), 1))),
              unitPriceExclTax: Math.max(0, Math.round(parseNumeric(row.unitPriceExclTax !== undefined ? row.unitPriceExclTax : row.unitPriceExTax, 0))),
              description: String(row.description || '').trim()
            };
          });
        }
      }
    }
    // Primary source: per-item splitLines from siteContent.lineup.items[]
    if (Array.isArray(items)) {
      for (var i = 0; i < items.length; i++) {
        if (items[i] && Array.isArray(items[i].splitLines) && items[i].splitLines.length > 0) {
          map[items[i].sku] = items[i].splitLines;
        }
      }
    }
    return map;
  }

  function normalizeConfig(siteContent) {
    var content = siteContent && typeof siteContent === 'object' ? siteContent : {};
    var qc = content.quoteConfig && typeof content.quoteConfig === 'object' ? content.quoteConfig : {};
    var rp = content.regionPolicy && typeof content.regionPolicy === 'object' ? content.regionPolicy : {};

    var rawTax = parseNumeric(qc.taxRate, 0.1);
    var taxRate = rawTax > 1 ? rawTax / 100 : rawTax;
    if (taxRate < 0 || taxRate > 0.5) taxRate = 0.1;

    var validDays = Math.max(1, Math.round(parseNumeric(qc.validDays, 30)));

    var sr = qc.shippingRules && typeof qc.shippingRules === 'object' ? qc.shippingRules : {};
    var freeThresholdExclTax = Math.max(0, Math.round(parseNumeric(
      sr.freeThresholdExclTax !== undefined ? sr.freeThresholdExclTax :
      sr.freeThreshold !== undefined ? sr.freeThreshold :
      sr.freeOver !== undefined ? sr.freeOver :
      sr.threshold,
      50000
    )));
    var defaultFeeExclTax = Math.max(0, Math.round(parseNumeric(
      sr.defaultFeeExclTax !== undefined ? sr.defaultFeeExclTax :
      sr.standardFee !== undefined ? sr.standardFee :
      sr.flatFee !== undefined ? sr.flatFee :
      sr.fee,
      850
    )));

    var rawIssuer = qc.issuer && typeof qc.issuer === 'object' ? qc.issuer : {};
    var bankVal = rawIssuer.bankInfo || rawIssuer.bankAccount || rawIssuer.bank || '';
    if (bankVal && typeof bankVal === 'object') {
      bankVal = [bankVal.bankName, bankVal.branch, bankVal.accountType, bankVal.accountNumber, bankVal.accountHolder]
        .filter(Boolean).join(' ');
    }

    var rawCompany = String(rawIssuer.companyName || rawIssuer.name || DEFAULT_ISSUER.companyName).trim();
    var cleanCompany = rawCompany.replace(/（[^）]*(?:開業届出|正式屋号|プレースホルダ)[^）]*）/g, '').trim() || DEFAULT_ISSUER.companyName;

    var issuer = {
      companyName: cleanCompany,
      representative: sanitizeIssuerField(rawIssuer.representative || rawIssuer.rep),
      postalCode: sanitizeIssuerField(rawIssuer.postalCode || rawIssuer.zip),
      address: sanitizeIssuerField(rawIssuer.address),
      email: sanitizeIssuerField(rawIssuer.email),
      rawEmail: String(rawIssuer.email || '').trim(),
      phone: sanitizeIssuerField(rawIssuer.phone || rawIssuer.tel),
      invoiceNumber: sanitizeIssuerField(rawIssuer.invoiceNumber || rawIssuer.invoiceNo || rawIssuer.registrationNumber),
      bankInfo: sanitizeIssuerField(bankVal),
      stampText: String(rawIssuer.stampText || rawIssuer.sealText || 'StatBoard\nLab').trim()
    };

    var hasOfficialIssuer = Boolean(issuer.address && issuer.email);

    var rawItems = content.lineup && Array.isArray(content.lineup.items) && content.lineup.items.length > 0
      ? content.lineup.items
      : DEFAULT_LINEUP_ITEMS;
    var items = [];
    for (var i = 0; i < rawItems.length; i++) {
      var norm = normalizeLineupItem(rawItems[i], i);
      if (norm) items.push(norm);
    }
    if (items.length === 0) {
      items = DEFAULT_LINEUP_ITEMS.map(function (it, idx) {
        return normalizeLineupItem(it, idx);
      });
    }

    var rawOptions = Array.isArray(qc.options) && qc.options.length > 0 ? qc.options : DEFAULT_OPTIONS;
    var options = [];
    for (var j = 0; j < rawOptions.length; j++) {
      var optNorm = normalizeOptionEntry(rawOptions[j], j);
      if (optNorm) options.push(optNorm);
    }

    var rawNotes = Array.isArray(qc.notes) && qc.notes.length > 0 ? qc.notes
      : Array.isArray(qc.remarks) && qc.remarks.length > 0 ? qc.remarks
      : DEFAULT_REMARKS;
    var notes = rawNotes.map(function (r) { return String(r || '').trim(); }).filter(Boolean);

    // Ensure domestic-only legal notice is always present in remarks
    var hasDomesticNote = notes.some(function (n) {
      return n.indexOf('CE') !== -1 || n.indexOf('国内限定') !== -1;
    });
    if (!hasDomesticNote) {
      notes.unshift(DEFAULT_REMARKS[0]);
    }

    var gasEndpoint = typeof qc.gasEndpoint === 'string' ? qc.gasEndpoint.trim() : '';
    var subject = String(qc.subjectDefault || qc.subject || qc.defaultSubject || 'StatBoard Edu（SB-EDU-20）御見積書').trim();

    var regionNoticeTitle = String(
      rp.formNoticeTitle || '日本国内限定販売 / JAPAN DOMESTIC ONLY'
    ).trim();
    var regionNoticeJp = String(
      rp.formNoticeBody ||
      rp.formNoticeJp ||
      '本製品は CE / UKCA / FCC 等の海外安全・EMC 認証を取得していません。EU・英国・北米等、日本国外への販売・発送・輸出および海外での使用は法律上承ることができません。'
    ).trim();
    var regionNoticeEn = String(
      rp.bannerTextEn ||
      rp.formNoticeEn ||
      'NOTICE: StatBoard Edu is sold and shipped exclusively within Japan. Not CE / UKCA / FCC certified. Export or overseas use is prohibited.'
    ).trim();
    var blockedTitle = String(
      rp.blockedTitle || '日本国外への販売・発送には対応しておりません / NOT AVAILABLE OUTSIDE JAPAN'
    ).trim();
    var blockedBody = String(
      rp.blockedBody ||
      'StatBoard Edu は CE / UKCA / FCC 等の海外規制認証を取得していないため、日本国外からのご注文・国外配送・輸出向け見積書の発行は承れません。'
    ).trim();
    var consentDomesticLabel = String(
      rp.consentDomesticLabel ||
      '納品先および使用場所は日本国内であり、日本国外への輸出・持ち出し・転売を行わないことに同意します。'
    ).trim();
    var consentCertificationLabel = String(
      rp.consentCertificationLabel ||
      '本製品は CE / UKCA / FCC 等の海外規制認証を取得していない日本国内向け製品であることを確認しました。'
    ).trim();
    var deliveryAreaText = String(
      rp.deliveryAreaText || '日本国内ご指定場所（国外発送不可）'
    ).trim();
    var exportRestrictionNote = String(
      rp.exportRestrictionNote || '日本国内限定販売・CE / UKCA / FCC 未取得・輸出不可'
    ).trim();

    var splitDefault = qc.defaultSplitClassPack !== undefined
      ? Boolean(qc.defaultSplitClassPack)
      : (qc.splitPackDefault !== false);

    return {
      items: items,
      options: options,
      packSplits: normalizePackSplits(qc, items),
      splitPackDefault: splitDefault,
      taxRate: taxRate,
      validDays: validDays,
      shippingRules: {
        freeThresholdExclTax: freeThresholdExclTax,
        defaultFeeExclTax: defaultFeeExclTax
      },
      issuer: issuer,
      hasOfficialIssuer: hasOfficialIssuer,
      notes: notes,
      gasEndpoint: isValidGasEndpoint(gasEndpoint) ? gasEndpoint : '',
      subject: subject,
      regionNoticeTitle: regionNoticeTitle,
      regionNoticeJp: regionNoticeJp,
      regionNoticeEn: regionNoticeEn,
      blockedTitle: blockedTitle,
      blockedBody: blockedBody,
      consentDomesticLabel: consentDomesticLabel,
      consentCertificationLabel: consentCertificationLabel,
      deliveryAreaText: deliveryAreaText,
      exportRestrictionNote: exportRestrictionNote
    };
  }

  function resolvePaymentTerms(customerType, tradeChannel) {
    if (tradeChannel === 'dealer') {
      return '理化学商社・大学生協の決済規定に準拠（税抜 50,000 円以上対象）';
    }
    if (customerType === 'academic') {
      return '公費後払い（検収後末締め翌月末払い）または銀行振込';
    }
    if (customerType === 'corporate') {
      return '法人請求書払い（検収後末締め翌月末）または銀行振込';
    }
    return '銀行振込（前払い）';
  }

  function resolveTradeChannelLabel(tradeChannel) {
    return tradeChannel === 'dealer'
      ? '理化学商社・大学生協経由'
      : '自社直販（銀行振込 / 公費後払い / 法人請求書払い）';
  }

  function resolveCustomerTypeLabel(customerType) {
    if (customerType === 'corporate') return '民間企業（法人）';
    if (customerType === 'individual') return '個人購入';
    return '大学・高専・研究機関（公費）';
  }

  /* ------------------------------------------------------------------------
     Core Quote Calculation (Public: buildQuoteData)
     ------------------------------------------------------------------------ */
  function buildQuoteData(formState, siteContent) {
    var cfg = normalizeConfig(siteContent);
    var fs = formState && typeof formState === 'object' ? formState : {};
    var quantities = fs.quantities && typeof fs.quantities === 'object' ? fs.quantities : {};
    var optionQuantities = fs.optionQuantities && typeof fs.optionQuantities === 'object' ? fs.optionQuantities : {};
    var optionSelections = fs.selectedOptions && typeof fs.selectedOptions === 'object' ? fs.selectedOptions : {};
    var splitPackItems = fs.splitPackItems !== undefined ? Boolean(fs.splitPackItems) : cfg.splitPackDefault;

    var lineItems = [];
    var rawSkuItems = [];
    var subtotalExTax = 0;
    var maxLeadDays = 0;
    var maxLeadTimeLabel = '';

    for (var i = 0; i < cfg.items.length; i++) {
      var entry = cfg.items[i];
      var rawQty = quantities[entry.sku];
      var qty = Math.max(0, Math.min(999, Math.floor(parseNumeric(rawQty, 0))));
      if (qty <= 0) continue;

      rawSkuItems.push({ sku: entry.sku, quantity: qty, name: entry.name });

      if (entry.leadTimeMaxDays >= maxLeadDays) {
        maxLeadDays = entry.leadTimeMaxDays;
        maxLeadTimeLabel = entry.leadTime;
      }

      var splitDef = splitPackItems && cfg.packSplits[entry.sku];
      if (splitDef && splitDef.length > 0) {
        for (var s = 0; s < splitDef.length; s++) {
          var part = splitDef[s];
          var partQty = part.qtyPerPack * qty;
          var partTotal = part.unitPriceExclTax * partQty;
          subtotalExTax += partTotal;
          lineItems.push({
            sku: part.sku,
            parentSku: entry.sku,
            name: part.name,
            unit: part.unit,
            description: part.description,
            leadTime: entry.leadTime,
            isOption: false,
            isSplitPart: true,
            quantity: partQty,
            unitPriceExTax: part.unitPriceExclTax,
            unitPriceIncTax: Math.floor(part.unitPriceExclTax * (1 + cfg.taxRate)),
            lineTotalExTax: partTotal
          });
        }
      } else {
        var lineTotalExTax = entry.priceExclTax * qty;
        subtotalExTax += lineTotalExTax;
        lineItems.push({
          sku: entry.sku,
          name: entry.name,
          unit: entry.unit,
          description: entry.description,
          leadTime: entry.leadTime,
          isOption: false,
          isSplitPart: false,
          quantity: qty,
          unitPriceExTax: entry.priceExclTax,
          unitPriceIncTax: Math.floor(entry.priceExclTax * (1 + cfg.taxRate)),
          lineTotalExTax: lineTotalExTax
        });
      }
    }

    var selectedOptionRecords = [];
    for (var j = 0; j < cfg.options.length; j++) {
      var opt = cfg.options[j];
      if (opt.quantifiable) {
        var oQty = Math.max(0, Math.min(999, Math.floor(parseNumeric(optionQuantities[opt.id], 0))));
        if (oQty <= 0) continue;
        var optTotal = opt.priceExclTax * oQty;
        subtotalExTax += optTotal;
        selectedOptionRecords.push({
          id: opt.id,
          sku: opt.sku,
          label: opt.label,
          note: opt.note,
          quantity: oQty,
          unitPriceExclTax: opt.priceExclTax
        });
        lineItems.push({
          sku: opt.sku,
          name: opt.label,
          unit: opt.unit,
          description: opt.note,
          leadTime: '',
          isOption: true,
          isSplitPart: false,
          quantity: oQty,
          unitPriceExTax: opt.priceExclTax,
          unitPriceIncTax: Math.floor(opt.priceExclTax * (1 + cfg.taxRate)),
          lineTotalExTax: optTotal
        });
      } else {
        if (!optionSelections[opt.id]) continue;
        selectedOptionRecords.push({
          id: opt.id,
          sku: opt.sku,
          label: opt.label,
          note: opt.note,
          quantity: 1,
          unitPriceExclTax: opt.priceExclTax
        });
        if (opt.priceExclTax > 0) {
          subtotalExTax += opt.priceExclTax;
          lineItems.push({
            sku: opt.sku,
            name: opt.label,
            unit: opt.unit,
            description: opt.note,
            leadTime: '',
            isOption: true,
            isSplitPart: false,
            quantity: 1,
            unitPriceExTax: opt.priceExclTax,
            unitPriceIncTax: Math.floor(opt.priceExclTax * (1 + cfg.taxRate)),
            lineTotalExTax: opt.priceExclTax
          });
        }
      }
    }

    var hasProductItems = rawSkuItems.length > 0;
    var hasItems = lineItems.length > 0;
    var shippingFree = hasItems && subtotalExTax >= cfg.shippingRules.freeThresholdExclTax;
    var shippingExTax = !hasItems ? 0 : (shippingFree ? 0 : cfg.shippingRules.defaultFeeExclTax);
    var amountToFreeShipping = hasItems && !shippingFree
      ? Math.max(0, cfg.shippingRules.freeThresholdExclTax - subtotalExTax)
      : 0;

    var taxableAmount = subtotalExTax + shippingExTax;
    var taxAmount = Math.floor(taxableAmount * cfg.taxRate);
    var totalIncTax = taxableAmount + taxAmount;

    var issuedAt = fs.issuedAt instanceof Date ? fs.issuedAt : new Date();
    var validUntil = new Date(issuedAt.getTime() + cfg.validDays * 24 * 60 * 60 * 1000);
    var quoteNumber = fs.quoteNumber && String(fs.quoteNumber).trim()
      ? String(fs.quoteNumber).trim()
      : generateQuoteNumber(issuedAt);

    var customerType = (fs.customerType === 'corporate' || fs.customerType === 'individual') ? fs.customerType : 'academic';
    var tradeChannel = fs.tradeChannel === 'dealer' ? 'dealer' : 'direct';
    var region = fs.region === 'OVERSEAS' ? 'OVERSEAS' : 'JP';
    var prefecture = String(fs.prefecture || '').trim();
    var postalCode = formatJapanesePostalCode(fs.postalCode || '');
    var honorific = fs.honorific === '様' ? '様' : (customerType === 'individual' ? '様' : '御中');

    var recipient = {
      customerType: customerType,
      customerTypeLabel: resolveCustomerTypeLabel(customerType),
      tradeChannel: tradeChannel,
      tradeChannelLabel: resolveTradeChannelLabel(tradeChannel),
      region: region,
      prefecture: prefecture,
      postalCode: postalCode,
      organization: String(fs.organization || '').trim(),
      department: String(fs.department || '').trim(),
      contactName: String(fs.contactName || '').trim(),
      honorific: honorific,
      email: String(fs.email || '').trim(),
      purpose: String(fs.purpose || '').trim()
    };

    var remarks = cfg.notes.slice();
    if (!sanitizeIssuerField(cfg.issuer.invoiceNumber)) {
      remarks.push('適格請求書（インボイス）：現時点では未登録（登録完了時に正式記載）');
    }
    for (var k = 0; k < selectedOptionRecords.length; k++) {
      var selOpt = selectedOptionRecords[k];
      if (selOpt.unitPriceExclTax === 0) {
        remarks.push('ご選択オプション：' + selOpt.label + (selOpt.note ? '（' + selOpt.note + '）' : ''));
      }
    }
    if (recipient.purpose) {
      remarks.push('お客様ご記入事項（用途・備考）：' + recipient.purpose);
    }

    var isOfficialQuote = Boolean(cfg.gasEndpoint && cfg.hasOfficialIssuer);
    var documentTitle = isOfficialQuote ? '御 見 積 書' : '御 見 積 書（参考見積）';
    var deliveryLocation = prefecture
      ? ('日本国内ご指定場所（' + prefecture + (postalCode ? ' 〒' + postalCode : '') + '／国外発送不可）')
      : cfg.deliveryAreaText;

    return {
      quoteNumber: quoteNumber,
      documentTitle: documentTitle,
      isOfficialQuote: isOfficialQuote,
      issuedAtIso: issuedAt.toISOString(),
      issuedDateStr: formatDateJP(issuedAt),
      validUntilStr: formatDateJP(validUntil),
      validDays: cfg.validDays,
      subject: cfg.subject,
      leadTimeSummary: maxLeadTimeLabel || '受注後 5–10 営業日',
      deliveryLocation: deliveryLocation,
      paymentTerms: resolvePaymentTerms(customerType, tradeChannel),
      tradeChannelLabel: recipient.tradeChannelLabel,
      regionRestrictionText: cfg.exportRestrictionNote,
      splitPackItems: splitPackItems,
      recipient: recipient,
      issuer: cfg.issuer,
      rawSkuItems: rawSkuItems,
      lineItems: lineItems,
      hasProductItems: hasProductItems,
      selectedOptions: selectedOptionRecords,
      totalQuantity: lineItems.reduce(function (acc, item) { return acc + item.quantity; }, 0),
      subtotalExTax: subtotalExTax,
      shippingExTax: shippingExTax,
      shippingFree: shippingFree,
      freeShippingThreshold: cfg.shippingRules.freeThresholdExclTax,
      amountToFreeShipping: amountToFreeShipping,
      taxableAmount: taxableAmount,
      taxRate: cfg.taxRate,
      taxPercent: Math.round(cfg.taxRate * 100),
      taxAmount: taxAmount,
      totalIncTax: totalIncTax,
      remarks: remarks,
      domesticUseAgreed: Boolean(fs.domesticUseAgreed),
      noExportAgreed: Boolean(fs.noExportAgreed),
      mode: cfg.gasEndpoint ? 'gas' : 'instant',
      gasEndpoint: cfg.gasEndpoint
    };
  }

  function isDomesticCompliant(formState) {
    if (!formState || formState.region !== 'JP') return false;
    if (!isValidPrefecture(formState.prefecture)) return false;
    if (!isValidJapanesePostalCode(formState.postalCode)) return false;
    if (formState.domesticUseAgreed !== true) return false;
    if (formState.noExportAgreed !== true) return false;
    var badKw = detectOverseasKeyword([
      formState.organization,
      formState.department,
      formState.contactName,
      formState.purpose
    ]);
    return !badKw;
  }

  function validateForm(formState, quoteData) {
    var errors = [];
    if (!formState || formState.region !== 'JP') {
      errors.push({
        field: 'region',
        code: 'REGION_RESTRICTED',
        message: '日本国外への販売・発送・見積書発行は法令・認証制約（CE / UKCA / FCC 未取得）により承ることができません。'
      });
      return { valid: false, regionBlocked: true, errors: errors };
    }

    if (!isValidPrefecture(formState.prefecture)) {
      errors.push({ field: 'prefecture', message: '納品先の都道府県（日本国内 47 都道府県）を選択してください。' });
    }
    if (!isValidJapanesePostalCode(formState.postalCode)) {
      errors.push({ field: 'postalCode', message: '日本国内の郵便番号 7 桁（例：113-0033）を正しく入力してください。' });
    }

    var detectedOverseas = detectOverseasKeyword([
      formState.organization,
      formState.department,
      formState.contactName,
      formState.purpose
    ]);
    if (detectedOverseas) {
      errors.push({
        field: 'purpose',
        code: 'REGION_RESTRICTED',
        message: '日本国外向け・輸出・海外転送に関する記載（"' + detectedOverseas + '"）が検出されました。本製品は日本国内限定販売のため発行できません。'
      });
    }

    if (formState.domesticUseAgreed !== true) {
      errors.push({ field: 'domesticUseAgreed', message: '「日本国内納品・国内使用および輸出・転売不可」の誓約にチェックしてください。' });
    }
    if (formState.noExportAgreed !== true) {
      errors.push({ field: 'noExportAgreed', message: '「CE / UKCA / FCC 等の海外規制認証未取得の確認」にチェックしてください。' });
    }

    if (!quoteData.hasProductItems) {
      errors.push({ field: 'quantities', message: '見積対象の製品を 1 点以上選択してください。' });
    }

    if (formState.tradeChannel === 'dealer' && quoteData.subtotalExTax < DEALER_MIN_SUBTOTAL_EX_TAX) {
      errors.push({
        field: 'tradeChannel',
        code: 'DEALER_MIN_NOT_MET',
        message: '理化学商社・大学生協経由は税抜 50,000 円以上が対象です。自社直販へ切り替えるか数量をご調整ください。'
      });
    }

    var isIndividual = formState.customerType === 'individual';
    if (!isIndividual && (!formState.organization || !formState.organization.trim())) {
      errors.push({ field: 'organization', message: '所属機関名（大学・高専・企業・団体名）を入力してください。' });
    }
    if (!formState.contactName || !formState.contactName.trim()) {
      errors.push({ field: 'contactName', message: 'ご担当者名（個人購入の場合はお名前）を入力してください。' });
    }
    if (!isValidEmail(formState.email)) {
      errors.push({ field: 'email', message: '有効なメールアドレスを入力してください。' });
    }

    return {
      valid: errors.length === 0,
      regionBlocked: Boolean(detectedOverseas),
      errors: errors
    };
  }

  /* ------------------------------------------------------------------------
     Official Japanese A4 Business Quote HTML Renderer (Placeholder-Free)
     ------------------------------------------------------------------------ */
  function buildRecipientLinesHtml(recipient) {
    var org = escapeHtml(recipient.organization || '');
    var dept = escapeHtml(recipient.department || '');
    var contact = escapeHtml(recipient.contactName || '');
    var html = '';

    if (recipient.customerType === 'individual' && !org) {
      html += '<div class="sbq-doc-org">' + (contact || 'ご依頼者') + ' 様</div>';
      if (dept) {
        html += '<div class="sbq-doc-dept">' + dept + '</div>';
      }
      return html;
    }

    if (recipient.honorific === '御中') {
      html += '<div class="sbq-doc-org">' + (org || '（所属機関名）') + (dept ? '' : ' 御中') + '</div>';
      if (dept) {
        html += '<div class="sbq-doc-dept">' + dept + ' 御中</div>';
      }
      if (contact) {
        html += '<div class="sbq-doc-contact">ご担当：' + contact + ' 様</div>';
      }
    } else {
      if (org) html += '<div class="sbq-doc-org">' + org + '</div>';
      if (dept) html += '<div class="sbq-doc-dept">' + dept + '</div>';
      html += '<div class="' + (org ? 'sbq-doc-contact' : 'sbq-doc-org') + '">' + (contact || 'ご担当者') + ' 様</div>';
    }
    return html;
  }

  function formatPostalAddress(postalCode, address) {
    var parts = [];
    if (postalCode) {
      parts.push(postalCode.indexOf('〒') === 0 ? postalCode : ('〒' + postalCode));
    }
    if (address) {
      parts.push(address);
    }
    return parts.join(' ');
  }

  function formatPrefixedLine(value, prefix, checkSubstrings) {
    if (!value) return '';
    for (var i = 0; i < checkSubstrings.length; i++) {
      if (value.indexOf(checkSubstrings[i]) !== -1) return value;
    }
    return prefix + value;
  }

  function renderQuoteSheetHtml(quoteData) {
    var q = quoteData;
    var issuer = q.issuer || DEFAULT_ISSUER;

    var rowsHtml = '';
    for (var i = 0; i < q.lineItems.length; i++) {
      var item = q.lineItems[i];
      var qtyDisplay = item.unit ? (item.quantity + ' ' + item.unit) : String(item.quantity);
      rowsHtml += ''
        + '<tr>'
        + '  <td class="sbq-center">' + (i + 1) + '</td>'
        + '  <td>'
        + '    <strong>' + escapeHtml(item.name) + '</strong>'
        + (item.description ? '<span class="sbq-doc-item-spec">' + escapeHtml(item.description) + '</span>' : '')
        + '  </td>'
        + '  <td class="sbq-doc-sku">' + escapeHtml(item.sku) + '</td>'
        + '  <td class="sbq-center">' + escapeHtml(qtyDisplay) + '</td>'
        + '  <td class="sbq-num">' + escapeHtml(formatYen(item.unitPriceExTax)) + '</td>'
        + '  <td class="sbq-num">' + escapeHtml(formatYen(item.lineTotalExTax)) + '</td>'
        + '</tr>';
    }

    var shippingLabel = q.shippingExTax === 0
      ? '¥0（送料無料）'
      : formatYen(q.shippingExTax);

    // Strictly omit any empty or placeholder issuer lines (T0000..., 000-0000, .example, 準備中 etc.)
    var issuerLines = '';
    var addrStr = formatPostalAddress(sanitizeIssuerField(issuer.postalCode), sanitizeIssuerField(issuer.address));
    if (addrStr) {
      issuerLines += '<div>' + escapeHtml(addrStr) + '</div>';
    } else {
      issuerLines += '<div>日本国内（正式販売開始時に所在地を公開）</div>';
    }
    var repStr = sanitizeIssuerField(issuer.representative);
    if (repStr) {
      issuerLines += '<div>' + escapeHtml(formatPrefixedLine(repStr, '代表：', ['代表'])) + '</div>';
    }
    var emailStr = sanitizeIssuerField(issuer.email);
    if (emailStr) {
      issuerLines += '<div>Email：' + escapeHtml(emailStr) + '</div>';
    }
    var phoneStr = sanitizeIssuerField(issuer.phone);
    if (phoneStr) {
      issuerLines += '<div>' + escapeHtml(formatPrefixedLine(phoneStr, 'TEL：', ['TEL', '電話'])) + '</div>';
    }
    var invoiceStr = sanitizeIssuerField(issuer.invoiceNumber);
    if (invoiceStr) {
      issuerLines += '<div>' + escapeHtml(formatPrefixedLine(invoiceStr, '登録番号：', ['登録番号'])) + '</div>';
    }

    var sealLines = escapeHtml(issuer.stampText || 'StatBoard\nLab').replace(/\n/g, '<br>');

    var remarksHtml = '';
    for (var r = 0; r < q.remarks.length; r++) {
      remarksHtml += '<li>' + escapeHtml(q.remarks[r]) + '</li>';
    }

    var bankStr = sanitizeIssuerField(issuer.bankInfo);
    var bankHtml = bankStr
      ? '<div class="sbq-doc-bank">' + escapeHtml(formatPrefixedLine(bankStr, 'お振込先：', ['振込先'])) + '</div>'
      : '';

    var titleSubHtml = q.isOfficialQuote
      ? ''
      : '<p class="sbq-doc-title-sub">ブラウザ発行参考見積書（正式押印版・公費三点セットはお取引手続き時に発行いたします）</p>';

    return ''
      + '<article class="sbq-paper" aria-label="御見積書">'
      + '  <header class="sbq-doc-header">'
      + '    <h1 class="sbq-doc-title">' + escapeHtml(q.documentTitle) + '</h1>'
      +      titleSubHtml
      + '  </header>'
      + '  <div class="sbq-doc-top">'
      + '    <div class="sbq-doc-left">'
      + '      <div class="sbq-doc-recipient">' + buildRecipientLinesHtml(q.recipient) + '</div>'
      + '      <p class="sbq-doc-greeting">下記の通り御見積申し上げます。</p>'
      + '      <p class="sbq-doc-subject"><strong>件名：</strong>' + escapeHtml(q.subject) + '</p>'
      + '      <div class="sbq-doc-total-box">'
      + '        <span class="sbq-doc-total-label">御見積金額（税込）</span>'
      + '        <div class="sbq-doc-total-val-wrap">'
      + '          <span class="sbq-doc-total-val">' + escapeHtml(formatYen(q.totalIncTax)) + '-</span>'
      + '          <span class="sbq-doc-total-tax">（うち消費税 ' + escapeHtml(q.taxPercent) + '%：' + escapeHtml(formatYen(q.taxAmount)) + '）</span>'
      + '        </div>'
      + '      </div>'
      + '    </div>'
      + '    <div class="sbq-doc-right">'
      + '      <table class="sbq-doc-meta">'
      + '        <tbody>'
      + '          <tr><th>見積番号</th><td>' + escapeHtml(q.quoteNumber) + '</td></tr>'
      + '          <tr><th>発行日</th><td>' + escapeHtml(q.issuedDateStr) + '</td></tr>'
      + '          <tr><th>有効期限</th><td>' + escapeHtml(q.validUntilStr) + '（' + escapeHtml(q.validDays) + '日間）</td></tr>'
      + '        </tbody>'
      + '      </table>'
      + '      <div class="sbq-doc-issuer-wrap">'
      + '        <div class="sbq-doc-issuer">'
      + '          <div class="sbq-doc-issuer-name">' + escapeHtml(issuer.companyName) + '</div>'
      +            issuerLines
      + '        </div>'
      + '        <div class="sbq-doc-seal" aria-label="角印欄">' + sealLines + '</div>'
      + '      </div>'
      + '    </div>'
      + '  </div>'
      + '  <table class="sbq-doc-conditions">'
      + '    <tbody>'
      + '      <tr>'
      + '        <th>納期目安</th><td>' + escapeHtml(q.leadTimeSummary) + '</td>'
      + '        <th>受渡場所</th><td>' + escapeHtml(q.deliveryLocation) + '</td>'
      + '      </tr>'
      + '      <tr>'
      + '        <th>支払条件</th><td>' + escapeHtml(q.paymentTerms) + '</td>'
      + '        <th>取引形態</th><td>' + escapeHtml(q.tradeChannelLabel) + '</td>'
      + '      </tr>'
      + '      <tr>'
      + '        <th>販売地域制限</th><td colspan="3">' + escapeHtml(q.regionRestrictionText) + '</td>'
      + '      </tr>'
      + '    </tbody>'
      + '  </table>'
      + '  <table class="sbq-doc-items">'
      + '    <thead>'
      + '      <tr>'
      + '        <th class="sbq-center" style="width:5%;">No.</th>'
      + '        <th style="width:41%;">品名・仕様</th>'
      + '        <th style="width:20%;">型番</th>'
      + '        <th class="sbq-center" style="width:10%;">数量</th>'
      + '        <th class="sbq-num" style="width:12%;">単価（税抜）</th>'
      + '        <th class="sbq-num" style="width:12%;">金額（税抜）</th>'
      + '      </tr>'
      + '    </thead>'
      + '    <tbody>' + rowsHtml + '</tbody>'
      + '  </table>'
      + '  <div class="sbq-doc-totals-wrap">'
      + '    <table class="sbq-doc-totals">'
      + '      <tbody>'
      + '        <tr><th>小計（税抜）</th><td>' + escapeHtml(formatYen(q.subtotalExTax)) + '</td></tr>'
      + '        <tr><th>送料（税抜）</th><td>' + escapeHtml(shippingLabel) + '</td></tr>'
      + '        <tr><th>消費税（' + escapeHtml(q.taxPercent) + '%）</th><td>' + escapeHtml(formatYen(q.taxAmount)) + '</td></tr>'
      + '        <tr class="sbq-doc-grand"><th>合計金額（税込）</th><td>' + escapeHtml(formatYen(q.totalIncTax)) + '</td></tr>'
      + '      </tbody>'
      + '    </table>'
      + '  </div>'
      + '  <section class="sbq-doc-section">'
      + '    <div class="sbq-doc-section-head">備考・お取引条件</div>'
      + '    <div class="sbq-doc-section-body">'
      + '      <ul class="sbq-doc-remarks-list">' + remarksHtml + '</ul>'
      +        bankHtml
      + '    </div>'
      + '  </section>'
      + '  <div class="sbq-doc-footer">' + escapeHtml(q.quoteNumber) + ' / ' + escapeHtml(issuer.companyName) + ' / JAPAN DOMESTIC ONLY</div>'
      + '</article>';
  }

  /* ------------------------------------------------------------------------
     Quote Text Formatter, Clipboard Copy & Mailto Builder
     ------------------------------------------------------------------------ */
  function buildQuotePlainText(quoteData) {
    var q = quoteData;
    var lines = [
      '【StatBoard Edu ' + (q.isOfficialQuote ? '御見積内容' : '参考見積内容') + '】',
      '----------------------------------------',
      '見積番号：' + q.quoteNumber,
      '発行日：' + q.issuedDateStr + '（有効期限：' + q.validUntilStr + '）',
      '購買区分：' + q.recipient.customerTypeLabel,
      '取引形態：' + q.recipient.tradeChannelLabel,
      '納品先地域：日本国内（' + q.recipient.prefecture + ' 〒' + q.recipient.postalCode + '）',
      '販売地域制限：' + q.regionRestrictionText,
      '国内使用・輸出不可誓約：同意済（CE/UKCA/FCC 未取得確認済）',
      q.recipient.organization ? ('所属機関：' + q.recipient.organization) : null,
      q.recipient.department ? ('部署・研究室：' + q.recipient.department) : null,
      'ご担当者名：' + q.recipient.contactName + '（宛名敬称：' + q.recipient.honorific + '）',
      '返信先メール：' + q.recipient.email,
      '----------------------------------------',
      '【見積明細】'
    ].filter(function (line) { return line !== null; });

    for (var i = 0; i < q.lineItems.length; i++) {
      var it = q.lineItems[i];
      lines.push(
        (i + 1) + '. ' + it.name + ' [' + it.sku + ']  数量: ' + it.quantity + (it.unit || '')
        + '  単価(税抜): ' + formatYen(it.unitPriceExTax)
        + '  小計(税抜): ' + formatYen(it.lineTotalExTax)
      );
    }

    lines.push('----------------------------------------');
    lines.push('小計（税抜）：' + formatYen(q.subtotalExTax));
    lines.push('送料（税抜）：' + (q.shippingExTax === 0 ? '¥0（送料無料）' : formatYen(q.shippingExTax)));
    lines.push('消費税（' + q.taxPercent + '%）：' + formatYen(q.taxAmount));
    lines.push('合計金額（税込）：' + formatYen(q.totalIncTax));
    lines.push('納期目安：' + q.leadTimeSummary);
    lines.push('支払条件：' + q.paymentTerms);

    if (q.selectedOptions && q.selectedOptions.length > 0) {
      lines.push('----------------------------------------');
      lines.push('【ご選択オプション】');
      for (var k = 0; k < q.selectedOptions.length; k++) {
        lines.push('- ' + q.selectedOptions[k].label + (q.selectedOptions[k].quantity > 1 ? (' x ' + q.selectedOptions[k].quantity) : ''));
      }
    }
    if (q.recipient.purpose) {
      lines.push('----------------------------------------');
      lines.push('用途・備考：' + q.recipient.purpose);
    }
    return lines.join('\r\n');
  }

  function buildMailtoUrl(quoteData) {
    var q = quoteData;
    if (!q || !hasValidIssuerEmail(q.issuer)) return '';
    var toEmail = sanitizeIssuerField(q.issuer.email);
    var subject = '【見積依頼・ご発注相談】' + q.quoteNumber + ' ' + (q.recipient.organization || q.recipient.contactName || '');
    var greeting = (q.issuer && q.issuer.companyName ? q.issuer.companyName : 'StatBoard Lab') + ' ご担当者様\r\n\r\n以下の内容にて見積書を発行いたしました。正式見積・ご発注手続きについてご連絡いたします。\r\n\r\n';
    return 'mailto:' + encodeURIComponent(toEmail)
      + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(greeting + buildQuotePlainText(q) + '\r\n');
  }

  function copyQuoteTextToClipboard(quoteData, triggerBtn) {
    if (!quoteData) return;
    var text = buildQuotePlainText(quoteData);
    var doneFeedback = function () {
      if (!triggerBtn) return;
      var orig = triggerBtn.getAttribute('data-sbq-orig-label') || triggerBtn.textContent;
      triggerBtn.setAttribute('data-sbq-orig-label', orig);
      triggerBtn.textContent = 'コピーしました（クリップボードへ保存済）';
      setTimeout(function () {
        triggerBtn.textContent = orig;
      }, 2400);
    };

    if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === 'function') {
      global.navigator.clipboard.writeText(text).then(doneFeedback).catch(function () {
        fallbackCopyText(text, doneFeedback);
      });
    } else {
      fallbackCopyText(text, doneFeedback);
    }
  }

  function fallbackCopyText(text, onDone) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      if (typeof onDone === 'function') onDone();
    } catch (_e) {}
  }

  /* ------------------------------------------------------------------------
     Print Root & Full-screen Preview Modal (Public: openPrintPreview)
     ------------------------------------------------------------------------ */
  function ensurePrintRoot() {
    var root = document.getElementById('sb-quote-print-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'sb-quote-print-root';
      root.setAttribute('aria-hidden', 'true');
      document.body.appendChild(root);
    }
    return root;
  }

  function populatePrintRoot(quoteData) {
    var root = ensurePrintRoot();
    root.innerHTML = renderQuoteSheetHtml(quoteData);
    document.body.classList.add('sbq-print-mode');
  }

  function triggerBrowserPrint(quoteData) {
    var target = quoteData || _activeModalQuote;
    if (target) {
      populatePrintRoot(target);
    }
    var prevTitle = document.title;
    var qNo = (target || {}).quoteNumber || 'QUOTE';
    document.title = '御見積書_' + qNo;
    try {
      global.print();
    } finally {
      setTimeout(function () {
        document.title = prevTitle;
      }, 300);
    }
  }

  function buildNextStepsHtml(quoteData) {
    var hasContactChannel = Boolean(quoteData && (hasValidIssuerEmail(quoteData.issuer) || quoteData.gasEndpoint));
    if (hasContactChannel) {
      return ''
        + '<div class="sbq-next-steps">'
        + '  <p class="sbq-next-steps-title">NEXT STEPS / 発行後のご発注フロー</p>'
        + '  <ol class="sbq-next-steps-list">'
        + '    <li>本見積書を PDF 保存・印刷し、学内稟議・公費申請・商社手配へご提出ください。</li>'
        + '    <li>「見積依頼メールを作成」より見積番号と発注予定をご連絡ください（公費発注書・法人請求書払い・生協伝票・銀行振込対応）。</li>'
        + '    <li>ご発注確定後、正式見積書（押印版）・納品書・請求書の 3 点書類を発行し日本国内へ出荷いたします。</li>'
        + '  </ol>'
        + '</div>';
    }
    return ''
      + '<div class="sbq-next-steps">'
      + '  <p class="sbq-next-steps-title">NEXT STEPS / 参考見積書のご活用案内</p>'
      + '  <ol class="sbq-next-steps-list">'
      + '    <li>本参考見積書を PDF 保存・印刷し、学内・社内稟議や予算試算にご活用ください。</li>'
      + '    <li>「見積内容をテキストコピー」で明細テキストを控えておくと、稟議書や予算メモへの転記に便利です。</li>'
      + '    <li>正式販売開始・窓口公開後に、本見積番号を添えて正式見積・ご発注をご依頼いただけます。</li>'
      + '  </ol>'
      + '</div>';
  }

  function ensurePreviewModal() {
    var modal = document.getElementById('sb-quote-preview-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sb-quote-preview-modal';
      modal.className = 'sbq-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', '御見積書プレビュー');
      modal.hidden = true;
      modal.innerHTML = ''
        + '<div class="sbq-modal-bar">'
        + '  <div class="sbq-modal-meta">'
        + '    <span class="sbq-modal-title">QUOTATION PREVIEW / A4 PORTRAIT</span>'
        + '    <span class="sbq-modal-qno" data-sbq-modal-qno></span>'
        + '  </div>'
        + '  <div class="sbq-modal-actions" data-sbq-modal-actions>'
        + '    <button type="button" class="sbq-btn sbq-btn-inline" data-sbq-modal-print>見積書を PDF 保存 / 印刷</button>'
        + '    <span data-sbq-modal-contact-slot></span>'
        + '    <button type="button" class="sbq-btn sbq-btn-secondary sbq-btn-inline" data-sbq-modal-close>閉じる</button>'
        + '  </div>'
        + '</div>'
        + '<div class="sbq-modal-viewport">'
        + '  <div data-sbq-modal-body></div>'
        + '  <div class="sbq-modal-guide" data-sbq-modal-guide></div>'
        + '</div>';

      document.body.appendChild(modal);

      modal.addEventListener('click', function (e) {
        if (e.target.closest('[data-sbq-modal-print]')) {
          triggerBrowserPrint(_activeModalQuote);
        } else if (e.target.closest('[data-sbq-modal-copy]')) {
          copyQuoteTextToClipboard(_activeModalQuote, e.target.closest('[data-sbq-modal-copy]'));
        } else if (e.target.closest('[data-sbq-modal-close]')) {
          closePrintPreview();
        }
      });
    }
    return modal;
  }

  function openPrintPreview(quoteData) {
    if (!quoteData || !Array.isArray(quoteData.lineItems)) return;
    _activeModalQuote = quoteData;

    populatePrintRoot(quoteData);

    var modal = ensurePreviewModal();
    var qnoEl = modal.querySelector('[data-sbq-modal-qno]');
    var bodyEl = modal.querySelector('[data-sbq-modal-body]');
    var slotEl = modal.querySelector('[data-sbq-modal-contact-slot]');
    var guideEl = modal.querySelector('[data-sbq-modal-guide]');

    if (qnoEl) qnoEl.textContent = quoteData.quoteNumber;
    if (bodyEl) bodyEl.innerHTML = renderQuoteSheetHtml(quoteData);
    if (slotEl) {
      var mailtoHref = buildMailtoUrl(quoteData);
      if (mailtoHref) {
        slotEl.innerHTML = '<a class="sbq-btn sbq-btn-secondary sbq-btn-inline" data-sbq-modal-mailto href="' + escapeHtml(mailtoHref) + '">見積依頼メールを作成</a>';
      } else {
        slotEl.innerHTML = '<button type="button" class="sbq-btn sbq-btn-secondary sbq-btn-inline" data-sbq-modal-copy>見積内容をテキストコピー</button>';
      }
    }
    if (guideEl) guideEl.innerHTML = buildNextStepsHtml(quoteData);

    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    var printBtn = modal.querySelector('[data-sbq-modal-print]');
    if (printBtn) {
      setTimeout(function () { printBtn.focus(); }, 20);
    }
  }

  function closePrintPreview() {
    var modal = document.getElementById('sb-quote-preview-modal');
    if (modal) modal.hidden = true;
    _activeModalQuote = null;
    document.body.style.overflow = '';
    document.body.classList.remove('sbq-print-mode');
  }

  function bindGlobalEventsOnce() {
    if (_globalEventsBound) return;
    _globalEventsBound = true;

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && _activeModalQuote) {
        closePrintPreview();
      }
    });

    // Listen to "ADD TO QUOTE" / Fast-Track clicks dispatched from app.js (#lineup)
    global.addEventListener('statboard:select-sku', function (e) {
      var sku = e && e.detail && e.detail.sku ? String(e.detail.sku) : '';
      var buyerType =
        e && e.detail && e.detail.buyerType ? String(e.detail.buyerType) : '';
      if (!sku || !_activeContainer) return;
      var entry = _stateStore.get(_activeContainer);
      if (!entry || entry.state.region !== 'JP') return;
      if (
        buyerType === 'individual' ||
        buyerType === 'corporate' ||
        buyerType === 'academic'
      ) {
        entry.state.customerType = buyerType;
        entry.state.honorific = buyerType === 'individual' ? '様' : '御中';
        applyCustomerTypeDom(_activeContainer, entry.state);
      }
      var cur = Math.max(0, Math.floor(parseNumeric(entry.state.quantities[sku], 0)));
      entry.state.quantities[sku] = Math.min(999, cur + 1);
      updateSummaryDom(_activeContainer, entry.state, entry.siteContent);
    });
  }

  /* ------------------------------------------------------------------------
     Interactive Web Form UI (Public: mount)
     ------------------------------------------------------------------------ */
  function createInitialState(cfg) {
    return {
      region: 'JP',
      prefecture: '',
      postalCode: '',
      domesticUseAgreed: false,
      noExportAgreed: false,
      customerType: 'academic',
      tradeChannel: 'direct',
      splitPackItems: cfg ? cfg.splitPackDefault : true,
      quantities: {},
      optionQuantities: {},
      selectedOptions: {},
      organization: '',
      department: '',
      contactName: '',
      honorific: '御中',
      email: '',
      purpose: '',
      submitting: false,
      lastQuote: null,
      statusType: '',
      statusTitle: '',
      statusMessage: '',
      statusErrors: []
    };
  }

  function renderCatalogRowsHtml(items, quantities, taxRate, disabledAttr) {
    var html = '';
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var qty = Math.max(0, Math.floor(parseNumeric(quantities[item.sku], 0)));
      var lineTotal = item.priceExclTax * qty;
      var incUnit = Math.floor(item.priceExclTax * (1 + taxRate));
      var skuEsc = escapeHtml(item.sku);
      html += ''
        + '<tr data-sbq-row="' + skuEsc + '" class="' + (qty > 0 ? 'sbq-row-active' : '') + '">'
        + '  <td class="sbq-col-item">'
        + '    <span class="sbq-sku">' + skuEsc + (item.recommended ? ' / STANDARD' : '') + '</span>'
        + '    <span class="sbq-item-name">' + escapeHtml(item.name) + '</span>'
        + (item.description ? '<span class="sbq-item-desc">' + escapeHtml(item.description) + '</span>' : '')
        + '  </td>'
        + '  <td class="sbq-col-price sbq-col-num">'
        + '    <span class="sbq-price-main">' + escapeHtml(formatYen(item.priceExclTax)) + '</span>'
        + '    <span class="sbq-price-sub">税込 ' + escapeHtml(formatYen(incUnit)) + ' / ' + escapeHtml(item.unit) + '</span>'
        + '  </td>'
        + '  <td class="sbq-col-qty">'
        + '    <div class="sbq-stepper">'
        + '      <button type="button" class="sbq-step-btn" data-sbq-dec="' + skuEsc + '" aria-label="' + escapeHtml(item.name) + ' の数量を減らす"' + disabledAttr + '>-</button>'
        + '      <input type="number" min="0" max="999" step="1" inputmode="numeric" class="sbq-qty-input" data-sbq-qty="' + skuEsc + '" value="' + qty + '" aria-label="' + escapeHtml(item.name) + ' の数量"' + disabledAttr + '>'
        + '      <button type="button" class="sbq-step-btn" data-sbq-inc="' + skuEsc + '" aria-label="' + escapeHtml(item.name) + ' の数量を増やす"' + disabledAttr + '>+</button>'
        + '    </div>'
        + '  </td>'
        + '  <td class="sbq-col-sub sbq-col-num">'
        + '    <span class="sbq-line-total ' + (qty === 0 ? 'sbq-muted' : '') + '" data-sbq-subtotal="' + skuEsc + '">' + escapeHtml(formatYen(lineTotal)) + '</span>'
        + '  </td>'
        + '</tr>';
    }
    return html;
  }

  function renderOptionsHtml(options, state, taxRate, disabledAttr) {
    if (!options || options.length === 0) return '';
    var rows = '';
    for (var i = 0; i < options.length; i++) {
      var opt = options[i];
      var idEsc = escapeHtml(opt.id);
      if (opt.quantifiable) {
        var oQty = Math.max(0, Math.floor(parseNumeric(state.optionQuantities[opt.id], 0)));
        var incOpt = Math.floor(opt.priceExclTax * (1 + taxRate));
        var optSub = opt.priceExclTax * oQty;
        rows += ''
          + '<div class="sbq-option-qty-row' + (oQty > 0 ? ' sbq-row-active' : '') + '" data-sbq-opt-row="' + idEsc + '">'
          + '  <div class="sbq-option-qty-info">'
          + '    <span class="sbq-sku">' + escapeHtml(opt.sku) + '</span>'
          + '    <span class="sbq-option-label">' + escapeHtml(opt.label) + '</span>'
          + '    <span class="sbq-option-sub">単価：税抜 ' + escapeHtml(formatYen(opt.priceExclTax)) + '（税込 ' + escapeHtml(formatYen(incOpt)) + ' / ' + escapeHtml(opt.unit) + '）' + (opt.note ? ' — ' + escapeHtml(opt.note) : '') + '</span>'
          + '  </div>'
          + '  <div class="sbq-option-qty-right">'
          + '    <div class="sbq-stepper">'
          + '      <button type="button" class="sbq-step-btn" data-sbq-opt-dec="' + idEsc + '" aria-label="' + escapeHtml(opt.label) + ' の数量を減らす"' + disabledAttr + '>-</button>'
          + '      <input type="number" min="0" max="999" step="1" inputmode="numeric" class="sbq-qty-input" data-sbq-opt-qty="' + idEsc + '" value="' + oQty + '" aria-label="' + escapeHtml(opt.label) + ' の数量"' + disabledAttr + '>'
          + '      <button type="button" class="sbq-step-btn" data-sbq-opt-inc="' + idEsc + '" aria-label="' + escapeHtml(opt.label) + ' の数量を増やす"' + disabledAttr + '>+</button>'
          + '    </div>'
          + '    <span class="sbq-line-total ' + (oQty === 0 ? 'sbq-muted' : '') + '" data-sbq-opt-subtotal="' + idEsc + '">' + escapeHtml(formatYen(optSub)) + '</span>'
          + '  </div>'
          + '</div>';
      } else {
        var checked = Boolean(state.selectedOptions[opt.id]);
        var metaText = opt.priceExclTax > 0
          ? ('+ ' + formatYen(opt.priceExclTax) + '（税抜）')
          : (opt.note || '無償対応');
        rows += ''
          + '<button type="button" role="checkbox" aria-checked="' + (checked ? 'true' : 'false') + '" '
          + '  class="sbq-option-btn' + (checked ? ' sbq-option-checked' : '') + '" '
          + '  data-sbq-option="' + idEsc + '"' + disabledAttr + '>'
          + '  <span class="sbq-option-left">'
          + '    <span class="sbq-option-box" aria-hidden="true"></span>'
          + '    <span class="sbq-option-label">' + escapeHtml(opt.label) + '</span>'
          + '  </span>'
          + '  <span class="sbq-option-meta">' + escapeHtml(metaText) + '</span>'
          + '</button>';
      }
    }
    return ''
      + '<div class="sbq-subtable-label">OPTIONS / 有償オプション・ご要望</div>'
      + '<div class="sbq-options-list">' + rows + '</div>';
  }

  function renderPrefectureOptionsHtml(selectedPref) {
    var html = '<option value="">都道府県を選択してください（日本国内限定）</option>';
    for (var i = 0; i < PREFECTURES_47.length; i++) {
      var p = PREFECTURES_47[i];
      html += '<option value="' + escapeHtml(p) + '"' + (selectedPref === p ? ' selected' : '') + '>' + escapeHtml(p) + '</option>';
    }
    return html;
  }

  function applyRegionLockDom(containerEl, state) {
    var isOverseas = state.region !== 'JP';
    var overseasBox = containerEl.querySelector('[data-sbq-overseas-block]');
    var lockedAreas = containerEl.querySelectorAll('[data-sbq-lockable]');
    var submitBtn = containerEl.querySelector('[data-sbq-submit]');
    var pledgeHint = containerEl.querySelector('[data-sbq-pledge-hint]');

    if (overseasBox) overseasBox.hidden = !isOverseas;

    for (var i = 0; i < lockedAreas.length; i++) {
      lockedAreas[i].classList.toggle('sbq-locked-area', isOverseas);
      var controls = lockedAreas[i].querySelectorAll('input, select, textarea, button');
      for (var c = 0; c < controls.length; c++) {
        controls[c].disabled = isOverseas;
      }
    }

    var pledgesReady = state.domesticUseAgreed && state.noExportAgreed;
    if (submitBtn) {
      submitBtn.disabled = isOverseas || state.submitting;
      submitBtn.setAttribute('aria-disabled', (isOverseas || !pledgesReady || state.submitting) ? 'true' : 'false');
    }
    if (pledgeHint) {
      pledgeHint.hidden = isOverseas || pledgesReady;
    }

    var regBtns = containerEl.querySelectorAll('[data-sbq-region]');
    for (var r = 0; r < regBtns.length; r++) {
      var act = regBtns[r].getAttribute('data-sbq-region') === state.region;
      regBtns[r].classList.toggle('sbq-active', act);
      regBtns[r].setAttribute('aria-pressed', act ? 'true' : 'false');
    }
  }

  function applyCustomerTypeDom(containerEl, state) {
    var isIndividual = state.customerType === 'individual';
    var isOverseas = state.region !== 'JP';

    if (isIndividual && state.tradeChannel === 'dealer') {
      state.tradeChannel = 'direct';
    }

    var orgReqEl = containerEl.querySelector('[data-sbq-org-req]');
    var orgInput = containerEl.querySelector('[data-sbq-field="organization"]');
    var emailInput = containerEl.querySelector('[data-sbq-field="email"]');

    if (orgReqEl) orgReqEl.textContent = isIndividual ? 'OPTIONAL' : 'REQUIRED';
    if (orgInput) {
      if (isIndividual) {
        orgInput.removeAttribute('required');
        orgInput.setAttribute('placeholder', '任意（個人購入時は空欄可）');
      } else {
        orgInput.setAttribute('required', '');
        orgInput.setAttribute('placeholder', state.customerType === 'corporate' ? '例：株式会社〇〇 研究開発部' : '例：〇〇大学 理工学部');
      }
    }
    if (emailInput) {
      emailInput.setAttribute(
        'placeholder',
        isIndividual ? 'name@domain.jp' : (state.customerType === 'corporate' ? 'name@company.co.jp' : 'name@university.ac.jp')
      );
    }

    var ctBtns = containerEl.querySelectorAll('[data-sbq-customer-type]');
    for (var i = 0; i < ctBtns.length; i++) {
      var isAct = ctBtns[i].getAttribute('data-sbq-customer-type') === state.customerType;
      ctBtns[i].classList.toggle('sbq-active', isAct);
      ctBtns[i].setAttribute('aria-pressed', isAct ? 'true' : 'false');
    }

    var chBtns = containerEl.querySelectorAll('[data-sbq-channel]');
    for (var c = 0; c < chBtns.length; c++) {
      var chVal = chBtns[c].getAttribute('data-sbq-channel');
      var chAct = chVal === state.tradeChannel;
      chBtns[c].classList.toggle('sbq-active', chAct);
      chBtns[c].setAttribute('aria-pressed', chAct ? 'true' : 'false');
      if (chVal === 'dealer') {
        chBtns[c].disabled = isOverseas || isIndividual;
      }
    }

    var indStripeBox = containerEl.querySelector('[data-sbq-individual-stripe]');
    if (indStripeBox) {
      indStripeBox.hidden = !(isIndividual && !isOverseas);
    }

    var allHon = containerEl.querySelectorAll('[data-sbq-honorific]');
    for (var h = 0; h < allHon.length; h++) {
      var hAct = allHon[h].getAttribute('data-sbq-honorific') === state.honorific;
      allHon[h].classList.toggle('sbq-active', hAct);
      allHon[h].setAttribute('aria-pressed', hAct ? 'true' : 'false');
    }
  }

  function clearErrorStatusIfNeeded(containerEl, state) {
    if (state && state.statusType === 'error') {
      state.statusType = '';
      state.statusTitle = '';
      state.statusMessage = '';
      state.statusErrors = [];
      clearFieldValidationMarks(containerEl);
      updateStatusDom(containerEl, state);
    }
  }

  function updateSummaryDom(containerEl, state, siteContent) {
    var q = buildQuoteData(state, siteContent);
    var cfg = normalizeConfig(siteContent);

    for (var i = 0; i < cfg.items.length; i++) {
      var entry = cfg.items[i];
      var qty = Math.max(0, Math.min(999, Math.floor(parseNumeric(state.quantities[entry.sku], 0))));
      var sel = escapeAttrSelector(entry.sku);
      var rowEl = containerEl.querySelector('[data-sbq-row="' + sel + '"]');
      var subEl = containerEl.querySelector('[data-sbq-subtotal="' + sel + '"]');
      var inputEl = containerEl.querySelector('[data-sbq-qty="' + sel + '"]');
      if (rowEl) rowEl.classList.toggle('sbq-row-active', qty > 0);
      if (subEl) {
        subEl.textContent = formatYen(entry.priceExclTax * qty);
        subEl.classList.toggle('sbq-muted', qty === 0);
      }
      if (inputEl && document.activeElement !== inputEl) {
        inputEl.value = String(qty);
      }
    }

    for (var j = 0; j < cfg.options.length; j++) {
      var opt = cfg.options[j];
      if (!opt.quantifiable) continue;
      var oQty = Math.max(0, Math.min(999, Math.floor(parseNumeric(state.optionQuantities[opt.id], 0))));
      var oSel = escapeAttrSelector(opt.id);
      var oRow = containerEl.querySelector('[data-sbq-opt-row="' + oSel + '"]');
      var oSub = containerEl.querySelector('[data-sbq-opt-subtotal="' + oSel + '"]');
      var oIn = containerEl.querySelector('[data-sbq-opt-qty="' + oSel + '"]');
      if (oRow) oRow.classList.toggle('sbq-row-active', oQty > 0);
      if (oSub) {
        oSub.textContent = formatYen(opt.priceExclTax * oQty);
        oSub.classList.toggle('sbq-muted', oQty === 0);
      }
      if (oIn && document.activeElement !== oIn) {
        oIn.value = String(oQty);
      }
    }

    var listEl = containerEl.querySelector('[data-sbq-summary-items]');
    if (listEl) {
      if (q.lineItems.length === 0) {
        listEl.innerHTML = '<li class="sbq-summary-empty">製品が選択されていません（最低 1 点選択）</li>';
      } else {
        listEl.innerHTML = q.lineItems.map(function (it) {
          return '<li><span>' + escapeHtml(it.name) + ' x ' + escapeHtml(it.quantity) + escapeHtml(it.unit || '') + '</span><span>' + escapeHtml(formatYen(it.lineTotalExTax)) + '</span></li>';
        }).join('');
      }
    }

    var elSub = containerEl.querySelector('[data-sbq-calc-subtotal]');
    var elShip = containerEl.querySelector('[data-sbq-calc-shipping]');
    var elShipHint = containerEl.querySelector('[data-sbq-shipping-hint]');
    var elTax = containerEl.querySelector('[data-sbq-calc-tax]');
    var elTaxLbl = containerEl.querySelector('[data-sbq-calc-tax-label]');
    var elTotal = containerEl.querySelector('[data-sbq-calc-total]');

    if (elSub) elSub.textContent = formatYen(q.subtotalExTax);
    if (elShip) {
      elShip.textContent = q.lineItems.length === 0
        ? '¥0'
        : (q.shippingFree ? '¥0（送料無料）' : formatYen(q.shippingExTax));
    }
    if (elShipHint) {
      if (q.lineItems.length === 0) {
        elShipHint.textContent = '税抜 ' + formatYen(q.freeShippingThreshold) + ' 以上のご注文で送料無料';
      } else if (q.shippingFree) {
        elShipHint.textContent = '送料無料条件（税抜 ' + formatYen(q.freeShippingThreshold) + ' 以上）を満たしています';
      } else {
        elShipHint.textContent = 'あと税抜 ' + formatYen(q.amountToFreeShipping) + ' の追加で送料無料';
      }
    }
    if (elTaxLbl) elTaxLbl.textContent = '消費税（' + q.taxPercent + '%・端数切捨て）';
    if (elTax) elTax.textContent = formatYen(q.taxAmount);
    if (elTotal) elTotal.textContent = formatYen(q.totalIncTax);

    var dealerHint = containerEl.querySelector('[data-sbq-dealer-hint]');
    if (dealerHint) {
      var showDealerWarn = state.region === 'JP' && state.tradeChannel === 'dealer' && q.subtotalExTax < DEALER_MIN_SUBTOTAL_EX_TAX;
      dealerHint.hidden = !showDealerWarn;
      if (showDealerWarn) {
        dealerHint.textContent = '理化学商社・大学生協経由は税抜 ¥50,000 以上が対象です（現在 税抜 ' + formatYen(q.subtotalExTax) + '）。自社直販へ切り替えるか数量をご調整ください。';
      }
    }
  }

  function updateStatusDom(containerEl, state) {
    var box = containerEl.querySelector('[data-sbq-status]');
    if (!box) return;

    if (!state.statusType) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }

    var html = '<div class="sbq-status-tag">' + escapeHtml(state.statusTitle) + '</div>';
    if (state.statusMessage) {
      html += '<p class="sbq-status-msg">' + escapeHtml(state.statusMessage) + '</p>';
    }
    if (state.statusErrors && state.statusErrors.length > 0) {
      html += '<ul class="sbq-status-list">'
        + state.statusErrors.map(function (err) {
          return '<li>' + escapeHtml(err.message) + '</li>';
        }).join('')
        + '</ul>';
    }
    if (state.lastQuote && (state.statusType === 'issued' || state.statusType === 'sent' || state.statusType === 'fallback')) {
      var mailtoHref = buildMailtoUrl(state.lastQuote);
      var secondaryActionHtml = mailtoHref
        ? '<a class="sbq-btn sbq-btn-secondary" href="' + escapeHtml(mailtoHref) + '">見積依頼メールを作成</a>'
        : '<button type="button" class="sbq-btn sbq-btn-secondary" data-sbq-copy-quote>見積内容をテキストコピー</button>';
      html += ''
        + '<div class="sbq-status-actions">'
        + '  <button type="button" class="sbq-btn sbq-btn-secondary" data-sbq-open-preview>見積書を PDF 保存 / 印刷</button>'
        + '  ' + secondaryActionHtml
        + '</div>'
        + buildNextStepsHtml(state.lastQuote);
    }

    box.innerHTML = html;
    box.hidden = false;
  }

  function clearFieldValidationMarks(containerEl) {
    var invalids = containerEl.querySelectorAll('.sbq-invalid');
    for (var i = 0; i < invalids.length; i++) {
      invalids[i].classList.remove('sbq-invalid');
    }
  }

  function handleFormSubmit(containerEl, state, siteContent) {
    if (state.submitting) return;

    clearFieldValidationMarks(containerEl);

    // Hard region lock gate
    if (state.region !== 'JP') {
      state.lastQuote = null;
      state.statusType = 'error';
      state.statusTitle = 'REGION RESTRICTED / 日本国外販売不可';
      state.statusMessage = '日本国外への販売・発送・見積書発行は法令・認証制約（CE / UKCA / FCC 未取得）により承ることができません。';
      state.statusErrors = [];
      updateStatusDom(containerEl, state);
      applyRegionLockDom(containerEl, state);
      return;
    }

    var quoteData = buildQuoteData(state, siteContent);
    var check = validateForm(state, quoteData);

    if (!check.valid) {
      state.lastQuote = null;
      state.statusType = 'error';
      state.statusTitle = check.regionBlocked ? 'REGION RESTRICTED / 発行不可' : 'VALIDATION ERROR';
      state.statusMessage = check.regionBlocked
        ? '日本国内限定販売の条件を満たさないため、見積書を発行できません。'
        : '入力内容および国内限定誓約をご確認のうえ、再度実行してください。';
      state.statusErrors = check.errors;
      updateStatusDom(containerEl, state);

      for (var i = 0; i < check.errors.length; i++) {
        var fieldName = check.errors[i].field;
        var inputEl = containerEl.querySelector('[data-sbq-field="' + fieldName + '"], [data-sbq-pledge="' + fieldName + '"]');
        if (inputEl) inputEl.classList.add('sbq-invalid');
      }
      var firstField = check.errors[0] && check.errors[0].field;
      var firstEl = firstField
        ? containerEl.querySelector('[data-sbq-field="' + firstField + '"], [data-sbq-pledge="' + firstField + '"]')
        : null;
      if (firstEl && typeof firstEl.focus === 'function') firstEl.focus();
      return;
    }

    state.statusErrors = [];

    // Mode 1: GAS Auto-Mailer Endpoint Configured
    if (quoteData.mode === 'gas' && quoteData.gasEndpoint) {
      state.submitting = true;
      var submitBtn = containerEl.querySelector('[data-sbq-submit]');
      var originalBtnText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'SENDING QUOTATION...';
      }

      var payload = {
        clientQuoteNumber: quoteData.quoteNumber,
        region: 'JP',
        prefecture: quoteData.recipient.prefecture,
        postalCode: quoteData.recipient.postalCode,
        domesticUseAgreed: true,
        noExportAgreed: true,
        customerType: quoteData.recipient.customerType,
        tradeChannel: quoteData.recipient.tradeChannel,
        splitPackItems: quoteData.splitPackItems,
        recipient: quoteData.recipient,
        items: quoteData.rawSkuItems.map(function (it) {
          return { sku: it.sku, quantity: it.quantity };
        }),
        selectedOptions: quoteData.selectedOptions.map(function (o) {
          return { id: o.id, sku: o.sku, label: o.label, quantity: o.quantity, note: o.note };
        })
      };

      var controller = typeof AbortController === 'function' ? new AbortController() : null;
      var timeoutId = controller ? setTimeout(function () { controller.abort(); }, 25000) : null;

      fetch(quoteData.gasEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      })
        .then(function (res) {
          return res.text().then(function (text) {
            return { status: res.status, ok: res.ok, text: text };
          });
        })
        .then(function (resp) {
          var data = null;
          try {
            data = JSON.parse(resp.text);
          } catch (_e) {
            if (resp.status >= 400 && resp.status < 500) {
              var reject4xx = new Error('サーバーによりリクエストが拒否されました（HTTP ' + resp.status + '）。');
              reject4xx.isServerRejection = true;
              throw reject4xx;
            }
            throw new Error('INVALID_JSON');
          }

          // CRITICAL: Never fall back to local PDF when server explicitly rejects!
          if (!data || data.ok === false) {
            var rejErr = new Error((data && data.error) || 'サーバー検証により見積書の発行が拒否されました。');
            rejErr.isServerRejection = true;
            rejErr.code = (data && data.code) || 'SERVER_REJECTED';
            throw rejErr;
          }

          if (data.quoteNumber) {
            quoteData.quoteNumber = String(data.quoteNumber);
          }
          state.lastQuote = quoteData;
          state.statusType = 'sent';
          state.statusTitle = 'QUOTATION SENT / ' + quoteData.quoteNumber;
          state.statusMessage = 'ご指定のメールアドレス（' + quoteData.recipient.email + '）へ正式見積書 PDF を自動送付いたしました。ブラウザ上からの印刷・PDF 保存もご利用いただけます。';
          updateStatusDom(containerEl, state);
        })
        .catch(function (err) {
          // Server rejection (REGION_RESTRICTED / validation error / 4xx): HARD STOP, NO FALLBACK!
          if (err && err.isServerRejection) {
            state.lastQuote = null;
            state.statusType = 'error';
            state.statusTitle = err.code === 'REGION_RESTRICTED'
              ? 'REGION RESTRICTED / 発行不可'
              : 'REQUEST REJECTED / 発行不可';
            state.statusMessage = err.message || 'サーバー検証により見積書を発行できませんでした。';
            state.statusErrors = [];
            updateStatusDom(containerEl, state);
            return;
          }

          // Pure network / transport outage ONLY — and ONLY if front-end domestic check passed!
          if (!isDomesticCompliant(state)) {
            state.lastQuote = null;
            state.statusType = 'error';
            state.statusTitle = 'REGION RESTRICTED / 発行不可';
            state.statusMessage = '日本国内限定条件が確認できないため見積書を発行できません。';
            updateStatusDom(containerEl, state);
            return;
          }

          quoteData.isOfficialQuote = false;
          quoteData.documentTitle = '御 見 積 書（参考見積）';
          state.lastQuote = quoteData;
          state.statusType = 'fallback';
          state.statusTitle = 'REFERENCE QUOTE ISSUED / ' + quoteData.quoteNumber;
          state.statusMessage = '自動メール送付サービスに接続できなかったため、ブラウザ上で参考見積書を発行いたしました。PDF 保存・印刷またはメール作成よりご利用ください。';
          updateStatusDom(containerEl, state);
          openPrintPreview(quoteData);
        })
        .finally(function () {
          if (timeoutId) clearTimeout(timeoutId);
          state.submitting = false;
          if (submitBtn) {
            submitBtn.textContent = originalBtnText;
          }
          applyRegionLockDom(containerEl, state);
        });
      return;
    }

    // Mode 2: Instant Browser Reference Quote PDF Mode (Domestic checks already passed)
    state.lastQuote = quoteData;
    state.statusType = 'issued';
    state.statusTitle = (quoteData.isOfficialQuote ? 'QUOTATION ISSUED / ' : 'REFERENCE QUOTE ISSUED / ') + quoteData.quoteNumber;
    state.statusMessage = '見積書が発行されました（見積番号：' + quoteData.quoteNumber + '）。PDF 保存・印刷が可能です。';
    updateStatusDom(containerEl, state);
    openPrintPreview(quoteData);
  }

  function mount(containerEl, siteContent) {
    if (!containerEl) return;

    bindGlobalEventsOnce();
    _activeContainer = containerEl;

    var cfg = normalizeConfig(siteContent);
    var prevEntry = _stateStore.get(containerEl);
    var state = prevEntry ? prevEntry.state : createInitialState(cfg);

    _stateStore.set(containerEl, { state: state, siteContent: siteContent });

    var isOverseas = state.region !== 'JP';
    var disabledAttr = isOverseas ? ' disabled' : '';

    var submitLabel = cfg.gasEndpoint
      ? '見積書 PDF をメール送付・発行'
      : '参考見積書を発行・PDF プレビュー';

    var hasPackSku = cfg.items.some(function (it) {
      return Boolean(cfg.packSplits[it.sku]);
    });

    var packSplitHtml = hasPackSku
      ? ''
        + '<div class="sbq-subtable-label">ACCOUNTING BREAKDOWN / 大学・公費会計 明細分離</div>'
        + '<div class="sbq-options-list">'
        + '  <button type="button" role="checkbox" aria-checked="' + (state.splitPackItems ? 'true' : 'false') + '" '
        + '    class="sbq-option-btn' + (state.splitPackItems ? ' sbq-option-checked' : '') + '" '
        + '    data-sbq-split-pack' + disabledAttr + '>'
        + '    <span class="sbq-option-left">'
        + '      <span class="sbq-option-box" aria-hidden="true"></span>'
        + '      <span>'
        + '        <span class="sbq-option-label">10 万円未満・消耗品費区分で明細分離する（大学・公費標準）</span>'
        + '        <span class="sbq-option-sub">Class-10 Pack / Class-20 Pack 選択時に本体単価（¥16,800 / ¥16,500）と収納ケース（¥8,000）へ自動展開し、全行単価 10 万円未満で印字します。</span>'
        + '      </span>'
        + '    </span>'
        + '    <span class="sbq-option-meta">推奨</span>'
        + '  </button>'
        + '</div>'
      : '';

    containerEl.innerHTML = ''
      + '<form class="sbq-root" data-sbq-form novalidate>'
      + '  <div class="sbq-legal-banner" role="note" aria-label="日本国内限定販売のご案内">'
      + '    <p class="sbq-legal-banner-title">' + escapeHtml(cfg.regionNoticeTitle) + '</p>'
      + '    <p class="sbq-legal-banner-jp">' + escapeHtml(cfg.regionNoticeJp) + '</p>'
      + '    <p class="sbq-legal-banner-en">' + escapeHtml(cfg.regionNoticeEn) + '</p>'
      + '  </div>'
      + '  <div class="sbq-layout">'
      + '    <div class="sbq-main">'
      + '      <div class="sbq-block">'
      + '        <div class="sbq-step-header">'
      + '          <h3 class="sbq-step-title">01 / DELIVERY &amp; USE REGION（納品・使用地域）</h3>'
      + '          <span class="sbq-step-note">必須確認（CE / UKCA / FCC 未取得）</span>'
      + '        </div>'
      + '        <div class="sbq-segment-group" role="radiogroup" aria-label="納品・使用地域">'
      + '          <button type="button" class="sbq-segment-btn' + (state.region === 'JP' ? ' sbq-active' : '') + '" data-sbq-region="JP" aria-pressed="' + (state.region === 'JP' ? 'true' : 'false') + '">日本国内（国内配送・国内使用）</button>'
      + '          <button type="button" class="sbq-segment-btn' + (state.region === 'OVERSEAS' ? ' sbq-active' : '') + '" data-sbq-region="OVERSEAS" aria-pressed="' + (state.region === 'OVERSEAS' ? 'true' : 'false') + '">日本国外（EU / EEA / UK / USA / その他海外）</button>'
      + '        </div>'
      + '        <div class="sbq-overseas-block" data-sbq-overseas-block role="alert"' + (isOverseas ? '' : ' hidden') + '>'
      + '          <div class="sbq-overseas-tag">' + escapeHtml(cfg.blockedTitle) + '</div>'
      + '          <p class="sbq-overseas-jp">' + escapeHtml(cfg.blockedBody) + '</p>'
      + '          <p class="sbq-overseas-en">Sales, shipment, and quotation issuance outside Japan are strictly prohibited. StatBoard Edu is not certified under CE, UKCA, FCC, or other non-Japanese regulatory regimes and cannot be exported, forwarded, or used outside Japan.</p>'
      + '        </div>'
      + '      </div>'
      + '      <div class="sbq-block" data-sbq-lockable>'
      + '        <div class="sbq-step-header">'
      + '          <h3 class="sbq-step-title">02 / PRODUCT SELECTION（製品・数量選択）</h3>'
      + '          <span class="sbq-step-note">数量 1 点以上を選択（税抜・税込併記）</span>'
      + '        </div>'
      + '        <table class="sbq-table">'
      + '          <thead>'
      + '            <tr>'
      + '              <th class="sbq-col-item">品目・型番</th>'
      + '              <th class="sbq-col-price sbq-col-num">単価（税抜）</th>'
      + '              <th class="sbq-col-qty">数量</th>'
      + '              <th class="sbq-col-sub sbq-col-num">小計（税抜）</th>'
      + '            </tr>'
      + '          </thead>'
      + '          <tbody>' + renderCatalogRowsHtml(cfg.items, state.quantities, cfg.taxRate, disabledAttr) + '</tbody>'
      + '        </table>'
      +          packSplitHtml
      +          renderOptionsHtml(cfg.options, state, cfg.taxRate, disabledAttr)
      + '      </div>'
      + '      <div class="sbq-block" data-sbq-lockable>'
      + '        <div class="sbq-step-header">'
      + '          <h3 class="sbq-step-title">03 / BUYER &amp; RECIPIENT DETAILS（購買区分・宛名・納品先）</h3>'
      + '          <span class="sbq-step-note">公費・法人・個人すべて対応（日本国内限定）</span>'
      + '        </div>'
      + '        <div class="sbq-form-grid">'
      + '          <div class="sbq-field sbq-field-full">'
      + '            <span class="sbq-label"><span>購買区分</span><span class="sbq-req">SELECT</span></span>'
      + '            <div class="sbq-segment-group sbq-segment-group-3" role="radiogroup" aria-label="購買区分">'
      + '              <button type="button" class="sbq-segment-btn' + (state.customerType === 'academic' ? ' sbq-active' : '') + '" data-sbq-customer-type="academic" aria-pressed="' + (state.customerType === 'academic' ? 'true' : 'false') + '"' + disabledAttr + '>大学・高専・研究機関（公費）</button>'
      + '              <button type="button" class="sbq-segment-btn' + (state.customerType === 'corporate' ? ' sbq-active' : '') + '" data-sbq-customer-type="corporate" aria-pressed="' + (state.customerType === 'corporate' ? 'true' : 'false') + '"' + disabledAttr + '>民間企業（法人）</button>'
      + '              <button type="button" class="sbq-segment-btn' + (state.customerType === 'individual' ? ' sbq-active' : '') + '" data-sbq-customer-type="individual" aria-pressed="' + (state.customerType === 'individual' ? 'true' : 'false') + '"' + disabledAttr + '>個人購入（Stripe 即時決済可）</button>'
      + '            </div>'
      + '          </div>'
      + (function () {
        var coreProd = null;
        var kitProd = null;
        var rawItems = (siteContent && siteContent.lineup && Array.isArray(siteContent.lineup.items)) ? siteContent.lineup.items : [];
        for (var sp = 0; sp < rawItems.length; sp++) {
          if (rawItems[sp] && rawItems[sp].sku === 'SB-EDU-20-CORE') coreProd = rawItems[sp];
          if (rawItems[sp] && rawItems[sp].sku === 'SB-EDU-20-KIT') kitProd = rawItems[sp];
        }
        var coreUrl = coreProd && typeof coreProd.stripePaymentLinkUrl === 'string' && /^https:\/\//.test(coreProd.stripePaymentLinkUrl.trim()) ? coreProd.stripePaymentLinkUrl.trim() : '';
        var kitUrl = kitProd && typeof kitProd.stripePaymentLinkUrl === 'string' && /^https:\/\//.test(kitProd.stripePaymentLinkUrl.trim()) ? kitProd.stripePaymentLinkUrl.trim() : '';
        var hasAnyStripe = !!(coreUrl || kitUrl);
        var hidePanel = !(state.customerType === 'individual' && state.region === 'JP');
        return ''
          + '          <div class="sbq-field sbq-field-full sbq-individual-stripe" data-sbq-individual-stripe' + (hidePanel ? ' hidden' : '') + '>'
          + '            <div class="sbq-stripe-head">'
          + '              <span class="sbq-stripe-kicker">STRIPE CHECKOUT / 個人購入（クレジットカード・PayPay）</span>'
          + '              <span class="sbq-stripe-badge">' + (hasAnyStripe ? '即時決済対応' : '審査完了後に公開') + '</span>'
          + '            </div>'
          + '            <p class="sbq-stripe-desc">個人購入のお客様は、下の見積書フォームを入力しなくても Stripe 決済ページ（クレジットカード・PayPay）からそのままご購入いただけます（別途配送料 税込 935 円／日本国内限定）。</p>'
          + '            <div class="sbq-stripe-btns">'
          + '              <button type="button" class="sbq-stripe-btn" data-sbq-stripe-sku="SB-EDU-20-KIT"' + (kitUrl ? '' : ' disabled') + '>Edu Kit を Stripe で購入（税込 21,780 円）</button>'
          + '              <button type="button" class="sbq-stripe-btn sbq-stripe-btn--sub" data-sbq-stripe-sku="SB-EDU-20-CORE"' + (coreUrl ? '' : ' disabled') + '>Edu Core を Stripe で購入（税込 18,480 円）</button>'
          + '            </div>'
          + (!hasAnyStripe
            ? '            <p class="sbq-stripe-note">※現在 Stripe 審査中のため準備中です。審査完了後ここから直接決済いただけます（参考見積書が必要な場合はこのまま下のフォームをご利用ください）。</p>'
            : '            <p class="sbq-stripe-note">※ボタンを押すと日本国内限定の確認画面を経て Stripe 外部決済ページへ移動します。</p>')
          + '          </div>';
      })()
      + '          <div class="sbq-field sbq-field-full">'
      + '            <span class="sbq-label"><span>取引形態</span><span class="sbq-req">SELECT</span></span>'
      + '            <div class="sbq-segment-group" role="radiogroup" aria-label="取引形態">'
      + '              <button type="button" class="sbq-segment-btn' + (state.tradeChannel === 'direct' ? ' sbq-active' : '') + '" data-sbq-channel="direct" aria-pressed="' + (state.tradeChannel === 'direct' ? 'true' : 'false') + '"' + disabledAttr + '>自社直販（銀行振込 / 公費後払い / 法人請求書払い）</button>'
      + '              <button type="button" class="sbq-segment-btn' + (state.tradeChannel === 'dealer' ? ' sbq-active' : '') + '" data-sbq-channel="dealer" aria-pressed="' + (state.tradeChannel === 'dealer' ? 'true' : 'false') + '"' + disabledAttr + '>理化学商社・大学生協経由（税抜 5 万円以上）</button>'
      + '            </div>'
      + '          </div>'
      + '          <div class="sbq-field">'
      + '            <label class="sbq-label" for="sbq-pref"><span>納品先 都道府県（日本国内）</span><span class="sbq-req">REQUIRED</span></label>'
      + '            <select id="sbq-pref" class="sbq-select" data-sbq-field="prefecture" required' + disabledAttr + '>' + renderPrefectureOptionsHtml(state.prefecture) + '</select>'
      + '          </div>'
      + '          <div class="sbq-field">'
      + '            <label class="sbq-label" for="sbq-zip"><span>納品先 郵便番号（7 桁）</span><span class="sbq-req">REQUIRED</span></label>'
      + '            <input id="sbq-zip" type="text" inputmode="numeric" maxlength="8" class="sbq-input" data-sbq-field="postalCode" autocomplete="postal-code" placeholder="例：113-0033" value="' + escapeHtml(state.postalCode) + '" required' + disabledAttr + '>'
      + '          </div>'
      + '          <div class="sbq-field">'
      + '            <label class="sbq-label" for="sbq-org"><span>所属機関名（大学・企業・団体）</span><span class="sbq-req" data-sbq-org-req>' + (state.customerType === 'individual' ? 'OPTIONAL' : 'REQUIRED') + '</span></label>'
      + '            <input id="sbq-org" type="text" class="sbq-input" data-sbq-field="organization" autocomplete="organization" placeholder="例：〇〇大学 理工学部" value="' + escapeHtml(state.organization) + '"' + (state.customerType === 'individual' ? '' : ' required') + disabledAttr + '>'
      + '          </div>'
      + '          <div class="sbq-field">'
      + '            <label class="sbq-label" for="sbq-dept"><span>部署・研究室名</span><span class="sbq-req">OPTIONAL</span></label>'
      + '            <input id="sbq-dept" type="text" class="sbq-input" data-sbq-field="department" placeholder="例：応用化学科 電気化学研究室" value="' + escapeHtml(state.department) + '"' + disabledAttr + '>'
      + '          </div>'
      + '          <div class="sbq-field">'
      + '            <label class="sbq-label" for="sbq-contact"><span>ご担当者名 / お名前</span><span class="sbq-req">REQUIRED</span></label>'
      + '            <input id="sbq-contact" type="text" class="sbq-input" data-sbq-field="contactName" autocomplete="name" placeholder="例：山田 太郎" value="' + escapeHtml(state.contactName) + '" required' + disabledAttr + '>'
      + '          </div>'
      + '          <div class="sbq-field">'
      + '            <span class="sbq-label"><span>宛名敬称</span><span class="sbq-req">SELECT</span></span>'
      + '            <div class="sbq-segment-group sbq-honorific-group" role="radiogroup" aria-label="宛名敬称">'
      + '              <button type="button" class="sbq-segment-btn' + (state.honorific === '御中' ? ' sbq-active' : '') + '" data-sbq-honorific="御中" aria-pressed="' + (state.honorific === '御中' ? 'true' : 'false') + '"' + disabledAttr + '>御中（法人・団体）</button>'
      + '              <button type="button" class="sbq-segment-btn' + (state.honorific === '様' ? ' sbq-active' : '') + '" data-sbq-honorific="様" aria-pressed="' + (state.honorific === '様' ? 'true' : 'false') + '"' + disabledAttr + '>様（個人・ご担当）</button>'
      + '            </div>'
      + '          </div>'
      + '          <div class="sbq-field sbq-field-full">'
      + '            <label class="sbq-label" for="sbq-email"><span>メールアドレス</span><span class="sbq-req">REQUIRED</span></label>'
      + '            <input id="sbq-email" type="email" class="sbq-input" data-sbq-field="email" autocomplete="email" placeholder="name@university.ac.jp" value="' + escapeHtml(state.email) + '" required' + disabledAttr + '>'
      + '          </div>'
      + '          <div class="sbq-field sbq-field-full">'
      + '            <label class="sbq-label" for="sbq-purpose"><span>用途・備考（納品希望時期・商社名など）</span><span class="sbq-req">OPTIONAL</span></label>'
      + '            <textarea id="sbq-purpose" class="sbq-textarea" data-sbq-field="purpose" placeholder="例：前期学生実験向け導入、大学生協経由での手配希望など"' + disabledAttr + '>' + escapeHtml(state.purpose) + '</textarea>'
      + '          </div>'
      + '        </div>'
      + '      </div>'
      + '      <div class="sbq-block" data-sbq-lockable>'
      + '        <div class="sbq-step-header">'
      + '          <h3 class="sbq-step-title">04 / DOMESTIC USE AGREEMENT（日本国内限定 法的誓約）</h3>'
      + '          <span class="sbq-step-note">2 項目とも必須（未チェック時は発行不可）</span>'
      + '        </div>'
      + '        <div class="sbq-pledge-list">'
      + '          <button type="button" role="checkbox" aria-checked="' + (state.domesticUseAgreed ? 'true' : 'false') + '" '
      + '            class="sbq-option-btn' + (state.domesticUseAgreed ? ' sbq-option-checked' : '') + '" '
      + '            data-sbq-pledge="domesticUseAgreed"' + disabledAttr + '>'
      + '            <span class="sbq-option-left">'
      + '              <span class="sbq-option-box" aria-hidden="true"></span>'
      + '              <span class="sbq-option-label">' + escapeHtml(cfg.consentDomesticLabel) + '</span>'
      + '            </span>'
      + '            <span class="sbq-option-meta">必須</span>'
      + '          </button>'
      + '          <button type="button" role="checkbox" aria-checked="' + (state.noExportAgreed ? 'true' : 'false') + '" '
      + '            class="sbq-option-btn' + (state.noExportAgreed ? ' sbq-option-checked' : '') + '" '
      + '            data-sbq-pledge="noExportAgreed"' + disabledAttr + '>'
      + '            <span class="sbq-option-left">'
      + '              <span class="sbq-option-box" aria-hidden="true"></span>'
      + '              <span class="sbq-option-label">' + escapeHtml(cfg.consentCertificationLabel) + '</span>'
      + '            </span>'
      + '            <span class="sbq-option-meta">必須</span>'
      + '          </button>'
      + '        </div>'
      + '      </div>'
      + '    </div>'
      + '    <aside class="sbq-summary" aria-label="見積金額サマリー">'
      + '      <h3 class="sbq-summary-title">QUOTATION SUMMARY</h3>'
      + '      <ul class="sbq-summary-items" data-sbq-summary-items></ul>'
      + '      <dl class="sbq-calc-list">'
      + '        <div class="sbq-calc-row"><dt>税抜小計</dt><dd data-sbq-calc-subtotal>¥0</dd></div>'
      + '        <div class="sbq-calc-row"><dt>送料（税抜）</dt><dd data-sbq-calc-shipping>¥0</dd></div>'
      + '        <div class="sbq-shipping-hint" data-sbq-shipping-hint></div>'
      + '        <div class="sbq-calc-row"><dt data-sbq-calc-tax-label>消費税（10%・端数切捨て）</dt><dd data-sbq-calc-tax>¥0</dd></div>'
      + '        <div class="sbq-calc-row sbq-calc-total"><dt>税込合計</dt><dd data-sbq-calc-total>¥0</dd></div>'
      + '      </dl>'
      + '      <div class="sbq-dealer-hint" data-sbq-dealer-hint role="note" hidden></div>'
      + '      <div class="sbq-pledge-hint" data-sbq-pledge-hint>手順 04 の日本国内限定誓約 2 項目にチェックすると見積書を発行できます。</div>'
      + '      <button type="submit" class="sbq-btn" data-sbq-submit' + disabledAttr + '>' + escapeHtml(submitLabel) + '</button>'
      + '      <p class="sbq-legal-note">A4 縦 1 ページ形式の見積書（納期・受渡場所・支払条件・原産国・国内限定条項付）を発行します。日本国内納品・国内使用限定です。</p>'
      + '      <div class="sbq-status" data-sbq-status role="status" aria-live="polite" hidden></div>'
      + '    </aside>'
      + '  </div>'
      + '</form>';

    applyRegionLockDom(containerEl, state);
    applyCustomerTypeDom(containerEl, state);
    updateSummaryDom(containerEl, state, siteContent);
    updateStatusDom(containerEl, state);

    if (!containerEl.__sbqListenersBound) {
      containerEl.__sbqListenersBound = true;

      containerEl.addEventListener('click', function (e) {
        var entry = _stateStore.get(containerEl);
        if (!entry) return;
        var st = entry.state;
        var sc = entry.siteContent;

        // 1. Region Switcher (always active)
        var regBtn = e.target.closest('[data-sbq-region]');
        if (regBtn) {
          var nextRegion = regBtn.getAttribute('data-sbq-region') === 'OVERSEAS' ? 'OVERSEAS' : 'JP';
          st.region = nextRegion;
          clearErrorStatusIfNeeded(containerEl, st);
          if (nextRegion === 'OVERSEAS') {
            st.lastQuote = null;
            st.statusType = '';
            st.statusErrors = [];
            updateStatusDom(containerEl, st);
          }
          applyRegionLockDom(containerEl, st);
          applyCustomerTypeDom(containerEl, st);
          updateSummaryDom(containerEl, st, sc);
          return;
        }

        if (st.region !== 'JP') return;

        // 2. Product Quantity Steppers
        var incBtn = e.target.closest('[data-sbq-inc]');
        if (incBtn) {
          clearErrorStatusIfNeeded(containerEl, st);
          var skuInc = incBtn.getAttribute('data-sbq-inc');
          var curInc = Math.max(0, Math.floor(parseNumeric(st.quantities[skuInc], 0)));
          st.quantities[skuInc] = Math.min(999, curInc + 1);
          updateSummaryDom(containerEl, st, sc);
          return;
        }

        var decBtn = e.target.closest('[data-sbq-dec]');
        if (decBtn) {
          clearErrorStatusIfNeeded(containerEl, st);
          var skuDec = decBtn.getAttribute('data-sbq-dec');
          var curDec = Math.max(0, Math.floor(parseNumeric(st.quantities[skuDec], 0)));
          st.quantities[skuDec] = Math.max(0, curDec - 1);
          updateSummaryDom(containerEl, st, sc);
          return;
        }

        // 3. Paid Option Quantity Steppers
        var optIncBtn = e.target.closest('[data-sbq-opt-inc]');
        if (optIncBtn) {
          clearErrorStatusIfNeeded(containerEl, st);
          var optIncId = optIncBtn.getAttribute('data-sbq-opt-inc');
          var curOptInc = Math.max(0, Math.floor(parseNumeric(st.optionQuantities[optIncId], 0)));
          st.optionQuantities[optIncId] = Math.min(999, curOptInc + 1);
          updateSummaryDom(containerEl, st, sc);
          return;
        }

        var optDecBtn = e.target.closest('[data-sbq-opt-dec]');
        if (optDecBtn) {
          clearErrorStatusIfNeeded(containerEl, st);
          var optDecId = optDecBtn.getAttribute('data-sbq-opt-dec');
          var curOptDec = Math.max(0, Math.floor(parseNumeric(st.optionQuantities[optDecId], 0)));
          st.optionQuantities[optDecId] = Math.max(0, curOptDec - 1);
          updateSummaryDom(containerEl, st, sc);
          return;
        }

        // 4. Class Pack Split Toggle
        var splitBtn = e.target.closest('[data-sbq-split-pack]');
        if (splitBtn) {
          clearErrorStatusIfNeeded(containerEl, st);
          st.splitPackItems = !st.splitPackItems;
          splitBtn.classList.toggle('sbq-option-checked', st.splitPackItems);
          splitBtn.setAttribute('aria-checked', st.splitPackItems ? 'true' : 'false');
          updateSummaryDom(containerEl, st, sc);
          return;
        }

        // 5. Zero-yen Checkbox Option
        var optBtn = e.target.closest('[data-sbq-option]');
        if (optBtn) {
          clearErrorStatusIfNeeded(containerEl, st);
          var optId = optBtn.getAttribute('data-sbq-option');
          var nextChecked = !st.selectedOptions[optId];
          st.selectedOptions[optId] = nextChecked;
          optBtn.classList.toggle('sbq-option-checked', nextChecked);
          optBtn.setAttribute('aria-checked', nextChecked ? 'true' : 'false');
          updateSummaryDom(containerEl, st, sc);
          return;
        }

        // 6. Customer Type Switcher (auto-switches honorific & enforces direct channel for individual)
        var ctBtn = e.target.closest('[data-sbq-customer-type]');
        if (ctBtn) {
          clearErrorStatusIfNeeded(containerEl, st);
          var nextCt = ctBtn.getAttribute('data-sbq-customer-type');
          if (nextCt === 'academic' || nextCt === 'corporate' || nextCt === 'individual') {
            st.customerType = nextCt;
            st.honorific = nextCt === 'individual' ? '様' : '御中';
            if (nextCt === 'individual') {
              st.tradeChannel = 'direct';
            }
            applyCustomerTypeDom(containerEl, st);
            updateSummaryDom(containerEl, st, sc);
          }
          return;
        }

        // 6b. Individual Stripe Checkout Button inside Quote Form
        var stripeSkuBtn = e.target.closest('[data-sbq-stripe-sku]');
        if (stripeSkuBtn && !stripeSkuBtn.disabled) {
          var sSku = stripeSkuBtn.getAttribute('data-sbq-stripe-sku');
          if (sSku && st.region === 'JP') {
            global.dispatchEvent(new CustomEvent('statboard:open-stripe', { detail: { sku: sSku } }));
          }
          return;
        }

        // 7. Trade Channel Switcher
        var chBtn = e.target.closest('[data-sbq-channel]');
        if (chBtn && !chBtn.disabled) {
          clearErrorStatusIfNeeded(containerEl, st);
          var nextCh = chBtn.getAttribute('data-sbq-channel') === 'dealer' ? 'dealer' : 'direct';
          if (st.customerType === 'individual' && nextCh === 'dealer') return;
          st.tradeChannel = nextCh;
          applyCustomerTypeDom(containerEl, st);
          updateSummaryDom(containerEl, st, sc);
          return;
        }

        // 8. Honorific Switcher
        var honBtn = e.target.closest('[data-sbq-honorific]');
        if (honBtn) {
          clearErrorStatusIfNeeded(containerEl, st);
          st.honorific = honBtn.getAttribute('data-sbq-honorific') === '様' ? '様' : '御中';
          var indStripeBox = containerEl.querySelector('[data-sbq-individual-stripe]');
    if (indStripeBox) {
      indStripeBox.hidden = !(isIndividual && !isOverseas);
    }

    var allHon = containerEl.querySelectorAll('[data-sbq-honorific]');
          for (var h = 0; h < allHon.length; h++) {
            var isAct = allHon[h].getAttribute('data-sbq-honorific') === st.honorific;
            allHon[h].classList.toggle('sbq-active', isAct);
            allHon[h].setAttribute('aria-pressed', isAct ? 'true' : 'false');
          }
          return;
        }

        // 9. Domestic Legal Pledge Checkboxes
        var pledgeBtn = e.target.closest('[data-sbq-pledge]');
        if (pledgeBtn) {
          clearErrorStatusIfNeeded(containerEl, st);
          var pKey = pledgeBtn.getAttribute('data-sbq-pledge');
          if (pKey === 'domesticUseAgreed' || pKey === 'noExportAgreed') {
            st[pKey] = !st[pKey];
            pledgeBtn.classList.toggle('sbq-option-checked', st[pKey]);
            pledgeBtn.setAttribute('aria-checked', st[pKey] ? 'true' : 'false');
            pledgeBtn.classList.remove('sbq-invalid');
            applyRegionLockDom(containerEl, st);
            applyCustomerTypeDom(containerEl, st);
          }
          return;
        }

        // 10. Open Preview / Copy Quote Text
        var previewBtn = e.target.closest('[data-sbq-open-preview]');
        if (previewBtn && st.lastQuote) {
          openPrintPreview(st.lastQuote);
          return;
        }

        var copyBtn = e.target.closest('[data-sbq-copy-quote]');
        if (copyBtn && st.lastQuote) {
          copyQuoteTextToClipboard(st.lastQuote, copyBtn);
          return;
        }
      });

      containerEl.addEventListener('input', function (e) {
        var entry = _stateStore.get(containerEl);
        if (!entry || entry.state.region !== 'JP') return;
        var st = entry.state;
        var sc = entry.siteContent;

        clearErrorStatusIfNeeded(containerEl, st);

        var qtyAttr = e.target.getAttribute('data-sbq-qty');
        if (qtyAttr) {
          var v = Math.max(0, Math.min(999, Math.floor(parseNumeric(e.target.value, 0))));
          st.quantities[qtyAttr] = v;
          updateSummaryDom(containerEl, st, sc);
          return;
        }

        var optQtyAttr = e.target.getAttribute('data-sbq-opt-qty');
        if (optQtyAttr) {
          var ov = Math.max(0, Math.min(999, Math.floor(parseNumeric(e.target.value, 0))));
          st.optionQuantities[optQtyAttr] = ov;
          updateSummaryDom(containerEl, st, sc);
          return;
        }

        var fieldAttr = e.target.getAttribute('data-sbq-field');
        if (fieldAttr && Object.prototype.hasOwnProperty.call(st, fieldAttr)) {
          st[fieldAttr] = e.target.value;
          e.target.classList.remove('sbq-invalid');
        }
      });

      containerEl.addEventListener('change', function (e) {
        var entry = _stateStore.get(containerEl);
        if (!entry || entry.state.region !== 'JP') return;
        var st = entry.state;
        clearErrorStatusIfNeeded(containerEl, st);
        var fieldAttr = e.target.getAttribute('data-sbq-field');
        if (fieldAttr && Object.prototype.hasOwnProperty.call(st, fieldAttr)) {
          st[fieldAttr] = e.target.value;
          e.target.classList.remove('sbq-invalid');
        }
      });

      containerEl.addEventListener('submit', function (e) {
        if (!e.target.matches('[data-sbq-form]')) return;
        e.preventDefault();
        var entry = _stateStore.get(containerEl);
        if (!entry) return;
        handleFormSubmit(containerEl, entry.state, entry.siteContent);
      });
    }
  }

  global.StatBoardQuote = {
    mount: mount,
    buildQuoteData: buildQuoteData,
    openPrintPreview: openPrintPreview,
    closePrintPreview: closePrintPreview,
    validateForm: validateForm
  };
})(window);
