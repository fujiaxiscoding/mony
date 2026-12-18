// Background music: "Melancholic Music" by Migfus20 (CC BY 4.0, https://freesound.org/s/658125).
// Starts when the visitor enters from the prologue, carries on across the object pages,
// fades out while the Immersive Art Installation is in view, and can be stopped at any time.
(function () {
  var me = document.currentScript;
  var SRC = me && me.getAttribute('data-src');
  if (!SRC) return;
  var KEY = 'mony-music', TKEY = 'mony-music-t', VOL = 0.5;
  function get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  var audio = new Audio(SRC);
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = 0;
  var pref = get(KEY);          // 'on' | 'off' | null (not chosen yet)
  var held = false;             // installation in view
  var seeked = false, waiting = false, fadeId = 0;

  // ---- the button
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'mony-sound';
  btn.innerHTML =
    '<svg class="on" aria-hidden="true" width="18" height="18" viewBox="0 0 18 18"><rect class="b1" x="2" y="5" width="2" height="8"/><rect class="b2" x="6" y="2" width="2" height="14"/><rect class="b3" x="10" y="6" width="2" height="6"/><rect class="b4" x="14" y="3" width="2" height="12"/></svg>' +
    '<svg class="off" aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M2 7h3l4-3v10l-4-3H2z" fill="currentColor" stroke="none"/><path d="M12 6.5l4 5M16 6.5l-4 5"/></svg>';
  var toast = document.createElement('div');
  toast.className = 'mony-sound-toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  document.body.appendChild(btn);

  function playing() { return !audio.paused && audio.volume > 0.01; }
  function render() {
    var on = pref === 'on' && !held;
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? 'Music on. Turn music off' : 'Music off. Turn music on');
    btn.title = on ? 'Turn music off' : 'Turn music on';
  }
  function say(text) {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(say.t);
    say.t = setTimeout(function () { toast.classList.remove('show'); }, 4200);
  }

  function fadeTo(target, ms, done) {
    var id = ++fadeId, from = audio.volume, t0 = performance.now();
    (function step(now) {
      if (id !== fadeId) return;
      var k = Math.min(1, (now - t0) / ms);
      audio.volume = Math.max(0, Math.min(1, from + (target - from) * k));
      if (k < 1) requestAnimationFrame(step); else if (done) done();
    })(t0);
  }
  function stop(ms) { fadeTo(0, ms || 800, function () { audio.pause(); }); }
  function start() {
    if (pref !== 'on' || held) return;
    if (!seeked) {
      seeked = true;
      var t = parseFloat(get(TKEY));
      if (t > 0) { try { audio.currentTime = t; } catch (e) {} }
    }
    var p = audio.play();
    if (p && p.then) p.then(function () { fadeTo(VOL, 1800); }).catch(waitForGesture);
    else fadeTo(VOL, 1800);
  }
  // A new page may not be allowed to play sound until the visitor touches it.
  function waitForGesture() {
    if (waiting) return;
    waiting = true;
    function go(e) {
      if (e && e.target && e.target.closest && e.target.closest('.mony-sound')) return;
      waiting = false;
      ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.removeEventListener(ev, go, true); });
      start();
    }
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, go, true); });
  }

  btn.addEventListener('click', function () {
    if (pref === 'on' && !held) { pref = 'off'; put(KEY, 'off'); stop(); say('Music off'); }
    else { pref = 'on'; put(KEY, 'on'); held = false; start(); say('Now playing: “Melancholic Music” by Migfus20'); }
    render();
  });

  setInterval(function () { if (!audio.paused) put(TKEY, String(audio.currentTime)); }, 1000);
  window.addEventListener('pagehide', function () { if (!audio.paused) put(TKEY, String(audio.currentTime)); });

  // Fade out while the installation is on screen; it has its own sound.
  var inst = document.getElementById('installation');
  if (inst && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var e = entries[0], inView = e.isIntersecting && e.intersectionRatio >= 0.2;
      if (inView && !held) { held = true; if (!audio.paused) stop(1600); render(); }
      else if (!inView && held) { held = false; render(); start(); }
    }, { threshold: [0, 0.2, 0.5] }).observe(inst);
  }

  // The prologue calls these from its buttons (a click, so the browser allows sound).
  window.MONY_MUSIC = {
    start: function () { pref = 'on'; put(KEY, 'on'); render(); start(); say('Now playing: “Melancholic Music” by Migfus20'); },
    off: function () { pref = 'off'; put(KEY, 'off'); render(); stop(); }
  };

  render();
  if (pref === 'on') start();
})();
