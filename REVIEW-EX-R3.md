# Review: excitement round 3, the combat pass, step 2

*Independent review, 2026-12-15. Lens: a new player, plus the melody
check. I played cold before reading any code or plan.*

**What I read, after the cold pass:**
- the diff since `ex-r2` (the six named files);
- `audio.js` at HEAD;
- `REVIEW-EX-R2.md`;
- `REVIEW-L1-EXCITEMENT.md` §5, §8.4–§8.6 and §9 A1;
- `EXCITEMENT-ROUNDS-PLAN.md` up to the round log, plus round 3's bands
  table;
- `ROOM-PLAN.md` §3;
- from `EXCITEMENT-SESSION-PROMPT.md`, only "The suites" table and loader.

**One slip to declare:** printing the bands section, I also read the
paragraph just after the table, "Round 3, as built", about 15 lines of the
builder's own summary. I read nothing else of the builder's write-ups.

I changed no project file except this one, and committed nothing. Every
break in §4 was made in page memory, never on disk.

**How each finding was judged:** *measured*, *stepped frames*, *real-time
preview* or *opinion*. A finding about feel or sound that isn't measured is
for Fahad, not for fixing.

---

## 1. Cold pass (written before reading code or plan)

### Conditions

**Real-time play wasn't possible.**
- The app reports this session open in no window, so `show_pane` did
  nothing.
- `requestAnimationFrame` ran 0 frames in 1 s.
- So I drove `frame(t)` by hand at 60 fps, with synthetic key events and a
  screenshot every 4–60 frames. Everything in this section is *stepped
  frames*.
- I couldn't hear anything.

**A harness trap, mine, now fixed:**
- My first stepper let every `frame()` call queue another rAF callback:
  244,000 of them.
- Each screenshot that stalled then ran that backlog with my keys still
  held.
- So that first run's collapse, on the floor just past the rulers, is not
  evidence. I discarded it.
- I reloaded, used a stepper that swallows rAF, and replayed from the
  splash.

### Desktop, clean run

- Start to **LEVEL CLEAR**: toys stopped 13/16, rescued 1/1, no collapse.
- **Lowest wind:** about 10% at the toy box, and about 15–20% after the
  block-wall squad and after the jack under the stilted book.

### Touch, 740 × 360

- I played the splash and the opening fight only.
- The splash shows the pad glyphs and "Tap to start", and reads clearly.
- The camera is closer in. The pads sit over the bottom strip of the
  floor.

### What I didn't understand

- **How to get up the cabinet.**
  - Holding right+jump against it bobs in place for seconds while the wind
    drains.
  - The way up is the hanging cord just left of it. I found it by luck.
  - The climb hint ("let go of ← · press and hold SPACE to climb") only
    came up after I'd fallen off the desk holding left against its leg.
- **Whether the mouse can be shot standing.** My shots passed over it the
  first two times. A later mouse died to shots.
- **That the wind bar is health and clock at once.** It falls all the
  time, so it took me a while to tell a hit from the drain.

### Where I first collapsed

Never, in the clean run.

### Fair and unfair

- **Opening soldiers: fair.** You see the aim, you shoot first, and the
  kill debris is good.
- **The soldier across the second gap** hit me from the right edge of the
  screen, barely in view. It felt cheap, once.
- **The mouse** got me 3 times in 5 meetings. Jumping it needs a late,
  full jump. Stepped frames make that timing worse than real time would.
- **The push-pin after the rulers** took about 40% of the bar in one step.
  It's visible (red), but costly for someone who doesn't yet know pins
  hurt.
- **The squad behind the block wall** (the bursting soldiers): I landed
  between the two and took one hit.
  - I saw no tell that said "burst coming".
  - At 8 frames between stills I couldn't judge that, so I left it for §3
    to measure.
- **The jack under the stilted book, beside a soldier:** about 20% lost,
  and I couldn't say from what.

### What I could and couldn't read in time

- **Could:**
  - the soldiers' aim pose;
  - the kill debris;
  - the run-down toy prompt;
  - "Soft! Tap → → quickly" on the cushion;
  - the wind keys.
- **Couldn't:**
  - who shot me at the squad;
  - whether a hit was one shot or two.
- On several stills the hero was invisible, on a blink frame after a hit,
  and I had to look for him.

### What looked wrong

Nothing against a hard rule.
- **The hero:** a tin soldier in a red coat and a tall plumed shako.
- **The enemies:** rusty brown soldiers, a grey mouse and a black jack box.
- **The toy box:** a toy-soldier picture on its front.
- **Writing:** the blocks carry single letters only. The banners are in the
  HUD, not the room.

---

## 2. The music

### 2.1 The whole track as note names

*Measured (code read), from `Music.SONG` in `audio.js`.* Holds and rests
are dropped, so the notes are in order. Bars 1–2, the intro, have no lead.

| Bar | Chord | Lead |
|---|---|---|
| 3 | Dm | A5 A5 D6 C6 A5 F5 G5 |
| 4 | G | B5 G5 D5 G5 B5 A5 G5 |
| 5 | Dm | A5 A5 F6 E6 C6 D6 A5 |
| 6 | C | C6 G5 E5 G5 C6 B5 A5 |
| 7 | Dm | D6 D6 A5 D6 F6 E6 D6 C6 |
| 8 | G | B5 B5 G5 B5 D6 C6 B5 A5 |
| 9 | F | A5 A5 F5 A5 C6 B5 A5 G5 |
| 10 | C | E6 C6 G5 E5 G5 |
| **11** | Dm | A5 A5 D6 C6 A5 F5 G5 *(bar 3 again)* |
| **12** | G | B5 D6 G5 D6 B5 E6 D6 |
| **13** | Dm | F6 F6 D6 A5 C6 D6 F6 |
| **14** | C | E6 C6 G5 E6 G6 F6 E6 |
| **15** | B♭ | D6 D6 B♭5 F5 B♭5 C6 D6 F6 |
| **16** | F | C6 C6 A5 F5 A5 C6 F6 E6 |
| **17** | G | D6 D6 B5 G5 D6 G6 F6 D6 |
| **18** | C | E6 G6 E6 C6 D6 E6 |
| **19** | F | C6 A5 F6 G6 A6 F6 |
| **20** | C | E6 G6 E6 C6 D6 |
| **21** | Dm | F6 A6 F6 D6 E6 F6 |
| **22** | B♭ | D6 B♭5 C6 D6 F6 |
| **23** | F | C6 A6 G6 F6 C6 A5 |
| **24** | C | G5 C6 E6 G6 E6 C6 |
| **25** | B♭ | B♭5 D6 G6 F6 D6 C6 |
| **26** | C | E6 G6 C6 E6 G6 |
| **27** | Dm | A5 A5 D6 A5 F6 A5 E6 A5 |
| **28** | C | G5 G5 C6 G5 E6 G5 D6 G5 |
| **29** | B♭ | F5 F5 B♭5 F5 D6 F5 C6 F5 |
| **30** | C | G5 G5 C6 G5 E6 G5 G6 |
| **31** | B♭ | D6 D6 F6 D6 B♭6 F6 D6 B♭5 |
| **32** | A | C♯6 C♯6 E6 C♯6 A6 G6 E6 |

Bold bars are new in round 3. Bars 3–10 are sketch B, which round 2's
review checked.

### 2.2 Do I recognise any phrase?

*Opinion, from note names. I can't hear.*

**Bars 11–26: no.**
- A′ (bars 11–18) answers the hook higher. Bars 15–17 are one bar-long
  figure (repeated note, fall, climb) stepped through B♭, F and G.
- B (bars 19–26) is broken-chord lines in longer notes, in F.
- I can name no game, film, TV, pop or folk tune in either, and nothing of
  the old lullaby.

**Bars 27–31, the turnaround: one doubt, low but real.**
- These bars are a pedal-note figure: the chord's fifth struck on every
  eighth, with a line above it. Bar 27 is A A D A F A E A.
- That device is common, from Baroque string writing to game music. It
  reminds me of the pedal-point figures in Konami's Castlevania scores,
  "Bloody Tears" in particular.
- **I can't match it.** I don't have that tune's notes to hand, and a web
  search didn't produce a transcription.
- What I have is a stylistic association, not a phrase I recognise.
- The hard rule is that any doubt goes to Fahad. See **B1**.

### 2.3 Does the melody check cover every new bar?

*Measured.*
- **Both melody checks read `Music.lead`,** the whole 32-bar song's lead:
  206 notes, as a loop, so the bar 32 → bar 3 seam is in too.
  - The five-note run against the old tune and the jingle: 184 runs, none
    shared.
  - The six-note run against Bella Ciao, Greensleeves and Korobeiniki: 195
    runs, none shared.
- **So every new bar is covered,** for those three tunes and our own two.
- **Its blind spots stand,** as round 2's N5 said: any other tune, a
  re-struck note, an octave-displaced note. It couldn't catch B1's doubt
  whatever the answer.

### 2.4 The measures, rendered offline

*Measured.* I rendered the song in each layer through the suite's bus and
its 300 Hz high-pass (the phone), with my own render loop in the page. The
suite's own `[music]` lines agree with every figure below.

**Shape:**
- 32 bars: the intro once, then a loop of 30.
- The loop is **47.37 s**, against ≥ 45 s.
- The song once through is 50.53 s.
- No 2-bar block of the lead repeats back to back.

**The L1 share,** from the scorecard: **67–68% desktop, 65% touch**, against
40–70%. Layer changes are never closer than 2 bars.

**Peaks through the high-pass:**

| | Peak |
|---|---|
| Shot | −24.3 dB |
| **Kill** (`killToy`) | **−20.1 dB** |
| Music, L0 | −29.2 dB |
| Music, L1 | −27.6 dB |
| Music, L2 | −27.4 dB |

**The shot stays on top in every layer:**

| Layer | Shot over the music's peak |
|---|---|
| L0 | 4.9 dB |
| L1 | 3.3 dB |
| L2 | **3.1 dB**, against a bar of 3 |

**The kill stays on top,** and by more:
- 7.3 dB over the music's loudest peak;
- in 35 ms windows, the kill's loudest at −29.0 dB against the music's
  loudest at −40.4 dB, so 11 dB.

**From the suite** (`test-audio`, 54/54):
- 152.00 bpm, measured from the hats;
- a kick on every bar's beat one, 1.3 dB under the snare;
- percussion 6.81 onsets a second in L0 and 9.90 in L1;
- the lead at **4.08 notes a second**, against 4–6;
- RMS −48.5 dB against the old track's −45.4 dB (bar: no more than
  −42.4 dB);
- the quietest footstep (−47.2 dB) over the music's median 35 ms window
  (−52.1 dB).

**Sketch A and the M switch are gone:**
- no `addSwitch('music'…)`;
- no `Music.sketch`;
- no `KeyM`.

---

## 3. The bursts (cols 242, 248, 290)

### 3.1 What they do

*Measured, code read and `[burst]`.*
- **Which soldiers:** cols 242, 248 and 290, the ones from col 200 on.
- **The second shot:** 0.200 s after the first, on the same bearing, at
  240 px/s. That puts it 48 px behind the first.
- **A hit between the two** cancels the second shot.
- **The tell:** the same 21-tick wind-up (0.35 s) as every other soldier.
- The early soldier (col 30) fires once.

### 3.2 Can a new player see one coming and get out of the way?

*Measured, stepped frames.*

**The probe:**
- one soldier alive, the hero standing 150 px off on the side the soldier
  can see;
- the hero starts a full jump (held 40 frames) when the first shot is
  D px from his centre;
- D from 0 to 120 px in 5 px steps;
- each soldier run with his burst on, then with his burst set off in
  memory.

| Soldier | A full jump dodges everything when started at | With the burst off |
|---|---|---|
| col 30 (early) | 20–100 px | the same |
| col 50 | 20–95 px | the same |
| **col 242** | **20–55 px** | 20–100 px |
| **col 248** | **20–50 px** | 20–95 px |
| col 290 | no jump works | no jump works either (the spot, not the burst) |

**What that means:**
- Against one shot, a full jump started anywhere in a window of about
  80 px works. That is about 0.33 s.
- Against a burst, the window shrinks to about 35 px, roughly 0.15 s. The
  jump has to start late.
- A jump started early, which beats every earlier soldier, clears the
  first shot and comes down into the second.
- A short hop (held 6 frames) dodged nothing, burst or not.

**The tell gives no warning:**
- A bursting soldier winds exactly as the others do. Nothing on screen says
  this one fires twice.
- A new player learns "jump the shot" on cols 30–110, with a generous
  window. At 242–248 the same habit gets them hit.
- I couldn't read why I was hit at the squad in the cold pass (§1).

**Standing still costs the same either way:**
- One hit, with the burst or without it.
- The 0.9 s of invulnerability after a hit swallows the second shot.
- So the burst only punishes a player who tried to dodge. See **S1**.

### 3.3 Fair to the person bot?

*Measured, `scorecard-ex`, fresh pages.*
- **Clears:** 6/6 on both cameras.
- **Collapse to control:** 0.42–1.10 s.
- **The person bot doesn't dodge yet.** That's round 4's rule. It takes the
  first shot, so it mostly meets the burst as one hit.
- Nothing traps it. By this review's definition the level is still fair to
  it.

### 3.4 Do they move the bands they were meant to?

*Measured.*

**The method:** the same `EX.start()` in a fresh page, once at HEAD and
once with every soldier's `burst` set off after each `reset()`, in memory.
The bursts-off run reproduces the plan's "R2 final" column to the digit:
- 55% / 47%;
- 40.5 C / 37.0 D;
- 11.3 / 11.2 s.

So it is a clean control, and it shows that nothing else in play changed.

| Measure | Bursts off (= R2 final) | Bursts on (HEAD) | Round 3 band |
|---|---|---|---|
| Person collapses, sections; most in a 20-col window, desktop | 2; 55% | 2; **45%** | ≥ 2; ≤ 50% ✓ |
| ...touch | 2; 47% | 2; **50%** | ≤ 50% ✓ (on the line) |
| Person collapses, all runs, desktop / touch | 20 / 19 | 20 / 18 | — |
| Person median, desktop / touch | 40.5 C / 37.0 D | **32.9 D** / 40.7 C | tracked |
| Shots at the careful bot, desktop / touch | 3 / 3 | 4 / 3 | ≥ 3 ✓ |
| Sprayer: seeds with a collapse, desktop / touch | 6/6 / 6/6 | 5/6 / 6/6 | ≥ 4/6 ✓ |

**What the bursts did:**
- **Desktop:** they moved the collapse band, by moving about two collapses
  from cols 267–282 to cols 249–250.
- **Touch:** the band moved the wrong way, 47% → 50%, and now sits on the
  line.
- **No new section.** Every person collapse is still at cols 244–302, on
  both cameras.
- **The final target** (≥ 3 sections, ≤ 40%) can't come from bursts that
  start at col 242. With the waves reverted, nothing in round 3 spreads the
  collapses out. See **N1**.

### 3.5 Every round 3 band, at HEAD

*Measured, `scorecard-ex`, fresh page, both cameras.*

| Measure | Band | Desktop | Touch |
|---|---|---|---|
| Person collapses: sections; most in 20 cols | ≥ 2; ≤ 50% | 2; 45% ✓ | 2; 50% ✓ |
| Music L1 share | 40–70% | 67–68% ✓ | 65% ✓ |
| Kill gap, spanning the climb | ≤ 11.3 / ≤ 11.2 s | 11.3 ✓ | 11.2 ✓ |
| ...not spanning it | ≤ 8 s | 3.2 ✓ | 3.3 ✓ |
| Kills in the first 30 s | ≥ 6 | 7 ✓ | 8 ✓ |
| Toy on camera | ≥ 55% | 55% ✓ | 64% ✓ |
| Fire held, careful | ≥ 11% | 11–12% ✓ | 12% ✓ |
| Fire held, person | ≥ 3% | 3–4% ✓ | 3–5% ✓ |
| Shots at the careful bot | ≥ 3 | 4 ✓ | 3 ✓ |
| Toys stopped by the sprayer | ≥ 5 of 16 | 6–7 ✓ | 5–7 ✓ |
| Decisions per 10 s; fewest | ≥ 5; ≥ 2 | 5.7; 2 ✓ | 5.7; 2 ✓ |
| Sections the person bot is hurt in | ≥ 3 | 3–5 ✓ | 3–5 ✓ |
| Careful bot's time | 43–50 / 41–50 s | 44.1–44.2 ✓ | 42.3 ✓ |
| Walker / sprayer / careful / person | 0/6, ≥ 4/6 collapse, 6/6, 6/6 | 0/6, 5/6, 6/6, 6/6 ✓ | 0/6, 6/6, 6/6, 6/6 ✓ |
| Collapse to control, person | ≤ 2 s | 0.42–1.10 ✓ | 0.42–1.10 ✓ |
| `draw()` p95 | ≤ 1 ms | 0.6–0.9 ms warm ✓ (see N6) | — |
| Readability at every toy spot | per spot | ✓ (§4.2) | — |

**Every band is met on both cameras.**

---

## 4. Round 2's fixes

### 4.1 The "HOLD JUMP" hint

*Measured.*
- **The done test** (`game.js:881`) is now "on the ground at or past the
  gap's far edge" (`gapEnd(g)`).
- **The check:** `test-teach [hints]` now covers it:
  - it stays up at the spawn;
  - it stays up on the near lip;
  - it clears once he stands past the gap.
- **I broke it on purpose:** I put back round 2's done test
  (`gapOf(player.x) !== g`) by redefining `noteFall` in page memory.
  `[hints]` **failed**, with "gone after 0.65 s standing at the spawn, gone
  after 0.65 s on the near lip".
- **The fix holds.**

### 4.2 Readability, judged per spot

*Measured.*
- **The check:** `test-challenge [readable]` now reads each soldier's own
  backdrop. All seven spots pass, the shelf at col 110 included: winding
  31+ pixels against marching 18, on a wall of 0.057–0.081.
- **I broke it on purpose:** I moved the shelf soldier back to col 106,
  his round 2 spot, in `LEVEL.map[10]` in page memory.
  `[readable]` **failed** on that spot alone: "col 106 0.057–0.250: winding
  0+, march or stand 0 FAILS".
- **The fix holds,** and it now catches exactly what round 2's pooled check
  hid.

### 4.3 The shelf soldier at col 110

*Measured.*
- The map has R at col 109 and t at col 110, on row 10.
- `test-game [pickup]`, which `ex-r2` broke, now passes. Its setup puts the
  toys away first, and the comment says why.

### 4.4 The `test-game.js` comment

*Measured, code read.* The playBot comment now says what was measured:
- with the old rule, it stalled at col 250 and cleared 1 of 9;
- the contract names the half-spring exception.

That was round 2's N1, and it is in `ex-r2`.

### 4.5 No trace of the reverted waves or guards

*Measured.*
- **A search of the code** finds no dormant, asleep, wave, wake or in-turn
  logic in:
  - `game.js`;
  - the suites;
  - `scorecard-ex.js`;
  - `audio.js`;
  - `build-level.js`;
  - the toy files.

  The only "sleep" hits are the older off-screen culling.
- **No switch is left** on the pause screen.
- **The bursts-off control run** reproduces round 2 final to the digit
  (§3.4). So nothing else in play differs from `ex-r2`.

---

## 5. The suites

*Measured.* Each suite ran in its own freshly loaded page, in the table's
order, on the desktop viewport. No two suites shared a page.

| Suite | Result |
|---|---|
| teach | 23/23 |
| desk | 23/23 |
| room | 15/15 |
| mouse | 19/19 |
| challenge | **28/29** |
| game | 75/75 |
| feel | 39/39 |
| soldier | 38/38 |
| rusty | 21/21 |
| rescue | 13/13 |
| jack | 23/23 |
| audio | 54/54 |
| **Total** | **371/372** |

The one failure is `[rank]`:

> person 46.3C 31.3D 23.9D 32.9D 29.4D 44.0C (median 32.1, D); careful
> 97.5A ×6; sprayer 64.4C 64.4C 64.4C **75.0B** 64.4C 64.4C

Fahad's accepted miss is the person's rank. **The sprayer's B is new.** See
**S2**.

---

## 6. Findings

### Blockers

**B1. A doubt about the turnaround (bars 27–31): it goes to Fahad.**
*Opinion, from note names.*
- **The figure:** a pedal note on every eighth with a line above, in D
  minor. Bar 27 is A A D A F A E A; bar 28 is G G C G E G D G; bar 29 is
  F F B♭ F D F C F.
- **What it reminds me of:** the pedal-point figures in Konami's Castlevania
  music, "Bloody Tears" in particular.
- **The limits of that:**
  - I can't match notes. I have no transcription, and a web search found
    none.
  - It may be no more than a shared, common device.
  - I recognise no phrase elsewhere in the 30 bars.
- **Why it's a blocker anyway:** by the hard rule, any doubt is a blocker,
  and it goes to Fahad's ear.
- **The question for him:** hum bars 27–29 once. Do they call up a tune he
  knows?
  - **If not,** this closes.
  - **If so,** the bars are self-contained. Breaking the strict alternation
    or moving the pedal under the line is a small rewrite. The melody
    checks would then be re-run.

### Should-fix

**S1. A burst has no tell of its own, and it punishes the dodge the early
soldiers teach.** *Measured (stepped probe, §3.2), plus stepped frames
(§1).*
- **What happens:**
  - A full jump dodges a single shot if started anywhere in about 0.33 s.
  - Against the bursts at cols 242 and 248 that window is about 0.15 s, and
    the jump must start late.
  - The early jump that works on every soldier before col 242 clears the
    first shot and lands in the second.
- **Why a player can't see it coming:** the wind-up is identical to the
  single-shot soldiers'.
- **Standing still is never punished:** one hit, burst or not, because the
  0.9 s of invulnerability covers the second shot. So the burst costs only
  the player who tried.
- **Why it matters for this lens:** a new player meets it at the squad,
  can't tell why the dodge that always worked now fails, and reads it as
  unfair. I couldn't read it in the cold pass either.
- **Within scope, no new mechanic.** For example:
  - a tighter `BURST_GAP`, so that one well-timed full jump clears both
    shots. By the measured figures about 0.1 s ought to be enough, but I
    haven't measured it;
  - or making the bursting soldiers' existing wind-up visibly longer, with
    the same clip held longer.
- **The plan's own answer** is round 4's A2: "their burst ... fired in a
  low-high pair that you hop between".
- **Builder's call:** fix the burst now, or make round 4 own it explicitly.
  Either way, decide before the squad becomes the place every first-timer
  collapses.

**S2. `[rank]` now fails on a clause Fahad didn't accept: a sprayer run at
B.** *Measured.*
- **The check asks three things:**
  - the person's median at C. **This is the accepted miss.**
  - every careful run an A;
  - the sprayer never above a C.
- **At HEAD,** sprayer seed 4 scores **75.0 B**. It clears in 40.4 s with
  no collapse.
- **Where it comes from:**
  - Round 2's review recorded the sprayer at 61.6 C on all six seeds.
  - With the bursts off, the scorecard's sprayer collapses on 6/6 seeds.
  - With the shelf soldier back at col 106 and the bursts on, the B is
    still there (72.5 B).
  - So the B follows the bursts.
- **Why it matters:** the accepted person-rank failure hides a second
  failure in the same check. A check that already fails can't flag a new
  regression.
- **Fix, within scope:** either
  - judge the sprayer clause apart from the accepted miss, so it's seen; or
  - bring the sprayer back under C.

  Whether a sprayer B is acceptable is the plan's call, and is Fahad's if
  it touches his rank decision. It shouldn't pass unseen inside an accepted
  failure.

### Nits

**N1. The bursts meet the collapse band, but barely, and not where the
target is going.** *Measured (§3.4).*
- **Desktop:** 55% → 45%, from about two collapses moving within the same
  section.
- **Touch:** 47% → 50%, which got worse, and is on the line.
- **Sections:** still 2 of 10. Every person collapse is at cols 244–302.
- With the waves reverted, round 3 adds nothing that can reach the final
  target of ≥ 3 sections and ≤ 40%. Later rounds should know they start
  from here.

**N2. Two music margins are thin.** *Measured.*
- The shot over the L2 peak is 3.1 dB, against a bar of 3.
- The lead is at 4.08 notes a second, against a floor of 4.
- Any added voice or denser bar later will trip them.

**N3. The kill isn't checked against the music on its own.** *Measured.*
- `[music]` checks the shot, and the music's RMS under the quietest voice.
- The brief asks for "the shot and the kill" on top.
- Measured here, the kill clears comfortably: 7.3 dB over the music's peak
  and 11 dB in 35 ms windows. But no check would see it slip.

**N4. The person bot's desktop rank fell from 40.5 C to 32.9 D with the
bursts.** *Measured.*
- Touch went the other way, 37.0 D → 40.7 C.
- This is inside Fahad's accepted miss. It's recorded so the one re-scale
  is set against the level as it now is, not round 2's.

**N5. The melody check's blind spots stand,** as round 2's N5 said. It
couldn't have caught B1 for any tune but the three. *Measured.*

**N6. `draw()` timing in a hidden pane is noisy.** *Measured.*
- I swept the camera across the level, 342 frames a pass.
- **Warm passes:** p95 0.6–0.9 ms.
- **The first, cold pass:** 1.5 ms, while the layers bake.
- This is inside the band, but the hidden pane makes it a weak number.

### For Fahad, or the parking lot

These are outside round 3's scope, from the cold pass. Each is *stepped
frames* and *opinion*.

- **The cabinet climb.**
  - The cord is the only way up, and I found it by chance.
  - The climb hint fires at the desk leg, not at the cabinet.
  - `ROOM-PLAN` §3 rule 7 is "anything that looks climbable is climbable",
    and the reverse is worth a look: the cord doesn't look like the way
    up.
- **The floor mouse** got me 3 times in 5, and standing shots pass over it.
- **The push-pin after the rulers** costs about 40% of the bar in one step.
- **The soldier across the second gap** fires from the screen's edge.
- **Blink frames** leave the hero invisible on some frames. A first-timer
  can lose sight of himself.
- **On touch,** the pads cover the bottom strip of the floor.

---

## 7. Verdict

**One blocker, and it is Fahad's to settle: B1,** a low-confidence doubt
about the turnaround's pedal-note figure (bars 27–31). By the hard rule it
goes to his ear before this music is committed as final. If he hears no
known tune, it closes with no change.

**Everything else holds:**
- **The suites:** 371 of 372 checks pass, each suite in its own page.
- **Round 2's four fixes** are in. I broke the hint and the per-spot
  readability check on purpose, and each failed as it should.
- **The reverts:** no trace of the waves or the guards waking in turn, and
  the bursts-off control reproduces round 2 final exactly.
- **The bands:** every round 3 band is met on both cameras.
- **The music** measures right:
  - a 47.37 s loop;
  - an L1 share of 65–68%;
  - the shot 3.1 dB or more on top, and the kill 7.3 dB or more.
- **No other hard rule is touched:**
  - RUN = 190;
  - no new enemy type: the burst is a behaviour of the rusty soldier;
  - no new art;
  - no writing in the room.

**Not ready to commit as round 3 until:**
- **B1** has Fahad's answer;
- **S1** is decided: fix the burst's dodge window now, or make round 4's A2
  explicitly own it;
- **S2:** the sprayer's B is made visible, not hidden inside the accepted
  `[rank]` failure.
