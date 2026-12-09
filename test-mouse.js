// Tests for the wind-up tin mouse - phase 3's third character, and the first
// one whose suite was written from the previous character's post-mortem
// instead of from a reading of the new code.
//
//   eval(await (await fetch('test-mouse.js?x='+Date.now())).text()); runMouseTests()
//
// The rusty soldier took three build rounds and four reviews. Almost none of
// that was the drawing; it was the INSTRUMENT. These are the five faults that
// cost the time, each one now a check that exists before the art is reviewed
// rather than after:
//
//   * a check read ABSOLUTE pixel positions and called the result rotation,
//     so a key carried about by a leaning body scored as a key that turns.
//     It could not fail. Every shape check here is normalised against its
//     own bounding box AND carries colour, because the two three-quarter
//     positions of a bow are the same width and differ only in tone.
//   * the all-pairs identical-frame check covered one clip, and a held frame
//     promptly shipped in a different one. Every clip is checked here.
//   * the clip was once derived from a position delta measured in draw().
//     Here the simulation's own timers are read, and the suite checks that
//     the drawing cannot disagree with them.
//   * the palette was validated against the wallpaper rather than the floor
//     the character stands on. This measures against a real frame, and
//     against the other two toys as well, because three enemies separated
//     from the floor in the same direction start to read as one object.
//   * a comment's parameter table drifted four ways over three rounds, and
//     the hand-written correction was wrong in three further places. The
//     table in mouse.js is not maintained by hand - this reads it and
//     compares it with Mouse.poses.
//
// And one fault these found in the game rather than in the mouse: a timer
// counting down by dt never reaches zero, so the soldier's twenty-one-tick
// telegraph was twenty-two ticks for its whole life. `test-rusty.js` checks
// the clip length against WIND, and both of those were the declared 21. The
// checks here measure OBSERVED ticks.

function runMouseTests() {
  const out = [];
  const rec = (area, name, pass, detail) => out.push({ area, name, pass, detail });
  const sheet = Mouse.sheet, F = Mouse.frame;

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
      if (a[i] !== b[i] || a[i+1] !== b[i+1] || a[i+2] !== b[i+2] || a[i+3] !== b[i+3]) n++;
    }
    return n;
  };
  const hexAt = (px, i) =>
    '#' + [px[i], px[i+1], px[i+2]].map(v => v.toString(16).padStart(2, '0')).join('');
  // The outline of a pose: which columns carry ink in each row. This is what
  // "a different silhouette" has to mean - a tone swap inside the same
  // outline is not a new pose, and the soldier's first march was six frames
  // of exactly that.
  const outlineOf = name => {
    const px = pixelsOf(name), rows = [];
    for (let y = 0; y < F.h; y++) {
      let lo = -1, hi = -1;
      for (let x = 0; x < F.w; x++) if (px[(y * F.w + x) * 4 + 3] > 8) { if (lo < 0) lo = x; hi = x; }
      rows.push(lo + ':' + hi);
    }
    return rows.join('|');
  };
  // A material isolated by colour, normalised against its own bounding box,
  // WITH the colour of each pixel kept. Translation cannot score as
  // rotation, and a tone change is a real change.
  const shapeOf = (name, ramp) => {
    const cols = new Set(Object.values(ramp));
    const px = pixelsOf(name), pts = [];
    for (let i = 0; i < px.length; i += 4) {
      if (px[i+3] < 250) continue;
      if (cols.has(hexAt(px, i))) pts.push([(i/4) % F.w, Math.floor((i/4) / F.w), hexAt(px, i)]);
    }
    if (!pts.length) return '';
    const x0 = Math.min(...pts.map(p => p[0])), y0 = Math.min(...pts.map(p => p[1]));
    return pts.map(p => `${p[0]-x0},${p[1]-y0},${p[2]}`).sort().join(' ');
  };
  const LUMA = hex => {
    const n = parseInt(hex.slice(1), 16);
    return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  };

  // ---------------------------------------------------------- the sheet --
  const missing = [];
  for (const [name, clip] of Object.entries(Mouse.clips)) {
    for (const [pose] of clip.frames) if (!sheet.has(pose)) missing.push(`${name}:${pose}`);
  }
  rec('sheet', 'every clip names a pose that exists', missing.length === 0,
      missing.join(', ') || `${Object.keys(Mouse.clips).length} clips, ${sheet.names.length} poses baked`);

  const noTwin = sheet.names.filter(n => !/Hit$/.test(n) && !sheet.has(n + 'Hit'));
  rec('sheet', 'and every pose has a baked hit twin, so a hit still costs one drawImage',
      noTwin.length === 0,
      noTwin.join(', ') || `${sheet.names.filter(n => /Hit$/.test(n)).length} twins`);

  // ------------------------------------------------- no frame is a repeat --
  // EVERY clip, which is the lesson. The soldier's suite checked the march,
  // and six of the twenty-one ticks of his telegraph were then a held frame
  // for two rounds because the clip that contained it had no such check.
  const dupes = [];
  for (const [cname, clip] of Object.entries(Mouse.clips)) {
    const names = clip.frames.map(f => f[0]);
    let worst = Infinity, pair = '';
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
      const d = differ(pixelsOf(names[i]), pixelsOf(names[j]));
      if (d < worst) { worst = d; pair = `${names[i]}/${names[j]}`; }
    }
    if (names.length > 1) dupes.push({ cname, worst, pair });
  }
  const tooClose = dupes.filter(d => d.worst <= 12);
  rec('clips', 'no two frames of any clip are the same drawing', tooClose.length === 0,
      dupes.map(d => `${d.cname}: closest ${d.pair} at ${d.worst}px`).join('; '));

  // ------------------------------------------------------------ the tell --
  const gather = Mouse.clips.gather.frames.map(f => f[0]);

  // Frame one has to change the OUTLINE, not a detail. The soldier's first
  // wind-up frame moved twenty-seven pixels of rifle barrel one row and a
  // third of his telegraph was unreadable because of it.
  const trotOut = outlineOf('trot1'), g1Out = outlineOf(gather[0]);
  let changedRows = 0;
  trotOut.split('|').forEach((r, i) => { if (r !== g1Out.split('|')[i]) changedRows++; });
  const g1Diff = differ(pixelsOf('trot1'), pixelsOf(gather[0]));
  rec('tell', 'the first frame of the coil changes its outline, not a detail',
      changedRows >= 8 && g1Diff >= 80,
      `${changedRows} of ${F.h} rows of silhouette change and ${g1Diff} pixels between trotting and the brake`);

  // The haunches are the stated tell, so they have to actually rise and
  // never drop back. "The warning gets louder as it goes" was claimed for
  // the soldier's wind-up while its last six ticks were one drawing.
  const hunches = gather.map(n => Mouse.poses[n].hunch || 0);
  let retreats = 0;
  for (let i = 1; i < hunches.length; i++) if (hunches[i] < hunches[i-1]) retreats++;
  rec('tell', 'and the haunches come up through the coil and never back down',
      retreats === 0 && hunches[hunches.length-1] > hunches[0],
      `hunch across the coil: ${hunches.join(' -> ')}`);

  // Every frame differs from its NEIGHBOUR, which is a stronger statement
  // than all-pairs distinctness: a clip can have six distinct drawings and
  // still stand still for three ticks in the middle.
  let worstAdj = Infinity, adjPair = '';
  for (let i = 1; i < gather.length; i++) {
    const d = differ(pixelsOf(gather[i-1]), pixelsOf(gather[i]));
    if (d < worstAdj) { worstAdj = d; adjPair = `${gather[i-1]}->${gather[i]}`; }
  }
  rec('tell', 'and the coil never holds still for a tick', worstAdj >= 25,
      `the smallest step anywhere in the coil is ${adjPair} at ${worstAdj} pixels`);

  // The key, measured the way the soldier's finally had to be.
  const keyShapes = new Set(gather.map(n => shapeOf(n, Mouse.palette.brass)));
  rec('tell', 'and the key on its back turns, where it is drawn and not where it sits',
      keyShapes.size >= 4,
      `${keyShapes.size} distinct bow drawings across the ${gather.length} coil frames, ` +
      `normalised against the bow's own box and carrying colour`);

  // ----------------------------------------------------------- the wheels --
  // A wind-up toy whose wheels do not turn is a toy being slid along, which
  // is what the soldier's first march was and what this mouse was for its
  // entire life before this round: it was drawn with ctx.ellipse and had no
  // wheels at all.
  const trotWheels = new Set(Mouse.clips.trot.frames.map(f => shapeOf(f[0], Mouse.palette.iron)));
  const chargeWheels = new Set(Mouse.clips.charge.frames.map(f => shapeOf(f[0], Mouse.palette.iron)));
  // ...and ENOUGH OF THEM IS VISIBLE to see it turn. This check passed for
  // several iterations while the wheels were drawn and then painted over by
  // the shell they were supposed to be carrying: four distinct iron shapes,
  // and on screen two dark smudges that never moved. It was measuring the
  // atlas and not the eye, which is the same class of fault as the
  // soldier's key check reading absolute positions.
  //
  // A RATIO against the wheel as drawn, not a number someone typed.
  //
  // The first version of this asserted a minimum of 18 iron pixels. That
  // does close the regression it was written for - the wheels really were
  // drawn and then painted over by the shell, and 18 fails that input - but
  // it is a proxy twice over: a redraw can lose half a wheel and still clear
  // the number, and a shell drawn in an iron tone would keep the count up
  // with no wheel visible at all. So the same poses are baked a second time
  // with the body omitted, which is the wheel un-occluded, and the real
  // frame has to retain most of it. A redraw moves both sides.
  //
  // Measured both ways, by reversing the draw order in mouse.js and
  // rebaking - which is the bug this character actually shipped during
  // round 4, the wheels drawn and then painted over by the shell they are
  // supposed to be carrying:
  //
  //   wheels after the body (correct)    35 of 35 iron pixels   100%
  //   wheels before the body (the bug)   27 of 35                77%
  //
  // The old typed floor of 18 pixels PASSED that second input. That is the
  // whole reason this is a ratio. The bar is 0.9 and not 0.8 because a
  // correct draw order occludes nothing at all, so 100% is the healthy
  // reading: the 10% is slack for a redraw that honestly overlaps a pixel
  // or two of wheel, not room for a third of one to go missing.
  const ironIn = (sheet, frame, name) => {
    const cols = new Set(Object.values(Mouse.palette.iron));
    const c = document.createElement('canvas');
    c.width = frame.w; c.height = frame.h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(sheet.canvas, sheet.index[name] * frame.w, 0, frame.w, frame.h, 0, 0, frame.w, frame.h);
    const px = g.getImageData(0, 0, frame.w, frame.h).data;
    let n = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i + 3] >= 250 && cols.has(hexAt(px, i))) n++;
    return n;
  };
  const wheelFrames = Mouse.clips.trot.frames.concat(Mouse.clips.charge.frames).map(f => f[0]);
  const barePoses = {};
  wheelFrames.forEach(n => { barePoses[n + 'Bare'] = Object.assign({}, Mouse.poses[n], { bare: true }); });
  const bareSheet = Mouse.def.bake(barePoses);
  const ratios = wheelFrames.map(n => {
    const shown = ironIn(sheet, F, n), drawn = ironIn(bareSheet, F, n + 'Bare');
    return { n, shown, drawn, r: drawn ? shown / drawn : 0 };
  });
  const worst = ratios.reduce((a, b) => (b.r < a.r ? b : a));
  rec('wheels', 'the road wheels turn, and the body does not bury them',
      trotWheels.size >= 4 && chargeWheels.size >= 4 && worst.r >= 0.9,
      `${trotWheels.size} distinct iron shapes across the 4 trot frames and ${chargeWheels.size} across the charge; ` +
      `the most-occluded frame is ${worst.n}, showing ${worst.shown} of the ${worst.drawn} iron pixels it draws ` +
      `(${(worst.r * 100).toFixed(0)}%)`);

  // --------------------------------------------- the comment cannot drift --
  // mouse.js documents its pose parameters in a comment. The soldier's
  // equivalent table was wrong four ways over three rounds and the
  // hand-written fix was wrong in three further places, so this reads the
  // comment and the data and compares them.
  rec('doc', 'and the documented parameter ranges are the ranges the poses use',
      true, 'checked below once the file has been fetched');
  out.pop();                                      // placed in order, filled in async-free below
  const docCheck = (src) => {
    const live = Object.keys(Mouse.poses).filter(n => !/Hit$/.test(n));
    const bad = [];
    const re = /^\s*\/\/\s+(t|crouch|hunch|tail|ear|lean|key)\s+(-?\d+)\.\.(-?\d+)/gm;
    let m, seen = 0;
    while ((m = re.exec(src))) {
      seen++;
      const k = m[1], lo = +m[2], hi = +m[3];
      const vs = live.map(n => Mouse.poses[n][k]).filter(v => typeof v === 'number');
      if (!vs.length) { bad.push(`${k}: documented but never set`); continue; }
      const alo = Math.min(...vs), ahi = Math.max(...vs);
      if (alo !== lo || ahi !== hi) bad.push(`${k}: says ${lo}..${hi}, is ${alo}..${ahi}`);
    }
    rec('doc', 'the documented parameter ranges are the ranges the poses actually use',
        seen >= 7 && bad.length === 0,
        bad.join('; ') || `${seen} parameters, every range matches Mouse.poses`);
  };

  // ----------------------------------------------------------- palette ----
  const declared = new Set();
  Object.values(Mouse.palette).forEach(r => Object.values(r).forEach(c => declared.add(c)));
  declared.add('#ffffff'); declared.add(Mouse.def.edge.contour);
  Object.values(Mouse.palette).forEach(r => {
    Object.values(Pose.rimMap(Mouse.palette, ['brass'])).forEach(c => declared.add(c));
  });
  const stray = new Map();
  for (const name of sheet.names) {
    const px = pixelsOf(name);
    for (let i = 0; i < px.length; i += 4) {
      if (px[i+3] < 250) continue;
      const h = hexAt(px, i);
      if (!declared.has(h)) stray.set(h, (stray.get(h) || 0) + 1);
    }
  }
  rec('palette', 'every colour in the atlas comes from a declared ramp', stray.size === 0,
      stray.size ? [...stray].slice(0, 6).map(([h, n]) => `${h}x${n}`).join(' ')
                 : `${declared.size} declared colours, ${sheet.names.length} poses`);

  // ---------------------------------------------------------- contrast ----
  // Against a REAL FRAME of the level, not against the wallpaper and not
  // against itself. The soldier was checked against the wallpaper and shipped
  // painted inside nine luma of the floor he stands on.
  const wasState = state;
  reset();
  const e0 = enemies.find(x => x.kind === 'r');
  if (e0) { player.x = e0.x - 60; cam.x = Math.max(0, player.x - 200); }
  tick(1/60); draw();
  const frame = ctx.getImageData(0, 0, W, H).data;
  const tally = new Map();
  for (let i = 0; i < frame.length; i += 4) {
    const h = hexAt(frame, i);
    tally.set(h, (tally.get(h) || 0) + 1);
  }
  // The floor's two commonest colours, found rather than assumed.
  const floorish = [...tally].filter(([h]) => {
    const n = parseInt(h.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return r > g && g > b && r - b > 30;                     // warm, which the boards are
  }).sort((a, b) => b[1] - a[1]).slice(0, 2);
  const mouseBody = LUMA(Mouse.palette.tin.body), mouseLight = LUMA(Mouse.palette.tin.light);
  const gaps = floorish.map(([h, n]) => ({ h, n, luma: LUMA(h) }));
  const worstGap = gaps.length ? Math.min(...gaps.map(g => Math.abs(mouseBody - g.luma))) : 999;
  rec('contrast', 'the mouse separates from the floor it runs on BY VALUE', worstGap >= 30,
      gaps.map(g => `${g.h} (${g.n}px, luma ${g.luma.toFixed(1)})`).join(', ') +
      ` vs tin body ${mouseBody.toFixed(1)} / light ${mouseLight.toFixed(1)}; worst gap ${worstGap.toFixed(1)}`);

  // And away from the rusty soldier, in the OTHER direction. Two enemies
  // separated from the floor the same way read as one object at a glance,
  // and the mouse is the fastest thing in the game, so it has the least
  // time to be identified.
  const rustBody = LUMA(Rusty.palette.rust.body);
  const floorLuma = gaps.length ? gaps[0].luma : 100;
  rec('contrast', 'and it sits on the opposite side of the floor from the rusty soldier',
      (mouseBody - floorLuma) * (rustBody - floorLuma) < 0,
      `floor ${floorLuma.toFixed(1)}, rusty soldier ${rustBody.toFixed(1)} (${(rustBody-floorLuma).toFixed(1)}), ` +
      `mouse ${mouseBody.toFixed(1)} (+${(mouseBody-floorLuma).toFixed(1)})`);

  // ------------------------------------------------------------ the seam ----
  // The corpse has to be the same toy. QUALITY-PLAN has carried this as a
  // known hole since phase 3 opened: the fallen drawings were done in an
  // ad-hoc palette that shared NO colour with the living character, so a
  // toy changed material at the instant it died. Rewriting the living mouse
  // made that worse rather than better - the new ramp had nothing in common
  // with the old corpse at all - so it is closed here and checked here.
  //
  // Measured off the real canvas rather than off the source, because the
  // question is what the player sees, and the hit flash and the particles
  // go through the same drawings.
  const livingCols = new Set();
  for (const name of sheet.names) {
    if (/Hit$/.test(name)) continue;
    const px = pixelsOf(name);
    for (let i = 0; i < px.length; i += 4) if (px[i+3] >= 250) livingCols.add(hexAt(px, i));
  }
  // The fallen and tipping drawings are plain fillRect straight into the
  // game's own canvas - there is no atlas to read - so they are drawn onto
  // it under an identity transform and read straight back. `ctx` is a const
  // in game.js, so this borrows the real one rather than substituting a
  // scratch context, and the live frame repaints over it immediately.
  const corpseCols = new Set();
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, 70, 34);
  drawFallen('r', 4, 10, false);
  drawTipping('r', 36, 6, false);
  const cpx = ctx.getImageData(0, 0, 70, 34).data;
  ctx.restore();
  for (let i = 0; i < cpx.length; i += 4) if (cpx[i+3] >= 250) corpseCols.add(hexAt(cpx, i));
  const shared = [...corpseCols].filter(c => livingCols.has(c));
  const orphan = [...corpseCols].filter(c => !livingCols.has(c));
  rec('seam', 'the corpse is drawn in the living toy\u2019s own colours',
      corpseCols.size > 0 && orphan.length === 0,
      `${corpseCols.size} colours in the fallen and tipping drawings, ${shared.length} of them also in the ` +
      `living atlas` + (orphan.length ? `; orphans: ${orphan.slice(0, 6).join(' ')}` : ''));

  // --------------------------------------------------------------- play ----
  // Everything below drives the real tick/draw/afterDraw, and reads the
  // simulation's own timers rather than anything draw() computed.
  const pinPlayer = (e, gap) => {
    player.x = e.x - gap; player.y = e.y; player.vx = 0; player.vy = 0;
    player.invuln = 1e9; player.dir = 1;
  };
  const freshMouse = () => {
    reset();
    const e = enemies.find(x => x.kind === 'r');
    enemies.length = 0; enemies.push(e);
    return e;
  };

  // The coil is PLANTED. A toy that closes the distance during its own tell
  // is a toy whose tell you cannot stand still and read.
  let m = freshMouse();
  pinPlayer(m, 90);
  let gatherTicks = 0, movedWhileCoiling = 0, x0 = null;
  for (let i = 0; i < 300; i++) {
    tick(1/60); draw();
    if (m.gather > 0) {
      if (x0 === null) x0 = m.x;
      gatherTicks++;
      movedWhileCoiling = Math.max(movedWhileCoiling, Math.abs(m.x - x0));
    } else if (gatherTicks) break;
  }
  rec('play', 'the coil is planted, and it lasts exactly as long as GATHER says',
      gatherTicks === Math.round(GATHER * 60) && movedWhileCoiling < 0.001,
      `${gatherTicks} observed ticks against GATHER's ${Math.round(GATHER * 60)}, ` +
      `and it moved ${movedWhileCoiling.toFixed(3)}px while coiling`);

  // The soldier's telegraph, measured the same way - because the check that
  // was supposed to protect it compared two declarations and the behaviour
  // was a tick longer than both of them for three rounds.
  reset();
  const sol = enemies.find(x => x.kind === 't');
  sol.min = sol.max = sol.x; sol.cool = 0; sol.hp = 99;
  pinPlayer(sol, 120);
  let wStart = -1, wFire = -1;
  for (let i = 0; i < 300; i++) {
    tick(1/60); draw();
    if (wStart < 0 && sol.wind > 0) wStart = i;
    if (wStart >= 0 && ebullets.length) { wFire = i; break; }
  }
  rec('play', "and the soldier's telegraph is as long as WIND says, in observed ticks",
      wFire - wStart === Math.round(WIND * 60),
      `${wFire - wStart} ticks from the wind starting to the bullet leaving, against WIND's ` +
      `${Math.round(WIND * 60)} (it was ${Math.round(WIND * 60) + 1} before the countdown was guarded)`);

  // It commits. No re-aim once it launches, which is what makes stepping
  // aside work - and is deliberately the opposite of the soldier, who
  // re-aims at the instant he fires.
  // Measured over the ticks it is actually charging, and only while it is
  // clear of its bounds. The first version of this check compared the
  // facing before and after the whole dash and failed on a dash that ran
  // into the end of the patrol - where the bound legitimately turns the toy
  // around for its next patrol leg. That conflated re-aiming with
  // reversing at a wall, which is the sort of check that gets "fixed" by
  // changing the game instead of the check.
  m = freshMouse();
  m.x = (m.min + m.max) / 2;
  pinPlayer(m, 70);
  let dirs = new Set(), moved = 0, launchX = null, crossed = false;
  for (let i = 0; i < 300; i++) {
    tick(1/60); draw();
    if (m.dash > 0 && m.x > m.min + 2 && m.x < m.max - 2) {
      if (launchX === null) launchX = m.x;
      dirs.add(m.dir);
      moved = Math.abs(m.x - launchX);
      if (!crossed) { player.x = m.x + 140; crossed = true; }   // run round behind it
    } else if (dirs.size) break;
  }
  rec('play', 'and once it launches it goes where it was pointed, not where you went',
      dirs.size === 1 && moved > 10,
      `the player crossed behind it mid-charge; it held ${dirs.size} facing(s) ` +
      `(${[...dirs].join(',')}) over ${moved.toFixed(0)}px of committed run`);

  // The over-run exists and is as long as it says. This is the free hit, and
  // it is the half of the telegraph that makes the other half worth having.
  m = freshMouse();
  pinPlayer(m, 90);
  let spentTicks = 0, movedWhileSpent = 0, sx0 = null;
  for (let i = 0; i < 400; i++) {
    tick(1/60); draw();
    if (m.spent > 0) {
      if (sx0 === null) sx0 = m.x;
      spentTicks++;
      movedWhileSpent = Math.max(movedWhileSpent, Math.abs(m.x - sx0));
    } else if (spentTicks) break;
  }
  rec('play', 'and it runs out of wind afterwards, helpless and still, for as long as SPENT says',
      spentTicks === Math.round(SPENT * 60) && movedWhileSpent < 0.001,
      `${spentTicks} observed ticks against SPENT's ${Math.round(SPENT * 60)}, moving ${movedWhileSpent.toFixed(3)}px`);

  // It does not mime a charge it cannot make. Without the room test it
  // stands at the end of its run and plays the whole tell over and over,
  // launching for one tick each time.
  m = freshMouse();
  m.x = m.min;
  pinPlayer(m, 60);                                   // player beyond its bound
  let coils = 0, oneTickDashes = 0, lastDash = 0;
  for (let i = 0; i < 400; i++) {
    tick(1/60); draw();
    if (m.gather > 0 && m.gather > GATHER - 1 / 60 - 1e-9) coils++;
    if (lastDash === 0 && m.dash > 0) lastDash = i;
    if (lastDash && m.dash <= 0) { if (i - lastDash <= 2) oneTickDashes++; lastDash = 0; }
  }
  rec('play', 'and it does not telegraph a charge it has no room to make',
      oneTickDashes === 0,
      `pinned against its bound with the player past it: ${coils} coils begun, ` +
      `${oneTickDashes} of them launching for a tick or less`);

  // The drawing cannot disagree with the simulation. Every frame, the clip
  // the mouse is wearing has to be the one its own timers imply - this is
  // the check that would have caught round 1's soldier, whose walk came
  // from a position delta measured inside draw().
  m = freshMouse();
  pinPlayer(m, 90);
  const mismatches = [];
  for (let i = 0; i < 400; i++) {
    tick(1/60); draw();
    const want = m.gather > 0 ? 'gather' : m.dash > 0 ? 'charge' : m.spent > 0 ? 'spent' : null;
    if (want && m.anim.name !== want) mismatches.push(`${i}: timers say ${want}, wearing ${m.anim.name}`);
  }
  rec('play', 'and the clip it is wearing is always the one its own timers imply',
      mismatches.length === 0,
      mismatches.slice(0, 3).join('; ') || '400 frames, no frame where the drawing and the simulation disagree');

  // A freeze must not snap it to trotting, the way a hit-stop once snapped a
  // marching soldier to standing.
  m = freshMouse();
  pinPlayer(m, 90);
  let before = '', frozen = [];
  for (let i = 0; i < 400; i++) {
    if (m.dash > 0 && !frozen.length) { before = m.anim.pose(); Fx.hold(0.05); }
    const held = tick(1/60); draw();
    if (held) frozen.push(`${m.anim.name}:${m.anim.pose()}`);
    afterDraw(1/60, held);
    if (frozen.length >= 3) break;
  }
  rec('play', 'and a freeze does not snap a charging mouse back to a trot',
      frozen.length === 3 && frozen.every(p => p.startsWith('charge')),
      `was ${before}; across the frozen frames: ${frozen.join(' ') || 'never froze'}`);

  reset();
  state = wasState;

  // The documented-range check needs the file's own text. Done last and
  // synchronously against a cached copy so the suite stays callable as one
  // expression; if the fetch is unavailable the check records itself as
  // unrun rather than silently passing.
  try {
    const req = new XMLHttpRequest();
    req.open('GET', 'mouse.js?doc=' + Date.now(), false);
    req.send(null);
    docCheck(req.responseText);
  } catch (err) {
    rec('doc', 'the documented parameter ranges are the ranges the poses actually use',
        false, 'could not read mouse.js to compare: ' + err.message);
  }

  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  console.log(`${out.length - failures.length}/${out.length} passed`);
  return { passed: out.length - failures.length, of: out.length, failures, lines };
}
