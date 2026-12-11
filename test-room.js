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

function runRoomTests() {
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
      const m = worst(sp.i, sp.x, sp.y);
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
      rows.length > 10 && rows.filter(r => r.up).length >= 15 && faint.length === 0,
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

  Sfx.muted = wasMuted;
  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  return { passed: out.length - failures.length, of: out.length, failures, lines, rows };
}
