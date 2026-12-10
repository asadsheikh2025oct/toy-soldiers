// ============================================================================
//  jack.js - the jack-in-the-box, on the pose system.
//
//  The fourth character, and the first one that had NO WARNING AT ALL. The
//  mouse at least moved before it hit you; this thing sat shut and safe,
//  and then on one frame a head was out and a quarter of your wind was
//  gone. The whole of its tell was a sound effect.
//
//  So the lid judders. Twenty-one ticks of it, three rising knocks, the
//  crank turning and the crate shivering on the boards - and the BOX STAYS
//  EMPTY throughout. Not shut: the lid knocks to 6 of its 7 and stands
//  taller than the crate at the top of the third knock, which is most of
//  why the tell is readable at all. What holds until the knocking stops is
//  that there is nothing out of the box yet.
//
//  WHAT THE ARMOUR ACTUALLY BUYS, measured rather than asserted. It is not
//  "distance rather than damage"; that sentence was in three files and the
//  fifth review killed it with thirty-two runs across seven distances and
//  four reaction delays. Holding the fire button killed the jack in all
//  thirty-two and denied it its shot more often than running away did,
//  because the armour ends 37 ticks before the shot does and three hits fit
//  in that window at any range the thing can trigger from.
//
//  What it buys is this: THE JACK IS THE ONLY TOY IN THE CAST WHOSE
//  TELEGRAPH CANNOT BE PRE-EMPTED. The rusty soldier can be killed while he
//  is standing idle; the mouse can be killed mid-patrol, before it ever
//  coils. This one cannot be touched until it has shown you the knock. That
//  is a real and distinct contribution and it is not a claim about
//  distance - whether backing off should ALSO be the better answer is a
//  question about `e.cool`, and it belongs to phase 5.
//
//  Round 4 made the same kind of mistake about the mouse and the fourth
//  review took it apart. Three rounds running now, a comment in this
//  project has stated something measured-sounding that the build refutes.
//
//  WHAT IT IS. A lithographed tin crate with a brass crank, and a tin ball
//  on a steel spring wearing a two-pointed jester cap with bobbles. A
//  clown toy, drawn as a toy: dot eyes, a painted grin, no face modelling,
//  nothing that reads as a person. There is deliberately no cap with a
//  peak, no band, no badge, no insignia of any kind on this character or
//  its crate - the same hard line the hero is drawn to, and it applies to
//  every toy in the cast.
//
//  THE VALUE PROBLEM, and why this one is two materials. The floor is
//  orange and it is the largest thing on screen. The rusty soldier
//  separated from it by going dark; the mouse could not also go dark
//  without the two of them reading as one object, so it went pale. There
//  is no third direction in value, so the jack goes BOTH: the crate is
//  dark blue and recedes, and the head is pale cream and pops. The crate
//  is the part that is furniture and the head is the part that shoots you,
//  so the separation lands where the player's attention needs to be.
//
//  Measured on a real frame rather than asserted: crate body 32.0 luma,
//  head 184.8, with the wallpaper between them at 55 to 88 and the floor at
//  84 to 133. The first version of this character said all of the above and
//  put the crate at 59.6, sitting on top of five of the room's ten
//  commonest colours at once.
//
//  Lessons carried in from the other three, all of them paid for:
//
//    1. The clip comes off SIMULATION state, never a position delta.
//    2. All-pairs identical-frame checks on EVERY clip.
//    3. Shape checks normalised against their own bounding box, carrying
//       colour, or they cannot fail.
//    4. The palette is measured against a REAL FRAME of the level.
//    5. Rotating parts sample consecutive steps of their own table, never
//       the odd eighths of a longer one - that is how the rusty soldier's
//       aliased four drawings down to three.
//    6. Nothing in a comment that has not been measured.
//
//  Loaded as a plain script after pose.js; exposes one global, `Jack`.
// ============================================================================

const Jack = (() => {
  'use strict';
  const ramp = Pose.ramp, far = Pose.far;
  const R = Math.round;

  // ----------------------------------------------------------- palette ----
  const C = {
    // The crate: very dark blue lithographed tin, and the number matters
    // more than the adjective.
    //
    // MEASURED, in the ten commonest colours of a real frame with the jack
    // on screen. The floor runs 84 to 133 luma and the wallpaper runs 55 to
    // 88, which leaves exactly two places for a large object to sit: below
    // 55 or above 133. The head takes the top one at 185, so the crate
    // takes the bottom one.
    //
    // Both earlier attempts missed it. The ad-hoc drawing this replaced
    // used #5c6ea8 at luma 110, eight from the floor's commonest tone. The
    // FIRST pose-system version went dark - but only to luma 59.6, which
    // landed on top of the wallpaper: 55.0, 56.3, 57.6, 61.9 and 63.2 are
    // all in that frame's top ten, so the crate was within five luma of
    // five of them at once. It looked fine in the atlas and fine in the one
    // screenshot I took, because that screenshot happened to be against a
    // lighter stripe of the wall.
    //
    // Body sits at 32.0 now: 22.9 clear of the darkest wallpaper tone and
    // 70 clear of the floor. `light` and `lit` do overlap the wallpaper's
    // range, which is allowed and deliberate - they are the sparse lit edge
    // of a dark object, not its mass, and the check measures body for the
    // same reason the mouse's does.
    box:   ramp('#0d1120', '#121930', '#172038', '#2d3b68', '#495a97'),
    // The head: pale cream tin, warm where the mouse is cool, so the two
    // pale toys are not the same material at a glance.
    cream: ramp('#5a4e3a', '#857650', '#c9b98d', '#e3d7b4', '#f3ecd6'),
    // The spring. It is the one part of this toy with nothing behind it -
    // it hangs in the air above the crate against the wallpaper - so it is
    // dark for the same reason the mouse's wire tail is dark.
    steel: ramp('#1b1d24', '#2b2f3a', '#454b5c', '#636b80', '#868fa6'),
    // The crank. The same dull brass as the tin soldier's key and the
    // mouse's,
    // because one material across the cast reads as one manufacturer.
    brass: ramp('#4a3813', '#6b521c', '#937327', '#bd9a3c', '#e2c56a'),
    // The cap, and the painted grin. The mouse's printed-paint ramp
    // exactly: it stays clear of the hero, whose enamel is the most
    // saturated red on screen and is meant to stay that way.
    paint: ramp('#4a1512', '#6b2019', '#8f3027', '#b25041', '#c87060'),
  };

  const HOT = '#ffffff';

  const FRAME  = { w: 32, h: 40 };
  const BOX    = { w: 20, h: 24 };       // the hitbox game.js already uses
  const ANCHOR = { x: 6, y: 14 };
  const CRATE_H = 12;                    // the crate is the bottom half

  // ------------------------------------------------------------- paint ----
  // The ranges below are MEASURED from Jack.poses by the suite, which fails
  // if this comment and the poses disagree. Written as a table rather than
  // maintained by hand because the soldier's equivalent drifted four ways
  // across three rounds and the hand-written correction was then wrong in
  // three further places.
  //
  //   lid     0..7   how far the lid's free edge is lifted. SHUT AT 0.
  //   shake  -1..1   the whole crate shifted on the boards
  //   rise    0..18  how far the head is out, 0 being entirely inside -
  //                  and entirely inside means the cap too, which is what
  //                  `capH` is for
  //   sway   -2..2   the head's lean on its spring
  //   squash  0..2   the head flattened - launch, landing and being hit
  //   gape    0..2   the painted grin opening. The shot comes out of it.
  //   crank   0..1   the brass crank, ONE turn per unit - round(t*4)%4 of a
  //                  four-entry table, which cannot alias. The rusty
  //                  soldier's key (rusty.js:256) and the mouse's
  //                  (mouse.js:279) sample round(t*8)%4 and so turn TWICE
  //                  per unit; this does not, and the two are easy to
  //                  confuse. The hero has no such table at all - a round
  //                  of this phase said "the soldier's key" about all three
  //                  and meant none of them.
  //   hit    bool    the white frame of a bullet landing
  //
  // There is no PROFILE table here and that is on purpose. The mouse needed
  // one because a mouse IS its outline and three overlapping ovals made it
  // read as a bus. A crate is a rectangle and a head is a ball: the
  // primitives draw those honestly, and inventing a column table for them
  // would be a ritual rather than a drawing decision.
  function paint(p, s, info) {
    const X = ANCHOR.x, Y = ANCHOR.y;
    const hit = !!s.hit;
    const lid = s.lid || 0, shake = s.shake || 0, rise = s.rise || 0;
    const sway = s.sway || 0, squash = s.squash || 0, gape = s.gape || 0;

    const FLOOR   = Y + BOX.h;             // the boards
    const CRATE_T = FLOOR - CRATE_H;       // the crate's top row
    const bx      = X + shake;             // the crate's left edge, shaken
    const midX    = bx + BOX.w / 2;        // its centre column

    // Head geometry, worked out once. At rise 0 the head's centre is four
    // rows INSIDE the crate, so the crate - drawn afterwards - hides it
    // completely and `shut` needs no special case.
    const headCy = CRATE_T + 4 - rise;
    const headX  = midX + sway;
    const headRy = 4 - squash;
    const headBot = headCy + headRy;

    // --- the spring ------------------------------------------------------
    // A zigzag of single-pixel segments, drawn only where it is actually
    // above the crate. As the head rises the number of turns grows, so the
    // spring is never the same drawing twice in the rise - the stretching
    // is free animation that no pose parameter has to carry.
    let px0 = midX - 4, py0 = CRATE_T;
    for (let i = 1; CRATE_T - i * 3 > headBot - 2; i++) {
      const yy = CRATE_T - i * 3, xx = midX + (i % 2 ? 4 : -4);
      // LIGHT steel, not dark. The spring was drawn in `steel.shade` and
      // it disappeared: on the floor it sits in exactly the same few
      // pixels as the opened lid, which is dark blue, and the two merged
      // into one dark mass with a head balanced on top of it. The head read
      // as sitting ON the box rather than being thrown out of it, which
      // loses the one thing that makes this toy a jack-in-the-box.
      //
      // A spring is bright bare steel against a painted crate, so the
      // difference in value is doing the work the difference in hue could
      // not - the same lesson as the floor, one object down.
      p.seg(px0, py0, xx, yy, 1, C.steel.light);
      p.px(xx, yy, hit ? HOT : C.steel.lit);         // the lit edge of each turn
      px0 = xx; py0 = yy;
    }

    // --- the head --------------------------------------------------------
    // Drawn before the crate, so that on the way down it is swallowed
    // rather than clipped. Everything about the face is two or three
    // pixels: adding a mouth to the mouse's first draft gave it a radiator
    // grille, and this head is only nine pixels across.
    p.oval(headX, headCy, 4, headRy, C.cream.body);
    p.gleam(headX - 2, headCy - headRy, 4, hit ? HOT : C.cream.lit);
    p.px(headX - 3, headCy + headRy - 1, C.cream.shade);
    p.px(headX + 3, headCy + headRy - 1, C.cream.shade);

    // the eyes, and the painted grin opening as it fires
    p.px(headX - 2, headCy - 1, C.steel.dark);
    p.px(headX + 2, headCy - 1, C.steel.dark);
    if (gape > 0) {
      p.rect(headX - 1, headCy + 1, 3, gape, C.paint.dark);
      p.px(headX, headCy + 1 + gape, C.paint.shade);
    } else {
      p.px(headX - 1, headCy + 2, C.paint.shade);
      p.px(headX, headCy + 2, C.paint.body);
      p.px(headX + 1, headCy + 2, C.paint.shade);
    }

    // --- the cap ---------------------------------------------------------
    // Two soft points with a bobble on each, leaning opposite ways. Soft
    // and floppy on purpose: there is no peak, no band and no badge on this
    // character, and there is not going to be one.
    //
    // IT GROWS OUT OF THE BOX WITH THE HEAD, and that is not decoration.
    // The crate is twelve rows tall and a head with a cap on it is about
    // fifteen, so a cap drawn at full height while the toy is shut STICKS
    // OUT THROUGH THE CLOSED LID - which is exactly what the first version
    // of this did. Two red points and two white bobbles sat above the lid
    // through `shut` and through all six frames of the judder, so the box
    // the player is supposed to read as shut, safe and empty was wearing
    // its hat on the outside. Every check passed: the suite was reading the
    // atlas, the poses were all distinct, and the tell was perfectly timed
    // on a character that was never hidden in the first place.
    //
    // A cloth cap crumples inside a box, so it crumples here. At rise 0
    // there is no cap at all and the crate hides the head completely.
    const capH = Math.min(5, R(rise / 3.5));
    if (capH > 0) {
      const capY = headCy - headRy;
      p.tri(headX - 1, capY, headX - capH - 1, capY - capH, headX - 1, capY - 2, C.paint.body);
      p.tri(headX + 1, capY, headX + capH + 1, capY - capH + 1, headX + 1, capY - 2, C.paint.shade);
      p.px(headX - capH - 1, capY - capH, hit ? HOT : C.cream.light);
      p.px(headX + capH + 1, capY - capH + 1, hit ? HOT : C.cream.light);
      p.rect(headX - 4, capY - 1, 9, 2, C.paint.body);
      p.gleam(headX - 3, capY - 1, 5, C.paint.light);
    }

    // --- the crate -------------------------------------------------------
    // Drawn AFTER the head and the spring, which is what lets the head go
    // back inside it. The mouse's wheels taught this the expensive way,
    // from the other direction: there they were drawn first and the shell
    // painted over them, the rotation check passed, and nothing on screen
    // turned.
    p.plate(bx, CRATE_T, BOX.w, CRATE_H, C.box);
    // BRASS CORNERS, two pixels square on all four (review 2, finding 5):
    // the lid's rim alone was one row, and the box body is 1.1-1.8 : 1
    // against the wall. Corners put the brass at the box's own edges, so
    // what reads is a box, not a gold line at floor height.
    for (const [cx0, cy0] of [[bx, CRATE_T + 1], [bx + BOX.w - 2, CRATE_T + 1], [bx, FLOOR - 2], [bx + BOX.w - 2, FLOOR - 2]]) {
      p.rect(cx0, cy0, 2, 2, C.brass.lit);
    }
    p.rect(bx + 2, FLOOR - 4, BOX.w - 4, 1, C.box.dark);     // a printed band
    p.px(bx + 1, CRATE_T + 1, hit ? HOT : C.box.lit);

    // --- the lid ---------------------------------------------------------
    // It ROTATES about its hinge, so it foreshortens as it opens. The first
    // version lifted each column by `lid * i / 19`, which keeps the lid
    // twenty pixels long at every angle - and a twenty-pixel slab tilted
    // seven pixels is not a lid, it is a diving board. That is what it
    // looked like on the floor: the crate had a plank sticking out of it.
    //
    // A real lid swinging up presents less and less of its face to you, so
    // its width on screen is BOX.w * cos and its height BOX.w * sin. At
    // lid 0 that is the full flat lid across the crate; at full open it is
    // a short steep flap at the back, which is what a jack-in-the-box lid
    // actually looks like. Drawn after the crate so it closes over the
    // spring on the way down.
    const th = (lid / 7) * (Math.PI / 180) * 75;
    const lw = R(BOX.w * Math.cos(th)), lh = R(BOX.w * Math.sin(th));
    p.seg(bx, CRATE_T, bx + lw, CRATE_T - lh, 2, C.box.mid);
    // A BRASS RIM along the lid (stage C, decision 7). Shut is when this
    // toy has to read - shut is the warning - and the navy box was 1.6 to
    // 2.1 : 1 against the wallpaper (the design review's figure; this
    // suite measures 1.91 at best on the old lid). The rim is the brightest
    // brass already in its palette, the crank's, at better than 3 : 1
    // against both wall stripes. It rides the lid, so it opens with it.
    p.seg(bx, CRATE_T, bx + lw, CRATE_T - lh, 1, C.brass.lit);
    p.px(bx + lw, CRATE_T - lh, hit ? HOT : C.box.light);   // the free edge
    p.px(bx, CRATE_T, C.box.dark);                          // the hinge

    // --- the crank -------------------------------------------------------
    crank(p, bx - 1, CRATE_T + 7, s.crank || 0, hit);

    // Where the thing that hurts you comes from, recorded as the art draws
    // it so it cannot go stale - the lesson that cost phase 2 three rounds
    // and phase 3 one. It is the mouth, because that is where the shot
    // comes out, and it moves with sway, squash and rise for free.
    info.mark('mouth', headX, headCy + 2);
    info.mark('crank', bx - 1, CRATE_T + 7);
  }

  // --- the crank ----------------------------------------------------------
  // Four handle positions on consecutive quarters of a four-entry table.
  // Not the odd eighths of an eight-entry one, which is what aliased two of
  // the soldier's four key drawings into the same picture.
  // Three pixels of arm and a knob on the end, not two: at 1x the first
  // version was a single brass pixel that moved one pixel, which is not a
  // crank turning, it is a speck flickering.
  const ARM = [[0, -3], [3, 0], [0, 3], [-3, 0]];
  function crank(p, x, y, t, hit) {
    const r = C.brass;
    const a = ARM[((R(t * 4) % 4) + 4) % 4];
    p.seg(x, y, x + a[0], y + a[1], 1, r.body);
    p.disc(x + a[0], y + a[1], 1, r.light);                // the knob
    p.px(x + a[0], y + a[1], hit ? HOT : r.lit);
    p.px(x, y, r.shade);                                   // the boss
  }

  // -------------------------------------------------------------- poses ----
  const poses = {};
  const add = (name, spec) => {
    poses[name] = spec;
    poses[name + 'Hit'] = Object.assign({}, spec, { hit: true });
  };

  // --- shut: and perfectly still ---------------------------------------
  // ONE frame, and no loop worth the name. A shut box that fidgets is a
  // box that has already told you it is a toy; the judder has to arrive
  // into stillness or it is not a change.
  add('shut1', { lid: 0, rise: 0, crank: 0 });

  // --- the judder: THE TELL --------------------------------------------
  // Twenty-one ticks, six poses, and the suite asserts that total against
  // `JUDDER` in game.js - a tell whose drawing and timer disagree is worse
  // than no tell, because the player learns the picture and the picture
  // lies.
  //
  // Twenty-one and not the mouse's eighteen because this threat is a shot
  // and not a body: there is no travel time to add to the player's window,
  // so all of the warning has to be in the lid, exactly as it all has to be
  // in the soldier's wind-up.
  //
  // Three knocks, each higher than the last, and the lid drops back
  // between them instead of easing open - a lid pushed from inside by a
  // spring does not creep. The crate shivers a pixel either way and the
  // crank turns through a full revolution over the six.
  // One to three pixels of lift was the first attempt and it was not
  // readable at 1x - a 20px lid tilting by one pixel at its free edge is a
  // single changed pixel, which is the soldier's first wind-up frame all
  // over again. Two, four and six, and the crate shoves a pixel sideways
  // on every knock.
  add('judder1', { lid: 2, shake:  0, crank: 0    });
  add('judder2', { lid: 0, shake:  1, crank: 0.25 });
  add('judder3', { lid: 4, shake: -1, crank: 0.5  });
  add('judder4', { lid: 1, shake:  1, crank: 0.75 });
  add('judder5', { lid: 6, shake: -1, crank: 0    });
  add('judder6', { lid: 3, shake:  1, crank: 0.25 });

  // --- the rise ---------------------------------------------------------
  // It overshoots and settles, because a spring does. The last frame comes
  // back DOWN, which is what stops the launch reading as a lift.
  add('rise1', { lid: 7, rise:  5, squash: 2, sway:  0 });
  add('rise2', { lid: 7, rise: 11, squash: 1, sway: -1 });
  add('rise3', { lid: 7, rise: 17, squash: 0, sway:  1 });
  add('rise4', { lid: 7, rise: 18, squash: 0, sway:  2 });
  add('rise5', { lid: 7, rise: 16, squash: 1, sway:  0 });

  // --- up: out and waiting ----------------------------------------------
  // Bobbing on the spring. The rise changes on one of the four frames and
  // not just the sway, because a drawing that only slides side to side
  // inside the same outline is the soldier's first march again.
  add('up1', { lid: 7, rise: 17, sway:  0 });
  add('up2', { lid: 7, rise: 17, sway:  1 });
  add('up3', { lid: 7, rise: 16, sway:  0 });
  add('up4', { lid: 7, rise: 17, sway: -1 });

  // --- the shot ---------------------------------------------------------
  // Frame one is the THRUST, not the wind-back, because fireAt sets this
  // clip and reads the mouth mark on the same tick: the bullet has to
  // leave from the pose that is actually on screen when it leaves. Round 1
  // got this wrong on the soldier by three pixels - nine on a screen - and
  // it took a round to find.
  add('shoot1', { lid: 7, rise: 18, squash: 0, sway:  2, gape: 2 });
  add('shoot2', { lid: 7, rise: 16, squash: 1, sway:  0, gape: 1 });
  add('shoot3', { lid: 7, rise: 17, squash: 0, sway:  1, gape: 0 });

  // --- being shot -------------------------------------------------------
  add('hurt1', { lid: 7, rise: 13, squash: 2, sway: -2 });
  add('hurt2', { lid: 7, rise: 17, squash: 1, sway:  1 });

  // --- the drop ---------------------------------------------------------
  // It goes back in and the lid shuts over it. The head is drawn before the
  // crate, so this is the crate swallowing it rather than the head being
  // clipped - which is also how `shut` gets away with having the head
  // parked four rows inside.
  add('drop1', { lid: 7, rise: 12, squash: 1 });
  add('drop2', { lid: 6, rise:  7, squash: 2 });
  add('drop3', { lid: 3, rise:  2, squash: 2 });
  // ONE PIXEL AJAR, and that pixel is a promise. `drop4` was lid 0 - which
  // is pixel-identical to `shut1` - but `drop` is NOT sealed, so for the
  // five frames it holds, a box that looks exactly like the safe one costs
  // 25 wind to walk into. The corpse's own comment in game.js is about this
  // same fault in a different place: a toy must not wear the picture that
  // means "harmless" while it is not.
  add('drop4', { lid: 1, rise:  0, squash: 0 });

  // -------------------------------------------------------------- clips ----
  const clips = {
    shut:   { loop: true,  frames: [['shut1', 8]] },
    // No loop and no `next`: a tell that can repeat is a tell the player
    // cannot time, which is why the soldier's wind-up and the mouse's
    // gather both have neither.
    judder: { loop: false, frames: [['judder1', 4], ['judder2', 3], ['judder3', 4],
                                    ['judder4', 3], ['judder5', 4], ['judder6', 3]] },
    rise:   { loop: false, frames: [['rise1', 5], ['rise2', 4], ['rise3', 4],
                                    ['rise4', 4], ['rise5', 4]] },
    up:     { loop: true,  frames: [['up1', 8], ['up2', 8], ['up3', 8], ['up4', 8]] },
    shoot:  { loop: false, frames: [['shoot1', 4], ['shoot2', 4], ['shoot3', 4]] },
    hurt:   { loop: false, frames: [['hurt1', 5], ['hurt2', 5]] },
    // No `next`, for the reason the mouse's over-run has none: its length
    // is governed by a timer in game.js, and a clip that races a timer
    // shows the wrong picture for the frame it wins by.
    drop:   { loop: false, frames: [['drop1', 4], ['drop2', 4], ['drop3', 5], ['drop4', 5]] },
  };

  const clipList = [
    { key: 'shut',   label: 'Shut (and safe)' },
    { key: 'judder', label: 'Juddering (the tell)' },
    { key: 'rise',   label: 'Rising' },
    { key: 'up',     label: 'Out and waiting' },
    { key: 'shoot',  label: 'Firing' },
    { key: 'hurt',   label: 'Hit' },
    { key: 'drop',   label: 'Going back in' },
  ];

  const def = {
    frame: FRAME, box: BOX, anchor: ANCHOR, poses, paint,
    // Brass and steel are left out of the rim pass: both are drawn one
    // pixel thick here, and a rim on a one-pixel part is the whole part.
    edge: { up: Pose.rimMap(C, ['brass', 'steel']), contour: '#0a0c14' },
  };
  const sheet = new Pose.Sheet(def);
  def.bake = extra => new Pose.Sheet(Object.assign({}, def, { poses: extra }));

  return { sheet, def, clips, clipList, poses, palette: C,
           frame: FRAME, box: BOX, anchor: ANCHOR, crateH: CRATE_H };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Jack;
