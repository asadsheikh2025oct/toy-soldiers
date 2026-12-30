/* Checks for levels 2 to 7, run inside a level page (levelN.html).
 *
 * Reachability: a search over places he can stand, trying runs, jumps and
 * second jumps with the game's own movement code, with toys taken out and no
 * damage. It says whether every flag, key, hidden item and the boss can be
 * got to. It says nothing about how hard that is for a person.
 * Boss: a simple bot, first unhurt (can it be beaten at all), then taking
 * damage (how many collapses). */
async function runLevelTests() {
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
    const got = { flags: new Set(), keys: new Set(), secrets: new Set() };
    let arena = false;
    const near = (p, x, y) => p.x < x + 12 && p.x + p.w > x && p.y < y + 14 && p.y + p.h > y;
    const look = p => {
      L.flags.forEach(([x, y], i) => { if (Math.abs(p.x - x) < 40 && Math.abs(p.y + p.h - y) < 60) got.flags.add(i); });
      L.keys.forEach(([x, y], i) => { if (near(p, x, y)) got.keys.add(i); });
      L.secrets.forEach(([x, y], i) => { if (near(p, x, y)) got.secrets.add(i); });
      if (p.x > L.boss.arena + 40 && p.ground && Math.abs(p.y + p.h - L.boss.floor) < 3) arena = true;
    };
    const plans = [];
    for (const dir of [-1, 1]) {
      plans.push({ dir, walk: 0.2 });
      for (const at of [0, 0.12]) {
        plans.push({ dir, at });
        plans.push({ dir, at, short: 0.1 });
        if (L.physics.extra) for (const again of [0.2, 0.32, 0.45]) plans.push({ dir, at, again });
        if (L.physics.extra === 'swim') plans.push({ dir, at, strokes: 0.3 });
      }
      plans.push({ dir: 0, at: 0, then: dir });
      plans.push({ dir, at: 0, short: 0.1, down: true }, { dir: 0, at: 0, short: 0.1, down: true, then: dir });
    }
    const links = new Map(), ways = new Set();        // where each place leads, and which can end a visit there
    const seen = new Set(), queue = [{ x: L.start[0], y: L.start[1] - 34 }];
    const keyOf = (x, y) => `${Math.round(x / 14)},${Math.round(y / 8)}`;
    seen.add(keyOf(queue[0].x, queue[0].y));
    let far = 0, tried = 0;
    while (queue.length && tried < 90000) {
      const from = queue.shift();
      for (const plan of plans) {
        tried++;
        const p = A.hero;
        Object.assign(p, { x: from.x, y: from.y, vx: 0, vy: 0, ground: true, coyote: 0.09, buffer: 0, extra: 1, dash: 0, jumpWas: false, invuln: 0, air: 100, sprung: false, down: 0 });
        A.cam.x = Math.max(0, Math.min(L.world.w - A.View.w, from.x - 200)); A.cam.y = Math.max(0, Math.min(L.world.h - 270, from.y - 162));
        clear();
        for (const q of A.SOLIDS) if (q.kind === 'loose') q.gone = true;
        let left = false;
        for (let f = 0; f < 150; f++) {
          const t = f / 60;
          const dir = plan.then !== undefined ? (t > 0.22 ? plan.then : 0) : plan.dir;
          A.keys.left = dir < 0; A.keys.right = dir > 0; A.keys.down = !!plan.down && t < 0.1;
          if (plan.walk) A.keys.jump = false;
          else {
            let j = t >= plan.at && t < plan.at + (plan.short || 0.6);
            if (plan.again && t >= plan.at + plan.again - 0.04 && t < plan.at + plan.again) j = false;
            if (plan.strokes && t > plan.at + 0.2) j = ((t - plan.at) % plan.strokes) > 0.05;
            A.keys.jump = j;
          }
          A.update(1 / 60);
          look(p);
          const here = keyOf(from.x, from.y);
          if (A.hero !== p || p.y + p.h > L.world.h - 3 || p.down > 0 || (p.x > L.boss.arena + 40 && p.ground && Math.abs(p.y + p.h - L.boss.floor) < 3)) ways.add(here);
          if (A.hero !== p) break;
          if (!p.ground) left = true;
          if (p.y + p.h > L.world.h - 3 || p.down > 0) break;
          if (plan.walk ? t >= plan.walk : p.ground && left) {
            if (p.ground) { const k = keyOf(p.x, p.y); if (!links.has(k)) links.set(k, new Set()); links.get(k).add(keyOf(from.x, from.y)); if (!seen.has(k)) { seen.add(k); queue.push({ x: p.x, y: p.y }); far = Math.max(far, p.x); } }
            break;
          }
        }
      }
    }
    clear();
    const all = (set, list) => `${set.size}/${list.length}` + (set.size < list.length ? ' missing ' + list.map((v, i) => (set.has(i) ? null : `(${v})`)).filter(Boolean).join(' ') : '');
    // every place he can get to must lead on to the boss, or to a fall that starts him again
    const out2 = new Set(ways), todo = [...ways];
    while (todo.length) for (const k of links.get(todo.pop()) || []) if (!out2.has(k)) { out2.add(k); todo.push(k); }
    const trapped = [...seen].filter(k => !out2.has(k));
    rec('nowhere he can get into but not out of', !queue.length && !trapped.length, `${trapped.length} of ${seen.size} places` + (trapped.length ? ' e.g. ' + trapped.slice(0, 4).map(k => k.split(',').map((v, i) => v * (i ? 8 : 14)).join(':')).join(' ') : '') + (queue.length ? ', search cut short' : ''));
    rec('every flag can be reached', got.flags.size === L.flags.length, all(got.flags, L.flags) + `, furthest x ${Math.round(far)}, ${seen.size} places`);
    rec('the boss arena can be reached', arena, `furthest x ${Math.round(far)}, arena ${L.boss.arena}`);
    rec('every key can be picked up', got.keys.size === L.keys.length, all(got.keys, L.keys));
    rec('all three hidden items can be picked up', got.secrets.size === L.secrets.length, all(got.secrets, L.secrets));

    // the boss: a bot that shoots when it stops and jumps what comes at it
    const fight = (god, still, secs = 240) => {
      A.reset(); A.god = god; A.noAmbush = true; for (const t of A.toys) t.dead = true;
      A.warp(L.boss.arena + 80, L.boss.floor);
      let t = 0, rest = 0;
      for (; t < secs && A.state !== 'clear'; t += 1 / 60) {
        const p = A.hero, k = A.boss, dx = k.x + k.w / 2 - (p.x + p.w / 2);
        // after a collapse, put him back at the door (walking there is another check)
        if (!still && p.down <= 0 && k.mode === 'sleep') A.warp(L.boss.arena + 80, L.boss.floor);
        clear();
        if (!still) {
          A.keys.right = dx > 100; A.keys.left = dx < -100;
          if (Math.abs(dx) <= 100 && Math.sign(dx) !== p.facing) { A.keys.right = dx > 0; A.keys.left = dx < 0; }
          const coming = A.foe.some(f => Math.abs(f.x - p.x) < 46 && Math.abs(f.y - p.y - 17) < 34) || (k.mode === 'strike' && Math.abs(dx) < 100);
          A.keys.jump = coming;
        }
        if (p.shots <= 0) rest = 1.6;
        rest -= 1 / 60;
        A.keys.fire = rest <= 0 && (still || k.mode === 'stuck' || k.mode === 'back');
        if (k.mode === 'aim' || k.mode === 'strike') A.keys.fire = !!still && A.keys.fire;
        A.update(1 / 60);
      }
      return { won: A.state === 'clear', secs: t, deaths: A.deaths, hp: A.boss.hp };
    };
    const easy = fight(true);
    rec('the boss can be beaten', easy.won, `${easy.won ? 'beaten' : 'NOT beaten, ' + easy.hp + ' left'} in ${easy.secs.toFixed(0)}s`);
    const lazy = fight(false, true, 90);
    rec('standing still and holding fire does not beat it without a collapse', !lazy.won || lazy.deaths > 0, `${lazy.won ? 'won' : 'not won'}, ${lazy.hp} left, ${lazy.deaths} collapses`);
    const fair = fight(false);
    rec('a simple bot beats the boss with damage on (information only)', true, `${fair.won ? 'beaten' : 'not beaten, ' + fair.hp + ' left'} in ${fair.secs.toFixed(0)}s, ${fair.deaths} collapses`);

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
