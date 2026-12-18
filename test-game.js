// Gameplay tests. Run in the browser console on the running game:
//   eval(await (await fetch('test-game.js?x='+Date.now())).text()); runTests()
// Drives update(1/60) by hand - deterministic, and it works even when the
// browser tab is hidden (which pauses requestAnimationFrame).
// Mutes audio for the run and puts the setting back afterwards.
//
// Note: `node build-level.js --check` is the other half of this suite. It proves
// the map baked into game.js is still what the generator produces.

// WIND RUNS DOWN (excitement round 8) is a switch, on by default. This
// suite's checks measure the level as it was, so it holds the switch off
// while it runs and puts back what it found; a check of the drain sets it
// on itself.
function runTests() {
  const keep = settings.drain, keepBoss = settings.boss; settings.drain = false; settings.boss = false;   // round 11: the carousel off, as the drain
  try { return runTestsAsWas(); } finally { settings.drain = keep; settings.boss = keepBoss; }
}
function runTestsAsWas() {
  // The player's own best, read before and checked after: this suite clears
  // the level for real and once wrote a 0.07 s clear there (REVIEW-L1-R8, S4).
  const bestBefore = (() => { try { return localStorage.getItem('ts-best-1'); } catch (e) { return 'blocked'; } })();
  const wasMuted = Sfx.muted;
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
  const shot = () => bullets[0] || { vx: 0, vy: 0, missing: true };
  const floorY = 15 * TILE;
  // put the player on the floor at a column, out of the grace period
  const standAtX = x => { player.x = x; player.y = floorY - player.h; grace = 0; };

  // ---------------------------------------------------------------- level --
  reset(); clear();
  const whole = LEVEL.map.join('');
  const count = ch => whole.split(ch).length - 1;
  rec('level', 'exactly one start and one exit', count('P') === 1 && count('G') === 1,
      `P=${count('P')} G=${count('G')}`);
  rec('level', 'several checkpoints, not one', spawn.checks.length >= 3, `${spawn.checks.length} checkpoints`);
  rec('level', 'every row is the same width', LEVEL.map.every(r => r.length === COLS), `${COLS}x${ROWS}`);

  const floating = enemies.filter(e => {
    const below = tileAt(Math.floor(cx(e) / TILE), Math.floor((e.y + e.h + 2) / TILE));
    // Standing is what the game stands toys on (patrolBounds): anything
    // solid, or a shelf - the desk top too (excitement round 2's mouse).
    return !solidTile(below) && !shelfTile(below);
  }).map(e => e.kind);
  rec('level', 'no enemy is floating in mid-air', floating.length === 0, floating.join(', ') || 'all standing');

  // feet on the surface, not sunk into it
  const sunk = enemies.filter(e => {
    const surface = Math.ceil((e.y + e.h) / TILE) * TILE;
    return Math.abs((e.y + e.h) - surface) > 0.01 && (e.y + e.h) % TILE !== 0;
  }).map(e => `${e.kind}@${Math.round(e.x / TILE)}`);
  rec('level', 'enemies stand on the floor, not 4px inside it', sunk.length === 0, sunk.join(', ') || 'all flush');

  const tiny = enemies.filter(e => e.kind !== 's' && (e.max - e.min) < 2 * TILE)
                      .map(e => `${e.kind}@${Math.round(e.x / TILE)} has ${Math.round((e.max - e.min) / TILE)} tiles`);
  rec('level', 'every walking enemy has room to walk', tiny.length === 0, tiny.join(', ') || 'all have room');

  // ------------------------------------------------------------- movement --
  // A third of a second, not one: the first tack is at x 160, and since
  // stage A a tack staggers you, so a full second of running from the
  // spawn measured the tack (91px) rather than the run - and so did half a
  // second, once the spawn below was fixed. The bar is the old one scaled
  // to the time: 150px a second is 79% of RUN. Precondition: unhurt.
  // (Run this way it also caught the spawn putting his feet inside the
  // floor - see parseLevel - which cost a 20px shove back on frame one.)
  reset(); clear(); const x0 = player.x; keys.right = true; step(20); clear();
  rec('move', 'runs right', player.x - x0 > 0.79 * RUN / 3 && player.wind === 100,
      `${Math.round(player.x - x0)}px in 1/3s (bar ${Math.round(0.79 * RUN / 3)}), wind ${player.wind}`);

  reset(); clear(); step(6); const y0 = player.y; keys.jump = true;
  let apex = y0; for (let i = 0; i < 40; i++) { update(1 / 60); apex = Math.min(apex, player.y); } clear();
  rec('move', 'jumps', apex < y0 - 50, `apex ${Math.round(y0 - apex)}px above the floor`);

  reset(); clear(); step(6); keys.jump = true;
  let hops = 0, air = false;
  for (let i = 0; i < 240; i++) { update(1 / 60); if (!player.onGround) air = true; else if (air) { hops++; air = false; } }
  clear();
  rec('move', 'holding jump keeps hopping (no tapping)', hops >= 2, `${hops} hops in 4s`);

  reset(); clear(); standAtX(21 * TILE); step(4);
  keys.right = true; step(10); keys.right = false; keys.jump = true; step(3); clear();
  rec('move', 'coyote time catches a late jump', player.vy < -200, `vy=${Math.round(player.vy)}`);

  reset(); clear(); enemies.forEach(e => e.alive = false);   // no toy bumping into us mid-test
  // Under the first shelf, wherever the level puts it (stage C moved it).
  { const col = LEVEL.map[13].indexOf('='); standAtX((col + 2) * TILE); } step(4);
  const underShelf = player.y;
  keys.jump = true; step(26); keys.jump = false; step(40); clear();
  rec('move', 'can jump up through a shelf and land on it',
      player.onGround && player.y < underShelf - 20, `landed at y=${Math.round(player.y)} (floor ${Math.round(underShelf)})`);

  // a long fall must not tunnel through the floor
  reset(); clear(); player.x = 10 * TILE; player.y = 0; player.vy = 0;
  // THE PEAK, not the value left over at the end. This is the oldest check
  // in the file and it was wrong twice over. It asserted `player.vy <= 901`
  // against a cap of 700 while PRINTING the cap, so raising TERMINAL_VY to
  // 900 left it green reporting "vy capped at 900" - the sweep's one find
  // in 227 `rec()` calls, and the second of the two rules at the end of
  // QUALITY-PLAN.
  //
  // Repairing the bar to `<= TERMINAL_VY` was not enough and that is the
  // more interesting half. It reads `player.vy` AFTER `step(90)`, by which
  // time he has landed and his vy is zero - so with the terminal-velocity
  // clamp deleted outright it still passed, and what caught the deletion
  // was the tunnelling check next to it. A check on a cap has to watch the
  // fall, not the landing. That is the first rule again: the quantity was
  // sampled somewhere convenient instead of where the thing happens.
  let peakVy = 0;
  for (let i = 0; i < 90; i++) { update(1 / 60); peakVy = Math.max(peakVy, player.vy); }
  rec('move', 'a long fall lands, it does not tunnel through the floor',
      player.onGround && player.y < WORLD_H, `y=${Math.round(player.y)}, vy=${Math.round(player.vy)}`);
  rec('move', 'falling speed is capped',
      peakVy > 0 && peakVy <= TERMINAL_VY,
      `fastest he fell was ${Math.round(peakVy)} against a cap of ${TERMINAL_VY}` +
      (peakVy <= 0 ? ' — AND HE NEVER FELL, so this proved nothing' : ''));

  // ---------------------------------------------------------------- aim ----
  reset(); clear();
  // Stage C's level has no soldier standing on a shelf, so one is stood on
  // the first shelf for this: the rule is about aiming up, not about where
  // the level happens to put him.
  const ledgeToy = only(enemies.findIndex(e => e.kind === 't'));
  { const row = LEVEL.map.findIndex(r => r.includes('=')), col = LEVEL.map[row].indexOf('=');
    ledgeToy.x = (col + 1) * TILE; ledgeToy.y = row * TILE - ledgeToy.h; ledgeToy.cool = 99; }
  standAtX(ledgeToy.x - 90); player.facing = 1;
  // The camera with him: since stage R3a the gun aims only at toys on
  // screen, and a hero moved here by hand leaves the camera at the start.
  cam.x = Math.max(0, Math.min(WORLD_W - W, player.x - 260));
  bullets.length = 0; player.cool = 0; keys.fire = true; step(2); clear();
  const b1 = shot();
  rec('aim', 'aims up at a toy on a shelf', !b1.missing && b1.vy < -60 && b1.vx > 40,
      b1.missing ? 'no bullet' : `vx=${Math.round(b1.vx)} vy=${Math.round(b1.vy)}`);

  reset(); clear(); enemies.forEach(e => e.alive = false);
  player.facing = -1; bullets.length = 0; player.cool = 0; keys.fire = true; step(2); clear();
  const b2 = shot();
  rec('aim', 'no target means a flat shot ahead', !b2.missing && b2.vx < 0 && Math.abs(b2.vy) < 1,
      b2.missing ? 'no bullet' : `vx=${Math.round(b2.vx)}`);

  reset(); clear();
  const faraway = only(enemies.findIndex(e => e.kind === 't'));
  standAtX(faraway.x - 420); player.facing = 1;
  bullets.length = 0; player.cool = 0; keys.fire = true; step(2); clear();
  const b3 = shot();
  rec('aim', 'a toy beyond assist range does not pull the aim',
      !b3.missing && b3.vx > 0 && Math.abs(b3.vy) < 1,
      b3.missing ? 'no bullet' : `vy=${Math.round(b3.vy)} at 420px`);

  // bullets pass through shelves but stop at solid blocks - a stated rule
  reset(); clear();
  const shelfCol = LEVEL.map[13].indexOf('='), blockRow14 = LEVEL.map[14];
  rec('aim', 'a shelf does not stop a bullet', !blocksShot(shelfCol * TILE + 10, 13 * TILE + 3), 'shelf is see-through to bullets');
  const solidCol = blockRow14.indexOf('#');
  rec('aim', 'a solid block does stop a bullet', blocksShot(solidCol * TILE + 10, 14 * TILE + 10), `block at col ${solidCol}`);

  // ------------------------------------------------------------- shooting --
  reset(); clear();
  const t0 = only(enemies.findIndex(e => e.kind === 't'));
  standAtX(t0.x - 70); player.y = t0.y; player.facing = 1; keys.fire = true; step(120); clear();
  rec('combat', 'shots stop a rusty soldier', !t0.alive, `kills=${stats.kills}, hits ${stats.hits}/${stats.shots}`);

  reset(); clear();
  const mouse = only(enemies.findIndex(e => e.kind === 'r'));
  standAtX(mouse.x - 70); player.y = mouse.y - 8; player.facing = 1; keys.fire = true; step(90); clear();
  rec('combat', 'one shot stops a wind-up mouse', !mouse.alive, `hp left=${mouse.hp}`);

  reset(); clear();
  const jack = only(enemies.findIndex(e => e.kind === 's'));
  standAtX(jack.x - 500); player.facing = 1;
  bullets.push({ x: cx(jack), y: cy(jack), w: 5, h: 3, vx: 0, vy: 0, life: 1 }); step(2);
  rec('combat', 'jack-in-the-box is safe while shut', jack.hp === 3 && jack.state === 'hide', `hp=${jack.hp}`);

  reset(); clear();
  const jack2 = only(enemies.findIndex(e => e.kind === 's'));
  // the lid stays shut for 1.6s by design, so give it longer than that
  standAtX(jack2.x - 120); player.y = jack2.y; player.facing = 1; step(150);
  rec('combat', 'jack-in-the-box pops up when you get close', jack2.state !== 'hide', `state=${jack2.state}`);
  // and the shut phase must last long enough to see
  // watch a couple of cycles without letting it kill the player, or the player
  // respawns at the start and the next part of the test measures nothing
  let shutFrames = 0, sawShut = false;
  for (let i = 0; i < 400; i++) { player.invuln = 1; update(1 / 60); if (jack2.state === 'hide') { sawShut = true; shutFrames++; } }
  player.invuln = 0;
  // no escape hatch: if it never shuts at all, that is a failure, not a pass
  rec('combat', 'the shut phase lasts long enough to read', sawShut && shutFrames > 60,
      `shut for ${(shutFrames / 60).toFixed(1)}s of 6.7s`);
  // it is only hittable while it is up, so allow a couple of full cycles
  keys.fire = true; step(600); clear();
  rec('combat', 'and it can be stopped once it is up', !jack2.alive, `alive=${jack2.alive}, hp=${jack2.hp}`);

  reset(); clear(); let strayed = [];
  for (let i = 0; i < 900; i++) { update(1 / 60); for (const e of enemies) if (e.alive && (e.x < e.min - 1 || e.x > e.max + 1)) strayed.push(e.kind); }
  rec('combat', 'enemies stay on their own platform', strayed.length === 0,
      strayed.length ? [...new Set(strayed)].join(',') + ' walked off' : 'all stayed put over 15s');

  // enemies off screen must be asleep
  reset(); clear();
  const offScreen = enemies.filter(e => e.x > cam.x + W + 40);
  const before = offScreen.map(e => e.x);
  step(600);
  const moved = offScreen.filter((e, i) => Math.abs(e.x - before[i]) > 1).length;
  rec('combat', 'toys off screen stay asleep', moved === 0, `${moved} of ${offScreen.length} moved while off screen`);

  // ---------------------------------------------------------------- harm ----
  reset(); clear(); enemies.forEach(e => e.alive = false);
  const w0 = player.wind; step(900);
  rec('harm', 'the key does NOT run down on its own', player.wind === w0, `15s idle: still ${player.wind}%`);

  // nothing may shoot you at the spawn, before you have moved
  reset(); clear(); step(60 * 12);
  rec('harm', 'you are not shot at the spawn point', player.wind === 100 && stats.deaths === 0,
      `12s standing at the start: wind ${Math.round(player.wind)}%, collapses ${stats.deaths}`);

  reset(); clear();
  const g0 = grace; step(2);
  ebullets.push({ x: cx(player), y: cy(player), w: 5, h: 5, vx: 0, vy: 0, life: 1 }); step(2);
  rec('harm', 'a hit costs 25', player.wind === 75, `wind=${player.wind} (grace started at ${g0}s)`);
  const afterHit = player.wind;
  ebullets.push({ x: cx(player), y: cy(player), w: 5, h: 5, vx: 0, vy: 0, life: 1 }); step(2);
  rec('harm', 'brief mercy stops double damage', player.wind === afterHit, `still ${player.wind}`);

  reset(); clear();
  for (let i = 0; i < 4; i++) { player.invuln = 0; ebullets.push({ x: cx(player), y: cy(player), w: 5, h: 5, vx: 0, vy: 0, life: 1 }); step(2); }
  rec('harm', 'four hits and you collapse', stats.deaths === 1 && player.down > 0, `downs=${stats.deaths}`);
  step(90);
  rec('harm', 'you always come back (no game over)', player.down <= 0 && player.wind === 100, `wind=${player.wind}`);

  reset(); clear();
  const tackCol = LEVEL.map[14].indexOf('^');
  standAtX(tackCol * TILE + 3); player.y = 13 * TILE; step(30);
  rec('harm', 'standing on a tack hurts', player.wind < 100, `wind=${player.wind}`);

  // ----------------------------------------------------------- checkpoints --
  reset(); clear();
  const firstCheck = spawn.checks[0];
  standAtX(firstCheck.flagX); step(2);
  rec('check', 'walking into a checkpoint arms it', spawn.at === 0, `at=${spawn.at}`);

  // and so does flying over it - the bug that sent players back to the start
  reset(); clear();
  standAtX(firstCheck.flagX - 60); keys.right = true; keys.jump = true;
  let armedInAir = false;
  for (let i = 0; i < 70; i++) { update(1 / 60); if (spawn.at >= 0 && !player.onGround) armedInAir = true; }
  clear();
  rec('check', 'hopping over a checkpoint still arms it', spawn.at >= 0,
      armedInAir ? 'armed while airborne' : `armed=${spawn.at >= 0}`);

  // find the gaps from the map rather than hardcoding columns that move
  const gapCols = [];
  for (let c = 0; c < COLS; c++) if (tileAt(c, 15) !== '#') gapCols.push(c);
  const gapAfter = col => gapCols.find(c => c > col);
  rec('check', 'the map actually has gaps to fall down', gapCols.length > 0, `${gapCols.length} open floor tiles`);

  reset(); clear();
  spawn.at = 1;
  const gap1 = gapAfter(spawn.checks[1].flagX / TILE);
  player.x = gap1 * TILE + 4; player.y = 14 * TILE; const d0 = stats.deaths; step(100);
  rec('check', 'falling in a gap costs exactly one collapse', stats.deaths - d0 === 1, `+${stats.deaths - d0} at col ${gap1}`);
  rec('check', 'and returns you to the LAST checkpoint reached',
      near(player.x, spawn.checks[1].flagX + 2, 30), `x=${Math.round(player.x)} vs flag ${spawn.checks[1].flagX}`);

  reset(); clear();
  player.x = gapCols[0] * TILE + 4; player.y = 14 * TILE; step(100);
  rec('check', 'dying before any checkpoint returns you to the start',
      near(player.x, spawn.start.x, 30), `x=${Math.round(player.x)} (fell at col ${gapCols[0]})`);

  // THE FLAG PAST THE SHELVES, AND ONLY IT (excitement round 7, REVIEW-EX-R6
  // m1). Toys keep their state across a collapse, so a respawn there can
  // find the shelf soldier (col 110) still up. At col 118 or 119 he took a
  // shot at you in 5 s standing (wind 100 to 75, measured in round 6); at
  // 121, none. Pinned to this flag alone, not a rule over every flag (the
  // first flag has its own check, below). Respawn there with only the toys
  // behind it alive, stand 5 s, and lose no wind.
  {
    reset(); clear();
    const fi = spawn.checks.findIndex(c => c.flagX > 110 * TILE && c.flagX < 124 * TILE);
    const f = spawn.checks[fi];
    let behind = 0;
    if (f) for (const e of enemies) { if (e.x >= f.flagX) e.alive = false; else if (e.alive) behind++; }
    if (f) { spawn.at = fi; spawn.wind = 100; respawn(); }
    let hits = 0, w = player.wind;
    for (let i = 0; i < 300 && f; i++) { update(1 / 60); if (player.wind < w) hits++; w = player.wind; }
    clear();
    rec('check', 'a respawn at the flag past the shelves (col 121) takes no fire in 5 s standing, with the toys behind it up',
        !!f && behind >= 1 && hits === 0 && player.wind === 100,
        f ? `flag at col ${f.flagX / TILE}, ${behind} toys behind it up, ${hits} hits, wind ${player.wind}` : 'no flag between cols 111 and 123');
  }

  // THE FIRST FLAG, OUT OF THE DUCT SOLDIER'S WALK (excitement round 10b;
  // Fahad: "move the flag"). At col 55 it stood in his patrol (cols 49-69):
  // respawned there with the toys behind it up, he shot you point-blank and
  // walked into you, 100 to 50 in 5 s. Now it stands short of the duct, left
  // of his whole patrol. Round 6's probe, as for flag 121: the toys behind it
  // up, stand 5 s, lose nothing. And with EVERY toy up, nothing walks into
  // you: he may still shoot across the gap (about 3.5 s from his start; not
  // pinned, it is the fight ahead), but no toy touches you there.
  {
    const probe = all => {
      reset(); clear();
      const fi = spawn.checks.findIndex(c => c.flagX < 70 * TILE);
      const f = spawn.checks[fi];
      const duct = enemies.find(e => e.kind === 't' && e.x > 45 * TILE && e.x < 55 * TILE);
      let behind = 0;
      if (f) for (const e of enemies) { if (!all && e.x >= f.flagX) e.alive = false; else if (e.alive && e.x < f.flagX) behind++; }
      if (f) { spawn.at = fi; spawn.wind = 100; respawn(); }
      let hits = 0, contact = 0, w = player.wind;
      for (let i = 0; i < 300 && f; i++) {
        update(1 / 60);
        if (player.wind < w) { hits++; if (enemies.some(e => e.alive && e.kind !== 's' && hit(player, e))) contact++; }
        w = player.wind;
      }
      const r = { f, duct, behind, hits, contact, wind: player.wind };
      clear(); return r;
    };
    const p = probe(false), a = probe(true);
    const left = p.f && p.duct && p.f.flagX + TILE <= p.duct.min;
    rec('check', 'the first flag stands short of the duct soldier\'s patrol: a respawn there takes no fire in 5 s standing with the toys behind it up, and with every toy up nothing walks into you',
        !!p.f && !!left && p.behind >= 1 && p.hits === 0 && p.wind === 100 && a.contact === 0,
        p.f ? `flag at col ${p.f.flagX / TILE}, his patrol from col ${p.duct ? p.duct.min / TILE : '?'}; toys behind up: ${p.behind} behind, ${p.hits} hits, wind ${p.wind}; ` +
              `every toy up: ${a.hits} hits (${a.contact} by contact), wind ${a.wind}` : 'no flag before col 70');
  }

  // ---------------------------------------------------------------- assist --
  // Fall into the same gap three times and the game starts helping. These are
  // the rules of that help, which had no direct coverage at all before.
  const fallInto = col => { player.x = col * TILE + 4; player.y = 14 * TILE; player.vy = 0; step(100); };

  reset(); clear();
  const firstGap = gapCols[0];
  fallInto(firstGap);
  rec('assist', 'the first fall still costs you a life', stats.deaths === 1 && stats.rescues === 0,
      `collapses ${stats.deaths}, helping hands ${stats.rescues}`);
  rec('assist', 'and help is not on yet', trouble.assist === false, `assist=${trouble.assist}`);

  fallInto(firstGap); fallInto(firstGap);
  rec('assist', 'three falls in one place turns help on', trouble.assist === true,
      `falls=${trouble.falls}, collapses ${stats.deaths}`);
  rec('assist', 'and it says so, rather than helping in silence', !!hint, hint ? `"${hint.text}"` : 'no hint shown');

  const deathsBefore = stats.deaths;
  fallInto(firstGap);
  rec('assist', 'the next fall is free', stats.deaths === deathsBefore && stats.rescues === 1,
      `collapses ${stats.deaths} (was ${deathsBefore}), helping hands ${stats.rescues}`);
  rec('assist', 'and puts you back on the lip, not at the flag',
      Math.abs(player.x - firstGap * TILE) < 120 && player.y < WORLD_H,
      `x=${Math.round(player.x)} vs gap at ${firstGap * TILE}`);

  fallInto(firstGap); fallInto(firstGap);
  rec('assist', 'quiet help runs out after three free passes', trouble.rescues >= 3, `helping hands ${stats.rescues}`);
  const deathsBeforeCarry = stats.deaths, xBeforeCarry = player.x;
  fallInto(firstGap);
  rec('assist', 'and then it carries you over the gap rather than looping forever',
      player.x > firstGap * TILE && stats.deaths === deathsBeforeCarry,
      `x=${Math.round(player.x)}, past the gap at ${firstGap * TILE}, collapses still ${stats.deaths}`);
  rec('assist', 'and tells you it did', hint && hint.text.includes('OVER'), hint ? `"${hint.text}"` : 'nothing said');

  // earned by falling, spent on falling - not earned by being shot
  reset(); clear();
  for (let i = 0; i < 3; i++) {
    player.invuln = 0; player.wind = 25; player.x = 22 * TILE; player.y = 14 * TILE - 6;
    ebullets.push({ x: cx(player), y: cy(player), w: 5, h: 5, vx: 0, vy: 0, life: 1 }); step(2); step(90);
  }
  rec('assist', 'being shot does not earn a free fall', trouble.assist === false,
      `after ${stats.deaths} collapses to enemy fire, assist=${trouble.assist}`);

  // the flag must not be able to stick on near the end of the level
  reset(); clear();
  trouble = { x: WORLD_W - 60, falls: 3, rescues: 0, assist: true, until: stats.time + 1 };
  step(120);
  rec('assist', 'help expires on its own, even with nowhere left to walk',
      trouble.assist === false, `assist=${trouble.assist} after 2s`);

  // and the level must not depend on it
  reset(); clear();
  // 180s, the careful bots' budget: since review 2 moved the flags this crude
  // bot - which stands six seconds at any toy it can see, hittable or not -
  // took 59-117s over seeds 1-8, and 120 was a coin toss at the top end.
  // Over three seeds, all of which must clear, now that a seed is a run.
  const helpless = [1, 2, 3].map(seed => playBot(180, { jump: 'smart', fire: true, noAssist: true, seed }));
  // ...and three seeds that are three runs, not one run three times.
  const withoutAssist = { cleared: helpless.every(r => r.cleared) && new Set(helpless.map(r => r.secs.toFixed(2))).size > 1, deaths: helpless.map(r => r.deaths + ' in ' + r.secs.toFixed(1) + 's').join(' / ') };
  // Finished, not finished unhurt: "and without a collapse" was the old
  // level's ceiling, and stage C's is supposed to be losable. The bar for
  // fair is test-challenge.js's careful bot, which clears every seed.
  rec('assist', 'the level can be finished with no help at all',
      withoutAssist.cleared,
      `cleared=${withoutAssist.cleared}, collapses ${withoutAssist.deaths}`);

  // A player who never jumps must be stopped and TOLD, not left looping in
  // silence. This used to ask for three collapses, which the old level
  // happened to deliver on the way; stage C's first obstacle is a block
  // before any toy can reach him, so he is stopped there, unhurt - which is
  // the point of the check, and the hint below is the rest of it.
  const neverJumps = playBot(120, { jump: 'never', fire: true });
  rec('assist', 'someone who never jumps does not get through',
      !neverJumps.cleared, `cleared ${neverJumps.cleared}, collapses ${neverJumps.deaths}, stopped near x=${Math.round(neverJumps.far)}`);
  // They are helped over the gaps, but a block stack simply has to be jumped -
  // no assist covers refusing to use a control. What matters is that the game
  // has told them, out loud, what to do about it.
  rec('assist', 'and is told what to do rather than left guessing',
      neverJumps.sawHint, neverJumps.sawHint ? `hint shown: "${neverJumps.sawHint}"` : 'no hint was ever shown');

  // The assist only knows about falling. Standing against a wall getting
  // nowhere has to be noticed too, or the loop just changes shape.
  // No toys: since stage A widened their sight to 230, one sees this wall
  // and charges into him, and the knock-back counted as progress. This
  // check is about the wall, so the wall is all there is.
  // Three tiles before the first block stack, found in the map rather than
  // typed: stage C moved every wall, and at the old column he now walked
  // into a gap, which made this a check about gaps.
  const firstBlock = LEVEL.map[14].indexOf('#');
  reset(); clear(); enemies.forEach(e => e.alive = false);
  player.x = (firstBlock - 3) * TILE; player.y = 14 * TILE - 6; player.bestX = player.x; hint = null;
  keys.right = true; step(60 * 14); clear();
  rec('assist', 'standing still getting nowhere earns a reminder', !!hint,
      hint ? `after 14s against a wall: "${hint.text}"` : 'nothing said in 14s');
  rec('assist', 'and the reminder suits a wall as well as a gap',
      hint && !hint.text.includes('GAP'), hint ? `"${hint.text}"` : 'none');

  // --------------------------------------------------------------- pickups --
  // A key on the floor: the map is read row by row, so since stage C the
  // first key in the list is the one up on a shelf.
  const floorKey = () => pickups.find(p => p.y >= 14 * TILE);
  reset(); clear(); player.wind = 30;
  player.x = floorKey().x - 2; player.y = floorY - player.h; step(3);
  rec('pickup', 'a spare key winds you back up', player.wind > 30 && floorKey().taken, `wind=${player.wind}`);
  reset(); clear(); player.wind = 100;
  player.x = floorKey().x - 2; player.y = floorY - player.h; step(3);
  rec('pickup', 'and never goes over full', player.wind === 100 && floorKey().taken, `wind=${player.wind}`);

  reset(); clear();
  const beforeX = 28 * TILE + 2; player.x = beforeX; player.y = floorY - 10; player.vx = 0; step(1);
  rec('physics', 'overlapping a tile does not teleport you sideways', near(player.x, beforeX, 2),
      `x ${beforeX} -> ${Math.round(player.x)}`);

  // The toys put away: since round 3 the shelf soldier starts at col 110,
  // beside the run-down toy at 109 (his patrol, cols 106-110, crosses it in
  // play either way), and his touch on the first frame took the gun back.
  reset(); clear(); enemies.forEach(e => { e.alive = false; });
  player.x = rescues[0].x - 2; player.y = rescues[0].y + 4; step(3);
  rec('pickup', 'winding up the wound-down toy gives the spread gun',
      rescues[0].freed && player.spread > 0 && stats.rescued === 1, `spread=${player.spread.toFixed(1)}s`);
  bullets.length = 0; player.cool = 0; keys.fire = true; step(2); clear();
  rec('pickup', 'the spread gun fires three shots', bullets.length === 3, `${bullets.length} bullets`);
  // It used to last ten seconds and survive a collapse; since stage B
  // (decision 6) it lasts until you are hit - so time takes nothing, and
  // a hit, the one that collapses you included, takes it.
  player.invuln = 1e9; step(15 * 60);         // nothing may hit him while time is what is tested
  const outlived = player.spread > 0;
  player.invuln = 0; player.wind = 25;
  ebullets.push({ x: cx(player), y: cy(player), w: 5, h: 5, vx: 0, vy: 0, life: 1 }); step(2); step(90);
  rec('pickup', 'the spread gun outlasts its old ten seconds, and a hit takes it',
      outlived && player.spread === 0, `still held after 15s: ${outlived}; after the hit: ${player.spread > 0 ? 'held' : 'gone'}`);

  // ------------------------------------------------------------ finishing --
  // The guards are stopped first: since stage C the toy box stays shut while
  // they are going, and test-challenge.js checks that rule. These are about
  // the box's own trigger.
  const unguard = () => enemies.forEach(e => { if (e.guard) e.alive = false; });
  reset(); clear(); unguard();
  player.x = spawn.goal.x + 10; player.y = floorY - player.h; step(2);
  rec('finish', 'walking into the toy box clears the level', state === 'clear', `state=${state}`);

  // the soft-lock: hopping past the exit must still finish, and must not strand you
  reset(); clear(); unguard();
  standAtX(spawn.goal.x - 170); keys.right = true; keys.jump = true; keys.fire = false;
  for (let i = 0; i < 180 && state === 'play'; i++) update(1 / 60);
  clear();
  rec('finish', 'hopping into the exit still clears the level', state === 'clear',
      `state=${state}, x=${Math.round(player.x)}, exit at ${spawn.goal.x}-${spawn.goal.x + spawn.goal.w}`);

  reset(); clear();
  const wallCol = COLS - 2;
  rec('finish', 'there is a wall past the exit so nobody can be stranded',
      tileAt(wallCol, 12) === '#', `col ${wallCol} row 12 = "${tileAt(wallCol, 12)}"`);

  // ------------------------------------------------- can it be played at all --
  {
    const r = playBot(180, { jump: 'smart', fire: true });
    rec('playthrough', 'a bot can finish the level', r.cleared,
        `${Math.round(r.far)}/${WORLD_W}px in ${r.secs.toFixed(0)}s, collapses ${r.deaths}` +
        (r.stuckAt !== null ? `, stalled near x=${Math.round(r.stuckAt)}` : ''));
  }
  // Holding jump forever gives a fixed hopping rhythm, and if that rhythm
  // lands in a gap it does so every time. A person would let go; this proves
  // the quiet assist gets even someone who never does out of the loop - as
  // far as the guarded toy box. It used to ask him to FINISH: since stage C
  // the box needs its guards stopped, and the gun aims itself only while he
  // stands, which a player holding every button never does.
  // Since the desk (room plan, stage R3a) it gets him as far as the climb:
  // a climb starts on a fresh press of jump (decision 6), which a player who
  // never lets go never makes. So the game must tell him, at the foot of it,
  // to press - and then hold (REVIEW-L1-R8, S1: the hint names both).
  {
    const r = playBot(120, { jump: 'always', fire: true });
    const foot = Math.min(...LEVEL.map.map(row => row.indexOf('H')).filter(c => c >= 0)) - 1;
    rec('playthrough', 'holding every button down gets you to the desk, and you are told to press and hold to climb',
        r.far >= foot * TILE - 10 && r.hints.some(h => /CLIMB/.test(h) && /PRESS/.test(h) && /HOLD/.test(h)),
        `${Math.round(r.far)}/${WORLD_W}px in ${r.secs.toFixed(0)}s (the climb starts at col ${foot + 1}); ` +
        `said: ${r.hints.map(h => '"' + h + '"').join(', ') || 'nothing'}; collapses ${r.deaths}`);
  }
  // "And finish it without dying" was here. It held while the level could
  // not be lost; since stage C this crude bot, which stops to shoot but
  // never dodges, collapses two to four times, and that is the level
  // working. The fair bar is the careful bot in test-challenge.js.
  const fair = playBot(180, { jump: 'smart', fire: true });

  // Measure resistance, not length: a level gets longer by adding columns, but
  // it only gets harder if something actually costs the player time.
  // It sat at about 1.0 while nothing slowed a running player down. Stage A
  // added hit-stagger among other things (CHALLENGE-PLAN.md), and this bot read
  // 1.09 after stage A. The level's shape is stage C's; this check is here to stop
  // it getting worse.
  const sprint = (spawn.goal.x / 190);
  const ratio = fair.secs / sprint;
  rec('playthrough', 'the level is no quicker than simply running its length', ratio >= 0.99,
      `${fair.secs.toFixed(1)}s against a ${sprint.toFixed(1)}s flat sprint (ratio ${ratio.toFixed(2)}; ` +
      `see the comment here)`);

  // Ignoring the gun used to be possible, and this check only pinned down
  // that it was not free. Since stage C it costs the level: the guards at
  // the toy box have to be stopped.
  const noShots = playBot(90, { jump: 'smart', fire: false });
  rec('playthrough', 'ignoring the gun costs you the level',
      !noShots.cleared && fair.cleared,
      `no-fire run: cleared ${noShots.cleared}, collapses ${noShots.deaths} ` +
      `(firing run: ${fair.deaths} collapses)`);

  // ----------------------------------------------- the atlas reaches the screen
  // EVERY character that carries an `anim`, not just the one that broke.
  //
  // Round 4 split `mouseArt` out of the bottom of `rustyArt` and took
  // `a.advance(artDt)` with it; the rusty soldier showed one frozen pose per
  // clip for a whole commit through 182 green checks, because every check
  // that looked at him drove `a.set`/`a.advance` itself or read `anim.name`
  // rather than `anim.pose()`. `test-rusty.js` has the strong form of this
  // (six distinct march drawings); this is the weak, generic form, and it
  // extends to the fourth and fifth characters by doing nothing.
  //
  // THE TRAP, which is easy to fall into and would make this pass forever:
  // the cull calls `anim.set(restClip(e), true)` with force on every
  // off-screen enemy on every tick, so a culled toy is reset to frame zero
  // and advanced one tick for ever and its pose never changes. A check that
  // measured culled enemies would report every healthy character as frozen,
  // or - once someone "fixed" that by loosening it - would pass for ever.
  // So each character is measured only over the frames it was actually
  // drawn, with the camera parked on it.
  // MEASURED WITHIN EACH CLIP, which is the whole difficulty. The obvious
  // form of this check - "the pose takes more than one value" - is VACUOUS,
  // and I wrote it and watched it pass before measuring it. With
  // `a.advance` stripped out the rusty soldier still reports FOUR distinct
  // poses across 200 frames, because `a.set` changes the clip and `pose()`
  // returns whatever frame the clip is parked on: idle1, march1, wind1,
  // shoot1. A frozen character moving between four frozen clips clears any
  // bar of that shape. So the question has to be asked per clip - does THIS
  // clip's drawing change while it is the one playing - and only of clips
  // seen for at least as long as they are declared to be.
  reset();
  const kinds = [...new Set(enemies.filter(e => e.anim).map(e => e.kind))];
  const stuck = [], fine = [];
  for (const kind of kinds) {
    reset();
    const e = enemies.find(x => x.kind === kind && x.anim);
    player.x = e.x - 110; player.y = e.y; player.vx = player.vy = 0; player.invuln = 1e9;
    const seen = {};             // clip -> { frames, poses:Set }
    for (let i = 0; i < 240; i++) {
      const held = tick(1 / 60);
      draw();
      afterDraw(1 / 60, held);
      // Only while it is on camera. THE TRAP: the cull calls
      // `anim.set(restClip(e), true)` with force on every off-screen enemy
      // every tick, so a culled toy is reset to frame zero and advanced one
      // tick for ever and its pose never changes. Measuring culled frames
      // would report every healthy character as frozen - and the natural
      // "fix" for that is to loosen the check until it passes for ever.
      if (e.x + e.w >= cam.x - 40 && e.x <= cam.x + W + 40) {
        const c = e.anim.name;
        (seen[c] = seen[c] || { frames: 0, poses: new Set() });
        seen[c].frames++; seen[c].poses.add(e.anim.pose());
      }
    }
    const judged = Object.entries(seen).filter(([c, v]) =>
      e.anim.clips[c] && e.anim.clips[c].frames.length >= 2 &&
      v.frames >= e.anim.clips[c].frames.length);
    const bad = judged.filter(([, v]) => v.poses.size < 2);
    const report = `${kind}: ` + judged.map(([c, v]) =>
      `${c} ${v.poses.size}/${e.anim.clips[c].frames.length} drawings in ${v.frames}f`).join(', ');
    if (!judged.length || bad.length) stuck.push(report || `${kind}: no clip seen long enough`);
    else fine.push(report);
  }
  rec('anim', 'every character advances the clip it is PLAYING, on screen',
      stuck.length === 0 && kinds.length > 0,
      (stuck.length ? 'STUCK - ' + stuck.join(' | ') + ' ;; ' : '') +
      `${kinds.length} animated kinds - ${fine.join(' | ')}`);

  // --------------------------------------------------------------- the seam --
  // THE CORPSE IS PART OF THE CHARACTER. Round 4 put the mouse's dead
  // drawing onto its living palette and round 5 did the jack's, and both
  // times the fault was found by opening a screenshot rather than by a
  // check - because every palette check in this project reads a baked atlas
  // and the fallen and tipping drawings are `fillRect` in game.js.
  //
  // So it lives here, over every kind at once, rather than three times in
  // three character suites. A character added later is covered the day it
  // gets a corpse, which is the point: the mouse and the jack each had to
  // be caught by eye first, and the rusty soldier is still waiting.
  //
  // Read off the real canvas, because the question is what the player sees.
  // `ctx` is a const in game.js, so this borrows the real one under an
  // identity transform; the live frame repaints over it on the next tick.
  const SHEETS = { t: Rusty, r: Mouse, s: Jack };
  const NAMES = { t: 'rusty soldier', r: 'wind-up mouse', s: 'jack-in-the-box' };
  const hex = (px, i) =>
    '#' + [px[i], px[i + 1], px[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');
  const seamRows = [];
  for (const kind of ['t', 'r', 's']) {
    const sh = SHEETS[kind].sheet;
    const fw = sh.frame.w, fh = sh.frame.h;
    const scratch = Pose.canvas(fw, fh), sx = scratch.getContext('2d');
    const living = new Set();
    for (const name of sh.names) {
      // The hit twins are the same drawing flashed white; their extra tones
      // are not part of the character's palette and would let a corpse pass
      // on a colour the living toy only ever wears for four frames.
      if (/Hit$/.test(name)) continue;
      sx.clearRect(0, 0, fw, fh);
      sx.drawImage(sh.canvas, sh.index[name] * fw, 0, fw, fh, 0, 0, fw, fh);
      const px = sx.getImageData(0, 0, fw, fh).data;
      for (let i = 0; i < px.length; i += 4) if (px[i + 3] >= 250) living.add(hex(px, i));
    }
    const dead = new Set();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, 90, 48);
    drawFallen(kind, 4, 24, false);
    drawTipping(kind, 48, 20, false);
    const dpx = ctx.getImageData(0, 0, 90, 48).data;
    ctx.restore();
    for (let i = 0; i < dpx.length; i += 4) if (dpx[i + 3] >= 250) dead.add(hex(dpx, i));
    const orphan = [...dead].filter(c => !living.has(c));
    seamRows.push({ kind, dead: dead.size, orphan });
  }
  // ---- and whether you can SEE it once it is down --------------------
  // `drawFallen`s own comment says a toy that dies by becoming invisible
  // is the fault this phase exists to fix. Round 6 built the instrument
  // for it three times, got three verdicts that each disagreed with a
  // screenshot, and shipped none of them:
  //
  // 1. By LUMA, because this project separates by value not hue. It
  //    called the mouse the worst corpse in the game - 6 luma off the
  //    commonest floor tone - and the mouse is the most legible of the
  //    three, a cool lavender mass on warm wood. Value-not-hue is a rule
  //    about which separations SURVIVE, not a claim that hue counts for
  //    nothing when it is really there.
  // 2. By CIE76 in Lab, which fixed that, against "the floor" sampled as
  //    the bottom rows of the opening frame. It reported the rusty
  //    soldier's FACE as camouflage. He does not die on the floor.
  // 3. Against the real pixels ringing each corpse, which is the right
  //    model - and it still failed all three, on the fact that every toy
  //    in this level dies against the same blue-grey wallpaper.
  //
  // THROWING THOSE AWAY WAS RIGHT AND STOPPING THERE WAS NOT. Three
  // instruments disagreeing with the same screenshot is evidence the
  // model was wrong, not that the question cannot be answered, and the
  // round named the missing piece itself in one word: MASS. A corpse
  // reads because a connected lump of it separates from what is behind
  // it - not because its average tone differs, and not because every
  // pixel does. A lit edge that deliberately matches the wallpaper, like
  // the jack's `box.light` at `jack.js:75-86`, costs nothing as long as
  // the dark mass under it holds.
  //
  // So: each pixel against the mean of its OWN background neighbourhood
  // (7x7, wider for a pixel deep inside a body; CIE76 in Lab, separated at
  // dE 12), then the largest 4-connected component of separated pixels,
  // which must be at least half the drawing. Measured where each enemy
  // actually spawns, every spawn of it, with the living toys cleared away
  // and from two cameras half a wallpaper stripe apart, the worse counting.
  //
  // The bar is not tuned to let the art through. Stage C's twelve corpses
  // score 60-87% (the jack 60% on its worse stripe, 72-87% on the better);
  // repainting the rusty soldier entirely in the wallpaper's own #3c3c58
  // takes him to 0-41%. Before stage C this read 52-79% and called the jack
  // the thin one at 52%, but that was measured with the living toy drawn
  // behind its own corpse, from one camera, and with every pixel more than
  // three in from a body's edge counted as not separating.
  const toLab = (r, g, b) => {
    const f = v => { v /= 255; v = v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92; return v * 100; };
    const R = f(r), G = f(g), B = f(b);
    let X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 95.047,
        Y = (R * 0.2126 + G * 0.7152 + B * 0.0722) / 100,
        Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 108.883;
    const k = v => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
    X = k(X); Y = k(Y); Z = k(Z);
    return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
  };
  const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const RW = 70, RH = 44;
  reset();
  const spawns = enemies.map(e => ({ kind: e.kind, x: Math.round(e.x), y: Math.round(e.y) }));
  const legRows = [];
  const measure = (sp, camX) => {
    reset();
    // The LIVING toys go first. The corpse lies where the toy was, so the toy
    // is not there behind it - and until stage C this drew every live toy
    // into the background, its own included, so each corpse was measured
    // against a copy of itself. It surfaced when the jack's lid got a brass
    // rim and two jack corpses "vanished" against their own living lids.
    enemies.forEach(e => { e.alive = false; });
    cam.x = camX;
    // Up on the desk (excitement round 2's mouse) the camera goes up with
    // it, as it does in play; on the floor it stays at 0, as it always was.
    cam.y = sp.y < 0 ? Math.round(sp.y) - 220 : 0;
    draw();
    const sxp = sp.x - Math.round(cam.x), syp = sp.y - Math.round(cam.y);
    const ox = Math.max(0, sxp - 6), oy = Math.max(0, syp - 20);
    const bg = ctx.getImageData(ox, oy, RW, RH).data;
    drawFallen(sp.kind, sxp, syp, false);
    const fg = ctx.getImageData(ox, oy, RW, RH).data;
    const own = new Uint8Array(RW * RH);
    const drawnPx = [];
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
      const i = (y * RW + x) * 4;
      if (bg[i] !== fg[i] || bg[i + 1] !== fg[i + 1] || bg[i + 2] !== fg[i + 2]) {
        own[y * RW + x] = 1; drawnPx.push([x, y]);
      }
    }
    if (!drawnPx.length) return { share: 0, drawn: 0 };
    const sep = new Uint8Array(RW * RH);
    for (const [x, y] of drawnPx) {
      const i = (y * RW + x) * 4;
      // Its own background neighbourhood: 7x7 first, wider until there is
      // some. A pixel deep inside a body has no background within three, and
      // used to be compared with nothing and counted as NOT separating - so
      // the thicker a body, the worse it scored, and the jack's 10x4 box
      // interior never counted at all. Now it is compared with the nearest
      // wall there is, like every other pixel.
      let r = 0, g = 0, b = 0, n = 0;
      for (let rad = 3; n === 0 && rad <= 12; rad++) {
        for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= RW || ny >= RH || own[ny * RW + nx]) continue;
          const j = (ny * RW + nx) * 4; r += bg[j]; g += bg[j + 1]; b += bg[j + 2]; n++;
        }
      }
      if (n && dE(toLab(fg[i], fg[i + 1], fg[i + 2]), toLab(r / n, g / n, b / n)) >= 12) sep[y * RW + x] = 1;
    }
    const seen = new Uint8Array(RW * RH);
    let mass = 0;
    for (let p = 0; p < RW * RH; p++) {
      if (!sep[p] || seen[p]) continue;
      const q = [p]; seen[p] = 1; let c = 0;
      while (q.length) {
        const u = q.pop(); c++;
        const ux = u % RW, uy = (u / RW) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = ux + dx, ny = uy + dy;
          if (nx < 0 || ny < 0 || nx >= RW || ny >= RH) continue;
          const v = ny * RW + nx;
          if (sep[v] && !seen[v]) { seen[v] = 1; q.push(v); }
        }
      }
      mass = Math.max(mass, c);
    }
    return { drawn: drawnPx.length, share: mass / drawnPx.length };
  };
  // AT TWO CAMERA POSITIONS, and the worse one counts. The wallpaper's
  // stripes scroll at a quarter of the camera, so a body lying still slides
  // across both stripes as the hero walks past it. Measured from one camera
  // only, a corpse passed or failed on which stripe that camera happened to
  // put behind it: the jack scored 72% on one and 45% on the other at the
  // same spot. 128px of camera is half a stripe period (64px at a quarter).
  for (const sp of spawns) {
    const c1 = Math.max(0, Math.min(WORLD_W - W, sp.x - 200));
    const c2 = c1 >= 128 ? c1 - 128 : c1 + 128;
    const a = measure(sp, c1), b = measure(sp, c2);
    const worse = a.share <= b.share ? a : b;
    legRows.push({ kind: sp.kind, x: sp.x, drawn: worse.drawn, share: worse.share });
  }
  const faint = legRows.filter(r => r.share < 0.5);
  const worst = legRows.reduce((a, r) => (r.share < a.share ? r : a));
  rec('seam', 'and a corpse presents one connected mass that separates from what is behind it',
      faint.length === 0,
      legRows.map(r => `${NAMES[r.kind]}@${r.x} ${(r.share * 100).toFixed(0)}%`).join(', ') +
      ` — worst is ${NAMES[worst.kind]} at ${(worst.share * 100).toFixed(0)}% of ${worst.drawn} drawn pixels` +
      (faint.length ? ` — VANISHING: ${faint.map(r => `${NAMES[r.kind]}@${r.x}`).join(', ')}` : ''));
  reset();

  const broken = seamRows.filter(r => r.orphan.length);
  rec('seam', 'every toy keeps its own colours when it dies',
      seamRows.every(r => r.dead > 0) && !broken.length,
      seamRows.map(r => `${NAMES[r.kind]} ${r.dead - r.orphan.length}/${r.dead}`).join(', ') +
      (broken.length
        ? ` — ${NAMES[broken[0].kind]} dies into colours its living atlas does not contain: ` +
          broken[0].orphan.slice(0, 8).join(' ')
        : ''));

  // ------------------------------------------------- the showcase, honestly --
  // EVERY CLIP A CHARACTER DECLARES HAS TO APPEAR IN ITS `clipList`,
  // because `soldier.html` drives entirely off that list and promises the
  // contact sheet shows every frame at once. This has now gone wrong
  // twice, both times with the newest work in the character: phase 1 left
  // the hero's three rifle bridges off and the showcase laid out 42 of 46
  // poses; round 6 left his `cheer` off - eight lines under the comment
  // describing the first one - and it laid out 70 of 75.
  //
  // Over all five characters, so the sixth one is covered the day it is
  // written rather than the round after somebody notices.
  const CAST = { soldier: Soldier, 'rusty soldier': Rusty, mouse: Mouse, jack: Jack, 'rescue toy': Rescue };
  const listGaps = [];
  for (const who of Object.keys(CAST)) {
    const c = CAST[who];
    const listed = new Set((c.clipList || []).map(e => e.key));
    for (const name of Object.keys(c.clips)) if (!listed.has(name)) listGaps.push(`${who}.${name}`);
  }
  const posesShown = Object.keys(CAST).reduce((n, who) => {
    const c = CAST[who], seen = new Set();
    for (const e of c.clipList || []) for (const [p] of c.clips[e.key].frames) seen.add(p);
    return n + seen.size;
  }, 0);
  const posesOwned = Object.keys(CAST).reduce((n, who) =>
    n + Object.keys(CAST[who].poses).filter(p => !/Hit$/.test(p)).length, 0);
  // AND THE POSE NUMBERS HAVE TO MATCH, which the first version printed
  // and did not assert. A pose that belongs to no clip at all is reachable
  // from nothing, so the clip-coverage clause above has nothing to say
  // about it - the showcase would lay out 158 of 159 and every check would
  // be green. Printing a number next to a claim it does not test is how
  // the last two of these got through.
  const orphanPoses = posesOwned - posesShown;
  rec('showcase', 'every clip a character owns is on the list the showcase draws',
      listGaps.length === 0 && posesShown === posesOwned,
      `${posesShown} poses reachable through clipList across ${Object.keys(CAST).length} characters, ` +
      `${posesOwned} owned` + (listGaps.length ? ` — MISSING: ${listGaps.join(', ')}` : '') +
      (orphanPoses ? ` — ${orphanPoses} pose(s) belong to no clip and the showcase cannot draw them` : ''));

  // ------------------------------------------------------------ the cheer --
  // It was built, passed everything, and could not be SEEN: the clear
  // screen painted a 78% dark panel over it. Nothing guarded that, so
  // putting the panel back would have been silent. Two things are asserted
  // here - that the clip plays at all when the level is cleared, and that
  // the hero on screen is brighter than the dimming alone would leave him.
  // Cleared for real, at the toy box (stage D made the clear screen a
  // sequence: he hops into the box and the dim comes in after), and played
  // to the end of it - the frame a player looks at.
  // Under a test key: cleared for real, this wrote a 0.07 s clear as the
  // player's own best (REVIEW-L1-R8, S4). Put back after the check.
  const keepBestKey = BEST_KEY; BEST_KEY = 'ts-test-best';
  reset();
  enemies.forEach(e => { e.alive = false; });
  { const g = spawn.goal; player.x = g.x - 30; player.y = g.y + g.h - player.h; }
  for (let i = 0; i < 90 && state !== 'clear'; i++) { keys.right = true; update(1 / 60); }
  keys.right = false;
  while (outro && outro.t < OUTRO.panel) outroStep(1 / 60);
  outroSkip();
  for (let i = 0; i < 20; i++) { const h = tick(1 / 60); draw(); afterDraw(1 / 60, h); }
  const cheering = state === 'clear' && art.anim.name === 'cheer';
  try { localStorage.removeItem('ts-test-best'); } catch (e) { /* blocked */ }
  BEST_KEY = keepBestKey;
  // HIS PIXELS, NOT THE PATCH HE STANDS IN. The first version of this took
  // the brightest pixel in a 40x40 box around him and compared it against
  // the same box with only the dimming over it. The box contains the
  // clear screen's white heading, which is luma 255 in both, so the check
  // stayed green with the panel put back to 0.78 AND the second blit
  // deleted - the whole fault it was written to guard. Measuring a region
  // that contains something else bright is the same error as measuring a
  // column band that contains the body.
  //
  // So: draw the clear screen twice with the hero in two places. The
  // heading, the panel and the room are identical in both frames; only he
  // moves. The pixels that differ at his first position ARE him, and
  // nothing else can be.
  const box = { x: Math.max(0, Math.min(W - 36, Math.round(player.x - cam.x) - 2)),
                y: Math.max(0, Math.min(H - 40, Math.round(player.y) - 2)) };
  const frameA = ctx.getImageData(box.x, box.y, 36, 40).data;
  const home = player.x;
  player.x = home + 140;
  draw(); afterDraw(0, true);
  const frameB = ctx.getImageData(box.x, box.y, 36, 40).data;
  player.x = home;
  const luma = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  let his = 0, brightest = 0;
  for (let i = 0; i < frameA.length; i += 4) {
    if (Math.abs(luma(frameA, i) - luma(frameB, i)) < 12) continue;   // not him
    his++;
    brightest = Math.max(brightest, luma(frameA, i));
  }
  // And the bar is ABSOLUTE, because the fault is that he is dim, not that
  // he is absent. A 0.60 panel caps anything under it at 40% of its own
  // value, so the hero's lit tin - luma 230 in the atlas - cannot exceed
  // 92 through the dimming, and 51 through the 0.78 panel the round
  // shipped. Drawn over the panel he keeps all 230.
  rec('cheer', 'the hero cheers on the clear screen, over the dimming rather than under it',
      cheering && his >= 40 && brightest >= 140,
      `clip '${art.anim.name}'; ${his} pixels are his alone (the same frame with him moved ` +
      `140px differs there), and his brightest is luma ${brightest.toFixed(0)} — under the ` +
      `0.60 panel he could not exceed 92, under the 0.78 the round shipped, 51`);

  // AND THERE IS ONLY ONE OF HIM. `draw()` translates the world by
  // `Fx.offset()`; the blit above does not, so without the offset the
  // panel's copy of him lands 3px from the world's and the clear screen
  // shows two heroes. `state` never returns to 'play' and `Fx.update`
  // stops with it, so the offset freezes there rather than settling - it
  // is permanent, not a flicker.
  //
  // This was fixed in 6b and nothing checked it: `runTests()` was 74/74
  // with the fix reverted, four lines from the check written to close the
  // first half of the same bug. Which is the exact standard the comment
  // above sets, missed in the act of setting it.
  //
  // His ROW SPAN is the statistic. One hero spans 35 rows wherever the
  // shake puts him; two heroes 3px apart span 38.
  //
  // MEASURED BY MOVING HIM, not by brightness - and the first version of
  // this check got that wrong and was vacuous because of it. It took rows
  // whose luma cleared 120, and the duplicate is the DIM copy: the world's
  // hero under a 0.60 panel cannot exceed 92, so the threshold saw only
  // the bright blit and reported 35 rows whether or not the second copy
  // was there. It passed with the fix reverted. That is the same mistake
  // as the column band and the 40x40 patch, a third time in one round:
  // an instrument pointed at a region rather than at the thing.
  //
  // The move-140 trick does not care how bright a copy is. Both copies are
  // his, so both move, so both show up in the difference.
  const spanOf = () => {
    const bx3 = Math.max(0, Math.min(W - 72, Math.round(player.x - cam.x) - 16));
    const here = ctx.getImageData(bx3, 0, 72, H).data;
    const was = player.x;
    player.x = was + 140;
    draw(); afterDraw(0, true);
    const gone = ctx.getImageData(bx3, 0, 72, H).data;
    player.x = was;
    draw(); afterDraw(0, true);
    let top = -1, bot = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < 72; x++) {
      const i = (y * 72 + x) * 4;
      if (Math.abs(luma(here, i) - luma(gone, i)) < 12) continue;
      if (top < 0) top = y;
      bot = y;
    }
    return bot - top + 1;
  };
  draw(); afterDraw(0, true);
  const calmRows = spanOf();
  Fx.shake(2.5, 0.40, 0, 1);
  if (Fx.update) Fx.update(1 / 60);
  draw(); afterDraw(0, true);
  const shookRows = spanOf();
  const shookBy = Fx.offset();
  // AND THE SHAKE HAS TO HAVE HAPPENED. This check was written as the
  // answer to three vacuous checks in two rounds, and shipped vacuous in
  // the one direction I had not thought to break: it PRINTED the frozen
  // offset and did not assert it, so with `Fx.shake` stubbed to a no-op
  // the two spans agreed at (0, 0) and the check passed, reporting the
  // number that disproved it. A fourth time, in the instrument built to
  // end it, and the tell was the same every time - a number in the detail
  // line that no clause reads.
  rec('cheer', 'and a shake frozen at the goal does not leave two of him on the screen',
      (shookBy.x !== 0 || shookBy.y !== 0) && shookRows === calmRows,
      `he spans ${calmRows} rows with no shake and ${shookRows} with one frozen at ` +
      `(${shookBy.x}, ${shookBy.y}) — a second copy 3px off the first adds those 3 rows` +
      (shookBy.x === 0 && shookBy.y === 0 ? ' — AND NO SHAKE WAS IN FLIGHT, so this proved nothing' : ''));
  reset();

  // ------------------------------------------------- wind runs down (Q1) --
  // Excitement round 8, behind its switch (the suite holds it off; these
  // checks set it on). Every toy put to sleep, so nothing shoots or walks
  // into him, and each check asserts where he is before it reads the wind.
  // The figures are the plan's (Q1's), written here as numbers, not read
  // from the game's constants: a check that read DRAIN passed with it at 2.
  {
    const keepDrain = settings.drain;
    const asleep = () => { reset(); clear(); enemies.forEach(e => e.alive = false); };
    const atStart = () => { standAtX(spawn.start.x); player.vx = player.vy = 0; step(2); };
    try {
      // The rate, and the switch: 10 s standing at the start, from 80.
      settings.drain = true; asleep(); atStart(); player.wind = 80; const d0 = stats.drained; step(600);
      const on = { wind: player.wind, drained: stats.drained - d0, up: player.down <= 0 && !player.climb };
      settings.drain = false; asleep(); atStart(); player.wind = 80; step(600);
      const off = { wind: player.wind, drained: stats.drained };
      rec('drain', 'wind runs down 1 a second while he is up, and not at all with the switch off',
          on.up && near(on.wind, 70, 0.05) && near(on.drained, 10, 0.05) && off.wind === 80 && off.drained === 0,
          `on: 80 -> ${on.wind.toFixed(3)} in 10 s (counted ${on.drained.toFixed(3)}); off: 80 -> ${off.wind}`);

      // The floor: from 30, 20 s leaves him at DRAIN_FLOOR, up, no collapse.
      settings.drain = true; asleep(); atStart(); player.wind = 30; const deaths0 = stats.deaths; step(1200);
      rec('drain', 'the drain alone stops at 25 and never collapses him',
          player.wind === 25 && player.down <= 0 && stats.deaths === deaths0,
          `30 -> ${player.wind} in 20 s; down ${player.down.toFixed(2)}; collapses ${stats.deaths - deaths0}`);

      // The pauses: on a climb, sunk in the cushion, while down.
      const pauses = {};
      {
        asleep();
        // The foot of a leg: an H with something to stand on under it.
        let leg = null;
        for (let r = -UPPER; r < ROWS && !leg; r++) for (let c = 0; c < COLS && !leg; c++)
          if (tileAt(c, r) === 'H' && !'H.'.includes(tileAt(c, r + 1))) leg = { c, r };
        if (!leg) throw new Error('test setup: no foot of a leg');
        player.x = leg.c * TILE + TILE / 2 - player.w / 2; player.y = (leg.r + 1) * TILE - player.h; grace = 0; step(2);
        if (!climbAt(player)) throw new Error('test setup: not at the leg');
        player.wind = 80; keys.jump = true; let held = 0;
        for (let i = 0; i < 30; i++) { step(1); if (player.climb) held++; }
        clear();
        pauses.climb = held === 30 && player.wind === 80; pauses.climbD = `climbing ${held}/30 frames, wind ${player.wind}`;
      }
      {
        asleep();
        let u = null;
        for (let r = -UPPER; r < ROWS && !u; r++) for (let c = 0; c < COLS && !u; c++) if (tileAt(c, r) === 'u' && tileAt(c - 1, r) === 'u' && tileAt(c + 1, r) === 'u') u = { c, r };
        if (!u) throw new Error('test setup: no cushion');
        player.x = u.c * TILE + TILE / 2 - player.w / 2; player.y = u.r * TILE - player.h; player.vy = 0; grace = 0; step(2);
        player.wind = 80; let sunk = 0;
        for (let i = 0; i < 60; i++) { step(1); if (onCushion(player)) sunk++; }
        pauses.cushion = sunk === 60 && player.wind === 80; pauses.cushionD = `sunk ${sunk}/60 frames, wind ${player.wind}`;
      }
      {
        asleep(); atStart(); player.wind = 60; player.down = 1; step(30);
        pauses.down = player.down > 0 && player.wind === 60; pauses.downD = `down ${player.down.toFixed(2)}, wind ${player.wind}`;
      }
      rec('drain', 'it does not run on a climb, sunk in the cushion, or while he is down',
          pauses.climb && pauses.cushion && pauses.down, `${pauses.climbD}; ${pauses.cushionD}; ${pauses.downD}`);

      // Keys are the only wind-up (round 10c, Fahad): a toy stopped gives
      // nothing, far or close, low or high, switch on or off - and so no
      // click or turn of the key on the bar. (Rounds 8-10b: +8, +14 close,
      // up to 75.)
      const killAt = (dx, w, sw) => {
        settings.drain = sw; asleep(); atStart(); player.wind = w;
        const e = enemies.find(o => o.kind === 't');
        e.alive = true; e.x = cx(player) + dx - e.w / 2; e.y = player.y + player.h - e.h;
        ratchet.shown = -1; ratchetWind();            // the bar shows w, as it would on screen
        const w0 = player.wind, c0 = ratchet.clicks; kill(e, player.x); for (let i = 0; i < 30; i++) { stats.time += 1 / 60; ratchetWind(); }
        return { d: player.wind - w0, clicks: ratchet.clicks - c0 };
      };
      const kw = [killAt(200, 50, true), killAt(40, 50, true), killAt(40, 70, true), killAt(40, 95, true), killAt(40, 50, false)];
      rec('drain', 'a toy stopped gives no wind and no click of the key, far or close, at 50, 70 or 95, switch on or off: keys alone wind him',
          kw.every(k => k.d === 0 && k.clicks === 0),
          kw.map(k => `+${k.d} (${k.clicks} clicks)`).join(', '));

      // The bar (REVIEW-EX-R8 m1): a hit at 25.3 leaves him up at 0.3, and
      // the bar must not read empty while he stands.
      {
        settings.drain = true; asleep(); atStart(); player.wind = 25.3; player.invuln = 0;
        unwind(25); ratchet.shown = -1; const bar = ratchetWind();
        rec('drain', 'a hit that leaves a fraction of wind leaves him up, and the bar above 0%',
            player.down <= 0 && player.wind > 0 && bar >= 1, `wind ${player.wind.toFixed(2)}, down ${player.down}, bar ${bar}%`);
      }

      // The blink (REVIEW-EX-R8 m3): respawned at a flag with 50, he still
      // has 50 when the blink ends, and the drain runs again after it.
      {
        settings.drain = true; asleep();
        spawn.at = 0; spawn.wind = 50; respawn(); grace = 0; step(1);
        const blink0 = player.fresh; let n = 0;
        while (player.fresh > 0 && n < 200) { step(1); n++; }
        const atEnd = player.wind; step(60);
        rec('drain', 'the drain rests through the respawn blink: a flag\'s 50 is 50 when he can be touched',
            blink0 > 0 && n >= 60 && atEnd === 50 && player.wind < 50 && player.down <= 0,
            `blink ${(n / 60).toFixed(2)} s, wind ${atEnd} at its end, ${player.wind.toFixed(2)} a second later`);
      }

      // A key still gives KEY_WIND.
      settings.drain = true; asleep(); atStart();
      const p = pickups[0];
      if (!p) throw new Error('test setup: no key');
      p.taken = false; player.wind = 40;
      player.x = p.x + p.w / 2 - player.w / 2; player.y = p.y + p.h - player.h; player.vx = player.vy = 0; grace = 0;
      step(1);
      rec('drain', 'a key still gives 50 with wind running down',
          p.taken && near(player.wind, 90, 0.05), `taken ${p.taken}; 40 -> ${player.wind.toFixed(3)}`);

      // THE DRAIN HELD ON THE BAR (round 10b, taste call 15): the fill turns
      // its held colour only when the drain's own slide brings him to 25, and
      // goes the moment the wind moves; never for a hit that lands on 25,
      // never with the switch off. Read from the HUD itself after a paint.
      {
        const held = () => { paintHud(); const b = hudEl && hudEl.querySelector('.wind i'); return b ? b.classList.contains('held') : 'NO HUD'; };
        const up = () => player.down <= 0 && !player.climb;
        // What it LOOKS like, not just its class (REVIEW-EX-R10B m3): the
        // plan's slate blue, flat, no gradient left over.
        const looks = () => { paintHud(); const b = hudEl && hudEl.querySelector('.wind i'); if (!b) return 'NO HUD'; const cs = getComputedStyle(b); return cs.backgroundColor + ' / ' + cs.backgroundImage; };
        // 30 to 25 takes 5 s of drain: held within a frame of arriving.
        settings.drain = true; asleep(); atStart(); player.wind = 30; player.invuln = 0;
        let n = 0, before = false;
        while (player.wind > 25 + 1e-6 && n < 400) { if (held() === true) before = true; step(1); n++; }
        const slid = { at: n, held: held(), wind: player.wind, up: up(), before };
        step(60); const stays = held(), look = looks();
        // A kill leaves it on (round 10c: a toy stopped gives no wind, so the
        // drain still holds him; until then a kill's +8 cleared it).
        const e = enemies.find(o => o.kind === 't'); e.alive = true; e.x = cx(player) + 200; e.y = player.y + player.h - e.h;
        kill(e, player.x); const afterKill = held();
        // ...a second on, still held; then a hit from 25 clears it.
        n = 0; while (player.wind > 25 + 1e-6 && n < 600) { step(1); n++; }
        step(60); const again = held();
        player.invuln = 0; unwind(25); const afterHit = held();
        // A hit from 50 to 25 does not turn it on.
        asleep(); atStart(); player.wind = 50; player.invuln = 0; step(1); unwind(player.wind - 25); step(1);
        const hitTo25 = { held: held(), wind: player.wind };
        // Switched off: from 30, 6 s, never on; and held at 25, switching it
        // off takes the colour away on the next paint.
        settings.drain = false; asleep(); atStart(); player.wind = 30; let offEver = false;
        for (let i = 0; i < 360; i++) { step(1); if (held() === true) offEver = true; }
        settings.drain = true; asleep(); atStart(); player.wind = 26; player.invuln = 0;
        n = 0; while (player.wind > 25 + 1e-6 && n < 200) { step(1); n++; }
        const heldThen = held(); settings.drain = false; if (held() === true) offEver = true; step(1); if (held() === true) offEver = true;
        if (heldThen !== true) offEver = 'never held at 25';
        // A key (+50) clears it too (m5).
        settings.drain = true; asleep(); atStart(); player.wind = 26; player.invuln = 0;
        n = 0; while (player.wind > 25 + 1e-6 && n < 200) { step(1); n++; }
        const beforeKey = held(), p = pickups[0];
        if (!p) throw new Error('test setup: no key');
        p.taken = false; player.x = p.x + p.w / 2 - player.w / 2; player.y = p.y + p.h - player.h; player.vx = player.vy = 0; grace = 0; step(1);
        const afterKey = { held: held(), taken: p.taken };
        rec('drain-held', 'the bar turns its held colour when the drain brings him to 25, keeps it there, in slate blue, keeps it through a kill (no wind from toys), and loses it to a key, a hit or the switch going off; a hit onto 25 never shows it, nor does the switch off',
            slid.held === true && !slid.before && slid.up && near(slid.wind, 25, 1e-6) && slid.at >= 290 && slid.at <= 310 && stays === true && look === 'rgb(168, 189, 224) / none' &&
            beforeKey === true && afterKey.taken && afterKey.held === false &&
            afterKill === true && again === true && afterHit === false && hitTo25.held === false && near(hitTo25.wind, 25, 1e-6) && offEver === false,
            `slid to ${slid.wind.toFixed(3)} in ${slid.at} frames, held ${slid.held} (before ${slid.before}), a second on ${stays}, looks ${look}; after a kill ${afterKill}, back ${again}, ` +
            `after a hit ${afterHit}; a hit 50 to ${hitTo25.wind.toFixed(2)}: ${hitTo25.held}; switch off ever ${offEver}; a key: ${beforeKey} -> ${afterKey.held} (taken ${afterKey.taken})`);
      }

      // ROUND 12 (REVIEW-EX-R12 S6, review 10b m4): switched off and on again
      // by its own switch while held, with the wind still on 25, the bar is
      // held again at once; not if the wind moved while it was off, and not
      // after a hit onto 25 that the drain didn't make.
      {
        const held = () => { paintHud(); const b = hudEl && hudEl.querySelector('.wind i'); return b ? b.classList.contains('held') : 'NO HUD'; };
        const sw = switches.find(s => s.id === 'drain'), kept = localStorage.getItem('ts-sw-drain');
        const toHeld = () => { settings.drain = true; asleep(); atStart(); player.wind = 26; player.invuln = 0; let n = 0; while (player.wind > 25 + 1e-6 && n < 200) { step(1); n++; } return held(); };
        const r = {};
        try {
          r.held0 = toHeld(); toggleSwitch(sw); r.off = held(); toggleSwitch(sw); r.back = held(); step(30); r.stays = held();
          toHeld(); toggleSwitch(sw); step(1); player.wind = 50; step(1); player.wind = 25; toggleSwitch(sw); r.moved = held();
          settings.drain = true; asleep(); atStart(); player.wind = 50; player.invuln = 0; step(1); unwind(player.wind - 25);
          toggleSwitch(sw); toggleSwitch(sw); r.hit = held(); r.hitWind = player.wind;
        } finally { settings.drain = true; if (kept === null) localStorage.removeItem('ts-sw-drain'); else localStorage.setItem('ts-sw-drain', kept); paintSwitch(sw); }
        rec('drain-held', 'S6: switched off and on again while held on 25, the bar is held again at once and stays; not if the wind moved while it was off, nor after a hit onto 25',
            r.held0 === true && r.off === false && r.back === true && r.stays === true && r.moved === false && r.hit === false && near(r.hitWind, 25, 1e-6),
            `held ${r.held0}; off ${r.off}; on again ${r.back}, half a second on ${r.stays}; moved while off, then on: ${r.moved}; a hit onto ${r.hitWind}, off and on: ${r.hit}`);
      }

      // THE QUARTER NOTCH (round 10c, Fahad): a fixed mark at a quarter of
      // the bar, where the drain stops - level 1 only, drain on only. Read
      // from the HUD after a paint: where it sits, what it looks like, and
      // when it is there. 25% and level 1 are the plan's, as numbers.
      {
        const keepLevel = LEVEL_NO;
        const look = () => {
          paintHud(); const q = hudEl && hudEl.querySelector('.wind .quarter'), bar = hudEl && hudEl.querySelector('.wind');
          if (!q || !bar) return { shown: 'NO HUD' };
          const cs = getComputedStyle(q), shown = cs.display !== 'none' && !q.hidden;
          const b = bar.getBoundingClientRect(), r = q.getBoundingClientRect(), bw = parseFloat(getComputedStyle(bar).borderLeftWidth) || 0;
          const inner = b.width - 2 * bw, cream = r.left + r.width - (b.left + bw);   // the cream column's left, from the bar's inside
          return { shown, at: +(cream / inner * 100).toFixed(1), px: Math.round(cream), want: Math.round(inner * 0.25), colours: cs.backgroundColor + ' / ' + cs.boxShadow };
        };
        let on, off, lv2, back;
        try {
          settings.drain = true; LEVEL_NO = 1; asleep(); atStart(); player.wind = 60; on = look();
          settings.drain = false; off = look();
          settings.drain = true; LEVEL_NO = 2; lv2 = look();
          LEVEL_NO = 1; back = look();
        } finally { LEVEL_NO = keepLevel; }
        rec('notch', 'the wind bar has a fixed notch at a quarter, dark then cream, in level 1 with the drain on; none with the drain off, none in level 2',
            on.shown === true && Math.abs(on.px - on.want) <= 1 && /rgb\(28, 26, 38\)/.test(on.colours) && /rgb\(244, 234, 210\)/.test(on.colours) &&
            off.shown === false && lv2.shown === false && back.shown === true,
            `on: shown ${on.shown} at ${on.at}% (${on.px} px, a quarter is ${on.want}), ${on.colours}; drain off: ${off.shown}; level 2: ${lv2.shown}; back: ${back.shown}`);
      }
    } finally { settings.drain = keepDrain; clear(); reset(); }
  }

  // ------------------------------------------------- the chain (round 10) --
  // Excitement round 10 (P7): a toy stopped within 2.0 s of the last links
  // to it. The figures are the plan's, as numbers. Kills are made with the
  // game's own kill(), the clock moved by hand, every toy asleep.
  {
    const realKill = Sfx.killToy, links = [];
    try {
      reset(); clear(); enemies.forEach(e => e.alive = false); standAtX(spawn.start.x); step(2);
      Sfx.killToy = function (link) { links.push(link); return realKill.apply(this, arguments); };
      const e = enemies[0];
      const k = () => { e.alive = true; kill(e, player.x); };
      const hud = () => { paintHud(); const n = hudEl && hudEl.querySelector('.chain'); return n ? n.textContent : 'NO HUD'; };
      k(); stats.time += 1.9; k(); stats.time += 1.9; k();
      const three = { chain: stats.chain, c3: stats.chains3, hud: hud() };
      stats.time += 2.1; const after = hud();
      k(); const broke = stats.chain;
      stats.time += 0.5; k(); const two = stats.chain;
      player.invuln = 0; player.fresh = 0; player.wind = 10; unwind(25); const downed = { down: player.down > 0, chain: stats.chain };
      stats.time += 0.5; k(); const fresh = stats.chain;
      // And down by a fall into a gap, the other collapse (REVIEW-EX-R10 M1).
      for (let i = 0; i < 300 && (player.down > 0 || player.fresh > 0); i++) step(1);   // back on his feet first
      k(); stats.time += 0.5; k(); const before = stats.chain, dFall = stats.deaths;
      player.x = gapAfter(spawn.checks[1].flagX / TILE) * TILE + 4; player.y = 14 * TILE; player.vx = player.vy = 0; player.invuln = 0; player.fresh = 0;
      let fellDown = 0; for (let i = 0; i < 200 && stats.deaths === dFall; i++) { step(1); if (player.down > 0) fellDown = player.down; }
      const fell = { deaths: stats.deaths - dFall, chain: stats.chain, before, down: +fellDown.toFixed(2) };
      rec('chain', 'three kills 1.9 s apart make x3 (one chains3, "\u00d73" on the HUD, gone 2.1 s on); 2.1 s apart starts again at 1; going down, by a hit or by a fall into a gap, starts it again; the kill sound is given each link',
          three.chain === 3 && three.c3 === 1 && three.hud === '\u00d73' && after === '' && broke === 1 && two === 2 &&
          downed.down && downed.chain === 0 && fresh === 1 && fell.before === 2 && fell.deaths === 1 && fell.chain === 0 &&
          stats.chainBest === 3 && links.join(',') === '1,2,3,1,2,1,1,2',
          `x${three.chain}, chains3 ${three.c3}, HUD "${three.hud}", 2.1 s later "${after}"; after a 2.1 s gap ${broke}, then ${two}; ` +
          `down ${downed.down}, chain ${downed.chain}, next kill ${fresh}; into a gap at x${fell.before}: collapses +${fell.deaths}, chain ${fell.chain}; best ${stats.chainBest}; links ${links.join(',')}`);
    } finally { Sfx.killToy = realKill; clear(); reset(); paintHud(); }
  }

  reset(); clear();
  const bestAfter = (() => { try { return localStorage.getItem('ts-best-1'); } catch (e) { return 'blocked'; } })();
  rec('best', 'the suite leaves the player\'s own best as it found it', bestAfter === bestBefore,
      `before ${JSON.stringify(bestBefore)}, after ${JSON.stringify(bestAfter)}`);
  Sfx.muted = wasMuted;
  const pass = out.filter(o => o.pass).length;
  return { passed: pass, of: out.length, failures: out.filter(o => !o.pass),
           lines: out.map(o => (o.pass ? 'PASS ' : 'FAIL ') + '[' + o.area + '] ' + o.name + ' — ' + o.detail) };
}

// A crude player. Not meant to play well - only to prove the level can be
// finished, and to try the input habits a real person actually has.
// SEEDED (LEVEL1-REPORT parking lot; it failed about one full run in ten,
// in three rounds running): the game's random numbers are replaced for the
// run, from opts.seed (1 unless given), and put back, as test-challenge.js's
// bots do. A pass or a fail now means the same thing every time.
function playBot(maxSecs, opts = {}) {
  const rnd = Math.random;
  let sd = (opts.seed || 1) | 0;
  Math.random = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { return playBotRun(maxSecs, opts); } finally { Math.random = rnd; }
}
function playBotRun(maxSecs, opts) {
  const jumpMode = opts.jump || 'smart', firing = opts.fire !== false, gaveUp = new Set();
  reset();
  const startDeaths = 0;
  keys.left = keys.right = keys.jump = keys.fire = false;
  let far = 0, lastProgress = 0, stuckAt = null, t = 0, deathsSeen = 0, sawHint = null, hints = [];
  // Since stage C the gun points itself only while he stands, so a firing
  // bot stops on the ground for a toy the gun can see, as a person would -
  // except the one holding every button, which by definition never lets go.
  const stops = firing && jumpMode !== 'always';
  let stood = 0;
  // Since stage B the gun is a spring: holding fire empties it and it only
  // rewinds with the button up. A firing bot lets go when it clicks empty
  // and holds again once it is full - the habit the game's own hint asks
  // for - except with a toy in its sights, when it holds again at half a
  // spring. Holding an empty trigger for ever is the walker, not this bot.
  // The half-spring exception (excitement round 2), as a person facing a toy
  // fires with what is wound: with the spring at 12 a full rewind is 3.6 s,
  // and this bot, which fires at nothing on the walk from a flag, arrived
  // empty at the jacks and waited there. REVIEW-EX-R2 §4.3 measured the old
  // rule with no help, seeds 1-9: it cleared 1 of 9; on 5 it stalled at
  // col 250 after one or two collapses, and 3 ended at col 302 uncleared
  // after 94-96 s. The rule as it is cleared 9 of 9, 45.4-45.9 s.
  let reload = false, climbPress = false, cushionTick = 0;
  const tileAhead = (px, dy) => tileAt(Math.floor(px / TILE), Math.floor((player.y + player.h + dy) / TILE));
  // Solid by the game's rule, so a book in a pile is a step to jump like a block.
  // At his shins and at his chest: a book that sticks out over a slot too low
  // to get into is a step as much as a block is (REVIEW-DESK-1, finding 5).
  const solidAhead = () => [6, 26].some(d => solidTile(tileAt(Math.floor((player.x + player.w + 3) / TILE), Math.floor((player.y + player.h - d) / TILE))));
  // Solid by the game's own rule: a hole is anything you cannot stand on. It
  // read '#' alone, so the ruler set flush into the desk looked like a gap and
  // every bot jumped it - onto the pins it is there to throw you over.
  // Anything he can stand on, shelf-like ones included: the chair's seat, given its own letter in
  // stage R3b, read as a hole, and every bot jumped clean past the cable.
  const gapAhead = () => { const ch = tileAhead(player.x + player.w + 16, 6); return !solidTile(ch) && !shelfTile(ch); };
  // A tack, or a thumb pin on the desk.
  const pinAt = ch => ch === '^';
  const tackAhead = () => pinAt(tileAhead(player.x + player.w + 12, -4)) || pinAt(tileAhead(player.x + player.w + 12, 1));
  const toyAhead = () => enemies.some(e => e.alive && e.x > player.x && e.x - player.x < 70 && Math.abs(e.y - player.y) < 40);
  // A loose pencil just ahead on the same floor: try to jump it, as anyone would.
  const pencilAhead = () => rollers.some(r => r.x > player.x && r.x - (player.x + player.w) < 40 && Math.abs(r.y + r.h - (player.y + player.h)) < 20);

  while (t < maxSecs && state === 'play') {
    // At most 6s on one sighting, so a toy it cannot hit does not hold it for ever.
    // Standing: on the ground OR within coyote time - onGround alone flickers
    // off every other frame while he stands, so the bot acted on half of them
    // (the challenge bots learned this in review 2).
    const grounded = player.onGround || player.coyote > 0;
    const seen = stops && grounded ? aimTarget() : null;
    const tg = seen && stood < 6 && !gaveUp.has(seen) ? seen : null;
    if (seen) stood += 1 / 60; else stood = 0;
    // A toy it stood at six seconds and gave up on, it does not turn back for:
    // it used to lose sight walking on, turn round for it, see it again and
    // hop there for good (REVIEW-L1-R8, N1; seed 37).
    if (seen && stood >= 6) gaveUp.add(seen);
    keys.right = !tg; keys.left = false;
    // A toy it has run past, still going and in reach behind it: turn round
    // for it, as a person at a shut toy box would.
    // Only on the same stretch of floor: across a gap it turned for the
    // mouse on the far lip and stood there pressing back towards the hole.
    let turning = false;
    const sameFloor = e => { const a = Math.floor(Math.min(cx(e), cx(player)) / TILE), z = Math.floor(Math.max(cx(e), cx(player)) / TILE);
      for (let c = a; c <= z; c++) if (tileAt(c, GROUND_ROW) !== '#') return false; return true; };
    if (stops && grounded && !seen) {
      const behind = enemies.find(e => e.alive && !sealed(e) && !gaveUp.has(e) && Math.sign(cx(e) - cx(player)) === -player.facing &&
        Math.abs(cx(e) - cx(player)) < AIM_RANGE && Math.abs(cy(e) - cy(player)) < 60 &&
        clearShot(cx(player), cy(player) - 2, cx(e), cy(e)) && sameFloor(e));
      if (behind) { keys.right = false; keys[cx(behind) > cx(player) ? 'right' : 'left'] = true; turning = true; }
    }
    if (tg && Math.sign(cx(tg) - cx(player)) !== player.facing) keys[cx(tg) > cx(player) ? 'right' : 'left'] = true;
    if (player.spring <= 0) reload = true; else if (player.spring >= SPRING || (tg && player.spring >= SPRING / 2)) reload = false;
    keys.fire = firing && !reload;
    keys.jump = jumpMode === 'always' ? true
              : jumpMode === 'never' ? false
              // Only while it is heading right: its jump rule looks to its right, and
              // turned round for a toy behind it with a block ahead, it jumped on the
              // frame it should have stood and aimed - and turned and hopped at col 250
              // for good (about 1 run in 10, seen 2026-12-11).
              : keys.right && !turning && (solidAhead() || gapAhead() || tackAhead() || toyAhead() || pencilAhead());
    // THE CLIMBING HABIT (stage R3a), every bot alike: standing on something
    // climbable that goes up, press jump - a fresh press, so it lets go a
    // frame between tries - and once climbing, hold it to the top.
    if (jumpMode !== 'always') {           // holding every button never lets go to grab
      const crun = climbAt(player);
      if (player.climb) { keys.left = keys.right = keys.fire = false; keys.jump = true; }
      else if (crun && (player.onGround || player.coyote > 0) && player.y + player.h > crun.topY + 4) {
        keys.left = keys.right = keys.fire = false; keys.jump = !climbPress;
      }
      climbPress = keys.jump;
    }
    // ON A PENCIL (Fahad, 2026-12-11): it rocks you, and walking does nothing,
    // so jump off it, forward - letting go first: a jump held onto it is spent.
    if (player.onRoller) { keys.fire = false; keys.right = true; keys.left = false; keys.jump = !player.rollHeld; }
    // THE CUSHION (Fahad, 2026-12-11): sunk in it, a held direction goes
    // nowhere, so tap it - pressed three frames in eight, two presses well
    // inside the game's TAP2.
    if (onCushion(player) && keys.right) { keys.right = (cushionTick % 8) < 3; keys.jump = false; }
    cushionTick++;
    update(1 / 60); t += 1 / 60;
    if (hint && !sawHint) sawHint = hint.text;
    if (hint && !hints.includes(hint.text)) hints.push(hint.text);
    if (opts.noAssist) trouble.assist = false;      // prove the level, not the safety net
    if (player.x > far) { far = player.x; lastProgress = t; }
    // a respawn sends you backwards; that is not the same as being stuck
    if (stats.deaths > deathsSeen) { deathsSeen = stats.deaths; lastProgress = t; }
    if (t - lastProgress > 6 && stuckAt === null) stuckAt = far;
    if (t - lastProgress > 12) break;
  }
  keys.left = keys.right = keys.jump = keys.fire = false;
  return { cleared: state === 'clear', far, secs: t, deaths: stats.deaths, rescues: stats.rescues, stuckAt, sawHint, hints };
}
