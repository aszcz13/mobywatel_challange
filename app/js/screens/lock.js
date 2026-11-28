/* Ekran blokady (E1) + kontekst (E5). Klasy: prefiks .lk-.
   Prywatność: ekran korzysta wyłącznie z id, nazw, statusu, atrybutów, daty ważności, l2 i l3 — nigdy z doc.full. */
(function () {
  'use strict';
  window.MO = window.MO || {};

  var HOLD_MS = 600;
  var ENTER_MS = 1600;
  // Pola stanu, których zmiana wymaga przebudowy listy kart.
  var RELEVANT = ['levels', 'previewEnabled', 'previewExpired', 'context', 'persona'];
  var LOCATIVE = {
    bus: 'autobusie', train: 'pociągu', pharmacy: 'aptece', office: 'urzędzie', shop: 'sklepie'
  };

  function esc(v) { return MO.ui.esc(v); }
  function ico(name, size) { return String(MO.ui.icon(name, size)); }

  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function dateText(d) {
    var s = MO.ui.fmtDate(d);
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function validText(d) {
    return d.validTo === 'bezterminowo' ? 'ważna bezterminowo' : 'ważna do ' + d.validTo;
  }

  /* ---------- Karty ---------- */

  function ring() {
    return '<svg class="lk-ring" viewBox="0 0 36 36" aria-hidden="true" focusable="false">' +
      '<circle class="lk-ring-bg" cx="18" cy="18" r="15"/>' +
      '<circle class="lk-ring-fg" cx="18" cy="18" r="15" pathLength="100"/>' +
      '</svg>';
  }

  /* Atrybut „Coś ✓” → tekst + ikona SVG (czytnik nie czyta znaku wyboru). */
  function pillHtml(a) {
    var ok = /\s*✓\s*$/.test(a);
    var t = String(a).replace(/\s*✓\s*$/, '');
    return '<span class="lk-pill">' + esc(t) +
      (ok ? '<span class="lk-pill-ck" aria-hidden="true">' + ico('check', 12) + '</span>' : '') + '</span>';
  }

  function docCard(d, lvl, index, focus, ctx) {
    var cls = 'lk-card lk-card--l' + lvl + ' lk-th-' + esc(d.theme) + (focus ? ' lk-card--focus' : '') +
      (lvl === 3 && index === 0 ? ' lk-card--warn' : '');
    var ctxRow = focus && ctx !== 'none' && LOCATIVE[ctx]
      ? '<div class="lk-ctx"><span class="lk-ctx-ico">' + ico(ctx, 16) + '</span><span>Jesteś w ' + LOCATIVE[ctx] + ': ' +
        esc(d.short.toLowerCase()) + ' na wierzchu</span></div>'
      : '';
    var warnTop = lvl === 3 && index === 0;
    var head = '<div class="lk-head"><span>' + esc(d.short) + '</span>' +
      (lvl === 2 && d.l2 ? '<span class="lk-who">' + esc(d.l2.name) + '</span>' : '') +
      (warnTop ? '<span class="lk-warnpill">Widoczne dane osobowe</span>' : '') + '</div>';
    var warn = d.statusOk === false;
    var status = '<div class="lk-status' + (warn ? ' lk-status--warn' : '') + '">' +
      (warn ? '' : '<span class="lk-check">' + ico('check', 14) + '</span>') +
      '<span>' + esc(d.status) + '</span></div>';
    var pills = (d.attrs || []).length
      ? '<div class="lk-pills">' + d.attrs.map(pillHtml).join('') + '</div>'
      : '';
    var valid = '<div class="lk-valid">' + esc(validText(d)) + '</div>';
    var person = lvl === 3 && d.l3
      ? '<div class="lk-person"><span class="lk-person-ico">' + ico('user', 16) + '</span><span>' +
        esc(d.l3.name + ' · ur. ' + d.l3.born) + '</span></div>'
      : '';
    return '<div class="' + cls + '" role="button" tabindex="0" data-id="' + esc(d.id) + '" style="--i:' + index + '" ' +
      'aria-label="' + esc(d.short + ': ' + d.status + '. Dotknij, aby pokazać kontrolerowi bez odblokowania') + '">' +
      '<span class="lk-strip" aria-hidden="true"></span>' +
      ctxRow + head + status + pills + valid + person + ring() +
      '</div>';
  }

  function mutedCard(icon, title, sub, action) {
    var solid = action && action.act === 'unlock';
    return '<div class="lk-card lk-card--muted' + (solid ? ' lk-card--off' : '') + '" role="note" style="--i:0">' +
      '<div class="lk-mrow">' +
        '<span class="lk-mico">' + ico(icon, 20) + '</span>' +
        '<div class="lk-mbody">' +
          '<div class="lk-mt">' + esc(title) + '</div>' +
          (sub ? '<div class="lk-ms">' + esc(sub) + '</div>' : '') +
          (action ? '<button type="button" class="lk-action' + (solid ? ' lk-action--solid' : '') + '" data-act="' + esc(action.act) + '">' + esc(action.label) + '</button>' : '') +
        '</div>' +
      '</div>' +
      '</div>';
  }

  function cardsHtml(s) {
    if (s.previewEnabled === false) {
      return mutedCard('eyeOff', 'Podgląd jest wyłączony',
        'Wyłączony zdalnie 27.11 o 14:02. Odblokuj telefon, żeby go włączyć.',
        { act: 'unlock', label: 'Odblokuj i włącz podgląd' });
    }
    if (s.previewExpired) {
      return mutedCard('clock', 'Podgląd wygasł po 24 h bez odblokowania',
        'Odblokuj telefon, aby go przywrócić', null);
    }

    var p = MO.state.persona();
    var ctx = s.context || 'none';
    var matched = [];
    var rest = [];
    p.docs.forEach(function (d) {
      var lvl = MO.state.level(d.id);
      if (!(lvl > 0)) return;
      var item = { d: d, lvl: lvl };
      if (ctx !== 'none' && (d.contexts || []).indexOf(ctx) > -1) matched.push(item);
      else rest.push(item);
    });

    var ordered = matched.concat(rest);
    if (!ordered.length) {
      return mutedCard('eye', 'Nic nie jest widoczne bez odblokowania',
        'Wybierz, które dokumenty mają być widoczne na ekranie blokady.',
        { act: 'settings', label: 'Ustaw podgląd' });
    }

    return ordered.map(function (it, i) {
      return docCard(it.d, it.lvl, i, i === 0 && matched.length > 0, ctx);
    }).join('');
  }

  /* ---------- Szkielet ---------- */

  function render() {
    var now = new Date();
    var s = MO.state.get();
    return '<div class="lk lk-enter">' +
      '<div class="lk-bg" aria-hidden="true"></div>' +
      '<div class="lk-inner">' +
        '<div class="lk-top">' +
          '<div class="lk-date" data-lk="date">' + esc(dateText(now)) + '</div>' +
          '<div class="lk-clock" data-lk="clock" aria-label="Godzina">' + esc(MO.ui.fmtTime(now, false)) + '</div>' +
        '</div>' +
        '<section class="lk-stack" aria-label="Widżety mObywatel">' +
          '<header class="lk-wh">' +
            '<img class="lk-emblem" src="assets/icon-mobywatel.svg" alt="" width="18" height="18">' +
            '<span class="lk-brand">mObywatel</span>' +
            '<span class="lk-lockbadge">' + ico('lock', 14) + '<span>Więcej po odblokowaniu</span></span>' +
          '</header>' +
          '<div class="lk-cards" data-lk="cards">' + cardsHtml(s) + '</div>' +
          String(MO.ui.techTag(['enclave', 'sdjwt', 'widget'])) +
        '</section>' +
        '<div class="lk-foot">' +
          '<span class="lk-fbtn lk-flash" aria-hidden="true">' + ico('flash', 22) + '</span>' +
          '<div class="lk-unlock" data-lk="unlock" role="button" tabindex="0">' +
            '<span class="lk-unlock-chev" aria-hidden="true">' + ico('chev', 16) + '</span>' +
            '<span>Przesuń w górę, aby odblokować</span>' +
          '</div>' +
          '<span class="lk-fbtn lk-cam" aria-hidden="true">' + ico('camera', 22) + '</span>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function mount(root) {
    var lkEl = root.querySelector('.lk');
    if (!lkEl) return null;
    var clockEl = lkEl.querySelector('[data-lk="clock"]');
    var dateEl = lkEl.querySelector('[data-lk="date"]');
    var cardsEl = lkEl.querySelector('[data-lk="cards"]');

    var busy = false;
    var hold = null;          // {el, done, t}
    var sw = null;            // stan gestu: start, czy już odblokowano
    var suppressClick = false;
    var lastClock = '';
    var lastDate = '';
    var taps = [];

    /* Zegar na żywo. */
    function tick() {
      var now = new Date();
      var t = MO.ui.fmtTime(now, false);
      if (clockEl && t !== lastClock) { clockEl.textContent = t; lastClock = t; }
      var d = dateText(now);
      if (dateEl && d !== lastDate) { dateEl.textContent = d; lastDate = d; }
    }
    tick();
    var iv = setInterval(tick, 1000);

    /* Przeglądanie dokumentu bez Face ID. */
    function openDoc(id) {
      if (busy || !id) return;
      MO.router.go('present', { doc: id }, { transition: 'up' });
    }

    /* Face ID, potem właściwy ekran. */
    function unlock() {
      if (busy) return;
      busy = true;
      clearHold();
      MO.ui.faceId().then(function () {
        var s = MO.state.get();
        MO.router.go(s.simpleMode ? 'home' : 'docs', {}, { transition: 'fade' });
      }, function () { busy = false; });
    }

    function speakDoc(id) {
      var d = MO.state.doc(id);
      if (!d) return;
      var tail = d.validTo === 'bezterminowo' ? 'Ważna bezterminowo.' : 'Ważność do ' + d.validTo + '.';
      MO.ui.speak(d.short + ': ' + d.status.toLowerCase() + '. ' + tail);
    }

    /* Przytrzymanie karty 600 ms. */
    function clearHold() {
      if (!hold) return;
      clearTimeout(hold.t);
      if (hold.el) hold.el.classList.remove('is-holding');
      hold = null;
    }

    function startHold(card) {
      clearHold();
      card.classList.add('is-holding');
      var h = { el: card, done: false, t: null };
      h.t = setTimeout(function () {
        h.done = true;
        suppressClick = true;
        speakDoc(card.getAttribute('data-id'));
        if (navigator.vibrate) { try { navigator.vibrate(20); } catch (e) { /* ignore */ } }
      }, HOLD_MS);
      hold = h;
    }

    function onDown(ev) {
      if (busy) return;
      if (ev.button && ev.button !== 0) return;
      suppressClick = false;
      sw = { x: ev.clientX, y: ev.clientY, fired: false };
      var card = ev.target && ev.target.closest ? ev.target.closest('.lk-card[data-id]') : null;
      if (card) startHold(card);
    }

    /* Przesunięcie w górę gdziekolwiek poza kartami → Face ID. */
    function onMove(ev) {
      if (!sw || busy) return;
      var dx = ev.clientX - sw.x;
      var dy = ev.clientY - sw.y;
      if (hold && Math.sqrt(dx * dx + dy * dy) > 10) clearHold();
      if (!sw.fired && dy < -90 && Math.abs(dx) < 70) {
        sw.fired = true;
        clearHold();
        unlock();
      }
    }

    function onUp() {
      clearHold();
      sw = null;
    }

    function onClick(ev) {
      var t = ev.target;
      if (!t || !t.closest) return;

      // Potrójne dotknięcie zegara otwiera panel reżysera (na telefonie).
      if (t.closest('[data-lk="clock"]')) {
        var now = Date.now();
        taps = taps.filter(function (x) { return now - x < 700; });
        taps.push(now);
        if (taps.length >= 3) {
          taps = [];
          if (MO.director && MO.director.open) MO.director.open();
        }
        return;
      }

      if (suppressClick) { suppressClick = false; return; }

      var act = t.closest('[data-act]');
      if (act) {
        var what = act.getAttribute('data-act');
        if (what === 'settings' && MO.router.has('settings')) {
          MO.router.go('settings', {}, { transition: 'up' });
        } else if (what === 'unlock') {
          unlock();
        }
        return;
      }

      var card = t.closest('.lk-card[data-id]');
      if (card) { openDoc(card.getAttribute('data-id')); return; }

      if (t.closest('[data-lk="unlock"]')) unlock();
    }

    function onKey(ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      var t = ev.target;
      if (!t || !t.closest) return;
      var card = t.closest('.lk-card[data-id]');
      if (card && t === card) {
        ev.preventDefault();
        openDoc(card.getAttribute('data-id'));
        return;
      }
      if (t.getAttribute && t.getAttribute('data-lk') === 'unlock') {
        ev.preventDefault();
        unlock();
      }
    }

    /* Przebudowa kart po zmianie stanu, z animacją przetasowania (FLIP). */
    function flip(before) {
      cardsEl.querySelectorAll('[data-id]').forEach(function (c) {
        var id = c.getAttribute('data-id');
        if (!Object.prototype.hasOwnProperty.call(before, id) || !c.animate) return;
        var dy = before[id] - c.getBoundingClientRect().top;
        if (Math.abs(dy) < 1) return;
        try {
          c.animate(
            [{ transform: 'translate3d(0,' + dy + 'px,0)' }, { transform: 'translate3d(0,0,0)' }],
            { duration: 620, easing: MO.ui.EASE, fill: 'none' }
          );
        } catch (e) { /* ignore */ }
      });
    }

    function onState(s, patch) {
      if (!patch || !cardsEl || !cardsEl.isConnected) return;
      var relevant = Object.keys(patch).some(function (k) { return RELEVANT.indexOf(k) > -1; });
      if (!relevant) return;

      var animate = !reduced();
      var before = {};
      if (animate) {
        cardsEl.querySelectorAll('[data-id]').forEach(function (c) {
          before[c.getAttribute('data-id')] = c.getBoundingClientRect().top;
        });
      }
      clearHold();
      cardsEl.innerHTML = cardsHtml(MO.state.get());
      if (animate) flip(before);
    }

    var off = MO.state.on('change', onState);

    lkEl.addEventListener('pointerdown', onDown);
    lkEl.addEventListener('pointermove', onMove);
    lkEl.addEventListener('pointerup', onUp);
    lkEl.addEventListener('pointercancel', onUp);
    lkEl.addEventListener('click', onClick);
    lkEl.addEventListener('keydown', onKey);

    // Animacja wejścia tylko przy pierwszym wyrenderowaniu.
    var enterT = setTimeout(function () { lkEl.classList.remove('lk-enter'); }, ENTER_MS);

    return function cleanup() {
      clearInterval(iv);
      clearTimeout(enterT);
      clearHold();
      off();
      lkEl.removeEventListener('pointerdown', onDown);
      lkEl.removeEventListener('pointermove', onMove);
      lkEl.removeEventListener('pointerup', onUp);
      lkEl.removeEventListener('pointercancel', onUp);
      lkEl.removeEventListener('click', onClick);
      lkEl.removeEventListener('keydown', onKey);
    };
  }

  MO.router.register('lock', {
    layer: 'os',
    statusBar: 'light',
    render: render,
    mount: mount
  });

  /* ---------- Panel reżysera: kontekst (E5) ---------- */
  if (MO.director && MO.director.section && MO.director.select) {
    MO.director.section('context', 'Gdzie jesteś (podgląd kontekstowy)', 40);
    var ctxOptions = Object.keys(MO.data.CONTEXTS).map(function (k) {
      return { value: k, label: MO.data.CONTEXTS[k] };
    });
    MO.director.select('context', 'Miejsce', ctxOptions,
      function () { return MO.state.get().context; },
      function (v) { MO.state.set({ context: v }); });
  }
})();
