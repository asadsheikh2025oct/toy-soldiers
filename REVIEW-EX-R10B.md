# Review of excitement round 10b: Fahad's six answers

*Independent review, 2026-12-17. The lenses are art and readability, plus
systems. The work is the uncommitted diff against `ex-r10` (`game.js`,
`room.js`, `style.css`, `build-level.js`, `test-game.js`, `test-teach.js`)
and the new stills in `scorecard/`. `LEVEL2-PLAN.md` is out of scope. I
didn't read `ROUND-STATE.md`.*

*Every measurement was made on copies in my scratchpad
(`C:\Users\asadi\AppData\Local\Temp\claude\s\923837850578\scratchpad\`):
`r10b` is this tree, served on port 8095, and `r10` is `git archive ex-r10`,
on port 8096. The breaks were made in `r10b/_mut/<name>/` and run on the
127.0.0.1 origin, so they never shared `localStorage` with the main runs.
The bots ran in freshly loaded pages, and the suites ran one at a time in a
single page. The only project file I wrote is this one.*

Each finding is marked **measured** (I ran it), **read** (from the code) or
**opinion**.

## Verdict

**There are no blockers. Fix M1 and M2, then commit it as `ex-r10b`.** Both
fixes are small and change nothing in play: M1 is test code, and M2 is one
CSS colour. M3 is a question for Fahad, not a fix to make before the
commit. Put it in his item with the figures below.

- **Play is untouched, run for run** (§1). With the drain on, all 48 runs
  hash equal to `ex-r10`'s, run by run (9fb3f0d5). With the drain off, they
  also match (4a45bd61). No bot collapses before col 282, so none ever
  respawns at the first flag.
- **The flag move does what Fahad asked** (§2). The old flag sat inside the
  duct soldier's walk. The new one faces him across the gap, with 3.2 s or
  more before his first shot, and he can be shot first from the flag.
- **The bag now reads as a school backpack, and the slipper is never a
  step** (§3). The flip-flop reads as one only weakly at play size (m1).
- **The new checks are weaker than they look (M1).** Two of my five breaks
  survive every suite. Both are plausible bugs in the new split rule.
- **On a phone, the new white split is hard to tell from the "green" one
  (M2).** The green is a pale mint, so Fahad's green-or-white rule is
  nearly invisible.
- **The blue drain bar is correct but rarely seen (M3).** It came on in 4
  of 24 careful and person runs, about 1.7 s each.

## 1. Is play unchanged? Yes (measured)

- **P1 / F1.** I ran `EX.start()` on both trees, each in a fresh page. I
  hashed each run with FNV-1a over all 42 fields, then hashed the 48 run
  hashes together:
  - **drain on:** `r10b` gives **9fb3f0d5**, and 4534a658 on round 8's 41
    fields. `r10` gives 9fb3f0d5. **All 48 per-run hashes are equal.**
  - **drain off** (`EX.start({ drain: false })`): both trees give
    **4a45bd61**, and all 48 per-run hashes are equal.
  - The earliest collapse in any run is **col 282**. No bot run respawns
    at flag 1, so moving the flag can't move the scorecard. The
    coordinator's point is confirmed.
- **F3.** `node build-level.js --check` is ok: 5 checkpoints, and every
  rule passes. Diffing the map against `ex-r10` cell by cell gives exactly
  two cells: row 14, col 44 `.`→`C` and col 55 `C`→`.`.
- **E1. I ran the twelve suites twice in one fresh page.** Pass 1 gave
  **393/396**:
  - teach 27, desk 23, room 15, mouse 19, challenge **33/36**, game 86,
    feel 39, soldier 38, rusty 21, rescue 13, jack 23, audio 56;
  - the three misses, word for word: `[sprayer]` 2/6; `[rank]` careful
    100.0A ×6, sprayer 77.5B 77.5B 77.5B 30.0D 77.5B 38.5D; `[toggle]`
    planted 0, 375, 129.9 s; free 13, 1450, 290.0 s.

  **Pass 2 is identical: 393/396**, with every suite's count and failure
  text equal to pass 1's. The two passes took about 18 minutes in a hidden
  pane.

## 2. The new flag (measured, by probe in the page)

I respawned at the first flag (`spawn.at`, then `respawn()`), stood still
for 300 frames, and counted the frames where a hit cost wind. The drain's
own share was taken out of the count. The respawn wind is
`max(wind at the touch, FLAG_FLOOR)`, so I used 50 for the worst case.

| Case | Hits in 5 s | Wind after |
|---|---|---|
| Toys behind the flag up (round 6's probe), wind 100 | none | 100 |
| Every toy up, reset state, wind 100 | 1 at 4.12 s | 75 |
| Every toy up, wind 50 | 1 at 3.50 s | 25 |
| ...with the drain on | 1 at 3.32 s | 22.9 |
| Duct soldier placed at 49 / 52 / 55 | 1 at 3.23 / 3.22 / 3.45 s | 25 |
| Duct soldier placed at 59 / 62 / 69 | none | 50 |
| Firing from 0 / 0.3 / 1 / 2 / 3 s after the respawn | none; he falls at 0.35 / 0.63 / 1.33 / 2.33 / 3.33 s | 50 |

**It's fair, and it is what "move the flag" meant** (measured, and
opinion on the reading):
- He stands in plain view across the gap. The phone still at 740×360 has
  them a gap apart, with the flag beside the hero.
- His first shot comes no sooner than 3.2 s after you return, and it
  costs one hit, never a collapse from 50.
- **Firing at any time in the first 3 s stops him before he fires.** The
  old flag gave a point-blank shot followed by a body hit. This is a fight
  in front of you, not a trap at the flag. I'd accept the one shot.
- **A bonus** (read): a fall into the duct's gap (cols 47–48) now
  respawns you at 44, just short of it. Before, a player who hadn't
  reached 55 went back to the start.

## 3. Fahad's words, by eye

**The school bag** (`ex-r10b-bag.png`, `-ingame.png`; opinion): **it reads
as a backpack** at both sizes. It has the flap, the two buckled straps, the
zipped pocket and the carry loop. The birdcage reading is gone. It has no
writing and no badge. The side straps loop out like a pack's shoulder
straps.
- With its brown-plum colour and buckled flap, it reads more as an
  old-style rucksack than a *child's* school bag (m2).

**The flip-flop** (`ex-r10b-slipper.png`, `-ingame.png`, and my own
740×360 still at col 236; opinion):
- **It is never a step.** It is a flat teal sole about 11 px tall, with a
  2 px rose strap and nothing light on top. Nothing about it invites a
  jump.
- **As a flip-flop, it reads weakly at play size.** Close up, the toe
  post, the V and the thicker heel are right. In play it reads as a long
  dark plank with a thin red wire leaning off its toe end (m1).

**The drain on the bar** (my 740×360 still, the builder's zooms, and a
count over the bots):
- **It is never mistaken for a hit** (read and measured). It is a steady
  `#a8bde0` with no animation, and its hue is 218°. It is set only in the
  drain's branch and cleared on any change of wind. `[drain-held]` passes,
  and so does the hit-onto-25 case.
- **It is visible when it's on.** A pale blue 23 px fill sits where a
  yellow-to-green one was.
- **But it is seldom on** (M3).

## 4. The split rule and an old best (read and measured)

- **An old best is handled as the plan says** (read: `flagSplit`,
  `keepBest`).
  - With no `toys`, the counts are unknown, so a quicker split shows plain
    white and a slower one pale red.
  - `keepBest` stores `toys` only with a new best time, taken from the
    same run as its splits. A best before round 10 (no splits) still
    shows the bare time.
  - `[splits]` covers each of these, and my `>` for `>=` break was caught
    (26/27).
- **At 740×360** (measured, screenshot): "flag 1  −4.0" shows in white on
  the dark backing. It stays in the HUD's band, well clear of the icons.

## 5. Contrast (computed and measured)

- **The new white split** (`#e8e8ea` on `rgba(0,0,0,0.7)`): over pure
  white, the worst case anywhere, the backing composites to luminance
  0.073. That gives **6.96 : 1**, so the rule holds everywhere without
  sampling.
- **The held bar:** about 7.7 : 1 by the same computation. That agrees
  with the builder's 8.36 / 7.59 at the moments it shows. It is not text,
  and it passes anyway.

## 6. Breaks (measured)

| Break | Suite | Result |
|---|---|---|
| `flagSplit` compares against the **first** flag's toy count, `b.toys[0]`, not `b.toys[i]` | test-teach | **27/27, survives** |
| `keepBest` stores **this** run's toys even without a new best time | test-teach | **27/27, survives** |
| `>` for `>=`: as many toys as the best no longer goes green | test-teach | 26/27, caught alone by `[splits]` |
| The first flag at col 59, on his lip (with the key at 58) | test-game | 85/86, caught alone by the first-flag check ("toys behind up: 2 behind, 1 hits, wind 75") |
| `.wind i.held` given no colour | test-game, test-teach | **86/86 and 27/27, survives** (m3) |

## 7. Findings

### Blockers

None.

### Majors

**M1. Two real split-rule bugs pass every check** (measured, §6).
- **`b.toys[0]` survives** because `[splits]` stores the same count (2) at
  every flag. Real runs climb (the careful bot: 1, 5, 8, 9, 11). So the
  bug would turn nearly every quicker split green.
- **Storing toys from a slower run survives** because nothing reads the
  stored best after the slower runs. In play, a slower run would rewrite
  the counts beside an older run's splits. An old best would also gain
  counts it never had, which breaks the plan's promise that it stays
  white until a new best time.
- **Fix** (test code only):
  - Set the best with rising counts per flag (`[1, 2, 3, 4, 5]`). Then
    run 1 s ahead with `[1, 1, 3, 3, 5]`, and expect green, white, green,
    white, green.
  - After `oldBehind`, assert that `readBest().toys` is still undefined.
  - Break each new assertion once.

**M2. The "green" split is too pale to tell from the new white** (measured
colours; the reading is opinion).
- `.faster` is `#bfe3c8`, a pale mint, and `.level` is `#e8e8ea`. You
  never see the two side by side: one shows for 2 s at a flag. Telling
  pale mint from white from memory, at 12 px, is close to impossible. My
  zoom at 740×360 shows "−3.3" green and "−4.0" white looking almost the
  same.
- Round 10's pale green was fine when it only had to differ from red.
  Fahad's rule now makes green-or-white the whole message.
- **Fix:** a clearly green `.faster`, for example `#7fe39a`. On the 0.7
  black backing over pure white, that is about **5.4 : 1** (computed), so
  the HUD rule still holds. Leave white and red as they are. CSS only, no
  play change.

**M3. The blue bar shows on about 1 run in 6, for under 2 s** (measured,
and opinion).
- Across careful and person bots, six seeds and both cameras, it showed
  **4 times in 24 runs**, 1.7–1.8 s each, all on person runs. The careful
  bot never sees it.
- Yet the person bot spends **28–57% of each run below half wind**. So the
  drain is working most of the time, and nothing shows it until the floor,
  which play almost never reaches.
- Fahad said "make it more visible". The build answers the narrower
  question he was asked: a colour at the quarter. In his own play he'll
  see it only if he stands still for most of a minute.
- **Fix: don't block the commit. Ask him, with these figures,** whether
  he also wants the slide itself shown. The cheapest version is a fixed
  1 px dark notch at 25% of the bar, in the DOM and static. It shows where
  the drain stops, so the fill visibly closes in on it. That would be a
  new item in his list, not a change made now.

### Minors

- **m1. The flip-flop is hard to recognise at play size** (opinion).
  - **Fix:** arch the strap upward from the post (convex, not a straight
    fall). Give the toe a rounded upturn of 2 px. Make the near strap a
    little lighter rose.
  - Keep A3: the top at 22 px, nothing over luma 0.45 in the top 6 px,
    and the strap 2 px.
  - Or ask Fahad if it reads to him, since it is his taste call.
- **m2. The bag reads as an old rucksack more than a child's school bag**
  (opinion).
  - **Fix:** a brighter flap than the body, such as a muted teal or
    mustard, not a bullet or toy colour. Or one contrasting zip pull.
  - Or leave it and let Fahad say. It already answers "doesn't look nice".
- **m3. `[drain-held]` checks the class, never the colour** (measured,
  §6). Removing the CSS colour leaves every check green.
  - **Fix:** in `[drain-held]`, also read
    `getComputedStyle(bar).backgroundColor` while held. Expect
    `rgb(168, 189, 224)` and no `background-image`.
- **m4. A pause or the switch can strand the blue** (read).
  - If the drain is switched off and on in the pause menu while he's held
    at 25, `drainHeld` clears and never comes back. The drain doesn't run
    at the floor, so it can't set the flag again until his wind moves.
  - It's harmless, and the plan says "off when the switch is off". Note
    it only if Fahad toggles the switch while testing.
- **m5. A key isn't one of `[drain-held]`'s clearing cases** (read). The
  plan's W1 names "a kill (+8) or a key". The code clears on any change,
  so this is coverage only. Add a key pickup beside the kill.

## 8. What I didn't do

- I didn't re-measure A1 (toys parted from the room near the bag and the
  slipper) or A2's coverage figure by my own method. `[readable]` and
  `[coverage]` pass in both of my passes.
- I didn't redo the seeded contact sheet, because E2 is a read of the
  builder's sheet. The map diff (two cells) and the play hashes (equal)
  bound what it could show.
- I didn't do draw cost or memory, as in round 10.
