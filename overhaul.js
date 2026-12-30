// ============================================================================
//  overhaul.js - the level 1 overhaul: the closer view, light and life in the
//  room, the hero's weight, the wind-up bird, the block tower, the three brass
//  buttons, the ghost of your best run and the clear screen's level strip.
//
//  Loaded before game.js. It only DEFINES things; game.js calls them, so every
//  game global used here (ctx, cam, player, ...) exists by the time it runs.
//  `?classic` in the address turns the whole overhaul off and gives back the
//  level as it was, which is what the older test files measure.
// ============================================================================

const CLASSIC = (() => {
  const re = /[?&]classic\b/;
  try { return re.test(location.search) || (window !== parent && re.test(parent.location.search)); }
  catch (e) { return re.test(location.search); }
})();

// ------------------------------------------------------------------ view ----
// The part of the 640x360 world the screen shows. Closer: 270 rows high, and
// on a long phone screen wider than 16:9 so there are no black side bars.
// VTOP is how far below the old frame's top the new one starts, so the floor
// line stays where the pads expect it.
if (!CLASSIC) { RunV2.apply(); ToyMoves.apply(); }

const View = { w: 640, h: 360, top: 0 };
function setView(near) {
  if (near) {
    const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    const aspect = Math.max(innerWidth, innerHeight) / Math.max(1, Math.min(innerWidth, innerHeight));
    View.h = 270;
    View.w = touch ? Math.max(480, Math.min(586, Math.round(135 * aspect) * 2)) : 480;
    View.top = 80;
  } else { View.w = 640; View.h = 360; View.top = 0; }
  const c = document.getElementById('game');
  if (c.width !== View.w || c.height !== View.h) {
    c.width = View.w; c.height = View.h;
    c.getContext('2d').imageSmoothingEnabled = false;   // a resize forgets it
  }
  document.documentElement.style.setProperty('--aspect', (View.w / View.h).toFixed(4));
}

const Over = (() => {
  'use strict';
  const on = () => !CLASSIC;

  // ---------------------------------------------------------------- light --
  let pool = null;
  function lamps() {
    if (!pool) {
      pool = document.createElement('canvas'); pool.width = 360; pool.height = 360;
      const g = pool.getContext('2d'), r = g.createRadialGradient(180, 170, 8, 180, 170, 180);
      r.addColorStop(0, 'rgba(255,196,112,0.30)'); r.addColorStop(0.55, 'rgba(255,178,100,0.12)'); r.addColorStop(1, 'rgba(255,170,90,0)');
      g.fillStyle = r; g.fillRect(0, 0, 360, 360);
    }
    return pool;
  }
  // Behind the play: a wash that lifts the room, warm pools along it, and a
  // passing car's headlights now and then.
  function back() {
    if (!on()) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = 'rgba(96,84,120,0.20)'; ctx.fillRect(0, 0, View.w, View.h);
    const f = 0.8, step = 520;
    for (let x = 260 - (cam.x * f) % step - step; x < View.w + 200; x += step) ctx.drawImage(lamps(), Math.round(x - 180), Math.round(-cam.y * f - View.top));
    const t = stats.time % 17;
    if (t > 12 && t < 14.4) {
      const x = ((t - 12) / 2.4) * (View.w + 260) - 180;
      ctx.fillStyle = 'rgba(170,190,255,0.10)';
      for (const [dx, w] of [[0, 26], [40, 12]]) {
        ctx.beginPath(); ctx.moveTo(x + dx, 0); ctx.lineTo(x + dx + w, 0); ctx.lineTo(x + dx + w + 70, View.h - 50); ctx.lineTo(x + dx + 70, View.h - 50); ctx.fill();
      }
    }
    ctx.restore();
    clocks();
  }
  // A wall clock with a swinging pendulum, on the far wall.
  function clocks() {
    for (const at of [420, 1500, 2700]) {
      const x = Math.round(at - cam.x * 0.6), y = Math.round(128 - cam.y * 0.6 - View.top);
      if (x < -30 || x > View.w + 30) continue;
      ctx.fillStyle = '#5a3b33'; ctx.fillRect(x - 12, y - 14, 24, 28); ctx.fillRect(x - 8, y + 14, 16, 26);
      ctx.fillStyle = '#c59a30'; ctx.fillRect(x - 10, y - 9, 20, 18); ctx.fillRect(x - 7, y - 12, 14, 24);
      ctx.fillStyle = '#e9ddc0'; ctx.fillRect(x - 8, y - 8, 17, 16); ctx.fillRect(x - 6, y - 10, 13, 20);
      ctx.fillStyle = '#6b5a48'; ctx.fillRect(x, y - 9, 1, 2); ctx.fillRect(x, y + 7, 1, 2); ctx.fillRect(x - 7, y - 1, 2, 1); ctx.fillRect(x + 6, y - 1, 2, 1);
      ctx.fillStyle = '#2a2230';
      ctx.fillRect(x, y - 8, 1, 7); const a = Math.floor(stats.time) % 4;
      ctx.fillRect(x + (a === 1 ? 1 : a === 3 ? -5 : 0), y - 1 + (a === 0 ? -5 : a === 2 ? 1 : 0), a % 2 ? 5 : 1, a % 2 ? 1 : 5);
      const sw = Math.round(Math.sin(stats.time * Math.PI) * 5);
      ctx.fillStyle = '#c59a30'; ctx.fillRect(x + Math.round(sw / 2), y + 16, 1, 12); ctx.fillRect(x + sw - 3, y + 28, 6, 6);
    }
  }
  // In front of everything in the world: dust turning in the lamp light.
  function motes() {
    if (!on()) return;
    ctx.fillStyle = 'rgba(255,232,190,0.55)';
    for (let i = 0; i < 26; i++) {
      const x = ((i * 137 + stats.time * (3 + i % 5) - cam.x * (0.9 + (i % 3) * 0.1)) % (View.w + 40) + View.w + 40) % (View.w + 40) - 20;
      const y = ((i * 71 + stats.time * (2 + i % 4)) % (View.h - 60)) + Math.sin(stats.time + i) * 4;
      ctx.globalAlpha = 0.25 + 0.3 * Math.abs(Math.sin(stats.time * 0.7 + i));
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  // ------------------------------------------------------------- outlines --
  // A one pixel rim round each character so it stands off the room: dark for
  // the hero and the toy he rescues, hot for everything that can hurt him.
  function outlines() {
    if (!on()) return;
    Soldier.sheet.rim = 'rgba(16,10,22,0.9)';
    for (const S of [Rusty.sheet, Mouse.sheet, Jack.sheet]) S.rim = 'rgba(255,128,84,0.85)';
  }

  // ----------------------------------------------------------- hero weight --
  // Drawing only: a stretch off the floor, a squash on landing, a skid puff
  // on a turn. Nothing here moves his box or delays a button.
  const hero = { ground: true, face: 1, stretch: 0, squash: 0, vy: 0, step: 0 };
  function heroStep(dt) {
    hero.stretch = Math.max(0, hero.stretch - dt); hero.squash = Math.max(0, hero.squash - dt);
    const p = player, grounded = p.onGround || Math.abs(p.vy) < 40;
    if (hero.ground && !grounded && p.vy < -150) hero.stretch = 0.12;
    if (!hero.ground && p.onGround && hero.vy > 190) {
      hero.squash = 0.14; const n = Math.min(10, Math.round(hero.vy / 50));
      Fx.dust(p.x + p.w / 2 - 8, p.y + p.h - 2, n / 2, '#cbb9a4', 0.7); Fx.dust(p.x + p.w / 2 + 8, p.y + p.h - 2, n / 2, '#cbb9a4', 0.7);
    }
    if (p.onGround && p.vx && p.facing !== hero.face) Fx.dust(p.x + p.w / 2 + p.facing * 6, p.y + p.h - 2, 6, '#cbb9a4', 0.9);
    if (p.onGround && p.vx) { hero.step += dt; if (hero.step > 0.22) { hero.step = 0; Fx.dust(p.x + p.w / 2 - p.facing * 7, p.y + p.h - 1, 1, '#a8978a', 0.5); } }
    hero.ground = grounded; hero.face = p.facing; if (!p.onGround) hero.vy = p.vy;
  }
  function heroShape() {
    const sx = 1, sy = 1;
    if (!on() || player.climb || player.down > 0) return { sx, sy };
    if (hero.squash > 0) { const k = hero.squash / 0.14; return { sx: 1 + 0.16 * k, sy: 1 - 0.14 * k }; }
    if (hero.stretch > 0) { const k = hero.stretch / 0.12; return { sx: 1 - 0.10 * k, sy: 1 + 0.12 * k }; }
    return { sx, sy };
  }

  // ------------------------------------------------------------ toy tells --
  // A mark over any toy about to attack, so it can be seen on a small screen.
  function tells() {
    if (!on()) return;
    for (const e of enemies) {
      if (!e.alive || e.kind === 'b') continue;                 // the carousel gives no warning, by decision
      if (!(e.wind > 0 || e.gather > 0 || e.state === 'judder' || e.tell > 0)) continue;
      const x = Math.round(e.x + e.w / 2), y = Math.round(e.y - (e.kind === 'v' ? 23 : 14) - (Math.floor(stats.time * 12) % 2));
      ctx.fillStyle = '#1a1020'; ctx.fillRect(x - 3, y - 1, 6, 13);
      ctx.fillStyle = '#ffdf4a'; ctx.fillRect(x - 2, y, 4, 7); ctx.fillRect(x - 2, y + 8, 4, 3);
    }
  }
  // What a hit throws off, over and above the flash.
  function struck(e, dir) {
    if (!on()) return;
    const x = e.x + e.w / 2, y = e.y + e.h * 0.3;
    Fx.shards(x, y, 5, ['#ffe9a8', '#ffb45e', '#c9a98f'], 0.7, { w: 6, h: 6 });
    if (e.kind === 't' && !e.hatless) { e.hatless = true; Fx.cog(x, e.y + 2, dir, '#7a5340'); Fx.shards(x, e.y + 2, 6, ['#6d4833', '#9a6b4f'], 1, { w: 8, h: 4 }); }
  }

  // ------------------------------------------------------- the wind-up bird --
  // The one new toy: it hovers, bobbing, shows its mark, dives at where he
  // stands, and climbs back. One shot stops it. It never leaves its beat.
  const BIRD_AT = [68, 172, 262];                       // columns
  const TELL = 0.55, DIVE_V = 215, REST = 1.7, HOVER = 13 * 20 - 68;       // (TILE is game.js's, not loaded yet)
  function birds() {
    return BIRD_AT.map(c => ({ kind: 'v', x: c * TILE, y: HOVER, w: 18, h: 12, hp: 1, alive: true, dir: -1, hurt: 0, kx: 0,
      knock: 0, t: c % 7, cool: 1, tell: 0, mode: 'hover', hx: c * TILE, hy: HOVER, tx: 0, ty: 0, wind: 0, state: 'bird' }));
  }
  function stepBird(e, dt) {
    if (!onScreen(e, 40)) { e.mode = 'hover'; e.x = e.hx; e.y = e.hy; e.tell = 0; e.hurt = 0; return; }
    e.t += dt; if (e.hurt > 0) e.hurt -= dt;
    const dx = cx(player) - cx(e);
    if (e.mode === 'hover') {
      e.dir = Math.sign(dx) || e.dir; e.y = e.hy + Math.sin(e.t * 3) * 4; e.cool -= dt;
      if (e.cool <= 0 && grace <= 0 && player.down <= 0 && Math.abs(dx) < 170) { e.mode = 'tell'; e.tell = TELL; More.sound('chirp'); }
    } else if (e.mode === 'tell') {
      e.tell -= dt;
      if (e.tell <= 0) { e.mode = 'dive'; e.tx = cx(player) - e.w / 2; e.ty = Math.min(GROUND_ROW * TILE - e.h - 2, cy(player) - e.h / 2); }
    } else {
      const tx = e.mode === 'dive' ? e.tx : e.hx, ty = e.mode === 'dive' ? e.ty : e.hy;
      const ddx = tx - e.x, ddy = ty - e.y, d = Math.hypot(ddx, ddy), v = (e.mode === 'dive' ? DIVE_V : 110) * dt;
      if (d <= v) { e.x = tx; e.y = ty; if (e.mode === 'dive') e.mode = 'back'; else { e.mode = 'hover'; e.cool = REST; } }
      else { e.x += ddx / d * v; e.y += ddy / d * v; }
    }
    if (hit(player, e) && player.down <= 0 && grace <= 0) { unwind(12, cx(e)); if (e.mode === 'dive') e.mode = 'back'; }
  }
  // A tin songbird, drawn from rows of pixels like the rest of the toys:
  // o outline, b body, l light, c cream breast, y beak, e eye, g brass key.
  const BIRD = [
    '..........ooooo.....',
    '.........obblllo....',
    '.........oblleebo...',
    'oo.......obblleboyyy',
    'obo...ooooobbbboyy..',
    'obbooobbbbbbbbbo....',
    '.obbbbbbbbbbbcco....',
    '..oobbbbbbbcccco....',
    '....oobbbcccccoo....',
    '......ooooooooo.....',
    '.........o..o.......',
    '........oo.oo.......',
  ];
  const WING_UP   = ['..oo......', '..olo.....', '..ollo....', '...ollo...', '...olllo..', '....ooooo.'];
  const WING_DOWN = ['....ooooo.', '...olllo..', '...ollo...', '..ollo....', '..olo.....', '..oo......'];
  const WING_MID  = ['..........', '..........', '.ooooooo..', 'ollllllo..', '.oooooooo.', '..........'];
  const WING_BACK = ['..........', 'oo........', 'ollooo....', '.ooollooo.', '....ooolo.', '.......oo.'];
  const WINGS = [[WING_UP, 6], [WING_DOWN, 12], [WING_MID, 9], [WING_BACK, 7]];
  const INK = { o: '#1a1020', b: '#2f86a8', l: '#6fd0e0', c: '#f1e3bc', y: '#ffb52e', e: '#1a1020', g: '#f3c94e' };
  const birdArt = new Map();
  function bake(flap, flash, rim) {
    const key = `${flap}${flash}`;
    if (!birdArt.has(key)) {
      const c = document.createElement('canvas'); c.width = 24; c.height = 22;
      const g = c.getContext('2d');
      const put = (rows, ox, oy) => rows.forEach((row, y) => [...row].forEach((ch, x) => {
        if (ch !== '.') { g.fillStyle = flash && ch !== 'o' ? '#fff' : INK[ch]; g.fillRect(ox + x, oy + y, 1, 1); }
      }));
      put(BIRD, 2, 6);
      put(['.ggg.ggg', 'g..ggg.g', '.ggg.ggg', '...gg...'], 3, 6);        // the key in its back
      put(WINGS[flap][0], 5, WINGS[flap][1]);
      const r = document.createElement('canvas'); r.width = 24; r.height = 22;
      const h = r.getContext('2d');
      for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) h.drawImage(c, x, y);
      h.globalCompositeOperation = 'source-in'; h.fillStyle = rim; h.fillRect(0, 0, 24, 22);
      h.globalCompositeOperation = 'source-over'; h.drawImage(c, 0, 0);
      birdArt.set(key, r);
    }
    return birdArt.get(key);
  }
  function drawBirdAt(x, y, dir, flap, flash, dead) {
    ctx.save(); ctx.translate(x + 9, y + 6); ctx.scale(dir < 0 ? -1 : 1, dead ? -1 : 1);
    ctx.drawImage(bake(dead ? 0 : flap, flash ? 1 : 0, 'rgba(255,128,84,0.9)'), -12, -13);
    ctx.restore();
  }
  // up, level, down, level as it hovers; wings swept back for the swoop
  function drawBird(e) {
    const flap = e.mode === 'dive' ? 3 : [0, 2, 1, 2][Math.floor(e.t * (e.mode === 'tell' ? 26 : 11)) % 4];
    ctx.save();
    if (e.mode === 'dive') {                              // nose down the way it is going
      const x = e.x + 9, y = e.y + 6;
      ctx.translate(x, y); ctx.rotate(e.dir * Math.min(0.7, Math.atan2(e.ty - e.y, Math.abs(e.tx - e.x) + 1))); ctx.translate(-x, -y);
    }
    drawBirdAt(Math.round(e.x), Math.round(e.y), e.dir, flap, e.hurt > 0, false);
    ctx.restore();
  }
  // A stopped bird drops and stays on the boards with the other broken toys.
  let fallen = [];
  function birdFall(e, away) { fallen.push({ x: e.x, y: e.y, vx: away * 60, vy: -80, dir: e.dir }); }
  function stepFallen(dt) {
    for (const f of fallen) {
      const floor = GROUND_ROW * TILE - 9;
      if (f.y >= floor) continue;
      f.vy += GRAV * 0.6 * dt; f.x += f.vx * dt; f.y = Math.min(floor, f.y + f.vy * dt);
      if (f.y >= floor) Fx.dust(f.x + 9, f.y + 8, 5, '#cbb9a4', 0.8);
    }
  }

  // ------------------------------------------------------- the block tower --
  // Shoot its foot twice and it goes over onto whatever stands beside it.
  const TOWER_COL = 254;
  let tower;
  const TOW = () => ({ x: TOWER_COL * TILE, y: GROUND_ROW * TILE - 72, w: 16, h: 72, hp: 2, fall: -1, done: false });
  function towerStep(dt) {
    if (tower.done) return;
    if (tower.fall < 0) {
      for (const b of bullets) if (b.life > 0 && hit(b, tower)) {
        b.life = 0; tower.hp--; Fx.spark(tower.x, b.y, -1, 0); Sfx.bossTink();
        if (tower.hp <= 0) { tower.fall = 0; tower.dir = Math.sign(b.vx) || 1; say('TIMBER!'); More.sound('tower'); break; }
      }
      return;
    }
    tower.fall += dt;
    if (tower.fall >= 0.5) {
      tower.done = true;
      const a = tower.dir > 0 ? tower.x : tower.x + tower.w - 110, floor = GROUND_ROW * TILE;
      Fx.shake(4, 0.3, 0, 1); Sfx.bossLand();
      for (let x = a; x < a + 110; x += 18) Fx.dust(x, floor - 4, 3, '#cbb9a4', 1.2);
      let n = 0;
      for (const e of enemies) if (e.alive && e.kind !== 'b' && e.x + e.w > a && e.x < a + 110 && e.y + e.h > floor - 80) { kill(e, tower.x); n++; }
      tower.crushed = n;
    }
  }
  const BLOCKS = [['#b0473c', '#8a332b'], ['#3f6fa8', '#2f5482'], ['#3f8a5a', '#2e6a44'], ['#c99a2e', '#9e761c']];
  function drawTower() {
    const floor = GROUND_ROW * TILE;
    for (let i = 0; i < 4; i++) {
      let x = tower.x, y = floor - (i + 1) * 18;
      if (tower.fall >= 0) {
        const k = Math.min(1, tower.fall / 0.5), e = k * k, lx = tower.x + tower.dir * (10 + i * 25);
        x = tower.x + (lx - tower.x) * e; y = y + (floor - 16 - y) * e;
      }
      const [a, b] = BLOCKS[i];
      ctx.fillStyle = '#1a1020'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 18, 19);
      ctx.fillStyle = a; ctx.fillRect(Math.round(x), Math.round(y), 16, 17);
      ctx.fillStyle = b; ctx.fillRect(Math.round(x), Math.round(y) + 12, 16, 5);
      ctx.fillStyle = '#ead7ae'; ctx.fillRect(Math.round(x) + 4, Math.round(y) + 3, 8, 8);
    }
  }

  // ------------------------------------------------------- brass buttons --
  // Three of the hero's own lost buttons, each a jump off the way. Found ones
  // are kept on the device; a glint gives each away to anyone looking.
  // ------------------------------------------------------- the high roads --
  // Three ledges over empty stretches of floor: a step up, then a longer
  // ruler. Nothing that was there moves; the floor route is as it was.
  const HIGH = 11, STEP_ROW = 13;
  const ROADS = [{ step: 61, from: 65, to: 70 }, { step: 135, from: 139, to: 145 }, { step: 240, from: 244, to: 250 }];
  function shapeLevel(map) {
    if (!on()) return;
    const lay = (r, a, b) => { map[r] = map[r].slice(0, a) + map[r].slice(a, b + 1).replace(/\./g, '=') + map[r].slice(b + 1); };
    for (const road of ROADS) { lay(STEP_ROW, road.step, road.step + 2); lay(HIGH, road.from, road.to); }
  }
  // A soldier keeps watch on the middle road.
  const lookouts = () => [mkEnemy('t', 142 * TILE, (HIGH - 1) * TILE)];

  const BKEY = 'ts-buttons-1';
  const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* blocked */ } };
  let buttons = [];
  // One at the far end of each high road: taken by walking up there, out of
  // reach of a jump from the floor below.
  function placeButtons() {
    buttons = ROADS.map((road, i) => ({ x: road.to * TILE + 6, y: (HIGH + 1) * TILE - 52, w: 8, h: 8, got: false, i }));
  }
  const found = () => { const f = read(BKEY); return Array.isArray(f) ? f : []; };
  function buttonStep() {
    for (const b of buttons) if (!b.got && player.down <= 0 && hit(player, b)) {
      b.got = true; const f = found(); if (!f.includes(b.i)) { f.push(b.i); write(BKEY, f); }
      More.sound('button'); Fx.shards(b.x + 4, b.y + 4, 8, ['#ffd36e', '#fff1b8'], 0.8, { w: 6, h: 6 });
      say(`A LOST BRASS BUTTON!  ${found().length} OF 3`);
    }
  }
  function drawButtons() {
    const have = found();
    for (const b of buttons) {
      if (b.got) continue;
      const x = Math.round(b.x), y = Math.round(b.y + Math.sin(stats.time * 2 + b.i) * 1.5);
      ctx.globalAlpha = have.includes(b.i) ? 0.45 : 1;
      ctx.fillStyle = '#1a1020'; ctx.fillRect(x + 1, y - 1, 6, 10); ctx.fillRect(x - 1, y + 1, 10, 6);
      ctx.fillStyle = '#c99a2e'; ctx.fillRect(x + 1, y, 6, 8); ctx.fillRect(x, y + 1, 8, 6);
      ctx.fillStyle = '#fff1b8'; ctx.fillRect(x + 2, y + 2, 2, 2);
      if ((stats.time + b.i * 0.9) % 2.8 < 0.18) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 4, y - 5, 1, 7); ctx.fillRect(x + 1, y - 2, 7, 1); }
      ctx.globalAlpha = 1;
    }
  }

  // ------------------------------------------------- the ghost, and falls --
  const GKEY = 'ts-ghost-1', STEP = 0.1;
  let track = [], ghost = null, falls = [], clock = 0, wasDown = false;
  function record() {
    while (stats.time >= clock) { track.push(Math.round(player.x), Math.round(player.y)); clock += STEP; }
    if (player.down > 0 && !wasDown) falls.push(player.x);
    wasDown = player.down > 0;
  }
  function drawGhost() {
    if (!on() || !ghost || settings.ghost === false || state !== 'play') return;
    const i = Math.floor(stats.time / STEP) * 2;
    if (i + 1 >= ghost.length) return;
    const x = ghost[i], y = ghost[i + 1], dir = i >= 2 && x < ghost[i - 2] ? -1 : 1;
    ctx.globalAlpha = 0.28;
    Soldier.sheet.blit(ctx, x !== ghost[i - 2] ? 'run' + (1 + Math.floor(stats.time * 12) % 6) : 'idle1', dir, x, y);
    ctx.globalAlpha = 1;
  }
  // Keep this run's track if it set the best time. Called once, at the clear.
  function keep(newTime) { if (on() && newTime && track.length < 2600) write(GKEY, track); if (on()) More.clear(); }

  // ------------------------------------------------ the clear screen's strip --
  // The level from left to right: flags, where he fell, the buttons found.
  function strip(y) {
    const L = W / 2 - 170, width = 340, end = WORLD_W;
    ctx.fillStyle = 'rgba(10,12,28,0.7)'; ctx.fillRect(L - 44, y - 12, width + 88, 46);
    ctx.fillStyle = '#4a5070'; ctx.fillRect(L, y + 2, width, 4);
    for (const c of spawn.checks) { const x = L + c.x / end * width; ctx.fillStyle = '#c9d2e3'; ctx.fillRect(x, y - 8, 2, 14); ctx.fillRect(x + 2, y - 8, 6, 4); }
    for (const fx of falls) { const x = Math.round(L + fx / end * width); ctx.fillStyle = '#ff7a5e'; ctx.fillRect(x - 5, y + 2, 10, 3); ctx.fillRect(x - 6, y - 1, 4, 4); }
    const n = found().length;
    ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'left'; ctx.fillStyle = falls.length ? '#ff9a80' : '#9aa3b8';
    ctx.fillText(falls.length ? `\u25AC fell here (${falls.length})` : 'no falls', L, y + 17);
    ctx.textAlign = 'right';
    ctx.fillStyle = n ? '#ffd36e' : '#9aa3b8';
    ctx.fillText(`brass buttons ${'\u25CF'.repeat(n)}${'\u25CB'.repeat(3 - n)}`, L + width, y + 17);
    ctx.textAlign = 'center'; ctx.fillStyle = '#c9d2e3'; ctx.fillText(More.line(), W / 2, y + 30);
  }

  // ------------------------------------------------------- enemy shots ------
  // Magenta with a white heart, in a dark rim: no toy, prop or wall wears it.
  const SHOT = '#ff3fd0', SHOT_RIM = '#12061a';
  function shot(x, y) {
    ctx.fillStyle = SHOT_RIM; ctx.fillRect(x - 3, y - 2, 7, 5); ctx.fillRect(x - 2, y - 3, 5, 7);
    ctx.fillStyle = SHOT; ctx.fillRect(x - 2, y - 1, 5, 3); ctx.fillRect(x - 1, y - 2, 3, 5);
    ctx.fillStyle = '#fff'; ctx.fillRect(x, y, 1, 1);
  }

  // ------------------------------------------------ the fight in the middle --
  // Walk into the stretch and stacked books shut both ends until its toys are
  // stopped. It opens by itself after 25 s, so nobody can be stuck in it.
  const HOLD = { left: 68, start: 74, right: 99, most: 25 };
  let fight;
  const fightToys = () => enemies.filter(e => e.alive && e.kind !== 'v' && e.x >= HOLD.left * TILE && e.x < HOLD.right * TILE && e.y > (GROUND_ROW - 4) * TILE);
  function fightStep(dt) {
    const p = player, mid = p.x + p.w / 2;
    if (p.down > 0) { if (fight.on) { fight.on = false; fight.t = 0; } return; }
    if (!fight.on && !fight.done && mid >= HOLD.start * TILE && mid < HOLD.right * TILE) {
      fight.toys = fightToys();
      if (fight.toys.length) { fight.on = true; fight.t = 0; say('STOP THE TOYS TO GO ON'); More.sound('tower'); } else fight.done = true;
    }
    if (!fight.on) return;
    fight.t += dt;
    // Shut in together, so they come for him: one too far off closes in.
    for (const e of fight.toys) {
      const dx = mid - (e.x + e.w / 2);
      if (!e.alive || Math.abs(dx) <= 170) continue;
      const nx = e.x + Math.sign(dx) * 70 * dt;
      const under = tileAt(Math.floor((nx + e.w / 2) / TILE), Math.floor((e.y + e.h + 1) / TILE));
      if (!solidTile(under) && !shelfTile(under)) continue;
      e.x = nx; e.min = Math.min(e.min, nx); e.max = Math.max(e.max, nx);
    }
    p.x = Math.max(HOLD.left * TILE, Math.min(HOLD.right * TILE - p.w, p.x));
    if (fight.toys.every(e => !e.alive) || fight.t >= HOLD.most) { fight.on = false; fight.done = true; say('THE WAY IS OPEN'); More.sound('button'); }
  }
  function drawFight() {
    if (!fight.on) return;
    const floor = GROUND_ROW * TILE, rise = Math.min(1, fight.t / 0.3);
    for (const x of [HOLD.left * TILE - 18, HOLD.right * TILE]) {
      for (let i = 0; i < 16; i++) {
        const [a, b] = BLOCKS[i % 4], w = 18 - (i % 3) * 2, y = floor - (i + 1) * 11 * rise;
        ctx.fillStyle = '#1a1020'; ctx.fillRect(x - 1 + (i % 2), Math.round(y) - 1, w + 2, 12);
        ctx.fillStyle = a; ctx.fillRect(x + (i % 2), Math.round(y), w, 10);
        ctx.fillStyle = b; ctx.fillRect(x + (i % 2), Math.round(y) + 6, w, 4);
      }
    }
  }

  // ----------------------------------------------------------------- hooks --
  function reset_() {
    fallen = []; track = []; falls = []; clock = 0; wasDown = false; tower = TOW();
    ghost = on() ? read(GKEY) : null; if (!Array.isArray(ghost)) ghost = null;
    Object.assign(hero, { ground: true, face: 1, stretch: 0, squash: 0, vy: 0, step: 0 });
    buttons = [];
    fight = { on: false, done: false, t: 0, toys: [] };
    if (!on()) return;
    outlines(); placeButtons();
    enemies.push(...birds(), ...lookouts());
    More.reset();
  }
  function step(dt) { if (!on()) return; heroStep(dt); fightStep(dt); towerStep(dt); buttonStep(); stepFallen(dt); record(); More.step(dt); }
  function props() {
    if (!on()) return;
    drawTower(); drawFight(); drawButtons(); More.drawParts();
    for (const f of fallen) drawBirdAt(Math.round(f.x), Math.round(f.y), f.dir, false, false, true);
  }

  return { shot, SHOT, SHOT_RIM, get fight() { return fight; }, HOLD, shapeLevel, reset: reset_, step, back, motes, props, tells, struck, stepBird, drawBird, birdFall, heroShape, drawGhost, keep, strip,
    get tower() { return tower; }, get buttons() { return buttons; }, get falls() { return falls; }, found };
})();

// Sheets with a `rim` colour get a one pixel outline, built once on first use.
(() => {
  const plain = Pose.Sheet.prototype.blit;
  Pose.Sheet.prototype.blit = function (ctx, name, facing, px, py, dx = 0, dy = 0) {
    const i = this.index[name];
    if (this.rim && i !== undefined) {
      if (this.rimFor !== this.rim) {
        const src = this.canvas, out = document.createElement('canvas');
        out.width = src.width; out.height = src.height;
        const g = out.getContext('2d');
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(src, ox, oy);
        g.globalCompositeOperation = 'source-in'; g.fillStyle = this.rim; g.fillRect(0, 0, out.width, out.height);
        this.rimCanvas = out; this.rimFor = this.rim;
      }
      const f = this.frame;
      ctx.drawImage(this.rimCanvas, i * f.w, facing < 0 ? f.h : 0, f.w, f.h,
        Math.round(px - this.originX(facing) + dx), Math.round(py - this.anchor.y + dy), f.w, f.h);
    }
    plain.call(this, ctx, name, facing, px, py, dx, dy);
  };
})();

// ----------------------------------------------------------------------------
//  The rest of the level 1 build: toys coming apart, new sounds, hints that
//  stay quiet once learned, dares, the slowest stretch, the opening and the
//  ending.
// ----------------------------------------------------------------------------
const More = (() => {
  'use strict';
  const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* blocked */ } };

  // ----------------------------------------------------------------- sound --
  function sound(name) {
    const A = Audio2;
    if (!A.ctx) return;
    if (name === 'chirp') { A.tone(1500, 2600, 0.07, 'triangle', 0.04); setTimeout(() => A.tone(1800, 3000, 0.08, 'triangle', 0.04), 90); A.ratchet(3, 0.05, 3000, 0.02, 0.6); }
    if (name === 'button') [988, 1319, 1976].forEach((f, i) => setTimeout(() => A.tone(f, f, 0.14, 'triangle', 0.05), i * 80));
    if (name === 'tower') [220, 180, 150, 120].forEach((f, i) => setTimeout(() => { A.tone(f * 2, f, 0.09, 'square', 0.035); A.hiss(0.08, 0.05, 120, 1400); }, i * 110));
    if (name === 'wind') A.ratchet(10, 0.09, 1900, 0.04, 0.8);
    if (name === 'ending') [523, 659, 784, 1047, 784, 1047].forEach((f, i) => setTimeout(() => A.tone(f, f, 0.16, 'triangle', 0.045), i * 130));
  }

  // ------------------------------------------------------- toys come apart --
  // Each kind throws off the one thing that was most it: the soldier his
  // shako, the mouse its wheels, the jack its head on a spring.
  let parts = [];
  function death(e, away) {
    const add = (type, dx, vx, vy) => parts.push({ type, x: e.x + e.w / 2 + dx, y: e.y + 4, vx, vy, t: 0, rest: false });
    if (e.kind === 't') add('hat', 0, away * 95, -230);
    else if (e.kind === 'r') { add('wheel', -5, away * 130, -90); add('wheel', 5, away * 70, -140); }
    else if (e.kind === 's') add('head', 0, away * 60, -300);
  }
  function stepParts(dt) {
    const floor = GROUND_ROW * TILE - 4;
    for (const p of parts) {
      if (p.rest) continue;
      p.t += dt; p.vy += GRAV * 0.55 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const tile = tileAt(Math.floor(p.x / TILE), Math.floor((p.y + 4) / TILE));
      if (p.vy > 0 && (p.y >= floor || solidTile(tile) || shelfTile(tile))) {
        p.y = p.y >= floor ? floor : Math.floor((p.y + 4) / TILE) * TILE - 4;
        if (p.vy > 90) { p.vy *= -0.4; p.vx *= 0.6; } else if (p.type === 'wheel' && Math.abs(p.vx) > 12) { p.vy = 0; p.vx *= 0.9; } else p.rest = true;
      }
      if (p.t > 4) p.rest = true;
    }
    if (parts.length > 60) parts.splice(0, parts.length - 60);
  }
  function drawParts() {
    for (const p of parts) {
      const x = Math.round(p.x), y = Math.round(p.y), turn = p.rest ? 0 : Math.floor(p.t * 14) % 2;
      const R = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
      if (p.type === 'hat') { if (turn) { R('#1a1020', -4, -5, 9, 10); R('#6d4833', -3, -4, 7, 8); R('#c59a30', 1, -4, 2, 8); }
                              else { R('#1a1020', -6, -3, 12, 8); R('#6d4833', -4, -2, 8, 6); R('#c59a30', -4, 1, 8, 1); R('#4a3326', -5, 3, 10, 1); } }
      else if (p.type === 'wheel') { R('#1a1020', -4, -3, 8, 8); R('#9aa3b0', -3, -2, 6, 6); R('#1a1020', turn ? -1 : -3, turn ? -2 : 0, 2, turn ? 6 : 2); }
      else {
        const h = p.rest ? 4 : 10;
        for (let i = 0; i < h; i += 2) R('#9aa3b0', i % 4 ? -3 : -1, i + 2, 4, 1);
        R('#1a1020', -6, -8, 12, 11); R('#d8d2e4', -5, -7, 10, 9); R('#c0533f', -5, -9, 10, 3); R('#1a1020', -3, -4, 2, 2); R('#1a1020', 1, -4, 2, 2); R('#c0533f', -2, -1, 4, 1);
      }
    }
  }

  // ------------------------------------------------- hints, learned once ----
  // A hint he has followed stays quiet in later runs, once the level has been
  // cleared on this phone.
  const HKEY = 'ts-learned-1';
  let learnt = read(HKEY); if (!Array.isArray(learnt)) learnt = [];
  let cleared = false;
  const key = text => text.replace(/\s+/g, ' ').replace(/[^A-Z! ]/g, '').slice(0, 24);
  const hushed = text => cleared && learnt.includes(key(text));
  function learned(text) { const k = key(text); if (!learnt.includes(k)) { learnt.push(k); write(HKEY, learnt); } }

  // ------------------------------------------------ dares and the stretch ----
  const DKEY = 'ts-dares-1';
  const DARES = [
    ['chain', 'stop 4 toys in a row', () => stats.chainBest >= 4],
    ['buttons', 'all 3 buttons in one run', () => Over.buttons.every(b => b.got)],
    ['tower', 'drop the tower on 2 toys', () => (Over.tower.crushed || 0) >= 2],
    ['spread', 'finish with the spread gun', () => player.spread > 0],
    ['quick', 'clear in under 75 s', () => stats.time < 75],
  ];
  let text = '';
  const dares = () => { const d = read(DKEY); return Array.isArray(d) ? d : []; };
  // Where the time went: against the best run if there is one, else the
  // longest stretch of this one.
  function stretch() {
    const ends = spawn.checks.map((c, i) => stats.splits[i]).concat(stats.time);
    const was = outro && outro.was && Array.isArray(outro.was.splits) ? outro.was.splits.concat(outro.was.time) : null;
    const len = (a, i) => Number.isFinite(a[i]) && (i === 0 || Number.isFinite(a[i - 1])) ? a[i] - (i ? a[i - 1] : 0) : null;
    let best = null;
    ends.forEach((v, i) => {
      const mine = len(ends, i), then = was && len(was, i);
      if (mine === null || (was && then === null)) return;
      const value = was ? mine - then : mine;
      if (!best || value > best.value) best = { i, value, against: !!was };
    });
    if (!best || (best.against && best.value <= 0.05)) return best ? 'every stretch as quick as your best' : '';
    const name = i => i === 0 ? 'start' : i === ends.length - 1 ? 'toy box' : 'flag ' + (i + 1);
    const from = best.i === 0 ? 'start' : 'flag ' + best.i, to = best.i === 0 ? 'flag 1' : name(best.i);
    return best.against ? `slowest: ${from} to ${to}, +${best.value.toFixed(1)}s` : `longest: ${from} to ${to}, ${best.value.toFixed(0)}s`;
  }
  function clear() {
    cleared = true;
    const had = dares();
    for (const [id, , test] of DARES) if (!had.includes(id) && test()) had.push(id);
    write(DKEY, had);
    const next = DARES.find(([id]) => !had.includes(id));
    text = `dares ${had.length}/${DARES.length}` + (next ? ` \u00b7 try: ${next[1]}` : ' \u00b7 all done');
    const s = stretch(); if (s) text = `${s}   |   ${text}`;
  }
  const line = () => text;

  // -------------------------------------------------- opening and ending ----
  let openAt = 0, sang = false;
  const OPEN = 2.4;
  function begin() { if (CLASSIC || openAt) return; openAt = performance.now(); sound('wind'); }
  // The room comes up out of the dark around him as his key is wound.
  function opening() {
    if (CLASSIC || !openAt) return;
    const t = (performance.now() - openAt) / 1000;
    if (t > OPEN) return;
    const x = player.x + player.w / 2 - cam.x, y = player.y + player.h / 2 - cam.y - View.top;
    const r = 26 + Math.pow(Math.max(0, t - 0.5) / (OPEN - 0.5), 2) * View.w * 1.3;
    ctx.save();
    ctx.fillStyle = `rgba(8,6,16,${t < 1.8 ? 0.94 : 0.94 * (OPEN - t) / 0.6})`;
    ctx.beginPath(); ctx.rect(0, 0, View.w, View.h); ctx.arc(x, y, r, 0, Math.PI * 2, true); ctx.fill();
    ctx.textAlign = 'center'; ctx.globalAlpha = Math.min(1, t * 2, (OPEN - t) * 2);
    ctx.fillStyle = '#ffd36e'; ctx.font = 'bold 20px system-ui'; ctx.fillText('THE BEDROOM FLOOR', View.w / 2, 70);
    ctx.fillStyle = '#c9d2e3'; ctx.font = '11px system-ui'; ctx.fillText('wound up and ready', View.w / 2, 90);
    ctx.textAlign = 'left'; ctx.restore();
  }
  // Brass cogs and keys burst out of the toy box as he lands in it.
  function ending(t) {
    if (t < 0.3) { sang = false; return; }
    if (!sang) { sang = true; sound('ending'); }
    for (let i = 0; i < 46; i++) {
      const u = t - 0.3 - (i % 9) * 0.12;
      if (u < 0) continue;
      const v = u % 2.6, vx = ((i * 53) % 320) - 160, vy = -150 - (i * 29) % 120;
      const x = 320 + vx * v, y = 270 + vy * v + 120 * v * v;
      if (y > 370) continue;
      ctx.fillStyle = ['#ffd36e', '#c59a30', '#fff1b8', '#ff8a6e', '#6fd0e0'][i % 5];
      const s = i % 3 === 0 ? 5 : 3;
      if (Math.floor(v * 10 + i) % 2) ctx.fillRect(x, y, s, s); else ctx.fillRect(x - 1, y + 1, s + 2, s - 2);
    }
  }

  function reset() { parts = []; text = ''; cleared = cleared || !!read('ts-best-1'); }
  return { sound, death, drawParts, step: stepParts, reset, hushed, learned, clear, line, begin, opening, ending, dares, get parts() { return parts; } };
})();
