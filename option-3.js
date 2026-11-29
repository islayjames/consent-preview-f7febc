/* Option 3: "Two short steps". Builds on shared/kit.js. */
(function () {
  'use strict';
  var C = window.CONTENT;
  var f = C.facts;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Sample data for this option (reviewer notes flag these as sample). */
  var REF = { '8821': f.sessionRef + '-A', consent: f.sessionRef + '-B' };
  var TIME_8821 = '2:12 PM CT';

  var signed1 = false;          // Form 8821 signed in this session?
  var failNext = false;         // reviewer "Simulate failure" toggle

  /* ---------- static fills ---------- */
  $$('[data-ref="8821"]').forEach(function (n) { n.textContent = REF['8821']; });
  $$('[data-persona]').forEach(function (n) { n.textContent = f.persona.name; });
  $$('[data-date]').forEach(function (n) { n.textContent = f.date; });
  $$('[data-msg-network]').forEach(function (n) { n.textContent = C.ui.errors.network; });
  $('#o3-further-use').textContent = C.whyLifeLock.caution;
  $('#dlg-not-now [data-nn="none"] .body').textContent = C.ui.notNow.body;

  /* ---------- receipt ---------- */
  function icon(n, cls) { return Kit.icon(n, cls); }
  $('#o3-receipt').innerHTML =
    '<article class="receipt">' +
      '<div class="receipt__head"><span class="receipt__badge">' + icon('check') + '</span><div>' +
        '<h1 class="receipt__title">IRS Tax Monitoring is turning on</h1>' +
        '<p class="receipt__sub">You signed 2 documents on ' + f.date + '. Copies are saved to your LifeLock account.</p></div></div>' +
      '<div class="receipt__section"><h2 class="o3-rh">What you signed</h2>' +
        '<ol class="o3-records">' +
          '<li class="o3-rec"><span class="o3-rec__n">1</span><div class="o3-rec__body">' +
            '<h3 class="o3-rec__title">Form 8821: IRS access</h3>' +
            '<p class="o3-rec__desc">Tax Guardian, LLC can view your IRS tax records for ' + f.taxYearsShort + '. Read-only.</p>' +
            '<dl class="kv"><dt>Reference</dt><dd>' + REF['8821'] + '</dd><dt>Signed</dt><dd>' + f.date + ' at ' + TIME_8821 + '</dd><dt>Signed by</dt><dd>' + f.persona.name + '</dd></dl>' +
            '<ul class="downloads">' +
              '<li><a class="dl" data-asset-href="' + f.form8821.signed.pdf + '" download><span class="dl__icon">' + icon('file') + '</span><span class="dl__text"><span class="dl__title">Signed Form 8821</span><span class="dl__meta">PDF · 2 pages</span></span><span class="dl__go">' + icon('download') + '</span></a></li>' +
              '<li><button type="button" class="dl" data-open="viewer-signed"><span class="dl__icon">' + icon('eye') + '</span><span class="dl__text"><span class="dl__title">View signed Form 8821</span><span class="dl__meta">Opens here</span></span><span class="dl__go">' + icon('chevron-right') + '</span></button></li>' +
            '</ul></div></li>' +
          '<li class="o3-rec"><span class="o3-rec__n">2</span><div class="o3-rec__body">' +
            '<h3 class="o3-rec__title">Consent to use and share with Gen Digital Inc. (LifeLock)</h3>' +
            '<ul class="ticks o3-rec__ticks"><li>Tax Guardian, LLC may use your tax information to monitor for fraud and send alerts.</li><li>Tax Guardian, LLC may share what it finds with Gen Digital Inc. (LifeLock) to alert you and help restore your identity.</li></ul>' +
            '<dl class="kv"><dt>Reference</dt><dd>' + REF.consent + '</dd><dt>Signed</dt><dd>' + f.signedTimestamp + '</dd><dt>Signed by</dt><dd>' + f.persona.name + '</dd><dt>Lasts</dt><dd>Until November 28, 2029, or until you revoke your consent or cancel your LifeLock subscription</dd></dl>' +
            '<ul class="downloads">' +
              '<li><button type="button" class="dl" data-open="print-consent"><span class="dl__icon">' + icon('print') + '</span><span class="dl__text"><span class="dl__title">Your consent</span><span class="dl__meta">Print or save as PDF</span></span><span class="dl__go">' + icon('chevron-right') + '</span></button></li>' +
            '</ul></div></li>' +
        '</ol>' +
      '</div>' +
      '<div class="receipt__section"><h2 class="o3-rh">What happens next</h2><ul class="ticks">' +
        '<li>Tax Guardian sends your Form 8821 to the IRS for processing.</li>' +
        '<li>Once it\'s processed, Tax Guardian starts checking your records, and LifeLock alerts you if something needs your attention.</li></ul></div>' +
      '<div class="receipt__section"><h2 class="o3-rh">Change your mind</h2><p class="body" style="margin:0">You can revoke your consent at any time in the LifeLock app. [GEN TO CONFIRM: menu path, e.g. Settings &gt; Tax monitoring.] ' + Kit.whyLinkHTML('revoke', 'How to stop', 'How to stop: revoking') + '</p></div>' +
      '<div class="receipt__section"><h2 class="o3-rh">Your rights</h2><p class="body" style="margin:0">If you think your tax information was used or shared without your permission, contact TIGTA at ' + f.tigta.phone + ' or ' + f.tigta.email + '.</p></div>' +
    '</article>';

  /* ---------- helpers ---------- */
  function setSigned1(on) {
    signed1 = !!on;
    // "Not now" dialog: neutral copy, two variants
    $('#dlg-not-now-title').textContent = signed1 ? 'Stop before sharing with LifeLock?' : C.ui.notNow.title;
    $('#dlg-not-now [data-nn="none"]').hidden = signed1;
    $('#dlg-not-now [data-nn="signed"]').hidden = !signed1;
    $('#confirm-decline').textContent = signed1 ? 'Stop for now' : C.ui.notNow.confirm;
    $('#nn-cancel').textContent = signed1 ? 'Keep going' : C.ui.notNow.cancel;
  }

  function step1Mode(signed, backNote) {
    var c = $('#c-8821');
    if (signed) { c.checked = true; c.disabled = true; } else { c.disabled = false; }
    $('#cc-8821').classList.toggle('o3-locked', !!signed);
    $('#signrow1').hidden = !!signed;
    $('#done1').hidden = !signed;
    $('#o3-back-note').hidden = !backNote;
  }

  function updateChrome(view) {
    var idx = { step1: 1, step2: 2 }[view];   /* round 2: no step 0 */
    var count = $('#o3-stepcount');
    if (idx === undefined) return;
    count.textContent = 'Step ' + idx + ' of 2';
    var ol = $('#o3-stepper');
    Kit.stepper(ol, idx - 1);
    if (idx === 1 && signed1) {
      var li = $$('.stepper__item', ol)[0];
      li.setAttribute('data-status', 'done');
      $('.stepper__sr', li).textContent = ' (completed)';
    }
  }

  function hideFailures() {
    ['#fail1', '#fail2'].forEach(function (s) { $(s).hidden = true; });
    var b1 = $('#sign1 .btn__label'), b2 = $('#sign2 .btn__label');
    if (b1 && !$('#sign1').hasAttribute('data-kit-label')) b1.textContent = 'Sign and continue';
    if (b2 && !$('#sign2').hasAttribute('data-kit-label')) b2.textContent = 'Sign and turn on alerts';
  }

  function showFailure(n) {
    Kit.setBusy(Kit.product(), false, { button: '#sign' + n });
    var a = $('#fail' + n);
    a.hidden = false;
    $('#sign' + n + ' .btn__label').textContent = 'Try again';
    Kit.scrollTo(a, 'nearest');
  }

  /* ---------- validation rules ---------- */
  function v1(o) {
    return Kit.form.validate(Object.assign({ checks: [{ input: '#c-8821', message: 'Check this box to authorize IRS access on Form 8821, or choose Not now.' }], signature: '#sig1', summary: '#o3-sum1' }, o || {}));
  }
  function v2(o) {
    return Kit.form.validate(Object.assign({
      checks: [
        { input: '#c-use', message: 'Check this box to let Tax Guardian, LLC use your tax information for alerts, or choose Not now.' },
        { input: '#c-share', message: 'Check this box to share with Gen Digital Inc. (LifeLock), or choose Not now.' }
      ],
      signature: '#sig2', summary: '#o3-sum2'
    }, o || {}));
  }

  /* ---------- in-flow actions ---------- */

  $('#sign1').addEventListener('click', function () {
    if (this.getAttribute('aria-busy') === 'true') return;
    if (!v1()) return;
    $('#fail1').hidden = true;
    Kit.setBusy(Kit.product(), true, { button: '#sign1', label: 'Signing Form 8821…' });
    setTimeout(function () {
      if (failNext) { showFailure(1); return; }
      Kit.setBusy(Kit.product(), false, { button: '#sign1' });
      setSigned1(true);
      $('#fail2').hidden = true;
      Kit.go('s2');   /* round 4: no intermediate "signed, continue" click */
      setTimeout(function () {
        var pm = Kit.product(); var top = $('#o3-stepper');
        [pm, pm && pm.querySelector('.pm__body'), document.scrollingElement].forEach(function (n) { if (n) n.scrollTop = 0; });
        if (top) top.scrollIntoView({ block: 'start' });
      }, 30);
      Kit.toast('Form 8821 signed. Ref ' + REF['8821'] + '.');
    }, 1400);
  });
  $('#go2').addEventListener('click', function () { $('#fail2').hidden = true; Kit.go('s2'); });
  $('#back2').addEventListener('click', function () { Kit.go('s2-back'); });

  $('#sign2').addEventListener('click', function () {
    if (this.getAttribute('aria-busy') === 'true') return;
    if (!v2()) return;
    $('#fail2').hidden = true;
    Kit.setBusy(Kit.product(), true, { button: '#sign2' });
    setTimeout(function () {
      if (failNext) { showFailure(2); return; }
      Kit.setBusy(Kit.product(), false, { button: '#sign2' });
      Kit.go('receipt');
      Kit.toast(C.ui.toastSigned);
    }, 1400);
  });

  $('#confirm-decline').addEventListener('click', function () {
    Kit.dialog.close();
    Kit.go(signed1 ? 'almost' : 'declined');
  });
  $('#o3-finish').addEventListener('click', function () { Kit.go('s2'); });
  $('#o3-restart').addEventListener('click', function () { Kit.setState('s1'); });

  var failBtn = $('#rt-fail');
  failBtn.addEventListener('click', function () {
    failNext = !failNext;
    failBtn.setAttribute('aria-pressed', failNext ? 'true' : 'false');
  });

  /* ---------- reviewer-state fillers ---------- */
  function fill1() { $('#c-8821').checked = true; Kit.signature.set('#sig1', f.persona.name); }
  function fill2() { $('#c-use').checked = true; $('#c-share').checked = true; Kit.signature.set('#sig2', f.persona.name); }
  function at2() { setSigned1(true); }
  function signing(n) {
    Kit.setBusy(Kit.product(), true, { button: '#sign' + n, label: n === 1 ? 'Signing Form 8821…' : undefined });
    Kit.scrollTo($('#sign' + n).closest('.sign-row'), 'nearest');
  }

  /* ---------- surface word count (computed from the DOM, pristine screens) ---------- */
  var SKIP = '.sr-only, svg, script, style, [aria-hidden="true"], .field-error, .cc__error, [data-error-summary], [data-reviewer-only], .alert';
  function wordsOf(roots) {
    var out = [];
    function walk(n, isRoot) {
      if (n.nodeType === 3) { out.push(n.nodeValue); return; }
      if (n.nodeType !== 1) return;
      if (!isRoot && (n.hidden || n.matches(SKIP))) return;
      for (var c = n.firstChild; c; c = c.nextSibling) walk(c, false);
      out.push(' ');
    }
    roots.forEach(function (r) { if (r) walk(r, true); });
    var t = out.join(' ').replace(/[·•×]/g, ' ').trim();
    return t ? t.split(/\s+/).filter(function (w) { return /[A-Za-z0-9]/.test(w); }).length : 0;
  }
    function computeWordCounts() {
    // Pristine assumptions: step 1 unsigned (sign row shown), step 2 as first seen.
    var signRow = $('#signrow1'), done = $('#done1'), back = $('#o3-back-note');
    var saved = [signRow.hidden, done.hidden, back.hidden];
    signRow.hidden = false; done.hidden = true; back.hidden = true;
    var prog = $('#o3-progress');
    var expanders = $$('.pm .exp__panel').map(function (p) { var h = p.hidden; p.hidden = true; return [p, h]; });
    ['1', '2'].forEach(function (i) {
      var v = 'step' + i;
      $('#wc' + i).textContent = String(wordsOf([prog, $('#o3-' + v)]));
    });
    expanders.forEach(function (x) { x[0].hidden = x[1]; });
    signRow.hidden = saved[0]; done.hidden = saved[1]; back.hidden = saved[2];
  }

  /* ---------- states ---------- */
  var S1 = 'Step 1 · Form 8821', S2 = 'Step 2 · Share with LifeLock';
  Kit.init({
    title: 'Two short steps',
    states: [

      { id: 's1', label: '1.1 Initial', group: S1, view: 'step1' },
      { id: 's1-progress', label: '1.2 In progress', group: S1, view: 'step1', enter: function () { $('#c-8821').checked = true; Kit.signature.set('#sig1', f.persona.name); } },
      { id: 's1-error', label: '1.3 Validation error', group: S1, view: 'step1', enter: function () { v1({ focus: false }); Kit.scrollTo($('#o3-sum1'), 'start'); } },
      /* §0b.2: step 1 has no expanders after the duplication cut; the detail path for the 8821 is the Details center. */
      { id: 's1-expanded', label: '1.4 Details (no expanders; Form 8821 line by line)', group: S1, view: 'step1', enter: function () { Kit.openDetails('form'); } },
      { id: 's1-records', label: '1.5 Records we\'ll check, and why', group: S1, view: 'step1', enter: function () { Kit.openRecords(); } },
      { id: 's1-viewer', label: '1.6 Form 8821 (on request)', group: S1, view: 'step1', enter: function () { Kit.openViewer(); } },
      { id: 's1-notnow', label: '1.9 "Not now" confirmation', group: S1, view: 'step1', enter: function () { Kit.dialog.open('dlg-not-now'); } },
      { id: 's1-signing', label: '1.10 Signing Form 8821', group: S1, view: 'step1', enter: function () { fill1(); signing(1); } },
      { id: 's1-failed', label: '1.11 Signing failed', group: S1, view: 'step1', enter: function () { fill1(); showFailure(1); } },
      { id: 's1-signed', label: '1.12 Form 8821 signed (seen only via Back from step 2)', group: S1, view: 'step1', enter: function () { setSigned1(true); step1Mode(true, false); Kit.scrollTo($('#done1'), 'nearest'); } },
      { id: 's1-details', label: '1.x Details center: Form 8821', group: S1, view: 'step1', enter: function () { Kit.openDetails('form'); } },

      { id: 's2', label: '2.1 Initial', group: S2, view: 'step2', enter: at2 },
      { id: 's2-progress', label: '2.2 In progress', group: S2, view: 'step2', enter: function () { at2(); $('#c-use').checked = true; Kit.signature.set('#sig2', f.persona.name); } },
      { id: 's2-error', label: '2.3 Validation error', group: S2, view: 'step2', enter: function () { at2(); $('#c-use').checked = true; v2({ focus: false }); Kit.scrollTo($('#o3-sum2'), 'start'); } },
      { id: 's2-expanded', label: '2.4 Details expanded', group: S2, view: 'step2', enter: function () { at2(); Kit.expander.openAll('#o3-step2'); Kit.scrollTo($('#o3-step2 .o3-more'), 'start'); } },
      { id: 's2-why', label: '2.5 Why does LifeLock need this? (half-sheet)', group: S2, view: 'step2', enter: function () { at2(); Kit.openWhyLifeLock(); } },
      { id: 's2-consent', label: '2.7 Full consent document', group: S2, view: 'step2', enter: function () { at2(); Kit.openFullConsent(); } },
      { id: 's2-notnow', label: '2.9 "Not now" after 8821 signed', group: S2, view: 'step2', enter: function () { at2(); Kit.dialog.open('dlg-not-now'); } },
      { id: 's2-signing', label: '2.10 Signing consent', group: S2, view: 'step2', enter: function () { at2(); fill2(); signing(2); } },
      { id: 's2-failed', label: '2.11 Step 2 signing failed', group: S2, view: 'step2', enter: function () { at2(); fill2(); showFailure(2); } },
      { id: 's2-back', label: '2.x Back from step 2', group: S2, view: 'step1', enter: function () { setSigned1(true); step1Mode(true, true); } },
      { id: 's2-details', label: '2.x Details center: what Gen receives', group: S2, view: 'step2', enter: function () { at2(); Kit.openDetails('gen'); } },

      { id: 'receipt', label: '12. Receipt (both signed records)', group: 'End' },
      { id: 'receipt-viewer', label: '12b. Receipt: signed Form 8821 viewer', group: 'End', view: 'receipt', enter: function () { Kit.openViewer({ signed: true }); } },
      { id: 'almost', label: 'Almost done (8821 signed, step 2 left)', group: 'End', enter: function () { setSigned1(true); } },
      { id: 'declined', label: '13. Declined (nothing signed)', group: 'End' },

      { id: 'details', label: 'Details center (top)', group: 'Detail path', view: 'step1', enter: function () { Kit.openDetails(); } },
      { id: 'details-records', label: 'Details center: records', group: 'Detail path', view: 'step1', enter: function () { Kit.openDetails('records'); } },
      { id: 'details-faq', label: 'Details center: FAQ', group: 'Detail path', view: 'step2', enter: function () { at2(); Kit.openDetails('faq'); } }
    ],
    reset: function () {
      setSigned1(false);
      step1Mode(false, false);
      hideFailures();
    },
    ready: function () { computeWordCounts(); }
  });

  /* Chrome follows every state change (including in-flow Kit.go). */
  function sync() {
    var view = document.documentElement.getAttribute('data-kit-view');
    if (view === 'step1') step1Mode(signed1, Kit.getState() === 's2-back');
    updateChrome(view);
  }
  Kit.on('state', sync);
  sync();
})();
