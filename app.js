(function () {
  'use strict';

  var currentContent = null;
  var chromeBound = false;
  var noticeDismissed = false;

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeHref(href) {
    if (!href || typeof href !== 'string') return '#';
    var trimmed = href.trim();
    if (
      trimmed.indexOf('#') === 0 ||
      trimmed.indexOf('/') === 0 ||
      trimmed.indexOf('./') === 0 ||
      trimmed.indexOf('https://') === 0 ||
      trimmed.indexOf('http://') === 0 ||
      trimmed.indexOf('mailto:') === 0
    ) {
      return trimmed;
    }
    return '#';
  }

  function sanitizeImageSrc(src) {
    if (!src || typeof src !== 'string') return '';
    var trimmed = src.trim();
    if (
      trimmed.indexOf('javascript:') === 0 ||
      trimmed.indexOf('vbscript:') === 0
    ) {
      return '';
    }
    return trimmed;
  }

  function formatYen(amount) {
    var num = Number(amount);
    if (!isFinite(num)) return '0';
    return Math.floor(num).toLocaleString('ja-JP');
  }

  function clampOverlay(val) {
    var n = Number(val);
    if (!isFinite(n)) return 0.78;
    if (n < 0) return 0;
    if (n > 0.95) return 0.95;
    return n;
  }

  /* Wrap unit/price/brand/spec tokens in nowrap spans (single-pass to prevent nested spans) */
  function formatCopyHtml(str) {
    var escaped = escapeHtml(str);
    return escaped.replace(
      /(StatBoard\s+(?:Edu|Lab|Pro)|SB-EDU-20(?:-[A-Z0-9]+)?|SB-OPT-[A-Z0-9]+|SPE\s*スターター|USB-C\s+to\s+C|USB\s+Type-C|USB-C|USB-A|50\/60\s?Hz|CE\s*\/\s*UKCA\s*\/\s*FCC|Chrome\s*\/\s*Edge|WE:赤|RE:青|CE:黒|非\s?PLC|非同梱|銀行振込|送料無料|1\s*人\s*1\s*台|3\s*電極|3\s*本付|4\s*層|76(?:\.0)?\s*×\s*50(?:\.0)?\s*mm|(?:税込|税抜)\s*\d[\d,]*(?:万)?\s?円(?:以上|未満)?|[±+\-−]?\d+(?:[.,–\-〜]\d+)*\s?(?:mV\/s|mV\/LSB|mVpp|µVrms|SPS|MHz|kHz|Hz|mV|mA|µA|nA|pA|kΩ|MΩ|Ω|mm|cm|µL|℃|V|営業日|年間|万円(?:以上|未満)?|モデル|ステップ|ポート|レンジ|方式|項目|円|台|名|人|年|秒|分|芯|枚|点|段|層|色|本|%))/g,
      '<span class="nw nowrap">$1</span>'
    );
  }

  function shouldShowOverseasNotice(regionPolicy) {
    if (noticeDismissed) return false;
    if (regionPolicy && regionPolicy.forceShowNoticeBanner === true) return true;

    try {
      var params = new URLSearchParams(window.location.search || '');
      if (params.get('region') === 'overseas') return true;
    } catch (e) {
      /* ignore */
    }

    var tz = '';
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch (e) {
      tz = '';
    }

    var lang = (navigator.language || navigator.userLanguage || '').toLowerCase();
    var isJpTz = tz === 'Asia/Tokyo';
    var isJpLang = lang === 'ja' || lang.indexOf('ja-') === 0;

    if (tz && !isJpTz) return true;
    if (lang && !isJpLang) return true;
    return false;
  }

  function syncRegionNoticeOffset() {
    var bar = document.getElementById('region-notice-bar');
    var header = document.getElementById('site-header');
    if (!bar || bar.hidden) {
      document.body.classList.remove('has-region-notice');
      document.documentElement.style.setProperty('--notice-offset', '0px');
      return;
    }
    document.body.classList.add('has-region-notice');
    var headerH = header ? header.offsetHeight : 76;
    var barH = bar.offsetHeight || 56;
    document.documentElement.style.setProperty(
      '--notice-offset',
      headerH + barH + 'px'
    );
  }

  function renderRegionNotice(regionPolicy) {
    var bar = document.getElementById('region-notice-bar');
    var textEl = document.getElementById('region-notice-text');
    if (!bar) return;

    if (textEl && regionPolicy && regionPolicy.bannerTextEn) {
      textEl.textContent = String(regionPolicy.bannerTextEn);
    }

    if (shouldShowOverseasNotice(regionPolicy)) {
      bar.hidden = false;
    } else {
      bar.hidden = true;
    }
    syncRegionNoticeOffset();
  }

  function renderMeta(meta) {
    if (!meta) return;
    if (meta.title) document.title = String(meta.title);
    var descEl = document.querySelector('meta[name="description"]');
    if (descEl && meta.description) {
      descEl.setAttribute('content', String(meta.description));
    }
    var brandText = document.getElementById('brand-text');
    if (brandText && meta.brandName) {
      brandText.textContent = String(meta.brandName);
    }
  }

  function renderNav(navItems) {
    var navEl = document.getElementById('site-nav');
    var mobileNavEl = document.getElementById('mobile-nav');
    var items = Array.isArray(navItems) ? navItems : [];

    if (navEl) {
      navEl.innerHTML = items
        .map(function (item, idx) {
          var isQuote = item && item.href === '#quote';
          return (
            '<a href="' +
            escapeHtml(sanitizeHref(item.href)) +
            '" class="nav-link' +
            (idx === 0 ? ' is-active' : '') +
            (isQuote ? ' nav-link--cta' : '') +
            '">' +
            escapeHtml(item.label) +
            '</a>'
          );
        })
        .join('');
    }

    if (mobileNavEl) {
      mobileNavEl.innerHTML = items
        .map(function (item) {
          return (
            '<a href="' +
            escapeHtml(sanitizeHref(item.href)) +
            '" class="mobile-nav-link">' +
            escapeHtml(item.label) +
            '</a>'
          );
        })
        .join('');

      var mobileLinks = mobileNavEl.querySelectorAll('a');
      for (var i = 0; i < mobileLinks.length; i++) {
        mobileLinks[i].addEventListener('click', closeMobileMenu);
      }
    }
  }

  function findSectionsByPlacement(sections, placement) {
    var list = Array.isArray(sections) ? sections : [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (!s || s.enabled === false) continue;
      if (s.placement === placement) out.push(s);
    }
    return out;
  }

  function renderHero(sections, regionPolicy) {
    var root = document.getElementById('section-hero-root');
    if (!root) return;

    var heroList = findSectionsByPlacement(sections, 'hero');
    if (!heroList.length) {
      var all = Array.isArray(sections) ? sections : [];
      for (var i = 0; i < all.length; i++) {
        if (all[i] && all[i].enabled !== false && all[i].key === 'hero') {
          heroList.push(all[i]);
          break;
        }
      }
    }

    if (!heroList.length) {
      root.innerHTML = '';
      return;
    }

    var sec = heroList[0];
    var secId = sec.id || 'overview';
    var alignClass = sec.align === 'right' ? ' align-right' : '';
    var overlayOpacity = clampOverlay(sec.overlayOpacity);
    var imgSrc = sanitizeImageSrc(sec.image);
    var imgAlt = sec.imageAlt || sec.heading || '';
    var subNotice =
      sec.subNotice ||
      (regionPolicy && regionPolicy.bannerTextJa ? regionPolicy.bannerTextJa : '');

    root.innerHTML =
      '<section id="' +
      escapeHtml(secId) +
      '" class="visual-section' +
      alignClass +
      '" style="--overlay-opacity:' +
      overlayOpacity +
      '">' +
      '<div class="hero-media-wrap">' +
      (imgSrc
        ? '<img class="visual-bg" src="' +
          escapeHtml(imgSrc) +
          '" alt="' +
          escapeHtml(imgAlt) +
          '" loading="eager" fetchpriority="high">'
        : '') +
      '<div class="visual-overlay" aria-hidden="true"></div>' +
      '</div>' +
      '<div class="visual-inner">' +
      '<div class="visual-copy">' +
      (sec.eyebrow
        ? '<p class="eyebrow">' + escapeHtml(sec.eyebrow) + '</p>'
        : '') +
      '<h1 class="visual-heading">' +
      formatCopyHtml(sec.heading || 'STATBOARD EDU') +
      '</h1>' +
      (sec.body
        ? '<p class="visual-body">' + formatCopyHtml(sec.body) + '</p>'
        : '') +
      (subNotice
        ? '<p class="hero-sub-notice">' + formatCopyHtml(subNotice) + '</p>'
        : '') +
      '<div class="hero-actions">' +
      (sec.ctaLabel
        ? '<a class="ghost-btn" href="' +
          escapeHtml(sanitizeHref(sec.ctaHref || '#quote')) +
          '"><span>' +
          escapeHtml(sec.ctaLabel) +
          '</span></a>'
        : '') +
      (sec.secondaryCtaLabel
        ? '<a class="hero-sub-link" href="' +
          escapeHtml(sanitizeHref(sec.secondaryCtaHref || '#lineup')) +
          '">' +
          escapeHtml(sec.secondaryCtaLabel) +
          '</a>'
        : '') +
      '</div>' +
      '</div>' +
      '<div class="hero-meta-right">' +
      (sec.imageCaption
        ? '<p class="media-caption">' + escapeHtml(sec.imageCaption) + '</p>'
        : '') +
      '<a href="#lineup" class="scroll-cue" aria-label="価格・モデル一覧へスクロール">' +
      '<span class="scroll-cue-label">LINEUP</span>' +
      '<span class="scroll-cue-line" aria-hidden="true"></span>' +
      '</a>' +
      '</div>' +
      '</div>' +
      '</section>';
  }

  function renderComparison(comp) {
    var el = document.getElementById('comparison');
    if (!el || !comp) return;

    var cols = Array.isArray(comp.columns) ? comp.columns : [];
    var rows = Array.isArray(comp.rows) ? comp.rows : [];

    var headHtml = cols
      .map(function (c) {
        return '<th scope="col">' + formatCopyHtml(c) + '</th>';
      })
      .join('');

    var bodyHtml = rows
      .map(function (r) {
        return (
          '<tr>' +
          '<th scope="row">' +
          formatCopyHtml(r.label) +
          '</th>' +
          '<td>' +
          formatCopyHtml(r.benchtop) +
          '</td>' +
          '<td>' +
          formatCopyHtml(r.simpleUsb) +
          '</td>' +
          '<td class="col-highlight">' +
          formatCopyHtml(r.statboard) +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    el.innerHTML =
      '<div class="data-inner">' +
      '<div class="data-header">' +
      (comp.eyebrow
        ? '<p class="eyebrow">' + escapeHtml(comp.eyebrow) + '</p>'
        : '') +
      '<h2 class="data-heading" id="comparison-heading">' +
      formatCopyHtml(comp.heading || 'BENCHMARK') +
      '</h2>' +
      (comp.lead
        ? '<p class="data-lead">' + formatCopyHtml(comp.lead) + '</p>'
        : '') +
      '</div>' +
      '<div class="table-scroll">' +
      '<table class="compare-table">' +
      '<thead><tr>' +
      headHtml +
      '</tr></thead>' +
      '<tbody>' +
      bodyHtml +
      '</tbody>' +
      '</table>' +
      '</div>' +
      '</div>';
  }

  function buildEditorialBandHtml(sec) {
    var imgSrc = sanitizeImageSrc(sec.image);
    return (
      '<div class="editorial-band"' +
      (sec.id ? ' id="' + escapeHtml(sec.id) + '"' : '') +
      '>' +
      '<div class="editorial-copy">' +
      (sec.eyebrow
        ? '<p class="eyebrow">' + escapeHtml(sec.eyebrow) + '</p>'
        : '') +
      '<h3 class="editorial-title">' +
      formatCopyHtml(sec.heading || '') +
      '</h3>' +
      (sec.body
        ? '<p class="editorial-text">' + formatCopyHtml(sec.body) + '</p>'
        : '') +
      (sec.ctaLabel
        ? '<a class="ghost-btn ghost-btn--compact" href="' +
          escapeHtml(sanitizeHref(sec.ctaHref || '#specs')) +
          '"><span>' +
          escapeHtml(sec.ctaLabel) +
          '</span></a>'
        : '') +
      '</div>' +
      '<figure class="editorial-figure">' +
      (imgSrc
        ? '<img class="editorial-img" src="' +
          escapeHtml(imgSrc) +
          '" alt="' +
          escapeHtml(sec.imageAlt || sec.heading || '') +
          '" loading="lazy">'
        : '') +
      (sec.imageCaption
        ? '<figcaption>' + escapeHtml(sec.imageCaption) + '</figcaption>'
        : '') +
      '</figure>' +
      '</div>'
    );
  }

  /* Crisp 1px Monochrome Inline SVG-1: System Circuit Block Diagram (Parallel 5V Power Rails) */
  function buildSvgBlockDiagram() {
    return (
      '<svg class="diagram-svg" viewBox="0 0 960 336" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="StatBoard Edu システム回路ブロック図">' +
      '<rect x="0" y="0" width="960" height="336" fill="#000000"/>' +
      /* Power Rail Band: Parallel split from USB-C 5V IN */
      '<text x="16" y="20" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="11" letter-spacing="1.4">POWER ARCHITECTURE (USB 5V PARALLEL SPLIT / NON-ISOLATED GND)</text>' +
      '<rect x="16" y="46" width="154" height="70" stroke="#FFFFFF" stroke-width="1"/>' +
      '<text x="26" y="68" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="12" font-weight="600">USB-C 5V IN</text>' +
      '<text x="26" y="86" fill="#B8B8B8" font-family="Noto Sans JP, sans-serif" font-size="10">突入制限 ≤ 9.7 µF</text>' +
      '<text x="26" y="102" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">+5V_VBUS / USBLC6</text>' +
      /* Parallel 5V Bus Junction */
      '<line x1="170" y1="81" x2="206" y2="81" stroke="#FFFFFF" stroke-width="1.5"/>' +
      '<rect x="203" y="78" width="6" height="6" fill="#FFFFFF"/>' +
      '<text x="174" y="73" fill="#B8B8B8" font-family="Barlow, sans-serif" font-size="9">5V</text>' +
      /* Upper Parallel Branch -> TPS65130 */
      '<polyline points="206,81 206,55 244,55" stroke="#FFFFFF" stroke-width="1"/>' +
      '<polygon points="244,55 237,51 237,59" fill="#FFFFFF"/>' +
      '<rect x="244" y="30" width="388" height="50" stroke="#FFFFFF" stroke-width="1"/>' +
      '<text x="256" y="49" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="11.5" font-weight="600">TI TPS65130RGER (VIN 5V → 1.38 MHz FIXED PWM)</text>' +
      '<text x="256" y="67" fill="#B8B8B8" font-family="Noto Sans JP, sans-serif" font-size="10">+13.34 V / -10.06 V ＋ 無共振 π 型 LC フィルタ (&lt;0.05 mVpp)</text>' +
      '<line x1="632" y1="55" x2="662" y2="55" stroke="#FFFFFF" stroke-width="1"/>' +
      '<polygon points="662,55 655,51 655,59" fill="#FFFFFF"/>' +
      '<rect x="662" y="30" width="282" height="50" stroke="#A8A8A8" stroke-width="1"/>' +
      '<text x="674" y="49" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="11" font-weight="600">+13.34 V / -10.06 V RAIL</text>' +
      '<text x="674" y="67" fill="#B8B8B8" font-family="Noto Sans JP, sans-serif" font-size="10">V_CM (+1.65 V) 中心対称 → TL072HIDR 給電</text>' +
      /* Lower Parallel Branch -> Dual LP5907 */
      '<polyline points="206,81 206,113 244,113" stroke="#FFFFFF" stroke-width="1"/>' +
      '<polygon points="244,113 237,109 237,117" fill="#FFFFFF"/>' +
      '<rect x="244" y="88" width="388" height="50" stroke="#FFFFFF" stroke-width="1"/>' +
      '<text x="256" y="107" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="11.5" font-weight="600">DUAL LP5907 LDO (VIN 5V → +3.3V_DIG / +3.3V_ANA)</text>' +
      '<text x="256" y="125" fill="#B8B8B8" font-family="Noto Sans JP, sans-serif" font-size="10">10 µVrms 分離給電 ＋ TL431 3.67 V 過電圧クランプ</text>' +
      '<line x1="632" y1="113" x2="662" y2="113" stroke="#FFFFFF" stroke-width="1"/>' +
      '<polygon points="662,113 655,109 655,117" fill="#FFFFFF"/>' +
      '<rect x="662" y="88" width="282" height="50" stroke="#A8A8A8" stroke-width="1"/>' +
      '<text x="674" y="107" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="11" font-weight="600">+3.3V_DIG / +3.3V_ANA RAIL</text>' +
      '<text x="674" y="125" fill="#B8B8B8" font-family="Noto Sans JP, sans-serif" font-size="10">MCU・I2C (+3.3V_DIG) / DAC・TIA・ADC (+3.3V_ANA)</text>' +
      /* Divider */
      '<line x1="16" y1="154" x2="944" y2="154" stroke="#FFFFFF" stroke-opacity="0.2" stroke-width="1"/>' +
      '<text x="16" y="174" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="11" letter-spacing="1.4">POTENTIOSTAT CONTROL &amp; 4-RANGE KELVIN TIA SIGNAL PATH</text>' +
      /* Row 2 Signal Chain */
      '<rect x="16" y="188" width="144" height="82" stroke="#FFFFFF" stroke-width="1"/>' +
      '<text x="26" y="210" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="12" font-weight="600">RP2040 + 2MB</text>' +
      '<text x="26" y="228" fill="#B8B8B8" font-family="Barlow, sans-serif" font-size="10">WebSerial 115200</text>' +
      '<text x="26" y="244" fill="#A8A8A8" font-family="Noto Sans JP, sans-serif" font-size="10">50/60 Hz 自動 PLC</text>' +
      '<text x="26" y="260" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">MCP4725 12-bit DAC</text>' +
      '<line x1="160" y1="229" x2="192" y2="229" stroke="#FFFFFF" stroke-width="1"/>' +
      '<polygon points="192,229 185,225 185,233" fill="#FFFFFF"/>' +
      '<rect x="192" y="188" width="174" height="82" stroke="#FFFFFF" stroke-width="1"/>' +
      '<text x="202" y="210" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="12" font-weight="600">TL072HIDR (±20V)</text>' +
      '<text x="202" y="228" fill="#B8B8B8" font-family="Noto Sans JP, sans-serif" font-size="10">CE 純積分制御 / RE 1 pA</text>' +
      '<text x="202" y="244" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">V_RE_DIV 1/2 SCALE</text>' +
      '<text x="202" y="260" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">E = ±2.50 V (LUT ±2mV)</text>' +
      '<line x1="366" y1="229" x2="398" y2="229" stroke="#FFFFFF" stroke-width="1"/>' +
      '<polygon points="398,229 391,225 391,233" fill="#FFFFFF"/>' +
      '<rect x="398" y="188" width="166" height="82" stroke="#FFFFFF" stroke-width="1"/>' +
      '<text x="408" y="210" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="12" font-weight="600">PROTECTION &amp; CELL</text>' +
      '<text x="408" y="228" fill="#B8B8B8" font-family="Barlow, sans-serif" font-size="10">TLP172AM 60V OPEN</text>' +
      '<text x="408" y="244" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">470Ω 2S2P + BAV199</text>' +
      '<text x="408" y="260" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="10">J2: CE / RE / WE / SHLD</text>' +
      '<line x1="564" y1="229" x2="596" y2="229" stroke="#FFFFFF" stroke-width="1"/>' +
      '<polygon points="596,229 589,225 589,233" fill="#FFFFFF"/>' +
      '<rect x="596" y="188" width="174" height="82" stroke="#FFFFFF" stroke-width="1"/>' +
      '<text x="606" y="210" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="12" font-weight="600">4-RANGE KELVIN TIA</text>' +
      '<text x="606" y="228" fill="#B8B8B8" font-family="Barlow, sans-serif" font-size="10">TLV9064 + TMUX1209</text>' +
      '<text x="606" y="244" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">100Ω / 1k / 10k / 100k</text>' +
      '<text x="606" y="260" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">±10mA → ±10µA + V_GUARD</text>' +
      '<line x1="770" y1="229" x2="802" y2="229" stroke="#FFFFFF" stroke-width="1"/>' +
      '<polygon points="802,229 795,225 795,233" fill="#FFFFFF"/>' +
      '<rect x="802" y="188" width="142" height="82" stroke="#FFFFFF" stroke-width="1"/>' +
      '<text x="812" y="210" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="12" font-weight="600">ADS1115 ADC</text>' +
      '<text x="812" y="228" fill="#B8B8B8" font-family="Barlow, sans-serif" font-size="10">16-bit DIFF ΔΣ</text>' +
      '<text x="812" y="244" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">330Ω + 4.7nF AAF</text>' +
      '<text x="812" y="260" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">I2C TO RP2040</text>' +
      /* Feedback line back to RP2040 */
      '<polyline points="873,270 873,304 88,304 88,270" stroke="#A8A8A8" stroke-width="1" stroke-dasharray="4 3"/>' +
      '<polygon points="88,270 84,277 92,277" fill="#A8A8A8"/>' +
      '<text x="348" y="322" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10" letter-spacing="1">I2C READOUT (V_TIA / V_RE_DIV / V_DAC / V_CM) → REAL-TIME STREAM</text>' +
      '</svg>'
    );
  }

  /* Crisp 1px Monochrome Inline SVG-2: Terminal, LED, Switch & Electrode Map (Matched to Top Layout) */
  function buildSvgTerminalMap() {
    return (
      '<svg class="diagram-svg" viewBox="0 0 960 316" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="StatBoard Edu 端子・LED・ボタン配列および電極接続マップ">' +
      '<rect x="0" y="0" width="960" height="316" fill="#000000"/>' +
      /* Left: PCB Physical Map 76.0 x 50.0 mm */
      '<text x="16" y="22" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="11" letter-spacing="1.4">BOARD INTERFACE MAP (76.0 × 50.0 mm / 4 × M3 HOLES)</text>' +
      '<rect x="36" y="42" width="414" height="236" stroke="#FFFFFF" stroke-width="1.5"/>' +
      /* M3 corner mounting holes */
      '<rect x="44" y="50" width="10" height="10" stroke="#A8A8A8" stroke-width="1"/>' +
      '<rect x="432" y="50" width="10" height="10" stroke="#A8A8A8" stroke-width="1"/>' +
      '<rect x="44" y="260" width="10" height="10" stroke="#A8A8A8" stroke-width="1"/>' +
      '<rect x="432" y="260" width="10" height="10" stroke="#A8A8A8" stroke-width="1"/>' +
      '<text x="60" y="269" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="9">M3 φ3.2 mm ×4</text>' +
      /* Top-left: LEDs */
      '<rect x="62" y="54" width="90" height="40" stroke="#A8A8A8" stroke-width="1"/>' +
      '<text x="69" y="71" fill="#FFFFFF" font-family="Noto Sans JP, sans-serif" font-size="9.5">LED: PWR(白)</text>' +
      '<text x="69" y="86" fill="#B8B8B8" font-family="Noto Sans JP, sans-serif" font-size="9.5">LED: STAT(赤)</text>' +
      /* Top-center: BOOT(FW) / RST */
      '<rect x="160" y="54" width="84" height="36" stroke="#A8A8A8" stroke-width="1"/>' +
      '<text x="167" y="70" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="9.5" font-weight="600">BOOT(FW)</text>' +
      '<text x="167" y="84" fill="#B8B8B8" font-family="Barlow, sans-serif" font-size="9.5">/ RST SW</text>' +
      /* Top-right: J3 DUMMY 0.1% (White x3) with exact left-to-right color pinout */
      '<rect x="252" y="54" width="174" height="62" stroke="#FFFFFF" stroke-width="1"/>' +
      '<text x="260" y="70" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="10" font-weight="600">J3 DUMMY 0.1% (白×3)</text>' +
      '<text x="260" y="88" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="9.5">CE:BK — 10kΩ — RE:BU — 1kΩ — WE:R</text>' +
      '<text x="260" y="106" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="9">7.62 mm TEST-1(W) / 上辺右配置</text>' +
      /* Left-center: J1 USB-C */
      '<rect x="20" y="134" width="34" height="54" fill="#000000" stroke="#FFFFFF" stroke-width="1.5"/>' +
      '<text x="62" y="156" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="11" font-weight="600">J1 USB-C</text>' +
      '<text x="62" y="172" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">5V / WebSerial</text>' +
      /* Center-bottom PCB core summary */
      '<text x="158" y="168" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">RP2040 / TPS65130</text>' +
      '<text x="158" y="184" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">TL072H / 4-RANGE TIA</text>' +
      '<text x="158" y="200" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">ADS1115 / TLP172AM</text>' +
      /* Right edge vertical: J2 CELL 4P */
      '<rect x="340" y="124" width="96" height="128" stroke="#FFFFFF" stroke-width="1.5"/>' +
      '<text x="348" y="140" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="10" font-weight="600">J2 CELL 4P</text>' +
      '<line x1="340" y1="147" x2="436" y2="147" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="1"/>' +
      '<text x="348" y="166" fill="#FFFFFF" font-family="Noto Sans JP, sans-serif" font-size="10.5">1: CE [黒]</text>' +
      '<text x="348" y="190" fill="#FFFFFF" font-family="Noto Sans JP, sans-serif" font-size="10.5">2: RE [青]</text>' +
      '<text x="348" y="214" fill="#FFFFFF" font-family="Noto Sans JP, sans-serif" font-size="10.5">3: WE [赤]</text>' +
      '<text x="348" y="238" fill="#B8B8B8" font-family="Noto Sans JP, sans-serif" font-size="10.5">4: SHLD [緑]</text>' +
      /* Connection Lines to Right Panels */
      '<line x1="450" y1="168" x2="496" y2="96" stroke="#FFFFFF" stroke-width="1"/>' +
      '<line x1="450" y1="210" x2="496" y2="220" stroke="#FFFFFF" stroke-width="1"/>' +
      /* Right Top: 3-Core Shielded Lead to Standard Electrodes */
      '<text x="496" y="22" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="11" letter-spacing="1.4">ELECTRODE COMPATIBILITY</text>' +
      '<rect x="496" y="42" width="448" height="108" stroke="#FFFFFF" stroke-width="1"/>' +
      '<text x="510" y="64" fill="#FFFFFF" font-family="Noto Sans JP, sans-serif" font-size="12" font-weight="600">A. 汎用三電極セル接続（市販ミニワニ口リード線・非同梱）</text>' +
      '<text x="510" y="86" fill="#B8B8B8" font-family="Noto Sans JP, sans-serif" font-size="11">・BAS / 北斗電工 / ALS 等の市販 φ3 mm 作用極・白金線対極・Ag/AgCl 参照極へ直結</text>' +
      '<text x="510" y="106" fill="#A8A8A8" font-family="Noto Sans JP, sans-serif" font-size="11">・色分けミニワニ口 / IC クリップ（黒:CE / 青:RE / 赤:WE / 緑:シールド GND）</text>' +
      '<text x="510" y="126" fill="#A8A8A8" font-family="Noto Sans JP, sans-serif" font-size="11">・高抵抗な塩橋・ガラスフリット H 型セル（Rs ≤ 1 kΩ）にも対応</text>' +
      /* Right Bottom: StatClip-SPE 2.54mm */
      '<rect x="496" y="170" width="448" height="108" stroke="#FFFFFF" stroke-width="1"/>' +
      '<text x="510" y="192" fill="#FFFFFF" font-family="Noto Sans JP, sans-serif" font-size="12" font-weight="600">B. スクリーン印刷電極接続（別売 SPE 電極スターターセット）</text>' +
      '<text x="510" y="214" fill="#B8B8B8" font-family="Noto Sans JP, sans-serif" font-size="11">・標準 2.54 mm ピッチ 3 電極 SPE（DropSens / バイオデバイステクノロジー等）</text>' +
      '<text x="510" y="234" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="11">PIN PITCH 2.54 mm:  [ WE ] —— [ RE ] —— [ CE ]   (50 µL DROPLET)</text>' +
      '<text x="510" y="254" fill="#A8A8A8" font-family="Noto Sans JP, sans-serif" font-size="11">※ 裸基板（非防水）のため本体への液滴・有機溶媒の飛散厳禁（水系緩衝液は十分離隔）</text>' +
      '</svg>'
    );
  }

  /* Crisp 1px Monochrome Inline SVG-3: Built-in 0.1% Dummy Cell Flow & Symmetric Compliance Curve */
  function buildSvgSelfCheckAndCompliance() {
    return (
      '<svg class="diagram-svg" viewBox="0 0 960 310" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="内蔵 0.1% ダミーセル自己点検フローおよび対称コンプライアンス特性グラフ">' +
      '<rect x="0" y="0" width="960" height="310" fill="#000000"/>' +
      /* Left: 3-Step Self-Check Flow */
      '<text x="16" y="22" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="11" letter-spacing="1.4">BUILT-IN 0.1% DUMMY CELL SELF-CHECK (NO REAGENTS)</text>' +
      '<rect x="16" y="38" width="424" height="72" stroke="#FFFFFF" stroke-width="1"/>' +
      '<text x="28" y="58" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="11.5" font-weight="600">STEP 1 — J2 (CELL) TO J3 (上辺右 白×3 端子)</text>' +
      '<text x="28" y="77" fill="#B8B8B8" font-family="Noto Sans JP, sans-serif" font-size="10.5">試薬不要。市販ミニワニ口リード線で J2 と J3 の 3 ピンを色対応で直結：</text>' +
      '<text x="28" y="96" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="10">J3 左=CE:BK(黒) — 10kΩ — 中=RE:BU(青) — 1kΩ — 右=WE:R(赤)</text>' +
      '<line x1="228" y1="110" x2="228" y2="128" stroke="#FFFFFF" stroke-width="1"/>' +
      '<polygon points="228,128 224,121 232,121" fill="#FFFFFF"/>' +
      '<rect x="16" y="128" width="424" height="64" stroke="#FFFFFF" stroke-width="1"/>' +
      '<text x="28" y="150" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="11.5" font-weight="600">STEP 2 — LINEAR SWEEP (±1.00 V / R1 &amp; R2)</text>' +
      '<text x="28" y="172" fill="#B8B8B8" font-family="Noto Sans JP, sans-serif" font-size="10.5">1.00 kΩ で ±1.00 mA、10.0 kΩ で ±100 µA の直線応答を自動計測。</text>' +
      '<line x1="228" y1="192" x2="228" y2="210" stroke="#FFFFFF" stroke-width="1"/>' +
      '<polygon points="228,210 224,203 232,203" fill="#FFFFFF"/>' +
      '<rect x="16" y="210" width="424" height="74" stroke="#FFFFFF" stroke-width="1.5"/>' +
      '<text x="28" y="232" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="11.5" font-weight="600">STEP 3 — PASS CRITERIA: WITHIN ±1.0% OF OHM LAW</text>' +
      '<text x="28" y="252" fill="#B8B8B8" font-family="Noto Sans JP, sans-serif" font-size="10.5">傾き誤差 ±1.0% 以内（設計目標 ±0.5%）・ヒステリシスゼロを確認。</text>' +
      '<text x="28" y="270" fill="#A8A8A8" font-family="Noto Sans JP, sans-serif" font-size="10">受入検収・授業前 3 分の動作確認および故障切り分けに活用可能。</text>' +
      /* Right: Symmetric Compliance Plot */
      '<text x="480" y="22" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="11" letter-spacing="1.4">SYMMETRIC COMPLIANCE VS CELL CURRENT (USB 4.4–5.5 V)</text>' +
      /* Plot Area: x=536..920 (width 384 -> 0..10mA = 38.4px/mA), y=44..264 (mid y=154 = 0V, 12V = 100px -> 8.33px/V) */
      '<rect x="536" y="44" width="384" height="220" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="1"/>' +
      /* 0V axis */
      '<line x1="536" y1="154" x2="920" y2="154" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="1"/>' +
      /* Grid lines +10V, +5V, -5V, -10V */
      '<line x1="536" y1="71" x2="920" y2="71" stroke="#FFFFFF" stroke-opacity="0.15" stroke-width="1"/>' +
      '<line x1="536" y1="112" x2="920" y2="112" stroke="#FFFFFF" stroke-opacity="0.15" stroke-width="1"/>' +
      '<line x1="536" y1="196" x2="920" y2="196" stroke="#FFFFFF" stroke-opacity="0.15" stroke-width="1"/>' +
      '<line x1="536" y1="237" x2="920" y2="237" stroke="#FFFFFF" stroke-opacity="0.15" stroke-width="1"/>' +
      /* Y-axis labels */
      '<text x="488" y="75" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">+10 V</text>' +
      '<text x="494" y="116" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">+5 V</text>' +
      '<text x="502" y="158" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="10">0 V</text>' +
      '<text x="494" y="200" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">-5 V</text>' +
      '<text x="488" y="241" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">-10 V</text>' +
      /* Typical 5V USB board limit (±1.5V -> y=141.5 / 166.5) */
      '<line x1="536" y1="141" x2="920" y2="141" stroke="#A8A8A8" stroke-width="1" stroke-dasharray="3 3"/>' +
      '<line x1="536" y1="167" x2="920" y2="167" stroke="#A8A8A8" stroke-width="1" stroke-dasharray="3 3"/>' +
      '<text x="690" y="149" fill="#A8A8A8" font-family="Noto Sans JP, sans-serif" font-size="9">一般 5V 簡易基板 (±1.5 V)</text>' +
      /* StatBoard Edu Positive Compliance: (0,+11.4)->(536,59), (1,+10.9)->(574,63), (5,+8.6)->(728,82), (10,+6.0)->(920,104) */
      '<polyline points="536,59 574,63 728,82 920,104" stroke="#FFFFFF" stroke-width="2"/>' +
      '<rect x="533" y="56" width="6" height="6" fill="#FFFFFF"/>' +
      '<rect x="571" y="60" width="6" height="6" fill="#FFFFFF"/>' +
      '<rect x="725" y="79" width="6" height="6" fill="#FFFFFF"/>' +
      '<rect x="917" y="101" width="6" height="6" fill="#FFFFFF"/>' +
      '<text x="546" y="54" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="10" font-weight="600">+11.4 V</text>' +
      '<text x="726" y="74" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="10">+8.6 V</text>' +
      '<text x="868" y="96" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="10" font-weight="600">+6.0 V</text>' +
      /* StatBoard Edu Negative Compliance: (0,-11.4)->(536,249), (1,-10.9)->(574,245), (5,-8.6)->(728,226), (10,-6.0)->(920,204) */
      '<polyline points="536,249 574,245 728,226 920,204" stroke="#FFFFFF" stroke-width="2"/>' +
      '<rect x="533" y="246" width="6" height="6" fill="#FFFFFF"/>' +
      '<rect x="571" y="242" width="6" height="6" fill="#FFFFFF"/>' +
      '<rect x="725" y="223" width="6" height="6" fill="#FFFFFF"/>' +
      '<rect x="917" y="201" width="6" height="6" fill="#FFFFFF"/>' +
      '<text x="546" y="260" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="10" font-weight="600">-11.4 V</text>' +
      '<text x="726" y="241" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="10">-8.6 V</text>' +
      '<text x="868" y="220" fill="#FFFFFF" font-family="Barlow, sans-serif" font-size="10" font-weight="600">-6.0 V</text>' +
      /* X-axis ticks */
      '<text x="530" y="282" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">0 mA</text>' +
      '<text x="716" y="282" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">5.0 mA</text>' +
      '<text x="884" y="282" fill="#A8A8A8" font-family="Barlow, sans-serif" font-size="10">10.0 mA</text>' +
      '</svg>'
    );
  }

  function renderHardware(hw, sections) {
    var el = document.getElementById('hardware');
    if (!el) return;
    var details = hw || {};
    var hwSections = findSectionsByPlacement(sections, 'hardware');

    var mediaHtml = hwSections.map(buildEditorialBandHtml).join('');

    el.innerHTML =
      '<div class="data-inner">' +
      '<div class="data-header">' +
      (details.eyebrow
        ? '<p class="eyebrow">' + escapeHtml(details.eyebrow) + '</p>'
        : '') +
      '<h2 class="data-heading" id="hardware-heading">' +
      escapeHtml(details.heading || 'HARDWARE ARCHITECTURE') +
      '</h2>' +
      (details.lead
        ? '<p class="data-lead">' + formatCopyHtml(details.lead) + '</p>'
        : '') +
      '</div>' +
      mediaHtml +
      '<div class="diagrams-wrap" id="hardware-diagrams">' +
      '<div class="diagram-block">' +
      '<h3 class="subtable-title">' +
      escapeHtml(
        details.blockDiagramTitle ||
          'FIG. 01 — システム回路ブロック図（SB-EDU-20）'
      ) +
      '</h3>' +
      '<div class="diagram-svg-frame">' +
      buildSvgBlockDiagram() +
      '</div>' +
      '<p class="diagram-note">' +
      formatCopyHtml(
        '左下の電源部と右端の WE 微小電流ノードを 4 層基板上で離して配置しています。USB 5 V 給電から対称両電源を生成し、CE-WE 短絡時も電流を 23.6 mA 以下に制限します。'
      ) +
      '</p>' +
      '</div>' +
      '<div class="diagram-block">' +
      '<h3 class="subtable-title">' +
      formatCopyHtml(
        details.terminalMapTitle ||
          'FIG. 02 — 端子・LED・ボタン配列＆電極接続互換マップ'
      ) +
      '</h3>' +
      '<div class="diagram-svg-frame">' +
      buildSvgTerminalMap() +
      '</div>' +
      '<p class="diagram-note">' +
      formatCopyHtml(
        'J2 の 4 色チェック端子に市販のミニワニ口クリップや IC クリップを直接接続できます。φ3 mm 電極・Ag/AgCl 参照極と、2.54 mm ピッチの SPE の両方に対応しています。'
      ) +
      '</p>' +
      '</div>' +
      '<div class="diagram-block">' +
      '<h3 class="subtable-title">' +
      formatCopyHtml(
        details.selfCheckTitle ||
          'FIG. 03 — 内蔵 0.1% ダミーセル自己点検フロー＆対称コンプライアンス特性'
      ) +
      '</h3>' +
      '<div class="diagram-svg-frame">' +
      buildSvgSelfCheckAndCompliance() +
      '</div>' +
      '<p class="diagram-note">' +
      formatCopyHtml(
        'TI TPS65130 の安定化出力により、USB 電圧が 4.40 V まで低下した場合でも 10 mA 負荷で正負対称 ±6.0 V のコンプライアンス電圧を維持します。'
      ) +
      '</p>' +
      '</div>' +
      '</div>' +
      '</div>';
  }

  function renderSimpleTableRows(rows) {
    var list = Array.isArray(rows) ? rows : [];
    return list
      .map(function (row) {
        return (
          '<tr>' +
          '<th scope="row">' +
          formatCopyHtml(row.label) +
          '</th>' +
          '<td><div class="cell-measure">' +
          formatCopyHtml(row.value) +
          '</div></td>' +
          '</tr>'
        );
      })
      .join('');
  }

  function renderSoftware(sw, sections) {
    var el = document.getElementById('software');
    if (!el || !sw) return;

    var swSections = findSectionsByPlacement(sections, 'software');
    var mediaHtml = swSections.map(buildEditorialBandHtml).join('');

    el.innerHTML =
      '<div class="data-inner">' +
      '<div class="data-header">' +
      (sw.eyebrow
        ? '<p class="eyebrow">' + escapeHtml(sw.eyebrow) + '</p>'
        : '') +
      '<h2 class="data-heading" id="software-heading">' +
      formatCopyHtml(sw.heading || 'BROWSER WORKSTATION') +
      '</h2>' +
      (sw.lead
        ? '<p class="data-lead">' + formatCopyHtml(sw.lead) + '</p>'
        : '') +
      '</div>' +
      mediaHtml +
      '<p class="software-env-line">' +
      formatCopyHtml(
        '対応環境：Windows / macOS / Linux / ChromeOS の Chrome・Edge。インストールは不要で、測定データは端末内だけで処理されます（詳しい IT 要件は技術仕様タブをご覧ください）。'
      ) +
      '</p>' +
      '</div>';
  }

  function renderEngineeringStory(story) {
    var el = document.getElementById('engineering-note');
    if (!el || !story) return;

    el.innerHTML =
      '<div class="data-inner">' +
      '<div class="data-header">' +
      (story.eyebrow
        ? '<p class="eyebrow">' + escapeHtml(story.eyebrow) + '</p>'
        : '') +
      '<h2 class="data-heading" id="engineering-note-heading">' +
      escapeHtml(story.heading || 'DESIGN NOTE') +
      '</h2>' +
      (story.lead
        ? '<p class="data-lead">' + formatCopyHtml(story.lead) + '</p>'
        : '') +
      '</div>' +
      '<table class="data-table"><tbody>' +
      renderSimpleTableRows(story.rows) +
      '</tbody></table>' +
      '</div>';
  }

  function renderSpecs(specs, sw) {
    var el = document.getElementById('specs');
    if (!el || !specs) return;

    var rows = Array.isArray(specs.rows) ? specs.rows : [];
    var rowsHtml = rows
      .map(function (row) {
        return (
          '<tr>' +
          '<th scope="row">' +
          formatCopyHtml(row.label) +
          '</th>' +
          '<td>' +
          '<span class="cell-primary">' +
          formatCopyHtml(row.value) +
          '</span>' +
          (row.note
            ? '<span class="cell-note">' + formatCopyHtml(row.note) + '</span>'
            : '') +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    var caps = Array.isArray(specs.capabilities) ? specs.capabilities : [];
    var capsHtml = caps
      .map(function (c) {
        return (
          '<tr>' +
          '<th scope="row">' +
          formatCopyHtml(c.label) +
          '</th>' +
          '<td>' +
          '<div class="cap-pair">' +
          '<div class="cap-can"><span class="cap-tag">CAN DO / 対応</span>' +
          formatCopyHtml(c.canDo) +
          '</div>' +
          '<div class="cap-cannot"><span class="cap-tag">LIMITATION / 非対応・制約</span>' +
          formatCopyHtml(c.cannotDo) +
          '</div>' +
          '</div>' +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    el.innerHTML =
      '<div class="data-inner">' +
      '<div class="data-header-row">' +
      '<div class="data-header">' +
      (specs.eyebrow
        ? '<p class="eyebrow">' + escapeHtml(specs.eyebrow) + '</p>'
        : '') +
      '<h2 class="data-heading" id="specs-heading">' +
      formatCopyHtml(specs.heading || 'SPECIFICATIONS') +
      '</h2>' +
      (specs.lead
        ? '<p class="data-lead">' + formatCopyHtml(specs.lead) + '</p>'
        : '') +
      (specs.phaseNote
        ? '<p class="phase-banner">' + formatCopyHtml(specs.phaseNote) + '</p>'
        : '') +
      '</div>' +
      '<button type="button" class="ghost-btn ghost-btn--compact" id="print-summary-btn"><span>' +
      escapeHtml(
        specs.printSummaryLabel || 'A4 稟議用 製品概要シートを印刷 / PDF 保存'
      ) +
      '</span></button>' +
      '</div>' +
      '<table class="data-table"><tbody>' +
      rowsHtml +
      '</tbody></table>' +
      (caps.length
        ? '<div class="sub-block">' +
          '<h3 class="subtable-title">' +
          escapeHtml(specs.capabilityTitle || 'できること ／ できないこと') +
          '</h3>' +
          '<table class="data-table"><tbody>' +
          capsHtml +
          '</tbody></table>' +
          '</div>'
        : '') +
      (sw && Array.isArray(sw.itRows) && sw.itRows.length
        ? '<div class="sub-block" id="software-details">' +
          '<h3 class="subtable-title">' +
          escapeHtml(sw.itRequirementsTitle || 'PC・IT セキュリティ要件 ＆ データ形式') +
          '</h3>' +
          '<table class="data-table"><tbody>' +
          renderSimpleTableRows(sw.itRows) +
          '</tbody></table>' +
          '</div>'
        : '') +
      '</div>';

    var printBtn = document.getElementById('print-summary-btn');
    if (printBtn) {
      printBtn.addEventListener('click', printApprovalSummary);
    }
  }

  var STRIPE_ELIGIBLE_SKUS = {
    'SB-EDU-20': true,
    'SB-EDU-20-SPE': true
  };

  var _stripeModalTriggerEl = null;

  function sanitizeStripeUrl(raw) {
    if (!raw || typeof raw !== 'string') return '';
    var trimmed = raw.trim();
    if (!trimmed) return '';
    if (/^https:\/\/[a-zA-Z0-9.-]+(\/|$)/.test(trimmed)) {
      return trimmed;
    }
    return '';
  }

  function getStripeStatus(content) {
    var items =
      content && content.lineup && Array.isArray(content.lineup.items)
        ? content.lineup.items
        : [];
    var stdItem = null;
    var speItem = null;
    for (var i = 0; i < items.length; i++) {
      if (!items[i]) continue;
      if (items[i].sku === 'SB-EDU-20') stdItem = items[i];
      if (items[i].sku === 'SB-EDU-20-SPE') speItem = items[i];
    }
    var stdUrl = stdItem ? sanitizeStripeUrl(stdItem.stripePaymentLinkUrl) : '';
    var speUrl = speItem ? sanitizeStripeUrl(speItem.stripePaymentLinkUrl) : '';
    return {
      coreItem: stdItem,
      kitItem: speItem,
      coreUrl: stdUrl,
      kitUrl: speUrl,
      hasAnyStripe: Boolean(stdUrl || speUrl)
    };
  }

  function getShippingMetrics(content) {
    var qc = (content && content.quoteConfig) || {};
    var sr = (qc && qc.shippingRules) || {};
    var rate = isFinite(Number(qc.taxRate)) ? Number(qc.taxRate) : 0.1;
    var excl =
      sr.defaultFeeExclTax !== undefined && isFinite(Number(sr.defaultFeeExclTax))
        ? Math.max(0, Math.round(Number(sr.defaultFeeExclTax)))
        : 850;
    var freeThresh =
      sr.freeThresholdExclTax !== undefined && isFinite(Number(sr.freeThresholdExclTax))
        ? Math.max(0, Math.round(Number(sr.freeThresholdExclTax)))
        : 50000;
    var incl = excl + Math.floor(excl * rate);
    return {
      taxRate: rate,
      feeExclTax: excl,
      feeInclTax: incl,
      freeThresholdExclTax: freeThresh
    };
  }

  function isValidGasUrl(url) {
    return typeof url === 'string' && /^https:\/\/script\.(google|googleusercontent)\.com\/.+/.test(url.trim());
  }

  function ensureStripeConfirmModal() {
    var existing = document.getElementById('sb-stripe-modal');
    if (existing) return existing;

    var wrap = document.createElement('div');
    wrap.id = 'sb-stripe-modal';
    wrap.className = 'stripe-modal-backdrop';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-labelledby', 'sb-stripe-modal-title');
    wrap.hidden = true;

    wrap.innerHTML =
      '<div class="stripe-modal-dialog">' +
      '<div class="stripe-modal-head">' +
      '<h3 class="stripe-modal-title" id="sb-stripe-modal-title">ご購入前の確認（日本国内限定販売）</h3>' +
      '<button type="button" class="stripe-modal-close" id="sb-stripe-close">閉じる [ESC]</button>' +
      '</div>' +
      '<div class="stripe-modal-body">' +
      '<div class="stripe-modal-item">' +
      '<span class="stripe-modal-model" id="sb-stripe-model"></span>' +
      '<span class="stripe-modal-price" id="sb-stripe-price"></span>' +
      '</div>' +
      '<p class="stripe-modal-shipping" id="sb-stripe-shipping"></p>' +
      '<div class="stripe-modal-checks">' +
      '<label class="stripe-modal-check">' +
      '<input type="checkbox" id="sb-stripe-chk-domestic">' +
      '<span class="stripe-modal-check-box" aria-hidden="true"></span>' +
      '<span id="sb-stripe-lbl-domestic"></span>' +
      '</label>' +
      '<label class="stripe-modal-check">' +
      '<input type="checkbox" id="sb-stripe-chk-cert">' +
      '<span class="stripe-modal-check-box" aria-hidden="true"></span>' +
      '<span id="sb-stripe-lbl-cert"></span>' +
      '</label>' +
      '</div>' +
      '<div class="stripe-modal-actions">' +
      '<button type="button" class="stripe-modal-cancel" id="sb-stripe-cancel">キャンセル</button>' +
      '<button type="button" class="stripe-modal-proceed" id="sb-stripe-proceed" disabled>Stripe 決済画面へ進む</button>' +
      '</div>' +
      '</div>' +
      '</div>';

    document.body.appendChild(wrap);

    var chkDom = wrap.querySelector('#sb-stripe-chk-domestic');
    var chkCert = wrap.querySelector('#sb-stripe-chk-cert');
    var btnProceed = wrap.querySelector('#sb-stripe-proceed');
    var btnClose = wrap.querySelector('#sb-stripe-close');
    var btnCancel = wrap.querySelector('#sb-stripe-cancel');

    function syncProceedState() {
      btnProceed.disabled = !(chkDom.checked && chkCert.checked && wrap.dataset.targetUrl);
    }

    function closeModal() {
      wrap.hidden = true;
      wrap.dataset.targetUrl = '';
      chkDom.checked = false;
      chkCert.checked = false;
      syncProceedState();
      document.body.style.overflow = '';
      if (_stripeModalTriggerEl && typeof _stripeModalTriggerEl.focus === 'function') {
        try {
          _stripeModalTriggerEl.focus();
        } catch (_e) {}
      }
      _stripeModalTriggerEl = null;
    }

    chkDom.addEventListener('change', syncProceedState);
    chkCert.addEventListener('change', syncProceedState);
    btnClose.addEventListener('click', closeModal);
    btnCancel.addEventListener('click', closeModal);
    wrap.addEventListener('click', function (ev) {
      if (ev.target === wrap) closeModal();
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !wrap.hidden) closeModal();
    });
    btnProceed.addEventListener('click', function () {
      var targetUrl = sanitizeStripeUrl(wrap.dataset.targetUrl || '');
      if (!targetUrl || btnProceed.disabled) return;
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
      closeModal();
    });

    return wrap;
  }

  function openStripeConfirmModal(item, url, taxRate, triggerEl) {
    var safeUrl = sanitizeStripeUrl(url);
    if (!item || !safeUrl) return;
    _stripeModalTriggerEl = triggerEl || document.activeElement || null;

    var modal = ensureStripeConfirmModal();
    var ship = getShippingMetrics(currentContent);
    var rp = (currentContent && currentContent.regionPolicy) || {};
    var rate = isFinite(Number(taxRate)) ? Number(taxRate) : ship.taxRate;
    var excl = Number(item.priceExclTax) || 0;
    var incl =
      item.priceInclTax !== undefined && item.priceInclTax !== null
        ? Number(item.priceInclTax)
        : Math.floor(excl * (1 + rate));

    var maxQty = Number(item.stripeMaxQty) > 0 ? Number(item.stripeMaxQty) : 2;
    var unitLabel = item.unit || '台';
    modal.querySelector('#sb-stripe-model').textContent = (item.name || item.label) + '（' + (item.sku || item.id) + '）';
    modal.querySelector('#sb-stripe-price').textContent =
      '税込 ' + formatYen(incl) + ' 円（税抜 ' + formatYen(excl) + ' 円 / ' + unitLabel + '）';
    modal.querySelector('#sb-stripe-shipping').textContent =
      '別途配送料：日本国内一律 税込 ' +
      formatYen(ship.feeInclTax) +
      ' 円（税抜 ' +
      formatYen(ship.feeExclTax) +
      ' 円）。クレジットカードに対応し、Stripe 決済画面で数量（最大 ' +
      maxQty +
      ' ' +
      unitLabel +
      '）と日本国内の配送先を指定できます。まとまった数量（合計税抜 ' +
      formatYen(ship.freeThresholdExclTax) +
      ' 円以上で送料無料）または見積書・請求書払いをご希望の場合は見積フォームをご利用ください。';
    modal.querySelector('#sb-stripe-lbl-domestic').textContent =
      rp.consentDomesticLabel ||
      '納品先および使用場所は日本国内であり、日本国外への輸出・持ち出し・転売を行わないことに同意します。';
    modal.querySelector('#sb-stripe-lbl-cert').textContent =
      rp.consentCertificationLabel ||
      '本製品は CE / UKCA / FCC 等の海外規制認証を取得していない日本国内向け製品であることを確認しました。';

    modal.querySelector('#sb-stripe-chk-domestic').checked = false;
    modal.querySelector('#sb-stripe-chk-cert').checked = false;
    modal.querySelector('#sb-stripe-proceed').disabled = true;
    modal.dataset.targetUrl = safeUrl;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    var closeBtn = modal.querySelector('#sb-stripe-close');
    if (closeBtn) closeBtn.focus();
  }

  function renderLineup(lineup, taxRate, content) {
    var el = document.getElementById('lineup');
    if (!el || !lineup) return;

    var ship = getShippingMetrics(content);
    var stripeStatus = getStripeStatus(content);
    var rate = isFinite(Number(taxRate)) ? Number(taxRate) : ship.taxRate;
    var items = Array.isArray(lineup.items) ? lineup.items : [];

    var rowsHtml = items
      .map(function (item) {
        var excl = Number(item.priceExclTax) || 0;
        var incl =
          item.priceInclTax !== undefined && item.priceInclTax !== null
            ? Number(item.priceInclTax)
            : Math.floor(excl * (1 + rate));

        var targetHtml = item.targetSummary
          ? '<p class="lineup-target">' + formatCopyHtml(item.targetSummary) + '</p>'
          : '';
        var contentsHtml =
          Array.isArray(item.contents) && item.contents.length
            ? '<div class="lineup-contents">' +
              '<span class="lineup-contents-label">内容物</span>' +
              '<ul class="lineup-contents-list">' +
              item.contents
                .map(function (c) {
                  return '<li>' + formatCopyHtml(c) + '</li>';
                })
                .join('') +
              '</ul>' +
              '</div>'
            : '<span class="cell-primary">' + formatCopyHtml(item.description) + '</span>';

        var isStripeSku = Boolean(STRIPE_ELIGIBLE_SKUS[item.sku]);
        var stripeUrl = isStripeSku ? sanitizeStripeUrl(item.stripePaymentLinkUrl) : '';
        var quoteCtaLabel = stripeUrl
          ? '見積書を作成（法人・公費・3 台以上・振込）'
          : (isStripeSku ? 'このモデルで見積書を作成' : 'この構成で見積書を作成');

        return (
          '<tr>' +
          '<th scope="row">' +
          (item.recommended
            ? '<span class="lineup-rec-tag">RECOMMENDED / 1台目推奨</span>'
            : '') +
          '<span class="lineup-model-name">' +
          escapeHtml(item.name) +
          '</span>' +
          '<span class="lineup-sku">' +
          escapeHtml(item.sku) +
          '</span>' +
          (item.channelNote
            ? '<span class="lineup-channel">' +
              formatCopyHtml(item.channelNote) +
              '</span>'
            : '') +
          '</th>' +
          '<td>' +
          '<div class="lineup-price-row">' +
          '<span class="lineup-price-incl">税込 ' +
          escapeHtml(formatYen(incl)) +
          ' 円</span>' +
          '<span class="lineup-price-excl">（税抜 ' +
          escapeHtml(formatYen(excl)) +
          ' 円 / ' +
          escapeHtml(item.unit || '台') +
          '）</span>' +
          '</div>' +
          targetHtml +
          contentsHtml +
          (item.leadTime
            ? '<span class="lineup-leadtime">納期目安：' +
              escapeHtml(item.leadTime) +
              '</span>'
            : '') +
          '<div class="lineup-action-wrap">' +
          (stripeUrl
            ? '<button type="button" class="lineup-buy-btn" data-stripe-buy-sku="' +
              escapeHtml(item.sku) +
              '">クレジットカードで購入（1–2 ' +
              escapeHtml(item.unit || '台') +
              '）</button>'
            : '') +
          (isStripeSku && !stripeUrl
            ? '<span class="lineup-stripe-pending">個人向けクレカ・PayPay 審査中</span>'
            : '') +
          '<a href="#quote" class="lineup-select-link" data-select-sku="' +
          escapeHtml(item.sku) +
          '">' +
          escapeHtml(quoteCtaLabel) +
          '</a>' +
          '</div>' +
          (stripeUrl
            ? '<span class="lineup-shipping-note">※数量（最大 2 台）・配送先は Stripe 決済画面で指定／別途送料 税込 ' +
              escapeHtml(formatYen(ship.feeInclTax)) +
              ' 円（日本国内限定）</span>'
            : '') +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    function findItemBySku(sku) {
      for (var k = 0; k < items.length; k++) {
        if (items[k] && items[k].sku === sku) return items[k];
      }
      return null;
    }

    var stripePendingBannerHtml = !stripeStatus.hasAnyStripe
      ? '<div class="lineup-status-bar" role="note">' +
        '<span class="lineup-status-tag">STRIPE 審査中</span>' +
        '<span class="lineup-status-text">' +
        formatCopyHtml(
          '個人向けクレジットカード・PayPay（Stripe・単体モデル 1–2 台対象）は現在審査中のため準備中です。銀行振込・法人請求書払い・大学公費の参考見積書は下のフォームから即時作成できます。'
        ) +
        '</span>' +
        '</div>'
      : '';

    var shippingAlwaysNoteHtml =
      '<p class="lineup-global-shipping">' +
      formatCopyHtml(
        '配送料：日本国内一律 税込 ' +
          formatYen(ship.feeInclTax) +
          ' 円（税抜 ' +
          formatYen(ship.feeExclTax) +
          ' 円）／合計税抜 ' +
          formatYen(ship.freeThresholdExclTax) +
          ' 円以上で送料無料（日本国内限定・国外発送不可）'
      ) +
      '</p>';

    var flowRows = Array.isArray(lineup.purchaseFlowRows)
      ? lineup.purchaseFlowRows.map(function (r) {
          if (!stripeStatus.hasAnyStripe && r && typeof r.value === 'string' && r.value.indexOf('Stripe') !== -1 && r.value.indexOf('審査中') === -1) {
            return {
              label: r.label,
              value: r.value.replace('Stripe・単体モデル 1–2 台対象', 'Stripe・単体モデル 1–2 台対象・現在審査中')
            };
          }
          return r;
        })
      : [];

    var paidOptions = (
      content &&
      content.quoteConfig &&
      Array.isArray(content.quoteConfig.options)
        ? content.quoteConfig.options
        : []
    ).filter(function (o) {
      return o && o.enabled !== false && Number(o.priceExclTax) > 0;
    });

    var paidOptionsBlockHtml = paidOptions.length
      ? '<div class="sub-block">' +
        '<h3 class="subtable-title">OPTIONAL ACCESSORIES / 有償オプション</h3>' +
        '<table class="data-table"><tbody>' +
        paidOptions
          .map(function (opt) {
            var oExcl = Number(opt.priceExclTax) || 0;
            var oIncl =
              opt.priceInclTax !== undefined && opt.priceInclTax !== null
                ? Number(opt.priceInclTax)
                : Math.floor(oExcl * (1 + rate));
            var optStripeUrl = sanitizeStripeUrl(opt.stripePaymentLinkUrl);
            var optMaxQty = Number(opt.stripeMaxQty) > 0 ? Number(opt.stripeMaxQty) : 5;
            return (
              '<tr>' +
              '<th>' +
              '<span class="lineup-sku">' +
              escapeHtml(opt.sku || opt.id) +
              '</span>' +
              '<span class="lineup-model">' +
              formatCopyHtml(opt.label || '') +
              '</span>' +
              '<span class="lineup-channel">パック追加・リピート購入用オプション</span>' +
              '</th>' +
              '<td>' +
              '<div class="lineup-price-row">' +
              '<span class="lineup-price-incl">税込 ' +
              formatYen(oIncl) +
              ' 円</span>' +
              '<span class="lineup-price-excl">（税抜 ' +
              formatYen(oExcl) +
              ' 円 / ' +
              escapeHtml(opt.unit || 'セット') +
              '）</span>' +
              '</div>' +
              (opt.note
                ? '<p class="lineup-target">' + formatCopyHtml(opt.note) + '</p>'
                : '') +
              '<div class="lineup-action-wrap">' +
              (optStripeUrl
                ? '<button type="button" class="lineup-buy-btn" data-stripe-buy-option="' +
                  escapeHtml(opt.id) +
                  '">クレジットカードで購入（1–' +
                  optMaxQty +
                  ' ' +
                  escapeHtml(opt.unit || 'セット') +
                  '）</button>'
                : '') +
              '<a href="#quote" class="lineup-select-link" data-select-option="' +
              escapeHtml(opt.id) +
              '">見積フォームで追加</a>' +
              '</div>' +
              (optStripeUrl
                ? '<span class="lineup-shipping-note">※数量（最大 ' +
                  optMaxQty +
                  ' ' +
                  escapeHtml(opt.unit || 'セット') +
                  '）・配送先は Stripe 決済画面で指定／別途送料 税込 ' +
                  escapeHtml(formatYen(ship.feeInclTax)) +
                  ' 円（日本国内限定）</span>'
                : '') +
              '</td>' +
              '</tr>'
            );
          })
          .join('') +
        '</tbody></table>' +
        '</div>'
      : '';

    el.innerHTML =
      '<div class="data-inner">' +
      '<div class="data-header">' +
      (lineup.eyebrow
        ? '<p class="eyebrow">' + escapeHtml(lineup.eyebrow) + '</p>'
        : '') +
      '<h2 class="data-heading" id="lineup-heading">' +
      formatCopyHtml(lineup.heading || 'LINEUP') +
      '</h2>' +
      (lineup.lead
        ? '<p class="data-lead">' + formatCopyHtml(lineup.lead) + '</p>'
        : '') +
      '</div>' +
      '<div class="sub-block">' +
      '<h3 class="subtable-title">MODELS &amp; PACKS / 全 5 モデル一覧</h3>' +
      stripePendingBannerHtml +
      '<table class="data-table"><tbody>' +
      rowsHtml +
      '</tbody></table>' +
      shippingAlwaysNoteHtml +
      '</div>' +
      paidOptionsBlockHtml +
      (Array.isArray(lineup.guideRows) && lineup.guideRows.length
        ? '<details class="inline-accordion">' +
          '<summary class="inline-accordion-summary">' +
          '<span>' + escapeHtml(lineup.guideTitle || '標準モデルと SPE スターターの選び方・別途用意するもの') + '</span>' +
          '<span class="inline-accordion-icon" aria-hidden="true"></span>' +
          '</summary>' +
          '<div class="inline-accordion-body">' +
          '<table class="data-table"><tbody>' +
          renderSimpleTableRows(lineup.guideRows) +
          '</tbody></table>' +
          '</div>' +
          '</details>'
        : '') +
      (flowRows.length
        ? '<details class="inline-accordion">' +
          '<summary class="inline-accordion-summary">' +
          '<span>' + escapeHtml(lineup.purchaseFlowTitle || '購入ルートと導入フロー（個人・法人・大学公費）') + '</span>' +
          '<span class="inline-accordion-icon" aria-hidden="true"></span>' +
          '</summary>' +
          '<div class="inline-accordion-body">' +
          '<table class="data-table"><tbody>' +
          renderSimpleTableRows(flowRows) +
          '</tbody></table>' +
          '</div>' +
          '</details>'
        : '') +
      (Array.isArray(lineup.warrantyRows) && lineup.warrantyRows.length
        ? '<details class="inline-accordion">' +
          '<summary class="inline-accordion-summary">' +
          '<span>' + escapeHtml(lineup.warrantyTitle || '保証・学生破損時の交換・保守部品') + '</span>' +
          '<span class="inline-accordion-icon" aria-hidden="true"></span>' +
          '</summary>' +
          '<div class="inline-accordion-body">' +
          '<table class="data-table"><tbody>' +
          renderSimpleTableRows(lineup.warrantyRows) +
          '</tbody></table>' +
          '</div>' +
          '</details>'
        : '') +
      '</div>';

    var selectLinks = el.querySelectorAll('[data-select-sku]');
    for (var i = 0; i < selectLinks.length; i++) {
      selectLinks[i].addEventListener('click', function (ev) {
        var sku = ev.currentTarget.getAttribute('data-select-sku');
        var buyerType = ev.currentTarget.getAttribute('data-buyer-type') || '';
        if (!sku) return;
        window.dispatchEvent(
          new CustomEvent('statboard:select-sku', {
            detail: { sku: sku, buyerType: buyerType }
          })
        );
      });
    }

    var optionLinks = el.querySelectorAll('[data-select-option]');
    for (var m = 0; m < optionLinks.length; m++) {
      optionLinks[m].addEventListener('click', function (ev) {
        var optId = ev.currentTarget.getAttribute('data-select-option');
        if (!optId) return;
        window.dispatchEvent(
          new CustomEvent('statboard:select-option', {
            detail: { optionId: optId }
          })
        );
      });
    }

    var optionBuyBtns = el.querySelectorAll('[data-stripe-buy-option]');
    for (var ob = 0; ob < optionBuyBtns.length; ob++) {
      optionBuyBtns[ob].addEventListener('click', function (ev) {
        var btn = ev.currentTarget;
        var optId = btn.getAttribute('data-stripe-buy-option');
        var found = null;
        for (var oi = 0; oi < paidOptions.length; oi++) {
          if (paidOptions[oi] && paidOptions[oi].id === optId) {
            found = paidOptions[oi];
            break;
          }
        }
        if (!found) return;
        var url = sanitizeStripeUrl(found.stripePaymentLinkUrl);
        if (!url) return;
        openStripeConfirmModal(found, url, rate, btn);
      });
    }

    var stripeBtns = el.querySelectorAll('[data-stripe-buy-sku]');
    for (var s = 0; s < stripeBtns.length; s++) {
      stripeBtns[s].addEventListener('click', function (ev) {
        var btn = ev.currentTarget;
        var sku = btn.getAttribute('data-stripe-buy-sku');
        var targetItem = findItemBySku(sku);
        if (!targetItem) return;
        openStripeConfirmModal(targetItem, targetItem.stripePaymentLinkUrl, rate, btn);
      });
    }

    if (!window.__statboardStripeBridgeBound) {
      window.__statboardStripeBridgeBound = true;
      window.addEventListener('statboard:open-stripe', function (ev) {
        var sku = ev && ev.detail && ev.detail.sku ? String(ev.detail.sku) : '';
        var triggerEl = ev && ev.detail && ev.detail.triggerEl ? ev.detail.triggerEl : null;
        if (!sku || !currentContent) return;
        var list = (currentContent.lineup && Array.isArray(currentContent.lineup.items))
          ? currentContent.lineup.items
          : [];
        var found = null;
        for (var j = 0; j < list.length; j++) {
          if (list[j] && list[j].sku === sku) { found = list[j]; break; }
        }
        if (!found && currentContent.quoteConfig && Array.isArray(currentContent.quoteConfig.options)) {
          var opts = currentContent.quoteConfig.options;
          for (var k = 0; k < opts.length; k++) {
            if (opts[k] && (opts[k].sku === sku || opts[k].id === sku)) { found = opts[k]; break; }
          }
        }
        if (!found) return;
        var r = currentContent.quoteConfig && isFinite(Number(currentContent.quoteConfig.taxRate))
          ? Number(currentContent.quoteConfig.taxRate)
          : 0.1;
        openStripeConfirmModal(found, found.stripePaymentLinkUrl, r, triggerEl);
      });
    }
  }

  function renderQuoteSection(content) {
    var qc = (content && content.quoteConfig) || {};
    var eyebrowEl = document.getElementById('quote-eyebrow');
    var headingEl = document.getElementById('quote-heading');
    var leadEl = document.getElementById('quote-lead');
    var rootEl = document.getElementById('quote-app-root');

    var stripeStatus = getStripeStatus(content);
    var hasGas = isValidGasUrl(qc.gasEndpoint || '');

    if (eyebrowEl && qc.eyebrow) eyebrowEl.textContent = String(qc.eyebrow);
    if (headingEl) {
      var baseHeading = qc.heading ? String(qc.heading) : '購入・見積書を作成';
      headingEl.textContent = hasGas ? baseHeading : (baseHeading.indexOf('参考見積') !== -1 ? baseHeading : '購入・参考見積書を作成');
    }
    if (leadEl) {
      var dynamicLead;
      if (hasGas) {
        dynamicLead = stripeStatus.hasAnyStripe
          ? '全モデルで大学公費・法人請求書払い向けの見積書 PDF 自動送付に対応しています。個人購入（単体モデル 1–2 台）は Stripe でそのまま決済できます。'
          : '全モデルで大学公費・法人請求書払いおよび個人銀行振込向けの見積書 PDF 自動送付に対応しています。個人向け Stripe 決済は現在審査中です。';
      } else {
        dynamicLead = stripeStatus.hasAnyStripe
          ? '全モデルで大学公費・法人請求書払い向けの参考見積書 PDF をブラウザ上で作成できます。個人購入（単体モデル 1–2 台）は Stripe での決済に対応しています。'
          : '全モデルで大学公費・法人請求書払いおよび個人銀行振込向けの参考見積書 PDF をブラウザ上で作成できます。個人向け Stripe 決済は現在審査中です。';
      }
      leadEl.innerHTML = formatCopyHtml(dynamicLead);
    }

    if (!rootEl) return;
    if (
      window.StatBoardQuote &&
      typeof window.StatBoardQuote.mount === 'function'
    ) {
      window.StatBoardQuote.mount(rootEl, content);
    } else {
      rootEl.innerHTML =
        '<p class="quote-fallback-note">見積書作成モジュールを読み込み中です。</p>';
    }
  }

  function renderLegalSubtable(block) {
    if (!block) return '';
    var titleText = String(block.title || '').replace(/\s+\/\s+/g, '\u00A0/ ');
    return (
      '<div class="sub-block">' +
      '<h3 class="subtable-title">' +
      escapeHtml(titleText) +
      '</h3>' +
      '<table class="data-table"><tbody>' +
      renderSimpleTableRows(block.rows) +
      '</tbody></table>' +
      '</div>'
    );
  }

  function renderDocsAndLegal(docs, content) {
    var el = document.getElementById('docs-legal');
    if (!el || !docs) return;

    var stripeStatus = getStripeStatus(content);
    var commercialBlock = docs.commercialLaw;
    if (commercialBlock && Array.isArray(commercialBlock.rows) && !stripeStatus.hasAnyStripe) {
      commercialBlock = {
        title: commercialBlock.title,
        rows: commercialBlock.rows.map(function (r) {
          if (r && typeof r.value === 'string' && r.value.indexOf('Stripe 決済リンク') !== -1 && r.value.indexOf('審査中') === -1) {
            return {
              label: r.label,
              value: r.value.replace(
                'Stripe 決済リンク・単体モデル 1–2 台対象、決済時に確定',
                'Stripe 決済リンク・単体モデル 1–2 台対象［現在審査中・準備中］'
              )
            };
          }
          return r;
        })
      };
    }

    var blocksHtml =
      renderLegalSubtable(docs.safetyGuide) +
      renderLegalSubtable(docs.originAndCompliance) +
      renderLegalSubtable(commercialBlock) +
      renderLegalSubtable(docs.ossLicenses);

    el.innerHTML =
      '<div class="data-inner">' +
      '<div class="data-header">' +
      (docs.eyebrow
        ? '<p class="eyebrow">' + escapeHtml(docs.eyebrow) + '</p>'
        : '') +
      '<h2 class="data-heading" id="docs-legal-heading">' +
      escapeHtml(docs.heading || 'DOCUMENTATION & DISCLOSURES') +
      '</h2>' +
      (docs.lead
        ? '<p class="data-lead">' + formatCopyHtml(docs.lead) + '</p>'
        : '') +
      '</div>' +
      blocksHtml +
      '</div>';
  }

  function renderFooter(footer) {
    var el = document.getElementById('site-footer');
    if (!el || !footer) return;

    var links = Array.isArray(footer.links) ? footer.links : [];
    var linksHtml = links
      .map(function (link) {
        return (
          '<a href="' +
          escapeHtml(sanitizeHref(link.href)) +
          '" class="footer-link">' +
          escapeHtml(link.label) +
          '</a>'
        );
      })
      .join('');

    el.innerHTML =
      '<div class="footer-inner">' +
      '<div class="footer-top">' +
      '<span class="footer-copy">' +
      escapeHtml(footer.copyright || 'STATBOARD LAB © 2026') +
      '</span>' +
      '<nav class="footer-links" aria-label="Footer Navigation">' +
      linksHtml +
      '</nav>' +
      '</div>' +
      '<div class="footer-meta-lines">' +
      (footer.domesticOnlyNote
        ? '<p class="footer-domestic">' +
          escapeHtml(footer.domesticOnlyNote) +
          '</p>'
        : '') +
      (footer.originNote
        ? '<p class="footer-origin">' + escapeHtml(footer.originNote) + '</p>'
        : '') +
      '</div>' +
      '</div>';
  }

  /* A4 White-Paper Approval Summary Print Sheet */
  function buildApprovalSummaryHtml(content) {
    var meta = (content && content.meta) || {};
    var specs = (content && content.specs) || {};
    var lineup = (content && content.lineup) || {};
    var region = (content && content.regionPolicy) || {};

    var today = new Date();
    var dateStr =
      today.getFullYear() +
      '年' +
      (today.getMonth() + 1) +
      '月' +
      today.getDate() +
      '日';

    var specRows = (Array.isArray(specs.rows) ? specs.rows : [])
      .map(function (r) {
        return (
          '<tr><th>' +
          escapeHtml(r.label) +
          '</th><td>' +
          escapeHtml(r.value) +
          (r.note ? '（' + escapeHtml(r.note) + '）' : '') +
          '</td></tr>'
        );
      })
      .join('');

    var lineupRows = (Array.isArray(lineup.items) ? lineup.items : [])
      .map(function (item) {
        return (
          '<tr><th>' +
          escapeHtml(item.name) +
          ' <span class="nw">(' +
          escapeHtml(item.sku) +
          ')</span></th><td>税込 ' +
          escapeHtml(formatYen(item.priceInclTax)) +
          ' 円（税抜 ' +
          escapeHtml(formatYen(item.priceExclTax)) +
          ' 円）— ' +
          escapeHtml(item.shortDescription || item.description) +
          '</td></tr>'
        );
      })
      .join('');

    var paidOptSummaryRows = (
      content &&
      content.quoteConfig &&
      Array.isArray(content.quoteConfig.options)
        ? content.quoteConfig.options
        : []
    )
      .filter(function (o) {
        return o && o.enabled !== false && Number(o.priceExclTax) > 0;
      })
      .map(function (opt) {
        var oExcl = Number(opt.priceExclTax) || 0;
        var oIncl =
          opt.priceInclTax !== undefined && opt.priceInclTax !== null
            ? Number(opt.priceInclTax)
            : Math.floor(oExcl * 1.1);
        return (
          '<tr><th>【オプション】' +
          escapeHtml(opt.label) +
          ' <span class="nw">(' +
          escapeHtml(opt.sku || opt.id) +
          ')</span></th><td>税込 ' +
          escapeHtml(formatYen(oIncl)) +
          ' 円（税抜 ' +
          escapeHtml(formatYen(oExcl)) +
          ' 円 / ' +
          escapeHtml(opt.unit || 'セット') +
          '）— ' +
          escapeHtml(opt.note || '') +
          '</td></tr>'
        );
      })
      .join('');

    lineupRows += paidOptSummaryRows;

    return (
      '<div class="sbs-page">' +
      '<div class="sbs-head">' +
      '<div>' +
      '<h1 class="sbs-title">' +
      escapeHtml(meta.modelName || 'StatBoard Edu') +
      ' 製品概要・稟議参考シート</h1>' +
      '<p class="sbs-sub">型番：' +
      escapeHtml(meta.modelCode || 'SB-EDU-20') +
      (meta.revision ? ' / ' + escapeHtml(meta.revision) : '') +
      ' — ' +
      escapeHtml(
        specs.phaseNote || '設計目標仕様（初号試作実測にて最終確定）'
      ) +
      '</p>' +
      '</div>' +
      '<div class="sbs-meta">作成日：' +
      escapeHtml(dateStr) +
      '<br>StatBoard Lab<br>' +
      escapeHtml(meta.siteUrl || 'https://statboard-lab.github.io/docs/') +
      '</div>' +
      '</div>' +
      '<div class="sbs-notice">' +
      escapeHtml(
        region.bannerTextJa ||
          '日本国内限定販売（CE / UKCA / FCC 未取得のため国外発送・持ち出し・輸出不可）'
      ) +
      '</div>' +
      '<h2 class="sbs-sec-title">1. 主要技術仕様</h2>' +
      '<table class="sbs-table"><tbody>' +
      specRows +
      '</tbody></table>' +
      '<h2 class="sbs-sec-title">2. ラインナップ・税込価格（公費・大学検収対応）</h2>' +
      '<table class="sbs-table"><tbody>' +
      lineupRows +
      '</tbody></table>' +
      '<div class="sbs-foot">' +
      '<div>送料：日本国内一律 税込 ' +
      escapeHtml(formatYen(getShippingMetrics(content).feeInclTax)) +
      ' 円（税抜 ' +
      escapeHtml(formatYen(getShippingMetrics(content).feeExclTax)) +
      ' 円／税抜 ' +
      escapeHtml(formatYen(getShippingMetrics(content).freeThresholdExclTax)) +
      ' 円以上で送料無料）｜ 支払条件：公費後払い・法人請求書払い（検収後末締め翌月末）・商社/生協経由（税抜 5 万円以上）・銀行振込（振込手数料お客様ご負担）</div>' +
      '<div>インボイス：' +
      escapeHtml(
        content && content.quoteConfig && content.quoteConfig.issuer && content.quoteConfig.issuer.invoiceNumber
          ? '登録番号 ' + content.quoteConfig.issuer.invoiceNumber
          : '適格請求書発行事業者未登録（免税事業者／登録完了時に正式記載）'
      ) +
      ' ｜ 原産国：PCB/SMT 中国（JLCPCB）／最終組立・校正 日本 ｜ 保証：1 年間無償保証・過失破損時有償基板交換目安 税込 9,900 円</div>' +
      '</div>' +
      '</div>'
    );
  }

  function printApprovalSummary() {
    var root = document.getElementById('sb-summary-print-root');
    if (!root || !currentContent) return;

    root.innerHTML = buildApprovalSummaryHtml(currentContent);
    document.body.classList.remove('sbq-print-mode');
    document.body.classList.add('sb-summary-print-mode');

    var cleaned = false;
    function cleanup() {
      if (cleaned) return;
      cleaned = true;
      document.body.classList.remove('sb-summary-print-mode');
      window.removeEventListener('afterprint', cleanup);
    }

    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 1200);
  }

  function updateActiveNavLink() {
    var navLinks = document.querySelectorAll('#site-nav .nav-link');
    if (!navLinks.length) return;

    var scrollY = window.scrollY + 140;
    var activeHref = navLinks[0].getAttribute('href');
    var bestTop = -Infinity;

    for (var i = 0; i < navLinks.length; i++) {
      var href = navLinks[i].getAttribute('href');
      if (!href || href.indexOf('#') !== 0) continue;
      var target = document.querySelector(href);
      if (target && target.offsetTop <= scrollY && target.offsetTop >= bestTop) {
        bestTop = target.offsetTop;
        activeHref = href;
      }
    }

    for (var j = 0; j < navLinks.length; j++) {
      var isMatch = navLinks[j].getAttribute('href') === activeHref;
      navLinks[j].classList.toggle('is-active', isMatch);
    }
  }

  function activateTechTab(tabKey) {
    var key = tabKey || 'specs';
    var tabs = document.querySelectorAll('[data-tech-tab]');
    var panels = document.querySelectorAll('[data-tech-panel]');
    for (var i = 0; i < tabs.length; i++) {
      var isMatch = tabs[i].getAttribute('data-tech-tab') === key;
      tabs[i].classList.toggle('is-active', isMatch);
      tabs[i].setAttribute('aria-selected', isMatch ? 'true' : 'false');
    }
    for (var j = 0; j < panels.length; j++) {
      var pMatch = panels[j].getAttribute('data-tech-panel') === key;
      panels[j].hidden = !pMatch;
    }
  }

  function resolveTabForHash(hash) {
    if (!hash) return null;
    if (hash === '#specs') return 'specs';
    if (
      hash === '#hardware' ||
      hash === '#hardware-top-view' ||
      hash === '#hardware-layers-view' ||
      hash === '#hardware-diagrams'
    ) {
      return 'hardware';
    }
    if (hash === '#engineering-note') return 'engineering';
    if (hash === '#docs-legal') return 'legal';
    return null;
  }

  function renderSite(content) {
    if (!content || typeof content !== 'object') return;
    currentContent = content;

    renderMeta(content.meta);
    renderNav(content.nav);
    renderRegionNotice(content.regionPolicy);
    renderHero(content.sections, content.regionPolicy);
    renderLineup(
      content.lineup,
      content.quoteConfig ? content.quoteConfig.taxRate : 0.1,
      content
    );
    renderComparison(content.comparison);
    renderSoftware(content.softwareAndSyllabus, content.sections);
    renderQuoteSection(content);
    renderSpecs(content.specs, content.softwareAndSyllabus);
    renderHardware(content.hardwareDetails, content.sections);
    renderEngineeringStory(content.engineeringStory);
    renderDocsAndLegal(content.docsAndLegal, content);
    renderFooter(content.footer);

    var initialTab = resolveTabForHash(window.location.hash);
    if (initialTab) {
      activateTechTab(initialTab);
    }

    updateActiveNavLink();

    if (
      window.StatBoardMotion &&
      typeof window.StatBoardMotion.refresh === 'function'
    ) {
      window.StatBoardMotion.refresh();
    }
  }

  function closeMobileMenu() {
    var toggle = document.getElementById('nav-toggle');
    var menu = document.getElementById('mobile-menu');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    if (menu) {
      menu.classList.remove('is-open');
      menu.setAttribute('aria-hidden', 'true');
    }
  }

  function bindChromeInteractions() {
    if (chromeBound) return;
    chromeBound = true;

    var header = document.getElementById('site-header');
    var toggle = document.getElementById('nav-toggle');
    var menu = document.getElementById('mobile-menu');
    var noticeClose = document.getElementById('region-notice-close');
    var noticeBar = document.getElementById('region-notice-bar');

    function handleScroll() {
      if (header) {
        if (window.scrollY > 36) {
          header.classList.add('is-scrolled');
        } else {
          header.classList.remove('is-scrolled');
        }
      }
      updateActiveNavLink();
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    var techTabs = document.querySelectorAll('[data-tech-tab]');
    for (var t = 0; t < techTabs.length; t++) {
      techTabs[t].addEventListener('click', function (ev) {
        if (window.StatBoardMotion) return;
        var key = ev.currentTarget.getAttribute('data-tech-tab');
        if (key) activateTechTab(key);
      });
    }

    document.addEventListener('click', function (ev) {
      if (
        window.StatBoardMotion &&
        typeof window.StatBoardMotion.scrollToHash === 'function'
      ) {
        return;
      }
      var anchor = ev.target && ev.target.closest ? ev.target.closest('a[href^="#"]') : null;
      if (!anchor) return;
      var href = anchor.getAttribute('href');
      var targetTab = resolveTabForHash(href);
      if (targetTab) {
        activateTechTab(targetTab);
        var hub = document.getElementById('technical-hub');
        if (hub) {
          ev.preventDefault();
          var targetEl = document.querySelector(href) || hub;
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });

    window.addEventListener('hashchange', function () {
      if (
        window.StatBoardMotion &&
        typeof window.StatBoardMotion.scrollToHash === 'function'
      ) {
        return;
      }
      var targetTab = resolveTabForHash(window.location.hash);
      if (targetTab) activateTechTab(targetTab);
    });

    if (toggle && menu) {
      toggle.addEventListener('click', function () {
        var expanded = toggle.getAttribute('aria-expanded') === 'true';
        var next = !expanded;
        toggle.setAttribute('aria-expanded', next ? 'true' : 'false');
        menu.classList.toggle('is-open', next);
        menu.setAttribute('aria-hidden', next ? 'false' : 'true');
      });
    }

    if (noticeClose && noticeBar) {
      noticeClose.addEventListener('click', function () {
        noticeDismissed = true;
        noticeBar.hidden = true;
        syncRegionNoticeOffset();
      });
    }

    window.addEventListener('resize', syncRegionNoticeOffset, { passive: true });

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeMobileMenu();
      }
    });
  }

  window.addEventListener('message', function (e) {
    if (
      e &&
      e.data &&
      e.data.type === 'STATBOARD_PREVIEW_UPDATE' &&
      e.data.payload
    ) {
      renderSite(e.data.payload);
    }
  });

  window.StatBoardSite = {
    render: renderSite,
    getContent: function () {
      return currentContent;
    },
    printSummary: printApprovalSummary
  };

  function boot() {
    bindChromeInteractions();

    var fallback = window.__STATBOARD_DEFAULT_CONTENT__ || null;

    if (
      typeof window.fetch === 'function' &&
      window.location.protocol !== 'file:'
    ) {
      window
        .fetch('data/site-content.json', { cache: 'no-store' })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (data) {
          renderSite(data);
        })
        .catch(function () {
          if (fallback) {
            renderSite(fallback);
          }
        });
    } else if (fallback) {
      renderSite(fallback);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
