/* E2 — szybkie okazanie dokumentu: ekrany `present` (karta, hologram, zegar, zrzut) i `present-qr` (kod QR, odliczanie).
   Ekrany tylko się rejestrują; nic nie renderują przy ładowaniu. Dane osobowe wyłącznie wg MO.state.level(). */
(function () {
  'use strict';
  window.MO = window.MO || {};

  var EASE = 'cubic-bezier(.22,.9,.24,1)';
  var QR_TTL = 60;                 // sekundy ważności kodu
  var RING_R = 27;                 // promień pierścienia odliczania (SVG 64 px)
  var SCAN_AFTER = 4000;           // ms od pokazania kodu do symulowanego skanu
  var SCAN_WHO = 'Kontrola biletów ZTM Siedlce';
  var SHOT_AGO_MS = 32000;         // zrzut „sprzed” 32 s względem czasu żywego

  var guilCache = null;
  var shot = null;                 // aktywna symulacja zrzutu: {nodes, timers, anims}

  /* ---------- Narzędzia ---------- */

  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function esc(v) { return MO.ui.esc(v); }

  function hms(d) { return MO.ui.fmtTime(d, true); }

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function capital(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  /* Zbiór sprzątających: wszystko, co ekran uruchomił, zostaje zwolnione w cleanup. */
  function pool() {
    var fns = [];
    return {
      timeout: function (fn, ms) {
        var id = setTimeout(fn, ms);
        fns.push(function () { clearTimeout(id); });
        return id;
      },
      interval: function (fn, ms) {
        var id = setInterval(fn, ms);
        fns.push(function () { clearInterval(id); });
        return id;
      },
      on: function (target, ev, fn, opts) {
        target.addEventListener(ev, fn, opts);
        fns.push(function () { target.removeEventListener(ev, fn, opts); });
      },
      add: function (fn) { fns.push(fn); },
      dispose: function () {
        while (fns.length) {
          try { fns.pop()(); } catch (e) { /* ignore */ }
        }
      }
    };
  }

  /* Dokument: wybrany po ID z params, a gdy go nie ma — pierwszy z persony. */
  function pickDoc(id) {
    var d = id ? MO.state.doc(id) : null;
    return d || MO.state.persona().docs[0];
  }

  /* Ozdoba „banknotowa”: rozetki guilloche (epitrochoidy) jako SVG, liczone raz. */
  function guilloche() {
    if (guilCache) return guilCache;
    var paths = '';
    var R = 92;
    for (var i = 0; i < 11; i++) {
      var r = 22 + i * 3.1;
      var d = 16 + (i % 5) * 6;
      var k = (R - r) / r;
      var pts = [];
      var steps = 420;
      for (var s = 0; s <= steps; s++) {
        var t = (s / steps) * Math.PI * 2 * 5;
        var x = (R - r) * Math.cos(t) + d * Math.cos(k * t);
        var y = (R - r) * Math.sin(t) - d * Math.sin(k * t);
        pts.push((s ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1));
      }
      paths += '<path d="' + pts.join('') + '"/>';
    }
    guilCache = '<svg viewBox="-100 -100 200 200" aria-hidden="true" focusable="false"><g fill="none" stroke="#fff" stroke-width=".55" stroke-opacity=".7">' +
      paths + '</g></svg>';
    return guilCache;
  }

  /* Kod QR (qrcode-generator). Bez biblioteki — czytelny komunikat zamiast pustego kafla. */
  function makeQr(text) {
    try {
      if (typeof window.qrcode !== 'function') throw new Error('brak qrcode');
      var q = window.qrcode(0, 'M');
      q.addData(text);
      q.make();
      return q.createSvgTag({ cellSize: 6, margin: 0, scalable: true });
    } catch (e) {
      return '<div class="pr-qr-fail">Kod QR wymaga połączenia z internetem.</div>';
    }
  }

  function rnd() {
    return Math.random().toString(36).slice(2, 8);
  }

  /* ---------- Widok karty (present) ---------- */

  function personalHtml(doc, lvl) {
    if (lvl >= 3 && doc.l3) {
      return '<div class="pr-who">' + esc(doc.l3.name) + '</div>' +
        '<div class="pr-sub">ur. ' + esc(doc.l3.born) + '</div>';
    }
    if (lvl === 2 && doc.l2) {
      return '<div class="pr-who">' + esc(doc.l2.name) + '</div>' +
        '<div class="pr-sub">imię i inicjał nazwiska</div>';
    }
    return '<div class="pr-who pr-who--none">' + MO.ui.icon('lock', 18) + '<span>Bez danych osobowych</span></div>' +
      '<div class="pr-sub">Tylko status i uprawnienie</div>';
  }

  function cardHtml(doc) {
    var lvl = MO.state.level(doc.id);
    var ok = doc.statusOk !== false;
    var word = String(doc.status || '').toUpperCase();
    var validTo = doc.validTo === 'bezterminowo' ? 'ważna bezterminowo' : 'ważna do ' + doc.validTo;
    var attrs = (doc.attrs || []).map(function (a) { return '<span class="pr-pill">' + esc(a) + '</span>'; }).join('');
    var micro = new Array(9).join(esc(String(doc.short || '').toUpperCase()) + ' · ');

    return '<div class="pr pr-card pr--' + esc(doc.theme || 'dowod') + '" data-doc="' + esc(doc.id) + '">' +
      '<div class="pr-tilt">' +
        '<div class="pr-bg" aria-hidden="true"></div>' +
        '<div class="pr-lines" aria-hidden="true"></div>' +
        '<div class="pr-guil" aria-hidden="true">' + guilloche() + '</div>' +
        '<img class="pr-emblem" src="assets/icon-mobywatel.svg" alt="" aria-hidden="true">' +
        '<div class="pr-content">' +
          '<header class="pr-top">' +
            '<div class="pr-eyebrow">' + MO.ui.icon('shield', 16) + '<span>' + esc(doc.short) + '</span></div>' +
            '<button type="button" class="pr-close" data-close aria-label="Zamknij i wróć">' + MO.ui.icon('close', 20) + '</button>' +
          '</header>' +
          '<div class="pr-issuer"><span class="pr-badge"><img src="assets/icon-mobywatel.svg" alt="" aria-hidden="true"></span><span>' + esc(doc.issuer) + '</span></div>' +
          '<div class="pr-hero">' +
            '<div class="pr-kicker">Status dokumentu</div>' +
            '<div class="pr-status' + (ok ? '' : ' is-off') + '" aria-label="' + esc(word + (ok ? ' ✓' : '')) + '">' +
              esc(word) + '<span class="pr-tick" aria-hidden="true">' + (ok ? '✓' : '✕') + '</span></div>' +
            '<div class="pr-name">' + esc(doc.name) + '</div>' +
            '<div class="pr-claim">' + esc(doc.claim) + '</div>' +
            (attrs ? '<div class="pr-attrs">' + attrs + '</div>' : '') +
          '</div>' +
          '<div class="pr-person">' +
            '<div class="pr-label">Co widzi kontroler</div>' +
            personalHtml(doc, lvl) +
            '<div class="pr-valid">' + MO.ui.icon('clock', 15) + '<span>' + esc(validTo) + '</span></div>' +
          '</div>' +
          '<div class="pr-foot">' +
            '<div class="pr-clockrow">' +
              '<div class="pr-clockbox"><div class="pr-clock" data-clock>--:--:--</div><div class="pr-date" data-date></div></div>' +
              '<div class="pr-live"><span class="pr-live-dot" aria-hidden="true"></span>NA ŻYWO</div>' +
            '</div>' +
            '<p class="pr-caveat">' + MO.ui.icon('info', 15) + '<span>Zrzut ekranu ma zatrzymany czas — kontroler od razu to widzi.</span></p>' +
            '<button type="button" class="pr-cta" data-qr>' + MO.ui.icon('qr', 22) + '<span>Pokaż kod QR do weryfikacji</span></button>' +
            '<div class="pr-micro" aria-hidden="true">' + micro + '</div>' +
            MO.ui.techTag(['enclave', 'sdjwt']) +
          '</div>' +
        '</div>' +
        '<div class="pr-sheen" aria-hidden="true"></div>' +
        '<div class="pr-band" aria-hidden="true"></div>' +
      '</div>' +
    '</div>';
  }

  /* Przeciągnięcie w dół zamyka ekran. Wspólne dla obu ekranów. */
  function attachSwipe(P, card, onClose) {
    var drag = null;
    P.on(card, 'pointerdown', function (e) {
      if (e.button > 0) return;
      if (e.target.closest && e.target.closest('button, a')) return;
      drag = { id: e.pointerId, y: e.clientY, dy: 0, live: false };
    });
    P.on(card, 'pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dy = Math.max(0, e.clientY - drag.y);
      if (!drag.live) {
        if (dy < 8) return;
        drag.live = true;
        try { card.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
      drag.dy = dy;
      card.style.transition = 'none';
      card.style.transform = 'translate3d(0,' + dy.toFixed(1) + 'px,0) scale(' + (1 - Math.min(0.06, dy / 3000)).toFixed(4) + ')';
    });
    function end(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag;
      drag = null;
      if (!d.live) return;
      if (d.dy > 120) {
        card.style.transition = 'transform .28s ' + EASE;
        card.style.transform = 'translate3d(0,100%,0)';
        P.timeout(onClose, reduced() ? 0 : 260);
        return;
      }
      card.style.transition = 'transform .42s ' + EASE;
      card.style.transform = '';
    }
    P.on(card, 'pointerup', end);
    P.on(card, 'pointercancel', end);
  }

  /* Wyjście z ekranu: wstecz, a gdy nie ma historii (wejście z adresu) — do blokady. */
  function closeTo() {
    var name = MO.router.current().name;
    MO.router.back();
    if (MO.router.current().name === name) MO.router.go('lock', {}, { transition: 'fade', replace: true });
  }

  /* Prośba o czujnik ruchu (iOS wymaga gestu). Wywoływana przy pierwszym dotknięciu. */
  var motionAsked = false;

  function mountCard(root, doc) {
    var P = pool();
    var alive = true;
    P.add(function () { alive = false; clearShot(); });

    var card = root.querySelector('.pr-card');
    if (!card) return P.dispose;
    var tilt = card.querySelector('.pr-tilt');
    var sheen = card.querySelector('.pr-sheen');
    var guil = card.querySelector('.pr-guil');
    var emblem = card.querySelector('.pr-emblem');
    var clockEl = card.querySelector('[data-clock]');
    var dateEl = card.querySelector('[data-date]');

    /* Zegar na żywo. */
    function tick() {
      var d = new Date();
      clockEl.textContent = hms(d);
      dateEl.textContent = capital(MO.ui.fmtDate(d));
    }
    tick();
    P.interval(tick, 1000);

    /* ---------- Hologram ---------- */
    var motionOn = !reduced();
    var target = { x: 0, y: 0 };
    var cur = { x: 0, y: 0 };
    var raf = 0;
    var sensed = false;
    var mouse = false;
    var auto = false;

    function paint() {
      var x = cur.x, y = cur.y;
      tilt.style.transform = 'rotateX(' + (-y * 4).toFixed(2) + 'deg) rotateY(' + (x * 5).toFixed(2) + 'deg)';
      sheen.style.transform = 'translate3d(' + (x * 130).toFixed(1) + 'px,' + (y * 95).toFixed(1) + 'px,0)';
      guil.style.transform = 'translate3d(' + (-x * 34).toFixed(1) + 'px,' + (-y * 26).toFixed(1) + 'px,0)';
      emblem.style.transform = 'translate3d(' + (x * 16).toFixed(1) + 'px,' + (y * 12).toFixed(1) + 'px,0)';
    }

    function step() {
      raf = 0;
      if (!alive) return;
      var dx = target.x - cur.x;
      var dy = target.y - cur.y;
      cur.x += dx * 0.12;
      cur.y += dy * 0.12;
      paint();
      if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) kick();
    }

    function kick() {
      if (!raf && alive) raf = requestAnimationFrame(step);
    }
    P.add(function () { if (raf) cancelAnimationFrame(raf); raf = 0; });

    function setAuto(on) {
      if (auto === on) return;
      auto = on;
      card.classList.toggle('pr--auto', on);
      if (!on) kick();
    }

    function onOrient(e) {
      if (e.beta == null && e.gamma == null) return;
      sensed = true;
      setAuto(false);
      target.x = clamp((e.gamma || 0) / 35, -1, 1);
      target.y = clamp(((e.beta || 0) - 50) / 35, -1, 1);
      kick();
    }

    var listening = false;
    function listen() {
      if (listening || !alive) return;
      listening = true;
      P.on(window, 'deviceorientation', onOrient);
    }

    function askMotion() {
      if (!motionOn || motionAsked) return;
      motionAsked = true;
      var DOE = window.DeviceOrientationEvent;
      if (!DOE) return;
      if (typeof DOE.requestPermission === 'function') {
        try {
          DOE.requestPermission().then(function (s) { if (s === 'granted') listen(); }).catch(function () { /* odmowa → CSS */ });
        } catch (e) { /* ignore */ }
      } else {
        listen();
      }
    }

    if (motionOn) {
      // Bez czujnika (desktop, odmowa) — pętla CSS po 1,2 s.
      P.timeout(function () { if (!sensed && !mouse) setAuto(true); }, 1200);
      P.on(card, 'pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        mouse = true;
        setAuto(false);
        var r = card.getBoundingClientRect();
        target.x = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
        target.y = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
        kick();
      });
      P.on(card, 'pointerleave', function (e) {
        if (e.pointerType !== 'mouse') return;
        target.x = 0;
        target.y = 0;
        kick();
      });
    }

    P.on(card, 'pointerdown', function () { askMotion(); });
    P.on(card, 'click', function () { askMotion(); });

    /* ---------- Gesty i nawigacja ---------- */
    attachSwipe(P, card, closeTo);

    var closeBtn = card.querySelector('[data-close]');
    P.on(closeBtn, 'click', function () { closeTo(); });

    /* ---------- Pokaż kod QR (po Face ID) ---------- */
    var cta = card.querySelector('[data-qr]');
    var busy = false;
    P.on(cta, 'click', function () {
      if (busy) return;
      busy = true;
      cta.setAttribute('aria-busy', 'true');
      askMotion();
      MO.ui.faceId({ label: 'Face ID' }).then(function () {
        busy = false;
        if (!alive) return;
        MO.router.go('present-qr', { doc: doc.id }, { transition: 'up' });
      });
    });

    return P.dispose;
  }

  /* ---------- Ekran kodu QR (present-qr) ---------- */

  function qrHtml(doc) {
    return '<div class="pr pr-qrs pr--' + esc(doc.theme || 'dowod') + '" data-doc="' + esc(doc.id) + '">' +
      '<div class="pr-tilt">' +
        '<div class="pr-bg" aria-hidden="true"></div>' +
        '<div class="pr-shade" aria-hidden="true"></div>' +
        '<div class="pr-content pr-qr-content">' +
          '<header class="pr-top">' +
            '<div class="pr-eyebrow">' + MO.ui.icon('qr', 16) + '<span>Kod do weryfikacji</span></div>' +
            '<button type="button" class="pr-close" data-close aria-label="Zamknij i wróć">' + MO.ui.icon('close', 20) + '</button>' +
          '</header>' +
          '<div class="pr-qr-head">' +
            '<h1 class="pr-qr-title">Pokaż kontrolerowi</h1>' +
            '<p class="pr-qr-doc">' + esc(doc.name) + '</p>' +
          '</div>' +
          '<div class="pr-qr-tile" data-tile role="img" aria-label="Kod QR do weryfikacji dokumentu">' +
            '<div class="pr-qr-svg" data-svg></div>' +
            '<div class="pr-qr-beam" data-beam aria-hidden="true"></div>' +
            '<div class="pr-qr-ok" data-ok aria-hidden="true">' + MO.ui.icon('check', 22) + '</div>' +
          '</div>' +
          '<div class="pr-qr-meta">' +
            '<div class="pr-ring" aria-hidden="true">' +
              '<svg viewBox="0 0 64 64"><circle class="pr-ring-trk" cx="32" cy="32" r="' + RING_R + '"/>' +
              '<circle class="pr-ring-prg" data-ring cx="32" cy="32" r="' + RING_R + '"/></svg>' +
              '<b data-secs>' + QR_TTL + '</b>' +
            '</div>' +
            '<div class="pr-qr-ttlbox">' +
              '<div class="pr-qr-ttl" data-ttl>Kod ważny jeszcze ' + QR_TTL + ' s</div>' +
              '<div class="pr-qr-hint">Po upływie czasu kod odświeży się sam.</div>' +
            '</div>' +
            '<button type="button" class="pr-qr-refresh" data-refresh aria-label="Odśwież kod">' + MO.ui.icon('refresh', 18) + '</button>' +
          '</div>' +
          '<p class="pr-qr-last" data-last>Nikt jeszcze nie zeskanował tego kodu.</p>' +
          '<p class="pr-qr-say">Kontroler skanuje kod swoją aplikacją mObywatel. Zobaczy tylko: status i uprawnienie.</p>' +
          MO.ui.techTag(['iso', 'sdjwt']) +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function mountQr(root, doc) {
    var P = pool();
    var alive = true;
    P.add(function () { alive = false; });

    var card = root.querySelector('.pr-qrs');
    if (!card) return P.dispose;
    var tile = card.querySelector('[data-tile]');
    var svgBox = card.querySelector('[data-svg]');
    var beam = card.querySelector('[data-beam]');
    var okBadge = card.querySelector('[data-ok]');
    var ring = card.querySelector('[data-ring]');
    var secsEl = card.querySelector('[data-secs]');
    var ttlEl = card.querySelector('[data-ttl]');
    var lastEl = card.querySelector('[data-last]');
    var C = 2 * Math.PI * RING_R;
    var left = QR_TTL;
    var regenerating = false;

    ring.style.strokeDasharray = C.toFixed(2);

    function setRing(animate) {
      if (!animate) ring.style.transition = 'none';
      ring.style.strokeDashoffset = (C * (1 - left / QR_TTL)).toFixed(2);
      if (!animate) {
        void ring.getBoundingClientRect();
        ring.style.transition = '';
      }
    }

    function show() {
      secsEl.textContent = String(left);
      ttlEl.textContent = 'Kod ważny jeszcze ' + left + ' s';
      setRing(true);
    }

    function newCode() {
      var text = 'https://mobywatel.ai/weryfikuj#demo-' + doc.id + '-' + rnd();
      svgBox.innerHTML = makeQr(text);
      var svg = svgBox.querySelector('svg');
      if (svg) {
        svg.setAttribute('width', '100%');
        svg.setAttribute('height', '100%');
        svg.setAttribute('aria-hidden', 'true');
      }
    }

    function regen() {
      if (regenerating || !alive) return;
      regenerating = true;
      var calm = reduced();
      var out = null;
      if (!calm && tile.animate) {
        out = tile.animate([
          { opacity: 1, transform: 'scale(1) rotateX(0deg)', filter: 'blur(0px)' },
          { opacity: 0, transform: 'scale(.93) rotateX(12deg)', filter: 'blur(4px)' }
        ], { duration: 240, easing: EASE, fill: 'forwards' });
      }
      P.timeout(function () {
        regenerating = false;
        if (!alive) return;
        if (out) out.cancel();
        left = QR_TTL;
        newCode();
        if (!calm && tile.animate) {
          tile.animate([
            { opacity: 0, transform: 'scale(1.035)', filter: 'blur(3px)' },
            { opacity: 1, transform: 'scale(1)', filter: 'blur(0px)' }
          ], { duration: 420, easing: EASE });
        }
        setRing(false);
        show();
      }, calm ? 0 : 250);
    }

    newCode();
    show();

    P.interval(function () {
      if (!alive || regenerating) return;
      left -= 1;
      if (left <= 0) {
        left = 0;
        show();
        regen();
        return;
      }
      show();
    }, 1000);

    var refresh = card.querySelector('[data-refresh]');
    P.on(refresh, 'click', function () {
      if (regenerating) return;
      regen();
    });

    /* Symulowany skan kontrolera: po 4 s od pokazania kodu. */
    P.timeout(function () {
      if (!alive) return;
      beam.classList.add('on');
      P.timeout(function () {
        if (!alive) return;
        beam.classList.remove('on');
        tile.classList.add('is-scanned');
        okBadge.classList.add('on');
        lastEl.textContent = 'Zeskanowano przed chwilą: ' + SCAN_WHO;
        MO.ui.toast('Zeskanowano: ' + SCAN_WHO, { kind: 'ok', ms: 3200 });
        MO.state.addHistory({ who: SCAN_WHO, doc: doc.id, what: 'status', how: 'qr' });
      }, 900);
    }, SCAN_AFTER);

    var closeBtn = card.querySelector('[data-close]');
    P.on(closeBtn, 'click', function () { closeTo(); });

    attachSwipe(P, card, closeTo);

    return P.dispose;
  }

  /* ---------- Symulacja zrzutu ekranu (panel reżysera) ---------- */

  function clearShot() {
    if (!shot) return;
    var s = shot;
    shot = null;
    s.timers.forEach(function (id) { clearTimeout(id); });
    s.anims.forEach(function (a) { try { a.cancel(); } catch (e) { /* ignore */ } });
    s.nodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
  }

  function runShot() {
    clearShot();
    var live = document.querySelector('#screen .pr-card[data-doc]');
    var host = document.getElementById('overlay');
    if (!live || !host) return;

    var calm = reduced();
    var start = new Date();
    var snap = new Date(start.getTime() - SHOT_AGO_MS);
    var S = { nodes: [], timers: [], anims: [] };
    shot = S;
    function later(fn, ms) { S.timers.push(setTimeout(fn, ms)); }

    /* 1. Błysk migawki. */
    var flash = el('div', 'pr-flash');
    host.appendChild(flash);
    S.nodes.push(flash);
    later(function () { flash.classList.add('on'); }, 0);
    later(function () { if (flash.parentNode) flash.parentNode.removeChild(flash); }, 620);

    /* 2. Zamrożony klon karty: animacje wyłączone, zegar pokazuje czas zrzutu. */
    var box = el('div', 'pr-shot');
    var frame = el('div', 'pr-shot-frame');
    var inner = el('div', 'pr-shot-inner');
    var clone = live.cloneNode(true);
    clone.classList.add('pr-frozen');
    clone.removeAttribute('data-doc');
    var c = clone.querySelector('[data-clock]');
    if (c) c.textContent = hms(snap);
    var dte = clone.querySelector('[data-date]');
    if (dte) dte.textContent = capital(MO.ui.fmtDate(snap));
    inner.appendChild(clone);
    box.appendChild(frame);
    box.appendChild(inner);
    host.appendChild(box);
    S.nodes.push(box);

    /* 3. Zmniejszenie do miniatury — przechylona fotografia w prawym górnym rogu. */
    var thumb = 'translate(92px,-150px) rotate(-7deg) scale(.3)';
    if (calm) {
      box.style.transform = thumb;
      frame.style.opacity = '1';
    } else {
      S.anims.push(box.animate([
        { transform: 'none' },
        { transform: thumb }
      ], { duration: 900, delay: 520, easing: EASE, fill: 'forwards' }));
      S.anims.push(frame.animate([
        { opacity: 0 },
        { opacity: 1 }
      ], { duration: 520, delay: 520, easing: EASE, fill: 'forwards' }));
    }

    /* 4. Porównanie: zrzut (czerwony) vs na żywo (zielony). */
    var cmp = el('div', 'pr-cmp');
    host.appendChild(cmp);
    S.nodes.push(cmp);
    later(function () {
      var now = new Date();
      cmp.innerHTML =
        '<div class="pr-cmp-kick">Test zgodności czasu</div>' +
        '<div class="pr-cmp-rows">' +
          '<div class="pr-cmp-row is-red"><i aria-hidden="true"></i><div class="pr-cmp-t"><small>Zrzut ekranu</small><b>' + hms(snap) + '</b></div><span>zamrożony</span></div>' +
          '<div class="pr-cmp-row is-green"><i aria-hidden="true"></i><div class="pr-cmp-t"><small>Na żywo</small><b>' + hms(now) + '</b></div><span>płynie</span></div>' +
        '</div>' +
        '<p class="pr-cmp-say"><span class="c-red">Zrzut: ' + hms(snap) + '</span> · <span class="c-green">Na żywo: ' + hms(now) + '</span> — czas się nie zgadza, to nie jest żywy dokument.</p>' +
        '<button type="button" class="pr-cmp-x" data-cmp-x>Zamknij porównanie</button>';
      var x = cmp.querySelector('[data-cmp-x]');
      if (x) x.addEventListener('click', clearShot);
      cmp.classList.add('on');
    }, calm ? 200 : 1500);
  }

  /* Dokument do zrzutu: zgodny z kontekstem, a w razie braku — „emeryt”, potem „student”. */
  function pickShotDoc() {
    var s = MO.state.get();
    var docs = MO.state.persona().docs;
    if (s.context && s.context !== 'none') {
      for (var i = 0; i < docs.length; i++) {
        if ((docs[i].contexts || []).indexOf(s.context) >= 0) return docs[i];
      }
    }
    return MO.state.doc('emeryt') || MO.state.doc('student') || docs[0];
  }

  function simulateShot() {
    var live = document.querySelector('#screen .pr-card[data-doc]');
    if (live) {
      runShot();
      return;
    }
    var doc = pickShotDoc();
    MO.router.go('present', { doc: doc.id }, { transition: 'up' });
    setTimeout(runShot, reduced() ? 0 : 420);
  }

  /* ---------- Rejestracja ekranów ---------- */

  MO.router.register('present', {
    layer: 'app',
    statusBar: 'light',
    render: function (p) { return cardHtml(pickDoc(p.doc)); },
    mount: function (root, p) { return mountCard(root, pickDoc(p.doc)); }
  });

  MO.router.register('present-qr', {
    layer: 'app',
    statusBar: 'light',
    render: function (p) { return qrHtml(pickDoc(p.doc)); },
    mount: function (root, p) { return mountQr(root, pickDoc(p.doc)); }
  });

  /* ---------- Panel reżysera ---------- */

  if (MO.director && MO.director.section) {
    MO.director.section('present', 'Zrzut ekranu', 40);
    MO.director.button('present', 'Symuluj zrzut ekranu', simulateShot, {
      kind: 'primary',
      hint: 'Pokazuje, że zrzut ekranu zamraża czas. Otwiera kartę, jeśli nie jest otwarta.'
    });
  }
})();
