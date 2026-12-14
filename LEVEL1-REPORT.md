# Level 1: the rounds report

*The running log of `LEVEL1-ROUNDS-PLAN.md`. One section per round, and one
scorecard row per round, measured the same way each time. Started
2026-12-14.*

## The bots' bands (set at round 0)

Six seeds each (1–6). A play round may move these on purpose, with the reason
logged; an art round must leave every bot's result unchanged to the frame.

| Bot | Band |
|---|---|
| Walker (never fires) | clears **0 of 6** |
| Sprayer (holds fire, runs) | collapses on **at least 4 of 6** seeds |
| Careful (shoots on the instant) | clears **6 of 6**; median within 10% of 42.8 s unless a play change explains it |
| Person (0.2–0.4 s reactions) — the fair bar | clears **6 of 6** |

## Scorecard

How each column is measured:
- **Bots:** `run()` from `test-challenge.js` itself, with a per-frame hook
  spliced in, so the bots can't drift from the suite's. 24 runs.
- **Teaching:** the person bot's first shot (`stats.shots` above 0), first
  climb (`player.climb`), first rewind (the spring gaining a shot).
- **Cost:** `draw()` timed 120 times at each of the contact sheet's eight
  spots, after 10 warm-up frames, in the browser pane on this laptop. The 4×
  CPU throttle the plan asks for is **not available** in the pane (it needs
  DevTools), so only the normal figure is recorded.
- **Memory:** every canvas the page creates from its first script, width ×
  height × 4 bytes.
- **Page weight:** `index.html`, `style.css` and the ten scripts, in bytes.
- **Sound:** peak per voice from `test-audio.js`, full band until round 4.
  From round 5, through a 300 Hz high-pass, as a phone speaker plays it,
  with the music's peak and RMS.
- **Stills:** `scorecard/l1-r<n>-contact.png`, the same eight spots each time
  (cols 8, 45, 80, 110, 128 on the chair, 150 on the desk, 185, 290).

| Round | Checks | Walker | Sprayer | Careful | Person | Person collapses (cols) | Teaching: shot / climb / rewind (person) | Lowest readability | draw() median / p95 | Memory | Page | Findings | Overrides | Fahad's queue |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 319 / 319 | 0/6 clear | 6/6 clear, 51.1 s med, collapses 1 1 1 1 2 1 | 6/6, 42.8 s med (42.7–44.6), collapses 0 0 0 0 0 1 | 6/6, 58.8 s med (53.8–69.2), collapses 3 4 3 3 4 4 | 267 ×7, 285 ×4, 277 ×2, 268, 278, 281, 283, 284, 302 ×2 | 6.8 s / 13.7 s / 7.6 s | jack: 19 lid px at 3 : 1 (bar 12) | 0.30 / 0.90 ms | 22.6 MB in 13 canvases | 441 KB | — | 0 of 2 | 0 |
| 10 | 357 / 357, twice in one page | 0/6 clear | collapses on 6/6 | 6/6 | 6/6, median rank C (45.8) | as round 9 | 7.0–26.8 s / 13.7 s / 7.7–27.3 s | mouse at col 94: 78% (bar 70%) | 0.30 / 0.70 ms | 24.0 MB in 14 canvases | 497 KB | verified: 0 blockers, 0 should-fix, 7 nits, all to the record | 0 of 2 | 12 taste calls, 1 session |
| 9 | 354 / 354 twice in one page, then 357 / 357 | 0/6 clear, collapses 8 9 9 9 9 9 | 6/6, collapses 1 1 1 1 2 1 | unchanged, 6/6 | 6/6, 53.5–69.2 s, ranks D C C C D C | 267 ×6, 285 ×3, 277 ×3, … | 7.0–26.8 s / 13.7 s / – | mouse at col 94: 78% (bar 70%) | 0.20 / 0.70 ms | 24.0 MB in 14 canvases | 497 KB | 0 blockers, 0 should-fix, 6 nits: to the parking lot and Fahad | 0 of 2 | 20 |
| 8 | 354 / 354 | unchanged from round 7 | unchanged | unchanged | unchanged from round 7 | unchanged | unchanged | mouse at col 94: 78% (bar 70%) | 0.30 / 0.70 ms | 24.0 MB in 14 canvases | 496 KB | 4 should-fix, 3 nits: all fixed | 0 of 2 | 19 |
| 7 | 354 / 354 | 0/6 clear, unchanged | unchanged | unchanged | 6/6, 58.6 s med (53.5–69.2), collapses 4 2 3 3 4 4; ranks D C C C D C (median 45.8) | 267 ×6, 285 ×3, 277 ×3, 268, 281, 283, 301, 302 | 7.0–26.8 s / 13.7 s / – | mouse at col 94: 78% (bar 70%) | 0.20 / 0.70 ms | 24.0 MB in 14 canvases | 496 KB | 1 should-fix, 6 nits: 1 + 5 fixed, 1 no action | 0 of 2 | 19 |
| 6 | 350 / 350 | — (a review round; nothing built) | | | | | | | | | | 0 blockers, 4 should-fix, 10 nits | 0 of 2 | 16 |
| 5 | 350 / 350 (after its review's fixes) | unchanged to the hundredth | unchanged | unchanged | unchanged | unchanged | unchanged | mouse at col 94: 78% (bar 70%) | 0.20 / 0.70 ms | 24.0 MB in 14 canvases | 491 KB | 3 should-fix, 12 nits: 3 + 7 fixed, 2 to the parking lot, 3 to Fahad; the melody rewritten | 0 of 2 | 16 |
| 4 | 342 / 342 (after its review's fixes) | unchanged to the hundredth | unchanged | unchanged | unchanged | unchanged | unchanged | mouse at col 94: 78% (bar 70%) | 0.20 / 0.70 ms | 24.0 MB in 14 canvases | 481 KB | 2 should-fix, 7 nits: 2 + 5 fixed, 2 to Fahad or the parking lot | 0 of 2 | 12 |
| 3 | 337 / 337 (after its review's fixes) | unchanged to the hundredth | unchanged | unchanged | unchanged | unchanged | unchanged | mouse at col 94: 78% (bar 70%) | 0.20 / 0.60 ms | 24.0 MB in 14 canvases | 470 KB | 3 should-fix, 9 nits, 1 blocker from before: 3 + 4 fixed, 1 to round 4, 1 to the parking lot, 4 no action | 0 of 2 | 10 |
| 2 | 333 / 333 (after its review's fixes) | unchanged | unchanged; ranks C ×6 | unchanged; ranks A ×6 | unchanged; ranks C C C C D C (median 45.2) | unchanged | unchanged | unchanged | 0.30 / 0.70 ms | 22.6 MB in 13 canvases | 459 KB | 6 should-fix, 6 nits: 5 + 5 fixed, 1 partly true (disputed in part), 1 to Fahad | 0 of 2 | 9 |
| 1 | 326 / 326 (after its review's fixes) | unchanged to the hundredth | unchanged | unchanged | unchanged | unchanged | unchanged | unchanged | 0.40 / 1.20 ms | 22.6 MB in 13 canvases | 449 KB | 2 should-fix, 5 nits: 2 + 4 fixed, 1 deferred to Fahad | 0 of 2 | 4 |

**Round 0 notes.**
- The person bot's collapses cluster at **col 267** (seven, two on each of
  three seeds) and **col 285** (four): the arena before the toy box.
- Its first jump and first climb are tied to the map, not to teaching: the
  first climb is the chair at 13.7 s on every run.
- Hints per run: the walker and sprayer get two ("SOFT! TAP ▶ ▶ QUICKLY",
  "THE TOY BOX IS GUARDED"), the careful bot one.
- Sound, full band: `step` peaks at −38.7 dBFS and `rewind` at −38.1, the two
  quietest by about 9 dB; the worst one-frame pile-up peaks at −11.3 dBFS.

## Rounds

### Round 0: baseline (2026-12-14)

The desk fixes from three reviews, this plan, and the plan review were
committed as `bf11f57`, tagged `l1-r0`. `FAHAD-NOTES.md` and `FOR-FAHAD.md`
were created. No review: there is no new work to review.

### Round 1: the desk and the teaching (2026-12-14)

**Built:**
- **The chair's front leg**, rung to seat, is now the desk pedestal's side
  (col 136, rows -1 to 4, `DESK` in `build-level.js`), as Fahad chose.
- **Hints in the device's words.** Every control hint names its button as
  the device has it: SPACE, J, ← and → on a keyboard; ▲, ●, ◀ and ▶ on touch.
  The words follow the last thing pressed. The hint box is sized to its text.
- **The splash** lists the three controls in the same words, and says how to
  start.
- **The first shot is asked for:** a toy in range for 1.5 s and nothing fired
  yet, and the game says which button fires.
- **The touch pads** have their faces below the floor line, inside tall
  invisible hit areas.
- **Pause:** on leaving the window or tab, with every button let go.
  Coming back doesn't start it; a key or a tap does. P, Esc or a button
  beside the sound pause it by hand.

**Proved:**
- 325 of 325 checks; six new ones in `test-teach.js`.
- Eight deliberate breaks, each failing only its own check:
  - the rewind hint back to "FIRE";
  - a ▲ on a keyboard;
  - the words not following a key;
  - the fire hint after a shot;
  - frames running while paused;
  - focus resuming the game;
  - 76 px pad faces;
  - both splash lists shown on touch.
- **The bots** match round 0 to the hundredth of a second. The walker, which
  never fires, is now told "PRESS J TO FIRE". The other bots fire before
  1.5 s, so they never are.
- **Draw cost** is 0.40 / 1.20 ms, against 0.30 / 0.90 at round 0. The
  hidden pane's timings vary by about this much between loads, and round 1
  added only the hint's width measurement to drawing.

**The review** (`REVIEW-L1-R1.md`; lens: new player, both viewports) found
no blocker, two should-fixes and five nits. What happened to each:

| # | Finding | Severity | Outcome |
|---|---|---|---|
| 1 | Enter after clicking the pause button pauses it again | should-fix | **Fixed.** Every key is swallowed while paused, and both buttons give the focus back once clicked. |
| 2 | On touch, the tap that ends a pause also presses its pad (▲ jumps) | should-fix | **Fixed.** A pad pressed while paused only ends the pause. |
| 3 | The pause icon doesn't change; a toy going over keeps going over while paused | nit | **Fixed.** Paused, the button shows a play triangle; corpses hold still. |
| 4 | The new desk strip under the seat has its own pale cap and reads as a ledge bolted on | nit (opinion) | **Deferred to Fahad**, as the review asked. Nothing there invites a climb. |
| 5 | The hints name only J for fire, though Z and Shift fire too | nit | **Fixed.** On a keyboard the hints name the key actually used. The cushion hint now points the way he faces. |
| 6 | The gap between the fire and jump pads is 8 px | nit | **Fixed.** It's 14 px again. |
| 7 | The splash doesn't mention pause | nit | **Fixed.** P on a keyboard, and the pause icon on touch. |

New checks: one more in `test-teach.js` (Enter swallowed, the button
unfocused, a tap on ▲ doesn't jump), and the words check now fires with Z
and wants Z named. Four more deliberate breaks, each failing only its own
check: the pad pressing through, Enter not swallowed, the focus kept, and
the key name not followed. 326 of 326 checks pass.

**Seen once:** `test-game.js`'s no-help playthrough failed in one full
suite run ("cleared=false, collapses 1"). It then cleared 9 of 9 alone and
74/74 on a second full run. That bot is unseeded (parking lot).

### Round 2: grading and the ending (2026-12-14)

**Built:**
- **The brass key on the wind bar.** A key winds the bar a notch at a time,
  with a click and a turn of the key per notch. The wind itself is his at
  once.
- **The rank**, out of 100 from toys, rescues, collapses and time, set
  against the person bot: its median run is a C. B is 70 rather than 65,
  because the sprayer scored 65.7.
- **Stats out of their totals.**
- **Your best**, time and score kept apart, in `localStorage`.
- **The clear screen as one sequence:** into the box, the dim, the stats a
  line at a time, the rank, the best, what comes next, then Play again. Any
  key or tap skips to the end.

**Proved:**
- 332 of 332 checks. Five new ones in `test-teach.js`: the ratchet, the
  rank table, the clear sequence's order, skipping, and the best. One new
  one in `test-challenge.js`: the rank against the bots.
- **Two old checks rewritten** for the new clear screen:
  - `test-challenge.js`'s accuracy check reads the screen at the end of its
    sequence;
  - `test-game.js`'s cheer check clears the level at the box rather than
    forcing the state. It still finds 244 pixels of him at luma 240 over
    the dim.
- **Seven deliberate breaks**, each failing only its own check:
  - no ratchet;
  - B back at 65;
  - the rescue not counted;
  - the rank shown before the stats;
  - no skip;
  - the best time overwritten;
  - the hero not going into the box.
- **The bots** match round 1 to the hundredth.

**A small oddity, noted, not chased:** the person bot's seed 4 scores 51.4
in the harness and 49.5 inside `test-challenge.js`, with the same time.
Its rank is C either way. The suite runs other bots first, so something in
the order of runs moves that one score slightly.

The five-minute play note for Fahad is in `FOR-FAHAD.md`.

**The review** (`REVIEW-L1-R2.md`; lens: systems and tests) found no
blocker, six should-fixes and six nits:

| # | Finding | Severity | Outcome |
|---|---|---|---|
| 1 | The rank pays for running past toys: every sprayer run outscores every person run, and "doing nothing" in 45 s scores a C | should-fix | **Partly true; the rest disputed** (below). |
| 2 | "NEW BEST RANK" when the letter didn't change; the best line mixes two runs | should-fix | **Fixed.** Only a higher letter is a new best rank, and the line reads "best time … · best rank …". |
| 3 | A stored best with no number for its time freezes every clear on the device | should-fix | **Fixed.** A record must have a finite time and score and a real rank, or it counts as no best. Four broken records were tried, and each clear reaches its end. |
| 4 | The ratchet check counts a counter, not the click or the key's turn | should-fix | **Fixed.** It counts calls to the click sound and reads the key's class on each notch. |
| 5 | The clear check reads his position, not whether he's hidden | should-fix | **Fixed.** It counts his pixels on the box below its rim: 0 over 28 frames, and 64 or more with the clip removed. |
| 6 | Any key or tap skips the whole beat from its first frame | should-fix | **Fixed.** Nothing skips before the room dims (0.75 s), and a skip plays only the rank's chime. The pause and sound buttons don't skip. |
| 7 | After a collapse the bar winds up from empty, with ten clicks | nit | **Fixed.** Only a key ratchets; coming back, the bar is full at once and silent. |
| 8 | A key taken at full wind shows nothing | nit | **Fixed.** The key turns once, with one click. |
| 9 | With storage blocked, every clear says NEW BEST | nit | **Fixed.** It says your best can't be kept on this device. |
| 10 | "1 toys"; the A line claims "at its best" with a toy still going | nit | **Fixed.** "1 toy"; the A line names the toys still going. "Level 1 of 1" wording is in Fahad's taste calls. |
| 11 | Two comments swapped | nit | **Fixed.** |
| 12 | One click sound for four jobs | nit (opinion) | **To round 5 (sound), and to Fahad.** |

**Finding 1, in part disputed.**
- **True, and fixed:** the "nothing done" check measured 5 collapses at
  200 s. It now tests the least a clear can be.
- **Not true:** "doing nothing scores a C". The toy box opens only when its
  three guards are stopped, so no clear stops nothing. The least a clear
  can be is the 3 guards, no rescue, no collapse, in 45 s. That scores
  59.2, a C, and a new check keeps it at C or below.
- **True, and not fixable within the stats stage D names:** the sprayer
  outscores the person bot.
  - Both stop 5–6 of 13 toys.
  - The sprayer collapses once and finishes in 50–58 s; the person bot
    collapses 3–4 times in 54–69 s.
  - On the four measures stage D names (toys, rescued, collapses, time),
    the sprayer did better, so any weighting of them ranks it higher.
  - What it does worse is take hits: it loses more wind to toys on every
    seed. That isn't in the rank.
  - It never reaches a B; the existing check holds that.

  Whether wind lost should count is Fahad's call, so it is in
  `FOR-FAHAD.md`. The next reviewer gets this dispute with its evidence.

333 of 333 checks pass after the fixes. New and strengthened checks: the ratchet (now two), the rank's least clear,
the clear's pixels below the rim, the skip's timing and sound, and the best's
broken records and letters. Seven more deliberate breaks, each failing its
own checks:
- the ratchet silent;
- the key not turning;
- no clip at the rim;
- a skip before the dim;
- a lax read of the best;
- the rank judged by score;
- a ratchet on coming back.

### Round 3: the floor, the rug, the blocks and the book (2026-12-14)

**Built** (ROOM-PLAN R2, items 1, 3 and 5):
- **Oak floorboards**, baked once into their own canvas.
- **The rug**, cols 65–155. Its colour was measured against both the rusty
  soldier and the mouse, and set at `#6f86b0`.
- **Alphabet blocks**: consonants only, and neighbours never share a colour
  or a letter.
- **The bookcase as one big book**, resting on two block stacks at the back
  against the skirting.

**Proved:**
- 336 of 336 checks. Three new ones in `test-room.js`:
  - the rug's place and what it does for the rusty soldier;
  - the blocks' letters and colours;
  - the book drawn whole from any camera.
- One check rewritten: `test-mouse.js` measured "the floor" as the frame's
  commonest warm colour. That became the bottom course, 40 px under the
  mouse, and the rug wasn't warm, so it was never counted. It now reads the
  course the mouse runs on.
- **Gate R2:** the bots match round 2 to the hundredth of a second. The
  worst readability is the mouse at col 94, 78%, as before.
- **The plan's claim was measured and needed a fix.** The plan's rug, a mid
  blue-grey, made the rusty soldier's boots part from the floor *less* than
  bare oak (dE 38.0 against 41.3). A light one fixed that and failed the
  mouse (26 luma, bar 30). `#6f86b0` passes both.
- **Seven deliberate breaks**, each failing its own check:
  - the rug too dark;
  - the rug too light;
  - the rug too wide;
  - a vowel;
  - neighbours the same colour;
  - the book cut at the screen's edge.

  The first try at the too-wide break passed, because the check read the
  rug's columns from the game. It now holds the plan's numbers.
- **Draw cost**, after baking the floor: 0.20 / 0.60 ms. The boards drawn
  per tile had taken it to 0.50 / 1.10.

**The review** (`REVIEW-L1-R3.md`; lens: art and readability). It passed
the gate: a fresh page gives the same bot results at `l1-r2` and now, and
all 336 checks pass. It found three should-fixes, nine nits, and one blocker
that predates this round.

| # | Finding | Severity | Outcome |
|---|---|---|---|
| 1 | The book floats: its stacks stop 8 px short of its underside | should-fix | **Fixed.** The stacks go up to the underside, the top block cut to fit. |
| 2 | The stacks are 0.8 scale and boldly outlined in the play band, not rule 7's 0.6 | should-fix | **Fixed.** 12 px blocks (0.6) with a mid-tone edge. |
| 3 | Consonant pairs that read as abbreviations ("BJ" by the toy box, "DP" down three columns, "XP") | should-fix | **Fixed.** A banned-pairs list, read either way, across and down. The check holds its own list. |
| 4 | The rug's right fringe is painted over | nit | **Fixed.** Fringes in a pass after the boards. |
| 5 | The duct cuts the rug square, with end grain over the blue | nit | **Fixed.** The end grain starts below the rug, and the rug ends in its dark woven edge. |
| 6 | The same block pair stamped every 16 columns | nit | **Fixed.** Letters and paints are picked once from a hash, and a row that repeats an earlier one is picked again. |
| 7 | The only blocks on the rug are blue | nit | **Fixed.** No blue paint on the rug. |
| 8 | Blocks and the book are drawn per frame | nit | **No action.** Every spot measured is cheaper than round 2. Baking them is in the parking lot. |
| 9 | The hero gives up some contrast on the rug (dE 42.8 against oak's 51.5) | nit | **No action**, as the review says. Recorded here. |
| 10 | Bot results depend on what ran before them in the page | nit | **Noted.** This report's bot figures are from a freshly loaded page with the harness alone, which is the condition the review found reproducible. |
| 11 | One desk failure that didn't come back | nit | Already in the parking lot. |
| 12 | "TOYS" printed on the toy box breaks the no-writing rule | blocker, from before this round | **To round 4**, which replaces the box. It must not survive round 4. |
| 13 | The back-layer picture books behind the first rug blocks read as a staircase | nit, out of scope | **Parking lot.** |

**Round 2's disputed finding** (the rank) was ruled partly upheld, mostly
overturned:
- **Overturned:** "doing nothing" can't clear, and the sprayer ranking
  above the person bot is the rank working. It loses less wind than the
  person bot too, which takes the question about counting hits off the
  table.
- **Upheld in part:** the least possible clear (59.2) scores above every
  person-bot run, but no bot can play that way.

Now a nit, for Fahad. The rank question in `FOR-FAHAD.md` is reworded to
match.

New checks: the stacks' size and reach (caught as they are drawn), the
blocks' pairs, stamping and colour on the rug, and both fringes. Four more
deliberate breaks, each failing its own check:
- no banned pairs;
- 16 px stacks;
- the right fringe gone;
- no re-pick of a stamped row.

**Seen once:** `test-game.js`'s "a bot can finish the level" stalled at
x 5002 (col 250), in the first full run after the art. Drawing can't move a
bot, and that bot is unseeded (parking lot). It passed on the next run.

### Round 4: rulers, ducts, the grille, the key, pins, flags and the box (2026-12-14)

**Built** (ROOM-PLAN R2, items 2, 4 and 6):
- **The shelves are rulers**: three kinds, tick marks, no numbers, no
  support drawn because nothing honestly holds them.
- **The gaps are open ducts**, with a grille leaning at the back beside the
  arena's duct.
- **The key, the pins and the flags are whole-pixel sprites.** A flag's
  state shows in its shape.
- **The toy box is a cream-and-red shop box**, the soldier printed on its
  lid. The lid slides off sideways behind the block wall when the guards
  stop. The word "TOYS" is gone, which closes REVIEW-L1-R3's blocker.
- **The box stands on end**, a change from the plan's flat box, so the
  ending's hop in and pop up to the waist still works. It is in Fahad's
  questions.

**Proved:**
- 342 of 342 checks. Five new ones in `test-room.js`:
  - no text drawn anywhere along the level;
  - the key, pins, flags and box drawn with no arc, stroke or path;
  - the flag's state shown by shape;
  - the lid on while guarded, off within a second, never over the wall;
  - a duct reads as a hole, and the grille is 0.6 of it, dim, with
    nothing to stand on.
- **Six deliberate breaks**, each failing only its own check:
  - "TOYS" back on the box;
  - an arc in the key;
  - the flag the same both ways;
  - the lid unclipped;
  - a bright bar on the grille;
  - a duct filled in.
- **Gate R2:** the bots match round 3 to the hundredth of a second.
- **Draw cost** is 0.20 / 0.70 ms.
- **Caught by a round 2 check:** the lid first moved inside `draw()`, so
  two frames drawn back to back differed by the lid alone. Teach's "out of
  sight below the rim" check counted that as 2135 pixels of him. The lid
  now moves in `update()` and the clear sequence, by the game's time, and
  drawing only reads it. After that, all four suites that touch it pass and
  the bots are unchanged.

**The review** (`REVIEW-L1-R4.md`; lens: art and readability). It
passed the gate: the bots match `l1-r3` character for character in fresh
pages, all 342 checks pass, and "TOYS" is gone. It found two should-fixes
and seven nits.

| # | Finding | Severity | Outcome |
|---|---|---|---|
| 1 | The box opens at the front, but he goes in and comes out over its top | should-fix | **Fixed.** The lid is a red cap on top, over the dark of the opening, and slides off sideways behind the wall. The soldier is printed on the front, which stays. Flat or upright remains Fahad's call. |
| 2 | The duct check doesn't measure the grille (a 60 × 34 grille still passed, "36px") | should-fix | **Fixed.** It catches the grille's rectangles as drawn, for width and colour, and checks it moves at the wall's parallax. |
| 3 | The grille is sized for 0.6 but scrolls with the floor | nit | **Fixed.** It's placed at the wall's parallax: −60 px on screen for a 100 px camera move. |
| 4 | All three ruler runs come out steel, the pins' needle colour; boxwood would echo the springboard ruler | nit | **Fixed.** Two kinds, blue plastic and a lilac one, taken in turn. No boxwood, no steel. |
| 5 | The radiator's pipe lines up behind a ruler's end and looks like a support | nit | **Parking lot.** It's a coincidence of parallax in a background prop. |
| 6 | The touched flag's two green bars read as lines of writing | nit | **Fixed.** One small green pennant. |
| 7 | The print hangs off the box's edge | nit | **Fixed.** The print is clipped inside the board. |
| 8 | The print is a second hero at his own size | nit | **To Fahad**, as the review asks. It is now fainter (55%). |
| 9 | Per-frame cost | nit | **No action.** Every spot is in the same range as before. |

The two reworked checks were each broken on purpose: a full-size grille,
the grille back on the floor's layer, and no lid cap all fail their checks.

### Round 5: the music, the jingle, the mix, the switches, shake and small text (2026-12-14)

**Built:**
- **The bedroom music.** An original eight bars in C at 100 bpm: music
  box, plucked bass and a low snare, booked on the audio clock. It stops
  when the game pauses and starts again after.
- **The splash jingle** on the first tap, and the music after it.
- **Effects and music switch apart**: the sound button for effects, a ♪
  for music, each kept on the device. A device muted under the old single
  button keeps both off.
- **The mix**, measured as a phone speaker plays it (through a 300 Hz
  high-pass):
  - the footstep's scuff is louder, so every voice now clears −40 dBFS;
  - the music sits under the effects;
  - the music ducks under a kill.
- **A screen-shake switch** on the pause screen (H, or its button), kept on
  the device.
- **Text:** every word drawn on the canvas was already 12 px or more once
  "TOYS" (9 px) went in round 4. A check now holds that line at 11 px.

**Sound scorecard** (through the high-pass):

| Voice | Peak |
|---|---|
| shoot | −24.3 dB |
| jump | −32.0 dB |
| land | −23.3 dB |
| step | −37.2 dB (−41 before) |
| rewind | −38.6 dB, the quietest |
| killToy | −20.1 dB |
| levelClear | −19.3 dB |
| jingle | −21.3 dB |
| the music | −29.5 dB peak, −46.0 dB RMS |

**Proved:**
- 348 of 348 checks. Four new ones in `test-audio.js`:
  - every voice through the phone's high-pass;
  - the music heard and under the effects, with no dropout;
  - the switches each silencing only their own half;
  - the duck under a kill.

  Two new ones in `test-teach.js`: canvas text 11 px or more, and the shake
  switch.
- **Six deliberate breaks**, each failing its own checks:
  - the music too loud;
  - the music routed through the effects, which fails both the switch and
    the duck;
  - the old quiet footstep;
  - no duck;
  - a 9 px label;
  - shake that ignores the switch.
- **The bots** are unchanged.
- **First tries the checks caught:**
  - the music at first peaked level with the shot, and was lowered about
    4 dB;
  - the switch check at first compared renders made in different orders.
    The shot and the snare share the seeded random numbers, so the order
    changed the snare's noise.
- **A leak found by the full run, and fixed.**
  - What happened: the teach suite's pause check called `unpause()`, which
    started the live music. Its timer went on booking notes into whatever
    audio context was current, including the audio suite's offline renders.
    The music measured −20.8 dB there, against −29.5 in a fresh page.
  - The fix: going on from a pause restarts only the music the pause
    stopped, and the audio suite stops any live music while it renders.
  - The pause check now asks that no music is playing after a pause it
    wasn't playing before. Breaking that fails it. The clean run passes with
    audio initialised, so the check isn't vacuous.
  - Teach, game and audio, run in that order, pass 15/15, 74/74 and 42/42.
- **`test-game.js`'s unseeded playthrough failed again** in the first full
  run of this round ("finished with no help" and "ignoring the gun", which
  share its runs), and passed on the next. It is in the parking lot, and
  three rounds running is a reason to seed it in a fix round.
- **Not checked:** that the first tap really plays the jingle and starts
  the music. `launch()` runs once a page, so a suite can't call it again.
  The review should hear it in a real-time preview.

**The review** (`REVIEW-L1-R5.md`; lens: phone and touch, plus the melody
check). It found no blocker, three should-fixes and twelve nits. The bots
match `l1-r4` line for line.

**The melody.** The reviewer didn't recognise it. But its first five notes,
C E G A G, share their outline with "Michael, Row the Boat Ashore" (C E G E
G A G). Its doubt was low but not zero, and the plan makes doubt a
stop-and-ask. Rather than ship a tune in doubt, I **rewrote the opening**:
- bars 1–4 now run E C F E A | B D C, then F D G F B | C E D;
- falling and leaping, not climbing a triad.

Bars 5–8 are unchanged. Fahad is asked to confirm it by ear, and the next
reviewer re-checks it.

| # | Finding | Severity | Outcome |
|---|---|---|---|
| S1 | A pause in the first 1.7 s loses the music for the whole run | should-fix | **Fixed.** The music's first cue, falling while paused, leaves it to come in when play goes on. Checked through the cue's own function. |
| S2 | On a phone the bass and snare are under −40 dB: the music is a music box alone | should-fix | **Fixed.** The bass is an octave up with a bright partial, and the snare is louder. Each part is now measured: box −30.7, bass −31.6, snare −31.6 dB. |
| S3 | The footstep's level depends on the seed (−41.6 to −33.9), and under the music half the time | should-fix | **Fixed.** A tick of tin under the scuff. Its worst over 24 renders is −34.4 dB peak, and its 35 ms level (−47.2) is above the music's median moment (−52.4). The suite measures the worst of 24 now, not one seed. |
| N1 | The shake check tests the helper, not the frame | nit | **Fixed.** It reads the world's translation in `draw()`. |
| N2 | Nothing checks that pausing stops the music and going on restarts it | nit | **Fixed**, in a new check. |
| N3 | After a stall the sequencer books every missed step at once | nit | **Fixed.** Missed steps are skipped. |
| N4 | The two switches show "off" differently, and neither tells a screen reader | nit | **Fixed.** Both are dimmed and struck through, with `aria-pressed` and labels. |
| N5 | The icons are 36 px, under the usual 44–48 | nit | **Parking lot.** They never covered play over 112,192 frames. |
| N6 | The desktop pause screen offers shake twice | nit | **Fixed.** One button, with "(H)" on a keyboard. |
| N7 | The music plays on under the clear screen | nit (ear) | **Fixed, as a judgement.** The music stops at the clear, so the sting is the full stop, and comes back with the next run. In Fahad's questions. |
| N8 | The loop is 19.2 s | nit (ear) | **To Fahad.** |
| N9 | With effects off, the first 1.7 s are silent | nit | **No action.** The jingle is an effect. |
| N10 | The desk suite fails one check after the teach suite (at `l1-r4` too) | nit, from before | **Parking lot.** It matches the flake logged in round 2; the review places it after teach. |
| N11 | On the touch camera the sprayer earns a B on two seeds | nit, from before | **Parking lot and Fahad.** The rank was set on the desktop camera. |
| N12 | An iPhone's silent switch may mute Web Audio | nit (phone) | **To Fahad's phone check.** |

The two breaks the review found slipping through now fail: a pause that
doesn't stop the music, and `draw()` ignoring the shake switch. So do an
early pause losing the music, the bass back down two octaves, and the
footstep without its tin.

### Round 6: the cold whole-level review (2026-12-14)

A fresh reviewer played level 1 from the splash to the clear screen:
- **desktop:** 13 collapses, 541.7 s, rank C;
- **touch, 740 × 360:** 2 collapses, 176.6 s, rank C.

It wrote its first impressions before reading any code or plan
(`REVIEW-L1-R6.md`). Its verdict is that the level is close to done:
- no blocker;
- all 350 checks pass;
- four should-fixes on teaching and legibility.

It didn't recognise the rewritten melody: its first two notes, E–C, are how
the Westminster chimes begin, and nothing after matches. Nothing was built
in round 6. Round 5's fixes were already committed, so the review was
committed alone as `l1-r6`.

### Round 7: what the cold review found (2026-12-14)

| # | Finding | Severity | Outcome |
|---|---|---|---|
| S1 | The first climb is taught only after 10 s stuck, and never says to let go of the arrow, which ends a climb the frame it starts | should-fix | **Fixed.** The first time he stands at a climb in a run, he is told at once: "LET GO OF → · PRESS SPACE TO CLIMB", in the device's words. The ten-second reminder says the same. |
| S2 | The run-down toy reads as an enemy; both cold runs ended "rescued 0/1" | should-fix | **Fixed.** Passing within 160 px of it unwound, once a run: "A TOY HAS RUN DOWN · TOUCH IT TO WIND IT". |
| S3 | Two very different clears both C, and the card says only "play again" | should-fix | **Fixed.** The card names the part with the most points still to win: the toys still going, a quicker run (full marks at 45 s), fewer collapses, or the run-down toy. The table itself stays Fahad's. |
| S4 | Flag 1 respawns him 40 px (0.21 s) from a pin | should-fix | **Fixed.** The pin moved from col 58 to 60: 80 px, 0.42 s. A check now holds every flag to more than 0.4 s of running before the first pin. |
| N1 | The stretch from flag 1 to flag 2 holds the most new things | nit | **To Fahad**: whether flag 2 should come down to the floor before the desk. |
| N2 | The mouse punishes standing still | nit | **To Fahad.** |
| N3 | A bullet that hits a block leaves no mark | nit | **Parking lot.** |
| N4 | "IT ROLLS!" comes as you leave the pencil | nit | **Parking lot.** |
| N5 | From the seat, the climb on up needs a step back | nit | **No action**: the reminder covers it. |
| N6 | The touch pads have no accessible names | nit | **Fixed.** Each has an `aria-label`. |
| N7 | "toys 13/13" reads as collected | nit | **Fixed.** "toys stopped 13/13". |
| N8 | The rusty soldier's weathered shako may read as a brimmed hat | nit (opinion) | **To Fahad**, to look at once. Nothing on the banned list as drawn. |
| N9 | Touch words stay on after the viewport goes back to desktop | nit | **No action.** The words follow the last thing pressed, by design. |
| N10 | The HUD's bar and ticks are unlabelled | nit | **No action**, as the review advises. |

**Proved:**
- 354 of 354 checks. Four new ones in `test-teach.js`:
  - the first climb told at once and once;
  - the run-down toy told once and not once wound;
  - the card's lever, for each of the four parts;
  - every flag's respawn clear of pins for 0.4 s.
- **Four deliberate breaks**, each failing its own check:
  - no first-climb hint;
  - the rescue hint even when wound;
  - the second-best lever named;
  - the pin back at col 58.

  The first try at the pin break didn't build. My edit missed the map's
  quote style, so that copy ran unchanged and passed. It was remade and
  then failed at 40 px.
- **A test that depended on what ran before it, fixed.** The pause check
  asked that no music be playing after a pause. But a key the teach suite
  sends can launch the game from the splash, and the launch's music cue
  comes 1.7 s later. The check now asks that a pause leaves the music as it
  was, and it passes twice in one page.
- **The bots, a play round** (the pin moved):
  - the walker, sprayer and careful bot are unchanged to the hundredth;
  - the person bot moved within its band: 6/6 clear, median 58.6 s,
    collapses 2–4, median rank 45.8, a C;
  - its first shot moved from about 7 s to 26.8 s on three seeds. It used
    to stop near col 59 to shoot the soldier at col 78. The pin is now at
    col 60, so it jumps there instead and is in the air when the shot would
    come; it shoots only from the ground.

  That's the bot's jump rule meeting the pin's new place, not a teaching
  change.

### Round 8: round 7's review, and the parking lot (2026-12-14)

**Round 7's review** (`REVIEW-L1-R7.md`; lens: new player) closed S2–S4,
and S1 except one word. It found no blocker, one should-fix and six nits.
The walker, sprayer and careful bot are identical to round 6, and the person
bot's median is still a C.

| # | Finding | Severity | Outcome |
|---|---|---|---|
| S | The climb hint says PRESS, but a tap only lifts him 13 px and he slides back: the climb needs jump held | should-fix | **Fixed.** "LET GO OF → · HOLD SPACE TO CLIMB", and the check requires HOLD. |
| N1 | The rescue check can't tell "once" from every frame (it collected distinct texts) | nit | **Fixed.** It counts every `say()` as it is said. |
| N2 | The pin's move put the first key just past it, and a full jump over the pin missed the key on 2 of 6 tries | nit | **Fixed.** The key moved from col 62 to 58, before the pin, where a run from the flag takes it. The bots are unchanged. |
| N3 | The respawn check copies the respawn formula | nit | **Fixed.** It reads where `respawn()` puts him. |
| N4 | "Touch it" reads as "tap" on a phone, and "it" is unclear with two yellow things on screen | nit | **Fixed.** "A TOY ON THE RULER HAS RUN DOWN · BUMP INTO IT". |
| N5 | The card's time line names full marks (45 s), not where time starts to count | nit | **Fixed.** Over 90 s: "a run under 90s - time counts from there"; under it, the full-marks line. |
| N6 | The rescue hint shows 3.5 s before the climb hint replaces it | nit | **No action**, as the review says. |

**From the parking lot:**
- **The playthrough bot is seeded.** `test-game.js`'s `playBot` replaces
  the game's random numbers for its run, as the challenge bots do, so a
  pass or a fail means the same thing every time. It had failed about one
  full run in ten, three rounds running.
- **"The level can be finished with no help at all"** now asks seeds 1, 2
  and 3 to clear, not one unseeded run. They clear with 2, 2 and 3
  collapses.

**Proved:**
- 354 of 354 checks.
- **Three deliberate breaks**, each failing its own check:
  - PRESS back in the climb hint;
  - the rescue hint said every frame;
  - `respawn()` putting him 50 px on.
- **The bots** are identical to round 7.

**Still in the parking lot:** the desk suite's one failure after the teach
suite in the same page. Its cause is not found. One lead, not confirmed:
the teach suite's synthetic key presses launch the game from the splash,
which sets `started` for the rest of the page.

### Round 9: the last fixes (2026-12-14)

**Round 8's review** (`REVIEW-L1-R8.md`; lens: systems and tests) found no
blocker, four should-fixes and three nits, and found the cause of the old
desk-after-teach failure.

| # | Finding | Severity | Outcome |
|---|---|---|---|
| S1 | A climb is a fresh press, then a hold, and each hint named only one half. A player already holding jump hopped at the leg and was told to keep holding. | should-fix | **Fixed.** All three climb hints say "PRESS AND HOLD": the first touch, and back to the leg or the cable. Teach, desk and game's checks each require both verbs. |
| S2 | The sounds drew on the game's random numbers once a page had audio, so seeded bot runs differed after the first tap or the audio suite | should-fix | **Fixed.** `audio.js` has a random of its own, taken at load. The audio suite seeds it for its renders. A new check: with a live context, every voice and a bar of music draw nothing from `Math.random`. |
| S3 | **The desk leak, found by the review:** teach's pause check left the frame clock a second ahead, and the real frames after it ran the art backwards into a collapse pose | should-fix | **Fixed.** `frame()` clamps its step at zero, and teach puts the clock back. A new check: a frame behind the last is a frame of no time. All 12 suites pass twice in one page, desk after teach included. |
| S4 | The game suite stored a 0.07 s clear as the player's real best | should-fix | **Fixed.** Its cheer check uses a test key. A new check: the suite leaves the player's best as it found it. The pane's stored 0.07 s best was cleared. |
| N1 | The playthrough bot loops at col 250 on seed 37: it gives up on a toy, walks on, turns back for it, and hops | nit | **Fixed.** It doesn't turn back for a toy it gave up on. The three-seed check also requires three different runs, so a bot that ignored its seed would fail. |
| N2 | No check holds the first key's place | nit | **Fixed.** The respawn check also asks that the first key lies between flag 1 and its pin. |
| N3 | The rank lever's words read `stats`, not the run it was given | nit | **Fixed.** `rankLever(r, s)`. The check's "all but toys" case now expects "stop the 10 toys". |

**Proved:**
- All 12 suites pass, twice in one page, in order (354 of 354 each time),
  before the three new guard checks. With them, 357 of 357.
- **Five deliberate breaks**, each failing its own check:
  - the sound sharing the game's random;
  - the clock clamp removed;
  - the game suite writing the real best;
  - PRESS alone in the back-to-the-leg hint;
  - the lever reading `stats`.
- **The bots, re-baselined.** They are now identical in a page with an
  audio context and one without (checked: 24 runs each, the same to the
  hundredth). Against round 8 they moved slightly, because the sounds'
  variation drew on the game's stream even with no context, and no longer
  does:
  - the walker: 8 collapses on seed 1, not 9;
  - the sprayer: 57.3 s, not 58.2, on seed 5;
  - the person bot: seeds 1 and 2 a tenth of a second quicker.

  All stay in their bands.

**Round 9's review** (`REVIEW-L1-R9.md`; lens: art and readability, and a
last look at the room):
- no blocker and no should-fix: round 8's findings are closed;
- all 357 checks pass, each suite alone in a fresh page (the review wrote
  377; the verification round counted 357);
- the bots are identical with and without audio;
- the hard rules hold everywhere it looked;
- six nits.

Round 10 builds nothing, so the nits went to the parking lot and Fahad:

| # | Nit | Where it went |
|---|---|---|
| N1 | Seeds 33, 62 and 78 stop at col 250: the playthrough bot's 12 s no-progress cutoff after a respawn, not a loop. Given 40 s, all three clear. | Parking lot. |
| N2 | Nothing checks that `Sfx.init()`'s noise-buffer fill stays on the sound's own random. It does today (`audio.js:68`), but a copy with it put back on the game's random passes the audio suite, and a fresh init would then draw 48,000 numbers from the bots' stream. | Parking lot: a check to cover init. |
| N3 | test-game's best-key swap isn't in a `finally`. | Parking lot. |
| N4 | The slipper under the bed reads as a ledge within jump height. | Fahad, taste call 12 (room rule 7). |
| N5 | The rescue and cushion hints stay up about 3 s after they're done with. | Fahad, taste call 11. |
| N6 | The clear card's lever line is 4.3 : 1 where it crosses the book. | Parking lot. Above the 3 : 1 the room's checks use, under 4.5 : 1 for body text. |

### Round 10: verification only (2026-12-14)

Round 9 was committed as `l1-r9`. Nothing is built in round 10.
`FOR-FAHAD.md` is rewritten as one session of about twenty minutes, in
order: on the laptop, listening, then on a phone. It also lists twelve
taste calls and the cuts with their reasons. A fresh reviewer verifies the
level against the plan's "Level 1 is done when" list.

**The verification** (`REVIEW-L1-R10.md`): **level 1 is done by the plan's
definition, apart from what only Fahad can do.**
- No game or test file changed after `l1-r9`.
- 357 of 357 checks pass, twice in one fresh page in order, and the
  player's stored best is untouched.
- `build-level.js --check` passes.
- The bots match round 9 to the hundredth, and every band holds.
- The hard rules hold. The reviewer doesn't recognise the melody.

| # | "Done when" item | Verdict |
|---|---|---|
| 1 | Every round built or cut with a reason | Met |
| 2 | No blocker or should-fix open or disputed | Met |
| 3 | A cold reviewer plays it on both viewports with no blocker | Met, by round 6. **No one has yet played it with hands at full speed:** every reviewer's pane was hidden, so all play was stepped frame by frame. That is Fahad's session. |
| 4 | No unexplained scorecard regression | Met, with two recording gaps, now closed (below) |
| 5 | The first minute teaches each move in the device's words | Met |
| 6 | The clear is one beat, and says what comes after level 1 | Met |
| 7 | The sound mixed through a phone's high-pass, separate mutes, ducking | Met by measurement; by ear is Fahad's |
| 8 | Basic accessibility | Met |
| 9 | Fahad's part as one session of 20 minutes or less | Met (18 minutes), with two omissions, now added |

**Its seven nits, all about this record and `FOR-FAHAD.md`, corrected in
round 10:**
- **The touch-camera rank:** the sprayer earns a B on **one** seed there
  now, not two.
- **"377 checks"** in round 9's section should read 357.
- **The first-rewind column** read "–" from round 7 with no reason. The
  rewind is still there: 7.7 or 27.3 s for the person bot, measured. Its
  first rewind follows its first shot, which moved for the reason given in
  round 7.
- **The readability column** names the jack at round 0 and the mouse from
  round 3. The room suite's readability check reports the mouse at col 94
  as the worst; round 0's figure came from the challenge suite's jack check.
  Both checks pass throughout.
- **Taste call 10** should name the banned item the rusty soldier's hat
  comes nearest to: the cowboy.
- **The phone section** didn't ask for a touch climb, and round 9's idea
  about "spread" in the HUD wasn't passed on. Both are added.
- **This section's placeholder** is filled in.

## Parking lot

Out-of-scope findings that are not blockers, taken on only in a fix round,
by priority.

- ~~**`test-game.js`'s no-help playthrough is unseeded**~~ *Done in round 8: seeded, three seeds.* (`playBot` uses
  the game's own `Math.random`). It failed once in about eleven runs in
  round 1, so a pass or fail is partly luck. Seeding it, or running it over
  a few fixed seeds, would make the check mean the same thing every time.
  (Systems; nit.)
- ~~**The desk suite's cushion check fails after the teach suite**~~ *Found by REVIEW-L1-R8 and fixed in round 9: the frame clock ran backwards.* in the
  same page (REVIEW-L1-R5, N10). It is the round 2 flake, now placed: some
  state leaks out of teach. Alone it passes. (Systems; nit.)
- **On the touch camera the rank differs:** the sprayer earns a B on seeds
  1 and 6, because the camera holds him further left (REVIEW-L1-R5, N11).
  The rank check runs on the desktop camera only. (Systems; nit; and a
  question for Fahad.)
- **The top-right icons are 36 px, 8 px apart**, under the usual 44–48 px
  (REVIEW-L1-R5, N5). They are distinct and never cover play. (Touch; nit.)
- **No check covers `Sfx.init()`'s noise-buffer fill** (REVIEW-L1-R9, N2).
  It uses the sound's own random today. Put back on the game's, it would
  draw 48,000 numbers from the seeded stream, and the audio suite would
  still pass. Spy around a fresh `Audio2.ctx = null; Sfx.init()` too.
  (Systems; nit; first in line.)
- **test-game's best-key swap isn't in a `finally`** (REVIEW-L1-R9, N3).
  If the cheer check threw, the key would stay swapped for the page.
  (Systems; nit.)
- **The playthrough bot's 12 s no-progress cutoff** stops seeds 33, 62 and
  78 at col 250 after a respawn; given 40 s, they clear (REVIEW-L1-R9, N1).
  (Systems; nit.)
- **The clear card's lever line is 4.3 : 1** where it crosses the book
  (REVIEW-L1-R9, N6). (Readability; nit.)
- **A bullet that hits an alphabet block leaves no mark**, so a player can
  empty the gun into one without knowing (REVIEW-L1-R6, N3). A small puff
  from the existing Fx would do. (Feel; nit.)
- **"IT ROLLS!" comes after 0.4 s on a pencil**, often as you leave it
  (REVIEW-L1-R6, N4). (Teaching; nit.)
- **The radiator's valve pipe lines up behind a ruler's end** at cols
  100–106 for a moment, and reads as a post holding it up. Moving the valve
  a few pixels would clear it. (REVIEW-L1-R4, finding 5; nit.)
- **Blocks and the book could be baked** into small sprites, if cost
  matters on a phone. Every spot is already cheaper than round 2.
  (REVIEW-L1-R3, finding 8; nit.)
- **The R1 picture-book pile behind the first rug blocks** reads, with the
  blocks in front of it, as a staircase rising from them. It isn't
  climbable, so it's a rule 7 question, for the art pass. (REVIEW-L1-R3,
  finding 13; nit.)
- **`test-desk.js`'s "the cushion is drawn soft" failed once** in round 2's
  full run ("steepest step 7px" beside his boots). It ran just after a
  reload and after the teach suite. It then passed alone, after the teach
  suite again, and with `artDt` forced to 0.05: 23/23 each time. The check
  reads canvas pixels beside the hero, so something in his drawing or the
  page's load state probably moved it, but the cause is not found. (Systems;
  nit; a flake until it is caught again.)
