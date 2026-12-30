'use strict';
/* Level 4 - The Stairs. Downward, step by step. New: the marble gun (marbles
 * arc and bounce, and hit twice as hard). Toy cannons, rolling beetles, loose
 * marbles. Boss: the marble drum at the foot of the stairs. */
(() => {
  const solids = [], flags = [], keys = [], toys = [], hazards = [], secrets = [];
  let x = 0, y = 190;
  // each flight: [width of the step, drop to it, gap before it]
  const step = (w, drop, gap) => { x += gap; y += drop; solids.push([x, y, w, 760 - y, 'stair']); const s = { x, y, w }; x += w; return s; };
  step(260, 0, 0);
  const a = step(190, 36, 0); toys.push(['beetle', a.x + 110, a.y]);
  const b = step(230, 36, 0); toys.push(['cannon', b.x + 180, b.y]); keys.push([b.x + 90, b.y - 34]);
  const c = step(150, 36, 46); hazards.push({ type: 'roll', x: c.x + 75, y: c.y, range: 55 });
  const d = step(520, 36, 0); flags.push([d.x + 30, d.y]); toys.push(['beetle', d.x + 150, d.y], ['beetle', d.x + 260, d.y]);
  const e = step(130, 36, 52); toys.push(['cannon', e.x + 100, e.y]); secrets.push([e.x - 34, e.y - 80]);
  const f = step(200, 36, 0); hazards.push({ type: 'roll', x: f.x + 100, y: f.y, range: 80, speed: 1.9 }); keys.push([f.x + 100, f.y - 70]);
  const g1 = step(280, 36, 56); toys.push(['cannon', g1.x + 230, g1.y], ['beetle', g1.x + 110, g1.y]);
  const h = step(520, 36, 0); flags.push([h.x + 30, h.y]); toys.push(['moth', h.x + 150, h.y - 60], ['cannon', h.x + 260, h.y]);
  const i = step(110, 36, 56); secrets.push([i.x + 50, i.y - 90]);
  const j = step(260, 36, 56); keys.push([j.x + 130, j.y - 60]);
  const k = step(200, 36, 0); toys.push(['beetle', k.x + 150, k.y]);
  const l = step(240, 36, 50); secrets.push([l.x + 40, l.y - 96]); keys.push([l.x + 120, l.y - 30]);
  const hall = step(780, 36, 0); flags.push([hall.x + 40, hall.y]); keys.push([hall.x + 110, hall.y - 30]);
  const floor = hall.y, arena = hall.x + 190;
  solids.push([arena + 90, floor - 50, 76, 12, 'mat'], [arena + 380, floor - 50, 76, 12, 'mat']);
  // the pits between flights, for the drawing
  const pits = []; { const st = solids.filter(q => q[4] === 'stair'); for (let n = 1; n < st.length; n++) { const [px, py, pw] = st[n - 1], nx = st[n][0]; if (nx > px + pw) pits.push([px + pw, nx, Math.max(py, st[n][1])]); } }

  // along the banister rails, above the long landing; and a tray that rides a pit
  solids.push([d.x + 90, d.y - 50, 60, 12, 'mat'], [d.x + 190, d.y - 96, 70, 12, 'mat'], [d.x + 390, d.y - 96, 70, 12, 'mat']);
  keys.push([d.x + 420, d.y - 128]);
  const movers = [[d.x + 298, d.y - 96, 56, 12, 'mat', 36, 0, 4], [c.x - 44, c.y - 34, 40, 12, 'mat', 0, 30, 3.4], [g1.x - 52, g1.y - 40, 44, 12, 'mat', 0, 34, 3.8, 0.5]];

  Engine.run({
    n: 3, id: 'stairs', name: 'The Stairs', hint: 'marbles bounce', next: 'The Bathroom', onward: 'level4.html',
    tune: { bpm: 104, root: 52, prog: [0, -4, -5, -7], minor: true, wave: 'square', bass: [0, 2, 4, 6], a: [4, -1, 3, -1, 2, -1, 1, -1, 3, -1, 2, -1, 1, -1, 0, -1], b: [2, 2, -1, 3, 4, -1, 2, -1, 1, 1, -1, 2, 0, -1, -1, -1] },
    ambush: [
      { lo: d.x + 20, waves: [[['beetle', d.x + 420, d.y], ['moth', d.x + 300, d.y - 80]], [['cannon', d.x + 450, d.y], ['beetle', d.x + 60, d.y], ['beetle', d.x + 320, d.y]]] },
    ],
    world: { w: arena + 590, h: 760 }, floor: 758, noGround: true, start: [60, 190],
    solids, movers, flags, keys, toys, hazards, secrets, secretName: 'glass marbles', secretColour: '#8fe0ff',
    pits,
    // the set piece: a great marble comes down the stairs behind him
    chase: { from: h.x + 60, to: hall.x + 40, speed: 176, lead: 150 },
    gun: { kind: 'marble', rate: 0.3, clip: 14, speed: 250 },
    physics: {},
    kinds: {
      cannon: toyKind('cannon', 'walker', { hp: 4, still: true, arc: true }),
      beetle: toyKind('beetle', 'charger', { hp: 2 }),
      moth: toyKind('moth', 'flyer', { bite: 12 }),
    },
    boss: {
      base: 'roll', trick: 'bounce', enter: 'roll', summon: 'beetle', name: 'The Marble Drum', speed: 190, fall: 'spill', cry: [90, 60, 0.7, 'square'], at: [arena + 440, floor - 56], w: 56, h: 56, hp: 15, arena, floor,
      draw(g, k) {
        const ready = k.mode === 'aim', hit = k.mode === 'strike', dazed = k.mode === 'stuck';
        const a = hit ? k.t * 14 : ready ? k.t * 3 : k.t, red = k.flash ? '#fff' : '#a8433a';
        g.ctx.save();
        if (ready) g.ctx.rotate(0.22 + Math.sin(k.t * 22) * 0.1);                                   // rocks back before it rolls
        if (dazed) { g.ctx.translate(0, 29); g.ctx.rotate(Math.sin(k.t * 7) * 0.22); g.ctx.scale(1, 0.84 + Math.sin(k.t * 14) * 0.07); g.ctx.translate(0, -29); }   // a dropped coin
        if (hit) for (let i = 0; i < 3; i++) g.box(30 + i * 5, -16 + i * 14, 18, 2, 'rgba(230,240,255,0.6)');
        g.disc(0, 0, 29, '#14101e'); g.disc(0, 0, 27, red); g.disc(0, 0, 20, k.flash ? '#fff' : '#e2c56a'); g.disc(0, 0, 16, '#1a2338');
        for (let i = 0; i < 6; i++) { const q = a + i * Math.PI / 3; g.disc(Math.cos(q) * 23.5, Math.sin(q) * 23.5, 3, '#8fe0ff'); g.disc(Math.cos(q) * 10, Math.sin(q) * 10, 3, '#c9d2e3'); }
        for (const x of [-6, 6]) {
          if (dazed) { const q = k.t * 10 * Math.sign(x); g.disc(x, -2, 4, '#c9d2e3'); g.box(x - 1 + Math.cos(q) * 2.5, -3 + Math.sin(q) * 2.5, 2, 2, '#14101e'); }
          else g.box(x - 3, ready || hit ? -3 : -4, 6, ready || hit ? 3 : 5, k.lit ? '#ff3348' : '#46202a');
        }
        if (ready || hit) { g.poly([[-11, -10], [-2, -5], [-2, -3], [-11, -7]], '#e2c56a'); g.poly([[11, -10], [2, -5], [2, -3], [11, -7]], '#e2c56a'); g.box(-6, 5, 12, 4, '#ff9a46'); for (let i = 0; i < 3; i++) g.box(-4 + i * 4, 5, 1, 4, '#14101e'); }
        g.ctx.restore();
      },
    },
    exit: 'door', openExit: 'down', storyGround: 'stair', motes: 'rgba(200,215,255,0.25)',
    event(g, t, s) {                                        // one marble goes down, step by step
      const u = Math.max(0, t - 1.6);
      for (let i = 0; i < 4; i++) g.box(g.View.w * 0.5 + i * 34, s.STAGE + i * 6, 34, 40, '#5a3b2e');
      if (u < 2.6) { const x = g.View.w * 0.5 + u * 52, y = s.STAGE - 7 + Math.floor(u * 52 / 34) * 6 - Math.abs(Math.sin(u * 4.7)) * 26 * (1 - u / 3); g.disc(x, y, 7, '#14101e'); g.disc(x, y, 6, '#3f8ac9'); g.disc(x - 2, y - 2, 2, '#eafaff'); }
    },
    intro: ['The door is open a crack. The stairs go down into the dark.', 'He fills his pockets with marbles.', 'They arc, they bounce, and they hit hard.'],
    outro: ['The drum rolls once more, and stops.', 'The thread turns at the bottom stair...', '...toward the sound of dripping water.'],
    backdrop(g) {
      const cam = g.cam();
      g.sky('#24304a', '#141a2c');
      // wallpaper, framed pictures and the banister
      g.every(34, 0.35, x => g.box(x, 0, 12, g.H, '#2b3856'));
      g.every(230, 0.35, (x, i) => { const y = 40 + i * 42 - cam.y * 0.35; g.box(x, y, 60, 46, '#6b521c'); g.box(x + 5, y + 5, 50, 36, ['#3a5a6a', '#5a3a58', '#4a5a40'][i % 3]); g.disc(x + 30, y + 26, 9, '#c9b894'); });
      // coats on their hooks, the hall lamp, a tall clock
      g.every(610, 0.55, (x, i) => {
        const y = 250 - cam.y * 0.55 + i * 70;
        if (y < -140 || y > g.H + 120) return;
        g.box(x, y - 110, 130, 5, '#3d2a24');
        for (let k = 0; k < 3; k++) { g.box(x + 16 + k * 40, y - 108, 3, 8, '#c5912c'); g.poly([[x + 8 + k * 40, y - 56 + k * 7], [x + 17 + k * 40, y - 100], [x + 28 + k * 40, y - 56 + k * 7]], ['#5a3a58', '#3a5a6a', '#6a4a30'][(i + k) % 3]); }
        g.box(x + 330, y - 100, 34, 130, '#4a2e22'); g.disc(x + 347, y - 80, 12, '#c9b894'); g.box(x + 346, y - 88, 2, 9, '#2a1a18'); g.box(x + 340, y - 46 + Math.sin(g.time() * 3) * 3, 14, 14, '#c5912c');
        g.box(x + 219, y - 160, 2, 26, '#6b521c'); g.box(x + 214, y - 119, 12, 3, '#fff1b8'); g.lamp(x + 220, y - 116, 110, '255,190,100', 0.42);
        g.poly([[x + 204, y - 118], [x + 236, y - 118], [x + 228, y - 134], [x + 212, y - 134]], '#e2b56a');
      });
    },
    haze: 'rgba(10,12,34,0.2)',
    decor(g) {                                             // the banister that follows the stairs down, and what hangs beside it
    const cam = g.cam(), t = g.time(), box = g.box, each = (gap, at, fn) => { for (let n = Math.floor((cam.x - at - 260) / gap); n * gap + at - cam.x < g.View.w + 60; n++) if (n >= 0) fn(n * gap + at - cam.x, n); };
    for (const s of solids) {
      if (s[4] !== 'stair') continue;
      const [wx, wy, w] = s;
      if (wx + w - cam.x < -20 || wx - cam.x > g.View.w + 20) continue;
      const y = wy - cam.y;
      for (let i = 10; i < w; i += 32) { box(wx + i - cam.x, y - 40, 5, 40, '#4a2e24'); box(wx + i - cam.x - 1, y - 24, 7, 6, '#5a3b2e'); box(wx + i - cam.x + 1, y - 40, 1, 40, '#8a6248'); }
      box(wx - cam.x, y - 46, w, 7, '#3d2820');
      box(wx - cam.x - 3, y - 54, 9, 54, '#5a3b2e'); g.disc(wx - cam.x + 1.5, y - 57, 6, '#8a6248');
      const px = wx + w / 2 - cam.x;
      if (w > 180) { box(px - 26, y - 150, 52, 42, '#8a6a2a'); box(px - 21, y - 145, 42, 32, '#3a5a6a'); g.poly([[px - 21, y - 113], [px - 4, y - 132], [px + 8, y - 120], [px + 21, y - 136], [px + 21, y - 113]], '#4a7a5a'); g.disc(px + 10, y - 138, 4, '#f1e9c8'); }
      else { g.lamp(px, y - 112, 96, '255,190,100', 0.48); box(px - 3, y - 112, 6, 14, '#c5912c'); g.poly([[px - 12, y - 112], [px + 12, y - 112], [px + 7, y - 130], [px - 7, y - 130]], '#e8b86a'); }
    }
  },
    drawSolid(g, s, x, y) {
      if (s.kind === 'mat') { g.box(x - 1, y - 1, s.w + 2, s.h + 2, '#14101e'); g.box(x, y, s.w, s.h, '#6a4a80'); g.box(x, y, s.w, 3, '#9a78b0'); return; }
      g.box(x - 1, y - 1, s.w + 2, s.h, '#14101e'); g.box(x, y, s.w, s.h, '#5a3b2e'); g.box(x, y, s.w, 6, '#b07a4a');
      g.box(x + 10, y, s.w - 20, 4, '#8a3348'); g.box(x + 10, y, s.w - 20, 1, '#c95a70'); g.box(x + 6, y + 8, s.w - 12, 2, '#d9a84e'); for (let i = 18; i < s.w - 10; i += 26) g.poly([[x + i, y + 9], [x + i + 5, y + 13], [x + i, y + 17], [x + i - 5, y + 13]], '#8a3348');
      for (let j = 16; j < Math.min(s.h, g.H); j += 36) g.box(x, y + j, s.w, 2, '#4a2e24');
    },
  });
})();
