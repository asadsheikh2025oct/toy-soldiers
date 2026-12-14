# Toy Soldiers: desk and chair review 3

*An independent game-design review of the uncommitted fixes for REVIEW-DESK-1
findings 5-8 and REVIEW-DESK-2 findings 1, 3, 4, 6 and 7. It covers the
working tree on top of `dd71f89`: build-level.js, game.js, test-desk.js,
test-challenge.js and test-game.js. I did not read the implementer's write-ups
(the two blocks at the end of R3a in ROOM-PLAN.md, or NEXT-SESSION-PROMPT.md).
No project file was changed except this one.*

## How this was checked

- **Game:** the dev server on http://localhost:8082. I stepped frames from
  script with `update(1/60)`, set `keys` from script, and read `hint`,
  `sink`, `cushionLift()` and canvas pixels. For stills I copied crops of the
  game canvas at 3-5x with no smoothing. **I did not play in real time or on
  a phone.**
- **Suites, run in the page:** desk 22/22, challenge 27/27, game 74/74.
- **Builder:** `node build-level.js --check` says the map matches and the
  build is ok (jump 62 px, 2 tiles up).
- **Measured jump heights** (jump held for N frames, then let go): 2 frames
  19 px, 3 frames 24 px, 5 frames 35, 7 frames 44, 9 frames 51, 13 or more
  58 px. The game's figure of 62 px is the continuous formula. The real
  stepped peak is 58 px.
- **The pile as it now stands** (map, rows above the desk top at row -13):

  ```
  col   148  152  156  160
  -18   .........k......      key at col 157
  -17   ......KKKK..gg..      top book 154-157
  -16   .......KKKK.gg..      155-158
  -15   ....KKKKKKKKgg..      big book 152-159
  -14   ^....KKKKKK.gg..      153-158; glass 160-161
  ```

---

## Findings

### 1. The cushion's front edge, in front of his boots, still snaps, and squares off the cushion's rounded ends (should-fix)

**What I saw:**
- **The profile behind him now moves.** Landing, `sink.k` goes 0, 0.32,
  0.64, 0.96, 1.29, 1.19, 1.00 over six frames. While he wades there is no
  flicker: `sink.on` stays true for every frame of a 1-second wade. On
  leaving, it eases back over 9 frames.
- **The strip in front of his boots does not move.** It is drawn in full on
  the first frame `onCushion` is true and gone on the first frame it is
  false (game.js:1827-1831, not touched by this diff). It is 24 px wide and
  6 px tall, with a flat top.
  - **Landing:** the boots vanish in one frame, while the cushion behind
    them is still 1 px into its sink.
  - **Jumping out:** the boots pop out in one frame, while the dent springs
    back for 0.15 s.
  - The boots are what the eye watches, so REVIEW-DESK-2's "no motion"
    complaint is only half answered.
- **At either end it breaks the new rounded end.** The strip spans
  `player.x - 3` to `player.x + w + 3` whatever is under it.
  - **Measured:** standing with his centre in col 127 (x = 2534), the strip
    runs from 2531 to 2555. The cushion starts at 2543.
  - So **12 px of cushion-coloured block sits on the bare beech seat**, with
    a square corner. It can be up to 15 px.
  - In a 4x still, the cushion appears to start square at his heel. The
    rounded end (5, 7, 8, 9 px) is hidden behind the strip.

**Where:** game.js:1827-1831 (the strip); game.js:216 (`updateSink`).

**Fix (drawing only):**
- Clip the strip to the cushion run (`run.ax` to `run.bx`).
- Give its top the same rounded-end heights as `cushionLift`.
- Scale its height by `sink.k`, so it rises 0 to 6 px with the dent and
  falls back with it.
- Draw it while `sink.k > 0`, not only while `onCushion`.
- Let the test in finding 6 read a column inside the strip.

### 2. The far side of the pile is now a pothole on the only way on (nit, borderline should-fix)

**What I saw:**
- The pile and the glass fill the desk from row -14 to row -17, so the way
  on crosses both.
- After the key, walking right: col 158 is **20 px down**, col 159 another
  **20 px down**, then the glass is **40 px up** (cols 160-161, its top level
  with the top book).
- Before this diff, the top book ran to col 159, flush with the glass, and
  you walked across.
- So the fix added a two-step dip and a third held jump on the main route,
  and it serves no purpose. In the 4x still the far side reads as stairs
  going down, the same shape the fix removed from the near side.
- **It is not a trap.** Each face is at most 40 px. A jump held 6 frames or
  more clears it. A held jump with ▶ crosses it without stopping (measured:
  top at 0.9 s, desk's end at 2.2 s). The 10 s hint in the pocket ("HOLD ▲
  TO JUMP") is correct.
- **The build-level.js comment says "col 158, is a lower ledge going
  down".** It does not go down: it goes down 40 px and back up 40 px.

**Where:** build-level.js:151, map cols 158-159, rows -15 and -16.

**Fix:** either one of these, then `--check` and the bots:
- extend row -16 to col 159 (`[-16, 155, 159]`): one 20 px step down, then
  20 px up to the glass;
- or extend the top book to col 159 (`[-17, 154, 159]`), so the top is flush
  with the glass as before. Its right end then overhangs a 20 px slot at
  col 159 row -16, which he cannot enter.

### 3. The bulge beside him is a little peak, and vanishes over a button (nit)

**What I saw:**
- **Profile with him in it** (x = 2585, cushionLift by pixel): 7, 7, 7, 8,
  9, 9, 10, 11, 11, 10, 9, 8, 7, 6, 5 ... 5.
  - On his left it climbs 6 px in 6 px out of the dent, to a 2 px cap, next
    to a button's dip.
  - In a 5x still that reads as a small tent peak, not a rolled-up fold.
    At 1x it is a 2 px nub, which is acceptable.
- **On his right at that spot,** the button at col 130 (x 2668-2672) takes
  2 px off just where the bulge adds 2. The top stays flat at 9: 5, 6, 7, 8,
  8, 8, 9, 9, 9.
  - So the filling is pushed up on one side and not the other, depending on
    where he stands.
  - While he wades at 150 px/s, the bulge flattens for a frame or two each
    time it passes a button.
  - The test does not see this. Its single position (col 130) is one where
    both sides happen to clear a button.

**Where:** game.js:178-201 (`cushionLift`) and game.js:211 (`SINK`).

**Fix:**
- Inside the bulge's reach, skip the button dip: `h = max(h, 9 + bulge)`.
- Widen the cap, for example SINK `[-4, -3, -2, -1, 0, 1, 1, 2, 2, 1, 1]`,
  so it rolls rather than peaks.
- Have the test check both sides at three positions, one of them with a
  button inside the bulge.

### 4. On the seat short of the cushion the hint now says "HOLD ▲ TO JUMP", which is not the next step either (nit)

**What I saw:**
- REVIEW-DESK-2 finding 7 is fixed as asked: `climbAlong` stops at a cushion
  tile (game.js:148). Idle at col 125 with `bestX` past the rung's end, the
  10 s hint is no longer about the cable.
- **But it falls back to "HOLD ▲ TO JUMP".** The next step is to walk onto
  the cushion. A held jump plus ▶ drops him into it, where holding does
  nothing.
- **The root cause from REVIEW-DESK-2 is untouched:** `bestX` only counts x.
  That does no harm in the wade itself, which I measured at 1.35 s from
  col 126 to col 134 with correct taps. So it affects only this idle case.

**Where:** game.js:1100-1102.

**Fix:** when `climbAlong` stops because the next tile is the cushion, say
"▶ ONTO THE CUSHION" (or show the cushion's own "TAP ▶ ▶"). The test at
test-desk.js:382 should then assert that text, not just "not CABLE".

### 5. "◀ PRESS ▲ ON THE LEG", said against the front leg, still needs Fahad's call (carried over, not a failure of these changes)

The hint is now right every time; see finding 7. That makes REVIEW-DESK-2
finding 2 louder, not quieter:
- the player hears "the leg" while pressed against a leg that is drawn the
  same as the climbable one and cannot be climbed;
- only the arrow says which leg is meant.

It still matters. REVIEW-DESK-2's option (a), pedestal panel at col 136
rows -1 to 4, removes the question and the wording problem at once. If
Fahad keeps the leg, change the wording to "◀ BACK TO THE FIRST LEG".

### 6. The tests: mostly sound, with three ways a problem could return unseen (should-fix for the cushion test, nits for the rest)

- **Hint test (test-desk.js:338).** Strong:
  - it finds the dead ends from the map;
  - it runs eight input styles per end;
  - it requires the exact text and that he last stood on the dead-end row;
  - 14 of its 16 hints were given in the air.
  - Reverting `climbAlong(stood)` to `climbAlong(player)` would fail it.
  - I ran 31 more rhythms at the rung (taps of 20-90 frames at three
    offsets, mashing, long holds, six random) and 10 at the seat past the
    cable. All gave the right text.
  - **Gap:** the taps are all 3-frame taps (24 px hops). Long presses are
    only covered by "held". Acceptable.
- **Seat test (test-desk.js:382).** It catches the cable text coming back,
  but passes with any other wrong advice (today "HOLD ▲ TO JUMP"; see
  finding 4). It tests one tile.
- **Pile test (test-desk.js:447).** It catches exactly the regression
  REVIEW-DESK-2 named. I replayed its logic on altered piles:
  - risers 40, 20, 20, 20: **fails** (good);
  - the top book's lip removed (`[-17, 155, 158]`): **passes**;
  - a staircase of 40 px steps, every book further right (risers 40, 40,
    40): **passes**.

  So "not a staircase" is only guarded against one-tile stairs. It also:
  - never looks at the far side (finding 2);
  - never checks that the key sits over the top book;
  - compares risers with the formula's 61.6 px, while the measured peak is
    58 px, so a 60 px riser would pass and could not be climbed. The
    builder's two-tile rule covers this today.

  **Fix:**
  - require a lip at every riser over one row;
  - require the key over the highest book;
  - take the jump height from a simulated jump, not the formula.
- **Cushion shape test (test-desk.js:473).**
  - The horn check would catch buttons back on the end tiles (I worked it
    through: the full height holds 2 px, not 8).
  - The pushed-up check reads one position only; see finding 3.
  - **Neither looks at the ends with him standing there**, where finding 1's
    square corner appears.
- **Cushion motion test (test-desk.js:529).** It reads a column 4 px outside
  his trailing side. That is just outside the boots' strip (3 px). So it
  proves the dent behind him eases, and **passes while the strip in front of
  his boots snaps in one frame** (finding 1).
  - **Fix:** also read a column inside the strip, and add a still with his
    centre on an end tile that asserts no cushion pixels outside the run.
- **Pencil test, and the bot probes in test-challenge.js / test-game.js.**
  Unchanged in substance since REVIEW-DESK-2, and sound.

### 7. What now works, measured (no action)

- **The hint at the rung's far end (REVIEW-DESK-2 finding 1).**
  "◀ PRESS ▲ ON THE LEG" in all 31 rhythms at col 135 row 5. At the seat
  past the cable (col 136 row -2), "◀ PRESS ▲ ON THE CABLE" in all 10, with
  ▶ held throughout.
- **A full-map scan of where `climbAlong` fires:**
  - rung cols 125-135 (◀ leg);
  - floor books col 123 (▶ leg);
  - seat col 136 (◀ cable);
  - seat cols 133-134 (▶ cable). There the cushion's or the climb's own
    hint wins, or the cable is the next tile.

  It no longer fires at seat cols 125-126.
- **Stale `lastGround`.** The only stale case I found: the hint is due while
  he is falling off the rung's or the seat's left end. There `climbAlong`
  returns null and the old text shows. Harmless.
- **The book pile's near side.**
  - At 4x it is a pile: a big red book jutting over a slot, then a short top
    book jutting over its own slot. Wall shows through both slots.
  - Each riser is 40 px with a lip. A jump held 6 frames (0.1 s) or more
    clears either from flush; 5 frames does not.
  - His head can never reach under either lip, because each slot is 20 px
    against his 40 px. Nothing catches or traps him.
  - Held jump with ▶ climbs both in 0.9 s.
  - The key sits over the top book's right end (col 157) and is clearly
    visible and reachable.
  - **One trade-off to know:** a 3-frame tap now lifts him 24 px and will
    not climb this pile, where the old 20 px steps could be tapped.
    "HOLD ▲ TO JUMP" covers it, and 40 px steps exist elsewhere. I think the
    trade is right.
- **The cushion at rest.**
  - The horns are gone: from each end the profile goes 5, 7, 8, 9 and holds
    9 for at least 8 px.
  - The buttons are on cols 128, 130 and 132 only.
  - Every step under his boots is 1 px.
  - Rule 8 still holds: the colours are unchanged, and the moving parts are
    joined to the cushion and 2 px tall.
- **The rifle with the cushion.** Facing into the cushion, the butt plants
  in its top. It reads as resting the rifle, and nothing clashes.
- **Frame cost.** `draw()` with the cushion on screen takes 0.42 ms, against
  0.49-0.60 ms elsewhere (200-frame means). `cushionRuns` is built once.
  There is no cost to worry about.

---

## Verdict on the earlier findings

| finding | closed? |
|---|---|
| REVIEW-DESK-1 #5, the pile is a staircase | **Closed** on the side you climb. Finding 2 here is a small new wrinkle on the far side. |
| REVIEW-DESK-1 #6, the chair leg | **Closed** (by R3b). Its successor, REVIEW-DESK-2 #2, is open and Fahad's call. |
| REVIEW-DESK-1 #7, far-end advice | **Closed.** |
| REVIEW-DESK-1 #8, cushion, pencils, glass | **Pencils and glass closed.** The cushion is closed for the stills, and only half for motion (finding 1). |
| REVIEW-DESK-2 #1, the hint in the air | **Closed.** |
| REVIEW-DESK-2 #3, the top of the pile is stairs | **Closed.** |
| REVIEW-DESK-2 #4, cushion horns, tabs and snap | **Horns and tabs closed. The snap is not**: the boots' front edge still pops in one frame and squares the ends (finding 1). |
| REVIEW-DESK-2 #6, lenient tests | **Mostly closed.** The hint and horn checks now bite. The motion test steps around the strip, and the pile test only forbids one-tile stairs (finding 6). |
| REVIEW-DESK-2 #7, the cable hint across the cushion | **Closed as asked.** The fallback text is still not the next step (finding 4). |

**Overall:**
- This round is solid. The hint work in particular is right for every way of
  being stuck I could think of, and it is tested properly.
- Fix finding 1 before calling the cushion done. It is a short drawing
  change.
- Finding 2 is a one-number change in build-level.js, and I would take it.
- Findings 3, 4 and 6 can ride along.
