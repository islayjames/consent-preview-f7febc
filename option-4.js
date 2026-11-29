/* Option 4: Streamlined but complete (research Concept D). Builds on shared/kit.js. */
(function () {
  'use strict';
  var C = window.CONTENT;
  var F = C.facts;
  var esc = function (s) { return Kit.esc(s); };
  var $ = function (s, c) { return Kit.$(s, c); };
  var $$ = function (s, c) { return Kit.$$(s, c); };
  var root = document.documentElement;
  var why = function (sec, label) { return Kit.whyLinkHTML(sec, null, 'Why? ' + label); };
  var section = function (id) { return C.fullConsent.sections.filter(function (s) { return s.id === id; })[0]; };
  var paras = function (list) { return list.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); };
  var blocks = function (bl) {
    return bl.map(function (b) {
      if (b.p) return '<p>' + esc(b.p) + '</p>';
      if (b.ul) return '<ul>' + b.ul.map(function (li) { return '<li>' + esc(li) + '</li>'; }).join('') + '</ul>';
      return '';
    }).join('');
  };

  /* ---------------------------------------------------------------------
     Top of page: facts table (every key term on the first layer, brief §9)
     --------------------------------------------------------------------- */
  var kt = {}; C.keyTerms.forEach(function (t) { kt[t.id] = t; });
  /* §0b: records as one sentence + one control; the accurate Gen data flow (DRAFT copy, flagged in notes). */
  var facts = [
    ['What', 'Your IRS income tax records (account, return and wage & income transcripts) for tax years 2025 through 2029 (last year, this year and the next three), which Tax Guardian, LLC requests using IRS Form 8821.', 'records', 'What',
      ' <button type="button" class="link" data-open="records">Records we\'ll check, and why</button>'],
    ['Sharing', 'LifeLock (Gen Digital Inc.) shares your name, address, date of birth and SSN with Tax Guardian to set this up. Tax Guardian sends LifeLock alerts about what it finds in your IRS records, which can include record details such as a changed address or an unfamiliar employer.', 'gen', 'Sharing'],
    ['Purpose', kt.purpose.value, 'gen', 'Purpose'],
    ['Limits', 'Read-only. Tax Guardian can\'t file or change anything with the IRS.', 'read-only', 'Limits'],
    ['How long', kt.duration.value, 'duration', 'How long'],
    ['To stop', kt.revoke.value, 'revoke', 'To stop']
  ];
  $('#o4-facts').innerHTML = facts.map(function (r) {
    return '<div class="facts__row"><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + ' ' + why(r[2], r[3]) + (r[4] || '') + '</dd></div>';
  }).join('');

  /* ---------------------------------------------------------------------
     Document bodies (VERBATIM text from CONTENT)
     --------------------------------------------------------------------- */
  var RP = C.revProc;
  function h(text, sec, label) { return '<h3 class="o4-doc__h">' + esc(text) + (sec ? why(sec, label || text) : '') + '</h3>'; }
  function revFlag() {
    return '<aside class="dc-confirm o4-flag" data-reviewer-only><span class="dc-confirm__label">Reviewer flag</span><p>This mandatory text is verbatim (Rev. Proc. 2013-14 ' +
      '§5.04(1)). It refers to "tax return preparation services", which Tax Guardian does not provide. One verb was conformed: "If Tax Guardian, LLC obtains" (<code>CONTENT.revProc.substitutionNote</code>).</p></aside>';
  }
  var dur = section('duration').blocks;
  $('#doc-b-body').innerHTML =
    '<section class="o4-doc__sec">' + h('What Tax Guardian, LLC may do', 'overview', 'Purpose') + blocks(section('purpose').blocks) + '</section>' +
    '<section class="o4-doc__sec o4-doc__sec--notice">' + h('Federal notice', 'legal', 'Federal notice') + paras(RP.use.paragraphs) + revFlag() + '</section>' +
    '<section class="o4-doc__sec">' + h('If you think your information was misused', 'rights', 'Your rights') + paras(RP.tigta.paragraphs) + '</section>' +
    '<section class="o4-doc__sec">' + h('How long this lasts', 'duration', 'How long') + blocks(dur) + '</section>';
  var rec = section('recipients').blocks;
  $('#doc-c-body').innerHTML =
    '<section class="o4-doc__sec">' + h('Who receives it, and why', 'gen', 'Recipient') + blocks([rec[0], rec[1]]) +
      '<p class="o4-doc__link"><button type="button" class="link" data-open="why-lifelock">Why LifeLock needs this</button></p></section>' +
    '<section class="o4-doc__sec o4-doc__sec--data">' + h('Information disclosed, for tax years 2025 through 2029', 'data', 'Information disclosed') + blocks([rec[2]]) + '</section>' +
    '<section class="o4-doc__sec o4-doc__sec--notice">' + h('Federal notice', 'legal', 'Federal notice') + paras(RP.disclose.paragraphs) + revFlag() + '</section>' +
    '<section class="o4-doc__sec">' + h('If you think your information was misused', 'rights', 'Your rights') + paras(RP.tigta.paragraphs) + '</section>' +
    '<section class="o4-doc__sec">' + h('How long this lasts', 'revoke', 'How long') + blocks(dur) + '</section>';
  $('#o4-unknowns').textContent = C.whyLifeLock.unknowns.join(' ');

  /* Per-document signature fields (variant). Built once, hidden in single mode. */
  var DOCS = {
    a: { letter: 'A', name: 'Form 8821', check: '#c-a', short: 'Document A, Form 8821' },
    b: { letter: 'B', name: 'Consent to use', check: '#c-b', short: 'Document B, Consent to use' },
    c: { letter: 'C', name: 'Consent to disclose to Gen Digital Inc.', check: '#c-c', short: 'Document C, Consent to disclose to Gen Digital Inc.' }
  };
  Object.keys(DOCS).forEach(function (k) {
    var d = DOCS[k];
    $('#doc-' + k + ' [data-docsig]').innerHTML =
      '<div class="sig" data-signature>' +
        '<div class="sig__head"><label class="sig__label" for="sig-' + k + '">Type your full legal name to sign Document ' + d.letter + '</label>' +
        '<span class="sig__date">Date <b><time data-sig-date></time></b></span></div>' +
        '<div class="sig__box"><span class="sig__x" aria-hidden="true">×</span><input class="sig__input" id="sig-' + k + '" type="text" aria-describedby="sig-' + k + '-hint"></div>' +
        '<p class="field-error" hidden></p>' +
        '<p class="sig__hint" id="sig-' + k + '-hint">Your typed name is your electronic signature, with the same legal effect as signing on paper.</p>' +
      '</div>';
  });

  /* §0b zero duplication: the 8821 summary's records row becomes the one-sentence
     statement plus the single "Records we'll check, and why" control. */
  function fold8821Records() {
    var own = $('#doc-a .o4-records');
    var row = $$('#doc-a .f8821__row').filter(function (r) { return /record/i.test(r.textContent) || $('[data-details="records"]', r); })[0];
    if (!row || !own) return;
    var dd = $('dd', row);
    dd.innerHTML = own.innerHTML;
    own.remove();
  }

  /* ---------------------------------------------------------------------
     Receipt
     --------------------------------------------------------------------- */
  function receiptHTML() {
    var per = mode === 'per';
    return '<article class="receipt o4-receipt">' +
      '<div class="receipt__head"><span class="receipt__badge">' + Kit.icon('check') + '</span><div><h1 class="receipt__title">IRS Tax Monitoring is turning on</h1>' +
      '<p class="receipt__sub">You signed 3 documents on ' + esc(F.date) + '. Download or print your copies below.</p></div></div>' +
      '<div class="receipt__section"><dl class="kv"><dt>Reference</dt><dd>' + esc(F.sessionRef) + '</dd><dt>Signed</dt><dd>' + esc(F.signedTimestamp) + '</dd>' +
        '<dt>Signed by</dt><dd>' + esc(F.persona.name) + (per ? ' (a signature on each document)' : ' (one signature for all three documents)') + '</dd></dl></div>' +
      '<div class="receipt__section"><h2 class="o4-rh">Your copies</h2><ul class="downloads">' +
        '<li><a class="dl" data-asset-href="' + F.form8821.signed.pdf + '" download><span class="dl__icon">' + Kit.icon('file') + '</span><span class="dl__text"><span class="dl__title">A. Signed Form 8821</span><span class="dl__meta">Download PDF · 2 pages</span></span><span class="dl__go">' + Kit.icon('download') + '</span></a></li>' +
        '<li><button type="button" class="dl" data-print-doc="b"><span class="dl__icon">' + Kit.icon('print') + '</span><span class="dl__text"><span class="dl__title">B. Consent to use your tax information</span><span class="dl__meta">Print or save as PDF · signed and dated</span></span><span class="dl__go">' + Kit.icon('chevron-right') + '</span></button></li>' +
        '<li><button type="button" class="dl" data-print-doc="c"><span class="dl__icon">' + Kit.icon('print') + '</span><span class="dl__text"><span class="dl__title">C. Consent to disclose to Gen Digital Inc.</span><span class="dl__meta">Print or save as PDF · signed and dated</span></span><span class="dl__go">' + Kit.icon('chevron-right') + '</span></button></li>' +
      '</ul></div>' +
      '<div class="receipt__section"><h2 class="o4-rh">What happens next</h2><ul class="ticks">' +
        '<li>Tax Guardian sends your Form 8821 to the IRS for processing.</li>' +
        '<li>Once it\'s processed, Tax Guardian starts checking your records, and LifeLock alerts you if something needs your attention.</li></ul></div>' +
      '<div class="receipt__section"><h2 class="o4-rh">How to revoke</h2><p class="o4-m0">You can revoke your consent at any time in the LifeLock app. [GEN TO CONFIRM: menu path, e.g. Settings &gt; Tax monitoring.] Revoking stops future use and sharing; it doesn\'t undo what was already shared. ' + why('revoke', 'How to revoke') + '</p></div>' +
      '<div class="receipt__section o4-receipt__end"><button type="button" class="btn btn--primary" data-restart>Done</button></div>' +
    '</article>';
  }
  function renderReceipt() { var n = $('#o4-receipt'); n.innerHTML = receiptHTML(); Kit.resolveAssets(n); }

  function printDoc(k) {
    var body = $('#doc-' + k + '-body').cloneNode(true);
    $$('[data-reviewer-only], .why-link, .o4-doc__link', body).forEach(function (n) { n.remove(); });
    var title = $('#doc-' + k + '-t').textContent.replace('Document ' + k.toUpperCase() + ': ', '');
    var label = k === 'b' ? 'I consent to this use' : 'I consent to this disclosure';
    var html = '<article class="legal"><h1>' + esc(title) + '</h1>' + body.innerHTML +
      '<p><b>&#9746; ' + esc(label) + '</b></p><p>Signed: ' + esc(F.persona.name) + ' (typed electronic signature)<br>Date: ' + esc(F.dateLong) + '<br>Reference: ' + esc(F.sessionRef) + '</p></article>';
    Kit.print(html);
  }

  /* ---------------------------------------------------------------------
     Signature mode (single | per). Toolbar toggle; persists across states.
     --------------------------------------------------------------------- */
  var mode = 'single';
  function setMode(m) {
    mode = m === 'per' ? 'per' : 'single';
    root.setAttribute('data-sigmode', mode);
    $('#rt-perdoc').setAttribute('aria-pressed', mode === 'per' ? 'true' : 'false');
    $$('[data-docsig]').forEach(function (n) { n.hidden = mode !== 'per'; });
    $('[data-singlesig]').hidden = mode === 'per';
    $('[data-persig]').hidden = mode !== 'per';
    $$('[data-mode-copy]').forEach(function (n) { n.hidden = n.getAttribute('data-mode-copy') !== mode; });
    $('#m-sigs').textContent = mode === 'per' ? '3' : '1';
    $('#m-sigs-l').textContent = mode === 'per' ? 'typed signatures (one per document)' : 'typed signature (signs 3 documents)';
    Kit.form.clear(Kit.product());
    Object.keys(DOCS).forEach(function (k) { if (isCollapsed(k) && !canCollapse(k)) setOpen(k, true); else refreshCard(k); });
    if (Kit.getState() === 'receipt') renderReceipt();
    refreshMetrics();
  }

  /* ---------------------------------------------------------------------
     Accordion per document. The checkbox (and, in the variant, the name
     field) sit OUTSIDE the panel, so folding hides only the document text.
     Checking a box folds the text ~0.65s later, unless the member reopened it.
     --------------------------------------------------------------------- */
  var timers = {};
  function card(k) { return $('#doc-' + k); }
  function checked(k) { return $(DOCS[k].check).checked; }
  function sigOK(k) { return Kit.signature.validate('#sig-' + k).valid; }
  function canCollapse(k) { return checked(k) && (mode !== 'per' || sigOK(k)); }
  function isCollapsed(k) { return card(k).getAttribute('data-card') === 'collapsed'; }
  function setOpen(k, open) {
    clearTimeout(timers[k]);
    var c = card(k);
    c.setAttribute('data-card', open ? 'open' : 'collapsed');
    $('[data-toggle]', c).setAttribute('aria-expanded', open ? 'true' : 'false');
    $('[data-card-content]', c).hidden = !open;
    refreshCard(k);
  }
  function refreshCard(k) {
    var c = card(k); var agreed = checked(k);
    $('[data-status-chip]', c).innerHTML = agreed ? '<span class="chip chip--success">' + Kit.icon('check', 'i--sm') + 'Agreed</span>' : '';
    c.classList.toggle('is-agreed', agreed);
    refreshProgress();
  }
  function collapse(k, opts) {
    opts = opts || {};
    if (!canCollapse(k)) return;
    var c = card(k);
    var hadFocus = $('[data-card-content]', c).contains(document.activeElement);
    setOpen(k, false);
    if (hadFocus) $('[data-toggle]', c).focus({ preventScroll: true });
    if (opts.announce !== false) Kit.announce('Document ' + DOCS[k].letter + ' agreed. Text folded; use its heading to read it again.');
    if (opts.scroll !== false) Kit.scrollTo(nextOpen(k) || $('#o4-sign'), 'nearest');
  }
  function nextOpen(k) {
    var ks = Object.keys(DOCS); var i = ks.indexOf(k);
    for (var j = i + 1; j < ks.length; j++) if (!isCollapsed(ks[j])) return card(ks[j]);
    return null;
  }
  function expand(k, opts) {
    opts = opts || {};
    setOpen(k, true);
    if (checked(k)) card(k).setAttribute('data-reopened', 'true');
    if (opts.scroll !== false) Kit.scrollTo(card(k), 'start');
  }
  function resetCards() {
    Object.keys(DOCS).forEach(function (k) { card(k).removeAttribute('data-reopened'); setOpen(k, true); });
  }
  function scheduleCollapse(k) {
    clearTimeout(timers[k]);
    if (card(k).getAttribute('data-reopened') === 'true' || isCollapsed(k)) return;  /* re-reading: stay open */
    if (!canCollapse(k)) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timers[k] = setTimeout(function () { collapse(k); }, reduce ? 150 : 650);
  }
  Object.keys(DOCS).forEach(function (k) {
    var c = card(k);
    $(DOCS[k].check).addEventListener('change', function () {
      if (this.checked) scheduleCollapse(k); else clearTimeout(timers[k]);
      refreshCard(k);
    });
    $('#sig-' + k).addEventListener('input', function () { refreshCard(k); });
    $('#sig-' + k).addEventListener('change', function () { if (mode === 'per' && canCollapse(k)) scheduleCollapse(k); });
    $('[data-toggle]', c).addEventListener('click', function () {
      if (isCollapsed(k)) expand(k, { scroll: false }); else setOpen(k, false);
    });
  });

  /* Progress: "n of 3 agreed" */
  function agreedCount() { return Object.keys(DOCS).filter(checked).length; }
  function refreshProgress() {
    var n = agreedCount();
    $('#o4-count [data-agreed]').textContent = String(n);
    $('#o4-count').classList.toggle('is-done', n === 3);
  }
  Kit.on('state', function (d) {
    if (d.view === 'review') refreshProgress();
    if (d.view === 'receipt') renderReceipt();
    refreshMetrics();
  });

  /* ---------------------------------------------------------------------
     Validation and signing
     --------------------------------------------------------------------- */
  function msgCheck(k) {
    return { a: 'Check the box under Document A, Form 8821, to authorize it.',
             b: 'Check the box under Document B, Consent to use, to agree to it.',
             c: 'Check the box under Document C, Consent to disclose to Gen Digital Inc., to agree to it.' }[k];
  }
  function validateReview(opts) {
    opts = opts || {};
    var rules = { summary: '#rv-summary', focus: opts.focus, checks: [], extra: [] };
    Object.keys(DOCS).forEach(function (k) {
      rules.checks.push({ input: DOCS[k].check, message: msgCheck(k) });
      if (mode === 'per') {
        var r = Kit.signature.validate('#sig-' + k);
        if (!r.valid) rules.extra.push({ input: '#sig-' + k, test: function () { return Kit.signature.validate('#sig-' + k).valid; },
          message: 'Document ' + DOCS[k].letter + ': ' + (r.value ? 'type your full legal name, including your first and last name.' : 'type your full legal name to sign it.') });
      }
    });
    if (mode !== 'per') rules.signature = '#sig';
    return Kit.form.validate(rules);
  }
  var failNext = false;
  function setFail(on) { failNext = !!on; $('#rt-fail').setAttribute('aria-pressed', on ? 'true' : 'false'); }
  function showFailure() {
    var a = $('#rv-failed'); a.hidden = false;
    $('#sign .btn__label').textContent = 'Try again';
    Kit.scrollTo(a, 'nearest');
  }
  function hideFailure() { $('#rv-failed').hidden = true; $('#sign .btn__label').textContent = 'Sign all and turn on alerts'; }
  $('#sign').addEventListener('click', function () {
    if (this.getAttribute('aria-busy') === 'true') return;
    if (!validateReview()) return;
    var fail = failNext;
    $('#rv-failed').hidden = true;
    Kit.setBusy(Kit.product(), true, { button: '#sign' });
    setTimeout(function () {
      Kit.setBusy(Kit.product(), false, { button: '#sign' });
      if (fail) { setFail(false); showFailure(); Kit.announce('Signing didn\'t finish. Nothing was lost.'); return; }
      hideFailure();
      Kit.go('receipt');
      Kit.toast(C.ui.toastSigned);
    }, 1400);
  });
  $('#confirm-decline').addEventListener('click', function () { Kit.dialog.close(); Kit.go('declined'); });
  $('#rt-perdoc').addEventListener('click', function () { setMode(mode === 'per' ? 'single' : 'per'); });
  $('#rt-fail').addEventListener('click', function () { setFail(!failNext); });
  document.addEventListener('click', function (e) {
    var p = e.target.closest('[data-print-doc]'); if (p) printDoc(p.getAttribute('data-print-doc'));
    var r = e.target.closest('[data-restart]'); if (r) Kit.setState('overview');
  });

  /* ---------------------------------------------------------------------
     Surface word count (visible text, reviewer-only content excluded)
     --------------------------------------------------------------------- */
  function words(nodes, prep) {
    var n = 0;
    nodes.filter(Boolean).forEach(function (node) {
      var cl = node.cloneNode(true);
      if (prep) prep(cl);
      $$('[hidden], [data-reviewer-only], .sr-only, .err-summary, .cc__error, .field-error, .alert, .spinner', cl).forEach(function (x) { x.remove(); });
      var parts = []; var w = document.createTreeWalker(cl, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) parts.push(w.currentNode.nodeValue);
      var t = parts.join(' ').replace(/[·•×✓]/g, ' ').trim();
      n += t ? t.split(/\s+/).filter(function (x) { return /[A-Za-z0-9]/.test(x); }).length : 0;
    });
    return n;
  }
  function refreshMetrics() {
    var page = $('#scr-review');
    $('#m-w-top').textContent = String(words([$('.o4-top'), $('#o4-facts'), $('[data-render="details-entry"]')]));
    $('#m-w-review').textContent = String(words([page], function (cl) {
      $$('[data-card-content]', cl).forEach(function (x) { x.hidden = false; });
      $$('[data-status-chip]', cl).forEach(function (x) { x.innerHTML = ''; });
    }));
    $('#m-w-folded').textContent = String(words([page], function (cl) {
      $$('[data-card-content]', cl).forEach(function (x) { x.remove(); });
    }));
    if (!$('#o4-receipt').innerHTML) renderReceipt();
    $('#m-w-receipt').textContent = String(words([$('#scr-receipt')]));
  }

  /* ---------------------------------------------------------------------
     Reviewer states
     --------------------------------------------------------------------- */
  function check(k) { $(DOCS[k].check).checked = true; refreshCard(k); }
  function agree(list, opts) { list.forEach(function (k) { check(k); if (mode === 'per') Kit.signature.set('#sig-' + k, F.persona.name); if (!opts || opts.collapse !== false) collapse(k, { announce: false, scroll: false }); }); }
  function fillAll() { agree(['a', 'b', 'c']); if (mode !== 'per') Kit.signature.set('#sig', F.persona.name); }
  function toSign() { setTimeout(function () { Kit.scrollTo($('#o4-sign'), 'start'); }, 0); }
  function toDocs() { setTimeout(function () { Kit.scrollTo($('#o4-docs-head'), 'start'); }, 0); }
  function per(fn) { return function (K, st) { setMode('per'); if (fn) fn(K, st); }; }

  Kit.init({
    title: 'Streamlined but complete',
    states: [
      { id: 'review', label: '1. Initial: top of the page', group: 'One page' },
      { id: 'review-docs', label: '1b. Scrolled to the documents', group: 'One page', view: 'review', enter: toDocs },
      { id: 'review-sign', label: '1c. Scrolled to the signature (pristine)', group: 'One page', view: 'review', enter: toSign },
      { id: 'review-progress', label: '2. In progress (A, B agreed; name typed)', group: 'One page', view: 'review',
        enter: function () { agree(['a', 'b']); Kit.signature.set('#sig', F.persona.name); toDocs(); } },
      { id: 'review-cards', label: 'Accordions: folded / reopened / unchecked', group: 'One page', view: 'review',
        enter: function () { agree(['a', 'b']); expand('b', { scroll: false }); toDocs(); } },
      { id: 'error', label: '3. Validation error (nothing done)', group: 'One page', view: 'review',
        enter: function () { validateReview({ focus: false }); toSign(); } },
      { id: 'error-partial', label: '3b. Validation error (B, C and name missing)', group: 'One page', view: 'review',
        enter: function () { agree(['a']); validateReview({ focus: false }); toSign(); } },
      { id: 'expanded', label: '4. Details expanded (all agreed, reopened)', group: 'One page', view: 'review',
        enter: function () { agree(['a', 'b', 'c']); ['a', 'b', 'c'].forEach(function (k) { expand(k, { scroll: false }); }); toDocs(); } },
      { id: 'records', label: '5. Records modal', group: 'Dialogs', view: 'review', enter: function () { Kit.openRecords(); } },
      { id: 'details', label: 'Details center (See every detail)', group: 'Dialogs', view: 'review', enter: function () { Kit.openDetails(); } },
      { id: 'viewer', label: '6. Form 8821 viewer (on request)', group: 'Dialogs', view: 'review', enter: function () { Kit.openViewer(); } },
      { id: 'viewer-p2', label: '6b. Form 8821 viewer, 100%, page 2', group: 'Dialogs', view: 'review', enter: function () { Kit.openViewer({ zoom: 'actual', page: 2 }); } },
      { id: 'consent', label: '7. Full consent document', group: 'Dialogs', view: 'review', enter: function () { Kit.openFullConsent(); } },
      { id: 'why-lifelock', label: 'Why LifeLock needs this (half-sheet)', group: 'Dialogs', view: 'review', enter: function () { Kit.openWhyLifeLock(); } },
      { id: 'details-gen', label: 'Details center: what Gen receives ("Why?")', group: 'Dialogs', view: 'review', enter: function () { Kit.openDetails('gen'); } },
      { id: 'notnow', label: '9. "Not now" confirmation', group: 'Dialogs', view: 'review', enter: function () { Kit.dialog.open('dlg-not-now'); } },
      { id: 'signing', label: '10. Signing in progress', group: 'Signing', view: 'review',
        enter: function () { fillAll(); Kit.setBusy(Kit.product(), true, { button: '#sign' }); toSign(); } },
      { id: 'failed', label: '11. Signing failed', group: 'Signing', view: 'review',
        enter: function () { fillAll(); showFailure(); toSign(); } },

      { id: 'perdoc', label: 'Variant: per-document signatures', group: 'Variant (counsel compare)', view: 'review', enter: per(toDocs) },
      { id: 'perdoc-progress', label: 'Variant: A signed, B in progress', group: 'Variant (counsel compare)', view: 'review',
        enter: per(function () { agree(['a']); check('b'); Kit.signature.set('#sig-b', F.persona.firstName); toDocs(); }) },
      { id: 'perdoc-error', label: 'Variant: validation error', group: 'Variant (counsel compare)', view: 'review',
        enter: per(function () { agree(['a']); check('b'); Kit.signature.set('#sig-b', F.persona.firstName); validateReview({ focus: false }); toSign(); }) },

      { id: 'receipt', label: '12. Receipt', group: 'End' },
      { id: 'declined', label: '13. Declined / exit', group: 'End' }
    ],
    reset: function (st) {
      hideFailure();
      resetCards();
      if (!/^perdoc/.test(st.id) && /^perdoc/.test(prevState || '')) setMode('single');
      prevState = st.id;
    },
    ready: function () { fold8821Records(); refreshMetrics(); }
  });
  var prevState = Kit.getState();
})();
