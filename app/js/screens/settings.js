/* AGENT C — E3: „Co widać bez odblokowania” (settings) + asystent Bielik (onboarding).
   Makieta ekranu blokady renderowana jest WYŁĄCZNIE z poziomów (MO.state.level) — nigdy z doc.full. */
(function () {
  'use strict';
  window.MO = window.MO || {};

  var SEG = ['Ukryty', 'Status', 'Imię', 'Dane'];
  var PROPOSAL = {
    halina: { emeryt: 1, dowod: 1, pj: 0 },
    kacper: { student: 1, dowod: 1, pj: 0 }
  };
  var GREET = { halina: 'Dzień dobry, Halino.', kacper: 'Cześć, Kacprze.' };
  var QUESTION = 'Co chcesz widzieć bez odblokowania?';
  var USER_BUS = 'Żeby w autobusie szybko pokazać legitymację';
  var ANS_BUS = 'Do autobusu wystarczy status legitymacji. Imienia i nazwiska kontroler nie potrzebuje.';
  var USER_VALID = 'Chcę tylko pokazać, że dokument jest ważny';
  var ANS_VALID = 'Do potwierdzenia ważności wystarczy status. Imienia, nazwiska i daty urodzenia nie trzeba pokazywać.';
  var LOCKLINE = 'PESEL, numer dokumentu i adres nigdy nie są widoczne bez odblokowania.';
  var EASE = 'cubic-bezier(.22,.9,.24,1)';

  /* ---------- Narzędzia ---------- */
  function esc(v) { return MO.ui.esc(v); }
  function icon(name, size) { return MO.ui.icon(name, size); }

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
    return d.validTo === 'bezterminowo' ? 'bezterminowo' : 'ważna do ' + d.validTo;
  }

  function statusText(d) {
    return d.status + (d.statusOk ? ' ✓' : '');
  }

  /* Tekst podglądu pod kontrolką: dokładnie to, co widać na ekranie blokady. */
  function previewText(d, lvl) {
    if (lvl <= 0) return 'nic — dokument jest ukryty';
    var parts = [d.short, statusText(d)];
    if (lvl === 2) parts.push(d.l2.name);
    if (lvl >= 3) parts.push(d.l3.name + ' · ur. ' + d.l3.born);
    return parts.join(' · ');
  }

  function proposedLevel(d) {
    var map = PROPOSAL[MO.state.persona().id] || {};
    return typeof map[d.id] === 'number' ? map[d.id] : d.defaultLevel;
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

  /* ---------- Mini-renderer makiety ekranu blokady ---------- */
  function miniCard(d, lvl) {
    var attrs = (d.attrs || []).map(function (a) {
      return '<span class="st-mc-pill">' + esc(a) + '</span>';
    }).join('');
    var who = lvl >= 3 ? d.l3.name + ' · ur. ' + d.l3.born : (lvl >= 2 ? d.l2.name : '');
    return '<div class="st-mc" data-theme="' + esc(d.theme) + '">' +
      '<div class="st-mc-top"><i class="st-mc-dot" aria-hidden="true"></i><span>mObywatel</span></div>' +
      '<div class="st-mc-name">' + esc(d.short) + '</div>' +
      '<div class="st-mc-status' + (d.statusOk ? '' : ' is-bad') + '">' + esc(statusText(d)) + '</div>' +
      (attrs ? '<div class="st-mc-attrs">' + attrs + '</div>' : '') +
      (who ? '<div class="st-mc-who">' + esc(who) + '</div>' : '') +
      '<div class="st-mc-foot">' + esc(validText(d)) + '</div>' +
      '</div>';
  }

  function stackHtml() {
    var p = MO.state.persona();
    var out = '';
    p.docs.forEach(function (d) {
      var l = MO.state.level(d.id);
      if (l > 0) out += miniCard(d, l);
    });
    if (!out) {
      out = '<div class="st-mc st-mc-empty">' + icon('lock', 12) +
        '<span>Nic nie jest widoczne bez odblokowania</span></div>';
    }
    return out;
  }

  function sigOf() {
    var p = MO.state.persona();
    return p.id + ':' + p.docs.map(function (d) { return d.id + '=' + MO.state.level(d.id); }).join('|');
  }

  function miniHtml() {
    var now = new Date();
    return '<div class="st-mini" role="img" aria-label="Makieta ekranu blokady pokazuje tylko wybrane poziomy">' +
      '<i class="st-mini-island" aria-hidden="true"></i>' +
      '<div class="st-mini-clock" data-clock>' + esc(MO.ui.fmtTime(now, false)) + '</div>' +
      '<div class="st-mini-date">' + esc(MO.ui.fmtDate(now)) + '</div>' +
      '<div class="st-mini-host" data-host></div>' +
      '<div class="st-mini-foot">' + icon('lock', 9) + '<span>Przesuń, aby odblokować</span></div>' +
      '<i class="st-mini-bar" aria-hidden="true"></i>' +
      '</div>';
  }

  /* ---------- Wiersz dokumentu ---------- */
  function rowHtml(d) {
    var btns = '';
    for (var i = 0; i < SEG.length; i++) {
      btns += '<button type="button" role="radio" class="st-seg-btn" data-lvl="' + i + '" aria-checked="false" tabindex="-1">' +
        esc(SEG[i]) + '</button>';
    }
    return '<article class="st-doc" data-doc="' + esc(d.id) + '">' +
      '<header class="st-doc-head">' +
        '<span class="st-tile st-theme-' + esc(d.theme) + '">' + icon('card', 22) + '</span>' +
        '<div class="st-doc-meta">' +
          '<h3 class="st-doc-name">' + esc(d.name) + '</h3>' +
          '<p class="st-doc-sub">' + esc(validText(d).replace(/^ważna/, 'Ważna').replace(/^bezterminowo$/, 'Ważna bezterminowo')) + '</p>' +
        '</div>' +
      '</header>' +
      '<div class="st-seg" role="radiogroup" aria-label="Poziom podglądu: ' + esc(d.name) + '">' +
        '<span class="st-thumb" aria-hidden="true"><span class="st-thumb-face"></span></span>' + btns +
      '</div>' +
      '<p class="st-preview"><span class="st-prev-lbl">Na ekranie blokady:</span> <span class="st-prev-txt"></span></p>' +
      '<div class="st-collapse st-warn-wrap"><div class="st-collapse-in">' +
        '<div class="st-warn" role="note">' + icon('alert', 20) +
        '<span>Każdy, kto weźmie Twój telefon, zobaczy imię, nazwisko i datę urodzenia.</span></div>' +
      '</div></div>' +
      '</article>';
  }

  /* ---------- Ekran: settings ---------- */
  function settingsHtml() {
    var p = MO.state.persona();
    var rows = p.docs.map(rowHtml).join('');
    return '<div class="st-screen">' +
      '<div class="st-bar">' +
        '<button type="button" class="st-back" data-back aria-label="Wstecz">' + icon('back', 22) + '</button>' +
      '</div>' +
      '<header class="st-head">' +
        '<h1 class="st-h1">Co widać bez odblokowania</h1>' +
        '<p class="st-lead">Ustaw, co zobaczy ktoś, kto weźmie Twój telefon. Makieta zmienia się od razu.</p>' +
      '</header>' +
      '<section class="st-hero" aria-label="Podgląd ekranu blokady">' +
        '<div class="st-hero-cap"><span class="st-live" aria-hidden="true"></span>Tak wygląda ekran blokady</div>' +
        '<div class="st-mini-wrap">' + miniHtml() + '</div>' +
      '</section>' +
      '<section class="st-list" aria-label="Dokumenty">' +
        '<h2 class="st-sec">Dokumenty</h2>' + rows +
        '<div class="st-collapse st-legal-wrap"><div class="st-collapse-in">' +
          MO.ui.legalCard('rodo') +
        '</div></div>' +
      '</section>' +
      '<p class="st-lockline">' + icon('lock', 20) + '<span>' + esc(LOCKLINE) + '</span></p>' +
      '<button type="button" class="st-row-link" data-go="security"><span>Zabezpieczenia podglądu →</span></button>' +
      '<button type="button" class="btn btn-primary st-ask" data-ask>' + icon('sparkle', 20) +
        '<span>Zapytaj asystenta, co ustawić</span></button>' +
      '</div>';
  }

  function mountSettings(root) {
    var alive = true;
    var timers = [];
    var lastSig = null;
    var mini = root.querySelector('.st-mini');
    var host = root.querySelector('[data-host]');
    var clock = root.querySelector('[data-clock]');
    var legalWrap = root.querySelector('.st-legal-wrap');

    var clockT = setInterval(function () {
      if (alive && clock) clock.textContent = MO.ui.fmtTime(new Date(), false);
    }, 1000);

    function later(fn, ms) {
      var t = setTimeout(function () { if (alive) fn(); }, ms);
      timers.push(t);
      return t;
    }

    /* Crossfade makiety: nowy zestaw kart wjeżdża kaskadowo, stary znika w miejscu. */
    function swapStack(first) {
      var sig = sigOf();
      if (sig === lastSig || !host) return;
      lastSig = sig;
      var olds = host.querySelectorAll('.st-mini-stack:not(.is-leaving)');
      var next = document.createElement('div');
      next.className = 'st-mini-stack';
      next.innerHTML = stackHtml();
      host.appendChild(next);

      Array.prototype.forEach.call(olds, function (o) {
        o.classList.add('is-leaving');
        anim(o, [
          { opacity: 1, transform: 'translate3d(0,0,0) scale(1)', filter: 'blur(0px)' },
          { opacity: 0, transform: 'translate3d(0,-8px,0) scale(.97)', filter: 'blur(3px)' }
        ], { duration: 240, fill: 'forwards' });
        later(function () { if (o.parentNode) o.parentNode.removeChild(o); }, 260);
      });

      var kids = next.children;
      for (var i = 0; i < kids.length; i++) {
        anim(kids[i], [
          { opacity: 0, transform: 'translate3d(0,14px,0) scale(.96)' },
          { opacity: 1, transform: 'none' }
        ], { duration: 520, delay: (first ? 140 : 30) + i * 90, fill: 'backwards' });
      }
    }

    function syncRows() {
      var rows = root.querySelectorAll('.st-doc');
      Array.prototype.forEach.call(rows, function (row) {
        var id = row.getAttribute('data-doc');
        var d = MO.state.doc(id);
        if (!d) return;
        var lvl = MO.state.level(id);

        var seg = row.querySelector('.st-seg');
        seg.style.setProperty('--lvl', lvl);
        seg.classList.toggle('is-l3', lvl === 3);

        var btns = row.querySelectorAll('[data-lvl]');
        Array.prototype.forEach.call(btns, function (b, i) {
          var on = i === lvl;
          b.setAttribute('aria-checked', on ? 'true' : 'false');
          b.tabIndex = on ? 0 : -1;
        });

        var txt = row.querySelector('.st-prev-txt');
        var next = previewText(d, lvl);
        if (txt.textContent !== next) {
          txt.textContent = next;
          anim(txt, [
            { opacity: 0, transform: 'translate3d(0,4px,0)' },
            { opacity: 1, transform: 'none' }
          ], { duration: 360, fill: 'none' });
        }
        row.querySelector('.st-warn-wrap').classList.toggle('is-open', lvl === 3);
      });

      var any3 = MO.state.persona().docs.some(function (d) { return MO.state.level(d.id) === 3; });
      if (legalWrap) legalWrap.classList.toggle('is-open', any3);
    }

    function choose(id, lvl) {
      var row = root.querySelector('.st-doc[data-doc="' + id + '"]');
      var face = row ? row.querySelector('.st-thumb-face') : null;
      /* Dotyk: kciuk ściska się i wyskakuje, zanim przesunie się na miejsce. */
      anim(face, [
        { transform: 'scale(1,1)' },
        { transform: 'scale(1.12,.88)' },
        { transform: 'scale(.96,1.05)' },
        { transform: 'scale(1,1)' }
      ], { duration: 520, easing: 'ease-out', fill: 'none' });
      haptic(8);
      if (MO.state.level(id) === lvl) return;
      var levels = Object.assign({}, MO.state.get().levels || {});
      levels[id] = lvl;
      MO.state.set({ levels: levels });
      anim(mini, [
        { transform: 'scale(1)' },
        { transform: 'scale(.965)' },
        { transform: 'scale(1.016)' },
        { transform: 'scale(1)' }
      ], { duration: 480, fill: 'none' });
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

    /* Strzałki w kontrolce segmentowej (dostępność). */
    function onKey(e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-lvl]') : null;
      if (!b) return;
      var dir = 0;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') dir = 1;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') dir = -1;
      if (!dir) return;
      e.preventDefault();
      var row = b.closest('.st-doc');
      var id = row.getAttribute('data-doc');
      var next = Math.max(0, Math.min(SEG.length - 1, MO.state.level(id) + dir));
      choose(id, next);
      var target = row.querySelector('[data-lvl="' + next + '"]');
      if (target) target.focus();
    }

    var off = MO.state.on('change', function () {
      if (!alive) return;
      swapStack(false);
      syncRows();
    });

    root.addEventListener('click', onClick);
    root.addEventListener('keydown', onKey);

    swapStack(true);
    syncRows();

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
        '<button type="button" class="st-back" data-back aria-label="Wstecz">' + icon('back', 22) + '</button>' +
        '<div class="st-bot">' +
          '<span class="st-bot-av" aria-hidden="true">' + icon('sparkle', 22) + '</span>' +
          '<div class="st-bot-meta"><h1 class="st-bot-name">Bielik</h1>' +
          '<p class="st-bot-sub">Asystent · model działa w polskiej chmurze</p></div>' +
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
        var label = SEG[lvl];
        if (lvl >= 1 && d.id === 'dowod' && d.attrs && d.attrs[0]) label += ' · ' + d.attrs[0];
        return '<li class="st-prop-row"><span class="st-prop-doc">' + esc(d.short) + '</span>' +
          '<span class="st-prop-val l' + lvl + '">' + esc(label) + '</span></li>';
      }).join('');
      return '<div class="st-prop">' +
        '<div class="st-prop-head"><span class="st-prop-ico" aria-hidden="true">' + icon('sparkle', 18) + '</span>' +
        '<span>Propozycja Bielika</span></div>' +
        '<ul class="st-prop-list">' + rows + '</ul>' +
        '<div class="st-prop-actions">' +
          '<button type="button" class="btn btn-primary st-btn-big" data-apply>Zastosuj</button>' +
          '<button type="button" class="btn btn-ghost st-btn-big" data-keep>Zmienię sam</button>' +
        '</div>' +
        '</div>';
    }

    function leave(applyNow) {
      if (params && params.from === 'settings') {
        backOr('settings');
      } else {
        MO.router.go('settings', {}, { transition: 'pop', replace: true });
      }
      return applyNow;
    }

    function apply() {
      if (applied) return;
      applied = true;
      var levels = {};
      p.docs.forEach(function (d) { levels[d.id] = proposedLevel(d); });
      MO.state.set({ levels: levels, onboarded: true });
      MO.ui.toast('Gotowe. Podgląd ustawiony zgodnie z radą asystenta.', { kind: 'ok', ms: 3000 });
      leave(true);
    }

    function keep() {
      if (applied) return;
      applied = true;
      MO.ui.toast('Dobrze. Poziomy zmienisz sam w ustawieniach.', { kind: 'info', ms: 3000 });
      leave(false);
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

    /* Mikrofon: fala 1,5 s, potem tekst zostaje „przepisany”. */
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
      if (t.closest('[data-back]')) { leave(false); return; }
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
