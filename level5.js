'use strict';
/* Level 6 - The Kitchen at Night. Worktops, the sink, the hob. New: the rubber
 * band gun (three at once) and springy jar lids. Toasters, egg timers, gas
 * flames. Boss: the clockwork egg beater. */
(() => {
  const solids = [[640, 270, 90, 50, 'jar'], [1000, 262, 100, 12, 'shelf'], [1140, 214, 100, 12, 'shelf'],
    [1900, 250, 80, 12, 'shelf'], [2030, 210, 80, 12, 'shelf'], [2160, 170, 130, 12, 'shelf'],
    [2740, 274, 70, 46, 'jar'], [2870, 232, 60, 88, 'jar'], [3450, 268, 90, 12, 'shelf'], [3930, 270, 80, 12, 'shelf'], [4230, 270, 80, 12, 'shelf']];
  const hazards = [1480, 1560, 2480].map((x, i) => ({ type: 'jet', x, y: 320, t: i }));
  // the set piece: the hob lights one ring after another, in a wave
  for (let i = 0; i < 6; i++) hazards.push({ type: 'jet', x: 3220 + i * 72, y: 320, t: (i % 2) * 1.5 });

  // a shelf run over the first cupboards, and ladles that swing across the sinks
  solids.push([330, 272, 70, 12, 'shelf'], [430, 228, 70, 12, 'shelf'], [630, 186, 90, 12, 'shelf']);
  const movers = [[540, 200, 48, 12, 'shelf', 40, 0, 3.6], [855, 262, 50, 12, 'shelf', 34, 0, 3], [2355, 250, 50, 12, 'shelf', 40, 14, 3.4], [3065, 252, 50, 12, 'shelf', 34, 10, 2.8]];

  Engine.run({
    n: 5, id: 'kitchen', name: 'The Kitchen at Night', hint: 'jar lids bounce', next: 'The Attic', onward: 'level6.html',
    tune: { bpm: 120, root: 55, prog: [0, 3, -2, -5], minor: true, wave: 'square', bass: [0, 3, 6], a: [0, 1, -1, 2, -1, 0, 3, -1, 2, -1, 1, -1, 0, -1, 4, -1], b: [3, -1, 3, 2, -1, 1, -1, 2, 4, -1, 4, 3, -1, 2, -1, -1] },
    ambush: [
      { lo: 1250, waves: [[['teeth', 1650, 320], ['moth', 1500, 180]], [['timer', 1680, 320], ['beetle', 1300, 320], ['toaster', 1600, 320]]] },
    ],
    world: { w: 4500, h: 360 }, floor: 320, start: [60, 320],
    gaps: [[820, 940], [2320, 2440], [3040, 3140]],
    solids, movers, hazards,
    springs: [[765, 320], [1800, 320], [2270, 320], [3010, 320]],
    gun: { kind: 'band', rate: 0.3, clip: 16, speed: 360 },
    physics: {},
    kinds: {
      toaster: toyKind('toaster', 'shell', { hp: 4 }),
      timer: toyKind('timer', 'walker', { hp: 3 }),
      teeth: toyKind('teeth', 'charger', { hp: 3 }),
      beetle: toyKind('beetle', 'charger', { hp: 3 }),
      moth: toyKind('moth', 'flyer', { bite: 12 }),
    },
    toys: [['timer', 420, 320], ['teeth', 580, 320], ['moth', 870, 200], ['toaster', 1060, 320], ['timer', 1185, 214], ['beetle', 1350, 320],
      ['moth', 1520, 200], ['toaster', 1680, 320], ['teeth', 1980, 320], ['timer', 2220, 170], ['moth', 2380, 180], ['toaster', 2600, 320],
      ['beetle', 2660, 320], ['moth', 3090, 200], ['moth', 3470, 160]],
    flags: [[980, 320], [2460, 320], [3160, 320], [3700, 320]],
    keys: [[1185, 180], [1520, 250], [2215, 126], [2900, 176], [3495, 232], [3600, 286], [672, 152]],
    secrets: [[765, 170], [2270, 90], [3010, 140]], secretName: 'sugar stars', secretColour: '#8dffb0',
    boss: {
      base: 'slam', trick: 'spin', enter: 'drop', summon: 'teeth', name: 'The Great Egg Beater', speed: 210, bite: 24, fall: 'unwind', cry: [300, 700, 0.5, 'square'], at: [4340, 244], w: 56, h: 76, hp: 48, arena: 3820, floor: 320,
      draw(g, k) {
        const steel = k.flash ? '#fff' : '#b8c2d0', spin = k.t * (k.mode === 'strike' ? 24 : 6), c = g.ctx;
        for (const x of [-13, 13]) {
          c.strokeStyle = '#14101e'; c.lineWidth = 5; c.beginPath(); c.ellipse(x, 20, 4 + Math.abs(Math.cos(spin)) * 10, 18, 0, 0, 7); c.stroke();
          c.strokeStyle = steel; c.lineWidth = 2; c.beginPath(); c.ellipse(x, 20, 4 + Math.abs(Math.cos(spin)) * 10, 18, 0, 0, 7); c.stroke();
          c.beginPath(); c.ellipse(x, 20, 2 + Math.abs(Math.sin(spin)) * 8, 18, 0, 0, 7); c.stroke();
        }
        g.disc(0, -12, 20, '#14101e'); g.disc(0, -12, 18, k.flash ? '#fff' : '#a8433a');
        for (let i = 0; i < 8; i++) g.box(Math.cos(i * 0.785 + spin / 3) * 14 - 1, -13 + Math.sin(i * 0.785 + spin / 3) * 14, 3, 3, '#ffd36e');
        for (const x of [-8, 5]) g.box(x, -16, 5, 5, k.lit ? '#fff1b8' : '#46202a');
        g.box(-3, -40, 6, 12, '#8a5a32'); g.box(-10, -45, 20, 7, '#c48a50');
      },
    },
    exit: 'up', openExit: 'flat', motes: 'rgba(200,235,255,0.25)',
    event(g, t, s) {                                        // the fridge opens by itself
      const x = g.View.w * 0.55, u = Math.max(0, Math.min(1, (t - 2) / 1.2));
      g.box(x, s.STAGE - 130, 66, 130, '#c9d2e3'); g.box(x + 4, s.STAGE - 126, 58, 122, '#dff4ff');
      for (let i = 1; i < 4; i++) g.box(x + 4, s.STAGE - 126 + i * 30, 58, 3, '#8aa4bc');
      if (u > 0) g.poly([[x + 4, s.STAGE - 126], [x - 90 * u, s.STAGE], [x + 4, s.STAGE]], 'rgba(200,235,255,0.22)');
      g.box(x, s.STAGE - 130, 66 * (1 - u * 0.88), 130, '#aab4c8'); g.box(x + 66 * (1 - u * 0.88) - 6, s.STAGE - 90, 3, 30, '#5f6a80');
    },
    intro: ['The fridge hums. The clock says three.', 'The thread runs along the worktop.', 'Rubber bands from the drawer: three at a time.'],
    outro: ['The egg beater winds down, blade by blade.', 'The thread goes up, past the ceiling hatch...', '...into the attic, where it all began.'],
    backdrop(g) {
      const cam = g.cam(), t = g.time();
      g.sky('#20263c', '#0f1222');
      g.every(150, 0.4, (x, i) => { g.box(x, 24, 132, 100, '#2e3450'); g.box(x + 6, 30, 120, 88, '#262c46'); g.box(x + 62, 70, 8, 14, '#c5912c'); });
      // the fridge, left open: a slab of cold light
      if (!g.story()) g.every(900, 0.6, x => g.lamp(x + 245, 180, 170, '170,215,255', 0.26));
      if (!g.story()) g.every(900, 0.6, x => { g.box(x + 200, 60, 90, 240, '#c9d2e3'); g.box(x + 208, 68, 74, 224, '#dff4ff'); g.poly([[x + 208, 68], [x + 80, 320], [x + 208, 292]], 'rgba(200,235,255,0.10)'); for (let j = 0; j < 4; j++) g.box(x + 208, 110 + j * 52, 74, 3, '#8aa4bc'); });
      // a rail of pans and ladles, jars on their shelf, the window and its moon
      g.every(520, 0.8, (x, i) => {
        const y = 134 - cam.y * 0.8;
        g.box(x, y, 190, 4, '#7f8aa3');
        for (let k = 0; k < 3; k++) { const sw = Math.sin(t * 1.3 + i + k) * 2, px = x + 34 + k * 62; g.box(px + sw / 2, y + 4, 3, 30, '#7f8aa3'); if (k === 1) { g.disc(px + sw + 1, y + 50, 18, '#3a4258'); g.disc(px + sw + 1, y + 50, 13, '#525c78'); } else { g.disc(px + sw + 1, y + 40, 9, '#8a93a8'); g.disc(px + sw + 1, y + 38, 6, '#5f6a80'); } }
      });
      g.every(760, 0.45, x => { const y = 190 - cam.y * 0.45; g.box(x + 420, y - 110, 120, 90, '#3a4060'); g.box(x + 426, y - 104, 108, 78, '#1c2a55'); g.disc(x + 506, y - 80, 11, '#f1e9c8'); g.box(x + 478, y - 104, 4, 78, '#3a4060'); g.box(x + 60, y + 10, 150, 5, '#3a4060'); for (let k = 0; k < 5; k++) { g.box(x + 70 + k * 28, y - 16, 20, 26, ['#5a7a80', '#8a6a4a', '#6a5a80'][k % 3]); g.box(x + 70 + k * 28, y - 20, 20, 5, '#8a7a50'); } });
    },
    haze: 'rgba(8,10,30,0.18)',
    decor(g) {                                             // the units along the wall: drawers, the oven's glow, taps and crockery
    const cam = g.cam(), t = g.time(), box = g.box, each = (gap, at, fn) => { for (let n = Math.floor((cam.x - at - 260) / gap); n * gap + at - cam.x < g.View.w + 60; n++) if (n >= 0) fn(n * gap + at - cam.x, n); };
    const f = 320 - cam.y;
    each(150, 20, (x, n) => {
      if (n % 5 === 2) { box(x, f - 76, 112, 76, '#3a4258'); box(x + 8, f - 58, 96, 46, '#161a2a'); g.lamp(x + 56, f - 34, 92, '255,130,50', 0.5); box(x + 14, f - 34, 84, 2, '#ff9a4a'); box(x + 8, f - 66, 96, 4, '#c9d2e3'); for (let i = 0; i < 4; i++) g.disc(x + 20 + i * 24, f - 71, 3, '#aab4c8'); }
      else { box(x, f - 76, 112, 76, '#333a54'); box(x, f - 80, 118, 6, '#2a3046'); for (const j of [-68, -44]) { box(x + 8, f + j, 96, 20, '#3e4664'); box(x + 44, f + j + 8, 24, 3, '#c5912c'); }
        if (n % 5 === 0) { box(x + 56, f - 112, 5, 32, '#aab4c8'); box(x + 40, f - 112, 21, 5, '#aab4c8'); const u = (t * 1.1 + n) % 1; box(x + 42, f - 106 + u * 26, 2, 4, '#bfe8ff'); }
        if (n % 5 === 3) for (let i = 0; i < 4; i++) { box(x + 24 + i * 3, f - 86 - i * 7, 60 - i * 6, 5, i % 2 ? '#d8e4ee' : '#8fb8d0'); }
        if (n % 5 === 4) { box(x + 30, f - 110, 26, 30, '#a8433a'); box(x + 56, f - 102, 10, 14, '#a8433a'); box(x + 36, f - 116, 14, 6, '#c9d2e3'); for (let i = 0; i < 3; i++) box(x + 36 + i * 6 + Math.sin(t * 2 + i) * 3, f - 126 - ((t * 14 + i * 9) % 22), 3, 3, 'rgba(230,240,255,0.4)'); } }
    });
  },
    drawSolid(g, s, x, y) {
      if (s.kind === 'ground') { g.box(x, y, s.w, s.h, '#4a5468'); g.box(x, y, s.w, 6, '#aab4c8'); for (let i = 0; i < s.w; i += 34) { g.box(x + i, y + 6, 33, 16, (i / 34) % 2 ? '#525c72' : '#465064'); g.box(x + i + 10, y + 12, 8, 3, '#5f6a80'); g.box(x + i + 3, y + 1, 12, 1, '#eef2f8'); } return; }
      g.box(x - 1, y - 1, s.w + 2, s.h + 2, '#14101e');
      if (s.kind === 'jar') { g.box(x, y, s.w, s.h, '#6fa0a8'); g.box(x, y, s.w, 8, '#c5912c'); g.box(x + 8, y + 12, 6, s.h - 16, '#dff4ff66'); g.box(x + s.w / 2 - 14, y + s.h / 2, 28, 14, '#f1e3bc'); }
      else { g.box(x, y, s.w, s.h, '#8a5a32'); g.box(x, y, s.w, 3, '#c48a50'); }
    },
  });
})();
