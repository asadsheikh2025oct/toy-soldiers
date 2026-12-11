# Toy Soldiers: room plan review 1

*An independent game-design review of `ROOM-PLAN.md` (stages R1 to R5), with
the most attention on the new stage R3, "Up the desk". It asks one question:
what has the plan missed? It reviews stage R1 as built (uncommitted, on top of
`827b057`). No game, test or plan file was changed.*

---

## How this was played, and what that means for the findings

- The dev server was started through the preview tool as `toy-soldiers`. Port
  8082 was taken, so it was served on 63240.
- **The browser pane was hidden for the whole session**, as in reviews 1 and
  2:
  - I tapped through the splash with a real click.
  - Every frame after that was driven from script with the game's own
    `update(1/60)` and `draw()`.
  - Stills were composited from the game's own canvas.
  - **I did not play in real time, and I did not hear anything.** Nothing here
    is a claim about feel in the hands.
- Viewports:
  - **1024 × 768** (desktop);
  - **740 × 360 with touch emulated**, the phone size reviews 1 and 2 used. The
    pads appear there and `settings.touch` is true.
- **All 294 checks pass:** game 74, challenge 27, room 4, feel 37, jack 23,
  rusty 21, mouse 19, rescue 13, art 38 and audio 38. This matches the R1
  write-up's count.
- `node build-level.js --curve` passes: 220 × 18, 3 gaps, 3 shelves, 3
  checkpoints, and a jump that clears 62 px, or 2 tiles up.
- **Measured** means measured by me in the page or in Node from the code as it
  stands. **Cited** numbers name their source. Where a number rests on a real
  object's size (a desk, a glass), the real size is stated, and the plan's own
  scale is used: **1 px = 1.35 mm** (54 mm ÷ 40 px).

---

## The verdict first

**R1 is the right direction, and Fahad's "much better" is earned.** The door
at the start, the socket and the bed's rail turn a corridor into a place. The
baking, the edge checks and the readability bar are done properly.

**R3 is where the plan has missed things, and most of them come from the
scale the plan itself chose.** At 1 px = 1.35 mm:
- a desk top is **556 px up**, a screen and a half;
- a drinking glass is **74 px tall**, against a jump that rises **62 px**.

So, as written:
- **the glass cannot be jumped over**;
- **climbing the desk is a long, silent lift**;
- the desk the hero must climb is **already drawn behind him, at 0.8, as
  scenery he cannot climb**.

The engine also assumes one floor in about twenty places. Among them:
- `respawn` puts him on row 15 whatever the flag stands on;
- toys wake and sleep by the camera's **x** only;
- the auto-aim has **no vertical limit**;
- the builder allows **at most three flags, no more than 70 tiles apart**.

Climbing itself fits the game, provided it is a pause between fights and not
a place to fight. Making it so takes three rules the plan does not have yet
(findings 3 and 4).

**What I would change first:**
1. Build R3's desk as **a stair of household things with one short climb**,
   not a single desk leg. Put a **spill**, not a glass, as the thing to jump.
2. Write R3's engine rules down before any art is drawn for cols 100-135:
   - two-axis wake and sleep, and on-screen aim;
   - no firing while climbing;
   - flags that know their own height.
3. **Fix R3's footprint before R1b and R2 paint that stretch.** Otherwise
   their art there is thrown away.

---

## Findings, ranked by how much they would hurt the player

### 1. At the plan's own scale, the glass cannot be jumped, and the desk is a lift. Severity: critical (for R3 as written)

**Evidence** (scale from `ROOM-PLAN.md` §2; jump from `build-level.js`):

| thing | real size | on screen | against |
|---|---|---|---|
| a jump's rise | | **62 px** (`MAX_RISE = JUMP²/2·GRAV`) | |
| a drinking glass | 9-12 cm | **67-89 px** | taller than any jump |
| a pencil pot | about 10 cm | **74 px** | taller than any jump |
| a chair seat | about 45 cm | **333 px** | nearly a screen (360) |
| a desk top | about 75 cm | **556 px** | 1.5 screens; 28 tiles |
| a 30 cm ruler | 3 mm thick | **2 px**, 222 px long | today's shelf is drawn 6 px |

- **"Jump over a glass of water" is impossible without breaking the scale.**
  The plan's §2 table makes scale the thing "everything else follows from".
  A glass at 74 px is a wall, not a hurdle, and decision 7's "falling in" has
  no way in. The only ways in are from a higher step, or by drawing a glass
  short enough to jump (5 cm or less), which reads as a shot glass.
- **A 556 px climb is a long time doing one thing.** The plan gives no climb
  speed. At 120 px/s, two-thirds of `RUN`, it takes **4.6 s**; at 80 px/s,
  **7 s**. The challenge plan's bots clear the whole level in 30-56 s (cited:
  `CHALLENGE-PLAN.md`, "The bots after the fixes"). So one climb would be
  **8-23% of a run**, with no decision in it.
- **"A ruler bridging to the chair back" needs a slope.** A chair back stands
  at about 80-90 cm and the desk top at 75. The engine has no slopes: shelves
  are flat (`moveBody`).

**Suggestions.**
- **Make the way up a stair of household things, with one short true climb.**
  - Books stacked on the floor, then the chair's rung, then the chair seat
    (333 px).
  - From the seat, a **short climb** up the lamp's cable where it hangs over
    the desk's front edge: about 220 px, under 2 s.
  - This uses the jump you already have for most of the height. It makes the
    climbing state a short, readable moment and not a lift.
  - The builder's flood fill already understands steps of 2 tiles or less.
- **Replace the glass as the thing to jump with a spill.** Water from a glass
  knocked over, standing on the desk top: flat, 2-3 tiles wide, exactly as
  wide as the gaps the player already knows. **The glass stays, upright, as
  scenery and as a wall.** You go past it by the exercise-book step beside it
  and drop down the far side. That is the "jump over a glass of water"
  picture without lying about size. See decision 7.
- **Keep the ruler level.** It can bridge from the desk top to a stack of
  books, not to the chair back.

### 2. The desk you must climb is already drawn, as a backdrop you cannot climb. Severity: major

**Evidence** (`room.js` lines 142-154; measured):
- R1 draws the desk and chair on the **furniture layer, at 0.8**, over cols
  108-130. R3 puts a climbable desk **at 1.0**, in the play layer, over cols
  102-134. If the R1 desk stays, there are **two desks**, and the one that
  looks most like a desk is the one you cannot climb.
- **The rule a climbing game needs is "if it looks climbable, it is".** R1 has
  six vertical furniture legs in that stretch of the level, all scenery: the desk's two, the
  chair's two and the bed's two. R1b's plan adds more.
- **R1's furniture is not to scale.** Measured from the code:
  - the desk's legs are **352 px apart** on their layer, **47 cm**, or 59 cm
    allowing for depth at 0.8 (a real desk is 100-140 cm);
  - the chair's legs span **120 px, 16 cm** (a real chair seat is 40-45 cm);
  - the bed's legs are **690 px apart, 93 cm** (a bed's side is about 2 m).

  This matters little as backdrop. It matters a great deal once one of them
  becomes a thing you climb at full scale beside the others.
- **The parallax layers ignore their own depth.** A layer at 0.6 is further
  away, so its things should be drawn at about 0.6 of their size. The socket
  is drawn 64 px (86 mm) on the 0.6 wall, so it reads as a 14 cm socket
  beside the hero. Nobody will notice the socket. They will notice two desks
  of different sizes.
- In the col-119 still, the play layer's shelves sit between the 0.8 desk
  legs and look like the desk's own shelves. Across the 33-column section they
  drift **132 px** against those legs (0.2 × 660 px). R3 removes that problem
  if the desk moves to 1.0.

**Suggestions.**
- **Every object lives at one depth.** When R3 lands, the R1 desk and chair
  leave the 0.8 layer and become the play-layer desk.
- **Any wooden leg or cable drawn in the play band is climbable, or it is
  drawn at 0.6 or further, dimmed and bluer.** R1b's "bolder outlines" should
  not go on furniture-layer legs.
- Add to §2's scale table one line: **on a layer of factor *f*, draw a thing
  at *f* × its true size.** Then measure R1's desk, chair and bed against it
  at R1b.

### 3. The engine knows one floor: toys wake by x only, aim has no height limit, a flag puts you on row 15. Severity: major (for R3)

R3 says "the camera follows the hero vertically". These are the places in the
code that assume it never does. Each one is a bug on the first day of R3 unless
the plan names it.

| where | what it assumes | what goes wrong on the desk |
|---|---|---|
| `game.js:846` | a toy sleeps when it is off screen **left or right** | toys on the floor under the desk stay awake while you are 556 px above them. They patrol, wind up and reset nothing, off screen. Toys on the desk top wake while you are still on the floor |
| `game.js:1006` | "a soldier whose wind ends off screen does not fire" tests **x only** | stage A's rule (`CHALLENGE-PLAN.md`) breaks vertically: a soldier above or below the frame can fire |
| `game.js:495-506` | `aimTarget()` limits distance (260 px) and facing, **not height** | from a step or the cable, the gun can lock onto a toy below the bottom of the screen. With the hero at screen y 260-300, anything more than about 60 px below his feet is off screen |
| `game.js:868` | toys see you only within **90 px of height** | the hero can see further vertically than the toys can, the opposite of the builder rule R3 proposes. The rule as written ("no toy can see you from a place you cannot see it from") covers only half the case |
| `game.js:641` | `respawn` puts him at `GROUND_ROW * TILE - player.h` | a flag on the desk top would respawn him on the floor below it |
| `game.js:597-630` | `gapOf`, `ledgeBefore` and `ledgeAfter` read `GROUND_ROW` | the fall assist cannot see a desk top |
| `game.js:763` | death is `y > WORLD_H + 20` | a taller world moves the death line unless the floor row moves with it |
| `room.js:50, 138`; `game.js:1486` | the layers are baked **H = 360 px tall** and blitted at y 0 | nothing exists above the screen to scroll to |
| `build-level.js:251-262` | **2 or 3 flags, no more than 70 tiles apart** | see finding 5 |

`GROUND_ROW` appears 10 times in `game.js` and 9 times across the test files
(measured).

**Suggestions** (each a line in R3's write-up and a check):
- **Grow the world upward without renumbering the floor.** Add rows above
  row 0, either as a row offset or with negative rows, so that `GROUND_ROW`
  stays 15. Then every existing check, the 9 test references and the bots'
  y values stay valid.
- **Wake and sleep by both axes.** A toy is awake only while its box is within
  the camera's rectangle plus 40 px. It is the same rule as today, in two
  dimensions.
- **The gun aims only at toys on screen**, in both axes, and **a toy fires
  only from on screen**, in both axes. Both existing checks extend to `cam.y`.
- **Flags know their own row.** `respawn` stands him on the surface under the
  flag, not on row 15.
- **Bake the tall part separately.** Making both layers 916 px tall raises
  their memory from **9.4 MB to about 24 MB**: wall 2,898 × 916 and furniture
  3,650 × 916, at 4 bytes a pixel. A third layer at 0.35 adds about 7 MB.
  Only the desk's columns need the height, so bake one extra tile for that
  stretch alone.

### 4. Climbing must be a pause between fights, not a place to fight. Severity: major

The challenge plan's core is planted aim: the gun aims itself only while you
stand still. On a climb you are always standing still horizontally (`vx = 0`).
**So as the code stands, a climbing hero would aim and fire automatically.**
Two things follow, and neither is good:
- a jack on the desk top, near the edge, **sees a hero on the leg** once he is
  within 90 px of its height. If he can fire back, the climb becomes a turret.
  If he cannot, he is shot while unable to answer;
- with hit-stagger on (Fahad's choice), **a hit on a climb is 0.5 s without
  control**. Unless the plan says otherwise, that means falling. A fall from
  556 px takes about **1.0 s**, using `GRAV` 1500 and `TERMINAL_VY` 700. It
  lands him on floor toys he cannot see until the camera catches up.

**Suggestions:**
- **No firing while climbing.** He needs both hands, and the rule keeps
  planted aim meaning "stand and fight".
- **A builder rule: no toy's sight reaches any climbable span, or the 3 tiles
  where the climb comes out.** The plan's rule 4 under item 5 becomes this
  concrete check.
- **A hit on a climb lets go**, by the same stagger, so the rule above has to
  hold.
- **The camera leads downward on a fall** longer than about 100 px, so the
  landing is on screen before he reaches it.

### 5. R3 breaks the curve and the checkpoint rules, and the plan does not say how. Severity: major

Measured with `node build-level.js --curve`, and read from its rules:
- **The shelves section (col 102) is where the "shelf" idea is first met.**
  R3 replaces it. Then the next shelf is in "a jack over the mouse's runway"
  (col 135), a **pair** section, so the curve check fails: a new idea arrives
  inside a pair.
- **Item 4 of R3 puts climbing, the glass and the jack in one section.** The
  section at col 120 is "the jack" alone; the bookcase jack is at col 198. The
  plan's "the jack's cannot-be-hopped set piece can live by the lamp" mixes
  the two up. **The curve allows one new idea per section.** Climbing is one.
  The glass, if it behaves unlike anything the player has met, is a second.
- **The plan says two things about length:**
  - "the shelves section (cols 102-134) becomes up the desk": 33 columns;
  - "a new stretch, about two screens long": 64 columns.

  If the level grows by 30-60 columns between flag 2 (col 121) and flag 3
  (col 168), the stretch becomes about 80-110 tiles. **`CHECK_SPACING` is 70**,
  and **4 flags fail the 2-or-3 rule**.
- **R2's "a shelf held up by something" is a layout change.** Its gate says
  "nothing in collision or layout moves". All three shelves float (rows 11-13
  over open floor), so real supports are new solids, and drawn supports you
  can walk through are a lie.

**Suggestions:**
- **Order the curve:** shelves (jump up onto things) → **the desk (climbing,
  alone, with nothing hostile on top)** → the jack. Climbing follows jumping
  up, and the jack keeps its own section.
- **Let the spill be a tack in water's clothes:** same wind cost, same
  effect. Then the builder's `IDEAS` counts it as "tack", and it is not a new
  idea (decision 7).
- **Allow a flag on the desk top**, with `respawn` reading its row (finding
  3). Raise the builder's flag limit to 4, written in with its reason, or
  shorten the desk to stay inside 70.
- **Give shelves support inside the play layer that is honest.** Examples:
  - a drawer pulled out of the desk, which hangs from the desk;
  - a ruler whose ends rest on blocks that already exist;
  - a bed slat that hangs from the rail.

  Where no such object fits, the shelf stays a free pencil, which is no worse
  than today.

### 6. Under the desk: one route or two? The plan does not say. Severity: moderate

If the floor continues under the desk, a player can walk under it and skip
the climb, the desk top and its toys. If it does not, something must block the
floor.

**Suggestion:**
- **The first desk is the only way through.** The desk's drawer pedestal, or
  a waste-paper bin (already on R1b's list), stands solid on the floor in
  front of the leg, so the route up is the route on.
- That also makes **the existing "HOLD ▲ TO JUMP" reminder** (`STUCK_SECS`,
  10 s) fire at the foot of the desk for a stuck player. If decision 6 is
  "hold jump to climb", that hint teaches climbing for free.
- An optional upper route, such as the rescue toy on the desk top while the
  floor goes on underneath, is a good second desk. It is not a good first
  one.

### 7. Readability: the desk's wood is the rusty soldier's colour. Severity: moderate

Measured (CIE76 ΔE, and WCAG contrast; colours from `room.js` and
`Rusty.palette`):

| foreground | background | contrast | ΔE |
|---|---|---|---|
| rusty soldier body `#5a3a2f` | R1 desk leg `#5a4140` | **1.09** | **8.3** |
| rusty soldier body | desk's dark side `#45312f` | 1.20 | 10.2 |
| rusty soldier body | today's block side `#8d5c38` | 1.79 | 22.8 |
| jack box `#172038` | bed leg and dark `#2f2436` | 1.10 | 9.4 |
| jack brass, lit `#e2c56a` | wall paint `#4a4360` | 5.49 | 82.7 |
| jack brass, lit | a lamp-lit warm wall, `#c9a874` (assumed) | **1.33** | 20.9 |

- The room suite separates a pixel at **ΔE 12** (`test-room.js`). **The R1
  desk's wood is ΔE 8.3 from the rusty soldier's body.** It passes today only
  because the legs are thin and behind him. A desk top he stands on, in that
  wood, at 1.0, will fail the check.
- R3 item 4 puts the jack **by the lamp, with the pool of light "seen from
  inside it"**. The jack's warning is its brass rim, which works because it is
  bright on a dark wall. Against the lamp's own warm glow the rim inverts. The
  `#c9a874` row is an assumed lit wall, not a measured one, but any warm,
  lit wall gives the same result.
- The R2 floor is brown, and the plan names "the rusty soldier on a brown
  floor" as the case to watch. The rug in the middle third is the place to
  give the rusty soldiers contrast: a cool blue-grey rug under cols 65-155.

**Suggestions:**
- **Paint the play-layer desk a colour the rusty soldier is not:** painted
  white or grey-green furniture, or pale beech. Keep dark wood for the
  0.6-0.8 scenery.
- **The lamp's light is in the background, never directly behind a jack.**
  The jack stands in the lamp's shadow side.
- The room suite's readability check already samples every standing place. It
  needs **the desk-top standing places added**, and sampling at the cameras
  the vertical camera can hold (two in x, and now two in y).

### 8. The exit as "the soldier's own box, whose lid lifts" looks like the jack. Severity: moderate

- Decision 4 chose a red-and-navy boxed set whose lid lifts when the guards
  are stopped.
- The arena's guards include a **navy box with a brass rim whose lid lifts**:
  the jack (`Jack.palette.box.body` `#172038`).
- At the end of the level, a navy box opening means two opposite things a few
  tiles apart.

**Suggestion:** the soldier's box is **long, flat and cream-and-red**, with
a printed picture of the soldier on the lid. It is a shop box, not a crate.
Its lid **slides off sideways**, not up. Navy, and a lid that rises, belong
only to the jack.

### 9. R1b's "no bare wall" misses the one place players stay longest. Severity: moderate

Measured: I swept the camera across the level 8 px at a time and counted the
share of the screen's width a landmark covers.
- **5% of camera positions show a landmark on less than a tenth of the
  screen.** The longest such stretch puts the screen's centre over **cols
  194-204: the toy box arena.** At the toy-box still, the only landmark is the
  far corner, 46 px of shade.
- **The arena is where a player spends the most time.** Review 2's collapse
  loop sat at cols 185-197, and the guards now see you anywhere in the arena
  (`CHALLENGE-PLAN.md`, finding 2's fix).
- R1b's list (a bin, a plug board, books, a slipper, a pencil pot) places
  nothing there.

**Suggestion:** give the arena its own landmark at the far end, for example
the skirting's corner joint, a heating pipe in the corner, or a fallen book
the bookcase came from. Then re-run the same sweep as R1b's measure for
"no more than one screen of bare wall". It is ten lines in `test-room.js`.

**One for the eye, not a number.** In the stills, **the radiator reads as a
hanging blind.** It comes down from the top of the frame, with fine vertical
slats and no visible top. A radiator says "radiator" through its **side
profile**: round-topped columns, two feet or wall brackets, and a gap of wall
showing above it. At 40 cm you see only its bottom 25 cm, so draw the
brackets and the round column ends.

### 10. R4's foreground meets planted aim, which stops the camera. Severity: moderate

- The rule "never covers the hero… for more than a few frames" assumes the
  camera moves. It does not move whenever the player stands to shoot, which
  stage C made the core of the game.
- Running, a foreground thing at 1.3 crosses the hero's screen position at
  **1.3 × 190 = 247 px/s**. A 30 px chair leg covers him for about
  **12 frames**. A slipper 200 px wide covers him for about **0.9 s**.
  Standing, either covers him **for as long as he stands**.
- "Placed only where the camera cannot hold them over the play" therefore
  means "nowhere": the camera can hold anywhere a player stops.

**Suggestion:** confine the foreground to **bands, not places**:
- above about y 120, for things that hang down from the bed or the desk;
- below the floor line (y 300-360), where nothing plays: a slipper's toe, a
  rug's fringe.

On a phone, the bottom band is already under the pads (canvas y 254-346,
measured).

### 11. R5's ticking clock talks over the gun. Severity: minor

- The spring's rewind is **one click per shot back** (`Sfx.rewind`), and that
  click is information: it says your gun is coming back.
- An alarm clock ticking by the start, and a radiator pipe ticking, are the
  same kind of sound.

**Suggestions:**
- Make the clock **visual only**, with its second hand moving, or give it a
  register far from the ratchet.
- Keep the pipe silent.
- Add one rule for moving details: **nothing in the room moves in a bullet's
  colour or size.** Enemy bullets are 5 × 3 coral crosses (`#ff7a5e`). Dust
  motes are fine; a coral fleck is not.

### 12. Small things, each cheap

- **The grille.** A real floor grille has slats a toy stands on. "A gap is a
  grille" reads only if **the grille is off**: lifted and leaning on the
  skirting beside an open duct. One prop, and the rule makes sense.
- **The lamp.** An articulated desk lamp is Pixar's mascot, close enough to
  the Toy Story line to avoid. Draw a straight stem with a drum shade.
- **What is on the desk.** The plan is right to keep people out, and the
  desk is where they creep in, so list the bans:
  - photo frames, screens and mirrors (they show people);
  - any writing on the exercise books;
  - a calendar or a poster on the wall above.
- **The R1 cost gate is not measured yet.** The R1 write-up itself says "the
  drawing itself happens off the script thread". With R1b's third layer and
  R4, a frame is four full-width blits plus the tiles. Measure it once on a
  real phone in real time before R4.

---

## Decisions 6 to 9: my answers

**6. How climbing is controlled.** **Yes to the plan's scheme, with four
changes:**
1. **Grab on a fresh press of jump** while touching a climbable, not on a
   held jump. Otherwise a held jump over a tack beside a desk leg grabs the
   leg.
2. **No firing while climbing** (finding 4).
3. A **fixed climb speed fast enough that no climb lasts over 2 s.** The
   stair in finding 1 makes that possible.
4. **Add `ArrowDown` and `S` for "slide faster"** on a keyboard. `ArrowUp` and
   `W` already mean jump (`KEYMAP`), so ↑ works for free.

Keep "let go and he slides slowly down": with four buttons it is the only
way down that needs no new button. A side benefit: the existing "HOLD ▲ TO
JUMP" reminder already says the right thing at the foot of a mandatory climb
(finding 6).

**7. What the water does.** **Neither option, as written, because a real
glass cannot be jumped or fallen into** (finding 1). Make it **a spill on the
desk top that behaves exactly like a tack:** 25 wind (`game.js:813`) and the
same throw.
- It is the gentler choice.
- It keeps the curve's idea count at zero, since it is a tack in water's
  clothes.
- It avoids the worst cost of the harsh option: **a collapse sends him back
  to a flag on the floor, to climb the whole desk again.**

Water and clockwork can still not mix in the art: a drip from his key, a
hiss.

**8. Where.** **The desk in level 1 only: yes.** Put it as its own section
after the shelves and before the jack, with nothing hostile on top the first
time (finding 5). Make it the only way through (finding 6). Hold the bed and
the chair until Fahad has played the desk.

**9. What you see up there.** **Yes: "nothing above 40 cm except on the
furniture you climb", with these limits:**
- the wall above the desk is plain paint, the lamp's socket and the lamp's
  light, and nothing else: no window, no picture, no poster, no frame, no
  screen;
- the desk holds only things a child's desk holds that show no person.

That keeps the Toy Story line and the no-people line both safe.

---

## The areas the brief asked about, in brief

- **Climbing in a planted-aim, spring-gun, stagger game.** It fits as the
  breath between fights: no firing on a climb, and no sight onto a climb.
  Otherwise it is a turret or a shooting gallery (finding 4). The spring
  rewinds while he climbs, since fire is up. That is a nice, free reward for
  the quiet beat.
- **Toys, auto-aim, sight and sleeping with a vertical camera.** All four
  are horizontal today (finding 3). They need to become two-dimensional
  before any toy goes on the desk.
- **Touch with four buttons.** It works if climbing is "jump while touching".
  The pads cover canvas y 254-346 on a 740 × 360 phone (measured). So the
  vertical camera should **hold whatever surface he stands on at today's
  screen line (y 300)**, and move only while he climbs or falls. Then every
  phone measurement from review 2 still holds up on the desk.
- **The builder.** It needs:
  - height-aware flags;
  - climbables in the flood fill;
  - the sight-onto-climb rule;
  - a flag limit and spacing that allow for the longer level;
  - the curve's order with climbing in it (finding 5).
- **Readability.** The desk's colour and the lamp behind the jack (finding
  7); the exit against the jack (finding 8).
- **Scale.** Consistent at 1.0, inconsistent on the parallax layers, and the
  source of R3's two biggest surprises (findings 1 and 2).
- **The desk top could hold:**
  - an eraser block (a step);
  - a pencil pot on its side (a tunnel to walk through, 74 px across);
  - a stack of exercise books (steps of one tile);
  - a roll of tape (scenery);
  - the lamp's base (a step, 2-3 cm);
  - spare wind keys as coins left on the desk;
  - the spill;
  - the upright glass, as a wall to go round.

  Paper clips and drawing pins are tacks in disguise again.
- **Order of the stages.** See below.

---

## What I would change in the plan

1. **Move R3's layout decision ahead of R1b and R2 in cols 100-135.** Draw
   R3 as a greybox, using the existing tiles and a plain climbable tile, right
   after R1b's work outside that stretch. Fahad plays the greybox, and only
   then does art go into the desk section. Otherwise R1b's bigger furniture
   there, and R2's pencils on that section's shelves, are drawn twice.
2. **Rewrite R3 item 3 from the scale:** the desk top at 556 px, reached by a
   stair (books, rung, seat) and one short cable climb; a spill to jump; the
   glass as a wall; a level ruler.
3. **Add an "engine first" step to R3**, before any art, each item with a
   check:
   - the world grows upward without moving `GROUND_ROW`;
   - two-axis wake and sleep;
   - on-screen aim and on-screen fire in y;
   - flags with their own row;
   - no firing on a climb;
   - the camera holds the floor line and leads falls downward.
4. **Add to §3's rules:**
   - one depth per object;
   - draw at *f* × true size on a layer of factor *f*;
   - anything that looks climbable in the play band is climbable;
   - nothing moves in a bullet's colour.
5. **Change three decisions already taken, lightly:** the exit is a flat
   cream-and-red box whose lid slides; the grille is shown lifted; the lamp
   has a straight stem.
6. **Give R1b a landmark in the arena**, and turn "one screen of bare wall"
   into the coverage sweep used here.
7. **Re-word R4** to foreground bands, not places, because planted aim parks
   the camera.
8. **Add the desk's colour to the readability gate**, sampled on the desk top
   as well as the floor.

**Verdict.** *Right direction; R3 needs its numbers before its art.* R1 made
the room a place. R3 can make it a place you go *up* into, which is the
thing Fahad asked for. But a 54 mm soldier, a 75 cm desk and a 62 px jump
mean the desk is a staircase and a short climb, not a pole and a glass.
Settle that shape in a greybox first, with the engine's one-floor
assumptions removed, and the art that follows will only need to be drawn
once.
