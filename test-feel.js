// Tests for the feel layer: debris, hit-stop, shake, camera lead.
// Run in the browser console on the running game, like the other two:
//   eval(await (await fetch('test-feel.js?x='+Date.now())).text()); runFeelTests()
//
// Three suites now, each with one job. test-game.js is the simulation and
// must stay at 69. test-soldier.js is the drawing layer. This one is phase 2,
// and the reason it is separate is the first check in it: hit-stop must not
// be able to reach the simulation, and a suite that shares a file with the
// simulation's own checks is a suite that cannot prove that.
function runFeelTests() {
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
  // 40 frames, not 150: a shard lives 0.75-1.3s, so waiting two and a half
  // seconds and finding nothing below the floor finds nothing at all. The
  // count is part of the check for that reason.
  Fx.shards(300, floorY - 40, 30, ['#ffffff'], 1);
  for (let i = 0; i < 40; i++) Fx.update(1 / 60);
  const landed = Fx.count;
  const through = Fx.list.filter(p => p.y + p.h > floorY + 1);
  rec('floor', 'debris lands on the boards instead of falling through',
      landed > 10 && through.length === 0,
      through.length ? `${through.length} of ${landed} shards ended below row ${floorY}`
                     : `${landed} shards still in play, none below row ${floorY}`);
  for (let i = 0; i < 25; i++) Fx.update(1 / 60);
  const resting = Fx.list.filter(p => p.y + p.h >= floorY - 1);
  const moving = resting.filter(p => p.vy !== 0 || p.vx !== 0);
  rec('floor', 'and it comes to rest rather than sliding for ever',
      resting.length > 5 && moving.length === 0,
      `${moving.length} of ${resting.length} shards on the boards are still moving`);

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
  Fx.clear(); Fx.shake(4, 0.3);
  let frac = 0, big = 0;
  for (let i = 0; i < 200; i++) {
    const o = Fx.offset();
    if (o.x % 1 || o.y % 1) frac++;
    big = Math.max(big, Math.abs(o.x), Math.abs(o.y));
  }
  rec('pixels', 'the screen shake moves by whole pixels', frac === 0 && big > 0,
      `${frac} of 200 samples were fractional, largest offset ${big}px`);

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

  // It goes over. A toy that dies standing up and fades on its feet is a
  // sprite being switched off.
  let worst = 0;
  for (let i = 0; i < 70; i++) { update(1 / 60); if (body) worst = Math.max(worst, Math.abs(body.ang)); }
  rec('kill', 'the body goes over rather than fading on its feet',
      worst > Math.PI / 2 - 0.2,
      `toppled to ${(worst * 180 / Math.PI).toFixed(0)} degrees`);

  step(130);
  rec('kill', 'and then it is gone', corpses.length === 0,
      `${corpses.length} bodies left after 3.3s`);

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

  // ---------------------------------------------------------- the muzzle ----
  // phase 1's Sheet.mark exists for this. A flash at the middle of him is a
  // flash at his chest, which is not where the rifle is in any pose.
  reset(); keysOff();
  enemies.forEach(e => e.alive = false);
  player.x = 300; player.y = GROUND_ROW * TILE - player.h;
  player.vx = player.vy = 0; player.cool = 0;
  step(8); Fx.clear();
  keys.fire = true; update(1 / 60); keysOff();
  const fl = Fx.list.filter(p => p.shape === 'flash')[0];
  const mk = Soldier.sheet.mark(art.anim.pose(), 'muzzle', player.facing);
  rec('muzzle', 'the flash sits on the muzzle, not on his chest',
      !!fl && !!mk && near(fl.x, player.x + mk.x, 2) && near(fl.y, player.y + mk.y, 2),
      fl ? `flash at ${Math.round(fl.x)},${Math.round(fl.y)}, muzzle at ${Math.round(player.x + mk.x)},${Math.round(player.y + mk.y)}`
         : 'no flash was spawned');

  // ---------------------------------------------------------- the camera ----
  // Lead where you RUN, not where you face. Standing still and turning would
  // otherwise swing 120px of level past you for nothing - and since toys wake
  // when they come on screen, the camera would be the thing waking them.
  reset(); keysOff();
  player.facing = 1;
  step(120);
  const standing = cam.look;
  keys.right = true; step(120); keysOff();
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

  // ---------------------------------------------------------------------
  state = wasState; Sfx.muted = wasMuted; keysOff(); artDt = 1 / 60;
  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  console.log(`${out.length - failures.length}/${out.length} passed`);
  return { passed: out.length - failures.length, of: out.length, failures, lines };
}
