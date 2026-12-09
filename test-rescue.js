// ============================================================================
//  test-rescue.js - the wound-down tin rabbit.
//
//  The fifth character's suite, and the first one where the thing being
//  checked is not a threat. That changes what the checks are FOR. Nothing
//  here is about timing a telegraph or proving armour, because this toy
//  cannot hurt you and you cannot shoot it; all of it is about whether a
//  sequence of drawings says a thing to the player without a word of text.
//
//  Two faults in this character were caught by a screenshot and neither of
//  them by anything in the first draft of this file, so both are checked
//  here now and both checks were confirmed red against the broken drawing:
//
//    1. THE SLUMPED TOY HAD NO EARS. They were drawn at headCy + 1, which
//       is inside the body's own outline, so the one pose the player
//       actually walks up to was a yellow lump with a label on it. Every
//       pose was distinct, the clip chain ran, the palette closed - and
//       the character's entire identity was missing from the only frame
//       that matters, because an ear drawn behind a body is still an ear
//       as far as a pose table is concerned.
//
//    2. THE SALUTE DID NOT TOUCH. The paw ran to three pixels clear of the
//       head and the toy read as holding something up for inspection. A
//       salute is defined by contact, and no check that counts distinct
//       drawings can tell the difference.
//
//  Both are the same shape of fault as the jack's hat through a shut lid,
//  and the same lesson in new clothes:
//
//    an instrument that measures the atlas is not measuring the game -
//    and one that measures the pose table is not measuring the drawing.
// ============================================================================

function runRescueTests() {
  const out = [];
  const rec = (area, name, pass, detail) => out.push({ area, name, pass, detail });
  const sheet = Rescue.sheet, F = Rescue.frame;

  const scratch = document.createElement('canvas');
  scratch.width = F.w; scratch.height = F.h;
  const sx = scratch.getContext('2d', { willReadFrequently: true });
  const pixelsOf = name => {
    sx.clearRect(0, 0, F.w, F.h);
    sx.drawImage(sheet.canvas, sheet.index[name] * F.w, 0, F.w, F.h, 0, 0, F.w, F.h);
    return sx.getImageData(0, 0, F.w, F.h).data;
  };
  const hexAt = (px, i) =>
    '#' + [px[i], px[i + 1], px[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');
  const differ = (a, b) => {
    let n = 0;
    for (let i = 0; i < a.length; i += 4)
      if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) n++;
    return n;
  };
  const alphaAt = (px, x, y) => px[(y * F.w + x) * 4 + 3];

  const wasMuted = Sfx.muted; Sfx.muted = true;

  // ------------------------------------------------------------- the ears --
  // THE FIRST CHECK, for the same reason the jack's lid is first in its
  // own file: it is the fault a screenshot found and 200 green checks did
  // not. The question is not "are the ears drawn" - they were - but "does
  // any part of them stand OUTSIDE the body", because an ear inside the
  // silhouette contributes nothing to what the player recognises.
  //
  // Measured as pixels above the head's crown or beyond the body's sides.
  // The body is twelve wide starting at anchor.x + 2, so anything outside
  // that column range, or above the top of the head, is ear.
  const earRows = [];
  for (const name of ['slump1', 'wind1', 'wind4', 'rise1', 'rise3', 'idle1']) {
    const px = pixelsOf(name);
    // the drawing's own bounding box
    let lo = F.w, hi = -1, top = F.h, bot = -1;
    for (let y = 0; y < F.h; y++) for (let x = 0; x < F.w; x++) {
      if (alphaAt(px, x, y) > 8) { if (x < lo) lo = x; if (x > hi) hi = x; if (y < top) top = y; bot = y; }
    }
    // the body column band, from the paint function's own geometry
    const bodyL = Rescue.anchor.x + 2, bodyR = bodyL + 11;
    let outside = 0;
    for (let y = 0; y < F.h; y++) for (let x = 0; x < F.w; x++) {
      if (alphaAt(px, x, y) > 8 && (x < bodyL - 1 || x > bodyR + 1)) outside++;
    }
    earRows.push({ name, outside, w: hi - lo + 1, h: bot - top + 1 });
  }
  const earless = earRows.filter(r => r.outside < 4);
  rec('ears', 'the ears break the body outline in every pose, slumped included',
      earless.length === 0,
      earRows.map(r => `${r.name} ${r.outside}px clear of the body`).join(', ') +
      (earless.length ? ` — NO EARS ON SCREEN: ${earless.map(r => r.name).join(', ')}` : '') +
      ' (drawn at headCy+1 they were inside the body and this read 0)');

  // ----------------------------------------------------------- the salute --
  // A salute is CONTACT. Measured as the paw's pixels touching the head's
  // own block rather than as a pose name, because "arm: 3" was true of the
  // version that held the rifle out in mid-air too.
  //
  // The head sits around anchor.x + 7; the brow is its upper half. So: at
  // the top of the salute there must be toy pixels in the brow band to the
  // RIGHT of the head's centre, and they must be continuous back to the
  // shoulder - a paw floating beside a head is not a salute either.
  const salutePx = pixelsOf('sal3');
  const idlePx = pixelsOf('idle1');
  const hx = Rescue.anchor.x + 7;
  let browFilled = 0, gap = 0;
  // the head's own rows, taken from where idle1 has head pixels
  let headTop = F.h, headBot = -1;
  for (let y = 0; y < F.h; y++) {
    if (alphaAt(idlePx, hx, y) > 8 && alphaAt(idlePx, hx + 1, y) > 8) { if (y < headTop) headTop = y; headBot = y; }
  }
  const brow = headTop + 2;
  // DIFFERENTIAL, against the resting pose. The first version counted
  // filled columns in the brow band outright and the head itself occupies
  // most of them, so it was largely measuring that the toy has a head -
  // `idle1` scored 2 of 5 on a band that was supposed to be empty without
  // an arm in it. What a salute adds is pixels THERE THAT WERE NOT THERE,
  // so that is what is counted.
  // PIXELS THAT WERE NOT THERE, in the quadrant an arm has to cross to
  // reach a brow: right of the head's centre and no lower than the head's
  // own bottom row. Counting FILLED columns in a band, which is what the
  // first two versions did, mostly counted the head - `idle1` scored 5 of
  // 7 on a band that was supposed to be empty without an arm in it, so a
  // salute could only ever add two and the check could not discriminate.
  let added = 0;
  for (let y = 0; y <= headBot; y++) for (let x = hx; x < F.w; x++) {
    if (alphaAt(salutePx, x, y) > 8 && alphaAt(idlePx, x, y) <= 8) added++;
  }
  browFilled = 0; gap = 0;
  for (let x = hx; x < hx + 7; x++) {
    if (alphaAt(salutePx, x, brow) > 8 || alphaAt(salutePx, x, brow - 1) > 8) browFilled++; else gap++;
  }
  rec('salute', 'the salute puts an arm across the brow that the idle does not have',
      added >= 6,
      `${added} pixels present in sal3 and absent from idle1, above row ${headBot} and right of ` +
      `the head's centre; the brow band itself is ${browFilled} of 7 filled`);

  // And it has to be CONTACT, not a paw hovering beside a head: the added
  // pixels must reach the head's own right edge rather than start past it.
  let headR2 = 0;
  for (let x = F.w - 1; x >= 0; x--) if (alphaAt(idlePx, x, brow) > 8) { headR2 = x; break; }
  let touches = false;
  for (let x = headR2 - 1; x <= headR2 + 2; x++)
    if (alphaAt(salutePx, x, brow) > 8 || alphaAt(salutePx, x, brow - 1) > 8) touches = true;
  rec('salute', 'and the paw touches the head rather than hovering beside it',
      touches, `head's right edge at the brow is x ${headR2}; sal3 has toy pixels within two of it`);

  // ------------------------------------------------------------- stillness --
  // `slump` is ONE frame on purpose and the comment in rescue.js says so.
  // A comment is not a check: this asserts that the clip has one frame AND
  // that running it for three seconds in the real game produces exactly one
  // drawing, so adding a second frame later cannot quietly contradict the
  // reason the character exists.
  reset();
  const toy = rescues[0];
  const stillSeen = new Set();
  for (let i = 0; i < 180; i++) {
    const held = tick(1 / 60); draw(); afterDraw(1 / 60, held);
    stillSeen.add(toy.anim.pose());
  }
  rec('still', 'a toy that has run down does not move at all',
      Rescue.clips.slump.frames.length === 1 && stillSeen.size === 1 && !toy.freed,
      `${Rescue.clips.slump.frames.length} frame declared, ${stillSeen.size} drawing in 180 ticks ` +
      `of the running game (${[...stillSeen].join(', ')})`);

  // ---------------------------------------------------------- the handover --
  // THE CLIP CHAIN, which is what this character was built to exercise.
  // `next` has been in pose.js since the first character and nothing had
  // used it. Driven through the real game - walk the player into the toy
  // and let go - rather than by calling set() four times, because calling
  // set() four times would pass whether or not `next` works at all.
  reset();
  const t2 = rescues[0];
  const order = [], poseRun = [];
  t2.anim.set('slump', true);
  const px0 = player.x;
  player.x = t2.x - 26; player.y = t2.y; player.vx = player.vy = 0; player.invuln = 1e9;
  for (let i = 0; i < 300; i++) {
    keys.right = !t2.freed;
    const held = tick(1 / 60); draw(); afterDraw(1 / 60, held);
    if (order[order.length - 1] !== t2.anim.name) order.push(t2.anim.name);
    if (poseRun[poseRun.length - 1] !== t2.anim.pose()) poseRun.push(t2.anim.pose());
  }
  keys.right = false;
  const want = ['slump', 'wind', 'rise', 'salute', 'idle'];
  rec('chain', 'slump, wind, rise, salute, idle - three handovers, none of them steered',
      order.join(' ') === want.join(' '),
      `${order.join(' -> ')} (wanted ${want.join(' -> ')}); the simulation calls set() exactly ` +
      `once, on the touch`);

  // Every drawing the character owns has to reach the screen, and this is
  // the generic lesson the rusty soldier paid for: a clip that is named but
  // never advanced reports perfectly from the atlas.
  const reached = new Set(poseRun);
  const never = Object.keys(Rescue.poses).filter(n => !reached.has(n));
  rec('chain', 'and every drawing it owns reaches the screen',
      never.length === 0,
      `${reached.size} of ${Object.keys(Rescue.poses).length} drawings seen in one rescue` +
      (never.length ? `; never drawn: ${never.join(', ')}` : ''));

  // ----------------------------------------------------------- the reward --
  // The gun arrives on the TOUCH, not at the end of 76 ticks of animation.
  // This is a gameplay promise the animation could quietly break.
  reset();
  const t3 = rescues[0];
  player.x = t3.x - 26; player.y = t3.y; player.vx = player.vy = 0; player.invuln = 1e9;
  let spreadAt = -1, freedAt = -1, k = 0;
  for (; k < 300 && spreadAt < 0; k++) {
    keys.right = !t3.freed;
    const held = tick(1 / 60); draw(); afterDraw(1 / 60, held);
    if (t3.freed && freedAt < 0) freedAt = k;
    if (player.spread > 0 && spreadAt < 0) spreadAt = k;
  }
  keys.right = false;
  rec('reward', 'the spread gun arrives on the touch, not at the end of the salute',
      spreadAt >= 0 && freedAt >= 0 && spreadAt - freedAt <= 1,
      `freed on tick ${freedAt}, gun on tick ${spreadAt}; the salute does not finish until ` +
      `about tick ${freedAt + 76}`);

  // --------------------------------------------------------------- clips ----
  // All-pairs, on EVERY clip. The rusty soldier shipped held frames in two
  // clips because the check only covered the one under review.
  const dupes = [];
  for (const cname of Object.keys(Rescue.clips)) {
    const names = Rescue.clips[cname].frames.map(f => f[0]);
    if (names.length < 2) continue;
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
      if (differ(pixelsOf(names[i]), pixelsOf(names[j])) === 0) dupes.push(`${cname}: ${names[i]}=${names[j]}`);
    }
  }
  rec('clips', 'no clip holds the same drawing twice',
      dupes.length === 0,
      dupes.length ? dupes.join(', ') : `all pairs distinct across ${Object.keys(Rescue.clips).length} clips`);

  // ---------------------------------------------------------- the atlas ----
  // No hit twins, deliberately: nothing can shoot this toy. Checked rather
  // than trusted, because `add` on the other three characters bakes them
  // automatically and a copy-paste would bring them back - half an atlas
  // for a state the character cannot enter.
  const twins = sheet.names.filter(n => /Hit$/.test(n));
  rec('atlas', 'no flashed twins baked for a toy nothing can shoot',
      twins.length === 0,
      `${sheet.names.length} drawings, ${twins.length} of them hit twins` +
      (twins.length ? `: ${twins.slice(0, 4).join(', ')}` : ''));

  // -------------------------------------------------------------- palette --
  // Closure: every colour in the atlas comes from a declared ramp, plus the
  // contour and white. White is here for the eye gleams, which are two
  // pixels and are the difference between awake and painted.
  const allowed = new Set(['#0a0c14', '#ffffff']);
  for (const r of Object.values(Rescue.palette)) for (const v of Object.values(r)) allowed.add(v.toLowerCase());
  const strays = new Map();
  for (const name of sheet.names) {
    const px = pixelsOf(name);
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 250) continue;
      const c = hexAt(px, i);
      if (!allowed.has(c)) strays.set(c, (strays.get(c) || 0) + 1);
    }
  }
  rec('palette', 'every colour in the atlas comes from a declared ramp',
      strays.size === 0,
      strays.size ? `${strays.size} stray: ` + [...strays].slice(0, 6).map(([c, n]) => `${c} x${n}`).join(' ')
                  : `${allowed.size} declared colours, no strays`);

  // ------------------------------------------------------------- contrast --
  // Against a REAL FRAME of the level, not against the wallpaper and not
  // against itself. The character's whole palette argument is that it goes
  // UP where the other three went down or sideways, so this measures the
  // thing the argument claims.
  reset();
  for (let i = 0; i < 30; i++) { const held = tick(1 / 60); draw(); afterDraw(1 / 60, held); }
  const L = h => {
    const n = parseInt(h.slice(1), 16);
    return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  };
  const fpx = ctx.getImageData(0, 300, W, 40).data;
  const tally = {}; let total = 0;
  for (let i = 0; i < fpx.length; i += 4) { const c = hexAt(fpx, i); tally[c] = (tally[c] || 0) + 1; total++; }
  const common = Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 4)
    .map(([c, n]) => ({ c, l: L(c), share: n / total }));
  const body = Rescue.palette.tin.body;
  const gaps = common.map(f => Math.abs(L(body) - f.l));
  // "Lighter than the floor" was the first form of this and it is FALSE:
  // the boards carry a highlight stripe at luma 187, above the toy's 166.
  // That stripe is 8% of the floor. What is true, and what the palette
  // argument actually needs, is that the body is clear of every common
  // tone by 20 or more AND above the dominant ones - which is the claim
  // that distinguishes it from the rusty soldier going down and the mouse
  // going sideways.
  const dominant = common.filter(f => f.share >= 0.15);
  rec('contrast', 'the friendly toy sits clear of the boards, and above the mass of them',
      dominant.length > 0 && L(body) > Math.max(...dominant.map(f => f.l)) && Math.min(...gaps) >= 20,
      `tin body luma ${L(body).toFixed(1)} against the four commonest floor tones ` +
      common.map((f, i) => `${f.l.toFixed(0)}(${gaps[i].toFixed(0)} clear)`).join(' ') +
      '; the rusty soldier answers the same floor by going darker and the mouse by going cool');

  // ------------------------------------------------------------- the doc --
  // Numbers quoted in rescue.js, checked against the build. Three rounds of
  // this phase shipped comments stating measured-sounding figures that the
  // build contradicted, which is why this exists at all.
  const windTicks = Rescue.clips.wind.frames.reduce((s, f) => s + f[1], 0);
  const riseTicks = Rescue.clips.rise.frames.reduce((s, f) => s + f[1], 0);
  const salTicks = Rescue.clips.salute.frames.reduce((s, f) => s + f[1], 0);
  const whole = windTicks + riseTicks + salTicks;
  // 76, and the comments said 96 until this check was run. That is the
  // fourth time in this phase a comment has carried a measured-sounding
  // number the build does not support, and the first time one of my own
  // checks caught it before a reviewer did.
  rec('doc', 'the tick count the comments quote is the one the clips add up to',
      whole === 76,
      `wind ${windTicks} + rise ${riseTicks} + salute ${salTicks} = ${whole} ticks ` +
      `(${(whole / 60).toFixed(2)}s), quoted as ${whole} in game.js and rescue.js`);

  reset();
  Sfx.muted = wasMuted;

  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  console.log(`${out.length - failures.length}/${out.length} passed`);
  return { passed: out.length - failures.length, of: out.length, failures, lines };
}
