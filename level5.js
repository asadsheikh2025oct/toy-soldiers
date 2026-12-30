'use strict';
/* Level 5 - The Kitchen at Night. Worktops, the sink, the hob. New: the rubber
 * band gun (three at once: one volley, from close by, rings three bells and lifts
 * the oven rack) and springy jar lids. A lid throws him up to the pan shelf and a
 * lost toy, or he goes on below past the flames. Toasters, egg timers, gas. Boss: the clockwork egg beater. */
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

  // everything past CUT was here first, and has moved along to make room for the middle
  const CUT = 2470, MORE = 3450, on = x => (x >= CUT ? x + MORE : x), along = list => list.map(([x, ...rest]) => [on(x), ...rest]);
  for (const list of [solids, movers]) { const moved = along(list); list.length = 0; list.push(...moved); }
  for (const h of hazards) h.x = on(h.x);
  const GAPS = [[820, 940], [2320, 2440], [3540, 3700], [4800, 5082], [5300, 5465], [5590, 5895], [3040 + MORE, 3140 + MORE]];
  // the band trick, with nobody about: three bells that fall quiet at once, so they must be struck together
  const gates = [[2830, 100, 14, 220, 'rack']], bells = [], tips = [[2560, 260, 320, 'THREE BELLS AT ONCE  -  STAND CLOSE AND LOOSE ONE VOLLEY', 'rack']];
  const three = (x, y, set) => { for (const i of [-1, 0, 1]) bells.push([x, y + i * 21, set, 0.25, i === 0]); };
  three(2760, 246, 'rack');
  // the fork. High: a jar lid throws him to the pan shelf, and biscuits lie across the gaps
  solids.push([3040, 172, 230, 12, 'shelf'], [3500, 150, 220, 12, 'shelf'], [3900, 168, 180, 12, 'shelf'], [4120, 236, 60, 12, 'shelf']);
  const brittle = [[3310, 160, 50, 10, 'biscuit'], [3404, 146, 50, 10, 'biscuit'], [3752, 138, 50, 10, 'biscuit'], [3836, 152, 50, 10, 'biscuit']];
  // Low: under it, between the gas rings, with a sink to cross
  hazards.push({ type: 'jet', x: 3150, y: 320, t: 0 }, { type: 'jet', x: 3290, y: 320, t: 1.2 }, { type: 'jet', x: 3380, y: 320, t: 1.2 }, { type: 'jet', x: 3860, y: 320, t: 0.6 });
  solids.push([3590, 286, 56, 12, 'shelf'], [3960, 274, 70, 46, 'jar']);
  // where they meet: the second ambush, with a lid in the middle to get above it
  solids.push([4310, 262, 70, 12, 'shelf'], [4540, 262, 70, 12, 'shelf']);
  // the bells again, from a jar in the sink; then the hob, too wide to jump; then biscuits all the way over
  solids.push([4860, 286, 74, 74, 'jar']); three(5000, 208, 'sink'); gates.push([5082, 80, 14, 240, 'sink']);
  solids.push([5030, 286, 52, 74, 'jar']);
  tips.push([4720, 230, 320, 'FROM THE JAR, ALL THREE AT ONCE', 'sink'], [5190, 110, 320, 'JUMP AND DASH']);
  hazards.push({ type: 'jet', x: 5170, y: 320, t: 0.4 });
  brittle.push([5630, 296, 52, 10, 'biscuit'], [5722, 270, 52, 10, 'biscuit'], [5814, 290, 52, 10, 'biscuit']);

  // ------------------------------------------------------------------ art ----
  // Still things are painted once (g.bake) and copied; steam, drips and the boss move.
  // Scenery stays dim: the bright top edge belongs to what can be stood on.
  const hash = n => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
  const oval = (p, x, y, rx, ry, c) => { const d = p.ctx; d.fillStyle = c; d.beginPath(); d.ellipse(x, y, rx, ry, 0, 0, 7); d.fill(); };
  const line = (p, pts, w, c) => { const d = p.ctx; d.strokeStyle = c; d.lineWidth = w; d.lineCap = 'round'; d.lineJoin = 'round'; d.beginPath(); pts.forEach(([x, y], i) => (i ? d.lineTo(x, y) : d.moveTo(x, y))); d.stroke(); };
  const grain = (p, x, y, w, h, seed, dark, light) => { for (let k = 0; k < w * h / 70; k++) { const gx = x + hash(seed + k) * (w - 8), gy = y + 1 + hash(seed + k + 500) * (h - 2); p.box(gx, gy, 4 + hash(k + seed + 90) * Math.min(14, w - 8), 1, k % 3 ? dark : light); } };

  // an oven rack stood on end, chrome over black, burnt at the joints
  const rackArt = (g, w, h) => g.bake(`kit-rack-${w}x${h}`, w + 16, h + 2, p => {
    p.box(0, 0, 5, h + 2, '#14101e'); p.box(w + 11, 0, 5, h + 2, '#14101e'); p.box(1, 1, 3, h, '#aab6c8'); p.box(1, 1, 1, h, '#f2f7ff'); p.box(w + 12, 1, 3, h, '#8a97ac'); p.box(w + 12, 1, 1, h, '#dfe8f6');
    for (let y = 4; y < h - 4; y += 13) { p.box(3, y - 1, w + 10, 5, '#14101e'); p.box(3, y, w + 10, 3, '#9ba8bc'); p.box(3, y, w + 10, 1, '#f2f7ff'); p.box(2, y - 1, 3, 4, '#5a4638'); p.box(w + 11, y - 1, 3, 4, '#5a4638'); }
    for (const y of [0, h - 4]) { p.box(0, y, w + 16, 6, '#14101e'); p.box(1, y + 1, w + 14, 3, '#c4cfdf'); p.box(1, y + 1, w + 14, 1, '#ffffff'); }
  });
  // a finger of shortbread, cracked across
  const biscuitArt = (g, w, h) => g.bake(`kit-biscuit-${w}x${h}`, w + 2, h + 3, p => {
    p.box(1, 0, w, h + 3, '#14101e'); p.box(0, 1, w + 2, h + 1, '#14101e'); p.box(1, 1, w, h + 1, '#a8703a'); p.box(1, 1, w, h - 3, '#d9a35c'); p.box(2, 1, w - 2, 2, '#f7dca6');
    for (let x = 7; x < w - 4; x += 8) { p.box(x, 4, 2, 2, '#7a4c26'); p.box(x, h - 2, 2, 1, '#7a4c26'); }
    for (let i = 0; i < 12; i++) p.box(2 + hash(i + w) * (w - 4), 2 + hash(i + 40) * (h - 4), 1, 1, i % 2 ? '#fff0cc' : '#8d5a2e');
    line(p, [[w * 0.44, 1], [w * 0.5, h * 0.5], [w * 0.46, h + 2]], 1, '#5a3418');
  });
  // the wall: cupboards above, a tiled splash-back below
  const wall = g => g.bake('kit-wall', 384, 352, p => {
    p.box(0, 0, 384, 352, '#242a42');
    for (let i = 0; i < 3; i++) {                            // wall cupboards, painted wood
      const x = i * 128;
      p.box(x + 2, 14, 124, 122, '#151a2b'); p.box(x + 5, 16, 118, 116, '#313a57');
      grain(p, x + 5, 16, 118, 116, i * 100, 'rgba(10,12,26,0.28)', 'rgba(130,150,190,0.12)');
      p.box(x + 5, 16, 118, 2, '#414b6a'); p.box(x + 120, 16, 3, 116, '#232a42');
      p.box(x + 16, 27, 96, 94, '#20263c'); p.box(x + 19, 30, 90, 88, '#2b3350'); p.box(x + 19, 30, 90, 3, '#1a2034'); p.box(x + 19, 30, 3, 88, '#1a2034'); p.box(x + 19, 115, 90, 3, '#414b6a'); p.box(x + 106, 30, 3, 88, '#38425f');
      grain(p, x + 22, 34, 82, 80, i * 100 + 30, 'rgba(8,10,22,0.3)', 'rgba(130,150,190,0.1)');
      const hx = i === 1 ? x + 10 : x + 112;
      p.box(hx, 66, 5, 22, '#151a2b'); p.box(hx, 66, 3, 20, '#8a7440'); p.box(hx, 66, 1, 20, '#c2a860');
    }
    p.box(0, 136, 384, 7, '#181d30'); p.box(0, 136, 384, 2, '#39425e'); p.box(0, 143, 384, 6, 'rgba(6,8,20,0.45)');
    for (let ty = 0; ty < 12; ty++) for (let tx = -1; tx < 16; tx++) {
      const x = tx * 24 + (ty % 2) * 12, y = 150 + ty * 17, r = hash(ty * 16 + ((tx + 16) % 16) + 11);
      p.box(x + 1, y + 1, 23, 16, r > 0.66 ? '#33465c' : r > 0.33 ? '#2f4257' : '#2c3d52');
      p.box(x + 1, y + 1, 23, 2, '#3f556c'); p.box(x + 1, y + 14, 23, 3, '#233246'); p.box(x + 22, y + 3, 2, 12, '#27374b');
      if (r > 0.5) line(p, [[x + 5, y + 10], [x + 10, y + 4]], 1.5, 'rgba(180,215,240,0.28)');
    }
  });

  const night = g => g.bake('kit-window', 170, 126, p => {
    p.box(12, 8, 140, 112, 'rgba(4,6,16,0.4)');
    p.box(8, 2, 140, 112, '#141828'); p.box(10, 4, 136, 108, '#59607c'); p.box(17, 11, 122, 94, '#232940');
    const d = p.ctx, gr = d.createLinearGradient(0, 14, 0, 104); gr.addColorStop(0, '#17224a'); gr.addColorStop(1, '#3a4a78');
    d.fillStyle = gr; d.fillRect(20, 14, 116, 88);
    p.disc(108, 40, 18, 'rgba(230,230,200,0.14)'); p.disc(108, 40, 11, '#e6dfbe'); p.disc(104, 37, 3, '#cfc7a4'); p.disc(112, 45, 2, '#cfc7a4');
    for (let k = 0; k < 16; k++) p.box(22 + hash(k) * 110, 16 + hash(k + 30) * 62, 1, 1, '#aebadf');
    p.poly([[20, 102], [20, 88], [40, 82], [46, 70], [58, 84], [84, 90], [104, 80], [120, 88], [136, 84], [136, 102]], '#0e1428');
    p.box(75, 14, 5, 88, '#59607c'); p.box(75, 14, 1, 88, '#7a829e'); p.box(20, 58, 116, 4, '#59607c');
    for (const [x, f] of [[0, 1], [150, -1]]) {                // check curtains, tied back
      p.poly([[x, 6], [x + 34 * f, 6], [x + 22 * f, 44], [x + 9 * f, 66], [x + 18 * f, 116], [x, 116]], '#6e3c44');
      line(p, [[x + 20 * f, 9], [x + 12 * f, 46], [x + 5 * f, 66]], 4, '#86505a'); line(p, [[x + 8 * f, 70], [x + 11 * f, 112]], 3, '#552c36');
      for (let y = 16; y < 112; y += 12) p.box(f > 0 ? x : x - 9, y, 9, 2, 'rgba(220,190,190,0.2)');
      p.box(f > 0 ? x : x - 13, 63, 13, 5, '#8a7440');
    }
    p.box(0, 4, 150, 4, '#8a7440'); p.box(6, 112, 144, 7, '#454c66'); p.box(6, 118, 144, 3, '#1a1f33');
  });

  const jars = g => g.bake('kit-jars', 164, 66, p => {
    for (const x of [12, 140]) { p.poly([[x, 50], [x + 9, 50], [x, 64]], '#181d30'); }
    p.box(2, 46, 156, 8, '#181d30'); p.box(3, 47, 154, 5, '#4a3d3c'); grain(p, 3, 47, 154, 5, 7, '#362c30', '#5c4c46');
    const fill = ['#4a6a70', '#76583e', '#584a6c', '#6e6a3e', '#70424a'];
    [[10, 30], [38, 24], [64, 36], [96, 26], [124, 32]].forEach(([x, h], i) => {
      const y = 46 - h;
      p.box(x, y + 3, 22, h - 3, '#151a2b'); p.box(x + 1, y + 4, 20, h - 5, '#3b5060'); p.box(x + 2, y + 10, 18, h - 12, fill[i]);
      for (let k = 0; k < 14; k++) p.box(x + 3 + hash(i * 20 + k) * 15, y + 11 + hash(i * 20 + k + 7) * (h - 16), 2, 2, 'rgba(255,240,210,0.18)');
      p.box(x + 4, y + 6, 3, h - 10, 'rgba(210,235,255,0.3)'); p.box(x + 17, y + 6, 2, h - 9, 'rgba(4,8,20,0.3)');
      p.box(x + 3, y - 2, 16, 6, '#66603f'); p.box(x + 3, y + 2, 16, 2, '#48432e');
    });
  });

  const pans = g => g.bake('kit-pans', 230, 104, p => {
    for (const x of [6, 216]) { p.box(x, 0, 8, 18, '#181d30'); p.box(x + 2, 2, 4, 14, '#6a728c'); }
    p.box(6, 9, 218, 5, '#181d30'); p.box(7, 10, 216, 3, '#6a728c'); p.box(7, 10, 216, 1, '#98a0b8');
    const hook = x => line(p, [[x, 9], [x, 20], [x + 3, 23]], 2, '#8a92aa');
    const pan = (x, r) => { hook(x); p.box(x - 3, 19, 7, 30, '#181d30'); p.box(x - 2, 20, 5, 28, '#7a4a34'); p.box(x - 2, 20, 2, 28, '#a86a48'); const y = 47 + r; p.disc(x, y, r + 1, '#181d30'); p.disc(x, y, r, '#8a5238'); p.disc(x - 2, y - 2, r - 3, '#a86844'); p.disc(x, y, r - 7, '#7c4a34'); line(p, [[x - r + 5, y - 2], [x - r / 2, y - r + 6]], 2, 'rgba(255,215,180,0.55)'); };
    pan(36, 17); pan(84, 22);
    hook(132); p.box(130, 22, 4, 42, '#8a92aa'); p.box(130, 22, 1, 42, '#b4bccf'); p.disc(132, 70, 12, '#181d30'); p.disc(132, 70, 10, '#6a728c'); p.disc(130, 68, 6, '#9aa2ba');
    hook(168); p.box(165, 22, 6, 24, '#181d30'); p.box(166, 23, 4, 22, '#76583e'); for (const r of [3, 7, 11]) { p.ctx.strokeStyle = '#8a92aa'; p.ctx.lineWidth = 1.5; p.ctx.beginPath(); p.ctx.ellipse(168, 62, r, 18, 0, 0, 7); p.ctx.stroke(); }
    hook(204); p.box(202, 22, 4, 36, '#76583e'); oval(p, 204, 70, 10, 14, '#181d30'); oval(p, 204, 70, 8, 12, '#8a6a48'); oval(p, 202, 67, 4, 7, '#a8865c');
  });

  // ---- landmarks and units, standing on the floor ----------------------------
  const worktop = (p, x, y, w) => { p.box(x - 3, y, w + 6, 8, '#141828'); p.box(x - 2, y + 1, w + 4, 5, '#4c5068'); for (let k = 0; k < w / 5; k++) p.box(x + hash(x + k) * w, y + 2 + hash(k + x + 9) * 3, 2, 1, k % 2 ? '#62667e' : '#383c52'); p.box(x, y + 8, w, 4, 'rgba(6,8,20,0.45)'); };
  const door = (p, x, y, w, h, seed) => {
    p.box(x, y, w, h, '#151a2b'); p.box(x + 2, y + 2, w - 4, h - 4, '#37415e'); grain(p, x + 2, y + 2, w - 4, h - 4, seed, 'rgba(10,12,26,0.28)', 'rgba(140,160,200,0.12)');
    p.box(x + 7, y + 6, w - 14, h - 12, '#222941'); p.box(x + 9, y + 8, w - 18, h - 16, '#2f3854'); p.box(x + 9, y + h - 10, w - 18, 2, '#47516f');
  };

  const cooker = g => g.bake('kit-cooker', 150, 156, p => {
    // the range: cream enamel, seen by moonlight
    p.box(6, 66, 138, 88, '#141828'); p.box(8, 68, 134, 82, '#8a8674'); p.box(8, 68, 6, 82, '#a8a48e'); p.box(126, 68, 16, 82, '#68665c'); p.box(14, 150, 14, 6, '#141828'); p.box(122, 150, 14, 6, '#141828');
    p.box(4, 60, 142, 10, '#141828'); p.box(6, 62, 138, 6, '#585c70'); p.box(6, 62, 138, 1, '#7a7e92');
    p.box(8, 68, 134, 18, '#9a9682'); p.box(8, 84, 134, 2, '#5c5a50');
    for (let i = 0; i < 5; i++) { const x = 24 + i * 24; p.disc(x + 1, 78, 6, '#4a4840'); p.disc(x, 77, 5, '#22263a'); p.box(x - 1, 72, 2, 6, '#c8c4ae'); }
    p.box(20, 92, 110, 4, '#3a3a40'); p.box(20, 91, 110, 3, '#b8bcc8'); p.box(22, 91, 40, 1, '#e8ecf4');
    p.box(18, 100, 114, 42, '#4a4840'); p.box(21, 103, 108, 36, '#20141a');
    const d = p.ctx, gr = d.createLinearGradient(0, 139, 0, 106); gr.addColorStop(0, '#d8702c'); gr.addColorStop(1, '#3a1a18'); d.fillStyle = gr; d.fillRect(24, 106, 102, 30);
    for (let y = 114; y < 132; y += 8) p.box(24, y, 102, 1, '#2a1a18'); oval(p, 76, 128, 22, 8, '#7a3c1c'); oval(p, 76, 125, 18, 6, '#a86028');
    p.poly([[28, 106], [46, 106], [30, 136], [24, 136]], 'rgba(255,240,220,0.16)');
    // burners, and the pan with its lid
    for (const x of [28, 118]) { p.box(x - 16, 57, 32, 5, '#141828'); p.box(x - 10, 55, 3, 3, '#141828'); p.box(x + 7, 55, 3, 3, '#141828'); }
    p.box(48, 24, 62, 38, '#141828'); p.box(50, 26, 58, 34, '#7a3a3c'); p.box(54, 26, 8, 34, '#a45654'); p.box(94, 26, 14, 34, '#56262e'); p.box(50, 54, 58, 2, '#56262e'); p.box(56, 30, 2, 20, '#d89088');
    p.box(24, 30, 26, 8, '#141828'); p.box(26, 32, 24, 4, '#40303a'); p.box(108, 30, 8, 8, '#141828');
    p.box(46, 20, 66, 8, '#141828'); p.box(48, 21, 62, 5, '#8a92a8'); p.box(52, 21, 22, 1, '#c8d0e0'); oval(p, 79, 19, 22, 5, '#6a728c'); p.box(73, 9, 12, 7, '#141828'); p.box(75, 10, 8, 4, '#54402e');
    // a kettle at the back
    p.disc(127, 48, 13, '#141828'); p.disc(127, 48, 11, '#566a82'); p.disc(123, 44, 5, '#7a92ac'); p.box(114, 52, 27, 7, '#3c4c62'); line(p, [[118, 40], [122, 30], [134, 31], [137, 40]], 3, '#141828'); line(p, [[137, 48], [147, 36]], 4, '#566a82');
  });

  const drawers = g => g.bake('kit-drawers', 120, 80, p => {
    p.box(6, 8, 108, 72, '#141828'); p.box(8, 10, 104, 66, '#37415e'); p.box(100, 10, 12, 66, '#2a324c');
    for (const [y, h] of [[13, 16], [32, 18], [53, 20]]) { p.box(14, y, 82, h, '#1c2236'); p.box(15, y + 1, 80, h - 3, '#333c59'); grain(p, 15, y + 1, 80, h - 3, y, 'rgba(10,12,26,0.3)', 'rgba(140,160,200,0.12)'); p.box(40, y + 6, 30, 4, '#141828'); p.box(41, y + 6, 28, 2, '#9a8248'); }
    p.box(40, 30, 14, 26, '#8c8878'); p.box(40, 30, 3, 26, '#a8a490'); p.box(51, 30, 3, 26, '#6c6a60'); for (const y of [46, 50]) p.box(40, y, 14, 2, '#7a4248');   // a tea towel
    worktop(p, 6, 2, 108);
    p.box(10, 76, 100, 4, '#10131f');
  });

  const sink = g => g.bake('kit-sink', 180, 138, p => {
    door(p, 8, 72, 82, 62, 3); door(p, 90, 72, 82, 62, 4); p.box(80, 90, 3, 18, '#9a8248'); p.box(97, 90, 3, 18, '#9a8248'); p.box(12, 134, 156, 4, '#10131f');
    // the white stone sink, dulled by the dark
    p.box(12, 66, 92, 36, '#141828'); p.box(14, 68, 88, 32, '#8e98a8'); p.box(14, 68, 6, 32, '#aab4c2'); p.box(88, 68, 14, 32, '#6c768a'); p.box(14, 96, 88, 4, '#5c6478'); for (let x = 26; x < 84; x += 9) p.box(x, 74, 2, 20, '#828c9e');
    worktop(p, 6, 60, 168);
    // swan-neck tap, its pipe going into the wall
    const pipe = (pts, w) => { line(p, pts, w + 2, '#141828'); line(p, pts, w, '#76809a'); line(p, pts.map(([x, y]) => [x - 1.5, y - 1]), 1.5, '#c4cce0'); };
    pipe([[36, 60], [36, 30], [44, 22], [56, 24], [59, 36]], 6); p.box(30, 54, 12, 7, '#565e76'); pipe([[36, 46], [24, 40]], 3); p.disc(23, 39, 4, '#8a7440');
    // a rack of plates, on edge
    for (let i = 0; i < 4; i++) { const x = 118 + i * 14; oval(p, x, 40, 7, 21, '#141828'); oval(p, x, 40, 6, 19, '#7c8aa0'); oval(p, x - 1, 40, 3, 13, '#97a5ba'); oval(p, x - 1, 40, 1.5, 8, '#54708c'); }
    for (let x = 111; x < 172; x += 14) p.box(x, 42, 3, 18, '#5c4a34'); p.box(108, 55, 66, 4, '#5c4a34'); p.box(108, 55, 66, 1, '#7a6444');
  });

  const fridge = (g, z = 1) => g.bake(`kit-fridge-${z}`, Math.ceil(134 * z), Math.ceil(236 * z), p => {
    p.ctx.scale(z, z);
    // body, open: cool light inside, shelves of food; the door swung towards us
    p.box(30, 4, 100, 228, '#141828'); p.box(32, 6, 96, 222, '#69728c'); p.box(32, 6, 6, 222, '#848da6'); p.box(116, 6, 12, 222, '#4e566e');
    const d = p.ctx, gr = d.createLinearGradient(0, 14, 0, 220); gr.addColorStop(0, '#a4c4d2'); gr.addColorStop(1, '#46627c'); d.fillStyle = gr; d.fillRect(40, 14, 76, 206);
    p.box(40, 14, 5, 206, '#35506a'); p.box(111, 14, 5, 206, '#35506a'); p.box(64, 16, 28, 5, '#e4f4f6');
    const bottle = (x, y, c) => { p.box(x, y - 30, 12, 30, c); p.box(x + 3, y - 39, 6, 10, c); p.box(x + 3, y - 42, 6, 4, '#8a4a4a'); p.box(x + 2, y - 28, 2, 25, 'rgba(255,255,255,0.4)'); p.box(x, y - 18, 12, 9, '#9a9478'); };
    bottle(48, 66, '#b8c4c0'); bottle(64, 66, '#5a8a66'); oval(p, 97, 58, 13, 9, '#a88a3c'); oval(p, 94, 55, 7, 4, '#c6aa5a');
    p.box(48, 98, 34, 22, '#7a5a40'); p.box(48, 98, 34, 4, '#96745a'); p.disc(96, 112, 8, '#8a4444'); p.disc(106, 113, 7, '#5c8a4c'); p.disc(94, 110, 2, '#c88880');
    for (let i = 0; i < 5; i++) { oval(p, 52 + i * 13, 165, 5, 7, '#b8ac90'); oval(p, 50 + i * 13, 162, 2, 3, '#dcd2b8'); }
    p.box(50, 195, 56, 22, '#4a7a5a'); for (let k = 0; k < 18; k++) p.disc(54 + hash(k) * 48, 198 + hash(k + 40) * 10, 4, k % 2 ? '#5c8a4c' : '#40704c');
    for (const y of [66, 120, 172]) { p.box(40, y, 76, 3, '#cfe4ea'); p.box(40, y + 3, 76, 4, 'rgba(20,36,58,0.35)'); }
    p.poly([[32, 6], [4, 18], [4, 232], [32, 228]], '#141828'); p.poly([[30, 10], [6, 20], [6, 228], [30, 224]], '#5c647e'); p.poly([[30, 10], [24, 13], [24, 225], [30, 224]], '#767e98');
    for (const y of [70, 140]) { p.box(8, y, 20, 14, '#3c4258'); p.box(10, y - 10, 6, 14, '#6a8a70'); p.box(18, y - 6, 7, 10, '#8a6a4a'); p.box(8, y + 3, 20, 3, '#8a92aa'); }
    p.ctx.globalCompositeOperation = 'source-atop'; p.box(0, 0, 134, 236, 'rgba(10,14,40,0.24)'); p.ctx.globalCompositeOperation = 'source-over';
  });

  // its door shut, the same enamel: freezer above, handles, a note held by a magnet
  const fridgeDoor = (g, z) => g.bake(`kit-fridge-door-${z}`, Math.ceil(134 * z), Math.ceil(236 * z), p => {
    p.ctx.scale(z, z);
    p.box(30, 4, 100, 228, '#141828'); p.box(32, 6, 96, 222, '#69728c'); p.box(32, 6, 8, 222, '#848da6'); p.box(40, 6, 3, 222, '#767e98'); p.box(112, 6, 16, 222, '#4e566e'); p.box(32, 6, 96, 4, '#8e97ae');
    p.box(32, 72, 96, 4, '#141828'); p.box(32, 76, 96, 2, '#8e97ae'); p.box(32, 218, 96, 10, '#3c4258'); for (let x = 40; x < 122; x += 8) p.box(x, 221, 4, 4, '#141828');
    for (const [y, h] of [[26, 36], [90, 62]]) { p.box(115, y, 7, h, '#141828'); p.box(116, y + 1, 3, h - 2, '#c4cce0'); p.box(122, y + 3, 2, h, 'rgba(10,14,40,0.35)'); }
    p.poly([[52, 8], [66, 8], [44, 214], [34, 214]], 'rgba(220,235,255,0.10)');
    p.box(62, 100, 30, 36, '#b8b4a4'); p.box(62, 100, 30, 2, '#d8d4c4'); for (let y = 108; y < 130; y += 6) p.box(66, y, 22 - (y % 4) * 2, 2, '#6a6a78'); p.disc(77, 101, 4, '#a8433a'); p.disc(76, 100, 1.5, '#e89a84');
    p.box(52, 34, 10, 10, '#4a7a5a'); p.box(74, 46, 12, 8, '#a88a3c'); p.box(58, 150, 9, 9, '#4a6a9a');
    p.box(32, 6, 96, 222, 'rgba(10,14,40,0.22)');
  });

  const clock = g => g.bake('kit-clock', 44, 44, p => {
    p.disc(23, 24, 20, 'rgba(4,6,16,0.4)'); p.disc(22, 22, 20, '#141828'); p.disc(22, 22, 18, '#7c2c30'); p.disc(20, 20, 15, '#a8433a'); p.disc(22, 22, 15, '#b8b4a0'); p.disc(20, 20, 9, '#c8c4b0');
    for (let q = 0; q < 12; q++) p.box(21 + Math.cos(q * Math.PI / 6) * 12, 21 + Math.sin(q * Math.PI / 6) * 12, q % 3 ? 1 : 2, q % 3 ? 1 : 2, '#22263a');
    p.box(22, 21, 10, 2, '#22263a'); p.box(21, 10, 2, 12, '#22263a');                    // three o'clock
  });

  const puff = g => g.bake('kit-puff', 40, 40, p => { const d = p.ctx, gr = d.createRadialGradient(20, 20, 2, 20, 20, 19); gr.addColorStop(0, 'rgba(226,234,250,0.9)'); gr.addColorStop(0.55, 'rgba(210,220,245,0.45)'); gr.addColorStop(1, 'rgba(210,220,245,0)'); d.fillStyle = gr; d.fillRect(0, 0, 40, 40); });
  const steam = (g, x, y, n, rise, from, to, a) => {
    const c = puff(g), t = g.time(), d = g.ctx;
    d.save();
    for (let i = 0; i < n; i++) {
      const u = (t * 0.32 + i / n) % 1, size = from + u * (to - from);
      d.globalAlpha = a * Math.sin(u * Math.PI);
      d.drawImage(c, Math.round(x + Math.sin(u * 6 + t + i * 0.4) * (2 + u * 9) - size / 2), Math.round(y - u * rise - size / 2), Math.round(size), Math.round(size));
    }
    d.restore();
  };

  // ---- what can be stood on ---------------------------------------------------
  const plank = (g, w, h) => g.bake(`kit-shelf-${w}x${h}`, w + 2, h + 2, p => {
    p.box(0, 0, w + 2, h + 2, '#14101e'); p.box(1, 1, w, h, '#96633a'); p.box(1, 1, w, 3, '#e0ab6c'); p.box(1, 4, w, 1, '#b47c48'); p.box(1, h - 2, w, 3, '#5c3a26');
    grain(p, 1, 4, w, h - 6, w, '#6e4528', '#b98452');
    for (const x of [1, w - 5]) { p.box(x, 4, 6, h - 3, '#7a4e30'); p.box(x + 2, 5, 2, h - 6, '#a8784c'); p.box(x + 2, h - 3, 2, 1, '#4a2e1e'); }
  });
  const jar = (g, w, h) => g.bake(`kit-jar-${w}x${h}`, w + 2, h + 2, p => {
    p.box(0, 0, w + 2, h + 2, '#14101e'); p.box(1, 1, w, h, '#5f929c');
    p.box(1, 9, 4, h - 8, '#8cc0c8'); p.box(w - 9, 9, 10, h - 8, '#406c7a');
    const top = 14 + (h > 60 ? 8 : 0);
    p.box(5, top, w - 10, h - top - 2, '#a8703c'); p.box(w - 9, top, 4, h - top - 2, '#7c5030');
    for (let k = 0; k < w * (h - top) / 45; k++) { const x = 6 + hash(k + w) * (w - 16), y = top + hash(k + h + 60) * (h - top - 7); p.disc(x + 2, y + 2, 2.5, k % 3 ? '#c89050' : '#8c5830'); }
    p.box(7, 11, 4, h - 15, 'rgba(230,250,255,0.55)'); p.box(13, 11, 2, h - 15, 'rgba(230,250,255,0.3)');
    const ly = Math.max(13, h / 2 - 8);
    p.box(w / 2 - 17, ly, 34, 17, '#5c4a34'); p.box(w / 2 - 16, ly + 1, 32, 15, '#f1e3bc'); p.box(w / 2 - 11, ly + 5, 22, 2, '#8a5a40'); p.box(w / 2 - 7, ly + 10, 14, 2, '#b0806a'); p.box(w / 2 + 11, ly + 1, 5, 15, '#cfc098');
    // the lid: bright on top, ridged round the side
    p.box(1, 1, w, 8, '#c5912c'); p.box(1, 1, w, 3, '#ffe49a'); for (let x = 3; x < w; x += 5) p.box(x, 4, 2, 5, '#8c641e'); p.box(1, 8, w, 1, '#ffd36e'); p.box(1, 9, w, 2, '#2c5260');
  });
  const stone = (g, w, h) => g.bake(`kit-ground-${w}x${h}`, w, h, p => {
    p.box(0, 0, w, h, '#5a6278');
    p.box(0, 0, w, 3, '#d4dbe8'); p.box(0, 3, w, 2, '#aab4c8'); p.box(0, 5, w, 1, '#8a93a8');
    for (let k = 0; k < w * 20 / 34; k++) { const x = hash(k) * w, y = 6 + hash(k + 7000) * 16; p.box(x, y, k % 5 ? 2 : 3, k % 4 ? 1 : 2, ['#727a92', '#454c62', '#8a92a8', '#4e5568'][k % 4]); }
    p.box(0, 22, w, 3, '#2a3044'); p.box(0, 25, w, h - 25, '#232940');
    for (let x = 0, i = 0; x < w; x += 68, i++) { p.box(x + 3, 27, 62, h - 27, '#2f3752'); grain(p, x + 3, 27, 62, h - 27, i * 40, 'rgba(8,10,22,0.3)', 'rgba(140,160,200,0.12)'); p.box(x + 3, 27, 62, 1, '#434d6c'); p.box(x + 24, 30, 20, 3, '#8a7440'); p.box(x + 170 % w, 6, 1, 16, '#454c62'); }
  });
  const ring = g => g.bake('kit-ring', 40, 10, p => {
    oval(p, 20, 7, 19, 3, '#10131f'); p.box(4, 4, 32, 4, '#1a1e2e'); p.box(8, 3, 24, 2, '#5a6076'); for (const x of [2, 9, 29, 36]) p.box(x, 1, 3, 6, '#10131f');
    for (let x = 12; x < 29; x += 4) p.box(x, 1, 2, 2, '#62b4ff');
  });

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
    n: 5, id: 'kitchen', name: 'The Kitchen at Night', hint: 'jar lids bounce', next: 'The Attic', onward: 'level6.html',
    tune: { bpm: 120, root: 55, prog: [0, 3, -2, -5], minor: true, wave: 'square', bass: [0, 3, 6], a: [0, 1, -1, 2, -1, 0, 3, -1, 2, -1, 1, -1, 0, -1, 4, -1], b: [3, -1, 3, 2, -1, 1, -1, 2, 4, -1, 4, 3, -1, 2, -1, -1] },
    ambush: [
      { lo: 1250, waves: [[['teeth', 1650, 320], ['moth', 1500, 180]], [['timer', 1680, 320], ['beetle', 1300, 320], ['toaster', 1600, 320]]] },
      { lo: 4220, waves: [[['toaster', 4640, 320], ['teeth', 4270, 320]], [['moth', 4340, 170], ['moth', 4580, 170], ['timer', 4460, 320]], [['beetle', 4270, 320], ['beetle', 4650, 320], ['toaster', 4560, 262]]] },
    ],
    world: { w: 4500 + MORE, h: 360 }, floor: 320, start: [60, 320],
    gaps: GAPS, softFall: true,
    solids, movers, hazards, gates, bells, brittle, tips, friend: [4010, 168], crumbs: ['#d9a35c', '#a8703a', '#f0cf94'],
    forks: [{ from: [2900, 320], to: 4180, high: [3060, 20, 1000, 154], low: [3130, 210, 900, 120] }],
    springs: [[765, 320], [1800, 320], [2270, 320], [3000, 320, 565], [4460, 320], [3010 + MORE, 320]],
    gun: { kind: 'band', rate: 0.3, clip: 16, speed: 360 },
    physics: {},
    kinds: {
      toaster: toyKind('toaster', 'shell', { hp: 4 }),
      timer: toyKind('timer', 'walker', { hp: 3 }),
      teeth: toyKind('teeth', 'charger', { hp: 3 }),
      beetle: toyKind('beetle', 'charger', { hp: 3 }),
      moth: toyKind('moth', 'flyer', { bite: 12 }),
    },
    toys: along([['timer', 420, 320], ['teeth', 580, 320], ['moth', 870, 200], ['toaster', 1060, 320], ['timer', 1185, 214], ['beetle', 1350, 320],
      ['moth', 1520, 200], ['toaster', 1680, 320], ['teeth', 1980, 320], ['timer', 2220, 170], ['moth', 2380, 180], ['toaster', 2600, 320],
      ['beetle', 2660, 320], ['moth', 3090, 200], ['moth', 3470, 160]]).concat([['timer', 3200, 172], ['moth', 3420, 80], ['teeth', 3640, 150], ['moth', 3800, 70],
      ['timer', 3230, 320], ['toaster', 3470, 320], ['beetle', 3780, 320], ['timer', 3930, 320], ['teeth', 4760, 320], ['moth', 4900, 170], ['toaster', 5250, 320], ['beetle', 5550, 320], ['moth', 5740, 170]]),
    flags: along([[980, 320], [2460, 320], [3160, 320], [3700, 320]]).concat([[2890, 320], [4200, 320], [4740, 320], [5130, 320], [5490, 320]]).sort((a, b) => a[0] - b[0]),
    keys: along([[1185, 180], [1520, 250], [2215, 126], [2900, 176], [3495, 232], [3600, 286], [672, 152]]).concat([[3612, 116], [3612, 252], [4460, 200], [5560, 286]]),
    secrets: along([[765, 170], [2270, 90], [3010, 140]]), secretName: 'sugar stars', secretColour: '#8dffb0',
    boss: {
      mark: 'spoon', rage: { style: 'hops', say: 'THE BEATER RUNS WILD' },
      base: 'slam', trick: 'spin', enter: 'drop', summon: 'teeth', name: 'The Great Egg Beater', speed: 210, bite: 24, fall: 'unwind', cry: [300, 700, 0.5, 'square'], at: [4340 + MORE, 244], w: 56, h: 76, hp: 68, sting: 0.75, arena: 3820 + MORE, floor: 320,
      draw(g, k) {
        // poses: ready (aim), striking, dazed (stuck), beaten; drawn facing left, 56 by 76
        const c = g.ctx, t = k.t, ready = k.mode === 'aim', strike = k.mode === 'strike', dazed = k.mode === 'stuck', dead = k.mode === 'dead';
        const W = col => (k.flash ? '#fff' : col);
        const spin = dead ? 0.9 : dazed ? t * 1.2 : strike || k.air ? t * 26 : ready ? t * 14 : k.turn * 2;          // the crank runs faster as it weakens
        const stroke = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
        const loop = (x, y, rx, ry, a, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); c.stroke(); };
        // body: where the gear housing sits and leans in each pose
        const by = dead ? 4 : dazed ? -2 + Math.sin(t * 5) : ready ? -17 : strike ? -9 : -12 + Math.sin(t * 3);
        const lean = dead ? 0.35 : dazed ? 0.22 + Math.sin(t * 4) * 0.14 : ready ? 0.2 : strike ? -0.32 : 0;
        c.save();
        if (ready) c.translate(Math.sin(t * 40), 0);
        if (strike) { for (let i = 0; i < 4; i++) g.box(27 + (i * 7) % 9, -26 + i * 15, 18 - (i % 2) * 6, 2, 'rgba(230,240,255,0.7)'); }
        // the two beaters on their shafts
        for (const side of [-1, 1]) {
          let x = side * 13, y = 20, a = 0, ry = 18;
          if (ready) { x = side * 17; y = 19; a = -side * 0.3; }
          else if (strike) { x = side * 20 - 5; y = 18; a = -side * 0.55; ry = 20; }
          else if (dazed) { x = side * 18; y = 24; a = -side * (0.75 + Math.sin(t * 4 + side) * 0.08); ry = 14; }
          else if (dead) { x = side * 17; y = 17; a = side * 1.5; ry = 14; }
          const tx = x + Math.sin(a) * ry, ty = y - Math.cos(a) * ry, mx = side * 10, my = by + 14;
          stroke([[side * 6, by + 8], [mx, my], [tx, ty]], 6, '#14101e'); stroke([[side * 6, by + 8], [mx, my], [tx, ty]], 3, W('#8a93a8'));
          const rx1 = 3 + Math.abs(Math.cos(spin + side)) * 9, rx2 = 2 + Math.abs(Math.sin(spin + side)) * 8;
          loop(x, y, rx1, ry, a, 5, '#14101e'); loop(x, y, rx2, ry, a, 4, '#14101e');
          loop(x, y, rx2, ry, a, 2, W('#8a93a8')); loop(x, y, rx1, ry, a, 2.5, W('#c4ccda'));
          c.strokeStyle = W('#ffffff'); c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, Math.max(1, rx1 - 1), ry - 1, a, 2.8, 4.2); c.stroke();
          g.disc(x - Math.sin(a) * ry, y + Math.cos(a) * ry, 3, '#14101e');
          if (strike) loop(x, y, 14, ry + 2, a, 1, 'rgba(230,245,255,0.55)');
        }
        c.translate(0, by); c.rotate(lean);
        // the crank wheel on its side
        const q = dead ? 2.2 : dazed ? 2 + Math.sin(t * 2) * 0.2 : spin * (ready ? 1.2 : 0.4);
        g.disc(19, 2, 9, '#14101e'); g.disc(19, 2, 7, W('#c5912c')); g.disc(19, 2, 3, W('#7a5820'));
        stroke([[19, 2], [19 + Math.cos(q) * 12, 2 + Math.sin(q) * 12]], 5, '#14101e'); stroke([[19, 2], [19 + Math.cos(q) * 12, 2 + Math.sin(q) * 12]], 2.5, W('#c4ccda'));
        g.disc(19 + Math.cos(q) * 12, 2 + Math.sin(q) * 12, 3.5, '#14101e'); g.disc(19 + Math.cos(q) * 12, 2 + Math.sin(q) * 12, 2, W('#8a5a32'));
        // the gear housing: red enamel in three tones
        g.disc(0, 0, 21, '#14101e'); g.disc(0, 0, 19, W('#7c2c30')); g.disc(-2, -2, 16, W('#a8433a')); g.disc(-5, -6, 9, W('#c25a48'));
        c.strokeStyle = W('#e89a84'); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 15, 3.5, 4.6); c.stroke();
        for (let i = 0; i < 10; i++) { const u = i * 0.628 + (dead ? 0.4 : spin / 4); g.box(Math.cos(u) * 16.5 - 1.5, Math.sin(u) * 16.5 - 1.5, 3, 3, W('#ffd36e')); }
        // the face
        const ex = strike ? -3 : 0;
        for (const side of [-1, 1]) {
          const x = -5 + side * 7 + ex, y = -3;
          g.disc(x, y, 6, '#14101e');
          if (dead) { stroke([[x - 3, y - 3], [x + 3, y + 3]], 2, W('#f4ecd8')); stroke([[x + 3, y - 3], [x - 3, y + 3]], 2, W('#f4ecd8')); }
          else if (dazed) {                                    // spinning spirals
            g.disc(x, y, 5, '#f4ecd8'); c.strokeStyle = '#14101e'; c.lineWidth = 1.2; c.beginPath();
            for (let i = 0; i <= 26; i++) { const u = i / 26, v = u * 12 + t * 9 * side; const px = x + Math.cos(v) * u * 4.4, py = y + Math.sin(v) * u * 4.4; if (i) c.lineTo(px, py); else c.moveTo(px, py); }
            c.stroke();
          } else {
            g.disc(x, y, 4.5, W(k.lit ? '#fff1b8' : '#46202a'));
            if (k.lit) g.box(x - (ready ? 2 : 3), y - 1, 3, ready ? 3 : 4, '#14101e');
            if (ready || strike) { g.poly([[x - 7, y - 7 - side * 3], [x + 7, y - 7 + side * 3], [x + 7, y - 2 + side * 3], [x - 7, y - 2 - side * 3]], '#14101e'); }
          }
        }
        if (strike) { g.disc(-8, 9, 6, '#14101e'); g.disc(-8, 10, 4, W('#e0583c')); }
        else if (ready) { g.box(-13, 6, 14, 6, '#14101e'); for (let i = 0; i < 4; i++) g.box(-12 + i * 3.5, 7, 2, 4, W('#f4ecd8')); }
        else if (dazed || dead) stroke([[-13, 10], [-9, 8], [-5, 11], [-1, 9]], 2, '#14101e');
        else g.box(-10, 8, 9, 2, '#14101e');
        // the handle on top: upright, or flopped over when it has had enough
        c.save(); c.translate(0, -18); c.rotate(dazed ? 0.9 + Math.sin(t * 4) * 0.12 : dead ? 1.5 : strike ? -0.2 : 0);
        g.box(-4, -11, 8, 13, '#14101e'); g.box(-3, -11, 6, 12, W('#8a5a32')); g.box(-2, -11, 2, 12, W('#b4804c'));
        g.box(-12, -19, 24, 10, '#14101e'); g.box(-11, -18, 22, 8, W('#c48a50')); g.box(-9, -17, 18, 2, W('#e8b478')); g.box(-11, -12, 22, 2, W('#8a5a32'));
        c.restore();
        if (dazed || dead) {                                   // a spring has popped out, and it puffs
          const boing = Math.sin(t * 11) * 2;
          stroke([[9, -16], [16, -20], [11, -23], [19, -26 + boing], [14, -29 + boing]], 2, W('#c4ccda'));
          for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i / 3) % 1, r = 1.5 + Math.sin(u * Math.PI) * 4.5; g.disc(-18 - u * 8, -17 - u * 20, r, '#aeb8d0'); g.disc(-19 - u * 8, -18 - u * 20, r * 0.7, '#e8eef8'); }   // solid: the engine inks round the boss
        }
        if (ready) for (let i = 0; i < 6; i++) { const u = (t * 2.4 + i / 6) % 1, v = i * 1.05 + 3.3; stroke([[Math.cos(v) * (23 + u * 9), Math.sin(v) * (23 + u * 9)], [Math.cos(v) * (27 + u * 11), Math.sin(v) * (27 + u * 11)]], 1.5, '#ffe27a'); }
        c.restore();
      },
    },
    exit: 'up', openExit: 'flat', motes: 'rgba(200,235,255,0.25)',
    event(g, t, s) {                                        // the fridge opens by itself
      const x = g.View.w * 0.55, u = Math.max(0, Math.min(1, (t - 2) / 1.2));
      const Z = 0.62, c = g.ctx, left = Math.round(x - 30 * Z), y = Math.round(s.STAGE - 232 * Z), edge = x + 2 * Z;
      const open = fridge(g, Z), shut = fridgeDoor(g, Z);
      g.box(x - 4, s.STAGE - 2, 68, 3, 'rgba(4,6,16,0.45)');
      // inside it, once there is a gap to see by
      if (u > 0) {
        c.save(); c.beginPath(); c.rect(edge - 2, y, open.width, open.height); c.clip(); g.image(open, left, y); c.restore();
        g.box(edge + 2, y + 6, 60, s.STAGE - y - 12, `rgba(8,12,34,${0.5 * (1 - u)})`);
        g.poly([[x + 4, y + 10], [x - 90 * u, s.STAGE + 1], [x + 8, s.STAGE - 4]], `rgba(190,225,255,${0.2 * u})`);
        g.glow(x + 30, s.STAGE - 80, 90, `rgba(170,215,255,${0.22 * u})`);
      }
      // the door: the shut face narrows on its hinge, then its inside swings out this way
      if (u < 0.55) { const w = 1 - u / 0.55; c.drawImage(shut, 0, 0, shut.width, shut.height, Math.round(x - 30 * Z * w), y, Math.round(shut.width * w), shut.height); }
      else { const w = (u - 0.55) / 0.45; c.drawImage(open, 0, 0, Math.ceil(32 * Z), open.height, Math.round(edge - 32 * Z * w), y, Math.max(1, Math.round(32 * Z * w)), open.height); }
    },
    intro: ['The fridge hums. The clock says three.', 'The thread runs along the worktop.', 'Rubber bands from the drawer: three at a time.'],
    outro: ['The egg beater winds down, blade by blade.', 'The thread goes up, past the ceiling hatch...', '...into the attic, where it all began.'],
    backdrop(g) {
      const cam = g.cam(), t = g.time(), f = 320 - cam.y;
      const w = wall(g);
      g.every(384, 0.4, x => g.image(w, x, -cam.y * 0.4), 0);
      // the window and its moonlight, and jars up on brackets
      const win = night(g), shelf = jars(g), up = -cam.y * 0.45;
      g.every(760, 0.45, x => {
        g.image(win, x + 380, 80 + up);
        g.poly([[x + 410, 184 + up], [x + 510, 184 + up], [x + 440, 330], [x + 300, 330]], 'rgba(150,180,255,0.07)');
        g.lamp(x + 488, 120 + up, 72, '170,190,255', 0.16);
        g.image(shelf, x + 110, 118 + up);
        g.image(clock(g), x + 318, 66 + up);
        const tick = Math.floor(t) * Math.PI / 30 - Math.PI / 2 + (t % 1 < 0.08 ? 0.04 : 0), cx = x + 340, cy = 88 + up, c = g.ctx;
        c.strokeStyle = '#8a2e2a'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(tick) * 13, cy + Math.sin(tick) * 13); c.stroke(); g.disc(cx, cy, 2, '#8a2e2a');
        const mx = x + 470 + Math.sin(t * 1.7) * 26 + Math.sin(t * 6.1) * 4, my = 118 + up + Math.cos(t * 2.3) * 16, f = Math.sin(t * 28) > 0 ? 3 : 1;
        g.box(mx - f, my - 1, f, 2, '#c8c4d8'); g.box(mx + 1, my - 1, f, 2, '#c8c4d8'); g.box(mx, my - 1, 1, 3, '#3a3448');
      }, 560);
      // the fridge, left open: cool light across the floor
      if (!g.story()) {
        const fr = fridge(g);
        g.every(1100, 0.65, x => {
          const y = f - 232;
          g.image(fr, x + 640, y);
          g.poly([[x + 682, y + 20], [x + 560, f + 6], [x + 682, y + 220]], 'rgba(190,225,255,0.07)');
          g.lamp(x + 720, y + 130, 120, '150,200,255', 0.16);
        }, 800);
      }
      const rail = pans(g), pv = -cam.y * 0.8;
      g.every(620, 0.8, (x, i) => g.image(rail, x + 250, 150 + pv), 500);
      // along the floor: the range with its pan, the sink, drawers
      const ck = cooker(g), sk = sink(g), dr = drawers(g);
      g.every(980, 0.82, x => {
        g.image(dr, x, f - 80);
        g.image(ck, x + 130, f - 155);
        g.lamp(x + 205, f - 34, 70, '255,130,50', 0.34 + Math.sin(t * 3) * 0.03);
        steam(g, x + 209, f - 136, 7, 80, 10, 30, 0.6);
        steam(g, x + 278, f - 122, 4, 40, 4, 16, 0.55);
        g.image(sk, x + 440, f - 137);
        const u = (t * 1.1) % 1; g.box(x + 498, f - 98 + u * u * 30, 2, 4, '#9fd4f4');
      }, 640);
      g.box(0, f - 2, g.View.w, 2, 'rgba(4,6,16,0.45)');
    },
    haze: 'rgba(8,10,30,0.18)',
    decor(g) {                                             // gas rings under the flames, a dropped spoon, crumbs
      const cam = g.cam(), f = 320 - cam.y;
      const burner = ring(g);
      for (const h of hazards) { const x = h.x - cam.x; if (x > -40 && x < g.View.w + 40) g.image(burner, x - 20, h.y - cam.y - 9); }
      const spoon = g.bake('kit-spoon', 92, 14, p => { oval(p, 46, 12, 44, 2, 'rgba(4,6,16,0.4)'); line(p, [[18, 9], [86, 7]], 5, '#141828'); line(p, [[18, 9], [86, 7]], 3, '#626a84'); oval(p, 14, 8, 14, 6, '#141828'); oval(p, 14, 8, 12, 4.5, '#6c7490'); oval(p, 12, 7, 7, 2.5, '#8a92ac'); });
      for (let n = Math.max(0, Math.floor((cam.x - 340) / 540)); n * 540 + 250 - cam.x < g.View.w + 60; n++) {
        const x = n * 540 + 250 - cam.x;
        if (GAPS.some(([a, b]) => n * 540 + 340 > a && n * 540 + 250 < b)) continue;        // nothing lies on thin air
        if (n % 2) g.image(spoon, x, f - 12);
        else for (let i = 0; i < 14; i++) g.box(x + hash(n * 20 + i) * 50, f - 2 - hash(i + 3) * 3, 2, 2, i % 3 ? '#a8a08c' : '#c8c0a8');
      }
    },
    drawSolid(g, s, x, y) {
      if (s.kind === 'ground') { g.image(stone(g, s.w, s.h), x, y); return; }
      if (s.kind === 'gate') { g.image(rackArt(g, s.w, s.h), x - 8, y - 1); return; }
      if (s.kind === 'biscuit') { g.image(biscuitArt(g, s.w, s.h), x - 1, y - 1); return; }
      if (s.kind === 'jar') {                               // a lid rings and jumps when he comes down on it
        const u = sinceLanding(g, s), art = jar(g, s.w, s.h);
        g.image(art, x - 1, y - 1);
        if (u >= 0 && u < 0.35) for (const d of [-1, 1]) g.box(x + (d < 0 ? -4 - u * 24 : s.w + 2 + u * 24), y + 3, 3, 1, `rgba(255,228,154,${1 - u / 0.35})`);
        return;
      }
      give(g, s, plank(g, s.w, s.h), x - 1, y - 1);
    },
  });
})();
