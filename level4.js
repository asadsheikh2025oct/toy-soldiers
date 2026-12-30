'use strict';
/* Level 4 - The Bathroom. Slippery tiles and deep water. New: the soap bubble
 * gun (a bubble lifts a small toy clean off its feet, and a sleeping one makes a
 * step up). A fork: the glass shelves above, the wet floor and a lost toy below. Ducks, frogs, dripping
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
  // everything past CUT was here first, and has moved along to make room for the middle
  const CUT = 2470, MORE = 3490, on = x => (x >= CUT ? x + MORE : x), along = list => list.map(([x, ...rest]) => [on(x), ...rest]);
  const moved = along(solids); solids.length = 0; solids.push(...moved);
  for (const h of hazards) h.x = on(h.x);
  // the bubble trick, with nobody about: a sleeper by a wall too high to jump
  solids.push([2790, 222, 260, 98, 'tile']);
  const lifts = [['duck', 2755, 320, 23]], tips = [[2540, 250, 320, 'BUBBLE THE SLEEPING DUCK  -  IT MAKES A STEP']];
  // the fork. High: glass shelves, and slivers of soap that slip away
  solids.push([3110, 178, 60, 12, 'sponge'], [3210, 140, 250, 12, 'glass'], [3860, 140, 190, 12, 'glass'], [4090, 216, 60, 12, 'soap']);
  const brittle = [[3500, 146, 54, 10, 'sliver'], [3592, 128, 54, 10, 'sliver'], [3684, 146, 54, 10, 'sliver'], [3776, 128, 54, 10, 'sliver']];
  // Low: wet tiles, a puddle to cross, and the lost toy under the last shelf
  solids.push([3130, 318, 230, 6, 'slick'], [3520, 284, 56, 12, 'soap'], [3700, 318, 160, 6, 'slick']);
  // where they meet: the second ambush, on a floor half of it soap
  solids.push([4340, 318, 170, 6, 'slick'], [4270, 272, 60, 12, 'soap'], [4520, 272, 60, 12, 'sponge']);
  // two walls, two sleepers; then far out over the deep end
  solids.push([4960, 222, 240, 98, 'tile'], [5200, 124, 110, 196, 'tile'], [5475, 124, 84, 12, 'sponge'], [5610, 172, 56, 12, 'soap'], [5716, 220, 60, 12, 'sponge']);
  lifts.push(['duck', 4925, 320, 23], ['frog', 5162, 222, 25]);
  tips.push([5205, 100, 124, 'JUMP AND DASH']);
  const movers = [[5812, 262, 52, 12, 'soap', 26, 0, 4.4], [1340, 228, 50, 12, 'soap', 36, 0, 4.2], [1760, 300, 54, 12, 'sponge', 130, 0, 7], [2600 + MORE, 190, 50, 12, 'soap', 80, 0, 5]];

  // ------------------------------------------------------------------ art ----
  // Still things are painted once (g.bake) and copied; only steam, foam and drips move.
  // Scenery keeps to the middle tones: the bright top edge belongs to what can be stood on.
  const hash = n => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
  const oval = (p, x, y, rx, ry, c) => { const d = p.ctx; d.fillStyle = c; d.beginPath(); d.ellipse(x, y, rx, ry, 0, 0, 7); d.fill(); };
  const line = (p, pts, w, c) => { const d = p.ctx; d.strokeStyle = c; d.lineWidth = w; d.lineCap = 'round'; d.lineJoin = 'round'; d.beginPath(); pts.forEach(([x, y], i) => (i ? d.lineTo(x, y) : d.moveTo(x, y))); d.stroke(); };
  // a chrome pipe: dark edge, body, one streak of light
  const pipe = (p, pts, w) => { line(p, pts, w + 2, '#2c3c4a'); line(p, pts, w, '#8fa6b6'); line(p, pts.map(([x, y]) => [x - w * 0.2, y - w * 0.2]), Math.max(1, w * 0.25), '#e4f0f6'); };
  const knob = (p, x, y, c) => { p.box(x - 7, y - 2, 14, 4, '#2c3c4a'); p.box(x - 2, y - 7, 4, 14, '#2c3c4a'); p.box(x - 6, y - 1, 12, 2, '#c9a24a'); p.box(x - 1, y - 6, 2, 12, '#c9a24a'); p.disc(x, y, 3, c); p.box(x - 2, y - 2, 1, 1, '#ffffff'); };

  const wall = g => g.bake('bath-wall', 384, 352, p => {
    for (let ty = 0; ty < 11; ty++) for (let tx = 0; tx < 12; tx++) {
      const x = tx * 32, y = ty * 32, low = ty >= 6, r = hash(ty * 12 + tx + 7);
      const base = low ? ['#4f7484', '#54798a', '#4a6e7e'] : ['#7c9dac', '#83a4b2', '#7696a6'];
      p.box(x, y, 32, 32, low ? '#86a6b0' : '#b4ccd4');                       // grout
      p.box(x + 2, y + 2, 30, 30, base[(r * 3) | 0]);
      p.box(x + 2, y + 2, 30, 2, low ? '#6d929f' : '#a3c0cb'); p.box(x + 2, y + 2, 2, 30, low ? '#64899a' : '#98b6c2');
      p.box(x + 2, y + 29, 30, 3, low ? '#3d5e6e' : '#64838f'); p.box(x + 29, y + 4, 3, 28, low ? '#42647a' : '#6b8b98');
      if (r > 0.55) { line(p, [[x + 7, y + 16], [x + 16, y + 7]], 2, 'rgba(230,246,255,0.28)'); if (r > 0.8) line(p, [[x + 8, y + 23], [x + 23, y + 8]], 1, 'rgba(230,246,255,0.22)'); }
    }
    // a band of little sea-green tiles
    p.box(0, 182, 384, 14, '#b4ccd4');
    for (let x = 0; x < 384; x += 12) { p.box(x + 1, 184, 10, 10, (x / 12) % 3 ? '#3f7f78' : '#a8894e'); p.box(x + 1, 184, 10, 2, (x / 12) % 3 ? '#66a59c' : '#cbb076'); p.box(x + 9, 186, 2, 8, '#2d5a5a'); }
  });

  const mirror = g => g.bake('bath-mirror', 140, 176, p => {
    p.box(18, 8, 106, 100, 'rgba(10,30,44,0.35)');                             // shadow on the tiles
    p.box(12, 2, 106, 100, '#6d5a34'); p.box(14, 4, 102, 96, '#b79a58'); p.box(14, 4, 102, 3, '#d8c084'); p.box(19, 9, 92, 86, '#6d5a34'); p.box(21, 11, 88, 82, '#8fb0bf');
    p.poly([[21, 11], [70, 11], [21, 70]], '#a2c1cd'); p.poly([[30, 93], [92, 11], [106, 11], [44, 93]], 'rgba(235,250,255,0.28)'); p.poly([[58, 93], [109, 28], [109, 38], [68, 93]], 'rgba(235,250,255,0.2)');
    p.box(21, 72, 88, 21, '#7c9daf');                                          // the far wall, misted
    for (const [x, y] of [[16, 6], [110, 6], [16, 94], [110, 94]]) p.disc(x + 2, y + 2, 3, '#e0cc90');
    // the glass shelf hangs below the frame, clear of the mirror
    for (const x of [16, 112]) { p.box(x, 146, 3, 14, '#7f96a4'); p.disc(x + 1, 160, 3, '#9fb4c0'); }
    const cols = [['#5f8f80', '#87b4a4', '#43695f'], ['#9a6a86', '#bd8da8', '#714c63'], ['#ab8f44', '#cdb266', '#80692f'], ['#5a7498', '#7e98ba', '#415675']];
    [[22, 28], [42, 20], [60, 34], [84, 16], [99, 25]].forEach(([x, h], i) => {
      const [m, l, d] = cols[i % 4], y = 146 - h;
      p.box(x, y + 3, 13, h - 3, m); p.box(x + 2, y, 9, 4, m); p.box(x, y + 3, 3, h - 3, l); p.box(x + 9, y + 3, 4, h - 3, d);
      p.box(x + 3, y - 5, 7, 5, '#b9b4a4'); p.box(x + 8, y - 5, 2, 5, '#8c887c'); p.box(x + 2, y + h / 2 - 4, 9, 8, '#c8c4b4'); p.box(x + 4, y + h / 2 - 1, 5, 2, d);
    });
    p.box(10, 146, 110, 3, 'rgba(180,230,230,0.65)'); p.box(10, 149, 110, 2, '#45707c');
  });

  const towel = g => g.bake('bath-towel', 116, 130, p => {
    p.box(20, 18, 74, 104, 'rgba(10,30,44,0.3)');
    for (const x of [6, 98]) { p.disc(x + 4, 12, 7, '#6d5a34'); p.disc(x + 3, 11, 5, '#c2a45c'); p.box(x + 1, 9, 2, 2, '#fff2c0'); }
    pipe(p, [[10, 12], [102, 12]], 4);
    // the towel over the rail: two layers, folds, a woven face and striped border
    p.poly([[20, 10], [86, 10], [88, 112], [18, 112]], '#a85862');
    p.box(20, 8, 66, 8, '#c4747c'); p.box(72, 16, 14, 96, '#8c4450');
    for (const [x, w] of [[28, 6], [50, 8]]) { p.box(x, 16, w, 96, '#b8656e'); p.box(x + w, 16, 3, 96, '#944a56'); }
    for (let y = 18; y < 110; y += 3) for (let x = 20 + (y % 2) * 2; x < 86; x += 5) p.box(x, y, 2, 1, hash(x * 131 + y) > 0.5 ? 'rgba(255,214,214,0.28)' : 'rgba(60,10,24,0.22)');
    for (const [y, h] of [[80, 4], [87, 9], [99, 3]]) { p.box(19, y, 68, h, '#d9b8b4'); p.box(72, y, 15, h, '#b09094'); for (let x = 20; x < 86; x += 4) p.box(x, y + 1, 1, h - 2, 'rgba(120,60,70,0.3)'); }
    for (let x = 19; x < 87; x += 4) p.box(x, 112, 2, 5 + (x % 3), '#b8656e');
    p.box(86, 22, 6, 74, '#7a3c48');
  });

  const pane = g => g.bake('bath-window', 140, 124, p => {
    p.box(10, 8, 126, 112, 'rgba(10,30,44,0.3)');
    p.box(4, 2, 126, 110, '#6e7c80'); p.box(6, 4, 122, 106, '#b9bcae'); p.box(12, 10, 110, 94, '#4a5a66');
    const d = p.ctx, gr = d.createLinearGradient(0, 14, 0, 100); gr.addColorStop(0, '#33486e'); gr.addColorStop(1, '#8a7a82');
    d.fillStyle = gr; d.fillRect(15, 13, 104, 88);
    for (let y = 13; y < 101; y += 6) for (let x = 15; x < 119; x += 6) { const r = hash(x * 57 + y); if (r > 0.55) p.box(x, y, 6, 6, `rgba(220,240,250,${(r - 0.5) * 0.3})`); }   // frosted glass
    p.disc(96, 34, 14, 'rgba(250,240,205,0.25)'); p.disc(96, 34, 8, '#e8dfbe');
    p.box(64, 13, 5, 88, '#b9bcae'); p.box(69, 13, 2, 88, '#7c8078'); p.box(15, 55, 104, 5, '#b9bcae'); p.box(15, 60, 104, 2, '#7c8078');
    p.box(2, 112, 130, 6, '#8d948c'); p.box(2, 118, 130, 3, '#4c585a');
  });

  const sconce = g => g.bake('bath-sconce', 30, 40, p => {
    p.box(11, 0, 8, 16, '#6d5a34'); p.box(12, 1, 4, 14, '#c2a45c'); pipe(p, [[15, 12], [15, 20]], 3);
    p.poly([[9, 18], [21, 18], [27, 32], [3, 32]], '#d8b878'); p.poly([[10, 19], [15, 19], [13, 31], [5, 31]], '#f0d8a0'); p.box(3, 31, 24, 3, '#8a6c3a'); oval(p, 15, 35, 7, 3, '#fff4d0');
  });

  // ---- landmarks, standing on the floor -------------------------------------
  const tub = g => g.bake('bath-tub', 290, 133, p => {
    p.ctx.scale(0.78, 0.78);
    oval(p, 176, 166, 164, 6, 'rgba(10,26,38,0.4)');
    // the standpipe and mixer at the far end: pipe from the floor, spout over the rim
    pipe(p, [[344, 166], [344, 44], [336, 34], [312, 34], [304, 44], [304, 58]], 8);
    p.box(336, 156, 16, 10, '#6a7e8c'); p.box(337, 100, 14, 6, '#aab8c2');
    pipe(p, [[344, 68], [360, 68]], 5); knob(p, 360, 68, '#c84a3c'); knob(p, 344, 24, '#4a7ab0'); pipe(p, [[344, 34], [344, 44]], 6);
    // claw feet
    for (const [x, s] of [[62, -1], [288, 1]]) {
      p.poly([[x - 16, 126], [x + 16, 126], [x + 7 * s + 6, 148], [x + 12 * s + 10, 165], [x + 12 * s - 10, 165], [x + 4 * s - 6, 146]], '#5c4824');
      p.poly([[x - 12, 127], [x + 10, 127], [x + 6 * s + 2, 148], [x + 11 * s + 6, 161], [x + 11 * s - 8, 161], [x + 3 * s - 4, 145]], '#a88a48');
      line(p, [[x - 6, 130], [x + 4 * s - 2, 148], [x + 10 * s - 3, 159]], 2, '#d8bc78');
      for (const k of [-8, 0, 8]) p.disc(x + 12 * s + k, 164, 3, '#c2a45c');
    }
    // the enamel tub, three tones and a long shine
    const body = (a, b, c) => { const d = p.ctx; d.fillStyle = c; d.beginPath(); d.moveTo(14 + a, 62 + b); d.lineTo(330 - a, 62 + b); d.bezierCurveTo(330 - a, 126 - b, 306 - a, 142 - b, 270, 144 - b); d.lineTo(78, 144 - b); d.bezierCurveTo(38 + a, 142 - b, 14 + a, 126 - b, 14 + a, 62 + b); d.fill(); };
    body(0, 0, '#3e5560'); body(3, 2, '#a3b8c0');
    p.ctx.save(); p.ctx.beginPath(); p.ctx.rect(0, 62, 372, 36); p.ctx.clip(); body(8, 4, '#bccdd2'); p.ctx.restore();
    p.poly([[30, 112], [316, 112], [298, 132], [268, 141], [80, 141], [48, 132]], '#8aa2ac');
    line(p, [[34, 78], [40, 108], [56, 128]], 5, 'rgba(240,252,255,0.7)'); line(p, [[52, 76], [54, 92]], 2, 'rgba(240,252,255,0.6)'); line(p, [[96, 80], [250, 80]], 2, 'rgba(240,252,255,0.35)');
    // the rolled rim
    p.box(4, 52, 336, 13, '#4a6470'); oval(p, 8, 59, 8, 8, '#8ea6b0'); oval(p, 336, 59, 8, 8, '#8ea6b0'); p.box(8, 54, 328, 9, '#aec2ca'); p.box(8, 59, 328, 4, '#849ca8'); p.box(12, 55, 316, 2, '#cadade');
    // foam heaped over it
    for (let k = 0; k < 34; k++) { const x = 26 + k * 7.6 + hash(k) * 6, r = 6 + hash(k + 40) * 8, y = 52 - hash(k + 80) * 8 - (k % 9 === 4 ? 8 : 0); if (x > 288) continue; p.disc(x, y, r, '#98b0bc'); p.disc(x - 1, y - 1, r - 1.5, '#c4d6de'); p.disc(x - r * 0.35, y - r * 0.4, r * 0.3, '#e8f4f8'); }
    // foam slipping down the side
    for (const [x, n] of [[108, 3], [222, 5]]) for (let k = 0; k < n; k++) p.disc(x + (k % 2) * 3, 64 + k * 6, 5 - k * 0.7, '#c4d6de');
  });

  const basin = g => g.bake('bath-basin', 140, 130, p => {
    oval(p, 66, 126, 46, 5, 'rgba(10,26,38,0.4)');
    pipe(p, [[104, 50], [104, 92], [116, 104], [116, 126]], 6);                 // the waste and supply
    p.poly([[46, 58], [86, 58], [76, 76], [78, 112], [92, 126], [40, 126], [54, 112], [56, 76]], '#48606c');
    p.poly([[49, 59], [83, 59], [73, 76], [75, 113], [87, 123], [45, 123], [57, 113], [59, 76]], '#98aeb8'); p.box(61, 70, 5, 48, '#c0d2d8'); p.box(71, 74, 3, 40, '#7c94a0');
    p.poly([[8, 34], [124, 34], [118, 50], [96, 62], [36, 62], [14, 50]], '#48606c');
    p.poly([[11, 36], [121, 36], [115, 49], [95, 59], [37, 59], [17, 49]], '#a6bcc4'); p.poly([[20, 50], [112, 50], [95, 59], [37, 59]], '#849ca8'); line(p, [[20, 40], [28, 52]], 3, 'rgba(240,252,255,0.7)');
    p.box(6, 30, 120, 7, '#48606c'); p.box(8, 31, 116, 4, '#b4c8ce');
    // a swan-neck tap, set into the rim
    p.box(58, 24, 18, 7, '#6a7e8c'); p.box(60, 24, 14, 2, '#c4d6de');
    pipe(p, [[67, 26], [67, 8], [60, 3], [50, 6], [48, 15]], 6);
    for (const [x, c] of [[30, '#c84a3c'], [100, '#4a7ab0']]) { pipe(p, [[x, 30], [x, 21]], 5); knob(p, x, 18, c); }
  });

  const hamper = g => g.bake('bath-hamper', 84, 104, p => {
    oval(p, 42, 100, 38, 4, 'rgba(10,26,38,0.4)');
    p.poly([[10, 30], [74, 30], [68, 100], [16, 100]], '#6a4c2c');
    for (let y = 34, r = 0; y < 98; y += 7, r++) for (let x = 14 + (r % 2) * 5; x < 68; x += 10) { p.box(x, y, 8, 5, '#9a7444'); p.box(x, y, 8, 1, '#b8925c'); p.box(x + 6, y + 1, 2, 4, '#77562f'); }
    p.poly([[62, 30], [74, 30], [68, 100], [58, 100]], 'rgba(30,16,8,0.35)');
    p.box(6, 24, 72, 9, '#5a3f24'); p.box(8, 25, 68, 4, '#9a7444'); for (let x = 10; x < 74; x += 6) p.box(x, 25, 2, 7, '#6a4c2c');
    p.poly([[18, 24], [30, 12], [46, 18], [40, 24]], '#8a9ab8'); p.poly([[40, 24], [52, 14], [62, 24]], '#b8b0a0'); p.poly([[56, 25], [70, 25], [78, 52], [66, 48]], '#8a9ab8'); p.box(68, 30, 3, 18, '#6c7c9c');
  });

  // a soft puff of steam, painted once
  const puff = g => g.bake('bath-puff', 40, 40, p => { const d = p.ctx, gr = d.createRadialGradient(20, 20, 2, 20, 20, 19); gr.addColorStop(0, 'rgba(236,248,255,0.9)'); gr.addColorStop(0.55, 'rgba(228,242,252,0.45)'); gr.addColorStop(1, 'rgba(228,242,252,0)'); d.fillStyle = gr; d.fillRect(0, 0, 40, 40); });
  const steam = (g, x, y, spread, n, rise) => {
    const c = puff(g), t = g.time(), d = g.ctx;
    d.save();
    for (let i = 0; i < n; i++) {
      const u = (t * 0.17 + i / n + hash(i) * 0.3) % 1, size = 18 + u * 34;
      d.globalAlpha = 0.6 * Math.sin(u * Math.PI);
      d.drawImage(c, Math.round(x + hash(i + 9) * spread + Math.sin(u * 5 + i) * 9 - size / 2), Math.round(y - u * rise - size / 2), Math.round(size), Math.round(size));
    }
    d.restore();
  };

  // ---- play layer: taps over the drips, and what can be stood on -------------
  const tap = g => g.bake('bath-tap', 46, 64, p => {
    p.box(30, 26, 14, 16, '#2c3c4a'); p.box(31, 27, 12, 14, '#8fa6b6'); p.box(32, 28, 3, 12, '#e4f0f6');
    pipe(p, [[37, 34], [27, 34], [17, 38], [16, 55]], 8);
    p.box(10, 55, 12, 7, '#2c3c4a'); p.box(11, 56, 10, 5, '#a8bcc8'); p.box(12, 56, 2, 5, '#e4f0f6');
    knob(p, 27, 22, '#c84a3c'); p.box(26, 27, 3, 4, '#2c3c4a');
  });

  const soap = (g, w, h) => g.bake(`bath-soap-${w}x${h}`, w + 2, h + 2, p => {
    const d = p.ctx, rr = (x, y, ww, hh, r, c) => { d.fillStyle = c; d.beginPath(); d.roundRect(x, y, ww, hh, r); d.fill(); };
    rr(0, 0, w + 2, h + 2, [3, 3, 7, 7], '#14101e'); rr(1, 1, w, h, [2, 2, 6, 6], '#d8819f');
    rr(2, 1, w - 2, h - 4, [2, 2, 4, 4], '#eca6c2'); p.box(1, 1, w, 3, '#ffe2ee'); p.box(4, h - 1, w - 8, 1, '#a85678');
    rr(w / 2 - 11, 4, 24, h - 6, 3, '#d8819f'); rr(w / 2 - 11, 5, 23, h - 7, 3, '#f4bcd2');          // the pressed oval
    p.box(5, 5, 8, 2, '#fff0f6'); p.box(4, 8, 2, 2, '#fff0f6'); p.box(w - 10, 5, 3, 2, '#ffd0e2');
  });
  const sponge = (g, w, h) => g.bake(`bath-sponge-${w}x${h}`, w + 2, h + 2, p => {
    p.box(0, 0, w + 2, h + 2, '#14101e'); p.box(1, 1, w, h, '#dcb83e'); p.box(1, 1, w, 3, '#ffe98a'); p.box(1, 4, w, 2, '#ecca52'); p.box(1, h - 3, w, 4, '#3f7a52'); p.box(1, h - 3, w, 1, '#66a06c'); p.box(w - 3, 4, 4, h - 7, '#b4922e');
    for (let k = 0; k < w * 0.45; k++) { const x = 3 + (hash(k + w) * (w - 8) | 0), y = 4 + (hash(k + 33) * (h - 9) | 0), r = hash(k + 71) > 0.7 ? 3 : 2; p.box(x, y, r, r, '#9c7a22'); p.box(x, y + r, r, 1, '#ffe58c'); }
  });
  // the boxed-in side of the bath: big glazed tiles under a marble top
  const tileBlock = (g, w, h) => g.bake(`bath-tile-${w}x${h}`, w + 2, h + 1, p => {
    p.box(0, 0, w + 2, h + 1, '#14101e'); p.box(1, 1, w, h, '#a9bcc0');
    for (let y = 12, row = 0; y < h; y += 28, row++) for (let x = 1; x < w; x += 28) {
      const tw = Math.min(26, w - x), th = Math.min(26, h - y), c = (row + ((x / 28) | 0)) % 2;
      p.box(x + 1, y, tw, th, c ? '#4f8f94' : '#d5cfc0'); p.box(x + 1, y, tw, 2, c ? '#7fbabb' : '#f2eddf'); p.box(x + 1, y + th - 3, tw, 3, c ? '#376a72' : '#aaa391'); if (tw > 20 && th > 20) line(p, [[x + 7, y + 17], [x + 16, y + 7]], 2, c ? 'rgba(210,245,245,0.45)' : 'rgba(255,255,255,0.8)');
    }
    p.box(1, 1, w, 10, '#d9d3c4'); p.box(1, 1, w, 3, '#ffffff'); p.box(1, 9, w, 2, '#8d897c'); p.box(1, 11, w, 3, 'rgba(10,26,38,0.4)');
    for (let i = 12; i < w - 14; i += 37) line(p, [[i, 5], [i + 7, 7], [i + 12, 6]], 1, 'rgba(120,130,140,0.6)');
    p.box(1, 12, 3, h - 12, 'rgba(240,252,255,0.35)'); p.box(w - 5, 12, 6, h - 12, 'rgba(10,26,38,0.3)');
  });
  // a glass shelf on chrome brackets
  const glassShelf = (g, w, h) => g.bake(`bath-glass-${w}x${h}`, w + 2, h + 18, p => {
    for (let x = 22; x < w; x += 82) { p.box(x - 1, h - 1, 9, 17, '#14101e'); p.box(x, h, 7, 15, '#8fa6b6'); p.box(x, h, 2, 15, '#e4f0f6'); p.disc(x + 3.5, h + 12, 2, '#5d7482'); }
    p.box(0, 0, w + 2, h + 2, '#14101e'); p.box(1, 1, w, h, '#5fa6ae'); p.box(1, 1, w, 3, '#eafcff'); p.box(1, 4, w, 2, '#a5dde0'); p.box(1, h - 2, w, 3, '#2f6a76');
    for (let x = 10; x < w - 20; x += 46) p.poly([[x, 4], [x + 9, 4], [x + 4, h - 2], [x - 5, h - 2]], 'rgba(234,252,255,0.45)');
  });
  // a sliver of soap, worn thin
  const sliver = (g, w, h) => g.bake(`bath-sliver-${w}x${h}`, w + 2, h + 2, p => {
    const d = p.ctx, rr = (x, y, ww, hh, rad, c) => { d.fillStyle = c; d.beginPath(); d.roundRect(x, y, ww, hh, rad); d.fill(); };
    rr(0, 0, w + 2, h + 1, [3, 3, 8, 8], '#14101e'); rr(1, 1, w, h - 1, [2, 2, 7, 7], '#b9a9dc'); rr(2, 1, w - 2, h - 5, [2, 2, 4, 4], '#d8cdf2'); p.box(1, 1, w, 2, '#ffffff');
    line(p, [[w * 0.4, 2], [w * 0.46, 5], [w * 0.42, h - 1]], 1, '#6f5f96'); line(p, [[w * 0.7, 2], [w * 0.66, 6]], 1, '#6f5f96');
  });
  const floorTiles = (g, w, h) => g.bake(`bath-ground-${w}x${h}`, w, h, p => {
    p.box(0, 0, w, h, '#8d897c');
    for (let x = 0, i = 0; x < w; x += 40, i++) {
      const alt = i % 2;
      p.box(x + 2, 0, 38, 24, alt ? '#d2ccbc' : '#d9d3c4'); p.box(x + 2, 0, 38, 3, '#f8f5ea'); p.box(x + 2, 3, 38, 3, '#e8e3d4');
      p.box(x + 36, 4, 4, 20, '#bbb4a2'); p.box(x + 2, 21, 38, 3, '#aba493');
      line(p, [[x + 7, 18], [x + 17, 8]], 2, 'rgba(255,255,255,0.75)'); line(p, [[x + 12, 19], [x + 17, 14]], 1, 'rgba(255,255,255,0.7)');
      p.box(x + 2, 26, 38, h - 26, alt ? '#8ea9b0' : '#a39f90'); p.box(x + 2, 26, 38, 2, alt ? '#adc4c9' : '#bab6a6'); p.box(x + 36, 28, 4, h - 28, alt ? '#718c95' : '#858174');
      for (let k = 0; k < 6; k++) p.box(x + 4 + (hash(i * 9 + k) * 32 | 0), 7 + (hash(i * 9 + k + 3) * (h - 12) | 0), 1, 1, 'rgba(70,66,56,0.35)');
    }
    const d = p.ctx, gr = d.createLinearGradient(0, 24, 0, h); gr.addColorStop(0, 'rgba(10,26,38,0)'); gr.addColorStop(1, 'rgba(10,26,38,0.45)'); d.fillStyle = gr; d.fillRect(0, 24, w, h - 24);
  });

  // the flood in the scenes: a moving surface, light on it and in it, bubbles,
  // and a rounded edge where it is still creeping over the tiles
  function flood(g, x0, x1, top, bot, t, front) {
    const d = g.ctx, W = x1 - x0;
    const surf = x => {
      const lip = Math.min(1, Math.max(0, (x - x0) / 34));             // thin where it is spreading
      return bot - (bot - top) * Math.sqrt(lip) + (Math.sin(x / 13 + t * 3.1) * 1.7 + Math.sin(x / 6 - t * 4.3) * 0.8) * lip;
    };
    const path = (dy = 0) => { d.beginPath(); for (let x = x0; x <= x1; x += 3) d.lineTo(x, Math.min(bot, surf(x) + dy)); };
    d.save();
    const gr = d.createLinearGradient(0, top - 2, 0, bot);
    if (front) { gr.addColorStop(0, 'rgba(130,205,225,0.50)'); gr.addColorStop(0.3, 'rgba(58,140,172,0.56)'); gr.addColorStop(1, 'rgba(18,62,98,0.72)'); }
    else { gr.addColorStop(0, 'rgba(150,215,232,0.86)'); gr.addColorStop(0.25, 'rgba(66,146,178,0.90)'); gr.addColorStop(1, 'rgba(20,66,104,0.95)'); }
    d.fillStyle = gr; path(); d.lineTo(x1, bot); d.lineTo(x0, bot); d.closePath(); d.fill();
    // the skin of it: a bright line, and a dimmer one just under
    d.lineWidth = 2; d.strokeStyle = 'rgba(226,248,255,0.92)'; path(); d.stroke();
    d.lineWidth = 1; d.strokeStyle = 'rgba(190,236,250,0.40)'; path(4); d.stroke();
    // light wriggling through it, and streaks of reflection
    for (let i = 0; i < 16; i++) {
      const x = x0 + 24 + ((i * 47 + t * (i % 2 ? 9 : -6)) % (W - 30) + W - 30) % (W - 30), y = surf(x) + 7 + (i * 11) % Math.max(4, bot - top - 9);
      if (y < bot - 1) g.box(x + Math.sin(t * 2 + i) * 3, y, 4 + (i % 4) * 3, 1, `rgba(200,244,255,${0.18 + 0.2 * Math.abs(Math.sin(t * 1.7 + i))})`);
    }
    for (let i = 0; i < 7; i++) {
      const u = (t * 0.7 + i * 0.37) % 1, x = x0 + 40 + (i * 61) % (W - 50), y = bot - 2 - u * (bot - surf(x) - 4);
      d.strokeStyle = `rgba(230,250,255,${0.75 * (1 - u * 0.5)})`; d.beginPath(); d.arc(x + Math.sin(u * 9 + i) * 2, y, 1 + (i % 3) * 0.6, 0, 7); d.stroke();
    }
    for (let i = 0; i < 9; i++) { const x = x0 + 8 + (i * 53 + t * 7) % (W - 10); g.disc(x, surf(x) - 0.5, 1.2 + (i % 3) * 0.7, 'rgba(240,252,255,0.75)'); }   // foam
    d.restore();
    return surf;
  }
  const floodTop = (t, s, deep) => s.STAGE - deep * (0.45 + 0.55 * Math.min(1, t / 3.5));
  // when he lands on something: how long ago, or -1. Only the drawing answers to it.
  const lands = new WeakMap();
  function sinceLanding(g, s) {
    const h = window.Level && !Level.story && Level.hero;
    if (!h) return -1;
    let q = lands.get(s);
    if (!q) lands.set(s, q = { at: -9, last: -9 });
    const t = g.time();
    if (h.ground && Math.abs(h.y + h.h - s.y) < 2 && h.x + h.w > s.x && h.x < s.x + s.w) { if (t - q.last > 0.12 || t < q.last) q.at = t; q.last = t; }
    const u = t - q.at;
    return u >= 0 && u < 0.6 ? u : -1;
  }
  // a ledge that gives: its top stays where his feet are, the rest sags and springs back
  function give(g, s, art, x, y, deep = 4) {
    const u = sinceLanding(g, s), sag = u < 0 ? 0 : Math.round(deep * Math.exp(-u * 6) * Math.cos(u * 18));
    g.ctx.drawImage(art, Math.round(x), Math.round(y), art.width, art.height + sag);
    if (u >= 0) for (let i = 0; i < 5; i++) g.box(x + 4 + i * (s.w - 8) / 4 + Math.sin(i * 7) * 3, s.y - g.cam().y + s.h + 3 + u * (30 + i * 7 % 13), 1, 1, `rgba(233,221,192,${0.7 * (1 - u / 0.6)})`);
  }

  Engine.run({
    n: 4, id: 'bathroom', name: 'The Bathroom', hint: 'bubbles lift small toys', next: 'The Kitchen at Night', onward: 'level5.html',
    tune: { bpm: 108, root: 60, prog: [0, -3, 5, 7], minor: false, wave: 'sine', bass: [0, 4], box: [0, 4, 7, 12, 16, 12, 7, 4], a: [0, -1, 1, -1, 2, -1, -1, 1, 3, -1, -1, 2, 1, -1, -1, -1], b: [4, -1, -1, 3, 2, -1, -1, 3, 4, -1, 5, -1, 2, -1, -1, -1] },
    ambush: [
      { lo: 1070, waves: [[['frog', 1450, 320], ['duck', 1120, 320]], [['duck', 1480, 320], ['frog', 1300, 320], ['moth', 1250, 190]]] },
      { lo: 4190, waves: [[['diver', 4620, 320], ['duck', 4240, 320]], [['frog', 4250, 320], ['frog', 4600, 320], ['moth', 4430, 190]], [['duck', 4620, 320], ['duck', 4230, 320], ['diver', 4430, 320]]] },
    ],
    world: { w: 4480 + MORE, h: 360 }, floor: 320, start: [60, 320],
    gaps: [[850, 1040], [1580, 1970], [3470, 3620], [5310, 5900], [2520 + MORE, 2820 + MORE], [2895 + MORE, 3440 + MORE]], softFall: true,
    solids, movers, hazards, lifts, brittle, tips, friend: [3950, 320], crumbs: ['#ffe2ee', '#eca6c2', '#ffffff'],
    forks: [{ from: [2900, 222], to: 4150, high: [3210, 40, 830, 104], low: [3180, 230, 820, 90] }],
    // the set piece: the bath overflows, and drains, and overflows
    tide: { x0: 2890 + MORE, x1: 3440 + MORE, low: 344, high: 262, period: 8, bias: -0.8 }, water: true,
    gun: { kind: 'bubble', rate: 0.28, clip: 16, speed: 190 },
    physics: {},
    kinds: {
      duck: toyKind('duck', 'charger', { hp: 2 }),
      frog: toyKind('frog', 'hopper', { hp: 2 }),
      moth: toyKind('moth', 'flyer', { bite: 12 }),
      diver: toyKind('diver', 'walker', { hp: 3 }),
    },
    toys: along([['duck', 420, 320], ['frog', 720, 320], ['moth', 945, 190], ['duck', 1130, 320], ['frog', 1300, 320], ['diver', 1480, 320],
      ['moth', 1740, 170], ['frog', 2040, 320], ['duck', 2200, 320], ['diver', 2400, 320], ['moth', 2660, 170],
      ['moth', 3060, 190], ['moth', 3200, 180], ['diver', 3380, 270], ['frog', 3620, 320]]).concat([['moth', 3330, 90], ['diver', 3400, 140], ['moth', 3650, 70], ['diver', 3960, 140],
      ['frog', 3240, 320], ['duck', 3400, 320], ['duck', 3740, 320], ['diver', 3830, 320], ['frog', 4060, 320], ['duck', 4820, 320], ['moth', 5080, 150], ['moth', 5660, 110]]),
    flags: along([[1090, 320], [2030, 320], [2860, 320], [3660, 320]]).concat([[2500, 320], [3060, 320], [4150, 320], [4740, 320], [5220, 124]]).sort((a, b) => a[0] - b[0]),
    keys: along([[980, 226], [1490, 290], [1815, 176], [2660, 208], [3490, 186], [3160, 200], [1456, 196]]).concat([[3617, 92], [3548, 250], [4425, 240], [5510, 90]]),
    secrets: along([[700, 232], [1815, 130], [2660, 160]]), secretName: 'bath beads', secretColour: '#7fe0c0',
    boss: {
      mark: 'spout', rage: { style: 'slam', say: 'THE WHALE LEAPS' },
      base: 'spit', trick: 'suck', enter: 'rise', summon: 'duck', name: 'The Wind-up Whale', bite: 16, fall: 'sink', cry: [180, 520, 0.9, 'sine'], at: [4300 + MORE, 264], w: 90, h: 56, hp: 36, sting: 0.7, keep: 0.15, arena: 3800 + MORE, floor: 320,
      draw(g, k) {
        const ready = k.mode === 'aim', hit = k.mode === 'stuck' && k.m > 1.25, dazed = k.mode === 'stuck' && !hit;
        const c = k.flash ? '#fff' : '#3f6f9a', swing = k.air ? Math.sin(k.t * 18) * 16 : ready ? -12 + Math.sin(k.t * 30) * 2 : dazed ? 14 : hit ? 6 : Math.sin(k.turn * 1.6) * (5 + k.wear * 7);     // the tail beats, harder as it weakens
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
        { const w = 2 + Math.abs(Math.cos(k.turn)) * 8; g.box(-4, -36, 4, 10, '#c5912c'); g.box(-w - 3, -42, w * 2 + 5, 9, '#14101e'); g.box(-w - 2, -41, w, 7, '#ffd36e'); g.box(0, -41, w, 7, '#ffd36e'); }     // its key
        { const f = dazed ? 8 : Math.sin(k.turn * 1.6 + 1) * 5; g.poly([[-12, 14], [6, 16], [-2, 30 + f], [-14, 24 + f]], '#14101e'); g.poly([[-10, 16], [3, 17], [-3, 27 + f], [-12, 22 + f]], k.flash ? '#fff' : '#2f5680'); }     // and a flipper
        if (ready) for (let i = 0; i < 8; i++) g.box(-12 + (i * 5) % 17, -42 - (k.t * 60 + i * 9) % 30, 2, 2, '#bfe8ff');
        g.ctx.restore();
      },
    },
    exit: 'door', openExit: 'flat', motes: 'rgba(255,255,255,0.35)',
    event(g, t, s) {                                        // a duck floats by... then something bigger
      const water = floodTop(t, s, 26), W = g.View.w, x0 = W * 0.42 + 60 * Math.max(0, 1 - t / 2.5), c = g.ctx;
      // the tap, still running into it
      const tx = Math.round(W * 0.9);
      g.box(tx + 17, 0, 9, 56, '#2c3c4a'); g.box(tx + 18, 0, 7, 56, '#8fa6b6'); g.box(tx + 19, 0, 2, 56, '#dceaf2');
      g.image(tap(g), tx - 16, 27);
      flood(g, x0, W + 4, water, s.STAGE + 4, t, false);
      g.box(tx - 3, 88, 6, water - 88, 'rgba(150,210,240,0.8)'); g.box(tx - 2, 88, 2, water - 88, 'rgba(236,250,255,0.9)');
      for (let i = 0; i < 6; i++) g.box(tx - 1 + Math.sin(t * 40 + i * 2) * 1.5, 88 + (t * 120 + i * 17) % (water - 90), 2, 5, '#eafaff');
      c.strokeStyle = 'rgba(232,250,255,0.8)'; c.lineWidth = 1;
      for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; c.globalAlpha = 1 - u; c.beginPath(); c.ellipse(tx, water, 4 + u * 20, 1 + u * 3, 0, 0, 7); c.stroke(); g.box(tx + (i - 1) * (4 + u * 9), water - Math.sin(u * Math.PI) * 9, 2, 2, '#eafaff'); }
      c.globalAlpha = 1;
      const x = W * 0.95 - t * W * 0.09;
      if (x > W * 0.45) { g.box(x - 12, water + 3, 24, 1, 'rgba(236,250,255,0.6)'); s.toy('duck', x, water + 3 + Math.sin(t * 4) * 2, -1); }
      if (t > 3) { const u = Math.min(1, (t - 3) / 1.6); c.save(); c.beginPath(); c.rect(W * 0.42, water + 3, W * 0.58, 30); c.clip(); c.globalAlpha = 0.55 * u; g.disc(W * 0.95 - (t - 3) * W * 0.08, water + 18, 34, '#10283c'); c.restore(); }
    },
    overScene(g, t, s) { flood(g, g.View.w * 0.42 + 60 * Math.max(0, 1 - t / 2.5), g.View.w + 4, floodTop(t, s, 14), s.STAGE + 4, t + 1.7, true); },
    intro: ['Someone left the tap running.', 'The thread crosses the wet tiles.', 'He borrows the bubble pipe. Careful: the floor is slippery.'],
    outro: ['The whale sighs out its last spray.', 'Under the door the thread goes, and along the hall...', '...to the humming kitchen.'],
    drawDrop(g, x, y) { g.disc(x, y + 2, 5, '#14101e'); g.disc(x, y + 2, 4, '#7fc8ff'); g.poly([[x - 3, y], [x, y - 8], [x + 3, y]], '#7fc8ff'); },
    backdrop(g) {
      const cam = g.cam();
      const w = wall(g);
      g.every(384, 0.5, x => g.image(w, x, -cam.y * 0.5), 0);
      const up = -cam.y * 0.62, m = mirror(g), tw = towel(g), pn = pane(g), sc = sconce(g);
      g.every(720, 0.62, x => {
        g.image(m, x + 30, 72 + up);
        g.image(tw, x + 250, 136 + up);
        g.image(pn, x + 450, 80 + up);
        for (const lx of [x + 195, x + 640]) { g.image(sc, lx - 15, 86 + up); g.lamp(lx, 122 + up, 88, '255,214,150', 0.4); }
        g.lamp(x + 100, 84 + up, 70, '255,230,190', 0.16);
      }, 760);
      // on the floor: a claw-foot bath, then a basin and the laundry basket
      const f = 320 - cam.y, tb = tub(g), bs = basin(g), hp = hamper(g);
      g.every(1240, 0.82, x => {
        g.image(tb, x + 30, f - 131);
        steam(g, x + 70, f - 98, 140, 9, 100);
        g.image(bs, x + 610, f - 127);
        { const u = (g.time() * 0.8 + x * 0.001) % 1; if (u < 0.45) g.box(x + 658, f - 112 + (u / 0.45) ** 2 * 18, 2, 4, '#bfe8ff'); else g.box(x + 659 - (u - 0.45) * 26, f - 93, 2 + (u - 0.45) * 52, 1, `rgba(225,246,255,${(1 - u) * 1.4})`); }
        for (let i = 0; i < 5; i++) { const u = (g.time() * 0.6 + i * 0.29) % 1; if (u < 0.3) { const sx = x + 60 + i * 41, sy = f - 98 - (i % 3) * 4, r = 1 + Math.sin(u / 0.3 * Math.PI) * 2; g.box(sx - r, sy, r * 2 + 1, 1, '#ffffff'); g.box(sx, sy - r, 1, r * 2 + 1, '#ffffff'); } }
        g.image(hp, x + 900, f - 101);
      }, 340);
      g.box(0, f - 2, g.View.w, 2, 'rgba(10,26,38,0.3)');
    },
    haze: 'rgba(20,44,62,0.16)',
    decor(g) {                                             // taps over the drips, a paper stand, the toothbrush mug
      const cam = g.cam(), t = g.time(), f = 320 - cam.y;
      // every drip falls from a tap, on a pipe that comes down the wall
      const tp = tap(g);
      for (const h of hazards) {
        const x = h.x - cam.x, y = h.y - cam.y;
        if (x < -40 || x > g.View.w + 40) continue;
        g.box(x + 17, 0, 9, y - 40, '#2c3c4a'); g.box(x + 18, 0, 7, y - 40, '#8fa6b6'); g.box(x + 19, 0, 2, y - 40, '#dceaf2');
        for (let k = y - 56; k > -10; k -= 60) { g.box(x + 14, k, 15, 5, '#2c3c4a'); g.box(x + 15, k + 1, 13, 3, '#aab8c2'); }
        g.image(tp, x - 16, y - 69);
      }
      const roll = g.bake('bath-roll', 72, 124, p => {
        oval(p, 30, 121, 24, 3, 'rgba(10,26,38,0.4)');
        oval(p, 30, 119, 20, 4, '#4c5c68'); pipe(p, [[30, 116], [30, 22], [56, 22]], 5);
        p.disc(44, 36, 24, '#59707c'); p.disc(43, 35, 22, '#b9c4c2'); p.disc(39, 31, 15, '#cdd6d2'); p.disc(44, 36, 8, '#8a7a5a'); p.disc(44, 36, 4, '#3a3428');
        for (const r of [13, 18]) { p.ctx.strokeStyle = 'rgba(90,110,118,0.4)'; p.ctx.lineWidth = 1; p.ctx.beginPath(); p.ctx.arc(44, 36, r, 0, 7); p.ctx.stroke(); }
        p.box(56, 38, 12, 44, '#b9c4c2'); p.box(64, 38, 4, 44, '#93a4a6'); for (let y = 52; y < 80; y += 14) p.box(56, y, 12, 1, '#7c9094');
        pipe(p, [[44, 36], [56, 22]], 3);
      });
      const mug = g.bake('bath-mug', 52, 92, p => {
        oval(p, 24, 89, 24, 3, 'rgba(10,26,38,0.4)');
        ['#b85040', '#c8a84a', '#5a9a50'].forEach((c, i) => {
          const x = 8 + i * 13;
          line(p, [[x + 2 + i, 52], [x + (i - 1) * 4, 14 + i * 4]], 5, '#1c2c34'); line(p, [[x + 2 + i, 52], [x + (i - 1) * 4, 14 + i * 4]], 3, c);
          p.box(x - 4 + (i - 1) * 4, 4 + i * 4, 9, 11, '#c0ccd0'); for (let k = 0; k < 4; k++) p.box(x - 3 + (i - 1) * 4 + k * 2, 2 + i * 4, 1, 5, '#e0e8e8');
        });
        p.ctx.strokeStyle = '#2c5866'; p.ctx.lineWidth = 5; p.ctx.beginPath(); p.ctx.arc(42, 66, 8, -1.5, 1.5); p.ctx.stroke();
        p.box(5, 46, 38, 42, '#2c5866'); p.box(7, 48, 34, 38, '#4a8a9a'); p.box(9, 48, 5, 38, '#7ab4c0'); p.box(31, 48, 10, 38, '#3a7080'); oval(p, 24, 48, 17, 3, '#1f404c'); p.box(7, 66, 34, 5, '#c8c0a0'); p.box(31, 66, 10, 5, '#a29a7c');
      });
      for (let n = Math.max(0, Math.floor((cam.x - 390) / 620)); n * 620 + 130 - cam.x < g.View.w + 60; n++) {
        const x = n * 620 + 130 - cam.x;
        if (n % 2) g.image(roll, x, f - 122); else g.image(mug, x, f - 90);
      }
      g.ctx.save(); g.ctx.globalAlpha = 0.55;
      for (let n = Math.floor((cam.x - 340) / 380); n * 380 + 300 - cam.x < g.View.w + 60; n++) for (const [dx, dy, r] of [[0, 60 - Math.sin(t * 0.8 + n) * 8, 5], [26, 98 - Math.cos(t * 0.6 + n) * 10, 3]]) {
        const x = n * 380 + 300 - cam.x + dx, y = f - dy;
        g.ctx.strokeStyle = '#dff2ff'; g.ctx.lineWidth = 1; g.ctx.beginPath(); g.ctx.arc(x, y, r, 0, 7); g.ctx.stroke(); g.box(x - r * 0.5, y - r * 0.5, 2, 2, '#ffffff');
      }
      g.ctx.restore();
    },
    drawSolid(g, s, x, y) {
      if (s.kind === 'ground') { g.image(floorTiles(g, s.w, s.h), x, y); return; }
      if (s.kind === 'tile') { g.image(tileBlock(g, s.w, s.h), x - 1, y - 1); return; }
      if (s.kind === 'glass') { g.image(glassShelf(g, s.w, s.h), x - 1, y - 1); return; }
      if (s.kind === 'sliver') { g.image(sliver(g, s.w, s.h), x - 1, y - 1); return; }
      if (s.kind === 'slick') {                             // a wet, soapy patch
        const t = g.time();
        g.box(x, y, s.w, 6, 'rgba(110,190,245,0.55)'); g.box(x + 3, y + 1, s.w - 6, 1, 'rgba(225,246,255,0.8)');
        for (let i = 6; i < s.w - 4; i += 22) { const r = 2 + (i % 3); g.disc(x + i, y + 1 + Math.sin(t * 3 + i), r, 'rgba(236,250,255,0.85)'); g.box(x + i - 1, y - 1 + Math.sin(t * 3 + i), 1, 1, '#ffffff'); }
        return;
      }
      give(g, s, (s.kind === 'soap' ? soap : sponge)(g, s.w, s.h), x - 1, y - 1, s.kind === 'sponge' ? 5 : 3);
    },
  });
})();
