/* Rejestr ekranów, nawigacja i przejścia między ekranami (wewnątrz #screen). */
(function () {
  'use strict';
  window.MO = window.MO || {};

  var EASE = 'cubic-bezier(.22,.9,.24,1)';
  var DUR = 320;
  var registry = {};
  var stack = [];        // historia: [{name, params}]
  var cur = null;        // {name, params, el, cleanup}
  var leaving = [];      // elementy w trakcie wyjścia

  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function screenHost() {
    return document.getElementById('screen');
  }

  function phoneEl() {
    return document.getElementById('phone');
  }

  function applyChrome(def, name) {
    var ph = phoneEl();
    if (!ph) return;
    ph.setAttribute('data-screen', name);
    ph.setAttribute('data-layer', def.layer || 'app');
    ph.setAttribute('data-sb', def.statusBar || (def.layer === 'os' ? 'light' : 'dark'));
    ph.classList.toggle('sb-light', (def.statusBar || (def.layer === 'os' ? 'light' : 'dark')) === 'light');
    ph.classList.toggle('sb-dark', (def.statusBar || (def.layer === 'os' ? 'light' : 'dark')) !== 'light');
  }

  function errorHtml(name, err) {
    var msg = err && err.message ? err.message : String(err || '');
    return '<div class="rt-error" style="padding:32px 24px;text-align:center;color:#111216;font:500 15px/22px system-ui,sans-serif">' +
      '<div style="font-size:17px;font-weight:700;margin-bottom:8px">Ten ekran nie może się teraz wyświetlić</div>' +
      '<div style="color:#5f6270;font-size:13px">' + (name ? 'Ekran: ' + String(name).replace(/</g, '&lt;') : '') +
      (msg ? '<br>' + String(msg).replace(/</g, '&lt;') : '') + '</div>' +
      '<button type="button" onclick="MO.router.back()" style="margin-top:20px;min-height:44px;padding:0 20px;border-radius:14px;border:1px solid #e3e5eb;background:#fff;font:600 15px system-ui,sans-serif">Wróć</button>' +
      '</div>';
  }

  /* Tworzy element ekranu, renderuje i montuje. Zwraca {el, cleanup}. */
  function buildScreen(name, params) {
    var def = registry[name];
    var el = document.createElement('section');
    el.className = 'scr';
    el.setAttribute('data-name', name);
    var cleanup = null;
    try {
      el.innerHTML = def.render(params || {});
      var maybe = def.mount ? def.mount(el, params || {}) : null;
      cleanup = typeof maybe === 'function' ? maybe : null;
    } catch (err) {
      console.error('[MO.router] błąd ekranu "' + name + '"', err);
      el.innerHTML = errorHtml(name, err);
      cleanup = null;
    }
    return { el: el, cleanup: cleanup };
  }

  function runCleanup(c) {
    if (c && typeof c.cleanup === 'function') {
      try { c.cleanup(); } catch (e) { console.error('[MO.router] cleanup', e); }
    }
  }

  function animate(el, keyframes, opts) {
    if (!el || !el.animate || reduced()) return null;
    try {
      return el.animate(keyframes, Object.assign({ duration: DUR, easing: EASE, fill: 'both' }, opts || {}));
    } catch (e) { return null; }
  }

  function removeLater(el, ms) {
    leaving.push(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
      leaving = leaving.filter(function (x) { return x !== el; });
    }, ms);
  }

  function clearLeaving() {
    leaving.forEach(function (el) { if (el.parentNode) el.parentNode.removeChild(el); });
    leaving = [];
  }

  function register(name, def) {
    if (!name || !def) return;
    registry[name] = {
      layer: def.layer || 'app',
      render: def.render || function () { return ''; },
      mount: def.mount || null,
      statusBar: def.statusBar || (def.layer === 'os' ? 'light' : 'dark')
    };
  }

  function go(name, params, opts) {
    var host = screenHost();
    if (!host) return;
    if (!registry[name]) {
      console.warn('[MO.router] nieznany ekran: ' + name);
      return;
    }
    var o = opts || {};
    var transition = o.transition || 'push';
    var p = params || {};

    // Historia: zapamiętaj poprzedni ekran, chyba że nawigujemy „w miejscu”.
    if (cur && !o.replace) stack.push({ name: cur.name, params: cur.params });

    var prev = cur;
    if (prev) runCleanup(prev);

    clearLeaving();
    var built = buildScreen(name, p);
    var def = registry[name];
    applyChrome(def, name);

    var reducedMotion = reduced() || transition === 'none';
    var wantsPrev = prev && prev.el && prev.el.parentNode;

    if (wantsPrev && !reducedMotion) {
      var dirIn, dirOut;
      if (transition === 'pop') {
        dirIn = [{ transform: 'translate3d(-30%,0,0)', opacity: 0.6 }, { transform: 'translate3d(0,0,0)', opacity: 1 }];
        dirOut = [{ transform: 'translate3d(0,0,0)', opacity: 1 }, { transform: 'translate3d(100%,0,0)', opacity: 1 }];
      } else if (transition === 'up') {
        dirIn = [{ transform: 'translate3d(0,100%,0)' }, { transform: 'translate3d(0,0,0)' }];
        dirOut = [{ transform: 'translate3d(0,0,0) scale(1)', opacity: 1 }, { transform: 'translate3d(0,0,0) scale(.94)', opacity: .5 }];
      } else if (transition === 'fade') {
        dirIn = [{ opacity: 0 }, { opacity: 1 }];
        dirOut = [{ opacity: 1 }, { opacity: 0 }];
      } else { // push
        dirIn = [{ transform: 'translate3d(100%,0,0)' }, { transform: 'translate3d(0,0,0)' }];
        dirOut = [{ transform: 'translate3d(0,0,0)', opacity: 1 }, { transform: 'translate3d(-30%,0,0)', opacity: .6 }];
      }
      built.el.style.zIndex = '2';
      prev.el.style.zIndex = '1';
      host.appendChild(built.el);
      animate(built.el, dirIn, { easing: EASE });
      animate(prev.el, dirOut, { easing: EASE });
      removeLater(prev.el, DUR + 20);
    } else {
      if (prev && prev.el && prev.el.parentNode) prev.el.parentNode.removeChild(prev.el);
      host.appendChild(built.el);
    }

    host.scrollTop = 0;
    built.el.scrollTop = 0;
    cur = { name: name, params: p, el: built.el, cleanup: built.cleanup };
    if (phoneEl()) phoneEl().dataset.ready = '1';
    focusHeading(built.el);
    try { MO.state.emit('router:go', { name: name, params: p }); } catch (e) { /* ignore */ }
  }

  /* Fokus na nagłówek (h1) nowego ekranu: czytniki ogłaszają tytuł, a klawiatura startuje od góry.
     preventScroll, bo fokus nie może przewijać animowanego ekranu. */
  function focusHeading(el) {
    try {
      var h = el && (el.querySelector('h1') || el.querySelector('.hdr-bar-title'));
      if (!h) return;
      if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
      h.focus({ preventScroll: true });
    } catch (e) { /* fokus jest ulepszeniem, nie warunkiem działania */ }
  }

  function back() {
    if (!stack.length) return;
    var prevEntry = stack.pop();
    go(prevEntry.name, prevEntry.params, { transition: 'pop', replace: true });
  }

  function current() {
    return cur ? { name: cur.name, params: cur.params } : { name: null, params: {} };
  }

  function rerender() {
    if (!cur) return;
    var host = screenHost();
    if (!host) return;
    runCleanup(cur);
    var built = buildScreen(cur.name, cur.params);
    if (cur.el && cur.el.parentNode) cur.el.parentNode.replaceChild(built.el, cur.el);
    else host.appendChild(built.el);
    cur.el = built.el;
    cur.cleanup = built.cleanup;
  }

  MO.router = {
    register: register,
    go: go,
    back: back,
    current: current,
    rerender: rerender,
    has: function (name) { return !!registry[name]; }
  };

  // Reset stanu → zawsze ekran blokady.
  try {
    MO.state.on('reset', function () {
      stack = [];
      go('lock', {}, { transition: 'fade', replace: true });
    });
  } catch (e) { /* state niezaładowany */ }
})();
