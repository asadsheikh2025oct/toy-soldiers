// ============================================================================
//  carousel.js - the level 1 boss: a tabletop tin carousel, and the wind-up
//  tin spider that runs round it (excitement round 11, ROUND-11-DESIGN.md).
//
//  WHAT IT IS. A clockwork carousel of the kind that sits on a shelf and
//  runs on a key and a few small bulbs: a striped cone canopy with a brass
//  rim, a dark plum scalloped edge carrying 7 warm bulbs, three riderless
//  horses on brass poles, and a dark green drum with 9 tiny bulbs, four
//  brass feet and a hatch at the front. No rider, no face, no writing, no
//  insignia, no top view; drawn side-on only.
//
//  The spider is a plain wind-up tin spider: one round tin body, eight thin
//  jointed tin legs drawn as a fan, a brass key on its back, and two red
//  bead eyes that show only when it faces you (the sign that it can be hit).
//  It has no mouth, no expression and nothing borrowed from any other toy.
//
//  The colours are cream, plum, dark tin green, a pale blue-green and brass.
//  The bulbs are warm white with a peach halo: not the hero's gold, not the
//  key's gold, and not the coral that means "this hurts" - which is used
//  only for the knot at the centre of a web, the thing that does hurt.
//
//  Every frame is baked once into a Pose atlas, as every toy is: the lights'
//  chase is in the frames (4 turning frames x 2 light states), so the
//  carousel is one blit and the spider a second.
//
//  Loaded as a plain script after pose.js; exposes one global, `Carousel`.
// ============================================================================

const Carousel = (() => {
  'use strict';
  const R = Math.round;

  // ----------------------------------------------------------- palette ----
  const C = {
    cream: '#efe3c4', creamS: '#cdbd98',
    plum: '#7a3550', plumS: '#5c2640', plumD: '#4e2238',
    green: '#2f5a46', greenS: '#22443a',
    brass: '#bd9a3c', brassL: '#e2c56a', brassD: '#6b521c',
    drum: '#1f3b30', drumL: '#2b5142', drumD: '#142820',
    band: '#6a2c46',
    hatch: '#10181a',
    bulb: '#fff4e2', halo: '#f2c79c', bulbOff: '#7c6656', tinyOff: '#4c4038',
    // three coats, and saddles in the canopy's colours
    coats: [['#efe3c4', '#c9b894', '#8f7d5c'], ['#b9ddd4', '#8fbcb2', '#5a8a80'], ['#d6aac0', '#b88aa2', '#86566e']],
    saddles: ['#7a3550', '#2f5a46', '#bd9a3c'],
    mane: '#5a4430',
    // the spider's tin, lit from the left
    tinL: '#e4e8ec', tin: '#b3bac3', tinS: '#828a95', tinD: '#565d68',
    leg: '#c9cfd6', legS: '#8d959f',
    // ROUND 13b (Fahad: "make the eyes red"): a deep red, not the keys' gold
    // it was (#e0b84a), and darker than the coral that means "this hurts".
    eye: '#c81e2e',
    outline: '#14161c',
    // the web
    thread: '#dfe3ea', threadS: '#aab0ba', knot: '#ff7a5e', webEdge: '#1a1c22',
  };
  const HOT = '#ffffff';

  // ---------------------------------------------------------- carousel ----
  const FRAME = { w: 72, h: 66 };
  const BOX = { w: 64, h: 64 };
  const ANCHOR = { x: 4, y: 2 };
  const AX = ANCHOR.x, AY = ANCHOR.y;     // the box's top-left inside the frame
  const STRIPES = [C.cream, C.plum, C.cream, C.green];
  const STRIPE_S = [C.creamS, C.plumS, C.creamS, C.greenS];
  const RIM_BULBS = [5, 14, 23, 32, 41, 50, 59];
  const BASE_BULBS = [4, 11, 18, 25, 39, 46, 53, 60, 32];

  // A small horse, 13 x 9, facing right, its top-left at x, y.
  function horse(p, x, y, coat, saddle, far) {
    const [c, s, d] = far ? [coat[1], coat[2], coat[2]] : coat;
    p.rect(x + 2, y + 3, 8, 3, c);                 // the barrel
    p.rect(x + 2, y + 5, 8, 1, s);
    p.rect(x + 9, y + 1, 2, 3, c);                 // the neck
    p.rect(x + 10, y, 3, 2, c);                    // the head
    p.px(x + 12, y + 1, s);
    p.px(x + 9, y, far ? d : C.mane);              // the mane
    p.px(x + 9, y + 1, far ? d : C.mane);
    p.rect(x, y + 3, 2, 1, far ? d : C.mane);      // the tail
    p.px(x + 1, y + 4, far ? d : C.mane);
    // legs, galloping: front pair forward, back pair back
    p.px(x + 2, y + 6, s); p.px(x + 1, y + 7, s);
    p.px(x + 4, y + 6, s); p.px(x + 4, y + 7, d);
    p.px(x + 8, y + 6, s); p.px(x + 9, y + 7, s);
    p.px(x + 10, y + 6, s); p.px(x + 11, y + 6, d);
    p.rect(x + 5, y + 2, 3, 2, far ? d : saddle); // the saddle
  }

  // One carousel frame. rig: { f: turning frame 0-3, rim: lit rim bulbs as a
  // bit mask (bit i = bulb i), base: lit base bulbs mask, sag: 0..1, spin }.
  function paintCarousel(p, rig) {
    const sag = rig.sag || 0;
    const drop = x => R(sag * Math.max(0, (x - 20) / 44) * 5);   // the canopy sags to the right
    // the key on top
    if (!rig.noKey) {
      const kx = AX + 32 + R(sag * 2), ky = AY + R(sag * 2);
      p.rect(kx - 4, ky, 3, 3, C.brass); p.rect(kx + 1, ky, 3, 3, C.brass);
      p.px(kx - 3, ky + 1, C.brassD); p.px(kx + 2, ky + 1, C.brassD);
      p.rect(kx - 1, ky + 1, 2, 5, C.brass); p.px(kx - 1, ky + 1, C.brassL);
    }
    // the canopy: a cone, striped, turning with f
    const apexY = AY + 7, baseY = AY + 22;
    for (let y = apexY; y <= baseY; y++) {
      const hw = Math.max(1, R((y - apexY) / (baseY - apexY) * 30));
      for (let dx = -hw; dx <= hw; dx++) {
        const u = Math.max(-1, Math.min(1, dx / (hw + 0.5)));
        const a = Math.asin(u) / Math.PI + 0.5;          // 0..1 across the near half
        const k = ((Math.floor(a * 8 + rig.f) % 4) + 4) % 4;
        const edge = Math.abs(u) > 0.8 || dx < -hw * 0.45;
        const x = AX + 32 + dx;
        p.px(x, y + drop(x - AX), edge ? STRIPE_S[k] : STRIPES[k]);
      }
    }
    p.px(AX + 32, apexY - 1, C.brass);
    // the brass rim
    for (let x = 1; x <= 62; x++) {
      p.px(AX + x, AY + 23 + drop(x), C.brassL);
      p.px(AX + x, AY + 24 + drop(x), C.brassD);
    }
    // the scalloped edge
    for (let x = 1; x <= 62; x++) {
      const m = (x - 1) % 9;
      const d = drop(x);
      p.px(AX + x, AY + 25 + d, C.plumD);
      if (m >= 1 && m <= 7) p.px(AX + x, AY + 26 + d, C.plumD);
      if (m >= 2 && m <= 6) p.px(AX + x, AY + 27 + d, C.plumD);
    }
    // the rim's 7 bulbs, every other one lit
    RIM_BULBS.forEach((bx, i) => {
      const on = (rig.rim >> i) & 1, d = drop(bx);
      if (on) {
        p.rect(AX + bx - 1, AY + 25 + d, 4, 4, C.halo);
        p.rect(AX + bx, AY + 26 + d, 2, 2, C.bulb);
      } else p.rect(AX + bx, AY + 26 + d, 2, 2, C.bulbOff);
    });
    // the centre pole
    p.rect(AX + 31, AY + 28, 2, 24, C.brass); p.rect(AX + 31, AY + 28, 1, 24, C.brassL);
    // three horses on poles, round the centre; the far ones first (rig.lost
    // have broken off, leaving a bare pole)
    const hs = [0, 1, 2].map(k => {
      const th = rig.f * Math.PI / 6 + k * 2 * Math.PI / 3 + 0.35;
      return { k, th, x: 32 + R(21 * Math.sin(th)), near: Math.cos(th) };
    }).sort((a, b) => a.near - b.near);
    for (const h of hs) {
      const far = h.near < -0.2;
      const bob = R(2 * Math.sin(h.th * 3 + rig.f * Math.PI / 2));
      const px = AX + h.x, top = AY + 28 + drop(h.x);
      p.rect(px, top, 1, 52 - (top - AY), far ? C.brassD : C.brass);
      if (h.k >= (rig.lost || 0)) horse(p, px - 6, AY + 38 + bob, C.coats[h.k], C.saddles[h.k], far);
      p.rect(px, top, 1, 52 - (top - AY), far ? C.brassD : C.brass);   // the pole through the saddle
    }
    // the drum
    p.rect(AX + 1, AY + 52, 62, 1, C.brassL);
    p.rect(AX + 1, AY + 53, 62, 1, C.brass);
    p.rect(AX + 1, AY + 54, 62, 6, C.drum);
    p.rect(AX + 1, AY + 54, 2, 6, C.drumD);
    p.rect(AX + 1, AY + 55, 62, 2, C.band);
    p.rect(AX + 1, AY + 59, 62, 1, C.drumD);
    p.rect(AX + 26, AY + 54, 12, 6, C.hatch);           // the hatch, front centre
    p.rect(AX + 26, AY + 54, 12, 1, C.drumD);
    // the 9 tiny bulbs
    BASE_BULBS.forEach((bx, i) => {
      if (bx >= 26 && bx <= 37) return;                  // none on the hatch
      p.px(AX + bx, AY + 58, (rig.base >> i) & 1 ? C.bulb : C.tinyOff);
    });
    // four brass feet
    for (const fx of [4, 20, 40, 56]) { p.rect(AX + fx, AY + 60, 4, 4, C.brass); p.rect(AX + fx, AY + 63, 4, 1, C.brassD); }
  }

  // Lit masks: every other bulb, swapping with the light state.
  const RIM_A = 0b1010101, RIM_B = 0b0101010;
  const BASE_A = 0b101010101, BASE_B = 0b010101010;
  const cPoses = { sleep: { f: 0, rim: 0, base: 0 } };
  for (let f = 0; f < 4; f++) for (let L = 0; L < 2; L++) cPoses[`t${f}${L}`] = { f, rim: L ? RIM_B : RIM_A, base: L ? BASE_B : BASE_A };
  // The grind: the rim's bulbs go out one by one (n left lit), the base's at once.
  for (let f = 0; f < 4; f++) for (let n = 0; n <= 7; n++) cPoses[`g${f}${n}`] = { f, rim: (1 << n) - 1, base: 0, sag: (7 - n) / 14 };
  cPoses.stop = { f: 1, rim: 0, base: 0, sag: 1 };

  const sheet = new Pose.Sheet({
    frame: FRAME, box: BOX, anchor: ANCHOR, poses: cPoses, paint: paintCarousel,
    edge: { contour: '#0c0e12' },
  });

  // Damaged, for the shipped build: stage 1 has lost a horse and two lights,
  // stage 2 two horses, five lights, and its canopy sags. Baked on first use.
  let hurt = null;
  function damaged() {
    if (hurt) return hurt;
    const poses = {};
    for (const [name, rig] of Object.entries(cPoses)) for (const n of [1, 2]) {
      const keepR = n === 1 ? 0b1011101 : 0b0001001, keepB = n === 1 ? 0b110111011 : 0b010001001;
      poses[`${name}d${n}`] = Object.assign({}, rig, { rim: rig.rim & keepR, base: rig.base & keepB, lost: n,
                                                     sag: Math.max(rig.sag || 0, n === 2 ? 0.35 : 0) });
    }
    hurt = new Pose.Sheet({ frame: FRAME, box: BOX, anchor: ANCHOR, poses, paint: paintCarousel, edge: { contour: '#0c0e12' } });
    return hurt;
  }
  // one horse on its own, for the moment it breaks loose
  function loose(k) {
    const c = document.createElement('canvas'); c.width = 13; c.height = 9;
    const g = c.getContext('2d');
    const put = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    horse({ rect: put, px: (x, y, col) => put(x, y, 1, 1, col) }, 0, 0, C.coats[k], C.saddles[k], false);
    return c;
  }

  // ------------------------------------------------------------ spider ----
  // 22 x 13 with its outline. The frame has room for the hop's lift.
  const SFRAME = { w: 24, h: 20 };
  const SBOX = { w: 22, h: 13 };
  const SANCHOR = { x: 1, y: 6 };
  const SX = SANCHOR.x, SY = SANCHOR.y;

  // The shape, in one colour or in its own: `o` is { lift, legs: 'fan' |
  // 'tuck' | 'up', eyes, dim, hit, half (only the top half shows) }.
  function spiderShape(p, o, ox, oy, solid) {
    const col = c => solid || c;
    const L = o.lift || 0, X = SX + ox + 1, Y = SY + oy - L;   // X, Y: the inner 20 x 11
    const dim = o.dim;
    const tin = o.hit ? HOT : dim ? C.tinS : C.tin, tinL = o.hit ? HOT : dim ? C.tin : C.tinL;
    const tinS = dim ? C.tinD : C.tinS, leg = dim ? C.legS : C.leg;
    // legs: four a side
    if (o.legs === 'fan') {
      // Four legs a side, two pixels apart, so the dark outline runs between
      // them and each reads on its own: up from the body to a knee, then
      // down to the floor. Walking, alternate knees lift a pixel.
      const ph = o.step ? 1 : 0;
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
        const ox = s > 0 ? 10 : 9;                       // the body's middle, either side
        const kx = X + ox + s * (3 + 2 * i), ky = Y + 3 - i + ((i + ph) & 1);
        p.seg(X + ox + s * 3, Y + 5, kx, ky, 1, col(leg));
        p.seg(kx, ky, kx + s * (i >> 1 ? 2 : 1), Y + 10, 1, col(i === 3 ? C.legS : leg));
      }
    } else if (o.legs === 'tuck') {
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
        const bx = X + 10 + s * 3, by = Y + 5;
        p.seg(bx, by, X + 10 + s * (5 + (i >> 1)), Y + 4 + i * 2, 1, col(leg));
      }
    } else if (o.legs === 'up') {
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
        const bx = X + 10 + s * 3, by = Y + 7;
        const kx = X + 10 + s * (4 + i), ky = Y + 3 - (i & 1);
        p.seg(bx, by, kx, ky, 1, col(leg));
        p.seg(kx, ky, kx + s * (i === 3 ? 1 : 0), ky - 2, 1, col(leg));
      }
    }
    if (o.legs === 'up') {
      // on its back: the body lower, the key underneath
      p.rect(X + 6, Y + 6, 8, 5, col(tin)); p.rect(X + 7, Y + 5, 6, 7, col(tin));
      p.rect(X + 7, Y + 10, 6, 1, col(tinS)); p.rect(X + 7, Y + 6, 2, 3, col(tinL));
      p.rect(X + 9, Y + 12, 2, 1, col(C.brass));
      return;
    }
    // the body: a round tin, lit from the left
    p.rect(X + 6, Y + 3, 8, 6, col(tin)); p.rect(X + 7, Y + 2, 6, 8, col(tin));
    p.rect(X + 7, Y + 9, 6, 1, col(tinS)); p.rect(X + 13, Y + 4, 1, 4, col(tinS));
    p.rect(X + 7, Y + 3, 2, 3, col(tinL)); p.px(X + 9, Y + 3, col(tinL));
    // the key on its back
    p.rect(X + 9, Y, 2, 2, col(C.brass));
    p.rect(X + 7, Y - 2, 2, 2, col(C.brass)); p.rect(X + 11, Y - 2, 2, 2, col(C.brass));
    p.px(X + 9, Y - 1, col(C.brassD)); p.px(X + 10, Y - 1, col(C.brassD));
    // two bead eyes, in front only
    if (o.eyes) { p.px(X + 8, Y + 7, col(C.eye)); p.px(X + 11, Y + 7, col(C.eye)); }
  }
  function paintSpider(p, o) {
    // the dark outline: the shape in one colour, one pixel each way, then the shape
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) spiderShape(p, o, dx, dy, C.outline);
    spiderShape(p, o, 0, 0, null);
    if (o.half) {
      // half down the hatch: everything below its middle is inside
      p.c.clearRect(0, SY + 6, SFRAME.w, SFRAME.h);
      p.rect(SX + 4, SY + 6, SBOX.w - 8, 1, C.outline);
    }
  }
  const sPoses = {
    front1: { legs: 'fan', eyes: true }, front2: { legs: 'fan', eyes: true, step: 1 },
    front1Hit: { legs: 'fan', eyes: true, hit: true }, front2Hit: { legs: 'fan', eyes: true, step: 1, hit: true },
    behind1: { legs: 'fan', dim: true }, behind2: { legs: 'fan', dim: true, step: 1 },
    hide: { legs: 'tuck', half: true },
    hop: { legs: 'tuck', lift: 5 },
    back: { legs: 'up' },
  };
  const spider = new Pose.Sheet({ frame: SFRAME, box: SBOX, anchor: SANCHOR, poses: sPoses, paint: paintSpider });

  // --------------------------------------------------------------- web ----
  // 16 x 9: pale silver threads, a coral knot, a dark rim. Two frames, the
  // threads crossing either way, so a sliding web shimmers.
  const WEB = { w: 16, h: 9 };
  const webs = [0, 1].map(k => {
    const c = Pose.canvas(WEB.w, WEB.h), g = c.getContext('2d');
    const P = new Pose.Paint(g);
    const draw = (col, ox, oy) => {
      P.seg(1 + ox, 4 + oy, 14 + ox, 4 + oy, 1, col);
      P.seg(3 + ox, 1 + oy, 12 + ox, 7 + oy, 1, col);
      P.seg(3 + ox, 7 + oy, 12 + ox, 1 + oy, 1, col);
      P.seg(7 + ox + k, 1 + oy, 8 + ox - k, 7 + oy, 1, col);
    };
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) draw(C.webEdge, dx, dy);
    draw(C.thread, 0, 0);
    P.px(2, 4, C.threadS); P.px(13, 4, C.threadS);
    P.rect(7, 3, 2, 2, C.knot);
    return c;
  });

  return { damaged, loose, sheet, spider, webs, palette: C, frame: FRAME, box: BOX, anchor: ANCHOR,
           sframe: SFRAME, sbox: SBOX, web: WEB, rimBulbs: RIM_BULBS.length,
           lightCols: [C.bulb, C.halo, C.bulbOff, C.tinyOff] };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Carousel;
