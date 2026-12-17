// THE EXCITEMENT SCORECARD (EXCITEMENT-ROUNDS-PLAN.md, "Level 1 is exciting
// when"). Not a test suite: it measures, and the plan's table says what the
// numbers should be. Every round's row comes from here, on the same bots and
// seeds, on the desktop camera and the touch camera.
//
// In the page, freshly loaded (bot results drift after other suites):
//   (0, eval)(await (await fetch('/scorecard-ex.js?' + Date.now())).text());
//   EX.start();                  // both cameras, four bots, six seeds; ~1 min
//   EX.start({ drain: false });  // the same with a switch set (excitement round 8 on)
//   EX.out.done                  // poll
//   EX.table()                   // the targets, per camera
//
// The bots are test-challenge.js's own run(), unchanged; this file only
// watches them, through runChallengeTests.hook, once a frame, after update().
window.EX = (() => {
  const SEEDS = [1, 2, 3, 4, 5, 6];
  const KINDS = ['walker', 'sprayer', 'careful', 'person'];
  // The level's sections, as REVIEW-L1-EXCITEMENT §3.1 cuts it: by what
  // happens, not by the flags (there are only five stretches between flags,
  // and the target asks for five sections hurt). Columns, start inclusive.
  // Eleven since layout C (excitement round 5): the pencils and the jacks
  // now come before the chair, and the squad has the desk between it and
  // the runway pair, so it is a section of its own - one over both would
  // hide which of them hurts. The 20-column window, which no cut can game,
  // is the real guard on the spread.
  const SECTIONS = [[0, 'run'], [20, 'first soldier'], [38, 'first duct'], [65, 'second duct'],
    [86, 'mouse'], [102, 'shelves'], [116, 'pencils'], [138, 'jacks'], [176, 'chair climb'], [236, 'squad'], [276, 'the toy box']];
  const CHAIR = [176, 236];            // the stretch whose kill gap may run to 10 s
  const sectionOf = col => { let i = 0; while (i + 1 < SECTIONS.length && col >= SECTIONS[i + 1][0]) i++; return i; };
  const NEAR = 14;                     // px, edge to edge: §9.1's near-miss
  const out = { done: false, log: [] };

  async function getRun() {
    const src = await (await fetch('/test-challenge.js?' + Date.now())).text();
    const f = Function(src + '\n;return runChallengeTests;')();
    f.botsOnly = true;
    return { f, bots: f() };
  }

  // Edge-to-edge gap between two boxes; 0 or less is touching.
  const gap = (a, b) => Math.max(a.x - (b.x + b.w), b.x - (a.x + a.w), a.y - (b.y + b.h), b.y - (a.y + a.h));

  // The hazards, each a list of boxes: a row of pins (tiles in one row at
  // most one tile apart) and a spill of pencils (each within 3 tiles of the
  // last).
  function hazardsOnMap() {
    const list = [];
    for (let r = -UPPER; r < ROWS; r++) {
      let run = null, lastC = -9;
      for (let c = 0; c < COLS; c++) if (tileAt(c, r) === '^') {
        if (!run || c - lastC > 2) { run = []; list.push(run); }
        run.push({ x: c * TILE, y: r * TILE, w: TILE, h: TILE }); lastC = c;
      }
    }
    let spill = null;
    for (const p of [...rollers].sort((a, b) => a.x - b.x)) {
      if (!spill || p.x - spill[spill.length - 1].x > 3 * TILE) { spill = []; list.push(spill); }
      spill.push(p);
    }
    return list;
  }

  // THE CAROUSEL (round 11), watched only when the run has one: its fight
  // (first pop-up to the stop, and wake to the stop), the webs it throws and
  // where he stood for each, its hits by front window, and the shots that
  // glanced. Off, none of this is in a run's result, so the switch-off
  // runs hash as before.
  function watchBoss(t, m) {
    const b = enemies.find(e => e.kind === 'b'); if (!b) return;
    const B = m.boss || (m.boss = { wake: null, pop: null, stop: null, windows: [], inWin: false, hits: 0, webs: new Map(), webLog: [] });
    if (B.wake === null && b.phase !== 'asleep' && b.phase !== 'wait') B.wake = t;
    if (B.pop === null && b.phase === 'fight') B.pop = t;
    if (B.stop === null && !b.alive) B.stop = t;
    const open = b.alive && b.phase === 'fight' && spiderOut(b) && bossFront(b) && onScreen(b);
    if (open && !B.inWin) B.windows.push(0);
    B.inWin = open;
    if (b.hits > B.hits) { if (B.windows.length) B.windows[B.windows.length - 1] += b.hits - B.hits; B.hits = b.hits; }
    const now = new Set(ebullets);
    for (const w of ebullets) if (w.web && !B.webs.has(w)) B.webs.set(w, { col: Math.floor(cx(player) / TILE), jumped: false });
    for (const [w, r] of B.webs) {
      if (!player.onGround && player.coyote <= 0 && Math.abs(cx(w) - cx(player)) < 24) r.jumped = true;
      if (!now.has(w)) { B.webs.delete(w); B.webLog.push({ col: r.col, hit: w.life === 0 && !blocksShot(w.x, w.y), jumped: r.jumped, wiped: w.life > 0 }); }
    }
    B.glanced = b.glanced || 0; B.thrown = b.webs || 0;
  }
  function watch(t, m) {
    m.frames++;
    if (bossRun) watchBoss(t, m);
    m.wsum += player.wind;                    // the mean wind (REVIEW-EX-R8 §3.5, E1 and E2)
    const col = Math.floor(cx(player) / TILE);
    m.colT.push([t, col]);
    if (keys.fire) m.fireFrames++;
    if (enemies.some(e => e.alive && onScreen(e))) m.toyFrames++;
    // The music's layer (§8.6: L1 on 40-70% of a careful run; ex-r1's review
    // N2). game.js tells the music a toy is in reach with this same test,
    // and the music reads it on each bar line; walked through the music's
    // own Music.nextLayer at the end of the run. Game time, not the audio
    // clock, so it holds with no sound.
    const barSecs = Music.STEP * Music.BAR;
    // In the toy box's arena it asks for L2 (round 3); the share counts L1 and up.
    if (cx(player) >= arenaX) m.barNear = 2;
    else if (enemies.some(e => e.alive && !sealed(e) && Math.hypot(cx(e) - cx(player), cy(e) - cy(player)) <= AIM_RANGE)) m.barNear = Math.max(+m.barNear || 0, 1);
    while (t >= (m.bars.length + 1) * barSecs) { m.bars.push(m.barNear); m.barNear = false; }
    // Kills, when and where, and whether in the air.
    if (stats.kills > m.kills) {
      for (let k = m.kills; k < stats.kills; k++) {
        m.killT.push(t); m.killCol.push(col);
        if (!player.onGround && player.coyote <= 0) m.airKills++;
      }
      m.kills = stats.kills;
    }
    // Hurt: wind going down, by section - to a hit or a tack, not to the
    // drain (round 8): what the drain took this frame is put back, and what
    // a kill gave taken off, before the two are compared. Off, both are 0.
    const drained = (stats.drained || 0) - m.drained, wound = (stats.wound || 0) - m.wound;
    m.drained += drained; m.wound += wound;
    if (player.wind + drained - wound < m.wind - 1e-6) m.hurtSecs.add(sectionOf(col));
    if (m.wind >= 50 && player.wind < 50) m.dips++;
    if (m.wind < 50 && player.wind >= 50) m.recoveries++;
    m.lowWind = Math.min(m.lowWind, player.wind);
    m.wind = player.wind;
    if (stats.deaths > m.deaths) { m.deaths = stats.deaths; m.deathCols.push(col); m.downAt = t; }
    if (m.downAt !== null && player.down <= 0 && state === 'play') { m.toControl.push(t - m.downAt); m.downAt = null; }
    // Power held: a gun tier once there are tiers (excitement round 9), the spread gun
    // until then.
    if ((player.tier || 0) > 0 || (player.tier === undefined && player.spread > 0)) m.powerFrames++;
    if (stats.chains3 !== undefined) m.chains3 = stats.chains3;
    // Decisions (REVIEW-L1-EXCITEMENT §9.6: "a toy arriving, a shot to
    // dodge, a key at risk, a hazard"): a toy coming on camera; a shot fired
    // at him from on camera; a hazard coming on camera, where a row of pins
    // is one hazard and a spill of pencils is one. Each thing once a run.
    // A key at risk is added when a toy can carry one (round 4).
    const note = o => { if (!m.seen.has(o)) { m.seen.add(o); m.decT.push(t); } };
    for (const e of enemies) if (e.alive && onScreen(e)) note(e);
    for (const h of m.hazards) if (h.some(o => onScreen(o))) note(h);
    // Enemy bullets: the closest each came; at its end, reached or missed.
    const now = new Set(ebullets);
    for (const b of ebullets) {
      let s = m.shots.get(b);
      if (!s) { s = { min: Infinity }; m.shots.set(b, s); if (onScreen(b)) note(b); }
      s.min = Math.min(s.min, gap(b, player));
      s.last = b;
    }
    // A bullet gone this frame, read from its own last state (the game
    // moves it, then drops it). The game ends one by setting life to 0 in
    // exactly two places: it reached him (whether or not that cost wind: a
    // shot soaked up while he blinks was not dodged), or it met a wall. Its
    // life running out leaves it below 0. Not reached, and within NEAR px at
    // its closest: a near-miss. Wiped with the rest (a respawn, a rescue)
    // with life left: neither. Read as "now", his gap is after the knock-back
    // a hit gives, which is why it is not used to judge a hit.
    for (const [b, s] of m.shots) if (!now.has(b)) {
      m.shots.delete(b);
      if (b.life === 0 && !blocksShot(b.x, b.y)) m.bulletHits++;
      else if (b.life <= 0) { if (s.min <= NEAR) m.nearMisses++; }
      else m.wiped++;
    }
  }

  function oneRun(run, f, kind, seed) {
    const m = { frames: 0, fireFrames: 0, toyFrames: 0, powerFrames: 0, kills: 0, killT: [], killCol: [], airKills: 0,
      wind: 100, lowWind: 100, wsum: 0, drained: 0, wound: 0, dips: 0, recoveries: 0, deaths: 0, deathCols: [], downAt: null, toControl: [],
      hurtSecs: new Set(), chains3: null, decT: [], seen: new Set(), hazards: null, colT: [],
      shots: new Map(), bulletHits: 0, nearMisses: 0, wiped: 0, bars: [], barNear: false };
    f.hook = t => { if (!m.hazards) m.hazards = hazardsOnMap(); watch(t, m); };
    try {
      const r = run(kind, seed, kind === 'careful' || kind === 'person' ? 180 : 120);
      const gaps = [];
      for (let i = 1; i < m.killT.length; i++) gaps.push({ secs: m.killT[i] - m.killT[i - 1], from: m.killCol[i - 1], to: m.killCol[i] });
      // The chair climb's allowance goes to a gap that spans any of it.
      const inChair = g => g.from < CHAIR[1] && g.to >= CHAIR[0];
      const first30 = m.killT.filter(t => t <= 30);
      const marks = [0, ...first30, Math.min(30, r.secs)];
      let still30 = 0; for (let i = 1; i < marks.length; i++) still30 = Math.max(still30, marks[i] - marks[i - 1]);
      let worst10 = Infinity, worstAt = null;
      for (let a = 0; a + 10 <= r.secs; a += 0.5) {
        const n = m.decT.filter(t => t >= a && t < a + 10).length;
        if (n < worst10) { worst10 = n; worstAt = a; }
      }
      // Where that window falls (excitement round 5, tracked): the first
      // 10 s with the fewest, as the columns he crossed in it.
      const inWorst = worstAt === null ? [] : m.colT.filter(([t]) => t >= worstAt && t < worstAt + 10).map(([, c]) => c);
      const worstCols = inWorst.length ? [Math.min(...inWorst), Math.max(...inWorst)] : null;
      const sc = runScore();
      let lay = { layer: 0, held: 2, quiet: 2 }, l1 = 0, changes = 0, sinceChange = Infinity, closest = Infinity;
      for (const near of m.bars) {
        const was = lay.layer; lay = Music.nextLayer(lay, near); sinceChange++;
        if (lay.layer !== was) { changes++; closest = Math.min(closest, sinceChange); sinceChange = 0; }
        if (lay.layer >= 1) l1++;
      }
      return {
        kind, seed, cleared: r.cleared, secs: r.secs, deaths: r.deaths, kills: r.kills, toys: enemies.length,
        firedAt: r.firedAt, score: sc.score, rank: sc.rank,
        longestGap: gaps.reduce((a, g) => (g.secs > a.secs ? g : a), { secs: 0, from: null, to: null }),
        longestGapOutsideChair: gaps.filter(g => !inChair(g)).reduce((a, g) => Math.max(a, g.secs), 0),
        longestGapChair: gaps.filter(inChair).reduce((a, g) => Math.max(a, g.secs), 0),
        kills30: first30.length, still30,
        toyShare: m.toyFrames / m.frames, fireShare: m.fireFrames / m.frames, powerShare: m.powerFrames / m.frames,
        decisionsPer10: 10 * m.decT.length / r.secs, decisionsWorst10: worst10 === Infinity ? m.decT.length : worst10, decisionsWorstCols: worstCols,
        nearMisses: m.nearMisses, bulletHits: m.bulletHits, wiped: m.wiped,
        lowWind: m.lowWind, dips: m.dips, recoveries: m.recoveries,
        hurtSections: m.hurtSecs.size, hurtWhere: [...m.hurtSecs].sort((a, b) => a - b).map(i => SECTIONS[i][1]),
        l1Share: m.bars.length ? l1 / m.bars.length : 0, layerChanges: changes, layerClosest: closest,
        deathCols: m.deathCols, toControl: m.toControl, airKills: m.airKills, chains3: m.chains3,
        dodges: r.dodges || 0, declined: r.declined || [],
        // Round 8's drain, tracked: wind it took, and wind kills gave back.
        drained: m.drained, wound: m.wound,
        // Its review's measure (E1, E2): player.wind averaged over every frame.
        wmean: m.frames ? m.wsum / m.frames : 0,
        // Round 10's chain: the longest a run made.
        chainBest: stats.chainBest === undefined ? null : stats.chainBest,
        ...(m.boss ? { boss: {
          wakeToStop: m.boss.stop !== null && m.boss.wake !== null ? m.boss.stop - m.boss.wake : null,
          fight: m.boss.stop !== null && m.boss.pop !== null ? m.boss.stop - m.boss.pop : null,
          hits: m.boss.hits, windows: m.boss.windows, webs: m.boss.thrown, glanced: m.boss.glanced,
          webLog: m.boss.webLog,
        } } : {}),
      };
    } finally { f.hook = null; }
  }

  async function camera(touch, set) {
    const keep = { touch: settings.touch }; for (const k in set) keep[k] = settings[k];
    Object.assign(settings, set, { touch });
    const wasMuted = Sfx.muted; Sfx.muted = true;
    const { f, bots } = await getRun();
    const runs = [];
    try {
      for (const k of KINDS) for (const s of SEEDS) {
        runs.push(oneRun(bots.run, f, k, s));
        await new Promise(res => setTimeout(res, 0));
      }
    } finally { bots.done(); Object.assign(settings, keep); Sfx.muted = wasMuted; f.botsOnly = false; }
    return runs;
  }

  // `set`: settings to hold for the runs, e.g. a switch off: { drain: false }.
  function start(set = {}) {
    Object.assign(out, { done: false, desk: null, touch: null, log: [], set });
    (async () => {
      try { out.desk = await camera(false, set); out.touch = await camera(true, set); } catch (e) { out.log.push(String(e && e.stack || e)); }
      out.done = true;
    })();
    return 'started';
  }

  // The plan's table, per camera. Ranges are min-max over the six seeds.
  const rng = (xs, d = 1) => { const a = Math.min(...xs), b = Math.max(...xs); return a.toFixed(d) === b.toFixed(d) ? a.toFixed(d) : `${a.toFixed(d)}–${b.toFixed(d)}`; };
  const pct = xs => rng(xs.map(x => 100 * x), 0) + '%';
  const median = xs => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
  // Round 11's rows: B4's fight and webs, B3/B7's collapses split at the
  // arena, and the tracked figures.
  function bossTable(C, P) {
    const med = xs => { const v = xs.filter(x => x !== null && x !== undefined); return v.length ? median(v) : null; };
    const f1 = x => (x === null ? '—' : x.toFixed(1));
    const arena = r => r.deathCols.filter(c => c >= 288).length, out = r => r.deathCols.filter(c => c < 288);
    const webs = P.flatMap(r => r.boss.webLog);
    const byCol = {};
    for (const w of webs) { const k = byCol[w.col] || (byCol[w.col] = { n: 0, hit: 0 }); k.n++; if (w.hit) k.hit++; }
    return {
      'boss: careful fight, wake to stop (s), median; by seed': f1(med(C.map(r => r.boss.wakeToStop))) + '; ' + C.map(r => f1(r.boss.wakeToStop)).join(' '),
      'boss: careful fight, pop-up to stop (s), median': f1(med(C.map(r => r.boss.fight))),
      'boss: person fight, pop-up to stop (s), median; by seed': f1(med(P.map(r => r.boss.fight))) + '; ' + P.map(r => f1(r.boss.fight)).join(' '),
      'boss: webs thrown at the person bot, median; by seed': med(P.map(r => r.boss.webs)) + '; ' + P.map(r => r.boss.webs).join(' '),
      'boss: person collapses in the arena (288+), by seed': P.map(arena).join(' '),
      'boss: person collapses outside the arena (<288), by column': P.flatMap(out).sort((a, b) => a - b).join(' ') || 'none',
      'boss: hits per front window, careful; person': [...new Set(C.flatMap(r => r.boss.windows))].sort().join('/') + ' (' + C.flatMap(r => r.boss.windows).length + ' windows); ' + [...new Set(P.flatMap(r => r.boss.windows))].sort().join('/') + ' (' + P.flatMap(r => r.boss.windows).length + ' windows)',
      'boss: shots that glanced, careful; person (by seed)': C.map(r => r.boss.glanced).join(' ') + '; ' + P.map(r => r.boss.glanced).join(' '),
      'boss: webs at the person bot by column (thrown/reached him)': Object.keys(byCol).sort((a, b) => a - b).map(c => `${c}:${byCol[c].n}/${byCol[c].hit}`).join(' '),
    };
  }
  function table(runs) {
    const by = k => runs.filter(r => r.kind === k);
    const C = by('careful'), P = by('person'), S = by('sprayer'), Wk = by('walker');
    const deaths = P.flatMap(r => r.deathCols);
    let window20 = 0;
    for (let c = 0; c <= COLS; c++) window20 = Math.max(window20, deaths.filter(x => x >= c && x < c + 20).length);
    const ranks = P.map(r => r.score);
    return {
      'longest gap between kills, careful (s)': rng(C.map(r => r.longestGap.secs)) + ` (cols ${[...new Set(C.map(r => r.longestGap.from + '–' + r.longestGap.to))].join(', ')})`,
      '  ...not spanning the chair climb': rng(C.map(r => r.longestGapOutsideChair)),
      '  ...spanning the chair climb': rng(C.map(r => r.longestGapChair)),
      'toy on camera, careful': pct(C.map(r => r.toyShare)),
      'fire held, careful': pct(C.map(r => r.fireShare)),
      'fire held, person': pct(P.map(r => r.fireShare)),
      'shots fired at the careful bot': rng(C.map(r => r.firedAt), 0),
      'toys stopped by the sprayer': rng(S.map(r => r.kills), 0) + ' of ' + S[0].toys,
      'decisions per 10 s, careful': rng(C.map(r => r.decisionsPer10)),
      '  ...the fewest in any 10 s': rng(C.map(r => r.decisionsWorst10), 0),
      '  ...where it falls, by seed (cols)': C.map(r => r.decisionsWorstCols ? r.decisionsWorstCols.join('–') : '—').join(' '),
      'near-misses / shots that reached him, person': P.map(r => r.nearMisses + '/' + r.bulletHits).join(' '),
      'wind: lowest, dips below 50, recoveries, careful': C.map(r => `${Math.round(r.lowWind)},${r.dips},${r.recoveries}`).join(' '),
      'power held, person': pct(P.map(r => r.powerShare)),
      'chain x3 or more, careful': C[0].chains3 === null ? '— (no chain yet)' : rng(C.map(r => r.chains3), 0),
      'longest chain, careful; person (by seed)': C.map(r => r.chainBest).join(' ') + '; ' + P.map(r => r.chainBest).join(' '),
      'sections the person bot is hurt in': rng(P.map(r => r.hurtSections), 0) + ' of ' + SECTIONS.length + ' (' + [...new Set(P.flatMap(r => r.hurtWhere))].join(', ') + ')',
      // Round 4's dodge: jumps taken, and dodges declined because the jump
      // would land in a hole or on a pin, by column (tracked, not banded).
      'dodges, careful; person': rng(C.map(r => r.dodges), 0) + '; ' + rng(P.map(r => r.dodges), 0),
      // Both bots' declines (round 4's review, S3: the careful bot's were
      // left out, and the record said none).
      'declined dodges by column, careful; person': (C.flatMap(r => r.declined).sort((a, b) => a - b).join(' ') || 'none') + '; ' + (P.flatMap(r => r.declined).sort((a, b) => a - b).join(' ') || 'none'),
      // Round 8's drain (0 and 0 with it off), and the kills that pay for it.
      'wind drained; wound by kills, careful': rng(C.map(r => r.drained), 0) + '; ' + rng(C.map(r => r.wound), 0),
      'wind drained; wound by kills, person': rng(P.map(r => r.drained), 0) + '; ' + rng(P.map(r => r.wound), 0),
      'mean wind, careful; person (six-seed average)': (C.reduce((a, r) => a + r.wmean, 0) / C.length).toFixed(1) + '; ' + (P.reduce((a, r) => a + r.wmean, 0) / P.length).toFixed(1),
      'toys stopped, careful; person': rng(C.map(r => r.kills), 0) + '; ' + rng(P.map(r => r.kills), 0),
      'person collapses by column': deaths.slice().sort((a, b) => a - b).join(' ') || 'none',
      // The count beside the ratio (round 4's review, N4: the ratio alone
      // hid the fan's 23 -> 40).
      'person collapses, all six seeds': String(deaths.length),
      '  ...sections with one; most in a 20-col window': `${new Set(deaths.map(sectionOf)).size}; ${deaths.length ? Math.round(100 * window20 / deaths.length) : 0}%`,
      'person clears': P.filter(r => r.cleared).length + '/6',
      'person median score, rank': (() => { const m = median(ranks); return m.toFixed(1) + ' ' + P.find(r => r.score === m).rank; })(),
      'careful clears, time (s)': C.filter(r => r.cleared).length + '/6, ' + rng(C.map(r => r.secs)),
      'kills in the first 30 s, careful; longest without': rng(C.map(r => r.kills30), 0) + '; ' + rng(C.map(r => r.still30)) + ' s',
      'kills in the air, careful': rng(C.map(r => r.airKills), 0),
      'sprayer: seeds with a collapse': S.filter(r => r.deaths > 0).length + '/6',
      'walker clears': Wk.filter(r => r.cleared).length + '/6',
      'music L1 share, careful (§8.6: 40-70%); closest changes (bars)': pct(C.map(r => r.l1Share)) + '; ' + Math.min(...C.map(r => r.layerClosest)),
      'collapse to control (s), person': P.flatMap(r => r.toControl).length ? rng(P.flatMap(r => r.toControl), 2) : '—',
      ...(P[0].boss ? bossTable(C, P) : {}),
    };
  }

  return { out, start, table: () => ({ set: out.set, desktop: out.desk && table(out.desk), touch: out.touch && table(out.touch) }),
           SECTIONS, sectionOf, oneRun, getRun, hazardsOnMap };
})();
'scorecard ok';
