'use strict';
/* Level 2 - The Bookcase. A climb, shelf by shelf, by moonlight. New: the
 * spring dash (jump again in the air), and dropping down through a shelf.
 * The dash is learned over a shelf that catches him, and needed in earnest later.
 * Then the case forks: high over loose papers (and a lost toy), or low past the
 * marbles. Two ambushes, one run under falling books, and three bookmarks really
 * hidden: behind a book that gives way, across a gap only the dash will cross,
 * and beneath a shelf. Boss: the brass owl. */
(() => {
  const solids = [], keys = [], flags = [], toys = [], hazards = [], secrets = [], brittle = [], tips = [];
  const climb = (x, y, n, dir) => { for (let i = 0; i < n; i++) solids.push([x + dir * i * 96, y - i * 44, 62, 12, 'book']); };

  // tier 1: from the floor up to the first shelf
  climb(420, 636, 3, 1);
  solids.push([700, 504, 720, 12, 'shelf']);
  toys.push(['teeth', 820, 504], ['moth', 900, 440]);
  flags.push([730, 504]); keys.push([1100, 470]);
  solids.push([1292, 456, 18, 48, 'loose']); secrets.push([1295, 474]);          // 1: in the red book

  // the dash is learned here: too wide to jump, and a shelf below to catch him
  solids.push([1585, 504, 470, 12, 'shelf'], [1290, 590, 320, 12, 'shelf'], [1196, 548, 60, 12, 'book']);
  tips.push([1310, 110, 504, 'TOO FAR TO JUMP  -  JUMP, THEN JUMP AGAIN TO DASH'], [1290, 320, 590, 'NO HARM DONE  -  CLIMB BACK ON THE LEFT']);
  // and here the gun: a great red book bars the shelf
  solids.push([1840, 394, 24, 110, 'loose']); tips.push([1640, 190, 504, 'THE RED BOOK GIVES WAY  -  FIRE AT IT']); toys.push(['beetle', 1980, 504]);

  // tier 2: the books come down as he crosses
  climb(2120, 468, 3, 1);
  solids.push([2246, 300, 44, 12, 'book']); secrets.push([2262, 276]);           // 2: only the dash reaches it
  solids.push([2410, 336, 700, 12, 'shelf']);
  flags.push([2440, 336]); keys.push([2680, 300]);
  for (let i = 0; i < 6; i++) hazards.push({ type: 'drop', x: 2520 + i * 80, y: 200, to: 336, period: 2.4, t: i * 0.55 });
  toys.push(['teeth', 3030, 336]);
  solids.push([2880, 408, 64, 12, 'book'], [2970, 372, 44, 12, 'book']); secrets.push([2892, 384]);   // 3: beneath the shelf

  // the fork. High: up to the top shelf, over loose papers that will not hold him long
  solids.push([3150, 292, 62, 12, 'book'], [3246, 248, 62, 12, 'book'], [3342, 204, 62, 12, 'book'], [3440, 172, 330, 12, 'shelf'], [4030, 172, 210, 12, 'shelf'], [4320, 250, 62, 12, 'book']);
  brittle.push([3796, 172, 62, 10, 'papers', 1], [3880, 150, 62, 10, 'papers', 1], [3960, 172, 52, 10, 'papers', 1]);
  toys.push(['owl', 3560, 120], ['teeth', 3680, 172], ['moth', 4120, 110]); keys.push([3907, 116]);
  // Low: along the shelf of marbles, and up again
  solids.push([3190, 504, 480, 12, 'shelf'], [3750, 504, 430, 12, 'shelf'], [3290, 460, 56, 12, 'book'], [3880, 456, 62, 12, 'book']);
  hazards.push({ type: 'roll', x: 3440, y: 504, range: 110, speed: 1.3 }, { type: 'roll', x: 3960, y: 504, range: 120, speed: 1.6, t: 1 }, { type: 'drop', x: 3600, y: 400, to: 504, period: 2.6 });
  toys.push(['beetle', 3560, 504], ['teeth', 3850, 504], ['beetle', 4090, 504], ['moth', 3710, 430]); keys.push([3905, 424]);
  climb(4210, 460, 3, 1);

  // where the two meet: the second ambush
  solids.push([4480, 336, 720, 12, 'shelf'], [4700, 290, 56, 12, 'book'], [4900, 290, 56, 12, 'book']);
  flags.push([4510, 336]); keys.push([5120, 304]);

  // a leap in earnest, and papers all the way over
  solids.push([5365, 336, 74, 12, 'book'], [5790, 336, 210, 12, 'shelf']); tips.push([5090, 110, 336, 'JUMP AND DASH']);
  brittle.push([5466, 318, 68, 10, 'papers', 1], [5570, 300, 68, 10, 'papers', 1], [5678, 318, 68, 10, 'papers', 1]);
  toys.push(['moth', 5520, 220], ['owl', 5700, 210]); flags.push([5820, 336]);

  // the long jump, and up to the top
  const UP = 3620, up = ([x, ...rest]) => [x + UP, ...rest];
  solids.push(...[[2470, 336, 80, 12, 'book'], [2620, 292, 62, 12, 'book'], [2730, 248, 62, 12, 'book'], [2840, 204, 62, 12, 'book']].map(up));
  for (const [i, x, y] of [[0, 2651, 292], [1, 2761, 248], [2, 2871, 204]]) hazards.push({ type: 'drop', x: x + UP, y: 60, to: y, period: 3.6, t: i * 1.2 });
  toys.push(['moth', 2780 + UP, 180]); keys.push([5950, 300], [2651 + UP, 262]);
  solids.push([2950 + UP, 172, 750, 16, 'shelf']);
  flags.push([2975 + UP, 172]); keys.push([3060 + UP, 136]); toys.push(['teeth', 3040 + UP, 172]);
  // an upper way over the first ambush, and a book that slides across the long jump
  solids.push([830, 456, 52, 12, 'book'], [920, 414, 52, 12, 'book'], [1120, 414, 62, 12, 'book']);
  keys.push([1146, 382]);
  const movers = [[1020, 414, 56, 12, 'book', 34, 0, 4], [2560 + UP, 262, 52, 12, 'book', 0, 40, 4.6], [2990 + UP, 112, 56, 12, 'book', 70, 0, 5.5]];

  const SPINES = ['#7a4a58', '#4a6282', '#5a7a50', '#8a7444', '#6a5480'];

  // ---------------------------------------------------------- the painting ----
  // Everything that stays still is painted once (g.bake) and copied after that.
  const hash = n => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
  const mix = (hex, to, a) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - a) + to * a).toString(16).padStart(2, '0')).join('');
  const lit = (c, a = 0.22) => mix(c, 255, a), dark = (c, a = 0.3) => mix(c, 0, a);
  // wood: a face, a few long wavy grain lines, short flecks and a knot now and then
  function grain(p, x, y, w, h, base, seed) {
    p.box(x, y, w, h, base);
    for (let j = 2, n = seed; j < h - 1; j += 3, n++) {
      let i = Math.floor(hash(n * 7) * 30);
      while (i < w) { const len = 10 + Math.floor(hash(n * 31 + i) * 50), c = hash(n + i * 3) < 0.62 ? dark(base, 0.2) : lit(base, 0.1); p.box(x + i, y + j + (hash(n * 5 + i) < 0.3 ? 1 : 0), Math.min(len, w - i), 1, c); i += len + 6 + Math.floor(hash(i + n) * 34); }
    }
    for (let i = 40; i < w - 12; i += 130) { const kx = x + i + Math.floor(hash(seed + i) * 60), ky = y + 3 + Math.floor(hash(seed + i + 1) * Math.max(1, h - 8)); if (kx < x + w - 6 && h > 8) { p.box(kx, ky, 5, 2, dark(base, 0.35)); p.box(kx + 1, ky - 1, 3, 1, dark(base, 0.2)); p.box(kx + 1, ky + 2, 3, 1, lit(base, 0.14)); } }
  }
  // a book standing on the back of the case: three tones, bands, a title, worn corners
  function spine(p, x, base, w, h, c, n) {
    p.box(x, base - h, w, h, c); p.box(x, base - h, 2, h, lit(c, 0.14)); p.box(x + w - 3, base - h, 3, h, dark(c, 0.34));
    p.box(x + 1, base - h - 2, w - 2, 2, '#4d4654'); p.box(x + 1, base - h - 2, w - 2, 1, '#665e68');   // the page block on top, dim
    const gilt = '#8c7a52';
    p.box(x + 2, base - h + 4, w - 4, 1, gilt); p.box(x + 2, base - h + 7, w - 4, 1, gilt); p.box(x + 2, base - 7, w - 4, 2, gilt);
    if (hash(n) < 0.6) {                                    // a paper label with a title on it
      const ly = base - h + 12; p.box(x + 2, ly, w - 4, 13, '#6c6152');
      for (let j = 2; j < 11; j += 3) p.box(x + 3, ly + j, w - 6 - (j % 4), 1, '#2a2028');
    } else for (let j = base - h + 12; j < base - 14; j += 4) p.box(x + w / 2 - 2 - (j % 8 ? 0 : 1), j, 4 + (j % 8 ? 0 : 1), 2, '#9a8658');   // lettering down the spine
    p.box(x, base - h, 1, 2, '#8a8078'); p.box(x + w - 2, base - 2, 2, 2, '#8a8078');
  }
  function globe(p, cx, base) {
    const d = p.ctx, cy = base - 70, r = 42;
    p.box(cx - 30, base - 8, 60, 8, '#4a2f20'); p.box(cx - 30, base - 8, 60, 2, '#6a472e'); p.box(cx - 20, base - 13, 40, 5, '#5a3a26'); p.box(cx - 4, base - 30, 8, 18, '#6b521c'); p.box(cx - 4, base - 30, 2, 18, '#9a7a32');
    d.strokeStyle = '#8a6c28'; d.lineWidth = 4; d.beginPath(); d.arc(cx, cy, r + 5, -1.2, 2.2); d.stroke();
    p.disc(cx, cy, r, '#1d3040');
    d.save(); d.beginPath(); d.arc(cx, cy, r, 0, 7); d.clip();
    p.disc(cx - 7, cy - 7, r - 3, '#2c4a60'); p.disc(cx - 14, cy - 14, r - 18, '#39607a');
    const land = (pts, c) => p.poly(pts.map(([a, b]) => [cx + a, cy + b]), c);
    land([[-34, -14], [-22, -30], [-6, -26], [-10, -14], [-2, -8], [-14, 2], [-18, -4], [-28, -2]], '#5c7048');
    land([[-12, 8], [0, 6], [6, 14], [-2, 30], [-8, 32], [-8, 20]], '#54663f');
    land([[10, -32], [30, -24], [36, -8], [26, -4], [22, -14], [10, -12], [6, -22]], '#667a50');
    land([[18, 6], [32, 4], [34, 18], [22, 26], [14, 16]], '#54663f');
    d.strokeStyle = 'rgba(190,200,210,0.22)'; d.lineWidth = 1;
    for (const k of [-24, -8, 8, 24]) { d.beginPath(); d.ellipse(cx, cy + k, Math.sqrt(r * r - k * k), 5, 0, 0, Math.PI); d.stroke(); }
    for (const k of [14, 30]) { d.beginPath(); d.ellipse(cx, cy, k, r, 0, 0, 7); d.stroke(); }
    p.disc(cx + 24, cy + 20, r, 'rgba(8,6,20,0.28)');
    d.restore();
    p.disc(cx - 18, cy - 20, 4, 'rgba(230,240,255,0.35)'); p.disc(cx, cy - r - 4, 3, '#c5912c'); p.disc(cx, cy + r + 2, 3, '#c5912c');
  }
  function ship(p, cx, base) {
    const d = p.ctx, P = (pts, c) => p.poly(pts.map(([a, b]) => [cx + a, base + b]), c);
    // a cradle on a plinth
    p.box(cx - 56, base - 8, 112, 8, '#4a2f20'); p.box(cx - 56, base - 8, 112, 2, '#6a472e'); p.box(cx - 20, base - 6, 40, 4, '#8c7a52');
    P([[-40, -8], [-32, -22], [-26, -8]], '#5a3a26'); P([[40, -8], [32, -22], [26, -8]], '#5a3a26');
    // masts, sails in three tones, rigging
    d.strokeStyle = '#7a6a5a'; d.lineWidth = 1; d.beginPath();
    for (const [mx, top] of [[-34, -96], [2, -118], [38, -90]]) { d.moveTo(cx + mx, base + top); d.lineTo(cx + mx - 30, base - 40); d.moveTo(cx + mx, base + top); d.lineTo(cx + mx + 30, base - 40); }
    d.moveTo(cx - 74, base - 58); d.lineTo(cx - 34, base - 96); d.lineTo(cx + 2, base - 118); d.lineTo(cx + 38, base - 90); d.lineTo(cx + 66, base - 52); d.stroke();
    for (const [mx, top] of [[-34, -96], [2, -118], [38, -90]]) {
      p.box(cx + mx - 1, base + top, 3, -top - 34, '#6a4a30');
      for (let j = top + 10; j < -52; j += 28) {
        const w = 14 + (j - top) * 0.14;
        P([[mx - w, j], [mx + w, j], [mx + w + 5, j + 13], [mx + w - 1, j + 24], [mx - w + 1, j + 24], [mx - w + 5, j + 13]], '#a69c86');
        P([[mx - w, j], [mx - w * 0.35, j], [mx - w * 0.2, j + 24], [mx - w + 1, j + 24], [mx - w + 5, j + 13]], '#bfb59c');
        P([[mx + w * 0.4, j], [mx + w, j], [mx + w + 5, j + 13], [mx + w - 1, j + 24], [mx + w * 0.45, j + 24], [mx + w * 0.65, j + 12]], '#837a6c');
        p.box(cx + mx - w - 2, base + j - 1, w * 2 + 4, 2, '#6a4a30');
      }
      P([[mx + 2, top - 1], [mx + 16, top + 3], [mx + 2, top + 7]], '#8a3a34');
    }
    P([[-76, -54], [-48, -40], [40, -40], [46, -52], [72, -54], [60, -28], [40, -14], [-40, -14], [-60, -26]], '#5a3424');
    P([[-76, -54], [-48, -40], [40, -40], [46, -52], [72, -54], [69, -48], [46, -46], [40, -35], [-48, -35], [-70, -47]], '#8a5a32');
    for (let j = -30; j <= -18; j += 6) P([[-56 - j * 0.1 + j + 30, j], [56 - j - 30, j], [56 - j - 30, j + 1], [-56 + j + 30, j + 1]], '#3a2018');
    for (let i = -34; i <= 30; i += 13) p.box(cx + i, base - 30, 4, 4, '#c5912c');
    p.box(cx - 80, base - 58, 14, 2, '#6a4a30');
  }
  // the back of the case, one long strip at half speed
  const MID_W = 4180, MID_H = 620, MF = 0.5;
  const onMid = (col, sy, cy) => [Math.round((col - 240) * MF + 240), Math.round(sy + cy * MF)];
  const CLOCKS = [];                                       // where the small clocks ended up: their hands move
  const midStrip = g => g.bake('l2-mid', MID_W, MID_H, p => {
    CLOCKS.length = 0;
    const [gx, gy] = onMid(1000, 202, 308), [sx, sy] = onMid(2980, 196, 140), [hx, hy] = onMid(4840, 196, 140), [tx, ty] = onMid(6180, 202, 90);
    const clear = [[gx - 66, gy, 132], [sx - 92, sy, 184], [hx - 66, hy, 132], [tx - 92, ty, 184]];          // alcoves for the two big things
    const inAlcove = (x, row, w) => clear.some(([cx, base, cw]) => x + w > cx && x < cx + cw && row * 92 + 80 <= base + 12 && row * 92 + 80 > base - 130);
    for (let row = 0; row < 7; row++) {
      const base = row * 92 + 80;
      for (let j = 0; j < 14; j += 2) p.box(0, base - 86 + j, MID_W, 2, `rgba(6,3,10,${0.34 * (1 - j / 14)})`);     // the shade under the shelf above
      grain(p, 0, base, MID_W, 8, '#3a261e', row * 97); p.box(0, base, MID_W, 1, '#4e362a'); p.box(0, base + 8, MID_W, 3, 'rgba(6,3,10,0.45)');
      for (let i = 0, x = 0; x < MID_W; i++) {
        const n = (i * 7 + row * 5) % 13, r = hash(row * 1009 + i);
        if (n > 9 || (i + row * 3) % 17 < 4) { x += 17; continue; }       // gaps let the room show
        const w = 11 + Math.floor(r * 7), h = 34 + n * 4, c = ['#3a2630', '#24324a', '#2c3a28', '#46381f', '#342a4a', '#402422'][(i + row * 2) % 6];
        // a gap is left on the shelf wherever something else is kept
        const taken = x + w > 96 + (row % 3) * 140 && (((x + w - 96 - (row % 3) * 140) % 430) < 50 + w) && x < MID_W - 4;
        if (!inAlcove(x, row, w) && !taken) {
          p.box(x - 2, base - h + 4, 2, h - 4, 'rgba(6,3,10,0.4)');
          if (r > 0.93) { p.poly([[x, base], [x + 9, base], [x + 27, base - h + 6], [x + 18, base - h + 1]], c); p.poly([[x, base], [x + 3, base], [x + 21, base - h + 2], [x + 18, base - h + 1]], lit(c, 0.14)); x += 28; continue; }
          spine(p, x, base, w, h, c, row * 331 + i);
        }
        x += w + 1;
      }
    }
    // things kept on the shelves
    for (let row = 0; row < 7; row++) for (let i = 0, x = 90 + (row % 3) * 140; x < MID_W - 60; i++, x += 430) {
      const k = (i + row) % 3, by = row * 92 + 80;
      if (inAlcove(x, row, 60)) continue;
      p.box(x + 8, by - 3, 48, 3, 'rgba(6,3,10,0.5)');
      if (k === 0) {                                                 // a stack of flat books with a jar
        [['#46381f', 44, 0], ['#24324a', 40, 8], ['#402422', 34, 16]].forEach(([c, w, up]) => { p.box(x + 10, by - up - 8, w, 8, c); p.box(x + 10, by - up - 8, w, 1, lit(c, 0.14)); p.box(x + 14, by - up - 6, w - 8, 4, '#6c6458'); p.box(x + 14, by - up - 4, w - 8, 1, '#4a4440'); });
        p.box(x + 18, by - 42, 16, 18, '#2f4a5a'); p.box(x + 20, by - 40, 3, 14, '#5a7a8a'); p.box(x + 20, by - 45, 12, 3, '#6b521c');
      } else if (k === 1) {                                          // a small clock
        p.box(x + 12, by - 42, 36, 42, '#4a2e22'); p.box(x + 12, by - 42, 3, 42, '#6a4630'); p.box(x + 44, by - 42, 4, 42, '#2e1a14'); p.box(x + 9, by - 46, 42, 4, '#5a3a26');
        p.disc(x + 30, by - 26, 13, '#6b521c'); p.disc(x + 30, by - 26, 11, '#b4a488');
        for (let q = 0; q < 12; q++) p.box(x + 29.5 + Math.cos(q * Math.PI / 6) * 9, by - 26.5 + Math.sin(q * Math.PI / 6) * 9, 1, 1, '#2a1a18');
        CLOCKS.push([x + 30, by - 26, i]);
      } else {                                                       // a framed likeness
        p.box(x + 14, by - 40, 34, 40, '#362a26'); p.box(x + 14, by - 40, 34, 2, '#4c3c30'); p.box(x + 14, by - 40, 2, 40, '#43342c'); p.box(x + 18, by - 36, 26, 32, '#2a233a');
        p.disc(x + 31, by - 23, 6, '#4e4460'); p.poly([[x + 22, by - 4], [x + 25, by - 14], [x + 31, by - 17], [x + 37, by - 14], [x + 40, by - 4]], '#433a54');
      }
    }
    globe(p, gx, gy); ship(p, sx, sy); globe(p, hx, hy); ship(p, tx, ty);
    for (const [cx, base, cw] of clear) { p.box(cx, base + 1, cw, 3, 'rgba(6,3,10,0.45)'); }
  });
  const windowArt = g => g.bake('l2-window', 260, 320, p => {
    const d = p.ctx;
    p.box(70, 6, 120, 148, '#191322'); p.box(72, 8, 116, 144, '#2e2640'); p.box(78, 14, 104, 132, '#232d58');
    const gr = d.createLinearGradient(0, 14, 0, 146); gr.addColorStop(0, '#1c2450'); gr.addColorStop(1, '#3a4678'); d.fillStyle = gr; d.fillRect(78, 14, 104, 132);
    for (let i = 0; i < 26; i++) p.box(80 + Math.floor(hash(i) * 98), 16 + Math.floor(hash(i + 50) * 90), 1, 1, '#c8d0ff');
    p.disc(150, 46, 20, 'rgba(232,228,204,0.14)'); p.disc(150, 46, 13, '#e8e4cc'); p.disc(146, 43, 3, '#cfcab2'); p.disc(154, 51, 2, '#cfcab2');
    p.poly([[78, 146], [78, 120], [96, 104], [112, 122], [126, 112], [140, 130], [164, 108], [182, 126], [182, 146]], '#161a32');
    p.box(128, 14, 4, 132, '#2e2640'); p.box(78, 76, 104, 4, '#2e2640'); p.box(128, 14, 1, 132, '#5a5478'); p.box(78, 76, 104, 1, '#5a5478');
    p.box(64, 152, 132, 7, '#3a3050'); p.box(64, 152, 132, 2, '#5a5478');
    p.box(54, 0, 152, 5, '#5a4626'); p.disc(54, 2, 4, '#6b521c'); p.disc(206, 2, 4, '#6b521c');
    for (const [x, s] of [[60, 1], [200, -1]]) {                    // curtains, tied back
      p.poly([[x, 4], [x + s * 30, 4], [x + s * 16, 90], [x + s * 6, 100], [x + s * 18, 170], [x - s * 4, 176]], '#3a2038');
      p.poly([[x + s * 8, 4], [x + s * 15, 4], [x + s * 5, 96], [x + s * 4, 172], [x + s * 1, 172], [x + s * 1, 90]], '#52304e');
      p.poly([[x + s * 22, 4], [x + s * 26, 4], [x + s * 10, 96], [x + s * 13, 168], [x + s * 8, 160], [x + s * 6, 98]], '#2a1628');
      p.box(x + (s < 0 ? -12 : 0), 94, 12, 5, '#8c6a2a');
    }
    p.poly([[86, 160], [170, 160], [80, 320], [0, 320]], 'rgba(150,170,255,0.05)'); p.poly([[100, 160], [128, 160], [48, 320], [16, 320]], 'rgba(150,170,255,0.035)');
  });

  // a real shelf: lit front lip, grained face with nicks in the edge, a moulding and its shadow
  const shelfArt = (g, w, h) => g.bake(`l2-shelf-${w}x${h}`, w + 2, h + 9, p => {
    p.box(0, 0, w + 2, h + 2, '#14101e');
    grain(p, 1, 1, w, h, '#8a5a32', w + h);
    p.box(1, 1, w, 2, '#f0b878'); p.box(1, 3, w, 1, '#c08a55'); p.box(1, h - 2, w, 3, '#5f3c22');
    for (let i = 14; i < w - 6; i += 37) { const n = hash(i + w); if (n < 0.55) { p.box(1 + i, 3, 2 + Math.floor(n * 6), 2, '#5f3c22'); p.box(1 + i, 5, 2, 1, '#c08a55'); } else if (n > 0.8) p.box(1 + i, h - 3, 3, 2, '#c08a55'); }
    for (let i = 170; i < w - 60; i += 230) { p.box(i, 3, 1, h - 2, '#4a2e1a'); p.box(i + 1, 3, 1, h - 2, '#a8744a'); p.box(i - 6, h / 2 + 1, 2, 2, '#c5912c'); p.box(i + 6, h / 2 + 1, 2, 2, '#c5912c'); }
    for (const ex of [1, w - 2]) { p.box(ex, 3, 3, h - 2, '#5f3c22'); }
    p.box(0, h + 2, w + 2, 2, 'rgba(0,0,0,0.45)'); p.box(3, h + 4, w - 1, 3, 'rgba(0,0,0,0.28)'); p.box(8, h + 7, w - 10, 2, 'rgba(0,0,0,0.12)');
  });
  // the floor of the room: boards running towards him
  const floorArt = (g, w, h) => g.bake(`l2-floor-${w}x${h}`, w, h, p => {
    p.box(0, 0, w, h, '#3a241c');
    for (let j = 6, row = 0; j < h; row++) {
      const bh = 7 + row * 2;
      grain(p, 0, j, w, bh - 1, row % 2 ? '#3a241c' : '#422a20', row * 53); p.box(0, j + bh - 1, w, 1, '#1e120e');
      for (let x = (row * 67) % 140; x < w; x += 140) { p.box(x, j, 1, bh, '#1e120e'); p.box(x + 1, j, 1, bh, '#5a3c2c'); p.box(x - 4, j + 2, 1, 1, '#14101e'); p.box(x + 4, j + 2, 1, 1, '#14101e'); }
      j += bh;
    }
    p.box(0, 0, w, 2, '#e0a878'); p.box(0, 2, w, 3, '#a8744a'); p.box(0, 5, w, 1, '#1e120e');
  });
  // a book lying flat, to be stood on: two covers, the pages between, a bound end
  const COVERS = ['#b0473c', '#3f6fa8', '#3f8a5a', '#c99a2e'], coverOf = new WeakMap();
  const flatArt = (g, w, h, c) => g.bake(`l2-flat-${w}x${h}-${c}`, w + 2, h + 2, p => {
    p.box(0, 0, w + 2, h + 2, '#14101e');
    p.box(1, 1, w, h, c);
    p.box(1, 1, w, 2, '#fff4d8'); p.box(1, 3, w, 1, lit(c, 0.25)); p.box(1, h - 1, w, 2, dark(c, 0.4));
    p.box(9, 5, w - 11, h - 7, '#e8dab2'); p.box(9, 5, w - 11, 1, '#b7a983'); for (let j = 7; j < h - 2; j += 2) p.box(10, j, w - 13, 1, '#c6b68c');
    p.box(1, 3, 8, h - 3, c); p.box(1, 3, 2, h - 3, dark(c, 0.3)); p.box(3, 3, 1, h - 3, lit(c, 0.2)); p.box(5, 4, 1, h - 4, '#ffd36e'); p.box(7, 4, 1, h - 4, '#ffd36e');
    for (let i = 16; i < w - 10; i += 5) if (hash(i + w) < 0.6) p.box(i, 4, 3, 1, '#ffd36e');      // the title
    p.box(w - 1, 5, 2, h - 7, c); p.box(w - 1, 1, 2, 2, lit(c, 0.5)); p.box(1, 1, 2, 1, lit(c, 0.3)); p.box(w * 0.6, 1, 4, 1, lit(c, 0.55));
  });
  // a sheaf of loose papers, tied with nothing: it will not hold him long
  const papersArt = (g, w, h) => g.bake(`l2-papers-${w}x${h}`, w + 8, h + 8, p => {
    for (let i = 4; i >= 0; i--) { const dx = Math.round(hash(i * 13 + w) * 6), y = i * 2; p.box(dx, y, w + 2, 4, '#14101e'); p.box(dx + 1, y + 1, w, 2, i % 2 ? '#cdbf9a' : '#eadfbd'); }
    p.box(3, 1, w, 2, '#fff8e4'); for (let i = 8; i < w - 6; i += 9) p.box(i, 3, 5, 1, '#8a7a66');
    p.poly([[w - 4, 2], [w + 6, 0], [w + 3, 7]], '#14101e'); p.poly([[w - 3, 3], [w + 4, 1], [w + 2, 5]], '#fff8e4');
  });
  // the red book standing on the first shelf, that gives way
  const looseArt = (g, w, h, hp) => g.bake(`l2-loose-${w}x${h}-${hp}`, w + 2, h + 2, p => {
    p.box(0, 0, w + 2, h + 2, '#14101e'); p.box(1, 1, w, h, '#c0473c'); p.box(1, 1, 3, h, '#d86a58'); p.box(w - 3, 1, 4, h, '#8a2e2a'); p.box(1, 1, w, 2, '#f1e3bc');
    for (const y of [6, 10, h - 9]) { p.box(3, y, w - 4, 2, '#ffd36e'); p.box(3, y + 2, w - 4, 1, '#8a2e2a'); }
    p.box(4, 17, w - 6, h - 32, '#8a2e2a'); for (let j = 19; j < h - 17; j += 4) p.box(w / 2 - 2 - (j % 3 ? 0 : 1), j, 6, 2, '#e8c87a');
    if (hp < 3) p.poly([[5, 12], [7, 12], [10, 24], [7, 30], [9, h - 10], [7, h - 10], [5, 31], [8, 24]], '#14101e');
    if (hp < 2) p.poly([[12, 16], [14, 17], [11, 30], [15, 40], [13, 40], [9, 30]], '#14101e');
  });
  // bits that stand on the real shelves, but that he walks in front of
  const propArt = (g, k) => g.bake(`l2-prop-${k}`, 70, 74, p => {
    p.box(2, 70, 56, 4, 'rgba(0,0,0,0.38)');                        // where it rests
    if (k === 0) {                                                   // a frame
      p.box(4, 14, 44, 56, '#3e2a22'); p.box(4, 14, 44, 2, '#5a4030'); p.box(4, 14, 3, 56, '#4c342a'); p.box(44, 14, 4, 56, '#291a14'); p.box(8, 18, 36, 46, '#4a4052'); p.box(10, 20, 32, 42, '#574c60');
      p.disc(26, 36, 9, '#35283e'); p.poly([[14, 62], [17, 48], [26, 43], [35, 48], [38, 62]], '#35283e'); p.disc(23, 34, 3, '#483852'); p.box(10, 20, 32, 3, 'rgba(0,0,0,0.2)');
    } else if (k === 1) {                                            // a brass lamp
      p.box(6, 66, 22, 4, '#8a6a2a'); p.box(9, 63, 16, 3, '#a8842e'); p.box(6, 66, 22, 1, '#c5912c'); p.box(15, 36, 4, 28, '#c5912c'); p.box(15, 36, 1, 28, '#ffe08a'); p.box(18, 36, 1, 28, '#6b521c');
      p.poly([[2, 36], [32, 36], [25, 16], [9, 16]], '#d99a5a'); p.poly([[2, 36], [10, 36], [13, 16], [9, 16]], '#f0bc78'); p.poly([[24, 36], [32, 36], [25, 16], [21, 16]], '#a86c3a'); p.box(2, 36, 30, 2, '#fff1b8'); p.box(9, 16, 16, 2, '#8a5a32'); p.box(27, 38, 1, 8, '#c5912c'); p.disc(27.5, 47, 2, '#ffd36e');
    } else {                                                         // a short row of books between bookends
      ['#6a3a44', '#3a4a6a', '#48603e', '#7a6434', '#54456a'].forEach((c, i) => { const h = 30 + (i * 13) % 20; spine(p, i * 11 + 6, 70, 10, h, c, i * 5); });
      for (const [x, s] of [[5, 1], [61, -1]]) { p.box(x - 3, 40, 4, 30, '#6b521c'); p.box(x - 3, 40, 1, 30, '#c5912c'); p.box(x + (s > 0 ? 0 : -8), 68, 9, 2, '#6b521c'); p.disc(x - 1, 39, 3, '#a8842e'); }
    }
  });
  const uprightArt = g => g.bake('l2-bracket', 26, 30, p => {   // a carved bracket under a shelf
    p.poly([[2, 0], [24, 0], [22, 6], [12, 10], [8, 20], [6, 28], [2, 28]], '#4a2e1e'); p.poly([[2, 0], [6, 0], [6, 28], [2, 28]], '#5f3c26'); p.poly([[10, 3], [18, 3], [11, 8], [7, 16], [7, 6]], '#2e1b12'); p.box(2, 0, 22, 2, '#2e1b12');
  });
  // the opening's row of books, painted like the rest, with a gap where the red one stands
  const rowArt = g => g.bake('l2-scene-row', 100, 70, p => {
    for (let i = 0; i < 7; i++) if (i !== 3) spine(p, 4 + i * 13, 68, 12, 46 + (i % 3) * 6, SPINES[i % 5], i * 17 + 3);
  });
  const redArt = g => g.bake('l2-scene-red', 14, 52, p => { p.box(0, 0, 14, 52, '#14101e'); spine(p, 1, 51, 12, 48, '#c0473c', 11); });
  // a small spider that lets itself down on its thread and climbs back
  function spider(g, x, y, t) {
    const drop = 18 + Math.sin(t * 0.8) * 14, by = y + drop;
    g.box(x, y, 1, drop, 'rgba(220,220,240,0.45)');
    g.disc(x + 0.5, by + 3, 3, '#0c0810'); g.disc(x + 0.5, by, 2, '#1c1422');
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) g.box(x + (s < 0 ? -5 : 2), by + i * 3 - (Math.sin(t * 9 + i) > 0 ? 1 : 0), 4, 1, '#0c0810');
    g.box(x - 1, by + 3, 1, 1, '#ff7a6a'); g.box(x + 1, by + 3, 1, 1, '#ff7a6a');
  }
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
    n: 2, id: 'bookcase', name: 'The Bookcase', hint: 'push down and jump to drop through', next: 'The Stairs', onward: 'level3.html', unlocks: true, keepFound: true,
    tune: { bpm: 112, root: 57, prog: [0, 5, -4, -2, 0, -7, -5, -2], minor: true, wave: 'triangle', bass: [0, 3, 4], a: [0, -1, 2, -1, 3, -1, 2, 1, 0, -1, 1, -1, 2, -1, -1, -1], b: [3, -1, 4, -1, 5, -1, 4, 3, 2, -1, 3, -1, 1, -1, -1, -1] },
    ambush: [
      { lo: 780, waves: [[['teeth', 1180, 504], ['moth', 1100, 420]], [['teeth', 800, 504], ['teeth', 1220, 504], ['moth', 950, 410]]] },
      { lo: 4600, waves: [[['beetle', 5040, 336], ['owl', 4900, 220]], [['teeth', 4630, 336], ['teeth', 5040, 336], ['moth', 4840, 200]], [['owl', 4680, 190], ['owl', 5000, 190], ['beetle', 4850, 336]]] },
    ],
    world: { w: 3720 + UP, h: 720 }, floor: 680, start: [60, 680],
    gaps: [[760, 3720 + UP]], softFall: true,
    solids, movers, brittle, tips, friend: [4180, 172], crumbs: ['#f1e3bc', '#d8ccae', '#b7a983'],
    forks: [{ from: [3040, 336], to: 4500, high: [3440, 60, 740, 130], low: [3190, 380, 990, 140] }], flags, keys, toys, hazards, secrets, secretName: 'bookmarks', secretColour: '#ff8a6e',
    physics: { extra: 'dash' },
    kinds: { teeth: toyKind('teeth', 'charger', { hp: 2 }), moth: toyKind('moth', 'flyer', { bite: 12 }), beetle: toyKind('beetle', 'charger', { hp: 3 }), owl: toyKind('owl', 'flyer', { hp: 2 }) },
    boss: {
      mark: 'quill', rage: { style: 'swoop', say: 'THE OWL TAKES WING' },
      base: 'slam', trick: 'books', enter: 'unfold', summon: 'moth', name: 'The Brass Owl', bite: 16, shot: 100, sting: 0.6, window: 1.2, keep: 0.15, books: [[30], [-45, 45]], fall: 'fold', cry: [520, 260, 0.5, 'triangle'], at: [3548 + UP, 126], w: 52, h: 46, hp: 56, arena: 3130 + UP, floor: 172,
      draw(g, k) {
        const b = k.flash ? '#fff' : '#8a6a3a', l = k.flash ? '#fff' : '#c9a05a', ready = k.mode === 'aim', hit = k.mode === 'strike', dazed = k.mode === 'stuck';
        // ready: wings raised and shaking. striking: swept back. dazed: drooping
        const beat = k.air && !dazed;                          // off the floor it beats its wings
        const flap = beat ? Math.sin(k.t * 21) * 24 - 4 : ready ? -22 + Math.sin(k.t * 40) * 2 : hit ? 3 : dazed ? 22 : Math.sin(k.t * 6) * 4;
        g.ctx.save(); if (dazed) g.ctx.rotate(Math.sin(k.t * 5) * 0.16); if (hit) g.ctx.scale(1.1, 0.94);
        // wings of book pages
        for (const s of [-1, 1]) { g.poly([[s * 18, -8], [s * 46, -18 + flap], [s * 42, 4 + flap], [s * 34, 14], [s * 18, 12]], '#14101e'); for (let i = 0; i < 4; i++) g.poly([[s * 19, -6 + i * 5], [s * 43, -14 + flap + i * 6], [s * 40, -10 + flap + i * 6], [s * 19, -3 + i * 5]], i % 2 ? '#d8ccae' : '#f1e3bc'); }
        if (k.air) for (const s of [-1, 1]) { g.box(s * 8 - 2, 22, 5, 8, '#14101e'); g.box(s * 8 - 1, 22, 3, 6, '#ffb52e'); }        // claws out
        else for (let i = 0; i < 3; i++) g.poly([[14 + i * 3, 14 - i], [25 + i * 3, 20 + Math.sin(k.t * 5 + i) * 2 - i * 5], [16 + i * 3, 20 - i]], i % 2 ? '#d8ccae' : '#f1e3bc');   // its tail of pages, twitching
        g.disc(0, 4, 23, '#14101e'); g.disc(0, 4, 21, b); g.box(-13, 6, 26, 16, l);
        for (let i = 0; i < 4; i++) g.box(-11 + i * 6, 9 + (i % 2) * 4, 3, 3, b);
        g.poly([[-19, -10], [-20, -28], [-8, -17]], '#14101e'); g.poly([[19, -10], [20, -28], [8, -17]], '#14101e');
        for (const x of [-9, 9]) { g.disc(x, -6, 9, '#14101e'); g.disc(x, -6, 8, '#f1e3bc'); if (dazed) { const a = k.t * 9 * Math.sign(x); g.box(x - 1 + Math.cos(a) * 4, -7 + Math.sin(a) * 4, 3, 3, '#46202a'); g.box(x - 1 - Math.cos(a) * 2, -7 - Math.sin(a) * 2, 2, 2, '#46202a'); } else g.disc(x, -6, ready ? 6 : 4, k.lit ? '#ff3348' : '#46202a'); }
        if (ready || hit) for (const s of [-1, 1]) g.poly([[s * 2, -13], [s * 19, -21], [s * 19, -17], [s * 2, -10]], '#14101e');
        g.poly([[-4, 1], [4, 1], [0, 9]], '#ffb52e');
        g.box(-2, -34, 4, 9, '#c5912c'); { const w = 2 + Math.abs(Math.cos(k.turn)) * 7; g.box(-w - 2, -40, w * 2 + 4, 8, '#14101e'); g.box(-w - 1, -39, w, 6, '#ffd36e'); g.box(1, -39, w, 6, '#ffd36e'); }     // its key: the weaker, the faster
        g.ctx.restore();
      },
    },
    exit: 'door', openExit: 'up', storyGround: 'shelf', motes: 'rgba(255,220,170,0.35)',
    event(g, t, s) {                                       // a book draws itself out, and falls
      const x = g.View.w * 0.56, u = Math.max(0, t - 2);
      g.image(rowArt(g), x - 4, s.STAGE - 107);
      g.image(shelfArt(g, 104, 6), x - 7, s.STAGE - 40);
      g.ctx.save(); g.ctx.translate(x + 45, s.STAGE - 64 + Math.max(0, u - 0.9) ** 2 * 120); g.ctx.rotate(Math.min(1.4, Math.max(0, u - 0.7) * 2));
      g.image(redArt(g), -7, -28 + Math.min(6, u * 8)); g.ctx.restore();
      for (let i = 0; i < 6; i++) { const v = u - 1 - i * 0.12; if (v > 0 && v < 1.4) g.box(x + 34 + i * 6 + Math.sin(v * 7 + i) * 9, s.STAGE - 74 + v * 44 - 26 * Math.sin(Math.min(1, v * 2) * Math.PI), 4, 3, '#efe2bd'); }   // loose pages
    },
    intro: ['The thread climbs the bookcase.', 'Somewhere up there, something is turning the pages.', 'His spring has a new trick: press jump again in the air.'],
    outro: ['The owl\u2019s eyes go dark.', 'The thread slips under the door...', '...and away down the stairs.'],
    drawDrop(g, x, y, h) {
      // a falling book is open, pages flying - nothing like the books he can stand on
      const t = g.time(), f = h && h.falling ? Math.sin(t * 28) * 3 : h && h.warn ? Math.sin(t * 40) * 1.5 : 0;
      g.poly([[x, y + 7], [x - 13, y - 2 - f], [x - 11, y - 8 - f], [x, y], [x + 11, y - 8 - f], [x + 13, y - 2 - f]], '#14101e');
      g.poly([[x, y + 6], [x - 11.5, y - 2 - f], [x - 10.5, y - 3 - f], [x, y + 3], [x + 10.5, y - 3 - f], [x + 11.5, y - 2 - f]], '#d0503f');
      g.poly([[x, y + 3], [x - 10.5, y - 3 - f], [x - 10, y - 7 - f], [x, y + 0.5]], '#f4ead0');
      g.poly([[x, y + 3], [x + 10.5, y - 3 - f], [x + 10, y - 7 - f], [x, y + 0.5]], '#d8ccaa');
      g.poly([[x, y + 1], [x - 5, y - 8 + f], [x - 2, y - 9 + f]], '#fff8e4');
      g.poly([[x, y + 1], [x + 3, y - 10 - f * 0.5], [x + 6, y - 8]], '#efe2bd');
      for (let i = 0; i < 3; i++) { g.box(x - 9 + i * 2, y - 4 - f * 0.6 + i, 3, 1, '#8a7a66'); g.box(x + 4 + i * 2, y - 2 - f * 0.4 - i, 3, 1, '#8a7a66'); }
      if (h && h.falling) for (let i = 0; i < 2; i++) g.box(x - 8 + i * 13 + Math.sin(t * 9 + i * 2) * 3, y - 18 - i * 6, 4, 3, 'rgba(244,234,208,0.7)');
    },
    backdrop(g) {
      const cam = g.cam(), t = g.time(), box = g.box;
      g.sky('#1c1826', '#120e18');
      // far: the room beyond, with the moon in its window
      const win = windowArt(g);
      g.every(760, 0.12, x => g.image(win, x + 50, 70 - cam.y * 0.12), 320);
      // middle: the back of the case, kept dim so the shelves he stands on read first
      const mid = midStrip(g), mx = -cam.x * MF, my = -cam.y * MF;
      g.image(mid, mx, my);
      for (const [x, y, i] of CLOCKS) {
        const sx = x + mx, sy = y + my;
        if (sx < -20 || sx > g.View.w + 20 || sy < -20 || sy > g.H + 20) continue;
        const a = t * 0.2 + i;
        g.ctx.strokeStyle = '#2a1a18'; g.ctx.lineWidth = 1.5; g.ctx.beginPath(); g.ctx.moveTo(sx, sy); g.ctx.lineTo(sx + Math.cos(a) * 8, sy + Math.sin(a) * 8); g.ctx.moveTo(sx, sy); g.ctx.lineTo(sx, sy - 6); g.ctx.stroke();
      }
      // lamps left burning on the near shelves, and toys that have not woken
      const near = k => g.bake(`l2-near-${k}`, 120, 70, p => {
        grain(p, 0, 40, 120, 5, '#44291b', k * 11); p.box(0, 45, 120, 2, 'rgba(0,0,0,0.4)');
        for (const bx of [8, 104]) p.poly([[bx, 45], [bx + 10, 45], [bx, 62]], '#2e1b12');
        if (k) {
          p.poly([[24, 6], [50, 6], [44, 22], [30, 22]], '#a86c38'); p.poly([[24, 6], [31, 6], [34, 22], [30, 22]], '#c98a4a'); p.box(36, 22, 3, 18, '#6b521c'); p.box(36, 22, 1, 18, '#a8842e'); p.box(29, 38, 17, 2, '#6b521c'); p.box(31, 20, 13, 3, '#fff1b8');
        } else {                                            // a cloth bear, asleep
          p.disc(70, 30, 10, '#4c3e58'); p.disc(70, 17, 8, '#564866'); p.disc(64, 11, 3, '#564866'); p.disc(76, 11, 3, '#564866'); p.disc(70, 20, 3, '#6a5a78'); p.disc(61, 36, 4, '#564866'); p.disc(79, 36, 4, '#564866');
          p.box(65, 16, 3, 1, '#1c1826'); p.box(73, 16, 3, 1, '#1c1826'); p.box(68, 30, 1, 8, '#3a2e46');
        }
      });
      g.every(690, 0.72, (x, i) => {
        const y = 470 - (i % 3) * 150 - cam.y * 0.72;
        if (y < -60 || y > g.H + 40) return;
        g.image(near(i % 2), x, y - 40);
        if (i % 2) {
          g.lamp(x + 37, y - 18, 86, '255,190,100', 0.4 + Math.sin(t * 9 + i) * 0.03 + Math.sin(t * 23 + i * 3) * 0.02);
          const mx = x + 37 + Math.sin(t * 2.2 + i) * 26 + Math.sin(t * 5.7) * 4, my = y - 30 + Math.cos(t * 3.1 + i) * 14, f = Math.sin(t * 30) > 0 ? 3 : 1;
          g.box(mx - f, my - 1, f, 2, '#cfc0a0'); g.box(mx + 1, my - 1, f, 2, '#cfc0a0'); g.box(mx, my - 1, 1, 3, '#4a3a34');
        } else spider(g, Math.round(x + 108), Math.round(y + 4), t + i * 2);
      });
      // water light moving on the wood: something lies behind this part of the case
      const wx = 2230 - cam.x, wy = 340 - cam.y;
      if (wx > -160 && wx < g.View.w + 60) for (let i = 0; i < 7; i++) box(wx + Math.sin(t * 1.3 + i * 1.7) * 22 + i * 9, wy - 30 + i * 11, 26, 2, 'rgba(120,220,255,0.17)');
      // one warm lamp
      g.lamp(g.View.w * 0.8, 30, 230, '255,196,110', 0.14);
    },
    front(g) {
      g.every(640, 1.3, x => {
        const y = g.H - 8, f = Math.sin(g.time() * 7 + x) * 0.8;
        g.box(x, y - 34, 9, 42, '#0b0810cc'); g.box(x + 2, y - 33, 2, 40, '#3a2420aa'); g.box(x - 6, y, 22, 8, '#0b0810cc'); g.box(x + 4, y - 37, 1, 3, '#0b0810');
        g.disc(x + 4.5, y - 40 + f * 0.6, 3, 'rgba(255,170,80,0.85)'); g.disc(x + 4.5 + f * 0.4, y - 41 + f, 1.5, 'rgba(255,240,190,0.9)');
      });
    },
    haze: 'rgba(16,10,30,0.22)',
    decor(g) {                                             // bookends, frames and a brass lamp on the shelves themselves
      const cam = g.cam(), t = g.time(), vw = g.View.w;
      const br = uprightArt(g);
      for (const [wx, wy, w, h, kind] of solids) {
        if (kind !== 'shelf' || wx - cam.x > vw || wx + w - cam.x < 0) continue;
        const y = wy + h - cam.y;
        if (y < -40 || y > g.H + 10) continue;
        for (let i = 30; i < w; i += 190) { const x = wx + i - cam.x; if (x > -30 && x < vw) g.image(br, x, y); }
        // a ribbon marker hanging over the edge, stirring
        const rx = wx + w * 0.64 - cam.x, sw = Math.sin(t * 1.4 + wx) * 3;
        if (rx > -20 && rx < vw + 20) { g.poly([[rx, y], [rx + 5, y], [rx + 5 + sw, y + 30], [rx + 2.5 + sw, y + 26], [rx + sw, y + 30]], '#7a3440'); g.poly([[rx, y], [rx + 2, y], [rx + 2 + sw, y + 27], [rx + sw, y + 30]], '#96485a'); }
      }
      for (const [wx, wy] of [[760, 504], [1200, 504], [1660, 504], [1920, 504], [2490, 336], [2830, 336], [3480, 172], [4060, 172], [3220, 504], [3810, 504], [4550, 336], [5080, 336], [5880, 336], [6630, 172], [7040, 172], [7260, 172], [120, 680]]) {
        const x = wx - cam.x, y = wy - cam.y, k = (wx / 10 | 0) % 3;
        if (x < -90 || x > vw + 60 || y < -10 || y > g.H + 90) continue;
        g.image(propArt(g, k), x - (k === 2 ? 4 : 0), y - 70);
        if (k === 1) g.lamp(x + 17, y - 40, 96, '255,190,100', 0.5 + Math.sin(t * 8 + wx) * 0.025);
      }
    },
    drawSolid(g, s, x, y) {
      const box = g.box;
      if (s.kind === 'stack') { for (let j = 0; j < s.h; j += 20) { box(x - 1, y + j, s.w + 2, 20, '#14101e'); box(x + (j / 20 % 2) * 3, y + j + 1, s.w - 3, 18, SPINES[(j / 20) % 5]); box(x + 6, y + j + 8, s.w - 16, 3, '#f1e3bc'); } return; }
      if (s.kind === 'ground') { g.image(floorArt(g, s.w, Math.min(s.h, 200)), x, y); return; }
      if (s.kind === 'papers') { g.image(papersArt(g, s.w, s.h), x - 3, y - 1); return; }
      if (s.kind === 'shelf') give(g, s, shelfArt(g, s.w, s.h), x - 1, y - 1, 2);
      else if (s.kind === 'loose') g.image(looseArt(g, s.w, s.h, Math.max(1, Math.min(3, s.hp))), x - 1, y - 1);
      else {
        let c = coverOf.get(s);                             // kept for good, so a sliding book does not change colour
        if (!c) coverOf.set(s, c = COVERS[(s.x / 2 | 0) % 4]);
        give(g, s, flatArt(g, s.w, s.h, c), x - 1, y - 1);
      }
    },
  });
})();
