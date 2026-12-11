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

function runDeskTests() {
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
      clear();
      // ...and comes down short of the pencils, not on them.
      const at = (player.x + player.w) / TILE, pen = Math.min(...rollers.map(r => r.x0)) / TILE;
      rec('camera', 'a drop off the desk shows the floor for the last fifth of a second before he lands, short of the pencils', landed && shown >= 12 && at < pen,
          `dropped off the desk's end at col ${end}: landed ${landed}, his front edge at col ${at.toFixed(1)} (the first pencil at ${pen.toFixed(1)}); ` +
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
      let book = zc; while (book < COLS && tileAt(book, -14) !== 'K') book++;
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
  } finally { clear(); reset(); Sfx.muted = wasMuted; }

  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  return { passed: out.length - failures.length, of: out.length, failures, lines };
}
