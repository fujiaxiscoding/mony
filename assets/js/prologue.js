// Home page prologue: visitor notice -> live 2140 clock -> curtain -> curator's text.
// Shown once per browser session; add ?prologue to the URL to see it again.
(function () {
  var root = document.getElementById('prologue');
  if (!root) return;
  var seen = false;
  try { seen = sessionStorage.getItem('mony-prologue') === '1'; } catch (e) {}
  if (/[?&]prologue/.test(location.search)) seen = false;
  else if (location.hash) seen = true; // arriving at a section link, e.g. back from the installation
  if (seen) { root.parentNode.removeChild(root); return; }

  var html = document.documentElement;
  html.style.overflow = 'hidden';
  var stage = 'notice', clockAt = 0, lastFocus = null;
  function all(sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
  function one(sel) { return root.querySelector(sel); }

  function show(s) {
    stage = s;
    all('[data-pstage]').forEach(function (el) { el.hidden = el.getAttribute('data-pstage') !== s; });
    root.scrollTop = 0;
    var sk = root.querySelector('[data-act="skip"]'); if (sk) sk.hidden = s === 'text';
    if (s === 'clock') clockAt = Date.now();
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function tick() {
    var d = new Date();
    var future = new Date(2140, d.getMonth(), d.getDate());
    var vals = {
      hh: pad(d.getHours()), mm: pad(d.getMinutes()), ss: pad(d.getSeconds()),
      weekday: future.toLocaleDateString('en-US', { weekday: 'long' }),
      dayMonth: d.getDate() + ' ' + d.toLocaleDateString('en-US', { month: 'long' })
    };
    all('[data-c]').forEach(function (el) { el.textContent = vals[el.getAttribute('data-c')]; });
    if (stage === 'clock' && Date.now() - clockAt > 7000) show('text');
  }

  var P = {
    openShirts: ['assets/img/p-shirts.jpg', 'Domestic life · 2140', 'Bio-self-cleaning shirts', 'A figure wrapped in a textured, plant-like fabric, standing between two glowing hourglasses'],
    openSuper: ['assets/img/p-super.jpg', 'Work · 2140', 'Superintelligence-managed financial systems', 'A woman working at a desk surrounded by floating holographic data screens'],
    openVR: ['assets/img/p-vr.jpg', 'Recreation · 2140', 'Immersive sensory experiences', 'A woman looking upward through a glowing transparent visor'],
    openTransit: ['assets/img/p-transit.jpg', 'Transportation · 2140', 'Aerial and elevated transit', 'A sleek train with glowing orange windows gliding over water through a misty city'],
    openOld: ['assets/img/p-installation.jpg', 'New York · 2026', 'An office tower, the Wonder Wheel, a laundromat and South Ferry station', 'Model of New York in 2026: an office building, the Wonder Wheel, Susan Laundromat and South Ferry subway station on a dark floor'],
    openVenice: ['assets/img/lower-manhattan.jpg', 'Former New York City', 'Lower Manhattan, before the water', 'Aerial view of Lower Manhattan at golden hour, with towers crowding the southern tip of the island']
  };
  var panel = one('[data-panel]'), flood = one('[data-flood]');

  function openPanel(k, trigger) {
    var p = P[k];
    var img = one('[data-p="img"]');
    img.src = p[0]; img.alt = p[3];
    one('[data-p="kicker"]').textContent = p[1];
    one('[data-p="title"]').textContent = p[2];
    one('[data-p="label"]').setAttribute('aria-label', p[2]);
    lastFocus = trigger;
    panel.hidden = false;
    var c = panel.querySelector('[aria-label="Close"]');
    if (c) c.focus();
  }
  function back() { if (lastFocus) lastFocus.focus(); lastFocus = null; }
  function leave() {
    try { sessionStorage.setItem('mony-prologue', '1'); } catch (e) {}
    html.style.overflow = '';
    root.parentNode.removeChild(root);
    window.scrollTo(0, 0);
  }

  var act = {
    toClock: function () { show('clock'); },
    toText: function () { show('text'); },
    replay: function () { panel.hidden = true; flood.hidden = true; show('notice'); },
    closePanel: function () { panel.hidden = true; back(); },
    openFlood: function (b) { lastFocus = b; flood.hidden = false; var s = flood.querySelector('[data-act="closeFlood"]'); if (s) s.focus(); },
    closeFlood: function () { flood.hidden = true; back(); },
    enter: leave,
    skip: leave
  };

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var a = b.getAttribute('data-act');
    if (a === 'enter') e.preventDefault();
    if (P[a]) openPanel(a, b);
    else if (act[a]) act[a](b);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !root.parentNode) return;
    if (!panel.hidden) act.closePanel();
    else if (!flood.hidden) act.closeFlood();
  });

  tick();
  setInterval(tick, 1000);
})();
