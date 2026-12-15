# Review: excitement round 2, the combat pass, step 1

*Independent review, 2026-12-15. Lens: systems and tests, plus the melody
check. I played cold before reading any code or plan, then read the diff
since `ex-r1` (the seven named files), `audio.js` at HEAD, `REVIEW-EX-R1.md`,
`REVIEW-L1-EXCITEMENT.md` §8.4–§8.5 and §8.8, `EXCITEMENT-ROUNDS-PLAN.md` up
to the round log plus the round 2 bands table, and `ROOM-PLAN.md` §3.*

*From `EXCITEMENT-SESSION-PROMPT.md` I read the "How the project works"
block, which runs straight into "The suites" table and loader. I needed it
for the console driver (`update`, `draw`, `keys`). I read none of the
builder's other write-ups.*

*I changed no project file except this one and committed nothing. My
scratch copies (for breaking the map check) are outside the repo.*

**How each finding was judged:** *measured*, *stepped frames*, *real-time
preview* or *opinion*. A finding about feel or sound that isn't measured is
for Fahad, not for fixing.

---

## 1. Cold pass (written before reading code or plan)

**Real-time play wasn't possible.**
- The Browser pane stayed hidden all session: the app reports this session
  is open in no window, and `show_pane` did nothing.
- `requestAnimationFrame` ran at about 1–2 frames a second.
- So I drove the game in stepped frames: `keys` plus `update(1/60)` in
  chunks of 20–45 frames, then `draw()` and a screenshot.
- Every cold-pass impression below is *stepped frames*. My driver walked
  right and tap-fired, and jumped only when stuck.

**Desktop:**
- **The duct soldier (col 50)** is on screen well before the lip, and plainly
  a soldier.
  - Standing on the near lip and firing about four shots, I traded with him.
    I lost 50 wind before he went down, and his red shot was visible.
  - It felt like a real standoff, and a slightly costly one.
- **Where I collapsed:**
  - **The gap at cols 72–74, three times.** That was my driver: it doesn't
    jump gaps.
  - **The floor mouse at about col 92–96, once,** when I turned my back on
    it. The respawn put me at flag 1 (col 55).
- **The shelf soldier (col ~107):**
  - Seen from the floor at col 95, he stands right beside the run-down toy
    on the upper shelf.
  - He is small, but in the same palette and scale as the floor soldiers.
- **The desk mouse (y = −272)** is above the first screen. I didn't reach it
  by hand; see §3.2 for stills and bot traces.

**Touch, 740 × 360:**
- I walked with steady tap-fire. The duct soldier went down from range
  before I reached the lip, and never touched me.
- The touch camera shows more ahead.

**What I didn't understand:** nothing new. The hint strip read as before.

**What looked wrong:** nothing at a glance. Hit sparks and the kill debris
were visible.

---

## 2. The melodies

### 2.1 The notes, from `Music.SKETCHES[k].lead` at HEAD

Rests and holds are dropped; notes are in order.

**Sketch A, E minor (Em D C D | Em D C B):**

| Bar | Notes |
|---|---|
| 1 | B5 E5 A5 B5 G5 E6 |
| 2 | A5 B5 D6 B5 A5 F#5 E5 F#5 A5 |
| 3 | E6 G5 C6 D6 E6 G6 |
| 4 | F#6 E6 D6 A5 B5 A5 F#5 D6 |
| **7 (rewritten)** | C6 G5 E6 D6 C6 F#5 A5 B5, then bar 8's D#6 |
| 8 | D#6 B5 F#5 B5 A5 F#5 |

**Sketch B, D dorian (Dm G Dm C | Dm G F C), Fahad's pick:**

| Bar | Notes | Scale degrees in D |
|---|---|---|
| 1 | A5 A5 D6 C6 A5 F5 G5 | 5 5 1 ♭7 5 3 4 |
| 2 | B5 G5 D5 G5 B5 A5 G5 | |
| **3 (rewritten)** | A5 A5 F6 E6 C6 D6 A5 | 5 5 3 2 ♭7 1 5 |
| 4 | C6 G5 E5 G5 C6 B5 A5 | |
| 5 | D6 D6 A5 D6 F6 E6 D6 C6 | |
| 6 | B5 B5 G5 B5 D6 C6 B5 A5 | |
| **7 (rewritten)** | A5 A5 F5 A5 C6 B5 A5 G5 | |
| **8 (rewritten)** | E6 C6 G5 E5 G5 | |

**What changed, against round 1's findings:**
- **B, bar 3:** it was A5 A5 D6 E6 F6 E6 D6, the Bella Ciao line
  5 1 2 ♭3 2 1. It now leaps a sixth to F6 and falls through E C D. The
  5-1-2-♭3 climb is gone.
- **B, bars 7–8:** they were the Greensleeves climb A C D E F E. Bar 7 is
  now the third step of a falling sequence (bars 5, 6 and 7 are one figure,
  1-1-5-1-3-2-1-♭7, moved down a step each time). Bar 8 falls down the C
  chord.
- **A, bar 7:** it was E6 D6 C6 B5 C6 D6, Korobeiniki's "E D C B C D". It now
  ends C6 F#5 A5 B5 into D#6. The turn is gone.

### 2.2 Do I recognise any phrase?

*Opinion, from note names. I can't hear.*

**No.** I don't recognise any phrase of either sketch, rewritten bars
included, as a known game, film, TV, pop or folk melody.
- **Sketch A** opens with a falling fifth and a dotted 3-3-3 rhythm. I don't
  know a tune that does that.
- **Sketch B's bars 5–7** are a stepwise falling sequence of one bar-long
  figure. That is a common device, but this figure isn't one I can name.
  Round 1's review searched twenty well-known tunes and didn't flag these
  bars.
- **B's bar 1** still opens A A → D, a fourth up just off the downbeat.
  Round 1 noted this, and it's unchanged. It's no longer followed by
  Bella Ciao's 2-♭3 climb.

I have no specific doubt to send to Fahad. His ear on B remains the real
test, as the plan says.

### 2.3 Does the check in `test-audio.js` really catch the three tunes?

*Measured.* I lifted the six-note check verbatim out of `test-audio.js` and
ran it in the page against edited copies of the leads, held in memory only.
After each run I restored the leads and confirmed it.

| Lead edited to | Result |
|---|---|
| HEAD, unchanged | passes: A 53 six-note runs, B 57, none shared |
| B bar 3 put back to round 1's (the Bella Ciao line) | **fails:** `Bella Ciao 5,2,1,-1,-2` |
| B bar 7 put back to the Greensleeves climb (A C D E F E) | **fails:** `Greensleeves 3,2,2,1,-1` |
| A bar 7 put back to round 1's (E D C B C D) | **fails:** `Korobeiniki -2,-2,-1,1,2` |
| Bella Ciao's line, transposed to G minor in a new rhythm, in B bar 5 | **fails:** `Bella Ciao 5,2,1,-1,-2` |

- The three tunes' note lists are right as far as I know them:
  - Bella Ciao's verse, with "E A B C B A";
  - Greensleeves' first two phrases;
  - Korobeiniki's A section.
- The check compares intervals, so the key doesn't matter.

**Its limits** (nit N5): it compares the lead with holds and rests stripped.
These would pass unseen:
- a known phrase with one note re-struck, such as A A where the tune has a
  long A;
- a known phrase with one note displaced by an octave;
- any tune other than these three.

Its own comment says so: the rest is ears.

---

## 3. The new toys

### 3.1 Out of `AIM_RANGE` of the climbs: the map check

*Measured.*
- `node build-level.js --check` passes.
- I broke it twice, in a scratch copy outside the repo:

| Break | Result |
|---|---|
| `AIM_RANGE` 260 → 300 | fails: the shelf soldier "patrols to within 14 tiles of the climb ... at col 124 - inside AIM_RANGE (300 px)" |
| A mouse added at col 141 on the desk | fails: "within 12 tiles of the climb or cushion at col 124" (and the old `sight-on-climb` rule fires too) |

**Is it sound? Yes, and conservative:**
- It takes each toy's whole patrol from `patrolOf`, the same walk-until-the-
  floor-ends rule as `patrolBounds` in `game.js`. I checked the duct
  soldier: `patrolBounds` gives cols 49–69, the same lip-to-gap stretch.
- It measures horizontal distance only, against 260 px. The toys' own sight
  is |dx| < `FIRE_RANGE` (230) and |dy| < 90 (`game.js` ~1316). So any toy
  that could see a climber fails this check first.
- It adds the cushion, which the older `sight-on-climb` rule didn't cover.

**The new spots' distances:**
- the shelf soldier's patrol (cols 106–110) ends 14 tiles from the leg at
  col 124;
- the desk mouse (cols 162–168) is 27 tiles from the cable at col 135.

### 3.2 Seen and read in time, both cameras

*Measured,* with my own frame hook on `test-challenge.js`'s `run()`. All
runs were in a freshly loaded page, six seeds per bot and camera.

**Where each new toy first comes on screen:**

| Toy | Desktop | Touch |
|---|---|---|
| Duct soldier | 384 px from the hero (about 2 s at RUN) | 508–517 px |
| Shelf soldier | 381–387 px | 512–520 px |
| Desk mouse | 403 px | 501 px |

**`test-room.js [readable]` at the start spots:**
- the duct soldier at col 50: 100%;
- the shelf soldier at col 106: 95%;
- the desk mouse at col 164: 93%.

All are above the 70% bar. The worst toy is still the floor mouse at col 94
(78%).

**Stills** (*stepped frames*, desktop):
- The shelf soldier stands out dark against the lilac wall, from the floor.
- The desk mouse, lilac-grey, sits clear of the grey-green desk top.
- The duct soldier, moved to col 59 in front of the bright white counter,
  still reads as a dark figure.

### 3.3 Fair to the person bot

*Measured.* This is per toy, from the same runs. "Hurt" counts the person
bot losing wind with that toy the nearest live one, within 300 px.

| | Duct soldier | Shelf soldier | Desk mouse |
|---|---|---|---|
| **Careful, desktop** | stopped 1.4 s after it was seen, 6/6; hurt 0 | stopped 1.5 s after, 6/6; hurt 0 | stopped 2.2 s after, 6/6; hurt 0 |
| **Careful, touch** | stopped 2.3 s after, 6/6; hurt 0 | stopped 2.6 s after, 6/6; hurt 0 | stopped 2.5 s after, 6/6; hurt 0 |
| **Person, desktop** | **never stopped, 0/6**; hurt 0 | stopped 1.6–1.7 s after, 6/6; hurt 0 | stopped 2/6; hurt once on 6/6 |
| **Person, touch** | **never stopped, 0/6**; hurt 0 | stopped 4/6; hurt once on the other 2 | stopped 0/6; hurt once on 6/6 |

- The person bot clears 6/6 on both cameras. No toy traps it.
- The desk mouse costs it one bite (25 wind) every run. That is the rank
  cost Fahad accepted.

### 3.4 Pixel style and resolution

*Stepped frames, opinion.*
- All three are the existing rusty-soldier and mouse sprites, at the same
  scale and palette. No new art.
- The rusty soldier's sprite is unchanged. Nothing about it reads as a
  German WWII or SS uniform.

---

## 4. The suites and the bots

### 4.1 Suites

*Measured.* All twelve ran one at a time, in one freshly loaded page, in the
table's order, on the desktop viewport.

| Suite | Result |
|---|---|
| teach | 23/23 |
| desk | 23/23 |
| room | 15/15 |
| mouse | 19/19 |
| challenge | 27/28 |
| game | 75/75 |
| feel | 39/39 |
| soldier | 38/38 |
| rusty | 21/21 |
| rescue | 13/13 |
| jack | 23/23 |
| audio | 58/58 |
| **Total** | **374/375** |

The one failure is `[rank]`, the accepted miss:

> person 46.3C 40.9C 36.6D 38.7D 42.0C 38.9D (median 39.9, D); careful
> 97.5A ×6; sprayer 61.6C ×6

That is the suite's own desktop run (nit N3).

### 4.2 Bots, `scorecard-ex.js`

*Measured.* In a freshly loaded page, `EX.start()` ran both cameras. The
table below is set against the round 2 bands written before building. ✗
marks a miss.

| Measure | Band | Desktop | Touch |
|---|---|---|---|
| Longest kill gap, spanning the chair climb | ≤ 11 s | **11.3 s ✗** (cols 96–160) | 11.0 s |
| ...not spanning it | ≤ 8 s | 3.2 s | 3.3 s |
| Kills in the first 30 s | ≥ 6 | 7 | 7 |
| Toy on camera | ≥ 55% | 56% | 65% |
| Fire held, careful | ≥ 11% | 11–12% | 12% |
| Fire held, person | ≥ 4% | **3–4% ✗** | **3–5% ✗** |
| Shots the toys fire at the careful bot | 4–12 | **3 ✗** | **3 ✗** |
| Toys stopped by the sprayer | ≥ 7 of 17 | **6 of 16 ✗** | **6 of 16 ✗** |
| Decisions per 10 s | ≥ 5 | 5.4–5.5 | 5.6–5.7 |
| ...the fewest in any 10 s | ≥ 2 | 2 | **1 ✗** |
| Sections where the person bot is hurt | ≥ 3 | 3–4 | 3–5 |
| Careful bot's time | 43–50 s / 41–50 s | 44.0–44.1 | 42.4–42.5 |
| Walker / sprayer / careful / person | 0/6, ≥4/6 collapse, 6/6, 6/6 | 0/6, 6/6, 6/6, 6/6 | same |
| Person median rank | C (accepted miss) | 40.9 C | **36.6 D** (accepted) |
| Collapse to control, person | ≤ 2 s | 0.42–1.10 | 0.42–1.10 |
| `draw()` p95 | ≤ 1 ms | 0.7 ms (my 360-frame timing; not the harness) | — |
| Readability at every toy spot | ≥ 70% | worst 78%; new spots 100/95/93% | — |

Tracked, not banded:
- the music's L1 share is 78% / 77% (§8.6 asks 40–70% of the finished
  track; the plan sends this to round 3);
- the person bot's collapses are all at cols 244–302.

### 4.3 The playBot fire-rule change in `test-game.js`

*Measured.* I built `playBot` twice from the file: once as it is, and once
with the old line (`reload = false` only once the spring is full). I ran
both with `noAssist`, seeds 1–9, the setup `[assist]` uses.

| Rule | Result |
|---|---|
| New | 9/9 cleared, 45.4–45.9 s, 1 collapse each |
| Old | 1/9 cleared (s7, 76 s): **stalled** at col 250 on s1–4 and s9 (`stuckAt` 5002 px, 1–2 collapses); 3 runs ended at col 302 uncleared after 94–96 s |

**Is it honest?** Mostly, yes.
- The fair bars in `test-challenge.js` still reload only when full (line
  132, unchanged). With that same habit they clear 6/6 on both cameras.
- So the game doesn't punish "wait for a full spring" as such. The crude
  bot fails because it empties the spring at nothing on the walk from a
  flag, then waits 3.6 s at the jacks.

**But the comment misdescribes the failure:**
- It says the bot "was shot down there on 7 of 9 seeds". Measured, it
  mostly *stalls* at col 250 with one or two collapses.
- The bot's contract a few lines above still says it "holds again once it
  is full".

See nit N1.

---

## 5. Findings

### Blockers

**None.**
- Every hard rule holds:
  - RUN = 190;
  - no new enemy type;
  - no new art;
  - no writing in the room (the hints are the HUD strip);
  - the sparkle is brass and the flash white, so nothing in bullet coral;
  - the melody is clear (§2).
- No trap or soft-lock was found.
- The person bot clears 6/6 on both cameras.
- The only failing check is the accepted `[rank]`.

### Should-fix

**S1. The "HOLD JUMP TO JUMP" hint clears about 1 s after it appears,
before the player has jumped anything.** *Measured, stepped frames.*
- **What happens:**
  - On the third fall into the first gap (col 47), the hint comes up.
  - It is gone 1.07 s later, mostly while the hero collapses and respawns
    at col 3.
  - Before this round it stood for 4.5 s.
- **Why** (`game.js` ~870):
  - Its done test is `player.onGround && gapOf(player.x) !== g`.
  - On solid floor, `gapOf` returns the hero's own column, which is never
    the gap's first column.
  - So "done" is true the moment he stands anywhere, including the respawn
    spot. The comment's intent was "over that gap and standing".
- **Who it hurts:** this is the one hint for the player who most needs it,
  one who hasn't worked out jumping.
- **Why no check caught it:** the new `[hints]` check in `test-teach.js`
  covers fire, rewind and the run-down toy, but not this hint.
- **Fix, within scope:** have the done test require him past the gap, for
  example `player.x > trouble.x` beyond the gap's far edge. Add this hint to
  `[hints]`.

**S2. Five round 2 bands miss, and the plan says "reverted, not
re-banded".** *Measured.*
- **The misses** (§4.2):
  - shots the toys fire at the careful bot: 3, against 4–12, both cameras;
  - toys stopped by the sprayer: 6 of 16, against ≥ 7, both cameras;
  - fire held, person: 3% on some seeds, against ≥ 4%, both cameras;
  - the fewest decisions in any 10 s on touch: 1, against ≥ 2;
  - the desktop kill gap across the chair: 11.3 s, against ≤ 11 s.
- **Shots fired is the telling one.** None of the three new toys fires at
  the careful bot: it stops each 1.4–2.6 s after seeing it (§3.3). The
  person bot doesn't fight the duct soldier at all (S3).
- **This isn't a blocker by this review's definitions.** But by the plan's
  own rule, the round can't be called done with these misses unless each is
  reverted, or Fahad is asked.
- The rank is his already-accepted miss, and isn't counted here.

**S3. The duct soldier is no fight for the person bot.** *Measured.*
- **What happens:**
  - On 12 of 12 person runs, both cameras, the bot jumps the duct over
    him, lands past him and runs on.
  - It never stops him, and he never hurts it.
  - Only the careful bot, which acts on the instant, stops him.
- **Why it matters:** the map's stated intent ("so the first jump is also a
  fight") holds only for the ceiling bot. The fair bar walks past him.
- **What it leaves behind** (*measured*):
  - He follows the hero right along his patrol.
  - A player who passes him, then falls at the gap at cols 72–74,
    respawns at flag 1 (col 55) about 6 px in front of a live soldier.
  - In 4 s nothing hit the hero there (the 1.5 s grace, then the soldier's
    walk), so it isn't a trap.
- This is the measured reason S2's "shots fired" didn't move.
- Whether to re-place him, or accept it, is the builder's call against the
  plan, not a new mechanic.

**S4. `test-challenge.js`'s rusty `[readable]` check pools every soldier
spot, and the pool hides the shelf spot.** *Measured.*
- **How the check works:** it reads one 10th–90th percentile backdrop from
  all seven soldier spots together. It then counts wind-up pixels at 3 : 1
  against both tones.
- **Spot by spot, with the check's own rule:**
  - The six floor-band spots each pass: the wind-up beats marching by 15
    pixels.
  - **The shelf spot (col 106–108)** has a two-tone backdrop
    (0.057–0.250). There, no frame of any pose reaches 3 : 1 against both
    tones: wind-up 0, march 0.
  - Against the shelf spot's own median tone instead, the wind-up beats
    marching by 7 pixels. The check's bar is 10.
- **The duct soldier:**
  - His start was set at col 50 so the check reads the plain wall there.
    The map comment says so: "from col 53 on the wall behind him is
    bright".
  - His patrol runs to col 69. In front of the bright counter at col 59,
    his wind-up is *less* visible than his march (−63 pixels against the
    median).
  - In play he only goes there chasing a hero who has passed him, so this
    half is a nit.
- **Answer to the brief's question:** no, the check isn't measuring the
  right thing. A pooled backdrop lets one unusual spot fall outside the
  percentiles. The tell is weakest exactly where the new toy fires down at
  a climb.
- **Fix:** evaluate per spot, and require the margin at each, with a
  per-spot backdrop rule that a two-tone spot can meet (its median, say).
  Then re-check the shelf soldier.

### Nits

**N1. The playBot comment and contract** (§4.3). The change is defensible.
- Its comment should say what was measured: a stall at col 250, not "shot
  down 7 of 9".
- The contract line ("holds again once it is full") should name the
  half-spring exception.
- The plan logs bot-rule changes for the challenge bots. This isn't one of
  them, but it's the same kind of decision and belongs in the round's log.
  *Measured.*

**N2. A respawn at flag 1 can put you 6 px from a live duct soldier** (S3).
It does no damage, but a player who sees a soldier at their heel on
arriving may read it as a bug. *Measured.*

**N3. The two rank measures disagree near C/D on desktop.** *Measured.*
- `scorecard-ex` gives a person median of 40.9 (C).
- `test-challenge [rank]`, on the same desktop camera, gives 39.9 (D).
- The accepted miss was described as "D on touch". It's D on desktop too, by
  the suite's own run.
- Worth knowing before the one-time re-scale.

**N4. The music's L1 share is 78% / 77%, over §8.6's 70%.** The plan sends
this to round 3. Recorded here so it isn't lost. *Measured.*

**N5. The melody check's blind spots** (§2.3): a re-struck note, an
octave-displaced note, and any tune but the three. It's acknowledged in the
code. *Measured.*

**N6. Stale counts.** *Measured (code read).*
- The `build-level.js` comment says "four toys added"; three are in.
- The plan's band reads "≥ 7 of 17"; the level now has 16.

**N7. The hit flash is 3 × 3 px**, a white flash over a warm glow, for 3–4
frames. `test-feel [hit flash]` proves it fires once per non-killing hit, on
the toy. In my stepped still at display scale I couldn't make it out against
the jack. Whether it fixes F1's "barely registered" is for Fahad's eyes.
*Stepped frames + opinion, for Fahad.*

**For Fahad (not findings):**
- The desk mouse bites the person bot once every run (12/12). That is the
  accepted rank cost; it still clears 6/6.
- His ear on sketch B's bars 5–7 (the falling sequence) and bar 1 (A A → D)
  is the last word on originality.

---

## 6. Verdict

**No blockers.** The melody is clear: the rewritten bars no longer carry the
three tunes, and I recognise nothing else. The melody check provably fails
on each of the three tunes, transposed or re-timed. The map check is sound
and was broken on purpose. All 374 other checks pass, with only the
accepted `[rank]` failing. Every hard rule holds.

**Not ready to commit as round 2 as it stands, by the plan's own rule:**
- **S1** is a real regression in the hint this round set out to improve. It
  is a small fix, plus one check.
- **S2 and S3:** five bands miss, and the new toys don't yet do what they
  were placed to do. None fires at the careful bot, and the person bot
  jumps the duct soldier. The plan says such results are reverted or taken
  to Fahad, not re-banded.
- **S4:** the readability check passes for the wrong reason at the shelf.

Fix S1 and S4, then either act on S2/S3 within the plan or put them to
Fahad, before the `ex-r2` commit.
