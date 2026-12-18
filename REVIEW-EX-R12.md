# Review: excitement round 12, the cold whole-level review

*Fresh session, 2026-12-17/18, on `ex-r11b` (9d229d0) plus the working
tree's untracked `_tools/r11b.js` and `RESEARCH-PLATFORMER-ENGAGEMENT.md`
(neither touches the game). Lens: a new player. Before writing §1 I read
only `index.html` and the plan's "How each round works" and content limits
(and checked `FAHAD-NOTES.md` for a stop: none).*

*How I played:*
- **The browser pane was hidden for this session**, so its frames were
  throttled to about 4 a second. Live key play through the pane wasn't
  possible in real time.
- **I played by stepping the game myself:** the real `update()` at 1/60 s,
  with the keys set, then `draw()` and a still. From the start, from the
  last stretch, and through the boss and its finish. The clear screen and
  its outro were run through the real `tick()`/`draw()`/`afterDraw()`.
- **I watched whole runs through the bots,** with stills every 5 s, and
  every 1.5 s at the toy box:
  - person seeds 1 and 2;
  - every switch combination;
  - careful, sprayer and walker;
  - the touch camera.
- **Viewports:** 1280×720 (the desktop canvas at 640×360, doubled) and
  568×320 with touch.
- **I couldn't hear anything.** Sound, the music and the boss's grind
  are outside this review.

---

## 1. First impressions (written before reading any earlier review)

### What works, as a new player
- **The splash is right:** four controls on one line, in the device's own
  words (keys on desktop, the pad glyphs on touch). Nothing to read
  twice.
- **The room reads at once.** I knew where I was and which way to go
  without being told:
  - the radiator;
  - the duct gap;
  - the shelves and the school bag;
  - the chair;
  - the desk and its lamp;
  - the long last floor to the toy box and its block tower.
- **The pixel art is consistent.** No piece looks drawn at a different
  scale.
- **Firing feels good in stills.** The sparks, the chain "×2" under the
  spring, and the spring's 12 pips emptying are all clear.
  - "LET GO OF J TO REWIND" arrives at the moment you need it.
- **The hints are the good kind.** One line in a band, only when you're
  stuck, gone when you do it.
- **The level is fair.** The careful bot clears every seed with every
  switch on. The person bot clears 6/6 on desktop and touch, with 0 or 2
  collapses. The walker never gets out.
- **The clear screen is rich.** Rank, time, collapses, accuracy, the two
  marks, the longest chain, the best, and one line of what to do for a
  better rank.

### What confuses a new player
1. **Nothing says the keys wind you up.**
   - With the drain on, the bar runs down as you walk. The only wind-up is
     the brass keys lying about.
   - No hint ties them together. The HUD's key glyph at the bar's end is
     the only clue.
   - The game teaches jump, fire, rewind, climb, the cushion, the roller
     and the rescue in words, but not its main new system.
   - A player who walks past the first key and watches the bar fall will
     think time is running out, not that the keys feed it.
2. **"rescued 0/1" is on the HUD from the first second,** before you know
   there is anyone to rescue. Its hint only comes at the ruler. The
   reward (the "spread" gun, until you're hit) isn't explained anywhere;
   the word just appears on the HUD.
3. **"SOFT! TAP → → QUICKLY" (the chair cushion) is cryptic** in the
   moment: soft *what*? It works once you try it, but it's the one hint I
   had to read twice.
4. **The clear screen is a wall of small grey text** at 640×360:
   - eight facts in four sizes;
   - "every toy: not yet  no collapse: not yet  longest chain ×2" in
     about 9 px grey.
   
   The "for a better rank" line is the most useful line, and it's the
   smallest.

### What bores
5. **Most toys can be ignored.** The person bot stops 4 to 8 of the 17
   toys and still clears, usually with no collapse. Running past is the
   easy way, and the level doesn't push back until the toy box.
   - That's the `[sprayer]`/`[rank]` story seen as a player, not only as
     a check: running and holding fire is rewarded with a B.
6. **The boss fight is static.**
   - **The set-up is good:** the carousel sleeps on the high shelf, the
     guards wake, it trundles off and drops to the floor.
   - **Then it's a standing duel at range:** about 20 s of standing near
     the toy box, firing in its windows, and hopping the web blobs that
     roll along the floor. The person bot never moves more than a few
     tiles in the fight.
   - **It's small:** about 80 px wide on a 640 canvas, and the tin spider
     inside it is a few pixels. At phone size, I couldn't tell the spider
     from the horses in a still.
   - **The finish reads quietly in stills.** It grinds for 1.4 s, then
     stands still, then comes the clear. I couldn't hear the grind, which
     is presumably most of it; see §Q3.

### What annoys
7. **Walking up to the carousel costs all your wind in about 3 s.** I
   lost 100 wind and collapsed, with nothing on screen saying "don't
   touch". A new player's first instinct with a slow, low enemy is to run
   at it. The webs are dodgeable, but contact feels like a trap.
8. **On a 568-wide phone, the HUD runs under the music button** once you
   have the spread gun: "spread" sits half under ♪.
9. **On a 568-wide phone, the pause screen's third switch** ("Carousel at
   the toy box: on") runs under the fire pad's face. Its right 9 px are
   the fire pad's, not the switch's.

### The switches, each off
- **Drain off:** the same runs to the frame for the person bot (same
  times, same collapses), with only the mean wind higher (46–80 against
  35–61). Off, the keys are pure score. On, they matter only to how the
  bar looks.
- **Boss off:** the level ends about 20 s sooner (person 43–64 s against
  67–87 s), with the old guarded box. It's a fine level, but the carousel
  is the only set piece at the end.
- **Both off:** identical to drain off. Nothing else depends on the
  switches.

---
## 2. After reading the history: what each known miss is

*Read after §1: `ROUND-STATE.md`, the plan's round 5 point 5 and its log
lines on the misses, `REVIEW-EX-R10C.md` n2, and `FOR-FAHAD.md` item 10.*

**Today's figures are the reference's, word for word** (suite pass 1, this
tree):
- `[sprayer]` 2/6 collapsed;
- `[rank]` careful 100.0 A ×6, sprayer 77.5 B ×4, 30.0 D, 38.5 D;
- `[toggle]` planted: 0 collapses, 375 wind, 129.9 s; aim=free: 13
  collapses, 1450 wind, 290.0 s.

All three run with the drain and the carousel held off, as the suite does.

### 2.1 What the sprayer actually does (boss off, drain off: the suite's case)
I traced every hit and collapse by column:

| seeds | run | hurt at cols | collapses at |
|---|---|---|---|
| 1, 2, 3, 5 | identical: clears in 43 s, 7 toys stopped, B 77.5 | 223 (spread lost), 259, 272, 297, 317 | — |
| 4 | 93 s, stalls, D 30.0 | 223 … 317 | 297, then 317 ×4 |
| 6 | 80 s, D 38.5 | 223 … 317 | 297, then 317 ×3 |

- It takes the spread gun from the run-down toy at col 108 and keeps it to
  col 223.
- **It is never collapsed in the level's body.** Only the guarded toy box
  (cols 297–317) ever collapses it.
- **The six seeds are three runs.** The sprayer has no reaction time, so
  the seed barely reaches it. "Collapses on most seeds" is one run counted
  four times against two others.
- As a player, this matters. Run right holding fire, and level 1 gives you
  a B, above the person bot's usual C: the sprayer stops more toys (7–9)
  than the person bot (4–8), never collapses, and is quicker. **With the
  carousel off, the rank is right to pay it;** the miss is a fact about
  the level, not noise.

### 2.2 With the switches as they ship (drain on, carousel on)
| | drain on, carousel off | drain on, carousel on |
|---|---|---|
| sprayer, seeds 1–6 | same as the suite's case (the drain changes nothing for it) | **collapses on 6/6** (2, 2, 2, 8, 2, 3); never clears, held at the carousel; ranks 58.2 C ×4, 24.1 D, 49.3 C |
| careful | 100.0 A ×6 | 100.0 A ×6 |
| `[toggle]` seeds 1–3, whole run | planted 375 against free 1389: still reversed | planted 894 against free 1389: still reversed |

So with the carousel on, `[sprayer]` and `[rank]` (careful and sprayer)
pass on their unchanged bands. `[toggle]` doesn't.

### 2.3 `[toggle]` is a noisy measure
With aim=free, the sprayer gets cornered by the guards at the toy box
(cols 296–317) and collapses there until the run's time cap. Its wind lost
to toys follows the cap, not the aim (sprayer, seeds 1–3, carousel and
drain off):

| | cap 120 s (the suite's) | cap 180 s |
|---|---|---|
| planted, whole run | 125 / 125 / 125 (43 s each) | 125 / 125 / 125 |
| aim=free, whole run | 675 / 100 / 675 (6, 1, 6 collapses) | **1125** / 100 / **1125** (11, 1, 11) |
| planted, before the guards (`x < guardX`, col 287.9) | 75 / 75 / 75 = **225** | the same |
| aim=free, before the guards | 25 / 50 / 25 = **100** | the same |

- The check's own comment already drops collapses for this reason ("where
  the bot arrives is timing, not what the aim costs it"). The wind figure
  has the same flaw.
- Measured where aim decides it, before the guards, planted aim costs the
  sprayer more (225 against 100): the switch does what it says. The band is
  unchanged.

### 2.4 The carried items
- **The HUD and the music button at 568×320 (touch):** measured on this
  tree with rescued 1/1 and the spread gun.

  | state | the HUD's right edge |
  |---|---|
  | no split | **447** |
  | split "flag 5  123.4s" | 427 |
  | split "flag 5  −100.0" | 430 |
  | split "flag 5  +2.4" | 416 |

  The icons start at **432**. "spread" sits half under ♪ (still on file).
- **The school bag's left strap:** the strap loops out to
  `bx + 4 − 18 = bx − 14`. `mark()` records `bx − 10`, so 4 px short, as
  10c's n2 said. It's bookkeeping for `[coverage]` only; no pixel is
  wrong.
- **New: the pause screen at 568×320.** "Carousel at the toy box: on" spans
  x 191–377, y 266–294. The fire pad's face is x 368–444, y 273–314, and
  its hit area x 364–448, y 200–320.
  - A tap on the switch's last 13 px lands on the fire pad
    (`elementFromPoint(372, 280)` is `pad fire`).
  - At 640×360 it clears by 27 px.

### 2.5 The hard rules
- **Metal Slug / Toy Story:** nothing like them. The carousel and its tin
  spider are their own.
- **The banned list:** none of it is in the level.
  - The toy box's picture is a tin soldier like the hero.
  - The rusty soldier's brimmed hat is still `FOR-FAHAD.md` item 10, "look
    once"; I found no answer from Fahad (Q4). At 10× it's a round-crowned
    brimmed hat with a red band.
- **Nazi/SS likeness:** none.
  - The hero: a red tunic, a white cross-belt, a navy shako with a red
    plume.
  - The rusty soldiers: brown, no peaked cap, no grey, no badges.
- **Writing in the room:** none beyond the blocks' letters. The wall plate
  at the first duct is a socket.
- **Pixel art:** one scale throughout.
- **RUN = 190** (`game.js:15`).
- **The chair climb:** no toy within 14 columns of col 188. `node
  build-level.js --check` is ok, "map matches".
- **The music:** I can't hear it here; out of scope for this review.

### 2.6 Suites
See §5 for the counts.

---

## 3. Fix list

Bands are written here, before building. A result outside its band is
reverted, never re-banded. None of these changes play except where said.

### Required

**R1. The HUD clears the music button on a 568-wide phone.** *(carried,
REVIEW-EX-R10 m1)* No change to play.
- **Band:**
  - At 568×320 with touch, the HUD's right edge is **≤ 424** (8 px clear
    of the icons at 432) in every state: no split, and each of the three
    split widths above, each with rescued 1/1, the spread gun, and a chain
    showing.
  - At 640×360 and on desktop, every HUD node's rectangle is unchanged.
  - Any text that moves meets the HUD contrast rule where it shows.
  - Every suite as before.
- **Suggested way:** under a narrow-only media query, move "spread" out of
  the row to sit under the wind bar, as the chain sits under the spring,
  with the chain's dark backing. That gives 397 with no split and 366 to
  380 with one.

**R2. The pause switches clear the touch pads on a 568-wide phone.**
*(new)* No change to play.
- **Band:**
  - At 568×320 with touch, paused, every switch's rectangle is ≥ 4 px
    clear of every pad's hit area (the `.pad` button, not only its face).
  - `elementFromPoint` at every switch's four inner corners (inset 2 px)
    returns the switch.
  - The switches' text is unchanged.
  - 640×360 and desktop layouts are unchanged.
- **Suggested way:** a narrow, short media query on `#options`: a smaller
  font or padding, or a lift up the screen.

**R3. `[toggle]` measured before the guards.** *(the known miss, an
instrument fix)* No change to play.
- **The change:** the measure becomes the sprayer's wind lost to toys
  while `player.x < guardX` (the guard line the suite already computes for
  `heldAtBox`), seeds 1–3, planted against aim=free.
- **Band unchanged:** planted > free.
- **Expected:** 225 against 100.
- **The detail still prints:** the whole-run wind, the collapses and the
  times for both, as today.
- **Break it once:** measure over the whole run again, and it must fail.
- **Every other check's figures are unchanged,** and the known-miss note
  comes off this check's text.

**R4. `[sprayer]` (collapses on most seeds) and `[rank]` (careful and
sprayer), measured with the carousel on, as the game ships.** *(the
known misses, an instrument fix; see Q1)* No change to play.
- **The change:** for these two checks only, a second sprayer and careful
  set, run with `settings.boss = true` (drain held off, as now). The bots
  already play the fight; `test-boss` runs them with it.
- **Bands unchanged:**
  - `[sprayer]`: hurt, shot at, held at the box (`heldAtBox`), and
    collapsing on more than half the seeds;
  - `[rank]`: careful all A, the sprayer never above C.
- **Expected:** the sprayer collapses 6/6 (2, 2, 2, 8, 2, 3); C 58.2 ×4,
  D 24.1, C 49.3; careful A 100.0 ×6.
- **The boss-off figures stay** in each detail as an "(off: …)" line,
  not judged.
- **Every other check keeps its boss-off runs,** word for word.
- **Break each once:** with the carousel off, they must fail at today's
  figures.
- **The detail says how many distinct runs** the six seeds made, as the
  person check does.
- If Fahad turns the carousel off for good, this fix is void, and the
  misses are real again (§2.1).

**R5. The school bag's mark covers its left strap.** *(carried, 10c n2)*
No change to play.
- **The change:** `mark('furniture', bx - 14, …)` (or the strap's own
  minimum, computed).
- **Band:**
  - not one canvas pixel changes (the contact sheet, seeded, identical);
  - `[coverage]` passes, with its bare share the same or lower;
  - every suite as before.

### Suggestions (each needs the coordinator's word; S2 and S5 change what the player sees)

**S1. Teach the keys.** No change to play.
- **What:** the first time the wind falls under half, with the drain on,
  and a key not yet taken is on screen: `say('KEYS WIND YOU UP')`, cleared
  when a key is taken. This is the one system the game doesn't teach in
  words (§1, item 1).
- **Band:**
  - it shows at most once a run, never over another hint, and clears
    within 0.6 s of a key being taken (the hint rule);
  - it meets the contrast rule;
  - the bots' hashes are unchanged (a hint changes nothing they read);
  - `test-teach` gains a check, broken once.

**S2. A word at first contact with the carousel.** No change to play.
- **What:** `say('KEEP CLEAR OF IT')` on the first hit from touching the
  carousel. Touching it empties a full wind in about 3 s (§1, item 7).
- **Band:** as S1. The contact damage itself is unchanged (see Q5).

**S3. The clear screen's small lines.** No change to play.
- **What:** set the marks row ("every toy: … no collapse: … longest
  chain") and "for a better rank: …" at the facts' size.
- **Band:**
  - every clear-screen line is ≥ 4.5 : 1 against its backing;
  - nothing overlaps at 568×320 or 640×360;
  - the words are unchanged.

**S4. The cushion's hint:** `SOFT CUSHION!  TAP → →  QUICKLY`. No change to
play.
- **Band:** `test-teach` passes, with only its quoted words updated.

**S5. Say what the rescue gives.** No change to play.
- **What:** on the rescue, `say('SPREAD GUN · UNTIL YOU ARE HIT')`.
- **Band:** as S1.

**S6. Carried, not re-measured:** review 10b's m4. Switching the drain off
and on while held leaves the blue off until the wind moves.

### Not proposed
- **Anything about the fight's length.** Fahad: "22 seconds is fine".
- **The drain's strength.** Fahad: "the drain stays on".
- **The person bot's rank.** Fahad: C or better is fine.
- **Taking keys away.** Fahad: hazards, never fewer keys.

---

## 4. Questions for Fahad

- **Q1. Is the carousel staying?** With it on, a player who runs and holds
  fire can't clear level 1. Without it, that player clears with a B and
  no collapse. If it stays, the tests measure the game with it on (R4).
- **Q2. Running past toys.** A typical player stops about 5 of the 17
  toys and still clears. Fine for level 1, or do you want a reason to stop
  more, beyond the rank?
- **Q3. The boss's look.** About 80 px wide, and the spider inside is
  hard to see on a phone. Big enough? (This isn't about its 22 s.)
- **Q4. The rusty soldier's hat (from level 1).** Does it look like a
  cowboy hat to you? Still unanswered.
- **Q5. Touching the carousel** empties your wind in about 3 s. Keep it, or
  softer?

---

## 5. Suites and the bots (this tree)

- **Suites, one pass in a background tab:** **401/404**. Only `[sprayer]`, `[rank]` (careful and sprayer) and `[toggle]` fail, at the reference's figures. By suite: teach 27, desk 23, room 16, mouse 19, challenge 33/36, game 87, feel 39, soldier 38, rusty 21, rescue 13, jack 23, audio 62.
- **`test-boss`:** 12/12.
- **`node build-level.js --check`:** ok, map matches.
- **The bots, with every switch combination** (person, seeds 1–6, desktop):

  | drain / carousel | person |
  |---|---|
  | on / on | 6/6 clear, 67–87 s, 0 or 2 collapses, 5–8 toys |
  | off / on | the same runs |
  | on / off and off / off | 6/6, 43–64 s, ranks B, C ×5 |

- **The other bots, every switch on:**
  - careful: 6/6 A, 17 toys, 58 s;
  - walker: never out (21–22 collapses);
  - sprayer: never out (§2.2);
  - person on the touch camera: 6/6, B ×4, C ×2.
- **Housekeeping:** my teleported test run saved a false best (28.3 s) in
  this preview browser's `localStorage` (`ts-best-1`). I removed it. It was
  the preview pane's storage, not a device of Fahad's.

---

## Addendum: the re-check after the builder's RE-GO (2026-12-18)

**Verdict: OK. Commit when the coordinator says so.** R1–R5 are built to
their bands, and nothing from S1–S6 was built. No line of `game.js`
changed.

What I checked myself, on the working tree:
- **The diff:**
  - `style.css` has one `@media (max-width: 600px)` block.
  - `room.js` changes one mark (`bx - 14`).
  - `test-challenge.js` has R3 (`byToysPre`, counted only for hits from a
    toy, against the suite's own guard line) and R4 (`sprayB`/`careB` with
    the carousel on, judged by those two checks only, with the off figures
    printed unjudged).
  - `test-teach.js` adds `[hud-phone]` and `[pause-phone]`.
- **R1, at 568×320 with touch,** with rescued 1/1, spread and ×3 showing:

  | state | the HUD's right edge (ex-r11b) |
  |---|---|
  | no split | **397** (447) |
  | "flag 5  123.4s" | **377** (427) |
  | "flag 5  −100.0" | **380** (430) |
  | "flag 5  +2.4" | **366** (416) |

  The icons are at 432. "spread" sits under the wind bar (x 30–76,
  y 26–42), on its backing, beside the chain. The still reads clean.
- **R2, paused at 568×320:** the switches clear every pad's hit area by
  33.8 / 27.9 / 10.4 px. Each switch's four inset corners land on the
  switch (4/4).
- **The suites, in a fresh page:**
  - `test-teach` 29/29 (27 + the two new);
  - `test-room` 16/16 (`[coverage]` as before);
  - `test-challenge` 36/36, twice.
- **`test-challenge`'s three lines:**
  - `[sprayer]`: 6/6 collapsed, 3 different runs (off, not judged: 2/6);
  - `[rank]`: careful 100.0 A ×6 (1 run), sprayer 58.2 C ×4, 24.1 D,
    49.3 C (off: 77.5 B ×4, 30.0 D, 38.5 D);
  - `[toggle]`: before the guards, planted 225 against aim=free 25 (the
    whole run: 375 against 1450, as before).
- **I didn't re-run** `test-audio`, `test-boss` or the other suites. Their
  files are untouched, and the builder reports 406/406 twice, test-boss
  12/12 and the hashes equal to ex-r11b.

**The R3 figure (the builder's question):**
- **The builder's 25 is right, and my "expected 100" was wrong.** My trace
  in §2.3 counted every drop in wind before the guard line, a tack's
  included. The check counts wind lost *to the toys* (a hit with a source),
  as it always has.
- The aim=free seeds lose 0, 25 and 0 to toys before the line. The other
  25 a seed I counted was a tack.
- The line is the right one: the suite's `guardX`, the one I named. The
  band (planted > free) holds by a wide margin.

**Still open:**
- **R4 stands only while the carousel ships** (Q1).
- **Q2–Q5** are for Fahad.
- **S1–S6** are the coordinator's call. S1 (teach the keys) is the one I
  would build next.

**Update (from the coordinator):**
- **Q1 is answered.** Fahad says the carousel stays, so R4 stands.
- **S1–S6 are approved,** and the builder is building them now. They get
  their own addendum after its second RE-GO.
- **The commit waits for that OK.**

---

## Addendum 2: S1–S6, after the builder's RE-GO 2 (2026-12-18)

**Verdict: OK. The round can be committed.** S1, S2, S4, S5 and S6 are
built to their bands. S3 missed its band and was reverted, as the keep
rule asks.

What I checked myself:
- **The `game.js` diff:**
  - three hints, each through `say()`: S1 `KEYS WIND YOU UP`, S2
    `KEEP CLEAR OF IT`, S5 `SPREAD GUN · UNTIL YOU ARE HIT`;
  - `hintFree()`: a waiting hint never replaces a live one;
  - S4's new words in both places;
  - S6's `drainOffHeld` and the drain switch's `change`.
  
  None of it writes anything play reads: no wind, speed, damage or toy
  state. S2's contact damage is the same `unwind(25, …)`. `told` is reset
  in `reset()`.
- **Play is unchanged.** I compared the person bot against the figures I
  took on ex-r11b before any fix (§1):
  - seeds 1–6, with the drain/carousel on/on, off/on and on/off;
  - time, collapses, toys stopped and mean wind are all identical, run
    for run;
  - in those 18 runs, `KEYS WIND YOU UP` was said once in each of the 12
    drain-on runs and never with the drain off;
  - `SPREAD GUN` was said in 6 runs; in the rest the gun went first.
- **The suites, in a fresh page:**
  - `test-teach` 31/31 (with `[keys-hint]` and `[spread-hint]`);
  - `test-game` 88/88 (with `[drain-held]`);
  - `test-challenge` 36/36;
  - `test-boss` 13/13 (with `[boss-hint]`).
  
  I took the builder's word for the breaks, once each (test-teach 29/31,
  test-boss 12/13, test-game 87/88). The rest of the 409/409 is the
  builder's two passes too.
- **The three stills** (`scorecard/ex-r12-hint-*.png`): each hint in the
  usual band, readable, with nothing covered. The builder measured the
  contrast at 11.3 : 1 against the median and 7.5 : 1 against the
  brightest 5%.
- **The `[drain-switch]` repair in `test-teach`** (it was re-adding the
  switch without its `change`) is right. Without it, every later check in
  that page ran with a broken switch.

**S3, reverted:**
- The clear screen's dim mark ("every toy: not yet") reads 2.88 : 1, and
  the closing line 4.31 : 1, against the brightest 5% behind them. That's
  at 14 px and at today's 13 px alike: it's the colours, not the size.
- Meeting the band means new colours or a backing for those two lines.
  That's a design call, so it goes to the coordinator, not a re-band.
- Today's 13 px stands.

**Commit hygiene (the coordinator's ruling):**
- the `scorecard/ex-r12-*` stills go in;
- `_tools/` stays out;
- so do the never-commit files: `ROUND-STATE.md`,
  `RESEARCH-PLATFORMER-ENGAGEMENT.md` and the rest of the list.
