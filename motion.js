/**
 * StatBoard Edu — Precision Monochrome Interaction & Motion Engine
 * Zero-dependency vanilla JS IIFE exposing window.StatBoardMotion.
 *
 * Public API:
 *   window.StatBoardMotion = {
 *     init,
 *     refresh,
 *     scrollToHash,
 *     scrollToElement,
 *     cancelScroll
 *   }
 */
(function (global) {
  'use strict';

  var initialized = false;
  var revealObserver = null;
  var scrollRafId = null;
  var scrollAnimId = null;
  var resizeRafId = null;
  var activeScrollAbort = null;
  var pendingPulseSku = null;
  var pendingPulseFallbackTimer = null;
  var pulseCleanupTimers = new WeakMap();
  var progressBarEl = null;

  var INTERRUPT_KEYS = {
    ArrowUp: true,
    ArrowDown: true,
    PageUp: true,
    PageDown: true,
    Home: true,
    End: true,
    ' ': true,
    Spacebar: true
  };

  /* ------------------------------------------------------------------------
     Utilities
     ------------------------------------------------------------------------ */
  function prefersReducedMotion() {
    try {
      return Boolean(
        global.matchMedia &&
          global.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch (_e) {
      return false;
    }
  }

  function escapeAttrSelector(val) {
    if (global.CSS && typeof global.CSS.escape === 'function') {
      return global.CSS.escape(String(val));
    }
    return String(val).replace(/["\\]/g, '\\$&');
  }

  function getScrollY() {
    return global.scrollY || global.pageYOffset || document.documentElement.scrollTop || 0;
  }

  function getMaxScrollY() {
    var docH = Math.max(
      document.documentElement.scrollHeight || 0,
      document.body ? document.body.scrollHeight : 0
    );
    return Math.max(0, docH - (global.innerHeight || 0));
  }

  function getHeaderOffset(extraPadding) {
    var extra = typeof extraPadding === 'number' && isFinite(extraPadding) ? extraPadding : 16;
    var header = document.getElementById('site-header');
    var headerH = header ? Math.ceil(header.getBoundingClientRect().height) : 76;
    var notice = document.getElementById('region-notice-bar');
    var noticeH =
      notice && !notice.hidden ? Math.ceil(notice.getBoundingClientRect().height) : 0;
    return headerH + noticeH + extra;
  }

  function easeInOutQuart(t) {
    return t < 0.5
      ? 8 * t * t * t * t
      : 1 - Math.pow(-2 * t + 2, 4) / 2;
  }

  function computeScrollDuration(distance) {
    var absDist = Math.abs(distance);
    return Math.round(Math.max(680, Math.min(1150, 620 + absDist * 0.12)));
  }

  function isInsideHiddenAncestor(el) {
    var cur = el;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      if (cur.hidden) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function updateHistoryHash(hash) {
    if (!hash || hash.charAt(0) !== '#') return;
    if (global.location && global.location.hash === hash) return;
    try {
      if (global.history && typeof global.history.pushState === 'function') {
        global.history.pushState(null, '', hash);
      }
    } catch (_e) {
      /* Ignore pushState restrictions in sandboxed/file origins */
    }
  }

  function closeMobileMenuIfOpen() {
    var menu = document.getElementById('mobile-menu');
    var toggle = document.getElementById('nav-toggle');
    if (menu && menu.classList.contains('is-open')) {
      menu.classList.remove('is-open');
      menu.setAttribute('aria-hidden', 'true');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }
  }

  /* ------------------------------------------------------------------------
     1. Custom Physics-Eased Smooth Scroll
     ------------------------------------------------------------------------ */
  function detachInterruptListeners() {
    if (!activeScrollAbort) return;
    global.removeEventListener('wheel', activeScrollAbort.onInterrupt);
    global.removeEventListener('touchstart', activeScrollAbort.onInterrupt);
    global.removeEventListener('keydown', activeScrollAbort.onKeyDown);
    activeScrollAbort = null;
  }

  function cancelScroll() {
    if (scrollAnimId !== null) {
      global.cancelAnimationFrame(scrollAnimId);
      scrollAnimId = null;
    }
    detachInterruptListeners();
  }

  function scrollToY(targetY, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var onComplete = typeof opts.onComplete === 'function' ? opts.onComplete : null;
    var clampedTarget = Math.max(0, Math.min(getMaxScrollY(), Math.round(targetY)));

    cancelScroll();

    var startY = getScrollY();
    var delta = clampedTarget - startY;

    if (Math.abs(delta) < 2) {
      global.scrollTo(0, clampedTarget);
      if (onComplete) onComplete(false);
      return;
    }

    var duration =
      typeof opts.duration === 'number' && opts.duration > 0
        ? opts.duration
        : computeScrollDuration(delta);
    var startTime = null;

    var onInterrupt = function () {
      cancelScroll();
      if (onComplete) onComplete(true);
    };

    var onKeyDown = function (ev) {
      if (ev && INTERRUPT_KEYS[ev.key]) {
        onInterrupt();
      }
    };

    activeScrollAbort = {
      onInterrupt: onInterrupt,
      onKeyDown: onKeyDown
    };

    global.addEventListener('wheel', onInterrupt, { passive: true });
    global.addEventListener('touchstart', onInterrupt, { passive: true });
    global.addEventListener('keydown', onKeyDown, { passive: true });

    function step(timestamp) {
      if (startTime === null) startTime = timestamp;
      var elapsed = timestamp - startTime;
      var progress = Math.min(1, elapsed / duration);
      var eased = easeInOutQuart(progress);
      var currentY = startY + delta * eased;

      global.scrollTo(0, currentY);

      if (progress < 1) {
        scrollAnimId = global.requestAnimationFrame(step);
      } else {
        scrollAnimId = null;
        detachInterruptListeners();
        global.scrollTo(0, clampedTarget);
        if (onComplete) onComplete(false);
      }
    }

    scrollAnimId = global.requestAnimationFrame(step);
  }

  function scrollToElement(el, options) {
    if (!el || typeof el.getBoundingClientRect !== 'function') return false;
    var opts = options && typeof options === 'object' ? options : {};
    var offset =
      typeof opts.offset === 'number' && isFinite(opts.offset)
        ? opts.offset
        : getHeaderOffset(16);

    var rect = el.getBoundingClientRect();
    var absoluteTop = rect.top + getScrollY();

    var targetY;
    if (
      el.id === 'overview' ||
      el.id === 'section-hero-root' ||
      absoluteTop <= offset + 24
    ) {
      targetY = 0;
    } else {
      targetY = absoluteTop - offset;
    }

    scrollToY(targetY, opts);
    return true;
  }

  /* ------------------------------------------------------------------------
     2. 4-Tab Hub Resolution, Sliding Indicator & Panel Entrance
     ------------------------------------------------------------------------ */
  function resolveTechTabForHash(hash) {
    if (!hash || hash.charAt(0) !== '#') return null;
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

    var target = null;
    try {
      target = document.querySelector(hash);
    } catch (_e) {
      return null;
    }
    if (target && target.closest) {
      var panel = target.closest('[data-tech-panel]');
      if (panel) return panel.getAttribute('data-tech-panel');
    }
    return null;
  }

  function ensureTechTabIndicator() {
    var tabList = document.querySelector('.tech-hub-tabs');
    if (!tabList) return null;
    var indicator = tabList.querySelector('.tech-tab-indicator');
    if (!indicator) {
      indicator = document.createElement('span');
      indicator.className = 'tech-tab-indicator';
      indicator.setAttribute('aria-hidden', 'true');
      tabList.appendChild(indicator);
    }
    return indicator;
  }

  function updateTechTabIndicator(immediate) {
    var tabList = document.querySelector('.tech-hub-tabs');
    if (!tabList) return;
    var indicator = ensureTechTabIndicator();
    if (!indicator) return;

    var activeTab =
      tabList.querySelector('.tech-tab.is-active') ||
      tabList.querySelector('[data-tech-tab][aria-selected="true"]') ||
      tabList.querySelector('[data-tech-tab]');
    if (!activeTab) return;

    var listRect = tabList.getBoundingClientRect();
    var tabRect = activeTab.getBoundingClientRect();
    if (listRect.width <= 0 || tabRect.width <= 0) return;

    var offsetX = tabRect.left - listRect.left;
    var scaleX = tabRect.width / listRect.width;

    if (immediate) {
      var prevTransition = indicator.style.transition;
      indicator.style.transition = 'none';
      indicator.style.transform =
        'translate3d(' + offsetX.toFixed(2) + 'px, 0, 0) scaleX(' + scaleX.toFixed(5) + ')';
      void indicator.offsetWidth;
      indicator.style.transition = prevTransition;
    } else {
      indicator.style.transform =
        'translate3d(' + offsetX.toFixed(2) + 'px, 0, 0) scaleX(' + scaleX.toFixed(5) + ')';
    }
  }

  function animateTechPanelEntrance(panel) {
    if (!panel || prefersReducedMotion()) return;
    var allPanels = document.querySelectorAll('.tech-panel.is-tab-entering');
    for (var i = 0; i < allPanels.length; i++) {
      allPanels[i].classList.remove('is-tab-entering');
    }
    void panel.offsetWidth;
    panel.classList.add('is-tab-entering');
  }

  function revealElementsInContainer(container) {
    if (!container) return;
    var nodes = container.querySelectorAll('[data-reveal]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].classList.add('is-revealed');
      if (revealObserver) {
        revealObserver.unobserve(nodes[i]);
      }
    }
  }

  function activateTechTabWithMotion(tabKey) {
    if (!tabKey) return null;
    var tabs = document.querySelectorAll('[data-tech-tab]');
    var panels = document.querySelectorAll('[data-tech-panel]');
    var activePanel = null;

    for (var i = 0; i < tabs.length; i++) {
      var isMatch = tabs[i].getAttribute('data-tech-tab') === tabKey;
      tabs[i].classList.toggle('is-active', isMatch);
      tabs[i].setAttribute('aria-selected', isMatch ? 'true' : 'false');
    }

    for (var j = 0; j < panels.length; j++) {
      var pMatch = panels[j].getAttribute('data-tech-panel') === tabKey;
      panels[j].hidden = !pMatch;
      if (pMatch) activePanel = panels[j];
    }

    updateTechTabIndicator(false);

    if (activePanel) {
      animateTechPanelEntrance(activePanel);
      revealElementsInContainer(activePanel);
    }

    return activePanel;
  }

  function scrollToHash(hash, options) {
    if (!hash || typeof hash !== 'string' || hash.charAt(0) !== '#') return false;
    if (hash === '#') return false;

    var opts = options && typeof options === 'object' ? options : {};
    var tabKey = resolveTechTabForHash(hash);
    if (tabKey) {
      activateTechTabWithMotion(tabKey);
    }

    var targetEl = null;
    try {
      targetEl = document.querySelector(hash);
    } catch (_e) {
      return false;
    }

    if (!targetEl || isInsideHiddenAncestor(targetEl)) {
      if (tabKey) {
        targetEl = document.getElementById('technical-hub');
      }
    }
    if (!targetEl) return false;

    if (opts.updateHistory !== false) {
      updateHistoryHash(hash);
    }

    var userOnComplete = typeof opts.onComplete === 'function' ? opts.onComplete : null;
    var scrollOpts = {
      duration: opts.duration,
      offset: opts.offset,
      onComplete: function (cancelled) {
        if (hash === '#quote' && pendingPulseSku) {
          var skuToPulse = pendingPulseSku;
          pendingPulseSku = null;
          clearPendingPulseFallback();
          if (!cancelled) {
            triggerQuoteSkuPulse(skuToPulse);
          }
        }
        if (userOnComplete) userOnComplete(cancelled);
      }
    };

    return scrollToElement(targetEl, scrollOpts);
  }

  /* ------------------------------------------------------------------------
     3. Fast-Track / Lineup -> Quote Arrival Precision Feedback
     ------------------------------------------------------------------------ */
  function clearPendingPulseFallback() {
    if (pendingPulseFallbackTimer !== null) {
      global.clearTimeout(pendingPulseFallbackTimer);
      pendingPulseFallbackTimer = null;
    }
  }

  function applyFocusPulse(el) {
    if (!el || prefersReducedMotion()) return;
    var prevTimer = pulseCleanupTimers.get(el);
    if (prevTimer) {
      global.clearTimeout(prevTimer);
    }
    el.classList.remove('sb-focus-pulse');
    void el.offsetWidth;
    el.classList.add('sb-focus-pulse');

    var cleanupTimer = global.setTimeout(function () {
      el.classList.remove('sb-focus-pulse');
      pulseCleanupTimers.delete(el);
    }, 1150);
    pulseCleanupTimers.set(el, cleanupTimer);
  }

  function triggerQuoteSkuPulse(sku) {
    var root = document.getElementById('quote-app-root');
    if (!root) return;

    if (sku) {
      var escaped = escapeAttrSelector(sku);
      var rowEl = root.querySelector('tr[data-sbq-row="' + escaped + '"]');
      if (rowEl) {
        applyFocusPulse(rowEl);
      }
    }

    var totalRow =
      root.querySelector('.sbq-calc-total') ||
      root.querySelector('[data-sbq-calc-total]');
    if (totalRow) {
      applyFocusPulse(totalRow);
    }
  }

  function handleSelectSkuEvent(ev) {
    var sku = ev && ev.detail && ev.detail.sku ? String(ev.detail.sku) : '';
    if (!sku) return;

    pendingPulseSku = sku;
    clearPendingPulseFallback();

    /* If no smooth scroll consumes pendingPulseSku (e.g. already at #quote
       or dispatched programmatically), fire feedback promptly. */
    pendingPulseFallbackTimer = global.setTimeout(function () {
      pendingPulseFallbackTimer = null;
      if (pendingPulseSku === sku && scrollAnimId === null) {
        pendingPulseSku = null;
        triggerQuoteSkuPulse(sku);
      }
    }, 160);
  }

  /* ------------------------------------------------------------------------
     4. Scroll-Linked Effects: Progress Bar, Hero Parallax & Scroll Reveal
     ------------------------------------------------------------------------ */
  function ensureScrollProgressBar() {
    var existing = document.querySelector('.scroll-progress-bar');
    if (existing) {
      progressBarEl = existing;
      return existing;
    }

    var bar = document.createElement('div');
    bar.className = 'scroll-progress-bar';
    bar.setAttribute('aria-hidden', 'true');

    var header = document.getElementById('site-header');
    if (header) {
      header.appendChild(bar);
    } else if (document.body) {
      document.body.appendChild(bar);
    }

    progressBarEl = bar;
    return bar;
  }

  function updateScrollProgress() {
    var bar = progressBarEl || ensureScrollProgressBar();
    if (!bar) return;
    var maxY = getMaxScrollY();
    var ratio = maxY > 0 ? Math.max(0, Math.min(1, getScrollY() / maxY)) : 0;
    bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
  }

  function updateHeroParallax() {
    var bg = document.querySelector('#section-hero-root .visual-bg');
    if (!bg) return;

    if (prefersReducedMotion()) {
      if (bg.style.transform) bg.style.transform = '';
      return;
    }

    var hero = document.querySelector('#section-hero-root .visual-section');
    var scrollY = getScrollY();
    var heroH = hero ? hero.offsetHeight : global.innerHeight || 800;

    if (scrollY > heroH + 200) return;

    var isMobile = (global.innerWidth || 1024) <= 768;
    var factor = isMobile ? 0.06 : 0.14;
    var offsetY = Math.max(0, Math.min(heroH * 0.16, scrollY * factor));

    bg.style.transform = 'translate3d(0, ' + offsetY.toFixed(2) + 'px, 0)';
  }

  function checkVisibleRevealsFallback() {
    var pending = document.querySelectorAll('[data-reveal]:not(.is-revealed)');
    if (!pending.length) return;
    var vh = global.innerHeight || 800;
    var thresholdY = vh * 0.96;

    for (var i = 0; i < pending.length; i++) {
      var el = pending[i];
      if (isInsideHiddenAncestor(el)) continue;
      var rect = el.getBoundingClientRect();
      if (rect.height > 0 && rect.top <= thresholdY) {
        el.classList.add('is-revealed');
        if (revealObserver) revealObserver.unobserve(el);
      }
    }
  }

  function onScrollFrame() {
    scrollRafId = null;
    updateScrollProgress();
    updateHeroParallax();
    checkVisibleRevealsFallback();
  }

  function scheduleScrollUpdate() {
    if (scrollRafId !== null) return;
    scrollRafId = global.requestAnimationFrame(onScrollFrame);
  }

  function createRevealObserver() {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }

    if (typeof global.IntersectionObserver !== 'function') return null;

    revealObserver = new global.IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          var entry = entries[i];
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      {
        root: null,
        rootMargin: '0px 0px -32px 0px',
        threshold: 0.01
      }
    );

    return revealObserver;
  }

  function markRevealTarget(el, delayIndex) {
    if (!el) return;
    if (!el.hasAttribute('data-reveal')) {
      el.setAttribute('data-reveal', '');
    }
    if (typeof delayIndex === 'number' && delayIndex > 0) {
      el.setAttribute('data-reveal-delay', String(Math.min(4, delayIndex)));
    }
  }

  function scanAndObserveReveals() {
    var main = document.getElementById('main-content');
    if (!main) return;

    var reduced = prefersReducedMotion();
    var observer = reduced ? null : createRevealObserver();

    /* 1. Section headers (exclude hero) */
    var headers = main.querySelectorAll('.data-header');
    for (var h = 0; h < headers.length; h++) {
      if (headers[h].closest('#section-hero-root')) continue;
      markRevealTarget(headers[h], 0);
    }

    /* 2. Fast-track 3-column cards with ordered stagger */
    var fastCols = main.querySelectorAll('.fast-track-col');
    for (var f = 0; f < fastCols.length; f++) {
      markRevealTarget(fastCols[f], f);
    }

    /* 3. Editorial bands & SVG/diagram blocks */
    var blocks = main.querySelectorAll('.editorial-band, .diagram-block, .svg-figure-block');
    for (var b = 0; b < blocks.length; b++) {
      markRevealTarget(blocks[b], b % 3);
    }

    /* 4. Data & comparison table rows (exclude accordions & interactive quote table) */
    var tables = main.querySelectorAll('.data-table, .compare-table');
    for (var t = 0; t < tables.length; t++) {
      if (tables[t].closest('.inline-accordion') || tables[t].closest('#quote-app-root')) {
        continue;
      }
      var rows = tables[t].querySelectorAll('tbody tr');
      for (var r = 0; r < rows.length; r++) {
        markRevealTarget(rows[r], Math.min(4, r));
      }
    }

    var allReveals = main.querySelectorAll('[data-reveal]');
    var vh = global.innerHeight || 800;
    var immediateCutoff = vh * 0.96;

    for (var i = 0; i < allReveals.length; i++) {
      var el = allReveals[i];
      if (reduced || !observer) {
        el.classList.add('is-revealed');
        continue;
      }

      if (isInsideHiddenAncestor(el)) {
        /* Hidden tab panels are revealed cleanly when their tab activates */
        continue;
      }

      var rect = el.getBoundingClientRect();
      if (rect.height === 0 || rect.top <= immediateCutoff) {
        el.classList.add('is-revealed');
      } else if (!el.classList.contains('is-revealed')) {
        observer.observe(el);
      }
    }
  }

  /* ------------------------------------------------------------------------
     5. Event Binding & Lifecycle
     ------------------------------------------------------------------------ */
  function handleDocumentClick(ev) {
    if (!ev || ev.defaultPrevented) return;
    if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;

    var target = ev.target;
    if (!target || typeof target.closest !== 'function') return;

    /* Tech hub tab button click */
    var tabBtn = target.closest('[data-tech-tab]');
    if (tabBtn) {
      var tabKey = tabBtn.getAttribute('data-tech-tab');
      if (tabKey) {
        activateTechTabWithMotion(tabKey);
      }
      return;
    }

    /* Internal hash anchor link */
    var anchor = target.closest('a[href^="#"]');
    if (!anchor) return;
    if (anchor.hasAttribute('data-no-smooth-scroll')) return;

    var href = anchor.getAttribute('href');
    if (!href || href === '#') return;

    var handled = scrollToHash(href, { updateHistory: true });
    if (handled) {
      ev.preventDefault();
      closeMobileMenuIfOpen();
    }
  }

  function handleHashChange() {
    var hash = global.location ? global.location.hash : '';
    if (!hash || hash === '#') return;
    scrollToHash(hash, { updateHistory: false });
  }

  function handleResize() {
    if (resizeRafId !== null) return;
    resizeRafId = global.requestAnimationFrame(function () {
      resizeRafId = null;
      updateTechTabIndicator(true);
      updateScrollProgress();
      updateHeroParallax();
      checkVisibleRevealsFallback();
    });
  }

  function refresh() {
    if (!initialized) {
      init();
      return;
    }

    ensureScrollProgressBar();
    ensureTechTabIndicator();
    updateTechTabIndicator(true);
    scanAndObserveReveals();
    updateScrollProgress();
    updateHeroParallax();
  }

  function init() {
    if (initialized) {
      refresh();
      return;
    }
    initialized = true;

    document.documentElement.classList.add('sb-motion-ready');

    ensureScrollProgressBar();
    ensureTechTabIndicator();

    document.addEventListener('click', handleDocumentClick);
    global.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
    global.addEventListener('resize', handleResize, { passive: true });
    global.addEventListener('hashchange', handleHashChange);
    global.addEventListener('statboard:select-sku', handleSelectSkuEvent);

    /* Ensure print mode never leaves anything hidden even if JS runs late */
    global.addEventListener('beforeprint', function () {
      var all = document.querySelectorAll('[data-reveal]:not(.is-revealed)');
      for (var i = 0; i < all.length; i++) {
        all[i].classList.add('is-revealed');
      }
    });

    /* Initial layout pass */
    global.requestAnimationFrame(function () {
      updateTechTabIndicator(true);
      scanAndObserveReveals();
      updateScrollProgress();
      updateHeroParallax();
    });
  }

  global.StatBoardMotion = {
    init: init,
    refresh: refresh,
    scrollToHash: scrollToHash,
    scrollToElement: scrollToElement,
    cancelScroll: cancelScroll
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
