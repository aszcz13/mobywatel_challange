/* Panel reżysera — tylko do pokazu, nie jest częścią aplikacji.
   Na desktopie: stała kolumna obok telefonu. Na telefonie: arkusz (potrójne dotknięcie zegara lub ?rezyser=1). */
(function () {
  'use strict';
  window.MO = window.MO || {};

  var sections = {};   // id -> {el, list, order}
  var syncs = [];      // funkcje odświeżające kontrolki ze stanu
  var inner = null;    // węzeł z zawartością panelu (przenoszony do arkusza na telefonie)
  var sheetRef = null;
  var DEMO_SCENARIO = [
    'Telefon zablokowany, a na ekranie „Legitymacja emeryta: aktywna ✓”. Halina wsiada do autobusu.',
    'Kontroler: dotknięcie karty, pełny ekran „AKTYWNA ✓” z ruchomym hologramem. Gotowe w 2 sekundy, bez PIN-u.',
    'Przejście do ustawień: poziom 1 zmieniony na 3, makieta obok od razu pokazuje imię, nazwisko i datę urodzenia. Potem z powrotem na 1.',
    'Próba zrzutu ekranu: pokazujemy, że zamrożony zegar zdradza zrzut.',
    '„Zgubiony telefon: wyłącz podgląd” i podgląd znika.',
    'Porównanie z benchmarkiem: tam do każdego dokumentu trzeba przejść przez Face ID i menu, tutaj wystarczy jeden rzut oka.'
  ];

  function mobile() {
    try { return window.matchMedia('(max-width: 520px)').matches; } catch (e) { return false; }
  }

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function safe(fn) {
    return function (ev) {
      try { if (typeof fn === 'function') fn(ev); } catch (e) { console.error('[MO.director]', e); }
    };
  }

  function buildShell() {
    var host = document.getElementById('director');
    if (!host) return null;
    inner = el('div', 'dr-inner');
    inner.innerHTML =
      '<header class="dr-head">' +
        '<div class="dr-kicker">Narzędzie prezentacji</div>' +
        '<h2 class="dr-title">Panel reżysera</h2>' +
        '<p class="dr-sub">Tylko do pokazu, nie jest częścią aplikacji</p>' +
      '</header>' +
      '<div class="dr-sections" id="drSections"></div>' +
      '<details class="dr-scenario">' +
        '<summary><span>Scenariusz demo (60 s)</span><span class="dr-chev" aria-hidden="true">▾</span></summary>' +
        '<ol class="dr-steps">' + DEMO_SCENARIO.map(function (s) { return '<li>' + s.replace(/</g, '&lt;') + '</li>'; }).join('') + '</ol>' +
      '</details>' +
      '<footer class="dr-credits">Oparte na prototypie mobywatel.ai (MIT, J. Cieszyński). ' +
        '<a href="LICENSE-benchmark.txt">Pełna treść licencji MIT</a>. ' +
        'Godło i oznaczenia mObywatela użyte wyłącznie poglądowo.</footer>';
    host.appendChild(inner);
    return host;
  }

  function sectionsHost() {
    return inner ? inner.querySelector('#drSections') : null;
  }

  function section(id, title, order) {
    if (sections[id]) return sections[id].el;
    var host = sectionsHost();
    if (!host) return null;
    var card = el('section', 'dr-card');
    card.setAttribute('data-sec', id);
    card.setAttribute('data-order', String(order == null ? 50 : order));
    var head = el('h3', 'dr-card-title', '');
    head.textContent = title || id;
    var list = el('div', 'dr-items');
    card.appendChild(head);
    card.appendChild(list);
    // wstawienie wg kolejności
    var ord = order == null ? 50 : order;
    var nodes = host.querySelectorAll('.dr-card');
    var inserted = false;
    for (var i = 0; i < nodes.length; i++) {
      if (parseFloat(nodes[i].getAttribute('data-order')) > ord) {
        host.insertBefore(card, nodes[i]);
        inserted = true;
        break;
      }
    }
    if (!inserted) host.appendChild(card);
    sections[id] = { el: card, list: list, order: ord };
    return card;
  }

  function listOf(sectionId) {
    if (!sections[sectionId]) section(sectionId, sectionId, 50);
    return sections[sectionId] ? sections[sectionId].list : null;
  }

  function row(label, hint) {
    var r = el('div', 'dr-row');
    var l = el('div', 'dr-row-label');
    l.textContent = label;
    r.appendChild(l);
    if (hint) {
      var hn = el('div', 'dr-row-hint');
      hn.textContent = hint;
      r.appendChild(hn);
    }
    return r;
  }

  function button(sectionId, label, fn, opts) {
    var list = listOf(sectionId);
    if (!list) return null;
    var o = opts || {};
    var kind = o.kind || 'ghost';
    var wrap = el('div', 'dr-btn-wrap');
    var b = el('button', 'dr-btn dr-btn-' + kind);
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', safe(fn));
    wrap.appendChild(b);
    if (o.hint) {
      var hn = el('div', 'dr-row-hint');
      hn.textContent = o.hint;
      wrap.appendChild(hn);
    }
    list.appendChild(wrap);
    return b;
  }

  function toggle(sectionId, label, getFn, setFn) {
    var list = listOf(sectionId);
    if (!list) return null;
    var r = el('label', 'dr-switch-row');
    var txt = el('span', 'dr-switch-label');
    txt.textContent = label;
    var input = el('input', 'dr-switch-input');
    input.type = 'checkbox';
    input.setAttribute('role', 'switch');
    var track = el('span', 'dr-switch-track', '<span class="dr-switch-knob"></span>');
    input.checked = !!getFn();
    input.setAttribute('aria-checked', String(input.checked));
    input.addEventListener('change', safe(function () {
      setFn(input.checked);
      input.setAttribute('aria-checked', String(input.checked));
    }));
    r.appendChild(txt);
    r.appendChild(input);
    r.appendChild(track);
    list.appendChild(r);
    syncs.push(function () {
      input.checked = !!getFn();
      input.setAttribute('aria-checked', String(input.checked));
    });
    return input;
  }

  function select(sectionId, label, options, getFn, setFn) {
    var list = listOf(sectionId);
    if (!list) return null;
    var r = el('label', 'dr-select-row');
    var txt = el('span', 'dr-row-label');
    txt.textContent = label;
    var sel = el('select', 'dr-select');
    options.forEach(function (o) {
      var op = el('option');
      op.value = o.value;
      op.textContent = o.label;
      sel.appendChild(op);
    });
    sel.value = String(getFn());
    sel.addEventListener('change', safe(function () { setFn(sel.value); }));
    r.appendChild(txt);
    r.appendChild(sel);
    list.appendChild(r);
    syncs.push(function () { sel.value = String(getFn()); });
    return sel;
  }

  function sync() {
    syncs.forEach(function (fn) { try { fn(); } catch (e) { /* ignore */ } });
  }

  /* ---------- Otwieranie na telefonie ---------- */
  var openingSheet = false;

  function open() {
    if (!inner) return;
    if (!mobile()) {
      var host = document.getElementById('director');
      if (host && host.scrollIntoView) host.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }
    if (sheetRef || openingSheet) return;
    openingSheet = true;
    sync();
    var placeholder = document.getElementById('director');
    sheetRef = MO.ui.sheet(null, {
      title: 'Panel reżysera',
      onClose: function () {
        sheetRef = null;
        if (placeholder && inner && inner.parentNode !== placeholder) placeholder.appendChild(inner);
      }
    });
    sheetRef.body.appendChild(inner);
    sheetRef.body.classList.add('dr-sheet-body');
    openingSheet = false;
  }

  function close() {
    if (sheetRef) sheetRef.close();
  }

  /* Potrójne dotknięcie zegara w status barze otwiera panel. */
  function bindTripleTap() {
    var taps = [];
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest || !t.closest('#sbClock')) return;
      var now = Date.now();
      taps = taps.filter(function (x) { return now - x < 700; });
      taps.push(now);
      if (taps.length >= 3) {
        taps = [];
        open();
      }
    });
  }

  function floatingButton() {
    var p = MO.state.params ? MO.state.params() : {};
    if (p.rezyser !== '1') return;
    var b = el('button', 'dr-fab');
    b.type = 'button';
    b.setAttribute('aria-label', 'Otwórz panel reżysera');
    b.textContent = 'Reżyser';
    b.addEventListener('click', safe(open));
    document.body.appendChild(b);
  }

  /* ---------- Sekcje scaffoldu ---------- */
  function scaffoldSections() {
    // Scena demo: trzy główne skróty na górze panelu (poza nimi reszta sekcji).
    section('demo', 'Scena demo', 5);
    var scene = el('div', 'dr-scene');
    [
      { n: '1', label: 'Blokada', fn: function () { MO.router.go('lock', {}, { transition: 'fade', replace: true }); } },
      { n: '2', label: 'Okazanie', fn: function () { MO.router.go('present', { doc: 'emeryt' }, { transition: 'up' }); } },
      { n: '3', label: 'Ustawienia', fn: function () { MO.router.go('settings', {}, { transition: 'up' }); } }
    ].forEach(function (s) {
      var b = el('button', 'dr-btn dr-btn-ghost');
      b.type = 'button';
      b.innerHTML = '<span class="dr-scene-num" aria-hidden="true">' + s.n + '</span>' + MO.ui.esc(s.label);
      b.setAttribute('aria-label', s.n + '. ' + s.label);
      b.addEventListener('click', safe(s.fn));
      scene.appendChild(b);
    });
    listOf('demo').appendChild(scene);

    // Persona
    section('persona', 'Persona', 10);
    var pers = MO.data.PERSONAS;
    var pRow = el('div', 'dr-persona-row');
    Object.keys(pers).forEach(function (id) {
      var p = pers[id];
      var b = el('button', 'dr-persona-btn');
      b.type = 'button';
      b.setAttribute('data-persona', id);
      b.innerHTML = '<span class="dr-persona-name">' + MO.ui.esc(p.imie) + '</span>' +
        '<span class="dr-persona-meta">' + MO.ui.esc(p.wiek + ' lat · ' + p.miasto) + '</span>';
      b.addEventListener('click', safe(function () {
        MO.state.switchPersona(id);
        if (MO.router) MO.router.go('lock', {}, { transition: 'fade', replace: true });
      }));
      pRow.appendChild(b);
    });
    listOf('persona').appendChild(pRow);
    syncs.push(function () {
      var cur = MO.state.get().persona;
      pRow.querySelectorAll('.dr-persona-btn').forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-persona') === cur);
        b.setAttribute('aria-pressed', String(b.getAttribute('data-persona') === cur));
      });
    });
    button('persona', 'Zresetuj demo', function () {
      MO.state.reset();
      MO.ui.toast('Demo zresetowane do stanu początkowego', { kind: 'ok' });
    }, { kind: 'danger', hint: 'Czyści zapisany stan i wraca do ekranu blokady.' });

    // Pokaż, jak to działa
    section('show', 'Pokaż, jak to działa', 20);
    toggle('show', 'Pokaż, jak to działa', function () {
      return MO.state.get().tech;
    }, function (v) {
      MO.state.set({ tech: !!v });
      MO.ui.toast(v ? 'Włączono tryb techniczny' : 'Wyłączono tryb techniczny', { kind: 'info', ms: 1800 });
    });

    // Nawigacja
    section('nav', 'Skróty do ekranów', 15);
    var go = function (name) {
      return function () { MO.router.go(name, {}, { transition: 'up' }); };
    };
    button('nav', 'Ustawienia podglądu', go('settings'));
    button('nav', 'Zabezpieczenia', go('security'));
    button('nav', 'Architektura', go('architecture'));
  }

  function init() {
    if (!buildShell()) return;
    scaffoldSections();
    bindTripleTap();
    floatingButton();
    // Odśwież kontrolki przy każdej zmianie stanu.
    MO.state.on('change', sync);
    MO.state.on('reset', sync);
    sync();
  }

  MO.director = {
    section: section,
    button: button,
    toggle: toggle,
    select: select,
    open: open,
    close: close,
    refresh: sync,
    _init: init
  };

  // Skrypty są na końcu <body>, więc #director już istnieje; sekcje mogą być dodawane od razu.
  init();
})();
