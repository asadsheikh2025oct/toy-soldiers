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
//  so the two directions cannot drift apart.
//
//  Scale: a 14x26 hitbox inside a 44x40 frame. The rifle, the key and a long
//  stride all reach outside the box, which is normal and costs nothing.
//
//  Needs pose.js. Exposes one global, `Soldier`.
// ============================================================================

const Soldier = (() => {
  'use strict';
  const ramp = Pose.ramp, far = Pose.far;

  // ----------------------------------------------------------- palette ----
  // Five steps per material, light coming from the top-left in every one.
  // Red, not green: a green toy soldier is one cue away from the plastic army
  // men this game is deliberately nothing to do with, and a tin soldier is
  // red anyway. Brass is the clockwork - the key, the sash, the cap plate.
  const C = {
    red:   ramp('#6b1813', '#8d221c', '#b63029', '#d6514a', '#ee8d83'),
    navy:  ramp('#111726', '#1a2234', '#293553', '#3d5080', '#5970a6'),
    // Trousers and boots sit a step lighter than the cap. Against this game's
    // dark blue room, legs painted in the cap's navy simply disappear - and a
    // run cycle you cannot see the legs of is not a run cycle.
    trous: ramp('#1d2740', '#2b3a5c', '#3f5485', '#5a73ab', '#7d94cb'),
    boot:  ramp('#10151f', '#1b2231', '#2d3950', '#455674', '#63769d'),
    brass: ramp('#7a5a16', '#9c7520', '#c89a2c', '#e8c75a', '#fff0b4'),
    // The key is round the back of him, out of the light. Painted in the same
    // brass as the sash it shouted louder than his face did.
    keyb:  ramp('#45330d', '#5c4411', '#7a5a16', '#9c7520', '#c89a2c'),
    steel: ramp('#2d333f', '#434b5c', '#636d81', '#8c96a8', '#c2cad8'),
    face:  ramp('#9b8166', '#c1a382', '#e3ccae', '#f5e5ce', '#fffaf0'),
    wood:  ramp('#2a1c13', '#3c291b', '#55402b', '#72573c', '#92704f'),
  };

  // ---------------------------------------------------------- geometry ----
  const FRAME  = { w: 44, h: 40 };
  const BOX    = { w: 14, h: 26 };
  const ANCHOR = { x: 14, y: 8 };          // where the hitbox sits in the frame

  const BL = ANCHOR.x;                     // 14 - the hitbox's left edge
  const FOOT = ANCHOR.y + BOX.h - 1;       // 33 - the row his soles stand on
  const HIP = FOOT - 6;                    // 27 - the hip row, stood up straight
  const HEAD_W = 9, CAP_W = 10, HEAD_X = BL + 2;   // head 16..24, cap 16..25
  const SH_B = BL + 4, SH_F = BL + 10;     // shoulders: 18 (far), 24 (near)

  // ------------------------------------------------------------- rig ------
  // squash  hips lower (+) or higher (-). Feet do not move with it, so this
  //         is a bend of the knees, which is where a run's weight lives.
  // tors    rows of tunic. One more row is a chest drawing breath.
  // lean    how far the shoulders are ahead of the hips. Sheared row by row.
  // lift    how far a sole is off the ground. 0 is planted.
  // key     turns of the wind-up key, 0..1.
  const NEUTRAL = {
    squash: 0, tors: 9, lean: 0,
    headX: 0, headY: 0, capX: 0, capY: 0,
    back:  { ex: -2, ey: 3, hx: -3, hy: 6 },
    front: { ex:  2, ey: 3, hx:  4, hy: 6 },
    legB:  { kx: 0, ky: 2, fx: 0, lift: 0 },
    legF:  { kx: 0, ky: 2, fx: 0, lift: 0 },
    gun:   { x: 26, y: 25, ang: -18 },
    brace: false, key: 0, flat: false,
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

  // ------------------------------------------------------------ paint -----
  function drawGun(p, g, info) {
    const u = dirOf(g.ang), x = g.x, y = g.y;
    const mx = x + u.x * 11, my = y + u.y * 11;
    p.limb(x - u.x * 5, y - u.y * 5, x - u.x, y - u.y, 3, C.wood);   // stock
    p.rect(x - 1, y - 1, 3, 3, C.steel.body);                        // receiver
    p.px(x - 1, y - 1, C.steel.light);
    p.limb(x + u.x * 2, y + u.y * 2, mx, my, 2, C.steel);            // barrel
    p.px(x + u.x * 7, y + u.y * 7, C.brass.light);                   // band
    p.px(mx - u.x, my - u.y - 1, C.steel.lit);                       // front sight
    info.mark('muzzle', Math.round(mx + u.x), Math.round(my + u.y));
  }

  // Small on purpose. A key big enough to be obvious is a key that takes over
  // the silhouette, and his outline has to read as a soldier first.
  function drawKey(p, x, y, turn, r, ux = -1, uy = 0) {
    p.limb(x, y, x + ux * 2, y + uy * 2, 2, r);     // the stem out of his back
    const hx = x + ux * 3, hy = y + uy * 3;
    // Offset a quarter-spoke, or at rest the spokes line up with the stem and
    // the whole thing reads as one long bar poking out of his back.
    const a0 = turn * Math.PI * 2 + Math.PI / 4;
    for (let i = 0; i < 4; i++) {
      const a = a0 + i * Math.PI / 2;
      // a spoke swung towards the light catches it; one swung away does not
      p.seg(hx, hy, hx + Math.cos(a) * 2.6, hy - Math.sin(a) * 2.6, 1,
            Math.sin(a) > 0.15 ? r.light : Math.sin(a) < -0.15 ? r.dark : r.body);
    }
    p.px(hx, hy, r.lit);                            // the hub, over the spokes
  }

  function arm(p, sx, sy, ex, ey, hx, hy, r, hand) {
    p.limb(sx, sy, ex, ey, 3, r);
    p.limb(ex, ey, hx, hy, 2, r);
    p.px(hx - Math.sign(hx - ex), hy - Math.sign(hy - ey), C.brass.body);  // cuff
    p.rect(hx - 1, hy - 1, 2, 2, hand.body);
    p.px(hx - 1, hy - 1, hand.light);
  }

  function leg(p, hx, hy, k, r, br) {
    const kx = hx + k.kx, ky = hy + k.ky;
    const ax = hx + k.fx, ay = FOOT - 2 - k.lift;
    p.limb(hx, hy, kx, ky, 3, r);
    p.limb(kx, ky, ax, ay, 3, r);
    p.px(kx, ky - 1, r.light);                      // a tin knee joint
    p.round(ax - 1, ay, 5, 3, br);                  // the boot, toes forward
    p.rect(ax - 1, ay + 2, 5, 1, br.dark);
    p.px(ax + 3, ay + 1, br.light);                 // a shine on the toe cap
  }

  function paintUp(p, R, info) {
    const hipY = HIP + R.squash;
    const torsoTop = hipY - R.tors + 1;
    const headTop = torsoTop - 6;
    const headX = HEAD_X + R.lean + R.headX, headY = headTop + R.headY;
    const brimY = headTop - 1;
    const shY = torsoTop + 2;
    const shear = i => Math.round(R.lean * (R.tors > 1 ? 1 - i / (R.tors - 1) : 0));

    const g = R.gun, u = g ? dirOf(g.ang) : null;
    const frontHand = g ? { x: g.x + u.x * 4, y: g.y + u.y * 4 }
                        : { x: SH_F + R.lean + R.front.hx, y: shY + R.front.hy };
    const backHand = (g && R.brace) ? { x: g.x, y: g.y }
                        : { x: SH_B + R.lean + R.back.hx, y: shY + R.back.hy };

    // --- behind the body: the key, the far arm, the far leg ---------------
    drawKey(p, BL + shear(4), torsoTop + 4, R.key, C.keyb);
    arm(p, SH_B + R.lean, shY, SH_B + R.lean + R.back.ex, shY + R.back.ey,
        backHand.x, backHand.y, far(C.navy), far(C.face));
    leg(p, SH_B, hipY, R.legB, far(C.trous), far(C.boot));

    // --- the tunic --------------------------------------------------------
    for (let i = 0; i < R.tors; i++) {
      const row = torsoTop + i, sx = shear(i);
      const belt = i === R.tors - 2, hem = i === R.tors - 1;
      const x = (hem ? BL - 1 : BL) + sx, w = hem ? BOX.w + 1 : BOX.w;
      p.rect(x, row, w, 1, hem ? C.red.shade : belt ? C.navy.shade : i === 0 ? C.red.light : C.red.body);
      if (hem) { p.px(x, row, C.red.dark); p.px(x + w - 1, row, C.red.dark); }
      else if (!belt) { p.px(x, row, C.red.light); p.px(x + w - 1, row, C.red.shade); }
    }
    const s0 = shear(0), s1 = shear(1);
    p.rect(BL + 3 + s0, torsoTop, 8, 1, C.brass.shade);                   // collar
    p.rect(BL + s1, torsoTop + 1, 3, 1, C.brass.body);                    // epaulettes
    p.rect(BL + 11 + s1, torsoTop + 1, 3, 1, C.brass.light);
    for (let i = 1; i <= R.tors - 3; i++) {                               // brass sash
      const sx = shear(i);
      p.rect(BL + 1 + i + sx, torsoTop + i, 2, 1, C.brass.body);
      p.px(BL + 1 + i + sx, torsoTop + i, C.brass.light);
    }
    p.rect(BL + R.tors - 2 + shear(R.tors - 2), torsoTop + R.tors - 2, 2, 1, C.brass.lit);  // buckle
    p.px(BL + 11 + shear(2), torsoTop + 2, C.brass.light);                // buttons
    p.px(BL + 11 + shear(4), torsoTop + 4, C.brass.light);
    p.rect(BL + 1 + shear(4), torsoTop + 4, 2, 1, C.red.light);           // worn paint
    p.px(BL + 9 + shear(3), torsoTop + 3, C.red.dark);                    // a scratch

    // --- the near leg, then the head ---------------------------------------
    leg(p, SH_F, hipY, R.legF, C.trous, C.boot);

    // A toy's face is painted on, not sculpted: an eye, a dab of colour on
    // the cheek, a line for the mouth. Nothing that could read as a person.
    p.round(headX, headY, HEAD_W, 6, C.face);
    p.rect(headX + 5, headY + 2, 1, 2, C.navy.dark);        // the painted eye
    p.px(headX + 6, headY + 2, C.navy.shade);
    p.px(headX + 2, headY + 3, C.red.lit);                  // a painted cheek
    p.rect(headX + 5, headY + 4, 2, 1, C.face.dark);        // the painted mouth
    p.px(headX + 1, headY + 2, C.brass.shade);              // the hinge at his ear
    p.px(headX + HEAD_W, headY + 3, C.face.body);           // the tip of his nose
    p.px(headX + HEAD_W, headY + 4, C.face.shade);

    const cx0 = headX + R.capX, cy0 = brimY + R.capY;       // the shako
    p.round(cx0, cy0 - 4, CAP_W, 4, C.navy);
    p.rect(cx0, cy0 - 1, CAP_W, 1, C.brass.shade);
    p.rect(cx0 + 6, cy0 - 3, 3, 2, C.brass.light);
    p.rect(cx0 - 1, cy0, CAP_W + 2, 1, C.navy.dark);
    p.px(cx0 + CAP_W + 1, cy0, C.navy.shade);
    p.rect(cx0 + 6, cy0 - 7, 2, 3, C.red.body);             // the plume
    p.px(cx0 + 6, cy0 - 7, C.red.lit);

    // --- the rifle and the near arm over everything ------------------------
    if (g) drawGun(p, g, info);
    arm(p, SH_F + R.lean, shY, SH_F + R.lean + R.front.ex, shY + R.front.ey,
        frontHand.x, frontHand.y, C.navy, C.face);
  }

  // Wound right down. A body on the floor is a different drawing, not a rig
  // value, so it gets its own few lines rather than a special case threaded
  // through the one above.
  // Wound right down, face on the floor: feet trailing behind him, the tunic
  // on its side, the key stopped mid-turn, the rifle fallen across him and
  // his cap knocked clear. Laid out left to right so the shapes read in a
  // row instead of piling up.
  function paintDown(p, R, info) {
    const G = FOOT;

    drawGun(p, { x: 14, y: G, ang: 176 }, info);            // the rifle, let go of

    p.limb(21, G - 2, 15, G - 1, 3, far(C.trous));          // legs, trailing
    p.round(11, G - 2, 5, 3, far(C.boot));
    p.limb(22, G - 1, 16, G, 3, C.trous);
    p.round(12, G - 1, 5, 2, C.boot);

    p.round(19, G - 5, 11, 6, C.red);                       // the tunic, on its side
    p.rect(19, G - 4, 1, 4, C.red.dark);                    // the hem end
    p.rect(21, G - 5, 1, 6, C.navy.shade);                  // the belt
    p.rect(24, G - 4, 4, 1, C.brass.body);                  // the sash gone slack
    p.rect(26, G - 5, 3, 1, C.brass.light);                 // an epaulette

    // Up in the light now rather than round his back, and stopped dead: the
    // one thing on screen that says what has actually happened to him.
    drawKey(p, 24, G - 3, 0, C.brass, 0, -1);

    p.round(28, G - 4, 9, 5, C.face);                       // his face on the floor
    p.rect(31, G - 2, 3, 1, C.navy.dark);                   // the eye, painted shut
    p.px(30, G - 3, C.red.lit);
    p.rect(33, G - 1, 2, 1, C.face.dark);
    p.rect(27, G - 2, 2, 2, C.face.shade);                  // a slack hand by his chin

    p.round(37, G - 3, 6, 3, C.navy);                       // the shako, knocked off
    p.rect(38, G - 1, 4, 1, C.brass.shade);
    p.rect(36, G, 8, 1, C.navy.dark);
  }

  const paint = (p, R, info) => (R.flat ? paintDown : paintUp)(p, R, info);

  // ------------------------------------------------------------ poses -----
  const poses = {
    // Standing: the key turns, the chest rises on the middle two frames.
    idle1: rig({ key: 0.00, legB: { kx: -1, fx: -1 }, legF: { kx: 1, fx: 1 } }),
    idle2: rig({ key: 0.25, tors: 10, gun: { y: 24, ang: -16 }, back: { hy: 5 },
                 legB: { kx: -1, fx: -1 }, legF: { kx: 1, fx: 1 } }),
    idle3: rig({ key: 0.50, tors: 10, gun: { y: 24, ang: -14 }, back: { hy: 5 },
                 legB: { kx: -1, fx: -1 }, legF: { kx: 1, fx: 1 } }),
    idle4: rig({ key: 0.75, gun: { y: 25, ang: -16 },
                 legB: { kx: -1, fx: -1 }, legF: { kx: 1, fx: 1 } }),

    // The run. Strides sink into bent knees (squash +1); passes leave the
    // ground entirely (squash -2, both feet lifted). That 3px rise and fall
    // of the hips is the weight - without it the legs just scissor.
    //
    // He runs at port arms, both hands on the rifle. A pumping back arm is
    // the usual way to carry a run, but on a body 14px wide it never clears
    // the tunic and so never reads; the rifle swinging with the stride does.
    run1: rig({ squash: 1, lean: 3, key: 0.00, headY: 1, brace: true,
                gun: { x: 26, y: 26, ang: -32 },
                legF: { kx: 3, ky: 2, fx: 5, lift: 0 }, legB: { kx: -3, ky: 2, fx: -6, lift: 1 },
                back: { ex: 3, ey: 2 }, front: { ex: 1, ey: 2 } }),
    run2: rig({ squash: -2, lean: 2, key: 0.25, capY: 1, brace: true,
                gun: { x: 26, y: 23, ang: -20 },
                legF: { kx: 2, ky: 1, fx: 1, lift: 5 }, legB: { kx: -2, ky: 3, fx: -4, lift: 2 },
                back: { ex: 3, ey: 2 }, front: { ex: 2, ey: 2 } }),
    run3: rig({ squash: 1, lean: 3, key: 0.50, headY: 1, brace: true,
                gun: { x: 25, y: 26, ang: -34 },
                legF: { kx: -3, ky: 2, fx: -6, lift: 1 }, legB: { kx: 3, ky: 2, fx: 5, lift: 0 },
                back: { ex: 3, ey: 2 }, front: { ex: 1, ey: 2 } }),
    run4: rig({ squash: -2, lean: 2, key: 0.75, capY: 1, brace: true,
                gun: { x: 27, y: 23, ang: -18 },
                legF: { kx: -2, ky: 3, fx: -4, lift: 2 }, legB: { kx: 2, ky: 1, fx: 1, lift: 5 },
                back: { ex: 3, ey: 2 }, front: { ex: 2, ey: 2 } }),

    // Off the ground: stretched going up, reaching going down.
    rise: rig({ squash: -1, tors: 10, lean: -1, key: 0.125, capY: -1, gun: { x: 27, y: 22, ang: 10 },
                legF: { kx: 2, ky: 1, fx: 3, lift: 5 }, legB: { kx: -1, ky: 2, fx: -2, lift: 3 },
                back: { ex: -3, ey: 0, hx: -5, hy: -2 }, front: { ex: 2, ey: 1 } }),
    fall: rig({ lean: 1, key: 0.375, capY: 1, gun: { x: 27, y: 25, ang: -8 },
                legF: { kx: 2, ky: 2, fx: 3, lift: 1 }, legB: { kx: -2, ky: 2, fx: -3, lift: 2 },
                back: { ex: -3, ey: 1, hx: -5, hy: 0 }, front: { ex: 3, ey: 2 } }),
    // Arrival: hips dropped three rows into the knees, tunic crushed a row.
    land: rig({ squash: 3, tors: 8, lean: 2, key: 0.50, headY: 1, capY: 1,
                gun: { y: 28, ang: -34 },
                legF: { kx: 3, ky: 0, fx: 3, lift: 0 }, legB: { kx: -3, ky: 0, fx: -3, lift: 0 },
                back: { ex: -3, ey: 1, hx: -5, hy: 3 }, front: { ex: 3, ey: 1 } }),

    // Firing: both hands on the rifle, one foot braced back. The recoil frame
    // throws the muzzle up, straightens the lean and knocks the cap askew -
    // and the game nudges the whole sprite back a pixel on top of that.
    aim: rig({ lean: 2, key: 0.00, brace: true, gun: { x: 26, y: 21, ang: 0 },
               legF: { kx: 2, ky: 2, fx: 4 }, legB: { kx: -2, ky: 2, fx: -4 },
               front: { ex: 2, ey: 1 }, back: { ex: 2, ey: 2 } }),
    recoil: rig({ lean: 0, key: 0.50, brace: true, headX: -1, capX: -1, capY: -1,
                  gun: { x: 25, y: 21, ang: 14 },
                  legF: { kx: 2, ky: 2, fx: 4 }, legB: { kx: -3, ky: 2, fx: -5 },
                  front: { ex: 1, ey: 0 }, back: { ex: 1, ey: 2 } }),

    // Hit: thrown backwards off the front foot, rifle up, cap half off.
    hurt: rig({ squash: -1, lean: -3, key: 0.375, headX: -1, headY: -1, capX: -2, capY: -2,
                gun: { x: 27, y: 19, ang: 38 },
                legF: { kx: 3, ky: 1, fx: 4, lift: 3 }, legB: { kx: -2, ky: 2, fx: -3, lift: 0 },
                back: { ex: -4, ey: 0, hx: -6, hy: -3 }, front: { ex: 1, ey: -1 } }),

    // Running down: the spring gives, he folds, he stops.
    collapse1: rig({ squash: 3, lean: 2, key: 0.85, headY: 1, capY: 1, capX: -1,
                     gun: { y: 28, ang: -38 },
                     legF: { kx: 2, ky: 0, fx: 2 }, legB: { kx: -2, ky: 0, fx: -2 },
                     back: { ex: -2, ey: 2, hx: -3, hy: 4 }, front: { ex: 2, ey: 2 } }),
    collapse2: rig({ squash: 5, tors: 8, lean: 6, key: 0.95, headY: 2, capX: -3, capY: -1,
                     gun: { x: 29, y: 31, ang: -6 },
                     legF: { kx: 4, ky: -1, fx: 1 }, legB: { kx: -3, ky: -1, fx: -4 },
                     back: { ex: 0, ey: 2, hx: 3, hy: 4 }, front: { ex: 3, ey: 2 } }),
    collapse3: rig({ flat: true }),
  };

  // Running and firing at once: the legs of the run, the upper body of the
  // aim. Built from the run poses rather than typed out again, so a change to
  // the run cycle reaches both.
  [1, 2, 3, 4].forEach(i => {
    const r = poses['run' + i];
    poses['runAim' + i] = rig(r, {
      brace: true, lean: 2,
      gun: { x: 26, y: 21 + r.squash, ang: 0 },
      front: { ex: 2, ey: 1 }, back: { ex: 2, ey: 2 },
    });
  });

  // ------------------------------------------------------------ clips -----
  // Holds are in 60ths of a second. The run's strides are held a tick longer
  // than its passes, which is what gives the cycle a beat.
  const clips = {
    idle:     { loop: true,  frames: [['idle1', 14], ['idle2', 12], ['idle3', 14], ['idle4', 12]] },
    run:      { loop: true,  frames: [['run1', 4], ['run2', 3], ['run3', 4], ['run4', 3]] },
    rise:     { loop: false, frames: [['rise', 8]] },
    fall:     { loop: false, frames: [['fall', 8]] },
    land:     { loop: false, next: 'idle', frames: [['land', 9]] },
    shoot:    { loop: true,  frames: [['aim', 3], ['recoil', 3], ['aim', 3]] },
    runShoot: { loop: true,  frames: [['runAim1', 4], ['runAim2', 3], ['runAim3', 4], ['runAim4', 3]] },
    hurt:     { loop: false, next: 'idle', frames: [['hurt', 14]] },
    collapse: { loop: false, frames: [['collapse1', 7], ['collapse2', 8], ['collapse3', 600]] },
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

  const sheet = new Pose.Sheet({ frame: FRAME, box: BOX, anchor: ANCHOR, poses, paint });

  return { sheet, clips, clipList, poses, palette: C, frame: FRAME, box: BOX, anchor: ANCHOR };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Soldier;
