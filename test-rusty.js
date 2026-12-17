// Tests for the rusty tin soldier - phase 3's first character, and the first
// test of whether phase 1's pose system actually carries to a second body.
//
//   eval(await (await fetch('test-rusty.js?x='+Date.now())).text()); runRustyTests()
//
// Four of these are counter-examples for faults that were really here, and
// every one of them was invisible to a reading of the code:
//
//   * the march cycle had six frames and ONE drawing. The legs were six rows
//     tucked under an eleven-wide torso and the stride moved them one pixel,
//     so the whole cycle changed 0 pixels between three of its frames. It
//     looked exactly like working code.
//   * the rifle pointed at the player in every pose, so the wind-up - the
//     entire fairness argument for this round - had nothing to announce. A
//     tell is a DIFFERENCE, and there was nothing to differ from.
//   * the tell's timer lived in game.js and its drawing lived in rusty.js,
//     one typed number apart. A telegraph whose picture and whose timer
//     disagree is worse than none, because the player learns the picture.
//   * the muzzle was a hand-written offset. Phase 2 spent three rounds
//     finding exactly that bug on the player's own flash; it is measured
//     against the drawn frame here from the start.

// WIND RUNS DOWN (excitement round 8) is a switch, on by default. This
// suite's checks measure the level as it was, so it holds the switch off
// while it runs and puts back what it found; a check of the drain sets it
// on itself.
function runRustyTests() {
  const keep = settings.drain, keepBoss = settings.boss; settings.drain = false; settings.boss = false;   // round 11: the carousel off, as the drain
  try { return runRustyTestsAsWas(); } finally { settings.drain = keep; settings.boss = keepBoss; }
}
function runRustyTestsAsWas() {
  const out = [];
  const rec = (area, name, pass, detail) => out.push({ area, name, pass, detail });
  const sheet = Rusty.sheet, F = Rusty.frame;

  // Read one pose out of the baked atlas as pixels, facing right.
  const scratch = document.createElement('canvas');
  scratch.width = F.w; scratch.height = F.h;
  const sx = scratch.getContext('2d', { willReadFrequently: true });
  const pixelsOf = name => {
    sx.clearRect(0, 0, F.w, F.h);
    sx.drawImage(sheet.canvas, sheet.index[name] * F.w, 0, F.w, F.h, 0, 0, F.w, F.h);
    return sx.getImageData(0, 0, F.w, F.h).data;
  };
  const differ = (a, b) => {
    let n = 0;
    for (let i = 0; i < a.length; i += 4) {
      if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) n++;
    }
    return n;
  };
  // The ink in a band of rows, which is how "do the legs move" gets asked
  // without caring what the arms are doing.
  const inkRows = (px, y0, y1) => {
    const cols = [];
    for (let y = y0; y < y1; y++) for (let x = 0; x < F.w; x++) {
      if (px[(y * F.w + x) * 4 + 3] > 8) cols.push(x);
    }
    return cols;
  };

  // ---------------------------------------------------------- the sheet --
  const missing = [];
  for (const [name, clip] of Object.entries(Rusty.clips)) {
    for (const [pose] of clip.frames) if (!sheet.has(pose)) missing.push(`${name}:${pose}`);
  }
  rec('sheet', 'every clip names a pose that exists', missing.length === 0,
      missing.join(', ') || `${Object.keys(Rusty.clips).length} clips, ${sheet.names.length} poses baked`);

  // Every pose needs its white-highlighted twin, because a bullet can land
  // in any of them. A missing one falls back silently to the unflashed pose,
  // which is a hit with no feedback at all.
  const noHit = sheet.names.filter(n => !n.endsWith('Hit') && !sheet.has(n + 'Hit'));
  rec('sheet', 'every pose has a hit frame baked beside it', noHit.length === 0,
      noHit.join(', ') || `${sheet.names.length / 2} poses, each with a twin`);

  // --------------------------------------------------------- the march ---
  // The fault this suite exists for. Not "the frames differ" - the LEGS have
  // to differ, and by enough to see.
  // The BOOTS, not the whole leg band: the rifle droops into the thigh rows
  // at rest, so a band that started at the hip was measuring the barrel and
  // reported the same 25px span for all six frames. The bottom two rows are
  // boot and nothing else.
  const legY0 = Rusty.anchor.y + 22, legY1 = Rusty.anchor.y + 24;
  const spans = [];
  for (let i = 1; i <= 6; i++) {
    const cols = inkRows(pixelsOf('march' + i), legY0, legY1);
    spans.push(cols.length ? Math.max(...cols) - Math.min(...cols) + 1 : 0);
  }
  const widest = Math.max(...spans), narrowest = Math.min(...spans);
  rec('march', 'the legs actually open and close across the cycle', widest - narrowest >= 3,
      `leg span runs ${narrowest}px to ${widest}px across the six frames (it was 10 to 10)`);

  // ALL PAIRS, not neighbours. The first version of this check compared
  // (1,2) (2,3) ... (6,1) and reported "the smallest change between
  // neighbouring frames is 36 pixels" while march3 and march6 were byte for
  // byte the same image. A check written to catch "six frames and one
  // drawing" has to look at every pair, or it is six frames and one drawing
  // in a different place.
  let worst = Infinity, worstPair = '';
  for (let i = 1; i <= 6; i++) for (let j = i + 1; j <= 6; j++) {
    const d = differ(pixelsOf('march' + i), pixelsOf('march' + j));
    if (d < worst) { worst = d; worstPair = `march${i}/march${j}`; }
  }
  rec('march', 'and no two frames of it are the same drawing, any pair', worst > 12,
      `the closest pair anywhere in the cycle is ${worstPair} at ${worst} pixels`);

  // Six frames with three outlines is a tone swap, not a walk. The outline
  // is what survives being small and being seen out of the corner of an eye.
  const shapes = new Set();
  for (let i = 1; i <= 6; i++) {
    const px = pixelsOf('march' + i);
    let sig = '';
    for (let y = 0; y < F.h; y++) {
      let lo = -1, hi = -1;
      for (let x = 0; x < F.w; x++) if (px[(y * F.w + x) * 4 + 3] > 8) { if (lo < 0) lo = x; hi = x; }
      sig += `${lo},${hi};`;
    }
    shapes.add(sig);
  }
  rec('march', 'and the cycle has six silhouettes, not three', shapes.size === 6,
      `${shapes.size} distinct outlines across the six frames (it was 3)`);

  // A walk is a foot leaving the floor.
  //
  // Measured as the ink in the bottom row of the boots, NOT as the lowest
  // drawn row: one foot is planted at every instant of a walk, so the lowest
  // row is constant by definition and the first version of this check
  // asserted something that can never be true. Two feet down fills that row
  // twice over; one foot up halves it.
  const floorRow = Rusty.anchor.y + 23;
  const onFloor = [];
  for (let i = 1; i <= 6; i++) {
    const px = pixelsOf('march' + i);
    let n = 0;
    for (let x = 0; x < F.w; x++) if (px[(floorRow * F.w + x) * 4 + 3] > 8) n++;
    onFloor.push(n);
  }
  rec('march', 'and a foot actually leaves the ground',
      Math.max(...onFloor) - Math.min(...onFloor) >= 3,
      `the bottom row carries ${Math.min(...onFloor)}-${Math.max(...onFloor)} pixels of boot across the cycle (it was 8-8)`);

  // ---------------------------------------------------------- the tell ---
  // The rifle has to MOVE through the wind-up, or there is nothing to read.
  const tipOf = name => {
    const m = sheet.marks[name] && sheet.marks[name].muzzle;
    return m ? { x: m[0], y: m[1] } : null;
  };
  const rest = tipOf('stand'), ready = tipOf('aim');
  rec('tell', 'the rifle is down at rest and level to fire', rest && ready && rest.y - ready.y >= 4,
      rest && ready ? `the muzzle sits ${rest.y - ready.y}px lower when he is standing about` : 'no muzzle mark');

  // All seven frames, not the first three. The wind-up grew from three poses
  // to seven and this check went on measuring the first three of them.
  //
  // It opens with a PLANT - he settles a row DOWN before the rifle starts
  // coming up - so the muzzle is allowed to dip on frame one and only on
  // frame one. After that it may never go back down: a telegraph that
  // retreats is a telegraph the player reads as finished.
  const windY = Array.from({ length: 7 }, (_, i) => tipOf('wind' + (i + 1)).y);
  const afterPlant = windY.slice(1);
  const rising = afterPlant.every((y, i) => i === 0 || y <= afterPlant[i - 1]) &&
                 windY[0] >= rest.y && windY[6] <= ready.y;
  rec('tell', 'and it comes up through the wind-up, never back down', rising,
      `muzzle rows ${rest.y} -> ${windY.join(' -> ')} (aim sits at ${ready.y})`);

  // The first third of the telegraph has to be worth something. Round 1's
  // wind1 differed from standing about by 27 pixels, every one of them
  // rifle, moved one row - no change in the key, the legs, the cap or the
  // head, and an identical boot span. A third of the warning was a held
  // frame with a rounding error on it, so the readable tell was 14 ticks,
  // not 21. The plant is measured on the SILHOUETTE, because an outline
  // change is what reads at the edge of the screen.
  const outline = name => {
    const px = pixelsOf(name);
    let s = '';
    for (let y = 0; y < F.h; y++) {
      let lo = -1, hi = -1;
      for (let x = 0; x < F.w; x++) if (px[(y * F.w + x) * 4 + 3] > 8) { if (lo < 0) lo = x; hi = x; }
      s += `${lo},${hi};`;
    }
    return s;
  };
  const standRows = outline('stand').split(';'), w1Rows = outline('wind1').split(';');
  const movedRows = standRows.filter((r, i) => r !== w1Rows[i]).length;
  rec('tell', 'and its first frame changes his outline, not one line of rifle',
      movedRows >= 6 && differ(pixelsOf('stand'), pixelsOf('wind1')) >= 40,
      `${movedRows} rows of silhouette change and ${differ(pixelsOf('stand'), pixelsOf('wind1'))} pixels ` +
      `between standing and the plant (it was 2 rows and 27 pixels, all of them barrel)`);

  // The key is called the tell in this file's own header, in capitals. It
  // had better move. Round 1's bow had two width states and the three wind
  // poses sampled them so that wind1's key was byte-identical to stand's:
  // about two pixels of rotation across the whole telegraph, on the last
  // frame of three.
  // NORMALISED against the bow's own bounding box, which is the whole point.
  //
  // The first version of this check built its signature from absolute pixel
  // indices. `lean` and `bob` move the key, so every wind frame got a
  // different signature and it reported "5 distinct bow shapes across the 7
  // wind frames" while there was exactly ONE: a static ring being carried
  // about by a leaning torso, with a single highlight pixel toggling. It was
  // measuring translation and reporting rotation - the same class of
  // instrument fault that let both of round 1's blockers ship, written in
  // the same commit that removed it from the interrupt check.
  //
  // A check that cannot fail is worse than no check, because it is evidence.
  const brass = new Set(Object.values(Rusty.palette.brass));
  const keyShape = name => {
    const px = pixelsOf(name);
    const pts = [];
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 250) continue;
      const hex = '#' + [px[i], px[i + 1], px[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');
      // Colour is part of the drawing, not decoration: the two three-quarter
      // positions of a bow are the same width and are told apart only by
      // whether you are looking at its lit face or its shaded back. A
      // signature that records position alone calls them the same shape.
      if (brass.has(hex)) pts.push([(i / 4) % F.w, Math.floor((i / 4) / F.w), hex]);
    }
    if (!pts.length) return '';
    const x0 = Math.min(...pts.map(p => p[0])), y0 = Math.min(...pts.map(p => p[1]));
    return pts.map(p => `${p[0] - x0},${p[1] - y0},${p[2]}`).sort().join(' ');
  };
  const windKeys = new Set(Array.from({ length: 7 }, (_, i) => keyShape('wind' + (i + 1))));
  const marchKeys = new Set(Array.from({ length: 6 }, (_, i) => keyShape('march' + (i + 1))));
  rec('tell', 'the key on his back actually turns, where it is drawn and not where it sits',
      windKeys.size >= 4 && marchKeys.size >= 4,
      `${windKeys.size} bow shapes across the 7 wind frames and ${marchKeys.size} across the march, ` +
      `measured against the bow's own box (the absolute version of this check said 5 and 5 when the answer was 1 and 4)`);

  // The wind clip gets the same all-pairs treatment the march has. Round 2
  // added that check for the march only, and then put a one-pixel pair in
  // the wind clip it had just rewritten: wind6 and wind7 were the same
  // drawing, so the last six ticks of a twenty-one tick warning were held.
  let wWorst = Infinity, wPair = '';
  for (let i = 1; i <= 7; i++) for (let j = i + 1; j <= 7; j++) {
    const d = differ(pixelsOf('wind' + i), pixelsOf('wind' + j));
    if (d < wWorst) { wWorst = d; wPair = `wind${i}/wind${j}`; }
  }
  rec('tell', 'and no two frames of the telegraph are the same drawing', wWorst > 12,
      `the closest pair anywhere in the wind-up is ${wPair} at ${wWorst} pixels (wind6/wind7 were 1)`);

  // The timer and the drawing are one number apart in two files. This is the
  // check that keeps them honest.
  const clipTicks = Rusty.clips.wind.frames.reduce((a, f) => a + f[1], 0);
  rec('tell', 'the wind-up lasts exactly as long as the clip that draws it',
      Math.abs(clipTicks / 60 - WIND) < 1e-9,
      `clip ${clipTicks} ticks, WIND ${Math.round(WIND * 60)} ticks`);

  // And it has to be long enough to be worth having. Twelve frames is about
  // the floor of human reaction; anything under it is decoration.
  //
  // Deliberately NOT stated as "px of running room at RUN", which is what
  // this said before and is arithmetic that does not describe the mechanic:
  // he re-aims at the player's centre at the instant of launch, so distance
  // travelled during the wind is not distance gained. What the window buys
  // is the chance to break line of sight or to shoot him first.
  rec('tell', 'and it is long enough to react to', clipTicks >= 18,
      `${clipTicks} ticks, ${(clipTicks / 60 * 1000).toFixed(0)}ms - against roughly 200ms of human reaction`);

  // --------------------------------------------------------- the muzzle --
  // Measured against the drawing, not against a number typed next to it.
  const muzzleWhy = [];
  for (const name of ['aim', 'fire1', 'wind3']) {
    const px = pixelsOf(name), m = tipOf(name);
    // the brightest steel within three pixels of where the mark claims to be
    let found = false;
    for (let dy = -2; dy <= 2 && !found; dy++) for (let dx = -3; dx <= 1 && !found; dx++) {
      const X = m.x + dx, Y = m.y + dy;
      if (X < 0 || Y < 0 || X >= F.w || Y >= F.h) continue;
      if (px[(Y * F.w + X) * 4 + 3] > 8) found = true;
    }
    if (!found) muzzleWhy.push(`${name}: nothing drawn at ${m.x},${m.y}`);
  }
  rec('muzzle', 'the muzzle mark lands on the end of the drawn barrel', muzzleWhy.length === 0,
      muzzleWhy.join('; ') || 'aim, fire1 and wind3 all have steel under the mark');

  // -------------------------------------------------------- the palette --
  // The atlas may only contain colours this character declared, plus the
  // contour and the white of a hit. An invented colour means a drawing call
  // that bypassed the ramps, which is how a palette stops being a palette.
  const allowed = new Set(['#0a0c14', '#ffffff', '#241a12']);
  for (const r of Object.values(Rusty.palette)) {
    for (const k of ['dark', 'shade', 'mid', 'body', 'sheen', 'light', 'lit']) allowed.add(r[k]);
    const f = Pose.far(r);
    for (const k of ['dark', 'shade', 'mid', 'body', 'sheen', 'light', 'lit']) allowed.add(f[k]);
  }
  const seen = new Map();
  for (const name of sheet.names) {
    const px = pixelsOf(name);
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 250) continue;                        // edges and antialiasing
      const hex = '#' + [px[i], px[i + 1], px[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');
      seen.set(hex, (seen.get(hex) || 0) + 1);
    }
  }
  // Rim pixels are ramp colours by construction, so anything outside the set
  // that survives in quantity is a real stray.
  const stray = [...seen.entries()].filter(([hex, n]) => !allowed.has(hex) && n > 20);
  rec('palette', 'nothing is painted in a colour he did not declare', stray.length === 0,
      stray.map(([h, n]) => `${h} x${n}`).join(', ') || `${seen.size} colours, all of them his`);

  // ------------------------------------------------------- against him ---
  // He must lose to the hero. An enemy drawn brighter than the player is a
  // game that reads backwards, and it is the easiest mistake to make when a
  // character is designed on its own against a flat background.
  const luma = px => {
    let sum = 0, n = 0;
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 250) continue;
      sum += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]; n++;
    }
    return n ? sum / n : 0;
  };
  const hero = (() => {
    const c = document.createElement('canvas');
    c.width = Soldier.frame.w; c.height = Soldier.frame.h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(Soldier.sheet.canvas, Soldier.sheet.index.idle1 * Soldier.frame.w, 0,
                Soldier.frame.w, Soldier.frame.h, 0, 0, Soldier.frame.w, Soldier.frame.h);
    return luma(g.getImageData(0, 0, c.width, c.height).data);
  })();
  const mine = luma(pixelsOf('stand'));
  rec('contrast', 'he is quieter than the hero he is standing next to', mine < hero,
      `rusty ${mine.toFixed(1)} luma against the soldier's ${hero.toFixed(1)}`);

  // ------------------------------------------------------ the behaviour --
  // The tell has to survive contact with the simulation, not just the atlas.
  const wasState = state;
  reset();
  const e = enemies.find(x => x.kind === 't');
  enemies.length = 0; enemies.push(e);
  player.x = e.x - 90; player.y = e.y; player.vx = player.vy = 0; player.invuln = 999;
  let fireAtFrame = -1, windFrames = 0, clips = new Set();
  const windPoses = new Set();
  for (let i = 0; i < 400; i++) {
    const held = tick(1 / 60);
    draw();
    afterDraw(1 / 60, held);
    clips.add(e.anim.name);
    // The POSE, not just the clip name. This check counted frames where
    // `anim.name === 'wind'` and passed with every one of those frames
    // drawing `wind1`, because round 4 moved `a.advance` out of rustyArt
    // and the name is set by `a.set` regardless. The clip being named is
    // not the telegraph; the seven drawings are.
    if (e.anim.name === 'wind') { windFrames++; windPoses.add(e.anim.pose()); }
    if (ebullets.length && fireAtFrame < 0) { fireAtFrame = i; break; }
  }
  rec('play', 'he winds himself up before every shot, in the running game',
      windFrames >= 18 && fireAtFrame > 0 && windPoses.size === 7,
      `${windFrames} frames of wind-up showing ${windPoses.size} of the 7 wind drawings, ` +
      `then a bullet at frame ${fireAtFrame}`);

  // DOES THE ATLAS REACH THE SCREEN. No other check in this project asks
  // that, and round 4 proved it has to: splitting `mouseArt` out of the
  // bottom of `rustyArt` took `a.advance(artDt)` with it, the rusty
  // soldier showed one frozen pose per clip for a whole commit, and all
  // 182 checks stayed green - including the two just above and below this
  // one, which printed `march1 march1 march1` as a pass.
  //
  // Everything else here drives `a.set`/`a.advance` itself or reads
  // `anim.name`. This plays the real frame and looks at what is drawn.
  reset();
  const runner = enemies.find(x => x.kind === 't');
  player.x = runner.x - 150; player.y = runner.y; player.invuln = 999;
  const marchPoses = new Set(), seenPoses = new Set();
  for (let i = 0; i < 180; i++) {
    const held = tick(1 / 60);
    draw();
    afterDraw(1 / 60, held);
    seenPoses.add(runner.anim.pose());
    if (runner.anim.name === 'march') marchPoses.add(runner.anim.pose());
  }
  rec('play', 'and the drawing ADVANCES in the running game, not merely gets named',
      marchPoses.size >= 6,
      `${marchPoses.size} distinct march drawings and ${seenPoses.size} distinct poses in all ` +
      `across 180 frames of the real loop (with a.advance removed the first figure is 1)`);

  // Being shot has to interrupt it, and "interrupt" has to mean the SHOT
  // does not happen - not that a different picture plays while the timer
  // runs on underneath.
  //
  // The first version of this check asserted `e.anim.name === 'hurt'` and
  // printed "he wound on through being shot" when it failed. He did wind on
  // through being shot: e.wind was 0.35 before the bullet and 0.35 after it,
  // and he fired on the same tick either way. The check was reading the
  // drawing and reporting it as the simulation, which is the exact fault
  // phase 2 spent its last round removing from the other suite. It is the
  // reason this shipped, so it is measured from the other end now: shoot him
  // mid-tell with a real bullet and assert that NO bullet of his arrives.
  const shootHimMidTell = interrupt => {
    reset();
    const t = enemies.find(x => x.kind === 't');
    enemies.length = 0; enemies.push(t);
    player.x = t.x - 90; player.y = t.y; player.vx = player.vy = 0; player.invuln = 999;
    let windSeen = 0, hitAt = -1, windAtHit = -1;
    for (let i = 0; i < 500; i++) {
      const held = tick(1 / 60); draw(); afterDraw(1 / 60, held);
      if (t.wind > 0) {
        windSeen++;
        if (interrupt && hitAt < 0 && windSeen === 4) {
          windAtHit = t.wind;
          bullets.push({ x: t.x + 1, y: t.y + t.h / 2 - 2, w: 4, h: 4,
                         vx: 400, vy: 0, life: 1, dmg: 1 });
          hitAt = i;
        }
      }
      if (ebullets.length) return { fired: true, at: i, hitAt, windAtHit, wind: t.wind, hp: t.hp };
    }
    return { fired: false, at: -1, hitAt, windAtHit, hp: t.hp };
  };
  const clean = shootHimMidTell(false);
  const shot = shootHimMidTell(true);
  // He is allowed to wind up AGAIN once his cooldown has run - that is him
  // being a threat, not the bug. What must not happen is the shot he was
  // already winding arriving on schedule underneath the stagger. So the
  // measure is frames from the hit to the next bullet of his: the wind had
  // about 18 ticks left on it, and the cooldown a stagger costs him is a
  // second or more.
  const gap = shot.fired ? shot.at - shot.hitAt : 999;
  rec('play', 'and shooting him mid-tell costs him the shot, not just the picture',
      clean.fired && shot.hp < 2 && gap >= 55,
      clean.fired
        ? `the interrupted wind had ${Math.round(shot.windAtHit * 60)} ticks left; the next shot came ` +
          `${gap === 999 ? 'not at all' : gap + ' frames'} after the hit, and he is down to ${shot.hp}hp`
        : 'he never fired even when left alone - the probe is wrong, not the game');

  // He has to face what he is shooting at. Twenty-one ticks is sixty-seven
  // pixels and he is sixteen wide, so crossing him mid-tell is the obvious
  // thing to do with a telegraph - and round 1 froze e.dir for the whole
  // wind, so the flash appeared 8px off his BACK, the bullet crossed his own
  // body, and he played a firing pose aimed the other way.
  reset();
  const e3 = enemies.find(x => x.kind === 't');
  enemies.length = 0; enemies.push(e3);
  player.x = e3.x - 90; player.y = e3.y; player.vx = player.vy = 0; player.invuln = 999;
  // He starts his wind NOW, with the hero 90px to one side. Since stage C
  // the first soldier stands on the floor rather than a shelf, and left to
  // the grace period and his own cooldown he walked up to the hero and began
  // winding with him directly overhead - a bearing with no side to it.
  grace = 0; e3.cool = 0;
  let crossed = false, dirAtFire = 0, bulletVx = 0, muzzleDx = 0;
  for (let i = 0; i < 500; i++) {
    const held = tick(1 / 60); draw(); afterDraw(1 / 60, held);
    if (e3.wind > 0 && !crossed) { player.x = e3.x + 90; crossed = true; }   // cross him mid-tell
    if (ebullets.length) {
      dirAtFire = e3.dir;
      bulletVx = ebullets[0].vx;
      muzzleDx = muzzleOf(e3).x - (e3.x + e3.w / 2);
      break;
    }
  }
  // STAGE A CHANGED THE ANSWER, ON PURPOSE (CHALLENGE-PLAN.md decision 4,
  // Fahad, Dec 10): he fires along the bearing he had when the wind
  // started, so crossing him mid-tell now takes you OUT of the shot. He
  // was crossed from his left to his right, so he faces, flashes and fires
  // to the LEFT - where you were. What round 1 got wrong, and this still
  // holds him to, is those three disagreeing with each other.
  rec('play', 'crossed mid-tell, he fires along his first bearing, and faces and flashes the same way',
      crossed && dirAtFire < 0 && bulletVx < 0 && muzzleDx < 0,
      `facing ${dirAtFire > 0 ? 'right' : 'left'}, bullet vx ${bulletVx.toFixed(0)}, ` +
      `muzzle ${muzzleDx.toFixed(1)}px from his centre on the side he is shooting`);

  // The picture must not change while the world is stopped. Round 1 chose
  // the clip from a position delta measured inside draw(), and update() does
  // not run during hit-stop - so e.x could not change, a marching soldier
  // was classified as standing still, and his legs snapped shut for exactly
  // the three frames the freeze exists to let you look at.
  reset();
  const walker = enemies.find(x => x.kind === 't');
  player.x = walker.x - 150; player.y = walker.y; player.invuln = 999;
  const posesWhileFrozen = [];
  let before = null;
  for (let i = 0; i < 300; i++) {
    player.down = 1;                           // on camera, but he cannot see you
    const held = tick(1 / 60);
    draw();
    if (!held && walker.anim.name === 'march' && before === null && i > 40) {
      before = walker.anim.pose();
      Fx.hold(0.05);                           // freeze the world, as a kill does
    } else if (held) posesWhileFrozen.push(`${walker.anim.name}:${walker.anim.pose()}`);
    afterDraw(1 / 60, held);
    if (posesWhileFrozen.length >= 3) break;
  }
  player.down = 0;
  // `before` is the POSE now, so this asserts the frozen frames show the
  // SAME drawing the freeze began on, rather than merely some march drawing.
  //
  // It still cannot catch a globally frozen animation, and that is worth
  // saying rather than implying otherwise: with `a.advance` removed this
  // check passes, reporting march1 march1 march1, because march1 genuinely
  // is what was on screen when the freeze started. That is not a weakness
  // this check can fix - it asks about hit-stop, and "the drawing never
  // advances at all" is a different question. The ADVANCES check above is
  // the one that asks it, and it is the one that goes red.
  const stillMarching = posesWhileFrozen.length === 3 &&
                        posesWhileFrozen.every(p => p.startsWith('march')) &&
                        posesWhileFrozen.every(p => p.split(':')[1] === before);
  rec('play', 'and a freeze does not snap a marching soldier to standing',
      stillMarching,
      `was ${before}; across the frozen frames: ${posesWhileFrozen.join(' ') || 'never froze'}`);

  reset();
  state = wasState;

  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  console.log(`${out.length - failures.length}/${out.length} passed`);
  return { passed: out.length - failures.length, of: out.length, failures, lines };
}
