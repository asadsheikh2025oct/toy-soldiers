# Level 1, made exciting: the rounds report

*The running log of `EXCITEMENT-ROUNDS-PLAN.md`. One section per round, and
one scorecard per round, measured the same way each time. Started
2026-12-15.*

## How it is measured

- **The targets:** `scorecard-ex.js`, in a freshly loaded page:
  `EX.start()`, then `EX.table()`. It runs `test-challenge.js`'s own four
  bots on seeds 1–6, on the desktop camera (the hero held at the middle)
  and the touch camera (held at 0.3), and watches them once a frame. The
  definitions are in its comments.
- **Cost, memory and the stills:** the scratch harness, as in level 1:
  `draw()` 120 times at each of the eight contact-sheet spots; every canvas
  the page makes; `scorecard/ex-r<n>-contact.png`.
- **Page weight:** `index.html`, `style.css` and the ten game scripts.
- **The suites:** all twelve, twice in one page, in the order the prompt
  lists them.

## The bots' bands

Kept from level 1 until a round moves them by design, with the reason
written before building.

| Bot | Band |
|---|---|
| Walker | clears **0 of 6** |
| Sprayer | collapses on **at least 4 of 6** seeds |
| Careful | clears **6 of 6** |
| Person, the fair bar | clears **6 of 6**, on both cameras |

## Scorecard: the targets

Ranges over the six seeds. **R0** is today's level, at `l1-r10`, with
round 0's measuring and switch code, which changes no result.

| Measure | Target | R0 desktop | R0 touch |
|---|---|---|---|
| Longest gap between kills, careful | ≤ 8 s; ≤ 10 s if it spans the chair climb (cols 120–184) | 17.4 s, cols 87–203, spanning the climb; 4.9 s otherwise | 16.9 s, cols 86–203; 4.7 s otherwise |
| Toy on camera, careful | ≥ 65% | 45–47% | 51% |
| Fire held, careful | ≥ 18% | 8–9% | 9–10% |
| Fire held, person | ≥ 12% | 2–4% | 3–4% |
| Shots the toys fire at the careful bot | 12–25 | 3–4 | 3–4 |
| Toys stopped by the sprayer | ≥ 7 of 13 (half) | 5–6 | 6–7 |
| Decisions per 10 s, careful | ≥ 4 | 4.9 (fewest in any 10 s: 1) | 5.1–5.3 (fewest: 1) |
| Near-misses per shot that reached him, person | ≥ 2 | 0.3–1.4 (10/7, 4/13, 4/7, 4/5, 4/4, 6/6) | 0.3–0.8 (8/10, 7/11, 4/6, 2/7, 2/6, 8/11) |
| Wind, careful | dips below 50 at least twice, and recovers | never below 50 on 5 seeds; seed 6 one dip, to 0 | the same; seed 6 to 25 |
| A gun tier held, person | ≥ 40% of the run | — (no tiers; the spread gun is held 22–28%) | — (21–32%) |
| Chain ×3 or more, careful | ≥ 3 a run | — (no chain) | — |
| Sections the person bot is hurt in, of §3.1's ten | ≥ 5 | 2–3 (second duct, jacks, toy box) | 2–3 |
| Where the person bot collapses | ≥ 3 sections; no 20-col window > 40% | 1 section (toy box); 90% in one window: 267 ×8, 268, 278 ×3, 282, 283, 286 ×4, 302 ×2 | 1 section; 89% |
| Person clears | 6 of 6 | 6 of 6 | 6 of 6 |
| Person median rank | C | C (48.8) | C (47.9) |

**Also tracked (§8.7):**

| Measure | Target | R0 desktop | R0 touch |
|---|---|---|---|
| Careful bot's time | 45–52 s | 42.7–44.6 s | 41.0–41.4 s |
| Kills in the first 30 s, careful | ≥ 6, no 8 s without one | 4; 17.4 s without | 6; 16.9 s without |
| Kills in the air, careful | ≥ 6 | 4–5 | 4 |
| Sprayer: seeds with a collapse | ≥ 4 of 6 | 6 of 6 | 6 of 6 |
| Walker clears | 0 of 6 | 0 of 6 | 0 of 6 |
| Collapse to control, person | ≤ 2 s | 0.42–1.10 s | 0.42–1.10 s |
| `draw()` p95 | ≤ 1 ms | 0.90 ms (median 0.30) | — |

**The music**, from `audio.js` and the review's §2 (round 1 measures its
new tracks against §8.6): 100 bpm in 8ths, a 19.2 s loop, no kick, no
layers.

**Where round 0 differs from the review's figures, and why:**
- **Decisions per 10 s** were "about 2" in the review, an estimate. Counted
  by a written rule, they are 4.9, so the average **already meets** the
  target of 4. The quiet is in one place: the fewest in any 10 s is **1**,
  in the stretch from the mouse to the jacks. The average target stays as
  written. The fewest in any 10 s is reported beside it, because that is
  where the dullness shows.
- **Near-misses** were "about 0" in the review, which counted bullets that
  came within 14 px, nearly all of which hit. Here a near-miss is a bullet
  that came within 14 px and did **not** reach him. They happen: mostly
  shots passing under his boots when the bot jumps at a toy. Today's
  figure is 0.3–1.4 a hit, against a target of 2.
- The rest match the review to within a tenth of a second or a point.

## Scorecard: the rest

| Round | Checks | Cost: draw() median / p95 | Memory | Page | Findings | Fahad's queue |
|---|---|---|---|---|---|---|
| 0 | 358 / 358, twice in one page (357 at l1-r10, plus the switch check); `node build-level.js --check` passes | 0.30 / 0.90 ms | 24.0 MB in 14 canvases | 499 KB | — (no review) | as `FOR-FAHAD.md` at l1-r10 |

## Rounds

### Round 0: the baseline (2026-12-15)

- **Measured:** every target above, on both cameras, on today's level.
- **Built:**
  - `scorecard-ex.js`;
  - the bots' hook in `test-challenge.js` (`runChallengeTests.hook`,
    `runChallengeTests.botsOnly`), absent unless set;
  - the pause screen's switch mechanism (`addSwitch` in `game.js`), with
    the options as a column under "PAUSED" and no switch added yet.
- **New check:** "a pause-screen switch: on by default, shown only paused
  under shake, switched by its key or a tap without going on, kept on the
  device" (`test-teach.js`). Broken three ways in `_mut/` copies:
  - the default read as off: fails (`fresh false`, `shownPaused false`, and on);
  - a tap on a switch goes on: fails (`viaTap false`);
  - the switch not kept on the device: fails (`viaKey false`, `kept false`).

  Each failed that check alone (21 of 22 in `test-teach.js`), and the
  unbroken copy passed 22 of 22. The copies were deleted.
- **Seen:** with three stand-in switches added (and taken away, nothing
  kept), the pause screen holds four lines under "PAUSED" and its line,
  clear of both; on a 740 × 360 screen the column ends about 25 px above
  the bottom.
- **The bot rules** for the rounds ahead are written in the plan.
- No review: there is nothing to play that is new.

## Parking lot

Carried from `LEVEL1-REPORT.md`'s parking lot, which stays the record for
level 1's findings. New items go here.
