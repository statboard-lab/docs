/**
 * StatBoard Edu — Hybrid Quote Generation & Auto-Mailer Frontend Module
 * Public API:
 *   window.StatBoardQuote = {
 *     mount(containerEl, siteContent),
 *     buildQuoteData(formState, siteContent),
 *     openPrintPreview(quoteData)
 *   }
 */
(function (global) {
  'use strict';

  var DEFAULT_LINEUP_ITEMS = [
    {
      sku: 'SB-EDU-20-CORE',
      name: 'StatBoard Edu Core',
      priceExclTax: 16800,
      priceInclTax: 18480,
      unit: '台',
      leadTime: '受注後 5–10 営業日（在庫時 3 営業日以内）',
      description: '本体（裸基板＋全面アクリル系防湿コート：ハヤコート Mark2 AY-302）＋M3 10 mm 樹脂スペーサ＆軟質ゴム足＋出荷校正表・安全チェックリスト。※防滴カバー類は有償オプション。'
    },
    {
      sku: 'SB-EDU-20-KIT',
      name: 'StatBoard Edu Kit',
      priceExclTax: 19800,
      priceInclTax: 21780,
      unit: '式',
      leadTime: '受注後 5–10 営業日（在庫時 3 営業日以内）',
      description: 'Edu Core 一式＋色分け 3 芯シールドリード線（ミニワニ口／IC クリップ付）＋StatClip-SPE アダプタ＋USB-A to C ケーブル＆変換アダプタ＋教育シラバス 4 テーマ・クイックガイド。'
    },
    {
      sku: 'SB-EDU-20-4P',
      name: 'StatBoard Edu Lab 4-Pack',
      priceExclTax: 72000,
      priceInclTax: 79200,
      unit: 'セット',
      leadTime: '受注後 10–14 営業日',
      description: 'Edu Kit × 4 台（単価 18,000 円相当）＋4 ポート USB ハブ（バスパワーハブまたは国内菱形 PSE 取得済製品）。'
    },
    {
      sku: 'SB-EDU-20-10P',
      name: 'StatBoard Edu Class-10 Pack',
      priceExclTax: 176000,
      priceInclTax: 193600,
      unit: 'セット',
      leadTime: '受注後 14–21 営業日',
      description: 'Edu Kit × 10 台＋番号管理（#01–#10）仕切り収納ケース。明細分離により全行 10 万円未満の消耗品費区分に対応。'
    },
    {
      sku: 'SB-EDU-20-20P',
      name: 'StatBoard Edu Class-20 Pack',
      priceExclTax: 338000,
      priceInclTax: 371800,
      unit: 'セット',
      leadTime: '受注後 21–30 営業日',
      description: 'Edu Kit × 20 台＋予備機 1 台無償添付（計 21 台）＋番号管理仕切り収納ケース。税込 371,800 円で 1 契約 50 万円未満を維持。'
    }
  ];

  var DEFAULT_REMARKS = [
    '標準構成：裸基板＋M3 10 mm 樹脂スペーサ＆軟質ゴム足＋全面アクリル系防湿コート（ハヤコート Mark2 AY-302）。防滴カバー類は有償オプションです。',
    '原産国表示：PCB/SMT 中国（JLCPCB）／最終組立・防湿コート・校正 日本。',
    '大学・高専・公的研究機関の公費後払い、および見積書・納品書・請求書の 3 点書類発行に対応しています。',
    'Class-10 Pack / Class-20 Pack は本体と収納ケースを明細分離して表記可能です（全行 10 万円未満・消耗品費区分）。',
    '消費税は 10%（1 円未満切捨て）にて計算しています。'
  ];

  var DEFAULT_ISSUER = {
    companyName: 'StatBoard Lab（スタットボード・ラボ）',
    representative: '',
    postalCode: '',
    address: '',
    email: 'sales@statboard-lab.example',
    phone: '',
    invoiceNumber: '',
    bankInfo: '',
    stampText: 'StatBoard Lab'
  };

  var _stateStore = new WeakMap();
  var _activeContainer = null;
  var _activeModalQuote = null;
  var _globalEventsBound = false;

  /* ------------------------------------------------------------------------
     Utilities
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

  function escapeAttrSelector(val) {
    if (global.CSS && typeof global.CSS.escape === 'function') {
      return global.CSS.escape(String(val));
    }
    return String(val).replace(/["\\]/g, '\\$&');
  }

  /* ------------------------------------------------------------------------
     Schema Normalization (100% synced with data/site-content.json)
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

    return {
      sku: sku,
      name: name,
      priceExclTax: Math.max(0, Math.round(priceExclTax)),
      unit: String(raw.unit || '台').trim(),
      description: String(raw.description || raw.contents || raw.summary || '').trim(),
      leadTime: String(raw.leadTime || raw.delivery || '').trim(),
      recommended: Boolean(raw.recommended)
    };
  }

  function normalizeOptionEntry(raw, idx) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw.enabled === false) return null;

    var id = String(raw.id || raw.sku || ('opt-' + (idx + 1))).trim();
    var label = String(raw.label || raw.name || raw.title || id).trim();
    var priceExclTax = Math.max(0, Math.round(parseNumeric(
      raw.priceExclTax !== undefined ? raw.priceExclTax :
      raw.priceExTax !== undefined ? raw.priceExTax :
      raw.unitPrice !== undefined ? raw.unitPrice :
      raw.price,
      0
    )));
    var note = String(raw.note || raw.description || '').trim();

    return {
      id: id,
      label: label,
      priceExclTax: priceExclTax,
      note: note
    };
  }

  function normalizeConfig(siteContent) {
    var content = siteContent && typeof siteContent === 'object' ? siteContent : {};
    var qc = content.quoteConfig && typeof content.quoteConfig === 'object' ? content.quoteConfig : {};

    // Tax rate (accepts 0.1 or 10)
    var rawTax = parseNumeric(qc.taxRate, 0.1);
    var taxRate = rawTax > 1 ? rawTax / 100 : rawTax;
    if (taxRate < 0 || taxRate > 0.5) taxRate = 0.1;

    // Valid days
    var validDays = Math.max(1, Math.round(parseNumeric(qc.validDays, 30)));

    // Shipping rules (primary keys: defaultFeeExclTax, freeThresholdExclTax, label)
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
    var shippingLabel = String(sr.label || sr.note || '').trim();

    // Issuer (primary keys: companyName, representative, postalCode, address, email, phone, invoiceNumber, bankInfo, stampText)
    var rawIssuer = qc.issuer && typeof qc.issuer === 'object' ? qc.issuer : {};
    var bankVal = rawIssuer.bankInfo || rawIssuer.bankAccount || rawIssuer.bank || '';
    if (bankVal && typeof bankVal === 'object') {
      bankVal = [bankVal.bankName, bankVal.branch, bankVal.accountType, bankVal.accountNumber, bankVal.accountHolder]
        .filter(Boolean).join(' ');
    }
    var issuer = {
      companyName: String(rawIssuer.companyName || rawIssuer.name || DEFAULT_ISSUER.companyName).trim(),
      representative: String(rawIssuer.representative || rawIssuer.rep || '').trim(),
      postalCode: String(rawIssuer.postalCode || rawIssuer.zip || '').trim(),
      address: String(rawIssuer.address || '').trim(),
      email: String(rawIssuer.email || DEFAULT_ISSUER.email).trim(),
      phone: String(rawIssuer.phone || rawIssuer.tel || '').trim(),
      invoiceNumber: String(rawIssuer.invoiceNumber || rawIssuer.invoiceNo || rawIssuer.registrationNumber || '').trim(),
      bankInfo: String(bankVal || '').trim(),
      stampText: String(rawIssuer.stampText || rawIssuer.sealText || rawIssuer.companyName || DEFAULT_ISSUER.stampText).trim()
    };

    // Lineup items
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

    // Options (checkbox-style requests / optional add-ons)
    var rawOptions = Array.isArray(qc.options) ? qc.options : [];
    var options = [];
    for (var j = 0; j < rawOptions.length; j++) {
      var optNorm = normalizeOptionEntry(rawOptions[j], j);
      if (optNorm) options.push(optNorm);
    }

    // Remarks / notes (primary key: notes)
    var rawNotes = Array.isArray(qc.notes) && qc.notes.length > 0 ? qc.notes
      : Array.isArray(qc.remarks) && qc.remarks.length > 0 ? qc.remarks
      : DEFAULT_REMARKS;
    var notes = rawNotes.map(function (r) { return String(r || '').trim(); }).filter(Boolean);

    // GAS endpoint
    var gasEndpoint = typeof qc.gasEndpoint === 'string' ? qc.gasEndpoint.trim() : '';

    // Subject (primary key: subjectDefault)
    var subject = String(qc.subjectDefault || qc.subject || qc.defaultSubject || 'StatBoard Edu（SB-EDU-20）御見積書').trim();

    return {
      items: items,
      options: options,
      taxRate: taxRate,
      validDays: validDays,
      shippingRules: {
        freeThresholdExclTax: freeThresholdExclTax,
        defaultFeeExclTax: defaultFeeExclTax,
        label: shippingLabel
      },
      issuer: issuer,
      notes: notes,
      gasEndpoint: isValidGasEndpoint(gasEndpoint) ? gasEndpoint : '',
      subject: subject
    };
  }

  /* ------------------------------------------------------------------------
     Core Quote Calculation (Public: buildQuoteData)
     ------------------------------------------------------------------------ */
  function buildQuoteData(formState, siteContent) {
    var cfg = normalizeConfig(siteContent);
    var fs = formState && typeof formState === 'object' ? formState : {};
    var quantities = fs.quantities && typeof fs.quantities === 'object' ? fs.quantities : {};
    var optionSelections = fs.selectedOptions && typeof fs.selectedOptions === 'object' ? fs.selectedOptions : {};

    var lineItems = [];
    var subtotalExTax = 0;

    for (var i = 0; i < cfg.items.length; i++) {
      var entry = cfg.items[i];
      var rawQty = quantities[entry.sku];
      var qty = Math.max(0, Math.min(999, Math.floor(parseNumeric(rawQty, 0))));
      if (qty > 0) {
        var lineTotalExTax = entry.priceExclTax * qty;
        subtotalExTax += lineTotalExTax;
        lineItems.push({
          sku: entry.sku,
          name: entry.name,
          unit: entry.unit,
          description: entry.description,
          leadTime: entry.leadTime,
          isOption: false,
          quantity: qty,
          unitPriceExTax: entry.priceExclTax,
          unitPriceIncTax: Math.floor(entry.priceExclTax * (1 + cfg.taxRate)),
          lineTotalExTax: lineTotalExTax
        });
      }
    }

    // Selected options: priced options add to lineItems; 0-yen options add to remarks
    var selectedOptionRecords = [];
    for (var j = 0; j < cfg.options.length; j++) {
      var opt = cfg.options[j];
      if (!optionSelections[opt.id]) continue;
      selectedOptionRecords.push(opt);
      if (opt.priceExclTax > 0) {
        subtotalExTax += opt.priceExclTax;
        lineItems.push({
          sku: opt.id.toUpperCase(),
          name: opt.label,
          unit: '式',
          description: opt.note,
          leadTime: '',
          isOption: true,
          quantity: 1,
          unitPriceExTax: opt.priceExclTax,
          unitPriceIncTax: Math.floor(opt.priceExclTax * (1 + cfg.taxRate)),
          lineTotalExTax: opt.priceExclTax
        });
      }
    }

    var hasProductItems = lineItems.some(function (it) { return !it.isOption; });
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

    var honorific = fs.honorific === '様' ? '様' : '御中';
    var recipient = {
      organization: String(fs.organization || '').trim(),
      department: String(fs.department || '').trim(),
      contactName: String(fs.contactName || '').trim(),
      honorific: honorific,
      email: String(fs.email || '').trim(),
      purpose: String(fs.purpose || '').trim()
    };

    var remarks = cfg.notes.slice();
    for (var k = 0; k < selectedOptionRecords.length; k++) {
      var selOpt = selectedOptionRecords[k];
      if (selOpt.priceExclTax === 0) {
        remarks.push('ご選択オプション：' + selOpt.label + (selOpt.note ? '（' + selOpt.note + '）' : ''));
      }
    }
    if (recipient.purpose) {
      remarks.push('お客様ご記入事項（用途・備考）：' + recipient.purpose);
    }

    return {
      quoteNumber: quoteNumber,
      issuedAtIso: issuedAt.toISOString(),
      issuedDateStr: formatDateJP(issuedAt),
      validUntilStr: formatDateJP(validUntil),
      validDays: cfg.validDays,
      subject: cfg.subject,
      recipient: recipient,
      issuer: cfg.issuer,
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
      mode: cfg.gasEndpoint ? 'gas' : 'instant',
      gasEndpoint: cfg.gasEndpoint
    };
  }

  function validateForm(formState, quoteData) {
    var errors = [];
    if (!quoteData.hasProductItems) {
      errors.push({ field: 'quantities', message: '見積対象の製品を 1 点以上選択してください。' });
    }
    if (!formState.organization || !formState.organization.trim()) {
      errors.push({ field: 'organization', message: '所属機関名（大学・高専・企業・団体名）を入力してください。' });
    }
    if (!formState.contactName || !formState.contactName.trim()) {
      errors.push({ field: 'contactName', message: 'ご担当者名を入力してください。' });
    }
    if (!isValidEmail(formState.email)) {
      errors.push({ field: 'email', message: '有効なメールアドレスを入力してください。' });
    }
    return {
      valid: errors.length === 0,
      errors: errors
    };
  }

  /* ------------------------------------------------------------------------
     Official Japanese A4 Business Quote HTML Renderer
     ------------------------------------------------------------------------ */
  function buildRecipientLinesHtml(recipient) {
    var org = escapeHtml(recipient.organization || '（所属機関名未入力）');
    var dept = escapeHtml(recipient.department || '');
    var contact = escapeHtml(recipient.contactName || '');
    var html = '';

    if (recipient.honorific === '御中') {
      html += '<div class="sbq-doc-org">' + org + (dept ? '' : ' 御中') + '</div>';
      if (dept) {
        html += '<div class="sbq-doc-dept">' + dept + ' 御中</div>';
      }
      if (contact) {
        html += '<div class="sbq-doc-contact">ご担当：' + contact + ' 様</div>';
      }
    } else {
      html += '<div class="sbq-doc-org">' + org + '</div>';
      if (dept) {
        html += '<div class="sbq-doc-dept">' + dept + '</div>';
      }
      html += '<div class="sbq-doc-contact">' + (contact || 'ご担当者') + ' 様</div>';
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

    var issuerLines = '';
    var addrStr = formatPostalAddress(issuer.postalCode, issuer.address);
    if (addrStr) {
      issuerLines += '<div>' + escapeHtml(addrStr) + '</div>';
    }
    if (issuer.representative) {
      issuerLines += '<div>' + escapeHtml(formatPrefixedLine(issuer.representative, '代表：', ['代表'])) + '</div>';
    }
    if (issuer.email) {
      issuerLines += '<div>Email：' + escapeHtml(issuer.email) + '</div>';
    }
    if (issuer.phone) {
      issuerLines += '<div>' + escapeHtml(formatPrefixedLine(issuer.phone, 'TEL：', ['TEL', '電話'])) + '</div>';
    }
    if (issuer.invoiceNumber) {
      issuerLines += '<div>' + escapeHtml(formatPrefixedLine(issuer.invoiceNumber, '登録番号：', ['登録番号'])) + '</div>';
    }

    var sealLines = escapeHtml(issuer.stampText || issuer.companyName || 'StatBoard\nLab').replace(/\n/g, '<br>');

    var remarksHtml = '';
    for (var r = 0; r < q.remarks.length; r++) {
      remarksHtml += '<li>' + escapeHtml(q.remarks[r]) + '</li>';
    }

    var bankHtml = issuer.bankInfo
      ? '<div class="sbq-doc-bank">' + escapeHtml(formatPrefixedLine(issuer.bankInfo, 'お振込先：', ['振込先'])) + '</div>'
      : '';

    return ''
      + '<article class="sbq-paper" aria-label="御見積書">'
      + '  <header class="sbq-doc-header">'
      + '    <h1 class="sbq-doc-title">御 見 積 書</h1>'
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
      + '  <table class="sbq-doc-items">'
      + '    <thead>'
      + '      <tr>'
      + '        <th class="sbq-center" style="width:6%;">No.</th>'
      + '        <th style="width:42%;">品名・仕様</th>'
      + '        <th style="width:18%;">型番</th>'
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
      + '  <div class="sbq-doc-footer">' + escapeHtml(q.quoteNumber) + ' / ' + escapeHtml(issuer.companyName) + '</div>'
      + '</article>';
  }

  /* ------------------------------------------------------------------------
     Mailto Builder
     ------------------------------------------------------------------------ */
  function buildMailtoUrl(quoteData) {
    var q = quoteData;
    var toEmail = (q.issuer && q.issuer.email) ? q.issuer.email : DEFAULT_ISSUER.email;
    var subject = '【見積依頼・正式発注相談】' + q.quoteNumber + ' ' + (q.recipient.organization || '');

    var lines = [
      (q.issuer && q.issuer.companyName ? q.issuer.companyName : 'StatBoard Lab') + ' ご担当者様',
      '',
      '以下の内容にて見積書を発行いたしました。内容確認・ご発注手続きについてご連絡いたします。',
      '',
      '----------------------------------------',
      '見積番号：' + q.quoteNumber,
      '発行日：' + q.issuedDateStr,
      '所属機関：' + q.recipient.organization,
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

    if (q.selectedOptions && q.selectedOptions.length > 0) {
      lines.push('----------------------------------------');
      lines.push('【ご選択オプション】');
      for (var k = 0; k < q.selectedOptions.length; k++) {
        lines.push('- ' + q.selectedOptions[k].label);
      }
    }
    if (q.recipient.purpose) {
      lines.push('----------------------------------------');
      lines.push('用途・備考：' + q.recipient.purpose);
    }
    lines.push('');

    return 'mailto:' + encodeURIComponent(toEmail)
      + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(lines.join('\r\n'));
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
        + '    <span class="sbq-modal-title">OFFICIAL QUOTATION PREVIEW / A4</span>'
        + '    <span class="sbq-modal-qno" data-sbq-modal-qno></span>'
        + '  </div>'
        + '  <div class="sbq-modal-actions">'
        + '    <button type="button" class="sbq-btn sbq-btn-inline" data-sbq-modal-print>見積書を PDF 保存 / 印刷</button>'
        + '    <a class="sbq-btn sbq-btn-secondary sbq-btn-inline" data-sbq-modal-mailto href="#">見積依頼メールを作成</a>'
        + '    <button type="button" class="sbq-btn sbq-btn-secondary sbq-btn-inline" data-sbq-modal-close>閉じる</button>'
        + '  </div>'
        + '</div>'
        + '<div class="sbq-modal-viewport" data-sbq-modal-body></div>';

      document.body.appendChild(modal);

      modal.addEventListener('click', function (e) {
        if (e.target.closest('[data-sbq-modal-print]')) {
          triggerBrowserPrint(_activeModalQuote);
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
    var mailtoEl = modal.querySelector('[data-sbq-modal-mailto]');

    if (qnoEl) qnoEl.textContent = quoteData.quoteNumber;
    if (bodyEl) bodyEl.innerHTML = renderQuoteSheetHtml(quoteData);
    if (mailtoEl) mailtoEl.setAttribute('href', buildMailtoUrl(quoteData));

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

    // Listen to "ADD TO QUOTE" clicks dispatched from app.js (#lineup)
    global.addEventListener('statboard:select-sku', function (e) {
      var sku = e && e.detail && e.detail.sku ? String(e.detail.sku) : '';
      if (!sku || !_activeContainer) return;
      var entry = _stateStore.get(_activeContainer);
      if (!entry) return;
      var cur = Math.max(0, Math.floor(parseNumeric(entry.state.quantities[sku], 0)));
      entry.state.quantities[sku] = Math.min(999, cur + 1);
      updateSummaryDom(_activeContainer, entry.state, entry.siteContent);
    });
  }

  /* ------------------------------------------------------------------------
     Interactive Web Form UI (Public: mount)
     ------------------------------------------------------------------------ */
  function createInitialState() {
    return {
      quantities: {},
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

  function renderCatalogRowsHtml(items, quantities, taxRate) {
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
        + '    <span class="sbq-sku">' + skuEsc + (item.recommended ? ' / STANDARD' : '') + (item.leadTime ? ' / ' + escapeHtml(item.leadTime) : '') + '</span>'
        + '    <span class="sbq-item-name">' + escapeHtml(item.name) + '</span>'
        + (item.description ? '<span class="sbq-item-desc">' + escapeHtml(item.description) + '</span>' : '')
        + '  </td>'
        + '  <td class="sbq-col-price sbq-col-num">'
        + '    <span class="sbq-price-main">' + escapeHtml(formatYen(item.priceExclTax)) + '</span>'
        + '    <span class="sbq-price-sub">税込 ' + escapeHtml(formatYen(incUnit)) + ' / ' + escapeHtml(item.unit) + '</span>'
        + '  </td>'
        + '  <td class="sbq-col-qty">'
        + '    <div class="sbq-stepper">'
        + '      <button type="button" class="sbq-step-btn" data-sbq-dec="' + skuEsc + '" aria-label="' + escapeHtml(item.name) + ' の数量を減らす">-</button>'
        + '      <input type="number" min="0" max="999" step="1" inputmode="numeric" class="sbq-qty-input" data-sbq-qty="' + skuEsc + '" value="' + qty + '" aria-label="' + escapeHtml(item.name) + ' の数量">'
        + '      <button type="button" class="sbq-step-btn" data-sbq-inc="' + skuEsc + '" aria-label="' + escapeHtml(item.name) + ' の数量を増やす">+</button>'
        + '    </div>'
        + '  </td>'
        + '  <td class="sbq-col-sub sbq-col-num">'
        + '    <span class="sbq-line-total ' + (qty === 0 ? 'sbq-muted' : '') + '" data-sbq-subtotal="' + skuEsc + '">' + escapeHtml(formatYen(lineTotal)) + '</span>'
        + '  </td>'
        + '</tr>';
    }
    return html;
  }

  function renderOptionsHtml(options, selectedOptions) {
    if (!options || options.length === 0) return '';
    var rows = '';
    for (var i = 0; i < options.length; i++) {
      var opt = options[i];
      var checked = Boolean(selectedOptions[opt.id]);
      var metaText = opt.priceExclTax > 0
        ? ('+ ' + formatYen(opt.priceExclTax) + '（税抜）')
        : (opt.note || '無償対応');
      rows += ''
        + '<button type="button" role="checkbox" aria-checked="' + (checked ? 'true' : 'false') + '" '
        + '  class="sbq-option-btn' + (checked ? ' sbq-option-checked' : '') + '" '
        + '  data-sbq-option="' + escapeHtml(opt.id) + '">'
        + '  <span class="sbq-option-left">'
        + '    <span class="sbq-option-box" aria-hidden="true"></span>'
        + '    <span class="sbq-option-label">' + escapeHtml(opt.label) + '</span>'
        + '  </span>'
        + '  <span class="sbq-option-meta">' + escapeHtml(metaText) + '</span>'
        + '</button>';
    }
    return ''
      + '<div class="sbq-subtable-label">OPTIONS / ご要望オプション</div>'
      + '<div class="sbq-options-list">' + rows + '</div>';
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

    var listEl = containerEl.querySelector('[data-sbq-summary-items]');
    if (listEl) {
      if (q.lineItems.length === 0) {
        listEl.innerHTML = '<li class="sbq-summary-empty">製品が選択されていません（最低 1 点選択）</li>';
      } else {
        listEl.innerHTML = q.lineItems.map(function (it) {
          return '<li><span>' + escapeHtml(it.name) + ' x ' + escapeHtml(it.quantity) + '</span><span>' + escapeHtml(formatYen(it.lineTotalExTax)) + '</span></li>';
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
      html += ''
        + '<div class="sbq-status-actions">'
        + '  <button type="button" class="sbq-btn sbq-btn-secondary" data-sbq-open-preview>見積書を PDF 保存 / 印刷</button>'
        + '  <a class="sbq-btn sbq-btn-secondary" href="' + escapeHtml(buildMailtoUrl(state.lastQuote)) + '">見積依頼メールを作成</a>'
        + '</div>';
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
    var quoteData = buildQuoteData(state, siteContent);
    var check = validateForm(state, quoteData);

    if (!check.valid) {
      state.statusType = 'error';
      state.statusTitle = 'VALIDATION ERROR';
      state.statusMessage = '入力内容をご確認のうえ、再度実行してください。';
      state.statusErrors = check.errors;
      updateStatusDom(containerEl, state);

      for (var i = 0; i < check.errors.length; i++) {
        var fieldName = check.errors[i].field;
        var inputEl = containerEl.querySelector('[data-sbq-field="' + fieldName + '"]');
        if (inputEl) inputEl.classList.add('sbq-invalid');
      }
      var firstField = check.errors[0] && check.errors[0].field;
      var firstInput = firstField ? containerEl.querySelector('[data-sbq-field="' + firstField + '"]') : null;
      if (firstInput) firstInput.focus();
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
        recipient: quoteData.recipient,
        items: quoteData.lineItems
          .filter(function (it) { return !it.isOption; })
          .map(function (it) { return { sku: it.sku, quantity: it.quantity }; }),
        selectedOptions: quoteData.selectedOptions.map(function (o) {
          return { id: o.id, label: o.label, note: o.note };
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
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.text();
        })
        .then(function (text) {
          var data = null;
          try {
            data = JSON.parse(text);
          } catch (_e) {
            throw new Error('INVALID_JSON');
          }
          if (!data || !data.ok) {
            throw new Error((data && data.error) || 'SERVER_REJECTED');
          }
          if (data.quoteNumber) {
            quoteData.quoteNumber = String(data.quoteNumber);
          }
          state.lastQuote = quoteData;
          state.statusType = 'sent';
          state.statusTitle = 'QUOTATION SENT / ' + quoteData.quoteNumber;
          state.statusMessage = 'ご指定のメールアドレス（' + quoteData.recipient.email + '）へ正式見積書 PDF を自動送付いたしました。ブラウザ上からの即時印刷・PDF 保存もご利用いただけます。';
          updateStatusDom(containerEl, state);
        })
        .catch(function () {
          state.lastQuote = quoteData;
          state.statusType = 'fallback';
          state.statusTitle = 'QUOTATION ISSUED / ' + quoteData.quoteNumber;
          state.statusMessage = 'メール自動送付サービスとの通信に失敗したため、ブラウザ上で正式見積書を発行いたしました。PDF 保存・印刷またはメール作成よりご利用ください。';
          updateStatusDom(containerEl, state);
          openPrintPreview(quoteData);
        })
        .finally(function () {
          if (timeoutId) clearTimeout(timeoutId);
          state.submitting = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
          }
        });
      return;
    }

    // Mode 2: Instant Browser A4 PDF Mode
    state.lastQuote = quoteData;
    state.statusType = 'issued';
    state.statusTitle = 'QUOTATION ISSUED / ' + quoteData.quoteNumber;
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
    var state = prevEntry ? prevEntry.state : createInitialState();

    _stateStore.set(containerEl, { state: state, siteContent: siteContent });

    var submitLabel = cfg.gasEndpoint
      ? '見積書 PDF をメール送付・発行'
      : '正式見積書を発行・PDF プレビュー';

    containerEl.innerHTML = ''
      + '<form class="sbq-root" data-sbq-form novalidate>'
      + '  <div class="sbq-layout">'
      + '    <div class="sbq-main">'
      + '      <div class="sbq-block">'
      + '        <div class="sbq-step-header">'
      + '          <h3 class="sbq-step-title">01 / PRODUCT SELECTION</h3>'
      + '          <span class="sbq-step-note">数量 1 点以上を選択（価格は税抜・税込併記）</span>'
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
      + '          <tbody>' + renderCatalogRowsHtml(cfg.items, state.quantities, cfg.taxRate) + '</tbody>'
      + '        </table>'
      +          renderOptionsHtml(cfg.options, state.selectedOptions)
      + '      </div>'
      + '      <div class="sbq-block">'
      + '        <div class="sbq-step-header">'
      + '          <h3 class="sbq-step-title">02 / RECIPIENT DETAILS</h3>'
      + '          <span class="sbq-step-note">公費・大学検収用 宛名情報</span>'
      + '        </div>'
      + '        <div class="sbq-form-grid">'
      + '          <div class="sbq-field">'
      + '            <label class="sbq-label" for="sbq-org"><span>所属機関名（大学・企業・団体）</span><span class="sbq-req">REQUIRED</span></label>'
      + '            <input id="sbq-org" type="text" class="sbq-input" data-sbq-field="organization" autocomplete="organization" placeholder="例：〇〇大学 理工学部" value="' + escapeHtml(state.organization) + '" required>'
      + '          </div>'
      + '          <div class="sbq-field">'
      + '            <label class="sbq-label" for="sbq-dept"><span>部署・研究室名</span><span class="sbq-req">OPTIONAL</span></label>'
      + '            <input id="sbq-dept" type="text" class="sbq-input" data-sbq-field="department" placeholder="例：応用化学科 電気化学研究室" value="' + escapeHtml(state.department) + '">'
      + '          </div>'
      + '          <div class="sbq-field">'
      + '            <label class="sbq-label" for="sbq-contact"><span>ご担当者名</span><span class="sbq-req">REQUIRED</span></label>'
      + '            <input id="sbq-contact" type="text" class="sbq-input" data-sbq-field="contactName" autocomplete="name" placeholder="例：山田 太郎" value="' + escapeHtml(state.contactName) + '" required>'
      + '          </div>'
      + '          <div class="sbq-field">'
      + '            <span class="sbq-label"><span>宛名敬称</span><span class="sbq-req">SELECT</span></span>'
      + '            <div class="sbq-honorific-group" role="radiogroup" aria-label="宛名敬称">'
      + '              <button type="button" class="sbq-honorific-btn ' + (state.honorific === '御中' ? 'sbq-active' : '') + '" data-sbq-honorific="御中" aria-pressed="' + (state.honorific === '御中' ? 'true' : 'false') + '">御中（法人・研究室宛）</button>'
      + '              <button type="button" class="sbq-honorific-btn ' + (state.honorific === '様' ? 'sbq-active' : '') + '" data-sbq-honorific="様" aria-pressed="' + (state.honorific === '様' ? 'true' : 'false') + '">様（個人・担当者宛）</button>'
      + '            </div>'
      + '          </div>'
      + '          <div class="sbq-field sbq-field-full">'
      + '            <label class="sbq-label" for="sbq-email"><span>メールアドレス</span><span class="sbq-req">REQUIRED</span></label>'
      + '            <input id="sbq-email" type="email" class="sbq-input" data-sbq-field="email" autocomplete="email" placeholder="example@university.ac.jp" value="' + escapeHtml(state.email) + '" required>'
      + '          </div>'
      + '          <div class="sbq-field sbq-field-full">'
      + '            <label class="sbq-label" for="sbq-purpose"><span>用途・備考（納品希望時期・商社経由希望など）</span><span class="sbq-req">OPTIONAL</span></label>'
      + '            <textarea id="sbq-purpose" class="sbq-textarea" data-sbq-field="purpose" placeholder="例：前期学生実験向け導入、大学生協経由での手配希望など">' + escapeHtml(state.purpose) + '</textarea>'
      + '          </div>'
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
      + '      <button type="submit" class="sbq-btn" data-sbq-submit>' + escapeHtml(submitLabel) + '</button>'
      + '      <p class="sbq-legal-note">A4 縦 1 ページ形式の正式見積書（見積番号・有効期限・消費税内訳・原産国表記付）を発行します。公費・大学検収提出にそのままご利用いただけます。</p>'
      + '      <div class="sbq-status" data-sbq-status role="status" aria-live="polite" hidden></div>'
      + '    </aside>'
      + '  </div>'
      + '</form>';

    updateSummaryDom(containerEl, state, siteContent);
    updateStatusDom(containerEl, state);

    if (!containerEl.__sbqListenersBound) {
      containerEl.__sbqListenersBound = true;

      containerEl.addEventListener('click', function (e) {
        var entry = _stateStore.get(containerEl);
        if (!entry) return;
        var st = entry.state;
        var sc = entry.siteContent;

        var incBtn = e.target.closest('[data-sbq-inc]');
        if (incBtn) {
          var skuInc = incBtn.getAttribute('data-sbq-inc');
          var curInc = Math.max(0, Math.floor(parseNumeric(st.quantities[skuInc], 0)));
          st.quantities[skuInc] = Math.min(999, curInc + 1);
          updateSummaryDom(containerEl, st, sc);
          return;
        }

        var decBtn = e.target.closest('[data-sbq-dec]');
        if (decBtn) {
          var skuDec = decBtn.getAttribute('data-sbq-dec');
          var curDec = Math.max(0, Math.floor(parseNumeric(st.quantities[skuDec], 0)));
          st.quantities[skuDec] = Math.max(0, curDec - 1);
          updateSummaryDom(containerEl, st, sc);
          return;
        }

        var optBtn = e.target.closest('[data-sbq-option]');
        if (optBtn) {
          var optId = optBtn.getAttribute('data-sbq-option');
          var nextChecked = !st.selectedOptions[optId];
          st.selectedOptions[optId] = nextChecked;
          optBtn.classList.toggle('sbq-option-checked', nextChecked);
          optBtn.setAttribute('aria-checked', nextChecked ? 'true' : 'false');
          updateSummaryDom(containerEl, st, sc);
          return;
        }

        var honBtn = e.target.closest('[data-sbq-honorific]');
        if (honBtn) {
          st.honorific = honBtn.getAttribute('data-sbq-honorific') === '様' ? '様' : '御中';
          var allHon = containerEl.querySelectorAll('[data-sbq-honorific]');
          for (var h = 0; h < allHon.length; h++) {
            var isAct = allHon[h].getAttribute('data-sbq-honorific') === st.honorific;
            allHon[h].classList.toggle('sbq-active', isAct);
            allHon[h].setAttribute('aria-pressed', isAct ? 'true' : 'false');
          }
          return;
        }

        var previewBtn = e.target.closest('[data-sbq-open-preview]');
        if (previewBtn && st.lastQuote) {
          openPrintPreview(st.lastQuote);
          return;
        }
      });

      containerEl.addEventListener('input', function (e) {
        var entry = _stateStore.get(containerEl);
        if (!entry) return;
        var st = entry.state;
        var sc = entry.siteContent;

        var qtyAttr = e.target.getAttribute('data-sbq-qty');
        if (qtyAttr) {
          var v = Math.max(0, Math.min(999, Math.floor(parseNumeric(e.target.value, 0))));
          st.quantities[qtyAttr] = v;
          updateSummaryDom(containerEl, st, sc);
          return;
        }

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
    closePrintPreview: closePrintPreview
  };
})(window);
