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
    // Corroded tin - a cold, dark oxide, and it is dark on purpose.
    //
    // The first version of this ramp was checked against the WALLPAPER,
    // which is not what he stands on, stands in front of, or is seen
    // against. Measured against a real frame instead, the floor and shelves
    // are 29,000 pixels of orange - body `#8d5c38` at luma 99.8, highlight
    // `#b4784a` at 129.4 - and he was painted inside nine luma and eleven
    // channel-counts of both. His highlight and the floor's highlight were
    // the same red to within two counts. At 1x the only parts of him that
    // read were the key ring, the rifle and his own contour; the body, cap,
    // head and legs merged into the boards.
    //
    // So he is a step and a half darker and a good deal less saturated than
    // the rust he started as. Body sits 36 luma under the floor and his
    // highlight 27 under the floor's, which is separation by VALUE - the
    // thing that survives being small, being moved, and being looked at out
    // of the corner of an eye. Hue alone could not save him here, because
    // the floor is orange too.
    rust:  ramp('#1f1410', '#35231c', '#5a3a2f', '#86604f', '#b08a78'),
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
  // The ranges below are MEASURED from Rusty.poses rather than remembered,
  // over the 21 living poses (the Hit twins carry the same numbers). Three
  // of them had drifted as the march and the wind-up were rebuilt and a
  // reviewer found the drift; then the corrected table I wrote from memory
  // was wrong in three further places, which is the argument for measuring
  // it. Anything unset on a pose is 0.
  //
  //   step   -3..3   where the near leg is in its stride
  //   bob    -1..1   body lift, so a march is not a slide
  //   lean   -1..3   torso shifted along the facing, for the wind and the shot
  //   lift    0..3   near boot raised off the floor, and the thigh shortened
  //   flift   0..3   the same for the far leg
  //   aim     0..1   how far the rifle has come up
  //   key     0..1   the key's rotation - TWO full turns per unit, measured:
  //                  BOW is indexed round(t*8)%4, so the four bow drawings
  //                  come round twice across 0..1. Said as one turn here
  //                  for three rounds and four reviews.
  //   kick    1..2   barrel driven back by the shot (on the two it is set on)
  //   shine   bool   the barrel caught bright, through the whole wind-up
  //   tilt   -2..1   head knocked off square, for the stagger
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
    leg(p, X + 6 - step, HIP, s.flift || 0, far(C.rust), far(C.steel), hit);
    leg(p, X + 6 + step, HIP, s.lift  || 0, C.rust, C.steel, hit);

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
    // THE TELL YOU CAN SEE ACROSS THE SCREEN (stage C, decision 7): while
    // he winds, the whole barrel goes bare bright tin. The wind-up used to
    // change a few pixels of a dark figure - the rifle coming level, the
    // key stepping round - and none of them stood out from the wall: the
    // same 16 pixels reach 3 : 1 in every pose he has. A bright barrel is
    // a dozen more, on exactly the part that is about to fire.
    const tin = s.shine ? C.steel.lit : C.steel.body;
    p.seg(bx, by, tipX, tipY, 2, tin);
    p.seg(bx, by - 1, tipX, tipY - 1, 1, hit ? HOT : (s.shine ? C.steel.lit : C.steel.light));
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

  // A leg: a thigh and a bare-steel boot, with the boot able to come OFF THE
  // GROUND by `lift` rows, the thigh shortening to let it.
  //
  // Round 1 had no lift at all. Both boots sat on the same two rows in all
  // six frames of the march and the stride was a scissor that opened and
  // shut - which is why the cycle had three silhouettes instead of six, and
  // why two of its frames were the same drawing. A walk is a foot leaving
  // the floor; everything else is a slide with tone on it.
  //
  // Drawn twice per frame in two different ramps, so a near/far pair that
  // drifts apart is the thing that makes a cycle look broken.
  function leg(p, x, y, lift, r, boot, hit) {
    const h = Math.max(1, 5 - lift);
    p.rect(x, y, 4, h, r.body);
    p.rect(x, y, 4, 1, hit ? HOT : r.light);
    if (h > 1) p.rect(x, y + 1, 1, h - 1, r.shade);     // the back edge, in shade
    p.rect(x, y + h, 4, 2, boot.body);
    p.rect(x, y + h, 4, 1, boot.sheen);
  }

  // The wind-up key, turning. `t` is 0..1 for one full revolution.
  //
  // The bow is a ring when it faces you and a bar when it is edge-on, and it
  // passes through both twice a turn. The first version derived the bow's
  // half-width from `1 + round(|cos| * 2)`, which has exactly TWO values -
  // and then the poses sampled it at points where it mostly returned the
  // same one. The whole telegraph contained about two pixels of rotation, on
  // its last frame, and the march's "one full turn per cycle" was two widths
  // alternating. A file whose header says in capitals that the key is the
  // tell was carrying a static gold ring about.
  //
  // So the bow is four explicit drawings and the pose picks one. Four,
  // because a bow has two-fold symmetry and a half-turn is all there is to
  // show: face, three-quarter, edge, three-quarter. Explicit, because at
  // three pixels of radius there is nothing for a formula to interpolate
  // between - it only ever rounds to the shapes below, and writing them down
  // is how you find out there are four of them and not two.
  // The two three-quarter positions are the SAME WIDTH, so what tells them
  // apart has to be tone: coming round you see the lit face of the bow,
  // going away you see its shaded back. The first version tried to do it
  // with a highlight pixel and could not - at rx 2 that pixel lands exactly
  // where the ring's own top already is, so the "lit" and "unlit"
  // three-quarters were byte-identical and the key oscillated between three
  // drawings instead of turning through four.
  const BOW = [
    { rx: 3, tone: 'body',  lit: true  },   // face on - the full ring, in the light
    { rx: 2, tone: 'body',  lit: true  },   // three-quarters, coming round
    { rx: 0, tone: 'body',  lit: false },   // edge on - a bar, and nothing to catch
    { rx: 2, tone: 'shade', lit: false },   // three-quarters, the back of it going away
  ];
  function key(p, x, y, t, hit) {
    const r = C.brass;
    p.rect(x + 2, y + 1, 4, 2, r.body);                 // the stem
    p.rect(x + 2, y + 1, 4, 1, hit ? HOT : r.light);
    const b = BOW[((R(t * 8) % 8) + 8) % 8 % 4];
    if (b.rx === 0) p.rect(x, y - 1, 1, 7, r[b.tone]);  // edge on
    else p.ring(x, y + 2, b.rx, 3, r[b.tone]);
    // A highlight on an edge-on ring is how a turning key becomes a
    // flickering one, so only the faces that have one get it.
    if (b.lit) p.px(x, y - 1, hit ? HOT : r.light);
  }

  // -------------------------------------------------------------- poses ----
  const poses = {};
  const add = (name, spec) => { poses[name] = spec; poses[name + 'Hit'] = Object.assign({}, spec, { hit: true }); };

  // --- standing about ----------------------------------------------------
  // Three frames, not one. A chasing soldier is CLAMPED at the end of his
  // patrol for most of any approach - the ranges on this level are 64 to
  // 284px against a 200px firing range - so "standing still" is most of
  // what you actually see him do, and round 1 drew it as a single frozen
  // image. A wind-up toy that is awake, aware of you and about to shoot
  // should not be a static picture; the key steps round and he breathes.
  add('stand',  { step: 0, bob:  0, aim: 0, key: 0 });
  add('stand2', { step: 0, bob: -1, aim: 0, key: 0.125 });
  add('stand3', { step: 0, bob:  0, aim: 0, key: 0.25 });

  // --- the march ---------------------------------------------------------
  // Six frames and six SILHOUETTES. Round 1 had six frames and three
  // outlines: `march3` and `march6` were byte-identical, and the two stride
  // pairs differed only in which 4x7 patch was painted down the far ramp.
  // The outline of the character was the same in both halves of the cycle,
  // which is a tone swap, not a walk.
  //
  // Now it is contact, push-off, passing - twice, mirrored. The trailing
  // foot leaves the floor on the push-off and is at its highest on the
  // passing frame, and at full stride the legs stand far enough apart for
  // the edge pass to put a contour between them. The body drops a row on
  // each contact and rides a row higher through the passing frames, which is
  // the difference between marching and being slid along.
  //
  // Two things this does NOT do, measured by the second review and written
  // here so the next character does not inherit the claim instead of the
  // behaviour. The daylight at full stride is ONE column of background, not
  // three - the two 4-wide legs sit two columns apart and the contour takes
  // one from each side. One is enough, because the contour exists at all,
  // which is what round 1 lacked. And on the two passing frames the lifted
  // boot is drawn BEHIND the planted thigh, because both legs are on the
  // same columns there: the lift is in the pose table and only partly on
  // the screen. That is correct for a far leg in a side view and wrong for
  // a near one, and sorting it out properly wants the two-bone solver in
  // `pose.js` that this character still does not use.
  //
  // The key is sampled at eighths so that consecutive frames land on
  // different bow drawings. At sixths it returned |cos| = 1, .5, .5, 1, .5,
  // .5 and agreed with itself on exactly the two frames that were already
  // identical.
  const MARCH = [
    { step:  3, bob:  0, lift: 0, flift: 0, key: 0     },  // contact
    { step:  2, bob: -1, lift: 0, flift: 2, key: 0.125 },  // far foot pushes off
    { step:  0, bob: -1, lift: 0, flift: 3, key: 0.25  },  // passing, far leg up
    { step: -3, bob:  0, lift: 0, flift: 0, key: 0.375 },  // contact, mirrored
    { step: -2, bob: -1, lift: 2, flift: 0, key: 0.5   },  // near foot pushes off
    { step:  0, bob: -1, lift: 3, flift: 0, key: 0.625 },  // passing, near leg up
  ];
  MARCH.forEach((m, i) => add('march' + (i + 1), Object.assign({ aim: 0 }, m)));

  // --- the wind-up: the tell ---------------------------------------------
  // SEVEN poses over twenty-one ticks, three ticks each.
  //
  // Round 1 spent the same twenty-one ticks on three poses, and the first of
  // them differed from standing about by twenty-seven pixels of barrel moved
  // one row - no change in the key, the legs, the cap or the head, and an
  // identical boot span. A third of the telegraph was a held frame with a
  // rounding error on it, so the readable warning was fourteen ticks, not
  // twenty-one.
  //
  // It opens with a PLANT now, which is the cheapest readable thing a body
  // can do: feet apart, weight down a row, a lean back away from the shot
  // he is about to take. That reads at a glance and it reads at the edge of
  // the screen, because it changes his outline rather than one line of
  // rifle. Then the key spins up and the rifle comes level over five more
  // frames, so the warning gets louder the closer it gets - which is the
  // shape a telegraph wants, and the opposite of what round 1 drew.
  // The key samples CONSECUTIVE eighths, which is the only way it turns.
  //
  // The first version of this table used .125 .375 .625 .875 .125 .375 .625
  // - the odd eighths only - and `BOW` is indexed `round(t*8) % 8 % 4`, so
  // all seven landed on indices 1 and 3. Those are the same bow drawing and
  // differ only in whether it catches the light. The entire twenty-one-tick
  // telegraph contained one 5px ring and a highlight pixel going on and off
  // every three ticks: exactly the flicker `key()`'s own comment forbids by
  // name, in the round that was convened to make the key turn. It ends
  // face-on, on the frame the shot leaves, so the last thing the player sees
  // before the bullet is the bow fully presented.
  //
  // And the last beat has to be a beat. The first version ran `aim` 0.90
  // into 1.00, which round to the same barrel row, so wind6 and wind7 were
  // one pixel apart and the final SIX ticks of the warning were a held
  // frame. Round 2 fixed round 1's dead frame at the front of this clip and
  // put a longer one at the back. He settles a pixel further forward on the
  // last frame now - committed, not merely still.
  add('wind1', { step: 2, bob:  1, lean: -1, aim: 0.05, key: 0.25,  lift: 0, flift: 0, shine: true });
  add('wind2', { step: 2, bob:  1, lean: -1, aim: 0.20, key: 0.375, shine: true });
  add('wind3', { step: 1, bob:  0, lean:  0, aim: 0.40, key: 0.5,   shine: true });
  add('wind4', { step: 1, bob:  0, lean:  1, aim: 0.60, key: 0.625, shine: true });
  add('wind5', { step: 0, bob: -1, lean:  1, aim: 0.78, key: 0.75,  shine: true });
  add('wind6', { step: 0, bob: -1, lean:  2, aim: 0.90, key: 0.875, shine: true });
  add('wind7', { step: 0, bob: -1, lean:  3, aim: 1.00, key: 1.0,   shine: true });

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
    idle:  { loop: true,  frames: [['stand', 22], ['stand2', 20], ['stand3', 22]] },
    march: { loop: true,  frames: MARCH.map((_, i) => ['march' + (i + 1), 7]) },
    // No loop and no `next`: a wind-up that could repeat is a wind-up the
    // player cannot time, which is the entire point of building it. Seven
    // frames at three ticks: the same 21 ticks WIND counts down, and the
    // suite asserts the two are equal, because they live one typed number
    // apart in two files.
    wind:  { loop: false, frames: Array.from({ length: 7 }, (_, i) => ['wind' + (i + 1), 3]) },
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
