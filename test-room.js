// ============================================================================
//  test-room.js - the room behind the play (ROOM-PLAN.md)
//
//  The checks every stage of the room plan is held to. None of them can say
//  whether it looks like a bedroom - that is Fahad's eye at each gate. What
//  they can say:
//   - every toy, and the hero, still stands out from whatever is behind it,
//     at every place it can stand, from two cameras (the layers scroll);
//   - a frame is still cheap to draw;
//   - no layer ever shows its edge, anywhere the camera can go;
//   - the game plays exactly as it did: the room is drawing, never collision.
// ============================================================================

// WIND RUNS DOWN (excitement round 8) is a switch, on by default. This
// suite's checks measure the level as it was, so it holds the switch off
// while it runs and puts back what it found; a check of the drain sets it
// on itself.
function runRoomTests() {
  const keep = settings.drain, keepBoss = settings.boss; settings.drain = false; settings.boss = false;   // round 11: the carousel off, as the drain
  try { return runRoomTestsAsWas(); } finally { settings.drain = keep; settings.boss = keepBoss; }
}
function runRoomTestsAsWas() {
  const out = [];
  const rec = (area, name, pass, detail) => out.push({ area, name, pass, detail });
  const wasMuted = Sfx.muted; Sfx.muted = true;
  const NAMES = { t: 'rusty soldier', r: 'wind-up mouse', s: 'jack-in-the-box', hero: 'the hero' };

  // ---------------------------------------------------- standing out ------
  // The corpse check's measure (test-game.js), turned on the LIVING: each
  // pixel the thing draws against the mean of its own background
  // neighbourhood (7x7, wider for a pixel deep inside it; CIE76, separated
  // at dE 12), then the largest 4-connected lump of separated pixels as a
  // share of all it draws. A thing reads when a connected mass of it parts
  // from what is behind it.
  const toLab = (r, g, b) => {
    const f = v => { v /= 255; v = v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92; return v * 100; };
    const R = f(r), G = f(g), B = f(b);
    let X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 95.047, Y = (R * 0.2126 + G * 0.7152 + B * 0.0722) / 100,
        Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 108.883;
    const k = v => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
    X = k(X); Y = k(Y); Z = k(Z);
    return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
  };
  const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const mass = (bg, fg, RW, RH) => {
    const own = new Uint8Array(RW * RH), drawn = [];
    // More than two levels in some channel: the canvas paints the same
    // gradient a level apart from one draw to the next, and a frame-wide
    // one-level shimmer counted as the toy once made a jack 2,850 pixels big.
    const differs = k => Math.abs(bg[k] - fg[k]) > 2 || Math.abs(bg[k + 1] - fg[k + 1]) > 2 || Math.abs(bg[k + 2] - fg[k + 2]) > 2;
    for (let i = 0; i < RW * RH; i++) { if (differs(i * 4)) { own[i] = 1; drawn.push(i); } }
    if (!drawn.length) return { share: 0, drawn: 0 };
    const sep = new Uint8Array(RW * RH);
    for (const i of drawn) {
      const x = i % RW, y = (i / RW) | 0, k = i * 4;
      let r = 0, g = 0, b = 0, n = 0;
      for (let rad = 3; n === 0 && rad <= 12; rad++) {
        for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= RW || ny >= RH || own[ny * RW + nx]) continue;
          const j = (ny * RW + nx) * 4; r += bg[j]; g += bg[j + 1]; b += bg[j + 2]; n++;
        }
      }
      if (n && dE(toLab(fg[k], fg[k + 1], fg[k + 2]), toLab(r / n, g / n, b / n)) >= 12) sep[i] = 1;
    }
    const seen = new Uint8Array(RW * RH); let best = 0;
    for (const p of drawn) {
      if (!sep[p] || seen[p]) continue;
      const q = [p]; seen[p] = 1; let c = 0;
      while (q.length) {
        const u = q.pop(); c++;
        const ux = u % RW, uy = (u / RW) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = ux + dx, ny = uy + dy;
          if (nx < 0 || ny < 0 || nx >= RW || ny >= RH) continue;
          const v = ny * RW + nx;
          if (sep[v] && !seen[v]) { seen[v] = 1; q.push(v); }
        }
      }
      best = Math.max(best, c);
    }
    return { share: best / drawn.length, drawn: drawn.length };
  };
  // One thing, at one camera: the frame without it, then with it.
  const RW = 64, RH = 64;
  const shot = (who, x, y, camX, camY = 0) => {
    reset(); Fx.clear(); grace = 99;
    enemies.forEach(e => { e.alive = false; });
    pickups.forEach(p => { p.taken = true; });
    player.invuln = 0; player.x = -9999;                 // off the frame
    cam.x = camX; cam.y = camY; cam.look = 0;
    draw(); draw();                                      // the first draw after a reset can differ by a level
    const ox = Math.round(x - cam.x) - 20, oy = Math.round(y - cam.y) - 24;
    const bg = ctx.getImageData(ox, oy, RW, RH).data;
    // `who` is 'hero' or an enemy's INDEX: reset() above rebuilt the list.
    if (who === 'hero') { player.x = x; player.y = y; } else { enemies[who].alive = true; }
    draw();
    const fg = ctx.getImageData(ox, oy, RW, RH).data;
    return mass(bg, fg, RW, RH);
  };
  // Two cameras half a stripe of the old wallpaper apart (and a different
  // slice of every scrolling layer); the worse counts.
  // Up on the furniture (stage R3b's gate), also two cameras in y: his feet
  // at each end of the band the camera holds them in, 120 and 300 px down.
  const worst = (who, x, y, ys = [0]) => {
    const c1 = Math.max(0, Math.min(WORLD_W - W, x - 200));
    const c2 = c1 >= 128 ? c1 - 128 : c1 + 128;
    let best = null;
    for (const cy of ys) for (const cx of [c1, c2]) { const m = shot(who, x, y, cx, cy); if (!best || m.share < best.share) best = m; }
    return best;
  };
  const rows = [];
  try {
    reset();
    const spawns = enemies.map((e, i) => ({ i, kind: e.kind, x: e.x, y: e.y }));
    for (const sp of spawns) {
      // A toy up on the furniture (excitement round 2's desk mouse) is seen
      // from the cameras the hero is seen from up there; on the floor, the
      // floor's camera. At camera 0 the desk is off the frame, and a toy
      // there measured 0 of 0 pixels.
      const feet = sp.y + enemies[sp.i].h;
      const m = worst(sp.i, sp.x, sp.y, feet < 0 ? [feet - 300, feet - 120] : [0]);
      rows.push({ who: NAMES[sp.kind], at: Math.round(sp.x / TILE), share: m.share, drawn: m.drawn });
    }
    // The hero, standing on the floor at the middle of every section of the
    // level, every 20 columns.
    for (let c = 6; c < COLS - 4; c += 20) {
      if (!solidTile(tileAt(c, GROUND_ROW)) || solidTile(tileAt(c, GROUND_ROW - 1))) continue;
      const m = worst('hero', c * TILE, GROUND_ROW * TILE - Soldier.box.h);
      rows.push({ who: NAMES.hero, at: c, share: m.share, drawn: m.drawn });
    }
    // THE HERO ON THE DESK AND CHAIR (stage R3b): every surface above the
    // floor he can stand on, every third column - the rung, the seat, the
    // desk top, the ruler, the books, the glass.
    for (let c = 0; c < COLS; c += 1) for (let r = -UPPER; r < GROUND_ROW - 1; r++) {
      const ch = tileAt(c, r), up = tileAt(c, r - 1);
      if (!'DzKncgu'.includes(ch) || up !== '.' || tileAt(c, r - 2) !== '.') continue;   // the desk and chair's own surfaces
      if (c % 3 !== 0 && !'gn'.includes(ch)) continue;
      const feet = r * TILE, y = feet - Soldier.box.h;
      const m = worst('hero', c * TILE, y, [feet - 300, feet - 120]);
      rows.push({ who: NAMES.hero, at: `${c} row ${r} (${ch})`, share: m.share, drawn: m.drawn, up: true });
    }
  } finally { reset(); }
  // 70%, not the corpse check's 50%. These are the LIVING, which the game
  // asks you to read in a hurry. Measured: on the old striped wall every one
  // scored 76% or more, on stage R1's room 79% or more; a skirting board
  // painted in the rusty soldier's own body colour takes him to 52-57%, and
  // at 50% that passed. A corpse can be fainter than the toy it was.
  const faint = rows.filter(r => r.share < 0.7);
  const low = rows.reduce((a, r) => (r.share < a.share ? r : a));
  rec('readable', 'every toy and the hero parts from what is behind it, everywhere it stands - the desk and chair included',
      rows.length > 10 && rows.filter(r => r.up).length >= 15 && faint.length === 0 && rows.every(r => r.drawn > 0),
      `${rows.length} places; worst ${low.who} at col ${low.at}, ${(low.share * 100).toFixed(0)}% of ${low.drawn} pixels — ` +
      rows.map(r => `${r.who}@${r.at} ${(r.share * 100).toFixed(0)}%`).join(', ') +
      (faint.length ? ` — FAINT: ${faint.map(r => `${r.who}@${r.at}`).join(', ')}` : ''));

  // ------------------------------------------------- the desk lamp (R3b) --
  // No jack stands in the desk lamp's light: a jack's brass warning reads by
  // its contrast, and a warm glow behind it would turn that round.
  {
    reset(); const L = deskLampAt();
    const near = L ? enemies.filter(e => e.kind === 's' && Math.hypot(cx(e) - L.x, cy(e) - (L.shadeB + 6)) < DESK_LAMP.glow + 40) : [];
    rec('lamp', 'the desk lamp stands on the desk, its whole shade on screen with him there, and no jack is in its light',
        !!L && near.length === 0 && L.base - L.shadeB + DESK_LAMP.sh < 110,
        L ? `lamp at col ${DESK_LAMP.col}, ${L.base - L.shadeB + DESK_LAMP.sh}px tall above the desk; glow ${DESK_LAMP.glow}px; ` +
            `nearest jack ${Math.round(Math.min(...enemies.filter(e => e.kind === 's').map(e => Math.hypot(cx(e) - L.x, cy(e) - (L.shadeB + 6)))))}px away` : 'no lamp on a desk');
  }

  // ------------------------------------------------------- the edges ------
  // Every camera position the game can reach, every 7 pixels: each layer's
  // slice must lie inside the layer, and the clamp that keeps it there must
  // never have to act - a clamp that acts is a layer too short, and the
  // parallax freezing against the end of the room.
  {
    reset(); draw();
    const L = roomLayers.layers.map(l => [l.name, l.canvas, l.f]);
    const bad = [];
    for (let cx = 0; cx <= WORLD_W - W; cx += 7) {
      for (const [name, layer, f] of L) {
        const want = Math.round(cx * f);
        if (want < 0 || want + W > layer.width) { bad.push(`${name} at camera ${cx}`); break; }
      }
      if (bad.length > 3) break;
    }
    rec('edges', 'no room layer shows its edge anywhere the camera can go', bad.length === 0,
        L.map(([n, l, f]) => `${n} ${l.width}px at ${f}`).join(', ') + `; camera 0-${WORLD_W - W}` + (bad.length ? ' — PAST THE EDGE: ' + bad.join(', ') : ''));
  }

  // ----------------------------------------------------- baked, once ------
  // The room is built when it is first drawn and never again: a hundred
  // frames, across a reset and a camera sweep, call Room.build zero times.
  {
    reset(); draw();
    const real = Room.build; let builds = 0;
    Room.build = function () { builds++; return real.apply(this, arguments); };
    try { for (let i = 0; i < 100; i++) { if (i === 50) reset(); cam.x = (i * 37) % (WORLD_W - W); draw(); } }
    finally { Room.build = real; reset(); }
    rec('baked', 'the room is built once, not per frame', builds === 0, `${builds} builds in 100 frames after the first`);
  }

  // -------------------------------------------------------- the cost ------
  // What the ROOM costs a frame, timed on a FRESH canvas of the game's size.
  // Not on the game's own: by the time this suite runs, earlier suites have
  // read that canvas back thousands of times, and the browser moves a canvas
  // read that often off the GPU - draw() then measured 9-23 ms there, against
  // 0.15-0.24 ms on a page that had read nothing back. The game itself never
  // reads its canvas. Script time only, five places along the level.
  {
    reset(); draw();
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    const t = [];
    for (const col of [10, 60, 110, 150, 200]) {
      const cx = Math.max(0, Math.min(WORLD_W - W, col * TILE - 260));
      const one = () => { for (const l of roomLayers.layers) g.drawImage(l.canvas, Math.round(cx * l.f), 0, W, H, 0, 0, W, H); };
      one();
      const a = performance.now(); for (let i = 0; i < 200; i++) one(); t.push((performance.now() - a) / 200);
    }
    rec('cost', 'the room costs a frame well under 1 ms of script, all along the level', Math.max(...t) < 1,
        t.map(v => v.toFixed(3) + 'ms').join(', ') + ` (${roomLayers.layers.length} layer blits, on a fresh canvas)`);
  }

  // ------------------------------------------------------- coverage -------
  // NO BARE STRETCH OF WALL (ROOM-PLAN.md, R1b's gate). The camera crosses
  // the level 8 px at a time; at each place, the share of the screen's
  // width some landmark covers, from the extents room.js records as it
  // draws them, each moved by its own layer's parallax. A place is "bare"
  // under a tenth of the screen. At most 1% of places may be bare, and no run
  // of them wider than one screen. The share is the bar that bites: the
  // camera stops at the level's end, so a bare arena is only ever a 280 px
  // run - a check on the run alone passed with the arena's landmarks taken
  // out (7.4% bare). Review 1 of the room plan measured R1 at 5%, all at the
  // toy-box arena (cols 194-204).
  {
    reset(); draw();
    const fOf = Object.assign({ play: 1 }, Object.fromEntries(roomLayers.layers.map(l => [l.name, l.f])));
    let bare = 0, n = 0, run = 0, longest = 0, longestAt = 0, runFrom = 0;
    for (let cx = 0; cx <= WORLD_W - W; cx += 8) {
      const spans = roomLayers.marks.map(m => [Math.max(0, m.x0 - cx * fOf[m.layer]), Math.min(W, m.x1 - cx * fOf[m.layer])])
        .filter(([a, b]) => b > a).sort((p, q) => p[0] - q[0]);
      let cover = 0, end = -1;
      for (const [a, b] of spans) { if (b > end) { cover += b - Math.max(a, end); end = b; } }
      n++;
      if (cover / W < 0.1) { bare++; if (run === 0) runFrom = cx; run += 8; if (run > longest) { longest = run; longestAt = runFrom; } }
      else run = 0;
    }
    rec('coverage', 'no more than 1% of the room is bare wall, and no bare stretch is a screen wide', bare / n <= 0.01 && longest <= W,
        `${roomLayers.marks.length} landmarks; ${(bare / n * 100).toFixed(1)}% of camera places under a tenth covered; ` +
        `longest bare run ${longest}px` + (longest ? ` from camera x ${longestAt} (col ${Math.round((longestAt + 260) / TILE)})` : ''));
  }


  // ------------------------------------------- the play layer (stage R2) --
  // THE RUG: under cols ${RUG.c0}-${RUG.c1} the floor's top course is cool
  // (blue over red), outside it warm - and the rusty soldier standing on it
  // parts from it further than he would from the bare boards, which is what
  // it is there for (ROOM-PLAN R2, item 5). His boots are read off the
  // canvas: the frame with him, against the frame with him moved away.
  {
    const px = (x, y) => { const d = ctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]]; };
    const course = c => { reset(); cam.x = Math.max(0, c * TILE - 200); cam.y = 0; player.x = -9999; enemies.forEach(e => { e.alive = false; }); draw();
      return px(Math.round(c * TILE + 10 - cam.x), GROUND_ROW * TILE + 5); };
    // The plan's columns, written here, not read back from the game: a check
    // that asks the rug where it is agrees with any rug.
    const P0 = 65, P1 = 166;
    const edges = [P0 - 1, P0, P1, P1 + 1].map(course);
    const cool = p => p[2] > p[0], warm = p => p[0] > p[2];
    // The rusty soldier on the rug: his lowest drawn rows, as Lab, against
    // the rug's face and the oak's.
    reset();
    const e = enemies.find(t => t.kind === 't' && t.x >= P0 * TILE && t.x <= P1 * TILE);
    let gain = null;
    if (e) {
      enemies.forEach(t => { if (t !== e) t.alive = false; }); player.x = -9999;
      cam.x = Math.max(0, e.x - 200); cam.y = 0; e.wind = 0;
      const box = { x: Math.round(e.x - cam.x) - 2, y: Math.round(e.y + e.h - 8), w: e.w + 4, h: 8 };
      draw(); const A = ctx.getImageData(box.x, box.y, box.w, box.h).data;
      const keep = e.x; e.x += 400; draw(); const B = ctx.getImageData(box.x, box.y, box.w, box.h).data; e.x = keep;
      const his = [];
      for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 24) his.push(toLab(A[i], A[i + 1], A[i + 2]));
      const hex = h => toLab(parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16));
      const meanD = ref => his.reduce((s, p) => s + dE(p, ref), 0) / Math.max(1, his.length);
      gain = { n: his.length, rug: meanD(hex(RUG.face)), oak: meanD(hex(OAK.face)) };
    }
    reset();
    rec('floor', 'the rug is cool and lies under its columns only, and the rusty soldier on it parts from it further than from bare boards',
        warm(edges[0]) && cool(edges[1]) && cool(edges[2]) && warm(edges[3]) && !!gain && gain.n > 10 && gain.rug > gain.oak,
        `top course at cols ${P0 - 1}/${P0}/${P1}/${P1 + 1}: ${edges.map(p => 'rgb(' + p.join(',') + ')').join(' ')}; ` +
        (gain ? `the rusty soldier at col ${Math.floor(e.x / TILE)}: ${gain.n} boot pixels, mean dE ${gain.rug.toFixed(1)} from the rug against ${gain.oak.toFixed(1)} from oak` : 'no rusty soldier on the rug'));
  }
  // THE ALPHABET BLOCKS: no vowel among their letters, so nothing spells a
  // word; no block shares its colour or its letter with the one beside it or
  // on it; no touching pair reads as a known abbreviation, either way round,
  // across or down (REVIEW-L1-R3, finding 3: "BJ", "DP", "XP" - the list is
  // written here, not read from the game); no row of blocks repeats another
  // letter for letter and paint for paint (finding 6); and none on the rug
  // is the blue one (finding 7).
  {
    const NOT = ['BJ', 'DP', 'XP', 'FB', 'FK', 'KK'];
    let pairs = 0; const same = [], reads = [], blueOnRug = [];
    const L = (c, r) => ABC_KEYS[blockLetter(c, r)];
    for (let c = 0; c < COLS; c++) for (let r = -UPPER; r < GROUND_ROW; r++) {
      if (tileAt(c, r) !== '#') continue;
      if (c >= 65 && c <= 166 && BLOCK_PAINT[blockColour(c, r)][0] === '#3f6fa8') blueOnRug.push(`${c},${r}`);
      for (const [dc, dr] of [[1, 0], [0, 1]]) {
        if (tileAt(c + dc, r + dr) !== '#' || r + dr >= GROUND_ROW) continue;
        pairs++;
        if (blockColour(c, r) === blockColour(c + dc, r + dr) || blockLetter(c, r) === blockLetter(c + dc, r + dr)) same.push(`${c},${r}`);
        const two = L(c, r) + L(c + dc, r + dr);
        if (NOT.includes(two) || NOT.includes(two[1] + two[0])) reads.push(`${two} at ${c},${r}`);
      }
    }
    const runs = new Map(), stamped = [];
    for (let r = -UPPER; r < GROUND_ROW; r++) for (let c = 0; c < COLS; c++) {
      if (tileAt(c, r) !== '#' || tileAt(c - 1, r) === '#' || tileAt(c + 1, r) !== '#') continue;
      let k = c, sig = ''; while (tileAt(k, r) === '#') { sig += L(k, r) + blockColour(k, r); k++; }
      if (runs.has(sig)) stamped.push(`cols ${runs.get(sig)} and ${c}`); else runs.set(sig, c);
    }
    const vowels = ABC_KEYS.filter(k => 'AEIOUY'.includes(k));
    rec('blocks', 'the alphabet blocks: no vowel, no neighbour alike, no pair that reads either way, no row stamped twice, none blue on the rug',
        vowels.length === 0 && pairs > 10 && same.length === 0 && reads.length === 0 && stamped.length === 0 && blueOnRug.length === 0,
        `letters ${ABC_KEYS.join('')}; ${pairs} touching pairs, ${same.length} alike, ${reads.length} reading as something${reads.length ? ' (' + reads.slice(0, 4).join(', ') + ')' : ''}; ` +
        `${runs.size} rows of two or more, stamped twice: ${stamped.join('; ') || 'none'}; blue on the rug: ${blueOnRug.join(' ') || 'none'}`);
  }
  // THE RUG'S FRINGES, both of them, on the canvas (finding 4: the right one
  // was painted over by the next board).
  {
    const fr = [];
    for (const fx of [65 * TILE - 2, 167 * TILE + 1]) {
      reset(); player.x = -9999; enemies.forEach(e => { e.alive = false; }); cam.x = Math.max(0, fx - 300); cam.y = 0; draw();
      const d = ctx.getImageData(Math.round(fx - cam.x), GROUND_ROW * TILE + 1, 1, 1).data;
      fr.push('#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join(''));
    }
    reset();
    rec('floor', 'the rug has its fringe at both ends',
        fr.every(h => h === RUG.fringe), `at the left end ${fr[0]}, at the right ${fr[1]} (fringe ${RUG.fringe})`);
  }
  // THE BOOK is drawn whole wherever the camera starts, inside it included:
  // its top cover runs unbroken from the screen's edge to its far end.
  {
    let c0 = -1, r0 = 0;
    for (let c = 0; c < COLS && c0 < 0; c++) for (let r = 0; r < GROUND_ROW; r++) if (tileAt(c, r) === 'B') { c0 = c; r0 = r; break; }
    let c1 = c0; while (tileAt(c1 + 1, r0) === 'B') c1++;
    const rows2 = [];
    for (const start of [c0 * TILE - 100, c0 * TILE + 50, (c0 + c1) / 2 * TILE]) {
      reset(); player.x = -9999; enemies.forEach(e => { e.alive = false; }); cam.x = start; cam.y = 0; draw();
      const from = Math.max(0, Math.round(c0 * TILE - cam.x)), to = Math.min(W, Math.round((c1 + 1) * TILE - cam.x));
      const d = ctx.getImageData(from, r0 * TILE + 1, to - from, 1).data;
      let reds = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > d[2 + i] + 30 && d[i] > d[i + 1] + 20) reds++;
      rows2.push({ start, span: to - from, reds });
    }
    // ...and what holds it up: its two stacks, every rectangle drawn for
    // them caught as it is drawn, are blocks at 0.6 (rule 7's depth) and go
    // from the floor to the book's underside with no gap (REVIEW-L1-R3,
    // findings 1 and 2).
    const rects = [], realFR = ctx.fillRect;
    ctx.fillRect = function (x, y, w, h) { rects.push({ x, y, w, h, c: ctx.fillStyle }); return realFR.apply(this, arguments); };
    try { reset(); cam.x = c0 * TILE - 100; drawBigBook(c0, r0); } finally { ctx.fillRect = realFR; }
    reset();
    let r1 = r0; while (tileAt(c0, r1 + 1) === 'B') r1++;
    const under = (r1 + 1) * TILE, floorY = GROUND_ROW * TILE;
    const stacks = rects.filter(q => q.y >= under - 1 && q.y < floorY && q.c === '#4a4c62');
    const xs = [...new Set(stacks.map(q => q.x))];
    const reach = xs.map(x => { const mine = stacks.filter(q => q.x === x); let y = floorY; for (const q of mine.sort((a, b) => b.y - a.y)) { if (q.y + q.h >= y) y = Math.min(y, q.y); } return y; });
    const sizes = [...new Set(stacks.filter(q => q.h === q.w).map(q => q.w))];
    rec('book', 'the bookcase is drawn as a whole book wherever the camera starts, and rests on two stacks of 0.6 blocks that reach its underside',
        c0 >= 0 && rows2.every(r => r.span > 0 && r.reds >= r.span - 2) && xs.length === 2 && reach.every(y => y <= under) && sizes.length === 1 && sizes[0] <= Math.round(TILE * 0.6),
        rows2.map(r => `camera at x ${r.start}: ${r.reds} of ${r.span} cover pixels`).join('; ') +
        `; stacks at x ${xs.join(', ')}, blocks ${sizes.join('/')}px (a play block is ${TILE}), reaching y ${reach.join(', ')} under the book's underside at ${under}`);
  }


  // ------------------------------------- the play objects (stage R2, 2) --
  const lumaOf = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  const clean = () => { reset(); player.x = -9999; enemies.forEach(e => { e.alive = false; }); hint = null; cam.y = 0; };
  // NO WRITING IN THE ROOM: every word the world draws is caught as it is
  // drawn, along the whole level, the toy box included ("TOYS" was printed
  // on it, REVIEW-L1-R3 finding 12). The HUD's own text is not the room's,
  // and with no hint up it draws none.
  {
    const words = [], realFT = ctx.fillText;
    ctx.fillText = function (t) { words.push(String(t)); return realFT.apply(this, arguments); };
    try { for (let x = 0; x <= WORLD_W - W; x += W / 2) { clean(); cam.x = x; draw(); } } finally { ctx.fillText = realFT; }
    reset();
    rec('writing', 'nothing in the room is written on: no text drawn anywhere along the level, the toy box included',
        words.length === 0, words.length ? `drawn: ${[...new Set(words)].map(w => '"' + w + '"').join(', ')}` : `${Math.ceil((WORLD_W - W) / (W / 2)) + 1} cameras, no text`);
  }
  // THE FLIP-FLOP IS NOT A STEP (rounds 10b and 10c, band A4; REVIEW-EX-R10C
  // R1 and n1). Read from the baked "things" layer over its mark: its top at
  // most 22 px above the floor, nothing in its top 6 px lighter than luma
  // 0.45 (lumaOf, Rec. 601), and above the sole (12 px up) no 3x3 block of
  // paint, so the strap stays two pixels thin and never reads as a ledge.
  // The figures are the plan's, as numbers.
  {
    if (!roomLayers) draw();
    const ly = roomLayers.layers.find(l => l.name === 'things'), m = roomLayers.marks.find(k => /slipper/.test(k.what));
    const floorY = GROUND_ROW * TILE, x0 = m ? m.x0 : 0, w = m ? m.x1 - m.x0 + 4 : 1, hh = 40;
    const d = ly.canvas.getContext('2d').getImageData(x0, floorY - hh, w, hh).data;
    const on = (x, y) => d[(y * w + x) * 4 + 3] > 0;
    let top = -1; for (let y = 0; y < hh && top < 0; y++) for (let x = 0; x < w; x++) if (on(x, y)) { top = y; break; }
    let maxL = 0, over = 0;
    for (let y = Math.max(0, top); y < top + 6; y++) for (let x = 0; x < w; x++) if (on(x, y)) { const l = lumaOf(d, (y * w + x) * 4) / 255; maxL = Math.max(maxL, l); if (l > 0.45) over++; }
    let blocks = 0;
    for (let y = 0; y <= hh - 12 - 2; y++) for (let x = 0; x < w - 2; x++) {
      let all = true; for (let a = 0; a < 3 && all; a++) for (let b = 0; b < 3 && all; b++) if (!on(x + a, y + b)) all = false;
      if (all) blocks++;
    }
    const height = top < 0 ? 0 : hh - top;
    rec('slipper', 'the flip-flop lies flat: its top at most 22 px up, nothing in its top 6 px lighter than luma 0.45, and its strap two pixels thin',
        !!m && height > 0 && height <= 22 && maxL <= 0.45 && blocks === 0,
        m ? `top ${height} px; brightest in its top 6 px luma ${maxL.toFixed(3)} (${over} px over 0.45); ${blocks} 3x3 blocks above the sole` : 'no slipper mark');
  }
  // IN WHOLE PIXELS: the key, the pins, the flags and the box draw with no
  // arc, stroke or path - rule 3 (the key was a stroked circle, the pin an
  // arc and a triangle).
  {
    const calls = {}, real = {};
    for (const k of ['arc', 'stroke', 'lineTo', 'fill']) { real[k] = ctx[k]; ctx[k] = function () { calls[k] = (calls[k] || 0) + 1; return real[k].apply(this, arguments); }; }
    try {
      clean(); const p = pickups[0]; drawKey(p);
      let pc = -1, pr = 0; for (let c = 0; c < COLS && pc < 0; c++) for (let r = -UPPER; r < ROWS; r++) if (tileAt(c, r) === '^') { pc = c; pr = r; break; }
      drawPin(pc, pc * TILE, pr * TILE);
      drawFlag(spawn.checks[0], false); drawFlag(spawn.checks[0], true);
      drawToyBox(spawn.goal);
    } finally { for (const k in real) ctx[k] = real[k]; }
    reset();
    rec('pixels', 'the key, the pins, the flags and the toy box are whole pixels: no arc, stroke or path',
        Object.keys(calls).length === 0, Object.keys(calls).length ? JSON.stringify(calls) : 'none');
  }
  // THE FLAG says touched by its SHAPE, not only its colour: furled, the
  // paper hangs within a few pixels of the pencil; touched, it flies out.
  {
    // Every rectangle the flag draws, caught as drawn: how far right of the
    // pencil's own right edge (x + 3) anything goes.
    const reach = on => {
      const c = spawn.checks[0], x = c.flagX + 8, rects = [], realFR = ctx.fillRect;
      ctx.fillRect = function (rx, ry, w, h) { rects.push(rx + w); return realFR.apply(this, arguments); };
      try { drawFlag(c, on); } finally { ctx.fillRect = realFR; }
      return Math.max(...rects) - (x + 3);
    };
    const off = reach(false), on = reach(true);
    reset();
    rec('flag', 'a touched flag flies out from its pencil; an untouched one hangs furled beside it - told apart by shape',
        off > 0 && off <= 6 && on >= 15, `furled: paper out to ${off}px from the pencil; touched: ${on}px`);
  }
  // THE TOY BOX'S LID: on the box while it is guarded; when the guards stop
  // it slides off sideways and is gone within a second, and at no point is
  // it drawn over the block wall it slides in behind.
  {
    clean();
    const g = spawn.goal;
    let wallX = Math.floor((g.x + g.w) / TILE); while (wallX < COLS && !solidTile(tileAt(wallX, GROUND_ROW - 1))) wallX++; wallX *= TILE;
    cam.x = WORLD_W - W;
    // the top of the box, where he goes in: the lid's red cap, or the dark
    // of the opening under it
    const at = () => { const d = ctx.getImageData(Math.round(g.x + 10 - cam.x), Math.round(g.y + 4 + 3), 1, 1).data; return lumaOf(d, 0); };
    const wallStrip = () => ctx.getImageData(Math.round(wallX - cam.x) + 1, Math.round(g.y + 6), 6, g.h - 12).data;
    // guarded: put one guard back
    const guard = enemies.find(e => e.guard); guard.alive = true; guard.x = -9999;
    stepBoxLid(1 / 60); draw();
    const shut = at(), wall0 = wallStrip();
    guard.alive = false;
    let over = 0, frames = 0;
    for (; frames < 60 && boxLid.slide < 1; frames++) { stepBoxLid(1 / 60); draw(); const w1 = wallStrip(); for (let i = 0; i < w1.length; i++) if (w1[i] !== wall0[i]) { over++; break; } }
    draw();
    const open = at();
    reset();
    rec('box', 'the toy box\'s lid is on while it is guarded, slides off within a second when the guards stop, and never shows over the wall beside it',
        shut > 80 && open < 60 && frames <= 60 && over === 0,
        `at the box's top: luma ${shut.toFixed(0)} guarded (the lid), ${open.toFixed(0)} after ${frames} frames (the dark inside); frames with the lid over the wall: ${over}`);
  }
  // THE DUCTS read as holes: steel at their sides, dark in the middle. The
  // GRILLE beside one is at the back: rule 7's 0.6 of the duct it came off,
  // dim, and nothing there to stand on.
  {
    clean();
    let c = 1; while (c < COLS && !(tileAt(c, GROUND_ROW) !== '#' && tileAt(c - 1, GROUND_ROW) === '#')) c++;
    let e = c; while (tileAt(e + 1, GROUND_ROW) !== '#') e++;
    cam.x = Math.max(0, c * TILE - 200); draw();
    const side = ctx.getImageData(Math.round(c * TILE - cam.x) + 1, GROUND_ROW * TILE + 8, 1, 1).data;
    const mid = ctx.getImageData(Math.round((c + e + 1) / 2 * TILE - cam.x), GROUND_ROW * TILE + 30, 1, 1).data;
    let gc = GRILLE_COL, ge = gc; while (ge > 0 && tileAt(ge, GROUND_ROW) === '#') ge--;      // the duct before the grille
    let gs = ge; while (tileAt(gs - 1, GROUND_ROW) !== '#') gs--;
    // The grille measured as drawn (REVIEW-L1-R4, finding 2: this used to
    // read a fixed box and print a fixed "36px"): every rectangle it paints,
    // caught, for its width and its colours; and where it lands at two
    // cameras, to see it moves at the wall's parallax.
    cam.x = Math.max(0, GRILLE_COL * TILE - 200); draw();
    const rects = [], realFR = ctx.fillRect;
    ctx.fillRect = function (x, y, w, h) { rects.push({ x, w, c: ctx.fillStyle }); return realFR.apply(this, arguments); };
    let at1, at2;
    try { at1 = grilleX(); drawGrille(); cam.x += 100; at2 = grilleX(); } finally { ctx.fillRect = realFR; }
    const gw = rects.length ? Math.max(...rects.map(q => q.x + q.w)) - Math.min(...rects.map(q => q.x)) : 0;
    const hexL = h => { const n = parseInt(h.slice(1), 16); return 0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255); };
    const gmax = Math.max(0, ...rects.filter(q => /^#/.test(q.c)).map(q => hexL(q.c)));
    const moved = (at2 - at1) - 100;                                      // on screen, against a 100px camera move
    const ductW = (ge - gs + 1) * TILE;
    reset();
    rec('duct', 'a duct reads as a hole with steel sides, and the grille that came off it leans at the back: 0.6 of the duct, dim, nothing to stand on',
        lumaOf(side, 0) > 90 && lumaOf(mid, 0) < 40 && gw > 0 && gw <= Math.round(ductW * 0.6) + 3 && gmax < 140 && Math.abs(moved + 60) <= 1 &&
        !solidTile(tileAt(GRILLE_COL, GROUND_ROW - 1)) && !shelfTile(tileAt(GRILLE_COL, GROUND_ROW - 1)),
        `duct cols ${c}-${e}: side luma ${lumaOf(side, 0).toFixed(0)}, middle ${lumaOf(mid, 0).toFixed(0)}; grille ${gw}px wide as drawn beside a ${ductW}px duct (0.6 of it is ${Math.round(ductW * 0.6)}; its lean adds 3), brightest luma ${gmax.toFixed(0)}, ${moved}px on screen for a 100px camera move (the wall's 0.6 is -60), tile under it "${tileAt(GRILLE_COL, GROUND_ROW - 1)}"`);
  }

  Sfx.muted = wasMuted;
  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  return { passed: out.length - failures.length, of: out.length, failures, lines, rows };
}
