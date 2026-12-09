// Tests for the rusty tin soldier - phase 3's first character, and the first
// test of whether phase 1's pose system actually carries to a second body.
//
//   eval(await (await fetch('test-rusty.js?x='+Date.now())).text()); runRustyTests()
//
// Four of these are counter-examples for faults that were really here, and
// every one of them was invisible to a reading of the code:
//
//   * the march cycle had six frames and ONE drawing. The legs were six rows
//     tucked under an eleven-wide torso and the stride moved them one pixel,
//     so the whole cycle changed 0 pixels between three of its frames. It
//     looked exactly like working code.
//   * the rifle pointed at the player in every pose, so the wind-up - the
//     entire fairness argument for this round - had nothing to announce. A
//     tell is a DIFFERENCE, and there was nothing to differ from.
//   * the tell's timer lived in game.js and its drawing lived in rusty.js,
//     one typed number apart. A telegraph whose picture and whose timer
//     disagree is worse than none, because the player learns the picture.
//   * the muzzle was a hand-written offset. Phase 2 spent three rounds
//     finding exactly that bug on the player's own flash; it is measured
//     against the drawn frame here from the start.

function runRustyTests() {
  const out = [];
  const rec = (area, name, pass, detail) => out.push({ area, name, pass, detail });
  const sheet = Rusty.sheet, F = Rusty.frame;

  // Read one pose out of the baked atlas as pixels, facing right.
  const scratch = document.createElement('canvas');
  scratch.width = F.w; scratch.height = F.h;
  const sx = scratch.getContext('2d', { willReadFrequently: true });
  const pixelsOf = name => {
    sx.clearRect(0, 0, F.w, F.h);
    sx.drawImage(sheet.canvas, sheet.index[name] * F.w, 0, F.w, F.h, 0, 0, F.w, F.h);
    return sx.getImageData(0, 0, F.w, F.h).data;
  };
  const differ = (a, b) => {
    let n = 0;
    for (let i = 0; i < a.length; i += 4) {
      if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) n++;
    }
    return n;
  };
  // The ink in a band of rows, which is how "do the legs move" gets asked
  // without caring what the arms are doing.
  const inkRows = (px, y0, y1) => {
    const cols = [];
    for (let y = y0; y < y1; y++) for (let x = 0; x < F.w; x++) {
      if (px[(y * F.w + x) * 4 + 3] > 8) cols.push(x);
    }
    return cols;
  };

  // ---------------------------------------------------------- the sheet --
  const missing = [];
  for (const [name, clip] of Object.entries(Rusty.clips)) {
    for (const [pose] of clip.frames) if (!sheet.has(pose)) missing.push(`${name}:${pose}`);
  }
  rec('sheet', 'every clip names a pose that exists', missing.length === 0,
      missing.join(', ') || `${Object.keys(Rusty.clips).length} clips, ${sheet.names.length} poses baked`);

  // Every pose needs its white-highlighted twin, because a bullet can land
  // in any of them. A missing one falls back silently to the unflashed pose,
  // which is a hit with no feedback at all.
  const noHit = sheet.names.filter(n => !n.endsWith('Hit') && !sheet.has(n + 'Hit'));
  rec('sheet', 'every pose has a hit frame baked beside it', noHit.length === 0,
      noHit.join(', ') || `${sheet.names.length / 2} poses, each with a twin`);

  // --------------------------------------------------------- the march ---
  // The fault this suite exists for. Not "the frames differ" - the LEGS have
  // to differ, and by enough to see.
  // The BOOTS, not the whole leg band: the rifle droops into the thigh rows
  // at rest, so a band that started at the hip was measuring the barrel and
  // reported the same 25px span for all six frames. The bottom two rows are
  // boot and nothing else.
  const legY0 = Rusty.anchor.y + 22, legY1 = Rusty.anchor.y + 24;
  const spans = [];
  for (let i = 1; i <= 6; i++) {
    const cols = inkRows(pixelsOf('march' + i), legY0, legY1);
    spans.push(cols.length ? Math.max(...cols) - Math.min(...cols) + 1 : 0);
  }
  const widest = Math.max(...spans), narrowest = Math.min(...spans);
  rec('march', 'the legs actually open and close across the cycle', widest - narrowest >= 3,
      `leg span runs ${narrowest}px to ${widest}px across the six frames (it was 10 to 10)`);

  const frameDiffs = [];
  for (let i = 1; i <= 6; i++) {
    const a = pixelsOf('march' + i), b = pixelsOf('march' + (i % 6 + 1));
    frameDiffs.push(differ(a, b));
  }
  rec('march', 'and no two frames of it are the same drawing', Math.min(...frameDiffs) > 12,
      `the smallest change between neighbouring frames is ${Math.min(...frameDiffs)} pixels`);

  // ---------------------------------------------------------- the tell ---
  // The rifle has to MOVE through the wind-up, or there is nothing to read.
  const tipOf = name => {
    const m = sheet.marks[name] && sheet.marks[name].muzzle;
    return m ? { x: m[0], y: m[1] } : null;
  };
  const rest = tipOf('stand'), ready = tipOf('aim');
  rec('tell', 'the rifle is down at rest and level to fire', rest && ready && rest.y - ready.y >= 4,
      rest && ready ? `the muzzle sits ${rest.y - ready.y}px lower when he is standing about` : 'no muzzle mark');

  const windY = ['wind1', 'wind2', 'wind3'].map(n => tipOf(n).y);
  const rising = windY.every((y, i) => i === 0 || y <= windY[i - 1]) && windY[0] > windY[2];
  rec('tell', 'and it comes up through the wind-up, never back down', rising,
      `muzzle rows ${rest.y} -> ${windY.join(' -> ')} -> ${ready.y}`);

  // The timer and the drawing are one number apart in two files. This is the
  // check that keeps them honest.
  const clipTicks = Rusty.clips.wind.frames.reduce((a, f) => a + f[1], 0);
  rec('tell', 'the wind-up lasts exactly as long as the clip that draws it',
      Math.abs(clipTicks / 60 - WIND) < 1e-9,
      `clip ${clipTicks} ticks, WIND ${Math.round(WIND * 60)} ticks`);

  // And it has to be long enough to be worth having. Twelve frames is about
  // the floor of human reaction; anything under it is decoration.
  rec('tell', 'and it is long enough to react to', clipTicks >= 18,
      `${clipTicks} ticks - ${(clipTicks / 60 * 190).toFixed(0)}px of running room at RUN`);

  // --------------------------------------------------------- the muzzle --
  // Measured against the drawing, not against a number typed next to it.
  const muzzleWhy = [];
  for (const name of ['aim', 'fire1', 'wind3']) {
    const px = pixelsOf(name), m = tipOf(name);
    // the brightest steel within three pixels of where the mark claims to be
    let found = false;
    for (let dy = -2; dy <= 2 && !found; dy++) for (let dx = -3; dx <= 1 && !found; dx++) {
      const X = m.x + dx, Y = m.y + dy;
      if (X < 0 || Y < 0 || X >= F.w || Y >= F.h) continue;
      if (px[(Y * F.w + X) * 4 + 3] > 8) found = true;
    }
    if (!found) muzzleWhy.push(`${name}: nothing drawn at ${m.x},${m.y}`);
  }
  rec('muzzle', 'the muzzle mark lands on the end of the drawn barrel', muzzleWhy.length === 0,
      muzzleWhy.join('; ') || 'aim, fire1 and wind3 all have steel under the mark');

  // -------------------------------------------------------- the palette --
  // The atlas may only contain colours this character declared, plus the
  // contour and the white of a hit. An invented colour means a drawing call
  // that bypassed the ramps, which is how a palette stops being a palette.
  const allowed = new Set(['#0a0c14', '#ffffff', '#241a12']);
  for (const r of Object.values(Rusty.palette)) {
    for (const k of ['dark', 'shade', 'mid', 'body', 'sheen', 'light', 'lit']) allowed.add(r[k]);
    const f = Pose.far(r);
    for (const k of ['dark', 'shade', 'mid', 'body', 'sheen', 'light', 'lit']) allowed.add(f[k]);
  }
  const seen = new Map();
  for (const name of sheet.names) {
    const px = pixelsOf(name);
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 250) continue;                        // edges and antialiasing
      const hex = '#' + [px[i], px[i + 1], px[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');
      seen.set(hex, (seen.get(hex) || 0) + 1);
    }
  }
  // Rim pixels are ramp colours by construction, so anything outside the set
  // that survives in quantity is a real stray.
  const stray = [...seen.entries()].filter(([hex, n]) => !allowed.has(hex) && n > 20);
  rec('palette', 'nothing is painted in a colour he did not declare', stray.length === 0,
      stray.map(([h, n]) => `${h} x${n}`).join(', ') || `${seen.size} colours, all of them his`);

  // ------------------------------------------------------- against him ---
  // He must lose to the hero. An enemy drawn brighter than the player is a
  // game that reads backwards, and it is the easiest mistake to make when a
  // character is designed on its own against a flat background.
  const luma = px => {
    let sum = 0, n = 0;
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 250) continue;
      sum += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]; n++;
    }
    return n ? sum / n : 0;
  };
  const hero = (() => {
    const c = document.createElement('canvas');
    c.width = Soldier.frame.w; c.height = Soldier.frame.h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(Soldier.sheet.canvas, Soldier.sheet.index.idle1 * Soldier.frame.w, 0,
                Soldier.frame.w, Soldier.frame.h, 0, 0, Soldier.frame.w, Soldier.frame.h);
    return luma(g.getImageData(0, 0, c.width, c.height).data);
  })();
  const mine = luma(pixelsOf('stand'));
  rec('contrast', 'he is quieter than the hero he is standing next to', mine < hero,
      `rusty ${mine.toFixed(1)} luma against the soldier's ${hero.toFixed(1)}`);

  // ------------------------------------------------------ the behaviour --
  // The tell has to survive contact with the simulation, not just the atlas.
  const wasState = state;
  reset();
  const e = enemies.find(x => x.kind === 't');
  enemies.length = 0; enemies.push(e);
  player.x = e.x - 90; player.y = e.y; player.vx = player.vy = 0; player.invuln = 999;
  let fireAtFrame = -1, windFrames = 0, clips = new Set();
  for (let i = 0; i < 400; i++) {
    const held = tick(1 / 60);
    draw();
    afterDraw(1 / 60, held);
    clips.add(e.anim.name);
    if (e.anim.name === 'wind') windFrames++;
    if (ebullets.length && fireAtFrame < 0) { fireAtFrame = i; break; }
  }
  rec('play', 'he winds himself up before every shot, in the running game',
      windFrames >= 18 && fireAtFrame > 0,
      `${windFrames} frames of wind-up, then a bullet at frame ${fireAtFrame}`);

  // Being shot has to interrupt it. A telegraph you cannot punish is a
  // telegraph with nothing on the other end of it.
  reset();
  const e2 = enemies.find(x => x.kind === 't');
  enemies.length = 0; enemies.push(e2);
  player.x = e2.x - 90; player.y = e2.y; player.invuln = 999;
  let interrupted = false;
  for (let i = 0; i < 400; i++) {
    const held = tick(1 / 60); draw(); afterDraw(1 / 60, held);
    if (e2.wind > 0 && !interrupted) {
      e2.hurt = 0.065; e2.hp--;            // a bullet lands mid-tell
      const h2 = tick(1 / 60); draw(); afterDraw(1 / 60, h2);
      interrupted = e2.anim.name === 'hurt';
      break;
    }
  }
  rec('play', 'and a bullet mid-tell staggers him out of it', interrupted,
      interrupted ? 'the hurt clip takes over from the wind-up' : 'he wound on through being shot');

  reset();
  state = wasState;

  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  console.log(`${out.length - failures.length}/${out.length} passed`);
  return { passed: out.length - failures.length, of: out.length, failures, lines };
}
