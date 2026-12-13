// Exhibit page: tap a numbered point to zoom into a detail and read its conservation note.
(function () {
  var notes = window.MONY_NOTES || [];
  var stage = document.querySelector('[data-stage]');
  if (!stage) return;
  var zoom = 0;
  var fields = {
    n: document.querySelector('[data-note="n"]'),
    title: document.querySelector('[data-note="title"]'),
    body: document.querySelector('[data-note="body"]')
  };
  function render() {
    stage.className = 'stage ' + (zoom ? 'z' + zoom + ' zoomed' : 'z0');
    document.querySelectorAll('[data-show="idle"]').forEach(function (el) { el.hidden = zoom !== 0; });
    document.querySelectorAll('[data-show="zoom"]').forEach(function (el) { el.hidden = zoom === 0; });
    var note = notes[(zoom || 1) - 1] || {};
    if (fields.n) fields.n.textContent = note.n || '';
    if (fields.title) fields.title.textContent = note.title || '';
    if (fields.body) fields.body.textContent = note.body || '';
  }
  document.querySelectorAll('[data-pick]').forEach(function (btn) {
    btn.addEventListener('click', function () { zoom = Number(btn.getAttribute('data-pick')); render(); });
  });
  document.querySelectorAll('[data-next]').forEach(function (btn) {
    btn.addEventListener('click', function () { zoom = (zoom % notes.length) + 1; render(); });
  });
  document.querySelectorAll('[data-reset]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      zoom = 0; render();
      var first = document.querySelector('[data-pick="1"]');
      if (first) first.focus({ preventScroll: true });
    });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && zoom) { zoom = 0; render(); } });
  render();
})();
