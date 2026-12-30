// ============================================================================
//  soldier.js - the wind-up tin soldier.
//
//  He is described as a RIG: a handful of numbers per pose saying where the
//  hips, knees, shoulders, head, cap, rifle and wind-up key are. One paint
//  function reads the rig and draws him; the pose table is the animation.
//  That split is the point - nine more characters follow, and each one needs
//  its own paint function but none of them needs its own machinery.
//
//  Everything is painted facing RIGHT. pose.js mirrors the pixels for left,
//  so the two directions cannot drift apart, and the light - which comes from
//  above and in front - stays on his face either way.
//
//  Scale: an 18x40 hitbox inside a 64x56 frame. Two tiles tall. The rifle,
//  the plume, the key and a long stride all reach outside the box, which is
//  normal and costs nothing. The level was measured before he grew: the
//  tightest headroom anywhere he can stand is eight tiles, so the new size
//  needed no change to the map at all.
//
//  Needs pose.js. Exposes one global, `Soldier`.
// ============================================================================

const Soldier = (() => {
  'use strict';
  const ramp = Pose.ramp, far = Pose.far;

  // ----------------------------------------------------------- palette ----
  // Five steps per material. Red, not green: a green toy soldier is one cue
  // away from the plastic army men this game is deliberately nothing to do
  // with, and a tin soldier is red anyway.
  //
  // He is PAINTED TIN, and that is the whole look: enamel over stamped metal,
  // with the metal showing through wherever a toy gets handled. So the reds
  // are enamel - saturated, a hard highlight, no softness in them - and
  // underneath there is bare steel at the knees, the elbows and the hem.
  const C = {
    red:   ramp('#5f1310', '#8a2019', '#bd3127', '#e05c4e', '#f99f8d'),
    navy:  ramp('#0f1422', '#182032', '#273352', '#3b4e7e', '#5a72aa'),
    // Trousers a step lighter than the cap. Against this game's dark blue
    // room, legs painted in the cap's navy simply disappear - and a run cycle
    // you cannot see the legs of is not a run cycle.
    trous: ramp('#1b2440', '#293861', '#3d548c', '#5876b4', '#7e9ad4'),
    boot:  ramp('#0d111a', '#171d2a', '#28334a', '#3f4f6e', '#5c6f96'),
    brass: ramp('#7a5a16', '#9c7520', '#c89a2c', '#eccb5e', '#fff3bd'),
    // The key lives between his shoulder blades, round the back and out of
    // the light. In the same brass as the sash it shouted louder than his
    // face - so it was dimmed, and then nobody checked it against anything
    // but his face. Measured against the room it is drawn on, the bow sat
    // within 4 luma of a wallpaper stripe and survived on hue alone, and
    // it is the most distinctive shape in his silhouette. It is drawn one
    // step up this ramp now: still the darkest brass on him, still under
    // his buckle and his buttons, and no longer invisible against a wall.
    keyb:  ramp('#3f2e0c', '#574010', '#775815', '#9a7520', '#c59a30'),
    steel: ramp('#262c37', '#3b4252', '#5c6578', '#8a93a6', '#c6cedc'),
    // Enamel, not skin. A painted face on a tin head: flat, warm, and with a
    // hard gloss highlight that no face ever has.
    face:  ramp('#8e6f52', '#b58f6b', '#dcbb95', '#f2ddc0', '#fffaf2'),
    wood:  ramp('#241810', '#372519', '#523c28', '#6f5338', '#8f6c49'),
    strap: ramp('#6b6355', '#8d8475', '#b3a996', '#d3cab8', '#f0ead9'),
  };

  // Two materials that are another one shifted down its own ramp. Shifted
  // rather than mixed, so the palette stays closed - every colour in the
  // baked atlas is one of the fifty-one declared above.
  //
  // His hands, because painted in the full face ramp a hand held near his
  // chest read at game size as a second head. And his barrel, because in full
  // steel it was the third-brightest material on him and seventeen pixels
  // long, which made the least important object in the frame its highest
  // contrast edge.
  const down = (r, n) => {
    const s = ['dark', 'shade', 'body', 'light', 'lit'], o = {};
    s.forEach((k, i) => { o[k] = r[s[Math.max(0, i - n)]]; });
    return o;
  };
  const HAND = down(C.face, 1), BARREL = down(C.steel, 1);
  // The hand he has let go with, lying on the floor and out of the lamp. It
  // used to be written as HAND.shade, which is a colour string handed to a
  // primitive that wants a ramp - see the two paragraphs below.
  const HAND_DOWN = down(C.face, 2);

  // ---------------------------------------------------------- geometry ----
  const FRAME  = { w: 64, h: 56 };
  const BOX    = { w: 18, h: 40 };
  const ANCHOR = { x: 18, y: 10 };         // where the hitbox sits in the frame

  const BL = ANCHOR.x;                     // 18 - the hitbox's left edge
  const FOOT = ANCHOR.y + BOX.h - 1;       // 49 - the row his soles stand on
  const HIP = FOOT - 11;                   // 38 - the hip row, stood up straight
  // A head is taller than it is wide. At 11x8 his was the other way round
  // and he read as a bobble-head; the row it gives up goes to the tunic, so
  // he is the same height with more soldier in him and less hat.
  const HEAD_W = 9, HEAD_H = 7;
  const HEAD_X = BL + 5;                   // head 23..31, set back from the chest
  const CAP_W = 11;
  const SH_B = BL + 4, SH_F = BL + 12;     // shoulders: 22 (far), 30 (near)
  const HIP_B = BL + 5, HIP_F = BL + 12;   // hips: 23 (far), 30 (near)

  // Fixed bones. Everything below solves a limb from these and never from the
  // pose table, which is what stops a shin measuring five pixels in one frame
  // and one in the next.
  //
  // His legs are short on purpose - the coat covers his thighs, so hip to
  // ankle is eight rows standing. Nine is therefore a leg with a soft knee in
  // it rather than a locked one, and it is also the honest ceiling on his
  // stride: a body this shape cannot reach further than this without the
  // bones lying about their length. See the run for what that costs.
  const THIGH = 4, SHIN = 5;
  const UPPER = 5, FORE = 7;

  // ------------------------------------------------------------- rig ------
  // squash  hips lower (+) or higher (-). Feet do not move with it, so this
  //         is a bend of the knees, which is where a run's weight lives.
  // tors    rows of tunic. One more row is a chest drawing breath.
  // lean    how far the shoulders are ahead of the hips. Sheared row by row.
  // plumeX  the plume, which is cloth and arrives late at everything. Setting
  //         it against the head is the follow-through in every clip.
  // lift    how far a sole is off the ground. 0 is planted.
  // pitch   +1 up on the toe, -1 down on the heel. A foot that rolls is what
  //         carries a running body further than its stride alone can.
  // key     turns of the wind-up key, 0..1.
  // tick    which way the escapement gear is caught, 0 or 1.
  // flat    0 upright; 1 and 2 are the two drawings of him on the floor.
  const NEUTRAL = {
    squash: 0, tors: 13, lean: 0,
    headX: 0, headY: 0, capX: 0, capY: 0, plumeX: 0,
    back:  { hx: -3, hy: 10 },
    front: { hx:  4, hy: 10 },
    legB:  { fx: 0, lift: 0, pitch: 0 },
    legF:  { fx: 0, lift: 0, pitch: 0 },
    gun:   { x: 38, y: 33, ang: -16 },
    brace: false, key: 0, tick: 0, flat: 0,
    // Is he carrying his own weight on his feet in this pose? Nearly always.
    // It matters because a pose that is standing MUST NOT paint below the row
    // his soles are on, and a pose that is going to ground has no business
    // being held to that - his knee is allowed to be on the floorboards.
    // Declared rather than guessed from the numbers: a test that worked out
    // for itself which poses were standing would be fitting a rule to the
    // output, which is how a constraint quietly becomes an alarm.
    onFeet: 1,
  };
  const SUB = ['back', 'front', 'legB', 'legF', 'gun'];
  const rig = (...overs) => {
    const r = Object.assign({}, NEUTRAL);
    for (const o of overs) {
      for (const k of Object.keys(o)) {
        r[k] = (SUB.includes(k) && o[k] && r[k]) ? Object.assign({}, r[k], o[k]) : o[k];
      }
    }
    return r;
  };

  const dirOf = ang => {
    const a = ang * Math.PI / 180;
    return { x: Math.cos(a), y: -Math.sin(a) };     // canvas y runs downwards
  };

  // ------------------------------------------------------- the rifle ------
  // A real rifle now rather than a suggestion of one: butt plate, wooden
  // stock, a steel receiver, barrel bands in brass, a front sight. Laid out
  // along its own axis so the whole thing swings as one piece and no pose has
  // to know how a rifle is put together.
  function drawGun(p, g, info) {
    const u = dirOf(g.ang);
    const n = { x: -u.y, y: u.x };                  // across the barrel
    const at = (d, o = 0) => [g.x + u.x * d + n.x * o, g.y + u.y * d + n.y * o];
    const span = (d0, d1, t, r, o = 0) => {
      const a = at(d0, o), b = at(d1, o);
      p.limb(a[0], a[1], b[0], b[1], t, r);
    };

    span(-11, -4, 4, C.wood);                       // the stock
    const butt = at(-11);
    p.rect(butt[0] - 1, butt[1] - 2, 2, 4, C.brass.shade);   // the butt plate
    span(-5, 1, 3, C.steel);                        // the receiver
    const bolt = at(-2, -1);                        // touching the receiver,
    p.rect(bolt[0], bolt[1], 2, 2, C.steel.body);   // not floating above it
    // Offset 2, not 3: the receiver is t = 3 and so reaches +/-1, and a
    // guard one column further out hangs off nothing.
    span(-2, 0, 1, C.brass, 2);                     // the trigger guard
    span(1, 17, 2, BARREL);                         // the barrel
    const band = at(6);                             // one barrel band, read as one
    p.rect(band[0] - 1, band[1] - 1, 2, 3, C.brass.body);
    p.rect(band[0] - 1, band[1] - 1, 2, 1, C.brass.lit);
    const sight = at(15, -1);                       // on the barrel. At -2 it
    p.rect(sight[0], sight[1], 1, 2, C.steel.body); // was a speck in mid-air
    const m = at(19);
    info.mark('muzzle', Math.round(m[0]), Math.round(m[1]));
  }

  // --------------------------------------------------------- the key ------
  // At this size it can be a real key instead of a cross of spokes: a steel
  // winding plate riveted between his shoulder blades, a square shaft out of
  // it, and an oval bow - the loop you grip - turning on the end.
  //
  // The bow is drawn as a RING, not a blob. Being able to see through it is
  // the whole difference between a key and a knob. Seen flat on it is that
  // ring; seen edge on it is a bar; and the width swinging between the two is
  // how a flat shape turns in a drawing that never rotates anything.
  // The plate the key turns in, riveted to the back of his coat. Painted
  // separately because it sits ON the tunic while the shaft and the bow are
  // behind it, and one drawing cannot be on both sides of another.
  function windingPlate(p, cx, cy, ux, uy) {
    const w = uy ? 4 : 3, h = uy ? 3 : 4;
    p.rect(cx - (uy ? 2 : 1), cy - (uy ? 1 : 2), w, h, far(C.steel).shade);
    p.px(cx - (uy ? 1 : 0), cy - (uy ? 0 : 1), far(C.steel).body);
  }

  function drawKey(p, cx, cy, turn, r, ux = -1, uy = 0, info) {
    const sx = cx + ux * 3, sy = cy + uy * 3;
    p.limb(cx, cy, sx, sy, 2, r);                   // the square shaft

    // Always a ring, never a bar. A flat shape turned edge-on used to be
    // drawn as a filled rectangle, which the rim pass lit up into a yellow
    // stick on his back; squashing the ring down to two pixels across keeps
    // the hole in it, and the hole is the whole difference between a key and
    // a lump of brass. It darkens as it turns away from the lamp as well,
    // which is both true of brass and the thing that stops it shouting.
    // The ring's width is CLAMPED. Left to swing freely between a disc and a
    // line it moved his silhouette's left edge five pixels twice a loop, on a
    // body eighteen wide - so the biggest thing happening in his idle was a
    // piece of hardware behind his back, and the eye went there instead of to
    // him. Between two and a bit more than three it still reads as a loop
    // turning, and the turn is carried by the bright pixel travelling round
    // the bow, which is where a turn should be read from anyway.
    const open = Math.abs(Math.cos(turn * Math.PI * 2));   // 1 flat on, 0 edge on
    const thin = 2 + open * 1.2, lng = 3.2;
    const vert = uy !== 0;
    const bx = sx + ux * (1 + (vert ? 0 : thin)), by = sy + uy * (1 + (vert ? thin : 0));
    const ex = vert ? lng : thin, ey = vert ? thin : lng;
    // One step up from where this sat. See the note on the keyb ramp.
    p.ring(bx, by, ex, ey, open > 0.6 ? r.light : r.body);
    const a = turn * Math.PI * 2;                          // the gleam goes round
    p.px(bx + Math.cos(a) * (vert ? lng : thin),
         by - Math.sin(a) * (vert ? thin : lng), r.lit);
    if (info) info.mark('key', Math.round(bx), Math.round(by));
  }

  // --------------------------------------------- the clockwork, seen ------
  // A brass-rimmed window in his chest with a gear caught behind it. The
  // clockwork has to be visible somewhere on the FRONT of him or he is just a
  // soldier in a red coat, and this is small enough to sit under the cross
  // belt without taking the drawing over.
  //
  // A two-tooth gear, seen through a 3x3 glass, turning 45 degrees a step.
  // Four positions, four pixels changing on every one of them. The old
  // window was 4x4 with a 2x2 glass and a single pixel hopping between two
  // corners: two changed pixels, which is small enough that the eye reads
  // the window as a painted-on detail rather than as something running.
  // The tooth positions, as offsets from the centre of the glass:
  const GEAR = [[-1, 0], [-1, -1], [0, -1], [1, -1]];   // 0, 45, 90, 135 deg
  function escapement(p, x, y, tick) {
    p.rect(x, y, 5, 5, C.brass.shade);
    p.px(x + 4, y, C.brass.light);                  // one corner catching it
    p.px(x + 3, y, C.brass.body);
    p.px(x, y + 4, C.brass.dark);
    p.rect(x + 1, y + 1, 3, 3, '#0b0f17');          // the dark behind the glass
    const cx = x + 2, cy = y + 2;
    const t = GEAR[((Math.round(tick) % GEAR.length) + GEAR.length) % GEAR.length];
    p.px(cx, cy, C.steel.body);                     // the arbor
    p.px(cx + t[0], cy + t[1], C.steel.light);      // and its two teeth
    p.px(cx - t[0], cy - t[1], C.steel.shade);      // the far one, in shadow
  }

  // ----------------------------------------------------- limbs, boots -----
  // pitch rolls the foot: the heel reaches down as he lands on it, the toe
  // reaches down as he pushes off it. A flat foot plants and unplants at one
  // point, and a body can only travel as far as that point moves; a foot that
  // rolls stays on the ground through the whole of the heel-to-toe distance
  // as well, which is several pixels he was not getting.
  function boot(p, x, y, r, pitch = 0) {            // y = the top row of the boot
    // The roll happens about the end that is on the floor, so it must not
    // make the boot DEEPER. Both pitched branches draw a row below the flat
    // sole, so a pitched boot starts a row higher and its lowest row lands
    // exactly where a flat sole's does. Without this the toe or the heel is
    // drawn a row into the floorboards - six poses for three reviews, and
    // four more once the run was finely sampled, because half a pixel of
    // lift rounds the boot back down onto the boards it had just left.
    if (pitch) y -= 1;
    p.round(x, y, 7, 4, r);
    p.rect(x, y + 3, 8, 1, r.dark);                 // the sole, out over the toe
    if (pitch > 0) {                                // up on the toe
      p.rect(x + 4, y + 3, 4, 1, r.body);
      p.rect(x + 4, y + 4, 4, 1, r.dark);
      p.rect(x + 5, y + 2, 2, 1, C.brass.shade);
      p.px(x + 6, y + 2, C.brass.body);
      return;
    }
    if (pitch < 0) {                                // down on the heel
      p.rect(x, y + 3, 4, 1, r.body);
      p.rect(x, y + 4, 4, 1, r.dark);
    }
    p.rect(x + 5, y + 1, 2, 1, C.brass.shade);      // a brass toe cap
    p.px(x + 6, y + 1, C.brass.body);
  }

  // The sleeve of his coat, not a separate blue limb: red, with a brass
  // cuff and a bare enamel hand. Four pixels and three, because five across
  // the shoulder covers most of a torso only eighteen wide.
  //
  // The legs were made honest by letting the pose name the FOOT and having
  // the solver place the knee. The arms could not be fixed that way, because
  // the hand is pinned to the rifle grip and moving it lets go of the gun -
  // so for a while the arms kept the bones and lost the promise: a third of
  // them asked for a hand further off than UPPER + FORE reaches, and the
  // forearm quietly stretched to carry the difference. Ten pixels of forearm
  // on a seven pixel bone, in the idle, which is the pose he is in most.
  //
  // The shoulder travels instead. That is what a shoulder girdle does when
  // you reach past your arm's length, it is two pixels at the very worst on
  // a torso eighteen wide, and the bones come out the length they were cast
  // at. Anything the roll cannot absorb clamps the hand - and the test suite
  // fails on a single clamped pixel, so the clamp is a floor, not a crutch.
  const ROLL = 2;
  function arm(p, sx, sy, hx, hy, r, hand) {
    const a = Pose.reach(sx, sy, hx, hy, UPPER, FORE, 1, ROLL);
    sx = a.ax; sy = a.ay; hx = a.bx; hy = a.by;
    const ex = Math.round(a.j.x), ey = Math.round(a.j.y);
    p.limb(sx, sy, ex, ey, 4, r);                   // the upper arm
    p.limb(ex, ey, hx, hy, 3, r);                   // the forearm
    p.px(ex + 1, ey, r.light);                      // the shoulder of the sleeve
    p.px(ex - 1, ey + 1, r.dark);
    p.rect(hx - 1, hy - 2, 3, 1, C.brass.body);     // the cuff
    p.px(hx + 1, hy - 2, C.brass.lit);
    p.round(hx - 2, hy - 1, 4, 3, hand);
  }

  // Same promise as the arm, and the knee buckles forward, which is the only
  // direction a knee goes.
  function leg(p, hx, hy, k, r, br, thigh = THIGH, shin = SHIN) {
    const ax = hx + k.fx, ay = FOOT - 3 - k.lift;
    const j = Pose.joint(hx, hy, ax, ay, thigh, shin, -1);
    const kx = Math.round(j.x), ky = Math.round(j.y);
    p.limb(hx, hy, kx, ky, 5, r, true);             // the thigh, turned over
    p.limb(kx, ky, ax, ay, 4, r);                   // the shin
    p.px(kx + 1, ky, C.steel.light);                // the rivet at the knee
    p.px(kx - 1, ky + 1, r.dark);
    p.px(kx + 2, ky - 1, C.steel.body);             // and the paint chipped off it
    boot(p, ax - 2, ay, br, k.pitch || 0);
  }

  // ---------------------------------------------------------- upright -----
  function paintUp(p, R, info) {
    const hipY = HIP + R.squash;
    const torsoTop = hipY - R.tors + 1;
    const headBot = torsoTop - 1;
    const headTop = headBot - HEAD_H + 1;
    const shY = torsoTop + 3;
    // The lean is a shear: the shoulders are R.lean ahead of the hips and
    // every row in between takes its share, so the tunic bends rather than
    // sliding sideways in one piece.
    const shear = i => Math.round(R.lean * (R.tors > 1 ? 1 - i / (R.tors - 1) : 0));
    const s0 = shear(0);
    const headX = HEAD_X + s0 + R.headX, headY = headTop + R.headY;

    const g = R.gun, u = g ? dirOf(g.ang) : null;
    const onGun = d => ({ x: g.x + u.x * d, y: g.y + u.y * d });
    const frontHand = g ? onGun(R.brace ? 6 : -3)
                        : { x: SH_F + s0 + R.front.hx, y: shY + R.front.hy };
    const backHand = (g && R.brace) ? onGun(-2)
                        : { x: SH_B + s0 + R.back.hx, y: shY + R.back.hy };

    // --- behind him: the key, the far arm, the far leg --------------------
    const keyX = BL + shear(3), keyY = torsoTop + 3;
    drawKey(p, keyX, keyY, R.key, C.keyb, -1, 0, info);
    arm(p, SH_B + s0, shY, backHand.x, backHand.y, far(C.red), far(HAND));
    leg(p, HIP_B, hipY, R.legB, far(C.trous), far(C.boot), R.thigh, R.shin);
    // A coat tail streaming behind him. Only poses that ask for one have it.
    if (R.tail) {
      const ty = hipY - 4;
      p.tri(BL + 2, ty, BL + 2, ty + 5, BL - R.tail, ty + 6 - Math.round(R.tail / 2), C.red.shade);
    }

    // --- the tunic --------------------------------------------------------
    // A tin cylinder with a coat painted on it. Drawn as rows so the shear
    // can bend it: shade and shade round the back, mid, then body across
    // the barrel, then sheen, then light and light down the chest. Four
    // bands of falloff on the widest surface he has.
    const n = R.tors, beltI = n - 4;
    for (let i = 0; i < n; i++) {
      const y = torsoTop + i, sx = shear(i);
      // Three rows of coat below the belt, kicking wider as they go. Without
      // them the tunic just stops at the waist and he reads as a torso on
      // two sticks rather than a soldier in a coat.
      // One pixel of flare behind him, two in front. Flared the same both
      // ways it was a bell over a straight column, and a bell is a skirt.
      const fb = i > beltI ? 1 : 0;
      const ff = i > beltI ? (i === n - 1 ? 2 : 1) : 0;
      const x = BL + sx - fb, w = BOX.w + fb + ff;
      const r = i === beltI ? C.navy : C.red;
      p.rect(x, y, w, 1, r.body);
      p.rect(x, y, 2, 1, r.shade);                  // the fold round his back
      p.px(x + 2, y, r.mid);                        // half-tone out of the fold
      p.rect(x + w - 2, y, 2, 1, r.light);          // the light down his chest
      p.px(x + w - 3, y, r.sheen);                  // and half-tone into it
      if (i === 0) p.rect(x + 2, y, w - 4, 1, r.light);
      if (i === n - 1) {                            // the hem, in shadow and
        p.rect(x, y, w, 1, r.dark);                 // broken, not ruled
        p.px(x + 2, y, r.shade);
        p.px(x + w - 4, y, r.shade);
      }
      // The dither that used to sit here - a shade pixel on every other
      // row at x+2 - was a half-tone made out of alternation because the
      // palette had no half-tone in it. It has mid now, on every row, so
      // the curve is a curve rather than a flicker.
    }

    // the collar, the epaulettes, the cross belt, the buttons, the buckle
    p.rect(BL + 4 + s0, torsoTop, 11, 1, C.brass.shade);
    p.rect(BL + 9 + s0, torsoTop, 4, 1, C.brass.body);
    const e1 = shear(1);
    p.rect(BL + 1 + e1, torsoTop + 1, 4, 1, C.brass.shade);
    p.rect(BL + 13 + e1, torsoTop + 1, 5, 1, C.brass.body); // a step down: in
    p.px(BL + 17 + e1, torsoTop + 2, C.brass.shade);         // brass.light this
                                                             // read as a flame
    // The cross belt: over the FAR shoulder and down to the near hip. The
    // other way round - which is how it started - puts the top of it under
    // the near arm, and all that is left is a pale slash across his ribs.
    // Two pale pixels on a red chest, and most of the reason the silhouette
    // reads as a uniform rather than a coat.
    p.seg(BL + 3 + e1, torsoTop + 2, BL + 13 + shear(beltI - 1), torsoTop + beltI - 1,
          2, C.strap.body);
    p.seg(BL + 4 + e1, torsoTop + 2, BL + 14 + shear(beltI - 1), torsoTop + beltI - 1,
          1, C.strap.light);
    // Counted UP FROM THE BELT and fixed at three pairs. Counted down from
    // the collar, the loop's bound was the torso's height - so a fourth pair
    // of buttons appeared on his chest for three frames of the idle and went
    // away again, two bright pixels popping on a dark red chest for 38% of
    // the loop. The belt is the landmark that moves with the body.
    for (let j = 1; j <= 3; j++) {
      const i = beltI - j * 2;
      if (i < 1) continue;
      const sx = shear(i);
      p.px(BL + 11 + sx, torsoTop + i, C.brass.light);
      p.px(BL + 14 + sx, torsoTop + i, C.brass.lit);
    }
    // Anchored to the belt as well, or the clockwork window slides down his
    // chest as he dies. Five rows now, so it starts one higher and ends on
    // the row above the belt - they touch, which is why the window reads as
    // set into the tunic rather than floating on it.
    //
    // Clamped like the buttons two lines up. Nothing in this character has a
    // torso shallower than 10, which leaves one row of headroom, and nine
    // more characters are going to write their own tors tables against this
    // same paint function.
    const escI = Math.max(1, beltI - 5);
    escapement(p, BL + 3 + shear(escI), torsoTop + escI, R.tick);
    windingPlate(p, keyX, keyY, -1, 0);
    const bx = shear(beltI);
    p.rect(BL + 12 + bx, torsoTop + beltI, 3, 1, C.brass.lit);   // the buckle
    p.px(BL + 1 + bx, torsoTop + beltI, C.navy.light);
    // Paint chipped off a toy that has been played with: bare steel at the
    // hem and a scratch across the ribs.
    p.rect(BL + 2 + shear(n - 1), torsoTop + n - 1, 3, 1, C.steel.shade);
    p.px(BL + 16 + shear(n - 2), torsoTop + n - 2, C.steel.body);

    // --- the near leg -----------------------------------------------------
    leg(p, HIP_F, hipY, R.legF, C.trous, C.boot, R.thigh, R.shin);

    // --- the neck, then the head ------------------------------------------
    // Drawn to whatever height the pose has left between his chin and his
    // collar, so a head thrown back cannot leave a hole where his throat is.
    const neckTop = headY + HEAD_H;
    if (neckTop < torsoTop) {
      p.rect(headX + 3, neckTop, 3, torsoTop - neckTop, C.face.shade);
      p.rect(headX + 3, neckTop, 1, torsoTop - neckTop, C.face.dark);
    }


    // A toy's face is PAINTED ON, not sculpted: enamel, a hard gloss
    // highlight, and a dab of red on the cheek. Nothing here could be mistaken
    // for a person, which is the point.
    //
    // It is a PROFILE, so he has one eye. He used to have two, with the far
    // brow and the far eye on the back of his skull and the far cheek brighter
    // than the near one; and the brow sat directly on the eye, which fused
    // into a 3x2 navy block that read as a lens. With a second hard bar across
    // the mouth row and nothing between them, the whole face read as a skull.
    // One eye, a row of daylight above it, a thinner moustache lifted clear of
    // the mouth, and the cheek on the side you can actually see.
    info.mark('headTop', headX + 4, headY);
    info.mark('eye', headX + 6, headY + 3);                       // the game draws a grimace off it
    p.round(headX, headY, HEAD_W, HEAD_H, C.face);
    p.rect(headX + 1, headY + 1, HEAD_W - 2, 1, C.face.light);   // the forehead
    p.rect(headX + 1, headY + 5, HEAD_W - 2, 1, C.face.shade);   // the jaw
    p.rect(headX, headY + 1, 1, 5, C.face.shade);                // back of the head
    p.px(headX, headY + 4, C.face.dark);
    p.px(headX + 6, headY + 1, C.face.lit);                      // gloss on the enamel
    p.px(headX + 6, headY + 3, C.navy.dark);                     // the eye, one pixel
    p.px(headX + HEAD_W, headY + 4, C.face.body);                // the nose, proud of
                                                                 // him, below the eye
    p.px(headX + 4, headY + 4, C.red.body);                      // the painted cheek
    p.rect(headX + 5, headY + 5, 2, 1, C.navy.shade);            // the moustache, soft
    p.px(headX + 7, headY + 5, C.navy.dark);                     // and darker at the tip
    p.rect(headX + 4, headY + 6, 4, 1, C.face.shade);            // the chin: NOT a bar
    p.px(headX + 6, headY + 6, C.face.dark);                     // the mouth in it

    // --- the shako --------------------------------------------------------
    const cx0 = headX - 1 + R.capX, brimY = headY - 1 + R.capY;
    const crownTop = brimY - 6;
    info.mark('capBrim', cx0 + 5, brimY);
    p.round(cx0, crownTop, CAP_W, 6, C.navy, true);   // the crown is a drum
    p.rect(cx0 + CAP_W - 3, crownTop + 1, 2, 4, C.navy.light);   // lit down the front
    p.px(cx0 + 1, crownTop + 1, C.navy.dark);
    // HIS CAP CARRIES NO BADGE, and that is the decision, not an omission.
    // It wore an abstract brass plate, then a cogwheel meant to say clockwork.
    // Reading the baked pixels rather than the source: the plume is painted
    // after it and covered the top tooth, so what shipped was a brass bar with
    // a stub - and even uncovered, four arms round a dark hub is a small gold
    // cross, which on a dark military cap is exactly the shape this project
    // has written a rule against. It was invisible at game size in any case.
    // A plain brass band carries no symbol at all, which is the point of it.
    // The clockwork is said on his chest instead, by a window with a moving
    // part in it, which cannot be read as an emblem.
    p.rect(cx0, brimY - 1, CAP_W, 1, C.brass.shade);             // the band
    p.rect(cx0 + 7, brimY - 1, 3, 1, C.brass.light);
    p.rect(cx0 - 1, brimY, CAP_W + 2, 1, C.navy.dark);           // the brim
    p.rect(cx0, brimY, CAP_W, 1, C.navy.shade);
    p.px(cx0 + CAP_W, brimY, C.navy.body);
    // The plume. Cloth arrives late at everything, so plumeX swings it a
    // frame behind whatever the head just did - that lag is most of what
    // makes a pose feel like it came from somewhere.
    const px0 = cx0 + 7, pw = R.plumeX;
    p.tri(px0, crownTop + 1, px0 + 3, crownTop + 1, px0 + 1 + pw, crownTop - 6, C.red.body);
    p.tri(px0 + 2, crownTop + 1, px0 + 3, crownTop + 1, px0 + 2 + pw, crownTop - 5, C.red.light);
    p.px(px0 + 1 + pw, crownTop - 6, C.red.lit);
    p.px(px0, crownTop, C.red.dark);

    // --- the rifle and the near arm, over everything -----------------------
    if (g) drawGun(p, g, info);
    arm(p, SH_F + s0, shY, frontHand.x, frontHand.y, C.red, HAND);
  }

  // ------------------------------------------------------------ flat ------
  // Wound right down, face on the floor. A body on the floor is a different
  // drawing, not a rig value, so it gets its own few lines rather than a
  // special case threaded through the one above. Laid out left to right -
  // boots, legs, tunic, head, cap - so the shapes read in a row instead of
  // piling up into a heap you cannot name.
  //
  // `settle` is the difference between the two frames of it: the moment he
  // lands, and a beat later when everything has stopped.
  function paintDown(p, R, info) {
    const G = FOOT, s = R.flat >= 2 ? 1 : 0;

    // The rifle, let go of: mostly under him, the barrel out past his boots.
    drawGun(p, { x: 20, y: G - 1, ang: 182 }, info);   // pulled in: at 15 the
                                                       // muzzle fell off the frame

    // The legs, trailing away behind him. Far one first and a row higher, so
    // the two read as two rather than as one thick leg.
    p.limb(30, G - 7 + s, 23, G - 4, 5, far(C.trous), true);
    p.limb(23, G - 4, 17, G - 3, 4, far(C.trous));
    boot(p, 10, G - 5, far(C.boot));
    p.limb(30, G - 4, 23, G - 2, 5, C.trous, true);
    p.limb(23, G - 2, 17, G - 1, 4, C.trous);
    boot(p, 10, G - 3, C.boot);

    // The coat, on its side: the hem crumpled to the left, the collar to the
    // right, the belt straight across the middle of it.
    p.round(24, G - 10, 15, 10, C.red, true);
    p.rect(24, G - 9, 2, 8, C.red.dark);                   // the hem, crumpled
    p.rect(25, G - 1, 13, 1, C.red.dark);                  // in his own shadow
    p.rect(25, G - 2, 4, 1, C.steel.shade);                // bare steel at the hem
    p.rect(28, G - 10, 1, 10, C.navy.shade);               // the belt
    p.px(28, G - 6, C.brass.lit);                          // the buckle
    p.seg(35, G - 10, 31, G - 3, 2, C.strap.body);         // the cross belt
    p.seg(36, G - 10, 32, G - 3, 1, C.strap.light);
    p.rect(36, G - 10, 3, 2, C.brass.shade);               // the collar
    p.px(38, G - 9, C.brass.light);
    p.px(33, G - 8, C.brass.light);                        // the buttons
    p.px(33, G - 5, C.brass.lit);

    // Up in the light now instead of round his back, and stopped dead: the
    // one thing on screen that says what has actually happened to him. In
    // full brass here, not the dim bronze he wears it in.
    drawKey(p, 31, G - 10, s ? 0 : 0.1, C.keyb, 0, -1, info);  // the same bronze
                                                               // he wears upright
    windingPlate(p, 31, G - 10, 0, -1);
    // These next two lines were both painted in the wrong colour entirely
    // for three passes, and no test in this repository could see it. round()
    // takes a RAMP and was handed the colour string HAND.shade, so r.body
    // came out undefined; oval() takes a COLOUR and was handed the C.face
    // ramp object. Assigning either to ctx.fillStyle is silently ignored by
    // the canvas, so both shapes came out in whatever was painted just
    // before them: the hand in far steel off windingPlate, and HIS HEAD IN
    // BRASS off the collar - 24 of the 51 pixels in it. These two frames
    // hold for 609 ticks, so that was a gold-headed soldier for the whole of
    // every death screen. Paint throws on both mistakes now.
    p.round(21, G - 3 + s, 4, 3, HAND_DOWN);               // a hand, let go of it all

    // His head, cheek on the floor. An oval, not a box: a row off each end,
    // the back of the skull turned away from you and in shade, the lamp along
    // the top, and the floor dark underneath him.
    p.rect(37, G - 6, 4, 3, C.brass.shade);                // the collar, bridging
    p.px(39, G - 5, C.brass.light);
    p.oval(44, G - 4, 5, 3, C.face.body);                  // the head itself
    p.rect(40, G - 6, 2, 6, C.face.shade);                 // the back of his skull
    p.rect(40, G - 5, 1, 4, C.face.dark);
    p.rect(42, G - 7, 5, 1, C.face.light);                 // the lamp along the top
    p.rect(42, G - 1, 6, 1, C.face.dark);                  // the floor underneath
    p.px(44, G - 6, C.face.lit);                           // the gloss, still on him
    p.rect(44, G - 5, 4, 1, C.navy.shade);                 // the brow
    p.rect(44, G - 4, 4, 1, C.navy.dark);                  // the eye, painted shut
    p.rect(42, G - 3, 2, 1, C.red.light);                  // the cheek, still rosy
    p.rect(45, G - 3, 4, 1, C.navy.dark);                  // the moustache
    p.px(45, G - 3, C.navy.shade);
    p.rect(46, G - 2, 2, 1, C.face.dark);                  // the mouth
    p.px(49, G - 4, C.face.light);                         // the tip of his nose
    p.rect(42, G - 2, 3, 1, C.brass.shade);                // the chin strap

    // The shako, rolled on ahead of him.
    p.round(51, G - 6 - s, 10, 6, C.navy, true);
    p.rect(51, G - 2 - s, 9, 1, C.brass.shade);            // the band, and
                                                           // no badge, as above
    p.rect(50, G - 1 - s, 11, 1, C.navy.dark);             // the brim, flat down
    p.tri(55, G - 6 - s, 58, G - 6 - s, 61, G - 10 - s, C.red.body);
    p.px(61, G - 10 - s, C.red.lit);                       // the plume, bent under
  }

  const paint = (p, R, info) => (R.flat ? paintDown : paintUp)(p, R, info);

  // ------------------------------------------------------------ poses -----
  const poses = {};

  // --- idle -------------------------------------------------------------
  // Eight frames. Nothing dramatic: the key turns one full revolution, the
  // chest rises and falls, the escapement ticks, and the plume lags a frame
  // behind the chest. A character who is completely still reads as a bug, and
  // a wound-up one that is completely still reads as broken.
  // Measured off the old atlas, the whole of this loop moved the plume one
  // pixel, the hands one pixel, and the hips and the feet not at all: the
  // "breath" was one extra row of tunic, which simply translated the torso
  // and the head up together. That is not a breath, and a wound-up soldier
  // standing dead still for a second and a half is the note the owner gave
  // twice.
  //
  // So: four things, each one frame behind the one above it, which is what
  // makes a body look like a body rather than a diagram. The chest fills, the
  // hips settle a row under it, the head bobs and sways a frame late, and the
  // plume arrives two frames after the head. The feet never move.
  const IDLE_N = 16;
  const TAU = Math.PI * 2;
  // One breath, in and out, over the whole loop. Everything else is this
  // curve read at a lag.
  const breath = i => (1 - Math.cos(TAU * ((i + IDLE_N) % IDLE_N) / IDLE_N)) / 2;
  const sway   = i => Math.sin(TAU * ((i + IDLE_N) % IDLE_N) / IDLE_N);
  // Where the top of his head has to be. The chest can only fill by whole
  // rows and the hips can only settle by whole rows, so left to themselves
  // they land on the same frame and move his head two rows at once. The
  // head's own offset is then whatever it takes to put the crown on this
  // line - which keeps every step to a single pixel by construction
  // instead of by luck. headTop = HIP + squash - tors - HEAD_H + 1 + headY.
  const IDLE_CROWN = i => 20 - Math.round(3 * breath(i));
  for (let i = 0; i < IDLE_N; i++) {
    const b = Math.round(breath(i));
    const hip = 1 - b, tors = 13 + b;
    const headY = IDLE_CROWN(i) - (HIP + hip - tors - HEAD_H + 1);
    const swayX = Math.round(sway(i - 2));          // the head, lagging
    poses['idle' + (i + 1)] = rig({
      squash: hip, tors, key: i / IDLE_N, tick: (i >> 1) & 3,
      headY, headX: swayX, capX: swayX,
      plumeX: Math.round(sway(i - 4) + breath(i - 4)),   // two behind the head

      // Out at his side and clear of the silhouette entirely. Through his
      // body it was a grey pole with a brown lump on the end of it. Two rows
      // higher than it was, or the butt is buried in the floor he stands on.
      // The rifle came IN three pixels when the arms were measured. Held at
      // x 42 the grip was 14.5 to 15.2 px from a shoulder that reaches 12,
      // which is where the ten-pixel forearm came from; at 39 it is 12.3 to
      // 13.0 and the shoulder roll covers the rest. It is a better drawing
      // besides - a man standing at ease holds his rifle against himself,
      // not out at arm's length.
      gun: { x: 39, y: 36 - b, ang: 78 + b },
      legB: { fx: 1 }, legF: { fx: -1 },
      back: { hx: -3, hy: 9 - b },
    });
  }

  // --- the run ----------------------------------------------------------
  // One stride as four phases - contact, down, pass, up - and the cycle is
  // that table twice with the legs swapped. Generated rather than typed out,
  // so the two halves of the cycle cannot drift apart however much the table
  // is fiddled with.
  //
  // The weight is in `squash`: the hips drop onto the leading foot and rise
  // as he pushes off the toe, with the feet staying where they are. Without
  // that the legs just scissor and he looks like he is being dragged along.
  //
  // WHAT A STRIDE CAN BE. His leg is nine pixels of bone and his hip is eight
  // rows above his ankle standing, so a planted foot can only be as far out as
  // sqrt(81 - dy^2) - about six pixels at the top of the bounce and about
  // eight at the bottom of it. The old table asked for eight everywhere and
  // the limbs simply stretched to oblige, which is why the same shin measured
  // five pixels in one frame and one in the next. Every row below is inside
  // what the bones can reach, and was checked rather than guessed.
  //
  // That buys about eleven pixels of ground a step where the old table claimed
  // twelve, so the ground has to come from CADENCE instead: the holds go from
  // 4,3,4,3 to a flat 2, which is 16 ticks a cycle rather than 28. With the
  // heel-to-toe roll on top he now covers eighty-three pixels a second
  // against the game's 190, where before it was fifty-one. He still slips -
  // a toy with short legs in a long coat cannot stride like a sprinter, and
  // the run speed is a settled control that is not mine to change - but it is
  // most of the way from skating to running, and the beat now comes from the
  // hips rather than from the frame holds.
  //
  // He runs at PORT ARMS, both hands on the rifle. A pumping back arm is the
  // usual way to carry a run, but on a body this width it barely clears the
  // tunic; the rifle rising and falling with the stride reads from any
  // distance, and it is what a soldier actually does at a run.
  //
  // IT IS A RUN AND NOT A MARCH, and that is a decision rather than an
  // accident. Buying ground back out of contact time left every one of the
  // eight frames with a foot on the floor - which made it a fast walk, under
  // a clip still called run, and nobody had said so. Two things settled it.
  //
  // The first is the slip. He covers twenty-five pixels of ground a step and
  // his foot covers eleven, so whenever a foot is down it is visibly sliding;
  // the only frames that do not slide are the ones where nothing is touching.
  // Four planted frames meant three sliding transitions of 1.3, 2.3 and 3.3
  // pixels. Lifting the toe-off clear removes the worst of those and lets the
  // pass frame take its ground, so the two that remain are 1.3 and 0.3. The
  // flight frame is not a cost paid for weight - it is the cheapest pixel of
  // honesty in the cycle.
  //
  // The second is that a hundred and ninety pixels a second has to READ as a
  // run when the player holds the stick over, and a planted foot at that
  // speed reads as a moonwalk however good the hips are.
  //
  // So frames 4 and 8 have both feet off the floor: the pushing foot one
  // pixel up and still pitched onto its toe, the front foot two up and
  // reaching. Small, because a tin toy weighs a lot for its size and does not
  // bound.
  //
  // AND A WARNING FOR THE NINE CHARACTERS AFTER HIM. Every one of them will
  // be tempted to inherit this table, and a shared no-flight cycle is exactly
  // how a game like this ends up with a ranked uniformed mass marching in
  // step - which is the one composition this project has rules against. Each
  // character decides its own gait on purpose. Nothing marches, and nothing
  // marches in formation with anything else.
  //
  // `lead` and `trail` are the same physical leg four phases apart, so each
  // row can be read as one leg's whole journey: strike at +6, under him,
  // push off behind, leave the floor, swing through high, reach forward.
  const STRIDE = [
    // contact: he lands on the heel, out in front, hips already coming down
    { squash:  2, lean: 5, gunY:  1, gunAng: -18, plume:  2, capY: 0,
      lead:  { fx:  6, lift: 0, pitch: -1 },   // the heel is ON it
      trail: { fx: -6, lift: 4 } },
    // down: the weight arrives and the standing knee folds right up
    { squash:  5, lean: 4, gunY:  2, gunAng: -22, plume:  3, capY: 1,
      lead:  { fx:  1, lift: 0 },
      trail: { fx: -4, lift: 6 } },
    // pass: the free knee drives through under him, its heel tucked up
    // behind. The stance foot is at -5 rather than -3 because this is now
    // the last frame it is on the floor, so it has to take the ground the
    // toe-off frame used to.
    { squash:  3, lean: 4, gunY:  0, gunAng: -14, plume: -1, capY: 1,
      lead:  { fx: -5, lift: 0 },
      trail: { fx:  2, lift: 6 } },
    // up: AIRBORNE. He has rolled off the toe and left the floor, and the
    // front foot is reaching for it. Both feet clear - see the note above.
    // The squash goes NEGATIVE here, which it could not sensibly do while
    // this frame still had a foot on the ground: at the one moment nothing
    // is touching, he is at full extension and at the top of the bounce.
    // That is also where the hip travel lost to the shorter stride comes
    // back from - the cycle covers six rows again rather than four.
    { squash: -1, lean: 3, gunY: -1, gunAng: -10, plume: -2, capY: 0,
      lead:  { fx: -6, lift: 3, pitch: 1 },
      trail: { fx:  5, lift: 2 } },
  ];
  // The cycle the table describes, flattened to front and back legs. Frames
  // 0-3 lead with the front leg and 4-7 with the back one; written this way
  // the eight are one continuous sequence that can be blended through.
  const CYCLE = [];
  for (let i = 0; i < 8; i++) {
    const s = STRIDE[i % 4], swap = i >= 4;
    CYCLE.push({ squash: s.squash, lean: s.lean, gunY: s.gunY, gunAng: s.gunAng,
                 plume: s.plume, capY: s.capY,
                 legF: swap ? s.trail : s.lead, legB: swap ? s.lead : s.trail });
  }
  const tw = (a, b, t) => a + (b - a) * t;
  const twLeg = (a, b, t) => ({ fx: tw(a.fx, b.fx, t), lift: tw(a.lift, b.lift, t),
                                pitch: tw(a.pitch || 0, b.pitch || 0, t) });
  const twPhase = (a, b, t) => ({
    squash: tw(a.squash, b.squash, t), lean: tw(a.lean, b.lean, t),
    gunY: tw(a.gunY, b.gunY, t), gunAng: tw(a.gunAng, b.gunAng, t),
    plume: tw(a.plume, b.plume, t), capY: tw(a.capY, b.capY, t),
    legF: twLeg(a.legF, b.legF, t), legB: twLeg(a.legB, b.legB, t),
  });
  // Fractions survive all the way to the paint call, which rounds every
  // coordinate it is given - so a half-pixel of lift is a real half-pixel
  // of blend and not a rounding error introduced here.
  const RUN_N = 16;
  for (let i = 0; i < RUN_N; i++) {
    const at = i / 2, lo = Math.floor(at) % 8, hi = Math.ceil(at) % 8;
    const s = (i & 1) ? twPhase(CYCLE[lo], CYCLE[hi], 0.5) : CYCLE[lo];
    poses['run' + (i + 1)] = rig({
      squash: s.squash, lean: s.lean, brace: true, key: i / RUN_N,
      // The gear turns a quarter of the way round every four ticks here
      // against every twelve in the idle: three times the speed, because
      // he is spending three times the spring. Not every frame - at
      // sixteen frames of one tick that would be a 30Hz flicker.
      tick: (i >> 2) & 3,
      // capY comes from the table now. It used to be
      //   capY: s.squash > 0 ? 1 : 0,  capX: s.squash < -1 ? -1 : 0
      // which was written against an older set of squash values; the current
      // ones are 2, 5, 3, 1 - always above zero and never below minus one -
      // so both conditions had quietly become constants and the shako had
      // stopped reacting to the stride at all. The derivation: a heavy hat
      // arrives late, so it presses DOWN on him while he is rising out of
      // the compression and floats while he is dropping into it. Squash
      // falling, cap down; squash rising, cap level. The horizontal channel
      // is deliberately not revived - at two ticks a frame anything that
      // alternates reads as a flicker rather than as lag, and the plume
      // already carries the horizontal story.
      plumeX: s.plume, capY: s.capY,
      gun: { x: 38, y: 33 + s.gunY + s.squash, ang: s.gunAng },
      legF: s.legF,
      legB: s.legB,
    });
  }
  // THE FRAMES A FOOT LANDS ON, read off the table rather than typed: the
  // footstep in game.js hangs on these. The contact row is the one whose
  // leading foot is on the floor (lift 0) and furthest out in front - the
  // heel strike. Each leg leads for four of CYCLE's eight rows, and only the
  // even run frames are a row rather than a blend, so the run frames that
  // ARE that row, once per leg, are the two contacts. Re-time the clip or
  // reorder the table and the steps follow; typing 0 and 8 in game.js and
  // again in the test meant a check comparing a number with itself.
  const onFloor = STRIDE.map((s, k) => k).filter(k => STRIDE[k].lead.lift === 0);
  const CONTACT = onFloor.reduce((b, k) => (STRIDE[k].lead.fx > STRIDE[b].lead.fx ? k : b));
  const runContacts = Array.from({ length: RUN_N }, (_, i) => i)
    .filter(i => !(i & 1) && (i / 2) % STRIDE.length === CONTACT);

  // --- off the ground ---------------------------------------------------
  // Two frames each way, because one is a statue. Going up he is still
  // folded from the push; at the top he has opened out. Coming down he
  // reaches for the floor with the leading leg and the plume streams up.
  // These four were the idle with the feet apart - on the contact sheet you
  // could not tell them from each other, let alone from standing. Air poses
  // are where a platformer character sells its weight, so now: a hard tuck
  // going up, an open at the top, the legs splitting as he falls, and a reach
  // for the floor with the plume streaming up behind him.
  poses.rise1 = rig({ squash: -2, tors: 12, lean: 1, key: 0.125, plumeX: 4, capY: 1,
                      gun: { x: 37, y: 31, ang: -4 },
                      legF: { fx: 2, lift: 7, pitch: 1 }, legB: { fx: -1, lift: 6 },
                      back: { hx: -5, hy: 4 } });
  poses.rise2 = rig({ squash: -3, tors: 14, lean: -2, key: 0.25, plumeX: 5, capY: 1,
                      gun: { x: 38, y: 29, ang: 14 },
                      legF: { fx: 4, lift: 4 }, legB: { fx: -3, lift: 3 },
                      back: { hx: -7, hy: -1 } });
  poses.fall1 = rig({ squash: -1, tors: 13, lean: 0, key: 0.5, plumeX: -4, capX: -1,
                      gun: { x: 38, y: 33, ang: -2 },
                      legF: { fx: 5, lift: 3 }, legB: { fx: -5, lift: 5 },
                      back: { hx: -6, hy: 1 } });
  poses.fall2 = rig({ squash: 2, tors: 13, lean: 3, key: 0.75, plumeX: -5, capX: -2,
                      gun: { x: 39, y: 35, ang: -14 },
                      legF: { fx: 6, lift: 0, pitch: -1 }, legB: { fx: -4, lift: 4 },
                      back: { hx: -6, hy: 3 } });

  // --- arriving ---------------------------------------------------------
  // Three frames, and most of the weight in the game lives in the first one:
  // the hips drop seven rows into the knees, the tunic crushes two, the cap
  // bounces up off his head and the plume carries straight on down. Then two
  // frames of coming back up, which is what makes the drop read as a drop
  // rather than a crouch he was always in.
  // Six rows and not seven, and the feet brought in. At squash 7 the hip sits
  // ONE row above the ankle, and a nine-pixel leg folded into a one-pixel
  // vertical span has to put its knee about four pixels off the hip-ankle
  // line. For the front foot, which is ahead of the hip, that is upward and
  // fine. For the back foot, five pixels BEHIND the hip, the same buckle is
  // downward: the solver was putting that knee on row 49 - below its own
  // ankle - and the five-pixel thigh bar then reached row 51, two rows under
  // the floor, on the most emphatic frame in the game. It is not a solver
  // fault. It is a lunge, and that is what the numbers asked for.
  // I tried to keep the seventh row. There is no way to: at squash 7 the back
  // knee either lands on row 48 and still spills, or the fold goes degenerate
  // and the knee flips ABOVE the hip. Six rows with the feet twelve apart
  // rather than seventeen is still the deepest pose in the game, and it reads
  // as a crush rather than as a lunge he never meant to be in.
  poses.land1 = rig({ squash: 6, tors: 11, lean: 3, key: 0.5, plumeX: -3, capX: -2, headY: 1,
                      gun: { x: 37, y: 37, ang: -40 },
                      legF: { fx: 4 }, legB: { fx: -1 },
                      back: { hx: -5, hy: 6 } });
  poses.land2 = rig({ squash: 4, tors: 12, lean: 2, key: 0.625, plumeX: 2, capY: 1,
                      gun: { x: 38, y: 36, ang: -30 },
                      legF: { fx: 3 }, legB: { fx: -3 },
                      back: { hx: -4, hy: 8 } });
  poses.land3 = rig({ squash: 1, tors: 13, lean: 1, key: 0.75, plumeX: 1,
                      gun: { x: 38, y: 34, ang: -22 },
                      legF: { fx: 1 }, legB: { fx: -2 } });

  // --- firing -----------------------------------------------------------
  // Both hands on the rifle, one foot braced back. The recoil throws the
  // muzzle up and the shoulders back, knocks the shako askew and snaps the
  // plume forward; the game shoves the whole sprite back two pixels on top of
  // that. Then a settling frame, so the kick has somewhere to go.
  poses.aim = rig({ lean: 2, squash: 1, key: 0, brace: true,
                    gun: { x: 38, y: 33, ang: 0 },
                    legF: { fx: 5 }, legB: { fx: -5, pitch: 1 } });
  poses.recoil1 = rig({ lean: -2, squash: 2, key: 0.5, tick: 1, brace: true,
                        headX: -2, capX: -3, capY: 0, plumeX: 4,
                        gun: { x: 35, y: 32, ang: 24 },
                        legF: { fx: 5 }, legB: { fx: -6, pitch: 1 } });
  poses.recoil2 = rig({ lean: 0, squash: 1, key: 0.75, brace: true,
                        headX: -1, capX: -1, plumeX: 2,
                        gun: { x: 37, y: 33, ang: 9 },
                        legF: { fx: 5 }, legB: { fx: -5, pitch: 1 } });

  // Running and firing at once: the legs of the run, the upper body of the
  // aim. Built from the run poses rather than typed out again, so a change to
  // the run cycle reaches both.
  // The upper body used to SNAP when the trigger went down. The phase carry
  // in Anim holds the legs steady across the swap, and then the plume tip
  // moved 7 and 8 pixels sideways on a body eighteen wide - once going in and
  // once coming out, constantly, in a run-and-gun. Two causes, measured:
  //
  //   plumeX: -r.plumeX   negated the plume's lag for no reason anybody ever
  //                       wrote down, worth 4-5px of the jump on its own. The
  //                       plume lags the same way whether he is firing or not,
  //                       so it is simply inherited now.
  //   lean: 2             a flat 2 against the run's 5,4,4,3, worth the rest -
  //                       and it also left the clip the player lives in with
  //                       no horizontal life at all, the same value in all
  //                       eight frames. One pixel off the run's own lean
  //                       keeps the aiming body steadier than the running one
  //                       without standing it up, and keeps the swing.
  for (let i = 1; i <= RUN_N; i++) {
    const r = poses['run' + i];
    poses['runAim' + i] = rig(r, {
      brace: true, lean: Math.max(2, r.lean - 1), plumeX: r.plumeX,
      gun: { x: 38, y: 32 + r.squash, ang: 0 },
    });
  }

  // --- the rifle travelling ---------------------------------------------
  // His idle holds the rifle at ease, ang 78, butt by his boot. Every other
  // upright clip carries it across him between +2 and -22. There was nothing
  // between the two and no way to get there, so the muzzle moved 28 pixels in
  // a single frame - 44% of the frame width, on the longest object on him -
  // every time the player pushed the stick or let go of it, which is the
  // commonest input in the game. It read as the gun teleporting.
  //
  // Two frames each way at 50 and 16 degrees, so the swing is 78 -> 50 -> 16
  // -> -18 in four roughly even steps over four ticks.
  //
  // Each is built from the pose it is travelling TOWARDS, not from a new
  // drawing, because only the rifle is in transit. Going into the run his
  // legs are already running - they have to be, he is already moving at a
  // hundred and ninety pixels a second, and holding the idle's planted legs
  // for four ticks would trade a rifle cut for twelve pixels of foot-skate,
  // which is the thing an entire pass went into removing. Coming back to the
  // idle, and raising to fire from a standstill, his legs are planted,
  // because they are.
  //
  // I tried to have the second hand arrive on the rifle a frame before the
  // aim does, which is the order it happens in. It does not fit: braced from
  // the idle's upright shoulders the grips sit 14.4 and 15.6 px out against
  // a reach of 12 plus 2 of shoulder roll, and the arm test caught it. The
  // second hand comes on with the aim instead, and lift2 leans one pixel
  // into it so the body is already going somewhere.
  const HALF = { x: 38, y: 36, ang: 50 }, CARRY = { x: 38, y: 36, ang: 16 };
  poses.swing1 = rig(poses.run1,  { gun: HALF });
  poses.swing2 = rig(poses.run1,  { gun: CARRY });
  poses.lift1  = rig(poses.idle1, { gun: HALF });
  poses.lift2  = rig(poses.idle1, { gun: CARRY, lean: 1 });

  // --- hit --------------------------------------------------------------
  // Three frames: the impact, the stagger, the recovery. One frame of being
  // hurt is a flicker; three is something that happened to him.
  poses.hurt1 = rig({ squash: -2, lean: -6, key: 0.375, headX: -2, headY: -1,
                      capX: -4, plumeX: 5, tors: 14,
                      gun: { x: 38, y: 28, ang: 52 },
                      legF: { fx: 5, lift: 4 }, legB: { fx: -4, lift: 2, pitch: 1 },
                      back: { hx: -8, hy: -4 } });
  poses.hurt2 = rig({ squash: 2, lean: -4, key: 0.5, headX: -1, headY: 0,
                      capX: -3, capY: 0, plumeX: -3,
                      gun: { x: 37, y: 33, ang: 30 },
                      legF: { fx: 2, lift: 1 }, legB: { fx: -6, pitch: 1 },
                      back: { hx: -6, hy: 2 } });
  poses.hurt3 = rig({ squash: 1, lean: -1, key: 0.625, capX: -1, plumeX: -1,
                      gun: { x: 38, y: 34, ang: 6 },
                      legF: { fx: 2 }, legB: { fx: -5 },
                      back: { hx: -4, hy: 7 } });

  // --- wound down -------------------------------------------------------
  // Five frames: the spring gives, he folds onto a knee, he pitches over, he
  // hits the floor, and a beat later everything has stopped. The key slows
  // across the first three and then stands still, which is the actual story.
  poses.collapse1 = rig({ squash: 4, tors: 12, lean: 1, key: 0.88, headY: 2,
                          capY: 1, capX: -1, plumeX: -2,
                          gun: { x: 37, y: 36, ang: -44 },
                          legF: { fx: 2 }, legB: { fx: -3 },
                          back: { hx: -3, hy: 8 } });
  poses.collapse2 = rig({ onFeet: 0, squash: 8, tors: 11, lean: 6, key: 0.96, headY: 3,
                          capX: -4, plumeX: -4,
                          gun: { x: 40, y: 42, ang: -16 },
                          legF: { fx: 3 }, legB: { fx: -7 },
                          back: { hx: 4, hy: 7 } });
  // The hat comes OFF here, and it leaves forwards. It used to lift straight
  // up and sit four rows clear of his head with nothing in between, which
  // reads as a rendering fault rather than as a hat coming off - and then it
  // teleported twenty-six pixels to the right in the next frame. Sending it
  // ahead of him puts it on its way to where the next frame has it.
  poses.collapse3 = rig({ onFeet: 0, squash: 11, tors: 10, lean: 9, key: 1, headY: 4,
                          capX: 7, capY: -2, plumeX: -5,
                          gun: { x: 43, y: 46, ang: 2 },
                          legF: { fx: 6 }, legB: { fx: -8 },
                          back: { hx: 7, hy: 5 } });
  // onFeet: 0 because they are the two drawings of him flat on the floor.
  // They inherited NEUTRAL's 1 and nothing overrode it - harmless only
  // because the floor test filters on flat before it ever consults
  // onFeet, but a hand-declared safety flag that states the opposite of the
  // truth in two of forty-six poses is a trap set for the next person.
  poses.collapse4 = rig({ flat: 1, onFeet: 0 });
  poses.collapse5 = rig({ flat: 2, onFeet: 0 });

  // ------------------------------------------------------------ clips -----
  // Holds are in 60ths of a second. The run is a flat two ticks a frame now.
  // At 4,3,4,3 the cycle took 28 ticks to cover a stride's worth of ground,
  // which is where three quarters of his forward motion came from the sprite
  // sliding rather than from his feet; at a flat 2 it takes 16. The beat that
  // the uneven holds used to give it comes from the hips instead, which is
  // where a run's beat belongs.
  // One tick a frame over sixteen frames: the same sixteen-tick cycle the
  // eight-frame run had, sampled twice as finely.
  const cycle = a => Array.from({ length: RUN_N }, (_, i) => [a + (i + 1), 1]);
  // --- the cheer --------------------------------------------------------
  // The last thing phase 3 owed, and the only clip in the game the player
  // does not drive. The level used to end with a dark panel and three lines
  // of statistics dropped over a hero standing in his idle, breathing - so
  // the toy you had steered for two minutes had no opinion about having
  // finished.
  //
  // It is a HOP, repeated, not a one-shot pose. A single raised rifle held
  // still is a victory screen; a toy bouncing on the spot is a wind-up toy
  // that is pleased. The rifle goes up because that is the one long line on
  // the character and it is the only gesture that reads at this size from
  // across the room - the plume and the cap follow it a frame late, which
  // is what keeps the whole thing from moving as one rigid block.
  //
  // It is lifted OVER HIS HEAD and held across, not thrust up vertically.
  // The first version pointed it at 78 to 88 degrees from a grip out at
  // x 35, where every other pose in the file holds it - and at that angle
  // the barrel rose behind his shoulder and read as a flagpole strapped to
  // his back rather than as a rifle he was holding up. The grip comes IN
  // to x 28-33 across the hop and the angle comes DOWN to roughly level,
  // so the barrel rides at the height of his shako rather than behind his
  // shoulder: a horizontal bar above a small figure is the one shape that
  // cannot be read as anything but a thing being held up.
  //
  // THE NUMBERS, because three consecutive rounds wrote this sentence from
  // reasoning and got it wrong three times - "clears the top of his
  // shako", then "2 to 5 rows below the crown", then "1 to 2 rows below
  // the crown and below the plume in all five". Measured, topmost steel
  // against topmost navy, positive meaning above:
  //
  //     cheer1 +7    cheer2 +1    cheer3 -2    cheer4 -1    cheer5 +7
  //
  // So in the two grounded frames it is well clear, and across the hop it
  // sits within two rows of the crown either way. There is a check on
  // those numbers in test-soldier.js now, asserting exactly the range
  // this paragraph claims, because a fourth rewrite of a sentence nobody
  // measures is not a correction.
  //
  // What the old thrust cost was his FACE - the receiver sat over his
  // eyes and he showed 20, 34 and 45 face pixels against the 65 he shows
  // idle, on the one screen where the player has nothing to do but look
  // at him. He is the only character in the cast with a face. The grips
  // below are the reach-valid positions that give the most of it back:
  // 48, 44, 46, 46, 34.
  //
  // Probed against six candidates in the running build rather than
  // reasoned about, because
  // the gun's x, y and angle interact with the torso's lean and I had the
  // relationship backwards.
  //
  // The key turns through a full revolution across the five frames. He is
  // the only character in the cast whose key is normally driven by the
  // player's own winding, so letting it run on its own here is the clearest
  // way of saying the running is over.
  poses.cheer1 = rig({ squash: 5, tors: 10, lean: -2, key: 0, plumeX: -3, capY: 1,
                       gun: { x: 33, y: 27, ang: 50 },
                       legF: { fx: 1, lift: 0 }, legB: { fx: -1, lift: 0 },
                       front: { hx: -2, hy: -3 }, back: { hx: -4, hy: -1 } });
  poses.cheer2 = rig({ squash: -4, tors: 14, lean: 1, key: 0.25, plumeX: 5, capY: 0,
                       gun: { x: 28, y: 11, ang: 16 },
                       legF: { fx: 2, lift: 5 }, legB: { fx: -2, lift: 4 },
                       front: { hx: -1, hy: -7 }, back: { hx: -3, hy: -5 } });
  poses.cheer3 = rig({ squash: -6, tors: 15, lean: 0, key: 0.5, plumeX: 7, capY: 0,
                       gun: { x: 28, y: 8, ang: 2 },
                       legF: { fx: 3, lift: 7 }, legB: { fx: -3, lift: 7 },
                       front: { hx: -1, hy: -9 }, back: { hx: -3, hy: -7 } });
  poses.cheer4 = rig({ squash: -3, tors: 14, lean: 0, key: 0.75, plumeX: 4, capY: 0,
                       gun: { x: 28, y: 12, ang: 6 },
                       legF: { fx: 2, lift: 4 }, legB: { fx: -2, lift: 5 },
                       front: { hx: -1, hy: -8 }, back: { hx: -3, hy: -6 } });
  poses.cheer5 = rig({ squash: 4, tors: 11, lean: -1, key: 0, plumeX: -4, capY: 2,
                       gun: { x: 30, y: 20, ang: 24 },
                       legF: { fx: 1, lift: 0 }, legB: { fx: -1, lift: 0 },
                       front: { hx: -2, hy: -4 }, back: { hx: -4, hy: -2 } });

  const clips = {
    // Sixteen frames at six ticks each: 96 ticks, within a tick of the 97
    // the eight-frame idle took, so the breath is the same length and twice
    // as finely sampled.
    idle: { loop: true, frames: Array.from({ length: IDLE_N }, (_, i) => ['idle' + (i + 1), 6]) },
    // These two are the same legs with a different upper body, so they say
    // so and Anim carries the phase between them. Nothing else in the table
    // declares a phase, which means nothing else can carry into anything -
    // and in particular the idle, which is also sixteen frames now but holds
    // for six ticks a frame against the run's one, cannot any more.
    run:      { loop: true,  phase: 'stride', frames: cycle('run') },
    runShoot: { loop: true,  phase: 'stride', frames: cycle('runAim') },
    rise:     { loop: false, frames: [['rise1', 7], ['rise2', 10]] },
    fall:     { loop: false, frames: [['fall1', 6], ['fall2', 10]] },
    // land and hurt settle through 'rest' rather than cutting to the idle,
    // which is where two more of the big transitions were: land3 -> idle1
    // moved the muzzle 27.3px and fall2 -> idle1 moved it 26.9.
    land:     { loop: false, next: 'rest', frames: [['land1', 6], ['land2', 4], ['land3', 4]] },

    // --- the rifle travelling ---------------------------------------------
    // 'shoulder' and 'raise' have no next of their own on purpose: the whole
    // point of a bridge is that it can land anywhere, so the caller says
    // where with the fourth argument to Anim.set. 'rest' only ever ends up
    // in one place, so it can name it.
    shoulder: { loop: false, frames: [['swing1', 2], ['swing2', 2]] },
    raise:    { loop: false, frames: [['lift1', 2], ['lift2', 2]] },
    rest:     { loop: false, next: 'idle', frames: [['lift2', 2], ['lift1', 2]] },
    shoot:    { loop: true,  frames: [['aim', 2], ['recoil1', 3], ['recoil2', 3], ['aim', 3]] },
    hurt:     { loop: false, next: 'rest', frames: [['hurt1', 5], ['hurt2', 6], ['hurt3', 6]] },
    // Loops, so he keeps hopping for as long as the clear screen is up. A
    // cheer that plays once and settles back into the idle would put him
    // back to breathing under the statistics, which is where he was before
    // this clip existed.
    cheer:    { loop: true,  frames: [['cheer1', 5], ['cheer2', 4], ['cheer3', 6],
                                      ['cheer4', 5], ['cheer5', 7]] },
    collapse: { loop: false, frames: [['collapse1', 6], ['collapse2', 7], ['collapse3', 5],
                                      ['collapse4', 9], ['collapse5', 600]] },
  };

  const clipList = [
    { key: 'idle',     label: 'Idle' },
    { key: 'run',      label: 'Run' },
    { key: 'rise',     label: 'Jump' },
    { key: 'fall',     label: 'Falling' },
    { key: 'land',     label: 'Landing' },
    { key: 'shoot',    label: 'Shooting' },
    { key: 'runShoot', label: 'Run + fire' },
    { key: 'hurt',     label: 'Hurt' },
    { key: 'collapse', label: 'Collapse' },
    // The three bridges. They were built and then left off this list, so the
    // showcase - the page phase 1 is signed off from - laid out 42 of 46
    // poses under a heading promising every frame of every clip, and the
    // newest work in the character was the part nobody could see.
    { key: 'shoulder', label: 'Rifle down' },
    { key: 'raise',    label: 'Rifle up' },
    { key: 'rest',     label: 'Back to rest' },
    // And the cheer, left off this list by round 6 - EIGHT LINES UNDER the
    // comment above describing that exact fault, so the showcase laid out
    // 70 of 75 poses and the five it omitted were again the newest work in
    // the character. There is a check in test-soldier.js now that every
    // clip a character declares appears here, over all five characters, so
    // this is the last time.
    { key: 'cheer',    label: 'The cheer' },
  ];

  const def = {
    frame: FRAME, box: BOX, anchor: ANCHOR, poses, paint,
    // A rim of lamplight along his top and front edges and a dark contour
    // under the rest. Without it he is a flat shape that sinks into whatever
    // the room is doing behind him.
    // The rim steps each edge pixel one place UP ITS OWN RAMP rather than
    // lerping toward a lamp colour. A flat lerp lit the darkest materials
    // hardest - his matte boot gained five times the luma his enamel did, so
    // the darkest part of him wore a pale grey fringe - and it invented
    // thirty-five colours belonging to no ramp across a third of the atlas.
    // The key is left out of the map deliberately: a one-pixel ring is almost
    // all edge, so any rim at all turns dim bronze into bright gold.
    edge: { up: Pose.rimMap(C, ['keyb']), contour: '#0a0c14' },
  };
  const sheet = new Pose.Sheet(def);
  // Bake a sheet of your own from this character, with poses you supply -
  // how the tests ask what a single rig channel is worth in pixels.
  def.bake = extra => new Pose.Sheet(Object.assign({}, def, { poses: extra }));

  return { sheet, def, clips, clipList, poses, palette: C, runContacts,
           frame: FRAME, box: BOX, anchor: ANCHOR };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Soldier;
