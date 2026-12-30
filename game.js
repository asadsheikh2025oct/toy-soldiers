// ============================================================================
//  TOY SOLDIERS — a wind-up tin soldier fights his way across a bedroom floor.
//  Plain canvas, no libraries. All art drawn in code. One level so far.
//
//  Original world on purpose: a wind-up TIN soldier (clockwork, keys, levers),
//  rusted clockwork enemies, no humans anywhere and no "toys come alive when
//  people leave" premise. README.md has the rules and the tools.
// ============================================================================

const W = 640, H = 360, TILE = 20;
const canvas = document.getElementById('game');
let ctx = canvas.getContext('2d');   // swapped for the sharp layer on the clear screen
if (!CLASSIC) setView(true);
const hudEl = document.getElementById('hud');

const GRAV = 1500, RUN = 190, JUMP = 430;

// ---------------------------------------------------------------- level ----
// Legend: # solid  B books (solid)  = shelf (jump up through, stand on)  ^ tack  P start
//         G toy box (exit)  C checkpoint  R wound-down toy  k spare key
//         t rusty soldier   r wind-up mouse   s jack-in-the-box
// Built by build-level.js - edit there and regenerate rather than by hand.
const LEVEL = {
  name: 'The Bedroom Floor',
  map: [
    "....................................................................................................................................................................................H...........DDDDD...........................D...............................................................................................",
    "....................................................................................................................................................................................H...........DDDDD...........................D...............................................................................................",
    "....................................................................................................................................................................................H...........DDDDD...........................D...............................................................................................",
    "....................................................................................................................................................................................H...........DDDDD...........................D...............................................................................................",
    "....................................................................................................................................................................................H...........DDDDD...........................D...............................................................................................",
    "....................................................................................................................................................................................nnnnnnnnnnnnnDDDD...........................D...............................................................................................",
    "....................................................................................................................................................................................HccccccccccccDDDD...........................D...............................................................................................",
    "....................................................................................................................................................................................HccccccccccccDDDD...........................D...............................................................................................",
    "....................................................................................................................................................................................HccccccccccccDDDD...........................D.............................................................................................##",
    "....................................................................................................................................................................................HccccccccccccDDDD...........................D.............................................................................................##",
    ".............................................................................................................Rt.....................................................................HccccccccccccDDDD...........................D.............................................................................................##",
    "..........................................................................................................=====....................................................................KKccccccccccccDDDD...........................D.....................................................................BBBBBBBB................##",
    ".........................................................................................................k....................................................s....................KKccccccccccccDDDD...........................D.....................................................................BBBBBBBB................##",
    "........................................................................................................=======............................................=======...............KKKKccccccccccccDDDD...........................D............................#............k...................................................##",
    "...P..................##......t.....##......C.....t.......k.^.................t.....##........r.....##............^......C..o..o..o..o.............s...##..........r...##........KKKKccccccccccccDDDD...........................D.............C.............##...t..^..t..##C.##.....r........s.#.........s......t....r....G..##",
    "###############################################..#####################...###############################################################################################################################################################################################################...#####################################",
    "###############################################..#####################...###############################################################################################################################################################################################################...#####################################",
    "###############################################..#####################...###############################################################################################################################################################################################################...#####################################",
  ],
  // Rows above the screen, row -1 first (stage R3a): built by build-level.js.
  upper: [
    "....................................................................................................................................................................................H...........DDDDD...........................D...............................................................................................",
    "....................................................................................................................................................................................HnnuuuuuuunnnDDDD...........................D...............................................................................................",
    "...............................................................................................................................................................................................L.DDDD...........................D...............................................................................................",
    "...............................................................................................................................................................................................L.DDDD...........................D...............................................................................................",
    "...............................................................................................................................................................................................L.DDDD...........................D...............................................................................................",
    "...............................................................................................................................................................................................L.DDDD...........................D...............................................................................................",
    "...............................................................................................................................................................................................L.DDDD...........................D...............................................................................................",
    "...............................................................................................................................................................................................L.DDDD...........................D...............................................................................................",
    "...............................................................................................................................................................................................L.DDDD...........................D...............................................................................................",
    "...............................................................................................................................................................................................L.DDDD...........................D...............................................................................................",
    "...............................................................................................................................................................................................L.DDDD...........................D...............................................................................................",
    "...............................................................................................................................................................................................L.DDDD...........................D...............................................................................................",
    "...............................................................................................................................................................................................LDzzzzzzzDDDDDDDDDDDDDDDDDDDDDDDDD...............................................................................................",
    "................................................................................................................................................................................................C.......^^^^^....KKKKKK.gg..r...................................................................................................",
    "................................................................................................................................................................................................................KKKKKKKKgg......................................................................................................",
    "...................................................................................................................................................................................................................KKKKKgg......................................................................................................",
    "..................................................................................................................................................................................................................KKKKKKgg......................................................................................................",
    ".....................................................................................................................................................................................................................k..........................................................................................................",
    "................................................................................................................................................................................................................................................................................................................................",
    "................................................................................................................................................................................................................................................................................................................................",
    "................................................................................................................................................................................................................................................................................................................................",
    "................................................................................................................................................................................................................................................................................................................................",
    "................................................................................................................................................................................................................................................................................................................................",
    "................................................................................................................................................................................................................................................................................................................................",
    "................................................................................................................................................................................................................................................................................................................................",
    "................................................................................................................................................................................................................................................................................................................................",
    "................................................................................................................................................................................................................................................................................................................................",
    "................................................................................................................................................................................................................................................................................................................................",
  ],
};

Over.shapeLevel(LEVEL.map);                 // the three high roads (not in ?classic)
const COLS = LEVEL.map[0].length, ROWS = LEVEL.map.length;
const WORLD_W = COLS * TILE, WORLD_H = ROWS * TILE;
// ROWS ABOVE THE SCREEN (room plan, stage R3a). LEVEL.upper holds rows -1,
// -2, ... above row 0, so the floor is still row 15 and no row number in the
// game or its tests changed meaning when the world grew upward.
const UPPER = (LEVEL.upper || []).length, WORLD_TOP = -UPPER * TILE;

const tileAt = (c, r) => (r < -UPPER || r >= ROWS || c < 0 || c >= COLS) ? '.' : (r < 0 ? LEVEL.upper[-r - 1][c] : LEVEL.map[r][c]);
// Climbing (decision 6). Up at a speed where the longest climb, 260 px, takes
// two seconds; let go and he slides; down on a keyboard slides him faster.
const CLIMB_UP = 130, CLIMB_SLIDE = 60, CLIMB_FAST = 260;
// THE DESK'S TOYS (Fahad, 2026-12-11: "the desk needs more depth").
// The ruler springboard throws him at SPRING_K times a jump: 1.6 is 2.6
// times the height and 1.6 times as far, which build-level.js holds against
// the pins it is there to clear (1.45 fell a tile short of them).
const SPRING_K = 1.6;
// THE PENCILS (Fahad, 2026-12-11): loose on the floor. Land on one and it rocks
// you to and fro, ROCK_RANGE px either way of where it lay, once every
// ROCK_SECS; walking does nothing, a jump gets you off. Left alone it rolls
// home at ROCK_HOME and lies still.
const ROCK_RANGE = 18, ROCK_SECS = 1.1, ROCK_HOME = 90, ROCK_TELL = 0.4;
// The ruler's twang after it throws him: drawn only.
let rulerTwang = 0;
// WHERE THE RULER THROWS HIM: the middle of the second tile past the pins
// beyond its free end - the same spot from wherever on it he was thrown, so a
// throw from its near end does not come down on the pins (review, 2026-12-11).
// Read off the map: the ruler's tiles, then the pins on the row above them.
function rulerLanding(c, r) {
  while (tileAt(c, r) === 'z') c++;
  while (tileAt(c, r - 1) === '^') c++;
  return (c + 1) * TILE + TILE / 2;
}
// The climbable run his body is on, or null: the column under his middle
// first, then the columns under either edge of him - standing on the books
// with any part of him over the chair leg, he can catch it.
// Rows are searched feet first, so on the chair's rung, where one run ends
// and the next begins above it, the run under his feet is the one he is on.
// A run that ends under a shelf - the leg under the rung - comes out ON the
// shelf: he climbs up through it and stands on it, as through the seat.
// 'L' is the lamp's cable: climbed exactly like 'H', and it swings.
const climbable = ch => ch === 'H' || ch === 'L';
function climbAt(o) {
  const cols = [Math.floor(cx(o) / TILE), Math.floor(o.x / TILE), Math.floor((o.x + o.w - 1) / TILE)];
  for (const c of cols) for (let r = Math.floor((o.y + o.h - 1) / TILE); r >= Math.floor(o.y / TILE); r--) {
    let rr = r;
    if (shelfTile(tileAt(c, r)) && climbable(tileAt(c, r + 1))) rr = r + 1;
    const ch = tileAt(c, rr);
    if (!climbable(ch)) continue;
    let top = rr, bot = rr;
    while (tileAt(c, top - 1) === ch) top--;
    while (tileAt(c, bot + 1) === ch) bot++;
    if (shelfTile(tileAt(c, top - 1))) top--;
    return { c, ch, topY: top * TILE, botY: (bot + 1) * TILE };
  }
  return null;
}
// THE CLIMB THIS LEDGE LEADS TO (REVIEW-DESK-1, finding 7). Standing on the
// rung at its far end, against the chair's front leg, the seat is 140 px up and
// no jump reaches it; the way on is back at the leg. The same on the seat past
// the cable. Walks along what he stands on, each way, to a climbable going up
// from his own height, with nothing in the way: the direction and what it is,
// or null.
function climbAlong(o) {
  const fr = Math.floor((o.y + o.h + 1) / TILE), br = fr - 1, c0 = Math.floor(cx(o) / TILE);
  for (let d = 1; d <= 16; d++) for (const s of [-1, 1]) {
    const c = c0 + s * d;
    // every tile between him and it still stood on, and open at body height
    let clear = true;
    for (let k = 1; k <= d && clear; k++) {
      const cc = c0 + s * k, under = tileAt(cc, fr);
      // ...and not across the cushion, whose own lesson comes first (REVIEW-DESK-2, finding 7)
      if (!(solidTile(under) || shelfTile(under)) || under === 'u' || solidTile(tileAt(cc, br))) clear = false;
      // the cushion itself is the next step, if it is nearer than any climb
      if (under === 'u' && k === d) return { dir: s, ch: 'u' };
    }
    if (!clear) continue;
    if (climbable(tileAt(c, br))) return { dir: s, ch: tileAt(c, br) };
  }
  return null;
}
// The desk (D), the chair's frame (c) and the glass (g) are solid like a
// block, and the chair's seat and rung (n) are stood on like a shelf: they
// have their own letters only so each is drawn as what it is (stage R3b).
const solidTile = ch => ch === '#' || ch === 'B' || ch === 'z' || ch === 'K' || ch === 'D' || ch === 'c' || ch === 'g';
// 'u' is the cushion on the chair's seat: stood on like the seat it lies on.
const shelfTile = ch => ch === '=' || ch === 'u' || ch === 'n';
// THE CUSHION (Fahad, 2026-12-11): he sinks into it, and a held direction
// goes nowhere. Two quick taps - two presses within TAP2 - wade him forward
// WADE_SECS at WADE; two quick taps of jump jump as normal, one does not.
const TAP2 = 0.35, WADE = 150, WADE_SECS = 0.2;
// Standing in the cushion: feet on its top, not rising. (onGround alone
// flickers every other frame standing still - see COYOTE.)
function onCushion(o) {
  const feet = o.y + o.h, r = Math.floor((feet + 1) / TILE);
  return o.vy >= 0 && feet >= r * TILE - 2 && tileAt(Math.floor(cx(o) / TILE), r) === 'u';
}
// HOW HIGH THE CUSHION STANDS above the seat at world x, in pixels (drawn
// only; he stands on the tile's top whatever it shows - REVIEW-DESK-1,
// finding 8). 9 px over most of it; rounded at its ends; a dip at each button
// (odd tiles, 10 px in); and while he stands in it, 5 px under his boots,
// which is where the near edge drawn in front of them comes to, and the
// filling pushed up 2 px either side of him.
let cushionRuns = null;
function cushionLift(wx) {
  if (!cushionRuns) {
    cushionRuns = [];
    for (let r = -UPPER; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (tileAt(c, r) !== 'u' || tileAt(c - 1, r) === 'u') continue;
      let b = c; while (tileAt(b + 1, r) === 'u') b++;
      cushionRuns.push({ ax: c * TILE + 3, bx: (b + 1) * TILE - 3, r });
    }
  }
  const run = cushionRuns.find(u => wx >= u.ax && wx < u.bx);
  if (!run) return 0;
  const d = Math.min(wx - run.ax, run.bx - 1 - wx);
  let h = d === 0 ? 5 : d === 1 ? 7 : d === 2 ? 8 : 9;
  const c = Math.floor(wx / TILE);
  let dip = 0;
  if (cushionButton(c, run)) { const off = Math.abs(wx - (c * TILE + 10)); if (off <= 1) dip = 2; else if (off === 2) dip = 1; }
  if (sink.k > 0 && run.r === sink.r) {
    const L = Math.round(sink.x) - 2, R = Math.round(sink.x + player.w) + 2;
    const out = wx < L ? L - wx : wx >= R ? wx - R + 1 : 0;
    // where the filling is pushed up, a button rides up with it rather than
    // cancelling it (REVIEW-DESK-3, finding 3)
    if (out < SINK.length) return Math.max(2, h - (SINK[out] > 0 ? 0 : dip) + Math.round(SINK[out] * sink.k));
  }
  h -= dip;
  return h;
}
// Buttons on its inner tiles only, every other one: on the end tiles a
// button's dip, just past the rounded end, stood the end up as a horn
// (REVIEW-DESK-2, finding 4).
function cushionButton(c, run) {
  if (!run) return false;
  const a = (run.ax - 3) / TILE, b = (run.bx + 3) / TILE - 1;
  return c > a && c < b && (c - a) % 2 === 1;
}
// THE SAG where he stands, in px against the rest height, by how far out
// from under his boots a column is: down 4 under them, easing back up, then
// the filling pushed up 2 beside him, a shoulder 4 px wide rather than a
// peak, and down again - no step over 1 px.
const SINK = [-4, -3, -2, -1, 0, 1, 2, 2, 2, 2, 1];
// ...and it moves: it sinks in over 0.1 s as he lands, a pixel past full
// and back, follows him while he wades, and springs back over 0.15 s where he
// left it. Drawn only: he stands on the tile's top whatever it shows.
const sink = { k: 0, k0: 0, t: 0, on: false, x: 0, r: 0 };
function updateSink(dt) {
  const feet = player.y + player.h, r = Math.floor((feet + 1) / TILE);
  const inIt = player.down <= 0 && onCushion(player) && Math.abs(feet - r * TILE) <= 3;
  if (inIt) {
    if (!sink.on) { sink.on = true; sink.t = 0; sink.k0 = sink.k; }
    sink.t += dt; sink.x = player.x; sink.r = r;
    sink.k = sink.t < 0.07 ? sink.k0 + (1.35 - sink.k0) * sink.t / 0.07 : sink.t < 0.1 ? 1.35 - 0.35 * (sink.t - 0.07) / 0.03 : 1;
  } else {
    sink.on = false; sink.k = Math.max(0, sink.k - dt / 0.15);
  }
}
// THE CABLE'S SWING (Fahad, 2026-12-11): climbing it sets it swaying, more the
// lower down it he is, and it settles once he is off. Drawn only: the climb
// itself is the same as any other.
const cable = { amp: 0, phase: 0, c: -1, top: 0, bot: 0 };
// Shelves are thin: you stand on them but bullets and sight lines pass through.
const blocksShot = (x, y) => solidTile(tileAt(Math.floor(x / TILE), Math.floor(y / TILE)));

// ---------------------------------------------------------------- audio ----
// The sound lives in audio.js, which index.html loads before this file. Sfx
// and Audio2 are its globals. Browsers stay silent until the first tap, so
// the splash screen is still the moment sound is switched on.

// ---------------------------------------------------------------- input ----
const keys = { left: false, right: false, jump: false, fire: false, down: false };
const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
                 Space: 'jump', ArrowUp: 'jump', KeyW: 'jump',
                 KeyJ: 'fire', KeyZ: 'fire', ShiftLeft: 'fire',
                 ArrowDown: 'down', KeyS: 'down' };              // slide down a climb faster
addEventListener('keydown', e => { input.touch = false; const k = KEYMAP[e.code]; if (k) { keys[k] = true; nameKey(k, e.code); e.preventDefault(); } });
addEventListener('keyup',   e => { const k = KEYMAP[e.code]; if (k) { keys[k] = false; e.preventDefault(); } });

document.querySelectorAll('.pad').forEach(btn => {
  const k = btn.dataset.key;
  // A tap that ends a pause only ends the pause (REVIEW-L1-R1, finding 2):
  // it used to press the pad too, so a thumb resting on ▲ after a phone
  // notification jumped him on the frame the game went on, and one on ◀ or
  // ▶ could walk him off the desk. The keyboard already swallowed its key.
  const down = e => { input.touch = true; e.preventDefault(); if (paused) { unpause(); return; } keys[k] = true; btn.classList.add('down'); };
  const up   = e => { keys[k] = false; btn.classList.remove('down'); e.preventDefault(); };
  btn.addEventListener('pointerdown', down);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => btn.addEventListener(ev, up));
});

// ---------------------------------------------------------------- state ----
// `shake` used to live here as a bare countdown and draw() turned it into a
// 4px jitter. It is Fx's now, with an amplitude, because a kill and a face
// full of tin have to feel different and a flag can only ever say yes.
let told = {};                 // what the game has said once this run
let player, enemies, bullets, ebullets, pickups, rescues, corpses, cam, stats, spawn, state, grace, trouble, hint, rollers = [];

// A short line across the top of the screen, used sparingly.
// HINTS THAT CLEAR ONCE DONE (excitement round 2, REVIEW-L1-EXCITEMENT
// §8.8's cheap feedback): `done`, if given, is what the hint asks for; the
// frame it is true the hint starts its HINT_CLEAR fade, instead of standing
// over the screen for 4.5 s after it was followed.
const HINT_CLEAR = 0.6;
function say(text, done = null) { if (!CLASSIC && done && More.hushed(text)) return; hint = { text, until: stats.time + 4.5, done }; }
// ROUND 12 (REVIEW-EX-R12 S1, S2, S5): a hint that is not answering the
// moment's question waits for this: no hint showing, or the one showing
// already followed and fading. It never replaces a live hint.
const hintFree = () => !hint || stats.time >= hint.until || (!!hint.done && hint.until <= stats.time + HINT_CLEAR + 1e-9);

// A moment's peace after arriving, so nothing can shoot you while you work out
// which button is which.
const GRACE = 1.5;
// Hit-stagger, and its toggle: T on a keyboard, or ?stagger=0 in the address
// for a phone. Both settings exist so they can be played back to back.
const STAGGER_SECS = 0.5;
// PLANTED AIM (stage C, Fahad 2026-12-10): the gun points itself at a toy
// only while he is standing still; running, it fires straight ahead. Stage C
// measured why: with the gun aiming itself on the run, a bot that held fire
// and ran cleared the new level without being touched, while every change
// to the toys (more hp, more sight, leading the shot) hurt only the bot that
// stopped to aim. Behind a toggle like stagger: G on a keyboard, ?aim=free in
// the address.
const settings = { stagger: !/[?&]stagger=0\b/.test(location.search),
                   shake: (() => { try { return ((!CLASSIC && localStorage.getItem('ts-sw-shake')) || localStorage.getItem('ts-shake')) !== '0'; } catch (e) { return true; } })(),
                   planted: !/[?&]aim=free\b/.test(location.search),
                   // A phone or a tablet: where the camera holds the hero (below).
                   touch: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches };
// WHERE THE CAMERA HOLDS HIM, as a share of the screen from the left. On
// touch, further left (review 2, finding 4): planted aim stops him about
// AIM_RANGE short of a toy, and with him held at the middle that toy stood
// under the fire pad - half of all on-screen toy-frames in a careful run on a
// 740x360 phone were more than half covered, the box's soldier all of them.
const CAM_ANCHOR = () => (settings.touch ? 0.3 : 0.5);
// THE CONTROLS IN THE DEVICE'S OWN WORDS (challenge stage D). Every hint
// names the button under the player's hand: "HOLD  SPACE  TO JUMP" on a
// keyboard, "HOLD  ▲  TO JUMP" on touch - a keyboard has no ▲ key, and a
// player looking for one was being told about the touch pads. Which words is
// whichever was pressed last, so a laptop with a touch screen gets the words
// of the thing it is being played with. The splash shows the same choice.
const WORDS = { keys: { left: '←', right: '→', jump: 'SPACE', fire: 'J' },
                pads: { left: '◀', right: '▶', jump: '▲', fire: '●' } };
// On a keyboard, the key actually used: the game reads several for each
// control, and a player firing with Z was told about J (REVIEW-L1-R1,
// finding 5). Until one is pressed, the ones the splash shows.
const input = { touch: settings.touch, keys: { ...WORDS.keys } };
const KEYNAME = { ArrowLeft: '←', KeyA: 'A', ArrowRight: '→', KeyD: 'D', Space: 'SPACE', ArrowUp: '↑', KeyW: 'W',
                  KeyJ: 'J', KeyZ: 'Z', ShiftLeft: 'SHIFT' };
function nameKey(k, code) { if (input.keys[k] !== undefined && KEYNAME[code]) input.keys[k] = KEYNAME[code]; }
const btn = k => (input.touch ? WORDS.pads : input.keys)[k];
// How to climb, in the device's words. A climb is a fresh PRESS of jump to
// grab, then jump HELD to go up: a tap lifts him 13 px and he slides back
// (REVIEW-L1-R7), and jump held from before never grabs at all (REVIEW-L1-R8,
// S1). So every climb hint names both, and the arrow to let go of.
const climbWords = () => settings.stick && input.touch ? 'PUSH THE STICK UP TO CLIMB' : `LET GO OF  ${btn(player && player.facing < 0 ? 'left' : 'right')}  ·  PRESS AND HOLD  ${btn('jump')}  TO CLIMB`;
if (settings.touch) document.documentElement.classList.add('touch-ui');
// THE SPRING (challenge stage B, decision 5). The pop gun is clockwork like
// everything else in the room: SPRING shots, then it is empty, and it winds
// itself back one shot every REWIND_STEP seconds - but only while the fire
// button is UP. Holding fire used to be always right and cost nothing; now
// a player who holds it through a quiet stretch meets the next toy empty.
// 12, not 8 (excitement round 2; Fahad's yes to REVIEW-L1-EXCITEMENT §8.4
// #3): a held trigger runs 1.8 s, not 1.2 s. The rewind rule is unchanged.
let SPRING = 12;
let REWIND_STEP = 0.3;
// The long spring (overhaul): twice the shots and a quicker rewind.
function setSpring(long) { SPRING = long ? 24 : 12; REWIND_STEP = long ? 0.13 : 0.3; if (player) player.spring = SPRING; paintSpring(); }
const RUN_AIM = 200;             // aiming on the run reaches less far than standing still
let QUICK_STAGGER = 0.4;           // shorter than this, the play bot ran into the toy box wall and stayed there
const GROUND_ROW = 15;         // first solid row of the floor, matching build-level.js
// Quiet assist: how many falls in one place before help arrives, how many free
// passes it gives before it stops, and how long the whole thing lasts.
const ASSIST_AFTER = 3, ASSIST_MAX = 3, ASSIST_SECS = 45;
const STUCK_SECS = 10;         // standing still this long earns a reminder
// THE RANGE GAP, closed (CHALLENGE-PLAN.md stage A). The hero's gun reached
// 340px and every toy saw and fired at 200, so he outranged all of them by
// 140px: a player holding fire stopped most toys before they knew he was
// there, and the design review cleared the level without being shot at
// more than once. Now he reaches only a little further than they see.
//
// FIRE_RANGE is capped by THE SCREEN and by THE SPAWN. A toy must never
// fire from outside the frame: running right the hero sits 260px from the
// left edge (the 60px camera lead), and test-challenge.js counts every
// enemy shot against the camera on the frame it is fired, over every bot
// run, rather than trusting that sum. And nothing may shoot you where you
// start: the plan's 240 let the first soldier, whose patrol comes to 237px
// of the spawn centre to centre, shoot a player standing there once the
// grace ran out - test-game.js stands there for 12s and caught it. 230.
//
// AIM_RANGE was tried at 240 as well as 260 (with sight at 240) and the
// sprayer bot did not change by a frame: what lets a player holding fire
// stop toys before they shoot is that the gun is free to hold down, not
// the 20px. That is stage B.
const FIRE_RANGE = 230;
const JINGLE_SECS = 1.7;        // the splash jingle's length: the music starts after it
const RESCUE_TELL = 160;        // px either side of a run-down toy at which the game says what it is
const FIRE_TELL = 1.5;          // seconds a toy is in range, unshot at, before the game says which button fires
const KEY_WIND = 50;            // what a key puts back
// WIND RUNS DOWN (excitement round 8; REVIEW-L1-EXCITEMENT §9.4 Q1), behind
// the pause screen's "Wind runs down" switch. With it on, wind falls DRAIN a
// second while he is up - not on a climb, not sunk in the cushion, or the
// desk becomes a timer - and never below DRAIN_FLOOR, one hit: the drain puts
// him in danger, it never collapses him by itself. KEYS ARE THE ONLY WIND-UP
// (round 10c, Fahad: "the keys should only be the way to wind up"): from
// round 8 to 10b a toy his gun stopped gave wind back (8, 14 close, up to
// 75); it no longer does, and a key's KEY_WIND is all that fills the bar.
// The drain also rests through the respawn's blink, so a flag's half wind is
// 50 when he can next be touched (REVIEW-EX-R8 m3). Off, none of it: the
// level as ex-r7 left it.
const DRAIN = 1, DRAIN_FLOOR = 25;
// THE QUARTER NOTCH (round 10c, Fahad: "add the quarter mark but only for
// level 1 to help a player realize that wind drain occurs and collecting
// keys help to wind up"): a fixed mark on the wind bar at DRAIN_FLOOR, where
// the drain stops, shown while the drain is on and only in level 1. The game
// had no level number; LEVEL_NO is it, and the notch is gated on it.
let LEVEL_NO = 1;
const quarterShown = () => settings.drain === true && LEVEL_NO === 1;
// REASONS TO PLAY WELL (excitement round 10; REVIEW-L1-EXCITEMENT §8 M2 and
// P7). None of it changes play: every bot run is field for field what it was.
// THE CHAIN: a toy stopped within CHAIN_GAP seconds (game time) of the last
// links to it, x2, x3...; shown on the HUD beside the spring and heard as the
// kill's pitch going up a scale. Going down starts it again.
// THE SPLITS: the first touch of each flag shows, for SPLIT_SHOW seconds, in
// the HUD's place for the level's name, the time against the split your best
// time set there. 2.0 s since round 10b (Fahad: "2 seconds"; it was 1.5).
// Green only for a split that is quicker AND has stopped at least as many
// toys by that flag as the best run had (round 10b, Fahad's "yes" to
// REVIEW-EX-R10 §5.3): otherwise a quicker split is plain white, so the
// praise goes to a better run, not just a rushed one.
const CHAIN_GAP = 2.0, SPLIT_SHOW = 2.0;
let splitShown = null;
// THE DRAIN HELD (round 10b, taste call 15: "make it more visible"). The
// drain moves the 92 px bar under a pixel a second, and nothing marked
// where it stops. While the drain has brought him down to DRAIN_FLOOR and
// holds him there, the bar's fill is a steady slate blue. Only the drain's
// own slide turns it on, never a hit that lands on 25; any change of wind,
// a collapse, or the switch off turns it off. Never a pulse, never red: it
// must not read as a hit. Play reads nothing of it.
let drainHeld = false;
let drainOffHeld = false;   // round 12 (S6): held when the drain was switched off
const drainHeldNow = () => drainHeld && settings.drain && !settings.easy && state === 'play' && player.down <= 0 && Math.abs(player.wind - DRAIN_FLOOR) < 1e-6;
// THE RATCHET (stage D). A key winds the bar where you can see it: the bar
// climbs a notch every RATCHET_STEP seconds of game time, with a click and
// a turn of the brass key at its end, instead of jumping. Only the drawing
// is wound up slowly - the wind itself is his the moment he takes the key.
const RATCHET_STEP = 0.06, RATCHET_NOTCH = 10;
const AIM_RANGE = 260;
// A long fall must never move so far in one frame that it skips a floor tile.
// The frame clamp is 0.05s, so 700 covers 35px against 46px of body-plus-tile.
const TERMINAL_VY = 700;
// How far the camera leads you, and how fast it gets there. 60px is a fifth
// of the way to the edge of a 640-wide screen - at RUN = 190 that is a third
// of a second of running bought back, which is the difference between seeing
// a tack and standing on one. The ease is deliberately slower than the
// player: a camera that keeps up exactly is a camera nobody notices moving,
// and one that snaps is a camera everybody notices.
// The retract is an ease, not a clamp. LOOK_MAX made it linear: six frames
// at a flat 13-14 world pixels and then an abrupt drop to 5, which is the
// same 240 screen pixels of swing the clamp was meant to remove plus a
// velocity cliff that was not there before. A clamp cannot fix a whip,
// because the swing is set by the size of the lead and not by the rate.
// What LOOK_BACK buys and what it costs, measured on a turn at a settled
// 60px lead - the trade is monotonic, so there is no value that wins both:
//
//     2.4   16 frames still leading the way you came,  4.8px first frame
//     4     10 frames,                                 8.0px
//     5      7 frames,                                10.0px
//     6      6 frames,                                12.0px
//     7.5    5 frames,                                15.0px
//     10     3 frames,                                20.0px
//
// 7.5 started the retract 50% faster than the clamp did, which put the whip
// the clamp existed to stop back on the first frame. 5 starts no harder than
// the clamp but gives back two frames of the fault look-ahead exists to
// prevent. 6 is one frame off the fastest retract for 12px rather than 15,
// and that is the whole argument for it - do not re-tune it without the
// table, because each of these numbers is somebody's preference and the
// trade is real.
const LOOK = 60, LOOK_EASE = 2.4, LOOK_BACK = 6;

// Both holds are three frames, and they are the same three frames on
// purpose: a kill and a hit are the same size of event to the player's hand,
// and two lengths that round to the same number of frames are one length
// with two names. 0.05 and 0.045 both came out as 3 and nobody could say
// which was meant. Phase 4 scores these frames, so the number is written
// down once, here.
const HOLD = 0.05;
// The one longer hold: the carousel's seventh hit (excitement round 11b), the
// end of the level's last fight. 15 frames, where every kill and every hurt is
// 3: a big hit stops time longer.
const HOLD_FINISH = 0.25;

// How long a rusty soldier winds himself before he fires: 21 ticks.
//
// WHAT THE WINDOW BUYS. Three versions of this comment have been wrong in
// three different ways - "67 pixels of running room" (he re-aims at launch,
// so distance travelled is not distance gained), then "cover, a ledge, or
// shooting him first", then "reacting denies the shot at every distance" -
// and the third was written in the round convened to delete the second,
// under the words "measured rather than assumed". So here are the numbers
// with the conditions they were taken under, and nothing else.
//
// HOLDING THE FIRE BUTTON beats him at every range. Pinned at 60, 100, 150
// and 195px with the button simply held down, he dies without getting a
// single shot away in all four cases. He is not an unfair enemy and he is
// not the hard part of this level.
//
// REACTING to the tell is the narrower thing, and it is limited by how far
// the player's bullet has to travel. Reaction measured as ticks between the
// wind starting and the player's first shot leaving:
//
//     reacting at      the shot is denied out to
//        0 ticks            ~175px
//        6 ticks            ~135px
//       12 ticks             ~80px    <- roughly human reaction
//
// against a FIRE_RANGE of 200 - MEASURED THEN, and not re-measured since
// stage A moved FIRE_RANGE to 240 (below). The extra 40px sits in the part
// of the range that already could not be denied. Written as approximations on purpose: phase
// 3's second and third reviews measured this independently and got figures
// a few pixels apart either way, because the answer moves with where the
// player is standing relative to his muzzle. The shape is what matters, and
// both agree on it - inside about 80px the telegraph is something you can
// answer by reacting to it, and beyond that it is something you answer by
// already shooting. Near the edge of his range it cannot be denied at any
// reaction time including zero: ~187px of bullet flight at 470px/s is 24
// ticks against a 21-tick telegraph.
//
// It does not buy cover. The branch below never re-checks `sees` once the
// wind has started, so he fires whatever you put between you. What it DOES
// buy, since stage A, is the chance to leave his line: Fahad chose (Dec 10,
// CHALLENGE-PLAN.md decision 4) that he fires along the bearing he had when
// the wind started rather than re-aiming at launch. Until then he re-aimed
// at your live position on tick 21, and retreating to 330px - well past his
// range - still took an aimed bullet.
//
// The 21 itself is left where round 1 put it: it was tuned against
// arithmetic that did not describe the mechanic, and re-tuning it before
// the mechanic is honest would be guessing twice.
//
// It is also exactly the length of the wind clip in rusty.js (7 poses, 3
// ticks each). That is on purpose and the suite asserts it: a tell whose
// drawing and whose timer disagree is worse than no tell, because the
// player learns the picture and the picture lies.
const WIND = 21 / 60;
// His bullet. It was 165px/s, so it took longer to cross his own range than
// his whole wind-up lasted and anyone moving was already elsewhere. The
// 21-tick telegraph above is left exactly as it was: a faster shot is fair
// BECAUSE the warning is unchanged.
const RUSTY_SHOT = 240;
// THE LATER SOLDIERS' BURST (excitement round 3, REVIEW-L1-EXCITEMENT §8.4
// P5): past the desk, a soldier's wind-up pays out twice - a second
// shot BURST_GAP after the first. A hit between the two cancels the
// second, as a hit cancels the wind. The early soldiers, met while the
// player is still learning the tell, keep the single shot. BURST_FROM is a
// column, 200: since layout C (excitement round 5) the jacks come before
// the chair, and it picks the three soldiers past the desk - the squad's
// two at cols 257 and 263, and the guard at 305 (test-challenge [burst]).
//
// A HIGH-LOW PAIR (round 4, ex-r3's review S1): round 3 fired the second
// 0.2 s behind the first on the same bearing, so a full jump started
// early - the dodge every soldier before col 257 teaches - cleared the
// first and came down into the second: a jump dodged a single shot from
// 30 to 110 px out (the first shot's distance from his centre when the
// jump starts, 5 px steps, at 150 px), and a burst only from 30 to 70.
// Now the second follows 0.1 s behind (24 px, two dots you see as a
// pair) and dips BURST_DIP below the first's bearing (30 px over 150),
// low enough to pass under the feet of a jump that is coming down. The
// jump that dodges one shot dodges the pair: 30 to 110 px at 150 px off,
// at cols 257 and 263 (242 and 248 before layout C), exactly as for one
// shot (test-challenge [burst]).
// 0.07 s and a 24 px dip did the same, but put 58% of the person bot's
// collapses on touch in one 20-col window (round 3's band: 50% at most);
// 0.1 s keeps every round 3 band (EXCITEMENT-REPORT.md, round 4). Standing
// still costs one hit either way: the grace after it swallows the second.
const BURST_FROM = 200 * TILE, BURST_GAP = 0.1, BURST_DIP = 0.2;

// How long the wind-up mouse coils before it launches: 18 ticks.
//
// It used to have NO telegraph of any kind. `const charging = sees &&
// Math.abs(dx) < 200` and then it moved, so it went from 55px/s to 150px/s
// on the frame it saw you, with no drawing in between and nothing in the
// world to react to. That is the rusty soldier's original fault in its
// purest form - worse, in fact, because his bullet at least travelled.
//
// Eighteen rather than the soldier's twenty-one because the threats are
// shaped differently. His bullet crosses any distance inside his range in
// about three ticks, so the whole of the player's window has to be in the
// wind-up. The mouse still has to carry its own body to you afterwards, so
// the window is the gather PLUS the travel: at 150px/s it needs 12 ticks to
// cross 30px and 40 to cross 100. Eighteen ticks is 300ms against roughly
// 200ms of human reaction, before any of that travel is counted.
//
// It is also exactly the length of the gather clip in mouse.js (6 poses, 3
// ticks each), and test-mouse.js asserts the two are equal, because they
// live one typed number apart in two files.
const GATHER = 18 / 60;
// How long it stays committed once it launches, and how long it is helpless
// afterwards. A telegraphed charge the mouse can abort is not telegraphed:
// the player reads the coil, moves, and the mouse simply does not go, which
// teaches them that the tell means nothing. Committing also creates the
// over-run, which is where the player gets the free hit - a tell that makes
// an enemy readable without making it answerable has only moved the problem.
const DASH = 0.55, SPENT = 18 / 60;

// What a toy does when it is doing nothing: its own FIRST clip, asked of the
// character rather than looked up in a table here.
//
// This was `const REST = { t: 'idle', r: 'trot' }` for exactly one commit.
// The table was written to remove the assumption that every character has a
// clip called 'idle' - which broke the moment the mouse arrived, because a
// wind-up mouse that is awake is a wind-up mouse that is moving - and it
// re-armed the same assumption one character ahead with its `|| 'idle'`
// fallback, for a jack that has no entry in it. `Pose.Anim.set` throws on a
// clip that does not exist, so a missing entry is a crash on the frame a toy
// leaves the screen, and no suite compares that table against any
// character's clips. soldier.html already does this the right way.
const restClip = e => (e.anim && e.anim.clips && Object.keys(e.anim.clips)[0]) || 'idle';

// Counting down to zero in floating point does not reach zero, so every
// countdown needs this. Subtracting 1/60 from 0.3 eighteen times leaves
// about 6e-17, which is still greater than zero, so an unguarded timer runs
// ONE TICK LONGER than the number written beside it.
//
// This is the third time this project has been bitten by that tail. Phase 2
// found it in `Fx.held` and guarded it, then found it again in the corpse
// tilt and guarded that. The ENEMY timers were never guarded, which means
// the rusty soldier's twenty-one-tick telegraph has been a twenty-two-tick
// telegraph since the day it was built - he holds the last wind pose for an
// extra tick, because the clip has run out and the timer has not.
//
// Worth saying plainly, because it went through three independent reviews:
// `test-rusty.js` asserts that the wind clip's length equals WIND, and that
// check compares the DECLARED 21 against the DECLARED 21. Both were right
// and the behaviour was still 22. Measuring the thing itself is the only
// version of this that works, and the suite measures observed ticks now.
//
// NOT for every countdown in the file. `e.knock` is deliberately left
// unguarded: drawEnemy reads it as `e.knock > 0.0333 ? 2 : 1`, so the extra
// tick in its float residue is a third visible frame of the knockback offset,
// not a rounding error. Guarding it would shorten a drawing phase 2 measured
// and settled. If you are tidying, leave that one alone.
const down = (v, dt) => (v - dt <= 1e-9 ? 0 : v - dt);

// The jack's lid knocks for this long before it opens, and its head goes
// back in over this long. Both are asserted against jack.js's clip lengths
// by the suite, because a tell whose drawing and timer disagree teaches the
// player a picture that lies - the soldier's wind-up ran 22 ticks against a
// 21-tick drawing for three rounds and four reviews without anyone noticing,
// because the check compared the declared number against itself.
const JUDDER = 21 / 60;
const RISE   = 21 / 60;
const DROP   = 18 / 60;

// `down()` above is for a timer counting to zero. This is the same bug from
// the other end, for the jack's `e.t`, which counts UP and is compared
// against a clip length.
//
// `e.t > 21/60` after twenty-one additions of 1/60 is FALSE: the sum lands
// a hair under the literal, so the state runs a twenty-second tick and the
// drawing - which has no twenty-second frame - holds its last pose for one
// frame of every single telegraph. Measured on all three of the jack's
// timed states before this existed: judder 22 ticks against 21 declared,
// rise 22 against 21, drop 19 against 18.
//
// That is precisely the fault that made the soldier's wind-up 22 ticks for
// three rounds and four reviews. It survived because `test-rusty.js`
// compared the declared number against itself rather than against the
// running game. The jack's suite counts ticks in the real loop.
const over = (t, lim) => t >= lim - 1e-9;

// A jack that has not opened yet is armoured: bullets skip it, the player's
// auto-aim does not pick it, and walking into it costs nothing. That covers
// the judder as well as the wait, so its whole telegraph happens before it
// can be touched.
//
// What that buys is a guaranteed warning, NOT "distance rather than
// damage". The fifth review measured the latter across thirty-two runs and
// holding the fire button won every one of them: the armour ends 37 ticks
// before the shot (rise 21 + cool 16) and three hits fit inside that. What
// is true is that this is the only toy you are not allowed to kill before
// it has warned you - the soldier can be shot while idle, the mouse
// mid-patrol, this one not until the lid has knocked.
//
// It was three separate `e.state === 'hide'` comparisons in three
// unconnected places. Adding a fourth state in front of them would have
// left the jack shootable through a shut lid in all three, and nothing in
// the suite was looking at any of them.
const sealed = e => (e.kind === 's' && (e.state === 'hide' || e.state === 'judder')) || (e.kind === 'b' && e.phase !== 'fight');

// How much track a toy has left in a given direction. Patrol bounds exist so
// a toy does not walk off a shelf, and a charging toy has to respect them for
// the same reason - but a toy that is already against its bound should not be
// telegraphing a charge along it.
const room = (e, dir) => (dir > 0 ? e.max - e.x : e.x - e.min);

function parseLevel() {
  enemies = []; pickups = []; rescues = []; rollers = [];
  let start = { x: 60, y: 200 }, goal = null;
  const checks = [];
  for (let r = -UPPER; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ch = tileAt(c, r), x = c * TILE, y = r * TILE;
    // Trigger boxes are deliberately tall. A player who hops past the exit or
    // the checkpoint must still set them off - a floor-height box is missed by
    // anyone in the air, which strands them past the exit with no way back.
    // Feet ON the floor under the P, from the body soldier.js gives him. It
    // was y - 6, from when he was shorter, and put his feet 14px into the
    // boards: standing, the physics lifted him out; holding right on the
    // first frame, it shoved him 20px back sideways instead.
    if (ch === 'P') start = { x: x + 2, y: y + TILE - Soldier.box.h };
    else if (ch === 'G') goal = { x: x - 6, y: y - TILE * 3, w: TILE * 2 + 12, h: TILE * 4 };
    // standY: the surface under the flag. A flag on the desk top brings you
    // back on the desk top, not on the floor below it (stage R3a).
    // Its trigger reaches to the top of the world: a running drop off the
    // desk passes high over the flag below it, and was never touched.
    else if (ch === 'C') checks.push({ x: x - TILE / 2, y: WORLD_TOP, w: TILE * 2, h: y + TILE - WORLD_TOP, flagX: x, standY: y + TILE });
    else if (ch === 'k') pickups.push({ x: x + 4, y: y + 4, w: 12, h: 14, taken: false });
    // A loose colour pencil lying across the floor, seen end on: 16 px across.
    else if (ch === 'o') rollers.push({ x0: x + 2, y0: y + TILE - 14, x: x + 2, y: y + TILE - 14, w: 16, h: 14, vx: 0, ph: 0, dir: 1, spin: 0, hue: rollers.length });
    else if (ch === 'R') rescues.push({
      x: x + 2, y: y - 2, w: Rescue.box.w, h: Rescue.box.h, freed: false,
      anim: new Pose.Anim(Rescue.sheet, Rescue.clips, 'slump'),
    });
    else if (ch === 't' || ch === 'r' || ch === 's') enemies.push(mkEnemy(ch, x, y));
  }
  // The map is read row by row, so a checkpoint on a shelf would land earlier
  // in the list than one further along the floor. Progress is judged by index,
  // so sort by position or reaching a high flag can move you backwards.
  checks.sort((a, b) => a.flagX - b.flagX);
  // The toys too, left to right (excitement round 2): read row by row, a
  // toy on a shelf or the desk came before every toy on the floor, and
  // "the first mouse" was the one on the desk, 70 columns on.
  enemies.sort((a, b) => a.x - b.x);
  // The toys that start within GUARD_TILES of the toy box guard it.
  if (goal) for (const e of enemies) e.guard = e.x >= goal.x - GUARD_TILES * TILE;
  const guardXs = enemies.filter(e => e.guard).map(e => e.x);
  for (const e of enemies) if (e.kind === 't') e.burst = e.x >= BURST_FROM;
  arenaX = guardXs.length ? Math.min(...guardXs) - 2 * TILE : Infinity;
  // THE CAROUSEL (round 11): made after the map scan, the guards and arenaX,
  // so they are exactly as with it off, and last in the list.
  bossRun = !!(settings.boss && goal);
  if (bossRun) enemies.push(mkBoss());
  return { start, goal, checks };
}
const GUARD_TILES = 18;
const FLAG_FLOOR = 50;
// Inside the arena the guards see you at any distance (review 2, finding 2):
// a shut jack you had walked past stayed shut 379px behind you, out of its
// sight, and the box never opened.
let arenaX = Infinity;
const guarded = () => enemies.some(e => e.guard && e.alive);

// ---------------------------------------------- THE CAROUSEL BOSS (r11) ----
// ROUND-11-DESIGN.md, behind the `boss` switch. A tabletop tin carousel sleeps
// on the bookcase over the toy box's arena; when the last guard stops it waits
// a beat, wakes, trundles off the end and lands on the floor, and a wind-up
// tin spider runs round it. You hit the SPIDER, seven times, and only while it
// is up and crossing the front, its bead eyes showing. Behind, it hops your
// shot; hidden, there is nothing to hit; either way the shot glances off the
// carousel. It hides on a fixed rhythm with no warning, and throws low webs
// with no warning, faster and more often with each hit; the carousel spins
// faster with each hit and grinds to a stop on the seventh. No life bar, no
// key. Every timer here is a fixed number: the boss draws nothing from
// Math.random, so the other toys' draws are the same with it on.
//
// Off, nothing below is reached: parseLevel makes no boss, and every test
// for one is on `e.kind === 'b'`.
const BOSS = {
  hits: 7,
  // Set B, with the flinch at 0.8 s (the top of its range: the coordinator's
  // ruling on REVIEW-EX-R11 Q-C1). The starting values (2.4 / 2.0 / 1.0,
  // flinch 0.5) failed the fairness floor (0.53 s at 2 hits). Measured with
  // the person bot fixed (F1), set B meets B4's floors as first written; the
  // round 11 log has every pass.
  lap0: 2.0, lapK: 0.9, lapMin: 1.4,       // the spider's lap, s: x0.9 a hit, to 1.4
  up: 2.2, hidden: 1.2,                    // the hide rhythm (worst 4 s window 0.650 s)
  web0: 2.4, webK: 0.25, webMin: 0.9,      // a web every...: 0.25 s sooner a hit, to 0.9
  webV0: 130, webVK: 11, webVMax: 200,     // a web's speed, px/s
  webLife: 3.0, firstWeb: 1.2,
  flinch: 0.8,                             // after a hit, no hit for this long (top of its 0.4-0.8 s range)
  turn0: 2.0, turnK: 0.82,                 // the carousel's turn, s a lap: x0.82 a hit
  quiet: 1.2, wake: 0.6, trundle: 0.8, drop: 0.3, settle: 0.3,   // the arrival
  grind: 1.0,
  hop: 0.3,
  orbit: 21,                               // px from the pole to the spider's middle
};
const bossLap = n => Math.max(BOSS.lapMin, BOSS.lap0 * Math.pow(BOSS.lapK, n));
const bossWebEvery = n => Math.max(BOSS.webMin, BOSS.web0 - BOSS.webK * n);
const bossWebSpeed = n => Math.min(BOSS.webVMax, BOSS.webV0 + BOSS.webVK * n);
const bossTurn = n => BOSS.turn0 * Math.pow(BOSS.turnK, n);
// Set by parseLevel: whether this run has a boss (the switch is read when
// the level starts, R or Play again, not mid-run).
let bossRun = false;
// B2's re-scale (ROUND-11-DESIGN §6, ruled 2026-12-17): with the boss on, both
// ends of the rank's time move later by the careful bot's median desktop fight
// time, wake to stop, rounded up to the second. Measured before the person bot:
// 13.42 s on all six seeds for set B, so 14: 60 and 105.
const BOSS_RANK = 14;
const rankFast = () => RANK_FAST + (bossRun ? BOSS_RANK : 0);
const rankSlow = () => RANK_SLOW + (bossRun ? BOSS_RANK : 0);

function mkBoss() {
  // On top of the bookcase, centred on col 299; it lands on the floor at
  // cols 302.5-305.7. Read off the map, not typed: the top of the bookcase
  // is the first solid tile in col 299.
  let top = 0; while (top < ROWS && !solidTile(tileAt(299, top))) top++;
  const w = Carousel.box.w, h = Carousel.box.h;
  const e = { kind: 'b', w, h, x: 299 * TILE + TILE / 2 - w / 2, y: top * TILE - h, vx: 0, vy: 0, dir: -1,
              hurt: 0, kx: 0, knock: 0, cool: 0, alive: true, guard: true, hp: BOSS.hits, state: 'boss', t: 0,
              phase: 'asleep', pt: 0, hits: 0, up: false, cyc: 0, th: 0, inv: 0, hop: 0, spin: 0, webCool: BOSS.firstWeb,
              stopT: 0, note: 0, min: 0, max: 0, glanced: 0, webs: 0 };
  e.sleepX = e.x; e.sleepY = e.y;
  e.edgeX = 301 * TILE + TILE - w / 2 - 2;          // its middle just past the bookcase's end
  e.landX = Math.round(302.5 * TILE); e.landY = GROUND_ROW * TILE - h;
  return e;
}
// Asleep and arriving it is sealed: no target, bullets glance, touching is free.
const bossOpen = e => e.kind === 'b' && e.phase === 'fight';
const bossFront = e => Math.cos(e.th) > 1e-9;
// Up: out where a shot can find it.
const spiderOut = e => e.up;
// The spider's box (22 x 13) while it is up, or null. Front: on the front of
// the base; behind: on the back of the platform, higher and further.
function spiderBox(e) {
  if (!bossOpen(e) || !spiderOut(e)) return null;
  const front = bossFront(e), sw = Carousel.sbox.w, sh = Carousel.sbox.h;
  const x = Math.round(e.x + e.w / 2 + BOSS.orbit * Math.sin(e.th) - sw / 2);
  const y = front ? e.y + 60 - sh : e.y + 53 - sh;
  return { x, y: y - (e.hop > 0 ? 6 : 0), w: sw, h: sh };
}
// The spider's state `ahead` seconds from now, read from its own timers
// stepped forward without touching them: up or hidden, and where on its lap.
function spiderAhead(e, ahead) {
  let up = e.up, cyc = e.cyc, th = e.th, t = ahead;
  const lap = bossLap(e.hits);
  while (t > 1e-9) {
    const left = (up ? BOSS.up : BOSS.hidden) - cyc;
    if (t < left) { cyc += t; if (up) th += 2 * Math.PI * t / lap; t = 0; }
    else { if (up) th += 2 * Math.PI * left / lap; t -= left; cyc = 0; up = !up; if (up) th = 0; }
  }
  return { up, th };
}
// Where the gun points: where the spider will be when the shot gets there
// (it runs round the base, and a shot takes half a second to cross the
// floor: aimed where it is, every shot passed behind it); the hatch while it
// is hidden - and across a pop-up, since it comes up at the hatch and runs
// on. The pellet's 470 px/s, two passes.
const SHOT_V = 470;
function aimPoint(e) {
  if (e.kind !== 'b') return { x: cx(e), y: cy(e) };
  if (!bossOpen(e)) return { x: e.x + e.w / 2, y: e.y + 54 };
  const sh = Carousel.sbox.h;
  let at = null, fly = 0;
  for (let i = 0; i < 2; i++) {
    const s = spiderAhead(e, fly), front = Math.cos(s.th) > 1e-9;
    at = s.up ? { x: e.x + e.w / 2 + BOSS.orbit * Math.sin(s.th), y: (front ? e.y + 60 : e.y + 53) - sh / 2 } : { x: e.x + e.w / 2, y: e.y + 54 };
    fly = Math.hypot(at.x - cx(player), at.y - cy(player)) / SHOT_V;
  }
  return at;
}
// For the bots' rule R11c, and for the checks: would the spider be up, in
// front and not flinching `ahead` seconds from now?
function spiderOpenAt(e, ahead) {
  if (!bossOpen(e)) return false;
  const s = spiderAhead(e, ahead);
  return s.up && Math.cos(s.th) > 1e-9 && e.inv - ahead <= 1e-9;
}
function bossLand(e) {
  e.x = e.landX; e.y = e.landY; e.phase = 'settle'; e.pt = 0;
  // The landing never hurts: under it, he is moved clear to the nearer side.
  if (player.down <= 0 && hit(player, e)) {
    const left = cx(player) < cx(e);
    player.x = left ? e.x - player.w - 1 : e.x + e.w + 1;
  }
}
function bossFight(e) { e.phase = 'fight'; e.pt = 0; e.up = true; e.cyc = 0; e.th = 0; }
function stepBoss(e, dt) {
  if (!e.alive) {
    // The grind, after the seventh hit: 1.0 s, then still. Harmless.
    if (e.phase === 'grind') {
      e.stopT += dt;
      e.spin += dt / bossTurn(e.hits) * Math.max(0, 1 - e.stopT / BOSS.grind) * (Math.floor(e.stopT * 20) % 2 ? 0.3 : 1);
      if (over(e.stopT, BOSS.grind)) { e.phase = 'still'; e.stopT = BOSS.grind; }
    }
    return;
  }
  if (e.hurt > 0) e.hurt = down(e.hurt, dt);
  const seen = onScreen(e, 40);
  if (e.phase === 'asleep') {
    // The tick it sees the last guard stopped is the first tick of the beat.
    if (enemies.some(o => o !== e && o.guard && o.alive)) return;
    e.phase = 'wait'; e.pt = 0;
  }
  if (e.phase !== 'fight') {
    e.pt += dt;
    // If the camera leaves it mid-arrival, it finishes landed.
    if (!seen && e.phase !== 'wait') { bossLand(e); bossFight(e); return; }
    if (e.phase === 'wait' && over(e.pt, BOSS.quiet)) { e.phase = 'wake'; e.pt = 0; Sfx.bossWake(); }
    else if (e.phase === 'wake') { e.spin += dt / BOSS.turn0; if (over(e.pt, BOSS.wake)) { e.phase = 'trundle'; e.pt = 0; } }
    else if (e.phase === 'trundle') {
      e.spin += dt / BOSS.turn0;
      e.x = e.sleepX + (e.edgeX - e.sleepX) * Math.min(1, e.pt / BOSS.trundle);
      if (over(e.pt, BOSS.trundle)) { e.phase = 'drop'; e.pt = 0; }
    } else if (e.phase === 'drop') {
      e.spin += dt / BOSS.turn0;
      const k = Math.min(1, e.pt / BOSS.drop);
      e.x = e.edgeX + (e.landX - e.edgeX) * k; e.y = e.sleepY + (e.landY - e.sleepY) * k * k;
      if (over(e.pt, BOSS.drop)) { bossLand(e); Sfx.bossLand(); Fx.shake(3, 0.15, 0, 1); }
    } else if (e.phase === 'settle') { e.spin += dt / BOSS.turn0; if (over(e.pt, BOSS.settle)) bossFight(e); }
    return;
  }
  // The fight runs only while it is on screen, as every toy wakes only there.
  if (!seen) return;
  e.inv = down(e.inv, dt); e.hop = down(e.hop, dt);
  const was = Math.floor(e.spin * 4);
  e.spin += dt / bossTurn(e.hits);
  if (Math.floor(e.spin * 4) !== was) Sfx.bossNote(Math.floor(e.spin * 4), e.hits);   // its tune, a step higher a hit (round 11b)
  e.cyc += dt;
  if (e.up) {
    e.th += 2 * Math.PI * dt / bossLap(e.hits);
    if (over(e.cyc, BOSS.up)) { e.up = false; e.cyc = 0; }
  } else if (over(e.cyc, BOSS.hidden)) { e.up = true; e.cyc = 0; e.th = 0; }
  // Webs: one a throw, only while the spider is up and he is in its sight.
  // One that falls due while it is hidden is skipped, not saved for its
  // pop-up, so webs never bunch after a hide (Amendment 1).
  e.webCool = down(e.webCool, dt);
  if (!e.up && e.webCool <= 0) e.webCool = bossWebEvery(e.hits);
  if (e.up && e.webCool <= 0 && player.down <= 0 && grace <= 0 && onScreen(e)) {
    const ax = e.x + e.w / 2, ay = e.y + 52;
    if (Math.abs(cy(player) - ay) < 90 && clearShot(ax, ay, cx(player), cy(player))) {
      fireAt(e, cx(player) - ax, 0, bossWebSpeed(e.hits));
      e.webCool = bossWebEvery(e.hits);
    }
  }
}
// A shot reached the spider in the open: one hit. The seventh stops it.
function bossHit(e) {
  e.hits++; e.hp = BOSS.hits - e.hits; e.inv = BOSS.flinch; e.hurt = 0.065; stats.hits++;
  if (e.hits >= BOSS.hits) {
    // It counts as a toy stopped on that hit, for the kill count, the chain
    // and "every toy"; it gives no wind back (round 10c). No burst, no sparks:
    // it grinds to a stop, and what is left stays, harmless.
    e.alive = false; e.phase = 'grind'; e.stopT = 0; stats.kills++;
    stats.chain = stats.chain > 0 && stats.time - stats.chainAt <= CHAIN_GAP + 1e-9 ? stats.chain + 1 : 1;
    stats.chainAt = stats.time;
    if (stats.chain === 3) stats.chains3++;
    stats.chainBest = Math.max(stats.chainBest, stats.chain);
    ebullets = ebullets.filter(b => !b.web);
    // THE BIG FINISH (round 11b): a long hit-stop, the level music cut, and
    // the tune winding down while it grinds (Sfx.bossGrind), then a beat of
    // silence before the clear jingle may play.
    Sfx.bossGrind(); Music.hush(); Fx.hold(HOLD_FINISH);
  } else Sfx.hitToy();
}

// Work out how far an enemy can walk before it runs out of floor, so patrols
// are derived from the map instead of being typed in by hand.
function patrolBounds(x, y, w, h) {
  const feetRow = Math.floor((y + h + 2) / TILE);
  const standable = c => { const ch = tileAt(c, feetRow); return solidTile(ch) || shelfTile(ch); };
  let a = Math.floor(x / TILE), b = a;
  while (standable(a - 1) && !solidTile(tileAt(a - 1, feetRow - 1))) a--;
  while (standable(b + 1) && !solidTile(tileAt(b + 1, feetRow - 1))) b++;
  return { min: a * TILE, max: b * TILE + TILE - w };
}

function mkEnemy(kind, x, yTop) {
  const base = { kind, x: x + 2, vx: 0, vy: 0, dir: -1, hurt: 0, cool: 1 + Math.random(), alive: true, state: 'hide', t: 0 };
  if (kind === 't') Object.assign(base, {
    w: 16, h: 24, hp: 2, speed: 26, chase: 42,
    // The art rides on the enemy, the way the player's does on `art`. One
    // Anim each rather than one shared: two rusty soldiers on screen
    // marching in lockstep is the cheapest possible way to tell the player
    // they are looking at copies of a thing instead of at two things.
    anim: new Pose.Anim(Rusty.sheet, Rusty.clips, 'idle'),
    wind: 0, fired: 0,
    // Which clip fireAt should put him in before it reads his muzzle. Named
    // here because only this character knows that its firing drawing is
    // called 'shoot' - see fireAt for what guessing it cost.
    fireClip: 'shoot',
  });
  if (kind === 'r') Object.assign(base, {
    w: 20, h: 12, hp: 1, speed: 55, chase: 150,
    anim: new Pose.Anim(Mouse.sheet, Mouse.clips, 'trot'),
    gather: 0, dash: 0, spent: 0,
  });
  if (kind === 's') Object.assign(base, {
    w: Jack.box.w, h: Jack.box.h, hp: 3, speed: 0, chase: 0,
    anim: new Pose.Anim(Jack.sheet, Jack.clips, 'shut'),
    // Named by the character, the way the soldier's is. The jack's firing
    // drawing really is called 'shoot', but fireAt no longer finds that out
    // by guessing - see the note there for what the guess was about to cost
    // on exactly this character.
    fireClip: 'shoot',
  });
  base.y = yTop + TILE - base.h;              // feet exactly on the surface, not sunk into it
  Object.assign(base, patrolBounds(base.x, base.y, base.w, base.h));
  return base;
}

function reset() {
  Music.unhush();                                   // the carousel's cut-out lasts until the level begins again (round 11b)
  const L = parseLevel();
  spawn = { start: L.start, goal: L.goal, checks: L.checks, at: -1, wind: 100 };
  // The art owns the character's size: soldier.js is where he is drawn and
  // where his dimensions are decided, and the physics asks it rather than
  // keeping a second copy that can drift out of step with the drawing.
  player = { x: L.start.x, y: L.start.y, w: Soldier.box.w, h: Soldier.box.h, vx: 0, vy: 0, onGround: false, facing: 1, rideT: 0, rollHeld: false, thrown: false, throwVx: 0,
             wind: 100, invuln: 0, fresh: 0, cool: 0, spread: 0, down: 0, stagger: 0, coyote: 0, jumpBuf: 0,
             spring: SPRING, rewind: 0, dry: false, dryFor: 0, glint: 0,
             lastGroundX: null, lastGroundY: null, bestX: L.start.x, stuck: 0,
             rightWas: false, leftWas: false, tapDir: 0, tapAgo: 9, jumpAgo: 9, wade: 0, wadeDir: 0, strain: 0 };
  Object.assign(cable, { amp: 0, phase: 0, c: -1 });
  Object.assign(sink, { k: 0, k0: 0, t: 0, on: false });
  bullets = []; ebullets = []; corpses = [];
  cam = { x: Math.max(0, Math.min(WORLD_W - View.w, L.start.x - View.w / 2)), look: 0, y: 0, ty: 0 };
  Fx.clear();
  // Debris lands on floorboards and on shelves. Injected rather than
  // imported: fx.js has no idea this game has tiles.
  Fx.solid = (x, y) => {
    const ch = tileAt(Math.floor(x / TILE), Math.floor(y / TILE));
    return solidTile(ch) || shelfTile(ch);
  };
  Over.reset();
  grace = GRACE;
  trouble = { gap: null, x: null, falls: 0, rescues: 0, assist: false, until: 0 };
  hint = null;
  told = {};
  paused = false;                       // a fresh run is not a paused one
  outro = null;
  boxLid.slide = 0;
  ratchet.shown = -1; ratchet.next = 0; ratchet.armed = false;
  // aimed / aimedHits are what the clear screen's accuracy is made of: only
  // shots fired with a toy in range count, and a shot counts as a hit once
  // however many of its pellets land. shots / hits stay as they were.
  stats = { shots: 0, hits: 0, aimed: 0, aimedHits: 0, kills: 0, rescued: 0, deaths: 0, rescues: 0, time: 0, drained: 0, wound: 0,
            chain: 0, chainAt: -99, chains3: 0, chainBest: 0, splits: [], splitToys: [] };
  splitShown = null; drainHeld = false; drainOffHeld = false;
  // The art block is state too, and it used to outlive this. See ART_CLEAR.
  Object.assign(art, ART_CLEAR);
  if (art.anim) art.anim.set('idle', true);
  state = 'play';
  if (againBtn) againBtn.style.display = 'none';
  document.querySelectorAll('.touch').forEach(t => t.classList.remove('away'));
}

// -------------------------------------------------------------- helpers ----
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const cx = o => o.x + o.w / 2, cy = o => o.y + o.h / 2;

function clearShot(ax, ay, bx, by) {
  const n = Math.max(4, Math.ceil(Math.hypot(bx - ax, by - ay) / 8));
  for (let i = 1; i < n; i++) { const t = i / n; if (blocksShot(ax + (bx - ax) * t, ay + (by - ay) * t)) return false; }
  return true;
}

// Auto-aim: the player holds one button, the game points the gun. Nearest
// living toy ahead of you, with a clear line to it.
// The toy the gun would point at, or null. Split out of aimAt so that the
// challenge bots in test-challenge.js stop for exactly the toys the gun can
// hit, rather than for a second opinion about which ones those are.
// On screen, in both axes - the screen as the camera holds it this frame.
const onScreen = (o, m = 0) => o.x + o.w >= cam.x - m && o.x <= cam.x + View.w + m && o.y + o.h >= cam.y + View.top - m && o.y <= cam.y + View.top + View.h + m;
function aimTarget(range = AIM_RANGE) {
  let best = null, bestD = 1e9;
  for (const e of enemies) {
    if (!e.alive || sealed(e)) continue;
    // Only at a toy on screen (stage R3a): from a climb or the desk top the
    // gun could otherwise lock onto a toy below the bottom of the frame.
    if (!onScreen(e)) continue;
    // At the toy's middle; at the carousel, its spider (or the hatch it hides in).
    const at = aimPoint(e);
    const dx = at.x - cx(player), dy = at.y - cy(player), d = Math.hypot(dx, dy);
    if (d > range) continue;
    if (Math.sign(dx) !== player.facing && Math.abs(dx) > 30 && !(!CLASSIC && Over.fight.on)) continue;     // shut in: he turns on whichever is nearest
    if (!clearShot(cx(player), cy(player) - 2, at.x, at.y)) continue;
    if (d < bestD) { bestD = d; best = e; }
  }
  return best;
}
function aimAt() {
  // Running (vx set by the stick this frame), the gun points where he faces.
  const best = player.vx && settings.runaim ? aimTarget(RUN_AIM) : settings.planted && player.vx ? null : aimTarget();
  if (!best) return { x: player.facing, y: 0 };
  const at = aimPoint(best);
  const dx = at.x - cx(player), dy = at.y - cy(player), d = Math.hypot(dx, dy) || 1;
  return { x: dx / d, y: dy / d };
}

function shoot() {
  const a = aimAt();
  // Accuracy counts only shots fired with a toy in range (stage B). A shot
  // at nothing used to count as a miss, so the clear screen graded a player
  // for firing at an empty room - which, holding fire, everyone did.
  const shot = { aimed: !!aimTarget(), hit: false };
  if (shot.aimed) stats.aimed++;
  for (const off of (player.spread > 0 ? [-0.17, 0, 0.17] : [0])) {
    const c = Math.cos(off), s = Math.sin(off);
    bullets.push({ x: cx(player), y: cy(player) - 2, w: 5, h: 3,
                   vx: (a.x * c - a.y * s) * 470, vy: (a.x * s + a.y * c) * 470, life: 1.1, shot });
  }
  stats.shots++;
  // One turn of the spring per shot, spread or not: three pellets is one
  // pull of the trigger.
  player.spring--;
  player.cool = player.spread > 0 ? 0.11 : 0.15;
  // At the muzzle, not at the middle of him. soldier.js records where the
  // end of the barrel is while it paints each pose, so the flash sits on
  // the gun through the whole recoil rather than hovering at his chest.
  // shoot() runs in the player block of update(), which is BEFORE
  // moveBody(player, dt) - so player.x here is where he was, and draw()
  // blits the rifle where he now is. Standing still that is nothing; at
  // RUN = 190 it is 3.17px, one frame of running, every shot, for the whole
  // time the player is doing the thing this game is about. Ten screen
  // pixels of flash trailing the gun at 3x.
  // The flash is not placed here. It is REQUESTED here and placed by
  // drawPlayer, because drawPlayer is the only place that knows where the
  // rifle actually goes: playerArt chooses the clip during draw(), and the
  // blit is shoved two pixels back while the recoil runs. Placing it here
  // meant two pixels of error on every shot in the game, and six and a half
  // on the first shot of a standing burst - where shoot() read the idle
  // pose and playerArt then picked the raise bridge, a different drawing
  // with a different muzzle. The flash now comes off whichever pose is on
  // screen, by construction, and cannot drift from it again.
  player.flashReq = { ax: a.x, ay: a.y };
  // No camera shake on the shot. One pixel for one frame is a dropped
  // pixel, and it kept the shake live a third of the time the player held
  // fire, so the kill's shove arrived into a camera that was already
  // twitching. The kick the plan asked for is on the character (art.kick).
  Sfx.shoot();
}

// Being hit knocks you back a little. Without it a charging toy can stand on
// top of you and chip you to pieces while you push uselessly into it.
function unwind(amount, fromX = null) {
  if (player.invuln > 0 || player.down > 0) return;
  player.wind -= settings.easy ? amount / 2 : amount;
  player.invuln = 0.9;
  // The spread gun lasts until you are hit (stage B, decision 6), not ten
  // seconds - so keeping the rescue toy's reward is a skill, not a timer.
  player.spread = 0;
  player.climb = false;                 // a hit on a climb makes him let go
  if (settings.stagger) player.stagger = settings.quick ? QUICK_STAGGER : STAGGER_SECS;
  const knock = fromX === null ? 0 : (cx(player) < fromX ? -1 : 1);
  Fx.shake(4, 0.2, knock, 0.35);
  Fx.hold(HOLD);
  Fx.dust(cx(player), cy(player), 6, '#d6b8a2', 1.2);
  Sfx.hurt();
  if (fromX !== null) {
    const away = cx(player) < fromX ? -1 : 1;
    player.x += away * 6;
    // Out of any wall the shove put him in, SIDEWAYS. Left inside one, the
    // vertical pass of resolve() lifted him out the top a tile a frame, and
    // a hero cornered against the back wall by the toy box's guards (stage C)
    // was knocked up onto it and stood there out of the level.
    const vx = player.vx; player.vx = away; resolve(player, true); player.vx = vx;
    player.x = Math.max(0, Math.min(WORLD_W - player.w, player.x));
    player.vy = Math.min(player.vy, -170);
  }
  if (player.wind <= 0) { player.wind = 0; player.down = 1.1; stats.deaths++; stats.chain = 0; }
}

// Quiet assist. Collapse three times in the same spot and the game starts
// helping, without announcing it: a fall into a gap puts you back on the lip
// instead of costing you a life. Holding the jump button gives a fixed hopping
// rhythm, and if that rhythm lands inside a gap it does so every single time -
// a player who does not realise they should let go is otherwise stuck forever.
// Only falling arms the fall-assist. Earning help by being shot and then
// spending it on a gap you never struggled with is not help, it is a handout.
// Which hole is this? Help is tied to one gap rather than to a point on the
// map, so it cannot follow the player to the next gap, or back to an earlier
// one, and a respawn sending them backwards does not reset the count.
function gapOf(x) {
  let c = Math.max(0, Math.min(COLS - 1, Math.floor(x / TILE)));
  while (c > 0 && tileAt(c - 1, GROUND_ROW) !== '#') c--;
  return c;
}

function noteFall(x) {
  const g = gapOf(x);
  if (trouble.gap === g) trouble.falls++;
  else { trouble.gap = g; trouble.x = x; trouble.falls = 1; trouble.rescues = 0; }
  trouble.until = stats.time + ASSIST_SECS;
  if (trouble.falls >= ASSIST_AFTER && !trouble.assist) {
    trouble.assist = true;
    trouble.rescues = 0;
    // The player who needs this most is the one who has not worked out that
    // they must jump. Silent help alone would never tell them.
    // Generic on purpose: the same advice has to cover a gap and a wall.
    // Done when he is over that gap and standing: on the floor past its far
    // edge. (REVIEW-EX-R2 S1: "standing anywhere but in the gap" was true at
    // the respawn spot, and the hint went 1.07 s after it came up.)
    const far = gapEnd(g);
    say(`HOLD  ${btn('jump')}  TO JUMP`, () => player.onGround && player.x >= far);
  }
}

// The x where the gap that starts at column g ends: its first floor column.
function gapEnd(g) {
  let c = g;
  while (c < COLS - 1 && tileAt(c, GROUND_ROW) !== '#') c++;
  return c * TILE;
}

// The last solid ground before wherever you fell off, and the first after it.
function ledgeBefore(x) {
  let c = Math.floor(x / TILE);
  for (let i = 0; i < 40 && c > 0; i++, c--) {
    if (tileAt(c, GROUND_ROW) === '#') return { x: c * TILE + 2, y: GROUND_ROW * TILE - player.h };
  }
  return null;
}
function ledgeAfter(x) {
  let c = Math.ceil(x / TILE);
  for (let i = 0; i < 40 && c < COLS; i++, c++) {
    if (tileAt(c, GROUND_ROW) === '#' && !solidTile(tileAt(c, GROUND_ROW - 1))) {
      return { x: c * TILE + 2, y: GROUND_ROW * TILE - player.h };
    }
  }
  return null;
}

// No game over: you always come back, at the last checkpoint you touched.
// The world keeps whatever state it had - toys you stopped stay stopped, and
// the spread gun you earned stays yours. Dying undoes nothing either way.
function respawn() {
  // A collapse after the carousel's last hit brings the level music back
  // (review 11b N2, the coordinator's ruling): a silent walk back from the
  // flag read as a bug. Only the cut-out is lifted; music the player turned
  // off stays off (resumeMusic checks).
  if (Music.hushed) { Music.unhush(); resumeMusic(); }
  const c = spawn.at >= 0 ? spawn.checks[spawn.at] : null;
  const s = c ? { x: c.flagX + 2, y: c.standY - player.h } : spawn.start;
  // At the wind you had when you touched that checkpoint, not at 100. A
  // collapse used to be a full refill, so falling in was a heal and a
  // checkpoint was a refill station. It costs now.
  // The pencils go back where they lay, or a collapse past the spill would
  // leave you no way over it but through it.
  for (const r of rollers) Object.assign(r, { x: r.x0, y: r.y0, vx: 0, ph: 0, spin: 0 });
  Object.assign(player, { x: s.x, y: s.y, vx: 0, vy: 0, wind: spawn.wind, invuln: 1.2, down: 0, stagger: 0, onRoller: null, thrown: false, rollHeld: false, rideT: 0, wade: 0, strain: 0, tapAgo: 9, jumpAgo: 9,
                         spring: SPRING, rewind: 0, dry: false, dryFor: 0, fresh: 1.2 });
  ebullets.length = 0;
  grace = GRACE; drainHeld = false;
}

// --------------------------------------------------------------- update ----
function update(dt) {
  if (state === 'play') stepBoxLid(dt);
  if (state !== 'play') return;
  if (drainHeld && !drainHeldNow()) drainHeld = false;   // round 10b: off the floor (or down), the held colour goes
  if (drainOffHeld && (Math.abs(player.wind - DRAIN_FLOOR) >= 1e-6 || player.down > 0)) drainOffHeld = false;   // round 12 (S6): the wind moved
  stats.time += dt;
  if (hint && hint.done && hint.until > stats.time + HINT_CLEAR && hint.done()) { hint.until = stats.time + HINT_CLEAR; if (!CLASSIC) More.learned(hint.text); }
  if (grace > 0) grace -= dt;
  let firing = false;
  // The music's lift (audio.js, the layers): a live toy within AIM_RANGE
  // of him this frame (L1), or him inside the toy box's arena (L2). Read by
  // the music on its next bar line; it draws no random numbers and changes
  // nothing in play (and is asked whether the music plays or not: it is a
  // flag, and test-audio.js reads it).
  if (cx(player) >= arenaX) Music.near(2);
  else for (const e of enemies) if (e.alive && !sealed(e) && Math.hypot(cx(e) - cx(player), cy(e) - cy(player)) <= AIM_RANGE) { Music.near(1); break; }

  // ---- player ----
  if (player.down > 0) {
    player.down -= dt;
    if (player.down <= 0) respawn();
  } else {
    // HIT-STAGGER (decided 7 Dec, behind a toggle): for STAGGER_SECS after a
    // hit the controls do nothing - no running, no jumping, no firing. Being
    // hit used to cost wind and nothing else, so running past three
    // soldiers was always cheaper than stopping to shoot them.
    if (player.stagger > 0) player.stagger -= dt;
    const ctl = !(player.stagger > 0);
    const dir = ctl ? (keys.right ? 1 : 0) - (keys.left ? 1 : 0) : 0;
    player.vx = dir * RUN;
    if (dir) player.facing = dir;

    // CLIMBING (stage R3a, decision 6). A FRESH press of jump grabs the
    // climbable his body is on - a held one would grab a desk leg in the
    // middle of a jump over a tack beside it. Holding jump climbs; letting go
    // slides him slowly down (down slides faster on a keyboard); left or
    // right steps off. At the top he steps out onto what it holds up. He
    // cannot fire while he climbs: climbing is a pause between fights.
    const fresh = keys.jump && !player.jumpWas;
    player.jumpWas = keys.jump;
    const run = climbAt(player);
    if (!player.climb && ctl && fresh && run) {
      player.climb = true; player.jumpBuf = 0; player.vx = 0;
      player.x = run.c * TILE + TILE / 2 - player.w / 2;
    }
    // Slid down onto the ground at its foot, he is standing, not climbing.
    if (player.climb && player.onGround && !(ctl && keys.jump)) player.climb = false;
    if (player.climb) {
      if (!run || dir) player.climb = false;
      else {
        player.vx = 0;
        player.vy = ctl && keys.jump ? -CLIMB_UP : (keys.down ? CLIMB_FAST : CLIMB_SLIDE);
        // This frame's move, not last frame's position: on the chair's leg
        // the next run starts right above the rung, and a frame late he is
        // already on it and climbs straight past.
        if (player.vy < 0 && player.y + player.h + player.vy * dt <= run.topY + 1) {
          player.climb = false; player.y = run.topY - player.h; player.vy = -60;
          // ...ON what it holds up. The chair's back leg and the cable run up
          // BESIDE the seat and the desk, not under them: centred on the
          // column he stood on air and fell back down the whole climb
          // (independent review, 2026-12-11). Step him out onto the side
          // that is there to stand on.
          const fr = Math.floor(run.topY / TILE), standOn = ch => solidTile(ch) || shelfTile(ch);
          if (!standOn(tileAt(run.c, fr))) {
            if (standOn(tileAt(run.c + 1, fr))) { player.x = (run.c + 1) * TILE + 1; player.facing = 1; }
            else if (standOn(tileAt(run.c - 1, fr))) { player.x = run.c * TILE - player.w - 1; player.facing = -1; }
          }
          // ...and comes out STANDING: the jump he climbed with is spent, so
          // holding it does not hop him on the spot (the rung, the seat).
          player.climbHeld = true;
        }
      }
    }

    // THE CUSHION. A tap is a fresh press; two of one direction inside TAP2
    // wade him forward; two of jump let the jump below happen.
    const sunk = !player.climb && !player.onRoller && onCushion(player);
    const tapR = ctl && keys.right && !player.rightWas, tapL = ctl && keys.left && !player.leftWas;
    player.rightWas = keys.right; player.leftWas = keys.left;
    player.tapAgo += dt; player.jumpAgo += dt;
    if (tapR || tapL) {
      const d = tapR ? 1 : -1;
      if (sunk && player.tapDir === d && player.tapAgo < TAP2) { player.wade = WADE_SECS; player.wadeDir = d; player.tapAgo = 9; }
      else { player.tapDir = d; player.tapAgo = 0; }
    }
    let softJump = !sunk;
    if (ctl && fresh) {
      if (sunk && player.jumpAgo < TAP2) { softJump = true; player.jumpAgo = 9; }
      else player.jumpAgo = 0;
    }
    if (player.wade > 0) { player.wade -= dt; if (sunk) player.vx = player.wadeDir * WADE; }
    else if (sunk) player.vx = 0;
    player.strain = sunk && (dir || player.wade > 0) ? 0.15 : Math.max(0, player.strain - dt);
    if (sunk && !trouble.toldSoft) { trouble.toldSoft = true; const d = btn(player.facing < 0 ? 'left' : 'right'); say(`SOFT CUSHION!  ${settings.stick && input.touch ? 'FLICK THE STICK' : 'TAP'}  ${d} ${d}  QUICKLY`, () => !onCushion(player)); }

    player.coyote  = player.onGround ? 0.10 : Math.max(0, player.coyote - dt);
    if (!keys.jump) player.climbHeld = player.rollHeld = false;
    // A jump held, or pressed in the air, does not carry through the cushion
    // or a pencil: holding jump and right crossed both without ever meeting
    // them (independent review, 2026-12-11). Sunk, only the two quick presses
    // jump; on a pencil, only a fresh press.
    player.jumpBuf = ctl && keys.jump && !player.climb && !player.climbHeld && !player.rollHeld && (!sunk || softJump) ? 0.12
                   : sunk || player.rollHeld ? 0 : Math.max(0, player.jumpBuf - dt);
    if (!player.climb && player.jumpBuf > 0 && player.coyote > 0) {
      player.vy = -JUMP; player.onGround = false; player.coyote = 0; player.jumpBuf = 0; Sfx.jump();
    }
    // (Not off the springboard: that throw is the ruler's, not his jump.)
    if (!player.climb && !player.sprung && !keys.jump && player.vy < -140) player.vy = -140;
    // ON A PENCIL he balances rather than walks: it rocks him, and a jump is
    // the way off. Told once, after he has been on one ROCK_TELL seconds - not
    // on a touch he is already leaving.
    if (player.onRoller && !player.climb) {
      player.vx = 0; player.rideT += dt;
      if (player.rideT > ROCK_TELL && !trouble.toldRock) { trouble.toldRock = true; say(`IT ROLLS!  PRESS  ${btn('jump')}  TO JUMP OFF`, () => !player.onRoller); }
    } else player.rideT = 0;
    // THROWN BY THE RULER he goes where it throws him, to just past the pins
    // (rulerLanding), whatever he presses on the way.
    if (player.thrown) { player.vx = player.throwVx; player.facing = 1; }

    player.cool -= dt;
    const pulled = ctl && (keys.fire || autoFires());
    firing = pulled && player.cool <= 0 && player.spring > 0 && !player.climb;
    // Grace ends on the first shot. It exists so a new player can find the
    // buttons before anything shoots, and a player who is firing has.
    if (firing) grace = 0;
    // THE SPRING. Empty, a pull gives one dry click, once per pull - a gun
    // that clicks on every frame you hold it is a buzzer. It rewinds only
    // while the button is up, a click at a time, and the key on his back
    // glints on each one. Hold fire on an empty gun and the game says, once,
    // what to do: an empty gun that refuses in silence teaches nothing.
    if (keys.fire && ctl && player.spring <= 0 && !player.dry) { player.dry = true; Sfx.dry(); }
    if (!keys.fire) player.dry = false;
    if (!keys.fire && !pulled && player.spring < SPRING) {
      player.rewind += dt;
      if (player.rewind >= REWIND_STEP) {
        player.rewind -= REWIND_STEP; player.spring++; player.glint = 0.06; Sfx.rewind();
      }
    } else player.rewind = 0;
    player.dryFor = keys.fire && player.spring <= 0 ? player.dryFor + dt : 0;
    if (player.dryFor > 0.6 && !trouble.toldRewind) { trouble.toldRewind = true; say(`LET GO OF  ${btn('fire')}  TO REWIND`, () => player.spring > 0); }
    // THE FIRST SHOT (stage D). Every other control has a hint for the
    // moment it is needed; firing had none, and a player who skipped the
    // splash stood in front of the first toy pressing everything but fire.
    // A toy in range and on screen for 1.5s with no shot fired yet in the
    // run: say which button. Once anything is fired it is never said again.
    if (stats.shots === 0 && !trouble.toldFire) {
      const near = enemies.some(e => e.alive && onScreen(e) && Math.abs(cx(e) - cx(player)) < FIRE_RANGE && Math.abs(cy(e) - cy(player)) < 80);
      trouble.fireWait = near ? (trouble.fireWait || 0) + dt : 0;
      if (trouble.fireWait > FIRE_TELL) { trouble.toldFire = true; say(`PRESS  ${btn('fire')}  TO FIRE`, () => stats.shots > 0); }
    }
    // THE FIRST CLIMB, said when it is met (REVIEW-L1-R6, S1): the leg is
    // the first climb in the game, and the only word on it came after ten
    // seconds stuck - and said "press", when what defeats every new player is
    // the arrow they are holding into the leg, which lets go of a climb on
    // the frame it starts. Said once a run, the first time he stands at a
    // climb, with the release in it.
    if (!told.climb && !player.climb && (player.onGround || player.coyote > 0) && climbAt(player)) {
      told.climb = true; say(climbWords(), () => !!player.climb);
    }
    // THE RUN-DOWN TOY (S2): a still yellow figure on a ruler, among toys that
    // shoot, read as one more of them. Passing it unwound, once a run, the
    // game says what it is.
    if (!told.rescue) {
      const t = rescues.find(r => !r.freed && onScreen(r) && Math.abs(cx(r) - cx(player)) < RESCUE_TELL);
      // "Touch" read as "tap" on a phone, and two yellow things were on the
      // screen for "it" (REVIEW-L1-R7): where it is, and what to do.
      if (t) { told.rescue = true; say('A TOY ON THE RULER HAS RUN DOWN  ·  BUMP INTO IT', () => t.freed); }
    }
    // ROUND 12 (S5): what the rescue gave, and for how long. Dropped if the
    // gun is lost before there is room to say it.
    if (told.spread === 'due') {
      if (player.spread <= 0) told.spread = 'dropped';
      else if (hintFree()) { told.spread = 'said'; say('SPREAD GUN  ·  UNTIL YOU ARE HIT', () => player.spread <= 0); }
    }
    // ROUND 12 (S1): KEYS, the one system the game didn't teach in words
    // (REVIEW-EX-R12 §1; Fahad: level 1 teaches keys). With the drain on, the
    // first time the wind is under half and a key not yet taken is in view.
    if (!told.keys && settings.drain && player.wind < 50 && player.down <= 0 && hintFree() && pickups.some(k => !k.taken && onScreen(k))) {
      told.keys = true;
      const had = pickups.filter(k => k.taken).length;
      say('KEYS WIND YOU UP', () => pickups.filter(k => k.taken).length > had);
    }
    if (player.invuln > 0) player.invuln -= dt;
  }

  if (!player.climb) player.vy = Math.min(player.vy + GRAV * dt, TERMINAL_VY);
  const wasAir = !player.onGround;
  // The pencils rock first, and carry whoever is on one: to and fro about
  // where it lay, starting the way he came; left alone, home and still.
  for (const r of rollers) {
    const x0 = r.x;
    if (player.onRoller === r) {
      if (!r.ridden) {                                   // just landed: rock on from where it is
        r.ridden = true; r.dir = player.facing || 1;
        r.ph = Math.asin(Math.max(-1, Math.min(1, (r.x - r.x0) / (ROCK_RANGE * r.dir))));
      }
      r.ph += dt * 2 * Math.PI / ROCK_SECS;
      r.x = r.x0 + r.dir * ROCK_RANGE * Math.sin(r.ph);
    } else {
      r.ridden = false;
      const d = r.x0 - r.x, step = ROCK_HOME * dt;
      r.x = Math.abs(d) <= step ? r.x0 : r.x + Math.sign(d) * step;
    }
    r.vx = (r.x - x0) / dt;
    r.spin += (r.x - x0) / 7;                            // it rolls: radius 7
    if (player.onRoller === r) player.x += r.x - x0;
  }
  moveBody(player, dt);
  // Standing on a pencil - or stepping up onto one, a 14 px step - and the
  // RULER: landing on its free end throws him SPRING_K times a jump.
  const wasOnRoller = player.onRoller;
  player.onRoller = null;
  if (player.onGround) player.thrown = false;
  if (!player.climb && player.vy >= 0 && player.down <= 0) {
    const feet = player.y + player.h;
    for (const r of rollers) {
      const over = player.x + player.w > r.x + 3 && player.x < r.x + r.w - 3;
      if (over && feet >= r.y - 1 && feet <= r.y + r.h + 1) {
        if (!wasOnRoller) { player.rollHeld = true; player.jumpBuf = 0; }   // he has to let go and press again
        player.y = r.y - player.h; player.vy = 0; player.onGround = true; player.onRoller = r; break;
      }
    }
    // Only going right (review, 2026-12-11): walking back across it, he is
    // not thrown off the desk the way he came.
    const zc = Math.floor(cx(player) / TILE), zr = Math.floor((feet + 1) / TILE);
    if (player.onGround && !player.onRoller && player.facing > 0 && tileAt(zc, zr) === 'z') {
      player.vy = -JUMP * SPRING_K; player.onGround = false; player.coyote = 0; player.sprung = true; Sfx.jump();
      player.thrown = true;
      player.throwVx = Math.max(0, (rulerLanding(zc, zr) - cx(player)) / (2 * JUMP * SPRING_K / GRAV));
      rulerTwang = 0.45;
    }
  }
  if (player.vy >= 0) player.sprung = false;
  rulerTwang = Math.max(0, rulerTwang - dt);
  {
    const run = player.climb ? climbAt(player) : null;
    if (run && run.ch === 'L') {
      Object.assign(cable, { c: run.c, top: run.topY, bot: run.botY });
      cable.amp = Math.min(1, cable.amp + dt * 1.5);
    } else cable.amp = Math.max(0, cable.amp - dt * 0.6);
    cable.phase += dt * Math.PI * 2 / 1.5;
  }
  // The shot leaves AFTER the move, from where the gun will actually be
  // drawn. It used to leave before, so the flash was placed at the pre-move
  // x while draw() blitted the rifle at the post-move one - one frame of
  // running, 3.17px at RUN = 190, on every shot fired in motion. Predicting
  // the move instead would be wrong against a wall, where vx stays at 190
  // and x does not move at all.
  if (firing) shoot();
  if (player.onGround) { player.lastGroundX = player.x; player.lastGroundY = player.y; }
  updateSink(dt);
  // A puff where the boots land, decided here rather than in playerArt,
  // because playerArt runs in draw() and dust is part of the world.
  // onGround is not a steady signal - standing flat it alternates every
  // frame - but one frame of gravity is 25px/s against a LAND_VY of 190,
  // so the flicker can never reach the bar.
  if (!player.onGround) player.fellVy = Math.max(player.fellVy || 0, player.vy);
  else {
    if (wasAir && (player.fellVy || 0) > LAND_VY) {
      // Graded, like the shake already was. Five particles for a hop off a
      // shelf and five for a drop from the top of the room is the same
      // ungraded impact the landing pose is still guilty of.
      const force = Math.min(1.6, player.fellVy / 380);
      const sole = player.y + player.h - 1;
      Fx.scuff(player.x + 4, sole, 3 + Math.round(force * 3), '#e0d6c4', force);
      Fx.scuff(player.x + player.w - 4, sole, 3 + Math.round(force * 3), '#e0d6c4', force);
      // Under about 2px a whole-pixel shake is not subtle, it is absent on
      // most of its frames - so a small landing gets dust and nothing else,
      // and the shake starts where it can be felt. The floor was 1.5, which
      // drew 0, -1, -1, 0: no displacement at all on the first frame, and
      // the only shake in the game that never changed direction.
      Sfx.land(force);
      const amp = player.fellVy / 260;
      if (amp >= 2) Fx.shake(Math.min(2.5, amp), 0.09, 0, 1);
    }
    player.fellVy = 0;
  }

  // Standing still against something, getting nowhere. The assist only knows
  // about falling, so a player who never presses jump is carried politely over
  // every gap and then left facing a stack of blocks with nothing happening.
  // This is the catch-all: if they stop making progress, say the thing again.
  if (player.down <= 0) {
    if (player.x > player.bestX + 4) { player.bestX = player.x; player.stuck = 0; }
    // (It once counted only time on the ground, and since onGround flickers
    // off every other frame while standing, the "ten second" reminder came
    // after twenty. It now counts all time without progress - below.)
    // Not at a guarded toy box: standing there is waiting for the guards,
    // and "hold jump" was the wrong thing to say (review 2, finding 2).
    else if (spawn.goal && hit(player, spawn.goal) && guarded()) player.stuck = 0;
    // Any time without progress, in the air or not, except on a climb: a
    // player hopping on the spot at the foot of the desk, holding jump and
    // never pressing it fresh, is as stuck as one standing (stage R3a).
    else if (!player.climb) player.stuck += dt;
    if (player.stuck > STUCK_SECS) {
      // At the foot of a climb the advice is different: a climb starts on a
      // fresh PRESS of jump (decision 6), and holding it down never will.
      // Standing on a ledge a climb goes on up from, away from it - the rung's
      // far end, the seat past the cable - no jump is the answer: point him
      // back to the climb (REVIEW-DESK-1, finding 7).
      // From where he last stood, not where he is: a player hopping at the
      // seat is in the air most of the time, and from the air no ledge is
      // under him to walk along (REVIEW-DESK-2, finding 1).
      const stood = player.lastGroundY === null ? player : { x: player.lastGroundX, y: player.lastGroundY, w: player.w, h: player.h };
      const back = !onCushion(player) && !player.onRoller && !climbAt(player) ? climbAlong(stood) : null;
      const J = btn('jump'), way = d => btn(d < 0 ? 'left' : 'right'), from = player.bestX;
      // Done when he climbs, or is out of the cushion or off the pencil, or
      // gets two tiles further on than he had.
      const moved = () => !!player.climb || player.bestX > from + 2 * TILE;
      say(onCushion(player) ? `SOFT CUSHION!  ${settings.stick && input.touch ? 'FLICK THE STICK' : 'TAP'}  ${way(player.facing)} ${way(player.facing)}  QUICKLY` : player.onRoller ? `IT ROLLS!  PRESS  ${J}  TO JUMP OFF` : climbAt(player) ? climbWords()
        : back ? (back.ch === 'u' ? `${way(back.dir)}  ONTO THE CUSHION` : `${way(back.dir)}  PRESS AND HOLD  ${J}  ON THE ${back.ch === 'L' ? 'CABLE' : 'LEG'}`) : `HOLD  ${J}  TO JUMP`, moved);
      player.stuck = 0;
    }
    // THE DRAIN (round 8, see DRAIN). What it takes is counted apart from
    // the hits, so "hurt" still means hurt (scorecard-ex.js).
    if (settings.drain && !settings.easy && !player.climb && !onCushion(player) && !(player.fresh > 0) && player.wind > DRAIN_FLOOR) {
      const d = Math.min(DRAIN * dt, player.wind - DRAIN_FLOOR);
      player.wind -= d; stats.drained += d;
      // The drain's own slide reached the floor: the bar says so (round 10b).
      if (Math.abs(player.wind - DRAIN_FLOOR) < 1e-6) drainHeld = true;
    }
    // Counted after the drain reads it, so the frame the blink ends on is
    // still a resting one: 50 at the flag is 50 when he can be touched.
    if (player.fresh > 0) player.fresh -= dt;
  }

  if (player.y > WORLD_H + 20 && player.down <= 0) {
    // the lip you walked off, not wherever you drifted to on the way down
    const from = (player.lastGroundX !== null && Math.abs(player.lastGroundX - player.x) < 200)
      ? player.lastGroundX : player.x;
    let handled = false;
    const sameGap = trouble.assist && trouble.gap === gapOf(player.x);

    if (sameGap && trouble.rescues < ASSIST_MAX) {
      // quiet help: step back onto the edge, keep your key, say nothing
      const ledge = ledgeBefore(from);
      if (ledge) {
        trouble.rescues++; stats.rescues++;
        Object.assign(player, { x: ledge.x, y: ledge.y, vx: 0, vy: 0, invuln: 0.6 });
        ebullets.length = 0; grace = 0.6;
        // keep the clock alive while help is actually being used, or a player
        // who detours for a key comes back to find their passes expired
        trouble.until = stats.time + ASSIST_SECS;
        handled = true;
      }
    } else if (sameGap) {
      // Quiet help has run out and they are still falling in. Rather than
      // letting it become an endless loop, carry them over and say so - the
      // lessons doc's skip button, in the shape this game needs.
      const far = ledgeAfter(player.x + TILE);
      if (far) {
        stats.rescues++;
        Object.assign(player, { x: far.x, y: far.y, vx: 0, vy: 0, invuln: 1.2 });
        ebullets.length = 0; grace = 0.8;
        say('OVER YOU GO');
        trouble = { gap: null, x: null, falls: 0, rescues: 0, assist: false, until: 0 };
        handled = true;
      }
    }

    if (!handled) {
      noteFall(player.x);
      player.wind = 0; player.vy = 0; player.down = 0.4; stats.deaths++; stats.chain = 0; Sfx.hurt();
    }
  }

  // stop helping once they are well past the trouble, or after a while either way
  // Help is scoped to one gap, so there is no distance rule to get wrong - it
  // simply expires if it goes unused.
  if (trouble.gap !== null && stats.time > trouble.until) {
    trouble = { gap: null, x: null, falls: 0, rescues: 0, assist: false, until: 0 };
  }

  // tacks, and the thumb pins on the desk
  if (player.down <= 0 && !player.onRoller) {
    const c = Math.floor(cx(player) / TILE), r = Math.floor((player.y + player.h - 3) / TILE);
    if (tileAt(c, r) === '^') unwind(25);
  }

  // checkpoints (two or three, each before the hard part that follows it)
  for (let i = 0; i < spawn.checks.length; i++) {
    // A flag never holds less than half a wind (review 2, finding 1). It
    // records what you arrived with, so a collapse still costs anyone who
    // came in above 50; but touched on 25 it used to bring you back one hit
    // from collapsing, every time, and a careful bot looped there 45 times.
    if (i > spawn.at && hit(player, spawn.checks[i])) { spawn.at = i; spawn.wind = Math.max(player.wind, FLAG_FLOOR); Sfx.checkpoint(); flagSplit(i); }
  }

  // the exit
  // THE TOY BOX IS EARNED (stage C): it stays shut while any toy guarding
  // it is still going. Walking into a shut box says so, once a run; the
  // lid lifts when the last guard stops.
  if (spawn.goal && player.down <= 0 && hit(player, spawn.goal) && guarded()) {
    if (!trouble.toldGuard) { trouble.toldGuard = true; say('THE TOY BOX IS GUARDED', () => !guarded()); }
  } else if (spawn.goal && player.down <= 0 && hit(player, spawn.goal)) {
    // levelClear, not rescue: rescue() is the rescue toy being wound, and it
    // already plays at the touch below. This line used to call it here too,
    // so the level ended on the same sound as freeing a toy halfway through.
    state = 'clear'; Sfx.levelClear();
    // stars for the level map: cleared, ever without a collapse, all three buttons
    if (!CLASSIC) try { const s = 1 + (stats.deaths === 0 || cleanBefore(readBest()) ? 1 : 0) + ((JSON.parse(localStorage.getItem('ts-buttons-1') || '[]')).length >= 3 ? 1 : 0); localStorage.setItem('ts-bedroom-stars', Math.max(s, +localStorage.getItem('ts-bedroom-stars') || 0)); } catch (e) { /* blocked */ }
    // The sting is the music's full stop; it comes back with the next run
    // (REVIEW-L1-R5, N7).
    Music.stop();
    beginOutro();
    // the pads do nothing on the clear screen; get them out of the way
    document.querySelectorAll('.touch').forEach(t => t.classList.add('away'));
  }

  Over.step(dt);
  // ---- enemies ----
  for (const e of enemies) {
    // The carousel keeps its own clock, culled or not, and grinds on stopped.
    if (e.kind === 'b') { stepBoss(e, dt); continue; }
    if (!e.alive) continue;
    if (e.kind === 'v') { Over.stepBird(e, dt); continue; }
    // Toys wake only when they are on screen, so nothing is already running at
    // you when you arrive, and nothing is fighting you out of sight.
    // ...in BOTH axes (stage R3a): the camera now goes up a desk, and toys on
    // the floor 556 px below must sleep, not patrol and wind unseen.
    if (!onScreen(e, 40)) {
      // Culled, not paused. A jack frozen mid-pop would still be standing up
      // when you came back, spending the surprise it exists for.
      if (e.kind === 's' && e.state !== 'hide') { e.state = 'hide'; e.t = 0; }
      e.hurt = 0; e.kx = 0; e.knock = 0; e.wind = 0; e.fired = 0; e.volley = 0;
      e.gather = 0; e.dash = 0; e.spent = 0;
      // Back to whatever that character calls standing about. This used to
      // say 'idle' for everyone, which threw the moment a second character
      // arrived with its own clip names - the mouse never stands about, it
      // trots. The rest clip is declared by the character, because only the
      // character knows what its resting state is called.
      if (e.anim) e.anim.set(restClip(e), true);
      continue;
    }
    if (e.hurt > 0) e.hurt = down(e.hurt, dt);
    // Two frames of recoil ON THE TOY. A bullet that does not kill is the
    // commonest event in the game and it used to nudge the whole room by
    // one pixel for one frame.
    if (e.knock > 0) { e.knock -= dt; if (e.knock <= 0) e.kx = 0; }
    e.t += dt;
    const dx = cx(player) - cx(e), dy = cy(player) - cy(e);
    const reach = e.guard && cx(player) >= arenaX ? Infinity : FIRE_RANGE;
    const sees = player.down <= 0 && grace <= 0 && Math.abs(dx) < reach && Math.abs(dy) < 90 &&
                 clearShot(cx(e), cy(e), cx(player), cy(player));

    if (e.kind === 's') {
      // jack-in-the-box: hides (and is safe) until you get close, JUDDERS,
      // pops up and fires, then goes back in.
      //
      // Five states, all of them timers this simulation owns, so the
      // drawing never has to infer what the toy is doing. The judder is the
      // tell, and `sealed()` keeps it safe from bullets, from auto-aim and
      // from contact for the whole of it - so the warning always arrives
      // before the player can do anything about the thing giving it. The
      // lid itself is NOT shut through the judder; it knocks to 6 of 7. See
      // `sealed` for what that armour does and does not buy.
      if (e.state === 'hide') {
        // stay shut long enough for the player to see it is shut, and safe
        // `Math.abs(dx) < 220` used to be here as well and it was dead:
        // `sees` already capped at FIRE_RANGE, then 200. It read as a
        // wake-up radius wider than the fire radius, and there is no such
        // thing - a reader would take it for a design decision that the
        // code does not implement. Making it real is a difficulty change
        // and belongs to phase 5.
        if (e.t > 1.6 && sees) { e.state = 'judder'; e.t = 0; Sfx.pop(); }
      } else if (e.state === 'judder') {
        // No `sees` term: once the lid starts knocking it is coming open.
        // A tell that can be called off by stepping behind a chair leg is
        // not a tell, it is a flicker.
        if (over(e.t, JUDDER)) { e.state = 'rise'; e.t = 0; }
      } else if (e.state === 'rise') {
        if (over(e.t, RISE)) { e.state = 'up'; e.t = 0; e.cool = 0.25; }
      } else if (e.state === 'up') {
        // `down()`, not `-= dt`. The 0.25s cool is meant to be 15 ticks and
        // counted 16: fifteen subtractions of 1/60 leave a float residue
        // just above zero, so it takes a sixteenth to go negative. It is the
        // same tail as `over()` on the way up and the same tail that made
        // the soldier's wind-up 22 ticks behind a 21-tick drawing.
        e.cool = down(e.cool, dt);
        if (e.cool <= 0 && sees && onScreen(e)) { fireAt(e, dx, dy, 170); e.cool = 0.75; }
        if (e.t > 2.4) { e.state = 'drop'; e.t = 0; }
      } else if (e.state === 'drop') {
        if (over(e.t, DROP)) { e.state = 'hide'; e.t = 0; }
      }
    } else if (e.kind === 'r') {
      // wind-up mouse: patrols, COILS, launches, and runs out of wind.
      //
      // Four states and they are all timers the simulation owns, so the
      // drawing can read them instead of inferring them from a position
      // delta. Inferring is what phase 3's first round did for the
      // soldier's walk, and it took two rounds to undo.
      if (e.gather > 0) {
        // Coiling. PLANTED: it does not creep forward while it winds. A
        // toy that closes the distance during its own tell is a toy whose
        // tell you cannot stand still and read, which is the lesson the
        // soldier's wind branch is built around. It keeps turning, though -
        // getting past a telegraphed charge is the obvious thing to try.
        e.dir = Math.sign(dx) || e.dir;
        e.gather = down(e.gather, dt);
        if (e.gather <= 0) e.dash = DASH;
      } else if (e.dash > 0) {
        // Committed. No `sees` term and no re-aim once it is moving: it
        // goes where it was pointed on the tick it launched, which is what
        // makes stepping aside work.
        //
        // It is NOT "the opposite of the soldier". Both of them re-aim on
        // every tick of their tell, including the tick they commit on -
        // cross behind either one at tick 8 and it turns and launches at
        // you. What differs is what commitment COSTS: his bullet arrives in
        // about three ticks, so committing costs him nothing the player can
        // use, while the mouse's body takes thirty-three, so committing is
        // the whole of the counterplay. One enemy you outshoot and one you
        // avoid, and the reason is travel time, not aim.
        e.dash = down(e.dash, dt);
        e.x += e.dir * e.chase * dt;
        if (e.dash <= 0) e.spent = SPENT;
      } else if (e.spent > 0) {
        // Run out of wind. This is the player's free hit, and it is the
        // half of the telegraph that makes the other half worth having.
        e.spent = down(e.spent, dt);
      } else if (sees && Math.abs(dx) < 200 && room(e, Math.sign(dx)) > 12) {
        // Only coil if there is track to coil into. Without the room test
        // it stands at the end of its run and plays the whole eighteen-tick
        // tell over and over against the bound, launching for a single tick
        // each time - measured as gather(18) charge(1) spent(17) repeating,
        // which teaches the player that the tell means nothing. A toy on a
        // track that cannot reach you should go back to trotting, not mime
        // a threat it cannot carry out.
        e.gather = GATHER;
      } else {
        e.x += e.dir * e.speed * dt;
      }
      // Hitting the end of its run cuts the charge short rather than
      // letting it grind against the bound for the rest of DASH.
      if (e.x < e.min) { e.x = e.min; e.dir = 1; if (e.dash > 0) { e.dash = 0; e.spent = SPENT; } }
      if (e.x > e.max) { e.x = e.max; e.dir = -1; if (e.dash > 0) { e.dash = 0; e.spent = SPENT; } }
    } else {
      // rusty soldier: patrols, closes in, WINDS HIMSELF, and shoots.
      //
      // He used to fire on the frame he saw you. A ranged attack with no
      // telegraph is not difficulty, it is a dice roll the player is not
      // invited to: there was no information in the world that a shot was
      // coming, so there was nothing to react to and nothing to learn. The
      // wind-up is 21 ticks of warning, and it is the key on his back doing
      // it, so the warning is the toy being a toy rather than a marker
      // bolted to one.
      if (e.volley > 0) {
        // The burst's second shot (BURST_GAP after the first), dipped
        // below the bearing of the first; planted until it goes.
        e.walking = false;
        e.volley = down(e.volley, dt);
        if (e.volley <= 0) {
          if (onScreen(e) && e.volleyAim) { fireAt(e, e.volleyAim.dx, e.volleyAim.dy, RUSTY_SHOT); e.fired = 0.25; }
          e.volleyAim = null;
        }
      } else if (e.wind > 0) {
        e.walking = false;
        // Planted, but still turning. He keeps his feet and loses the chase
        // speed - a toy that walks at you while it winds is a toy whose tell
        // you cannot stand still and read - but his facing has to track you,
        // because twenty-one ticks is sixty-seven pixels and he is sixteen
        // wide: getting past him is the obvious thing to do with a telegraph.
        //
        // Round 1 froze e.dir for the whole wind. fireAt takes live dx/dy for
        // the bullet but muzzleOf takes e.dir for the mark's mirror, so a
        // player who crossed him got a flash eight pixels off his BACK, a
        // bullet through his own body, and a firing pose aimed the other way.
        // The drawing this replaced set e.dir on the frame it fired and could
        // not do that.
        //
        // STAGE A: he is COMMITTED, and now that costs him. He fires along
        // the bearing he had when the wind started (e.aim), not at where you
        // are on tick 21, and he faces that bearing for the whole tell. So
        // the drawing, the muzzle and the bullet still agree - the round 1
        // fault was those three disagreeing - but stepping out of his line
        // during the tell is now a skill, where before he re-aimed at your
        // live position and the window bought nothing but a shot of your own.
        // (A wind started by anything other than the line below - a test
        // setting e.wind directly - takes its bearing on its first tick.)
        const aim = e.aim || (e.aim = { dx, dy });
        e.dir = Math.sign(aim.dx) || e.dir;
        e.wind = down(e.wind, dt);
        if (e.wind <= 0) {
          // Not from off screen. He winds inside his range, and a hero
          // running on covers 67px of the 21 ticks - so test-challenge.js
          // caught three soldiers firing from behind the left edge, at
          // 281-301px, on shots nobody could see leave. If the wind runs
          // out with him outside the picture, the spring pays out with no
          // shot: he wound, and you had gone.
          if (onScreen(e)) {
            fireAt(e, aim.dx, aim.dy, RUSTY_SHOT);
            if (e.burst) { e.volley = BURST_GAP; e.volleyAim = { dx: aim.dx, dy: aim.dy + Math.hypot(aim.dx, aim.dy) * BURST_DIP }; }
          }
          e.aim = null;
          e.cool = 1.5 + Math.random() * 0.7;
          e.fired = 0.25;
        }
      } else if (sees) {
        e.dir = Math.sign(dx) || e.dir;
        const was = e.x;
        e.x = Math.max(e.min, Math.min(e.max, e.x + e.dir * e.chase * dt));
        // Whether his feet are carrying him is a fact about the SIMULATION,
        // so the simulation says so. Round 1 worked it out in draw() by
        // comparing e.x against its own value from the previous frame, which
        // meant that during hit-stop - when update() does not run and e.x
        // cannot change - a marching soldier was classified as standing
        // still. He snapped his legs shut and dropped a pixel for the three
        // frozen frames, which is the one thing a freeze exists to prevent,
        // and his march restarted from frame one after every kill.
        e.walking = Math.abs(e.x - was) > 1e-6;
        e.cool -= dt;
        if (e.cool <= 0) { e.wind = WIND; e.aim = { dx, dy }; }
      } else {
        const was = e.x;
        e.x += e.dir * e.speed * dt;
        if (e.x < e.min) { e.x = e.min; e.dir = 1; }
        if (e.x > e.max) { e.x = e.max; e.dir = -1; }
        e.walking = Math.abs(e.x - was) > 1e-6;
      }
      if (e.fired > 0) e.fired = down(e.fired, dt);
    }
  }

  // ---- bullets ----
  // Where a bullet met a toy, and which way the sparks go. Both spark calls
  // in this loop need this and the sealed one got it wrong twice over in
  // round 5b: it passed `b.x, b.y` raw, so the spark landed in the air in
  // front of the tin - measured at (1280, 234) against a hitbox starting at
  // 1282 - and it passed three arguments to a four-argument function, so
  // `ny` was undefined, `vy` was NaN, and `Fx.piece`'s `o.vy || 0` quietly
  // turned every particle's vertical component into zero. It still DREW,
  // which is why it looked right in a screenshot: a falsy default caught an
  // undefined argument and the effect degraded instead of failing.
  //
  // `dir` is 1 when the bullet goes INTO the toy and -1 when it bounces off
  // armour, which is the only difference between the two calls.
  const impact = (b, e, dir) => {
    const d = Math.hypot(b.vx, b.vy) || 1;
    return {
      x:  Math.max(e.x, Math.min(e.x + e.w, b.x + b.w / 2)),
      y:  Math.max(e.y, Math.min(e.y + e.h, b.y + b.h / 2)),
      nx: dir * b.vx / d,
      ny: dir * b.vy / d,
    };
  };
  for (const b of bullets) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (b.life <= 0) continue;
    for (const e of enemies) {
      if (!e.alive || b.life <= 0) continue;
      if (e.kind === 'b') {
        // THE CAROUSEL (round 11). Sealed, a shot glances off and goes on, as
        // off the jack's lid. In the fight, a shot that meets the spider in
        // the open is a hit; one that meets it behind makes it hop, and
        // passes under; everything else glances off the carousel's middle
        // with a tink, and stops there.
        if (!hit(b, e)) continue;
        if (!bossOpen(e)) { const s = impact(b, e, -1); Fx.spark(s.x, s.y, s.nx, s.ny); continue; }
        const sb = spiderBox(e);
        if (sb && hit(b, sb)) {
          if (bossFront(e) && e.inv <= 0) {
            b.life = 0;
            if (b.shot && b.shot.aimed && !b.shot.hit) { b.shot.hit = true; stats.aimedHits++; }
            const s = impact(b, sb, 1); Fx.spark(s.x, s.y, s.nx, s.ny);
            if (e.hits < BOSS.hits - 1) Fx.hitFlash(s.x, s.y);
            e.kx = (b.vx > 0 ? 1 : -1) * 2; e.knock = 0.05;
            bossHit(e);
            continue;
          }
          if (!bossFront(e) && e.hop <= 0) e.hop = BOSS.hop;
        }
        // The middle stops a shot - but not, while the spider can be hit, at
        // its height: it runs in FRONT of the pole there, so a shot at it
        // passes in front of the pole too (from either side, the far half of
        // its front crossing was shielded by the pole behind it).
        const open = sb && bossFront(e) && e.inv <= 0;
        const core = { x: e.x + 20, y: e.y, w: 24, h: open ? sb.y - e.y : e.h };
        if (hit(b, core)) { b.life = 0; e.glanced++; const s = impact(b, core, -1); Fx.spark(s.x, s.y, s.nx, s.ny); Sfx.bossTink(); }
        continue;
      }
      if (sealed(e)) {
        // The lid protects it - and now SAYS SO. The character's whole
        // mechanic was invisible: a bullet passing through a sealed jack
        // drew nothing, made no sound and was not even consumed, so a
        // player holding the trigger through the telegraph got no signal
        // that they were wasting their shots on a closed box. A spark off
        // the lid is the cheapest honest feedback available, and phase 4
        // owns the sound that should go with it.
        //
        // The bullet is NOT consumed, deliberately: being denied is the
        // message, and eating the shot as well would punish a reasonable
        // mistake twice.
        if (hit(b, e)) { const s = impact(b, e, -1); Fx.spark(s.x, s.y, s.nx, s.ny); }
        continue;
      }
      if (hit(b, e)) {
        // Four frames. Eight was long enough that the eye stopped reading
        // the white bands as light and started reading them as markings -
        // and since they land exactly on the highlight rows, they read as
        // tape across the toy's cap and chest. A rusty soldier has 2hp, so
        // a third of the visible life of a dying toy was spent striped.
        b.life = 0; e.hp--; e.hurt = CLASSIC ? 0.065 : 0.13; stats.hits++;
        Over.struck(e, Math.sign(b.vx) || 1);
        if (b.shot && b.shot.aimed && !b.shot.hit) { b.shot.hit = true; stats.aimedHits++; }
        // The lethal hit is kill()'s to voice. Both on the same frame was two
        // struck tins a fifth apart, which is a chord, not an impact. So the
        // hit is NOT voiced per bullet: two spread pellets on one frame took
        // a 2hp toy to 1hp (hitToy) and then to 0 (killToy), and the chord
        // was back. It is marked here and voiced once after the loop.
        e.struck = true;
        // The wind-up dies with the hit. Round 1 claimed "being shot
        // interrupts it" and only ever changed the CLIP: e.wind read 0.35
        // before the bullet and 0.35 after it, so he fired on the same tick
        // either way, having spent nine of his twenty-one ticks of telegraph
        // playing the stagger and then restarting the wind clip from frame
        // one. The player saw the first frame of a wind-up with nine ticks
        // left on a timer they cannot see, and the shot left on a pose they
        // had learned does not fire. The file two hundred lines up warns
        // about exactly this - "a tell whose drawing and whose timer
        // disagree is worse than no tell" - and round 1 shipped it anyway,
        // because the check that was supposed to catch it read e.anim.name
        // and never read e.wind.
        // ...and so does the burst's second shot (round 3).
        if (e.volley > 0) { e.volley = 0; e.volleyAim = null; }
        if (e.wind > 0) {
          e.wind = 0;
          // And he has to pay for it in TIME, not just in the shot.
          //
          // Zeroing the wind alone was not enough and the way it failed is
          // worth keeping: the enemy loop runs before the bullet loop, so
          // the frame after a hit he fell straight back into the branch that
          // starts a wind-up - and his cooldown was already expired, because
          // that is what let him start the first one. He re-wound on the
          // next frame and fired 22 ticks later, which is a stagger that
          // costs the player a bullet and buys them nothing.
          e.cool = 1 + Math.random() * 0.5;
        }
        // On the tin, not in the air in front of it. b.x is the bullet's
        // LEFT EDGE and it steps 7.6px a frame, so the spark landed at
        // whatever sub-position the overlap test happened to catch.
        const s = impact(b, e, 1);
        Fx.spark(s.x, s.y, s.nx, s.ny);
        // THE HIT FLASH (excitement round 2, REVIEW-L1-EXCITEMENT F1): a hit
        // that does not kill was a spark and the highlights' 4 frames, and
        // two of every three shots on a jack barely registered. A white
        // burst at the strike, 3 frames, over the highlights. Not on a kill:
        // kill() has its own.
        if (e.hp > 0) Fx.hitFlash(s.x, s.y);
        // Three frames, graded: 2px, 1px, 1px. Six frames at a flat 2px
        // read as the toy having MOVED and then snapping back, which is two
        // events where there should be one. `ky` was a timer with a
        // velocity's name, which phase 3 would have tripped over.
        e.kx = (b.vx > 0 ? 1 : -1) * 2; e.knock = 0.05;
        if (e.hp <= 0) kill(e, b.x);
      }
    }
    if (blocksShot(b.x, b.y)) b.life = 0;
  }
  // One sound per toy per frame: a kill if it died (kill() played that), a
  // hit if it is still standing, however many bullets got it.
  for (const e of enemies) if (e.struck) { e.struck = false; if (e.alive) Sfx.hitToy(); }
  bullets = bullets.filter(b => b.life > 0);

  for (const b of ebullets) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (player.down <= 0 && hit(b, player)) { b.life = 0; unwind(25, b.x); }
    if (blocksShot(b.x, b.y)) b.life = 0;
  }
  ebullets = ebullets.filter(b => b.life > 0);

  // ---- touching things ----
  if (player.down <= 0) {
    for (const e of enemies) if (e.alive && !sealed(e) && hit(player, e)) {
      const w = player.wind; unwind(25, cx(e));
      // ROUND 12 (S2): the first time touching the carousel costs wind, say
      // so; touching it empties a full wind in about 3 s. Nothing to follow,
      // so it stands its 4.5 s. The damage is unchanged.
      if (e.kind === 'b' && player.wind < w && !told.carousel && hintFree()) { told.carousel = true; say('KEEP CLEAR OF IT'); }
    }
    for (const p of pickups) if (!p.taken && hit(player, p)) { p.taken = true; player.wind = Math.min(100, player.wind + (settings.easy ? KEY_WIND * 1.5 : KEY_WIND)); Sfx.key(); keyTaken(); Fx.sparkle(p.x + p.w / 2, p.y + p.h / 2); }
    // The gun arrives on the TOUCH, not at the end of the animation. The
    // winding, the spring-up and the salute take 76 ticks between them -
    // measured, by the check in test-rescue.js that was written to catch
    // exactly this, and which caught me writing 96 here - and gating the
    // reward on them would be over a second of the player standing still
    // for a cutscene, which is a different game. The toy thanks you while
    // you are already running.
    for (const t of rescues) if (!t.freed && hit(player, t)) {
      t.freed = true; player.spread = 1; stats.rescued++; Sfx.rescue();
      if (!told.spread) told.spread = 'due';   // ROUND 12 (S5): said once the rescue's own hint has cleared
      t.anim.set('wind', true);
    }
  }

  // ---- what is left of the toys ----
  // It is thrown, it falls, it lands on its side. NOTHING ROTATES: the
  // first version quantised the angle to eighths of a turn and said that
  // kept it on the pixel grid, which is false - only 0 and 90 degrees do,
  // and canvas anti-aliases fillRect under a rotated transform whatever
  // imageSmoothingEnabled says. Measured: the upright toy is 11 colours,
  // the same toy at 22.5 degrees is 241, of which 231 appear once or
  // twice. Three of the five frames of every death in the game were a
  // 26x23 patch of unique blended half-tones, at the exact moment the
  // whole phase is built around, in a game whose art gate was settled on
  // 54 colours and square pixels.
  // It is the fallen drawing from its FIRST frame, not from its landing.
  // Round 2 drew the standing toy while it was in the air, which meant a
  // mouse died by cutting from a soft 67-colour ellipse to a hard-edged
  // 5-colour pixel drawing: the corpse is the crispest picture of that
  // character in the game and the resolution changed at the moment it
  // landed. Visible as a change rather than as a texture, which is worse
  // than the anti-aliasing it replaced. A toy coming apart does not need
  // to stand to attention while it does it.
  for (const c of corpses) {
    if (CLASSIC || !c.down) c.life -= dt;          // a broken toy stays where it fell
    c.flash = Math.max(0, c.flash - dt);
    if (c.down) continue;
    const f = FALLEN[c.kind];
    c.vy += GRAV * dt;
    c.x += c.vx * dt; c.y += c.vy * dt;
    if (c.vy >= 0 && Fx.solid(c.x + f.w / 2, c.y + f.h)) {
      c.y = Math.floor((c.y + f.h) / TILE) * TILE - f.h;
      if (c.bounce > 0 && c.vy > 70) {
        // A bounce only for a body that was actually falling - one killed
        // over a drop. A toy killed standing on the boards is already at
        // rest vertically, and bouncing it there is a 3px hop upward on the
        // frame it dies, which is the levitation this round removed, moved
        // one frame later.
        c.bounce--; c.vy = -c.vy * 0.45; c.vx *= 0.6;
        Fx.scuff(c.x + f.w / 2, c.y + f.h - 1, 4, '#cfc0a8', 0.8);
      } else {
        // It SKIDS. A toy that stops dead on the frame it lands is a toy
        // that was never made of anything, and 81% of the body's life was
        // being spent absolutely motionless - but the answer to that is
        // travel along the boards, not lift off them. Seventeen frames and
        // about eleven pixels, slowing the whole way.
        c.vy = 0;
        if (c.bounce > 0) { c.bounce--; Fx.scuff(c.x + f.w / 2, c.y + f.h - 1, 4, '#cfc0a8', 0.8); }
        c.vx *= 0.84;
        if (Math.abs(c.vx) < 6) {
          c.x = Math.round(c.x); c.vx = 0; c.down = true;
          Fx.scuff(c.x + f.w / 2, c.y + f.h - 1, 3, '#cfc0a8', 0.5);
        }
      }
    }
  }
  corpses = corpses.filter(c => c.life > 0);
  Fx.update(dt);

  // The camera leads you in the direction you are RUNNING, not the
  // direction you are facing: standing still and turning on the spot would
  // otherwise swing 120 pixels of level past you for nothing, and toys wake
  // when they come on screen, so the camera would be waking them.
  // Slow out, fast back. A 0.42s time constant is the right number for
  // EXTENDING a lead - slow extension is what stops the camera feeling
  // nervous - and the wrong one for retracting it. Turning round at a
  // settled lead left the camera pointing the way you came from for 17
  // frames, showing 114px less of where you were now running than no lead
  // at all would have: the exact failure look-ahead was added to prevent,
  // moved from everywhere to every direction change.
  const want = Math.sign(player.vx) * LOOK;
  const wrongWay = want !== 0 && cam.look !== 0 && Math.sign(cam.look) !== Math.sign(want);
  cam.look += (want - cam.look) * Math.min(1, (wrongWay ? LOOK_BACK : LOOK_EASE) * dt);
  cam.x = Math.max(0, Math.min(WORLD_W - View.w, cx(player) + cam.look - View.w * CAM_ANCHOR()));
  // UP AND DOWN (stage R3a). His feet are kept between a line 120 px from
  // the top of the screen and the floor line, 300: on the floor, the camera
  // never moves in y, exactly as before. Up the desk it rises with him.
  // FALLING FAST, it drops ahead of him and holds him 60 px from the top of
  // the screen, unsmoothed, so the most of what is below him - where he will
  // land - is on screen as soon as it can be. Trailing a 556 px drop at the
  // easing rate, the floor came into view as he reached it.
  const feet = player.y + player.h, falling = player.vy > 300 && !player.climb && !player.onGround;
  const high = View.top ? View.top + 90 : 120;
  if (feet < cam.ty + high) cam.ty = feet - high;
  if (feet > cam.ty + 300) cam.ty = feet - 300;
  if (falling) cam.ty = Math.max(cam.ty, feet - (View.top ? View.top + 45 : 60));
  cam.ty = Math.max(WORLD_TOP - View.top, Math.min(0, cam.ty));
  if (falling) cam.y = cam.ty;
  else cam.y += (cam.ty - cam.y) * Math.min(1, 10 * dt);
  if (Math.abs(cam.ty - cam.y) < 0.5) cam.y = cam.ty;
}

// How a toy comes apart. Phase 2's headline: the single biggest missing
// piece in the game was that a killed toy simply stopped being drawn.
//
// Each kind sheds what it is made of - the rusty soldier is tin and paint,
// the mouse is a spring and a tail, the jack is a box and a head on a
// spring - and every one of them sheds exactly ONE cog. A toy that sheds
// twelve cogs is a bag of cogs; a toy that sheds one was a mechanism.
const TIN = {
  t: ['#9a6b4f', '#6d4833', '#bb8a6a', '#c9a98f', '#5f4a39'],
  r: ['#b3abc4', '#6f6882', '#d3cde0', '#241f2c'],
  s: ['#5c6ea8', '#3c4a74', '#8fa0d4', '#d8d2e4', '#c0533f'],
  v: ['#2f6f8a', '#4fa9bd', '#c59a30', '#f3d47e'],
};
function kill(e, fromX) {
  e.alive = false; stats.kills++;
  // The chain (round 10): counted and heard, nothing else.
  stats.chain = stats.chain > 0 && stats.time - stats.chainAt <= CHAIN_GAP + 1e-9 ? stats.chain + 1 : 1;
  stats.chainAt = stats.time;
  if (stats.chain === 3) stats.chains3++;
  stats.chainBest = Math.max(stats.chainBest, stats.chain);
  Sfx.killToy(stats.chain);
  const spawnedAt = Fx.count;
  const x = cx(e), y = cy(e);
  const away = Math.sign(x - (fromX == null ? x - 1 : fromX)) || 1;
  // A toy stopped gives no wind, and so no click or turn of the key on the
  // bar (round 10c, see DRAIN): keys alone wind him.
  // Scaled to the toy. A mouse is 20x12 and a jack is 20x24; the same
  // nine shards read as a shower off one and a shrug off the other.
  const bulk = Math.sqrt(e.w * e.h) / 18;
  // The cream puff was 45% of the burst's ink at the freeze and 57% by frame
  // eight, and it is the highest-contrast thing in the picture against the
  // wallpaper: the kill read as a small explosion with one good idea in it.
  // Fewer pieces, no growth, and spawned ABOVE the body where a puff belongs
  // rather than squarely on the toy's face.
  Fx.dust(x, y - e.h * 0.3, Math.round(6 * bulk), '#d9cbb8', 1.1);
  // Off the rim of the toy, outward. Spawned at the centre, two thirds of
  // the fallen drawing was painted over by its own burst on exactly the
  // three frames hit-stop exists to show.
  Fx.shards(x, y, Math.round(16 * bulk), TIN[e.kind], 1.05, { w: e.w, h: e.h });
  Fx.cog(x - 1, y - 2, away, '#a89156');
  // Every toy sheds its winder. The cog was the only mechanical thing in a
  // death and the rusty soldier - five of the ten toys on this level - shed
  // nothing but the cog, so half the deaths in the game contained nine
  // pixels of clockwork. A key is the loudest thing available for the price.
  Fx.key(x + 1, y - 3, -away, '#c8a85c');
  if (e.kind !== 't') Fx.spring(x - 2, y - 4, -away, '#9aa3b0');
  // Three frames where nothing moves. It is most of what makes shooting
  // feel good and it costs two lines - but it is taken in frame(), not
  // here, so update() keeps running at exactly the rate it always did.
  //
  // And the burst is run forward three frames the instant it is spawned,
  // so the freeze shows debris 25-30px out and hanging in the air rather
  // than 24 particles stacked in a space smaller than one tile. The three
  // frozen frames are the most valuable in the phase; they were being
  // spent hiding the thing they exist to show.
  Fx.preroll(spawnedAt, 4);
  Fx.hold(HOLD);
  Fx.shake(3, 0.12, away, 0.35);
  // A real throw: 70px/s out, 150 up, ordinary gravity - about a quarter
  // of a second in the air and a visible arc. The first version shoved it
  // 34px/s at 0.8 gravity and damped vx every frame it was in contact,
  // so it travelled 1.89 pixels in its whole life: it toppled precisely
  // where it stood.
  // Seated so the fallen footprint starts where the standing one ended:
  // centred on it, feet on the same row. No jump on the frame it dies.
  if (!CLASSIC) More.death(e, away);
  if (e.kind === 'v') { Over.birdFall(e, away); return; }
  const f = FALLEN[e.kind];
  corpses.push({ kind: e.kind, x: e.x + (e.w - f.w) / 2, y: e.y + e.h - f.h,
                 // No lift. A thing that has come apart goes down; if it
                 // should travel, that is horizontal speed, not altitude.
                 // The body used to climb six pixels over its first nine
                 // frames, which read as levitation once it was drawn flat
                 // and as nonsense once it was drawn mid-topple.
                 dir: e.dir, vx: away * 110, vy: 0,
                 down: false, bounce: 1, life: 1.35, tilt: 0.05,
                 // Four frames, and only on the HIGHLIGHTS. A flash says
                 // THIS WAS HIT; a white silhouette says THIS WAS REMOVED,
                 // and for the whole of hit-stop the thing in the middle
                 // of the frame was an unreadable white block.
                 flash: 0.03 });
}

// Where each toy's shot actually comes out. The player's flash is anchored
// to a mark the art system records while it paints each pose; the toys have
// no pose system until phase 3 and do not need one for this. Anchored to the
// centre of the box instead, the soldier's flash came out of his hip, ten
// pixels short of the barrel - and the jack's came out of the BOX, twelve
// pixels below the head that is shooting at you.
function muzzleOf(e) {
  // Off the art, not off a number typed next to it. The hand-written
  // anchors here were 2px out the moment the barrel moved, which is the
  // mistake phase 2 spent three rounds finding on the player's own flash.
  if (e.kind === 't' && e.anim) {
    const m = Rusty.sheet.mark(e.anim.pose(), 'muzzle', e.dir);
    if (m) return { x: e.x + m.x, y: e.y + m.y };
  }
  if (e.kind === 't') return { x: e.x + (e.dir > 0 ? e.w + 6 : -6), y: e.y + 11 };
  if (e.kind === 's') {
    // Off the art, like the soldier's. This was `e.y + 6 - rise * 12` with
    // `rise` recomputed here from e.t - a second copy of the animation,
    // kept in a file that cannot see the drawing, which went stale the
    // moment the head moved. The mouth mark is recorded by the paint
    // function as it paints the grin.
    if (e.anim) {
      const m = Jack.sheet.mark(e.anim.pose(), 'mouth', e.dir);
      if (m) return { x: e.x + m.x, y: e.y + m.y };
    }
    return { x: cx(e), y: e.y + 4 };
  }
  return { x: cx(e), y: cy(e) };
}

function fireAt(e, dx, dy, speed) {
  if (settings.easy) speed *= 0.75;
  // THE CAROUSEL'S WEB (round 11): low only, 16 x 9, sliding along the floor
  // at his feet from the carousel's edge on his side. An ordinary enemy shot
  // (a web costs 25), drawn as a web; no flash and no tell before it.
  if (e.kind === 'b') {
    const s = Math.sign(dx) || 1, W2 = Carousel.web.w, H2 = Carousel.web.h;
    ebullets.push({ x: s > 0 ? e.x + e.w : e.x - W2, y: e.y + e.h - H2, w: W2, h: H2,
                    vx: s * speed, vy: 0, life: BOSS.webLife, web: true });
    e.webs++;
    Sfx.web();
    return;
  }
  const d = Math.hypot(dx, dy) || 1;
  // The firing pose is set HERE, before anything asks where the barrel is.
  //
  // fireAt runs inside update(), one step before draw() picks a pose, so
  // round 1 asked wind3 where the muzzle was while fire1 was the frame
  // actually on screen - 3px out, 9 on a screen, on the object whose
  // position decides whether you lose a quarter of your wind. The mechanism
  // was right (the mark is recorded by the paint function as it draws the
  // barrel) and the frame was wrong, which is phase 2's lesson arriving one
  // layer late.
  //
  // The player's flash solves this by being requested in shoot() and placed
  // in drawPlayer. That cannot work here: the BULLET's position comes off
  // the same mark, and deferring only the flash would put the two of them on
  // different poses. So instead the clip is advanced to its firing frame
  // before the muzzle is read, and the pose that answers the question is the
  // pose that gets drawn. rustyArt sees e.fired and asks for 'shoot' too,
  // and Anim.set returns early when the name has not changed, so this does
  // not restart it.
  //
  // The clip is named by the CHARACTER, in mkEnemy, not guessed here. This
  // read `if (e.anim && e.anim.clips.shoot)` for two rounds, which is a
  // guard that holds by luck: it does nothing today only because the mouse
  // has no clip called 'shoot' and the jack has no `anim` at all - and the
  // jack is put through fireAt on every one of its shots. The moment it got
  // a pose table with a 'shoot' clip in it, this would have started silently
  // forcing that clip from inside update(), on a character whose firing is a
  // lid and a spring rather than a rifle. Three reviews flagged it as armed
  // and waiting for exactly the round that is about to start.
  //
  // An enemy with no fireClip gets no pose change, which is now a decision
  // its character made rather than an accident of what its clips are called.
  if (e.fireClip && e.anim && e.anim.clips[e.fireClip]) e.anim.set(e.fireClip, true);
  // A toy firing at you was the one event in this game with no visual tell
  // at all: a red dot simply appeared in mid-air. Warmer than the player's
  // own flash, so the two are told apart at a glance.
  const m = muzzleOf(e);
  Fx.flash(m.x + dx / d * 3, m.y + dy / d * 3, dx / d, dy / d, '#ffd2b0', '#e3663f');
  // Centred on the spot it is drawn at. The box was stored corner-first and
  // drawn centre-first, so the thing that hurts you sat 2.2px right and
  // 2.1px below the thing you can see - seven screen pixels at 3x, on the
  // one object whose exact position decides whether you lose a quarter of
  // your wind.
  ebullets.push({ x: m.x - 2.5, y: m.y - 2.5, w: 5, h: 5,
                  vx: dx / d * speed, vy: dy / d * speed, life: 2.4 });
}

// Move a box, resolving against solid tiles. Shelves only stop a downward fall.
function moveBody(o, dt) {
  o.x += o.vx * dt;
  resolve(o, true);
  o.x = Math.max(0, Math.min(WORLD_W - o.w, o.x));

  const wasBottom = o.y + o.h;
  o.y += o.vy * dt;
  o.onGround = false;
  resolve(o, false, wasBottom);
}

function resolve(o, horizontal, wasBottom) {
  const c0 = Math.floor(o.x / TILE), c1 = Math.floor((o.x + o.w - 1) / TILE);
  const r0 = Math.floor(o.y / TILE), r1 = Math.floor((o.y + o.h - 1) / TILE);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    const ch = tileAt(c, r);
    const box = { x: c * TILE, y: r * TILE, w: TILE, h: TILE };
    if (solidTile(ch)) {
      if (!hit(o, box)) continue;
      // Only push sideways if we were actually moving sideways. Without this a
      // body that merely overlaps a tile (spawned into it, nudged onto a ledge)
      // gets teleported a whole tile to one side.
      if (horizontal) { if (o.vx === 0) continue; o.x = o.vx > 0 ? box.x - o.w : box.x + TILE; o.vx = 0; }
      else { if (o.vy > 0) { o.y = box.y - o.h; o.onGround = true; } else { o.y = box.y + TILE; } o.vy = 0; }
    } else if (shelfTile(ch) && !horizontal && o.vy > 0) {
      // only land on a shelf you were above a moment ago
      if (wasBottom <= box.y + 2 && hit(o, box)) { o.y = box.y - o.h; o.vy = 0; o.onGround = true; }
    }
  }
}

// ----------------------------------------------------------------- draw ----
// The shake, or none if the player has switched it off.
const NO_SHAKE = { x: 0, y: 0 };
const shakeOffset = () => (settings.shake ? Fx.offset() : NO_SHAKE);
function draw() {
  // Whole pixels. The old shake was fractional, which on a canvas scaled up
  // with image-rendering: pixelated smears every pixel on the screen for as
  // long as it lasts - the one effect that makes the art look worse.
  const k = shakeOffset(), sx = k.x, sy = k.y;
  // the camera's look at the carousel is drawing only: put back before the end
  const camX = cam.x;
  if (!CLASSIC) cam.x += Scenes.pan();
  drawRoom(sy);
  Over.back();
  if (!CLASSIC) Scenes.back();
  ctx.save();
  ctx.translate(-Math.round(cam.x) + sx, -Math.round(cam.y) - View.top + sy);

  drawLamplight();
  drawDeskLamp();
  drawUnderDesk();
  drawChairFar();
  drawTiles();
  drawGlass();
  drawBooks();
  drawRuler();
  drawCables();
  for (const p of pickups) if (!p.taken) drawKey(p);
  for (const r of rollers) drawPencil(r);
  for (const t of rescues) drawRescue(t);
  if (spawn.goal) drawToyBox(spawn.goal);
  spawn.checks.forEach((c, i) => drawFlag(c, i <= spawn.at));
  for (const c of corpses) drawCorpse(c);
  if (!CLASSIC) Scenes.shadows();
  Over.props();
  for (const e of enemies) if (e.alive || e.kind === 'b') drawEnemy(e);
  Over.tells();
  Over.drawGhost();

  // A trail behind it and a hot tip in front. It was a flat 5x3 brick in one
  // colour - the least-drawn object in the game, and the one the player
  // produces six times a second. The box is unchanged: the trail is drawn
  // outside it and hits nothing.
  for (const b of bullets) {
    const bx = Math.round(b.x), by = Math.round(b.y), s = Math.sign(b.vx) || 1;
    ctx.fillStyle = '#8a6a2e';
    ctx.fillRect(s > 0 ? bx - 3 : bx + b.w, by + 1, 3, 1);
    ctx.fillStyle = '#ffd36e';
    ctx.fillRect(bx, by, b.w, b.h);
    ctx.fillStyle = '#fff6d0';
    ctx.fillRect(s > 0 ? bx + b.w - 1 : bx, by + 1, 1, 1);
  }
  ctx.fillStyle = '#ff7a5e';
  for (const b of ebullets) {
    if (b.web) { ctx.drawImage(Carousel.webs[Math.floor(b.x / 6) & 1], Math.round(b.x), Math.round(b.y)); continue; }
    const bx = Math.round(b.x + b.w / 2), by = Math.round(b.y + b.h / 2);
    if (!CLASSIC) { Over.shot(bx, by); continue; }
    ctx.fillRect(bx - 2, by - 1, 5, 3); ctx.fillRect(bx - 1, by - 2, 3, 5);
  }

  {
    const sx = player.climb && cable.c >= 0 && climbAt(player) && climbAt(player).ch === 'L' ? cableSway(player.y + player.h / 2) : 0;
    ctx.save(); ctx.translate(Math.round(sx), 0); clipToBox();
    const shape = Over.heroShape();
    if (shape.sx !== 1 || shape.sy !== 1) { const ax = Math.round(cx(player)), ay = Math.round(player.y + player.h); ctx.translate(ax, ay); ctx.scale(shape.sx, shape.sy); ctx.translate(-ax, -ay); }
    drawPlayer(); ctx.restore();
  }
  // Sunk in the cushion: its near edge in front of his boots. It rises with
  // the sag as he sinks in and goes as he leaves, and it is the cushion's own
  // edge: no higher than the cushion beside it, so it rounds off at the
  // cushion's ends and never stands on the bare seat (REVIEW-DESK-3,
  // finding 1: it came in full in one frame, a square block past the end).
  if (sink.on) {
    const fy = sink.r * TILE, full = Math.round(6 * Math.min(1, sink.k));
    for (let wx = Math.round(player.x) - 3; wx < Math.round(player.x + player.w) + 3; wx++) {
      const lift = cushionLift(wx);
      const s = lift > 0 ? Math.min(full, lift + 1) : 0;
      if (s <= 0) continue;
      ctx.fillStyle = CUSHION.face; ctx.fillRect(wx, fy - s + 1, 1, s);
      ctx.fillStyle = CUSHION.puff; ctx.fillRect(wx, fy - s, 1, Math.min(2, s));
    }
  }
  // Last, so a muzzle flash is in front of the rifle that made it and a
  // spark is in front of the toy it came off.
  Fx.draw(ctx);
  ctx.restore();
  Over.motes();
  More.opening();
  drawHud();
  if (!CLASSIC) Scenes.overlay();
  cam.x = camX;
}

// Bedroom: striped wallpaper, a skirting board, a soft pool of lamplight.
// Both gradients are built once - rebuilding them 60 times a second is waste.
let wallGrad = null, lampGrad = null;
// `sy` is the shake's vertical offset. The wallpaper does not move with it -
// it is the far wall and holding it still is what gives the shake depth - but
// the SKIRTING BOARD sits on the floor and must travel with the floorboards,
// which are painted inside the camera translate. It was painted outside, so
// every vertical shake opened a full-width strip of dark wallpaper between
// the skirting and the floor: three pixels, nine at 3x, on every landing.
// Round 3's shake oscillated and the gap flickered shut on half the frames;
// a monotonic one held it open, which is how this surfaced.
// THE ROOM (ROOM-PLAN.md, stages R1 and R1b) is baked once by room.js into
// three layers the length of the level, and a frame is one drawImage of each.
// The wall's paint holds still through a shake, as the old wallpaper did;
// its skirting board, the furniture and the things on the floor stand on the
// floor and travel with it.
let roomLayers = null;
function roomSlice(layer, f) {
  // Whole pixels, and never past either end of the layer.
  return Math.max(0, Math.min(layer.width - View.w, Math.round(cam.x * f)));
}
function drawRoom(sy = 0) {
  if (!roomLayers) {
    // The desk greybox (stage R3a) is a big thing on screen that is not part
    // of the baked room: its extent goes in with the room's landmarks, so the
    // coverage check counts it.
    let a = COLS, b = -1;
    for (let r = -UPPER; r < 0; r++) for (let c = 0; c < COLS; c++) if (tileAt(c, r) !== '.') { a = Math.min(a, c); b = Math.max(b, c); }
    const play = b >= a ? [{ x0: a * TILE, x1: (b + 1) * TILE, what: 'the desk (greybox)' }] : [];
    roomLayers = Room.build({ W, H, worldW: WORLD_W, floorY: GROUND_ROW * TILE, TILE, play });
  }
  const room = roomLayers;
  // Up the desk the room's layers slide down the screen, each by its own
  // parallax; above them is the same evening paint, plain, as decision 9
  // asks of the wall above the desk.
  if (cam.y < 0) { ctx.fillStyle = '#363b58'; ctx.fillRect(0, 0, View.w, View.h); }   // the wall's paint at its top (room.js)
  room.layers.forEach((L, i) => {
    const x = roomSlice(L.canvas, L.f), dy = Math.round(-cam.y * L.f) - View.top;
    ctx.drawImage(L.canvas, x, 0, View.w, H, 0, dy + (i === 0 ? 0 : sy), View.w, H);
    if (i === 0 && sy) {
      const st = room.skirtTop, sh = GROUND_ROW * TILE - st;
      ctx.drawImage(L.canvas, x, st, View.w, sh, 0, dy + st + sy, View.w, sh);
    }
  });
}

// The lamp hangs over one end of the room, so its pool of light has to stay
// put in the world rather than following the camera about. The open door at
// the start lets the hall's light in across the boards (stage R1).
let doorGrad = null;
function drawLamplight() {
  if (!doorGrad) {
    doorGrad = ctx.createRadialGradient(0, GROUND_ROW * TILE, 10, 0, GROUND_ROW * TILE, 260);
    doorGrad.addColorStop(0, 'rgba(255,207,138,0.22)'); doorGrad.addColorStop(1, 'rgba(255,207,138,0)');
  }
  if (cam.x < 300) { ctx.fillStyle = doorGrad; ctx.fillRect(0, 0, 300, H); }
  const LAMP_X = 34 * TILE;
  if (!lampGrad) {
    lampGrad = ctx.createRadialGradient(0, 40, 10, 0, 40, 320);
    lampGrad.addColorStop(0, 'rgba(255,214,140,0.20)'); lampGrad.addColorStop(1, 'rgba(255,214,140,0)');
  }
  ctx.save();
  ctx.translate(LAMP_X, 0);
  ctx.fillStyle = lampGrad;
  ctx.fillRect(-340, 0, 680, H);
  ctx.restore();
}

// How far the cable is swung out at height y: nothing at its top, where it
// hangs from the desk, most at its bottom end.
function cableSway(y) {
  if (cable.c < 0 || cable.amp <= 0) return 0;
  const k = Math.max(0, Math.min(1, (y - cable.top) / Math.max(1, cable.bot - cable.top)));
  return Math.sin(cable.phase) * 5 * cable.amp * k;
}
// THE CHAIR'S FAR SIDE (Fahad, 2026-12-11: "more depth to the chair"): its
// other two legs and the far edge of its seat, drawn behind the play, up and
// along a little and darker, so the chair is a thing with sides and not a
// cut-out. Found from the seat: the shelf row that holds the cushion.
function drawChairFar() {
  for (let r = -UPPER; r < 0; r++) {
    let a = -1, b = -1;
    for (let c = 0; c < COLS; c++) if (tileAt(c, r) === 'u') { if (a < 0) a = c; b = c; }
    if (a < 0) continue;
    while (shelfTile(tileAt(a - 1, r))) a--;
    while (shelfTile(tileAt(b + 1, r))) b++;
    const seatY = r * TILE, floorY = GROUND_ROW * TILE, dx = 7, dy = -6;
    const x0 = (a - 1) * TILE, x1 = b * TILE;
    if (x1 + TILE < cam.x - 20 || x0 > cam.x + W + 20) return;
    // In the chair's own beech, in shadow: the far side is the near side's
    // twin, seen past it.
    ctx.fillStyle = BEECH.far;
    ctx.fillRect(x0 + 6 + dx, seatY + dy, 10, floorY - seatY);        // far back leg
    ctx.fillRect(x1 + 6 + dx, seatY + dy, 10, floorY - seatY);        // far front leg
    ctx.fillRect(x0 + 6 + dx, seatY + dy, x1 - x0 + 10, 6);           // far edge of the seat
    ctx.fillStyle = BEECH.farLit;
    ctx.fillRect(x0 + 6 + dx, seatY + dy, 2, floorY - seatY); ctx.fillRect(x1 + 6 + dx, seatY + dy, 2, floorY - seatY);
    // the far stretcher, at the near one's height
    for (let rr = r + 1; rr < GROUND_ROW; rr++) if (shelfTile(tileAt(a, rr))) { ctx.fillStyle = BEECH.far; ctx.fillRect(x0 + 6 + dx, rr * TILE + dy, x1 - x0 + 10, 5); break; }
    return;
  }
}
// THE BOOK PILES (Fahad, 2026-12-11: "they look like stairs"). Each run of
// 'K' along a row is one book lying flat, drawn a few pixels off its tiles at
// either end - by a hash of where it is, so it is the same every frame - so
// no edge lines up with the book above. Its top is exactly the tile's top,
// where he stands. Some rows are two thinner books. A book shows its spine
// or its pages to the front, and its top and right side go back into the
// room, as the chair's far legs do.
const BOOK_COVERS = ['#7a3b34', '#3f5a4a', '#5b4a7a', '#8a6a3a', '#45506e', '#6b3a52'];
const bookHash = (a, b) => (Math.imul(a + 7, 73856093) ^ Math.imul(b + 99, 19349663)) >>> 0;
function drawBooks() {
  const c0 = Math.max(0, Math.floor(cam.x / TILE) - 2), c1 = Math.min(COLS - 1, c0 + Math.ceil(W / TILE) + 4);
  for (let r = -UPPER; r < ROWS; r++) for (let c = c0; c <= c1; c++) {
    if (tileAt(c, r) !== 'K' || tileAt(c - 1, r) === 'K') continue;
    let b = c; while (tileAt(b + 1, r) === 'K') b++;
    const h = bookHash(c, r), y = r * TILE;
    const x0 = c * TILE + (h % 7) - 3, x1 = (b + 1) * TILE + ((h >> 3) % 7) - 3;
    const open = tileAt(c, r - 1) !== 'K' || tileAt(b, r - 1) !== 'K';
    // two thin books, or one thick
    const parts = (h >> 6) % 3 === 0 ? [[0, 9, h >> 9], [9, 11, h >> 13]] : [[0, 20, h >> 9]];
    parts.forEach(([dy, th, hh], i) => {
      const sx = i ? ((hh % 5) - 2) : 0;                  // the lower thin book sits a little off the upper
      const a = x0 + sx, w = x1 - x0 - (i ? (hh % 3) : 0);
      const cover = BOOK_COVERS[hh % BOOK_COVERS.length];
      const yy = y + dy;
      if ((hh >> 4) % 2) {
        // the spine: cloth, a band near each end, a title label
        ctx.fillStyle = cover; ctx.fillRect(a, yy, w, th);
        ctx.fillStyle = 'rgba(255,235,200,0.18)'; ctx.fillRect(a, yy, w, 1);
        ctx.fillStyle = '#c9a65a'; ctx.fillRect(a + 4, yy + 2, 1, th - 4); ctx.fillRect(a + w - 5, yy + 2, 1, th - 4);
        if (th > 10) { ctx.fillStyle = '#e8dcc0'; ctx.fillRect(a + Math.floor(w / 2) - 6, yy + Math.floor(th / 2) - 2, 12, 4); }
      } else {
        // the pages: a cover above and below, the paper between
        ctx.fillStyle = cover; ctx.fillRect(a, yy, w, th);
        ctx.fillStyle = '#e9dfc6'; ctx.fillRect(a + 1, yy + 2, w - 3, th - 4);
        ctx.fillStyle = '#c9bea4'; for (let k = yy + 4; k < yy + th - 3; k += 2) ctx.fillRect(a + 1, k, w - 3, 1);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(a, yy + th - 1, w, 1);
      // the right side going back, darker
      ctx.fillStyle = cover; for (let k = 1; k <= 3; k++) ctx.fillRect(a + w - 1 + k, yy - k, 1, th);
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let k = 1; k <= 3; k++) ctx.fillRect(a + w - 1 + k, yy - k, 1, th);
    });
    if (open) {
      // the top cover going back into the room, lit
      const cover = BOOK_COVERS[(h >> 9) % BOOK_COVERS.length];
      for (let k = 1; k <= 3; k++) {
        ctx.fillStyle = cover; ctx.fillRect(x0 + k, y - k, x1 - x0, 1);
        ctx.fillStyle = 'rgba(255,235,200,0.22)'; ctx.fillRect(x0 + k, y - k, x1 - x0, 1);
      }
    }
  }
}
// THE RULER, its free end flush in the desk top: a pale strip with its
// marks, its top going back into the room to the book that holds its other
// end down. After it throws him it twangs: the free end shivers, for
// rulerTwang seconds. Drawn only.
function drawRuler() {
  const c0 = Math.max(0, Math.floor(cam.x / TILE) - 2), c1 = Math.min(COLS - 1, c0 + Math.ceil(W / TILE) + 4);
  for (let r = -UPPER; r < ROWS; r++) for (let c = c0; c <= c1; c++) {
    if (tileAt(c, r) !== 'z' || tileAt(c - 1, r) === 'z') continue;
    let b = c; while (tileAt(b + 1, r) === 'z') b++;
    const x0 = c * TILE, x1 = (b + 1) * TILE, y = r * TILE;
    // the book at the back, pinning its far end
    ctx.fillStyle = '#4a3f66'; ctx.fillRect(x0 - 10, y - 15, 26, 9);
    ctx.fillStyle = '#e9dfc6'; ctx.fillRect(x0 - 9, y - 13, 23, 5);
    ctx.fillStyle = '#5b4a7a'; ctx.fillRect(x0 - 7, y - 17, 26, 3);
    const wob = rulerTwang > 0 ? Math.round(Math.sin(rulerTwang * 60) * 2 * rulerTwang / 0.45) : 0;
    if (wob === 0) {
      // Lying still: whole strips. A pixel column at a time it cost the desk
      // a millisecond a frame (measured 2026-12-11), for a ruler that is
      // still all but half a second after each throw.
      for (let k = 1; k <= 5; k++) { ctx.fillStyle = '#efe6c2'; ctx.fillRect(x0 + k, y - k, x1 - x0, 1); }
      ctx.fillStyle = '#d9cfa4'; ctx.fillRect(x0, y, x1 - x0, 3);
      ctx.fillStyle = '#a89c72'; ctx.fillRect(x0, y + 3, x1 - x0, 1);
      ctx.fillStyle = '#7a6f4e';
      for (let x = x0 + 2; x < x1; x += 4) ctx.fillRect(x + 1, y - 1, 1, (x - x0) % 8 === 2 ? 3 : 2);
      continue;
    }
    for (let x = x0; x < x1; x++) {
      const bend = Math.round(wob * (x - x0) / (x1 - x0));   // the free end moves most
      // its top, going back
      ctx.fillStyle = '#efe6c2'; for (let k = 1; k <= 5; k++) ctx.fillRect(x + k, y - k + bend, 1, 1);
      // its front edge, 3 px of it
      ctx.fillStyle = '#d9cfa4'; ctx.fillRect(x, y + bend, 1, 3);
      ctx.fillStyle = '#a89c72'; ctx.fillRect(x, y + 3 + bend, 1, 1);
      if ((x - x0) % 4 === 2) { ctx.fillStyle = '#7a6f4e'; ctx.fillRect(x + 1, y - 1 + bend, 1, (x - x0) % 8 === 2 ? 3 : 2); }
    }
  }
}
// THE PENCILS: colour pencils lying across the floor, seen end on. The near
// end is painted - the colour, the wood, the lead - and the body goes back
// into the room. The six-sided end, and the lit edges along it, turn as it rolls.
const PENCIL_COLS = [['#a83a3a', '#d06a5e'], ['#3b66b0', '#6f97d6'], ['#7b4aa0', '#a77cc6'], ['#2c8a7e', '#5cb5a8']];
function drawPencil(r) {
  const [body, lit] = PENCIL_COLS[r.hue % PENCIL_COLS.length];
  const cx0 = Math.round(r.x) + 8, cy0 = Math.round(r.y) + 7;
  const hex = (x, y, rad, col) => {
    ctx.fillStyle = col; ctx.beginPath();
    for (let k = 0; k < 6; k++) { const a = r.spin + k * Math.PI / 3; ctx.lineTo(Math.round(x + rad * Math.cos(a)), Math.round(y + rad * Math.sin(a))); }
    ctx.closePath(); ctx.fill();
  };
  // Back along the body LEN steps, into the room, in shadow. (Its sharpened
  // point is at the far end, hidden behind the body from here.) It goes back
  // at 45 degrees and as far as the room's other depths, the books' and the
  // chair's 3-5 px: 22 px back and 16 up, it read as a little ramp to walk up
  // (REVIEW-DESK-1, finding 8), and only the painted end is solid.
  const LEN = 6, back = k => [cx0 + k, cy0 - k];
  const side = '#' + [1, 3, 5].map(i => Math.round(parseInt(body.slice(i, i + 2), 16) * 0.72).toString(16).padStart(2, '0')).join('');
  for (let k = LEN; k >= 1; k--) { const [x, y] = back(k); hex(x, y, 8, side); }
  // the edges that catch the light, turning with it
  for (let k = 0; k < 6; k++) {
    const a = r.spin + k * Math.PI / 3, ey = Math.sin(a);
    if (ey > -0.2) continue;                            // the upper edges only
    const ex = Math.round(cx0 + 8 * Math.cos(a)), ey0 = Math.round(cy0 + 8 * ey);
    ctx.fillStyle = lit; for (let j = 1; j <= LEN; j++) ctx.fillRect(ex + j, ey0 - j, 1, 1);
  }
  // the painted end: colour, wood, lead
  hex(cx0, cy0, 8, body);
  hex(cx0, cy0, 6, '#d8b48a');
  ctx.fillStyle = body; ctx.fillRect(cx0 - 2, cy0 - 2, 4, 4);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(Math.round(r.x) + 2, Math.round(r.y) + r.h, r.w - 4, 1);
}
// ============================================================ stage R3b ===
// THE DESK AND CHAIR, DRAWN (ROOM-PLAN.md, stage R3b). One desk, the one you
// climb, painted a grey-green no toy is; the chair in pale beech. Each object
// lives at one depth: the parts going back into the room (top faces, the
// chair's far side, the lamp at the desk's back edge) are drawn behind him.
const DESK_PAINT = { top: '#bcd0bf', lit: '#a9c0ae', face: '#8ea896', shade: '#6f897a', dark: '#566d60', gap: '#5e776a', knob: '#e4dcc4' };
const BEECH = { top: '#ead7ae', lit: '#e3c998', face: '#d0b07e', field: '#c4a370', shade: '#a98a5d', dark: '#86693f', grain: '#b8975f',
                far: '#6e5a40', farLit: '#7e6a4d' };
const CUSHION = { face: '#a64f5c', puff: '#c06a72', lit: '#d88a8c', pipe: '#7a3743' };
// One tile of the desk: the top (its front edge, and its top going back),
// the drawer pedestal (drawers and knobs, no writing - decision 9), or a leg.
function drawDeskTile(c, r, x, y) {
  const P = DESK_PAINT, isD = ch => ch === 'D' || ch === 'z';
  if (!isD(tileAt(c, r - 1))) {
    // THE TOP: a 20 px slab, its front edge lit, its top 5 px going back
    ctx.fillStyle = P.face; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = P.lit; ctx.fillRect(x, y, TILE, 3);
    ctx.fillStyle = P.shade; ctx.fillRect(x, y + TILE - 4, TILE, 4);
    if (tileAt(c, r) !== 'z') for (let k = 1; k <= 5; k++) { ctx.fillStyle = P.top; ctx.fillRect(x + k, y - k, TILE, 1); }
    if (!isD(tileAt(c - 1, r))) { ctx.fillStyle = P.lit; ctx.fillRect(x, y, 2, TILE); }
    if (!isD(tileAt(c + 1, r))) {                        // its right end, and that end going back
      ctx.fillStyle = P.dark; ctx.fillRect(x + TILE - 2, y, 2, TILE);
      for (let k = 1; k <= 5; k++) { ctx.fillStyle = P.shade; ctx.fillRect(x + TILE - 1 + k, y - k, 1, TILE); }
    }
    return;
  }
  const L = tileAt(c - 1, r) === 'D', R = tileAt(c + 1, r) === 'D';
  if (!L && !R) {
    // A LEG: a square post, lit on the left
    ctx.fillStyle = P.face; ctx.fillRect(x + 3, y, 14, TILE);
    ctx.fillStyle = P.lit; ctx.fillRect(x + 3, y, 2, TILE);
    ctx.fillStyle = P.shade; ctx.fillRect(x + 14, y, 3, TILE);
    if (r === GROUND_ROW - 1) { ctx.fillStyle = P.dark; ctx.fillRect(x + 3, y + TILE - 3, 14, 3); }
    return;
  }
  // THE PEDESTAL: four drawers down it, the gaps between them, a knob on each
  ctx.fillStyle = P.face; ctx.fillRect(x, y, TILE, TILE);
  if (!L) { ctx.fillStyle = P.lit; ctx.fillRect(x, y, 2, TILE); }
  if (!R) { ctx.fillStyle = P.dark; ctx.fillRect(x + TILE - 2, y, 2, TILE); }
  let top = r; while (tileAt(c, top - 1) === 'D' && isD(tileAt(c, top - 2))) top--;   // the pedestal's first row, under the top
  let a = c; while (tileAt(a - 1, r) === 'D') a--;
  let b = c; while (tileAt(b + 1, r) === 'D') b++;
  const k = r - top, DRAWER = 7;
  if (k > 0 && k % DRAWER === 0) {                       // the gap above a drawer
    ctx.fillStyle = P.gap; ctx.fillRect(x + (L ? 0 : 3), y, TILE - (L ? 0 : 3) - (R ? 0 : 3), 2);
    ctx.fillStyle = P.lit; ctx.fillRect(x + (L ? 0 : 3), y + 2, TILE - (L ? 0 : 3) - (R ? 0 : 3), 1);
  }
  if (k % DRAWER === 3 && r < GROUND_ROW - 1) {          // the knob, in the middle of the drawer
    const kx = Math.round((a + b + 1) * TILE / 2);
    if (kx >= x && kx < x + TILE) { ctx.fillStyle = P.dark; ctx.fillRect(kx - 3, y + 8, 7, 5); ctx.fillStyle = P.knob; ctx.fillRect(kx - 3, y + 7, 6, 5); }
    else if (kx === x + TILE) { ctx.fillStyle = P.dark; ctx.fillRect(x + TILE - 3, y + 8, 3, 5); ctx.fillStyle = P.knob; ctx.fillRect(x + TILE - 3, y + 7, 3, 5); }
    else if (kx === x) { ctx.fillStyle = P.knob; ctx.fillRect(x, y + 7, 3, 5); ctx.fillStyle = P.dark; ctx.fillRect(x + 3, y + 8, 1, 5); }
  }
  if (r === GROUND_ROW - 1) { ctx.fillStyle = P.dark; ctx.fillRect(x, y + TILE - 4, TILE, 4); }   // the plinth
}
// The floor under the desk top, between its pedestal and its leg: in the
// desk's shadow, darkest just under the top. One gradient, built once (it
// was 135 strips a column: a frame on the desk cost 1.5 ms against 0.2).
const underGrads = new Map();
function drawUnderDesk() {
  const c0 = Math.max(0, Math.floor(cam.x / TILE) - 1), c1 = Math.min(COLS - 1, c0 + Math.ceil(W / TILE) + 2);
  for (let c = c0; c <= c1; c++) {
    let rt = null;
    for (let r = -UPPER; r < 0; r++) if (tileAt(c, r) === 'D' && tileAt(c, r + 1) === '.') { rt = r; break; }
    if (rt === null) continue;
    const y0 = (rt + 1) * TILE, y1 = GROUND_ROW * TILE, k = y0 + ',' + y1;
    if (!underGrads.has(k)) {
      const g = ctx.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, 'rgba(8,10,20,0.5)'); g.addColorStop(Math.min(1, 0.38 * 135 / ((y1 - y0) / 4)), 'rgba(8,10,20,0.12)'); g.addColorStop(1, 'rgba(8,10,20,0.12)');
      underGrads.set(k, g);
    }
    ctx.fillStyle = underGrads.get(k); ctx.fillRect(c * TILE, y0, TILE, y1 - y0);
  }
}
// THE GLASS OF WATER, upright: a tumbler, the room dim through it, the water
// two-thirds up, a lit rim and a thick base. Drawn whole from its top-left tile.
function drawGlass() {
  const c0 = Math.max(0, Math.floor(cam.x / TILE) - 2), c1 = Math.min(COLS - 1, c0 + Math.ceil(W / TILE) + 4);
  for (let r = -UPPER; r < ROWS; r++) for (let c = c0; c <= c1; c++) {
    if (tileAt(c, r) !== 'g' || tileAt(c - 1, r) === 'g' || tileAt(c, r - 1) === 'g') continue;
    let w = 0; while (tileAt(c + w, r) === 'g') w++;
    let h = 0; while (tileAt(c, r + h) === 'g') h++;
    const x = c * TILE, y = r * TILE, W2 = w * TILE, H2 = h * TILE;
    const water = y + Math.round(H2 * 0.32);
    ctx.fillStyle = '#4f6672'; ctx.fillRect(x + 1, y, W2 - 2, H2);              // the glass, the dim room through it
    ctx.fillStyle = '#467c9c'; ctx.fillRect(x + 2, water, W2 - 4, y + H2 - 5 - water);   // the water
    ctx.fillStyle = '#8fc4dd'; ctx.fillRect(x + 2, water, W2 - 4, 2);           // its surface
    ctx.fillStyle = '#6aa3c2'; ctx.fillRect(x + 4, water + 4, W2 - 10, 1);
    ctx.fillStyle = '#c9dde3'; ctx.fillRect(x, y, 2, H2); ctx.fillRect(x + W2 - 2, y, 2, H2);   // its sides
    ctx.fillStyle = '#e8f4f7'; ctx.fillRect(x + 5, y + 4, 2, H2 - 12);           // a highlight down the front
    ctx.fillStyle = '#e8f4f7'; ctx.fillRect(x + W2 - 8, y + 6, 1, H2 - 16);
    ctx.fillStyle = '#dceef2'; ctx.fillRect(x, y, W2, 3);                        // the rim
    for (let k = 1; k <= 4; k++) { ctx.fillStyle = '#9fb8c1'; ctx.fillRect(x + k, y - k, W2, 1); }   // the rim going back
    ctx.fillStyle = '#a9c3cb'; ctx.fillRect(x, y + H2 - 5, W2, 5);               // the thick base
  }
}
// THE DESK LAMP (decision 12): a straight stem and a drum shade, standing at
// the back of the desk's far end, behind the play - its base, its stem, its
// shade, and its light on the wall and the desk. Its flex runs along the
// desk's back edge to the front corner, where it hangs down to the seat as
// the cable you climb. No jack stands in its light (test-room checks).
// A small one: the camera keeps about 110 px of room above the desk top with
// him on it, so its stem is 56 px and its shade 34 tall - the whole lamp in
// the frame, about 13 cm at the room's scale.
const DESK_LAMP = { col: 221, stem: 56, glow: 170, sw: 58, sh: 34, washX: 720, washY: 420, wash: 0.2 };
let deskLampGrad = null, deskWashGrad = null;
function deskLampAt() {
  // the desk top's row, read off the map at the lamp's column
  let rt = null; for (let r = -UPPER; r < 0; r++) if (tileAt(DESK_LAMP.col, r) === 'D') { rt = r; break; }
  if (rt === null) return null;
  const x = DESK_LAMP.col * TILE + 10 + 7, base = rt * TILE - 6;
  return { x, base, shadeB: base - DESK_LAMP.stem, rt };
}
function drawDeskLamp() {
  const L = deskLampAt(); if (!L) return;
  if (L.x + DESK_LAMP.washX < cam.x || L.x - DESK_LAMP.washX > cam.x + W) return;
  if (!deskLampGrad) {
    deskLampGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, DESK_LAMP.glow);
    deskLampGrad.addColorStop(0, 'rgba(255,214,140,0.28)'); deskLampGrad.addColorStop(1, 'rgba(255,214,140,0)');
  }
  // ...and its light thrown wide across the wall behind the desk and chair
  // (stage R3b): above the room's layers the wall is the darkest end of its
  // paint, and the hero's navy sank into it (test-room, 66-71% on the seat
  // and the desk top's left end before this).
  if (!deskWashGrad) {
    deskWashGrad = ctx.createRadialGradient(0, 0, 0.02, 0, 0, 1);
    deskWashGrad.addColorStop(0, `rgba(255,220,160,${DESK_LAMP.wash})`); deskWashGrad.addColorStop(0.6, `rgba(255,220,160,${DESK_LAMP.wash * 0.45})`);
    deskWashGrad.addColorStop(1, 'rgba(255,220,160,0)');
  }
  ctx.save(); ctx.translate(L.x, L.shadeB); ctx.scale(DESK_LAMP.washX, DESK_LAMP.washY); ctx.fillStyle = deskWashGrad;
  ctx.fillRect(-1, -1, 2, 2); ctx.restore();
  ctx.save(); ctx.translate(L.x, L.shadeB + 6); ctx.fillStyle = deskLampGrad;
  ctx.fillRect(-DESK_LAMP.glow, -DESK_LAMP.glow, DESK_LAMP.glow * 2, DESK_LAMP.glow * 2); ctx.restore();
  // the flex, along the back edge to the front corner above the cable
  let cc = -1; for (let c = DESK_LAMP.col; c > DESK_LAMP.col - 60; c--) if (tileAt(c, L.rt) === 'L') { cc = c; break; }
  if (cc >= 0) { ctx.fillStyle = '#9d9ba8'; ctx.fillRect(cc * TILE + 9, L.base + 1, L.x - (cc * TILE + 9), 2); ctx.fillRect(cc * TILE + 9, L.base + 1, 2, L.rt * TILE - L.base); }
  // base, stem, shade
  ctx.fillStyle = '#3c414b'; ctx.fillRect(L.x - 18, L.base - 5, 36, 6);
  ctx.fillStyle = '#555b66'; ctx.fillRect(L.x - 16, L.base - 7, 32, 3);
  ctx.fillStyle = '#6b707a'; ctx.fillRect(L.x - 2, L.shadeB, 4, L.base - 7 - L.shadeB);
  ctx.fillStyle = '#8d929b'; ctx.fillRect(L.x - 2, L.shadeB, 1, L.base - 7 - L.shadeB);
  const sw = DESK_LAMP.sw, sh = DESK_LAMP.sh, sx = L.x - sw / 2, sy = L.shadeB - sh;
  ctx.fillStyle = '#e9dcb9'; ctx.fillRect(sx, sy, sw, sh);
  ctx.fillStyle = '#f6edd4'; ctx.fillRect(sx + 4, sy, sw - 8, sh);           // lit through from inside
  ctx.fillStyle = '#d3c39c'; ctx.fillRect(sx, sy, sw, 3); ctx.fillRect(sx, sy + sh - 4, sw, 4);
  ctx.fillStyle = '#fff6dc'; ctx.fillRect(sx + 10, sy + sh, sw - 20, 2);     // the glow under its rim
}
function drawCables() {
  const c0 = Math.floor(cam.x / TILE) - 1, c1 = c0 + Math.ceil(W / TILE) + 2;
  for (let c = Math.max(0, c0); c <= Math.min(COLS - 1, c1); c++) for (let r = -UPPER; r < ROWS; r++) {
    if (tileAt(c, r) !== 'L' || tileAt(c, r - 1) === 'L') continue;
    let b = r; while (tileAt(c, b + 1) === 'L') b++;
    const top = r * TILE, bot = (b + 1) * TILE, x = c * TILE + 9;
    const mine = cable.c === c;
    // GREYBOX: a lamp's flex, a pale grey line two pixels wide - dark, it vanished
    // into the wall behind it - with its plug at the end.
    for (let y = top; y < bot; y += 2) {
      const sx = mine ? Math.round(Math.sin(cable.phase) * 5 * cable.amp * (y - top) / (bot - top)) : 0;
      ctx.fillStyle = '#9d9ba8'; ctx.fillRect(x + sx, y, 2, 2);
      ctx.fillStyle = '#d2d0da'; ctx.fillRect(x + sx, y, 1, 2);
    }
    const ex = mine ? Math.round(Math.sin(cable.phase) * 5 * cable.amp) : 0;
    ctx.fillStyle = '#e8e2d2'; ctx.fillRect(x + ex - 3, bot - 6, 8, 6);
    ctx.fillStyle = '#b9b2a0'; ctx.fillRect(x + ex - 3, bot - 1, 8, 1);
    ctx.fillStyle = '#c9a24a'; ctx.fillRect(x + ex - 2, bot, 1, 3); ctx.fillRect(x + ex + 3, bot, 1, 3);
  }
}
function drawTiles() {
  drawFloor();
  drawGrille();
  const c0 = Math.floor(cam.x / TILE) - 1, c1 = c0 + Math.ceil(W / TILE) + 2;
  const r0 = Math.max(-UPPER, Math.floor(cam.y / TILE) - 1), r1 = Math.min(ROWS - 1, Math.floor((cam.y + H) / TILE) + 1);
  for (let r = r0; r <= r1; r++) for (let c = Math.max(0, c0); c <= Math.min(COLS - 1, c1); c++) {
    const ch = tileAt(c, r), x = c * TILE, y = r * TILE;
    if (ch === '#' && r >= GROUND_ROW) { /* the floor: baked, drawFloor() */ }
    else if (ch === '#') drawAlphaBlock(c, r, x, y);
    else if (ch === 'H') {
      // THE CHAIR'S BACK LEG, the one you climb: a beech post the width of a
      // real leg at this scale (4 cm), with its grain. Under the rung it runs
      // on down to the floor behind the books stacked against it.
      const bot = tileAt(c, r + 1) === 'K' ? GROUND_ROW * TILE - y : TILE;
      ctx.fillStyle = BEECH.face; ctx.fillRect(x + 3, y, 14, bot);
      ctx.fillStyle = BEECH.lit; ctx.fillRect(x + 3, y, 2, bot);
      ctx.fillStyle = BEECH.shade; ctx.fillRect(x + 14, y, 3, bot);
      ctx.fillStyle = BEECH.grain; ctx.fillRect(x + 8, y + ((c * 7 + r * 5) % 12), 1, 6);
    } else if (ch === 'n') {
      // THE CHAIR'S SEAT AND RUNG: a beech rail, its top going back into the room.
      const th = 8;
      ctx.fillStyle = BEECH.face; ctx.fillRect(x, y, TILE, th);
      ctx.fillStyle = BEECH.lit; ctx.fillRect(x, y, TILE, 2);
      ctx.fillStyle = BEECH.shade; ctx.fillRect(x, y + th - 2, TILE, 2);
      for (let k = 1; k <= 3; k++) { ctx.fillStyle = BEECH.top; ctx.fillRect(x + k, y - k, TILE, 1); }
      if (!shelfTile(tileAt(c - 1, r)) && tileAt(c - 1, r) !== 'H') { ctx.fillStyle = BEECH.lit; ctx.fillRect(x, y, 2, th); }
      if (!shelfTile(tileAt(c + 1, r)) && !solidTile(tileAt(c + 1, r))) { ctx.fillStyle = BEECH.dark; ctx.fillRect(x + TILE - 2, y, 2, th); }
    } else if (ch === 'c') {
      // THE CHAIR'S FRAME. Its right-hand column is the front leg. Everything
      // to the left of it, under the rung, is the space under the chair, closed
      // to him (it is solid) and drawn as what it is: the dark between the
      // legs, with the back leg (the climb) on its left.
      if (tileAt(c + 1, r) === 'c') {
        const d = r - (() => { let t = r; while (tileAt(c, t - 1) === 'c') t--; return t; })();
        ctx.fillStyle = `rgba(8,10,20,${Math.max(0.14, 0.46 - d * 0.035).toFixed(3)})`; ctx.fillRect(x, y, TILE, TILE);
      } else {
        ctx.fillStyle = BEECH.face; ctx.fillRect(x + 3, y, 14, TILE);
        ctx.fillStyle = BEECH.lit; ctx.fillRect(x + 3, y, 2, TILE);
        ctx.fillStyle = BEECH.shade; ctx.fillRect(x + 14, y, 3, TILE);
        ctx.fillStyle = BEECH.grain; ctx.fillRect(x + 9, y + ((c * 5 + r * 7) % 12), 1, 6);
        if (r === GROUND_ROW - 1) { ctx.fillStyle = BEECH.dark; ctx.fillRect(x + 3, y + TILE - 3, 14, 3); }
      }
    } else if (ch === 'D') {
      drawDeskTile(c, r, x, y);
    } else if (ch === 'u') {
      // THE CUSHION on the seat: the seat's beech plank, and a plump pad on it,
      // piped round its edge and buttoned, that he sinks into.
      ctx.fillStyle = BEECH.face; ctx.fillRect(x, y, TILE, 8);
      ctx.fillStyle = BEECH.shade; ctx.fillRect(x, y + 6, TILE, 2);
      // Its outline is soft (REVIEW-DESK-1, finding 8: at 1x it was a flat bar,
      // the seat's own thickness, and nothing said "soft" before the hint did):
      // rounded ends, a dip at each button and a dome between, and where he
      // stands in it, a sag under his boots and the filling pushed up either
      // side. Drawn a run of equal height at a time.
      let k = 0;
      while (k < TILE) {
        const h = cushionLift(x + k);
        let n = 1; while (k + n < TILE && cushionLift(x + k + n) === h) n++;
        if (h > 0) {
          ctx.fillStyle = CUSHION.face; ctx.fillRect(x + k, y - h + 1, n, h);
          ctx.fillStyle = CUSHION.puff; ctx.fillRect(x + k, y - h, n, Math.min(3, h));   // the puffed top, catching the light
          ctx.fillStyle = CUSHION.lit; ctx.fillRect(x + k, y - h, n, 1);
        }
        k += n;
      }
      ctx.fillStyle = CUSHION.pipe;
      const first = tileAt(c - 1, r) !== 'u', last = tileAt(c + 1, r) !== 'u';
      const a = first ? 3 : 0, w = TILE - a - (last ? 3 : 0);
      ctx.fillRect(x + a, y, w, 1);                                       // the piping along its foot
      if (first) ctx.fillRect(x + 3, y - cushionLift(x + 3) + 2, 1, cushionLift(x + 3) - 1);
      if (last) ctx.fillRect(x + TILE - 4, y - cushionLift(x + TILE - 4) + 2, 1, cushionLift(x + TILE - 4) - 1);
      if (cushionButton(c, cushionRuns.find(u => u.r === r && x + 10 >= u.ax && x + 10 < u.bx))) {   // a button, sunk in its dimple
        const bh = cushionLift(x + 10);
        if (bh > 5) { ctx.fillRect(x + 9, y - bh + 2, 3, 2); ctx.fillStyle = CUSHION.lit; ctx.fillRect(x + 9, y - bh + 1, 3, 1); }
      }
    } else if (ch === 'z') {
      // the desk top under the ruler; the ruler itself is drawRuler()'s
      drawDeskTile(c, r, x, y);
    } else if (ch === 'B') {
      // Drawn whole, once per frame, by drawBigBook (stage R2): from its
      // top-left tile, or from the first column on screen when that is
      // already inside it.
      if ((tileAt(c - 1, r) !== 'B' || c === Math.max(0, c0)) && tileAt(c, r - 1) !== 'B') drawBigBook(c, r);
    } else if (ch === '=') {
      drawRulerTile(c, r, x, y);
    } else if (ch === '^') {
      drawPin(c, x, y);
    }
  }
}

// ------------------------------------------------ the floor (stage R2) --
// FLOORBOARDS, SEEN FROM THE FRONT. The floor used to be the blocks' own
// studded tile, so the ground and the things on it were one material. Now it
// is oak boards: a lit edge where the surface meets the eye, the board's face
// under it with its grain and a joint every few tiles, a second course below
// in shadow, and the end grain where a board stops at a duct. The joints are
// staggered by course and placed by a fixed hash, so the floor is the same
// picture on every load.
const OAK = { edge: '#d6a46c', top: '#b98252', face: '#9b6a40', grain: '#87582f', joint: '#5e3b20',
              low: '#7a5030', lowGrain: '#68432a', deep: '#4a2f1d', end: '#c69564' };
// THE RUG, under cols 65-166 (ROOM-PLAN R2, item 5). Since excitement round
// 7 it ends at the runway mouse's right wall (167-168), not at col 155,
// half-way along his runway: the shelf pair's floor is one surface, and the
// chair climb starts on bare boards. A cool blue-grey, so
// the rusty soldiers standing on the boards' warmest stretch have something
// that is not warm brown under their boots. It is the floor's top course
// there - he stands on it, nothing about the floor changes - with its
// woven edge and a fringe at each end.
// Its colour is pinned from both sides, measured (test-room.js [floor],
// test-mouse.js [contrast]):
//  - at #66758c the rusty soldier's dark boots parted from it less than from
//    bare oak (mean dE 38.0 against 41.3), the opposite of what it is for;
//  - at #8b98ad they parted at 46.4, but the mouse, which runs on the rug at
//    col 94, sat only 26 luma above it, under its 30;
//  - #6f86b0, bluer: boots 48.1, the mouse 44 above it, the rusty soldier's
//    body 66 below it - still on opposite sides of the floor they cross.
const RUG = { c0: 65, c1: 166, top: '#8a9ec4', face: '#6f86b0', weave: '#627aa3', dark: '#4e6390', fringe: '#d6dbe3' };
const hashN = n => { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
function drawBoard(c, r, x, y, g) {
  const d = r - GROUND_ROW;
  const gapL = tileAt(c - 1, r) !== '#', gapR = tileAt(c + 1, r) !== '#';
  const rug = d === 0 && c >= RUG.c0 && c <= RUG.c1;
  if (d === 0) {
    if (rug) {
      g.fillStyle = RUG.top; g.fillRect(x, y, TILE, 2);
      g.fillStyle = RUG.face; g.fillRect(x, y + 2, TILE, 6);
      g.fillStyle = RUG.weave; for (let k = (c & 1); k < TILE; k += 2) g.fillRect(x + k, y + 4, 1, 1);
      g.fillStyle = RUG.dark; g.fillRect(x, y + 8, TILE, 1);
      g.fillStyle = OAK.face; g.fillRect(x, y + 9, TILE, TILE - 9);
    } else {
      g.fillStyle = OAK.edge; g.fillRect(x, y, TILE, 1);
      g.fillStyle = OAK.top; g.fillRect(x, y + 1, TILE, 2);
      g.fillStyle = OAK.face; g.fillRect(x, y + 3, TILE, TILE - 3);
    }
    // the grain, a few long streaks
    g.fillStyle = OAK.grain;
    for (let k = 0; k < 3; k++) {
      const gy = y + (rug ? 11 : 6) + Math.floor(hashN(c * 31 + k) * (rug ? 7 : 12));
      const gx = Math.floor(hashN(c * 17 + k * 7) * 12);
      g.fillRect(x + gx, gy, 6 + Math.floor(hashN(c + k * 3) * 6), 1);
    }
  } else {
    g.fillStyle = d === 1 ? OAK.low : OAK.deep; g.fillRect(x, y, TILE, TILE);
    if (d === 1) {
      g.fillStyle = OAK.lowGrain;
      for (let k = 0; k < 2; k++) g.fillRect(x + Math.floor(hashN(c * 13 + k) * 12), y + 4 + Math.floor(hashN(c * 29 + k) * 12), 7, 1);
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, y, TILE, 1);       // the line between the two courses
    }
  }
  // A joint: boards are three to five tiles long, staggered by course.
  if (d <= 1 && hashN(c * 7 + d * 101) < 0.26) { g.fillStyle = OAK.joint; g.fillRect(x, y + (d === 0 ? (rug ? 9 : 3) : 1), 1, TILE - (d === 0 ? (rug ? 9 : 3) : 1)); }
  // The end grain where the board stops at a duct.
  // Under the rug it starts below the rug's 9 px, and the rug itself ends
  // there in its own dark woven edge, hanging a pixel over the cut, rather
  // than in oak's end grain painted over blue (REVIEW-L1-R3, finding 5).
  if (d <= 1 && (gapL || gapR)) {
    const top = rug ? 9 : d === 0 ? 1 : 0;
    g.fillStyle = OAK.end;
    if (gapL) g.fillRect(x, y + top, 2, TILE - top);
    if (gapR) g.fillRect(x + TILE - 2, y + top, 2, TILE - top);
    g.fillStyle = OAK.joint;
    if (gapL) for (let k = top + 2; k < TILE; k += 4) g.fillRect(x, y + k, 2, 1);
    if (gapR) for (let k = top + 2; k < TILE; k += 4) g.fillRect(x + TILE - 2, y + k, 2, 1);
    if (rug) {
      g.fillStyle = RUG.dark;
      if (gapL) g.fillRect(x - 1, y, 2, 9);
      if (gapR) g.fillRect(x + TILE - 1, y, 2, 9);
    }
  }
}
// BAKED ONCE (ROOM-PLAN rule 1, "pre-rendered, never per frame"): the boards
// drawn tile by tile took a frame's draw() from 0.3 to 0.5 ms median. The
// floor never changes, so it is drawn once into its own canvas the level's
// width, and a frame takes one slice of it. The gaps stay transparent, so
// the room's dark under the floor shows through them as before.
let floorBake = null;
function drawFloor() {
  if (!floorBake) {
    floorBake = document.createElement('canvas');
    floorBake.width = WORLD_W; floorBake.height = (ROWS - GROUND_ROW) * TILE;
    const g = floorBake.getContext('2d');
    for (let r = GROUND_ROW; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (tileAt(c, r) === '#') drawBoard(c, r, c * TILE, (r - GROUND_ROW) * TILE, g);
    // The rug's fringes, in a pass of their own after every board: drawn
    // with its end tile, the right one was painted over by the next board
    // and never seen (REVIEW-L1-R3, finding 4).
    drawDucts(g);
    g.fillStyle = RUG.fringe;
    for (let k = 0; k < 7; k += 2) { g.fillRect(RUG.c0 * TILE - 3, 1 + k, 3, 1); g.fillRect((RUG.c1 + 1) * TILE, 1 + k, 3, 1); }
  }
  const x0 = Math.max(0, Math.floor(cam.x) - TILE), w = Math.min(WORLD_W - x0, W + 2 * TILE);
  ctx.drawImage(floorBake, x0, 0, w, floorBake.height, x0, GROUND_ROW * TILE, w, floorBake.height);
}

// ALPHABET BLOCKS (ROOM-PLAN R2, item 1): painted wooden cubes, a letter on
// the face, the grain on the top. Only consonants, so no stack and no row of
// blocks spells a word. Each block's colour and letter come from its column
// and row by a fixed hash, and neighbours never share a colour.
const ABC = {
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
};
const ABC_KEYS = Object.keys(ABC);
const BLOCK_PAINT = [['#b0473c', '#8a332b'], ['#3f6fa8', '#2f5482'], ['#3f8a5a', '#2e6a44'], ['#c99a2e', '#9e761c']];
// LETTERS AND PAINTS, CHOSEN ONCE for every block in the level, in reading
// order, each the first that suits from a start picked by a fixed hash:
//  - not the letter or the paint of the block before it in its row or above
//    it in its stack;
//  - no pair that reads as something, either way round, across or down
//    (REVIEW-L1-R3, finding 3: "BJ" stood at eye height by the toy box, and
//    "DP" ran down three columns);
//  - on the rug, not the blue paint (finding 7: blue on blue is the weakest
//    pairing a block standing off the floor could have).
// The hash start, not a step of the column, keeps pairs sixteen apart from
// coming out the same block twice over (finding 6).
const ABC_BANNED = ['BJ', 'DP', 'XP', 'FB', 'FK', 'KK', 'PP', 'DD', 'BB', 'ZZ', 'JJ', 'XX', 'FF'];
const banned = (a, b) => ABC_BANNED.includes(a + b) || ABC_BANNED.includes(b + a);
let blockPick = null;
function pickBlocks() {
  blockPick = new Map();
  const pickOne = (c, r, salt) => {
    const left = blockPick.get(`${c - 1},${r}`), up = blockPick.get(`${c},${r - 1}`);
    const onRug = c >= RUG.c0 && c <= RUG.c1;
    const L0 = Math.floor(hashN(c * 53 + r * 97 + 11 + salt * 7919) * ABC_KEYS.length), P0 = Math.floor(hashN(c * 31 + r * 17 + 5 + salt * 104729) * BLOCK_PAINT.length);
    let L = 0, P = 0;
    for (let k = 0; k < ABC_KEYS.length; k++) {
      const i = (L0 + k) % ABC_KEYS.length, ch = ABC_KEYS[i];
      if (left && (left.L === i || banned(ABC_KEYS[left.L], ch))) continue;
      if (up && (up.L === i || banned(ABC_KEYS[up.L], ch))) continue;
      L = i; break;
    }
    for (let k = 0; k < BLOCK_PAINT.length; k++) {
      const i = (P0 + k) % BLOCK_PAINT.length;
      if ((left && left.P === i) || (up && up.P === i) || (onRug && i === 1)) continue;
      P = i; break;
    }
    blockPick.set(`${c},${r}`, { L, P });
  };
  // Row by row, a run of touching blocks at a time; a run that comes out the
  // same letters and paints as an earlier one is picked again with another
  // salt.
  const seen = new Set();
  for (let r = -UPPER; r < GROUND_ROW; r++) for (let c = 0; c < COLS; c++) {
    if (tileAt(c, r) !== '#' || tileAt(c - 1, r) === '#') continue;
    let e = c; while (tileAt(e + 1, r) === '#') e++;
    for (let salt = 0; salt < 20; salt++) {
      let sig = '';
      for (let k = c; k <= e; k++) { pickOne(k, r, salt); const b = blockPick.get(`${k},${r}`); sig += ABC_KEYS[b.L] + b.P; }
      if (e === c || !seen.has(sig)) { seen.add(sig); break; }
    }
  }
}
const blockColour = (c, r) => { if (!blockPick) pickBlocks(); const b = blockPick.get(`${c},${r}`); return b ? b.P : 0; };
const blockLetter = (c, r) => { if (!blockPick) pickBlocks(); const b = blockPick.get(`${c},${r}`); return b ? b.L : 0; };
function drawAlphaBlock(c, r, x, y) {
  const [paint, edge] = BLOCK_PAINT[blockColour(c, r)];
  const top = tileAt(c, r - 1) !== '#';
  ctx.fillStyle = edge; ctx.fillRect(x, y, TILE, TILE);                       // the edges, a shade darker
  ctx.fillStyle = paint; ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
  ctx.fillStyle = '#ecdfc2'; ctx.fillRect(x + 4, y + 4, TILE - 8, TILE - 8);  // the face's cream panel
  const L = ABC[ABC_KEYS[blockLetter(c, r)]];
  ctx.fillStyle = edge;
  for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (L[j][i] === '1') ctx.fillRect(x + 8 + i, y + 7 + j, 1, 1);
  if (top) {                                                                  // the top, end-on: bare wood
    ctx.fillStyle = '#d9b27c'; ctx.fillRect(x + 1, y, TILE - 2, 2);
    ctx.fillStyle = '#b98f58'; ctx.fillRect(x + 3 + (c % 5), y + 1, 5, 1);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x, y + TILE - 2, TILE, 2); // the seat on what is under it
}

// THE BOOKCASE AS A BOOK (ROOM-PLAN R2, item 3). One big book lying flat,
// its page edges towards us: the covers above and below, the cream page
// block between. It is deep, front to back, and rests across two stacks of
// alphabet blocks that stand at the BACK, against the skirting - behind the
// line he walks on, so it overhangs his path and he passes under its front
// edge, as before. The stacks are drawn smaller and in shadow, for the
// distance (rule 5: one depth per object; rule 7: nothing in the play band
// that looks climbable is not). Nothing about it as a solid has changed.
function drawBigBook(c0, r0) {
  while (tileAt(c0 - 1, r0) === 'B') c0--;
  let c1 = c0; while (tileAt(c1 + 1, r0) === 'B') c1++;
  let r1 = r0; while (tileAt(c0, r1 + 1) === 'B') r1++;
  const x0 = c0 * TILE, x1 = (c1 + 1) * TILE, y0 = r0 * TILE, y1 = (r1 + 1) * TILE, w = x1 - x0;
  // The two stacks at the back, under its ends: blocks at 0.6 (12 px, rule
  // 7's depth, not 0.8 - REVIEW-L1-R3, finding 2), dimmed and cooled by the
  // distance, edged in a mid-tone and not the bold dark of a block he can
  // stand on. They go from the floor all the way up to the book's
  // underside, the top one cut to fit, so the book rests on them rather than
  // floating a band of wall above them (finding 1).
  const floorY = GROUND_ROW * TILE, bw = 12;
  for (const sx of [x0 + 12, x1 - 12 - bw]) {
    for (let by = floorY - bw, k = 0; by + bw > y1; by -= bw, k++) {
      const top = Math.max(by, y1), h = by + bw - top;
      const [paint] = BLOCK_PAINT[(c0 + k + (sx > x0 + 20 ? 2 : 0)) % BLOCK_PAINT.length];
      ctx.fillStyle = '#4a4c62'; ctx.fillRect(sx, top, bw, h);
      ctx.fillStyle = paint; ctx.globalAlpha = 0.45; ctx.fillRect(sx + 1, top + 1, bw - 2, h - 2); ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(40,46,74,0.35)'; ctx.fillRect(sx + 1, top + 1, bw - 2, h - 2);
      if (h >= bw) { ctx.fillStyle = 'rgba(236,223,194,0.28)'; ctx.fillRect(sx + 3, top + 3, bw - 6, bw - 6); }
    }
  }
  // Its underside, seen from the floor, and the shadow it throws back.
  ctx.fillStyle = '#231c2c'; ctx.fillRect(x0 + 2, y1, w - 4, 2);
  // The covers: a deep red board above and below, a pixel proud of the pages.
  ctx.fillStyle = '#5e2a26'; ctx.fillRect(x0, y0, w, 5); ctx.fillRect(x0, y1 - 5, w, 5);
  ctx.fillStyle = '#7d3a33'; ctx.fillRect(x0, y0, w, 3); ctx.fillRect(x0, y1 - 5, w, 3);
  ctx.fillStyle = '#9a4c42'; ctx.fillRect(x0, y0, w, 1);
  // The page block, set in a pixel from each end, its leaves as fine lines.
  ctx.fillStyle = '#e3d7bc'; ctx.fillRect(x0 + 2, y0 + 5, w - 4, y1 - y0 - 10);
  ctx.fillStyle = '#cdbf9f';
  for (let yy = y0 + 7; yy < y1 - 6; yy += 2) ctx.fillRect(x0 + 2, yy, w - 4, 1);
  ctx.fillStyle = 'rgba(80,60,40,0.25)'; ctx.fillRect(x0 + 2, y0 + 5, 4, y1 - y0 - 10); ctx.fillRect(x1 - 6, y0 + 5, 4, y1 - y0 - 10);
  // A ribbon marker, hanging out of the pages.
  ctx.fillStyle = '#3f5a8a'; ctx.fillRect(x0 + Math.round(w * 0.62), y1 - 5, 3, 9);
}

// ----------------------------------------- the play objects (stage R2) --
// THE SHELVES ARE RULERS (ROOM-PLAN R2, item 2). Nothing in the room really
// holds them up where they are - the plan allows a drawn support only where
// an object honestly does, and none does - so they stay free, as the planks
// were. Rulers and not pencils: the loose pencils on the floor roll and
// rock you off, and a pencil you can stand on would teach the opposite.
// Three kinds, by where the run starts: boxwood, a clear blue plastic and
// steel. Tick marks along the top edge, a long one every five; no numbers.
// Two kinds, taken in turn along the level (REVIEW-L1-R4, finding 4: by a
// hash all three runs came out steel, the pins' needle colour). Boxwood is
// left out: it is the desk's springboard ruler, which throws you.
const RULERS = [
  { face: '#86b3d2', edge: '#5d8bad', lit: '#b9d6ea', tick: '#2d4a66' },
  { face: '#c9a0c8', edge: '#9a7099', lit: '#e6c9e5', tick: '#553a55' },
];
let rulerRuns = null;
function drawRulerTile(c, r, x, y) {
  let a = c; while (tileAt(a - 1, r) === '=') a--;
  let b = c; while (tileAt(b + 1, r) === '=') b++;
  if (!rulerRuns) { rulerRuns = []; for (let rr = -UPPER; rr < ROWS; rr++) for (let cc = 0; cc < COLS; cc++) if (tileAt(cc, rr) === '=' && tileAt(cc - 1, rr) !== '=') rulerRuns.push(cc + ',' + rr); rulerRuns.sort((p, q) => +p.split(',')[0] - +q.split(',')[0]); }
  const R = RULERS[Math.max(0, rulerRuns.indexOf(a + ',' + r)) % RULERS.length];
  const x0 = c === a ? x + 1 : x, x1 = c === b ? x + TILE - 1 : x + TILE;
  g2(R.edge, x0, y, x1 - x0, 6);
  g2(R.face, x0, y + 1, x1 - x0, 4);
  g2(R.lit, x0, y + 1, x1 - x0, 1);
  ctx.fillStyle = R.tick;
  for (let px = x0 + 2; px < x1 - 1; px++) {
    const k = px - a * TILE;
    if (k % 4 === 0) ctx.fillRect(px, y + 1, 1, k % 20 === 0 ? 3 : 2);
  }
  g2('rgba(0,0,0,0.22)', x0, y + 6, x1 - x0, 2);
}
const g2 = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

// THE DUCTS ARE OPEN (ROOM-PLAN R2, item 4): the gaps in the floor are
// heating ducts with their grilles off - galvanised sides going down into the
// dark, and a flange round the opening. Baked with the floor.
function drawDucts(g) {
  for (let c = 1; c < COLS; c++) {
    if (tileAt(c, GROUND_ROW) === '#' || tileAt(c - 1, GROUND_ROW) !== '#') continue;
    let e = c; while (e + 1 < COLS && tileAt(e + 1, GROUND_ROW) !== '#') e++;
    const x0 = c * TILE, x1 = (e + 1) * TILE, h = (ROWS - GROUND_ROW) * TILE;
    // the sides, lit nearest and fading into the dark
    for (let y = 2; y < h; y++) {
      const fade = 1 - y / h;
      g.globalAlpha = 0.85 * fade;
      g.fillStyle = '#8b95a2'; g.fillRect(x0, y, 3, 1); g.fillRect(x1 - 3, y, 3, 1);
      g.fillStyle = '#b4bcc6'; g.fillRect(x0, y, 1, 1); g.fillRect(x1 - 1, y, 1, 1);
    }
    g.globalAlpha = 0.5;
    g.fillStyle = '#5f6874'; g.fillRect(x0 + 3, 16, x1 - x0 - 6, 1);          // a seam in the duct, deep down
    g.globalAlpha = 1;
    // the flange, a lip of the same steel on the boards at each side
    g.fillStyle = '#c3cad3'; g.fillRect(x0 - 3, 0, 4, 2); g.fillRect(x1 - 1, 0, 4, 2);
    g.fillStyle = '#7e8793'; g.fillRect(x0 - 3, 2, 4, 1); g.fillRect(x1 - 1, 2, 4, 1);
  }
}
// ...and the grille that came off one of them, leaning on the skirting
// beside it (decision 11), at the back: 0.6 of a duct's size, dim and blue
// for the distance, behind the line he walks on (rule 7: its slats look like
// rungs, so they are drawn as far back as the rule asks).
const GRILLE_COL = 283;
// It leans on the skirting, so it moves with the skirting: at the wall's
// parallax, 0.6, not the floor's (REVIEW-L1-R4, finding 3: drawn on the
// play layer it slid along the board it was leaning on).
const GRILLE = { w: 36, h: 20 };
function grilleX() { return Math.round(cam.x) + Room.at(GRILLE_COL, 0.6, W, TILE) - Math.round(cam.x * 0.6); }
function drawGrille() {
  const x = grilleX(), base = GROUND_ROW * TILE, w = GRILLE.w, h = GRILLE.h;
  if (x + w < cam.x || x > cam.x + W) return;
  for (let k = 0; k < 4; k++) {                    // leaning: the top a pixel further back per band
    const by = base - h + k * 5, lean = 3 - k;
    ctx.fillStyle = '#4c5366'; ctx.fillRect(x + lean, by, w, 5);
    ctx.fillStyle = '#6b7389'; for (let sx = x + lean + 3; sx < x + lean + w - 2; sx += 4) ctx.fillRect(sx, by + 1, 2, 3);
  }
  ctx.fillStyle = '#383e50'; ctx.fillRect(x, base - 1, w + 3, 1);
}

// THE KEY (ROOM-PLAN R2, item 6): a brass wind-up key, the one on his back,
// in whole pixels - it was a stroked circle and two lines. It bobs a pixel
// at a time.
const KEY_ART = [
  '.ooo..ooo.',
  'oollooollo',
  'ol..oo..lo',
  'oo.oooo.oo',
  '.ooo..ooo.',
  '....oo....',
  '....od....',
  '...oood...',
  '....od....',
  '....od....',
  '....odd...',
  '....od....',
  '....odd...',
];
function drawKeySprite(x, y) {
  const C = { o: '#e3c04a', l: '#fff0a8', d: '#a07a20' };
  for (let j = 0; j < KEY_ART.length; j++) for (let i = 0; i < KEY_ART[j].length; i++) {
    const k = KEY_ART[j][i]; if (k === '.') continue;
    ctx.fillStyle = C[k]; ctx.fillRect(x + i, y + j, 1, 1);
  }
}

// A DRAWING PIN, point up, in whole pixels: the needle and its coloured head.
const PIN_HEADS = [['#e15b4c', '#f28d7f', '#a8392e'], ['#4c7fd1', '#86aaea', '#2f5596'], ['#e3b13c', '#f3d47e', '#a87d1c'], ['#4fa36b', '#86c99b', '#2f7245']];
function drawPin(c, x, y) {
  const [head, lit, dark] = PIN_HEADS[Math.floor(hashN(c * 19 + 3) * PIN_HEADS.length)];
  g2('#d9dde6', x + 9, y + 5, 2, 10); g2('#9aa1ad', x + 10, y + 5, 1, 10);
  g2('#eef1f5', x + 9, y + 4, 1, 2);
  g2(head, x + 4, y + 15, 12, 4); g2(dark, x + 4, y + 18, 12, 2); g2(lit, x + 5, y + 15, 9, 1);
  g2(head, x + 6, y + 13, 8, 2); g2(lit, x + 7, y + 13, 3, 1);
}

// THE CHECKPOINT (ROOM-PLAN R2, item 6): a pencil stood in a rubber, with a
// paper flag. Touched, the flag flies out; until then it is furled round the
// pencil - a different SHAPE, not only a different colour, so it reads
// without telling green from grey.
function drawFlag(c, on) {
  const x = c.flagX + 8, base = c.standY;
  g2('#c97f8a', x - 5, base - 7, 13, 7); g2('#e8a0a8', x - 5, base - 7, 13, 2); g2('#a5616c', x - 5, base - 1, 13, 1);   // the rubber
  g2('#e2b93b', x, base - 52, 3, 45); g2('#b8901f', x + 2, base - 52, 1, 45); g2('#f3d77a', x, base - 52, 1, 45);       // the pencil
  g2('#e8cfa0', x, base - 56, 3, 4); g2('#3a3a42', x + 1, base - 58, 1, 2);                                              // its sharpened point
  if (on) {
    g2('#f4f1e8', x + 3, base - 52, 17, 11); g2('#d6d1c4', x + 3, base - 42, 17, 1);
    for (let k = 0; k < 4; k++) g2('#4cd38a', x + 5, base - 50 + k, 8 - 2 * k, 1);                                       // a green pennant on the paper, not stripes that read as words
    g2('#f4f1e8', x + 20, base - 50, 2, 7);
  } else {
    g2('#ddd8cb', x + 3, base - 52, 5, 20); g2('#b9b4a7', x + 7, base - 52, 1, 20); g2('#b9b4a7', x + 3, base - 33, 5, 1); // furled, hanging down
  }
}

// THE TOY BOX (ROOM-PLAN R2, item 6): a cream-and-red shop box, the kind a
// set of tin soldiers comes in, with the soldier printed on its lid - and
// no writing on it (the word "TOYS" broke the room's rule against writing,
// REVIEW-L1-R3, finding 12). When the last guard stops, its lid slides off
// sideways and in behind the block wall beside it. Navy, and a lid that
// rises, belong to the jack alone.
//
// It stands on end, not flat as the plan first had it: the clear sequence
// (round 2) has him hop in and pop up to the waist, and its rim is the line
// that hides him; a flat box would show him lying on the floor.
// The lid moves in update() and the clear sequence, by the game's time;
// drawing only reads it. Moved in draw(), two frames drawn back to back
// differed by the lid alone, and a check comparing them counted the lid as
// the hero.
const boxLid = { slide: 0 };
const BOX_SLIDE_SECS = 0.5;
function stepBoxLid(dt) { boxLid.slide = guarded() ? 0 : Math.min(1, boxLid.slide + dt / BOX_SLIDE_SECS); }
function drawToyBox(g) {
  const x = g.x, top = g.y + 4, w = g.w, h = g.h - 4;
  // The box: cream board, red bands, a shadow side, and the soldier printed
  // on its front - smaller than he is and flattened into the print, clipped
  // to the board (REVIEW-L1-R4, findings 7 and 8).
  g2('#e9dcbf', x, top, w, h);
  g2('#b8433a', x, top + 6, w, 4); g2('#b8433a', x, top + h - 8, w, 8);
  g2('#8f3129', x + w - 3, top, 3, h);
  ctx.save(); ctx.beginPath(); ctx.rect(x + 3, top + 12, w - 8, h - 22); ctx.clip();
  ctx.globalAlpha = 0.55;
  Soldier.sheet.blit(ctx, Soldier.sheet.has('idle') ? 'idle' : Soldier.sheet.names[0], 1, x + Math.round((w - Soldier.box.w) / 2) - 6, top + 18);
  ctx.globalAlpha = 1;
  g2('rgba(233,220,191,0.4)', x + 3, top + 12, w - 8, h - 22);
  ctx.restore();
  // ITS LID IS ON TOP, where he goes in (REVIEW-L1-R4, finding 1: the lid
  // came off the front, showing an inside that faced the camera, while he
  // went in and came out over the top). Under it, the dark of the opening;
  // the lid, a red cap, slides off sideways to the right and in behind the
  // block wall.
  g2('#2b2030', x + 3, top, w - 6, 6);
  const wallX = (() => { let c = Math.floor((x + w) / TILE); while (c < COLS && !solidTile(tileAt(c, GROUND_ROW - 1))) c++; return c * TILE; })();
  const ease = 1 - Math.pow(1 - boxLid.slide, 3);
  const lx = Math.round(x - 2 + ease * (wallX - x + 2));
  if (lx < wallX) {
    ctx.save(); ctx.beginPath(); ctx.rect(x - 3, top - 4, wallX - x + 3, 12); ctx.clip();
    g2('#c24a3f', lx, top - 2, w + 4, 8); g2('#d9675b', lx, top - 2, w + 4, 2); g2('#8f3129', lx, top + 5, w + 4, 1);
    ctx.restore();
  }
}

function tin(x, y, w, h, body, dark, light) {
  ctx.fillStyle = body; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = dark; ctx.fillRect(x, y + h - 3, w, 3);
  ctx.fillStyle = light; ctx.fillRect(x + 1, y + 1, w - 2, 2);
}

// ------------------------------------------------- the soldier's own art ----
// His poses are baked into an offscreen atlas by soldier.js when the page
// loads, so a frame of him costs one drawImage rather than thirty canvas
// calls. (GrassHopper lesson: per-frame canvas work cost 5ms a frame.)
//
// Which pose to use is worked out here, from the state update() already
// keeps - a shot counted, invulnerability starting, feet finding the ground.
// The simulation never had to learn about animation, which is why the
// gameplay tests are untouched by any of this.
const art = {
  anim: new Pose.Anim(Soldier.sheet, Soldier.clips, 'idle'),
  lock: 0,        // seconds a clip must be left alone to finish
  fire: 0,        // seconds since the last shot left the gun
  kick: 0,        // the recoil shove - art only, the hitbox never moves
  shots: 0, wasDown: false, wasGrounded: true, wasInvuln: 0, air: 0, fellAt: 0,
};
// Everything in art that is not the Anim itself, so reset() can put it
// back. It used to survive a reset: the art suite's own firing checks left
// art.fire above zero, so the next run's first check saw the shoot clip and
// the suite scored 31/31 only on a fresh page. The same state is what made
// pressing Play again within a fifth of a second of a shot spawn him
// mid-recoil, and art.fellAt surviving would have produced a spurious land.
const ART_CLEAR = { lock: 0, fire: 0, kick: 0, shots: 0, wasDown: false,
                    wasGrounded: true, wasInvuln: 0, air: 0, fellAt: 0, stepI: -1, face: 0 };
const LAND_VY = 190;      // slower than this and he just steps down
const COYOTE = 0.06;      // see playerArt: onGround is not a steady signal

function playerArt(dt) {
  const p = player, s = art;
  s.lock = Math.max(0, s.lock - dt);
  s.fire = Math.max(0, s.fire - dt);
  s.kick = Math.max(0, s.kick - dt);

  // Compare, then store unconditionally: reset() puts stats.shots back to 0,
  // and a counter that only ever moved up would sit above it for good and
  // the firing poses would never play again.
  // The anim.set below cannot do this: it is called without force, so once
  // the shoot clip is running it is a no-op for ever after. The clip is 11
  // ticks and the fire rate is 10, so it free-ran against the shots and the
  // recoil drifted further behind every one until it wrapped - while kick,
  // the two-pixel sprite shove, fired on the shot every time. Two cues for
  // the same event, pulling apart. Now they are the same line.
  if (stats.shots > s.shots) {
    s.fire = 0.2; s.kick = 0.07;
    if (s.anim.name === 'shoot') s.anim.set('shoot', true);
  }
  s.shots = stats.shots;
  const hurtNow = p.down <= 0 && p.invuln > s.wasInvuln + 0.001;
  s.wasInvuln = p.invuln;

  // Standing on flat ground, onGround is NOT steady: gravity lifts him off the
  // floor by half a pixel every frame and the collision puts him back, so the
  // flag alternates true/false for ever. Read straight, that flickers him
  // between standing and falling. So: grounded means he has touched the floor
  // within the last few frames - unless he is moving up fast, which is a jump
  // and should show at once.
  const grounded = p.vy > -40 && (p.onGround || s.air < COYOTE);
  const landNow = grounded && !s.wasGrounded && s.fellAt > LAND_VY;
  s.wasGrounded = grounded;
  if (p.onGround) { s.air = 0; s.fellAt = 0; }
  else { s.air += dt; s.fellAt = Math.max(s.fellAt, p.vy); }

  // Interruptions first, in the order they matter.
  //
  // THE CHEER OUTRANKS ALL OF THEM, because it is the only one that cannot
  // be wrong. Once `state` is 'clear' the player's input is gone, nothing
  // can hurt him and nothing he was in the middle of matters any more - so
  // it is set with force and the rest of this function is skipped rather
  // than left to argue with it. Putting it below the landing branch let a
  // player who reached the goal mid-jump land out of his cheer and stand
  // there breathing.
  if (state === 'clear') { if (s.anim.name !== 'cheer') s.anim.set('cheer', true); s.lock = 0; s.anim.advance(dt); return; }
  if (p.down > 0) { if (!s.wasDown) { s.anim.set('collapse', true); s.lock = 9; } }
  else if (s.wasDown) { s.anim.set('idle', true); s.lock = 0; }
  else if (hurtNow) { s.anim.set('hurt', true); s.lock = 17 / 60; }
  else if (landNow) { s.anim.set('land', true); s.lock = 14 / 60; }
  s.wasDown = p.down > 0;

  // The rifle has to TRAVEL. The idle holds it at ease, almost vertical, and
  // every other upright clip carries it across him; there was nothing in
  // between and no way to get there, so the muzzle moved 28 pixels in one
  // frame every time the stick went over or came back. go() puts a two-frame
  // bridge in the way: 'shoulder' when he is leaving the idle to move,
  // 'raise' when he is leaving it to fire on the spot, 'rest' coming back.
  // The fourth argument to set() is where the bridge lands, which is why the
  // same two frames can run into the run or into running fire.
  //
  // The airborne clips are deliberately NOT bridged. A jump is fast and
  // high-energy, the cut is smaller, and both bridges are drawn with feet on
  // the floor - borrowing them for a jump would fix 20 pixels of rifle by
  // putting his legs in the wrong place for four ticks.
  const bridging = { shoulder: 1, raise: 1, rest: 1 };
  const go = (name, keepPhase) => {
    const a = s.anim;
    const landing = bridging[a.name] ? a.after : a.name;
    if (landing === name) return;                   // there, or on the way
    if (landing === 'idle') a.set(name === 'shoot' ? 'raise' : 'shoulder', true, false, name);
    else if (name === 'idle') a.set('rest', true, false, name);
    else a.set(name, false, keepPhase);
  };

  if (s.anim.name === 'brake' && Math.abs(p.vx) > 1) s.lock = 0;       // never in the way of running off
  if (s.lock <= 0) {
    const moving = Math.abs(p.vx) > 1;
    if (!grounded) s.anim.set(p.vy < -20 ? 'rise' : 'fall');
    // The second argument to go carries the phase across. run and runShoot
    // are built from the same leg table on purpose, so restarting at frame
    // one every time the player squeezes the trigger snapped the legs back
    // to the contact pose - once going in and once coming out, twice a
    // burst, in the commonest thing anyone does in this game.
    else if (s.fire > 0) go(moving ? 'runShoot' : 'shoot', true);
    else if (!CLASSIC && !moving && /^run(Tired)?$/.test(s.anim.name)) { s.anim.set('brake', true); s.lock = 10 / 60; }
    else if (!CLASSIC && !moving && s.anim.name === 'brake') { /* settling: it hands on to rest by itself */ }
    else go(moving ? (!CLASSIC && p.wind < 30 ? 'runTired' : 'run') : 'idle', true);
  }
  // He digs his heels in when he turns at a run (drawing only).
  if (!CLASSIC && s.lock <= 0 && grounded && s.fire <= 0 && s.face && s.face !== p.facing && /^run(Tired)?$/.test(s.anim.name)) {
    s.anim.set('skid', true); s.lock = 9 / 60;
  }
  s.face = p.facing;
  s.anim.advance(dt);

  // FOOTSTEPS, hung on the run's two contact frames, where the STRIDE table
  // puts the heel ON the board, once per leg. soldier.js derives which
  // frames those are from the table, so a re-timed clip moves the steps with
  // it. Read from the clip rather than from a timer so the sound cannot
  // drift off the foot it belongs to; runShoot shares the leg table, so it
  // shares the steps. `which` is the leg, so left and right differ.
  //
  // `grounded` here holds by construction rather than by this test: in the
  // air the clip is rise or fall (above), never a run clip. It stays as the
  // statement of intent; test-audio.js checks the construction.
  const a = s.anim, onRun = a.name === 'run' || a.name === 'runShoot' || a.name === 'runTired';
  const foot = Soldier.runContacts.indexOf(a.i);
  if (onRun && grounded && a.i !== s.stepI && foot >= 0) Sfx.step(foot);
  s.stepI = onRun ? a.i : -1;
}

function drawPlayer() {
  const p = player;
  playerArt(artDt);
  const pose = art.anim.pose();
  const shove = art.kick > 0 ? -p.facing * 2 : 0;
  // Placed against the pose that is about to be blitted, and shoved with it.
  // Emitted before the invulnerability flicker's early return, so a shot
  // fired on a blinked-out frame still shows its flash - and cleared as it
  // is emitted, so a hold, which redraws without updating, cannot spawn it
  // three times.
  if (p.flashReq) {
    const m = Soldier.sheet.mark(pose, 'muzzle', p.facing);
    if (m) Fx.flash(p.x + m.x + shove, p.y + m.y, p.flashReq.ax, p.flashReq.ay);
    p.flashReq = null;
  }
  const glint = p.glint > 0;
  if (glint) p.glint -= artDt;
  // the flicker that says you cannot be hit again yet
  if (p.invuln > 0 && p.down <= 0 && Math.floor(stats.time * 14) % 2) return;
  Soldier.sheet.blit(ctx, pose, p.facing, p.x, p.y, shove, 0);
  // THE GRIMACE (Fahad, 2026-12-11): wading through the cushion he screws up
  // his face - the eye squeezed to a slit, the brow knitted down towards the
  // nose, teeth gritted where the mouth was. Painted over the face, off the
  // pose's own eye mark, so it sits on his face in every drawing.
  if (p.strain > 0) {
    const e = Soldier.sheet.mark(pose, 'eye', p.facing);
    if (e) {
      const f = p.facing, ex = Math.round(p.x + e.x + shove), ey = Math.round(p.y + e.y);
      ctx.fillStyle = '#dcbb95'; ctx.fillRect(ex - 1, ey - 1, 3, 1);           // clear the daylight row
      ctx.fillStyle = '#1d1a2e';
      ctx.fillRect(f > 0 ? ex - 1 : ex, ey, 2, 1);                               // the eye, a slit
      ctx.fillRect(ex - f, ey - 2, 1, 1); ctx.fillRect(ex, ey - 1, 1, 1);        // the brow, knitted
      ctx.fillStyle = '#fffaf2'; ctx.fillRect(ex - 1, ey + 3, 3, 1);             // gritted teeth
      ctx.fillStyle = '#8e6f52'; ctx.fillRect(ex, ey + 3, 1, 1);
    }
  }
  // THE RATCHET YOU CAN SEE: one click of the spring coming back is a pale
  // brass glint on his key, read off the pose's own key mark so it sits on
  // the key in every drawing. A cross of five whole pixels - no rotation,
  // no blur, the same rules as the tin it sits on.
  if (glint) {
    const k = Soldier.sheet.mark(pose, 'key', p.facing);
    if (k) {
      const gx = Math.round(p.x + k.x + shove), gy = Math.round(p.y + k.y);
      ctx.fillStyle = '#fff1b8';
      ctx.fillRect(gx, gy - 1, 1, 3); ctx.fillRect(gx - 1, gy, 3, 1);
    }
  }
}

// Which clip a rusty soldier is playing. The same split the player's art
// uses: the simulation owns the state, draw() owns the picture, and the
// picture is chosen from the state rather than set by whatever changed it.
// That is what lets hit-stop freeze the animation without the simulation
// ever hearing about it - artDt is zero on a frozen frame, and this gets
// artDt.
function rustyArt(e) {
  const a = e.anim;
  // Priority, highest first, and every branch reads a fact the SIMULATION
  // owns. Round 1's comment claimed this split and then derived the walking
  // state from a position difference measured inside draw() - see e.walking
  // in update() for what that cost.
  //
  // Being shot interrupts winding: the stagger is the counterplay, and now
  // that e.wind is zeroed with it, interrupting it actually costs him the
  // shot instead of just the picture.
  if (e.hurt > 0 && a.name !== 'hurt') a.set('hurt', true);
  else if (a.name === 'hurt' && !a.done) { /* let it finish */ }
  else if (e.wind > 0) a.set('wind');
  else if (e.fired > 0) a.set('shoot');
  // No carry here, and no phase declared. The previous version passed
  // carry: true and said in a comment that march and idle share a phase so a
  // soldier who stops for a frame does not restart his legs. They do not
  // share one - nothing in Rusty.clips declares a phase at all, and
  // sharesPhase also wants equal frame counts and equal holds, which a
  // six-frame march at seven ticks and a three-frame idle at twenty-odd
  // will never have. The guard was a no-op and the comment asserted it was
  // working, which is worse than not having it.
  //
  // It is not needed: e.walking comes from the simulation and is steady, so
  // this does not flap, and Anim.set returns early when the name has not
  // changed. phase/carry are for two clips that are the same cadence with a
  // different upper body - the hero's run and runShoot - and this character
  // has no such pair yet.
  else if (e.walking) a.set('march');
  else a.set('idle');
  // This line went missing in round 4 and nothing noticed for a whole
  // commit. Splitting mouseArt out of the bottom of this function closed
  // rustyArt one line early, so `a.advance` became the MOUSE's and the
  // rusty soldier stopped animating entirely - one frozen pose per clip,
  // through 182 green checks and a review that signed the character off.
  //
  // Every check that looks at his march drives `a.set`/`a.advance` itself,
  // or reads `anim.name` rather than `anim.pose()`, so not one of them was
  // looking at the thing that broke. There are two checks now: the strong
  // one below in this file, which asserts six distinct march DRAWINGS in
  // the running game, and a generic one in test-game.js that asserts every
  // character carrying an `anim` advances its pose on screen.
  a.advance(artDt);
}

// Which drawing the mouse is wearing, from the same rule: every branch reads
// a timer the simulation owns, in priority order, and nothing here looks at
// where it was last frame.
function mouseArt(e) {
  const a = e.anim;
  // Four branches, four timers, no "let it finish" case - the over-run clip
  // has no `next`, so it holds its last settled pose until `e.spent` runs
  // out and this switches it. The version with a `next` and a finish branch
  // disagreed with the simulation for one frame of every over-run.
  if (e.gather > 0) a.set('gather');
  else if (e.dash > 0) a.set('charge');
  else if (e.spent > 0) a.set('spent');
  else a.set('trot');
  a.advance(artDt);
}

function drawEnemy(e) {
  if (e.kind === 'b') return drawBoss(e);
  if (e.kind === 'v') return Over.drawBird(e);
  const flash = e.hurt > 0;
  let kx = e.knock > 0 ? Math.sign(e.kx) * (e.knock > 0.0333 ? 2 : 1) : 0;
  if (!CLASSIC && (e.wind > 0 || e.gather > 0 || e.state === 'judder')) kx += Math.floor(stats.time * 30) % 2 ? 1 : -1;   // it shakes as it winds up
  if (e.kind === 't') {
    rustyArt(e);
    // The hit flash is a BAKED pose, not a composite: every pose has a
    // white-highlighted twin in the atlas, so a toy being shot still costs
    // one drawImage. Highlights only, which is the rule phase 2 measured -
    // a white silhouette says THIS WAS REMOVED, and a rusty soldier has 2hp,
    // so most of the bullets that land on one do not remove it.
    const pose = e.anim.pose() + (flash ? 'Hit' : '');
    Rusty.sheet.blit(ctx, Rusty.sheet.has(pose) ? pose : e.anim.pose(), e.dir,
                     Math.round(e.x) + kx, Math.round(e.y));
  } else if (e.kind === 'r') {
    mouseArt(e);
    // One drawImage, from the baked atlas, exactly like the soldier. What
    // was here was live canvas work - two ellipses, an arc and a stroked
    // 1.5px line - which is why the mouse could not be posed at all: an
    // ellipse has no frames. It also meant the only character in the game
    // drawn with antialiasing was the one that moves fastest.
    const pose = e.anim.pose() + (flash ? 'Hit' : '');
    Mouse.sheet.blit(ctx, Mouse.sheet.has(pose) ? pose : e.anim.pose(), e.dir,
                     Math.round(e.x) + kx, Math.round(e.y));
  } else {
    jackArt(e);
    const pose = e.anim.pose() + (flash ? 'Hit' : '');
    Jack.sheet.blit(ctx, Jack.sheet.has(pose) ? pose : e.anim.pose(), e.dir,
                    Math.round(e.x) + kx, Math.round(e.y));
  }
}

// THE CAROUSEL (round 11): one blit for the carousel, one for the spider,
// both from carousel.js's baked atlases. The lights' chase is in the frames:
// a turning frame for each quarter of its spin, the lit bulbs swapping with
// it. Every state is drawn from the timers stepBoss owns, nothing else.
function drawBoss(e) {
  const x = Math.round(e.x), y = Math.round(e.y), S = Carousel.sheet, P = Carousel.spider;
  const f = ((Math.floor(e.spin * 4) % 4) + 4) % 4;
  // Its landing spot, marked on the floor from the moment it wakes.
  if (e.phase === 'wake' || e.phase === 'trundle' || e.phase === 'drop') {
    ctx.fillStyle = 'rgba(20,14,24,0.35)';
    ctx.fillRect(e.landX + 4, GROUND_ROW * TILE - 2, e.w - 8, 2);
    ctx.fillRect(e.landX + 10, GROUND_ROW * TILE - 3, e.w - 20, 1);
  }
  let pose;
  if (e.phase === 'asleep' || e.phase === 'wait') pose = 'sleep';
  // Waking, the lights flicker on: off, on, off, on.
  else if (e.phase === 'wake') pose = Math.floor(e.pt / BOSS.wake * 5) % 2 ? `t${f}${f & 1}` : 'sleep';
  else if (e.phase === 'grind') pose = `g${f}${Math.max(0, Carousel.rimBulbs - Math.floor(e.stopT / BOSS.grind * (Carousel.rimBulbs + 1)))}`;
  else if (e.phase === 'still') pose = 'stop';
  else pose = `t${f}${f & 1}`;
  const sw = Carousel.sbox.w, sx = Math.round(e.x + e.w / 2 + BOSS.orbit * Math.sin(e.th) - sw / 2);
  const step = Math.floor(e.th * 4) & 1 ? '2' : '1';
  const open = e.alive && e.phase === 'fight';
  const out = open && spiderOut(e);
  const kx = e.alive && e.knock > 0 ? Math.sign(e.kx) * (e.knock > 0.0333 ? 2 : 1) : 0;
  const worn = CLASSIC ? 0 : Scenes.carousel(e, x, y);
  if (worn) Carousel.damaged().blit(ctx, `${pose}d${worn}`, 1, x, y); else S.blit(ctx, pose, 1, x, y);
  // The spider behind is drawn over the carousel too, and reads as behind by
  // being dimmer, eyeless and higher on the base: drawn under it, the centre
  // pole cut it in two at the back (47% readable; the designer's ruling,
  // 2026-12-17).
  if (out && !bossFront(e)) P.blit(ctx, e.hop > 0 ? 'hop' : 'behind' + step, -1, sx, y + 53 - Carousel.sbox.h);
  else if (out && bossFront(e)) {
    const name = (e.hop > 0 ? 'hop' : 'front' + step) + (e.hurt > 0 && e.hop <= 0 ? 'Hit' : '');
    P.blit(ctx, P.has(name) ? name : 'front' + step, 1, sx + kx, y + 60 - Carousel.sbox.h);
  } else if (open && !e.up) P.blit(ctx, 'hide', 1, x + e.w / 2 - sw / 2, y + 48);
  else if (!e.alive) P.blit(ctx, 'back', 1, x + e.w / 2 - sw / 2, y + 60 - Carousel.sbox.h);
}

// The jack's clip, chosen from the state machine and nothing else.
//
// Five states, five clips, one branch each, and no "let it finish" case
// anywhere: every one of these is a timer update() owns, so the drawing can
// be a plain lookup rather than a negotiation between the clip's length and
// the simulation's clock. The two exceptions earn themselves - `hurt` plays
// out because being shot interrupts whatever was happening, and `shoot`
// plays out over the top of `up` because the shot is an event inside that
// state rather than a state of its own.
//
// The last line is the one that matters most and it is the one that went
// missing in round 4. a.advance is what puts the atlas on the screen; set()
// only chooses which strip to read. The rusty soldier spent a whole commit
// frozen on one pose per clip because this line ended up inside the wrong
// function, and all 182 checks stayed green. test-game.js now plays the real
// frame and asserts every character advances the clip it is PLAYING.
function jackArt(e) {
  const a = e.anim;
  // THE SEALED STATES TAKE THE CLIP BACK, and they are first for that
  // reason. A toy that cannot be shot must not be drawn as a toy you would
  // shoot at.
  //
  // This read `if (e.hurt > 0 ...) else if (a.name === 'hurt' && !a.done)`
  // FIRST, so a flinch could outlive the state that started it. A bullet
  // landing in the last third of `drop` carried `hurt` into `hide`, and the
  // game then drew `hurt2` - lid 7, head out at rise 17, cap and all - on a
  // jack that `sealed()` makes immune to bullets, invisible to auto-aim and
  // free to walk into. Measured: eight frames per hit, and twenty-seven
  // across one run with the trigger held.
  //
  // It is the same fault this character already shipped once, which the
  // round was pleased with itself for catching: the set of drawings a state
  // can show is NOT the set its author listed, it is whatever outlives its
  // clip. The check that was meant to carry that lesson could not see this
  // one because it read a list of seven pose names typed by hand. It asks
  // the running game now.
  if (e.state === 'hide') a.set('shut');
  else if (e.state === 'judder') a.set('judder');
  else if (e.hurt > 0 && a.name !== 'hurt') a.set('hurt', true);
  else if (a.name === 'hurt' && !a.done) { /* the flinch finishes */ }
  else if (a.name === 'shoot' && !a.done && e.state === 'up') { /* the shot finishes */ }
  else if (e.state === 'rise') a.set('rise');
  else if (e.state === 'drop') a.set('drop');
  else a.set('up');
  a.advance(artDt);
}

// How big each toy is once it is down. The fallen drawings are separate
// drawings rather than the standing ones turned on their side, which is
// the honest version of the same promise: a drawing knows where its own
// floor is, and it can die in character. The mouse ends on its back with
// its legs in the air; the jack's lid simply shuts.
const FALLEN = { t: { w: 26, h: 14 }, r: { w: 24, h: 11 }, s: { w: 24, h: 18 } };

// And how big it is on the way down. Between the living toy and the flat one
// there was no frame at all: the toy was standing, and then it was lying,
// and hit-stop froze on the second of those. Hit-stop exists to let the eye
// land on the moment of impact, and the moment of impact is the toy STARTING
// to go over - which did not exist as a picture. Three frames of it now do.
// The mouse's was 20x11 against a flat 24x11 and a living 12: the player saw
// an ellipse become a slab and then a slab become a slightly wider slab,
// which is no topple at all. A thing on wheels does not topple, it PITCHES -
// so it is 16 tall now, nose into the boards and tail in the air, which is a
// different silhouette from both the living toy and the corpse. That is the
// whole job of the middle frame of a death.
const TIPPING = { t: { w: 20, h: 20 }, r: { w: 20, h: 16 }, s: { w: 24, h: 20 } };

// Mid-topple, head toward the way it is falling; drawCorpse mirrors them,
// the same as the flat ones, and like those they are flat fillRect only.
function drawTipping(kind, x, y, flash) {
  const lit = col => (flash ? '#ffffff' : col);
  const R2 = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + a, y + b, w, h); };
  if (kind === 't') {
    const T = Rusty.palette;                                   // see drawFallen
    R2(0, 0, 5, 2, T.rust.mid);                                // the cap, already off
    R2(4, 3, 6, 6, T.face.light); R2(4, 3, 6, 2, lit(T.face.lit));
    R2(7, 5, 2, 2, T.rust.dark);                               // the eye
    R2(1, 9, 8, 2, T.steel.body);                              // the rifle; see drawFallen
    // The torso is a staircase whose steps OVERLAP. Separated 6x5 and 5x3
    // blocks with a gap at every riser read as loose debris at 3x, not as a
    // body: he was 36% filled going over against 95% standing up. A
    // staircase is still how a pixel drawing tilts - the rifle above uses
    // one - but a staircase that is the body itself needs its risers in.
    R2(7, 7, 7, 5, T.rust.body); R2(10, 10, 7, 5, T.rust.body);
    R2(13, 13, 6, 5, T.rust.body);
    // ONE lit row per step, not two. `rust.lit` is luma 147 and the floor
    // he lies on is 28% at 133 and 36% at 103, so that tone sits within 20
    // luma of 37% of the boards. At two rows a step it was 26% of this
    // drawing - a mass in the floor's own value range, not the sparse lit
    // edge the rule allows. At one row it is 14%.
    //
    // Inherited, not introduced: the old `#bb8a6a` measured luma 149 and
    // the identical 37%. What the repaint did fix is the body underneath
    // it, and that was the serious one - the old torso at luma 118 was
    // within 20 of SEVENTY-FIVE per cent of the floor, which is not a
    // contrast problem but camouflage. `rust.body` is 7%.
    R2(7, 7, 7, 1, lit(T.rust.lit)); R2(10, 10, 7, 1, lit(T.rust.lit));
    R2(13, 13, 6, 1, lit(T.rust.lit));
    R2(12, 17, 5, 3, T.rust.body);                             // the legs, trailing
    R2(15, 16, 5, 4, T.rust.mid); R2(18, 16, 2, 4, T.steel.dark);
  } else if (kind === 'r') {
    R2(17, 1, 3, 1, '#6f6882'); R2(14, 2, 4, 1, '#6f6882');    // the tail, up
    R2(13, 3, 3, 3, '#6f6882'); R2(14, 4, 1, 1, '#241f2c');    // back wheel, off the boards
    R2(9, 2, 2, 4, '#bd9a3c'); R2(8, 2, 4, 1, '#bd9a3c');      // the key, last seen here
    R2(6, 6, 11, 4, '#b3abc4'); R2(7, 6, 9, 2, lit('#d3cde0'));
    R2(3, 9, 11, 4, '#b3abc4'); R2(4, 9, 9, 2, lit('#d3cde0'));
    R2(4, 12, 10, 2, '#6f6882');
    R2(5, 13, 3, 3, '#6f6882'); R2(6, 14, 1, 1, '#241f2c');    // front wheel, driven in
    R2(0, 11, 5, 5, '#b3abc4'); R2(1, 12, 1, 1, '#241f2c');    // the head, down
  } else {
    const J = Jack.palette;                                    // see drawFallen
    R2(14, 2, 7, 2, J.box.mid); R2(19, 0, 5, 2, J.box.mid);    // the lid, leaving
    R2(5, 7, 2, 1, J.steel.light); R2(3, 6, 2, 1, J.steel.light);  // the spring, stretched
    R2(4, 5, 2, 1, J.steel.light); R2(2, 4, 2, 1, J.steel.light);
    R2(6, 8, 14, 4, J.box.body); R2(6, 8, 14, 2, lit(J.box.light));
    R2(8, 12, 14, 4, J.box.body); R2(10, 16, 12, 4, J.box.shade); // the box, on its corner
    R2(0, 2, 5, 3, J.paint.body);                              // the hat, going
    R2(0, 6, 6, 6, J.cream.body); R2(0, 6, 6, 2, lit(J.cream.lit)); // the head, over the lip
    R2(2, 9, 2, 2, J.steel.dark); R2(5, 9, 1, 2, J.steel.dark);
  }
}

function drawCorpse(c) {
  const f = FALLEN[c.kind];
  ctx.globalAlpha = Math.min(1, c.life / 0.45);
  ctx.save();
  // Mirroring only - an integer reflection matrix, so every pixel still
  // lands on a whole pixel. There is no rotation anywhere in here.
  if (c.dir > 0) { ctx.translate(Math.round(c.x) * 2 + f.w, 0); ctx.scale(-1, 1); }
  if (c.tilt > 0) {
    // Bottom-aligned on the flat footprint, so it does not hop when it
    // settles. The tipping drawing is taller than the flat one because the
    // toy is not down yet.
    const g = TIPPING[c.kind];
    drawTipping(c.kind, Math.round(c.x), Math.round(c.y) + f.h - g.h, c.flash > 0);
  } else {
    drawFallen(c.kind, Math.round(c.x), Math.round(c.y), c.flash > 0);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// The three lying drawings, head to the left; drawCorpse mirrors them. These
// are flat fillRect only - no arc, no ellipse, no stroke.
//
// THE CORPSE IS PART OF THE CHARACTER AND IT IS PAINTED LAST, WHICH IS HOW
// IT GETS LEFT BEHIND. This comment used to claim the corpses were the one
// set of drawings already on the hero's settled palette and the living toys
// were not. Phase 3 has inverted that one character at a time, and twice
// the inversion was noticed only when somebody opened a screenshot: round 4
// put the mouse's corpse onto its living palette, and round 5 repainted the
// living jack and left its corpse behind - so for a commit the jack died by
// turning from a near-black navy crate with a cream head into a bright mid
// blue box with a lavender head, crate luma 32 to 110, which is the exact
// colour jack.js names as the mistake it was correcting.
//
// Nothing in any suite can see this. Every palette and contrast check in
// the project reads a character's baked atlas, and these are fillRect in
// game.js. So the jack's are written against `Jack.palette` directly rather
// than copied as hex, which is one better than the mouse's - there is no
// second copy to drift. The rusty soldier's thirteen colours are still
// hand-typed and still his own; that is round 6's to finish.
//
// `lit` is the hit flash, and it takes the HIGHLIGHTS only. Swapping the base
// colour made the toy a white block with a dark cap for the whole of hit-stop:
// a flash is meant to say this was hit, not this was removed, and the player
// should still be able to read which toy it was while it happens.
function drawFallen(kind, x, y, flash) {
  const lit = col => (flash ? '#ffffff' : col);
  const R2 = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + a, y + b, w, h); };
  if (kind === 't') {
    // A rusty soldier on his side, 26x14. The rifle lies flat along the
    // bottom row pointing away from him; the cap and the pale face block with
    // the dark eye in it are what a player matches to the living toy.
    // The cap is OFF, lying clear of his head, and the rifle is propped
    // across him rising to the right. Both are in the outline, which is the
    // only place detail survives at 3x: round 3 answered "he reads as a box
    // with a face on it" with an interior colour break, and rows 4 to 13
    // stayed occupied from x2 to x25 with no notch anywhere along the top.
    // A tin soldier whose shako has come off is instantly a dead tin
    // soldier, and it is the trick the jack's hat was already pulling.
    // PAINTED FROM HIS OWN LIVING RAMPS, by reference. He was the last of
    // the three still dying into a palette that shared not one colour with
    // the toy the player had been shooting at - fourteen of them, caught by
    // a check rather than by eye only because round 6 generalised the one
    // that caught the jack.
    //
    // This was not the jack's find-and-replace. His old corpse tones were
    // chosen against the ORANGE FLOOR he lies on, which is where he has the
    // least contrast in the game, so the fear was that his own ramps would
    // read worse. Measured, they read better: the floor's two commonest
    // tones are luma 103 and 133, the old torso was 118 - between them - and
    // `rust.body` is 66, which is 37 clear. The living palette was built for
    // this floor in the first place. `rust.lit` at 147 stays as the top two
    // rows only, the sparse lit edge of a dark mass, which is the same
    // argument the jack's crate makes.
    const T = Rusty.palette;
    R2(0, 2, 5, 3, T.rust.mid); R2(0, 5, 6, 1, T.rust.shade);    // the cap, knocked off
    R2(7, 5, 7, 9, T.face.light); R2(7, 5, 7, 2, lit(T.face.lit)); R2(7, 12, 7, 2, T.face.dark);
    R2(11, 7, 2, 2, T.rust.dark);                                // the eye, sideways
    // The rifle, in three steps - a staircase is how a pixel drawing tilts -
    // with the muzzle above the body line instead of hidden along the boards.
    //
    // THE BAR IS NOT SEEN AGAINST THE FLOOR. The first version reasoned
    // that steel at luma 146 "would sit 13 from the floor" and dropped it
    // to `steel.shade` - and that optimised against a quarter of what is
    // actually behind it. Measured on the ring of background pixels within
    // two of this corpse where it falls, the level gives it 24.6%
    // floorboard and 75.4% WALLPAPER, and against the wallpaper's dominant
    // #3e3d59 `steel.shade` is dE 8.8 and ONE luma away. A corpse lies on
    // the floor and is seen against the wall behind it; the bar had been
    // aimed at the surface it rests on.
    //
    // `steel.body` (#5c6578) is luma 100.5 - 36 clear of the wallpaper's
    // 64.5, and 2 luma BELOW the commonest floorboard tone at 102.5.
    // Against the floor it does not separate by value at all; it
    // separates by hue, dE 43, blue-grey on orange-brown. Which is a
    // stronger answer than a luma gap and the opposite kind of answer,
    // and it is the mouse's own argument arriving a third time.
    //
    // What it loses to is the LAMPLIT stretch of wall: dE 11.8 against
    // #5b5270, under the dE 12 the legibility check calls separation,
    // which is exactly why only 5 of its 27 pixels count on the x 2362
    // shelf. That is the number phase 4 has to beat if this detail is
    // worth more work.
    //
    // (Three wrong versions of this clause. The 95 came from the round-6
    // review and I copied it instead of measuring. The "8 clear of 103"
    // was that same review's subtraction, 103 - 95, which I then carried
    // over the top of the corrected 100.5 - so the sentence contradicted
    // itself inside one clause. A reviewer's number is still a number I
    // am responsible for checking, and this is twice it was not.)
    R2(12, 3, 5, 2, T.steel.body); R2(16, 2, 5, 2, T.steel.body);
    R2(20, 1, 5, 2, T.steel.body); R2(24, 1, 1, 1, T.steel.lit);
    R2(14, 5, 1, 9, T.rust.shade);                               // the shoulder
    R2(15, 5, 6, 9, T.rust.body); R2(15, 5, 6, 2, lit(T.rust.lit)); R2(15, 12, 6, 2, T.rust.shade);
    // The legs continue the body line below the spine, and the lower boot
    // reaches the boards - two stubs ABOVE the torso read as fins, and left
    // the far end of him two pixels up in the air.
    //
    // Two legs with a row of boards showing between them, not one dark mass.
    // The near leg takes the torso's own tone and the far leg a shade back,
    // which is the only thing that makes the gap read as a gap rather than as
    // a chip out of his hip. Drawn dark, they were a shadow on the end of him.
    R2(20, 5, 5, 4, T.rust.mid); R2(24, 5, 2, 4, T.steel.dark); // the far leg
    R2(20, 10, 5, 4, T.rust.body); R2(24, 10, 2, 4, T.steel.dark); // the near one, boot caps
    // A rust patch, and it used to be `rgba(190,120,70,0.55)`. A translucent
    // fill over an opaque one makes a NEW opaque colour that belongs to no
    // ramp at all - invisible to any check reading source, and the reason
    // the orphan count here was fourteen rather than thirteen.
    R2(16, 8, 3, 2, T.rust.shade);                               // rust
  } else if (kind === 'r') {
    // A wind-up mouse on its back, 24x11: wheels up, key up, tail trailing.
    // It had four one-pixel LEGS, which the living mouse does not have - a
    // toy that gains anatomy when it dies is a continuity break, and at one
    // pixel wide they would not survive the first scale change anyway. The
    // tail is the second-most identifiable thing about it after the key and
    // it was a 2-pixel stub.
    // Wheels with their corners knocked off and a one-pixel hub, not
    // rectangles with a letterbox slot in them: at 3x those read as two
    // small crates. A wheel at this size needs a round corner or a hub and
    // these had neither.
    for (const wx of [4, 14]) {
      R2(wx + 1, 1, 2, 1, '#6f6882');
      R2(wx, 2, 4, 1, '#6f6882');
      R2(wx + 1, 3, 2, 1, '#6f6882');
      R2(wx + 1, 2, 1, 1, '#241f2c');                            // the hub
    }
    // No key. A toy lying on its BACK cannot be showing you its back, and
    // the key was both the brightest thing on the corpse and the one element
    // that should not have been visible at all. It is in the tipping drawing
    // instead, which is the last frame you see it - and losing it here is
    // what makes this picture the underside of a toy you are never otherwise
    // allowed to see the underside of.
    R2(3, 4, 14, 1, lit('#d3cde0'));                             // corners off, both ends
    R2(2, 5, 16, 1, lit('#d3cde0'));
    R2(2, 6, 16, 3, '#b3abc4');
    R2(3, 9, 14, 2, '#6f6882');
    R2(1, 5, 4, 4, '#b3abc4'); R2(2, 6, 1, 1, '#241f2c');        // head, with a small eye
    R2(18, 7, 3, 1, '#6f6882'); R2(21, 8, 3, 1, '#6f6882');      // the tail, limp
  } else {
    // A jack-in-the-box, 24x18: lid sprung open and bent, head slumped out
    // over the lip, spring kinked.
    //
    // It used to be the box with the lid SHUT, which is the same picture as a
    // live jack hiding - and a hiding jack is invulnerable and about to shoot
    // you. For the 1.3 seconds the body lasts, a player who looked away could
    // not tell whether they had killed it or it had hidden. A toy that dies by
    // becoming invisible is the fault this whole phase exists to fix.
    //
    // The colours come from Jack.palette, not from hex typed here, so the
    // dead jack cannot be a different toy from the living one again.
    const J = Jack.palette;
    R2(8, 8, 16, 10, J.box.body); R2(9, 9, 14, 2, lit(J.box.light)); R2(8, 15, 16, 3, J.box.shade);
    // The lid, in three steps rather than a rotation - a staircase is how a
    // pixel drawing tilts.
    R2(10, 5, 7, 2, J.box.mid); R2(15, 3, 6, 2, J.box.mid); R2(19, 2, 5, 2, J.box.mid);
    // The living lid's brass rim, on the dead one too (stage C): it is the
    // same lid, and a corpse in colours the living toy never wore is the
    // continuity break this function was rebuilt to remove.
    R2(10, 5, 7, 1, lit(J.brass.lit)); R2(15, 3, 6, 1, lit(J.brass.lit)); R2(19, 2, 5, 1, lit(J.brass.lit));
    R2(7, 9, 2, 1, J.steel.light); R2(5, 8, 2, 1, J.steel.light);   // the spring, kinked
    R2(6, 10, 2, 1, J.steel.light); R2(4, 10, 2, 1, J.steel.light);
    R2(0, 8, 5, 3, J.paint.body); R2(1, 7, 3, 1, J.paint.shade);    // the hat, come off
    R2(0, 11, 7, 7, J.cream.body); R2(0, 11, 7, 2, lit(J.cream.lit)); // the head, slumped
    R2(2, 14, 2, 2, J.steel.dark); R2(5, 14, 1, 2, J.steel.dark);
  }
}

function drawKey(p) {
  drawKeySprite(Math.round(p.x + 1), Math.round(p.y + 1 + Math.sin(stats.time * 4 + p.x) * 2));
}

// A little toy whose spring has run down. Wind its key and it gets back up and
// hands over the spread gun. (Deliberately a clockwork idea rather than a
// tied-up prisoner, which is someone else's.)
// One drawImage, like every other character. What was here before was
// `arc` for the ears and `rotate` for the key, in a game whose corpse
// drawings carry a comment boasting there is no rotation anywhere in them -
// because a rotated pixel lands between pixels and tin does not blur at the
// edges. It also had exactly two states, slumped and up, with nothing in
// between: the one moment of kindness in the level happened between two
// frames.
function drawRescue(t) {
  // The camera is already in the transform at this point - draw() has
  // translated by -cam.x - so this takes world coordinates like every
  // other blit in the frame.
  // `artDt`, not dt, and for the reason every other character uses it: it
  // is zero on a frozen frame, so the toy holds still through hit-stop
  // along with everything else rather than being the one thing on screen
  // that keeps moving while the game has stopped.
  //
  // THE SIMULATION DOES NOT DRIVE THIS ONE PAST THE FIRST TICK, which is
  // different from every character before it and is the point. `wind` is
  // set once, when the player touches it; after that `next` carries it
  // through rise, salute and idle on its own. There is no state machine
  // here to disagree with the drawing, because there is no state here
  // besides `freed`.
  t.anim.advance(artDt);
  Rescue.sheet.blit(ctx, t.anim.pose(), 1, Math.round(t.x), Math.round(t.y));
}


// ------------------------------------------------- the wind's ratchet --
// See RATCHET_STEP. Driven by the game clock, so a test that steps update()
// sees the same notches a player does, and a pause holds them.
// Only a KEY winds the bar a notch at a time. Coming back from a collapse
// at full wind used to ratchet too - ten of the spring's clicks over half a
// second with the bar reading nearly empty (REVIEW-L1-R2, finding 7) - so a
// rise that is not a key's shows at once.
const ratchet = { shown: -1, next: 0, turn: false, clicks: 0, armed: false };
function keyTaken() {
  ratchet.armed = true;
  // At full wind there is nothing to wind, but the key still turns once
  // and clicks, so taking it is seen (REVIEW-L1-R2, finding 8).
  if (ratchet.shown >= 100 || player.wind <= ratchet.shown) { ratchet.turn = !ratchet.turn; ratchet.clicks++; Sfx.rewind(); }
}
function ratchetWind() {
  // Standing, he shows at least 1%: the drain can leave a hit at 25.0-25.5
  // standing him at 0.3, and the bar read empty (REVIEW-EX-R8 m1).
  const real = player.wind > 0 ? Math.max(1, Math.round(player.wind)) : 0;
  if (ratchet.shown < 0 || real <= ratchet.shown || !ratchet.armed) { ratchet.shown = real; ratchet.next = stats.time; ratchet.armed = false; return real; }
  while (ratchet.shown < real && stats.time >= ratchet.next) {
    ratchet.shown = Math.min(real, ratchet.shown + RATCHET_NOTCH);
    ratchet.next = Math.max(ratchet.next, stats.time - RATCHET_STEP) + RATCHET_STEP;
    ratchet.turn = !ratchet.turn; ratchet.clicks++;
    Sfx.rewind();                              // the same click the gun's spring makes
  }
  if (ratchet.shown >= real) ratchet.armed = false;
  return ratchet.shown;
}

// --------------------------------------------------- the clear sequence --
// LEVEL CLEAR AS ONE BEAT (stage D; LEVEL1-ROUNDS-PLAN "done" item 6). It
// used to be a dimmed panel that appeared on the frame he touched the box,
// every line of it at once. Now, in order: he hops into the open box as the
// sting plays; the room dims; the stats come up a line at a time, each with
// a click; the rank lands; the best is checked and kept; and only then the
// way to play again, with what comes after level 1. Any key or tap skips to
// the end. Times are seconds from the touch.
const OUTRO = { hop: 0.45, pop: 0.7, panel: 0.75, lines: 1.0, line: 0.28, rank: 2.25, best: 2.7, end: 3.0 };
// THE RANK. Every part of a run the player can see on the stats, out of
// 100 (accuracy is shown but not ranked: the spring already costs a wasted
// shot, and ranking hits would teach holding fire back from toys you can
// barely see):
//   toys stopped, out of all of them ........................ 40
//   toys rescued, out of all of them ......................... 10
//   collapses: 25 with none, 6.25 less for each, none after 4 25
//   time: 25 at RANK_FAST seconds or quicker, none at RANK_SLOW 25
// The letters are set against the person bot (0.2-0.4 s reactions), not
// the careful one, which plays perfectly: its median run is a C, and a run
// with every toy stopped and rescued, no collapse, inside about 72 s is an
// A. The table and the bots' scores are in FOR-FAHAD.md, as a taste call.
// 46 and 91, not 45 and 90, since layout C (excitement round 5): the
// careful bot's median desktop time went from 44.4 s to 45.4 s with the
// longer level, so both ends moved by that second. A re-baseline for the
// level's length, not the rank's re-scale; the letter bars did not move.
const RANK_FAST = 46, RANK_SLOW = 91;
// B is 70, not 65: at 65 the sprayer - fire held, running through - scored
// 65.7, a B, above the person bot that stops to aim. Holding fire and running
// is what stage C made cost, and the rank should not pay for it.
const RANKS = [['A', 85, '#ffd36e'], ['B', 70, '#bfe3c8'], ['C', 40, '#c9d2e3'], ['D', 0, '#d8a08a']];
function runScore(s = stats) {
  const toys = enemies.length, kept = rescues.length;
  const parts = {
    toys: toys ? 40 * s.kills / toys : 40,
    rescued: kept ? 10 * s.rescued / kept : 10,
    collapses: 25 * Math.max(0, 1 - s.deaths / 4),
    time: 25 * Math.max(0, Math.min(1, (rankSlow() - s.time) / (rankSlow() - rankFast()))),
  };
  const score = parts.toys + parts.rescued + parts.collapses + parts.time;
  const [rank, , colour] = RANKS.find(([, at]) => score >= at - 1e-9);
  return { score, rank, colour, parts };
}
// Your best, kept on this device: the quickest clear and the best score,
// separately, so a fast scrappy run and a slow clean one both count.
let BEST_KEY = 'ts-best-1';
function readBest() {
  // Every field checked: a record with no number for its time froze every
  // clear on the device for good (REVIEW-L1-R2, finding 3). Anything else is
  // treated as no best at all.
  try {
    const b = JSON.parse(localStorage.getItem(BEST_KEY) || 'null');
    return b && Number.isFinite(b.score) && Number.isFinite(b.time) && RANKS.some(([r]) => r === b.rank) ? b : null;
  }
  catch (e) { return null; }
}
// A split at the flag just touched: against the split your best time set
// there, or the time itself when there is none. A quicker split is green
// ('faster') only with at least the best run's toys stopped by this flag;
// otherwise it is plain white ('level'). A best kept before round 10b has no
// toy counts: its quicker splits are white until a new best time stores them.
function flagSplit(i) {
  stats.splits[i] = stats.time;
  stats.splitToys[i] = stats.kills;
  const b = readBest(), was = b && Array.isArray(b.splits) && Number.isFinite(b.splits[i]) ? b.splits[i] : null;
  const wasToys = b && Array.isArray(b.toys) && Number.isFinite(b.toys[i]) ? b.toys[i] : null;
  let text = `flag ${i + 1}  `, cls = '';
  if (was === null) text += stats.time.toFixed(1) + 's';
  else {
    const d = Math.round((stats.time - was) * 10) / 10;
    text += (d > 0 ? '+' : d < 0 ? '\u2212' : '\u00b1') + Math.abs(d).toFixed(1);
    cls = d > 0 ? 'slower' : wasToys !== null && stats.kills >= wasToys ? 'faster' : 'level';
  }
  splitShown = { text, cls, until: stats.time + SPLIT_SHOW };
}
function writeBest(b) { try { localStorage.setItem(BEST_KEY, JSON.stringify(b)); return true; } catch (e) { return false; } }

let outro = null;
function beginOutro() {
  const g = spawn.goal;
  outro = { t: 0, sx: player.x, sy: player.y, gx: g ? g.x + g.w / 2 - player.w / 2 : player.x, gy: g ? g.y : player.y,
            r: runScore(), was: readBest(), kept: false, said: 0 };
  if (againBtn) againBtn.style.display = 'none';
}
// The hero's way into the box: a hop over its rim, down out of sight, then
// up again to the waist, cheering, as the room dims.
function outroHero(t) {
  const o = outro;
  if (t < OUTRO.hop) {
    const u = t / OUTRO.hop;
    return { x: o.sx + (o.gx - o.sx) * u, y: o.sy + (o.gy + 6 - o.sy) * u - 34 * Math.sin(Math.PI * u) };
  }
  if (t < OUTRO.pop) return { x: o.gx, y: o.gy + 6 };
  const u = Math.min(1, (t - OUTRO.pop) / 0.12);
  return { x: o.gx, y: o.gy + 6 - 28 * u };
}
function outroStep(dt) {
  if (!outro) beginOutro();
  const o = outro, t0 = o.t;
  stepBoxLid(dt);
  o.t = Math.min(OUTRO.end, o.t + dt);
  const crossed = at => t0 < at && o.t >= at;
  const h = outroHero(o.t); player.x = h.x; player.y = h.y; player.vx = player.vy = 0;
  if (!o.quiet) for (let i = 0; i < 4; i++) if (crossed(OUTRO.lines + i * OUTRO.line)) Sfx.rewind();
  if (crossed(OUTRO.rank)) Sfx.checkpoint();
  if (o.t >= OUTRO.best && !o.kept) keepBest();
  if (crossed(OUTRO.end) && againBtn) againBtn.style.display = 'block';
}
// A skip does nothing before the room has dimmed: a fire or jump tap as he
// reached the box skipped the whole beat from its first frame, unseen
// (REVIEW-L1-R2, finding 6). After it, the lines come up at once, without
// their four clicks piled on one frame - only the rank's chime.
function outroSkip() {
  if (!outro) beginOutro();
  if (outro.t < OUTRO.panel) return false;
  outro.quiet = true;
  const left = OUTRO.end - outro.t;
  if (left > 0) outroStep(left);
  outro.quiet = false;
  return true;
}
function keepBest() {
  const o = outro, w = o.was, r = o.r;
  o.kept = true;
  o.newTime = !w || stats.time < w.time;
  o.newScore = !w || r.score > w.score;
  Over.keep(o.newTime);
  o.best = { time: o.newTime ? stats.time : w.time, score: o.newScore ? r.score : w.score, rank: o.newScore ? r.rank : w.rank };
  // The splits of the run that set the best time (round 10), and the marks,
  // kept once earned.
  const wasSplits = w && Array.isArray(w.splits) ? w.splits : null;
  const splits = o.newTime ? spawn.checks.map((c, i) => Number.isFinite(stats.splits[i]) ? stats.splits[i] : null) : wasSplits;
  if (splits) o.best.splits = splits;
  // ...and the toys stopped by each flag in that same run (round 10b), so a
  // later split is green only with at least as many. An old best has none.
  const wasToys = w && Array.isArray(w.toys) ? w.toys : null;
  const toys = o.newTime ? spawn.checks.map((c, i) => Number.isFinite(stats.splitToys[i]) ? stats.splitToys[i] : null) : wasToys;
  if (toys) o.best.toys = toys;
  const wm = (w && w.marks) || {};
  o.marksBefore = { every: !!wm.every, clean: !!wm.clean };
  o.best.marks = { every: o.marksBefore.every || stats.kills === enemies.length, clean: o.marksBefore.clean || stats.deaths === 0 };
  // "NEW BEST RANK" only when the letter goes up: a C after a C was called
  // one because the score inside it rose (REVIEW-L1-R2, finding 2). And
  // nothing is claimed new when nothing could be kept (finding 9).
  const order = RANKS.map(([x]) => x);
  o.newRank = !w || order.indexOf(r.rank) < order.indexOf(w.rank);
  o.stored = writeBest(o.best);
}
// Only what the hero is in front of: inside the box he is drawn above its
// rim and no lower. Called with the world transform already set.
function clipToBox() {
  if (state !== 'clear' || !outro || !spawn.goal || outro.t < OUTRO.hop * 0.6) return;
  const g = spawn.goal;
  ctx.beginPath(); ctx.rect(g.x - 200, g.y - 400, g.w + 400, 400 + 3); ctx.clip();
}
// WHAT WOULD LIFT THE RANK MOST (REVIEW-L1-R6, S3): of the four parts, the
// one with the most points still to win, said in a few words - two very
// different clears both came out C, and the card only said "play again".
function rankLever(r, s = stats) {
  const P = r.parts, toys = enemies.length, left = toys - s.kills;
  const gains = [
    ['toys', 40 - P.toys, `stop the ${left} ${left === 1 ? 'toy' : 'toys'} still going`],
    // Time counts only under RANK_SLOW: a slow first clear needs to hear that
    // number, not the one for full marks (REVIEW-L1-R7).
    ['time', 25 - P.time, s.time >= rankSlow() ? `a run under ${rankSlow()}s - time counts from there` : `a quicker run - full marks for time at ${rankFast()}s`],
    ['collapses', 25 - P.collapses, 'fewer collapses'],
    ['rescued', 10 - P.rescued, 'wind up the run-down toy'],
  ].sort((a, b) => b[1] - a[1]);
  return gains[0][2];
}
function drawOutro() {
  if (!outro) beginOutro();
  const t = outro.t, r = runScore();
  const fade = Math.max(0, Math.min(1, (t - OUTRO.panel) / 0.3));
  if (fade <= 0) return;
  // The room dims, and he is drawn again on top of the dim, at full
  // brightness, the one thing on the clear screen that is not dimmed (round 6
  // of phase 3: a cheer under a panel is a cheer nobody sees). Clipped at the
  // box's rim like the first time, and moved with any shake still in flight.
  ctx.fillStyle = `rgba(16,18,28,${((CLASSIC ? 0.62 : 0.78) * fade).toFixed(3)})`; ctx.fillRect(-W, 0, 3 * W, H);
  const kk = shakeOffset();
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, -View.top);        // he stands in the world's own pixels, not the panel's
  if (spawn.goal && t >= OUTRO.hop * 0.6) {
    const g = spawn.goal;
    ctx.beginPath(); ctx.rect(0, 0, View.w, Math.round(g.y - cam.y) + 3 + kk.y); ctx.clip();
  }
  Soldier.sheet.blit(ctx, art.anim.pose(), player.facing,
                     Math.round(player.x) - Math.round(cam.x) + kk.x, Math.round(player.y) - Math.round(cam.y) + kk.y);
  ctx.restore();
  if (!CLASSIC) More.ending(t);
  ctx.globalAlpha = fade;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd36e'; ctx.font = 'bold 26px system-ui';
  ctx.fillText('LEVEL CLEAR', W / 2, 66);
  ctx.globalAlpha = 1;
  // The stats, a line at a time, each out of its total so a player can see
  // what they missed.
  const toys = enemies.length;
  const acc = stats.aimed ? `   accuracy ${Math.round(stats.aimedHits / stats.aimed * 100)}%` : '';
  const lines = [
    `toys stopped ${stats.kills}/${toys}`,
    `rescued ${stats.rescued}/${rescues.length}`,
    `time ${stats.time.toFixed(1)}s`,
    `collapses ${stats.deaths}` + (stats.rescues ? `   helping hands ${stats.rescues}` : '') + acc,
  ];
  ctx.textAlign = 'left'; ctx.font = '14px system-ui'; ctx.fillStyle = '#fff';
  lines.forEach((l, i) => { if (t >= OUTRO.lines + i * OUTRO.line) ctx.fillText(l, W / 2 - 150, 104 + i * 22); });
  // The rank, big, beside them.
  if (t >= OUTRO.rank) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c9d2e3'; ctx.font = 'bold 12px system-ui'; ctx.fillText('RANK', W / 2 + 110, 100);
    ctx.fillStyle = r.colour; ctx.font = 'bold 56px system-ui'; ctx.fillText(r.rank, W / 2 + 110, 156);
  }
  // Your best, and whether this was it.
  // The two bests are named apart: the time and the rank can come from
  // different runs (REVIEW-L1-R2, finding 2).
  if (t >= OUTRO.best && outro.best) {
    const b = outro.best, nw = outro.stored ? [outro.newTime && 'TIME', outro.newRank && 'RANK'].filter(Boolean) : [];
    ctx.textAlign = 'center'; ctx.font = 'bold 14px system-ui';
    if (!CLASSIC && !outro.was && outro.stored) { ctx.fillStyle = '#ffd36e'; ctx.fillText(`first clear!  beat ${b.time.toFixed(1)}s next time`, W / 2, 210); }
    else {
    ctx.fillStyle = nw.length ? '#ffd36e' : '#c9d2e3';
    ctx.fillText(!outro.stored ? 'your best cannot be kept on this device'
      : (nw.length ? `NEW BEST ${nw.join(' AND ')}!   ` : '') + `best time ${b.time.toFixed(1)}s · best rank ${b.rank}`, W / 2, 210);
    }
  }
  // The marks (round 10): two goals that aren't the rank, kept with your
  // best, and the longest chain.
  if (t >= OUTRO.best && outro.best) {
    const line = marksLine(), segs = line.segs;
    clearStrip(line.width, 188);
    ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'left';
    let x = W / 2 - line.width / 2;
    for (const s of segs) { ctx.fillStyle = s.gold ? '#ffd36e' : '#9aa3b8'; ctx.fillText(s.text, x, 188); x += ctx.measureText(s.text).width; }
  }
  if (t >= OUTRO.best && !CLASSIC) Over.strip(256);
  // What comes after: there is no level 2 yet, so say so, and say what is
  // left to do on this one.
  if (t >= OUTRO.end) {
    ctx.textAlign = 'center'; ctx.font = '13px system-ui';
    const left = toys - stats.kills, going = `${left} ${left === 1 ? 'toy' : 'toys'} still going`;
    const of = CLASSIC ? 'Level 1 of 1' : 'Level 1 of 6';
    const closing = r.rank === 'A' && !left ? `${of} - every toy stopped, at an A: the bedroom floor at its best.`
                  : r.rank === 'A' ? `${of} - an A, with ${going}.`
                  : `${of} - for a better rank: ${rankLever(r)}.`;
    clearStrip(ctx.measureText(closing).width, 234);
    ctx.fillStyle = '#c9d2e3'; ctx.fillText(closing, W / 2, 234);
  }
  ctx.textAlign = 'left';
}

// THE CLEAR SCREEN, as the other levels draw theirs: sharp words on a layer of
// their own, a deep navy dim, three stars stamped in, each named for what it
// is for, him cheering on the left. Laid out in 640 x 360.
let sharpOver = null;
function clearLayer() {
  const stage = document.querySelector('.stage');
  const on = state === 'clear' && !Scenes.scene;
  stage.classList.toggle('done', on);
  if (!sharpOver) {
    if (!on) return;
    sharpOver = document.createElement('canvas');
    sharpOver.id = 'clear-art'; sharpOver.setAttribute('aria-hidden', 'true');
    sharpOver.style.cssText = 'position:absolute;pointer-events:none';
    canvas.after(sharpOver);
  }
  sharpOver.style.display = on ? 'block' : 'none';
  if (!on) return;
  const fit = Math.min(canvas.clientWidth / View.w, canvas.clientHeight / View.h) || 1;
  const k = Math.min(3, (devicePixelRatio || 1) * fit || 1);
  const w = Math.round(View.w * k), h = Math.round(View.h * k);
  if (sharpOver.width !== w || sharpOver.height !== h) { sharpOver.width = w; sharpOver.height = h; }
  Object.assign(sharpOver.style, { left: canvas.offsetLeft + (canvas.clientWidth - View.w * fit) / 2 + 'px', top: canvas.offsetTop + (canvas.clientHeight - View.h * fit) / 2 + 'px', width: View.w * fit + 'px', height: View.h * fit + 'px' });
  const art = ctx;
  ctx = sharpOver.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
  const s = View.h / H * k;
  ctx.setTransform(s, 0, 0, s, (View.w - W * View.h / H) / 2 * k, 0);
  ctx.imageSmoothingEnabled = false;
  drawClearCard();
  ctx = art;
}
function starShape(x, y, r, colour) {
  ctx.fillStyle = colour; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  ctx.fill();
}
const cleanBefore = b => !!(b && b.marks && b.marks.clean);
function drawClearCard() {
  if (!outro) beginOutro();
  const t = outro.t, r = runScore();
  const fade = Math.max(0, Math.min(1, (t - OUTRO.panel) / 0.3));
  if (fade <= 0) return;
  ctx.fillStyle = `rgba(8,10,26,${(0.86 * fade).toFixed(3)})`; ctx.fillRect(-W, 0, 3 * W, H);
  More.ending(t);
  ctx.globalAlpha = fade;
  ctx.textAlign = 'center';
  const say = (text, x, y, size, colour, align = 'center') => Lettering.draw(ctx, text, x, y, { size, colour, align });
  Lettering.draw(ctx, 'LEVEL CLEAR', W / 2, 50, { size: 28, colour: '#ffd36e', align: 'center', shadow: true });
  // the three stars the map keeps, each beside what it is for
  const found = Over.found().length;
  const rows = [
    ['CLEARED', true, ''],
    ['NO COLLAPSES', stats.deaths === 0 || cleanBefore(outro.was), stats.deaths ? `${stats.deaths}` : ''],     // once earned, kept
    ['ALL 3 BRASS BUTTONS', found >= 3, found >= 3 ? '' : `${found} OF 3`],
  ];
  rows.forEach(([label, got, note], i) => {
    const x = W / 2 - 128, y = 77 + i * 25, u = Math.max(0, Math.min(1, (t - OUTRO.panel - i * 0.35) / 0.25));
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x - 16, y - 11, 283, 21);
    starShape(x, y, 10.7, 'rgba(255,255,255,0.16)');
    if (got && u > 0) {
      starShape(x, y, 10.7 * (1 + (1 - u) * 1.6), '#ffd36e');
      if (u < 1) { ctx.strokeStyle = `rgba(255,230,150,${1 - u})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 12 + u * 18, 0, 7); ctx.stroke(); }
    }
    say(label, x + 21, y + 5, 28 / 3, got ? '#f4ecd8' : '#9aa3b8', 'left');
    if (note) say(note, W / 2 + 123, y + 5, 28 / 3, '#ff9a80', 'right');
  });
  // him, cheering, drawn at the other levels' size
  ctx.save(); ctx.scale(4 / 3, 4 / 3);
  Soldier.sheet.blit(ctx, 'cheer' + (1 + Math.floor(performance.now() / 125) % 5), 1, Math.round(W * 0.075), 130 - Soldier.box.h);
  ctx.fillStyle = '#b48a52'; ctx.fillRect(W * 0.075 - 10, 130, Soldier.box.w + 20, 3);
  ctx.fillStyle = '#5a3b26'; ctx.fillRect(W * 0.075 - 10, 133, Soldier.box.w + 20, 4);
  ctx.restore();
  ctx.globalAlpha = 1;
  const toys = enemies.length, dot = '  \u00b7  ';
  const lines = [
    [`toys stopped ${stats.kills}/${toys}`, `rescued ${stats.rescued}/${rescues.length}`, `time ${stats.time.toFixed(1)}s`],
    [stats.aimed && `accuracy ${Math.round(stats.aimedHits / stats.aimed * 100)}%`,
      stats.chainBest >= 2 && `longest chain \u00d7${stats.chainBest}`, stats.rescues && `helping hands ${stats.rescues}`].filter(Boolean),
  ];
  lines.forEach((l, i) => { if (t >= OUTRO.lines + i * OUTRO.line * 2) say(l.join(dot), W / 2, 157 + i * 16, 9, i ? '#c9d2e3' : '#f4ecd8'); });
  if (t >= OUTRO.rank) { say('RANK', W * 0.85, 100, 9, '#c9d2e3'); say(r.rank, W * 0.85, 158, 46, r.colour); }
  if (t >= OUTRO.best && outro.best) {
    const b = outro.best, nw = outro.stored ? [outro.newTime && 'TIME', outro.newRank && 'RANK'].filter(Boolean) : [];
    say(!outro.stored ? 'your best cannot be kept on this device'
      : !outro.was ? `first clear!  beat ${b.time.toFixed(1)}s next time`
      : (nw.length ? `NEW BEST ${nw.join(' AND ')}!   ` : '') + `best time ${b.time.toFixed(1)}s${dot}best rank ${b.rank}`,
    W / 2, 195, 9.4, nw.length || (!outro.was && outro.stored) ? '#ffd36e' : '#c9d2e3');
  }
  if (t >= OUTRO.end) {
    const left = toys - stats.kills, going = `${left} ${left === 1 ? 'toy' : 'toys'} still going`;
    say(r.rank === 'A' && !left ? 'Every toy stopped, at an A: the bedroom floor at its best.'
      : r.rank === 'A' ? `Level 1 of 6 - an A, with ${going}.`
      : `Level 1 of 6 - for a better rank: ${rankLever(r)}.`, W / 2, 215, 8.4, '#c9d2e3');
  }
  if (t >= OUTRO.best) Over.strip(244);
  ctx.textAlign = 'left';
}

// ROUND 13b (round 12's S3; Fahad: "yes"): a dark strip behind the clear
// screen's two small lines, the marks and the closing line, the hint bar's
// backing, so their greys read over the brightest of the room behind. The
// line's width and 14 px each side, 20 px tall round a 13 px line whose
// baseline is `y`. The words, sizes and colours are unchanged.
function clearStrip(width, y) {
  ctx.fillStyle = 'rgba(10,12,28,0.6)';
  ctx.fillRect(Math.round(W / 2 - width / 2 - 14), y - 14, Math.round(width + 28), 20);
}

// The clear screen's marks line, in pieces, gold where this run earned it.
function marksLine() {
  const before = (outro && outro.marksBefore) || {};
  const mark = (now, was, gold, dim) => now ? { text: gold, gold: true } : { text: dim + (was ? ': kept from before' : ': not yet'), gold: false };
  const segs = [mark(stats.kills === enemies.length, before.every, 'EVERY TOY', 'every toy'), { text: '   ' },
                mark(stats.deaths === 0, before.clean, 'NO COLLAPSE', 'no collapse')];
  if (stats.chainBest >= 2) segs.push({ text: `   longest chain \u00d7${stats.chainBest}` });
  ctx.save(); ctx.font = 'bold 13px system-ui';
  const width = segs.reduce((a, s) => a + ctx.measureText(s.text).width, 0); ctx.restore();
  return { segs, width, text: segs.map(s => s.text).join('') };
}

// A tall pencil standing on the floor, with a flag of paper on it.

function drawHud() {
  if (!CLASSIC) clearLayer();
  ctx.save();
  if (View.h !== H) ctx.setTransform(View.h / H, 0, 0, View.h / H, (View.w - W * View.h / H) / 2, 0);
  drawOverlays();
  ctx.restore();
  paintHud();
}
function drawOverlays() {
  if (state === 'clear' && CLASSIC) drawOutro();
  // a short line of advice, when the game has decided you need one
  if (hint && stats.time < hint.until && state === 'play') {
    const fade = Math.min(1, (hint.until - stats.time) / 0.6);
    ctx.save();
    ctx.globalAlpha = fade;
    if (!CLASSIC) {   // in the game's own letters, one letter pixel to one of the picture's
      const size = 7 * H / View.h, w = Math.max(200, Lettering.width(hint.text, size) + 28);
      ctx.fillStyle = 'rgba(8,10,26,0.75)'; ctx.fillRect(W / 2 - w / 2, 44, w, 24);
      Lettering.draw(ctx, hint.text, W / 2, 61, { size, colour: '#ffd36e', align: 'center' });
      ctx.restore();
      return;
    }
    // Sized to the words: "←  PRESS  SPACE  ON THE CABLE" is wider than "▲".
    ctx.font = 'bold 13px system-ui';
    const hw = Math.max(260, Math.ceil(ctx.measureText(hint.text).width) + 28);
    ctx.fillStyle = 'rgba(10,12,28,0.6)'; ctx.fillRect(W / 2 - hw / 2, 44, hw, 26);
    ctx.fillStyle = '#ffd36e'; ctx.textAlign = 'center';
    ctx.fillText(hint.text, W / 2, 62);
    ctx.textAlign = 'left';
    ctx.restore();
  }
  // PAUSED: the world dimmed, and how to go on, in the device's words.
  if (paused && CLASSIC) {   // the shipped build's pause screen is real buttons (controls.js)
    ctx.fillStyle = 'rgba(16,18,28,0.62)'; ctx.fillRect(-W, 0, 3 * W, H);
    ctx.fillStyle = '#ffd36e'; ctx.font = 'bold 26px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED', W / 2, H / 2 - (CLASSIC ? 8 : 52));
    ctx.fillStyle = '#fff'; ctx.font = '14px system-ui';
    ctx.fillText(input.touch ? 'tap to go on' : 'press any key to go on', W / 2, H / 2 + (CLASSIC ? 20 : -26));
    ctx.textAlign = 'left';
  }
}

// The HUD is real DOM. Rebuilding it from a string every frame forces a layout
// 60 times a second and restarts the wind bar's CSS transition on every one, so
// the nodes are made once and only touched when a value actually changes.
let hudNodes = null;
// The HUD's words: the game's own letters, or plain text in the classic build.
const SPLIT_INK = { faster: '#7fe39a', slower: '#d8a08a', level: '#e8e8ea' };
function hudWords(node, text, colour) {
  if (CLASSIC || !text) node.textContent = text;
  else Lettering.into(node, text.toUpperCase(), { size: 6, colour });
}
const hudShown = { wind: -1, rescued: -1, spread: -1, spring: -1, chain: -1, name: null, held: null, quarter: null };
// The spring's length changed: build the HUD's pips again.
function paintSpring() {
  hudNodes = null;
  for (const k in hudShown) hudShown[k] = k === 'name' || k === 'held' || k === 'quarter' ? null : -1;
}
function paintHud() {
  if (!hudEl) return;
  if (!hudNodes) {
    hudEl.innerHTML =
      '<span class="bkey"></span><div class="wind"><i></i><b class="quarter"></b></div><span class="spring' + (SPRING > 12 ? ' long' : '') + '">' + '<b></b>'.repeat(SPRING) + '</span><span class="chain"></span>' +
      '<span class="name"></span><span class="res"></span><span class="hot"></span>';
    hudNodes = {
      bar: hudEl.querySelector('.wind i'),
      quarter: hudEl.querySelector('.wind .quarter'),
      key: hudEl.querySelector('.bkey'),
      name: hudEl.querySelector('.name'),
      res: hudEl.querySelector('.res'),
      hot: hudEl.querySelector('.hot'),
      chain: hudEl.querySelector('.chain'),
      spring: [...hudEl.querySelectorAll('.spring b')],
    };
    // The chain sits under the spring's first pip (style.css).
    const sp = hudEl.querySelector('.spring');
    if (sp && sp.offsetLeft) hudNodes.chain.style.left = sp.offsetLeft + 'px';
  }
  // The level's name, or for a moment a flag's split in its place (round 10).
  const sp = splitShown && stats.time < splitShown.until - 1e-9 && state === 'play' ? splitShown : null;
  const nameKey = sp ? sp.text + '|' + sp.cls : LEVEL.name;
  if (nameKey !== hudShown.name) {
    hudNodes.name.className = 'name' + (sp ? ' split ' + sp.cls : '');
    hudWords(hudNodes.name, sp ? sp.text : LEVEL.name, sp ? SPLIT_INK[sp.cls] : undefined);
    hudShown.name = nameKey;
  }
  // The chain, while it can still grow.
  const chain = state === 'play' && stats.chain >= 2 && stats.time - stats.chainAt <= CHAIN_GAP + 1e-9 ? stats.chain : 0;
  if (chain !== hudShown.chain) { hudWords(hudNodes.chain, chain ? '\u00d7' + chain : '', '#ffd36e'); hudShown.chain = chain; }
  // The bar is the ratchet's, which follows the wind down at once and up a
  // notch at a time.
  const wind = ratchetWind();
  if (wind !== hudShown.wind) { hudNodes.bar.style.width = wind + '%'; hudNodes.bar.classList.toggle('low', wind <= 30); hudShown.wind = wind; }
  // Once the wind has moved off the floor, the state is gone for good
  // until the drain brings him back down to it.
  if (drainHeld && !drainHeldNow()) drainHeld = false;
  if (drainHeld !== hudShown.held) { hudNodes.bar.classList.toggle('held', drainHeld); hudShown.held = drainHeld; }
  // The quarter notch (round 10c, see LEVEL_NO): level 1, drain on.
  const q = quarterShown();
  if (q !== hudShown.quarter) { hudNodes.quarter.hidden = !q; hudShown.quarter = q; }
  hudNodes.key.classList.toggle('turn', ratchet.turn);
  if (stats.rescued !== hudShown.rescued) {
    hudWords(hudNodes.res, `rescued ${stats.rescued}/${rescues.length}`);
    hudShown.rescued = stats.rescued;
  }
  // The spring, a pip a shot, beside the wind it is made of.
  const spring = Math.max(0, player.spring);
  if (spring !== hudShown.spring) {
    hudNodes.spring.forEach((b, i) => b.classList.toggle('off', i >= spring));
    hudShown.spring = spring;
  }
  // No seconds any more: it lasts until you are hit.
  const spread = player.spread > 0 ? 1 : 0;
  if (spread !== hudShown.spread) {
    hudWords(hudNodes.hot, spread ? 'spread' : '', '#ffd36e');
    hudShown.spread = spread;
  }
}

// ----------------------------------------------------------------- loop ----
let last = 0, artDt = 1 / 60;
// The two halves of a frame that are neither update() nor draw(), named so
// the suite can drive a real frame instead of writing its own. The feel
// suite used to re-implement this loop inline and the copy drifted: an
// epsilon went into the game and not into the copy, so a check about a
// one-frame offset failed on a one-frame offset of its own making. Anything
// that has to happen in frame() goes in one of these two.
//
// Hit-stop lives HERE, in the decision about whether to call update at all -
// never inside update itself. The gameplay suite drives update(1/60) by hand
// and counts frames: a pause hidden inside it would move every number in all
// 69 of those checks, and the bots that have to finish the level would be
// finishing a different one.
function tick(dt) {
  // A story scene holds the game still until it ends or is tapped away.
  if (!CLASSIC && Scenes.holding(dt)) { artDt = 0; return true; }
  const held = Fx.held(dt);
  // artDt is SET here and not only in frame(). It used to be zeroed here on
  // a frozen frame and restored up in the requestAnimationFrame loop, which
  // meant every hand-driven loop - all four suites, and every probe any
  // reviewer has written - ran with artDt stuck at zero for the rest of the
  // run the moment anything called Fx.hold. The suites were measuring a
  // still image and reporting it as an animation, and the comment below
  // says these two halves exist "so the suite can drive a real frame
  // instead of writing its own". A frame that does not advance the art is
  // not a real frame.
  artDt = held ? 0 : dt;
  if (held) { /* frozen: the world does not move and neither does he */ }
  else update(dt);
  if (state === 'clear') outroStep(dt);
  return held;
}

// The tipping drawing is tied to the freeze rather than run beside it.
//
// It started as its own timer inside update(), which does not run during a
// freeze - so the pose got the hold and then its own three frames on top,
// six drawn frames, the last three of them rising. Moving the countdown into
// frame() fixed the length and left it one frame out of step: the hold is
// set during the update that kills the toy, so held() does not go true until
// the frame after, and the toy snapped flat on the last frozen frame. The
// drawing changed while the world was stopped, which is the one thing a
// freeze is supposed to make impossible.
//
// So the countdown runs only on frozen frames, and AFTER draw(). The toy is
// drawn going over on every frame of the freeze and is flat on the frame the
// world starts again - a claim that stays true whatever dt is, where "three
// frames" was only true at 60fps. The second half of the condition is a
// safety net: a body created without any hold would otherwise tip for ever.
function afterDraw(dt, held) {
  if (held || Fx.holding <= 0) {
    for (const c of corpses) {
      // 0.05 - 3 * (1/60) is 1.7e-17, not zero. The same floating-point tail
      // ran a three-frame hold for four, two rounds ago, in the only other
      // countdown in this codebase: held() grew an epsilon for it and this
      // one had none.
      if (c.tilt > 0) c.tilt = c.tilt - dt <= 1e-9 ? 0 : c.tilt - dt;
    }
  }
}

// Nothing moves until the title screen is gone. The level used to run under
// it: the clock counted every second it sat there, so a 30-second run left on
// the title for three minutes cleared as "time 199.2s", and the grace before
// the first toy may shoot ran out before the player had pressed anything.
let started = false;
const pauseBtn = document.getElementById('pause-btn');
// PAUSE (stage D). A phone takes the game away mid-climb for a notification,
// a laptop for another window. Either way it stops where it is, every held
// button is let go - a key whose keyup went to another window stayed down for
// good, and he walked off the desk on his own - and it waits for a key or a
// tap. Going back to the tab does not start it: the player may not be looking.
// P or Esc pauses by hand, and so does the button beside the sound.
let paused = false, musicWas = false;
function pause() {
  if (!started || paused || state !== 'play') return;
  paused = true;
  paintShake();
  if (pauseBtn) pauseBtn.classList.add('on');
  document.body.classList.add('paused');
  musicWas = Music.playing;
  Music.stop();
  for (const k in keys) keys[k] = false;
  document.querySelectorAll('.pad.down').forEach(b => b.classList.remove('down'));
}
function unpause() {
  paused = false; if (pauseBtn) pauseBtn.classList.remove('on');
  document.body.classList.remove('paused');
  // Only the music the pause stopped: a test pausing and going on must not
  // set it playing, where its timer went on booking notes into whatever
  // context the audio suite was rendering.
  if (musicWas && Audio2.musicOn) Music.start();
  musicWas = false;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('blur', pause);
// While paused every key is swallowed whole: the one that goes on does
// nothing else - not walk, and not activate a focused button, which is how
// Enter after a click on the pause button paused it again at once
// (REVIEW-L1-R1, finding 1).
addEventListener('keydown', e => {
  if (paused && e.code === 'KeyH') { e.preventDefault(); if (!e.repeat) toggleShake(); return; }
  const sw = paused && switches.find(s => s.code === e.code);
  if (sw) { e.preventDefault(); if (!e.repeat) toggleSwitch(sw); return; }
  if (paused) { e.preventDefault(); if (!e.repeat) { unpause(); for (const k in keys) keys[k] = false; } return; }
  if (e.repeat) return;
  if (e.code === 'KeyP' || e.code === 'Escape') pause();
});
// A tap on a switch or a sound button switches it; a tap anywhere else goes on.
addEventListener('pointerdown', e => { if (paused && !(e.target && e.target.closest && e.target.closest('.option, #pause-btn, #mute-btn, #music-btn'))) unpause(); });
function frame(t) {
  requestAnimationFrame(frame);             // first, so one bad drawing cannot stop the game
  // Never below zero: a timestamp behind the last one (a test driving its
  // own clock left `last` a second ahead) ran the art backwards and held
  // him in a collapse pose (REVIEW-L1-R8, S3).
  const dt = Math.max(0, Math.min(0.05, (t - last) / 1000 || 0));
  last = t;
  const held = started && !paused ? tick(dt) : false;
  draw();
  if (!paused) afterDraw(dt, held);           // a toy going over stops going over too (REVIEW-L1-R1, finding 3)
}

// Play again: a real button, because a keyboard shortcut is no use on a phone.
const againBtn = document.getElementById('again-btn');
// On the clear screen a key or a tap first skips to the end of the
// sequence; once it is all shown, R or the button plays again.
addEventListener('keydown', e => {
  if (state !== 'clear' || e.repeat) return;
  if (outro && outro.t < OUTRO.end) { outroSkip(); return; }
  if (e.code === 'KeyR') { reset(); resumeMusic(); }
});
addEventListener('pointerdown', e => { if (state === 'clear' && outro && outro.t < OUTRO.end && !(e.target && /again-btn|pause-btn|mute-btn/.test(e.target.id))) outroSkip(); });
addEventListener('keydown', e => {
  if (e.code !== 'KeyT' || e.repeat) return;
  settings.stagger = !settings.stagger;
  if (state === 'play') say(settings.stagger ? 'STAGGER ON' : 'STAGGER OFF');
});
addEventListener('keydown', e => {
  if (e.code !== 'KeyG' || e.repeat) return;
  settings.planted = !settings.planted;
  if (state === 'play') say(settings.planted ? 'AIM: STANDING STILL' : 'AIM: ALWAYS');
});
if (againBtn) againBtn.addEventListener('click', () => { if (state === 'clear') { reset(); resumeMusic(); } });
function musicCue() { if (!Audio2.musicOn) return; if (paused) musicWas = true; else if (state !== 'clear') Music.start(); }
function resumeMusic() { if (started && Audio2.musicOn && !paused) Music.start(); }

// Splash: the first tap is what lets the browser play sound at all.
const splash = document.getElementById('splash');
function launch() {
  if (!splash || splash.dataset.gone) return;
  splash.dataset.gone = '1';
  started = true;
  Sfx.init();
  // The jingle on the first tap, the music after it (phase 4 round 2):
  // the jingle was written in round 1 and never called.
  Sfx.jingle();
  // Paused before it comes in, it comes in when play goes on (REVIEW-L1-R5,
  // S1: a pause in the first 1.7 s lost the music for the whole run).
  setTimeout(musicCue, JINGLE_SECS * 1000);
  splash.classList.add('go');
  setTimeout(() => splash.remove(), 400);
}
if (splash) { ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, launch, { once: false })); }

// THE EFFECTS AND THE MUSIC, SWITCHED APART (round 5). The sound button is
// the effects now, the note beside it the music; each is kept on the device.
// A device that had muted everything under the old single button keeps both
// off, once, and the old key is retired.
const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } } };
if (store.get('ts-muted') === '1') { store.set('ts-sfx', '0'); store.set('ts-music', '0'); try { localStorage.removeItem('ts-muted'); } catch (e) { /* blocked */ } Sfx.muted = false; }
Audio2.sfxOn = store.get('ts-sfx') !== '0';
Audio2.musicOn = store.get('ts-music') !== '0';
const muteBtn = document.getElementById('mute-btn'), musicBtn = document.getElementById('music-btn');
const paintSound = () => {
  // Both say off the same way - the icon struck through and dimmed - and
  // both say it to a screen reader (REVIEW-L1-R5, N4).
  for (const [b, on, what] of [[muteBtn, Audio2.sfxOn, 'Sound effects'], [musicBtn, Audio2.musicOn, 'Music']]) {
    if (!b) continue;
    b.classList.toggle('off', !on); b.title = `${what}: ${on ? 'on' : 'off'}`;
    b.setAttribute('aria-label', what); b.setAttribute('aria-pressed', String(on));
  }
};
paintSound();
if (muteBtn) muteBtn.addEventListener('click', () => {
  Audio2.setSfxOn(!Audio2.sfxOn); store.set('ts-sfx', Audio2.sfxOn ? '1' : '0'); paintSound(); muteBtn.blur();
});
if (musicBtn) musicBtn.addEventListener('click', () => {
  Audio2.setMusicOn(!Audio2.musicOn); store.set('ts-music', Audio2.musicOn ? '1' : '0');
  if (Audio2.musicOn && started && !paused) { Sfx.init(); Music.start(); }
  paintSound(); musicBtn.blur();
});
// SCREEN SHAKE, OFF IF YOU LIKE (rounds plan, "done" item 8): kept on the
// device; switched on the pause screen, with H or its button.
const shakeBtn = document.getElementById('shake-btn');
const paintShake = () => { if (shakeBtn) { shakeBtn.textContent = `Screen shake: ${settings.shake ? 'on' : 'off'}${input.touch ? '' : '  (H)'}`; shakeBtn.setAttribute('aria-pressed', String(settings.shake)); } };
function toggleShake() { settings.shake = !settings.shake; store.set('ts-shake', settings.shake ? '1' : '0'); if (!CLASSIC) store.set('ts-sw-shake', settings.shake ? '1' : '0'); paintShake(); }
paintShake();
if (shakeBtn) shakeBtn.addEventListener('click', () => { toggleShake(); shakeBtn.blur(); });

// SWITCHES FOR WHAT FAHAD HAS NOT DECIDED YET (EXCITEMENT-ROUNDS-PLAN, "Behind
// switches first"). Each bold change is added with addSwitch(): a line on the
// pause screen under the shake switch, a key that switches it while paused,
// and settings[id] for the game to read. ON unless this device switched it
// off, because on is the direction he chose; off gives back the level as it
// was. Kept on the device like the shake switch, under 'ts-sw-' + id.
const switches = [];
const optionsBox = document.getElementById('options');
function paintSwitch(sw) {
  if (!sw.btn) return;
  sw.btn.textContent = `${sw.label}: ${sw.words[settings[sw.id] ? 0 : 1]}${input.touch ? '' : `  (${sw.code.replace(/^Key|^Digit/, '')})`}`;
  sw.btn.setAttribute('aria-pressed', String(settings[sw.id]));
}
// `o.words` names its two states (on first; 'on' and 'off' unless given),
// and `o.change` is called with the new value when it is switched.
function addSwitch(id, label, code, o = {}) {
  if (switches.some(s => s.id === id || s.code === code) || code === 'KeyH') throw new Error(`switch ${id} or key ${code} taken`);
  const sw = { id, label, code, btn: null, words: o.words || ['on', 'off'], change: o.change || null };
  settings[id] = o.off ? store.get('ts-sw-' + id) === '1' : store.get('ts-sw-' + id) !== '0';     // `o.off`: off until asked for
  if (optionsBox) {
    sw.btn = document.createElement('button');
    sw.btn.className = 'option'; sw.btn.id = `sw-${id}-btn`;
    sw.btn.addEventListener('click', () => { toggleSwitch(sw); sw.btn.blur(); });
    optionsBox.appendChild(sw.btn);
  }
  switches.push(sw); paintSwitch(sw);
  return sw;
}
function toggleSwitch(sw) { settings[sw.id] = !settings[sw.id]; store.set('ts-sw-' + sw.id, settings[sw.id] ? '1' : '0'); paintSwitch(sw); if (sw.change) sw.change(settings[sw.id]); }
// The music switch (A or B, excitement round 1) came out in round 3: Fahad
// picked B, and audio.js now holds its full track alone.
// For a test to take back a switch it added: the button and the entry go;
// what the device kept is the caller's to clear.
function dropSwitch(id) {
  const i = switches.findIndex(s => s.id === id); if (i < 0) return;
  const [sw] = switches.splice(i, 1); if (sw.btn) sw.btn.remove(); delete settings[id];
}
// The first of the three bold changes (excitement round 8): see DRAIN.
// ROUND 12 (S6, review 10b m4): switched off and on again while the drain
// held him, with the wind still on the quarter, the bar is held (blue) again
// at once, instead of waiting for the wind to move. Only then: not if the
// wind moved in between, and never for a hit that left him on 25.
addSwitch('drain', 'Wind runs down', 'KeyU', { change(on) {
  if (!on) { drainOffHeld = drainHeld; return; }
  if (drainOffHeld && state === 'play' && player.down <= 0 && Math.abs(player.wind - DRAIN_FLOOR) < 1e-6) drainHeld = true;
  drainOffHeld = false;
} });
// Round 11: the carousel and its tin spider at the toy box (ROUND-11-DESIGN.md).
// Read when the level next starts; off, the level is exactly as before.
addSwitch('boss', 'Carousel at the toy box', 'KeyC');
// "Fire by itself", as the other levels have it (the same kept setting): while a
// toy is ahead of him, in reach and on the screen, the trigger is held for him.
// It lets go on an empty spring until the key has wound most of it back.
if (!CLASSIC) addSwitch('auto', 'Fire by itself', 'KeyO', { off: true });
let autoSpent = false;
function autoFires() {
  if (!settings.auto || player.climb) return false;
  if (player.spring <= 0) autoSpent = true; else if (player.spring >= SPRING * 0.6) autoSpent = false;
  return !autoSpent && enemies.some(e => e.alive && !sealed(e) && onScreen(e) && (cx(e) - cx(player)) * player.facing > 0 && Math.abs(cx(e) - cx(player)) < FIRE_RANGE && Math.abs(cy(e) - cy(player)) < 40);
}

// Both buttons give the focus back when clicked, so a key pressed next goes
// to the game and not to a button (REVIEW-L1-R1, finding 1).
if (pauseBtn) pauseBtn.addEventListener('click', () => { if (paused) unpause(); else pause(); pauseBtn.blur(); });

// CONTINUE (REVIEW-FABLE, improvement 7). Each level writes its page to
// 'ts-last' as it starts; the title offers the way back to it. Only a page
// this game has is ever opened.
if (!CLASSIC && splash) {
  const PAGES = { 'level2.html': 'The Bookcase', 'level3.html': 'The Stairs', 'level4.html': 'The Bathroom', 'level5.html': 'The Kitchen', 'level6.html': 'The Attic', 'tank.html': 'The Fish Tank' };
  const page = store.get('ts-last'), go = document.getElementById('continue-btn');
  if (go && Object.prototype.hasOwnProperty.call(PAGES, page) && (page !== 'tank.html' || store.get('ts-tank') === '1')) {
    Lettering.into(go, `Continue: ${PAGES[page]}`, { size: 7, colour: '#1d2033' });
    go.href = page; go.hidden = false;
    splash.querySelector('.go.pads').textContent = 'or tap for level 1';
    splash.querySelector('.go.keys').textContent = 'or any key for level 1';
    // a press on it must not also start level 1 under the card
    for (const ev of ['pointerdown', 'touchstart', 'keydown']) go.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  }
}

// THE PAUSE SCREEN, as the other levels have it: the same main choices in the
// same order, and level 1's other switches behind "More". controls.js has
// built the menu by the time the page is ready.
if (!CLASSIC) addEventListener('DOMContentLoaded', () => {
  const menu = document.querySelector('.l1-menu'), row = menu && menu.querySelector('.l1-row');
  if (!row) return;
  const make = (what, words) => { const b = document.createElement('button'); b.dataset.do = what; b.textContent = words; return b; };
  const [resume, again, map] = row.children, easy = document.getElementById('sw-easy-btn');
  const sound = make('sound', ''), more = make('more', 'More'), back = make('back', 'Back');
  const foot = document.createElement('div'); foot.className = 'l1-foot'; foot.append(map, more);
  row.append(resume, again, ...(easy ? [easy] : []), sound, ...(shakeBtn ? [shakeBtn] : []), foot);
  back.className = 'l1-back'; menu.append(back);
  const label = () => { sound.textContent = `Sound: ${Audio2.sfxOn ? 'on' : 'off'}`; };
  label();
  new MutationObserver(label).observe(muteBtn, { attributes: true, attributeFilter: ['aria-pressed'] });
  sound.addEventListener('click', () => muteBtn.click());
  more.addEventListener('click', () => menu.classList.add('more'));
  back.addEventListener('click', () => menu.classList.remove('more'));
  // it always opens on the main choices
  new MutationObserver(() => { if (!paused) menu.classList.remove('more'); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
});

if (!splash) started = true;
reset();
requestAnimationFrame(frame);
