'use strict';
/* ============================================================================
   engine.js - the shared engine for every level but the first. Level 1 has its own game
   (index.html); nothing here touches it.

   A level is a description (levelN.js): where the ground is, how movement
   feels, which toys stand where, the boss, the story and how it is drawn.
   It borrows the soldier's drawings, the sound and the effects. All art is
   drawn in code and every toy is original.
   ========================================================================== */
const Engine = (() => {
  const H = 270;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  // Set for a thumb that takes a moment to answer. A level may change any of them on its boss.
  const EARLY = 0.27;       // a second press sooner than this after a jump is held for the top of it
  const WINDOW = 1.15,      // how much longer than drawn up a boss stays stopped (boss.window)
        STING = 0.85,       // what its room does to him, against the rest of the house (boss.sting)
        KEEP = 0.3,         // the most of its health that stays off after a collapse (boss.keep)
        GRACE = 0.5,        // seconds a boss that has just stopped to aim cannot hurt by touch
        CALM = 60;          // this near a flag he has taken, no toy starts on him

  function run(L) {
    if (typeof RunV2 !== 'undefined') RunV2.apply();
    const canvas = document.getElementById('game');
    let ctx = canvas.getContext('2d');
    const stage = document.querySelector('.stage');
    const View = { w: 480, h: H };
    const WORLD = L.world;
    const FLOOR = L.floor;
    const P = Object.assign({ g: 1500, run: 190, jump: 430, fall: 560, grip: 16, air: 9, extra: 'dash' }, L.physics);
    const GUN = Object.assign({ kind: 'cork', rate: 0.17, clip: 24, speed: 340 }, L.gun);
    const N = L.n, KEY = L.keyWind || 35;                    // how much a wind key gives back
    const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* blocked */ } } };
    const ID = L.id;
    const pearl = () => store.get('ts-pearl') === '1';
    const touchy = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    if (touchy) document.documentElement.classList.add('touch-ui');
    function resize() {
      const a = innerWidth / Math.max(1, innerHeight);
      View.w = touchy ? Math.round(clamp(270 * a, 480, 586)) : 480;
      canvas.width = View.w; canvas.height = View.h; ctx.imageSmoothingEnabled = false;
      document.documentElement.style.setProperty('--aspect', View.w / View.h);
    }
    addEventListener('resize', resize); resize();
    const art = ctx, over = document.createElement('canvas'), sharp = over.getContext('2d');
    over.setAttribute('aria-hidden', 'true');
    over.style.cssText = 'position:absolute;pointer-events:none;image-rendering:auto';
    canvas.after(over);
    // bars and words are drawn on the sharp layer, in the game's own units
    function onTop(fn) {
      const k = Math.min(3, (devicePixelRatio || 1) * Math.min(canvas.clientWidth / View.w, canvas.clientHeight / View.h) || 1);
      const w = Math.round(View.w * k), h = Math.round(View.h * k);
      if (over.width !== w || over.height !== h) { over.width = w; over.height = h; }
      const fit = Math.min(canvas.clientWidth / View.w, canvas.clientHeight / View.h) || 1;
      Object.assign(over.style, { left: canvas.offsetLeft + (canvas.clientWidth - View.w * fit) / 2 + 'px', top: canvas.offsetTop + (canvas.clientHeight - View.h * fit) / 2 + 'px', width: View.w * fit + 'px', height: View.h * fit + 'px' });
      sharp.setTransform(k, 0, 0, k, 0, 0); sharp.imageSmoothingEnabled = false; ctx = sharp; fn(); ctx = art;
    }

    let seed = 1;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const sound = (fn, ...a) => { heard[fn] = (heard[fn] || 0) + 1; try { (typeof LevelSfx === 'object' && LevelSfx[fn] ? LevelSfx : Sfx)[fn](...a); } catch (e) { /* no sound yet */ } };
    const heard = {};                                      // how often each was asked for, for the checks
    const tone = (...a) => { try { Audio2.tone(...a); } catch (e) { /* no sound yet */ } };

    // The game's own letters (lettering.js); the phone's if that file is missing.
    // size is the height of a capital, y the line they stand on.
    const letters = () => typeof Lettering === 'object' && Lettering && Lettering.draw;
    function words(text, x, y, size, colour, align = 'left', shadow = false) {
      if (letters()) { Lettering.draw(ctx, text, x, y, { size, colour, align, shadow }); return; }
      ctx.save(); ctx.font = `bold ${size * 1.4}px system-ui`; ctx.textAlign = align;
      if (shadow) { ctx.fillStyle = shadow === true ? '#14101e' : shadow; ctx.fillText(text, x + 1, y + 1); }
      ctx.fillStyle = colour; ctx.fillText(text, x, y); ctx.restore();
    }
    function wide(text, size) {
      if (letters()) return Lettering.width(text, size);
      ctx.save(); ctx.font = `bold ${size * 1.4}px system-ui`; const w = ctx.measureText(text).width; ctx.restore(); return w;
    }
    const fit = (text, size, room) => { while (size > 4 && wide(text, size) > room) size -= 0.5; return size; };

    // --------------------------------------------------------- the ground ---
    const ground = [];
    { let x = 0; for (const [a, b] of L.gaps || []) { ground.push({ x, y: FLOOR, w: a - x, h: WORLD.h - FLOOR + 40, kind: 'ground' }); x = b; }
      ground.push({ x, y: FLOOR, w: WORLD.w - x, h: WORLD.h - FLOOR + 40, kind: 'ground' }); }
    const SOLIDS = [...(L.noGround ? [] : ground), ...L.solids.map(([x, y, w, h, kind]) => ({ x, y, w, h, kind }))];
    const movers = (L.movers || []).map(([x, y, w, h, kind, ax, ay, period, phase = 0]) => { const q = { x, y, w, h, kind, x0: x, y0: y, ax, ay, period, phase, mover: true }; SOLIDS.push(q); return q; });
    // shut until every bell of its set has been rung: L.gates [[x, y, w, h, set]]
    const gates = (L.gates || []).map(([x, y, w, h, set]) => { const q = { x, y, w, h, set, kind: 'gate', at: 0 }; SOLIDS.push(q); return q; });
    // holds him for half a second, breaks, and is back a little later: L.brittle [[x, y, w, h, kind]]
    const brittle = (L.brittle || []).map(([x, y, w, h, kind, hold = 0.6]) => { const q = { x, y, w, h, kind, hold, brittle: true, worn: 0, back: 0 }; SOLIDS.push(q); return q; });
    // a sleeping toy that a bubble carries up, to be stood on: L.lifts [[type, x, y, rise]]
    const LIFT = 6;                                          // seconds it stays up
    const lifts = (L.lifts || []).map(([type, x, y, rise]) => { const k = L.kinds[type], q = { x: x - 22, y: y - k.h - 8, w: 44, h: 10, kind: 'lift', mover: true, gone: true }; SOLIDS.push(q); return { type, k, x, y, rise, up: 0, u: 0, q }; });
    function moveTo(q, nx, ny) {                             // a ledge moves, and takes him along
      const fixed = s => s !== q && !s.mover && !s.gone && p.x + p.w > s.x && p.x < s.x + s.w;
      const riding = !q.gone && p.ground && p.vy >= 0 && p.x + p.w > q.x && p.x < q.x + q.w && Math.abs(p.y + p.h - q.y) < 3 && !SOLIDS.some(s => fixed(s) && Math.abs(p.y + p.h - s.y) < 3);
      if (riding) {
        const was = { x: p.x, y: p.y };
        p.x += nx - q.x; p.y += ny - q.y;
        if (SOLIDS.some(s => !thin(s) && !s.mover && !s.gone && hit(p, s))) Object.assign(p, was);
      }
      q.x = nx; q.y = ny;
    }
    function stepMovers(dt) {
      for (const q of movers) { const a = Math.sin((time / q.period + q.phase) * Math.PI * 2); moveTo(q, q.x0 + q.ax * a, q.y0 + q.ay * a); }
      for (const e of lifts) {
        if (e.up > 0) e.up -= dt;
        e.u = clamp(e.u + (e.up > 0 ? dt * 1.6 : -dt * 0.8), 0, 1);
        e.q.gone = e.u < 0.15;
        moveTo(e.q, e.x - 22, e.y - e.k.h - 8 - e.rise * e.u);
      }
      for (const q of brittle) {
        if (q.gone) { if ((q.back -= dt) <= 0 && !hit(p, q)) { q.gone = false; q.worn = 0; } continue; }
        if (q.worn > 0 || (p.ground && Math.abs(p.y + p.h - q.y) < 3 && p.x + p.w > q.x && p.x < q.x + q.w)) q.worn += dt;
        if (q.worn > q.hold) { q.gone = true; q.back = 2.2; sound('killToy', 1); Fx.shards(q.x + q.w / 2, q.y + q.h / 2, 10, L.crumbs || ['#e0ab6c', '#96633a', '#f1e3bc'], 1, { w: q.w / 2, h: q.h / 2 }); }
      }
    }
    // a bell is rung by any shot. With `hold` it falls quiet again, so its set must ring together.
    function chime(b) {
      if (b.lit > 0) return;
      b.lit = b.hold || 1e9; b.swing = 1; tone(b.set.length ? 1180 : 990, 1180, 0.35, 'sine', 0.06); Fx.sparkle(b.x + 6, b.y + 6);
      if (!bells.every(q => q.set !== b.set || q.lit > 0)) return;
      for (const q of bells) if (q.set === b.set) q.lit = 1e9;
      for (const q of gates) if (q.set === b.set && !q.gone) { q.gone = true; q.at = time; }
      sound('checkpoint'); say('THE WAY IS OPEN', 1.8); shake = 0.15;
    }
    const isOpen = set => gates.every(q => q.set !== set || q.gone);
    // a wound-down toy waits in each room: touch it and it goes again
    const Friend = () => (typeof Rescue === 'undefined' ? null : Rescue);
    if (L.friend && typeof Rescue === 'undefined') { const f = document.createElement('script'); f.src = 'rescue.js'; document.head.appendChild(f); }
    function stepExtras(dt) {
      for (const b of bells) { if (b.lit > 0 && b.lit < 1e8) b.lit -= dt; b.swing = Math.max(0, b.swing - dt * 0.7); }
      if (friend && !friend.freed && p.down <= 0 && hit(p, friend)) {
        friend.freed = true; friend.t = 0; p.wind = p.max; sound('rescue'); Fx.sparkle(friend.x + 8, friend.y + 8); say('WOUND UP AGAIN  -  IT GIVES YOU ALL ITS SPARE WIND', 3);
        if (!api.quiet) store.set(`ts-${ID}-friend`, '1');
      }
      if (friend && friend.freed) friend.t += dt;
      for (const t of tips) {
        t.wait -= dt;
        if (t.wait > 0 || msgT > 0 || lock || t.n > 3 || p.down > 0 || p.x < t.x || p.x > t.x + t.w || Math.abs(p.y + p.h - t.y) > 90 || (t.set && isOpen(t.set))) continue;
        say(t.text, 3.4); t.wait = 9; t.n++;
      }
    }
    const covered = q => SOLIDS.some(s => s.kind === 'loose' && !s.gone && hit(q, s));
    const thin = s => s.h <= 14 && s.kind !== 'loose';                        // ledges: jumped up through
    const box = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

    // --------------------------------------------------------- the state ----
    let p, cam, toys, shots, foe, keysOn, secrets, hazards, boss, state, time, deaths, stopped, flag, msg, msgT, story, storyT, best, shake, fizz, lock, beaten, wrecks, safe, autoFire, ending, pause, called, extra, earned, tinks, endAt, seen, dry, chase, chased, carry, parts, wipe, clearT, bells = [], friend = null, tips = [], marks = [];
    let bossFalls = 0, offered = false;
    const keys = { left: false, right: false, jump: false, fire: false, down: false };
    const say = (words, secs = 2.2) => { msg = words; msgT = secs; };

    const spawnAt = () => (flag >= 0 ? { x: L.flags[flag][0], y: L.flags[flag][1] } : { x: L.start[0], y: L.start[1] });
    function place(at) {
      p = { x: at.x, y: at.y - 34, w: 14, h: 34, vx: 0, vy: 0, facing: 1, ground: false, max: pearl() ? 125 : 100, wind: pearl() ? 125 : 100, air: 100, down: 0, squash: 0, invuln: 1.2,
            cool: 0, shots: GUN.clip, rewind: 0, leapt: 9, from: 0, soon: false, anim: new Pose.Anim(Soldier.sheet, Soldier.clips, 'idle'), jumpWas: true, fired: 0, extra: 1, dash: 0, coyote: 0, buffer: 0, drop: 0, late: false, slip: 0, stepAt: -1 };
    }
    // He looks a little way ahead of where he is going, and holds the height of
    // the last floor he stood on, so a hop or a turn does not swing the picture.
    const lookX = () => clamp(p.x + p.w / 2 - View.w * (0.5 - 0.08 * cam.look), 0, WORLD.w - View.w);
    const lookY = () => clamp(cam.base - H * 0.6, 0, WORLD.h - H);
    function snap() { cam.look = p.facing; cam.base = p.y; cam.x = lookX(); cam.y = lookY(); }
    // No toy waits on a flag or right beside one: at the start of a level any that
    // would is moved along its own floor, and its beat is kept off the flag.
    function clearFlags() {
      const ROOM = 130;
      for (const e of toys) for (const [fx, fy] of L.flags) {
        if (e.y + e.h < fy - 110 || e.y > fy + 30) continue;
        const mid = e.x + e.w / 2, air = e.k.base === 'flyer';
        if (Math.abs(mid - fx) >= ROOM) continue;
        const ok = nx => air || (standing(nx + e.w / 2, e.y + e.h) && standing(nx + 1, e.y + e.h) && standing(nx + e.w - 1, e.y + e.h));
        const way = Math.sign(mid - fx) || 1;
        let to = null;
        for (const side of [way, -way]) { for (let d = ROOM; d >= 80 && to === null; d -= 5) { const nx = fx + side * d - e.w / 2; if (ok(nx)) to = nx; } if (to !== null) break; }
        if (to === null) continue;
        e.x = e.hx = to; e.lo = to - (e.k.roam || 40); e.hi = to + (e.k.roam || 40);
        if (to > fx) e.lo = Math.max(e.lo, fx + 70); else e.hi = Math.min(e.hi, fx - 70 - e.w);
      }
    }
    // standing at a flag he has taken, he is let be
    const resting = () => L.flags.some(([fx, fy], i) => i <= flag && Math.abs(p.x - fx) < CALM && (P.extra === 'swim' || Math.abs(p.y + p.h - fy) < 12));     // afloat, any height over it
    function mkToy([type, x, y]) {
      const k = L.kinds[type];
      return { type, k, x, y: y - k.h, w: k.w, h: k.h, hp: k.hp || 1, hx: x, hy: y - k.h, lo: x - (k.roam || 40), hi: x + (k.roam || 40),
               t: rnd() * 6, mode: 'idle', m: 0, cool: 0.8 + rnd(), dir: -1, hurt: 0, vx: 0, vy: 0, dead: false, bubble: 0 };
    }
    function mkBoss() {
      const b = L.boss;
      return { x: b.arena + 470 - b.w, y: b.at[1], w: b.w, h: b.h, hp: b.hp, max: b.hp, stage: 0, again: false, mode: 'sleep', m: 0, dir: -1, hurt: 0, n: 0, vx: 0, vy: 0, ty: b.at[1], tx: b.at[0] };
    }
    const tall = () => L.boss.h > 44;
    const awake = () => boss.mode !== 'sleep' && boss.mode !== 'dead' && boss.mode !== 'gone';
    function reset() {
      seed = 77 + N; flag = -1;
      place(spawnAt()); cam = { x: 0, y: clamp(L.start[1] - H * 0.7, 0, WORLD.h - H), base: p.y, look: 1 };
      toys = L.toys.map(mkToy); shots = []; foe = []; boss = mkBoss(); fizz = [];
      keysOn = L.keys.map(([x, y]) => ({ x, y, w: 12, h: 16, got: false }));
      const kept = L.keepFound ? (store.get(`ts-${ID}-found`) || '') : '';
      autoFire = store.get('ts-sw-auto') === '1'; safe = null; ending = 0;
      secrets = L.secrets.map(([x, y], i) => ({ x, y, w: 12, h: 12, i, got: kept.includes(String(i)) }));
      for (const q of SOLIDS) if (q.kind === 'loose') { q.gone = false; q.hp = 3; }
      for (const q of movers) { const a = Math.sin(q.phase * Math.PI * 2); q.x = q.x0 + q.ax * a; q.y = q.y0 + q.ay * a; }
      for (const q of gates) { q.gone = false; q.at = 0; }
      for (const q of brittle) { q.gone = false; q.worn = q.back = 0; }
      for (const e of lifts) { e.up = e.u = 0; e.q.gone = true; }
      bells = (L.bells || []).map(([x, y, set, hold = 0, aim = true]) => ({ x, y, w: 13, h: 13, set, hold, aim, lit: 0, swing: 0 }));
      friend = L.friend ? { x: L.friend[0], y: L.friend[1] - 22, w: 16, h: 22, freed: false, t: 0 } : null;
      tips = (L.tips || []).map(([x, w, y, text, set]) => ({ x, w, y, text, set, wait: 0, n: 0 })); marks = [];
      tinks = 0; endAt = null; seen = false; dry = 0; chase = null; chased = false; carry = false;
      hazards = (L.hazards || []).map(h => Object.assign({ t: rnd() * 3, x0: h.x, y0: h.y }, h));
      state = 'play'; time = 0; deaths = 0; stopped = 0; msg = ''; msgT = 0; shake = 0;
      lock = null; beaten = new Set(); wrecks = []; parts = []; wipe = 0; pause = 0; called = false; extra = 0; earned = 0;
      bossFalls = 0; offered = false; offerEasy(false); clearFlags();
      Fx.clear();
      Fx.solid = (x, y) => floorAt(x, y);
      say(`${L.name.toUpperCase()}${L.hint ? '  -  ' + L.hint : ''}`, 3.5);
    }

    function hurt(n, fromX) {
      if (p.invuln > 0 || p.down > 0 || state !== 'play' || api.god || boss.mode === 'dead' || boss.mode === 'gone') return;
      if (p.slip > 0) { if (!p.dodged) { p.dodged = true; Fx.sparkle(p.x + p.w / 2, p.y + p.h / 2); } return; }      // a dash goes through it
      // Easy halves it; on Normal a boss's room bites less than the rest of the house
      p.wind -= store.get('ts-sw-easy') === '1' ? n / 2 : awake() ? Math.round(n * (L.boss.sting || STING)) : n;
      p.invuln = 1.1; p.vx = Math.sign(p.x - fromX || 1) * 130; p.vy = -140; shake = 0.2; p.dash = 0;
      sound('hurt');
      if (p.wind <= 0) collapse();
    }
    function collapse() {
      if (p.down > 0 || boss.mode === 'dead' || boss.mode === 'gone') return;
      if (awake()) bossFalls++;
      p.down = 1.6; p.wind = 0; deaths++; carry = false; p.anim.set('collapse', true); sound('hurt');
    }
    function respawn() {
      turnOver(); place(spawnAt()); safe = null; snap();                  // a wipe, not a slide back across the level
      foe = []; marks = []; chase = null; carry = false;
      if (L.chase && p.x < L.chase.to) chased = false;
      if (lock) { toys = toys.filter(e => !e.wave); lock = null; }
      called = false; toys = toys.filter(e => !e.called);
      if (boss.mode !== 'gone' && boss.mode !== 'dead') {
        const stage = boss.stage, done = boss.max - boss.hp; boss = mkBoss();
        // some of what he did to it stays done, and stages won stay won
        boss.hp -= Math.min(done, Math.round(boss.max * (L.boss.keep === undefined ? KEEP : L.boss.keep)));
        if (stage) { boss.stage = stage; boss.hp = Math.min(boss.hp, Math.round(boss.max * (3 - stage) / 3)); }
      }
      p.invuln = 2;                                       // a moment to get his bearings
      if (bossFalls >= 2 && !offered && store.get('ts-sw-easy') !== '1') offerEasy(true);
    }
    const fallCost = () => (store.get('ts-sw-easy') === '1' ? 6 : 12);
    // the last floor that would hold him: not one that moves, breaks, floods or has a pin in it
    function markSafe() {
      const foot = p.y + p.h, s = SOLIDS.find(q => !q.gone && !q.mover && !q.brittle && q.kind !== 'loose' && Math.abs(foot - q.y) < 2 && p.x >= q.x + 2 && p.x + p.w <= q.x + q.w - 2);
      if (!s) return;
      const T = L.tide, x = s.w > 60 ? clamp(p.x, s.x + 14, s.x + s.w - 14 - p.w) : s.x + (s.w - p.w) / 2;
      if (T && x + p.w > T.x0 && x < T.x1 && s.y > T.high - 4) return;
      if (hazards.some(h => h.type !== 'drop' && Math.abs(h.x0 - x - 7) < (h.range || 0) + 26 && Math.abs(h.y0 - foot) < 50)) return;
      safe = { x, y: s.y };
    }
    function climbBack() {
      const wind = p.wind - fallCost(), at = safe || spawnAt(), face = p.facing;
      place(at); p.facing = face; p.wind = wind; foe = [];
      if (lock && (at.x < lock.a.lo || at.x + p.w > lock.a.lo + AW)) { toys = toys.filter(e => !e.wave); lock = null; }
      sound('hurt'); say('HE CLIMBS BACK', 1.4);
    }
    // the top few pixels of anything he could stand on: where debris comes to rest
    const floorAt = (x, y) => SOLIDS.some(s => !s.gone && x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + 12);
    function stop(e) {
      e.dead = true; stopped++; tinCount(); sound('killToy', 1);
      pause = 0.05; shake = Math.max(shake, 0.08);
      breakUp(e);
      Fx.shards(e.x + e.w / 2, e.y + e.h / 2, 9, CRUMBS[e.type] || ['#c9d2e3', '#ffd36e', '#8a93a8'], 1, { w: e.w / 2, h: e.h / 2 });
      Fx.cog(e.x + e.w / 2, e.y + 2, e.dir, '#c59a30'); Fx.spring(e.x + e.w / 2, e.y + e.h / 2, -e.dir, '#c9d2e3');
    }
    // Each toy comes apart where it is joined: [left, top, right, bottom] of its
    // drawing, as shares of it. Teeth lose the top jaw, a moth its wings.
    const APART = {
      teeth: [[0, 0, 1, 0.5], [0, 0.5, 1, 1]], clam: [[0, 0, 1, 0.5], [0, 0.5, 1, 1]],
      moth: [[0, 0, 0.42, 1], [0.42, 0, 0.6, 1], [0.6, 0, 1, 1]],
      beetle: [[0, 0, 0.5, 0.6], [0.5, 0, 1, 0.6], [0, 0.6, 1, 1]],
      cannon: [[0, 0, 1, 0.5], [0, 0.5, 0.5, 1], [0.5, 0.5, 1, 1]],
      duck: [[0.55, 0, 1, 0.5], [0, 0, 0.55, 0.5], [0, 0.5, 1, 1]],
      frog: [[0, 0, 1, 0.4], [0, 0.4, 0.5, 1], [0.5, 0.4, 1, 1]],
      diver: [[0, 0, 1, 0.45], [0, 0.45, 1, 0.75], [0, 0.75, 1, 1]],
      timer: [[0, 0, 1, 0.2], [0, 0.2, 1, 0.72], [0, 0.72, 1, 1]],
      toaster: [[0, 0, 1, 0.3], [0, 0.3, 0.5, 1], [0.5, 0.3, 1, 1]],
      owl: [[0, 0, 1, 0.42], [0, 0.42, 0.5, 1], [0.5, 0.42, 1, 1]],
      fish: [[0, 0, 0.35, 1], [0.35, 0, 1, 0.5], [0.35, 0.5, 1, 1]],
    };
    const CRUMBS = { moth: ['#f1e3bc', '#d8ccae', '#c0a6ea'], timer: ['#f2d94e', '#ffe9a8', '#b89b22'], toaster: ['#bd8552', '#f1e3bc', '#c9d2e3'], teeth: ['#ffffff', '#d9563f', '#c9d2e3'], clam: ['#ffd3de', '#ffffff', '#a85a7a'] };
    const standingArt = e => sprite(`${N}:${e.type}:1`, e.k.hi || e.k.skin, false, !!e.k.hi);
    function breakUp(e) {
      const c = standingArt(e), flip = e.dir < 0 !== !!e.k.facesLeft, away = Math.sign(e.x - p.x) || 1;
      for (const [l, t, r, b] of APART[e.type] || [[0, 0, 0.5, 0.5], [0.5, 0, 1, 0.5], [0, 0.5, 0.5, 1], [0.5, 0.5, 1, 1]]) {
        const sx = Math.round(l * c.width), sy = Math.round(t * c.height), sw = Math.round(r * c.width) - sx, sh = Math.round(b * c.height) - sy;
        const mx = ((l + r) / 2 - 0.5) * (flip ? -1 : 1), my = (t + b) / 2 - 0.5;
        wrecks.push({ c, sx, sy, sw, sh, flip, half: sh / 2, x: e.x + e.w / 2 + mx * c.width, y: e.y + e.h - c.height / 2 + my * c.height,
                      vx: away * (45 + rnd() * 40) + mx * 170, vy: -130 + my * 150 - rnd() * 50, a: 0, life: 1.2 + rnd() * 0.3, bounces: 1 });
      }
      if (wrecks.length > 60) wrecks.splice(0, wrecks.length - 60);
    }
    // every toy he has ever stopped, for the last card
    function tinCount() { if (!api.quiet) store.set('ts-freed', String((+store.get('ts-freed') || 0) + 1)); }
    function damage(e, n = 1) {
      e.hp -= n; e.hurt = 0.2; e.push = Math.sign(e.x - p.x) || 1; sound('hitToy');
      Fx.hitFlash(e.x + e.w / 2 - e.push * e.w / 3, e.y + e.h / 2);
      if (e.hp <= 0) stop(e);
    }

    // ----------------------------------------------------------- the gun ----
    // Only with the stick at rest does he turn for a toy behind him: on the run
    // the gun stays on the side he is running to.
    function seek() {
      let found = null, near = 220;
      const held = !!keys.left !== !!keys.right;
      for (const e of awake() ? [...toys, boss] : toys) {
        if (e.dead || (e.k && e.k.base === 'shell' && e.mode !== 'open')) continue;
        const dx = e.x + e.w / 2 - (p.x + p.w / 2), dy = e.y + e.h / 2 - (p.y + 14), d = Math.hypot(dx, dy);
        // a boss is wide: one stopped beside him is turned to by its side, not its middle
        const beside = e === boss && open() && !held && Math.max(e.x - p.x - p.w, p.x - e.x - e.w) < 90;
        if (d < near && (Math.sign(dx) === p.facing || Math.abs(dx) < 10 || (d < 80 && !held) || beside) && e.x + e.w > cam.x && e.x < cam.x + View.w && e.y + e.h > cam.y && e.y < cam.y + H) { near = d; found = { dx: dx / d, dy: dy / d, e }; }
      }
      // with no toy about, a bell to ring or a sleeper to lift
      if (!found) for (const e of [...bells.filter(b => b.aim && !(b.lit > 0)), ...SOLIDS.filter(q => q.kind === 'loose' && q.h > 60 && !q.gone).map(q => ({ x: q.x, y: p.y + 8, w: q.w, h: 12 })), ...(GUN.kind === 'bubble' ? lifts.filter(q => q.u === 0).map(q => ({ x: q.x - q.k.w / 2, y: q.y - q.k.h, w: q.k.w, h: q.k.h })) : [])]) {
        const dx = e.x + e.w / 2 - (p.x + p.w / 2), dy = e.y + e.h / 2 - (p.y + 14), d = Math.hypot(dx, dy) || 1;
        if (d < near && (Math.sign(dx) === p.facing || (d < 80 && !held)) && e.x + e.w > cam.x && e.x < cam.x + View.w) { near = d; found = { dx: dx / d, dy: dy / d, e }; }
      }
      return found;
    }
    const target = () => seek() || { dx: p.facing, dy: 0 };
    // "Fire by itself": while something can be hit; it stops to rewind, and
    // does not waste the spring on a boss that shots only bounce off.
    function trigger() {
      if (keys.fire) return true;
      if (!autoFire) return false;
      if (p.shots <= 0) p.spent = true; else if (p.shots >= GUN.clip * 0.6) p.spent = false;
      const s = !p.spent && !carry && seek();
      return !!s && (s.e !== boss || open());
    }
    function bullet(dx, dy, extra) {
      shots.push(Object.assign({ x: p.x + p.w / 2 + dx * 14 - 2, y: p.y + 13 + dy * 14, w: 5, h: 4, vx: dx * GUN.speed, vy: dy * GUN.speed, life: 0.75, kind: GUN.kind }, extra));
    }
    function shoot() {
      const a = target();
      if (GUN.kind === 'marble') bullet(a.dx, a.dy - 0.35, { w: 6, h: 6, life: 1.6, bounce: 3 });
      else if (GUN.kind === 'bubble') bullet(a.dx, a.dy, { x: p.x + p.w / 2 + a.dx * 14 - 5, w: 10, h: 10, life: 1.1 });
      else if (GUN.kind === 'band') { for (const s of [-0.22, 0, 0.22]) bullet(a.dx * Math.cos(s) - a.dy * Math.sin(s), a.dx * Math.sin(s) + a.dy * Math.cos(s), { w: 7, h: 2, life: 0.55 }); }
      else bullet(a.dx, a.dy);
      if (Math.abs(a.dx) > 0.2 && !!keys.left === !!keys.right) p.facing = Math.sign(a.dx);
      p.shots--; p.cool = GUN.rate; p.fired = 0.22; sound(GUN.kind === 'cork' ? 'shoot' : GUN.kind);
      const [hot, rim] = { marble: ['#e6fbff', '#8fe0ff'], bubble: ['#ffffff', '#bfe8ff'], band: ['#ffe2b0', '#ffb45e'] }[GUN.kind] || ['#ffe9a8', '#e09a4a'];
      Fx.flash(p.x + p.w / 2 + a.dx * 17, p.y + 13 + a.dy * 17, a.dx, a.dy, hot, rim);
    }

    // ------------------------------------------------------------- him ------
    function stepHero(dt) {
      if (p.down > 0) { p.down -= dt; p.anim.advance(dt); if (p.down <= 0) respawn(); return; }
      if (boss.mode === 'wake') { p.invuln = Math.max(0, p.invuln - dt); p.vx = 0; p.jumpWas = true; p.anim.set('idle'); p.anim.advance(dt); p.vy = Math.min(P.fall, p.vy + P.g * dt); move(dt); return; }
      p.drop = Math.max(0, p.drop - dt);
      p.invuln = Math.max(0, p.invuln - dt);
      const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      const slick = p.ground && SOLIDS.some(s => s.kind === 'slick' && p.x + p.w > s.x && p.x < s.x + s.w && Math.abs(p.y + p.h - s.y) < 2);
      const grip = slick ? 2.2 : p.ground ? P.grip : P.air;
      p.slip = Math.max(0, p.slip - dt);
      if (p.dash > 0) { p.dash -= dt; p.vx = p.facing * 330; p.vy = 0; }
      else if (p.invuln < 0.85) p.vx += (dir * (carry ? 120 : P.run) - p.vx) * Math.min(1, dt * grip);
      else p.vx *= 1 - dt * 3;
      if (dir && p.dash <= 0) p.facing = dir;
      const press = keys.jump && !p.jumpWas; p.jumpWas = keys.jump;
      p.coyote = p.ground ? 0.09 : Math.max(0, p.coyote - dt);
      p.buffer = press ? 0.12 : Math.max(0, p.buffer - dt);
      if (p.ground) { p.extra = 1; p.soon = false; }
      p.leapt += dt;
      const under = keys.down && !lock && p.ground && SOLIDS.some(q => thin(q) && !q.gone && p.x + p.w > q.x && p.x < q.x + q.w && Math.abs(p.y + p.h - q.y) < 2);
      if (press && under) { p.drop = 0.22; p.y += 3; p.ground = false; p.coyote = 0; p.buffer = 0; }
      else if (p.buffer > 0 && p.coyote > 0) { p.vy = -P.jump; p.ground = false; p.coyote = 0; p.buffer = 0; p.late = false; p.leapt = 0; p.from = p.y; sound('jump'); }
      else if (press && P.extra === 'swim') { p.vy = -P.jump * 0.78; p.buffer = 0; tone(300, 520, 0.09, 'sine', 0.05); bubbles(p.x + 7, p.y + p.h, 4); }
      else if (P.extra === 'dash' && p.extra > 0 && !p.ground && !p.soon && (press || (p.late && p.buffer <= 0))) {
        // pressed as he comes down on something, it is the next jump, kept for when he lands
        if (press && !p.late && landsSoon()) { p.late = true; p.buffer = 0.17; }
        // pressed again in the first moments of a jump, the dash waits for the top of it, where it
        // carries; the jump is made a full one, and shots already pass him by
        else if (press && p.leapt < EARLY && p.vy < 0) {
          p.soon = true; p.buffer = 0; p.slip = 0.45; p.dodged = false;
          const full = P.jump * P.jump / (2 * P.g), risen = p.from - p.y;
          p.vy = Math.min(p.vy, -Math.sqrt(2 * P.g * Math.max(0, full - risen)));
        } else dash();
      }
      if (p.soon && p.vy > -60) dash();
      if (p.ground) p.late = false;
      if (p.dash <= 0) p.vy = Math.min(P.fall, p.vy + P.g * dt);
      if (!keys.jump && p.vy < -P.jump * 0.42 && !p.sprung && !p.soon && p.invuln < 0.85) p.vy = -P.jump * 0.42;
      let lifted = false;
      for (const c of L.columns || []) if (p.x + p.w > c[0] && p.x < c[0] + c[1] && p.y + p.h > c[2] && p.y < FLOOR) { p.vy = Math.max(-170, p.vy - (P.g + 600) * dt); p.air = Math.min(100, p.air + 30 * dt); lifted = true; p.extra = 1; }
      const fell = p.vy, airborne = !p.ground;
      move(dt);
      if (airborne && p.ground && fell > 160) { sound('land', clamp(fell / 420, 0.45, 1.2)); p.squash = 0.14; Fx.dust(p.x + p.w / 2, p.y + p.h, 5, '#e9ddc0', 0.8); }
      p.squash = Math.max(0, p.squash - dt);
      p.y = Math.max(cam.y - 40, p.y);
      if (p.ground) markSafe();
      if (p.vy >= 0) p.sprung = false;
      for (const s of L.springs || []) if (hit(p, { x: s[0], y: s[1] - 8, w: 24, h: 8 }) && p.vy >= 0) { p.vy = -(s[2] || 470) * Math.sqrt(P.g / 900); p.sprung = true; p.extra = 1; p.ground = false; tone(180, 700, 0.18, 'square', 0.04); }
      if (awake()) p.x = clamp(p.x, L.boss.arena, L.boss.arena + 480 - p.w);
      if (p.y > WORLD.h) { if (L.softFall && !api.god && p.wind > fallCost()) { climbBack(); } else if (api.god) { place(spawnAt()); } else { collapse(); p.y = WORLD.h; p.vy = 0; } return; }
      if (L.air) {
        let breathing = lifted;
        for (const [x, y] of L.pockets) if (hit(p, { x, y, w: 44, h: 30 })) { breathing = true; if (p.air < 60) tone(700, 900, 0.08, 'sine', 0.04); p.air = Math.min(100, p.air + 160 * dt); }
        if (!breathing) p.air = Math.max(0, p.air - 100 / L.air * dt);
        if (p.air <= 0 && !api.god) { p.wind -= (store.get('ts-sw-easy') === '1' ? 4.5 : 9) * dt; if (p.wind <= 0) collapse(); }
      }
      p.cool -= dt; p.fired = Math.max(0, p.fired - dt);
      const firing = trigger();
      if (firing && p.cool <= 0 && p.shots > 0 && !carry) shoot();
      if (keys.fire && (p.shots <= 0 || carry)) {
        dry -= dt;
        if (dry <= 0) { dry = 0.7; sound('dry'); say(carry ? 'BOTH HANDS ON THE LANTERN' : 'LET GO OF FIRE TO REWIND', 1.2); }
      } else dry = 0.25;
      if (!firing && p.shots < GUN.clip) { p.rewind += dt; while (p.rewind > 0.09 && p.shots < GUN.clip) { p.rewind -= 0.09; p.shots++; sound('rewind'); } }
      for (const k of keysOn) if (!k.got && hit(p, k)) { k.got = true; p.wind = Math.min(p.max, p.wind + KEY); sound('key'); Fx.sparkle(k.x + 6, k.y + 8); }
      for (const q of secrets) if (!q.got && !covered(q) && hit(p, q)) { q.got = true; if (L.keepFound) store.set(`ts-${ID}-found`, secrets.filter(z => z.got).map(z => z.i).join('')); sound('checkpoint'); Fx.sparkle(q.x + 6, q.y + 6); say(`${L.secretName.toUpperCase()}  ${secrets.filter(z => z.got).length} OF 3`); }
      for (let i = flag + 1; i < L.flags.length; i++) if (Math.abs(p.x - L.flags[i][0]) < 40 && Math.abs(p.y + p.h - L.flags[i][1]) < 60) { flag = i; p.wind = Math.max(p.wind, 60); sound('checkpoint'); say('FLAG'); }
      const moving = Math.abs(p.vx) > 14 && dir;
      const clip = !p.ground ? (p.vy < -20 ? 'rise' : 'fall') : p.fired > 0 ? (moving ? 'runShoot' : 'shoot') : moving ? (p.wind < 30 ? 'runTired' : 'run') : 'idle';
      poseHero(clip, moving, dt);
      p.anim.advance(P.extra === 'swim' ? dt * 0.8 : dt);
      footfall();
    }
    function dash() { p.late = p.soon = false; p.extra = 0; p.dash = 0.19; p.slip = 0.25; p.dodged = false; p.buffer = 0; sound('dash'); Fx.dust(p.x + 7, p.y + p.h - 8, 6, '#e9ddc0', 1); }
    // a step as each foot comes down
    function footfall() {
      const a = p.anim, on = p.ground && (a.name === 'run' || a.name === 'runShoot' || a.name === 'runTired');
      if (on && a.i !== p.stepAt) { const foot = Soldier.runContacts.indexOf(a.i); if (foot >= 0) sound('step', foot); }
      p.stepAt = on ? a.i : -1;
    }
    // will he be standing on something within an eighth of a second, going as he is?
    function landsSoon() {
      if (p.vy <= 0) return false;
      let x = p.x, foot = p.y + p.h, v = p.vy;
      for (let i = 0; i < 7; i++) {
        const was = foot; v = Math.min(P.fall, v + P.g / 60); foot += v / 60; x += p.vx / 60;
        if (SOLIDS.some(s => !s.gone && !(p.drop > 0 && thin(s)) && x + p.w > s.x && x < s.x + s.w && was <= s.y + 4 && foot >= s.y)) return true;
      }
      return false;
    }
    function poseHero(clip, moving, dt) {
      const hurtNow = p.invuln > (p.wasInvuln || 0) + 0.001, landed = p.ground && p.wasGround === false && p.fellAt > 160;
      p.wasInvuln = p.invuln; p.wasGround = p.ground;
      p.fellAt = p.ground ? 0 : Math.max(p.fellAt || 0, p.vy);
      p.lock = Math.max(0, (p.lock || 0) - dt);
      const name = p.anim.name, running = name === 'run' || name === 'runTired' || name === 'runShoot';
      const play = (what, secs) => { p.anim.set(what, true); p.lock = secs; };
      if (hurtNow) play('hurt', 17 / 60);
      else if (landed && P.extra !== 'swim') { if (moving && Soldier.clips.touch) play('touch', 6 / 60); else play('land', 14 / 60); }
      else if (p.ground && p.fired <= 0 && running && moving && p.face && p.face !== p.facing) play('skid', 9 / 60);
      else if (p.ground && p.fired <= 0 && running && !moving) play('brake', 10 / 60);
      p.face = p.facing;
      // a landing or a skid never outstays what he is now doing
      const now = p.anim.name;
      if (p.lock > 0 && now !== 'hurt' && (!p.ground || p.fired > 0 || (moving && now !== 'skid' && now !== 'touch'))) p.lock = 0;
      if (p.lock <= 0) p.anim.set(clip);
    }
    function move(dt) {
      p.x += p.vx * dt;
      for (const s of SOLIDS) if (!thin(s) && !s.gone && hit(p, s)) { p.x = p.vx > 0 ? s.x - p.w : s.x + s.w; p.vx = 0; p.dash = 0; }
      p.x = clamp(p.x, 4, WORLD.w - p.w - 4);
      const bottom = p.y + p.h;
      p.y += p.vy * dt; p.ground = false;
      for (const s of SOLIDS) {
        if (s.gone || !hit(p, s) || (p.drop > 0 && thin(s))) continue;
        if (p.vy >= 0 && bottom <= s.y + 4) { p.y = s.y - p.h; p.vy = 0; p.ground = true; }
        else if (!thin(s) && p.vy < 0) { p.y = s.y + s.h; p.vy = 0; }
      }
    }

    // ------------------------------------------------------------ toys ------
    // Five ways of behaving, and every one warns before it does anything.
    //   flyer    drifts on its beat, shakes, darts at him, goes home
    //   walker   paces, stops, aims, fires
    //   shell    shut (nothing hurts it), shivers, opens and fires three
    //   charger  paces, crouches, rushes along the ground, rests
    //   hopper   sits, crouches, leaps at him
    const lob = (x, y, vx, vy, arc) => foe.push({ x, y, w: 6, h: 6, vx, vy, life: 3, arc });
    const WARNS = { flyer: 'warnWings', walker: 'warnAim', shell: 'warnLid', charger: 'warnRush', hopper: 'warnSpring' };
    const standing = (x, y) => SOLIDS.some(s => !s.gone && x > s.x && x < s.x + s.w && Math.abs(s.y - y) < 3);
    function stepToys(dt) {
      const px = p.x + p.w / 2, py = p.y + p.h / 2, calm = resting();
      for (const e of toys) {
        if (e.dead || e.x + e.w < cam.x - 30 || e.x > cam.x + View.w + 30 || e.y > cam.y + H + 60 || e.y + e.h < cam.y - 60) continue;
        e.t += dt; if (e.hurt > 0) e.hurt -= dt;
        const air = e.k.base === 'flyer';
        if (carry && Math.hypot(e.x - p.x, e.y - p.y) < 150 && (air || standing(e.x + e.w / 2, e.y + e.h))) {
          e.mode = 'idle'; e.cool = 0.8; e.dir = Math.sign(p.x - e.x) || 1;
          const nx = e.x - e.dir * 90 * dt;
          if (e.dir < 0 && nx > L.lantern.to - 40) { stop(e); continue; }        // cornered by the light, it runs down
          if (air) { e.hx += nx - e.x; e.x = nx; } else if (standing(nx + e.w / 2, e.y + e.h)) e.x = nx;
          if (p.down <= 0 && hit(p, e)) hurt(e.k.bite || 14, e.x + e.w / 2);
          continue;
        }
        if (e.bubble > 0) { e.bubble -= dt; e.y -= 30 * dt; if (e.bubble <= 0) stop(e); continue; }
        const dx = px - (e.x + e.w / 2), dy = py - (e.y + e.h / 2), far = Math.hypot(dx, dy), k = e.k, live = p.down <= 0 && !(calm && !e.wave && !e.called);
        e.cool -= dt; e.m -= dt;
        const tell = secs => { e.mode = 'tell'; e.m = e.tellFor = secs; e.dir = Math.sign(dx) || 1; sound(WARNS[k.base] || 'warnSpring'); };
        if (e.struck > 0) e.struck -= dt;
        // in an ambush, or called by a boss, they come to him: the far side is no place to wait
        const come = e.came = (e.wave || e.called) && live && e.mode === 'idle' && Math.abs(dx) > 150;
        if (come) {
          const way = Math.sign(dx), nx = e.x + way * (air ? 70 : 48) * dt;
          e.dir = way;
          if (air) e.hx += way * 70 * dt;
          else if (standing(way > 0 ? nx + e.w : nx, e.y + e.h)) { e.x = nx; e.lo = Math.min(e.lo, nx); e.hi = Math.max(e.hi, nx); }
        }
        if (k.base === 'flyer') {
          if (e.mode === 'idle') {
            e.x = e.hx + Math.sin(e.t * 0.9) * 46; e.y = e.hy + Math.sin(e.t * 2.3) * 7; e.dir = Math.cos(e.t * 0.9) > 0 ? 1 : -1;
            if (come) e.dir = Math.sign(dx);
            if (e.cool <= 0 && far < 140 && live) tell(0.55);
          } else if (e.mode === 'tell') { if (e.m <= 0) { const d = far || 1; e.mode = 'go'; e.vx = dx / d * 180; e.vy = dy / d * 180; e.m = 0.65; } }
          else if (e.mode === 'go') { e.x += e.vx * dt; e.y += e.vy * dt; if (e.m <= 0) e.mode = 'back'; }
          else { const bx = e.hx - e.x, by = e.hy - e.y, d = Math.hypot(bx, by); if (d < 4) { e.mode = 'idle'; e.t = 0; e.cool = 1.6; } else { e.x += bx / d * 80 * dt; e.y += by / d * 80 * dt; e.dir = Math.sign(bx) || e.dir; } }
        } else if (k.base === 'walker') {
          if (e.mode === 'idle') {
            if (come) { /* on his way */ }
            else if (!k.still) { e.x += e.dir * 24 * dt; if (e.x < e.lo || !standing(e.x, e.y + e.h)) { e.dir = 1; e.x = Math.max(e.x, e.lo); } if (e.x > e.hi || !standing(e.x + e.w, e.y + e.h)) e.dir = -1; }
            else e.dir = Math.sign(dx) || e.dir;
            if (e.cool <= 0 && Math.abs(dx) < 200 && Math.abs(dy) < 130 && live) tell(0.65);
          } else if (e.m <= 0) {
            const d = far || 1;
            if (k.arc) lob(e.x + e.w / 2, e.y + 6, e.dir * clamp(Math.abs(dx) * 0.9, 60, 170), -150, true);
            else lob(e.x + e.w / 2, e.y + 9, dx / d * 110, dy / d * 110);
            e.mode = 'idle'; e.cool = 2.2; e.struck = 0.24; sound('web');
          }
        } else if (k.base === 'shell') {
          e.dir = Math.sign(dx) || e.dir;
          // in an ambush it opens from anywhere on the screen: a lid shut out of reach could not be shot
          if (e.mode === 'idle') { if (e.cool <= 0 && Math.abs(dx) < (e.wave ? 320 : 180) && Math.abs(dy) < (e.wave ? 200 : 120) && live) tell(0.6); }
          else if (e.mode === 'tell') { if (e.m <= 0) { e.mode = 'open'; e.m = 1.5; e.struck = 0.24; for (const a of [-0.5, 0, 0.5]) lob(e.x + e.w / 2, e.y, e.dir * 85 * Math.cos(a), -90 + a * 70, true); sound('web'); } }
          else if (e.m <= 0) { e.mode = 'idle'; e.cool = 1.6; }
        } else if (k.base === 'charger') {
          if (e.mode === 'idle') {
            if (!come) { e.x += e.dir * 30 * dt; if (e.x < e.lo || !standing(e.x, e.y + e.h)) { e.dir = 1; e.x = Math.max(e.x, e.lo); } if (e.x > e.hi || !standing(e.x + e.w, e.y + e.h)) e.dir = -1; }
            if (e.cool <= 0 && Math.abs(dx) < 150 && Math.abs(dy) < 40 && live) tell(0.5);
          } else if (e.mode === 'tell') { if (e.m <= 0) { e.mode = 'go'; e.m = 0.75; } }
          else if (e.mode === 'go') { const nx = e.x + e.dir * 190 * dt; if (standing(e.dir > 0 ? nx + e.w : nx, e.y + e.h)) e.x = nx; else e.m = 0; if (e.m <= 0) { e.mode = 'rest'; e.m = 0.9; e.lo = e.x - (k.roam || 40); e.hi = e.x + (k.roam || 40); } }
          else if (e.m <= 0) { e.mode = 'idle'; e.cool = 1; }
        } else {                                                    // hopper
          if (e.mode === 'idle') { e.dir = Math.sign(dx) || e.dir; if (e.cool <= 0 && Math.abs(dx) < 170 && Math.abs(dy) < 90 && live) tell(0.5); }
          else if (e.mode === 'tell') { if (e.m <= 0) { e.mode = 'go'; e.vy = -260; e.vx = clamp(dx, -130, 130); } }
          else {
            e.vy += 700 * dt; e.y += e.vy * dt; const nx = e.x + e.vx * dt;
            if (standing(nx + e.w / 2, e.hy + e.h) || e.vy < 0) e.x = nx;
            if (e.y >= e.hy) { e.y = e.hy; e.mode = 'idle'; e.cool = 1.3; }
          }
        }
        if (live && hit(p, e) && !(k.base === 'shell' && e.mode !== 'open')) hurt(k.bite || 14, e.x + e.w / 2);
      }
    }

    // -------------------------------------------------------- ambushes ------
    // The screen stops, toys drop in by the wave, and it opens when they are all still.
    const AW = 480;
    function spawn(list, tag) {
      for (const d of list) {
        const e = mkToy(d); e[tag] = true; e.cool = 1 + rnd(); e.roam = 0; extra++;
        if (lock) { e.lo = Math.max(e.lo, lock.a.lo + 4); e.hi = Math.min(e.hi, lock.a.lo + AW - e.w - 4); }
        toys.push(e); Fx.dust(e.x + e.w / 2, e.y + e.h, 7, '#f4ecd8', 1);
      }
      tone(150, 600, 0.3, 'square', 0.04);
    }
    function stepAmbush(dt) {
      if (api.noAmbush) return;
      if (!lock) {
        const i = (L.ambush || []).findIndex((a, j) => !beaten.has(j) && p.down <= 0 && p.x > a.lo + 120 && p.x < a.lo + AW - 60 && Math.abs(p.y + p.h - a.waves[0].reduce((m, d) => (L.kinds[d[0]].base === 'flyer' ? m : d[2]), p.y + p.h)) < 70);
        if (i < 0) return;
        const a = L.ambush[i];
        lock = { a, i, wave: -1, wait: 0.7 };
        say('AMBUSH!', 1.4); shake = 0.25; sound('bossWake');
        return;
      }
      const a = lock.a;
      p.x = clamp(p.x, a.lo, a.lo + AW - p.w);
      if (toys.some(e => e.wave && !e.dead)) return;
      lock.wait -= dt;
      if (lock.wait > 0) return;
      lock.wave++; lock.wait = 0.6;
      if (lock.wave < a.waves.length) spawn(a.waves[lock.wave], 'wave');
      else { beaten.add(lock.i); lock = null; p.wind = Math.min(p.max, p.wind + 30); say('THE WAY IS OPEN', 1.8); sound('checkpoint'); }
    }
    function callHelp() {
      if (called || !L.boss.summon || !awake() || boss.hp > boss.max / 2) return;
      called = true;
      const type = L.boss.summon, fly = L.kinds[type].base === 'flyer', y = fly ? L.boss.floor - 110 : L.boss.floor;
      spawn([[type, L.boss.arena + 90, y], [type, L.boss.arena + 380, y]], 'called');
      if (!L.boss.rage) say(`${L.boss.name.toUpperCase()} CALLS FOR HELP`, 2);
    }

    // ------------------------------------------------------ set pieces ------
    // one moment per room that only that room has
    const floorUnder = (x, from) => SOLIDS.reduce((y, s) => (!thin(s) && !s.gone && x >= s.x && x < s.x + s.w && s.y >= from - 40 && s.y < y ? s.y : y), 1e9);
    const tideY = () => { const T = L.tide, u = (time % T.period) / T.period; return T.low - (T.low - T.high) * clamp(Math.sin(u * Math.PI * 2 - 1) * 1.6 + (T.bias === undefined ? 0.3 : T.bias), 0, 1); };
    function stepPieces(dt) {
      if (api.noAmbush) return;
      const C = L.chase;
      if (C && !chased && !chase && p.down <= 0 && p.x > C.from && p.x < C.to - 200) { chase = { x: p.x - (C.lead || 210), y: p.y + p.h }; say('RUN!', 1.4); shake = 0.3; sound('bossWake'); }
      if (chase) {
        chase.x += C.speed * dt; shake = Math.max(shake, 0.04);
        const y = floorUnder(chase.x, chase.y);
        if (y < 1e9) chase.y += clamp(y - chase.y, -500 * dt, 260 * dt);
        if (p.down <= 0 && Math.abs(p.x + p.w / 2 - chase.x) < 20 && p.y + p.h > chase.y - 28 && p.y < chase.y) hurt(22, chase.x - 1);
        for (const e of toys) if (!e.dead && Math.abs(e.x + e.w / 2 - chase.x) < 20 && Math.abs(e.y + e.h - chase.y) < 40) stop(e);
        if (chase.x > C.to) { Fx.shards(chase.x, chase.y - 20, 16, ['#8fe0ff', '#3f8ac9'], 1, { w: 14, h: 14 }); sound('bossLand'); chase = null; chased = true; }
      }
      const T = L.tide;
      if (T && p.down <= 0 && p.x + p.w > T.x0 && p.x < T.x1 && p.y + p.h > tideY() + 5 && !api.god) { if (p.wind > fallCost()) climbBack(); else collapse(); }
      const l = L.lantern;
      if (l) {
        if (!carry && p.down <= 0 && p.x > l.x - 12 && p.x < l.x + 40 && Math.abs(p.y + p.h - l.y) < 40) { carry = true; say('THE TOYS SHY FROM ITS LIGHT', 2.6); sound('key'); }
        if (carry && p.x > l.to) { carry = false; for (const e of toys) if (!e.dead && e.x > l.to - 300 && e.x < l.to + 80) stop(e); say('HE SETS THE LANTERN DOWN', 1.8); sound('checkpoint'); }
      }
    }
    function drawPieces() {
      const T = L.tide, l = L.lantern;
      if (T) {
        const x = T.x0 - cam.x, w = T.x1 - T.x0, y = tideY() - cam.y;
        if (x < View.w && x + w > 0) {
          for (let i = 0; i < w; i += 3) {                   // two waves make the surface
            const top = y + Math.sin(time * 3 + i / 19) * 2 + Math.sin(time * 5.3 - i / 8) * 1;
            box(x + i, top, 3, 3, '#dff6ff'); box(x + i, top + 3, 3, 9, 'rgba(96,180,215,0.72)'); box(x + i, top + 12, 3, 22, 'rgba(38,122,168,0.80)'); box(x + i, top + 34, 3, H - top - 34, 'rgba(18,74,118,0.86)');
          }
          for (let i = 0; i < 16; i++) { const u = (time * 0.35 + i * 0.13) % 1; box(x + (i * 47) % w + Math.sin(time * 2 + i) * 4, y + 8 + (i * 17) % 46, 10 * (1 - u), 1, 'rgba(225,248,255,0.55)'); }
          if (p.x + p.w > T.x0 && p.x < T.x1 && Math.abs(p.y + p.h - tideY()) < 14 && Math.random() < 0.5) bubbles(p.x + p.w / 2, tideY() + 4, 1);
          for (const ex of [x - 4, x + w]) { box(ex, FLOOR - 44 - cam.y, 4, 44, '#c9d2e3'); box(ex, FLOOR - 44 - cam.y, 4, 6, '#ff5a5a'); }
        }
      }
      if (l && !carry) { const x = l.x - cam.x, y = l.y - cam.y; if (p.x < l.x + 40) { box(x, y - 16, 14, 16, '#14101e'); box(x + 3, y - 13, 8, 11, '#ffd36e'); box(x + 4, y - 20, 6, 4, '#c9d2e3'); } }
      if (chase) {
        const x = chase.x - cam.x, y = chase.y - 18 - cam.y, a = chase.x / 18;
        g.disc(x, y, 19, '#14101e'); g.disc(x, y, 17, '#3f8ac9'); g.disc(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 6, '#8fe0ff'); g.disc(x - Math.cos(a) * 9, y - Math.sin(a) * 9, 3, '#1c4a80'); box(x - 8, y - 10, 4, 4, '#fff');
      }
    }

    // ------------------------------------------------------------ boss ------
    // Every boss warns, strikes, then stops. Only while it is stopped do shots
    // count; the rest of the time they bounce. Each has a trick of its own:
    //   books   drops books from above while it takes aim
    //   bounce  comes off the first wall and back again
    //   suck    draws him towards it before it spits
    //   spin    takes turns leaping and charging
    //   double  lunges twice, the second time quickly
    //   the Winder runs through them all, in three stages
    // Below half its health it stops, shakes, and has something new: L.boss.rage.
    //   swoop    up and across in one long dive, lowest where he stood
    //   hops     three quick leaps, each at where he is now
    //   slam     leaps, for one that never did
    //   shed     what it carries bounces out as it rolls
    // While it is stopped it still marks the floor under him: he must fire on the move.
    const WAKE = 2, FALL = 3, MARK = 0.85, WIDE = 17;
    function mark(x, y) { marks.push({ x: clamp(x, L.boss.arena + 12, L.boss.arena + 468), y: y === undefined ? L.boss.floor : y, m: MARK, done: 0 }); tone(880, 660, 0.12, 'square', 0.03); }
    function stepMarks(dt) {
      for (const q of marks) {
        q.m -= dt;
        if (q.m > 0) continue;
        if (!q.done) { q.done = 0.32; shake = Math.max(shake, 0.12); sound('bossLand'); Fx.dust(q.x, q.y, 5, '#f4ecd8', 0.8); }
        else if ((q.done -= dt) <= 0) { q.over = true; continue; }
        const dx = Math.abs(p.x + p.w / 2 - q.x), near = P.extra === 'swim' ? Math.hypot(p.x + p.w / 2 - q.x, p.y + p.h / 2 - q.y) < 32 : dx < WIDE + 4 && p.y + p.h > q.y - 88;
        if (p.down <= 0 && near && q.done > 0.12) {
          hurt(L.boss.bite || 18, q.x);
          // one that finds him rouses it: standing still costs him the rest of the opening
          if (open() && p.slip <= 0 && !api.god) boss.m = Math.min(boss.m, 0.1);
        }
      }
      marks = marks.filter(q => !q.over);
    }
    const strikeAt = () => { if (P.extra === 'swim') mark(p.x + p.w / 2, p.y + p.h / 2); else mark(p.x + p.w / 2); };
    const open = () => boss.mode === 'stuck';
    function stepBoss(dt) {
      const k = boss, B = L.boss, px = p.x + p.w / 2, py = p.y + p.h / 2;
      if (k.mode === 'gone') return;
      if (k.hurt > 0) k.hurt -= dt;
      k.m -= dt;
      if (k.mode === 'sleep') {
        // only when he is in its room: on its floor, not somewhere underneath
        const there = P.extra === 'swim' ? true : p.ground && Math.abs(p.y + p.h - B.floor) < 8;
        if (there && p.x > B.arena + 60 && p.x < B.arena + 480 && p.down <= 0) { k.mode = 'wake'; k.m = k.wakeFor = seen ? 0.6 : WAKE; seen = true; say(B.name.toUpperCase(), 2.6); sound('bossWake'); shots = []; }
        return;
      }
      if (k.mode === 'dead') {
        // it stops dead, shakes itself apart, then one last tick
        if (k.m <= 0) { k.mode = 'gone'; win(); }
        else if (k.m < FALL - 0.5 && k.m > 0.8) { if (Math.random() < dt * 18) { Fx.cog(k.x + Math.random() * k.w, k.y + Math.random() * k.h, Math.random() < 0.5 ? -1 : 1, '#c59a30'); shake = 0.1; } }
        else if (k.m <= 0.8 && !k.ticked) { k.ticked = true; tone(1400, 1100, 0.05, 'square', 0.05); }
        return;
      }
      if (p.down > 0) return;
      const low = k.hp <= k.max / 2, fast = low ? 1.25 : 1, R = B.rage || {};
      k.turn = (k.turn || 0) + dt * (k.mode === 'stuck' ? 0.4 : 2 + 9 * (1 - k.hp / k.max)) * (k.mode === 'aim' || k.mode === 'rage' ? 2 : 1);      // its key races as it weakens
      if (k.jolt > 0) k.jolt -= dt;
      if (low && R.say && !k.raged && (k.mode === 'back' || k.mode === 'stuck')) {
        if (k.mode === 'stuck') k.dir = -k.dir;
        k.raged = k.alt = true; k.mode = 'rage'; k.m = 1.3; marks = []; say(R.say, 2.4); sound('bossWake'); shake = 0.5;
      }
      if (k.mode === 'rage') {
        if (Math.random() < dt * 20) Fx.cog(k.x + Math.random() * k.w, k.y + Math.random() * k.h * 0.6, Math.random() < 0.5 ? -1 : 1, '#c59a30');
        if (k.m > 0) return;
        k.mode = 'back'; k.m = 0.2;
      }
      const left = B.arena + 4, right = B.arena + 476 - k.w;
      const home = () => (k.dir < 0 ? right : left);
      const ground = B.floor - k.h;
      // the Winder's three stages are three different fights
      const winder = B.base === 'winder';
      const trick = winder ? ['books', 'bounce', 'double'][k.stage] : B.trick;
      const own = winder ? (k.n % 3 === 2 ? 'spit' : ['slam', 'roll', 'lunge'][k.stage]) : trick === 'spin' ? (k.n % 2 ? 'roll' : 'slam') : B.base;
      const style = k.raged && k.alt && R.style ? R.style : own, HIGH = Math.max(22, B.floor - 150 - k.h);
      if (k.mode === 'wake' || k.mode === 'back') {
        const hx = home(), hy = style === 'swoop' ? HIGH : B.hover !== undefined ? B.hover : style === 'lunge' && !tall() ? clamp(py - k.h / 2, B.floor - 190, ground) : ground;
        if (k.mode === 'wake') { k.x = hx; k.y = hy; }          // the entrance is drawing only
        k.x += clamp(hx - k.x, -240 * dt, 240 * dt); k.y += clamp(hy - k.y, -140 * dt, 140 * dt);
        if (k.m <= 0 && Math.abs(hx - k.x) < 4) {
          k.n++; k.dir = k.x + k.w / 2 > px ? -1 : 1; k.again = false; k.hop = 0; k.alt = !k.alt;
          k.style = style; k.mode = 'aim'; k.grace = GRACE; k.m = (low ? 0.65 : 0.95); k.ty = tall() ? ground : clamp(py - k.h / 2, B.floor - 170, ground); k.tx = clamp(px - k.w / 2, left, right);
          tone(...(B.cry || [70, 190, 0.6, 'sawtooth']), 0.06);
          aimed(k, px, py, (B.shot || 125) * fast);
          if (low) aimed(k, px, py - 50, 105);
          if (trick === 'books') for (const d of (B.books || [[-30, 40], [-60, 0, 60]])[low ? 1 : 0]) { lob(clamp(px + d, left, B.arena + 460), B.floor - 210, 0, 30, true); foe[foe.length - 1].book = true; }
        }
      } else if (k.mode === 'aim') {
        if (k.style === 'lunge') k.y += clamp(k.ty - k.y, -200 * dt, 200 * dt);
        if (trick === 'suck' && !api.god) p.x += Math.sign(k.x + k.w / 2 - px) * 62 * dt;
        if (k.m <= 0) {
          if (k.style === 'lunge') { k.mode = 'strike'; k.y = k.ty; k.vx = k.dir * (B.dash || 360) * fast; sound('bossLand'); }
          else if (k.style === 'roll') { k.mode = 'strike'; k.y = ground; k.vx = k.dir * (B.speed || 230) * fast; sound('bossLand'); }
          else if (k.style === 'slam') { k.mode = 'strike'; k.vy = -330; k.vx = (k.tx - k.x) / 0.95; }
          else if (k.style === 'hops') { k.mode = 'strike'; k.vy = -250; k.vx = (k.tx - k.x) / 0.71; sound('bossLand'); }
          else if (k.style === 'swoop') { k.mode = 'strike'; k.vx = k.dir * 330; k.tx = clamp(px - k.w / 2, left, right); sound('dash'); }
          else {
            const cx = k.x + k.w / 2, cy = k.y + k.h / 2, n = low ? 12 : 8;
            for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + k.n * 0.3; lob(cx, cy, Math.cos(a) * 95, Math.sin(a) * 95); }
            aimed(k, px, py, 165);
            sound('web'); k.mode = 'stuck'; k.m = 1.7;
          }
        }
      } else if (k.mode === 'strike') {
        if (k.style === 'swoop') {
          k.x += k.vx * dt;
          const d = Math.min(1, Math.abs(k.x - k.tx) / 150);
          k.y = ground - 4 - (ground - 4 - HIGH) * (1 - Math.cos(d * Math.PI)) / 2;
          k.shedAt = (k.shedAt || 0) - dt;
          if (k.shedAt <= 0) { k.shedAt = 0.34; lob(k.x + k.w / 2, k.y + k.h, 0, 20, true); foe[foe.length - 1].page = true; }
          const end = k.dir < 0 ? left : right;
          if ((k.x - end) * k.dir >= 0) { k.x = end; k.y = Math.max(k.y, HIGH); k.style = 'fallen'; k.vy = 0; }
        } else if (k.style === 'fallen') {                   // out of breath: it drops to the floor
          k.vy += 700 * dt; k.y += k.vy * dt;
          if (k.y >= ground) { k.y = ground; k.mode = 'stuck'; k.m = 1.7; shake = 0.35; sound('bossLand'); }
        } else if (k.style === 'hops') {
          k.vy += 700 * dt; k.x = clamp(k.x + k.vx * dt, left, right); k.y += k.vy * dt;
          if (k.vy > 0 && k.y >= ground) {
            k.y = ground; shake = 0.25; sound('bossLand'); k.hop++;
            for (const s of [-1, 1]) lob(k.x + k.w / 2, B.floor - 9, s * 120, 0);
            if (k.hop < 3) { k.vy = -250; k.vx = (clamp(px - k.w / 2, left, right) - k.x) / 0.71; } else { k.mode = 'stuck'; k.m = 1.7; }
          }
        } else if (k.style === 'slam') {
          k.vy += 700 * dt; k.x = clamp(k.x + k.vx * dt, left, right); k.y += k.vy * dt;
          if (k.vy > 0 && k.y >= ground) {
            k.y = ground; k.mode = 'stuck'; k.m = low ? 1.4 : 1.8; shake = 0.35; sound('bossLand');
            for (const s of [-1, 1]) { lob(k.x + k.w / 2, B.floor - 9, s * 140 * fast, 0); if (low) lob(k.x + k.w / 2, B.floor - 9, s * 80, 0); }
          }
        } else {
          k.x += k.vx * dt;
          if (k.raged && R.shed && (k.shedAt = (k.shedAt || 0) - dt) <= 0) { k.shedAt = 0.5; lob(k.x + k.w / 2, k.y + 6, -k.dir * 70, -90, true); Object.assign(foe[foe.length - 1], { hop: 150, life: 2.4, marble: true }); }
          const end = k.dir < 0 ? left : right;
          if ((k.x - end) * k.dir >= 0) {
            k.x = end;
            if (trick === 'bounce' && !k.again) { k.again = true; k.dir = -k.dir; k.vx = -k.vx; shake = 0.25; sound('bossTink'); }
            else if (trick === 'double' && +k.again < (low && !winder ? 2 : 1)) { k.again = +k.again + 1; k.dir = -k.dir; k.mode = 'aim'; k.grace = GRACE; k.m = 0.55; k.ty = tall() ? ground : clamp(py - k.h / 2, B.floor - 170, ground); if (upright(k) && !k.told) { k.told = true; say('TOO TALL TO JUMP  -  DASH THROUGH IT', 2.4); } }
            else {
              k.mode = 'stuck'; k.m = low ? 1.5 : 1.9; shake = 0.3;
              if (low) for (let i = 0; i < 4; i++) lob(left + 40 + Math.random() * 380, B.floor - 220, 0, 40, true);
            }
          }
        }
      } else if (k.mode === 'stuck') {
        if (!k.open) { k.m *= B.window || WINDOW; k.open = k.m; k.marked = 0; }
        if (!k.marked && k.m < k.open * (B.markAt || 0.9)) { k.marked = 1; strikeAt(); }
        if (low && k.marked === 1 && k.m < k.open * 0.2) { k.marked = 2; strikeAt(); if (P.extra !== 'swim') for (const d of [-68, 68]) mark(px + d); }
        if (k.m <= 0) { k.dir = -k.dir; k.mode = 'back'; k.m = 0.3; k.open = 0; }
      }
      if (k.mode !== 'stuck') k.open = 0;
      if (k.mode === 'stuck') { if (!k.chimed) { k.chimed = true; tone(660, 990, 0.14, 'triangle', 0.06); } } else k.chimed = false;
      // a charging boss ducks its head: low and narrow enough to be jumped
      const body = k.mode === 'strike' && k.style === 'swoop' ? { x: k.x + k.w * 0.25, y: k.y + k.h - 28, w: k.w * 0.5, h: 26 } : k.mode === 'strike' && charging(k) && upright(k) ? { x: k.x + k.w * 0.28, y: k.y + 6, w: k.w * 0.44, h: k.h - 8 } : k.mode === 'strike' && charging(k) ? { x: k.x + k.w * 0.28, y: k.y + k.h - Math.min(28, k.h - 8), w: k.w * 0.44, h: Math.min(26, k.h - 10) } : { x: k.x + 6, y: k.y + 6, w: k.w - 12, h: k.h - 10 };
      const skid = k.mode === 'strike' && charging(k) && Math.min(k.x - left, right - k.x) < 44;
      if (k.grace > 0) k.grace -= dt;
      if ((k.mode === 'strike' || (k.mode === 'aim' && !(k.grace > 0))) && !skid && hit(p, body)) hurt(B.bite || 18, k.x + k.w / 2);
    }
    // the Winder's lunge back does not duck: a dash goes through it, a jump does not go over
    const upright = k => L.boss.base === 'winder' && k.style === 'lunge' && k.again;
    const charging = k => (k.mode === 'strike' || k.mode === 'aim') && (k.style === 'roll' || k.style === 'lunge');
    function aimed(k, x, y, speed) {
      const cx = k.x + k.w / 2, cy = k.y + k.h / 2, d = Math.hypot(x - cx, y - cy) || 1;
      lob(cx, cy, (x - cx) / d * speed, (y - cy) / d * speed);
    }
    function hitBoss(s) {
      s.life = 0;
      Fx.spark(s.x, s.y, -Math.sign(s.vx) || 1, 0);
      if (!open()) {
        tone(1900, 1500, 0.04, 'square', 0.02);
        if (++tinks === 6) say('SHOTS BOUNCE OFF  -  HIT IT WHEN IT STOPS', 3);
        return;
      }
      boss.hp -= 1; boss.hurt = 0.1; boss.jolt = 0.12; sound('bossTink'); Fx.hitFlash(s.x, s.y);
      if (boss.hp <= 0) {
        boss.hp = 0; boss.mode = 'dead'; boss.m = FALL; boss.ticked = false; foe = []; marks = []; stopped++; pause = 0.25; sound('bossGrind'); shake = 0.6;
        for (const e of toys) if (e.called && !e.dead) stop(e);        // its helpers stop with it
      } else if (L.boss.base === 'winder' && boss.hp <= boss.max * (2 - boss.stage) / 3) {
        // a stage won: it staggers back and shakes a wind key loose
        boss.stage++; boss.mode = 'back'; boss.m = 1.4; foe = []; shake = 0.5;
        keysOn.push({ x: L.boss.arena + 230, y: L.boss.floor - 22, w: 12, h: 16, got: false });
        say(boss.stage === 1 ? 'ITS KEY SLIPS A TURN' : 'ONE LAST SPRING', 2.4); sound('bossWake');
      }
    }

    function stepShots(dt) {
      for (const s of shots) {
        if (s.kind === 'marble') s.vy += 520 * dt;
        const by = s.y;
        s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
        for (const q of SOLIDS) {
          if (q.gone || !hit(s, q)) continue;
          // a loose book gives way to a few shots
          if (q.kind === 'loose') { s.life = 0; Fx.spark(s.x, s.y, -1, 0); if (--q.hp <= 0) { q.gone = true; sound('killToy', 1); Fx.shards(q.x + q.w / 2, q.y + q.h / 2, 12, ['#b0473c', '#f1e3bc'], 1, { w: q.w / 2, h: q.h / 2 }); } continue; }
          if (s.kind === 'marble' && s.bounce > 0 && s.vy > 0 && by + s.h <= q.y + 6) { s.y = q.y - s.h; s.vy = -s.vy * 0.72; s.bounce--; }
          else if (!thin(q) && q.kind !== 'lift') s.life = 0;
        }
        for (const e of toys) {
          if (e.dead || s.life <= 0 || e.bubble > 0 || !hit(s, e)) continue;
          s.life = 0;
          if (e.k.base === 'shell' && e.mode !== 'open') { sound('bossTink'); continue; }
          // a bubble lifts a small toy clean off its feet
          if (s.kind === 'bubble' && e.hp <= 2) { e.bubble = 1.1; tone(400, 900, 0.2, 'sine', 0.04); }
          else damage(e, s.kind === 'marble' ? 2 : 1);
        }
        for (const b of bells) if (s.life > 0 && !(b.lit > 0) && hit(s, b)) { s.life = 0; chime(b); }
        if (s.kind === 'bubble') for (const e of lifts) if (s.life > 0 && e.u === 0 && hit(s, { x: e.x - e.k.w / 2, y: e.y - e.k.h, w: e.k.w, h: e.k.h })) { s.life = 0; e.up = LIFT; tone(300, 800, 0.35, 'sine', 0.05); }
        if (s.life > 0 && awake() && boss.mode !== 'wake' && hit(s, boss)) hitBoss(s);
      }
      shots = shots.filter(s => s.life > 0);
      for (const f of foe) {
        if (f.arc) f.vy += 120 * dt;
        f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt;
        if (f.hop && f.vy > 0 && f.y > L.boss.floor - 9) { f.y = L.boss.floor - 9; f.vy = -f.hop; }
        if (f.y > FLOOR + 4) f.life = 0;
        if (p.down <= 0 && hit(p, f)) { f.life = 0; hurt(13, f.x - f.vx); }
      }
      foe = foe.filter(f => f.life > 0);
    }

    // --------------------------------------------------------- hazards ------
    // spike: stays put. drop: something that shakes, then falls (books,
    // droplets). roll: a marble rolling to and fro. jet: a flame that comes
    // and goes.
    function stepHazards(dt) {
      for (const h of hazards) {
        h.t += dt;
        if (h.type === 'drop') {
          const period = h.period || 3;
          const u = h.t % period;
          if (u < period - 1.2) { h.y = h.y0; h.falling = false; h.warn = u > period - 1.9; }
          else { h.falling = true; h.warn = false; h.y = h.y0 + 420 * (u - (period - 1.2)) ** 2; if (h.y > h.to) { h.y = h.y0; h.t = 0; Fx.dust(h.x, h.to, 3, '#c9d2e3', 0.8); } }
          if (h.falling && hit(p, { x: h.x - 6, y: h.y - 6, w: 12, h: 12 })) hurt(14, h.x);
        } else if (h.type === 'roll') {
          h.x = h.x0 + Math.sin(h.t * (h.speed || 1.4)) * h.range;
          if (hit(p, { x: h.x - 7, y: h.y - 14, w: 14, h: 14 })) hurt(14, h.x);
        } else if (h.type === 'jet') {
          const u = h.t % 3; h.on = u > 1.7; h.warn = u > 1.2 && u <= 1.7;
          if (h.on && hit(p, { x: h.x - 8, y: h.y - 46, w: 16, h: 46 })) hurt(16, h.x);
        } else if (hit(p, { x: h.x - 8, y: h.y - 10, w: 16, h: 10 })) hurt(14, h.x);
      }
    }

    function bubbles(x, y, n) { for (let i = 0; i < n; i++) fizz.push({ x: x + Math.random() * 8 - 4, y, v: 26 + Math.random() * 30, r: Math.random() < 0.3 ? 2 : 1, life: 1.6 }); if (fizz.length > 140) fizz.splice(0, fizz.length - 140); }

    const PARTS = { fold: 'page', spill: 'marble', sink: 'spray', unwind: 'spring', belly: 'bubble' };
    function comeApart(dt) {
      const k = boss;
      if (k.mode === 'dead' && k.m < FALL - 0.4 && k.m > 0.9) {
        const type = PARTS[L.boss.fall] || 'spring';
        for (let i = 0; i < 2; i++) if (Math.random() < dt * 24) {
          const up = type === 'spray' ? -230 : type === 'bubble' ? -40 : -150;
          parts.push({ type, x: k.x + k.w / 2 + (Math.random() - 0.5) * k.w * 0.6, y: k.y + k.h * 0.4, vx: (Math.random() - 0.5) * 170, vy: up * (0.5 + Math.random() * 0.7), a: Math.random() * 6, life: 2.2 });
        }
      }
      for (const u of parts) {
        u.life -= dt;
        const soft = u.type === 'page', rise = u.type === 'bubble';
        u.vy += (rise ? -60 : soft ? 180 : 560) * dt;
        if (soft) { u.vy = Math.min(u.vy, 40); u.vx += Math.sin(u.life * 7 + u.a) * 220 * dt; }
        u.x += u.vx * dt; u.y += u.vy * dt; u.a += u.vx * dt / 12;
        if (!rise && u.vy > 0 && floorAt(u.x, u.y + 3)) {
          for (let n = 0; n < 12 && floorAt(u.x, u.y + 2); n++) u.y--;
          if (u.type === 'marble' || u.type === 'spring') { u.vy *= -0.5; u.vx *= 0.85; } else { u.vy = 0; u.vx = 0; }
          if (u.type === 'spray') u.life = Math.min(u.life, 0.15);
        }
      }
      parts = parts.filter(u => u.life > 0);
      if (parts.length > 70) parts.splice(0, parts.length - 70);
    }
    function drawParts() {
      for (const u of parts) {
        const x = u.x - cam.x, y = u.y - cam.y;
        ctx.globalAlpha = Math.min(1, u.life * 2);
        if (u.type === 'marble') { g.disc(x, y, 4, '#14101e'); g.disc(x, y, 3, '#8fe0ff'); box(x - 1, y - 2, 2, 2, '#fff'); }
        else if (u.type === 'spray') { box(x, y, 2, 4, '#bfe8ff'); }
        else if (u.type === 'bubble') { ctx.strokeStyle = '#eafaff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 2 + Math.abs(u.a % 3), 0, 7); ctx.stroke(); }
        else {
          ctx.save(); ctx.translate(x, y); ctx.rotate(u.a);
          if (u.type === 'page') { box(-6, -4, 12, 8, '#14101e'); box(-5, -3, 10, 6, '#f1e3bc'); box(-3, -1, 6, 1, '#8a6a3a'); box(-3, 1, 5, 1, '#8a6a3a'); }
          else { for (let i = 0; i < 4; i++) box(-5 + (i % 2) * 3, -5 + i * 3, 8, 2, i % 2 ? '#c9d2e3' : '#c59a30'); }
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    }
    let had = { all: false, clean: false };
    function win() {
      state = 'clear'; msg = '';
      endAt = { hero: clamp(p.x - cam.x, 40, View.w - 200), boss: clamp(boss.x + boss.w / 2 - cam.x, 120, View.w - 60) };
      best = +store.get(`ts-${ID}-best`) || null;
      if (!best || time < best) store.set(`ts-${ID}-best`, time.toFixed(1));
      const all = secrets.every(q => q.got);
      earned = 1 + (deaths === 0 ? 1 : 0) + (all ? 1 : 0);
      store.set(`ts-${ID}-stars`, String(Math.max(earned, +store.get(`ts-${ID}-stars`) || 0)));
      had = { all, clean: deaths === 0 };
      if (L.unlocks && all) store.set('ts-tank', '1');
      if (L.secret) store.set('ts-pearl', '1');
      turnOver(); story = 'end'; storyT = 0; clearT = 0; keys.left = keys.right = keys.fire = keys.jump = false; sound('levelClear'); stage.classList.add('scene');
    }
    function skip() { if (story) { turnOver(); clearT = -0.3; } story = null; stage.classList.remove('scene'); }

    function update(dt) {
      if (story) { storyT += dt; if (storyT > storyLength()) skip(); return; }
      if (state !== 'play') return;
      if (pause > 0 && !api.noPause) { pause -= dt; return; }
      time += dt; if (msgT > 0) msgT -= dt; if (shake > 0) shake -= dt;
      stepMovers(dt);
      stepHero(dt); stepExtras(dt); stepAmbush(dt); stepToys(dt); stepHazards(dt); stepPieces(dt); stepBoss(dt); stepMarks(dt); callHelp(); stepShots(dt);
      for (const w of wrecks) {
        w.life -= dt;
        if (w.rest) continue;
        w.vy += 620 * dt; w.x += w.vx * dt; w.y += w.vy * dt; w.a += w.vx * dt / 9;
        const half = w.half;
        if (w.vy > 0 && floorAt(w.x, w.y + half)) {
          for (let n = 0; n < 14 && floorAt(w.x, w.y + half - 1); n++) w.y--;
          if (w.bounces-- > 0 && w.vy > 80) { w.vy *= -0.35; w.vx *= 0.5; sound('bossTink'); } else w.rest = true;
        }
      }
      wrecks = wrecks.filter(w => w.life > 0);
      comeApart(dt);
      Fx.update(dt);
      if (P.extra === 'swim' && Math.random() < dt * 3) bubbles(p.x + (p.facing > 0 ? 12 : 2), p.y + 4, 1);
      for (const u of fizz) { u.y -= u.v * dt; u.x += Math.sin(u.y / 9) * 8 * dt; u.life -= dt; }
      fizz = fizz.filter(u => u.life > 0);
      const way = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (way && Math.sign(p.vx) === way && Math.abs(p.vx) > 60) cam.look += clamp(way - cam.look, -dt * 2, dt * 2);
      // up a storey, or falling past the floor he left: then it moves
      cam.base = P.extra === 'swim' ? clamp(cam.base, p.y - 30, p.y + 30) : p.ground ? clamp(cam.base, p.y - 6, p.y + 6) : clamp(cam.base, p.y, p.y + 66);
      const wantX = lock ? clamp(lock.a.lo + AW / 2 - View.w / 2, 0, WORLD.w - View.w) : awake() || boss.mode === 'dead' ? clamp(L.boss.arena + 240 - View.w / 2, 0, WORLD.w - View.w) : lookX();
      cam.x += (wantX - cam.x) * Math.min(1, dt * 6);
      cam.y += (lookY() - cam.y) * Math.min(1, dt * 7);
    }

    // ========================================================== drawing ====
    const INK = { o: '#14101e', s: '#c9d2e3', S: '#7f8aa3', g: '#ffd36e', G: '#c5912c', r: '#d9563f', R: '#96321f', t: '#3fb6a8', T: '#23766f', w: '#ffffff', e: '#14101e', m: '#ff3fd0', p: '#e8a0b8', P: '#a85a7a', b: '#8a5a32', B: '#5f3c22', y: '#f2d94e', Y: '#b89b22', n: '#4a6fb5', N: '#2f4a80', v: '#8a6ab8', V: '#5a3f86', k: '#6cbf5a', K: '#3f8a3a', c: '#f1e3bc' };
    Object.assign(INK, typeof TOY_INK === 'object' ? TOY_INK : {});
    const cache = new Map();
    function sprite(name, rows, flash, drawn) {
      const key = name + (flash ? '!' : '');
      let c = cache.get(key);
      if (!c) {
        const w = Math.max(...rows.map(r => r.length)), art = document.createElement('canvas');
        art.width = w + 2; art.height = rows.length + 2;
        const g = art.getContext('2d');
        rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') { g.fillStyle = flash && ch !== 'o' ? '#fff' : INK[ch] || '#f0f'; g.fillRect(x + 1, y + 1, 1, 1); } }));
        c = document.createElement('canvas'); c.width = art.width; c.height = art.height;
        const h = c.getContext('2d');
        for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) h.drawImage(art, x, y);
        h.globalCompositeOperation = 'source-in'; h.fillStyle = 'rgba(255,128,84,0.95)'; h.fillRect(0, 0, c.width, c.height);
        h.globalCompositeOperation = 'source-over'; h.drawImage(art, 0, 0);
        c = drawn ? c : chunky(c);
        cache.set(key, c);
      }
      return c;
    }
    function chunky(src) {
      const w = src.width, h = src.height, a = new Uint32Array(src.getContext('2d').getImageData(0, 0, w, h).data.buffer);
      const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : a[y * w + x]);
      const big = new Uint32Array(w * 3 * h * 3);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const E = at(x, y), B = at(x, y - 1), D = at(x - 1, y), R = at(x + 1, y), Hh = at(x, y + 1), o = [E, E, E, E, E, E, E, E, E];
        if (B !== Hh && D !== R) { if (D === B) o[0] = D; if (B === R) o[2] = R; if (D === Hh) o[6] = D; if (Hh === R) o[8] = R; }
        for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) big[(y * 3 + j) * w * 3 + x * 3 + i] = o[j * 3 + i];
      }
      const out = document.createElement('canvas'); out.width = Math.round(w * TOY_SIZE); out.height = Math.round(h * TOY_SIZE);
      const img = out.getContext('2d').createImageData(out.width, out.height), px = new Uint32Array(img.data.buffer);
      for (let y = 0; y < out.height; y++) for (let x = 0; x < out.width; x++) px[y * out.width + x] = big[Math.min(h * 3 - 1, y * 2) * w * 3 + Math.min(w * 3 - 1, x * 2)];
      out.getContext('2d').putImageData(img, 0, 0);
      return out;
    }
    // what a level's own drawing is given to work with
    // detail that does not move is drawn once, kept, and copied: g.bake(key, w, h, pen => ...)
    const baked = new Map();
    function bake(key, w, h, paint) {
      let c = baked.get(key);
      if (c) return c;
      c = document.createElement('canvas'); c.width = w; c.height = h;
      const d = c.getContext('2d');
      paint({
        ctx: d, w, h,
        box(x, y, bw, bh, col) { d.fillStyle = col; d.fillRect(Math.round(x), Math.round(y), Math.round(bw), Math.round(bh)); },
        disc(x, y, r, col) { d.fillStyle = col; d.beginPath(); d.arc(x, y, r, 0, 7); d.fill(); },
        poly(pts, col) { d.fillStyle = col; d.beginPath(); pts.forEach(([px, py], i) => (i ? d.lineTo(px, py) : d.moveTo(px, py))); d.closePath(); d.fill(); },
      });
      baked.set(key, c);
      return c;
    }
    let warmAt = 0;
    function warm() {
      if (warmAt > WORLD.w) return;
      const to = warm.pad || (warm.pad = document.createElement('canvas')), was = ctx, at = { x: cam.x, y: cam.y };
      to.width = View.w; to.height = View.h; ctx = to.getContext('2d');
      cam.x = clamp(warmAt, 0, Math.max(0, WORLD.w - View.w)); warmAt += View.w / 2;
      try { L.backdrop(g); if (L.decor) L.decor(g); for (const q of SOLIDS) if (q.x - cam.x < View.w && q.x + q.w > cam.x) L.drawSolid(g, q, q.x - cam.x, q.y - cam.y); } catch (e) { /* painted later, when seen */ }
      ctx = was; cam.x = at.x; cam.y = at.y; lit.length = 0;
    }
    const g = {
      bake, image(c, x, y) { ctx.drawImage(c, Math.round(x), Math.round(y)); },
      get ctx() { return ctx; }, box, View, H, cam: () => cam, time: () => time, story: () => story, FLOOR, WORLD,
      lamp(x, y, r, c = '255,196,110', a = 0.5) { lit.push([x, y, r, c, a]); },
      glow(x, y, r, c) { const gr = ctx.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2); },
      disc(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); },
      poly(pts, c) { ctx.fillStyle = c; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); },
      sky(top, bottom) { const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bottom); ctx.fillStyle = gr; ctx.fillRect(0, 0, View.w, H); },
      // call fn(x, i) for every item of a repeating row that is on screen
      every(gap, depth, fn, margin = 80) {
        const off = cam.x * depth;
        for (let i = Math.floor((off - margin) / gap); i * gap - off < View.w + margin; i++) fn(Math.round(i * gap - off), Math.abs(i));
      },
    };

    // Which drawing of a toy now. Skins may give walk (2 to 4), windup (played over
    // the warning), strike and hit; without them it falls back to hi, hi2 and warn.
    function toyFrame(e, k, moving, two) {
      const walk = k.walk && k.walk.length ? k.walk : null, plain = two && k.hi2 ? [2, k.hi2, true] : k.hi ? [1, k.hi, true] : two && k.skin2 ? [2, k.skin2, false] : [1, k.skin, false];
      const pace = n => walk && ['k' + n % walk.length, walk[n % walk.length], true];
      if (e.hurt > 0 && k.hit) return ['h', k.hit, true];
      if (e.mode === 'tell') {
        if (k.windup && k.windup.length) { const i = clamp(Math.floor((1 - e.m / (e.tellFor || 0.5)) * k.windup.length), 0, k.windup.length - 1); return ['u' + i, k.windup[i], true]; }
        return k.warn ? ['w', k.warn, true] : plain;
      }
      if (e.struck > 0 && k.strike) return ['s', k.strike, true];
      if (e.mode === 'go') {
        // a charger lunges, then runs flat out; anything else holds its strike through the air
        if (k.strike && (k.base !== 'charger' || e.m > 0.75 - 0.12)) return ['s', k.strike, true];
        return pace(Math.floor(e.t * 16)) || plain;
      }
      if (e.mode !== 'idle') return plain;
      // on the spot (cannon, clam, toaster, frog) its walk is a slow standing loop: a sway, a blink
      return pace(Math.floor(e.t * (e.came || moving ? (k.base === 'flyer' ? 11 : 8) : 3.5))) || plain;
    }
    function drawToy(e) {
      if (e.dead) return;
      const x = e.x + e.w / 2 - cam.x, y = e.y + e.h - cam.y, shiver = e.mode === 'tell' ? (Math.floor(time * 30) % 2 ? 1 : -1) : 0;
      if (x < -40 || x > View.w + 40) return;
      const k = e.k, moving = e.mode === 'go' || (e.mode === 'idle' && k.base !== 'shell' && k.base !== 'hopper' && !k.still);
      const open = e.mode === 'open' || (e.mode === 'go' && k.skin2 && k.base === 'hopper');
      const two = k.base === 'shell' || k.base === 'hopper' ? open : moving && Math.floor(e.t * (e.mode === 'go' ? 14 : 5)) % 2;
      const warn = e.mode === 'tell' && k.warn;
      const [tag, rows, own] = toyFrame(e, k, moving || e.came, two);
      const c = sprite(`${N}:${e.type}:${tag}`, rows, e.hurt > (k.hit ? 0.13 : 0.08), own);
      ctx.save(); ctx.translate(Math.round(x + shiver + (e.hurt > 0.06 ? e.push * 2 : 0)), Math.round(y)); if (e.dir < 0 !== !!k.facesLeft) ctx.scale(-1, 1);
      let lift = !(k.walk && moving) && Math.sin(e.t * (moving ? 14 : 3)) > 0.5 ? -1 : 0;
      if (e.struck > 0) ctx.translate(-e.struck * 16, 0);                                            // the kick of it
      if (e.mode === 'tell' && (k.warn || k.windup)) lift = k.base === 'flyer' ? -4 + Math.sin(e.t * 24) * 2 : 0;    // the drawing says it
      else if (e.mode === 'tell') {
        const beat = Math.sin(e.t * 24);
        lift = 0;
        if (k.base === 'charger') { ctx.rotate(-0.22); ctx.scale(1.08, 0.94); }                    // leans back to spring
        else if (k.base === 'hopper') ctx.scale(1.2 + beat * 0.04, 0.72);                          // crouches flat
        else if (k.base === 'flyer') { ctx.translate(0, -4 + beat * 2); ctx.scale(0.88, 1.16); }    // rears up
        else if (k.base === 'walker') { ctx.translate(-3, 0); ctx.scale(1.14, 0.84); }              // sinks to take aim
        else ctx.scale(1.1 + beat * 0.08, 1.1 + beat * 0.08);                                       // swells before it opens
      }
      ctx.drawImage(c, -Math.round(c.width / 2), -c.height + 1 + lift); ctx.restore();
      if (e.mode === 'tell' && k.base !== 'flyer') g.lamp(x, y - e.h / 2, 26, k.base === 'shell' ? '255,120,220' : '255,210,90', 0.35 + Math.sin(e.t * 24) * 0.2);
      if (e.bubble > 0) { ctx.strokeStyle = '#eafaff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y - e.h / 2, Math.max(e.w, e.h) * 0.75, 0, 7); ctx.stroke(); }
      if (k.hp > 2 && e.bubble <= 0) {                     // how many more hits a tough one will take
        const n = k.hp, x0 = Math.round(x - n * 2.5), py = Math.round(y - c.height - (e.mode === 'tell' ? 0 : 3));
        box(x0 - 1, py - 1, n * 5 + 1, 5, 'rgba(20,16,30,0.8)');
        for (let i = 0; i < n; i++) box(x0 + i * 5, py, 4, 3, i < e.hp ? '#ffd36e' : '#4f5870');
      }
      if (e.mode === 'tell') { const ty = y - c.height - 14; box(x - 3, ty - 1, 6, 13, '#1a1020'); box(x - 2, ty, 4, 7, '#ffdf4a'); box(x - 2, ty + 8, 4, 3, '#ffdf4a'); }
    }
    const lit = [], glows = {};
    function glowSprite(c) {                                 // baked once for each colour
      if (glows[c]) return glows[c];
      const s = document.createElement('canvas'); s.width = s.height = 128;
      const d = s.getContext('2d'), gr = d.createRadialGradient(64, 64, 2, 64, 64, 64);
      gr.addColorStop(0, `rgba(${c},1)`); gr.addColorStop(0.35, `rgba(${c},0.45)`); gr.addColorStop(1, `rgba(${c},0)`);
      d.fillStyle = gr; d.fillRect(0, 0, 128, 128);
      return (glows[c] = s);
    }
    function shine() {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [x, y, r, c, a] of lit) {
        if (x < -r || x > View.w + r || y < -r || y > H + r) continue;
        ctx.globalAlpha = a; ctx.drawImage(glowSprite(c), x - r, y - r, r * 2, r * 2);
      }
      ctx.restore(); lit.length = 0;
    }
    const BW = 260, BH = 220, body = document.createElement('canvas'), inked = document.createElement('canvas');
    body.width = inked.width = BW; body.height = inked.height = BH;
    let lightly = null, painted = '', age = 0, slowness = 16;       // slowness: milliseconds a frame has lately taken
    function paintBoss(extra, shadowed = 0) {
      const was = ctx, b = body.getContext('2d'), o = inked.getContext('2d');
      // On a phone that is falling behind, the boss is drawn afresh every third frame and
      // copied in between: it is much the dearest thing on the screen. A hit, or a change
      // of what it is doing, is shown at once.
      const key = `${extra.mode} ${extra.style} ${extra.flash}`;
      if (slowness > 21 && state === 'play' && !story && extra.mode !== 'dead' && key === painted && ++age < 3) { stampBoss(shadowed); return; }
      painted = key; age = 0;
      b.clearRect(0, 0, BW, BH); b.save(); b.translate(BW / 2, BH / 2); ctx = b;
      L.boss.draw(g, Object.assign({ flash: false, mode: 'sleep', style: L.boss.base, lit: false, t: time, low: false, turn: time * 2, wear: 0, air: false }, extra));
      b.restore(); ctx = was;
      b.save(); b.globalCompositeOperation = 'source-atop';
      if (!lightly) {
        lightly = b.createLinearGradient(BW / 2 - 40, BH / 2 - 44, BW / 2 + 30, BH / 2 + 44);
        lightly.addColorStop(0, 'rgba(255,244,214,0.24)'); lightly.addColorStop(0.45, 'rgba(255,244,214,0)'); lightly.addColorStop(0.62, 'rgba(14,6,30,0)'); lightly.addColorStop(1, 'rgba(14,6,30,0.34)');
      }
      b.fillStyle = lightly; b.fillRect(0, 0, BW, BH); b.restore();
      o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, BW, BH); o.drawImage(body, 0, 0);
      o.globalCompositeOperation = 'source-in'; o.fillStyle = '#0b0814'; o.fillRect(0, 0, BW, BH);
      stampBoss(shadowed);
    }
    function stampBoss(shadowed) {
      for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ctx.drawImage(inked, -BW / 2 + x, -BH / 2 + y);
      ctx.drawImage(body, -BW / 2, -BH / 2);
      if (shadowed > 0) { const a = ctx.globalAlpha; ctx.globalAlpha = a * shadowed; ctx.drawImage(inked, -BW / 2, -BH / 2); ctx.globalAlpha = a; }
    }
    function drawBoss() {
      const k = boss, B = L.boss;
      const x = k.x + k.w / 2 - cam.x, y = k.y + k.h / 2 - cam.y;
      const shiver = k.mode === 'aim' || k.mode === 'rage' ? (Math.floor(time * 34) % 2 ? 2 : -1) : 0;
      const gone = k.mode === 'gone' || (k.mode === 'dead' && k.m <= 0.8);
      const falling = k.mode === 'dead' ? clamp((FALL - 0.5 - k.m) / 1.7, 0, 1) : gone ? 1 : 0;
      if (k.mode === 'sleep') return;                       // it arrives when he does
      ctx.save();
      let dx = 0, dy = 0, sy = 1, spin = 0;
      if (k.mode === 'wake') {                              // its entrance
        const u = clamp(1 - k.m / ((k.wakeFor || WAKE) * 0.75), 0, 1), rest = (1 - u) ** 2, how = B.enter;
        if (how === 'unfold') sy = 0.15 + 0.85 * u;
        else if (how === 'roll') { dx = rest * 260; spin = -rest * 14; }
        else if (how === 'rise') dy = rest * 110;
        else if (how === 'glide') { dx = -(1 - u) * 520; sy = 1 - 0.2 * Math.sin(u * 3.14); }
        else dy = -rest * 260;                              // drop, or lowered on its thread
        if (how === 'thread') box(x + dx - 1, 0, 2, y + dy - k.h / 2, '#dfe3ea');
      }
      let sx = 1, fall = falling * 14, tip = falling * 0.5;
      const tuck = charging(k) && k.h > 44 && !upright(k);      // tucked in small and leaning, so it can be jumped
      if (tuck) { const to = 46 / k.h; sy = Math.min(sy, to); sx = to; tip = -0.28; }
      if (falling) {
        if (B.fall === 'fold') { sy *= 1 - 0.3 * falling; sx = 1 + 0.08 * falling; tip = falling * 0.3; fall = falling * 3; }
        else if (B.fall === 'sink') { sy *= 1 - 0.2 * falling; fall = falling * 4; tip = falling * 0.3; }
        else if (B.fall === 'unwind') { tip = (1 - (1 - falling) ** 2) * 6.8; }
        else if (B.fall === 'belly') { sy *= Math.cos(falling * Math.PI); tip = 0; fall = -falling * 10; }
      }
      ctx.translate(Math.round(x + dx + shiver), Math.round(y + dy + fall + (1 - sy) * k.h / 2));
      if (k.dir > 0) ctx.scale(-1, 1);                      // bosses are drawn facing left
      if (k.jolt > 0) { ctx.translate(k.jolt * 45, 0); sx *= 1 - k.jolt * 0.6; sy *= 1 + k.jolt * 0.4; }      // each hit knocks it back
      if (k.mode === 'rage') { const u = Math.sin(time * 40) * 0.05; sx *= 1.06 + u; sy *= 1.06 - u; }
      ctx.scale(sx, sy);
      ctx.rotate(spin + tip);
      paintBoss({ m: k.m, flash: k.hurt > 0 || (k.mode === 'dead' && k.m > FALL - 0.3), mode: k.mode === 'rage' ? 'aim' : k.mode, style: k.style, turn: k.turn || 0, wear: 1 - k.hp / k.max, air: k.y + k.h < B.floor - 6, lit: !gone && k.mode !== 'dead' && k.mode !== 'stuck' && (k.mode !== 'wake' || k.m < 0.3), low: k.hp <= k.max / 2 });
      ctx.restore();
      if (k.mode === 'aim' && k.grace > 0) {                // about to be dangerous to touch
        const ty = Math.max(34, y - k.h / 2 - 20), tx = clamp(x, 12, View.w - 12);
        box(tx - 5, ty - 12, 10, 19, '#14101e'); box(tx - 3, ty - 10, 6, 10, Math.floor(time * 12) % 2 ? '#ff3348' : '#ffdf4a'); box(tx - 3, ty + 2, 6, 4, Math.floor(time * 12) % 2 ? '#ff3348' : '#ffdf4a');
        ctx.strokeStyle = `rgba(255,51,72,${Math.min(1, k.grace * 3)})`; ctx.lineWidth = 2; ctx.strokeRect(Math.round(x - k.w / 2), Math.round(y - k.h / 2), k.w, k.h);
      }
      if (open()) {                                        // the moment to hit it, said where he is looking
        const ty = Math.max(30, y - k.h / 2 - 24), tx = clamp(x, 24, View.w - 24);
        box(tx - 17, ty - 10, 34, 13, '#14101e'); words('NOW!', tx, ty, 7, '#ffe27a', 'center');
        for (let i = 0; i < 4; i++) { const a = time * 5 + i * 1.57; const sx = x + Math.cos(a) * k.w * 0.45, yy = y - k.h / 2 - 8 + Math.sin(a) * 5; box(sx - 2, yy - 2, 5, 5, '#14101e'); box(sx - 1, yy - 1, 3, 3, '#ffe27a'); }
      }
      if (k.mode === 'aim' && B.trick === 'suck') for (let i = 0; i < 10; i++) { const u = (time * 1.4 + i / 10) % 1; box(x + k.dir * (k.w / 2 + 10 + (1 - u) * 130), y + Math.sin(i * 2.4) * 22 * (1 - u), 6, 1, 'rgba(230,248,255,0.8)'); }
      if (k.mode === 'aim' && k.style === 'lunge') { ctx.globalAlpha = 0.35; for (let ix = 0; ix < View.w; ix += 14) box(ix, k.ty + k.h / 2 - cam.y, 7, 2, '#ff3348'); ctx.globalAlpha = 1; }
      if (k.mode === 'aim' && k.style === 'swoop') {        // the line of its dive
        const to = clamp(p.x + p.w / 2, B.arena + 30, B.arena + 450), gy = B.floor - k.h / 2;
        ctx.globalAlpha = 0.45; for (let wx = B.arena + 10; wx < B.arena + 470; wx += 13) { const d = Math.min(1, Math.abs(wx - to) / 150); box(wx - cam.x, gy - (B.floor - k.h - 4 - Math.max(22, B.floor - 150 - k.h)) * (1 - Math.cos(d * Math.PI)) / 2 - cam.y, 6, 2, '#ff3348'); } ctx.globalAlpha = 1;
      }
      if (k.mode === 'aim' && (k.style === 'slam' || k.style === 'hops')) { ctx.globalAlpha = 0.5; box(k.tx - cam.x, B.floor - 3 - cam.y, k.w, 3, '#ff3348'); ctx.globalAlpha = 1; }
    }
    // ------------------------------------------- bells, sleepers, the friend ---
    const bellArt = () => bake('eng-bell', 26, 30, o => {
      o.box(11, 0, 4, 5, '#14101e'); o.box(12, 0, 2, 5, '#c9d2e3');
      o.poly([[8, 6], [18, 6], [21, 18], [25, 23], [1, 23], [5, 18]], '#14101e'); o.poly([[9, 7], [17, 7], [20, 18], [23, 22], [3, 22], [6, 18]], '#c5912c');
      o.poly([[9, 7], [12, 7], [10, 18], [7, 21], [4, 21], [7, 17]], '#ffe08a'); o.poly([[15, 7], [17, 7], [20, 18], [22, 21], [18, 21]], '#8a641e');
      o.box(3, 20, 20, 1, '#fff1b8'); o.box(4, 22, 18, 1, '#7a5820'); o.disc(13, 25, 3, '#14101e'); o.disc(13, 25, 2, '#ffd36e');
    });
    function drawExtras() {
      for (const b of bells) {
        const x = b.x + 6 - cam.x, y = b.y - 8 - cam.y, won = b.lit > 1e8;
        if (x < -30 || x > View.w + 30) continue;
        ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(Math.sin(time * 22) * 0.35 * b.swing + Math.sin(time * 1.7 + b.x) * 0.03);
        if (won) ctx.globalAlpha = 0.6;
        ctx.drawImage(bellArt(), -13, 0); ctx.restore();
        if (b.lit > 0) g.lamp(x, y + 14, won ? 26 : 38, '255,214,120', won ? 0.3 : 0.8);
        else { const u = (time * 0.9 + b.x * 0.01) % 1; ctx.strokeStyle = `rgba(255,226,122,${0.7 * (1 - u)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y + 14), 9 + u * 9, 0, 7); ctx.stroke(); }     // asks to be rung
      }
      for (const e of lifts) {
        const x = e.x - cam.x, y = e.y - cam.y - e.rise * e.u;
        if (x < -40 || x > View.w + 40) continue;
        paintToy(e.type, x, y + (e.u ? Math.sin(time * 3) * 1 : 0), -1, e.u ? Math.sin(time * 2.2) * 0.12 : 0);
        if (e.u > 0) {
          const left = e.up > 0 && e.up < 1.5 && Math.floor(time * 10) % 2, r = 24, cy = y - e.k.h - 8 + r;
          ctx.fillStyle = 'rgba(200,240,255,0.18)'; ctx.beginPath(); ctx.ellipse(x, cy, r, r, 0, 0, 7); ctx.fill();
          ctx.strokeStyle = left ? '#ff9ab4' : '#eafaff'; ctx.lineWidth = 2; ctx.stroke(); box(x - 13, cy - 14, 5, 2, '#ffffff'); box(x - 16, cy - 11, 2, 5, '#ffffff'); box(x - 20, y - e.k.h - 8, 40, 2, 'rgba(255,255,255,0.85)');
        } else { const u = (time * 0.6) % 1; for (let i = 0; i < 3; i++) { const v = (u + i / 3) % 1; words('Z', x + 8 + v * 10, y - e.k.h - 4 - v * 16, 4 + v * 3, `rgba(234,250,255,${1 - v})`, 'left'); } }
      }
      if (friend && Friend()) {
        const f = Friend();
        if (!friend.anim) friend.anim = new Pose.Anim(f.sheet, f.clips, 'slump');
        if (friend.freed && friend.anim.name === 'slump') friend.anim.set('wind', true);
        if (friend.t !== friend.was) { friend.anim.advance(clamp(friend.t - (friend.was || 0), 0, 0.05)); friend.was = friend.t; }
        const x = friend.x - cam.x, y = friend.y - cam.y;
        if (x > -40 && x < View.w + 40) { shadow(friend.x + 8, friend.y + 22, 20); f.sheet.blit(ctx, friend.anim.pose(), friend.freed && p.x < friend.x ? -1 : 1, Math.round(x), Math.round(y)); if (!friend.freed) g.lamp(x + 8, y + 10, 44, '255,236,180', 0.32 + Math.sin(time * 2) * 0.08); }
      }
    }
    // where the boss will strike the floor, and what comes down (or up) on it
    function drawMarks() {
      for (const q of marks) {
        const x = Math.round(q.x - cam.x), y = q.y - cam.y, look = L.boss.mark || 'needle';
        if (q.m > 0) {
          const u = 1 - q.m / MARK, on = Math.floor(time * 16) % 2;
          ctx.strokeStyle = on ? '#ff3348' : '#ffd0a0'; ctx.lineWidth = 2;
          ctx.beginPath(); if (look === 'mine') ctx.arc(x, y, 34 - u * 12, 0, 7); else ctx.ellipse(x, y - 2, WIDE + 12 * (1 - u), 5 + 3 * (1 - u), 0, 0, 7); ctx.stroke();
          if (look !== 'mine') { ctx.globalAlpha = 0.16 + u * 0.22; box(x - WIDE, 0, WIDE * 2, y, '#ff3348'); ctx.globalAlpha = 1; } else { g.disc(x, y, 5, '#14101e'); g.disc(x, y, 4, on ? '#ff3348' : '#c5912c'); for (let i = 0; i < 6; i++) { const a = i * 1.047; box(x + Math.cos(a) * 7 - 1, y + Math.sin(a) * 7 - 1, 3, 3, '#14101e'); } }
          continue;
        }
        const v = 1 - q.done / 0.32, top = y - 150 * Math.max(0, 0.35 - v) / 0.35;
        if (look === 'spout') { const h = 86 * Math.sin(Math.min(1, v * 1.4 + 0.2) * Math.PI * 0.8); box(x - 14, y - h, 28, h, 'rgba(96,180,215,0.85)'); box(x - 9, y - h, 9, h, 'rgba(223,246,255,0.9)'); for (let i = 0; i < 7; i++) g.disc(x - 16 + i * 5.4, y - h + Math.sin(i * 2 + time * 20) * 3, 5, '#eafaff'); }
        else if (look === 'mine') { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 12 + v * 22, 0, 7); ctx.stroke(); for (let i = 0; i < 9; i++) { const a = i * 0.7; g.disc(x + Math.cos(a) * (14 + v * 18), y + Math.sin(a) * (14 + v * 18), 3, '#dff6ff'); } }
        else if (look === 'marble') { g.disc(x, top - 17, 17, '#14101e'); g.disc(x, top - 17, 15, '#3f8ac9'); g.disc(x + 4, top - 12, 8, '#8fe0ff'); g.disc(x - 5, top - 23, 4, '#ffffff'); }
        else if (look === 'quill') { g.poly([[x, top], [x - 13, top - 34], [x - 9, top - 74], [x + 3, top - 92], [x + 13, top - 60], [x + 9, top - 30]], '#14101e'); g.poly([[x, top - 8], [x - 10, top - 34], [x - 7, top - 72], [x + 3, top - 88], [x + 10, top - 60], [x + 7, top - 30]], '#f1e3bc'); g.poly([[x, top - 8], [x + 3, top - 88], [x + 10, top - 60], [x + 7, top - 30]], '#c9b98e'); box(x - 1, top - 80, 2, 78, '#8a6a3a'); }
        else if (look === 'spoon') { box(x - 5, top - 92, 10, 60, '#14101e'); box(x - 3, top - 92, 6, 60, '#c48a50'); box(x - 3, top - 92, 2, 60, '#e8b478'); g.disc(x, top - 18, 17, '#14101e'); g.disc(x, top - 18, 15, '#c48a50'); g.disc(x - 2, top - 20, 10, '#8a5a32'); }
        else { box(x - 1, 0, 2, Math.max(0, top - 84), '#dfe3ea'); g.poly([[x, top], [x - 6, top - 60], [x - 4, top - 90], [x + 4, top - 90], [x + 6, top - 60]], '#14101e'); g.poly([[x, top - 4], [x - 4, top - 60], [x - 2, top - 88], [x + 2, top - 88], [x + 4, top - 60]], '#c9d2e3'); box(x - 1, top - 84, 2, 12, '#14101e'); }
      }
    }
    // a soft patch under whoever is standing
    function shadow(x, y, w) { ctx.fillStyle = 'rgba(10,6,16,0.34)'; ctx.beginPath(); ctx.ellipse(x - cam.x, y - cam.y, w * 0.62, 2.5, 0, 0, 7); ctx.fill(); }

    function pits() {
      for (const [a, b, top] of L.pits || (L.gaps || []).map(([a, b]) => [a, b, FLOOR])) {
        const x = a - cam.x, w = b - a, y = top - cam.y;
        if (x > View.w || x + w < 0) continue;
        if (L.water) {
          box(x, y + 8, w, H, '#0f4a72'); box(x, y + 40, w, H, '#072a48');
          for (let i = 0; i < w; i += 12) box(x + i, y + 7 + Math.sin(time * 3 + i / 9) * 2, 8, 2, '#eafaff');
        } else { const gr = ctx.createLinearGradient(0, y, 0, y + 70); gr.addColorStop(0, 'rgba(6,3,10,0.8)'); gr.addColorStop(1, 'rgba(2,1,4,0.97)'); ctx.fillStyle = gr; ctx.fillRect(x, y, w, H); }
        for (const ex of [x - 3, x + w]) { box(ex, y, 3, 10, '#ff8a3a'); box(ex, y, 3, 3, '#ffe08a'); }
      }
    }
    function motes() {                                   // dust in the light of each room
      if (!L.motes) return;
      for (let i = 0; i < 26; i++) box((i * 97 + time * (4 + i % 5) - cam.x * 0.2) % (View.w + 20) - 10, (i * 53 + Math.sin(time * 0.7 + i) * 12 + 300) % 230 + 10, 1 + i % 2, 1 + i % 2, L.motes);
    }
    // what he can stand on is lit along its top and throws a shadow; the room sits back
    function haze() { if (L.haze) box(0, 0, View.w, H, L.haze); }
    function ledgeShadow(q) { const x = q.x - cam.x, y = q.y + q.h - cam.y; box(x + 5, y, q.w - 2, 4, 'rgba(8,4,14,0.34)'); box(x + 9, y + 4, q.w - 8, 4, 'rgba(8,4,14,0.16)'); }
    function rim(q) { if (q.kind === 'slick') return; const x = q.x - cam.x, y = q.y - cam.y; box(x, y, q.w, 1, 'rgba(255,246,220,0.75)'); }
    function sling(q) {                                   // what a moving ledge hangs from
      const x = q.x - cam.x, y = q.y - cam.y;
      if (x > View.w + 20 || x + q.w < -20) return;
      for (const u of [4, q.w - 6]) box(x + u, 0, 1, Math.max(0, y), 'rgba(233,221,192,0.45)');
    }
    let edge = null;
    function vignette() {
      if (!edge || edge.width !== View.w) {
        edge = document.createElement('canvas'); edge.width = View.w; edge.height = H;
        const c = edge.getContext('2d'), gr = c.createRadialGradient(View.w / 2, H * 0.5, H * 0.45, View.w / 2, H * 0.5, View.w * 0.66);
        gr.addColorStop(0, 'rgba(6,3,12,0)'); gr.addColorStop(1, 'rgba(6,3,12,0.45)'); c.fillStyle = gr; c.fillRect(0, 0, View.w, H);
      }
      ctx.drawImage(edge, 0, 0);
    }
    const flames = [];
    function flame(n) {                                      // four drawings: blue at the root, orange at the tip
      if (flames[n]) return flames[n];
      const c = document.createElement('canvas'); c.width = 24; c.height = 50;
      const d = c.getContext('2d'), sway = [0, 3, -1, -3][n], tall = [0, 4, 1, 5][n];
      const lick = (w, top, col, lean) => { d.fillStyle = col; d.beginPath(); d.moveTo(12 - w, 50); d.quadraticCurveTo(12 - w - 2, 32, 12 + lean, top); d.quadraticCurveTo(12 + w + 2, 32, 12 + w, 50); d.fill(); };
      lick(10, 2 + tall, '#d9481f', sway); lick(7, 12 + tall, '#ff8a2a', -sway * 0.6); lick(5, 24, '#ffd36e', sway * 0.4); lick(3, 36, '#fff4c8', 0);
      d.fillStyle = '#4a8cff'; d.fillRect(5, 45, 14, 5); d.fillStyle = '#bcd8ff'; d.fillRect(8, 47, 8, 3);
      return (flames[n] = c);
    }
    function props() {
      for (const [x0, w, top] of L.columns || []) {
        const x = x0 - cam.x;
        if (x < -40 || x > View.w + 10) continue;
        box(x, top - cam.y, w, FLOOR - top, 'rgba(210,240,255,0.10)');
        ctx.strokeStyle = 'rgba(225,248,255,0.75)'; ctx.lineWidth = 1;
        for (let i = 0; i < 18; i++) { const u = (time * 0.55 + i / 18) % 1; ctx.beginPath(); ctx.arc(x + 4 + (i * 13) % (w - 8) + Math.sin(u * 20 + i) * 3, FLOOR - 6 - u * (FLOOR - top) - cam.y, 1 + (i % 3), 0, 7); ctx.stroke(); }
      }
      for (const [ax, ay] of L.pockets || []) {
        const x = ax - cam.x, y = ay - cam.y + Math.sin(time * 1.5 + ax) * 2;
        if (x < -60 || x > View.w + 10) continue;
        ctx.fillStyle = 'rgba(215,245,255,0.30)'; ctx.beginPath(); ctx.ellipse(x + 22, y + 15, 24, 17, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = '#eafaff'; ctx.lineWidth = 1.5; ctx.stroke();
        words('AIR', Math.round(x + 22), Math.round(y + 18), 7, '#eafaff', 'center', '#1d5a72');
      }
      for (const [sx, sy] of L.springs || []) {
        const x = sx - cam.x, y = sy - cam.y;
        if (x < -30 || x > View.w + 10) continue;
        box(x, y - 10, 24, 4, '#ffd36e'); for (let i = 0; i < 3; i++) box(x + 4 + (i % 2) * 4, y - 6 + i * 2, 12, 1, '#c9d2e3'); box(x + 2, y - 1, 20, 2, '#7f8aa3');
      }
      for (const h of hazards) {
        const x = h.x - cam.x, y = h.y - cam.y;
        if (x < -30 || x > View.w + 30) continue;
        if (h.type === 'spike') {
          for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; ctx.strokeStyle = '#14101e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 3); ctx.lineTo(x + Math.cos(a) * 11, y - 3 + Math.sin(a) * 11); ctx.stroke(); }
          box(x - 6, y - 7, 12, 8, '#4a2550'); box(x - 3, y - 5, 2, 2, '#ff8a6e');
        } else if (h.type === 'drop') {
          const sh = h.warn ? (Math.floor(time * 30) % 2 ? 2 : -2) : 0;
          L.drawDrop(g, x + sh, y, h);
          if (h.warn || h.falling) { ctx.globalAlpha = 0.4; box(x - 7, h.to - cam.y - 2, 14, 2, '#ff3348'); ctx.globalAlpha = 1; }
        } else if (h.type === 'roll') {
          g.disc(x, y - 7, 8, '#14101e'); g.disc(x, y - 7, 7, '#3f8ac9'); g.disc(x + Math.cos(h.x / 7) * 3, y - 7 + Math.sin(h.x / 7) * 3, 2, '#eafaff');
        } else {
          box(x - 9, y - 4, 18, 4, '#3a3f4c');
          if (h.warn) box(x - 3, y - 9, 6, 5, '#6fb4ff');
          if (h.on) { ctx.drawImage(flame(Math.floor(time * 12 + h.x) % 4), Math.round(x - 12), Math.round(y - 54)); g.lamp(x, y - 22, 62, '255,140,60', 0.55); }
          else if (h.warn) { ctx.drawImage(flame(Math.floor(time * 12) % 4), x - 5, y - 17, 10, 13); g.lamp(x, y - 8, 22, '90,160,255', 0.6); }
        }
      }
      L.flags.forEach(([fx, fy], i) => { const x = fx - cam.x; if (x < -20 || x > View.w) return; box(x, fy - 34 - cam.y, 2, 34, '#e9ddc0'); box(x + 2, fy - 34 - cam.y + Math.sin(time * 3 + i), 12, 8, flag >= i ? '#ffd36e' : '#6f7a96'); });
      for (const k of keysOn) {
        if (k.got) continue;
        const x = k.x - cam.x, y = k.y - cam.y + Math.sin(time * 2.6 + k.x) * 2;
        box(x + 1, y, 10, 7, '#1a1020'); box(x + 2, y + 1, 8, 5, '#ffd36e'); box(x + 4, y + 2, 4, 3, '#1a1020'); box(x + 4, y + 6, 4, 10, '#1a1020'); box(x + 5, y + 6, 2, 9, '#ffd36e'); box(x + 7, y + 11, 3, 2, '#ffd36e');
      }
      for (const q of secrets) {
        if (q.got || covered(q)) continue;
        const x = q.x + 6 - cam.x, y = q.y + 6 - cam.y + Math.sin(time * 2 + q.x) * 2;
        g.disc(x, y, 6, '#1a1020'); g.disc(x, y, 5, L.secretColour || '#f4ecf8'); box(x - 3, y - 3, 2, 2, '#fff');
      }
    }
    function heroPose(swimming) {
      const up = p.anim.name === 'rise' || p.anim.name === 'fall';
      if (p.down > 0) return p.anim.pose();
      if (p.dash > 0 && Soldier.poses.dash1) return 'dash1';
      if (swimming) return 'swim' + (1 + Math.floor(time * 5) % 2);
      return up && !p.ground && typeof RunV2 !== 'undefined' && RunV2.airPose ? RunV2.airPose(p.vy, P.jump) : p.anim.pose();
    }
    function drawHero() {
      if (p.invuln > 0 && p.down <= 0 && Math.floor(time * 14) % 2) return;
      const x = p.x - 2 - cam.x, y = p.y + p.h - Soldier.box.h - cam.y;
      const swimming = P.extra === 'swim' && !p.ground && p.fired <= 0 && Soldier.poses.swim1;
      const pose = heroPose(swimming);
      if (p.dash > 0) { for (let i = 3; i > 0; i--) { ctx.globalAlpha = 0.34 - i * 0.08; Soldier.sheet.blit(ctx, pose, p.facing, x - p.facing * 13 * i, y); } ctx.globalAlpha = 1; }
      const q = p.squash / 0.14 * 0.18;
      const lean = p.down > 0 ? 0 : p.dash > 0 ? 0.3 * p.facing : P.extra === 'swim' && !p.ground ? 0.22 * p.facing : 0;
      ctx.save(); ctx.translate(x + Soldier.box.w / 2, y + Soldier.box.h); ctx.rotate(lean); ctx.scale(1 + q, 1 - q);
      Soldier.sheet.blit(ctx, pose, p.facing, -Soldier.box.w / 2, -Soldier.box.h);
      if (L.drawOnHero && p.down <= 0) L.drawOnHero(g, p.facing * (swimming ? 4 : 1), 6 - Soldier.box.h + (swimming ? 1 : 0), p.facing);
      ctx.restore();
      if (carry) { const lx = x + Soldier.box.w / 2 + p.facing * 13; box(lx - 5, y + 16, 10, 13, '#14101e'); box(lx - 3, y + 18, 6, 9, '#ffd36e'); }
    }
    // the attic: only what a small light reaches. The shade is kept at half size and
    // each light is one drawing made once: gradients made afresh every frame, over
    // the whole picture, made a slow phone stutter in the boss fight.
    let shade = null, pool = null;
    const hole = () => {
      if (pool) return pool;
      pool = document.createElement('canvas'); pool.width = pool.height = 128;
      const d = pool.getContext('2d'), gr = d.createRadialGradient(64, 64, 16, 64, 64, 64);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = gr; d.fillRect(0, 0, 128, 128);
      return pool;
    };
    function darkness() {
      if (!L.dark) return;
      const W = Math.ceil(View.w / 2);
      if (!shade || shade.width !== W) { shade = document.createElement('canvas'); shade.width = W; shade.height = H / 2; }
      const s = shade.getContext('2d');
      s.setTransform(0.5, 0, 0, 0.5, 0, 0);
      s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, View.w, H); s.fillStyle = `rgba(10,12,34,${Math.min(0.94, L.dark + (boss.stage === 2 && awake() ? 0.07 : 0))})`; s.fillRect(0, 0, View.w, H);
      s.globalCompositeOperation = 'destination-out';
      const light = (x, y, r) => { if (x > -r && x < View.w + r) s.drawImage(hole(), x - r, y - r, r * 2, r * 2); };
      light(p.x + p.w / 2 - cam.x, p.y + 14 - cam.y, carry ? 210 : 120);
      for (const [x, y] of L.lamps || []) light(x - cam.x, y - cam.y, 90);
      for (const q of shots) light(q.x - cam.x, q.y - cam.y, 30);
      for (const f of foe) light(f.x - cam.x, f.y - cam.y, 26);
      for (const e of toys) if (!e.dead && e.mode === 'tell') light(e.x + e.w / 2 - cam.x, e.y - cam.y, 50);
      if (awake() || boss.mode === 'dead') light(boss.x + boss.w / 2 - cam.x, boss.y + boss.h / 2 - cam.y, 130);
      ctx.drawImage(shade, 0, 0, W * 2, H);
      for (const e of toys) {                              // wind-up eyes, watching
        if (e.dead || Math.floor(time * 1.3 + e.hx) % 7 === 0) continue;
        const x = e.x + e.w / 2 - cam.x + (e.dir < 0 ? -3 : 3), y = e.y + e.h * 0.3 - cam.y;
        box(x - 3, y, 2, 2, '#ff5a6a'); box(x + 2, y, 2, 2, '#ff5a6a');
      }
    }

    function hud() {
      const bar = (x, label, v, col) => {
        if (label !== 'WIND') words(label, x, 15, 7, '#f4ecd8');
        else { ctx.strokeStyle = '#ffd36e'; ctx.lineWidth = 2; for (const [dx, dy] of [[3, 9], [3, 15]]) { ctx.beginPath(); ctx.arc(x + dx, dy - 0.5, 2.6, 0, 7); ctx.stroke(); } box(x + 5, 11, 12, 2, '#ffd36e'); box(x + 13, 13, 2, 3, '#ffd36e'); box(x + 16, 13, 2, 2, '#ffd36e'); }
        box(x + 24, 8, 70, 7, '#14101e'); box(x + 25, 9, 68 * clamp(v, 0, 100) / 100, 5, col);
      };
      box(4, 4, L.air ? 290 : 190, 15, 'rgba(8,10,26,0.55)');
      bar(8, 'WIND', p.wind / p.max * 100, p.wind > 30 ? '#7fd06a' : '#ff8a6e');
      if (L.air) bar(110, 'AIR', p.air, p.air > 25 ? '#6fd0e0' : (Math.floor(time * 6) % 2 ? '#ff5a5a' : '#ffffff'));
      for (let i = 0; i < GUN.clip; i++) box((L.air ? 212 : 112) + i * 3, 8, 2, 7, i < p.shots ? '#ffd36e' : 'rgba(255,255,255,0.18)');
      if (boss.mode !== 'sleep' && boss.mode !== 'gone') { box(View.w / 2 - 82, 252, 164, 8, '#14101e'); box(View.w / 2 - 80, 254, 160 * boss.hp / boss.max, 4, open() ? '#ffe27a' : '#8a3b4a');
        if (boss.stage !== undefined && L.boss.base === 'winder') for (const u of [1, 2]) box(View.w / 2 - 80 + 160 * u / 3, 252, 1, 8, '#f4ecd8'); }
      if (L.air && p.air < 25 && p.down <= 0) words('FIND AIR', View.w / 2, 62, 10, '#ffffff', 'center', true);
      const found = secrets.filter(q => q.got).length;
      const tally = `${L.secretName.toUpperCase()} ${found}/3`;
      box(4, 21, wide(tally, 7) + 8, 12, 'rgba(8,10,26,0.55)'); words(tally, 8, 30.5, 7, found === 3 ? '#ffd36e' : '#f4ecd8');
      if (boss.mode === 'wake') {
        box(0, 0, View.w, 34, '#07060f'); box(0, H - 34, View.w, 34, '#07060f');
        words(L.boss.name.toUpperCase(), View.w / 2, H - 10, 14, '#ff6a5a', 'center');
      }
      if (msgT > 0 && msg && boss.mode !== 'wake') {
        const size = fit(msg, 7, View.w - 60), w = wide(msg, size) + 18;
        box(View.w / 2 - w / 2, 37, w, 16, 'rgba(8,10,26,0.78)'); words(msg, View.w / 2, 48.5, size, '#ffd36e', 'center');
      }
    }
    // Scenes are staged: a floor, him on it, the thread, and one thing that
    // happens. A level may add `event(g, t)` to its opening and `finale`.
    const storyLength = () => (story === 'open' ? 7 : L.finale ? L.finaleLength : 7);
    const STAGE = 204;                                       // where the floor is in a scene
    const soldier = (pose, x, y = STAGE, face = 1) => Soldier.sheet.blit(ctx, pose, face, Math.round(x), Math.round(y - Soldier.box.h));
    const walk = t => 'run' + (1 + Math.floor(t * 14) % 16);
    const stride = d => 'run' + (1 + Math.floor(Math.abs(d) / 3) % 16);          // one drawing for every three pixels
    const climb = d => (Soldier.poses.climb1 ? 'climb' + (1 + Math.floor(Math.abs(d) / 7) % 2) : stride(d));
    const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
    function shot(z, fx, fy) {                              // come closer without ever showing past the edges
      if (z <= 1.001) return;
      const x = clamp(fx, View.w / (2 * z), View.w - View.w / (2 * z)), y = clamp(fy, H / (2 * z), H - H / (2 * z));
      ctx.translate(View.w / 2, H / 2); ctx.scale(z, z); ctx.translate(-x, -y);
    }
    function thread(from, upto, turn) {                            // to where the words say it goes
      const way = story === 'open' ? L.openExit || 'flat' : L.exit;
      const x1 = story === 'open' && L.threadEnds ? View.w * 0.8 : View.w + 6, y1 = way === 'up' ? 40 : way === 'down' ? STAGE + 44 : STAGE - 2;
      const bend = turn === undefined ? View.w * 0.72 : turn;
      for (let x = from; x < from + (x1 - from) * upto; x += 6) {
        const u = x < bend ? 0 : (x - bend) / (x1 - bend);
        box(x, STAGE - 2 + (y1 - STAGE + 2) * u + Math.sin(x / 15 + storyT * 3) * 1.5, 4, 1, '#dfe3ea');
      }
      if (way === 'door') {                                  // a panelled door, lit from the other side
        const x = View.w - 38, y = STAGE - 96;
        box(x, y, 38, 96, '#2a1a18'); box(x + 3, y + 3, 35, 93, '#8a6040'); box(x + 6, y + 6, 32, 88, '#5e3d2c');
        for (const [dy, h] of [[10, 34], [50, 38]]) { box(x + 10, y + dy, 24, h, '#3c2620'); box(x + 12, y + dy + 2, 20, h - 4, '#6e4a34'); box(x + 12, y + dy + 2, 20, 1, '#9a7048'); box(x + 12, y + dy + 2, 1, h - 4, '#8a6040'); }
        g.disc(x + 11, y + 48, 2.5, '#ffd36e'); box(x + 3, STAGE - 3, 35, 2, '#ffe9a8'); g.poly([[x + 3, STAGE - 1], [x + 38, STAGE - 1], [x + 38, STAGE + 10], [x - 14, STAGE + 10]], 'rgba(255,220,130,0.14)');
      }
    }
    function drawStory() {
      if (story === 'end' && L.finale) { L.finale(g, storyT, { soldier, walk, stride, box, toy: paintToy, boss: paintBoss, kinds: L.kinds }); onTop(() => captions(L.outro, L.finaleLength)); return; }
      const was = { x: cam.x, y: cam.y }, floor = story === 'open' ? L.start[1] : L.boss.floor;
      cam.x = story === 'open' ? 0 : clamp(L.boss.arena + 240 - View.w / 2, 0, WORLD.w - View.w); cam.y = floor - STAGE;
      lit.length = 0;
      ctx.save();
      const rest = endAt ? endAt.hero : View.w * 0.2, down = Math.min(View.w - (L.exit === 'door' ? 118 : 50), Math.max(endAt ? endAt.boss : View.w * 0.7, rest + 90));
      { const t0 = storyT, x0 = View.w * 0.06 + Math.min(1, t0 / 2.6) * View.w * 0.22, mid = STAGE - L.boss.h / 2;
        if (story === 'open') {
          if (t0 < 4.5) shot(1 + ease(t0, 2.5, 3.1) * (1 - ease(t0, 3.9, 4.4)), x0 + 16, STAGE - 34);
          else shot(1 + ease(t0, 4.6, 5.1) * (1 - ease(t0, 6.2, 6.8)), View.w * 0.8, mid);        // eye to eye
        } else if (t0 < 2) shot(1 + (1 - ease(t0, 1.3, 1.9)), down, mid);                          // the beaten one first
      }
      L.backdrop(g);
      L.drawSolid(g, { x: cam.x - 20, y: floor, w: View.w + 40, h: H - STAGE, kind: L.storyGround || 'ground' }, -20, STAGE);
      shine();
      const t = storyT, wide = View.w;
      if (story === 'open') {
        const x = wide * 0.06 + Math.min(1, t / 2.6) * wide * 0.22;
        thread(x + 30, Math.min(1, t / 2.6));
        if (L.event) L.event(g, t, { x, STAGE, box, soldier, toy: paintToy });
        if (t > 4) {                                        // the one waiting for him
          const near = ease(t, 4, 6.4), bx0 = wide * 0.8;       // first its shadow on the wall, then its eyes, then it
          ctx.fillStyle = `rgba(5,3,12,${0.5 * ease(t, 4, 4.8) * (1 - near * 0.6)})`; ctx.beginPath(); ctx.ellipse(bx0 + 14, STAGE - L.boss.h * 0.75, L.boss.w * (1.3 - near * 0.5), L.boss.h * (1.4 - near * 0.6), 0, 0, 7); ctx.fill();
          ctx.save(); ctx.globalAlpha = ease(t, 4.3, 5); ctx.translate(bx0, STAGE - L.boss.h / 2 - 4); paintBoss({ lit: t > 5, t, mode: t > 6 ? 'aim' : 'sleep' }, 1 - ease(t, 5.2, 6.4) * 0.92); ctx.restore();
        }
        if (L.overScene) L.overScene(g, t, { STAGE, box });
        if (!L.ownHero) { soldier(t < 2.6 ? stride(x) : t < 5 ? 'idle1' : 'aim', x); if (L.drawOnHero) L.drawOnHero(g, x + Soldier.box.w / 2 + 1, STAGE - Soldier.box.h + 6); }
      } else {
        // the beaten boss stays where it fell while he goes on after the thread
        const hx0 = rest, bx = down, hx = hx0 + Math.max(0, t - 2.6) / 4 * (wide + 20 - hx0);
        const up = L.exit === 'up', tall = L.boss.h + 14;
        const need = Math.min(128, tall + 28), turn = up ? clamp(bx - need * (wide + 6 - bx) / (STAGE - 42 - need), hx0 + 30, wide * 0.72) : undefined;    // high enough to clear it
        thread(Math.max(hx + 26, 20), 1, turn);
        // it lies where it fell, its weight on the floor
        ctx.fillStyle = 'rgba(8,4,14,0.4)'; ctx.beginPath(); ctx.ellipse(bx, STAGE - 1, L.boss.w * 0.6, 4, 0, 0, 7); ctx.fill();
        ctx.save(); ctx.translate(bx, STAGE - (L.boss.w * 0.16 + L.boss.h * 0.46)); ctx.rotate(0.32); paintBoss({ t: t * 0.25, mode: 'stuck', m: 0.5 }); ctx.restore();
        const along = hx + Soldier.box.w / 2;
        const y = up ? STAGE - Math.max(0, along - turn) / (wide + 6 - turn) * (STAGE - 42)
          : STAGE + (L.exit === 'down' && hx > wide * 0.72 ? (hx - wide * 0.72) * 0.45 : 0);
        const climbing = up && y < STAGE - 3;
        const pose = t < 1.6 ? 'cheer' + (1 + Math.floor(t * 9) % 5) : t < 2.6 ? 'idle1' : climbing ? climb(hx) : stride(hx - hx0);
        const over = Math.abs(along - bx), hop = !up && over < 60 ? tall * (1 - (over / 60) ** 2) : 0;
        soldier(hop > 4 ? 'run5' : pose, hx, y - hop); if (L.drawOnHero) L.drawOnHero(g, along + 1, y - hop - Soldier.box.h + 6);
      }
      ctx.restore();
      cam.x = was.x; cam.y = was.y;
      onTop(() => captions(story === 'open' ? L.intro : L.outro, storyLength()));
    }
    function captions(lines, len) {
      box(0, 0, View.w, 26, '#07060f'); box(0, H - 40, View.w, 40, '#07060f');
      const at = Math.floor(storyT / (len / lines.length)), u = storyT % (len / lines.length);
      if (lines[at]) {
        ctx.globalAlpha = Math.max(0, Math.min(1, u * 3, (len / lines.length - u) * 3));
        words(lines[at], View.w / 2, H - 17, fit(lines[at], 9, View.w - 24), '#f4ecd8', 'center'); ctx.globalAlpha = 1;
      }
      words(L.secret ? `SECRET LEVEL: ${L.name.toUpperCase()}` : `${N}. ${L.name.toUpperCase()}`, View.w / 2, 18, 10, '#ffd36e', 'center');
      words('tap to skip', View.w - 8, H - 5, 5, 'rgba(244,236,216,0.7)', 'right');
    }
    function paintToy(type, x, y, face = -1, tilt = 0) {
      const k = L.kinds[type], c = sprite(`${N}:${type}:1`, k.hi || k.skin, false, !!k.hi);
      ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(tilt); if (face < 0 !== !!k.facesLeft) ctx.scale(-1, 1); ctx.drawImage(c, -Math.round(c.width / 2), -c.height + 1); ctx.restore();
    }
    const star = (x, y, r, col) => g.poly(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }), col);
    // what each star is for, and whether this run won it
    function starRows() {
      const got = secrets.filter(q => q.got).length;
      return [['CLEARED', '', true], ['NO COLLAPSES', deaths ? `${deaths}` : '', had.clean], [`ALL 3 ${L.secretName.toUpperCase()}`, had.all ? '' : `${got} OF 3`, had.all]];
    }
    function drawClear() {
      const W = View.w;
      if (ending) { drawEnding(); return; }
      box(0, 0, W, H, 'rgba(8,10,26,0.86)');
      words(ID === 'attic' ? 'THE TOYS ARE FREE' : L.secret ? 'THE PEARL IS YOURS' : 'LEVEL CLEAR', W / 2, 38, 21, '#ffd36e', 'center', true);
      const rows = starRows(), left = W / 2 - 92, right = W / 2 + 92;
      let lit = 0;
      rows.forEach(([name, note, won], i) => {
        const y = 58 + i * 19, u = won ? clamp((clearT - 0.25 - lit * 0.35) / 0.25, 0, 1) : 0;
        if (won) lit++;
        box(left - 16, y - 8, 212, 16, 'rgba(255,255,255,0.05)');
        star(left - 4, y, 8, 'rgba(255,255,255,0.16)');
        if (u > 0) { star(left - 4, y, 8 * (1 + (1 - u) * 1.6), '#ffd36e'); if (u < 1) { ctx.strokeStyle = `rgba(255,230,150,${1 - u})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(left - 4, y, 9 + u * 14, 0, 7); ctx.stroke(); } }
        words(name, left + 12, y + 3.5, 7, won ? '#f4ecd8' : '#8a90ad');
        if (note) words(note, right, y + 3.5, 7, '#ff9a80', 'right');
      });
      const bs = Math.min(1, 80 / L.boss.w), bx = Math.min(W * 0.86, W - L.boss.w * bs * 0.85 - 6);
      for (const [x, w] of [[W * 0.1 - 10, Soldier.box.w + 20], [bx - L.boss.w * bs * 0.6, L.boss.w * bs * 1.2]]) { box(x, 130, w, 3, '#b48a52'); box(x, 133, w, 4, '#5a3b26'); }
      Soldier.sheet.blit(ctx, 'cheer' + (1 + Math.floor(Math.max(0, clearT) * 8) % 5), 1, Math.round(W * 0.1), 130 - Soldier.box.h);
      ctx.save(); ctx.translate(bx, 130 - L.boss.h * bs * 0.55); ctx.scale(bs, bs); paintBoss({ t: clearT * 0.2, mode: 'stuck', m: 0.5 }, 0.25); ctx.restore();
      const n = clamp((clearT - 0.4) / 1.1, 0, 1);
      const got = secrets.filter(q => q.got).length;
      words(`toys stopped ${Math.round(stopped * n)}/${L.toys.length + extra + 1}`, W / 2, 128, 7, '#f4ecd8', 'center');
      words(`time ${(time * n).toFixed(1)}s`, W / 2, 142, 7, '#f4ecd8', 'center');
      if (friend) words(friend.freed ? 'lost toy wound up again' : 'one lost toy is still run down', W / 2, 170, 6, friend.freed ? '#8fe0ff' : '#ff9a80', 'center');
      words(best ? (time < best ? `new best!  ${(best - time).toFixed(1)}s faster` : `best ${best.toFixed(1)}s`) : 'first clear!', W / 2, 156, 7, '#ffd36e', 'center');
      const note = ID === 'attic' ? 'The house is quiet again.'
        : L.secret ? 'A quarter more wind from now on. Next: ' + L.next
        : L.unlocks && store.get('ts-tank') === '1' ? (got === 3 ? 'ALL BOOKMARKS! A secret level is open.' : 'The secret level is open.')
        : L.unlocks ? 'Something is still hidden on these shelves.' : `Level ${N} of 6  -  next: ${L.next}`;
      words(note, W / 2, friend ? 184 : 176, fit(note, 7, W - 20), L.unlocks ? '#8fe0ff' : '#c9d2e3', 'center');
    }
    // ----------------------------------------------------- the last card ---
    // After the Attic: everything he has done in the house, then the credits.
    const ROOMS = ['bedroom', 'bookcase', 'stairs', 'bathroom', 'kitchen', 'attic', 'tank'];
    function totals() {
      let stars = 0, secs = 0, timed = 0;
      for (const id of ROOMS) {
        stars += Math.min(3, +store.get(`ts-${id}-stars`) || 0);
        let t = +store.get(`ts-${id}-best`) || 0;
        if (id === 'bedroom') try { t = +(JSON.parse(store.get('ts-best-1') || '{}') || {}).time || 0; } catch (e) { t = 0; }     // level 1 keeps its own record
        if (t > 0) { secs += t; timed++; }
      }
      return { stars, secs, timed, freed: Math.max(stopped, +store.get('ts-freed') || 0) };
    }
    const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    const CREDITS = ['Every toy, room and note was made in code.', 'No pictures. No recordings. One tin soldier.', 'Thank you for playing.'];
    function drawEnding() {
      const W = View.w, t = ending, T = totals(), FL = 196;
      const sky = ctx.createLinearGradient(0, 0, 0, FL); sky.addColorStop(0, '#0b1030'); sky.addColorStop(1, '#4a3a63'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, FL);
      for (let i = 0; i < 46; i++) { ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 0.9 + i * 1.7)); box((i * 137) % W, (i * 71) % 150 + 4, 1 + (i % 9 === 0), 1 + (i % 9 === 0), '#fff4d0'); }
      ctx.globalAlpha = 1;
      g.disc(W * 0.88, 40, 17, '#f1e9c8'); g.disc(W * 0.88 - 6, 35, 15, '#121738');
      box(0, FL, W, H - FL, '#2a1c1a'); box(0, FL, W, 2, '#8a6040'); for (let x = 20; x < W; x += 66) box(x, FL + 2, 1, H - FL, '#1c1210');
      if (letters() && Lettering.logo) Lettering.logo(ctx, W / 2, 12, 26); else words('TOY SOLDIERS', W / 2, 34, 21, '#ffd36e', 'center', true);
      const show = (at, fn) => { const u = clamp((t - at) / 0.4, 0, 1); if (u > 0) { ctx.globalAlpha = u; fn(); ctx.globalAlpha = 1; } };
      show(0.4, () => words('THE TOYS ARE FREE', W / 2, 56, 10, '#8fe0ff', 'center', true));
      const row = (y, name, value) => { words(name, W / 2 - 84, y, 7, '#f4ecd8', 'left', true); words(value, W / 2 + 84, y, 7, '#ffd36e', 'right', true); };
      show(1.0, () => row(78, 'STARS', `${T.stars} OF 21`));
      show(1.5, () => row(92, T.timed < 7 ? `BEST TIMES, ${T.timed} OF 7 ROOMS` : 'BEST TIMES, ALL ROOMS', clock(T.secs)));
      show(2.0, () => row(106, 'TOYS FREED', String(T.freed)));
      const c = Math.floor((t - 3) / 3.2), line = CREDITS[Math.min(CREDITS.length - 1, c)];
      if (c >= 0) { const u = (t - 3) % 3.2; ctx.globalAlpha = c >= CREDITS.length - 1 ? clamp(t - 3 - 3.2 * (CREDITS.length - 1), 0, 1) : clamp(Math.min(u * 2, (3.2 - u) * 2), 0, 1); words(line, W / 2, 130, 7, '#f4ecd8', 'center', true); ctx.globalAlpha = 1; }
      // the toys he freed walk home past him, each at its own pace
      const kinds = Object.keys(L.kinds).filter(n => L.kinds[n].base !== 'flyer'), span = W + 90;
      kinds.forEach((n, i) => { const x = (t * (17 + (i % 3) * 5) + i * span / kinds.length) % span - 45; paintToy(n, x, FL + 1 - Math.abs(Math.sin(t * 7 + i)) * 2, 1); });
      Object.keys(L.kinds).filter(n => L.kinds[n].base === 'flyer').forEach((n, i) => paintToy(n, (t * 30 + i * 210) % span - 45, 168 + Math.sin(t * 2 + i * 2) * 9, 1));
      Soldier.sheet.blit(ctx, t < 3 ? 'cheer' + (1 + Math.floor(t * 8) % 5) : 'idle' + (1 + Math.floor(t * 9) % 16), 1, Math.round(W / 2 - Soldier.box.w / 2), FL + 2 - Soldier.box.h);
    }

    const before = document.createElement('canvas');
    function turnOver() { before.width = canvas.width; before.height = canvas.height; before.getContext('2d').drawImage(canvas, 0, 0); wipe = 0.7; }
    function keyhole() {
      const closing = wipe > 0.4;
      if (closing) ctx.drawImage(before, 0, 0, View.w, H);
      const u = closing ? (wipe - 0.4) / 0.3 : 1 - wipe / 0.4, r = (closing ? 0 : 10) + u * u * View.w, x = View.w / 2, y = H / 2 - r * 0.15;
      ctx.fillStyle = '#05040a'; ctx.beginPath(); ctx.rect(0, 0, View.w, H);
      ctx.moveTo(x - r * 0.311, y + r * 0.454); ctx.lineTo(x - r * 0.62, y + r * 1.5); ctx.lineTo(x + r * 0.62, y + r * 1.5); ctx.lineTo(x + r * 0.311, y + r * 0.454);
      ctx.arc(x, y, r * 0.55, 0.97, Math.PI - 0.97, true); ctx.closePath(); ctx.fill('evenodd');
    }
    // behind the title card: the room, and whatever waits at the end of it, only just seen
    function titleArt() {
      const bx = View.w * 0.84, by = H - 62 - L.boss.h / 2;
      box(0, 0, View.w, H, 'rgba(8,8,22,0.08)');
      ctx.save(); ctx.translate(bx, by + Math.sin(time * 1.3) * 3); paintBoss({ lit: true, t: time, mode: 'sleep' }, 0.62); ctx.restore();
      const glow = ctx.createRadialGradient(bx, by, 4, bx, by, 74);
      glow.addColorStop(0, 'rgba(255,60,70,0.24)'); glow.addColorStop(1, 'rgba(255,60,70,0)'); ctx.fillStyle = glow; ctx.fillRect(bx - 76, by - 76, 152, 152);
      L.drawSolid(g, { x: cam.x - 20, y: cam.y + H - 62, w: View.w + 40, h: 62, kind: L.storyGround || 'ground' }, -20, H - 62);
      Soldier.sheet.blit(ctx, 'idle' + (1 + Math.floor(time * 8) % 16), 1, Math.round(View.w * 0.08), H - 62 - Soldier.box.h);
      box(0, H - 62, View.w, 62, 'rgba(8,8,22,0.3)');
    }
    const shaky = () => (store.get('ts-shake') || store.get('ts-sw-shake')) !== '0';       // level 1's switch, or this engine's old one
    const again = document.getElementById('again'), onward = document.getElementById('onward'), hidden = document.getElementById('secret');
    function draw() {
      const s = shake > 0 && shaky() ? (Math.floor(time * 40) % 2 ? 2 : -2) : 0;
      ctx.save(); ctx.translate(s, 0);
      lit.length = 0;
      L.backdrop(g);
      haze();
      if (L.decor) L.decor(g);
      for (const q of SOLIDS) if (!q.gone && thin(q) && q.kind !== 'lift' && q.x - cam.x < View.w && q.x + q.w > cam.x) ledgeShadow(q);
      for (const q of movers) sling(q);
      for (const q of SOLIDS) {
        if (q.kind === 'lift' || q.x - cam.x > View.w || q.x + q.w < cam.x) continue;
        if (q.kind === 'gate') {                             // rises out of the way
          const u = q.gone ? (time - q.at) / 0.7 : 0;
          if (u < 1) { ctx.save(); ctx.beginPath(); ctx.rect(q.x - cam.x - 10, q.y - cam.y, q.w + 20, q.h + 4); ctx.clip(); L.drawSolid(g, q, q.x - cam.x, q.y - cam.y - u * u * q.h); ctx.restore(); }
          continue;
        }
        if (q.gone) continue;
        const sh = q.worn > 0 ? (Math.floor(time * 34) % 2 ? 1 : -1) : 0;
        L.drawSolid(g, q, q.x - cam.x + sh, q.y - cam.y); rim(q);
      }
      shine();
      pits();
      // the title card shows the room alone, with nothing loose behind the words
      if (started) { props(); drawPieces(); drawExtras(); }
      if (started) for (const e of toys) if (!e.dead && standing(e.x + e.w / 2, e.y + e.h)) shadow(e.x + e.w / 2, e.y + e.h, e.w);
      if (p.ground && !story) shadow(p.x + p.w / 2, p.y + p.h, 22);
      if (started) for (const e of toys) drawToy(e);
      for (const w of wrecks) {
        ctx.save(); ctx.translate(w.x - cam.x, w.y - cam.y); ctx.rotate(w.a); if (w.flip) ctx.scale(-1, 1); ctx.globalAlpha = Math.min(1, w.life * 2.5); ctx.drawImage(w.c, w.sx, w.sy, w.sw, w.sh, -w.sw / 2, -w.sh / 2, w.sw, w.sh); ctx.restore();
      }
      if (lock) { const u = 0.35 + Math.sin(time * 8) * 0.15; for (const x of [lock.a.lo - cam.x - 5, lock.a.lo + AW - cam.x]) { box(x, 0, 5, H, `rgba(255,70,70,${u})`); for (let y = -16 + (time * 30) % 16; y < H; y += 16) box(x, y, 5, 6, 'rgba(255,220,120,0.8)'); } }
      if (state !== 'clear') { drawBoss(); drawMarks(); }
      drawParts();
      if (!story && started && state !== 'clear') drawHero();          // the story and the title card draw their own
      for (const q of shots) {
        const x = q.x - cam.x, y = q.y - cam.y;
        if (q.kind === 'marble') { g.disc(x + 3, y + 3, 4.5, '#14101e'); g.disc(x + 3, y + 3, 3.5, '#8fe0ff'); box(x + 1, y + 1, 2, 2, '#fff'); }
        else if (q.kind === 'bubble') { ctx.strokeStyle = '#eafaff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x + 5, y + 5, 5, 0, 7); ctx.stroke(); box(x + 2, y + 2, 2, 2, '#fff'); }
        else if (q.kind === 'band') { box(x - 1, y - 1, 9, 4, '#1a1020'); box(x, y, 7, 2, '#ffb45e'); }
        else { box(x - 1, y - 1, q.w + 2, q.h + 2, '#1a1020'); box(x, y, q.w, q.h, '#ffd36e'); }
      }
      ctx.save(); ctx.translate(-Math.round(cam.x), -Math.round(cam.y)); Fx.draw(ctx); ctx.restore();
      for (const u of fizz) box(u.x - cam.x, u.y - cam.y, u.r, u.r, 'rgba(225,248,255,0.75)');
      motes();
      if (L.front) L.front(g);
      vignette();
      darkness();
      // shots that hurt are drawn over the dark
      for (const f of foe) { const x = f.x - cam.x, y = f.y - cam.y; if (f.marble) { g.disc(x + 3, y + 3, 5.5, '#14101e'); g.disc(x + 3, y + 3, 4.5, '#ff3fd0'); box(x + 1, y + 1, 2, 2, '#fff'); continue; } if (f.page) { const a = Math.sin(time * 9 + x) * 4; g.poly([[x - 6, y - a], [x + 9, y - 3 + a], [x + 10, y + 5 + a], [x - 5, y + 8 - a]], '#14101e'); g.poly([[x - 4, y + 1 - a], [x + 8, y - 1 + a], [x + 8, y + 4 + a], [x - 4, y + 6 - a]], '#ff9ae4'); continue; } if (f.book) { box(x - 5, y - 4, 16, 12, '#14101e'); box(x - 4, y - 3, 14, 10, '#b0473c'); box(x - 4, y + 4, 14, 2, '#f1e3bc'); box(x - 1, y - 1, 8, 2, '#ffd36e'); continue; } box(x - 1, y, 8, 6, '#12061a'); box(x, y - 1, 6, 8, '#12061a'); box(x, y + 1, 6, 4, '#ff3fd0'); box(x + 1, y, 4, 6, '#ff3fd0'); box(x + 2, y + 2, 2, 2, '#fff'); }
      ctx.restore();
      sharp.setTransform(1, 0, 0, 1, 0, 0); sharp.clearRect(0, 0, over.width, over.height);
      if (story) drawStory(); else if (state === 'clear') onTop(drawClear); else if (started) onTop(hud); else titleArt();
      if (wipe > 0) onTop(keyhole);
      const done = state === 'clear' && !story;
      stage.classList.toggle('done', done);
      if (again) again.hidden = !done;
      if (onward) onward.hidden = !done;
      if (onward && ID === 'attic') { const w = ending ? homeWords : 'Go on'; if (onward.textContent !== w) onward.textContent = w; }
      if (hidden) hidden.hidden = !(done && L.unlocks && store.get('ts-tank') === '1');
    }

    // ========================================================== music ====
    // A tune per level, made from its key and chords: bass, a music-box figure,
    // a little melody and a tick. Faster and fuller when the boss is up.
    let next = 0, beat = 0;
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    const MOTIF = [0, -1, 2, -1, 1, 3, 2, -1, 4, -1, 3, 2, 1, -1, 0, -1];
    function music() {
      const A = typeof Audio2 !== 'undefined' ? Audio2 : null, T = L.tune;
      if (!A || !A.ctx || !T || !started || paused || state !== 'play' || Sfx.muted) { next = 0; return; }
      const hot = awake() || !!lock, step = 60 / (T.bpm * (hot ? 1.2 : 1)) / 2;
      if (next < A.ctx.currentTime) next = A.ctx.currentTime + 0.05;
      while (next < A.ctx.currentTime + 0.15) {
        const d = next - A.ctx.currentTime, i = beat % 8, bar = Math.floor(beat / 8), root = T.root + T.prog[bar % T.prog.length];
        const third = T.minor ? 3 : 4, scale = [0, third, 7, 12, 14, 12 + third];
        const note = (m, len, wave, vol) => A.tone(hz(m), hz(m), len, wave, vol, d, A.musicGain);
        if ((T.bass ? T.bass.includes(i) : i === 0 || i === 4) || (hot && i % 2 === 0)) note(root - 12, step * 1.6, 'triangle', 0.035);
        note(root + (T.box || [0, 7, third, 7, 12, 7, third, 7])[i] + 12, step * 0.8, 'sine', 0.012);
        const tune = T.a ? (bar % 8 < 4 ? T.a : T.b) : null;
        const m = tune ? tune[beat % tune.length] : MOTIF[(beat + bar * 3) % MOTIF.length];
        if (m >= 0 && (tune || bar % 4 !== 3)) note(root + 12 + scale[m], step * 1.7, T.wave, T.wave === 'square' ? 0.008 : 0.018);
        if (i % 2 === 1 || hot) A.hiss(0.02, hot ? 0.012 : 0.007, 6000, 11000, d, A.musicGain);
        next += step; beat++;
      }
    }

    // ======================================================== controls ====
    const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', ArrowDown: 'down', KeyS: 'down', KeyJ: 'fire', KeyX: 'fire', KeyF: 'fire' };
    let paused = false, started = false;
    const homeWords = onward ? onward.textContent : '';
    if (onward && ID === 'attic') onward.addEventListener('click', e => { if (!ending) { e.preventDefault(); turnOver(); ending = 0.001; onward.blur(); } });      // the last card comes first
    const gone = () => { const sp = document.getElementById('splash'); if (sp) sp.remove(); };
    const shut = () => L.secret && store.get('ts-tank') !== '1';
    function begin() {
      if (started || shut()) return;
      started = true; gone(); sound('init');
      store.set('ts-last', location.pathname.split('/').pop() || 'index.html');       // for "Continue" on the title screen
      try { Audio2.setMusicOn(store.get('ts-music') !== '0'); } catch (e) { /* no sound */ }
      turnOver(); story = 'open'; storyT = 0; stage.classList.add('scene');
    }
    addEventListener('keydown', e => {
      if (e.target && e.target.tagName === 'A') return;
      if (!started) { e.preventDefault(); begin(); return; }
      if (story) { e.preventDefault(); if (!e.repeat && storyT > 0.5) skip(); return; }
      if (e.code === 'KeyP' || e.code === 'Escape') setPause(!paused);
      if (KEYMAP[e.code]) { e.preventDefault(); keys[KEYMAP[e.code]] = true; }
    });
    addEventListener('keyup', e => { if (KEYMAP[e.code]) keys[KEYMAP[e.code]] = false; });
    addEventListener('pointerdown', e => {
      if (e.target && e.target.closest && e.target.closest('a, button')) return;
      if (!started) begin(); else if (story && storyT > 0.5) skip();
    });
    for (const ev of ['contextmenu', 'selectstart', 'dragstart']) document.addEventListener(ev, e => e.preventDefault());
    canvas.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
    addEventListener('blur', () => { liftAll(); for (const k in keys) keys[k] = false; });
    document.addEventListener('visibilitychange', () => { if (document.hidden && started) setPause(true); });
    // the arrow buttons, for whoever chose them in level 1 or on the pause screen
    const leftPads = document.querySelector('.touch.left');
    if (leftPads && !leftPads.querySelector('.pad')) leftPads.innerHTML = [['left', 'Left', '&#9664;'], ['right', 'Right', '&#9654;'], ['down', 'Down', '&#9660;']].map(([k, name, face]) => `<button class="pad" data-key="${k}" aria-label="${name}"><span>${face}</span></button>`).join('');
    const stick = () => store.get('ts-sw-stick') !== '0';
    const useStick = () => stage.classList.toggle('stick-on', stick());
    useStick();
    // One thumb works both buttons: laid across the gap it presses both, and slid
    // from fire onto jump it jumps with the gun still going. Fire holds until the
    // thumb lifts; jump holds while the thumb is on it.
    const pads = [...document.querySelectorAll('.pad')].map(el => ({ el, k: el.dataset.key, side: el.parentElement }));
    const thumbs = new Map(), pressed = new Set();
    function press() {
      const now = new Set(); for (const t of thumbs.values()) for (const k of t.on) now.add(k);
      for (const q of pads) if (now.has(q.k) !== pressed.has(q.k)) { keys[q.k] = now.has(q.k); q.el.classList.toggle('down', now.has(q.k)); if (now.has(q.k)) pressed.add(q.k); else pressed.delete(q.k); }
    }
    function liftAll() { thumbs.clear(); press(); }
    function feel(t, e) {
      const x = e.clientX, y = e.clientY, r = clamp(Math.max(e.width || 0, e.height || 0) / 2, 12, 24), on = new Set();
      for (const q of pads) {
        if (q.side !== t.side) continue;
        const a = q.el.getBoundingClientRect(), f = (q.el.firstElementChild || q.el).getBoundingClientRect();
        if (x >= a.left && x < a.right && y >= a.top && y < a.bottom) on.add(q.k);
        else if (t.side !== leftPads && x + r > f.left && x - r < f.right && y + r > f.top && y - r < f.bottom) on.add(q.k);     // only its edge is on it
      }
      if (!on.size) return;                                 // slid off everything: as it was
      if (t.on.has('fire')) on.add('fire');
      t.on = on; press();
    }
    for (const { el, side } of pads) {
      el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* gone */ } if (story || paused) return; const t = { side, on: new Set([el.dataset.key]) }; thumbs.set(e.pointerId, t); feel(t, e); press(); });
      el.addEventListener('pointermove', e => { const t = thumbs.get(e.pointerId); if (t) feel(t, e); });
      for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(ev, e => { if (thumbs.delete(e.pointerId)) press(); });
      el.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
    }
    const zone = document.querySelector('.stick-zone'), ring = document.querySelector('.stick-ring'), knob = ring && ring.querySelector('i');
    if (zone) {
      let id = null, ox = 0, oy = 0, far = 0, going = 0;  // going: the way he last ran under this thumb; far: how far over it went
      const show = () => { const r = stage.getBoundingClientRect(); ring.style.left = (ox - r.left) + 'px'; ring.style.top = (oy - r.top) + 'px'; };
      const drop = () => { id = null; keys.left = keys.right = keys.down = false; ring.classList.remove('live'); ring.style.left = ring.style.top = ''; knob.style.transform = ''; };
      zone.addEventListener('pointerdown', e => {
        e.preventDefault(); if (id !== null) return;
        id = e.pointerId; try { zone.setPointerCapture(id); } catch (x) { /* gone */ }
        ox = far = e.clientX; oy = e.clientY; going = 0; show(); ring.classList.add('live');
      });
      zone.addEventListener('pointermove', e => {
        if (e.pointerId !== id) return;
        const x = e.clientX;
        // twelve pixels back the other way turns him round, however far over the thumb was
        if (!going) far = x;
        else { far = going > 0 ? Math.max(far, x) : Math.min(far, x); if ((far - x) * going >= 12) { ox = x + going * 20; far = x; going = -going; } }
        let d = x - ox;
        if (Math.abs(d) > 40) { ox = x - Math.sign(d) * 40; d = Math.sign(d) * 40; }
        if (Math.abs(e.clientY - oy) > 40) oy = e.clientY - Math.sign(e.clientY - oy) * 40;
        show();
        const dy = e.clientY - oy, down = dy > 26 && dy > Math.abs(d) * 1.1;
        keys.left = !down && d < -10; keys.right = !down && d > 10; keys.down = down; if (keys.left || keys.right) going = keys.right ? 1 : -1; knob.style.transform = `translate(${d}px,${down ? 12 : 0}px)`;
      });
      for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(ev, e => { if (e.pointerId === id) drop(); });
    }
    const held = {};
    function pollPad() {
      const gp = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(q => q && q.connected);
      stage.classList.toggle('has-pad', !!gp);
      const set = (k, v) => { if (!!held[k] !== v) { held[k] = v; keys[k] = v; } };
      const b = i => !!(gp && gp.buttons[i] && gp.buttons[i].pressed), ax = gp ? gp.axes[0] || 0 : 0;
      const any = b(0) || b(9);
      if (any && !held.any) { if (!started) begin(); else if (story && storyT > 0.5) skip(); else if (b(9)) setPause(!paused); else if (paused) setPause(false); }
      held.any = any;
      set('down', b(13) || (gp ? gp.axes[1] || 0 : 0) > 0.55); set('left', b(14) || ax < -0.35); set('right', b(15) || ax > 0.35); set('jump', b(0)); set('fire', b(1) || b(2) || b(3) || b(5) || b(7));
    }
    const pauseBtn = document.getElementById('pause');
    if (pauseBtn) pauseBtn.addEventListener('click', () => { setPause(!paused); pauseBtn.blur(); });
    const menu = document.createElement('div');
    menu.className = 'pausemenu'; menu.hidden = true;
    menu.innerHTML = '<h2>PAUSED</h2><button data-do="on">Resume</button><div class="pause-set" style="display:grid;grid-template-columns:auto auto;gap:7px;justify-content:center"><button data-do="again" style="border-color:#c9d2e3;color:#f4ecd8">Restart level</button><a href="index.html">Level map</a><button data-do="easy"></button><button data-do="sound"></button><button data-do="shake"></button><button data-do="auto"></button><button data-do="stick" style="grid-column:1/3;justify-self:center"></button></div>';
    stage.appendChild(menu);
    const label = () => { menu.querySelector('[data-do=easy]').textContent = 'Easy mode: ' + (store.get('ts-sw-easy') === '1' ? 'on' : 'off'); menu.querySelector('[data-do=sound]').textContent = 'Sound: ' + (Sfx.muted ? 'off' : 'on'); menu.querySelector('[data-do=shake]').textContent = 'Screen shake: ' + (shaky() ? 'on' : 'off'); menu.querySelector('[data-do=auto]').textContent = 'Fire by itself: ' + (autoFire ? 'on' : 'off'); menu.querySelector('[data-do=stick]').textContent = 'Move with: ' + (stick() ? 'thumb stick' : 'arrow buttons'); menu.querySelector('[data-do=stick]').hidden = !touchy; };
    const offer = document.createElement('div');
    offer.className = 'pausemenu easy-offer'; offer.hidden = true;
    offer.innerHTML = '<h2>A TOUGH ONE</h2><p style="margin:0;max-width:34ch;text-align:center">Easy mode halves what hurts him. The pause menu turns it off again.</p><button data-do="yes">Turn on Easy mode</button><button data-do="no">Stay on Normal</button>';
    stage.appendChild(offer);
    function offerEasy(show) {
      if (show) { offered = true; paused = true; offer.hidden = false; liftAll(); for (const k in keys) keys[k] = false; }
      else if (offer && !offer.hidden) { offer.hidden = true; paused = false; }
    }
    offer.addEventListener('click', e => {
      const what = e.target.dataset && e.target.dataset.do;
      if (!what) return;
      if (what === 'yes') store.set('ts-sw-easy', '1');
      offerEasy(false);
    });
    function setPause(v) { if (!v || !offer.hidden) offerEasy(false); if (v && (!started || state !== 'play')) return; paused = v; menu.hidden = !v; liftAll(); for (const k in keys) keys[k] = false; if (v) label(); }
    menu.addEventListener('click', e => {
      const what = e.target.dataset && e.target.dataset.do;
      if (e.target === menu || what === 'on') setPause(false);
      else if (what === 'again') { reset(); setPause(false); }
      else if (what === 'easy') { store.set('ts-sw-easy', store.get('ts-sw-easy') === '1' ? '0' : '1'); label(); }
      else if (what === 'shake') { store.set('ts-shake', shaky() ? '0' : '1'); label(); }
      else if (what === 'auto') { autoFire = !autoFire; store.set('ts-sw-auto', autoFire ? '1' : '0'); label(); }
      else if (what === 'stick') { store.set('ts-sw-stick', stick() ? '0' : '1'); useStick(); label(); }
      else if (what === 'sound') { const m = !Sfx.muted; store.set('ts-sfx', m ? '0' : '1'); quiet(m); label(); }
    });
    const turn = document.createElement('div');
    turn.className = 'rotate';
    turn.innerHTML = '<div class="rotate-phone"></div><p><strong>Turn your phone</strong><br>Toy Soldiers plays sideways</p>';
    stage.appendChild(turn);
    if (again) again.addEventListener('click', () => { reset(); again.blur(); });
    // the same sound setting as level 1's
    const soundBtn = document.getElementById('sound');
    const quiet = m => { Sfx.muted = m; if (soundBtn) soundBtn.classList.toggle('off', m); };
    quiet(store.get('ts-sfx') === '0');
    if (soundBtn) soundBtn.addEventListener('click', () => { const m = !Sfx.muted; store.set('ts-sfx', m ? '0' : '1'); quiet(m); soundBtn.blur(); });

    let last = 0;
    function frame(t) {
      requestAnimationFrame(frame);
      const dt = Math.max(0, Math.min(0.033, (t - last) / 1000 || 0));
      if (last) slowness += (Math.min(100, t - last) - slowness) * 0.05;
      last = t;
      pollPad();
      if (touchy && innerHeight > innerWidth && started) setPause(true);
      if (started && !paused && !(state === 'play' && !story && wipe > 0.4)) update(dt);        // he does not play on behind a closing wipe
      if (ending) ending += dt;
      if (wipe > 0) wipe -= dt;
      if (state === 'clear' && !story) { const stars = () => Math.max(0, Math.min(earned, Math.floor((clearT - 0.25) / 0.35) + 1)), n = stars(); clearT += dt; if (stars() > n) { sound('key'); } }
      music();
      if (!started || story) warm();
      draw();
    }

    const one = v => (v && typeof v === 'object' ? Object.assign(Object.create(Object.getPrototypeOf(v)), v) : v);
    function freeze(s) {
      const o = {};
      for (const k in s) o[k] = Array.isArray(s[k]) ? s[k].map(one) : s[k] instanceof Set ? new Set(s[k]) : one(s[k]);
      if (o.p.anim) o.p.anim = one(o.p.anim);
      return o;
    }
    // for checks: drive the level by hand
    const api = {
      L, keys, update, draw, reset, skip, SOLIDS, View, setPause: v => setPause(v), get paused() { return paused; }, god: false, noAmbush: false, noPause: false,
      get lock() { return lock; }, movers, climbBack, get chase() { return chase; }, get carry() { return carry; }, get beaten() { return beaten; }, get offer() { return offer; }, get bossFalls() { return bossFalls; },
      start() { started = true; gone(); story = null; stage.classList.remove('scene'); },
      get hero() { return p; }, get toys() { return toys; }, get boss() { return boss; }, get foe() { return foe; }, get shots() { return shots; }, get cam() { return cam; },
      get state() { return state; }, get story() { return story; }, get storyT() { return storyT; }, get time() { return time; }, get deaths() { return deaths; }, get stopped() { return stopped; }, get flag() { return flag; },
      warp(x, y) { p.x = x; p.y = (y === undefined ? FLOOR : y) - p.h; p.vy = 0; snap(); },
      P, bells: () => bells, gates, lifts, brittle, isOpen, get friend() { return friend; }, get marks() { return marks; }, mark,
      // the whole state, to be put back later: lets a check look ahead before it moves
      save() { return freeze({ p, cam, toys, shots, foe, keysOn, secrets, hazards, boss, state, time, deaths, stopped, flag, msg, msgT, shake, lock, beaten, safe, chase, chased, carry, bells, friend, tips, marks, pause, called, extra, seed, solids: SOLIDS.map(q => ({ x: q.x, y: q.y, gone: q.gone, hp: q.hp, worn: q.worn, back: q.back, at: q.at })), up: lifts.map(e => ({ up: e.up, u: e.u })), keys: Object.assign({}, keys) }); },
      load(was) {
        const q = freeze(was);
        ({ p, cam, toys, shots, foe, keysOn, secrets, hazards, boss, state, time, deaths, stopped, flag, msg, msgT, shake, lock, beaten, safe, chase, chased, carry, bells, friend, tips, marks, pause, called, extra, seed } = q);
        q.solids.forEach((v, i) => Object.assign(SOLIDS[i], v)); q.up.forEach((v, i) => Object.assign(lifts[i], v)); Object.assign(keys, q.keys);
      },
      get pose() { return heroPose(false); }, get safe() { return safe; }, get wipe() { return wipe; }, get wrecks() { return wrecks; }, heard, starRows, totals, toyFrame, get ending() { return ending; },
    };
    reset();
    requestAnimationFrame(frame);
    const holder = document.querySelector('.chips');
    if (holder && typeof HouseMap === 'object') { holder.textContent = ''; holder.appendChild(HouseMap.build(ID)); } else if (typeof levelMap === 'function') levelMap(holder, ID);
    if (shut()) {
      const sp = document.getElementById('splash');
      if (sp) sp.querySelectorAll('p:not(.chips)').forEach((q, i) => { q.textContent = i === 0 ? 'A secret level' : i === 1 ? 'It is still shut. Something in the Bookcase opens it.' : ''; });
    }
    window.Level = api;
    return api;
  }
  return { run };
})();
