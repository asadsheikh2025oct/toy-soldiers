'use strict';
/* Level 3 - The Stairs. Downward, step by step. New: the marble gun (marbles
 * arc and bounce, and hit twice as hard); a stair-gate opens to a marble rolled
 * under it. A fork: the picture rail above, the steps (and a lost toy) below. Toy cannons, rolling beetles, loose
 * marbles. Boss: the marble drum at the foot of the stairs. */
(() => {
  const solids = [], flags = [], keys = [], toys = [], hazards = [], secrets = [], gates = [], bells = [], brittle = [], tips = [];
  const TALL = 1190;                                         // from the landing to the foot of the last stair
  let x = 0, y = 190;
  // each flight: [width of the step, drop to it, gap before it]
  const step = (w, drop, gap) => { x += gap; y += drop; solids.push([x, y, w, TALL - y, 'stair']); const s = { x, y, w }; x += w; return s; };
  step(260, 0, 0);
  const a = step(190, 36, 0); toys.push(['beetle', a.x + 110, a.y]);
  const b = step(230, 36, 0); toys.push(['cannon', b.x + 180, b.y]); keys.push([b.x + 90, b.y - 34]);
  const c = step(150, 36, 46); hazards.push({ type: 'roll', x: c.x + 75, y: c.y, range: 55 });
  const d = step(520, 36, 0); flags.push([d.x + 30, d.y]); toys.push(['beetle', d.x + 150, d.y], ['beetle', d.x + 260, d.y]);
  const e = step(130, 36, 52); toys.push(['cannon', e.x + 100, e.y]); secrets.push([e.x - 34, e.y - 80]);
  const f = step(200, 36, 0); hazards.push({ type: 'roll', x: f.x + 100, y: f.y, range: 80, speed: 1.9 }); keys.push([f.x + 100, f.y - 70]);
  const g1 = step(280, 36, 56); toys.push(['cannon', g1.x + 230, g1.y], ['beetle', g1.x + 110, g1.y]);

  // ---- the middle of the house
  // the marble trick, with nobody about: the bell is behind the stair-gate, and only
  // something that comes down first and rolls on goes under it
  const m1 = step(470, 36, 0); flags.push([m1.x + 30, m1.y]);
  gates.push([m1.x + 300, m1.y - 150, 12, 130, 'under']); bells.push([m1.x + 372, m1.y - 14, 'under']);
  tips.push([m1.x + 60, 235, m1.y, 'NO WAY OVER  -  STEP BACK, AND ROLL A MARBLE UNDER THE GATE', 'under']);
  // the fork. High: along the picture rail. Low: down among the marbles, and more steps to come
  const m2 = step(250, 36, 0);
  const s1 = step(210, 36, 0); toys.push(['beetle', s1.x + 150, s1.y]);
  const s2 = step(180, 36, 50); hazards.push({ type: 'roll', x: s2.x + 90, y: s2.y, range: 66, speed: 1.7 });
  const s3 = step(250, 36, 0); toys.push(['cannon', s3.x + 200, s3.y], ['beetle', s3.x + 90, s3.y]); keys.push([s3.x + 40, s3.y - 34]);
  const s4 = step(190, 36, 56); hazards.push({ type: 'roll', x: s4.x + 95, y: s4.y, range: 72, speed: 2 }); const lost = [s4.x + 150, s4.y];
  const s5 = step(220, 36, 0); toys.push(['cannon', s5.x + 170, s5.y]);
  const rail = m2.y - 92, end = s5.x + s5.w;
  solids.push([m2.x + 120, m2.y - 46, 66, 12, 'mat'], [m2.x + 216, rail, 90, 12, 'mat'], [s1.x + 190, rail - 20, 110, 12, 'mat'], [s3.x + 60, rail + 10, 130, 12, 'mat'], [s5.x + 60, rail + 40, 90, 12, 'mat']);
  brittle.push([s2.x + 40, rail - 10, 56, 10, 'print'], [s2.x + 130, rail + 6, 56, 10, 'print'], [s4.x - 40, rail + 14, 56, 10, 'print'], [s4.x + 50, rail, 56, 10, 'print'], [s4.x + 140, rail + 20, 56, 10, 'print']);
  toys.push(['moth', s2.x + 60, rail - 60], ['owl', s3.x + 130, rail - 70], ['moth', s4.x + 60, rail - 60]); keys.push([s3.x + 120, rail - 24]);
  const fork = { from: [m2.x + 20, m2.y], to: end, high: [s1.x + 120, rail - 90, end - s1.x - 200, 100], low: [s1.x + 60, m2.y + 10, end - s1.x - 60, 190] };
  // the half landing: the second ambush
  const m3 = step(580, 36, 0); flags.push([m3.x + 30, m3.y]);
  solids.push([m3.x + 200, m3.y - 50, 60, 12, 'mat'], [m3.x + 350, m3.y - 50, 60, 12, 'mat']); keys.push([m3.x + 300, m3.y - 70]);
  // in earnest: one bell under the gate, one over it, and a cannon that knows he is there
  const m4 = step(520, 36, 0); toys.push(['cannon', m4.x + 330, m4.y]);
  gates.push([m4.x + 370, m4.y - 150, 12, 130, 'both']); bells.push([m4.x + 440, m4.y - 14, 'both'], [m4.x + 372, m4.y - 184, 'both']);
  solids.push([m4.x + 180, m4.y - 50, 70, 12, 'mat']); tips.push([m4.x + 30, 255, m4.y, 'TWO BELLS  -  ONE UNDER THE GATE, ONE ABOVE IT', 'both'], [m4.x + 290, 80, m4.y, 'FOR THE TOP BELL:  STAND AT THE GATE, HOP AND FIRE', 'both']);
  keys.push([m4.x + 480, m4.y - 34]);
  // the broken flight: too wide to jump, then prints that tear loose
  const m5 = step(130, 36, 165); flags.push([m5.x + 60, m5.y]); tips.push([m4.x + 400, 120, m4.y, 'JUMP AND DASH']);
  brittle.push([m5.x + 190, m5.y + 6, 70, 10, 'print', 0.9], [m5.x + 302, m5.y + 14, 70, 10, 'print', 0.9], [m5.x + 414, m5.y + 22, 70, 10, 'print', 0.9]); toys.push(['moth', m5.x + 300, m5.y - 80]);
  const h = step(520, 36, 500); flags.push([h.x + 30, h.y]); toys.push(['moth', h.x + 150, h.y - 60], ['cannon', h.x + 260, h.y]);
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

  // ---------------------------------------------------------- the painting ----
  // Everything that stays still is painted once (g.bake) and copied after that.
  const hash = n => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
  const worldW = arena + 590;
  const stairY = wx => { let y = 190; for (const q of solids) if (q[4] === 'stair' && wx >= q[0]) y = q[1]; return y; };
  // On a layer of depth f: where on it, and how high, to put something so that
  // it is sy down the screen when he is standing by world column wx.
  const spot = (wx, f, sy) => { const cx = Math.max(0, wx - 240), cy = Math.max(0, Math.min(TALL - 270, stairY(wx) - 196)); return [Math.round(cx * f + 240), Math.round(sy + cy * f)]; };
  // wood with a wavy grain
  function grain(p, x, y, w, h, base, seed, hi, lo) {
    p.box(x, y, w, h, base);
    for (let j = 3, n = seed; j < h - 1; j += 4, n++) {
      let i = Math.floor(hash(n * 7) * 30);
      while (i < w) { const len = 8 + Math.floor(hash(n * 31 + i) * 40); p.box(x + i, y + j + (hash(n * 5 + i) < 0.3 ? 1 : 0), Math.min(len, w - i), 1, hash(n + i * 3) < 0.65 ? lo : hi); i += len + 8 + Math.floor(hash(i + n) * 30); }
    }
  }

  // what stands against the wall. It shares the wall's depth, so nothing ever
  // slides over anything else: each thing has its own stretch of paper.
  const RACKS = [360, 940, 1372, 2450, 2900], CLOCKS = [620, 1512, 2660], TABLES = [800, 1710, 2120, 2790, 3260], SCONCES = [500, 1240, 1810, 2280, 2580, 3080, 3420];
  // pictures only where nothing tall stands: [where, wide]
  const PICTURES = [[150, 1], [545, 0], [722, 1], [812, 0], [1600, 0], [1710, 1], [1925, 0], [2035, 1], [2140, 0], [2360, 1], [2740, 0], [3010, 1], [3180, 0], [3340, 1], [3470, 0]];
  // when he lands on something: how long ago, or -1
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
  // coats swing when he goes by, and settle again
  const stirred = {};
  function stir(g, key, x) {
    const h = window.Level && !Level.story && Level.hero, t = g.time();
    let q = stirred[key];
    if (h) {
      const hx = h.x + h.w / 2 - g.cam().x, near = Math.abs(hx - x) < 22;
      if (near && !(q && q.near)) q = stirred[key] = { at: t, dir: h.facing || 1, near };
      else if (q) q.near = near;
    }
    if (!q) return 0;
    const u = t - q.at;
    return u >= 0 && u < 3 ? -q.dir * 0.2 * Math.exp(-u * 1.7) * Math.sin(u * 7) : 0;
  }

  // the wall behind it all: paper with a small sprig, a dado rail that goes down
  // with the stairs, panelling under it, pictures, and a tall window with the moon
  const WF = 0.4, WALL_W = Math.ceil(600 + (worldW - 480) * WF), WALL_H = Math.ceil(300 + (TALL - 270) * 0.4);
  const dado = X => { const wx = (X - 240) / WF + 240; return 146 + Math.max(0, Math.min(TALL - 270, stairY(wx) - 196)) * WF; };
  const smooth = X => { let s = 0; for (let k = -6; k <= 6; k++) s += dado(X + k * 14); return s / 13; };
  const wallArt = g => g.bake('l3-wall', WALL_W, WALL_H, p => {
    const d = p.ctx, gr = d.createLinearGradient(0, 0, 0, WALL_H);
    gr.addColorStop(0, '#1d2640'); gr.addColorStop(0.45, '#2a3656'); gr.addColorStop(1, '#202a46'); d.fillStyle = gr; d.fillRect(0, 0, WALL_W, WALL_H);
    for (let x = 0, i = 0; x < WALL_W; x += 34, i++) {
      p.box(x, 0, 12, WALL_H, 'rgba(120,140,200,0.09)'); p.box(x, 0, 1, WALL_H, 'rgba(160,180,230,0.10)'); p.box(x + 12, 0, 1, WALL_H, 'rgba(0,0,0,0.14)');
      for (let y = (i % 2) * 16 - 8; y < WALL_H; y += 32) {       // a sprig between the stripes
        const cx = x + 23;
        p.box(cx, y, 1, 10, 'rgba(140,170,170,0.22)'); p.box(cx - 3, y + 4, 3, 2, 'rgba(140,170,170,0.22)'); p.box(cx + 1, y + 6, 3, 2, 'rgba(140,170,170,0.22)');
        p.box(cx - 1, y - 2, 3, 3, 'rgba(216,186,160,0.28)'); p.box(cx - 3, y - 1, 2, 1, 'rgba(216,186,160,0.18)'); p.box(cx + 2, y - 1, 2, 1, 'rgba(216,186,160,0.18)');
      }
    }
    const pts = []; for (let X = 0; X <= WALL_W + 10; X += 10) pts.push([X, smooth(X)]);
    const band = (a, b, c) => p.poly([...pts.map(([x, y]) => [x, y + a]), ...[...pts].reverse().map(([x, y]) => [x, y + b])], c);
    band(0, 300, '#2a2030');
    for (let X = 10; X < WALL_W - 60; X += 74) {                  // raised panels
      const y0 = smooth(X) + 18, y1 = smooth(X + 58) + 18, P = (a, b, c, e, col) => p.poly([[X + a, y0 + b], [X + c, y1 + b], [X + c, y1 + e], [X + a, y0 + e]], col);
      P(0, 0, 58, 130, '#1c1522'); P(2, 2, 58, 130, '#4a3a4c'); P(2, 2, 56, 128, '#2e2334'); P(6, 8, 52, 122, '#332739');
      for (let k = 9; k < 50; k += 7) p.box(X + k, y0 + 12 + hash(X + k) * 20, 1, 40 + hash(k + X) * 50, hash(X * 3 + k) < 0.5 ? '#2a2031' : '#3c2e44');
    }
    band(-8, -5, '#574458'); band(-5, 3, '#43334a'); band(3, 6, '#1c1522'); band(6, 13, 'rgba(8,4,14,0.3)'); band(-11, -8, 'rgba(8,4,14,0.25)');

    // the tall window, the moon and its long light
    for (const col of [2420, 5700]) {
    const [wx, wy] = spot(col, WF, 24), arch = (x0, y0, w, h, c) => { p.disc(x0 + w / 2, y0 + w / 2, w / 2, c); p.box(x0, y0 + w / 2, w, h - w / 2, c); };
    p.poly([[wx - 30, wy + 140], [wx + 34, wy + 140], [wx - 40, wy + 330], [wx - 170, wy + 330]], 'rgba(160,180,255,0.07)');
    arch(wx - 46, wy - 8, 92, 164, '#151b30'); arch(wx - 42, wy - 4, 84, 156, '#4a4260'); arch(wx - 36, wy + 2, 72, 144, '#2a3a6c');
    d.save(); d.beginPath(); d.arc(wx, wy + 38, 36, Math.PI, 0); d.lineTo(wx + 36, wy + 146); d.lineTo(wx - 36, wy + 146); d.clip();
    const sky = d.createLinearGradient(0, wy, 0, wy + 146); sky.addColorStop(0, '#202c58'); sky.addColorStop(1, '#46588c'); d.fillStyle = sky; d.fillRect(wx - 36, wy, 72, 146);
    for (let i = 0; i < 20; i++) p.box(wx - 34 + hash(i) * 68, wy + 4 + hash(i + 9) * 90, 1, 1, '#d8deff');
    p.disc(wx + 14, wy + 36, 16, 'rgba(232,228,204,0.16)'); p.disc(wx + 14, wy + 36, 10, '#e8e4cc'); p.disc(wx + 11, wy + 33, 2, '#c8c4ac');
    p.poly([[wx - 36, wy + 146], [wx - 36, wy + 110], [wx - 22, wy + 96], [wx - 14, wy + 112], [wx - 4, wy + 104], [wx + 6, wy + 124], [wx + 36, wy + 112], [wx + 36, wy + 146]], '#141a30');
    d.restore();
    for (const k of [-13, 11]) { p.box(wx + k, wy + 6, 3, 140, '#4a4260'); p.box(wx + k, wy + 6, 1, 140, '#6a628a'); }
    for (const k of [44, 80, 114]) { p.box(wx - 36, wy + k, 72, 3, '#4a4260'); p.box(wx - 36, wy + k, 72, 1, '#6a628a'); }
    p.box(wx - 50, wy + 146, 100, 8, '#5a5070'); p.box(wx - 50, wy + 146, 100, 2, '#726890'); p.box(wx - 46, wy + 154, 92, 4, '#151b30');
    p.box(wx - 60, wy - 14, 120, 4, '#5a4626');
    for (const s of [-1, 1]) {
      const x = wx + s * 56;
      p.poly([[x, wy - 12], [x - s * 24, wy - 12], [x - s * 14, wy + 78], [x - s * 6, wy + 88], [x - s * 17, wy + 158], [x + s * 4, wy + 162]], '#3c2444');
      p.poly([[x - s * 7, wy - 12], [x - s * 13, wy - 12], [x - s * 5, wy + 84], [x - s * 5, wy + 156], [x - s * 1, wy + 158], [x - s * 1, wy + 80]], '#54345a');
      p.box(x - (s > 0 ? 10 : 0), wy + 82, 10, 5, '#8c6a2a');
    }
    }

    // framed pictures, hung by wires, each its own
    let n = -1;
    for (const [X, wide] of PICTURES) {
      n++;
      if (X > WALL_W - 40) continue;
      const big = !!wide, w = big ? 66 : 40, h = big ? 48 : 54, y = Math.round(smooth(X) - 118 - (n % 2) * 22), x = X - w / 2;
      d.strokeStyle = '#6a6070'; d.lineWidth = 1; d.beginPath(); d.moveTo(x + 8, y); d.lineTo(X, y - 14); d.lineTo(x + w - 8, y); d.stroke(); p.disc(X, y - 14, 2, '#8c6a2a');
      p.box(x + 4, y + 5, w, h, 'rgba(6,6,16,0.4)');
      p.box(x, y, w, h, '#5c4820'); p.box(x, y, w, 2, '#8a7036'); p.box(x, y, 2, h, '#7a622e'); p.box(x + w - 3, y, 3, h, '#3a2c14'); p.box(x, y + h - 3, w, 3, '#3a2c14'); p.box(x + 4, y + 4, w - 8, h - 8, '#8c7440'); p.box(x + 6, y + 6, w - 12, h - 12, '#2e4456');
      if (!big) { p.disc(X, y + h / 2, 13, '#8c8270'); p.disc(X + 1, y + h / 2 - 4, 6, '#3a3040'); p.poly([[X - 9, y + h / 2 + 9], [X - 4, y + h / 2 + 2], [X + 6, y + h / 2 + 2], [X + 10, y + h / 2 + 9]], '#3a3040'); }
      else if (n % 2) { p.box(x + 6, y + h - 18, w - 12, 12, '#243a4e'); for (let k = 10; k < w - 14; k += 9) p.box(x + k, y + h - 14 + (k % 2) * 3, 6, 1, '#5a7a90'); p.poly([[X - 14, y + h - 17], [X + 14, y + h - 17], [X + 9, y + h - 11], [X - 9, y + h - 11]], '#4a2e24'); p.poly([[X - 1, y + 9], [X - 1, y + h - 19], [X - 13, y + h - 19]], '#a8a08c'); p.poly([[X + 2, y + 13], [X + 2, y + h - 19], [X + 13, y + h - 19]], '#8c8472'); }
      else { p.poly([[x + 6, y + h - 6], [x + 6, y + 26], [x + 22, y + 15], [x + 34, y + 28], [x + 46, y + 18], [x + w - 6, y + 30], [x + w - 6, y + h - 6]], '#3c5a48'); p.poly([[x + 6, y + h - 6], [x + 6, y + 34], [x + 30, y + 30], [x + w - 6, y + h - 8]], '#2c4434'); p.disc(x + w - 17, y + 15, 4, '#d8d0b0'); }
    }
  });

  // the great landmark: a tall grandfather clock (its pendulum and hands are drawn live)
  const clockArt = g => g.bake('l3-clock', 80, 240, p => {
    const W = '#4a2c22', H = '#6c4432', S = '#2c1812';
    p.box(10, 232, 60, 8, S);
    grain(p, 12, 190, 56, 42, W, 3, H, S); p.box(12, 190, 3, 42, H); p.box(62, 190, 6, 42, S); p.box(20, 198, 40, 28, S); p.box(22, 200, 36, 24, W); p.box(10, 186, 60, 5, H); p.box(10, 191, 60, 2, S);
    grain(p, 20, 84, 40, 102, W, 9, H, S); p.box(20, 84, 3, 102, H); p.box(54, 84, 6, 102, S);
    p.box(26, 96, 28, 80, S); p.box(28, 98, 24, 76, '#151020'); p.disc(40, 98, 12, '#151020'); p.box(30, 100, 3, 70, 'rgba(170,190,240,0.10)');
    p.box(12, 78, 56, 6, H); p.box(12, 84, 56, 2, S);
    grain(p, 14, 24, 52, 54, W, 21, H, S); p.box(14, 24, 3, 54, H); p.box(60, 24, 6, 54, S);
    for (const x of [17, 59]) { p.box(x, 28, 4, 48, '#7a5a2a'); p.box(x, 28, 1, 48, '#a88640'); }
    p.disc(40, 50, 19, '#7a5a2a'); p.disc(40, 50, 17, '#a8883e'); p.disc(40, 50, 14, '#c8bc9a'); p.disc(37, 47, 8, '#d8cdae');
    for (let q = 0; q < 12; q++) p.box(39 + Math.cos(q * Math.PI / 6) * 11.5, 49 + Math.sin(q * Math.PI / 6) * 11.5, q % 3 ? 1 : 2, q % 3 ? 1 : 2, '#2a1a18');
    p.box(8, 18, 64, 7, H); p.box(8, 25, 64, 2, S);
    p.poly([[10, 18], [22, 6], [32, 12], [40, 2], [48, 12], [58, 6], [70, 18]], W); p.poly([[10, 18], [22, 6], [24, 8], [15, 18]], H); p.disc(40, 3, 3, '#a88640'); p.disc(12, 16, 3, '#a88640'); p.disc(68, 16, 3, '#a88640');
  });
  const COATS = [['#5a3a58', '#70506e', '#3e2840'], ['#3a5a6a', '#507484', '#283e4c'], ['#6a4a30', '#846244', '#4a3220']];
  const coatArt = (g, c) => g.bake(`l3-coat-${c}`, 56, 110, p => {
    const [m, l, s] = COATS[c];
    p.poly([[22, 6], [34, 6], [46, 16], [52, 66], [43, 68], [40, 40], [44, 104], [12, 104], [16, 40], [13, 68], [4, 66], [10, 16]], m);
    p.poly([[22, 6], [26, 7], [20, 30], [20, 104], [12, 104], [16, 40], [13, 68], [4, 66], [10, 16]], l);
    p.poly([[34, 8], [46, 16], [52, 66], [43, 68], [40, 40], [44, 104], [34, 104], [36, 40]], s);
    p.poly([[22, 6], [28, 34], [26, 6]], s); p.poly([[34, 6], [28, 34], [30, 6]], l); p.box(28, 34, 1, 70, s);
    for (let j = 42; j < 90; j += 14) p.box(31, j, 3, 3, '#c5a05a');
    p.box(15, 74, 10, 2, s); p.box(33, 74, 9, 2, s); p.box(12, 102, 32, 2, s); p.box(26, 0, 4, 7, '#c5912c');
  });
  const rackArt = g => g.bake('l3-rack', 160, 34, p => {
    grain(p, 4, 8, 150, 12, '#3d2a24', 5, '#54382c', '#2a1c18'); p.box(4, 8, 150, 2, '#54382c'); p.box(4, 20, 150, 4, 'rgba(6,4,14,0.4)');
    for (let k = 0; k < 3; k++) { p.box(28 + k * 48, 12, 4, 10, '#8c6a2a'); p.disc(30 + k * 48, 22, 3, '#c5912c'); }
    p.box(8, 1, 34, 8, '#2e3a4a'); p.box(16, -1, 18, 6, '#2e3a4a'); p.box(16, 3, 18, 2, '#7a3440'); p.box(8, 7, 34, 1, '#4a5a70');   // a hat
  });
  const tableArt = g => g.bake('l3-table', 100, 130, p => {       // a hall table with a vase and dry stalks
    p.ctx.strokeStyle = '#6a5a40'; p.ctx.lineWidth = 1;
    for (let i = 0; i < 7; i++) { const x = 24 + i * 9, y = 6 + Math.abs(3 - i) * 6; p.ctx.beginPath(); p.ctx.moveTo(50, 52); p.ctx.quadraticCurveTo(50, 30, x, y); p.ctx.stroke(); p.disc(x, y, 3, i % 2 ? '#8a5a3a' : '#7a6a44'); }
    p.disc(50, 58, 12, '#2f5a66'); p.box(45, 40, 10, 14, '#2f5a66'); p.box(43, 39, 14, 3, '#47747e'); p.disc(46, 54, 4, '#47747e'); p.disc(55, 62, 6, 'rgba(8,10,24,0.3)');
    grain(p, 8, 70, 84, 8, '#4a2c22', 8, '#6c4432', '#2c1812'); p.box(8, 70, 84, 2, '#6c4432'); p.box(12, 78, 76, 12, '#3a2019'); p.box(40, 80, 20, 8, '#2c1812'); p.disc(50, 84, 2, '#a88640');
    for (const x of [14, 80]) { p.box(x, 90, 6, 40, '#3a2019'); p.box(x, 90, 2, 40, '#5a3628'); p.box(x - 1, 104, 8, 4, '#4a2c22'); }
  });
  const sconceArt = g => g.bake('l3-sconce', 40, 50, p => {
    p.box(17, 22, 6, 24, '#6b521c'); p.disc(20, 44, 5, '#8c6a2a'); p.box(18, 14, 4, 10, '#c5912c'); p.box(14, 24, 12, 3, '#8c6a2a');
    p.box(15, 8, 10, 4, '#fff1b8');
    p.poly([[4, 20], [36, 20], [28, 2], [12, 2]], '#c8904e'); p.poly([[4, 20], [13, 20], [16, 2], [12, 2]], '#e8b86a'); p.poly([[28, 20], [36, 20], [28, 2], [24, 2]], '#9a6838'); p.box(4, 19, 32, 2, '#fff1b8');
  });

  // a flight of banisters for one step: turned balusters, a handrail, a newel post
  const bannisterArt = (g, w) => g.bake(`l3-rail-${w}`, w + 14, 68, p => {
    const b = 66;
    p.box(7, b - 3, w, 3, 'rgba(6,3,10,0.3)');
    for (let i = 10; i < w; i += 32) {
      const x = 7 + i;
      p.box(x, b - 40, 5, 40, '#452a22'); p.box(x, b - 40, 1, 40, '#7a5440'); p.box(x + 4, b - 40, 1, 40, '#2a1812');
      p.box(x - 1, b - 28, 7, 9, '#553427'); p.box(x - 1, b - 28, 2, 9, '#7a5440'); p.box(x + 4, b - 28, 2, 9, '#2a1812');
      p.box(x - 1, b - 8, 7, 8, '#3a231c'); p.box(x - 1, b - 36, 7, 2, '#5a3b2e');
      p.box(x + 4, b - 1, 7, 1, 'rgba(6,3,10,0.45)');
    }
    p.box(7, b - 46, w, 7, '#3d2820'); p.box(7, b - 45, w, 1, '#5e4032'); p.box(7, b - 40, w, 1, '#22140f');
    for (let i = 20; i < w - 20; i += 57) p.box(7 + i, b - 43, 20, 1, '#4e332a');
    p.box(3, b - 54, 10, 54, '#4e3026'); p.box(3, b - 54, 2, 54, '#76503c'); p.box(10, b - 54, 3, 54, '#2a1812'); p.box(2, b - 54, 12, 3, '#3a231c'); p.box(2, b - 14, 12, 3, '#3a231c'); p.disc(8, b - 58, 6, '#76503c'); p.disc(10, b - 56, 4, '#4e3026'); p.disc(6, b - 60, 2, '#a27a5a');
  });
  // a stair: the tread and its nosing, the carpet and its weave, a brass rod, the wood below
  const stairArt = (g, w, h) => g.bake(`l3-stair-${w}x${h}`, w + 2, h + 1, p => {
    const d = p.ctx;
    p.box(0, 0, w + 2, h + 1, '#14101e');
    grain(p, 1, 1, w, h, '#4e3229', w + h, '#5e3f32', '#412820');
    for (let x = 14; x < w - 40; x += 78) {                     // panels down the side of the stairs
      const top = 30, pw = Math.min(64, w - x - 8), ph = h - top - 10;
      if (ph < 14) continue;
      p.box(x, top, pw, ph, '#2a1913'); p.box(x + 2, top + 2, pw - 2, ph - 2, '#6e4a38'); p.box(x + 2, top + 2, pw - 4, ph - 4, '#3e2720'); grain(p, x + 6, top + 6, pw - 12, ph - 12, '#48302a', x + w, '#553a30', '#3a2620');
    }
    // the tread: a lit nosing that sticks out a little
    p.box(1, 1, w, 2, '#f0c488'); p.box(1, 3, w, 3, '#b07a4a'); p.box(1, 6, w, 2, '#6a442e'); p.box(1, 8, w, 3, 'rgba(8,3,6,0.55)');
    for (let i = 20; i < w; i += 46) p.box(i, 4, 14, 1, '#8a5c38');
    // the carpet, woven, over the top and hanging down the front
    const cx = 11, cw = w - 20;
    p.box(cx, 1, cw, 26, '#7e2e44'); p.box(cx, 27, cw, 1, '#3a1420');
    for (let y = 6; y < 26; y += 2) for (let i = (y % 4) / 2; i < cw - 1; i += 2) p.box(cx + i, y, 1, 1, i % 4 < 2 ? '#8e3a50' : '#6a2438');
    p.box(cx, 1, cw, 1, '#e07888'); p.box(cx, 2, cw, 2, '#b04a62'); p.box(cx, 4, cw, 1, '#8a3348'); p.box(cx, 6, cw, 2, 'rgba(8,3,6,0.45)');
    p.box(cx, 9, cw, 2, '#d9a84e'); p.box(cx, 23, cw, 1, '#d9a84e');
    for (let i = 12; i < cw - 8; i += 26) { p.poly([[cx + i, 12], [cx + i + 6, 17], [cx + i, 22], [cx + i - 6, 17]], '#b8863e'); p.poly([[cx + i, 14], [cx + i + 3, 17], [cx + i, 20], [cx + i - 3, 17]], '#4a1a2a'); p.box(cx + i + 12, 16, 2, 2, '#d9a84e'); }
    p.box(cx, 1, 2, 26, '#d9a84e'); p.box(cx + cw - 2, 1, 2, 26, '#a87c36');
    for (let i = 2; i < cw - 2; i += 4) p.box(cx + i, 27, 2, 3, '#a8884e');    // fringe
    // the brass rod that holds it
    p.box(5, 28, w - 8, 3, '#8c6a2a'); p.box(5, 28, w - 8, 1, '#e8c470'); p.disc(6, 29.5, 3, '#c5912c'); p.disc(w - 4, 29.5, 3, '#c5912c'); p.box(1, 32, w, 3, 'rgba(8,3,6,0.4)');
    p.box(1, 6, 3, h - 6, '#6a4636'); p.box(w - 3, 6, 4, h - 6, '#2a1913');
    const sh = d.createLinearGradient(0, 40, 0, Math.max(41, Math.min(h, 260))); sh.addColorStop(0, 'rgba(10,6,20,0)'); sh.addColorStop(1, 'rgba(10,6,20,0.6)'); d.fillStyle = sh; d.fillRect(1, 40, w, h - 40);
  });
  // the opening's little flight: four steps of one staircase, seen from the side
  const flightArt = g => g.bake('l3-flight', 140, 64, p => {
    const top = i => 26 + i * 7, foot = 60, x = i => 2 + i * 34;
    const shape = [[x(0), foot]];
    for (let i = 0; i < 4; i++) shape.push([x(i), top(i)], [x(i + 1), top(i)]);
    shape.push([x(4), foot]);
    p.poly(shape.map(([a, b], n) => [a + (n < 1 || n === 1 ? -1 : 0), b - (n && n < shape.length - 1 ? 1 : 0)]), '#14101e');
    p.poly(shape, '#4e3229');
    p.poly([[x(0), top(0) + 9], [x(4), top(3) + 9], [x(4), foot], [x(0), foot]], '#33201a');      // the string board
    p.poly([[x(0), top(0) + 9], [x(4), top(3) + 9], [x(4), top(3) + 11], [x(0), top(0) + 11]], '#6e4a38');
    for (let i = 0; i < 4; i++) {
      p.box(x(i) - 2, top(i), 37, 3, '#b07a4a'); p.box(x(i) - 2, top(i), 37, 1, '#f0c488'); p.box(x(i), top(i) + 3, 34, 2, '#2c1812');
      p.box(x(i) - 2, top(i) - 1, 32, 3, '#7e2e44'); p.box(x(i) - 2, top(i) - 1, 32, 1, '#e07888'); p.box(x(i) - 2, top(i) - 1, 3, 9, '#8e3a50'); p.box(x(i) - 2, top(i) - 1, 1, 9, '#e07888'); p.box(x(i) + 1, top(i) + 6, 4, 2, '#e8c470');
    }
    // banister: turned posts, a falling rail and a newel at the head
    for (let i = 0; i < 4; i++) { p.box(x(i) + 17, top(i) - 22, 3, 21, '#553427'); p.box(x(i) + 17, top(i) - 22, 1, 21, '#7a5440'); p.box(x(i) + 16, top(i) - 14, 5, 5, '#553427'); }
    p.poly([[x(0), top(0) - 27], [x(4), top(3) - 20], [x(4), top(3) - 15], [x(0), top(0) - 22]], '#3d2820');
    p.poly([[x(0), top(0) - 27], [x(4), top(3) - 20], [x(4), top(3) - 19], [x(0), top(0) - 26]], '#76503c');
    p.box(x(0) - 2, top(0) - 29, 7, 29, '#4e3026'); p.box(x(0) - 2, top(0) - 29, 2, 29, '#76503c'); p.disc(x(0) + 1.5, top(0) - 32, 4, '#76503c'); p.disc(x(0) + 0.5, top(0) - 33, 1.5, '#a27a5a');
  });
  // a print in its frame, come off the wall and wedged there: it tears loose under him
  const printArt = (g, w, h) => g.bake(`l3-print-${w}x${h}`, w + 4, h + 14, p => {
    p.poly([[14, 13], [w / 2, 2], [w - 10, 13]], '#8a8494'); p.box(1, 0, w + 2, h + 2, '#14101e'); p.box(2, 1, w, h, '#6b521c'); p.box(2, 1, w, 2, '#f3dc9a'); p.box(2, 3, w, 1, '#b8923e'); p.box(5, 5, w - 6, h - 6, '#46618a'); p.box(5, h - 3, w - 6, 2, '#2f4430');
    for (let i = 9; i < w - 8; i += 11) p.box(i, 5, 5, 2, '#8fa8cc'); for (const u of [4, w - 3]) p.disc(u, h / 2 + 1, 1.5, '#ffe9a8');
    p.poly([[w * 0.45, 5], [w * 0.5, h], [w * 0.55, 5]], '#14101e');
  });
  // the stair-gate: white-painted bars, rubbed at the corners, with a latch
  const gateArt = (g, w, h) => g.bake(`l3-gate-${w}x${h}`, w + 14, h + 2, p => {
    p.box(0, 0, w + 14, h + 2, '#14101e');
    p.box(1, 1, w + 12, h, '#5a5648'); for (const x of [1, 8, 15, 21]) { p.box(x, 1, 4, h, '#e8e0c8'); p.box(x, 1, 1, h, '#fffaf0'); p.box(x + 3, 1, 1, h, '#a89e84'); }
    for (const y of [1, h / 2 - 3, h - 8]) { p.box(1, y, w + 12, 8, '#e8e0c8'); p.box(1, y, w + 12, 2, '#fffaf0'); p.box(1, y + 6, w + 12, 2, '#a89e84'); }
    p.box(4, h / 2 + 8, 12, 14, '#14101e'); p.box(5, h / 2 + 9, 10, 12, '#c5912c'); p.box(5, h / 2 + 9, 10, 2, '#ffe08a'); p.box(9, h / 2 + 13, 2, 5, '#14101e');
    for (let i = 0; i < 9; i++) p.box(2 + hash(i) * (w + 8), 4 + hash(i + 30) * (h - 10), 2, 3, '#b8a888');
  });
  const matArt = (g, w, h) => g.bake(`l3-mat-${w}x${h}`, w + 8, h + 5, p => {
    p.box(3, 0, w + 2, h + 2, '#14101e'); p.box(4, 1, w, h, '#6a4a80');
    for (let y = 4; y < h; y += 2) for (let i = (y % 4) / 2; i < w; i += 3) p.box(4 + i, y, 1, 1, y % 4 ? '#7e5e94' : '#523866');
    p.box(4, 1, w, 2, '#d8bcec'); p.box(4, 3, w, 1, '#9a78b0'); p.box(4, h - 2, w, 3, '#46305a'); p.box(9, 5, w - 10, 1, '#d9a84e'); if (h > 9) p.box(9, h - 4, w - 10, 1, '#d9a84e');
    for (let j = 2; j < h; j += 3) { p.box(0, j, 3, 1, '#d9b870'); p.box(w + 5, j, 3, 1, '#d9b870'); }
    p.box(8, h + 2, w - 6, 3, 'rgba(8,4,14,0.3)');
  });

  Engine.run({
    n: 3, id: 'stairs', name: 'The Stairs', hint: 'marbles bounce', next: 'The Bathroom', onward: 'level4.html',
    tune: { bpm: 104, root: 52, prog: [0, -4, -5, -7], minor: true, wave: 'square', bass: [0, 2, 4, 6], a: [4, -1, 3, -1, 2, -1, 1, -1, 3, -1, 2, -1, 1, -1, 0, -1], b: [2, 2, -1, 3, 4, -1, 2, -1, 1, 1, -1, 2, 0, -1, -1, -1] },
    ambush: [
      { lo: d.x + 20, waves: [[['beetle', d.x + 420, d.y], ['moth', d.x + 300, d.y - 80]], [['cannon', d.x + 450, d.y], ['beetle', d.x + 60, d.y], ['beetle', d.x + 320, d.y]]] },
      { lo: m3.x + 50, waves: [[['owl', m3.x + 420, m3.y - 110], ['beetle', m3.x + 470, m3.y]], [['cannon', m3.x + 90, m3.y], ['cannon', m3.x + 480, m3.y]], [['beetle', m3.x + 110, m3.y], ['moth', m3.x + 260, m3.y - 110], ['beetle', m3.x + 460, m3.y]]] },
    ],
    world: { w: arena + 590, h: TALL }, floor: TALL - 2, noGround: true, softFall: true, start: [60, 190],
    solids, movers, flags, keys, toys, hazards, secrets, secretName: 'glass marbles', secretColour: '#8fe0ff',
    pits, gates, bells, brittle, tips, friend: lost, forks: [fork], crumbs: ['#b8923e', '#46618a', '#e8e0c8'],
    // the set piece: a great marble comes down the stairs behind him
    chase: { from: h.x + 60, to: hall.x + 40, speed: 176, lead: 150 },
    gun: { kind: 'marble', rate: 0.3, clip: 14, speed: 250 },
    physics: {},
    kinds: {
      cannon: toyKind('cannon', 'walker', { hp: 4, still: true, arc: true }),
      beetle: toyKind('beetle', 'charger', { hp: 2 }),
      moth: toyKind('moth', 'flyer', { bite: 12 }), owl: toyKind('owl', 'flyer', { hp: 2 }),
    },
    boss: {
      mark: 'marble', rage: { shed: true, say: 'ITS MARBLES SHAKE LOOSE' },
      base: 'roll', trick: 'bounce', enter: 'roll', summon: 'beetle', name: 'The Marble Drum', speed: 190, fall: 'spill', cry: [90, 60, 0.7, 'square'], at: [arena + 440, floor - 56], w: 56, h: 56, hp: 20, sting: 0.75, markAt: 0.72, keep: 0.15, arena, floor,
      draw(g, k) {
        const ready = k.mode === 'aim', hit = k.mode === 'strike', dazed = k.mode === 'stuck';
        const a = hit ? k.t * 14 : ready ? k.t * 3 : k.t, red = k.flash ? '#fff' : '#a8433a';
        g.ctx.save();
        if (ready) g.ctx.rotate(0.22 + Math.sin(k.t * 22) * 0.1);                                   // rocks back before it rolls
        if (dazed) { g.ctx.translate(0, 29); g.ctx.rotate(Math.sin(k.t * 7) * 0.22); g.ctx.scale(1, 0.84 + Math.sin(k.t * 14) * 0.07); g.ctx.translate(0, -29); }   // a dropped coin
        if (hit) for (let i = 0; i < 3; i++) g.box(30 + i * 5, -16 + i * 14, 18, 2, 'rgba(230,240,255,0.6)');
        { const w = 2 + Math.abs(Math.cos(k.turn)) * 8, y = -30 - (k.wear > 0.5 ? Math.abs(Math.sin(k.turn * 2)) * 3 : 0);       // its key: the weaker, the faster
          g.box(-3, y - 6, 6, 10, '#14101e'); g.box(-2, y - 6, 4, 9, '#c5912c'); g.box(-w - 2, y - 15, w * 2 + 4, 10, '#14101e'); g.box(-w - 1, y - 14, w, 8, '#ffd36e'); g.box(1, y - 14, w, 8, '#ffd36e'); }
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
      // a little flight of the same stairs, going down to where he stands
      const u = Math.max(0, t - 1.6), x0 = Math.round(g.View.w * 0.42), top = i => s.STAGE - 34 + i * 7;
      g.image(flightArt(g), x0 - 2, s.STAGE - 60);
      for (let x = s.x + 30; x < x0 + 142; x += 6) if (x >= x0 - 6) g.box(x, s.STAGE - 2 + Math.sin(x / 15 + t * 3) * 1.5, 4, 1, '#dfe3ea');   // the thread, over it
      if (u < 2.9) {                                        // the marble: off the top step, down one at a time, and away
        const x = x0 + 8 + u * 52, step = Math.min(4, Math.floor((x - x0) / 34)), hop = Math.abs(Math.sin(u * Math.PI * 52 / 34)) * 14 * (1 - u / 4);
        const y = (step < 4 ? top(step) : s.STAGE) - 6 - hop;
        g.disc(x, y, 7, '#14101e'); g.disc(x, y, 6, '#3f8ac9'); g.disc(x - 2, y - 2, 2, '#eafaff');
      }
    },
    intro: ['The door is open a crack. The stairs go down into the dark.', 'He fills his pockets with marbles.', 'They arc, they bounce, and they hit hard.'],
    outro: ['The drum rolls once more, and stops.', 'The thread turns at the bottom stair...', '...toward the sound of dripping water.'],
    backdrop(g) {
      const cam = g.cam(), t = g.time(), vw = g.View.w;
      g.sky('#24304a', '#141a2c');
      g.image(wallArt(g), -cam.x * WF, -cam.y * WF);
      // what stands against the wall: coats on hooks, the clocks, tables, lamps
      const at = (X, sy) => [Math.round(X - cam.x * WF), Math.round(spot((X - 240) / WF + 240, WF, sy)[1] - cam.y * WF)];
      const seen = (x, y, w = 100) => x > -w && x < vw + w && y > -260 && y < g.H + 60;
      for (const [n, X] of RACKS.entries()) {
        const [x, y] = at(X, 62);
        if (!seen(x, y)) continue;
        g.image(rackArt(g), x - 80, y - 12);
        for (let k = 0; k < 3; k++) {
          const c = (k + (n > 1 ? 1 : 0)) % 3, sw = Math.sin(t * 1.3 + k * 2.1 + X) * 0.035 + stir(g, n * 3 + k, x - 50 + k * 48);
          g.ctx.save(); g.ctx.translate(x - 50 + k * 48, y + 8); g.ctx.rotate(sw); g.image(coatArt(g, c), -28, -2); g.ctx.restore();
        }
      }
      for (const X of CLOCKS) {
        const [x, y] = at(X, 30);
        if (!seen(x, y)) continue;
        g.image(clockArt(g), x - 40, y);
        const sw = Math.sin(t * 2.6) * 0.13, px = x + Math.sin(sw) * 58, py = y + 100 + Math.cos(sw) * 58;
        g.ctx.strokeStyle = '#8c6a2a'; g.ctx.lineWidth = 2; g.ctx.beginPath(); g.ctx.moveTo(x, y + 100); g.ctx.lineTo(px, py); g.ctx.stroke();
        g.disc(px, py, 8, '#a8822e'); g.disc(px - 2, py - 2, 4, '#d8b860');
        const a = t * 0.1 - 1.2;
        g.ctx.strokeStyle = '#2a1a18'; g.ctx.lineWidth = 1.5; g.ctx.beginPath(); g.ctx.moveTo(x, y + 50); g.ctx.lineTo(x + Math.cos(a) * 11, y + 50 + Math.sin(a) * 11); g.ctx.moveTo(x, y + 50); g.ctx.lineTo(x - 6, y + 45); g.ctx.stroke(); g.disc(x, y + 50, 2, '#a88640');
      }
      for (const X of TABLES) { const [x, y] = at(X, 90); if (seen(x, y)) g.image(tableArt(g), x - 50, y); }
      for (const [i, X] of SCONCES.entries()) {
        const [x, y] = at(X, 60);
        if (!seen(x, y, 130)) continue;
        g.image(sconceArt(g), x - 20, y);
        const fl = i % 2 ? Math.sin(t * 11 + i) * 0.04 + (Math.sin(t * 2.3 + i * 5) > 0.95 ? -0.14 : 0) : Math.sin(t * 7 + i) * 0.02;
        g.lamp(x, y + 16, 110, '255,190,100', 0.4 + fl);
        // a moth that cannot leave the lamp alone
        const mx = x + Math.sin(t * 2.1 + i * 3) * 24 + Math.sin(t * 5.3) * 5, my = y + 6 + Math.cos(t * 3.2 + i) * 13, f = Math.sin(t * 30) > 0 ? 3 : 1;
        g.box(mx - f, my - 1, f, 2, '#d8ccb0'); g.box(mx + 1, my - 1, f, 2, '#d8ccb0'); g.box(mx, my - 1, 1, 3, '#4a3a34');
      }
      // eyes at a mouse hole in the panelling, now and then
      for (const X of [470, 1330, 2060, 2700, 3140]) {
        const [x] = at(X, 0), y = Math.round(smooth(X) + 100 - cam.y * WF);
        if (x < -20 || x > vw + 20) continue;
        g.disc(x, y, 7, '#0c0810'); g.box(x - 7, y, 15, 9, '#0c0810');
        const u = (t * 0.23 + X * 0.01) % 1;
        if (u < 0.4 && !(u > 0.2 && u < 0.23)) { g.box(x - 4, y + 2, 2, 2, '#ffd9a0'); g.box(x + 2, y + 2, 2, 2, '#ffd9a0'); }
      }
    },
    haze: 'rgba(10,12,34,0.2)',
    decor(g) {                                             // the banister that follows the stairs down, and what hangs beside it
      const cam = g.cam(), t = g.time();
      for (const s of solids) {
        if (s[4] !== 'stair') continue;
        const [wx, wy, w] = s;
        if (wx + w - cam.x < -20 || wx - cam.x > g.View.w + 20) continue;
        const y = wy - cam.y;
        g.image(bannisterArt(g, w), wx - cam.x - 7, y - 66);
        // a lamp standing on the newel post of each narrow step: it belongs to the banister
        if (w <= 180) { const px = wx - cam.x + 1; g.image(sconceArt(g), px - 20, y - 109); g.lamp(px, y - 90, 96, '255,190,100', 0.46 + Math.sin(t * 8 + wx) * 0.025); }
      }
    },
    drawSolid(g, s, x, y) {
      if (s.kind === 'print') { g.image(printArt(g, s.w, s.h), x - 2, y - 1); return; }
      if (s.kind === 'gate') { g.image(gateArt(g, s.w, s.h), x - 7, y - 1); return; }
      if (s.kind === 'mat') {                               // a mat gives under him: its top stays, the rest sags and springs back
        const u = sinceLanding(g, s), sag = u < 0 ? 0 : Math.round(4 * Math.exp(-u * 6) * Math.cos(u * 18)), art = matArt(g, s.w, s.h);
        g.ctx.drawImage(art, Math.round(x - 4), Math.round(y - 1), art.width, art.height + sag);
        if (u >= 0) for (let i = 0; i < 5; i++) g.box(x + 4 + i * (s.w - 8) / 4 + Math.sin(i * 7) * 3, y + s.h + 3 + u * (30 + i * 7 % 13), 1, 1, `rgba(233,221,192,${0.7 * (1 - u / 0.6)})`);
        return;
      }
      g.image(stairArt(g, s.w, Math.min(s.h, 600)), x - 1, y - 1);
    },
  });
})();
