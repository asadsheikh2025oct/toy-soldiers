# Review: excitement round 8, wind runs down, kills wind you up (Q1)

*Independent review, 2026-12-16. Lens: systems and tests. Tree: `ex-r7`
plus the uncommitted round 8 changes (`git diff ex-r7`) and
`scorecard/ex-r8-contact.png`. I changed no project file but this one, and
committed nothing. I didn't read `ROUND-STATE.md`. Every measurement ran on
copies in my scratchpad, each served as the site's root on 127.0.0.1 and
freshly loaded:*
- *`head`: the working files;*
- *`r7`: `git archive ex-r7`;*
- *`lab/<name>`: `head` with one change each (the retunes in §3, the breaks
  in §6).*

**In short: one blocker-grade question for the coordinator, filed as a
major because the plan's bands were all met. Then one more major and five
minors.**
- **The off side is right.**
  - With the switch off, all 48 scorecard runs are identical to `ex-r7`'s.
  - The suites give 382/385 on both passes in one page, and the only misses
    are the three known ones, word for word.
  - The map is unchanged.
- **M1. As tuned, the drain doesn't do Q1's job for a good player, and the
  bands can't tell.**
  - The careful bot's average wind goes *up* with the switch on (95.0 →
    96.6). Its lowest moves by 1.
  - A switch with **no drain at all**, only the kill wind, passes N1–N4. It
    cuts the person bot's collapses from 6/4 to 4/0.
  - None of the plan's levers fixes this: a faster drain, less wind per kill
    or a lower floor. Each one either leaves the careful bot untouched or
    pushes the person bot's collapses past the switch-off figure.
  - **One lever does it:** kills wind him up only to **75**, and a key still
    fills the bar. The careful bot's average wind then falls by 4.4. The
    person bot's collapses and median rank stay at or under the switch-off
    figures.
  - Two new revert bands (E1, E2) would catch a drain that does too little.
- **M2. `FOR-FAHAD.md` presents "2 collapses on the phone, 4 with it off" as
  reassurance.** On that measure the switch makes the level easier, and the
  entry doesn't tell him that a player who stops every toy won't feel the
  drain at all. That is the very thing it asks him to notice.
- **Minors:**
  - a hit at 25.0–25.5 wind leaves him standing with the bar at 0%;
  - `[drain-switch]` passes a game that ships with the drain off by default;
  - the respawn blink drains the flag's half-wind floor to 48.8;
  - `[drain-switch]` moves the button to the end of the pause list;
  - the drain is hard to see on the bar.

**Verdict: not ready to commit as `ex-r8` as it stands.** Ready once M1 is
ruled on by the coordinator: either take the cap at 75 with bands E1 and E2,
or keep Q1's figures and put the measured gap to Fahad in plain words. Fix
M2's wording in either case. The minors can ride along or wait. Details in
§9.

---

## 1. Conditions

- **The Browser pane was hidden.** I played by stepping frames from the
  console and took screenshots of the page (§7). Suites and bots ran in
  freshly loaded pages, one suite pass per page, and the bots never in a
  page that had run a suite.
- **Hashing:** FNV-1a over each run's fields, in `ex-r7`'s 38-field order,
  then over the 48 run hashes. My serialiser is not the builder's, so my
  hash value differs from the log's 9ac4bd52. The agreement between the two
  trees is mine.

## 2. The switch off: parity (O1–O3)

*Measured.*
- **O1, met:** `ex-r7` (`EX.start()`) and `head` (`EX.start({ drain: false
  })`) in two fresh pages. Both hash **e10a68e1**, and all 48 per-run hashes
  are equal. The two new fields read 0 / 0 on every run.
- **O2, met:** 382/385 on both passes in one page (§4).
- **O3, met:** `node build-level.js --check` is ok ("game.js map matches
  build-level.js"). `build-level.js` is unchanged from `ex-r7` (`git diff`
  is empty).

## 3. The key question: does the drain do its job?

### 3.1 What the switch does, measured against off

Fresh pages, both cameras, six seeds. "Mean wind" is `player.wind`
averaged over every frame of the run, then over the six seeds. I added it to
a copy of the scorecard's hook; the shipped scorecard doesn't have it.

| desktop / touch | off (= `ex-r7`) | on (Q1's figures, as built) |
|---|---|---|
| careful: mean wind | 95.0 / 96.1 | **96.6 / 96.6** (up) |
| careful: lowest wind | 75 / 75 | 74 / 73 |
| careful: time below 50 | 0% / 0% | 0% / 0% |
| person: mean wind | 67.2 / 66.9 | 62.7 / 63.0 |
| person: time below 50 | 15% / 16% | 36% / 42% |
| person: dips below 50, six seeds | 11 / 12 | 22 / 22 |
| person: collapses, six seeds | 6 / 4 | 6 / **2** |
| person: median score, rank | 60.0 C / 75.0 B | 60.0 C / 75.0 B |
| toys stopped, careful; person | 16; 4–7 | 16; 4–7 |

**Read plainly:**
- **For the person bot, the drain works as Q1 hoped.** It spends two and a
  half times as long below half wind. Kills pull it back: on the phone, seed
  2's two collapses become none.
- **For the careful bot, it does nothing.** The careful bot stands for the
  player who stops every toy. Its wind sits at 94–100 for the whole run, and
  is a little higher on average than with the switch off.
- **On both cameras the switch makes the level no harder by any banded
  measure, and easier on two** (phone collapses, careful mean wind).

### 3.2 Why the careful bot never feels it

*Measured: a wind trace of careful seed 1 with the switch on. Seeds 1 and 2
are identical.*
- **The level has four keys, at cols 58, 105, 213 and 266.** The careful bot
  takes them at 6.0, 12.4, 30.1 and 37.2 s, each time from 94–99 back to
  100.
- **It is hit only twice, both late:** at col 259 (35.7 s) and col 272
  (37.9 s), with the key at 265 between them. Its lowest, 74, is the moment
  after the first hit.
- **Between keys, its 16 kills (+67 over the run) more than pay for the
  drain (−41).** Every kill that would take it past 100 is cut off at 100.
  The longest keyless stretch is 12.4 s → 30.1 s, from the pencils to the
  desk key. For the bot to fall from 100 to 50 there with no hit, the drain
  would have to outrun about 50 wind plus eight kills' worth in 17.7 s, which
  is roughly 6–7 a second.

So **Q1's "the careful bot dips below 50 twice" can't be reached in this
level by the drain.** The keys stay (Fahad: "level 1 teaches that keys
help"), and the bot is hit twice. That isn't a defect in the round. But the
tracked target should say so, and stop reading as "for the end of the
rounds".

### 3.3 The plan's levers, and one more

*Measured: each a copy of `head` with only the constants changed, scored in
its own frame, both cameras.* "Δ mean" is on minus off. The off figures are
those in §3.1.

| variant (drain/s, floor, kill far/close, cap) | careful Δ mean | careful lowest | person Δ mean | person collapses | person median rank |
|---|---|---|---|---|---|
| **as built** (1, 25, 8/14, 100) | +1.6 / +0.5 | 74 / 73 | −4.5 / −3.9 | 6 / 2 | 60.0 C / 75.0 B |
| no drain, kills only (0, –, 8/14) | +3.5 / +2.4 | 75 | +2.7 / +3.8 | **4 / 0** | 60.0 C / 75.0 B |
| 0.25 a second | +3.1 / +1.9 | 75 / 74 | +1.5 / +1.7 | 5 / 0 | C / B |
| 0.5 a second | +2.6 / +1.5 | 74 | −0.4 / −0.3 | 6 / 0 | C / B |
| **faster:** 2 a second | — | 72 / 70 | — | **7 / 9** | 60.0 C / 55.4 C |
| **faster:** 3 a second | — | 67 | — | **11 / 16** | 47.0 C / 53.8 C (two D seeds) |
| 1.5 a second, kills 5/10 | — | 72 / 71 | — | **7 / 7** | C / B |
| 2 a second, kills 5/10 | — | 69 | — | **8 / 14** | C / C |
| **less per kill:** 1 a second, 4/7 | 0.0 / −0.6 | 74 / 73 | −7.0 / −5.8 | 6 / 4 | C / B |
| 1 a second, 5/10 | +0.9 / −0.1 | 74 / 73 | −6.0 / −5.1 | 6 / 2 | C / B |
| 1 a second, 6/10 | +1.0 / +0.1 | 74 / 73 | −6.1 / −4.8 | 6 / 2 | C / B |
| 1.25 a second, 6/10 | +0.5 / −0.4 | 73 / 72 | −7.9 / −6.7 | 6 / 2 | C / B |
| 1.25 a second, 4/7 | −0.6 / −1.2 | 72 | −9.7 / −8.9 | 6 / **7** | C / B |
| **lower floor:** 10 | — | 74 / 73 | — | 5 / 2 | C / B |
| **kills wind to 80 at most** (1, 25, 8/14, 80) | −3.5 / −3.7 | 69 | −5.6 / −5.9 | 6 / 2 | 60.0 C / 75.0 B |
| **kills wind to 75 at most** (1, 25, 8/14, 75) | **−4.4 / −4.4** | **69** | **−6.7 / −6.5** | **6 / 2** | **60.0 C / 75.0 B** |
| kills wind to 70 at most | −5.0 / −4.9 | 68 | −9.1 / −7.6 | 5 / 2 | C / B |
| kills wind to 60 at most | — | 67 / 68 | — | 5 / 2 | C / B |
| kills wind to 75, and 4/7 | −4.4 / −4.4 | 69 | −7.9 / −7.6 | 6 / 4 | C / B |
| kills wind to 75, drain 0.5 | −2.2 / −2.2 | 72 | −2.8 / −2.4 | 6 / 0 | C / B |

("—" is a run made before I added the mean to the hook. Its other figures
are from the same scorecard. In every row, the person and careful bots
clear 6/6 and the walker 0/6, on both cameras.)

**What the table says:**
- **A faster drain** hits the person bot long before the careful one. At 1.5
  a second, with kills cut to 5/10, the person bot already collapses 7 / 7
  against 6 / 4 off. At 3 a second the careful bot's lowest is still 67.
- **Less wind per kill** takes the phone's collapses back to 4 (at 4/7), so
  the switch stops being easier there. But the careful bot's mean wind only
  comes back to off's (0.0 / −0.6), so it still does nothing to a good
  player.
- **A lower floor** changes nothing that matters. The floor at 25 is already
  "one hit from down", and a floor of 10 is still one hit. The person bot's
  figures move by noise (5 / 2).
- **A cap on what kills can wind** is the one lever that reaches the careful
  bot without reaching the person bot's collapses:
  - a struggling player is below 75 most of the time, so the cap rarely
    touches them;
  - a player who stops everything sits at the top, so it always touches
    them. Only a key fills the last quarter, and the drain takes it back.

### 3.4 The retune I propose

**`KILL_CAP = 75`: a toy stopped winds him up to three-quarters at most.**
- **Everything else stays Q1's:** 1 a second, the floor at 25, +8 / +14
  within 60 px, a key's +50 to 100.
- **One line in `kill()`:** `Math.min(KILL_CAP, player.wind + …)` in place
  of `Math.min(100, …)`. The existing `if (w > player.wind)` already stops a
  kill from lowering wind that a key put above 75.

**Its figures** (desktop / touch, against off), all measured:
- careful mean wind **90.6 / 91.7** (−4.4 / −4.4), lowest 69;
- person mean wind 60.5 / 60.4 (−6.7 / −6.5), time below 50 40% / 44%;
- person collapses **6 / 2** (≤ 6 / 4);
- person median **60.0 C / 75.0 B**, the same as off;
- person per-seed scores on the desktop: 72.5 42.1 60.0 43.6 60.0 55.2,
  within 2.6 of off's on every seed;
- every bot's clears unchanged; the sprayer's collapses as with the switch
  on now (9 / 6).

**With m3's blink pause as well** (the drain stopped for the respawn's 1.2
s), measured together: careful −4.4 / −4.4; person −6.5 / −6.5; collapses
6 / 2; medians 60.0 C / 75.0 B; every clear unchanged. The two fixes sit
together without moving a band.

**Not noticeably harder:** no banded or tracked measure of the person bot
gets worse than off. The difference is felt only by a player at the top of
the bar, which is the player Q1 was written for ("standing still costs you").

**What it changes in the plan's wording:** Q1 says "capped at 100". This is
a change to Q1's figures, so it is the coordinator's to rule. The plan
allows that before the tag. `FOR-FAHAD.md` would then say "stopping a toy
winds him back up, to three-quarters at most; only a key fills the bar".

**Q1's careful-bot target:** restate it as E2 below. Note in the log that
"dips below 50 twice" can't be reached in level 1 with four keys and a
careful bot that is hit twice (§3.2). It belongs to round 9's tiers, or to
Fahad, not to a tuning of the drain.

### 3.5 Bands that catch a drain that does too little

Revert bands, measured on and off in fresh pages, on both cameras, with the
mean wind added to the scorecard as a tracked field (`wmean`: `player.wind`
summed each frame and divided by frames):
- **E1, it bites the fair bar:** the person bot's mean wind over six seeds
  is **at least 3 lower** with the switch on.
  - as built −4.5 / −3.9 and capped −6.7 / −6.5: both pass;
  - a drain of 0.5 a second (−0.4 / −0.3) and no drain at all (+2.7 /
    +3.8): both fail.
- **E2, it bites the ceiling:** the careful bot's mean wind over six seeds
  is **at least 2 lower** with the switch on.
  - as built: **fails** (+1.6 / +0.5);
  - capped at 75: passes (−4.4 / −4.4);
  - capped at 80: passes (−3.5 / −3.7);
  - no drain: fails (+3.5 / +2.4).
- **E3, no easier on rank** (round 7's reviewer's ceiling): the person bot's
  median rank letter is no higher with the switch on. It holds in every row
  of §3.3. It can't tell "easier" by itself, so it guards alongside E1 and E2.
- **N1–N4 stay as written,** so "harder" is still guarded. N3 (collapses
  ≤ off) and N4 (C or better) are what keep level 1 from getting noticeably
  harder. With E1 and E2, the drain is held on both sides.
- **And in the suite, so it can't be lost:** `test-challenge` `[drain]`
  already runs the six person and careful seeds both ways. Have its hook
  sum `player.wind` per frame, and assert E1 and E2 beside N3. That is the
  check that would have failed as built, and with "no drain, kills only".

## 4. The suites (O2)

*Measured: `head`, one fresh page, the twelve in the prompt's order, twice.*

- **382/385 on both passes:**
  - by suite: teach 24, desk 23, room 15, mouse 19, challenge 31/34, game
    81, feel 39, soldier 38, rusty 21, rescue 13, jack 23, audio 55. The same
    on pass 2;
  - the builder's figures exactly.
- **The failure text is identical between the passes,** string for string.
  It is the three known misses at their figures:
  - `[sprayer]` 2/6;
  - `[rank]` careful 100.0 A ×6; sprayer 77.5 B ×4, 30.0 D, 38.5 D;
  - `[toggle]` planted: collapses 0, 375 wind, 129.9 s; free: 13, 1450,
    290.0 s.
- **The switch was on before and after every one of the 24 suite runs,** so
  no suite leaves it off.
- About 45 minutes for both passes, in a background tab of a hidden pane.

## 5. The systems, one by one

**Switch-off parity:** §2.

**The `…AsWas` wrappers restore the switch when a suite throws.**
*Measured.*
- In a copy, I planted `throw new Error("planted")` as the first line of
  five bodies: `runTestsAsWas`, `runDeskTestsAsWas`,
  `runChallengeTestsAsWas`, `runTeachTestsAsWas` and `runAudioTestsAsWas`.
  Two of them are async.
- I set `settings.drain = true` before each. Each suite threw "planted", and
  `settings.drain` was `true` after every one.
- *Read:* all twelve use `try { … } finally { settings.drain = keep; }`.
  None writes the device's store, so a throw can't leave a device with the
  drain off.
- `test-challenge`'s `botsOnly` path doesn't hold the switch, by design: the
  scorecard sets it.

**Stagger and blink.** *Measured, then opinion.*
- Six person seeds, desktop: 252 drained in all. **22.5 of it during a hit's
  stagger** (9%). **7.1 during the 1.2 s respawn blink,** over 6 respawns,
  about 1.2 each.
- **The stagger: leave it running.**
  - 0.5 s is half a point of wind per hit;
  - a hit is when the drain should feel worst;
  - and Q1 names only the climbs and the cushion.
- **The blink: pause it** (minor m3). A collapse respawns him at the flag's
  half-wind floor, 50. The blink then takes it to 48.8 before he can be
  touched, so "the flag gives you half" is true for one frame. It is also
  why two `[rules]` checks read 49.07 against 50 when the suite runs with the
  switch on (the builder's own pin-removed run). Pausing in the blink costs
  the drain about 1.2 per respawn, and keeps the floor's promise exact.

**Fractional wind.** *Measured.*
- **The flag's floor** (`Math.max(player.wind, FLAG_FLOOR)`): fine with
  fractions.
- **The collapse** (`wind <= 0`): fine.
- **The key** (`Math.min(100, …)`): fine.
- **The kill's wind:** fine. `stats.wound` comes out fractional (12.8 in one
  run) because the cap clips a fractional wind. That is correct, and only a
  display figure.
- **The bar (`Math.round`) has one case that's wrong** (m1). The drain
  approaches the floor continuously. So a hit taken between 25.0 and 25.5
  leaves wind between 0 and 0.5:
  - he stands, the bar reads **0%**, the drain has stopped (below the
    floor), and the next hit collapses him;
  - set directly (25.3, then a 25 hit): wind 0.3, `down` 0, bar 0%, and
    still 0.3 two seconds later;
  - **it's rare:** 0 of 254 hits across 36 bot runs landed in the window.
    But the bar reading empty while he's up is a lie, at the most tense
    moment of the mechanic.
- **The wind click:** the ratchet steps from the rounded value. A kill at
  99.4 winds to 100 with one notch and one click, as it should.

**Several kills at once.** *Measured, with the ratchet driven each frame
(the bots don't draw the HUD, so I called `ratchetWind()` in the hook).*
- Careful, person and sprayer, seeds 1, 3 and 5, both cameras: **at most 5
  clicks in any second.** That's exactly one key's 50, which already winds 5
  notches.
- The closest two kills came was 0.17 s apart (13 pairs under 0.3 s). No two
  kills ever landed in one frame.
- The careful bot's busiest second is 4 clicks. Per run: 16–22 clicks in
  all, keys' and kills' together.
- **Not noise; no finding.**

**The switch.** *Measured, in a fresh origin.*
- Fresh, with nothing stored: `settings.drain` is true.
- **U during play does nothing:** the setting is unchanged, nothing is
  stored, and it doesn't pause.
- U while paused: off, stored "0", and the line reads "Wind runs down: off
  (U)".
- **Reloaded: still off,** and the line reads off.
- So it survives a reload, and U is dead outside the pause.

**Where the drain runs, read:**
- only inside `if (player.down <= 0)` in `update()`, which returns unless
  `state === 'play'`. So no drain on the splash, the clear or the pause;
- not on a climb, and not sunk in the cushion;
- kills give wind only from `kill()`, whose one caller is the bullet loop.

**The scorecard's "hurt".** *Read.* It puts back the frame's drain and
takes off its kill wind before comparing. A kill and a hit in the same frame
still count as hurt, because the wound is subtracted and the hit's 25
remains. Correct.

## 6. New checks, broken on purpose

*Measured, each a copy in its own fresh frame, the suite run alone.*

| Break | Result |
|---|---|
| the drain moved outside `if (player.down <= 0)` (runs while he's down) | `test-game` 80/81: `[drain]` pauses fails alone: "down 0.50, wind 59.50" |
| kills give wind with the switch off (`settings.drain &&` removed in `kill()`) | `test-game` 80/81: `[drain]` kills fails alone: "off +14" |
| the drain not counted (`stats.drained += d` removed) | `test-game` 80/81: `[drain]` rate fails alone: "counted 0.000" |
| **the game ships the drain off** for a device with nothing stored (`if (store.get('ts-sw-drain') === null) settings.drain = false;` after the `addSwitch`) | **`test-teach` 24/24: nothing fails** (m2) |
| no drain at all, kills only (the "kills only" row of §3.3), scorecard | N1–N4 all met (m2 and M1) |

- **The first three bite,** each alone, from directions the builder's
  breaks didn't try.
- **The fourth doesn't.** `[drain-switch]`'s "on unless this device said
  off" drops the switch and adds it again itself. So it tests `addSwitch`'s
  default, which `[switches]` already covers, and not the game's.
  - `test-game` and `test-challenge` set the switch themselves, so they
    can't see it either (*read*).
  - Nothing in the suites would notice the level shipping with the drain
    off.

## 7. Played

*Stepped from the console in a fresh page, with the switch on, drawing every
frame; screenshots of the page.*
- **Standing at the start for 8 s:** the bar goes 100% → 92%, one point a
  second, as written.
- **Walking into the first soldier and stopping it:** wind 89.9 → 96.9 in
  the second it took (+8, less the drain since), one click, the key turns.
  The second kill came at about 94 and was cut off at 100, one click.
- **The person bot's own run (seed 1) stopped at 24 s,** on the chair climb:
  wind 44.5, bar 44%.
  - It had stopped 2 toys (+12.8) and lost 22.4 to the drain.
  - The bar is **92 px wide**, so the drain moves it **0.9 px a second.**
    The fill is the same gold-to-green at 100 as at 25.
- **Opinion (m5):** I could see the bar falling only because I was looking
  for it. Nothing marks the floor, where the drain has left him one hit from
  down. That fits FOR-FAHAD's own question, "is it something you feel or do
  you not notice?", and makes "not notice" likely.
  - Round 9 owns the HUD (A6). The cheapest fix there: the bar's fill turns
    the warm end of its gradient, or pulses once, while the drain is holding
    him at 25.
- **The contact sheet:** `ex-r8-contact.png` shows only the canvas, which
  the drain doesn't touch. I agree with the log that it is the same as
  `ex-r7`'s bar noise, and I didn't re-measure it.

## 8. The write-ups

- **The log's figures** match mine wherever I measured the same thing:
  - the drained / wound figures;
  - 74,0,0 and 73,0,0;
  - collapses 6 / 2;
  - collapse columns;
  - 16; 4–7.
- **The log is honest about the miss** ("Tracked, and missed").
- **Its reply to round 7's reviewer** reports "lower lowest wind holds (74 <
  75)" as a pass. One point of lowest wind is within what a single kill's
  timing moves. On the mean, the careful bot is better off with the switch
  on (§3.1). See M1.
- **`FOR-FAHAD.md`'s round 8 entry:** see M2.

## 9. Findings

### Blockers

None by the plan's rules: every band written before building is met, and the
off side is exact. M1 is the coordinator's call before the tag.

### Majors

**M1. The drain doesn't reach a player who stops every toy, and the bands
pass a switch that only makes the level easier.**
*Measured (§3).*
- **The careful bot's mean wind is higher with the switch on** (96.6 / 96.6
  against 95.0 / 96.1), and its lowest moves by 1.
- **A switch with no drain at all,** only the kill wind, passes N1–N4 with
  person collapses 4 / 0 against 6 / 4.
- **Faster drains, smaller kill wind and lower floors don't fix it** (table,
  §3.3):
  - either the careful bot is untouched (kills 4/7: Δ 0.0 / −0.6);
  - or the person bot collapses more than with the switch off (2 a second:
    7 / 9; 1.5 a second with 5/10: 7 / 7).

**Fix:**
1. **Retune: `KILL_CAP = 75`, everything else Q1's** (§3.4). Careful mean
   −4.4 / −4.4. Person collapses 6 / 2 and median 60.0 C / 75.0 B, both
   unchanged from off.
2. **Add the revert bands E1 and E2** (§3.5), with `wmean` tracked in the
   scorecard. Assert both in `test-challenge` `[drain]` beside N3.
3. **Restate Q1's careful-bot target** as E2 in the plan. Record that "dips
   below 50 twice" can't be reached by the drain in level 1 (§3.2).
4. **If the coordinator would rather keep Q1's figures,** E2 can't be added
   (it fails as built). Then say so plainly to Fahad (M2's second bullet),
   and let his session decide "harsher".

**M2. `FOR-FAHAD.md` reads the phone's 4 → 2 as reassurance, and is silent
on the strong player.** *Read, against measured figures.*
- "It doesn't collapse more often: … 2 on the phone (4 with it off)" is true.
  But it is the switch making the level easier, on the one measure that
  moved.
- The entry asks him whether he feels the drain. It doesn't tell him that a
  player who stops every toy and takes the keys never drops below
  three-quarters with it on, and on average sits *higher* than with it off.

**Fix, in his words** (keep the rest of the entry):
- Replace the collapse bullet with:
  > "On a phone it collapses less with it on (2 times against 4), because
  > stopping toys winds it back up."
- Add a bullet:
  > "A player who stops every toy hardly feels it: the test bot that plays
  > perfectly never drops below three-quarters wind, with it on or off."

  If M1's cap is taken, use instead:
  > "Stopping a toy winds you up to three-quarters at most; only a key fills
  > the bar. That way a player who stops everything still feels it."

### Minors

**m1. A hit at 25.0–25.5 wind leaves him up with the bar at 0%.**
*Measured (§5).*
- **What happens:** the drain stops below the floor, so he stays at 0.3 with
  an empty bar until a kill or a hit.
- **Fix:** in `ratchetWind()`,
  `const real = player.wind > 0 ? Math.max(1, Math.round(player.wind)) : 0;`.
  Anything standing shows at least 1%.
- **And a `[drain]` assertion:** from 25.3, a hit leaves him up with the bar
  above 0%.

**m2. `[drain-switch]` doesn't guard the game's own default.** *Measured
(§6): a game shipping the drain off passes.*
- **Fix:** `test-teach` already loads the real page in a frame.
  1. Clear `ts-sw-drain` before loading.
  2. Assert `frame.contentWindow.settings.drain === true`, and that its
     pause line reads "on".
  3. Then put the device's value back.
- Break it with the line in §6.

**m3. The respawn blink drains the flag's half-wind floor.** *Measured (§5):
about 1.2 per respawn, so 50 becomes 48.8.*
- **Fix:** don't drain during the respawn's 1.2 s. For example, a
  `player.fresh` timer set in the respawn's `Object.assign` beside
  `invuln: 1.2` and counted down with it, and `!(player.fresh > 0)` in the
  drain's condition.
- **Leave the hit's stagger draining** (§5).
- **A `[drain]` pause assertion:** respawned at a flag with 50, wind 50 when
  the blink ends.
- **The side effect:** the two `[rules]` respawn checks hold with the switch
  on.

**m4. `[drain-switch]` re-adds the switch, which moves its button to the end
of `#options`.** *Read.*
- With one switch, there's no difference. Once rounds 9 and 11 add theirs,
  a `test-teach` run moves "Wind runs down" below them for the rest of that
  page.
- **Fix:** in the `finally`, put `sw.btn` back where it was (keep its
  `nextSibling` before `dropSwitch`, and `insertBefore` after re-adding).

**m5. The drain is hard to see.** *Opinion (§7): 0.9 px a second on a 92 px
bar, with nothing marking the floor.*
- **Fix:** round 9's HUD work (A6). Mark the floor state (warm fill or one
  pulse when the drain stops at 25). Not this round.

### Nits

- **n1.** The plan's tracked line "for the end of the rounds; round 9's tiers
  will move the curve again" promises more than the level allows (§3.2).
  Reword it when M1 is ruled on.
- **n2.** The `test-game` `[drain]` comment says the figures are "the
  plan's (Q1's)". If the cap is taken, the kills check's "never past 100"
  becomes "never past 75 from a kill; a key still to 100". Test both, at 70
  and at 95, so a kill can't lower a key's wind.

## 10. For round 9's builder

- **The wind curve you inherit:**
  - the careful bot sits at 94–100 between its four keys;
  - the person bot spends 36–42% of its run below 50 with the switch on
    (40–44% with the cap).
- **"A hit costs a tier" will interact with a cap at 75.** Measure the
  tiers' bands with the drain switch on *and* off, as the plan's "every
  switch both ways" asks. Write down which drain figures you measured
  against.
- **The mean wind** (E1/E2) is the measure that told "does nothing" from
  "works" here. "Lowest wind" and "dips" weren't.

*Scratch: copies, the lab variants and their raw JSON (`out/lab1–4.json`,
`out/r7-digest.json`) are in
`C:\Users\asadi\AppData\Local\Temp\claude\s\759092207619\scratchpad\`.*
