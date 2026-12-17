# Review of excitement round 10c: the bag, the flip-flop, keys-only wind, the quarter notch

*Independent review, 2026-12-17. The work is the uncommitted diff against
`ex-r10b` (f1906c4) in `room.js`, `game.js`, `style.css` and `test-game.js`,
plus the round's docs and the stills `scorecard/ex-r10c-*`.
`LEVEL2-PLAN.md`, `REVIEW-L2-*`, `ROUND-11-DESIGN.md` and
`scorecard/ex-r11-design-*` belong to other sessions and are out of scope.
I didn't read `ROUND-STATE.md`.*

*Every measurement was made on copies in my scratchpad
(`C:\Users\asadi\AppData\Local\Temp\claude\s\139869713736\scratchpad\`),
each served as the site's root on 127.0.0.1 and loaded fresh:*
- *`r10c`, this tree, on ports 8131 and 8135;*
- *`r10b`, `git archive ex-r10b`, on 8132;*
- *`art`, `ex-r10b` with only this round's `room.js`, on 8133;*
- *`r7`, `git archive ex-r7`, on 8134, the level before round 8.*

*The only project file I wrote is this one.*

Each finding is marked **measured** (I ran it), **read** (from the code) or
**opinion**.

## Verdict

**There is one required fix: the flip-flop misses band A4.** Everything else
meets its band and can be committed as `ex-r10c`: the bag, keys-only wind and
the quarter notch.

- **The flip-flop's new strap is too light for A4** (§3). The band, carried
  over from round 10b, says nothing in its top 6 px may be lighter than
  luma 0.45.
  - The new pink `#d4507a` is **0.487**, on the formula round 10b measured
    with and `test-room` uses. 88 pixels are over the limit.
  - The builder's 0.436 is a different formula (Rec. 709). On that formula
    round 10b's own strap would have read 0.412, not the 0.444 its log
    gives.
  - **By the round's rule the flip-flop reverts to `ex-r10b`'s drawing.**
    It is Fahad's direction, so the section says the coordinator is asked
    first. There are no waivers, and the band does not move.
- **Keys-only wind is clean** (§1, §2).
  - A toy stopped gives nothing, with no click and no key-turn. A key still
    gives 50, and the drain is on by default.
  - With the drain off, all 48 runs equal `ex-r10b`'s. On every field the
    two scorecards share, they also equal `ex-r7`'s, the level before round
    8.
  - W1–W5 are met.
- **The bag reads as a child's school bag** (§3), and only the bag and the
  flip-flop changed in the room. Collision is untouched.
- **The notch** meets N1–N5 (§4).
- **Suites: 394/397 on both passes** (§5). The misses are only the known
  three, word for word.

## 1. Play (measured)

My hash is FNV-1a over each run's JSON, then over the 48 run hashes. **It
gives the builder's values exactly.** The band's 9fb3f0d5 / 4a45bd61 came
from round 10b's reviewer's own serialiser, so what the band means is that
each of the 48 runs is equal. I checked run by run.

| Tree | `EX.start()` | `EX.start({ drain: false })` |
|---|---|---|
| `ex-r10b` | b555758d | 9262c5ef |
| art only (A1) | **b555758d**, 48/48 runs equal | **9262c5ef**, 48/48 runs equal |
| full tree (W5, N1) | 18b11d7f | **9262c5ef**, 48/48 runs equal |

- **Drain off is the level before round 8.**
  - `ex-r7`'s scorecard has 38 fields. 37 of them match the full tree's
    drain-off runs, 48/48 (both cb1370d6).
  - The one exception is `chains3`. It is `null` in `ex-r7` because the
    chain counter didn't exist until round 10, so it is a scorecard field,
    not play.
- **W1–W3, drain on, full tree:**
  - person 6/6 on both cameras;
  - careful 6/6, with no collapse;
  - walker 0/6;
  - person medians **60.0 C / 75.0 B**.

  | Person collapses per seed | desktop | touch |
  |---|---|---|
  | `ex-r10b`, drain on | 0 2 0 2 0 2 | 2 0 0 0 0 0 |
  | **`r10c`, drain on** | 0 2 0 2 0 2 | 2 **2** 0 0 0 0 |
  | `r10c`, drain off | 0 2 0 2 0 2 | 2 2 0 0 0 0 |

  Seed 2 on touch gains +2, the most the band allows. **Met.**
- **Tracked:**
  - mean wind, careful / person: 89.9 / 56.8 on desktop and 91.2 / 57.4 on
    touch, against 90.6 / 60.7 and 91.7 / 60.4 in `ex-r10b`;
  - the careful bot's lowest wind: 67 / 68, against 69 / 69;
  - wind from kills: 0 on every run.
- **A plain fact for Fahad** (measured): with kills no longer paying the
  drain back, the drain makes no difference to how often the person bot
  collapses. It collapses exactly as often with it on as off (6 / 4), but
  its wind sits about 10 points lower. `test-challenge`'s `[drain]` passes
  at equality: "person collapses 6 on, 6 off".

## 2. Is kill wind fully gone? Yes (measured and read)

- **Probe in the page** (`r10c`, fresh load): I called `kill()` at wind 50
  (far, and close), 70 and 25 with the drain on, and at 50 with it off.
  Then I ran 40 frames of `ratchetWind()`.
  - Every time: wind unchanged, `stats.wound` +0, 0 ratchet clicks, and
    `Sfx.rewind` called 0 times.
  - `KILL_WIND`, `KILL_WIND_CLOSE`, `KILL_CLOSE` and `KILL_CAP` are gone
    from the page.
- **Keys:** the pickup line, `player.wind + KEY_WIND` with `KEY_WIND = 50`
  and `keyTaken()`, is untouched by the diff. `ratchet.armed` is now set
  only in `keyTaken()` (read).
- **The drain is on by default:** with nothing stored for the switch
  (`ts-sw-drain` null), `settings.drain` is `true`. The drain's constants
  are unchanged: 1 a second, floor 25.
- **No leftover promise:**
  - No in-game text mentions it. The pause line is "Wind runs down", and
    the only wind hint is "LET GO OF … TO REWIND".
  - The kill makes no sound from wind, and the key no longer turns on a
    kill.
  - The `DRAIN` comment is rewritten, and `FOR-FAHAD.md`'s round 8 and 10b
    entries say keys alone wind him.
  - One historical line is left (n4).
- **`[drain]`'s new kill check** reads both the wind and the clicks over
  30 frames, in five cases. The builder broke it once, by putting the old
  kill wind back, and it failed `[drain]` and `[drain-held]` (84/86).

## 3. The art

**Only the bag and the flip-flop changed** (measured). I built both rooms in
one page, `ex-r10b`'s `room.js` and this one, from the same arguments, and
compared each baked layer pixel for pixel:

| Layer | Pixels that differ | Where |
|---|---|---|
| wall | 0 | — |
| furniture | 23,534 | x 2108–2304: the bag (its mark is 2112–2305) |
| things | 1,221 | x 4181–4336, y 278–295: the flip-flop (its mark is 4179–4336) |

- Every mark is identical, field for field.
- The resolution is unchanged and there is no smoothing: whole-pixel
  `fillRect`s only.
- `[baked]`, `[pixels]` and `[writing]` pass.
- **A2 is met** (read, against this table). The builder's seeded sheet
  differs at cols 121, 146 and 236. Col 121 is the bag at the cell's edge.
- **A3, collision:**
  - `node build-level.js` and `--upper` are byte-equal to `ex-r10b`'s
    output, and `--check` is ok.
  - The room is drawing only, so the bag and the flip-flop have no
    collision box to change. **Met.**

**The bag** (`ex-r10c-bag.png`, `-bag-ingame.png`; opinion):
- **It reads as a child's school bag now:** a teal flap and pocket on a
  berry body, with lighter straps. The old one was one dusky colour, and
  this is clearly brighter.
- There is no writing and no logo.
- None of its colours is a bullet's colour (read).
- It sits well in the evening palette, and the hero and toys in front of
  it part from it.
- `[readable]`'s worst spot is the mouse at col 94, 78%, which is not near
  the bag.

**The flip-flop** (`ex-r10c-flipflop*.png`; my own render of the baked
layer):
- **It is still low, flat and never a step** (measured).
  - Its top is 22 px above the floor.
  - The strap is 2 px thin, and the builder found no 3×3 block of strap
    colour.
  - It is drawing only, so it can't be stood on.
- **It reads better at play size** (opinion). The pink hump over a teal sole
  with a light edge now reads as a sandal or flip-flop, not a plank with a
  wire. The toe post is barely visible at play size, but the hump carries
  it.
- **But it misses A4's luma limit** (measured). These are the top 6 px of
  the baked layer:

  | | Colours in the top 6 px | Brightest, Rec. 601 (0.299 / 0.587 / 0.114) | Brightest, Rec. 709 |
  |---|---|---|---|
  | `ex-r10b` | `#a8566e` ×78, `#74404f` ×46 | **0.444** (the figure in round 10b's log) | 0.412 |
  | `r10c` | `#d4507a` ×88, `#8e3f5a` ×12 | **0.487**: 88 px over 0.45 | 0.436 (the figure in this round's log) |

  - The band is round 10b's A3, carried into A4 unchanged. Round 10b
    measured it on Rec. 601, and `test-room`'s `lumaOf` is Rec. 601. So 601
    is the band's measure, and **0.487 is a miss.**
  - This round's log reached 0.436 on another formula. On that formula round
    10b's strap would have read 0.412, not its log's 0.444. Changing the
    formula would loosen the band after measuring, which the rules forbid.
  - Nothing in any suite checks this limit, which is why it slipped through
    (n1).

## 4. The quarter notch (measured)

- **N1:** 18b11d7f / 9262c5ef, the same as the wind change alone.
- **N2** (computed, WCAG):
  - the dark `#1c1a26` against the fill under it at 21 px: 8.85–9.26 along
    the gradient, and 9.00 against the slate blue;
  - the cream `#f4ead2` against black is 17.6 : 1, and the builder's
    sampled figures behind the track are 13.3 median and 7.3 at the
    brightest 5%.
  - The builder's figures agree with mine where they overlap.
  - Above a quarter, the cream sits on the fill at about 1.6 : 1. That is
    expected: the dark column is what carries it there. The stills show it
    clearly at 60.
- **N3:** it lies inside the bar (`overflow: hidden`). The 740×360 still
  shows nothing over it.
- **N4:** `[notch]` passes: 22 px of 88, dark then cream, absent with the
  drain off and in level 2, and back again. The builder broke the drain gate
  and the level gate, and each failed `[notch]` alone.
- **N5:** in the suites (§5).
- **No writing, nothing red, never moving.** It is DOM only and plain CSS.
  `paintHud` touches it only when `quarterShown()` changes.

## 5. Suites (measured)

The twelve suites, twice in one freshly loaded page, in the builder's order:

| Pass | teach | desk | room | mouse | challenge | game | feel | soldier | rusty | rescue | jack | audio | total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 27 | 23 | 15 | 19 | 33/36 | 87 | 39 | 38 | 21 | 13 | 23 | 56 | **394/397** |
| 2 | 27 | 23 | 15 | 19 | 33/36 | 87 | 39 | 38 | 21 | 13 | 23 | 56 | **394/397** |

The three misses, from `test-challenge` in a fresh page, are word for word
round 10b's:
- `[sprayer]` 2/6;
- `[rank]` careful 100.0A ×6, sprayer 77.5B 77.5B 77.5B 30.0D 77.5B 38.5D;
- `[toggle]` planted 0, 375, 129.9 s; free 13, 1450, 290.0 s.

`node build-level.js --check` is ok. **E1 is met.**

## 6. Hard rules

| Rule | Result |
|---|---|
| Nothing like Metal Slug or Toy Story | A backpack and a flip-flop; nothing borrowed (opinion) |
| No banned toys | None added. Both are room objects, not toys |
| No Nazi or SS likeness | The soldier, the rusty soldier and the HUD are unchanged apart from a 2 px notch |
| `RUN = 190` | Yes (`game.js:15`) |
| Nothing Fahad placed changes shape | The map is byte-equal, and the enemies and pickups are untouched |
| The chair climb is free of toys | The map and the enemies are unchanged |
| Resolution, smoothing, writing | Unchanged, none, none |

## 7. Findings

### Required (blockers)

- **R1. The flip-flop misses A4: luma 0.487 in its top 6 px, against a limit
  of 0.45 on the band's measure (Rec. 601, as round 10b and `test-room`
  measure).**
  - **Fix: revert the flip-flop drawing in `room.js` to `ex-r10b`'s.** Keep
    the bag, the wind and the notch as they are.
  - The plan asks the coordinator before a revert of Fahad's direction, so
    ask the coordinator, but the band can't move and there are no waivers.
  - After the revert, re-run A1, the flip-flop's part of A2, and the
    suites.
  - Update `FOR-FAHAD.md`'s round 10c entry, the report and the stills
    (`ex-r10c-flipflop*`), which show the reverted drawing as the "after".

### Suggestions (not required)

- **s1. A band-safe flip-flop for a later round.** This round's hump shape
  with a deeper pink would likely pass:
  - `#c24470` is 0.434 on Rec. 601;
  - `#be4a74` is 0.445.

  It would be a new drawing, built and measured against the same A1–A4,
  never a re-band. It is the coordinator's call whether it goes in a next
  round or a re-build of 10c.
- **n1. Put the flip-flop's limits in a suite.** In `test-room`, a check
  that the top is ≤ 22 px, nothing in the top 6 px is over 0.45 on
  `lumaOf`, and there is no 3×3 block of strap colour. Break it once, for
  example with this round's `#d4507a`. Today no check holds these limits.
- **n2. The bag's left strap reaches 4 px outside its mark** (x 2108 against
  2112). This dates from round 10b and only affects `[coverage]`'s
  bookkeeping.
- **n3. The plan names the notch still `ex-r10c-hud-notch.png`**, but the
  file is `.jpg`.
- **n4. `FOR-FAHAD.md`'s round 8 "What the test bots found"** still says the
  phone collapses less "because stopping toys winds it back up". It is
  history, but add "(until round 10c)" so Fahad isn't misled.

## 8. Questions for Fahad (plain language)

1. **The flip-flop's strap.** The brighter pink you'd have seen this round
   is just too bright for our rule that nothing light sits on top of it. The
   rule is there so it never looks like something to stand on. So the
   flip-flop goes back to last round's version for now. **Would a
   slightly deeper pink, with the same new arched shape, be fine?** It would
   still read clearly, just a touch less bright.
2. **Not a question, just so you know:** now that stopping toys gives no
   wind, the bot that plays like a person collapses exactly as often with
   "wind runs down" on as off. But it plays at about a tenth of a bar less
   wind the whole way. The drain adds pressure, not extra collapses. If you
   want it to bite harder, that's a separate decision.

## 9. What I didn't do

- I didn't make my own seeded contact sheet. The layer-by-layer pixel diff
  in §3 is stricter: it shows every changed pixel, not ten camera spots.
- I didn't re-sample the notch's track contrast over bot runs. I computed
  it against the extremes and checked the builder's sample figures against
  them.
- I made no breaks of my own. The builder's three are recorded in the log,
  and R1's miss shows the gap that matters (n1).

---

## Addendum: the re-check after RE-GO (2026-12-17)

*Coordinator's ruling on R1: the `#d4507a` flip-flop is out, and A4 stays as
it is, measured on Rec. 601. The builder tried s1 once: the same hump, with
the near strap only changed to `#c24470`, plus the n1 check. I re-measured
the flip-flop only.*

All of these are measured:
- **The scope of the change.** Against the tree reviewed above, `room.js`
  differs in the near strap's colour and its comment only. `test-room.js`
  gains `[slipper]`. `game.js`, `style.css`, `test-game.js` and
  `build-level.js` are byte-identical. So the play hashes (A1, W5, N1)
  can't have moved: the room is drawing only, as §1 showed.
- **A4, met.** On the baked "things" layer:
  - the top is **22 px**;
  - the top 6 px hold `#c24470` ×88 and `#8e3f5a` ×12;
  - the brightest is **0.434** on Rec. 601, with **0 px over 0.45**
    (0.384 on Rec. 709).
- **Only the flip-flop and the bag changed.** I compared the layers pixel for
  pixel against `ex-r10b`'s `room.js`, built from the same arguments:
  - wall: 0 px;
  - furniture: 23,534 px, in x 2108–2304 (the bag, as before);
  - things: 1,221 px, in x 4181–4336, y 278–295 (the flip-flop);
  - every mark is identical.
- **`test-room`: 16/16.** `[readable]` (worst 78%, the mouse at col 94),
  `[coverage]`, `[writing]` and `[slipper]` all pass. `[slipper]` reads
  "top 22 px; brightest in its top 6 px luma 0.434 (0 px over 0.45); 0 3x3
  blocks above the sole".
- **My own break of `[slipper]`.** I raised the hump by 4 px
  (`peak = sh - drop + 4`). It fails `[slipper]` alone: 15/16, "top 26 px".
  The builder's two breaks cover the luma limit (`#d4507a`, "0.487 (88 px
  over 0.45)") and the 3×3 block. So each of its three limits has been
  broken once.
- **At play size** (`ex-r10c-slipper-ingame*.png`; opinion): the deeper pink
  hump still reads clearly over the teal sole with its light edge. It is a
  shade less vivid than the first try, and still clearly a flip-flop, more
  than `ex-r10b`'s. It stays flat and is never a step.
- **The docs.** No stale `ex-r10c-flipflop*` names remain. n3 and n4 are
  fixed. n2 is carried to round 12, reasonably, because moving the mark
  changes `[coverage]`.
- **Suites.** I didn't re-run all twelve. The builder reports
  395/398 on both passes, with room 16 and the known three misses. The
  only code change since my two full passes is a colour and one new room
  check, and I ran `test-room` myself, above.

**Verdict: R1 is resolved, and every band is met. OK to commit and tag
`ex-r10c`.** My question 1 for Fahad in §8 is answered by this re-check:
the deeper pink is what he will see. §8's point 2 still stands for his
item.
