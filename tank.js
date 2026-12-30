'use strict';
/* Level 2 - The Fish Tank. Underwater: slow falls, swimming strokes, air that
 * runs out. Boss: the clockwork pike. */
(() => {
  // ---------------------------------------------------- still art, baked once
  const rnd = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  // a layer `wide` px long, baked in 512 px pieces; only the pieces on screen are copied
  function strip(g, key, wide, h, off, y, paint) {
    for (let i = Math.max(0, Math.floor(off / 512)); i * 512 < off + g.View.w && i * 512 < wide; i++)
      g.image(g.bake(`${key}:${i}`, 512, h, pen => { pen.ctx.translate(-i * 512, 0); paint(pen); }), i * 512 - off, y);
  }
  const oval = (pen, x, y, rx, ry, c) => { const d = pen.ctx; d.fillStyle = c; d.beginPath(); d.ellipse(x, y, rx, ry, 0, 0, 7); d.fill(); };

  // the room beyond the glass, dim and blue through the water
  function room(pen) {
    const { box, disc, poly, ctx: d } = pen, W = 1420;
    let gr = d.createLinearGradient(0, 0, 0, 270); gr.addColorStop(0, '#3a86a2'); gr.addColorStop(0.55, '#1f5576'); gr.addColorStop(1, '#10304e');
    d.fillStyle = gr; d.fillRect(0, 0, W, 270);
    for (let x = 0; x < W; x += 46) box(x, 0, 18, 190, 'rgba(10,40,70,0.10)');                 // wallpaper
    box(0, 188, W, 6, 'rgba(8,28,52,0.35)'); box(0, 194, W, 76, 'rgba(8,28,52,0.22)');
    for (const wx of [90, 690, 1290]) {                                                              // a night window
      box(wx - 6, 42, 112, 126, 'rgba(14,40,68,0.75)'); box(wx, 48, 100, 114, 'rgba(120,190,220,0.30)');
      disc(wx + 70, 76, 13, 'rgba(225,240,230,0.55)'); box(wx + 47, 48, 5, 114, 'rgba(14,40,68,0.7)'); box(wx, 103, 100, 5, 'rgba(14,40,68,0.7)');
      poly([[wx - 20, 36], [wx + 14, 36], [wx + 4, 110], [wx - 18, 178]], 'rgba(30,62,96,0.8)'); poly([[wx + 120, 36], [wx + 86, 36], [wx + 96, 110], [wx + 118, 178]], 'rgba(30,62,96,0.8)');
    }
    for (const lx of [330, 940]) {                                                             // a lamp on a side table
      gr = d.createRadialGradient(lx, 112, 4, lx, 112, 90); gr.addColorStop(0, 'rgba(255,214,150,0.45)'); gr.addColorStop(1, 'rgba(255,214,150,0)');
      d.fillStyle = gr; d.fillRect(lx - 90, 22, 180, 180);
      poly([[lx - 26, 122], [lx - 14, 92], [lx + 14, 92], [lx + 26, 122]], 'rgba(214,170,130,0.65)'); box(lx - 3, 122, 6, 36, 'rgba(14,36,62,0.8)');
      box(lx - 34, 158, 68, 8, 'rgba(14,36,62,0.8)'); box(lx - 28, 166, 6, 60, 'rgba(14,36,62,0.8)'); box(lx + 22, 166, 6, 60, 'rgba(14,36,62,0.8)');
    }
    for (const bx of [470, 1100]) {                                                                  // the bookcase
      box(bx, 56, 130, 170, 'rgba(12,34,60,0.7)');
      for (let sh = 0; sh < 4; sh++) { let x = bx + 8; for (let i = 0; x < bx + 112; i++) { const bw = 6 + rnd(sh * 31 + i) * 8, bh = 22 + rnd(sh * 7 + i * 3) * 12; box(x, 96 + sh * 40 - bh, bw, bh, ['rgba(70,110,130,0.55)', 'rgba(110,90,120,0.5)', 'rgba(130,120,90,0.45)'][i % 3]); x += bw + 2; } box(bx + 4, 96 + sh * 40, 122, 4, 'rgba(70,120,150,0.45)'); }
    }
    for (const cx of [830]) { box(cx, 130, 12, 100, 'rgba(12,32,56,0.75)'); box(cx, 138, 52, 8, 'rgba(12,32,56,0.75)'); box(cx, 176, 66, 10, 'rgba(12,32,56,0.75)'); box(cx + 56, 186, 8, 46, 'rgba(12,32,56,0.75)'); }
  }

  // far reef: rounded rocks, and ornaments sunk long ago
  function reef(pen, wide) {
    const { box, disc, poly } = pen;
    for (let i = 0; i * 120 < wide + 120; i++) {
      const x = i * 120 + rnd(i) * 40, rx = 40 + rnd(i + 9) * 34, ry = 20 + rnd(i + 5) * 40;
      oval(pen, x, 322, rx, ry, '#173e5c'); oval(pen, x - rx * 0.18, 322 - ry * 0.14, rx * 0.68, ry * 0.74, '#1f4d6a'); oval(pen, x - rx * 0.3, 322 - ry * 0.55, rx * 0.3, ry * 0.2, '#2a607a');
    }
    for (const x of [250, 1180, 2240]) {                                   // a toy castle, long sunk: faint, soft and leaning
      const d = pen.ctx;
      d.save(); d.translate(x + 72, 326); d.rotate(x < 600 ? -0.13 : 0.11); d.translate(-x - 72, -318);
      const tower = (tx, w, h, roof) => {
        oval(pen, tx + w / 2, 320 - h, w / 2, 5, '#245778');
        box(tx, 320 - h, w, h, '#21506f'); box(tx, 320 - h, w * 0.3, h, '#265a7a'); box(tx + w * 0.72, 320 - h, w * 0.28, h, '#1c4664');
        if (roof) { poly([[tx - 2, 320 - h - 2], [tx + w * 0.42, 320 - h - roof], [tx + w * 0.56, 320 - h - roof * 0.62], [tx + w * 0.7, 320 - h - roof * 0.7], [tx + w + 2, 320 - h - 2]], '#2b4f72'); }
        else poly([[tx, 320 - h], [tx + 5, 320 - h - 8], [tx + 11, 320 - h - 2], [tx + 19, 320 - h - 11], [tx + w, 320 - h]], '#21506f');
        disc(tx + w / 2, 320 - h + 18, 4, '#183e5c'); box(tx + w / 2 - 4, 320 - h + 18, 8, 9, '#183e5c');
      };
      tower(x, 30, 112, 30); tower(x + 112, 28, 74, 0);
      poly([[x + 28, 320], [x + 28, 262], [x + 48, 270], [x + 62, 256], [x + 84, 272], [x + 116, 264], [x + 116, 320]], '#1f4c6b');
      tower(x + 56, 30, 132, 34);
      disc(x + 72, 320, 16, '#173a56');
      d.restore();
      for (let i = 0; i < 30; i++) disc(x - 12 + rnd(i) * 168, 318 - rnd(i + 50) * 12, 4 + rnd(i + 3) * 8, i % 3 ? '#19455c' : '#1f545e');   // weed and silt grown over its foot
      for (let i = 0; i < 9; i++) { const wx = x - 6 + i * 19 + rnd(i + 8) * 8, tall = 30 + rnd(i + 21) * 52; for (let y = 0; y < tall; y += 6) box(wx + Math.sin(i + y / 14) * 4, 318 - y, 3, 7, '#1c5258'); }
    }
    for (const x of [760, 1640]) {                                    // a tipped-over jar
      const d = pen.ctx; d.save(); d.translate(x, 300); d.rotate(-1.15);
      oval(pen, 0, 0, 26, 40, '#4a5a74'); oval(pen, -7, -4, 14, 30, '#5a6c86'); box(-13, -52, 26, 15, '#4a5a74'); box(-17, -55, 34, 6, '#6a7c94'); oval(pen, 0, -53, 12, 3, '#122e48');
      box(-25, -8, 50, 5, '#8a7e5a'); d.restore();
    }
    for (const x of [1420, 520]) {                                    // a little anchor
      box(x, 244, 6, 76, '#55708a'); box(x - 14, 258, 34, 5, '#55708a'); disc(x + 3, 240, 8, '#55708a'); disc(x + 3, 240, 4, '#1f5576');
      poly([[x - 26, 292], [x - 16, 292], [x + 3, 314], [x + 22, 292], [x + 32, 292], [x + 3, 326]], '#55708a');
    }
  }

  // the glint of light the water throws about, as a tile
  function caustic(pen) {
    const d = pen.ctx; d.strokeStyle = 'rgba(190,245,255,0.9)'; d.lineCap = 'round';
    for (let row = 0; row < 4; row++) { d.lineWidth = 1 + (row % 2); d.beginPath(); for (let x = 0; x <= 256; x += 4) { const y = 6 + row * 13 + Math.sin(x / 256 * Math.PI * 2 * (3 + row % 2) + row * 2) * 6; x ? d.lineTo(x, y) : d.moveTo(x, y); } d.stroke(); }
  }

  function gravel(pen, w) {
    const { box, ctx: d } = pen;
    const gr = d.createLinearGradient(0, 0, 0, 56); gr.addColorStop(0, '#7b6a52'); gr.addColorStop(0.35, '#5c4f42'); gr.addColorStop(1, '#2c2a32');
    d.fillStyle = gr; d.fillRect(0, 0, w, 80);
    const tones = [['#83735a', '#948468', '#665845'], ['#706453', '#827562', '#564b40'], ['#66616a', '#77727c', '#4e4a55']];
    for (let i = 0; i < w / 5; i++) {
      const x = rnd(i) * w, y = 7 + rnd(i + 77) * 36, r = 2 + rnd(i + 13) * 4, t = tones[i % 3];
      oval(pen, x, y + 1, r * 1.3, r * 0.8, t[2]); oval(pen, x - 0.5, y, r * 1.15, r * 0.68, t[0]); oval(pen, x - r * 0.35, y - r * 0.25, r * 0.5, r * 0.22, t[1]);
    }
    box(0, 0, w, 3, '#bda67a'); box(0, 3, w, 2, '#96825f');
    for (let i = 0; i < w; i += 9) box(i + rnd(i) * 5, 0, 3, 1, '#d8c294');
  }

  // the castle gate: iron bars and a wheel, green with age
  const portArt = (g, w, h) => g.bake(`tank-port-${w}x${h}`, w + 18, h + 2, pen => {
    const { box, disc } = pen;
    for (const x of [0, 11, 22]) { box(x, 0, 9, h + 2, '#14101e'); box(x + 1, 1, 7, h, '#6d7a72'); box(x + 1, 1, 2, h, '#b4c2b4'); box(x + 6, 1, 2, h, '#414d4c'); }
    for (let y = 6; y < h - 8; y += 24) { box(0, y, w + 18, 9, '#14101e'); box(1, y + 1, w + 16, 7, '#7c8a80'); box(1, y + 1, w + 16, 2, '#c6d2c2'); for (const u of [4, 15, 26]) disc(u, y + 5, 1.5, '#2a3436'); }
    for (let i = 0; i < 7; i++) box(2 + rnd(i) * (w + 10), 8 + rnd(i + 5) * (h - 16), 3, 2 + rnd(i + 9) * 4, '#4f9a62');
  });
  // the side of a toy boat, long sunk: planks, portholes, a rail
  const hullArt = (g, w, h) => g.bake(`tank-hull-${w}x${h}`, w + 4, h + 12, pen => {
    const { box, disc } = pen;
    box(1, 1, w + 2, h + 2, '#14101e'); box(2, 2, w, h, '#7a4a3a');
    for (let y = 8; y < h; y += 6) { box(2, y, w, 1, '#4a2a26'); box(2, y + 1, w, 1, '#94604a'); }
    for (let i = 0; i < w / 9; i++) box(4 + rnd(i + w) * (w - 20), 9 + rnd(i + 3) * (h - 14), 5 + rnd(i) * 9, 1, i % 2 ? '#5b352d' : '#a06a52');
    for (let x = 38; x < w; x += 46) box(x, 7, 1, h - 6, '#4a2a26');
    box(2, 2, w, 5, '#c89458'); box(2, 2, w, 2, '#f0cb8e'); box(2, 6, w, 1, '#5f3c22'); box(2, h - 2, w, 4, '#4a2a26');
    for (let x = 60; x < w - 30; x += 116) { disc(x, 16, 7, '#14101e'); disc(x, 16, 6, '#c5912c'); disc(x, 16, 4, '#1c3a52'); disc(x - 1, 15, 1.5, '#8fd0e0'); }
    for (let i = 0; i < w; i += 7) if (rnd(i) > 0.45) { const t = 3 + rnd(i + 4) * 8; box(i + 3, h + 2, 3, t, i % 2 ? '#3f8a5a' : '#2f6a4c'); }
    for (let i = 0; i < w; i += 13) if (rnd(i + 8) > 0.5) box(i + 4, 2, 7, 2, '#4f9a62');
  });
  function solid(pen, kind, w, h) {                              // drawn with 8 px to spare all round
    const { box, disc, poly } = pen, x = 8, y = 8;
    if (kind === 'rock') {
      poly([[x - 1, y + 2], [x + 3, y - 1], [x + w - 3, y - 1], [x + w + 1, y + 2], [x + w + 1, y + h], [x - 1, y + h]], '#14101e');
      poly([[x, y + 3], [x + 3, y], [x + w - 3, y], [x + w, y + 3], [x + w, y + h], [x, y + h]], '#5b6578');
      for (let i = 0; i < w * h / 150; i++) {                       // facets: a lit face over a dark foot
        const fx = x + 3 + rnd(i + w) * (w - 16), fy = y + 6 + rnd(i * 3 + h) * Math.max(2, h - 16), fw = 7 + rnd(i + 2) * 12;
        poly([[fx, fy + 6], [fx + 3, fy], [fx + fw, fy + 1], [fx + fw + 2, fy + 7]], i % 2 ? '#667186' : '#525b6e'); box(fx, fy + 7, fw + 2, 2, '#3f475a');
      }
      box(x, y + 2, 4, h - 2, '#737f96'); box(x + w - 6, y + 3, 6, h - 3, '#434b5d'); box(x, y + h - 5, w, 5, 'rgba(14,16,30,0.35)');
      box(x + 3, y, w - 6, 4, '#97a3b8');
      for (let i = 0; i < w * 0.45; i += 4) { box(x + 3 + i, y, 4, 2 + rnd(i) * 4, '#3f8a5a'); box(x + 3 + i, y, 3, 1, '#6cb478'); }
    } else if (kind === 'wood') {                                  // driftwood
      box(x - 1, y - 1, w + 2, h + 2, '#14101e'); box(x, y, w, h, '#8a5a32'); box(x, y + h - 4, w, 4, '#5f3c22'); box(x, y, w, 3, '#c89458'); box(x, y + 3, w, 1, '#a8743f');
      for (let i = 0; i < w / 7; i++) box(x + 6 + rnd(i + w) * (w - 20), y + 4 + (i % 3) * 2, 6 + rnd(i) * 9, 1, i % 2 ? '#63401f' : '#a26c3c');
      for (const ex of [x, x + w - 5]) { box(ex, y + 2, 5, h - 3, '#70481f'); box(ex + 1, y + 4, 2, h - 7, '#b98a52'); }
      disc(x + w * 0.6, y + 7, 2, '#4a2e18'); box(x + 2, y, 9, 2, '#4f9a62'); box(x + w - 16, y, 7, 2, '#4f9a62');
    } else if (kind === 'shell') {
      box(x - 1, y - 1, w + 2, h + 2, '#14101e'); box(x, y, w, h, '#d98aa6'); box(x, y + h - 3, w, 3, '#a85a7a'); box(x, y, w, 3, '#ffd4e0');
      for (let i = 4; i < w - 2; i += 8) { box(x + i, y + 2, 2, h - 2, '#a85a7a'); box(x + i + 2, y + 3, 2, h - 5, '#f2b4ca'); }
    } else {                                                        // a block of the toy castle
      box(x - 1, y - 1, w + 2, h + 1, '#14101e'); box(x, y, w, h, '#8d86a6');
      for (let j = 4, row = 0; j < h; j += 11, row++) {
        box(x, y + j + 9, w, 2, '#645e80');
        for (let i = (row % 2) * 9 - 9; i < w; i += 18) {
          const a = Math.max(0, i), b = Math.min(w, i + 16);
          if (b - a < 2) continue;
          box(x + a, y + j, b - a, 9, ['#8d86a6', '#958eae', '#837c9d'][(row + i + 18) % 3]); box(x + a, y + j, b - a, 2, '#aaa3c2'); box(x + b, y + j, 2, 9, '#645e80');
        }
      }
      box(x, y, w, 4, '#b9b2d0'); box(x, y + 4, 4, h - 4, '#a49dbd'); box(x + w - 7, y + 4, 7, h - 4, 'rgba(30,22,54,0.3)');
      for (let i = 0; i < w - 7; i += 14) { box(x + i - 1, y - 7, 10, 7, '#14101e'); box(x + i, y - 6, 8, 6, '#958eae'); box(x + i, y - 6, 8, 2, '#c4bdda'); }
      box(x + w / 2 - 8, y + 16, 16, 18, '#6f688c'); disc(x + w / 2, y + 17, 8, '#6f688c'); disc(x + w / 2, y + 18, 6, '#241c38'); box(x + w / 2 - 6, y + 18, 12, 14, '#241c38'); box(x + w / 2 - 6, y + 29, 12, 3, '#3a5a78');
      for (let i = 0; i < w * 0.7; i += 5) { const tall = 3 + rnd(i + h) * 6; box(x + i, y + h - tall, 5, tall, i % 2 ? '#3a7456' : '#4a8a62'); }
    }
  }

  // an old brass diving helmet, with its air pipe
  function helmet(g, x, y, face = 1) {
    const c = g.ctx, back = face > 0 ? Math.PI : 0;
    g.box(x - face * 15, y - 22, 3, 20, '#14101e'); g.box(x - face * 15 + 1, y - 22, 1, 20, '#c5912c');
    c.fillStyle = '#c5912c'; c.beginPath(); c.arc(x, y, 14, back - 1.0, back + 1.0); c.fill();     // the brass back of it
    c.lineWidth = 4; c.strokeStyle = '#14101e'; c.beginPath(); c.arc(x, y, 13, 0, 7); c.stroke();
    c.lineWidth = 2; c.strokeStyle = '#d9a83e'; c.beginPath(); c.arc(x, y, 13, 0, 7); c.stroke();
    g.box(x + face * 2 - 2, y - 17, 6, 5, '#14101e'); g.box(x + face * 2 - 1, y - 16, 4, 3, '#d9a83e');   // valve on top
    for (let n = 0; n < 6; n++) g.box(x + Math.cos(n * 1.05 + 0.3) * 13 - 1, y + Math.sin(n * 1.05 + 0.3) * 13 - 1, 2, 2, '#fff1b8');
    g.box(x - 13, y + 10, 26, 6, '#14101e'); g.box(x - 12, y + 11, 24, 4, '#c5912c'); for (let n = 0; n < 4; n++) g.box(x - 9 + n * 6, y + 12, 2, 2, '#fff1b8');
  }

  // the Clockwork Pike, facing left: coiled when ready, stretched when it strikes, slack when dazed
  function pike(g, k) {
    const c = g.ctx, ready = k.mode === 'aim', strike = k.mode === 'strike', dazed = k.mode === 'stuck' || k.mode === 'dead';
    const beaten = k.mode === 'stuck' && g.story() === 'end';      // lying where it fell, after the fight
    const down = dazed || beaten, wind = ready ? Math.max(0, Math.min(1, 1 - (k.m || 0) / 0.95)) : 0, t = k.t;
    const col = (v) => (k.flash ? '#fff' : v);
    c.save();
    if (beaten) { c.rotate(-0.32); c.translate(0, 8); c.scale(1, -1); }          // belly up, resting on the floor
    else if (down) c.rotate(-0.22 + Math.sin(t * 2.2) * 0.04);                    // nose sagging
    const stretch = strike ? 1.12 : 1 - wind * 0.1, curl = ready ? 0.4 + wind * 0.6 : 0;
    const swing = down ? 0 : Math.sin(strike ? t * 22 : ready ? t * 30 : (k.turn || 0) * 2.5) * (strike ? 3 : ready ? 2 + wind * 2 : 4 + (k.wear || 0) * 3);
    const bend = x => (x > 0 ? -curl * (x / 44) ** 2 * 14 : curl * (x / 44) ** 2 * 3);
    const shape = (pts, fill) => g.poly(pts.map(([x, y]) => [x * stretch, y + bend(x)]), fill);
    const P = (x, y) => [x * stretch, y + bend(x)];
    if (strike) for (let i = 0; i < 4; i++) g.box(48 + i * 6 + (t * 90 + i * 17) % 22, -13 + i * 8, 14, 1, 'rgba(220,248,255,0.6)');
    // tail
    shape([[30, 0], [50, -19 + swing], [44, 0 + swing * 0.4], [50, 17 + swing], [30, 2]], '#14101e');
    shape([[32, 0], [47, -15 + swing], [41, 0 + swing * 0.4], [47, 13 + swing], [32, 2]], col('#c07a34'));
    for (const u of [-9, 0, 8]) shape([[34, 0], [44, u + swing], [44, u + 2 + swing], [34, 2]], col('#e3a150'));
    // back and belly fins
    const droop = down ? 6 : strike ? 4 : 0;
    shape([[-4, -12], [12, -23 + droop - wind * 3], [24, -10]], '#14101e'); shape([[-1, -12], [11, -20 + droop - wind * 3], [21, -11]], col('#c07a34'));
    shape([[4, 10], [16, 21 - droop], [22, 9]], '#14101e'); shape([[7, 10], [15, 18 - droop], [20, 9]], col('#c07a34'));
    // body in three tones
    shape([[-41, -1], [-28, -11], [-10, -16], [16, -15], [34, -5], [34, 6], [16, 15], [-12, 14], [-27, 9], [-30, 3]], '#14101e');
    shape([[-38, -1], [-27, -9], [-10, -13], [16, -12], [32, -4], [32, 5], [16, 12], [-12, 11], [-26, 7], [-28, 1]], col('#5f8f4a'));
    shape([[-38, -1], [-27, -9], [-10, -13], [16, -12], [32, -4], [32, -3], [14, -6], [-10, -7], [-27, -3]], col('#3c6434'));
    shape([[-26, -7], [-10, -11], [14, -10], [27, -5], [14, -8], [-10, -9]], col('#86b864'));
    shape([[-27, 4], [-8, 4], [16, 5], [32, 4], [16, 12], [-12, 11], [-25, 7]], col('#d8d2a0'));
    shape([[-24, 9], [-10, 8], [16, 9], [24, 8], [16, 12], [-12, 11]], col('#a89c70'));
    for (let i = 0; i < 5; i++) {                                       // riveted brass bands
      const x = -10 + i * 9;
      shape([[x, -12], [x + 2, -12], [x + 4, 3], [x + 2, 3]], col('#2c4c28'));
      const [rx, ry] = P(x + 1, -8); g.box(rx - 1, ry, 2, 2, '#ffd36e'); const [bx, by] = P(x + 3, 0); g.box(bx - 1, by, 2, 2, '#c5912c');
    }
    // the side fin
    const flap = down ? 7 : strike ? -2 : Math.sin(t * (ready ? 20 : 6)) * 3;
    shape([[-7, 1], [8, 7 + flap], [-2, 10 + flap * 0.6]], '#14101e'); shape([[-5, 2], [6, 7 + flap], [-2, 8 + flap * 0.6]], col('#e3a150'));
    // the jaw: opens as it winds up, gapes in the strike, hangs slack when dazed
    const gape = strike ? 0.7 : ready ? 0.15 + wind * 0.45 : down ? 0.3 : 0.06;
    const [hx, hy] = P(-18, 3);
    c.save(); c.translate(hx, hy);
    g.poly([[2, -3], [-22 * stretch, -3], [-22 * Math.cos(gape), 1 + 22 * Math.sin(gape)], [0, 4]], '#2a0e18');   // the dark of the mouth
    c.rotate(-gape);
    g.poly([[2, -2], [-24, -1], [-20, 7], [2, 9]], '#14101e'); g.poly([[0, 0], [-21, 1], [-18, 5], [0, 7]], col('#b8b488'));
    for (let i = 0; i < 4; i++) g.poly([[-19 + i * 5, 1], [-17 + i * 5, -4], [-15 + i * 5, 1]], '#eef2f8');
    c.restore();
    for (let i = 0; i < 4; i++) { const [x, y] = P(-37 + i * 5, 0); g.poly([[x, y], [x + 2, y + 5], [x + 4, y]], '#eef2f8'); }
    // the eye
    const [ex, ey] = P(-21, -5);
    g.disc(ex, ey, 6, '#14101e'); g.disc(ex, ey, 4.5, col('#c5912c'));
    if (down) { c.strokeStyle = '#14101e'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * 0.8 + t * 6, r = i * 0.27; c.lineTo(ex + Math.cos(a) * r, ey + Math.sin(a) * r); } c.stroke(); }
    else { g.disc(ex, ey, 3, k.lit ? '#ff3348' : '#46202a'); g.box(ex - 2, ey - 2, 2, 2, k.lit ? '#ffd0d0' : '#8a5a64'); }
    if (ready || strike) { g.poly([[ex - 7, ey - 8], [ex + 6, ey - 4], [ex + 5, ey - 2], [ex - 7, ey - 5]], '#14101e'); }
    // the wind key: races when ready, stops and tips over when dazed
    const [kx, ky] = P(3, -14), turn = down ? 0.85 : Math.abs(Math.cos(ready ? t * 16 : strike ? t * 24 : (k.turn || 0) * 2));
    c.save(); c.translate(kx, ky); if (down) c.rotate(0.7);
    g.box(-2, -8, 4, 9, '#14101e'); g.box(-1, -8, 2, 8, '#c5912c');
    for (const s of [-1, 1]) { const w = 2 + turn * 6; g.box(s < 0 ? -w - 1 : 0, -16, w + 1, 10, '#14101e'); g.box(s < 0 ? -w : 0, -15, w, 8, '#ffd36e'); if (w > 4) g.box(s < 0 ? -w + 2 : w - 4, -12, 2, 2, '#14101e'); }
    c.restore();
    c.restore();
    if (dazed) {                                                       // bubbles from its mouth go up, however it lies
      const a = beaten ? -0.32 : -0.22, px = -34, py = beaten ? 14 : -6;
      const mx = px * Math.cos(a) - py * Math.sin(a), my = px * Math.sin(a) + py * Math.cos(a);
      for (let i = 0; i < 5; i++) { const u = (t * 0.8 + i / 5) % 1; c.strokeStyle = 'rgba(235,250,255,0.8)'; c.lineWidth = 1; c.beginPath(); c.arc(mx + Math.sin(i * 3 + u * 9) * 4, my - u * 34, 1 + (i % 3), 0, 7); c.stroke(); }
    }
  }

  // everything past CUT was here first, and has moved along to make room for the middle
  const CUT = 2240, MORE = 3000, on = x => (x >= CUT ? x + MORE : x), along = list => list.map(([x, ...rest]) => [on(x), ...rest]);
  // a castle wall right up to the lid, with a gate in it that a bell opens
  const wall = (x, set) => { MID.push([x, -20, 60, 180, 'castle'], [x, 250, 60, 70, 'castle']); GATES.push([x + 23, 160, 14, 90, set]); };
  const MID = [], GATES = [];
  wall(2620, 'first');                                       // the trick, with nobody about and air close by
  // the fork: a sunken hull. High over its deck, or low through the hold, where a lost toy lies
  MID.push([2860, 176, 620, 24, 'hull'], [2940, 262, 80, 12, 'wood'], [3240, 266, 90, 12, 'wood'], [3060, 118, 70, 12, 'wood']);
  // the narrows: under, over, under, over
  MID.push([3760, -20, 54, 210, 'castle'], [3930, 150, 54, 170, 'castle'], [4100, -20, 54, 210, 'castle'], [4270, 150, 54, 170, 'castle']);
  // the second gate: one bell high, one low, and both soon fall quiet
  wall(4760, 'second');
  MID.push([4460, 230, 80, 12, 'wood'], [4910, 262, 70, 10, 'shell']);
  Engine.run({
  n: 0, id: 'tank', secret: true, name: 'The Fish Tank', hint: 'mind your air', next: 'The Stairs', onward: 'level3.html',
  tune: { bpm: 84, root: 50, prog: [0, -2, -4, -5], minor: true, wave: 'sine' },
  ambush: [
    { lo: 1330, waves: [[['fish', 1500, 190], ['fish', 1700, 150]], [['diver', 1612, 256], ['fish', 1450, 160], ['clam', 1545, 256]]] },
    { lo: 3140 + MORE, waves: [[['diver', 3560 + MORE, 320], ['fish', 3400 + MORE, 170]], [['fish', 3250 + MORE, 150], ['fish', 3550 + MORE, 180], ['clam', 3450 + MORE, 320]]] },
  ],
  world: { w: 4400 + MORE, h: 360 }, floor: 320, start: [60, 320],
  gaps: [[1230, 1310], [4880, 5010], [2520 + MORE, 2620 + MORE]], softFall: true,
  gates: GATES, bells: [[2520, 190, 'first'], [4600, 90, 'second', 2.6], [4660, 280, 'second', 2.6]], friend: [3370, 320],
  tips: [[2380, 220, 320, 'A BELL WORKS THE CASTLE GATE  -  FIRE AT IT', 'first'], [4400, 340, 320, 'TWO BELLS, ONE HIGH AND ONE LOW  -  BE QUICK', 'second']],
  forks: [{ from: [2720, 320], to: 3520, high: [2900, 0, 540, 174], low: [2900, 202, 540, 118] }],
  solids: along([[430, 284, 90, 36, 'rock'], [640, 252, 80, 12, 'wood'], [760, 216, 70, 12, 'wood'], [1000, 288, 70, 32, 'rock'],
    [1246, 272, 48, 10, 'shell'], [1520, 256, 120, 64, 'rock'], [1700, 200, 90, 12, 'wood'], [1860, 160, 90, 12, 'wood'],
    [2050, 280, 60, 40, 'rock'], [2330, 270, 110, 12, 'wood'], [2544, 244, 52, 10, 'shell'], [2800, 232, 60, 88, 'castle'],
    [2860, 280, 90, 40, 'castle'], [2950, 200, 60, 120, 'castle'], [3180, 262, 90, 12, 'wood'], [3330, 214, 90, 12, 'wood'],
    [3920, 256, 80, 12, 'wood'], [4150, 256, 80, 12, 'wood'], [4040, 190, 90, 12, 'wood']]).concat(MID),
  physics: { g: 380, run: 125, jump: 215, fall: 130, grip: 14, air: 7, extra: 'swim' },
  air: 24,
  pockets: along([[560, 96], [1420, 120], [2200, 90], [2980, 84], [3560, 110], [4050, 130]]).concat([[2470, 110], [3180, 70], [3150, 222], [3850, 80], [4190, 90], [4560, 150]]),
  columns: along([[868, 34, 90], [1830, 30, 90], [2460, 30, 90], [3090, 34, 90]]).concat([[2760, 34, 90], [3600, 34, 90], [4380, 30, 90], [5080, 32, 90]]),
  hazards: [700, 960, 1680, 2140, 2720 + MORE, 3440 + MORE, 3050, 3190, 3850, 4030, 4190, 5150].map(x => ({ type: 'spike', x, y: 320 })),
  kinds: {
    fish: toyKind('fish', 'flyer', { bite: 16 }),
    diver: toyKind('diver', 'walker', { hp: 2 }),
    clam: toyKind('clam', 'shell', { hp: 2 }),
  },
  toys: along([['fish', 520, 200], ['diver', 820, 320], ['fish', 1130, 160], ['clam', 1380, 320], ['fish', 1450, 220], ['diver', 1580, 256],
    ['fish', 1780, 130], ['clam', 1960, 320], ['diver', 2110, 320], ['fish', 2300, 170], ['fish', 2420, 210], ['clam', 2700, 320],
    ['diver', 2890, 280], ['fish', 3050, 150], ['diver', 3220, 262], ['fish', 3300, 140], ['clam', 3500, 320], ['fish', 3700, 180]].map(([k, x, y]) => [x, y, k])).map(([x, y, k]) => [k, x, y]).concat([
    ['fish', 3000, 90], ['diver', 3090, 118], ['fish', 3300, 110], ['diver', 2970, 262], ['clam', 3120, 320], ['fish', 3270, 230], ['clam', 3440, 320], ['fish', 3870, 230], ['fish', 4030, 90], ['diver', 4290, 150], ['fish', 4200, 240],
    ['clam', 4450, 320], ['fish', 4540, 200], ['fish', 4680, 180], ['fish', 4950, 180], ['diver', 5110, 320]]),
  flags: along([[1100, 320], [2250, 320], [3620, 320]]).concat([[2300, 320], [2720, 320], [3560, 320], [4400, 320], [4840, 320]]).sort((a, b) => a[0] - b[0]),
  keys: along([[780, 190], [1270, 236], [1900, 136], [2570, 210], [2975, 170], [3370, 188]]).concat([[3095, 86], [3280, 236], [3955, 118], [4500, 200]]),
  secrets: along([[660, 120], [1905, 70], [2968, 120]]), secretName: 'pearls',
  boss: {
    mark: 'mine', rage: { say: 'THE PIKE COMES THREE TIMES' },
    base: 'lunge', trick: 'double', enter: 'glide', summon: 'fish', name: 'The Clockwork Pike', at: [4290 + MORE, 200], w: 76, h: 30, hp: 40, sting: 0.8, arena: 3760 + MORE, floor: 320,
    fall: 'belly', draw: pike,
  },
  exit: 'up', ownHero: true,
  event(g, t, s) {                                        // he lowers the brass helmet on, and hops in
    const drop = Math.max(0, Math.min(1, (t - 2.2) / 1.2)), hop = t > 3.6 ? Math.abs(Math.sin(Math.min(1, (t - 3.6) / 0.8) * Math.PI)) * 30 : 0;
    const y = s.STAGE - hop;
    // one run frame for every few pixels covered, so his feet do not slide
    s.soldier(t < 2.6 ? 'run' + (1 + Math.floor((s.x - g.View.w * 0.06) / 3) % 16) : 'idle1', s.x, y);
    const gx = s.x + Soldier.box.w / 2 + 1, gy = y - Soldier.box.h + 6 - (1 - drop) * 90;
    if (t > 2.2) helmet(g, gx, gy, 1);
  },
  intro: ['A loose end of thread dips into the fish tank.', 'A tin soldier cannot breathe water for long.', 'Silver domes and bubble streams hold air. Press jump to swim.'],
  outro: ['The pike runs down. The water goes still.', 'Somewhere above, the thread climbs out again...', '...up and out, and down the stairs. In its jaws: a pearl, for you.'],
  drawOnHero: helmet,
  backdrop(g) {
    const cam = g.cam(), t = g.time(), W = g.View.w, f = 320 - cam.y;
    strip(g, 'tank-room', 1420, 270, cam.x * 0.12, 0, room);
    g.every(340, 0.6, (x, i) => g.lamp(x + Math.sin(t * 0.7 + i) * 20, 10, 140, '140,220,255', 0.2));
    g.every(190, 0.3, (x, i) => { const s = Math.sin(t * 0.6 + i) * 14; g.poly([[x, 0], [x + 26, 0], [x + 70 + s, g.H], [x + 20 + s, g.H]], 'rgba(200,240,255,0.055)'); }, 120);
    strip(g, 'tank-reef', 3060, 360, cam.x * 0.35, -cam.y, pen => reef(pen, 3060));
    // water plants behind the play: dim, and swaying
    g.every(118, 0.7, (x, i) => {
      const tall = 30 + rnd(i) * 70, c1 = i % 3 ? '#1d5c56' : '#3a5a6a', c2 = i % 3 ? '#2a7562' : '#4c7080';
      for (let n = 0; n < 2; n++) for (let y = 0; y < tall - n * 18; y += 7) {
        const sx = x + n * 14 + Math.sin(t * 1.4 + i + n * 2 + y / 26) * y / 11;
        g.box(sx, f - y - 7, 3, 8, c1);
        if (y > 6) g.box(sx + ((y / 7) % 2 ? 3 : -6), f - y - 5, 6, 3, c2);
      }
      g.disc(x + 8, f + 1, 9, '#1c4660'); g.disc(x + 20, f + 3, 7, '#163a54');
    });
    g.every(820, 0.7, (x, i) => {                                   // a shrimp that hangs, then flicks off
      const u = (t * 0.35 + i * 0.37) % 1, dart = u < 0.8 ? u * 6 : 4.8 + (u - 0.8) * 200, sx = x + 40 + dart - (u > 0.95 ? (u - 0.95) * 900 : 0), sy = f - 92 - (i % 3) * 24 + Math.sin(t * 2 + i) * 4;
      g.box(sx, sy, 7, 3, '#8a5a6a'); g.box(sx + 6, sy - 1, 4, 3, '#a06a76'); g.box(sx - 3, sy + 1, 3, 2, '#6a4a5e'); g.box(sx + 9, sy - 3 - (Math.sin(t * 7) > 0 ? 1 : 0), 6, 1, '#8a5a6a'); g.box(sx + 8, sy, 1, 1, '#14101e');
      for (let k = 0; k < 3; k++) g.box(sx + 1 + k * 2, sy + 3 + (Math.sin(t * 16 + k) > 0 ? 1 : 0), 1, 2, '#6a4a5e');
    });
    for (let x = 0; x < W; x += 6) g.box(x, 8 - cam.y + Math.sin((x + cam.x) / 23 + t * 2.4) * 2, 6, 2, 'rgba(220,248,255,0.55)');
  },
  front(g) {
    const cam = g.cam(), t = g.time(), c = g.ctx, W = g.View.w, f = 320 - cam.y;
    // slow bands of light: nets of it on the gravel, broad ones through the water
    const net = g.bake('tank-caustic', 256, 56, caustic);
    const band = g.bake('tank-band', 120, 270, pen => { const d = pen.ctx, gr = d.createLinearGradient(0, 0, 120, 0); gr.addColorStop(0, 'rgba(170,235,255,0)'); gr.addColorStop(0.5, 'rgba(170,235,255,1)'); gr.addColorStop(1, 'rgba(170,235,255,0)'); d.fillStyle = gr; d.fillRect(0, 0, 120, 270); });
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const [speed, a, dy] of [[9, 0.08, 0], [-6, 0.05, 3]]) {
      c.globalAlpha = a;
      const off = ((cam.x - t * speed) % 256 + 256) % 256;
      for (let x = -off; x < W; x += 256) g.image(net, x, f - 2 + dy);
    }
    c.globalAlpha = 0.05;
    for (let i = 0; i < 3; i++) { const x = ((i * 260 + t * 13 - cam.x * 0.4) % (W + 260) + W + 260) % (W + 260) - 190; c.save(); c.translate(x, 0); c.transform(1, 0, 0.35, 1, 0, 0); c.drawImage(band, 0, 0); c.restore(); }
    c.restore();
    g.every(260, 1.25, (x, i) => { for (let y = 0; y < 30 + (i * 17) % 30; y += 5) g.box(x + Math.sin(t * 1.3 + i + y / 20) * y / 10, f - y + 18, 5, 5, 'rgba(8,38,42,0.55)'); });
    // a snail, going nowhere much, on the near side of the glass
    g.every(940, 1, (x, i) => {
      const sx = x + 120 + Math.sin(t * 0.09 + i) * 60, sy = 196 - cam.y + (i % 2) * 30, stretch = Math.sin(t * 2) * 1.5;
      g.box(sx - 9 - stretch, sy + 5, 20 + stretch, 4, 'rgba(176,160,132,0.8)'); g.box(sx - 11 - stretch, sy + 1, 2, 5, 'rgba(176,160,132,0.8)'); g.box(sx - 11 - stretch, sy, 2, 2, '#14202c');
      g.disc(sx + 3, sy + 1, 7, 'rgba(70,46,40,0.85)'); g.disc(sx + 2, sy, 5, 'rgba(132,92,66,0.85)'); g.disc(sx + 3, sy + 1, 2.5, 'rgba(70,46,40,0.85)');
    }, 120);
    // the glass: its ends, a glint or two on it, and the lid's rim
    for (const [wx, dir] of [[0, 1], [4400 + MORE, -1]]) {
      const x = wx - cam.x;
      if (x < -40 || x > W + 40) continue;
      const at = (from, w) => (dir > 0 ? x + from : x - from - w);
      g.box(at(0, 6), 0, 6, 270, '#1c2a34'); g.box(at(1, 2), 0, 2, 270, '#7a96a4');
      g.box(at(6, 10), 0, 10, 270, 'rgba(200,245,255,0.16)'); g.box(at(19, 3), 0, 3, 270, 'rgba(230,252,255,0.22)');
    }
    g.every(430, 0.9, (x, i) => { g.poly([[x, 40], [x + 14, 40], [x - 46, 190], [x - 60, 190]], 'rgba(225,250,255,0.045)'); g.poly([[x + 24, 52], [x + 29, 52], [x - 21, 176], [x - 26, 176]], 'rgba(225,250,255,0.06)'); }, 120);
    g.box(0, -cam.y - 2, W, 6, '#14202c'); g.box(0, -cam.y + 4, W, 2, '#6d8896');
  },
  drawSolid(g, s, x, y) {
    if (s.kind === 'ground') { g.image(g.bake(`tank-gravel-${s.w}`, s.w, 80, pen => gravel(pen, s.w)), x, y); return; }
    if (s.kind === 'gate') { g.image(portArt(g, s.w, s.h), x - 9, y - 1); return; }
    if (s.kind === 'hull') { g.image(hullArt(g, s.w, s.h), x - 2, y - 2); return; }
    g.image(g.bake(`tank-${s.kind}-${s.w}x${s.h}`, s.w + 16, s.h + 16, pen => solid(pen, s.kind, s.w, s.h)), x - 8, y - 8);
  },
  });
})();
