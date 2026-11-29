/* ==========================================================================
   kit.js: shared behaviour for the consent prototypes. Vanilla, no deps.
   Exposes window.Kit. Load AFTER content.js. Call Kit.init({...}) once, at
   the end of <body>. See shared/README.md for the full API and page template.
   ========================================================================== */
(function () {
  'use strict';

  var Kit = {};
  var doc = document;
  var root = doc.documentElement;
  var C = function () { return window.CONTENT || {}; };

  /* ------------------------------------------------------------------------
     Paths. Assets are resolved relative to this script: shared/../assets/
     ------------------------------------------------------------------------ */
  var scriptEl = doc.currentScript;
  var KIT_BASE = new URL('.', (scriptEl && scriptEl.src) || location.href).href;
  Kit.config = {
    assetBase: new URL('../assets/', KIT_BASE).href,
    storageKey: 'kit.notes.open',
    logos: {
      ll2026: { chrome: 'tg-core-playground_lifelock-logo-dark.svg', light: 'tg-core-playground_lifelock-logo.svg', host: 'tg-core-playground_lifelock-logo.svg' },
      demo:   { chrome: 'identify-lifelock_lifelock-logo-white.svg', light: 'identify-lifelock_lifelock-logo.svg', host: 'identify-lifelock_lifelock-logo-white.svg' }
    },
    skins: [{ id: 'll2026', label: 'LifeLock 2026' }, { id: 'demo', label: 'Demo skin (Aug 2026 handoff)' }]
  };
  Kit.asset = function (p) {
    if (!p) return p;
    if (/^([a-z]+:)?\/\//i.test(p) || p.charAt(0) === '/' || p.indexOf('data:') === 0) return p;
    return new URL(p, Kit.config.assetBase).href;
  };

  /* ------------------------------------------------------------------------
     Small helpers
     ------------------------------------------------------------------------ */
  var uid = 0;
  function nextId(prefix) { uid += 1; return (prefix || 'kit') + '-' + uid; }
  function $(sel, ctx) { return typeof sel === 'string' ? (ctx || doc).querySelector(sel) : sel; }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(html) { var t = doc.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function tokens(s) { return String(s || '').split(/[\s,]+/).filter(Boolean); }
  function emit(name, detail, target) { (target || doc).dispatchEvent(new CustomEvent('kit:' + name, { detail: detail, bubbles: true })); }
  /* Scroll el into view inside its own scroller only (never the page/toolbar). */
  function scrollToEl(el, where) {
    if (!el) return;
    var sc = el.parentElement;
    while (sc && sc !== doc.body) { var o = getComputedStyle(sc).overflowY; if ((o === 'auto' || o === 'scroll') && sc.scrollHeight > sc.clientHeight) break; sc = sc.parentElement; }
    if (!sc || sc === doc.body) return;
    var r = el.getBoundingClientRect(), sr = sc.getBoundingClientRect();
    if (where === 'nearest') { if (r.top >= sr.top && r.bottom <= sr.bottom) return; if (r.bottom > sr.bottom && r.height < sr.height) { sc.scrollTop += r.bottom - sr.bottom + 16; return; } }
    sc.scrollTop += r.top - sr.top - 24;
  }
  Kit.scrollTo = scrollToEl;
  function product() { return $('[data-product]') || $('.pm'); }
  function isVisible(n) { return !!(n && (n.offsetWidth || n.offsetHeight || n.getClientRects().length)); }
  Kit.$ = $; Kit.$$ = $$; Kit.esc = esc; Kit.el = el; Kit.product = product;
  Kit.on = function (name, fn) { doc.addEventListener('kit:' + name, function (e) { fn(e.detail, e); }); };

  /* ------------------------------------------------------------------------
     Icons: an inline sprite injected once. Use Kit.icon('check') or
     <svg class="i" aria-hidden="true"><use href="#i-check"></use></svg>
     ------------------------------------------------------------------------ */
  var ICONS = {
    'check': '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    'chevron-down': '<path d="M6 9l6 6 6-6"/>',
    'chevron-up': '<path d="M6 15l6-6 6 6"/>',
    'chevron-left': '<path d="M15 18l-6-6 6-6"/>',
    'chevron-right': '<path d="M9 6l6 6-6 6"/>',
    'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'close': '<path d="M6 6l12 12M18 6L6 18"/>',
    'lock': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    'download': '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    'file': '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    'print': '<path d="M7 9V3h10v6"/><path d="M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/>',
    'alert': '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V13M12 16.5v.01"/>',
    'info': '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.01"/>',
    'shield': '<path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6z"/>',
    'shield-check': '<path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
    'bell': '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    'card': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
    'landmark': '<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>',
    'eye': '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    'pen': '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    'refresh': '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    'mail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    'external': '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    'settings': '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    'notes': '<path d="M5 4h14v16H5z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    'desktop': '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    'phone': '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    'signal': '<path d="M4 18v-2M9 18v-5M14 18V9M19 18V5"/>',
    'battery': '<rect x="2" y="7" width="18" height="10" rx="2.5"/><path d="M22 11v2"/><rect x="4" y="9" width="12" height="6" rx="1" fill="currentColor" stroke="none"/>',
    'wifi': '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><path d="M12 19.5v.01"/>'
  };
  Kit.icon = function (name, cls) {
    return '<svg class="i' + (cls ? ' ' + cls : '') + '" aria-hidden="true" focusable="false"><use href="#i-' + name + '"></use></svg>';
  };
  function injectSprite() {
    if ($('#kit-sprite')) return;
    var s = '<svg id="kit-sprite" xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">';
    Object.keys(ICONS).forEach(function (k) { s += '<symbol id="i-' + k + '" viewBox="0 0 24 24">' + ICONS[k] + '</symbol>'; });
    s += '</svg>';
    doc.body.insertAdjacentHTML('afterbegin', s);
  }

  /* ------------------------------------------------------------------------
     Live announcer (screen readers)
     ------------------------------------------------------------------------ */
  var announcer;
  Kit.announce = function (msg) {
    if (!announcer) {
      announcer = el('<div class="sr-only" aria-live="polite" aria-atomic="true"></div>');
      doc.body.appendChild(announcer);
    }
    announcer.textContent = '';
    setTimeout(function () { announcer.textContent = msg; }, 30);
  };

  /* ------------------------------------------------------------------------
     Shell injection: host backdrop, phone status bar, brand bar, co-brand row
     ------------------------------------------------------------------------ */
  function buildHost(host) {
    if (!host || host.children.length) return;
    var p = C().facts ? C().facts.persona : { firstName: 'Jordan', initials: 'JR' };
    host.setAttribute('aria-hidden', 'true');
    host.setAttribute('inert', '');
    host.innerHTML =
      '<div class="host__nav">' +
        '<img class="host__logo" data-logo="host" alt="">' +
        '<div class="host__links"><span class="is-active">Dashboard</span><span>Alerts</span><span>Identity</span><span>Credit</span><span>Restoration</span></div>' +
        '<div class="host__user">' + Kit.icon('bell') + '<span class="host__avatar">' + esc(p.initials) + '</span></div>' +
      '</div>' +
      '<div class="host__main">' +
        '<div class="host__hero"><div><p class="host__eyebrow">LifeLock Advanced</p><h1 class="host__greet">Good afternoon, ' + esc(p.firstName) + '</h1><p>Your identity protection is on. No new alerts today.</p></div>' +
          '<div class="host__score"><b>3 of 4</b>protections on</div></div>' +
        '<div class="host__tiles">' +
          '<div class="host__tile"><div class="host__tile-icon">' + Kit.icon('shield-check') + '</div><h3>Identity Monitoring</h3><p>Watching your SSN, email and phone across the web.</p><span class="chip chip--success">' + Kit.icon('check', 'i--sm') + 'On</span></div>' +
          '<div class="host__tile"><div class="host__tile-icon">' + Kit.icon('card') + '</div><h3>Credit Monitoring</h3><p>Three-bureau alerts for new accounts and inquiries.</p><span class="chip chip--success">' + Kit.icon('check', 'i--sm') + 'On</span></div>' +
          '<div class="host__tile host__tile--new"><div class="host__tile-icon">' + Kit.icon('landmark') + '</div><h3>IRS Tax Monitoring</h3><p>Alerts about activity on your IRS tax records.</p><span class="btn btn--primary btn--sm">Turn on</span></div>' +
        '</div>' +
        '<div class="host__row"><div class="host__card"><h3>Recent activity</h3><div class="host__line" style="width:82%"></div><div class="host__line" style="width:64%"></div><div class="host__line" style="width:74%"></div></div>' +
          '<div class="host__card"><h3>Your plan</h3><div class="host__line" style="width:70%"></div><div class="host__line" style="width:50%"></div></div></div>' +
      '</div>';
  }

  function buildDeviceStatus(device) {
    if (!device || $('.device__status', device)) return;
    device.insertAdjacentHTML('afterbegin',
      '<div class="device__status" aria-hidden="true"><span>9:41</span><span class="device__island"></span>' +
      '<span class="device__status-icons">' + Kit.icon('signal', 'i--sm') + Kit.icon('wifi', 'i--sm') + Kit.icon('battery', 'i--lg') + '</span></div>');
  }

  function buildBrandbar(bar) {
    if (!bar || bar.children.length) return;
    var ui = C().ui || {};
    var showClose = bar.getAttribute('data-brandbar-close') !== 'false';
    bar.innerHTML =
      '<img class="pm__logo" data-logo="chrome" alt="LifeLock by Norton">' +
      '<div class="pm__brandbar-end"><span class="pill-secure">' + Kit.icon('lock', 'i--sm') + esc(ui.securedSession || 'Secured session') + '</span>' +
      (showClose ? '<button type="button" class="pm__close" data-kit-close aria-label="Close IRS Tax Monitoring setup">' + Kit.icon('close') + '</button>' : '') +
      '</div>';
  }

  function buildCobrand(row) {
    if (!row || $('.pm__feature', row)) return;
    var cb = (C().ui && C().ui.cobrand) || { feature: 'IRS Tax Monitoring', poweredBy: 'powered by' };
    row.insertAdjacentHTML('afterbegin',
      '<span class="pm__feature">' + esc(cb.feature) + '</span><span class="pm__dot" aria-hidden="true">·</span>' +
      '<span class="pm__powered">' + esc(cb.poweredBy) + ' <span class="tg-lockup"><span class="tg-mark" aria-hidden="true"></span>Tax Guardian<sup>®</sup></span></span>');
  }

  function ensureToastRegion() {
    var pm = product(); if (!pm) return null;
    var r = $('.toast-region', pm);
    if (!r) { r = el('<div class="toast-region" aria-live="polite" aria-atomic="false"></div>'); pm.appendChild(r); }
    return r;
  }

  function applyLogos() {
    var skin = root.getAttribute('data-skin') || 'll2026';
    var map = Kit.config.logos[skin] || Kit.config.logos.ll2026;
    $$('img[data-logo]').forEach(function (img) {
      var v = img.getAttribute('data-logo');
      if (map[v]) img.src = Kit.asset(map[v]);
    });
  }

  function resolveAssets(ctx) {
    $$('[data-asset-src]', ctx).forEach(function (n) { n.src = Kit.asset(n.getAttribute('data-asset-src')); });
    $$('[data-asset-href]', ctx).forEach(function (n) { n.href = Kit.asset(n.getAttribute('data-asset-href')); });
  }
  Kit.resolveAssets = resolveAssets;

  /* ------------------------------------------------------------------------
     Expanders: [data-expander] > button.exp__btn[aria-expanded] + .exp__panel
     ------------------------------------------------------------------------ */
  function expParts(x) {
    var btn = x.matches && x.matches('.exp__btn, [aria-expanded][aria-controls]') ? x : $('.exp__btn', x);
    if (!btn) return {};
    var panel = btn.getAttribute('aria-controls') ? doc.getElementById(btn.getAttribute('aria-controls')) : null;
    return { btn: btn, panel: panel };
  }
  function initExpanders(ctx) {
    $$('[data-expander]', ctx).forEach(function (x) {
      var btn = $('.exp__btn', x); var panel = $('.exp__panel', x);
      if (!btn || !panel) return;
      if (!panel.id) panel.id = nextId('exp');
      btn.setAttribute('aria-controls', panel.id);
      if (btn.tagName === 'BUTTON' && !btn.getAttribute('type')) btn.setAttribute('type', 'button');
      var open = x.hasAttribute('data-default-open') || btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      panel.hidden = !open;
    });
  }
  Kit.expander = {
    init: initExpanders,
    set: function (x, open) {
      x = $(x); if (!x) return;
      var p = expParts(x); if (!p.btn || !p.panel) return;
      p.btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      p.panel.hidden = !open;
      emit('expander', { open: open, expander: x }, p.btn);
    },
    toggle: function (x) { var p = expParts($(x)); if (p.btn) Kit.expander.set(x, p.btn.getAttribute('aria-expanded') !== 'true'); },
    openAll: function (ctx) { $$('[data-expander]', $(ctx) || product() || doc).forEach(function (x) { Kit.expander.set(x, true); }); },
    closeAll: function (ctx) { $$('[data-expander]', $(ctx) || product() || doc).forEach(function (x) { Kit.expander.set(x, false); }); },
    reset: function (ctx) { $$('[data-expander]', $(ctx) || product() || doc).forEach(function (x) { Kit.expander.set(x, x.hasAttribute('data-default-open')); }); }
  };
  /* Markup builder for expanders (used by renderers; handy for pages too). */
  Kit.expanderHTML = function (label, panelHTML, opts) {
    opts = opts || {};
    var id = nextId('exp');
    return '<div class="exp' + (opts.cls ? ' ' + opts.cls : '') + '" data-expander' + (opts.open ? ' data-default-open' : '') + '>' +
      '<button type="button" class="exp__btn" aria-expanded="' + (opts.open ? 'true' : 'false') + '" aria-controls="' + id + '">' +
      '<span class="exp__label">' + label + '</span>' + (opts.meta ? '<span class="exp__meta">' + opts.meta + '</span>' : '') +
      Kit.icon('chevron-down', 'exp__chev') + '</button>' +
      '<div class="exp__panel" id="' + id + '"' + (opts.open ? '' : ' hidden') + '>' + panelHTML + '</div></div>';
  };

  /* ------------------------------------------------------------------------
     Dialog manager
     Markup:
       <div class="dlg dlg--center|dlg--doc|dlg--sheet" id="X" hidden>
         <div class="dlg__backdrop" data-dialog-close></div>
         <div class="dlg__panel" role="dialog" aria-modal="true" aria-labelledby="X-title" tabindex="-1">...
     Open: Kit.dialog.open('X') or any [data-dialog-open="X"].
     Close: Kit.dialog.close(), Esc, backdrop click, any [data-dialog-close].
     ------------------------------------------------------------------------ */
  var stack = [];
  var quietFocus = false;
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function panelOf(dlg) { return $('.dlg__panel', dlg) || dlg; }
  function focusables(scope) { return $$(FOCUSABLE, scope).filter(function (n) { return !n.closest('[hidden]') && !n.closest('[inert]') && isVisible(n); }); }

  function applyInert() {
    var marked = $$('[data-kit-inert]');
    marked.forEach(function (n) { n.removeAttribute('inert'); n.removeAttribute('data-kit-inert'); });
    if (!stack.length) return;
    var top = stack[stack.length - 1].dlg;
    var container = top.parentElement;
    Array.prototype.forEach.call(container.children, function (child) {
      if (child === top || child.classList.contains('toast-region') || child.hasAttribute('inert')) return;
      child.setAttribute('inert', ''); child.setAttribute('data-kit-inert', '');
    });
  }

  Kit.dialog = {
    open: function (id, opts) {
      opts = opts || {};
      var dlg = $(typeof id === 'string' && id.charAt(0) !== '#' && id.charAt(0) !== '.' ? '#' + id : id);
      if (!dlg) { console.warn('[Kit] dialog not found:', id); return null; }
      if (stack.some(function (s) { return s.dlg === dlg; })) return dlg;
      var returnTo = opts.returnFocus || doc.activeElement;
      dlg.hidden = false;
      dlg.style.zIndex = String(50 + stack.length * 10);
      stack.push({ dlg: dlg, returnTo: returnTo });
      var pm = dlg.closest('.pm'); if (pm) pm.classList.add('pm--locked');
      applyInert();
      var panel = panelOf(dlg);
      if (!panel.hasAttribute('tabindex')) panel.setAttribute('tabindex', '-1');
      var body = $('.dlg__body', dlg); if (body) body.scrollTop = 0;
      if (!(opts.focus === false || quietFocus)) {
        var target = $('[data-autofocus]', panel) || panel;
        setTimeout(function () { target.focus({ preventScroll: true }); }, 10);
      }
      emit('dialog-open', { id: dlg.id }, dlg);
      return dlg;
    },
    close: function (id, opts) {
      opts = opts || {};
      if (!stack.length) return;
      var idx = stack.length - 1;
      if (id) {
        var d = $(typeof id === 'string' && id.charAt(0) !== '#' ? '#' + id : id);
        idx = stack.findIndex(function (s) { return s.dlg === d; });
        if (idx < 0) return;
      }
      var entry = stack.splice(idx, 1)[0];
      entry.dlg.hidden = true;
      applyInert();
      if (!stack.length) { $$('.pm--locked').forEach(function (n) { n.classList.remove('pm--locked'); }); }
      if (opts.restore !== false && entry.returnTo && doc.contains(entry.returnTo) && isVisible(entry.returnTo)) {
        entry.returnTo.focus({ preventScroll: true });
      }
      emit('dialog-close', { id: entry.dlg.id }, entry.dlg);
    },
    closeAll: function (opts) { while (stack.length) Kit.dialog.close(null, opts || { restore: false }); },
    isOpen: function (id) { return stack.some(function (s) { return !id || s.dlg.id === id; }); },
    top: function () { return stack.length ? stack[stack.length - 1].dlg : null; },
    /* Build a dialog element. Returns the .dlg element (appended to the product). */
    create: function (o) {
      o = o || {};
      var id = o.id || nextId('dlg');
      var existing = doc.getElementById(id);
      if (existing) return existing;
      var titleId = id + '-title';
      var variant = o.variant || 'center';
      var html =
        '<div class="dlg dlg--' + variant + '" id="' + id + '" hidden>' +
          '<div class="dlg__backdrop" data-dialog-close></div>' +
          '<div class="dlg__panel" role="dialog" aria-modal="true" aria-labelledby="' + titleId + '" tabindex="-1">' +
            '<div class="dlg__head"><div class="dlg__titles"><h2 class="dlg__title" id="' + titleId + '">' + esc(o.title || '') + '</h2>' +
              (o.subtitle ? '<p class="dlg__sub">' + esc(o.subtitle) + '</p>' : '') + '</div>' +
              '<button type="button" class="icon-btn" data-dialog-close aria-label="Close">' + Kit.icon('close') + '</button></div>' +
            (o.raw ? '' : '<div class="dlg__body"></div>') +
            (o.footer ? '<div class="dlg__foot">' + o.footer + '</div>' : '') +
          '</div></div>';
      var d = el(html);
      var host = $(o.container) || product() || doc.body;
      host.appendChild(d);
      var body = $('.dlg__body', d);
      if (body && o.body) { if (typeof o.body === 'string') body.innerHTML = o.body; else body.appendChild(o.body); }
      initExpanders(d); resolveAssets(d);
      return d;
    }
  };

  function onKeydown(e) {
    if (!stack.length) return;
    var top = stack[stack.length - 1].dlg;
    var inReviewer = e.target.closest && e.target.closest('.rt, .notes');
    if (e.key === 'Escape') {
      if (top.hasAttribute('data-static')) return;
      e.preventDefault(); Kit.dialog.close(); return;
    }
    if (e.key === 'Tab' && !inReviewer) {
      var panel = panelOf(top);
      var f = focusables(panel);
      if (!f.length) { e.preventDefault(); panel.focus(); return; }
      var first = f[0], last = f[f.length - 1];
      if (!panel.contains(doc.activeElement)) { e.preventDefault(); first.focus(); return; }
      if (e.shiftKey && (doc.activeElement === first || doc.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */
  Kit.toast = function (msg, opts) {
    opts = opts || {};
    var region = ensureToastRegion(); if (!region) return null;
    var tone = opts.tone || 'success';
    var icon = tone === 'error' ? 'alert' : tone === 'info' ? 'info' : 'check';
    var t = el('<div class="toast toast--' + tone + '" role="status"><span class="toast__icon">' + Kit.icon(icon) + '</span><span class="toast__msg"></span>' +
      '<button type="button" class="toast__close" aria-label="Dismiss">' + Kit.icon('close', 'i--sm') + '</button></div>');
    $('.toast__msg', t).textContent = msg;
    $('.toast__close', t).addEventListener('click', function () { t.remove(); });
    region.appendChild(t);
    var ms = opts.timeout === 0 ? 0 : (opts.timeout || 6000);
    if (ms) setTimeout(function () { if (t.parentNode) t.remove(); }, ms);
    return t;
  };
  Kit.toast.clear = function () { $$('.toast').forEach(function (t) { t.remove(); }); };

  /* ------------------------------------------------------------------------
     Buttons and busy state
     ------------------------------------------------------------------------ */
  Kit.button = {
    loading: function (btn, on, label) {
      btn = $(btn); if (!btn) return;
      var lab = $('.btn__label', btn);
      if (!lab) { btn.innerHTML = '<span class="spinner" aria-hidden="true"></span><span class="btn__label">' + btn.innerHTML + '</span>'; lab = $('.btn__label', btn); }
      if (!$('.spinner', btn)) btn.insertAdjacentHTML('afterbegin', '<span class="spinner" aria-hidden="true"></span>');
      if (on) {
        if (!btn.hasAttribute('data-kit-label')) btn.setAttribute('data-kit-label', lab.innerHTML);
        if (label) lab.textContent = label;
        btn.setAttribute('aria-busy', 'true'); btn.setAttribute('aria-disabled', 'true');
      } else {
        if (btn.hasAttribute('data-kit-label')) { lab.innerHTML = btn.getAttribute('data-kit-label'); btn.removeAttribute('data-kit-label'); }
        btn.removeAttribute('aria-busy'); btn.removeAttribute('aria-disabled');
      }
    }
  };
  /* Disable every control in scope (signing in progress). Restores exactly. */
  Kit.setBusy = function (scope, busy, opts) {
    scope = $(scope) || product(); opts = opts || {};
    if (!scope) return;
    $$('input, select, textarea, button', scope).forEach(function (n) {
      if (n.closest('.dlg') || n === $(opts.button)) return;
      if (busy) {
        if (!n.hasAttribute('data-kit-busy')) { n.setAttribute('data-kit-busy', n.disabled ? '1' : '0'); n.disabled = true; }
      } else if (n.hasAttribute('data-kit-busy')) {
        n.disabled = n.getAttribute('data-kit-busy') === '1'; n.removeAttribute('data-kit-busy');
      }
    });
    if (opts.button) Kit.button.loading(opts.button, busy, opts.label || (C().ui && C().ui.signing));
    /* Ending busy without naming the button still clears any loading button in scope. */
    if (!busy) $$('.btn[aria-busy="true"], .btn[data-kit-label]', scope).forEach(function (b) { Kit.button.loading(b, false); });
    if (busy) Kit.announce(opts.label || (C().ui && C().ui.signing) || 'Working');
    scope.toggleAttribute('aria-busy', !!busy);
  };

  /* ------------------------------------------------------------------------
     Signature field helper. Never auto-fills (Rev. Proc. 2013-14 §6.02(b)).
     ------------------------------------------------------------------------ */
  Kit.signature = {
    init: function (ctx) {
      var f = C().facts || {};
      $$('[data-signature]', ctx).forEach(function (s) {
        var input = $('.sig__input', s); if (!input) return;
        input.setAttribute('autocomplete', 'off');
        input.setAttribute('autocorrect', 'off');
        input.setAttribute('spellcheck', 'false');
        input.setAttribute('autocapitalize', 'words');
        if (!input.getAttribute('placeholder')) input.setAttribute('placeholder', (C().ui && C().ui.signature.placeholder) || 'Type your full legal name');
        input.value = '';
        $$('[data-sig-date]', s).forEach(function (d) { d.textContent = f.date || ''; if (d.tagName === 'TIME') d.setAttribute('datetime', f.dateISO || ''); });
      });
    },
    /* -> {valid, message, value}. Valid = a non-empty name of 2+ words. */
    validate: function (input) {
      input = $(input);
      var e = (C().ui && C().ui.errors) || {};
      var v = (input && input.value || '').trim().replace(/\s+/g, ' ');
      if (!v) return { valid: false, message: e.signatureEmpty || 'Type your full legal name to sign.', value: v };
      var words = v.split(' ').filter(function (w) { return /[A-Za-zÀ-ɏ]/.test(w); });
      if (words.length < 2) return { valid: false, message: e.signatureOneWord || 'Type your full legal name, including your first and last name.', value: v };
      return { valid: true, message: '', value: v };
    },
    /* For reviewer states ONLY (e.g. "in progress"). Never call on load. */
    set: function (input, value) { input = $(input); if (input) { input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); } },
    clear: function (input) { input = $(input); if (input) input.value = ''; }
  };

  /* ------------------------------------------------------------------------
     Validation + error summary (Login.gov style)
     ------------------------------------------------------------------------ */
  function errorSlot(input) {
    var box = input.closest('.cc, .sig, [data-field]') || input.parentElement;
    var slot = $('.cc__error', box) || $('.field-error', box);
    if (!slot) { slot = el('<p class="field-error" hidden></p>'); box.appendChild(slot); }
    if (!slot.id) slot.id = nextId('err');
    return { box: box, slot: slot };
  }
  function addDescribedBy(input, id) {
    var cur = tokens(input.getAttribute('aria-describedby'));
    if (cur.indexOf(id) < 0) cur.push(id);
    input.setAttribute('aria-describedby', cur.join(' '));
  }
  function setFieldError(input, message) {
    var s = errorSlot(input);
    input.setAttribute('aria-invalid', 'true');
    s.box.classList.add('is-error');
    s.slot.innerHTML = Kit.icon('alert') + '<span>' + esc(message) + '</span>';
    if (s.slot.classList.contains('cc__error')) s.slot.classList.add('field-error');
    s.slot.hidden = false;
    addDescribedBy(input, s.slot.id);
  }
  function clearFieldError(input) {
    input.removeAttribute('aria-invalid');
    var box = input.closest('.cc, .sig, [data-field]') || input.parentElement;
    if (box) box.classList.remove('is-error');
    var slot = box && ($('.cc__error', box) || $('.field-error', box));
    if (slot) { slot.hidden = true; slot.innerHTML = ''; }
  }
  function renderSummary(summary, errors, title) {
    if (!summary) return;
    var e = (C().ui && C().ui.errors) || {};
    var t = title || (errors.length === 1 ? e.summaryTitleOne : e.summaryTitle) || 'Please fix the following:';
    summary.setAttribute('tabindex', '-1');
    summary.setAttribute('role', 'alert');
    summary.innerHTML = Kit.icon('alert') + '<div><p class="err-summary__title">' + esc(t) + '</p><ul class="err-summary__list">' +
      errors.map(function (er) { return '<li><a href="#' + er.input.id + '" data-kit-focus="' + er.input.id + '">' + esc(er.message) + '</a></li>'; }).join('') +
      '</ul></div>';
    summary.hidden = false;
  }

  /* The error summary for a validation: the one in the same view ([data-state]
     block) as the first field, else the first one whose container is visible.
     Never a summary inside a hidden step. */
  function isRendered(n) { return !!(n && n.getClientRects().length); }
  function pickSummary(explicit, scope, firstInput) {
    if (explicit) return $(explicit);
    var all = $$('[data-error-summary]', scope);
    if (firstInput) {
      var view = firstInput.closest('[data-state]');
      var same = all.filter(function (s) { return view && view.contains(s) && isRendered(s.parentElement); })[0];
      if (same) return same;
    }
    return all.filter(function (s) { return isRendered(s.parentElement); })[0] || null;
  }

  Kit.form = {
    /* rules: { scope, checks:[{input, message}], signature, extra:[{input, test(), message}], summary, title, focus:true }
       Returns true when valid. On failure: marks each field, fills the summary,
       moves focus to the FIRST problem (DOM order). The button stays enabled. */
    validate: function (r) {
      r = r || {};
      var scope = $(r.scope) || product() || doc;
      var e = (C().ui && C().ui.errors) || {};
      var errors = [];
      (r.checks || []).forEach(function (c) {
        var input = $(c.input || c, scope) || $(c.input || c);
        if (input && !input.checked) errors.push({ input: input, message: c.message || e.checkbox, test: function () { return input.checked; } });
      });
      [].concat(r.signature || []).forEach(function (s) {
        var input = $(s, scope) || $(s);
        if (!input) return;
        var res = Kit.signature.validate(input);
        if (!res.valid) errors.push({ input: input, message: res.message, test: function () { return Kit.signature.validate(input).valid; } });
      });
      (r.extra || []).forEach(function (x) {
        var input = $(x.input, scope) || $(x.input);
        if (input && !x.test()) errors.push({ input: input, message: x.message, test: x.test });
      });
      Kit.form.clear(scope, { keepSummary: true });
      errors.forEach(function (er) { if (!er.input.id) er.input.id = nextId('field'); });
      errors.sort(function (a, b) { return a.input.compareDocumentPosition(b.input) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1; });
      var summary = pickSummary(r.summary, scope, errors.length ? errors[0].input : null);
      if (!errors.length) { if (summary) { summary.hidden = true; summary.innerHTML = ''; } return true; }
      errors.forEach(function (er) {
        setFieldError(er.input, er.message);
        var handler = function () {
          if (er.test()) {
            clearFieldError(er.input);
            er.input.removeEventListener('input', handler); er.input.removeEventListener('change', handler);
            if (summary) {
              var link = summary.querySelector('[data-kit-focus="' + er.input.id + '"]');
              if (link) link.parentElement.remove();
              if (!summary.querySelector('li')) { summary.hidden = true; }
            }
          }
        };
        er.input.addEventListener('input', handler); er.input.addEventListener('change', handler);
      });
      renderSummary(summary, errors, r.title);
      var first = errors[0].input;
      scrollToEl(first.closest('.cc, .sig') || first, first.closest('.pm__footer') ? 'nearest' : 'start');
      if (r.focus !== false) first.focus({ preventScroll: true });
      return false;
    },
    showErrors: function (list, opts) {
      opts = opts || {};
      var scope = $(opts.scope) || product() || doc;
      var errors = list.map(function (x) { var i = $(x.input); if (!i.id) i.id = nextId('field'); return { input: i, message: x.message }; });
      var summary = pickSummary(opts.summary, scope, errors.length ? errors[0].input : null);
      errors.forEach(function (er) { setFieldError(er.input, er.message); });
      renderSummary(summary, errors, opts.title);
      if (opts.focus) errors[0].input.focus();
    },
    clear: function (scope, opts) {
      scope = $(scope) || product() || doc; opts = opts || {};
      $$('[aria-invalid="true"]', scope).forEach(clearFieldError);
      $$('.is-error', scope).forEach(function (n) { n.classList.remove('is-error'); });
      if (!opts.keepSummary) $$('[data-error-summary]', scope).forEach(function (s) { s.hidden = true; s.innerHTML = ''; });
    }
  };

  /* ------------------------------------------------------------------------
     Print: prints just the given element (or HTML) via #kit-print.
     ------------------------------------------------------------------------ */
  Kit.print = function (what) {
    var holder = $('#kit-print');
    if (!holder) { holder = el('<div id="kit-print"></div>'); doc.body.appendChild(holder); }
    var node = $(what);
    holder.innerHTML = node ? node.outerHTML : String(what || '');
    $$('.exp__panel', holder).forEach(function (p) { p.hidden = false; });
    root.classList.add('kit-print-mode');
    var done = function () { root.classList.remove('kit-print-mode'); holder.innerHTML = ''; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    try { window.print(); } catch (err) { /* ignore */ }
    setTimeout(done, 1500);
  };

  /* ------------------------------------------------------------------------
     Renderers (all copy from window.CONTENT)
     ------------------------------------------------------------------------ */
  function blocksHTML(blocks) {
    return blocks.map(function (b) {
      if (b.p) return '<p>' + esc(b.p) + '</p>';
      if (b.ul) return '<ul>' + b.ul.map(function (li) { return '<li>' + esc(li) + '</li>'; }).join('') + '</ul>';
      if (b.h) return '<h4>' + esc(b.h) + '</h4>';
      return '';
    }).join('');
  }

  /* Full consent document, verbatim. opts: {showSource:true, recordTypes:true, title:true} */
  Kit.renderFullConsent = function (container, opts) {
    container = $(container); if (!container) return null;
    opts = opts || {};
    var fc = C().fullConsent;
    var summary = fc.summary.map(function (r) {
      var extra = '';
      if (r.recordTypes && opts.recordTypes !== false) {
        extra = '<table class="legal__types"><caption>' + esc(fc.recordTypesLabel) + '</caption><tbody>' +
          fc.recordTypes.map(function (t) { return '<tr><td>' + esc(t.name) + '</td><td>' + esc(t.code) + '</td></tr>'; }).join('') + '</tbody></table>';
      }
      return '<div class="legal__srow"><dt>' + esc(r.label) + '</dt><dd>' + esc(r.value) + extra + '</dd></div>';
    }).join('');
    var html = '<article class="legal" data-doc="full-consent">' +
      (opts.title === false ? '' : '<h2 class="legal__title">' + esc(fc.title) + '</h2>') +
      '<p class="legal__intro">' + esc(fc.intro) + '</p>' +
      '<dl class="legal__summary">' + summary + '</dl>' +
      fc.sections.map(function (s) { return '<section><h3>' + esc(s.heading) + '</h3>' + blocksHTML(s.blocks) + '</section>'; }).join('') +
      (opts.showSource === false ? '' : '<p class="legal__source">Verbatim text of the current Tax Guardian consent. Names and years filled in for this session: ' + esc(C().facts.recipient) + ', ' + esc(C().facts.taxYears) + '.</p>') +
      '</article>';
    container.innerHTML = html;
    return container.firstElementChild;
  };

  /* The 10 "Included record types" rows (verbatim) as a compact table. */
  Kit.renderRecordTypes = function (container) {
    container = $(container); if (!container) return null;
    var fc = C().fullConsent;
    container.innerHTML = '<table class="legal__types"><caption class="sr-only">' + esc(fc.recordTypesLabel) + '</caption><tbody>' +
      fc.recordTypes.map(function (t) { return '<tr><td>' + esc(t.name) + '</td><td>' + esc(t.code) + '</td></tr>'; }).join('') + '</tbody></table>';
    return container.firstElementChild;
  };

  /* E-SIGN terms, verbatim. opts: {extra:[{title, body, flag}]} appended (flag shows a chip). */
  Kit.renderEsignTerms = function (container, opts) {
    container = $(container); if (!container) return null;
    opts = opts || {};
    var pts = C().esignPoints.concat(opts.extra || []);
    container.innerHTML = '<ul class="esign-list" data-doc="esign">' + pts.map(function (p) {
      return '<li><b>' + esc(p.title) + '</b><p>' + esc(p.body) + '</p>' + (p.flag ? '<span class="chip chip--new flag-added">' + esc(p.flag) + '</span>' : '') + '</li>';
    }).join('') + '</ul>';
    return container.firstElementChild;
  };

  /* Records list grouped by transcript type.
     opts: {intro:true, expanded:false, includeOutOfScope:false, showStrength:false, headingLevel:3} */
  Kit.renderRecords = function (container, opts) {
    container = $(container); if (!container) return null;
    opts = opts || {};
    var c = C(); var ui = c.ui.records;
    var hl = opts.headingLevel || 3; var hl2 = Math.min(hl + 1, 6);
    var all = c.records.concat(opts.includeOutOfScope ? c.recordsOutOfScope : []);
    var groups = c.transcriptTypes.concat(opts.includeOutOfScope ? [{ id: 'none', name: 'Named in the consent text, not requested', tag: 'Not on the 8821' }] : []);
    function whyBlock(r) {
      if (!r.why) return '<p class="why">No rationale drafted. Research rates this out of scope.</p>';
      var s = '<p class="why">' + esc(r.why) + (r.why4980H ? ' ' + esc(r.why4980H) : '') + '</p>';
      if (opts.showStrength) s += '<p class="meta" style="margin:8px 0 0">Research rating: <b>' + esc(r.strength) + '</b>' + (r.weak ? ' (flag)' : '') + '</p>';
      return s;
    }
    var html = '<div class="records" data-doc="records">' + (opts.intro === false ? '' : '<p class="records__intro">' + esc(ui.intro) + '</p>');
    groups.forEach(function (g) {
      var head = all.filter(function (r) { return r.kind === 'transcript' && r.transcript === g.id; })[0];
      var rows = all.filter(function (r) { return r.kind === 'record' && r.transcript === g.id; });
      if (!head && !rows.length) return;
      html += '<section class="records__group" aria-labelledby="rg-' + g.id + '">' +
        '<div class="records__ghead"><p class="records__gkind">' + (g.id === 'none' ? 'Not requested' : 'Transcript type') + '</p><h' + hl + ' class="records__gtitle" id="rg-' + g.id + '">' + esc(g.name) + '</h' + hl + '>' +
        (head ? '<p class="records__gwhat">' + esc(head.what) + '</p>' + Kit.expanderHTML(esc(ui.whyLabel), whyBlock(head), { open: opts.expanded, cls: 'exp--bare' }) : '') +
        '</div>';
      if (rows.length) {
        html += '<ul class="records__list">' + rows.map(function (r) {
          return '<li class="rec" data-record="' + r.id + '"><div class="rec__top"><h' + hl2 + ' class="rec__name">' + esc(r.name) + '</h' + hl2 + '>' +
            '<span class="chips">' + r.forms.map(function (f) { return '<span class="chip">' + esc(f) + '</span>'; }).join('') + '<span class="chip chip--transcript">' + esc(g.tag) + '</span></span></div>' +
            '<p class="rec__what">' + esc(r.what) + '</p>' +
            Kit.expanderHTML(esc(ui.whyLabel), whyBlock(r), { open: opts.expanded }) + '</li>';
        }).join('') + '</ul>';
      }
      html += '</section>';
    });
    html += '</div>';
    container.innerHTML = html;
    initExpanders(container);
    return container.firstElementChild;
  };

  /* "Why LifeLock needs this" content (Concept E). DRAFT UX COPY. */
  Kit.renderWhyLifeLock = function (container) {
    container = $(container); if (!container) return null;
    var w = C().whyLifeLock;
    container.innerHTML = '<div class="stack stack-lg" data-doc="why-lifelock"><p>' + esc(w.intro) + '</p>' +
      '<ul class="ticks">' + w.purposes.map(function (p) { return '<li><b>' + esc(p.title) + '.</b> ' + esc(p.body) + '</li>'; }).join('') + '</ul>' +
      '<div><h3 class="h4">' + esc(w.sharedTitle) + '</h3><p style="margin:6px 0 0">' + esc(w.shared) + '</p></div>' +
      '<div class="callout">' + Kit.icon('info') + '<p>' + esc(w.caution) + '</p></div></div>';
    return container.firstElementChild;
  };

  function formPages(signed) {
    var f = C().facts.form8821; var s = signed ? f.signed : f.unsigned;
    return { pages: s.pages.map(Kit.asset), pdf: Kit.asset(s.pdf) };
  }
  function pageAlt(i, n, signed) {
    var p = C().facts.persona;
    if (i === 0) return 'IRS Form 8821, page 1 of ' + n + (signed ? ', signed' : ', not yet signed') + '. Taxpayer ' + p.name + ', ' + p.ssnMasked +
      '. Designee: Tax Guardian LLC (CAF 0315-71442R). Line 3: Income 1040, Separate assessment 1040 SEP, Civil penalty Sec 4980H CIV PEN, 2025 through 2029; Intermediate Service Provider box checked. Line 5 box not checked.';
    return 'IRS Form 8821, page ' + (i + 1) + ' of ' + n + '.';
  }

  /* 8821 SUMMARY (brief §0): the designed, plain-language card that stands in
     for the form during signing. The full form opens ONLY on request, through
     the "View Form 8821 (PDF)" button (opens Kit.openViewer).
     opts: {title, compact:false, headingLevel:3, linkLabel, why:true, viewButton:true, recordsLink:false}
     header:false drops the card's own title row, for hosts whose card already has a heading.
     recordsLink:true puts the screen's one "Records we'll check, and why" control
     (opens Kit.openRecords) on the records row, in place of its "Why?" link.
     viewButton:false omits the summary's own "View Form 8821 (PDF)" button, for
     hosts that already show one on the same screen (client feedback §0b.2:
     exactly one per screen). The records row is always one sentence
     (CONTENT.form8821Summary.recordsSentence); Line 3 codes live in the Details center. */
  Kit.render8821Summary = function (container, opts) {
    container = $(container); if (!container) return null;
    opts = opts || {};
    var s = C().form8821Summary; var hl = opts.headingLevel || 3;
    var rows = s.rows.map(function (r) {
      if (r.details === 'records' && s.recordsSentence) {
        var ctl = opts.recordsLink ? ' <button type="button" class="link f8821__records-link" data-open="records">' + esc((C().ui.records && C().ui.records.title) || 'Records we\'ll check, and why') + '</button>'
          : (opts.why !== false ? Kit.whyLinkHTML(r.details, null, 'Why? ' + r.label) : '');
        return '<div class="f8821__row"><dt>' + esc(r.label) + '</dt><dd>' + esc(s.recordsSentence) + ctl + '</dd></div>';
      }
      var v = r.items ? '<ul class="f8821__list">' + r.items.map(function (it) {
        return '<li><span class="f8821__item">' + esc(it.label) + '</span>' + (it.meta ? ' <span class="f8821__meta">' + esc(it.meta) + '</span>' : '') +
          (it.codes ? ' <span class="chips">' + it.codes.map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join('') + '</span>' : '') + '</li>';
      }).join('') + '</ul>' : esc(r.value);
      var w = (opts.why !== false && r.details) ? Kit.whyLinkHTML(r.details, null, 'Why? ' + r.label) : '';
      return '<div class="f8821__row"><dt>' + esc(r.label) + '</dt><dd>' + v + w + '</dd></div>';
    }).join('');
    container.innerHTML = '<section class="f8821' + (opts.compact ? ' f8821--compact' : '') + '" aria-labelledby="f8821-t-' + (++uid) + '" data-doc="8821-summary">' +
      (opts.header === false ? '<h' + hl + ' class="sr-only" id="f8821-t-' + uid + '">' + esc(opts.title || s.title) + '</h' + hl + '>' :
      '<div class="f8821__head"><span class="f8821__icon">' + Kit.icon('landmark') + '</span><div>' +
      '<h' + hl + ' class="f8821__title" id="f8821-t-' + uid + '">' + esc(opts.title || s.title) + '</h' + hl + '>' +
      '<p class="f8821__sub">' + esc(s.subtitle) + '</p></div></div>') +
      '<dl class="f8821__rows">' + rows + '</dl>' +
      '<p class="f8821__readonly">' + Kit.icon('lock') + '<span>' + esc(s.readOnly) + '</span></p>' +
      '<p class="f8821__line5">' + Kit.icon('info') + '<span>' + esc(s.line5) + (opts.why !== false && s.details ? ' ' + Kit.whyLinkHTML(s.details, null, 'Why? Earlier authorizations') : '') + '</span></p>' +
      (opts.viewButton === false ? '' :
      '<div class="f8821__foot"><button type="button" class="btn btn--secondary' + (opts.compact ? ' btn--sm' : '') + '" data-open="viewer">' + Kit.icon('file') + esc(opts.linkLabel || s.viewLabel) + '</button>' +
      '<span class="f8821__foot-note">' + esc(s.viewNote) + '</span></div>') +
      '</section>';
    return container.firstElementChild;
  };

  /* KEY TERMS (brief §9, FTC Avast order): recipient, data incl. SSN, purpose,
     duration, revocation. Always VISIBLE on the first layer: render it inside a
     consent card (.cc__terms) or on the screen, never inside an expander.
     opts: {only:['recipient','data',...], cls, why:true} (why:false hides the Why? links) */
  Kit.renderKeyTerms = function (container, opts) {
    container = $(container); if (!container) return null;
    opts = opts || {};
    var terms = C().keyTerms.filter(function (t) { return !opts.only || opts.only.indexOf(t.id) >= 0; });
    var al = (C().details && C().details.aliases) || {}, seen = {};
    container.innerHTML = '<dl class="terms' + (opts.cls ? ' ' + opts.cls : '') + '" data-doc="key-terms">' +
      terms.map(function (t) {
        /* One "Why?" per Details section (§0b.2: no duplicate controls): later terms that
           point at the same section get none. */
        var sec = t.details && (al[t.details] || t.details), dup = sec && seen[sec]; if (sec) seen[sec] = true;
        var w = (opts.why !== false && t.details && !dup) ? ' ' + Kit.whyLinkHTML(t.details, null, 'Why? ' + t.label) : '';
        return '<div class="terms__row" data-term="' + t.id + '"><dt>' + esc(t.label) + '</dt><dd>' + esc(t.value) + w + '</dd></div>'; }).join('') + '</dl>';
    return container.firstElementChild;
  };

  /* ------------------------------------------------------------------------
     Built-in dialogs (created on first use inside the product card)
     ------------------------------------------------------------------------ */
  function builtIn(id, make) { var d = doc.getElementById(id); if (!d) d = make(); return d; }

  Kit.openRecords = function (opts) {
    opts = opts || {};
    var ui = C().ui.records;
    var d = builtIn('kit-records', function () {
      var dl = Kit.dialog.create({ id: 'kit-records', variant: 'doc', title: opts.title || ui.title, subtitle: ui.readOnly,
        footer: '<div class="actions actions--end"><button type="button" class="btn btn--primary" data-dialog-close>Done</button></div>' });
      Kit.renderRecords($('.dlg__body', dl), opts);
      return dl;
    });
    if (opts.expanded) Kit.expander.openAll(d);
    return Kit.dialog.open(d, opts);
  };

  Kit.openFullConsent = function (opts) {
    opts = opts || {};
    var ui = C().ui.fullConsent;
    var d = builtIn('kit-consent', function () {
      var dl = Kit.dialog.create({ id: 'kit-consent', variant: 'doc', title: opts.title || ui.title, subtitle: 'Consent to Use and Disclosure of Tax Return Information',
        footer: '<div class="actions actions--split"><button type="button" class="btn btn--secondary" data-kit-print="#kit-consent .legal">' + Kit.icon('print') + esc(ui.print) + '</button>' +
          '<button type="button" class="btn btn--primary" data-dialog-close>Close</button></div>' });
      Kit.renderFullConsent($('.dlg__body', dl), opts);
      return dl;
    });
    return Kit.dialog.open(d, opts);
  };

  Kit.openEsignTerms = function (opts) {
    opts = opts || {};
    var ui = C().ui.esign;
    var d = builtIn('kit-esign', function () {
      var dl = Kit.dialog.create({ id: 'kit-esign', variant: 'doc', title: opts.title || ui.title, subtitle: ui.intro,
        footer: '<div class="actions actions--split"><button type="button" class="btn btn--secondary" data-kit-print="#kit-esign .esign-list">' + Kit.icon('print') + 'Print or save</button>' +
          '<button type="button" class="btn btn--primary" data-dialog-close>Close</button></div>' });
      Kit.renderEsignTerms($('.dlg__body', dl), opts);
      return dl;
    });
    return Kit.dialog.open(d, opts);
  };

  Kit.openWhyLifeLock = function (opts) {
    opts = opts || {};
    var w = C().whyLifeLock;
    var d = builtIn('kit-why', function () {
      var dl = Kit.dialog.create({ id: 'kit-why', variant: 'sheet', title: opts.title || w.title,
        footer: '<div class="actions"><button type="button" class="btn btn--primary btn--block" data-dialog-close>Got it</button></div>' });
      Kit.renderWhyLifeLock($('.dlg__body', dl));
      return dl;
    });
    return Kit.dialog.open(d, opts);
  };

  /* Print (or Save as PDF) the verbatim consent without opening a dialog. */
  Kit.printFullConsent = function () {
    var tmp = doc.createElement('div');
    Kit.renderFullConsent(tmp);
    Kit.print(tmp.firstElementChild);
  };

  /* 8821 viewer. opts: {pages:[...], pdf, signed, title, subtitle, page:1, zoom:'fit'|'actual'} */
  Kit.openViewer = function (opts) {
    opts = opts || {};
    var ui = C().ui.viewer;
    var base = formPages(opts.signed);
    var pages = (opts.pages || base.pages).map(Kit.asset);
    var pdf = Kit.asset(opts.pdf || base.pdf);
    var d = builtIn('kit-viewer', function () {
      var dl = Kit.dialog.create({ id: 'kit-viewer', variant: 'doc', title: ui.title, subtitle: ui.subtitleUnsigned, raw: true });
      $('.dlg__panel', dl).insertAdjacentHTML('beforeend',
        '<div class="viewer" data-zoom="fit" style="display:flex;flex-direction:column;flex:1 1 auto;min-height:0">' +
          '<div class="viewer__bar">' +
            '<div class="viewer__pager" role="group" aria-label="Pages">' +
              '<button type="button" class="icon-btn" data-viewer-prev aria-label="Previous page">' + Kit.icon('chevron-left') + '</button>' +
              '<span class="viewer__count" aria-live="polite"></span>' +
              '<button type="button" class="icon-btn" data-viewer-next aria-label="Next page">' + Kit.icon('chevron-right') + '</button>' +
            '</div>' +
            '<div class="seg" role="group" aria-label="Zoom"><button type="button" data-viewer-zoom="fit" aria-pressed="true">' + esc(ui.fit) + '</button><button type="button" data-viewer-zoom="actual" aria-pressed="false">' + esc(ui.actual) + '</button></div>' +
            '<a class="btn btn--secondary btn--sm" data-viewer-dl download>' + Kit.icon('download') + '<span class="viewer__dl-label">' + esc(ui.download) + '</span><span class="sr-only"> (PDF)</span></a>' +
          '</div>' +
          '<div class="viewer__canvas" tabindex="0" role="region" aria-label="Form page"><img class="viewer__page" alt=""></div>' +
        '</div>');
      dl.addEventListener('click', function (e) {
        var v = dl._viewer; if (!v) return;
        if (e.target.closest('[data-viewer-prev]')) showPage(dl, v.page - 1);
        else if (e.target.closest('[data-viewer-next]')) showPage(dl, v.page + 1);
        var z = e.target.closest('[data-viewer-zoom]');
        if (z) setZoom(dl, z.getAttribute('data-viewer-zoom'));
      });
      return dl;
    });
    d._viewer = { pages: pages, pdf: pdf, page: 1, signed: !!opts.signed };
    $('.dlg__title', d).textContent = opts.title || ui.title;
    var sub = $('.dlg__sub', d); if (sub) sub.textContent = opts.subtitle || (opts.signed ? ui.subtitleSigned : ui.subtitleUnsigned);
    var dlA = $('[data-viewer-dl]', d); dlA.href = pdf;
    dlA.setAttribute('download', pdf.split('/').pop());
    setZoom(d, opts.zoom || 'fit');
    showPage(d, opts.page || 1);
    return Kit.dialog.open(d, opts);
  };
  function showPage(d, n) {
    var v = d._viewer; var N = v.pages.length;
    n = Math.max(1, Math.min(N, n)); v.page = n;
    var img = $('.viewer__page', d);
    img.src = v.pages[n - 1]; img.alt = pageAlt(n - 1, N, v.signed);
    $('.viewer__count', d).textContent = (C().ui.viewer.page || 'Page') + ' ' + n + ' of ' + N;
    $('[data-viewer-prev]', d).disabled = n === 1;
    $('[data-viewer-next]', d).disabled = n === N;
    $('.viewer__canvas', d).setAttribute('aria-label', 'Form 8821 page ' + n + ' of ' + N);
    $('.viewer__canvas', d).scrollTop = 0;
  }
  function setZoom(d, z) {
    $('.viewer', d).setAttribute('data-zoom', z);
    $$('[data-viewer-zoom]', d).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-viewer-zoom') === z ? 'true' : 'false'); });
  }


  /* ------------------------------------------------------------------------
     DETAILS CENTER (brief §0a, the detail path)
     Kit.openDetails('records') opens the full-height subpage at a section.
     Built from CONTENT.details (schema in README). Contextual "Why?" links:
       Kit.whyLinkHTML('records', 'Why these records?')  or
       <button type="button" class="why-link" data-details="records">Why?</button>
     Entry point: <button class="details-entry" data-details="">…</button>
     ------------------------------------------------------------------------ */
  function detailsBlockHTML(b) {
    switch (b.type) {
      case 'p': return '<p>' + esc(b.text) + '</p>';
      case 'list': var tag = b.ordered ? 'ol' : 'ul'; return '<' + tag + '>' + b.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</' + tag + '>';
      case 'why': return '<aside class="dc-why"><span class="dc-why__icon">' + Kit.icon('info') + '</span><div><p class="dc-why__title">' + esc(b.title || 'Why') + '</p><p>' + esc(b.text) + '</p></div></aside>';
      case 'confirm': return '<aside class="dc-confirm" data-reviewer-only><span class="dc-confirm__label">To confirm</span><p>' + esc(b.text) + '</p></aside>';
      case 'faq': return '<div class="dc-faq">' + (b.items || [{ q: b.q, a: b.a }]).map(function (it) {
          var a = [].concat(it.a).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
          return Kit.expanderHTML(esc(it.q), a);
        }).join('') + '</div>';
      case 'table': return '<div class="dc-table-wrap"><table class="dc-table' + (b.head && b.head.length > 2 ? ' dc-table--stack' : '') + '">' + (b.caption ? '<caption>' + esc(b.caption) + '</caption>' : '') +
          (b.head ? '<thead><tr>' + b.head.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead>' : '') +
          '<tbody>' + b.rows.map(function (r) { return '<tr>' + r.map(function (c, i) { var lab = b.head && b.head[i] ? ' data-label="' + esc(b.head[i]) + '"' : ''; return i === 0 ? '<th scope="row"' + lab + '>' + esc(c) + '</th>' : '<td' + lab + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      default: return '<div data-dc-embed="' + esc(b.type) + '"></div>';
    }
  }
  /* Consecutive {type:'faq', q, a} blocks become one accordion group. */
  function mergeFaq(blocks) {
    var out = [];
    blocks.forEach(function (b) {
      if (b.type === 'faq') {
        var items = b.items || [{ q: b.q, a: b.a }];
        var last = out[out.length - 1];
        if (last && last.type === 'faq') last.items = last.items.concat(items); else out.push({ type: 'faq', items: items.slice() });
      } else out.push(b);
    });
    return out;
  }
  function detailsId(id) {
    if (!id) return '';
    var al = (C().details && C().details.aliases) || {};
    return doc.getElementById('dc-' + id) || !al[id] ? id : al[id];
  }
  Kit.detailsId = detailsId;
  function fillEmbeds(scope) {
    $$('[data-dc-embed]', scope).forEach(function (n) {
      var t = n.getAttribute('data-dc-embed');
      if (t === 'records') Kit.renderRecords(n, { intro: false, headingLevel: 4 });
      else if (t === 'full-consent') Kit.renderFullConsent(n);
      else if (t === 'esign') Kit.renderEsignTerms(n);
      else if (t === 'form8821') Kit.render8821Summary(n, { headingLevel: 4, why: false, viewButton: false });   /* the Details center has its own View button (dc-end) */
      else if (t === 'key-terms') Kit.renderKeyTerms(n, { why: false });
      else if (t === 'why-lifelock') Kit.renderWhyLifeLock(n);
    });
  }
  function buildDetails() {
    var d = C().details; var ui = C().ui;
    var dl = Kit.dialog.create({ id: 'kit-details', variant: 'details', title: d.title, raw: true });
    var head = $('.dlg__head', dl);
    head.insertAdjacentHTML('afterbegin', '<button type="button" class="btn btn--quiet btn--sm dc-back" data-dialog-close>' + Kit.icon('arrow-left') + esc(ui.backToSigning || 'Back to signing') + '</button>');
    $('.dlg__titles', head).classList.add('sr-only-mobile');
    var nav = '<nav class="dc-nav" aria-label="Sections"><ol>' + d.sections.map(function (s) {
      return '<li><a href="#dc-' + s.id + '" data-dc-goto="' + s.id + '">' + esc(s.title) + '</a></li>'; }).join('') + '</ol></nav>';
    var secs = d.sections.map(function (s) {
      return '<section class="dc-sec" id="dc-' + s.id + '" aria-labelledby="dc-' + s.id + '-h"><h3 class="dc-sec__title" id="dc-' + s.id + '-h" tabindex="-1">' + esc(s.title) + '</h3>' +
        (s.summary ? '<p class="dc-sec__summary">' + esc(s.summary) + '</p>' : '') +
        '<div class="dc-sec__body">' + mergeFaq(s.blocks).map(detailsBlockHTML).join('') + '</div></section>';
    }).join('');
    $('.dlg__panel', dl).insertAdjacentHTML('beforeend',
      '<div class="dlg__body dc-body"><div class="dc">' + nav + '<div class="dc-main">' + (d.intro ? '<p class="dc-intro">' + esc(d.intro) + '</p>' : '') + secs +
      '<div class="dc-end"><button type="button" class="btn btn--secondary" data-open="viewer">' + Kit.icon('file') + 'View Form 8821 (PDF)</button>' +
      '<button type="button" class="btn btn--primary" data-dialog-close>' + Kit.icon('arrow-left') + esc(ui.backToSigning || 'Back to signing') + '</button></div></div></div></div>');
    fillEmbeds(dl); initExpanders(dl);
    var body = $('.dc-body', dl);
    body.addEventListener('scroll', function () { spy(dl); }, { passive: true });
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { body.addEventListener(ev, function () { dl._target = null; }, { passive: true }); });
    return dl;
  }
  function spy(dl) {
    var body = $('.dc-body', dl); var top = body.getBoundingClientRect().top;
    var cur = null;
    $$('.dc-sec', dl).forEach(function (s) { if (s.getBoundingClientRect().top - top < 120) cur = s.id; });
    if (!cur) { var f = $('.dc-sec', dl); cur = f && f.id; }
    /* Near the end the last sections can't reach the top: keep the requested one. */
    var tgt = dl._target && doc.getElementById('dc-' + dl._target);
    if (tgt) { var tt = tgt.getBoundingClientRect().top - top; if (tt >= -8 && tt < body.clientHeight - 40) cur = tgt.id; else dl._target = null; }
    $$('.dc-nav a', dl).forEach(function (a) {
      var on = a.getAttribute('href') === '#' + cur;
      if (on) { a.setAttribute('aria-current', 'true'); if (root.getAttribute('data-viewport') === 'mobile') { var nv = a.closest('.dc-nav'); nv.scrollLeft = a.offsetLeft - 16; } }
      else a.removeAttribute('aria-current');
    });
  }
  Kit.detailsGoto = function (id, opts) {
    var dl = doc.getElementById('kit-details'); if (!dl) return;
    id = detailsId(id);
    var body = $('.dc-body', dl); var sec = id && doc.getElementById('dc-' + id);
    dl._target = sec ? id : null;
    if (!sec) { body.scrollTop = 0; spy(dl); return; }
    var navH = root.getAttribute('data-viewport') === 'mobile' ? ($('.dc-nav', dl).offsetHeight + 8) : 0;
    var y = sec.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - navH - 8;
    var smooth = opts && opts.smooth && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    body.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
    spy(dl);
    if (!(opts && opts.focus === false) && !quietFocus) $('.dc-sec__title', sec).focus({ preventScroll: true });
    else if (!dl.contains(doc.activeElement) && !(doc.activeElement && doc.activeElement.closest('.rt'))) $('.dlg__panel', dl).focus({ preventScroll: true });
  };
  Kit.openDetails = function (section, opts) {
    opts = opts || {};
    var dl = builtIn('kit-details', buildDetails);
    var quiet = quietFocus;
    Kit.dialog.open(dl, { returnFocus: opts.returnFocus, focus: section ? false : opts.focus });
    setTimeout(function () { Kit.detailsGoto(section, { focus: !!section && !quiet }); }, 20);
    return dl;
  };
  /* Round 4: icon-only info button (no visible "Why?" text). The accessible name and tooltip say what it explains. */
  Kit.whyLinkHTML = function (section, label, srLabel) {
    var name = String(srLabel || label || 'More information').replace(/^Why\?\s*/, '');
    name = name ? 'More about ' + name.charAt(0).toLowerCase() + name.slice(1) : 'More information';
    return '<button type="button" class="why-link" data-details="' + esc(section) + '" aria-label="' + esc(name) + '" title="' + esc(name) + '">' +
      Kit.icon('info') + '</button>';
  };
  Kit.detailsEntryHTML = function (section) {
    var e = (C().ui && C().ui.detailsEntry) || { title: 'See every detail', sub: '' };
    return '<button type="button" class="details-entry" data-details="' + esc(section || '') + '"><span class="details-entry__icon">' + Kit.icon('notes') + '</span>' +
      '<span class="details-entry__text"><span class="details-entry__title">' + esc(e.title) + '</span><span class="details-entry__sub">' + esc(e.sub) + '</span></span>' + Kit.icon('chevron-right') + '</button>';
  };

  /* ------------------------------------------------------------------------
     Stepper helper: Kit.stepper(ol, index) (0-based current step)
     ------------------------------------------------------------------------ */
  Kit.stepper = function (ol, current) {
    ol = $(ol); if (!ol) return;
    $$('.stepper__item', ol).forEach(function (li, i) {
      var st = i < current ? 'done' : i === current ? 'current' : 'todo';
      li.setAttribute('data-status', st);
      if (st === 'current') li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      var sr = $('.stepper__sr', li);
      if (sr) sr.textContent = st === 'done' ? ' (completed)' : st === 'current' ? ' (current step)' : '';
    });
  };

  /* ------------------------------------------------------------------------
     Word count: Kit.countWords(el) counts VISIBLE words.
     <span data-wordcount="#selector"></span> is refreshed on every state.
     ------------------------------------------------------------------------ */
  Kit.countWords = function (target) {
    var n = $(target); if (!n) return 0;
    var t = (n.innerText || '').replace(/[·•×]/g, ' ').trim();
    return t ? t.split(/\s+/).filter(function (w) { return /[A-Za-z0-9]/.test(w); }).length : 0;
  };
  function refreshWordCounts() {
    $$('[data-wordcount]').forEach(function (out) { out.textContent = String(Kit.countWords(out.getAttribute('data-wordcount'))); });
  }
  Kit.refreshWordCounts = refreshWordCounts;

  /* ------------------------------------------------------------------------
     States
     ------------------------------------------------------------------------ */
  var states = [];
  var stateHandlers = {};
  var resetFn = null;
  var current = null;

  Kit.registerStates = function (list, opts) {
    states = list.slice(); opts = opts || {};
    if (opts.reset) resetFn = opts.reset;
    populateStateSelect();
  };
  Kit.onState = function (id, fn) { (stateHandlers[id] = stateHandlers[id] || []).push(fn); };
  Kit.getState = function () { return current; };
  Kit.states = function () { return states.slice(); };

  /* Default reset: returns the product to pristine. Pages add their own via reset(). */
  Kit.resetUI = function () {
    var pm = product(); if (!pm) return;
    Kit.dialog.closeAll({ restore: false });
    Kit.toast.clear();
    Kit.setBusy(pm, false);
    $$('[aria-busy="true"]', pm).forEach(function (b) { if (b.classList.contains('btn')) Kit.button.loading(b, false); });
    Kit.form.clear(pm);
    $$('input[type="checkbox"], input[type="radio"]', pm).forEach(function (i) { if (!i.hasAttribute('data-keep')) i.checked = false; });
    $$('.sig__input, input[data-clear]', pm).forEach(function (i) { i.value = ''; });
    Kit.expander.reset(pm);
    $$('.pm__body, .dlg__body', pm).forEach(function (b) { b.scrollTop = 0; });
  };

  /* Kit.setState(id, {reset:true}) shows [data-state~=view], runs handlers.
     state = {id, label, group?, view?, enter?(Kit, state)} */
  Kit.setState = function (id, opts) {
    opts = opts || {};
    var st = states.filter(function (s) { return s.id === id; })[0] || states[0];
    if (!st) return;
    current = st.id;
    var view = st.view || st.id;
    Kit.dialog.closeAll({ restore: false });
    if (opts.reset !== false) {
      Kit.resetUI();
      if (resetFn) resetFn(st);
    }
    showView(view);
    root.setAttribute('data-kit-state', st.id);
    $$('[data-note-state]').forEach(function (n) {
      var t = tokens(n.getAttribute('data-note-state'));
      n.hidden = !(t.indexOf(st.id) >= 0 || t.indexOf(view) >= 0);
    });
    var sel = $('[data-rt-state]'); if (sel) sel.value = st.id;
    writeHash();
    var prevQuiet = quietFocus; quietFocus = !!opts.quiet;
    try {
      if (st.enter) st.enter(Kit, st);
      (stateHandlers[st.id] || []).forEach(function (fn) { fn(Kit, st); });
      (stateHandlers['*'] || []).forEach(function (fn) { fn(Kit, st); });
    } finally { quietFocus = prevQuiet; }
    refreshWordCounts();
    emit('state', { id: st.id, view: view });
  };
  /* In-flow navigation (e.g. Continue -> step 2) that KEEPS user input. */
  Kit.go = function (id) {
    /* Navigating ends any busy state (e.g. signing -> receipt), so the next view's controls work. */
    var pm = product(); if (pm && (pm.hasAttribute('aria-busy') || $('[data-kit-busy]', pm))) Kit.setBusy(pm, false);
    Kit.setState(id, { reset: false });
  };
  function showView(view) {
    $$('[data-state]').forEach(function (n) { if (n === root) return; n.hidden = tokens(n.getAttribute('data-state')).indexOf(view) < 0; });
    root.setAttribute('data-kit-view', view);
    var body = $('.pm__body'); if (body) body.scrollTop = 0;
  }
  Kit.showView = showView;

  /* ------------------------------------------------------------------------
     Toolbar: skin, viewport, notes, state select, hash deep links
     ------------------------------------------------------------------------ */
  Kit.setSkin = function (skin) {
    if (!Kit.config.skins.some(function (s) { return s.id === skin; })) skin = 'll2026';
    root.setAttribute('data-skin', skin);
    $$('[data-rt-skin]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-rt-skin') === skin ? 'true' : 'false'); });
    applyLogos(); writeHash(); emit('skin', { skin: skin });
  };
  Kit.setViewport = function (vp) {
    vp = vp === 'mobile' ? 'mobile' : 'desktop';
    root.setAttribute('data-viewport', vp);
    $$('[data-rt-vp]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-rt-vp') === vp ? 'true' : 'false'); });
    placeFooters(vp);
    writeHash(); emit('viewport', { viewport: vp });
  };
  /* Footers always flow at the end of the body (round 2: no sticky signature). */
  function placeFooters(vp) {
    $$('.pm').forEach(function (pm) {
      var body = $('.pm__body', pm); if (!body) return;
      $$('.pm__footer', pm).forEach(function (f) {
        /* Round 2 (§0c.2): no sticky footers anywhere. Any .pm__footer flows at the end of the body. */
        if (f.parentElement !== body) body.appendChild(f);
        else if (false) {
          var after = body; while (after.nextElementSibling && after.nextElementSibling.classList.contains('pm__footer')) after = after.nextElementSibling;
          after.insertAdjacentElement('afterend', f);
        }
      });
    });
  }
  Kit.setNotes = function (open, persist) {
    var panel = $('aside[data-notes], .notes[data-notes]') || $('#notes');
    if (panel) panel.hidden = !open;
    root.setAttribute('data-kit-notes', open ? 'open' : 'closed');   /* drives [data-reviewer-only] */
    $$('[data-rt-notes]').forEach(function (b) { b.setAttribute('aria-pressed', open ? 'true' : 'false'); b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    if (persist !== false) { try { localStorage.setItem(Kit.config.storageKey, open ? '1' : '0'); } catch (e) { /* storage unavailable */ } }
    writeHash();
  };

  function populateStateSelect() {
    var sel = $('[data-rt-state]'); if (!sel) return;
    sel.innerHTML = '';
    var groups = {}; var order = [];
    states.forEach(function (s) { var g = s.group || ''; if (!groups[g]) { groups[g] = []; order.push(g); } groups[g].push(s); });
    order.forEach(function (g) {
      var parent = sel;
      if (g) { parent = doc.createElement('optgroup'); parent.label = g; sel.appendChild(parent); }
      groups[g].forEach(function (s) { var o = doc.createElement('option'); o.value = s.id; o.textContent = s.label || s.id; parent.appendChild(o); });
    });
    if (current) sel.value = current;
  }

  var writingHash = false;
  function writeHash() {
    if (!Kit._ready) return;
    var parts = [];
    if (current) parts.push('state=' + encodeURIComponent(current));
    parts.push('vp=' + (root.getAttribute('data-viewport') || 'desktop'));
    parts.push('skin=' + (root.getAttribute('data-skin') || 'll2026'));
    var notes = $('aside[data-notes], .notes[data-notes]') || $('#notes');
    if (notes && !notes.hidden) parts.push('notes=1');
    var h = '#' + parts.join('&');
    if (location.hash !== h) { writingHash = true; history.replaceState(null, '', h); writingHash = false; }
  }
  function readHash() {
    var out = {};
    location.hash.replace(/^#/, '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) out[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); });
    return out;
  }
  function applyHash(first) {
    var h = readHash();
    if (h.skin) Kit.setSkin(h.skin);
    if (h.vp) Kit.setViewport(h.vp);
    if (h.notes) Kit.setNotes(h.notes === '1', false);
    if (h.state && h.state !== current) Kit.setState(h.state, { quiet: true });
    else if (first && !current) Kit.setState((Kit._initOpts && Kit._initOpts.defaultState) || (states[0] && states[0].id), { quiet: true });
  }

  function wireToolbar(opts) {
    var t = $('[data-rt-title]'); if (t && opts.title) t.textContent = opts.title;
    var sel = $('[data-rt-state]');
    if (sel) sel.addEventListener('change', function () { Kit.setState(sel.value, { quiet: true }); });
    var step = function (d) {
      var i = states.findIndex(function (s) { return s.id === current; });
      var n = states[(i + d + states.length) % states.length]; if (n) Kit.setState(n.id, { quiet: true });
    };
    $$('[data-rt-prev]').forEach(function (b) { b.addEventListener('click', function () { step(-1); }); });
    $$('[data-rt-next]').forEach(function (b) { b.addEventListener('click', function () { step(1); }); });
    $$('[data-rt-vp]').forEach(function (b) { b.addEventListener('click', function () { Kit.setViewport(b.getAttribute('data-rt-vp')); }); });
    $$('[data-rt-skin]').forEach(function (b) { b.addEventListener('click', function () { Kit.setSkin(b.getAttribute('data-rt-skin')); }); });
    $$('[data-rt-notes]').forEach(function (b) {
      b.addEventListener('click', function () { var p = $('aside[data-notes], .notes[data-notes]') || $('#notes'); Kit.setNotes(p ? p.hidden : true); });
    });
    $$('[data-notes-close]').forEach(function (b) { b.addEventListener('click', function () { Kit.setNotes(false); var tb = $('[data-rt-notes]'); if (tb) tb.focus(); }); });
  }

  /* ------------------------------------------------------------------------
     Delegated clicks
     ------------------------------------------------------------------------ */
  function onClick(e) {
    var t = e.target;
    var x;
    if ((x = t.closest('[data-dialog-close]'))) {
      var d = x.closest('.dlg');
      if (d) Kit.dialog.close(d); else Kit.dialog.close();
      return;
    }
    if ((x = t.closest('[data-dialog-open]'))) { e.preventDefault(); Kit.dialog.open(x.getAttribute('data-dialog-open'), { returnFocus: x }); return; }
    if ((x = t.closest('.exp__btn[aria-controls]'))) { var ex = x.closest('[data-expander]') || x; Kit.expander.set(ex, x.getAttribute('aria-expanded') !== 'true'); return; }
    if ((x = t.closest('[data-open]'))) {
      e.preventDefault();
      var what = x.getAttribute('data-open'); var o = { returnFocus: x };
      if (what === 'records') Kit.openRecords(o);
      else if (what === 'consent') Kit.openFullConsent(o);
      else if (what === 'esign') Kit.openEsignTerms(o);
      else if (what === 'viewer') Kit.openViewer(o);
      else if (what === 'viewer-signed') { o.signed = true; Kit.openViewer(o); }
      else if (what === 'why-lifelock') Kit.openWhyLifeLock(o);
      else if (what === 'print-consent') Kit.printFullConsent();
      else if (what === 'details') Kit.openDetails('', o);
      return;
    }
    if ((x = t.closest('[data-dc-goto]'))) { e.preventDefault(); Kit.detailsGoto(x.getAttribute('data-dc-goto'), { smooth: true }); return; }
    if ((x = t.closest('[data-details]'))) { e.preventDefault(); Kit.openDetails(x.getAttribute('data-details'), { returnFocus: x }); return; }
    if ((x = t.closest('[data-kit-print]'))) { Kit.print(x.getAttribute('data-kit-print')); return; }
    if ((x = t.closest('[data-kit-focus]'))) {
      e.preventDefault();
      var f = doc.getElementById(x.getAttribute('data-kit-focus'));
      if (f) { scrollToEl(f.closest('.cc, .sig') || f, 'start'); f.focus({ preventScroll: true }); }
      return;
    }
    if ((x = t.closest('[data-goto]'))) { e.preventDefault(); Kit.go(x.getAttribute('data-goto')); return; }
    if ((x = t.closest('[data-kit-close]'))) {
      var ev = new CustomEvent('kit:close-request', { cancelable: true, bubbles: true });
      var handled = !doc.dispatchEvent(ev);
      if (!handled && doc.getElementById('dlg-not-now')) Kit.dialog.open('dlg-not-now', { returnFocus: x });
      return;
    }
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  Kit.init = function (opts) {
    opts = opts || {};
    Kit._initOpts = opts;
    injectSprite();
    buildHost($('[data-host]'));
    buildDeviceStatus($('.device') || $('[data-device]'));
    buildBrandbar($('[data-brandbar]'));
    buildCobrand($('[data-cobrand]'));
    ensureToastRegion();
    resolveAssets(doc);
    $$('[data-render]').forEach(function (n) {
      var r = n.getAttribute('data-render');
      if (r === 'records') Kit.renderRecords(n);
      else if (r === 'full-consent') Kit.renderFullConsent(n);
      else if (r === 'esign-terms') Kit.renderEsignTerms(n);
      else if (r === 'record-types') Kit.renderRecordTypes(n);
      else if (r === '8821-summary') Kit.render8821Summary(n, { compact: n.hasAttribute('data-compact'), viewButton: n.getAttribute('data-view-button') !== 'false', why: n.getAttribute('data-why') !== 'false', recordsLink: n.hasAttribute('data-records-link'), header: n.getAttribute('data-header') !== 'false' });
      else if (r === 'key-terms') Kit.renderKeyTerms(n, { only: n.getAttribute('data-only') ? tokens(n.getAttribute('data-only')) : null, why: n.getAttribute('data-why') !== 'false' });
      else if (r === 'why-lifelock') Kit.renderWhyLifeLock(n);
      else if (r === 'details-entry') n.innerHTML = Kit.detailsEntryHTML(n.getAttribute('data-section'));
    });
    initExpanders(doc);
    Kit.signature.init(doc);
    wireToolbar(opts);
    if (opts.states) Kit.registerStates(opts.states, { reset: opts.reset });
    if (!root.getAttribute('data-skin')) root.setAttribute('data-skin', 'll2026');
    applyLogos();
    $$('[data-rt-skin]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-rt-skin') === root.getAttribute('data-skin') ? 'true' : 'false'); });
    /* Viewport default: phone-sized windows start in Mobile. */
    var h = readHash();
    if (!h.vp) Kit.setViewport(window.innerWidth < 700 ? 'mobile' : (root.getAttribute('data-viewport') || 'desktop'));
    /* Notes: off by default, persisted. */
    var notesOpen = false;
    try { notesOpen = localStorage.getItem(Kit.config.storageKey) === '1'; } catch (e) { notesOpen = false; }
    Kit.setNotes(notesOpen, false);
    doc.addEventListener('keydown', onKeydown);
    doc.addEventListener('click', onClick);
    window.addEventListener('hashchange', function () { if (!writingHash) applyHash(false); });
    Kit._ready = true;
    applyHash(true);
    writeHash();
    if (typeof opts.ready === 'function') opts.ready(Kit);
    return Kit;
  };

  window.Kit = Kit;
})();
