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

// WIND RUNS DOWN (excitement round 8) is a switch, on by default. This
// suite's checks measure the level as it was, so it holds the switch off
// while it runs and puts back what it found; a check of the drain sets it
// on itself.
function runJackTests() {
  const keep = settings.drain, keepBoss = settings.boss; settings.drain = false; settings.boss = false;   // round 11: the carousel off, as the drain
  try { return runJackTestsAsWas(); } finally { settings.drain = keep; settings.boss = keepBoss; }
}
function runJackTestsAsWas() {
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
  // THE SET OF SEALED DRAWINGS IS MEASURED, NOT TYPED. This is the whole of
  // what the round got wrong twice.
  //
  // The first version of this check ran over a hand-written list -
  // `['shut1','drop4']` plus the judder frames - which is the author's
  // belief about what the game can draw while it is immune, not a fact
  // about the game. The game escaped it immediately: a bullet landing in
  // the last third of `drop` carried the `hurt` clip into `hide`, and
  // `hurt2` is lid 7 with the head out at rise 17. Eight frames of wide-open
  // jack, per hit, that bullets skip and contact cannot touch. The list had
  // no entry for it because no author would think to write one.
  //
  // So the set comes off the running game, with the jack actually being
  // shot, and the pixel check runs over whatever that produces. If a future
  // state, clip or interruption puts a new drawing on screen while sealed,
  // this finds it without anyone remembering to add a name.
  const wasMuted0 = Sfx.muted; Sfx.muted = true;
  reset();
  const js = enemies.find(e => e.kind === 's');
  js.hp = 999;                                  // survive, so the flinch can be seen
  // FEET ON THE JACK'S OWN SURFACE, AND ON THE SAME SHELF.
  //
  // The jack stands on a five-tile shelf two tiles above the floor.
  // `player.y = js.y` alone puts the player in mid-air beside it, and
  // standing 70px away puts them off the end of the shelf - either way they
  // fall, and from then on every bullet leaves 40px below the hitbox. The
  // patrol bounds are derived from the shelf the toy is standing on, so
  // clamping to them is how a check gets onto the same surface as its
  // subject without hard-coding the level.
  player.x = Math.max(js.min, js.x - 70);
  player.y = js.y + js.h - player.h;
  player.vx = player.vy = 0; player.invuln = 1e9; player.facing = 1;
  const sealedPoses = new Set(), seenByClip = {}, sealedClips = new Set();
  // PHASE COVERAGE RATHER THAN DURATION, which is the fifth review's answer
  // to "is 1500 ticks adversarial enough". It is not, and more of it does
  // not help: the player's cooldown is 9 ticks against a jack cycle near
  // 300, so which hit phases a run visits is an accident of two periods
  // beating against each other. Five runs with the player's cooldown
  // pre-loaded to 0, 2, 4, 6 and 8 sample every relationship between the
  // firing cadence and the state boundaries, deterministically, for the
  // same 1500 ticks the one long run cost - not a fraction of it, which is
  // what this said for a round: five runs of 300 is exactly what 1500 was.
  // What the split buys is coverage of five firing phases rather than one,
  // at the same price.
  for (const offset of [0, 2, 4, 6, 8]) {
    player.cool = offset / 60;
    for (let i = 0; i < 300; i++) {
      keys.fire = true;
      // Loaded every tick: these measure the JACK under sustained fire, and
      // since stage B an 8-shot spring would empty after a second and a
      // half and leave the rest of the run measuring nothing. The spring has
      // its own checks in test-challenge.js.
      player.spring = SPRING;
      const held = tick(1 / 60); draw(); afterDraw(1 / 60, held);
      (seenByClip[js.anim.name] = seenByClip[js.anim.name] || new Set()).add(js.anim.pose());
      if (js.state === 'hide' || js.state === 'judder') {
        sealedPoses.add(js.anim.pose());
        sealedClips.add(js.anim.name);
      }
    }
  }
  keys.fire = false;
  Sfx.muted = wasMuted0;

  // AND THE INVARIANT IS LIFTED FROM FRAMES TO CLIPS, which is strictly
  // stronger than any amount of running and three lines shorter.
  //
  // What produced round 5's bug was not a frame, it was a structural fact:
  // `jackArt` could leave a clip running whose poses are not sealed poses.
  // A trajectory can only ever report that THIS run did not provoke it. The
  // set of clips a sealed state may have running is finite, small and
  // enumerable, so it is asserted directly - and because it is about which
  // strip is playing rather than which frame of it, no timing can escape
  // it. The measured set below stays as the cross-check that this
  // enumeration is complete.
  const SEALED_CLIPS = ['shut', 'judder'];
  const strayClips = [...sealedClips].filter(c => !SEALED_CLIPS.includes(c));
  rec('shut', 'while it cannot be shot, only a sealed clip is ever playing',
      sealedClips.size > 0 && strayClips.length === 0,
      `clips seen while sealed(): ${[...sealedClips].join(', ')}` +
      (strayClips.length ? ` — NOT SEALED: ${strayClips.join(', ')}` : '') +
      ` (round 5 left 'hurt' running into 'hide' and this names it)`);

  // The exhaustive half: every pose those two clips can reach, whether or
  // not any run happened to draw it.
  const enumerated = new Set();
  for (const c of SEALED_CLIPS) for (const [pose] of Jack.clips[c].frames) enumerated.add(pose);
  const unseen = [...enumerated].filter(p => !sealedPoses.has(p));
  rec('shut', 'and the measured set covers every pose those clips declare',
      unseen.length === 0,
      `${sealedPoses.size} drawings seen while sealed against ${enumerated.size} the two clips ` +
      `declare` + (unseen.length ? `; never observed: ${unseen.join(', ')}` : ''));
  for (const p of enumerated) sealedPoses.add(p);

  // While that scenario is running, it is the only one in the project that
  // SHOOTS the jack - so it is the only one that can see the flinch. The
  // other live-game check never fires a bullet, and the generic one in
  // test-game.js skips `hurt` because it only sees clips that play long
  // enough. Two drawings nobody was looking at, in the clip that caused
  // this round's one real behaviour bug.
  const hurtSeen = (seenByClip.hurt || new Set()).size;
  rec('play', 'the flinch reaches the screen too, both drawings of it',
      hurtSeen === Jack.clips.hurt.frames.length,
      `${hurtSeen} of ${Jack.clips.hurt.frames.length} hurt drawings seen while the jack was ` +
      `actually being shot at`);

  // First, by PARAMETER: a sealed jack is a shut jack, so nothing it draws
  // may have the lid up or the head out.
  // The invariant is THE BOX IS STILL EMPTY, not "the lid is down".
  //
  // The lid is emphatically not down during the judder - it knocks to 6 of
  // its 7 and stands taller than the crate - and the round shipped three
  // comments saying it was. The lid banging open IS the tell and it should
  // not be made smaller to rescue a sentence. What the armour actually
  // promises is narrower and still worth checking: while the jack cannot be
  // shot, there is nothing out of the box to shoot at. The head, the cap
  // and the spring stay inside until `sealed()` stops being true.
  const outWhileSealed = [...sealedPoses].filter(n => (Jack.poses[n] || {}).rise > 0)
    .map(n => `${n} (rise ${Jack.poses[n].rise})`);
  const lids = [...sealedPoses].map(n => (Jack.poses[n] || {}).lid || 0);
  rec('shut', 'while the jack cannot be shot, there is nothing out of the box to shoot at',
      outWhileSealed.length === 0 && sealedPoses.size > 0,
      outWhileSealed.length
        ? `head out while immune: ${outWhileSealed.join(', ')}`
        : `${sealedPoses.size} drawings observed while sealed, every one with the head in ` +
          `(lids ${Math.min(...lids)}..${Math.max(...lids)} of 7 - the lid does open, that is the tell)`);

  // Then by PIXEL, over that same measured set: no cream, cap red or spring
  // steel above the crate's top row. The parameter check above would miss a
  // drawing that leaks without using `lid` or `rise` to do it.
  const CRATE_T = Jack.anchor.y + Jack.box.h - Jack.crateH;
  const headCols = new Set([...Object.values(Jack.palette.cream),
                            ...Object.values(Jack.palette.paint),
                            ...Object.values(Jack.palette.steel)]);
  const leaks = [];
  for (const name of sealedPoses) {
    if (!sheet.has(name)) continue;
    const px = pixelsOf(name);
    let bad = 0;
    for (let y = 0; y < CRATE_T; y++)
      for (let x = 0; x < F.w; x++) {
        const i = (y * F.w + x) * 4;
        if (px[i+3] >= 250 && headCols.has(hexAt(px, i))) bad++;
      }
    if (bad) leaks.push(`${name}: ${bad}px`);
  }
  rec('shut', 'and no head, cap or spring shows above the lid in any of them',
      leaks.length === 0 && sealedPoses.size > 0,
      leaks.join('; ') ||
      `clean across all ${sealedPoses.size} drawings the game showed while sealed ` +
      `(verified by restoring the cap bug: 8 to 24 px leaked through every one)`);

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
  // The whole telegraph happens before the jack can be touched, which is
  // what makes its warning unskippable - the one thing this character has
  // that the other two do not.
  //
  // NOT "distance, not damage", which is what this comment said and what
  // the fifth review disproved in thirty-two runs: holding fire beats
  // backing off at every distance and every reaction delay, because the
  // armour ends 37 ticks before the shot. Whether that should change is a
  // phase 5 question about `e.cool`. What phase 3 owes is a check that
  // measures the armour that does exist.
  //
  // Measured by firing at it, not by reading the branch. `sealed()` was
  // three separate `state === 'hide'` comparisons in three unconnected
  // places before this round, and adding a state in front of them would
  // have left it shootable through a shut lid in all three.
  // COUNT THE BULLETS THAT ACTUALLY ARRIVE. Without that this check is a
  // formality, and the first version of it was exactly that.
  //
  // It set `player.y = j2.y`. The jack stands on a shelf two tiles above
  // the floor, so the player was placed in mid-air beside it, fell, and
  // from about tick 24 onward fired along a line below the hitbox
  // altogether. ZERO bullets reached the jack during the judder - and the
  // check reported `hp 3 through the judder` as a pass, because 3 is what
  // an unshot jack has. Delete `'judder'` from `sealed()` and it stayed
  // green. The one mechanic this character is built on had a check that
  // could not fail.
  //
  // So: feet on the jack's own surface, and the overlaps are counted
  // directly - a bullet whose box crosses the hitbox is an arrival whether
  // or not `sealed()` let it through.
  reset();
  const j2 = enemies.find(e => e.kind === 's');
  player.x = Math.max(j2.min, j2.x - 60);
  player.y = j2.y + j2.h - player.h;
  player.vx = player.vy = 0; player.invuln = 1e9; player.facing = 1;
  const hpAt = {}, arrivals = {};
  let shotsFired = 0;
  for (let i = 0; i < 400; i++) {
    keys.fire = true;
    // Loaded every tick: these measure the JACK under sustained fire, and
    // since stage B an 8-shot spring would empty after a second and a
    // half and leave the rest of the run measuring nothing. The spring has
    // its own checks in test-challenge.js.
    player.spring = SPRING;
    // Sampled BEFORE the tick, because a bullet that lands is removed
    // inside it. Sampling after counts only the ones that passed through,
    // which reads as zero arrivals in exactly the states where the bullets
    // are being stopped - the opposite of what this is measuring.
    for (const b of bullets) {
      if (b.x < j2.x + j2.w && b.x + b.w > j2.x && b.y < j2.y + j2.h && b.y + b.h > j2.y)
        arrivals[j2.state] = (arrivals[j2.state] || 0) + 1;
    }
    const held = tick(1 / 60); draw(); afterDraw(1 / 60, held);
    hpAt[j2.state] = Math.min(hpAt[j2.state] === undefined ? 9 : hpAt[j2.state], j2.hp);
    shotsFired = stats.shots;
    if (!j2.alive) break;
  }
  keys.fire = false;
  rec('armour', 'bullets really do reach a sealed jack, through the judder as well as the wait',
      (arrivals.hide || 0) > 0 && (arrivals.judder || 0) > 0 &&
      hpAt.hide === 3 && hpAt.judder === 3,
      `${shotsFired} shots from the same shelf: ${arrivals.hide || 0} bullets overlapped it while ` +
      `hiding and ${arrivals.judder || 0} during the judder, and its hp was ${hpAt.hide}/${hpAt.judder} ` +
      `through both. The first version of this stood the player in mid-air beside a shelf, ` +
      `delivered 0 bullets during the judder, and passed.`);

  // And it HAS to become killable once it is out, or the armour is not a
  // trade, it is immunity.
  rec('armour', 'and it is killable once the head is out',
      // RISE as well as up: both are head-out, and only hide and judder are
      // sealed. Since stage C the first jack in the list stands on a shelf
      // where the hero is close enough to stop it while it is still rising,
      // so it never reaches 'up' at all - which is the armour ending, not
      // a failure of it.
      Math.min(hpAt.rise === undefined ? 9 : hpAt.rise, hpAt.up === undefined ? 9 : hpAt.up) < 3,
      // `arrivals.up` is structurally 0 and saying so was confusing: the
      // sample is taken BEFORE the tick, and an unsealed bullet is consumed
      // inside it, so a bullet that lands is never seen in flight on the
      // next pass. That is the same property that makes the sealed counts
      // meaningful - a bullet still in the air the following tick is a
      // bullet that bounced - so the asymmetry is the measurement working,
      // not a gap. The damage is the evidence here.
      `hp fell from 3 to ${Math.min(hpAt.rise === undefined ? 3 : hpAt.rise, hpAt.up === undefined ? 3 : hpAt.up)} once the head was out (rising ${hpAt.rise}, up ${hpAt.up})`);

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
  //
  // WHAT IS BEHIND THE JACK, not the whole frame. Since the room was built
  // (ROOM-PLAN.md, R1) the frame at the start holds a doorway, a lit hall and
  // a tall skirting board, and the floor tiles' pale studs climbed into the
  // whole frame's eight commonest colours - against which the head "failed",
  // though no jack's head is ever seen against the floor. So: every jack's
  // own spot, with every toy put away, the rectangle its crate and its risen
  // head cover, from two cameras (the room scrolls behind it).
  const gc = ctx.canvas.getContext('2d', { willReadFrequently: true });
  const tally = new Map();
  reset();
  const spots = enemies.filter(e => e.kind === 's').map(e => ({ x: e.x, y: e.y, w: e.w, h: e.h }));
  for (const sp of spots) for (const shift of [0, 128]) {
    reset(); enemies.forEach(e => { e.alive = false; }); player.x = -9999;
    cam.x = Math.max(0, Math.min(WORLD_W - W, sp.x - 200 - shift)); cam.look = 0;
    draw(); draw();
    const px = gc.getImageData(Math.round(sp.x - cam.x), Math.round(sp.y) - 20, sp.w, sp.h + 20).data;
    for (let i = 0; i < px.length; i += 4) { const h = hexAt(px, i); tally.set(h, (tally.get(h) || 0) + 1); }
  }
  reset();
  const big = [...tally.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(e => e[0]);
  const crate = LUMA(Jack.palette.box.body), head = LUMA(Jack.palette.cream.body);
  const nearest = (v) => big.reduce((best, h) =>
    Math.abs(LUMA(h) - v) < Math.abs(LUMA(best) - v) ? h : best, big[0]);
  const crateGap = Math.abs(LUMA(nearest(crate)) - crate);
  const headGap  = Math.abs(LUMA(nearest(head)) - head);
  rec('contrast', 'the crate and the head each separate from the room BY VALUE',
      crateGap >= 20 && headGap >= 20,
      `crate body luma ${crate.toFixed(1)}, nearest of the 8 commonest behind the ${spots.length} jacks is ` +
      `${nearest(crate)} at ${LUMA(nearest(crate)).toFixed(1)} (gap ${crateGap.toFixed(1)}); ` +
      `head ${head.toFixed(1)} vs ${nearest(head)} (gap ${headGap.toFixed(1)})`);

  // The crate goes DARK and the head goes PALE, deliberately, and they have
  // to stay on opposite sides of the room or the character loses the
  // separation its design is built on.
  rec('contrast', 'and they separate in OPPOSITE directions, which is the design',
      crate < 90 && head > 150 && head - crate >= 90,
      `crate ${crate.toFixed(1)} (dark, recedes), head ${head.toFixed(1)} (pale, pops), ` +
      `${(head - crate).toFixed(1)} luma apart`);

  // The corpse-seam check that used to live here is in test-game.js now,
  // over all three kinds at once. It caught the jack by eye first and the
  // mouse by eye before that; generalising it is what finally made the
  // rusty soldier's own fourteen orphan colours a red check rather than a
  // sentence in a comment. Three copies of one check is also three places
  // for the next character to be forgotten.

  // --------------------------------------------------------------- the spark --
  // The feedback added in round 5b, which shipped with two faults a
  // screenshot could not show: it passed three arguments to a
  // four-argument `Fx.spark`, so every particle left with a NaN vertical
  // component that `o.vy || 0` silently flattened to zero, and it used the
  // bullet's raw left edge, which put the spark in the air in front of the
  // tin. Both were invisible because the effect still DREW.
  //
  // So this measures the two things a screenshot cannot: that the spark
  // starts inside the toy's own box, and that its particles actually carry
  // the vertical component of the bounce.
  reset();
  const j3 = enemies.find(e => e.kind === 's');
  j3.state = 'judder'; j3.t = 0;
  const seen = [];
  const realSpark = Fx.spark;
  Fx.spark = (x, y, nx, ny, ...rest) => { seen.push({ x, y, nx, ny }); return realSpark(x, y, nx, ny, ...rest); };
  player.x = Math.max(j3.min, j3.x - 60);
  player.y = j3.y + j3.h - player.h; player.vx = player.vy = 0;
  player.invuln = 1e9; player.facing = 1;
  for (let i = 0; i < 120 && !seen.length; i++) {
    keys.fire = true; j3.state = 'judder'; j3.t = 0; j3.hp = 3;
    const h = tick(1 / 60); draw(); afterDraw(1 / 60, h);
  }
  keys.fire = false;
  Fx.spark = realSpark;
  const s0 = seen[0];
  const onTin = s0 && s0.x >= j3.x && s0.x <= j3.x + j3.w && s0.y >= j3.y && s0.y <= j3.y + j3.h;
  const normOk = s0 && Number.isFinite(s0.nx) && Number.isFinite(s0.ny) &&
                 Math.abs(Math.hypot(s0.nx, s0.ny) - 1) < 1e-6;
  rec('spark', 'a shot stopped by the armour sparks ON the tin, with a real normal',
      !!s0 && onTin && normOk,
      s0 ? `spark at (${s0.x.toFixed(1)}, ${s0.y.toFixed(1)}) against a hitbox of ` +
           `x ${j3.x}-${j3.x + j3.w}, y ${j3.y}-${j3.y + j3.h}; normal (${s0.nx}, ${s0.ny}), ` +
           `length ${Math.hypot(s0.nx, s0.ny).toFixed(4)}`
         : 'no spark was raised by a bullet hitting a sealed jack');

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
