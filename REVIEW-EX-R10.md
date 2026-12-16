# Review of excitement round 10: reasons to play well (splits, marks, the chain)

*Independent review, 2026-12-16. Lens: phone and touch. The work is the
uncommitted diff against `ex-r9` (`game.js`, `audio.js`, `style.css`,
`scorecard-ex.js`, three suites), plus round 10's contact sheets and phone
stills. `LEVEL2-PLAN.md` is out of scope. I didn't read `ROUND-STATE.md`.*

*Every measurement was made on copies in my own scratchpad
(`C:\Users\asadi\AppData\Local\Temp\claude\s\262009748460\scratchpad\`).
`r10` is this tree, served on port 8093. `r9` is `git archive ex-r9`, on
port 8094. Breaks were made in `r10/_mut/<name>/`. Bots ran in freshly
loaded pages, and the suites ran one at a time in one page. The only
project file I wrote is this one.*

Each finding is marked **measured** (I ran it), **read** (from the code) or
**opinion**.

## Verdict

**No blockers. Ready to commit as `ex-r10` once M1 and M2 are fixed.**
Both are small and change no play, so R1 stays met. M3 is a sound fix that
also leaves play untouched. Fix it now, or put it in Fahad's item.

- **Play is untouched.** R1 reproduces at 4534a658. The suites pass
  390/393 on both passes, with only the known misses (§1).
- **The features do their job on a phone.** The split, the ×N and the
  marks line are readable at 740×360 touch. They stay in the HUD's band
  and on the clear screen, and the touch pads are unaffected (§2).
- **But 3 of my 5 breaks survive the new checks (M1).** A fall no longer
  resetting the chain, the ahead/behind signs swapped, and "NO COLLAPSE"
  stored after a collapse all pass every suite.
- **A bot run can write the device's real best (M2).** It writes an
  A-rank, five splits and both marks. The marks are kept for ever by
  design. The official harnesses don't trigger this; a bare `run()` call
  in a visible page does.
- **The coordinator's R3 ruling is sound.** I made the seeded sheets with
  my own code, and they match `ex-r9` in every cell (§1).

## 1. Is the game otherwise unchanged? Yes (measured)

- **R1.** I ran `EX.start()` in a fresh page on `r10`: 48 runs, hashed by
  the plan's method on the 41 fields other than `chainBest`, with `chains3`
  as `null`. The result is **4534a658**, the same as `ex-r8`. I didn't
  re-run `{ drain: false }`.
- **R2.** Twelve suites, twice, one page, in order. In each pass:
  - teach 27/27, desk 23, room 15, mouse 19, challenge **32/35**, game 84,
    feel 39, soldier 38, rusty 21, rescue 13, jack 23, audio 56;
  - **390/393** on both passes, with the failure text identical between
    them;
  - the three misses are word for word: `[sprayer]` 2/6; `[rank]` careful
    100.0A ×6, sprayer 77.5B ×4, 30.0D, 38.5D; `[toggle]` planted 0, 375,
    129.9 s, free 13, 1450, 290.0 s.
- **D1 and D2** reproduce from the same scorecard, as "×3 count / longest
  chain" per seed:
  - careful: 2/3 on every laptop seed, 3/4 on every phone seed;
  - person, longest chain: `313232` on the laptop and `233333` on the
    phone, so ×2 on 5/6 and 6/6;
  - sprayer: longest chain 2 on all 12 runs.
- **R3, the seeded contact sheet: the ruling is sound.**
  - The builder's two seeded PNGs are equal (0 px). The unseeded sheet is
    10 px off `ex-r8` and 12 px off its own seeded twin, all in the
    toy-box cell (1,3).
  - I rebuilt the eight-camera sheet with my own seeded generator on both
    trees:
    - `r10` against itself at one seed: 0 bytes different;
    - seed 7 against seed 3: only the toy-box cell differs, so the noise
      is `Math.random` drawn in that cell;
    - `r10` against `r9`: **every cell's hash identical at both seeds**.
  - This fixes the instrument, not the band. Seeding can only hide a
    difference that appears under other random draws. Round 10 adds no
    canvas drawing in play (read: the only new canvas text is in
    `drawOutro`), so nothing could hide here.
  - For the future, compare at two seeds, as I did.
- **Text rules hold (read and measured).** The split and the ×N are DOM in
  the HUD, and the marks are drawn only in `drawOutro` (`state` 'clear').
  Nothing is written in the room.

## 2. Phone and touch (measured unless marked)

- **At 740×360 touch** (screenshot of a careful run stopped 0.2 s after
  flag 3, with a stored best):
  - "flag 3 −0.7" in pale green sits in the name's place, at the HUD's
    12 px;
  - the HUD's right edge is at 434–469 px against the icons at 604;
  - the pads are drawn and placed as before, and `[pads]` passes;
  - the HUD is `pointer-events: none`, so the new span can't take a touch.
- **The clear screen at 740×360** (a person-bot clear, seed 2, with
  "every toy" earned before): the line reads "every toy: kept from before
  NO COLLAPSE longest chain ×3", at y 188 between the stats (170) and the
  best line (210).
  - The widest line possible ("…: kept from before" twice, "×16") is
    **480 px of 640**.
  - The 13 px canvas text is 13 CSS px at 740×360, and 11.5 at 568×320.
- **HUD width against the icons on other phones** (the real page in an
  iframe; ×8, "spread", "rescued 1/1"):

  | viewport | icons from | no chain (= ex-r9) | ×8 | split + ×3 |
  |---|---|---|---|---|
  | 568×320 | 432 | **447** | **469** | **434** |
  | 640×360 | 504 | 447 | 469 | 434 |
  | 667×375 | 531 | 447 | 469 | 434 |
  | 740×360, 844×390, 932×430 | 604, 708, 796 | 447 | 469 | 434 |

  Only the 568-wide phone overlaps (m1), and it did before this round.
- **The pale red where splits actually appear.** At each of the five
  flags, careful and person seed 1 on the phone, I measured the pixels
  behind the name span the moment the split comes up:
  - against the median: **4.42–4.77**;
  - against the brightest 5%: **3.79–4.29**.

  The builder's 1.55 is the worst patch anywhere along the level. That
  patch isn't behind the HUD at any flag on this run. Still under 4.5 (m2).

## 3. Findings

### Blockers

None.

### Majors

**M1. Three real bugs pass every new check** (measured). Each break was
made in its own copy, and the copy was confirmed to hold the change before
its suite ran.

| Break | Suite | Result |
|---|---|---|
| A fall onto a pin or into a hole no longer resets the chain (`update()`'s collapse line) | test-game | **84/84, survives**: `[chain]` collapses him only through `unwind()` |
| Ahead and behind swapped: "+" when faster, "−" when slower | test-teach | **27/27, survives**: `[splits]` only replays the same run (±0.0), so no signed split is checked |
| "NO COLLAPSE" stored after a run with 1 collapse (`deaths <= 1`) | test-teach | **27/27, survives**: `[marks]`' "not yet" case reads the drawn line (from `stats`), never the stored `kept` |
| The split's text at 10 px | test-teach | 26/27, **caught alone** by `[hud-phone]` |
| The kill pitch at ×8 two octaves up (read, not run) | test-audio | survives by reading: `[chain-pitch]` renders only links 1, 3 and none |

**Fix** (test code only):
- **`[chain]`:** also collapse him through the fall path (stand him over a
  pin or a hole, step until `player.down`), and expect the chain at 0.
- **`[splits]`:** run once more with each flag touched 1.0 s later, then
  1.0 s sooner than the stored best. Expect "+1.0" with class `slower`,
  then "−1.0" with `faster`. This also guards the colours.
- **`[marks]`:** on the fresh-device run with 1 collapse, assert the
  stored `marks` is `{ every: false, clean: false }`.
- **`[chain-pitch]`:** keep the render test, and add a cheap check that
  the step table rises 0…12 and is capped at link 8.

Break each new assertion once.

**M2. A bot run can save over the device's real best, marks included**
(measured).
- In a started page on `r10`, I called the bots' `run('careful', 1)` and
  then gave the page 7 s of its own frames (`tick(1/60)` ×420), with
  `writeBest` replaced by a recorder. `keepBest()` fired at 2.7 s and
  wrote to **`ts-best-1`**: time 45.4, A, five splits,
  `marks { every: true, clean: true }`.
- **Why the log's "No, read in the code" is incomplete:** `outroStep()` is
  called from `tick()`. `tick()` is not only for tests: the page's own
  `requestAnimationFrame` loop calls it on every visible frame once
  `started` is true. `run()` returns with `state === 'clear'`, so a page
  left like that keeps the bot's clear.
- **What is safe** (measured): all 24 suite runs, with a sentinel best, a
  spy on `setItem`/`removeItem` for `ts-best-1`, and `started = true`:
  - **0 writes**, and the sentinel was intact after both passes;
  - every suite ended in `state 'play'` with `outro` null.

  `EX.start()` and the Appendix B harness reset between runs. Each gap is
  a `setTimeout(0)`, at most one frame, and `reset()` clears `outro`. So
  the clear's 2.7 s can't accrue there.
- **The real 8082 origin in this browser pane holds no best** (read
  `localStorage`: only `ts-shake`), so nothing has been planted yet.
- **Why it matters now:** before this round a stray write was a wrong
  time. Now it plants "EVERY TOY" and "NO COLLAPSE", which are "never lost
  once earned". Fahad would then see "kept from before" for marks he never
  earned, on the device he tests on.
- **Fix:**
  - In `test-challenge.js`'s `run()`, add `state = 'play'; outro = null;`
    to the `finally`. The result object is built before the `finally`, so
    no bot figure changes; check R1.
  - Extend `test-game`'s `[best]`: after `run('careful', 1)` and 200
    `tick(1/60)`s with `started` true, `ts-best-1` is unchanged.
  - Break it by removing the line.

**M3. The chain's pitch doesn't reliably rise, and its scale clashes with
the music** (read and computed; I can't listen).
- `killToy(link)` multiplies `Audio2.vary(300)`, a fresh ±6% draw on every
  kill, by the step.
  - Simulated over 200,000 pairs of draws, ×3→×4 (one semitone) comes out
    **lower than the kill before it 13.5% of the time**, and rises by less
    than a quarter tone another 15.4%. ×7→×8 is the same.
  - The whole-tone links fall 0.1% of the time.
  - `[chain-pitch]` seeds the random, so it can't see this.
- The scale is major from 300 Hz, which is D4 plus 37 cents. The music is
  D dorian, with F major and B♭ chords (`audio.js` §music).
  - **×3 lands near F♯ against the music's F**, a major third over D minor
    chords. **×7 lands near C♯ against C.**
  - ×3 is the link players hear most: the careful bot reaches it 2–3
    times a run, and the person bot on most seeds.
  - The triangle's 190 Hz is between F♯ and G.
- **Fix** (no play change; `[chain-pitch]`'s 4-semitone figure moves with
  it):
  - from link 2 on, no `vary` (or ±1%);
  - base the tin on D4, 293.66 Hz;
  - step through D minor pentatonic, `[0, 3, 5, 7, 10, 12, 15, 17]`. Every
    step is 2 or 3 semitones, so it always rises, and every note sits in
    the track's chords except the last bar's A major.
- If Fahad likes how it sounds now, leave it, but tell him a ×4 sometimes
  lands lower than the ×3.

### Minors

- **m1. 568×320 phones: the HUD runs into the music button** (measured).
  - At that width the icons start at 432. The HUD reached 447 before this
    round and 469 with ×8.
  - 640×360 and wider are clear by 27 px or more.
  - **Fix:** below 600 px wide, drop the HUD's `gap` to 8 px and hide
    `.res` while a split or ×N is up. Or add 568×320 to `[hud-phone]` as
    tracked.
- **m2. The pale red is under 4.5:1 even at the flags** (measured: 4.4–4.8
  median, 3.8–4.3 at the brightest 5%).
  - **Fix:** a backing on `.name.split`, `background: rgba(0,0,0,.55);
    border-radius: 4px; padding: 0 4px`. Computed, it lifts the red to
    **≥ 5.0** and the green to about 8 on the level's brightest 5%.
  - Or a lighter red, `#ffb49c`: 6.3 at the median, though still about 2
    on the brightest patch anywhere.
- **m3. The split's two spaces collapse** (measured, in the screenshot):
  "flag 3 −0.7", not "flag 3  −0.7". **Fix:** `white-space: pre` on
  `.name.split`, or a fixed `margin-left` on a second span.
- **m4. The ×N pushes the name and split right by about 22 px, then back**
  (measured width; the jitter is opinion). It happens while the eye is on
  the soldier. **Fix:** put `.chain` after `.name`, or give it a fixed
  `min-width` (2.2em) shown only while playing. Either keeps the split
  from jumping.
- **m5. The marks line sits just under the stats panel's dark backing,**
  on the dimmed room (opinion; it is readable at 740×360). **Fix:** extend
  the panel's backing 18 px down to take it in.
- **m6. D3's "signed" half is the only proof that the sign is right.** It
  ran on the scorecard's bots and isn't a suite check. M1's `[splits]`
  extension closes this.

## 4. Does it do its job, in both directions?

- **Too little?** No (measured). The chain reaches ×3 for the careful bot
  every run and ×2 for the person bot on 11 of 12 runs. Splits show at all
  five flags. "EVERY TOY" separates the bots, careful 12/12 against person
  0/12.
  - "NO COLLAPSE" barely separates on the phone (person 5/6). As round 9's
    reviewer said, it is a mark a decent player will earn early.
  - The plan's "≥ 3 ×3 a run" target is still 2 on the laptop. It is
    tracked, not a band.
- **Too much?** No.
  - Nothing new touches play (R1).
  - The split replaces text rather than adding a line.
  - The ×N vanishes 2 s after the last kill.
  - The clear screen gains one line.
  - The pitch is the only thing a player can't switch off (M3).

## 5. Beyond the brief: the coordinator's questions

### 5.1 Round 9's reviewer's band suggestions: which should become bands?

- **Person bot sees ×2 at least once on 4 of 6 seeds: not a new band.** It
  is D1's person half as written. The HUD shows ×N exactly when the chain
  is ≥ 2 within 2.0 s, so "seen" and "reached" are the same event. It is
  met at 5/6 and 6/6.
- **Contrast ≥ 4.5 for the split colours and ×N: yes, as a future band for
  any new HUD text, with two changes.**
  - Measure it where and when the text appears. For the split, that is
    behind the span at each flag touch, not the brightest patch of the
    level. Count any backing, but not the shadow.
  - Bar: ≥ 4.5 against the median and ≥ 3.0 against the brightest 5%.
  - Today the gold ×N and the green pass. The red passes 3.0 but misses
    4.5 (3.8–4.3). m2's backing passes both.
  - A blanket 4.5 on the brightest 5% would fail the HUD's existing white
    (2.86), so it can't be the bar.
- **Splits for 2.5 s, not 1.5 s: recommend 2.5, as Fahad's call, not a
  band.**
  - On a phone the eye is on the soldier near the floor, and the split is
    12 px at the top-left.
  - The careful bot's flags are at least 4.25 s apart (5.6, 13.9, 27.8,
    33.1, 37.4 s), so 2.5 s, or even 3 s, never runs into the next flag.
  - It is already a question in his item. Keep it there.
- **Cap the pitch at ×5: not needed.** The audible problem is at ×3 and ×4
  (M3), not ×5–×8. With the pentatonic table, ×8 is D two steps above the
  octave, a natural top. No bot passes ×4 anyway. If M3 isn't fixed, a cap
  at ×5 does no harm, but fixes nothing either.

### 5.2 Device safety

See M2. The official harnesses and all 12 suites are safe: measured, 0
writes and the sentinel intact over two passes. A bare `run()` left in a
visible page isn't: measured, `ts-best-1` gets written 2.7 s later with
both marks. The fix is two lines, plus a check.

### 5.3 Do the splits reward rushing?

- **Yes, and it is a real design tension, though not a defect of the
  build** (opinion, on the builder's measurement and mine).
  - The split compares against the run that set your best time, and only
    time.
  - Green is praise. Skipping five toys earns "−0.8" in green at every
    flag, while the rank, at 40 of 100 for toys, marks the same run down.
  - A player who once rushed then sees pale red "+" at every flag on every
    careful run afterwards.
- Two ways to play well is a fine idea; speed against completion is the
  classic pair. The trouble is that the split's colour judges, and judges
  for one side.
- **Recommended fix** (small; no play change; no wider text, which matters
  on a 640 px phone):
  - store the toys stopped at each flag with the splits (`best.toys[i]`);
  - colour a faster split green only when the toys stopped so far are at
    least the best run's at that flag;
  - otherwise show it in the HUD's plain white, still signed.

  The figure stays honest, and the praise goes only to a run that is
  better, not just quicker.
- **The alternative,** splits from the best-*rank* run, just moves the
  temptation: a rush then reads green against your careful best.
- It is in Fahad's item as a question. I'd put this recommendation beside
  it.

### 5.4 The top of the kill pitch against the music

I can't listen. By the intervals (M3):
- ×5 lands near A (+37 c), in the key;
- ×6 near B, which is the dorian B and fits the G chords but clashes
  with the B♭ chords;
- ×7 near C♯, which clashes everywhere but the last bar's A chord;
- ×8 near D (+37 c), in the key.

Everything is a third of a semitone sharp of the music's tuning, and
detuned ±1 semitone at random. M3's table fixes all of it.

## 6. What I didn't cover

- `EX.start({ drain: false })`: the 999c5170 hash wasn't re-run.
- I didn't listen to anything; M3 and §5.4 are computed from `audio.js`.
- `draw()` cost, which nothing in play was added to, and memory.
- A touch play by hand. The browser pane was hidden, so I drove the bots
  at the phone viewport with touch emulation, stopped them at flags and at
  the clear, and screenshotted.
