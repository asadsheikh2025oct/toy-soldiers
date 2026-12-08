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

function runArtTests() {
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
  const squashes = [1, 2, 3, 4, 5, 6, 7, 8].map(i => Soldier.poses['run' + i].squash);
  const travel = Math.max(...squashes) - Math.min(...squashes);
  rec('art', 'the run has weight in it - the hips rise and fall', travel >= 4,
      `hips travel ${travel}px across the cycle: ${squashes.join(' ')}`);

  const idlePoses = new Set(Soldier.clips.idle.frames.map(f => f[0]));
  const idleKeys = new Set([...idlePoses].map(n => Soldier.poses[n].key));
  rec('art', 'the idle is not a still - the key turns right round', idlePoses.size >= 4 &&
      idleKeys.size === idlePoses.size,
      `${idlePoses.size} poses, ${idleKeys.size} positions of the key`);

  // ------------------------------------------------------------- clips --
  const an = new Pose.Anim(sheet, Soldier.clips, 'land');
  let guard = 0;
  while (an.name === 'land' && ++guard < 600) an.advance(1 / 60);
  rec('clip', 'a clip with a follow-on runs into it', an.name === 'idle', `landed in ${guard} ticks -> ${an.name}`);

  an.set('run', true);
  const order = [];
  for (let i = 0; i < 40; i++) { order.push(an.pose()); an.advance(1 / 60); }
  const seenRun = order.filter((v, i, s) => s[i - 1] !== v);
  const allEight = [1, 2, 3, 4, 5, 6, 7, 8].every(i => order.includes('run' + i));
  rec('clip', 'a looping clip plays every frame and comes back round',
      allEight && seenRun.lastIndexOf('run1') > seenRun.indexOf('run8'), seenRun.join(' '));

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
  const upright = Object.keys(Soldier.poses).filter(n => !Soldier.poses[n].flat);

  // 1 + 2. Bones. A pose says where the foot goes; the solver places the knee.
  // Before this existed the same shin measured 5.00 px in one frame of the run
  // and 1.00 two frames later, and land1 put the knee BELOW the ankle.
  const THIGH = 4, SHIN = 5, FOOT_ROW = 49, HIP_ROW = 38;
  let worstShin = 99, worstThigh = 99, unreachable = [];
  for (const name of upright) {
    const R = Soldier.poses[name], hipY = HIP_ROW + R.squash;
    for (const side of ['legF', 'legB']) {
      const k = R[side], hx = side === 'legF' ? 30 : 23;
      const ax = hx + k.fx, ay = FOOT_ROW - 3 - (k.lift || 0);
      const j = Pose.joint(hx, hipY, ax, ay, THIGH, SHIN, -1);
      const kx = Math.round(j.x), ky = Math.round(j.y);
      worstThigh = Math.min(worstThigh, Math.hypot(kx - hx, ky - hipY));
      worstShin = Math.min(worstShin, Math.hypot(ax - kx, ay - ky));
      if (j.short) unreachable.push(name + '.' + side);
    }
  }
  rec('sheet', 'no limb telescopes - every shin is a shin', worstShin >= 3.5,
      `shortest shin ${worstShin.toFixed(2)}px, shortest thigh ${worstThigh.toFixed(2)}px`);
  rec('sheet', 'no pose asks for a foot further than his leg reaches',
      unreachable.length === 0, unreachable.join(', ') || 'all 84 legs inside reach');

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
  const edges = [];
  for (let i = 1; i <= 8; i++) edges.push(leftEdge('idle' + i));
  const pulse = Math.max(...edges) - Math.min(...edges);
  rec('sheet', 'the idle does not pulse - his outline stays his outline',
      pulse <= 2, `left edge swings ${pulse}px: ${edges.join(' ')}`);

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
  for (let i = 1; i <= 8; i++) {
    const k = Soldier.poses['run' + i].legF;
    if ((k.lift || 0) <= 1) { fwd = Math.max(fwd, k.fx); back = Math.min(back, k.fx); }
  }
  const perStep = fwd - back, ticks = Soldier.clips.run.frames.reduce((a, f) => a + f[1], 0);
  const footSpeed = (perStep * 2) / (ticks / 60);
  rec('art', 'his feet very nearly keep up with him', footSpeed >= 80,
      `${perStep}px a step, ${ticks} ticks a cycle = ${footSpeed.toFixed(0)}px/s against RUN ${RUN}`);

  // ---------------------------------------------------------------------
  state = wasState; Sfx.muted = wasMuted; keysOff(); artDt = 1 / 60;
  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  console.log(`${out.length - failures.length}/${out.length} passed`);
  return { passed: out.length - failures.length, of: out.length, failures, lines };
}
