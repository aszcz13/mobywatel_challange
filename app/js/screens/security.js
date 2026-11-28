/* STUB — replaced by agent D */
(function () {
  'use strict';
  window.MO = window.MO || {};

  function stub(name, layer) {
    MO.router.register(name, {
      layer: layer || 'app',
      statusBar: layer === 'os' ? 'light' : 'dark',
      render: function () {
        return '<div class="stub">' +
          '<header class="stub-top"><button type="button" class="stub-back" data-back aria-label="Wstecz">' + MO.ui.icon('back', 22) + '</button></header>' +
          '<div class="stub-body"><div class="stub-name">' + name + '</div><p>Ekran w przygotowaniu.</p></div>' +
          '</div>';
      },
      mount: function (root) {
        var b = root.querySelector('[data-back]');
        var fn = function () { MO.router.back(); };
        if (b) b.addEventListener('click', fn);
        return function () { if (b) b.removeEventListener('click', fn); };
      }
    });
  }

  stub('security', 'app');
  stub('history', 'app');
  stub('architecture', 'app');
  stub('future', 'app');
})();
