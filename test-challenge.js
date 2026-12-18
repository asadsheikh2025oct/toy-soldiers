// ============================================================================
//  test-challenge.js - can the game be lost? (CHALLENGE-PLAN.md, stages A-C)
//
//  Three bots, and none of them is the verdict. A bot is a region standing
//  in for a player - phase 3's first rule - so they only set a floor and a
//  ceiling: the walker who never fires must be stopped, the sprayer who
//  holds fire and runs must be hurt, and the careful bot who stops and
//  shoots must always get through, or the level is unfair rather than hard.
//  Whether any of it is FUN is Fahad's hands at the gate.
//
//  Every bot reports its own preconditions - the second rule - because a
//  walker that "fails" by getting stuck on a shelf proves nothing about the
//  enemies: how far it got, how many toys saw it, how many shots were fired
//  at it, and whether it stalled.
//
//  THERE IS NO GAME OVER. A collapse sends you back to the last checkpoint
//  and you go again, so with unlimited time every bot finishes eventually.
//  "Lost" here means what it can mean in this game: COLLAPSED before the
//  exit. "Cleared" for the careful bot means reached the exit inside the
//  time budget, without stalling.
//
//  Every run is seeded (Math.random is replaced for the run and put back),
//  so a failure is the same failure on the next run.
// ============================================================================

// WIND RUNS DOWN (excitement round 8) is a switch, on by default. Every
// check here but [drain] measures the level as it was, so the suite holds
// the switch off while it runs and puts back what it found. The scorecard's
// bots (botsOnly) play whatever the caller set.
function runChallengeTests() {
  if (runChallengeTests.botsOnly) return runChallengeTestsAsWas();
  const keep = settings.drain, keepBoss = settings.boss; settings.drain = false; settings.boss = false;   // round 11: the carousel off, as the drain
  try { return runChallengeTestsAsWas(); } finally { settings.drain = keep; settings.boss = keepBoss; }
}
function runChallengeTestsAsWas() {
  const out = [];
  const rec = (area, name, pass, detail) => out.push({ area, name, pass, detail });
  const SEEDS = [1, 2, 3, 4, 5, 6];
  const wasMuted = Sfx.muted; Sfx.muted = true;
  const clear = () => { keys.left = keys.right = keys.jump = keys.fire = false; };

  const seeded = seed => () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };

  // The jump rule playBot in test-game.js uses: walls, gaps, tacks and a toy
  // in the way. Copied rather than shared because that function also drives
  // the inputs, and these bots drive them differently.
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
  const wantsJump = () => solidAhead() || gapAhead() || tackAhead() || toyAhead() || pencilAhead();

  // THE CAREFUL BOT'S EYES. A toy it should stop for: alive, not behind a
  // shut lid, inside the hero's aim and with a clear line. It reads the same
  // aimAt() the gun does, so "the bot thinks it can hit it" and "the gun
  // will point at it" cannot disagree.
  const target = () => {
    const e = aimTarget();
    return e ? { x: cx(e) - cx(player), e } : null;
  };
  // A shut jack ahead and level with him: walk in until it can see him, then
  // wait for the lid rather than walking under it.
  const shutJackAhead = () => enemies.find(e => e.alive && e.kind === 's' && sealed(e) &&
    cx(e) > cx(player) && cx(e) - cx(player) < FIRE_RANGE * 0.85 && Math.abs(cy(e) - cy(player)) < 60);

  // THE DODGE RULE (round 4, as changed once and frozen: the plan's method
  // decision). A shot is a threat if it would meet his box within a second
  // with him going on as he is (`run`: his run this frame, or standing). He
  // jumps it only if a full jump started now, carried on that run, keeps his
  // box clear of it until it has passed, the landing included - frame by
  // frame against the shot's own speed and height, so it holds for every
  // speed of shot. A jump that clears it but would land in a hole or on a
  // pin is declined, and counted by column.
  //
  // Round 4's review fixed the code to match the rule (S1, N2): the arc is
  // the game's own, stepped at 1/60 s as update() steps it (gravity, then
  // the move: 58 px at the top, not the smooth 61.6), and a jump whose head
  // would meet a solid tile on the way up is no full jump, so no dodge
  // (under the bookcase, cols 294-301, the first code "dodged" by rising
  // 0 px and 24 px, and was hit).
  const ARC = (() => { const a = [0]; let vy = -JUMP, y = 0; for (let k = 1; k <= 60; k++) { vy = Math.min(vy + GRAV / 60, TERMINAL_VY); y += vy / 60; a.push(y < 0 && a[k - 1] >= 0 && (k === 1 || a[k - 1] > 0) ? -y : 0); } return a; })();
  const LAND = ARC.findIndex((r, k) => k > 0 && r === 0);                   // frames to land, on level ground
  const dodgeRule = (o = {}) => {
    const declined = [];
    const meets = (b, at) => {
      for (let k = 1; k <= 60; k++) {
        const x = b.x + b.vx * k / 60, y = b.y + b.vy * k / 60;
        if (blocksShot(x, y)) return false;                      // as the game ends a shot
        const p = at(k);
        if (x < p.x + player.w && x + b.w > p.x && y < p.y + player.h && y + b.h > p.y) return true;
      }
      return false;
    };
    const standing = run => k => ({ x: player.x + run * k / 60, y: player.y });
    const jumping = run => k => ({ x: player.x + run * k / 60, y: player.y - ARC[k] });
    // A solid tile over his head on any rising frame: no full jump here.
    const ceiling = run => {
      for (let k = 1; k < LAND && ARC[k] > ARC[k - 1]; k++) {
        const x = player.x + run * k / 60, top = player.y - ARC[k];
        for (const px of [x + 1, x + player.w - 1]) if (solidTile(tileAt(Math.floor(px / TILE), Math.floor(top / TILE)))) return true;
      }
      return false;
    };
    const badLanding = run => {
      const x = player.x + run * LAND / 60, feet = player.y + player.h;
      return [x + 2, x + player.w - 2].some(px => {
        const c = Math.floor(px / TILE), under = tileAt(c, Math.floor((feet + 2) / TILE));
        return (!solidTile(under) && !shelfTile(under)) || under === '^' || tileAt(c, Math.floor((feet - 4) / TILE)) === '^';
      });
    };
    // Whether to jump now. `o.no` switches one test off, for the check's
    // own breaks only: 'clear', 'land' or 'ceiling'.
    const now = (run, t) => {
      let go = false;
      for (const b of ebullets) {
        if (b.life <= 0 || b.seeAt == null || t < b.seeAt || !meets(b, standing(run))) continue;
        if (o.no !== 'clear' && meets(b, jumping(run))) continue;   // a jump now wouldn't clear it: not yet, or not at all
        if (o.no !== 'ceiling' && ceiling(run)) continue;           // no jump to be had here
        if (o.no !== 'land' && badLanding(run)) { if (!b.declined) { b.declined = true; declined.push(Math.floor(cx(player) / TILE)); } continue; }
        go = true;
      }
      return go;
    };
    return { declined, now, ceiling };
  };

  // One run. `kind` is 'walker' (never fires), 'sprayer' (holds fire and
  // right) or 'careful' (stops for every toy it can shoot).
  function run(kind, seed, maxSecs = 120) {
    const reacts = kind === 'person';
    if (reacts) kind = 'careful';
    const rnd = Math.random;
    Math.random = seeded(seed);
    const firedAt = { n: 0, offScreen: 0 };
    const seen = new Set();
    let pushes = 0;
    const realFire = fireAt, realUnwind = unwind;
    try {
      reset(); clear(); state = 'play';
      // Every enemy shot, counted as it is fired, with the toy firing it
      // checked against the screen the player is looking at on that frame.
      // A toy wholly outside the camera is a shot from off screen.
      // eslint-disable-next-line no-global-assign
      fireAt = function (e, ...rest) {
        firedAt.n++;
        if (e.x + e.w < cam.x || e.x > cam.x + W) firedAt.offScreen++;
        const n0 = ebullets.length, r = realFire.call(this, e, ...rest);
        // THE DODGE (round 4, A2): each shot
        // noted as it leaves, with the moment the bot may act on it - at
        // once for the careful bot, 0.2-0.4 s after for the person bot,
        // drawn from a generator of the dodge's own.
        for (let i = n0; i < ebullets.length; i++) ebullets[i].seeAt = t + (reacts ? 0.2 + 0.2 * dodgeRnd() : 0);
        return r;
      };
      let t = 0, far = 0, lastProgress = 0, deathsSeen = 0, wait = 0, firstDeathX = null, wsum = 0, frames = 0;
      // THE SPRING (stage B). Both firing bots let go when the gun clicks
      // empty and hold off until it is full again - the sprayer because a
      // bot that held an empty trigger for ever would be the walker with
      // extra steps, not a player; the careful bot because that is the
      // decision the spring asks for.
      let reload = false, empties = 0, wasEmpty = false, climbPress = false, cushionTick = 0;
      // TWO CAREFUL BOTS (review 2, finding 7). 'careful' stops on the very
      // frame a toy becomes hittable: the ceiling of playing the gun well,
      // and the bot gate B compares the sprayer with. 'person' is the same
      // policy taking 0.2-0.4s to act on each new toy - drawn from its own
      // generator, seeded per run, so the game's random numbers are untouched
      // - running and jumping on meanwhile, as a person still reacting would.
      // It is the FAIR bar: it must clear every seed. The instant bot alone
      // made all six seeds one run, identical to the tenth of a second.
      const botRnd = seeded(seed * 7919 + 13), dodgeRnd = seeded(seed * 104729 + 7);
      const rule = dodgeRule(), declined = rule.declined, dodgeNow = run => rule.now(run, t);
      let dodge = 0, dodges = 0, held = null, full = 0;
      let lastSeen = null, sawAt = 0, react = 0;
      // THE CAROUSEL (round 11, R11c): the person bot's wait into each front
      // window, from a generator of its own, so no other draw moves.
      const bossRnd = seeded(seed * 31337 + 5);
      let bossWasOpen = false, bossOpenAt = 0, bossWait = 0, bossHitsSeen = 0;
      // Wind lost to hits, read at the one place it is taken: unwind().
      // Split by source: a tack calls unwind with no fromX, a toy (its
      // bullet or its body) with one. "Hurt by the toys" is the measure;
      // a tack is the level, not the enemies.
      // Round 12 (R3): also the part taken before the guard line, where the
      // guards start less 200 px (the line `heldAtBox` uses), with him read
      // where he stood when hit.
      let hurt = 0, byToys = 0, byToysPre = 0;
      const guardLine = Math.min(...enemies.filter(e => e.guard).map(e => e.x)) - 200;
      // eslint-disable-next-line no-global-assign
      unwind = function (...a) {
        const w = player.wind, x = player.x; const r = realUnwind.apply(this, a);
        const lost = Math.max(0, w - player.wind); hurt += lost;
        if (a[1] != null) { byToys += lost; if (x < guardLine) byToysPre += lost; }
        return r;
      };
      while (t < maxSecs && state === 'play') {
        clear();
        // It only stops ON THE GROUND. Letting go of right in mid-jump to
        // shoot dropped the first version into the same gap 185 times.
        // On the ground OR within coyote time: onGround alone flickers off every
        // other frame while standing, so it used to act on half of them (review 2).
        const careful = kind === 'careful' && (player.onGround || player.coyote > 0);
        if (player.spring <= 0) reload = true; else if (player.spring >= SPRING) reload = false;
        if (player.spring <= 0 && !wasEmpty) empties++;
        wasEmpty = player.spring <= 0;
        // THE CAROUSEL (round 11; rules R11a-c in the plan's table, each only
        // while the boss is the bot's target). In the fight it is a target
        // within the gun's reach and line even when he faces away from it, so
        // the bot turns to it rather than walking on into it.
        const boss = careful ? enemies.find(e => e.kind === 'b' && bossOpen(e) && onScreen(e)) : null;
        let bossT = null;
        if (boss) {
          const at = aimPoint(boss), dx = at.x - cx(player);
          if (Math.hypot(dx, at.y - cy(player)) <= AIM_RANGE && clearShot(cx(player), cy(player) - 2, at.x, at.y)) bossT = { x: dx, e: boss };
        }
        // R11d (asked of the coordinator before tuning, 2026-12-17): in the
        // fight and on screen but out of the gun's reach or line, it is still
        // the target, and the bot closes in on it until it is in reach.
        const bossOut = boss && !bossT ? { x: aimPoint(boss).x - cx(player), e: boss, far: true } : null;
        const seenT = careful ? (target() || bossT || bossOut) : null;
        if (seenT && seenT.e !== lastSeen) { lastSeen = seenT.e; sawAt = t; react = reacts ? 0.2 + 0.2 * botRnd() : 0; }
        // (Round 11: the carousel in its fight stays the seen toy through his
        // jumps, or the person bot's reaction restarts on every landing and a
        // bot hopping against the back wall never turns to it.)
        if (!seenT && !(lastSeen && lastSeen.kind === 'b' && lastSeen.alive && bossOpen(lastSeen) && onScreen(lastSeen))) lastSeen = null;
        const tg = seenT && t - sawAt >= react ? seenT : null;
        const jack = careful ? shutJackAhead() : null;
        const atBoss = tg && tg.e.kind === 'b' && !tg.far;
        if (tg && tg.far) { keys[tg.x > 0 ? 'right' : 'left'] = true; keys.jump = tg.x > 0 && wantsJump(); }
        // R11c: fire only if a shot fired now would reach the spider up, in
        // front and not flinching - at once (careful), or 0.2-0.4 s into each
        // such window (person, a new draw each window). On the ground, in the
        // air and in a dodge alike, once the carousel is the toy it has seen.
        const bossSeen = kind === 'careful' && lastSeen && lastSeen.kind === 'b' && bossOpen(lastSeen) && onScreen(lastSeen) && t - sawAt >= react ? lastSeen : null;
        let bossFire = false, bossFar = true;
        if (bossSeen) {
          const at = aimPoint(bossSeen), dx = at.x - cx(player);
          bossFar = !(Math.hypot(dx, at.y - cy(player)) <= AIM_RANGE && clearShot(cx(player), cy(player) - 2, at.x, at.y));
          // Its near edge and its middle both: a shot meets the edge first.
          // The person bot reacts only to a spider it can see: up (REVIEW-EX-R11
          // F1, the coordinator's decision of 2026-12-17). Timed from a shot's
          // arrival alone, its window opened ~0.45 s before an unwarned pop-up,
          // and 3 of its 7 hits went into the closed hatch.
          const fly = Math.hypot(dx, at.y - cy(player)) / 470, edge = Math.max(0, fly - (Carousel.sbox.w / 2 + 3) / 470);
          const open = !bossFar && spiderOpenAt(bossSeen, edge) && spiderOpenAt(bossSeen, fly) && (!reacts || bossSeen.up);
          if (open && !bossWasOpen) { bossOpenAt = t; bossWait = reacts ? 0.2 + 0.2 * bossRnd() : 0; }
          bossWasOpen = open;
          bossFire = open && t - bossOpenAt >= bossWait - 1e-9;
        } else bossWasOpen = false;
        // R11a: under a ceiling (no full jump to be had), walk away from the
        // carousel until there is one, then stop.
        // Tested here and 8 px nearer the carousel, so the step he takes to
        // turn back to it does not put him under it again.
        const roofAt = dx => { const x0 = player.x; player.x += dx; try { return rule.ceiling(0); } finally { player.x = x0; } };
        const roofed = atBoss && (player.onGround || player.coyote > 0) && (roofAt(0) || roofAt(Math.sign(tg.x) * 8));
        if (tg && tg.far) {
          // closing in (R11d): nothing else this frame
        } else if (roofed) {
          keys[tg.x > 0 ? 'left' : 'right'] = true;
        } else if (tg && (wait < 6 || atBoss)) {                  // R11b: no wait cap at the boss
          keys.fire = !reload && (!atBoss || bossFire); wait += 1 / 60;
          if (Math.sign(tg.x) !== player.facing && tg.x !== 0) keys[tg.x > 0 ? 'right' : 'left'] = true;
        } else if (jack && wait < 6 && cx(jack) - cx(player) < FIRE_RANGE * 0.85) {
          wait += 1 / 60;                                     // stand and let it open
        } else {
          keys.right = true;
          keys.fire = kind === 'sprayer' && !reload;
          keys.jump = wantsJump();
          if (!tg && !jack) wait = 0;
        }
        // R11d in the air too: while the carousel in its fight is the seen
        // toy, a jump carries him on towards it (if it is out of reach) or
        // nowhere, with no hop at a wall; not the policy's run to the right.
        if (!careful && bossSeen) {
          const dx = aimPoint(bossSeen).x - cx(player);
          keys.left = bossFar && dx < 0; keys.right = bossFar && dx > 0; keys.jump = false; keys.fire = !reload && bossFire;
        }
        // THE DODGE (round 4, A2): careful and person, on the ground, jump a
        // shot by the rule above, and hold it 0.3 s - a full jump. In the
        // air, nothing. Walker and sprayer never dodge.
        // He keeps the run and the fire key he had when the dodge began: the
        // first rule let the careful policy's in-the-air branch take over,
        // which lets go of fire and runs right (round 4's report).
        if (kind === 'careful') {
          if (dodge <= 0 && (player.onGround || player.coyote > 0) && !player.climb && dodgeNow(((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * RUN)) {
            dodge = 0.3; dodges++; held = { left: keys.left, right: keys.right, fire: keys.fire };
          }
          // (R11c holds through a dodge: at the carousel, fire only at an open spider.)
          if (dodge > 0) { keys.jump = true; keys.left = held.left; keys.right = held.right; keys.fire = bossSeen ? !reload && bossFire : held.fire && !reload; dodge -= 1 / 60; }
          // A JUMP IT HAS BUFFERED, IT JUMPS (round 4's review, S2; a bot
          // bug, fixed and logged). Landing with a jump still buffered from
          // the air, the policy used to let go of jump, so the game fired the
          // buffered jump and cut it at once to a 6 px hop (31-49 a run); a
          // gap met mid-hop then got no jump at all, and every person-bot
          // collapse logged at col 282 was a fall into the hole at 280-282
          // (cols 267 and 265-267 before layout C, excitement round 5).
          // A careful player who sees a pit holds the jump: so does the bot,
          // for 0.25 s from the landing, when a gap is ahead. Only then: held
          // on every buffered landing, it lost the careful bot in the second
          // duct (stuck at col 76, 74 collapses on every seed).
          if (player.onGround && player.jumpBuf > 0 && !keys.jump && !player.climb && gapAhead()) full = 0.25;
          if (full > 0) { keys.jump = true; full -= 1 / 60; }
        }
        // THE CLIMBING HABIT (stage R3a), every bot alike: standing on something
        // climbable that goes up, press jump - a fresh press, so it lets go a
        // frame between tries - and once climbing, hold it to the top.
        {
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
        // The scorecard's eyes (scorecard-ex.js): read-only, once a frame,
        // after the frame it reads. Absent, nothing changes.
        if (runChallengeTests.hook) runChallengeTests.hook(t);
        wsum += player.wind; frames++;                        // the mean wind (REVIEW-EX-R8 §3.5)
        trouble.assist = false;                               // the level, not the safety net
        for (const e of enemies) if (e.alive && (e.wind > 0 || e.gather > 0 || e.state === 'judder')) seen.add(e);
        if (player.x > far) { far = player.x; lastProgress = t; }
        if (stats.deaths > deathsSeen) {
          if (firstDeathX === null) firstDeathX = player.x;
          deathsSeen = stats.deaths; lastProgress = t;
        }
        // R11b, read here too: a hit on the spider is progress, as a collapse
        // is, so a long fight is not taken for a stall.
        const bb = enemies.find(e => e.kind === 'b');
        if (bb && bb.hits > bossHitsSeen) { bossHitsSeen = bb.hits; lastProgress = t; }
        if (t - lastProgress > 15) break;
      }
      return { kind, seed, cleared: state === 'clear', secs: t, deaths: stats.deaths, hurt, byToys, byToysPre, score: runScore(),
               far, stalled: state !== 'clear' && t < maxSecs, toysSaw: seen.size,
               firedAt: firedAt.n, offScreen: firedAt.offScreen, kills: stats.kills, firstDeathX, empties,
               keys: pickups.map(p => p.taken), dodges, declined, wmean: frames ? wsum / frames : 0 };
    } finally {
      Math.random = rnd;
      // eslint-disable-next-line no-global-assign
      fireAt = realFire;
      // eslint-disable-next-line no-global-assign
      unwind = realUnwind;
      clear();
      // A BOT'S CLEAR ENDS HERE (REVIEW-EX-R10 M2). Left at 'clear', the
      // page's own frames run the clear screen on, and 2.7 s later it keeps
      // the bot's run as the device's best: its time, its splits and its
      // marks, which are never lost. Back to play, with no clear screen, and
      // out of the toy box, or the next frame clears again. The result above
      // is already built; stats and the toys are left as they are, since the
      // scorecard reads them after this returns.
      if (state === 'clear') { state = 'play'; outro = null; player.x = spawn.start.x; player.y = spawn.start.y; player.vx = player.vy = 0; }
    }
  }

  // The bots alone, for the scorecard (scorecard-ex.js): no checks run.
  if (runChallengeTests.botsOnly) return { run, done() { Sfx.muted = wasMuted; clear(); reset(); } };

  const fmt = r => `seed ${r.seed}:${r.cleared ? 'cleared' : 'NOT cleared'} in ${r.secs.toFixed(1)}s, ` +
    `collapses ${r.deaths}, wind lost ${Math.round(r.hurt)} (${Math.round(r.byToys)} to toys), ${r.kills} toys stopped, ` +
    `${r.toysSaw} toys telegraphed at it, ${r.firedAt} shots at it` + (r.stalled ? ', STALLED' : '') +
    `, reached x ${Math.round(r.far)}/${spawn.goal.x}`;

  // ------------------------------------------------ the rules, directly --
  // Each stage A rule on its own, before the bots play them all at once.
  const floorY = 15 * TILE;
  const calm = () => { reset(); clear(); enemies.forEach(e => e.alive = false); grace = 0; Fx.clear(); };
  const steps = n => { for (let i = 0; i < n; i++) update(1 / 60); };
  const shotAt = () => ebullets.push({ x: cx(player) - 2, y: cy(player) - 2, w: 4, h: 4, vx: 0, vy: 0, life: 1 });
  try {
    // A collapse costs: back at the checkpoint with the wind you had when
    // you touched it, not 100.
    {
      calm();
      const c = spawn.checks[0];
      player.x = c.x + 4; player.y = c.y + c.h - player.h - 2; player.vy = 0; player.wind = 50;
      steps(1);
      const at = spawn.at, kept = spawn.wind;
      player.invuln = 0; player.wind = 25; shotAt(); steps(2);
      const down = player.down > 0;
      steps(120);
      rec('rules', 'a collapse brings you back with the wind you had at the checkpoint, not 100',
          at === 0 && kept === 50 && down && player.down <= 0 && player.wind === 50,
          `touched checkpoint 0 (at ${at}) on ${kept}; collapsed ${down}; came back on ${player.wind}`);
    }
    // ...but a flag never holds less than half a wind (review 2, finding 1):
    // touched on 25, you come back on 50, not one hit from collapsing.
    {
      calm();
      const c = spawn.checks[spawn.checks.length - 1];
      player.x = c.x + 4; player.y = c.y + c.h - player.h - 2; player.vy = 0; player.wind = 25;
      steps(1);
      const kept = spawn.wind;
      player.invuln = 0; shotAt(); steps(2); const down = player.down > 0; steps(120);
      rec('rules', `a flag touched on 25 wind brings you back on ${FLAG_FLOOR}, not 25`,
          spawn.at === spawn.checks.length - 1 && kept === FLAG_FLOOR && down && player.down <= 0 && player.wind === FLAG_FLOOR,
          `touched the last flag on 25: it kept ${kept}; collapsed ${down}; came back on ${player.wind}`);
    }
    // THE LATER SOLDIERS' BURST (excitement round 3): a soldier from the
    // jacks on fires twice per wind, BURST_GAP apart, on one bearing; the
    // early ones once; and a hit between the two cancels the second. Each
    // soldier stood alone in front of him, 120 px off, with his cooldown
    // spent; shots counted at fireAt.
    {
      const realFire = fireAt, shots = [];
      const one = (pick, hitAt = null) => {
        calm(); shots.length = 0;
        const e = pick(); e.alive = true; e.cool = 0; e.hp = 9; e.home = Math.floor(e.x / TILE);
        // On whichever side he can see him from: the squad's wall at cols
        // 252-253 stands between col 251 and the first of them.
        player.y = e.y + e.h - player.h; player.vx = player.vy = 0; player.invuln = 99;
        player.x = e.x - 120; if (!clearShot(cx(e), cy(e), cx(player), cy(player))) player.x = e.x + 120;
        cam.x = Math.max(0, player.x - 200);
        let t = 0;
        for (let i = 0; i < 90; i++) {
          player.invuln = 99; player.wind = 100; steps(1); t += 1 / 60;
          if (hitAt !== null && shots.length === hitAt) { bullets.push({ x: cx(e) - 2, y: cy(e) - 2, w: 5, h: 3, vx: 1, vy: 0, life: 0.2, shot: { aimed: false, hit: false } }); hitAt = null; }
          if (shots.length >= 1 && t > shots[0].t + 0.6) break;
        }
        return { col: e.home, n: shots.length, gap: shots.length > 1 ? shots[1].t - shots[0].t : null };
      };
      let r;
      try {
        // eslint-disable-next-line no-global-assign
        fireAt = function (e, ...a) { shots.push({ t: stats.time }); return realFire.call(this, e, ...a); };
        const soldiers = () => enemies.filter(e => e.kind === 't');
        // "Later" by the map, not by BURST_FROM, so the check still reads
        // the right soldiers if the constant is wrong.
        const LATER = 200 * TILE;
        r = { early: one(() => soldiers().find(e => e.x < LATER && Math.abs(e.y + e.h - floorY) < 2)),
              late: one(() => soldiers().find(e => e.x >= LATER)),
              cut: one(() => soldiers().find(e => e.x >= LATER), 1),
              which: (reset(), soldiers().filter(e => e.burst).map(e => Math.floor(e.x / TILE)).join(' ')) };
      } finally {
        // eslint-disable-next-line no-global-assign
        fireAt = realFire; reset();
      }
      rec('burst', `the later soldiers fire two shots ${BURST_GAP} s apart per wind-up, the early ones one, and a hit between cancels the second`,
          r.early.n === 1 && r.late.n === 2 && Math.abs(r.late.gap - BURST_GAP) < 1.5 / 60 && r.cut.n === 1 && r.which === '257 263 305',
          `early (col ${r.early.col}): ${r.early.n} shot; late (col ${r.late.col}): ${r.late.n} shots ${r.late.gap === null ? '' : r.late.gap.toFixed(3) + ' s apart'}; hit after the first: ${r.cut.n}; bursting soldiers at cols ${r.which}`);
    }
    // THE BURST DOESN'T PUNISH THE DODGE THE EARLY SOLDIERS TEACH (round 4,
    // ex-r3's review S1). Each squad soldier alone, the hero standing on the
    // floor 150 px off on the side he can see; a full jump (held 40 frames)
    // started when the first shot is D px from his centre, D from 0 to 140
    // in 5s. The D's at which he is not hit must be the same with the burst
    // as with that soldier's single shot, and must be a real window (at
    // least 50 px of them). Round 3's same-bearing burst, 0.2 s apart, cut
    // 30-110 px to 30-70.
    {
      const realUnwind = unwind, sweep = (col, burst) => {
        let row = '';
        for (let D = 0; D <= 140; D += 5) {
          calm(); player.invuln = 0;
          const e = enemies.find(x => x.kind === 't' && Math.floor(x.x / TILE) === col); e.alive = true; e.cool = 0; e.hp = 9; e.burst = burst;
          player.y = e.y + e.h - player.h; player.vx = player.vy = 0; player.wind = 100;
          player.x = e.x - 150; if (!clearShot(cx(e), cy(e), cx(player), cy(player))) player.x = e.x + 150;
          cam.x = Math.max(0, player.x - 200);
          const before = ebullets.length; let first = null, jumpAt = -1, hits = 0;
          // eslint-disable-next-line no-global-assign
          unwind = function (...a) { hits++; return realUnwind.apply(this, a); };
          for (let i = 0; i < 90; i++) {
            keys.jump = jumpAt >= 0 && i - jumpAt < 40;
            player.wind = 100; update(1 / 60);
            if (!first && ebullets.length > before) first = ebullets[ebullets.length - 1];
            if (first && jumpAt < 0 && Math.abs(first.x + 2.5 - cx(player)) <= D) jumpAt = i;
          }
          row += hits ? 'x' : '.';
        }
        return row;
      };
      let got = [];
      try {
        reset();
        const squad = enemies.filter(e => e.kind === 't' && e.x >= 250 * TILE && e.x < 270 * TILE);
        got = squad.map(e => Math.floor(e.x / TILE)).map(col => ({ col, one: sweep(col, false), two: sweep(col, true) }));
      } finally {
        // eslint-disable-next-line no-global-assign
        unwind = realUnwind; clear(); reset();
      }
      const open = row => (row.match(/\./g) || []).length * 5;
      rec('burst', 'a full jump that dodges a squad soldier\'s single shot dodges his burst too, from the same distances',
          got.length === 2 && got.every(g => g.one === g.two && open(g.one) >= 50 && g.one.includes('x')),
          got.map(g => `col ${g.col}: one shot ${open(g.one)} px open, the burst ${open(g.two)} px${g.one === g.two ? ', the same D\'s' : ' DIFFERENT: ' + g.one + ' / ' + g.two}`).join('; '));
    }
    // NOTHING RUNS UNDER THE TITLE SCREEN. Two real frames half a second
    // apart, with the title still up and then without it. The clock used to
    // count under the title: a 30-second run cleared as "time 199.2s".
    // requestAnimationFrame is stubbed so the probe adds no second loop.
    {
      calm();
      const keep = started, raf = window.requestAnimationFrame;
      const probe = on => { started = on; const t0 = stats.time, g0 = grace; const now = last + 16;            // after the last frame the game saw, never before it
        frame(now); frame(now + 500); return { clock: stats.time - t0, grace: g0 - grace }; };
      let up, gone;
      try { window.requestAnimationFrame = () => 0; up = probe(false); gone = probe(true); }
      finally { window.requestAnimationFrame = raf; started = keep; }
      rec('rules', 'the clock and the grace do not run while the title screen is up',
          up.clock === 0 && up.grace === 0 && gone.clock > 0,
          `title up: clock +${up.clock.toFixed(3)}s, grace -${up.grace.toFixed(3)}s; title gone: clock +${gone.clock.toFixed(3)}s`);
    }
    // Grace ends on the first shot.
    {
      reset(); clear(); const g0 = grace; const n0 = bullets.length;
      keys.fire = true; steps(1); clear();
      rec('rules', 'the spawn grace ends when you fire', g0 > 0.5 && bullets.length > n0 && grace <= 0,
          `grace ${g0.toFixed(2)}s at the start; after one shot ${grace.toFixed(2)}s`);
    }
    // Hit-stagger: half a second with no running, jumping or firing - and
    // with the toggle off, none at all.
    {
      const keep = settings.stagger;
      const probe = on => {
        settings.stagger = on;
        calm(); player.y = floorY - player.h; steps(10);
        shotAt(); steps(1);
        const x0 = player.x, n0 = bullets.length;
        keys.right = true; keys.fire = true; keys.jump = true; steps(Math.round(STAGGER_SECS * 60) - 3);
        const held = { dx: player.x - x0, shots: bullets.length - n0, rose: player.vy < 0 && !player.onGround };
        steps(10); const after = player.x - x0; clear();
        return { held, after, hurt: player.wind < 100 };
      };
      let on, off;
      try { on = probe(true); off = probe(false); } finally { settings.stagger = keep; clear(); }
      rec('rules', `hit-stagger takes control for ${STAGGER_SECS}s after a hit, and the toggle removes it`,
          on.hurt && off.hurt && Math.abs(on.held.dx) < 1 && on.held.shots === 0 && !on.held.rose && on.after > 10 &&
          off.held.dx > 30 && off.held.shots > 0,
          `stagger on: moved ${on.held.dx.toFixed(0)}px, fired ${on.held.shots}, jumped ${on.held.rose} while held; ` +
          `${on.after.toFixed(0)}px once it ends — off: moved ${off.held.dx.toFixed(0)}px, fired ${off.held.shots}`);
    }
    // THE RANGE GAP, measured in the game rather than read off two
    // constants: a rusty soldier, and the hero walked back from him a step
    // at a time, asking at each distance whether the gun would point at
    // him and whether he starts to wind. No bot can be relied on for this -
    // putting the old 340/200 back left every bot check green, because the
    // walker's collapses all come from stagger.
    //
    // ON OPEN FLOOR (review 2, finding 7). Stage C walled the first soldier
    // in with one-tile blocks, and the probe ended up measuring the walls:
    // "gun 165px, sight 175px", and it still passed with the gun's reach put
    // back to 340. So the soldier is stood on the longest run of floor with
    // no block on it, and the hero walked back along it.
    {
      calm();
      const e = enemies.find(x => x.kind === 't');
      const row = LEVEL.map[GROUND_ROW - 1], floor = LEVEL.map[GROUND_ROW];
      let best = [0, 0];
      for (let c = 0, run0 = 0; c <= COLS; c++) {
        const open = c < COLS && floor[c] === '#' && !solidTile(row[c]);
        if (!open) { if (c - run0 > best[1] - best[0]) best = [run0, c]; run0 = c + 1; }
      }
      const eCol = best[1] - 2;
      e.x = eCol * TILE + 2; e.y = GROUND_ROW * TILE - e.h; e.min = -1e9; e.max = 1e9;
      let reach = 0, sight = 0;
      for (let d = 60; d <= 420; d += 5) {
        Object.assign(e, { alive: true, hp: 2, wind: 0, cool: 0, aim: null, gather: 0 });
        player.x = cx(e) - d - player.w / 2; player.y = e.y + e.h - player.h; player.vx = player.vy = 0;
        player.facing = 1; player.down = 0; grace = 0;
        if (aimTarget() === e) reach = d;
        const ex = e.x; update(1 / 60); e.x = ex; ebullets.length = 0;
        if (e.wind > 0) sight = d;
      }
      const room = (best[1] - best[0]) * TILE;
      rec('rules', 'the hero\'s gun reaches no more than 40px past a soldier\'s sight',
          room > 420 && reach > 200 && sight > 200 && reach < 420 && sight < 420 && reach - sight <= 40,
          `on ${best[1] - best[0]} tiles of open floor (cols ${best[0]}-${best[1] - 1}): gun reaches ${reach}px, ` +
          `he starts winding at ${sight}px, ${reach - sight}px between (was 140)`);
    }
    // NOT FROM OFF SCREEN, built directly: a soldier whose wind runs out
    // while he is just outside the left edge, awake (inside the 40px the
    // game keeps toys awake for) - and the same soldier on screen, as the
    // control that shows the probe can see a shot at all.
    {
      const probe = offBy => {
        calm();
        const e = enemies.find(x => x.kind === 't');
        Object.assign(e, { alive: true, hp: 2, cool: 9, aim: null });
        player.y = floorY - player.h; player.invuln = 99;
        // walk the camera until its left edge sits offBy px right of his back
        for (let i = 0; i < 90; i++) { player.x += (e.x + e.w + offBy) - cam.x; player.vx = 0; update(1 / 60); }
        const edge = cam.x - (e.x + e.w);
        Object.assign(e, { wind: 3 / 60, aim: { dx: 100, dy: 0 } });
        ebullets.length = 0;
        let fired = 0; for (let i = 0; i < 6; i++) { update(1 / 60); fired += ebullets.length; ebullets.length = 0; }
        return { edge, fired, wound: e.wind <= 0 };
      };
      const off = probe(20), on = probe(-200);
      rec('rules', 'a soldier whose wind runs out off screen does not fire (and on screen does)',
          off.edge > 0 && off.wound && off.fired === 0 && on.edge < 0 && on.wound && on.fired > 0,
          `${off.edge.toFixed(0)}px off the left edge: wound down ${off.wound}, fired ${off.fired}; ` +
          `${(-on.edge).toFixed(0)}px inside it: fired ${on.fired}`);
    }
    // ------------------------------------------------ stage B: the spring --
    // Every voice and glint counted at its call, through wrappers, so "it
    // clicked" means Sfx.dry ran, not that a flag was set.
    {
      const realDry = Sfx.dry, realRewind = Sfx.rewind;
      const n = { dry: 0, rewind: 0, glints: 0 };
      Sfx.dry = function () { n.dry++; return realDry.apply(this, arguments); };
      Sfx.rewind = function () { n.rewind++; if (player.glint > 0) n.glints++; return realRewind.apply(this, arguments); };
      try {
        // Hold fire from full: SPRING shots and then nothing, and ONE dry
        // click however long the empty trigger is held.
        calm(); player.y = floorY - player.h; player.invuln = 1e9; steps(5);
        const s0 = stats.shots; keys.fire = true; steps(180);
        const held = stats.shots - s0, dry1 = n.dry, emptyAfter = player.spring, rw0 = n.rewind;
        // Let go for two frames and pull again, still empty: a second click.
        keys.fire = false; steps(2); keys.fire = true; steps(30);
        const dry2 = n.dry;
        rec('spring', `holding fire fires ${SPRING} shots and then nothing, one dry click per pull`,
            held === SPRING && emptyAfter === 0 && dry1 === 1 && dry2 === 2 && rw0 === 0,
            `held 3s from full: ${held} shots, spring ${emptyAfter}, dry clicks ${dry1}; ` +
            `let go 2 frames and pulled again: ${dry2} clicks; rewinds while held ${rw0}`);

        // It rewinds only with the button up: a click a step, a glint on
        // each, the HUD pips following, and full after SPRING steps.
        steps(60);
        const stillEmpty = player.spring;
        keys.fire = false; n.rewind = 0; n.glints = 0;
        const stepF = Math.round(REWIND_STEP * 60);
        steps(stepF - 2); const early = player.spring;
        steps(SPRING * stepF); const full = player.spring;
        paintHud();
        const pipsOff = hudNodes ? hudNodes.spring.filter(b => b.classList.contains('off')).length : -1;
        player.spring = 3; hudShown.spring = -1; paintHud();
        const pipsOff3 = hudNodes ? hudNodes.spring.filter(b => b.classList.contains('off')).length : -1;
        rec('spring', `it rewinds only with fire up, one click and one glint every ${REWIND_STEP}s`,
            stillEmpty === 0 && early === 0 && full === SPRING && n.rewind === SPRING && n.glints === SPRING &&
            pipsOff === 0 && pipsOff3 === SPRING - 3,
            `held another second: ${stillEmpty}; let go: ${early} after ${stepF - 2} frames, ${full} after ` +
            `${SPRING * stepF + stepF - 2}; ${n.rewind} clicks, ${n.glints} glints; pips off ${pipsOff} full, ${pipsOff3} at 3`);

        // Holding an empty trigger: the game says, once, what to do.
        calm(); player.invuln = 1e9; player.spring = 0; keys.fire = true; steps(60);
        const told = hint && hint.text; hint = null; keys.fire = false; steps(2); keys.fire = true; steps(60);
        rec('spring', 'holding an empty trigger is told, once, to let go',
            /LET GO/.test(told || '') && !hint,
            `after 1s on empty: "${told}"; the second time: ${hint ? '"' + hint.text + '"' : 'nothing'}`);

        // A collapse comes back with a full spring (the wind is the cost).
        calm(); player.y = floorY - player.h; player.spring = 0; player.invuln = 0; player.wind = 25;
        shotAt(); steps(2); const down = player.down > 0; steps(120);
        rec('spring', 'a collapse comes back with a full spring', down && player.down <= 0 && player.spring === SPRING,
            `collapsed ${down}; back with spring ${player.spring}/${SPRING}`);
      } finally { Sfx.dry = realDry; Sfx.rewind = realRewind; clear(); }
    }
    // ---------------------------------- stage C: planted aim, guarded box --
    // The gun points itself only while he stands; running, it fires where
    // he faces. A soldier up on a shelf ahead: standing, the shot climbs
    // toward him; running at him, it goes out level. With the toggle off,
    // running aims as it used to.
    {
      const keep = settings.planted;
      const probe = (planted, run) => {
        settings.planted = planted;
        calm(); player.invuln = 1e9;
        const e = enemies.find(x => x.kind === 't');
        Object.assign(e, { alive: true, hp: 99, wind: 0, cool: 99, hurt: 0 });
        player.x = e.x - 120; player.y = floorY - player.h; player.vx = 0; player.facing = 1;
        e.y = floorY - 60 - e.h; const ey = e.y;
        bullets.length = 0; player.cool = 0;
        keys.fire = true; keys.right = run; steps(1); clear(); e.y = ey;
        const b = bullets[0];
        return { aimed: aimTarget() === e, vy: b ? b.vy : NaN, n: bullets.length };
      };
      let stand, runP, freeRun;
      try { stand = probe(true, false); runP = probe(true, true); freeRun = probe(false, true); }
      finally { settings.planted = keep; clear(); }
      rec('aim', 'the gun aims itself only while he stands still (and the toggle puts it back)',
          keep === true && stand.n === 1 && stand.vy < -20 && runP.n === 1 && runP.vy === 0 && freeRun.n === 1 && freeRun.vy < -20,
          `a soldier 60px up and ahead: standing, the shot climbs at ${stand.vy.toFixed(0)}px/s; running, ${runP.vy.toFixed(0)}; ` +
          `running with aim=free, ${freeRun.vy.toFixed(0)} (planted by default: ${keep})`);
    }
    // The toy box opens only once its guards are stopped.
    {
      calm(); player.invuln = 1e9;
      const guards = enemies.filter(e => e.guard), g = spawn.goal;
      guards.forEach(e => { e.alive = true; e.cool = 99; e.x = g.x + 400; });   // alive, but nowhere near
      player.x = g.x + 4; player.y = floorY - player.h; hint = null;
      steps(2); const shut = state, told = hint && hint.text;
      hint = null; steps(30); const toldTwice = !!hint;
      guards.forEach(e => { e.alive = false; });
      steps(2); const open = state;
      rec('exit', 'the toy box stays shut while a guard is going, says so once, and opens when they stop',
          guards.length >= 2 && shut === 'play' && /GUARDED/.test(told || '') && !toldTwice && open === 'clear',
          `${guards.length} guards (${guards.map(e => e.kind).join(', ')}); touching it with them going: ${shut}, "${told}", ` +
          `said again: ${toldTwice}; with them stopped: ${open}`);
      state = 'play';
    }

    // Cornered against the back wall and hit from the front, again and
    // again: he stays on the floor in front of it. The knock used to shove
    // him into the wall and the collision code lifted him out of the top.
    {
      calm();
      // The guards stay going (parked off past the wall), or the box behind
      // him opens, the level ends and nothing after this updates at all -
      // which the first version of this check measured, and passed.
      enemies.filter(e => e.guard).forEach(e => { e.alive = true; e.cool = 99; e.x = spawn.goal.x + 400; });
      const wallCol = LEVEL.map[14].lastIndexOf('.') + 1;
      const face = wallCol * TILE;
      player.x = face - player.w; player.y = floorY - player.h; player.vx = player.vy = 0;
      let highest = player.y, deepest = player.x + player.w - face, landed = 0;
      for (let i = 0; i < 12; i++) {
        player.invuln = 0; player.down = 0; player.wind = 100;
        unwind(10, player.x - 10); if (player.wind < 100) landed++;
        for (let k = 0; k < 20; k++) { update(1 / 60); highest = Math.min(highest, player.y); deepest = Math.max(deepest, player.x + player.w - face); }
      }
      steps(30);                                          // let the last knock's hop land
      rec('physics', 'a hit against a wall never puts him in it, or on top of it',
          state === 'play' && landed === 12 && highest < floorY - player.h - 2 &&
          tileAt(wallCol, 14) === '#' && deepest <= 0 && highest > floorY - player.h - 70 && Math.abs(player.y - (floorY - player.h)) < 1,
          `back wall at col ${wallCol}: ${landed} of 12 hits landed, level ${state}; deepest into it ${deepest.toFixed(1)}px, ` +
          `highest ${Math.round(floorY - player.h - highest)}px off the floor, ended at y ${Math.round(player.y)} (floor ${floorY - player.h})`);
    }

    // THE LAST GUARD COMES TO YOU (review 2, finding 2). The other guards
    // stopped, the hero walked past the shut jack under the bookcase and on
    // into the toy box: inside the arena it sees him at any distance, opens,
    // and the game never tells him to jump while he waits at a guarded box.
    {
      calm(); player.invuln = 1e9;
      const jack = enemies.find(e => e.guard && e.kind === 's');
      Object.assign(jack, { alive: true, state: 'hide', t: 0, hp: 3 });
      player.x = spawn.goal.x + 4; player.y = floorY - player.h; hint = null;
      const far = Math.abs(cx(jack) - cx(player));
      let opened = -1, said = [];
      for (let i = 0; i < 60 * 14; i++) {
        update(1 / 60);
        if (opened < 0 && jack.state !== 'hide') opened = i;
        if (hint && !said.includes(hint.text)) said.push(hint.text);
      }
      rec('exit', 'inside the arena the last guard sees you from anywhere, and a guarded box never says "jump"',
          !!jack && far > FIRE_RANGE && opened >= 0 && opened < 60 * 3 && !said.some(t => /JUMP/.test(t)),
          `the jack under the bookcase, ${Math.round(far)}px behind him (sight ${FIRE_RANGE}): opened after ` +
          `${opened < 0 ? 'never' : (opened / 60).toFixed(1) + 's'}; said in 14s: ${said.map(t => '"' + t + '"').join(', ') || 'nothing'}`);
    }
    // ON A PHONE, THE TOY YOU STOP FOR IS NOT UNDER YOUR THUMB (review 2,
    // finding 4). Running right at full lead, where does a toy at the gun's
    // full reach land on the canvas? Review 2 measured the fire pad at
    // canvas x 494 and up on a 740x360 phone (screen 544, canvas at x 50).
    // Since stage D the pads' faces sit below the floor line (test-teach.js
    // measures them on the real page), so a toy on the floor is under none;
    // the old circle's left edge, 494, is kept as the bar for where the
    // camera puts him, which is still the reason he is held further left.
    {
      const keep = settings.touch;
      const probe = touch => {
        settings.touch = touch;
        calm();                                           // from the start: open floor to col 21
        keys.right = true; steps(90); clear();
        return cx(player) - cam.x + AIM_RANGE;
      };
      let desk, phone;
      try { desk = probe(false); phone = probe(true); } finally { settings.touch = keep; }
      rec('touch', 'on touch, a toy at the gun\'s full reach lands clear of the fire pad',
          phone < 494 && desk > phone,
          `running right: a toy ${AIM_RANGE}px ahead lands at canvas x ${Math.round(phone)} on touch ` +
          `(${Math.round(desk)} on a desktop); the fire pad starts at 494`);
    }

    // ------------------------------------------- stage C: can you see it? --
    // CONTRAST AGAINST THE REAL ROOM, read off the game's own frame - not
    // against a colour typed in here. A pixel counts when it is 3 : 1 or
    // better against the backdrop's dark AND its light, so it reads wherever
    // the toy stands. The drawings are read from their atlas,
    // so what is measured is the picture the game blits.
    {
      const lum = (r, g, b) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const ratio = (x, y) => (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
      // WHAT STANDS BEHIND THE TOY, at every place that kind of toy starts,
      // with every toy put away, from two cameras (the room scrolls behind
      // it), at the height the toy covers. Since the room was built
      // (ROOM-PLAN.md, R1) that is mostly the skirting board, and under the
      // bed the dark beneath it - no longer one stretch of striped wall. The
      // backdrop's dark and light are its 10th and 90th percentile
      // luminance: its common tones, not a one-pixel highlight on the
      // moulding, which nothing could beat at 3 : 1 and nothing sits on.
      const backdrop = (kind, one = null) => {
        const L = [];
        reset();
        const spots = enemies.filter(e => e.kind === kind && (!one || e.x === one.x && e.y === one.y)).map(e => ({ x: e.x, y: e.y, w: e.w, h: e.h }));
        for (const sp of spots) for (const shift of [0, 128]) {
          calm(); pickups.forEach(p => p.taken = true); player.x = -9999;
          cam.x = Math.max(0, Math.min(WORLD_W - W, sp.x - 200 - shift)); cam.look = 0;
          draw(); draw();
          const px = ctx.getImageData(Math.round(sp.x - cam.x), Math.round(sp.y), sp.w, sp.h).data;
          for (let i = 0; i < px.length; i += 4) L.push(lum(px[i], px[i + 1], px[i + 2]));
        }
        L.sort((p, q) => p - q);
        return { dark: L[Math.floor(L.length * 0.1)], light: L[Math.floor(L.length * 0.9)], spots: spots.length };
      };
      let wDark, wLight;
      const readable = (sheet, pose, rows) => {
        const i = sheet.index[pose], f = sheet.frame;
        const d = sheet.canvas.getContext('2d').getImageData(i * f.w, 0, f.w, f.h).data;
        let top = f.h; for (let k = 0; k < d.length; k += 4) if (d[k + 3] > 200) top = Math.min(top, (k / 4 / f.w) | 0);
        let n = 0;
        for (let k = 0; k < d.length; k += 4) {
          if (d[k + 3] <= 200 || (rows && ((k / 4 / f.w) | 0) > top + rows - 1)) continue;
          const L = lum(d[k], d[k + 1], d[k + 2]);
          if (Math.min(ratio(L, wDark), ratio(L, wLight)) >= 3) n++;
        }
        return n;
      };
      const jb = backdrop('s'); wDark = jb.dark; wLight = jb.light;
      const lid = readable(Jack.sheet, 'shut1', 2), box = readable(Jack.sheet, 'shut1');
      // And the BOX, not only its lid: brass corners (review 2, finding 5) -
      // the rim alone left every readable pixel in one row at floor height.
      rec('readable', 'the shut jack reads against the wall: a dozen lid pixels and thirty in all at 3 : 1',
          wLight > wDark && lid >= 12 && box >= 30,
          `behind its ${jb.spots} spots, luminance ${wDark.toFixed(3)}-${wLight.toFixed(3)}; ${lid} lid pixels at 3 : 1 ` +
          `and ${box} in the whole box (the old navy lid had none: 1.91 : 1 at best)`);
      // SPOT BY SPOT (REVIEW-EX-R2 S4): pooled, one plain spot could carry
      // an unusual one past the percentiles - the shelf soldier's two-tone
      // wall (0.057-0.250) read 0 wind-up pixels there while the pool
      // passed. Each soldier's start is judged against its own backdrop.
      const rows = enemies.filter(e => e.kind === 't').map(e => ({ col: Math.floor(e.x / TILE), x: e.x, y: e.y }));
      const per = rows.map(sp => {
        const b = backdrop('t', sp); wDark = b.dark; wLight = b.light;
        const winds = Rusty.clips.wind.frames.map(([p]) => readable(Rusty.sheet, p));
        const rest = Math.max(...['stand', 'stand2', 'stand3'].concat(Rusty.clips.march.frames.map(([p]) => p)).map(p => readable(Rusty.sheet, p)));
        return { col: sp.col, dark: b.dark, light: b.light, winds, rest, ok: winds.length === 7 && Math.min(...winds) >= rest + 10 };
      });
      rec('readable', 'the rusty soldier\'s wind-up stands out at every spot he starts: every frame of it ten pixels brighter than any march or stand, against that spot\'s own backdrop',
          per.length >= 7 && per.every(p => p.ok),
          per.map(p => `col ${p.col} ${p.dark.toFixed(3)}-${p.light.toFixed(3)}: winding ${Math.min(...p.winds)}+, march or stand ${p.rest}${p.ok ? '' : ' FAILS'}`).join('; '));
      reset();
    }

    // ACCURACY, as the clear screen will print it: shots at nothing are
    // not counted, a spread shot is one shot however many pellets land,
    // and with no aimed shot the figure is left off.
    {
      calm(); player.y = floorY - player.h; player.invuln = 1e9;
      keys.fire = true; steps(30); clear();
      const blind = { shots: stats.shots, aimed: stats.aimed };
      const line = () => {
        const seen = []; const real = ctx.fillText;
        ctx.fillText = function (t) { seen.push(String(t)); return real.apply(this, arguments); };
        // The whole clear screen, as it stands at the end of its sequence
        // (stage D brings its lines in one at a time).
        const st = state; state = 'clear'; outro = null; beginOutro(); outro.t = OUTRO.end;
        try { drawHud(); } finally { ctx.fillText = real; state = st; outro = null; }
        return seen.find(t => /collapses/.test(t)) || '';
      };
      const blindLine = line();
      const e = enemies.find(x => x.kind === 't');
      Object.assign(e, { alive: true, hp: 2, wind: 0, cool: 9, hurt: 0 });
      player.x = e.x - 50; player.y = e.y + e.h - player.h; player.facing = 1; player.vx = 0;
      player.spread = 1; player.spring = SPRING; player.cool = 0;
      const h0 = stats.hits;
      keys.fire = true; steps(1); clear(); steps(20);
      const one = { hits: stats.hits - h0, aimed: stats.aimed, aimedHits: stats.aimedHits };
      const hitLine = line();
      rec('accuracy', 'accuracy counts only aimed shots, a spread shot once, and is left off with none',
          blind.shots > 0 && blind.aimed === 0 && !/accuracy/.test(blindLine) &&
          one.hits >= 2 && one.aimed === 1 && one.aimedHits === 1 && /accuracy 100%/.test(hitLine),
          `${blind.shots} shots at an empty room: ${blind.aimed} counted, "${blindLine}"; one spread shot at a ` +
          `soldier: ${one.hits} pellets hit, counted ${one.aimedHits}/${one.aimed}, "${hitLine}"`);
    }
  } finally { clear(); reset(); }

  try {
    const walk = SEEDS.map(s => run('walker', s));
    const spray = SEEDS.map(s => run('sprayer', s));
    const care = SEEDS.map(s => run('careful', s, 180));
    const people = SEEDS.map(s => run('person', s, 180));
    // ROUND 12 (REVIEW-EX-R12 R4): the sprayer and the careful bot again,
    // with the carousel on, as the game ships (the drain still held off).
    // Only `[sprayer]`'s collapse check and `[rank]`'s careful-and-sprayer
    // check judge these; every other check keeps the runs above. With the
    // carousel off, the sprayer clears with a B and no collapse (the review's
    // §2.1): those figures are printed beside, not judged.
    let sprayB, careB;
    {
      const keepB = settings.boss;
      try { settings.boss = true; sprayB = SEEDS.map(s => run('sprayer', s)); careB = SEEDS.map(s => run('careful', s, 180)); }
      finally { settings.boss = keepB; }
    }
    const runsIn = rs => new Set(rs.map(r => r.secs.toFixed(1) + '/' + r.deaths + '/' + Math.round(r.byToys))).size;

    // Where the guards start: a bot that stops there has reached the toy
    // box and been held at it, which is the level working. Stalled anywhere
    // EARLIER is the bot stuck on the scenery, and proves nothing.
    const guardX = Math.min(...enemies.filter(e => e.guard).map(e => e.x)) - 200;
    const heldAtBox = r => !r.stalled || r.far >= guardX;

    // The walker: never fires. It must not get out, every seed - collapsed
    // at least once, shot at, and if it stalled, stalled at the toy box.
    rec('walker', 'a bot that never fires does not get out, every seed',
        walk.every(r => !r.cleared && r.deaths > 0 && r.firedAt > 0 && heldAtBox(r)),
        walk.map(fmt).join(' | '));

    // The sprayer: holds fire and runs. Gate A asks only that the TOYS hurt
    // it, every seed. The plan's stronger bar - collapsing on most seeds -
    // is not met by stage A or by stage B's spring, and is not claimed
    // here: see the gate B check below for why, and stage C for where.
    // THE PLAN'S BAR, met at stage C: hurt by the toys, and collapsing at
    // least once on most seeds. It does still get out - a hit staggers it,
    // standing still the gun aims itself, and that is how it stops the
    // guards. (A first version of this check said it could not get out at
    // all. That was a bug: knocked into the back wall, it was lifted onto
    // the top of it and stood there. See the physics check above.)
    // Round 12 (R4): judged with the carousel on (sprayB, above).
    const sprayDown = sprayB.filter(r => r.deaths > 0).length, sprayDownOff = spray.filter(r => r.deaths > 0).length;
    rec('sprayer', 'a bot that runs and holds fire is hurt, and collapses on most seeds (the carousel on, as the game ships)',
        sprayB.every(r => r.byToys > 0 && r.firedAt > 0 && heldAtBox(r)) && sprayDown * 2 > sprayB.length,
        `${sprayDown}/${sprayB.length} collapsed, ${runsIn(sprayB)} different runs from ${sprayB.length} seeds — ` + sprayB.map(fmt).join(' | ') +
        ` (off, not judged: ${sprayDownOff}/${spray.length} collapsed, ${runsIn(spray)} different runs — ` + spray.map(fmt).join(' | ') + ')');

    // The careful bot: always gets through. If it cannot, the level is not
    // hard, it is unfair.
    // GATE B: holding fire now costs. The sprayer, which lets go only when
    // the gun clicks empty, against the careful bot on the same seed. Its
    // precondition is in the detail: the spring ran dry on every seed, or
    // the comparison is between two bots the spring never touched.
    //
    // What this does NOT say is that the sprayer collapses. No spring tried
    // (4, 6 or 8 shots; a click every 0.1 to 0.4s) collapsed it on this
    // level: every toy here comes alone and dies in two or three shots, so
    // a gun that is loaded most of the time is enough. That is the level's
    // spacing, which is stage C's.
    rec('sprayer', 'the sprayer loses more wind to the toys than the careful bot, every seed',
        spray.every((r, i) => r.empties > 0 && r.byToys > care[i].byToys),
        spray.map((r, i) => `seed ${r.seed}: sprayer ${Math.round(r.byToys)} (ran dry ${r.empties}x), careful ${Math.round(care[i].byToys)}`).join(' | '));

    // The FAIR bar: a careful player with a person's reaction time clears
    // every seed. The detail says how many different runs the six seeds made,
    // because six identical runs are one sample (review 2).
    // THE KEY BY THE LAST FLAG IS ON THE LINE (review 2, finding 1): no bot
    // ever took it when it sat on the floor behind the block, so the flag
    // recorded whatever wind you arrived with. It is now on the block just
    // before the flag - the nearest key to it.
    {
      const lastFlag = spawn.checks[spawn.checks.length - 1].flagX;
      const k = pickups.reduce((b, p, i) => (b < 0 || Math.abs(p.x - lastFlag) < Math.abs(pickups[b].x - lastFlag) ? i : b), -1);
      const runs = [...care, ...people];
      rec('careful', 'both careful bots take the key by the last flag, every seed',
          k >= 0 && runs.every(r => r.keys[k]),
          `key at col ${Math.floor(pickups[k].x / TILE)} (row ${Math.floor(pickups[k].y / TILE)}); taken in ` +
          `${runs.filter(r => r.keys[k]).length} of ${runs.length} runs`);
    }
    // THE DODGE (round 4): the careful and person bots jump shots by the
    // plan's rule, and the walker and the sprayer never do. Counted over
    // the runs above; which shots, and when, the scorecard tracks.
    {
      const d = rs => rs.reduce((n, r) => n + (r.dodges || 0), 0);
      rec('dodge', 'the careful and person bots dodge shots, the walker and the sprayer never',
          d(care) + d(people) > 0 && d(walk) === 0 && d(spray) === 0 && [...walk, ...spray, ...care, ...people].every(r => Array.isArray(r.declined)),
          `dodges: careful ${d(care)}, person ${d(people)}, walker ${d(walk)}, sprayer ${d(spray)}; declined at cols ${[...care, ...people].flatMap(r => r.declined).join(' ') || 'none'}`);
    }
    // THE DODGE RULE, STEPPED (round 4's review, S4): the rule itself, on
    // set-ups where the answer is known, so taking out any of its tests
    // fails here. The hero standing (or running right) on the floor; one
    // chest-high shot coming at him, seen at once.
    //  - open floor (col 12), the shot 90 px off: a jump now clears it, so
    //    he jumps, and stepping the frames through, it misses;
    //  - the shot 5 px off: no jump clears it, so no jump;
    //  - running at col 277 at a shot 150 px off: a jump would clear it but
    //    land in the hole at cols 280-282, so it is declined and counted
    //    (and with the landing test off, it would be taken);
    //  - under the bookcase (col 297): no jump there (and with the ceiling
    //    test off, it would be taken).
    {
      const realUnwind = unwind;
      const set = (col, D, run) => {
        calm(); player.x = col * TILE; player.y = floorY - player.h; player.vx = player.vy = 0; player.invuln = 0; player.wind = 100;
        steps(2); player.x = col * TILE; cam.x = Math.max(0, player.x - 200);
        ebullets.push({ x: run ? player.x + player.w + D : player.x + player.w + D, y: player.y + 14, w: 5, h: 5, vx: -RUSTY_SHOT, vy: 0, life: 2.4, seeAt: 0 });
      };
      const ask = (col, D, run, no) => { set(col, D, run); const r = dodgeRule({ no }); return { go: r.now(run, 0), declined: r.declined.length }; };
      let r = {};
      try {
        const pre = tileAt(12, 15) === '#' && !solidTile(tileAt(12, 11)) && !solidTile(tileAt(12, 12)) && [277, 278, 279].every(c => tileAt(c, 15) === '#') &&
                    [280, 281, 282].every(c => !solidTile(tileAt(c, 15))) && solidTile(tileAt(297, 12)) && tileAt(297, 15) === '#';
        r.pre = pre;
        // 1: clears, and misses when stepped
        set(12, 90, 0); r.open = dodgeRule().now(0, 0);
        let hits = 0;
        // eslint-disable-next-line no-global-assign
        unwind = function (...a) { hits++; return realUnwind.apply(this, a); };
        for (let i = 0; i < 60; i++) { keys.jump = i < 18; update(1 / 60); }
        r.openHits = hits;
        r.close = ask(12, 5, 0).go;
        r.hole = ask(277, 150, RUN); r.holeNoLand = ask(277, 150, RUN, 'land').go;
        r.roof = ask(297, 90, 0).go; r.roofNoCeil = ask(297, 90, 0, 'ceiling').go;
      } finally {
        // eslint-disable-next-line no-global-assign
        unwind = realUnwind; clear(); reset();
      }
      rec('dodge', 'the rule, stepped: a shot a jump clears is jumped and misses; one no jump clears is not jumped; a jump into a hole is declined and counted; none under a ceiling',
          r.pre && r.open === true && r.openHits === 0 && r.close === false && r.hole && r.hole.go === false && r.hole.declined === 1 && r.holeNoLand === true && r.roof === false && r.roofNoCeil === true,
          `tiles as expected ${r.pre}; open floor: jumped ${r.open}, hits ${r.openHits}; 5 px off: jumped ${r.close}; at the hole: jumped ${r.hole && r.hole.go}, declined ${r.hole && r.hole.declined} (landing test off: ${r.holeNoLand}); under the bookcase: jumped ${r.roof} (ceiling test off: ${r.roofNoCeil})`);
    }
    rec('careful', 'a bot that stops and shoots on the instant clears every seed',
        care.every(r => r.cleared), care.map(fmt).join(' | '));
    const distinct = new Set(people.map(r => r.secs.toFixed(1) + '/' + r.deaths)).size;
    rec('careful', 'and so does one that takes 0.2-0.4s to react, every seed - the fair bar',
        people.every(r => r.cleared) && distinct >= 3,
        `${distinct} different runs from ${people.length} seeds — ` + people.map(fmt).join(' | '));

    // THE RANK, against the bots (stage D; LEVEL1-ROUNDS-PLAN, the rank's
    // basis): the person bot's median run is a C, the careful bot's runs are
    // all an A, and the sprayer - fire held, running through - never ranks
    // above a C: the rank does not pay for what stage C made cost.
    {
      const sc = rs => rs.map(r => r.score.score).sort((a, b) => a - b);
      const med = a => (a[(a.length - 1) >> 1] + a[a.length >> 1]) / 2;
      const p = sc(people), rankOf = v => RANKS.find(([, at]) => v >= at - 1e-9)[0];
      const show = rs => rs.map(r => r.score.score.toFixed(1) + r.score.rank).join(' ');
      // Two checks, not one (round 4, ex-r3's review S2): the person bot's
      // median is a known miss Fahad accepted with the desk mouse until the
      // rank is re-scaled, and inside one check that already failed a
      // sprayer B went unseen. The careful and sprayer clauses stand alone.
      rec('rank', 'the person bot\'s median run is a C (a known miss until the re-scale: Fahad kept the desk mouse)',
          rankOf(med(p)) === 'C',
          `person ${show(people)} (median ${med(p).toFixed(1)}, ${rankOf(med(p))})`);
      // Round 12 (R4): judged with the carousel on (careB and sprayB, above).
      rec('rank', 'every careful run is an A, and the sprayer never ranks above a C (the carousel on, as the game ships)',
          careB.length === 6 && sprayB.length === 6 && careB.every(r => r.score.rank === 'A') && sprayB.every(r => 'CD'.includes(r.score.rank)),
          `careful ${show(careB)} (${runsIn(careB)} different runs); sprayer ${show(sprayB)} (${runsIn(sprayB)} different runs)` +
          ` (off, not judged: careful ${show(care)}; sprayer ${show(spray)})`);
    }

    // THE AIM TOGGLE DOES SOMETHING at the scale of the level: the sprayer
    // with the gun aiming itself on the run (aim=free), against the runs
    // above. If free aim cost it no less, the toggle would be the same game
    // twice.
    //
    // There used to be the same check for STAGGER here, on the walker. It
    // stopped meaning anything once the toy box was guarded: on either
    // setting the walker ends cornered by the guards, and which loop it
    // ends in is timing, not what stagger costs. Stagger's own check above
    // measures it directly.
    //
    // Judged on WIND lost to the toys, not collapses (Fahad, 2026-12-11).
    // Collapses went the same way: since the desk was reworked, both settings
    // collapse once per seed, at the guarded toy box at the very end - where
    // the bot arrives is timing, not what the aim costs it. The collapses are
    // still printed.
    //
    // ROUND 12 (REVIEW-EX-R12 R3): and judged BEFORE THE GUARDS. The wind lost
    // at the toy box has the same flaw: cornered there with aim=free, the
    // sprayer loses wind until the time cap, so its whole-run figure follows
    // the cap (675 at 120 s, 1125 at 180 s), not the aim. Before the guard
    // line the aim decides it. The whole-run figures are still printed.
    {
      const keep = settings.planted;
      let free;
      try { settings.planted = false; free = SEEDS.slice(0, 3).map(s => run('sprayer', s)); }
      finally { settings.planted = keep; }
      const sum = (rs, k) => rs.reduce((n, r) => n + r[k], 0), pl = spray.slice(0, 3);
      rec('toggle', 'planted aim costs the sprayer more wind to the toys than aim=free, before the guards (seeds 1-3)',
          keep === true && sum(pl, 'byToysPre') > sum(free, 'byToysPre'),
          `before the guards: planted ${Math.round(sum(pl, 'byToysPre'))}, aim=free ${Math.round(sum(free, 'byToysPre'))} wind to toys; ` +
          `whole run: planted: collapses ${sum(pl, 'deaths')}, ${Math.round(sum(pl, 'byToys'))} wind to toys, ${sum(pl, 'secs').toFixed(1)}s; ` +
          `aim=free: collapses ${sum(free, 'deaths')}, ${Math.round(sum(free, 'byToys'))}, ${sum(free, 'secs').toFixed(1)}s`);
    }

    // NO TOY FIRES FROM OFF SCREEN. A shot from outside the frame is a shot
    // the player had no way to see coming - the one thing a longer enemy
    // range must never buy. Counted at the bullet's birth, against the
    // camera on that frame, over every run above.
    const all = [...walk, ...spray, ...care, ...people];
    const shots = all.reduce((n, r) => n + r.firedAt, 0), off = all.reduce((n, r) => n + r.offScreen, 0);
    rec('fair', 'no toy fires from off screen', shots > 0 && off === 0,
        `${shots} enemy shots over ${all.length} runs; ${off} born outside the camera`);

    // WIND RUNS DOWN (excitement round 8): the same two bots that must clear
    // every seed, with the drain on. The checks above hold it off (see the
    // foot of this file): they measure the level as it was.
    {
      const keep = settings.drain;
      let dc, dp;
      try { settings.drain = true; dc = SEEDS.map(s => run('careful', s, 180)); dp = SEEDS.map(s => run('person', s, 180)); }
      finally { settings.drain = keep; }
      // Clearing alone has no teeth: there is no game over, so a bot that
      // collapses forty times still gets out (a drain of 6 a second with no
      // floor did, every seed). Q1's own bar is the teeth: the person bot's
      // collapses, over six seeds, don't rise above the switch off's.
      const n = rs => rs.reduce((a, r) => a + r.deaths, 0);
      rec('drain', 'with wind running down, the careful and the person bot still clear every seed, and the person bot collapses no more than with it off',
          dc.every(r => r.cleared) && dp.every(r => r.cleared) && n(dp) <= n(people),
          `person collapses ${n(dp)} on, ${n(people)} off; careful ${n(dc)} on, ${n(care)} off — ` +
          'careful: ' + dc.map(fmt).join(' | ') + ' || person: ' + dp.map(fmt).join(' | '));
      // And it must bite (REVIEW-EX-R8 M1, E1 and E2): a drain that kills
      // pay back in full is no drain. Mean wind, every frame of every run,
      // over the six seeds: the person bot at least 3 lower with it on, the
      // careful bot at least 2 lower. Numbers, the plan's, not the game's.
      const mean = rs => rs.reduce((a, r) => a + r.wmean, 0) / rs.length;
      const e1 = mean(people) - mean(dp), e2 = mean(care) - mean(dc);
      rec('drain', 'wind running down bites: mean wind at least 3 lower for the person bot and 2 lower for the careful bot',
          e1 >= 3 && e2 >= 2,
          `person ${mean(people).toFixed(1)} off, ${mean(dp).toFixed(1)} on (${(-e1).toFixed(1)}); careful ${mean(care).toFixed(1)} off, ${mean(dc).toFixed(1)} on (${(-e2).toFixed(1)})`);
    }
    // A bot run never keeps a best (REVIEW-EX-R10 M2): a careful clear,
    // then 200 of the page's own frames (3.3 s, past the 2.7 s at which the
    // clear screen keeps one), with the game started. Nothing is written.
    {
      const realWrite = writeBest, keepStarted = started, writes = [];
      const before = (() => { try { return localStorage.getItem('ts-best-1'); } catch (e) { return 'blocked'; } })();
      try {
        // eslint-disable-next-line no-global-assign
        writeBest = b => { writes.push(b); return true; };
        const r = run('careful', 1, 180);
        started = true;
        for (let i = 0; i < 200; i++) tick(1 / 60);
        const after = (() => { try { return localStorage.getItem('ts-best-1'); } catch (e) { return 'blocked'; } })();
        rec('best', 'a bot\'s clear keeps no best: after a careful clear and 200 frames of the page\'s own loop, nothing is written and the device\'s best is as it was',
            r.cleared && writes.length === 0 && after === before && state !== 'clear',
            `cleared ${r.cleared}; writes ${writes.length}${writes.length ? ' ' + JSON.stringify(writes[0]) : ''}; state ${state}; ts-best-1 unchanged ${after === before}`);
      } finally {
        // eslint-disable-next-line no-global-assign
        writeBest = realWrite; started = keepStarted; clear(); reset();
      }
    }
  } finally {
    clear(); reset(); Sfx.muted = wasMuted;
  }

  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  console.log(`${out.length - failures.length}/${out.length} passed`);
  return { passed: out.length - failures.length, of: out.length, failures, lines };
}
