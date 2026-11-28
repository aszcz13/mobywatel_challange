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

  /* Telefon + panel skalują się do wysokości okna (np. laptop 1280x720). */
  function fit() {
    var h = window.innerHeight || 900;
    var k = Math.max(.55, Math.min(1, (h - 96) / 866));
    document.documentElement.style.setProperty('--k', k.toFixed(3));
  }

  function boot() {
    fit();
    window.addEventListener('resize', fit);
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
    Object.keys(params).forEach(function (k) {
      if (['ekran', 'reset', 'osoba', 'tech', 'demo'].indexOf(k) === -1) startParams[k] = params[k];
    });
    MO.router.go(start, startParams, { transition: 'none', replace: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
