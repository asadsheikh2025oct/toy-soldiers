# Toy Soldiers — the room plan

*Written 2026-12-10, after gate C. Stage R1b and climbing were added on
2026-12-11 at Fahad's direction, and the whole plan was reworked the same day
from an independent review, `REVIEW-ROOM-PLAN-1.md`. Fahad's words: "the overall quality needs to
improve, it seems we are just moving while the background is changing." This
is `QUALITY-PLAN.md`'s phase 6, "The world", made concrete and brought ahead of
challenge stage D. Stage R1 is built. Section 6 lists the decisions that are
Fahad's: he accepted the first five on 2026-12-10, and 6 to 13 on 2026-12-11.*

---

## 1. The problem, in measured numbers

What is on screen behind and under the hero today, read from the code at
`827b057` and measured in the page:

| What | Today | Where |
|---|---|---|
| The wall | one vertical gradient, a band of 26-px stripes at 25% parallax, and a 13-px skirting strip: 14 colours in all (counted at 5 bits a channel) | `drawRoom()` |
| Light | one radial "lamp" pool, fixed at col 34 | `drawLamplight()` |
| Things in the room | **none**. Nothing behind the play layer is an object | |
| Blocks (`#`) | plain orange boxes with a pale square, the same as the floor | `drawTiles()` |
| Shelves (`=`) | a 6-px orange strip | `drawTiles()` |
| The floor | the same studded orange tile as the blocks | `drawTiles()` |
| Keys, tacks, flags | canvas arcs and paths, anti-aliased next to hand-placed pixels | `drawKey`, `drawTiles`, `drawFlag` |
| The exit | a purple rectangle with "TOYS" in a 9-px system font | `drawToyBox()` |
| Cost of a frame's drawing | 0.14-0.70 ms of script per `draw()` across five spots on the level; `drawRoom` alone 0.002-0.006 ms | measured in the page, script time only, with the pane hidden |

Review 1 said it first (`REVIEW-GAME-DESIGN-1.md`, finding 6): *the level is
called The Bedroom Floor, and nothing on screen says bedroom.* The characters
are drawn with care, pixel by pixel. Everything around them is boxes and
gradients. So the only thing that changes as you play is position, which is
exactly what Fahad saw.

## 2. The idea: show the room at the toy's height

**The hero is a 54 mm toy soldier**, the standard toy-soldier scale. He is
40 px tall, so **one pixel is about 1.35 mm**, and everything in the room is
drawn to that one scale. This is what makes the premise land: a tin soldier
the height of a book spine is the joke and the charm, and today it is never
made.

At that scale:

| Thing | Real size | On screen |
|---|---|---|
| The visible wall, floor to top of screen | about 40 cm | 300 px |
| The level, end to end | about 5.9 m: one wall of a bedroom | 4,400 px |
| A wooden alphabet block | 3 cm | 22 px, which is one tile (`#`) already |
| A pencil lying down | 17 cm long, 7 mm thick | about 6 tiles long, 5 px thick: a shelf (`=`) |
| A skirting board | 7-10 cm | 55-75 px (today: 13) |
| A wall socket | 86 mm, about 30 cm up | 64 px, near the top of the screen |
| The underside of a bed | its rail 25-35 cm up | a dark band across the top, legs coming down |
| A drawing pin | 1 cm | about 7 px |
| A hardback lying flat | 3 cm thick | about one tile |
| A jump's rise | | **62 px** (`build-level.js`), against which: |
| a drinking glass | 9-12 cm | **67-89 px**: taller than any jump |
| a chair seat | about 45 cm | **333 px** |
| a desk top | about 75 cm | **556 px**: a screen and a half up |

**On a layer of parallax *f*, a thing is drawn at *f* times its true size,**
because a layer at 0.6 is further away. R1 did not do this. Its 0.8 desk is
47 cm wide, its chair 16 cm and its bed 93 cm long (all measured in the
review). Nobody notices the socket; everyone would notice two desks of
different sizes once one of them is climbed.

**We never see above 40 cm, except on the furniture he climbs** (decision 9).
No bed covers, no posters, no window, no people: the room is shown only as a
toy on the floor, or on a desk, sees it. That keeps it inside the README's
line (no humans anywhere) for free.

## 3. The principle

**The play layer becomes the room, and the room gets depth behind it.** The
blocks, shelves, gaps and exit are made into real objects from the room, so
the thing you jump on is a bedroom thing. Behind it, the wall gets landmarks
that change as you cross the level, so the walk has a geography: you start by
the door and end at the far wall. Every stage but one keeps the game exactly
as it plays now: **no change to collision, layout, timing or any toy.** The
exception is the desk (R3a), where Fahad asked for climbing.

Eight rules hold throughout, and each becomes a check:
1. **Pre-rendered, never per frame.** Each background layer is baked once
   into an offscreen canvas, and a frame costs one `drawImage` per layer.
   That is the GrassHopper lesson the project already follows for every
   character.
2. **The toys stay readable.** Every character keeps the contrast it has
   today, measured against the new background at every spot it can stand.
   The corpse-mass and 3 : 1 checks already exist. They are extended to sample
   every section's backdrop, not one stretch of wall.
3. **Pixel art at the current resolution,** no smoothing, no rotation of
   pixels. That is settled.
4. **Nothing of Toy Story.** No sky-and-clouds wallpaper, no child's name on
   anything, no cowboy or space toys among the props, no human in or out of
   frame, and no articulated desk lamp. A bedroom is fine, and the README's
   list stays the line.
5. **Every object lives at one depth.** The desk is either scenery or the
   thing you climb, never both.
6. **On a layer of parallax *f*, draw a thing at *f* times its true size.**
7. **Anything that looks climbable in the play band is climbable.** A wooden
   leg, a cable or a bold outline in the band where the soldier moves is
   climbable. Otherwise it is drawn at 0.6 or further, dimmer and bluer.
8. **Nothing in the room moves in a bullet's colour or size.** Enemy bullets
   are 5 × 3 coral crosses (`#ff7a5e`).

## 4. The stages

### Stage R1 — The wall, the light, and where you are

1. **A real wall, baked to the length of the level.** A painted wall with a
   quiet pattern (decision 3), a tall skirting board with a top moulding and a
   shadow line, and **landmarks that are different in each part of the level**:
   - **the start:** the door frame's edge and a door stop;
   - **the middle:** a wall socket with its plug and cable, and a radiator's
     feet with a pipe going down into the floor;
   - **the shelves section:** under the desk, its legs and a chair's legs;
   - **the run-in to the end:** the underside of the bed, a dark band from
     above with legs coming down, and dust;
   - **the end:** the far corner of the room.
   One pass maps these to the level's sections, so the geography follows the
   curve.
2. **Parallax in three depths**, all baked:
   - the far wall at about 0.6;
   - the furniture against it (bed legs, desk legs, radiator) at about 0.8;
   - the play layer at 1.0.

   Today's stripes move at 0.25, which reads as a distant sky, not a wall 30
   cm behind you. The factors are tuned by playing.
3. **Light that belongs to the room.** The lamp pool stays, and gains a twin:
   a pool of light from the open door at the start. The shadow under the
   bed's rail darkens what is beneath it.

**Gate R1:**
- every character passes its readability checks against every section's
  backdrop;
- a frame's drawing cost stays within 1 ms of script, measured with the pane
  shown;
- the layers never show a seam or an edge at either end of the level, and a
  check walks the camera end to end;
- then stills of each section, and Fahad's eye.

**Stage R1, built 2026-12-10, awaiting Fahad's eye.** What landed:
- **`room.js`** bakes two layers once, the length of the level:
  - **the wall, at 0.6:** the evening paint with a two-pixel pinstripe, a 64-px
    skirting board with a moulding and a joint every 880 px, and dark under the
    floor where the gaps fall;
  - **the furniture, at 0.8.**
- **The landmarks, by level section:**
  - **the open door at the start:** a lit hall, the door frame and a plinth
    block, and the hall's warm light across the boards;
  - **a wall socket** with a plug and its cable along the skirting, by the
    first soldiers;
  - **a radiator** with a brass valve and its pipe into the floor, by the
    mouse;
  - **the desk and its chair**, over the shelves;
  - **the bed's rail, valance and legs, with the dark beneath it,** over the
    paired toys;
  - **the far corner**, at the toy box.
- **The old stripes and 13-px skirting are gone.** The lamp pool stays where
  it was.

Measured:

| check | result |
|---|---|
| every toy and the hero stand out at every place they can stand (23 places, two cameras each) | worst 79% (the mouse), against a 70% bar; on the old wall the worst was 76% |
| no layer shows its edge anywhere the camera can go | wall 2,898 px, furniture 3,650 px, camera 0-3,760: never past an edge |
| the room is built once | 0 builds in 100 frames after the first |
| what the room costs a frame | 0.001-0.003 ms of script for its two blits (the drawing itself happens off the script thread, where this cannot see) |
| the game plays exactly as before | every bot run identical to the tenth of a second |

Three older checks measured "the wall" in ways the room broke, and each now
measures what stands behind the toy at its own spots, with the reason written
in:
- **the jack's lid and box, and the soldier's wind-up (challenge suite):** they
  sampled col 8, which is now the doorway;
- **the jack's value check:** it used the whole frame's commonest colours, and
  the floor's studs had become one of them.

One clash with the art was real, and the fix went into the art. The skirting's
floor shadow (#2c2840) sat 12 luma from the jack's navy crate, which stands in
front of it, so it was lightened to #3e3854.

Breaks:
- **three failed their checks:** a layer cut short; the room rebuilt every
  frame; a near-black skirting board.
- **one stayed green at first:** a skirting board painted in the rusty
  soldier's own body colour. It passed the 50% bar borrowed from the corpse
  check, at 52-57%, so the bar for the living became 70%, between today's 79%
  and that. It is red now.

294 checks pass. The gate is Fahad's eye, on stills and in play.

**Fahad's verdict on R1, 2026-12-11:** "much better". He asked for three
things before going on, in this order:
- **more and bigger landmarks**, so no stretch of wall is bare;
- **stronger depth** between the layers;
- **the floor next** (stage R2).

He also said moving only left to right "feels very simple", and asked about
moving up and down into the room. Free movement in depth was set out for him
(rows on the floor, and what it would cost every toy, the gun and the level),
and he chose to **keep the game flat and add height by climbing household
things instead**: on top of the desk, over a glass of water. That is stages
R3a and R3b below, shaped by the review's numbers.

**Stage R1b, the changes he asked for, outside cols 100-135.** The desk's
stretch waits for stage R3a's greybox, so no art there is drawn twice
(`REVIEW-ROOM-PLAN-1.md`, "What I would change", 1).
1. **More, bigger landmarks,** so no stretch of wall is bare:
   - a waste-paper bin;
   - a plug board with three plugs;
   - a stack of picture books leaning on the skirting;
   - a slipper under the bed.

   **The toy-box arena gets its own landmark.** It is where players stay
   longest, and the review measured it as the barest stretch: cols 194-204
   show only 46 px of corner shade. A heating pipe running into the corner,
   and the corner joint of the skirting, are enough.
2. **The radiator is redrawn by its side profile:** round column ends, two wall
   brackets and a gap of wall above it. Today, with fine slats and no top, it
   reads as a hanging blind.
3. **Stronger depth.**
   - A third, furthest layer at about 0.35: the far side of the room, seen
     under the bed, dimmer and bluer.
   - The furniture layer moves from 0.8 to about 0.85.
   - **Everything on a layer is drawn at that layer's factor times its true
     size** (rule 6 below). The bed's legs, 93 cm apart as drawn today, are
     re-spaced to about 2 m scaled by 0.85.
   - Factors are tuned by playing.
4. **Bolder outlines go only on things at 0.6 or further.** A leg drawn bold
   in the play band looks climbable (rule 7).

**Gate R1b:**
- **a coverage sweep:** the camera crossed 8 px at a time, with at most 1%
  of places where landmarks cover less than a tenth of the screen's width,
  and no such stretch a screen wide. Today 5% of camera positions fail it,
  all at the arena;
- R1's readability, edge and cost checks;
- Fahad's eye.

**Stage R1b, built 2026-12-11, awaiting Fahad's eye.** What landed:
- **Three layers, not two:**
  - **the wall at 0.6;**
  - **the furniture at 0.72:** the bed, and the desk until R3b;
  - **a new layer of things standing on the floor at 0.85.**

  The plan's "furthest layer at 0.35, the far side of the room seen under the
  bed" was dropped. We face the wall, so nothing can be further away than it.
  The extra depth comes from a layer in front of the wall instead.
- **New landmarks, every one drawn at its layer's factor times its true size
  (rule 6):**
  - a tin waste-paper bin with a paper ball, just in from the door;
  - a plug board with three plugs and their cables, by the first gap;
  - a stack of picture books lying spines-out, by the soldier across the gap.
    Leaning with their covers out, as first drawn, they read as flat panels of
    colour;
  - a felt slipper under the bed;
  - **for the arena,** a heating pipe coming down into the far corner and
    along the skirting, with clips, and the skirting's mitred corner joint.
- **The socket** is now 8.6 cm at the wall's depth (38 px, was 64).
- **The radiator** is redrawn as round-ended columns with wall between them,
  two feet and a valve.
- **The bed** is a 1.7 m child's bed at 0.72: it now runs from the paired
  toys into the arena, where before it was 93 cm.

Measured:

| check | result |
|---|---|
| coverage: share of camera places under a tenth covered | **0%** (R1: 5%, per review 1 of this plan); longest bare run 0 px |
| every toy and the hero stand out, 23 places, two cameras each | worst 78% (the mouse), bar 70% |
| the jack, by value, against what is behind its four spots | gap 28.9 luma |
| the soldier's wind-up and the jack's rim at 3 : 1 behind their own spots | 31-33 and 32 pixels, as before |
| edges, built once, cost | pass; three layer blits, 0.003-0.005 ms of script |
| the game plays exactly as before | every bot run identical |

Two clashes the checks found, both fixed in the art:
- **the bed's foot leg** stood right behind the jack under the bookcase, and at
  #2f2436 it was 9.3 luma from the jack's navy crate (the pair review 1 of the
  plan warned of). The legs are now mid plum;
- **the bin** stood in the first soldier's patrol. Its blue-grey was light
  enough that his bright barrel no longer reached 3 : 1 off what was behind
  him, so it moved to the empty start.

The coverage check first barred only a bare run wider than a screen. A break
that took the arena's landmarks out left 7.4% bare and stayed green, because
the camera stops at the level's end and the bare run there is only 280 px.
The bar is now **at most 1% bare**, and that break fails it. 295 checks pass.

### Stage R3a — The desk, as a greybox *(before any art in cols 100-135)*

Climbing at Fahad's direction (2026-12-11): the game stays flat, and in one
place the soldier goes **up**. The review's numbers set the shape. At our
scale the desk top is **556 px up** (75 cm, a screen and a half), a glass is
**67-89 px tall** against a jump that rises **62 px**, and a chair seat is
**333 px** up. So the desk is **a staircase of household things with one short
climb**, not a pole and a glass.

**First, the engine. Each item lands with its own check, before any layout:**
1. **The world grows upward without renumbering the floor.** Rows are added
   above row 0, so `GROUND_ROW` stays 15. The 10 uses of it in `game.js` and 9
   in the tests stay true.
2. **The camera follows in y.** It holds whatever surface he stands on at
   today's screen line (y 300), so every phone measurement still holds. It
   moves only while he climbs or falls, and on a fall longer than about 100 px
   it leads downward, so the landing is on screen first.
3. **Toys wake and sleep by both axes:** awake only within the camera's
   rectangle plus 40 px.
4. **The gun aims only at toys on screen, and a toy fires only from on
   screen,** in both axes. Stage A's off-screen rule and its check extend to
   `cam.y`.
5. **Flags know their own row.** `respawn` stands him on the surface under the
   flag. The fall assist (`gapOf`, `ledgeBefore`, `ledgeAfter`) and the death
   line read the surface, not row 15.
6. **A climbing state** (decision 6):
   - a fresh press of jump grabs a climbable;
   - holding jump climbs, at a speed where no climb lasts over 2 s;
   - letting go slides him slowly down, and ↓ or S slides faster;
   - left or right steps off.
   - **No firing while climbing.** The spring rewinds meanwhile, as fire is
     up, which is a small free reward for the quiet beat.
   - A hit on a climb makes him let go, by the same stagger.
7. **The tall part is baked separately.** Only the desk's columns need height,
   so they get one extra baked tile. Making both whole layers 916 px tall would
   take their memory from 9.4 MB to about 24 MB.

**Then the greybox,** in today's tiles plus one plain climbable tile, with no
art:
- **The curve's order:** the shelves (jumping up onto things) → **the desk**
  (climbing, alone) → the jack. The desk is its own new section between them.
  Nothing hostile is on top the first time.
- **The way up:**
  - a stack of books on the floor (steps of one or two tiles);
  - the chair's rung;
  - the chair seat;
  - **one short climb** up the lamp's cable where it hangs over the desk's
    front edge, about 220 px, under 2 s.
- **The desk top, about 75 cm up:**
  - steps of exercise books;
  - an eraser block;
  - a pencil pot on its side, as a tunnel to walk through;
  - **a spill** from a knocked-over glass, 2-3 tiles wide, which hurts like a
    tack (decision 7);
  - **the glass itself, upright, as a wall** you pass by the exercise-book
    step beside it;
  - a ruler kept level, bridging to a book stack;
  - a spare key or two lying about.
- **The way down:** a jump to the chair, or the cable.
- **It is the only way through.** The desk's drawer pedestal stands solid on
  the floor in front of the leg, so the route up is the route on. Then the
  existing "HOLD ▲ TO JUMP" reminder fires at the foot of the climb for a
  stuck player, and teaches climbing for free.
- **A flag on the desk top**, which needs the builder's limit raised to four
  (decision 13).

**The builder learns height:**
- climbables are part of the flood fill;
- every high place has a way down without a collapse;
- flags are height-aware;
- **no toy's sight reaches a climbable span, or the 3 tiles where a climb
  comes out.** Climbing is a pause between fights, never a place to fight.

**Gate R3a:**
- the bots climb (both careful bots and the sprayer get the habit), and the
  fair bar still clears every seed;
- every engine item's check passes;
- a phone check that climbing works on four buttons;
- **then Fahad plays the greybox.** Only after that does art go into the desk.

**Stage R3a, built 2026-12-11, awaiting Fahad's hands on the greybox.**

**The desk, in level 1** (section "the desk", cols 120-169, everything after
it moved 16 columns on):
- **The way up:**
  - two stacks of books on the floor (2 and 4 tiles);
  - **the chair leg** from the top stack up to the seat, 260 px, climbed in
    **2.0 s**;
  - along the chair seat, 46 cm up;
  - **the lamp's cable** up over the desk's front edge, 220 px, **1.7 s**.
- **The desk top, 75 cm up (row -13):**
  - an exercise-book step and an eraser;
  - **the spill**, which hurts like a tack;
  - **the glass**, 4 tiles tall, passed by the book step beside it;
  - a spare key;
  - **flag 2**, the fourth flag in all (decision 13).
- **It is the only way through.** The desk's pedestal blocks the floor, and the
  chair's side blocks the gap under the seat. The first greybox left a pocket
  there, between the chair and the pedestal, that every bot ran into.
- **The way down:** off the far end, onto **a landing** with its own flag. The
  jack is 18 tiles on, out of its sight of the flag. That landing was added
  after the first run: a running drop off the desk carries you about 15
  columns, so a flag at the desk's foot was jumped over, and you came down
  beside the jack.

**The engine, each item with its check (the new suite `test-desk.js`, 10
checks):**
- **The world grows upward without renumbering the floor.** `LEVEL.upper`
  holds rows -1 to -28, and row 15 is still the floor. No row number in the
  game or any test changed meaning.
- **The camera follows in y.** On the floor it never moves (6 s of running
  and jumping: camera y 0.0). Up the desk it holds his feet 120 px down the
  screen. **Falling fast, it drops ahead of him, unsmoothed:** off the desk,
  the floor is on screen for the last 25 of 67 falling frames. Trailing at the
  easing rate, the floor arrived as he did.
- **Toys sleep, the gun aims and toys fire by both axes.** A soldier on the
  floor straight below the desk top sleeps and is not aimed at. The gun aims
  at a toy on screen, and not at the same toy 1 px below the bottom edge.
- **Flags know their row,** and a collapse on the desk top brings you back
  on it. **Checkpoint triggers reach the top of the world,** so passing high
  over one in a drop still counts.
- **Climbing** (decision 6):
  - a fresh press grabs (a held jump does not), from under his middle or
    either edge;
  - holding climbs, at 130 px/s;
  - let go and he slides, at 60 px/s; ↓ or S slides faster, at 260 px/s;
  - left or right steps off;
  - **no firing while climbing** (0 shots in 20 frames of holding fire);
  - **a hit makes him let go.**
- **At the foot of a climb the stuck reminder says "PRESS ▲ TO CLIMB",** not
  "HOLD ▲ TO JUMP", which is the wrong advice there: holding never grabs. The
  reminder now counts every second without progress, in the air too. A player
  hopping on the spot holding jump was never told.

**The builder learned height:**
- rows above the floor;
- climbables in the flood fill;
- **every high place has a way on without a collapse;**
- **no toy can see a climb or where it comes out;**
- up to four flags.

`CHECK_SPACING` is 90 and `PAIR_REACH` 50, each with its reason written in.
The curve passes: "the desk" brings in one new idea, climbing, with nothing
hostile.

**The bots climb** (every one, by the same habit). Six seeds:

| bot | result |
|---|---|
| walker | does not get out (9-10 collapses in 120 s) |
| sprayer | 50-54 s, 1-2 collapses every seed |
| careful, instant | 42-44 s, 0-1 collapses |
| person, 0.2-0.4 s | 52-68 s, 3-4 collapses; clears every seed |
| playthrough bot holding every button | reaches the desk and is told "PRESS ▲ TO CLIMB" |

The level is longer: the careful bot took 30 s before the desk.

Breaks:
- **ten game breaks and three builder breaks**, each failing its check;
- **two were green at first:**
  - **aiming off screen:** the check's toy below the desk was blocked by the
    desk anyway, so a direct check was added;
  - **the floor camera:** my break could not get past the clamp, so it was
    rewritten to.

The room: the R1 desk and chair left the furniture layer (rule 5). The bed
and slipper moved with their toys, and a shoebox marks the landing (coverage
0% bare).

**305 checks pass. Not yet checked: climbing on a real phone.** The touch
jump pad drives the same key, so a press grabs and holding climbs. There is
no down pad, so on a phone he slides at the slow speed only.

**The desk top, deepened at Fahad's direction (2026-12-11).** He watched the
greybox and asked for more on the desk: "loose stationery like a pencil that
makes the hero roll", "a ruler stuck between two books that serves as a
jumping board ... over sharp thumb pins", and "stacked books to climb". The
desk top is now 42 columns and four sections, each bringing in one new idea:
- **the climb** (as before);
- **the ruler:**
  - it is wedged under a book;
  - landing on its free end throws him at 1.6 times a jump: he rises 172 px,
    against a jump's 62;
  - that carries him over five tiles of thumb pins. 1.45 was tried first,
    and the builder showed it a tile short;
- **the books:**
  - a staircase of books one tile at a time, up to a spare key on top;
  - then down onto the glass, and off it;
- **the pencil:**
  - lying across the desk, seen end on;
  - step onto it (a 14 px step up) and the first press of a direction sets it
    rolling that way at 280 px/s, faster than he runs, carrying him over a
    six-tile spill too wide to jump;
  - jump off, **straight up**, before it rolls over the edge, and it goes over
    alone. Holding back as you jump lands you in the spill;
  - a pencil that has fallen is just a pencil on the floor;
  - a collapse puts it back where it lay.

**The builder checks:**
- the pins sit beyond a plain jump from the ruler and inside the ruler's
  reach, using the game's own numbers;
- the pencil has a spill after it and nothing solid between;
- the flood fill knows the springboard's reach.

**The bots ride the pencil and jump off before the edge.** They take the
ruler like any step.

Two faults found while building it, and fixed:
- **the spill hurt him as he rode over it,** because the hazard check reads
  the row his feet are in, and the pencil sits in the spill's row;
- **a pencil that had rolled off the desk could be ridden again on the floor.**

**The bots after this, six seeds:**

| bot | result |
|---|---|
| walker | does not get out (8-9 collapses in 120 s) |
| sprayer | 59 s, 2 collapses every seed |
| careful, instant | 50-51 s, 1 collapse every seed |
| person, 0.2-0.4 s | 65-71 s, 3-5 collapses; clears every seed |

**Two new checks in `test-desk.js`:**
- the ruler clears every pin, unhurt, rising more than twice a jump;
- the pencil carries him over the spill faster than he runs, goes over the
  edge alone, and is put back by a collapse.

Seven deliberate breaks each failed their check: four in the game and three
in the builder. **307 checks pass.**

**Two fixes after Fahad watched it (2026-12-11):**
- **The pencil moved ten tiles past the glass.** The autopilot, running live,
  jumped down off the glass, came down past the pencil and walked into the
  spill. A new builder rule keeps the pencil further than a jump's landing
  from any step up before it: it rejects the old position, 3 tiles, against
  the 9 it needs.
- **The ruler is set flush into the desk top.** It sat behind a one-tile book
  at the same height, and the hop onto the book carried every bot past it and
  onto the first pin. A person running at it would do the same. Walking onto
  it now throws you.

  The bots' own gap test also counted any tile but floor or shelf as a hole,
  so they jumped the flush ruler too. It now uses the game's solid rule.
- **The bots after both fixes, six seeds:**
  - the sprayer loses 175-375 to the toys, against the careful bot's 50-100,
    on every seed;
  - the careful bot clears in 43.5-45.5 s with 0-1 collapses;
  - the person-like bot clears in 54-70 s with 3-4 collapses.
- **307 checks pass.**

**The chair, deepened (Fahad, 2026-12-11):** "swing the cable back and forth
a little bit", and "more depth to the chair". He chose a soft cushion, rungs
to climb, and the back legs drawn behind.
- **The leg is two climbs with a rung between.** Books → back leg (100 px) →
  stand on the rung → press again → back leg (140 px) → seat. A climb that ends
  under a shelf now comes out *on* it, in the game and the builder alike.
  - The climb's top is judged on this frame's move, not last frame's position;
    a frame late, he was already on the next run and climbed past the rung.
  - A climb now ends standing still: the held jump is spent, so holding it no
    longer hops him on the spot.
  - The pocket under the rung is walled at both legs.
- **The cushion** (cols 127–133, on the seat). He sinks in, and a held
  direction goes nowhere. Two quick taps (inside 0.35 s) wade him 30 px. One
  press of jump does nothing; two quick ones jump as normal.
  - He is told "SOFT! TAP ▶ ▶ QUICKLY" the first time, and again if he stays
    stuck.
  - He grimaces while he strains: the eye squeezed to a slit, the brow knitted
    and the teeth gritted. It is painted off a new `eye` mark on every pose.
  - The cushion is its own section in the curve, a new idea.
- **The cable** (now its own tile, `L`) swings while you climb it. It moves
  most at its foot (5 px), not at all where it hangs from the desk, and
  settles once you are off.
  - A climber who slides down onto the seat now lets go, so it can settle.
  - It is drawn pale grey; dark, it vanished into the wall.
- **The chair's far legs, far seat edge and far stretcher** are drawn behind
  the play, darker, offset up and along.
- **Checks: 310 pass.** The three new ones are the rung, the cushion and the
  cable.
  - Nine breaks were tried, and each failed as it should:
    - the game: climbing past the rung, hopping at the top, a held direction
      walking, one tap wading, one press jumping, a still cable, a cable that
      never settles;
    - the builder: no rung, and a climb that does not come out on its shelf.
  - A first break of the cushion's jump stayed green: the jump was gated in
    two places, so one gate went.
- **The bots tap across the cushion.**
  - The careful bot clears in 43.8–45.8 s with 0–1 collapses.
  - The person-like bot clears in 54–70 s.
  - The autopilot, driven through `update()` because the pane was throttled
    to 5 fps, cleared in 44.9 s without collapsing: rung at 14.9 s, cushion
    16.2–18.1 s, cable at 18.1 s.

**Books, pencils and ruler, after Fahad watched it (2026-12-11):**
"the books look like stairs"; the pencils "separate to the desk", more of
them, rocking you "forward and backward" until you jump off; the ruler "only
meant to cross the sharp thumb pins"; "depth to the ruler and pencils, perhaps
colour pencils". He chose the pencils **on the floor** and the spill
**removed**.
- **Book piles** (new tile `K`, solid). Each run along a row is one book,
  drawn a few pixels off its tiles at either end (by a hash, so it holds
  still), some rows two thin books. Each shows its spine or its pages, with
  its top and right side going back into the room.
  - The desk pile's steps are now uneven (2, 1 and 1 columns), and two books
    stick out past the ones under them, over gaps too low to get into.
  - The floor books by the chair use the same drawing; their shape is
    unchanged.
- **The desk** loses the spill and its pencil, and ends at col 168, not 184.
  A running drop off it comes down at col 179–180 (measured). The landing flag
  is at 182, just past that.
- **The pencils**: four colour pencils on the floor, cols 188–197, three
  columns apart.
  - Jump at them and you come down on one; it rocks you ±18 px every 1.1 s,
    starting the way you came. Walking does nothing, and a jump gets you off.
    Left alone, it rolls home and lies still.
  - "IT ROLLS! JUMP ▲ OFF" is shown the first time, and by the stuck reminder.
  - They are drawn end on, the near end painted (colour, wood, lead), the body
    going back 22 px into the room. The end and the lit edges turn as it rolls.
    The colours are red, blue, purple and teal, none of them a bullet's.
  - They are their own section of the curve. The jack after them starts its
    own section at 200.
- **The ruler** is drawn with its top face going back, its marks, and the
  book that pins its far end. After it throws him, its free end twangs for
  0.45 s.
- **Builder rules**:
  - nothing but pins and air inside the ruler's throw: no book, pencil or
    glass;
  - each pencil on the floor, with room to rock clear of the next and of
    anything solid;
  - the group longer than a jump;
  - no toy within sight of any pencil.
  - `PAIR_REACH` rises to 60: "two soldiers" is now 57 columns past the
    landing flag.
- **Checks: 309 pass.** The spill check and the old pencil check are gone; a
  new pencils check replaces them. The ruler check now also requires him set
  down on the desk short of the books. The drop check now also requires the
  landing short of the pencils.
  - Eleven breaks were tried, and each failed its own check:
    - the game: walking off a pencil, a still pencil, one that never goes
      home, one that does not carry him, no hint, a ruler that throws too far;
    - the builder: a pencil on the desk, pencils too close, a pencil in a
      jack's sight, a group one jump clears, a book inside the ruler's throw.
- **The bots** jump at a pencil ahead and jump off one forward. They now treat
  any solid tile ahead (a book included) as a step to jump.
  - The careful bot clears in 43.3 s with no collapses.
  - The sprayer clears in 51.6 s with 1 collapse on each seed.
  - The person-like bot clears in 59–67 s with 3–4 collapses.

**Fixes from the independent review (`REVIEW-DESK-1.md`, findings 1–4;
Fahad, 2026-12-11: "Fix findings 1-4"):**
1. **Climbs end standing.** The chair's back leg and the cable run up beside
   the seat and the desk, not under them. Holding only jump, he reached the
   top and fell back the whole climb. At the top he now steps out onto the
   side that holds something up.
2. **The cushion cannot be held through.** A jump pressed in the air or held
   is cleared while he is sunk; only the two quick presses jump.
3. **A pencil holds you.** Landing on one spends a held jump: he has to let go
   and press again. The "IT ROLLS" hint waits until he has been on it 0.4 s.
4. **The ruler cannot be jumped.**
   - It now runs from the cable's top straight to the pins: cols 137–143,
     seven tiles, longer than a running jump. The flag moves to col 136, the
     one tile of desk before it.
   - It throws only when he is going right.
   - It throws to one spot: two tiles past the pins (`rulerLanding`), from
     anywhere on it. He cannot steer on the way.
   - The builder now requires the pins to start where the ruler ends, the
     ruler to be longer than a jump from the desk before it, and the throw to
     land on desk. Its flood fill throws to that one spot too.
- **Checks: 310 of 311 pass.** New checks:
  - holding only jump, every climb ends standing;
  - dropped onto the cushion holding jump and right, he stays sunk and does
    not move;
  - holding jump and right at the pencils, he stays on the first one he
    lands on;
  - 14 take-off points before the ruler all land at col 150.5, unhurt;
  - walking back left over it does not throw him.
  - Seven breaks were tried, and each failed its own check. Five were in the
    game: no step-out, the jump kept on the cushion, a held jump off a pencil,
    a ruler that throws either way, and a free throw. Two were in the builder:
    a short ruler, and desk between the ruler and the pins.
- **The one failure is the aim toggle's check**, which compares the sprayer
  with planted aim against free aim on seeds 1–3. Each collapses 3 times. On
  all six seeds both collapse once at col 302, at the guarded toy box.
  - Planted aim still costs more wind on every seed (175 against 150) and more
    time.
  - Earlier on 2026-12-11, free aim cleared seeds 1–3 without collapsing. The
    desk changes moved when the sprayer meets each toy.
  - The check has been left as it is, for Fahad to decide.
  - **Decided (Fahad, 2026-12-11): judge it on wind.** It now requires only
    that planted aim costs the sprayer more wind to the toys (525 against 450
    on seeds 1–3), and still prints the collapses. **311 of 311 pass.**
- **A flaky bot, seen while checking, then fixed (Fahad, 2026-12-11: "Yes,
  fix the bot").** Test-game's unassisted bot is not seeded, and about 1 run
  in 10 it stalled at col 250 in "two soldiers".
  - The cause: it judged "standing" by `onGround`, which flickers off every
    other frame while you stand. It turned for a soldier behind it on one
    frame, could not aim on the next, and turned back.
  - Its jump rule also looks to its right, so with a block there it jumped on
    the frame it should have stood.
  - The fix, in the bot only: standing means on the ground or within coyote
    time, as the challenge bots already use; and it jumps only while heading
    right.
  - Stopping the jump alone made it worse: every run stalled at col 236.
  - After the fix, 80 of 80 runs cleared (56–69 s, 1–4 collapses). The game
    suite passed three runs in a row, and **311 of 311 pass**.
- **Bots** let go of jump on a pencil before pressing again. The careful bot
  clears in 42.7–42.8 s; the person-like bot clears every seed.

**Fixes from the independent review (`REVIEW-DESK-1.md`, findings 5–8;
Fahad, 2026-12-11: "Desk fixes 5–8 first"):**
5. **The desk pile is not a staircase.** The second book now sticks out past
   the atlas under it on the near side, over a 20 px slot his 40 px cannot get
   into. So the first riser is 40 px, against a jump's 62, and the two after
   it are 20 px each.
   - The bots looked for a step only at their shins, so all of them walked
     into the overhang and stalled at col 151. They now look at the chest as
     well.
   - On the floor that changes nothing: the careful bot clears in 42.8–42.9 s.
6. **The chair leg** was already one beech post from floor to seat after
   R3b. A still confirms it, and nothing needed changing.
7. **Pointed back to the climb.** The far end of the rung (against the front
   leg) and the seat past the cable are both dead ends: the next thing up is
   140 and 220 px away. Stuck there, he is told "◀ PRESS ▲ ON THE LEG" or
   "◀ PRESS ▲ ON THE CABLE", not "HOLD ▲ TO JUMP" (`climbAlong`).
8. **The cushion looks soft.** It has rounded ends and a dip at each button
   between domes. Standing in it, it sags under his boots and the filling
   rises 2 px either side of him. **The pencils are not ramps:** their bodies
   go back 5 px at 45 degrees, like the room's other depths, not 22 px back
   and 16 up.
- **Checks: 316 pass**, with four new ones in `test-desk.js`:
  - the hint at both dead ends;
  - the pile's risers and its near-side overhang, read off the map;
  - the cushion's outline, read off the drawn frame, at rest and with him in
    it. Each side is read with him facing away from it, because his rifle's
    butt hangs into the cushion on the side he faces;
  - a pencil's depth, read off a drawn pencil.

  Five breaks were tried, and each failed its own check: no hint, a flat
  cushion, the old 22 px pencil, the old staircase pile, and the bots' old
  shin-only probe.
- **Cost, counted in draw calls:** the cushion now takes 104–124 fill calls a
  frame, up from 40–42. The four pencils take 88 calls, down from 280. The
  hidden pane's timings were too noisy to compare: the floor, which did not
  change, read 0.29 against 0.83 ms.

**Second review (`REVIEW-DESK-2.md`; Fahad, 2026-12-12: "yes fix them"):**
findings 1, 3, 4 and 6 fixed, and the small finding 7 with them. Finding 2
(the chair's front leg, solid but not climbable) waits on Fahad's choice.
1. **The hint is decided from where he last stood** (`lastGroundX`,
   `lastGroundY`). A player hopping at the seat is in the air when it comes,
   and from the air the old search found no ledge and fell back to "HOLD ▲
   TO JUMP".
3. **The pile's top is not stairs either.** The top book sticks out left
   past the one under it, over its own 20 px slot. The pile now climbs 40,
   then 40, each to a lip, and col 158 is a lower ledge on the far side.
4. **The cushion moves and has no horns.**
   - Buttons are on its inner tiles only (cols 128, 130, 132). On the end
     tiles, a button's dip just past the rounded end made a horn.
   - The sag steps a pixel at a time: down 4 under his boots, back up, then
     2 up beside him and down again (`SINK`).
   - It sinks in over 0.1 s as he lands, a pixel past full and back. It
     follows him while he wades, and springs back over 0.15 s where he left
     it (`updateSink`). This is drawing only: he stands where he stood.
6. **The checks test what the player meets.**
   - The hint is tried at both dead ends in 8 ways: standing, jump held, and
     jump tapped at three rhythms and two phases each. 14 of the 16 runs get
     the hint while he is in the air.
   - The pile fails on any two one-row risers in a row.
   - The cushion fails on a horn at an end or any step over 1 px beside him.
     It reads from 2 px outside his box, because his own drawing's reds reach
     that far.
   - A new check: the cushion eases in, overshoots by a pixel, and springs
     back over several frames.
7. **Not sent across the cushion.** The walk to a climb stops at a cushion
   tile. On the seat short of it, he is no longer told about the cable 10
   tiles beyond.
- **Checks: 318 pass**, desk 22/22. Each of six breaks failed only its own
  check:
  - the hint searched from where he is;
  - the walk crossing the cushion;
  - the old pile, 40, 20, 20;
  - a dent that snaps in;
  - the old hard-edged dent;
  - buttons on odd tiles again.
- **Bots:** the careful bot clears in 42.7–42.8 s and the sprayer in 51.1 s.
  The person-like bot clears every seed.

**Third review (`REVIEW-DESK-3.md`; Fahad, 2026-12-14: "Yes, finish the
desk"):** findings 1–4 and 6 fixed. Finding 5, the chair's front leg, still
waits on Fahad.
1. **The edge in front of his boots.**
   - It now rises with the sag over several frames as he lands, and goes
     when he leaves.
   - It is drawn column by column, never higher than the cushion beside it.
     So it rounds off at the cushion's ends, and it no longer stands as a
     square block on the bare seat.
2. **No dip after the key.** The top two books now run to col 159, so past
   the key he walks level onto the glass, as before.
3. **The bulge beside him** is a 4 px shoulder, not a peak. Where it pushes
   the filling up, a button rides up with it instead of flattening it.
4. **On the seat before the cushion** the stuck hint says "▶ ONTO THE
   CUSHION".
6. **Checks:**
   - A new one: the edge in front of his boots rises over several frames,
     and none of it stands on the bare seat past the cushion's end. It is
     read in the cushion's own colours.
   - The pile fails unless every riser over one row is a book's lip over a
     slot.
   - The seat hint expects the cushion text.
- **319 checks pass**, desk 23/23. Three breaks each failed only their own
  check:
  - the old boot strip, at 84 cushion pixels on the bare seat;
  - the walk not stopping for the cushion;
  - a solid 40 px step under the top book.
- **Bots:** unchanged. Careful 42.8 s, sprayer 51.1 s, and the fair bar clears
  every seed.

### Stage R2 — The play layer becomes the room *(after R3a's shape is played)*

1. **Blocks (`#`)** become **wooden alphabet blocks**: a letter on the face,
   painted edges, wood grain on the top. Letters are chosen so no stack spells
   a word.
2. **Shelves (`=`)** become pencils or rulers. **A support is drawn only where
   it is honest:** an object that really holds it up, such as a drawer, an
   existing block stack or a bed slat. Otherwise it stays a free pencil, as
   now. Drawn supports you can walk through would lie, and real ones are new
   solids, which this stage does not add.
3. **The low bookcase (`B`)** becomes **a book laid across two block
   stacks**.
4. **The gaps are open floor ducts.** The grille that covered one is **shown
   lifted off**, leaning on the skirting beside it (decision 11). A grille in
   place has slats you stand on.
5. **The floor** becomes floorboards seen from the front. **The rug, under
   cols 65-155, is a cool blue-grey,** so the rusty soldiers have contrast on
   the brown boards' warmest stretch.
6. **Keys, drawing pins, the checkpoint and the exit** become pixel sprites:
   - the key is a brass wind-up key;
   - the pin keeps its coloured head;
   - the checkpoint is a pencil stood in a rubber, with a paper flag;
   - **the exit is a long, flat, cream-and-red shop box** with the soldier
     printed on the lid, which **slides off sideways** when the guards stop
     (decision 10). Navy, and a lid that rises, belong only to the jack.

**Gate R2:**
- the bots' results are unchanged to the frame;
- the readability checks pass on the new floor and the rug;
- Fahad plays it.

**R2, part 1 (level-1 rounds, round 3; 2026-12-14).**
- **The floor is oak boards seen from the front.** The top course has a lit
  edge, a face with grain, and a joint every few tiles. The lower course is
  in shadow, and there is end grain where a board stops at a duct. It is
  drawn once into its own canvas (rule 1), and a frame takes one slice of
  it: draw() went from 0.3 to 0.2 ms median, for 1.4 MB of memory.
- **The rug, cols 65–155,** is the floor's top course there, with a woven
  edge and a fringe at each end. Its blue is pinned from both sides,
  measured:
  - at the mid blue-grey first tried, the rusty soldier's boots parted from
    it less than from bare oak;
  - at a light one, the mouse running on it sat under its value bar;
  - `#6f86b0`: his boots part at dE 48.1 against oak's 41.3, and the mouse
    sits 44 luma above it with the rusty soldier 66 below, on opposite sides
    still.
- **Alphabet blocks.** A painted cube, a cream panel, a letter, and bare
  wood on top. The letters are consonants only, and neighbouring blocks
  never share a colour or a letter, so nothing spells a word.
- **The bookcase is one big book lying flat,** its page edges towards us,
  red covers and a ribbon. It rests across **two block stacks standing at
  the back, against the skirting**: smaller and in shadow for the distance,
  behind the line he walks on. So he still passes under its front edge, and
  nothing in the play band looks like a step it isn't (rules 5 and 7).
  Stacks at its ends, on his line, would be new solids, which this stage
  does not add.

**Gate R2, part 1:**
- the bots match round 2 to the hundredth of a second;
- the readability check's worst place is still the mouse at col 94, at 78%
  (bar 70%).

Fahad's play is queued in `FOR-FAHAD.md`.

**R2, part 2 (level-1 rounds, round 4; 2026-12-14).**
- **The shelves are rulers**: boxwood, clear blue plastic and steel, with
  tick marks and no numbers. Nothing in the room really holds them up where
  they are, so no support is drawn and they stay free, as the planks were.
  They're rulers, not pencils, because the loose pencils on the floor roll
  you off, and a pencil you could stand on would teach the opposite.
- **The gaps are open heating ducts**, baked with the floor: galvanised
  sides fading into the dark, and a steel flange round each opening. The
  grille that came off one leans on the skirting beside the arena's duct
  (cols 265–267), at the back: 36 px, which is 0.6 of the duct, dim and
  slatted, with nothing to stand on.
- **The key** is a brass wind-up key in whole pixels, the one on his back.
  It was a stroked circle.
- **The pins** are whole pixels, a needle and a coloured head: red, blue,
  yellow or green.
- **The checkpoint** is a pencil stood in a rubber, with a paper flag.
  Touched, the flag flies out; untouched, it hangs furled beside the
  pencil. They differ in shape, not only colour.
- **The toy box** is a cream-and-red shop box with the soldier printed on
  its lid, and no writing: the word "TOYS" was printed on it, against the
  room's rule (REVIEW-L1-R3, finding 12). When the last guard stops, its lid
  slides off sideways over half a second, in behind the block wall beside
  it.
  - **It stands on end, not flat as this plan first had it.** The clear
    sequence (round 2) has him hop into the box and pop up to the waist,
    with the rim hiding him; a flat box would show him lying on the floor.
    That is a change to the plan's picture, in `FOR-FAHAD.md`.

**Gate R2, part 2:** the bots match round 3 to the hundredth of a second.

### Stage R3b — The desk, drawn

The greybox gets its art, at 1.0, in the play layer.
- **The R1 desk and chair leave the 0.8 layer.** There is one desk, and it is
  the one you climb (rule 5).
- **The desk is painted a colour no toy is:** white, grey-green or pale beech.
  R1's dark desk wood is ΔE 8.3 from the rusty soldier's body, under the room
  suite's 12.
- **The lamp has a straight stem and a drum shade** (decision 12). An
  articulated lamp is too close to Pixar's mascot. **No jack stands with the
  lamp's light behind it:** its brass warning inverts against a warm glow.
- **The desk holds no photo frame, screen, mirror, writing, calendar or
  poster** (decision 9).

**Gate R3b:**
- the readability checks sampled on the desk top, at two cameras in x and two
  in y;
- the cost measured once on a real phone in real time;
- Fahad.

**Built (2026-12-11, Fahad: "start the desk art"):**
- **Its own letters.** The desk (`D`), the chair's frame (`c`), its seat and
  rung (`n`) and the glass (`g`) are written by the builder from their own
  lists, so each is drawn as what it is. They behave exactly as `#` and `=`.
- **The desk, painted grey-green.**
  - Its top's front edge is lit, and its top goes back 5 px.
  - The drawer pedestal has four drawers, gaps and cream knobs, and no writing.
  - A new square leg at its far end (col 168) is solid (rule 7). That closes
    the floor under the desk, which is drawn in the desk's shadow.
- **The chair, in pale beech.**
  - The back leg (the climb) is a 14 px post with grain, running down behind
    the floor books.
  - The front leg is solid above the rung too, so he no longer walks through
    where a leg is drawn. That also ends the review's dead end at the rung's
    far end.
  - The space under the rung, closed since R3a, is drawn as the dark between
    the legs. As a beech panel it read as a crate.
  - The seat and rung are beech rails, and the far side is redrawn in shadowed
    beech.
  - The cushion is plumper (9 px), piped and buttoned.
- **The glass of water**: a tumbler, the dim room through it, water two-thirds
  up, a lit rim, highlights and a thick base.
- **The desk lamp** (decision 12) stands at the back of the desk's far end,
  behind the play.
  - It has a straight stem and a drum shade, lit from inside.
  - Its flex runs along the desk's back edge to the front corner, where it
    hangs down as the cable you climb.
  - It is small, 90 px over the desk (about 13 cm): the camera keeps about
    110 px of room above the desk top with him on it, and a 228 px lamp's
    shade was never on screen.
  - It throws a warm glow, and a broad, soft wash across the wall behind the
    desk.
- **The wall's paint** at its top is lifted from `#2d3550` to `#363b58`, and
  the plain wall above the room's layers matches it.
  - Before this, the hero's navy sank into it on the chair seat: 66–71%,
    under the 70% bar. Now it is 81–90%.
  - Before the lamp's wash, the desk top's left end and the book pile read
    67–69%. Now they are 83–100%.
- **Checks (312 of 312 pass):**
  - The readability check now samples the hero on every desk and chair
    surface (rung, seat, cushion, desk top, ruler, books, glass), at two
    cameras in x and two in y, with his feet at 120 and 300 px down the
    screen. That is 29 places, all at 66% or better before the fixes above
    and 81% or better after.
  - A new lamp check: the whole lamp is in the frame with him on the desk, and
    no jack is in its light. The nearest jack is 1,096 px away.
- **Two bot rules taught the new letters.**
  - The "gap ahead" rule now accepts anything he can stand on. It read the
    seat's new letter as a hole, and every bot jumped past the cable.
  - The respawn helper `ledgeAfter`, and one test's search for open floor, ask
    "is it solid?" rather than "is it a block?".
- **Cost:** a frame is 0.3–0.64 ms of script on this computer, chair and desk
  included (0.3 ms on the floor). Two things were cut on the way:
  - the under-desk shadow, 135 strips a column, is now one cached gradient;
  - the still ruler, drawn a pixel column at a time, is now whole strips.
  - Not yet measured on a real phone.

### Stage R4 — Something in front

A foreground layer at about 1.3, out of focus and pre-blurred, **confined to
bands, not places.** Planted aim parks the camera wherever the player stops to
shoot, so a foreground thing placed in the play band would sit over him for as
long as he stood (review, finding 10). The bands:
- **above about y 120**, for things that hang down: the bed's valance, the
  desk's edge;
- **below the floor line (y 300-360)**, where nothing plays: a slipper's toe,
  the rug's fringe.

**Gate R4:**
- a check that nothing in the foreground ever overlaps the play band;
- the frame budget;
- Fahad.

### Stage R5 — The room is alive

Small things that move, cheaply:
- dust motes drifting in the lamp's light;
- **an alarm clock by the start, its second hand moving, and silent.** A
  ticking clock would sound like the gun's rewind click, which tells you
  your spring is coming back.
- the radiator's pipe, also silent.

**Rule 8 holds: nothing in the room moves in a bullet's colour or size.**

**Gate R5:** Fahad.

**The order, changed by review 1 of this plan:**
1. R1b, outside the desk;
2. R3a, the desk as a greybox, engine first;
3. R2, the floor and play objects;
4. R3b, the desk drawn;
5. then R4 and R5, if Fahad wants them.

The desk's shape is settled before anything is painted over it.

## 5. How "better" gets measured without lying

What the checks can say:
- the toys are still readable;
- the frame is still cheap;
- the layers do not seam;
- the game plays exactly as before.

What they cannot say is whether it looks like a bedroom and feels like a
place. That is Fahad's eye at every gate, from stills first and then in play,
and from a phone as well as the laptop.

Each stage also gets a fresh independent look in the pattern of the design
reviews. It is to read **stills against the brief in section 2**: does a
stranger, shown a screenshot with no title, say "a bedroom floor"?

## 6. Decisions for Fahad

**Answered 2026-12-10: Fahad accepted all five recommendations as written.**
The hero is a 54 mm soldier, a gap is a floor heating grille, the wall is
plain paint with a quiet pattern at evening with the lamp on, the exit is the
soldier's own box, and R1 and R2 come first, before challenge stage D.

1. **The scale.** The hero is a 54 mm soldier, so a block is a 3 cm alphabet
   block and the bed is a dark band overhead. *Recommended: yes.* It is the
   one choice everything else follows from.
2. **What a gap is.** *Recommended: a floor heating grille.* Alternatives: a
   gap where a floorboard has been lifted; the gap between the rug and the
   skirting.
3. **The wall.** *Recommended: a plain painted wall with a small, quiet
   pattern* (narrow stripes or small dots, in the dusky colours it has now),
   at evening, with the lamp on. **Not sky and clouds**: that is the most
   recognisable wall in Toy Story.
4. **The exit.** *Recommended: the soldier's own box,* a red-and-navy boxed
   set with its lid, which lifts when the guards stop. The alternative is to
   keep a "toy box", drawn properly. Note that at this scale a real toy box is
   taller than the screen.
5. **Order.** *Recommended:* this plan before challenge stage D, as Fahad
   asked. R1 and R2 first, then decide whether R3 and R4 are wanted. (Since
   2026-12-11 those are R4 and R5. Climbing is R3a and R3b, and the order is
   set at the end of section 4.)

**Answered 2026-12-11: Fahad accepted the recommendations for decisions 6 to
13 as written below.**

**Asked for the room after review 1 (`REVIEW-ROOM-PLAN-1.md`).** Decisions 6
to 9 were first asked on 2026-12-11. Their recommendations below are revised
from the review's answers. Decisions 10 to 13 are new.

6. **How climbing is controlled.** *Recommended:*
   - touch a climbable and **press** jump to grab it: a fresh press, never a
     held one, or a held jump over a tack beside a desk leg would grab the
     leg;
   - hold jump to climb, at a speed where no climb lasts over 2 s;
   - let go to slide slowly down, with ↓ or S to slide faster on a keyboard;
   - left or right steps off;
   - **no firing while climbing.**

   The phone keeps its four buttons.
7. **What the water does.** *Recommended:* **a spill on the desk top, hurting
   exactly like a tack** (25 wind and the same throw). A real glass is 67-89 px
   tall against a 62 px jump, so it cannot be jumped or fallen into. **It stands
   upright, as a wall you pass by the step beside it.** Water and clockwork
   still don't mix in the art: a drip from his key, a hiss. The harsher choice
   (a collapse) would send him back to climb the whole desk again.
8. **Where.** *Recommended:* the desk in level 1 only, as its own section
   between the shelves and the jack, with nothing hostile on top, and the only
   way through. The bed and the chair wait until Fahad has played the desk.
9. **What you see up there.** *Recommended:* nothing above 40 cm except on the
   furniture you climb. The wall above the desk is plain paint, the lamp's
   socket and the lamp's light, and nothing else: **no window, picture,
   poster, frame or screen.** The desk holds nothing that shows a person.
10. **The exit, revised.** *Recommended:* a **long, flat, cream-and-red shop
    box** with the soldier printed on the lid, which **slides off sideways**.
    Decision 4's "red-and-navy box whose lid lifts" looks like the jack, a navy
    box with a brass rim whose lid lifts, standing a few tiles away in the same
    arena.
11. **The gaps, revised.** *Recommended:* an open floor duct **with its grille
    lifted off and leaning beside it.** Decision 2's grille, drawn in place,
    has slats a toy would stand on.
12. **The lamp.** *Recommended:* **a straight stem and a drum shade.** An
    articulated desk lamp is close enough to Pixar's mascot to avoid.
13. **Checkpoints.** *Recommended:* **allow a fourth flag**, on the desk top,
    and raise the builder's limit to four, with the reason written in. The
    alternative is to keep three flags and shorten the desk until the gap
    between them stays under 70 tiles.

## 7. What this plan does not do

- Outside R3a, it does not change the level's layout, the toys, the physics,
  `RUN`, the gun or any number the challenge stages set. R3a changes the
  layout, adds a climbing state and a vertical camera, at Fahad's direction
  and with decisions 6 to 13 answered (they were, on 2026-12-11). It still adds no toys and leaves
  `RUN` alone.
- It does not add characters. The props do not move about, and nothing that
  moves can hurt you.
- It does not touch the hero's drawing, the resolution or the pixel scale.
