/* AGENT C — E3: „Podgląd na ekranie blokady” (settings) + asystent Bielik (onboarding).
   Makieta ekranu blokady renderowana jest WYŁĄCZNIE z poziomów (MO.state.level) — nigdy z doc.full.
   Makieta jest trwała: każda karta ma gniazda (.st-slot / .st-grow), które się otwierają i zwijają,
   więc zmiana poziomu animuje tylko to, co się zmieniło. */
(function () {
  'use strict';
  window.MO = window.MO || {};

  var PROPOSAL = {
    halina: { emeryt: 1, dowod: 1, pj: 0 },
    kacper: { student: 1, dowod: 1, pj: 0 }
  };
  var GREET = { halina: 'Dzień dobry, Halino.', kacper: 'Cześć, Kacprze.' };
  var QUESTION = 'Co ma być widać na ekranie blokady?';
  var USER_BUS = 'Żeby w autobusie szybko pokazać legitymację';
  var ANS_BUS = 'Do autobusu wystarczy status legitymacji. Imienia i nazwiska kontroler nie potrzebuje.';
  var USER_VALID = 'Chcę tylko pokazać, że dokument jest ważny';
  var ANS_VALID = 'Do potwierdzenia ważności wystarczy status. Imienia, nazwiska i daty urodzenia nie trzeba pokazywać.';
  var LOCKLINE = 'PESEL, numer dokumentu i adres nigdy nie są widoczne bez odblokowania.';
  var EASE = 'cubic-bezier(.22,.9,.24,1)';
  var SPRING = 'cubic-bezier(.34,1.56,.64,1)';
  var CHECK_ICON_SIZE = 14;

  /* ---------- Narzędzia ---------- */
  function esc(v) { return MO.ui.esc(v); }
  function icon(name, size) { return MO.ui.icon(name, size); }
  function levels() { return MO.data.LEVELS; }
  function lvlName(i) { return levels()[i] ? levels()[i].name : ''; }

  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function anim(el, frames, opts) {
    if (!el || !el.animate || reduced()) return null;
    try {
      return el.animate(frames, Object.assign({ duration: 420, easing: EASE, fill: 'both' }, opts || {}));
    } catch (e) { return null; }
  }

  function haptic(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* brak wibracji */ }
  }

  function validText(d) {
    return d.validTo === 'bezterminowo' ? 'Ważna bezterminowo' : 'Ważna do ' + d.validTo;
  }

  function statusText(d) {
    return d.status + (d.statusOk ? ' ✓' : '');
  }

  function fallbackRoute() {
    return MO.router.has('home') ? 'home' : 'lock';
  }

  /* Wraca do poprzedniego ekranu; gdy historii brak, idzie na zapasowy (bez dokładania wpisu). */
  function backOr(fallback, params) {
    var before = MO.router.current().name;
    MO.router.back();
    if (MO.router.current().name === before) {
      MO.router.go(fallback, params || {}, { transition: 'pop', replace: true });
    }
  }

  /* Opis zmiany dla czytników ekranu: „Dowód: Status i imię, Legitymacja: ukryta”. */
  function summaryText() {
    var p = MO.state.persona();
    var parts = p.docs.map(function (d) {
      return d.short + ': ' + lvlName(MO.state.level(d.id)).toLowerCase();
    });
    return 'Makieta ekranu blokady. ' + parts.join('. ') + '.';
  }

  /* ---------- Gniazda makiety ---------- */
  function growHtml(kind, inner, open) {
    return '<div class="st-grow' + (open ? ' is-open' : '') + '" data-grow="' + kind + '"><div>' + inner + '</div></div>';
  }

  function cardSlotHtml(d, lvl) {
    var attrs = (d.attrs || []).map(function (a) {
      return '<span class="st-mc-pill">' + esc(a) + '</span>';
    }).join('');
    return '<div class="st-slot' + (lvl > 0 ? ' is-open' : '') + (lvl >= 3 ? ' is-l3' : '') +
      '" data-slot="' + esc(d.id) + '"><div class="st-slot-in">' +
      '<div class="st-mc" data-theme="' + esc(d.theme) + '">' +
        '<div class="st-mc-top">' + esc(d.short) + '</div>' +
        '<div class="st-mc-status' + (d.statusOk ? '' : ' is-bad') + '">' + esc(statusText(d)) + '</div>' +
        (attrs ? '<div class="st-mc-attrs">' + attrs + '</div>' : '') +
        growHtml('who', '<div class="st-row"><span class="st-mc-who">' + esc(lvl >= 3 ? d.l3.name : d.l2.name) + '</span></div>', lvl >= 2) +
        growHtml('born', '<div class="st-row"><span class="st-mc-born">ur. ' + esc(d.l3.born) + '</span></div>', lvl >= 3) +
        '<div class="st-mc-foot">' + esc(validText(d)) + '</div>' +
      '</div></div></div>';
  }

  function stackHtml(p, levelOf) {
    var out = p.docs.map(function (d) { return cardSlotHtml(d, levelOf(d.id)); }).join('');
    var anyOpen = p.docs.some(function (d) { return levelOf(d.id) > 0; });
    out += '<div class="st-slot st-slot-empty' + (anyOpen ? '' : ' is-open') + '" data-slot="__empty"><div class="st-slot-in">' +
      '<div class="st-empty">' + icon('lock', 13) + '<span>Nic nie jest widoczne bez odblokowania</span></div>' +
      '</div></div>';
    return out;
  }

  /* ---------- Ekran: settings ---------- */
  var SEG_ICON = 'card';

  function rowHtml(d) {
    var opts = '';
    for (var i = 0; i < levels().length; i++) {
      var L = levels()[i];
      opts += '<button type="button" role="radio" class="st-opt" data-lvl="' + i + '" aria-checked="false" tabindex="-1">' +
        '<span class="st-opt-dot" aria-hidden="true">' + icon('check', CHECK_ICON_SIZE) + '</span>' +
        '<span class="st-opt-body">' +
          '<span class="st-opt-name">' + esc(L.name) + '</span>' +
          '<span class="st-opt-more"><span class="st-opt-desc">' + esc(L.desc) + '</span></span>' +
        '</span>' +
      '</button>';
    }
    return '<article class="card st-doc" data-doc="' + esc(d.id) + '">' +
      '<header class="st-doc-head">' +
        '<span class="st-tile st-theme-' + esc(d.theme) + '" aria-hidden="true">' + icon(SEG_ICON, 20) + '</span>' +
        '<div class="st-doc-meta">' +
          '<h3 class="st-doc-name">' + esc(d.name) + '</h3>' +
          '<p class="st-doc-sub">' + esc(validText(d)) + '</p>' +
        '</div>' +
        '<span class="pill pill--neutral st-doc-lvl" data-lvlpill></span>' +
      '</header>' +
      '<div class="st-opts" role="radiogroup" aria-label="Poziom podglądu: ' + esc(d.name) + '">' + opts + '</div>' +
      '<div class="st-collapse" data-warn><div class="st-collapse-in">' +
        '<p class="st-warn" role="note">' + icon('alert', 18) +
        '<span>Każdy, kto weźmie Twój telefon, zobaczy imię, nazwisko i datę urodzenia.</span></p>' +
      '</div></div>' +
      '</article>';
  }

  function settingsHtml() {
    var p = MO.state.persona();
    var levelOf = function (id) { return MO.state.level(id); };
    var rows = p.docs.map(rowHtml).join('');
    var lvls = p.docs.map(function (d) { return levelOf(d.id); });
    var caption = lvls.some(function (l) { return l >= 3; }) ? 'Widoczne dane osobowe' : 'Tak wygląda ekran blokady';
    return '<div class="st-screen">' +
      '<header class="hdr">' +
        '<button type="button" class="hdr-back" data-back aria-label="Wstecz">' + icon('back', 24) + '</button>' +
        '<h1 class="hdr-title" tabindex="-1">Podgląd na ekranie blokady</h1>' +
      '</header>' +
      '<section class="st-live' + (lvls.some(function (l) { return l >= 3; }) ? ' is-l3' : '') + '" aria-label="Podgląd ekranu blokady">' +
        '<div class="st-live-cap" data-cap><span class="st-live-dot" aria-hidden="true"></span>' +
          '<span data-cap-txt>' + esc(caption) + '</span></div>' +
        '<div class="st-phone" role="img" data-phone aria-label="' + esc(summaryText()) + '">' +
          '<i class="st-island" aria-hidden="true"></i>' +
          '<div class="st-ph-clock" data-clock>' + esc(MO.ui.fmtTime(new Date(), false)) + '</div>' +
          '<div class="st-ph-date">' + esc(MO.ui.fmtDate(new Date())) + '</div>' +
          '<div class="st-stack" data-stack>' + stackHtml(p, levelOf) + '</div>' +
          '<div class="st-ph-foot" aria-hidden="true">' + icon('lock', 11) + '<span>Przesuń, aby odblokować</span></div>' +
          '<i class="st-ph-bar" aria-hidden="true"></i>' +
        '</div>' +
      '</section>' +
      '<section class="st-list" aria-label="Dokumenty">' +
        '<div class="st-sec-row"><h2 class="st-sec">Dokumenty</h2>' +
        '<p class="st-sec-hint">Zmiana od razu widać wyżej</p></div>' +
        rows +
        '<div class="st-collapse" data-legal><div class="st-collapse-in">' + MO.ui.legalCard('rodo') + '</div></div>' +
      '</section>' +
      '<p class="st-lockline">' + icon('lock', 18) + '<span>' + esc(LOCKLINE) + '</span></p>' +
      '<div class="st-actions">' +
        '<button type="button" class="btn btn-primary btn-block" data-ask>' + icon('sparkle', 20) +
          '<span>Zapytaj asystenta, co ustawić</span></button>' +
        '<button type="button" class="btn btn-link" data-go="security">Zabezpieczenia podglądu →</button>' +
      '</div>' +
      '</div>';
  }

  function mountSettings(root) {
    var alive = true;
    var timers = [];
    var prev = {};
    var started = false;
    var phone = root.querySelector('[data-phone]');
    var stack = root.querySelector('[data-stack]');
    var clock = root.querySelector('[data-clock]');
    var cap = root.querySelector('[data-cap]');
    var capTxt = root.querySelector('[data-cap-txt]');
    var live = root.querySelector('.st-live');
    var legal = root.querySelector('[data-legal]');

    var clockT = setInterval(function () {
      if (alive && clock) clock.textContent = MO.ui.fmtTime(new Date(), false);
    }, 1000);

    function later(fn, ms) {
      var t = setTimeout(function () { if (alive) fn(); }, ms);
      timers.push(t);
      return t;
    }

    function setOpen(el, open, fresh) {
      if (!el) return;
      var was = el.classList.contains('is-open');
      el.classList.toggle('is-open', open);
      if (open && fresh && !was) {
        var row = el.querySelector('.st-row');
        if (row) {
          row.classList.remove('is-fresh');
          void row.offsetWidth; // restart animacji
          row.classList.add('is-fresh');
          later(function () { row.classList.remove('is-fresh'); }, 1000);
        }
      }
    }

    /* Aktualizacja jednej karty w makiecie. Tylko zmienione gniazda się ruszają. */
    function applyCard(d, lvl, initial) {
      var slot = stack.querySelector('[data-slot="' + d.id + '"]');
      if (!slot) return;
      var was = prev[d.id] == null ? 0 : prev[d.id];
      var grew = !initial && lvl > was;
      slot.classList.toggle('is-open', lvl > 0);
      slot.classList.toggle('is-l3', lvl >= 3);
      slot.querySelector('.st-mc-who').textContent = lvl >= 3 ? d.l3.name : d.l2.name;
      setOpen(slot.querySelector('[data-grow="who"]'), lvl >= 2, grew && was < 2);
      setOpen(slot.querySelector('[data-grow="born"]'), lvl >= 3, grew && was < 3);
      if (grew && was === 0) {
        anim(slot.querySelector('.st-mc'), [
          { opacity: 0, transform: 'translate3d(0,12px,0) scale(.97)' },
          { opacity: 1, transform: 'none' }
        ], { duration: 520, delay: 120, fill: 'backwards' });
      }
    }

    function syncRows() {
      var p = MO.state.persona();
      var any3 = false;
      Array.prototype.forEach.call(root.querySelectorAll('.st-doc'), function (row) {
        var id = row.getAttribute('data-doc');
        var d = MO.state.doc(id);
        if (!d) return;
        var lvl = MO.state.level(id);
        if (lvl >= 3) any3 = true;

        var opts = row.querySelectorAll('[data-lvl]');
        Array.prototype.forEach.call(opts, function (b, i) {
          var on = i === lvl;
          b.setAttribute('aria-checked', on ? 'true' : 'false');
          b.tabIndex = on ? 0 : -1;
        });
        var pill = row.querySelector('[data-lvlpill]');
        pill.textContent = lvlName(lvl);
        pill.className = 'pill st-doc-lvl ' + (lvl >= 3 ? 'pill--warn' : (lvl > 0 ? 'pill--ok' : 'pill--neutral'));
        row.querySelector('[data-warn]').classList.toggle('is-open', lvl === 3);
      });

      /* Makieta: najpierw gniazda, potem podpis. */
      p.docs.forEach(function (d) { applyCard(d, MO.state.level(d.id), !started); });
      started = true;
      var anyOpen = p.docs.some(function (d) { return MO.state.level(d.id) > 0; });
      var empty = stack.querySelector('[data-slot="__empty"]');
      if (empty) empty.classList.toggle('is-open', !anyOpen);

      if (live) live.classList.toggle('is-l3', any3);
      if (capTxt) {
        var next = any3 ? 'Widoczne dane osobowe' : 'Tak wygląda ekran blokady';
        if (capTxt.textContent !== next) {
          capTxt.textContent = next;
          anim(cap, [{ opacity: 0, transform: 'translate3d(0,-4px,0)' }, { opacity: 1, transform: 'none' }],
            { duration: 280, fill: 'none' });
        }
      }
      if (phone) phone.setAttribute('aria-label', summaryText());
      if (legal) legal.classList.toggle('is-open', any3);

      p.docs.forEach(function (d) { prev[d.id] = MO.state.level(d.id); });
    }

    function choose(id, lvl) {
      var row = root.querySelector('.st-doc[data-doc="' + id + '"]');
      var opt = row ? row.querySelector('[data-lvl="' + lvl + '"]') : null;
      var dot = opt ? opt.querySelector('.st-opt-dot') : null;
      /* Dotyk: kropka wyskakuje ze sprężynką, zanim przesunie się na miejsce. */
      anim(dot, [
        { transform: 'scale(.6)' },
        { transform: 'scale(1.18)' },
        { transform: 'scale(1)' }
      ], { duration: 480, easing: SPRING, fill: 'none' });
      haptic(8);
      if (MO.state.level(id) === lvl) return;
      var levelsMap = Object.assign({}, MO.state.get().levels || {});
      levelsMap[id] = lvl;
      MO.state.set({ levels: levelsMap });
      /* Puls całej makiety: „to się właśnie zmieniło”. */
      anim(phone, [
        { transform: 'scale(1)' },
        { transform: 'scale(.97)' },
        { transform: 'scale(1.02)' },
        { transform: 'scale(1)' }
      ], { duration: 520, fill: 'none' });
      anim(live && live.querySelector('.st-live-dot'), [
        { transform: 'scale(1)' }, { transform: 'scale(1.8)' }, { transform: 'scale(1)' }
      ], { duration: 420, fill: 'none' });
    }

    function onClick(e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('[data-back]')) { backOr(fallbackRoute()); return; }
      if (t.closest('[data-ask]')) { MO.router.go('onboarding', { from: 'settings' }); return; }
      var g = t.closest('[data-go]');
      if (g) { MO.router.go(g.getAttribute('data-go')); return; }
      var b = t.closest('[data-lvl]');
      if (b) {
        var row = b.closest('.st-doc');
        choose(row.getAttribute('data-doc'), parseInt(b.getAttribute('data-lvl'), 10));
      }
    }

    /* Strzałki w grupie radio (dostępność). */
    function onKey(e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-lvl]') : null;
      if (!b) return;
      var dir = 0;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') dir = 1;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') dir = -1;
      if (!dir) return;
      e.preventDefault();
      var row = b.closest('.st-doc');
      var id = row.getAttribute('data-doc');
      var next = Math.max(0, Math.min(levels().length - 1, MO.state.level(id) + dir));
      choose(id, next);
      var target = row.querySelector('[data-lvl="' + next + '"]');
      if (target) target.focus();
    }

    /* Pierwszy render: bez podświetleń, z wejściem kart kaskadą. */
    syncRows();
    Array.prototype.forEach.call(root.querySelectorAll('.st-slot.is-open .st-mc'), function (card, i) {
      anim(card, [
        { opacity: 0, transform: 'translate3d(0,14px,0) scale(.96)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 520, delay: 160 + i * 90, fill: 'backwards' });
    });

    var off = MO.state.on('change', function () {
      if (!alive) return;
      syncRows();
    });

    root.addEventListener('click', onClick);
    root.addEventListener('keydown', onKey);

    return function cleanup() {
      alive = false;
      clearInterval(clockT);
      timers.forEach(function (t) { clearTimeout(t); });
      timers = [];
      off();
      root.removeEventListener('click', onClick);
      root.removeEventListener('keydown', onKey);
    };
  }

  MO.router.register('settings', {
    layer: 'app',
    statusBar: 'dark',
    render: function () { return settingsHtml(); },
    mount: function (root) { return mountSettings(root); }
  });

  /* ---------- Ekran: onboarding (asystent Bielik, scenariusz) ---------- */
  function waveHtml() {
    var s = '';
    for (var i = 0; i < 26; i++) {
      var hh = 14 + ((i * 53) % 41);
      var dd = -((i % 7) * 0.09).toFixed(2);
      s += '<i style="--h:' + hh + 'px;--d:' + dd + 's"></i>';
    }
    return s;
  }

  function onbHtml() {
    return '<div class="st-onb">' +
      '<header class="st-onb-bar">' +
        '<button type="button" class="hdr-back" data-back aria-label="Wstecz">' + icon('back', 24) + '</button>' +
        '<div class="st-bot">' +
          '<span class="st-bot-av" aria-hidden="true">' + icon('sparkle', 22) + '</span>' +
          '<div class="st-bot-meta"><h1 class="st-bot-name">Bielik</h1>' +
          '<p class="st-bot-sub">Asystent · polska chmura</p></div>' +
        '</div>' +
      '</header>' +
      '<div class="st-chat" data-chat role="log" aria-live="polite" aria-label="Rozmowa z asystentem"></div>' +
      '<div class="st-composer is-busy" data-composer>' +
        '<div class="st-chips">' +
          '<button type="button" class="st-chip" data-chip="bus">W autobusie, szybko legitymacja</button>' +
          '<button type="button" class="st-chip" data-chip="valid">Tylko ważność dokumentu</button>' +
        '</div>' +
        '<div class="st-wave" data-wave hidden>' + waveHtml() + '</div>' +
        '<div class="st-mic-row">' +
          '<button type="button" class="st-mic" data-mic aria-label="Powiedz, co chcesz ustawić">' + icon('mic', 34) + '</button>' +
          '<p class="st-mic-cap" data-mic-cap>Dotknij i powiedz</p>' +
          '<p class="st-mic-alt">albo wybierz odpowiedź powyżej</p>' +
        '</div>' +
      '</div>' +
      '</div>';
  }

  function mountOnboarding(root, params) {
    var p = MO.state.persona();
    var alive = true;
    var timers = [];
    var busy = false;
    var applied = false;
    var chat = root.querySelector('[data-chat]');
    var composer = root.querySelector('[data-composer]');
    var mic = root.querySelector('[data-mic]');
    var cap = root.querySelector('[data-mic-cap]');
    var wave = root.querySelector('[data-wave]');

    function later(fn, ms) {
      var t = setTimeout(function () { if (alive) fn(); }, ms);
      timers.push(t);
      return t;
    }

    function scrollEnd() {
      if (!chat) return;
      try { chat.scrollTo({ top: chat.scrollHeight, behavior: 'smooth' }); } catch (e) { chat.scrollTop = chat.scrollHeight; }
    }

    function setBusy(b) {
      busy = b;
      if (composer) composer.classList.toggle('is-busy', b);
      if (mic) mic.disabled = b;
      Array.prototype.forEach.call(root.querySelectorAll('[data-chip]'), function (c) { c.disabled = b; });
    }

    function addMsg(who, inner) {
      var m = document.createElement('div');
      m.className = 'st-msg st-msg-' + who;
      if (who === 'bot') {
        m.innerHTML = '<span class="st-bot-av st-bot-av-sm" aria-hidden="true">' + icon('sparkle', 16) + '</span>' +
          '<div class="st-msg-body">' + inner + '</div>';
      } else {
        m.innerHTML = inner;
      }
      chat.appendChild(m);
      anim(m, [
        { opacity: 0, transform: 'translate3d(0,12px,0)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 420, fill: 'backwards' });
      scrollEnd();
      return m;
    }

    function bubbleBot(text) {
      return '<div class="st-bubble st-bubble-bot">' + esc(text) + '</div>';
    }

    function typingHtml() {
      return '<div class="st-bubble st-bubble-bot st-typing"><span>Bielik myśli</span>' +
        '<span class="st-dots" aria-hidden="true"><i></i><i></i><i></i></span></div>';
    }

    function propHtml() {
      var rows = p.docs.map(function (d) {
        var lvl = proposedLevel(d);
        var label = lvlName(lvl);
        if (lvl >= 1 && d.id === 'dowod' && d.attrs && d.attrs[0]) label += ' · ' + d.attrs[0].replace(/\s*✓$/, '');
        return '<li class="st-prop-row"><span class="st-prop-doc">' + esc(d.short) + '</span>' +
          '<span class="st-prop-val l' + lvl + '">' + esc(label) + '</span></li>';
      }).join('');
      return '<div class="st-prop">' +
        '<div class="st-prop-head"><span class="st-prop-ico" aria-hidden="true">' + icon('sparkle', 18) + '</span>' +
        '<span>Propozycja Bielika</span></div>' +
        '<ul class="st-prop-list">' + rows + '</ul>' +
        '<div class="st-prop-actions">' +
          '<button type="button" class="btn btn-primary st-btn-big" data-apply>Zastosuj</button>' +
          '<button type="button" class="btn btn-secondary st-btn-big" data-keep>Zmienię sam</button>' +
        '</div>' +
        '</div>';
    }

    function proposedLevel(d) {
      var map = PROPOSAL[p.id] || {};
      return typeof map[d.id] === 'number' ? map[d.id] : d.defaultLevel;
    }

    function leave() {
      if (params && params.from === 'settings') {
        backOr('settings');
      } else {
        MO.router.go('settings', {}, { transition: 'pop', replace: true });
      }
    }

    function apply() {
      if (applied) return;
      applied = true;
      var levelsMap = {};
      p.docs.forEach(function (d) { levelsMap[d.id] = proposedLevel(d); });
      MO.state.set({ levels: levelsMap, onboarded: true });
      MO.ui.toast('Gotowe. Podgląd ustawiony zgodnie z radą asystenta.', { kind: 'ok', ms: 3000 });
      leave();
    }

    function keep() {
      if (applied) return;
      applied = true;
      MO.ui.toast('Dobrze. Poziomy zmienisz sam w ustawieniach.', { kind: 'info', ms: 3000 });
      leave();
    }

    /* Odpowiedź Bielika po scenariuszu. */
    function answerFlow(answer) {
      var m = addMsg('bot', bubbleBot(answer) + propHtml() +
        '<div class="st-enter-block">' + MO.ui.legalCard('ulgi') + '</div>' +
        MO.ui.techTag(['stt', 'bielik', 'eli', 'pllum']));
      var kids = m.querySelector('.st-msg-body').children;
      for (var i = 0; i < kids.length; i++) {
        anim(kids[i], [
          { opacity: 0, transform: 'translate3d(0,10px,0)' },
          { opacity: 1, transform: 'none' }
        ], { duration: 480, delay: 160 + i * 170, fill: 'backwards' });
      }
      composer.classList.add('is-done');
      later(scrollEnd, 220);
    }

    /* Wpis użytkownika literka po literce → „Bielik myśli…” → odpowiedź. */
    function askFlow(userText, answer, speed) {
      setBusy(true);
      var step = speed || 34;
      var m = addMsg('me', '<div class="st-bubble st-bubble-me"><span data-typed></span>' +
        '<i class="st-caret" aria-hidden="true"></i></div>');
      var out = m.querySelector('[data-typed]');
      var caret = m.querySelector('.st-caret');
      for (var i = 1; i <= userText.length; i++) {
        (function (n) {
          later(function () { out.textContent = userText.slice(0, n); scrollEnd(); }, n * step);
        })(i);
      }
      var t = userText.length * step;
      later(function () { if (caret && caret.parentNode) caret.parentNode.removeChild(caret); }, t + 160);

      var thinking = null;
      later(function () { thinking = addMsg('bot', typingHtml()); }, t + 360);
      later(function () {
        if (thinking && thinking.parentNode) thinking.parentNode.removeChild(thinking);
        answerFlow(answer);
      }, t + 360 + 1400);
    }

    /* Mikrofon: słucha 1,5 s, potem tekst zostaje „przepisany”. */
    function startRec() {
      if (busy || applied) return;
      setBusy(true);
      composer.classList.add('is-rec');
      mic.classList.add('is-rec');
      cap.textContent = 'Słucham…';
      wave.hidden = false;
      later(function () {
        composer.classList.remove('is-rec');
        mic.classList.remove('is-rec');
        cap.textContent = 'Dotknij i powiedz';
        wave.hidden = true;
        askFlow(USER_BUS, ANS_BUS, 34);
      }, 1500);
    }

    function onClick(e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('[data-back]')) { leave(); return; }
      if (t.closest('[data-apply]')) { apply(); return; }
      if (t.closest('[data-keep]')) { keep(); return; }
      if (t.closest('[data-mic]')) { startRec(); return; }
      var chip = t.closest('[data-chip]');
      if (chip && !busy && !applied) {
        if (chip.getAttribute('data-chip') === 'valid') askFlow(USER_VALID, ANS_VALID, 22);
        else askFlow(USER_BUS, ANS_BUS, 22);
      }
    }

    root.addEventListener('click', onClick);
    setBusy(true);

    /* Powitanie: Bielik „pisze”, potem pada pytanie. */
    var first = addMsg('bot', typingHtml());
    later(function () {
      if (first.parentNode) first.parentNode.removeChild(first);
      addMsg('bot', bubbleBot(GREET[p.id] || ('Dzień dobry, ' + p.imie + '.')) + bubbleBot(QUESTION));
      setBusy(false);
    }, 1100);

    return function cleanup() {
      alive = false;
      timers.forEach(function (t) { clearTimeout(t); });
      timers = [];
      root.removeEventListener('click', onClick);
    };
  }

  MO.router.register('onboarding', {
    layer: 'app',
    statusBar: 'dark',
    render: function () { return onbHtml(); },
    mount: function (root, params) { return mountOnboarding(root, params || {}); }
  });
})();
