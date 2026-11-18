// ============================================================================
//  TOY SOLDIERS — a wind-up tin soldier fights his way across a bedroom floor.
//  Plain canvas, no libraries. All art drawn in code. Round 1: one level.
//
//  Original world on purpose: a wind-up TIN soldier (clockwork, keys, levers),
//  rusted clockwork enemies, no humans anywhere and no "toys come alive when
//  people leave" premise. See GOOGLE-PLAY-PLAN-style notes in the README.
// ============================================================================

const W = 640, H = 360, TILE = 20;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const hudEl = document.getElementById('hud');

const GRAV = 1500, RUN = 190, JUMP = 430;

// ---------------------------------------------------------------- level ----
// Legend: # solid  = shelf (jump up through, stand on)  ^ tack  P start
//         G toy box (exit)  C checkpoint  R tied-up toy  k spare key
//         t rusty soldier   r wind-up mouse   s jack-in-the-box
// Built by build-level.js - edit there and regenerate rather than by hand.
const LEVEL = {
  name: 'The Bedroom Floor',
  map: [
  "........................................................................................................",
  "........................................................................................................",
  "........................................................................................................",
  "........................................................................................................",
  "........................................................................................................",
  "........................................................................................................",
  "........................................................................................................",
  "........................................................................................................",
  "........................................................................................................",
  "........................................................................................................",
  ".....................................R....................................t.............................",
  "..................................========..............................=======.........................",
  "................t......................r..................s.............................r...............",
  "............=======...........=======.##................=======.....=======...........=======...........",
  "...P.........^..............k.....^.t###..............C.......^...k.........................^.###t..G...",
  "######################...#######################...#########################...#########################",
  "######################...#######################...#########################...#########################",
  "######################...#######################...#########################...#########################",
  ],
};

const COLS = LEVEL.map[0].length, ROWS = LEVEL.map.length;
const WORLD_W = COLS * TILE, WORLD_H = ROWS * TILE;

const tileAt = (c, r) => (r < 0 || r >= ROWS || c < 0 || c >= COLS) ? '.' : LEVEL.map[r][c];
const solidTile = ch => ch === '#';
const shelfTile = ch => ch === '=';
// Shelves are thin: you stand on them but bullets and sight lines pass through.
const blocksShot = (x, y) => solidTile(tileAt(Math.floor(x / TILE), Math.floor(y / TILE)));

// ---------------------------------------------------------------- audio ----
// Kept tiny for now. Browsers stay silent until the first tap, so the splash
// screen doubles as the moment sound is switched on.
const Sfx = {
  ctx: null, muted: localStorage.getItem('ts-muted') === '1',
  init() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* no audio */ } } },
  blip(freq, len, type = 'square', vol = 0.05) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(this.ctx.destination); o.start(t); o.stop(t + len);
  },
  shoot()  { this.blip(620, 0.05, 'square', 0.03); },
  hitToy() { this.blip(240, 0.07, 'sawtooth', 0.04); },
  pop()    { this.blip(170, 0.12, 'triangle', 0.05); },
  hurt()   { this.blip(120, 0.2, 'sawtooth', 0.05); },
  rescue() { this.blip(520, 0.08); setTimeout(() => this.blip(780, 0.12), 90); },
  jump()   { this.blip(380, 0.05, 'triangle', 0.03); },
};

// ---------------------------------------------------------------- input ----
const keys = { left: false, right: false, jump: false, fire: false };
const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
                 Space: 'jump', ArrowUp: 'jump', KeyW: 'jump',
                 KeyJ: 'fire', KeyZ: 'fire', ShiftLeft: 'fire' };
addEventListener('keydown', e => { const k = KEYMAP[e.code]; if (k) { keys[k] = true; e.preventDefault(); } });
addEventListener('keyup',   e => { const k = KEYMAP[e.code]; if (k) { keys[k] = false; e.preventDefault(); } });

document.querySelectorAll('.pad').forEach(btn => {
  const k = btn.dataset.key;
  const down = e => { keys[k] = true;  btn.classList.add('down');    e.preventDefault(); };
  const up   = e => { keys[k] = false; btn.classList.remove('down'); e.preventDefault(); };
  btn.addEventListener('pointerdown', down);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => btn.addEventListener(ev, up));
});

// ---------------------------------------------------------------- state ----
let player, enemies, bullets, ebullets, pickups, rescues, cam, stats, spawn, state, shake;

function parseLevel() {
  enemies = []; pickups = []; rescues = [];
  let start = { x: 60, y: 200 }, goal = null, check = null;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ch = LEVEL.map[r][c], x = c * TILE, y = r * TILE;
    if (ch === 'P') start = { x: x + 2, y: y - 6 };
    else if (ch === 'G') goal = { x, y: y - 4, w: TILE * 2, h: TILE + 4 };
    else if (ch === 'C') check = { x, y, w: TILE, h: TILE * 2 };
    else if (ch === 'k') pickups.push({ x: x + 4, y: y + 4, w: 12, h: 14, taken: false });
    else if (ch === 'R') rescues.push({ x: x + 2, y: y - 2, w: 16, h: 22, freed: false, wave: 0 });
    else if (ch === 't' || ch === 'r' || ch === 's') enemies.push(mkEnemy(ch, x, y));
  }
  return { start, goal, check };
}

// Work out how far an enemy can walk before it runs out of floor, so patrols
// are derived from the map instead of being typed in by hand.
function patrolBounds(x, y, w) {
  const feetRow = Math.floor((y + 26) / TILE);
  const standable = c => { const ch = tileAt(c, feetRow); return solidTile(ch) || shelfTile(ch); };
  let a = Math.floor(x / TILE), b = a;
  while (standable(a - 1) && !solidTile(tileAt(a - 1, feetRow - 1))) a--;
  while (standable(b + 1) && !solidTile(tileAt(b + 1, feetRow - 1))) b++;
  return { min: a * TILE, max: b * TILE + TILE - w };
}

function mkEnemy(kind, x, y) {
  const base = { kind, x: x + 2, y, vx: 0, vy: 0, dir: -1, hurt: 0, cool: 1 + Math.random(), alive: true, state: 'hide', t: 0 };
  if (kind === 't') Object.assign(base, { w: 16, h: 24, hp: 2, speed: 26, chase: 42 });
  if (kind === 'r') Object.assign(base, { w: 20, h: 12, hp: 1, speed: 55, chase: 150, y: y + 8 });
  if (kind === 's') Object.assign(base, { w: 20, h: 24, hp: 3, speed: 0, chase: 0 });
  Object.assign(base, patrolBounds(base.x, base.y, base.w));
  return base;
}

function reset(hard = true) {
  const L = parseLevel();
  spawn = { start: L.start, goal: L.goal, check: L.check, checked: false };
  player = { x: L.start.x, y: L.start.y, w: 14, h: 26, vx: 0, vy: 0, onGround: false, facing: 1,
             wind: 100, invuln: 0, cool: 0, spread: 0, down: 0, coyote: 0, jumpBuf: 0, keyspin: 0 };
  bullets = []; ebullets = [];
  cam = { x: 0 };
  shake = 0;
  if (hard) stats = { shots: 0, hits: 0, kills: 0, rescued: 0, deaths: 0, time: 0 };
  state = 'play';
}

// -------------------------------------------------------------- helpers ----
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const cx = o => o.x + o.w / 2, cy = o => o.y + o.h / 2;

function clearShot(ax, ay, bx, by) {
  const n = Math.max(4, Math.ceil(Math.hypot(bx - ax, by - ay) / 8));
  for (let i = 1; i < n; i++) { const t = i / n; if (blocksShot(ax + (bx - ax) * t, ay + (by - ay) * t)) return false; }
  return true;
}

// Auto-aim: the player holds one button, the game points the gun. Nearest
// living toy ahead of you, with a clear line to it.
function aimAt() {
  let best = null, bestD = 1e9;
  for (const e of enemies) {
    if (!e.alive || (e.kind === 's' && e.state === 'hide')) continue;
    const dx = cx(e) - cx(player), dy = cy(e) - cy(player), d = Math.hypot(dx, dy);
    if (d > 340) continue;
    if (Math.sign(dx) !== player.facing && Math.abs(dx) > 30) continue;
    if (!clearShot(cx(player), cy(player) - 2, cx(e), cy(e))) continue;
    if (d < bestD) { bestD = d; best = e; }
  }
  if (!best) return { x: player.facing, y: 0 };
  const dx = cx(best) - cx(player), dy = cy(best) - cy(player), d = Math.hypot(dx, dy) || 1;
  return { x: dx / d, y: dy / d };
}

function shoot() {
  const a = aimAt();
  for (const off of (player.spread > 0 ? [-0.17, 0, 0.17] : [0])) {
    const c = Math.cos(off), s = Math.sin(off);
    bullets.push({ x: cx(player), y: cy(player) - 2, w: 5, h: 3,
                   vx: (a.x * c - a.y * s) * 470, vy: (a.x * s + a.y * c) * 470, life: 1.1 });
  }
  stats.shots++;
  player.cool = player.spread > 0 ? 0.11 : 0.15;
  Sfx.shoot();
}

function unwind(amount) {
  if (player.invuln > 0 || player.down > 0) return;
  player.wind -= amount;
  player.invuln = 0.9;
  shake = 0.18;
  Sfx.hurt();
  if (player.wind <= 0) { player.wind = 0; player.down = 1.1; stats.deaths++; }
}

// No game over: you always come back, at the checkpoint if you reached it.
function respawn() {
  const s = spawn.checked ? { x: spawn.check.x + 2, y: spawn.check.y + TILE - 6 } : spawn.start;
  Object.assign(player, { x: s.x, y: s.y, vx: 0, vy: 0, wind: 100, invuln: 1.2, down: 0, spread: 0 });
  ebullets.length = 0;
}

// --------------------------------------------------------------- update ----
function update(dt) {
  if (state !== 'play') return;
  stats.time += dt;
  if (shake > 0) shake -= dt;

  // ---- player ----
  if (player.down > 0) {
    player.down -= dt;
    if (player.down <= 0) respawn();
  } else {
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    player.vx = dir * RUN;
    if (dir) player.facing = dir;
    if (dir) player.keyspin += dt * 9;

    player.coyote  = player.onGround ? 0.10 : Math.max(0, player.coyote - dt);
    player.jumpBuf = keys.jump       ? 0.12 : Math.max(0, player.jumpBuf - dt);
    if (player.jumpBuf > 0 && player.coyote > 0) {
      player.vy = -JUMP; player.onGround = false; player.coyote = 0; player.jumpBuf = 0; Sfx.jump();
    }
    if (!keys.jump && player.vy < -140) player.vy = -140;

    player.cool -= dt;
    if (keys.fire && player.cool <= 0) shoot();
    if (player.spread > 0) player.spread -= dt;
    if (player.invuln > 0) player.invuln -= dt;
  }

  player.vy += GRAV * dt;
  moveBody(player, dt);

  if (player.y > WORLD_H + 20 && player.down <= 0) {
    player.wind = 0; player.vy = 0; player.down = 0.4; stats.deaths++; Sfx.hurt();
  }

  // tacks
  if (player.down <= 0) {
    const c = Math.floor(cx(player) / TILE), r = Math.floor((player.y + player.h - 3) / TILE);
    if (tileAt(c, r) === '^') unwind(25);
  }

  // checkpoint
  if (!spawn.checked && spawn.check && hit(player, spawn.check)) { spawn.checked = true; Sfx.rescue(); }

  // the exit
  if (spawn.goal && player.down <= 0 && hit(player, spawn.goal)) { state = 'clear'; Sfx.rescue(); }

  // ---- enemies ----
  for (const e of enemies) {
    if (!e.alive) continue;
    if (e.hurt > 0) e.hurt -= dt;
    e.t += dt;
    const dx = cx(player) - cx(e), dy = cy(player) - cy(e);
    const sees = player.down <= 0 && Math.abs(dx) < 300 && Math.abs(dy) < 90 &&
                 clearShot(cx(e), cy(e), cx(player), cy(player));

    if (e.kind === 's') {
      // jack-in-the-box: hides (and is safe) until you get close, pops up and fires
      if (e.state === 'hide') {
        if (sees && Math.abs(dx) < 220) { e.state = 'rise'; e.t = 0; Sfx.pop(); }
      } else if (e.state === 'rise') {
        if (e.t > 0.35) { e.state = 'up'; e.t = 0; e.cool = 0.25; }
      } else if (e.state === 'up') {
        e.cool -= dt;
        if (e.cool <= 0 && sees) { fireAt(e, dx, dy, 170); e.cool = 0.75; }
        if (e.t > 2.4) { e.state = 'hide'; e.t = 0; }
      }
    } else if (e.kind === 'r') {
      // wind-up mouse: patrols, then charges. No gun - it just runs at you.
      const charging = sees && Math.abs(dx) < 200;
      if (charging) e.dir = Math.sign(dx) || e.dir;
      e.x += e.dir * (charging ? e.chase : e.speed) * dt;
      if (e.x < e.min) { e.x = e.min; e.dir = 1; }
      if (e.x > e.max) { e.x = e.max; e.dir = -1; }
    } else {
      // rusty soldier: patrols, closes in and shoots
      if (sees) {
        e.dir = Math.sign(dx) || e.dir;
        e.x = Math.max(e.min, Math.min(e.max, e.x + e.dir * e.chase * dt));
        e.cool -= dt;
        if (e.cool <= 0) { fireAt(e, dx, dy, 165); e.cool = 1.5 + Math.random() * 0.7; }
      } else {
        e.x += e.dir * e.speed * dt;
        if (e.x < e.min) { e.x = e.min; e.dir = 1; }
        if (e.x > e.max) { e.x = e.max; e.dir = -1; }
      }
    }
  }

  // ---- bullets ----
  for (const b of bullets) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (b.life <= 0) continue;
    for (const e of enemies) {
      if (!e.alive || b.life <= 0) continue;
      if (e.kind === 's' && e.state === 'hide') continue;      // the lid protects it
      if (hit(b, e)) {
        b.life = 0; e.hp--; e.hurt = 0.12; stats.hits++; Sfx.hitToy();
        if (e.hp <= 0) { e.alive = false; stats.kills++; }
      }
    }
    if (blocksShot(b.x, b.y)) b.life = 0;
  }
  bullets = bullets.filter(b => b.life > 0);

  for (const b of ebullets) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (player.down <= 0 && hit(b, player)) { b.life = 0; unwind(25); }
    if (blocksShot(b.x, b.y)) b.life = 0;
  }
  ebullets = ebullets.filter(b => b.life > 0);

  // ---- touching things ----
  if (player.down <= 0) {
    for (const e of enemies) if (e.alive && !(e.kind === 's' && e.state === 'hide') && hit(player, e)) unwind(25);
    for (const p of pickups) if (!p.taken && hit(player, p)) { p.taken = true; player.wind = Math.min(100, player.wind + 50); Sfx.rescue(); }
    for (const t of rescues) if (!t.freed && hit(player, t)) { t.freed = true; player.spread = 10; stats.rescued++; Sfx.rescue(); }
  }

  cam.x = Math.max(0, Math.min(WORLD_W - W, cx(player) - W / 2));
}

function fireAt(e, dx, dy, speed) {
  const d = Math.hypot(dx, dy) || 1;
  ebullets.push({ x: cx(e), y: cy(e), w: 5, h: 5, vx: dx / d * speed, vy: dy / d * speed, life: 2.4 });
}

// Move a box, resolving against solid tiles. Shelves only stop a downward fall.
function moveBody(o, dt) {
  o.x += o.vx * dt;
  resolve(o, true);
  o.x = Math.max(0, Math.min(WORLD_W - o.w, o.x));

  const wasBottom = o.y + o.h;
  o.y += o.vy * dt;
  o.onGround = false;
  resolve(o, false, wasBottom);
}

function resolve(o, horizontal, wasBottom) {
  const c0 = Math.floor(o.x / TILE), c1 = Math.floor((o.x + o.w - 1) / TILE);
  const r0 = Math.floor(o.y / TILE), r1 = Math.floor((o.y + o.h - 1) / TILE);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    const ch = tileAt(c, r);
    const box = { x: c * TILE, y: r * TILE, w: TILE, h: TILE };
    if (solidTile(ch)) {
      if (!hit(o, box)) continue;
      // Only push sideways if we were actually moving sideways. Without this a
      // body that merely overlaps a tile (spawned into it, nudged onto a ledge)
      // gets teleported a whole tile to one side.
      if (horizontal) { if (o.vx === 0) continue; o.x = o.vx > 0 ? box.x - o.w : box.x + TILE; o.vx = 0; }
      else { if (o.vy > 0) { o.y = box.y - o.h; o.onGround = true; } else { o.y = box.y + TILE; } o.vy = 0; }
    } else if (shelfTile(ch) && !horizontal && o.vy > 0) {
      // only land on a shelf you were above a moment ago
      if (wasBottom <= box.y + 2 && hit(o, box)) { o.y = box.y - o.h; o.vy = 0; o.onGround = true; }
    }
  }
}

// ----------------------------------------------------------------- draw ----
function draw() {
  const sx = shake > 0 ? (Math.random() - 0.5) * 4 : 0, sy = shake > 0 ? (Math.random() - 0.5) * 4 : 0;
  drawRoom();
  ctx.save();
  ctx.translate(-Math.round(cam.x) + sx, sy);

  drawTiles();
  for (const p of pickups) if (!p.taken) drawKey(p);
  for (const t of rescues) drawRescue(t);
  if (spawn.goal) drawToyBox(spawn.goal);
  if (spawn.check) drawFlag(spawn.check, spawn.checked);
  for (const e of enemies) if (e.alive) drawEnemy(e);

  ctx.fillStyle = '#ffd36e';
  for (const b of bullets) ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.fillStyle = '#ff7a5e';
  for (const b of ebullets) { ctx.beginPath(); ctx.arc(b.x, b.y, 3, 0, 7); ctx.fill(); }

  drawPlayer();
  ctx.restore();
  drawHud();
}

// Bedroom: striped wallpaper, a skirting board, a soft pool of lamplight.
function drawRoom() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2d3550'); g.addColorStop(1, '#4a4360');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.globalAlpha = 0.10; ctx.fillStyle = '#ffffff';
  const off = -(cam.x * 0.25) % 64;
  for (let x = off - 64; x < W + 64; x += 64) ctx.fillRect(x, 0, 26, H);
  ctx.restore();

  // lamplight
  const lg = ctx.createRadialGradient(W * 0.72, 40, 10, W * 0.72, 40, 300);
  lg.addColorStop(0, 'rgba(255,214,140,0.20)'); lg.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);

  // skirting board behind everything
  ctx.fillStyle = '#5b5270';
  ctx.fillRect(0, ROWS * TILE - cam.x * 0 - 110, W, 14);
}

function drawTiles() {
  const c0 = Math.floor(cam.x / TILE) - 1, c1 = c0 + Math.ceil(W / TILE) + 2;
  for (let r = 0; r < ROWS; r++) for (let c = Math.max(0, c0); c <= Math.min(COLS - 1, c1); c++) {
    const ch = LEVEL.map[r][c], x = c * TILE, y = r * TILE;
    if (ch === '#') {
      // alphabet blocks
      const top = tileAt(c, r - 1) !== '#';
      ctx.fillStyle = top ? '#b4784a' : '#8d5c38';
      ctx.fillRect(x, y, TILE, TILE);
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x, y + TILE - 3, TILE, 3);
      ctx.fillStyle = 'rgba(255,235,200,0.22)'; ctx.fillRect(x + 1, y + 1, TILE - 2, 2);
      if (top) { ctx.fillStyle = 'rgba(255,240,215,0.5)'; ctx.fillRect(x + 6, y + 6, 8, 8); }
    } else if (ch === '=') {
      ctx.fillStyle = '#c28a52'; ctx.fillRect(x, y, TILE, 6);
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x, y + 6, TILE, 2);
    } else if (ch === '^') {
      ctx.fillStyle = '#d9dde6';                        // a drawing pin, point up
      ctx.beginPath(); ctx.moveTo(x + 10, y + 4); ctx.lineTo(x + 15, y + TILE); ctx.lineTo(x + 5, y + TILE); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e15b4c'; ctx.beginPath(); ctx.arc(x + 10, y + TILE - 2, 4, 0, 7); ctx.fill();
    }
  }
}

function tin(x, y, w, h, body, dark, light) {
  ctx.fillStyle = body; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = dark; ctx.fillRect(x, y + h - 3, w, 3);
  ctx.fillStyle = light; ctx.fillRect(x + 1, y + 1, w - 2, 2);
}

function drawPlayer() {
  const p = player;
  if (p.down > 0) {                                   // slumped over, key run down
    ctx.fillStyle = '#3f6f52'; ctx.fillRect(p.x - 5, p.y + p.h - 9, p.w + 10, 9);
    ctx.fillStyle = '#c9a227'; ctx.fillRect(p.x + p.w, p.y + p.h - 7, 5, 5);
    return;
  }
  if (p.invuln > 0 && Math.floor(stats.time * 14) % 2) return;

  const bob = p.onGround && Math.abs(p.vx) > 1 ? Math.sin(stats.time * 14) * 1 : 0;
  const x = Math.round(p.x), y = Math.round(p.y + bob);

  // the wind-up key, turning as he walks
  ctx.save();
  ctx.translate(x + (p.facing > 0 ? -3 : p.w + 3), y + 10);
  ctx.rotate(p.keyspin);
  ctx.strokeStyle = '#e3c04a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(4, 0); ctx.moveTo(0, -4); ctx.lineTo(0, 4); ctx.stroke();
  ctx.restore();

  tin(x, y + 6, p.w, 14, '#4e8c63', '#2f5d41', '#7fc292');   // tunic
  ctx.fillStyle = '#c0533f';                                  // sash
  ctx.fillRect(x, y + 11, p.w, 3);
  tin(x + 2, y, p.w - 4, 7, '#e0b48b', '#b88a62', '#f2d3b4');  // face
  ctx.fillStyle = '#243247';                                   // cap
  ctx.fillRect(x + 1, y - 3, p.w - 2, 5);
  ctx.fillRect(p.facing > 0 ? x + p.w - 3 : x - 1, y - 1, 4, 2);
  ctx.fillStyle = '#1b2430';                                   // eye
  ctx.fillRect(p.facing > 0 ? x + p.w - 6 : x + 3, y + 2, 2, 2);
  // legs
  ctx.fillStyle = '#2f5d41';
  const step = p.onGround && Math.abs(p.vx) > 1 ? Math.sin(stats.time * 14) * 3 : 0;
  ctx.fillRect(x + 2, y + 20, 4, 6 - Math.abs(step));
  ctx.fillRect(x + p.w - 6, y + 20, 4, 6 - Math.abs(step * -1));
  // the gun
  ctx.fillStyle = '#6b7280';
  ctx.fillRect(p.facing > 0 ? x + p.w - 2 : x - 7, y + 12, 9, 3);
}

function drawEnemy(e) {
  const flash = e.hurt > 0;
  if (e.kind === 't') {
    const x = Math.round(e.x), y = Math.round(e.y);
    tin(x, y + 5, e.w, 13, flash ? '#ffffff' : '#9a6b4f', '#6d4833', '#bb8a6a');
    tin(x + 2, y, e.w - 4, 6, flash ? '#fff' : '#c9a98f', '#9b7d66', '#e2cab4');
    ctx.fillStyle = '#4b3728'; ctx.fillRect(x + 1, y - 2, e.w - 2, 4);
    ctx.fillStyle = '#2b1f16';
    ctx.fillRect(e.dir > 0 ? x + e.w - 5 : x + 3, y + 2, 2, 2);
    ctx.fillStyle = '#5f4a39'; ctx.fillRect(x + 2, y + 18, 4, 6); ctx.fillRect(x + e.w - 6, y + 18, 4, 6);
    ctx.fillStyle = '#6b7280'; ctx.fillRect(e.dir > 0 ? x + e.w - 2 : x - 7, y + 10, 9, 3);
    ctx.fillStyle = 'rgba(190,120,70,0.55)';            // rust patches
    ctx.fillRect(x + 3, y + 9, 3, 3); ctx.fillRect(x + e.w - 6, y + 13, 3, 2);
  } else if (e.kind === 'r') {
    const x = Math.round(e.x), y = Math.round(e.y);
    ctx.fillStyle = flash ? '#fff' : '#b9b3c7';
    ctx.beginPath(); ctx.ellipse(x + e.w / 2, y + 6, e.w / 2, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8c8599';
    ctx.beginPath(); ctx.arc(e.dir > 0 ? x + e.w - 2 : x + 2, y + 5, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#2b2733'; ctx.fillRect(e.dir > 0 ? x + e.w - 3 : x + 1, y + 3, 2, 2);
    ctx.strokeStyle = '#8c8599'; ctx.lineWidth = 1.5;   // tail
    ctx.beginPath(); ctx.moveTo(e.dir > 0 ? x : x + e.w, y + 7);
    ctx.lineTo(e.dir > 0 ? x - 7 : x + e.w + 7, y + 3); ctx.stroke();
    ctx.fillStyle = '#e3c04a';                           // key on its back
    ctx.fillRect(x + e.w / 2 - 1, y - 2, 2, 4);
  } else {
    const x = Math.round(e.x), y = Math.round(e.y);
    const rise = e.state === 'hide' ? 0 : e.state === 'rise' ? Math.min(1, e.t / 0.35) : 1;
    if (rise > 0) {                                      // the jack on its spring
      ctx.strokeStyle = '#9aa3b0'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 8; i++) {
        const t = i / 8, yy = y + 14 - rise * 14 * t;
        ctx[i ? 'lineTo' : 'moveTo'](x + 10 + Math.sin(i * 1.6) * 4, yy);
      }
      ctx.stroke();
      const hy = y + 2 - rise * 12;
      ctx.fillStyle = flash ? '#fff' : '#d8d2e4';
      ctx.beginPath(); ctx.arc(x + 10, hy + 4, 7, 0, 7); ctx.fill();
      ctx.fillStyle = '#c0533f';                          // silly hat
      ctx.beginPath(); ctx.moveTo(x + 4, hy); ctx.lineTo(x + 16, hy); ctx.lineTo(x + 10, hy - 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2b2733';
      ctx.fillRect(x + 6, hy + 3, 2, 2); ctx.fillRect(x + 12, hy + 3, 2, 2);
    }
    tin(x, y + 12, e.w, 12, '#5c6ea8', '#3c4a74', '#8fa0d4');     // the box
    ctx.fillStyle = '#44538a'; ctx.fillRect(x, y + 10, e.w, 3);
  }
}

function drawKey(p) {
  ctx.strokeStyle = '#e3c04a'; ctx.lineWidth = 2;
  const bob = Math.sin(stats.time * 4 + p.x) * 2;
  ctx.beginPath();
  ctx.arc(p.x + 6, p.y + 4 + bob, 4, 0, 7);
  ctx.moveTo(p.x + 6, p.y + 8 + bob); ctx.lineTo(p.x + 6, p.y + 15 + bob);
  ctx.moveTo(p.x + 6, p.y + 13 + bob); ctx.lineTo(p.x + 11, p.y + 13 + bob);
  ctx.stroke();
}

function drawRescue(t) {
  const x = Math.round(t.x), y = Math.round(t.y);
  if (t.freed) {
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#c8a05e'; ctx.fillRect(x + 2, y + 16, 12, 6);
    ctx.globalAlpha = 1; return;
  }
  ctx.fillStyle = '#c8a05e'; ctx.fillRect(x, y + 4, 16, 16);            // little bear
  ctx.beginPath(); ctx.arc(x + 4, y + 4, 3, 0, 7); ctx.arc(x + 12, y + 4, 3, 0, 7); ctx.fill();
  ctx.fillStyle = '#2b2733'; ctx.fillRect(x + 4, y + 9, 2, 2); ctx.fillRect(x + 10, y + 9, 2, 2);
  ctx.strokeStyle = '#e9e4d4'; ctx.lineWidth = 2;                        // the string
  ctx.beginPath(); ctx.moveTo(x - 2, y + 12); ctx.lineTo(x + 18, y + 12); ctx.stroke();
}

function drawToyBox(g) {
  ctx.fillStyle = '#7b5aa6'; ctx.fillRect(g.x, g.y + 4, g.w, g.h - 4);
  ctx.fillStyle = '#6a4b92'; ctx.fillRect(g.x, g.y, g.w, 6);
  ctx.fillStyle = '#ffd36e';
  ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('TOYS', g.x + g.w / 2, g.y + 18);
  ctx.textAlign = 'left';
}

function drawFlag(c, on) {
  ctx.fillStyle = '#9aa3b0'; ctx.fillRect(c.x + 8, c.y + 4, 2, TILE * 2 - 4);
  ctx.fillStyle = on ? '#4cd38a' : '#6b7280';
  ctx.beginPath(); ctx.moveTo(c.x + 10, c.y + 4); ctx.lineTo(c.x + 22, c.y + 9); ctx.lineTo(c.x + 10, c.y + 14); ctx.closePath(); ctx.fill();
}

function drawHud() {
  if (state === 'clear') {
    ctx.fillStyle = 'rgba(16,18,28,0.78)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffd36e'; ctx.font = 'bold 26px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('LEVEL CLEAR', W / 2, H / 2 - 24);
    ctx.fillStyle = '#fff'; ctx.font = '13px system-ui';
    const acc = stats.shots ? Math.round(stats.hits / stats.shots * 100) : 0;
    ctx.fillText(`toys stopped ${stats.kills}   rescued ${stats.rescued}   accuracy ${acc}%`, W / 2, H / 2 + 4);
    ctx.fillText(`time ${stats.time.toFixed(1)}s   collapses ${stats.deaths}`, W / 2, H / 2 + 24);
    ctx.fillText('press R to play again', W / 2, H / 2 + 50);
    ctx.textAlign = 'left';
  }
  if (!hudEl) return;
  hudEl.innerHTML =
    `<div class="wind"><i style="width:${Math.max(0, player.wind)}%"></i></div>` +
    `<span>${LEVEL.name}</span>` +
    `<span>rescued ${stats.rescued}/${rescues.length}</span>` +
    (player.spread > 0 ? `<span class="hot">spread ${player.spread.toFixed(0)}s</span>` : '');
}

// ----------------------------------------------------------------- loop ----
let last = 0;
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0);
  last = t;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

addEventListener('keydown', e => { if (e.code === 'KeyR' && state === 'clear') reset(); });

// Splash: the first tap is what lets the browser play sound at all.
const splash = document.getElementById('splash');
function launch() {
  if (!splash || splash.dataset.gone) return;
  splash.dataset.gone = '1';
  Sfx.init();
  splash.classList.add('go');
  setTimeout(() => splash.remove(), 400);
}
if (splash) { ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, launch, { once: false })); }

const muteBtn = document.getElementById('mute-btn');
if (muteBtn) {
  muteBtn.textContent = Sfx.muted ? '🔇' : '🔊';
  muteBtn.addEventListener('click', () => {
    Sfx.muted = !Sfx.muted;
    localStorage.setItem('ts-muted', Sfx.muted ? '1' : '0');
    muteBtn.textContent = Sfx.muted ? '🔇' : '🔊';
  });
}

reset();
requestAnimationFrame(frame);
