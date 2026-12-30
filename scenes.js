'use strict';
/* The story scenes (opening and ending), the look at the carousel as it wakes,
 * its wear as it takes damage, and the small movements of the room. All
 * drawing: nothing here changes where anything is or how it behaves. */
const Scenes = (() => {
  const LENGTH = { open: 9, end: 9 };
  let scene = null, t = 0, played = false, ended = false;
  const stage = document.querySelector('.stage');
  const begin = name => { scene = name; t = 0; keys.left = keys.right = keys.jump = keys.fire = false; if (stage) stage.classList.add('scene'); };
  function finish() {
    const was = scene; scene = null; if (stage) stage.classList.remove('scene');
    if (was === 'open') More.begin();
  }
  function opening() { if (!played && !CLASSIC) { played = true; begin('open'); } }
  // Called every frame by tick: true while a scene holds the game.
  function holding(dt) {
    if (state !== 'clear') ended = false;
    else if (!ended && played && !scene) { ended = true; begin('end'); }
    if (!scene) return false;
    t += dt; if (t >= LENGTH[scene]) finish();
    return !!scene;
  }
  // Any key or tap skips, and goes no further (after a moment, so the tap
  // that started it does not end it).
  for (const ev of ['keydown', 'pointerdown', 'touchstart']) addEventListener(ev, e => {
    if (!scene) return;
    e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault();
    if (t > 0.6 && !e.repeat) finish();
  }, { capture: true, passive: false });

  // ------------------------------------------------------------ the sets --
  const box = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const ramp = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  function bedroom(W, floor, dark) {
    box(0, 0, W, floor, '#3b3a5c');
    for (let x = 0; x < W; x += 22) box(x, 0, 9, floor, '#42416a');
    box(W * 0.12, 34, 70, 82, '#2a2a40'); box(W * 0.12 + 4, 38, 62, 74, '#1c2a55');       // window, moon
    ctx.fillStyle = '#f1e9c8'; ctx.beginPath(); ctx.arc(W * 0.12 + 46, 58, 10, 0, 7); ctx.fill();
    box(W * 0.12 + 34, 38, 2, 74, '#2a2a40');
    const bx = W - 190;                                                                    // the bed
    box(bx, floor - 88, 190, 34, '#7a4a66'); box(bx, floor - 100, 40, 20, '#e8dcc2'); box(bx + 4, floor - 54, 186, 6, '#4a2e38');
    box(bx + 6, floor - 48, 184, 48, '#0d0a14'); box(bx + 8, floor - 48, 7, 48, '#4a2e38');
    box(0, floor, W, 270 - floor, '#8a5c36'); for (let y = floor + 12; y < 270; y += 14) box(0, y, W, 1, '#6b4628');
    if (dark > 0) { ctx.fillStyle = `rgba(6,5,16,${dark})`; ctx.fillRect(0, 0, W, 270); }
  }
  function toyBox(x, floor, lid) {                      // lid 1 open, 0 shut
    box(x, floor - 40, 66, 40, '#a8433a'); box(x + 4, floor - 36, 58, 32, '#c2564a');
    box(x + 22, floor - 26, 22, 16, '#e8d6ae');
    ctx.save(); ctx.translate(x, floor - 40); ctx.rotate(-lid * 1.9); box(0, -6, 66, 7, '#8a332b'); ctx.restore();
  }
  // the bookcase by the bed; a lamp of red comes on high up as the thread reaches it
  function bookcase(x, y, lit) {
    box(x, y, 60, 130, '#4a2e22'); box(x + 3, y + 3, 54, 124, '#2a1a18');
    for (let row = 0; row < 4; row++) {
      const base = y + 32 + row * 31;
      box(x + 3, base, 54, 3, '#8a5a32');
      for (let i = 0; i < 8; i++) { const h = 17 + (i * 7 + row * 5) % 9; box(x + 5 + i * 6.5, base - h, 5, h, ['#7a4a58', '#4a6282', '#5a7a50', '#8a7444'][(i + row) % 4]); }
    }
    if (lit > 0.5) { box(x + 22, y + 10, 4, 3, '#ff3348'); box(x + 34, y + 10, 4, 3, '#ff3348'); }
  }
  // red eyes under the bed, blinking
  function eyes(W, floor, a) {
    if (a <= 0) return;
    ctx.globalAlpha = a * (t % 2.3 < 0.12 ? 0.1 : 1);
    for (const x of [W - 112, W - 88]) { box(x - 3, floor - 27, 12, 8, 'rgba(200,30,46,0.25)'); box(x, floor - 25, 5, 4, '#ff3348'); }
    ctx.globalAlpha = 1;
  }
  function say(words, a, b) {
    const k = Math.min(ramp(a, a + 0.4), 1 - ramp(b - 0.4, b));
    if (k <= 0) return;
    ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.font = 'bold 13px system-ui';
    box(0, 232, View.w, 26, 'rgba(8,6,16,0.75)'); ctx.fillStyle = '#f4ecd8'; ctx.fillText(words, View.w / 2, 249);
    ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  }
  const hero = (pose, x, floor, face = 1) => Soldier.sheet.blit(ctx, pose, face, Math.round(x), floor - Soldier.box.h);
  const toy = (T, pose, x, floor, face) => T.sheet.blit(ctx, pose, face, Math.round(x), floor - T.box.h);

  // Bedtime; the toys run down; something under the bed winds them again;
  // one spring is still his own.
  function drawOpening(W) {
    const F = 208;
    bedroom(W, F, ramp(1.6, 3.2) * 0.4);
    toyBox(W * 0.34, F, 1 - ramp(5.0, 5.4) * 0.8);
    const woke = t > 5.4, hx = W * 0.2;
    // the others
    toy(Rusty, woke ? (t > 6.2 ? 'wind4' : 'hurt2') : t < 2.0 ? 'stand' : t < 2.6 ? 'look1' : 'hurt1', W * 0.46, F, -1);
    toy(Mouse, woke ? 'gather' + (1 + Math.floor(t * 8) % 6) : t < 2.4 ? 'trot' + (1 + Math.floor(t * 8) % 8) : 'spent3', W * 0.54 - (t < 2.4 ? (2.4 - t) * 12 : 0), F, -1);
    toy(Jack, woke ? (t > 6.0 ? 'up' + (1 + Math.floor(t * 9) % 8) : 'rise2') : t < 3.0 ? 'up' + (1 + Math.floor(t * 5) % 8) : t < 3.2 ? 'drop1' : t < 3.4 ? 'drop3' : 'shut1', W * 0.62, F, -1);
    // him: standing, running down, lying still, then wound up again
    const fall = ['collapse1', 'collapse2', 'collapse3', 'collapse4', 'collapse5'];
    let pose = 'idle1';
    if (t > 3.0) pose = fall[Math.min(4, Math.floor((t - 3.0) * 6))];
    if (t > 6.6) pose = fall[Math.max(0, 4 - Math.floor((t - 6.6) * 4))];
    if (t > 7.8) pose = 'rise1';
    hero(pose, hx, F - (t > 7.8 ? Math.sin(ramp(7.8, 8.5) * Math.PI) * 18 : 0));
    eyes(W, F, Math.min(ramp(4.2, 4.8), 1));
    if (t > 6.0 && t < 7.8) {                          // the key turning over him
      const a = t * 9, x = hx + 2, y = F - 52;
      box(x - 2 + Math.cos(a) * 7, y + Math.sin(a) * 4, 5, 5, '#ffd36e'); box(x - 2 - Math.cos(a) * 7, y - Math.sin(a) * 4, 5, 5, '#ffd36e'); box(x - 1, y, 3, 8, '#c59a30');
    }
    say('Bedtime. One by one, the toys wind down.', 0.4, 4.2);
    say('Then something under the bed winds them up again. Wrong.', 4.4, 6.4);
    say('One spring is still his own.', 6.6, 9);
  }
  // The floor is quiet, the lid comes down, and the eyes open again.
  function drawEnding(W) {
    const F = 208;
    bedroom(W, F, 0.1 + ramp(4.5, 6) * 0.4);
    toyBox(W * 0.34, F, 1 - ramp(2.8, 3.3));
    bookcase(W * 0.5, F - 130, ramp(6.6, 7.6));
    toy(Rusty, 'hurt1', W * 0.5, F, -1); toy(Mouse, 'spent3', W * 0.58, F, -1); toy(Jack, 'shut1', W * 0.66, F, -1);
    const walk = ramp(0, 2.4), x = W * 0.06 + walk * W * 0.18;
    const pose = t < 2.4 ? 'run' + (1 + Math.floor(t * 14) % 16) : t < 3.3 ? 'idle1' : t < 5.2 ? 'cheer' + (1 + Math.floor(t * 9) % 5) : 'aim';
    hero(pose, x, F - (pose.startsWith('cheer') ? Math.abs(Math.sin(t * 5)) * 8 : 0));
    eyes(W, F, ramp(5.0, 5.8));
    if (t > 6.0) {                                     // a thread creeping out, up the bookcase
      const k = ramp(6.0, 7.4), x0 = W - 112, x1 = W * 0.5 + 30, y1 = F - 92;
      for (let i = 0; i <= 40 * k; i++) box(x0 + (x1 - x0) * i / 40, F - 8 + (y1 - F + 8) * (i / 40) ** 2 + Math.sin(i / 3) * 2, 3, 1, '#dfe3ea');
    }
    say('The bedroom floor is quiet. The lid stays shut.', 0.6, 4.6);
    say('But something under the bed is still winding...', 5.0, 6.4);
    say('...and its thread runs up the bookcase.', 6.5, 7.5);
    say('TO BE CONTINUED', 7.6, 9.5);
  }

  // ------------------------------------------- the carousel's arrival ------
  let boss = null, look = 0;
  const arriving = () => boss && boss.alive && (boss.phase === 'wake' ? boss.pt / BOSS.wake : -1);
  function pan() {
    const k = arriving();
    if (k === false || k === null || k < 0 || !player) { look = 0; return 0; }
    const want = boss.x + boss.w / 2 - cam.x - View.w * 0.6, room = Math.min(player.x - cam.x - 24, WORLD_W - View.w - cam.x);
    look = Math.round(Math.max(0, Math.min(want, room)) * Math.sin(Math.PI * Math.min(1, k)));
    return look;
  }
  // Called as the carousel is drawn: how worn it is, and what flies off.
  let worn = 0, loosed = [];
  function carousel(e, x, y) {
    boss = e;
    const n = !e.alive ? 2 : e.hits >= BOSS.hits * 2 / 3 ? 2 : e.hits >= BOSS.hits / 3 ? 1 : 0;
    if (n < worn) loosed = [];
    for (let k = worn; k < n; k++) loosed.push({ img: Carousel.loose(k), x: e.x + e.w / 2 - 6, y: e.y + 38, vx: k ? 90 : -110, vy: -170, a: 0, last: stats.time });
    worn = n;
    for (const h of loosed) {
      const dt = Math.min(0.05, Math.max(0, stats.time - h.last)); h.last = stats.time;
      const floor = GROUND_ROW * TILE - 7;
      if (h.y < floor || h.vy < 0) { h.vy += 520 * dt; h.x += h.vx * dt; h.y = Math.min(floor, h.y + h.vy * dt); h.a += dt * 7 * Math.sign(h.vx); }
      ctx.save(); ctx.translate(Math.round(h.x + 6), Math.round(h.y + 4)); ctx.rotate(h.y >= floor ? Math.PI / 2 : h.a); ctx.drawImage(h.img, -6, -4); ctx.restore();
    }
    if (worn === 2) for (let i = 0; i < 4; i++) {      // smoke from the top
      const u = (stats.time * 0.6 + i / 4) % 1;
      ctx.globalAlpha = 0.35 * (1 - u); ctx.fillStyle = '#c9c4d8';
      ctx.beginPath(); ctx.arc(x + e.w / 2 + 8 + Math.sin(u * 7 + i) * 5, y + 6 - u * 34, 3 + u * 6, 0, 7); ctx.fill();
      ctx.globalAlpha = 1;
    }
    return worn;
  }

  // ------------------------------------------------ the room, breathing ----
  let stir = 0, wasUp = false, roomT = 0;
  function back() {
    const dt = Math.min(0.05, Math.max(0, stats.time - roomT)); roomT = stats.time;
    if (player) { if (wasUp && player.onGround) stir = 1; wasUp = !player.onGround && player.vy > 160; }
    stir = Math.max(0, stir - dt * 0.6);
    const py = -cam.y * 0.6 - View.top;
    // night windows, their curtains breathing in the draught
    for (const at of [200, 1900, 3560]) {
      const x0 = at - cam.x * 0.6;
      if (x0 < -100 || x0 > View.w + 40) continue;
      box(x0, 72 + py, 58, 84, '#4a3d52'); box(x0 + 4, 76 + py, 50, 76, '#232e5c');
      box(x0 + 36, 88 + py, 8, 8, '#f1e9c8'); box(x0 + 28, 76 + py, 2, 76, '#4a3d52'); box(x0 + 4, 112 + py, 50, 2, '#4a3d52');
      box(x0 - 10, 66 + py, 78, 3, '#c59a30'); box(x0 - 2, 156 + py, 62, 4, '#6a5670');
      for (let y = 0; y < 108; y += 4) {
        const sway = Math.sin(stats.time * 1.1 + at + y / 30) * (y / 108) * (3 + stir * 4);
        const w = y > 62 && y < 74 ? 9 : 14 + Math.abs(y - 68) / 12;      // tied back in the middle
        box(x0 - 8 + sway, 69 + py + y, w, 4, '#7c567e'); box(x0 - 4 + sway, 69 + py + y, 3, 4, '#6d4a70');
        box(x0 + 66 - w + sway, 69 + py + y, w, 4, '#7c567e'); box(x0 + 60 - w / 2 + sway, 69 + py + y, 3, 4, '#6d4a70');
      }
    }
    // paper stars on threads, swinging harder when he lands hard
    for (const at of [620, 1320, 2380, 3200]) {
      const x0 = at - cam.x * 0.75;
      if (x0 < -60 || x0 > View.w + 60) continue;
      for (let i = 0; i < 3; i++) {
        const len = 34 + i * 14, a = Math.sin(stats.time * 1.7 + i * 2 + at) * (0.08 + stir * 0.35);
        const x = x0 + i * 24 + Math.sin(a) * len, y = -cam.y * 0.75 - View.top + 80 + Math.cos(a) * len;
        ctx.strokeStyle = 'rgba(230,225,245,0.35)'; ctx.beginPath(); ctx.moveTo(x0 + i * 24, -cam.y * 0.75 - View.top + 80); ctx.lineTo(x, y); ctx.stroke();
        const c = ['#ffd36e', '#8fd0c8', '#ff9a80'][i];
        box(x - 1, y - 4, 3, 9, c); box(x - 4, y - 1, 9, 3, c); box(x - 2, y - 2, 5, 5, c);
      }
    }
  }
  // Soft shadows under everything that stands, leaning away from the lamp.
  function shadows() {
    ctx.fillStyle = 'rgba(14,8,20,0.32)';
    for (const o of [player, ...enemies]) {
      if (!o || (o !== player && (!o.alive || o.kind === 'v' || o.kind === 'b')) || (o === player && !o.onGround && Math.abs(o.vy) > 40)) continue;
      const lean = Math.max(-7, Math.min(7, (o.x + o.w / 2 - cam.x - View.w / 2) / 30));
      ctx.beginPath(); ctx.ellipse(o.x + o.w / 2 + lean, o.y + o.h, o.w * 0.62 + 3, 2.5, 0, 0, 7); ctx.fill();
    }
  }

  // ---------------------------------------------------------- on top -------
  function overlay() {
    const W = View.w;
    if (scene) {
      ctx.save(); (scene === 'open' ? drawOpening : drawEnding)(W);
      ctx.font = '9px system-ui'; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(244,236,216,0.6)'; ctx.fillText('tap to skip', W - 8, 266); ctx.restore();
      return;
    }
    const k = arriving();
    if (typeof k !== 'number' || k < 0 || state !== 'play') return;
    const a = Math.min(1, Math.sin(Math.PI * Math.min(1, k)) * 2.5);
    box(0, 0, W, 22 * a, '#0a0814'); box(0, 270 - 22 * a, W, 22 * a, '#0a0814');
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.font = 'bold 15px system-ui'; ctx.fillStyle = '#ffd36e';
    ctx.fillText('THE TIN CAROUSEL', W / 2, 62); ctx.restore();
  }

  return { opening, holding, pan, back, shadows, overlay, carousel, skip: finish,
    // for checks and pictures
    play(name, at) { played = true; begin(name); t = at || 0; }, get scene() { return scene; }, get worn() { return worn; } };
})();
