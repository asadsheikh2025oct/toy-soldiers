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
    // the light. In the same brass as the sash it shouted louder than his face.
    keyb:  ramp('#3f2e0c', '#574010', '#775815', '#9a7520', '#c59a30'),
    steel: ramp('#262c37', '#3b4252', '#5c6578', '#8a93a6', '#c6cedc'),
    // Enamel, not skin. A painted face on a tin head: flat, warm, and with a
    // hard gloss highlight that no face ever has.
    face:  ramp('#8e6f52', '#b58f6b', '#dcbb95', '#f2ddc0', '#fffaf2'),
    wood:  ramp('#241810', '#372519', '#523c28', '#6f5338', '#8f6c49'),
    strap: ramp('#6b6355', '#8d8475', '#b3a996', '#d3cab8', '#f0ead9'),
  };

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

  // ------------------------------------------------------------- rig ------
  // squash  hips lower (+) or higher (-). Feet do not move with it, so this
  //         is a bend of the knees, which is where a run's weight lives.
  // tors    rows of tunic. One more row is a chest drawing breath.
  // lean    how far the shoulders are ahead of the hips. Sheared row by row.
  // plumeX  the plume, which is cloth and arrives late at everything. Setting
  //         it against the head is the follow-through in every clip.
  // lift    how far a sole is off the ground. 0 is planted.
  // key     turns of the wind-up key, 0..1.
  // tick    which way the escapement gear is caught, 0 or 1.
  // flat    0 upright; 1 and 2 are the two drawings of him on the floor.
  const NEUTRAL = {
    squash: 0, tors: 13, lean: 0,
    headX: 0, headY: 0, capX: 0, capY: 0, plumeX: 0,
    back:  { ex: -2, ey: 5, hx: -3, hy: 10 },
    front: { ex:  2, ey: 5, hx:  4, hy: 10 },
    legB:  { kx: 0, ky: 4, fx: 0, lift: 0 },
    legF:  { kx: 0, ky: 4, fx: 0, lift: 0 },
    gun:   { x: 38, y: 33, ang: -16 },
    brace: false, key: 0, tick: 0, flat: 0,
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
    const bolt = at(-2, -2);
    p.rect(bolt[0], bolt[1], 2, 2, C.steel.lit);    // the bolt handle
    span(-2, 0, 1, C.brass, 3);                     // the trigger guard
    span(1, 17, 2, C.steel);                        // the barrel
    const band = at(6);                             // one barrel band, read as one
    p.rect(band[0] - 1, band[1] - 1, 2, 3, C.brass.body);
    p.rect(band[0] - 1, band[1] - 1, 2, 1, C.brass.lit);
    const sight = at(15, -2);
    p.rect(sight[0], sight[1], 1, 2, C.steel.lit);  // the front sight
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
    const open = Math.abs(Math.cos(turn * Math.PI * 2));   // 1 flat on, 0 edge on
    const thin = 1 + open * 2.4, lng = 3.2;
    const vert = uy !== 0;
    const bx = sx + ux * (1 + (vert ? 0 : thin)), by = sy + uy * (1 + (vert ? thin : 0));
    const ex = vert ? lng : thin, ey = vert ? thin : lng;
    p.ring(bx, by, ex, ey, open > 0.7 ? r.body : open > 0.3 ? r.shade : r.dark);
    if (open > 0.5) p.px(bx + (vert ? ex : 0), by - (vert ? 0 : ey), r.light);
    if (info) info.mark('key', Math.round(bx), Math.round(by));
  }

  // --------------------------------------------- the clockwork, seen ------
  // A brass-rimmed window in his chest with a gear caught behind it. The
  // clockwork has to be visible somewhere on the FRONT of him or he is just a
  // soldier in a red coat, and this is small enough to sit under the cross
  // belt without taking the drawing over. Two frames of it is a tick.
  function escapement(p, x, y, tick) {
    p.rect(x, y, 4, 4, C.brass.shade);
    p.px(x + 3, y, C.brass.light);                  // one corner catching it
    p.px(x, y + 3, C.brass.dark);
    p.rect(x + 1, y + 1, 2, 2, '#0b0f17');          // the dark behind the glass
    if (tick) p.px(x + 1, y + 1, C.steel.light);    // a tooth going by
    else      p.px(x + 2, y + 2, C.steel.body);
  }

  // ----------------------------------------------------- limbs, boots -----
  function boot(p, x, y, r) {                       // y = the top row of the boot
    p.round(x, y, 7, 4, r);
    p.rect(x, y + 3, 8, 1, r.dark);                 // the sole, out over the toe
    p.rect(x + 5, y + 1, 2, 1, C.brass.shade);      // a brass toe cap
    p.px(x + 6, y + 1, C.brass.body);
  }

  // The sleeve of his coat, not a separate blue limb: red, with a brass
  // cuff and a bare enamel hand. Four pixels and three, because five across
  // the shoulder covers most of a torso only eighteen wide.
  function arm(p, sx, sy, ex, ey, hx, hy, r, hand) {
    p.limb(sx, sy, ex, ey, 4, r);                   // the upper arm
    p.limb(ex, ey, hx, hy, 3, r);                   // the forearm
    p.px(ex + 1, ey, r.light);                      // the shoulder of the sleeve
    p.px(ex - 1, ey + 1, r.dark);
    p.rect(hx - 1, hy - 2, 3, 1, C.brass.body);     // the cuff
    p.px(hx + 1, hy - 2, C.brass.lit);
    p.round(hx - 2, hy - 1, 4, 3, hand);
  }

  function leg(p, hx, hy, k, r, br) {
    const kx = hx + k.kx, ky = hy + k.ky;
    const ax = hx + k.fx, ay = FOOT - 3 - k.lift;
    p.limb(hx, hy, kx, ky, 5, r);                   // the thigh
    p.limb(kx, ky, ax, ay, 4, r);                   // the shin
    p.px(kx + 1, ky, C.steel.light);                // the rivet at the knee
    p.px(kx - 1, ky + 1, r.dark);
    p.px(kx + 2, ky - 1, C.steel.body);             // and the paint chipped off it
    boot(p, ax - 2, ay, br);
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
    arm(p, SH_B + s0, shY, SH_B + s0 + R.back.ex, shY + R.back.ey,
        backHand.x, backHand.y, far(C.red), far(C.face));
    leg(p, HIP_B, hipY, R.legB, far(C.trous), far(C.boot));

    // --- the tunic --------------------------------------------------------
    // A tin cylinder with a coat painted on it. Drawn as rows so the shear
    // can bend it, lit down the front and shaded down the back, with one
    // half-tone column between the two so the curve does not read as a step.
    const n = R.tors, beltI = n - 4;
    for (let i = 0; i < n; i++) {
      const y = torsoTop + i, sx = shear(i);
      // Three rows of coat below the belt, kicking wider as they go. Without
      // them the tunic just stops at the waist and he reads as a torso on
      // two sticks rather than a soldier in a coat.
      const flare = i > beltI ? (i === n - 1 ? 2 : 1) : 0;
      const x = BL + sx - flare, w = BOX.w + flare * 2;
      const r = i === beltI ? C.navy : C.red;
      p.rect(x, y, w, 1, r.body);
      p.rect(x, y, 2, 1, r.shade);                  // the fold round his back
      p.rect(x + w - 2, y, 2, 1, r.light);          // the light down his chest
      if (i === 0) p.rect(x + 2, y, w - 4, 1, r.light);
      if (i === n - 1) p.rect(x, y, w, 1, r.dark);  // the hem, in shadow
      else if ((i & 1) === 0) p.px(x + 2, y, r.shade);
    }

    // the collar, the epaulettes, the cross belt, the buttons, the buckle
    p.rect(BL + 4 + s0, torsoTop, 11, 1, C.brass.shade);
    p.rect(BL + 9 + s0, torsoTop, 4, 1, C.brass.body);
    const e1 = shear(1);
    p.rect(BL + 1 + e1, torsoTop + 1, 4, 1, C.brass.shade);
    p.rect(BL + 13 + e1, torsoTop + 1, 5, 1, C.brass.light);
    p.px(BL + 17 + e1, torsoTop + 2, C.brass.body);          // the fringe of it
    // The cross belt: over the FAR shoulder and down to the near hip. The
    // other way round - which is how it started - puts the top of it under
    // the near arm, and all that is left is a pale slash across his ribs.
    // Two pale pixels on a red chest, and most of the reason the silhouette
    // reads as a uniform rather than a coat.
    p.seg(BL + 3 + e1, torsoTop + 2, BL + 13 + shear(beltI - 1), torsoTop + beltI - 1,
          2, C.strap.body);
    p.seg(BL + 4 + e1, torsoTop + 2, BL + 14 + shear(beltI - 1), torsoTop + beltI - 1,
          1, C.strap.light);
    for (let i = 3; i <= n - 5; i += 2) {           // two rows of brass buttons
      const sx = shear(i);
      p.px(BL + 11 + sx, torsoTop + i, C.brass.light);
      p.px(BL + 14 + sx, torsoTop + i, C.brass.lit);
    }
    escapement(p, BL + 3 + shear(5), torsoTop + 5, R.tick);
    windingPlate(p, keyX, keyY, -1, 0);
    const bx = shear(beltI);
    p.rect(BL + 12 + bx, torsoTop + beltI, 3, 1, C.brass.lit);   // the buckle
    p.px(BL + 1 + bx, torsoTop + beltI, C.navy.light);
    // Paint chipped off a toy that has been played with: bare steel at the
    // hem and a scratch across the ribs.
    p.rect(BL + 2 + shear(n - 1), torsoTop + n - 1, 3, 1, C.steel.shade);
    p.px(BL + 16 + shear(n - 2), torsoTop + n - 2, C.steel.body);

    // --- the near leg -----------------------------------------------------
    leg(p, HIP_F, hipY, R.legF, C.trous, C.boot);

    // --- the neck, then the head ------------------------------------------
    // Drawn to whatever height the pose has left between his chin and his
    // collar, so a head thrown back cannot leave a hole where his throat is.
    const neckTop = headY + HEAD_H;
    if (neckTop < torsoTop) {
      p.rect(headX + 3, neckTop, 3, torsoTop - neckTop, C.face.shade);
      p.rect(headX + 3, neckTop, 1, torsoTop - neckTop, C.face.dark);
    }


    // A toy's face is PAINTED ON, not sculpted: enamel, a hard gloss
    // highlight, two dots for eyes and a dab of red on the cheek. Nothing
    // here could be mistaken for a person, which is the point.
    info.mark('headTop', headX + 4, headY);
    p.round(headX, headY, HEAD_W, HEAD_H, C.face);
    // Not a flat slab: lit across the forehead, the body colour through the
    // eyes, in shade along the jaw and dark where the skull turns away.
    p.rect(headX + 1, headY + 1, HEAD_W - 2, 1, C.face.light);
    p.rect(headX + 1, headY + 5, HEAD_W - 2, 1, C.face.shade);
    p.rect(headX, headY + 1, 1, 5, C.face.shade);                // back of the head
    p.px(headX, headY + 4, C.face.dark);
    p.px(headX + 5, headY + 1, C.face.lit);                      // gloss on the enamel
    p.px(headX + HEAD_W, headY + 3, C.face.body);                // the nose
    p.px(headX + HEAD_W, headY + 4, C.face.shade);
    p.rect(headX + 5, headY + 2, 3, 1, C.navy.shade);            // the near brow
    p.rect(headX + 6, headY + 3, 2, 1, C.navy.dark);             // the near eye
    p.px(headX + 2, headY + 2, C.navy.shade);                    // the far brow
    p.px(headX + 3, headY + 3, C.navy.dark);                     // the far eye
    p.px(headX + 1, headY + 4, C.red.light);                     // a painted cheek
    p.px(headX + 8, headY + 4, C.red.body);
    p.rect(headX + 4, headY + 5, 5, 1, C.navy.dark);             // the moustache
    p.px(headX + 4, headY + 5, C.navy.shade);
    p.rect(headX + 1, headY + 6, 3, 1, C.brass.shade);           // the chin strap

    // --- the shako --------------------------------------------------------
    const cx0 = headX - 1 + R.capX, brimY = headY - 1 + R.capY;
    const crownTop = brimY - 6;
    info.mark('capBrim', cx0 + 5, brimY);
    p.round(cx0, crownTop, CAP_W, 6, C.navy);
    p.rect(cx0 + CAP_W - 3, crownTop + 1, 2, 4, C.navy.light);   // lit down the front
    p.px(cx0 + 1, crownTop + 1, C.navy.dark);
    p.rect(cx0 + 6, crownTop + 2, 3, 2, C.brass.body);           // the regimental plate
    p.px(cx0 + 6, crownTop + 2, C.brass.lit);
    p.px(cx0 + 8, crownTop + 3, C.brass.dark);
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
    arm(p, SH_F + s0, shY, SH_F + s0 + R.front.ex, shY + R.front.ey,
        frontHand.x, frontHand.y, C.red, C.face);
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
    drawGun(p, { x: 15, y: G - 1, ang: 182 }, info);

    // The legs, trailing away behind him. Far one first and a row higher, so
    // the two read as two rather than as one thick leg.
    p.limb(30, G - 7 + s, 23, G - 4, 5, far(C.trous));
    p.limb(23, G - 4, 17, G - 3, 4, far(C.trous));
    boot(p, 10, G - 5, far(C.boot));
    p.limb(30, G - 4, 23, G - 2, 5, C.trous);
    p.limb(23, G - 2, 17, G - 1, 4, C.trous);
    boot(p, 10, G - 3, C.boot);

    // The coat, on its side: the hem crumpled to the left, the collar to the
    // right, the belt straight across the middle of it.
    p.round(24, G - 10, 15, 10, C.red);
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
    drawKey(p, 31, G - 10, s ? 0 : 0.1, C.brass, 0, -1, info);
    windingPlate(p, 31, G - 10, 0, -1);
    p.round(21, G - 3 + s, 4, 3, C.face.shade);            // a hand, let go of it all

    // His head, cheek on the floor. An oval, not a box: a row off each end,
    // the back of the skull turned away from you and in shade, the lamp along
    // the top, and the floor dark underneath him.
    p.rect(37, G - 6, 4, 3, C.brass.shade);                // the collar, bridging
    p.px(39, G - 5, C.brass.light);
    p.oval(44, G - 4, 5, 3, C.face);                       // the head itself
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
    p.round(51, G - 6 - s, 10, 6, C.navy);
    p.rect(53, G - 5 - s, 3, 2, C.brass.body);             // the plate
    p.rect(51, G - 2 - s, 9, 1, C.brass.shade);            // the band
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
  const IDLE_BREATH = [0, 0, 1, 1, 1, 0, 0, 0];
  const IDLE_PLUME  = [0, 1, 1, 0, -1, -1, 0, 1];
  for (let i = 0; i < 8; i++) {
    const b = IDLE_BREATH[i];
    poses['idle' + (i + 1)] = rig({
      tors: 13 + b, key: i / 8, tick: i & 1, plumeX: IDLE_PLUME[i],
      // Out at his side and clear of the silhouette entirely. Through his
      // body it was a grey pole with a brown lump on the end of it.
      gun: { x: 42, y: 38 - b, ang: 78 + b },
      legB: { kx: 0, fx: 1 }, legF: { kx: 0, fx: -1 },
      back: { ex: -2, ey: 4, hx: -3, hy: 9 - b },
    });
  }

  // --- the run ----------------------------------------------------------
  // One stride as four phases - contact, down, pass, up - and the cycle is
  // that table twice with the legs swapped. Generated rather than typed out,
  // so the two halves of the cycle cannot drift apart however much the table
  // is fiddled with.
  //
  // The weight is in `squash`: the hips drop three rows as the leading foot
  // takes him and rise two as he pushes off the toe, five rows of travel
  // across the cycle with the feet staying where they are. Without that the
  // legs just scissor and he looks like he is being dragged along.
  //
  // He runs at PORT ARMS, both hands on the rifle. A pumping back arm is the
  // usual way to carry a run, but on a body this width it barely clears the
  // tunic; the rifle rising and falling with the stride reads from any
  // distance, and it is what a soldier actually does at a run.
  //
  // `lead` and `trail` are the same physical leg four phases apart, so each
  // row can be read as one leg's whole journey: strike at +8, under him,
  // push off behind, lift, swing through high, reach forward again.
  const STRIDE = [
    // contact: the lead heel out in front, the trailing toe just off behind
    { squash:  1, lean: 5, gunY:  1, gunAng: -18, plume:  2,
      lead:  { kx:  4, ky: 4, fx:  8, lift: 0 },
      trail: { kx: -3, ky: 3, fx: -8, lift: 3 } },
    // down: the weight arrives, the standing knee folds, the back leg rises
    { squash:  3, lean: 4, gunY:  2, gunAng: -22, plume:  3,
      lead:  { kx:  3, ky: 5, fx:  4, lift: 0 },
      trail: { kx: -1, ky: 2, fx: -7, lift: 5 } },
    // pass: the back knee drives through under him, the heel tucked behind it
    { squash:  0, lean: 4, gunY:  0, gunAng: -14, plume: -1,
      lead:  { kx:  1, ky: 5, fx:  0, lift: 0 },
      trail: { kx:  3, ky: 1, fx: -3, lift: 5 } },
    // up: off the toe, the highest he gets, the far foot reaching forward
    { squash: -2, lean: 3, gunY: -1, gunAng: -10, plume: -2,
      lead:  { kx: -1, ky: 4, fx: -4, lift: 2 },
      trail: { kx:  5, ky: 3, fx:  4, lift: 2 } },
  ];
  for (let i = 0; i < 8; i++) {
    const s = STRIDE[i % 4], swap = i >= 4;
    poses['run' + (i + 1)] = rig({
      squash: s.squash, lean: s.lean, brace: true, key: i / 8, tick: i & 1,
      plumeX: s.plume, capY: s.squash > 0 ? 1 : 0, capX: s.squash < -1 ? -1 : 0,
      gun: { x: 38, y: 33 + s.gunY + s.squash, ang: s.gunAng },
      legF: swap ? s.trail : s.lead,
      legB: swap ? s.lead : s.trail,
      back: { ex: 3, ey: 3 }, front: { ex: 2, ey: 3 },
    });
  }

  // --- off the ground ---------------------------------------------------
  // Two frames each way, because one is a statue. Going up he is still
  // folded from the push; at the top he has opened out. Coming down he
  // reaches for the floor with the leading leg and the plume streams up.
  poses.rise1 = rig({ squash: -2, tors: 12, lean: 1, key: 0.125, plumeX: 3, capY: 1,
                      gun: { x: 37, y: 31, ang: -4 },
                      legF: { kx: 4, ky: 2, fx: 2, lift: 7 }, legB: { kx: 2, ky: 2, fx: -1, lift: 5 },
                      back: { ex: -3, ey: 2, hx: -5, hy: 4 }, front: { ex: 1, ey: 3 } });
  poses.rise2 = rig({ squash: -3, tors: 14, lean: -2, key: 0.25, plumeX: 4, capY: 1,
                      gun: { x: 38, y: 29, ang: 14 },
                      legF: { kx: 2, ky: 4, fx: 4, lift: 4 }, legB: { kx: -1, ky: 4, fx: -3, lift: 3 },
                      back: { ex: -4, ey: 1, hx: -7, hy: -1 }, front: { ex: 2, ey: 2 } });
  poses.fall1 = rig({ squash: -1, tors: 13, lean: 0, key: 0.5, plumeX: -3, capX: -1,
                      gun: { x: 38, y: 33, ang: -2 },
                      legF: { kx: 3, ky: 4, fx: 5, lift: 2 }, legB: { kx: -2, ky: 4, fx: -4, lift: 4 },
                      back: { ex: -4, ey: 2, hx: -6, hy: 1 }, front: { ex: 3, ey: 2 } });
  poses.fall2 = rig({ squash: 1, tors: 13, lean: 2, key: 0.75, plumeX: -4, capX: -2,
                      gun: { x: 39, y: 35, ang: -14 },
                      legF: { kx: 4, ky: 5, fx: 6, lift: 0 }, legB: { kx: -2, ky: 3, fx: -5, lift: 2 },
                      back: { ex: -4, ey: 3, hx: -6, hy: 3 }, front: { ex: 3, ey: 3 } });

  // --- arriving ---------------------------------------------------------
  // Three frames, and most of the weight in the game lives in the first one:
  // the hips drop seven rows into the knees, the tunic crushes two, the cap
  // bounces up off his head and the plume carries straight on down. Then two
  // frames of coming back up, which is what makes the drop read as a drop
  // rather than a crouch he was always in.
  poses.land1 = rig({ squash: 7, tors: 11, lean: 3, key: 0.5, plumeX: -3, capX: -2, headY: 1,
                      gun: { x: 37, y: 38, ang: -40 },
                      legF: { kx: 5, ky: 2, fx: 5 }, legB: { kx: -5, ky: 2, fx: -5 },
                      back: { ex: -3, ey: 3, hx: -5, hy: 6 }, front: { ex: 4, ey: 2 } });
  poses.land2 = rig({ squash: 4, tors: 12, lean: 2, key: 0.625, plumeX: 2, capY: 1,
                      gun: { x: 38, y: 36, ang: -30 },
                      legF: { kx: 3, ky: 3, fx: 3 }, legB: { kx: -3, ky: 3, fx: -3 },
                      back: { ex: -2, ey: 4, hx: -4, hy: 8 }, front: { ex: 3, ey: 3 } });
  poses.land3 = rig({ squash: 1, tors: 13, lean: 1, key: 0.75, plumeX: 1,
                      gun: { x: 38, y: 34, ang: -22 },
                      legF: { kx: 2, ky: 4, fx: 1 }, legB: { kx: -2, ky: 4, fx: -2 } });

  // --- firing -----------------------------------------------------------
  // Both hands on the rifle, one foot braced back. The recoil throws the
  // muzzle up and the shoulders back, knocks the shako askew and snaps the
  // plume forward; the game shoves the whole sprite back two pixels on top of
  // that. Then a settling frame, so the kick has somewhere to go.
  poses.aim = rig({ lean: 2, key: 0, brace: true, gun: { x: 38, y: 32, ang: 0 },
                    legF: { kx: 3, ky: 4, fx: 5 }, legB: { kx: -3, ky: 4, fx: -6 },
                    front: { ex: 3, ey: 2 }, back: { ex: 3, ey: 3 } });
  poses.recoil1 = rig({ lean: -2, squash: 1, key: 0.5, tick: 1, brace: true,
                        headX: -2, capX: -3, capY: 0, plumeX: 4,
                        gun: { x: 35, y: 31, ang: 24 },
                        legF: { kx: 3, ky: 4, fx: 5 }, legB: { kx: -4, ky: 3, fx: -8 },
                        front: { ex: 1, ey: 1 }, back: { ex: 2, ey: 2 } });
  poses.recoil2 = rig({ lean: 0, key: 0.75, brace: true, headX: -1, capX: -1, plumeX: 2,
                        gun: { x: 37, y: 32, ang: 9 },
                        legF: { kx: 3, ky: 4, fx: 5 }, legB: { kx: -3, ky: 4, fx: -7 },
                        front: { ex: 2, ey: 2 }, back: { ex: 2, ey: 3 } });

  // Running and firing at once: the legs of the run, the upper body of the
  // aim. Built from the run poses rather than typed out again, so a change to
  // the run cycle reaches both.
  for (let i = 1; i <= 8; i++) {
    const r = poses['run' + i];
    poses['runAim' + i] = rig(r, {
      brace: true, lean: 2, plumeX: -r.plumeX,
      gun: { x: 38, y: 32 + r.squash, ang: 0 },
      front: { ex: 3, ey: 2 }, back: { ex: 3, ey: 3 },
    });
  }

  // --- hit --------------------------------------------------------------
  // Three frames: the impact, the stagger, the recovery. One frame of being
  // hurt is a flicker; three is something that happened to him.
  poses.hurt1 = rig({ squash: -2, lean: -6, key: 0.375, headX: -2, headY: -1,
                      capX: -4, plumeX: 5, tors: 14,
                      gun: { x: 38, y: 28, ang: 52 },
                      legF: { kx: 4, ky: 2, fx: 5, lift: 4 }, legB: { kx: -2, ky: 4, fx: -4 },
                      back: { ex: -5, ey: 0, hx: -8, hy: -4 }, front: { ex: 1, ey: -2 } });
  poses.hurt2 = rig({ squash: 2, lean: -4, key: 0.5, headX: -1, headY: 0,
                      capX: -3, capY: 0, plumeX: -3,
                      gun: { x: 37, y: 33, ang: 30 },
                      legF: { kx: 2, ky: 4, fx: 2, lift: 1 }, legB: { kx: -4, ky: 3, fx: -8 },
                      back: { ex: -4, ey: 2, hx: -6, hy: 2 }, front: { ex: 2, ey: 0 } });
  poses.hurt3 = rig({ squash: 1, lean: -1, key: 0.625, capX: -1, plumeX: -1,
                      gun: { x: 38, y: 34, ang: 6 },
                      legF: { kx: 2, ky: 4, fx: 2 }, legB: { kx: -3, ky: 4, fx: -5 },
                      back: { ex: -3, ey: 3, hx: -4, hy: 7 }, front: { ex: 3, ey: 3 } });

  // --- wound down -------------------------------------------------------
  // Five frames: the spring gives, he folds onto a knee, he pitches over, he
  // hits the floor, and a beat later everything has stopped. The key slows
  // across the first three and then stands still, which is the actual story.
  poses.collapse1 = rig({ squash: 4, tors: 12, lean: 1, key: 0.88, headY: 2,
                          capY: 1, capX: -1, plumeX: -2,
                          gun: { x: 37, y: 37, ang: -44 },
                          legF: { kx: 3, ky: 3, fx: 2 }, legB: { kx: -3, ky: 3, fx: -3 },
                          back: { ex: -2, ey: 4, hx: -3, hy: 8 }, front: { ex: 2, ey: 4 } });
  poses.collapse2 = rig({ squash: 8, tors: 11, lean: 6, key: 0.96, headY: 3,
                          capX: -4, plumeX: -4,
                          gun: { x: 40, y: 42, ang: -16 },
                          legF: { kx: 6, ky: 1, fx: 3 }, legB: { kx: -2, ky: -1, fx: -7 },
                          back: { ex: 0, ey: 4, hx: 4, hy: 7 }, front: { ex: 4, ey: 4 } });
  poses.collapse3 = rig({ squash: 11, tors: 10, lean: 9, key: 1, headY: 4,
                          capX: -7, capY: -3, plumeX: -5,
                          gun: { x: 43, y: 46, ang: 2 },
                          legF: { kx: 7, ky: -2, fx: 6 }, legB: { kx: -1, ky: -3, fx: -9 },
                          back: { ex: 2, ey: 3, hx: 7, hy: 5 }, front: { ex: 5, ey: 3 } });
  poses.collapse4 = rig({ flat: 1 });
  poses.collapse5 = rig({ flat: 2 });

  // ------------------------------------------------------------ clips -----
  // Holds are in 60ths of a second. The run's contact and pass frames are
  // held a tick longer than its down and up frames, which is what gives the
  // cycle a beat instead of a buzz.
  const eight = a => [[a + '1', 4], [a + '2', 3], [a + '3', 4], [a + '4', 3],
                      [a + '5', 4], [a + '6', 3], [a + '7', 4], [a + '8', 3]];
  const clips = {
    idle: { loop: true, frames: [['idle1', 13], ['idle2', 11], ['idle3', 12], ['idle4', 13],
                                 ['idle5', 12], ['idle6', 11], ['idle7', 12], ['idle8', 13]] },
    run:      { loop: true,  frames: eight('run') },
    runShoot: { loop: true,  frames: eight('runAim') },
    rise:     { loop: false, frames: [['rise1', 7], ['rise2', 10]] },
    fall:     { loop: false, frames: [['fall1', 6], ['fall2', 10]] },
    land:     { loop: false, next: 'idle', frames: [['land1', 6], ['land2', 4], ['land3', 4]] },
    shoot:    { loop: true,  frames: [['aim', 2], ['recoil1', 3], ['recoil2', 3], ['aim', 3]] },
    hurt:     { loop: false, next: 'idle', frames: [['hurt1', 5], ['hurt2', 6], ['hurt3', 6]] },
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
  ];

  const sheet = new Pose.Sheet({
    frame: FRAME, box: BOX, anchor: ANCHOR, poses, paint,
    // A rim of lamplight along his top and front edges and a dark contour
    // under the rest. Without it he is a flat shape that sinks into whatever
    // the room is doing behind him.
    edge: { rim: '#ffeccb', contour: '#0a0c14', strength: 0.3 },
  });

  return { sheet, clips, clipList, poses, palette: C, frame: FRAME, box: BOX, anchor: ANCHOR };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Soldier;
