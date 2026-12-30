'use strict';
/* Level 2 - The Bookcase. A climb, shelf by shelf, by moonlight. New: the
 * spring dash (jump again in the air), and dropping down through a shelf.
 * One ambush, one run under falling books, and three bookmarks really hidden:
 * behind a book that gives way, across a gap only the dash will cross, and
 * beneath a shelf. Boss: the brass owl. */
(() => {
  const solids = [], keys = [], flags = [], toys = [], hazards = [], secrets = [];
  const climb = (x, y, n, dir) => { for (let i = 0; i < n; i++) solids.push([x + dir * i * 96, y - i * 44, 62, 12, 'book']); };

  // tier 1: from the floor up to the first shelf
  climb(420, 636, 3, 1);
  solids.push([700, 504, 620, 12, 'shelf']);
  toys.push(['teeth', 820, 504], ['moth', 900, 440]);
  flags.push([730, 504]); keys.push([1100, 470]);
  solids.push([1292, 456, 18, 48, 'loose']); secrets.push([1295, 474]);          // 1: in the red book

  // tier 2: the books come down as he crosses
  climb(1390, 468, 3, 1);
  solids.push([1516, 300, 44, 12, 'book']); secrets.push([1532, 276]);           // 2: only the dash reaches it
  solids.push([1680, 336, 700, 12, 'shelf']);
  flags.push([1710, 336]); keys.push([1950, 300], [2330, 300]);
  for (let i = 0; i < 6; i++) hazards.push({ type: 'drop', x: 1790 + i * 80, y: 200, to: 336, period: 2.4, t: i * 0.55 });
  toys.push(['teeth', 2300, 336]);
  solids.push([2150, 408, 64, 12, 'book'], [2240, 372, 44, 12, 'book']); secrets.push([2162, 384]);   // 3: beneath the shelf

  // the long jump, and up to the top
  solids.push([2470, 336, 80, 12, 'book'], [2620, 292, 62, 12, 'book'], [2730, 248, 62, 12, 'book'], [2840, 204, 62, 12, 'book']);
  flags.push([2500, 336]);
  for (const [i, x, y] of [[0, 2651, 292], [1, 2761, 248], [2, 2871, 204]]) hazards.push({ type: 'drop', x, y: 60, to: y, period: 3, t: i });
  toys.push(['moth', 2560, 250], ['moth', 2780, 180]);
  solids.push([2950, 172, 750, 16, 'shelf']);
  flags.push([2975, 172]); keys.push([2660, 250], [3060, 136]); toys.push(['teeth', 3040, 172]);
  // an upper way over the first ambush, and a book that slides across the long jump
  solids.push([830, 456, 52, 12, 'book'], [920, 414, 52, 12, 'book'], [1120, 414, 62, 12, 'book']);
  keys.push([1146, 382]);
  const movers = [[1020, 414, 56, 12, 'book', 34, 0, 4], [2560, 262, 52, 12, 'book', 0, 40, 4.6], [2990, 112, 56, 12, 'book', 70, 0, 5.5]];

  const SPINES = ['#7a4a58', '#4a6282', '#5a7a50', '#8a7444', '#6a5480'];
  Engine.run({
    n: 2, id: 'bookcase', name: 'The Bookcase', hint: 'push down and jump to drop through', next: 'The Stairs', onward: 'level3.html', unlocks: true, keepFound: true,
    tune: { bpm: 112, root: 57, prog: [0, 5, -4, -2, 0, -7, -5, -2], minor: true, wave: 'triangle', bass: [0, 3, 4], a: [0, -1, 2, -1, 3, -1, 2, 1, 0, -1, 1, -1, 2, -1, -1, -1], b: [3, -1, 4, -1, 5, -1, 4, 3, 2, -1, 3, -1, 1, -1, -1, -1] },
    ambush: [
      { lo: 780, waves: [[['teeth', 1180, 504], ['moth', 1100, 420]], [['teeth', 800, 504], ['teeth', 1220, 504], ['moth', 950, 410]]] },
    ],
    world: { w: 3720, h: 720 }, floor: 680, start: [60, 680],
    gaps: [[760, 3720]], softFall: true,
    solids, movers, flags, keys, toys, hazards, secrets, secretName: 'bookmarks', secretColour: '#ff8a6e',
    physics: { extra: 'dash' },
    kinds: { teeth: toyKind('teeth', 'charger', { hp: 2 }), moth: toyKind('moth', 'flyer', { bite: 12 }) },
    boss: {
      base: 'slam', trick: 'books', enter: 'unfold', summon: 'moth', name: 'The Brass Owl', bite: 16, shot: 100, books: [[30], [-45, 45]], fall: 'fold', cry: [520, 260, 0.5, 'triangle'], at: [3548, 126], w: 52, h: 46, hp: 30, arena: 3130, floor: 172,
      draw(g, k) {
        const b = k.flash ? '#fff' : '#8a6a3a', l = k.flash ? '#fff' : '#c9a05a', ready = k.mode === 'aim', hit = k.mode === 'strike', dazed = k.mode === 'stuck';
        // ready: wings raised and shaking. striking: swept back. dazed: drooping
        const flap = ready ? -22 + Math.sin(k.t * 40) * 2 : hit ? 3 : dazed ? 22 : Math.sin(k.t * 6) * 4;
        g.ctx.save(); if (dazed) g.ctx.rotate(Math.sin(k.t * 5) * 0.16); if (hit) g.ctx.scale(1.1, 0.94);
        // wings of book pages
        for (const s of [-1, 1]) { g.poly([[s * 18, -8], [s * 46, -18 + flap], [s * 42, 4 + flap], [s * 34, 14], [s * 18, 12]], '#14101e'); for (let i = 0; i < 4; i++) g.poly([[s * 19, -6 + i * 5], [s * 43, -14 + flap + i * 6], [s * 40, -10 + flap + i * 6], [s * 19, -3 + i * 5]], i % 2 ? '#d8ccae' : '#f1e3bc'); }
        g.disc(0, 4, 23, '#14101e'); g.disc(0, 4, 21, b); g.box(-13, 6, 26, 16, l);
        for (let i = 0; i < 4; i++) g.box(-11 + i * 6, 9 + (i % 2) * 4, 3, 3, b);
        g.poly([[-19, -10], [-20, -28], [-8, -17]], '#14101e'); g.poly([[19, -10], [20, -28], [8, -17]], '#14101e');
        for (const x of [-9, 9]) { g.disc(x, -6, 9, '#14101e'); g.disc(x, -6, 8, '#f1e3bc'); if (dazed) { const a = k.t * 9 * Math.sign(x); g.box(x - 1 + Math.cos(a) * 4, -7 + Math.sin(a) * 4, 3, 3, '#46202a'); g.box(x - 1 - Math.cos(a) * 2, -7 - Math.sin(a) * 2, 2, 2, '#46202a'); } else g.disc(x, -6, ready ? 6 : 4, k.lit ? '#ff3348' : '#46202a'); }
        if (ready || hit) for (const s of [-1, 1]) g.poly([[s * 2, -13], [s * 19, -21], [s * 19, -17], [s * 2, -10]], '#14101e');
        g.poly([[-4, 1], [4, 1], [0, 9]], '#ffb52e');
        g.box(-2, -34, 4, 9, '#c5912c'); g.box(-8, -39, 7, 6, '#ffd36e'); g.box(1, -39, 7, 6, '#ffd36e');
        g.ctx.restore();
      },
    },
    exit: 'door', openExit: 'up', storyGround: 'shelf', motes: 'rgba(255,220,170,0.35)',
    event(g, t, s) {                                       // a book draws itself out, and falls
      const x = g.View.w * 0.56, u = Math.max(0, t - 2);
      for (let i = 0; i < 7; i++) if (i !== 3) g.box(x + i * 13, s.STAGE - 90 - (i % 3) * 6, 11, 46 + (i % 3) * 6, SPINES[i % 5]);
      g.box(x - 6, s.STAGE - 44, 104, 5, '#8a5a32');
      g.ctx.save(); g.ctx.translate(x + 45, s.STAGE - 68 + Math.max(0, u - 0.9) ** 2 * 120); g.ctx.rotate(Math.min(1.4, Math.max(0, u - 0.7) * 2));
      g.box(-6, -24 + Math.min(6, u * 8), 11, 48, '#c0473c'); g.ctx.restore();
    },
    intro: ['The thread climbs the bookcase.', 'Somewhere up there, something is turning the pages.', 'His spring has a new trick: press jump again in the air.'],
    outro: ['The owl\u2019s eyes go dark.', 'The thread slips under the door...', '...and away down the stairs.'],
    drawDrop(g, x, y) { g.box(x - 8, y - 6, 16, 12, '#14101e'); g.box(x - 7, y - 5, 14, 10, '#b0473c'); g.box(x - 7, y + 3, 14, 2, '#f1e3bc'); },
    backdrop(g) {
      const cam = g.cam(), t = g.time(), box = g.box;
      g.sky('#1c1826', '#120e18');
      // far: the room beyond, with the moon in its window
      g.every(760, 0.12, x => {
        const y = 190 - cam.y * 0.12;
        box(x + 120, y - 120, 96, 130, '#2a2236'); box(x + 126, y - 114, 84, 118, '#26325e'); g.disc(x + 182, y - 84, 13, '#e8e4cc');
        box(x + 166, y - 114, 4, 118, '#2a2236'); box(x + 126, y - 58, 84, 4, '#2a2236');
        g.poly([[x + 126, y + 4], [x + 210, y + 4], [x + 120, y + 190], [x - 20, y + 190]], 'rgba(150,170,255,0.06)');
      });
      // middle: the back of the case, kept dim so the shelves he stands on read first
      for (let row = 0; row < 9; row++) {
        const y = row * 92 - cam.y * 0.5;
        if (y < -92 || y > g.H) continue;
        box(0, y + 80, g.View.w, 6, '#33221c');
        g.every(17, 0.5, (x, i) => {
          const n = (i * 7 + row * 5) % 13;
          if (n > 9 || (i + row * 3) % 17 < 4) return;          // gaps let the room show
          const h = 34 + n * 4, c = ['#3a2630', '#24324a', '#2c3a28', '#46381f', '#342a4a'][(i + row) % 5];
          box(x, y + 80 - h, 14, h, c); box(x, y + 80 - h, 2, h, '#ffffff10'); box(x + 3, y + 86 - h, 8, 2, '#8a7a5a66');
        });
        // things kept on the shelves
        g.every(430, 0.5, (x, i) => {
          const k = (i + row) % 3, by = y + 80;
          if (k === 0) { g.disc(x + 30, by - 24, 16, '#2f4a5a'); g.disc(x + 25, by - 28, 6, '#4a6a50'); box(x + 28, by - 8, 4, 8, '#6b521c'); box(x + 18, by - 2, 24, 2, '#6b521c'); }
          else if (k === 1) { box(x + 12, by - 42, 36, 42, '#4a2e22'); g.disc(x + 30, by - 27, 11, '#c9b894'); const a = t * 0.2 + i; box(x + 30, by - 28, Math.cos(a) * 8 + 1, 2, '#2a1a18'); box(x + 30, by - 34, 2, 7, '#2a1a18'); }
          else { box(x + 14, by - 38, 34, 38, '#6b521c'); box(x + 18, by - 34, 26, 30, '#3a3050'); g.disc(x + 31, by - 22, 6, '#8a7a9a'); box(x + 24, by - 16, 14, 10, '#8a7a9a'); }
        });
      }
      // lamps left burning on the near shelves, and toys that have not woken
      g.every(690, 0.72, (x, i) => {
        const y = 470 - (i % 3) * 150 - cam.y * 0.72;
        if (y < -60 || y > g.H + 40) return;
        box(x, y, 120, 5, '#4a2f20');
        if (i % 2) { g.poly([[x + 24, y - 34], [x + 50, y - 34], [x + 44, y - 18], [x + 30, y - 18]], '#c98a4a'); box(x + 36, y - 18, 3, 18, '#6b521c'); g.box(x + 31, y - 20, 13, 3, '#fff1b8'); g.lamp(x + 37, y - 18, 86, '255,190,100', 0.42); }
        else { g.disc(x + 70, y - 22, 9, '#5a4a6a'); box(x + 62, y - 15, 16, 15, '#5a4a6a'); box(x + 66, y - 24, 3, 3, '#1c1826'); box(x + 73, y - 24, 3, 3, '#1c1826'); }
      });
      // water light moving on the wood: something lies behind this part of the case
      const wx = 1500 - cam.x, wy = 340 - cam.y;
      if (wx > -160 && wx < g.View.w + 60) for (let i = 0; i < 7; i++) box(wx + Math.sin(t * 1.3 + i * 1.7) * 22 + i * 9, wy - 30 + i * 11, 26, 2, 'rgba(120,220,255,0.17)');
      // one warm lamp
      const lx = g.View.w * 0.8, gr = g.ctx.createRadialGradient(lx, 30, 10, lx, 30, 230);
      gr.addColorStop(0, 'rgba(255,196,110,0.20)'); gr.addColorStop(1, 'rgba(255,196,110,0)'); g.ctx.fillStyle = gr; g.ctx.fillRect(0, 0, g.View.w, g.H);
    },
    front(g) {
      g.every(640, 1.3, x => { const y = g.H - 8; g.box(x, y - 34, 9, 42, '#0b0810cc'); g.box(x - 6, y, 22, 8, '#0b0810cc'); g.disc(x + 4, y - 40 + Math.sin(g.time() * 7 + x) * 0.6, 3, 'rgba(255,190,90,0.85)'); });
    },
    haze: 'rgba(16,10,30,0.22)',
    decor(g) {                                             // bookends, frames and a brass lamp on the shelves themselves
    const cam = g.cam(), t = g.time(), box = g.box, each = (gap, at, fn) => { for (let n = Math.floor((cam.x - at - 260) / gap); n * gap + at - cam.x < g.View.w + 60; n++) if (n >= 0) fn(n * gap + at - cam.x, n); };
    for (const [wx, wy] of [[760, 504], [1080, 504], [1760, 336], [2100, 336], [3010, 172], [3420, 172], [3640, 172], [120, 680], [1000, 680], [1900, 680]]) {
      const x = wx - cam.x, y = wy - cam.y, k = (wx / 10 | 0) % 3;
      if (x < -90 || x > g.View.w + 60 || y < -10 || y > g.H + 90) continue;
      if (k === 0) { box(x, y - 58, 44, 58, '#5a3c24'); box(x + 4, y - 54, 36, 46, '#c9a86a'); g.disc(x + 22, y - 36, 9, '#6a4a5a'); box(x + 13, y - 26, 18, 18, '#6a4a5a'); }
      else if (k === 1) { g.lamp(x + 17, y - 34, 96, '255,190,100', 0.5); box(x + 6, y - 4, 22, 4, '#8a6a2a'); box(x + 15, y - 34, 3, 30, '#c5912c'); g.poly([[x + 2, y - 34], [x + 32, y - 34], [x + 25, y - 54], [x + 9, y - 54]], '#d99a5a'); }
      else { for (let i = 0; i < 5; i++) { const h = 30 + (i * 13) % 20; box(x + i * 11, y - h, 10, h, ['#6a3a44', '#3a4a6a', '#48603e', '#7a6434', '#54456a'][i]); box(x + i * 11 + 2, y - h + 5, 6, 2, '#d9c58a'); } }
    }
  },
    drawSolid(g, s, x, y) {
      const box = g.box;
      if (s.kind === 'stack') { for (let j = 0; j < s.h; j += 20) { box(x - 1, y + j, s.w + 2, 20, '#14101e'); box(x + (j / 20 % 2) * 3, y + j + 1, s.w - 3, 18, SPINES[(j / 20) % 5]); box(x + 6, y + j + 8, s.w - 16, 3, '#f1e3bc'); } return; }
      if (s.kind === 'ground') { box(x, y, s.w, s.h, '#3a241c'); box(x, y, s.w, 5, '#a8744a'); for (let i = 30; i < s.w; i += 90) box(x + i, y + 10, 40, 2, '#2a1812'); return; }
      box(x - 1, y - 1, s.w + 2, s.h + 2, '#14101e');
      if (s.kind === 'shelf') { box(x, y, s.w, s.h, '#8a5a32'); box(x, y, s.w, 3, '#f0b878'); for (let i = 20; i < s.w; i += 60) box(x + i, y + 7, 24, 2, '#5f3c22'); box(x, y + s.h + 1, s.w, 5, 'rgba(0,0,0,0.35)'); }
      else if (s.kind === 'loose') { box(x, y, s.w, s.h, '#c0473c'); box(x + 2, y + 5, s.w - 4, 3, '#ffd36e'); box(x + 2, y + s.h - 9, s.w - 4, 3, '#ffd36e'); if (s.hp < 3) box(x + 4, y + 12, 2, s.h - 24, '#14101e'); if (s.hp < 2) box(x + 10, y + 18, 2, s.h - 30, '#14101e'); }
      else { const c = ['#b0473c', '#3f6fa8', '#3f8a5a', '#c99a2e'][(s.x / 2 | 0) % 4]; box(x, y, s.w, s.h, c); box(x, y, s.w, 2, '#fff4d8'); box(x + 3, y + 5, s.w - 6, 4, '#f1e3bc'); box(x, y, 3, s.h, '#14101e66'); }
    },
  });
})();
