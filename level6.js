'use strict';
/* Level 7 - The Attic. Dark, but for his own light and a few lanterns. The
 * dash and the bouncing lids come back, with toys from every room. Boss: the
 * Great Winder, who uses every trick the others had. */
(() => {
  const solids = [[560, 270, 70, 50, 'crate'], [700, 220, 70, 100, 'crate'], [1000, 262, 80, 12, 'beam'], [1130, 218, 80, 12, 'beam'],
    [1260, 174, 110, 12, 'beam'], [1760, 280, 60, 40, 'crate'], [2180, 272, 60, 12, 'beam'], [2296, 240, 60, 12, 'beam'], [2420, 272, 60, 12, 'beam'],
    [2900, 262, 80, 58, 'crate'], [3040, 206, 80, 114, 'crate'], [3556, 274, 90, 12, 'beam'], [3696, 240, 90, 12, 'beam'],
    [4420, 270, 80, 12, 'beam'], [4740, 270, 80, 12, 'beam'], [4575, 224, 90, 12, 'beam']];
  const hazards = [{ type: 'spike', x: 880, y: 320 }, { type: 'spike', x: 1560, y: 320 }, { type: 'jet', x: 1900, y: 320 }, { type: 'jet', x: 2000, y: 320, t: 1.5 },
    { type: 'roll', x: 2700, y: 320, range: 90, speed: 2 }, { type: 'drop', x: 3300, y: 60, to: 320 }, { type: 'drop', x: 3420, y: 60, to: 320, period: 2.6 }, { type: 'spike', x: 3900, y: 320 }];

  // up in the rafters, and trunks that swing on their ropes
  solids.push([2560, 272, 60, 12, 'beam'], [2650, 228, 66, 12, 'beam'], [2860, 196, 70, 12, 'beam'], [200, 272, 60, 12, 'beam'], [290, 228, 90, 12, 'beam']);
  const movers = [[2766, 210, 56, 12, 'beam', 34, 0, 4], [2310, 196, 52, 12, 'beam', 70, 0, 5.4], [3660, 180, 52, 12, 'beam', 90, 0, 6]];

  Engine.run({
    n: 6, id: 'attic', name: 'The Attic', hint: 'dash, and watch the dark', next: '', onward: 'index.html',
    tune: { bpm: 96, root: 48, prog: [0, 1, -4, -5], minor: true, wave: 'triangle', bass: [0], box: [0, 7, 12, 15, 19, 15, 12, 7], a: [0, -1, -1, -1, 1, -1, -1, -1, 2, -1, 1, -1, 0, -1, -1, -1], b: [3, -1, -1, 2, -1, -1, 1, -1, 4, -1, -1, 3, 2, -1, -1, -1] },
    ambush: [
      { lo: 1290, waves: [[['teeth', 1700, 320], ['owl', 1500, 180]], [['frog', 1340, 320], ['diver', 1700, 320], ['moth', 1500, 170]]] },
    ],
    world: { w: 4960, h: 360 }, floor: 320, start: [60, 320],
    gaps: [[2160, 2500], [3540, 3820]],
    solids, movers, hazards,
    springs: [[1420, 320], [3150, 320]],
    gun: { kind: 'cork', rate: 0.14, clip: 30, speed: 370 },
    physics: { extra: 'dash' },
    dark: 0.86, motes: 'rgba(240,220,190,0.3)',
    // the set piece: carry the lantern through the thick of them
    lantern: { x: 3850, y: 320, to: 4230 },
    threadEnds: true,
    lamps: [[320, 190], [2680, 190], [2340, 160], [3690, 145], [300, 250], [1300, 130], [2320, 150], [2960, 200], [3620, 180], [4100, 240], [4400, 200], [4800, 200]],
    kinds: {
      duck: toyKind('duck', 'charger', { hp: 2 }), beetle: toyKind('beetle', 'charger', { hp: 3 }), teeth: toyKind('teeth', 'charger', { hp: 3 }), cannon: toyKind('cannon', 'walker', { hp: 4, still: true, arc: true }),
      diver: toyKind('diver', 'walker', { hp: 3 }), frog: toyKind('frog', 'hopper', { hp: 3 }), toaster: toyKind('toaster', 'shell', { hp: 4 }),
      clam: toyKind('clam', 'shell', { hp: 3 }), owl: toyKind('owl', 'flyer', { hp: 2 }), moth: toyKind('moth', 'flyer', { bite: 12 }),
    },
    toys: [['teeth', 420, 320], ['moth', 640, 190], ['diver', 735, 220], ['frog', 960, 320], ['owl', 1180, 140], ['cannon', 1340, 174], ['teeth', 1650, 320],
      ['toaster', 1830, 320], ['moth', 2060, 210], ['owl', 2320, 140], ['clam', 2580, 320], ['frog', 2800, 320], ['cannon', 3090, 206], ['owl', 3250, 200],
      ['teeth', 3470, 320], ['moth', 3660, 150], ['teeth', 3930, 320], ['toaster', 3990, 320], ['cannon', 4060, 320], ['diver', 4120, 320], ['frog', 4180, 320], ['owl', 4020, 180]],
    flags: [[1500, 320], [2540, 320], [3200, 320], [4200, 320]],
    keys: [[735, 182], [1310, 138], [2000, 250], [2325, 200], [3080, 168], [3740, 204], [4150, 286], [2894, 164], [335, 194]],
    secrets: [[1420, 170], [2325, 160], [3745, 170]], secretName: 'old brass keys', secretColour: '#ffd36e',
    boss: {
      base: 'winder', enter: 'thread', summon: 'teeth', name: 'The Great Winder', speed: 200, bite: 22, cry: [60, 420, 0.8, 'sawtooth'], at: [4790, 240], w: 88, h: 80, hp: 66, arena: 4300, floor: 320,
      draw(g, k) {
        const c = k.flash ? '#fff' : '#3b3450', c2 = k.flash ? '#fff' : '#574d72', walk = k.mode === 'strike' || k.mode === 'back' ? 1 : 0.25, x = g.ctx;
        for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
          const a = Math.sin(k.t * 9 * walk + i * 1.6) * 5;
          x.strokeStyle = '#14101e'; x.lineWidth = 6; x.beginPath(); x.moveTo(s * 14, 6 + i * 3); x.lineTo(s * (32 + i * 5), -10 + i * 7 + a); x.lineTo(s * (40 + i * 5), 40); x.stroke();
          x.strokeStyle = '#8a7fa8'; x.lineWidth = 2; x.stroke();
        }
        g.disc(0, 4, 31, '#14101e'); g.disc(0, 4, 29, c); g.disc(0, 4, 19, c2);
        for (let i = 0; i < 10; i++) { const q = k.t * (k.low ? 3 : 1.2) + i * 0.628; g.box(Math.cos(q) * 25 - 2, 2 + Math.sin(q) * 25, 4, 4, '#c5912c'); }
        for (const [ex, ey, r] of [[-10, -4, 6], [10, -4, 6], [-20, 6, 3], [20, 6, 3], [0, 10, 3]]) g.disc(ex, ey, r, k.lit ? '#ff3348' : '#46202a');
        if (k.key !== false) { g.box(-3, -38, 6, 14, '#c5912c'); g.box(-18, -46, 15, 11, '#ffd36e'); g.box(3, -46, 15, 11, '#ffd36e'); g.box(-13, -43, 5, 4, '#14101e'); g.box(8, -43, 5, 4, '#14101e'); }
      },
    },
    exit: 'door', openExit: 'flat', finaleLength: 20,
    event(g, t, s) {                                        // the lantern gutters, and catches again
      const out = t > 2.2 && t < 3.6 ? 0.85 : t >= 3.6 && t < 4.2 && Math.floor(t * 14) % 2 ? 0.6 : 0.25;
      g.box(0, 0, g.View.w, s.STAGE + 40, `rgba(4,3,10,${out})`);
      const x = s.x + 46;
      g.box(x, s.STAGE - 14, 10, 13, '#14101e'); if (out < 0.5) g.box(x + 2, s.STAGE - 12, 6, 9, '#ffd36e');
    },
    finale(g, t, s) {
      const L_kinds = s.kinds;
      const W = g.View.w, F = 204, box = g.box, ramp = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
      const floor = c => { box(0, F, W, 66, '#4a3228'); box(0, F, W, 4, c || '#8a6248'); };
      if (t < 5) {                                          // its key comes away
        g.sky('#1c1626', '#120d1a'); floor();
        g.ctx.save(); g.ctx.translate(W * 0.68, F - 26); g.ctx.rotate(0.45); s.boss({ t: 0, key: t < 1.2 }); g.ctx.restore();
        const u = ramp(1.2, 2.2), x = W * 0.68 - u * 80, y = F - 90 + u * u * 80;
        if (t >= 1.2) { box(x - 14, y - 6, 12, 11, '#ffd36e'); box(x + 2, y - 6, 12, 11, '#ffd36e'); box(x - 3, y - 2, 6, 14, '#c5912c'); }
        s.soldier(t < 2.4 ? 'aim' : 'idle1', W * 0.2);
      } else if (t < 10) {                                  // the house, window by window
        g.sky('#141a34', '#0a0c18');
        const x = W / 2 - 120;
        g.poly([[x - 14, 80], [W / 2, 30], [x + 254, 80]], '#3d2a3a'); box(x, 80, 240, 140, '#2a2234');
        for (let i = 0; i < 6; i++) {
          const wx = x + 16 + (i % 3) * 78, wy = 92 + Math.floor(i / 3) * 62, lit = t < 5.8 + i * 0.6;
          box(wx, wy, 52, 40, '#14101e'); box(wx + 3, wy + 3, 46, 34, lit ? '#ffd36e' : '#1c2a55');
          if (lit && Math.floor(t * 4 + i) % 3) { box(wx + 16, wy + 16, 4, 3, '#ff3348'); box(wx + 30, wy + 16, 4, 3, '#ff3348'); }
        }
        box(0, 220, W, 50, '#1b2418');
      } else if (t < 15) {                                  // home to the box
        g.sky('#3a2a3c', '#22182a'); floor();
        const bx = W * 0.56, shut = ramp(13.9, 14.6);
        box(bx - 2, F - 48, 124, 8, '#3d1a18'); box(bx + 2, F - 46, 116, 8, '#14101e');      // the open mouth of it
        // they walk up, hop, and drop inside
        ['teeth', 'frog', 'owl', 'diver', 'moth', 'duck', 'beetle'].forEach((type, i) => {
          if (!L_kinds[type]) return;
          const a = 10 + i * 0.4, walk = ramp(a, a + 1.6), hop = ramp(a + 1.6, a + 2.2);
          if (hop >= 1) return;
          const x = -30 + walk * (bx - 6) + hop * (30 + i * 11), y = F - Math.sin(hop * Math.PI * 0.75) * 74 - (walk < 1 ? Math.abs(Math.sin(t * 9 + i)) * 3 : 0);
          s.toy(type, x, y, 1, walk < 1 ? Math.sin(t * 9 + i) * 0.09 : hop * 0.8);
        });
        box(bx, F - 40, 120, 40, '#a8433a'); box(bx + 6, F - 34, 108, 30, '#c2564a'); box(bx + 40, F - 28, 40, 18, '#e8d6ae');
        g.ctx.save(); g.ctx.translate(bx + 120, F - 40); g.ctx.rotate((1 - shut) * 1.9); box(-122, -8, 124, 9, '#8a332c'); box(-122, -8, 124, 3, '#c2564a'); g.ctx.restore();
        s.soldier(t < 13.4 ? 'idle1' : 'cheer' + (1 + Math.floor(t * 6) % 5), W * 0.3);
      } else {                                              // morning; his own key runs down
        const dawn = ramp(15, 19);
        g.sky('#3a2a3c', '#22182a');
        box(W * 0.62, 50, 120, 110, '#5a3b2e'); box(W * 0.62 + 6, 56, 108, 98, `rgb(${Math.round(30 + 220 * dawn)},${Math.round(40 + 160 * dawn)},${Math.round(90 + 60 * dawn)})`);
        g.disc(W * 0.62 + 60, 150 - 52 * dawn, 17, `rgba(255,236,170,${dawn})`); box(W * 0.62 + 6, 154, 108, 6, '#5a3b2e');
        g.poly([[W * 0.62 + 6, 154], [W * 0.62 + 114, 154], [W * 0.5, F], [W * 0.14, F]], `rgba(255,214,140,${0.22 * dawn})`); floor();
        s.soldier('idle1', W * 0.3);
        const turn = 9 * (1 - Math.pow(1 - ramp(15, 18.4), 2)), kx = W * 0.3 - 4, ky = F - 22;
        for (const d of [-1, 1]) box(kx + Math.cos(turn) * 6 * d - 2, ky + Math.sin(turn) * 4 * d - 2, 4, 4, '#ffd36e');
        if (t > 18.6) { g.ctx.globalAlpha = ramp(18.6, 19.4); g.ctx.fillStyle = '#ffd36e'; g.ctx.textAlign = 'center'; g.ctx.font = 'bold 22px system-ui'; g.ctx.fillText('THE END', W / 2, 70); g.ctx.textAlign = 'left'; g.ctx.globalAlpha = 1; }
      }
    },
    intro: ['The attic. Dust, trunks, and the dark.', 'Every thread in the house ends here.', 'The Winder has been waiting.'],
    outro: ['The Great Winder\u2019s key drops, and stops turning.', 'Room by room, the toys lie down. Only toys again.', 'One by one they go home to the box.', 'Morning. His own key turns once more, and rests.'],
    drawDrop(g, x, y) { g.box(x - 9, y - 7, 18, 14, '#14101e'); g.box(x - 8, y - 6, 16, 12, '#8a5a32'); g.box(x - 8, y - 1, 16, 2, '#5f3c22'); },
    backdrop(g) {
      const cam = g.cam();
      g.sky('#2a2030', '#171020');
      g.every(180, 0.4, (x, i) => { g.poly([[x, 0], [x + 14, 0], [x + 110, 130], [x + 96, 130]], '#3d2a24'); g.box(x + 96, 130, 14, 180, '#3d2a24'); });
      g.every(800, 0.3, x => { g.disc(x + 300, 70, 34, '#6b521c'); g.disc(x + 300, 70, 30, '#1c2a55'); g.disc(x + 312, 62, 9, '#f1e9c8'); g.box(x + 268, 68, 64, 3, '#6b521c'); g.box(x + 298, 38, 3, 64, '#6b521c'); });
      g.every(240, 0.7, (x, i) => { g.box(x, 262 - cam.y - (i % 3) * 12, 66, 58 + (i % 3) * 12, '#33242c'); g.box(x + 4, 268 - cam.y - (i % 3) * 12, 58, 3, '#382a32'); });
      if (!g.story()) for (const [x, y] of [[320, 190], [2680, 190], [2340, 160], [3690, 145], [300, 250], [1300, 130], [2320, 150], [2960, 200], [3620, 180], [4100, 240], [4400, 200], [4800, 200]]) g.lamp(x - cam.x, y - cam.y, 80, '255,170,80', 0.45);
    },
    front(g) {
      for (const [lx, ly] of [[300, 250], [1300, 130], [2320, 150], [2960, 200], [3620, 180], [4100, 240], [4400, 200], [4800, 200]]) {
        const x = lx - g.cam().x, y = ly - g.cam().y;
        if (x < -20 || x > g.View.w + 20) continue;
        g.box(x - 1, y - 16, 2, 10, '#c9d2e3'); g.box(x - 5, y - 7, 10, 13, '#14101e'); g.box(x - 3, y - 5, 6, 9, '#ffd36e');
      }
    },
    haze: 'rgba(10,6,20,0.14)',
    decor(g) {                                             // trunks, a rocking horse, sheeted shapes, cobwebs
    const cam = g.cam(), t = g.time(), box = g.box, each = (gap, at, fn) => { for (let n = Math.floor((cam.x - at - 260) / gap); n * gap + at - cam.x < g.View.w + 60; n++) if (n >= 0) fn(n * gap + at - cam.x, n); };
    const f = 320 - cam.y;
    each(330, 90, (x, n) => {
      const k = n % 4;
      if (k === 0) { box(x, f - 46, 86, 46, '#5a3a30'); g.poly([[x, f - 46], [x + 14, f - 62], [x + 72, f - 62], [x + 86, f - 46]], '#3e2a26'); for (const u of [16, 64]) box(x + u, f - 62, 6, 62, '#8a6a2a'); box(x + 38, f - 46, 10, 12, '#c5912c'); }
      else if (k === 1) { const r = Math.sin(t * 1.1 + n) * 0.07, c = g.ctx; c.save(); c.translate(x + 40, f); c.rotate(r); c.strokeStyle = '#6a463a'; c.lineWidth = 5; c.beginPath(); c.arc(0, -60, 60, 0.9, 2.25); c.stroke(); box(-22, -44, 6, 40, '#8a5a32'); box(16, -44, 6, 40, '#8a5a32'); box(-28, -58, 52, 20, '#a8744a'); box(16, -84, 14, 30, '#a8744a'); box(24, -84, 18, 12, '#a8744a'); box(14, -88, 6, 26, '#4a2e24'); box(-38, -56, 12, 5, '#4a2e24'); c.restore(); }
      else if (k === 2) { g.poly([[x, f], [x + 10, f - 70], [x + 30, f - 92], [x + 52, f - 74], [x + 70, f]], '#8a8698'); g.poly([[x + 14, f], [x + 26, f - 70], [x + 32, f - 4]], '#6a6680'); }
      else { box(x + 10, f - 96, 6, 96, '#5a3a30'); box(x + 58, f - 96, 6, 96, '#5a3a30'); g.disc(x + 37, f - 66, 28, '#8a6a2a'); g.disc(x + 37, f - 66, 23, '#5a6a8a'); g.poly([[x + 24, f - 82], [x + 36, f - 86], [x + 22, f - 54]], 'rgba(255,255,255,0.25)'); }
    });
    each(440, 40, x => { const c = g.ctx; c.strokeStyle = 'rgba(220,224,240,0.22)'; c.lineWidth = 1; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + Math.cos(i * 0.39) * 70, Math.sin(i * 0.39) * 70); c.stroke(); } for (const r of [22, 42, 62]) { c.beginPath(); c.arc(x, 0, r, 0, 1.57); c.stroke(); } });
  },
    drawSolid(g, s, x, y) {
      if (s.kind === 'ground') { g.box(x, y, s.w, s.h, '#4a3228'); g.box(x, y, s.w, 4, '#8a6248'); for (let i = 0; i < s.w; i += 46) { g.box(x + i, y + 4, 2, s.h, '#33211a'); g.box(x + i + 8, y + 12 + (i / 46) % 3 * 6, 24, 1, '#6a4a38'); g.disc(x + i + 6, y + 8, 1.5, '#8a93a8'); g.disc(x + i + 40, y + 8, 1.5, '#8a93a8'); } return; }
      g.box(x - 1, y - 1, s.w + 2, s.h + 2, '#14101e');
      if (s.kind === 'crate') { g.box(x, y, s.w, s.h, '#8a5a32'); g.box(x, y, s.w, 5, '#c48a50'); g.box(x + 4, y + 8, s.w - 8, 3, '#5f3c22'); g.box(x + s.w / 2 - 2, y, 4, s.h, '#5f3c22'); }
      else { g.box(x, y, s.w, s.h, '#6a4a38'); g.box(x, y, s.w, 3, '#a87a58'); }
    },
  });
})();
