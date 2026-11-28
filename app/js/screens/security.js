/* Agent D — E4 Zabezpieczenia, E6 Historia okazań, ekran Architektura, „W przyszłości”
   oraz pływający przycisk „Architektura” w trybie „Pokaż, jak to działa”. */
(function () {
  'use strict';
  window.MO = window.MO || {};

  var esc = function (s) { return MO.ui.esc(s); };
  var icon = function (n, s) { return MO.ui.icon(n, s); };

  // Jednorazowe flagi animacji (zerowane przy renderze).
  var justLost = false;

  /* ---------- Wspólne ---------- */

  function backBtn() {
    return '<button type="button" class="sc-back" data-back aria-label="Wróć">' + icon('back', 22) + '</button>';
  }

  function wrap(inner, cls) {
    return '<div class="sc-page ' + (cls || '') + '">' + inner + '</div>';
  }

  // Wstecz: jeśli historia jest pusta (np. start z ?ekran=), idziemy na ekran główny.
  function goBack() {
    var name = MO.router.current().name;
    MO.router.back();
    if (MO.router.current().name === name) {
      MO.router.go(MO.router.has('home') ? 'home' : 'lock', {}, { transition: 'pop' });
    }
  }

  function goTo(name, transition) {
    if (MO.router.has(name)) MO.router.go(name, {}, { transition: transition || 'push' });
  }

  // Montaż ekranu: zdarzenia DOM i subskrypcje są zbierane i zdejmowane przy wyjściu z ekranu.
  function mountWith(root, setup) {
    var listeners = [];
    var extra = null;
    var on = function (el, ev, fn) {
      if (!el) return;
      el.addEventListener(ev, fn);
      listeners.push([el, ev, fn]);
    };
    var sub = function (evt, fn) {
      var off = MO.state.on(evt, fn);
      listeners.push([null, off]);
    };
    extra = setup(on, sub);
    return function () {
      listeners.forEach(function (l) {
        if (l[0]) l[0].removeEventListener(l[1], l[2]);
        else if (typeof l[1] === 'function') l[1]();
      });
      if (typeof extra === 'function') extra();
    };
  }

  function bindCommon(root, on) {
    on(root.querySelector('[data-back]'), 'click', function () { goBack(); });
    root.querySelectorAll('[data-go]').forEach(function (b) {
      on(b, 'click', function () { goTo(b.getAttribute('data-go')); });
    });
  }

  function pvKey(s) {
    return (s.previewEnabled === false ? 'off' : 'on') + '|' + (s.previewExpired ? 'exp' : 'ok');
  }

  /* ---------- Akcje wspólne (ekran + panel reżysera) ---------- */

  function setLost() {
    justLost = true;
    MO.state.set({ previewEnabled: false });
    MO.ui.toast('Podgląd wyłączony. Ekran blokady pokazuje już tylko ukryte dokumenty.', { kind: 'ok', ms: 3600 });
  }

  function setRestored() {
    justLost = false;
    MO.state.set({ previewEnabled: true, previewExpired: false });
    MO.ui.toast('Podgląd przywrócony. Dokumenty znów są na ekranie blokady.', { kind: 'ok', ms: 3200 });
  }

  function setExpired() {
    MO.state.set({ previewExpired: true });
    MO.ui.toast('Minęło 24 godziny bez odblokowania. Podgląd wygasł.', { kind: 'info', ms: 3200 });
  }

  /* ---------- E4: Zabezpieczenia ---------- */

  function openLostSheet(onDone) {
    var html =
      '<p class="sc-sheet-p">Dokumenty przestaną być widoczne na ekranie blokady. Nic nie zostaje usunięte.</p>' +
      '<ul class="sc-sheet-list">' +
        '<li>' + icon('check', 18) + '<span>Ekran blokady pokaże tylko informację, że dokumenty są ukryte.</span></li>' +
        '<li>' + icon('check', 18) + '<span>Po odblokowaniu telefonu podgląd przywrócisz jednym przyciskiem.</span></li>' +
      '</ul>' +
      '<div class="sc-sheet-actions">' +
        '<button type="button" class="sc-btn sc-btn-red sc-btn-block" data-confirm>Wyłącz podgląd</button>' +
        '<button type="button" class="sc-btn sc-btn-ghost sc-btn-block" data-cancel>Anuluj</button>' +
      '</div>';
    var sh = MO.ui.sheet(html, { title: 'Wyłączyć podgląd?' });
    var c = sh.body.querySelector('[data-confirm]');
    var x = sh.body.querySelector('[data-cancel]');
    if (c) c.addEventListener('click', function () { sh.close(); if (onDone) onDone(); });
    if (x) x.addEventListener('click', function () { sh.close(); });
  }

  function restorePreview() {
    MO.ui.faceId({ label: 'Face ID' }).then(function () { setRestored(); });
  }

  function renderSecurity() {
    var s = MO.state.get();
    var off = s.previewEnabled === false;
    var expired = !!s.previewExpired;
    var anim = justLost;
    justLost = false;

    var alert = '';
    if (off || expired) {
      alert =
        '<section class="sc-alert' + (anim ? ' sc-alert-anim' : '') + '" role="status">' +
          '<span class="sc-alert-ico">' + icon(off ? 'phoneOff' : 'clock', 22) + '</span>' +
          '<div class="sc-alert-body">' +
            '<h2 class="sc-alert-title">' + (off ? 'Podgląd jest wyłączony' : 'Podgląd wygasł') + '</h2>' +
            '<p class="sc-p">' + esc(off
              ? 'Ekran blokady pokazuje teraz tylko informację, że dokumenty są ukryte.'
              : 'Telefon przez 24 godziny nie był odblokowany, więc dokumenty zniknęły z ekranu blokady.') + '</p>' +
            '<button type="button" class="sc-btn sc-btn-primary sc-btn-block" data-restore>' + icon('unlock', 20) + 'Przywróć podgląd</button>' +
            '<p class="sc-hint">Żeby przywrócić podgląd, odblokuj telefon.</p>' +
          '</div>' +
        '</section>';
    }

    var lostAction = off
      ? '<p class="sc-hint sc-hint-off">' + icon('check', 16) + 'Podgląd jest już wyłączony.</p>'
      : '<button type="button" class="sc-btn sc-btn-red sc-btn-block" data-lost>' + icon('phoneOff', 20) + 'Zgubiony telefon: wyłącz podgląd</button>' +
        '<p class="sc-hint">Możesz to zrobić też z mObywatela na innym telefonie albo na gov.pl.</p>';

    var html =
      '<header class="sc-top">' + backBtn() + '</header>' +
      '<div class="sc-hero">' +
        '<span class="sc-eyebrow">Ustawienia bezpieczeństwa</span>' +
        '<h1 class="sc-h1">Zabezpieczenia</h1>' +
        '<p class="sc-lead">Podgląd na ekranie blokady da się wyłączyć jednym ruchem, także z innego telefonu.</p>' +
      '</div>' +
      alert +
      '<div class="sc-stack">' +

        // 1. Auto-wygaśnięcie (zawsze włączone)
        '<section class="sc-card">' +
          '<div class="sc-row">' +
            '<span class="sc-ico sc-ico-blue">' + icon('clock', 22) + '</span>' +
            '<div class="sc-row-body">' +
              '<h2 class="sc-h">Podgląd znika po 24 h bez odblokowania</h2>' +
              '<p class="sc-p">Jeśli telefon przez dobę nikt nie odblokuje, dokumenty same znikają z ekranu blokady.</p>' +
            '</div>' +
          '</div>' +
          '<div class="sc-fixed">' +
            '<span class="sc-switch on" role="switch" aria-checked="true" aria-disabled="true" aria-label="Podgląd znika po 24 godzinach, zawsze włączone"><i></i></span>' +
            '<span class="sc-fixed-txt">' + icon('lock', 18) + 'Zawsze włączone</span>' +
          '</div>' +
        '</section>' +

        // 2. Zgubiony telefon
        '<section class="sc-card sc-card-danger">' +
          '<div class="sc-row">' +
            '<span class="sc-ico sc-ico-red">' + icon('phoneOff', 22) + '</span>' +
            '<div class="sc-row-body">' +
              '<h2 class="sc-h">Zgubiony lub skradziony telefon</h2>' +
              '<p class="sc-p">Wyłącza podgląd na ekranie blokady. Nikt nie zobaczy dokumentów, dopóki nie odblokujesz telefonu.</p>' +
            '</div>' +
          '</div>' +
          lostAction +
        '</section>' +

        // 3. Tylko przy telefonie (przyszłość)
        '<section class="sc-card sc-card-future">' +
          '<div class="sc-row">' +
            '<span class="sc-ico sc-ico-grey">' + icon('watch', 22) + '</span>' +
            '<div class="sc-row-body">' +
              '<div class="sc-h-line">' +
                '<h2 class="sc-h">Tylko gdy telefon jest przy Tobie</h2>' +
                '<span class="sc-soon">W przyszłości</span>' +
              '</div>' +
              '<p class="sc-p">Podgląd działałby tylko przy zegarku na nadgarstku albo w znanej sieci Wi-Fi.</p>' +
            '</div>' +
          '</div>' +
          '<div class="sc-fixed">' +
            '<span class="sc-switch" role="switch" aria-checked="false" aria-disabled="true" aria-label="Tylko gdy telefon jest przy Tobie, w przyszłości"><i></i></span>' +
            '<span class="sc-fixed-txt sc-muted">Jeszcze niedostępne</span>' +
          '</div>' +
        '</section>' +

        // Nawigacja
        '<nav class="sc-links" aria-label="Więcej o zabezpieczeniach">' +
          '<button type="button" class="sc-link-row" data-go="history">' +
            '<span class="sc-ico sc-ico-soft">' + icon('history', 20) + '</span>' +
            '<span class="sc-link-txt"><b>Historia okazań</b><small>Kto i kiedy sprawdzał Twój dokument</small></span>' +
            '<span class="sc-chev">' + icon('chev', 18) + '</span>' +
          '</button>' +
          '<button type="button" class="sc-link-row" data-go="future">' +
            '<span class="sc-ico sc-ico-soft">' + icon('sparkle', 20) + '</span>' +
            '<span class="sc-link-txt"><b>Co będzie dalej</b><small>Plany na kolejne wersje</small></span>' +
            '<span class="sc-chev">' + icon('chev', 18) + '</span>' +
          '</button>' +
        '</nav>' +

        '<div class="sc-legal">' + MO.ui.legalCard('mobywatel') + '</div>' +
        '<div class="sc-tech-wrap">' + MO.ui.techTag(['enclave', 'sdjwt']) + '</div>' +
      '</div>';

    return wrap(html, 'sc-security');
  }

  /* ---------- E6: Historia okazań ---------- */

  function dayLabel(ts) {
    var d = new Date(ts);
    try { return d.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' }); }
    catch (e) { return String(ts).slice(0, 10); }
  }

  function methodInfo(how) {
    if (how === 'qr') return { label: 'Kod QR', ico: 'qr', cls: 'sc-m-qr' };
    return { label: 'Podgląd na ekranie blokady', ico: 'eye', cls: 'sc-m-pod' };
  }

  function renderHistory() {
    var list = (MO.state.get().history || []).slice().sort(function (a, b) {
      return a.ts < b.ts ? 1 : a.ts > b.ts ? -1 : 0;
    });

    var body = '';
    if (!list.length) {
      body = '<div class="sc-empty">' + icon('history', 36) +
        '<p>Jeszcze nikt nie sprawdzał Twojego dokumentu.</p></div>';
    } else {
      var lastDay = null;
      var items = '';
      list.forEach(function (e, i) {
        var day = dayLabel(e.ts);
        if (day !== lastDay) {
          if (lastDay !== null) items += '</ol>';
          items += '<h2 class="sc-day">' + esc(day) + '</h2><ol class="sc-tl">';
          lastDay = day;
        }
        var d = MO.state.doc(e.doc);
        var m = methodInfo(e.how);
        var time = MO.ui.fmtTime(new Date(e.ts), false);
        items +=
          '<li class="sc-tl-item ' + m.cls + '" style="--d:' + (i * 70) + 'ms">' +
            '<time class="sc-tl-time" datetime="' + esc(e.ts) + '">' + esc(time) + '</time>' +
            '<span class="sc-tl-rail" aria-hidden="true"><i></i></span>' +
            '<article class="sc-tl-card">' +
              '<h3 class="sc-tl-who">' + esc(e.who) + '</h3>' +
              '<p class="sc-tl-saw">Zobaczył tylko: <b>status</b></p>' +
              '<div class="sc-chips">' +
                '<span class="sc-chip sc-chip-method">' + icon(m.ico, 14) + esc(m.label) + '</span>' +
                (d ? '<span class="sc-chip">' + esc(d.short || d.name) + '</span>' : '') +
              '</div>' +
            '</article>' +
          '</li>';
      });
      body = items + '</ol>';
    }

    var n = list.length;
    var summary = '<div class="sc-summary">' +
      '<span class="sc-summary-num">' + n + '</span>' +
      '<span class="sc-summary-txt">' + (n === 1 ? 'sprawdzenie' : (n >= 2 && n <= 4) ? 'sprawdzenia' : 'sprawdzeń') +
        ' · zawsze tylko status, bez PESEL-u i adresu</span>' +
      '</div>';

    var html =
      '<header class="sc-top">' + backBtn() + '</header>' +
      '<div class="sc-hero">' +
        '<span class="sc-eyebrow">Historia okazań</span>' +
        '<h1 class="sc-h1">Kto sprawdzał Twój dokument</h1>' +
        '<p class="sc-lead">Każde sprawdzenie zapisuje się tutaj automatycznie.</p>' +
      '</div>' +
      summary +
      '<div class="sc-timeline">' + body + '</div>' +
      '<div class="sc-foot">' +
        '<button type="button" class="sc-btn sc-btn-ghost sc-btn-block" data-unknown>' + icon('alert', 20) + 'Nie rozpoznaję tego</button>' +
      '</div>';

    return wrap(html, 'sc-history');
  }

  function openReportSheet(onReport) {
    var html =
      '<p class="sc-sheet-p">Jeśli nie wiesz, kto sprawdzał Twój dokument, zgłoś to. Zgłoszenie trafi do „Bezpiecznie w sieci”, a zespół pomoże sprawdzić sprawę.</p>' +
      '<div class="sc-sheet-actions">' +
        '<button type="button" class="sc-btn sc-btn-primary sc-btn-block" data-report>' + icon('shield', 20) + 'Zgłoś przez „Bezpiecznie w sieci”</button>' +
        '<button type="button" class="sc-btn sc-btn-ghost sc-btn-block" data-cancel>Anuluj</button>' +
      '</div>';
    var sh = MO.ui.sheet(html, { title: 'Nie rozpoznaję tego' });
    var r = sh.body.querySelector('[data-report]');
    var c = sh.body.querySelector('[data-cancel]');
    if (r) r.addEventListener('click', function () { sh.close(); if (onReport) onReport(); });
    if (c) c.addEventListener('click', function () { sh.close(); });
  }

  /* ---------- Architektura: jeden schemat ---------- */

  // Wypełniony grot strzałki (trójkąt) o czubku w (x, H).
  function tri(x, H) {
    return '<path class="sc-head" d="M' + (x - 6) + ' ' + (H - 11) + ' L' + x + ' ' + H + ' L' + (x + 6) + ' ' + (H - 11) + ' Z"/>';
  }

  // Łącznik pionowy z animowanymi kropkami (SMIL, bez JS) i etykietą.
  function vlink(label, h, tone) {
    var H = h || 46;
    var t = tone || 'main';
    var p = 'M175 0 V' + (H - 11);
    return '<div class="sc-link sc-tone-' + t + '">' +
      '<svg viewBox="0 0 350 ' + H + '" aria-hidden="true" focusable="false">' +
        '<path class="sc-track" d="' + p + '"/>' +
        '<path class="sc-flow" d="' + p + '"/>' +
        tri(175, H) +
        '<circle class="sc-dot" r="3.6"><animateMotion dur="1.9s" repeatCount="indefinite" path="' + p + '"/></circle>' +
        '<circle class="sc-dot" r="3.6"><animateMotion dur="1.9s" begin="-0.95s" repeatCount="indefinite" path="' + p + '"/></circle>' +
      '</svg>' +
      (label ? '<span class="sc-link-label">' + esc(label) + '</span>' : '') +
    '</div>';
  }

  // Rozgałęzienie: jedno wejście u góry, dwa wyjścia (lewe x=84.5, prawe x=265.5).
  function splitLink(H) {
    var pl = 'M175 0 V20 H84.5 V' + (H - 11);
    var pr = 'M175 20 H265.5 V' + (H - 11);
    return '<div class="sc-link sc-link-split sc-tone-main">' +
      '<svg viewBox="0 0 350 ' + H + '" aria-hidden="true" focusable="false">' +
        '<path class="sc-track" d="' + pl + '"/><path class="sc-track" d="' + pr + '"/>' +
        '<path class="sc-flow" d="' + pl + '"/><path class="sc-flow" d="' + pr + '"/>' +
        tri(84.5, H) +
        tri(265.5, H) +
        '<circle class="sc-dot" r="3.6"><animateMotion dur="1.9s" repeatCount="indefinite" path="' + pl + '"/></circle>' +
        '<circle class="sc-dot" r="3.6"><animateMotion dur="1.9s" begin="-0.95s" repeatCount="indefinite" path="' + pl + '"/></circle>' +
        '<circle class="sc-dot" r="3.6"><animateMotion dur="1.9s" begin="-0.4s" repeatCount="indefinite" path="' + pr + '"/></circle>' +
        '<circle class="sc-dot" r="3.6"><animateMotion dur="1.9s" begin="-1.35s" repeatCount="indefinite" path="' + pr + '"/></circle>' +
      '</svg></div>';
  }

  // Zbieżność: dwa wejścia (x=84.5 i 265.5) schodzą do jednego punktu.
  function mergeLink(H) {
    var pl = 'M84.5 0 V20 H175 V' + (H - 11);
    var pr = 'M265.5 0 V20 H175 V' + (H - 11);
    return '<div class="sc-link sc-link-split sc-tone-main">' +
      '<svg viewBox="0 0 350 ' + H + '" aria-hidden="true" focusable="false">' +
        '<path class="sc-track" d="' + pl + '"/><path class="sc-track" d="' + pr + '"/>' +
        '<path class="sc-flow" d="' + pl + '"/><path class="sc-flow" d="' + pr + '"/>' +
        tri(175, H) +
        '<circle class="sc-dot" r="3.6"><animateMotion dur="1.9s" repeatCount="indefinite" path="' + pl + '"/></circle>' +
        '<circle class="sc-dot" r="3.6"><animateMotion dur="1.9s" begin="-0.6s" repeatCount="indefinite" path="' + pr + '"/></circle>' +
      '</svg></div>';
  }

  function archNode(o) {
    return '<article class="sc-node sc-node-' + o.kind + '">' +
      '<div class="sc-node-head">' +
        '<span class="sc-node-ico">' + icon(o.icon, 20) + '</span>' +
        '<div class="sc-node-titles">' +
          '<span class="sc-step">' + esc(o.step) + '</span>' +
          '<h2 class="sc-node-title">' + esc(o.title) + '</h2>' +
        '</div>' +
      '</div>' +
      '<p class="sc-node-p">' + esc(o.text) + '</p>' +
      (o.extra || '') +
      (o.tech ? MO.ui.techTag(o.tech) : '') +
    '</article>';
  }

  function levelStrip(active) {
    var names = ['Ukryty', 'Status', 'Imię', 'Dane'];
    return '<div class="sc-levels" role="img" aria-label="Poziomy podglądu: Ukryty, Status, Imię, Dane. Wybrany: ' + esc(names[active]) + '">' +
      names.map(function (n, i) {
        return '<span class="sc-lvl' + (i === active ? ' on' : '') + '">' + esc(n) + '</span>';
      }).join('') +
    '</div>';
  }

  function miniNode(o) {
    return '<article class="sc-mini">' +
      '<span class="sc-mini-ico">' + icon(o.icon, 18) + '</span>' +
      '<div class="sc-mini-body">' +
        '<h3 class="sc-mini-title">' + esc(o.title) + '</h3>' +
        '<p class="sc-mini-p">' + esc(o.text) + '</p>' +
        (o.tech ? MO.ui.techTag(o.tech) : '') +
      '</div>' +
    '</article>';
  }

  function renderArchitecture() {
    var main =
      archNode({
        kind: 'issuer', icon: 'office', step: 'Krok 1 · Urząd',
        title: 'Wydawca: ZUS lub MSWiA',
        text: 'Urząd wystawia dokument i podpisuje go swoim kluczem.',
        tech: ['sdjwt']
      }) +
      vlink('podpisane atrybuty · SD-JWT', 52, 'main') +
      archNode({
        kind: 'phone', icon: 'phone', step: 'Krok 2 · Twój telefon',
        title: 'Klucz zostaje w telefonie',
        text: 'Podpis sprawdza się w telefonie, a Ty wybierasz, co widać bez odblokowania.',
        extra: '<p class="sc-node-cap">Twój wybór dla legitymacji</p>' + levelStrip(1),
        tech: ['enclave']
      }) +
      splitLink(60) +
      '<div class="sc-pair">' +
        archNode({
          kind: 'lock', icon: 'lock', step: 'Krok 3a',
          title: 'Ekran blokady',
          text: 'Widżet pokazuje tylko status: ważny i uprawniony.',
          extra: '<span class="sc-badge-only">tylko status</span>',
          tech: ['widget']
        }) +
        archNode({
          kind: 'qr', icon: 'qr', step: 'Krok 3b · QR',
          title: 'Kod QR',
          text: 'Kontroler skanuje go swoją aplikacją, a sprawdzenie działa nawet bez sieci.',
          extra: '<span class="sc-badge-only">ISO/IEC 18013-5</span>',
          tech: ['iso']
        }) +
      '</div>' +
      mergeLink(60) +
      archNode({
        kind: 'ctrl', icon: 'shield', step: 'Krok 4 · Kontroler',
        title: 'Kontroler widzi tylko status',
        text: 'Wie, że dokument jest ważny, a PESEL, adresu i zdjęcia nie zobaczy.',
        tech: ['sdjwt']
      });

    var lane = [
      { icon: 'mic', title: 'Mowa seniora', text: 'Mówisz, czego chcesz, a mowa zamienia się w tekst po polsku.', tech: ['stt'] },
      { icon: 'sparkle', title: 'Bielik 11B', text: 'Rozumie prośbę i proponuje poziomy podglądu. Działa na polskiej chmurze.', tech: ['bielik'] },
      { icon: 'doc', title: 'ELI · polskie prawo', text: 'Szuka właściwego przepisu w Dzienniku Ustaw.', tech: ['eli'] },
      { icon: 'check', title: 'PLLuM', text: 'Sprawdza, czy odpowiedź wynika z przepisu, zanim ją usłyszysz.', tech: ['pllum'] },
      { icon: 'speaker', title: 'ElevenLabs', text: 'Odpowiada spokojnym, polskim głosem, także dla osób słabowidzących.', tech: ['eleven'] }
    ];
    var laneHtml = lane.map(function (n, i) {
      return miniNode(n) + (i < lane.length - 1 ? vlink('', 30, 'teal') : '');
    }).join('');

    var html =
      '<header class="sc-top">' + backBtn() + '</header>' +
      '<section class="sc-arch-hero">' +
        '<span class="sc-eyebrow">Architektura rozwiązania</span>' +
        '<h1 class="sc-h1">Od urzędu do kontrolera</h1>' +
        '<p class="sc-lead">Dokument dostaje podpis urzędu. Kontroler dostaje tylko to, co potrzebne.</p>' +
        '<span class="sc-badge-pl"><span class="sc-flag" aria-hidden="true"></span>Polskie modele, polska chmura</span>' +
      '</section>' +
      '<section class="sc-diagram" aria-label="Schemat przepływu danych">' +
        main +
      '</section>' +
      '<section class="sc-lane" aria-label="Druga ścieżka: rozmowa i prawo">' +
        '<div class="sc-lane-head">' +
          '<span class="sc-lane-ico">' + icon('sparkle', 18) + '</span>' +
          '<div><h2 class="sc-lane-title">Druga ścieżka: rozmowa i prawo</h2>' +
          '<p class="sc-lane-p">Polskie modele pomagają w ustawieniach i pilnują, by odpowiedź miała podstawę w przepisie.</p></div>' +
        '</div>' +
        '<div class="sc-lane-chain">' + laneHtml + '</div>' +
      '</section>' +
      '<div class="sc-legal">' + MO.ui.legalCard('eudi') + '</div>' +
      '<p class="sc-foot-note">Schemat uproszczony. Wszystkie dane w prototypie są fikcyjne.</p>';

    return wrap(html, 'sc-arch');
  }

  /* ---------- W przyszłości ---------- */

  function futureCard(ico, title, text, tone) {
    return '<article class="sc-future-card sc-tone-' + tone + '">' +
      '<span class="sc-ico sc-ico-' + tone + '">' + icon(ico, 22) + '</span>' +
      '<div class="sc-row-body">' +
        '<span class="sc-soon">W przyszłości</span>' +
        '<h2 class="sc-h">' + esc(title) + '</h2>' +
        '<p class="sc-p">' + esc(text) + '</p>' +
      '</div>' +
    '</article>';
  }

  function renderFuture() {
    var html =
      '<header class="sc-top">' + backBtn() + '</header>' +
      '<div class="sc-hero">' +
        '<span class="sc-eyebrow">Plan na kolejne wersje</span>' +
        '<h1 class="sc-h1">W przyszłości</h1>' +
        '<p class="sc-lead">To nie działa jeszcze w prototypie. Pokazujemy, dokąd zmierzamy.</p>' +
      '</div>' +
      '<div class="sc-stack">' +
        futureCard('watch', 'Podgląd tylko przy zegarku',
          'Dokumenty pojawią się na ekranie blokady tylko wtedy, gdy zegarek jest na Twoim nadgarstku albo telefon jest w znanej sieci.', 'blue') +
        futureCard('bell', 'Urząd nie dzwoni. Prosi w aplikacji',
          'Jeśli urząd czegoś potrzebuje, wysyła prośbę w mObywatelu. Sam decydujesz, czy ją przyjąć.', 'teal') +
        futureCard('phone', 'mObywatel przez zwykły telefon',
          'Dla seniorów bez smartfona: asystent głosowy przez zwykły telefon, który prowadzi krok po kroku.', 'red') +
      '</div>';
    return wrap(html, 'sc-future');
  }

  /* ---------- Rejestracja ekranów ---------- */

  MO.router.register('security', {
    layer: 'app',
    statusBar: 'dark',
    render: renderSecurity,
    mount: function (root) {
      root.dataset.pv = pvKey(MO.state.get());
      return mountWith(root, function (on, sub) {
        bindCommon(root, on);
        on(root.querySelector('[data-lost]'), 'click', function () { openLostSheet(setLost); });
        on(root.querySelector('[data-restore]'), 'click', restorePreview);
        // Zmiana podglądu (także z panelu reżysera) → przerysuj ekran.
        sub('change', function (s) {
          if (MO.router.current().name !== 'security') return;
          if (pvKey(s) !== root.dataset.pv) MO.router.rerender();
        });
      });
    }
  });

  MO.router.register('history', {
    layer: 'app',
    statusBar: 'dark',
    render: renderHistory,
    mount: function (root) {
      return mountWith(root, function (on) {
        bindCommon(root, on);
        on(root.querySelector('[data-unknown]'), 'click', function () {
          openReportSheet(function () {
            MO.ui.toast('Zgłoszenie przyjęte (symulacja). Zespół „Bezpiecznie w sieci” sprawdzi sprawę.', { kind: 'ok', ms: 3600 });
          });
        });
      });
    }
  });

  MO.router.register('architecture', {
    layer: 'app',
    statusBar: 'dark',
    render: renderArchitecture,
    mount: function (root) {
      return mountWith(root, function (on) { bindCommon(root, on); });
    }
  });

  MO.router.register('future', {
    layer: 'app',
    statusBar: 'dark',
    render: renderFuture,
    mount: function (root) {
      return mountWith(root, function (on) { bindCommon(root, on); });
    }
  });

  /* ---------- Pływający przycisk „Architektura” (tylko tryb „Pokaż, jak to działa”) ---------- */

  function ensureFab() {
    var ph = document.getElementById('phone');
    if (!ph || document.getElementById('scArchFab')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'scArchFab';
    b.className = 'sc-arch-fab';
    b.setAttribute('aria-label', 'Otwórz ekran Architektura');
    b.innerHTML = icon('hologram', 16) + '<span>Architektura</span>';
    b.addEventListener('click', function () {
      if (MO.router.has('architecture')) MO.router.go('architecture', {}, { transition: 'up' });
    });
    ph.appendChild(b);
    syncFab();
  }

  function syncFab() {
    var b = document.getElementById('scArchFab');
    if (!b) return;
    var s = MO.state.get();
    var name = MO.router.current().name;
    // Tylko ekrany aplikacji; na ekranie blokady, okazaniu i połączeniach pływak zasłaniałby treść.
    var withTabs = ['home', 'docs', 'doc-full', 'compare'].indexOf(name) !== -1;
    var plain = ['security', 'history', 'future', 'settings'].indexOf(name) !== -1;
    var show = !!s.tech && (withTabs || plain);
    b.classList.toggle('has-tabs', withTabs);
    b.classList.toggle('on', show);
    b.setAttribute('tabindex', show ? '0' : '-1');
    b.setAttribute('aria-hidden', show ? 'false' : 'true');
  }

  ensureFab();
  MO.state.on('change', syncFab);
  MO.state.on('reset', syncFab);
  MO.state.on('router:go', syncFab);

  /* ---------- Panel reżysera ---------- */

  MO.director.section('security', 'Zabezpieczenia', 50);
  MO.director.button('security', 'Zgubiony telefon', function () {
    if (MO.state.get().previewEnabled === false) {
      MO.ui.toast('Podgląd jest już wyłączony.', { kind: 'info' });
      return;
    }
    setLost();
  }, { kind: 'danger', hint: 'Wyłącza podgląd na ekranie blokady' });
  MO.director.button('security', 'Minęło 24 h bez odblokowania', setExpired, {
    kind: 'ghost', hint: 'Podgląd znika z ekranu blokady, jakby minęła doba'
  });
  MO.director.button('security', 'Przywróć podgląd', setRestored, {
    kind: 'primary', hint: 'Włącza podgląd z powrotem'
  });
})();
