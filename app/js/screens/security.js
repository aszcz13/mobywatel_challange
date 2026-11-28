/* Zabezpieczenia (E4), Historia okazań (E6), Architektura, W przyszłości
   oraz pływający przycisk „Architektura” w trybie „Pokaż, jak to działa”.
   Nagłówki: .hdr (BASE 11.1). Przyciski: .btn (BASE 11.3). Karty: .card. Pigułki: .pill. */
(function () {
  'use strict';
  window.MO = window.MO || {};

  var esc = function (s) { return MO.ui.esc(s); };
  var icon = function (n, s) { return MO.ui.icon(n, s); };

  // Jednorazowa flaga animacji po wyłączeniu podglądu (zerowana przy renderze).
  var justLost = false;

  /* ---------- Wspólne ---------- */

  function backBtn() {
    return '<button type="button" class="hdr-back" data-back aria-label="Wstecz">' + icon('back', 24) + '</button>';
  }

  // Nagłówek ekranu wewnętrznego (BASE .hdr).
  function header(eyebrow, title, lead) {
    return '<header class="hdr">' + backBtn() +
      (eyebrow ? '<p class="hdr-eyebrow">' + esc(eyebrow) + '</p>' : '') +
      '<h1 class="hdr-title" tabindex="-1">' + esc(title) + '</h1>' +
      (lead ? '<p class="hdr-lead">' + esc(lead) + '</p>' : '') +
    '</header>';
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
    var on = function (el, ev, fn) {
      if (!el) return;
      el.addEventListener(ev, fn);
      listeners.push([el, ev, fn]);
    };
    var sub = function (evt, fn) {
      var off = MO.state.on(evt, fn);
      listeners.push([null, off]);
    };
    var extra = setup(on, sub);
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

  function plural(n) {
    if (n === 1) return 'sprawdzenie';
    var last = n % 10, last2 = n % 100;
    if (last >= 2 && last <= 4 && (last2 < 12 || last2 > 14)) return 'sprawdzenia';
    return 'sprawdzeń';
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
      '<p class="sc-sheet-p">Nikt nie zobaczy dokumentów, dopóki nie odblokujesz telefonu. Nic nie zostaje usunięte.</p>' +
      '<ul class="sc-sheet-list">' +
        '<li>' + icon('check', 18) + '<span>Ekran blokady pokaże tylko informację, że dokumenty są ukryte.</span></li>' +
        '<li>' + icon('check', 18) + '<span>Po odblokowaniu telefonu podgląd przywrócisz jednym przyciskiem.</span></li>' +
      '</ul>' +
      '<div class="sc-sheet-actions">' +
        '<button type="button" class="btn btn-primary btn-block" data-confirm>Wyłącz podgląd</button>' +
        '<button type="button" class="btn btn-secondary btn-block" data-cancel>Anuluj</button>' +
      '</div>';
    var sh = MO.ui.sheet(html, { title: 'Wyłączyć podgląd na ekranie blokady?' });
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
              ? 'Wyłączony zdalnie albo ręcznie. Ekran blokady pokazuje tylko informację, że dokumenty są ukryte.'
              : 'Telefon przez 24 godziny nie był odblokowany, więc dokumenty zniknęły z ekranu blokady.') + '</p>' +
            '<button type="button" class="btn btn-primary btn-block" data-restore>' + icon('unlock', 20) + 'Przywróć podgląd</button>' +
            '<p class="sc-hint">Żeby przywrócić podgląd, odblokuj telefon.</p>' +
          '</div>' +
        '</section>';
    }

    // Akcja nadrzędna: karta „zgubiony telefon” jest pierwsza i wyróżniona.
    var lostCard = off
      ? '<section class="sc-card sc-lost sc-lost-done" aria-labelledby="scLostT">' +
          '<div class="sc-row">' +
            '<span class="sc-ico sc-ico-ok">' + icon('check', 22) + '</span>' +
            '<div class="sc-row-body">' +
              '<h2 class="sc-h" id="scLostT">Podgląd jest wyłączony</h2>' +
              '<p class="sc-p">Ekran blokady nie pokazuje dokumentów. Wróć do podglądu, gdy odblokujesz telefon.</p>' +
            '</div>' +
          '</div>' +
        '</section>'
      : '<section class="sc-card sc-lost" aria-labelledby="scLostT">' +
          '<div class="sc-row">' +
            '<span class="sc-ico sc-ico-red">' + icon('phoneOff', 24) + '</span>' +
            '<div class="sc-row-body">' +
              '<h2 class="sc-h" id="scLostT">Zgubiony lub skradziony telefon</h2>' +
              '<p class="sc-p">Wyłącza podgląd na ekranie blokady. Nikt nie zobaczy dokumentów, dopóki nie odblokujesz telefonu.</p>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-block sc-lost-btn" data-lost>' + icon('phoneOff', 20) + 'Wyłącz podgląd teraz</button>' +
          '<p class="sc-hint">Możesz to zrobić też w mObywatelu na innym telefonie albo na gov.pl.</p>' +
        '</section>';

    // Wiersz informacyjny (nie przełącznik): automatyczne wygaszanie jest stałe.
    var autoRow =
      '<section class="sc-card sc-auto" aria-label="Automatyczne wygaszanie podglądu">' +
        '<div class="sc-row">' +
          '<span class="sc-ico sc-ico-blue">' + icon('lock', 22) + '</span>' +
          '<div class="sc-row-body">' +
            '<h2 class="sc-h">Automatyczne wygaszanie po 24 h: zawsze włączone</h2>' +
            '<p class="sc-p">Jeśli telefon przez dobę nikt nie odblokuje, dokumenty same znikają z ekranu blokady.</p>' +
          '</div>' +
        '</div>' +
      '</section>';

    var html =
      header('Ustawienia bezpieczeństwa', 'Zabezpieczenia',
        'Podgląd na ekranie blokady da się wyłączyć jednym ruchem, także z innego telefonu.') +
      '<div class="sc-stack">' +
        alert +
        lostCard +
        autoRow +

        // Przyszłość
        '<section class="sc-card sc-card-future" aria-label="W przyszłości">' +
          '<div class="sc-row">' +
            '<span class="sc-ico sc-ico-grey">' + icon('watch', 22) + '</span>' +
            '<div class="sc-row-body">' +
              '<span class="pill pill--warn sc-soon">W przyszłości</span>' +
              '<h2 class="sc-h">Tylko gdy telefon jest przy Tobie</h2>' +
              '<p class="sc-p">Podgląd działałby tylko przy zegarku na nadgarstku albo w znanej sieci Wi-Fi.</p>' +
            '</div>' +
          '</div>' +
        '</section>' +

        // Nawigacja
        '<nav class="sc-links" aria-label="Więcej o zabezpieczeniach">' +
          '<button type="button" class="sc-link-row card-press" data-go="history">' +
            '<span class="sc-ico sc-ico-soft">' + icon('history', 20) + '</span>' +
            '<span class="sc-link-txt"><b>Historia okazań</b><small>Kto i kiedy sprawdzał Twój dokument</small></span>' +
            '<span class="sc-chev">' + icon('chev', 18) + '</span>' +
          '</button>' +
          '<button type="button" class="sc-link-row card-press" data-go="future">' +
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
        '<p>Jeszcze nikt nie sprawdzał Twojego dokumentu. Każde sprawdzenie pojawi się tutaj.</p></div>';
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
            '<article class="card sc-tl-card">' +
              '<h3 class="sc-tl-who">' + esc(e.who) + '</h3>' +
              '<p class="sc-tl-saw">Zobaczył tylko: <b>status</b></p>' +
              '<div class="sc-chips">' +
                '<span class="pill sc-chip-method">' + icon(m.ico, 14) + esc(m.label) + '</span>' +
                (d ? '<span class="pill pill--neutral">' + esc(d.short || d.name) + '</span>' : '') +
              '</div>' +
            '</article>' +
          '</li>';
      });
      body = items + '</ol>';
    }

    var n = list.length;
    var summary = '<section class="card sc-summary" aria-label="Podsumowanie">' +
      '<div class="sc-summary-row">' +
        '<span class="sc-summary-num">' + n + '</span>' +
        '<p class="sc-summary-txt"><b>' + plural(n) + '</b> zapisanych w historii</p>' +
      '</div>' +
      '<p class="sc-summary-foot">Za każdym razem tylko status, nigdy PESEL ani adres.</p>' +
    '</section>';

    var legend = list.length
      ? '<div class="sc-legend" aria-hidden="true">' +
          '<span class="sc-legend-i sc-m-qr"><i></i>Kod QR</span>' +
          '<span class="sc-legend-i sc-m-pod"><i></i>Podgląd na ekranie blokady</span>' +
        '</div>'
      : '';

    var html =
      header('Historia okazań', 'Kto sprawdzał Twój dokument', 'Każde sprawdzenie zapisuje się tutaj automatycznie.') +
      summary +
      '<div class="sc-unknown">' +
        '<button type="button" class="btn btn-link" data-unknown>Rozpoznajesz to sprawdzenie? Zgłoś nieznane</button>' +
      '</div>' +
      legend +
      '<div class="sc-timeline">' + body + '</div>';

    return wrap(html, 'sc-history');
  }

  function openReportSheet(onReport) {
    var html =
      '<p class="sc-sheet-p">Jeśli nie wiesz, kto sprawdzał Twój dokument, zgłoś to. Zgłoszenie trafi do „Bezpiecznie w sieci”, a zespół pomoże sprawdzić sprawę.</p>' +
      '<div class="sc-sheet-actions">' +
        '<button type="button" class="btn btn-primary btn-block" data-report>' + icon('shield', 20) + 'Zgłoś przez „Bezpiecznie w sieci”</button>' +
        '<button type="button" class="btn btn-secondary btn-block" data-cancel>Anuluj</button>' +
      '</div>';
    var sh = MO.ui.sheet(html, { title: 'Zgłosić nieznane sprawdzenie?' });
    var r = sh.body.querySelector('[data-report]');
    var c = sh.body.querySelector('[data-cancel]');
    if (r) r.addEventListener('click', function () { sh.close(); if (onReport) onReport(); });
    if (c) c.addEventListener('click', function () { sh.close(); });
  }

  /* ---------- Architektura: jeden schemat ---------- */

  // Grot strzałki (trójkąt) o czubku w (x, H).
  function tri(x, H) {
    return '<path class="sc-head" d="M' + (x - 6) + ' ' + (H - 11) + ' L' + x + ' ' + H + ' L' + (x + 6) + ' ' + (H - 11) + ' Z"/>';
  }

  // Łącznik pionowy z animowanymi kropkami (SMIL) i etykietą.
  function vlink(label, h, tone) {
    var H = h || 46;
    var t = tone || 'main';
    var p = 'M175 0 V' + (H - 11);
    return '<div class="sc-link sc-tone-' + t + '" aria-hidden="true">' +
      '<svg viewBox="0 0 350 ' + H + '" focusable="false">' +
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
    return '<div class="sc-link sc-link-split sc-tone-main" aria-hidden="true">' +
      '<svg viewBox="0 0 350 ' + H + '" focusable="false">' +
        '<path class="sc-track" d="' + pl + '"/><path class="sc-track" d="' + pr + '"/>' +
        '<path class="sc-flow" d="' + pl + '"/><path class="sc-flow" d="' + pr + '"/>' +
        tri(84.5, H) + tri(265.5, H) +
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
    return '<div class="sc-link sc-link-split sc-tone-main" aria-hidden="true">' +
      '<svg viewBox="0 0 350 ' + H + '" focusable="false">' +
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

  // Dekoracja (nie sterowanie): pointer-events none, ukryta przed czytnikiem; podpis mówi, że to przykład.
  function levelStrip(active) {
    var names = ['Ukryty', 'Sam status', 'Status i imię', 'Status i dane'];
    return '<div class="sc-levels" aria-hidden="true">' +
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
      vlink('podpisane atrybuty · SD-JWT', 56, 'main') +
      archNode({
        kind: 'phone', icon: 'phone', step: 'Krok 2 · Twój telefon',
        title: 'Klucz zostaje w telefonie',
        text: 'Podpis sprawdza się w telefonie, a Ty wybierasz, co widać bez odblokowania.',
        extra: '<p class="sc-node-cap">Przykładowy wybór dla legitymacji</p>' + levelStrip(1),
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
      return miniNode(n) + (i < lane.length - 1 ? vlink('', 28, 'teal') : '');
    }).join('');

    var html =
      header('Architektura rozwiązania', 'Od urzędu do kontrolera', 'Dokument dostaje podpis urzędu. Kontroler dostaje tylko to, co potrzebne.') +
      '<div class="sc-arch-badges">' +
        '<span class="pill sc-badge-pl"><span class="sc-flag" aria-hidden="true"></span>Polskie modele, polska chmura</span>' +
      '</div>' +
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
    return '<article class="card sc-future-card sc-tone-' + tone + '">' +
      '<span class="sc-ico sc-ico-' + tone + '">' + icon(ico, 22) + '</span>' +
      '<div class="sc-row-body">' +
        '<span class="pill pill--warn sc-soon">W przyszłości</span>' +
        '<h2 class="sc-h">' + esc(title) + '</h2>' +
        '<p class="sc-p">' + esc(text) + '</p>' +
      '</div>' +
    '</article>';
  }

  function renderFuture() {
    var html =
      header('Plan na kolejne wersje', 'W przyszłości', 'To nie działa jeszcze w prototypie. Pokazujemy, dokąd zmierzamy.') +
      '<div class="sc-stack">' +
        futureCard('watch', 'Podgląd tylko przy zegarku',
          'Dokumenty pojawią się na ekranie blokady tylko wtedy, gdy zegarek jest na Twoim nadgarstku albo telefon jest w znanej sieci.', 'blue') +
        futureCard('bell', 'Urząd nie dzwoni. Prosi w aplikacji',
          'Jeśli urząd czegoś potrzebuje, wysyła prośbę w mObywatelu. Sam decydujesz, czy ją przyjąć.', 'teal') +
        futureCard('phone', 'mObywatel przez zwykły telefon',
          'Dla seniorów bez smartfona: asystent głosowy przez zwykły telefon, który prowadzi krok po kroku.', 'red') +
        '<div class="sc-cta">' +
          '<button type="button" class="btn btn-secondary btn-block" data-go-lock>Zobacz, jak to działa dziś</button>' +
        '</div>' +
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
            MO.ui.toast('Zgłoszenie przyjęte. Zespół „Bezpiecznie w sieci” je sprawdzi.', { kind: 'ok', ms: 3600 });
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
      return mountWith(root, function (on) {
        bindCommon(root, on);
        on(root.querySelector('[data-go-lock]'), 'click', function () { goTo('lock'); });
      });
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
    b.innerHTML = icon('hologram', 18) + '<span>Architektura</span>';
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
