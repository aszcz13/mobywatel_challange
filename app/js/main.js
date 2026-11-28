/* Start aplikacji — ostatni skrypt. */
(function () {
  'use strict';
  window.MO = window.MO || {};

  function syncRoot(s) {
    var root = document.documentElement;
    root.classList.toggle('tech-on', !!(s && s.tech));
    if (s && s.persona) root.setAttribute('data-persona', s.persona);
  }

  function startClock() {
    var clock = document.getElementById('sbClock');
    if (!clock) return;
    var tick = function () {
      clock.textContent = MO.ui.fmtTime(new Date(), false);
      clock.setAttribute('datetime', new Date().toISOString());
    };
    tick();
    setInterval(tick, 1000);
  }

  function boot() {
    var params = MO.state.params();
    var s = MO.state.get();

    syncRoot(s);
    MO.state.on('change', syncRoot);

    if (params.demo === 'dual') {
      document.documentElement.classList.add('demo-dual');
    }

    startClock();

    var start = params.ekran && MO.router.has(params.ekran) ? params.ekran : 'lock';
    var startParams = {};
    if (params.doc) startParams.doc = params.doc;
    MO.router.go(start, startParams, { transition: 'none', replace: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
