/* Agent E — wnętrze mObywatela po odblokowaniu: start (tryb prosty), lista dokumentów,
   pełny dokument (po Face ID, auto-ukrycie po 30 s), porównanie „Dziś i z podglądem”,
   arkusze „Więcej” / „Usługi”. Nagłówki wg BASE: .hdr (ekrany wewnętrzne) i .hdr-bar (szczegół). */
(function () {
  'use strict';
  window.MO = window.MO || {};

  var esc = MO.ui.esc;
  var icon = function (n, s) { return MO.ui.icon(n, s); };

  var MY_SCREENS = ['home', 'docs', 'doc-full', 'compare'];
  var AUTO_HIDE_S = 30;

  // Porównanie: symulowane sekundy wyścigu na sekundę prawdziwego czasu.
  var SPEED = 2.8;
  var LEFT = [
    { t: 'Odblokuj telefon (Face ID)', s: 2.5 },
    { t: 'Otwórz aplikację mObywatel', s: 2.0 },
    { t: 'Znajdź dokument w menu', s: 3.0 },
    { t: 'Otwórz dokument', s: 3.5 },
    { t: 'Pokaż kontrolerowi', s: 3.0 }
  ];
  var RIGHT = [
    { t: 'Spójrz na ekran blokady i dotknij karty', s: 2.0 }
  ];

  function persona() { return MO.state.persona(); }

  function resolveDoc(id) {
    return MO.state.doc(id) || persona().docs[0];
  }

  function fmtSec(x) {
    return x.toFixed(1).replace('.', ',') + ' s';
  }

  function sum(list) { return list.reduce(function (a, s) { return a + s.s; }, 0); }

  /* Tło karty bez wgranego napisu (wersja „-bez” z benchmarku), bo napis dorysowujemy sami. */
  function bgImg(img) {
    if (!img) return null;
    return img.indexOf('-bez') === -1 ? img.replace(/\.png$/, '-bez.png') : img;
  }

  function validText(d) {
    return d.validTo === 'bezterminowo' ? 'bezterminowo' : 'do ' + d.validTo;
  }

  /* Poziom podglądu jako tekst dla mikropigułki na karcie. */
  function blockLabel(docId) {
    var lvl = 0;
    try { lvl = MO.state.level(docId) || 0; } catch (e) { lvl = 0; }
    if (lvl === 0) return 'Na blokadzie: nie widać';
    var name = (MO.data.LEVELS[lvl] && MO.data.LEVELS[lvl].name) || 'sam status';
    return 'Na blokadzie: ' + name.charAt(0).toLowerCase() + name.slice(1);
  }

  /* ---------- Wspólne elementy ---------- */

  function seg(simple) {
    return '<div class="ap-seg" role="group" aria-label="Tryb wyświetlania">' +
      '<button type="button" class="ap-seg-b" data-act="mode-simple" aria-pressed="' + (simple ? 'true' : 'false') + '">Prosty</button>' +
      '<button type="button" class="ap-seg-b" data-act="mode-full" aria-pressed="' + (simple ? 'false' : 'true') + '">Pełny</button>' +
      '</div>';
  }

  function topbar(simple) {
    return '<header class="ap-top">' +
      '<img class="ap-emblem" src="assets/icon-mobywatel.svg" alt="" width="32" height="32">' +
      '<span class="ap-brand">mObywatel</span>' +
      '<span class="ap-spacer"></span>' +
      seg(simple) +
      '</header>';
  }

  /* Dolna nawigacja: Dokumenty · Usługi · Podgląd · Więcej */
  function tabbar(active) {
    var items = [
      { id: 'docs', label: 'Dokumenty', ico: 'doc', go: 'docs' },
      { id: 'uslugi', label: 'Usługi', ico: 'grid', act: 'uslugi' },
      { id: 'podglad', label: 'Podgląd', ico: 'eye', go: 'settings' },
      { id: 'wiecej', label: 'Więcej', ico: 'dots', act: 'more' }
    ];
    return '<nav class="ap-tabbar" aria-label="Nawigacja mObywatela">' + items.map(function (it) {
      var on = it.id === active;
      var attr = it.go ? ' data-go="' + it.go + '"' : ' data-act="' + it.act + '"';
      return '<button type="button" class="ap-tab' + (on ? ' on' : '') + '"' + attr +
        (on ? ' aria-current="page"' : '') + '>' + icon(it.ico, 26) + '<span>' + esc(it.label) + '</span></button>';
    }).join('') + '</nav>';
  }

  /* Delegowana obsługa kliknięć w ekranie. */
  function bindNav(root, extra) {
    function onClick(e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-go],[data-act]') : null;
      if (!t || !root.contains(t)) return;
      var a = t.getAttribute('data-act');
      if (a) {
        var fn = (extra && extra[a]) || ACTS[a];
        if (typeof fn === 'function') fn(t);
        return;
      }
      var go = t.getAttribute('data-go');
      if (go) {
        var params = {};
        var d = t.getAttribute('data-doc');
        if (d) params.doc = d;
        MO.router.go(go, params, { transition: t.getAttribute('data-tr') || 'push' });
      }
    }
    root.addEventListener('click', onClick);
    return function () { root.removeEventListener('click', onClick); };
  }

  /* Wstecz z przewidywalnym zapasowym ekranem (gdy stos historii jest pusty). */
  function goBack(fallback) {
    var before = MO.router.current();
    MO.router.back();
    var after = MO.router.current();
    if (after.name === before.name && after.params === before.params) {
      MO.router.go(fallback, {}, { transition: 'pop' });
    }
  }

  function setMode(simple) {
    MO.state.set({ simpleMode: simple });
    MO.router.go(simple ? 'home' : 'docs', {}, { transition: 'fade' });
  }

  function lockPhone() {
    MO.state.set({ unlocked: false });
    MO.router.go('lock', {}, { transition: 'fade' });
  }

  /* ---------- Arkusze ---------- */

  function srow(opts) {
    var tag = opts.go || opts.act ? 'button' : 'div';
    var attr = opts.go ? ' data-go="' + esc(opts.go) + '"' : (opts.act ? ' data-act="' + esc(opts.act) + '"' : '');
    return '<' + tag + (tag === 'button' ? ' type="button"' : '') + ' class="ap-srow' + (opts.danger ? ' is-danger' : '') + '"' + attr + '>' +
      '<span class="ap-srow-ico">' + icon(opts.ico, 22) + '</span>' +
      '<span class="ap-srow-txt"><span class="ap-srow-t">' + esc(opts.t) + '</span>' +
      (opts.d ? '<span class="ap-srow-d">' + esc(opts.d) + '</span>' : '') + '</span>' +
      (opts.pill ? '<span class="ap-pill">' + esc(opts.pill) + '</span>' : icon('chev', 20)) +
      '</' + tag + '>';
  }

  function openMore() {
    var rows = [
      { go: 'security', ico: 'shield', t: 'Zabezpieczenia', d: 'Zgubiony telefon, ile trwa podgląd' },
      { go: 'history', ico: 'history', t: 'Historia okazań', d: 'Kto i kiedy zobaczył Twoje dane' },
      { go: 'architecture', ico: 'sparkle', t: 'Architektura', d: 'Jak to działa pod spodem' },
      { go: 'future', ico: 'watch', t: 'W przyszłości', d: 'Co będzie dalej' },
      { go: 'compare', ico: 'flash', t: 'Porównanie z dzisiejszą aplikacją', d: 'Ile trwa pokazanie dokumentu' },
      { act: 'lock', ico: 'lock', t: 'Zablokuj telefon', d: 'Wróć do ekranu blokady', danger: true }
    ];
    var html = '<div class="ap-slist">' + rows.map(srow).join('') + '</div>';
    var s = MO.ui.sheet(html, { title: 'Więcej' });
    s.body.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-go],[data-act]') : null;
      if (!t) return;
      s.close();
      if (t.getAttribute('data-act') === 'lock') { lockPhone(); return; }
      MO.router.go(t.getAttribute('data-go'), {}, { transition: 'push' });
    });
  }

  function openServices() {
    var rows = [
      { ico: 'shield', t: 'Zastrzeż PESEL', d: 'Ochrona przed wyłudzeniem kredytu', pill: 'Wkrótce' },
      { ico: 'card', t: 'Wniosek o nowy dowód osobisty', d: 'Bez wizyty po formularz', pill: 'Wkrótce' },
      { ico: 'users', t: 'Karta Dużej Rodziny', d: 'Wniosek i dokument w telefonie', pill: 'Wkrótce' },
      { ico: 'euro', t: 'Wniosek o 800+', d: 'Złożysz go w kilka minut', pill: 'Wkrótce' },
      { ico: 'doc', t: 'e-Doręczenia', d: 'Pisma z urzędów w jednym miejscu', pill: 'Wkrótce' },
      { ico: 'office', t: 'Wizyta w urzędzie', d: 'Umów termin online', pill: 'Wkrótce' }
    ];
    var html = '<p class="ap-sheet-p">Tu będą usługi urzędów, takie jak w dzisiejszym mObywatelu. W tym prototypie działają podgląd na ekranie blokady i ochrona danych.</p>' +
      '<div class="ap-slist">' + rows.map(srow).join('') + '</div>';
    MO.ui.sheet(html, { title: 'Usługi' });
  }

  function openKto() {
    var html =
      '<p class="ap-sheet-big">Gdy ktoś zadzwoni z numeru urzędu, mObywatel sprawdza, czy ten numer naprawdę należy do urzędu.</p>' +
      '<p class="ap-sheet-p">Pokazuje wtedy jeden wyraźny wynik: prawdziwy, podejrzany albo nieznany. Ty decydujesz, czy rozmawiasz.</p>' +
      '<button type="button" class="btn btn-primary btn-block" data-act="example">' + icon('phone', 24) + 'Pokaż przykład</button>';
    var s = MO.ui.sheet(html, { title: 'Kto do mnie dzwoni?' });
    s.body.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-act="example"]') : null;
      if (!t) return;
      s.close();
      MO.router.go('call', { verdict: 'yellow' }, { transition: 'up' });
    });
  }

  function openPomoc() {
    var p = persona();
    var html =
      '<p class="ap-sheet-big">' + esc(p.id === 'halina' ? 'Kuba jest Twoją osobą zaufaną.' : 'Zadzwoń do osoby zaufanej.') + '</p>' +
      '<p class="ap-sheet-p">Jeśli coś Cię niepokoi albo nie wiesz, co zrobić, zadzwoń do niej lub do niego.</p>' +
      '<a class="btn btn-primary btn-block" href="tel:+48500000000">' + icon('phone', 24) + 'Zadzwoń do osoby zaufanej</a>';
    MO.ui.sheet(html, { title: 'Pomoc' });
  }

  var ACTS = {
    'mode-simple': function () { setMode(true); },
    'mode-full': function () { setMode(false); },
    'more': function () { openMore(); },
    'uslugi': function () { openServices(); },
    'kto': function () { openKto(); },
    'pomoc': function () { openPomoc(); },
    'mic': function () { MO.router.go('onboarding', {}, { transition: 'up' }); },
    'back': function () { goBack('docs'); }
  };

  /* ---------- Start: tryb prosty ---------- */

  function tile(mod, label, ico, attr) {
    return '<button type="button" class="ap-tile ap-tile-' + mod + '" ' + attr + '>' +
      '<span class="ap-tile-ico">' + icon(ico, 32) + '</span>' +
      '<span class="ap-tile-t">' + esc(label) + '</span>' +
      '</button>';
  }

  function homeHtml() {
    var p = persona();
    var name = p.wolacz || p.imie;
    return '<div class="ap-root ap-simple">' +
      topbar(true) +
      '<div class="ap-hello">' +
        '<h1 class="ap-h1">Dzień dobry, ' + esc(name) + '</h1>' +
        '<p>' + esc(MO.ui.fmtDate(new Date())) + '</p>' +
      '</div>' +
      '<div class="ap-tiles">' +
        tile('docs', 'Moje dokumenty', 'doc', 'data-go="docs"') +
        tile('lock', 'Podgląd na ekranie blokady', 'lock', 'data-go="settings"') +
        tile('call', 'Kto do mnie dzwoni?', 'phone', 'data-act="kto"') +
        tile('help', 'Pomoc', 'users', 'data-act="pomoc"') +
      '</div>' +
      '<div class="ap-mic-wrap">' +
        '<button type="button" class="ap-mic" data-act="mic" aria-label="Porozmawiaj z asystentem">' + icon('mic', 38) + '</button>' +
        '<span class="ap-mic-cap">Powiedz, czego potrzebujesz</span>' +
      '</div>' +
      tabbar('') +
    '</div>';
  }

  /* ---------- Lista dokumentów (tryb pełny) ---------- */

  function docsHtml() {
    var docs = persona().docs;
    var cards = docs.map(function (d, i) {
      return '<button type="button" class="ap-card ap-th-' + esc(d.theme) + '" data-go="doc-full" data-doc="' + esc(d.id) + '"' +
        ' style="z-index:' + (i + 1) + '" aria-label="' + esc(d.name + ', ' + d.status + ', ' + validText(d)) + '">' +
        (bgImg(d.img) ? '<span class="ap-card-bg" style="background-image:url(' + esc(bgImg(d.img)) + ')"></span>' : '') +
        '<span class="ap-card-head">' +
          '<span class="ap-card-name">' + esc(d.name) + '</span>' +
          '<span class="ap-card-meta">' + (d.statusOk ? icon('check', 16) : '') + esc(d.status) + ' · ' + esc(validText(d)) + '</span>' +
          '<span class="ap-card-block">' + esc(blockLabel(d.id)) + '</span>' +
        '</span>' +
      '</button>';
    }).join('');
    return '<div class="ap-root">' +
      topbar(false) +
      '<header class="hdr ap-hdr">' +
        '<h1 class="hdr-title">Dokumenty</h1>' +
        '<p class="hdr-lead">Dotknij dokumentu, aby go otworzyć. Dane osobowe zobaczysz po potwierdzeniu Face ID.</p>' +
      '</header>' +
      '<div class="ap-stack">' + cards + '</div>' +
      tabbar('docs') +
    '</div>';
  }

  /* ---------- Pełny dokument ---------- */

  function fullShell() {
    return '<div class="ap-root ap-fullscr">' +
      '<header class="hdr-bar">' +
        '<button type="button" class="hdr-back" data-act="back" aria-label="Wstecz">' + icon('back', 24) + '</button>' +
        '<p class="hdr-bar-title">Dokument</p>' +
        '<div class="hdr-bar-end">' +
          '<button type="button" class="hdr-back" data-act="eye" aria-pressed="false" aria-label="Ukryj dane">' + icon('eye', 24) + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="ap-slot">' +
        '<div class="ap-skel" aria-hidden="true"><div class="ap-skel-card"></div><div class="ap-skel-line"></div><div class="ap-skel-line short"></div></div>' +
      '</div>' +
      tabbar('docs') +
    '</div>';
  }

  function fullBody(doc, hidden) {
    var p = persona();
    var rows = doc.full.rows.map(function (r) {
      return '<div class="ap-row"><span class="ap-row-k">' + esc(r[0]) + '</span>' +
        '<span class="ap-row-v' + (hidden ? ' is-hidden' : '') + '">' + (hidden ? '•••• ••••' : esc(r[1])) + '</span></div>';
    }).join('');
    var timer = hidden ? '' :
      '<div class="ap-timer">' +
        '<div class="ap-timer-bar"><span class="ap-timer-fill" data-timer-fill style="width:100%"></span></div>' +
        '<p class="ap-timer-txt" data-timer-txt aria-live="off">Dane znikną za ' + AUTO_HIDE_S + ' s</p>' +
      '</div>';
    return '<article class="ap-full ap-th-' + esc(doc.theme) + ' fade-in">' +
        (bgImg(doc.img) ? '<span class="ap-card-bg" style="background-image:url(' + esc(bgImg(doc.img)) + ')"></span>' : '') +
        '<div class="ap-full-top">' +
          '<div class="ap-full-issuer">' + esc(doc.issuer) + '</div>' +
          '<div class="ap-full-name">' + esc(doc.name) + '</div>' +
          '<div class="ap-card-meta">' + (doc.statusOk ? icon('check', 16) : '') + esc(doc.status) + '</div>' +
        '</div>' +
        '<img class="ap-full-photo" src="' + esc(p.photo) + '" alt="Zdjęcie: ' + esc(p.imie + ' ' + p.nazwisko) + '" width="84" height="104">' +
        '<div class="ap-full-foot">' + esc(validText(doc).replace(/^do /, 'Ważny do ').replace('bezterminowo', 'Ważny bezterminowo')) + '</div>' +
      '</article>' +
      '<p class="ap-privacy">' + icon('lock', 16) + '<span>Te dane widzisz tylko Ty. Na ekranie blokady ich nie ma.</span></p>' +
      '<div class="ap-panel">' + rows + '</div>' +
      timer +
      '<div class="ap-actions">' +
        '<button type="button" class="btn btn-primary btn-block" data-go="present-qr" data-doc="' + esc(doc.id) + '">' +
          icon('qr', 24) + 'Pokaż kod do weryfikacji</button>' +
      '</div>' +
      '<div class="ap-legal">' + MO.ui.legalCard(doc.legal) + '</div>' +
      MO.ui.techTag(['enclave', 'sdjwt']);
  }

  function paintEye(root, hidden) {
    var eye = root.querySelector('[data-act="eye"]');
    if (!eye) return;
    eye.setAttribute('aria-pressed', hidden ? 'true' : 'false');
    eye.setAttribute('aria-label', hidden ? 'Pokaż dane' : 'Ukryj dane');
    eye.innerHTML = icon(hidden ? 'eyeOff' : 'eye', 24);
  }

  function paintFull(root, doc, hidden) {
    var slot = root.querySelector('.ap-slot');
    if (!slot) return;
    slot.innerHTML = fullBody(doc, hidden);
    paintEye(root, hidden);
  }

  /* ---------- Porównanie: Dziś i z podglądem ---------- */

  function laneSteps(list) {
    return list.map(function (st, i) {
      return '<li class="ap-step" data-i="' + i + '" data-state="todo">' +
        '<span class="ap-step-dot" aria-hidden="true"></span>' +
        '<span class="ap-step-txt">' + esc(st.t) + '</span>' +
        '<span class="ap-step-t">' + esc(fmtSec(st.s)) + '</span>' +
        '</li>';
    }).join('');
  }

  function compareHtml() {
    var doc = resolveDoc('emeryt');
    var p = persona();
    var ctrlRows = doc.full.rows.slice(0, 3).map(function (r) {
      return '<div class="ap-row"><span class="ap-row-k">' + esc(r[0]) + '</span><span class="ap-row-v">' + esc(r[1]) + '</span></div>';
    }).join('');
    var ratio = Math.round(sum(LEFT) / sum(RIGHT));
    return '<div class="ap-root ap-compare">' +
      '<header class="hdr">' +
        '<button type="button" class="hdr-back" data-act="back" aria-label="Wstecz">' + icon('back', 24) + '</button>' +
        '<p class="hdr-eyebrow">Porównanie</p>' +
        '<h1 class="hdr-title">Dziś i z podglądem</h1>' +
        '<p class="hdr-lead">Ile trwa pokazanie prawa do ulgi kontrolerowi?</p>' +
      '</header>' +
      '<div class="ap-actions">' +
        '<button type="button" class="btn btn-primary btn-block" data-act="race" data-race-btn>' + icon('flash', 24) + '<span data-race-label>Uruchom porównanie</span></button>' +
      '</div>' +

      '<section class="ap-lane ap-lane-today" data-lane="left">' +
        '<div class="ap-lane-head"><span class="ap-lane-name">Dziś</span><span class="ap-lane-clock" data-clock>0,0 s</span></div>' +
        '<ol class="ap-steps">' + laneSteps(LEFT) + '</ol>' +
        '<div class="ap-bar"><span class="ap-bar-fill" data-fill></span></div>' +
      '</section>' +

      '<section class="ap-lane ap-lane-preview" data-lane="right">' +
        '<div class="ap-lane-head"><span class="ap-lane-name">Z podglądem</span><span class="ap-lane-clock" data-clock>0,0 s</span></div>' +
        '<ol class="ap-steps">' + laneSteps(RIGHT) + '</ol>' +
        '<div class="ap-bar"><span class="ap-bar-fill" data-fill></span></div>' +
      '</section>' +

      '<div class="ap-verdict" data-verdict aria-live="polite">' +
        '<div class="ap-verdict-big">' + ratio + ' razy szybciej. ' + Math.round(sum(RIGHT)) + ' sekundy zamiast ' + Math.round(sum(LEFT)) + '.</div>' +
        '<p>Jeden krok zamiast pięciu. Bez Face ID i bez szukania w menu. Kontroler dostaje to samo, co z legitymacji.</p>' +
      '</div>' +

      '<section class="ap-ctrl-wrap">' +
        '<h2 class="ap-h2">Co widzi kontroler</h2>' +
        '<div class="ap-ctrl ap-ctrl-today">' +
          '<div class="ap-ctrl-tag is-bad">Dziś</div>' +
          '<div class="ap-ctrl-name">' + esc(p.imie + ' ' + p.nazwisko) + '</div>' +
          '<div class="ap-panel ap-panel-in">' + ctrlRows + '</div>' +
          '<p class="ap-ctrl-cap">Cały dowód z PESEL-em i adresem, a kontrola potrzebuje jednej informacji.</p>' +
        '</div>' +
        '<div class="ap-ctrl ap-ctrl-preview">' +
          '<div class="ap-ctrl-tag is-ok">Z podglądem</div>' +
          '<div class="ap-ctrl-ok">' + esc(doc.status) + (doc.statusOk ? ' ✓' : '') + '</div>' +
          '<div class="ap-ctrl-claim">' + esc(doc.claim) + '</div>' +
          '<p class="ap-ctrl-cap">Kontroler widzi status i uprawnienie. Nic więcej.</p>' +
        '</div>' +
      '</section>' +
      tabbar('wiecej') +
    '</div>';
  }

  /* ---------- Rejestracja ekranów ---------- */

  MO.router.register('home', {
    layer: 'app',
    statusBar: 'dark',
    render: function () { return homeHtml(); },
    mount: function (root) { return bindNav(root); }
  });

  MO.router.register('docs', {
    layer: 'app',
    statusBar: 'dark',
    render: function () { return docsHtml(); },
    mount: function (root) { return bindNav(root); }
  });

  MO.router.register('doc-full', {
    layer: 'app',
    statusBar: 'dark',
    render: function () { return fullShell(); },
    mount: function (root, params) {
      var doc = resolveDoc(params && params.doc);
      var hidden = false;
      var alive = true;
      var left = AUTO_HIDE_S;
      var iv = 0;

      function paintTimer() {
        var bar = root.querySelector('[data-timer-fill]');
        var txt = root.querySelector('[data-timer-txt]');
        if (bar) bar.style.width = (left / AUTO_HIDE_S * 100).toFixed(2) + '%';
        if (txt) txt.textContent = 'Dane znikną za ' + left + ' s';
      }
      function stopTimer() { if (iv) { clearInterval(iv); iv = 0; } }
      function startTimer() {
        stopTimer();
        left = AUTO_HIDE_S;
        paintTimer();
        iv = setInterval(function () {
          if (!alive) return stopTimer();
          left -= 1;
          if (left <= 0) {
            stopTimer();
            hidden = true;
            paintFull(root, doc, true);
            MO.ui.toast('Ukryto dane', { kind: 'info' });
            return;
          }
          paintTimer();
        }, 1000);
      }
      function show(h) {
        hidden = h;
        paintFull(root, doc, hidden);
        if (hidden) stopTimer(); else startTimer();
      }

      var unbind = bindNav(root, {
        eye: function () { show(!hidden); }
      });

      if (MO.state.get().unlocked) {
        show(false);
      } else {
        MO.ui.faceId({ label: 'Face ID' }).then(function () {
          if (alive) show(false);
        });
      }
      return function () { alive = false; stopTimer(); unbind(); };
    }
  });

  MO.router.register('compare', {
    layer: 'app',
    statusBar: 'dark',
    render: function () { return compareHtml(); },
    mount: function (root) {
      var unbind = bindNav(root, { race: function (btn) { start(btn); } });
      var total = sum(LEFT);
      var rightTotal = sum(RIGHT);
      var leftEl = root.querySelector('[data-lane="left"]');
      var rightEl = root.querySelector('[data-lane="right"]');
      var leftSteps = leftEl ? leftEl.querySelectorAll('.ap-step') : [];
      var rightSteps = rightEl ? rightEl.querySelectorAll('.ap-step') : [];
      var leftClock = leftEl ? leftEl.querySelector('[data-clock]') : null;
      var rightClock = rightEl ? rightEl.querySelector('[data-clock]') : null;
      var leftFill = leftEl ? leftEl.querySelector('[data-fill]') : null;
      var rightFill = rightEl ? rightEl.querySelector('[data-fill]') : null;
      var verdict = root.querySelector('[data-verdict]');
      var raceBtn = root.querySelector('[data-race-btn]');
      var raceLabel = root.querySelector('[data-race-label]');
      var t0 = 0;
      var raf = 0;
      var alive = true;

      function setState(el, state) {
        if (el.getAttribute('data-state') === state) return;
        el.setAttribute('data-state', state);
        el.classList.toggle('is-active', state === 'active');
        el.classList.toggle('is-done', state === 'done');
        var dot = el.querySelector('.ap-step-dot');
        if (dot) dot.innerHTML = state === 'done' ? icon('check', 14) : '';
      }

      function lane(list, steps, clock, fill, total2, sim) {
        var cum = 0;
        for (var i = 0; i < list.length; i++) {
          var from = cum;
          cum += list[i].s;
          var st = sim >= cum ? 'done' : (sim >= from ? 'active' : 'todo');
          if (steps[i]) setState(steps[i], st);
        }
        var shown = Math.min(sim, total2);
        if (clock) clock.textContent = fmtSec(shown);
        if (fill) fill.style.width = (shown / total2 * 100).toFixed(2) + '%';
      }

      function render(sim) {
        lane(LEFT, leftSteps, leftClock, leftFill, total, sim);
        lane(RIGHT, rightSteps, rightClock, rightFill, rightTotal, sim);
      }

      function reset() {
        render(0);
        if (verdict) verdict.classList.remove('on');
      }

      function finish() {
        render(total);
        if (verdict) verdict.classList.add('on');
        if (raceBtn) {
          raceBtn.disabled = false;
          if (raceLabel) raceLabel.textContent = 'Uruchom ponownie';
        }
      }

      function frame(now) {
        if (!alive) return;
        var sim = (now - t0) / 1000 * SPEED;
        if (sim >= total) {
          finish();
          raf = 0;
          return;
        }
        render(sim);
        raf = requestAnimationFrame(frame);
      }

      function start(btn) {
        if (raf) cancelAnimationFrame(raf);
        reset();
        if (btn) {
          btn.disabled = true;
          if (raceLabel) raceLabel.textContent = 'Porównanie trwa…';
        }
        t0 = performance.now();
        raf = requestAnimationFrame(frame);
      }

      reset();
      return function () {
        alive = false;
        if (raf) cancelAnimationFrame(raf);
        unbind();
      };
    }
  });

  /* Zmiana persony (np. przełącznik w panelu reżysera): przerysuj bieżący ekran. */
  try {
    MO.state.on('change', function (s, patch) {
      if (!patch || patch.persona === undefined) return;
      var cur = MO.router.current();
      if (MY_SCREENS.indexOf(cur.name) !== -1) MO.router.rerender();
    });
  } catch (e) { /* ignore */ }
})();
