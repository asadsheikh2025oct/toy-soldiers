// THE CAROUSEL BOSS'S CHECKS (excitement round 11, ROUND-11-DESIGN.md §6).
// Each was broken on purpose once before it was trusted (the plan's round 11
// log says how). The figures are the design's, written here as numbers: a
// check that reads the game's own constant can't catch that constant moving.
//
// In the page: (0, eval)(await (await fetch('/test-boss.js')).text());
//   await runBossTests()
async function runBossTests() {
  const keep = { drain: settings.drain, boss: settings.boss, touch: settings.touch };
  const wasMuted = Sfx.muted; Sfx.muted = true;
  try { return await runBossTestsAsWas(); }
  finally { Object.assign(settings, keep); Sfx.muted = wasMuted; keys.left = keys.right = keys.jump = keys.fire = false; reset(); }
}
async function runBossTestsAsWas() {
  const out = [];
  const rec = (area, name, pass, detail) => out.push({ area, name, pass, detail });
  // runBossTests.only = ['boss-webs', ...] runs just those (for breaking one on purpose).
  const want = area => !runBossTests.only || runBossTests.only.includes(area);
  const DT = 1 / 60, EPS = 1e-6;
  const clear = () => { keys.left = keys.right = keys.jump = keys.fire = false; };
  const steps = n => { for (let i = 0; i < n; i++) update(DT); };
  const boss = () => enemies.find(e => e.kind === 'b');
  const floorY = GROUND_ROW * TILE;
  const stand = col => { player.x = col * TILE + 2; player.y = floorY - player.h; player.vx = player.vy = 0; player.onGround = true; };
  // A fresh level with the switch as given: the drain off unless asked.
  const boot = (on = true, drain = false) => {
    settings.boss = on; settings.drain = drain; reset(); clear(); state = 'play'; grace = 0; Fx.clear();
    return boss();
  };
  const killGuards = () => { for (const e of enemies) if (e.kind !== 'b' && e.guard) e.alive = false; };
  // To the fight: guards stopped, him at col `col` and safe, stepped to the pop-up.
  const toFight = (col = 312) => {
    const b = boot(true); killGuards(); stand(col); player.invuln = 999;
    for (let i = 0; i < 400 && b.phase !== 'fight'; i++) update(DT);
    return b;
  };
  const shotAt = (x, y, vx = 470) => { const s = { x, y, w: 5, h: 3, vx, vy: 0, life: 1.1, shot: { aimed: false, hit: false } }; bullets.push(s); return s; };

  // ------------------------------------------------------------ off ------
  // Switch off: no boss, the same enemies, arenaX, toy count and 46/91, and
  // not one extra Math.random draw making the level.
  if (want('boss-off')) {
    const draws = on => { const real = Math.random; let n = 0; Math.random = function () { n++; return real(); }; try { boot(on); } finally { Math.random = real; } return n; };
    const nOff = draws(false), offList = enemies.map(e => `${e.kind}@${e.x},${e.y}${e.guard ? 'g' : ''}`), offArena = arenaX, offBoss = !!boss();
    const offRun = bossRun, fast = runScore({ kills: 0, rescued: 0, deaths: 0, time: 46 }).parts.time, slow = runScore({ kills: 0, rescued: 0, deaths: 0, time: 91 }).parts.time;
    const nOn = draws(true), onList = enemies.filter(e => e.kind !== 'b').map(e => `${e.kind}@${e.x},${e.y}${e.guard ? 'g' : ''}`);
    const ok = !offBoss && !offRun && offList.length === 16 && offList.join() === onList.join() && offArena === arenaX && offArena === 5922 &&
               Math.abs(fast - 25) < EPS && Math.abs(slow) < EPS && nOff === nOn && enemies.length === 17;
    rec('boss-off', 'switch off: no boss, the same 16 toys, arenaX 5922, 46/91 for the rank, and the same Math.random draws making the level',
        ok, `off: boss ${offBoss}, ${offList.length} toys, arenaX ${offArena}, time at 46 s ${fast.toFixed(2)}, at 91 s ${slow.toFixed(2)}, ${nOff} draws; on: ${enemies.length} toys (the same 16 first: ${offList.join() === onList.join()}), arenaX ${arenaX}, ${nOn} draws`);
  }

  // --------------------------------------------------------- sealed ------
  // Asleep and arriving: no target, bullets glance (not stopped, no hit),
  // touching is free, the box stays shut.
  if (want('boss-sealed')) {
    const b = boot(true); killGuards();
    const r = { target: 0, hits: 0, kept: true, touchCost: 0, open: 0, frames: 0, phases: new Set() };
    // Him standing on the bookcase's end by the carousel, so it is in reach and line.
    for (let i = 0; i < 400 && b.phase !== 'fight'; i++) {
      r.phases.add(b.phase);
      stand(291); player.facing = 1; player.invuln = 0; player.fresh = 0; const w0 = player.wind;
      if (aimTarget() === b) r.target++;
      const s = shotAt(b.x + 2, b.y + 10);
      update(DT); r.frames++;
      if (b.hits) r.hits++;
      if (s.life <= 0 && b.phase !== 'fight') r.kept = false;
      bullets.length = 0;
      // touching it: a body on it, nothing lost
      const keepX = player.x, keepY = player.y; player.x = b.x + 20; player.y = b.y + 20; player.invuln = 0;
      for (const e of enemies) if (e.alive && !sealed(e) && hit(player, e)) unwind(25, cx(e));
      if (player.wind < w0 - EPS && b.phase !== 'fight') r.touchCost++;
      player.x = keepX; player.y = keepY; player.wind = w0;
      if (boxLid.slide > 0) r.open++;
    }
    rec('boss-sealed', 'asleep and arriving it is sealed: never the gun\'s target, a shot glances on and hits nothing, touching it costs nothing, and the box stays shut',
        r.target === 0 && r.hits === 0 && r.kept && r.touchCost === 0 && r.open === 0 && r.phases.size >= 5,
        `${r.frames} frames through ${[...r.phases].join(', ')}: targeted ${r.target}, hits ${r.hits}, shots kept going ${r.kept}, touches that cost ${r.touchCost}, lid moved ${r.open}`);
  }

  // ----------------------------------------------------------- wake ------
  // It wakes only 1.2 s (72 ticks) after the last guard stops, and from that
  // stop to its own the lid never moves.
  if (want('boss-wake')) {
    const b = boot(true); stand(312); player.invuln = 999;
    const g = enemies.filter(e => e.kind !== 'b' && e.guard);
    for (const e of g.slice(1)) e.alive = false;
    steps(300); const stillAsleep = b.phase === 'asleep';            // one guard left: 5 s, still asleep
    g[0].alive = false;
    let ticks = 0; while (b.phase === 'asleep' || b.phase === 'wait') { update(DT); ticks++; if (ticks > 500) break; }
    let lid = 0, n = 0; while (b.alive && n < 60 * 120) {
      // hit it out: a shot on the spider whenever it is open
      if (b.phase === 'fight' && spiderOut(b) && bossFront(b) && b.inv <= 0) { const s = spiderBox(b); shotAt(s.x - 6, s.y + 5); }
      update(DT); n++; if (boxLid.slide > 0) lid++;
    }
    steps(40);
    rec('boss-wake', 'it wakes 1.2 s (72 ticks) after the last guard stops, not before (5 s with one left: asleep), and the lid never moves until it stops; then it opens',
        stillAsleep && ticks === 72 && lid === 0 && !b.alive && boxLid.slide > 0,
        `asleep with one guard left ${stillAsleep}; woke after ${ticks} ticks; ${n} ticks to its stop, lid moved on ${lid}; then the lid ${boxLid.slide.toFixed(2)}`);
  }

  // ----------------------------------------------------------- land ------
  // The landing never costs wind and he is moved clear; culled mid-arrival it ends landed.
  if (want('boss-land')) {
    const r = {};
    for (const col of [303, 304, 305]) {
      const b = boot(true); killGuards(); stand(col); player.invuln = 0; player.fresh = 0; player.wind = 60;
      let worst = 0;
      for (let i = 0; i < 300 && b.phase !== 'fight'; i++) { stand(col); player.invuln = 0; update(DT); if (b.phase === 'settle' || b.phase === 'fight') break; }
      worst = 60 - player.wind;
      r[col] = { lost: worst, clear: !hit(player, b), x: Math.round(player.x) };
    }
    // Culled: he walks off far to the left once it wakes.
    const b = boot(true); killGuards(); stand(312); player.invuln = 999;
    while (b.phase !== 'trundle') update(DT);
    stand(240); cam.x = 240 * TILE - W / 2; for (let i = 0; i < 3; i++) update(DT);
    const landed = b.x === b.landX && b.y === b.landY && b.phase === 'fight';
    rec('boss-land', 'landing never costs wind and moves him clear of it (under it at cols 303-305), and if the camera leaves it mid-arrival it finishes landed',
        Object.values(r).every(v => v.lost < EPS && v.clear) && landed,
        Object.entries(r).map(([c, v]) => `col ${c}: lost ${v.lost.toFixed(1)}, clear ${v.clear} (x ${v.x})`).join('; ') + `; culled mid-trundle: landed ${landed} at ${Math.round(b.x)},${Math.round(b.y)} (${b.phase})`);
  }

  // --------------------------------------------------------- window ------
  // A shot hits the spider only when it is in the front half and up; behind,
  // it hops and the shot glances; hidden, it glances. Counted tick by tick in
  // the running loop. Then the windows: the front half is never under 0.6 s,
  // and in every 4 s of the fight one window of >= 0.6 s comes while it is up,
  // at every number of hits.
  if (want('boss-window')) {
    const r = { open: 0, openHit: 0, behind: 0, hop: 0, behindHit: 0, hidden: 0, hiddenHit: 0, glanced: 0 };
    for (let k = 0; k < 360; k++) {
      const b = toFight(); steps(k);
      b.inv = 0; const h0 = b.hits, g0 = b.glanced;
      const s = spiderBox(b);
      // a shot just short of where it is (or of the hatch), meeting it this tick
      const at = s || { x: b.x + 26, y: b.y + 50, w: 12, h: 4 };
      const shot = shotAt(at.x - 6, at.y + Math.floor(at.h / 2) - 1);
      update(DT);
      const up = b.up, front = up && bossFront(b), got = b.hits > h0;
      if (front) { r.open++; if (got) r.openHit++; continue; }
      const hopped = b.hop > 0;
      // followed to its end: it glances, and nothing hits, unless the spider's
      // state turns meanwhile (then the sample is not counted)
      let turned = false;
      for (let i = 0; i < 12 && shot.life > 0; i++) { update(DT); if (b.up !== up || (b.up && bossFront(b))) turned = true; }
      if (turned) continue;
      if (up) { r.behind++; if (b.hits > h0) r.behindHit++; if (hopped) r.hop++; if (b.glanced > g0) r.glanced++; }
      else { r.hidden++; if (b.hits > h0) r.hiddenHit++; if (b.glanced > g0) r.glanced++; }
    }
    // The windows, in the loop, at each number of hits, over 24 s.
    const wins = [];
    for (let n = 0; n < 7; n++) {
      const b = toFight(); b.hits = n;
      const open = [];
      for (let i = 0; i < 60 * 24; i++) { update(DT); open.push(spiderOut(b) && bossFront(b)); }
      const runs = []; let s = -1;
      for (let i = 0; i <= open.length; i++) { if (open[i] && s < 0) s = i; if (!open[i] && s >= 0) { runs.push([s, i]); s = -1; } }
      let worst = Infinity;
      for (let a = 0; a + 240 <= open.length - 60; a++) {
        let best = 0; for (const [x, y] of runs) best = Math.max(best, Math.min(y, a + 240) - Math.max(x, a));
        worst = Math.min(worst, best);
      }
      const half = bossLap(n) / 2;
      wins.push({ n, worst: worst / 60, half });
    }
    // ...and in REAL TIME (ruled 2026-12-17): the careful and person bots'
    // own fights, six seeds each, from the pop-up to the stop; a window cut
    // by a hit counts only for the part that was open.
    const real = [];
    {
      const src = await (await fetch('/test-challenge.js?' + Date.now())).text();
      const f = Function(src + '\n;return runChallengeTests;')(); f.botsOnly = true;
      const bots = f(); settings.boss = true; settings.drain = true;
      try {
        for (const kind of ['careful', 'person']) for (const seed of [1, 2, 3, 4, 5, 6]) {
          const open = [];
          f.hook = () => { const b = boss(); if (b && b.alive && b.phase === 'fight' && onScreen(b)) open.push(spiderOut(b) && bossFront(b)); };
          try { bots.run(kind, seed, 180); } finally { f.hook = null; }
          const runs = []; let s0 = -1;
          for (let i = 0; i <= open.length; i++) { if (open[i] && s0 < 0) s0 = i; if (!open[i] && s0 >= 0) { runs.push([s0, i]); s0 = -1; } }
          let worst = Infinity;
          for (let a = 0; a + 240 <= open.length; a++) {
            let best = 0; for (const [x, y] of runs) best = Math.max(best, Math.min(y, a + 240) - Math.max(x, a));
            worst = Math.min(worst, best);
          }
          real.push({ kind, seed, worst: worst === Infinity ? null : worst / 60, secs: open.length / 60 });
        }
      } finally { bots.done(); settings.drain = false; }
    }
    const fair = wins.every(w => w.worst >= 0.6 - EPS && w.half >= 0.6 - EPS) && real.every(r => r.worst === null || r.worst >= 0.6 - EPS);
    rec('boss-window', 'a shot hits the spider only in front and up; behind it hops and the shot glances; hidden it glances; the front half is never under 0.6 s, and every 4 s of the fight holds a window of 0.6 s or more while it is up, at every number of hits',
        r.open > 30 && r.openHit === r.open && r.behindHit === 0 && r.hiddenHit === 0 && r.hop === r.behind && r.behind > 30 && r.hidden > 30 && r.glanced === r.behind + r.hidden && fair,
        `front and up: ${r.openHit}/${r.open} hit; behind: ${r.behindHit}/${r.behind} hit, hopped ${r.hop}; hidden: ${r.hiddenHit}/${r.hidden} hit; glanced ${r.glanced}; ` +
        `worst 4 s by hits: ${wins.map(w => `${w.n}: ${w.worst.toFixed(3)} s (half lap ${w.half.toFixed(2)})`).join(', ')}; ` +
        `in the bots' fights, in real time: ${real.map(r => `${r.kind[0]}${r.seed} ${r.worst === null ? '— (under 4 s)' : r.worst.toFixed(3)}`).join(' ')}`);
  }

  // ----------------------------------------------------------- hits ------
  // 7 hits stop it, never fewer, never more. The flinch holds: 0.8 s, 48
  // ticks (set B's, at the top of its range). Its hits, its spin and its web rate are kept across a collapse.
  if (want('boss-hits')) {
    const b = toFight();
    const flinch = []; let lastHit = -1, t = 0, alive6 = null, killsAt7 = null; const k0 = stats.kills;
    while (b.alive && t < 60 * 120) {
      const s = spiderBox(b);
      if (s && bossFront(b)) shotAt(s.x - 6, s.y + 5);          // a shot every tick it is in front
      const h0 = b.hits; update(DT); t++;
      if (b.hits > h0) { if (lastHit >= 0) flinch.push(t - lastHit); lastHit = t; if (b.hits === 6) alive6 = b.alive; if (b.hits === 7) killsAt7 = stats.kills - k0; }
    }
    // more shots after its stop change nothing
    for (let i = 0; i < 120; i++) { shotAt(b.x + 30, b.y + 50); update(DT); }
    const minGap = flinch.length ? Math.min(...flinch) : 0;
    // across a collapse
    const c = toFight(); c.hits = 4; c.webCool = 0.3; const spin0 = c.spin; steps(30); const rate = (c.spin - spin0) / 30;
    player.invuln = 0; player.fresh = 0; player.wind = 10; unwind(25, cx(c)); steps(200);
    stand(312); player.invuln = 999; steps(90); const s1 = c.spin; steps(30); const rate2 = (c.spin - s1) / 30;
    rec('boss-hits', '7 hits stop it, never fewer, never more, counting one toy; no two hits closer than 48 ticks (the 0.8 s flinch; the window usually closes first, so a longer flinch reads the same); its hits, spin and web rate are kept across a collapse',
        b.hits === 7 && alive6 === true && !b.alive && killsAt7 === 1 && minGap >= 48 && c.hits === 4 && stats.deaths >= 1 && Math.abs(rate - rate2) < EPS && Math.abs(bossWebEvery(c.hits) - 1.4) < EPS,
        `hits ${b.hits}, alive at 6 ${alive6}, stopped ${!b.alive}, kills on the 7th ${killsAt7}; fewest ticks between hits ${minGap}; after a collapse: hits ${c.hits}, spin a tick ${rate.toFixed(5)} then ${rate2.toFixed(5)}, web every ${bossWebEvery(c.hits).toFixed(2)} s`);
  }

  // ----------------------------------------------------------- webs ------
  // Low only. A full jump clears a web at its top speed from every column he
  // can stand on in the arena (289-293, 307-314; col 306 is touching range,
  // the designer's ruling of 2026-12-17: a web is born overlapping him there). The interval and speed
  // follow the hits and stop at their floor (0.9 s) and cap (200 px/s).
  // With no sign: at top speed a web takes >= 0.43 s from its throw to reach
  // him from col 311 out, and 289-293 (col 310 is 0.37 s: the web's 16 px
  // width, the designer's correction of 2026-12-17). Never closer than the interval's
  // floor. No pre-throw frame.
  if (want('boss-webs')) {
    const SPEED = [130, 141, 152, 163, 174, 185, 196, 200, 200], EVERY = [2.4, 2.15, 1.9, 1.65, 1.4, 1.15, 0.9, 0.9, 0.9];
    const follows = SPEED.every((v, n) => Math.abs(bossWebSpeed(n) - v) < EPS) && EVERY.every((v, n) => Math.abs(bossWebEvery(n) - v) < EPS);
    const COLS_ARENA = [289, 290, 291, 292, 293, 307, 308, 309, 310, 311, 312, 313, 314];
    const FAIR = [289, 290, 291, 292, 293, 311, 312, 313, 314];
    const res = {};
    // The throw as the landed carousel makes it, on a level with no toy going.
    const calm = col => { boot(false); enemies.forEach(e => { e.alive = false; }); stand(col); player.invuln = 0; player.fresh = 0; player.wind = 100; ebullets.length = 0;
      const ref = mkBoss(); ref.x = ref.landX; ref.y = ref.landY; return ref; };
    for (const col of COLS_ARENA) {
      const b = calm(col);
      fireAt(b, cx(player) - cx(b), 0, 200);
      const w = ebullets[ebullets.length - 1];
      const low = w.y + w.h === floorY && w.h === 9;
      // ticks until it would meet him standing
      let reach = null; { const p = { x: player.x, y: player.y, w: player.w, h: player.h }; for (let k = 1; k < 180 && reach === null; k++) { const x = w.x + w.vx * k / 60; if (x < p.x + p.w && x + w.w > p.x) reach = k; } }
      // the latest jump start (0.3 s held, as the dodge) that clears it, tried in the real loop
      let clears = false, latest = null;
      for (let j = 0; j < (reach || 60); j++) {
        const c = calm(col); update(DT); stand(col);
        fireAt(c, cx(player) - cx(c), 0, 200);
        const w0 = player.wind; let hold = 0;
        for (let k = 0; k < 120; k++) { clear(); if (k === j) hold = 18; if (hold > 0) { keys.jump = true; hold--; } update(DT); }
        if (player.wind >= w0 - EPS) { clears = true; latest = j; }
      }
      clear();
      res[col] = { low, reach: reach / 60, clears, latest: latest === null ? null : latest / 60 };
    }
    // in the loop at 6 hits: throws never closer than 0.9 s, and the spider's
    // drawing on the tick before a throw is one it shows in that state anyway
    const b = toFight(312); b.hits = 6; ebullets.length = 0;
    const throws = [], before = new Set(), real = Carousel.spider.blit; let last = null, drawnBefore = 0;
    Carousel.spider.blit = function (c, name) { last = name; return real.apply(this, arguments); };
    try {
      for (let i = 0; i < 60 * 30; i++) { player.invuln = 999; stand(312); draw(); const pose = last, n0 = b.webs; update(DT); if (b.webs > n0) { throws.push(i); before.add(pose); drawnBefore++; } ebullets = ebullets.filter(x => !x.web || x.life > 0.5); }
    } finally { Carousel.spider.blit = real; }
    let gap = Infinity; for (let i = 1; i < throws.length; i++) gap = Math.min(gap, throws[i] - throws[i - 1]);
    // (the hidden pose too: a web may leave on the tick it pops up, §6)
    const usual = ['front1', 'front2', 'behind1', 'behind2', 'hop', 'front1Hit', 'front2Hit', 'hide'];
    const noTell = [...before].every(p => usual.includes(p)) && !Carousel.spider.names.some(n => /throw|rear|tell|wind/i.test(n));
    const ok = follows && COLS_ARENA.every(c => res[c].low && res[c].clears) && FAIR.every(c => res[c].reach >= 0.43 - EPS) && throws.length >= 10 && gap >= 54 && noTell;
    rec('boss-webs', 'webs are low; a full jump clears one at top speed from cols 289-293 and 307-314; speed and interval follow the hits to 200 px/s and 0.9 s; at top speed one takes 0.43 s or more to reach him from cols 289-293 and 311-314; throws never closer than 0.9 s; the drawing the tick before a throw is an ordinary one (a held pre-throw frame is [boss-states]\' to catch)',
        ok, `follows ${follows}; ` + COLS_ARENA.map(c => `${c}: ${res[c].low ? 'low' : 'HIGH'}, reach ${res[c].reach.toFixed(2)} s, ${res[c].clears ? 'clears (latest start ' + res[c].latest.toFixed(2) + ' s)' : 'NOT CLEARED'}`).join('; ') +
        `; ${throws.length} throws in 30 s, closest ${(gap / 60).toFixed(2)} s; drawn the tick before: ${[...before].join(', ')}`);
  }

  // ----------------------------------------------------------- spin ------
  // Its spin rises with each hit, every time. The grind takes 1.0 s (60
  // ticks) and ends still, with the lights out.
  if (want('boss-spin')) {
    const rates = [];
    for (let n = 0; n <= 6; n++) { const b = toFight(); b.hits = n; const s0 = b.spin; steps(60); rates.push(b.spin - s0); }
    const rises = rates.every((r, i) => i === 0 || r > rates[i - 1] + EPS);
    const b = toFight(); b.hits = 6; b.inv = 0;
    let shots = 0; while (b.alive && shots < 2000) { const s = spiderBox(b); if (s && bossFront(b) && b.inv <= 0) shotAt(s.x - 6, s.y + 5); update(DT); shots++; }
    let ticks = 0; while (b.phase === 'grind' && ticks < 200) { update(DT); ticks++; }
    const s1 = b.spin; steps(60); const still = b.spin === s1 && b.phase === 'still';
    // the stopped drawing: no lit bulb in it
    const c = Pose.canvas(Carousel.frame.w, Carousel.frame.h); Carousel.sheet.blitFrame(c.getContext('2d'), 'stop', 1, 0, 0, 1);
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let lit = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] && ((d[i] === 0xff && d[i + 1] === 0xf4 && d[i + 2] === 0xe2) || (d[i] === 0xf2 && d[i + 1] === 0xc7 && d[i + 2] === 0x9c))) lit++;
    let drawn = null; { const real = Carousel.sheet.blit; Carousel.sheet.blit = function (cx_, name) { drawn = name; return real.apply(this, arguments); }; try { draw(); } finally { Carousel.sheet.blit = real; } }
    rec('boss-spin', 'its spin rises with each hit, every time; the seventh hit\'s grind takes 1.0 s (60 ticks) and ends still, with every light out',
        rises && ticks === 60 && still && lit === 0 && drawn === 'stop',
        `quarter-turns a second by hits: ${rates.map(r => (r * 4).toFixed(2)).join(', ')}; grind ${ticks} ticks; still after ${still}; lit bulb pixels in the stopped drawing ${lit}; drawn ${drawn}`);
  }

  // ----------------------------------------------------------- bots ------
  // R11a, R11b and R11c as the plan writes them, read off the careful and
  // person bots' own runs with the boss on: every shot they fire at it is one
  // that reaches the spider open (R11c); the person bot fires 0.2 s or more
  // into each window; they never stand under the bookcase while it is their
  // target (R11a); they play on past 6 s and clear (R11b).
  if (want('boss-bots')) {
    const src = await (await fetch('/test-challenge.js?' + Date.now())).text();
    const f = Function(src + '\n;return runChallengeTests;')(); f.botsOnly = true;
    const bots = f(); const R = {};
    settings.boss = true; settings.drain = true;
    try {
      for (const kind of ['careful', 'person']) for (const seed of [1, 4]) {
        const r = { shots: 0, closed: 0, early: 0, hidden: 0, roofed: 0, fightTicks: 0, cleared: false, longest: 0 };
        const realShoot = shoot;
        let openFrom = null, wasOpen = false;
        // eslint-disable-next-line no-global-assign
        shoot = function () {
          const b = boss();
          if (b && bossOpen(b) && onScreen(b)) {
            r.shots++;
            const at = aimPoint(b);
            const fly = Math.hypot(at.x - cx(player), at.y - cy(player)) / 470, edge = Math.max(0, fly - (Carousel.sbox.w / 2 + 3) / 470);
            if (!(spiderOpenAt(b, edge) && spiderOpenAt(b, fly))) r.closed++;
            if (kind === 'person' && openFrom !== null && runT - openFrom < 0.2 - EPS) r.early++;
            if (kind === 'person' && !b.up) r.hidden++;                      // REVIEW-EX-R11 F1
          }
          return realShoot.apply(this, arguments);
        };
        let runT = 0, still = 0;
        f.hook = t => {
          runT = t; const b = boss(); if (!b || !bossOpen(b) || !onScreen(b)) { wasOpen = false; return; }
          r.fightTicks++;
          const at = aimPoint(b), fly = Math.hypot(at.x - cx(player), at.y - cy(player)) / 470;
          const open = spiderOpenAt(b, Math.max(0, fly - (Carousel.sbox.w / 2 + 3) / 470)) && spiderOpenAt(b, fly) && (kind !== 'person' || b.up);
          if (open && !wasOpen) openFrom = t; wasOpen = open;
          const c = Math.floor(cx(player) / TILE);
          if (c >= 294 && c <= 301 && player.onGround && player.vx === 0) { still++; r.longest = Math.max(r.longest, still); } else still = 0;
        };
        try { const res = bots.run(kind, seed, 180); r.cleared = res.cleared; }
        finally { f.hook = null; shoot = realShoot; } // eslint-disable-line no-global-assign
        r.roofed = r.longest; R[`${kind} ${seed}`] = r;
      }
    } finally { bots.done(); }
    const all = Object.values(R);
    rec('boss-bots', 'R11c: every shot the bots fire at the boss reaches the spider open, the person bot 0.2 s or more into each window and never while the spider is hidden (REVIEW-EX-R11 F1); R11a: never standing under the bookcase while it is the target (no more than the 0.4 s of a reaction); R11b: they play on past 6 s and clear',
        all.every(r => r.closed === 0 && r.early === 0 && r.hidden === 0 && r.roofed <= 24 && r.cleared && r.fightTicks > 360 && r.shots > 0),
        Object.entries(R).map(([k, r]) => `${k}: ${r.cleared ? 'cleared' : 'NOT CLEARED'}, ${r.shots} shots at it (${r.closed} at a closed spider, ${r.early} early, ${r.hidden} by the person bot while it hid), fight ${(r.fightTicks / 60).toFixed(1)} s, longest still under the bookcase ${r.roofed} ticks`).join('; '));
  }

  // ------------------------------------------------------------ art ------
  // A1: each spot reads, >= 70% (test-room's [readable] measure); A2: each
  // state can be seen and matches its timer; the lights use neither gold nor
  // coral; the coral knot is >= 3 : 1 against what is behind it. And the
  // boss draws in two blits, with no writing.
  if (want('boss-readable') || want('boss-states') || want('boss-baked')) {
    const toLab = (r, g, b) => {
      const f2 = v => { v /= 255; v = v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92; return v * 100; };
      const R2 = f2(r), G = f2(g), B = f2(b);
      let X = (R2 * 0.4124 + G * 0.3576 + B * 0.1805) / 95.047, Y = (R2 * 0.2126 + G * 0.7152 + B * 0.0722) / 100,
          Z = (R2 * 0.0193 + G * 0.1192 + B * 0.9505) / 108.883;
      const k = v => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
      X = k(X); Y = k(Y); Z = k(Z);
      return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
    };
    const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    // test-room's mass(), as it is there
    const mass = (bg, fg, RW, RH) => {
      const own = new Uint8Array(RW * RH), drawn = [];
      const differs = k => Math.abs(bg[k] - fg[k]) > 2 || Math.abs(bg[k + 1] - fg[k + 1]) > 2 || Math.abs(bg[k + 2] - fg[k + 2]) > 2;
      for (let i = 0; i < RW * RH; i++) { if (differs(i * 4)) { own[i] = 1; drawn.push(i); } }
      if (!drawn.length) return { share: 0, drawn: 0 };
      const sep = new Uint8Array(RW * RH);
      for (const i of drawn) {
        const x = i % RW, y = (i / RW) | 0, k = i * 4;
        let r = 0, g = 0, b = 0, n = 0;
        for (let rad = 3; n === 0 && rad <= 12; rad++) {
          for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= RW || ny >= RH || own[ny * RW + nx]) continue;
            const j = (ny * RW + nx) * 4; r += bg[j]; g += bg[j + 1]; b += bg[j + 2]; n++;
          }
        }
        if (n && dE(toLab(fg[k], fg[k + 1], fg[k + 2]), toLab(r / n, g / n, b / n)) >= 12) sep[i] = 1;
      }
      const seen = new Uint8Array(RW * RH); let best = 0;
      for (const p of drawn) {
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
        best = Math.max(best, c);
      }
      return { share: best / drawn.length, drawn: drawn.length };
    };
    const k = ctx.canvas.width / W;
    const grab = (x, y, w, h) => {
      // world box -> 1:1 game pixels, read off the scaled canvas by sampling
      const g = ctx.getImageData(Math.round((x - Math.round(cam.x)) * k), Math.round((y - Math.round(cam.y)) * k), Math.round(w * k), Math.round(h * k)).data;
      const out2 = new Uint8ClampedArray(w * h * 4), Wk = Math.round(w * k);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const s = (Math.floor(j * k) * Wk + Math.floor(i * k)) * 4, d = (j * w + i) * 4; out2[d] = g[s]; out2[d + 1] = g[s + 1]; out2[d + 2] = g[s + 2]; out2[d + 3] = 255; }
      return out2;
    };
    // Two cameras, 128 px apart; the worse counts. `hide` hides the thing, `show` shows it.
    const spot = (setup, hide, box) => {
      let worst = null;
      for (const dc of [0, 128]) {
        setup(); grace = 99; player.x = -9999; hint = null; Fx.clear();
        cam.x = Math.max(0, Math.min(WORLD_W - W, Math.round(box.x + box.w / 2 - W / 2 - 60 + dc))); cam.y = 0; cam.look = 0;
        const undo = hide(); draw(); draw(); const bg = grab(box.x - 8, box.y - 8, box.w + 16, box.h + 16); undo();
        draw(); const fg = grab(box.x - 8, box.y - 8, box.w + 16, box.h + 16);
        const m = mass(bg, fg, box.w + 16, box.h + 16);
        if (!worst || m.share < worst.share) worst = m;
      }
      return worst;
    };
    const offBoss = () => { const b = boss(); const keepA = b.alive, keepK = b.kind; b.kind = 'x'; b.alive = false; return () => { b.kind = keepK; b.alive = keepA; }; };
    const offSpider = () => { const real = Carousel.spider.blit; Carousel.spider.blit = () => {}; return () => { Carousel.spider.blit = real; }; };
    const rows = [];
    const stage = (n, more) => () => { const b = boot(true); killGuards(); if (n) for (let i = 0; i < n; i++) update(DT); if (more) more(b); };
    { const s = stage(0); s(); const b = boss(); rows.push(['asleep', spot(stage(0), offBoss, { x: b.x, y: b.y, w: b.w, h: b.h })]); }
    { const s = stage(72 + 36 + 30); s(); const b = boss(); rows.push(['arriving', spot(stage(72 + 36 + 30), offBoss, { x: Math.round(b.x), y: Math.round(b.y), w: b.w, h: b.h })]); }
    const fightAt = cond => () => { const b = toFight(); for (let i = 0; i < 400 && !cond(b); i++) update(DT); grace = 99; };
    { fightAt(() => true)(); const b = boss(); rows.push(['landed', spot(fightAt(() => true), offBoss, { x: b.x, y: b.y, w: b.w, h: b.h })]); }
    // The spider at the worst point of its lap (the designer's condition,
    // 2026-12-17): eight places across each half, the worst counts.
    for (const [name, half] of [['spider in front', 1], ['spider behind', -1]]) {
      let worstM = null, at = null;
      for (let k = 0; k < 8; k++) {
        const want = -Math.PI / 2 + (k + 0.5) * Math.PI / 8;              // across the half, edge to edge
        const c = b => b.up && Math.abs(Math.sin(b.th) - Math.sin(want)) < 0.06 && Math.sign(Math.cos(b.th)) === half;
        fightAt(c)(); const s = spiderBox(boss()); if (!s) continue;
        const m = spot(fightAt(c), offSpider, s);
        if (!worstM || m.share < worstM.share) { worstM = m; at = Math.round(Math.sin(want) * 100) / 100; }
      }
      rows.push([`${name} (worst of 8, at sin ${at})`, worstM]);
    }
    for (const col of [291, 308, 312]) {
      const put = () => { const b = toFight(); ebullets.length = 0; ebullets.push({ x: col * TILE, y: floorY - 9, w: 16, h: 9, vx: 0, vy: 0, life: 9, web: true }); b.webCool = 99; };
      put(); rows.push([`web at col ${col}`, spot(put, () => { const keepW = ebullets.slice(); ebullets.length = 0; return () => { ebullets.push(...keepW); }; }, { x: col * TILE, y: floorY - 9, w: 16, h: 9 })]);
    }
    const faint = rows.filter(([, m]) => !(m.share >= 0.7));
    rec('boss-readable', 'each of the boss\'s spots reads, 70% or more (test-room\'s measure): the carousel asleep, arriving and landed, the spider in front and behind against the lit carousel, a web on the floor at the arena\'s columns',
        rows.length === 8 && faint.length === 0 && rows.every(([, m]) => m.drawn > 0),
        rows.map(([n, m]) => `${n} ${(m.share * 100).toFixed(0)}% of ${m.drawn}`).join(', ') + (faint.length ? ` — FAINT: ${faint.map(([n]) => n).join(', ')}` : ''));

    // A2: each state seen in its drawing, every tick of the running loop.
    {
      const pix = name => { const c = Pose.canvas(Carousel.sframe.w, Carousel.sframe.h); Carousel.spider.blitFrame(c.getContext('2d'), name, 1, 0, 0, 1); return c.getContext('2d').getImageData(0, 0, c.width, c.height).data; };
      // ROUND 13b: the eye colour read from the palette (it was typed as the old gold)
      const eyeRGB = [1, 3, 5].map(i => parseInt(Carousel.palette.eye.slice(i, i + 2), 16));
      const eyes = d => { let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] && d[i] === eyeRGB[0] && d[i + 1] === eyeRGB[1] && d[i + 2] === eyeRGB[2]) n++; return n; };
      const luma = d => { let s = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] && !(d[i] === 0x14 && d[i + 1] === 0x16)) { s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; n++; } return s / n; };
      const lowest = d => { let y = -1; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) y = Math.max(y, Math.floor(i / 4 / Carousel.sframe.w)); return y; };
      const F = pix('front1'), Bh = pix('behind1'), Hd = pix('hide');
      const states = eyes(F) >= 2 && eyes(Bh) === 0 && luma(Bh) < luma(F) - 10 && lowest(Hd) <= Carousel.spider.anchor.y + 6;
      // the drawing against the timer, every tick for 20 s
      const b = toFight(); let bad = 0, n = 0; const realS = Carousel.spider.blit; let name = null;
      Carousel.spider.blit = function (c, nm) { name = nm; return realS.apply(this, arguments); };
      try {
        for (let i = 0; i < 60 * 20; i++) {
          const s = spiderBox(b); if (s && bossFront(b) && b.inv <= 0 && i % 40 === 0) shotAt(s.x - 6, s.y + 5);
          update(DT); name = null; draw(); n++;
          const want = !b.alive ? 'back' : !spiderOut(b) ? 'hide' : b.hop > 0 ? 'hop' : bossFront(b) ? (b.hurt > 0 ? /^front[12]Hit$/ : /^front[12]$/) : /^behind[12]$/;
          if (typeof want === 'string' ? name !== want : !want.test(name || '')) bad++;
        }
      } finally { Carousel.spider.blit = realS; }
      // the lights: no gold, no coral, in any carousel frame
      const banned = ['#ffd36e', '#e3c04a', '#fff0a8', '#ff7a5e'].map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
      const at = Carousel.sheet.canvas.getContext('2d').getImageData(0, 0, Carousel.sheet.canvas.width, Carousel.sheet.canvas.height).data;
      let gold = 0; for (let i = 0; i < at.length; i += 4) if (at[i + 3] && banned.some(c => Math.abs(c[0] - at[i]) + Math.abs(c[1] - at[i + 1]) + Math.abs(c[2] - at[i + 2]) < 12)) gold++;
      // the coral knot against what is behind it, at the arena's columns
      const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      const L = (r, g, b2) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b2);
      // Against the median of what is behind it wherever a web can slide in
      // the arena (the knot's two rows, cols 289-293 and 306-314, every
      // pixel), as the HUD rule reads a median; the worst single pixel is
      // reported beside it.
      const knot = L(0xff, 0x7a, 0x5e), behind = [];
      for (const col of [289, 291, 293, 306, 308, 310, 312, 314]) {
        boot(true); enemies.forEach(e => { if (e.kind !== 'b') e.alive = false; }); grace = 99; player.x = -9999; Fx.clear(); cam.x = Math.max(0, Math.min(WORLD_W - W, col * TILE - W / 2)); cam.y = 0; draw(); draw();
        const d = grab(col * TILE, floorY - 6, 2 * TILE, 2);
        for (let i = 0; i < d.length; i += 4) behind.push(L(d[i], d[i + 1], d[i + 2]));
      }
      const ratio = l => (Math.max(l, knot) + 0.05) / (Math.min(l, knot) + 0.05);
      behind.sort((a, b) => a - b);
      const worstK = ratio(behind[Math.floor(behind.length / 2)]), worstPx = Math.min(...behind.map(ratio));
      rec('boss-states', 'each state is seen: in front its bead eyes and full light, behind dimmer with no eyes, hidden half in the hatch; the drawing matches the timer every tick in the loop; the lights use no gold or coral; the coral knot is 3 : 1 or more against what is behind it',
          states && bad === 0 && n === 1200 && gold === 0 && worstK >= 3,
          `eyes in front ${eyes(F)}, behind ${eyes(Bh)}; luma front ${luma(F).toFixed(0)}, behind ${luma(Bh).toFixed(0)}; hidden reaches ${lowest(Hd)} (cut at ${Carousel.spider.anchor.y + 6}); drawing off its timer on ${bad} of ${n} ticks; gold or coral pixels in the carousel's frames ${gold}; knot ${worstK.toFixed(2)} : 1 against the median behind it (${behind.length} px; the worst single pixel ${worstPx.toFixed(2)} : 1)`);
    }
    // baked: two blits, a shadow at most, no paths, no writing
    {
      const b = toFight(); const calls = { drawImage: 0, fillText: 0, arc: 0, stroke: 0, fill: 0, lineTo: 0 }, real = {};
      for (const kk of Object.keys(calls)) { real[kk] = ctx[kk]; ctx[kk] = function () { calls[kk]++; return real[kk].apply(this, arguments); }; }
      try { drawBoss(b); } finally { for (const kk in real) ctx[kk] = real[kk]; }
      rec('boss-baked', 'the boss draws from its baked atlases: the carousel and the spider, two blits, no paths and no writing',
          calls.drawImage === 2 && calls.fillText === 0 && calls.arc === 0 && calls.stroke === 0 && calls.fill === 0 && calls.lineTo === 0,
          Object.entries(calls).map(([kk, v]) => `${kk} ${v}`).join(', '));
    }
  }

  // ----------------------------------------------------------- hint ------
  // ROUND 12 (REVIEW-EX-R12 S2): the first touch of the carousel that costs
  // wind says KEEP CLEAR OF IT, once a run; a web costs wind and says nothing.
  // The damage is the same as without the words.
  if (want('boss-hint')) {
    const r = {};
    const touch = b => { player.x = b.x + Math.round(b.w / 2) - Math.round(player.w / 2); player.y = floorY - player.h; player.vx = player.vy = 0; player.invuln = 0; player.down = 0; };
    {
      const b = toFight(); touch(b); r.overlaps = hit(player, b); hint = null; const w0 = player.wind;
      steps(1); r.first = hint && hint.text; r.cost = w0 - player.wind;
      hint = null; r.again = null; for (let i = 0; i < 90; i++) { touch(b); steps(1); if (hint && hint.text === 'KEEP CLEAR OF IT') { r.again = hint.text; break; } }
    }
    {
      const b = toFight(); stand(290); player.invuln = 0; hint = null; r.apart = !hit(player, b);
      const w0 = player.wind;
      ebullets.push({ x: player.x + 2, y: player.y + player.h - 9, w: 9, h: 9, vx: 0, vy: 0, life: 1, web: true });
      for (let i = 0; i < 3; i++) { stand(290); steps(1); }
      r.webCost = w0 - player.wind; r.webSaid = hint && hint.text;
    }
    clear();
    rec('boss-hint', 'S2: the first touch of the carousel that costs wind says KEEP CLEAR OF IT, and never again that run; a web costs wind and says nothing',
        r.overlaps && r.first === 'KEEP CLEAR OF IT' && r.cost > 0 && !r.again && r.apart && r.webCost > 0 && !r.webSaid,
        `touching it: overlaps ${r.overlaps}, cost ${r.cost}, said "${r.first}"; said again in 1.5 s more of touching: ${r.again ? 'yes' : 'no'}; ` +
        `a web at col 290 (clear of it ${r.apart}): cost ${r.webCost}, said ${r.webSaid ? '"' + r.webSaid + '"' : 'nothing'}`);
  }

  // ----------------------------------------------------------- eyes ------
  // ROUND 13b (Fahad: "make the eyes red"; the plan's C2a, C2d): the eyes are
  // a red far from coral (the "this hurts" colour) and from every gold, and
  // they are the only pixels that changed. Each spider frame, with its eye
  // pixels painted back in round 13's gold, must hash as round 13's frame did
  // (FNV-1a of the RGBA bytes joined with commas): the same two pixels in the
  // front frames, none anywhere else.
  if (want('boss-eyes')) {
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const toLab = (r, g, b) => {
      const f2 = v => { v /= 255; v = v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92; return v * 100; };
      const R2 = f2(r), G = f2(g), B = f2(b);
      let X = (R2 * 0.4124 + G * 0.3576 + B * 0.1805) / 95.047, Y = (R2 * 0.2126 + G * 0.7152 + B * 0.0722) / 100,
          Z = (R2 * 0.0193 + G * 0.1192 + B * 0.9505) / 108.883;
      const k = v => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
      X = k(X); Y = k(Y); Z = k(Z);
      return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
    };
    const dE = (a, b) => { const A = toLab(...hex(a)), B = toLab(...hex(b)); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
    const eye = Carousel.palette.eye, E = hex(eye), OLD = [0xe0, 0xb8, 0x4a];
    const far = { '#ff7a5e': 20, '#ffd36e': 40, '#e3c04a': 40, '#fff0a8': 40, '#e0b84a': 40 };
    const dist = Object.entries(far).map(([c, min]) => ({ c, d: dE(eye, c), min }));
    const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
    // round 13's frames (ex-r13, 1df5fe8), hashed
    const WAS = { front1: '65534114', front2: 'e28e12f4', front1Hit: 'af1aa70f', front2Hit: '3dd39f3f', behind1: 'b62e9880', behind2: '3d9faa64', hide: 'e835111b', hop: 'd2d33a7d', back: '63e8f685' };
    const frames = Object.keys(WAS).map(name => {
      const c = Pose.canvas(Carousel.sframe.w, Carousel.sframe.h); Carousel.spider.blitFrame(c.getContext('2d'), name, 1, 0, 0, 1);
      const d = Array.from(c.getContext('2d').getImageData(0, 0, c.width, c.height).data);
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i + 3] && d[i] === E[0] && d[i + 1] === E[1] && d[i + 2] === E[2]) { n++; d[i] = OLD[0]; d[i + 1] = OLD[1]; d[i + 2] = OLD[2]; }
      return { name, n, same: fnv(d.join(',')) === WAS[name], front: /^front/.test(name) };
    });
    rec('boss-eyes', 'C2: the bead eyes are a red at least 20 (CIE76) from coral and 40 from every gold; each spider frame is round 13\'s with only its eye pixels changed, two in each front frame and none in the others',
        dist.every(x => x.d >= x.min) && frames.every(f => f.same && f.n === (f.front ? 2 : 0)),
        `eye ${eye}: ` + dist.map(x => `${x.c} ${x.d.toFixed(1)} (${x.min}+)`).join(', ') + '; frames: ' + frames.map(f => `${f.name} ${f.n} eye px, ${f.same ? 'as round 13' : 'DIFFERS'}`).join(', '));
  }

  const passed = out.filter(r => r.pass).length;
  return { passed, of: out.length, failures: out.filter(r => !r.pass), results: out };
}
