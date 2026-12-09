// ============================================================================
//  mouse.js - the wind-up tin mouse, on the pose system.
//
//  The third character, and the first one built with the rusty soldier's
//  three rounds of lessons applied BEFORE a reviewer found them rather than
//  after. Those lessons, in the order they cost time:
//
//    1. The clip comes off SIMULATION state, never off a position delta or
//       anything `draw()` computes. A drawing that infers what the character
//       is doing will eventually infer wrong, and the frame it gets wrong is
//       the frame the player is reading.
//    2. Every clip gets an all-pairs identical-frame check, not just the one
//       that happens to be under review. Two of the soldier's clips shipped
//       with held frames in them because the check only covered the march.
//    3. A shape check is NORMALISED against its own bounding box. The
//       soldier's key check read absolute pixel positions, so a key carried
//       about by a leaning body scored as a key that turns, and it could not
//       fail. A check that cannot fail is worse than no check, because it is
//       evidence.
//    4. The palette is checked against a REAL FRAME of the level, not
//       against the wallpaper or against itself. The soldier was painted
//       inside nine luma of the floor he stands on.
//    5. Nothing in a comment that has not been measured.
//
//  THE HAUNCHES ARE THE TELL. It used to reach `charging` and simply move:
//  55px/s to 150px/s on the frame it saw you, with no warning drawing at
//  all - the same fault the soldier had, in its purest form, because a
//  charge that begins instantly cannot be dodged, only remembered. Now it
//  brakes, drops, coils, and launches, over eighteen ticks. The thing that
//  coils is its own body and the thing that spins up is the key on its
//  back, so the warning is the toy being a toy.
//
//  It is a 1950s lithographed tin mouse: a pressed shell, two iron road
//  wheels, small stamped ears, a wire tail, and a key between the
//  shoulders. Not a cartoon mouse - no gloves, no round black ears, no
//  waistcoat. The family resemblance to the hero is the key and the
//  stamped-tin construction, and that is the only resemblance it wants.
//
//  Loaded as a plain script after pose.js; exposes one global, `Mouse`.
// ============================================================================

const Mouse = (() => {
  'use strict';
  const ramp = Pose.ramp, far = Pose.far;
  const R = Math.round;

  // ----------------------------------------------------------- palette ----
  // Cool and PALE, which is a deliberate choice against the room rather
  // than a taste in mice.
  //
  // The floor and shelves are the largest thing on screen and they are
  // orange: body around luma 100, highlight around 129. The rusty soldier
  // solved that by going a step and a half DARKER. The mouse cannot also go
  // dark - two enemies separated from the floor in the same direction start
  // to read as the same object at a glance, and the mouse is the one that
  // moves fastest and so has the least time to be identified. So it goes
  // the other way: pale, cool, and desaturated, which puts it clear of the
  // floor by value in the opposite direction and clear of the soldier by
  // value as well.
  //
  // It still has to lose to the hero. His enamel is the most saturated red
  // on screen; this is grey with a lilac bias and no saturation to speak
  // of, so it is lighter than him without competing with him. The suite
  // measures all three against a real frame rather than trusting any of
  // that.
  const C = {
    // Lithographed tin, rubbed pale. Five steps, same as everyone.
    // Measured against a real frame, not chosen. The first version of this
    // ramp had `body` at luma 153.8 against the floor's highlight at 132.7
    // - a gap of 21, where the soldier's round-2 fix had to reach 36 to be
    // readable. Twenty-one luma is the kind of margin that looks fine in an
    // atlas viewer and disappears when the thing is twenty pixels wide and
    // crossing the boards at 150px/s. Body sits 44 above the floor's
    // highlight and 74 above its body now.
    tin:   ramp('#4a4458', '#6f6882', '#b3abc4', '#d3cde0', '#e9e6f2'),
    // The road wheels and the eye: dark iron, the one dark material on it,
    // so the wheels read as wheels against the pale shell at 1x. Without a
    // genuinely dark wheel the whole toy is one silhouette and the turning
    // is invisible, which is most of what says "wind-up" about it.
    iron:  ramp('#15131b', '#241f2c', '#3a3443', '#564e63', '#776d86'),
    // Its key. The same dull brass as the soldier's on purpose: one
    // material used across the cast reads as a manufacturer, and the key is
    // the thing that says these toys are kin.
    brass: ramp('#4a3813', '#6b521c', '#937327', '#bd9a3c', '#e2c56a'),
    // What is left of the printed detail - the inside of the ears and the
    // nose. A dab, not a coat: at twenty pixels wide a patch of colour
    // anywhere but the extremities reads as damage.
    paint: ramp('#4a1512', '#6b2019', '#8f3027', '#b25041', '#c87060'),
  };

  // Highlights go white on a hit, bodies do not. Phase 2 settled that and
  // measured it; baking a flashed twin of every pose keeps the promise that
  // a character costs one drawImage.
  const HOT = '#ffffff';

  const FRAME  = { w: 44, h: 28 };
  const BOX    = { w: 20, h: 12 };
  const ANCHOR = { x: 12, y: 12 };       // where the hitbox sits in the frame

  // ------------------------------------------------------------- paint ----
  // The ranges below are MEASURED from Mouse.poses by the suite, which
  // fails if this comment and the poses disagree. The soldier's equivalent
  // table drifted four ways across three rounds and then the correction I
  // wrote by hand was wrong in three further places, so this one is not
  // maintained by hand at all - `test-mouse.js` reads both and compares.
  //
  //   t       0..1   road-wheel rotation, one turn per unit
  //   crouch  0..2   how far the body is down on its wheels
  //   hunch   0..3   how far the haunches are up - THE TELL
  //   tail    0..4   wire tail, flat behind at 0, whipped up at 4
  //   ear     0..2   stamped ears, upright at 0, laid back at 2
  //   lean   -2..4   body shifted along the facing
  //   key     0..1   the key's rotation - TWO full turns per unit, measured:
  //                  BOW is indexed round(t*8)%4, so t steps the bow eight
  //                  times across 0..1 and the four drawings come round
  //                  twice. The wheel's identical-looking comment below is
  //                  correct at one turn, because that one is round(t*4)%4.
  //   hit    bool    the white frame of a bullet landing
  //   bare   bool    chassis only, no shell - see the body loop
  // The mouse's outline, one entry per column from the tail root to the
  // nose: [how far the back dips below the body's top line, how far the
  // belly rises above its bottom line]. Eighteen columns for a twenty-pixel
  // hitbox, which leaves a column of air at each end for the contour.
  //
  // It is a profile and not a set of shapes because the first version was a
  // set of shapes and read as a bus. A creature this small is its outline:
  // fat over the back legs, a dip at the waist, a wedge of head and a
  // single pixel of nose.
  // The offsets have to FIT. The first version of this table ran to [5, 2]
  // against a body only six rows tall, so `top` came out below `bot` and
  // those columns were skipped silently - the nose column and the tail root
  // among them. That is why the nose read as a detached red pixel and the
  // tail as a floating dash: the body they were supposed to be attached to
  // was not drawn there at all. The body is eight rows at rest now and
  // every column is clamped to draw at least one pixel.
  const PROFILE = [
    [3, 2], [2, 1], [1, 0], [0, 0], [0, 0], [0, 0],   // tail root into the haunch
    [0, 0], [0, 0], [1, 0], [1, 0], [1, 0], [2, 0],   // the back, dipping at the waist
    [2, 1], [3, 1], [3, 1], [4, 1], [4, 2], [5, 2],   // shoulder, head, snout, nose
  ];

  function paint(p, s, info) {
    const X = ANCHOR.x, Y = ANCHOR.y;
    const hit = !!s.hit;
    const crouch = s.crouch || 0, hunch = s.hunch || 0;
    const lean = s.lean || 0, ear = s.ear || 0, tail = s.tail || 0;

    // Rows, written down once. The floor is the bottom of the hitbox and
    // the wheels stand on it; everything else is measured off that, so a
    // pose cannot accidentally lift the toy off the ground.
    const FLOOR = Y + BOX.h;                    // the boards
    const AXLE  = FLOOR - 3;                    // wheel centres
    const topB  = Y + 3 + crouch - hunch;       // shell, over the haunches
    const topF  = Y + 3 + crouch;               // shell, over the shoulders

    // --- the tail, first: it is behind everything ------------------------
    // A wire tail, two segments so it can curve. At rest it trails along
    // the boards; braking whips it up. It is the cheapest large silhouette
    // change on the whole character, which is exactly what a tell wants -
    // the soldier's first wind-up frame moved twenty-seven pixels of barrel
    // and read as nothing at all.
    // The tail comes OUT OF the body, not near it. It used to start at the
    // body's first column on a row that column does not occupy, leaving a
    // visible gap and a tail that read as a separate mark on the floor.
    const tbX = X + 3 + lean, tbY = AXLE - 3;
    const midX = tbX - 4, midY = tbY - R(tail * 1.2);
    const tipX = tbX - 8, tipY = tbY - R(tail * 2.1);
    // Drawn in the DARK step, not the shade. A one-pixel wire in a mid tone
    // is the one part of this toy that has no body mass around it to hold
    // it up, and every mid grey in this palette sits within ten luma of the
    // orange floor - there is no mid tone that separates from those boards.
    // So the tail goes dark and reads as a line against them.
    p.seg(tbX, tbY, midX, midY, 1, C.tin.dark);
    p.seg(midX, midY, tipX, tipY, 1, C.tin.dark);
    p.px(tipX, tipY, hit ? HOT : C.tin.body);

    // --- the key, on its back -------------------------------------------
    // Anchored to the back the body actually draws, so the stem meets it.
    // Three rows up from a line the body no longer used left the key
    // hovering over the mouse with daylight under it.
    key(p, X + 8 + lean, Y + 1 + crouch - hunch - 1, s.key || 0, hit);

    // --- the body, column by column --------------------------------------
    // The first version of this drew the toy as two overlapping rounded
    // plates with a seam across them, and it did not read as a mouse: at
    // twenty pixels wide, on the floor, magnified, it read as a BUS. One
    // pale mass with a window strip, a head that merged into the shoulder,
    // and wheels that were drawn and then painted over by the shell they
    // were supposed to be carrying.
    //
    // So the silhouette is explicit now. PROFILE is the outline itself, one
    // entry per column from the tail root to the nose: how far the back
    // dips below the top line and how far the belly rises above the bottom
    // one. Written down rather than composed out of primitives, because the
    // shape of a small animal IS the drawing - there is no room at this size
    // for the shape to be a side effect of three overlapping ovals.
    // Eight rows at rest, between the top line and the wheel line. The
    // first version started the body at topF - three rows lower - which
    // left six rows for a profile that needed eight.
    const T = Y + 1 + crouch, B = AXLE - 1;
    const bx = X + 2 + lean;
    // `bare` draws the chassis without the shell over it, and it exists for
    // one check. The wheel check used to assert a typed minimum of iron
    // pixels, which closes the regression it was written for - the wheels
    // were once drawn and then painted over by this very loop - but it is a
    // proxy: a redraw can lose half a wheel and still clear the number, and
    // a shell that took an iron tone would keep the count up with no wheel
    // in it at all. Baking the same pose without the body gives the wheel AS
    // DRAWN, so the check becomes a ratio against the character's own
    // drawing instead of against a number somebody typed. A redraw moves
    // both sides of that, which is the whole point.
    for (let i = 0; i < PROFILE.length && !s.bare; i++) {
      // The haunch is what rises when it coils, so the arch is applied to
      // the rear columns and tapers out by the shoulder. That is the tell.
      const arch = i <= 6 ? hunch : i <= 9 ? R(hunch / 2) : 0;
      const bot = B - PROFILE[i][1];
      // Clamped to `bot`, so a column can be squeezed thin but never
      // vanishes. Skipping it instead is what detached the nose.
      const top = Math.min(Math.max(0, T + PROFILE[i][0] - arch), bot);
      p.rect(bx + i, top, 1, bot - top + 1, C.tin.body);
      p.px(bx + i, top, hit ? HOT : C.tin.light);           // lit along the back
      if (bot - top >= 3) p.px(bx + i, bot, C.tin.shade);   // and shaded underneath
    }

    // --- the road wheels -------------------------------------------------
    // Drawn AFTER the body, which is the whole reason they are visible.
    // Underneath it they were covered to the axle and the only thing left
    // showing was two dark smudges - the rotation check passed and nothing
    // on screen turned, which is the exact shape of fault this suite exists
    // to catch and did not, because it measured the atlas and not the eye.
    //
    // Far wheel first and down its own ramp, so where the two overlap the
    // division is a tone and not an outline.
    wheel(p, bx + 3, AXLE, (s.t || 0) + 0.5, far(C.iron), hit);
    wheel(p, bx + 12, AXLE, s.t || 0, C.iron, hit);

    // --- the ear ----------------------------------------------------------
    // ONE ear, on the near side, breaking the top line so it reads against
    // the background rather than against the toy. Two ears at this size are
    // four pixels of grey on grey. It lays back as the mouse winds up, which
    // is the second thing moving in the tell after the haunches.
    const earX = bx + 11 - ear, earY = Math.max(0, T + PROFILE[11][0] - 3);
    p.disc(earX, earY + 1, 2, C.tin.shade);
    p.px(earX, earY + 1, C.paint.shade);                    // the printed inner ear
    p.px(earX, earY - 1, hit ? HOT : C.tin.light);

    // --- the face ---------------------------------------------------------
    // The eye is one dark pixel and the nose is one red one. At this size
    // that is the entire face, and adding a mouth to the first version is
    // what gave it a radiator grille.
    const noseX = bx + PROFILE.length - 1, noseY = T + PROFILE[PROFILE.length - 1][0];
    p.px(bx + 14, T + PROFILE[14][0] + 1, C.iron.dark);     // the eye, printed on
    p.px(noseX, noseY, C.paint.body);                       // the nose

    // Where the thing that hurts you is, recorded as it is drawn so it can
    // never go stale against the art - the lesson that cost phase 2 three
    // rounds and phase 3 one.
    info.mark('snout', noseX + 1, noseY);
    info.mark('key', X + 6 + lean, topB - 3);
  }

  // --- the key ------------------------------------------------------------
  // FOUR bow drawings, and the two three-quarter positions are told apart
  // by TONE, not by a highlight pixel. The soldier's key tried the
  // highlight and it landed exactly where the ring's own top row already
  // was, so two of its four bows were the same drawing and the key
  // oscillated through three shapes instead of turning through four. Coming
  // round you see the lit face; going away you see the shaded back.
  const BOW = [
    { rx: 2, tone: 'body',  lit: true  },   // face on
    { rx: 1, tone: 'body',  lit: true  },   // three-quarters, coming round
    { rx: 0, tone: 'body',  lit: false },   // edge on - a bar
    { rx: 1, tone: 'shade', lit: false },   // three-quarters, going away
  ];
  function key(p, x, y, t, hit) {
    const r = C.brass;
    p.rect(x, y + 2, 2, 3, r.body);                      // the stem
    p.px(x, y + 2, hit ? HOT : r.light);
    const b = BOW[((R(t * 8) % 8) + 8) % 8 % 4];
    if (b.rx === 0) p.rect(x, y - 1, 1, 4, r[b.tone]);
    else p.ring(x, y + 1, b.rx, 2, r[b.tone]);
    if (b.lit) p.px(x, y - 1, hit ? HOT : r.light);
  }

  // --- a road wheel -------------------------------------------------------
  // Four spoke drawings on consecutive quarters, so consecutive frames can
  // never land on the same one. The soldier's key sampled the odd eighths
  // of an eight-step table and aliased onto two of its four drawings; this
  // samples quarters of a four-step table, which cannot alias.
  const SPOKE = [
    [[0, -2], [0, 2]],      // upright
    [[-1, -1], [1, 1]],     // quarter past
    [[-2, 0], [2, 0]],      // across
    [[1, -1], [-1, 1]],     // quarter to
  ];
  function wheel(p, cx, cy, t, r, hit) {
    p.disc(cx, cy, 2, r.body);
    const s = SPOKE[((R(t * 4) % 4) + 4) % 4];
    p.seg(cx + s[0][0], cy + s[0][1], cx + s[1][0], cy + s[1][1], 1,
          hit ? HOT : r.light);
    p.px(cx, cy, r.dark);                                // the hub
  }

  // -------------------------------------------------------------- poses ----
  const poses = {};
  const add = (name, spec) => {
    poses[name] = spec;
    poses[name + 'Hit'] = Object.assign({}, spec, { hit: true });
  };

  // --- the trot: patrolling --------------------------------------------
  // Four frames, four wheel positions, and the body drops a row on the
  // alternate ones. Without that drop it is a drawing being slid along the
  // floor, which is what the soldier's first march was.
  add('trot1', { t: 0,    crouch: 0, tail: 1, key: 0,     lean: 0 });
  add('trot2', { t: 0.25, crouch: 1, tail: 2, key: 0.125, lean: 0 });
  add('trot3', { t: 0.5,  crouch: 0, tail: 1, key: 0.25,  lean: 1 });
  add('trot4', { t: 0.75, crouch: 1, tail: 0, key: 0.375, lean: 0 });

  // --- the gather: THE TELL --------------------------------------------
  // Eighteen ticks, six poses, three ticks each - and the suite asserts
  // that total against `GATHER` in game.js, because a tell whose drawing
  // and whose timer disagree is worse than no tell: the player learns the
  // picture and the picture lies.
  //
  // Why eighteen and not the soldier's twenty-one: a charge is a threat you
  // answer by not being there, and the mouse still has to cross the gap
  // after it launches, so the player's window is the gather PLUS the
  // travel. The soldier's bullet arrives in three ticks from any range, so
  // all of his warning has to be in the wind-up. Eighteen ticks is 300ms
  // against roughly 200ms of human reaction, with the travel on top.
  //
  // The shape is brake, coil, launch. Frame one is a hard stop with the
  // tail whipped up, which changes the outline immediately rather than a
  // frame and a half later - the soldier's first wind-up frame moved
  // twenty-seven pixels of barrel and the readable warning was fourteen of
  // its twenty-one ticks. Then the haunches come up and stay up while the
  // lean swings from -2 through to +3, so every frame differs from its
  // neighbour and the last beat is a launch rather than a held picture.
  add('gather1', { t: 0,     crouch: 2, hunch: 0, tail: 3, ear: 1, lean: -2, key: 0.25  });
  add('gather2', { t: 0.125, crouch: 2, hunch: 1, tail: 4, ear: 2, lean: -2, key: 0.375 });
  add('gather3', { t: 0.25,  crouch: 2, hunch: 2, tail: 4, ear: 2, lean: -1, key: 0.5   });
  add('gather4', { t: 0.375, crouch: 2, hunch: 3, tail: 3, ear: 2, lean:  0, key: 0.625 });
  add('gather5', { t: 0.5,   crouch: 2, hunch: 3, tail: 2, ear: 2, lean:  1, key: 0.75  });
  add('gather6', { t: 0.625, crouch: 1, hunch: 3, tail: 1, ear: 2, lean:  3, key: 1.0   });

  // --- the charge -------------------------------------------------------
  // Stretched out, ears flat, tail streaming. Two body positions over four
  // frames and four wheel positions, which gives four distinct drawings
  // with the wheels doing the work - said plainly rather than claimed as
  // four silhouettes, because it is two. At this speed the wheels are what
  // the eye has time to read.
  // Four frames and four BODIES. The first version repeated the body on
  // frames one and three and let the wheels carry the difference, which
  // measured four pixels apart - because the near and far wheels simply
  // swapped spoke drawings and the two cancelled. Exactly the soldier's
  // march fault: a tone swap inside one outline is not a second frame. It
  // surges now, which is what a toy driven by a spring does.
  add('charge1', { t: 0,    crouch: 1, hunch: 1, tail: 0, ear: 2, lean: 3 });
  add('charge2', { t: 0.25, crouch: 0, hunch: 2, tail: 1, ear: 2, lean: 4 });
  add('charge3', { t: 0.5,  crouch: 0, hunch: 3, tail: 0, ear: 2, lean: 4 });
  add('charge4', { t: 0.75, crouch: 1, hunch: 2, tail: 1, ear: 2, lean: 3 });

  // --- the over-run ------------------------------------------------------
  // It commits to the charge, so when the charge ends it has to stop, and
  // a wind-up toy stops by running out rather than by deciding to. Wheels
  // slowing, body settling, ears coming back up. This is also the window
  // the player gets for a free hit, which is the counterplay the tell is
  // there to offer: without it, telegraphing the charge would make the
  // mouse readable without making it answerable.
  add('spent1', { t: 0.9,  crouch: 0, hunch: 1, tail: 2, ear: 1, lean:  2, key: 0.5  });
  add('spent2', { t: 0.95, crouch: 1, hunch: 0, tail: 3, ear: 0, lean:  0, key: 0.75 });
  add('spent3', { t: 1.0,  crouch: 2, hunch: 0, tail: 2, ear: 0, lean: -1, key: 0    });

  // -------------------------------------------------------------- clips ----
  const clips = {
    trot:   { loop: true,  frames: [['trot1', 6], ['trot2', 6], ['trot3', 6], ['trot4', 6]] },
    // No loop and no `next`, for the reason the soldier's wind-up has
    // neither: a tell that could repeat is a tell the player cannot time.
    gather: { loop: false, frames: Array.from({ length: 6 }, (_, i) => ['gather' + (i + 1), 3]) },
    charge: { loop: true,  frames: [['charge1', 4], ['charge2', 4], ['charge3', 4], ['charge4', 4]] },
    // No `next`. It held `next: 'trot'` and the clip then finished ONE TICK
    // before the timer did, so for one frame of every over-run the drawing
    // said trotting while the simulation said helpless - which the suite
    // caught as "timers say spent, wearing trot". A clip whose length is
    // governed by a timer should hold its last pose and let the timer do the
    // switching, rather than race it.
    spent:  { loop: false, frames: [['spent1', 5], ['spent2', 6], ['spent3', 7]] },
  };

  const clipList = [
    { key: 'trot',   label: 'Trotting' },
    { key: 'gather', label: 'Gathering (the tell)' },
    { key: 'charge', label: 'Charging' },
    { key: 'spent',  label: 'Over-run' },
  ];

  const def = {
    frame: FRAME, box: BOX, anchor: ANCHOR, poses, paint,
    // Brass is left out of the rim pass for the reason it is on the other
    // two characters: a bow one pixel thick is almost all edge, and any rim
    // at all turns dull brass into gold.
    edge: { up: Pose.rimMap(C, ['brass']), contour: '#0a0c14' },
  };
  const sheet = new Pose.Sheet(def);
  def.bake = extra => new Pose.Sheet(Object.assign({}, def, { poses: extra }));

  return { sheet, def, clips, clipList, poses, palette: C,
           frame: FRAME, box: BOX, anchor: ANCHOR };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Mouse;
