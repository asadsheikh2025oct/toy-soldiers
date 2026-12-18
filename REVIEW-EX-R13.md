# Review, excitement round 13: verification only (2026-12-18)

*A fresh verifier, on `ex-r12` (aa7c5f8), in fresh pages of the game served
from this folder. Nothing in the game, its tests or its map was changed.
Each failure below is stated as a fact for the coordinator and Fahad. The
fix is theirs, not this round's.*

## The verdict, plainly

- **Everything that was promised to hold, holds.**
  - Every suite passes twice: 409/409 and 409/409.
  - test-boss is 13/13 and test-audio is 62/62.
  - All four play hashes are unchanged.
  - `node build-level.js --check` is ok.
  - Every hard rule holds.
  - Every band from round 5 onward that still applies is met: the bots'
    bands, the boss's B1–B7, keys-only wind's W1–W5, and "play unchanged"
    for rounds 11b and 12.
- **The level does not meet the plan's original targets table.** Eleven of its
  fifteen rows are missed (four are met), as the game ships (both switches on). This was
  true and on record before this round. Rounds 2–10 set their own steps
  toward these targets, and the misses were reported round by round.
  Nothing has got worse since `ex-r11b`.
- **One new finding: the music's L1 share is 74% on touch with the
  carousel on,** against §8.6's 40–70% (69% on the desktop). With the
  carousel off it is 61% / 67%. No round recorded this, so it is newly
  open. It is a small miss, and the fight is the cause: the careful bot
  spends about 13 s in the arena with a toy in reach.
- **Not measured:** `draw()` p95. This session isn't open in any window,
  so the browser pane can't be shown, and a hidden pane's timings are
  noise. **The coordinator should measure it.** No line of `draw()` or
  `carousel.js` has changed since `ex-r11`, where the coordinator measured
  the fight's frame as costing the same as a frame without it.

## 1. How it was measured

- **The tree:** `git diff ex-r12` shows nothing but the never-committed
  `ROUND-STATE.md`.
- **The server:** the project's own launch entry (`npx serve`), which
  moved to port 8086 because 8082 was taken.
- **The suites:** all twelve, twice, in one fresh page (`_tools/all.js`, the
  prompt's order). test-boss ran alone in a fresh page.
- **The scorecard:** `scorecard-ex.js` (`EX.start(set)`, then `EX.table()`),
  each switch combination in its own fresh page, on both cameras, with four
  bots and seeds 1–6 (48 runs per combination). The hashes are
  `_tools/hash-r10c.js`'s `HH()`: FNV-1a over every run's JSON, all 48
  runs.
- **Settings at load:** `drain` and `boss` both on (the defaults). Nothing
  was stored on the device but `ts-shake`.

## 2. Checks, hashes and the build

| What | Expected | Measured | |
|---|---|---|---|
| Suites, pass 1 | 409/409 | **409/409**: teach 31, desk 23, room 16, mouse 19, challenge 36, game 88, feel 39, soldier 38, rusty 21, rescue 13, jack 23, audio 62 | met |
| Suites, pass 2 | 409/409 | **409/409** | met |
| test-boss | 13/13 | **13/13** | met |
| test-audio | passes | **62/62** in each pass. This includes `[boss-cell]`, the 33-tune check on the carousel's cell, and `[boss-ramp]` / `[boss-finish]` | met |
| Hash: drain on, boss on | 25bac5e7 | **25bac5e7** (48 runs, 43 fields) | met |
| Hash: drain off, boss on | 454f389a | **454f389a** | met |
| Hash: drain on, boss off | 18b11d7f | **18b11d7f** | met |
| Hash: drain off, boss off | 9262c5ef | **9262c5ef** | met |
| `node build-level.js --check` | ok | **ok**: 320×18 (+28 above), 3 gaps, 2 climbs, 3 shelves, 5 checkpoints; game.js's map matches | met |

**test-challenge's judged lines**, the same in both passes and equal to
round 12's figures:
- `[sprayer]`: with the carousel on, it collapses on 6/6 seeds, in 3
  different runs. The carousel-off figure (2/6) is printed, not judged.
- `[rank]`:
  - careful: 100.0 A ×6;
  - sprayer: 58.2 C ×4, 24.1 D and 49.3 C (off: 77.5 B ×4, 30.0 D,
    38.5 D);
  - person: median 57.6 C.
- `[toggle]`: before the guards, planted aim costs 225 wind against
  aim=free's 25.
- `[drain]`: the person bot collapses 6 times with the drain on and 6 with
  it off. Mean wind is 56.8 against 67.2 (person) and 89.9 against 95.0
  (careful).

## 3. The plan's targets ("Level 1 is exciting when")

The game as it ships (drain on, carousel on), desktop / touch. The
carousel-off figures follow in brackets where they differ. Ranges are over
the six seeds.

| Measure | Target | Desktop | Touch | |
|---|---|---|---|---|
| Longest gap between kills, careful | ≤ 8 s (≤ 10 s at the chair climb) | **14.6 s**, cols 293–315 (the boss fight, whose hits are not kills); 11.4 s across the climb | **14.6 s**; climb 11.4 s | **missed** (off: 5.7 / 5.2 s away from the climb, met; 11.4 s across it, missed) |
| Toy on camera, careful | ≥ 65% | 68% | 74% | **met** (off: 54% / 61%, missed) |
| Fire held, careful | ≥ 18% | **17%** | **16%** | **missed** (off: 13% / 12%) |
| Fire held, person | ≥ 12% | **6–7%** | **6–9%** | **missed** (off: 3–5% / 3–6%) |
| Shots the toys fire at the careful bot | 12–25 | **8** | **10** | **missed** (off: 2 / 4) |
| Toys stopped by the sprayer | ≥ half (9 of 17) | **6–9 of 17** | **6 of 17** | **missed** on most seeds (off: 7–9 / 6 of 16) |
| Decisions per 10 s, careful | ≥ 4 | 5.2 (fewest in any 10 s: 2, cols 139–187) | 5.7 (fewest: 1, cols 139–191) | **met** on the average; the quiet stretch at 139–191 stays |
| Near-misses per shot that reached him, person | ≥ 2 | 10/3, 14/8, 11/5, 13/13, 11/2, 9/10 (68/41 = **1.66**; 3 seeds under 2) | 12/8, 12/7, 10/5, 10/5, 9/5, 10/5 (63/35 = **1.80**; 3 seeds under 2) | **missed** (off: 0.5 / 0.4) |
| Wind, careful | dips below 50 at least twice, and recovers | lowest **54**, 0 dips | lowest **55**, 0 dips | **missed** |
| A gun tier held, person | ≥ 40% of the run | **0–7%** | **5–6%** | **missed.** Power tiers were built in round 9, reverted, and then parked by Fahad for level 2. This row now measures the spread gun. |
| Chain ×3 or more, careful | ≥ 3 a run | **2** | 3 | **missed** on desktop, met on touch |
| Sections where the person bot is hurt | ≥ 5 | **4–6** of 11 | **4–6** of 11 | **missed** on some seeds |
| Where the person bot collapses | ≥ 3 sections; no 20-col window over 40% | **1 section, 67%** (296 296 297 299 317 317) | **1 section, 75%** (293 294 294 317) | **missed.** This has been on record since round 6; Fahad kept layout C knowing it ("Keep layout C"). |
| Person bot clears | 6 of 6, desktop and touch | 6/6 | 6/6 | **met** (off: met) |
| Person bot's median rank | C (re-scaled) | 57.8 C | 72.7 B | **met** (round 11's B2: C desktop, B touch or better; off: 60.0 C / 75.0 B) |

**Also required by the plan:**
- **The music meets §8.6's bars:** met, as measured by test-audio (62/62)
  and by round 3. The layers change no closer than 2 bars apart in every
  run.
  - **The L1 share is now outside 40–70% on touch with the carousel on:
    74% (desktop 69%).** With the carousel off: 61% / 67%. This is new
    (§4, F1).
- **Every check passes:** met (§2).
- **Every hard rule holds:** met (§5).
- **Fahad's own row** (a second run without being asked, and a moment he
  names): his, in `FOR-FAHAD.md`.

**Also tracked (§8.7), as it ships:**

| Measure | Target | Desktop | Touch |
|---|---|---|---|
| Careful bot's time | 45–52 s | 57.9 s | 56.3 s |
| Kills in the first 30 s, careful | ≥ 6, no 8 s without | 8; 10.5 s without | 8; 11.2 s without |
| Kills in the air, careful | ≥ 6 | 5 | 7 |
| Collapse to control, person | ≤ 2 s | 1.10 s | 1.10 s |

The careful bot's time is over 52 s because of the fight (13.4 s, wake to
stop). Round 11's B2 moved the rank's time bands later by 14 s to pay for
it. With the carousel off it is 45.4 / 43.9 s.

## 4. The bands from round 5 on that still apply

| Band | Where it was set | Measured now | |
|---|---|---|---|
| Walker clears 0/6 | the bots' bands | 0/6 on both cameras, all four combinations | met |
| Sprayer collapses on ≥ 4 of 6 seeds | the bots' bands; round 12 R4 (measured with the carousel on) | 6/6 / 6/6 with the carousel on. Off, on the desktop: 2/6 (not judged since Fahad's "Yes, it stays") | met |
| Careful clears 6/6 | the bots' bands | 6/6, all combinations | met |
| Person clears 6/6, both cameras | the bots' bands; B1; W1 | 6/6, all combinations | met |
| B2 rank: C desktop, B touch or better | round 11 | 57.8 C / 72.7 B | met |
| B3/B7: no more than 2 extra collapses per seed; none moved before the arena | round 11 | arena 0 2 0 2 0 2 / 2 2 0 0 0 0; **none** outside the arena (cols < 288); per seed the same as with the carousel off | met |
| B4: person fight 12–35 s, ≥ 6 webs; careful 8–25 s | round 11 | person 21.7 s (21.7–21.8), 9 webs (9–10); careful 11.4 s (13.4 s wake to stop) | met |
| B5: carousel off is the level as before | round 11 | 18b11d7f / 9262c5ef | met |
| B6 / P2: the map byte-equal; build check ok | rounds 11, 11b | `build-level.js` unchanged since `ex-r10b`; check ok | met |
| W1–W3: drain on, person 6/6, rank holds, ≤ 2 extra collapses | round 10c | as above; collapses 6 / 4 on the two cameras, as at `ex-r10c` | met |
| W5: drain off is the level before round 8 | round 10c | 9262c5ef (carousel off) | met |
| P1 (11b), "play unchanged" (12) | rounds 11b, 12 | all four hashes | met |
| The HUD rule (≥ 4.5 : 1 median, ≥ 3 : 1 brightest 5%) | round 10's review | Not re-measured. No HUD text or style has changed since round 12 measured it (S1, S2, S5: 11.3 / 7.5 : 1; R1: 13.1 / 10.2 : 1). | met at `ex-r12`, carried |
| `draw()` p95 ≤ 1 ms | round 0 | **not measurable here** (hidden pane) | open: the coordinator |

### Findings

- **F1 (new, small): the L1 share with the carousel on is 74% on touch.**
  §8.6's band is 40–70%; the desktop reads 69%. The fight keeps the lead
  layer in for about 13 s. No round since 11 printed or judged this line.
  It is the coordinator's call whether it is a band miss (the plan's
  round 5 section lists "L1 share 40–70%") or a tracked figure. It changes
  nothing a player does.
- **F2 (on record, not new): eleven of the fifteen original targets are
  missed** (§3). Each was reported in its round. Several are partly met
  only with the carousel on (toy on camera, fire held, shots at the careful
  bot), because the fight adds time with a toy in view.
- **F3 (on record): the longest kill gap, 14.6 s, is now the boss fight
  itself.** The spider takes hits, and only the stop counts as a kill. Read
  literally, the target is missed; in play it is the busiest 14 s of the
  level. Away from the fight and the climb, the gap is 5.7 / 5.2 s.

## 5. The hard rules

| Rule | How it was checked | |
|---|---|---|
| Nothing like Metal Slug or Toy Story | I looked at the carousel and spider stills (`scorecard/ex-r11-fight.png`, `ex-r11-spider.png`). They show a generic striped tin carousel with pastel horses, and a grey wind-up tin spider with a brass key and two bead eyes. It has no doll's head and nothing taken from a film's toys. The hero and the rusty soldier haven't changed since 2026-12-11 and 2026-12-10, before these rounds. The music is checked by test-audio. | holds |
| No banned toys | The toys are a tin soldier, a rusty soldier, a mouse, a jack-in-the-box, a carousel and a tin spider. None is on the list. | holds |
| No Nazi or SS likeness | `soldier.js` and `pose.js` haven't changed since `01ba096` (2026-12-11). The rusty soldier hasn't changed since `827b057`. No round in this run touched a uniform, cap or insignia. | holds |
| No writing in the room beyond the blocks' letters | test-room `[writing]` passes in both passes. Round 12's new words are HUD hints, not the room. | holds |
| Pixel art at the current resolution | The canvas is 640×360 (`W`, `H`, `index.html`). test-soldier's palette checks pass, and test-feel's `[pixels]` and `[no blend]` pass. | holds |
| RUN = 190 | `game.js:15`, `const GRAV = 1500, RUN = 190, JUMP = 430` | holds |
| The chair climb free of toys | No toy stands between col 163 (the runway mouse) and the desk mouse at 220, past the climb's top. `build-level.js --check` passes its climb rules. | holds |
| No known tune | test-audio `[boss-cell]` (33 tunes) and the music's older checks against the three tunes pass. Fahad's ear is still the last check (FOR-FAHAD, step 5). | holds, as far as checks can tell |
| Nothing Fahad placed changed without him | `build-level.js` last changed in round 10b: flag 55 moved to 44, on his "move the flag". Nothing since. The desk, pencils, bookcase, arena, squad and desk mouse are where layout C put them. | holds |
| Keys kept in level 1 | Keys at cols 58, 105, 213 and 266, the desk key included (his "keep the key"). Both careful bots take the last one in 12 of 12 runs. | holds |

## 6. Left open

- **`draw()` p95**: for the coordinator, in a shown pane.
- **F1, the L1 share at 74% on touch with the carousel on**: for the
  coordinator, to call a band or a tracked figure.
- **Fahad's questions** (FOR-FAHAD step 5):
  - running past toys;
  - the boss's size on a phone;
  - the rusty soldier's hat;
  - the carousel's contact damage;
  - the tune at the end, and whether its four notes remind him of anything;
  - the spider's gold eyes, and whether it reads as behind;
  - the clear screen's faint grey lines (round 12's S3, reverted).
- **The switches stay or go** at his word after his session.
- **The last row of the targets** is his: does he start a second run?
