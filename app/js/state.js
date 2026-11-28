/* Stan aplikacji, zdarzenia, localStorage i parametry URL. */
(function () {
  'use strict';
  window.MO = window.MO || {};

  var KEY = 'mo-okaz-v1';
  var listeners = {}; // evt -> [fn]
  var cache = null;
  var params = {};

  function parseParams() {
    var out = {};
    try {
      var q = new URLSearchParams(window.location.search);
      q.forEach(function (v, k) { out[k] = v; });
    } catch (e) { /* ignore */ }
    return out;
  }

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function personaDefaults(personaId) {
    var p = MO.data.PERSONAS[personaId] || MO.data.PERSONAS.halina;
    var levels = {};
    p.docs.forEach(function (d) { levels[d.id] = d.defaultLevel; });
    return {
      persona: p.id,
      levels: levels,
      previewEnabled: true,
      previewExpired: false,
      context: 'none',
      tech: false,
      simpleMode: !!p.simpleMode,
      unlocked: false,
      onboarded: false,
      history: clone(MO.data.HISTORY_SEED[p.id] || []),
      lockdown: null
    };
  }

  function readStorage() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      return obj && typeof obj === 'object' ? obj : null;
    } catch (e) { return null; }
  }

  function writeStorage(s) {
    try { window.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* prywatne okno */ }
  }

  function clearStorage() {
    try { window.localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
  }

  function ensure() {
    if (cache) return cache;
    params = parseParams();

    if (params.reset === '1') {
      clearStorage();
    }

    var saved = readStorage();
    var personaId = params.osoba && MO.data.PERSONAS[params.osoba] ? params.osoba : null;
    var state;

    if (saved && MO.data.PERSONAS[saved.persona]) {
      state = Object.assign(personaDefaults(saved.persona), saved);
      if (personaId && personaId !== state.persona) {
        state = personaDefaults(personaId);
      }
    } else {
      state = personaDefaults(personaId || 'halina');
    }

    if (params.tech === '1') state.tech = true;
    if (params.tech === '0') state.tech = false;

    // Telefon zawsze startuje zablokowany.
    state.unlocked = false;
    cache = state;
    writeStorage(cache);
    return cache;
  }

  function emit(evt, payload, extra) {
    var list = (listeners[evt] || []).slice();
    list.forEach(function (fn) {
      try { fn(payload, extra); } catch (e) { console.error('[MO.state] listener', evt, e); }
    });
  }

  MO.state = {
    params: function () { ensure(); return params; },

    get: function () { return ensure(); },

    set: function (patch) {
      var s = ensure();
      var p = patch || {};
      Object.keys(p).forEach(function (k) { s[k] = p[k]; });
      writeStorage(s);
      emit('change', s, p);
      return s;
    },

    on: function (evt, fn) {
      (listeners[evt] = listeners[evt] || []).push(fn);
      return function () {
        listeners[evt] = (listeners[evt] || []).filter(function (f) { return f !== fn; });
      };
    },

    emit: function (evt, payload) {
      emit(evt, payload);
    },

    reset: function () {
      var s = ensure();
      var fresh = personaDefaults(s.persona);
      fresh.tech = s.tech;
      fresh.unlocked = false;
      cache = fresh;
      writeStorage(cache);
      emit('change', cache, { reset: true });
      emit('reset', cache);
      return cache;
    },

    /* Przełączenie persony: pełny reset do domyślnych ustawień tej osoby. */
    switchPersona: function (personaId) {
      var s = ensure();
      var fresh = personaDefaults(personaId);
      fresh.tech = s.tech;
      fresh.unlocked = false;
      cache = fresh;
      writeStorage(cache);
      emit('change', cache, { persona: personaId });
      emit('reset', cache);
      return cache;
    },

    persona: function () {
      var s = ensure();
      return MO.data.PERSONAS[s.persona] || MO.data.PERSONAS.halina;
    },

    doc: function (id) {
      var docs = MO.state.persona().docs;
      for (var i = 0; i < docs.length; i++) {
        if (docs[i].id === id) return docs[i];
      }
      return null;
    },

    level: function (docId) {
      var s = ensure();
      var d = MO.state.doc(docId);
      if (s.levels && typeof s.levels[docId] === 'number') return s.levels[docId];
      return d ? d.defaultLevel : 0;
    },

    /* Dopisuje wpis do historii okazań (E6). */
    addHistory: function (entry) {
      var s = ensure();
      var h = (s.history || []).slice();
      h.unshift(Object.assign({ ts: new Date().toISOString() }, entry));
      MO.state.set({ history: h });
      return h;
    }
  };

  // Inicjalizacja od razu, żeby parametry URL były dostępne dla wszystkich skryptów.
  ensure();
})();
