'use strict';
/* Level 5 - The Bathroom. Slippery tiles and deep water. New: the soap bubble
 * gun (a bubble lifts a small toy clean off its feet). Ducks, frogs, dripping
 * taps. Boss: the wind-up whale. */
(() => {
  const solids = [], hazards = [];
  // soapy stretches of floor
  for (const [x, w] of [[520, 160], [1180, 200], [2060, 240]]) solids.push([x, 318, w, 6, 'slick']);
  // stepping over the water: soap bars and sponges
  solids.push([870, 286, 50, 12, 'soap'], [965, 262, 50, 12, 'sponge'], [1600, 290, 46, 12, 'sponge'], [1690, 250, 46, 12, 'soap'],
    [1785, 214, 70, 12, 'sponge'], [1900, 270, 46, 12, 'soap'], [2540, 280, 56, 12, 'soap'], [2640, 244, 56, 12, 'sponge'], [2740, 280, 56, 12, 'soap'],
    [3345, 270, 70, 14, 'soap'], [3470, 222, 70, 14, 'sponge'], [3900, 272, 80, 12, 'soap'], [4200, 272, 80, 12, 'soap']);
  // stepping stones over the part that fills and drains
  [2905, 3015, 3125, 3235].forEach((x, i) => solids.push([x, i % 2 ? 234 : 270, 92, 12, i % 2 ? 'soap' : 'sponge']));
  for (const x of [760, 1350, 1780, 2250, 2900, 3420]) hazards.push({ type: 'drop', x, y: 70, to: 320, period: 2.4 + (x % 7) / 10 });

  // up among the shelves; soap that drifts on the deep water
  solids.push([1140, 272, 56, 12, 'soap'], [1230, 228, 60, 12, 'sponge'], [1430, 228, 60, 12, 'soap']);
  const movers = [[1340, 228, 50, 12, 'soap', 36, 0, 4.2], [1760, 300, 54, 12, 'sponge', 130, 0, 7], [2600, 190, 50, 12, 'soap', 80, 0, 5]];

  Engine.run({
    n: 4, id: 'bathroom', name: 'The Bathroom', hint: 'bubbles lift small toys', next: 'The Kitchen at Night', onward: 'level5.html',
    tune: { bpm: 108, root: 60, prog: [0, -3, 5, 7], minor: false, wave: 'sine', bass: [0, 4], box: [0, 4, 7, 12, 16, 12, 7, 4], a: [0, -1, 1, -1, 2, -1, -1, 1, 3, -1, -1, 2, 1, -1, -1, -1], b: [4, -1, -1, 3, 2, -1, -1, 3, 4, -1, 5, -1, 2, -1, -1, -1] },
    ambush: [
      { lo: 1070, waves: [[['frog', 1450, 320], ['duck', 1120, 320]], [['duck', 1480, 320], ['frog', 1300, 320], ['moth', 1250, 190]]] },
    ],
    world: { w: 4480, h: 360 }, floor: 320, start: [60, 320],
    gaps: [[850, 1040], [1580, 1970], [2520, 2820], [2895, 3440]],
    solids, movers, hazards,
    // the set piece: the bath overflows, and drains, and overflows
    tide: { x0: 2890, x1: 3440, low: 344, high: 262, period: 8, bias: -0.6 }, water: true,
    gun: { kind: 'bubble', rate: 0.28, clip: 16, speed: 190 },
    physics: {},
    kinds: {
      duck: toyKind('duck', 'charger', { hp: 2 }),
      frog: toyKind('frog', 'hopper', { hp: 2 }),
      moth: toyKind('moth', 'flyer', { bite: 12 }),
      diver: toyKind('diver', 'walker', { hp: 3 }),
    },
    toys: [['duck', 420, 320], ['frog', 720, 320], ['moth', 945, 190], ['duck', 1130, 320], ['frog', 1300, 320], ['diver', 1480, 320],
      ['moth', 1740, 170], ['frog', 2040, 320], ['duck', 2200, 320], ['diver', 2400, 320], ['moth', 2660, 170],
      ['moth', 3060, 190], ['moth', 3200, 180], ['diver', 3380, 270], ['frog', 3620, 320]],
    flags: [[1090, 320], [2030, 320], [2860, 320], [3660, 320]],
    keys: [[980, 226], [1490, 290], [1815, 176], [2660, 208], [3490, 186], [3160, 200], [1456, 196]],
    secrets: [[700, 232], [1815, 130], [2660, 160]], secretName: 'bath beads', secretColour: '#7fe0c0',
    boss: {
      base: 'spit', trick: 'suck', enter: 'rise', summon: 'duck', name: 'The Wind-up Whale', bite: 22, fall: 'sink', cry: [180, 520, 0.9, 'sine'], at: [4300, 264], w: 90, h: 56, hp: 28, arena: 3800, floor: 320,
      draw(g, k) {
        const ready = k.mode === 'aim', hit = k.mode === 'stuck' && k.m > 1.25, dazed = k.mode === 'stuck' && !hit;
        const c = k.flash ? '#fff' : '#3f6f9a', swing = ready ? -12 + Math.sin(k.t * 30) * 2 : dazed ? 14 : hit ? 6 : Math.sin(k.t * 4) * 4;
        g.ctx.save(); if (ready) g.ctx.scale(1.07, 1.09); if (dazed) { g.ctx.translate(0, 28); g.ctx.rotate(Math.sin(k.t * 3) * 0.08); g.ctx.scale(1.06, 0.88); g.ctx.translate(0, -28); }
        g.poly([[-46, 6], [-38, -20], [-4, -28], [30, -14], [52, -30 + swing], [52, 2 + swing], [34, 10], [20, 29], [-32, 28]], '#14101e');
        g.poly([[-43, 6], [-35, -17], [-4, -25], [28, -11], [49, -26 + swing], [49, -1 + swing], [32, 7], [18, 26], [-30, 25]], c);
        g.box(-40, 10, 58, 12, k.flash ? '#fff' : '#d8e4ee');
        for (let i = 0; i < 7; i++) g.box(-36 + i * 8, 11, 2, 10, '#8aa4bc');
        if (ready) { g.poly([[-46, -2], [-8, 8], [-46, 24]], '#14101e'); g.poly([[-42, 3], [-16, 9], [-42, 18]], '#7a2438'); for (let i = 0; i < 4; i++) { g.box(-42 + i * 6, 2 + i * 1.4, 3, 4, '#f4f0e4'); g.box(-42 + i * 6, 17 - i * 1.7, 3, 4, '#f4f0e4'); } }
        else g.box(-42, 6, 20, 2, '#14101e');
        if (dazed) { const q = k.t * 8; g.disc(-26, -6, 7, '#e8eef2'); g.box(-27 + Math.cos(q) * 4, -7 + Math.sin(q) * 4, 3, 3, '#14101e'); g.box(-27 - Math.cos(q) * 2, -7 - Math.sin(q) * 2, 2, 2, '#14101e'); }
        else { g.box(-30, -8, 8, 7, '#14101e'); g.box(-29, -7, 6, 5, k.lit ? '#ff3348' : '#46202a'); }
        if (ready) g.poly([[-34, -14], [-18, -8], [-18, -11], [-34, -18]], '#14101e');
        if (hit) { g.box(-6, -66, 6, 28, '#bfe8ff'); for (const s of [-1, 1]) g.poly([[-3, -66], [s * 24, -58], [s * 20, -50], [-3, -61]], '#bfe8ff'); }
        g.box(-4, -36, 4, 10, '#c5912c'); g.box(-11, -41, 8, 7, '#ffd36e'); g.box(1, -41, 8, 7, '#ffd36e');
        if (ready) for (let i = 0; i < 8; i++) g.box(-12 + (i * 5) % 17, -42 - (k.t * 60 + i * 9) % 30, 2, 2, '#bfe8ff');
        g.ctx.restore();
      },
    },
    exit: 'door', openExit: 'flat', motes: 'rgba(255,255,255,0.35)',
    event(g, t, s) {                                        // a duck floats by... then something bigger
      const water = s.STAGE - 26, W = g.View.w;
      g.box(W * 0.42, water, W * 0.58, 30, 'rgba(47,122,154,0.85)');
      const x = W * 0.95 - t * W * 0.09;
      if (x > W * 0.45) s.toy('duck', x, water + 3 + Math.sin(t * 4) * 2, -1);
      if (t > 3) { const u = Math.min(1, (t - 3) / 1.6); g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(W * 0.42, water, W * 0.58, 30); g.ctx.clip(); g.ctx.globalAlpha = 0.55 * u; g.disc(W * 0.95 - (t - 3) * W * 0.08, water + 16, 34, '#10283c'); g.ctx.restore(); }
    },
    overScene(g, t, s) { g.box(g.View.w * 0.42, s.STAGE - 14, g.View.w * 0.58, 18, 'rgba(47,122,154,0.6)'); },
    intro: ['Someone left the tap running.', 'The thread crosses the wet tiles.', 'He borrows the bubble pipe. Careful: the floor is slippery.'],
    outro: ['The whale sighs out its last spray.', 'Under the door the thread goes, and along the hall...', '...to the humming kitchen.'],
    drawDrop(g, x, y) { g.disc(x, y + 2, 5, '#14101e'); g.disc(x, y + 2, 4, '#7fc8ff'); g.poly([[x - 3, y], [x, y - 8], [x + 3, y]], '#7fc8ff'); },
    backdrop(g) {
      const cam = g.cam(), t = g.time();
      g.sky('#9ab8c4', '#54707e');
      g.every(32, 0.5, x => g.box(x, 0, 2, g.H, '#c4dae2'));
      for (let y = 10; y < g.H; y += 32) g.box(0, y - cam.y * 0.5 % 32, g.View.w, 2, '#c4dae2');
      g.every(700, 0.5, x => { g.box(x, 40, 130, 110, '#e8e2d2'); g.box(x + 8, 48, 114, 94, '#a8c8d8'); g.box(x + 20, 56, 8, 60, '#ffffff66'); });
      g.every(430, 0.62, x => { const y = 76 - cam.y * 0.62; g.box(x + 140, y - 10, 4, 12, '#8a93a8'); g.disc(x + 142, y + 8, 9, '#fff4d0'); g.box(x + 133, y, 18, 4, '#8a93a8'); g.lamp(x + 142, y + 8, 92, '255,214,150', 0.42); });   // wall lamps
      g.every(520, 0.7, x => { g.box(x + 300, 60, 60, 12, '#c9d2e3'); g.box(x + 348, 72, 12, 18, '#c9d2e3'); });
      // shelves of bottles, a towel on its rail, the bath itself
      g.every(430, 0.62, (x, i) => {
        const y = 170 - cam.y * 0.62;
        g.box(x, y, 92, 5, '#8fa6b2');
        for (let k = 0; k < 4; k++) { const h = 18 + (i * 7 + k * 11) % 22, c = ['#6a9a8a', '#b07a9a', '#c9a84a', '#6a86b0'][(i + k) % 4]; g.box(x + 8 + k * 21, y - h, 13, h, c); g.box(x + 12 + k * 21, y - h - 6, 5, 6, '#e8e2d2'); g.box(x + 10 + k * 21, y - h + 3, 2, h - 8, '#ffffff55'); }
        g.box(x + 190, y - 40, 110, 4, '#c9d2e3'); g.box(x + 206, y - 38, 62, 92, '#c8707a'); for (let j = 0; j < 3; j++) g.box(x + 206, y + 20 + j * 9, 62, 3, '#e8c0c0');
      });
      g.every(880, 0.82, x => { const y = 300 - cam.y * 0.82; g.poly([[x + 40, y - 46], [x + 330, y - 46], [x + 306, y + 20], [x + 66, y + 20]], '#c4d2d8'); g.box(x + 30, y - 54, 310, 10, '#a9bcc6'); for (let k = 0; k < 9; k++) g.disc(x + 60 + k * 30, y - 56 - (k % 3) * 4, 9 + k % 3 * 2, '#eef6fa'); });
    },
    haze: 'rgba(20,44,62,0.16)',
    decor(g) {                                             // pipes and taps, mats, a loo roll, a cup of brushes
    const cam = g.cam(), t = g.time(), box = g.box, each = (gap, at, fn) => { for (let n = Math.floor((cam.x - at - 260) / gap); n * gap + at - cam.x < g.View.w + 60; n++) if (n >= 0) fn(n * gap + at - cam.x, n); };
    const f = 320 - cam.y;
    each(520, 130, (x, n) => {
      if (n % 3 === 0) { box(x, f - 150, 10, 150, '#8a9cae'); box(x + 2, f - 150, 2, 150, '#e8f2f8'); box(x - 5, f - 96, 20, 8, '#6a7c8e'); box(x - 22, f - 160, 54, 10, '#c9d6e0'); g.disc(x + 5, f - 168, 8, '#d9563f');
        const u = (t * 0.9 + n) % 1; box(x - 18, f - 148 + u * u * 130, 3, 6, '#bfe8ff'); }
      else if (n % 3 === 1) { box(x, f - 116, 56, 6, '#c9d2e3'); g.disc(x + 28, f - 92, 25, '#eef0ea'); g.disc(x + 28, f - 92, 8, '#a89a7a'); box(x + 40, f - 92, 13, 42 + Math.sin(t + n) * 2, '#eef0ea'); }
      else { box(x, f - 40, 40, 40, '#4a8a9a'); box(x + 3, f - 36, 34, 5, '#8fd0dc'); for (let i = 0; i < 3; i++) { const c = ['#d9563f', '#ffd36e', '#6cbf5a'][i]; box(x + 7 + i * 11, f - 76 + i * 5, 4, 38, c); box(x + 4 + i * 11, f - 82 + i * 5, 10, 8, '#eef2f8'); } }
    });
    each(380, 300, x => { g.ctx.globalAlpha = 0.5; g.disc(x, f - 60 + Math.sin(t * 0.8) * 8, 5, '#eef8ff'); g.disc(x + 26, f - 98 + Math.cos(t * 0.6) * 10, 3, '#eef8ff'); g.ctx.globalAlpha = 1; });
  },
    drawSolid(g, s, x, y) {
      if (s.kind === 'ground') { g.box(x, y, s.w, s.h, '#d8d2c4'); g.box(x, y, s.w, 5, '#f4f0e4'); for (let i = 0; i < s.w; i += 40) g.box(x + i, y, 2, s.h, '#a8a294'); g.box(x, y + 24, s.w, 2, '#a8a294'); for (let i = 0; i < s.w; i += 40) { g.box(x + i + 6, y + 8, 10, 2, '#ffffff'); g.box(x + i + 2, y + 26, 36, 14, (i / 40) % 2 ? '#c6d6da' : '#d8d2c4'); } return; }
      if (s.kind === 'slick') { g.box(x, y, s.w, 6, 'rgba(120,200,255,0.55)'); for (let i = 6; i < s.w; i += 22) g.box(x + i, y - 1 + Math.sin(g.time() * 3 + i) * 1, 4, 3, '#ffffff'); return; }
      g.box(x - 1, y - 1, s.w + 2, s.h + 2, '#14101e');
      if (s.kind === 'soap') { g.box(x, y, s.w, s.h, '#e8a0c0'); g.box(x, y, s.w, 3, '#ffd4e6'); }
      else { g.box(x, y, s.w, s.h, '#e8c94e'); for (let i = 5; i < s.w; i += 9) g.box(x + i, y + 4 + i % 3, 3, 3, '#a88a2e'); }
    },
  });
})();
