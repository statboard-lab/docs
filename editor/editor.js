/**
 * StatBoard Edu — Hybrid GUI Site Editor Controller
 * Syncs 100% with data/site-content.json schema.
 * Supports:
 *   Mode 1: Local Node.js server direct save (/api/content) & image upload (/api/upload)
 *   Mode 2: Standalone JSON / default-content.js export & import
 *   Mode 3: GitHub Contents API direct publish (in-memory PAT only)
 */

(function () {
  'use strict';

  const VIEWPORTS = {
    desktop: { width: 1440, label: '1440PX' },
    tablet: { width: 768, label: '768PX' },
    mobile: { width: 390, label: '390PX' }
  };

  const TAB_SCROLL_TARGETS = {
    site: 'overview',
    sections: 'overview',
    specs: 'specs',
    lineup: 'lineup',
    quote: 'quote',
    legal: 'docs-legal'
  };

  const DEFAULT_ASSET_LIST = [
    'assets/hero-instrument.jpg',
    'assets/electrochem-cell.jpg',
    'assets/hardware-pcb.jpg',
    'assets/lab-bench.jpg',
    'assets/order-quote.jpg',
    'assets/studio-instrument.jpg'
  ];

  const ICON_UP =
    '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 7.5L6 4L9.5 7.5" stroke="currentColor" stroke-width="1.4"/></svg>';
  const ICON_DOWN =
    '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" stroke-width="1.4"/></svg>';
  const ICON_DEL =
    '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M3 3L9 9M9 3L3 9" stroke="currentColor" stroke-width="1.4"/></svg>';
  const ICON_FOCUS =
    '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><rect x="2" y="2" width="8" height="8" stroke="currentColor" stroke-width="1.2"/><rect x="5" y="5" width="2" height="2" fill="currentColor"/></svg>';

  const state = {
    content: null,
    savedSnapshot: '',
    activeTab: 'site',
    localServer: false,
    assets: [],
    viewport: 'desktop',
    fitMode: true,
    syncScroll: true,
    autoCalcTax: true,
    undoStack: [],
    redoStack: [],
    lastUndoKey: '',
    lastUndoTime: 0,
    collapsedSections: new Set(),
    collapsedItems: new Set(),
    previewRaf: null,
    githubToken: '', // Strictly in-memory only; NEVER persisted to storage
    gasTestResult: null
  };

  const dom = {};

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatYen(num) {
    const n = Number(num);
    if (!Number.isFinite(n)) return '0';
    return Math.floor(n).toLocaleString('ja-JP');
  }

  function formatDefaultContentJs(contentObj) {
    const json = JSON.stringify(contentObj, null, 2);
    return 'window.__STATBOARD_DEFAULT_CONTENT__ = ' + json + ';\n';
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  function ensureSchemaDefaults(raw) {
    const data = raw && typeof raw === 'object' ? deepClone(raw) : {};
    data.schemaVersion = data.schemaVersion || '1.0.0';
    data.meta = Object.assign(
      {
        title: '',
        description: '',
        brandName: 'STATBOARD',
        modelName: 'StatBoard Edu',
        modelCode: 'SB-EDU-20',
        revision: 'Rev. 4.1',
        siteUrl: 'https://statboard-lab.github.io/docs/'
      },
      data.meta || {}
    );
    data.nav = Array.isArray(data.nav) ? data.nav : [];
    data.sections = Array.isArray(data.sections) ? data.sections : [];
    data.specs = Object.assign(
      { id: 'specs', eyebrow: 'TECHNICAL SPECIFICATIONS', heading: '', lead: '', rows: [] },
      data.specs || {}
    );
    if (!Array.isArray(data.specs.rows)) data.specs.rows = [];

    data.lineup = Object.assign(
      { id: 'lineup', eyebrow: 'LINEUP & PRICING', heading: '', lead: '', items: [] },
      data.lineup || {}
    );
    if (!Array.isArray(data.lineup.items)) data.lineup.items = [];

    data.quoteConfig = Object.assign(
      {
        sectionId: 'quote',
        eyebrow: 'INSTANT QUOTATION',
        heading: 'REQUEST A QUOTE',
        lead: '',
        gasEndpoint: '',
        taxRate: 0.1,
        validDays: 30,
        subjectDefault: 'StatBoard Edu（SB-EDU-20）御見積書',
        shippingRules: {
          defaultFeeExclTax: 850,
          freeThresholdExclTax: 50000,
          label: ''
        },
        issuer: {
          companyName: '',
          representative: '',
          postalCode: '',
          address: '',
          email: '',
          phone: '',
          invoiceNumber: '',
          bankInfo: '',
          stampText: ''
        },
        options: [],
        notes: []
      },
      data.quoteConfig || {}
    );
    data.quoteConfig.shippingRules = Object.assign(
      { defaultFeeExclTax: 850, freeThresholdExclTax: 50000, label: '' },
      data.quoteConfig.shippingRules || {}
    );
    data.quoteConfig.issuer = Object.assign(
      {
        companyName: '',
        representative: '',
        postalCode: '',
        address: '',
        email: '',
        phone: '',
        invoiceNumber: '',
        bankInfo: '',
        stampText: ''
      },
      data.quoteConfig.issuer || {}
    );
    if (!Array.isArray(data.quoteConfig.options)) data.quoteConfig.options = [];
    if (!Array.isArray(data.quoteConfig.notes)) data.quoteConfig.notes = [];

    data.docsAndLegal = Object.assign(
      {
        id: 'docs-legal',
        eyebrow: 'SAFETY, COMPLIANCE & LEGAL',
        heading: 'DOCUMENTATION & DISCLOSURES',
        lead: '',
        safetyGuide: { title: 'SAFETY MANUAL / 安全使用ガイド', rows: [] },
        originAndCompliance: { title: 'ORIGIN & COMPLIANCE / 原産国・法令適合表示', rows: [] },
        commercialLaw: { title: 'SPECIFIED COMMERCIAL TRANSACTIONS ACT / 特定商取引法に基づく表記', rows: [] },
        ossLicenses: { title: 'OPEN SOURCE LICENSES / OSS ライセンス表記', rows: [] }
      },
      data.docsAndLegal || {}
    );
    for (const k of ['safetyGuide', 'originAndCompliance', 'commercialLaw', 'ossLicenses']) {
      if (!data.docsAndLegal[k] || typeof data.docsAndLegal[k] !== 'object') {
        data.docsAndLegal[k] = { title: k, rows: [] };
      }
      if (!Array.isArray(data.docsAndLegal[k].rows)) {
        data.docsAndLegal[k].rows = [];
      }
    }

    data.footer = Object.assign(
      { brand: 'STATBOARD', copyright: '', originNote: '', links: [] },
      data.footer || {}
    );
    if (!Array.isArray(data.footer.links)) data.footer.links = [];

    return data;
  }

  /* ========================================================================
     Toast & Modal Helpers
     ======================================================================== */

  function showToast(tag, message, inverted = false) {
    const el = document.createElement('div');
    el.className = 'toast' + (inverted ? ' is-inverted' : '');
    el.innerHTML =
      `<span class="toast-tag">${escapeHtml(tag)}</span>` +
      `<span>${escapeHtml(message)}</span>`;
    dom.toastStack.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 4200);
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    if (id === 'modal-json') {
      dom.rawJsonTextarea.value = JSON.stringify(state.content, null, 2);
    }
    if (id === 'modal-github') {
      dom.ghToken.value = state.githubToken;
    }
    el.classList.add('is-open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('is-open');
  }

  /* ========================================================================
     Undo / Redo & Dirty State
     ======================================================================== */

  function isDirty() {
    if (!state.content) return false;
    return JSON.stringify(state.content) !== state.savedSnapshot;
  }

  function pushUndoSnapshot(coalesceKey = '') {
    if (!state.content) return;
    const now = Date.now();
    if (coalesceKey && coalesceKey === state.lastUndoKey && now - state.lastUndoTime < 700) {
      state.lastUndoTime = now;
      return;
    }
    state.undoStack.push(JSON.stringify(state.content));
    if (state.undoStack.length > 80) state.undoStack.shift();
    state.redoStack = [];
    state.lastUndoKey = coalesceKey;
    state.lastUndoTime = now;
    updateToolbarIndicators();
  }

  function applyUndo() {
    if (!state.undoStack.length) return;
    state.redoStack.push(JSON.stringify(state.content));
    state.content = ensureSchemaDefaults(JSON.parse(state.undoStack.pop()));
    state.lastUndoKey = '';
    renderActiveTab();
    schedulePreviewUpdate();
    updateToolbarIndicators();
    showToast('UNDO', '直前の変更を元に戻しました');
  }

  function applyRedo() {
    if (!state.redoStack.length) return;
    state.undoStack.push(JSON.stringify(state.content));
    state.content = ensureSchemaDefaults(JSON.parse(state.redoStack.pop()));
    state.lastUndoKey = '';
    renderActiveTab();
    schedulePreviewUpdate();
    updateToolbarIndicators();
    showToast('REDO', '変更をやり直しました');
  }

  function updateToolbarIndicators() {
    const dirty = isDirty();
    dom.badgeDirty.classList.toggle('is-dirty', dirty);
    dom.badgeDirtyText.textContent = dirty ? 'UNSAVED' : 'SYNCED';

    dom.btnUndo.disabled = state.undoStack.length === 0;
    dom.btnRedo.disabled = state.redoStack.length === 0;
    dom.btnSaveLocal.disabled = !state.localServer;

    dom.badgeServerMode.classList.toggle('is-active', state.localServer);
    dom.badgeServerText.textContent = state.localServer ? 'LOCAL SERVER' : 'STANDALONE';
  }

  /* ========================================================================
     Real-time Preview Synchronization (< 0.1s)
     ======================================================================== */

  function pushPreviewNow() {
    if (!state.content || !dom.previewFrame || !dom.previewFrame.contentWindow) return;
    try {
      dom.previewFrame.contentWindow.postMessage(
        {
          type: 'STATBOARD_PREVIEW_UPDATE',
          payload: deepClone(state.content)
        },
        '*'
      );
    } catch {
      // Ignore transient frame errors during reload
    }
  }

  function schedulePreviewUpdate() {
    if (state.previewRaf !== null) return;
    state.previewRaf = requestAnimationFrame(() => {
      state.previewRaf = null;
      pushPreviewNow();
    });
  }

  function scrollPreviewTo(elementId) {
    if (!state.syncScroll || !elementId || !dom.previewFrame) return;
    try {
      const doc = dom.previewFrame.contentDocument;
      if (!doc) return;
      const target = doc.getElementById(elementId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch {
      // Cross-origin file:// safe fallback
    }
  }

  function updatePreviewScale() {
    const vp = VIEWPORTS[state.viewport] || VIEWPORTS.desktop;
    const stageRect = dom.previewStage.getBoundingClientRect();
    const padX = 32;
    const padY = 32;
    const availW = Math.max(240, stageRect.width - padX);
    const availH = Math.max(320, stageRect.height - padY);

    const scale = state.fitMode ? Math.min(1, availW / vp.width) : 1;
    const iframeHeight = Math.max(Math.ceil(availH / scale), 760);

    dom.previewFrame.style.width = `${vp.width}px`;
    dom.previewFrame.style.height = `${iframeHeight}px`;
    dom.previewFrame.style.transform = `scale(${scale})`;

    dom.previewFrameShell.style.width = `${Math.round(vp.width * scale)}px`;
    dom.previewFrameShell.style.height = `${Math.round(iframeHeight * scale)}px`;

    dom.previewScaleLabel.textContent = `${vp.label} / ${Math.round(scale * 100)}%`;
  }

  /* ========================================================================
     Validation Engine
     ======================================================================== */

  function validateContent(content) {
    const errors = [];
    const warnings = [];
    if (!content || typeof content !== 'object') {
      return { errors: [{ tab: 'site', msg: 'コンテンツオブジェクトが不正です。' }], warnings };
    }

    if (!String(content.meta?.title || '').trim()) {
      errors.push({ tab: 'site', msg: 'サイトタイトル（meta.title）が空欄です。' });
    }
    if (!String(content.meta?.brandName || '').trim()) {
      errors.push({ tab: 'site', msg: 'ブランド名（meta.brandName）が空欄です。' });
    }

    if (!Array.isArray(content.sections) || content.sections.length === 0) {
      errors.push({ tab: 'sections', msg: 'セクションが 1 件もありません。' });
    } else {
      const seenIds = new Set();
      content.sections.forEach((sec, idx) => {
        const label = `セクション #${idx + 1}`;
        const id = String(sec.id || '').trim();
        if (!id) {
          errors.push({ tab: 'sections', msg: `${label} の ID が空欄です。` });
        } else if (seenIds.has(id)) {
          errors.push({ tab: 'sections', msg: `${label} の ID「${id}」が重複しています。` });
        } else {
          seenIds.add(id);
        }
        if (!String(sec.heading || '').trim()) {
          errors.push({ tab: 'sections', msg: `${label}（${id || 'ID未設定'}）の大見出しが空欄です。` });
        }
        if (sec.enabled !== false && !String(sec.image || '').trim()) {
          warnings.push({ tab: 'sections', msg: `${label}（${id}）の背景画像が未設定です。` });
        }
      });
    }

    if (!Array.isArray(content.specs?.rows) || content.specs.rows.length === 0) {
      warnings.push({ tab: 'specs', msg: 'スペック表の行が 0 件です。' });
    }

    const taxRate = Number(content.quoteConfig?.taxRate);
    if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 1) {
      errors.push({ tab: 'quote', msg: '消費税率（quoteConfig.taxRate）は 0〜1 の数値で指定してください（10% = 0.1）。' });
    }

    if (!Array.isArray(content.lineup?.items) || content.lineup.items.length === 0) {
      errors.push({ tab: 'lineup', msg: 'ラインナップ（SKU）が 1 件もありません。' });
    } else {
      const seenSkus = new Set();
      content.lineup.items.forEach((item, idx) => {
        const label = `SKU #${idx + 1}`;
        const sku = String(item.sku || '').trim();
        if (!sku) {
          errors.push({ tab: 'lineup', msg: `${label} の型番（sku）が空欄です。` });
        } else if (seenSkus.has(sku)) {
          errors.push({ tab: 'lineup', msg: `型番「${sku}」が重複しています。` });
        } else {
          seenSkus.add(sku);
        }
        if (!String(item.name || '').trim()) {
          errors.push({ tab: 'lineup', msg: `${label}（${sku}）の名称が空欄です。` });
        }
        const excl = Number(item.priceExclTax);
        const incl = Number(item.priceInclTax);
        if (!Number.isFinite(excl) || excl < 0) {
          errors.push({ tab: 'lineup', msg: `${sku} の税抜価格が不正です。` });
        }
        if (!Number.isFinite(incl) || incl < 0) {
          errors.push({ tab: 'lineup', msg: `${sku} の税込価格が不正です。` });
        } else if (Number.isFinite(taxRate) && Number.isFinite(excl)) {
          const expected = Math.floor(excl * (1 + taxRate));
          if (Math.abs(incl - expected) > 1) {
            warnings.push({
              tab: 'lineup',
              msg: `${sku} の税込価格（¥${formatYen(incl)}）が税抜 × ${Math.round((1 + taxRate) * 100)}%（¥${formatYen(expected)}）と異なります。`
            });
          }
        }
      });
    }

    const gasUrl = String(content.quoteConfig?.gasEndpoint || '').trim();
    if (gasUrl && !/^https:\/\/script\.google\.com\//.test(gasUrl)) {
      errors.push({
        tab: 'quote',
        msg: 'GAS Web アプリ URL は https://script.google.com/ で始まる必要があります。'
      });
    }

    if (!String(content.quoteConfig?.issuer?.companyName || '').trim()) {
      warnings.push({ tab: 'quote', msg: '見積書の発行元事業者名が空欄です。' });
    }
    if (!String(content.quoteConfig?.issuer?.email || '').trim()) {
      warnings.push({ tab: 'quote', msg: '見積書の発行元メールアドレスが空欄です。' });
    }

    return { errors, warnings };
  }

  function openValidationReport(report) {
    const { errors, warnings } = report || validateContent(state.content);
    let html = '';
    if (errors.length === 0 && warnings.length === 0) {
      html =
        '<div class="notice-bar"><strong>PASS</strong>：エラーおよび警告は 0 件です。安全に保存・公開できます。</div>';
    } else {
      html += `<div class="notice-bar">エラー <strong>${errors.length} 件</strong> / 警告 <strong>${warnings.length} 件</strong></div>`;
      html += '<ul class="validation-list">';
      errors.forEach((e) => {
        html +=
          `<li><span class="val-badge is-err">ERROR</span>` +
          `<span style="flex:1">${escapeHtml(e.msg)}</span>` +
          `<button type="button" class="btn btn-sm btn-subtle" data-jump-tab="${escapeHtml(e.tab)}">移動</button></li>`;
      });
      warnings.forEach((w) => {
        html +=
          `<li><span class="val-badge">WARN</span>` +
          `<span style="flex:1">${escapeHtml(w.msg)}</span>` +
          `<button type="button" class="btn btn-sm btn-subtle" data-jump-tab="${escapeHtml(w.tab)}">移動</button></li>`;
      });
      html += '</ul>';
    }
    dom.validationBody.innerHTML = html;
    dom.validationBody.querySelectorAll('[data-jump-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTab(btn.dataset.jumpTab);
        closeModal('modal-validation');
      });
    });
    openModal('modal-validation');
  }

  /* ========================================================================
     Server & Asset Loading
     ======================================================================== */

  async function detectLocalServer() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const res = await fetch('/api/health', { cache: 'no-store', signal: controller.signal });
      if (!res.ok) return false;
      const data = await res.json();
      return Boolean(data && data.ok);
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  async function loadAssetsList() {
    if (state.localServer) {
      try {
        const res = await fetch('/api/assets', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.assets)) {
            state.assets = data.assets;
            return;
          }
        }
      } catch {
        // fallback below
      }
    }

    // Standalone fallback: try assets/manifest.json, then defaults + section images
    const paths = new Set(DEFAULT_ASSET_LIST);
    if (state.content && Array.isArray(state.content.sections)) {
      state.content.sections.forEach((s) => {
        if (s.image && !s.image.startsWith('data:')) paths.add(s.image);
      });
    }
    try {
      const res = await fetch('../assets/manifest.json', { cache: 'no-store' });
      if (res.ok) {
        const manifest = await res.json();
        const list = Array.isArray(manifest)
          ? manifest
          : Array.isArray(manifest.images)
            ? manifest.images
            : Array.isArray(manifest.assets)
              ? manifest.assets
              : [];
        list.forEach((item) => {
          const raw = item.path || item.file || item.filename || item.name;
          if (raw) {
            paths.add(raw.startsWith('assets/') ? raw : `assets/${raw}`);
          }
        });
      }
    } catch {
      // ignore in file:// mode
    }

    state.assets = Array.from(paths).map((p) => ({
      path: p,
      name: p.split('/').pop() || p
    }));
  }

  async function loadInitialContent() {
    state.localServer = await detectLocalServer();

    let loaded = null;
    if (state.localServer) {
      try {
        const res = await fetch('/api/content', { cache: 'no-store' });
        if (res.ok) loaded = await res.json();
      } catch {
        // fallback below
      }
    }

    if (!loaded) {
      try {
        const res = await fetch('../data/site-content.json', { cache: 'no-store' });
        if (res.ok) loaded = await res.json();
      } catch {
        // file:// fallback
      }
    }

    if (!loaded && window.__STATBOARD_DEFAULT_CONTENT__) {
      loaded = window.__STATBOARD_DEFAULT_CONTENT__;
    }

    state.content = ensureSchemaDefaults(loaded || {});
    state.savedSnapshot = JSON.stringify(state.content);
    state.undoStack = [];
    state.redoStack = [];

    // Collapse all sections except the first one for tidy initial density
    state.collapsedSections.clear();
    state.content.sections.forEach((_, idx) => {
      if (idx > 0) state.collapsedSections.add(idx);
    });

    await loadAssetsList();
    updateToolbarIndicators();
    renderActiveTab();
    schedulePreviewUpdate();
  }

  /* ========================================================================
     Save Modes (Mode 1: Local / Mode 2: JSON / Mode 3: GitHub)
     ======================================================================== */

  async function saveLocal() {
    if (!state.localServer) {
      showToast('STANDALONE', 'ローカル保存サーバーが起動していません。START_EDITOR.bat で起動するか JSON 入出力を利用してください。');
      return;
    }
    const report = validateContent(state.content);
    if (report.errors.length > 0) {
      openValidationReport(report);
      showToast('VALIDATION', `エラーが ${report.errors.length} 件あるため保存を中止しました。`, true);
      return;
    }

    dom.btnSaveLocal.disabled = true;
    try {
      const res = await fetch('/api/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state.content)
      });
      const result = await res.json();
      if (!res.ok || !result.ok) {
        throw new Error(result.error || `HTTP ${res.status}`);
      }
      state.savedSnapshot = JSON.stringify(state.content);
      updateToolbarIndicators();
      showToast(
        'SAVED',
        `data/site-content.json と data/default-content.js を保存しました（${result.bytes.json} B）。`,
        true
      );
    } catch (err) {
      showToast('ERROR', `ローカル保存に失敗しました: ${err.message}`, true);
    } finally {
      updateToolbarIndicators();
    }
  }

  function downloadFile(filename, contentStr, mimeType) {
    const blob = new Blob([contentStr], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function handleExportJson() {
    const report = validateContent(state.content);
    if (report.errors.length > 0) {
      openValidationReport(report);
      return;
    }
    downloadFile(
      'site-content.json',
      JSON.stringify(state.content, null, 2) + '\n',
      'application/json;charset=utf-8'
    );
    showToast('EXPORT', 'site-content.json をダウンロードしました。');
  }

  function handleExportDefaultJs() {
    const report = validateContent(state.content);
    if (report.errors.length > 0) {
      openValidationReport(report);
      return;
    }
    downloadFile(
      'default-content.js',
      formatDefaultContentJs(state.content),
      'application/javascript;charset=utf-8'
    );
    showToast('EXPORT', 'default-content.js をダウンロードしました。');
  }

  function handleImportJsonText(rawText, sourceLabel = 'JSON') {
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (err) {
      showToast('ERROR', `${sourceLabel} の構文エラー: ${err.message}`, true);
      return false;
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      showToast('ERROR', 'トップレベルは JSON オブジェクトである必要があります。', true);
      return false;
    }
    pushUndoSnapshot();
    state.content = ensureSchemaDefaults(parsed);
    renderActiveTab();
    schedulePreviewUpdate();
    updateToolbarIndicators();
    showToast('IMPORT', `${sourceLabel} を読み込み、プレビューへ反映しました。`, true);
    return true;
  }

  async function publishToGitHub() {
    const repo = dom.ghRepo.value.trim();
    const branch = dom.ghBranch.value.trim() || 'main';
    const token = dom.ghToken.value.trim();
    const message = dom.ghMessage.value.trim() || 'Update site content via StatBoard GUI Editor';

    // Store strictly in JS memory
    state.githubToken = token;

    if (!/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+$/.test(repo)) {
      dom.ghStatusBox.className = 'diag-box';
      dom.ghStatusBox.textContent = '[ERROR] リポジトリは owner/repo 形式で入力してください（例: statboard-lab/docs）。';
      return;
    }
    if (!token) {
      dom.ghStatusBox.className = 'diag-box';
      dom.ghStatusBox.textContent = '[ERROR] GitHub Personal Access Token を入力してください。';
      return;
    }

    const report = validateContent(state.content);
    if (report.errors.length > 0) {
      closeModal('modal-github');
      openValidationReport(report);
      showToast('VALIDATION', 'バリデーションエラーを解消してから公開してください。', true);
      return;
    }

    const files = [
      {
        path: 'data/site-content.json',
        content: JSON.stringify(state.content, null, 2) + '\n'
      },
      {
        path: 'data/default-content.js',
        content: formatDefaultContentJs(state.content)
      }
    ];

    dom.btnGhPublish.disabled = true;
    const logs = [];
    const log = (line) => {
      logs.push(line);
      dom.ghStatusBox.textContent = logs.join('\n');
    };
    dom.ghStatusBox.className = 'diag-box';
    log(`[START] Target: ${repo} (branch: ${branch})`);

    const headers = {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json'
    };

    try {
      for (const file of files) {
        const apiUrl = `https://api.github.com/repos/${repo}/contents/${file.path}`;
        log(`[FETCH] Checking existing SHA: ${file.path}`);

        let existingSha = undefined;
        const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
          method: 'GET',
          headers
        });
        if (getRes.ok) {
          const meta = await getRes.json();
          existingSha = meta.sha;
        } else if (getRes.status !== 404) {
          const errBody = await getRes.json().catch(() => ({}));
          throw new Error(`GET ${file.path} failed (${getRes.status}): ${errBody.message || 'Unknown error'}`);
        }

        log(`[COMMIT] Uploading ${file.path}...`);
        const putBody = {
          message: `${message} (${file.path})`,
          content: utf8ToBase64(file.content),
          branch
        };
        if (existingSha) putBody.sha = existingSha;

        const putRes = await fetch(apiUrl, {
          method: 'PUT',
          headers,
          body: JSON.stringify(putBody)
        });
        const putData = await putRes.json().catch(() => ({}));
        if (!putRes.ok) {
          throw new Error(`PUT ${file.path} failed (${putRes.status}): ${putData.message || 'Unknown error'}`);
        }
        const shortSha = String(putData.commit?.sha || '').slice(0, 7);
        log(`[OK] ${file.path} committed (${shortSha})`);
      }

      dom.ghStatusBox.className = 'diag-box is-ok';
      log('[DONE] 2 ファイルの公開コミットが完了しました。GitHub Pages の反映まで 1〜2 分お待ちください。');
      state.savedSnapshot = JSON.stringify(state.content);
      updateToolbarIndicators();
      showToast('GITHUB', '2 ファイルを GitHub へ正常にコミットしました。', true);
    } catch (err) {
      dom.ghStatusBox.className = 'diag-box';
      log(`[ERROR] ${err.message}`);
      showToast('GITHUB ERROR', err.message, true);
    } finally {
      dom.btnGhPublish.disabled = false;
    }
  }

  /* ========================================================================
     Image Upload Helper
     ======================================================================== */

  function uploadImageForSection(sectionIndex, file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('ERROR', '画像ファイル（JPG / PNG / WebP / SVG）を選択してください。', true);
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      if (!dataUrl) return;

      if (state.localServer) {
        try {
          const res = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              filename: file.name,
              dataUrl
            })
          });
          const result = await res.json();
          if (!res.ok || !result.ok) {
            throw new Error(result.error || `HTTP ${res.status}`);
          }
          pushUndoSnapshot();
          state.content.sections[sectionIndex].image = result.path;
          await loadAssetsList();
          renderActiveTab();
          schedulePreviewUpdate();
          updateToolbarIndicators();
          showToast('UPLOAD', `${result.path} に保存しセクションへ適用しました。`, true);
        } catch (err) {
          showToast('UPLOAD ERROR', `アップロード失敗: ${err.message}`, true);
        }
      } else {
        // Standalone preview-only fallback
        pushUndoSnapshot();
        state.content.sections[sectionIndex].image = dataUrl;
        renderActiveTab();
        schedulePreviewUpdate();
        updateToolbarIndicators();
        showToast(
          'PREVIEW ONLY',
          'スタンドアロン環境のため一時プレビュー反映しました。実ファイル保存にはローカルサーバーを起動してください。'
        );
      }
    };
    reader.readAsDataURL(file);
  }

  /* ========================================================================
     GAS Endpoint Connection Test (GET Health Check)
     ======================================================================== */

  async function testGasEndpoint() {
    const url = String(state.content.quoteConfig.gasEndpoint || '').trim();
    if (!url) {
      state.gasTestResult = {
        ok: false,
        text: '[未設定] GAS Web アプリ URL が空欄です。未設定時はブラウザ即時 PDF 見積書モードで動作します。'
      };
      renderActiveTab();
      return;
    }
    if (!/^https:\/\/script\.google\.com\//.test(url)) {
      state.gasTestResult = {
        ok: false,
        text: '[ERROR] URL は https://script.google.com/macros/s/.../exec 形式で入力してください。'
      };
      renderActiveTab();
      return;
    }

    state.gasTestResult = { ok: false, text: '[TESTING] GET ヘルスチェックを実行中...' };
    renderActiveTab();

    const start = Date.now();
    try {
      if (state.localServer) {
        const res = await fetch(`/api/gas-test?url=${encodeURIComponent(url)}`, { cache: 'no-store' });
        const data = await res.json();
        if (data.ok) {
          state.gasTestResult = {
            ok: true,
            text:
              `[OK] HTTP ${data.status} (${data.latencyMs} ms)\n` +
              (data.json ? JSON.stringify(data.json, null, 2) : data.preview || 'Response OK')
          };
          showToast('GAS OK', `GAS 疎通成功 (${data.latencyMs} ms)`, true);
        } else {
          state.gasTestResult = {
            ok: false,
            text: `[FAILED] HTTP ${data.status || 0} (${data.latencyMs || 0} ms)\n${data.error || data.preview || '応答異常'}`
          };
          showToast('GAS ERROR', 'GAS ヘルスチェックに失敗しました。', true);
        }
      } else {
        const res = await fetch(url, { method: 'GET' });
        const text = await res.text();
        const ms = Date.now() - start;
        let parsed = null;
        try {
          parsed = JSON.parse(text);
        } catch {
          // ignore
        }
        const ok = res.ok && (!parsed || parsed.ok !== false);
        state.gasTestResult = {
          ok,
          text:
            `[${ok ? 'OK' : 'FAILED'}] HTTP ${res.status} (${ms} ms)\n` +
            (parsed ? JSON.stringify(parsed, null, 2) : text.slice(0, 300))
        };
      }
    } catch (err) {
      state.gasTestResult = {
        ok: false,
        text: `[ERROR] 接続失敗: ${err.message}\nGAS デプロイ設定で「アクセスできるユーザー：全員」になっているか確認してください。`
      };
    }
    renderActiveTab();
  }

  /* ========================================================================
     Array Manipulation Helpers
     ======================================================================== */

  function moveArrayItem(arr, index, delta) {
    const target = index + delta;
    if (target < 0 || target >= arr.length) return false;
    pushUndoSnapshot();
    const [item] = arr.splice(index, 1);
    arr.splice(target, 0, item);
    renderActiveTab();
    schedulePreviewUpdate();
    updateToolbarIndicators();
    return true;
  }

  /* ========================================================================
     Tab Renderers
     ======================================================================== */

  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    renderActiveTab();
    const targetId = TAB_SCROLL_TARGETS[tabName];
    if (targetId) scrollPreviewTo(targetId);
  }

  function renderActiveTab() {
    if (!state.content) return;
    const root = dom.editorPanelRoot;
    const prevScroll = root.scrollTop;

    switch (state.activeTab) {
      case 'site':
        renderSiteTab(root);
        break;
      case 'sections':
        renderSectionsTab(root);
        break;
      case 'specs':
        renderSpecsTab(root);
        break;
      case 'lineup':
        renderLineupTab(root);
        break;
      case 'quote':
        renderQuoteTab(root);
        break;
      case 'legal':
        renderLegalTab(root);
        break;
      default:
        renderSiteTab(root);
    }

    root.scrollTop = prevScroll;
  }

  /* ---------- TAB 1: SITE ---------- */
  function renderSiteTab(root) {
    const { meta, nav, footer } = state.content;

    root.innerHTML = `
      <div class="panel-header">
        <div>
          <p class="panel-eyebrow">01 / GENERAL CONFIGURATION</p>
          <h2 class="panel-title">サイト基本設定</h2>
        </div>
      </div>

      <div class="group-block">
        <div class="group-head">
          <h3 class="group-title">メタ情報・ブランド表記</h3>
          <span class="group-meta">META</span>
        </div>
        <div class="group-body">
          <div class="field-grid">
            <div class="field field-full">
              <label class="field-label">サイトタイトル (TITLE)</label>
              <input class="input" data-bind="meta.title" value="${escapeHtml(meta.title)}">
            </div>
            <div class="field">
              <label class="field-label">ブランドロゴ表記 (BRAND)</label>
              <input class="input input-mono" data-bind="meta.brandName" value="${escapeHtml(meta.brandName)}">
            </div>
            <div class="field">
              <label class="field-label">モデル名</label>
              <input class="input" data-bind="meta.modelName" value="${escapeHtml(meta.modelName)}">
            </div>
            <div class="field">
              <label class="field-label">型番コード</label>
              <input class="input input-mono" data-bind="meta.modelCode" value="${escapeHtml(meta.modelCode)}">
            </div>
            <div class="field">
              <label class="field-label">リビジョン</label>
              <input class="input input-mono" data-bind="meta.revision" value="${escapeHtml(meta.revision)}">
            </div>
            <div class="field field-full">
              <label class="field-label">公開サイト URL (QR リンク先)</label>
              <input class="input input-mono" data-bind="meta.siteUrl" value="${escapeHtml(meta.siteUrl)}">
            </div>
            <div class="field field-full">
              <label class="field-label">メタ説明文 (DESCRIPTION)</label>
              <textarea class="textarea textarea-sm" data-bind="meta.description">${escapeHtml(meta.description)}</textarea>
            </div>
          </div>
        </div>
      </div>

      <div class="group-block">
        <div class="group-head">
          <h3 class="group-title">ヘッダーナビゲーション (${nav.length})</h3>
          <button type="button" class="btn btn-sm" id="btn-add-nav">+ リンク追加</button>
        </div>
        <div class="group-body">
          ${nav
            .map(
              (item, idx) => `
            <div class="inline-row">
              <input class="input input-mono" style="width: 34%;" placeholder="LABEL" data-nav-idx="${idx}" data-nav-field="label" value="${escapeHtml(item.label)}">
              <input class="input input-mono" style="flex: 1;" placeholder="#section" data-nav-idx="${idx}" data-nav-field="href" value="${escapeHtml(item.href)}">
              <button type="button" class="btn btn-sm btn-icon btn-subtle" data-nav-move="${idx}" data-dir="-1" title="上へ" ${idx === 0 ? 'disabled' : ''}>${ICON_UP}</button>
              <button type="button" class="btn btn-sm btn-icon btn-subtle" data-nav-move="${idx}" data-dir="1" title="下へ" ${idx === nav.length - 1 ? 'disabled' : ''}>${ICON_DOWN}</button>
              <button type="button" class="btn btn-sm btn-icon btn-danger" data-nav-del="${idx}" title="削除">${ICON_DEL}</button>
            </div>`
            )
            .join('')}
          ${nav.length === 0 ? '<div class="field-hint">ナビゲーションリンクがありません。</div>' : ''}
        </div>
      </div>

      <div class="group-block">
        <div class="group-head">
          <h3 class="group-title">フッター表記・リンク</h3>
          <span class="group-meta">FOOTER</span>
        </div>
        <div class="group-body">
          <div class="field-grid">
            <div class="field">
              <label class="field-label">フッターブランド</label>
              <input class="input input-mono" data-bind="footer.brand" value="${escapeHtml(footer.brand)}">
            </div>
            <div class="field">
              <label class="field-label">コピーライト表記</label>
              <input class="input input-mono" data-bind="footer.copyright" value="${escapeHtml(footer.copyright)}">
            </div>
            <div class="field field-full">
              <label class="field-label">原産国表記 (フッター注記)</label>
              <input class="input input-mono" data-bind="footer.originNote" value="${escapeHtml(footer.originNote)}">
            </div>
          </div>

          <div style="margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.14);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <span class="field-label">フッターリンク (${footer.links.length})</span>
              <button type="button" class="btn btn-sm" id="btn-add-footer-link">+ 追加</button>
            </div>
            ${footer.links
              .map(
                (lnk, idx) => `
              <div class="inline-row">
                <input class="input input-mono" style="width: 38%;" placeholder="LABEL" data-flink-idx="${idx}" data-flink-field="label" value="${escapeHtml(lnk.label)}">
                <input class="input input-mono" style="flex: 1;" placeholder="#anchor" data-flink-idx="${idx}" data-flink-field="href" value="${escapeHtml(lnk.href)}">
                <button type="button" class="btn btn-sm btn-icon btn-subtle" data-flink-move="${idx}" data-dir="-1" title="上へ" ${idx === 0 ? 'disabled' : ''}>${ICON_UP}</button>
                <button type="button" class="btn btn-sm btn-icon btn-subtle" data-flink-move="${idx}" data-dir="1" title="下へ" ${idx === footer.links.length - 1 ? 'disabled' : ''}>${ICON_DOWN}</button>
                <button type="button" class="btn btn-sm btn-icon btn-danger" data-flink-del="${idx}" title="削除">${ICON_DEL}</button>
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    bindSimpleFields(root);

    root.querySelector('#btn-add-nav').addEventListener('click', () => {
      pushUndoSnapshot();
      state.content.nav.push({
        id: `nav-${Date.now().toString(36)}`,
        label: 'NEW LINK',
        href: '#overview'
      });
      renderActiveTab();
      schedulePreviewUpdate();
      updateToolbarIndicators();
    });

    root.querySelectorAll('[data-nav-idx]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.dataset.navIdx);
        const field = el.dataset.navField;
        pushUndoSnapshot(`nav.${idx}.${field}`);
        state.content.nav[idx][field] = el.value;
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-nav-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        moveArrayItem(state.content.nav, Number(btn.dataset.navMove), Number(btn.dataset.dir));
      });
    });

    root.querySelectorAll('[data-nav-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pushUndoSnapshot();
        state.content.nav.splice(Number(btn.dataset.navDel), 1);
        renderActiveTab();
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelector('#btn-add-footer-link').addEventListener('click', () => {
      pushUndoSnapshot();
      state.content.footer.links.push({ label: 'NEW LINK', href: '#docs-legal' });
      renderActiveTab();
      schedulePreviewUpdate();
      updateToolbarIndicators();
    });

    root.querySelectorAll('[data-flink-idx]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.dataset.flinkIdx);
        const field = el.dataset.flinkField;
        pushUndoSnapshot(`footer.links.${idx}.${field}`);
        state.content.footer.links[idx][field] = el.value;
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-flink-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        moveArrayItem(state.content.footer.links, Number(btn.dataset.flinkMove), Number(btn.dataset.dir));
      });
    });

    root.querySelectorAll('[data-flink-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pushUndoSnapshot();
        state.content.footer.links.splice(Number(btn.dataset.flinkDel), 1);
        renderActiveTab();
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });
  }

  /* ---------- TAB 2: SECTIONS ---------- */
  function renderSectionsTab(root) {
    const sections = state.content.sections;

    root.innerHTML = `
      <div class="panel-header">
        <div>
          <p class="panel-eyebrow">02 / VISUAL FULLSCREEN SECTIONS</p>
          <h2 class="panel-title">セクション編集 (${sections.length})</h2>
        </div>
        <button type="button" class="btn btn-sm" id="btn-add-section">+ 新規セクション</button>
      </div>

      ${sections
        .map((sec, idx) => {
          const collapsed = state.collapsedSections.has(idx);
          const enabled = sec.enabled !== false;
          const opacity = Number.isFinite(Number(sec.overlayOpacity)) ? Number(sec.overlayOpacity) : 0.75;
          const placement = sec.placement || 'main';
          const align = sec.align || 'left';

          const assetThumbs = state.assets
            .map((a) => {
              const selected = sec.image === a.path;
              return `
                <button type="button" class="asset-thumb ${selected ? 'is-selected' : ''}" data-sec-pick-img="${idx}" data-img-path="${escapeHtml(a.path)}" title="${escapeHtml(a.path)}">
                  <img src="../${escapeHtml(a.path)}" alt="${escapeHtml(a.name)}" loading="lazy">
                  <span class="asset-thumb-name">${escapeHtml(a.name)}</span>
                </button>`;
            })
            .join('');

          return `
            <article class="item-card ${collapsed ? 'is-collapsed' : ''} ${enabled ? '' : 'is-disabled'}" data-sec-card="${idx}">
              <div class="item-head">
                <div class="item-head-left" data-sec-toggle-collapse="${idx}">
                  <span class="item-index">#${String(idx + 1).padStart(2, '0')}</span>
                  <span class="item-summary">${escapeHtml(sec.heading || sec.id || 'UNTITLED')}</span>
                  <span class="item-tag">${escapeHtml(placement)}</span>
                </div>
                <div class="item-actions">
                  <label class="toggle-wrap" title="表示 ON / OFF">
                    <input type="checkbox" data-sec-enabled="${idx}" ${enabled ? 'checked' : ''}>
                  </label>
                  <button type="button" class="btn btn-sm btn-icon btn-subtle" data-sec-jump="${escapeHtml(sec.id)}" title="プレビューでこのセクションへ移動">${ICON_FOCUS}</button>
                  <button type="button" class="btn btn-sm btn-icon btn-subtle" data-sec-move="${idx}" data-dir="-1" title="上へ" ${idx === 0 ? 'disabled' : ''}>${ICON_UP}</button>
                  <button type="button" class="btn btn-sm btn-icon btn-subtle" data-sec-move="${idx}" data-dir="1" title="下へ" ${idx === sections.length - 1 ? 'disabled' : ''}>${ICON_DOWN}</button>
                  <button type="button" class="btn btn-sm btn-icon btn-danger" data-sec-del="${idx}" title="削除">${ICON_DEL}</button>
                </div>
              </div>

              <div class="item-body">
                <div class="field-grid">
                  <div class="field">
                    <label class="field-label">セクション ID</label>
                    <input class="input input-mono" data-sec-idx="${idx}" data-sec-field="id" value="${escapeHtml(sec.id)}">
                  </div>
                  <div class="field">
                    <label class="field-label">配置位置 (PLACEMENT)</label>
                    <select class="select" data-sec-idx="${idx}" data-sec-field="placement">
                      <option value="main" ${placement === 'main' ? 'selected' : ''}>MAIN (メインビジュアル群)</option>
                      <option value="before-quote" ${placement === 'before-quote' ? 'selected' : ''}>BEFORE-QUOTE (見積フォーム直前)</option>
                    </select>
                  </div>
                  <div class="field">
                    <label class="field-label">上部ラベル (EYEBROW)</label>
                    <input class="input input-mono" data-sec-idx="${idx}" data-sec-field="eyebrow" value="${escapeHtml(sec.eyebrow)}">
                  </div>
                  <div class="field">
                    <label class="field-label">テキスト配置 (ALIGN)</label>
                    <select class="select" data-sec-idx="${idx}" data-sec-field="align">
                      <option value="left" ${align === 'left' ? 'selected' : ''}>LEFT (左下標準)</option>
                      <option value="right" ${align === 'right' ? 'selected' : ''}>RIGHT (右下)</option>
                    </select>
                  </div>
                  <div class="field field-full">
                    <label class="field-label">大見出し (HEADING)</label>
                    <input class="input" data-sec-idx="${idx}" data-sec-field="heading" value="${escapeHtml(sec.heading)}">
                  </div>
                  <div class="field field-full">
                    <label class="field-label">説明文 (BODY)</label>
                    <textarea class="textarea textarea-sm" data-sec-idx="${idx}" data-sec-field="body">${escapeHtml(sec.body)}</textarea>
                  </div>
                  <div class="field">
                    <label class="field-label">CTA ボタン文字</label>
                    <input class="input input-mono" data-sec-idx="${idx}" data-sec-field="ctaLabel" value="${escapeHtml(sec.ctaLabel)}">
                  </div>
                  <div class="field">
                    <label class="field-label">CTA リンク先</label>
                    <input class="input input-mono" data-sec-idx="${idx}" data-sec-field="ctaHref" value="${escapeHtml(sec.ctaHref)}">
                  </div>
                  <div class="field field-full">
                    <label class="field-label">
                      <span>暗部オーバーレイ濃度 (OVERLAY OPACITY)</span>
                      <span class="field-hint">推奨 0.65〜0.85</span>
                    </label>
                    <div class="range-row">
                      <input type="range" class="range-input" min="0" max="0.95" step="0.05" data-sec-opacity="${idx}" value="${opacity}">
                      <span class="range-val" data-sec-opacity-val="${idx}">${Math.round(opacity * 100)}%</span>
                    </div>
                  </div>
                  <div class="field field-full">
                    <label class="field-label">背景画像パス / ギャラリー選択</label>
                    <div class="asset-picker">
                      <input class="input input-mono" data-sec-idx="${idx}" data-sec-field="image" value="${escapeHtml(sec.image)}" placeholder="assets/hero-instrument.jpg">
                      <div class="asset-grid">${assetThumbs}</div>
                      <div class="dropzone" data-sec-dropzone="${idx}">
                        <p class="dropzone-title">画像をドラッグ＆ドロップ またはクリックしてアップロード</p>
                        <p class="dropzone-sub">${state.localServer ? '保存先: assets/uploads/（JPG / PNG / WebP / SVG）' : 'スタンドアロンモード: プレビューのみ即時反映'}</p>
                        <input type="file" accept="image/*" class="sr-only" data-sec-file-input="${idx}">
                      </div>
                    </div>
                  </div>
                  <div class="field field-full">
                    <label class="field-label">画像代替テキスト (ALT)</label>
                    <input class="input" data-sec-idx="${idx}" data-sec-field="imageAlt" value="${escapeHtml(sec.imageAlt)}">
                  </div>
                </div>
              </div>
            </article>`;
        })
        .join('')}
    `;

    root.querySelector('#btn-add-section').addEventListener('click', () => {
      pushUndoSnapshot();
      const num = state.content.sections.length + 1;
      const newIdx = state.content.sections.length;
      state.content.sections.push({
        id: `section-${num}`,
        key: `custom-${num}`,
        placement: 'main',
        enabled: true,
        eyebrow: `SECTION 0${num}`,
        heading: 'NEW SECTION HEADING',
        body: '定量仕様や技術的特徴を記述してください。',
        ctaLabel: 'VIEW SPECIFICATIONS',
        ctaHref: '#specs',
        image: state.assets[0]?.path || 'assets/hero-instrument.jpg',
        imageAlt: 'StatBoard Edu ビジュアル',
        overlayOpacity: 0.75,
        align: 'left'
      });
      state.collapsedSections.delete(newIdx);
      renderActiveTab();
      schedulePreviewUpdate();
      updateToolbarIndicators();
    });

    root.querySelectorAll('[data-sec-toggle-collapse]').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.secToggleCollapse);
        if (state.collapsedSections.has(idx)) {
          state.collapsedSections.delete(idx);
          scrollPreviewTo(state.content.sections[idx]?.id);
        } else {
          state.collapsedSections.add(idx);
        }
        renderActiveTab();
      });
    });

    root.querySelectorAll('[data-sec-enabled]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const idx = Number(chk.dataset.secEnabled);
        pushUndoSnapshot();
        state.content.sections[idx].enabled = chk.checked;
        renderActiveTab();
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-sec-jump]').forEach((btn) => {
      btn.addEventListener('click', () => scrollPreviewTo(btn.dataset.secJump));
    });

    root.querySelectorAll('[data-sec-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.secMove);
        const dir = Number(btn.dataset.dir);
        const target = idx + dir;
        if (target < 0 || target >= state.content.sections.length) return;
        const wasCollapsedA = state.collapsedSections.has(idx);
        const wasCollapsedB = state.collapsedSections.has(target);
        if (wasCollapsedA) state.collapsedSections.add(target);
        else state.collapsedSections.delete(target);
        if (wasCollapsedB) state.collapsedSections.add(idx);
        else state.collapsedSections.delete(idx);
        moveArrayItem(state.content.sections, idx, dir);
      });
    });

    root.querySelectorAll('[data-sec-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.secDel);
        if (state.content.sections.length <= 1) {
          showToast('GUARD', '最低 1 つのセクションが必要です。');
          return;
        }
        pushUndoSnapshot();
        state.content.sections.splice(idx, 1);
        state.collapsedSections.clear();
        renderActiveTab();
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-sec-idx]').forEach((el) => {
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        const idx = Number(el.dataset.secIdx);
        const field = el.dataset.secField;
        pushUndoSnapshot(`sec.${idx}.${field}`);
        state.content.sections[idx][field] = el.value;
        if (field === 'heading') {
          const summary = root.querySelector(`[data-sec-card="${idx}"] .item-summary`);
          if (summary) summary.textContent = el.value || state.content.sections[idx].id || 'UNTITLED';
        }
        if (field === 'placement') {
          const tag = root.querySelector(`[data-sec-card="${idx}"] .item-tag`);
          if (tag) tag.textContent = el.value;
        }
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-sec-opacity]').forEach((rng) => {
      rng.addEventListener('input', () => {
        const idx = Number(rng.dataset.secOpacity);
        const val = Number(rng.value);
        pushUndoSnapshot(`sec.${idx}.overlayOpacity`);
        state.content.sections[idx].overlayOpacity = val;
        const readout = root.querySelector(`[data-sec-opacity-val="${idx}"]`);
        if (readout) readout.textContent = `${Math.round(val * 100)}%`;
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-sec-pick-img]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.secPickImg);
        pushUndoSnapshot();
        state.content.sections[idx].image = btn.dataset.imgPath;
        renderActiveTab();
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-sec-dropzone]').forEach((zone) => {
      const idx = Number(zone.dataset.secDropzone);
      const fileInput = zone.querySelector(`[data-sec-file-input="${idx}"]`);

      zone.addEventListener('click', (e) => {
        if (e.target !== fileInput) fileInput.click();
      });
      fileInput.addEventListener('change', () => {
        if (fileInput.files && fileInput.files[0]) {
          uploadImageForSection(idx, fileInput.files[0]);
          fileInput.value = '';
        }
      });
      zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.classList.add('is-dragover');
      });
      zone.addEventListener('dragleave', () => {
        zone.classList.remove('is-dragover');
      });
      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('is-dragover');
        if (e.dataTransfer?.files?.[0]) {
          uploadImageForSection(idx, e.dataTransfer.files[0]);
        }
      });
    });
  }

  /* ---------- TAB 3: SPECS ---------- */
  function renderSpecsTab(root) {
    const { specs } = state.content;

    root.innerHTML = `
      <div class="panel-header">
        <div>
          <p class="panel-eyebrow">03 / 2-COLUMN DATA TABLE</p>
          <h2 class="panel-title">スペック表編集 (${specs.rows.length} 行)</h2>
        </div>
        <button type="button" class="btn btn-sm" id="btn-add-spec-row">+ 行を追加</button>
      </div>

      <div class="group-block">
        <div class="group-head">
          <h3 class="group-title">スペックセクション見出し</h3>
        </div>
        <div class="group-body">
          <div class="field-grid">
            <div class="field">
              <label class="field-label">ラベル (EYEBROW)</label>
              <input class="input input-mono" data-bind="specs.eyebrow" value="${escapeHtml(specs.eyebrow)}">
            </div>
            <div class="field">
              <label class="field-label">見出し (HEADING)</label>
              <input class="input" data-bind="specs.heading" value="${escapeHtml(specs.heading)}">
            </div>
            <div class="field field-full">
              <label class="field-label">リード文 (LEAD)</label>
              <textarea class="textarea textarea-sm" data-bind="specs.lead">${escapeHtml(specs.lead)}</textarea>
            </div>
          </div>
        </div>
      </div>

      ${specs.rows
        .map(
          (row, idx) => `
        <div class="item-card">
          <div class="item-head">
            <div class="item-head-left" style="cursor:default;">
              <span class="item-index">#${String(idx + 1).padStart(2, '0')}</span>
              <span class="item-summary">${escapeHtml(row.label || '項目未設定')}</span>
            </div>
            <div class="item-actions">
              <button type="button" class="btn btn-sm btn-icon btn-subtle" data-spec-move="${idx}" data-dir="-1" title="上へ" ${idx === 0 ? 'disabled' : ''}>${ICON_UP}</button>
              <button type="button" class="btn btn-sm btn-icon btn-subtle" data-spec-move="${idx}" data-dir="1" title="下へ" ${idx === specs.rows.length - 1 ? 'disabled' : ''}>${ICON_DOWN}</button>
              <button type="button" class="btn btn-sm btn-icon btn-danger" data-spec-del="${idx}" title="削除">${ICON_DEL}</button>
            </div>
          </div>
          <div class="item-body">
            <div class="field">
              <label class="field-label">項目名 (LABEL)</label>
              <input class="input" data-spec-idx="${idx}" data-spec-field="label" value="${escapeHtml(row.label)}">
            </div>
            <div class="field">
              <label class="field-label">仕様値 (VALUE)</label>
              <input class="input input-mono" data-spec-idx="${idx}" data-spec-field="value" value="${escapeHtml(row.value)}">
            </div>
            <div class="field">
              <label class="field-label">備考 (NOTE)</label>
              <textarea class="textarea textarea-sm" data-spec-idx="${idx}" data-spec-field="note">${escapeHtml(row.note)}</textarea>
            </div>
          </div>
        </div>`
        )
        .join('')}
    `;

    bindSimpleFields(root);

    root.querySelector('#btn-add-spec-row').addEventListener('click', () => {
      pushUndoSnapshot();
      state.content.specs.rows.push({
        label: '新規仕様項目',
        value: '仕様値を入力',
        note: ''
      });
      renderActiveTab();
      schedulePreviewUpdate();
      updateToolbarIndicators();
    });

    root.querySelectorAll('[data-spec-idx]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.dataset.specIdx);
        const field = el.dataset.specField;
        pushUndoSnapshot(`specs.${idx}.${field}`);
        state.content.specs.rows[idx][field] = el.value;
        if (field === 'label') {
          const card = el.closest('.item-card');
          const sum = card?.querySelector('.item-summary');
          if (sum) sum.textContent = el.value || '項目未設定';
        }
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-spec-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        moveArrayItem(state.content.specs.rows, Number(btn.dataset.specMove), Number(btn.dataset.dir));
      });
    });

    root.querySelectorAll('[data-spec-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pushUndoSnapshot();
        state.content.specs.rows.splice(Number(btn.dataset.specDel), 1);
        renderActiveTab();
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });
  }

  /* ---------- TAB 4: LINEUP & PRICING ---------- */
  function renderLineupTab(root) {
    const { lineup, quoteConfig } = state.content;
    const taxRate = Number.isFinite(Number(quoteConfig.taxRate)) ? Number(quoteConfig.taxRate) : 0.1;
    const taxPct = Math.round(taxRate * 100);

    root.innerHTML = `
      <div class="panel-header">
        <div>
          <p class="panel-eyebrow">04 / MODELS, SKU &amp; TAX-INCLUDED PRICING</p>
          <h2 class="panel-title">ラインナップ＆価格 (${lineup.items.length} SKU)</h2>
        </div>
        <button type="button" class="btn btn-sm" id="btn-add-sku">+ SKU 追加</button>
      </div>

      <div class="group-block">
        <div class="group-head">
          <h3 class="group-title">セクション見出し・自動税計算</h3>
          <label class="toggle-wrap">
            <input type="checkbox" id="chk-auto-tax" ${state.autoCalcTax ? 'checked' : ''}>
            <span>税込(${taxPct}%)自動連動</span>
          </label>
        </div>
        <div class="group-body">
          <div class="field-grid">
            <div class="field">
              <label class="field-label">ラベル (EYEBROW)</label>
              <input class="input input-mono" data-bind="lineup.eyebrow" value="${escapeHtml(lineup.eyebrow)}">
            </div>
            <div class="field">
              <label class="field-label">見出し (HEADING)</label>
              <input class="input" data-bind="lineup.heading" value="${escapeHtml(lineup.heading)}">
            </div>
            <div class="field field-full">
              <label class="field-label">リード文 (LEAD)</label>
              <textarea class="textarea textarea-sm" data-bind="lineup.lead">${escapeHtml(lineup.lead)}</textarea>
            </div>
          </div>
        </div>
      </div>

      ${lineup.items
        .map((item, idx) => {
          const excl = Number(item.priceExclTax) || 0;
          const incl = Number(item.priceInclTax) || 0;
          const autoIncl = Math.floor(excl * (1 + taxRate));

          return `
            <div class="item-card" data-sku-card="${idx}">
              <div class="item-head">
                <div class="item-head-left" style="cursor:default;">
                  <span class="item-index">#${String(idx + 1).padStart(2, '0')}</span>
                  <span class="item-summary">${escapeHtml(item.name || item.sku || 'NEW SKU')}</span>
                  <span class="item-tag">${escapeHtml(item.sku)}</span>
                </div>
                <div class="item-actions">
                  <button type="button" class="btn btn-sm btn-icon btn-subtle" data-sku-move="${idx}" data-dir="-1" title="上へ" ${idx === 0 ? 'disabled' : ''}>${ICON_UP}</button>
                  <button type="button" class="btn btn-sm btn-icon btn-subtle" data-sku-move="${idx}" data-dir="1" title="下へ" ${idx === lineup.items.length - 1 ? 'disabled' : ''}>${ICON_DOWN}</button>
                  <button type="button" class="btn btn-sm btn-icon btn-danger" data-sku-del="${idx}" title="削除">${ICON_DEL}</button>
                </div>
              </div>
              <div class="item-body">
                <div class="field-grid">
                  <div class="field">
                    <label class="field-label">型番 (SKU)</label>
                    <input class="input input-mono" data-sku-idx="${idx}" data-sku-field="sku" value="${escapeHtml(item.sku)}">
                  </div>
                  <div class="field">
                    <label class="field-label">名称 (NAME)</label>
                    <input class="input" data-sku-idx="${idx}" data-sku-field="name" value="${escapeHtml(item.name)}">
                  </div>
                  <div class="field">
                    <label class="field-label">税抜価格 (JPY)</label>
                    <input type="number" min="0" step="100" class="input input-mono" data-sku-num="${idx}" data-sku-field="priceExclTax" value="${excl}">
                  </div>
                  <div class="field">
                    <label class="field-label">税込価格 (JPY / ${taxPct}%)</label>
                    <input type="number" min="0" step="10" class="input input-mono" data-sku-num="${idx}" data-sku-field="priceInclTax" value="${incl}">
                  </div>
                  <div class="field field-full">
                    <div class="price-calc-bar">
                      <span data-sku-calc-readout="${idx}">税抜 ¥${formatYen(excl)} → 税込(${taxPct}%) ¥${formatYen(autoIncl)}</span>
                      <button type="button" class="btn btn-sm btn-subtle" data-sku-apply-tax="${idx}">税込を自動反映</button>
                    </div>
                  </div>
                  <div class="field">
                    <label class="field-label">単位 (UNIT)</label>
                    <input class="input" data-sku-idx="${idx}" data-sku-field="unit" value="${escapeHtml(item.unit)}">
                  </div>
                  <div class="field">
                    <label class="field-label">推奨モデル指定</label>
                    <label class="toggle-wrap" style="padding-top:6px;">
                      <input type="checkbox" data-sku-rec="${idx}" ${item.recommended ? 'checked' : ''}>
                      <span>${item.recommended ? 'RECOMMENDED ON' : 'STANDARD'}</span>
                    </label>
                  </div>
                  <div class="field field-full">
                    <label class="field-label">納期 (LEAD TIME)</label>
                    <input class="input" data-sku-idx="${idx}" data-sku-field="leadTime" value="${escapeHtml(item.leadTime)}">
                  </div>
                  <div class="field field-full">
                    <label class="field-label">販路・会計注記 (CHANNEL NOTE)</label>
                    <input class="input" data-sku-idx="${idx}" data-sku-field="channelNote" value="${escapeHtml(item.channelNote)}">
                  </div>
                  <div class="field field-full">
                    <label class="field-label">構成説明 (DESCRIPTION)</label>
                    <textarea class="textarea textarea-sm" data-sku-idx="${idx}" data-sku-field="description">${escapeHtml(item.description)}</textarea>
                  </div>
                </div>
              </div>
            </div>`;
        })
        .join('')}
    `;

    bindSimpleFields(root);

    root.querySelector('#chk-auto-tax').addEventListener('change', (e) => {
      state.autoCalcTax = e.target.checked;
    });

    root.querySelector('#btn-add-sku').addEventListener('click', () => {
      pushUndoSnapshot();
      const idx = state.content.lineup.items.length + 1;
      state.content.lineup.items.push({
        sku: `SB-EDU-20-OPT${idx}`,
        name: `StatBoard Edu Option ${idx}`,
        priceExclTax: 10000,
        priceInclTax: Math.floor(10000 * (1 + taxRate)),
        unit: '式',
        leadTime: '受注後 5–10 営業日',
        channelNote: '',
        description: '構成内容を入力してください。',
        recommended: false
      });
      renderActiveTab();
      schedulePreviewUpdate();
      updateToolbarIndicators();
    });

    root.querySelectorAll('[data-sku-idx]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.dataset.skuIdx);
        const field = el.dataset.skuField;
        pushUndoSnapshot(`lineup.${idx}.${field}`);
        state.content.lineup.items[idx][field] = el.value;
        if (field === 'name' || field === 'sku') {
          const card = root.querySelector(`[data-sku-card="${idx}"]`);
          if (field === 'name') {
            const sum = card?.querySelector('.item-summary');
            if (sum) sum.textContent = el.value || state.content.lineup.items[idx].sku;
          }
          if (field === 'sku') {
            const tag = card?.querySelector('.item-tag');
            if (tag) tag.textContent = el.value;
          }
        }
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-sku-num]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.dataset.skuNum);
        const field = el.dataset.skuField;
        const val = Math.max(0, Math.floor(Number(el.value) || 0));
        pushUndoSnapshot(`lineup.${idx}.${field}`);
        state.content.lineup.items[idx][field] = val;

        if (field === 'priceExclTax') {
          const calcIncl = Math.floor(val * (1 + taxRate));
          const readout = root.querySelector(`[data-sku-calc-readout="${idx}"]`);
          if (readout) {
            readout.textContent = `税抜 ¥${formatYen(val)} → 税込(${taxPct}%) ¥${formatYen(calcIncl)}`;
          }
          if (state.autoCalcTax) {
            state.content.lineup.items[idx].priceInclTax = calcIncl;
            const inclInput = root.querySelector(
              `[data-sku-num="${idx}"][data-sku-field="priceInclTax"]`
            );
            if (inclInput) inclInput.value = String(calcIncl);
          }
        }
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-sku-apply-tax]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.skuApplyTax);
        const excl = Number(state.content.lineup.items[idx].priceExclTax) || 0;
        const calcIncl = Math.floor(excl * (1 + taxRate));
        pushUndoSnapshot();
        state.content.lineup.items[idx].priceInclTax = calcIncl;
        renderActiveTab();
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-sku-rec]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const idx = Number(chk.dataset.skuRec);
        pushUndoSnapshot();
        state.content.lineup.items[idx].recommended = chk.checked;
        renderActiveTab();
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-sku-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        moveArrayItem(state.content.lineup.items, Number(btn.dataset.skuMove), Number(btn.dataset.dir));
      });
    });

    root.querySelectorAll('[data-sku-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.content.lineup.items.length <= 1) {
          showToast('GUARD', '最低 1 つの SKU が必要です。');
          return;
        }
        pushUndoSnapshot();
        state.content.lineup.items.splice(Number(btn.dataset.skuDel), 1);
        renderActiveTab();
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });
  }

  /* ---------- TAB 5: QUOTE & GAS ---------- */
  function renderQuoteTab(root) {
    const qc = state.content.quoteConfig;
    const { issuer, shippingRules, options, notes } = qc;

    root.innerHTML = `
      <div class="panel-header">
        <div>
          <p class="panel-eyebrow">05 / QUOTATION ENGINE &amp; GAS WEB APP</p>
          <h2 class="panel-title">見積書・GAS 設定</h2>
        </div>
      </div>

      <div class="group-block">
        <div class="group-head">
          <h3 class="group-title">GAS 自動メール送付エンドポイント</h3>
          <button type="button" class="btn btn-sm" id="btn-test-gas">接続テスト (GET)</button>
        </div>
        <div class="group-body">
          <div class="field">
            <label class="field-label">
              <span>GAS WEB APP URL</span>
              <span class="field-hint">空欄時＝ブラウザ即時 PDF 発行モード</span>
            </label>
            <input class="input input-mono" data-bind="quoteConfig.gasEndpoint" value="${escapeHtml(qc.gasEndpoint)}" placeholder="https://script.google.com/macros/s/.../exec">
          </div>
          ${
            state.gasTestResult
              ? `<div class="diag-box ${state.gasTestResult.ok ? 'is-ok' : ''}">${escapeHtml(state.gasTestResult.text)}</div>`
              : `<div class="diag-box">GAS Web アプリをデプロイ後、URL を貼り付けて「接続テスト (GET)」でヘルスチェックを確認できます。手順は gas/SETUP_GUIDE.md を参照してください。</div>`
          }
        </div>
      </div>

      <div class="group-block">
        <div class="group-head">
          <h3 class="group-title">発行元事業者情報 (ISSUER)</h3>
          <span class="group-meta">A4 QUOTE HEADER</span>
        </div>
        <div class="group-body">
          <div class="field-grid">
            <div class="field field-full">
              <label class="field-label">発行元事業者名</label>
              <input class="input" data-bind="quoteConfig.issuer.companyName" value="${escapeHtml(issuer.companyName)}">
            </div>
            <div class="field">
              <label class="field-label">代表者名</label>
              <input class="input" data-bind="quoteConfig.issuer.representative" value="${escapeHtml(issuer.representative)}">
            </div>
            <div class="field">
              <label class="field-label">角印テキスト</label>
              <input class="input input-mono" data-bind="quoteConfig.issuer.stampText" value="${escapeHtml(issuer.stampText)}">
            </div>
            <div class="field">
              <label class="field-label">郵便番号</label>
              <input class="input input-mono" data-bind="quoteConfig.issuer.postalCode" value="${escapeHtml(issuer.postalCode)}">
            </div>
            <div class="field">
              <label class="field-label">電話番号</label>
              <input class="input input-mono" data-bind="quoteConfig.issuer.phone" value="${escapeHtml(issuer.phone)}">
            </div>
            <div class="field field-full">
              <label class="field-label">所在地</label>
              <input class="input" data-bind="quoteConfig.issuer.address" value="${escapeHtml(issuer.address)}">
            </div>
            <div class="field field-full">
              <label class="field-label">メールアドレス</label>
              <input class="input input-mono" data-bind="quoteConfig.issuer.email" value="${escapeHtml(issuer.email)}">
            </div>
            <div class="field field-full">
              <label class="field-label">インボイス登録番号</label>
              <input class="input input-mono" data-bind="quoteConfig.issuer.invoiceNumber" value="${escapeHtml(issuer.invoiceNumber)}">
            </div>
            <div class="field field-full">
              <label class="field-label">振込先口座・支払条件</label>
              <input class="input" data-bind="quoteConfig.issuer.bankInfo" value="${escapeHtml(issuer.bankInfo)}">
            </div>
          </div>
        </div>
      </div>

      <div class="group-block">
        <div class="group-head">
          <h3 class="group-title">税率・有効期限・送料条件・見出し</h3>
        </div>
        <div class="group-body">
          <div class="field-grid">
            <div class="field">
              <label class="field-label">消費税率 (0.1 = 10%)</label>
              <input type="number" step="0.01" min="0" max="1" class="input input-mono" data-bind-num="quoteConfig.taxRate" value="${qc.taxRate}">
            </div>
            <div class="field">
              <label class="field-label">見積有効日数 (日)</label>
              <input type="number" step="1" min="1" class="input input-mono" data-bind-num="quoteConfig.validDays" value="${qc.validDays}">
            </div>
            <div class="field">
              <label class="field-label">標準送料 税抜 (JPY)</label>
              <input type="number" step="50" min="0" class="input input-mono" data-bind-num="quoteConfig.shippingRules.defaultFeeExclTax" value="${shippingRules.defaultFeeExclTax}">
            </div>
            <div class="field">
              <label class="field-label">送料無料閾値 税抜 (JPY)</label>
              <input type="number" step="1000" min="0" class="input input-mono" data-bind-num="quoteConfig.shippingRules.freeThresholdExclTax" value="${shippingRules.freeThresholdExclTax}">
            </div>
            <div class="field field-full">
              <label class="field-label">送料表記ラベル</label>
              <input class="input" data-bind="quoteConfig.shippingRules.label" value="${escapeHtml(shippingRules.label)}">
            </div>
            <div class="field field-full">
              <label class="field-label">見積書件名デフォルト</label>
              <input class="input" data-bind="quoteConfig.subjectDefault" value="${escapeHtml(qc.subjectDefault)}">
            </div>
            <div class="field">
              <label class="field-label">セクションラベル</label>
              <input class="input input-mono" data-bind="quoteConfig.eyebrow" value="${escapeHtml(qc.eyebrow)}">
            </div>
            <div class="field">
              <label class="field-label">セクション見出し</label>
              <input class="input" data-bind="quoteConfig.heading" value="${escapeHtml(qc.heading)}">
            </div>
            <div class="field field-full">
              <label class="field-label">セクションリード文</label>
              <textarea class="textarea textarea-sm" data-bind="quoteConfig.lead">${escapeHtml(qc.lead)}</textarea>
            </div>
          </div>
        </div>
      </div>

      <div class="group-block">
        <div class="group-head">
          <h3 class="group-title">見積オプション項目 (${options.length})</h3>
          <button type="button" class="btn btn-sm" id="btn-add-qopt">+ オプション追加</button>
        </div>
        <div class="group-body">
          ${options
            .map(
              (opt, idx) => `
            <div class="item-card">
              <div class="item-head">
                <span class="item-summary">${escapeHtml(opt.label || opt.id)}</span>
                <div class="item-actions">
                  <button type="button" class="btn btn-sm btn-icon btn-subtle" data-qopt-move="${idx}" data-dir="-1" title="上へ" ${idx === 0 ? 'disabled' : ''}>${ICON_UP}</button>
                  <button type="button" class="btn btn-sm btn-icon btn-subtle" data-qopt-move="${idx}" data-dir="1" title="下へ" ${idx === options.length - 1 ? 'disabled' : ''}>${ICON_DOWN}</button>
                  <button type="button" class="btn btn-sm btn-icon btn-danger" data-qopt-del="${idx}" title="削除">${ICON_DEL}</button>
                </div>
              </div>
              <div class="item-body">
                <div class="field-grid">
                  <div class="field field-full">
                    <label class="field-label">オプション表記</label>
                    <input class="input" data-qopt-idx="${idx}" data-qopt-field="label" value="${escapeHtml(opt.label)}">
                  </div>
                  <div class="field">
                    <label class="field-label">追加金額 税抜 (JPY)</label>
                    <input type="number" min="0" step="100" class="input input-mono" data-qopt-num="${idx}" data-qopt-field="priceExclTax" value="${Number(opt.priceExclTax) || 0}">
                  </div>
                  <div class="field">
                    <label class="field-label">注記 (NOTE)</label>
                    <input class="input" data-qopt-idx="${idx}" data-qopt-field="note" value="${escapeHtml(opt.note)}">
                  </div>
                </div>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="group-block">
        <div class="group-head">
          <h3 class="group-title">見積書 備考リスト (${notes.length})</h3>
          <button type="button" class="btn btn-sm" id="btn-add-qnote">+ 備考追加</button>
        </div>
        <div class="group-body">
          ${notes
            .map(
              (note, idx) => `
            <div class="inline-row" style="align-items:flex-start;">
              <textarea class="textarea textarea-sm" style="flex:1;" data-qnote-idx="${idx}">${escapeHtml(note)}</textarea>
              <button type="button" class="btn btn-sm btn-icon btn-subtle" data-qnote-move="${idx}" data-dir="-1" title="上へ" ${idx === 0 ? 'disabled' : ''}>${ICON_UP}</button>
              <button type="button" class="btn btn-sm btn-icon btn-subtle" data-qnote-move="${idx}" data-dir="1" title="下へ" ${idx === notes.length - 1 ? 'disabled' : ''}>${ICON_DOWN}</button>
              <button type="button" class="btn btn-sm btn-icon btn-danger" data-qnote-del="${idx}" title="削除">${ICON_DEL}</button>
            </div>`
            )
            .join('')}
        </div>
      </div>
    `;

    bindSimpleFields(root);

    root.querySelector('#btn-test-gas').addEventListener('click', testGasEndpoint);

    root.querySelector('#btn-add-qopt').addEventListener('click', () => {
      pushUndoSnapshot();
      state.content.quoteConfig.options.push({
        id: `opt-${Date.now().toString(36)}`,
        label: '新規オプション項目',
        priceExclTax: 0,
        note: ''
      });
      renderActiveTab();
      schedulePreviewUpdate();
      updateToolbarIndicators();
    });

    root.querySelectorAll('[data-qopt-idx]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.dataset.qoptIdx);
        const field = el.dataset.qoptField;
        pushUndoSnapshot(`qopt.${idx}.${field}`);
        state.content.quoteConfig.options[idx][field] = el.value;
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-qopt-num]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.dataset.qoptNum);
        const field = el.dataset.qoptField;
        pushUndoSnapshot(`qopt.${idx}.${field}`);
        state.content.quoteConfig.options[idx][field] = Math.max(0, Number(el.value) || 0);
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-qopt-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        moveArrayItem(state.content.quoteConfig.options, Number(btn.dataset.qoptMove), Number(btn.dataset.dir));
      });
    });

    root.querySelectorAll('[data-qopt-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pushUndoSnapshot();
        state.content.quoteConfig.options.splice(Number(btn.dataset.qoptDel), 1);
        renderActiveTab();
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelector('#btn-add-qnote').addEventListener('click', () => {
      pushUndoSnapshot();
      state.content.quoteConfig.notes.push('新規備考項目を入力してください。');
      renderActiveTab();
      schedulePreviewUpdate();
      updateToolbarIndicators();
    });

    root.querySelectorAll('[data-qnote-idx]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.dataset.qnoteIdx);
        pushUndoSnapshot(`qnote.${idx}`);
        state.content.quoteConfig.notes[idx] = el.value;
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-qnote-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        moveArrayItem(state.content.quoteConfig.notes, Number(btn.dataset.qnoteMove), Number(btn.dataset.dir));
      });
    });

    root.querySelectorAll('[data-qnote-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pushUndoSnapshot();
        state.content.quoteConfig.notes.splice(Number(btn.dataset.qnoteDel), 1);
        renderActiveTab();
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });
  }

  /* ---------- TAB 6: LEGAL & DOCS ---------- */
  function renderLegalTab(root) {
    const dl = state.content.docsAndLegal;
    const groups = [
      { key: 'safetyGuide', label: '安全使用ガイド (SAFETY MANUAL)' },
      { key: 'originAndCompliance', label: '原産国・法令適合表示 (ORIGIN & COMPLIANCE)' },
      { key: 'commercialLaw', label: '特定商取引法に基づく表記 (COMMERCIAL LAW)' },
      { key: 'ossLicenses', label: 'OSS ライセンス表記 (OPEN SOURCE LICENSES)' }
    ];

    root.innerHTML = `
      <div class="panel-header">
        <div>
          <p class="panel-eyebrow">06 / SAFETY MANUAL, ORIGIN, TOKUSHOHO &amp; OSS</p>
          <h2 class="panel-title">安全ガイド・特商法・OSS</h2>
        </div>
      </div>

      <div class="group-block">
        <div class="group-head">
          <h3 class="group-title">セクション全体見出し</h3>
        </div>
        <div class="group-body">
          <div class="field-grid">
            <div class="field">
              <label class="field-label">ラベル (EYEBROW)</label>
              <input class="input input-mono" data-bind="docsAndLegal.eyebrow" value="${escapeHtml(dl.eyebrow)}">
            </div>
            <div class="field">
              <label class="field-label">見出し (HEADING)</label>
              <input class="input" data-bind="docsAndLegal.heading" value="${escapeHtml(dl.heading)}">
            </div>
            <div class="field field-full">
              <label class="field-label">リード文 (LEAD)</label>
              <textarea class="textarea textarea-sm" data-bind="docsAndLegal.lead">${escapeHtml(dl.lead)}</textarea>
            </div>
          </div>
        </div>
      </div>

      ${groups
        .map((g) => {
          const sectionObj = dl[g.key] || { title: '', rows: [] };
          const rows = Array.isArray(sectionObj.rows) ? sectionObj.rows : [];
          return `
            <div class="group-block">
              <div class="group-head">
                <h3 class="group-title">${escapeHtml(g.label)} (${rows.length})</h3>
                <button type="button" class="btn btn-sm" data-legal-add="${g.key}">+ 行追加</button>
              </div>
              <div class="group-body">
                <div class="field" style="margin-bottom: 12px;">
                  <label class="field-label">サブ見出し (TITLE)</label>
                  <input class="input input-mono" data-bind="docsAndLegal.${g.key}.title" value="${escapeHtml(sectionObj.title)}">
                </div>
                ${rows
                  .map(
                    (row, idx) => `
                  <div class="item-card">
                    <div class="item-head">
                      <span class="item-summary">${escapeHtml(row.label || '項目未設定')}</span>
                      <div class="item-actions">
                        <button type="button" class="btn btn-sm btn-icon btn-subtle" data-legal-move="${g.key}" data-idx="${idx}" data-dir="-1" title="上へ" ${idx === 0 ? 'disabled' : ''}>${ICON_UP}</button>
                        <button type="button" class="btn btn-sm btn-icon btn-subtle" data-legal-move="${g.key}" data-idx="${idx}" data-dir="1" title="下へ" ${idx === rows.length - 1 ? 'disabled' : ''}>${ICON_DOWN}</button>
                        <button type="button" class="btn btn-sm btn-icon btn-danger" data-legal-del="${g.key}" data-idx="${idx}" title="削除">${ICON_DEL}</button>
                      </div>
                    </div>
                    <div class="item-body">
                      <div class="field">
                        <label class="field-label">項目名 (LABEL)</label>
                        <input class="input" data-legal-group="${g.key}" data-legal-idx="${idx}" data-legal-field="label" value="${escapeHtml(row.label)}">
                      </div>
                      <div class="field">
                        <label class="field-label">内容 (VALUE)</label>
                        <textarea class="textarea textarea-sm" data-legal-group="${g.key}" data-legal-idx="${idx}" data-legal-field="value">${escapeHtml(row.value)}</textarea>
                      </div>
                    </div>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>`;
        })
        .join('')}
    `;

    bindSimpleFields(root);

    root.querySelectorAll('[data-legal-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.legalAdd;
        pushUndoSnapshot();
        state.content.docsAndLegal[key].rows.push({
          label: '新規項目',
          value: '内容を入力してください。'
        });
        renderActiveTab();
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-legal-group]').forEach((el) => {
      el.addEventListener('input', () => {
        const key = el.dataset.legalGroup;
        const idx = Number(el.dataset.legalIdx);
        const field = el.dataset.legalField;
        pushUndoSnapshot(`legal.${key}.${idx}.${field}`);
        state.content.docsAndLegal[key].rows[idx][field] = el.value;
        if (field === 'label') {
          const sum = el.closest('.item-card')?.querySelector('.item-summary');
          if (sum) sum.textContent = el.value || '項目未設定';
        }
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    root.querySelectorAll('[data-legal-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.legalMove;
        moveArrayItem(state.content.docsAndLegal[key].rows, Number(btn.dataset.idx), Number(btn.dataset.dir));
      });
    });

    root.querySelectorAll('[data-legal-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.legalDel;
        pushUndoSnapshot();
        state.content.docsAndLegal[key].rows.splice(Number(btn.dataset.idx), 1);
        renderActiveTab();
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });
  }

  /* ========================================================================
     Dot-path Property Binder
     ======================================================================== */

  function setByPath(obj, dotPath, value) {
    const parts = dotPath.split('.');
    let cursor = obj;
    for (let i = 0; i < parts.length - 1; i += 1) {
      if (!cursor[parts[i]] || typeof cursor[parts[i]] !== 'object') {
        cursor[parts[i]] = {};
      }
      cursor = cursor[parts[i]];
    }
    cursor[parts[parts.length - 1]] = value;
  }

  function bindSimpleFields(container) {
    container.querySelectorAll('[data-bind]').forEach((el) => {
      el.addEventListener('input', () => {
        const path = el.dataset.bind;
        pushUndoSnapshot(path);
        setByPath(state.content, path, el.value);
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });

    container.querySelectorAll('[data-bind-num]').forEach((el) => {
      el.addEventListener('input', () => {
        const path = el.dataset.bindNum;
        const num = Number(el.value);
        pushUndoSnapshot(path);
        setByPath(state.content, path, Number.isFinite(num) ? num : 0);
        schedulePreviewUpdate();
        updateToolbarIndicators();
      });
    });
  }

  /* ========================================================================
     Splitter Resize Logic
     ======================================================================== */

  function initSplitter() {
    let dragging = false;
    dom.splitter.addEventListener('mousedown', (e) => {
      e.preventDefault();
      dragging = true;
      dom.splitter.classList.add('is-dragging');
      dom.previewFrame.style.pointerEvents = 'none';
    });

    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const clamped = Math.max(360, Math.min(820, e.clientX));
      dom.editorPane.style.width = `${clamped}px`;
      updatePreviewScale();
    });

    window.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      dom.splitter.classList.remove('is-dragging');
      dom.previewFrame.style.pointerEvents = '';
      updatePreviewScale();
    });
  }

  /* ========================================================================
     Initialization & Event Wiring
     ======================================================================== */

  function init() {
    dom.badgeServerMode = document.getElementById('badge-server-mode');
    dom.badgeServerText = document.getElementById('badge-server-text');
    dom.badgeDirty = document.getElementById('badge-dirty');
    dom.badgeDirtyText = document.getElementById('badge-dirty-text');
    dom.btnUndo = document.getElementById('btn-undo');
    dom.btnRedo = document.getElementById('btn-redo');
    dom.btnValidate = document.getElementById('btn-validate');
    dom.btnReset = document.getElementById('btn-reset');
    dom.btnSaveLocal = document.getElementById('btn-save-local');
    dom.btnOpenJson = document.getElementById('btn-open-json');
    dom.btnOpenGithub = document.getElementById('btn-open-github');
    dom.editorPane = document.getElementById('editor-pane');
    dom.editorPanelRoot = document.getElementById('editor-panel-root');
    dom.splitter = document.getElementById('pane-splitter');
    dom.previewStage = document.getElementById('preview-stage');
    dom.previewFrameShell = document.getElementById('preview-frame-shell');
    dom.previewFrame = document.getElementById('preview-frame');
    dom.previewScaleLabel = document.getElementById('preview-scale-label');
    dom.btnFitMode = document.getElementById('btn-fit-mode');
    dom.btnSyncScroll = document.getElementById('btn-sync-scroll');
    dom.btnReloadPreview = document.getElementById('btn-reload-preview');
    dom.rawJsonTextarea = document.getElementById('raw-json-textarea');
    dom.inputImportJson = document.getElementById('input-import-json');
    dom.ghRepo = document.getElementById('gh-repo');
    dom.ghBranch = document.getElementById('gh-branch');
    dom.ghToken = document.getElementById('gh-token');
    dom.ghMessage = document.getElementById('gh-message');
    dom.ghStatusBox = document.getElementById('gh-status-box');
    dom.btnGhPublish = document.getElementById('btn-gh-publish');
    dom.validationBody = document.getElementById('validation-report-body');
    dom.toastStack = document.getElementById('toast-stack');

    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Topbar actions
    dom.btnUndo.addEventListener('click', applyUndo);
    dom.btnRedo.addEventListener('click', applyRedo);
    dom.btnValidate.addEventListener('click', () => openValidationReport());
    dom.btnReset.addEventListener('click', () => {
      if (!isDirty()) {
        showToast('RESET', '未保存の変更はありません。');
        return;
      }
      if (!window.confirm('未保存の変更をすべて破棄し、最後に保存・読込した状態へ戻しますか？')) return;
      pushUndoSnapshot();
      state.content = ensureSchemaDefaults(JSON.parse(state.savedSnapshot));
      renderActiveTab();
      schedulePreviewUpdate();
      updateToolbarIndicators();
      showToast('RESET', '最後に保存・読込した状態へ復元しました。');
    });

    dom.btnSaveLocal.addEventListener('click', saveLocal);
    dom.btnOpenJson.addEventListener('click', () => openModal('modal-json'));
    dom.btnOpenGithub.addEventListener('click', () => openModal('modal-github'));

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.remove('is-open');
      });
    });

    // JSON Modal actions
    document.getElementById('btn-export-json').addEventListener('click', handleExportJson);
    document.getElementById('btn-export-js').addEventListener('click', handleExportDefaultJs);
    document.getElementById('btn-import-json-trigger').addEventListener('click', () => {
      dom.inputImportJson.click();
    });
    dom.inputImportJson.addEventListener('change', () => {
      const file = dom.inputImportJson.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (handleImportJsonText(String(reader.result || ''), file.name)) {
          dom.rawJsonTextarea.value = JSON.stringify(state.content, null, 2);
        }
      };
      reader.readAsText(file, 'utf-8');
      dom.inputImportJson.value = '';
    });
    document.getElementById('btn-copy-raw-json').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(dom.rawJsonTextarea.value);
        showToast('COPY', 'JSON テキストをクリップボードへコピーしました。');
      } catch {
        dom.rawJsonTextarea.select();
        document.execCommand('copy');
        showToast('COPY', 'JSON テキストをコピーしました。');
      }
    });
    document.getElementById('btn-apply-raw-json').addEventListener('click', () => {
      if (handleImportJsonText(dom.rawJsonTextarea.value, 'RAW JSON')) {
        closeModal('modal-json');
      }
    });

    // GitHub Modal actions
    dom.ghToken.addEventListener('input', () => {
      state.githubToken = dom.ghToken.value.trim();
    });
    document.getElementById('btn-gh-clear-token').addEventListener('click', () => {
      state.githubToken = '';
      dom.ghToken.value = '';
      showToast('SECURITY', 'メモリ内の GitHub トークンを消去しました。');
    });
    dom.btnGhPublish.addEventListener('click', publishToGitHub);

    // Viewport controls
    document.querySelectorAll('.viewport-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.viewport = btn.dataset.viewport;
        document.querySelectorAll('.viewport-btn').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        updatePreviewScale();
      });
    });

    dom.btnFitMode.addEventListener('click', () => {
      state.fitMode = !state.fitMode;
      dom.btnFitMode.textContent = state.fitMode ? 'FIT' : '100%';
      updatePreviewScale();
    });

    dom.btnSyncScroll.addEventListener('click', () => {
      state.syncScroll = !state.syncScroll;
      dom.btnSyncScroll.textContent = state.syncScroll ? 'SYNC: ON' : 'SYNC: OFF';
    });

    dom.btnReloadPreview.addEventListener('click', () => {
      dom.previewFrame.src = `../index.html?preview=${Date.now()}`;
    });

    // Preview iframe load sync (immediate + post-init safety sync)
    dom.previewFrame.addEventListener('load', () => {
      pushPreviewNow();
      setTimeout(pushPreviewNow, 150);
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (state.localServer) saveLocal();
        else openModal('modal-json');
        return;
      }
      const inEditable =
        document.activeElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
      if (mod && !inEditable && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        applyUndo();
      } else if (mod && !inEditable && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) {
        e.preventDefault();
        applyRedo();
      } else if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.is-open').forEach((m) => m.classList.remove('is-open'));
      }
    });

    // Warn on tab close if unsaved changes exist
    window.addEventListener('beforeunload', (e) => {
      if (isDirty()) {
        e.preventDefault();
        e.returnValue = '';
      }
    });

    initSplitter();

    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(updatePreviewScale);
      ro.observe(dom.previewStage);
    }
    window.addEventListener('resize', updatePreviewScale);
    updatePreviewScale();

    loadInitialContent();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
