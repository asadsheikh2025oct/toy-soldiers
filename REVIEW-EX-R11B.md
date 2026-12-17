# Review of excitement round 11b: the boss's big finish

*Independent review, 2026-12-17. The work is the uncommitted change against
`ex-r11` (8802925):
- code: `audio.js`, `game.js`;
- tests: `test-audio.js`;
- docs: the plan's round 11b section and log, and `FOR-FAHAD.md`'s round 11b
  section.

`carousel.js`, the map and `draw()` are untouched (read from the diff).*

*How I measured:
- Copies in my scratchpad (`C:\Users\asadi\AppData\Local\Temp\claude\s\148110553013\scratchpad\`),
  each served as the site's root and loaded fresh:
  - `r11b`, this tree, on port 8211;
  - `r11`, `git archive ex-r11`, on port 8212.
- I added two temporary entries to `.claude/launch.json` and removed them
  afterwards.
- The only project file I wrote is this one. I didn't edit game code.

I checked that the reviewed copy is byte-equal to the tree at the end.*

Each finding is marked **measured** (I ran it), **read** (from the code) or
**opinion**.

## Verdict

**Every band is met on my own measurements, and the code needs no fix. But
the music hard rule is in doubt, so this round must wait for Fahad's answer
before it is committed (Q1).**

- **The doubt.** The carousel's four notes, A C E D (A5 C6 E6 D6), are exactly
  the first four notes of the second line of "Korobeiniki", the Russian folk
  song known worldwide as the Tetris theme. In A minor, at the same pitches
  relative to each other.
  - Four notes of a minor chord plus a step are common. The rhythm differs:
    Tetris goes long-short-long-short and runs on down (C B); ours is even and
    loops.
  - But round 11b adds the thing Tetris is most famous for: the tune **getting
    faster and faster as the pressure rises**.
  - The cell itself was passed in round 11 and is already committed in
    `ex-r11`. Round 11b makes it more prominent: it now plays for the whole
    22 s fight, climbing, and up to 6.6 notes a second.
  - I can't rule it out by ear for Fahad, and the plan says a doubt on a
    melody stops and asks. So it is a question, not a revert.
- **Fix F1 is to the record, not the game.** The plan's "Why the tune is no
  known tune" section, the comment above `Sfx.bossNote` and `FOR-FAHAD.md`
  say the tune "shares no line" with anything known. They must say plainly
  that its four notes are a fragment of Korobeiniki (Tetris), and ask Fahad.
- **Everything else holds:**
  - play is unchanged, all four hashes equal `ex-r11`'s;
  - the hold is 0.22–0.25 s of wall-clock time;
  - the ramp rises at every hit and is capped;
  - the wind-down falls, and the silence ends before the jingle;
  - the suites are 399/402 twice, with test-boss 12/12;
  - every new check failed when I broke it on purpose.

**If Fahad says it's fine:** commit as built, after F1. **If he hears
Tetris:**
- the band rule says an R doubt reverts the ramp;
- but the cell itself is round 11's, so the honest fix is a new four-note
  cell for both rounds.
- The hold, the cut-out, the wind-down and the jingle's wait don't depend on
  the cell and can stay.

## 1. The music hard rule (opinion, from the intervals)

**The cell.** A5 C6 E6 D6: a minor third up, a major third up, a whole step
down. Even notes, one per quarter turn, looped. From 1 to 6 hits, the same
shape moves up one step of D dorian: B D F E, C E G F, ... G B D C.

| Compared with | How it goes | Shared with the cell |
|---|---|---|
| "The Carousel Waltz" (Rodgers) | a 3/4 waltz; stepwise, swirling figures | nothing: no 3/4, no oom-pah, a different contour |
| "Over the Waves" / "Sobre las Olas" | a 3/4 waltz; a rising line to long held notes | nothing |
| "The Entertainer" | a chromatic lead-in (D D♯ E), then C E C E sixth leaps, syncopated | nothing |
| "Für Elise" | E D♯ E D♯ E B D C A, then the A minor chord rising, A C E A B... | A C E as a chord, then a different turn (A B, not D); a different rhythm |
| "Greensleeves" | A C D E F E D..., 3/4 | A C, then a step (D), not a third (E) |
| The Final Fantasy "Prelude" | a 1-2-3-5 arpeggio running ever upward | the "sequence moved up" device only; a different shape, and it never turns back down |
| Game boss themes I know (Mega Man, Castlevania, Zelda, Mario, Sonic, Megalovania...) | driving minor riffs | no four-note line in common that I can find |
| **"Korobeiniki" (Tetris)** | E B C D C B A, **A C E D** C B, C D E C A A | **all four notes, in order, at the same pitches relative to each other.** The rhythm differs (long-short-long-short) and it carries on down to C B. Tetris also famously speeds up as you go. |

**The wind-down.** A plain falling scale of D dorian, D7 to D5, slowing. No
tune; fine.

**The ramp's own figure** (a short cell moved up a scale step at a time) is a
common device, not a melody. On its own it is fine.

**My view:**
- On paper, a four-note chord shape with a step can't be owned, and the
  rhythm and the looping differ.
- But A-C-E-D in A minor, played on a bright tine and speeding up, is close
  enough to the most famous video-game tune there is that Fahad should hear
  it and decide.

I'm not sure, and the rule is his.

## 2. The bands, re-measured

**Written before building: yes (read).**
- The round 11b section is dated before the code, with the baselines from
  `ex-r11`.
- The two corrections were made before any measuring, and are logged:
  - T1's "hits 1–6 ask `HOLD`" was wrong about `ex-r11`;
  - the wind-down was made concrete.
- Neither moves a figure.
- I confirmed the T1 correction: at `ex-r11`, `bossHit` calls
  `Fx.hold(HOLD)` only on the 7th hit.

| Band | My measurement | |
|---|---|---|
| **P1** | This tree: boss on, drain on **25bac5e7**; boss on, drain off **454f389a**; boss off **18b11d7f** / **9262c5ef**; 48 runs each. `ex-r11`, re-measured on its own copy: **25bac5e7** and **18b11d7f**. All equal. | met (measured) |
| **P2** | The diff touches no map line and no line of `draw()` or `carousel.js`. | met (read) |
| **T1** | **Wall-clock in the running loop: 0.223, 0.237, 0.239, 0.244, 0.247 s** (five runs), 14–15 frames held, game time 0.255–0.264 s. Hits 1–6 ask 0 (`[boss-finish]`). See the note below. | met (measured) |
| **T2** | Finish under −60 dB by 1.22 s; 1.3–1.7 s peak −80.3 dB; the jingle called at 0.3 s starts at 1.700 s; at 3.0 s, +1.4 ms; alone, 0.2 ms. | met (measured, `[boss-finish]`) |
| **R1** | `bossNote` at 0–6 hits: −28.3 to −28.8 dB through the phone; best 35 ms −37.7 dB against the arena music's median −51.1 dB. | met (measured) |
| **R2** | First note 880.0 987.8 1046.5 1174.7 1318.5 1396.9 1568.0 Hz, each on its D dorian note. In the loop: 2, 2.44, 2.97, 3.62, 4.42, 5.38, 6.58 notes a second. | met (measured) |
| **R3** | Top cell 1568.0 1976.5 2350.2 2093.6 Hz (D7 +0.01 semitone); 9 hits equal 6; top rate 6.58 a second (≤ 7); `bossNote(n)` equals round 11's within 3.7e-9. | met (measured) |
| **R4** | Music playing, then stopped and hushed on the 7th hit; a cue can't restart it; the booked music is cut to −180 dB from 1.05 s, even with the clear jingle's duck inside the cut; after `reset()` it plays. | met (measured) |
| **R5** | Pitch by 100 ms window: 1962 1561 1314 1165 985 875 778 657 584 Hz. It falls at every window, 1.75 octaves in all (band 1.5–2.5). | met (measured) |
| **S1** | test-audio 60/60. The voice set is unchanged (22). `[distinct]`'s closest pairs are not the hero's: rewind/web, pop/bossNote, dry/web, then bossGrind/levelClear at spec 0.722 / env 0.703. `bossGrind` is not near any of the hero's sounds (shoot, jump, land, step, hurt, rewind, dry). `[slot]` leaves out `bossGrind`, as written before building. `[level]`: `bossGrind` ends at 1.24 s, inside 2.5 s. | met (measured) |
| **S2** | The twelve suites, twice in one fresh page: **399/402 and 399/402**. The only misses are the known `[sprayer]` (2/6), `[rank]` (sprayer 77.5B 77.5B 77.5B 30.0D 77.5B 38.5D) and `[toggle]` (planted 0 / 375 / 129.9 s, free 13 / 1450 / 290.0 s), at round 10c's figures. **test-boss 12/12** in a fresh page of its own. | met (measured) |
| **S3** | No line of `draw()` changed (read). `draw()` in the fight: p50 0.70 ms, p95 1.10 ms over 229 frames. These are timer-driven frames in a hidden pane, coarse timer: an indication only. | met (read; p95 indicative) |

**About T1's wall-clock figure.**
- **This session can't show the Browser pane either** (it isn't open in a
  window), so `requestAnimationFrame` ran at about 1 frame a second.
- `setTimeout` in the same tab ran at 59 a second. So I replaced
  `requestAnimationFrame` with `setTimeout(cb(performance.now()), 16)` and
  let the game's own `frame()` (its clamp, `tick`, `draw`) run on real
  timestamps. Then I used the builder's `HOLDRUN` to time the hold against
  `performance.now()`.
- So: the real loop code on real time, but not a real vsync.
- **Read, to back it:** `frame()` clamps dt at 0.05 s, and the hold counts
  down by dt. So at any frame rate of 20 a second or more, the hold in
  wall-clock time equals its 0.25 s of game time, to within one frame.
- The figures run a little under 0.25 s because the watcher's frames and the
  game's are interleaved: it sees the hold start up to a frame late.
- A coordinator with a shown pane can still time it on true vsync, but I
  don't expect a different answer.

## 3. The new checks, broken on purpose (measured)

The builder broke four things. **I broke eight different ones**, in two runs
of test-audio in a fresh page each, switched at run time in my copy:

| Break | Caught by | Result |
|---|---|---|
| the cap at 7 hits, not 6 | `[boss-ramp]` (render) | failed: at 9 hits 1706.5 2094.0 2558.5 2348.6 Hz, "capped false" |
| the wind-down stretched to 1.6 s | `[boss-finish]` (render) | failed: 1.24 octaves, still loud at 1.75 s, gap −33.8 dB |
| hits 1–6 hold `HOLD` | `[boss-finish]` (loop) | failed: "hits 1-6 asked 0.05 ×6" |
| the spin doesn't quicken (`BOSS.turnK` 1) | `[boss-ramp]` (loop) | failed: 2, 2.01, 2, 2, 2, 1.99, 2 notes a second, "rises false" |
| the 4th hit doesn't step (4 hits = 3) | `[boss-ramp]` (render) | failed: "tuned false" (see N1) |
| the jingle waits only 1.2 s | `[boss-finish]` (render) | failed: jingle at 1.200 s |
| a restart doesn't lift the cut-out | `[boss-finish]` (loop) | failed: "after a restart hushed true, plays false" |
| `duck()` without its cut guard | `[boss-finish]` (loop) | failed: cut music back at −38.8 dB |

Run 1 was 56/60 and run 2 57/60, with only the targeted checks failing.

## 4. Feel (opinion; I couldn't listen, so from the renders and the code)

- **It reads as an end.** The beats go in order:
  - the freeze on the hit;
  - the music gone in 30 ms;
  - a falling run of tines that slows like a spring giving out;
  - then nothing, then the jingle.

  That is the shape of a boss kill.
- **It isn't long:** 1.7 s from the hit to the earliest jingle, and the
  jingle waits only if you're already at the box.
- **On repeat plays, the risk is the climbing tune, not the finish.** It
  plays for the whole ~22 s fight, ending at G6–D7 (1.6–2.3 kHz), 6.6 notes
  a second, as a sine with a tin overtone. It is quiet (−28 dB, under most
  sounds). But a bright, fast, repeating four-note figure is the kind of
  thing that grates by the tenth try. Fahad's ear decides (Q2).
- **The cut-out is the right call.** It makes the finish land, and the music
  is back at the next start.

## 5. The coordinator's two questions (asked after the review)

**1. Did 11b change the grind's sound, or only a timing constant? The
sound (read and measured).**
- At `ex-r11`, `bossGrind` was:
  - a 0.6 s ratchet;
  - a 0.6 s falling triangle;
  - a tin at 0.6 s.

  It ended at about 0.72 s, under the wind-up's 0.90 s. That is round 11's
  reshaping (the plan's log: "`bossGrind` is now 0.75 s, under the wind-up's
  0.90 s").
- In 11b, `bossGrind` is a new sound:
  - a clank;
  - from 0.25 s, 15 falling tines, a 0.9 s sliding tone and a 0.85 s ratchet.

  **`[level]` measures it ending at 1.24 s, longer than the wind-up's
  0.90 s.** No visual or timing constant changed. `carousel.js` is
  untouched, and its grind was 1.0 s already.
- **`[slot]` didn't catch this, because 11b took `bossGrind` out of it.**
  The band S1 wrote that reading before building: the finish counts as
  after play, like `levelClear` and `jingle`.
- **Is it more like the wind-up? Measured: no.** `[distinct]` passes, so no
  pair is alike in both spectrum and envelope, and wind / `bossGrind` is not
  among the four closest pairs. The closest `bossGrind` pair is with
  `levelClear` (spec 0.722 / env 0.703).
- **Read, though: the two share ingredients.** Both have a slowing ratchet
  and sine tines. The wind-up rises (A5 C6 E6, the same three notes as the
  carousel's cell), and the finish falls.
- **My ruling, F2:** by the coordinator's own test ("longer than 0.90 s"),
  this undoes round 11's reshaping, so I record it as a **required
  decision**.
  - The finish can't be both ~1 s long (R5, T2 and Fahad's approved idea #1:
    "winds down ... as it grinds to a stop") and under 0.90 s. The two rules
    conflict, so a builder can't fix it alone.
  - **(a) Keep it.** Accept S1's reading: `[slot]` guards sounds *in play*.
    After the 7th hit no toy is left, the webs are cleared, and the wind-up
    can't be heard at the same time. I recommend (a). Under it, the plan's
    round 11 line "`[slot]` keeps the rescue toy's wind-up the longest sound
    in play" needs a note that 11b narrowed `[slot]` to play before the
    finish.
  - **(b) Put `[slot]` back as round 11 had it.** Then the finish must end
    by about 0.85 s, which means a 0.6 s wind-down. That misses R5's
    0.3–1.2 s windows as written, so under the plan's rule the R part
    reverts. It also falls short of the "about 1 s" Fahad approved.
  - The choice is the coordinator's, or Fahad's.

**2. The 7th hit's hold in wall-clock time: 0.223, 0.237, 0.239, 0.244,
0.247 s** (five runs, 14–15 frames). See §2's T1 note for how:
- this session can't show the Browser pane, so `requestAnimationFrame`
  throttles to about 1 frame a second;
- I replaced it with `setTimeout(cb(performance.now()), 16)`, which ran at
  59 a second in the same tab;
- the game's own `frame()` (its dt clamp, `tick`, `Fx.held`, `draw`) then
  ran on real timestamps, and `HOLDRUN` timed the hold against
  `performance.now()`.

It is the real loop code on real time, but not a true vsync. From the code:
- dt is clamped at 0.05 s and the hold counts down by dt;
- so at 20 frames a second or more, the hold's wall-clock length equals its
  0.25 s game time, to within a frame.

## Required fixes

- **F1 (the record; blocker for the commit, not for the code).**
  - The plan's "Why the tune is no known tune", the comment above
    `Sfx.bossNote` and `FOR-FAHAD.md`'s "Is the tune a known tune? No" all
    state that it matches nothing.
  - They must instead say plainly that the cell's four notes, A C E D, are
    the start of the second line of "Korobeiniki" (the Tetris theme), in the
    same key, though in a different rhythm.
  - Then the round waits for Fahad's answer to Q1. Without it, the commit
    would record a hard rule as checked when it is in doubt.

- **F2 (a decision, added after the coordinator's question; see §5).**
  - The finish's sound is now 1.24 s, longer than the wind-up's 0.90 s, and
    `[slot]` was narrowed to leave it out.
  - Either (a) accept the narrowing as written before building and note it
    in the round 11 log line (recommended), or (b) restore `[slot]` and
    revert the wind-down's length.

## Suggestions (not required)

- **N1, `[boss-ramp]`'s "rises" figure can be misleading.** `pitchNear` looks
  only within ±1.5 semitones of the expected note. When I made 4 hits play
  3 hits' note, it reported 1218.1 Hz (its window's edge, not the 1174.7 Hz
  playing) and "rises true". "Tuned" still failed, and tuned implies rises,
  so nothing gets through. But the detail line printed a false number. A
  wider search, or no separate "rises", would be clearer.
- **N2, a collapse after the last hit leaves the level silent.**
  - The cut-out lasts until a clear or a restart, and `respawn()` doesn't
    lift it.
  - If he collapses between the 7th hit and the box, which is rare (no webs
    or guards are left, but the wind can still run out), he walks back from
    the checkpoint in silence.
  - One line in `respawn()` would lift it (`Music.unhush()`), but the band
    says "until cleared or restarted", so it's a choice for the coordinator.
- **N3.** On a clear within 1.7 s of the hit, the clear screen shows up to
  1.4 s before its jingle. That is as banded, and fine; just noting the
  picture leads the sound.
- **N4.** The T1 row in the log says wall-clock "open". My figure above
  could be added to it.

## Questions for Fahad (plain words)

- **Q1. Does the carousel's little tune sound like Tetris to you?** Its four
  notes go "da-da-DA-da", up, up, down a step. They are the same four notes
  that start the second line of the Tetris song, but played evenly and
  round and round, not in Tetris's bouncy rhythm. Now it also speeds up as
  you hit the spider, which Tetris famously does too. If it reminds you of
  Tetris, we'll write a new four-note tune for the carousel. The freeze, the
  music cutting out and the wind-down can all stay. If it doesn't, it stays
  as it is.
- **Q2. Is the tune too shrill or too busy by the end?** By the last hit it
  plays about 6½ quick high notes a second, quietly, for the last part of
  the fight. Is that exciting, or does it get on your nerves after a few
  tries?

## Addendum 1: the re-check after the RE-GO for N2 (2026-12-17)

*On a fresh copy of the tree as the builder sent RE-GO (game.js with the
respawn line; audio.js and test-audio.js before the new cell), served on port
8213 and loaded fresh. The new cell is not reviewed here: it arrived in the
tree after my copy, and will have its own RE-GO.*

**N2, fixed (read and measured).**
- `respawn()` now begins `if (Music.hushed) { Music.unhush(); resumeMusic(); }`.
  It acts only after a cut. `resumeMusic` checks `started`, `musicOn` and
  `!paused`, so music the player turned off stays off.
- **The new `[boss-finish]` check (the third):** test-audio **61/61**.
- **My own breaks** (the builder removed the line; I tried two others):

| Break | Result |
|---|---|
| lift and resume on *every* respawn (no `hushed` test) | **failed**, 60/61: "plain respawn starts nothing false" |
| lift and call `Music.start()` directly, ignoring the music switch | **failed**, 60/61: "music off stays off false" |

- **A risk I checked:** the bots land 7th hits, so a collapse after one could
  start the music timer inside a test page. This project was bitten by that
  before, with notes booked into the audio suite's renders.
  - I counted every `respawn()` across both passes of the suites (a
    wrapper that only observes and calls through): 245 respawns.
  - Only 4 came while the music was cut: the new check's own, 2 a pass.
  - Only 2 started music: the new check's own "music on" step.
  - No bot respawn lifts a cut.

**The suites: 400/403 on both passes** in one fresh page (399/402 + the new
check). The only misses are the known `[sprayer]`, `[rank]` and `[toggle]`.
test-audio is 61/61 on both passes.

**P1: the four hashes** on this copy, in a fresh page: **25bac5e7 /
454f389a / 18b11d7f / 9262c5ef**, all equal to `ex-r11`.

**F2's log note: present.** It is under round 11's line in the plan: 11b
made `bossGrind` the finish at 1.24 s and narrowed `[slot]` to play before
the finish, and the 7th hit already clears every web in flight.

**F1 still stands.** It is now overtaken by Fahad's answer to Q1 ("Yes,
replace it"). The new cell gets its own check at its RE-GO.

**Verdict on this RE-GO: N2 and F2 are closed.** The commit now waits only
on the new cell's re-check.

## Addendum 2: the re-check after the final RE-GO (the new cell, 2026-12-17)

*On a fresh copy of the final tree, served on port 8214 and loaded fresh.
`game.js` is as in Addendum 1. The copy matched the tree when I finished.*

**Verdict: OK to commit.** Fahad's Q1 is answered and the new cell is clear,
as far as I can tell. N2 and F2 are closed (Addendum 1). Every band still
holds. Q2 (shrill or busy by the end) stays with Fahad for when he listens,
and doesn't block the commit.

### The new cell's originality (opinion, from the intervals)

The cell is A5 D6 B5 E6, looped. In semitones: **+5 −3 +5**, then −7 back
to the start. So its four-note runs are:
- +5 −3 +5;
- −3 +5 −7;
- +5 −7 +5;
- −7 +5 −3.

The hit levels move it up D dorian, which changes some steps: +5 −4 +5 at
1 hit, +5 −4 +6 at 4, +6 −4 +5 at 5, and +5 −3 +5 at 0, 2, 3 and 6.

I held these against what I know, beyond the builder's 33:

| Checked | Result |
|---|---|
| Korobeiniki (Tetris), all of it, and the Tetris B and C themes | none shares a run |
| "The Carousel Waltz" (not in the builder's list) | a lilting 3/4 line moving mostly by step and chord; no chain of fourths |
| "Over the Waves", "The Blue Danube", "The Skaters' Waltz" | none |
| Music-box standards: Für Elise, Brahms' Lullaby, "Swan Lake", Greensleeves, Canon in D (both its bass and its melody) | none; the Canon's bass has −5 +5 but never −3 |
| Clock and bell chimes: Westminster, wedding march ("Here Comes the Bride"), "Taps", bugle calls | none: bugles and the wedding march use +5 −5 and +5 0, not +5 −3 +5 |
| Carols: "O Come All Ye Faithful", "Hark the Herald", "Away in a Manger", "O Christmas Tree", "Carol of the Bells" | none |
| Film and TV: Star Wars, Indiana Jones, Harry Potter ("Hedwig's Theme" is +5 +3), Game of Thrones (+5 +3 +2 +2), Jeopardy (+5 −5), Mission: Impossible | none |
| Jingles and ringtones: NBC, the Intel chime (+5 −5 +7), Nokia | none |
| Games: Mario (overworld, 1-up, course clear, coin), Zelda (overworld, lullaby, Song of Storms, Song of Time +5 +3, Epona's song, the Ocarina songs), Final Fantasy (prelude, victory), Pac-Man, Megalovania, Pokémon | none. The Mario coin is B5 E6, a single fourth: two notes, too short to be a tune. |

- **What it sounds like:** two rising fourths a step apart, the shape of a
  generic bell or chime, with no phrase or cadence.
- **At 4 and 5 hits** a tritone appears (F to B), which sounds tenser. That
  is fitting as the fight nears its end, and no tune I know has it in this
  shape.
- **My remaining doubt is small:** there are game and TV themes I can't
  recall note for note. `FOR-FAHAD.md` already asks him to say if it
  reminds him of anything when he listens. That is enough; no new question.

### Re-measured (measured)

| | |
|---|---|
| **P1, hashes** (fresh page) | **25bac5e7 / 454f389a / 18b11d7f / 9262c5ef**, equal to `ex-r11` |
| **Suites**, twice in one fresh page | **401/404 and 401/404**. The only misses are the known `[sprayer]`, `[rank]` and `[toggle]`; test-audio 62/62 both passes |
| **test-boss** (fresh page) | **12/12** |

### `[boss-cell]`, broken on purpose by me (different from the builder's old-cell break)

| Break | Result |
|---|---|
| **A.** The new cell, except at **5 hits only** it plays Frère Jacques' C D E C | **failed**, 60/62: "SHARED 5 hits: 2,2,−4 (Korobeiniki); 2,−4,0 / −4,0,2 / 0,2,2 (Frère Jacques)". So it checks every hit level. (`[boss-ramp]` also failed, as it pins the pitches.) |
| **B.** Cell D5 G4 E5 C5. Its only Westminster run, E C D G (−4 +2 −7), **wraps round the loop** | **failed**, 60/62: Westminster −4,2,−7 at every hit level, plus Minuet in G and Rock-a-bye Baby on the other rotations. So it checks the loop's wrap. |

**The check's limit, said plainly** (the builder says it too): it knows only
the 33 tunes typed into it, from memory, and only exact intervals. It is a
guard against the old mistake coming back, not proof of originality. The
judgment above is the reviewer's.

### The docs (read)

- `FOR-FAHAD.md`'s round 11b section describes the new tune in plain words
  and why it's clear, and keeps Q2.
- The plan's tune paragraph and log are updated.
- The `audio.js` comments name the new cell and its reason.

**Nit:** the decisions list in `FOR-FAHAD.md` still ends "Round 11b writes a
new four-note cell". It could now say "written: A D B E, the chime".
