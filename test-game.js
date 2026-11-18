// Gameplay tests. Run in the browser console on the running game:
//   eval(await (await fetch('test-game.js?x='+Date.now())).text()); runTests()
// Drives update(1/60) by hand - deterministic, and it works even when the
// browser tab is hidden (which pauses requestAnimationFrame).
// Always mutes audio first.

function runTests() {
  Sfx.muted = true;
  const out = [];
  const rec = (area, name, pass, detail) => out.push({ area, name, pass, detail });
  const step = n => { for (let i = 0; i < n; i++) update(1 / 60); };
  const clear = () => { keys.left = keys.right = keys.jump = keys.fire = false; };
  const only = i => {
    if (i < 0 || !enemies[i]) throw new Error('test setup: no such enemy index ' + i);
    enemies.forEach(e => e.alive = false); enemies[i].alive = true; return enemies[i];
  };
  const near = (a, b, t) => Math.abs(a - b) <= t;
  // never let a missing bullet blow up the whole run - report it as a failure instead
  const shot = () => bullets[0] || { vx: 0, vy: 0, missing: true };

  // ---------------------------------------------------------------- level --
  reset(); clear();
  const whole = LEVEL.map.join('');
  const count = ch => whole.split(ch).length - 1;
  rec('level', 'exactly one start, exit and checkpoint',
      count('P') === 1 && count('G') === 1 && count('C') === 1,
      `P=${count('P')} G=${count('G')} C=${count('C')}`);
  rec('level', 'every row is the same width',
      LEVEL.map.every(r => r.length === COLS), `${COLS} wide, ${ROWS} tall`);

  let floating = [];
  for (const e of enemies) {
    const feetRow = Math.floor((e.y + e.h + 2) / TILE), col = Math.floor(cx(e) / TILE);
    const below = tileAt(col, feetRow);
    if (below !== '#' && below !== '=') floating.push(`${e.kind}@${col}`);
  }
  rec('level', 'no enemy is floating in mid-air', floating.length === 0, floating.join(', ') || 'all standing on something');

  let unreachable = [];
  for (const e of enemies) {
    const gap = Math.abs(cy(e) - 280);
    if (e.y < 0 || e.y > WORLD_H) unreachable.push(e.kind);
  }
  rec('level', 'every enemy is inside the level', unreachable.length === 0, unreachable.join(', ') || 'ok');

  // ------------------------------------------------------------- movement --
  reset(); clear(); const x0 = player.x; keys.right = true; step(60); clear();
  rec('move', 'runs right', player.x - x0 > 150, `${Math.round(player.x - x0)}px in 1s`);

  reset(); clear(); step(6); const y0 = player.y; keys.jump = true; step(12); clear();
  rec('move', 'jumps', player.y < y0 - 40, `rose ${Math.round(y0 - player.y)}px`);

  reset(); clear(); step(6); keys.jump = true;
  let hops = 0, air = false;
  for (let i = 0; i < 240; i++) { update(1 / 60); if (!player.onGround) air = true; else if (air) { hops++; air = false; } }
  clear();
  rec('move', 'holding jump keeps hopping (no tapping)', hops >= 2, `${hops} hops in 4s`);

  reset(); clear(); player.x = 21 * TILE; player.y = 14 * TILE - 6; step(4);
  keys.right = true; step(10); keys.right = false; keys.jump = true; step(3); clear();
  rec('move', 'coyote time catches a late jump', player.vy < -200, `vy=${Math.round(player.vy)}`);

  // a shelf: jump up through it, then stand on it
  reset(); clear(); player.x = 15 * TILE; player.y = 14 * TILE - 6; step(4);
  const underShelf = player.y;
  keys.jump = true; step(26); keys.jump = false; step(40); clear();
  rec('move', 'can jump up through a shelf and land on it',
      player.onGround && player.y < underShelf - 20,
      `landed at y=${Math.round(player.y)} (floor was ${Math.round(underShelf)})`);

  // ---------------------------------------------------------------- aim ----
  reset(); clear();
  const ledgeToy = enemies.find(e => e.kind === 't' && e.y < 240);
  only(enemies.indexOf(ledgeToy));
  player.x = ledgeToy.x - 90; player.y = 14 * TILE - 6; player.facing = 1;
  bullets.length = 0; player.cool = 0; keys.fire = true; step(2); clear();
  const b1 = shot();
  rec('aim', 'aims up at a toy on a shelf', !b1.missing && b1.vy < -60 && b1.vx > 40,
      b1.missing ? 'no bullet fired' : `vx=${Math.round(b1.vx)} vy=${Math.round(b1.vy)}`);

  reset(); clear(); enemies.forEach(e => e.alive = false);
  player.facing = -1; bullets.length = 0; player.cool = 0; keys.fire = true; step(2); clear();
  const b2 = shot();
  rec('aim', 'no target means a flat shot ahead',
      !b2.missing && b2.vx < 0 && Math.abs(b2.vy) < 1, b2.missing ? 'no bullet fired' : `vx=${Math.round(b2.vx)}`);

  // assist range is 340px, so a toy 420px away must not pull the aim around
  reset(); clear();
  const faraway = only(enemies.findIndex(e => e.kind === 't'));
  // stand on open floor 420px short of it, facing it (assist range is 340)
  player.x = faraway.x - 420; player.y = 15 * TILE - player.h; player.facing = 1;
  bullets.length = 0; player.cool = 0; keys.fire = true; step(2); clear();
  const b3 = shot();
  rec('aim', 'a toy beyond assist range does not pull the aim',
      !b3.missing && b3.vx > 0 && Math.abs(b3.vy) < 1,
      b3.missing ? 'no bullet fired' : `vy=${Math.round(b3.vy)} at 420px away`);

  // ------------------------------------------------------------- shooting --
  reset(); clear();
  const t0 = only(enemies.findIndex(e => e.kind === 't'));
  player.x = t0.x - 70; player.y = t0.y; player.facing = 1; keys.fire = true; step(120); clear();
  rec('combat', 'shots stop a rusty soldier', !t0.alive, `kills=${stats.kills}, hits ${stats.hits}/${stats.shots}`);

  reset(); clear();
  const mouse = only(enemies.findIndex(e => e.kind === 'r'));
  player.x = mouse.x - 70; player.y = mouse.y - 8; player.facing = 1; keys.fire = true; step(90); clear();
  rec('combat', 'one shot stops a wind-up mouse', !mouse.alive, `hp left=${mouse.hp}`);

  // jack-in-the-box: safe while the lid is shut
  reset(); clear();
  const jack = only(enemies.findIndex(e => e.kind === 's'));
  player.x = jack.x - 500; player.facing = 1;
  bullets.push({ x: cx(jack), y: cy(jack), w: 5, h: 3, vx: 0, vy: 0, life: 1 });
  step(2);
  rec('combat', 'jack-in-the-box is safe while shut', jack.hp === 3 && jack.state === 'hide', `hp=${jack.hp}, state=${jack.state}`);

  reset(); clear();
  const jack2 = only(enemies.findIndex(e => e.kind === 's'));
  player.x = jack2.x - 120; player.y = jack2.y; player.facing = 1; step(60);
  rec('combat', 'jack-in-the-box pops up when you get close', jack2.state !== 'hide', `state=${jack2.state}`);
  keys.fire = true; step(150); clear();
  rec('combat', 'and can then be stopped', !jack2.alive, `alive=${jack2.alive}, hp=${jack2.hp}`);

  // enemies stay on their own platform
  reset(); clear(); let strayed = [];
  for (let i = 0; i < 900; i++) { update(1 / 60); for (const e of enemies) if (e.alive && (e.x < e.min - 1 || e.x > e.max + 1)) strayed.push(e.kind); }
  rec('combat', 'enemies stay on their own platform', strayed.length === 0, strayed.length ? [...new Set(strayed)].join(',') + ' walked off' : 'all stayed put over 15s');

  // ---------------------------------------------------------------- harm ----
  // (enemies off, or this measures being shot at rather than the clock)
  reset(); clear(); enemies.forEach(e => e.alive = false);
  const w0 = player.wind; step(900);
  rec('harm', 'the key does NOT run down on its own', player.wind === w0, `15s idle: still ${player.wind}%`);

  reset(); clear();
  ebullets.push({ x: cx(player), y: cy(player), w: 5, h: 5, vx: 0, vy: 0, life: 1 }); step(2);
  rec('harm', 'a hit costs 25', player.wind === 75, `wind=${player.wind}`);
  const afterHit = player.wind;
  ebullets.push({ x: cx(player), y: cy(player), w: 5, h: 5, vx: 0, vy: 0, life: 1 }); step(2);
  rec('harm', 'brief mercy stops double damage', player.wind === afterHit, `still ${player.wind}`);

  reset(); clear();
  for (let i = 0; i < 4; i++) { player.invuln = 0; ebullets.push({ x: cx(player), y: cy(player), w: 5, h: 5, vx: 0, vy: 0, life: 1 }); step(2); }
  rec('harm', 'four hits and you collapse', stats.deaths === 1 && player.down > 0, `downs=${stats.deaths}`);
  step(90);
  rec('harm', 'you always come back (no game over)', player.down <= 0 && player.wind === 100, `wind=${player.wind}`);

  // tack
  reset(); clear();
  const tackCol = LEVEL.map[14].indexOf('^');
  player.x = tackCol * TILE + 3; player.y = 13 * TILE; step(30);
  rec('harm', 'standing on a tack hurts', player.wind < 100, `wind=${player.wind}`);

  // pit
  reset(); clear(); spawn.checked = true;
  player.x = 23 * TILE; player.y = 14 * TILE; const d0 = stats.deaths; step(80);
  rec('harm', 'falling in a gap costs exactly one collapse', stats.deaths - d0 === 1, `+${stats.deaths - d0}`);
  rec('harm', 'and puts you back at the checkpoint',
      near(player.x, spawn.check.x + 2, 30), `x=${Math.round(player.x)} vs checkpoint ${spawn.check.x}`);

  // --------------------------------------------------------------- pickups --
  const standAt = thing => { player.x = thing.x - 2; player.y = 15 * TILE - player.h; };
  reset(); clear(); player.wind = 30; standAt(pickups[0]); step(3);
  rec('pickup', 'a spare key winds you back up', player.wind > 30 && pickups[0].taken, `wind=${player.wind}`);
  reset(); clear(); player.wind = 100; standAt(pickups[0]); step(3);
  rec('pickup', 'and never goes over full', player.wind === 100 && pickups[0].taken, `wind=${player.wind}`);

  // the bug that found this: a body overlapping a tile must not be flung sideways
  reset(); clear();
  const beforeX = 28 * TILE + 2; player.x = beforeX; player.y = 15 * TILE - 10; player.vx = 0;
  step(1);
  rec('physics', 'overlapping a tile does not teleport you sideways',
      near(player.x, beforeX, 2), `x ${beforeX} -> ${Math.round(player.x)}`);

  reset(); clear();
  player.x = rescues[0].x - 2; player.y = rescues[0].y + 4; step(3);
  rec('pickup', 'freeing the tied-up toy gives the spread gun',
      rescues[0].freed && player.spread > 0 && stats.rescued === 1, `spread=${player.spread.toFixed(1)}s`);
  bullets.length = 0; player.cool = 0; keys.fire = true; step(2); clear();
  rec('pickup', 'the spread gun fires three shots', bullets.length === 3, `${bullets.length} bullets`);

  // ------------------------------------------------------------ finishing --
  reset(); clear();
  player.x = spawn.goal.x; player.y = spawn.goal.y; step(2);
  rec('finish', 'reaching the toy box clears the level', state === 'clear', `state=${state}`);

  // ------------------------------------------------- can it be played at all --
  reset(); clear();
  const bot = playBot(90);
  rec('playthrough', 'a bot can finish the level start to end', bot.cleared,
      `got ${Math.round(bot.far)}/${WORLD_W}px in ${bot.secs.toFixed(0)}s, collapses ${bot.deaths}` +
      (bot.stuckAt !== null ? `, stuck around x=${Math.round(bot.stuckAt)}` : ''));

  reset(); clear();
  const pass = out.filter(o => o.pass).length;
  return { passed: pass, of: out.length, failures: out.filter(o => !o.pass), lines: out.map(o => (o.pass ? 'PASS ' : 'FAIL ') + '[' + o.area + '] ' + o.name + ' — ' + o.detail) };
}

// A crude player: run right, shoot constantly, jump at walls, gaps and enemies.
// It is not meant to play well - only to prove the level can be completed.
function playBot(maxSecs) {
  reset();
  keys.left = keys.right = keys.jump = keys.fire = false;
  let far = 0, lastProgress = 0, stuckAt = null, t = 0, deathsSeen = 0;
  const tileAhead = (px, dy) => tileAt(Math.floor(px / TILE), Math.floor((player.y + player.h + dy) / TILE));
  const solidAhead = () => {
    const ax = player.facing > 0 ? player.x + player.w + 3 : player.x - 3;
    return tileAt(Math.floor(ax / TILE), Math.floor((player.y + player.h - 6) / TILE)) === '#';
  };
  // look far enough ahead to take off before the edge, not on it
  const gapAhead = () => { const ch = tileAhead(player.x + player.w + 16, 6); return ch !== '#' && ch !== '='; };
  const tackAhead = () => tileAhead(player.x + player.w + 12, -4) === '^' || tileAhead(player.x + player.w + 12, 1) === '^';
  const toyAhead = () => enemies.some(e => e.alive && e.x > player.x && e.x - player.x < 70 && Math.abs(e.y - player.y) < 40);

  while (t < maxSecs && state === 'play') {
    keys.right = true; keys.fire = true;
    keys.jump = solidAhead() || gapAhead() || tackAhead() || toyAhead();
    update(1 / 60); t += 1 / 60;
    if (player.x > far) { far = player.x; lastProgress = t; }
    // A respawn sends you backwards; that is not the same as being stuck, so
    // give the bot its running time back rather than counting it as a stall.
    if (stats.deaths > deathsSeen) { deathsSeen = stats.deaths; lastProgress = t; }
    if (t - lastProgress > 6 && stuckAt === null) stuckAt = far;
    if (t - lastProgress > 12) break;            // genuinely stuck, stop early
  }
  keys.left = keys.right = keys.jump = keys.fire = false;
  return { cleared: state === 'clear', far, secs: t, deaths: stats.deaths, stuckAt };
}
