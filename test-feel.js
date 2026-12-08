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

  // ----------------------------------------------------------- no blend ----
  // THE BLOCKER FROM THE FIRST REVIEW. canvas anti-aliases fillRect under a
  // rotated transform whatever imageSmoothingEnabled says, so quantising
  // the angle to eighths of a turn did not keep the corpse on the pixel
  // grid: 11 colours upright, 241 at 22.5 degrees, 231 of them appearing
  // once or twice. Measured by difference against the same frame with the
  // body taken out, so the wallpaper gradient behind it does not count.
  reset(); keysOff();
  const v4 = enemies.find(e => e.kind === 't');
  player.x = v4.x - 70; player.y = v4.y; player.vx = player.vy = 0; player.invuln = 9;
  step(20); keys.fire = true;
  for (let i = 0; i < 300 && v4.alive; i++) update(1 / 60);
  keysOff();
  for (let i = 0; i < 60 && corpses.length && !corpses[0].down; i++) update(1 / 60);
  // No waiting: the two draws differ only by the corpse, so the debris
  // cancels out, and waiting only runs the body into its own fade - which
  // is alpha blending against the wallpaper and reports 377 colours.
  const fading = !corpses.length || corpses[0].life < 0.5;
  const game = document.getElementById('game');
  const wasDt = artDt; artDt = 0;            // pin the player between the two draws
  // A warm-up draw and read before the pair that counts. getImageData forces
  // the canvas off the GPU, and the two backends disagree by one unit per
  // channel on a gradient fill - so the first draw after a readback renders
  // the room a hair differently from every draw after it. Without this, the
  // pair being compared came off two different rasterisers and the whole
  // 640x360 frame differed: 389 colours, 69 of them rare, which reads exactly
  // like the blending this check exists to catch. It cost an evening. The
  // precondition below is here so it can never be read that way again.
  draw(); ctx.getImageData(0, 0, 1, 1);
  draw();
  const withBody = ctx.getImageData(0, 0, game.width, game.height).data;
  // Same state, drawn again: this must come back identical, or the two
  // captures are not comparable and nothing below means anything.
  draw();
  const again = ctx.getImageData(0, 0, game.width, game.height).data;
  const keep = corpses.slice();
  corpses.length = 0;
  draw();
  const without = ctx.getImageData(0, 0, game.width, game.height).data;
  corpses.push(...keep);
  artDt = wasDt;
  let unstable = 0;
  for (let i = 0; i < withBody.length; i += 4) {
    if (withBody[i] !== again[i] || withBody[i + 1] !== again[i + 1] ||
        withBody[i + 2] !== again[i + 2]) unstable++;
  }
  const cols = new Map();
  let bx0 = 1e9, by0 = 1e9, bx1 = -1, by1 = -1;
  for (let i = 0; i < withBody.length; i += 4) {
    if (withBody[i] === without[i] && withBody[i + 1] === without[i + 1] &&
        withBody[i + 2] === without[i + 2]) continue;
    const px = (i / 4) % game.width, py = ((i / 4) / game.width) | 0;
    if (px < bx0) bx0 = px;
    if (py < by0) by0 = py;
    if (px > bx1) bx1 = px;
    if (py > by1) by1 = py;
    const hex = [withBody[i], withBody[i + 1], withBody[i + 2]]
      .map(v => v.toString(16).padStart(2, '0')).join('');
    cols.set(hex, (cols.get(hex) || 0) + 1);
  }
  // The body is 24-26px wide and 11-18 tall. A box bigger than that means the
  // diff caught something other than the corpse, and the colour count is
  // measuring that something.
  const body0 = keep[0];
  const box = bx1 < 0 ? 'nothing drawn'
    : `${bx1 - bx0 + 1}x${by1 - by0 + 1} at ${bx0},${by0}`;
  const bodyWas = body0
    ? `kind=${body0.kind} life=${body0.life.toFixed(2)} down=${body0.down} alpha=${Math.min(1, body0.life / 0.45).toFixed(2)}`
    : 'no body';
  const rare = [...cols.values()].filter(n => n <= 2).length;
  const blendWhy = [];
  if (unstable) blendWhy.push(`the canvas drew the same frame two different ways (${unstable} pixels), so this measured the renderer, not the drawing`);
  if (fading) blendWhy.push('the body was already fading, so this measured alpha blending, not the drawing');
  if (!cols.size) blendWhy.push('the corpse painted nothing, so this measured nothing');
  if (cols.size > 24) blendWhy.push(`${cols.size} distinct colours, over the limit of 24`);
  if (rare > 4) blendWhy.push(`${rare} colours appear once or twice, over the limit of 4 - that is blending`);
  rec('no blend', 'the fallen toy is drawn in flat colours, not blended ones',
      blendWhy.length === 0,
      blendWhy.length
        ? `${blendWhy.join('; ')} [diff ${box}, ${body0 ? bodyWas : 'no body'}]`
        : `${cols.size} flat colours across its pixels, ${rare} of them rare (limits 24 and 4)`);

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
  step(8); Fx.clear();
  keys.fire = true; update(1 / 60); keysOff();
  const fl = Fx.list.filter(p => p.shape === 'flash')[0];
  const mk = Soldier.sheet.mark(art.anim.pose(), 'muzzle', player.facing);
  rec('muzzle', 'the flash sits on the muzzle, not on his chest',
      !!fl && !!mk && near(fl.x, player.x + mk.x, 2) && near(fl.y, player.y + mk.y, 2),
      fl ? `flash at ${Math.round(fl.x)},${Math.round(fl.y)}, muzzle at ${Math.round(player.x + mk.x)},${Math.round(player.y + mk.y)}`
         : 'no flash was spawned');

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
  reset(); keysOff();
  const shooter = enemies.find(e => e.kind === 't');
  enemies.forEach(e => { if (e !== shooter) e.alive = false; });
  Fx.clear();
  const before2 = ebullets.length;
  fireAt(shooter, 40, 0, 165);
  const tell = Fx.list.filter(p => p.shape === 'flash' || p.shape === 'glow');
  const near2 = tell.filter(p => Math.hypot(p.x - cx(shooter), p.y - cy(shooter)) < 14);
  rec('muzzle', 'a toy that fires at you shows where the shot came from',
      ebullets.length > before2 && tell.length >= 2 && near2.length === tell.length,
      tell.length ? `${tell.length} pieces of flash, ${near2.length} of them on the toy`
                  : 'the shot appeared with nothing to mark it');
  ebullets.length = 0;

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

  // Slow out, fast back. At a settled lead a turn used to leave the camera
  // pointing the way you came from for 17 frames - showing 114px less of
  // where you were now running than no lead at all would have, which is
  // the exact failure look-ahead exists to prevent.
  reset(); keysOff();
  keys.right = true; step(150); keys.right = false;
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

  // ---------------------------------------------------------------------
  state = wasState; Sfx.muted = wasMuted; keysOff(); artDt = 1 / 60;
  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  console.log(`${out.length - failures.length}/${out.length} passed`);
  return { passed: out.length - failures.length, of: out.length, failures, lines };
}
