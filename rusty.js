// ============================================================================
//  rusty.js - the rusty tin soldier, on the pose system.
//
//  The first character after the hero, and the first test of whether phase
//  1's system actually carries. Everything generic lives in pose.js; this
//  file is a palette, a set of poses, one paint function and a clip table,
//  which is the whole claim phase 1 made.
//
//  He is the hero's older cousin, left somewhere damp. Same manufacture -
//  stamped tin, a key between the shoulder blades - but the enamel has gone
//  and what is underneath has gone orange. That is the entire design: you
//  should be able to see what he used to be.
//
//  THE KEY IS THE TELL. He used to fire on the frame he saw you, which is
//  the one thing a ranged enemy must never do. Now he winds himself first,
//  and the thing that winds is the key on his back - so the warning is not
//  a flashing light bolted onto a toy, it is the toy doing the only thing
//  this game's toys do. Twenty-one frames of it.
//
//  Loaded as a plain script after pose.js; exposes one global, `Rusty`.
// ============================================================================

const Rusty = (() => {
  'use strict';
  const ramp = Pose.ramp, far = Pose.far;
  const R = Math.round;
  const TAU = Math.PI * 2;

  // ----------------------------------------------------------- palette ----
  // Five steps per material, same as the hero, and deliberately NOT his
  // colours. He is what the hero would look like if nobody had wound him for
  // a few years: the red enamel survives only in the places a toy does not
  // get handled, and everywhere else is oxide.
  //
  // The rust ramp is warm and low-contrast on purpose. He has to lose to the
  // hero on every frame they share - the player's eye belongs on the red
  // soldier, and an enemy that out-contrasts the player is a game that reads
  // backwards.
  const C = {
    // Corroded tin. The body colour sits a touch darker than the room's
    // wallpaper stripe so he never disappears into it, which is the one
    // thing this ramp has to do.
    rust:  ramp('#3a2015', '#5a3321', '#8a5134', '#b4734c', '#d79d74'),
    // What is left of the old paint - a drab, dirty red, three shades off
    // the hero's enamel. Flakes of it only, on the cap band and the chest.
    paint: ramp('#4a1512', '#6b2019', '#8f3027', '#b25041', '#c87060'),
    // Bare steel where the rust has flaked away entirely: the barrel, the
    // boot caps, the one bright thing on him.
    steel: ramp('#262c37', '#3b4252', '#5c6578', '#8a93a6', '#c6cedc'),
    // His key. Duller than the hero's brass, because it is the same brass
    // with forty years on it - and it still has to read, because it is the
    // tell.
    brass: ramp('#4a3813', '#6b521c', '#937327', '#bd9a3c', '#e2c56a'),
    // A painted face, flaked. Flatter than the hero's: he has lost most of
    // his highlight, which is most of what makes a face look alive.
    face:  ramp('#6b4e38', '#8d684c', '#ab8365', '#c4a083', '#dcc0a6'),
  };

  // The hit flash takes the HIGHLIGHTS, not the body - the rule phase 2
  // settled on and measured. Baked rather than composited: a flashed copy of
  // every pose costs one more column in an atlas nobody will ever notice the
  // size of, and keeps the promise that a frame is one drawImage.
  const HOT = '#ffffff';

  const FRAME  = { w: 48, h: 40 };
  const BOX    = { w: 16, h: 24 };
  const ANCHOR = { x: 14, y: 8 };        // where the hitbox sits in the frame

  // ------------------------------------------------------------- paint ----
  // One function, every pose. The spec is a handful of numbers and the
  // drawing is the same drawing throughout - which is the point of a rig: a
  // pose that can only be reached by a different set of drawing calls is a
  // second character wearing the first one's name.
  //
  //   step   -2..2   where the near leg is in its stride
  //   bob    -1..0   body lift, so a march is not a slide
  //   lean   -1..2   torso shifted along the facing, for the wind and the shot
  //   aim     0..1   how far the rifle has come up
  //   key     0..1   the wind-up key's rotation, one full turn per cycle
  //   kick    0..2   barrel driven back by the shot
  //   tilt   -2..2   head knocked off square, for the stagger
  //   hit    bool    the white frame of a bullet landing
  function paint(p, s, info) {
    const X = ANCHOR.x, Y = ANCHOR.y;
    const hit = !!s.hit;
    const bob = s.bob || 0, lean = s.lean || 0, tilt = s.tilt || 0;
    const step = s.step || 0, aim = s.aim || 0, kick = s.kick || 0;

    // Rows, from the top of the hitbox. Written down once because four
    // separate drawings that each guess where the waist is will disagree by
    // a pixel and the disagreement is what reads as a wobble.
    //
    // The first cut of this gave him a nine-row torso over a six-row pair of
    // legs tucked under it, and the result was a barrel with a head on it:
    // the march cycle was six frames of a drawing that did not change. Legs
    // that have to carry a walk need to be a third of the body and they need
    // daylight between them, so the torso lost a row and the legs took the
    // bottom seven.
    const CAP = Y + bob, HEAD = Y + 4 + bob, TORSO = Y + 9 + bob, HIP = Y + 17;

    // --- the key, first: it is BEHIND him -----------------------------
    // Stem out of the back, bow turning on it. Seen from the side a bow
    // alternates between its face and its edge once a half-turn, which is
    // what sells rotation at a size with no room for perspective.
    key(p, X + lean, TORSO + 3, s.key || 0, hit);

    // --- legs ----------------------------------------------------------
    // Both legs hang off the SAME centre and swing opposite ways, so the
    // stride is symmetric and the passing position is the two of them
    // squarely on top of each other. The first cut hung them off centres
    // four apart - exactly one leg width - which meant a backward stride of
    // two landed them on the same column and silently merged them into one
    // leg. Half the cycle was a man with one leg and nobody could see it,
    // because the frames either side of it were fine.
    //
    // The far leg is painted down its own ramp, so where they overlap the
    // division between them is a tone rather than an outline.
    leg(p, X + 6 - step, HIP, far(C.rust), far(C.steel), hit);
    leg(p, X + 6 + step, HIP, C.rust, C.steel, hit);

    // --- torso ----------------------------------------------------------
    // A stamped can with a seam round it and two brass buttons. The buttons
    // are the same brass as the key on purpose: one material used twice
    // reads as a manufacturer, two materials used once read as clutter.
    p.round(X + 3 + lean, TORSO, 11, 8, C.rust, true);
    if (hit) p.rect(X + 4 + lean, TORSO, 9, 1, HOT);
    p.rect(X + 3 + lean, TORSO + 5, 11, 1, C.rust.shade);     // the waist seam
    // What is left of the old paint: a collar band, not a stain. The first
    // version put a red patch in the middle of his chest, which at this size
    // reads as a wound rather than as a uniform.
    p.rect(X + 4 + lean, TORSO, 9, 1, C.paint.body);
    p.px(X + 10 + lean, TORSO + 2, C.brass.light);
    p.px(X + 10 + lean, TORSO + 4, C.brass.body);

    // --- arms and the rifle ---------------------------------------------
    // The rifle DROOPS at rest and comes level to fire, which is the whole
    // tell in one number: at aim 0 the muzzle sits five rows below the
    // breech, at aim 1 it is dead level. A rifle already pointing at you
    // while he stands about is a rifle that tells you nothing when he
    // decides to use it.
    const bx = X + 9 + lean - kick, by = TORSO + 3;
    const tipX = bx + 12, tipY = by + R((1 - aim) * 5);
    p.seg(bx, by, tipX, tipY, 2, C.steel.body);
    p.seg(bx, by - 1, tipX, tipY - 1, 1, hit ? HOT : C.steel.light);
    p.rect(bx - 3, by - 1, 4, 3, C.rust.dark);                // the stock
    // Both hands on it, in a darker rust so they read as hands and not as
    // more arm. Without these the barrel grew straight out of his chest.
    const gx = R(bx + (tipX - bx) * 0.45), gy = R(by + (tipY - by) * 0.45);
    p.limb(X + 6 + lean, TORSO + 2, gx, gy, 2, far(C.rust));
    p.rect(gx - 1, gy - 1, 2, 2, far(C.rust).dark);
    p.limb(X + 9 + lean, TORSO + 3, bx + 1, by + 1, 2, C.rust);
    p.rect(bx, by, 2, 2, C.rust.dark);
    // Where a muzzle flash belongs, recorded as it is drawn so it can never
    // go stale against the art - the lesson that cost phase 2 three rounds.
    info.mark('muzzle', tipX, tipY);

    // --- head and cap -----------------------------------------------------
    // Eight wide against the torso's eleven, so he has shoulders. A head the
    // same width as the body is the other half of why the first cut read as
    // a barrel.
    p.round(X + 5 + lean + tilt, HEAD, 8, 5, C.face, true);
    if (hit) p.rect(X + 6 + lean + tilt, HEAD, 6, 1, HOT);
    // One eye, facing right. Two eyes on a head in profile is the commonest
    // way a toy stops reading as a toy and starts reading as a doll, and a
    // doll is a different game.
    p.px(X + 10 + lean + tilt, HEAD + 2, '#241a12');
    // A plain rounded cap with a band and a brim. No peak, no badge, no
    // device of any kind - he is a toy from a biscuit tin, not an officer of
    // anything, and every character in this game stays that way.
    p.round(X + 4 + lean + tilt, CAP, 10, 3, C.rust, true);
    p.rect(X + 3 + lean + tilt, CAP + 3, 12, 1, C.paint.shade);
    if (hit) p.rect(X + 5 + lean + tilt, CAP, 8, 1, HOT);
  }

  // A leg: a thigh and a bare-steel boot. Separated out because it is drawn
  // twice per frame in two different ramps, and a near/far pair that drifts
  // apart is the thing that makes a walk cycle look broken.
  function leg(p, x, y, r, boot, hit) {
    p.rect(x, y, 4, 5, r.body);
    p.rect(x, y, 4, 1, hit ? HOT : r.light);
    p.rect(x, y + 1, 1, 4, r.shade);                // the back edge, in shade
    p.rect(x, y + 5, 4, 2, boot.body);
    p.rect(x, y + 5, 4, 1, boot.sheen);
  }

  // The wind-up key, turning. `t` is 0..1 for one full revolution.
  //
  // The bow is a ring when it faces you and a line when it is edge-on, and
  // it passes through both twice a turn. Drawing it as a ring whose width
  // follows |cos| is the whole trick - there is no room at this size for
  // anything that is actually perspective, and the eye reads the width
  // change as rotation without being asked to.
  function key(p, x, y, t, hit) {
    const r = C.brass;
    p.rect(x + 2, y + 1, 4, 2, r.body);                 // the stem
    p.rect(x + 2, y + 1, 4, 1, hit ? HOT : r.light);
    const open = Math.abs(Math.cos(t * TAU));
    const rx = 1 + R(open * 2);
    p.ring(x, y + 2, rx, 3, r.body);
    // The bow catches the light along its top as it comes round. Below
    // about a third open there is no face left to catch it, and a highlight
    // on an edge-on ring is how a turning key turns into a flickering one.
    if (open > 0.35) p.px(x, y - 1, hit ? HOT : r.light);
  }

  // -------------------------------------------------------------- poses ----
  const poses = {};
  const add = (name, spec) => { poses[name] = spec; poses[name + 'Hit'] = Object.assign({}, spec, { hit: true }); };

  add('stand', { step: 0, bob: 0, aim: 0, key: 0 });

  // --- the march ---------------------------------------------------------
  // Six frames. Hand-authored rather than sampled off a sine, because at
  // six pixels of leg there are only three distinguishable positions and a
  // curve just rounds two of them to the same one.
  //
  // The body lifts a pixel while the legs are crossing and sits back down
  // on the stride, which is the difference between marching and sliding.
  // The key turns a sixth of a revolution per frame, so a wound toy is
  // visibly running down even when it is doing nothing else.
  const MARCH = [
    { step:  2, bob:  0 },
    { step:  1, bob: -1 },
    { step:  0, bob: -1 },
    { step: -2, bob:  0 },
    { step: -1, bob: -1 },
    { step:  0, bob: -1 },
  ];
  MARCH.forEach((m, i) => add('march' + (i + 1), Object.assign({ aim: 0, key: i / MARCH.length }, m)));

  // --- the wind-up: the tell ---------------------------------------------
  // Three poses over twenty-one ticks. He plants, the key spins up, he
  // leans back into it and the rifle comes level. By the last frame the
  // barrel is where the bullet will leave from, so the thing that warns you
  // and the thing that shoots you are the same object - the player learns
  // one shape, not two.
  add('wind1', { step: 0, bob:  0, lean: 0, aim: 0.15, key: 0.10 });
  add('wind2', { step: 0, bob: -1, lean: 1, aim: 0.55, key: 0.45 });
  add('wind3', { step: 0, bob: -1, lean: 2, aim: 0.90, key: 0.80 });

  add('aim',    { step: 0, bob: -1, lean: 2, aim: 1, key: 0 });
  add('fire1',  { step: 0, bob: -1, lean: 1, aim: 1, key: 0, kick: 2 });
  add('fire2',  { step: 0, bob: -1, lean: 2, aim: 1, key: 0, kick: 1 });

  // --- the stagger --------------------------------------------------------
  // He has 2hp, so this is the commonest thing the player ever sees happen
  // to a toy, and until now it was a white flicker and a two-pixel nudge.
  // The head goes off square and comes back: a tin head on a tin neck does
  // not deform, it rings.
  add('hurt1', { step: 0, bob:  0, lean: -1, aim: 0.6, key: 0, tilt: -2 });
  add('hurt2', { step: 0, bob: -1, lean:  0, aim: 0.8, key: 0, tilt:  1 });

  // -------------------------------------------------------------- clips ----
  const clips = {
    idle:  { loop: true,  frames: [['stand', 30]] },
    march: { loop: true,  frames: MARCH.map((_, i) => ['march' + (i + 1), 7]) },
    // No loop and no `next`: a wind-up that could repeat is a wind-up the
    // player cannot time, which is the entire point of building it.
    wind:  { loop: false, frames: [['wind1', 7], ['wind2', 7], ['wind3', 7]] },
    shoot: { loop: false, next: 'idle', frames: [['fire1', 3], ['fire2', 4], ['aim', 8]] },
    hurt:  { loop: false, next: 'idle', frames: [['hurt1', 4], ['hurt2', 5]] },
  };

  const clipList = [
    { key: 'idle',  label: 'Idle' },
    { key: 'march', label: 'March' },
    { key: 'wind',  label: 'Winding up (the tell)' },
    { key: 'shoot', label: 'Firing' },
    { key: 'hurt',  label: 'Hit' },
  ];

  const def = {
    frame: FRAME, box: BOX, anchor: ANCHOR, poses, paint,
    // Same treatment as the hero: each edge pixel steps one place UP ITS OWN
    // ramp, never toward a lamp colour. His brass is left out for the reason
    // the hero's is - a bow one pixel thick is almost all edge, and any rim
    // at all turns dull brass into gold.
    edge: { up: Pose.rimMap(C, ['brass']), contour: '#0a0c14' },
  };
  const sheet = new Pose.Sheet(def);
  def.bake = extra => new Pose.Sheet(Object.assign({}, def, { poses: extra }));

  return { sheet, def, clips, clipList, poses, palette: C,
           frame: FRAME, box: BOX, anchor: ANCHOR };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Rusty;
