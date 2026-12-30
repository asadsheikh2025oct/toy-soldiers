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
    if (begun || !e.isTrusted || (e.target && e.target.closest && e.target.closest('a'))) return;
    begun = true; setTimeout(() => Scenes.opening(), 0);
  });

  // ------------------------------------------------------ the title screen --
  // The bedroom at night behind the title, like a title card. The sides carry
  // the picture: the middle belongs to the map of the house.
  const art = document.getElementById('title-art');
  if (art) {
    const g = art.getContext('2d'), W = 480, FLOOR = 214;
    const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const disc = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    function paint(t) {
      box(0, 0, W, FLOOR, '#3b3a5c');
      for (let x = 0; x < W; x += 22) box(x, 0, 9, FLOOR, '#42416a');
      // the window: moon, a few stars, curtains breathing
      box(20, 40, 82, 96, '#2a2a40'); box(24, 44, 74, 88, '#1c2a55');
      disc(76, 66, 12, '#f1e9c8'); disc(70, 62, 10, '#1c2a55');
      for (const [x, y] of [[34, 56], [48, 88], [88, 104], [40, 116]]) box(x, y, 2, 2, '#c9d2e3');
      box(60, 44, 2, 88, '#2a2a40'); box(24, 86, 74, 2, '#2a2a40'); box(12, 34, 98, 3, '#c59a30'); box(18, 136, 86, 4, '#6a5670');
      for (let y = 37; y < 146; y += 4) {
        const sway = Math.sin(t * 1.1 + y / 30) * (y / 146) * 3, w = y > 96 && y < 108 ? 10 : 16 + Math.abs(y - 102) / 9;
        box(12 + sway, y, w, 4, '#7c567e'); box(16 + sway, y, 3, 4, '#6d4a70'); box(110 - w + sway, y, w, 4, '#7c567e'); box(104 - w / 2 + sway, y, 3, 4, '#6d4a70');
      }
      // paper stars on their threads
      [[392, 46, '#ffd36e'], [420, 66, '#8fd0c8'], [448, 52, '#ff9a80']].forEach(([x, y, c], i) => {
        const dx = Math.sin(t * 1.5 + i * 2) * 3;
        box(x, 0, 1, y - 4, 'rgba(230,225,245,0.3)'); box(x + dx - 1, y - 4, 3, 9, c); box(x + dx - 4, y - 1, 9, 3, c); box(x + dx - 2, y - 2, 5, 5, c);
      });
      // the bed, and what is under it
      box(352, 130, 128, 34, '#7a4a66'); box(352, 162, 128, 5, '#8e5c78'); box(440, 106, 40, 28, '#4a2e38'); box(408, 118, 40, 14, '#e8dcc2');
      box(352, 167, 128, 7, '#4a2e38'); box(358, 174, 122, FLOOR - 174, '#0d0a14'); box(352, 174, 8, FLOOR - 174, '#4a2e38');
      if (t % 2.6 > 0.14) for (const x of [392, 414]) { box(x - 3, 188, 12, 8, 'rgba(200,30,46,0.28)'); box(x, 190, 5, 4, '#ff3348'); }
      // the boards
      box(0, FLOOR, W, 270 - FLOOR, '#8a5c36'); box(0, FLOOR, W, 2, '#b07c4c');
      for (let y = FLOOR + 14; y < 270; y += 14) box(0, y, W, 1, '#6b4628');
      for (let x = 30; x < W; x += 76) box(x, FLOOR + 2, 1, 270 - FLOOR, '#6b4628');
      // the toy box, lid back
      box(108, FLOOR - 32, 46, 32, '#a8433a'); box(111, FLOOR - 29, 40, 26, '#c2564a'); box(123, FLOOR - 21, 16, 12, '#e8d6ae');
      box(104, FLOOR - 58, 7, 28, '#8a332b');
      // a warm pool of lamplight, then the soldier marching in it
      const lamp = g.createRadialGradient(64, FLOOR - 20, 6, 64, FLOOR - 20, 90);
      lamp.addColorStop(0, 'rgba(255,200,110,0.30)'); lamp.addColorStop(1, 'rgba(255,200,110,0)');
      g.fillStyle = lamp; g.fillRect(0, FLOOR - 110, 180, 140);
      g.fillStyle = 'rgba(10,6,16,0.35)'; g.beginPath(); g.ellipse(68, FLOOR, 24, 4, 0, 0, 7); g.fill();
      g.save(); g.imageSmoothingEnabled = false; g.translate(68, FLOOR); g.scale(2, 2);
      Soldier.sheet.blit(g, 'run' + (1 + Math.floor(t * 11) % 6), 1, -Math.round(Soldier.box.w / 2), -Soldier.box.h);
      g.restore();
      box(0, 0, W, 270, 'rgba(8,8,22,0.16)');
    }
    paint(0);
    (function march(ms) {
      if (!art.isConnected) return;
      paint((ms || 0) / 1000);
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
  let id = null, ox = 0, oy = 0, far = 0, going = 0;       // going: the way he last ran under this thumb; far: how far over it went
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
    id = e.pointerId; going = 0; ox = far = e.clientX; oy = e.clientY;
    try { zone.setPointerCapture(id); } catch (err) { /* a synthetic event */ }
    ring.style.left = ox + 'px'; ring.style.top = oy + 'px'; ring.classList.add('live');
  });
  zone.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    // Twelve pixels back the other way turns him round, however far over the
    // thumb was (REVIEW-FABLE bug 8: it took about fifty).
    const x = e.clientX;
    if (!going) far = x;
    else {
      far = going > 0 ? Math.max(far, x) : Math.min(far, x);
      if ((far - x) * going >= 12) { ox = x + going * 20; far = x; going = -going; ring.style.left = ox + 'px'; }
    }
    let dx = e.clientX - ox, dy = e.clientY - oy;
    const d = Math.hypot(dx, dy);
    // The ring follows a thumb that travels, so turning back is immediate.
    if (d > REACH) { ox += dx * (1 - REACH / d); oy += dy * (1 - REACH / d); dx = e.clientX - ox; dy = e.clientY - oy;
                     ring.style.left = ox + 'px'; ring.style.top = oy + 'px'; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    apply(dx, dy);
    if (stick.x) going = stick.x;
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(ev, release);
  zone.addEventListener('touchstart', stop, { passive: false });
  addEventListener('blur', () => release());

  // Stick up is a jump press only where there is something to climb, so
  // pushing up in the open never hops.
  let jumpByStick = false, jumpPad = false;

  // ------------------------------------------ one thumb, both buttons ----
  // Laid across the gap it presses fire and jump; slid from fire onto jump it
  // jumps with the gun still going. Fire holds until the thumb lifts, jump
  // while the thumb is on it. game.js handles the plain press of each button
  // first; this adds the rest, and has the last word. (engine.js has the same.)
  const pads = [...document.querySelectorAll('.pad')].map(el => ({ el, k: el.dataset.key, side: el.parentElement }));
  const thumbs = new Map(), pressed = new Set(), leftSide = document.querySelector('.touch.left');
  function press() {
    const now = new Set(); for (const t of thumbs.values()) for (const k of t.on) now.add(k);
    for (const q of pads) {
      const on = now.has(q.k);
      if (on || pressed.has(q.k)) { keys[q.k] = on; q.el.classList.toggle('down', on); }
      if (on) pressed.add(q.k); else pressed.delete(q.k);
    }
    jumpPad = now.has('jump');
  }
  function feel(t, e) {
    const x = e.clientX, y = e.clientY, r = Math.max(12, Math.min(24, Math.max(e.width || 0, e.height || 0) / 2)), on = new Set();
    for (const q of pads) {
      if (q.side !== t.side) continue;
      const a = q.el.getBoundingClientRect(), f = (q.el.firstElementChild || q.el).getBoundingClientRect();
      if (x >= a.left && x < a.right && y >= a.top && y < a.bottom) on.add(q.k);
      else if (t.side !== leftSide && x + r > f.left && x - r < f.right && y + r > f.top && y - r < f.bottom) on.add(q.k);
    }
    if (!on.size) return;                                   // slid off everything: as it was
    if (t.on.has('fire')) on.add('fire');
    t.on = on;
  }
  for (const { el, side, k } of pads) {
    // a tap that ends a pause presses nothing, so ask before game.js ends it
    let wasPaused = false;
    el.addEventListener('pointerdown', () => { wasPaused = paused; }, true);
    el.addEventListener('pointerdown', e => { if (wasPaused || paused) return; const t = { side, on: new Set([k]) }; thumbs.set(e.pointerId, t); if (e.isTrusted) feel(t, e); press(); });
    el.addEventListener('pointermove', e => { const t = thumbs.get(e.pointerId); if (t) { feel(t, e); press(); } });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(ev, e => { thumbs.delete(e.pointerId); press(); });
  }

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
  let counted = false;
  (function tickPad() {
    if (paused && thumbs.size) { thumbs.clear(); press(); }
    // the toys stopped in level 1 count towards the last card's total
    if (state !== 'clear') counted = false;
    else if (!counted) {
      counted = true; store.set('ts-freed', String((+store.get('ts-freed') || 0) + stats.kills));
      // "Continue" on the title screen: finishing level 1 points it at the Bookcase. Only
      // starting level 1 moves nothing, so a tap on the title never loses where he had got to.
      const last = store.get('ts-last'); if (!last || last === 'index.html') store.set('ts-last', 'level2.html');
    }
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
  const chips = document.querySelector('.splash .chips');
  if (chips) chips.appendChild(HouseMap.build('bedroom'));
  // the pause screen, laid out as the other levels' is: the buttons they
  // have, then level 1's own switches
  const menu = document.createElement('div'); menu.className = 'l1-menu';
  menu.innerHTML = '<h2>PAUSED</h2><div class="l1-row"><button class="main" data-do="on">Resume</button><button data-do="again">Restart level</button><button data-do="map">Level map</button></div>';
  const options = document.getElementById('options');
  if (options) menu.appendChild(options);
  document.querySelector('.stage').appendChild(menu);
  for (const ev of ['pointerdown', 'touchstart', 'keydown']) menu.addEventListener(ev, e => e.stopPropagation());
  // only a tap that began on the dark itself goes on
  let onDark = false;
  menu.addEventListener('pointerdown', e => { onDark = e.target === menu; });
  menu.addEventListener('click', e => {
    const what = e.target.dataset.do;
    if (what === 'on' || (e.target === menu && onDark)) unpause();
    else if (what === 'again') { unpause(); reset(); resumeMusic(); document.querySelectorAll('.touch.away').forEach(t => t.classList.remove('away')); }
    else if (what === 'map') location.reload();               // level 1's title card is the map
  });
  for (const a of document.querySelectorAll('#next-btn')) for (const ev of ['pointerdown', 'touchstart', 'keydown']) a.addEventListener(ev, e => e.stopPropagation());
  if (!next || !again) return;
  const match = () => { const on = again.style.display !== 'none'; next.style.display = on ? 'block' : 'none'; again.classList.toggle('paired', on); };
  new MutationObserver(match).observe(again, { attributes: true, attributeFilter: ['style'] });
})();
