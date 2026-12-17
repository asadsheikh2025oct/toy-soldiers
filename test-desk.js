// ============================================================================
//  test-desk.js - up the desk (ROOM-PLAN.md, stage R3a)
//
//  The engine had to learn that there is more than one floor before any art
//  went onto the desk. Each rule the plan named gets its own check here,
//  driven through update() like every other suite:
//    - the world grows upward without renumbering the floor;
//    - the camera follows in y, and on the floor never moves;
//    - toys sleep, and the gun aims, by BOTH axes;
//    - a flag knows its own row;
//    - climbing: a fresh press grabs, holding climbs, no climb over 2 s,
//      no firing on a climb, a hit lets go, letting go slides;
//    - the ruler sets him down past the pins on plain desk, short of the books;
//    - the loose pencils on the floor rock him to and fro until he jumps off.
//  Whether climbing is any FUN is Fahad's hands on the greybox.
// ============================================================================

// WIND RUNS DOWN (excitement round 8) is a switch, on by default. This
// suite's checks measure the level as it was, so it holds the switch off
// while it runs and puts back what it found; a check of the drain sets it
// on itself.
function runDeskTests() {
  const keep = settings.drain, keepBoss = settings.boss; settings.drain = false; settings.boss = false;   // round 11: the carousel off, as the drain
  try { return runDeskTestsAsWas(); } finally { settings.drain = keep; settings.boss = keepBoss; }
}
function runDeskTestsAsWas() {
  const out = [];
  const rec = (area, name, pass, detail) => out.push({ area, name, pass, detail });
  const wasMuted = Sfx.muted; Sfx.muted = true;
  const clear = () => { keys.left = keys.right = keys.jump = keys.fire = keys.down = false; };
  const steps = n => { for (let i = 0; i < n; i++) update(1 / 60); };
  const calm = () => { reset(); clear(); enemies.forEach(e => { e.alive = false; }); grace = 0; Fx.clear(); };
  // Every climbable run, read off the map: [col, topRow, bottomRow] - the
  // chair's leg (two runs, the rung between) and the lamp's cable.
  const runs = [];
  for (let c = 0; c < COLS; c++) {
    for (let r = -UPPER; r < ROWS; r++) {
      const ch = tileAt(c, r);
      if (!climbable(ch) || tileAt(c, r - 1) === ch) continue;
      let b = r; while (tileAt(c, b + 1) === ch) b++;
      runs.push([c, r, b]);
    }
  }
  // The run that comes out on the desk: the cable.
  const cableRun = runs.find(([c]) => tileAt(c, -13) === 'L');
  // Stand him on the surface at the foot of a run (the first solid or shelf
  // tile below it), touching it.
  const footOf = ([c, , b]) => {
    let r = b + 1; while (r < ROWS && !solidTile(tileAt(c, r)) && !shelfTile(tileAt(c, r))) r++;
    return { x: c * TILE + TILE / 2 - player.w / 2, y: r * TILE - player.h };
  };
  try {
    // ---------------------------------------------------- the taller world --
    {
      const deskRow = -13;
      rec('world', 'the world grows upward and the floor is still row 15',
          UPPER > 0 && GROUND_ROW === 15 && solidTile(tileAt(20, 15)) && LEVEL.map.length === 18 &&
          runs.length >= 3 && !!cableRun && [...Array(COLS).keys()].some(c => solidTile(tileAt(c, deskRow))) &&
          ![...Array(COLS).keys()].some(c => [...Array(UPPER + ROWS).keys()].some(k => tileAt(c, k - UPPER) === 'w')),
          `${UPPER} rows above row 0 (world top y ${WORLD_TOP}); floor row ${GROUND_ROW}; ${runs.length} climbs`);
    }
    // ---------------------------------------------- the camera on the floor --
    // On the floor the camera never moves in y: a run along the level's
    // first 100 columns, shooting and jumping.
    {
      calm(); let worst = 0;
      keys.right = true;
      for (let i = 0; i < 60 * 6; i++) { keys.jump = (i % 40) < 10; keys.fire = (i % 30) < 6; update(1 / 60); worst = Math.max(worst, Math.abs(cam.y)); }
      clear();
      rec('camera', 'on the floor the camera never moves up or down', worst === 0,
          `six seconds of running and jumping from the start: largest camera y ${worst.toFixed(1)}`);
    }
    // ------------------------------------------------------------ climbing --
    {
      const timings = [];
      for (const run of runs) {
        calm();
        const f = footOf(run); player.x = f.x; player.y = f.y; player.vx = player.vy = 0; steps(4);
        keys.jump = true; let t = 0, grabbed = false;
        while (t < 300) { steps(1); t++; if (player.climb) grabbed = true; if (grabbed && !player.climb) break; }
        clear();
        timings.push({ col: run[0], secs: t / 60, grabbed, feet: player.y + player.h, top: run[1] * TILE });
      }
      // ...and HOLDING ONLY JUMP, a second after the top he is standing on what
      // it holds up, not fallen back down it (independent review, 2026-12-11).
      const after = [];
      for (const run of runs) {
        calm();
        const f = footOf(run); player.x = f.x; player.y = f.y; player.vx = player.vy = 0; steps(4);
        keys.jump = true; let t = 0, grabbed = false;
        while (t < 300) { steps(1); t++; if (player.climb) grabbed = true; if (grabbed && !player.climb) break; }
        steps(60); clear();
        const top = (run[1] - (shelfTile(tileAt(run[0], run[1] - 1)) ? 1 : 0)) * TILE;
        after.push({ col: run[0], feet: player.y + player.h, top, stood: player.onGround && !player.climb && Math.abs(player.y + player.h - top) < 1 });
      }
      rec('climb', 'holding only jump, every climb ends with him standing on what it holds up, a second later',
          after.length >= 3 && after.every(a => a.stood),
          after.map(a => `col ${a.col}: feet ${Math.round(a.feet)} a second after the top (the top is ${a.top}) - ${a.stood ? 'standing' : 'FELL'}`).join('; '));
      rec('climb', 'every climb is grabbed with a press of jump and takes no more than 2 seconds',
          timings.length >= 3 && timings.every(x => x.grabbed && x.secs <= 2.05 && x.feet <= x.top + 1),
          timings.map(x => `col ${x.col}: ${x.grabbed ? 'grabbed' : 'NOT grabbed'}, ${x.secs.toFixed(2)}s to the top (feet ${Math.round(x.feet)}, top ${x.top})`).join('; '));
    }
    {
      // A HELD jump does not grab: jump held from before he touched it.
      calm();
      const run = runs[0], f = footOf(run);
      player.x = f.x - 3 * TILE; player.y = f.y; steps(3);
      keys.jump = true; steps(2);                          // already held...
      player.x = f.x; player.y = f.y; player.vy = 0; steps(30);   // ...when he arrives on it
      const heldGrab = !!player.climb; clear();
      // Climbing: no firing; letting go slides him down; down slides faster.
      calm(); player.x = f.x; player.y = f.y; steps(3);
      keys.jump = true; steps(30); const y0 = player.y;
      const s0 = stats.shots; keys.fire = true; steps(20); const firedClimbing = stats.shots - s0;
      keys.fire = false; keys.jump = false; const y1 = player.y; steps(20); const slid = player.y - y1;
      keys.down = true; const y2 = player.y; steps(20); const fast = player.y - y2; clear();
      rec('climb', 'a held jump does not grab; on a climb he cannot fire; let go he slides, and down slides faster',
          !heldGrab && firedClimbing === 0 && slid > 10 && fast > slid * 2 && y0 < f.y,
          `held jump grabbed: ${heldGrab}; shots fired while climbing: ${firedClimbing}; ` +
          `slid ${slid.toFixed(0)}px in 20 frames let go, ${fast.toFixed(0)}px holding down`);
    }
    {
      // A hit on a climb lets go.
      calm(); const f = footOf(runs[0]); player.x = f.x; player.y = f.y; steps(3);
      keys.jump = true; steps(20); const was = !!player.climb;
      player.invuln = 0; unwind(10, player.x - 20); steps(1); const after = !!player.climb; clear();
      rec('climb', 'a hit on a climb makes him let go', was && !after, `climbing before the hit: ${was}; after: ${after}`);
    }
    // ------------------------------------------- camera follows, toys sleep --
    // Up on the desk: the camera holds his feet between 120 and 300 px down
    // the screen; a floor toy straight below, off the bottom of the screen,
    // sleeps and is not aimed at.
    {
      calm();
      const deskTopY = (() => { for (let r = -UPPER; r < 0; r++) if (solidTile(tileAt(cableRun[0] + 1, r))) return r * TILE; return null; })();
      player.x = (cableRun[0] + 3) * TILE; player.y = deskTopY - player.h; player.vx = player.vy = 0;
      steps(90);
      const feetOnScreen = player.y + player.h - cam.y;
      const e = enemies.find(x => x.kind === 't');
      Object.assign(e, { alive: true, hp: 2, cool: 0, wind: 0, x: player.x + 60, y: GROUND_ROW * TILE - e.h, min: -1e9, max: 1e9 });
      const ex = e.x; grace = 0;
      steps(30);
      const moved = Math.abs(e.x - ex), wound = e.wind > 0;
      const aimed = aimTarget() === e;
      rec('camera', 'up the desk the camera rises with him; a toy below the screen sleeps and is not aimed at',
          deskTopY !== null && feetOnScreen >= 119 && feetOnScreen <= 301 && !onScreen(e) && moved === 0 && !wound && !aimed,
          `desk top y ${deskTopY}; camera y ${Math.round(cam.y)}, his feet ${Math.round(feetOnScreen)}px down the screen; ` +
          `a soldier 60px across and on the floor below: on screen ${onScreen(e)}, moved ${moved.toFixed(1)}px, wound ${wound}, aimed at ${aimed}`);
    }
    {
      // THE GUN AIMS ONLY ON SCREEN, directly: a soldier 100 px ahead in open
      // air with a clear line, inside the gun's reach - aimed at with the
      // camera on him, and NOT with the camera held so he is just below the
      // bottom of the screen. (The check above cannot tell: the desk itself
      // blocks the line down to the floor.)
      calm();
      player.x = 30 * TILE; player.y = GROUND_ROW * TILE - player.h; player.facing = 1;
      const e = enemies.find(x => x.kind === 't');
      Object.assign(e, { alive: true, hp: 2, x: player.x + 100, y: player.y + 10 });
      cam.x = player.x - 260; cam.y = 0;
      const seenOn = aimTarget() === e;
      cam.y = e.y - H - 1;                               // the whole of him 1 px below the bottom edge
      const seenOff = aimTarget() === e;
      reset();
      rec('camera', 'the gun aims at a toy on screen, and not at the same toy just off the bottom of it',
          seenOn && !seenOff,
          `a soldier 100px ahead, clear line: camera on him, aimed ${seenOn}; camera with him 1px below the bottom edge, aimed ${seenOff}`);
    }
    {
      // A drop off the desk: the landing is on screen before he reaches it.
      calm();
      const end = (() => { let c = cableRun[0] + 1; while (solidTile(tileAt(c + 1, -13))) c++; return c; })();
      player.x = (end - 1) * TILE; player.y = -13 * TILE - player.h; steps(60);
      keys.right = true; let landed = false, shown = 0, airborne = 0;
      for (let i = 0; i < 240 && !landed; i++) {
        update(1 / 60);
        if (!player.onGround && player.vy > 0) {
          airborne++;
          // counted from the end: frames in a row, up to the landing, with
          // the floor line on screen while he is still in the air
          if (GROUND_ROW * TILE <= cam.y + H - 4) shown++; else shown = 0;
        }
        if (player.onGround && player.y + player.h >= GROUND_ROW * TILE - 1) landed = true;
      }
      const at = (player.x + player.w) / TILE;
      clear();
      // ...and comes down on the landing: past the desk, short of the flag
      // there, and clear of every toy. Before layout C (excitement round 5)
      // this read "short of the pencils", which then lay past the landing;
      // since then the landing holds no toy, and its flag sits where the drop
      // comes down. "Clear": no toy stands or patrols on the floor between
      // the desk's far end and that flag, read from the toys' own bounds.
      const flag = spawn.checks.filter(k => Math.abs(k.standY - GROUND_ROW * TILE) < 1 && k.flagX > end * TILE).sort((a, b) => a.flagX - b.flagX)[0];
      const flagCol = flag ? flag.flagX / TILE : null;
      const span = e => [e.min !== undefined ? e.min : e.x, (e.max !== undefined ? e.max : e.x) + e.w];
      const onLanding = flag ? enemies.filter(e => { const [a, b] = span(e); return b > (end + 1) * TILE && a < flag.flagX && e.y + e.h > GROUND_ROW * TILE - TILE; }) : [];
      rec('camera', 'a drop off the desk shows the floor for the last fifth of a second before he lands, on the landing: clear of every toy, short of its flag', landed && shown >= 12 && !!flag && at > end + 1 && at < flagCol && onLanding.length === 0,
          `dropped off the desk's end at col ${end}: landed ${landed}, his front edge at col ${at.toFixed(1)} (the landing's flag at ${flagCol}; toys on the landing: ${onLanding.map(e => e.kind + '@' + Math.floor(e.x / TILE)).join(' ') || 'none'}); ` +
          `the floor on screen for the last ${shown} of ${airborne} falling frames`);
    }
    // -------------------------------------------------- flags know their row --
    {
      calm();
      const c = spawn.checks.find(k => k.standY < 0);
      if (c) {
        const i = spawn.checks.indexOf(c);
        player.x = c.flagX; player.y = c.standY - player.h; steps(2);
        const took = spawn.at === i;
        player.invuln = 0; player.wind = 25; ebullets.push({ x: cx(player) - 2, y: cy(player) - 2, w: 4, h: 4, vx: 0, vy: 0, life: 1 });
        steps(2); const down = player.down > 0; steps(120);
        rec('flags', 'a flag on the desk top brings you back on the desk top',
            took && down && player.down <= 0 && Math.abs(player.y + player.h - c.standY) < 1,
            `flag ${i} at col ${c.flagX / TILE}, surface y ${c.standY}: touched ${took}; collapsed ${down}; back with feet at ${Math.round(player.y + player.h)}`);
      } else rec('flags', 'a flag on the desk top brings you back on the desk top', false, 'no flag above the floor');
    }
    // --------------------------------------------------- the ruler and pins --
    // Run at the ruler from the flag beside it, hopping onto the book in
    // front of it: the ruler throws him over every pin, unhurt, higher than a
    // jump goes.
    {
      calm();
      let zc = -1; for (let c = 0; c < COLS && zc < 0; c++) for (let r = -UPPER; r < 0; r++) if (tileAt(c, r) === 'z') { zc = c; break; }
      const pins = []; for (let c = zc; c < zc + 12; c++) if (tileAt(c, -14) === '^') pins.push(c);
      player.x = (zc - 1) * TILE; player.y = -13 * TILE - player.h; steps(10);
      let top = 0, hurt = false, landed = null, feet = null;
      const start = player.y + player.h;
      for (let i = 0; i < 240; i++) {
        const blocked = solidTile(tileAt(Math.floor((player.x + player.w + 3) / TILE), Math.floor((player.y + player.h - 6) / TILE)));
        keys.right = true; keys.jump = blocked;
        const w0 = player.wind; update(1 / 60); if (player.wind < w0) hurt = true;
        top = Math.max(top, start - (player.y + player.h));
        if (player.x / TILE > Math.max(...pins) + 1 && player.onGround) { landed = player.x / TILE; feet = player.y + player.h; break; }
      }
      clear();
      const jumpRise = (JUMP * JUMP) / (2 * GRAV);
      // ...and sets him down on the desk itself, before the books: the ruler is
      // for the pins (Fahad, 2026-12-11), not a lift onto the next thing.
      // (the pile's nearest book at any height: its second book sticks out
      // past the first, over the desk - REVIEW-DESK-1, finding 5)
      const pileAt = c => { for (let r = -14; r >= -UPPER; r--) if (tileAt(c, r) === 'K') return true; return false; };
      let book = zc; while (book < COLS && !pileAt(book)) book++;
      const onDesk = feet === -13 * TILE && landed !== null && landed + player.w / TILE <= book;
      rec('ruler', 'the ruler throws him over all the pins, unhurt, higher than any jump, and sets him down on the desk short of the books',
          zc >= 0 && pins.length >= 4 && landed !== null && !hurt && top > jumpRise * 2 && onDesk,
          `ruler at col ${zc}, ${pins.length} pins (cols ${pins[0]}-${pins[pins.length - 1]}); landed at col ${landed && landed.toFixed(1)} ` +
          `(the books start at ${book}), feet at ${feet} against the desk top's ${-13 * TILE}; hurt ${hurt}, rose ${Math.round(top)}px against a jump's ${Math.round(jumpRise)}`);
    }
    // THE RULER CANNOT BE JUMPED (independent review, 2026-12-11): a running
    // or standing jump from every take-off point on the desk before it - and
    // straight off the cable's top - never lands on a pin; and walking back
    // left across it, he is not thrown.
    {
      let zc = -1; for (let c = 0; c < COLS && zc < 0; c++) for (let r = -UPPER; r < 0; r++) if (tileAt(c, r) === 'z') { zc = c; break; }
      const tries = [];
      for (let k = 0; k < 14; k++) {
        calm();
        // his body at least partly over the desk tile before the ruler, his middle short of the ruler
        player.x = (zc - 1) * TILE - player.w + 4 + k; player.y = -13 * TILE - player.h; player.vx = player.vy = 0; player.wind = 100; player.invuln = 0;
        steps(5);
        let lost = 0, onPins = false, landedAt = null;
        for (let i = 0; i < 150; i++) {
          keys.right = true; keys.jump = i < 18;
          const w0 = player.wind; update(1 / 60); lost += Math.max(0, w0 - player.wind);
          const t = tileAt(Math.floor(cx(player) / TILE), Math.floor((player.y + player.h - 3) / TILE));
          if (t === '^' && player.onGround) onPins = true;
          if (i > 20 && player.onGround && !player.onRoller && player.x / TILE > zc + 2) { landedAt = cx(player) / TILE; break; }
        }
        clear(); tries.push({ k, lost, onPins, landedAt });
      }
      calm();
      const last = Math.max(...[...Array(COLS).keys()].filter(c => tileAt(c, -13) === 'z'));
      player.x = last * TILE + 1; player.y = -13 * TILE - player.h; player.facing = -1; player.vx = player.vy = 0; steps(3);
      keys.left = true; let rose = 0;
      for (let i = 0; i < 30; i++) { update(1 / 60); rose = Math.max(rose, -player.vy); }   // about six tiles: across it, not off the desk
      clear();
      const bad = tries.filter(t => t.lost > 0 || t.onPins || t.landedAt === null);
      rec('ruler', 'no jump from the desk before the ruler lands on the pins, and walking back left over it does not throw him',
          zc >= 0 && tries.length === 14 && bad.length === 0 && rose < JUMP * 0.5 && Math.abs(player.y + player.h - -13 * TILE) < 1,
          `14 take-off points on col ${zc - 1}: ${tries.length - bad.length} came down past the pins unhurt ` +
          `(landed at cols ${tries.map(t => t.landedAt === null ? 'none' : t.landedAt.toFixed(1)).join(', ')})` +
          `${bad.length ? '; hurt or short: ' + bad.map(t => 'k' + t.k + ' lost ' + t.lost).join(', ') : ''}; ` +
          `walking left across it from col ${last}: fastest rise ${Math.round(rose)}px/s, ended with his feet on the desk top ${Math.abs(player.y + player.h - -13 * TILE) < 1}`);
    }
    // ----------------------------------------------- the pencils (2026-12-11) --
    // Run at the pencils on the floor and jump them, as a player would: he
    // comes down on one. It rocks him to and fro about where it lay, and a
    // held direction does not walk him off; he is told to jump; a jump gets
    // him off; left alone it rolls home and lies still; a collapse puts every
    // pencil back where it lay.
    {
      calm();
      const pens = rollers.slice().sort((p, q) => p.x0 - q.x0), r0 = pens[0];
      player.x = r0.x0 - 4 * TILE; player.y = r0.y0 + r0.h - player.h; player.vx = player.vy = 0; steps(10);
      let on = null;
      for (let i = 0; i < 180 && !on; i++) {
        // jump when close, and let go once falling: held through the landing,
        // the game's jump buffer hops him straight off again, as it should
        keys.right = true; keys.jump = player.onGround ? r0.x - (player.x + player.w) < 40 : player.vy < 0;
        steps(1); if (player.onRoller) on = player.onRoller;
      }
      clear();
      // hold right two seconds: still on the same pencil, rocked both ways
      let lo = 1e9, hi = -1e9, pxLo = 1e9, pxHi = -1e9, stayed = true;
      keys.right = true;
      for (let i = 0; i < 120 && on; i++) {
        steps(1); if (player.onRoller !== on) stayed = false;
        lo = Math.min(lo, on.x - on.x0); hi = Math.max(hi, on.x - on.x0);
        pxLo = Math.min(pxLo, player.x); pxHi = Math.max(pxHi, player.x);
      }
      const said = hint && /ROLLS/.test(hint.text), saidText = said ? hint.text : null;
      // a fresh jump: off it
      keys.jump = false; steps(1); keys.jump = true; let off = false;
      for (let i = 0; i < 20; i++) { steps(1); if (!player.onRoller && player.vy < 0) off = true; }
      clear(); player.x = r0.x0 - 8 * TILE; player.y = r0.y0 + r0.h - player.h; player.vx = player.vy = 0; steps(150);
      const home = on && Math.abs(on.x - on.x0) < 0.01 && on.vx === 0;
      // a collapse puts them all back
      pens.forEach(p => { p.x = p.x0 + 9; });
      player.invuln = 0; player.wind = 25; ebullets.push({ x: cx(player) - 2, y: cy(player) - 2, w: 4, h: 4, vx: 0, vy: 0, life: 1 });
      steps(2); steps(120);
      const reset = pens.every(p => Math.abs(p.x - p.x0) < 0.01);
      // HOLDING jump and right at them (independent review, 2026-12-11): he
      // still ends up on one, and stays on it until he lets go and presses again.
      calm(); player.x = r0.x0 - 4 * TILE; player.y = r0.y0 + r0.h - player.h; player.vx = player.vy = 0; steps(10);
      keys.right = true; keys.jump = true; let heldOn = 0, firstOn = null, landedAt = null;
      for (let i = 0; i < 240; i++) { steps(1); if (player.onRoller) { heldOn++; if (firstOn === null) { firstOn = player.onRoller; landedAt = i; } } }
      const stuckHeld = !!player.onRoller && player.onRoller === firstOn;
      clear();
      const groupPx = pens[pens.length - 1].x0 + r0.w - r0.x0, jumpPx = RUN * 2 * JUMP / GRAV;
      rec('pencils', 'jump at the pencils and he lands on one; it rocks him both ways and walking does not get him off; he is told; a jump does; left alone it rolls home; a collapse resets them',
          pens.length >= 3 && groupPx > jumpPx && !!on && said && stayed && lo <= -ROCK_RANGE + 2 && hi >= ROCK_RANGE - 2 && pxHi - pxLo >= ROCK_RANGE && off && home && reset &&
          stuckHeld && landedAt !== null && heldOn === 240 - landedAt,
          `${pens.length} pencils spanning ${Math.round(groupPx)}px against a jump's ${Math.round(jumpPx)}; landed on the one at col ${on && Math.floor(on.x0 / TILE)}; ` +
          `told ${said ? '"' + saidText + '"' : 'nothing'}; held right 2s: stayed on it ${stayed}, it rocked ${lo.toFixed(0)} to +${hi.toFixed(0)}px and carried him ${(pxHi - pxLo).toFixed(0)}px; ` +
          `a jump got him off ${off}; home and still after ${home}; after a collapse all back ${reset}; ` +
          `holding jump and right for 4s: landed on one at frame ${landedAt}, on it ${heldOn} of the ${landedAt === null ? 0 : 240 - landedAt} frames after, still on the first ${stuckHeld}`);
    }

    // ------------------------------------------------- the chair (2026-12-11) --
    // THE RUNG: climbing the leg's lower run with jump held, he comes out
    // standing on the rung, and stays there until he presses again.
    {
      calm();
      const low = runs.find(([c, r]) => climbable(tileAt(c, r)) && shelfTile(tileAt(c, r - 1)));
      const f = footOf(low); player.x = f.x; player.y = f.y; steps(4);
      keys.jump = true; steps(150);
      const feet = player.y + player.h, rungY = (low[1] - 1) * TILE;
      const stood = !player.climb && Math.abs(feet - rungY) < 1 && player.vy >= 0;
      keys.jump = false; steps(2); keys.jump = true; steps(20);
      const goesOn = !!player.climb && player.y + player.h < rungY - 5; clear();
      rec('chair', 'the leg is two climbs: held jump stops him standing on the rung, a fresh press climbs on',
          !!low && stood && goesOn,
          `lower run col ${low && low[0]} rows ${low && low[1]}-${low && low[2]}, rung at y ${rungY}: after 2.5s held, feet ${Math.round(feet)}, ` +
          `climbing ${!!player.climb}; stood on the rung ${stood}; pressed again and climbing on ${goesOn}`);
    }
    // THE WAY BACK TO THE CLIMB (REVIEW-DESK-1, finding 7): stuck at the far
    // end of a ledge a climb comes up through - the rung against the front
    // leg, the seat past the cable - he is pointed back to the climb, not
    // told to jump at a ledge no jump reaches.
    {
      const jumpRise = (JUMP * JUMP) / (2 * GRAV);
      const ends = [];
      for (const run of runs) {
        const [c, , r1] = run, fr = r1 + 1;
        if (!shelfTile(tileAt(c, fr))) continue;                // a climb that comes up out of a ledge
        for (const s of [-1, 1]) {
          let e = c; while (shelfTile(tileAt(e + s, fr)) && !solidTile(tileAt(e + s, fr - 1))) e += s;
          // a dead end: along the ledge from the climb, and a wall past it
          if (e === c || !solidTile(tileAt(e + s, fr - 1))) continue;
          // the next thing up, straight above the far end, and how high he would have to rise to stand on it
          let up = fr - 2; while (up > -UPPER && !(solidTile(tileAt(e, up)) || shelfTile(tileAt(e, up)))) up--;
          ends.push({ c, e, s, fr, ch: tileAt(c, r1), rise: (fr - up) * TILE });
        }
      }
      // Three ways to be stuck there (REVIEW-DESK-2, finding 1: a player
      // jumping at the ledge above is in the air when the hint comes):
      // standing; jump held down, hopping; and jump tapped, at three rhythms
      // and two phases. jump(i) says whether jump is down on frame i.
      const ways = [['standing', () => false], ['jump held', () => true]];
      for (const every of [30, 45, 60]) for (const off of [0, Math.floor(every / 2)]) ways.push([`jump tapped every ${every} frames`, i => (i + off) % every < 3]);
      const told = [];
      for (const end of ends) for (const [how, jump] of ways) {
        calm();
        player.x = end.e * TILE + (TILE - player.w) / 2; player.y = end.fr * TILE - player.h; player.vx = player.vy = 0; steps(10);
        keys[end.s > 0 ? 'right' : 'left'] = true; hint = null;
        const n = Math.ceil((STUCK_SECS + 1) * 60);
        let first = null;
        for (let i = 0; i < n; i++) { player.wind = 100; keys.jump = jump(i); steps(1); if (hint && first === null) first = { text: hint.text, air: !player.onGround && player.vy !== 0 }; }
        clear();
        // In the device's own words (stage D): whichever the game is using now.
        const want = `${btn(end.s > 0 ? 'left' : 'right')}  PRESS AND HOLD  ${btn('jump')}  ON THE ${end.ch === 'L' ? 'CABLE' : 'LEG'}`;
        const stoodRow = Math.floor((player.lastGroundY + player.h + 1) / TILE);
        told.push({ ...end, how, text: first && first.text, air: first && first.air, ok: !!first && first.text === want && !player.climb && stoodRow === end.fr });
      }
      const wrong = told.filter(t => !t.ok);
      rec('chair', 'stuck at the far end of the rung or the seat, where no jump reaches what is above, he is pointed back to the climb - standing, holding jump or tapping it',
          ends.length >= 2 && told.some(t => t.ch === 'H') && told.some(t => t.ch === 'L') && told.every(t => t.rise > jumpRise) && told.some(t => t.air) && wrong.length === 0,
          `${ends.length} dead ends, ${ways.length} ways each; told in the air ${told.filter(t => t.air).length} times; ` +
          (wrong.length ? 'wrong: ' + wrong.map(t => `col ${t.e} row ${t.fr}, ${t.how}: "${t.text}"`).join('; ')
            : ends.map(e => `col ${e.e} on row ${e.fr}: ${e.rise}px under the next thing up (a jump rises ${Math.round(jumpRise)}), told "${told.find(t => t.e === e.e).text}"`).join('; ')));
      // ...and not sent across the cushion: on the seat short of it, having
      // been further right already, he is not told about the cable past it
      // (REVIEW-DESK-2, finding 7).
      let uc = -1, ur = 0;
      for (let r = -UPPER; r < 0 && uc < 0; r++) for (let c = 0; c < COLS; c++) if (tileAt(c, r) === 'u') { uc = c; ur = r; break; }
      calm();
      player.x = (uc - 2) * TILE + 1; player.y = ur * TILE - player.h; player.vx = player.vy = 0; steps(10);
      player.bestX = player.x + 400; hint = null;
      const onSeat = shelfTile(tileAt(Math.floor(cx(player) / TILE), ur)) && !onCushion(player);
      for (let i = 0; i < Math.ceil((STUCK_SECS + 1) * 60); i++) { player.wind = 100; steps(1); }
      const seatText = hint && hint.text; clear();
      rec('chair', 'on the seat short of the cushion he is pointed onto it, not at the cable beyond it',
          uc >= 0 && onSeat && seatText === `${btn('right')}  ONTO THE CUSHION`,
          `on the seat at col ${uc - 2}, the cushion from col ${uc}: on the seat ${onSeat}, told "${seatText}"`);
    }
    // THE CUSHION: held, he goes nowhere and strains; quick double taps wade
    // him; one press of jump does not jump, two quick ones do; he is told.
    {
      calm();
      let uc = -1, ur = 0;
      for (let r = -UPPER; r < 0 && uc < 0; r++) for (let c = 0; c < COLS; c++) if (tileAt(c, r) === 'u') { uc = c; ur = r; break; }
      const put = () => { player.x = (uc + 1) * TILE; player.y = ur * TILE - player.h; player.vx = player.vy = 0; player.wade = 0; steps(10); };
      put();
      const said = hint && /TAP/.test(hint.text);
      let x0 = player.x; keys.right = true; steps(60); const held = player.x - x0;
      const strained = player.strain > 0 && onCushion(player); clear(); steps(20);
      x0 = player.x; let tapped = 0;
      for (let i = 0; i < 60; i++) { keys.right = (i % 8) < 3; steps(1); }
      tapped = player.x - x0; clear(); steps(20); put();
      // slow taps, half a second apart, are not a double tap
      x0 = player.x;
      for (let i = 0; i < 90; i++) { keys.right = (i % 30) < 3; steps(1); }
      const slow = player.x - x0; clear(); steps(20); put();
      const y0 = player.y; let low1 = 0;
      keys.jump = true; for (let i = 0; i < 30; i++) { steps(1); low1 = Math.min(low1, player.y - y0); } clear(); steps(30); put();
      let low2 = 0;
      for (let i = 0; i < 40; i++) { keys.jump = i < 3 || (i >= 6 && i < 30); steps(1); low2 = Math.min(low2, player.y - y0); } clear();
      // HOLDING jump and right, dropped onto it (independent review, 2026-12-11):
      // the jump pressed in the air does not fire on landing, and he stays sunk.
      put(); player.y -= 30; player.vy = 0; player.onGround = false; player.coyote = 0;   // in the air, with no ground just left to jump from
      keys.right = true; keys.jump = true; let sunkFrames = 0, xh = null;
      // measured from the frame he lands in it: the drift in the air is not crossing
      for (let i = 0; i < 90; i++) { steps(1); if (onCushion(player)) { sunkFrames++; if (xh === null) xh = player.x; } }
      const heldCross = xh === null ? 1e9 : player.x - xh; clear();
      rec('chair', 'on the cushion a held direction goes nowhere, quick double taps wade him, one jump press does not jump and two do; held jump and right do not carry him across',
          uc >= 0 && said && held === 0 && strained && tapped > 40 && slow === 0 && low1 === 0 && low2 < -40 && heldCross < 2 && sunkFrames > 70,
          `cushion from col ${uc}: told ${said ? '"' + hint.text + '"' : 'nothing'}; held right a second: moved ${held.toFixed(0)}px, grimacing ${strained}; ` +
          `tapped twice every 8 frames for a second: ${tapped.toFixed(0)}px; taps half a second apart: ${slow.toFixed(0)}px; ` +
          `one jump press rose ${-low1.toFixed(0)}px, two quick ones ${(-low2).toFixed(0)}px; dropped in holding jump and right: moved ${heldCross.toFixed(0)}px after landing, sunk ${sunkFrames} of 90 frames`);
    }
    // THE CABLE SWINGS while he climbs it, more at the bottom than the top,
    // and settles once he is off.
    {
      calm();
      const f = footOf(cableRun); player.x = f.x; player.y = f.y; steps(4);
      keys.jump = true; let most = 0;
      for (let i = 0; i < 90; i++) { steps(1); if (player.climb) most = Math.max(most, Math.abs(cableSway(cable.bot - 1))); }
      const topSway = Math.abs(cableSway(cable.top));
      clear(); steps(400);
      const settled = cable.amp === 0;
      rec('chair', 'the cable swings while he climbs it - most at its bottom, none at its top - and settles after',
          most >= 3 && topSway === 0 && settled,
          `largest swing at the bottom ${most.toFixed(1)}px, at the top ${topSway.toFixed(1)}px; settled ${settled}`);
    }
    // ------------------------------- REVIEW-DESK-1, findings 5 and 8 -------
    // THE DESK PILE IS NOT A STAIRCASE: read off the map, its risers are not
    // all one height, and a book sticks out on the near side, over a slot
    // lower than he is.
    {
      const pile = [];
      for (let c = 0; c < COLS; c++) for (let r = -14; r >= -UPPER; r--) if (tileAt(c, r) === 'K') { pile.push(c); break; }
      const a = Math.min(...pile), b = Math.max(...pile);
      const topOf = c => { let t = null; for (let r = -14; r >= -UPPER; r--) if (tileAt(c, r) === 'K') t = r; return t === null ? -13 : t; };
      const rises = [];
      const lips = [];
      for (let c = a; c <= b; c++) { const d = topOf(c - 1) - topOf(c); if (d > 0) { rises.push(d * TILE); if (d > 1) lips.push({ c, lip: tileAt(c, topOf(c) + 1) === '.' }); } }
      let near = null;
      for (let c = a; c <= b && !near; c++) for (let r = -14; r >= -UPPER; r--) {
        if (tileAt(c, r) !== 'K' || tileAt(c, r + 1) !== '.' || tileAt(c + 1, r + 1) !== 'K') continue;
        let slot = 0; for (let rr = r + 1; tileAt(c, rr) === '.'; rr++) slot += TILE;
        near = { c, r, slot }; break;
      }
      const jumpRise = (JUMP * JUMP) / (2 * GRAV);
      rec('desk art', 'the desk\'s book pile is not a staircase: no two one-row risers in a row, every taller one a book\'s lip over a slot too low for him',
          // not a staircase anywhere on it: no two one-row risers one after
          // the other (REVIEW-DESK-2, finding 3: 40, 20, 20 still climbed
          // its top as stairs)
          pile.length > 0 && rises.length >= 2 && rises.every((h, i) => i === 0 || !(h === TILE && rises[i - 1] === TILE)) &&
          rises.some(h => h > TILE) && rises.every(h => h < jumpRise) && !!near && near.slot < player.h &&
          // and every riser over a row is a book's lip over a slot, not a
          // solid step: a staircase of 40 px steps is still stairs
          // (REVIEW-DESK-3, finding 6)
          lips.every(l => l.lip),
          `pile cols ${a}-${b}; risers ${rises.join(', ')}px (a jump rises ${Math.round(jumpRise)}); ` +
          (near ? `near-side overhang at col ${near.c} row ${near.r}, over a ${near.slot}px slot against his ${player.h}px` : 'no near-side overhang') +
          `; risers over a row that are lips: ${lips.filter(l => l.lip).map(l => l.c).join(', ') || 'none'} of ${lips.map(l => l.c).join(', ')}`);
    }
    // THE CUSHION LOOKS SOFT: measured off the drawn frame, its top is not one
    // flat line at rest, and with him standing in it the filling beside his
    // boots stands higher than it did. Cushion pixels are its reds; the scan
    // is the 14 px above the seat, below anything of his but his boots.
    {
      let uc = -1, ur = 0;
      for (let r = -UPPER; r < 0 && uc < 0; r++) for (let c = 0; c < COLS; c++) if (tileAt(c, r) === 'u') { uc = c; ur = r; break; }
      let ue = uc; while (tileAt(ue + 1, ur) === 'u') ue++;
      const seatY = ur * TILE;
      const tops = () => {
        draw();
        const x0 = uc * TILE - Math.round(cam.x), y0 = seatY - 14 - Math.round(cam.y);
        const w = (ue - uc + 1) * TILE, img = ctx.getImageData(x0, y0, w, 15).data, out = [];
        for (let i = 0; i < w; i++) {
          let t = null;
          for (let j = 0; j < 15 && t === null; j++) { const p = (j * w + i) * 4; if (img[p] - img[p + 1] > 55 && img[p] - img[p + 2] > 30) t = 14 - j + 1; }
          out.push(t);
        }
        return out;                                    // per pixel column, the height of its top above the seat, or null
      };
      calm(); player.x = (uc - 2) * TILE + 1; player.y = seatY - player.h; player.vx = player.vy = 0; steps(20);
      const awayOk = !onCushion(player) && player.x + player.w < uc * TILE;
      const rest = tops();
      const mid = rest.slice(Math.floor(rest.length * 0.2), Math.floor(rest.length * 0.8)).filter(t => t !== null);
      calm(); player.x = (uc + 3) * TILE; player.y = seatY - player.h; player.vx = player.vy = 0; steps(20);
      const inOk = onCushion(player);
      // Each side read with him facing away from it: his rifle's butt hangs
      // down past his box into the cushion on the side he faces.
      const L = Math.round(player.x) - uc * TILE, R = Math.round(player.x + player.w) - uc * TILE;
      const was = player.facing;
      player.facing = 1; const sunkL = tops();
      player.facing = -1; const sunkR = tops();
      player.facing = was;
      // From 2 px outside his box (his drawing's own reds reach that far
      // past it) out to 12: the filling pushed up at least 2 px somewhere on
      // each side, and (REVIEW-DESK-2, finding 4: a 4 px drop in one pixel)
      // no step between neighbouring columns over 1 px.
      const span = [];
      for (let i = L - 12; i < L - 2; i++) if (i >= 0) span.push(['L', i, sunkL[i], rest[i]]);
      for (let i = R + 2; i < R + 12; i++) if (i < rest.length) span.push(['R', i, sunkR[i], rest[i]]);
      const upL = Math.max(...span.filter(p => p[0] === 'L').map(p => (p[2] || 0) - (p[3] || 0)));
      const upR = Math.max(...span.filter(p => p[0] === 'R').map(p => (p[2] || 0) - (p[3] || 0)));
      let steep = 0;
      for (let k = 1; k < span.length; k++) if (span[k][0] === span[k - 1][0] && span[k][1] === span[k - 1][1] + 1)
        steep = Math.max(steep, Math.abs((span[k][2] || 0) - (span[k - 1][2] || 0)));
      const restSet = new Set(rest.filter(t => t !== null));
      // no horn at either end: from each end in, once the top reaches its
      // full height it stays there at least 8 px before anything dips it
      const full = Math.max(...restSet);
      const horn = [rest.slice(0, 3 * TILE), rest.slice(-3 * TILE).reverse()].some(seg => {
        const i = seg.findIndex(t => t === full);
        return i < 0 || seg.slice(i, i + 8).some(t => t !== full); });
      rec('desk art', 'the cushion is drawn soft: its top is not flat at rest and has no horns at its ends, and standing in it the filling is pushed up beside him in steps of a pixel',
          uc >= 0 && awayOk && inOk && restSet.size >= 3 && new Set(mid).size >= 2 && !horn && upL >= 2 && upR >= 2 && steep <= 1 && span.length >= 18,
          `cushion cols ${uc}-${ue}: at rest its top runs ${Math.min(...restSet)}-${Math.max(...restSet)}px over the seat (${restSet.size} heights, ${new Set(mid).size} in its middle), a horn at an end ${horn}; ` +
          `standing in it, beside his boots it rose up to ${upL}px left and ${upR}px right, steepest step ${steep}px (away from it first: ${awayOk}; in it: ${inOk})`);
      // IT MOVES (REVIEW-DESK-2, finding 4: the dent came and went in one
      // frame): dropped in, a column 4 px outside his trailing side sinks
      // over several frames, a pixel past where it settles; taken off, it
      // comes back up over several frames.
      const col = () => { const t = tops(); return t[Math.round(player.x) - uc * TILE - 4]; };
      calm(); player.x = (uc + 3) * TILE; player.y = seatY - player.h - 30; player.vx = player.vy = 0; player.facing = 1;
      player.onGround = false; player.coyote = 0;
      const restAt = rest[Math.round(player.x) - uc * TILE - 4];
      const down = []; let landed = -1;
      for (let i = 0; i < 40; i++) { steps(1); if (landed < 0 && onCushion(player)) landed = i; if (landed >= 0 && down.length < 14) down.push(col()); }
      const settledAt = down[down.length - 1], deepest = Math.min(...down);
      const x0 = player.x; player.x = (uc - 2) * TILE + 1; player.y = seatY - player.h; steps(1);
      const back = [];
      for (let i = 0; i < 14; i++) { const t = tops(); back.push(t[Math.round(x0) - uc * TILE - 4]); steps(1); }
      const firstDrop = restAt - down[0], stepsDown = down.findIndex(t => t === deepest);
      rec('desk art', 'the cushion sinks in over a few frames as he lands, a pixel past where it settles, and springs back over a few as he leaves',
          landed >= 0 && firstDrop < restAt - deepest && stepsDown >= 2 && deepest === settledAt - 1 && back[0] < restAt && back[back.length - 1] === restAt && back.findIndex(t => t === restAt) >= 4,
          `one column beside him, at rest ${restAt}px: from landing ${down.join(', ')}; after he left ${back.join(', ')}`);
    }
    // THE EDGE IN FRONT OF HIS BOOTS (REVIEW-DESK-3, finding 1): it rises
    // with the sag over several frames as he lands, not all in one; and at
    // the cushion's end it stops where the cushion does, never standing on
    // the bare seat. Read off the drawn frame in the cushion's own colours.
    {
      let uc = -1, ur = 0;
      for (let r = -UPPER; r < 0 && uc < 0; r++) for (let c = 0; c < COLS; c++) if (tileAt(c, r) === 'u') { uc = c; ur = r; break; }
      const seatY = ur * TILE;
      const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
      const own = [CUSHION.face, CUSHION.puff].map(rgb);
      // cushion-coloured pixels in world columns [xa, xb), in the 8 px above the seat
      const count = (xa, xb) => {
        draw();
        const x0 = xa - Math.round(cam.x), y0 = seatY - 8 - Math.round(cam.y), w = xb - xa;
        const img = ctx.getImageData(x0, y0, w, 8).data; let n = 0;
        for (let p = 0; p < img.length; p += 4) if (own.some(c => c[0] === img[p] && c[1] === img[p + 1] && c[2] === img[p + 2])) n++;
        return n;
      };
      calm(); player.x = (uc + 3) * TILE; player.y = seatY - player.h - 30; player.vx = player.vy = 0; player.onGround = false; player.coyote = 0;
      const box = () => [Math.round(player.x), Math.round(player.x + player.w)];
      const rise = []; let landed = false;
      for (let i = 0; i < 40 && rise.length < 8; i++) { steps(1); if (onCushion(player)) landed = true; if (landed) rise.push(count(...box())); }
      const grew = rise.findIndex(n => n === Math.max(...rise));
      // at its near end: his middle over the first cushion tile, his box out over the bare seat
      calm(); player.x = uc * TILE - 8; player.y = seatY - player.h; player.vx = player.vy = 0; steps(20);
      const atEnd = onCushion(player) && player.x < uc * TILE;
      const past = count(Math.round(player.x) - 3, uc * TILE + 3);
      rec('desk art', 'the cushion\'s edge in front of his boots rises over several frames as he lands, and stops where the cushion does',
          uc >= 0 && rise.length === 8 && rise[0] < Math.max(...rise) && grew >= 2 && atEnd && past === 0,
          `cushion-coloured pixels over his boots from landing: ${rise.join(', ')}; standing at its end (${atEnd}), ${past} on the bare seat past it`);
    }
    // THE PENCILS ARE NOT RAMPS: drawn alone, the body behind the painted end
    // goes back no further than the room's other depths, at 45 degrees.
    {
      const probe = { x: 20, y: 40, w: 16, h: 14, spin: 0, hue: 0 };
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 80, 80);
      drawPencil(probe);
      const img = ctx.getImageData(0, 0, 80, 80).data; ctx.restore();
      let x1 = -1, y0 = 99;
      for (let y = 0; y < 80; y++) for (let x = 0; x < 80; x++) if (img[(y * 80 + x) * 4 + 3] > 0) { x1 = Math.max(x1, x); y0 = Math.min(y0, y); }
      const back = x1 - (probe.x + probe.w), up = (probe.y + 7 - 8) - y0;   // past the painted end's right edge and above its top
      draw();                                            // put the frame back
      rec('desk art', 'a pencil\'s body goes back into the room at most 8 px, at 45 degrees - not a 22 px ramp',
          back >= 3 && back <= 8 && Math.abs(up - back) <= 1,
          `the body goes ${back}px right and ${up}px up past its painted end`);
    }
  } finally { clear(); reset(); Sfx.muted = wasMuted; }

  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  return { passed: out.length - failures.length, of: out.length, failures, lines };
}
