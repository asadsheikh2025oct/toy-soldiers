// ============================================================================
//  controls.js - the phone controls: no long-press "copy", a floating thumb
//  stick in place of the two arrow buttons, game controllers, and the new
//  pause-screen switches. Loaded after game.js.
// ============================================================================
(() => {
  'use strict';
  const stage = document.querySelector('.stage');
  const nextFrame = window.requestAnimationFrame.bind(window);   // the controls keep their own clock

  // ------------------------------------------------- no long-press menus --
  // A held thumb must never select text or open the phone's copy menu. This
  // applies in classic mode too: it is a fault, not a feature.
  for (const ev of ['contextmenu', 'selectstart', 'dragstart']) document.addEventListener(ev, e => e.preventDefault());
  // iPhone starts its selection from the touch itself.
  const stop = e => e.preventDefault();
  document.querySelectorAll('.pad, #game').forEach(el => el.addEventListener('touchstart', stop, { passive: false }));

  if (CLASSIC) return;
  stage.classList.add('over');

  // The opening plays when the title screen is tapped away.
  // A real tap only (e.isTrusted), so a test's made-up events start no story.
  let begun = false;
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, e => {
    if (begun || !e.isTrusted) return;
    begun = true; setTimeout(() => Scenes.opening(), 0);
  });

  // ------------------------------------------------------ the title screen --
  // He marches on the spot while the key in his back turns.
  const art = document.getElementById('hero-art');
  if (art) {
    const g = art.getContext('2d');
    (function march(t) {
      if (!art.isConnected) return;
      g.clearRect(0, 0, art.width, art.height);
      Soldier.sheet.blit(g, 'run' + (1 + Math.floor((t || 0) / 90) % 6), 1, 27, 14);
      requestAnimationFrame(march);
    })(0);
  }

  // -------------------------------------------------------- the switches --
  // Each on the pause screen. `def` is what a fresh phone starts with.
  function sw(id, label, code, def, o) {
    if (store.get('ts-sw-' + id) === null) store.set('ts-sw-' + id, def ? '1' : '0');
    addSwitch(id, label, code, o);
    if (o && o.change) o.change(settings[id]);
  }
  sw('stick', 'Move with', 'KeyM', true, { words: ['thumb stick', 'arrow buttons'], change: on => stage.classList.toggle('stick-on', on) });
  sw('runaim', 'Aim while running', 'KeyN', true, {});
  sw('longspring', 'Long spring (gun)', 'KeyB', true, { change: on => setSpring(on) });
  sw('quick', 'Quick recovery', 'KeyV', true, {});
  sw('easy', 'Easy mode', 'KeyY', false, {});
  sw('ghost', 'Ghost of your best', 'KeyK', true, {});
  sw('near', 'Close view', 'KeyL', true, { change: on => setView(on) });
  addEventListener('resize', () => setView(settings.near));

  // ----------------------------------------------------------- the stick --
  // Put a thumb down anywhere on the left half; slide to move. Up climbs.
  const zone = document.createElement('div'); zone.className = 'stick-zone touch-only';
  zone.setAttribute('aria-label', 'Move: slide your thumb');
  const ring = document.createElement('div'); ring.className = 'stick-ring';
  const knob = document.createElement('i'); ring.appendChild(knob);
  stage.appendChild(zone); stage.appendChild(ring);
  const DEAD = 9, REACH = 40, UP = 24;
  let id = null, ox = 0, oy = 0;
  const stick = { x: 0, y: 0 };
  function home() {
    ring.classList.remove('live'); ring.style.left = ring.style.top = ''; knob.style.transform = '';
  }
  function apply(dx, dy) {
    // Up or down only when the push is mostly that way, so a sloppy run
    // never climbs by accident.
    const vertical = Math.abs(dy) > UP && Math.abs(dy) > Math.abs(dx) * 1.1;
    stick.x = vertical || Math.abs(dx) < DEAD ? 0 : Math.sign(dx);
    stick.y = vertical ? Math.sign(dy) : 0;
    keys.left = stick.x < 0; keys.right = stick.x > 0; keys.down = stick.y > 0;
    if (stick.y >= 0 && jumpByStick) { jumpByStick = false; keys.jump = jumpPad; }
  }
  function release(e) {
    if (e && e.pointerId !== id) return;
    id = null; home(); apply(0, 0); stick.y = 0;
  }
  zone.addEventListener('pointerdown', e => {
    e.preventDefault(); input.touch = true;
    if (paused) { unpause(); return; }
    id = e.pointerId; ox = e.clientX; oy = e.clientY;
    try { zone.setPointerCapture(id); } catch (err) { /* a synthetic event */ }
    ring.style.left = ox + 'px'; ring.style.top = oy + 'px'; ring.classList.add('live');
  });
  zone.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    let dx = e.clientX - ox, dy = e.clientY - oy;
    const d = Math.hypot(dx, dy);
    // The ring follows a thumb that travels, so turning back is immediate.
    if (d > REACH) { ox += dx * (1 - REACH / d); oy += dy * (1 - REACH / d); dx = e.clientX - ox; dy = e.clientY - oy;
                     ring.style.left = ox + 'px'; ring.style.top = oy + 'px'; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    apply(dx, dy);
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(ev, release);
  zone.addEventListener('touchstart', stop, { passive: false });
  addEventListener('blur', () => release());

  // Stick up is a jump press only where there is something to climb, so
  // pushing up in the open never hops.
  let jumpByStick = false, jumpPad = false;
  const jumpBtn = document.querySelector('.pad.jump');
  jumpBtn.addEventListener('pointerdown', () => { jumpPad = true; });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) jumpBtn.addEventListener(ev, () => { jumpPad = false; });

  // ---------------------------------------------------- game controllers --
  // PlayStation and Xbox pads over Bluetooth or a cable: left stick or the
  // four-way pad to move, bottom button jumps (and climbs), the others fire.
  const held = {};
  function padKey(name, on) { if (!!held[name] === on) return; held[name] = on; keys[name] = on; }
  let startWas = false;
  function pollPad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const g = [...pads].find(p => p && p.connected);
    stage.classList.toggle('has-pad', !!g);
    if (!g) { for (const k in held) padKey(k, false); return; }
    const b = i => !!(g.buttons[i] && g.buttons[i].pressed);
    const ax = g.axes[0] || 0, ay = g.axes[1] || 0;
    const up = b(12) || (ay < -0.6 && Math.abs(ax) < 0.5);
    padKey('left', b(14) || ax < -0.35); padKey('right', b(15) || ax > 0.35);
    padKey('down', b(13) || (ay > 0.6 && Math.abs(ax) < 0.5));
    padKey('jump', b(0) || (up && !!climbAt(player)));
    padKey('fire', b(1) || b(2) || b(3) || b(5) || b(7));
    const start = b(9);
    if (start && !startWas) { if (splash && !splash.dataset.gone) launch(); else if (paused) unpause(); else pause(); }
    startWas = start;
    if (b(0) && splash && !splash.dataset.gone) launch();
    if (b(0) && state === 'clear' && outro && outro.t >= OUTRO.end) { reset(); resumeMusic(); }
  }
  (function tickPad() {
    if (id !== null && stick.y < 0 && !paused && state === 'play') {
      if (climbAt(player) || player.climb) { if (!jumpByStick) { jumpByStick = true; keys.jump = true; } }
    }
    pollPad();
    nextFrame(tickPad);
  })();
})();

// On to level 2: the link shows whenever "Play again" does (not in ?classic),
// and tapping a level on the title card must not also start this one.
(() => {
  const next = document.getElementById('next-btn'), again = document.getElementById('again-btn');
  if (typeof CLASSIC !== 'undefined' && CLASSIC) { return; }
  levelMap(document.querySelector('.splash .chips'), 'index');
  // the pause screen offers what the other levels' does
  const menu = document.createElement('div'); menu.className = 'l1-menu';
  menu.innerHTML = '<button class="option" data-do="again">Restart level</button><button class="option" data-do="map">Level map</button>';
  document.querySelector('.stage').appendChild(menu);
  for (const ev of ['pointerdown', 'touchstart', 'keydown']) menu.addEventListener(ev, e => e.stopPropagation());
  menu.addEventListener('click', e => {
    const what = e.target.dataset.do;
    if (what === 'again') { unpause(); reset(); resumeMusic(); document.querySelectorAll('.touch.away').forEach(t => t.classList.remove('away')); }
    else if (what === 'map') location.reload();               // level 1's title card is the map
  });
  for (const a of document.querySelectorAll('#next-btn')) for (const ev of ['pointerdown', 'touchstart', 'keydown']) a.addEventListener(ev, e => e.stopPropagation());
  if (!next || !again) return;
  const match = () => { const on = again.style.display !== 'none'; next.style.display = on ? 'block' : 'none'; again.classList.toggle('paired', on); };
  new MutationObserver(match).observe(again, { attributes: true, attributeFilter: ['style'] });
})();
