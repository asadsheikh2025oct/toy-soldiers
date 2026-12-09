// ============================================================================
//  test-jack.js - the jack-in-the-box.
//
//  Written from the post-mortem of the other three, and then rewritten once
//  more after the first version of this character shipped a fault that
//  every check here passed and a SCREENSHOT caught in one second: the jack
//  wore its hat through a shut lid. Two red cap points and two white
//  bobbles stood above the closed crate through `shut` and through all six
//  frames of the judder - the box the player is meant to read as shut,
//  safe and empty, visibly had a clown in it.
//
//  Every check was green. The poses were all distinct, the tell was timed
//  to the tick, the palette closed, the clips all existed. Not one of them
//  asked the only question that mattered, which is WHAT IS ABOVE THE LID
//  WHEN THE LID IS SHUT. So that check is first here, and the discipline it
//  comes from is the one this phase keeps re-learning in new clothes:
//
//    an instrument that measures the atlas is not measuring the game.
//
//  The mouse learned it as wheels that turned in the sheet and sat buried
//  on the floor. The rusty soldier learned it as a clip that was named but
//  never advanced. This character learned it as a silhouette that was
//  correct in every frame and wrong in the only state the player spends
//  most of its life looking at.
//
//  The rest of the list, all of it paid for elsewhere:
//    - clips come off simulation state, never a position delta
//    - all-pairs identical-frame checks on EVERY clip, not the one under review
//    - shape checks normalised against their own bounding box, carrying colour
//    - the palette measured against a REAL FRAME of the level
//    - telegraph lengths counted in the RUNNING GAME, never declared against
//      declared, which is how the soldier's 22-tick wind-up survived three
//      rounds and four reviews behind a 21-tick drawing
// ============================================================================

function runJackTests() {
  const out = [];
  const rec = (area, name, pass, detail) => out.push({ area, name, pass, detail });
  const sheet = Jack.sheet, F = Jack.frame;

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
  const outlineOf = name => {
    const px = pixelsOf(name), rows = [];
    for (let y = 0; y < F.h; y++) {
      let lo = -1, hi = -1;
      for (let x = 0; x < F.w; x++) if (px[(y * F.w + x) * 4 + 3] > 8) { if (lo < 0) lo = x; hi = x; }
      rows.push(lo + ':' + hi);
    }
    return rows.join('|');
  };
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
  // The topmost row of this pose that carries any ink at all.
  const topInk = name => {
    const px = pixelsOf(name);
    for (let y = 0; y < F.h; y++)
      for (let x = 0; x < F.w; x++) if (px[(y * F.w + x) * 4 + 3] > 8) return y;
    return F.h;
  };

  // ------------------------------------------------- IS THE BOX SHUT? ----
  // The check this suite exists for, and the one it did not have.
  //
  // The crate's top row is where a shut lid sits. Nothing belonging to the
  // head - no cream, no cap red, no spring steel - may appear above it in
  // any pose whose lid is down, because the whole design of this character
  // is that the player can see it is shut and therefore safe. A jack
  // wearing its hat through a closed lid has no tell at all: there is
  // nothing for the judder to change FROM.
  //
  // Measured by colour and not by eye, over every pose the simulation can
  // show while the thing is still sealed.
  const CRATE_T = Jack.anchor.y + Jack.box.h - Jack.crateH;
  const headCols = new Set([...Object.values(Jack.palette.cream),
                            ...Object.values(Jack.palette.paint),
                            ...Object.values(Jack.palette.steel)]);
  const leaks = [];
  for (const name of ['shut1', 'drop4'].concat(Jack.clips.judder.frames.map(f => f[0]))) {
    const px = pixelsOf(name);
    const bad = [];
    for (let y = 0; y < CRATE_T; y++)
      for (let x = 0; x < F.w; x++) {
        const i = (y * F.w + x) * 4;
        if (px[i+3] >= 250 && headCols.has(hexAt(px, i))) bad.push(`${x},${y}`);
      }
    if (bad.length) leaks.push(`${name}: ${bad.length}px`);
  }
  rec('shut', 'NOTHING of the head, cap or spring shows above a shut lid',
      leaks.length === 0,
      leaks.join('; ') ||
      `clean across shut1, drop4 and all ${Jack.clips.judder.frames.length} judder frames ` +
      `(verified by restoring the bug: 8 to 24 px of cap leaked through every one of them)`);

  // And the lid being shut has to be the LOW silhouette, so that the judder
  // is a change the eye can find. If a shut jack were as tall as an open
  // one the tell would be invisible however well it was timed.
  const shutTop = topInk('shut1'), openTop = topInk('up1');
  // This one is about the tell having something to work with, and it does
  // NOT catch the leak above - with the cap bug restored it still passes at
  // 17 rows, because a cap sticking out of a shut lid is still shorter than
  // a whole head on a spring. Saying so rather than implying otherwise:
  // the check above is the one that goes red.
  rec('shut', 'and a shut jack is visibly shorter than an open one',
      shutTop - openTop >= 12,
      `shut1 starts at row ${shutTop}, up1 at row ${openTop} - ${shutTop - openTop} rows of difference`);

  // ---------------------------------------------------------- the sheet --
  const missing = [];
  for (const [name, clip] of Object.entries(Jack.clips)) {
    for (const [pose] of clip.frames) if (!sheet.has(pose)) missing.push(`${name}:${pose}`);
  }
  rec('sheet', 'every clip names a pose that exists', missing.length === 0,
      missing.join(', ') || `${Object.keys(Jack.clips).length} clips, ${sheet.names.length} poses baked`);

  const noTwin = sheet.names.filter(n => !/Hit$/.test(n) && !sheet.has(n + 'Hit'));
  rec('sheet', 'and every pose has a baked hit twin, so a hit still costs one drawImage',
      noTwin.length === 0, noTwin.join(', ') || `${sheet.names.length} poses including twins`);

  // ----------------------------------------------------------- the clips --
  // ALL-PAIRS, ON EVERY CLIP. Not just the one under review: two of the
  // soldier's clips shipped with held frames in them because the check only
  // ever covered his march.
  const dupes = [];
  for (const [cname, clip] of Object.entries(Jack.clips)) {
    const names = clip.frames.map(f => f[0]);
    for (let i = 0; i < names.length; i++)
      for (let j = i + 1; j < names.length; j++)
        if (differ(pixelsOf(names[i]), pixelsOf(names[j])) === 0)
          dupes.push(`${cname}:${names[i]}=${names[j]}`);
  }
  rec('clips', 'no clip contains the same drawing twice', dupes.length === 0,
      dupes.join(', ') || `${Object.values(Jack.clips).reduce((n, c) => n + c.frames.length, 0)} frames, all distinct within their clip`);

  // And consecutive frames have to differ in OUTLINE, not only in tone. A
  // tone swap inside one silhouette is not a second frame - that was the
  // soldier's first march and the mouse's first charge.
  const flat = [];
  for (const [cname, clip] of Object.entries(Jack.clips)) {
    const names = clip.frames.map(f => f[0]);
    for (let i = 1; i < names.length; i++)
      if (outlineOf(names[i-1]) === outlineOf(names[i])) flat.push(`${cname}:${names[i-1]}->${names[i]}`);
  }
  rec('clips', 'and consecutive frames change the OUTLINE, not just the shading',
      flat.length === 0, flat.join(', ') || 'every consecutive pair moves the silhouette');

  // ------------------------------------------------------------ the tell --
  // THE LID IS THE TELL, so the lid has to be what moves. Measured as the
  // set of distinct lid silhouettes across the judder, in the crate's own
  // paint, normalised - so a crate merely sliding sideways on `shake`
  // cannot score as a lid opening.
  const judder = Jack.clips.judder.frames.map(f => f[0]);
  const lidShapes = new Set(judder.map(n => shapeOf(n, Jack.palette.box)));
  rec('tell', 'the lid itself moves through the judder, not just the crate',
      lidShapes.size === judder.length,
      `${lidShapes.size} distinct crate-and-lid shapes across ${judder.length} judder frames`);

  // The first frame has to be a CHANGE, immediately. The soldier's wind-up
  // moved 27 pixels of barrel on frame one and read as nothing at all; the
  // readable part of his warning was the last fourteen of twenty-one ticks.
  const kick = differ(pixelsOf('shut1'), pixelsOf(judder[0]));
  rec('tell', 'and it changes on the FIRST frame, not halfway through',
      kick >= 20, `${kick} pixels differ between shut1 and ${judder[0]}`);

  // ----------------------------------------------------- the tell in play --
  // COUNTED IN THE RUNNING GAME. Not the declared clip length against the
  // declared constant, which is what `test-rusty.js` did - it compared a
  // number to itself and let the soldier's wind-up run 22 ticks behind a
  // 21-tick drawing through three rounds and four reviews.
  //
  // The jack's three timed states all ran one tick long when this was first
  // measured, for the float reason `over()` now handles: twenty-one
  // additions of 1/60 land a hair under 21/60, so `e.t > 21/60` is false on
  // the tick it should be true.
  const wasMuted = Sfx.muted; Sfx.muted = true;
  reset();
  const jack = enemies.find(e => e.kind === 's');
  player.x = jack.x - 110; player.y = jack.y; player.vx = player.vy = 0; player.invuln = 1e9;
  const ticksIn = {}, posesIn = {};
  let prevState = null, run = 0;
  for (let i = 0; i < 420; i++) {
    const held = tick(1 / 60); draw(); afterDraw(1 / 60, held);
    if (jack.state !== prevState) {
      if (prevState && ticksIn[prevState] === undefined) ticksIn[prevState] = run;
      prevState = jack.state; run = 0;
    }
    run++;
    (posesIn[jack.anim.name] = posesIn[jack.anim.name] || new Set()).add(jack.anim.pose());
  }
  const clipTicks = c => Jack.clips[c].frames.reduce((n, f) => n + f[1], 0);
  const mismatched = [['judder', 'judder'], ['rise', 'rise'], ['drop', 'drop']]
    .filter(([st, cl]) => ticksIn[st] !== clipTicks(cl))
    .map(([st, cl]) => `${st} ran ${ticksIn[st]} against a ${clipTicks(cl)}-tick drawing`);
  rec('play', 'every timed state runs for exactly as long as its drawing lasts',
      mismatched.length === 0,
      mismatched.join('; ') ||
      `judder ${ticksIn.judder}, rise ${ticksIn.rise}, drop ${ticksIn.drop} ticks, each matching its clip`);

  // Every drawing of every clip has to REACH THE SCREEN. Round 4 moved
  // a.advance out of rustyArt and the soldier froze on one pose per clip
  // for a whole commit behind 182 green checks.
  const stuck = Object.entries(posesIn)
    .filter(([c, s]) => Jack.clips[c] && Jack.clips[c].frames.length > 1 && s.size < Jack.clips[c].frames.length)
    .map(([c, s]) => `${c} showed ${s.size} of ${Jack.clips[c].frames.length}`);
  rec('play', 'and every drawing of every clip actually reaches the screen',
      stuck.length === 0,
      stuck.join('; ') || Object.entries(posesIn).map(([c, s]) => `${c} ${s.size}`).join(', '));

  // ------------------------------------------------------- the lid armours --
  // The judder happens from INSIDE COVER, and that is the whole design: the
  // answer to this character is distance, not damage. If a bullet could
  // land during the tell then the tell would be an invitation to shoot
  // rather than a warning to back off, and the three enemies would have two
  // answers between them instead of three.
  //
  // Measured by firing at it, not by reading the branch. `sealed()` was
  // three separate `state === 'hide'` comparisons in three unconnected
  // places before this round, and adding a state in front of them would
  // have left it shootable through a shut lid in all three.
  reset();
  const j2 = enemies.find(e => e.kind === 's');
  player.x = j2.x - 60; player.y = j2.y; player.vx = player.vy = 0; player.invuln = 1e9;
  player.facing = 1;
  const hpAt = {}; let shotsFired = 0;
  for (let i = 0; i < 260; i++) {
    keys.fire = true;
    const held = tick(1 / 60); draw(); afterDraw(1 / 60, held);
    hpAt[j2.state] = Math.min(hpAt[j2.state] === undefined ? 9 : hpAt[j2.state], j2.hp);
    shotsFired = stats.shots;
  }
  keys.fire = false;
  rec('armour', 'a shut lid stops bullets, and the judder is still a shut lid',
      hpAt.hide === 3 && (hpAt.judder === undefined || hpAt.judder === 3),
      `after ${shotsFired} shots at point-blank range: hp ${hpAt.hide} while hiding, ` +
      `${hpAt.judder === undefined ? 'n/a' : hpAt.judder} through the judder, ` +
      `${hpAt.up === undefined ? 'n/a' : hpAt.up} once it is out`);

  // And it HAS to become killable once it is out, or the armour is not a
  // trade, it is immunity.
  rec('armour', 'and it is killable once the head is out',
      hpAt.up !== undefined && hpAt.up < 3,
      `hp fell to ${hpAt.up} while up`);

  // ------------------------------------------------------------ the muzzle --
  // Off the ART, recorded by the paint function as it paints the grin. The
  // old code recomputed `rise` from e.t inside muzzleOf - a second copy of
  // the animation kept in a file that cannot see the drawing.
  const marks = Jack.clips.shoot.frames.map(f => sheet.mark(f[0], 'mouth', 1));
  rec('muzzle', 'every firing pose carries a mouth mark, and it moves with the head',
      marks.every(m => m) && new Set(marks.map(m => m && `${m.x},${m.y}`)).size === marks.length,
      marks.map((m, i) => `shoot${i+1} ${m ? m.x + ',' + m.y : 'MISSING'}`).join('  ') +
      ' (hitbox-relative, as muzzleOf wants them)');

  // The mark has to sit ON the head, not in the air beside it. Checked by
  // reading the pixel the mark names.
  // `mark()` returns HITBOX-relative coordinates, not frame ones - that is
  // what lets muzzleOf write `e.x + m.x` without knowing anything about the
  // atlas. The anchor has to be added back before the mark can be used to
  // look up a pixel. The first version of this check forgot that and
  // reported "a mark with no head under it" for a mark that was exactly
  // right, which is a check failing for the wrong reason: it would have
  // sent someone to fix a drawing that was not broken.
  const mouthOnHead = Jack.clips.shoot.frames.every(f => {
    const m = sheet.mark(f[0], 'mouth', 1);
    if (!m) return false;
    const px = pixelsOf(f[0]);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const x = m.x + Jack.anchor.x + dx, y = m.y + Jack.anchor.y + dy;
      if (x < 0 || y < 0 || x >= F.w || y >= F.h) continue;
      const i = (y * F.w + x) * 4;
      if (px[i+3] >= 250 && new Set(Object.values(Jack.palette.cream)).has(hexAt(px, i))) return true;
    }
    return false;
  });
  rec('muzzle', 'and it lands on the head rather than in the air beside it', mouthOnHead,
      mouthOnHead ? 'cream tin within 2px of the mark in every shoot pose' : 'a mark with no head under it');

  // ----------------------------------------------------------- the palette --
  // CLOSURE: every colour in the atlas comes from a declared ramp, plus the
  // contour and the hit white. A stray hex is a colour nobody chose.
  const declared = new Set(Object.values(Jack.palette).flatMap(r => Object.values(r)));
  declared.add('#0a0c14'); declared.add('#ffffff');
  const strays = new Set();
  for (const name of sheet.names) {
    const px = pixelsOf(name);
    for (let i = 0; i < px.length; i += 4) {
      if (px[i+3] < 250) continue;
      const h = hexAt(px, i);
      if (!declared.has(h)) strays.add(h);
    }
  }
  rec('palette', 'every colour in the atlas comes from a declared ramp',
      strays.size === 0, [...strays].join(', ') || `${declared.size} declared colours, no strays`);

  // ---------------------------------------------------- against a REAL frame --
  // Not against the wallpaper swatch and not against itself. The soldier
  // was painted inside nine luma of the floor he stands on and three
  // reviews went by before anyone measured it on a real frame.
  reset();
  for (let i = 0; i < 30; i++) { const h = tick(1/60); draw(); afterDraw(1/60, h); }
  const gc = ctx.canvas.getContext('2d', { willReadFrequently: true });
  const frame = gc.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height).data;
  const tally = new Map();
  for (let i = 0; i < frame.length; i += 4) {
    const h = hexAt(frame, i);
    tally.set(h, (tally.get(h) || 0) + 1);
  }
  const big = [...tally.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(e => e[0]);
  const crate = LUMA(Jack.palette.box.body), head = LUMA(Jack.palette.cream.body);
  const nearest = (v) => big.reduce((best, h) =>
    Math.abs(LUMA(h) - v) < Math.abs(LUMA(best) - v) ? h : best, big[0]);
  const crateGap = Math.abs(LUMA(nearest(crate)) - crate);
  const headGap  = Math.abs(LUMA(nearest(head)) - head);
  rec('contrast', 'the crate and the head each separate from the room BY VALUE',
      crateGap >= 20 && headGap >= 20,
      `crate body luma ${crate.toFixed(1)}, nearest of the frame's 8 commonest is ` +
      `${nearest(crate)} at ${LUMA(nearest(crate)).toFixed(1)} (gap ${crateGap.toFixed(1)}); ` +
      `head ${head.toFixed(1)} vs ${nearest(head)} (gap ${headGap.toFixed(1)})`);

  // The crate goes DARK and the head goes PALE, deliberately, and they have
  // to stay on opposite sides of the room or the character loses the
  // separation its design is built on.
  rec('contrast', 'and they separate in OPPOSITE directions, which is the design',
      crate < 90 && head > 150 && head - crate >= 90,
      `crate ${crate.toFixed(1)} (dark, recedes), head ${head.toFixed(1)} (pale, pops), ` +
      `${(head - crate).toFixed(1)} luma apart`);

  // ---------------------------------------------------------------- the doc --
  // The parameter table in jack.js is MEASURED against Jack.poses, because
  // the soldier's drifted four ways across three rounds and then the
  // hand-written correction was wrong in three further places.
  let docPass = true, docDetail = '';
  try {
    const req = new XMLHttpRequest();
    req.open('GET', 'jack.js?doc=' + Date.now(), false);
    req.send(null);
    const src = req.responseText;
    const claimed = {};
    src.replace(/^\s*\/\/\s+(\w+)\s+(-?\d+)\.\.(-?\d+)/gm,
                (m, k, a, b) => { claimed[k] = [+a, +b]; return m; });
    const actual = {};
    for (const [n, s] of Object.entries(Jack.poses)) {
      for (const [k, v] of Object.entries(s)) {
        if (typeof v !== 'number') continue;
        actual[k] = actual[k] || [v, v];
        actual[k][0] = Math.min(actual[k][0], v);
        actual[k][1] = Math.max(actual[k][1], v);
      }
      void n;
    }
    const wrong = [];
    for (const [k, [lo, hi]] of Object.entries(claimed)) {
      if (!actual[k]) { wrong.push(`${k} is documented but never used`); continue; }
      if (actual[k][0] < lo || actual[k][1] > hi)
        wrong.push(`${k} says ${lo}..${hi}, poses use ${actual[k][0]}..${actual[k][1]}`);
    }
    for (const k of Object.keys(actual))
      if (!(k in claimed) && k !== 'crank') wrong.push(`${k} is used but not documented`);
    docPass = wrong.length === 0;
    docDetail = wrong.join('; ') || `${Object.keys(claimed).length} documented ranges all hold`;
  } catch (e) {
    docPass = false; docDetail = 'could not read jack.js: ' + e.message;
  }
  rec('doc', 'the parameter table matches what the poses actually use', docPass, docDetail);

  Sfx.muted = wasMuted;
  reset();

  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  console.log(`${out.length - failures.length}/${out.length} passed`);
  return { passed: out.length - failures.length, of: out.length, failures, lines };
}
