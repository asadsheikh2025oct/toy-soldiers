'use strict';
/* Level 6 - The Attic. Dark, but for his own light and a few lanterns. The
 * dash and the bouncing lids come back, with toys from every room. The quick cork
 * gun breaks boards and keeps bells ringing. A fork: the rafters over rotten
 * boards, or the floor among the trunks (and a lost toy). Boss: the
 * Great Winder, who uses every trick the others had. */
(() => {
  // ---------------------------------------------------- still art, baked once
  const rnd = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  // a layer `wide` px long, baked in 512 px pieces; only the pieces on screen are copied
  function strip(g, key, wide, h, off, y, paint) {
    for (let i = Math.max(0, Math.floor(off / 512)); i * 512 < off + g.View.w && i * 512 < wide; i++)
      g.image(g.bake(`${key}:${i}`, 512, h, pen => { pen.ctx.translate(-i * 512, 0); paint(pen); }), i * 512 - off, y);
  }
  const oval = (pen, x, y, rx, ry, c) => { const d = pen.ctx; d.fillStyle = c; d.beginPath(); d.ellipse(x, y, rx, ry, 0, 0, 7); d.fill(); };
  const line = (pen, pts, c, w = 1) => { const d = pen.ctx; d.strokeStyle = c; d.lineWidth = w; d.beginPath(); pts.forEach(([x, y], i) => (i ? d.lineTo(x, y) : d.moveTo(x, y))); d.stroke(); };
  // everything past CUT was here first, and has moved along to make room for the middle
  const CUT = 3260, MORE = 3420, WIDE = 4960 + MORE, on = x => (x >= CUT ? x + MORE : x), along = list => list.map(([x, ...rest]) => [on(x), ...rest]);
  const WINDOWS = 620;                                        // a round window every so often along the gable

  // the far gable: boards, the slope of the roof, round windows and the moon
  function gable(pen, wide) {
    const { box, disc, poly, ctx: d } = pen;
    const gr = d.createLinearGradient(0, 0, 0, 270); gr.addColorStop(0, '#1e1a2e'); gr.addColorStop(0.6, '#3a2c3e'); gr.addColorStop(1, '#241c2a');
    d.fillStyle = gr; d.fillRect(0, 0, wide, 270);
    for (let x = 0, i = 0; x < wide; x += 26, i++) {
      box(x, 0, 2, 270, 'rgba(12,8,18,0.45)'); box(x + 2, 0, 1, 270, 'rgba(170,150,190,0.10)');
      for (let n = 0; n < 4; n++) box(x + 6 + rnd(i * 5 + n) * 14, rnd(i + n * 9) * 250, 1, 14 + rnd(n + i) * 28, 'rgba(12,8,18,0.35)');
      disc(x + 13, 36 + rnd(i) * 180, 1.5, 'rgba(12,8,18,0.6)');
    }
    for (let x = -100; x < wide; x += 310) {                          // rafters meeting at the ridge
      for (const dir of [1, -1]) {
        const x0 = x + (dir > 0 ? 0 : 310);
        poly([[x0, 118], [x0 + dir * 158, -8], [x0 + dir * 180, -8], [x0, 136]], '#2e222e');
        line(pen, [[x0, 119], [x0 + dir * 159, -8]], '#574458', 2); line(pen, [[x0, 136], [x0 + dir * 180, -8]], '#161020', 2);
      }
      box(x - 7, 96, 14, 174, '#2e222e'); box(x - 7, 96, 3, 174, '#4c3a4e'); box(x + 4, 96, 3, 174, '#1c1424');
    }
    for (let x = 300; x < wide; x += WINDOWS) {
      disc(x, 78, 42, '#1a121e'); disc(x, 78, 38, '#6b5238'); disc(x - 2, 76, 34, '#8a6c48'); disc(x, 78, 32, '#243a6a');
      disc(x, 70, 26, '#2e4a80'); disc(x + 11, 68, 11, '#f1e9c8'); disc(x + 8, 65, 3, '#d8ceac'); disc(x + 15, 72, 2, '#d8ceac');
      for (let i = 0; i < 9; i++) box(x - 24 + rnd(i + x) * 44, 56 + rnd(i * 3 + x) * 44, 1, 1, '#dfe8ff');
      box(x - 32, 76, 64, 4, '#6b5238'); box(x - 2, 46, 4, 64, '#6b5238'); box(x - 32, 76, 64, 1, '#a88a60'); box(x - 2, 46, 1, 64, '#a88a60');
    }
  }

  // the middle of the attic: tie beams, and things put away long ago, all dim and blue
  function stores(pen, wide) {
    const { box, disc, poly } = pen;
    for (let x = 60, i = 0; x < wide; x += 330, i++) {
      box(x, 0, 20, 320, '#342632'); box(x, 0, 4, 320, '#4e3a4a'); box(x + 15, 0, 5, 320, '#211824');
      for (let n = 0; n < 9; n++) box(x + 5 + rnd(i + n) * 9, n * 36 + rnd(n) * 20, 1, 18, '#211824');
      poly([[x + 20, 74], [x + 62, 44], [x + 70, 52], [x + 20, 92]], '#2c2030'); poly([[x, 74], [x - 42, 44], [x - 50, 52], [x, 92]], '#2c2030');
      box(x - 160, 36, 330, 13, '#342632'); box(x - 160, 36, 330, 3, '#4e3a4a'); box(x - 160, 46, 330, 3, '#211824');
      for (const u of [x + 4, x + 14]) disc(u, 43, 2, '#6a5a6e');
    }
    for (let i = 0; i * 190 < wide; i++) {
      const x = i * 190 + 110 + rnd(i) * 40, k = i % 5;
      if (k === 0) {                                             // suitcases, stacked askew
        let y = 320;
        for (let n = 0; n < 3; n++) { const w = 66 - n * 13, h = 26 - n * 4, u = x + n * 7 + rnd(i + n) * 6; y -= h; box(u, y, w, h, ['#3e3044', '#34405a', '#45323a'][n]); box(u, y, w, 3, '#5a4c66'); box(u + w - 7, y, 7, h, '#231c2e'); box(u + 10, y, 3, h, '#6a5c48'); box(u + w - 18, y, 3, h, '#6a5c48'); }
      } else if (k === 1) {                                      // a chair under a sheet
        poly([[x, 320], [x + 6, 268], [x + 2, 242], [x + 20, 232], [x + 30, 262], [x + 58, 266], [x + 70, 320]], '#55546e');
        poly([[x + 8, 268], [x + 4, 244], [x + 20, 235], [x + 16, 260]], '#6e6e8a'); for (const [u, v] of [[14, 272], [34, 268], [52, 280]]) poly([[x + u, v], [x + u + 7, 320], [x + u - 1, 320]], '#3c3b54');
      } else if (k === 2) {                                      // rolled rugs, stood on end
        for (let n = 0; n < 3; n++) { const u = x + n * 17, h = 82 - n * 15 + rnd(i + n) * 10; box(u, 320 - h, 14, h, ['#4a2e3e', '#2e3c52', '#4a3e30'][n]); box(u, 320 - h, 4, h, 'rgba(190,170,220,0.18)'); oval(pen, u + 7, 320 - h, 7, 3, '#6a5a72'); oval(pen, u + 7, 320 - h, 3, 1.5, '#241a30'); box(u, 320 - h * 0.6, 14, 3, '#7a6a50'); }
      } else if (k === 3) {                                      // a bird cage on its chain
        for (let y = 48; y < 150; y += 6) box(x + 1, y, 2, 4, '#6a6478');
        const d = pen.ctx; d.strokeStyle = '#7a7288'; d.lineWidth = 2;
        d.beginPath(); d.arc(x + 2, 178, 24, Math.PI, 0); d.stroke();
        for (let n = -24; n <= 24; n += 8) line(pen, [[x + 2 + n, 178 - Math.sqrt(576 - n * n) * (n ? 0.4 : 0)], [x + 2 + n, 210]], '#7a7288');
        box(x - 24, 208, 52, 6, '#4e465e'); box(x - 24, 208, 52, 2, '#8a829a'); box(x - 14, 190, 30, 2, '#6a6478'); disc(x + 2, 152, 3, '#8a829a');
      } else {                                                   // a long shelf of jars and hat boxes
        box(x - 10, 236, 112, 6, '#3e2e3a'); box(x - 10, 236, 112, 2, '#5c4656'); for (const u of [0, 86]) poly([[x + u, 242], [x + u + 8, 242], [x + u, 262]], '#2c2030');
        oval(pen, x + 16, 236, 18, 3, '#2a2238'); box(x - 2, 214, 36, 22, '#3a3658'); oval(pen, x + 16, 214, 19, 4, '#565078'); box(x - 2, 222, 36, 3, '#6a5c48');
        for (let n = 0; n < 4; n++) { const u = x + 42 + n * 14, h = 12 + rnd(i + n) * 14; box(u, 236 - h, 10, h, 'rgba(120,150,170,0.45)'); box(u + 1, 236 - h - 3, 8, 3, '#5a5064'); box(u + 2, 236 - h + 2, 2, h - 4, 'rgba(220,235,255,0.4)'); }
      }
    }
  }

  function cobweb(pen, x, y, r, dir) {
    const c = 'rgba(214,220,240,0.30)';
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 10; line(pen, [[x, y], [x + dir * Math.cos(a) * r, y + Math.sin(a) * r]], c); }
    for (const q of [0.3, 0.5, 0.72, 0.95]) { const pts = []; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 10; pts.push([x + dir * Math.cos(a) * r * q, y + Math.sin(a) * r * q]); if (i < 5) pts.push([x + dir * Math.cos(a + Math.PI / 20) * r * q * 0.86, y + Math.sin(a + Math.PI / 20) * r * q * 0.86]); } line(pen, pts, c); }
  }

  // ---- what stands on the floor behind the play: muted, rounded, no outline and no lit top edge
  function trunk(pen, x, v) {                                    // a sea trunk with a humped lid
    const { box, disc } = pen, body = ['#4c323a', '#32404e', '#463c32'][v % 3];
    box(x, 286, 84, 34, body); oval(pen, x + 42, 286, 42, 17, body); oval(pen, x + 34, 281, 26, 8, 'rgba(220,200,240,0.10)');
    box(x, 286, 84, 2, '#1e1622'); box(x + 72, 286, 12, 34, 'rgba(12,8,20,0.35)'); box(x, 314, 84, 6, 'rgba(12,8,20,0.35)');
    for (const u of [13, 66]) { box(x + u, 274, 5, 46, '#6e5a34'); box(x + u, 274, 1, 46, '#9a8450'); for (let y = 278; y < 318; y += 9) disc(x + u + 2.5, y, 1, '#b8a060'); }
    box(x + 37, 282, 10, 12, '#8a7034'); box(x + 41, 286, 2, 5, '#1e1622');
  }
  function sheet(pen, x, tall) {                                  // something tall under a dust sheet
    const { poly } = pen, y = 320 - tall;
    poly([[x, 320], [x + 8, y + 26], [x + 18, y + 6], [x + 36, y], [x + 54, y + 9], [x + 64, y + 30], [x + 74, 320], [x + 60, 314], [x + 48, 320], [x + 34, 313], [x + 20, 320], [x + 10, 315]], '#6e6d86');
    poly([[x + 8, y + 26], [x + 18, y + 6], [x + 36, y], [x + 30, y + 14], [x + 20, y + 30], [x + 12, 314], [x, 320]], '#8a8aa6');
    for (const [a, b] of [[30, 24], [46, 16], [58, 34]]) { poly([[x + a, y + b], [x + a + 10, 316], [x + a + 1, 313]], '#504f68'); line(pen, [[x + a - 1, y + b + 4], [x + a - 3, 310]], '#9a9ab4'); }
  }
  function dummy(pen, x) {                                        // the dressmaker's dummy
    const { box, disc, poly } = pen;
    for (const u of [-22, 0, 22]) line(pen, [[x, 292], [x + u, 319]], '#3e2a26', 5);
    box(x - 3, 250, 6, 46, '#5a3e30'); box(x - 3, 250, 2, 46, '#866048'); disc(x, 270, 5, '#866048');
    const form = [[x - 8, 152], [x + 8, 152], [x + 12, 164], [x + 30, 172], [x + 33, 188], [x + 22, 206], [x + 17, 222], [x + 25, 242], [x + 24, 254], [x - 24, 254], [x - 25, 242], [x - 17, 222], [x - 22, 206], [x - 33, 188], [x - 30, 172], [x - 12, 164]];
    poly(form, '#8c7268');
    poly([[x - 8, 152], [x - 12, 164], [x - 30, 172], [x - 33, 188], [x - 22, 206], [x - 17, 222], [x - 25, 242], [x - 24, 254], [x - 12, 254], [x - 8, 222], [x - 14, 196], [x - 10, 170], [x - 2, 152]], '#b09484');
    poly([[x + 8, 152], [x + 12, 164], [x + 30, 172], [x + 33, 188], [x + 22, 206], [x + 17, 222], [x + 25, 242], [x + 24, 254], [x + 12, 254], [x + 9, 222], [x + 18, 190], [x + 14, 174]], '#5e4a4c');
    line(pen, [[x, 154], [x, 252]], '#4e3a3c'); line(pen, [[x - 16, 222], [x + 16, 222]], '#4e3a3c');
    box(x - 7, 142, 14, 10, '#8c7268'); oval(pen, x, 142, 9, 4, '#6e5a34'); disc(x, 137, 4, '#8a7440'); oval(pen, x, 254, 24, 4, '#4e3a3c');
    line(pen, [[x - 10, 168], [x - 20, 214], [x - 6, 236], [x - 13, 262]], '#b89c58', 3);       // a tape measure
    for (let y = 176; y < 246; y += 13) disc(x + 3, y, 1.5, '#c8b070');
  }
  function mirror(pen, x) {                                       // a tall glass, half covered
    const { box, poly } = pen;
    oval(pen, x, 222, 36, 74, '#5a4434'); oval(pen, x, 222, 31, 69, '#8a6c46'); oval(pen, x, 222, 27, 65, '#2c3a5c'); oval(pen, x - 4, 214, 20, 52, '#394c74');
    poly([[x - 16, 186], [x - 4, 172], [x - 22, 246], [x - 26, 226]], 'rgba(220,232,255,0.30)');
    for (const u of [-34, 29]) box(x + u, 224, 6, 96, '#4a362c');
    box(x - 44, 314, 24, 6, '#4a362c'); box(x + 20, 314, 24, 6, '#4a362c');
    poly([[x - 2, 148], [x + 24, 156], [x + 42, 196], [x + 38, 268], [x + 28, 250], [x + 20, 272], [x + 14, 214], [x - 6, 160]], '#6e6d86'); poly([[x - 2, 148], [x + 24, 156], [x + 16, 190], [x - 6, 160]], '#8a8aa6');
  }
  function lair(pen, x) {                                         // where every thread ends: a great spool and its wheels
    const { box, disc, poly } = pen;
    const wheel = (cx, cy, r, c, hi) => {
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; poly([[cx + Math.cos(a - 0.1) * r, cy + Math.sin(a - 0.1) * r], [cx + Math.cos(a - 0.06) * (r + 9), cy + Math.sin(a - 0.06) * (r + 9)], [cx + Math.cos(a + 0.06) * (r + 9), cy + Math.sin(a + 0.06) * (r + 9)], [cx + Math.cos(a + 0.1) * r, cy + Math.sin(a + 0.1) * r]], c); }
      const d = pen.ctx; d.strokeStyle = c; d.lineWidth = 11; d.beginPath(); d.arc(cx, cy, r - 4, 0, 7); d.stroke();
      d.strokeStyle = hi; d.lineWidth = 2; d.beginPath(); d.arc(cx, cy, r, 3.4, 5.4); d.stroke();
      for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4; line(pen, [[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], c, 8); }
      disc(cx, cy, 13, c); disc(cx, cy, 5, '#1c1424');
    };
    wheel(x + 250, 168, 92, '#4e3e34', '#8a7458'); wheel(x + 120, 252, 46, '#403438', '#746068');
    for (let i = 0; i < 17; i++) line(pen, [[x + 250, 168], [x + rnd(i) * 500, rnd(i + 5) * 60]], 'rgba(215,222,240,0.20)');
    box(x + 352, 240, 70, 80, '#46363c'); for (let y = 248; y < 314; y += 4) box(x + 354, y, 66, 2, '#6e5c68'); box(x + 354, 244, 12, 72, 'rgba(230,220,250,0.15)');
    for (const y of [232, 312]) { oval(pen, x + 387, y + 4, 46, 8, '#3a2a28'); oval(pen, x + 387, y, 46, 8, '#62483a'); }
  }
  function props(pen) {
    for (const [x, v] of [[96, 0], [640, 1], [1190, 2], [2010, 0], [2660, 1], [3440 + MORE, 2], [4080 + MORE, 0], [3660, 1], [4440, 2], [5330, 0], [5790, 1]]) trunk(pen, x, v);
    for (const x of [96, 2010, 4080 + MORE, 5330]) { pen.box(x + 20, 253, 40, 17, '#3e3450'); oval(pen, x + 40, 270, 20, 3, '#2a2238'); oval(pen, x + 40, 253, 22, 5, '#5a4c70'); pen.box(x + 20, 259, 40, 3, '#7a6840'); }          // hat boxes
    for (const [x, h] of [[470, 108], [1620, 132], [2760, 96], [3230, 140], [3960 + MORE, 112], [3940, 120], [4900, 136], [5480, 104]]) sheet(pen, x, h);
    for (const x of [1450, 3050, 4520 + MORE, 4660, 6135]) dummy(pen, x);
    for (const x of [1010, 3560 + MORE, 5180]) mirror(pen, x);
    lair(pen, 4440 + MORE);
    for (let x = 30, i = 0; x < WIDE; x += 410, i++) { cobweb(pen, x, 0, 56 + rnd(i) * 40, 1); cobweb(pen, x + 230, 0, 40 + rnd(i + 3) * 34, -1); }
    for (let i = 0; i < 440; i++) { const x = rnd(i) * WIDE; pen.box(x, 316 + rnd(i + 2) * 3, 2 + rnd(i + 4) * 6, 2, i % 3 ? '#2e222c' : '#56485a'); }
  }
  function horse(pen) {                                           // the rocking horse, origin at (60, 108)
    const { box, poly, disc, ctx: d } = pen;
    d.translate(60, 108);
    d.strokeStyle = '#5a3c36'; d.lineWidth = 6; d.beginPath(); d.arc(0, -60, 58, 0.9, 2.25); d.stroke();
    d.strokeStyle = '#86604c'; d.lineWidth = 2; d.beginPath(); d.arc(0, -60, 55, 0.9, 2.25); d.stroke();
    for (const [a, b] of [[-20, -26], [-10, -12], [14, 12], [24, 28]]) line(pen, [[a, -40], [b, -6]], '#6e4e3a', 5);
    oval(pen, 0, -48, 30, 14, '#8a6448'); oval(pen, -4, -53, 22, 7, '#a8805c'); oval(pen, 2, -40, 24, 5, '#5e4234');
    poly([[12, -54], [24, -86], [36, -84], [28, -44]], '#8a6448'); poly([[20, -86], [44, -80], [46, -70], [28, -70]], '#8a6448'); poly([[24, -84], [28, -94], [32, -83]], '#8a6448');
    poly([[22, -90], [10, -58], [18, -56], [28, -82]], '#3e2a26'); poly([[-28, -52], [-42, -44], [-38, -28], [-32, -42], [-24, -44]], '#3e2a26');
    disc(34, -78, 2, '#1e1622'); box(-10, -62, 18, 8, '#6a3440'); box(-10, -62, 18, 2, '#96545e'); line(pen, [[-2, -55], [-2, -40]], '#3e2a26', 2);
  }

  // ---- what can be stood on: outlined, warm, three tones
  function solid(pen, kind, w, h) {                               // drawn with 2 px to spare all round
    const { box, disc } = pen, x = 2, y = 2;
    box(x - 1, y - 1, w + 2, h + 2, '#14101e');
    if (kind === 'crate') {
      box(x, y, w, h, '#8a5a32');
      for (let j = 6; j < h; j += 13) { box(x, y + j, w, 1, '#4e3019'); box(x, y + j + 1, w, 1, '#a8743f'); for (let i = 0; i < w / 16; i++) box(x + 6 + rnd(i + j + w) * (w - 20), y + j + 4 + (i % 3) * 2, 5 + rnd(i + j) * 8, 1, '#6c4424'); }
      for (let i = 0; i <= 40; i++) { const u = i / 40; box(x + 6 + u * (w - 18), y + h - 14 - u * (h - 22), 7, 5, '#a06c3c'); box(x + 6 + u * (w - 18), y + h - 9 - u * (h - 22), 7, 2, '#5f3c22'); }
      box(x, y, 7, h, '#9c683a'); box(x + w - 7, y, 7, h, '#6e4626'); box(x + 6, y, 1, h, '#4e3019'); box(x + w - 8, y, 1, h, '#4e3019');
      box(x, y, w, 6, '#c89a68'); box(x, y, w, 3, '#f4e6d4'); box(x, y + h - 6, w, 6, '#6e4626');
      for (const u of [3, w - 4]) for (const v of [4, h - 4]) { disc(x + u, y + v, 1.5, '#1e1622'); box(x + u - 1, y + v - 1, 1, 1, '#c9d2e3'); }
    } else {
      box(x, y, w, h, '#94684c'); box(x, y, w, 3, '#f4e6d4'); box(x, y + 3, w, 2, '#c49a78'); box(x, y + h - 4, w, 4, '#4e3428');
      for (let i = 0; i < w / 6; i++) box(x + 4 + rnd(i + w) * (w - 18), y + 4 + (i % 3) * 2, 5 + rnd(i) * 9, 1, i % 2 ? '#543829' : '#946a4a');
      for (const ex of [x, x + w - 6]) { box(ex, y, 6, h, '#5c5668'); box(ex, y, 6, 2, '#b8b2c8'); box(ex + 1, y + 2, 1, h - 3, '#827c92'); disc(ex + 3, y + h / 2 + 1, 1.5, '#1e1622'); }
      box(x + w * 0.62, y + 6, 4, 2, '#3e281c');
    }
  }
  // two planks nailed across the way, with the light coming between them
  const nailed = (g, w, h) => g.bake(`attic-nailed-${w}x${h}`, w + 16, h + 2, pen => {
    const { box, disc } = pen;
    box(6, 0, w + 4, h + 2, '#14101e'); for (const x of [7, 7 + w / 2]) { const ww = w / 2; box(x, 1, ww, h, '#8e6242'); box(x, 1, 2, h, '#c89a70'); box(x + ww - 2, 1, 2, h, '#4e3428'); for (let i = 0; i < h / 9; i++) box(x + 3 + rnd(i + x) * (ww - 6), 4 + i * 9, 1, 4 + rnd(i) * 6, '#5a3c2a'); }
    box(7, 1, w + 2, 3, '#f4e6d4');
    for (const [y, t] of [[16, -3], [h / 2 - 6, 3], [h - 30, -2]]) {
      pen.poly([[0, y + t], [w + 16, y - t], [w + 16, y + 13 - t], [0, y + 13 + t]], '#14101e'); pen.poly([[1, y + 1 + t], [w + 15, y + 1 - t], [w + 15, y + 12 - t], [1, y + 12 + t]], '#a8764c'); pen.poly([[1, y + 1 + t], [w + 15, y + 1 - t], [w + 15, y + 3 - t], [1, y + 3 + t]], '#e6bd90'); pen.poly([[1, y + 10 + t], [w + 15, y + 10 - t], [w + 15, y + 12 - t], [1, y + 12 + t]], '#5e3e2a');
      for (const u of [5, w + 11]) { disc(u, y + 7, 2, '#1e1622'); box(u - 1, y + 5, 1, 1, '#dfe6f4'); }
    }
  });
  // the hatch: an iron-bound shutter that runs up on its chain
  const hatchArt = (g, w, h) => g.bake(`attic-hatch-${w}x${h}`, w + 12, h + 2, pen => {
    const { box, disc } = pen;
    box(0, 0, w + 12, h + 2, '#14101e'); box(1, 1, w + 10, h, '#6e4a34'); box(1, 1, 3, h, '#a87a54'); box(w + 7, 1, 4, h, '#432c22'); box(w / 2 + 5, 1, 1, h, '#2c1c1a');
    for (let i = 0; i < h / 7; i++) box(4 + rnd(i) * (w - 2), 3 + i * 7, 1, 5, '#4c3226');
    for (let y = 8; y < h - 8; y += 44) { box(0, y, w + 12, 9, '#14101e'); box(1, y + 1, w + 10, 7, '#5c5668'); box(1, y + 1, w + 10, 2, '#b8b2c8'); for (const u of [5, w + 7]) disc(u, y + 5, 1.5, '#1e1622'); }
    box(1, h - 6, w + 10, 7, '#5c5668'); box(1, h - 6, w + 10, 2, '#b8b2c8');
  });
  // a board gone rotten: split, wormed, with moss of dust
  const rottenArt = (g, w, h) => g.bake(`attic-rotten-${w}x${h}`, w + 2, h + 5, pen => {
    const { box, poly } = pen;
    poly([[0, 0], [w + 2, 0], [w, h + 2], [w * 0.7, h], [w * 0.55, h + 4], [w * 0.3, h + 1], [3, h + 3]], '#14101e'); poly([[1, 1], [w + 1, 1], [w - 1, h], [w * 0.7, h - 1], [w * 0.55, h + 2], [w * 0.3, h - 1], [4, h + 1]], '#6f6a58');
    box(1, 1, w, 3, '#dcd6bc'); box(2, 4, w - 2, 1, '#9a947a'); for (let i = 0; i < 9; i++) box(5 + rnd(i + w) * (w - 12), 5 + rnd(i + 4) * 3, 2 + rnd(i) * 5, 1, '#47432f');
    poly([[w * 0.4, 1], [w * 0.46, h], [w * 0.5, 1]], '#14101e'); poly([[w * 0.78, 1], [w * 0.76, h - 3], [w * 0.82, 1]], '#14101e');
  });
  function boards(pen, w) {
    const { box, disc, ctx: d } = pen;
    box(0, 0, w, 80, '#452f28');
    for (let i = 0, x = 0; x < w; x += 46, i++) {
      box(x, 4, 46, 80, ['#4a322a', '#52382e', '#432c26'][i % 3]); box(x, 4, 2, 76, '#22151a'); box(x + 2, 4, 1, 76, '#6c4c3c');
      for (let n = 0; n < 5; n++) box(x + 6 + rnd(i * 7 + n) * 30, 9 + n * 9 + rnd(n + i) * 5, 6 + rnd(i + n) * 14, 1, n % 2 ? '#35221e' : '#6e4e3e');
      if (i % 3 === 1) { oval(pen, x + 24, 30, 6, 3, '#2e1d1a'); oval(pen, x + 24, 30, 3, 1.5, '#6e4e3e'); }
      for (const u of [8, 40]) { disc(x + u, 9, 1.5, '#8a93a8'); box(x + u - 1, 8, 1, 1, '#e0e6f4'); }
    }
    box(0, 0, w, 4, '#9c7454'); box(0, 0, w, 1, '#c49a74'); box(0, 4, w, 2, '#2a1a1c');
    for (let i = 0; i < w; i += 17) box(i + rnd(i) * 11, 1, 2 + rnd(i + 1) * 4, 1, '#c9b8b0');
    const gr = d.createLinearGradient(0, 12, 0, 56); gr.addColorStop(0, 'rgba(12,6,18,0)'); gr.addColorStop(1, 'rgba(12,6,18,0.75)'); d.fillStyle = gr; d.fillRect(0, 12, w, 68);
  }
  const ground = (g, w, x, y) => g.image(g.bake(`attic-boards-${w}`, w, 80, pen => boards(pen, w)), x, y);

  // where the lanterns hang: the same places their light comes from
  const LANTERNS = along([[320, 190], [2680, 190], [2340, 160], [3690, 145], [300, 250], [1300, 130], [2320, 150], [2960, 200], [3620, 180], [4100, 240], [4400, 200], [4800, 200]])
    .concat([[3480, 180], [3830, 116], [4310, 246], [4600, 112], [5060, 190], [5560, 150], [5850, 180], [6070, 200], [6390, 190]]);
  const sway = (t, lx) => Math.sin(t * 1.3 + lx) * 3;

  // ---- the scenes' own things, painted like the rooms ------------------------
  const lanternArt = g => g.bake('attic-lantern', 20, 24, pen => {
    const { box, poly } = pen;
    box(8, 0, 4, 3, '#c9a860'); poly([[3, 7], [7, 2], [13, 2], [17, 7]], '#14101e'); poly([[5, 6], [8, 3], [12, 3], [15, 6]], '#a8843c');
    box(3, 7, 14, 13, '#14101e'); box(5, 8, 10, 11, '#ffb648'); box(7, 9, 6, 9, '#ffd36e'); box(9, 11, 2, 5, '#fff6cc');
    box(9, 7, 2, 13, '#6e5428'); box(3, 19, 14, 3, '#14101e'); box(4, 19, 12, 2, '#a8843c'); box(7, 22, 6, 2, '#14101e');
  });
  // the house from the garden: tiled roof, chimneys, brick, ivy and a hedge
  const nightSky = g => g.bake('attic-night', 720, 270, pen => {
    const { box, disc, ctx: d } = pen, gr = d.createLinearGradient(0, 0, 0, 230);
    gr.addColorStop(0, '#0d1230'); gr.addColorStop(0.6, '#232c58'); gr.addColorStop(1, '#3a3a62'); d.fillStyle = gr; d.fillRect(0, 0, 720, 270);
    for (let i = 0; i < 130; i++) box(rnd(i) * 720, rnd(i + 200) * 150, i % 11 ? 1 : 2, i % 11 ? 1 : 2, i % 4 ? '#8c98cc' : '#e4e8ff');
    disc(560, 62, 30, 'rgba(232,228,204,0.10)'); disc(560, 62, 22, 'rgba(232,228,204,0.12)'); disc(560, 62, 15, '#e8e4cc'); disc(555, 58, 4, '#cfc9ae'); disc(565, 68, 3, '#cfc9ae');
    for (let x = -10, i = 0; x < 730; x += 26, i++) { const r = 18 + rnd(i) * 16; disc(x, 214 - rnd(i + 7) * 8, r, '#141a30'); disc(x - 4, 210 - rnd(i + 7) * 8, r * 0.6, '#182038'); }   // far trees
  });
  const houseArt = g => g.bake('attic-house', 320, 230, pen => {
    const { box, disc, poly } = pen;
    // chimneys first, then the roof over them
    for (const x of [72, 232]) { box(x, 14, 20, 44, '#14101e'); box(x + 2, 16, 16, 42, '#5a3440'); for (let y = 20; y < 56; y += 6) box(x + 2, y, 16, 1, '#38222e'); box(x - 3, 11, 26, 6, '#14101e'); box(x - 1, 12, 22, 3, '#7a5262'); }
    poly([[10, 82], [160, 8], [310, 82]], '#14101e'); poly([[18, 79], [160, 12], [302, 79]], '#4a2c3c');
    for (let y = 22, row = 0; y < 76; y += 8, row++) {
      const half = (y + 6 - 12) * 2.1;
      for (let x = 160 - half + (row % 2) * 5; x < 160 + half - 8; x += 11) { box(x, y, 10, 6, ['#5c3648', '#543042', '#643c4e'][(row + (x | 0)) % 3]); box(x, y + 6, 10, 1, '#2e1a28'); box(x, y, 10, 1, '#7a5064'); }
    }
    poly([[18, 79], [160, 12], [160, 15], [24, 79]], '#8c6074');
    disc(160, 52, 13, '#14101e'); disc(160, 52, 11, '#8a6c48'); disc(160, 52, 8, '#1c2a55'); box(152, 51, 16, 2, '#8a6c48'); box(159, 44, 2, 16, '#8a6c48');
    // walls of brick
    box(38, 78, 244, 144, '#14101e'); box(40, 80, 240, 140, '#43304a');
    for (let y = 84, row = 0; y < 218; y += 7, row++) { box(40, y + 6, 240, 1, '#2e2036'); for (let x = 40 + (row % 2) * 8; x < 276; x += 16) { box(x, y - 1, 1, 7, '#2e2036'); if (rnd(x + y * 3) > 0.72) box(x + 1, y, 14, 5, rnd(x * 7 + y) > 0.5 ? '#533c5a' : '#3a2842'); } }
    box(34, 77, 252, 6, '#14101e'); box(36, 78, 248, 3, '#8c7a86');
    box(40, 80, 6, 140, '#57405e'); box(272, 80, 8, 140, '#2c1e34'); box(40, 145, 240, 4, '#6a5670'); box(40, 149, 240, 2, '#261a2e');
    // ivy up one corner
    for (let i = 0; i < 90; i++) { const x = 40 + rnd(i) * (26 - (i % 7) * 2), y = 218 - rnd(i + 40) * 110 * (1 - (x - 40) / 40); disc(x, y, 2 + rnd(i + 3) * 2.5, i % 3 ? '#27463e' : '#356050'); }
    box(36, 218, 248, 6, '#14101e'); box(38, 219, 244, 3, '#5a5070');
  });
  const paneArt = (g, lit) => g.bake(`attic-pane-${lit}`, 64, 54, pen => {
    const { box, poly, ctx: d } = pen;
    box(4, 1, 56, 46, '#14101e'); box(6, 3, 52, 42, '#a8947c'); box(6, 3, 52, 2, '#d0bc9c');
    const gr = d.createLinearGradient(0, 6, 0, 42);
    if (lit) { gr.addColorStop(0, '#ffe9a0'); gr.addColorStop(1, '#e8a648'); } else { gr.addColorStop(0, '#2a3868'); gr.addColorStop(1, '#151c3c'); }
    d.fillStyle = gr; d.fillRect(9, 6, 46, 36);
    if (!lit) { poly([[9, 32], [31, 6], [39, 6], [9, 40]], 'rgba(180,200,255,0.14)'); }
    for (const [x, s] of [[9, 1], [55, -1]]) { poly([[x, 6], [x + s * 12, 6], [x + s * 5, 26], [x + s * 8, 42], [x, 42]], lit ? '#a8483c' : '#2c1e3a'); box(x + (s > 0 ? 0 : -7), 25, 7, 2, lit ? '#ffd36e' : '#4a3a58'); }
    box(31, 6, 2, 36, '#a8947c'); box(9, 22, 46, 2, '#a8947c');
    box(2, 45, 60, 5, '#14101e'); box(3, 46, 58, 3, '#8c7a86'); box(6, 50, 52, 3, 'rgba(8,4,14,0.4)');
  });
  const hedgeArt = g => g.bake('attic-hedge', 720, 60, pen => {
    const { box, disc } = pen;
    box(0, 28, 720, 32, '#16261e');
    for (let i = 0; i < 260; i++) { const x = rnd(i) * 720, y = 26 + rnd(i + 9) * 14; if (x > 328 && x < 392) continue; disc(x, y, 5 + rnd(i + 3) * 7, i % 3 ? '#1d3228' : '#25402e'); disc(x - 2, y - 2, 2, '#30503a'); }
    box(0, 46, 720, 14, '#111c18'); for (let y = 30; y < 60; y += 7) box(346 - (y - 30), y, 28 + (y - 30) * 2, 5, '#4a4258');   // the path to the door
  });
  // the toy box: painted wood, brass at the corners, a lid on a hinge
  const boxArt = g => g.bake('attic-toybox', 140, 52, pen => {
    const { box, disc, poly } = pen, x = 10, y = 4;
    box(x - 2, y - 2, 124, 44, '#14101e'); box(x, y, 120, 40, '#a8433a'); box(x, y, 120, 4, '#d8705c'); box(x, y + 34, 120, 6, '#6e2a26');
    for (let j = y + 12; j < y + 34; j += 11) { box(x, j, 120, 1, '#7a2e28'); box(x, j + 1, 120, 1, '#c2564a'); }
    for (let i = 0; i < 40; i++) box(x + 8 + rnd(i) * 96, y + 5 + rnd(i + 30) * 28, 4 + rnd(i + 2) * 9, 1, i % 2 ? '#8e342e' : '#bc5044');
    box(x + 38, y + 9, 44, 22, '#14101e'); box(x + 40, y + 11, 40, 18, '#e8d6ae'); box(x + 40, y + 11, 40, 2, '#fff1d0'); box(x + 40, y + 27, 40, 2, '#b8a47c');
    for (const u of [53, 67]) { disc(x + u - 2 + 2, y + 17, 4.5, '#3a5a8a'); disc(x + u, y + 17, 1.8, '#e8d6ae'); } box(x + 57, y + 15, 6, 12, '#3a5a8a'); box(x + 63, y + 23, 4, 2, '#3a5a8a');   // a key, painted on the label
    for (const u of [x, x + 110]) { box(u, y, 10, 40, '#8c6a2a'); box(u, y, 10, 2, '#e8c470'); box(u + 2, y + 2, 2, 36, '#c5a048'); for (const v of [y + 7, y + 32]) { disc(u + 6, v, 2, '#14101e'); disc(u + 5.5, v - 0.5, 1, '#e8c470'); } }
    for (const u of [x + 4, x + 104]) { box(u - 1, y + 41, 14, 6, '#14101e'); box(u, y + 41, 12, 4, '#5a3426'); }
  });
  const lidArt = g => g.bake('attic-toybox-lid', 128, 16, pen => {
    const { box, disc } = pen;
    box(0, 2, 128, 13, '#14101e'); box(2, 4, 124, 9, '#8a332c'); box(2, 4, 124, 3, '#d8705c'); box(2, 11, 124, 2, '#5e221e');
    for (const u of [2, 116]) { box(u, 4, 10, 9, '#8c6a2a'); box(u, 4, 10, 2, '#e8c470'); }
    box(58, 0, 12, 5, '#14101e'); box(60, 1, 8, 3, '#c5912c'); disc(64, 10, 2, '#e8c470');
  });
  const keyArt = g => g.bake('attic-bigkey', 34, 24, pen => {
    const { box } = pen;
    box(13, 9, 8, 14, '#14101e'); box(14, 9, 6, 13, '#c5912c'); box(14, 9, 2, 13, '#ffd36e');
    for (const u of [0, 19]) { box(u, 0, 15, 14, '#14101e'); box(u + 1, 1, 13, 12, '#ffd36e'); box(u + 1, 1, 13, 2, '#fff1b8'); box(u + 1, 11, 13, 2, '#c5912c'); box(u + 5, 4, 5, 5, '#14101e'); }
  });

  // ------------------------------------------------------- the Great Winder
  // legs gathered when idle, forelegs reared when ready, flung wide as it strikes, flat when dazed
  function winder(g, k) {
    const x = g.ctx, t = k.t, col = v => (k.flash ? '#fff' : v);
    const ready = k.mode === 'aim', strike = k.mode === 'strike', dead = k.mode === 'dead', dazed = k.mode === 'stuck' || dead, down = dazed || !!k.beaten;
    const rise = ready ? Math.min(1, Math.max(0, 1 - (k.m || 0) / 0.9) * 0.6 + 0.4) : 0;
    const walk = strike ? 2.6 : k.mode === 'back' ? 1 : 0.25;
    const by = down ? 5 : ready ? rise * 3 : strike ? -3 : Math.sin(t * 2.4) * 1.5;
    const mix = (a, b) => a + (b - a) * rise;
    const leg = (i, s) => {
      const a = down ? 0 : Math.sin(t * 9 * walk + i * 1.6 + (s > 0 ? 1.5 : 0)) * (strike ? 9 : 5);
      let knee = [32 + i * 5, -10 + i * 7 + a], foot = [40 + i * 5, 40];
      if (ready && i < 2) { knee = [mix(knee[0], 28 + i * 12), mix(knee[1], -36 + i * 10)]; foot = [mix(foot[0], 46 + i * 8), mix(foot[1], -26 + i * 18)]; }
      else if (ready) { knee = [knee[0] + rise * 5, knee[1] + rise * 6]; }
      else if (strike) { knee = [36 + i * 7, -16 + i * 8 + a]; foot = [48 + i * 7, 40 - Math.max(0, a)]; }
      else if (dead) { knee = [36 + i * 3, 14 + i * 4]; foot = [22 + i * 5, 39]; }
      else if (down) { knee = [34 + i * 6, 24 + i * 3 - (i % 2) * 14]; foot = [52 + i * 5, 39]; }
      const pts = [[s * 14, 6 + by + i * 3], [s * knee[0], knee[1]], [s * foot[0], foot[1]]];
      const path = (c, w) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([px, py], n) => (n ? x.lineTo(px, py) : x.moveTo(px, py))); x.stroke(); };
      path('#14101e', 7); path(col('#8a7fa8'), 4); path(col('#c4bcdc'), 1);
      g.disc(pts[1][0], pts[1][1], 3.5, '#14101e'); g.disc(pts[1][0], pts[1][1], 2, col('#ffd36e'));
      g.disc(pts[2][0], pts[2][1] - 1, 2.5, '#14101e');
    };
    if (strike) for (let i = 0; i < 5; i++) g.box(42 + (t * 140 + i * 23) % 30, -26 + i * 13, 18, 1, 'rgba(225,215,255,0.55)');
    x.save();
    if (dead) {                        // the engine tips and lowers a beaten boss: keep this one resting on the floor
      const fallen = Math.min(1, Math.max(0, (2.5 - k.m) / 1.7));
      x.rotate(-fallen * 0.5); x.translate(0, -fallen * 14);
    }
    for (let i = 3; i >= 0; i--) for (const s of [-1, 1]) leg(i, s);
    x.save(); x.translate(0, by);
    if (down && !k.beaten) x.rotate(Math.sin(t * 5) * 0.07);
    // the body: a brass-bound shell in three tones
    g.disc(0, 4, 31, '#14101e'); g.disc(0, 4, 29, col('#2c2640')); g.disc(-2, 2, 26, col('#3b3450')); g.disc(-7, -5, 15, col('#4e4468'));
    x.strokeStyle = col('#8a6a2a'); x.lineWidth = 5; x.beginPath(); x.arc(0, 4, 24, 0, 7); x.stroke();
    x.strokeStyle = col('#c5912c'); x.lineWidth = 2; x.beginPath(); x.arc(0, 4, 24, 2.6, 5.4); x.stroke();
    for (let i = 0; i < 10; i++) { const q = (down ? 0 : t * (ready ? 4 + rise * 5 : strike ? 9 : 0) + (ready || strike ? 0 : (k.turn || 0) * 0.7)) + i * 0.628; g.box(Math.cos(q) * 24 - 2, 2 + Math.sin(q) * 24, 4, 4, '#ffd36e'); g.box(Math.cos(q) * 24 - 1, 3 + Math.sin(q) * 24, 2, 2, '#8a6a2a'); }
    g.disc(0, 4, 19, col('#453b60')); g.disc(-3, 0, 12, col('#574d72'));
    // jaws: parted when ready, gaping in the strike, slack when dazed
    const gape = strike ? 8 : ready ? 3 + rise * 6 : down ? 4 : 1;
    g.poly([[-12, 17], [12, 17], [8, 19 + gape], [-8, 19 + gape]], '#14101e');
    for (const s of [-1, 1]) {
      g.poly([[s * 13, 15], [s * (8 + gape), 24 + gape * 0.5], [s * 2, 29 + (down ? 3 : 0)], [s * 6, 20]], '#14101e');
      g.poly([[s * 11, 17], [s * (8 + gape * 0.8), 23 + gape * 0.5], [s * 4, 27 + (down ? 3 : 0)], [s * 8, 20]], col('#eee6d0'));
    }
    for (const [ex, ey, r] of [[-10, -4, 6], [10, -4, 6], [-20, 6, 3], [20, 6, 3], [0, 9, 3]]) {
      g.disc(ex, ey, r + 1.5, '#14101e'); g.disc(ex, ey, r, down ? '#d8d0e8' : k.lit ? '#ff3348' : '#46202a');
      if (down) { x.strokeStyle = '#14101e'; x.lineWidth = 1; x.beginPath(); if (r > 3 && !dead) for (let i = 0; i < 18; i++) { const a = i * 0.8 + t * 7 * Math.sign(ex), q = i * 0.3; x.lineTo(ex + Math.cos(a) * q, ey + Math.sin(a) * q); } else { x.moveTo(ex - 2, ey - 2); x.lineTo(ex + 2, ey + 2); x.moveTo(ex + 2, ey - 2); x.lineTo(ex - 2, ey + 2); } x.stroke(); }
      else if (k.lit) g.box(ex - r * 0.5, ey - r * 0.5, 2, 2, '#ffd0d8');
    }
    if (ready || strike) for (const s of [-1, 1]) g.poly([[s * 19, -13], [s * 3, -8], [s * 3, -5], [s * 19, -9]], '#14101e');
    // the key on its back: races, stops, or is gone
    if (k.key !== false) {
      const turn = down ? 0.9 : Math.abs(Math.cos(ready || strike ? t * (ready ? 8 + rise * 14 : 20) : (k.turn || 0) * 1.4));
      x.save(); x.translate(0, -24); if (down) x.rotate(0.6);
      g.box(-4, -13, 8, 14, '#14101e'); g.box(-3, -13, 6, 14, '#c5912c'); g.box(-3, -13, 2, 14, '#ffd36e');
      for (const s of [-1, 1]) { const w = 4 + turn * 13; g.box(s < 0 ? -w - 2 : 1, -24, w + 1, 14, '#14101e'); g.box(s < 0 ? -w - 1 : 1, -23, w, 12, '#ffd36e'); g.box(s < 0 ? -w - 1 : 1, -13, w, 2, '#c5912c'); if (w > 8) g.box(s < 0 ? -w + 2 : w - 6, -20, 5, 5, '#14101e'); }
      x.restore();
    }
    if (down) {                                                    // a spring has come loose
      x.strokeStyle = '#c9d2e3'; x.lineWidth = 1.5; x.beginPath(); for (let i = 0; i < 22; i++) { const u = i / 21, q = i * 1.9; x.lineTo(16 + u * 20 + Math.cos(q) * 4, -16 - u * 18 + Math.sin(q) * 4 + Math.sin(t * 6) * u * 3); } x.stroke();
    }
    x.restore();
    x.restore();
  }

  const solids = [[560, 270, 70, 50, 'crate'], [700, 220, 70, 100, 'crate'], [1000, 262, 80, 12, 'beam'], [1130, 218, 80, 12, 'beam'],
    [1260, 174, 110, 12, 'beam'], [1760, 280, 60, 40, 'crate'], [2180, 272, 60, 12, 'beam'], [2296, 240, 60, 12, 'beam'], [2420, 272, 60, 12, 'beam'],
    [2900, 262, 80, 58, 'crate'], [3040, 206, 80, 114, 'crate'], [3556, 274, 90, 12, 'beam'], [3696, 240, 90, 12, 'beam'],
    [4420, 270, 80, 12, 'beam'], [4740, 270, 80, 12, 'beam'], [4575, 224, 90, 12, 'beam']];
  const hazards = [{ type: 'spike', x: 880, y: 320 }, { type: 'spike', x: 1560, y: 320 }, { type: 'jet', x: 1900, y: 320 }, { type: 'jet', x: 2000, y: 320, t: 1.5 },
    { type: 'roll', x: 2700, y: 320, range: 90, speed: 2 }, { type: 'drop', x: 3300, y: 60, to: 320 }, { type: 'drop', x: 3420, y: 60, to: 320, period: 2.6 }, { type: 'spike', x: 3900, y: 320 }];

  // up in the rafters, and trunks that swing on their ropes
  solids.push([2560, 272, 60, 12, 'beam'], [2650, 228, 66, 12, 'beam'], [2860, 196, 70, 12, 'beam'], [200, 272, 60, 12, 'beam'], [290, 228, 90, 12, 'beam']);
  const movers = [[2766, 210, 56, 12, 'beam', 34, 0, 4], [2310, 196, 52, 12, 'beam', 70, 0, 5.4], [3660, 180, 52, 12, 'beam', 90, 0, 6]];

  for (const list of [solids, movers]) { const moved = along(list); list.length = 0; list.push(...moved); }
  for (const h of hazards) h.x = on(h.x);
  // boards nailed over the way: the quick gun is for this
  solids.push([3420, 180, 22, 140, 'loose']);
  // the fork. High: along the rafters, over boards gone rotten
  solids.push([3560, 268, 72, 52, 'crate'], [3660, 216, 62, 12, 'beam'], [3750, 166, 200, 12, 'beam'], [4150, 150, 160, 12, 'beam'], [4520, 160, 170, 12, 'beam'], [4730, 232, 62, 12, 'beam']);
  const brittle = [[3984, 158, 50, 10, 'rotten'], [4068, 142, 50, 10, 'rotten'], [4344, 158, 50, 10, 'rotten'], [4430, 142, 50, 10, 'rotten']];
  // Low: the floor, with pins and rolling things, and a hole to cross
  hazards.push({ type: 'spike', x: 3760, y: 320 }, { type: 'roll', x: 3950, y: 320, range: 80, speed: 1.8 }, { type: 'drop', x: 4300, y: 190, to: 320, period: 2.4 }, { type: 'jet', x: 4570, y: 320, t: 1 });
  solids.push([4122, 284, 60, 12, 'beam']);
  // where they meet: the second ambush
  solids.push([4920, 266, 76, 12, 'beam'], [5130, 266, 76, 12, 'beam']);
  // two bells that soon fall quiet, and something rolling about underneath
  const bells = [[5610, 190, 'hatch', 1.3], [5680, 262, 'hatch', 1.3]], gates = [[5752, 90, 14, 230, 'hatch']];
  hazards.push({ type: 'roll', x: 5520, y: 320, range: 90, speed: 1.6 });
  solids.push([5390, 266, 70, 12, 'beam']);
  // the hole in the boards, too wide to jump, and then what is left of the floor
  brittle.push([6236, 304, 52, 10, 'rotten'], [6326, 280, 52, 10, 'rotten'], [6416, 262, 52, 10, 'rotten'], [6502, 288, 52, 10, 'rotten']);
  const tips = [[3270, 140, 320, 'BOARDED UP  -  HOLD FIRE'], [5400, 330, 320, 'THE BELLS SOON FALL QUIET  -  KEEP FIRING', 'hatch'], [5780, 100, 320, 'JUMP AND DASH']];

  // any ledge or crate no lantern reaches gets moonlight through a crack in the roof
  const MOONLIT = [...solids, ...movers, ...brittle].filter(([x, y, w]) => !LANTERNS.some(([lx, ly]) => Math.hypot(lx - x - w / 2, ly - y) < 75)).map(([x, y, w]) => [x + w / 2, y, w]);
  const shaftArt = g => g.bake('attic-shaft', 64, 320, pen => {
    const d = pen.ctx, gr = d.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, 'rgba(170,196,255,0.05)'); gr.addColorStop(1, 'rgba(170,196,255,0.85)');
    d.fillStyle = gr;
    for (const [a, w, o] of [[0, 1, 0.45], [8, 0.6, 0.35], [18, 0.4, 0.3]]) { d.globalAlpha = o; d.beginPath(); d.moveTo(28 + a * 0.2, 0); d.lineTo(38 - a * 0.2, 0); d.lineTo(64 - a, 320); d.lineTo(a, 320); d.closePath(); d.fill(); }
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
    n: 6, id: 'attic', name: 'The Attic', hint: 'dash, and watch the dark', next: '', onward: 'index.html',
    tune: { bpm: 96, root: 48, prog: [0, 1, -4, -5], minor: true, wave: 'triangle', bass: [0], box: [0, 7, 12, 15, 19, 15, 12, 7], a: [0, -1, -1, -1, 1, -1, -1, -1, 2, -1, 1, -1, 0, -1, -1, -1], b: [3, -1, -1, 2, -1, -1, 1, -1, 4, -1, -1, 3, 2, -1, -1, -1] },
    ambush: [
      { lo: 1290, waves: [[['teeth', 1700, 320], ['owl', 1500, 180]], [['frog', 1340, 320], ['diver', 1700, 320], ['moth', 1500, 170]]] },
      { lo: 4820, waves: [[['beetle', 5240, 320], ['duck', 4870, 320]], [['cannon', 5250, 320], ['frog', 4870, 320], ['owl', 5060, 170]], [['toaster', 5230, 320], ['teeth', 4870, 320], ['moth', 5060, 160]]] },
    ],
    world: { w: WIDE, h: 360 }, floor: 320, start: [60, 320],
    gaps: [[2160, 2500], [4080, 4220], [5880, 6045], [6190, 6590], [3540 + MORE, 3820 + MORE]], softFall: true,
    solids, movers, hazards, gates, bells, brittle, tips, friend: [4400, 320], crumbs: ['#dcd6bc', '#6f6a58', '#9a947a'],
    forks: [{ from: [3480, 320], to: 4780, high: [3780, 20, 900, 150], low: [3760, 210, 880, 110] }],
    springs: [[1420, 320], [3150, 320]],
    gun: { kind: 'cork', rate: 0.14, clip: 30, speed: 370 },
    physics: { extra: 'dash' },
    dark: 0.78, motes: 'rgba(240,220,190,0.3)',
    // the set piece: carry the lantern through the thick of them
    lantern: { x: 3850 + MORE, y: 320, to: 4230 + MORE },
    threadEnds: true,
    // (only the darkness reads these: where it is thinned. The moonlit ones are set low, so the light is soft)
    lamps: [...LANTERNS, ...MOONLIT.map(([x, y]) => [x, y + 44])],
    kinds: {
      duck: toyKind('duck', 'charger', { hp: 2 }), beetle: toyKind('beetle', 'charger', { hp: 3 }), teeth: toyKind('teeth', 'charger', { hp: 3 }), cannon: toyKind('cannon', 'walker', { hp: 4, still: true, arc: true }),
      diver: toyKind('diver', 'walker', { hp: 3 }), frog: toyKind('frog', 'hopper', { hp: 3 }), toaster: toyKind('toaster', 'shell', { hp: 4 }),
      clam: toyKind('clam', 'shell', { hp: 3 }), owl: toyKind('owl', 'flyer', { hp: 2 }), moth: toyKind('moth', 'flyer', { bite: 12 }),
    },
    toys: along([['teeth', 420, 320], ['moth', 640, 190], ['diver', 735, 220], ['frog', 960, 320], ['owl', 1180, 140], ['cannon', 1340, 174], ['teeth', 1650, 320],
      ['toaster', 1830, 320], ['moth', 2060, 210], ['owl', 2320, 140], ['clam', 2580, 320], ['frog', 2800, 320], ['cannon', 3090, 206], ['owl', 3250, 200],
      ['teeth', 3470, 320], ['moth', 3660, 150], ['teeth', 3930, 320], ['toaster', 3990, 320], ['cannon', 4060, 320], ['diver', 4120, 320], ['frog', 4180, 320], ['owl', 4020, 180]]).concat([
      ['diver', 3880, 166], ['moth', 4080, 70], ['cannon', 4270, 150], ['owl', 4440, 80], ['beetle', 3850, 320], ['toaster', 4040, 320], ['duck', 4290, 320], ['clam', 4480, 320], ['frog', 4640, 320],
      ['beetle', 5440, 320], ['diver', 5830, 320], ['duck', 6150, 320], ['moth', 6350, 190], ['owl', 6480, 170]]),
    flags: along([[1370, 320], [2540, 320], [3200, 320], [4200, 320]]).concat([[3510, 320], [4800, 320], [5350, 320], [5800, 320], [6080, 320], [6630, 320]]).sort((a, b) => a[0] - b[0]),
    keys: along([[735, 182], [1310, 138], [2000, 250], [2325, 200], [3080, 168], [3740, 204], [4150, 286], [2894, 164], [335, 194]]).concat([[4230, 116], [4152, 250], [5168, 232], [6442, 228]]),
    secrets: along([[1420, 170], [2325, 160], [3745, 170]]), secretName: 'old brass keys', secretColour: '#ffd36e',
    boss: {
      base: 'winder', enter: 'thread', summon: 'teeth', name: 'The Great Winder', speed: 200, bite: 22, cry: [60, 420, 0.8, 'sawtooth'], at: [4790 + MORE, 240], w: 88, h: 80, hp: 66, sting: 0.8, arena: 4300 + MORE, floor: 320,
      draw: winder,
    },
    exit: 'door', openExit: 'flat', finaleLength: 20,
    event(g, t, s) {                                        // the lantern gutters, and catches again
      const out = t > 2.2 && t < 3.6 ? 0.85 : t >= 3.6 && t < 4.2 && Math.floor(t * 14) % 2 ? 0.6 : 0.25;
      g.box(0, 0, g.View.w, s.STAGE + 40, `rgba(4,3,10,${out})`);
      const x = s.x + 46;
      g.image(lanternArt(g), x - 5, s.STAGE - 24);
      if (out >= 0.5) g.box(x, s.STAGE - 16, 10, 11, 'rgba(16,10,24,0.86)');
      else g.glow(x + 5, s.STAGE - 11, 34, 'rgba(255,190,100,0.35)');
    },
    finale(g, t, s) {
      const L_kinds = s.kinds;
      const W = g.View.w, F = 204, box = g.box, ramp = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
      const floor = () => ground(g, 600, 0, F);
      // the same boards and rafters behind him, warmed as the night goes on
      const wall = tint => { g.image(g.bake('attic-finale', 900, 270, pen => gable(pen, 900)), -170, 0); if (tint) box(0, 0, W, F, tint); };
      if (t < 5) {                                          // its key comes away
        wall(); floor();
        g.ctx.save(); g.ctx.translate(W * 0.68, F - 40); s.boss({ t: 0, key: t < 1.2, beaten: true }); g.ctx.restore();
        const u = ramp(1.2, 2.2), x = W * 0.68 - u * 80, y = F - 90 + u * u * 80;
        if (t >= 1.2) g.image(keyArt(g), x - 17, y - 8);
        s.soldier(t < 2.4 ? 'aim' : 'idle1', W * 0.2);
      } else if (t < 10) {                                  // the house, window by window
        g.image(nightSky(g), (W - 720) / 2, 0);
        const x = W / 2 - 120;
        g.image(houseArt(g), W / 2 - 160, 0);
        for (let i = 0; i < 6; i++) {
          const wx = x + 16 + (i % 3) * 78, wy = 92 + Math.floor(i / 3) * 62, lit = t < 5.8 + i * 0.6;
          g.image(paneArt(g, lit), wx - 6, wy - 3);
          if (lit) g.glow(wx + 26, wy + 20, 46, 'rgba(255,200,110,0.16)');
          if (lit && Math.floor(t * 4 + i) % 3) { box(wx + 16, wy + 16, 4, 3, '#ff3348'); box(wx + 30, wy + 16, 4, 3, '#ff3348'); }
        }
        g.image(hedgeArt(g), (W - 720) / 2, 190);
      } else if (t < 15) {                                  // home to the box
        wall('rgba(110,62,66,0.38)'); floor();
        const bx = W * 0.56, shut = ramp(13.9, 14.6);
        box(bx - 2, F - 48, 124, 8, '#3d1a18'); box(bx + 2, F - 46, 116, 8, '#14101e');      // the open mouth of it
        // they walk up, hop, and drop inside; each rocks a step for every few pixels it covers
        ['teeth', 'frog', 'owl', 'diver', 'moth', 'duck', 'beetle'].forEach((type, i) => {
          if (!L_kinds[type]) return;
          const a = 10 + i * 0.4, walk = ramp(a, a + 1.6), hop = ramp(a + 1.6, a + 2.2);
          if (hop >= 1) return;
          const gone = walk * (bx - 6), step = Math.sin(gone / 7);
          const x = -30 + gone + hop * (30 + i * 11), y = F - Math.sin(hop * Math.PI * 0.75) * 74 - (walk < 1 ? Math.abs(step) * 3 : 0);
          s.toy(type, x, y, 1, walk < 1 ? step * 0.09 : hop * 0.8);
        });
        g.image(boxArt(g), bx - 10, F - 44);
        g.ctx.save(); g.ctx.translate(bx + 120, F - 40); g.ctx.rotate((1 - shut) * 1.9); g.image(lidArt(g), -124, -11); g.ctx.restore();
        const come = ramp(10, 12.4) * W * 0.18;             // one run frame for every few pixels, so no sliding
        s.soldier(t < 12.4 ? 'run' + (1 + Math.floor(come / 3) % 16) : t < 13.4 ? 'idle1' : 'cheer' + (1 + Math.floor(t * 6) % 5), W * 0.12 + come);
      } else {                                              // morning; his own key runs down
        const dawn = ramp(15, 19);
        wall(`rgba(${Math.round(70 + 110 * dawn)},${Math.round(45 + 60 * dawn)},72,0.42)`);
        const wx = 130, wy = 78, c = g.ctx;                  // where the gable's window falls
        c.save(); c.beginPath(); c.arc(wx, wy, 32, 0, 7); c.clip();
        const gr = c.createLinearGradient(0, wy - 32, 0, wy + 32), mix = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * dawn)).join(',')})`;
        gr.addColorStop(0, mix([36, 58, 106], [130, 178, 224])); gr.addColorStop(1, mix([50, 62, 108], [255, 190, 140]));
        c.fillStyle = gr; c.fillRect(wx - 32, wy - 32, 64, 64);
        g.disc(wx + 12, wy + 28 - 42 * dawn, 17, `rgba(255,224,150,${0.35 * dawn})`); g.disc(wx + 12, wy + 28 - 42 * dawn, 10, mix([232, 150, 110], [255, 244, 190]));
        g.poly([[wx - 32, wy + 32], [wx - 32, wy + 18], [wx - 20, wy + 8], [wx - 8, wy + 18], [wx - 8, wy + 32]], '#3a2a40'); g.poly([[wx - 8, wy + 32], [wx + 6, wy + 20], [wx + 20, wy + 24], [wx + 32, wy + 16], [wx + 32, wy + 32]], '#46324a');
        c.restore();
        box(wx - 32, wy - 2, 64, 4, '#6b5238'); box(wx - 2, wy - 32, 4, 64, '#6b5238'); box(wx - 32, wy - 2, 64, 1, '#c8a878'); box(wx - 2, wy - 32, 1, 64, '#c8a878');
        g.glow(wx, wy, 90, `rgba(255,214,150,${0.3 * dawn})`);
        g.poly([[wx - 18, wy + 24], [wx + 26, wy + 20], [W * 0.56, F], [W * 0.18, F]], `rgba(255,214,140,${0.24 * dawn})`); floor();
        for (let i = 0; i < 14; i++) { const u = (t * 0.06 + i / 14) % 1; box(wx - 10 + u * 70 + Math.sin(t + i * 2) * 8 + (i * 13) % 40, wy + 30 + u * 90, 1, 1, `rgba(255,236,190,${0.8 * dawn})`); }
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
      const cam = g.cam(), t = g.time();
      strip(g, 'attic-gable', 2200, 270, cam.x * 0.2, 0, pen => gable(pen, 2200));
      strip(g, 'attic-stores', 4200, 360, cam.x * 0.45, -cam.y, pen => stores(pen, 4200));
      if (!g.story()) for (const [x, y] of LANTERNS) g.lamp(x - cam.x + sway(t, x), y - cam.y, 80, '255,170,80', 0.45);
    },
    front(g) {
      const cam = g.cam(), t = g.time(), c = g.ctx, W = g.View.w;
      // moonlight falling from each round window, with dust turning in it
      const beam = g.bake('attic-beam', 220, 250, pen => {
        const d = pen.ctx, gr = d.createLinearGradient(0, 0, 0, 250); gr.addColorStop(0, 'rgba(160,190,255,0.85)'); gr.addColorStop(1, 'rgba(160,190,255,0.10)');
        for (const [a, w] of [[0, 1], [10, 0.6], [22, 0.4]]) { d.globalAlpha = 0.45 * (2 - w); d.fillStyle = gr; d.beginPath(); d.moveTo(a, 0); d.lineTo(58 - a, 0); d.lineTo(220 - a * 2.4, 250); d.lineTo(96 + a * 2, 250); d.closePath(); d.fill(); }
      });
      for (let wx = 300; wx < 2200; wx += WINDOWS) {
        const x = wx - cam.x * 0.2 - 28;
        if (x < -220 || x > W) continue;
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.34; g.image(beam, x, 80); c.restore();
        for (let i = 0; i < 16; i++) { const u = (t * (0.025 + (i % 4) * 0.008) + i / 16) % 1; g.box(x + 16 + u * 130 + Math.sin(t * 0.8 + i * 2) * 8 + (i * 17) % 40, 84 + u * 230, 1 + (i % 3 === 0), 1 + (i % 3 === 0), 'rgba(230,240,255,0.85)'); }
      }
      const shaft = shaftArt(g);
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const [mx, my, mw] of MOONLIT) {
        const x = mx - cam.x, y = my - cam.y, wide = mw + 14;
        if (x < -80 || x > W + 80) continue;
        c.globalAlpha = 0.3 + Math.sin(t * 0.7 + mx) * 0.03; c.drawImage(shaft, Math.round(x - wide / 2), Math.round(y - 300), wide, 304);
        for (let i = 0; i < 4; i++) { const u = (t * 0.05 + i / 4 + mx * 0.013) % 1; g.box(x - wide / 4 + (i * 23) % (wide / 2) + Math.sin(t + i) * 4, y - 90 + u * 86, 1, 1, 'rgba(220,232,255,0.9)'); }
      }
      c.restore();
      // the lanterns, swinging a little on their cords
      const lantern = lanternArt(g);
      for (const [lx, ly] of LANTERNS) {
        const x = lx - cam.x, y = ly - cam.y, s = sway(t, lx);
        if (x < -30 || x > W + 30) continue;
        c.strokeStyle = 'rgba(170,160,180,0.65)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y - 90); c.lineTo(x + s, y - 11); c.stroke();
        g.image(lantern, x + s - 10, y - 12);
        // moths round the flame
        for (let i = 0; i < (lx % 3 ? 1 : 2); i++) { const mx = x + s + Math.sin(t * (2.3 + i) + lx) * 17 + Math.sin(t * 6.1 + i * 2) * 4, my = y - 2 + Math.cos(t * (3.1 - i) + lx) * 11, f = Math.sin(t * 30 + i) > 0 ? 3 : 1; g.box(mx - f, my - 1, f, 2, '#e0d4b8'); g.box(mx + 1, my - 1, f, 2, '#e0d4b8'); g.box(mx, my - 1, 1, 3, '#3a2c24'); }
      }
    },
    haze: 'rgba(10,6,20,0.14)',
    decor(g) {                                             // trunks, sheeted shapes, a dummy, a rocking horse
      const cam = g.cam(), t = g.time(), c = g.ctx;
      strip(g, 'attic-props', WIDE, 360, cam.x, -cam.y, props);
      for (const [n, sx] of [200, 1100, 1980, 3060, 3960 + MORE, 4640 + MORE, 3700, 4560, 5470, 6300].entries()) {
        const x = sx - cam.x;
        if (x < -20 || x > g.View.w + 20) continue;
        const drop = 74 + Math.sin(t * 0.7 + n * 2) * 30, y = -cam.y + drop;
        g.box(x, 0, 1, Math.max(0, y), 'rgba(214,220,240,0.35)'); g.disc(x + 0.5, y + 4, 4, '#0c0810'); g.disc(x + 0.5, y, 2.5, '#1c1422');
        for (const d of [-1, 1]) for (let i = 0; i < 3; i++) g.box(x + (d < 0 ? -7 : 3), y + i * 3 - (Math.sin(t * 8 + i + n) > 0 ? 1 : 0), 5, 1, '#0c0810');
        g.box(x - 1, y + 4, 1, 1, '#c9d2e3'); g.box(x + 2, y + 4, 1, 1, '#c9d2e3');
      }
      const rocker = g.bake('attic-horse', 124, 120, horse);
      for (const [n, hx] of [760, 1860, 3830 + MORE, 5040].entries()) {
        const x = hx - cam.x;
        if (x < -80 || x > g.View.w + 80) continue;
        c.save(); c.translate(x, 320 - cam.y); c.rotate(Math.sin(t * 1.1 + n * 2) * 0.07); c.drawImage(rocker, -60, -108); c.restore();
      }
    },
    drawSolid(g, s, x, y) {
      if (s.kind === 'ground') { ground(g, s.w, x, y); return; }
      if (s.kind === 'loose') { g.image(nailed(g, s.w, s.h), x - 7, y - 1); return; }
      if (s.kind === 'gate') { g.image(hatchArt(g, s.w, s.h), x - 6, y - 1); return; }
      if (s.kind === 'rotten') { g.image(rottenArt(g, s.w, s.h), x - 1, y - 1); return; }
      const art = g.bake(`attic-${s.kind}-${s.w}x${s.h}`, s.w + 4, s.h + 4, pen => solid(pen, s.kind, s.w, s.h));
      if (s.kind === 'beam') give(g, s, art, x - 2, y - 2);
      else g.image(art, x - 2, y - 2);
    },
  });
})();
