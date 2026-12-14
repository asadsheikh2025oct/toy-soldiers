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
- **Sound:** peak per voice from `test-audio.js`, full band. The 300 Hz
  high-pass figures start in round 5, which builds that measure.
- **Stills:** `scorecard/l1-r<n>-contact.png`, the same eight spots each time
  (cols 8, 45, 80, 110, 128 on the chair, 150 on the desk, 185, 290).

| Round | Checks | Walker | Sprayer | Careful | Person | Person collapses (cols) | Teaching: shot / climb / rewind (person) | Lowest readability | draw() median / p95 | Memory | Page | Findings | Overrides | Fahad's queue |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 319 / 319 | 0/6 clear | 6/6 clear, 51.1 s med, collapses 1 1 1 1 2 1 | 6/6, 42.8 s med (42.7–44.6), collapses 0 0 0 0 0 1 | 6/6, 58.8 s med (53.8–69.2), collapses 3 4 3 3 4 4 | 267 ×7, 285 ×4, 277 ×2, 268, 278, 281, 283, 284, 302 ×2 | 6.8 s / 13.7 s / 7.6 s | jack: 19 lid px at 3 : 1 (bar 12) | 0.30 / 0.90 ms | 22.6 MB in 13 canvases | 441 KB | — | 0 of 2 | 0 |
| 2 | 334 / 334 (after its review's fixes) | unchanged | unchanged; ranks C ×6 | unchanged; ranks A ×6 | unchanged; ranks C C C C D C (median 45.2) | unchanged | unchanged | unchanged | 0.30 / 0.70 ms | 22.6 MB in 13 canvases | 459 KB | 6 should-fix, 6 nits: 5 + 5 fixed, 1 partly true (disputed in part), 1 to Fahad | 0 of 2 | 9 |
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

New and strengthened checks: the ratchet (now two), the rank's least clear,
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

## Parking lot

Out-of-scope findings that are not blockers, taken on only in a fix round,
by priority.

- **`test-game.js`'s no-help playthrough is unseeded** (`playBot` uses
  the game's own `Math.random`). It failed once in about eleven runs in
  round 1, so a pass or fail is partly luck. Seeding it, or running it over
  a few fixed seeds, would make the check mean the same thing every time.
  (Systems; nit.)
- **`test-desk.js`'s "the cushion is drawn soft" failed once** in round 2's
  full run ("steepest step 7px" beside his boots). It ran just after a
  reload and after the teach suite. It then passed alone, after the teach
  suite again, and with `artDt` forced to 0.05: 23/23 each time. The check
  reads canvas pixels beside the hero, so something in his drawing or the
  page's load state probably moved it, but the cause is not found. (Systems;
  nit; a flake until it is caught again.)
