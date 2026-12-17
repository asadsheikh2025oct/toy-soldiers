// Dev tool: builds the level-1 text map from a short description, so nobody has to
// hand-type 104 columns of characters and miscount them.
//
//   node build-level.js           print the map (ready to paste into game.js)
//   node build-level.js --check   verify game.js's map matches this description
//   node build-level.js --curve   also print which ideas each section holds
//
// Legend
//   .  empty          #  solid (blocks, walls)          =  shelf (stand on, jump through)
//   B  books: solid, drawn as the spines of a low bookcase
//   ^  tack (hurts)   C  checkpoint                     G  toy box (the exit)
//   P  player start   R  wound-down toy (wind it up -> spread gun)   k  spare key
//   t  rusty soldier (marches)   r  wind-up mouse (charges)   s  jack-in-the-box
//   H  climbable (a chair leg)   L  the lamp's cable: climbable, and it swings
//   u  the chair's cushion (stand on; you sink, and only quick double taps move you)
//   w  a spill (hurts like a tack)
//   z  a ruler springboard (lands you, throws you high)   o  a loose pencil (rocks you to and fro)
//   K  a book lying flat in a pile: solid, drawn as a book
//   D  the desk (solid)   c  the chair's frame (solid)   n  the chair's seat and rung (stand on, like a shelf)
//   g  the glass of water (solid)
// The furniture has its own letters only so the game can draw each piece as
// what it is (stage R3b): they behave exactly as # and = do.
//
// ROWS ABOVE THE FLOOR (room plan, stage R3a). Rows 0-17 are the screen they
// always were, the floor at row 15. The desk rises above them, in rows -1 to
// -UP, so no row number anywhere - in game.js, the tests or the bots - changed
// meaning when the world grew upward. game.js gets them as LEVEL.upper, row -1
// first.

const fs = require('fs');
const path = require('path');

// ---- the jump arc, read from the game itself so the two can never disagree ----
const gameSrc = fs.readFileSync(path.join(__dirname, 'game.js'), 'utf8');
const num = name => {
  const m = gameSrc.match(new RegExp('\\b' + name + '\\s*=\\s*(\\d+)'));
  if (!m) throw new Error('could not read ' + name + ' out of game.js');
  return +m[1];
};
const TILE = num('TILE'), GRAV = num('GRAV'), JUMP = num('JUMP'), RUN = num('RUN');
const FIRE_RANGE = num('FIRE_RANGE');
const AIM_RANGE = num('AIM_RANGE');

const MAX_RISE = (JUMP * JUMP) / (2 * GRAV);              // ~62px
// The ruler springboard throws him at SPRING_V (game.js), higher and further
// than a jump: the pins it is there to clear must fit inside its reach.
const SPRING_K = +(gameSrc.match(/SPRING_K\s*=\s*([\d.]+)/) || [0, 0])[1];
const SPRING_V = JUMP * SPRING_K;
const SPRING_RISE = Math.floor((SPRING_V * SPRING_V) / (2 * GRAV) / TILE) - 1;
const MAX_CLIMB = Math.floor((MAX_RISE - 16) / TILE);     // 2 tiles, with margin
// Ground covered by a running jump: up, then down, times run speed.
const AIR_TIME = (JUMP / GRAV) * 2;
const REACH_PX = RUN * AIR_TIME;                          // ~109px

// One number cannot do both of these jobs, and using it for both is how a gap
// you can only just clear gets stamped "validated".
//   REACH_FAR  - the OPTIMISTIC reading, rounded up. Used when we need to assume
//                the player might be flung further than expected.
//   GAP_MAX    - the PESSIMISTIC reading, rounded down and then shortened again.
//                Used when the player MUST make it. Measured against the engine:
//                a 3-tile gap is cleared from 60% of take-off points, 4 from 44%,
//                5 from 28% - so three is the limit for a level people enjoy.
const REACH_FAR = Math.ceil(REACH_PX / TILE);             // 6 tiles
const GAP_MAX = Math.max(1, Math.floor(REACH_PX / TILE) - 2);   // 3 tiles

// Taking off from raised ground carries you further, so raised things need more
// room before a gap than flat ground does.
const RAISED_CLEARANCE = REACH_FAR + 3;                   // 9 tiles
const TACK_CLEARANCE = 6;
// Headroom a jump needs: the body, plus the height of the jump itself.
const HEADROOM = MAX_CLIMB + 2;

const COLS = 320, ROWS = 18, GROUND = 15;       // rows GROUND..17 are solid floor
const UP = 28;                                   // rows -1..-UP, above the screen's top

// THE CURVE (challenge stage C). The level is read left to right as
// sections, and each one may bring in at most ONE idea the player has not
// met yet - a soldier, a gap, a tack, the mouse, shelves, the jack. After
// every idea has been met alone, the sections pair them. The check below
// derives which ideas each section holds from the map itself, so this list
// names the sections and cannot vouch for them.
const SECTIONS = [                               // [fromCol, name]
  [0,   'the floor'],
  [20,  'a lone soldier'],
  [38,  'a gap'],
  [53,  'a tack'],
  [65,  'a soldier across a gap'],
  [86,  'the mouse'],
  [102, 'the shelves, and the toy that needs winding'],
  // The loose pencils are on the floor, a section of their own (Fahad,
  // 2026-12-11, after watching it). Since layout C (excitement round 5) they,
  // the first jack and the shelf pair come before the chair, not after the
  // desk, and the desk with everything on it is 56 columns further on.
  [116, 'the floor: loose pencils that rock you to and fro'],
  [138, 'the jack'],
  [150, 'a jack over the mouse\'s runway'],
  // The desk is three sections, one new idea each (Fahad, 2026-12-11: "the
  // desk needs more depth"): the climb, a ruler springboard over thumb pins,
  // and a pile of books to climb.
  [176, 'the desk: climbing up, and nothing hostile up there'],
  [183, 'the chair: a soft cushion to wade, a swinging cable up'],
  [192, 'the desk: a ruler wedged in books, springing you over thumb pins'],
  [208, 'the desk: a pile of books to climb, the glass, and the drop'],
  [254, 'two soldiers'],
  [276, 'a gap the jack fires across'],
  [289, 'the toy box, guarded by a jack under a bookcase'],
];

const PITS    = [[47, 48], [70, 72], [280, 282]];
// Shelves step upward: each must sit within MAX_CLIMB tiles of a surface below
// it, FOR EVERY COLUMN - an upper shelf may not reach out past the one holding
// it up, or its far end is stranded. (A shelf a climbable reaches is exempt:
// the chair's seat is reached by its leg, not by a jump.)
const SHELVES = [                                // [row, fromCol, toCol]
  [13, 104, 110], [11, 106, 110],
  [13, 155, 161],
];
const BLOCKS  = [                                // [row, fromCol, toCol] solid stacks
  [14, 22, 23],                                  // the first soldier's beat starts here
  [14, 36, 37],                                  // ...and ends here
  [14, 84, 85],                                  // the far soldier's back wall, the mouse's front one
  [14, 100, 101],                                // the mouse's back wall
  [14, 151, 152],                                // the runway mouse's back wall, so it stays under the jack
  // The runway mouse's right wall (layout C): it stops the mouse 14 tiles
  // short of the chair's leg at col 180, outside AIM_RANGE (the climb check
  // below). Before layout C the squad's wall did this job.
  [14, 167, 168],
  [14, 252, 253], [13, 253, 253],                // the squad's walls
  [14, 266, 267],                                // the squad's right wall...
  [14, 270, 271],                                // ...and the lip mouse's left: flag 4 sits between
  [14, 288, 288],                                // the guards' arena starts here
];
// THE BOOKCASE: a slab of books on legs, its underside two tiles above the
// floor. He can walk under it and cannot jump in it, so the jack inside
// cannot be hopped: it has to be waited out and shot. Drawn as book spines
// (review 2 found it read as a ledge of floor you should jump onto).
const BOOKS   = [[11, 294, 301], [12, 294, 301]];        // [row, fromCol, toCol]
// BOOK PILES, a book a row (Fahad, 2026-12-11: "they look like stairs, perhaps
// piling them a little haphazardly"): each [row, fromCol, toCol] is one book
// lying flat, solid like a block, drawn as a book. The steps are uneven - two
// columns here, one there - and a book may stick out past the one under it,
// the gap below too low for him to get into. The game draws each a few pixels
// off its tiles, so no edge lines up with the one above.
const PILES = [
  // on the floor, the way up to the chair: a fat atlas, two books on it, and
  // two more on the end of those
  [14, 177, 180], [13, 177, 180], [12, 179, 180], [11, 179, 180],
  // on the desk, the pile to climb, with a key on top. Not a staircase
  // (REVIEW-DESK-1, finding 5: four one-tile risers, every book starting
  // further right than the one under it, still climbed a hop a step): the
  // first riser is two rows, 40 px against a jump's 62, because the second
  // book sticks out past the atlas under it on the NEAR side, over a slot
  // 20 px tall that his 40 px cannot get into. The top the same way
  // (REVIEW-DESK-2, finding 3: two one-row risers above that were still
  // stairs): the top book sticks out left past the one under it, over its
  // own 20 px slot, so the pile climbs 40 then 40, each to a lip.
  // Past the key it is level with the glass (REVIEW-DESK-3, finding 2: a
  // ledge going down to col 215 and 40 px back up the glass was a pointless
  // held jump on the only way on).
  [-14, 209, 214], [-15, 208, 215], [-16, 211, 215], [-17, 210, 215],
];
const WALLS   = [                                // [fromRow, toRow, fromCol, toCol]
  // A back wall past the exit. Without it the world clamp strands a player
  // who hops over the toy box in a corner they cannot walk back out of.
  [8, 14, 318, 319],
];
// THE DESK (stage R3a; drawn in R3b, painted grey-green): [fromRow, toRow, fromCol, toCol].
const DESK = [
  // The desk top, 75 cm up. The ruler is set into it, flush, from the cable's
  // top to the pins: a ruler you had to hop up onto was jumped straight past
  // (seen 2026-12-11), and so was a short one with desk before it
  // (independent review, 2026-12-11). It ends at 224 since the spill went.
  [-13, -13, 192, 192], [-13, -13, 200, 224],
  // The drawer pedestal, floor to desk top: the floor does not go on under the
  // desk, so the way up is the way on (review 1 of the room plan, finding 6),
  // and the stuck reminder fires at the foot of the climb.
  [-12, 14, 193, 196],
  // The leg at its far end (stage R3b). Drawn, it has to be solid (rule 7):
  // the floor under the desk between it and the pedestal is closed off.
  [-12, 14, 224, 224],
  // The pedestal's side, where the chair is pushed in under the desk, from
  // the rung up to the seat (REVIEW-DESK-2, finding 2; Fahad, 2026-12-14).
  // This was the chair's front leg, drawn just like the back leg he climbs,
  // and solid but not climbable - which broke rule 7 at the rung's far end,
  // the one place he was told "press jump on the leg". A flat desk panel
  // does not invite a climb. Below the rung the front leg stays chair.
  [-1, 4, 192, 192],
];
// THE CHAIR (Fahad, 2026-12-11: "more depth to the chair"; drawn in R3b).
// Its frame, solid: under the rung it is a boxed base, floor to rung - the
// pocket under the seat that every bot once fell into, closed. Above the rung
// the chair is pushed in under the desk: what he meets there is the desk's
// pedestal (DESK), not a leg.
const CHAIR = [                                  // [fromRow, toRow, fromCol, toCol]
  [6, 14, 181, 192],
];
// ...its seat, 46 cm up - wood at each end, the cushion between (CUSHIONS) -
// and the rung a third of the way up: the back leg is two climbs with the
// rung to stand on between them. Stood on like shelves.
const CHAIR_RAILS = [[-2, 181, 182], [-2, 190, 192], [5, 180, 192]];   // [row, fromCol, toCol]
// The glass of water, upright: 4 tiles, 12 cm, a wall you pass by the book
// pile beside it - a real glass is taller than any jump (decision 7).
const GLASS = [[-17, -14, 216, 217]];            // [fromRow, toRow, fromCol, toCol]
// CLIMBABLES (decision 6): a fresh press of jump grabs one, holding climbs.
// The chair leg from the books up to the seat (260 px), and the lamp's cable
// from the seat up over the desk's front edge (220 px): no climb over 2 s.
const CLIMBS  = [                                // [col, fromRow, toRow]
  [180, 6, 10],                                  // the back leg, books to rung (100 px)
  [180, -2, 4],                                  // ...and rung to seat (140 px)
];
// The lamp's cable, from the seat's front up over the desk's edge (220 px):
// climbed like the leg, and it swings while you are on it.
const CABLES  = [[191, -13, -3]];                // [col, fromRow, toRow]
// The cushion on the seat: you sink in it (Fahad, 2026-12-11).
const CUSHIONS = [[-2, 183, 189]];               // [row, fromCol, toCol]
// The first tack comes AFTER the first soldier (stage C item 4): it used to
// cost a quarter of your wind in the first half second.
// The first moved from col 58 to 60 (REVIEW-L1-R6, S4): back at flag 1
// you stood 40 px - a fifth of a second at a run - in front of it, and a
// respawn is when you hold right and look ahead, not down.
const TACKS   = [60, 114, 260];                  // on the floor
// Thumb pins on the desk top, five tiles of them: too many to jump, so the
// ruler springs you over (Fahad, 2026-12-11).
const DESK_PINS = [200, 201, 202, 203, 204].map(c => [c, -14]);
// THE RULER, its free end sticking out from under a book at the back of the
// desk, lying flush with the desk top: walk onto it going right and it throws
// you high, to just past the pins (game.js, rulerLanding). It runs from the
// cable's top right up to the pins - seven tiles, longer than a running jump -
// so there is no desk to jump from that clears it and lands on them.
const SPRINGS = [193, 194, 195, 196, 197, 198, 199].map(c => [c, -13]);   // [col, row]
// FLAGS OUT OF REACH OF THE PAIR THEY GUARD (review 2, finding 3): a flag
// inside the gun's reach of the next pair meant every respawn began with a
// free shot at it, and the pair never had to be approached. Each now sits
// more than AIM_RANGE short of the nearest point its pair's toys can reach.
const THINGS  = [                                // [col, row, char]
  [3, 14, 'P'],
  [30, 14, 't'],
  // The key before the first pin, not just past it: with the pin moved to
  // col 60 (REVIEW-L1-R6, S4), a full jump over it missed the key at 62 on 2
  // of 6 tries (REVIEW-L1-R7). Here, on the duct soldier's lip, a run on
  // from the far side of the duct takes it.
  // EXCITEMENT ROUND 2 (REVIEW-L1-EXCITEMENT §8.4 #2, Fahad's yes): four
  // toys planned in the empty stretches and three kept (the landing's
  // went: below), nothing he placed moved, the chair climb kept free of toys. The first: a soldier on the first duct's far
  // lip, so the first jump is also a fight. A soldier, not the review's
  // mouse: the mouse is met first, alone, at col 94 (the curve below).
  // He starts at col 50, in front of the plain wall: from col 53 on the
  // wall behind him is bright, and test-challenge reads the rusty
  // soldier's wind-up against what stands behind every soldier's start.
  // His patrol is the same lip either way.
  [50, 14, 't'],
  // THE FIRST FLAG, before the first duct (excitement round 10b; Fahad:
  // "move the flag"). At col 55 it stood inside the duct soldier's patrol
  // (cols 49-69): a respawn there with him still up took a point-blank shot
  // and then his walk into you, 100 to 50 wind in 5 s standing (measured in
  // round 6, and again in round 10b). At 44 he is across the gap in front
  // of you: respawned with the toys behind it up, 0 hits in 5 s, wind 100
  // (test-game pins it). With every toy up he can still shoot across the
  // gap, 1 shot at about 3.5 s from his start, none from his lip's far end.
  // The map's rules allow only cols 42-46 and 49-59 for this flag: the
  // shelves' pair reach needs it at 42 or later, section 65's flag-in-range
  // at 59 or earlier, and at 40 or before section 38 takes it as its own
  // and fails flag-in-range. Every column on his lip measured no better
  // than 55.
  [44, 14, 'C'], [58, 14, 'k'],
  [78, 14, 't'],
  [94, 14, 'r'],
  [105, 12, 'k'], [109, 10, 'R'],
  // Round 2's second: a soldier on the upper shelf, firing down at the
  // climb up to the run-down toy. His patrol (cols 106-110) ended 14 tiles
  // short of the chair's leg, outside AIM_RANGE (the check below); since
  // layout C the leg is at col 180, 70 tiles on. He
  // starts at its far end, col 110 (round 3, REVIEW-EX-R2 S4): at cols
  // 106-109 the wall behind him is two-toned (luminance 0.057-0.250), and
  // read spot by spot no frame of his wind-up reached 3 : 1 against both.
  [110, 10, 't'],
  // LAYOUT C's fifth flag (excitement round 5; LAYOUT-REWORK-PLAN.md §2):
  // past the shelves, before the pencils. Columns 120-121 make sensible
  // respawns; most others from 105 to 139 put you under the shelf, between
  // rocking pencils or in the first jack's reach. At 121, not 118 (excitement
  // round 6, REVIEW-EX-R5 M3): toys keep their state across a collapse, and
  // at 118 or 119 a respawn with the shelf soldier (col 110) still up took a
  // shot in 5 s standing (wind 100 to 75); at 120 and 121, none.
  [121, 14, 'C'],
  // THE PENCILS (Fahad, 2026-12-11): colour pencils lying loose on the floor,
  // apart from the desk. Try to jump them and you come down on one, and it
  // rocks you to and fro until you jump off it. Three columns apart, so each
  // has room to rock without touching the next; four of them, so the group is
  // longer than any jump. Since layout C they lie before the chair, not past
  // the desk's landing.
  [124, 14, 'o'], [127, 14, 'o'], [130, 14, 'o'], [133, 14, 'o'],
  [147, 14, 's'],
  [158, 12, 's'], [163, 14, 'r'],
  // On the desk top: a flag, so a collapse up there does not mean the
  // whole climb again (decision 13), and a spare key lying about.
  [192, -14, 'C'], [213, -18, 'k'],
  // Round 2's third: a mouse on the desk past the glass, cols 218-224,
  // met coming down off the book pile. Not on the strip past the pins: the
  // ruler's throw comes down there, and that stays plain surface.
  [220, -14, 'r'],
  // THE LANDING. A running drop off the desk's far end comes down at col
  // 235-236 (measured in excitement round 5; test-desk.js prints it): the
  // flag is just past, where he runs on through it. It may sit anywhere in
  // 236-240: the squad's first patrol tile is 254, and a flag stands at least
  // 14 tiles short of it. So since layout C the landing holds no toy.
  // Round 2 tried a fourth toy at the landing (on the map before layout C),
  // a soldier penned by a book short of the pencils. No bot killed it: a
  // running drop lands past the pen. Moved past the pencils it was killed,
  // but cost a band each time; so it went (round 2's log).
  [238, 14, 'C'],
  [257, 14, 't'], [263, 14, 't'],
  // The key ON the block, where the jump over it goes, and BEFORE flag 4,
  // so the flag records your wind with the key in it. On the floor behind a
  // block no bot ever took it (review 2, finding 1), and the flag recorded
  // whatever you arrived with; just past the flag, it was gone for every
  // respawn after the first, and a person-like bot looped there four times.
  [266, 13, 'k'], [268, 14, 'C'],
  [277, 14, 'r'],                                // a mouse on the near lip: waiting for the jack costs
  // The jack across the last gap, 4 columns past its far lip (the rule "a
  // gap the jack fires across" below). Not 287: its box is wider than a
  // tile, and the arena wall is at 288.
  [286, 14, 's'],
  [298, 14, 's'], [305, 14, 't'], [310, 14, 'r'], [315, 14, 'G'],
];

// HARD BEATS (stage C item 2). The rules below are right for the floor of
// the curve and stay as its safety net. A beat may break one of them only
// where it is listed here, by rule and column, with the reason. Any break
// not listed still fails, and so does a listing that no longer breaks
// anything - a stale exemption is a hole waiting for the next edit.
const HARD_BEATS = [                             // [rule, col, why]
  ['pair-without-checkpoint', 38, 'excitement round 2: the duct soldier makes the first gap a fight; the spawn, 35 tiles back, is its checkpoint'],
  ['flag-in-range', 276, 'the lip mouse is meant to reach you while you wait for the jack; the block at cols 270-271 keeps it, and your line of fire, off flag 4'],
];

// Indexed by row + UP: map[0] is row -UP, map[UP + 15] the floor.
const map = Array.from({ length: ROWS + UP }, () => Array(COLS).fill('.'));
const problems = [];
const used = new Set();
// A rule break, named so a hard beat can be listed against it.
function problem(rule, col, msg) {
  const i = HARD_BEATS.findIndex(([r, c]) => r === rule && c === col);
  if (i >= 0) { used.add(i); return; }
  problems.push(msg + ` [${rule} @ ${col}]`);
}

// The map is written in several passes, and a later one silently erasing an
// earlier one is how a block stack ends up with a hole in it, or a tack
// vanishes under a key. Every pass after the floor goes through here, so every
// combination is covered - including ones nobody has thought of yet.
function put(c, r, ch, what) {
  if (r < -UP || r >= ROWS || c < 0 || c >= COLS) { problems.push(`${what} is outside the map at col ${c} row ${r}`); return; }
  const was = map[r + UP][c];
  if (was !== '.' && was !== ch) problems.push(`${what} at col ${c} row ${r} would erase the "${was}" already there`);
  map[r + UP][c] = ch;
}

for (let r = GROUND; r < ROWS; r++) for (let c = 0; c < COLS; c++) map[r + UP][c] = '#';
for (const [a, b] of PITS) for (let r = GROUND; r < ROWS; r++) for (let c = a; c <= b; c++) map[r + UP][c] = '.';
for (const [r, a, b] of SHELVES) for (let c = a; c <= b; c++) put(c, r, '=', 'a shelf');
for (const [r, a, b] of BLOCKS)  for (let c = a; c <= b; c++) put(c, r, '#', 'a block stack');
for (const [r0, r1, a, b] of WALLS) for (let r = r0; r <= r1; r++) for (let c = a; c <= b; c++) put(c, r, '#', 'a wall');
for (const [r, a, b] of BOOKS)   for (let c = a; c <= b; c++) put(c, r, 'B', 'the bookcase');
for (const [r, a, b] of PILES)   for (let c = a; c <= b; c++) put(c, r, 'K', 'a book in a pile');
for (const [r0, r1, a, b] of DESK)  for (let r = r0; r <= r1; r++) for (let c = a; c <= b; c++) put(c, r, 'D', 'the desk');
for (const [r0, r1, a, b] of CHAIR) for (let r = r0; r <= r1; r++) for (let c = a; c <= b; c++) put(c, r, 'c', 'the chair');
for (const [r, a, b] of CHAIR_RAILS) for (let c = a; c <= b; c++) put(c, r, 'n', 'the chair\'s seat or rung');
for (const [r0, r1, a, b] of GLASS) for (let r = r0; r <= r1; r++) for (let c = a; c <= b; c++) put(c, r, 'g', 'the glass');
for (const c of TACKS) put(c, GROUND - 1, '^', 'a tack');
for (const [c, r] of DESK_PINS) put(c, r, '^', 'a pin on the desk');
for (const [c, r] of SPRINGS) put(c, r, 'z', 'the ruler springboard');
for (const [c, r0, r1] of CLIMBS) for (let r = r0; r <= r1; r++) put(c, r, 'H', 'a climbable');
for (const [c, r0, r1] of CABLES) for (let r = r0; r <= r1; r++) put(c, r, 'L', 'the cable');
for (const [r, a, b] of CUSHIONS) for (let c = a; c <= b; c++) put(c, r, 'u', 'the cushion');
for (const [c, r, ch] of THINGS) put(c, r, ch, `"${ch}"`);

const rows = map.map(r => r.join(''));
const at = (c, r) => (r < -UP || r >= ROWS || c < 0 || c >= COLS) ? '.' : rows[r + UP][c];
const solid = ch => '#BzKDcg'.includes(ch) && ch !== '';
const stands = ch => solid(ch) || ch === '=' || ch === 'u' || ch === 'n';
const climbable = ch => ch === 'H' || ch === 'L';

// ====================== rules, checked before anything ships =================
const count = ch => rows.join('').split(ch).length - 1;

if (rows.some(r => r.length !== COLS)) problems.push('a row is not ' + COLS + ' wide');
for (const ch of ['P', 'G']) if (count(ch) !== 1) problems.push(`expected exactly one "${ch}", found ${count(ch)}`);
if (count('C') < 1) problems.push('a level needs at least one checkpoint');

// nothing floating
for (const [c, r, ch] of THINGS) {
  if (!stands(at(c, r + 1))) problems.push(`"${ch}" at col ${c} row ${r} is floating (below it is "${at(c, r + 1)}")`);
}

// the jump arc: no shelf higher above the ground beneath it than a jump clears
const surfaceAt = (c, fromRow) => { for (let r = fromRow; r < ROWS; r++) if (stands(at(c, r))) return r; return ROWS; };
const climbReaches = (r, a, b) => { for (let c = a - 1; c <= b + 1; c++) for (let rr = r - 1; rr <= r + 1; rr++) if (climbable(at(c, rr))) return true; return false; };
for (const [r, a, b] of SHELVES) {
  if (climbReaches(r, a, b)) continue;
  // check each column, not the shelf as a whole: one tall support under one end
  // must not vouch for the far end.
  for (let c = a; c <= b; c++) {
    const climb = surfaceAt(c, r + 1) - r;
    if (climb > MAX_CLIMB && climb < ROWS) {
      problems.push(`shelf row ${r} is ${climb} tiles above the floor at col ${c} - the soldier climbs ${MAX_CLIMB}`);
      break;
    }
  }
}

// hazards must not sit where a jump lands
  for (const c of TACKS) for (const [a, b] of PITS) {
  if (c >= a - TACK_CLEARANCE && c <= b + TACK_CLEARANCE) {
    problem('tack-by-gap', c, `tack at col ${c} is too close to the gap at ${a}-${b} - jumping it lands you in the hole`);
  }
}

// raised ground must not fling you into a gap. A shelf that bridges the gap is
// fine - it is only the ones that STOP before one that are traps.
// (A shelf that reaches across a gap is fine and needs no exemption here: the
// `pa > b` test already skips anything whose right edge is past the gap's lip.)
for (const [, a, b] of [...BLOCKS, ...SHELVES]) {
  for (const [pa, pb] of PITS) {
    if (pa > b && pa - b < RAISED_CLEARANCE) {
      problem('raised-before-gap', b, `raised ground ending at col ${b} is only ${pa - b} tiles before the gap at ${pa}-${pb} ` +
                    `- stepping or jumping off it drops you in (need ${RAISED_CLEARANCE})`);
    }
  }
}

// every gap must be comfortably jumpable, not just technically jumpable
for (const [a, b] of PITS) {
  const width = b - a + 1;
  if (width > GAP_MAX) {
    problem('gap-width', a, `the gap at ${a}-${b} is ${width} tiles wide; ${GAP_MAX} is the limit ` +
                  `(a running jump covers ${REACH_PX.toFixed(0)}px, but only from the right take-off point)`);
  }
}

// and every gap needs room overhead to jump through
for (const [a, b] of PITS) {
  for (let c = Math.max(0, a - 2); c <= Math.min(COLS - 1, b + 2); c++) {
    for (let r = GROUND - HEADROOM; r < GROUND; r++) {
      if (solid(at(c, r))) {
        problems.push(`a solid tile at col ${c} row ${r} is in the way of jumping the gap at ${a}-${b} ` +
                      `(needs ${HEADROOM} clear rows above the floor)`);
        c = COLS; break;
      }
    }
  }
}

// CHECKPOINTS (stage C item 5): two or three, placed before the hard part
// of the level rather than before every gap. A collapse now costs - you come
// back on the wind you had at the flag - so a flag before every hole was a
// refill station. Every section that pairs two threats has a flag no more
// than PAIR_REACH tiles before it starts, and no stretch runs longer than
// CHECK_SPACING without one.
const checkCols = THINGS.filter(t => t[2] === 'C').map(t => t[0]).sort((x, y) => x - y);
// Up to FOUR since the desk (decision 13): the fourth is on the desk top, so a
// collapse up there does not send you back to climb the whole desk again.
// Up to five since layout C (LAYOUT-REWORK-PLAN.md §2): without the landing
// flag the squad is 62 tiles past the desk's, beyond PAIR_REACH.
if (checkCols.length < 2 || checkCols.length > 5) problems.push(`${checkCols.length} checkpoints; two to five are allowed`);
// 35, not 25: with the flags moved out of aim range of the pairs (review 2),
// "two soldiers" sits 33 tiles past flag 2 - under four seconds of running.
// 50, not 35, since the desk: the landing flag sits where a drop off the desk
// comes down, and "two soldiers" is 46 tiles on - about five seconds' run.
// 60, not 50, since the pencils (2026-12-11): the landing flag sat before
// them, where a drop off the desk comes down, and "two soldiers" was 57 on.
// Since layout C the pencils come before the chair; "two soldiers" (254) is
// 16 past the landing flag (238), and 62 past the desk's (192).
const PAIR_REACH = 60;
// 90, not 70, since the desk: flag 1 must stay out of the gun's reach of the
// soldier across the gap, and the next was on the desk top, past the climb -
// 90 tiles, the climb itself most of them. Since layout C the flag at 121
// splits that stretch: 66 and 71 tiles (77 and 71 since round 10b moved the
// first flag from 55 to 44).
const CHECK_SPACING = 90;
let prev = THINGS.find(t => t[2] === 'P')[0];
for (const c of [...checkCols, THINGS.find(t => t[2] === 'G')[0]]) {
  if (c - prev > CHECK_SPACING) {
    problem('check-spacing', c, `${c - prev} tiles between checkpoints (around col ${prev}-${c}); ${CHECK_SPACING} is the limit`);
  }
  prev = c;
}

// nothing may quietly overwrite anything else
const cells = new Map();
for (const [c, r, ch] of THINGS) {
  const k = c + ',' + r;
  if (cells.has(k)) problems.push(`"${ch}" and "${cells.get(k)}" are both at col ${c} row ${r} - one would erase the other`);
  cells.set(k, ch);
  if (r === GROUND - 1 && TACKS.includes(c)) problems.push(`"${ch}" at col ${c} sits on top of the tack there - the tack would vanish`);
}

// Where can each walking enemy actually get to? The game works this out the
// same way: walk until the floor runs out or a wall is in the way.
const patrolOf = (c, r) => {
  const feet = r + 1;
  let a = c, b = c;
  while (stands(at(a - 1, feet)) && !solid(at(a - 1, feet - 1))) a--;
  while (stands(at(b + 1, feet)) && !solid(at(b + 1, feet - 1))) b++;
  return [a, b];
};

// Nothing may shoot the player before they have moved. It is not enough to
// check where an enemy STARTS - one that patrols toward the spawn arrives in
// range a few seconds later and shoots a player who is still reading the
// buttons. The whole patrol has to stay clear.
const spawnCol = THINGS.find(t => t[2] === 'P')[0];
// Two tiles of margin over whatever the game actually fires at, read from
// game.js so raising FIRE_RANGE cannot quietly switch this protection off.
const FIRE_RANGE_TILES = Math.ceil(FIRE_RANGE / TILE) + 2;
for (const [c, r, ch] of THINGS) {
  // A charging mouse is every bit as dangerous to a standing player as a
  // soldier with a gun, and it closes the distance faster.
  if (ch !== 't' && ch !== 's' && ch !== 'r') continue;
  const [a, b] = ch === 's' ? [c, c] : patrolOf(c, r);
  const closest = Math.min(Math.abs(a - spawnCol), Math.abs(b - spawnCol));
  if (closest < FIRE_RANGE_TILES) {
    problems.push(`"${ch}" at col ${c} patrols to col ${a <= spawnCol ? a : b}, ${closest} tiles from the spawn ` +
                  `at col ${spawnCol} - it can shoot a player who has not moved (need ${FIRE_RANGE_TILES})`);
  }
}

// every enemy needs somewhere to walk, or it is scenery
for (const [c, r, ch] of THINGS) {
  if (ch !== 't' && ch !== 'r') continue;
  const [a, b] = patrolOf(c, r);
  // Three tiles is 44px of travel - under two seconds of walking. That reads as
  // scenery, not as something alive.
  if (b - a + 1 < 4) problems.push(`"${ch}" at col ${c} has only ${b - a + 1} tile(s) to patrol - too little to look alive`);
}

// ---- the curve: at most one new idea per section ----
// Which ideas each section holds, read off the map: a toy by its letter, a
// gap by its floor, a tack, a shelf. "New" is an idea no earlier section
// held. Two new at once is the old level's fault - everything sprinkled
// evenly from start to finish - and fails here.
const IDEAS = { t: 'soldier', r: 'mouse', s: 'jack', '^': 'tack', '=': 'shelf', 'n': 'shelf', 'H': 'climb', 'L': 'climb', 'u': 'cushion', 'z': 'springboard', 'o': 'pencil' };
const sectionIdeas = SECTIONS.map(([from], i) => {
  const to = i + 1 < SECTIONS.length ? SECTIONS[i + 1][0] - 1 : COLS - 1;
  const has = new Set();
  for (let c = from; c <= to; c++) {
    for (let r = -UP; r < GROUND; r++) if (IDEAS[at(c, r)]) has.add(IDEAS[at(c, r)]);
    if (at(c, GROUND) !== '#') has.add('gap');
  }
  return { from, to, has };
});
const metSoFar = new Set();
const curve = [];
SECTIONS.forEach(([from, name], i) => {
  const { has } = sectionIdeas[i];
  const fresh = [...has].filter(x => !metSoFar.has(x));
  if (fresh.length > 1) problems.push(`section "${name}" (col ${from}) brings in ${fresh.length} new ideas at once: ${fresh.join(', ')}`);
  // A pair is two threats in one section, and it must come after both were
  // met alone. (The shelf is terrain, not a threat.)
  const threats = [...has].filter(x => !['shelf', 'climb', 'springboard', 'pencil', 'cushion'].includes(x));
  curve.push(`${String(from).padStart(3)} ${name}: ${[...has].join(' + ') || 'nothing'}` + (fresh.length ? `  (new: ${fresh[0]})` : ''));
  fresh.forEach(x => metSoFar.add(x));
  if (threats.length >= 2) {
    // ...and that flag OUT OF the gun's reach of the pair (review 2, finding
    // 3): the nearest any of the section's toys can come - a walker's
    // patrol end, a jack's spot - must be more than AIM_RANGE away.
    const flag = Math.max(-1, ...checkCols.filter(c => c <= from + 2));
    if (flag >= 0) {
      const to = sectionIdeas[i].to;
      const near = THINGS.filter(([c, , ch]) => c >= from && c <= to && 'trs'.includes(ch))
        .map(([c, r, ch]) => ch === 's' ? c : patrolOf(c, r)[0]);
      const AIM_TILES = Math.ceil(AIM_RANGE / TILE) + 1;
      if (near.length && Math.min(...near) - flag < AIM_TILES) {
        problem('flag-in-range', from, `flag at col ${flag} is ${Math.min(...near) - flag} tiles from the nearest toy of "${name}" - inside the gun's ${AIM_TILES}`);
      }
    }
    // a checkpoint shortly before every pair
    if (!checkCols.some(c => c <= from + 2 && from - c <= PAIR_REACH)) {
      problem('pair-without-checkpoint', from, `section "${name}" pairs ${threats.join(' and ')} with no checkpoint within ${PAIR_REACH} tiles before it`);
    }
  }
});
// A key on the floor right behind a one-tile block is under the jump that
// clears the block, and nobody takes it (review 2, finding 1). Put it on
// the block, or further on.
for (const [c, r, ch] of THINGS) {
  if (ch !== 'k' || r !== GROUND - 1) continue;
  for (let d = 1; d <= 3; d++) if (solid(at(c - d, GROUND - 1)) && !solid(at(c - d, GROUND - 2))) {
    problem('key-under-jump', c, `the key at col ${c} is ${d} tile(s) past a one-tile block - the jump over the block carries you over it`);
    break;
  }
}

// THE DESK'S PINS start right where the ruler ends - no desk between to stop
// on and face them - and the ruler is longer than a running jump from the desk
// before it, so it cannot be jumped and the pins landed on. Its throw comes
// down two tiles past them (rulerLanding in game.js).
const NEAR = Math.min(...SPRINGS.map(([c]) => c)), FAR = Math.max(...SPRINGS.map(([c]) => c));
const PIN0 = Math.min(...DESK_PINS.map(([c]) => c)), PIN_END = Math.max(...DESK_PINS.map(([c]) => c));
const LAND = PIN_END + 2;                         // the column the throw comes down on
{
  if (SPRING_K <= 1) problems.push('game.js has no SPRING_K above 1: the ruler would not spring');
  if (!/function rulerLanding/.test(gameSrc)) problems.push('game.js has no rulerLanding: the throw has nowhere to go');
  if (PIN0 !== FAR + 1) problems.push(`the pins start at col ${PIN0}, not right after the ruler's end at ${FAR}`);
  if (NEAR - 1 + REACH_FAR > FAR) problems.push(`a running jump from col ${NEAR - 1} reaches col ${NEAR - 1 + REACH_FAR}, past the ruler's end at ${FAR} - onto the pins`);
  if (!stands(at(LAND, SPRINGS[0][1]))) problems.push(`the ruler's throw comes down at col ${LAND}, which is not desk`);
}
// THE RULER IS FOR THE PINS (Fahad, 2026-12-11: "only meant to cross the
// sharp thumb pins"): everywhere its throw can come down past them is plain
// surface - no pencil, no book, no glass - so it carries you over the pins and
// sets you down, and the next thing is reached on foot.
{
  const row = SPRINGS[0][1];
  for (let c = FAR + 1; c <= LAND + 1; c++) for (let r = row - SPRING_RISE - 1; r < row; r++) {
    const ch = at(c, r);
    if (ch !== '.' && ch !== '^') { problems.push(`"${ch}" at col ${c} row ${r} is inside the ruler's throw (to col ${LAND + 1}) - it would spring you onto it`); c = COLS; break; }
  }
}
// THE PENCILS (Fahad, 2026-12-11): on the floor, apart from the desk; each
// with room to rock (ROCK_RANGE in game.js, either way) clear of the next and
// of anything solid; the group longer than a running jump, so trying to jump
// them puts you on one; and out of every toy's sight - being rocked is not a
// place to be shot.
{
  const ROCK_RANGE = +(gameSrc.match(/ROCK_RANGE\s*=\s*(\d+)/) || [0, 0])[1];
  const pens = THINGS.filter(t => t[2] === 'o').map(t => t[0]).sort((x, y) => x - y);
  if (!ROCK_RANGE) problems.push('game.js has no ROCK_RANGE: the pencils would not rock');
  for (const [c, r, ch] of THINGS) if (ch === 'o' && r !== GROUND - 1) problems.push(`the pencil at col ${c} is not on the floor (row ${r})`);
  const room = 2 * ROCK_RANGE + 16 + 4;                  // both rocking toward each other, and 4 px between
  for (let i = 1; i < pens.length; i++) if ((pens[i] - pens[i - 1]) * TILE < room) problems.push(`the pencils at cols ${pens[i - 1]} and ${pens[i]} are too close to rock clear of each other (need ${room} px)`);
  for (const c of pens) for (let x = c - 2; x <= c + 2; x++) if (solid(at(x, GROUND - 1))) problems.push(`a solid tile at col ${x} is in the way of the pencil at col ${c} rocking`);
  if (pens.length && (pens[pens.length - 1] - pens[0] + 1) * TILE <= REACH_PX) problems.push(`the pencils span ${pens[pens.length - 1] - pens[0] + 1} tiles - one jump clears them all`);
  const SIGHT_X = Math.ceil(FIRE_RANGE / TILE) + 2;
  for (const [c, r, ch] of THINGS) {
    if (!'trs'.includes(ch)) continue;
    const [a, b] = ch === 's' ? [c, c] : patrolOf(c, r);
    for (const p of pens) if (Math.min(Math.abs(p - a), Math.abs(p - b)) < SIGHT_X || (p >= a && p <= b)) problems.push(`"${ch}" at col ${c} can see the pencil at col ${p}`);
  }
}

// THE CLIMBS ARE NOT PLACES TO BE SHOT (REVIEW-L1-EXCITEMENT §8.5,
// excitement round 2): no toy's patrol - a jack's spot - comes within
// AIM_RANGE of a climbable or the cushion, measured column to column. On a
// leg, a cable or wading the cushion the hero cannot fire back.
{
  const soft = [...CLIMBS.map(([c]) => c), ...CABLES.map(([c]) => c)];
  for (const [, a, b] of CUSHIONS) for (let c = a; c <= b; c++) soft.push(c);
  for (const [c, r, ch] of THINGS) {
    if (!'trs'.includes(ch)) continue;
    const [a, b] = ch === 's' ? [c, c] : patrolOf(c, r);
    for (const x of soft) {
      const d = x < a ? a - x : x > b ? x - b : 0;
      if (d * TILE <= AIM_RANGE) { problems.push(`"${ch}" at col ${c} patrols to within ${d} tiles of the climb or cushion at col ${x} - inside AIM_RANGE (${AIM_RANGE} px)`); break; }
    }
  }
}
// A GAP THE JACK FIRES ACROSS (excitement round 5, layout C): the last
// section is named for it, so the map holds it to it. For the last gap, a
// jack must stand 1 to 6 columns past its far lip - the gap's last hole
// column - so its shots cross the gap at the lip and waiting for it there
// costs (the lip mouse). Keyed to the gap, not to any jack: moving either
// one alone breaks it. At layout C's build the jack stands 4 past (282 to
// 286), as it stood before (267 to 271). The jack must stand on the floor
// (row GROUND - 1): one on a block, a shelf or the bookcase in that band
// fires over the lip, not across it at his height (REVIEW-EX-R5 M1).
{
  const [, far] = PITS.slice().sort((x, y) => x[0] - y[0])[PITS.length - 1];
  const jacks = THINGS.filter(t => t[2] === 's' && t[1] === GROUND - 1 && t[0] - far >= 1 && t[0] - far <= 6);
  if (!jacks.length) problems.push(`no jack stands on the floor 1-6 columns past the last gap's far lip (col ${far}): "a gap the jack fires across" has none`);
}
// The first tack after the first toy (stage C item 4): it used to take a
// quarter of your wind in the first half second, before anything else.
{
  const firstToy = Math.min(...THINGS.filter(t => 'trs'.includes(t[2])).map(t => t[0]));
  const firstTack = Math.min(...TACKS);
  if (firstTack < firstToy) problem('tack-before-toy', firstTack, `the first tack, at col ${firstTack}, comes before the first toy at col ${firstToy}`);
}
for (const idea of new Set(Object.values(IDEAS).concat('gap'))) {
  if (!metSoFar.has(idea)) problems.push(`the level never uses the ${idea}`);
}

// ---- can the player actually get from P to G? ----
// Flood fill over standing surfaces: you may walk along a surface, drop off it,
// and jump up to MAX_CLIMB tiles while crossing up to JUMP_REACH tiles sideways.
// Is the route between two footholds actually open, or is there brick in the
// way? Without this the fill happily hops THROUGH walls, and a level sealed in
// half passes as finishable. The player travels at the higher of the two
// heights, so that is the altitude to sweep, and they need their own body's
// worth of headroom all the way along it.
function pathOpen(c1, r1, c2, r2) {
  const top = Math.min(r1, r2);
  const a = Math.min(c1, c2), b = Math.max(c1, c2);
  for (let c = a; c <= b; c++) {
    if (solid(at(c, top)) || solid(at(c, top - 1))) return false;
  }
  // and the climb at each end must be clear, from the foothold up to that height
  for (const [c, r] of [[c1, r1], [c2, r2]]) {
    for (let rr = top - 1; rr <= r; rr++) if (solid(at(c, rr))) return false;
  }
  return true;
}

const key = (c, r) => c + ',' + r;
const isStand = new Set();
for (let r = -UP; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
  if (stands(at(c, r)) && !stands(at(c, r - 1))) isStand.add(key(c, r - 1));   // the tile you stand ON
}
// A climbable run at column c holding row r: its top and bottom rows.
// As in the game: a run that ends under a shelf comes out on top of it.
function climbRun(c, r) {
  const ch = at(c, r);
  if (!climbable(ch)) return null;
  let top = r, bot = r;
  while (at(c, top - 1) === ch) top--;
  while (at(c, bot + 1) === ch) bot++;
  if ('=un'.includes(at(c, top - 1))) top--;
  return [top, bot];
}
function reachable(from) {
  const start = from || THINGS.find(t => t[2] === 'P');
  const goal = THINGS.find(t => t[2] === 'G');
  const seen = new Set([key(start[0], start[1])]);
  const queue = [[start[0], start[1]]];
  while (queue.length) {
    const [c, r] = queue.shift();
    // CLIMBING: standing where a climbable is (his body spans this row and
    // the one above), every foothold within a column of its run, from one
    // above its top to one below its bottom, is in reach.
    // THE SPRINGBOARD: standing on it, it throws you to one place, LAND, on
    // the same surface - as the game does.
    if (at(c, r + 1) === 'z' && isStand.has(key(LAND, r)) && !seen.has(key(LAND, r))) { seen.add(key(LAND, r)); queue.push([LAND, r]); }
    const run = climbRun(c, r) || climbRun(c, r - 1);
    if (run) {
      for (let nc = c - 1; nc <= c + 1; nc++) for (let nr = run[0] - 1; nr <= run[1] + 1; nr++) {
        if (isStand.has(key(nc, nr)) && !seen.has(key(nc, nr))) { seen.add(key(nc, nr)); queue.push([nc, nr]); }
      }
    }
    for (let dc = -REACH_FAR; dc <= REACH_FAR; dc++) {
      for (let dr = -MAX_CLIMB; dr <= ROWS + UP; dr++) {
        const nc = c + dc, nr = r + dr;
        if (nc < 0 || nc >= COLS || nr < -UP || nr >= ROWS) continue;
        if (!isStand.has(key(nc, nr))) continue;
        if (seen.has(key(nc, nr))) continue;
        // climbing costs horizontal reach; falling is free
        if (dr < 0 && Math.abs(dc) > GAP_MAX + 1) continue;
        if (dr >= 0 && Math.abs(dc) > GAP_MAX + 1 && dr === 0) continue;   // flat gaps obey the gap limit
        if (!pathOpen(c, r, nc, nr)) continue;
        seen.add(key(nc, nr)); queue.push([nc, nr]);
      }
    }
  }
  return { ok: seen.has(key(goal[0], goal[1])), seen };
}
const reach = reachable();
if (!reach.ok) problems.push('the exit cannot be reached from the start');
for (const [c, r, ch] of THINGS) {
  if (!'RkC'.includes(ch)) continue;
  if (!reach.seen.has(c + ',' + r)) problems.push(`"${ch}" at col ${c} row ${r} cannot be reached from the start`);
}
// EVERY HIGH PLACE HAS A WAY ON (room plan, R3a): from every foothold above
// the floor that can be reached at all, the exit can still be reached - by
// climbing down, jumping or dropping - without a collapse to do it.
{
  const stuck = [];
  for (const k of reach.seen) {
    const [c, r] = k.split(',').map(Number);
    if (r >= GROUND - 1) continue;
    if (!reachable([c, r]).ok) stuck.push(k);
    if (stuck.length > 3) break;
  }
  if (stuck.length) problems.push(`no way on from ${stuck.join(' ')} (col,row) - a high place you can only leave by collapsing`);
}
// CLIMBING IS A PAUSE BETWEEN FIGHTS (review 1 of the room plan, finding 4):
// no toy can see any climbable tile, or the three tiles where a climb comes
// out at the top, by the game's own sight (FIRE_RANGE across, 90 px up or
// down). A climber cannot fire, so a toy that saw him there would be a
// shooting gallery.
{
  const SIGHT_X = FIRE_RANGE / TILE, SIGHT_Y = 90 / TILE;
  for (const [cc, r0, r1] of [...CLIMBS, ...CABLES]) {
    const cells = [];
    for (let r = r0; r <= r1; r++) cells.push([cc, r]);
    for (let d = -1; d <= 1; d++) cells.push([cc + d, r0 - 1]);
    for (const [c, r, ch] of THINGS) {
      if (!'trs'.includes(ch)) continue;
      const [a, b] = ch === 's' ? [c, c] : patrolOf(c, r);
      if (cells.some(([x, y]) => Math.min(Math.abs(x - a), Math.abs(x - b), (x >= a && x <= b) ? 0 : 1e9) < SIGHT_X && Math.abs(y - r) < SIGHT_Y)) {
        problem('sight-on-climb', cc, `"${ch}" at col ${c} row ${r} can see the climb at col ${cc}`);
      }
    }
  }
}

// CROSSFIRE ON TWO HEIGHTS, COUNTED (A3; excitement round 6). A place is a
// set of toys, each within the gun's reach (AIM_RANGE) of another - a
// walker's nearest patrol end, a jack's spot - on rows two or more apart,
// so you are fired at, or run at, from two heights at once - and with a
// clear line between them (the game's clearShot, in 8 px steps, between
// the two nearest points of their beats), so a wall between them doesn't
// count (layout-plan's answer, round 6). Read off the
// map, so a toy moved or taken away changes it. Round 6's band asks for 4;
// the map holds A3_PLACES at round 6's build, and may not hold fewer.
const A3_PLACES = 1;
const a3 = (() => {
  const toys = THINGS.filter(t => 'trs'.includes(t[2])).map(([c, r, ch]) => ({ c, r, span: ch === 's' ? [c, c] : patrolOf(c, r) }));
  const apart = (p, q) => Math.max(0, p.span[0] - q.span[1], q.span[0] - p.span[1]);
  const near = (p, q) => Math.min(Math.max((q.span[0] + q.span[1]) / 2, p.span[0]), p.span[1]);
  const sees = (p, q) => {
    const ax = near(p, q) * TILE + TILE / 2, ay = p.r * TILE + TILE / 2, bx = near(q, p) * TILE + TILE / 2, by = q.r * TILE + TILE / 2;
    const n = Math.max(4, Math.ceil(Math.hypot(bx - ax, by - ay) / 8));
    for (let k = 1; k < n; k++) { const t = k / n; if (solid(at(Math.floor((ax + (bx - ax) * t) / TILE), Math.floor((ay + (by - ay) * t) / TILE)))) return false; }
    return true;
  };
  const group = toys.map((_, i) => i), find = i => (group[i] === i ? i : (group[i] = find(group[i])));
  const paired = new Set();
  for (let i = 0; i < toys.length; i++) for (let j = i + 1; j < toys.length; j++) {
    if (Math.abs(toys[i].r - toys[j].r) >= 2 && apart(toys[i], toys[j]) * TILE <= AIM_RANGE && sees(toys[i], toys[j])) { group[find(i)] = find(j); paired.add(i).add(j); }
  }
  const places = new Map();
  for (const i of paired) { const k = find(i); places.set(k, (places.get(k) || []).concat(toys[i].c)); }
  return [...places.values()].map(cs => cs.sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
})();
curve.push(`two heights at once (A3): ${a3.length} place${a3.length === 1 ? '' : 's'}${a3.length ? ' - toys at cols ' + a3.map(p => p.join(', ')).join('; ') : ''}`);
if (a3.length < A3_PLACES) problems.push(`${a3.length} place${a3.length === 1 ? '' : 's'} with toys on two heights at once (A3); the map held ${A3_PLACES} at excitement round 6`);

HARD_BEATS.forEach(([rule, col, why], i) => {
  if (!used.has(i)) problems.push(`hard beat "${rule}" at col ${col} is listed but breaks nothing - remove it (${why})`);
});
if (process.argv.includes('--curve')) console.error(curve.join('\n'));
if (problems.length) { console.error('PROBLEMS:\n - ' + problems.join('\n - ')); process.exit(1); }

// ============================================================================
// The screen's rows, 0-17, as they always were; the rows above, -1 first.
const text = rows.slice(UP).map(r => '    "' + r + '",').join('\n');
const upperText = rows.slice(0, UP).reverse().map(r => '    "' + r + '",').join('\n');

if (process.argv.includes('--check')) {
  const src = gameSrc.replace(/\r\n/g, '\n');
  const m = src.match(/map: \[\n([\s\S]*?)\n  \],/), u = src.match(/upper: \[\n([\s\S]*?)\n  \],/);
  if (!m || !u) { console.error('could not find the map and upper blocks in game.js'); process.exit(1); }
  if (m[1].replace(/\r/g, '') !== text || u[1].replace(/\r/g, '') !== upperText) {
    console.error('game.js map does NOT match build-level.js - regenerate it');
    process.exit(1);
  }
  console.log('game.js map matches build-level.js');
} else if (process.argv.includes('--upper')) {
  console.log(upperText);
} else {
  console.log(text);
}
console.error(`ok: ${COLS}x${ROWS} (+${UP} above), ${PITS.length} gaps, ${CLIMBS.length} climbs, ${SHELVES.length} shelves, ${checkCols.length} checkpoints, ` +
              `jump clears ${MAX_RISE.toFixed(0)}px / ${MAX_CLIMB} tiles up, gaps up to ${GAP_MAX} tiles`);
