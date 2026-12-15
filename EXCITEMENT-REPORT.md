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
| 1 | 371 / 371, twice in one page (`test-audio.js` 44 → 57); `node build-level.js --check` passes | 0.30 / 0.90 ms | 24 MB in 14 canvases | +12 KB (`audio.js`, `game.js`) | pending (round 2's reviewer) | pick music A or B |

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

## Parking lot

Carried from `LEVEL1-REPORT.md`'s parking lot, which stays the record for
level 1's findings. New items go here.
