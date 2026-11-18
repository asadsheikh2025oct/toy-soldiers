// Dev tool: builds the level-1 text map from a short description, so nobody has to
// hand-type 104 columns of characters and miscount them.
// Run:  node build-level.js        (prints the map, ready to paste into game.js)
//
// Legend
//   .  empty          #  solid (books, blocks)     =  shelf (stand on, jump through)
//   ^  tack (hurts)   C  checkpoint                G  toy box (the exit)
//   P  player start   R  tied-up toy (rescue -> weapon)   k  spare key (refills wind)
//   t  rusty soldier (marches)   r  wind-up mouse (charges)   s  jack-in-the-box (pops, shoots)

const COLS = 104, ROWS = 18, GROUND = 15;       // rows GROUND..17 are solid floor

// The jump arc, taken from the game's own numbers. A jump rises
// JUMP^2 / (2*GRAV) = about 62px, so three tiles is the absolute ceiling and
// two tiles is the comfortable one. Anything higher is simply unreachable,
// which is how level 1 first shipped a rescue toy nobody could get to.
const JUMP = 430, GRAV = 1500, TILE = 20;
const MAX_RISE = (JUMP * JUMP) / (2 * GRAV);
const MAX_CLIMB = Math.floor((MAX_RISE - 16) / TILE);   // 16px of margin = 2 tiles

// Gaps are 3 tiles. A running jump covers about 108px of ground, so a 4-tile
// (80px) gap leaves only 28px of margin - too mean for the first level.
const PITS    = [[22, 24], [48, 50], [76, 78]];
// Shelves step upward: each one must sit within MAX_CLIMB tiles of a surface
// below it, so 11s are only reachable because a 13 sits underneath them.
const SHELVES = [                                // [row, fromCol, toCol]
  [13, 12, 18],
  [13, 30, 36], [11, 34, 41],
  [13, 56, 62],
  [13, 68, 74], [11, 72, 78],
  [13, 86, 92],
];
const BLOCKS  = [                                // [row, fromCol, toCol] solid stacks
  [14, 37, 39], [13, 38, 39], [14, 94, 96],
];
// Tacks must sit well clear of the gaps. A tack just before a gap is a trap:
// you jump the tack and land in the hole, every single time.
const TACK_CLEARANCE = 6;
// Blocks need more room than that. Jumping from two tiles up carries you about
// 132px - nearly seven tiles - so a block stack too close to a gap flings you in.
const BLOCK_CLEARANCE = 8;
const TACKS   = [13, 34, 62, 92];                // on the floor
const THINGS  = [                                // [col, row, char]
  [3, 14, 'P'],
  [16, 12, 't'], [28, 14, 'k'], [36, 14, 't'],
  [37, 10, 'R'], [39, 12, 'r'],
  [54, 14, 'C'], [58, 12, 's'], [66, 14, 'k'],
  [74, 10, 't'], [88, 12, 'r'], [97, 14, 't'],
  [100, 14, 'G'],
];

const map = Array.from({ length: ROWS }, () => Array(COLS).fill('.'));

// floor
for (let r = GROUND; r < ROWS; r++) for (let c = 0; c < COLS; c++) map[r][c] = '#';
// pits punched through it
for (const [a, b] of PITS) for (let r = GROUND; r < ROWS; r++) for (let c = a; c <= b; c++) map[r][c] = '.';
// shelves and solid stacks
for (const [r, a, b] of SHELVES) for (let c = a; c <= b; c++) map[r][c] = '=';
for (const [r, a, b] of BLOCKS)  for (let c = a; c <= b; c++) map[r][c] = '#';
// tacks sit on the floor surface
for (const c of TACKS) map[GROUND - 1][c] = '^';
// everything else
for (const [c, r, ch] of THINGS) map[r][c] = ch;

const rows = map.map(r => r.join(''));

// ---- sanity checks, so a bad map never reaches the game -------------------
const problems = [];
if (rows.some(r => r.length !== COLS)) problems.push('a row is not ' + COLS + ' wide');
const count = ch => rows.join('').split(ch).length - 1;
for (const ch of ['P', 'G', 'C']) if (count(ch) !== 1) problems.push(`expected exactly one "${ch}", found ${count(ch)}`);
for (const [c, r, ch] of THINGS) {
  const below = rows[r + 1] ? rows[r + 1][c] : '#';
  if (!'#='.includes(below)) problems.push(`"${ch}" at col ${c} row ${r} is floating (below it is "${below}")`);
}

// ---- the jump-arc rule: nothing may sit higher than the soldier can jump ----
// For each shelf, find the highest standing surface anywhere beneath it. If the
// climb is more than MAX_CLIMB tiles, the shelf (and anything on it) is stranded.
const surfaceAt = (c, fromRow) => {
  for (let r = fromRow; r < ROWS; r++) if ('#='.includes(rows[r][c])) return r;
  return ROWS;
};
for (const [r, a, b] of SHELVES) {
  let best = ROWS;
  for (let c = a; c <= b; c++) best = Math.min(best, surfaceAt(c, r + 1));
  const climb = best - r;
  if (climb > MAX_CLIMB) {
    problems.push(`shelf row ${r} cols ${a}-${b} is ${climb} tiles above the nearest floor below it ` +
                  `- the soldier can only climb ${MAX_CLIMB} (jump clears ${MAX_RISE.toFixed(0)}px)`);
  }
}
// ---- no tack may sit near the lip of a gap, on either side ----
for (const c of TACKS) {
  for (const [a, b] of PITS) {
    if (c >= a - TACK_CLEARANCE && c <= b + TACK_CLEARANCE) {
      problems.push(`tack at col ${c} is too close to the gap at cols ${a}-${b} ` +
                    `- jumping the tack lands you in the hole (need ${TACK_CLEARANCE} tiles clear)`);
    }
  }
}

// ---- a block stack must not launch you into a gap ----
// (Shelves are left to the designer: one may deliberately bridge a gap.)
for (const [, a, b] of BLOCKS) {
  for (const [pa, pb] of PITS) {
    if (pa > b && pa - b < BLOCK_CLEARANCE) {
      problems.push(`blocks ending at col ${b} are only ${pa - b} tiles before the gap at ${pa}-${pb} ` +
                    `- a jump off them lands in it (need ${BLOCK_CLEARANCE})`);
    }
  }
}

// and anything the player has to collect must be standing on a reachable surface
for (const [c, r, ch] of THINGS) {
  if (!'RkCG'.includes(ch)) continue;
  const floorRow = surfaceAt(c, r + 1);
  let best = ROWS;
  for (let cc = Math.max(0, c - 6); cc <= Math.min(COLS - 1, c + 6); cc++) best = Math.min(best, surfaceAt(cc, floorRow + 1));
  const climb = best === ROWS ? 0 : best - floorRow;
  if (climb > MAX_CLIMB) problems.push(`"${ch}" at col ${c} sits on a shelf ${climb} tiles up - unreachable`);
}
if (problems.length) { console.error('PROBLEMS:\n - ' + problems.join('\n - ')); process.exit(1); }

console.log(rows.map(r => '  "' + r + '",').join('\n'));
console.error(`ok: ${COLS}x${ROWS}, ${PITS.length} pits, ${SHELVES.length} shelves, ${THINGS.length} things`);
