(function () {
  'use strict';

  var currentContent = null;
  var headerBound = false;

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
    if (!isFinite(n)) return 0.75;
    if (n < 0) return 0;
    if (n > 0.95) return 0.95;
    return n;
  }

  function renderMeta(meta) {
    if (!meta) return;
    if (meta.title) {
      document.title = String(meta.title);
    }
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
        .map(function (item) {
          return (
            '<a href="' +
            escapeHtml(sanitizeHref(item.href)) +
            '" class="nav-link">' +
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

  function buildVisualSectionHtml(section, isFirstHeading) {
    var secId = section.id || section.key || '';
    var alignClass = section.align === 'right' ? ' align-right' : '';
    var overlayOpacity = clampOverlay(section.overlayOpacity);
    var headingTag = isFirstHeading ? 'h1' : 'h2';
    var imgSrc = sanitizeImageSrc(section.image);
    var imgAlt = section.imageAlt || section.heading || '';

    var html =
      '<section' +
      (secId ? ' id="' + escapeHtml(secId) + '"' : '') +
      ' class="visual-section' +
      alignClass +
      '" style="--overlay-opacity:' +
      overlayOpacity +
      '">';

    if (imgSrc) {
      html +=
        '<img class="visual-bg" src="' +
        escapeHtml(imgSrc) +
        '" alt="' +
        escapeHtml(imgAlt) +
        '"' +
        (isFirstHeading ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"') +
        '>';
    }

    html += '<div class="visual-overlay" aria-hidden="true"></div>';
    html += '<div class="visual-inner"><div class="visual-copy">';

    if (section.eyebrow) {
      html += '<p class="eyebrow">' + escapeHtml(section.eyebrow) + '</p>';
    }
    if (section.heading) {
      html +=
        '<' +
        headingTag +
        ' class="visual-heading">' +
        escapeHtml(section.heading) +
        '</' +
        headingTag +
        '>';
    }
    if (section.body) {
      html += '<p class="visual-body">' + escapeHtml(section.body) + '</p>';
    }
    if (section.ctaLabel) {
      html +=
        '<a class="ghost-btn" href="' +
        escapeHtml(sanitizeHref(section.ctaHref || '#specs')) +
        '"><span>' +
        escapeHtml(section.ctaLabel) +
        '</span></a>';
    }

    html += '</div></div></section>';
    return html;
  }

  function renderVisualSections(sections) {
    var mainEl = document.getElementById('sections-main');
    var preQuoteEl = document.getElementById('sections-pre-quote');
    var list = Array.isArray(sections) ? sections : [];

    var mainHtml = '';
    var preQuoteHtml = '';
    var renderedFirst = false;

    for (var i = 0; i < list.length; i++) {
      var sec = list[i];
      if (!sec || sec.enabled === false) continue;

      var isFirst = !renderedFirst;
      var block = buildVisualSectionHtml(sec, isFirst);
      renderedFirst = true;

      if (sec.placement === 'before-quote') {
        preQuoteHtml += block;
      } else {
        mainHtml += block;
      }
    }

    if (mainEl) mainEl.innerHTML = mainHtml;
    if (preQuoteEl) preQuoteEl.innerHTML = preQuoteHtml;
  }

  function renderSpecs(specs) {
    var el = document.getElementById('specs');
    if (!el || !specs) return;

    var rows = Array.isArray(specs.rows) ? specs.rows : [];
    var rowsHtml = rows
      .map(function (row) {
        return (
          '<tr>' +
          '<th scope="row">' +
          escapeHtml(row.label) +
          '</th>' +
          '<td>' +
          '<span class="cell-primary">' +
          escapeHtml(row.value) +
          '</span>' +
          (row.note
            ? '<span class="cell-note">' + escapeHtml(row.note) + '</span>'
            : '') +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    el.innerHTML =
      '<div class="data-inner">' +
      '<div class="data-header">' +
      (specs.eyebrow
        ? '<p class="eyebrow">' + escapeHtml(specs.eyebrow) + '</p>'
        : '') +
      '<h2 class="data-heading" id="specs-heading">' +
      escapeHtml(specs.heading || 'SPECIFICATIONS') +
      '</h2>' +
      (specs.lead
        ? '<p class="data-lead">' + escapeHtml(specs.lead) + '</p>'
        : '') +
      '</div>' +
      '<table class="data-table">' +
      '<tbody>' +
      rowsHtml +
      '</tbody>' +
      '</table>' +
      '</div>';
  }

  function renderLineup(lineup, taxRate) {
    var el = document.getElementById('lineup');
    if (!el || !lineup) return;

    var rate = isFinite(Number(taxRate)) ? Number(taxRate) : 0.1;
    var items = Array.isArray(lineup.items) ? lineup.items : [];

    var rowsHtml = items
      .map(function (item) {
        var excl = Number(item.priceExclTax) || 0;
        var incl =
          item.priceInclTax !== undefined && item.priceInclTax !== null
            ? Number(item.priceInclTax)
            : Math.floor(excl * (1 + rate));

        return (
          '<tr>' +
          '<th scope="row">' +
          '<span class="lineup-model-name">' +
          escapeHtml(item.name) +
          '</span>' +
          '<span class="lineup-sku">' +
          escapeHtml(item.sku) +
          (item.recommended ? ' / STANDARD' : '') +
          '</span>' +
          (item.channelNote
            ? '<span class="lineup-channel">' +
              escapeHtml(item.channelNote) +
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
          '<span class="cell-primary">' +
          escapeHtml(item.description) +
          '</span>' +
          (item.leadTime
            ? '<span class="lineup-leadtime">納期目安：' +
              escapeHtml(item.leadTime) +
              '</span>'
            : '') +
          '<div class="lineup-action-wrap">' +
          '<a href="#quote" class="lineup-select-link" data-select-sku="' +
          escapeHtml(item.sku) +
          '">ADD TO QUOTE</a>' +
          '</div>' +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    el.innerHTML =
      '<div class="data-inner">' +
      '<div class="data-header">' +
      (lineup.eyebrow
        ? '<p class="eyebrow">' + escapeHtml(lineup.eyebrow) + '</p>'
        : '') +
      '<h2 class="data-heading" id="lineup-heading">' +
      escapeHtml(lineup.heading || 'LINEUP') +
      '</h2>' +
      (lineup.lead
        ? '<p class="data-lead">' + escapeHtml(lineup.lead) + '</p>'
        : '') +
      '</div>' +
      '<table class="data-table">' +
      '<tbody>' +
      rowsHtml +
      '</tbody>' +
      '</table>' +
      '</div>';

    var selectLinks = el.querySelectorAll('[data-select-sku]');
    for (var i = 0; i < selectLinks.length; i++) {
      selectLinks[i].addEventListener('click', function (ev) {
        var sku = ev.currentTarget.getAttribute('data-select-sku');
        if (!sku) return;
        window.dispatchEvent(
          new CustomEvent('statboard:select-sku', { detail: { sku: sku } })
        );
      });
    }
  }

  function renderQuoteSection(content) {
    var qc = (content && content.quoteConfig) || {};
    var eyebrowEl = document.getElementById('quote-eyebrow');
    var headingEl = document.getElementById('quote-heading');
    var leadEl = document.getElementById('quote-lead');
    var rootEl = document.getElementById('quote-app-root');

    if (eyebrowEl && qc.eyebrow) eyebrowEl.textContent = String(qc.eyebrow);
    if (headingEl && qc.heading) headingEl.textContent = String(qc.heading);
    if (leadEl && qc.lead) leadEl.textContent = String(qc.lead);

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
    var rows = Array.isArray(block.rows) ? block.rows : [];
    var rowsHtml = rows
      .map(function (row) {
        return (
          '<tr>' +
          '<th scope="row">' +
          escapeHtml(row.label) +
          '</th>' +
          '<td>' +
          escapeHtml(row.value) +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    return (
      '<div class="legal-block">' +
      '<h3 class="subtable-title">' +
      escapeHtml(block.title || '') +
      '</h3>' +
      '<table class="data-table"><tbody>' +
      rowsHtml +
      '</tbody></table>' +
      '</div>'
    );
  }

  function renderDocsAndLegal(docs) {
    var el = document.getElementById('docs-legal');
    if (!el || !docs) return;

    var blocksHtml =
      renderLegalSubtable(docs.safetyGuide) +
      renderLegalSubtable(docs.originAndCompliance) +
      renderLegalSubtable(docs.commercialLaw) +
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
        ? '<p class="data-lead">' + escapeHtml(docs.lead) + '</p>'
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
      (footer.originNote
        ? '<p class="footer-origin">' + escapeHtml(footer.originNote) + '</p>'
        : '') +
      '</div>';
  }

  function renderSite(content) {
    if (!content || typeof content !== 'object') return;
    currentContent = content;

    renderMeta(content.meta);
    renderNav(content.nav);
    renderVisualSections(content.sections);
    renderSpecs(content.specs);
    renderLineup(
      content.lineup,
      content.quoteConfig ? content.quoteConfig.taxRate : 0.1
    );
    renderQuoteSection(content);
    renderDocsAndLegal(content.docsAndLegal);
    renderFooter(content.footer);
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
    if (headerBound) return;
    headerBound = true;

    var header = document.getElementById('site-header');
    var toggle = document.getElementById('nav-toggle');
    var menu = document.getElementById('mobile-menu');

    function updateHeaderScroll() {
      if (!header) return;
      if (window.scrollY > 36) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }

    window.addEventListener('scroll', updateHeaderScroll, { passive: true });
    updateHeaderScroll();

    if (toggle && menu) {
      toggle.addEventListener('click', function () {
        var expanded = toggle.getAttribute('aria-expanded') === 'true';
        var next = !expanded;
        toggle.setAttribute('aria-expanded', next ? 'true' : 'false');
        menu.classList.toggle('is-open', next);
        menu.setAttribute('aria-hidden', next ? 'false' : 'true');
      });
    }

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeMobileMenu();
      }
    });
  }

  window.addEventListener('message', function (e) {
    if (e && e.data && e.data.type === 'STATBOARD_PREVIEW_UPDATE' && e.data.payload) {
      renderSite(e.data.payload);
    }
  });

  window.StatBoardSite = {
    render: renderSite,
    getContent: function () {
      return currentContent;
    }
  };

  function boot() {
    bindChromeInteractions();

    var fallback = window.__STATBOARD_DEFAULT_CONTENT__ || null;

    if (typeof window.fetch === 'function' && window.location.protocol !== 'file:') {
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
