# Level 1, made exciting: the rounds report

*The running log of `EXCITEMENT-ROUNDS-PLAN.md`. One section per round, and
one scorecard per round, measured the same way each time. Started
2026-12-15. The rounds ended with round 13 (`ex-r13`, 2026-12-18).*

## In short (at the end, round 13)

**What level 1 has now that it didn't have:**
- fast music at 152 bpm;
- four more toys, a 12-shot spring, and bullets you can dodge;
- the layout re-laid evenly (layout C);
- the wind running down, wound back up only by keys, with a quarter mark;
- split times, marks and a kill chain;
- a carousel boss with a tin spider, a tune that climbs with each hit, and
  a big finish;
- hints that teach the keys, the spread gun and the carousel.

The two bold changes that remain sit behind switches on the pause screen:
wind runs down (U) and the carousel (C). The third, gun tiers with the
charge shot, was built and taken out (round 9). It is parked for level 2.

**Where it stands:**
- **Every check passes:** 409/409, twice. test-boss is 13/13, test-audio
  62/62, and the build check is ok.
- **Every hard rule holds.**
- The person-like bot clears 6/6 on a laptop and a phone, at a C and a B.
- **Of the plan's fifteen targets, four are met and eleven are missed.**
  - **Met:** toy on camera, decisions per 10 s, the person bot clears, and
    its rank.
  - **Missed:** every other row. Each miss was reported in its round, and
    several moved a long way toward the target (fire held, near-misses,
    shots at the careful bot). The full table is below and in
    `REVIEW-EX-R13.md` §3.
- **New at the end:** with the carousel on, the music's lead layer plays
  74% of a phone run, against §8.6's 40–70%. It is for the coordinator.
- `draw()` p95 at the end is the coordinator's to measure; the pane was
  hidden.
- **What only Fahad can judge** is in `FOR-FAHAD.md`, as one 20-minute
  session: which switches stay, the boss, the tune, seven short questions,
  and whether he starts a second run.

**Every round, one line each:**

| Round | What it did | Outcome |
|---|---|---|
| 0 | The baseline, the scorecard, the switch mechanism | done |
| 1 | Two music sketches, A and B | Fahad picked B |
| 2 | Four new toys, the 12-shot spring, cheap feedback | kept; the rank re-scale waited for the last toy |
| 3 | B in full; two-shot bursts; the guards in turn | the music and the bursts kept, the turnaround rewritten at Fahad's word; the guards in turn reverted by its band |
| 4 | Bullets you can dodge | the dodge rule frozen; the jack's fan reverted |
| 5 | Layout C2 built exactly | equal to the reference, run for run |
| 6 | The spread pass: the desk key, the waves, A3, A5 | every lever reverted by the keep rule, but flag 118 → 121; the spread target missed and taken to Fahad ("Keep layout C") |
| 7 | The room re-composed for layout C | kept; play unchanged |
| 8 | Wind runs down, kills wind you up (switch U) | kept behind its switch; the kill wind came out in 10c, at Fahad's word |
| 9 | Gun tiers and the charge shot | missed its bands, reverted; parked for level 2 |
| 10 | Splits, marks, the kill chain | kept |
| 10b | Fahad's six answers (green splits, flag 44, the flip-flop, the bag, the held colour) | kept |
| 10c | Keys as the only wind-up, the quarter mark, the bag and flip-flop again | kept |
| 11 | The carousel and its tin spider (switch C) | kept; the person bot's fight fixed to fire only at a spider it can see; about 22 s, "fine" |
| 11b | The boss's big finish, and a new tune (the old one was Tetris's) | kept |
| 12 | A cold review's fixes: the small-phone HUD, the pause switches, three instruments, hints | kept; the three always-failing checks pass; the clear screen's bigger lines reverted |
| 13 | Verification only | everything promised holds; the L1 share finding (above) |

## Scorecard at the end (`ex-r13`, the game as it ships)

Drain on and the carousel on, desktop / touch, ranges over seeds 1–6. The
carousel-off figures, and how each was judged, are in `REVIEW-EX-R13.md`
§3.

| Measure | Target | Desktop | Touch | |
|---|---|---|---|---|
| Longest gap between kills, careful | ≤ 8 s (≤ 10 s at the climb) | 14.6 s (the fight); 11.4 s across the climb | 14.6 s; 11.4 s | missed |
| Toy on camera, careful | ≥ 65% | 68% | 74% | met |
| Fire held, careful | ≥ 18% | 17% | 16% | missed |
| Fire held, person | ≥ 12% | 6–7% | 6–9% | missed |
| Shots at the careful bot | 12–25 | 8 | 10 | missed |
| Toys stopped by the sprayer | ≥ half of 17 | 6–9 | 6 | missed |
| Decisions per 10 s, careful | ≥ 4 | 5.2 | 5.7 | met |
| Near-misses per hit, person | ≥ 2 | 1.66 | 1.80 | missed |
| Wind, careful: dips below 50 twice and recovers | yes | lowest 54, none | lowest 55, none | missed |
| A gun tier held, person | ≥ 40% | 0–7% (the spread gun; tiers parked) | 5–6% | missed |
| Chain ×3 or more, careful | ≥ 3 | 2 | 3 | missed on desktop |
| Sections the person bot is hurt in | ≥ 5 | 4–6 of 11 | 4–6 of 11 | missed |
| Where the person bot collapses | ≥ 3 sections; ≤ 40% in 20 cols | 1; 67% | 1; 75% | missed |
| Person clears | 6/6 both | 6/6 | 6/6 | met |
| Person median rank | C | 57.8 C | 72.7 B | met |

Play hashes at the end: drain on **25bac5e7**, drain off **454f389a**, and
with the carousel off **18b11d7f** / **9262c5ef**, all unchanged since
`ex-r11b`.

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
| 1 | 371 / 371, twice in one page (`test-audio.js` 44 → 57); `node build-level.js --check` passes | 0.30 / 0.90 ms | 24 MB in 14 canvases | +12 KB (`audio.js`, `game.js`) | all fixed or deferred (round 2) | pick music A or B |
| 2 | 374 / 375, twice in one page; the one failure is `[rank]`, the person bot's D that Fahad accepted with the desk mouse; `node build-level.js --check` passes | 0.2–0.3 / 0.5–0.7 ms | 24 MB in 14 canvases | +3 KB (`game.js`, `fx.js`) | all fixed, partly true or deferred (round 3) | music: B picked; the rank re-scale comes after all new toys |
| 3 | 371 / 372, twice in one page; the one failure is `[rank]`, the accepted D; `node build-level.js --check` passes | 0.3 / 0.8–0.9 ms | 3.7 MB in 10 canvases at load (ex-r2 the same, measured the same way) | +6.5 KB (`audio.js`, `game.js`) | 1 blocker (fixed at Fahad's word: the turnaround rewritten), 2 should-fixes fixed, 6 nits fixed, partly fixed or recorded (round 4) | the guards in turn (a question); the new turnaround and the lower mix (his ear) |
| 4 | 377 / 377, twice in one page (the two `[dodge]` checks new; the person `[rank]` passes again, 50.3 C, with the review's two bot fixes); `node build-level.js --check` passes | 0.3 / 0.8–1.0 ms | not re-measured: no game change since `ex-r3` | +0 in the game; test-challenge +6 KB | 4 should-fixes and 5 nits, all fixed (the review's outcomes, round 4) | the guards in turn; the new turnaround (his ear); the bots now dodge (a method decision, logged) |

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

### Round 1: the music (2026-12-15)

- **Committed first:** round 0, as `ex-r0` (tagged).
- **Built:** the lullaby is replaced by two 8-bar sketches of a fast
  track, **A and B**. Fahad picks between them on the pause screen.
  - **`audio.js`:**
    - a new primitive, `Audio2.note()`: a 25% pulse wave, a lowpass, a
      6 Hz vibrato, a slide into the note, and a tongued attack;
    - the `Music` sequencer at 152 bpm in sixteenths;
    - the two sketches as data;
    - two layers, decided on bar lines (`Music.nextLayer`).
  - **The voices:**
    - a kick: a box thumped, plus a 1–4 kHz click for a phone;
    - a snare with a triangle body, and a roll into every fourth bar;
    - closed and open hats;
    - a struck tin on the off-beats;
    - a square bass through a 1.2 kHz lowpass, Q 4;
    - the old music box, as a quick arpeggio in sixteenths;
    - the "tin whistle" lead on the pulse wave.
  - **The layers:**
    - **L0**, nothing in reach: kick, snare, eighth hats, bass and
      arpeggio;
    - **L1**, any live toy within `AIM_RANGE`: adds the lead, sixteenth
      hats and the tin;
    - up on the first bar line after a toy comes in reach, down after two
      bars without one, and never two changes inside two bars.
  - **`game.js`:**
    - the music switch, `addSwitch('music', 'Music', 'KeyM')`: on is A,
      off is B, and the line reads "Music: A" or "Music: B";
    - `addSwitch` takes an optional fourth argument: the words for the
      two states, and a function called on change;
    - one line in `update()` tells the music a toy is in reach. It runs
      only while the music plays, draws no random numbers and changes
      nothing in play.
- **The openings, as note names** (one token a sixteenth: `.` holds, `-`
  rests). All eight bars of each are written out in `audio.js`.

  | Bar | Sketch A (E minor: Em D C D, Em D C B) | Sketch B (D dorian: Dm G Dm C, Dm G F C) |
  |---|---|---|
  | 1 | `B5 . - E5 . - A5 . - B5 . G5 . E6 . .` | `- - A5 . A5 - D6 . - C6 A5 - F5 . G5 .` |
  | 2 | `- A5 B5 D6 . B5 . - A5 . F#5 . E5 F#5 A5 .` | `B5 . - G5 - D5 - G5 B5 . - A5 . G5 . .` |
  | 3 | `E6 . - G5 . - C6 . - D6 . E6 . G6 . .` | `- - A5 . A5 - D6 . - E6 F6 - E6 . D6 .` |
  | 4 | `- F#6 E6 D6 . A5 . - B5 . A5 . F#5 . D6 .` | `C6 . - G5 - E5 - G5 C6 . - B5 . A5 . .` |

  - Neither opens on a run up the scale from the tonic, nor with a
    fourth on the first downbeat.
  - **A** opens on the fifth and falls a fifth, in a 3-3-3 grouping
    against the beat.
  - **B** opens on a rest, with staccato repeated notes and the dorian
    B natural.
  - **Known tune?** I don't recognise either, and I wrote them to avoid
    the stock shapes. This is my judgment, not proof. The round 2
    reviewer writes them out cold, and Fahad hums them.
- **§8.6's measurable bars, each sketch** (through the 300 Hz high-pass
  unless it says otherwise; the shot peaks at −24.3 dB):

  | Bar | Target | A | B |
  |---|---|---|---|
  | Tempo, heard from the hats | 152 bpm in 16ths | 128 of 128 onsets, 152 bpm (the measure reads about 0.3 low) | the same |
  | Lead notes a second, heard | 4–6 | 4.51 (57 of 57) | 4.51 (57 of 57) |
  | Percussion onsets a second, heard | ≥ 6 L0, ≥ 9 L1 | 6.97 / 10.13 | 6.97 / 10.13 |
  | A kick on beat one of every bar | yes, within 6 dB of the snare | all 8 bars, −33.6 to −34.5 dB; −2.2 dB from the snare | all 8; −1.9 dB |
  | Music peak against the shot | the shot on top | −26.5 dB (L0 −27.9) | −26.3 dB (L0 −28.5) |
  | Music RMS, 8 bars | ≤ old + 3 dB (old −45.4 dB) | −45.4 dB | −45.7 dB |
  | 5-note interval runs shared with the old tune or the jingle | none | none of 51 | none of 56 |
  | The quietest footstep over the music's median 35 ms (an existing check) | above it | −47.2 over −48.3 dB | −47.2 over −49.3 dB |
  | Every part heard on a phone | > −40 dB | lead −32.3, bass −34.3, arp −38.0, kick −33.4, snare −31.2, hat −36.6, tin −33.8 | about the same |

  A and B share two 5-note runs with each other. Nothing asks them not
  to, since Fahad keeps one.
- **What the levels cost.** The footstep check gates the mix, more than
  the +3 dB RMS allowance. With a held lead, the music's median moment
  stood at −41.8 dB, over the footstep's −47.2. So:
  - the lead has a tongued attack, falling to a fifth of its level within
    40 ms;
  - the bass is at 0.012;
  - the arpeggio's tines are 70 ms long.

  The music ends up at the old track's RMS, not above it, with about
  1 dB to spare on both the footstep and the shot.
  **For Fahad's ears:** if the lead sounds too plucked, the footstep
  check is what holds it there.
- **Checks:** `test-audio.js` goes from 44 to 57 checks.
  - The old three-part music check became one per sketch, with seven
    parts and both layers.
  - The footstep check now holds over both sketches.
  - New: RMS against the old track; tempo per sketch; kick per sketch;
    percussion onsets per sketch; lead per sketch; the melody runs; the
    layers; the switch.
  - The stray-sample sweep now covers `note()` too.
  - **The duck check was fixed:** it compared the 0.15 s before a kill
    with the 0.15 s after. With drums in the track that compares one beat
    with another, and with the tempo broken it failed with the duck
    untouched. It now compares the same window with and without the kill.
- **Every new check broken on purpose**, each in a `_mut/` copy (copies
  deleted after):

  | Break | Failed |
  |---|---|
  | arpeggio at 0.002 | [music] A and B (arp under −40) |
  | lead held at full level | footstep, RMS |
  | bass at 0.05 | parts/peak A and B, footstep, RMS |
  | the RMS bar's baseline at −48.5 | RMS alone |
  | 140 bpm; 153 bpm | [tempo] A and B (139.7; 152.7) |
  | no kick on bar 1 of A's pattern | [kick] A alone |
  | L0 hats thinned in A | [drums] A alone |
  | the lead on even bars only | [lead] A and B |
  | A's bar 1 set to the old tune's opening | [melody] alone |
  | B's bar 8 set to the jingle's C E G C E | [melody] alone (shared 4,3,5,4) |
  | a layer may change after one bar | [layers] alone (it was not caught by the first version of the check, which fed a pattern that never brought the layer down. Rewritten with patterns that force changes, then caught.) |
  | the switch not telling the music | [game] the music switch alone |
  | `killToy` without its duck | [duck] alone |

  The unbroken tree passed 57 of 57. The stray-sample sweep's new `note()`
  half was not broken: in Chromium an oscillator emits nothing before its
  start, the same reason its `tone()` half has never failed.
- **The bots, unchanged by the music:**
  - `EX.start()` in a fresh page gives every row of the round 0 table,
    on both cameras, figure for figure;
  - run again in a fresh page with the music started on a live context,
    the scorecard's raw output is identical (35,287 characters each). The
    game told the music a toy was in reach 37,815 times in that run;
  - the twelve suites' bot checks pass as before;
  - the sound draws on its own random (`[random]` passes).
- **The stills:** `scorecard/ex-r1-contact.png`, the same eight cameras.
  Nothing visible changed. The pause screen gains one line, "Music: A
  (M)".
- **For Fahad** (in `FOR-FAHAD.md`, §2, "Listening"):
  - pick A or B;
  - say whether the lift when a toy comes near is felt;
  - hum the first four bars of each.

### Round 1's review: the outcomes (2026-12-15, at the start of round 2)

`REVIEW-EX-R1.md`: two blockers, both on originality, and seven nits.
**Fahad's decision on the two blockers (2026-12-15): "rewrite them".**

**The rewrite.** Each sketch keeps its character (A's dotted 3-3-3 hook,
B's staccato repeated notes and dorian B natural), its chords, its drums
and its note count bar by bar, so §8.6's figures (lead notes a second,
onsets, tempo, levels) are unchanged: `test-audio.js` 58 of 58.

| Bar | Was | Now | Why |
|---|---|---|---|
| A 7 (C) | `C6 . - G5 . - E6 . - D6 . C6 . B5 C6 D6` | `C6 . - G5 . - E6 . - D6 . C6 . F#5 A5 B5` | E D C B C D is Korobeiniki's run. The pickup now climbs the B chord (F♯ A B) into bar 8's D♯. |
| B 3 (Dm) | `- - A5 . A5 - D6 . - E6 F6 - E6 . D6 .` | `- - A5 . A5 - F6 . - E6 C6 - D6 . A5 .` | A D E F E D is Bella Ciao's contour. Now a leap of a sixth from A to F, falling through E and C to D, and back to A. |
| B 7 (F) | `A5 . A5 - F5 . A5 . - C6 . D6 E6 . F6 .` | `A5 . A5 - F5 . A5 . - C6 . B5 A5 . G5 .` | A C D E F E (into bar 8) is Greensleeves' opening. Now the third step of the falling sequence bars 5 and 6 begin (F E D C, D C B A, then C B A G). |

**The openings now, as note names** (the four bars Fahad hums):
- **A:** B E A, B G E | A B D B A F♯ E F♯ A | E G C, D E G | F♯ E D A B A F♯ D
  (unchanged: the review didn't recognise it).
- **B:** A A D C A F G | B G D G B A G | **A A F E C D A** | C G E G C B A.

**Known tune?** I don't recognise any of the three new bars, and I have
no doubt that I can name. That is my judgment; the round 3 reviewer
writes them out cold, and Fahad hums them.

**The check.** `test-audio.js`'s `[melody]` gains a second check: no run
of six lead notes (five intervals) shared with Bella Ciao, Greensleeves or
Korobeiniki, each written in A minor from memory of its well-known
opening (28, 37 and 37 notes). Six, not five, because at five the
review's own search found many generic hits (scale steps, neighbour
turns), and so does this one: A shares B D F♯ E D with Korobeiniki's
D F A G F; B shares three falling scale runs. At six, none.
- **Broken on purpose:** with round 1's three bars put back (a copy of
  `audio.js`), the six-note search finds all three: Bella Ciao
  (A D E F E D, B bar 3), Greensleeves (A C D E F E, B bars 7–8) and
  Korobeiniki (E D C B C D, A bar 7). In the page, a copy with B's bar 3
  put back fails `[melody]` six-note alone (see round 2's breaks).

**The other findings:**

| Finding | Outcome |
|---|---|
| B-1, B-2 (blockers) | **Fixed**, above. |
| N1: the loop is 12.6 s, not ≥ 45 s | **Deferred** to the round that writes the 32 bars from Fahad's pick, as the plan intends. |
| N2: nothing measures the L1 share | **Fixed:** `scorecard-ex.js` now walks `Music.nextLayer` over each run's bars, with the game's own in-reach test, on game time. Reported per round from round 2. |
| N3: the shot's peak margin is 1.2–2.0 dB | **Deferred** to the 32-bar round: true, and nothing in round 2 touches the levels. L2's doubled bass and crash must re-run `[music]`. |
| N4: the duck is 0.55, §5 asks 0.75 | **Deferred to Fahad** (sound, not one of §8.6's measured bars). |
| N5: going on after a pause restarts at bar 1 in L0 | **Deferred to Fahad** (whether it is audible). |
| N6: the music pill is 82 × 28 px on a phone | **Partly true:** measured, and the same size as round 0's shake pill, so not new. Deferred to round 7 (lens: phone and touch). |
| N7: `play()`'s `which` is never used | **Fixed:** removed. |
| For Fahad: the music box the quietest on a phone; B's bass thinner; the lift heard most of the time by a slow player | **Deferred to Fahad**, in `FOR-FAHAD.md` §2 as before. |

### Round 2: the combat pass, step 1 (2026-12-15) — stopped mid-round on a decision, then finished (below, "Round 2, finished")

- **Committed first:** round 1 with its review's fixes, as `ex-r1`
  (tagged). That tree passes all twelve suites in a copy: 372 of 372.
- **Bands written before building:** in the plan, round 2.
- **Built** (uncommitted):
  - **four toys:** a soldier on the first duct's far lip (col 52), a
    soldier on the upper shelf (col 106), a mouse on the desk past the
    glass (col 164), a soldier at the landing (col 171) penned by a new
    floor block at col 175. Why each spot, and why not the review's, is in
    the plan. 13 toys become 17;
  - **a map check** (§8.5): no toy's patrol within `AIM_RANGE` of a
    climbable or the cushion;
  - **`SPRING` 12**, the rewind rule unchanged; the HUD shows 12 pips;
  - **hints that clear once done:** `say(text, done)`; the fire, rewind,
    climb, cushion, pencil, gap, run-down toy, toy-box and stuck hints each
    fade within 0.6 s of being followed (taste call 11);
  - **a hit flash** (`Fx.hitFlash`, white, 3 frames, at the strike) on a
    hit that does not kill, and **a pickup sparkle** (`Fx.sparkle`, eight
    brass glints) on a key taken;
  - `parseLevel` lists the toys left to right. Read row by row, the shelf
    soldier and the desk mouse came first, and a dozen checks took "the
    first soldier" or "the first mouse" to be them.
- **Test fixes for a toy above the floor:** the readability checks in
  `test-room.js` and `test-game.js` drew the desk mouse with the camera
  at the floor and measured "0% of 0 pixels"; the camera now rises with
  it, and every place must draw pixels. `test-game.js`'s floating check
  now uses the game's own standing rule (the desk is not `#` or `=`).
- **New checks, and their breaks:**

  | Check | Break | Failed |
  |---|---|---|
  | `[melody]` six notes against three known tunes (round 1's fix) | B's bar 3 put back | `[melody]` six-note alone (Bella Ciao 5,2,1,−1,−2) |
  | map: no toy near a climb (`build-level.js`) | a soldier on the floor at col 115; a mouse on the seat | both refused |
  | `[hints]` (test-teach) | the clearing line removed | `[hints]` alone (every hint stood 4.5 s) |
  | `[hit flash]` (test-feel) | no flash; a flash on the kill too | `[hit flash]` alone, both (0 flashes; 1 on the killing frame) |
  | `[sparkle]` (test-feel) | no sparkle | `[sparkle]` alone (0 glints) |
  | `[readable]` raised camera (test-room) | camera back at 0 | `[readable]` alone (the desk mouse, 0 of 0 pixels) |

  Each break failed its own check and nothing else in its suite; the
  copies were deleted. **Readability at the new spots** (`test-room.js`):
  the duct soldier 100%, the shelf soldier 95%, the desk mouse 93%, the
  landing soldier 100% (bar 70%; the floor mouse at col 94 is still the
  lowest, 78%).

- **The scorecard, all four toys, `SPRING` 12** (desktop / touch), against
  the bands:

  | Measure | Band | Desktop | Touch | |
  |---|---|---|---|---|
  | Longest kill gap, spanning the climb | ≤ 11 s | 11.3 (cols 96–160) | 11.0 | **missed on desktop** |
  | ...not spanning it | ≤ 8 s | 3.1 | 3.3 | met |
  | Kills in the first 30 s | ≥ 6 | 7 | 7 | met |
  | Toy on camera | ≥ 55% | 58% | 64% | met |
  | Fire held, careful | ≥ 11% | 11–12% | 12% | met |
  | Fire held, person | ≥ 4% | 3–5% | 3–5% | **missed** (3% on some seeds) |
  | Shots fired at the careful bot | 4–12 | 3 | 3 | **missed** (as R0: the new soldiers die first) |
  | Toys stopped by the sprayer | ≥ 7 of 17 | 5–6 | 6 | **missed** |
  | Decisions per 10 s; fewest | ≥ 5; ≥ 2 | 5.7; 2 | 5.9; **1** | **missed on touch** |
  | Sections the person bot is hurt in | ≥ 3 | 3–4 | 3–5 | met |
  | Careful time | 43–50 / 41–50 s | 43.9–44.2 | 42.4–42.5 | met |
  | Walker / sprayer collapses / careful / person | 0, ≥ 4, 6, 6 | 0, 4, 6, 6 | 0, 6, 6, 6 | met |
  | Person median rank | C | 40.4 C | **35.0 D** | **missed on touch** |
  | Collapse to control | ≤ 2 s | 0.42–1.10 | 0.42–1.10 | met |

  Person collapses moved: from 90% at the toy box to **every seed once at
  col 244** (the two soldiers), then the toy box: 2 sections, 58% / 50% in
  one 20-column window.
- **The suites with round 2:** all pass but test-challenge `[rank]`
  (person median D) and test-game's `[assist]` and two `[playthrough]`
  checks (its own bot no longer clears).
- **The diagnosis** (copies with one change taken back, both cameras):

  | Copy | Longest gap | Person median | Collapse at 244? |
  |---|---|---|---|
  | as built | 11.3 / 11.0 | 40.4 C / 35.0 D | every seed |
  | `SPRING` 8 | 11.3 / 11.0 | 40.4 C / 35.0 D (the same runs) | every seed |
  | no new toys | 17.4 / 16.9 | 48.8 C / 48.9 C | none |
  | without the duct soldier | 11.2 / 11.0 | 42.6 C / 39.2 D | every seed |
  | without the shelf soldier | 12.2 / 12.2 | 38.7 D / 61.2 C | every seed |
  | **without the desk mouse** | **16.5 / 15.8** | **49.9 C / 43.1 C** | **none** |
  | without the landing soldier | 11.3 / 11.0 | 43.3 C / 36.6 D | every seed |
  | the mouse on the pile top instead | 11.0 / 10.6 | 37.8 D / 62.6 C, two touch seeds loop 18 times at col 245 | every seed |

  - **The desk mouse is the toy that closes the gap,** the only new kill
    between cols 96 and 203, **and the toy that costs the rank:** it hurts
    the person bot just before flag 3, the flag records the lower wind,
    and the two soldiers at 242–248 then collapse it once on every seed.
  - **The landing soldier does nothing for the gap:** a running drop lands
    past it, and the careful bot never kills it.
  - **The spring** changes no person-bot result; the sprayer stops 6–7
    with 8 shots and 5–6 with 12.
  - Without the desk mouse, test-game's bot clears again, but its no-help
    run (`[assist]`) and test-challenge's `[toggle]` (the sprayer with
    free aim) still fail. The other new toys have checks to answer for.
- **Why it stops here.** The band rule says revert the desk mouse, which
  gives back the rank and loses the gap, the round's main point. The plan
  also allows keeping the person bot at C "by re-scaling the toy share of
  the rank", but the rank table is Fahad's open taste call 2. That is a
  target needing a decision he hasn't made, which is one of the plan's
  stop rules. The options are in `FOR-FAHAD.md`.

### Round 2, finished (2026-12-15), after Fahad's decision

**The decision** (relayed by the coordinator): **"Yes, keep the mouse".**
The desk mouse stays at col 164, and the rank's toy share and band stay
as they are.

- **Deferred: re-scaling the rank.** It is done once, after all the new
  toys are in (round 3's bursts and guards add more), not toy by toy.
  Until then **the person bot's D on touch (36.6) is a known, accepted
  miss**, by Fahad's decision, and so is test-challenge's `[rank]`, which
  now reads a person median of 39.9 on its own runs, a D by 0.1. The
  check is not changed: it is right, and the miss is accepted.

**The landing soldier: dropped.** The coordinator's rule: move or drop,
whichever gets more kills. Kills over the careful, person and sprayer
bots, six seeds each (desktop):

| Copy | Kills | Band cost |
|---|---|---|
| where it stood (col 171) | 162 | none new (never killed) |
| dropped, with its book | 170 | none |
| moved to col 216, a book at 212 | 175 | careful bot's touch time 51.1 s (band ≤ 50); a 8.6 s gap on touch (band ≤ 8) |
| col 215, books at 212 and 218 | 175 | careful bot collapses, 50.8–52.3 s on desktop; the sprayer loops to 120 s |
| col 217, a book at 213 | 175 | person median D on both cameras (35.1 / 38.2) |

Past the pencils (cols 175–210 are in sight of them) the soldier was
killed every careful run, but every spot cost a band, and a change that
misses its band is reverted. Dropped, there are more kills than with him
where he stood (the person and sprayer bots get further), and no band
moves. **16 toys, not 17.**

**test-game's own bot, `[assist]` and two `[playthrough]`: the check's
bot was wrong, and is fixed.** Traced (the hit log and the bot's state
every quarter second):
- it is not the desk mouse: the bot was never hurt on the desk;
- a copy with **no new toys and the 12-shot spring** failed the same
  way, and one with **all the toys and an 8-shot spring** cleared every
  seed;
- the cause: this crude bot fires at nothing on the walk from a flag, so
  it reached the jack under the bookcase (col 283) empty, and its rule
  was to hold fire again only once the spring was full. That is 3.6 s
  with 12 shots (2.4 s with 8), stood in front of the open jack. It was
  shot down there on 7 of 9 seeds, gave up on the jack, and the guarded
  box would not open.
- **The fix, in the bot:** with a toy in its sights it holds fire again
  at half a spring, as a person facing a toy fires with what is wound.
  Seeds 1–8: all clear, one collapse each, 45.5–46.1 s. (Firing as soon
  as a toy is in sight also cleared all eight, but every run was then the
  same 41.0 s, which fails the check's own "three seeds are three runs".)
- **Broken on purpose:** the old rule back in a copy fails `[assist]`
  and both `[playthrough]` checks, and nothing else in test-game
  (72 of 75: the bot collapsed at the squad, col 250, and stalled).

**test-challenge `[toggle]`: fixed by dropping the landing soldier, not
by the check.** With him gone, planted aim costs the sprayer 525 wind to
the toys over seeds 1–3, and free aim 300 (it was the other way round,
with free aim collapsing 21 times). No change to the check.

**test-challenge `[readable]` (the rusty soldier's wind-up): a new
failure, fixed in the map.** Dropping the landing soldier broke it: the
check reads the wind-up against the common tones behind every soldier's
start, and the duct soldier started at col 52, where the plain wall
(luminance 0.081) meets a bright one (0.568, from col 53). With the
shelf soldier's dark spot (0.057) as well, the pooled range was
0.057–0.250, and no pixel can be 3 : 1 against both ends: wind-up 0
pixels, march and stand 0. The landing soldier's plain spot had hidden
that. **The duct soldier now starts at col 50**, the same lip and
patrol, in front of the plain wall: wind-up 31–33 pixels, march and
stand 16, as before round 2. The scorecard is unchanged by it but for
the person bot's desktop median (43.3 → 40.9, still C). For the review:
the check pools every spot's tones, so a toy in front of a bright patch
can fail it however the sprite is drawn.

**The scorecard, final tree** (16 toys, `SPRING` 12; desktop / touch),
against the bands (none moved):

| Measure | Band | Desktop | Touch | |
|---|---|---|---|---|
| Longest kill gap, spanning the climb | ≤ 11 s | 11.3 | 11.0 | **missed on desktop** by 0.3 s (17.4 at R0) |
| ...not spanning it | ≤ 8 s | 3.2 | 3.3 | met |
| Kills in the first 30 s | ≥ 6 | 7 | 7 | met |
| Toy on camera | ≥ 55% | 56% | 65% | met |
| Fire held, careful | ≥ 11% | 11–12% | 12% | met |
| Fire held, person | ≥ 4% | 3–4% | 3–5% | **missed** |
| Shots fired at the careful bot | 4–12 | 3 | 3 | **missed** (3–4 at R0) |
| Toys stopped by the sprayer | ≥ 7 | 6 of 16 | 6 of 16 | **missed** |
| Decisions per 10 s; fewest | ≥ 5; ≥ 2 | 5.4–5.5; 2 | 5.6–5.7; **1** | **fewest missed on touch** (1 at R0) |
| Sections the person bot is hurt in | ≥ 3 | 3–4 | 3–5 | met |
| Careful time | 43–50 / 41–50 s | 44.0–44.1 | 42.4–42.5 | met |
| Walker / sprayer collapses / careful / person | 0, ≥ 4, 6, 6 | 0, 6, 6, 6 | 0, 6, 6, 6 | met |
| Person median rank | C | 40.9 C | 36.6 D | **missed on touch: accepted** (Fahad) |
| Collapse to control | ≤ 2 s | 0.42–1.10 | 0.42–1.10 | met |
| `draw()` p95 | ≤ 1 ms | 0.5–0.7 (median 0.2–0.3) | | met |
| Readability, every toy spot (`test-room.js`) | ≥ 70% | duct 100%, shelf 95%, desk 93% | | met |

Tracked, not banded: the person bot's collapses are at col 244/245 (the
two soldiers) on every seed, then the jacks and the toy box; the music's
L1 share is 78% / 77% (the finished track's 40–70% belongs to the
round that writes it).

**The misses left, and why none is reverted.** The five misses that are
not the rank (the desktop gap by 0.3 s, person fire held, shots at the
careful bot, the sprayer's toys, the fewest decisions on touch) were
there before the decision. Fahad kept the mouse knowing its cost. Taking
out the duct or shelf soldier instead does not meet the gap and rank
bands either (round 2's diagnosis table above: 11.2 / 11.0 s and a D on
touch without the duct soldier; 12.2 s and a D on desktop without the
shelf soldier), and the other misses were already short of their bands
at R0 or with no new toys. They carry to round 3 (bursts, the guards in turn, waves), whose bands
must be written against these figures, not R0's.

**The suites, final tree, twice in one page:** 374 of 375 both times;
the one failure is test-challenge `[rank]` (the accepted D, above).
test-game 75/75, challenge 27/28, desk 23, feel 39, jack 23, mouse 19,
rescue 13, room 15, rusty 21, soldier 38, teach 23, audio 58.
`node build-level.js --check` passes. Draw cost: median 0.2–0.3 ms, p95 0.5–0.7 ms over two runs; memory 24 MB in 14 canvases.
Contact sheet: `scorecard/ex-r2-contact.png`.

**Fahad's music pick: "music B"** (2026-12-15, relayed by the coordinator during round 2). Not written in round 2: round 3 first writes B's full 32-bar track (the intro, A′, the relative-major B section, the turnaround, L2 at the toy box) and the ≥ 45 s loop, measures the L1 share (40–70%), and keeps B's melody passing the six-note check. Sketch A and the music switch stay in the code until then; taking them out is round 3's call.

**Not committed:** round 2 waits for its review; `ex-r2` is made at the
start of round 3.

### Round 2's review: the outcomes (2026-12-15, at the start of round 3)

`REVIEW-EX-R2.md`: no blockers, four should-fixes and seven nits.

| Finding | Outcome |
|---|---|
| **S1:** the "HOLD JUMP TO JUMP" hint went 1.07 s after it came up: its done test was true wherever he stood | **Fixed.** Done is now "on the floor past the gap's far edge" (`gapEnd`). `[hints]` (test-teach) gains the gap: fallen in three times at cols 47–48, the hint stands its full 4.5 s at the spawn and on the near lip, and clears 0.62 s after he stands past it. **Broken on purpose:** the old done test back fails `[hints]` alone (round 3's breaks). |
| **S4:** test-challenge's rusty `[readable]` pooled every soldier spot, and the pool hid the shelf | **Fixed, in the check and then in the map.** The check now judges each soldier's start against its own backdrop. Spot by spot, col 106 failed: wind-up 0 pixels, march 0, behind a two-toned wall (0.057–0.250). Cols 106–109 are all two-toned; col 110, the far end of the same patrol, is plain: wind-up 31, march or stand 18. **The shelf soldier now starts at col 110**: same shelf, same patrol (cols 106–110), the bar unchanged. **Broken on purpose:** him back at col 106 fails `[readable]` (round 3's breaks). The duct soldier's patrol in front of the bright counter (col 59) is **partly true, deferred** to round 4's art-and-readability lens: the check reads where toys start, and he goes there only chasing a hero who has passed him. |
| **S2, S3:** five bands missed; the new toys do not fire at the careful bot, and the person bot jumps the duct soldier | **One attempt made, measured, no toy reverted.** See below. |
| N1: the playBot comment said "shot down 7 of 9" | **Fixed:** it now says what the review measured (§4.3: the old rule cleared 1 of 9; it stalled at col 250 on 5, after one or two collapses, and 3 ended at col 302 uncleared after 94–96 s; the rule as it is cleared 9 of 9), and the contract line names the half-spring exception. The decision is logged in round 2's section above. |
| N2: a respawn at flag 1 can put you 6 px from a live duct soldier | **Partly true, not changed:** the review measured no damage in 4 s (grace, then his walk). Moving him was tried (below). Whether it reads as a bug is **for Fahad's eyes**. |
| N3: the two rank measures disagree near C/D on desktop | **True, recorded for the re-scale:** the suite's own runs gave 39.7 (D) in round 3's first run, the scorecard 40.5 (C). Both are inputs to the one re-scale. |
| N4: the L1 share is 78% / 77% | **Fixed in round 3** with the full track (below): 65–68%. |
| N5: the melody check's blind spots | **True, acknowledged in the code; not changed.** Ears are the rest. |
| N6: stale counts ("four toys added"; "≥ 7 of 17") | **Fixed:** `build-level.js` says four were planned and three kept; the plan's band reads "≥ 7 (of 17 as planned; of 16 once the landing soldier went)". |
| N7: the hit flash is 3 × 3 px; whether it fixes "barely registered" | **Deferred to Fahad** (his eyes), with the flash in `FOR-FAHAD.md`'s list. |
| For Fahad: the desk mouse bites the person bot once a run; his ear on B's bars 5–7 and bar 1 | **Deferred to Fahad**, as before. |

**S2 and S3, the attempt.** Copies with one toy moved, all six seeds and four
bots on both cameras (desktop / touch):

| Copy | What it did |
|---|---|
| duct soldier on the near lip, col 44 | a fight for the person bot, but it **collapsed at col 48 nineteen times** (into the duct), median D on both cameras (35.3 / 34.2); shots at the careful bot still 3 |
| duct soldier at the far end, col 66 | **refused by the map check** (`flag-in-range`: his patrol, cols 49–69, comes back past flag 1 at col 55) |
| without the duct soldier | the toy-on-camera share falls **56% → 53%** (band ≥ 55%): **he moves a band, so he stays** |
| shelf soldier at col 104 (the lower shelf) | gap 11.5 s; nothing else moved |
| shelf soldier at col 108 | the fewest decisions on touch 1 → 2; nothing else moved |
| **shelf soldier at col 110** | **the fewest decisions on touch 1 → 2 (met), the sprayer 7 of 16 on desktop (met)**, and the readability fix: kept |
| without the shelf soldier | the gap **11.3 → 12.3 s**: **he moves a band, so he stays** |

**Why no toy fires at the careful bot:** it stops the frame a toy enters
`AIM_RANGE` (260 px) and kills a soldier in two shots; a soldier sees only
within 230 px, then needs his cooldown and a 0.35 s wind-up, and a hit
cancels the wind. No spot changes that arithmetic. **Why the person bot
jumps the duct soldier:** it sees him on one ground frame at col 45, then
jumps the duct and lands past him; its 0.2–0.4 s reaction never lands on
the ground. Both are traced, not guessed.

**The misses that remain, with their figures (round 2 final, desktop /
touch):** the gap across the climb 11.3 / 11.2 s (band ≤ 11); person fire
held 3–4% / 3–5% (≥ 4%); shots at the careful bot 3 / 3 (4–12); the
sprayer's toys 7 / 5–6 of 16 (≥ 7: met on desktop); the person rank 40.5 C
/ 37.0 D (accepted). The desk mouse is exempt: Fahad kept it. Round 3's
bands are written against these figures.

### Round 3: the music in full, and the combat pass, step 2 (2026-12-15)

- **Committed first:** round 2 with its review's fixes, as `ex-r2`
  (2b89ba0, tagged). Round 3's work in the same files was kept out of it
  by staging round 2's versions as blobs. Before the commit, that tree's
  changed suites ran in a fresh page (test-teach 23/23, test-challenge
  27/28, the one failure the accepted `[rank]`), and the scorecard ran on
  a copy of it; the whole twelve ran on the round 3 tree below.

#### The music: sketch B's full track

**Written out** in `audio.js` (one token a sixteenth, a bar a line, as
before), in D dorian with the B section in F:

| Bars | Section | Chords | Lead |
|---|---|---|---|
| 1–2 | Intro, once | Dm, A | none: a tin ratchet in quarters, eighths, then sixteenths, into the kick |
| 3–10 | A | Dm G Dm C, Dm G F C | the sketch Fahad heard, unchanged |
| 11–18 | A′ | Dm G Dm C, B♭ F G C | A A D C A F G · B D G D B E D · F F D A C D F · E C G E G F E · D D B♭ F B♭ C D F · C C A F A C F E · D D B G D G F D · E G E C D E |
| 19–26 | B (F major) | F C Dm B♭, F C B♭ C | C A F G A F · E G E C D · F A F D E F · D B♭ C D F · C A G F C A · G C E G E C · B♭ D G F D C · E G C E G |
| 27–32 | Turnaround | Dm C B♭ C, B♭ A | A A D A F A E A · G G C G E G D G · F F B♭ F D F C F · G G C G E G G · D D F D B♭ F D B♭ · C♯ C♯ E C♯ A G E |

- **The loop:** the intro plays once; bars 3–32 loop, **47.4 s** (§8.6:
  ≥ 45 s; ex-r1's review N1: the sketch looped in 12.6 s). Once through,
  the song is 50.5 s.
- **L2 at the toy box:** from the arena's wall the game asks for L2, which
  adds the bass doubled an octave up and a crash (a struck tin lid) on
  each 4-bar downbeat of the loop.
- **Known tune?** As first written, B section bars 19 (A C F E C D) and 25
  (D F B♭ A F) had **the old lullaby's own shape**, up a third, up a
  fourth, down a step, down a third (its E G C B G A): `[melody]`'s
  five-note check against the old tune failed on them, and they were
  rewritten. I don't recognise any of the new bars as a known tune, and I
  have no doubt that I can name; the turnaround is a staccato figure round
  a repeated pedal note, a device, not a tune I know. The reviewer writes
  them out cold, and Fahad hums them.
- **Sketch A and the music switch came out.** Fahad picked B, and a switch
  that could only bring back the sketch he passed over had nothing left
  to choose; it also doubled the originality burden. A is in git at
  `ex-r2`.
- **The L1 share (§8.6: 40–70%; ex-r2 review N4):** with the full track and
  the 16 toys it was 74–77% on a careful run, and no rule for "a toy in
  reach" alone brought both cameras under 70% (measured: within
  `AIM_RANGE` 74/77%, `FIRE_RANGE` 70/73%, 200 px 63/73%, the toy's own
  sight 74/73%, in front only 74/77%). The share is mostly the hold after
  each toy. **Decision logged: the lift now drops one bar after the last
  toy, not two** (the brief's AIM_RANGE trigger unchanged; the "never two
  changes inside two bars" rule unchanged): **67–68% / 65%**.
- **The shot's margin (ex-r1's review N3):** over 32 bars the parts meet
  more often, and the music's loudest moment came **0.8 dB over** the shot
  (−23.5 dB in L2 against −24.3). `[music]` now asks **3 dB or more under
  the shot in every layer**, written before the mix was changed. Taking
  the lead, drums, tin and bass down 4–4.5 dB from the sketch's levels
  (the music box and hats as they were) meets it: see the suites.
  **For Fahad:** whether the tin whistle still leads over the music box.

`test-audio.js`'s music checks now read the one track over all 32 bars:
the shape (32 bars, the 47.4 s loop, bar 33 is bar 3), the parts heard and
the 3 dB margin in L0, L1 and L2, the footstep over the median moment, the
RMS against the old track, the tempo, the kick on beat one of all 32
bars, the drums' onsets, the lead's rate, the two melody checks, the
layers (L2, and down after one bar), and a new `[game]` check that the
game asks for L1 with a toy in reach and L2 in the arena. The tempo
check's precondition changed from "exactly as many hats heard as booked"
to "99% heard within 10 ms of their booking, 1% at most unbooked": over
the 32 bars the onset rule missed one closed hat on a quiet stretch of the
shared noise and found one in an open hat's decay, so the exact count had
been luck.

#### The combat pass, step 2

**Bands written before building:** in the plan, round 3, against round 2
final.

**Built, measured, and what stayed:**

| Change | Measured alone (desktop / touch) | |
|---|---|---|
| **Bursts:** the soldiers from col 200 on (242, 248, 290) fire a second shot 0.2 s after the first, on the same bearing; a hit between cancels it | every band met: collapses at most 45% / 50% in one 20-col window (band ≤ 50%; R2 55% / 47%); shots at the careful bot 4 / 3; the sprayer collapses 5/6, 6/6 | **kept** |
| **The guards in turn:** the soldier at 290 asleep until the bookcase jack at 283 was stopped 1.2 s (or he came within 100 px), the mouse at 295 after him | **the sprayer collapsed on 0 of 6 seeds on desktop** (band ≥ 4/6) | **reverted**; a question in `FOR-FAHAD.md` |
| **The squad's wave:** 248 after 242 | 66% / 57% of the person bot's collapses in one window (band ≤ 50%) | **reverted** |
| **The runway's wave:** the mouse at 233 after the shelf jack at 228 | shots at the careful bot 2 on desktop (band ≥ 3); person fire held 2% on a seed (band ≥ 3%); with the bursts as well, the same two | **reverted** |
| all four waves and the bursts together | the sprayer 0/6 on desktop; 72% in one window; 4 of 16 toys to the sprayer on touch | — |

So the waves (A1), and with them the guards in turn, are out, and their
code with them: a sleeping toy with no wave to sleep in was dead code.
Round 3 is the bursts, plus the music. **The wave that misses only the
sprayer band is the one Fahad approved by name**, so it goes to him rather
than to a later round's bands.

**New checks, and their breaks** (each in a copy; each failed its own
check and nothing else in its suite; the copies were deleted):

| Check | Break | Failed |
|---|---|---|
| `[hints]`, the gap (test-teach; S1) | the old done test back | `[hints]` alone (22 of 23) |
| rusty `[readable]`, spot by spot (test-challenge; S4) | the shelf soldier back at col 106 | `[readable]`: "col 106 0.057-0.250: winding 0+, march or stand 0 FAILS" (and the accepted `[rank]`) |
| `[burst]` (test-challenge) | no burst (`BURST_FROM` Infinity) | `[burst]`: the late soldier 1 shot, no soldier bursting (and `[rank]`). First run: the check crashed the suite, finding no soldier by `BURST_FROM`; it now picks the later soldiers by the map (col 200) |
| `[burst]` | a hit that doesn't cancel the second shot | `[burst]`: 2 shots after the hit (and `[rank]`) |
| `[music]` the shape (test-audio) | the loop running back into the intro | `[music]` shape: "bar 33 is bar 3 false" |
| `[layers]` | down after two bars, as before | `[layers]` |
| `[game]` the layers asked | the game never asks for L2 | `[game]`: "in the arena: 0" |
| `[music]` the 3 dB margin | the sketch's levels back | `[music]` margin: 0.2 dB under the shot |
| `[tempo]` | the hats sounded 20 ms after their booking | `[tempo]`: 0 of 492 hats heard within 10 ms of their booking |
| `[kick]` on all 32 bars | no kick in bar 1 | `[kick]`: bar 1's beat one at −180 dB |

The audio breaks ran three to a copy, each in a check of its own. The
second copy, run after the onset fix below, failed exactly its three
checks (51 of 54). The first ran before it, and failed its three plus
`[tempo]`, which was then failing on the real tree too.

**Found by the suites, and fixed:**
- **test-game `[pickup]`** ("the spread gun fires three shots": 1) failed
  on round 2's tree as committed: the shelf soldier's new start (col 110)
  is beside the run-down toy (col 109), and the check, which puts the hero
  on the toy at once, lost the gun to his touch. His patrol crosses that
  spot in play either way; the check now puts the toys away first. **The
  `ex-r2` tree carries this one failure** (it was found after the commit);
  round 3 fixes it.
- **test-audio's onset helper** read each 88-sample window as 2.000 ms,
  not 1.9955: every onset time ran 0.23% late, 3.5 ms a bar. Over the
  12.6 s sketches it hid inside the checks' slack; over the 50.5 s song the
  hats drifted half a sixteenth off their bookings, and `[tempo]` failed.
  Fixed in the helper (it also serves `[drums]` and `[lead]`). The real
  lag is 3–7 ms; `[tempo]` matches each booked hat within 10 ms.
- **`[burst]`'s first setup** put the hero behind the squad's wall (cols
  237–238), so the soldier never saw him; it now stands on the side with a
  clear line.

**The scorecard, final tree** (bursts; the music dropping after one bar),
against round 3's bands:

| Measure | Band | Desktop | Touch | |
|---|---|---|---|---|
| **Where the person bot collapses** | ≥ 2 sections, no 20-col window over 50% | 2 sections; 45% | 2; 50% | **met** (R2 final 55% / 47%) |
| **Music L1 share** | 40–70% | 67–68% | 65% | **met** (R2 74–75% / 77%) |
| Longest kill gap, spanning the climb | ≤ 11.3 / ≤ 11.2 s | 11.3 | 11.2 | met (no worse; the ≤ 11 miss carries) |
| ...not spanning it | ≤ 8 s | 3.2 | 3.3 | met |
| Kills in the first 30 s | ≥ 6 | 7 | 8 | met |
| Toy on camera | ≥ 55% | 55% | 64% | met |
| Fire held | ≥ 11% | 11–12% | 12% | met |
| Fire held, person | ≥ 3% | 3–4% | 3–5% | met (the ≥ 4% miss carries) |
| Shots at the careful bot | ≥ 3 | 4 | 3 | met |
| Toys stopped by the sprayer | ≥ 5 of 16 | 6–7 | 5–7 | met |
| Decisions per 10 s; fewest | ≥ 5; ≥ 2 | 5.7; 2 | 5.7; 2 | met |
| Sections the person bot is hurt in | ≥ 3 | 3–5 | 3–5 | met |
| Careful time | 43–50 / 41–50 s | 44.1–44.2 | 42.3 | met |
| Walker / sprayer collapses / careful / person | 0, ≥ 4, 6, 6 | 0, 5, 6, 6 | 0, 6, 6, 6 | met |
| Person median rank | tracked | 32.9 D | 40.7 C | the accepted D, now on desktop |
| Collapse to control | ≤ 2 s | 0.42–1.10 | 0.42–1.10 | met |

Tracked, not banded: near-misses per shot that reached him, person,
4/11 to 7/11 on desktop (round 4's dodge moves them); wind never below 50
for the careful bot (round 5); power held 0–15% / 14–20% (round 6); no
chain yet (round 7). The person bot's collapses: desktop 244 ×6, 249, 250,
267 ×2, 279 ×2, 280 ×2, 282, 284, 286, 302 ×3; touch 245 ×6, 267 ×3, 277,
278, 282 ×2, 283 ×2, 302 ×3.

**The suites, twice in one page:** **371 of 372, both times** (375 at round 2: test-audio 58 → 54, its per-sketch checks now one track's, the A/B switch check gone and the shape and game-layer checks new; test-challenge 28 → 29 with `[burst]`). The one failure is test-challenge `[rank]`, the accepted D (person median 32.1 on its own runs). test-teach 23, desk 23, room 15, mouse 19, challenge 28/29, game 75, feel 39, soldier 38, rusty 21, rescue 13, jack 23, audio 54. `[music]`: 3.1 dB under the shot at the closest (L2 −27.4, L1 −27.6, L0 −29.2 against −24.3); `[tempo]`: 492 of 492 hats where booked, 152.00 bpm. `node build-level.js --check`
passes. Draw cost: median 0.3 ms, p95 0.8–0.9 ms over two runs (band ≤ 1 ms; round 2 logged 0.5–0.7). Memory at load: 10 canvases, 3.7 MB, the same as `ex-r2` measured the same way in the same page (round 2's "24 MB in 14 canvases" was taken at another moment). Page weight +6.5 KB (`audio.js` +5.4, `game.js` +1.1). Contact sheet: `scorecard/ex-r3-contact.png`.

### Round 3's review: the outcomes (2026-12-16, at the start of round 4)

`REVIEW-EX-R3.md`: one blocker, two should-fixes, six nits.

**Fahad's decision on B1 (2026-12-16):** he listened to the turnaround,
bars 27–32, and said: "yes there's a mild resemblence, rewrite the part
that resembles the bloody tears tune". It is rewritten (below).

| Finding | Outcome |
|---|---|
| **B1:** the turnaround's pedal-note figure (bar 27: A A D A F A E A) reminded the reviewer of Castlevania's "Bloody Tears" | **Fixed, at Fahad's word.** Bars 27–32 are new; the figure (one pitch on every other note, a line above) is gone from every bar. New `[melody]` check (test-audio): no lead bar strikes one pitch on every other note three times running. **Broken on purpose:** round 3's bar 27 back fails it ("bar 27: A5 D6 A5 F6 A5"). The two older melody checks still pass. |
| **S1:** the burst gives no warning, and an early full jump clears its first shot and lands in its second (dodged from 30–110 px for one shot, 30–70 for the burst) | **Fixed, by tuning.** The second shot now follows 0.1 s behind (24 px; round 3: 0.2 s, 48 px) and dips below the first's bearing (`BURST_DIP` 0.2, 30 px over 150): a high-low pair. **The dodge window, measured** (a full jump, held 40 frames, started when the first shot is D px from his centre, D in 5 px steps, the hero 150 px off): one shot 30–110 px (85 px of D's) at cols 242 and 248; the burst **before 30–70 (35 px), now 30–110, the same D's.** A new `[burst]` check asserts exactly that. **Broken on purpose:** round 3's burst back (0.2 s, no dip) fails it (35 px against 85). Tried first: 0.07 s with a 24 px dip, the same window, but it put 58% of the person bot's touch collapses in one 20-col window (round 3's band: 50% at most), so 0.1 s. |
| **S2:** a sprayer run scored a B (seed 4, 75.0), hidden inside the accepted person-rank failure | **Explained, fixed by S1, and the check split.** *Why:* round 3's second shot, 0.2 s behind the first, outlived the 0.9 s grace after the first hit: a bullet at 240 px/s gains only 50 px/s on a sprayer running at 190, so on seed 4 it caught him at col 269, 25 wind he would have lost anyway, but a beat earlier; its knock-back and grace put him out of step with the guard at col 290, whose shot then missed, and he cleared with no collapse (traced: with the burst off he is hit at 281 and 286 and collapses at 302). The 0.1 s pair lands inside the grace, so it can't chase: **the sprayer is 64.4 C on all six seeds again.** `[rank]` is now two checks: the person's median (Fahad's accepted miss) and "every careful run an A, the sprayer never above a C". **Broken on purpose:** round 3's burst back fails the second on its own ("sprayer ... 75.0B"). |
| N1: the collapse band met barely, and not toward the target | **True; recorded.** With S1's fix: 45% / 50%, still two sections. Round 4's crossfire and dodge are where the spread can come from. |
| N2: thin music margins (shot over L2 3.1 dB; lead 4.08 notes a second) | **Partly fixed.** The new turnaround has 54 lead notes to round 3's 46: the lead is now **4.24 a second**. The shot's margin is **3.1 dB** still (L2's peak, −27.4 dB): the loudest moment is not in the turnaround. Deferred: any added voice must re-measure it. |
| N3: the kill isn't checked against the music | **Fixed.** `[music]` now asks 3 dB or more under the kill too, in every layer: the kill is −20.1 dB through the high-pass, **7.3 dB** over the music's loudest. **Broken on purpose:** the kill at a quarter of its level fails it (below). |
| N4: the person rank fell to 32.9 D on desktop with the bursts | **True; recorded for the re-scale.** With S1's fix: 40.6 C desktop, 37.6 D touch (the accepted miss). |
| N5: the melody check's blind spots | **True, acknowledged.** The new pedal check closes the one figure Fahad heard; any other tune is still ears. |
| N6: `draw()` timing noisy in a hidden pane | **True.** Measured warm, as before (round 4's scorecard). |
| For Fahad / parking lot: the cabinet climb by the cord; the floor mouse; the push-pin after the rulers; the soldier firing from the screen's edge; blink frames; the touch pads over the floor | **Parking lot** (below). Out of round 4's scope; the soldier at the screen's edge is round 4's art-and-readability lens's to look at. |

**The suites, `ex-r3` as committed** (this tree): every suite twice in one page, **370 of 371 both times**; the one failure is the first `[rank]`, the person median (35.6 D), Fahad's accepted miss. test-challenge 30/31 (`[burst]`'s dodge and the split `[rank]` new), test-audio 55/55 (the pedal check new). `node build-level.js --check` passes. The scorecard on this tree is the "R3 final" column of round 4's bands in the plan.

**The new turnaround** (D dorian / F major, Dm C B♭ C | B♭ A, 152 bpm, the
same kits: four on the floor, the galloping bass). The lead climbs while
the bass falls: two bars of arpeggios from low in the range, a figure (a
third down, a leap up, a step run to the top and back) twice, a step
higher the second time, then a climb to B♭6 that falls a half step into
the A chord:

| Bar | Chord | Lead |
|---|---|---|
| 27 | Dm | D5 F5 A5 C6 D6 E6 C6 A5 D6 |
| 28 | C | C5 E5 G5 C6 D6 E6 D6 G5 C6 |
| 29 | B♭ | D6 B♭5 F6 D6 E6 F6 G6 F6 E6 |
| 30 | C | E6 C6 G6 E6 F6 G6 A6 G6 F6 |
| 31 | B♭ | F6 D6 B♭6 A6 G6 F6 G6 A6 B♭6 |
| 32 | A | A6 E6 C♯6 D6 E6 G6 F6 E6 C♯6 |

- **Known tune?** I don't recognise any of it. Two drafts were thrown out
  on the way: a first bar 27 that opened A D F E D, the opening intervals
  of the Godfather's love theme, and a bar 30 of C D E G E A G E, close to
  "Oh! Susanna"'s opening; and a bar 31 the six-note check caught
  (A F G A B♭ A: Greensleeves' B G A B C B). No doubt remains that I can
  name. Fahad hums it.
- **It starts 41.1 s into the track** (bar 27 of the first time through),
  and every 47.4 s after.
- **Re-measured** (test-audio, 55 checks): the loop **47.37 s** (unchanged);
  the shot 3.1 dB over the music's loudest; the lead 4.24 notes a second;
  the old-tune and the three-tune checks pass. **The L1 share** 67–68% /
  65% (round 4's scorecard, unchanged: the share is set by the toys).

### Round 4: bullets you can dodge (2026-12-16)

#### First attempt: stopped mid-round on the baseline

- **Committed first:** round 3 with its review's fixes, as `ex-r3`
  (c2fd8de, tagged). The plan's round 4 bands section was kept out of it
  as a blob.
- **Bands written before building:** in the plan, round 4, against R3
  final (the `ex-r3` tree, scorecard in a fresh copy).
- **Built and measured:** the dodge rule (careful and person jump a shot
  whose path meets them within 0.5 s; the person 0.2–0.4 s after it is
  fired, from its own generator), and the jack's fan (once a pop, three
  130 px/s shots, on its bearing and 15° either side, in place of aimed
  170 px/s shots every 0.75 s). Each measured alone in a copy.

| Measure (band) | R3 final (old bots) | Dodge only | Fan only (old bots) | Both |
|---|---|---|---|---|
| Near-misses per hit, person, pooled (≥ 1.0) | 0.51 / 0.84 | 0.87 / 0.72 | 0.35 / 0.39 | **1.08 / 1.00** |
| Shots at the careful bot (≥ 4) | 4 / 3 | 2 / 3 | 11 / 6 | **11 / 6** |
| Most person collapses in 20 cols (≤ 50%) | 45% / 50% | **73%** / 59% | 52% / 55% | **78%** / 50% |
| Person collapses, desktop | 244 ×6, 249, 250 ×2, 267 ×2, 279, 280 ×4, 282, 302 ×3 | 48, 72 ×2, 244 ×3, 267 ×10, 278 ×3, 279, 281, 286 ×4, 302 | — | 48, 72 ×2, 244, 267 ×10, 278 ×3, 286 ×5, 302 |
| Fire held, person (≥ 3%) | 3–5% / 3–5% | **2–3%** / 3–5% | 3–5% / 3–5% | **2–4%** / 3–4% |
| Fire held, careful (≥ 11%) | 11–12% / 12% | 12% / 13% | 11% / 11% | **10–12%** / 11% |
| Sections the person is hurt in (≥ 3) | 3–5 | 4–6 / 3–5 | 3–5 | 4–6 / 3–5 |
| Decisions per 10 s; fewest (≥ 5; ≥ 2) | 5.7; 2 | 5.3–5.6; 2 | 6.1–7.1; 2 | 6.0–7.4; 2 |
| Careful time (43–50 / 41–50 s) | 44.1 / 42.3 | 43.5 / 43.0 | 45.1–47.1 / 44.6 | 43.2–47.7 / 44.6 |
| Person median | 40.6 C / 37.6 D | 29.6 D / 48.4 C | 29.4 D / 53.1 C | 29.4 D / 56.5 C |

Every other band held in every copy (kill gaps, first 30 s, toy on
camera, the sprayer's toys, the four bots' clears, the L1 share 61–70%,
collapse to control).

**What it says:** the bot rule, not the game, moves the collapse window
and person fire held: the round 3 game played by dodging bots already
misses them (the person bot's dodge jumps land it in trouble at col 267,
ten collapses). The fan does what it is for (it makes the near-miss band
with the dodge, and the jacks fire at the careful bot), but with it the
tree still misses three bands. **Both were reverted** (kept in
`_tools/r4-a2-wip.patch`); the round stops here on a question about the
baseline (the plan, round 4, "stopped mid-round"). A3, A5 and A7 not
started. No new check was written, so none was broken; the twelve suites
were not re-run on this tree (it is `ex-r3`'s code).

#### The coordinator's answer, and round 4 finished

**Decided (the plan, round 4, "Method decision"):** change the dodge rule
once, then re-baseline; a dodge that would land in a hole or on a pin is
declined and counted; the rule is then frozen; the odd moves are
explained before the new baseline is used; both baselines are kept. The
round's scope became the dodge rule and the jack's fan; **A3, A5 and A7
are deferred to the layout rework** (its round 6), not dropped.

**The dodge rule, as changed** (`test-challenge.js`, `run()`): a shot is
a threat if it would meet his box within a second with him going on as he
is; he jumps only if a full jump started now, on his current run,
simulated frame by frame from `JUMP` and `GRAV` against the shot's speed
and height, keeps him clear until it has passed, the landing included; a
jump that would land in a hole or on a pin is declined and counted by
column; the person bot acts 0.2–0.4 s after each shot is fired; while the
dodge lasts he keeps the run and fire key he had. The scorecard gains two
tracked rows: dodges (careful; person) and declined dodges by column.

**The odd moves, explained** (the plan has the detail):
- the walker and the sprayer: identical, run for run, old bots and fixed;
- person fire held 2%: the first rule's dodges let the in-the-air branch
  drop the fire key; fixed (3–4% / 3–5%);
- shots at the careful bot 4 → 2: a dodge at col 218 moves its timing so
  the squad soldier at col 242 dies before his burst; real, not a bug;
- the collapse window 45% → 74% (desktop): the person bot now survives the
  squad more often and collapses at col 267 instead (8 there). *Corrected
  by round 4's review (below): the careful bot declines a dodge at col 262
  every seed, and the col-267 collapses are falls into the hole at
  265-267 from an old bot habit, not the guard.*

| Measure | R3 final, old bots | R3 final, fixed bots | + the jack's fan | Band |
|---|---|---|---|---|
| Near-misses per hit, person (pooled) | 0.51 / 0.84 | 0.93 / 0.70 | 1.07 / **0.84** | ≥ 1.0 |
| Shots at the careful bot | 4 / 3 | 2 / 3 | 11 / 6 | ≥ 4 |
| Most person collapses in 20 cols | 45% / 50% | 74% / 59% | **75%** / 46% | ≤ 74% / ≤ 59% |
| Person collapses, desktop (count) | 20 | 23 | 40 | — |
| Fire held, careful; person | 11–12%, 3–5% / 12%, 3–5% | 13%, 3–4% / 13%, 3–5% | 11–13%, **2–4%** / 12%, 3–5% | ≥ 11%; ≥ 3% |
| Careful time | 44.1 / 42.3 | 43.8 / 42.6 | 45.6–47.3 / 44.8 | 43–50 / 41–50 |
| Decisions per 10 s | 5.7 / 5.7 | 5.2 / 5.6 | 6.8–7.0 / 6.0 | ≥ 5 |
| Person median | 40.6 C / 37.6 D | 31.1 D / 49.8 C | 27.5 D / 56.5 C | tracked |
| Dodges, careful; person | 0; 0 | 2 / 3; 0–3 | 3–4 / 2; 1–3 | tracked |
| Declined dodges | — | none | none | tracked |

Every other measure held in every column (kill gaps, the first 30 s, toy
on camera, the sprayer's toys, the four bots' clears, the L1 share,
collapse to control, sections hurt).

**So: the dodge rule is kept; the jack's fan is reverted** (three bands
missed, and the person bot's desktop collapses nearly doubled, 22 of 40
under the bookcase jack at cols 275–282). Its code stays in
`_tools/r4-a2-wip.patch`. **The fan alone, with the old bots** (the first
attempt's table): near-misses 0.35 / 0.39, shots 11 / 6.

**New check, broken on purpose:**

| Check | Break | Failed |
|---|---|---|
| `[dodge]` (test-challenge): careful and person dodge, walker and sprayer never | the dodge switched off in a copy | `[dodge]` ("careful 0, person 0") and the accepted `[rank]`, nothing else (30 of 32) |

**The suites, twice in one page:** **371 of 372, both times** (370 at
`ex-r3`, plus `[dodge]`). The one failure is the first `[rank]`, the
person median (30.3 D on the suite's own runs), Fahad's accepted miss; the
second `[rank]` passes (careful all A, the sprayer at most C). teach 23,
desk 23, room 15, mouse 19, challenge 31/32, game 75, feel 39, soldier
38, rusty 21, rescue 13, jack 23, audio 55. `[dodge]` in the suite's page:
careful 12 dodges, person 7, walker and sprayer 0; **the careful runs
decline a dodge at col 262 on every seed** (the landing would be off the
floor at the toy box's mouth), a second note for the layout rework.
`node build-level.js --check` passes. Draw cost: median 0.3 ms, p95
0.8–1.1 ms over five passes in a hidden pane (band ≤ 1 ms; nothing drawn
changed since `ex-r3`, whose figure was 0.8–0.9; N6's noise). Contact
sheet: `scorecard/ex-r4-contact.png` (the same eight spots, unchanged
from round 3: round 4 changed no art and nothing in the game).

### Round 4's review: the outcomes (2026-12-16, before `ex-r4`)

`REVIEW-EX-R4.md`: no blockers, four should-fixes, five nits. Applied at
the coordinator's word, and `ex-r4` committed at once (the layout rework
re-measures from round 4 final), not at the start of round 5.

| Finding | Outcome |
|---|---|
| **S1:** the dodge's jump ignored ceilings; under the bookcase the person bot "dodged" by rising 0 and 24 px, and was hit | **Fixed, as the code matching the frozen rule** (logged in the plan). A jump whose head meets a solid tile on the way up is no dodge. The arc is now the game's own, stepped at 1/60 s (58 px; N2). |
| **S2:** every person collapse at col 267 was a fall into the hole at 265–267, from an old bot habit (a buffered jump cut to a 6 px hop on landing, then no jump for the gap mid-hop) | **Fixed as a bot bug, logged.** With a gap ahead, the careful and person bots hold a buffered jump 0.25 s from the landing. Measured on and off (the plan's round 4 final table): **col 267 collapses 8 / 3 → 0 / 1**, person collapses 23 / 17 → 10 / 14, the window 74% / 59% → 40% / 50%, person median 31.1 D / 48.5 C → 60.0 C / 51.0 C. Held on every buffered landing, the first try stranded the careful bot in the second duct (col 76, 74 collapses a seed); now only with a gap ahead. Walker and sprayer runs identical. |
| **S3:** the careful bot declines a dodge at col 262 on every seed; the record said none | **Fixed.** The scorecard's row is now "declined dodges by column, careful; person" (262 ×6; none). The plan's and the report's sentences are corrected in place. |
| **S4:** `[dodge]` didn't guard the rule | **Fixed.** A second `[dodge]` check, stepped like `[burst]`'s: a shot a jump clears is jumped and misses (col 12, 90 px); one 5 px off isn't jumped; at col 262 running, a jump into the hole is declined and counted; under the bookcase (col 282), no jump. Its preconditions (the tiles) are asserted. **Broken three ways** (below). |
| N1: the suite count | **Fixed:** 375 at `ex-r3`, **377** now (the two `[dodge]` checks). |
| N2: the arc 4 px optimistic | **Fixed** with S1 (the stepped arc). |
| N3: the dodge costs the person bot on tracked measures | **True, and now reversed by S2:** person collapses 20 / 20 (old bots) → 10 / 14; the suite's own person median **50.3 C**, so the accepted `[rank]` miss now passes. For the re-scale, which is set against the bots as they are. |
| N4: band principles | **Fixed:** one rule, per measure, in the plan: the A2 measures step toward the target, every other is "no worse than the baseline" (careful fire held ≥ 13%); the person collapse count tracked beside its ratio (a scorecard row now). |
| N5: the fan's code only in an ignored folder | **Fixed:** the fan's game code is below, in the report, so it lives in git. |

**Breaks** (each in a copy; test-challenge):

| Break | Failed |
|---|---|
| no clearance test | the stepped `[dodge]` ("5 px off: jumped true"), and `[careful]`'s key by the last flag (11 of 12 runs: the broken rule jumps shots it can't clear) |
| no landing test | the stepped `[dodge]` ("at the hole: jumped true, declined 0") alone |
| no ceiling test | the stepped `[dodge]` ("under the bookcase: jumped true") alone |
| the dodge off | the first `[dodge]` ("careful 0, person 0") and the person `[rank]` (35.6 D: the median's C now rests on the dodge and the pit fix) |

**The jack's fan, kept for the layout rework** (reverted in round 4; this
is its game.js change against `ex-r4`):

```js
// beside JUDDER:
// The jack's fan (round 4, A2): its shots' speed, and the angle between them.
const JACK_SHOT = 130, JACK_FAN = 15 * Math.PI / 180;

// in update(), the jack's 'up' state, in place of
//   if (e.cool <= 0 && sees && onScreen(e)) { fireAt(e, dx, dy, 170); e.cool = 0.75; }
//   if (e.t > 2.4) { e.state = 'drop'; e.t = 0; }
        if (!e.fanned && e.cool <= 0 && sees && onScreen(e)) {
          const a = Math.atan2(dy, dx);
          for (const k of [-1, 0, 1]) fireAt(e, Math.cos(a + k * JACK_FAN), Math.sin(a + k * JACK_FAN), JACK_SHOT);
          e.fanned = true;
        }
        if (e.t > 2.4) { e.state = 'drop'; e.t = 0; e.fanned = false; }
```

**The suites, `ex-r4` as committed:** every suite twice in one page,
**377 of 377 both times** (375 at `ex-r3`, plus the two `[dodge]`
checks). For the first time since round 2 the person `[rank]` passes:
the suite's person median is 50.3 C (with the dodge off it is 35.6 D).
teach 23, desk 23, room 15, mouse 19, challenge 33, game 75, feel 39,
soldier 38, rusty 21, rescue 13, jack 23, audio 55. `node build-level.js
--check` passes. Draw cost: median 0.3 ms, p95 0.8–1.0 ms over three
passes (band ≤ 1 ms). Contact sheet: `scorecard/ex-r4-contact.png`,
remade on this tree (no art or game change since `ex-r3`).

### Round 5: layout 1, the move (2026-12-16)

Layout C2 built exactly (the full log, every moved number and every break
are in `EXCITEMENT-ROUNDS-PLAN.md`, round log, round 5):
- **The map, by hand**, comments kept and corrected; the diff guard
  against the planner's reference equal byte for byte; 320 columns, five
  flags (the limit now five), the hard beat at 276, and a new rule, "a gap
  the jack fires across", broken twice.
- **The scorecard equals the C2 reference run for run** (48 runs, every
  measure but the rank score, which moved only by the time bands' +1 s, 46
  and 91). The reference reproduced `LAYOUT-REWORK-PLAN.md` §3 exactly.
  New, tracked: the fewest-decisions window falls at cols 139–187 (desktop)
  and 139–191 (touch).
- **Suites twice in one page: 374/377 both passes.** The three known
  misses (`[sprayer]` 2/6; `[rank]` the sprayer 77.5 B on four seeds;
  `[toggle]` planted 375 against free 1450 wind) fail with the reference's
  figures, word for word.
- **Re-baselined:** `DESK_LAMP` 221, `GRILLE_COL` 283, `[burst]` and the
  stepped `[dodge]` +15 (the rule untouched), the camera check now "on the
  landing, clear of every toy, short of its flag" (the drop lands at col
  235.6), the bed, slipper and shoebox moved, a second wall socket at
  `P(140)` until round 7, the scorecard's 11 sections, `HX.SPOTS`.
- **Open:** the `draw()` band needs a shown pane, which this session had
  not; hidden, the medians match twin to twin and the p95s are noise.

### Round 6: layout 2, the spread pass (2026-12-16)

The full log, every lever's table and every break are in
`EXCITEMENT-ROUNDS-PLAN.md`, round log, round 6.

- **Round 5 committed** as `ex-r5`, with its review and the layout papers.
  The review's fixes: the gap rule asks for the jack on the floor (M1,
  broken once); the burst comment (N2); `_tools/sync.js` takes its tree as
  an argument (N3). `draw()` in a shown pane (M2) is still open: no window.
- **Every lever was measured alone on the round 5 tree, and none passed
  the keep rule,** so the round's tree plays as round 5's, run for run:
  - **the desk key:** it wins the spread back (19 / 16 collapses, 3
    sections, 37% / 50%, median 40.6 C / 47.1 C). But it makes the level
    harder than the bands allow, with two misses (corrected after review 6,
    M1; first written as three): person fire held under 3% (2.3% on one
    desktop seed at whole percent; 2.3, 2.7 and 2.8 on three seeds at one
    decimal), and the person bot's rank in the suite, D at 37.8 (the mean
    of the two middle runs; the scorecard reads the same six runs as
    40.6 C). The sprayer scores lower with it, which its check wants: not a
    miss. **Reverted by the keep rule, which Fahad's yes was subject to;**
    the coordinator puts it first on the pause's list;
  - **the runway's wave:** no move toward the headline, and careful kills
    in the air 3 (band ≥ 4), after its one tuning pass. Reverted;
  - **the squad's wave:** 11 / 16 collapses, but still 1 section; person
    fire held 2.2–2.3%, after its one tuning pass. Reverted;
  - **A5, the book-pile soldier:** `[readable]` fails at col 211 (backdrop
    0.000), as predicted. Reverted at the gate;
  - **flag 118 → 121 (M3): kept.** At 118 a respawn took a shot from the
    shelf soldier behind you in 5 s standing; at 121, none. It changes no
    measure, and the coordinator ruled it a review fix, not a spread lever.
- **The headline band is missed:** 1 section, 67% / 75% in one window;
  person collapses 6 / 4; the touch median 75.0 B. It goes to Fahad at the
  pause, beside the desk key's table. The layout stays.
- **A3, counted:** 1 place with toys on two heights at once and a clear
  line between them (the runway), against a band of 4. The count is in
  `--curve`, with a floor in `--check`, broken twice.
- **Found:** flag 55, like 118 did, respawns you where a toy reaches you:
  the duct soldier patrols through the flag, a point-blank shot and then a
  contact hit, wind 100 to 50 in 5 s standing (corrected after review 6,
  m2). This has been so
  since before layout C; unchanged, and a note for the pause.
- **Suites twice in one page:** 374/377 both passes, the three known misses only, at the reference's figures. `--check`: ok. Contact sheet:
  `scorecard/ex-r6-contact.png` (the flag now at 121 in the pencils still).
- **Its review** (`REVIEW-EX-R6.md`, no blockers), applied before the tag:
  the key's misses corrected to two (M1); A3's named candidates (M2): the
  mouse under the shelves, built to the planner's spec, **reverted by the
  keep rule** (it made the desktop run easier: 2 collapses, median 61.8,
  the sprayer 0/6 on the laptop); the lip with the bookcase, a jack on top
  of the bookcase, **built once in a copy, measured (3 collapses instead
  of 6, easier) and reverted; then not to be built without Fahad**, as it
  adds a toy to his arena: a pause question. **A3
  stays at 1 place, missed;** a probe that fails if flag 121 goes back to 118 (m1,
  broken on purpose); flag 55's cause corrected (m2); and `_tools/` noted
  as local only, kept out of git by design (m3).

### Round 7: layout 3, the room behind it (2026-12-16)

The full log is in `EXCITEMENT-ROUNDS-PLAN.md`, round log, round 7.

- **Round 6 committed** as `ex-r6` (0a1fe01, tagged), after its review's
  fixes (round 6's entry above).
- **The room, re-composed for layout C** (drawing only):
  - **a school bag** against the wall behind the pencils, the first jack
    and the shelf pair (cols 116–175), at the bed's depth, in place of
    round 5's stopgap second socket;
  - **the rug ends at col 166,** at the runway mouse's right wall, not
    half-way along his runway at 155; the room tests' pinned columns move
    with it;
  - **the slipper** moves from col 266 (behind flag 4 and the lip's
    blocks) to 243, by the head of the bed, short of the squad, and after
    review 7 (M1: standing there it read as a stair onto the squad's wall)
    lies on its side, 22 px high, with no lit top;
  - the bed, shoebox, grille and desk lamp read right where they stand,
    and stay.
- **Play unchanged, run for run:** all 48 scorecard runs hash equal to
  `ex-r6`'s. Readability: 57 places, the worst 78% (band 70%). Coverage:
  0% bare.
- **Its review** (`REVIEW-EX-R7.md`, lens art and readability, no
  blockers), applied: the slipper laid down (M1), with before-and-after
  stills for Fahad; the bookcase try reported with its result, and the
  sprayer's "stopped collapsing" limited to the laptop (M2); the pause's
  wording on the key, "spacing only", the aim switch and where the key's
  collapses land (m1–m4); the bag left, with a taste line (m5).
- **The pause's list is in `FOR-FAHAD.md`**, under "The pause". The work
  stops there for Fahad's go-ahead. Committed as `ex-r7`, tagged.

### Round 8: wind runs down, kills wind you up (2026-12-16)

The full log is in `EXCITEMENT-ROUNDS-PLAN.md`: the "Round 8" section
(scope and bands, written before building) and the round log, round 8.

- **Fahad's go:** "Start round 8", after the pause. `ex-r7` was already
  tagged (8c99d6b).
- **Built, behind a pause-screen switch** ("Wind runs down: on (U)", on by
  default, as "Behind switches first" says):
  - wind falls 1 a second while he is up, except on a climb or in the
    cushion, and never below 25 by the drain alone;
  - a toy his gun stops gives +8, or +14 within 60 px, capped at 100, wound
    on the bar with the key's notch and click;
  - keys, hits, flags and the rank are unchanged.
  - Off is `ex-r7` exactly.
- **The scorecard:** "hurt" no longer counts the drain. It tracks wind
  drained and wound, and toys stopped.
- **The suites:** each holds the switch off while it runs, so its checks
  measure the level as it was. Seven new checks, each broken on purpose:
  `test-game` `[drain]` ×5, `test-teach` `[drain-switch]`, and
  `test-challenge` `[drain]` (the careful and person bots clear every seed
  with the drain on, and the person bot collapses no more than with it
  off).
- **The figures, switch off / on** (laptop; phone):

  | | off | on |
  |---|---|---|
  | person clears | 6/6; 6/6 | 6/6; 6/6 |
  | person collapses (six runs) | 6; 4 | 6; 2 |
  | person median rank | C; B | C; B |
  | careful's lowest wind | — | 74; 73 |

  - Off, all 48 runs are identical to `ex-r7`'s.
  - On, every band is met at Q1's own figures, with no tuning. The
    laptop's collapses are at the band's edge (6 against 6).
- **Short of Q1's aim** (tracked, not banded): the careful bot's wind
  never dips below 50 (its lowest is 73), and the person bot stops 4–7
  toys, not 9. For round 9's tiers and the end of the rounds.
- **Round 7's reviewer, asked to check the section,** answered after the
  measurements. Its point: the bands catch "harder", not "does nothing" or
  "easier".
  - Measured: the careful bot's lowest wind is 75 off and 74 on; the
    person bot's drops (to 19–38 from 25–50).
  - The phone's person collapses fall from 4 to 2.
  - The bands were kept as written. Whether the drain should bite harder
    is left to the coordinator and to Fahad's play.
- **For Fahad:** how to try the switch, in `FOR-FAHAD.md` under "Round 8".
- **Not committed:** `ex-r8` is made after round 8's review.

### Round 8's review: the outcomes (2026-12-16, before `ex-r8`)

`REVIEW-EX-R8.md`, lens systems and tests: no blocker, two majors, five
minors, two nits. Applied by round 9's builder on the coordinator's rulings.

- **M1, the drain didn't reach a player who stops every toy:** the careful
  bot's mean wind was *higher* with the switch on (96.6 against 95.0), and
  a switch with no drain at all passed every band. **Ruled: kills wind him
  only to 75** (`KILL_CAP`); only a key fills the bar. Two revert bands
  added: mean wind, switch on minus off, person at least 3 lower (N5) and
  careful at least 2 lower (N6). Measured: careful −4.4 / −4.4, person
  −6.5 / −6.5; person collapses 6 / 2 and median C / B, as off. Asserted
  in `test-challenge` `[drain]`.
- **M2, the write-up for Fahad:** it now says the phone's 2 collapses
  against 4 mean easier, that a player who stops every toy barely feels the
  drain, and that the cap is what makes it bite. "The careful bot dips
  below 50" is stated as unreachable while the keys are kept.
- **Minors:** a hit at 25.0–25.5 no longer leaves the bar at 0% while he
  stands; `[drain-switch]` now catches a game that ships the drain off;
  the drain rests through the respawn blink (a flag's 50 stays 50); the
  stagger still drains; the switch's button stays in its place in the list;
  the hard-to-see drain is taste call 15, with no art changed.
- **Each fix broken on purpose** and seen to fail alone (six breaks, in the
  plan's log).
- **Re-proved:** switch off equal to `ex-r7` (all 48 runs); the suites
  twice, 385/388 on both passes, the three known misses only; `--check`.
- **Committed** as `ex-r8`.

### Round 9: power grows, and the charge shot — built, measured, reverted (2026-12-16)

The full log is in `EXCITEMENT-ROUNDS-PLAN.md`: the "Round 9" section
(scope and bands, written before building) and the round log, round 9.

- **Built behind one switch** (O, on by default; off equal to `ex-r8`):
  two more run-down toys (desk top col 207, floor col 246) and Q4's gun
  tiers (spread, quicker spring, pellets through; a hit costs one); Q3's
  overwound spring and its cork; the tier and "cork" on the HUD. Twelve new
  checks' breaks each failed their own check alone.
- **Measured against the section's bands, with the drain on and off:**
  - **P5 missed on every rung:** the person bot never passes tier 1. It is
    hit about 2 s after each power-up (the desk mouse after the desk toy,
    the squad after the floor toy, the jacks after the ruler toy).
  - **P4 missed:** with the drain on, the phone's person collapses fall to
    0 against 2 off, with the cork at 2 or 1, with tiers or without.
  - T1 (cork 1) also broke P2 with the drain off (phone 7 against 4): a
    single cork is weaker than a spread pull. T2 and T3 changed nothing for
    the person bot.
  - Held: every clear, rank C / B, the careful bot's cork kills, the drain
    still biting with power on, and switch-off parity (`ex-r8` and `ex-r7`
    hashes).
- **Ruled by the coordinator: no waivers.** Q4 reverted; the cork measured
  alone, missed P4, and was reverted too. The code is `ex-r8`'s, byte for
  byte. The two builds are kept as patches in the shared notes folder.
- **For Fahad:** the pause item in `FOR-FAHAD.md` ("Round 9"), with three
  untested design options (only a collapse costs a tier; a short shield
  after a power-up; the cork as a weaker standalone charge shot).
- **Round 8's reviewer** checked the section (answered after measuring): P4
  is noisy per camera; sum it over both. Passed to the coordinator, who
  ruled no waivers.
- **Not committed:** round 10's builder commits `ex-r9` after round 9's
  review.

### Round 9's review: the outcomes (2026-12-16, before `ex-r9`)

`REVIEW-EX-R9.md` (lens new player): no blockers; the measurements re-run
exactly; the revert complete. Its three majors were all about the write-up
for Fahad, and the coordinator ruled on each:
- **M1:** "too easy" and "a walk" rested on one phone run; by the summed
  bands proposed after measuring, the cork as built would have passed. The
  item now says so. The revert stands.
- **M2:** the reviewer probed the options. A 3 s shield after each
  power-up, without the cork, met every band (collapses equal to power off,
  tier 2 on 12 of 12); "only a collapse costs a tier" was too easy. The
  shield is now the item's most promising retry, with the caveat that 3 s
  was picked after the trace.
- **M3:** a retried cork must cost something (4 turns, or charge only
  standing still).
- **The three known misses** are re-routed from round 9 to round 12's cold
  review, in their check text and in the pause item.

Committed as `ex-r9`.

### Round 10: reasons to play well (2026-12-16)

Lens: phone and touch. The plan's section "Round 10" (scope and bands,
written before building) and the round log, round 10.

- **Built, with no switch** (the section's "play untouched"):
  - split times at each flag against the best's splits, for 1.5 s in the
    HUD's name;
  - the chain (2.0 s between kills; ×n beside the spring; the kill's pitch
    up a major scale a link; no power, no rank);
  - "EVERY TOY" and "NO COLLAPSE" marks on the clear screen, kept with the
    best, with the longest chain on the same line.
- **R2:** the suites pass 390/393 twice, with the three known misses only.
- **R1, play untouched:** the scorecard's 48 runs hash 4534a658 (drain on,
  = `ex-r8`) and 999c5170 (drain off, = `ex-r7`), with `chains3` read as
  `null`.
- **D1–D4 met:**
  - the careful bot reaches ×3 2 / 3 times a run (laptop / phone), with
    its longest chain 3 / 4;
  - the sprayer never passes ×2;
  - a split shows at all 5 flags of every bot run, 1.5 s each;
  - "every toy" is earned by careful 12 / 12 and person 0 / 12;
  - "no collapse" is shown exactly on the runs with none.
- **T1 met:** on two phones the HUD ends 135 px or more short of the
  icons; the marks line fits between the stats and the best line.
  **T2:** two phone stills, in `scorecard/`.
- **Five new checks**, each broken on purpose (eleven breaks; one remade
  stronger, because its first version didn't reach what the check
  guards).
- **R3, met on the coordinator's ruling:** the instrument was too noisy
  (unseeded sheets of one tree differ by 12 px), so it was measured seeded
  instead: 0 px against `ex-r9`, met. The band is unchanged. Contact
  sheets are compared seeded from now on.
- **For Fahad:** the splits reward rushing (the person bot is ahead of the
  careful bot's best at every flag). Asked in `FOR-FAHAD.md`.
- **Tracked:** the plan's "chain ×3 ≥ 3 a run" is met on the phone (3)
  and missed on the laptop (2).
- **Committed** as `ex-r10`, after its review (below).

### Round 10's review: the outcomes (2026-12-16, before `ex-r10`)

`REVIEW-EX-R10.md` (lens phone and touch): no blockers. Play is untouched
and the features do their job on a phone. The coordinator ruled on each
finding:
- **M1:** three real bugs passed the new checks (a fall not resetting the
  chain, the signs swapped, "NO COLLAPSE" stored after a collapse). The
  checks now catch each one, proved by re-breaking.
- **M2:** a bare bot `run()` left in a visible page could save its clear
  over the device's real best, marks and all. `run()` now ends a bot's
  clear and moves him out of the toy box. The review's two lines alone
  weren't enough: he cleared again on the next frame, as measured. A new
  `[best]` check guards it.
- **M3:** the chain's pitch is on the music's D minor pentatonic from D4,
  with no wobble from link 2, so it always rises. The melody checks pass.
- **Minors:** a dark backing behind the split and the ×N, measured where
  they show against the new standing rule (≥ 4.5 median, ≥ 3 brightest
  5%): red 8.2 / 4.0, green 13.2 / 6.5, ×N 10.2 / 9.1. The split keeps its
  two spaces. The ×N no longer shifts the split. The 568-wide HUD overlap
  predates the round and goes to round 12.
- **For Fahad:** green splits only with at least as many toys stopped (the
  reviewer's idea), 2.5 s splits, and listening to the rising kill sound.

### Round 10b: Fahad's six answers (2026-12-17)

Fahad answered the pause after round 10 and said "Yes, build them". The
plan's section "Round 10b" (scope and bands, written before building) and
its log.
- **Built:**
  - a quicker split is green only with at least the best's toys stopped
    by that flag, otherwise signed in plain white. The best keeps the toys
    by each flag. A best from before has no counts, so it shows white
    until a new best time;
  - splits stay up 2.0 s;
  - the first flag moved from col 55 (in the duct soldier's patrol) to 44,
    before the duct;
  - the slipper redrawn as a flip-flop, lying flat at 22 px;
  - the school bag redrawn as a child's backpack (flap, buckled straps,
    zipped pocket, shoulder straps);
  - the wind bar turns slate blue while the drain holds him at a quarter.
- **Play untouched:** all 48 runs equal `ex-r10`'s, run for run, with
  the drain on and off (9fb3f0d5 / 4a45bd61). No bot ever respawns at the
  first flag, so moving it changed no run.
- **The flag:**
  - respawned there with the toys behind it up: 0 hits in 5 s, wind 100
    (at 55: 2 hits, wind 50);
  - with every toy up, no contact. The duct soldier can still take one
    shot across the gap at about 3.5 s. No column the map's rules allow
    avoids that;
  - the start and the other four flags take no shot. Round 10's reviewer
    agreed this probe and col 44.
- **Three new or amended checks**, broken nine ways, each failing only its
  own check.
- **The bar's blue:** 8.4 : 1 against the median and 7.6 against the
  brightest 5% where it shows (740×360). It never comes on with a hit.
- **The art:** no toy reads worse at any spot; coverage unchanged. The
  flip-flop's top is 22 px, nothing on it lighter than luma 0.444, and its
  strap 2 px thin.
- **The seeded contact sheet** differs from `ex-r10` only in the flag's
  cell and the bag's cell.
- **Stills for Fahad:** in `scorecard/`, `ex-r10b-*` (before and after).
- **Committed** as `ex-r10b`, after its review (below).

### Round 10b's review: the outcomes (2026-12-17, before `ex-r10b`)

`REVIEW-EX-R10B.md` (lenses art and readability, plus systems): no
blockers. Play is untouched, and the flag move is fair: the duct soldier's
first shot comes 3.2 s or more after the respawn, and you can stop him
first. The coordinator ruled on each finding:
- **M1:** two real split-rule bugs passed `[splits]`. It now uses a best
  with rising toy counts and checks the best is unchanged after a slower
  run. Both bugs now fail, proved by re-breaking.
- **M2:** the green split is a clear green (`#7fe39a`), not a mint that
  read as white. Worst case 5.42 : 1 on its backing.
- **m3, m5:** `[drain-held]` checks the bar's actual colour and a key
  clearing it.
- **To Fahad as questions:**
  - a fixed notch at a quarter of the bar (M3: the blue shows on about 4
    runs in 24);
  - whether to push the bag toward a child's school bag (m2);
  - whether to make the flip-flop's strap clearer at play size (m1).

### Round 10c: the bag, the flip-flop, keys-only wind, the quarter notch (2026-12-17)

Fahad's answers after round 10b ("improve the school bag and flip flop";
"the keys should only be the way to wind up"; the quarter mark, level 1
only). The plan's section "Round 10c" and its log.
- **Built:**
  - the bag as a child's school bag: a teal flap and pocket on a berry
    body, lighter straps;
  - the flip-flop's thong as a hump from the toe post, in a stronger pink,
    with a lower far strap and a lighter sole edge, still 22 px and flat;
  - stopping a toy gives no wind, and no click or key-turn. Keys alone wind
    him; the drain is unchanged;
  - a fixed notch at a quarter of the wind bar, level 1 with the drain on.
- **Play:** the art and the notch change no run. Drain off, all 48 runs
  equal `ex-r10b` (the level before round 8). Drain on, the person bot
  clears 6/6 on both cameras at C / B. It collapses 6 / 4 over six seeds
  (was 6 / 2), the extra two on one phone seed.
- **Checks:** `[drain]` and `[drain-held]` amended for keys-only wind,
  `[notch]` new. Each broken on purpose and caught alone.
- **Stills:** `scorecard/ex-r10c-*` (before above, after below).

### Round 10c's review: the outcomes (2026-12-17, before `ex-r10c`)

`REVIEW-EX-R10C.md`: one required fix. The first pink strap was too light
in the flip-flop's top 6 px on round 10b's scale (luma 0.487 against
0.45). The coordinator ruled one new drawing: the same shape in `#c24470`.
It meets every band (0.434), so it stays. A new `test-room` check,
`[slipper]`, now guards the flip-flop's limits, and it catches the old pink.
The suites pass 395/398 twice, with only the known three misses.

### Round 11: the carousel and its tin spider (2026-12-17)

Fahad's redirected design (`ROUND-11-DESIGN.md`; FOR-FAHAD's "Answered"
for round 11). The plan's round 11 log has the full record.
- **Built, behind a switch** ("Carousel at the toy box", C, on by
  default):
  - when the three guards stop, a tin carousel wakes on the bookcase,
    rolls off and lands;
  - a wind-up tin spider circles it. It can be hit only at the front with
    its eyes showing, and it hides with no warning;
  - it throws low webs, faster with each hit;
  - 7 hits grind it to a stop, with no life bar.
- **The bots:** rules R11a–R11d, written before tuning. The review found
  the person bot firing into the closed hatch (3 of its 7 hits). Fixed (F1),
  the person bot's fight is 21.7 s with 9 webs, and Fahad said "22 seconds
  is fine".
- **Bands B1–B7 met:**
  - the person bot clears 6/6, at C 57.8 / B 72.7;
  - the rank's time bands moved 14 s later for the fight;
  - no collapse moved before the arena;
  - off is `ex-r10c`, hash for hash.
- **Its review** (`REVIEW-EX-R11.md`): committed as built. Fahad's
  questions: the spider's gold eyes, and whether "behind" reads as behind.

### Round 11b: the boss's big finish (2026-12-17)

Idea #1 of `RESEARCH-PLATFORMER-ENGAGEMENT.md`, approved by Fahad. Sound and
a hit-stop only.
- **Built:**
  - the carousel's music-box cell climbs a step of D dorian with each hit
    (capped at D7, about 6½ notes a second);
  - the 7th hit holds 0.25 s;
  - the level music cuts out, the tune winds down two octaves, there is a
    0.4 s silence, and then the clear jingle plays.
- **Its review found** round 11's cell, A C E D, is the start of
  Korobeiniki's second line. Fahad said "Yes, replace it". The new cell is
  A5 D6 B5 E6, checked against 33 tunes by test-audio's `[boss-cell]`.
- **Play unchanged:** all four hashes equal `ex-r11`.

### Round 12: the cold review's fixes (2026-12-18)

A fresh reviewer played cold, with every switch on, on both viewports
(`REVIEW-EX-R12.md`). Its fixes, R1–R5, changed no play:
- the HUD clears the music button on 568-wide phones;
- the pause switches clear the touch pads;
- `[toggle]` is measured before the guards;
- `[sprayer]` and `[rank]` are measured with the carousel on, as the game
  ships (Fahad: "Yes, it stays");
- the school bag's mark covers its strap.

The three checks that always failed now pass. Of the approved suggestions,
these were kept:
- S1, "KEYS WIND YOU UP";
- S2, "KEEP CLEAR OF IT";
- S4, the cushion's words;
- S5, "SPREAD GUN · UNTIL YOU ARE HIT";
- S6, the held colour coming back.

S3, bigger lines on the clear screen, missed its contrast band (2.88 : 1
against the brightest 5%) and was reverted. The suites are 409/409 twice,
and the hashes are unchanged.

### Round 13: verification only (2026-12-18)

A fresh verifier re-measured everything on `ex-r12` and changed nothing in
the game (`REVIEW-EX-R13.md`).
- **The checks:** suites 409/409 twice, test-boss 13/13, test-audio 62/62,
  build check ok.
- **The hashes:** all four unchanged.
- **The rest:** every hard rule holds, and every standing band is met.
- **The targets:** four of fifteen met (the table at the top).
- **New:** the L1 share is 74% on touch with the carousel on (band
  40–70%).
- **`draw()` p95** was not measurable (hidden pane); it is the
  coordinator's.
- `FOR-FAHAD.md` is one session again.

## Parking lot

*Added at round 13, from the plan and the last rounds:*
- **A7, the key-carrying mouse** (the plan's "The rounds"): parked since
  round 4. Layout C's fifth flag closed the stretch it was meant for.
- **The guards waking in turn** (round 3): reverted by the sprayer's band.
  Fahad's choice of shape is still open (FOR-FAHAD's record, "A question
  from round 3").
- **The clear screen's dim lines** (round 12, S3): "not yet" reads 2.88 : 1
  against the brightest 5% behind it. A lighter grey or a dark strip would
  need a band of its own.
- **The L1 share with the carousel on** (round 13, F1): 74% on touch,
  against 40–70%.
- **The quiet stretch at cols 139–191** (every round since 5): the fewest
  decisions in any 10 s fall there (1–2). The chair climb is meant as a
  breather.

- **Power tiers with the 3 s shield (round 9, M2's probe):** parked for
  level 2 or later, at Fahad's word on 2026-12-16 ("sounds very promising,
  lets keep it for either level 2 or later"). Level 1 doesn't retry them.

- **From ex-r3's review (cold pass, stepped frames):** the cabinet's way up
  is the hanging cord, found by chance, and the climb hint fires at the
  desk leg, not the cabinet; the floor mouse got the reviewer 3 times in 5,
  and standing shots pass over it; the push-pin after the rulers costs
  about 40% of the bar in one step; the soldier across the second gap
  fires from the screen's edge; blink frames leave the hero invisible on
  some frames; on touch the pads cover the bottom strip of the floor.

- **From round 6:** the duct soldier patrols through flag 55: a point-blank shot and a contact hit in 5 s standing (wind 100 to 50). A note for the pause; a fix would be to his patrol or the flag. **Done in round 10b** (Fahad: "move the flag"): the flag is at col 44, before the duct. The waves' code, as built and reverted, is described in the plan's round 6 log (the patch was `_tools/wave-r6.js`, local only: `_tools/` is kept out of git by design, `.git/info/exclude`).

Carried from `LEVEL1-REPORT.md`'s parking lot, which stays the record for
level 1's findings. New items go here.
