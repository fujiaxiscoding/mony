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
  html.classList.add('prologue-on', 'notice-on');
  var stage = 'notice', clockAt = 0, lastFocus = null;
  function all(sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
  function one(sel) { return root.querySelector(sel); }

  function show(s) {
    stage = s;
    html.classList.toggle('notice-on', s === 'notice');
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
    shirts: ['assets/img/p-shirts.jpg', 'Domestic life · 2140', 'Bio-self-cleaning shirts', 'A figure wrapped in a textured, plant-like fabric, standing between two glowing hourglasses'],
    sup: ['assets/img/p-super.jpg', 'Work · 2140', 'Superintelligence-managed financial systems', 'A woman working at a desk surrounded by floating holographic data screens'],
    vr: ['assets/img/p-vr.jpg', 'Recreation · 2140', 'Immersive sensory experiences', 'A woman looking upward through a glowing transparent visor'],
    transit: ['assets/img/p-transit.jpg', 'Transportation · 2140', 'Aerial and elevated transit', 'A sleek train with glowing orange windows gliding over water through a misty city'],
    old: ['assets/img/p-installation.jpg', 'New York · 2026', 'An office tower, the Wonder Wheel, a laundromat and South Ferry station', 'Model of New York in 2026: an office building, the Wonder Wheel, Susan Laundromat and South Ferry subway station on a dark floor'],
    venice: ['assets/img/lower-manhattan.jpg', 'Former New York City', 'Lower Manhattan, before the water', 'Aerial view of Lower Manhattan at golden hour, with towers crowding the southern tip of the island']
  };
  var panel = one('[data-panel]'), flood = one('[data-flood]'), peek = one('[data-peek]'), floodFull = one('[data-flood-full]');
  function canHover() { try { return window.matchMedia('(hover: hover) and (pointer: fine)').matches; } catch (e) { return false; } }
  function place(x, y) {
    var W = window.innerWidth, H = window.innerHeight, w = 340, h = 300;
    var lx = x + 24; if (lx + w > W - 16) lx = x - w - 24; if (lx < 16) lx = 16;
    var ty = Math.max(16, Math.min(y - h / 2, H - h - 16));
    peek.firstElementChild.style.left = Math.round(lx) + 'px';
    peek.firstElementChild.style.top = Math.round(ty) + 'px';
  }
  function showPeek(k, x, y) {
    if (k === 'flood') { floodFull.hidden = true; flood.style.pointerEvents = 'none'; flood.firstElementChild.style.pointerEvents = 'none'; flood.hidden = false; return; }
    var p = P[k];
    var img = peek.querySelector('[data-k="img"]');
    if (img.getAttribute('src') !== p[0]) img.src = p[0];
    img.alt = p[3];
    peek.querySelector('[data-k="kicker"]').textContent = p[1];
    peek.querySelector('[data-k="title"]').textContent = p[2];
    place(x, y);
    peek.hidden = false;
  }
  function hidePeek() {
    peek.hidden = true;
    if (!flood.hidden && floodFull.hidden) flood.hidden = true;
  }
  var hovering = null;
  root.addEventListener('mouseover', function (e) {
    var t = e.target.closest('[data-term]');
    if (!t || t === hovering || !canHover()) return;
    hovering = t; showPeek(t.getAttribute('data-term'), e.clientX, e.clientY);
  });
  root.addEventListener('mousemove', function (e) { if (hovering && !peek.hidden) place(e.clientX, e.clientY); });
  root.addEventListener('mouseout', function (e) {
    if (!hovering) return;
    if (e.relatedTarget && hovering.contains(e.relatedTarget)) return;
    hovering = null; hidePeek();
  });
  root.addEventListener('focusin', function (e) {
    var t = e.target.closest && e.target.closest('[data-term]');
    if (!t || t.getAttribute('data-term') === 'flood') return;
    var r = t.getBoundingClientRect(); showPeek(t.getAttribute('data-term'), r.right, r.top + r.height / 2);
  });
  root.addEventListener('focusout', function (e) { if (e.target.closest && e.target.closest('[data-term]')) hidePeek(); });

  function openPanel(k, trigger) {
    var p = P[k];
    var img = one('[data-p="img"]');
    img.src = p[0]; img.alt = p[3];
    one('[data-p="kicker"]').textContent = p[1];
    one('[data-p="title"]').textContent = p[2];
    one('[data-p="label"]').setAttribute('aria-label', p[2]);
    lastFocus = trigger;
    panel.hidden = false;
    html.classList.add('panel-open');
    var c = panel.querySelector('[aria-label="Close"]');
    if (c) c.focus();
  }
  function back() { if (lastFocus) lastFocus.focus(); lastFocus = null; }
  function leave() {
    try { sessionStorage.setItem('mony-prologue', '1'); } catch (e) {}
    html.style.overflow = '';
    html.classList.remove('prologue-on', 'panel-open', 'notice-on');
    root.parentNode.removeChild(root);
    window.scrollTo(0, 0);
  }

  var act = {
    toClock: function () { if (window.MONY_MUSIC) window.MONY_MUSIC.start(); show('clock'); },
    toClockQuiet: function () { if (window.MONY_MUSIC) window.MONY_MUSIC.off(); show('clock'); },
    toText: function () { show('text'); },
    replay: function () { panel.hidden = true; html.classList.remove('panel-open'); flood.hidden = true; show('notice'); },
    closePanel: function () { panel.hidden = true; html.classList.remove('panel-open'); back(); },
    closeFlood: function () { flood.hidden = true; back(); },
    enter: leave,
    skip: leave
  };

  root.addEventListener('click', function (e) {
    var t = e.target.closest('[data-term]');
    if (t) {
      if (canHover() && e.detail !== 0) return;
      var k = t.getAttribute('data-term');
      peek.hidden = true; hovering = null;
      if (k === 'flood') {
        lastFocus = t; floodFull.hidden = false; flood.style.pointerEvents = 'auto'; flood.firstElementChild.style.pointerEvents = '';
        flood.hidden = false; var sf = flood.querySelector('[data-act="closeFlood"]'); if (sf) sf.focus();
      } else openPanel(k, t);
      return;
    }
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var a = b.getAttribute('data-act');
    if (a === 'enter') e.preventDefault();
    if (act[a]) act[a](b);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !root.parentNode) return;
    if (!panel.hidden) act.closePanel();
    else if (!flood.hidden) act.closeFlood();
  });

  tick();
  setInterval(tick, 1000);
})();
