'use strict';
/* Level 2 - The Fish Tank. Underwater: slow falls, swimming strokes, air that
 * runs out. Boss: the clockwork pike. */
Engine.run({
  n: 0, id: 'tank', secret: true, name: 'The Fish Tank', hint: 'mind your air', next: 'The Stairs', onward: 'level3.html',
  tune: { bpm: 84, root: 50, prog: [0, -2, -4, -5], minor: true, wave: 'sine' },
  ambush: [
    { lo: 1330, waves: [[['fish', 1500, 190], ['fish', 1700, 150]], [['diver', 1700, 320], ['fish', 1450, 160], ['clam', 1760, 320]]] },
    { lo: 3140, waves: [[['diver', 3560, 320], ['fish', 3400, 170]], [['fish', 3250, 150], ['fish', 3550, 180], ['clam', 3450, 320]]] },
  ],
  world: { w: 4400, h: 360 }, floor: 320, start: [60, 320],
  gaps: [[1230, 1310], [2520, 2620]],
  solids: [[430, 284, 90, 36, 'rock'], [640, 252, 80, 12, 'wood'], [760, 216, 70, 12, 'wood'], [1000, 288, 70, 32, 'rock'],
    [1246, 272, 48, 10, 'shell'], [1520, 256, 120, 64, 'rock'], [1700, 200, 90, 12, 'wood'], [1860, 160, 90, 12, 'wood'],
    [2050, 280, 60, 40, 'rock'], [2330, 270, 110, 12, 'wood'], [2544, 244, 52, 10, 'shell'], [2800, 232, 60, 88, 'castle'],
    [2860, 280, 90, 40, 'castle'], [2950, 200, 60, 120, 'castle'], [3180, 262, 90, 12, 'wood'], [3330, 214, 90, 12, 'wood'],
    [3920, 256, 80, 12, 'wood'], [4150, 256, 80, 12, 'wood'], [4040, 190, 90, 12, 'wood']],
  physics: { g: 380, run: 125, jump: 215, fall: 130, grip: 14, air: 7, extra: 'swim' },
  air: 24,
  pockets: [[560, 96], [1420, 120], [2200, 90], [2980, 84], [3560, 110], [4050, 130]],
  columns: [[868, 34, 90], [1830, 30, 90], [2460, 30, 90], [3090, 34, 90]],
  hazards: [700, 960, 1680, 2140, 2720, 3440].map(x => ({ type: 'spike', x, y: 320 })),
  kinds: {
    fish: toyKind('fish', 'flyer', { bite: 16 }),
    diver: toyKind('diver', 'walker', { hp: 2 }),
    clam: toyKind('clam', 'shell', { hp: 2 }),
  },
  toys: [['fish', 520, 200], ['diver', 820, 320], ['fish', 1130, 160], ['clam', 1380, 320], ['fish', 1450, 220], ['diver', 1580, 256],
    ['fish', 1780, 130], ['clam', 1960, 320], ['diver', 2110, 320], ['fish', 2300, 170], ['fish', 2420, 210], ['clam', 2700, 320],
    ['diver', 2890, 280], ['fish', 3050, 150], ['diver', 3220, 262], ['fish', 3300, 140], ['clam', 3500, 320], ['fish', 3700, 180]],
  flags: [[1100, 320], [2250, 320], [3620, 320]],
  keys: [[780, 190], [1270, 236], [1900, 136], [2570, 210], [2975, 170], [3370, 188]],
  secrets: [[660, 120], [1905, 70], [2968, 120]], secretName: 'pearls',
  boss: {
    base: 'lunge', trick: 'double', enter: 'glide', summon: 'fish', name: 'The Clockwork Pike', at: [4290, 200], w: 76, h: 30, hp: 22, arena: 3760, floor: 320,
    draw(g, k) {
      const body = k.flash ? '#fff' : '#5f8f4a', dark = k.flash ? '#fff' : '#3c6434', swing = Math.sin(k.t * (k.mode === 'strike' ? 22 : 5)) * 4;
      g.poly([[-41, 2], [-20, -12], [18, -16], [33, -5], [47, -18 + swing], [47, 16 + swing], [33, 5], [16, 16], [-20, 13]], '#14101e');
      g.poly([[-37, 1], [-19, -10], [17, -13], [34, -3], [44, -13 + swing], [44, 12 + swing], [34, 3], [15, 13], [-19, 10]], body);
      g.box(-20, 4, 34, 5, k.flash ? '#fff' : '#d8d2a0');
      for (let i = 0; i < 6; i++) { g.box(-12 + i * 7, -10, 2, 13, dark); g.box(-12 + i * 7, -8, 2, 2, '#ffd36e'); }
      g.box(-39, 1, 18, k.mode === 'strike' ? 5 : k.mode === 'aim' ? 3 : 1, '#14101e');
      for (let i = 0; i < 4; i++) g.box(-36 + i * 4, 1, 2, 2, '#eef2f8');
      g.box(-24, -7, 7, 6, '#14101e'); g.box(-23, -6, 5, 4, k.lit ? '#ff3348' : '#46202a');
      g.box(2, -23, 3, 8, '#c5912c'); g.box(-3, -28, 6, 6, '#ffd36e'); g.box(5, -28, 6, 6, '#ffd36e');
    },
  },
  exit: 'up', ownHero: true,
  event(g, t, s) {                                        // he lowers the glass globe on, and hops in
    const drop = Math.max(0, Math.min(1, (t - 2.2) / 1.2)), hop = t > 3.6 ? Math.abs(Math.sin(Math.min(1, (t - 3.6) / 0.8) * Math.PI)) * 30 : 0;
    const y = s.STAGE - hop;
    s.soldier(t < 2.2 ? 'run' + (1 + Math.floor(t * 14) % 16) : 'idle1', s.x, y);
    const gx = s.x + Soldier.box.w / 2 + 1, gy = y - Soldier.box.h + 6 - (1 - drop) * 90;
    if (t > 2.2) { g.disc(gx, gy, 14, 'rgba(200,240,255,0.2)'); g.ctx.strokeStyle = '#eafaff'; g.ctx.lineWidth = 1; g.ctx.beginPath(); g.ctx.arc(gx, gy, 14, 0, 7); g.ctx.stroke(); g.box(gx - 9, gy + 12, 18, 3, '#c5912c'); }
  },
  intro: ['A loose end of thread dips into the fish tank.', 'A tin soldier cannot breathe water for long.', 'Silver domes and bubble streams hold air. Press jump to swim.'],
  outro: ['The pike runs down. The water goes still.', 'Somewhere above, the thread climbs out again...', '...up and out, and down the stairs. In its jaws: a pearl, for you.'],
  drawOnHero(g, x, y, face = 1) {                      // an old brass diving helmet, with its air pipe
    const c = g.ctx, back = face > 0 ? Math.PI : 0;
    g.box(x - face * 15, y - 22, 3, 20, '#14101e'); g.box(x - face * 15 + 1, y - 22, 1, 20, '#c5912c');
    c.fillStyle = '#c5912c'; c.beginPath(); c.arc(x, y, 14, back - 1.0, back + 1.0); c.fill();     // the brass back of it
    c.lineWidth = 4; c.strokeStyle = '#14101e'; c.beginPath(); c.arc(x, y, 13, 0, 7); c.stroke();
    c.lineWidth = 2; c.strokeStyle = '#d9a83e'; c.beginPath(); c.arc(x, y, 13, 0, 7); c.stroke();
    g.box(x + face * 2 - 2, y - 17, 6, 5, '#14101e'); g.box(x + face * 2 - 1, y - 16, 4, 3, '#d9a83e');   // valve on top
    for (let n = 0; n < 6; n++) g.box(x + Math.cos(n * 1.05 + 0.3) * 13 - 1, y + Math.sin(n * 1.05 + 0.3) * 13 - 1, 2, 2, '#fff1b8');
    g.box(x - 13, y + 10, 26, 6, '#14101e'); g.box(x - 12, y + 11, 24, 4, '#c5912c'); for (let n = 0; n < 4; n++) g.box(x - 9 + n * 6, y + 12, 2, 2, '#fff1b8');
  },
  backdrop(g) {
    const cam = g.cam(), t = g.time();
    g.sky('#2f8fb0', '#0d2a48');
    g.every(340, 0.6, (x, i) => g.lamp(x + Math.sin(t * 0.7 + i) * 20, 10, 140, '140,220,255', 0.24));
    g.every(190, 0.3, (x, i) => { const s = Math.sin(t * 0.6 + i) * 14; g.poly([[x, 0], [x + 26, 0], [x + 70 + s, g.H], [x + 20 + s, g.H]], 'rgba(200,240,255,0.06)'); }, 120);
    g.every(130, 0.5, (x, i) => { g.ctx.fillStyle = '#143a5a'; g.ctx.beginPath(); g.ctx.ellipse(x, g.FLOOR - cam.y * 0.8 + 20, 44, (30 + (i * 37) % 60) * 0.6, 0, Math.PI, 0); g.ctx.fill(); });
    g.every(97, 0.75, (x, i) => { for (let y = 0; y < 40 + (i * 29) % 50; y += 5) g.box(x + Math.sin(t * 1.6 + i + y / 22) * y / 12, g.FLOOR - cam.y - y, 4, 5, '#1f6150'); });
    for (let x = 0; x < g.View.w; x += 6) g.box(x, 8 - cam.y + Math.sin((x + cam.x) / 23 + t * 2.4) * 2, 6, 2, 'rgba(220,248,255,0.55)');
  },
  front(g) {
    const cam = g.cam(), t = g.time();
    g.every(260, 1.25, (x, i) => { for (let y = 0; y < 40 + (i * 17) % 34; y += 5) g.box(x + Math.sin(t * 1.3 + i + y / 20) * y / 10, g.FLOOR - cam.y - y + 16, 5, 5, 'rgba(8,38,42,0.55)'); });
  },
  drawSolid(g, s, x, y) {
    const box = g.box;
    if (s.kind === 'ground') {
      box(x, y, s.w, s.h, '#6d5638'); box(x, y, s.w, 3, '#d9b978');
      const cols = ['#c9a86a', '#a88a58', '#8c6f48', '#d8c08a', '#7a6a80'];
      for (let gx = Math.max(0, Math.floor((g.cam().x - s.x) / 7) * 7); gx < Math.min(s.w - 4, g.cam().x + g.View.w - s.x); gx += 7)
        for (let gy = 4; gy < 30; gy += 6) box(x + gx + (gy % 12 ? 3 : 0), y + gy, 4, 3, cols[(gx * 7 + gy * 13 + s.x) % 5]);
    } else if (s.kind === 'rock') {
      box(x - 1, y - 1, s.w + 2, s.h + 1, '#14101e'); box(x, y, s.w, s.h, '#5b6578'); box(x, y, s.w, 4, '#8b96aa');
      for (let i = 0; i < s.w / 14; i++) box(x + 6 + i * 14, y + 9 + (i % 3) * 7, 7, 4, '#4a5366');
      box(x + 3, y - 2, s.w * 0.4, 3, '#3f8a5a');
    } else if (s.kind === 'wood') {
      box(x - 1, y - 1, s.w + 2, s.h + 2, '#14101e'); box(x, y, s.w, s.h, '#8a5a32'); box(x, y, s.w, 3, '#c48a50');
      for (let i = 8; i < s.w; i += 17) box(x + i, y + 6, 8, 2, '#5f3c22');
    } else if (s.kind === 'shell') {
      box(x - 1, y - 1, s.w + 2, s.h + 2, '#14101e'); box(x, y, s.w, s.h, '#e8a0b8'); box(x, y, s.w, 3, '#ffd4e0');
      for (let i = 5; i < s.w; i += 8) box(x + i, y + 2, 2, s.h - 2, '#a85a7a');
    } else {
      box(x - 1, y - 1, s.w + 2, s.h + 1, '#14101e'); box(x, y, s.w, s.h, '#8d86a6');
      for (let i = 0; i < s.w; i += 14) box(x + i, y - 6, 8, 6, '#8d86a6');
      for (let j = 6; j < s.h; j += 10) box(x, y + j, s.w, 1, '#6a6486');
      box(x + s.w / 2 - 6, y + 16, 12, 16, '#241c38');
    }
  },
});
