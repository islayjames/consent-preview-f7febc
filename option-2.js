/* Option 2: Two permissions. Page wiring on top of shared/kit.js. */
(function () {
  'use strict';
  var C = window.CONTENT;
  var F = C.facts;
  var simulateFail = false;

  var MSG = {
    c1: 'Check Permission 1 to turn on alerts. Alerts need both permissions. If you\'d rather not, choose Not now.',
    c2: 'Check Permission 2 to turn on alerts. Alerts need both permissions. If you don\'t want to share with Gen Digital Inc., choose Not now: nothing is filed or shared.',
    title: 'To turn on alerts, please fix the following:',
    titleOne: 'To turn on alerts, please fix this:'
  };

  function $(s) { return document.querySelector(s); }
  function check(sel, on) { var i = $(sel); i.checked = on !== false; i.dispatchEvent(new Event('change', { bubbles: true })); }
  function typeName() { Kit.signature.set('#sig', F.persona.name); }
  function fill() { check('#c1'); check('#c2'); typeName(); }

  function validate(opts) {
    opts = opts || {};
    var checks = [{ input: '#c1', message: MSG.c1 }, { input: '#c2', message: MSG.c2 }];
    var missing = checks.filter(function (c) { return !$(c.input).checked; }).length + (Kit.signature.validate('#sig').valid ? 0 : 1);
    return Kit.form.validate({
      checks: checks,
      signature: '#sig',
      title: missing === 1 ? MSG.titleOne : MSG.title,
      focus: opts.focus
    });
  }

  function setLabel(t) { var l = $('#sign .btn__label'); if (l) l.textContent = t; }
  function showFailure() {
    var a = $('#sign-failed'); a.hidden = false;
    setLabel('Try again');
    Kit.scrollTo(a, 'nearest');
  }
  function hideFailure() { $('#sign-failed').hidden = true; setLabel('Sign and turn on alerts'); }

  /* Fill receipt facts */
  function fillFacts() {
    var map = { date: F.date, sessionRef: F.sessionRef, signedTimestamp: F.signedTimestamp, name: F.persona.name };
    Kit.$$('[data-f]').forEach(function (n) { n.textContent = map[n.getAttribute('data-f')] || ''; });
  }


  /* Word counts (notes panel) */
  function surfaceCount() { return Kit.countWords('#main-screen'); }
  function liveCount() {
    var v = document.documentElement.getAttribute('data-kit-view');
    var el = $('#wc-live'); if (!el) return;
    el.textContent = v === 'main' ? String(surfaceCount())  : String(Kit.countWords('.pm__inner'));
  }
  Kit.on('state', function () { setTimeout(liveCount, 0); });

  /* Interaction ----------------------------------------------------------- */

  $('#sign').addEventListener('click', function () {
    if (this.getAttribute('aria-busy') === 'true') return;
    if (!validate()) return;
    $('#sign-failed').hidden = true;
    Kit.setBusy(Kit.product(), true, { button: '#sign', label: 'Signing…' });
    setTimeout(function () {
      if (simulateFail) {
        Kit.setBusy(Kit.product(), false, { button: '#sign' });
        showFailure();
        $('#sign').focus({ preventScroll: true });
        return;
      }
      /* Kit.setBusy disables every control in .pm, including the receipt's buttons; release it first. */
      Kit.setBusy(Kit.product(), false, { button: '#sign' });
      hideFailure();
      Kit.go('receipt');
      Kit.toast(C.ui.toastSigned);
    }, 1400);
  });

  $('#confirm-decline').addEventListener('click', function () { Kit.dialog.close(); Kit.go('declined'); });
  $('#back-dashboard').addEventListener('click', function () { Kit.setState('pristine'); });

  var failBtn = $('#rt-fail');
  failBtn.addEventListener('click', function () {
    simulateFail = !simulateFail;
    failBtn.setAttribute('aria-pressed', simulateFail ? 'true' : 'false');
    Kit.toast(simulateFail ? 'Reviewer: the next Sign will fail.' : 'Reviewer: signing will succeed.', { tone: 'info', timeout: 2200 });
  });

  fillFacts();

  /* States ------------------------------------------------------------------ */
  Kit.init({
    title: 'Two permissions',
    states: [
      { id: 'pristine', label: '1. Initial', group: 'Main', view: 'main' },
      { id: 'progress', label: '2. In progress', group: 'Main', view: 'main',
        enter: function () { check('#c1'); typeName(); } },
      { id: 'error', label: '3. Validation error (nothing checked)', group: 'Main', view: 'main',
        enter: function () { validate({ focus: false }); setTimeout(function () { Kit.scrollTo(document.querySelector('[data-error-summary]'), 'start'); }, 30); } },
      { id: 'only1', label: '3a. Only Permission 1 checked', group: 'Main', view: 'main',
        enter: function () { check('#c1'); typeName(); validate({ focus: false }); } },
      { id: 'only2', label: '3b. Only Permission 2 checked', group: 'Main', view: 'main',
        enter: function () { check('#c2'); typeName(); validate({ focus: false }); } },
      /* Round 2: the full legal text is behind a link, so there is nothing to expand; state 4 is the Details center. */
      { id: 'expanded', label: '4. Details (no expanders; see every detail)', group: 'Main', view: 'main', enter: function () { Kit.openDetails(); } },
      { id: 'signing', label: '10. Signing', group: 'Main', view: 'main',
        enter: function () { fill(); Kit.setBusy(Kit.product(), true, { button: '#sign', label: 'Signing…' }); Kit.scrollTo($('.sign-row'), 'nearest'); } },
      { id: 'failed', label: '11. Signing failed', group: 'Main', view: 'main',
        enter: function () { fill(); showFailure(); } },

      { id: 'records', label: '5. Records we\'ll check, and why', group: 'Modals', view: 'main', enter: function () { Kit.openRecords(); } },
      { id: 'viewer', label: '6. Form 8821 (on request)', group: 'Modals', view: 'main', enter: function () { Kit.openViewer(); } },
      { id: 'consent', label: '7. Full consent document', group: 'Modals', view: 'main', enter: function () { Kit.openFullConsent(); } },
      { id: 'why', label: 'Why does LifeLock need this? (half-sheet)', group: 'Modals', view: 'main', enter: function () { Kit.openWhyLifeLock(); } },
      { id: 'notnow', label: '9. Not now', group: 'Modals', view: 'main', enter: function () { Kit.dialog.open('dlg-not-now'); } },

      { id: 'receipt', label: '12. Receipt', group: 'End' },
      { id: 'receipt-viewer', label: '12a. Receipt: signed Form 8821', group: 'End', view: 'receipt', enter: function () { Kit.openViewer({ signed: true }); } },
      { id: 'declined', label: '13. Declined', group: 'End' },

      { id: 'details', label: 'Details center (top)', group: 'Detail path', view: 'main', enter: function () { Kit.openDetails(); } },
      { id: 'details-gen', label: 'Details center: what Gen receives', group: 'Detail path', view: 'main', enter: function () { Kit.openDetails('gen'); } }
    ],
    reset: function () { hideFailure(); },
    ready: function () {
      /* Measure the pristine surfaces once, then restore the requested state. */
      var back = Kit.getState();
      var notes = !$('#notes').hidden;
      Kit.setState('pristine', { quiet: true });
      $('#wc-surface').textContent = String(surfaceCount());
      Kit.setState(back, { quiet: true });
      Kit.setNotes(notes, false);
      liveCount();
    }
  });
})();
