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
| 1 | 371 / 371, twice in one page (`test-audio.js` 44 → 57); `node build-level.js --check` passes | 0.30 / 0.90 ms | 24 MB in 14 canvases | +12 KB (`audio.js`, `game.js`) | all fixed or deferred (round 2) | pick music A or B |
| 2 | 374 / 375, twice in one page; the one failure is `[rank]`, the person bot's D that Fahad accepted with the desk mouse; `node build-level.js --check` passes | 0.2–0.3 / 0.5–0.7 ms | 24 MB in 14 canvases | +3 KB (`game.js`, `fx.js`) | all fixed, partly true or deferred (round 3) | music: B picked; the rank re-scale comes after all new toys |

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

## Parking lot

Carried from `LEVEL1-REPORT.md`'s parking lot, which stays the record for
level 1's findings. New items go here.
