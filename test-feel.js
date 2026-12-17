// Tests for the feel layer: debris, hit-stop, shake, camera lead.
// Run in the browser console on the running game, like the other two:
//   eval(await (await fetch('test-feel.js?x='+Date.now())).text()); runFeelTests()
//
// Three suites now, each with one job. test-game.js is the simulation and
// must stay at 69. test-soldier.js is the drawing layer. This one is phase 2,
// and the reason it is separate is the first check in it: hit-stop must not
// be able to reach the simulation, and a suite that shares a file with the
// simulation's own checks is a suite that cannot prove that.
// WIND RUNS DOWN (excitement round 8) is a switch, on by default. This
// suite's checks measure the level as it was, so it holds the switch off
// while it runs and puts back what it found; a check of the drain sets it
// on itself.
function runFeelTests() {
  const keep = settings.drain, keepBoss = settings.boss; settings.drain = false; settings.boss = false;   // round 11: the carousel off, as the drain
  try { return runFeelTestsAsWas(); } finally { settings.drain = keep; settings.boss = keepBoss; }
}
function runFeelTestsAsWas() {
  const wasMuted = Sfx.muted, wasState = state;
  Sfx.muted = true;
  const out = [];
  const rec = (area, name, pass, detail) => out.push({ area, name, pass, detail });
  const keysOff = () => { keys.left = keys.right = keys.jump = keys.fire = false; };
  const step = n => { for (let i = 0; i < n; i++) update(1 / 60); };
  const near = (a, b, tol) => Math.abs(a - b) <= tol;

  // ------------------------------------------------------------ hit-stop ----
  // The whole reason hit-stop is taken in frame() and not in update(). If this
  // ever fails, all 69 gameplay checks are measuring a different game.
  reset(); keysOff();
  Fx.hold(1);
  const t0 = stats.time;
  step(10);
  rec('hold', 'hit-stop cannot reach the simulation',
      near(stats.time - t0, 10 / 60, 1e-9),
      `10 ticks with a full second of hold asked for advanced the clock ${((stats.time - t0) * 60).toFixed(2)} ticks`);

  // Three frames. Long enough to register, short enough that nobody calls it
  // a stutter - and the number is checked rather than described in a comment.
  Fx.clear();
  let f = 0;
  Fx.hold(0.05);
  while (Fx.held(1 / 60) && f < 20) f++;
  rec('hold', 'a hold of 0.05s is three frames and then lets go', f === 3,
      `${f} frames held, then update ran again`);

  // The world stops and so does he. frame() still set artDt = dt during a
  // hold, and draw() still called playerArt(artDt), so over a real 3-frame
  // hold the soldier drew two distinct poses and over a long one he ran on
  // into idle. Hit-stop that only stops some of the picture is a hitch.
  reset(); keysOff();
  artDt = 1 / 60;
  Fx.clear(); Fx.hold(0.2);
  const poses = new Set();
  for (let i = 0; i < 12; i++) { if (Fx.held(1 / 60)) artDt = 0; else update(1 / 60); draw(); poses.add(art.anim.pose()); }
  artDt = 1 / 60;
  rec('hold', 'the soldier stops with the world, not through it',
      poses.size === 1,
      poses.size === 1 ? `one pose held for the whole freeze (${[...poses][0]})`
                       : `he drew ${poses.size} poses while time was stopped: ${[...poses].join(', ')}`);

  // ------------------------------------------------------------- the cap ----
  Fx.clear();
  for (let i = 0; i < 400; i++) Fx.dust(100, 100, 9, '#ffffff');
  rec('cap', 'the particle count has a ceiling', Fx.count === Fx.MAX,
      `3600 particles asked for, ${Fx.count} kept, cap is ${Fx.MAX}`);

  // ----------------------------------------------------------- the floor ----
  // Debris that falls through the floorboards is debris nobody believes in.
  reset(); keysOff();
  const floorY = GROUND_ROW * TILE;
  Fx.clear();
  // Pieces with a FIXED long life, thrown the way shards are thrown. The
  // first version used Fx.shards, whose lifetimes are random 0.75-1.3s,
  // and then counted how many were both alive and down at one sampled
  // instant: a lottery that came up short 14 times in 25. The landing is
  // the thing under test, so the lifetimes have no business being in it.
  for (let i = 0; i < 30; i++) {
    const a = -Math.PI * (0.32 + 0.36 * (i / 30));
    const sp = 70 + (i % 7) * 14;
    Fx.piece({ x: 300, y: floorY - 40, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
               w: 2, h: 2, col: '#ffffff', life: 3, land: true });
  }
  for (let i = 0; i < 40; i++) Fx.update(1 / 60);
  const landed = Fx.count;
  const through = Fx.list.filter(p => p.y + p.h > floorY + 1);
  rec('floor', 'debris lands on the boards instead of falling through',
      landed > 10 && through.length === 0,
      through.length ? `${through.length} of ${landed} shards ended below row ${floorY}`
                     : `${landed} shards still in play, none below row ${floorY}`);
  // Sampled at 1.08s, this counted however many of 30 shards with random
  // 0.75-1.3s lifetimes happened to be both alive and down: a lottery that
  // came up under the threshold 14 times in 25. Worse, the failure message
  // printed only the half that passed - "0 of 5 still moving" reads as a
  // pass, and a failure that reads like success is worse than none,
  // because the next person decides it is a formatting quirk and stops
  // reading failures.
  for (let i = 0; i < 70; i++) Fx.update(1 / 60);
  const stopped = Fx.list.filter(p => p.vx === 0 && p.vy === 0 && p.g === 0);
  const sunk = Fx.list.filter(p => p.y + p.h > floorY + 1);
  const why = [];
  if (stopped.length < 28) why.push(`only ${stopped.length} of 30 shards came to rest`);
  if (sunk.length) why.push(`${sunk.length} ended below the boards`);
  rec('floor', 'and it comes to rest on whatever it lands on',
      why.length === 0,
      why.join(' and ') ||
      `all ${stopped.length} are at a standstill, on the boards or on the shelf above them`);

  // ----------------------------------------------------------- the pixels ----
  // Phase 1 settled the look: square pixels, nothing resampled. An effects
  // layer drawing at x = 11.4 puts a half-lit pixel next to a character who
  // has none, and it is the one place in the game where that could creep back.
  Fx.clear();
  Fx.piece({ x: 11.4, y: 7.6, w: 2, h: 2, col: '#ffffff', life: 1, g: 0 });
  Fx.piece({ x: 30.37, y: 7.52, w: 3, h: 1, col: '#ffffff', life: 1, g: 0 });
  const probe = document.createElement('canvas');
  probe.width = 64; probe.height = 32;
  const pctx = probe.getContext('2d');
  Fx.draw(pctx);
  const pd = pctx.getImageData(0, 0, 64, 32).data;
  let soft = 0, lit = 0;
  for (let i = 3; i < pd.length; i += 4) {
    if (pd[i] === 0) continue;
    lit++;
    if (pd[i] !== 255) soft++;
  }
  rec('pixels', 'every particle lands on a whole pixel', soft === 0 && lit > 0,
      `${lit} pixels painted, ${soft} of them part-lit`);

  // The shake used to be (Math.random() - 0.5) * 4 - a fractional translate on
  // a canvas scaled up with image-rendering: pixelated, which smears every
  // pixel on the screen for as long as it runs.
  // Sampled ACROSS FRAMES, because the shake is a function of elapsed time
  // now. Sampling it 200 times without advancing the clock measured one
  // instant 200 times, which an oscillation answers with sin(0) every
  // time - a check that could only pass against the white noise it
  // replaced.
  Fx.clear(); Fx.shake(4, 0.3, 1, 0);
  let frac = 0, big = 0; const trace = [];
  for (let i = 0; i < 18; i++) {
    const o = Fx.offset();
    if (o.x % 1 || o.y % 1) frac++;
    big = Math.max(big, Math.abs(o.x), Math.abs(o.y));
    trace.push(o.x);
    Fx.update(1 / 60);
  }
  rec('pixels', 'the screen shake moves by whole pixels', frac === 0 && big > 0,
      `${frac} of 18 frames were fractional, largest offset ${big}px`);

  // It used to be R(rnd(-k,k)) per axis per frame: half of all consecutive
  // frames flipped sign and a sampled kill went -3 +3 -1 -2 -1 +1, which
  // on pixel art at 3x reads as the display malfunctioning. It is a damped
  // oscillation along one axis now, so it is allowed to alternate - but on
  // a FIXED period, and only along the axis it was hit along.
  Fx.clear(); Fx.shake(4, 0.3, 1, 0);
  let offAxis = 0;
  for (let i = 0; i < 18; i++) { if (Fx.offset().y !== 0) offAxis++; Fx.update(1 / 60); }
  rec('pixels', 'and only along the axis it was hit along', offAxis === 0,
      `${offAxis} of 18 frames moved across the blow; trace ${trace.slice(0, 8).join(' ')}`);

  // 3.12 in the first review: a bigger, SHORTER shake arriving over a
  // longer one left t > dur, and the amplitude was amp * (t/dur). 5px
  // asked for, 28px delivered. It could not fire with the amplitudes the
  // game happens to use today, which is exactly why it needs a test.
  Fx.clear();
  Fx.shake(3, 0.30, 1, 0); Fx.update(1 / 60);
  Fx.shake(5, 0.05, 1, 0);
  let over = 0;
  for (let i = 0; i < 24; i++) { over = Math.max(over, Math.abs(Fx.offset().x)); Fx.update(1 / 60); }
  rec('pixels', 'a bigger, shorter shake never overshoots its own amplitude',
      over <= 5, over <= 5 ? `asked for 5px, largest offset was ${over}px`
                           : `asked for 5px and the screen moved ${over}px`);

  // The OTHER branch. shake() returns early when the new amplitude is
  // smaller than the one running, and that path extended t without dur -
  // 2px asked for, 11 delivered - and kept the RUNNING shake's direction,
  // so a landing during a hit shake was drawn sideways and the screen
  // never moved down at all. The axis is the feature; this is the case it
  // exists for.
  Fx.clear();
  Fx.shake(3, 0.10, 1, 0); Fx.update(1 / 60);
  Fx.shake(2, 0.40, 0, 1);
  let small = 0, sideways = 0, downward = 0;
  for (let i = 0; i < 26; i++) {
    const o = Fx.offset();
    small = Math.max(small, Math.abs(o.x), Math.abs(o.y));
    if (o.x !== 0) sideways++;
    if (o.y !== 0) downward++;
    Fx.update(1 / 60);
  }
  const brWhy = [];
  if (small > 3) brWhy.push(`a 2px shake under a 3px one moved the screen ${small}px`);
  if (sideways) brWhy.push(`${sideways} frames kept the old shake's sideways axis`);
  if (!downward) brWhy.push('the screen never moved along the new blow at all');
  rec('pixels', 'a smaller shake still sets the direction it was hit from',
      brWhy.length === 0,
      brWhy.join('; ') || `${downward} frames down the new axis, none across it, peak ${small}px`);

  Fx.clear(); Fx.shake(6, 0.2);
  const early = Fx.shaking;
  for (let i = 0; i < 9; i++) Fx.update(1 / 60);
  const late = Fx.shaking;
  rec('pixels', 'and it settles instead of stopping dead', late > 0 && late < early * 0.6,
      `amplitude ${early.toFixed(2)}px falling to ${late.toFixed(2)}px over 9 frames`);

  // ------------------------------------------------------------ the kill ----
  reset(); keysOff();
  const victim = enemies.find(e => e.kind === 't');
  player.x = victim.x - 70; player.y = victim.y;
  player.vx = player.vy = 0; player.invuln = 9;
  step(20);
  Fx.clear();
  const before = Fx.count;
  keys.fire = true;
  let ticks = 0;
  while (victim.alive && ticks < 300) { update(1 / 60); ticks++; }
  keysOff();
  rec('kill', 'a toy that dies comes apart', !victim.alive && Fx.count > before + 12,
      `${Fx.count} pieces in the air the frame it died`);
  rec('kill', 'and the frame stops for a moment', Fx.holding > 0.03 && Fx.holding <= 0.08,
      `${(Fx.holding * 60).toFixed(1)} frames of hold asked for`);
  rec('kill', 'and the screen is shoved', Fx.shaking > 1,
      `${Fx.shaking.toFixed(1)}px of shake`);

  const body = corpses[corpses.length - 1];
  rec('kill', 'and it leaves a body', !!body && body.kind === 't',
      body ? `a ${body.kind} at ${Math.round(body.x)},${Math.round(body.y)}` : 'no body');

  // It goes over, and it goes somewhere. A toy that dies standing up and
  // fades on its feet is a sprite being switched off; the first version
  // travelled 1.89 pixels in its whole life, which is the same thing with
  // extra steps.
  const from = body ? body.x : 0;
  let air = 0;
  for (let i = 0; i < 70 && body && !body.down; i++) { update(1 / 60); air++; }
  rec('kill', 'the body is thrown, and it lands on its side',
      !!body && body.down && air >= 3 && Math.abs(body.x - from) > 8,
      body ? `${air} frames in the air, ${Math.abs(body.x - from).toFixed(1)}px of travel, down=${body.down}`
           : 'no body');

  // It rested on its STANDING box before, and was drawn rotated, so the
  // soldier floated 5px over the boards and the mouse sank 12 into them.
  const fallH = body ? FALLEN[body.kind].h : 0;
  // It bounces once before it settles, so wait for the rest, not the
  // first contact.
  for (let i = 0; i < 40 && body && !body.down; i++) update(1 / 60);
  const boards = body ? Math.floor((body.y + fallH + 1) / TILE) * TILE : 0;
  rec('kill', 'and it rests on the boards, not above or inside them',
      !!body && body.y + fallH === boards,
      body ? `fallen bottom at ${body.y + fallH}, boards at ${boards}` : 'no body');

  step(130);
  rec('kill', 'and then it is gone', corpses.length === 0,
      `${corpses.length} bodies left after 3.3s`);

  // ------------------------------------------------- the shake delivers ----
  // It asked for 3 and moved the screen 2; it asked for 4 and moved it 3.
  // Every shake in the game was a pixel short, for three rounds, because a
  // sine starts at zero and the peak of its first half-cycle fell between
  // two frames. The fix was never to ask for more. A hit is a displacement
  // that recovers, so the first drawn frame IS the amplitude now.
  // frame() runs update() - which is where Fx.update lives - and THEN
  // draw(), which is where Fx.offset is read. So the drawn sequence is the
  // offset AFTER each update, and a check that reads it before the first one
  // is measuring a frame that is never on screen. Every shake check in this
  // suite did that for two rounds; it flattered the first sample, which is
  // the largest one.
  const drawnShake = (amp, secs, dx, dy, n = 30) => {
    Fx.clear(); Fx.shake(amp, secs, dx, dy);
    const out = [];
    for (let i = 0; i < n; i++) {
      Fx.update(1 / 60);
      const o = Fx.offset();
      out.push(Math.abs(dx) >= Math.abs(dy) ? o.x : o.y);
    }
    Fx.clear();
    return out;
  };
  const shortWhy = [];
  for (const [amp, secs] of [[3, 0.12], [4, 0.22], [2.5, 0.14], [2, 0.09]]) {
    const peak = Math.max(...drawnShake(amp, secs, 1, 0).map(Math.abs));
    if (peak < Math.floor(amp)) shortWhy.push(`asked for ${amp}px and the screen moved ${peak}`);
  }
  Fx.clear();
  rec('pixels', 'a shake moves the screen as far as it was asked to',
      shortWhy.length === 0,
      shortWhy.join('; ') || '3, 4, 2.5 and 2px all delivered in whole pixels, on the frames that are drawn');

  // An amplitude is not a movement, and a peak cannot tell a shove from a
  // pan. Round 4's shake delivered every pixel it was asked for and was
  // still invisible: one axis, one sign, monotonic decay, so standing still
  // it dealt three pixels out one at a time over 150ms and running it
  // modulated a 5-6px scroll by one, the way the camera was already going.
  // There was no frame in a running kill on which the screen did anything
  // it was not going to do anyway. This is the check that would have caught
  // it, and the suite had nothing like it for four rounds.
  // Including the SMALLEST shake the game can produce - the floor of the
  // landing ramp. It was excluded, and it was the one case that failed as
  // drawn: at 1.5 the drawn frames were 0, -1, -1, 0, which has no
  // displacement on the frame of the landing and never changes direction.
  // A check that omits its own worst case is not a check.
  const moveWhy = [];
  for (const [amp, secs, dx, dy] of [[3, 0.12, 1, 0.35], [4, 0.20, 0, 1],
                                     [2.5, 0.09, 0, 1], [2, 0.09, 0, 1]]) {
    const seen = drawnShake(amp, secs, dx, dy, 24);
    const signs = seen.filter(v => v !== 0).map(Math.sign);
    const flips = signs.filter((v, i) => i && v !== signs[i - 1]).length;
    const steps = seen.slice(1).map((v, i) => Math.abs(v - seen[i]));
    const big = Math.max(...steps);
    if (!flips) moveWhy.push(`${amp}px never changed direction - that is a pan, not a shake`);
    if (big < 2) moveWhy.push(`${amp}px moved the screen at most ${big}px between frames`);
    if (!seen[0]) moveWhy.push(`${amp}px does not move the screen on the frame of the blow`);
  }
  rec('pixels', 'and it changes direction instead of drifting back',
      moveWhy.length === 0,
      moveWhy.join('; ') || 'every shake down to the smallest landing reverses and steps 2px or more');

  // A landing arriving under a kill must not re-strike the kill. Round 2
  // had a small shake throw away its own axis for a big one's; round 3
  // inverted it, and a 1.2px landing restarted a 3px kill at full strength
  // on the landing's axis. Landing just after a kill is an ordinary thing
  // to do in this game.
  Fx.clear(); Fx.shake(3, 0.18, 1, 0.35);
  for (let i = 0; i < 4; i++) Fx.update(1 / 60);
  const ring = Fx.shaking;
  Fx.shake(1.2, 0.09, 0, 1);
  const ring2 = Fx.shaking;
  Fx.clear();
  rec('pixels', 'a landing during a kill shake does not re-strike it',
      ring2 <= ring + 1e-9,
      `the ring was ${ring.toFixed(2)}px and a 1.2px landing left it at ${ring2.toFixed(2)}px`);

  // ------------------------------------------------- the body is visible ----
  // Round 1 hid the debris behind the body. Round 3 hid the body behind the
  // debris - two thirds of it - on exactly the three frames the freeze
  // exists to show. Measured as the fraction of the body's OWN pixels still
  // painted in the real frame.
  reset(); keysOff();
  const vSeen = enemies.find(e => e.kind === 't');
  player.x = vSeen.x - 70; player.y = vSeen.y; player.vx = player.vy = 0; player.invuln = 9;
  step(20); keys.fire = true;
  for (let i = 0; i < 300 && vSeen.alive; i++) update(1 / 60);
  keysOff();
  const body6 = corpses[0];
  const gameEl = document.getElementById('game');
  let worstCover = 0;
  if (body6) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    ctx.fillStyle = '#1b1b1b'; ctx.fillRect(0, 0, 40, 30);
    // flash and tilt BOTH have to match the body being measured, or the
    // template is a different drawing from the one on screen and every
    // pixel counts as covered. With flash: 0 against a flashing body this
    // reported 25% where the truth was 1%.
    drawCorpse({ kind: body6.kind, x: 4, y: 6, dir: body6.dir, life: 1,
                 flash: body6.flash, tilt: body6.tilt });
    const solo = ctx.getImageData(0, 0, 40, 30).data;
    const own = [];
    for (let i = 0; i < solo.length; i += 4) {
      const hex = [solo[i], solo[i + 1], solo[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');
      if (hex === '1b1b1b') continue;
      own.push({ dx: ((i / 4) % 40) - 4, dy: (((i / 4) / 40) | 0) - 6, hex });
    }
    for (let f = 0; f < 3; f++) {
      if (!Fx.held(1 / 60)) update(1 / 60);
      const wasDt6 = artDt; artDt = 0; draw(); artDt = wasDt6;
      const px = ctx.getImageData(0, 0, gameEl.width, gameEl.height).data;
      const k6 = Fx.offset();
      const ox = Math.round(body6.x) - Math.round(cam.x) + k6.x;
      const oy = Math.round(body6.y) + k6.y;
      let seen = 0, total = 0;
      for (const o of own) {
        const sx = ox + o.dx, sy = oy + o.dy;
        if (sx < 0 || sy < 0 || sx >= gameEl.width || sy >= gameEl.height) continue;
        total++;
        const i = (sy * gameEl.width + sx) * 4;
        const hex = [px[i], px[i + 1], px[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');
        if (hex === o.hex) seen++;
      }
      if (total) worstCover = Math.max(worstCover, 1 - seen / total);
    }
  }
  rec('hold', 'and the body can be seen through its own burst',
      !!body6 && worstCover <= 0.35,
      body6 ? `${Math.round(worstCover * 100)}% of the body covered on the frozen frames (it was 65-69%)`
            : 'no body');

  // ------------------------------------------------------- going over ----
  // The commit for round 4 said the tipping drawing was "held for exactly
  // the three frames of the hold". It was not: c.tilt was decremented in
  // the corpse loop inside update(), and hit-stop's whole mechanism is that
  // update() is not called - so the pose got the hold AND THEN its own
  // three frames, six drawn frames, the last three of them rising. Nothing
  // in the suite measured the duration, which is how a commit message came
  // to describe the opposite of what the code did.
  reset(); keysOff();
  const v7 = enemies.find(e => e.kind === 't');
  player.x = v7.x - 70; player.y = v7.y; player.vx = player.vy = 0; player.invuln = 9;
  step(20); keys.fire = true;
  for (let i = 0; i < 300 && v7.alive; i++) update(1 / 60);
  keysOff();
  const b7 = corpses[0];
  const bornY = b7 ? b7.y : 0, bornX = b7 ? b7.x : 0;
  const atDeath = b7 ? b7.vy : 1;
  // Run at two different frame times. "Three frames" was only ever true at
  // 60fps; what has to hold is that the toy is drawn going over on every
  // frozen frame and is flat on the frame the world starts again. The last
  // version of this check asserted two counts were equal, which they were -
  // while being offset by one, so the toy snapped flat on the final frozen
  // frame and the drawing changed inside a freeze.
  let rose = 0, skid = 0;
  const tipWhy = [];
  let tipSaid = '';
  for (const fdt of [1 / 60, 1 / 30]) {
    if (!b7) break;
    corpses.length = 0; Fx.clear();
    kill(enemies.find(e => e.kind === 't') || { kind: 't', x: 100, y: 100, w: 16, h: 24, dir: -1 }, 60);
    const body = corpses[corpses.length - 1];
    const spawnY = body ? body.y : 0, spawnX = body ? body.x : 0;
    let frozen = 0, tipped = 0, bad = 0, flatWhileFrozen = 0;
    let resumedPose = null;
    for (let i = 0; i < 20 && body; i++) {
      // The real halves of frame(), not a copy of them. A copy is how this
      // check came to fail on a one-frame offset of its own making.
      const held = tick(fdt);
      const drawnTipping = body.tilt > 0;          // what draw() is about to use
      if (held) {
        frozen++;
        if (drawnTipping) tipped++; else flatWhileFrozen++;
      } else if (frozen && resumedPose === null) {
        resumedPose = drawnTipping ? 'still going over' : 'flat';
      }
      afterDraw(fdt, held);
      if (body.vy < 0) bad++;
      rose = Math.max(rose, spawnY - body.y);
    }
    skid = Math.max(skid, body ? Math.abs(body.x - spawnX) : 0);
    const fps = Math.round(1 / fdt);
    if (flatWhileFrozen) tipWhy.push(`at ${fps}fps the toy is flat on ${flatWhileFrozen} of ${frozen} frozen frames - the drawing changes inside the freeze`);
    if (resumedPose !== 'flat') tipWhy.push(`at ${fps}fps it is "${resumedPose}" on the frame the world starts again`);
    if (bad) tipWhy.push(`at ${fps}fps it is moving upward on ${bad} frames`);
    tipSaid += `${fps}fps: ${tipped}/${frozen} frozen frames going over; `;
  }
  corpses.length = 0; Fx.clear();
  if (!b7) tipWhy.push('no body');
  else {
    if (atDeath < 0) tipWhy.push(`it is thrown upward at ${(-atDeath).toFixed(0)}px/s`);
    if (rose > 0) tipWhy.push(`it climbs ${rose.toFixed(1)}px above where it died`);
    if (skid < 4) tipWhy.push(`it travels ${skid.toFixed(1)}px, so it stops where it stood`);
  }
  rec('kill', 'the toy is drawn going over for the whole freeze, and is flat when it ends',
      tipWhy.length === 0,
      tipWhy.join('; ') ||
      `${tipSaid}no lift, and it skids ${skid.toFixed(1)}px`);

  // ----------------------------------------------------------- no blend ----
  // THE BLOCKER FROM THE FIRST REVIEW. canvas anti-aliases fillRect under a
  // rotated transform whatever imageSmoothingEnabled says, so quantising the
  // angle to eighths of a turn did not keep the corpse on the pixel grid:
  // 11 colours upright, 241 at 22.5 degrees, 231 of them appearing once or
  // twice. The rotation is gone and these are flat drawings now, and this is
  // what holds them to it.
  //
  // It used to measure by difference: the frame with the body against the
  // same frame without it, so the wallpaper gradient behind it did not count.
  // That cost two rounds. getImageData moves the canvas between the GPU and
  // the CPU rasteriser, the two disagree by one unit per channel on a
  // gradient fill, and Chrome moves it back and forth on its own schedule -
  // so the two frames being compared came off two different renderers and the
  // whole 640x360 frame differed: ~390 colours, ~70 of them rare, which reads
  // exactly like the blending this check exists to catch. No number of
  // warm-up reads settles it; the flip came back on the eighth round.
  //
  // So it does not compare two frames. It paints a flat ground, draws the
  // body on it, and reads it once. One frame cannot disagree with itself,
  // there is no gradient in it to dither, and it covers all three toys in
  // both facings instead of whichever body happened to be lying there -
  // the mirror being the thing that anti-aliased in the first place.
  const FLAT_BG = '#1b1b1b';
  const blendWhy = [];
  const blendSaid = [];
  for (const kind of ['t', 'r', 's']) {
    for (const dir of [-1, 1]) for (const tilt of [0, 1]) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.fillStyle = FLAT_BG;
      ctx.fillRect(0, 0, 40, 30);
      drawCorpse({ kind, x: 4, y: 6, dir, life: 1, flash: 0, tilt });
      const d = ctx.getImageData(0, 0, 40, 30).data;
      const cols = new Map();
      for (let i = 0; i < d.length; i += 4) {
        const hex = [d[i], d[i + 1], d[i + 2]]
          .map(v => v.toString(16).padStart(2, '0')).join('');
        cols.set(hex, (cols.get(hex) || 0) + 1);
      }
      cols.delete(FLAT_BG.slice(1));           // the ground is not the toy
      const rare = [...cols.values()].filter(n => n <= 2).length;
      const who = `${kind}${tilt ? ' tipping' : ''} facing ${dir > 0 ? 'right' : 'left'}`;
      blendSaid.push(`${kind}${tilt ? '~' : ''}${dir > 0 ? '>' : '<'} ${cols.size}/${rare}`);
      if (!cols.size) blendWhy.push(`${who} painted nothing, so this measured nothing`);
      else if (cols.size > 24) blendWhy.push(`${who}: ${cols.size} distinct colours, over the limit of 24`);
      if (rare > 4) blendWhy.push(`${who}: ${rare} colours appear once or twice, over the limit of 4 - that is blending`);
    }
  }
  draw();                                      // put the frame back
  rec('no blend', 'every fallen and tipping toy is drawn in flat colours, both ways round',
      blendWhy.length === 0,
      blendWhy.join('; ') ||
      `colours/rare per toy and facing: ${blendSaid.join(', ')} (limits 24 and 4)`);

  // One cog. Not none, and not a bag of them.
  reset(); keysOff();
  const v2 = enemies.find(e => e.kind === 't');
  player.x = v2.x - 70; player.y = v2.y; player.vx = player.vy = 0; player.invuln = 9;
  step(20); Fx.clear(); keys.fire = true;
  for (let i = 0; i < 300 && v2.alive; i++) update(1 / 60);
  keysOff();
  const cogs = Fx.list.filter(p => p.shape === 'cog').length;
  rec('kill', 'a toy sheds exactly one cog', cogs === 1,
      `${cogs} cogs - a toy that sheds twelve is a bag of cogs`);

  // ------------------------------------------------------------ the fade ----
  Fx.clear();
  Fx.shards(300, 200, 24, ['#ffffff'], 1);
  const lives = Fx.list.map(p => p.max);
  const fades = Fx.list.map(p => p.fade);
  rec('fade', 'the tin fades out instead of blinking out',
      fades.every(f => f > 0 && f < 1),
      `fade fractions ${[...new Set(fades)].join(', ')} over lives of ` +
      `${Math.min(...lives).toFixed(2)}-${Math.max(...lives).toFixed(2)}s`);

  // ------------------------------------------------------------ the hold ----
  // The three frozen frames are the most valuable in the phase and they
  // were being spent on 24 particles stacked in a space smaller than one
  // tile, behind a white rectangle. The burst is run forward before the
  // freeze starts, so the freeze shows it already out.
  reset(); keysOff();
  const v5 = enemies.find(e => e.kind === 't');
  player.x = v5.x - 70; player.y = v5.y; player.vx = player.vy = 0; player.invuln = 9;
  step(20); Fx.clear(); keys.fire = true;
  for (let i = 0; i < 300 && v5.alive; i++) update(1 / 60);
  keysOff();
  const pieces = Fx.list.filter(p => p.shape !== 'flash');
  const spanX = Math.max(...pieces.map(p => p.x)) - Math.min(...pieces.map(p => p.x));
  const spanY = Math.max(...pieces.map(p => p.y)) - Math.min(...pieces.map(p => p.y));
  // 12, not 16. Measured over 200 kills the spread runs 17-41px wide and
  // 17-30 tall, so 16 sat ONE PIXEL under its own minimum - the same
  // mistake twice in two rounds. 12 keeps five pixels of margin and is
  // still half as much again as the 8x9 huddle the preroll was added to
  // fix, which is what the check is actually for.
  const need = 12;
  const holdWhy = [];
  if (spanX <= need) holdWhy.push(`only ${Math.round(spanX)}px wide, needs more than ${need}`);
  if (spanY <= need) holdWhy.push(`only ${Math.round(spanY)}px tall, needs more than ${need}`);
  rec('hold', 'the burst is already out when the freeze starts',
      holdWhy.length === 0,
      holdWhy.join(' and ') ||
      `debris spread ${Math.round(spanX)}x${Math.round(spanY)}px on the frame it died, ` +
      `clear of a ${v5.w}x${v5.h} toy (it used to be 8x9)`);

  // ---------------------------------------------------------- the muzzle ----
  // phase 1's Sheet.mark exists for this. A flash at the middle of him is a
  // flash at his chest, which is not where the rifle is in any pose.
  reset(); keysOff();
  enemies.forEach(e => e.alive = false);
  player.x = 300; player.y = GROUND_ROW * TILE - player.h;
  player.vx = player.vy = 0; player.cool = 0;
  // Measured against the rifle AS DRAWN - the pose playerArt chose in
  // draw(), with the recoil's two-pixel shove on it - and not against the
  // mark of whatever pose happened to be current during update(). Computing
  // it the second way is why 34 green checks sat on top of a two-pixel
  // error on every shot in the game, and six and a half on the first shot
  // of a standing burst. A check that does not look at the drawn frame
  // cannot see a drawing fault.
  const drawnMuzzle = () => {
    const m = Soldier.sheet.mark(art.anim.pose(), 'muzzle', player.facing);
    if (!m) return null;
    const shove = art.kick > 0 ? -player.facing * 2 : 0;
    return { x: player.x + m.x + shove, y: player.y + m.y };
  };
  step(8); Fx.clear();
  keys.fire = true; update(1 / 60); keysOff();
  draw();                                  // this is where the flash is placed
  const fl = Fx.list.filter(p => p.shape === 'flash')[0];
  const mk = drawnMuzzle();
  rec('muzzle', 'the flash sits on the muzzle, not on his chest',
      !!fl && !!mk && near(fl.x, mk.x, 1) && near(fl.y, mk.y, 1),
      fl && mk ? `flash at ${Math.round(fl.x)},${Math.round(fl.y)}, the drawn muzzle at ${Math.round(mk.x)},${Math.round(mk.y)}`
               : 'no flash was spawned');

  // The first shot of a standing burst, which is the first thing a player
  // does when they stop to shoot something: shoot() saw the idle pose and
  // playerArt then picked the raise bridge, a different drawing with a
  // different muzzle, and the flash hung in the air up and to the right of
  // a rifle that was still halfway up.
  reset(); keysOff();
  enemies.forEach(e => e.alive = false);
  player.x = 300; player.y = GROUND_ROW * TILE - player.h;
  player.vx = player.vy = 0; player.invuln = 9;
  for (let i = 0; i < 40; i++) { update(1 / 60); draw(); }     // settle into idle
  const burst = [];
  for (let shot = 0; shot < 3; shot++) {
    player.cool = 0; Fx.clear();
    keys.fire = true; update(1 / 60); keysOff();
    draw();
    const f3 = Fx.list.filter(p => p.shape === 'flash')[0];
    const m4 = drawnMuzzle();
    if (f3 && m4) burst.push({ pose: art.anim.pose(), d: Math.hypot(f3.x - m4.x, f3.y - m4.y) });
    for (let i = 0; i < 9; i++) { update(1 / 60); draw(); }
  }
  const burstWorst = burst.length === 3 ? Math.max(...burst.map(b => b.d)) : 99;
  rec('muzzle', 'including the first shot of a burst, where the rifle is still coming up',
      burst.length === 3 && burstWorst <= 1.5,
      burst.length === 3
        ? `worst ${burstWorst.toFixed(2)}px over three shots (${burst.map(b => b.pose).join(', ')}); the first was 6.57`
        : 'the burst did not fire three shots');

  // And at a run, which is the only way this check is worth anything.
  // shoot() is called before moveBody, so the flash was placed at the
  // pre-move x while draw() put the rifle at the post-move one: a whole
  // frame of running, 3.17px at RUN = 190, on every shot the player fires
  // while moving - which is most of them. The standing check could not see
  // it and had not seen it for three rounds.
  const runGap = [];
  for (const way of [1, -1]) {
    reset(); keysOff();
    enemies.forEach(e => e.alive = false);
    player.y = GROUND_ROW * TILE - player.h; player.vy = 0; player.invuln = 9;
    keys[way > 0 ? 'right' : 'left'] = true;
    step(30);                                   // up to full speed
    player.cool = 0; Fx.clear();
    keys.fire = true; update(1 / 60); keysOff();
    draw();
    const f2 = Fx.list.filter(p => p.shape === 'flash')[0];
    const m2 = drawnMuzzle();
    if (f2 && m2) runGap.push(f2.x - m2.x);
  }
  const worst = runGap.length ? Math.max(...runGap.map(Math.abs)) : 99;
  rec('muzzle', 'and it still sits on the muzzle at a full run',
      runGap.length === 2 && worst <= 1,
      runGap.length === 2
        ? `${worst.toFixed(2)}px behind the gun at a run (it was 3.17, one frame at RUN)`
        : 'no flash was spawned while running');

  // ----------------------------------------------------------- the spark ----
  // b.x is the bullet's LEFT EDGE and it steps 7.6px a frame, so the spark
  // was spawned at whatever sub-position the overlap test happened to
  // catch - measured at 3.4px short of the tin, in the air.
  reset(); keysOff();
  const v6 = enemies.find(e => e.kind === 't');
  enemies.forEach(e => { if (e !== v6) e.alive = false; });
  player.x = v6.x - 70; player.y = v6.y; player.vx = player.vy = 0; player.invuln = 9;
  step(30); Fx.clear(); keys.fire = true;
  const realSpark = Fx.spark;
  const at = [];
  Fx.spark = (x, y, nx, ny, col, n) => { at.push({ x, y, box: { x: v6.x, y: v6.y, w: v6.w, h: v6.h } }); return realSpark(x, y, nx, ny, col, n); };
  for (let i = 0; i < 300 && v6.alive && !at.length; i++) update(1 / 60);
  Fx.spark = realSpark;
  keysOff();
  const off = at.filter(p => p.x < p.box.x || p.x > p.box.x + p.box.w ||
                             p.y < p.box.y || p.y > p.box.y + p.box.h);
  const miss = off.length ? Math.min(...off.map(p => Math.abs(p.x - p.box.x))) : 0;
  rec('spark', 'the spark is struck on the tin, not in the air in front of it',
      at.length > 0 && off.length === 0,
      at.length ? `${at.length} hits, ${off.length} struck outside the toy` +
                  (off.length ? `, nearest miss ${miss.toFixed(1)}px short` : '')
                : 'nothing was hit');

  // -------------------------------------------------------- the toys' gun ----
  // A toy firing at you was the one event in the game with no visual tell:
  // a red dot appeared in mid-air with nothing to say where it came from.
  // Anchored to the BARREL, not the middle of the box - and fired the way
  // the toy is actually facing, which the old check did not do either: it
  // always fired to the right, so it could not have seen a flash coming out
  // of a toy's back. Anchored to cx,cy the soldier's flash came out of his
  // hip, and the jack's came out of the box twelve pixels under the head
  // that is shooting at you. The old assertion was "within 14px of the
  // centre", which would have failed the day anybody put it right.
  const gunWhy = [];
  const gunSaid = [];
  for (const kind of ['t', 's']) {
    for (const way of [-1, 1]) {
      reset(); keysOff();
      const sh2 = enemies.find(e => e.kind === kind);
      enemies.forEach(e => { if (e !== sh2) e.alive = false; });
      sh2.dir = way;
      if (kind === 's') { sh2.state = 'up'; sh2.t = 0.5; }
      Fx.clear();
      const n0 = ebullets.length;
      fireAt(sh2, way * 40, 0, 165);
      const m3 = muzzleOf(sh2);
      const tell2 = Fx.list.filter(p => p.shape === 'flash' || p.shape === 'glow');
      const onGun = tell2.filter(p => Math.hypot(p.x - m3.x, p.y - m3.y) <= 5);
      const b2 = ebullets[ebullets.length - 1];
      const who2 = `${kind} facing ${way > 0 ? 'right' : 'left'}`;
      if (ebullets.length <= n0) gunWhy.push(`${who2} fired nothing`);
      else if (tell2.length < 2) gunWhy.push(`${who2}: the shot appeared with nothing to mark it`);
      else if (onGun.length !== tell2.length) {
        const d2 = Math.max(...tell2.map(p => Math.hypot(p.x - m3.x, p.y - m3.y)));
        gunWhy.push(`${who2}: flash ${d2.toFixed(1)}px off the barrel`);
      }
      // 3.14: the thing that hurts you is where the thing you can see is.
      if (b2 && !(near(b2.x + b2.w / 2, m3.x, 0.01) && near(b2.y + b2.h / 2, m3.y, 0.01))) {
        gunWhy.push(`${who2}: the bullet's hitbox centre is ` +
                    `${(b2.x + b2.w / 2 - m3.x).toFixed(1)},${(b2.y + b2.h / 2 - m3.y).toFixed(1)} off where it is drawn`);
      }
      gunSaid.push(`${kind}${way > 0 ? '>' : '<'}`);
      ebullets.length = 0;
    }
  }
  rec('muzzle', 'a toy that fires at you shows where the shot came from - at its barrel',
      gunWhy.length === 0,
      gunWhy.join('; ') || `flash on the barrel and the hitbox under it for ${gunSaid.join(', ')}`);

  // ---------------------------------------------------------- the camera ----
  // Lead where you RUN, not where you face. Standing still and turning would
  // otherwise swing 120px of level past you for nothing - and since toys wake
  // when they come on screen, the camera would be the thing waking them.
  reset(); keysOff();
  player.facing = 1;
  step(120);
  const standing = cam.look;
  // 90 frames, not 120, and 100 below rather than 150: since stage C the
  // first block stack is at col 22, and running into it from the start for
  // two seconds stopped him against it, where the lead rightly lets go.
  keys.right = true; step(90); keysOff();
  const running = cam.look;
  keys.left = true; step(150); keysOff();
  const back = cam.look;
  rec('camera', 'the camera leads where you run, not where you face',
      Math.abs(standing) < 2 && running > LOOK - 6 && back < -LOOK + 6,
      `standing ${standing.toFixed(1)}px, running right ${running.toFixed(1)}px, running left ${back.toFixed(1)}px`);

  reset(); keysOff();
  let outside = 0;
  keys.right = true;
  for (let i = 0; i < 1200; i++) { update(1 / 60); if (cam.x < 0 || cam.x > WORLD_W - W) outside++; }
  keysOff();
  rec('camera', 'and it never shows past the ends of the room', outside === 0,
      `${outside} frames of wall outside the level over 20s of running`);

  // Slow out, fast back. At a settled lead a turn used to leave the camera
  // pointing the way you came from for 17 frames - showing 114px less of
  // where you were now running than no lead at all would have, which is
  // the exact failure look-ahead exists to prevent.
  reset(); keysOff();
  keys.right = true; step(100); keys.right = false;
  const settled = cam.look;
  keys.left = true;
  let wrongWay = 0;
  for (let i = 0; i < 60; i++) { update(1 / 60); if (cam.look > 0) wrongWay++; }
  keysOff();
  rec('camera', 'and it stops leading the way you came from within a few frames',
      settled > 50 && wrongWay <= 8,
      `${wrongWay} frames still leading right after turning left from a ${settled.toFixed(0)}px lead`);

  // ----------------------------------------------------------- the reset ----
  // Phase 1 lost a whole suite to art state surviving a reset. Same trap.
  reset(); keysOff();
  const v3 = enemies.find(e => e.kind === 't');
  player.x = v3.x - 70; player.y = v3.y; player.vx = player.vy = 0; player.invuln = 9;
  step(20); keys.fire = true;
  for (let i = 0; i < 300 && v3.alive; i++) update(1 / 60);
  keysOff();
  reset();
  rec('reset', 'a reset leaves no debris, no body, no hold and no shake',
      Fx.count === 0 && corpses.length === 0 && Fx.holding === 0 && Fx.shaking === 0 && cam.look === 0,
      `${Fx.count} pieces, ${corpses.length} bodies, ${Fx.holding}s hold, ${Fx.shaking.toFixed(2)}px shake, ${cam.look}px lead`);

  // ------------------------------------- the cheap feedback (ex round 2) --
  // THE HIT FLASH: a hit that does not kill puts a white flash on the toy
  // where the bullet struck; the kill does not (it has its own). Shot for
  // real at the first soldier (2 hp): one flash, at the first hit, on him.
  {
    reset(); keysOff();
    const v = enemies.find(e => e.kind === 't');
    player.x = v.x - 70; player.y = v.y + v.h - player.h; player.vx = player.vy = 0; player.invuln = 99;
    step(20); Fx.clear(); keys.fire = true;
    let flashes = 0, onHim = 0, atKill = 0, hp = v.hp;
    for (let i = 0; i < 300 && v.alive; i++) {
      update(1 / 60);
      const fresh = Fx.list.filter(p => p.shape === 'flash' && p.col === '#ffffff');
      const hitNow = v.hp < hp; hp = v.hp;
      if (hitNow && fresh.length) {
        flashes++;
        if (fresh.some(p => p.x >= v.x - 6 && p.x <= v.x + v.w + 6 && p.y >= v.y - 6 && p.y <= v.y + v.h + 6)) onHim++;
        if (!v.alive) atKill++;
      }
    }
    keysOff(); reset();
    rec('hit flash', 'a hit that does not kill flashes white where it struck the toy; the kill does not',
        flashes === 1 && onHim === 1 && atKill === 0,
        `${flashes} white flash(es) on a hit frame, ${onHim} on the soldier, ${atKill} on the killing frame`);
  }
  // THE PICKUP SPARKLE: a key taken throws brass glints from where it lay,
  // 1-2 px each; a key not taken throws none.
  {
    const BRASS = ['#ffd36e', '#f2e2a8', '#c8a85c'];
    const at = take => {
      reset(); keysOff(); enemies.forEach(e => { e.alive = false; }); grace = 99; Fx.clear();
      const k = pickups[0];
      player.x = take ? k.x + k.w / 2 - player.w / 2 : k.x - 200; player.y = k.y + k.h - player.h; player.vx = player.vy = 0;
      update(1 / 60);
      const g = Fx.list.filter(p => BRASS.includes(p.col) && p.w <= 2 && p.h <= 2 && Math.hypot(p.x - (k.x + k.w / 2), p.y - (k.y + k.h / 2)) < 12);
      return { taken: k.taken, n: g.length };
    };
    const yes = at(true), no = at(false);
    reset();
    rec('sparkle', 'a key taken throws a brass sparkle from where it lay; a key not taken, none',
        yes.taken && yes.n >= 6 && !no.taken && no.n === 0,
        `taken: ${yes.taken}, ${yes.n} glints; walked past: taken ${no.taken}, ${no.n} glints`);
  }

  // ---------------------------------------------------------------------
  state = wasState; Sfx.muted = wasMuted; keysOff(); artDt = 1 / 60;
  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  console.log(`${out.length - failures.length}/${out.length} passed`);
  return { passed: out.length - failures.length, of: out.length, failures, lines };
}
