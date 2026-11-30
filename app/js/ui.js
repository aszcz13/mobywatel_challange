/* Wspólne helpery UI: escapowanie HTML, ikony, toast, arkusz, Face ID, karta F5, tagi techniczne, mowa. */
(function () {
  'use strict';
  window.MO = window.MO || {};

  var EASE = 'cubic-bezier(.22,.9,.24,1)';

  /* Ciąg HTML oznaczony jako bezpieczny (nie jest eskejpowany przy kolejnym użyciu w MO.ui.h). */
  function rawStr(s) {
    var o = new String(s == null ? '' : String(s)); // eslint-disable-line no-new-wrappers
    o.__raw = true;
    return o;
  }

  function esc(v) {
    if (v && v.__raw) return String(v);
    if (Array.isArray(v)) return v.map(esc).join('');
    return String(v == null ? '' : v)
      .replace(/(PESEL|PIN|QR)-(?=[a-ząćęłńóśźż])/g, '$1\u2011')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* Tagged template: MO.ui.h`<b>${tekst}</b>` — wartości są escapowane, chyba że to MO.ui.raw(...). */
  function h(strings) {
    var out = '';
    var vals = arguments;
    for (var i = 0; i < strings.length; i++) {
      out += strings[i];
      if (i + 1 < arguments.length) out += esc(vals[i + 1]);
    }
    return rawStr(out);
  }

  var ICONS = {
    lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    unlock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 7.7-1.5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-3.2 3.9M6.6 6.7C4 8.4 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.8 0 3.3-.5 4.6-1.2"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    qr: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M14 14h2.5v2.5H14zM19 14h2M14 19h1.5M18 18v3h3"/>',
    face: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 9.5v1M15 9.5v1M12 10.5v3h-.5M9.5 15.5c1.5 1.2 3.5 1.2 5 0"/>',
    phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    phoneOff: '<path d="M3 3l18 18"/><path d="M16.5 15.5c1.4.7 2.7 1.3 3.2 1.5a1.6 1.6 0 0 0 1.6-.9l.5-1.2a1 1 0 0 0-.5-1.3l-3.3-1.5a1 1 0 0 0-1.2.3l-.9 1.1a10 10 0 0 1-4.9-4.9l1.1-.9a1 1 0 0 0 .3-1.2L9.4 4.7a1 1 0 0 0-1.3-.5L4.8 5.4A1.6 1.6 0 0 0 3.9 7c.3 4.7 4.4 11.7 10.5 14.3"/>',
    bus: '<rect x="4" y="3.5" width="16" height="14" rx="3"/><path d="M4 11h16M8 20.5 6.5 17.5M16 20.5l1.5-3M8 14.5h.01M16 14.5h.01"/>',
    train: '<rect x="5.5" y="3" width="13" height="15" rx="3"/><path d="M5.5 11h13M8.5 21l-2 -2.5M15.5 21l2-2.5M9 6.5h.01M15 6.5h.01"/>',
    pharmacy: '<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/>',
    office: '<path d="M4 21V9l8-5 8 5v12"/><path d="M9 21v-6h6v6M9 12h.01M15 12h.01"/>',
    shop: '<path d="M4 9h16l-1.2-4.5H5.2z"/><path d="M5 9v11.5h14V9M9.5 20.5V14h5v6.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 4.5V9H8"/><path d="M12 7.5V12l3 2"/>',
    settings: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    back: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    chev: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8h.01"/>',
    alert: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.2h.01"/>',
    speaker: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    sparkle: '<path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2-5.2-1.8 5.2-1.8z"/><path d="M19 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
    wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.8 16a5 5 0 0 1 6.4 0"/><circle cx="12" cy="19.2" r="1"/>',
    watch: '<rect x="6.5" y="6.5" width="11" height="11" rx="3"/><path d="M9 6.5 9.8 3h4.4l.8 3.5M9 17.5l.8 3.5h4.4l.8-3.5M12 10v2.3l1.5 1"/>',
    trash: '<path d="M4 6.5h16M9.5 6.5V4.5h5v2M6.5 6.5l1 13h9l1-13"/>',
    user: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5"/>',
    users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.9-3.3 3.3-5 6.5-5s5.6 1.7 6.5 5M15.5 4.8a3.5 3.5 0 0 1 0 6.8M18.5 15.2c1.6.8 2.6 2.4 3 4.8"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    home: '<path d="M3.5 11 12 4l8.5 7v9.5h-5.5v-6h-6v6H3.5z"/>',
    doc: '<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h6"/>',
    card: '<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>',
    hand: '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v7.5c0 4-2.5 6.5-6 6.5-2.6 0-4-1.2-5.3-3.2L3.8 14.5a1.5 1.5 0 0 1 2.4-1.7L8 15"/>',
    euro: '<path d="M17.5 7.2A7 7 0 0 0 6.5 12a7 7 0 0 0 11 4.8M3.5 10.5h9M3.5 13.5h9"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    camera: '<path d="M3.5 8.5h3.5l2-3h6l2 3h3.5v10h-17z"/><circle cx="12" cy="13" r="3.5"/>',
    flash: '<path d="M13 2.5 5 13.5h6L10 21.5l8-11h-6z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5.5H4.5V6H10"/>',
    hologram: '<path d="M12 3.5 14.2 9.8 20.5 12 14.2 14.2 12 20.5 9.8 14.2 3.5 12 9.8 9.8z"/>',
    dots: '<circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/>',
    refresh: '<path d="M20 11.5A8 8 0 1 0 18 17.5M20 5v6.5h-6.5"/>',
    send: '<path d="M4 12 20 4l-4 16-4-6.5z"/><path d="M20 4 11 13.5"/>'
  };

  function icon(name, size) {
    var s = size || 24;
    var body = ICONS[name] || ICONS.info;
    return rawStr('<svg class="ico ico-' + esc(name) + '" width="' + s + '" height="' + s +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      body + '</svg>');
  }

  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function overlay() {
    return document.getElementById('overlay');
  }

  /* ---------- Toast ---------- */
  function toast(text, opts) {
    var o = opts || {};
    var kind = o.kind || 'info';
    var ms = typeof o.ms === 'number' ? o.ms : 2600;
    // Dłuższe treści (np. potwierdzenie zgłoszenia) muszą zdążyć się przeczytać.
    if (String(text == null ? '' : text).length > 40) ms = Math.max(ms, 3200);
    var host = overlay();
    if (!host) return function () {};
    var el = document.createElement('div');
    el.className = 'toast toast-' + kind;
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML = '<span class="toast-ico">' + icon(kind === 'warn' ? 'alert' : kind === 'ok' ? 'check' : 'info', 20) + '</span>' +
      '<span class="toast-txt">' + esc(text) + '</span>';
    host.appendChild(el);
    var closed = false;
    function close() {
      if (closed) return;
      closed = true;
      el.classList.remove('on');
      el.classList.add('off');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
    }
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('on'); }); });
    setTimeout(close, ms);
    return close;
  }

  /* ---------- Sheet (role=dialog, aria-modal, Esc, pułapka fokusu, powrót fokusu) ---------- */
  var sheetSeq = 0;
  var openSheets = 0;
  var FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function screenEl() { return document.getElementById('screen'); }
  function setBackgroundInert(on) {
    var scr = screenEl();
    if (!scr) return;
    if (on) scr.setAttribute('inert', '');
    else scr.removeAttribute('inert');
  }
  function visibleFocusables(root) {
    return Array.prototype.filter.call(root.querySelectorAll(FOCUSABLE), function (n) {
      return n.offsetParent !== null || n.getClientRects().length > 0;
    });
  }

  function sheet(html, opts) {
    var o = opts || {};
    var host = overlay();
    var returnFocus = document.activeElement;
    var id = 'moSheetT' + (++sheetSeq);
    var wrap = document.createElement('div');
    wrap.className = 'sheet-wrap';
    wrap.innerHTML =
      '<div class="sheet-scrim"></div>' +
      '<div class="sheet" role="dialog" aria-modal="true" tabindex="-1"' +
        (o.title ? ' aria-labelledby="' + id + '"' : '') + '>' +
        '<div class="sheet-grab" aria-hidden="true"></div>' +
        '<div class="sheet-head' + (o.title ? '' : ' is-empty') + '">' +
          '<h2 class="sheet-title" id="' + id + '">' + esc(o.title || '') + '</h2>' +
          '<button type="button" class="sheet-x" aria-label="Zamknij">' + icon('close', 18) + '</button>' +
        '</div>' +
        '<div class="sheet-body"></div>' +
      '</div>';
    var body = wrap.querySelector('.sheet-body');
    if (typeof html === 'string') body.innerHTML = html;
    else if (html && html.nodeType === 1) body.appendChild(html);
    host.appendChild(wrap);

    openSheets++;
    setBackgroundInert(true);

    var closed = false;
    var panel = wrap.querySelector('.sheet');

    function onKey(e) {
      if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      // Prosta pułapka fokusu: Tab zawija się wewnątrz arkusza.
      var items = visibleFocusables(panel);
      if (!items.length) { e.preventDefault(); panel.focus(); return; }
      var first = items[0], last = items[items.length - 1];
      var active = document.activeElement;
      if (e.shiftKey && (active === first || !panel.contains(active))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (active === last || !panel.contains(active))) { e.preventDefault(); first.focus(); }
    }

    function close() {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKey, true);
      wrap.classList.remove('on');
      openSheets = Math.max(0, openSheets - 1);
      if (openSheets === 0) setBackgroundInert(false);
      if (returnFocus && typeof returnFocus.focus === 'function' && document.body.contains(returnFocus)) {
        try { returnFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }
      setTimeout(function () {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        if (typeof o.onClose === 'function') { try { o.onClose(); } catch (e) { console.error(e); } }
      }, reduced() ? 0 : 340);
    }
    wrap.querySelector('.sheet-scrim').addEventListener('click', close);
    wrap.querySelector('.sheet-x').addEventListener('click', close);
    document.addEventListener('keydown', onKey, true);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        wrap.classList.add('on');
        // Fokus na samym arkuszu (role=dialog, bez obrysu): Tab wchodzi w treść.
        // Fokus od razu na przycisku dawał czerwony obrys tuż po otwarciu, jak błąd.
        try { panel.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      });
    });
    return { el: wrap, body: body, close: close };
  }

  /* ---------- Face ID (jak benchmark .auth) ---------- */
  function faceId(opts) {
    var o = opts || {};
    var label = o.label || 'Face ID';
    var host = overlay();
    return new Promise(function (resolve) {
      var el = document.createElement('div');
      el.className = 'auth';
      el.setAttribute('aria-hidden', 'false');
      el.innerHTML = '<div class="box">' +
        '<svg class="face" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 15V10a4 4 0 0 1 4-4h5M33 6h5a4 4 0 0 1 4 4v5M42 33v5a4 4 0 0 1-4 4h-5M15 42h-5a4 4 0 0 1-4-4v-5M17 18v3M31 18v3M24 18v8h-2M18 32s2.4 2.6 6 2.6 6-2.6 6-2.6"/></svg>' +
        '<svg class="ok" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="18"/><path d="m16 24.5 5.5 5.5L32 19"/></svg>' +
        '<span></span>' +
      '</div>';
      el.querySelector('span').textContent = label;
      host.appendChild(el);
      var fast = reduced();
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('on'); }); });
      setTimeout(function () { el.classList.add('done'); }, fast ? 5 : 560);
      setTimeout(function () {
        el.classList.remove('on');
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 200);
        try { MO.state.set({ unlocked: true }); } catch (e) { console.error(e); }
        resolve(true);
      }, fast ? 10 : 900);
    });
  }

  /* ---------- Karta podstawy prawnej (F5) ---------- */
  function legalCard(key) {
    var L = MO.data.LEGAL[key];
    if (!L) return rawStr('');
    var badge = L.verified
      ? '<span class="legal-badge ok">✓ Zweryfikowano w Dz.U. (ELI)</span>'
      : '<span class="legal-badge warn">⚠ Upewnij się w urzędzie</span>';
    return rawStr(
      '<div class="legal" data-legal="' + esc(key) + '">' +
        '<div class="legal-head">' +
          '<span class="legal-ico">' + icon('shield', 18) + '</span>' +
          '<div class="legal-meta">' +
            '<div class="legal-label">Podstawa prawna</div>' +
            '<div class="legal-title">' + esc(L.title) + '</div>' +
            '<div class="legal-cite">' + esc(L.cite) + ' · ' + esc(L.art) + '</div>' +
          '</div>' +
        '</div>' +
        '<p class="legal-why">' + esc(L.why) + '</p>' +
        '<div class="legal-foot">' +
          '<a class="legal-link" href="' + esc(L.url) + '" target="_blank" rel="noopener noreferrer">Otwórz przepis ↗</a>' +
          badge +
        '</div>' +
        (L.verified ? '<p class="legal-tech-note tech-only">W docelowej wersji: kontrola PLLuM</p>' : '') +
      '</div>'
    );
  }

  /* ---------- Tagi techniczne (widoczne tylko w trybie „Pokaż, jak to działa”) ---------- */
  function techTag(keys) {
    var list = (keys || []).filter(function (k) { return MO.data.TECH[k]; });
    if (!list.length) return rawStr('');
    var parts = list.map(function (k) {
      return '<span class="tech-pill" title="' + esc(MO.data.TECH[k]) + '">' + esc(MO.data.TECH[k]) + '</span>';
    });
    return rawStr('<div class="tech" aria-hidden="false"><span class="tech-label">Technologia</span>' +
      parts.join('<span class="tech-arrow" aria-hidden="true">→</span>') + '</div>');
  }

  /* ---------- Mowa ---------- */
  function speak(text) {
    var ok = false;
    try {
      if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(String(text));
        u.lang = 'pl-PL';
        u.rate = 0.9;
        window.speechSynthesis.speak(u);
        ok = true;
      }
    } catch (e) { ok = false; }
    if (!ok) toast(text, { kind: 'info', ms: 4200 });
  }

  /* ---------- Formatowanie ---------- */
  function fmtTime(date, withSeconds) {
    var d = date instanceof Date ? date : new Date(date);
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    var ss = String(d.getSeconds()).padStart(2, '0');
    return withSeconds ? hh + ':' + mm + ':' + ss : hh + ':' + mm;
  }

  function fmtDate(date) {
    var d = date instanceof Date ? date : new Date(date);
    try {
      return d.toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' });
    } catch (e) {
      return d.toDateString();
    }
  }

  MO.ui = {
    h: h,
    raw: rawStr,
    esc: esc,
    icon: icon,
    toast: toast,
    sheet: sheet,
    faceId: faceId,
    legalCard: legalCard,
    techTag: techTag,
    speak: speak,
    fmtTime: fmtTime,
    fmtDate: fmtDate,
    EASE: EASE
  };
})();
