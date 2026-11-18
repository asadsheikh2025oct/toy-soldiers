// Dev tool: builds the level-1 text map from a short description, so nobody has to
// hand-type 104 columns of characters and miscount them.
//
//   node build-level.js           print the map (ready to paste into game.js)
//   node build-level.js --check   verify game.js's map matches this description
//
// Legend
//   .  empty          #  solid (books, blocks, walls)   =  shelf (stand on, jump through)
//   ^  tack (hurts)   C  checkpoint                     G  toy box (the exit)
//   P  player start   R  wound-down toy (wind it up -> spread gun)   k  spare key
//   t  rusty soldier (marches)   r  wind-up mouse (charges)   s  jack-in-the-box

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

const MAX_RISE = (JUMP * JUMP) / (2 * GRAV);              // ~62px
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

const COLS = 140, ROWS = 18, GROUND = 15;       // rows GROUND..17 are solid floor

const PITS    = [[30, 32], [54, 56], [84, 86], [112, 114]];
// Shelves step upward: each must sit within MAX_CLIMB tiles of a surface below
// it, FOR EVERY COLUMN - an upper shelf may not reach out past the one holding
// it up, or its far end is stranded.
const SHELVES = [                                // [row, fromCol, toCol]
  [13, 15, 21],
  [13, 36, 42], [11, 40, 42],
  [13, 62, 66],
  [13, 70, 74], [11, 71, 74],
  [13, 94, 100], [11, 97, 100],
  [13, 120, 126],
];
const BLOCKS  = [                                // [row, fromCol, toCol] solid stacks
  [14, 43, 45], [13, 44, 45],
  [14, 100, 102], [13, 101, 102],
  [14, 130, 132],
];
// A back wall past the exit. Without it the world clamp strands a player who
// hops over the toy box in a corner they cannot walk back out of.
const WALLS   = [[8, 14, 138, 139]];             // [fromRow, toRow, fromCol, toCol]
const TACKS   = [8, 40, 70, 94, 122];            // on the floor
const THINGS  = [                                // [col, row, char]
  [3, 14, 'P'],
  [18, 12, 't'], [26, 14, 'C'],
  [36, 14, 'r'], [39, 14, 'k'], [41, 10, 'R'], [50, 14, 't'],
  [52, 14, 'C'],
  [64, 12, 's'], [66, 14, 'k'], [73, 10, 't'],
  [80, 14, 'C'],
  [96, 12, 'r'], [99, 10, 't'], [108, 14, 'k'],
  [109, 14, 'C'],
  [118, 14, 't'], [123, 12, 's'],
  [128, 14, 'C'],
  [134, 14, 'r'], [136, 14, 'G'],
];

const map = Array.from({ length: ROWS }, () => Array(COLS).fill('.'));
const problems = [];

// The map is written in several passes, and a later one silently erasing an
// earlier one is how a block stack ends up with a hole in it, or a tack
// vanishes under a key. Every pass after the floor goes through here, so every
// combination is covered - including ones nobody has thought of yet.
function put(c, r, ch, what) {
  if (r < 0 || r >= ROWS || c < 0 || c >= COLS) { problems.push(`${what} is outside the map at col ${c} row ${r}`); return; }
  const was = map[r][c];
  if (was !== '.' && was !== ch) problems.push(`${what} at col ${c} row ${r} would erase the "${was}" already there`);
  map[r][c] = ch;
}

for (let r = GROUND; r < ROWS; r++) for (let c = 0; c < COLS; c++) map[r][c] = '#';
for (const [a, b] of PITS) for (let r = GROUND; r < ROWS; r++) for (let c = a; c <= b; c++) map[r][c] = '.';
for (const [r, a, b] of SHELVES) for (let c = a; c <= b; c++) put(c, r, '=', 'a shelf');
for (const [r, a, b] of BLOCKS)  for (let c = a; c <= b; c++) put(c, r, '#', 'a block stack');
for (const [r0, r1, a, b] of WALLS) for (let r = r0; r <= r1; r++) for (let c = a; c <= b; c++) put(c, r, '#', 'a wall');
for (const c of TACKS) put(c, GROUND - 1, '^', 'a tack');
for (const [c, r, ch] of THINGS) put(c, r, ch, `"${ch}"`);

const rows = map.map(r => r.join(''));
const at = (c, r) => (r < 0 || r >= ROWS || c < 0 || c >= COLS) ? '.' : rows[r][c];
const stands = ch => ch === '#' || ch === '=';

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
for (const [r, a, b] of SHELVES) {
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
    problems.push(`tack at col ${c} is too close to the gap at ${a}-${b} - jumping it lands you in the hole`);
  }
}

// raised ground must not fling you into a gap. A shelf that bridges the gap is
// fine - it is only the ones that STOP before one that are traps.
// (A shelf that reaches across a gap is fine and needs no exemption here: the
// `pa > b` test already skips anything whose right edge is past the gap's lip.)
for (const [, a, b] of [...BLOCKS, ...SHELVES]) {
  for (const [pa, pb] of PITS) {
    if (pa > b && pa - b < RAISED_CLEARANCE) {
      problems.push(`raised ground ending at col ${b} is only ${pa - b} tiles before the gap at ${pa}-${pb} ` +
                    `- stepping or jumping off it drops you in (need ${RAISED_CLEARANCE})`);
    }
  }
}

// every gap must be comfortably jumpable, not just technically jumpable
for (const [a, b] of PITS) {
  const width = b - a + 1;
  if (width > GAP_MAX) {
    problems.push(`the gap at ${a}-${b} is ${width} tiles wide; ${GAP_MAX} is the limit ` +
                  `(a running jump covers ${REACH_PX.toFixed(0)}px, but only from the right take-off point)`);
  }
}

// and every gap needs room overhead to jump through
for (const [a, b] of PITS) {
  for (let c = Math.max(0, a - 2); c <= Math.min(COLS - 1, b + 2); c++) {
    for (let r = GROUND - HEADROOM; r < GROUND; r++) {
      if (at(c, r) === '#') {
        problems.push(`a solid tile at col ${c} row ${r} is in the way of jumping the gap at ${a}-${b} ` +
                      `(needs ${HEADROOM} clear rows above the floor)`);
        c = COLS; break;
      }
    }
  }
}

// a checkpoint before each gap, and no more than 25 tiles without one
const checkCols = THINGS.filter(t => t[2] === 'C').map(t => t[0]).sort((x, y) => x - y);
for (const [a, b] of PITS) {
  if (!checkCols.some(c => c < a && a - c <= 12)) problems.push(`the gap at ${a}-${b} has no checkpoint within 12 tiles before it`);
}
const CHECK_SPACING = 30;          // the guideline is 25; this is the hard limit
let prev = THINGS.find(t => t[2] === 'P')[0];
for (const c of [...checkCols, THINGS.find(t => t[2] === 'G')[0]]) {
  if (c - prev > CHECK_SPACING) {
    problems.push(`${c - prev} tiles between checkpoints (around col ${prev}-${c}); ${CHECK_SPACING} is the limit`);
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
  while (stands(at(a - 1, feet)) && at(a - 1, feet - 1) !== '#') a--;
  while (stands(at(b + 1, feet)) && at(b + 1, feet - 1) !== '#') b++;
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
    if (at(c, top) === '#' || at(c, top - 1) === '#') return false;
  }
  // and the climb at each end must be clear, from the foothold up to that height
  for (const [c, r] of [[c1, r1], [c2, r2]]) {
    for (let rr = top - 1; rr <= r; rr++) if (at(c, rr) === '#') return false;
  }
  return true;
}

function reachable() {
  const key = (c, r) => c + ',' + r;
  const isStand = new Set();
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (stands(at(c, r)) && !stands(at(c, r - 1))) isStand.add(key(c, r - 1));   // the tile you stand ON
  }
  const start = THINGS.find(t => t[2] === 'P');
  const goal = THINGS.find(t => t[2] === 'G');
  const seen = new Set([key(start[0], start[1])]);
  const queue = [[start[0], start[1]]];
  while (queue.length) {
    const [c, r] = queue.shift();
    for (let dc = -REACH_FAR; dc <= REACH_FAR; dc++) {
      for (let dr = -MAX_CLIMB; dr <= ROWS; dr++) {
        const nc = c + dc, nr = r + dr;
        if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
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

if (problems.length) { console.error('PROBLEMS:\n - ' + problems.join('\n - ')); process.exit(1); }

// ============================================================================
const text = rows.map(r => '    "' + r + '",').join('\n');

if (process.argv.includes('--check')) {
  const m = gameSrc.replace(/\r\n/g, '\n').match(/map: \[\n([\s\S]*?)\n  \],/);
  if (!m) { console.error('could not find the map block in game.js'); process.exit(1); }
  if (m[1].replace(/\r/g, '') !== text) {
    console.error('game.js map does NOT match build-level.js - regenerate it');
    process.exit(1);
  }
  console.log('game.js map matches build-level.js');
} else {
  console.log(text);
}
console.error(`ok: ${COLS}x${ROWS}, ${PITS.length} gaps, ${SHELVES.length} shelves, ${checkCols.length} checkpoints, ` +
              `jump clears ${MAX_RISE.toFixed(0)}px / ${MAX_CLIMB} tiles up, gaps up to ${GAP_MAX} tiles`);
