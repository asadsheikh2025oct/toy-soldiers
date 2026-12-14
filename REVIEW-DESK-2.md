# Toy Soldiers: desk and chair review 2

*An independent game-design review of the uncommitted fixes for REVIEW-DESK-1
findings 5-8. It covers the working tree on top of `dd71f89`, specifically
build-level.js, game.js, test-desk.js, test-challenge.js and test-game.js. I
did not read the implementer's own notes (the findings 5-8 block in
ROOM-PLAN.md, or NEXT-SESSION-PROMPT.md). No project file was changed except
this one.*

## How this was checked

- **The dev server was on http://localhost:8082.** I drove frames from script
  with `update(1/60)` and set the keys from script. Stills come from the
  game's own canvas, scaled 1-4x with no smoothing. **I did not play in real
  time or on a phone.**
- **Suites run in the page:**
  - desk: 20/20 pass;
  - challenge: 27/27 pass.
- **Builder:** `node build-level.js --check` says game.js matches, and the
  build is ok (jump 62 px, 2 tiles up).
- **Two scans over the whole map:**
  - every standable cell where the new hint code (`climbAlong`) would fire;
  - every cell where the new bot probe at chest height differs from the old
    probe at shin height.
- **"Measured"** means I measured it in the page.

---

## Findings

### 1. The rung's far end still says "HOLD ▲ TO JUMP" to the player most likely to see it (should-fix)

**What I saw (measured):** I put him on the rung's far end (col 135, row 5),
held ▶ and pressed jump the way a player trying to reach the seat would:
- **Jump held down** (he hops on the spot): after 10 s the hint was
  "HOLD ▲ TO JUMP".
- **Jump tapped every 30, 45 or 60 frames, at 4 offsets each:** 8 of the 12
  runs got "HOLD ▲ TO JUMP". Only 4 got "◀ PRESS ▲ ON THE LEG".

**Why:** `climbAlong` (game.js:139) takes the floor row from his feet at the
frame the hint fires. If he is in the air at that frame, there is no floor
under him, the search finds nothing, and the old advice comes back. The
player who keeps jumping at a seat 140 px up is exactly who finding 7 was
about. He is airborne about 80% of the time.

**Where:** game.js:139-153 and game.js:1068.

**Fix:** search from where he last stood, not from where he is now. Options:
- keep `lastGroundRow` and `lastGroundX` when he lands, and pass those to
  `climbAlong`;
- or, if the hint is due while he is airborne, hold it until he lands, then
  decide.

Add the held-jump case and the tapped-jump case to the test (see finding 6).

### 2. The chair's front leg is a wooden leg in the play band that cannot be climbed, so rule 7 is broken (should-fix, from R3b)

**Finding 6 is resolved for the leg he climbs.** Since R3b (`dd71f89`, not
this diff) the back leg at col 124 is a 14 px beech post, the same wood and
width as the front leg. The pale pole is gone, and the col 125 post is now
drawn as shadow under the chair. In a 1x still at the rung's end it reads as
a chair.

**But the fix moved the problem rather than removing it.** The front leg
between rung and seat (col 136, rows -1 to 4) is now drawn exactly like the
leg he just climbed. It is also exactly what he is pressed against when he
gets stuck. ROOM-PLAN rule 7 says "a wooden leg ... in the band where the
soldier moves is climbable", and this one is not. That is why he tries to
jump or climb here, and why finding 7's hint is needed at all.

The new wording makes this worse: "◀ PRESS ▲ ON **THE** LEG", said while he is
touching a leg. The arrow is the only thing that says which leg is meant.

**Why not just make it climbable:** that would bring him onto the seat at col
136, next to the cable, and skip the cushion.

**Fix, in order of preference:**
- **(a) Change what he walks into.** Make the rung end against the desk
  pedestal's side: col 136, rows -1 to 4, becomes desk (`D`), because the
  chair is pushed in under the desk. The front leg stays visible below the
  rung (rows 6-14), where none of its faces can be reached. The dead end is
  then a flat green panel, which does not invite a climb. Run the builder's
  flood fill and climb checks afterwards.
- **(b) If the geometry must stay,** draw the upper front leg set back:
  - narrower, and darker and bluer like the far-side chair parts;
  - with the rung's end cap drawn in front of it.
  Then change the hint to "◀ BACK TO THE FIRST LEG", or "◀ CLIMB THE OTHER
  LEG", so "the leg" cannot mean the one he is touching.

### 3. The book pile: the bottom is fixed, the top is still two stairs (should-fix)

**What works:**
- At 1x and 3x the big red book clearly sticks out over the narrower books
  under it. The 20 px slot shows the wall through it, and he obviously cannot
  get into it.
- From the desk, the first rise is now 40 px.
- The overhang never catches him:
  - the slot cannot be entered;
  - his head is never under the underside;
  - the ruler sets him down at col 150.0, a tile short of the face at col 152
    (measured);
  - a flush jump has about 0.34 s above the 40 px lip to move right
    (GRAV 1500, JUMP 430).

**What does not:** the rest of the pile is the same staircase. Row -16
starts at col 155 and row -17 at col 156: two one-tile risers on one-tile
treads, each book one tile further right than the one under it. The
silhouette in the 1x still is a big shelf, then two even steps up to the key.
The player still hops 20, then 20, as on stairs.

So finding 5 is half solved. The test passes because it only asks that "the
risers differ" (see finding 6).

**Where:** build-level.js:147.

**Fix:** break the top too. For example, make row -17 run from col 154 to
157, so it overhangs left over a 20 px slot above the tread:
- The pile then climbs 40, then 40. Both are under the 62 px jump, and both
  have a slot under the lip.
- Col 158 is left as a lower shelf on the far side.
- Keep the key over the top book.
- Re-run `--check` and the bots.

Any layout that is not "every book one tile further right" will do.

### 4. The cushion is softer in a still, but has ears and snaps (should-fix for the snap, nit for the shapes)

**What works:**
- At 2x and 4x the top is no longer one flat bar.
- He stands 4 px lower in it.
- The cushion colours stay well away from the bullet's: ΔE76 against
  `#ff7a5e` is 33.5 to 50.5 (measured), and the bulge is joined to the
  cushion. Rule 8 holds.

**Three problems:**
- **Horns at the ends.** The buttons are on odd columns, and the end tiles
  (127 and 133) are odd. Each end therefore has a button dip about 7 px in,
  right after the rounded end (game.js:191). The profile goes 5, 7, 8, 9,
  then down to 7, then back to 9, so each end reads as a small raised horn,
  not a rounded end.
- **Hard-edged bulge.** The bulge beside him is a 4 px wide block, 2 px high,
  with vertical sides. Next to it the dent drops 4 px in one pixel: 11, then
  7, then 5 (game.js:193-198). At 4x it reads as two tabs and a notch. At 1x
  it is a 2 px flicker beside his feet.
- **No motion.** The dent appears in full on the frame he lands and is gone
  on the frame he leaves. Softness is mostly read from motion, and there is
  none. Nothing says "soft" before he is already in it.

**Also seen:** the rifle butt hangs down into the cushion on the side he
faces. The new test reads each side with him facing away from it, to avoid
this. It does no visual harm, but it shows the test was built around the
overlap rather than checking it.

**Fix:**
- put the buttons on the inner tiles only (cols 128, 130, 132);
- taper the bulge to +1, +2, +2, +1, and step the dent 9, 8, 7, 6, 5;
- ease the dent in over about 0.1 s on landing, with 1 px of overshoot, and
  let it spring back over about 0.15 s when he leaves. This is drawing only;
  the collision does not change.

### 5. The pencils no longer read as ramps, but now read as stubs (nit)

**What I saw:** at 3x the body goes back 6 px at 45 degrees, in shadow. That
matches the books' depth and angle, so finding 8's ramp reading is gone, and
the new silhouette sits with the rest of the room.

The price: what says "pencil" now rests on the hexagon and the wood ring with
the lead dot. At 1x they read as hex stubs or crayon ends.

**Fix:** none needed for play. If wanted, add a thin pale ring of bare wood
at the far end, where the sharpening starts. It could show for a pixel
beyond the 6 px body, without going any deeper.

### 6. The new tests measure the drawing, not the player's problem (should-fix)

- **The hint test (test-desk.js:338)** only places him standing still and
  holding a direction at the two dead ends. It cannot see finding 1 (airborne
  when the hint is due). It also does not check that the hint stays out of
  places where it is not the next step: see finding 7.
  - **Fix:** add held-jump and tapped-jump runs, and assert the text.
- **The pile test (test-desk.js:420)** passes on any one riser that differs
  in height, plus one near-side overhang. Risers of 40, 20, 20, 20, 20 would
  pass, staircase and all.
  - **Fix:** also assert that no two risers in a row are one tile each, with
    the book starting one tile further right on a one-tile tread.
- **The cushion test (test-desk.js:442)** reads its pixels well: it checks
  that more than two heights exist and that the bulge is at least 2 px. It
  cannot judge the shapes in finding 4, or the snap. That is acceptable for a
  regression check, but it is not evidence that the cushion "looks soft".
- **The pencil test (test-desk.js:484)** draws a pencil alone and measures
  5 px right and 5 px up. That is sound for what it claims.
- **The bot probe (test-challenge.js:47, test-game.js:909)** now also checks
  chest height. Did it hide a real problem? **No.**
  - My scan shows the chest probe changes the bots' behaviour at exactly one
    standable cell: col 151, row -13, in front of the new overhang. (The
    other hit, col 135 row 6, cannot be reached.)
  - The old bots would have walked into a book at chest height that they
    could not see. A person sees it and jumps, and the 10 s hint there
    ("HOLD ▲ TO JUMP") is correct.
  - So the change fixes the bots' eyesight. It does not mask a trap.

### 7. The new hint fires where it is not the next step (nit)

**What the scan found:** `climbAlong` fires at three groups of cells:
- the rung, cols 125-135: "◀ ... LEG", correct;
- the top of the floor books, col 123: "▶ ... LEG", correct and better than
  before;
- the seat, cols 125-134: "▶ PRESS ▲ ON THE CABLE".

The seat case comes up in normal play. "Stuck" means no new rightward
progress past `bestX`. A player who has already walked to the rung's far end
(bestX is about 2702) climbs back to the seat, pauses at the cushion's near
edge, and 10 s later is told about a cable 10 tiles away across the cushion
(measured: idle at col 125, the hint came at 10.0 s). The cushion's own
lesson ("TAP ▶ ▶") only starts once he is on it.

**Where:** game.js:139 (it searches 16 tiles and crosses cushion tiles).

**Fix:** stop the walk in `climbAlong` at a cushion tile, so the old advice
stands there. Or, on the seat before the cushion, say "▶ ONTO THE CUSHION".

The root cause is older: the stuck timer counts only progress in x, and level
1 makes him go back left. Consider resetting `bestX` when he reaches a new
ledge height.

---

## Answers to the brief

1. **Does each fix solve the player's problem?**
   - Finding 5: half (the bottom of the pile, not the top).
   - Finding 6: solved for the climbed leg, by R3b, not by this diff.
   - Finding 7: solved for a player standing still; still wrong most of the
     time for a player jumping.
   - Finding 8 cushion: better in a still, but not yet "soft".
   - Finding 8 pencils: solved.
2. **New problems?**
   - The front-leg rule-7 clash is now spoken aloud by the hint.
   - The airborne hint gap.
   - The premature cable hint on the seat.
   - Horns and tabs on the cushion.
   - There are no new traps, and the overhang catches nothing.
3. **Do the tests measure what they claim?** The pencil test and the bot
   probe do. The hint and pile tests are too lenient to catch what is left of
   findings 5 and 7.
4. **Is finding 6 resolved?** For the leg he climbs, yes. In its place there
   is an identical leg he cannot climb.
5. See findings 2 and 7.

## Verdict

Careful, honest work. Nothing here makes the desk worse, and the pencils are
done. But two of the four findings are only half closed:
- the pile is still stairs at the top;
- the far-end hint fails for a player who is jumping.

The chair now has a rule-7 problem the hint draws attention to. Fix findings
1-3 before calling findings 5-8 closed. Findings 4-7 can ride along or wait.
