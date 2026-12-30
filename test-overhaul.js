// Checks for the level 1 overhaul, run on the SHIPPED build (no ?classic).
//   eval(await (await fetch('test-overhaul.js?x='+Date.now())).text()); runOverhaulTests()
async function runOverhaulTests() {
  const out = [], rec = (name, pass, detail) => out.push({ name, pass: !!pass, detail });
  if (CLASSIC) { rec('runs on the shipped build', false, 'loaded with ?classic'); return out; }
  const keep = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); keep[k] = localStorage.getItem(k); }
  const raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0;
  const mute = Sfx.muted; Sfx.muted = true;
  const clear = () => { keys.left = keys.right = keys.jump = keys.fire = keys.down = false; };
  const step = n => { for (let i = 0; i < n; i++) update(1 / 60); };
  const start = () => { reset(); clear(); grace = 0; paused = false; };
  const onlyBird = () => { const b = enemies.find(e => e.kind === 'v'); enemies.forEach(e => e.alive = e === b); return b; };
  try {
    localStorage.removeItem('ts-buttons-1'); localStorage.removeItem('ts-ghost-1'); localStorage.removeItem('ts-best-1'); localStorage.removeItem('ts-dares-1'); localStorage.removeItem('ts-learned-1');

    start();
    rec('the view is closer: 270 rows high', View.h === 270 && View.w >= 480, `${View.w}x${View.h}`);
    rec('three birds and a lookout join the level', enemies.filter(e => e.kind === 'v').length === 3 && enemies.some(e => e.kind === 't' && e.y + e.h === 11 * TILE), `${enemies.length} toys`);

    // the gun
    rec('the long spring gives 24 shots', SPRING === 24 && player.spring === 24, `${SPRING}`);
    start(); let b = onlyBird();
    player.x = b.x - 120; player.y = GROUND_ROW * TILE - player.h; cam.x = player.x - 100;
    keys.right = true; step(1);
    rec('running, the gun aims itself up at a bird', aimAt().y < -0.2, JSON.stringify(aimAt()));
    clear(); keys.fire = true; step(60); clear();
    rec('one shot stops a bird, and it stays counted', !b.alive && stats.kills === 1, `alive ${b.alive}, kills ${stats.kills}`);
    start(); player.invuln = 0; unwind(20, 0);
    rec('quick recovery: the stagger is 0.4 s', Math.abs(player.stagger - 0.4) < 1e-9, `${player.stagger}`);
    start(); settings.easy = true; unwind(20); settings.easy = false;
    rec('easy mode halves what a hit takes', player.wind === 90, `${player.wind}`);

    // the bird attacks, warns first, and can hurt
    start(); b = onlyBird();
    player.x = b.x - 60; player.y = GROUND_ROW * TILE - player.h; cam.x = player.x - 150; player.wind = 100;
    let warned = false, dived = false;
    const modes = [];
    for (let i = 0; i < 400; i++) { update(1 / 60); if (modes[modes.length - 1] !== b.mode) modes.push(b.mode); if (b.mode === 'tell') warned = true; if (b.mode === 'dive') { dived = warned; } if (player.wind < 92) break; }
    rec('a bird shows its mark, then dives, and hurts if it lands', warned && dived && player.wind < 92, `${modes.join('>')}, wind ${player.wind.toFixed(0)}, alive ${b.alive}, down ${player.down}, grace ${grace}`);

    // the tower
    start(); const t = Over.tower;
    const near = enemies.filter(e => e.x > t.x && e.x < t.x + 100 && e.kind !== 'v');
    player.x = t.x - 70; player.y = GROUND_ROW * TILE - player.h; cam.x = player.x - 100; player.facing = 1;
    enemies.forEach(e => { if (!near.includes(e)) e.alive = false; });
    bullets.push({ x: t.x + 2, y: GROUND_ROW * TILE - 20, w: 5, h: 3, vx: 1, vy: 0, life: 1 });
    bullets.push({ x: t.x + 2, y: GROUND_ROW * TILE - 26, w: 5, h: 3, vx: 1, vy: 0, life: 1 });
    const k0 = stats.kills; step(45);
    rec('two shots topple the block tower onto the toys beside it', t.done && near.length > 0 && stats.kills - k0 === near.length, `${near.length} beside it, ${stats.kills - k0} stopped`);

    // the high roads and their buttons
    for (const i of [0, 1, 2]) {
      const put = (y) => { start(); enemies.forEach(e => e.alive = false); const u = Over.buttons[i];
        player.x = u.x + 4 - player.w / 2; player.y = y - player.h; player.onGround = true; cam.x = player.x - 200; return u; };
      let u = put(GROUND_ROW * TILE); step(10); keys.jump = true; step(50); clear(); const fromFloor = u.got;
      u = put(11 * TILE); step(10);
      rec(`brass button ${i + 1}: up on its high road, out of reach of a jump from the floor`, !fromFloor && u.got, `from the floor ${fromFloor}, on the road ${u.got}, feet ${(player.y + player.h).toFixed(0)}`);
    }
    for (const [i, a] of [61, 135, 240].entries()) {
      start(); enemies.forEach(e => e.alive = false); player.x = (a - 3) * TILE; player.y = GROUND_ROW * TILE - player.h; cam.x = player.x - 150; step(3);
      let top = GROUND_ROW * TILE;
      for (let f = 0; f < 200; f++) { keys.right = true; keys.jump = f % 30 < 20 && player.x < (a + 7) * TILE; update(1 / 60); if (player.onGround) top = Math.min(top, player.y + player.h); }
      clear();
      rec(`high road ${i + 1} can be climbed from the floor`, top <= 11 * TILE + 1, `highest footing ${top.toFixed(0)}`);
    }
    rec('found buttons are kept', Over.found().length === 3, JSON.stringify(Over.found()));

    // toys come apart, hints stay quiet, dares and the easy mode
    start(); const soldier = enemies.find(e => e.kind === 't'), jack = enemies.find(e => e.kind === 's');
    kill(soldier, 0); kill(jack, 0); step(5);
    rec('a soldier loses his hat and a jack its head', More.parts.some(p => p.type === 'hat') && More.parts.some(p => p.type === 'head'), More.parts.map(p => p.type).join());
    localStorage.removeItem('ts-learned-1');
    More.learned('PRESS  ●  TO FIRE');
    start(); stats.chainBest = 4; stats.time = 70; More.clear();
    say('PRESS  ●  TO FIRE', () => false);
    rec('after a clear, a hint already followed stays quiet', !hint, hint && hint.text);
    rec('dares are kept once earned', More.dares().includes('chain') && More.dares().includes('quick'), JSON.stringify(More.dares()));
    start(); settings.easy = true; const shooter = enemies.find(e => e.kind === 't'); fireAt(shooter, -100, 0, 200); const slow = Math.hypot(ebullets.at(-1).vx, ebullets.at(-1).vy); const w0 = player.wind; step(120); settings.easy = false;
    rec('easy mode: slower shots and no wind running down', slow < 160 && player.wind >= w0 - 0.01, `shot ${slow.toFixed(0)}, wind ${w0} to ${player.wind.toFixed(1)}`);

    // a game controller, stood in for
    start(); const real = navigator.getGamepads.bind(navigator), press = new Set();
    navigator.getGamepads = () => [{ connected: true, axes: [0.9, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: press.has(i) })) }];
    const frameOnce = () => new Promise(r => raf(r));
    press.add(0); press.add(2); await frameOnce(); await frameOnce();
    const padOn = keys.right && keys.jump && keys.fire;
    navigator.getGamepads = () => []; await frameOnce(); await frameOnce();
    const padOff = !keys.right && !keys.jump && !keys.fire;
    navigator.getGamepads = real;
    rec('a controller moves, jumps and fires, and lets go when unplugged', padOn && padOff, `on ${padOn}, off ${padOff}`);

    // the thumb stick, through real pointer events
    start();
    const zone = document.querySelector('.stick-zone');
    const ev = (type, x, y) => zone.dispatchEvent(new PointerEvent(type, { pointerId: 7, clientX: x, clientY: y, bubbles: true }));
    ev('pointerdown', 100, 200); ev('pointermove', 140, 205);
    const right = keys.right && !keys.left;
    ev('pointermove', 40, 200); const left = keys.left && !keys.right;
    ev('pointerup', 40, 200);
    rec('the stick runs right, turns back left, and lets go', right && left && !keys.left && !keys.right, `right ${right}, left ${left}`);
    // climbing with the stick: walk to the first climb and push up
    start(); enemies.forEach(e => e.alive = false);
    let col = -1;
    for (let c = 1; c < COLS && col < 0; c++) for (let r = GROUND_ROW; r > -UPPER && col < 0; r--) {
      if (!(solidTile(tileAt(c, r)) || shelfTile(tileAt(c, r)))) continue;
      player.x = c * TILE; player.y = r * TILE - player.h; if (climbAt(player)) col = c;
    }
    player.onGround = true; cam.x = player.x - 200; cam.y = cam.ty = Math.min(0, player.y + player.h - 300); step(5);
    const y0 = player.y, tick = () => new Promise(r => raf(r));
    ev('pointerdown', 100, 200); ev('pointermove', 100, 150);
    for (let i = 0; i < 8; i++) await tick();       // controls.js presses jump on its own frame
    step(60); const rose = y0 - player.y; ev('pointerup', 100, 150); clear();
    rec('pushing the stick up climbs', col >= 0 && rose > 30, `climb at col ${col}, rose ${rose.toFixed(0)} px`);

    // how long a frame takes to draw, against the old view
    const cost = () => { start(); player.x = 64 * TILE; cam.x = player.x - 150; step(2); const t0 = performance.now(); for (let i = 0; i < 240; i++) draw(); ctx.getImageData(0, 0, 1, 1); return (performance.now() - t0) / 240; };
    const now = cost(); setView(false); const old = cost(); setView(true);
    rec('a frame draws in under 4 ms on this computer', now < 4, `${now.toFixed(2)} ms (old view, same effects, ${old.toFixed(2)} ms)`);
    console.log('DRAWCOST', now, old);
    const e1 = new Event('contextmenu', { cancelable: true, bubbles: true }); document.body.dispatchEvent(e1);
    const e2 = new Event('selectstart', { cancelable: true, bubbles: true }); document.querySelector('.pad span').dispatchEvent(e2);
    rec('holding a button opens no menu and selects nothing', e1.defaultPrevented && e2.defaultPrevented && getComputedStyle(document.querySelector('.pad span')).userSelect === 'none', '');

    // the newer movement: a planted foot holds the floor, and a turn digs in
    const feet = i => Soldier.poses['run' + (i + 1)].legF;
    const steps = [0, 1, 2, 3, 4].map(i => feet(i).fx - feet(i + 1).fx);
    rec('a planted foot moves back at about his running speed', steps.every(d => Math.abs(d * 60 - RUN) <= 20),
        steps.map(d => d * 60).join(',') + ' px/s against ' + RUN);
    reset(); started = true; keys.right = true; for (let i = 0; i < 40; i++) { update(1 / 60); artDt = 1 / 60; draw(); }
    keys.right = false; keys.left = true; let skid = false;
    for (let i = 0; i < 8; i++) { update(1 / 60); artDt = 1 / 60; draw(); skid = skid || art.anim.name === 'skid'; }
    keys.left = false;
    rec('turning at a run shows the skid', skid, art.anim.name);

    // newer toy drawings, the story scenes and the carousel's wear
    const ticks = c => c.frames.reduce((n, f) => n + f[1], 0);
    rec('the toys have their fuller hit drawings', Rusty.clips.hurt.frames.length === 4 && Jack.clips.hurt.frames.length === 4 && Mouse.clips.trot.frames.length === 8, '');
    rec('their warnings last exactly as long as before', ticks(Rusty.clips.wind) === 21 && ticks(Mouse.clips.gather) === 18 && ticks(Jack.clips.judder) === 21, '');
    reset(); started = true; stats.time = 0; Scenes.play('open'); for (let i = 0; i < 30; i++) { window.tick(1 / 60); draw(); }
    rec('a story scene holds the game still', Scenes.scene === 'open' && stats.time === 0, `time ${stats.time}`);
    for (let i = 0; i < 620; i++) window.tick(1 / 60);
    rec('the opening ends by itself and play begins', !Scenes.scene && stats.time > 0, `time ${stats.time.toFixed(2)}`);
    state = 'clear'; beginOutro(); window.tick(1 / 60);
    const told = Scenes.scene; for (let i = 0; i < 620; i++) window.tick(1 / 60);
    rec('the ending plays once at the clear', told === 'end' && !Scenes.scene, `${told} then ${Scenes.scene}`);
    reset(); const bz = enemies.find(e => e.kind === 'b');
    bz.hits = BOSS.hits - 1; cam.x = WORLD_W - View.w; draw();
    rec('a badly hit carousel shows its damage', Scenes.worn === 2, `worn ${Scenes.worn}`);
    reset(); draw();
    rec('and is whole again on a new run', Scenes.worn === 0, `worn ${Scenes.worn}`);

    // the last pieces of level 1
    rec('the soldier has a crouch, a brake, a fidget and a tired run',
        !!Soldier.clips.brake && !!Soldier.clips.runTired && !!Soldier.poses.crouch && Soldier.clips.rise.frames[0][0] === 'rise1' && Soldier.clips.idle.frames.some(f => f[0] === 'fidget2'), '');
    reset(); started = true; keys.right = true; player.wind = 20; for (let i = 0; i < 30; i++) { update(1 / 60); artDt = 1 / 60; draw(); }
    const tired = art.anim.name; keys.right = false;
    for (let i = 0; i < 3; i++) { update(1 / 60); artDt = 1 / 60; draw(); }
    rec('he runs tired when his wind is low, and brakes as he stops', tired === 'runTired' && art.anim.name === 'brake', `${tired} then ${art.anim.name}`);
    reset(); settings.easy = true; const kp = pickups[0]; player.wind = 10; player.x = kp.x; player.y = kp.y; update(1 / 60);
    rec('on easy a key puts back more', player.wind > 80, `wind ${player.wind.toFixed(0)}`); settings.easy = false;
    reset(); started = true; grace = 999; const put = c => { player.x = c * TILE; player.y = GROUND_ROW * TILE - player.h; player.vy = 0; update(1 / 60); };
    put(80); const shutNow = Over.fight.on; player.x = 130 * TILE; update(1 / 60); const held = player.x < Over.HOLD.right * TILE;
    for (const e of Over.fight.toys) e.alive = false; update(1 / 60); const open = !Over.fight.on && Over.fight.done; grace = 0;
    rec('the fight in the middle holds him, then opens', shutNow && held && open, `shut ${shutNow}, held ${held}, open ${open}`);
    // contrast of an enemy shot, by the usual luminance ratio
    const lum = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const vsRim = ratio(lum(Over.SHOT), lum(Over.SHOT_RIM));
    rec('an enemy shot stands out from its own rim (4.5 to 1 or better)', vsRim >= 4.5, vsRim.toFixed(1));
    rec('the title screen shows the six levels and the secret', document.querySelectorAll('.chips .lv').length === 7 || !document.getElementById('splash'), '');

    // "Fire by itself", level 1's too: off until asked for, fires at a toy ahead, rewinds when empty
    start(); const toy = enemies.find(e => e.kind === 't'); enemies.forEach(e => e.alive = e === toy);
    player.x = toy.x - 90; player.y = toy.y + toy.h - player.h; player.facing = 1; player.invuln = 99; cam.x = player.x - 100; const full = player.spring; step(20); const idle = player.spring === full;
    settings.auto = true; let shots = 0; for (let i = 0; i < 20; i++) { toy.alive = true; toy.hp = 99; const n = player.spring; step(1); if (player.spring < n) shots++; }
    enemies.forEach(e => e.alive = false); const low = player.spring; step(90); settings.auto = false;
    rec('"Fire by itself" is off until asked for, then fires at a toy ahead and rewinds after', !!document.getElementById('sw-auto-btn') && idle && shots > 0 && player.spring > low, `idle ${idle}, shots ${shots}, spring ${low} to ${player.spring}`);

    // the whole level, by the play bot from test-challenge.js, on the shipped build
    (0, eval)(await (await fetch('/test-challenge.js?' + Date.now())).text());
    runChallengeTests.botsOnly = true;
    const bots = runChallengeTestsAsWas();
    for (const [kind, easy] of [['careful', false], ['person', false], ['person', true]]) {
      settings.easy = easy;
      const runs = [1, 2, 3].map(seed => bots.run(kind, seed, 180));
      settings.easy = false;
      const done = r => r.cleared;
      rec(`${kind} bot finishes the level${easy ? ' on easy' : ''}, 3 of 3`, runs.every(done),
          runs.map(r => `${done(r) ? 'clear' : 'NO'} ${r.secs.toFixed(0)}s d${r.deaths} k${r.kills}${done(r) ? '' : ' furthest col ' + Math.floor(r.far / TILE)}`).join(' | '));
    }
    // the clear screen draws, and the best run's ghost is kept small
    state = 'play'; beginOutro(); state = 'clear'; outro.t = 9; keepBest(); draw();
    const g = localStorage.getItem('ts-ghost-1');
    rec('the best run leaves a ghost of 16 KB or less', g && g.length <= 16384, g ? `${g.length} bytes` : 'none');
  } catch (e) { rec('the suite ran to its end', false, String(e && e.stack || e).slice(0, 500)); }
  finally {
    clear(); localStorage.clear(); for (const k in keep) localStorage.setItem(k, keep[k]);
    Sfx.muted = mute; window.requestAnimationFrame = raf; reset();
  }
  window.__notes = out.filter(o => /frame draws/.test(o.name)).map(o => o.detail);
  return out;
}
