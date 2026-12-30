/* Checks for levels 2 to 7, run inside a level page (levelN.html).
 *
 * Reachability: a search over places he can stand, trying runs, jumps and
 * second jumps with the game's own movement code, with toys taken out and no
 * damage. It says whether every flag, key, hidden item and the boss can be
 * got to. It says nothing about how hard that is for a person. The same search
 * is run again with one thing taken from him (the dash, the gun) to show the
 * spots that ask for it do ask for it, and with each way of a fork shut.
 * Whole level: a player that looks a moment ahead walks it from the first step
 * to the last blow, with toys, traps, gates and ambushes all on and damage
 * counted, on easy and on normal.
 * Boss: one player who never dodges and must lose, one who dodges (a choice
 * every 0.3 s, one in six of them wrong) and must win. */

// a player who looks ahead: tries each thing he could do with the game's own
// code, puts everything back, then does the best of them
const LevelBots = () => {
  const A = window.Level, L = A.L, DT = 1 / 60, swim = L.physics.extra === 'swim';
  const clear = () => { for (const k in A.keys) A.keys[k] = false; };
  const easyOn = on => (on ? localStorage.setItem('ts-sw-easy', '1') : localStorage.removeItem('ts-sw-easy'));
  const ACTS = [];
  for (const d of [0, -1, 1]) { ACTS.push({ d }, { d, j: 1 }, { d, j: 1, short: 1 }); if (d && !swim) ACTS.push({ d, j: 1, dash: 1 }); }
  const press = (a, f) => {
    A.keys.left = a.d < 0; A.keys.right = a.d > 0; A.keys.down = false;
    A.keys.jump = !!a.j && (a.dash ? f < 8 || (f > 10 && f < 24) : a.short ? f < 5 : swim ? f % 18 < 12 : f < 24);
  };
  const intoArena = () => { A.reset(); A.start(); A.god = false; A.noAmbush = true; for (const t of A.toys) t.dead = true; A.warp(L.boss.arena + 80, L.boss.floor); clear(); };
  // never moves; fires while it is stopped, or all the time
  function still(easy, hold, secs = 150) {
    easyOn(easy); intoArena(); let t = 0;
    for (; t < secs && A.state !== 'clear' && !A.deaths; t += DT) {
      const k = A.boss, p = A.hero, dx = k.x + k.w / 2 - p.x - 7;
      clear(); A.keys.fire = p.shots > 0 && (hold || k.mode === 'stuck');
      if (Math.sign(dx) !== p.facing && p.ground && !p.vx) A.keys[dx > 0 ? 'right' : 'left'] = Math.floor(t * 60) % 30 === 0;     // turns to face it
      A.update(DT);
    }
    clear(); easyOn(false);
    return { won: A.state === 'clear', secs: t, hp: A.boss.hp, max: A.boss.max, wind: Math.round(A.hero.wind) };
  }
  let act = ACTS[0], f = 99, rest = 0;
  function fightStep(slip, beat) {
    const p = A.hero, k = A.boss;
    if (f >= beat && k.mode !== 'wake' && k.mode !== 'dead' && k.mode !== 'gone' && p.down <= 0) {
      f = 0;
      if (Math.random() < 1 / slip) act = ACTS[Math.floor(Math.random() * ACTS.length)];
      else {
        const was = A.save(), deaths = A.deaths; let best = -1e9;
        for (const a of ACTS) {
          A.load(was);
          for (let i = 0; i < 48 && A.state === 'play'; i++) { press(a, i); A.keys.fire = A.boss.mode === 'stuck' && A.hero.shots > 0; A.update(DT); }
          const q = A.hero, b = A.boss, dx = Math.abs(b.x + b.w / 2 - q.x - 7);
          const v = (q.wind - was.p.wind) * 10 + (was.boss.hp - b.hp) * 6 - Math.abs(dx - 150) * 0.05 - Math.abs(q.x - L.boss.arena - 240) * 0.02 - (a.j ? 1 : 0) - (A.deaths > deaths ? 5000 : 0) + (A.state === 'clear' ? 500 : 0);
          if (v > best) { best = v; act = a; }
        }
        A.load(was);
      }
    }
    press(act, f++);
    const h = A.hero, dx = A.boss.x + A.boss.w / 2 - h.x - 7;
    if (h.shots <= 0) rest = 1.3; rest -= DT;
    A.keys.fire = rest <= 0 && A.boss.mode === 'stuck';
    if (!act.d && Math.sign(dx) !== h.facing && f % 20 === 1) A.keys[dx > 0 ? 'right' : 'left'] = true;
    A.update(DT);
  }
  function dodger(easy, secs = 240) {
    easyOn(easy); intoArena(); let t = 0; f = 99; rest = 0;
    A.quiet = true;
    for (; t < secs && A.state !== 'clear' && !A.deaths; t += DT) fightStep(6, 18);
    A.quiet = false; clear(); easyOn(false);
    return { won: A.state === 'clear', secs: t, hp: A.boss.hp, max: A.boss.max, wind: Math.round(A.hero.wind) };
  }
  // the whole level. `far(x, y)` says how long the rest of the way is from a place, or null
  function walk(easy, plans, far, secs = 900, careful = false) {
    easyOn(easy); localStorage.setItem('ts-sw-auto', '1');
    A.reset(); A.start(); A.god = false; A.noAmbush = false; A.quiet = true; clear();
    const note = []; let t = 0, lastX = 0, calls = 0, best = 1e9, since = 0, lowest = 100, fights = 0; f = 99;
    const REACH = swim ? 260 : 140;
    const jam = new Map();                                   // how often he has stood here before: the longer, the less he likes it
    const spot = p => Math.round(p.x / 30) + ',' + Math.round(p.y / 30);
    const whole = plans.concat([{ dir: 0, walk: 0.25 }, { dir: 0, walk: 0.8 }]);
    const tricks = [];                                       // for a bell or a bar in the way: step off, turn, fire
    for (const back of [0, 0.3, 0.6, 0.9]) for (const hop of [0, 1]) tricks.push({ trick: back, hop, dir: -1 });
    const keysFor = (plan, i, p) => {
      const s = i * DT; clear();
      if (plan.trick !== undefined) {
        const u = s - plan.trick; if (u < 0) A.keys.left = true; else if (u < 0.05) A.keys.right = true; else { A.keys.fire = p.shots > 0; A.keys.jump = !!plan.hop && u % 0.8 < 0.3; }
        return s >= plan.trick + 1.6;
      }
      const dir = plan.then !== undefined ? (s > (plan.rest ? plan.rest * 0.7 : 0.22) ? plan.then : 0) : plan.dir;
      A.keys.left = dir < 0; A.keys.right = dir > 0; A.keys.down = !!plan.down && s < 0.1;
      if (plan.walk) return s >= plan.walk;
      let j = s >= plan.at && s < plan.at + (plan.short || 0.6);
      if (plan.again && s >= plan.at + plan.again - 0.04 && s < plan.at + plan.again) j = false;
      if (plan.strokes && s > plan.at + 0.2) j = s < (plan.rest || 9) && ((s - plan.at) % plan.strokes) > 0.05;
      A.keys.jump = j;
      return i > 6 && s > plan.at + 0.1 && p.ground;
    };
    const live = () => A.toys.reduce((n, e) => n + (e.dead ? 0 : e.bubble > 0 ? 0.5 : e.hp), 0);
    const rung = () => A.bells().filter(b => b.lit > 0).length + A.gates.filter(q => q.gone).length * 3;
    const bars = () => A.SOLIDS.reduce((n, q) => n + (q.kind === 'loose' && q.h > 60 && !q.gone ? q.hp : 0), 0);
    const up = () => A.lifts.filter(q => q.up > 0).length;
    while (t < secs && A.state !== 'clear') {
      const p = A.hero, k = A.boss;
      if (p.down > 0) { clear(); A.update(DT); t += DT; if (p.down <= 0 || A.hero !== p) note.push(`fell at ${Math.round(p.x)}`); continue; }
      if (k.mode !== 'sleep') { if (!fights++) note.push(`boss at ${t.toFixed(0)}s with ${Math.round(p.wind)} wind`); fightStep(6, 18); t += DT; lowest = Math.min(lowest, A.hero.wind); continue; }
      if (careful && p.ground && !(swim && p.air < 50)) {                       // looks before each move, and stops for a toy in the way
        const foeNear = () => A.toys.some(e => !e.dead && e.x > A.hero.x - 60 && e.x - A.hero.x < 230 && Math.abs(e.y + e.h - A.hero.y - 34) < 90);
        clear(); const wind = p.wind; let w = 0;
        for (; w < (foeNear() ? 2.2 : 0.35) && A.hero === p && p.wind >= wind && A.boss.mode === 'sleep'; w += DT) { A.update(DT); t += DT; }
        if (A.hero !== p || A.boss.mode !== 'sleep' || p.down > 0) continue;
      }
      const was = A.save(), n0 = { live: live(), rung: rung(), bars: bars(), up: up(), deaths: A.deaths, d: far(p.x, p.y) };
      const near = A.bells().some(b => !(b.lit > 0) && Math.abs(b.x - p.x) < 420) || A.SOLIDS.some(q => q.kind === 'loose' && q.h > 60 && !q.gone && Math.abs(q.x - p.x) < 260);
      let top = -1e9, go = whole[0];
      const tryOne = (plan, i0) => {
        A.load(was); let i = 0;
        for (; i < REACH; i++) { if (keysFor(plan, i, A.hero)) break; A.update(DT); if (A.deaths > n0.deaths || A.boss.mode !== 'sleep') break; }
        const q = A.hero, d = A.boss.mode !== 'sleep' ? 0 : far(q.x, q.y), bad = A.deaths > n0.deaths || (q.y + q.h > L.world.h - 6);
        const v = -(d === null ? 4000 : d) - (jam.get(spot(q)) || 0) * 25 - i * 0.6 - Math.max(0, was.p.wind - q.wind) * 12 - (bad ? 9000 : 0) - (swim ? Math.max(0, 55 - q.air) * 25 : 0) + (n0.live - live()) * 60 + (rung() - n0.rung) * 400 + (n0.bars - bars()) * 200 + (up() - n0.up) * 160 + (A.friend && A.friend.freed && !was.friend.freed ? 200 : 0) + i0;
        if (v > top) { top = v; go = plan; }
      };
      for (const plan of whole) tryOne(plan, Math.random() * 6);
      if (near && !was.lock) for (const plan of tricks) tryOne(plan, Math.random() * 6);
      A.load(was);
      jam.set(spot(p), (jam.get(spot(p)) || 0) + 1);
      const h = A.hero;
      for (let i = 0; i < REACH; i++) { if (keysFor(go, i, A.hero)) break; A.update(DT); t += DT; if (A.hero !== h || h.down > 0 || A.boss.mode !== 'sleep') break; }
      lowest = Math.min(lowest, A.hero.wind);
      const d = far(A.hero.x, A.hero.y);
      if (d !== null && d < best - 20) { best = d; since = t; } else if (t - since > 60 && !A.lock) { note.push(`stuck at ${Math.round(A.hero.x)},${Math.round(A.hero.y)}`); break; }
      if (++calls % 60 === 0) lastX = A.hero.x;
    }
    clear(); easyOn(false); localStorage.removeItem('ts-sw-auto'); A.quiet = false;
    return { won: A.state === 'clear', secs: t, deaths: A.deaths, x: Math.round(A.hero.x), lowest: Math.round(lowest), wind: Math.round(A.hero.wind), note: note.join(', '), stopped: A.stopped, beaten: A.beaten.size, friend: !!(A.friend && A.friend.freed) };
  }
  return { still, dodger, walk, clear, press, ACTS };
};

// runLevelTests('time') plays the level through as a careful player would, and says how long it took
async function runLevelTests(only) {
  const A = window.Level, L = A.L, out = [];
  const rec = (name, pass, detail) => out.push({ name: `${L.id}: ${name}`, pass: !!pass, detail: String(detail) });
  const raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0;
  const keep = Object.assign({}, localStorage);
  Sfx.muted = true;
  await new Promise(r => setTimeout(r, 100));
  const clear = () => { A.keys.left = A.keys.right = A.keys.jump = A.keys.fire = A.keys.down = false; };
  try {
    localStorage.setItem('ts-tank', '1');
    A.noAmbush = true; A.noPause = true;
    A.start(); A.reset(); A.god = true;
    for (const t of A.toys) t.dead = true;
    A.boss.mode = 'gone';
    const near = (p, x, y) => p.x < x + 12 && p.x + p.w > x && p.y < y + 14 && p.y + p.h > y;
    const plans = [];
    for (const dir of [-1, 1]) {
      plans.push({ dir, walk: 0.2 });
      for (const at of [0, 0.12]) {
        plans.push({ dir, at });
        plans.push({ dir, at, short: 0.1 });
        if (A.P.extra) for (const again of [0.2, 0.32, 0.45]) plans.push({ dir, at, again });
        if (L.physics.extra === 'swim') { plans.push({ dir, at, strokes: 0.3 }); if (!at) for (const rest of [0.7, 1.1, 1.6, 2.2]) plans.push({ dir, at, strokes: 0.3, rest }); }
      }
      plans.push({ dir: 0, at: 0, then: dir });
      plans.push({ dir, at: 0, short: 0.1, down: true }, { dir: 0, at: 0, short: 0.1, down: true, then: dir });
    }
    if (L.physics.extra === 'swim') for (const dir of [-1, 1]) for (const rest of [0.8, 1.4]) plans.push({ dir: 0, at: 0, then: dir, strokes: 0.3, rest });      // straight up, then over
    const LONG = L.physics.extra === 'swim' ? 280 : 150;
    const keyOf = (x, y) => `${Math.round(x / 14)},${Math.round(y / 8)}`;
    // o: noDash, noGun (gates shut, red books standing, sleepers on the floor), shut (a box he may not enter), quick (stop at the boss)
    const search = (o = {}) => {
      const got = { flags: new Set(), keys: new Set(), secrets: new Set(), friend: false };
      let arena = false, far = 0, tried = 0;
      const look = p => {
        L.flags.forEach(([x, y], i) => { if (Math.abs(p.x - x) < 40 && Math.abs(p.y + p.h - y) < 60) got.flags.add(i); });
        L.keys.forEach(([x, y], i) => { if (near(p, x, y)) got.keys.add(i); });
        L.secrets.forEach(([x, y], i) => { if (near(p, x, y)) got.secrets.add(i); });
        if (L.friend && near(p, L.friend[0], L.friend[1] - 18)) got.friend = true;
        if (p.x > L.boss.arena + 40 && p.ground && Math.abs(p.y + p.h - L.boss.floor) < 3) arena = true;
      };
      const links = new Map(), ways = new Set(), ends = new Set();        // where each place leads, which can end a visit there, which reach the boss
      const start = o.from || L.start, seen = new Set(), queue = [{ x: start[0], y: start[1] - 34 }];
      seen.add(keyOf(queue[0].x, queue[0].y));
      while (queue.length && tried < 400000 && !(o.quick && arena)) {
        const from = queue.shift(), here = keyOf(from.x, from.y);
        for (const plan of plans) {
          if (o.noDash && plan.again) continue;
          tried++;
          const p = A.hero;
          Object.assign(p, { x: from.x, y: from.y, vx: 0, vy: 0, ground: true, coyote: 0.09, buffer: 0, extra: 1, dash: 0, jumpWas: false, invuln: 0, air: 100, sprung: false, down: 0, wind: 100 });
          A.cam.x = Math.max(0, Math.min(L.world.w - A.View.w, from.x - 200)); A.cam.y = Math.max(0, Math.min(L.world.h - 270, from.y - 162));
          clear();
          for (const q of A.SOLIDS) { if (q.kind === 'loose') q.gone = !(o.noGun && q.h > 60); if (q.kind === 'gate') q.gone = !o.noGun; if (q.brittle) { q.gone = false; q.worn = q.back = 0; } }
          for (const e of A.lifts) { e.up = o.noGun ? 0 : 99; e.u = o.noGun ? 0 : 1; e.q.gone = !!o.noGun; e.q.y = e.y - e.k.h - 8 - e.rise * e.u; }
          let left = false;
          for (let f = 0; f < LONG; f++) {
            const t = f / 60;
            const dir = plan.then !== undefined ? (t > (plan.rest ? plan.rest * 0.7 : 0.22) ? plan.then : 0) : plan.dir;
            A.keys.left = dir < 0; A.keys.right = dir > 0; A.keys.down = !!plan.down && t < 0.1;
            if (o.noDash) p.extra = 0;
            if (plan.walk) A.keys.jump = false;
            else {
              let j = t >= plan.at && t < plan.at + (plan.short || 0.6);
              if (plan.again && t >= plan.at + plan.again - 0.04 && t < plan.at + plan.again) j = false;
              if (plan.strokes && t > plan.at + 0.2) j = t < (plan.rest || 9) && ((t - plan.at) % plan.strokes) > 0.05;
              A.keys.jump = j;
            }
            A.update(1 / 60);
            if (o.shut && A.hero === p && p.x + p.w > o.shut[0] && p.x < o.shut[0] + o.shut[2] && p.y + p.h > o.shut[1] && p.y < o.shut[1] + o.shut[3]) break;
            look(p);
            const there = p.x > L.boss.arena + 40 && p.ground && Math.abs(p.y + p.h - L.boss.floor) < 3;
            if (there) ends.add(here);
            if (A.hero !== p || p.y + p.h > L.world.h - 3 || p.down > 0 || there) ways.add(here);
            if (A.hero !== p) break;
            if (!p.ground) left = true;
            if (p.y + p.h > L.world.h - 3 || p.down > 0) break;
            if (plan.walk ? t >= plan.walk : p.ground && left) {
              if (p.ground) {
                const k = keyOf(p.x, p.y);
                if (!links.has(k)) links.set(k, new Map());
                const l = links.get(k); if (!(l.get(here) <= f)) l.set(here, f);
                if (!seen.has(k)) { seen.add(k); queue.push({ x: p.x, y: p.y }); far = Math.max(far, p.x); }
              }
              break;
            }
          }
        }
      }
      return { got, arena, far, seen, links, ways, ends, cut: queue.length > 0 };
    };
    const main = search(), { got, arena, far, seen, links, ways } = main, queue = { length: main.cut ? 1 : 0 };
    clear();
    const all = (set, list) => `${set.size}/${list.length}` + (set.size < list.length ? ' missing ' + list.map((v, i) => (set.has(i) ? null : `(${v})`)).filter(Boolean).join(' ') : '');
    // every place he can get to must lead on to the boss, or to a fall that starts him again
    const out2 = new Set(ways), todo = [...ways];
    while (todo.length) for (const k of (links.get(todo.pop()) || new Map()).keys()) if (!out2.has(k)) { out2.add(k); todo.push(k); }
    const trapped = [...seen].filter(k => !out2.has(k));
    rec('nowhere he can get into but not out of', !queue.length && !trapped.length, `${trapped.length} of ${seen.size} places` + (trapped.length ? ' e.g. ' + trapped.slice(0, 4).map(k => k.split(',').map((v, i) => v * (i ? 8 : 14)).join(':')).join(' ') : '') + (queue.length ? ', search cut short' : ''));
    rec('every flag can be reached', got.flags.size === L.flags.length, all(got.flags, L.flags) + `, furthest x ${Math.round(far)}, ${seen.size} places`);
    rec('the boss arena can be reached', arena, `furthest x ${Math.round(far)}, arena ${L.boss.arena}`);
    rec('every key can be picked up', got.keys.size === L.keys.length, all(got.keys, L.keys));
    rec('all three hidden items can be picked up', got.secrets.size === L.secrets.length, all(got.secrets, L.secrets));

    // how long the rest of the way is from each place, by the quickest of the hops the search found
    const dist = new Map(), heap = [...main.ends].map(k => [30, k]);
    while (heap.length) {
      let m = 0; for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[m][0]) m = i;
      const [d, k] = heap[m]; heap[m] = heap[heap.length - 1]; heap.pop();
      if (dist.has(k)) continue;
      dist.set(k, d);
      for (const [from, cost] of links.get(k) || []) if (!dist.has(from)) heap.push([d + cost, from]);
    }
    const restOfWay = (x, y) => {
      const cx = Math.round(x / 14), cy = Math.round(y / 8); let best = null;
      for (let r = 0; r < (L.physics.extra === 'swim' ? 14 : 3) && best === null; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const d = dist.get(`${cx + i},${cy + j}`); if (d !== undefined && (best === null || d + r * 6 < best)) best = d + r * 6; }
      return best;
    };
    if (L.friend) rec('the lost toy can be reached', got.friend, `at ${L.friend}`);

    // ---- the spots that ask for the dash and for the gun do ask for them, and give another go
    if (L.physics.extra !== 'swim') { const q = search({ noDash: true, quick: true }); rec('the dash is needed to get through', !q.arena, `without it he gets to x ${Math.round(q.far)} of ${L.boss.arena}`); }
    { const q = search({ noGun: true, quick: true }); rec("the level's gun is needed to get through", !q.arena, `with nothing shot he gets to x ${Math.round(q.far)} of ${L.boss.arena}`); }
    for (const [i, k] of (L.forks || []).entries()) for (const way of ['high', 'low']) {
      const q = search({ from: k.from, shut: k[way], quick: true });
      rec(`fork ${i + 1}: he can go on with the ${way} way shut`, q.arena, `gets to x ${Math.round(q.far)}`);
    }

    const bots = LevelBots();
    if (only === 'time') return [false, true].map(easy => { const q = bots.walk(easy, plans, restOfWay, 900, true); return `${easy ? 'easy' : 'normal'}: ${q.won ? 'won' : 'not won, at x ' + q.x} in ${q.secs.toFixed(0)}s, ${q.deaths} collapses, least wind ${q.lowest}; ${q.note}`; }).join(' | ');
    // ---- the whole level, first step to last blow, everything on
    for (const easy of [false, true]) {
      let q, runs = 0;
      do q = bots.walk(easy, plans, restOfWay); while (!q.won && ++runs < 2);
      rec(`it can be played from end to end on ${easy ? 'easy' : 'normal'}`, q.won && q.beaten === (L.ambush || []).length, `${q.won ? 'won' : 'NOT won, at x ' + q.x} in ${q.secs.toFixed(0)}s, ${q.deaths} collapses, least wind ${q.lowest}, ${q.stopped} stopped, ${q.beaten} ambushes, friend ${q.friend}; ${q.note}`);
    }
    // ---- the boss
    const told = q => `${q.won ? 'won' : 'lost'} in ${q.secs.toFixed(0)}s, boss ${q.hp}/${q.max}, wind ${q.wind}`;
    for (const easy of [false, true]) {
      const how = easy ? 'easy' : 'normal', a = bots.still(easy, false), b = bots.still(easy, true);
      rec(`a player who never dodges loses to the boss on ${how}`, !a.won && !b.won, `${told(a)}; firing all the time ${told(b)}`);
      const go = []; for (let i = 0; i < 6; i++) go.push(bots.dodger(easy));
      const winds = go.filter(q => q.won).map(q => q.wind).sort((x, y) => x - y), mid = winds[winds.length >> 1] || 0;
      rec(`a player who dodges beats it comfortably on ${how}`, winds.length >= 5 && mid >= 35, `won ${winds.length} of 6, wind left ${winds.join(' ')}, ${Math.round(go.reduce((n, q) => n + q.secs, 0) / 6)}s each`);
    }
    // below half its health it does something it did not do before
    {
      A.reset(); A.start(); A.god = true; A.noAmbush = true; for (const e of A.toys) e.dead = true; A.warp(L.boss.arena + 200, L.boss.floor);
      const ways2 = [new Set(), new Set()]; let raged = false, struck = false;
      for (let i = 0; i < 60 * 60; i++) { const k = A.boss; if (i === 60 * 25) k.hp = Math.floor(k.max / 2) + 1; if (i > 60 * 25 && !struck && k.mode === 'stuck') { struck = k.hp <= k.max / 2; A.shots.push({ x: k.x + k.w / 2, y: k.y + k.h / 2, w: 4, h: 4, vx: 1, vy: 0, life: 0.1, kind: 'cork' }); } A.update(1 / 60); if (k.mode === 'rage') raged = true; if (k.mode === 'strike') ways2[k.hp <= k.max / 2 ? 1 : 0].add(k.style + (+k.again || '')); if (A.foe.some(f => f.marble)) ways2[k.hp <= k.max / 2 ? 1 : 0].add('marbles'); }
      rec('below half its health the boss does something new', (raged || L.boss.base === 'winder') && [...ways2[1]].some(w => !ways2[0].has(w)), `before: ${[...ways2[0]].join()}; after: ${[...ways2[1]].join()}`);
    }

    // every ambush opens again once its waves are stopped
    A.noAmbush = false;
    for (let i = 0; i < L.ambush.length; i++) {
      A.reset(); A.start(); A.god = true;
      for (const t of A.toys) t.dead = true;
      const a = L.ambush[i], y = a.waves[0].reduce((m, d) => (L.kinds[d[0]].base === 'flyer' ? m : d[2]), L.floor);
      for (let j = 0; j < i; j++) A.beaten.add(j);
      A.warp(a.lo + 200, y);
      let t = 0, locked = false;
      for (; t < 120 && !A.beaten.has(i); t += 1 / 60) {
        const p = A.hero, live = A.toys.filter(e => !e.dead);
        clear();
        if (A.lock) locked = true;
        const e = live.sort((u, v) => Math.abs(u.x - p.x) - Math.abs(v.x - p.x))[0];
        if (e) {
          const dx = e.x + e.w / 2 - (p.x + p.w / 2);
          if (Math.abs(dx) > 90 || Math.sign(dx) !== p.facing) { A.keys.right = dx > 0; A.keys.left = dx < 0; }
          A.keys.fire = p.shots > 0 && Math.floor(t / 3) % 4 !== 3;
          A.keys.jump = e.y + e.h < p.y + 10 && Math.floor(t * 2.2) % 2 === 0;
        }
        A.update(1 / 60);
      }
      const left = A.toys.filter(e => !e.dead).map(e => `${e.type}@${Math.round(e.x)},${Math.round(e.y)}`).join(' ');
      rec(`ambush ${i + 1} starts and can be cleared`, locked && A.beaten.has(i), `${locked ? 'locked' : 'never locked'}, ${A.beaten.has(i) ? 'cleared' : 'NOT cleared'} in ${t.toFixed(0)}s ${left}`);
    }

    // clearing with everything found: three stars, and in the Bookcase the secret opens
    A.noAmbush = true; localStorage.removeItem('ts-tank'); localStorage.removeItem('ts-pearl'); localStorage.removeItem(`ts-${L.id}-stars`);
    if (!L.secret) {
      A.reset(); A.start(); A.god = true;
      for (const [x, y] of L.secrets) { const p = A.hero; A.warp(x, y + 30); p.x = x; p.y = y - 6; p.vy = 0; A.update(1 / 60); }
      A.warp(L.boss.arena + 80, L.boss.floor); A.update(1 / 60); A.boss.mode = 'dead'; A.boss.m = 0.05;
      for (let i = 0; i < 20; i++) A.update(1 / 60);
      A.skip(); A.draw();
      const stars = +localStorage.getItem(`ts-${L.id}-stars`), tank = localStorage.getItem('ts-tank') === '1';
      rec('three stars for a full clear', A.state === 'clear' && stars === 3, `${A.state}, ${stars} stars`);
      const btn = document.getElementById('secret');
      rec(L.unlocks ? 'all bookmarks open the secret level' : 'it does not open the secret', L.unlocks ? tank && btn && !btn.hidden : !tank, `ts-tank ${tank}`);
    }

    // helpers go when the boss does, and nothing hurts him after
    A.reset(); A.start(); A.noAmbush = true; A.god = false; A.warp(L.boss.arena + 80, L.boss.floor);
    for (let i = 0; i < 150; i++) A.update(1 / 60);
    A.boss.hp = 1; A.boss.mode = 'dead'; A.boss.m = 1; const wind = A.hero.wind;
    A.foe.push({ x: A.hero.x, y: A.hero.y + 10, w: 6, h: 6, vx: 0, vy: 0, life: 1 });
    for (let i = 0; i < 30; i++) A.update(1 / 60);
    rec('nothing hurts him once the boss is beaten', A.hero.wind === wind && A.deaths === 0, `wind ${wind} to ${A.hero.wind}`);
    // pause: the menu shows, the clock stops, resume carries on
    A.reset(); A.start(); A.setPause(true); const m = document.querySelector('.pausemenu');
    const shown = m && !m.hidden; m.querySelector('[data-do=on]').click();
    rec('pause shows a menu and resume leaves it', shown && m.hidden && !A.paused, '');

    // walking right from the start, hopping now and then, never locks him out of the boss room
    A.reset(); A.start(); A.god = true; A.noAmbush = true;
    let stuckOut = false;
    for (let i = 0; i < 60 * 45; i++) {
      A.keys.right = true; A.keys.jump = i % 90 < 30 && i > 60 * 20; A.update(1 / 60);
      if (A.boss.mode !== 'sleep' && L.physics.extra !== 'swim' && A.hero.y > L.boss.floor + 20) { stuckOut = true; break; }
    }
    A.keys.right = A.keys.jump = false;
    rec('walking the floor never wakes the boss from outside its room', !stuckOut, stuckOut ? 'woke while he was below' : '');
    // a charging boss can be jumped by someone who presses jump as it comes
    if (L.physics.extra !== 'swim' && (L.boss.trick !== 'suck')) {
      let tried = 0, cleared = 0;
      for (const gap of [6, 14, 22, 30, 38, 46, 54, 62, 70, 80, 95, 110]) {
        A.reset(); A.start(); A.god = false; A.noAmbush = true; for (const e of A.toys) e.dead = true;
        A.warp(L.boss.arena + 200, L.boss.floor);
        for (let i = 0; i < 140; i++) A.update(1 / 60);
        const k = A.boss, p = A.hero;
        p.invuln = 0; p.wind = 100; A.foe.length = 0;
        k.style = L.boss.base === 'lunge' ? 'lunge' : 'roll'; k.mode = 'strike'; k.dir = -1; k.x = p.x + p.w + gap; k.y = L.boss.floor - k.h; k.vx = -(L.boss.speed || 230); k.again = true;
        const wind = p.wind; let hop = false;
        for (let i = 0; i < 60 && k.mode === 'strike'; i++) { if (!hop && k.x - (p.x + p.w) < gap - 1) hop = true; A.keys.jump = hop; A.foe.length = 0; A.update(1 / 60); }
        A.keys.jump = false; tried++; if (p.wind >= wind) cleared++;
      }
      rec('its charge can be jumped', cleared >= 3, `cleared from ${cleared} of ${tried} distances`);
    }
    // the set piece is passable with damage on
    const piece = L.chase ? [L.chase.from - 60, L.chase.to + 40] : L.tide ? [L.tide.x0 - 35, L.tide.x1 + 40] : L.lantern ? [L.lantern.x - 8, L.lantern.to + 20] : null;
    if (piece) {
      let ok = 0, notes = '';
      for (const wait of [0, 1, 2, 3, 4, 5]) {
        A.reset(); A.start(); A.god = false; A.noAmbush = false; L.ambush.forEach((a, i) => A.beaten.add(i)); for (const e of A.toys) if (!L.lantern) e.dead = true;
        const floorAt = x => Math.min(...A.SOLIDS.filter(q => q.h > 12 && !q.mover && x >= q.x && x < q.x + q.w).map(q => q.y));
        A.warp(piece[0], L.lantern ? L.lantern.y : L.tide ? L.floor : floorAt(piece[0] + 8)); clear();
        for (let i = 0; i < wait * 60 && !L.chase; i++) A.update(1 / 60);
        let hold = 0; const h = A.hero;
        for (let i = 0; i < 1500 && A.hero === h && h.x < piece[1] && !A.deaths; i++) {
          A.keys.right = true;
          if (h.ground && !A.SOLIDS.some(q => !q.gone && h.x + 20 >= q.x && h.x + 20 < q.x + q.w && q.y >= h.y + h.h - 6 && q.y <= h.y + h.h + (L.tide ? 3 : 70))) hold = 0.3;
          A.keys.jump = hold > 0; hold -= 1 / 60; A.update(1 / 60);
        }
        clear();
        if (A.hero === h && h.x >= piece[1]) ok++;
        if (L.lantern) notes = `, toys left in the last room ${A.toys.filter(e => !e.dead && !e.wave && e.x > L.boss.arena).length}, wind ${Math.round(A.hero.wind)}`;
      }
      rec('the set piece can be got through with damage on', ok >= (L.tide ? 2 : 4) && !/room [1-9]/.test(notes), `${ok} of 6 start times${notes}`);
    }

    // the boss can come apart, every frame of it drawn, without an error
    {
      let bad = '', n = 0;
      for (let go = 0; go < 4 && !bad; go++) {
        A.reset(); A.start(); A.god = true; A.noAmbush = true; A.warp(L.boss.arena + 100, L.boss.floor);
        for (let i = 0; i < 150; i++) A.update(1 / 60);
        A.boss.hp = 0; A.boss.mode = 'dead'; A.boss.m = 2.4; A.boss.ticked = false;
        try { for (let i = 0; i < 200; i++, n++) { A.update(1 / 60); A.draw(); } } catch (e) { bad = String(e); }
      }
      rec('the boss comes apart without an error', !bad && A.state === 'clear', bad || `${n} frames drawn, ${A.state}`);
    }

    // an ambush cannot be dropped out of
    if (L.ambush && L.ambush.length && L.ambush[0].waves[0].some(d => L.kinds[d[0]].base !== 'flyer')) {
      A.reset(); A.start(); A.god = true; A.noAmbush = false;
      const a = L.ambush[0], w = a.waves[0].find(d => L.kinds[d[0]].base !== 'flyer');
      A.warp(a.lo + 200, w[2]);
      for (let i = 0; i < 90; i++) A.update(1 / 60);
      const y = A.hero.y;
      for (let i = 0; i < 90; i++) { A.keys.down = true; A.keys.jump = i % 30 < 8; A.update(1 / 60); }
      for (let i = 0; i < 90; i++) { A.keys.down = A.keys.jump = false; A.update(1 / 60); }
      rec('an ambush cannot be dropped out of', A.lock && Math.abs(A.hero.y - y) < 6, `locked ${!!A.lock}, moved ${Math.round(A.hero.y - y)}`);
      clear();
    }

    // ---- the engine fixes of REVIEW-FABLE, each measured the way the review did
    const step = n => { for (let i = 0; i < n; i++) A.update(1 / 60); };
    const calm = () => { clear(); A.reset(); A.start(); A.god = true; A.noAmbush = true; for (const e of A.toys) e.dead = true; step(60); };
    const swims = L.physics.extra === 'swim';
    {
      calm(); let hi = A.cam.y, lo = hi;
      A.keys.jump = true; for (let i = 0; i < 70; i++) { if (i > 25) A.keys.jump = false; step(1); hi = Math.max(hi, A.cam.y); lo = Math.min(lo, A.cam.y); }
      rec('the picture holds still through a jump on the flat', hi - lo < 1, `moved ${(hi - lo).toFixed(1)} px`);
      calm(); A.keys.right = true; step(60);
      const e = A.toys[0]; let flips = 0, face = A.hero.facing; A.keys.fire = true;
      for (let i = 0; i < 50; i++) { Object.assign(e, { dead: false, hp: 99, x: A.hero.x - 50, y: A.hero.y + 5, mode: 'idle', cool: 9 }); step(1); if (A.hero.facing !== face) { flips++; face = A.hero.facing; } }
      rec('running and firing with a toy behind, he never turns round', flips === 0, `${flips} turns in 50 frames`);
    }
    if (!swims) {
      calm(); A.keys.jump = true; let air = 0; do { step(1); air++; if (air > 20) A.keys.jump = false; } while (!A.hero.ground && air < 200);
      const bad = []; let poses = new Set();
      for (let early = 1; early <= 6; early++) {
        calm(); A.keys.jump = true; for (let n = 1; n <= air - early; n++) { step(1); poses.add(A.pose); if (n > 20) A.keys.jump = false; }
        A.keys.jump = true; let up = false, dashed = false; for (let i = 0; i < 20; i++) { step(1); up = up || A.hero.vy < -200; dashed = dashed || A.hero.dash > 0; }
        if (!up || dashed) bad.push(early);
      }
      rec('jump pressed 1 to 6 frames before landing is a jump, not a dash', !bad.length, bad.length ? 'failed at ' + bad.join() : `a jump lasts ${air} frames`);
      rec('a jump stretches, tucks, floats and reaches, and never crouches in the air', ['rise1', 'rise2', 'float', 'fall1', 'fall2'].every(n => poses.has(n)) && !poses.has('crouch'), [...poses].join());
      // a dash goes through a shot; standing there does not
      const through = dash => {
        calm(); A.god = false; const p = A.hero; p.invuln = 0; const w = p.wind;
        A.keys.jump = true; step(8); A.keys.jump = false; step(2); if (dash) { A.keys.jump = true; step(1); }
        A.foe.push({ x: p.x + 4, y: p.y + 10, w: 6, h: 6, vx: 0, vy: 0, life: 1 }); step(2); A.foe.length = 0; clear(); return w - p.wind;
      };
      rec('a dash passes through a shot that would have hit', through(true) === 0 && through(false) > 0, `dashing lost ${through(true)}, not dashing lost ${through(false)}`);
      calm(); const was = Object.assign({}, A.heard); A.keys.right = true; step(60); A.keys.jump = true; step(6); A.keys.jump = false; step(50); A.keys.fire = true; step(12); clear();
      const more = k => (A.heard[k] || 0) - (was[k] || 0);
      rec('he can be heard: steps, a landing, and the gun\'s own sound', more('step') > 3 && more('land') > 0 && more(L.gun && L.gun.kind && L.gun.kind !== 'cork' ? L.gun.kind : 'shoot') > 0, `steps ${more('step')}, landings ${more('land')}`);
    }
    if (L.softFall) {
      const wide = A.SOLIDS.filter(q => !q.mover && !q.gone && q.w > 300 && q.x > 100).sort((a, b) => a.x - b.x)[0];
      calm(); A.warp(wide.x + 200, wide.y); step(10);
      const at = A.safe && A.safe.x; A.god = false; A.hero.invuln = 0; A.hero.y = L.world.h + 5; A.hero.vy = 100; step(1);
      rec('a fall puts him back on the last floor he stood on', at !== null && Math.abs(A.hero.x - at) < 2 && !A.deaths, `last floor x ${at && Math.round(at)}, back at ${Math.round(A.hero.x)}`);
    }
    {
      calm(); A.god = false; A.warp(L.start[0] + 500, L.floor); step(5); A.hero.wind = 1; A.hero.invuln = 0;
      A.foe.push({ x: A.hero.x, y: A.hero.y + 10, w: 6, h: 6, vx: 0, vy: 0, life: 1 }); let cut = 0;
      for (let i = 0; i < 140 && A.deaths < 2; i++) { const c = A.cam.x, h = A.hero; step(1); if (A.hero !== h) { cut = Math.abs(A.cam.x - Math.max(0, A.hero.x - A.View.w * 0.42)) < 12 && A.wipe > 0; break; } }
      rec('after a collapse the screen wipes to the flag, with no slide', !!cut, `wipe ${A.wipe.toFixed(1)}`);
    }
    // toys in an ambush come to him from the far side
    if (L.ambush && L.ambush.length) {
      calm(); A.noAmbush = false; const a = L.ambush[0], y = a.waves[0].reduce((m, d) => (L.kinds[d[0]].base === 'flyer' ? m : d[2]), L.floor);
      A.warp(a.lo + 130, y); for (let i = 0; i < 200 && !A.toys.some(e => e.wave); i++) step(1);
      const wave = A.toys.filter(e => e.wave); let slow = '';
      // as far off as the floor lets them be, with nothing in reach of him
      for (const e of wave) { e.cool = 99; e.x = a.lo + 440; e.hx = e.x; if (e.k.base !== 'flyer') { e.y = y - e.h; e.hy = e.y; } }
      const p = A.hero, from = wave.map(e => e.x); p.x = a.lo + 20;
      for (let i = 0; i < 60 * 8; i++) { p.x = a.lo + 20; step(1); }
      wave.forEach((e, i) => { const gone = from[i] - e.x; if (gone < 40) slow += ` ${e.type} moved ${Math.round(gone)}`; });
      rec('toys in an ambush walk to him from the far side', wave.length > 0 && !slow, slow || `${wave.length} came`);
      A.noAmbush = true;
    }
    // every toy has a drawing for each thing it does, all the size of its standing one
    {
      const bad = [];
      for (const [name, k] of Object.entries(L.kinds)) for (const [mode, m] of [['idle', 0], ['tell', 0.5], ['tell', 0.25], ['tell', 0.01], ['go', 0.75], ['go', 0.3], ['open', 1], ['rest', 0.5], ['back', 0]]) for (const hurt of [0, 0.2]) {
        const [, rows] = A.toyFrame({ mode, m, tellFor: 0.5, t: 1.3, hurt, struck: 0, k }, k, mode === 'idle', false);
        if (!rows || !rows.length || (k.hi && (rows.length !== k.hi.length || Math.max(...rows.map(r => r.length)) !== Math.max(...k.hi.map(r => r.length))))) bad.push(name + ' ' + mode);
      }
      rec('every toy has a drawing for everything it does', !bad.length, bad.join() || Object.keys(L.kinds).join());
      calm(); const e = A.toys.find(q => q.k.base !== 'flyer') || A.toys[0]; Object.assign(e, { dead: false, hp: 1, x: A.hero.x + 60, y: A.hero.y }); A.keys.fire = true;
      for (let i = 0; i < 90 && !e.dead; i++) { e.x = A.hero.x + 60; e.lo = e.x - 40; e.hi = e.x + 40; e.y = e.hy = A.hero.y + 34 - e.h; e.cool = 9; e.mode = e.k.base === 'shell' ? 'open' : 'idle'; e.m = 1; step(1); if (e.bubble > 0) e.bubble = 0.01; }
      clear(); rec('a beaten toy comes apart in pieces', e.dead && A.wrecks.length >= 2, `${e.type}: ${A.wrecks.length} pieces`); A.draw();
    }
    // ---- the fixes of REVIEW-FABLE2
    const lair = () => { calm(); A.god = false; A.warp(L.boss.arena + 200, L.boss.floor); for (let i = 0; i < 200 && A.boss.mode === 'sleep'; i++) step(1); step(140); };
    {
      // a boss that has just stopped to aim gives a moment before it can hurt by touch
      lair(); const k = A.boss; k.mode = 'back'; k.m = 0; k.style = undefined;
      for (let i = 0; i < 300 && k.mode !== 'aim'; i++) { A.hero.invuln = 1; step(1); }
      const touch = () => { const p = A.hero; p.invuln = 0; p.wind = 100; p.slip = 0; A.foe.length = 0; p.x = k.x + k.w / 2 - 7; p.y = k.y + k.h - 36; p.vy = 0; step(1); return 100 - p.wind; };
      const first = touch(), grace = k.grace; while (k.mode === 'aim' && k.grace > 0) { A.hero.invuln = 1; step(1); }
      const then = k.mode === 'aim' ? touch() : -1;
      rec('a boss just stopped warns before it hurts by touch', first === 0 && grace > 0.4 && then !== 0, `at once ${first}, after the grace ${then}`);
    }
    {
      // some of the damage stays done, and Easy is offered after the second collapse, not the first
      localStorage.removeItem('ts-sw-easy'); lair(); const max = A.boss.max, seen = [];
      for (let life = 1; life <= 2; life++) {
        A.boss.hp = Math.round(max * 0.5); A.hero.wind = 1; A.hero.invuln = 0;
        A.foe.push({ x: A.hero.x, y: A.hero.y + 10, w: 6, h: 6, vx: 0, vy: 0, life: 1 }); step(1); step(110);
        seen.push([A.boss.hp, !A.offer.hidden]);
        if (life === 1) { A.warp(L.boss.arena + 200, L.boss.floor); step(160); }
      }
      rec('a collapse at the boss leaves some of the damage done, but not all', L.boss.base === 'winder' || seen.every(([hp]) => hp < max && hp > max * 0.6), `${seen.map(s => s[0]).join(', ')} of ${max}`);
      const shown = seen.map(s => s[1]); A.offer.querySelector('[data-do=yes]').click();
      rec('Easy is offered after two collapses at a boss, and one tap turns it on', !shown[0] && shown[1] && A.offer.hidden && !A.paused && localStorage.getItem('ts-sw-easy') === '1', `shown ${shown}, easy ${localStorage.getItem('ts-sw-easy')}`);
      localStorage.removeItem('ts-sw-easy');
    }
    {
      // coming back again and again does not let someone who never dodges through
      let wins = 0; const left = [];
      for (let go = 0; go < 3; go++) {
        lair(); A.quiet = true; let lives = 0, down = false;
        for (let t = 0; t < 900 && lives < 5 && A.state !== 'clear'; t += 1 / 60) {
          clear(); if (A.hero.down > 0) { down = true; step(1); continue; }
          if (down) { down = false; lives++; left.push(A.boss.hp); A.warp(L.boss.arena + 80 + go * 14, L.boss.floor); step(1); }
          const k = A.boss, p = A.hero, dx = k.x + k.w / 2 - p.x - 7;
          A.keys.fire = p.shots > 0 && k.mode === 'stuck';
          if (Math.sign(dx) !== p.facing && p.ground && !p.vx) A.keys[dx > 0 ? 'right' : 'left'] = Math.floor(t * 60) % 30 === 0;
          step(1);
        }
        if (A.state === 'clear') wins++; A.quiet = false;
      }
      clear(); rec('five tries without dodging still do not beat the boss on normal', wins === 0, `won ${wins} of 3, boss left at ${left.slice(0, 5).join(' ')}`);
    }
    {
      // nothing waits on a flag, and standing at one costs nothing
      let bad = '';
      for (const [i, [fx, fy]] of L.flags.entries()) {
        clear(); A.reset(); A.start(); A.god = false; A.noAmbush = true;
        const on = A.toys.filter(e => Math.abs(e.x + e.w / 2 - fx) < 70 && Math.abs(e.y + e.h - fy) < 40);
        A.warp(fx, fy); const w = A.hero.wind; step(480);
        const lost = A.toys.length ? w - A.hero.wind : 0;
        if (on.length || lost > 0 || A.deaths) bad += ` flag ${i + 1}: ${on.map(e => e.type).join()} lost ${lost}`;
      }
      rec('no toy waits on a flag, and 8 s standing at one costs nothing', !bad, bad || `${L.flags.length} flags`);
    }
    {
      // with the stick at rest he turns to a stopped boss beside him
      lair(); A.god = true; const k = A.boss; let ok = 0;
      for (const side of [-1, 1]) {
        Object.assign(k, { mode: 'stuck', m: 9, open: 9, marked: 2, x: L.boss.arena + 200, y: L.boss.floor - k.h }); A.marks.length = A.foe.length = A.shots.length = 0; step(1);
        const p = A.hero; p.x = side < 0 ? k.x + k.w + 40 : k.x - p.w - 40; p.y = L.boss.floor - p.h - (swims ? 20 : 0); p.vx = 0; p.facing = -side; if (swims) k.y = p.y - 2; p.shots = 20; p.cool = 0;
        clear(); A.keys.fire = true; step(2); clear(); if (p.facing === side) ok++;
      }
      rec('with the stick at rest he turns to an open boss beside him', ok === 2, `${ok} of 2 sides`);
    }
    if (!swims) {
      // a second press hard on the heels of the jump still carries as far as a well timed one
      const far = (gapFrames, hold) => {
        calm(); A.warp(L.boss.arena + 60, L.boss.floor); A.boss.mode = 'gone'; step(10); const x0 = A.hero.x;
        for (let i = 0; i < 90; i++) { A.keys.right = true; A.keys.jump = gapFrames ? i < hold || (i >= gapFrames && i < gapFrames + 12) : i < 24; step(1); if (i > 3 && A.hero.ground) break; }
        clear(); return A.hero.x - x0;
      };
      const good = far(19, 17), quick = [far(7, 3), far(11, 5), far(14, 9)];
      rec('a quick double tap carries as far as a well timed dash', quick.every(d => d > good - 12), `well timed ${good.toFixed(0)} px, quick ${quick.map(d => d.toFixed(0)).join(', ')}`);
    }

    // the gun fires by itself when asked to, and not at a boss it cannot hurt
    {
      localStorage.setItem('ts-sw-auto', '1'); calm(); const e = A.toys[0], shot = () => A.hero.shots;
      const none = shot(); step(30); const idle = shot() === none;
      for (let i = 0; i < 30; i++) { Object.assign(e, { dead: false, hp: 99, x: A.hero.x + 90, y: A.hero.y + 5, mode: e.k.base === 'shell' ? 'open' : 'idle', m: 1, cool: 9, bubble: 0 }); step(1); }
      const fired = shot() < none; localStorage.removeItem('ts-sw-auto');
      rec('"Fire by itself" fires at a toy ahead, and only then', idle && fired, `idle ${idle}, fired ${fired}`);
    }
    // the clear screen says what each star is for
    {
      localStorage.removeItem(`ts-${L.id}-found`); calm(); A.warp(L.boss.arena + 80, L.boss.floor); step(1); A.boss.mode = 'dead'; A.boss.m = 0.02; step(4); A.skip();
      const rows = A.starRows(); rec('the clear screen names its three stars', A.state === 'clear' && rows.length === 3 && rows[0][2] && rows[1][2] && !rows[2][2], rows.map(r => `${r[0]} ${r[2]}`).join(', ')); A.draw();
    }

    // the whole page draws through its states without failing
    A.noAmbush = false;
    A.reset(); A.start(); A.draw();
    for (const c of [0.3, 0.6, 0.9]) { A.god = true; A.warp(L.world.w * c); for (let i = 0; i < 90; i++) A.update(1 / 60); A.draw(); }
    rec('it draws along its length', true, '');
  } catch (e) { rec('the check ran to its end', false, String(e && e.stack || e).slice(0, 400)); }
  finally { clear(); localStorage.clear(); for (const k in keep) localStorage.setItem(k, keep[k]); window.requestAnimationFrame = raf; }
  window.__notes = out;
  return out;
}
