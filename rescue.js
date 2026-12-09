// ============================================================================
//  rescue.js - the wound-down tin rabbit, on the pose system.
//
//  The fifth character and the first FRIEND. Everything before it in this
//  phase was something to shoot; this is the one toy in the level you help,
//  and the whole of its animation exists to make that legible without a word
//  of text.
//
//  WHAT IT IS. A 1950s lithographed tin rabbit with a key in its back - the
//  same clockwork family as the hero and the mouse, which is the lineage
//  this game is built on. It is NOT a soldier: the cast already has two of
//  those and a third would blur them, and more to the point nothing about
//  the toy you rescue should read as military. No uniform, no cap, no
//  insignia, no rank - a plain litho toy with a painted blue panel, which is
//  how these things were actually decorated. That also keeps it clear of the
//  hard line this project holds on every character's uniform and cap.
//
//  THE PROBLEM IT SOLVES. Before this it had two drawings: slumped, and
//  standing with a spinning key. Both were raw canvas - `arc` for the ears
//  and `rotate` for the key - in a game whose corpse drawings carry a
//  comment boasting there is no rotation anywhere in them, because a rotated
//  pixel lands between pixels and a toy made of tin should not blur at the
//  edges. And there was no transition at all: the player touched it and it
//  was simply, instantly, upright. The one moment of kindness in the level
//  happened between two frames.
//
//  FOUR ANSWERS TO ONE ORANGE ROOM. The floor is the biggest thing on
//  screen and it is orange around luma 103 and 133. The rusty soldier
//  answers that by going DARKER, the mouse by going sideways into a cool
//  lavender that is 39 to 50 away in Lab while barely moving in luma, the
//  jack by being a near-black mass with a sparse lit edge. This one goes
//  UP: a pale butter-yellow tin at luma about 168. Four characters, four
//  directions out of the same room, and the friend is the brightest thing
//  in it - which is the first and cheapest way of saying "this one is not
//  like the others".
//
//  SLUMP IS ONE FRAME, ON PURPOSE. Every other clip in this game moves,
//  including the ones that are waiting: the jack's shut lid is one frame but
//  its crate still shivers the moment it wakes, and the soldier breathes.
//  A toy whose spring has run down is the only thing in the level that is
//  genuinely still, and that stillness is the signal. Giving it an idle
//  sway would have made it one more moving object in a screen full of them.
//
//  AND IT IS WHY THIS CHARACTER EXISTS IN `pose.js` TERMS: slump -> wind ->
//  rise -> salute -> idle is three handovers, and `next` had been written,
//  documented and reviewed for a whole phase without a single character
//  using it. Three reviews noted that; this is the one that spends it.
//
//  No hit twins. Nothing can shoot this toy, so baking a flashed copy of
//  every pose would be half an atlas for a state it can never enter.
//
//  Loaded as a plain script after pose.js; exposes one global, `Rescue`.
// ============================================================================

const Rescue = (() => {
  'use strict';
  const ramp = Pose.ramp, far = Pose.far;
  const R = Math.round;

  // ----------------------------------------------------------- palette ----
  const C = {
    // The tin itself. Light, for the reason in the header - and yellow
    // rather than white because white at this size reads as a hole in the
    // screen rather than as a surface.
    tin:   ramp('#5c4a1e', '#8a6f2c', '#c9a648', '#e3c76e', '#f5e3a8'),
    // The litho panel on its chest and the band on each ear. Blue because
    // it is the only cool colour on a warm toy, which is what makes the
    // panel read as PRINTED ON rather than as a shadow.
    coat:  ramp('#16243f', '#223a60', '#35578c', '#5a7fb8', '#8aa8d6'),
    // Its key. The same dull brass as every other key in the game: the hero
    // has one, the mouse has one, the rusty soldier has one. It is the
    // family resemblance and it is deliberate.
    brass: ramp('#4a3813', '#6b521c', '#937327', '#bd9a3c', '#e2c56a'),
    // Inside the ears and the nose. Three pixels of it, but they are the
    // three that stop the head reading as a yellow ball.
    blush: ramp('#5c2b2b', '#8a4242', '#b86464', '#d98f8f', '#f0b8b8'),
  };

  const FRAME  = { w: 32, h: 36 };
  const BOX    = { w: 16, h: 22 };
  const ANCHOR = { x: 8, y: 12 };          // where the hitbox sits in the frame
  const FLOOR  = ANCHOR.y + BOX.h;         // 34 - the boards it stands on

  // Parameters, all of them integers or simple fractions:
  //
  //   fold   0..3   how far it has collapsed. 0 upright, 3 run right down.
  //   ears  -2..2   2 straight up, 0 half, -2 flopped over the shoulders.
  //   lid    0..1   1 is eyes shut.
  //   key    0..1   ONE turn per unit - round(t*4)%4 of a four-entry table.
  //                 The mouse (mouse.js:279) and the rusty soldier
  //                 (rusty.js:256) sample round(t*8)%4 and so turn twice.
  //   arm    0..3   0 is the paw at its side, 3 is the paw at the brow.
  //   lean  -1..2   the body's tilt.
  //   squash 0..2   flattened: the landing of the spring-up.
  //
  // There is no `hit`. See the header.
  function paint(p, s) {
    const X = ANCHOR.x;
    const fold = s.fold || 0, ears = s.ears === undefined ? 2 : s.ears;
    const lid = s.lid || 0, arm = s.arm || 0, lean = s.lean || 0;
    const squash = s.squash || 0;

    // THE SILHOUETTE IS WRITTEN DOWN, which is the mouse's hardest-won
    // lesson: at this size the shape IS the drawing, and a shape that comes
    // out as the side effect of three overlapping ovals reads as none of
    // them. Every row below is measured off FLOOR, so no pose can lift the
    // toy off the boards by accident.
    //
    // fold 0 -> upright, body 16 rows. fold 3 -> run down, body 8 rows and
    // the head sunk onto it. The head does not shrink, it DESCENDS: a toy
    // whose head gets smaller when it droops is a toy made of rubber.
    const bodyTop = R(FLOOR - 16 + fold * 2.7 + squash);
    const headCy  = R(FLOOR - 21 + fold * 3.3 + squash);
    const headR   = 4;
    const bx      = X + lean;

    // --- the ears, behind the head ---------------------------------------
    // `noEars` draws the toy without them, and it exists for one check.
    // The first version of that check counted drawn pixels outside a
    // HARD-CODED column band and called the result "ears" - and the ears
    // are inside that band, so what it actually counted was six pixels of
    // body contour, and it stayed green with the ears deleted. Baking the
    // same pose twice and diffing gives the ears AS DRAWN, so the check
    // becomes "do the ears add silhouette" rather than "is anything drawn
    // over there". The mouse's wheel check learned this first
    // (`mouse.js`'s `bare`); this is the same idiom and the same lesson.
    // The single biggest silhouette change on the character and therefore
    // where the state lives. Up they are two 2x8 bars; flopped they lie
    // along the shoulders. A tin rabbit's ears are stamped flat, so they
    // are rectangles with a band across them and not soft shapes.
    for (const side of [-1, 1]) {
      if (s.noEars) break;
      const ex = bx + 6 + side * 3;
      if (ears >= 1) {
        // upright, leaning out by a pixel at the full stretch
        const h = 6 + ears, tilt = ears >= 2 ? side : 0;
        p.rect(ex + tilt, headCy - headR - h, 2, h, C.tin.body);
        p.px(ex + tilt, headCy - headR - h, C.tin.light);
        p.rect(ex + tilt, headCy - headR - h + 2, 2, 1, C.coat.body);   // the band
        p.px(ex + tilt + (side > 0 ? 1 : 0), headCy - headR - h + 4, C.blush.body);
      } else if (ears >= -1) {
        // half down - the moment the spring takes
        p.rect(ex, headCy - headR - 3, 2, 4, C.tin.body);
        p.px(ex, headCy - headR - 3, C.tin.light);
        p.rect(ex + side, headCy - headR - 4, 2, 1, C.tin.shade);
      } else {
        // FLOPPED, AND STILL OUTSIDE THE SILHOUETTE. The first version laid
        // them along the top of the body at headCy + 1, which is inside the
        // body's own outline - so the slumped toy had no ears on screen at
        // all and read as a yellow lump with a label on it. The ears are
        // the entire identity of this character: draped is fine, hidden is
        // not. They hang down the outside of the head now, past the body's
        // edge, so the outline still says rabbit when nothing else does.
        const ox = bx + 7 + side * 5;
        p.rect(ox, headCy - 2, 2, 5, C.tin.shade);
        p.px(ox + (side > 0 ? 0 : 1), headCy - 2, C.tin.body);
        p.rect(ox + side, headCy + 3, 2, 2, C.tin.shade);          // the tip, turned out
        p.px(ox + (side > 0 ? 1 : 0), headCy, C.coat.shade);       // the band, still showing
      }
    }

    // --- the body --------------------------------------------------------
    // A plate rather than a profile table: this one is a standing toy, not
    // a four-legged animal seen side-on, so its outline is a box with
    // corners knocked off and the detail is what is PRINTED on it.
    const bodyH = FLOOR - bodyTop;
    p.round(bx + 2, bodyTop, 12, bodyH, C.tin, true);
    // The litho panel. It sits where a chest would be and it narrows as the
    // toy folds, because the body it is printed on is foreshortening.
    if (bodyH >= 6) {
      const pw = Math.max(4, 8 - fold);
      p.rect(bx + 3 + R((12 - pw) / 2), bodyTop + 2, pw, Math.min(4, bodyH - 3), C.coat.body);
      p.rect(bx + 3 + R((12 - pw) / 2), bodyTop + 2, pw, 1, C.coat.light);
    }
    // Two feet, always on the boards.
    p.rect(bx + 2, FLOOR - 2, 4, 2, C.tin.shade);
    p.rect(bx + 10, FLOOR - 2, 4, 2, C.tin.shade);

    // --- the arms --------------------------------------------------------
    // The near paw is the one that salutes. At arm 0 it hangs; at 3 it is
    // at the brow. The far one stays at the side throughout - a toy that
    // salutes with both paws is a toy doing a star jump.
    p.limb(bx + 2, bodyTop + 3, bx + 1, bodyTop + 7, 2, C.tin, true);
    const ax = bx + 12, ay = bodyTop + 3;
    if (arm <= 0) {
      p.limb(ax, ay, ax + 1, ay + 5, 2, C.tin, true);
    } else {
      // ELBOW OUT AND DOWN, PAW ON THE BROW. The first version ran the paw
      // to `ax + 3` - three pixels clear of the head - and the result read
      // as a toy holding something up for inspection, not as a salute. A
      // salute is defined by CONTACT: the paw has to touch the side of the
      // head, and the arm has to bend to get there rather than point at it.
      // So the elbow swings wide first and the paw comes back IN.
      const ex2 = [ax + 2, ax + 3, ax + 3][arm - 1];               // elbow
      const ey2 = [ay + 3, ay + 2, ay - 1][arm - 1];
      // OUTSIDE THE HEAD, TOUCHING ITS EDGE. Two wrong versions came
      // first and they failed in opposite directions. At `ax + 3` the paw
      // sat three pixels clear in mid-air and the toy read as holding
      // something up for inspection. The correction overshot to `bx + 10`,
      // which is the head's own right edge at the brow - so the paw was
      // drawn INSIDE the silhouette in a tone one step up the same ramp
      // the head is painted in, and the apex of the salute added 23
      // silhouette pixels where `arm: 2`, the frame before it, added 30.
      // The gesture peaked on the way up and vanished at the top, in the
      // pose that is held for 14 of the clip's 32 ticks.
      //
      // That is the ear fault again, in the same character: a thing drawn
      // behind or inside a body is not on screen, whatever the pose table
      // says. Contact in a silhouette means the paw touches the head's
      // edge FROM OUTSIDE IT, sharing a column or two, with the forearm
      // running clear so a wedge of background opens between arm and ear.
      // The head is a disc of radius 4 centred on bx + 7, so its right
      // edge at the brow rows is bx + 10: the paw goes at bx + 11-12 and
      // the elbow swings out to ax + 3 and UP, which keeps the forearm
      // outside the disc the whole way.
      const pxA = [ax + 2, ax + 1, bx + 12][arm - 1];              // paw
      const pyA = [ay,     headCy + 2, headCy - 3][arm - 1];
      p.limb(ax, ay, ex2, ey2, 2, C.tin, true);
      p.limb(ex2, ey2, pxA, pyA, 2, C.tin, true);
      p.rect(pxA - 1, pyA, 2, 2, C.tin.light);                     // the paw
    }

    // --- the head --------------------------------------------------------
    p.disc(bx + 7, headCy, headR, C.tin.body);
    p.rect(bx + 7 - headR + 1, headCy - headR, headR * 2 - 2, 1, C.tin.light);
    // A NECK, which is one row of shade and the only thing separating the
    // head from the body. Without it the two are the same yellow and the
    // folded poses read as one blob with a notch in the side - the mouse's
    // "head that merged into the shoulder", in a different character.
    p.rect(bx + 4, headCy + headR, 6, 1, C.tin.shade);
    p.px(bx + 7, headCy + 2, C.blush.body);                      // the nose
    // THE EYES ARE THE STATE. Shut they are two dark bars; open they are
    // two dots with a white gleam, and the gleam is the single pixel that
    // turns a drawing of a toy into a drawing of a toy that is awake.
    if (lid >= 1) {
      p.rect(bx + 4, headCy, 2, 1, C.tin.dark);
      p.rect(bx + 8, headCy, 2, 1, C.tin.dark);
    } else {
      p.rect(bx + 4, headCy - 1, 2, 2, C.tin.dark);
      p.rect(bx + 8, headCy - 1, 2, 2, C.tin.dark);
      p.px(bx + 4, headCy - 1, '#ffffff');
      p.px(bx + 8, headCy - 1, '#ffffff');
    }

    // --- the key ---------------------------------------------------------
    // Behind the shoulder, four positions, ONE turn per unit. Four entries
    // sampled with round(t*4)%4 cannot alias; the same table read at *8
    // turns twice, which is what the other two keys in the game do and what
    // a comment in jack.js spent a round attributing to the wrong soldier.
    // AND IT HAS TO BE BIG ENOUGH TO CARRY THE BEAT IT IS GIVEN. The first
    // version drew a one-pixel bar: five brass pixels, 1.7% of the toy's
    // 300 on screen, holding sixteen ticks on its own while nothing else
    // moved. The comment called that "the same trick as the jack's lid
    // knocking before anything comes out" - but the jack knocks a twelve-
    // row lid, and this was the toy not reacting for a fifth of a second
    // after the player walked into it. Two pixels thick, a longer bar, and
    // the bright end of the ramp instead of the middle of it.
    const kx = bx + 1, ky = bodyTop + 4;
    const spin = R((s.key || 0) * 4) % 4;
    const bar = [[0, -3, 0, 3], [-3, -2, 3, 2], [-3, 0, 3, 0], [-3, 2, 3, -2]][spin];
    p.seg(kx + bar[0], ky + bar[1], kx + bar[2], ky + bar[3], 2, C.brass.light);
    p.px(kx + bar[0], ky + bar[1], C.brass.lit);
    p.px(kx + bar[2], ky + bar[3], C.brass.lit);
    p.rect(kx - 1, ky - 1, 2, 2, C.brass.sheen);
  }

  // Where the head is, for a given pose spec. The salute check needs the
  // head's own bottom row and its edge, and deriving them by scanning the
  // sprite does not work - the head merges into the neck and the scan runs
  // on down to the feet. The first version of that check did exactly that,
  // resolved `headBot` to 34 (the bottom of the frame), and so compared
  // the entire right half of the sprite. This is the paint function's own
  // geometry, exported rather than guessed at.
  const headOf = spec => {
    const fold = spec.fold || 0, squash = spec.squash || 0, lean = spec.lean || 0;
    return { cx: ANCHOR.x + lean + 7, cy: R(FLOOR - 21 + fold * 3.3 + squash), r: 4 };
  };

  // ------------------------------------------------------------- poses ----
  // No hit twins: see the header.
  const poses = {};
  const add = (name, spec) => { poses[name] = spec; };

  // --- run down ----------------------------------------------------------
  // One frame. The only motionless drawing in the level.
  add('slump1', { fold: 3, ears: -2, lid: 1, arm: 0, lean: 0, key: 0 });

  // --- the winding -------------------------------------------------------
  // The key turns a full circle and the toy does NOT move: the spring is
  // taking, and nothing has reached the body yet. Six frames of only the
  // key changing is a deliberate hold - it is the beat that makes the
  // spring-up land, and it is the same trick as the jack's lid knocking
  // before anything comes out of the box.
  //
  // The eyes open on the last two, before the body does anything. Waking
  // up is something that happens behind the face first.
  // `wind1` CANNOT BE `slump1`. It was: same fold, same ears, same lid,
  // same key, so the two drawings were pixel-identical and the clip opened
  // with four ticks in which nothing changed after the player had walked
  // into the toy. The all-pairs "no clip holds the same drawing twice"
  // check did not see it, because the pair is across two clips.
  //
  // It carries the key's first quarter turn and a one-pixel jolt now, so
  // the toy answers on the frame it is touched. The jolt moves the whole
  // body, which is 200-odd pixels rather than the key's five.
  add('wind1', { fold: 3, ears: -2, lid: 1, arm: 0, key: 0.25, squash: 1 });
  add('wind2', { fold: 3, ears: -2, lid: 1, arm: 0, key: 0.5 });
  add('wind3', { fold: 3, ears: -2, lid: 1, arm: 0, key: 0.75 });
  add('wind4', { fold: 3, ears: -2, lid: 1, arm: 0, key: 0 });
  add('wind5', { fold: 3, ears: -1, lid: 0, arm: 0, key: 0 });
  add('wind6', { fold: 2, ears: -1, lid: 0, arm: 0, key: 0.25 });

  // --- up ----------------------------------------------------------------
  // Ears first, then the body, then an overshoot and a settle. The ears
  // leading is the whole reason this reads as a spring rather than as a
  // lift: the lightest part of the toy is the part the spring reaches last
  // in the fiction and first in the eye.
  add('rise1', { fold: 2, ears: 0,  lid: 0, arm: 0, key: 0.5,  lean: -1 });
  add('rise2', { fold: 1, ears: 1,  lid: 0, arm: 0, key: 0.75, lean: -1 });
  add('rise3', { fold: 0, ears: 2,  lid: 0, arm: 0, key: 0,    lean: 1, squash: -1 });
  add('rise4', { fold: 0, ears: 2,  lid: 0, arm: 0, key: 0.25, lean: 1, squash: 2 });
  add('rise5', { fold: 0, ears: 2,  lid: 0, arm: 0, key: 0.5,  lean: 0 });

  // --- the salute --------------------------------------------------------
  // Three frames up, a hold, two down. The hold is most of it: a salute
  // that goes up and comes straight back down reads as a scratch.
  add('sal1', { fold: 0, ears: 2, lid: 0, arm: 1, key: 0.75 });
  add('sal2', { fold: 0, ears: 2, lid: 0, arm: 2, key: 0 });
  add('sal3', { fold: 0, ears: 2, lid: 0, arm: 3, key: 0.25 });
  add('sal4', { fold: 0, ears: 2, lid: 0, arm: 3, key: 0.5 });
  add('sal5', { fold: 0, ears: 2, lid: 0, arm: 2, key: 0.75 });

  // --- awake -------------------------------------------------------------
  // Breathing, and the key still slowly turning, because the spring is
  // running now and a wound toy whose key had stopped would be a toy that
  // had run down again.
  add('idle1', { fold: 0, ears: 2, lid: 0, arm: 0, key: 0,    squash: 0 });
  add('idle2', { fold: 0, ears: 2, lid: 0, arm: 0, key: 0.25, squash: 1 });
  add('idle3', { fold: 0, ears: 2, lid: 0, arm: 0, key: 0.5,  squash: 0 });
  add('idle4', { fold: 0, ears: 1, lid: 0, arm: 0, key: 0.75, squash: 0 });

  // -------------------------------------------------------------- clips ----
  // THE CHAIN. slump -> (the player touches it) -> wind -> rise -> salute
  // -> idle, with three of those handovers done by `next` rather than by
  // the simulation deciding each time. `next` has been in pose.js, with a
  // comment explaining it, since the first character; three reviews noted
  // that nothing used it. This is what it was for.
  //
  // `slump` has no `next`, which is the point of the character: it stays
  // there until a player arrives.
  const clips = {
    slump:  { loop: true,  frames: [['slump1', 10]] },
    wind:   { loop: false, next: 'rise',   frames: [['wind1', 4], ['wind2', 4], ['wind3', 4],
                                                    ['wind4', 4], ['wind5', 5], ['wind6', 5]] },
    rise:   { loop: false, next: 'salute', frames: [['rise1', 3], ['rise2', 3], ['rise3', 4],
                                                    ['rise4', 3], ['rise5', 5]] },
    salute: { loop: false, next: 'idle',   frames: [['sal1', 4], ['sal2', 4], ['sal3', 5],
                                                    ['sal4', 14], ['sal5', 5]] },
    idle:   { loop: true,  phase: 'breathe',
              frames: [['idle1', 14], ['idle2', 14], ['idle3', 14], ['idle4', 14]] },
  };

  const clipList = [
    { key: 'slump',  label: 'Run down' },
    { key: 'wind',   label: 'Winding (the key only)' },
    { key: 'rise',   label: 'Springing up' },
    { key: 'salute', label: 'The salute' },
    { key: 'idle',   label: 'Awake' },
  ];

  const def = {
    frame: FRAME, box: BOX, anchor: ANCHOR, poses, paint,
    // Brass is left out of the rim pass for the same reason as on the other
    // three: a bar one pixel thick is almost all edge, and any rim at all
    // turns dull brass into gold.
    edge: { up: Pose.rimMap(C, ['brass']), contour: '#0a0c14' },
  };
  const sheet = new Pose.Sheet(def);
  def.bake = extra => new Pose.Sheet(Object.assign({}, def, { poses: extra }));

  return { sheet, def, clips, clipList, poses, palette: C, headOf,
           frame: FRAME, box: BOX, anchor: ANCHOR, floor: FLOOR };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Rescue;
