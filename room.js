// ============================================================================
//  room.js - the bedroom behind the play (ROOM-PLAN.md, stages R1 and R1b)
//
//  The room is seen from the floor, at the height of a 54 mm toy soldier:
//  one pixel is about 1.35 mm, the screen shows the bottom 40 cm of the wall,
//  and nothing above that is ever drawn. No people, no bed covers, no window.
//
//  Three layers, each BAKED ONCE into an offscreen canvas the length of the
//  level at its own parallax, so a frame costs one drawImage per layer - the
//  rule every character in this game already follows:
//    wall       0.6    the painted wall and its skirting, the door, a socket,
//                      a radiator, the corner with its heating pipe
//    furniture  0.72   what stands against the wall: a school bag, the bed
//    things     0.85   what stands out on the floor: a waste-paper bin, a
//                      plug board, picture books, a slipper
//  The play layer, at 1.0, is game.js's.
//
//  RULE 6 (ROOM-PLAN.md): on a layer of parallax f a thing is drawn at f
//  times its true size, because the layer is further away. Sizes below are
//  written as real centimetres through `cm(n, f)`.
//
//  Every landmark is placed by the LEVEL COLUMN where it should be seen, and
//  recorded in `marks` with its extent, so test-room.js can sweep the camera
//  and measure how much of the screen the room actually fills.
//
//  Pixel art: whole-pixel rectangles only, no arcs, no rotation, no smoothing.
//  Nothing here is collision. The room is drawing and nothing else.
// ============================================================================

const Room = (() => {
  // Where a thing at level column `col` sits on a layer of parallax `f`, so
  // that it is mid-screen when the camera is mid-way over that column.
  const at = (col, f, W, TILE) => Math.round((col * TILE - W / 2) * f + W / 2);
  // A real size in centimetres, on a layer of parallax f: 1 px = 1.35 mm.
  const cm = (n, f) => Math.max(1, Math.round((n * 10 / 1.35) * f));

  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  // Small, fixed pseudo-random numbers, so the baked room is the same picture
  // on every load (a test compares frames).
  const hash = n => { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); n = n ^ (n >>> 15); return (n >>> 0) / 4294967296; };

  function build({ W, H, worldW, floorY, TILE, play = [] }) {
    const WALL_F = 0.6, FURN_F = 0.72, THING_F = 0.85;
    const width = f => Math.ceil(W + (worldW - W) * f) + 2;
    const SKIRT = 64;                         // a tall, 14 cm skirting at the wall's depth
    const skirtTop = floorY - SKIRT;
    const marks = [];                         // { layer, x0, x1, what }
    const mark = (layer, x0, x1, what) => marks.push({ layer, x0, x1, what });
    for (const m of play) mark('play', m.x0, m.x1, m.what);   // big play-layer things, at 1.0

    // --------------------------------------------------------- the wall ----
    const wallW = width(WALL_F);
    const wall = canvas(wallW, H), g = wall.getContext('2d');
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    // The paint: the evening tones the game has always had, top to bottom.
    const grad = g.createLinearGradient(0, 0, 0, floorY);
    // Its top end lifted from #2d3550 (stage R3b): up the desk and on the
    // chair seat the wall above the room's layers is this colour, and the
    // hero's navy sank into it - 66% on the cushion, under test-room's 70%.
    grad.addColorStop(0, '#363b58'); grad.addColorStop(1, '#4a4360');
    g.fillStyle = grad; g.fillRect(0, 0, wallW, floorY);
    // A quiet pattern, decision 3: a narrow pinstripe, two pixels every
    // fourteen, barely lighter than the paint.
    g.globalAlpha = 0.07; g.fillStyle = '#ffffff';
    for (let x = 0; x < wallW; x += 14) g.fillRect(x, 0, 2, skirtTop);
    g.globalAlpha = 1;
    // Under the floor: the dark the gaps fall into.
    R(0, floorY, wallW, H - floorY, '#100e18');

    // The skirting board: a rounded moulding along its top, a flat face, a
    // shadow where it meets the floor, and a joint now and then.
    R(0, skirtTop, wallW, SKIRT, '#544c6a');
    R(0, skirtTop, wallW, 1, '#7d7496');
    R(0, skirtTop + 1, wallW, 2, '#6c6488');
    R(0, skirtTop + 3, wallW, 1, '#5f577a');
    R(0, skirtTop + 4, wallW, 1, '#433d5a');
    // The shadow where it meets the floor: dark enough to seat the board, and
    // no darker - at #2c2840 it sat 12 luma from the jack's navy crate, which
    // stands right in front of it, and the crate's foot went into it.
    R(0, floorY - 2, wallW, 2, '#3e3854');
    for (let x = 700; x < wallW; x += 880) R(x, skirtTop + 5, 1, SKIRT - 7, '#3c3653');

    const P = col => at(col, WALL_F, W, TILE);

    // THE DOOR, at the start: the open doorway to a lit hall, and the
    // architrave round it coming down to a plinth block below the skirting.
    {
      const archX = P(4);
      R(0, 0, archX, floorY, '#2b2230');                         // the hall beyond
      for (let y = 0; y < floorY; y += 4) {                      // its light, warmer low down
        g.globalAlpha = 0.04 + 0.16 * (y / floorY); R(0, y, archX, 4, '#ffcf8a');
      }
      g.globalAlpha = 1;
      R(archX, 0, 34, floorY, '#6f6888');                        // the architrave
      R(archX + 4, 0, 1, floorY, '#857e9e'); R(archX + 9, 0, 1, floorY, '#5c5577');
      R(archX + 33, 0, 1, floorY, '#4b4564');
      R(archX - 2, floorY - 76, 38, 76, '#7a7393');              // the plinth block
      R(archX - 2, floorY - 76, 38, 1, '#948db0');
      mark('wall', 0, archX + 36, 'the door');
    }

    // A WALL SOCKET, by the first soldiers: 8.6 cm square, 30 cm up the
    // wall, at the wall's depth; a plug in it and its cable down the wall
    // and along the top of the skirting. (Round 5's second one, over the
    // pencils, was a stopgap; since excitement round 7 that stretch has the
    // school bag, below.)
    for (const [col, what] of [[48, 'the socket']]) {
      const s = cm(8.6, WALL_F), sx = P(col), sy = floorY - cm(30, WALL_F) - s;
      R(sx + 2, sy + 2, s, s, '#262236');                        // its shadow on the wall
      R(sx, sy, s, s, '#a9a3bd'); R(sx + 1, sy + 1, s - 2, s - 2, '#bdb7cf');
      R(sx, sy, s, 1, '#d4cfe2');
      const o = Math.round(s * 0.3), ow = Math.round(s * 0.28);
      for (const ox of [Math.round(s * 0.14), Math.round(s * 0.56)]) {      // two outlets
        R(sx + ox, sy + o - 4, ow, ow + 2, '#aaa4bf');
        R(sx + ox + 2, sy + o - 2, 2, 4, '#3a3548'); R(sx + ox + ow - 4, sy + o - 2, 2, 4, '#3a3548');
      }
      const px = sx + Math.round(s * 0.18);
      R(px, sy + Math.round(s * 0.55), 9, 11, '#cfc9dc'); R(px, sy + Math.round(s * 0.55), 9, 1, '#e6e2ef');   // the plug
      R(px + 3, sy + s, 3, skirtTop - sy - s, '#2a2636');                                                     // its cable...
      R(px + 3, skirtTop - 3, 160, 3, '#2a2636');                                                           // ...along the moulding
      R(px + 3, skirtTop - 3, 160, 1, '#3d3850');
      mark('wall', sx, px + 163, what);
    }

    // A RADIATOR, by the mouse: a column radiator seen from the front, its
    // bottom 23 cm the only part below the top of the screen. Round-ended
    // columns with wall between them, two feet to the floor, a brass valve
    // and its pipe. (Review 1 of the plan: drawn with fine slats and no
    // ends, it read as a hanging blind.)
    {
      const colW = cm(4.5, WALL_F), gap = cm(1.2, WALL_F), n = 13;
      const rw = n * colW + (n - 1) * gap, rx = P(92) - Math.round(rw / 2);
      const bot = floorY - cm(14, WALL_F) - 3;                   // just above the skirting
      for (let i = 0; i < n; i++) {
        const x = rx + i * (colW + gap);
        R(x, 0, colW, bot - 3, '#8a86a0');
        R(x + 1, 0, 2, bot - 3, '#a6a2bc');                      // lit edge
        R(x + colW - 2, 0, 2, bot - 3, '#6f6b86');               // shaded edge
        R(x + 2, bot - 3, colW - 4, 3, '#7c7894');               // the round end, stepped
        R(x + 4, bot, colW - 8, 1, '#6f6b86');
      }
      R(rx, Math.round(bot * 0.55), rw, 3, '#7c7894');           // the cross-pipe joining the columns
      g.globalAlpha = 0.3; R(rx + 3, bot + 1, rw, 5, '#000000'); g.globalAlpha = 1;
      for (const fx of [rx + colW, rx + rw - 2 * colW]) R(fx, bot, colW, floorY - bot, '#7c7894');   // its feet
      const vx = rx + rw + 4;
      R(vx, bot - 18, 10, 12, '#b0a46a'); R(vx, bot - 18, 10, 2, '#d2c58a');   // the valve
      R(vx + 2, bot - 6, 6, floorY - bot + 6, '#9893ad');                     // its pipe into the floor
      R(vx + 2, bot - 6, 2, floorY - bot + 6, '#b3aec6');
      mark('wall', rx, vx + 10, 'the radiator');
    }

    // THE FAR CORNER, at the toy box: the side wall turning away in shade,
    // the skirting's corner joint, and a heating pipe coming down into the
    // corner and running back along the top of the skirting - the arena's
    // own landmark (review 1 of the plan: cols 194-204 showed 46 px of shade).
    {
      const cx0 = wallW - 46;
      R(cx0, 0, 46, floorY, '#252a40');
      R(cx0, skirtTop, 46, SKIRT, '#3e3852');
      R(cx0, 0, 1, floorY, '#1b1e30');
      R(cx0 - 2, skirtTop, 2, SKIRT, '#7d7496');                 // the mitred joint
      const pw = cm(2.2, WALL_F), py = skirtTop - pw - 6, run = 330;
      R(cx0 - 14, 0, pw, py + pw, '#c4bfd3'); R(cx0 - 14, 0, 2, py + pw, '#dad6e6');
      R(cx0 - 14 - run, py, run + pw, pw, '#c4bfd3'); R(cx0 - 14 - run, py, run + pw, 2, '#dad6e6');
      for (let x = cx0 - 14 - run + 20; x < cx0 - 20; x += 80) R(x, py - 2, 5, pw + 4, '#8a849e');   // clips
      mark('wall', cx0 - 14 - run, wallW, 'the corner and its pipe');
    }

    // ----------------------------------------------------- the furniture ----
    const furnW = width(FURN_F);
    const furn = canvas(furnW, H), f = furn.getContext('2d');
    const F = (x, y, w, h, c) => { f.fillStyle = c; f.fillRect(x, y, w, h); };
    const Q = col => at(col, FURN_F, W, TILE);

    // A SCHOOL BAG, dropped against the wall behind the pencils, the first
    // jack and the shelf pair (excitement round 7: layout C left cols 116-175
    // with no landmark of their own). Redrawn in round 10b (taste call 12/14,
    // Fahad: "redraw school bag - doesnt look nice at all"; a reviewer had
    // read the old domed back as a covered birdcage). A child's backpack
    // standing against the wall, its front to us, 26 cm wide and 30 tall at
    // this layer's depth: square-ish with rounded corners, a top flap with
    // two straps down to their buckles, a front pocket with its zip, the
    // carry loop on top, and the shoulder straps looping out at its sides.
    // Rounded corners stepped in whole pixels; no writing, no badge. The
    // same dusky brown-plum family as before, quieter than the bed: no toy,
    // bullet or the hero's navy shares it.
    {
      const bw = cm(26, FURN_F), bh = cm(30, FURN_F), bx = Q(146) - Math.round(bw / 2), by = floorY - bh;
      const body = '#5e3848', lit = '#6e4557', shade = '#4a2c3a', flapC = '#3d6a6b', flapLit = '#538385',
            pocketC = '#3a6466', pocketSeam = '#26403f', seam = '#2f2530', strap = '#7d5566', strapLit = '#97697c', strapDark = '#5e3e4c',
            metal = '#6a6458', metalLit = '#7f7868';
      // A rounded rectangle, two-pixel rows, its corners stepped (r top and
      // bottom given apart, for the flap's softer lower edge).
      const rrect = (x, y, w, h, rt, rb, c) => {
        for (let yy = 0; yy < h; yy += 2) {
          const dt = rt - yy, db = rb - (h - 2 - yy);
          let ins = 0;
          if (dt > 0) ins = rt - Math.round(Math.sqrt(Math.max(0, rt * rt - dt * dt)));
          else if (db > 0) ins = rb - Math.round(Math.sqrt(Math.max(0, rb * rb - db * db)));
          F(x + ins, y + yy, w - 2 * ins, Math.min(2, h - yy), c);
        }
      };
      const R0 = 16;
      f.globalAlpha = 0.3; rrect(bx + 6, by + 8, bw, bh - 8, R0, 4, '#06050c'); f.globalAlpha = 1;   // its shadow on the wall
      // the shoulder straps, from behind its top corners, looping out past
      // its sides and back in at its feet
      for (const side of [-1, 1]) {
        const top = by + 14, bot = floorY - 14;
        for (let y = top; y < bot; y += 2) {
          const k = (y - top) / (bot - top), out = Math.round(Math.sin(k * Math.PI) * 18);
          const x = side < 0 ? bx + 4 - out : bx + bw - 13 + out;
          F(x, y, 9, 2, strap); F(side < 0 ? x : x + 7, y, 2, 2, strapLit); F(side < 0 ? x + 7 : x, y, 2, 2, strapDark);
        }
      }
      // the carry loop, standing up off its top
      const lx = bx + Math.round(bw / 2) - 11, ly = by - 9;
      F(lx, ly, 22, 3, strap); F(lx, ly, 3, 11, strap); F(lx + 19, ly, 3, 11, strapDark); F(lx + 3, ly, 16, 1, strapLit);
      // the body
      rrect(bx, by, bw, bh, R0, 8, body);
      F(bx, by + R0, 3, bh - R0 - 8, lit);                       // its lit side
      F(bx + bw - 4, by + R0, 4, bh - R0 - 8, shade);            // and its shaded one
      F(bx + 8, floorY - 6, bw - 14, 6, shade);                  // the base, where it sits on the floor
      // the front pocket, its zip along the top and the pull hanging off it
      const px = bx + 16, pw = bw - 32, py = by + Math.round(bh * 0.56), ph = floorY - 10 - py;
      rrect(px, py, pw, ph, 8, 8, pocketC);
      F(px + 4, py + 6, pw - 8, 2, pocketSeam);                  // the zip
      F(px + 4, py + 5, pw - 8, 1, flapLit);
      F(px + pw - 22, py + 6, 4, 9, metal); F(px + pw - 22, py + 6, 4, 1, metalLit);
      F(px + 2, py + ph - 3, pw - 4, 3, pocketSeam);             // its seam at the bottom
      // the top flap, over the upper part of the bag, its lower edge rounded
      const fh = Math.round(bh * 0.42);
      rrect(bx + 2, by, bw - 4, fh, R0, 12, flapC);
      F(bx + R0, by, bw - 2 * R0, 2, flapLit);                   // the lit rim of its top
      rrect(bx + 4, by + fh, bw - 8, 2, 0, 0, seam);             // its shadow on the bag
      // its two straps, down over the flap's edge to their buckles
      for (const u of [0.3, 0.7]) {
        const sx = bx + Math.round(bw * u) - 4, sy = by + Math.round(fh * 0.45), ey = by + fh + 12;
        F(sx, sy, 8, ey - sy, strap); F(sx, sy, 2, ey - sy, strapLit);
        F(sx - 2, ey - 2, 12, 8, metal); F(sx - 2, ey - 2, 12, 1, metalLit); F(sx + 1, ey + 1, 6, 3, strapDark);
      }
      // the right strap's loose end, slumped out along the floor
      F(bx + bw - 6, floorY - 4, 50, 4, strap); F(bx + bw - 6, floorY - 4, 50, 1, strapLit);
      // its left strap loops out to bx + 4 - 18 (round 12, R5: the mark was 4 px short)
      mark('furniture', bx - 14, bx + bw + 44, 'the school bag');
    }

    // THE DESK is no longer drawn here. Rule 5, one depth per object: since
    // stage R3a it is the thing you climb, in the play layer, and a second
    // desk behind it would be the one that looks climbable and is not.

    // THE BED, over the paired toys and on into the arena, from the squad's
    // left wall (col 252 since layout C): a 1.7 m child's
    // bed at this layer's depth, its side rail 15 cm deep with its bottom
    // 30 cm up, a short frill under it, a 5 cm leg at each end, and the dark
    // under it falling on the wall behind.
    {
      const len = cm(170, FURN_F), a = Q(252), b = a + len;
      const railBot = floorY - cm(30, FURN_F), railTop = railBot - cm(15, FURN_F);
      const frill = cm(5, FURN_F), legW = cm(5, FURN_F);
      for (let y = railBot + frill; y < floorY - 20; y += 2) {   // the dark under the bed
        f.globalAlpha = 0.42 * (1 - (y - railBot - frill) / (floorY - 20 - railBot - frill)); F(a, y, len, 2, '#06050c');
      }
      f.globalAlpha = 1;
      F(a, Math.max(0, railTop), len, railBot - Math.max(0, railTop), '#34283c');
      F(a, railBot - 1, len, 1, '#46384f');
      F(a, railBot, len, frill, '#4a405e');                       // the frill
      for (let x = a + 6; x < b; x += 16) F(x, railBot, 2, frill, '#3e3550');
      F(a, railBot + frill - 2, len, 2, '#5c5172');
      for (const x of [a, b - legW]) {
        // Mid plum, not near-black: the foot leg stood right behind the jack
        // under the bookcase, and at #2f2436 it was 9 luma from its navy crate
        // (before layout C; the bed moved 30 columns and the jack 15, and
        // excitement round 7 re-composes the room behind the new map).
        F(x, railBot, legW, floorY - railBot, '#4d3f5a'); F(x, railBot, 2, floorY - railBot, '#62526f');
        F(x + 2, floorY - 6, legW - 4, 6, '#56495f');             // the foot
      }
      for (let i = 0; i < 9; i++) {                              // dust, under there
        const x = a + 20 + Math.floor(hash(i + 7) * (len - 40)), w = 2 + Math.floor(hash(i + 31) * 4);
        F(x, floorY - 2, w, 2, '#5e5873');
      }
      mark('furniture', a, b, 'the bed');
    }

    // ------------------------------------------------- things on the floor --
    // Out from the wall, at 0.85: nearer than the furniture, so they slide
    // past faster and the room gets a middle distance.
    const thingW = width(THING_F);
    const things = canvas(thingW, H), t = things.getContext('2d');
    const T = (x, y, w, h, c) => { t.fillStyle = c; t.fillRect(x, y, w, h); };
    const S = col => at(col, THING_F, W, TILE);

    // A WASTE-PAPER BIN, just in from the door, before the first soldier's
    // beat: by him, its mid blue-grey was light enough that his bright barrel
    // no longer stood 3 : 1 off what was behind him. Tin, 25 cm tall, 20 wide,
    // ribbed, with a rolled rim and a crumpled paper ball looking over it.
    {
      const bw = cm(20, THING_F), bh = cm(25, THING_F), bx = S(13), by = floorY - bh;
      T(bx, by, bw, bh, '#6d7891');
      for (let x = bx + 6; x < bx + bw - 4; x += 10) { T(x, by + 6, 2, bh - 10, '#5c6680'); T(x + 2, by + 6, 1, bh - 10, '#8290aa'); }
      T(bx - 2, by, bw + 4, 5, '#8f9bb4'); T(bx - 2, by, bw + 4, 1, '#aab5cb');     // the rim
      T(bx, floorY - 4, bw, 4, '#4f5872');
      T(bx + Math.round(bw * 0.3), by - 10, 18, 11, '#d8d2c4'); T(bx + Math.round(bw * 0.3) + 4, by - 12, 10, 3, '#e8e3d6');   // paper
      T(bx + Math.round(bw * 0.3) + 6, by - 6, 6, 1, '#b8b1a2');
      mark('things', bx - 2, bx + bw + 2, 'the bin');
    }

    // A PLUG BOARD on the floor past the first duct, by its key: 30 cm long, 4 cm tall,
    // three plugs in it and their cables trailing off to the wall.
    {
      const pw = cm(30, THING_F), ph = cm(4, THING_F), px = S(58) - Math.round(pw / 2), py = floorY - ph;
      T(px, py, pw, ph, '#c9c4d6'); T(px, py, pw, 2, '#e2deeb'); T(px, floorY - 3, pw, 3, '#a39eb3');
      for (let i = 0; i < 3; i++) {
        const x = px + 14 + i * Math.round((pw - 30) / 3);
        T(x, py - 9, 12, 10, '#e9e5f0'); T(x, py - 9, 12, 1, '#ffffff');       // a plug
        T(x + 5, py - 15, 3, 7, '#2a2636');                                     // its cable going up
        T(x + 5, py - 17, 40 + i * 30, 3, '#2a2636');                           // ...and back to the wall
      }
      T(px + pw, py + 4, 10, 3, '#a39eb3'); T(px + pw + 10, py + 4, 120, 3, '#2a2636');   // its own lead
      mark('things', px, px + pw + 130, 'the plug board');
    }

    // PICTURE BOOKS in a stack on the floor, by the soldier across the gap:
    // five big picture books lying flat, spines out, each 25 cm wide and 1-2
    // cm thick, a cream edge of pages between the covers. Leaning up against
    // the wall with their covers out they read as flat panels of colour, not
    // books (seen in the stills, 2026-12-11). No writing on the spines.
    {
      const bw = cm(25, THING_F), bx = S(80);
      const spines = ['#7a4a46', '#3e6a6a', '#8a7a3a', '#5a4a7a', '#4a6a44'];
      let y = floorY;
      spines.forEach((c, i) => {
        const th = cm(1.2 + 0.4 * (i % 3), THING_F), off = Math.round((hash(i + 3) - 0.5) * 16);
        y -= th;
        T(bx + off, y, bw, th, c);
        T(bx + off, y, bw, 1, '#ffffff22');                       // the lit top edge
        T(bx + off + 6, y + Math.floor(th / 2), bw - 12, 1, '#e8dfc8');   // pages showing
        T(bx + off + bw - 3, y, 3, th, '#00000044');
      });
      mark('things', bx - 8, bx + bw + 8, 'the picture books');
    }

    // A SHOEBOX at the landing, where you come down off the desk (col 236
    // since layout C, test-desk.js measures it): 32 cm long,
    // 12 tall, its lid a shade lighter and an inch proud, no writing on it.
    {
      const bw = cm(32, THING_F), bh = cm(12, THING_F), bx = S(236) - Math.round(bw / 2), by = floorY - bh;
      T(bx, by + 6, bw, bh - 6, '#4f6380'); T(bx + bw - 4, by + 6, 4, bh - 6, '#3e4f68');
      T(bx - 3, by, bw + 6, 9, '#6a7f9e'); T(bx - 3, by, bw + 6, 1, '#8698b4'); T(bx - 3, by + 8, bw + 6, 1, '#3e4f68');
      T(bx, floorY - 3, bw, 3, '#36445a');
      mark('things', bx - 3, bx + bw + 3, 'the shoebox');
    }

    // A SLIPPER by the head of the bed, just short of the two soldiers'
    // wall (252-253): kicked off, lying flat, 25 cm long. At col 266 (round
    // 5's shift) it lay behind flag 4, the key's block and the lip mouse's
    // wall. Moved here in excitement round 7, standing up (7 cm, a white lit
    // top) it lined up with the top of the squad's wall and read as the first
    // stair onto it (REVIEW-EX-R7 M1), so it lay down. Since round 10b it is a
    // FLIP-FLOP (taste call 12, Fahad: "make it look like a flip-flop
    // slipper"): a flat sole seen side-on, thicker at the heel, and the
    // thong strap rising from its toe post to a point and sloping back down -
    // about 3.5 cm high in all, a third of a jump. No flat lit top, nothing
    // near white, and the strap two pixels thin: nothing to step on.
    {
      const sl = cm(25, THING_F), sh = cm(3.5, THING_F), sx = S(243);
      // Round 10c (Fahad: "improve the school bag and flip flop"; REVIEW-EX-R10B
      // m1: at play size it read as a dark plank with a thin red wire): the
      // sole two-tone, its upper layer a lighter teal so its edge reads, and
      // the strap a stronger pink, arched - it holds near its peak over the
      // foot and only then falls to the sole, where the old one fell at once.
      // Still nothing light in its top 6 px (the strap #c24470 is luma 0.434
      // by test-room's Rec. 601 lumaOf; review 10c R1 caught a first pink,
      // #d4507a, at 0.487 - over the 0.45 limit),
      // still 2 px thin, still 22 px high at most.
      const tread = '#26323c', soleC = '#3b5868', edge = '#6d97a8', bed = '#4f7184', strapC = '#c24470', strapFar = '#8e3f5a', shadow = '#2a2438';
      // the sole: a dark tread under the rubber, its lighter upper layer and
      // the footbed, 6 px at the toe, 9 at the heel, the ends rounded off
      for (let x = 0; x < sl; x += 2) {
        const u = x / sl, th = 6 + Math.round(3 * u);
        T(sx + x, floorY - 2 - th, 2, th, soleC);
        T(sx + x, floorY - 2 - th, 2, 2, bed);                   // the footbed, mid-tone: no lit top
        T(sx + x, floorY - th, 2, 2, edge);                      // the upper layer's edge, below the footbed
        T(sx + x, floorY - 4, 2, 2, tread);
      }
      T(sx, floorY - 8, 2, 4, tread); T(sx + sl - 2, floorY - 11, 2, 7, tread);
      // the thong, seen side-on: its post a fifth of the way from the toe,
      // standing up from the footbed, and the two straps of the V rising from
      // its top over the instep to their peak (sh above the floor) and down
      // to the sole's sides past half way - a hump with both feet on the
      // sole, the shape that says thong. The near strap, and the far one
      // darker, lower and shorter. Whole two-pixel steps, two pixels thin.
      const postX = sx + Math.round(sl * 0.2), footY = floorY - 10;
      const yAt = (t, top, peak) => {                   // height above the floor along the strap, t 0..1
        const P = 0.38, foot = 10;
        return t <= P ? top + (peak - top) * Math.sin(t / P * Math.PI / 2) : foot + (peak - foot) * Math.cos((t - P) / (1 - P) * Math.PI / 2);
      };
      for (const [end, c, drop] of [[0.5, strapFar, 5], [0.6, strapC, 0]]) {
        const footX = sx + Math.round(sl * end), steps = Math.round((footX - postX) / 2), top = sh - 7 - drop, peak = sh - drop;
        let yp = null;
        for (let i = 0; i <= steps; i++) {
          const y = Math.min(footY, floorY - Math.round(yAt(i / steps, top, peak)));
          T(postX + 2 * i, y, 2, 2, c);
          if (yp !== null && Math.abs(y - yp) > 2) T(postX + 2 * i, Math.min(y, yp) + 2, 2, Math.abs(y - yp) - 2, c);   // a steep step stays one line
          yp = y;
        }
        if (drop === 0) T(postX, floorY - Math.round(top), 2, Math.round(top) - 10 + 2, strapFar);              // the post, under the near strap's start
      }
      T(sx, floorY - 2, sl + 4, 2, shadow);                                     // its shadow on the boards
      mark('things', sx, sx + sl, 'the slipper');
    }

    const layers = [
      { name: 'wall', canvas: wall, f: WALL_F },
      { name: 'furniture', canvas: furn, f: FURN_F },
      { name: 'things', canvas: things, f: THING_F },
    ];
    return { layers, marks, skirtTop, wall, WALL_F };
  }

  return { build, at, cm };
})();
