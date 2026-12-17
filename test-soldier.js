// Tests for the pose system and for the soldier's animation state machine.
// Run in the browser console on the running game, the same way as the
// gameplay suite:
//   eval(await (await fetch('test-soldier.js?x='+Date.now())).text()); runArtTests()
//
// Separate from test-game.js on purpose: that suite tests the simulation and
// is the one that must stay at 69. This one tests the drawing layer, and two
// of its checks are counter-examples for bugs that were really here -
//   * onGround is NOT a steady signal. Standing on flat ground it alternates
//     true/false every frame, which flickered him between idle and falling.
//   * reset() puts stats.shots back to 0, so a shot counter that only ever
//     moved up sat above it for good and the firing poses never played again.
//   * a capY of -1 lifts the shako one pixel clear of his head, which on a
//     hat that size does not read as a bounce - it reads as the hat coming
//     off. Four poses had one and nobody noticed until he was drawn big.
// All three passed a reading of the code and all three were obvious the
// moment anyone actually looked at him, which is the lesson.

// WIND RUNS DOWN (excitement round 8) is a switch, on by default. This
// suite's checks measure the level as it was, so it holds the switch off
// while it runs and puts back what it found; a check of the drain sets it
// on itself.
function runArtTests() {
  const keep = settings.drain, keepBoss = settings.boss; settings.drain = false; settings.boss = false;   // round 11: the carousel off, as the drain
  try { return runArtTestsAsWas(); } finally { settings.drain = keep; settings.boss = keepBoss; }
}
function runArtTestsAsWas() {
  const wasMuted = Sfx.muted;
  Sfx.muted = true;
  const out = [];
  const rec = (area, name, pass, detail) => out.push({ area, name, pass, detail });

  const keysOff = () => { keys.left = keys.right = keys.jump = keys.fire = false; };
  const park = () => {                       // flat floor, no toys, no grace
    enemies.forEach(e => e.alive = false);
    ebullets.length = 0; bullets.length = 0;
    player.x = 300; player.y = 15 * TILE - player.h;
    player.vx = player.vy = 0; player.invuln = 0; player.down = 0; player.wind = 100;
    grace = 0;
  };
  const step = (n, k = {}) => {
    Object.assign(keys, k);
    const seen = new Set();
    for (let i = 0; i < n; i++) { update(1 / 60); draw(); seen.add(art.anim.name); }
    return seen;
  };

  const sheet = Soldier.sheet;
  const wasState = state;
  artDt = 1 / 60;

  // ---------------------------------------------------------- the sheet --
  const missing = [];
  for (const name of Object.keys(Soldier.clips)) {
    for (const [pose] of Soldier.clips[name].frames) if (!sheet.has(pose)) missing.push(name + ':' + pose);
  }
  rec('sheet', 'every clip names a pose that exists', missing.length === 0,
      missing.join(', ') || `${sheet.names.length} poses, ${Object.keys(Soldier.clips).length} clips`);

  rec('sheet', 'one atlas holds both facings', sheet.canvas.height === Soldier.frame.h * 2 &&
      sheet.canvas.width === Soldier.frame.w * sheet.names.length,
      `${sheet.canvas.width}x${sheet.canvas.height} for ${sheet.names.length} poses`);

  // Facing left must be the mirror of facing right, pixel for pixel, or the
  // two directions drift apart as poses are edited.
  const a = sheet.canvas.getContext('2d');
  const F = Soldier.frame;
  let drift = 0, sampled = 0;
  for (const name of ['idle1', 'run1', 'aim', 'collapse3', 'collapse5']) {
    const i = sheet.index[name];
    const r = a.getImageData(i * F.w, 0, F.w, F.h).data;
    const l = a.getImageData(i * F.w, F.h, F.w, F.h).data;
    for (let y = 0; y < F.h; y += 2) for (let x = 0; x < F.w; x += 2) {
      const p1 = (y * F.w + x) * 4, p2 = (y * F.w + (F.w - 1 - x)) * 4;
      sampled++;
      for (let c = 0; c < 4; c++) if (r[p1 + c] !== l[p2 + c]) { drift++; c = 4; }
    }
  }
  rec('sheet', 'facing left is an exact mirror of facing right', drift === 0,
      `${sampled - drift}/${sampled} sampled pixels match`);

  // The muzzle is recorded by the paint function as it draws the rifle, so it
  // cannot go stale. Phase 2 hangs the flash off it.
  const mz = sheet.mark('aim', 'muzzle', 1), mzL = sheet.mark('aim', 'muzzle', -1);
  rec('sheet', 'the aimed muzzle is marked, ahead of the body', !!mz && mz.x > Soldier.box.w,
      mz ? `right ${mz.x},${mz.y}` : 'not marked');
  rec('sheet', 'the muzzle mirrors with the facing', !!mzL && mzL.x === Soldier.box.w - 1 - mz.x,
      mzL ? `left ${mzL.x},${mzL.y}` : 'not marked');

  // The shako sits ON his head. It is allowed to leave exactly once, in the
  // frame where he is pitching over and it is supposed to come off; anywhere
  // else a gap between the brim and the head is the hat falling off a soldier
  // who is merely running, and one pixel of it is enough to see.
  const floating = [];
  for (const name of sheet.names) {
    const brim = sheet.mark(name, 'capBrim', 1), head = sheet.mark(name, 'headTop', 1);
    if (!brim || !head || name === 'collapse3') continue;
    if (brim.y < head.y - 1) floating.push(`${name} by ${head.y - 1 - brim.y}px`);
  }
  rec('sheet', 'no upright pose lifts the shako off his head', floating.length === 0,
      floating.join(', ') || 'every brim seated on the head it belongs to');

  // What this pass was actually asked for: weight, and a character who is
  // doing something while he stands there.
  // The run's length is the clip's business, not this file's. It was eight
  // frames, it is sixteen, and the next character will have its own number.
  const RUN = Soldier.clips.run.frames.map(f => f[0]);
  const RUN_N = RUN.length;
  const runs = fn => RUN.map(n => fn(Soldier.poses[n], n));
  const squashes = runs(p => p.squash);
  const travel = Math.max(...squashes) - Math.min(...squashes);
  rec('art', 'the run has weight in it - the hips rise and fall', travel >= 4,
      `hips travel ${travel}px across the cycle: ${squashes.join(' ')}`);

  const idlePoses = new Set(Soldier.clips.idle.frames.map(f => f[0]));
  const idleKeys = new Set([...idlePoses].map(n => Soldier.poses[n].key));
  rec('art', 'the idle is not a still - the key turns right round', idlePoses.size >= 4 &&
      idleKeys.size === idlePoses.size,
      `${idlePoses.size} poses, ${idleKeys.size} positions of the key`);

  // ------------------------------------------------------------- clips --
  // land now hands over to 'rest' - the two frames of the rifle coming back
  // up to the at-ease - and 'rest' hands over to the idle, so this walks a
  // chain of two rather than one.
  const an = new Pose.Anim(sheet, Soldier.clips, 'land');
  let guard = 0, chain = [an.name];
  while (an.name !== 'idle' && ++guard < 600) {
    an.advance(1 / 60);
    if (an.name !== chain[chain.length - 1]) chain.push(an.name);
  }
  rec('clip', 'a clip with a follow-on runs into it', an.name === 'idle',
      `${chain.join(' -> ')} in ${guard} ticks`);

  an.set('run', true);
  const order = [];
  for (let i = 0; i < 40; i++) { order.push(an.pose()); an.advance(1 / 60); }
  const seenRun = order.filter((v, i, s) => s[i - 1] !== v);
  const allOfThem = RUN.every(n => order.includes(n));
  rec('clip', 'a looping clip plays every frame and comes back round',
      allOfThem && seenRun.lastIndexOf('run1') > seenRun.indexOf(RUN[RUN_N - 1]),
      seenRun.join(' '));

  // ------------------------------------------------------- in the game --
  state = 'play'; reset(); keysOff(); park();

  // The onGround counter-example. He is stood on flat ground doing nothing.
  const still = step(120);
  rec('play', 'standing still never flickers out of idle', still.size === 1 && still.has('idle'),
      [...still].join(', '));

  // The stats.shots counter-example: this runs AFTER a reset on purpose.
  park(); keysOff();
  const firing = step(14, { fire: true });
  rec('play', 'holding fire reaches the firing poses after a reset', firing.has('shoot'),
      [...firing].join(', '));

  keysOff(); park();
  const runFiring = step(16, { right: true, fire: true });
  rec('play', 'running and firing uses the running fire cycle', runFiring.has('runShoot'),
      [...runFiring].join(', '));

  keysOff(); park();
  const jump = step(2, { jump: true });
  const arc = new Set([...jump, ...step(22, { jump: false }), ...step(8)]);
  rec('play', 'a jump plays rise, then fall, then land',
      arc.has('rise') && arc.has('fall') && arc.has('land'), [...arc].join(', '));

  keysOff(); park();
  unwind(25, player.x + 40);
  const hit = step(3);
  rec('play', 'a hit plays the hurt pose', hit.has('hurt'), [...hit].join(', '));

  keysOff(); park();
  player.wind = 10; unwind(30, player.x + 40);
  const poseTrail = new Set();
  const watch = n => { for (let i = 0; i < n; i++) { update(1 / 60); draw(); poseTrail.add(art.anim.pose()); } };
  watch(3); watch(30);
  const allFive = [1, 2, 3, 4, 5].every(i => poseTrail.has('collapse' + i));
  rec('play', 'running down plays all five collapse frames and stays down',
      allFive && art.anim.pose() === 'collapse5', [...poseTrail].join(' '));

  // The hitbox is the game's business and the art must never move it.
  keysOff(); park();
  const w0 = player.w, h0 = player.h;
  step(40, { right: true, fire: true });
  rec('play', 'the art never resizes the hitbox', player.w === w0 && player.h === h0,
      `${player.w}x${player.h}`);

  // --- the drawing, measured --------------------------------------------
  // Everything below reads the baked atlas or resolves the rig arithmetic.
  // All six were found by someone measuring rather than reading, which is
  // the only way any of them could have been found.
  const SH = Soldier.sheet, FR = Soldier.frame;
  const pixels = name => {
    const c = document.createElement('canvas');
    c.width = FR.w; c.height = FR.h;
    const x = c.getContext('2d');
    SH.blitFrame(x, name, 1, 0, 0, 1);
    return x.getImageData(0, 0, FR.w, FR.h).data;
  };
  // The lowest row a pose actually PAINTS, ignoring the dark contour the
  // edge pass lays outside him. Two checks below used to resolve the rig
  // arithmetic to guess at this; both read it now.
  const CONTOUR = '0a0c14';
  const lowestRow = name => {
    const d = pixels(name);
    for (let y = FR.h - 1; y >= 0; y--)
      for (let x = 0; x < FR.w; x++) {
        const i = (y * FR.w + x) * 4;
        if (d[i + 3] < 128) continue;
        const hex = [d[i], d[i + 1], d[i + 2]]
          .map(v => v.toString(16).padStart(2, '0')).join('');
        if (hex !== CONTOUR) return y;
      }
    return -1;
  };
  const upright = Object.keys(Soldier.poses).filter(n => !Soldier.poses[n].flat);

  // 1 + 2. Bones. A pose says where the foot goes; the solver places the knee.
  // Before this existed the same shin measured 5.00 px in one frame of the run
  // and 1.00 two frames later, and land1 put the knee BELOW the ankle.
  const THIGH = 4, SHIN = 5, FOOT_ROW = 49, HIP_ROW = 38;

  // MEASURE WHAT IS DRAWN, NOT WHAT THE SOLVER RETURNED. Paint.seg rounds
  // BOTH ends of a bar onto the pixel grid, so the bone the player sees is
  // the distance between two rounded points - which is not the distance the
  // solver promised. Rounding two endpoints can move each by at most
  // sqrt(0.5^2 + 0.5^2), so a drawn bone can differ from its nominal length
  // by up to twice that and still be honest. Anything past GRID is the rig
  // stretching a limb, which is the defect all of this exists to prevent.
  // That bound is derived from the pixel grid rather than read off the
  // output, which is the difference between a constraint and an alarm.
  const GRID = 2 * Math.SQRT1_2;
  const bone = (ax, ay, bx, by) =>
    Math.hypot(Math.round(bx) - Math.round(ax), Math.round(by) - Math.round(ay));
  const seen = { thigh: [], shin: [], upper: [], forearm: [] };
  const sayBone = (key, nom) => {
    const lo = Math.min(...seen[key]), hi = Math.max(...seen[key]);
    return `${key} ${lo.toFixed(2)}-${hi.toFixed(2)} v ${nom}`;
  };
  const offBy = (key, nom) =>
    Math.max(...seen[key].map(v => Math.abs(v - nom)));

  let unreachable = [];
  for (const name of upright) {
    const R = Soldier.poses[name], hipY = HIP_ROW + R.squash;
    for (const side of ['legF', 'legB']) {
      const k = R[side], hx = side === 'legF' ? 30 : 23;
      const ax = hx + k.fx, ay = FOOT_ROW - 3 - (k.lift || 0);
      const j = Pose.joint(hx, hipY, ax, ay, THIGH, SHIN, -1);
      seen.thigh.push(bone(hx, hipY, j.x, j.y));
      seen.shin.push(bone(j.x, j.y, ax, ay));
      if (j.short) unreachable.push(name + '.' + side);
    }
  }
  // Two-sided on purpose. The old version asserted a MINIMUM only, so a
  // seven-pixel shin would have passed a check called "no limb telescopes".
  rec('sheet', 'no limb telescopes - every shin is a shin as drawn',
      offBy('thigh', THIGH) <= GRID && offBy('shin', SHIN) <= GRID,
      `${sayBone('thigh', THIGH)}, ${sayBone('shin', SHIN)}, worst ${
        Math.max(offBy('thigh', THIGH), offBy('shin', SHIN)).toFixed(2)
      }px of the ${GRID.toFixed(2)} rounding can explain`);
  rec('sheet', 'no pose asks for a foot further than his leg reaches',
      unreachable.length === 0, unreachable.join(', ') || `all ${upright.length * 2} legs inside reach`);

  // 2b. The ARMS, which the first bones pass left behind. The legs could be
  // fixed by letting the pose name the foot; a hand is pinned to the rifle
  // grip, so the SHOULDER travels instead, up to ROLL px, and anything left
  // over clamps the hand off its grip. A third of the arms used the roll and
  // the worst took 1.44px of the 2 available - but a clamp means a hand that
  // has let go of the gun, so this fails on a single clamped pixel rather
  // than on a threshold. Before it existed, 33 of 80 arms asked for a hand
  // further off than the bones reach and the forearm stretched to 10.17px on
  // a 7px bone - in the idle, the pose he is in most of the time.
  const UPPER = 5, FORE = 7, ROLL = 2, SH_B = 22, SH_F = 30;
  const dirOf = ang => ({ x: Math.cos(ang * Math.PI / 180), y: -Math.sin(ang * Math.PI / 180) });
  let clampedArms = [], rolledMax = 0;
  for (const name of upright) {
    const R = Soldier.poses[name];
    const torsoTop = HIP_ROW + R.squash - R.tors + 1, shY = torsoTop + 3;
    const s0 = R.tors > 1 ? Math.round(R.lean) : 0;
    const g = R.gun, u = g ? dirOf(g.ang) : null;
    const onGun = d => ({ x: g.x + u.x * d, y: g.y + u.y * d });
    const hands = {
      F: [{ x: SH_F + s0, y: shY }, g ? onGun(R.brace ? 6 : -3)
             : { x: SH_F + s0 + R.front.hx, y: shY + R.front.hy }],
      B: [{ x: SH_B + s0, y: shY }, (g && R.brace) ? onGun(-2)
             : { x: SH_B + s0 + R.back.hx, y: shY + R.back.hy }],
    };
    for (const side of ['F', 'B']) {
      const [sh, hd] = hands[side];
      const a = Pose.reach(sh.x, sh.y, hd.x, hd.y, UPPER, FORE, 1, ROLL);
      seen.upper.push(bone(a.ax, a.ay, a.j.x, a.j.y));
      seen.forearm.push(bone(a.j.x, a.j.y, a.bx, a.by));
      rolledMax = Math.max(rolledMax, a.rolled);
      if (a.clamped > 1e-9) clampedArms.push(name + '.' + side);
    }
  }
  rec('sheet', 'no pose asks for a hand his shoulder cannot bring within reach',
      clampedArms.length === 0,
      clampedArms.join(', ') || `all ${upright.length * 2} hands reached, worst shoulder roll ${rolledMax.toFixed(2)}px of ${ROLL}`);

  // AND NO POSE BURIES HIS FACE. He is the only character in the cast with
  // one, and it is how the player reads which way he is looking and that
  // he is a person rather than a shape. The cheer shipped holding the
  // rifle's receiver across his eyes - 20 face pixels against the 65 he
  // shows idle, under a third, on the one screen where the player has
  // nothing to do but look at him. Nothing measured it; the pose was
  // legal, the clip played, the atlas baked.
  //
  // MEASURED AS WHAT THE RIFLE TAKES, not as how much face is showing.
  // The first version counted face pixels against half the idle's 65 and
  // flagged `land1` at 32 - and `land1` is a crouch whose head is down,
  // which is anatomy, not occlusion. Held six ticks, exactly like the
  // cheer frames, so no hold-time exemption separates them honestly.
  //
  // What distinguishes them is WHAT hides the face. So bake each pose
  // twice, once with the gun taken away, and count the face pixels that
  // only appear without it: those are the ones the rifle is standing on.
  //
  // AND THAT MEASUREMENT SAID I WAS WRONG ABOUT `land1`. It does not
  // crouch its face away; the rifle takes 49% of it, more than the cheer
  // ever did. `collapse1` loses 36% and `cheer1` 38%. Three poses, two of
  // them shipped through phase 1 and five reviews with nobody saying his
  // face was buried.
  //
  // So this check covers LOOPING clips only, and the reason is the
  // reviewer's own argument rather than a convenient line: the cheer is
  // looked at because it repeats for as long as the player sits on a
  // finished level with nothing else moving. `land1` and `collapse1` are
  // six-tick frames inside one-shot clips that play while the player is
  // busy being shot at. That is a real difference in how long a drawing
  // is in front of someone, and it is not the same as hold length - both
  // are six ticks.
  //
  // I am not claiming the other two are fine. They are measured below and
  // printed whether they pass or not, so the numbers are in front of
  // whoever reads this, and repainting them is phase 4's business rather
  // than something to slip into a round that was called for other work.
  const faceCols = new Set(Object.values(Soldier.palette.face).map(v => v.toLowerCase()));
  const faceScratch = document.createElement('canvas');
  faceScratch.width = Soldier.frame.w; faceScratch.height = Soldier.frame.h;
  const faceCtx = faceScratch.getContext('2d', { willReadFrequently: true });
  const faceOf = name => {
    faceCtx.clearRect(0, 0, Soldier.frame.w, Soldier.frame.h);
    Soldier.sheet.blitFrame(faceCtx, name, 1, 0, 0, 1);
    const d = faceCtx.getImageData(0, 0, Soldier.frame.w, Soldier.frame.h).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] <= 8) continue;
      const h = '#' + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');
      if (faceCols.has(h)) n++;
    }
    return n;
  };
  const faceWithout = name => {
    const spec = Soldier.poses[name];
    if (!spec.gun) return faceOf(name);
    const bare = Object.assign({}, spec); delete bare.gun;
    const sh = Soldier.def.bake({ noGun: bare });
    faceCtx.clearRect(0, 0, Soldier.frame.w, Soldier.frame.h);
    sh.blitFrame(faceCtx, 'noGun', 1, 0, 0, 1);
    const d = faceCtx.getImageData(0, 0, Soldier.frame.w, Soldier.frame.h).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] <= 8) continue;
      const h = '#' + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');
      if (faceCols.has(h)) n++;
    }
    return n;
  };
  // ---- WHERE THE BARREL ACTUALLY IS ------------------------------------
  // One sentence in `soldier.js` has described the cheer's barrel height
  // wrongly in three consecutive rounds - "clears the top of his shako",
  // then "2 to 5 rows below the crown", then "1 to 2 rows below the crown
  // and below the plume in all five" - and each correction was written
  // from reasoning rather than from the atlas. The honest fix is not a
  // fourth sentence; it is a number the sentence has to agree with.
  //
  // The poses are already baked for the face check above. Topmost steel
  // against topmost navy (the shako body) and topmost red inside the
  // cap's own columns (the plume), per cheer pose. Positive is above.
  const topRowOf = (name, cols) => {
    faceCtx.clearRect(0, 0, Soldier.frame.w, Soldier.frame.h);
    Soldier.sheet.blitFrame(faceCtx, name, 1, 0, 0, 1);
    const d = faceCtx.getImageData(0, 0, Soldier.frame.w, Soldier.frame.h).data;
    for (let y = 0; y < Soldier.frame.h; y++) for (let x = 0; x < Soldier.frame.w; x++) {
      const i = (y * Soldier.frame.w + x) * 4;
      if (d[i + 3] <= 8) continue;
      const h = '#' + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');
      if (cols.has(h)) return y;
    }
    return -1;
  };
  const steelCols = new Set(Object.values(Soldier.palette.steel).map(v => v.toLowerCase()));
  const navyCols = new Set(Object.values(Soldier.palette.navy).map(v => v.toLowerCase()));
  const cheerPoses = Soldier.clips.cheer.frames.map(f => f[0]);
  const heights = cheerPoses.map(n => {
    const crown = topRowOf(n, navyCols), barrel = topRowOf(n, steelCols);
    return { n, crown, barrel, above: crown - barrel };
  });
  const lifted = heights.filter(h => h.crown <= 10);          // the hop's three
  const worstLift = lifted.length ? lifted.reduce((a, h) => (h.above < a.above ? h : a)) : null;
  // The sentence the comment is allowed to make: in the lifted frames the
  // barrel sits within two rows of the crown either way. Anything further
  // and it is across his head or off over the sky, and either way the
  // comment in `soldier.js` has stopped being true.
  rec('sheet', 'the cheer barrel sits where the comment in soldier.js says it does',
      lifted.length === 3 && heights.every(h => h.crown >= 0 && h.barrel >= 0) &&
      lifted.every(h => h.above >= -2 && h.above <= 2),
      heights.map(h => `${h.n} crown ${h.crown} barrel ${h.barrel} (${h.above >= 0 ? '+' : ''}${h.above})`)
        .join(', ') + (worstLift ? `; worst of the three lifted is ${worstLift.n} at ${worstLift.above}` : ''));

  const looping = new Set();
  for (const c of Object.keys(Soldier.clips))
    if (Soldier.clips[c].loop) for (const [p] of Soldier.clips[c].frames) looping.add(p);
  const taken = upright.map(name => {
    const bare = faceWithout(name), shown = faceOf(name);
    return { name, bare, shown, lost: bare ? (bare - shown) / bare : 0, loops: looping.has(name) };
  });
  const buried = taken.filter(r => r.loops && r.lost > 0.25);
  const dwelt = taken.filter(r => r.loops);
  const worstFace = dwelt.reduce((a, r) => (r.lost > a.lost ? r : a));
  const transient = taken.filter(r => !r.loops && r.lost > 0.25)
                         .map(r => `${r.name} ${(r.lost * 100).toFixed(0)}%`);
  rec('sheet', 'no pose the player dwells on parks the rifle across the only face in the game',
      buried.length === 0,
      `over ${dwelt.length} poses in looping clips, worst is ${worstFace.name}, showing ` +
      `${worstFace.shown} of the ${worstFace.bare} face pixels it has without the rifle ` +
      `(${(worstFace.lost * 100).toFixed(0)}% taken; the bar is 25%)` +
      (buried.length ? ` — BURIED: ${buried.map(r => `${r.name} ${(r.lost * 100).toFixed(0)}%`).join(', ')}` : '') +
      (transient.length ? `. NOT COVERED, and worth a look in phase 4: ${transient.join(', ')} ` +
                          `lose as much inside one-shot clips` : ''));
  // This used to compare the UNROUNDED hand against the ROUNDED elbow, which
  // is a quantity nothing draws and nothing promised: it reported 6.44-7.40
  // while the bar on screen ran 5.83-7.28, and the drawing was breaking the
  // test's own rule without the test noticing. Both ends are rounded now, the
  // way seg rounds them, and the bound comes from the grid.
  rec('sheet', 'an arm is the length of its bones in every pose, as drawn',
      offBy('upper', UPPER) <= GRID && offBy('forearm', FORE) <= GRID,
      `${sayBone('upper', UPPER)}, ${sayBone('forearm', FORE)}, worst ${
        Math.max(offBy('upper', UPPER), offBy('forearm', FORE)).toFixed(2)
      }px of the ${GRID.toFixed(2)} rounding can explain`);

  // 3. The palette is closed. The old rim pass lerped toward a lamp colour and
  // manufactured 35 colours belonging to no ramp across 30% of the atlas; it
  // now steps a pixel one place up its own ramp instead.
  const declared = new Set(['10,12,20', '11,15,23']);   // contour, escapement glass
  for (const r of Object.values(Soldier.palette))
    for (const c of Object.values(r))
      declared.add([parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16),
                    parseInt(c.slice(5, 7), 16)].join(','));
  const atlas = SH.canvas.getContext('2d')
    .getImageData(0, 0, SH.canvas.width, SH.canvas.height).data;
  let painted = 0, offPalette = 0;
  for (let i = 0; i < atlas.length; i += 4) {
    if (atlas[i + 3] < 128) continue;
    painted++;
    if (!declared.has(atlas[i] + ',' + atlas[i + 1] + ',' + atlas[i + 2])) offPalette++;
  }
  rec('sheet', 'the atlas contains no colour the palette does not declare',
      offPalette === 0, `${offPalette} of ${painted} painted pixels off-palette`);

  // 4. The idle's silhouette. The key used to swing his left edge five pixels
  // twice a loop, on a body eighteen wide - the biggest movement in his idle
  // was a piece of hardware behind his back.
  const leftEdge = name => {
    const d = pixels(name);
    for (let x = 0; x < FR.w; x++)
      for (let y = 0; y < FR.h; y++) if (d[(y * FR.w + x) * 4 + 3] > 128) return x;
    return -1;
  };
  const edges = Soldier.clips.idle.frames.map(f => leftEdge(f[0]));
  const pulse = Math.max(...edges) - Math.min(...edges);
  rec('sheet', 'the idle does not pulse - his outline stays his outline',
      pulse <= 2, `left edge swings ${pulse}px: ${edges.join(' ')}`);

  // 4b. The idle BREATHES. It used to step the crown of his head two rows
  // in a single frame, twice a loop, because the chest filling and the hips
  // settling landed on the same frame and added up - 592 and 572 pixels
  // changing against 31 to 211 on the other six. The amplitude was never
  // the problem and is unchanged; the step is. Measured off the headTop
  // mark, which the paint function records as it draws the head, so it
  // cannot go stale against the drawing.
  const crowns = Soldier.clips.idle.frames.map(f => SH.mark(f[0], 'headTop', 1).y);
  const steps = crowns.map((v, i) => v - crowns[(i + crowns.length - 1) % crowns.length]);
  const worstStep = Math.max(...steps.map(Math.abs));
  const swing = Math.max(...crowns) - Math.min(...crowns);
  rec('art', 'the idle breathes rather than pops - his head moves a row at a time',
      worstStep <= 1 && swing >= 3,
      `crown ${crowns.join(' ')}, worst step ${worstStep}px over a ${swing}px breath`);

  // 4c. The clockwork is running. The escapement was a 2x2 glass with one
  // pixel hopping between two corners of it: two changed pixels a step, on
  // a character where the smallest thing else that moves changes thirty.
  // Two pixels at five a second is not motion, it is a painted-on detail.
  // Baked here rather than read off the atlas, because no two poses in the
  // sheet differ in the gear ALONE - so this is the only way to ask what
  // the gear is worth by itself.
  const gearN = new Set(Soldier.clips.idle.frames.map(f => Soldier.poses[f[0]].tick)).size;
  const gearPoses = {};
  for (let t = 0; t < gearN; t++) gearPoses['g' + t] = Object.assign({}, Soldier.poses.idle1, { tick: t });
  const gearSheet = Soldier.def.bake(gearPoses);
  const gearPx = t => {
    const c = document.createElement('canvas');
    c.width = FR.w; c.height = FR.h;
    const x = c.getContext('2d');
    gearSheet.blitFrame(x, 'g' + t, 1, 0, 0, 1);
    return x.getImageData(0, 0, FR.w, FR.h).data;
  };
  const shots = [];
  for (let t = 0; t < gearN; t++) shots.push(gearPx(t));
  const moved = [];
  for (let t = 0; t < gearN; t++) {
    const a = shots[t], b = shots[(t + 1) % gearN];
    let n = 0;
    for (let i = 0; i < a.length; i += 4)
      if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) n++;
    moved.push(n);
  }
  rec('art', 'the clockwork on his chest is running, not painted on',
      gearN >= 4 && Math.min(...moved) >= 4,
      `${gearN} positions of the gear, ${moved.join('/')} pixels change between them`);

  // 5. Nothing appears and disappears. A fourth pair of brass buttons used to
  // arrive on his chest for three frames of the idle and leave again, because
  // the button loop's bound was the torso's height.
  // Counting brass pixels on his chest would measure the near arm, which is
  // drawn last and covers a different amount of him in every pose. What went
  // wrong was where the buttons were PUT: the loop's bound was the torso's
  // height, so their number was a function of how deeply he was breathing.
  const buttonRows = name => {
    const R = Soldier.poses[name], beltI = R.tors - 4, rows = [];
    for (let j = 1; j <= 3; j++) { const i = beltI - j * 2; if (i >= 1) rows.push(i - beltI); }
    return rows.join(',');
  };
  // Ten rows of torso is collapse3, crushed over onto a knee, and there is
  // genuinely no room for three pairs above the belt there - the top pair
  // drops, which is the right way round. Everywhere he is still standing up
  // in, they are in the same place.
  const standing = upright.filter(n => Soldier.poses[n].tors >= 11);
  const buttonSets = new Set(standing.map(buttonRows));
  rec('sheet', 'his buttons sit the same way above his belt in every pose',
      buttonSets.size === 1,
      [...buttonSets].join('  |  ') + ` across ${standing.length} poses`);

  // 6. The ground his feet actually cover, against the speed the game moves
  // him at. He will always slip some - a toy with short legs in a long coat
  // cannot stride like a sprinter, and RUN is a settled control - but three
  // quarters of his motion being slide is not a run cycle.
  let fwd = -99, back = 99;
  runs(p => {
    const k = p.legF;
    if ((k.lift || 0) <= 1) { fwd = Math.max(fwd, k.fx); back = Math.min(back, k.fx); }
  });
  const perStep = fwd - back, ticks = Soldier.clips.run.frames.reduce((a, f) => a + f[1], 0);
  const footSpeed = (perStep * 2) / (ticks / 60);
  rec('art', 'his feet very nearly keep up with him', footSpeed >= 80,
      `${perStep}px a step, ${ticks} ticks a cycle = ${footSpeed.toFixed(0)}px/s against RUN ${RUN}`);

  // 6b. Nothing stands through the floor. limb() draws a bar t thick centred
  // on its line, so a limb reaches floor((t-1)/2) rows past its lower end -
  // and land1 was asking for a hip ONE row above the ankle with the back foot
  // five pixels behind it, which is a lunge: the solver put that knee on row
  // 49, below its own ankle, and the five-pixel thigh reached row 51. Two
  // rows of leg through the floorboards on the most emphatic frame in the
  // game, and the suite had no way to see it - test 7 below only ever asks
  // whether a sole is HIGHER than the floor.
  // Read off the atlas, boots included. They used to be left out, because
  // boot()'s pitched branch drew a row past the flat sole and six poses
  // put a toe or a heel on row 50 - excluded rather than fixed, and then
  // the sixteen-frame run quietly added four more. The roll is drawn
  // inside the boot's own footprint now, so the rule can be the whole of
  // him: nothing he is standing on his feet in paints below the floor.
  // Scoped to the poses that declare themselves standing. collapse2 and
  // collapse3 are the two frames of him pitching over, with the hip three
  // rows and then zero rows above the ankle - he is on his way to the floor
  // and his knee is allowed to be on it. They say onFeet: 0 in the rig rather
  // than being worked out from their numbers here, because a test that
  // decides for itself which poses to hold to a rule is fitting the rule to
  // the output. collapse1 is still standing and is still checked.
  const standingPoses = upright.filter(n => Soldier.poses[n].onFeet !== 0);
  const sunk = standingPoses.filter(n => lowestRow(n) > FOOT_ROW)
                            .map(n => `${n} to row ${lowestRow(n)}`);
  rec('sheet', 'nothing is drawn through the floor in a pose he is standing in',
      sunk.length === 0,
      sunk.join(', ') || `all ${standingPoses.length} standing poses stop at row ${FOOT_ROW}`);

  // 7. It is a RUN, which means there is a moment with nothing on the floor.
  // Buying ground out of contact time once took that moment away and left a
  // march under a clip called run - which, with nine more characters coming,
  // is how a game like this drifts into a uniformed mass moving in step.
  //
  // READ OFF THE ATLAS. This used to resolve the rig table and add a row
  // for pitch, mirroring what boot() did - and when half a pixel of lift
  // began rounding the boot back down onto the boards, it went on
  // reporting six airborne frames while the drawing had two. A model of
  // the drawing agrees with the drawing until the moment the drawing
  // changes, which is the only moment the check is for.
  const airborne = [], planted = [];
  RUN.forEach((n, i) => (lowestRow(n) < FOOT_ROW ? airborne : planted).push(i + 1));
  rec('art', 'the run leaves the ground, and comes back to it',
      airborne.length >= 2 && planted.length >= 4,
      `airborne on ${airborne.join(' and ') || 'NO frame - this is a march'}, planted on ${planted.length} of ${RUN_N}`);

  // 8. Two rig channels in the run had quietly become constants when the
  // squash values changed under them, so the shako stopped reacting to the
  // stride at all and nothing noticed for two passes. A channel that takes
  // one value in all eight frames is not a channel.
  const live = ch => new Set(runs(p => p[ch])).size;
  rec('art', 'the shako still answers to the stride', live('capY') > 1,
      `capY takes ${live('capY')} values across the cycle, plumeX ${live('plumeX')}`);

  // 9. Phase carry. run and runShoot share a leg table on purpose and must
  // not snap back to frame one when the trigger goes down. The first version
  // of that guard compared frame COUNTS - and idle is also eight frames, at
  // eleven to thirteen ticks a frame against the run's two, so starting to
  // run carried the idle's phase in and then burned the surplus off in one
  // tick, jumping up to six frames of the cycle at once. Both halves are
  // checked here: every idle entry point, and the case the carry is for.
  // 9a. THE RIFLE MAY NOT TELEPORT. Three reviews measured landmarks inside
  // clips and across one seam; nobody measured the transitions the state
  // machine actually produces, and that is where the largest single-frame
  // move on the character was hiding. The idle holds the rifle at ease, ang
  // 78, and every other upright clip carries it between +2 and -22: the
  // muzzle moved 28.2px - 44% of the frame width - in one frame, every time
  // the player pushed the stick or let go of it.
  // The bridges are two frames each, so a transition is allowed to be a
  // transition; what is not allowed is a cut. The airborne clips are
  // exempt by the same reasoning as the comment in game.js.
  const seq = n => {
    const out = [], a = new Pose.Anim(sheet, Soldier.clips, n);
    let g = 0;
    do { out.push(a.pose()); a.advance(1 / 60); } while (++g < 200 && a.name === n);
    return { first: out[0], last: out[out.length - 1], after: a.name };
  };
  const mzOf = p => sheet.mark(p, 'muzzle', 1);
  const hop = (a, b) => {
    const u = mzOf(a), v = mzOf(b);
    return (u && v) ? Math.hypot(v.x - u.x, v.y - u.y) : 0;
  };
  // every ground transition playerArt can reach, written out by hand so the
  // test says what the game does rather than re-deriving it from the game
  const routes = [
    ['idle', 'shoulder'], ['shoulder', 'run'], ['shoulder', 'runShoot'],
    ['idle', 'raise'], ['raise', 'shoot'],
    ['run', 'rest'], ['runShoot', 'rest'], ['shoot', 'rest'],
    ['land', 'rest'], ['hurt', 'rest'], ['rest', 'idle'],
    ['run', 'runShoot'], ['runShoot', 'run'],
  ];
  let jumps = [];
  for (const [from, to] of routes) {
    const leave = seq(from).last, enter = Soldier.clips[to].frames[0][0];
    const d = hop(leave, enter);
    if (d > 12) jumps.push(`${from}->${to} ${d.toFixed(1)}px`);
  }
  rec('art', 'the rifle travels between clips instead of teleporting',
      jumps.length === 0,
      jumps.join(', ') || `${routes.length} ground transitions, none moves the muzzle more than 12px`);

  // 9b. The phase carry holds the LEGS across run -> runShoot. Nothing held
  // the upper body, and nobody looked: the plume tip was moving 7 and 8
  // pixels sideways on a body eighteen wide at the instant of the swap, once
  // going in and once coming out, constantly. A negated plume lag accounted
  // for most of it and a flat lean for the rest.
  let pops = [];
  for (let i = 1; i <= RUN_N; i++) {
    const r = Soldier.poses['run' + i], a = Soldier.poses['runAim' + i];
    // where the plume tip lands: the head x, the cap offset, then the tilt
    const tip = p => p.lean + p.capX + (p.headX || 0) + p.plumeX;
    const d = Math.abs(tip(a) - tip(r));
    if (d > 1) pops.push(`run${i} ${d.toFixed(2)}px`);
  }
  rec('art', 'squeezing the trigger does not throw his plume sideways',
      pops.length === 0,
      pops.join(', ') || `the plume moves at most 1px on the swap, in all ${RUN_N} frames`);

  const probe = new Pose.Anim(Soldier.sheet, Soldier.clips, 'idle');
  // Every frame of the idle, at every tick it can be caught on: the point
  // is that NONE of them carries into the run, so the set has to be the
  // whole clip rather than a number somebody typed when it was shorter.
  const IDLE_F = Soldier.clips.idle.frames;
  const entries = IDLE_F.reduce((a, f) => a + f[1], 0);
  let leaked = [], jumped = 0;
  for (let i = 0; i < IDLE_F.length; i++) {
    for (let t = 0; t < IDLE_F[i][1]; t++) {
      probe.set('idle', true); probe.i = i; probe.t = t;
      probe.set('run', false, true);
      if (probe.i !== 0 || probe.t !== 0) leaked.push(`idle${i + 1}@${t}`);
      probe.advance(1 / 60);
      jumped = Math.max(jumped, probe.i);
    }
  }
  rec('clip', 'starting to run begins at the contact pose, whatever the idle was doing',
      leaked.length === 0 && jumped <= 1,
      leaked.length ? `${leaked.length} of ${entries} entry points carried, e.g. ${leaked[0]}`
                    : `${entries} entry points, furthest the first tick reaches is frame ${jumped + 1}`);
  // The run holds each frame for a single tick now, so there is no part-way
  // point inside a frame to carry - the frame index is the whole of the
  // phase, and that is what has to survive the swap.
  const mid = Math.floor(RUN_N / 2) + 1;
  probe.set('run', true); probe.i = mid; probe.t = 0;
  probe.set('runShoot', false, true);
  rec('clip', 'squeezing the trigger mid-stride does not reset the legs',
      probe.name === 'runShoot' && probe.i === mid && probe.t === 0,
      `run frame ${mid + 1} -> ${probe.name} frame ${probe.i + 1}, t ${probe.t}`);

  // 10. THE RECOIL LANDS ON THE SHOT. playerArt only ever called
  // anim.set('shoot', false, true), which is a no-op once the clip is
  // running, so an 11-tick clip free-ran against a 10-tick fire rate and the
  // recoil drifted further behind every shot until it wrapped - while kick,
  // the sprite shove, fired on the shot every time. Two cues for one event,
  // pulling apart, in the action the player performs most.
  keysOff(); park();
  // A full spring (stage B): earlier checks in this suite fire without a
  // reset, and a part-empty gun gave five shots in 90 ticks where this asks
  // for six. A full one gives eight of the ten that 90 ticks would hold.
  player.spring = SPRING;
  let shotAt = [], recoilAt = [], was = null, lastShots = stats.shots;
  Object.assign(keys, { fire: true });
  for (let t = 0; t < 90; t++) {
    update(1 / 60); draw();
    if (stats.shots > lastShots) { shotAt.push(t); lastShots = stats.shots; }
    const p = art.anim.pose();
    if (p === 'recoil1' && was !== 'recoil1') recoilAt.push(t);
    was = p;
  }
  keysOff();
  // every shot should have a recoil within a frame or two of it, and that
  // gap must not grow: a drifting gap is the defect, not a large one.
  const lags = shotAt.map(t => {
    const r = recoilAt.find(x => x >= t);
    return r === undefined ? 99 : r - t;
  }).filter(v => v < 99);
  const spread = lags.length ? Math.max(...lags) - Math.min(...lags) : 99;
  rec('play', 'every shot gets its own recoil, and the gap does not drift',
      lags.length >= 6 && spread <= 1 && Math.max(...lags) <= 2,
      `${shotAt.length} shots, ${recoilAt.length} recoils, lag ${
        lags.length ? Math.min(...lags) + '-' + Math.max(...lags) : 'n/a'} ticks`);

  // 11. The art block must not outlive a reset. The suite's own firing
  // checks used to leave art.fire above zero, so running it twice in one
  // page scored 30/31 - and pressing Play again within a fifth of a second
  // of a shot spawned him mid-recoil.
  park(); keysOff();
  step(6, { fire: true });
  reset();
  rec('play', 'a reset leaves no art state behind',
      art.fire === 0 && art.kick === 0 && art.lock === 0 && art.shots === 0 &&
      art.fellAt === 0 && art.anim.name === 'idle',
      `fire ${art.fire}, kick ${art.kick}, lock ${art.lock}, shots ${art.shots}, clip ${art.anim.name}`);
  park(); keysOff();

  // ---------------------------------------------------------------------
  state = wasState; Sfx.muted = wasMuted; keysOff(); artDt = 1 / 60;
  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  console.log(`${out.length - failures.length}/${out.length} passed`);
  return { passed: out.length - failures.length, of: out.length, failures, lines };
}
