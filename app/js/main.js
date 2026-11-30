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

  /* Jednorazowa podpowiedź na ekranie blokady (zapamiętana w localStorage; bez niej działa normalnie). */
  var HINT_KEY = 'mo-hint-lock-v1';

  function hintSeen() {
    try { return window.localStorage.getItem(HINT_KEY) === '1'; } catch (e) { return false; }
  }

  function hintRemember() {
    try { window.localStorage.setItem(HINT_KEY, '1'); } catch (e) { /* prywatne okno: podpowiedź wróci */ }
  }

  function firstHint() {
    if (hintSeen()) return;
    var phone = document.getElementById('phone');
    if (!phone) return;
    var mobile = !!(window.matchMedia && window.matchMedia('(max-width: 520px)').matches);
    var tail = mobile
      ? 'Trzy szybkie stuknięcia w zegar otwierają panel pokazu.'
      : 'Panel po prawej prowadzi przez pokaz.';

    var hint = document.createElement('div');
    hint.className = 'fx-hint';
    hint.setAttribute('role', 'note');

    var text = document.createElement('p');
    text.className = 'fx-hint-text';
    text.textContent = 'Dotknij karty legitymacji, żeby ją okazać — bez odblokowania. ' + tail;

    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'fx-hint-x';
    close.setAttribute('aria-label', 'Zamknij podpowiedź');
    close.textContent = '×';
    close.addEventListener('click', function () {
      hintRemember();
      if (hint.parentNode) hint.parentNode.removeChild(hint);
    });

    hint.appendChild(text);
    hint.appendChild(close);
    phone.appendChild(hint);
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
    firstHint();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
