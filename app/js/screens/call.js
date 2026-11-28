/* Ekrany F: połączenie przychodzące z werdyktem (F2), „Dlaczego?”, blokada 24 h (F3),
   telefon Kuby i widok dwóch telefonów (?demo=dual).
   Każdy widok to para: html (string) + mount(root, ctx) → cleanup. Ten sam kod obsługuje ekrany routera
   i ramki widoku dwóch telefonów; różni je tylko ctx (nawigacja, powiadomienia, blokada). */
(function () {
  'use strict';
  window.MO = window.MO || {};

  var NUM_ZUS = '+48 22 560 16 00';
  var NUM_OBCY = '+48 732 118 904';
  var PANEL_MS = 800;     // panel mObywatela wsuwa się po 0,8 s
  var REVEAL_MS = 2000;   // werdykt po „Sprawdzam połączenie…”
  var HOLD_MS = 2000;     // „Ktoś mnie naciska”: przytrzymanie 2 s
  var LOCK_MS = 24 * 60 * 60 * 1000;
  var RING_R = 18;
  var RING_C = 2 * Math.PI * RING_R;

  var VERDICTS = {
    green: {
      number: NUM_ZUS, label: 'ZUS Siedlce',
      head: 'Połączenie potwierdzone',
      body: 'Dzwoni p. Anna Kowalska, ZUS Siedlce. Kod rozmowy: <strong>4821</strong>. Poproś ją, żeby go podała.'
    },
    red: {
      number: NUM_ZUS, label: 'ZUS Siedlce',
      head: 'To prawie na pewno oszust',
      body: 'Ten numer ZUS nigdy nie dzwoni (baza UKE: tylko przychodzące). Rozłącz się.'
    },
    yellow: {
      number: NUM_ZUS, label: 'ZUS Siedlce',
      head: 'Numer prawdziwy, ale rozmowy nikt nie zgłosił',
      body: 'Rozłącz się i oddzwoń sam.'
    },
    unknown: {
      number: NUM_OBCY, label: 'Brak w rejestrach',
      head: 'Nieznany numer',
      body: 'ZUS nigdy nie prosi o kod BLIK, przelew ani instalację aplikacji.'
    }
  };

  var HANDSET = '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>';

  var dual = null; // otwarty widok dwóch telefonów: {host, T, slots, noteT}

  /* ---------- Drobne helpery ---------- */
  function ic(name, size) { return MO.ui.icon(name, size); }
  function esc(s) { return MO.ui.esc(s); }
  function plain(html) { return String(html).replace(/<[^>]+>/g, ''); }
  function capFirst(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function handset(size, rot) {
    return '<svg class="cl-hs" viewBox="0 0 24 24" width="' + size + '" height="' + size +
      '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"' +
      ' style="transform:rotate(' + rot + 'deg)" aria-hidden="true" focusable="false">' + HANDSET + '</svg>';
  }
  function fmtHMS(ms) {
    var s = Math.floor(ms / 1000);
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var x = s % 60;
    return [h, m, x].map(function (n) { return String(n).padStart(2, '0'); }).join(':');
  }
  function verdictKey(p) {
    var k = p && p.verdict;
    return Object.prototype.hasOwnProperty.call(VERDICTS, k) ? k : 'yellow';
  }

  /* Zegar/timery z jednym miejscem sprzątania. */
  function Timers() {
    var fns = [];
    var dead = false;
    function add(fn) { if (dead) fn(); else fns.push(fn); }
    return {
      t: function (fn, ms) { var id = setTimeout(fn, ms); add(function () { clearTimeout(id); }); return id; },
      every: function (fn, ms) { var id = setInterval(fn, ms); add(function () { clearInterval(id); }); return id; },
      on: add,
      done: function () {
        dead = true;
        fns.splice(0).forEach(function (f) { try { f(); } catch (e) { /* ignore */ } });
      }
    };
  }

  /* ---------- Blokada 24 h (F3) ---------- */
  // force=true: nowe 24 h (przytrzymanie przycisku). force=false: zachowaj aktywną blokadę.
  function startLockdown(force) {
    var now = Date.now();
    var cur = null;
    try { cur = MO.state.get().lockdown; } catch (e) { cur = null; }
    var curT = cur ? Date.parse(cur) : NaN;
    if (!force && !isNaN(curT) && curT > now) return new Date(curT);
    var end = new Date(now + LOCK_MS);
    try { MO.state.set({ lockdown: end.toISOString() }); } catch (e) { /* ignore */ }
    return end;
  }

  /* ---------- Kontekst nawigacji: ekran routera albo ramka widoku dwóch telefonów ---------- */
  function routerCtx() {
    return {
      dual: false,
      notify: function (text, kind) { MO.ui.toast(text, { kind: kind || 'info', ms: 4200 }); },
      nav: function (name, params, opts) { MO.router.go(name, params || {}, opts || {}); },
      onLockdown: function () {
        startLockdown(true);
        MO.router.go('lockdown', {}, { transition: 'up' });
      }
    };
  }

  function dualCtx() {
    return {
      dual: true,
      notify: function (text) { note(text); },
      nav: function () { note('W widoku dwóch telefonów ten przycisk nic nie zmienia.'); },
      onLockdown: function () { startLockdown(true); swapRight(); }
    };
  }

  /* ---------- Połączenie przychodzące (F2) ---------- */
  function verdictHtml(key) {
    var V = VERDICTS[key];
    var acts = '';
    if (key === 'red') {
      acts = '<div class="cl-acts"><button type="button" class="cl-act cl-act-red" data-act="cert">Zgłoś do CERT</button></div>';
    } else if (key === 'yellow') {
      acts = '<div class="cl-acts"><button type="button" class="cl-act cl-act-amber" data-act="info">Zadzwoń na oficjalną infolinię ZUS 22\u00a0560\u00a016\u00a000</button></div>';
    }
    return '<div class="cl-verdict">' +
      '<div class="cl-vhead">' +
        '<button type="button" class="cl-vmain" data-why aria-label="Dlaczego? ' + esc(V.head) + '">' +
          '<span class="cl-shield" aria-hidden="true">' + ic('shield', 26) + '</span>' +
          '<span class="cl-vtxt"><span class="cl-vsub">mObywatel · sprawdzenie</span>' +
          '<span class="cl-vtitle">' + esc(V.head) + '</span></span>' +
        '</button>' +
        '<button type="button" class="cl-speak" data-speak aria-label="Przeczytaj głosem" disabled>' + ic('speaker', 24) + '</button>' +
      '</div>' +
      '<div class="cl-vbody">' +
        '<p class="cl-vmsg">' + V.body + '</p>' +
        acts +
        '<button type="button" class="cl-why-link" data-why>Dlaczego to widzę? <span aria-hidden="true">›</span></button>' +
        MO.ui.techTag(['register', 'dno', 'bielik', 'eleven']) +
      '</div>' +
    '</div>';
  }

  function holdHtml() {
    return '<div class="cl-holdwrap">' +
      '<button type="button" class="cl-hold" aria-label="Ktoś mnie naciska. Przytrzymaj przycisk przez 2 sekundy.">' +
        '<span class="cl-hring">' +
          '<svg class="cl-ring" viewBox="0 0 44 44" aria-hidden="true">' +
            '<circle class="cl-hr-bg" cx="22" cy="22" r="' + RING_R + '"/>' +
            '<circle class="cl-hr-fg" cx="22" cy="22" r="' + RING_R + '" transform="rotate(-90 22 22)"/>' +
          '</svg>' + ic('hand', 22) +
        '</span>' +
        '<span class="cl-hold-txt"><b>Ktoś mnie naciska</b><small>Przytrzymaj 2 sekundy</small></span>' +
      '</button>' +
    '</div>';
  }

  function callHtml(key) {
    var V = VERDICTS[key];
    var hold = key === 'yellow' || key === 'unknown';
    return '<section class="cl-call cl-v-' + key + '" data-verdict="' + key + '">' +
      '<div class="cl-wall" aria-hidden="true"><i class="cl-blob b1"></i><i class="cl-blob b2"></i><i class="cl-blob b3"></i></div>' +
      '<header class="cl-top">' +
        '<div class="cl-avatar" aria-hidden="true">' + ic('office', 34) + '</div>' +
        '<p class="cl-kicker">Połączenie przychodzące</p>' +
        '<h1 class="cl-num">' + esc(V.number) + '</h1>' +
        '<p class="cl-label">' + esc(V.label) + '</p>' +
      '</header>' +
      '<div class="cl-btns">' +
        '<div class="cl-bw"><button type="button" class="cl-round cl-no" data-act="reject" aria-label="Odrzuć">' + handset(34, 135) + '</button><span>Odrzuć</span></div>' +
        '<div class="cl-bw"><button type="button" class="cl-round cl-yes" data-act="accept" aria-label="Odbierz"><span class="cl-pulse" aria-hidden="true"></span>' + handset(34, 0) + '</button><span>Odbierz</span></div>' +
      '</div>' +
      (hold ? holdHtml() : '') +
      '<section class="cl-panel" aria-live="polite">' +
        '<div class="cl-grid">' +
          '<div class="cl-checking"><span class="cl-spin" aria-hidden="true"></span><span>Sprawdzam połączenie…</span></div>' +
          verdictHtml(key) +
        '</div>' +
      '</section>' +
    '</section>';
  }

  /* Przytrzymanie 2 s z pierścieniem postępu. Pointer i klawiatura (Spacja/Enter). */
  function bindHold(root, T, onDone) {
    var btn = root.querySelector('.cl-hold');
    if (!btn) return;
    var fg = btn.querySelector('.cl-hr-fg');
    var start = 0;
    var raf = 0;
    var fired = false;

    fg.style.strokeDasharray = String(RING_C);
    fg.style.strokeDashoffset = String(RING_C);
    function set(p) { fg.style.strokeDashoffset = String(RING_C * (1 - p)); }

    function tick(now) {
      var p = Math.min(1, (now - start) / HOLD_MS);
      set(p);
      if (p >= 1) {
        raf = 0;
        fired = true;
        btn.classList.remove('is-holding');
        btn.classList.add('is-done');
        onDone();
        return;
      }
      raf = requestAnimationFrame(tick);
    }
    function down() {
      if (fired) return;
      if (raf) cancelAnimationFrame(raf);
      start = performance.now();
      btn.classList.add('is-holding');
      raf = requestAnimationFrame(tick);
    }
    function up() {
      if (fired) return;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      btn.classList.remove('is-holding');
      fg.style.transition = 'stroke-dashoffset .3s ease';
      set(0);
      T.t(function () { fg.style.transition = ''; }, 320);
    }
    var onPointerDown = function (e) {
      if (e.button > 0) return;
      e.preventDefault();
      down();
    };
    var onKeyDown = function (e) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) down(); }
    };
    var onKeyUp = function (e) { if (e.key === ' ' || e.key === 'Enter') up(); };
    var onCtx = function (e) { e.preventDefault(); };

    btn.addEventListener('pointerdown', onPointerDown);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('keydown', onKeyDown);
    btn.addEventListener('keyup', onKeyUp);
    btn.addEventListener('contextmenu', onCtx);
    T.on(function () {
      if (raf) cancelAnimationFrame(raf);
      btn.removeEventListener('pointerdown', onPointerDown);
      btn.removeEventListener('pointerup', up);
      btn.removeEventListener('pointerleave', up);
      btn.removeEventListener('pointercancel', up);
      btn.removeEventListener('keydown', onKeyDown);
      btn.removeEventListener('keyup', onKeyUp);
      btn.removeEventListener('contextmenu', onCtx);
    });
  }

  function mountCall(root, key, ctx) {
    var V = VERDICTS[key];
    var T = Timers();
    var panel = root.querySelector('.cl-panel');
    var speak = root.querySelector('.cl-speak');

    T.t(function () { panel.classList.add('on'); }, PANEL_MS);
    T.t(function () {
      panel.classList.add('is-revealed');
      if (speak) speak.disabled = false;
    }, REVEAL_MS);

    var onClick = function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-act],[data-why],[data-speak]') : null;
      if (!el || el.disabled) return;
      if (el.hasAttribute('data-why')) { ctx.nav('call-why', {}, { transition: 'push' }); return; }
      if (el.hasAttribute('data-speak')) { MO.ui.speak(V.head + '. ' + plain(V.body)); return; }
      var act = el.getAttribute('data-act');
      if (act === 'reject') { ctx.nav('lock', {}, { transition: 'fade', replace: true }); return; }
      if (act === 'accept') { ctx.notify('Demo: rozmowy nie odbieramy. Najpierw sprawdź, kto dzwoni.', 'info'); return; }
      if (act === 'cert') { ctx.notify('Zgłoszenie zapisane (demo). W prawdziwej usłudze trafi do CERT Polska.', 'ok'); return; }
      if (act === 'info') { ctx.notify('Oddzwoń sam pod numer 22 560 16 00. W prototypie nic nie wybieramy.', 'warn'); }
    };
    root.addEventListener('click', onClick);
    T.on(function () { root.removeEventListener('click', onClick); });

    if (key === 'yellow' || key === 'unknown') {
      bindHold(root, T, function () { ctx.onLockdown(); });
    }
    return function () { T.done(); };
  }

  /* ---------- „Dlaczego?” ---------- */
  function whyHtml() {
    return '<section class="cl-why">' +
      '<header class="cl-bar">' +
        '<button type="button" class="cl-back" data-back aria-label="Wróć">' + ic('back', 22) + '</button>' +
        '<h1>Dlaczego tak?</h1>' +
      '</header>' +
      '<p class="cl-why-lead">Oszust może sprawić, że na telefonie pojawi się numer urzędu, dlatego sam numer nie wystarcza do potwierdzenia.</p>' +
      '<article class="cl-card">' +
        '<h2>Baza DNO w UKE</h2>' +
        '<p>Urzędy nie dzwonią z numerów oznaczonych w bazie DNO jako tylko przychodzące. Połączenie z takiego numeru, które podaje się za urząd, to podszywanie się, a operatorzy mają obowiązek je blokować.</p>' +
        MO.ui.techTag(['dno', 'register']) +
      '</article>' +
      MO.ui.legalCard('naduzycia') +
      '<article class="cl-card cl-safe">' +
        '<h2>Bezpiecznie w sieci</h2>' +
        '<p>Podejrzane połączenie możesz zgłosić w usłudze „Bezpiecznie w sieci” w aplikacji mObywatel.</p>' +
      '</article>' +
      '<button type="button" class="cl-btn cl-btn-ghost" data-back>Wróć do połączenia</button>' +
    '</section>';
  }

  function mountWhy(root) {
    var onClick = function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-back]') : null;
      if (b) MO.router.back();
    };
    root.addEventListener('click', onClick);
    return function () { root.removeEventListener('click', onClick); };
  }

  /* ---------- Blokada 24 h (F3) ---------- */
  function lockdownHtml() {
    return '<section class="cl-lk">' +
      '<div class="cl-lk-wall" aria-hidden="true"></div>' +
      '<div class="cl-lk-in">' +
        '<div class="cl-lk-ico" aria-hidden="true">' + ic('lock', 44) + '</div>' +
        '<h1 class="cl-lk-title">Zablokowano przelewy i zmiany danych na 24 h</h1>' +
        '<div class="cl-lk-count">' +
          '<span class="cl-lk-lbl">Blokada zdejmie się za</span>' +
          '<span class="cl-lk-time" data-count role="timer" aria-live="off">--:--:--</span>' +
          '<span class="cl-lk-until" data-until></span>' +
        '</div>' +
        '<ul class="cl-lk-list">' +
          '<li>' + ic('check', 18) + '<span>Nie wykonasz przelewu ani płatności BLIK</span></li>' +
          '<li>' + ic('check', 18) + '<span>Nikt nie zmieni danych w Twoich dokumentach</span></li>' +
        '</ul>' +
        '<div class="cl-kubachip">' +
          '<span class="cl-kav" aria-hidden="true">K</span>' +
          '<div><b>Powiadomiliśmy Kubę</b><span>Dostał wiadomość na swój telefon.</span></div>' +
        '</div>' +
        '<button type="button" class="cl-btn cl-btn-light" data-call>Zadzwoń do Kuby</button>' +
        '<button type="button" class="cl-btn cl-btn-ghost" data-kuba>Zobacz telefon Kuby</button>' +
        '<button type="button" class="cl-btn-link" data-exit>Wróć na ekran blokady</button>' +
      '</div>' +
    '</section>';
  }

  function mountLockdown(root, ctx) {
    var T = Timers();
    var end = startLockdown(false);
    var timeEl = root.querySelector('[data-count]');
    var untilEl = root.querySelector('[data-until]');
    if (untilEl) untilEl.textContent = 'Do ' + MO.ui.fmtTime(end, false) + ', ' + MO.ui.fmtDate(end);
    var tick = function () {
      var left = Math.max(0, end.getTime() - Date.now());
      if (timeEl) timeEl.textContent = fmtHMS(left);
    };
    tick();
    T.every(tick, 1000);

    var onClick = function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-call],[data-kuba],[data-exit]') : null;
      if (!el) return;
      if (el.hasAttribute('data-call')) { ctx.notify('Demo: w prawdziwej aplikacji zadzwoni telefon Kuby.', 'info'); return; }
      if (el.hasAttribute('data-kuba')) { ctx.nav('kuba', {}, { transition: 'push' }); return; }
      ctx.nav('lock', {}, { transition: 'fade', replace: true });
    };
    root.addEventListener('click', onClick);
    T.on(function () { root.removeEventListener('click', onClick); });
    return function () { T.done(); };
  }

  /* ---------- Telefon wnuka Kuby ---------- */
  function kubaHtml() {
    return '<section class="cl-kb">' +
      '<div class="cl-kb-wall" aria-hidden="true"></div>' +
      '<div class="cl-kb-clock">' +
        '<p class="cl-kb-date" data-kdate></p>' +
        '<p class="cl-kb-time" data-ktime>--:--</p>' +
      '</div>' +
      '<div class="cl-notif" role="alert">' +
        '<img class="cl-n-ico" src="assets/icon-mobywatel.svg" width="40" height="40" alt="">' +
        '<div class="cl-n-main">' +
          '<div class="cl-n-top"><span>mObywatel</span><time>teraz</time></div>' +
          '<p class="cl-n-title">Babcia Halina włączyła blokadę.</p>' +
          '<p class="cl-n-body">Zadzwoń do niej.</p>' +
        '</div>' +
      '</div>' +
      '<div class="cl-kb-mid"><p class="cl-kb-note">' + ic('lock', 18) + '<span>Blokada aktywna: przelewy i zmiany danych są wstrzymane.</span></p></div>' +
      '<div class="cl-kb-foot">' +
        '<button type="button" class="cl-btn cl-btn-green" data-kcall>Zadzwoń do babci</button>' +
        '<div class="cl-kb-row" aria-hidden="true"><span class="cl-kb-round">' + ic('flash', 22) + '</span><span class="cl-kb-round">' + ic('camera', 22) + '</span></div>' +
        '<button type="button" class="cl-btn-link" data-exit>Zamknij ten telefon</button>' +
      '</div>' +
    '</section>';
  }

  function mountKuba(root, ctx) {
    var T = Timers();
    var dateEl = root.querySelector('[data-kdate]');
    var timeEl = root.querySelector('[data-ktime]');
    var tick = function () {
      var d = new Date();
      if (timeEl) timeEl.textContent = MO.ui.fmtTime(d, false);
      if (dateEl) dateEl.textContent = capFirst(MO.ui.fmtDate(d));
    };
    tick();
    T.every(tick, 1000);

    var onClick = function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-kcall],[data-exit]') : null;
      if (!el) return;
      if (el.hasAttribute('data-kcall')) { ctx.notify('Demo: wybieramy numer babci.', 'info'); return; }
      ctx.nav('lock', {}, { transition: 'fade', replace: true });
    };
    root.addEventListener('click', onClick);
    T.on(function () { root.removeEventListener('click', onClick); });
    return function () { T.done(); };
  }

  /* ---------- Widok dwóch telefonów (?demo=dual) ---------- */
  function frameHtml(side) {
    return '<div class="phone cl-frame sb-light" data-layer="os" data-side="' + side + '">' +
      '<div class="island" aria-hidden="true"></div>' +
      '<div class="status" aria-hidden="true"><span class="status-time cl-fclock">--:--</span>' +
        '<span class="status-icons"><span class="bat"></span></span></div>' +
      '<section class="scr cl-scr"></section>' +
      '<div class="homebar" aria-hidden="true"></div>' +
    '</div>';
  }

  function dualHtml() {
    return '<div class="cl-dual">' +
      '<div class="cl-dual-top">' +
        '<div class="cl-dual-ttl"><b>Widok dwóch telefonów</b><span>Ten sam numer ZUS, dwa różne werdykty</span></div>' +
        '<button type="button" class="cl-dual-exit" data-dual-exit>' + ic('close', 18) + '<span>Zamknij widok</span></button>' +
      '</div>' +
      '<div class="cl-dual-tabs" role="tablist" aria-label="Wybór telefonu">' +
        '<button type="button" role="tab" class="is-on" aria-selected="true" data-tab="0">Zarejestrowana</button>' +
        '<button type="button" role="tab" aria-selected="false" data-tab="1">Podszywanie</button>' +
      '</div>' +
      '<div class="cl-dual-row">' +
        '<figure class="cl-dp is-on">' +
          '<figcaption class="cl-cap cl-cap-ok"><i aria-hidden="true"></i><span>Urzędnik zarejestrował rozmowę</span></figcaption>' +
          frameHtml('L') +
        '</figure>' +
        '<figure class="cl-dp">' +
          '<figcaption class="cl-cap cl-cap-warn" data-cap-r><i aria-hidden="true"></i><span>Ktoś podszywa się pod ten numer</span></figcaption>' +
          frameHtml('R') +
        '</figure>' +
      '</div>' +
      '<p class="cl-dual-note" role="status" aria-live="polite"></p>' +
    '</div>';
  }

  function note(text) {
    if (!dual) return;
    var n = dual.host.querySelector('.cl-dual-note');
    if (!n) return;
    n.textContent = text;
    n.classList.add('on');
    clearTimeout(dual.noteT);
    dual.noteT = setTimeout(function () { n.classList.remove('on'); }, 4200);
  }

  function setSlot(scr, html, mountFn, slot) {
    if (slot.cleanup) {
      try { slot.cleanup(); } catch (e) { /* ignore */ }
      slot.cleanup = null;
    }
    scr.innerHTML = html;
    slot.cleanup = mountFn(scr) || null;
  }

  // Po przytrzymaniu w prawym (oszust) telefonie wnuk dostaje powiadomienie.
  function swapRight() {
    if (!dual) return;
    var host = dual.host;
    var scr = host.querySelector('.cl-frame[data-side="R"] .cl-scr');
    var cap = host.querySelector('[data-cap-r]');
    if (!scr) return;
    setSlot(scr, kubaHtml(), function (root) { return mountKuba(root, dualCtx()); }, dual.slots[1]);
    if (cap) {
      cap.className = 'cl-cap cl-cap-ok';
      cap.innerHTML = '<i aria-hidden="true"></i><span>Telefon Kuby: powiadomienie wysłane</span>';
    }
    note('Kuba dostał powiadomienie: „Babcia Halina włączyła blokadę”.');
  }

  function onDualClick(ev) {
    if (!dual) return;
    var t = ev.target && ev.target.closest ? ev.target.closest('[data-dual-exit],[data-tab]') : null;
    if (!t) return;
    if (t.hasAttribute('data-dual-exit')) { closeDual(); return; }
    var i = Number(t.getAttribute('data-tab'));
    dual.host.querySelectorAll('[data-tab]').forEach(function (b) {
      var on = Number(b.getAttribute('data-tab')) === i;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    dual.host.querySelectorAll('.cl-dp').forEach(function (f, j) { f.classList.toggle('is-on', j === i); });
  }

  function openDual() {
    var host = document.getElementById('dual');
    if (!host || dual) return;
    host.innerHTML = dualHtml();
    var T = Timers();
    var d = { host: host, T: T, slots: [{ cleanup: null }, { cleanup: null }], noteT: 0 };
    dual = d;

    setSlot(host.querySelector('.cl-frame[data-side="L"] .cl-scr'), callHtml('green'),
      function (root) { return mountCall(root, 'green', dualCtx()); }, d.slots[0]);
    setSlot(host.querySelector('.cl-frame[data-side="R"] .cl-scr'), callHtml('yellow'),
      function (root) { return mountCall(root, 'yellow', dualCtx()); }, d.slots[1]);

    var clock = function () {
      var s = MO.ui.fmtTime(new Date(), false);
      host.querySelectorAll('.cl-fclock').forEach(function (e) { e.textContent = s; });
    };
    clock();
    T.every(clock, 1000);

    var fit = function () {
      var cols = host.querySelectorAll('.cl-dp');
      if (window.matchMedia && window.matchMedia('(max-width: 520px)').matches) {
        cols.forEach(function (c) { c.style.zoom = ''; });
        return;
      }
      var s1 = (window.innerHeight - 230) / 844;
      var s2 = (window.innerWidth - 48) / 836;
      var s = Math.max(0.45, Math.min(1, s1, s2));
      cols.forEach(function (c) { c.style.zoom = String(s); });
    };
    fit();
    window.addEventListener('resize', fit);
    T.on(function () { window.removeEventListener('resize', fit); });

    host.addEventListener('click', onDualClick);
    T.on(function () { host.removeEventListener('click', onDualClick); });

    var onKey = function (e) { if (e.key === 'Escape') closeDual(); };
    document.addEventListener('keydown', onKey);
    T.on(function () { document.removeEventListener('keydown', onKey); });

    T.on(function () { clearTimeout(d.noteT); });
  }

  function closeDual() {
    if (!dual) return;
    var d = dual;
    dual = null;
    d.slots.forEach(function (s) {
      if (s.cleanup) {
        try { s.cleanup(); } catch (e) { /* ignore */ }
        s.cleanup = null;
      }
    });
    d.T.done();
    d.host.innerHTML = '';
  }

  /* ---------- Rejestracja ekranów ---------- */
  MO.router.register('call', {
    layer: 'os',
    statusBar: 'light',
    render: function (p) { return callHtml(verdictKey(p)); },
    mount: function (root, p) { return mountCall(root, verdictKey(p), routerCtx()); }
  });

  MO.router.register('call-why', {
    layer: 'os',
    statusBar: 'light',
    render: function () { return whyHtml(); },
    mount: function (root) { return mountWhy(root); }
  });

  MO.router.register('lockdown', {
    layer: 'os',
    statusBar: 'light',
    render: function () { return lockdownHtml(); },
    mount: function (root) { return mountLockdown(root, routerCtx()); }
  });

  MO.router.register('kuba', {
    layer: 'os',
    statusBar: 'light',
    render: function () { return kubaHtml(); },
    mount: function (root) { return mountKuba(root, routerCtx()); }
  });

  /* ---------- Panel reżysera ---------- */
  function showCall(key) {
    closeDual();
    MO.router.go('call', { verdict: key }, { transition: 'up' });
  }

  function endCall() {
    closeDual();
    MO.router.go('lock', {}, { transition: 'fade', replace: true });
  }

  try {
    MO.director.section('calls', 'Połączenia', 40);
    MO.director.button('calls', 'Dzwoni ZUS (prawdziwy)', function () { showCall('green'); },
      { kind: 'primary', hint: 'Zielony: rozmowa zarejestrowana w urzędzie.' });
    MO.director.button('calls', 'Dzwoni oszust (spoofing)', function () { showCall('red'); },
      { kind: 'danger', hint: 'Czerwony: numer z bazy DNO podaje się za urząd.' });
    MO.director.button('calls', 'Prawdziwy numer, rozmowa niezgłoszona', function () { showCall('yellow'); },
      { kind: 'ghost', hint: 'Żółty: numer należy do ZUS, nikt nie zgłosił rozmowy. Działa „Ktoś mnie naciska”.' });
    MO.director.button('calls', 'Dzwoni nieznany numer', function () { showCall('unknown'); },
      { kind: 'ghost', hint: 'Szary: numeru nie ma w żadnym rejestrze.' });
    MO.director.button('calls', 'Widok dwóch telefonów', function () { openDual(); },
      { kind: 'ghost', hint: 'Dwa telefony obok siebie: zielony i żółty.' });
    MO.director.button('calls', 'Zakończ połączenie', function () { endCall(); },
      { kind: 'ghost' });
  } catch (e) { /* panel reżysera niedostępny */ }

  /* ---------- Start z URL i reset ---------- */
  try { MO.state.on('reset', function () { closeDual(); }); } catch (e) { /* ignore */ }

  function initFromUrl() {
    var p = {};
    try { p = MO.state.params() || {}; } catch (e) { p = {}; }
    // main.js przekazuje do ekranu startowego tylko „doc”, więc werdykt z URL obsługujemy tutaj.
    if (p.ekran === 'call' && p.verdict) {
      var key = verdictKey({ verdict: p.verdict });
      setTimeout(function () {
        if (MO.router.current().name === 'call') {
          MO.router.go('call', { verdict: key }, { transition: 'none', replace: true });
        }
      }, 40);
    }
    if (p.demo === 'dual') setTimeout(openDual, 120);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initFromUrl);
  else initFromUrl();
})();
