// ============================================================================
//  TOY SOLDIERS — grey-box
//  Purpose: answer one question before anything is built properly —
//  is "run, jump, hold to fire with auto-aim" fun with a thumb on a phone?
//  No art, no menus, no levels, no sound. Rectangles only, on purpose.
// ============================================================================

const W = 640, H = 360;                 // logical size; CSS scales it to the screen
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const readout = document.getElementById('readout');

const WORLD_W = 2400;                   // the grey-box strip is wider than the screen
const GRAV = 1500, RUN = 190, JUMP = 430;

// ---- input ------------------------------------------------------------------
const keys = { left: false, right: false, jump: false, fire: false };
const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
                 Space: 'jump', ArrowUp: 'jump', KeyW: 'jump',
                 KeyJ: 'fire', KeyZ: 'fire', ShiftLeft: 'fire' };
addEventListener('keydown', e => { const k = KEYMAP[e.code]; if (k) { keys[k] = true; e.preventDefault(); } });
addEventListener('keyup',   e => { const k = KEYMAP[e.code]; if (k) { keys[k] = false; e.preventDefault(); } });

// Touch pads. Pointer events so a thumb sliding off the button still releases it.
document.querySelectorAll('.pad').forEach(btn => {
  const k = btn.dataset.key;
  const down = e => { keys[k] = true;  btn.classList.add('down');    e.preventDefault(); };
  const up   = e => { keys[k] = false; btn.classList.remove('down'); e.preventDefault(); };
  btn.addEventListener('pointerdown', down);
  btn.addEventListener('pointerup', up);
  btn.addEventListener('pointercancel', up);
  btn.addEventListener('pointerleave', up);
});

// ---- the grey-box level -----------------------------------------------------
// Plain rectangles. Nothing here is a design decision - it exists to be run across.
const GROUND_Y = 300;
const platforms = [
  { x: 0,    y: GROUND_Y, w: 760,  h: 60 },
  { x: 860,  y: GROUND_Y, w: 1540, h: 60 },   // gap at 760-860 is the pit
  { x: 420,  y: 232,      w: 150,  h: 14 },
  { x: 980,  y: 226,      w: 170,  h: 14 },
  { x: 1320, y: 250,      w: 130,  h: 14 },
  { x: 1700, y: 220,      w: 200,  h: 14 },
];

const SPAWNS = [
  { x: 60,   y: 260 },     // start
  { x: 1180, y: 260 },     // halfway checkpoint
];

let player, enemies, bullets, ebullets, pickups, cam, stats, checkpoint;

function reset() {
  checkpoint = 0;
  player = { x: SPAWNS[0].x, y: SPAWNS[0].y, w: 16, h: 26, vx: 0, vy: 0,
             onGround: false, facing: 1, wind: 100, invuln: 0, cool: 0, spread: 0, down: 0,
             coyote: 0, jumpBuf: 0 };
  enemies = [
    // on the ground
    mkEnemy(520,  260, 380, 700),
    mkEnemy(1420, 260, 1300, 1620),
    mkEnemy(2180, 260, 2050, 2340),
    // Up on the ledges - these give the auto-aim something to point UP at.
    // They sit near the NEAR EDGE of each ledge on purpose: a toy in the middle
    // of a ledge is hidden behind it from the ground, at any distance, so you
    // could never shoot it without jumping.
    mkEnemy(426,  208, 421, 480),
    mkEnemy(986,  202, 981, 1040),
    mkEnemy(1706, 196, 1701, 1760),
  ];
  pickups = [
    { x: 1200, y: 268, w: 18, h: 18, taken: false },   // rescue crate: rewind + spread
    { x: 1960, y: 268, w: 18, h: 18, taken: false },
  ];
  bullets = []; ebullets = [];
  cam = { x: 0 };
  stats = { shots: 0, hits: 0, kills: 0, deaths: 0, time: 0 };
}

function mkEnemy(x, y, min, max) {
  return { x, y, w: 16, h: 24, vx: 0, hp: 2, dir: -1, min, max, cool: 1 + Math.random(), alive: true, hurt: 0 };
}

// ---- helpers ----------------------------------------------------------------
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const cx = o => o.x + o.w / 2, cy = o => o.y + o.h / 2;

// Auto-aim: the whole point of the experiment. The thumb presses one button;
// the game decides what to point at. Nearest living enemy ahead of the player wins.
// Is there a clear line between two points, or is a platform in the way?
function clearShot(ax, ay, bx, by) {
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    if (solidAt(ax + (bx - ax) * t, ay + (by - ay) * t)) return false;
  }
  return true;
}

function aimAt() {
  let best = null, bestD = 1e9;
  for (const e of enemies) {
    if (!e.alive) continue;
    const dx = cx(e) - cx(player), dy = cy(e) - cy(player);
    const d = Math.hypot(dx, dy);
    if (d > 340) continue;                       // out of assist range
    if (Math.sign(dx) !== player.facing && Math.abs(dx) > 30) continue;  // behind you
    // Don't lock onto something a ledge is covering - you'd shoot the floor
    // of the platform and wonder why nothing was happening.
    if (!clearShot(cx(player), cy(player) - 2, cx(e), cy(e))) continue;
    if (d < bestD) { bestD = d; best = e; }
  }
  if (!best) return { x: player.facing, y: 0 };  // nothing near: straight ahead
  const dx = cx(best) - cx(player), dy = cy(best) - cy(player), d = Math.hypot(dx, dy) || 1;
  return { x: dx / d, y: dy / d };
}

function shoot() {
  const a = aimAt();
  const angles = player.spread > 0 ? [-0.18, 0, 0.18] : [0];
  for (const off of angles) {
    const c = Math.cos(off), s = Math.sin(off);
    bullets.push({ x: cx(player), y: cy(player) - 2, w: 5, h: 3,
                   vx: (a.x * c - a.y * s) * 460, vy: (a.x * s + a.y * c) * 460, life: 1.1 });
  }
  stats.shots++;
  player.cool = player.spread > 0 ? 0.10 : 0.14;
}

function unwind(amount) {
  if (player.invuln > 0 || player.down > 0) return;
  player.wind -= amount;
  player.invuln = 0.9;
  if (player.wind <= 0) {
    player.wind = 0; player.down = 1.1; stats.deaths++;
  }
}

function respawn() {
  const s = SPAWNS[checkpoint];
  player.x = s.x; player.y = s.y; player.vx = 0; player.vy = 0;
  player.wind = 100; player.invuln = 1.2; player.down = 0; player.spread = 0;
  ebullets.length = 0;
}

// ---- update -----------------------------------------------------------------
function update(dt) {
  stats.time += dt;

  // --- player ---
  if (player.down > 0) {
    player.down -= dt;
    if (player.down <= 0) respawn();
  } else {
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    player.vx = dir * RUN;
    if (dir) player.facing = dir;

    // Jumping, made forgiving so nothing needs rapid tapping:
    //  - coyote time: you can still jump for a moment after walking off an edge
    //  - buffer: pressing just before you land still counts
    //  - holding the button keeps hopping, so you never have to machine-gun it
    player.coyote  = player.onGround ? 0.10 : Math.max(0, player.coyote - dt);
    player.jumpBuf = keys.jump       ? 0.12 : Math.max(0, player.jumpBuf - dt);
    if (player.jumpBuf > 0 && player.coyote > 0) {
      player.vy = -JUMP; player.onGround = false; player.coyote = 0; player.jumpBuf = 0;
    }
    if (!keys.jump && player.vy < -140) player.vy = -140;     // release early for a short hop

    player.cool -= dt;
    if (keys.fire && player.cool <= 0) shoot();               // hold it down; no tapping needed

    if (player.spread > 0) player.spread -= dt;
    if (player.invuln > 0) player.invuln -= dt;
  }

  player.vy += GRAV * dt;
  moveBody(player, dt);

  // The pit. Guarded: without the down check this re-fires every frame while
  // the body keeps falling, so the timer never reaches zero and you never respawn.
  if (player.y > H + 40 && player.down <= 0) { player.wind = 0; player.vy = 0; player.down = 0.4; stats.deaths++; }

  // checkpoint
  if (player.x > SPAWNS[1].x - 20 && checkpoint === 0) checkpoint = 1;

  // --- enemies ---
  for (const e of enemies) {
    if (!e.alive) continue;
    if (e.hurt > 0) e.hurt -= dt;
    const dx = cx(player) - cx(e), near = Math.abs(dx) < 260 && Math.abs(cy(player) - cy(e)) < 70;

    if (near && player.down <= 0) {
      e.dir = Math.sign(dx) || 1;
      // close in slowly, but never walk off the end of your own ledge
      e.x = Math.max(e.min, Math.min(e.max, e.x + e.dir * 42 * dt));
      e.cool -= dt;
      if (e.cool <= 0) {
        e.cool = 1.5 + Math.random() * 0.8;
        const d = Math.hypot(dx, cy(player) - cy(e)) || 1;
        ebullets.push({ x: cx(e), y: cy(e), w: 5, h: 5,
                        vx: dx / d * 165, vy: (cy(player) - cy(e)) / d * 165, life: 2.4 });
      }
    } else {
      e.x += e.dir * 26 * dt;                       // patrol
      if (e.x < e.min) { e.x = e.min; e.dir = 1; }
      if (e.x > e.max) { e.x = e.max; e.dir = -1; }
    }
  }

  // --- bullets ---
  for (const b of bullets) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    for (const e of enemies) {
      if (!e.alive || b.life <= 0) continue;
      if (hit(b, e)) {
        b.life = 0; e.hp--; e.hurt = 0.12; stats.hits++;
        if (e.hp <= 0) { e.alive = false; stats.kills++; }
      }
    }
    if (solidAt(b.x, b.y)) b.life = 0;
  }
  bullets = bullets.filter(b => b.life > 0 && b.x > cam.x - 40 && b.x < cam.x + W + 40);

  for (const b of ebullets) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (player.down <= 0 && hit(b, player)) { b.life = 0; unwind(25); }
    if (solidAt(b.x, b.y)) b.life = 0;
  }
  ebullets = ebullets.filter(b => b.life > 0);

  // --- touching an enemy hurts too ---
  if (player.down <= 0) for (const e of enemies) if (e.alive && hit(player, e)) unwind(25);

  // --- rescue crates: rewind the key and hand over a better gun ---
  for (const p of pickups) {
    if (p.taken || !hit(player, p)) continue;
    p.taken = true; player.wind = 100; player.spread = 8;
  }

  // --- camera ---
  cam.x = Math.max(0, Math.min(WORLD_W - W, cx(player) - W / 2));
}

// Axis-by-axis box collision against the platform list.
function moveBody(o, dt) {
  o.x += o.vx * dt;
  for (const p of platforms) if (hit(o, p)) {
    if (o.vx > 0) o.x = p.x - o.w; else if (o.vx < 0) o.x = p.x + p.w;
    o.vx = 0;
  }
  o.x = Math.max(0, Math.min(WORLD_W - o.w, o.x));

  o.y += o.vy * dt;
  o.onGround = false;
  for (const p of platforms) if (hit(o, p)) {
    if (o.vy > 0) { o.y = p.y - o.h; o.onGround = true; }
    else if (o.vy < 0) o.y = p.y + p.h;
    o.vy = 0;
  }
}

function solidAt(x, y) {
  for (const p of platforms) if (x > p.x && x < p.x + p.w && y > p.y && y < p.y + p.h) return true;
  return false;
}

// ---- draw -------------------------------------------------------------------
function draw() {
  ctx.fillStyle = '#20242c'; ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(-Math.round(cam.x), 0);

  // distance markers, so movement is readable without any art
  ctx.fillStyle = '#272c35';
  for (let x = 0; x < WORLD_W; x += 80) ctx.fillRect(x, 0, 2, H);

  ctx.fillStyle = '#39404d';
  for (const p of platforms) ctx.fillRect(p.x, p.y, p.w, p.h);

  // checkpoint marker
  ctx.fillStyle = '#4a7dff';
  ctx.fillRect(SPAWNS[1].x, 236, 3, 64);

  for (const p of pickups) {
    if (p.taken) continue;
    ctx.fillStyle = '#4cd38a';
    ctx.fillRect(p.x, p.y, p.w, p.h);
  }

  for (const e of enemies) {
    if (!e.alive) continue;
    ctx.fillStyle = e.hurt > 0 ? '#ffffff' : '#d8584e';
    ctx.fillRect(e.x, e.y, e.w, e.h);
    ctx.fillStyle = '#8c2f28';                       // which way it faces
    ctx.fillRect(e.dir > 0 ? e.x + e.w - 4 : e.x, e.y + 6, 4, 4);
  }

  ctx.fillStyle = '#ffd36e';
  for (const b of bullets) ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.fillStyle = '#ff7a5e';
  for (const b of ebullets) ctx.fillRect(b.x, b.y, b.w, b.h);

  // player (blinks while invulnerable, flat while unwound)
  if (player.down > 0) {
    ctx.fillStyle = '#5d6475';
    ctx.fillRect(player.x - 4, player.y + player.h - 8, player.w + 8, 8);
  } else if (!(player.invuln > 0 && Math.floor(stats.time * 14) % 2)) {
    ctx.fillStyle = '#6ea8ff';
    ctx.fillRect(player.x, player.y, player.w, player.h);
    ctx.fillStyle = '#cfe0ff';                        // the wind-up key on its back
    ctx.fillRect(player.facing > 0 ? player.x - 5 : player.x + player.w, player.y + 7, 5, 5);
    ctx.fillStyle = '#2b3d63';                        // facing dot
    ctx.fillRect(player.facing > 0 ? player.x + player.w - 4 : player.x, player.y + 5, 4, 4);
    // wind meter above the head
    ctx.fillStyle = '#000'; ctx.fillRect(player.x - 2, player.y - 8, 20, 4);
    ctx.fillStyle = player.wind < 30 ? '#ff6b5e' : '#4cd38a';
    ctx.fillRect(player.x - 1, player.y - 7, 18 * (player.wind / 100), 2);
  }

  ctx.restore();
}

// ---- loop -------------------------------------------------------------------
let last = 0, running = true;
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0);
  last = t;
  if (running) { update(dt); draw(); paint(); }
  requestAnimationFrame(frame);
}

function paint() {
  const left = enemies.filter(e => e.alive).length;
  const acc = stats.shots ? Math.round(stats.hits / stats.shots * 100) : 0;
  readout.textContent =
    `wind   ${Math.round(player.wind).toString().padStart(3)}%\n` +
    `toys   ${left} left\n` +
    `aim    ${acc}% of shots hit\n` +
    `downs  ${stats.deaths}\n` +
    `time   ${stats.time.toFixed(1)}s`;
}

document.getElementById('reset-btn').addEventListener('click', () => { reset(); });

reset();
requestAnimationFrame(frame);
