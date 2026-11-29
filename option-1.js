/* Option 1: One screen, one tap. Wiring on top of shared/kit.js. */
(function () {
  'use strict';
  var C = window.CONTENT;
  var f = C.facts;
  var simulateFail = false;
  var signTimer = null;

  /* "Why?" links: rendered by the kit helper so they match every option. */
  Kit.$$('[data-why]').forEach(function (n) {
    n.outerHTML = Kit.whyLinkHTML(n.getAttribute('data-why'), null, n.getAttribute('data-why-sr'));
  });
  document.getElementById('dlg-not-now-body').textContent = C.ui.notNow.body;
  /* Reframed Gen data flow (brief §0b.5, DRAFT) */
  Kit.$$('[data-gen]').forEach(function (n) { n.textContent = C.genData[n.getAttribute('data-gen')]; });

  /* Receipt ---------------------------------------------------------------- */
  document.getElementById('receipt-view').innerHTML =
    '<article class="receipt">' +
      '<div class="receipt__head"><span class="receipt__badge">' + Kit.icon('check') + '</span><div>' +
        '<h1 class="receipt__title">IRS tax-fraud alerts are turning on</h1>' +
        '<p class="receipt__sub">You signed on ' + f.date + '. A copy is saved to your LifeLock account.</p></div></div>' +
      '<div class="receipt__section"><dl class="kv">' +
        '<dt>Reference</dt><dd>' + f.sessionRef + '</dd>' +
        '<dt>Signed</dt><dd>' + f.signedTimestamp + '</dd>' +
        '<dt>Signed by</dt><dd>' + f.persona.name + '</dd>' +
        '<dt>Shared with</dt><dd>Gen Digital Inc. (LifeLock)</dd>' +
        '<dt>Tax years</dt><dd>2025 through 2029</dd>' +
        '<dt>Ends</dt><dd>Until November 28, 2029, or until you revoke your consent or cancel your LifeLock subscription</dd>' +
      '</dl></div>' +
      '<div class="receipt__section"><h2 class="h4">Your copies</h2><ul class="downloads">' +
        '<li><a class="dl" data-asset-href="' + f.form8821.signed.pdf + '" download><span class="dl__icon">' + Kit.icon('file') + '</span><span class="dl__text"><span class="dl__title">Signed Form 8821</span><span class="dl__meta">PDF · 2 pages</span></span><span class="dl__go">' + Kit.icon('download') + '</span></a></li>' +
        '<li><button type="button" class="dl" data-open="viewer-signed"><span class="dl__icon">' + Kit.icon('eye') + '</span><span class="dl__text"><span class="dl__title">View signed Form 8821</span><span class="dl__meta">Opens here</span></span><span class="dl__go">' + Kit.icon('chevron-right') + '</span></button></li>' +
        '<li><button type="button" class="dl" data-open="print-consent"><span class="dl__icon">' + Kit.icon('print') + '</span><span class="dl__text"><span class="dl__title">Your consent</span><span class="dl__meta">Print or save as PDF</span></span><span class="dl__go">' + Kit.icon('chevron-right') + '</span></button></li>' +
      '</ul></div>' +
      '<div class="receipt__section"><h2 class="h4">What happens next</h2><ul class="ticks">' +
        '<li>Tax Guardian sends your Form 8821 to the IRS for processing.</li>' +
        '<li>Once it\'s processed, Tax Guardian starts checking your records, and LifeLock alerts you if something needs your attention.</li>' +
      '</ul></div>' +
      '<div class="receipt__section"><h2 class="h4">Change your mind</h2><p class="body" style="margin:0">You can revoke your consent at any time in the LifeLock app. [GEN TO CONFIRM: menu path, e.g. Settings &gt; Tax monitoring.]</p></div>' +
      '<div class="receipt__section"><div data-render-late="details-entry"></div></div>' +
      '<div class="actions"><button type="button" class="btn btn--primary" id="done">Back to dashboard</button></div>' +
    '</article>';
  Kit.resolveAssets(document.getElementById('receipt-view'));
  Kit.$$('[data-render-late="details-entry"]').forEach(function (n) { n.innerHTML = Kit.detailsEntryHTML('after'); });

  /* Signing ---------------------------------------------------------------- */
  var failedEl = document.getElementById('failed');
  var signBtn = document.getElementById('sign');
  function label(t) { var l = Kit.$('#sign .btn__label'); if (l) l.textContent = t; }

  function validate(focus) {
    return Kit.form.validate({
      checks: [{ input: '#c1', message: 'Check the box to authorize Tax Guardian and sharing with Gen Digital Inc., or choose Not now.' }],
      signature: '#sig',
      focus: focus !== false
    });
  }
  function showFailure(scroll) {
    failedEl.hidden = false;
    label('Try again');
    if (scroll !== false) Kit.scrollTo(failedEl, 'start');
  }
  function sign() {
    if (signBtn.getAttribute('aria-busy') === 'true') return;
    if (!validate(true)) return;
    failedEl.hidden = true;
    Kit.setBusy(Kit.product(), true, { button: '#sign' });
    signTimer = setTimeout(function () {
      signTimer = null;
      Kit.setBusy(Kit.product(), false, { button: '#sign' });
      if (simulateFail) { showFailure(); failedEl.focus({ preventScroll: true }); Kit.toast('Signing didn\'t finish. Nothing was lost.', { tone: 'error' }); return; }
      Kit.go('receipt');
      Kit.toast('Signed. IRS tax-fraud alerts are turning on.');
    }, 1400);
  }
  signBtn.addEventListener('click', sign);

  document.getElementById('confirm-decline').addEventListener('click', function () { Kit.dialog.close(); Kit.go('declined'); });
  document.addEventListener('click', function (e) {
    var t = e.target.closest('#back-dash, #done');
    if (t) { Kit.toast('This prototype ends here: the LifeLock dashboard is the host page.', { tone: 'info' }); return; }
    if (e.target.closest('#restart')) Kit.setState('pristine');
  });

  /* Reviewer control: Simulate failure (outside the product) */
  var failBtn = document.getElementById('rt-fail');
  failBtn.addEventListener('click', function () {
    simulateFail = !simulateFail;
    failBtn.setAttribute('aria-pressed', simulateFail ? 'true' : 'false');
  });

  /* Reviewer metric: all visible words before expansion */
  function refreshAll() {
    var main = document.getElementById('first-screen');
    var foot = Kit.$('.pm__footer');
    var n = main && !main.hidden ? Kit.countWords(main) : 0;
    if (foot && !foot.hidden) n += Kit.countWords(foot);
    var out = document.getElementById('wc-all'); if (out) out.textContent = n ? String(n) : '–';
  }

  /* States ----------------------------------------------------------------- */
  function check() { document.getElementById('c1').checked = true; }
  function name() { Kit.signature.set('#sig', f.persona.name); }
  function fill() { check(); name(); }
  function showSignBar() { Kit.scrollTo(Kit.$('.o1-signarea'), 'start'); }

  Kit.init({
    title: 'One screen, one tap',
    states: [
      { id: 'pristine', label: '1. Initial', group: 'Main', view: 'main' },
      { id: 'progress', label: '2. In progress (box + name)', group: 'Main', view: 'main', enter: function () { fill(); showSignBar(); } },
      { id: 'progress-box', label: '2a. In progress: box checked, no name', group: 'Main', view: 'main', enter: function () { check(); showSignBar(); } },
      { id: 'progress-name', label: '2b. In progress: name typed, box unchecked', group: 'Main', view: 'main', enter: function () { name(); showSignBar(); } },
      { id: 'error', label: '3. Validation error: nothing done', group: 'Validation', view: 'main', enter: function () { validate(false); } },
      { id: 'error-name', label: '3a. Error: box checked, name missing', group: 'Validation', view: 'main', enter: function () { check(); validate(false); } },
      { id: 'error-box', label: '3b. Error: name typed, box unchecked', group: 'Validation', view: 'main', enter: function () { name(); validate(false); } },
      /* No expanders on this screen any more (§0b.2: the Form 8821 expander repeated the facts table). State 4 is the detail path for the 8821. */
      { id: 'expanded', label: '4. Details (no expanders; Form 8821 line by line)', group: 'Main', view: 'main', enter: function () { Kit.openDetails('form'); } },
      { id: 'records', label: '5. Records we\'ll check, and why', group: 'Modals', view: 'main', enter: function () { Kit.openRecords(); } },
      { id: 'viewer', label: '6. Form 8821 (on request)', group: 'Modals', view: 'main', enter: function () { Kit.openViewer(); } },
      { id: 'viewer-100', label: '6a. Form 8821, 100%, page 2', group: 'Modals', view: 'main', enter: function () { Kit.openViewer({ zoom: 'actual', page: 2 }); } },
      { id: 'consent', label: '7. Full consent document', group: 'Modals', view: 'main', enter: function () { Kit.openFullConsent(); } },
      { id: 'notnow', label: '9. "Not now" confirmation', group: 'Modals', view: 'main', enter: function () { Kit.dialog.open('dlg-not-now'); } },
      { id: 'signing', label: '10. Signing in progress', group: 'Signing', view: 'main', enter: function () { fill(); Kit.setBusy(Kit.product(), true, { button: '#sign' }); showSignBar(); } },
      { id: 'failed', label: '11. Signing failed', group: 'Signing', view: 'main', enter: function () { fill(); showFailure(); } },
      { id: 'receipt', label: '12. Success / receipt', group: 'End' },
      { id: 'receipt-viewer', label: '12a. Receipt: signed 8821', group: 'End', view: 'receipt', enter: function () { Kit.openViewer({ signed: true }); } },
      { id: 'declined', label: '13. Declined / exit', group: 'End' },
      { id: 'details', label: 'Details center (top)', group: 'Detail path', view: 'main', enter: function () { Kit.openDetails(); } },
      { id: 'details-parties', label: 'Details: Who (from "Why?")', group: 'Detail path', view: 'main', enter: function () { Kit.openDetails('parties'); } },
      { id: 'details-gen', label: 'Details: Gen Digital (from "Why?")', group: 'Detail path', view: 'main', enter: function () { Kit.openDetails('gen'); } },
      { id: 'details-revoke', label: 'Details: How to stop (from "Why?")', group: 'Detail path', view: 'main', enter: function () { Kit.openDetails('revoke'); } }
    ],
    reset: function () {
      if (signTimer) { clearTimeout(signTimer); signTimer = null; }
      failedEl.hidden = true;
      label('Sign and turn on alerts');
    }
  });
  Kit.on('state', function () { setTimeout(refreshAll, 0); });
  refreshAll();
})();
