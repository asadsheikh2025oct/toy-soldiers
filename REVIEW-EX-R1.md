# Review: excitement round 1, the music

*Independent review, 2026-12-15. Lens: phone, and the melody check. I played
cold before reading anything, then read the diff since `ex-r0`,
`REVIEW-L1-EXCITEMENT.md` §5 and §8.6, `EXCITEMENT-ROUNDS-PLAN.md` up to the
round log, and `ROOM-PLAN.md` §3. I did not read the builder's write-ups. I
changed no project file except this one, and committed nothing.*

**How each finding was judged:** *measured*, *stepped frames*, *real-time
preview* or *opinion*. A finding about feel or sound that isn't measured is
for Fahad, not for fixing.

---

## 1. Cold pass (before reading anything)

The Browser pane stayed hidden all session (the app reported this session
open in no window), so the game ran throttled. I could not play a real-time
run, and I can't hear. So the cold pass covers what can be seen and clicked.

**Desktop, 800 × 600:**
- Splash, then play.
- **P** pauses. The pause screen has two pills: "Screen shake: on (H)" and
  "Music: A (M)".
- **M** flips the music pill to "Music: B" and the game stays paused. Any
  other key resumes.

**Touch, 740 × 360 (mobile emulation):**
- "Tap to start", then the pad.
- The ❚❚ button pauses. The pills read "Screen shake: on" and "Music: B"
  (the choice was kept from the desktop session, through a reload).
- Tapping the music pill flips it to A and the game stays paused. A tap
  anywhere else goes on.

**First impressions:**
- **What I didn't understand:** "Music: A" says nothing to anyone but Fahad.
  I had to press it to learn that the other choice is B. This is fine for a
  switch that exists only for his A/B session.
- **Where I collapsed:** nowhere. I never got far enough in a throttled pane
  to be hurt.
- **What looked wrong:**
  - On the phone, the two pills are small: 28 px tall, about 6 px apart.
    A tap that misses both resumes the game.
  - Nothing else in the frame changed. This round is audio only, as it
    should be.

---

## 2. What I checked, and what I found

### 2.1 The §8.6 bars, both sketches (measured)

Measured in the page, with offline renders from the suite and my own renders
using the same 300 Hz second-order high-pass.

| Bar (§8.6) | Target | A | B | Met? |
|---|---|---|---|---|
| Tempo | 152 bpm, 16ths | 151.7 bpm from 128/128 hat onsets | 151.7 bpm, 128/128 | yes |
| Lead notes a second, L1 | 4–6 | 4.51 (57 heard, 57 booked) | 4.51 (57/57) | yes |
| Percussion onsets a second | ≥ 6 L0, ≥ 9 L1 | 6.97 / 10.13 | 6.97 / 10.13 | yes |
| Kick on beat 1 of every bar, within 6 dB of the snare through the HP | yes | bars 1–8 at −33.6 to −34.5 dB; −2.2 dB to the snare | −33.7 to −34.5; −1.9 dB | yes |
| Loop length | ≥ 45 s, no 2-bar block more than 4× in a row | 12.63 s (8 bars) | 12.63 s | **no, by design** (sketches; see N1) |
| Shot at least as loud as the music's loudest moment, through the HP | yes | shot −24.4, music peak L1 −26.0 (margin 1.6 dB) | shot −24.4, music −25.6 (1.2 dB) | yes, thinly (N3) |
| Music RMS through the HP | ≤ old + 3 dB (old −45.4) | −45.4 (L1) / −47.3 (L0) | −45.7 / −47.9 | yes |
| L1 share of a careful-bot run | 40–70% | 61–62% on seeds 1–6 (desktop) | the same: the layer doesn't depend on the sketch | yes; no check measures it (N2) |
| Layer switches | at most once every 2 bars | the closest changes in careful runs are 2 bars apart; person runs, 7 | same | yes |
| No 5-note interval run shared with the old tune or the jingle | none | none (51 runs) | none (56 runs) | yes |

**How I measured the L1 share:** I ran the careful and person bots myself,
seeds 1–6. Every frame I applied `update()`'s own test: a live, unsealed toy
within `AIM_RANGE`. I cut the run into bars of 1.579 s of game time and
walked `Music.nextLayer` over them.
- **Careful:** L1 is on 61% of the run (62% on seed 6), with 6 layer
  changes.
- **Person:** L1 is on 79–84% of the run. It is slower, so it spends longer
  near toys.

### 2.2 Shot and kill through a phone's speaker (measured)

**Peaks through the 300 Hz high-pass:**
- the kill peaks at −17.2 dB;
- the shot peaks at −24.4 dB;
- the music peaks at −25.6 to −28.0 dB, depending on sketch and layer.

**Moment to moment:** I placed the loudest 35 ms of each effect at every
10 ms offset across the eight bars of L1. Each line gives the effect's level
over the music's level in that same window.

| | worst | 10th percentile | median | under +3 dB |
|---|---|---|---|---|
| shot over A | +1.9 dB | +4.6 | +12.0 | 2.0% of placements |
| shot over B | +1.5 dB | +4.8 | +12.6 | 3.3% |
| kill over A | +9.9 dB | +12.7 | +20.0 | 0% |
| kill over B | +9.6 dB | +12.8 | +20.7 | 0% |

- **The kill is clearly on top,** even before its duck. The suite measured
  the duck at −4.2 dB.
- **The shot is never under the music.** About 1 placement in 40 lands on a
  kick or snare hit and is within 3 dB.

### 2.3 The suites (measured)

I ran the twelve suites one after another in one freshly loaded page, in the
order of the table.

| Suite | Result |
|---|---|
| teach | 22/22 |
| desk | 23/23 |
| room | 15/15 |
| mouse | 19/19 |
| challenge | 28/28 |
| game | 75/75 |
| feel | 37/37 |
| soldier | 38/38 |
| rusty | 21/21 |
| rescue | 13/13 |
| jack | 23/23 |
| audio | 57/57 |
| **Total** | **371/371, as expected** |

### 2.4 The bots (measured)

**Both scorecard runs gave the same table:**
- **The plain run:** `scorecard-ex.js` in a freshly loaded page.
- **Why that run says little:** there `Music.playing` is false, because there
  is no audio context. So the new line in `update()` never runs, and the bots
  match `ex-r0` by construction.
- **So I ran it again:** a second fresh page, with `Music.playing` forced to
  true. This time the new test ran 125,625 times.

**The table (desktop / touch):**

| Measure | Desktop | Touch |
|---|---|---|
| walker clears | 0/6 | 0/6 |
| sprayer collapses | 6/6 | 6/6 |
| careful clears | 6/6, 42.7–44.6 s | 6/6, 41.0–41.4 s |
| person clears | 6/6 | 6/6 |
| person median | 48.8 C | 47.9 C |
| longest kill gap | 17.4 s | 16.9 s |
| toy on camera | 45–47% | 51% |

- **Every row matched** between the two runs, the collapse columns included.
- **The music hook draws no random numbers and changes nothing in play,** as
  its comment says.
- **One limit:** I did not open the builder's `ex-r0` row (it is in a file I
  was told not to read). So "unchanged from before" rests on the two runs and
  on the by-construction argument above, not on a side-by-side with the
  old row.

### 2.5 Hard rules

- **RUN** is still 190.
- **Files changed:** `audio.js`, `game.js` (the music hook and the switch)
  and `test-audio.js`. No sprite, no room art, no writing in the room.
- **The pause-screen pills** are UI over a dimmed frame, as the shake switch
  already was.
- **The melody** is the subject of §3.

---

## 3. The melody check

### 3.1 The opening four bars, from the code

Read from `SKETCHES[k].lead`. One token is a sixteenth; "." holds the note
and "–" rests.

**Sketch A, E minor (Em D C D):**

| Bar | Sixteenths | Notes in order |
|---|---|---|
| 1 | `B5 . – E5 . – A5 . – B5 . G5 . E6 . .` | B5 E5 A5 B5 G5 E6 |
| 2 | `– A5 B5 D6 . B5 . – A5 . F#5 . E5 F#5 A5 .` | A5 B5 D6 B5 A5 F#5 E5 F#5 A5 |
| 3 | `E6 . – G5 . – C6 . – D6 . E6 . G6 . .` | E6 G5 C6 D6 E6 G6 |
| 4 | `– F#6 E6 D6 . A5 . – B5 . A5 . F#5 . D6 .` | F#6 E6 D6 A5 B5 A5 F#5 D6 |

**Sketch B, D dorian (Dm G Dm C):**

| Bar | Sixteenths | Notes in order |
|---|---|---|
| 1 | `– – A5 . A5 – D6 . – C6 A5 – F5 . G5 .` | A5 A5 D6 C6 A5 F5 G5 |
| 2 | `B5 . – G5 – D5 – G5 B5 . – A5 . G5 . .` | B5 G5 D5 G5 B5 A5 G5 |
| 3 | `– – A5 . A5 – D6 . – E6 F6 – E6 . D6 .` | A5 A5 D6 E6 F6 E6 D6 |
| 4 | `C6 . – G5 – E5 – G5 C6 . – B5 . A5 . .` | C6 G5 E5 G5 C6 B5 A5 |

**Do I recognise either opening?**
- **Sketch A:** no. Its opening, a fifth down from B to E, then up a fourth
  and a step, in a dotted 3-3-3 rhythm, is not a tune I can name.
- **Sketch B:** bar 3 I do recognise (B-1).

**How I checked, beyond my own memory:**
- I wrote twenty well-known tunes as notes (`scratchpad/tunes.js`, outside
  the repo): Bella Ciao, Korobeiniki (Tetris), Greensleeves, He's a Pirate,
  Megalovania, Popcorn, Axel F, Für Elise, Hall of the Mountain King,
  Swan Lake, Dies irae, La Marseillaise, Hava Nagila, Sabre Dance, the
  Godfather waltz, Moskau, Toccata in D minor, William Tell, the Habanera
  and the Phantom of the Opera.
- Then I searched both leads, as loops, for runs of 5 and 6 notes with the
  same intervals as any of them.
- **Five-note hits** were many, and they were generic: neighbour turns and
  scale steps that a thousand tunes share. I don't count them.
- **Six-note hits** were three. They are the findings below.

### 3.2 Findings

**B-1. Blocker, for Fahad: sketch B quotes two well-known folk melodies.**
*Measured (interval match) + opinion (recognition).*

- **Bar 3, inside the four bars Fahad hums:**
  - It goes A5 A5 D6 E6 F6 E6 D6: in scale degrees 5 5 1 2 ♭3 2 1.
  - Bella Ciao's third line ("una mattina…"), in D minor, goes A D E F E D
    (5 1 2 ♭3 2 1), on the same pitches an octave apart.
  - Bar 1's A A D opening points the same way: Bella Ciao also opens 5 to 1,
    from A to D.
  - Bella Ciao is a folk song, and recently a TV hit.
- **Bars 7 into 8:**
  - They go A5 C6 D6 E6 F6 E6: the opening of Greensleeves, "A-las my love",
    on the same pitches, A C D E F E.
  - The rhythm is close too: C long, D short, E long, F short, then E.
- **Why it's a blocker:** the rule is that any doubt goes to Fahad. I have
  more than a doubt about bar 3.
- **What would clear it** (melody notes only; no new mechanics): either
  Fahad hums B and says it isn't Bella Ciao or Greensleeves to him, or the
  builder rewrites:
  - the tail of bar 3 (`E6 F6 – E6 . D6`);
  - the climb in bar 7 (`C6 . D6 E6 . F6`).

  Then add both tunes to `test-audio.js`'s `[melody]` check, so a six-note
  run shared with them fails.

**B-2. Blocker, for Fahad (a weaker doubt): sketch A, bar 7, matches six
notes of Korobeiniki, the Tetris theme.** *Measured (interval match) +
opinion.*
- **Bar 7:** `C6 . – G5 . – E6 . – D6 . C6 . B5 C6 D6`.
- **The match:** E6 D6 C6 B5 C6 D6, which then rises to D#6 in bar 8. Those
  are the same intervals as Korobeiniki's "E D C B C D".
- **Why I rate the doubt weak:**
  - the scale degrees differ (1 ♭7 ♭6 5 here, against 5 4 3 2 there);
  - the rhythm differs: three eighths and a fast rising triplet of
    sixteenths here, a dotted B there;
  - it isn't in the four bars Fahad hums.
- **Why it's still a blocker:** it is the best-known game melody there is,
  the brief names "any game", and any doubt goes to Fahad.
- **What would clear it:** the same as B-1. Fahad's ear, or a one-cell
  rewrite of bar 7's B5 C6 D6 pickup (say, B5 D6 E6), with Korobeiniki added
  to the check.

**What the brief asked the melodies to avoid (measured):**
- **Opening on a run up the minor scale from the tonic:** neither sketch
  does.
- **The heroic fourth on bar 1's downbeat:**
  - A opens on B5 and falls a fifth.
  - B rests on the downbeat. Its first gesture is still A5 A5 → D6, a
    fourth up (5 to 1). It is just off the downbeat, so the letter of the
    brief is met, though not quite its spirit. *Opinion, for Fahad.*

---

## 4. Other findings

There are **no should-fix findings.** Within the round's scope, nothing
measured is broken that a player would notice in one run.

**N1. Nit: the loop is 12.6 s, and the "≥ 45 s" bar is open.** *Measured.*
- The plan's "Also required" list includes a loop of 45 s or more. The
  sketches are 8 bars each, as the plan intends, until Fahad picks one.
- In a 45 s run each sketch plays about 3.5 times, against 2.3 times for the
  old 19.2 s track.
- This bears on his question "on the third time round, is it still
  welcome?": the sketch will reach a third time sooner than the finished
  32 bars would.
- The bar has to be measured again when the 32 bars land.

**N2. Nit: no check measures the L1 share of a careful-bot run.** *Measured.*
- §8.6's bar is 40–70%. The suite tests `nextLayer` only on made-up
  patterns, and the scorecard doesn't record layers.
- I measured 61–62% (§2.1). A scorecard row would keep it from drifting when
  round 2 adds four toys. More toys means more time in reach, and the share
  could pass 70%.

**N3. Nit: the shot's peak margin over the music is thin.** *Measured.*
- Peak to peak it is 1.2–2.0 dB, depending on the render's seed. The suite
  measured 2.0 dB: −24.3 against −26.3.
- Window by window the shot is never under the music (§2.2), so the bar
  holds.
- But any later change that makes the music louder, such as L2's doubled
  bass or the crash, will break the bar first.

**N4. Nit: the kill's duck is still 0.55.** *Measured (code).*
- §5 asks for "shallower (0.75, not 0.55)", so that a duck on every kill
  doesn't pump against a kick.
- It isn't one of §8.6's numbered bars, and the suite's duck check still
  passes (−4.2 dB).
- It is for whoever writes the 32 bars, or for Fahad's ears.

**N5. Nit: going on after a pause restarts the track at bar 1, in L0.**
*Measured (code).*
- `Music.start()` now resets `step` and the layer. The old one carried on
  from where it was.
- That helps the A/B comparison: you hear the new sketch from its top.
- **The side effects on a phone:**
  - Every app switch or notification pauses the game (`visibilitychange`).
    So the track starts over each time.
  - If a toy is in reach when you go on, the lead stays silent for the first
    bar (1.58 s) before the lift comes back.
- Whether that's audible is for Fahad.

**N6. Nit: the music pill is a small target on a phone.** *Measured.*
- At 740 × 360 it is 82 × 28 CSS px. The shake pill is 133 × 28, about 6 px
  above it.
- A miss either flips the other switch or resumes the game. Both are
  harmless and easy to undo.
- It is the same size as round 0's shake pill, so this is not new.

**N7. Nit: `play(n, t, which = sketch)` never uses `which`.** *Measured
(code read).* `bookAhead` passes it, but the notes already carry their
sketch's pitches. It is harmless dead code.

**For Fahad (not measured as feel; numbers given where I have them):**
- **The music box is the quietest part on a phone.**
  - Through the high-pass, the arpeggio peaks at −38.0 dB, against the
    lead's −32.3. That is the voice §5 makes "the same bedroom, wound tight".
  - Listen for whether the bedroom identity survives on the phone's speaker.
    *Measured level, opinion on effect.*
- **Sketch B's bass is thinner on a phone.**
  - Through the high-pass, A's bass loses 4–5 dB and B's loses 5–7 dB.
  - B's G2 and F2 bars are the weakest: −53.8 and −54.4 dB RMS. *Measured.*
- **A slower player will hear the lift most of the time.** The person bot is
  in L1 on 79–84% of its run. So the "lift when a toy comes into view" will
  be heard less as a lift than as the normal state. *Measured share, opinion
  on effect.*

---

## 5. Verdict

**Not ready to commit as it stands: two blockers, both on originality, and
both decided by Fahad's ear or by a note-level rewrite.**

Everything measurable is met:
- the tempo, the lead's rate, the percussion density, the kick on a phone,
  the level against the old track, the shot and the kill on top, and the
  layer behaviour;
- the careful bot's 61% L1 share;
- 371/371 checks;
- the bots unchanged.

The loop-length bar is the one left open, by design (N1).

**The blockers:**
- **Sketch B (B-1)** carries the contour of Bella Ciao in bar 3, inside the
  four bars Fahad hums, and the opening of Greensleeves in bars 7–8.
- **Sketch A (B-2)** carries six notes of the Tetris theme's intervals in
  bar 7. This is a weaker doubt, outside the hummed bars.

Sketch A's opening four bars I do not recognise.

**What I recommend:**
- Before Fahad's session, the builder rewrites those few cells, or Fahad
  hums both sketches with these three tunes in mind.
- Either way, Bella Ciao, Greensleeves and Korobeiniki go into the
  `[melody]` check as six-note runs, and that check is broken on purpose
  once.
- The nits can wait for the 32-bar track.
