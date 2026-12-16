# Level 1, laid out more evenly: the rework plan

*Drafted 2026-12-16, and revised the same day after review 1
(`REVIEW-LAYOUT-PLAN-1.md`), after re-measuring on `ex-r4`, and after
review 2 (`REVIEW-LAYOUT-PLAN-2.md`). What changed is at the end. **Its
rounds are merged into `EXCITEMENT-ROUNDS-PLAN.md`** ("The layout rework"),
which builders follow. This file keeps the design and the evidence: the
map (§1), the fifth flag (§2) and the measured risk and levers (§3).*

## What has been decided, and by whom

**Fahad (2026-12-16):**
- "layout C but have the layout reviewed by an independent game designer
  or developer to spot any problems early";
- then: work on the review's recommendations, plan the rework so it runs
  on its own, have the plan reviewed twice, and build it in rounds, each
  with a fresh builder and a fresh reviewer;
- **three rework rounds run, then the work pauses for his go-ahead;**
- shown the trade in §3 (today's level nearly meets the spread target on
  `ex-r4`, and C2 gives that up): **"Keep layout C".** A miss in round 6 is
  reported to him at the pause. It doesn't stop the work or switch the
  layout.
- **The desk's spare key (213), 2026-12-16: "Yes, remove the key"** (§3,
  the desk key). Round 6 keeps it only if it passes the keep rule.

**His earlier decisions that this plan must not undo** (the rounds plan's question
route lists them all):
- layout C;
- the desk mouse;
- music B;
- the arena as he placed it;
- the shape of everything he placed.

**The coordinator, on the layout review:**
- build the **corrected** layout C:
  - the desk +56;
  - the pencils at 124–133;
  - the first jack at 147;
  - the shelf mouse with its own wall;
  - a new flag at 118;
  - the last gap kept 4 columns from its jack;
- keep **the squad in today's shape**, so the level is **320 columns**.

**The coordinator, on review 1 of this plan:** adopt B1, S1–S8 and the
nits. Start round 6 with the shelf pair and the squad. Take A7 out of round
6. Guard the bands against the level simply getting easier.

**The coordinator, on review 2:** take B1's fix (three known suite misses,
and `[toggle]`'s reversal to Fahad) and B2's (a keep rule); the desk key is
round 6's lever 1, kept only on Fahad's yes; M2–M6 and the minors as I
judge; then merge the rounds into `EXCITEMENT-ROUNDS-PLAN.md`.

**This plan's own decisions** are each marked **Decision** and give their
reason. Each is logged when it is built.

**"R4 final"** below is `ex-r4` as committed (61c31b8):
- the dodge rule, changed once and frozen;
- the jack's fan, reverted;
- the `[dodge]` check and the scorecard's dodge counts;
- round 4's review's two bot fixes:
  - the dodge respects ceilings;
  - the bots no longer cut a buffered jump into a hop and run off the edge
    at col 267.

My copy of it reproduces round 4's committed figures exactly. The person
bot collapses 10 / 14 times, at most 40% / 50% in one window, with a
median of 60.0 C on desktop.

---

## 1. The corrected layout, column by column

**How it was checked.** I built it from a copy of `build-level.js` in my
scratchpad. `--curve` passes every rule but one: it needs five flags, and
the rule allows four. Both reviews confirmed this independently. The data
block that builds it, with `mk.js`, `sync.js` and `serve.js`, is in
`C:\Users\asadi\AppData\Local\Claude-Data\claude_pzs8sxrjxfjjc\side-session-notes\local_2b5223e0-51f4-405c-92ad-f75c80b02f5e\layout-plan-tools\`.
`mk.js` drops the data block's comments, so it builds scratch copies only;
round 5 edits the project's data by hand.

**Notation:**
- "row 14" is the floor's top tile, where things stand;
- negative rows are above the screen, as on the desk;
- **+56** means the piece moves whole with the desk;
- **+15** means it moves whole with the tail of the level.

### Unchanged, cols 0–115

| Cols | Piece |
|---|---|
| 3 | spawn |
| 22–23, 36–37 | the first soldier's pen; soldier 30 |
| 47–48 | the first duct; the duct soldier 50 |
| 55 | flag 1; key 58; tack 60 |
| 70–72 | the second duct; soldier 78 |
| 84–85, 100–101 | the mouse's pen; mouse 94 |
| 104–110 (row 13), 106–110 (row 11) | the shelves; key 105; run-down toy 109; shelf soldier 110 |
| 114 | tack |

The rug (`RUG`, cols 65–155) stays where it is (round 5, point 2, in the rounds plan).

### New and moved, cols 116–175: the pencils, the jack, the shelf pair

| Cols | Piece | Was |
|---|---|---|
| **118** | **new flag** (row 14) | none |
| 124, 127, 130, 133 | the four pencils, three columns apart, as Fahad set them | 188–197 |
| 147 | the first jack, alone | 211 |
| 151–152 | the runway mouse's back wall | 221–222 |
| 155–161 (row 13) | the second shelf; its jack 158 (row 12) | 225–231; 228 |
| 163 | the runway mouse | 233 |
| **167–168** | **new: the mouse's right wall** (row 14). It stops the mouse 14 tiles (280 px) short of the chair leg at 180, outside AIM_RANGE (260). Today the squad's wall did this job. | none |

**About flag 118** (review 1, N1):
- Every column from 105 to 139 passes the map's rules, but most of them
  make bad respawns: under the shelf, between rocking pencils, or in the
  first jack's reach.
- The sensible range is **118–121**.
- Measured on R4 final: **118 and 121 give the same scorecard, run for
  run**, because no bot collapses between the shelves and the lip.
- Round 5 builds 118, the coordinator's column. Round 6 may move it within
  118–121 (lever 5, flags, if time remains).

### The chair and desk, whole, +56: cols 176–224

Every piece moves as one, and none changes shape:

| Cols | Piece |
|---|---|
| 177–180 | the book pile up to the chair |
| 180 | the chair leg (both climbs) |
| 181–192 | the chair: frame, seat, cushion 183–189, rung |
| 191 | the cable |
| 192 | the desk flag (row −14) |
| 193–199 | the ruler |
| 193–196 | the pedestal |
| 200–204 | the pins |
| 208–215 | the book pile on the desk; key 213 |
| 216–217 | the glass |
| 220 | the desk mouse |
| 224 | the far leg |

### The landing, cols 225–251

- A running drop off the desk comes down at about col 235–236. That is
  today's 179–180, +56; `test-desk` re-measures it.
- **Flag 238** sits there. It can go anywhere in 236–240: the squad's
  first patrol tile is 254, and a flag must sit at least 14 tiles short of
  it.
- **No toy here** (§2 says why A7 can't use it).

### The tail, +15: cols 252–319

| Cols | Piece | Was |
|---|---|---|
| 252–253 (row 13 at 253) | the squad's left wall | 237–238 |
| 257, 263 | the two soldiers, still 6 apart | 242, 248 |
| 260 | tack | 245 |
| 266–267 | the squad's right wall; key 266 (row 13) | 251–252 |
| 268 | flag 4 | 253 |
| 270–271 | the lip mouse's wall | 255–256 |
| 277 | the lip mouse | 262 |
| 280–282 | the last gap | 265–267 |
| **286** | its jack, **4 columns past the far lip (the gap's last hole column, 282), as today**. It can't stand further right: the arena wall is at 288, and a jack's box is wider than a tile. | 271 |
| 288 | the arena wall | 273 |
| 294–301 | the bookcase (rows 11–12); jack 298 | 279–286; 283 |
| 305 | guard soldier | 290 |
| 310 | guard mouse | 295 |
| 315 | the goal | 300 |
| 318–319 | back wall | 303–304 |

`COLS` = 320.

### The curve

`--curve` on this map, one new idea per section:
- 102: shelf;
- **116: pencil;**
- **138: jack;**
- **150: the jack over the runway** (the first pair after it);
- **176: climb;**
- **183: cushion;**
- **192: springboard;**
- 208: the desk top's mouse;
- **254: two soldiers;**
- 276: the gap the jack fires across;
- 289: the toy box.

The hard beat `flag-in-range` moves from 261 to 276. `pair-without-checkpoint`
stays at 38.

### Toys by third (measured off the map)

- **Today, 305 columns:** 4 / 2 / 10.
- **This layout, 320 columns:** 4 / 4 / 8.

The last third is still the busiest, because it holds Fahad's arena,
unchanged.

---

## 2. The fifth flag

**Decision: raise the limit from four to five.** Don't drop the landing
flag. Review 1 agreed.

1. **Neither choice escapes a rule change.**
   - Without the landing flag, `pair-without-checkpoint` fails at the squad
     (col 254). The desk flag at 192 is 62 tiles back, and the limit is 60.
   - So four flags would need `PAIR_REACH` raised to 62 instead.
2. **The bots can't tell the two apart.**
   - Five flags and four gave the same scorecard on both cameras, run for
     run.
   - No bot collapses between 238 and 268, so none respawns at the landing
     flag.
   - This was first measured under the old dodge rule. On `ex-r4` it still
     holds: C2's person-bot collapses all fall at 293 or later.
3. **What decides it is the player who does collapse at the squad.**
   - Without the landing flag, they replay the ruler, the pins, the book
     pile, the glass and the desk mouse: 62 columns of Fahad's set piece,
     to retry a different fight.
4. **The spacing evens out.**
   - Flag to flag: 52, 63, 74, 46, 30, 47 columns.
   - Today: 52, 81, 46, 71, 47.
   - Round 8 (wind runs down) is tuned against this.
5. **The cost: the landing is closed to toys.** Any toy there must stand 14
   tiles clear of flag 238, which leaves at most two columns, at one end of
   the landing. That is less than the four a walker needs.
   - This is one reason A7 is in the parking lot (the rounds plan's
     rounds table).

**Measured, and rejected:** dropping flag 4 (268) instead keeps four flags
with no limit raised. On `ex-r4`:
- the person bot clears **4 of 6** on both cameras;
- it collapses 43 and 45 times, at 272–297, because every retry at the lip
  replays the squad;
- 98% / 93% of those fall in one window.

That is far past "harder".

`PAIR_REACH` (60) and `CHECK_SPACING` (90) stay as they are. The rule's
comment gets a fourth line: "five since layout C".

---

## 3. The main risk, re-measured on `ex-r4`

### The C2 reference

`ex-r4`, with §1's map in a scratch copy, the scorecard's sections cut to
11 as in round 5. Four bots, six seeds, both cameras, each in a freshly
loaded page. "Today" is `ex-r4` on today's map, which reproduces round 4's
committed figures.

| Measure (careful unless named) | Today, desktop | Today, touch | C2 ref, desktop | C2 ref, touch |
|---|---|---|---|---|
| Person collapses: count | 10 | 14 | **6** | **4** |
| ...sections; most in one 20-col window | 2; 40% | 2; 50% | **1; 67%** | **1; 75%** |
| ...where | 244 ×3, 249, 278–284 ×4, 302 ×2 | 245 ×3, 267, 278–282 ×6, 302 ×4 | 296 ×2, 297, 299, 317 ×2 | 293, 294 ×2, 317 |
| Person median | 60.0 C | 51.0 C | 60.0 C | **75.0 B** |
| Near-misses per shot that reached him, pooled | 33/38 = 0.87 | 30/42 = 0.71 | **20/41 = 0.49** | **15/35 = 0.43** |
| Decisions per 10 s; fewest | 5.2; 2 | 5.6; 2 | 5.1; 2 | 5.7; **1** |
| Sprayer, seeds with a collapse | 6/6 | 6/6 | **2/6** | 6/6 |
| Toy on camera | 57% | 65% | **54%** | 61% |
| Fire held; person | 14%; 3–5% | 12%; 3–5% | 13%; 3–5% | 12%; 3–6% |
| Shots fired at him | 2 | 3 | 2 | 4 |
| Kill gap spanning the climb; not | 11.2; 3.1 s | 11.2; 2.6 s | **11.4**; 5.7 s | **11.4**; 5.2 s |
| Careful time | 44.4 s | 43.0 s | 45.4 s | 43.9 s |
| Kills in the first 30 s | 7 | 8 | 8 | 8 |
| Sprayer's toys, of 16 | 5–7 | 5–7 | 7–9 | 6 |
| Music L1 share | 68% | 67% | 61% | 67% |
| Sections he is hurt in | 2–5 of 10 | 3–5 of 10 | 4–6 of 11 | 4–6 of 11 |
| Walker, careful, person clears | 0, 6, 6 of 6 | same | same | same |
| Declined dodges, careful; person | 262 ×6; none | 262 ×6; none | 277 ×6; none | none; none |

### What the reference says: the risk has grown

- **Round 4's bot fixes made today's level nearly meet the spread target.**
  On `ex-r4`, today has 2 sections, at 40% / 50% in one window. The final
  target is ≥ 3 sections and ≤ 40%.
- **C2 throws that away.**
  - The middle can't collapse a fresh player any more: the squad's three
    collapses at 244–249 go.
  - What's left gathers in the arena: 1 section, 67% / 75%.
  - On touch the person bot collapses four times in all, and ranks B.
- **So the layout now costs more against the targets than it did when
  review 1 measured it.** Fahad has been shown that trade, and kept layout
  C.
- **The lip is no longer the hot spot.** With the pit habit fixed, C2's
  collapses at 282 are gone; it is the arena (293–299) and the goal (317).
- **Why the middle went quiet** (unchanged from review 1's re-measure):
  - Today, the shelf jack wears him and the squad finishes him, inside the
    landing flag's stretch.
  - Under C2 the desk lies between them, and its spare key (213) winds him
    up before the squad.
  - The run-down toy (109) now comes right before the jacks. The spread
    gun lasts until he is hit.
    - **Measured with it removed:** the person bot's collapses are
      identical, but the sprayer collapses on 6/6 on desktop again (2/6
      with it).
    - So the spread gun explains **the sprayer's** miss, not the person
      bot's ease.
- **Wear carried across a flag piles collapses up after that flag.** A flag
  records the wind you pass it with.
  - **Squad on two heights:** 15 / 21 collapses, **87% / 86%** in the arena
    window, as flag 4 records the squad's wear.

### The levers, measured on `ex-r4`

Each on the C2 reference, both cameras, six seeds. The desk-key rows are
review 2's measures, on the same harness: its C2 reference reproduced this
section's run for run.

| Lever | Collapses; sections; window (desktop / touch) | Person median | Verdict |
|---|---|---|---|
| none (the reference) | 6; 1; 67% / 4; 1; 75% | 60.0 C / 75.0 B | — |
| **the desk key: no spare key at 213** (review 2) | **19; 3; 37% / 16; 3; 50%** | **40.1 C / 46.6 C** | **meets round 6's headline band and both "easier" guards on both cameras; Fahad's call** |
| the key moved to the chair cushion (186, row −3) (review 2) | identical to the reference | identical | where the key lies doesn't matter |
| flag 118 → 121 | identical, run for run | identical | no effect; a free choice in 118–121 |
| squad on two heights | 15; 1; 87% / 21; 1; 86% | 45.0 C / 46.4 C | piles them up; it also changes the squad's shape (Fahad's). Not a lever. |
| flag 4 dropped | 43; 1; 98% / 45; 2; 93%; clears 4/6 | 60.0 C / 75.0 B | far too hard |
| no run-down toy (diagnostic only) | identical to the reference | 70.0 B / 75.0 B | explains the sprayer, not the person bot |
| A5: a soldier on the desk's book pile (col 211, row −18, patrol 210–215) | 4; 1; 100% / 17; 2; 53% | 55.1 C / 45.0 C | fails `[readable]` at its spot; worse on desktop. Reverted by the keep rule. |

**The desk key, in full** (review 2's M1):
- **Without it, the middle is lethal again.** Collapses fall at 223 ×2, the
  squad (259–265 on desktop, 260 on touch), the lip (282), the arena and the
  goal.
- **It is having a spare key between the shelf pair and the squad that
  matters,** not where the key lies: moved to the chair, nothing changes.
  That is §3's diagnosis, measured.
- **Other measures:** near-misses 0.64 / 0.57; careful time, L1, shots at
  the careful bot and the sprayer unchanged; the person bot clears 6/6.
- **Its misses:**
  - **person fire held 2% on one desktop seed** (band ≥ 3%). By the keep
    rule as written, that one band reverts it. The coordinator ruled
    **no waiver** (2026-12-16): if this is its only miss, it is reverted
    and goes first on the pause's list for Fahad, with both tables;
  - the touch window sits on the 50% edge;
  - the median of 40.1 C is near the D line;
  - `[sprayer]`, `[rank]` and `[toggle]` are unchanged (they still fail as
    on the reference).
- **The map's rules pass without it** (my `--curve` on C2 with the key
  removed: five flags, every rule).
- **Why it is Fahad's:** `build-level.js` writes the desk's pile as "the
  pile to climb, with a key on top". Taking the key changes his desk set
  piece. It is one line of data and no code.

**The book-pile soldier, in full** (reverted as measured):
- **Its gate fails** (review 2, M2): `[readable]` at col 211 reads a
  backdrop luminance of 0.000, because the room draws nothing above the desk
  top. No later round can fix that without drawing above the room's top
  edge, which the room's premise forbids.
- **On touch,** 17 collapses (the pile's foot 209 ×2, the arena 293–298 ×9,
  the goal 317 ×6), and the B becomes a C.
- **On desktop it moves the problem:** all four collapses at 209 (100%).
- **Its misses, all of them:** desktop collapses 6 → 4 and 100% in one
  window; the sprayer 0/6 on desktop; careful kills in the air 3 on a
  desktop seed (band ≥ 4); the careful bot's touch time 51.2 s (band ≤ 50);
  the touch L1 share 72% (band ≤ 70%); `[sprayer]`, `[rank]` (the sprayer
  78.8 B on all six seeds) and `[toggle]` all worse.
- **It would burst:** `BURST_FROM` (200 tiles) picks it, and §3's figures
  include that burst.
- **Its other moves:** near-misses 1.00 / 0.69; toy on camera 59% /
  65–69%; shots at the careful bot 4 / 5–9; kill gap across the climb
  12.2 / 12.1 s.
- It passes every map rule (19 tiles from the cable, out of the ruler
  throw's landing, 18 tiles from the desk flag), and stays in round 6 only
  as its cheap gate, run first.

**Not measured:** the behaviour levers, the runway's wave and the squad's
wave. Round 3's code for them wasn't kept. Round 3's record on today's
layout: the runway wave cut shots at the careful bot to 2 and person fire
held to 2%; the squad wave put 66% / 57% of collapses in one window.

### The route back, and what it can honestly promise

1. **Round 5 builds the layout exactly,** and its bands are the reference
   itself. Nothing is guessed.
2. **Round 6 tries to make the middle lethal again,** keeping each lever
   only by a keep rule measured against the round 5 tree:
   - the desk key first, if Fahad says yes;
   - the runway's wave and the squad's wave, each on a budget;
   - A5 behind its `[readable]` gate (expected to revert there);
   - flags if time remains.
3. **Round 8's drain** puts wear inside every flag stretch, the long desk
   most of all.
4. **Round 12's cold review** carries what's left to the final ≥ 3 sections
   and ≤ 40%.

**What it can promise:**
- **With the desk key** (Fahad has said yes; no waiver, so person fire
  held must stay ≥ 3%), round 6 has a measured route to its headline band on both cameras.
- **Without it,** none of the measured levers reaches the band, and the
  waves have a record of failing. The likeliest outcome is then a logged
  miss, reported to Fahad at the pause, with the desk key (if still
  unanswered) and the layout review's "spacing only" change beside it. The
  layout stays: he has kept it.

**Decision: the desk top is a site, and the climb is the breather.**
- The climb is the book pile, the leg, the cushion and the cable. The map's
  rules keep it free of toys.
- The desk top has the desk mouse, and the squad beyond it is the fight the
  desk key would bring back.
- Round 6's review lens: "does the climb read as a breather before the
  desk's fight?"

### The careful bot's declined dodge at the lip

- **Today (`ex-r4`):** on every seed, on both cameras, the careful bot
  declines a dodge at **col 262**. That is the lip mouse's spot, where a jump
  would come down in the hole at 265–267. It takes the hit instead.
- **Under C2:** the lip, its hole and its jack move together by +15. The
  hole stays 4 columns from the jack. So the same moment moves with them:
  - **desktop:** declined at **col 277** (262 + 15) on all six seeds;
  - **touch:** none on any seed. The touch camera's timing brings him to the
    lip at another moment of the jack's fire.
- **It is the same design finding as round 4 logged:** at the lip, the jack
  fires across the gap, and the jump that would dodge it lands in the hole.
  C2 neither fixes nor worsens it on desktop.
- The new "a gap the jack fires across" rule (round 5) keeps that spacing
  deliberately, as the coordinator asked.
- **Whether a shot you can't jump at the lip is fair** is a question for
  round 6's new-player lens. The coordinator decides it, not the layout.

---

## 4–6. The rounds, the questions and the pause: merged

**Rounds 5, 6 and 7, the question route and the pause are now in
`EXCITEMENT-ROUNDS-PLAN.md`, "The layout rework".** That is the one plan
builders follow; where this file and it differ, it wins. They were revised
there against review 2 at the merge, so this file keeps no copy that could
drift.

In short:
- **Round 5, the move:** layout C built exactly, by hand, with the data
  block's comments kept and a byte-for-byte diff guard against the tools'
  reference; every column-tied number re-baselined; its bands the C2
  reference, run for run; three suite checks named as known misses the
  layout causes.
- **Round 6, the spread pass:** a keep rule measured against the round 5
  tree. The levers, in order: the desk key (Fahad's call), the runway's
  wave, the squad's wave, A5 behind its `[readable]` gate, flags if time
  remains.
- **Round 7, the room behind it.**
- **The pause,** with `ex-r7` committed. The old rounds 5–10 follow as
  8–13. Tags run `ex-r4` to `ex-r13`.

---

## 7. The merge into `EXCITEMENT-ROUNDS-PLAN.md` (done 2026-12-16)

Done by the planner before round 5, as review 2 (m4) asked. It changed the
forward plan only; the round log and the reports keep their numbers.
- **A dated note** under the title, and Fahad's "Keep layout C" among his
  decisions.
- **The rounds table:** round 4 marked done; rounds 5, 6, 7 and the pause
  added; the old 5–10 now 8–13. A7's parking-lot reason under it, and the
  overrun rule rewritten.
- **The tag range** in "How each round works": `ex-r0` to `ex-r13`, with
  `ex-r7` made at the pause.
- **A new section, "The layout rework":** the decisions, the question route
  with every session id, the rules each layout round keeps, the tools' path,
  then rounds 5, 6 and 7 and the pause in full.
- **The bot rules table:** rows for rounds 5–7 (the waves' rule: a sleeping
  toy is no target for the bots); the old rows renumbered; A7's row marked
  parked.
- **Not changed at the merge:** `EXCITEMENT-SESSION-PROMPT.md`. It keeps its
  old `HX.SPOTS` and tag range until round 5's builder changes both (round
  5, point 4), so the spots move with the map they show.
- **The targets** in "Level 1 is exciting when" are unchanged. The
  scorecard's sections become 11 in round 5, logged there.
- **Comments:** code comments that already say "round 5" or "round 6" mean
  level 1's rounds. New comments say "excitement round N".

---

## Changes after review 1

| Finding | What I did |
|---|---|
| **B1:** the figures came from a superseded dodge rule | Re-measured today's map and C2 on R4 final, both cameras. §3 is rewritten from those figures. Round 5 now starts by measuring the C2 reference on `ex-r4`, and its bands are the reference itself (run for run). The misses the layout causes are a separate table, each with a route. "Floors shift by the difference" is gone. |
| **The main risk, sharper** (coordinator) | The route back is measured, not proposed. Five levers were measured on the reference. Only A5's book-pile soldier adds a collapse site (on touch, after the `ex-r4` re-measure below). Squad on two heights, flags, and dropping flag 4 are measured failures. Also measured: the spread gun explains the sprayer's miss, not the person bot's ease. |
| **S1:** the jack-gap rule passed vacuously | Keyed to the gap: a jack 1–6 columns past the far lip of 280–282. Two breaks: the jack into the arena (291), and the gap moved three left. |
| **S2:** A7 can't fit the landing | Recorded in §2 as the fifth flag's cost. A7 moved to the parking lot (S7). |
| **S3:** the arena under A3 | Struck from A3's candidates. If a review wants it, it goes to the pause as a question. |
| **S4:** column-tied numbers missed | Added to round 5: the rug (left at 65–155, logged; round 7 owns it), `HX.SPOTS` (moved in round 5, since the draw band is measured there), the bed at `Q(252)`, the shoebox at `S(236)` by its own comment, the `[readable]` gate at 257 and 263, and the scorecard's two round-number comments. |
| **S5:** nothing guarded against "easier" | Round 6 is banded at person rank no better than C, and at least 7 / 9 person collapses (after the `ex-r4` re-measure). Its collapse band is "no worse than R4 final" (≥ 2; ≤ 40% / ≤ 50%), toward the target. The final ≤ 40% stays with rounds 8 and 12. |
| **S6:** the levers in the wrong order | Round 6 now runs: the shelf pair's wave, the squad's wave, A5 on the desk, flags last. **Decided: the desk top is a site, and the climb is the breather.** The spread gun at the jacks is in the diagnosis. |
| **The two "not moved" misses** (coordinator) | Measured on R4 final, the fewest decisions miss is on touch (1), not desktop as review 1 had it with the fan in. Its route: round 5 adds a print of where that window falls, and round 6 aims at it, else a logged miss to round 12. Near-misses (0.49 / 0.43 on `ex-r4`): round 6's A5 (measured 1.00 / 0.69), toward R4 final by round 12. Three more misses the reference shows (toy on camera, the sprayer, the kill gap) each have a route in round 5's table. |
| **S7:** round 6 too big; A7 out | A7 is in the parking lot, with the reason, for round 12 to call back if needed. The overrun order now gives up the waves first, and A5 last. |
| **S8:** the question route could deadlock | Written out step by step (§5): who answers, the copy to the coordinator, no idle waiting, the cautious default, the log, and the coordinator's overrule at the round's end. Round 5's layout questions go to `layout-plan`. |
| **N1:** flag 118's range | Written as 118–121. 118 and 121 measured identical. Round 5 builds 118, and round 6 may move it. |
| **N2:** the time bands | Re-measured: +1 s on desktop, so 46 / 91. A rounded 0 moves nothing. The `[rank]` careful-A check is named as the one to watch. Round 5's careful-time floor of 45–52 s is gone: the reference is 45.4 / 43.9 s on `ex-r4`, inside round 4's band. |
| **N3:** renumbering | §7 now renumbers the forward plan only. |
| **N4:** scratch tools | Copied to the notes folder (`layout-plan-tools/`). Round 5's reference uses them. |
| **N5:** a landmark placed twice | Named now: a second wall socket, re-using the existing drawing, at `P(140)`. Round 7 replaces it. Every check passes in round 5. |
| **Fahad's decisions** | None changed. "Squad on two heights" would change the squad's shape, so it isn't used; it measured worse anyway. Crossfire in the arena goes to the pause if wanted. A5's soldier stands on the book pile without changing its shape, under Fahad's own "set pieces from things that exist". If the second review reads it as changing his desk, it becomes a pause question. |

### Re-measured on `ex-r4` (2026-12-16, after the commit)

Round 4's review changed the bots twice: the dodge respects ceilings, and
the bots no longer run off the edge at col 267. Everything was re-measured
from `git archive ex-r4`, both cameras, six seeds.

- **Today's map reproduces round 4's committed figures:** 10 / 14
  collapses, 40% / 50% in one window, median 60.0 C / 51.0 C.
- **§3 is rewritten** from the new C2 reference: 6 / 4 collapses, 1
  section, 67% / 75%, 60.0 C / 75.0 B.
- **The main risk has grown, not shrunk.** Today now nearly meets the
  spread target, and C2 gives that up. The lip is no longer the hot spot,
  since the pit habit is fixed; the arena and the goal are. §6 now names
  whether to show Fahad the trade before round 5 as the coordinator's call.
- **The levers, re-measured:**
  - Flag 121 is identical to 118.
  - The squad on two heights piles collapses up (87% / 86%).
  - Dropping flag 4 is far too hard (clears 4/6).
  - The no-run-down-toy diagnostic again explains only the sprayer.
  - **The book-pile soldier still adds a site, but on touch only.**
    Touch: 17 collapses, 2 sections, 53%, B → C. On desktop it moves all
    four collapses to the pile (100%). It also brings two band misses on
    touch: careful time 51.2 s and the L1 share 72%. It is kept as round
    6's third lever, to be tuned or reverted, and gives way last. It is no
    longer described as "the" route.
- **Round 5:**
  - the rank's time bands are still +1 s (44.4 → 45.4), so 46 / 91;
  - `[rank]` passes on `ex-r4`;
  - person fire held moves to the "met" list;
  - the missed-by-layout table is rewritten.
- **Round 6:**
  - the collapse band is now ≥ 2; ≤ 40% / ≤ 50%;
  - the collapse guard is ≥ 7 / ≥ 9 (two-thirds of 10 / 14);
  - the rank guard stays "no better than C";
  - the plan now says plainly that meeting the spread band is unlikely on
    these figures.
- **The careful bot's declined dodge:**
  - today: col 262, every seed, both cameras;
  - under C2: col 277 on every desktop seed (it moves +15 with the lip,
    hole and jack), none on touch;
  - a design finding unchanged by the layout, put to round 6's lens (§3).

---

## Changes after review 2

The rounds' text now lives in `EXCITEMENT-ROUNDS-PLAN.md`; "round 5" and
"round 6" below mean those sections.

| Finding | What I did |
|---|---|
| **B1:** three suite checks fail on C2 | Round 5, point 5: `[sprayer]`, `[rank]` (careful-and-sprayer) and `[toggle]` named as known misses the layout causes. Each check's text gains the known-miss note and nothing else, and each must fail with exactly the reference's figures (2/6; the sprayer 77.5 B on four seeds; planted 375 vs free 1450 wind). The proof is "every suite but these three". Round 6's keep rule requires them no worse. `[toggle]`'s reversal is on the pause's `FOR-FAHAD.md` list. |
| **B2:** no keep rule | Round 6 has one: not worse on either camera (sections, window, collapses, median), toward the headline band on one, every other band met, the suites pass. Measured alone against the round 5 tree and together against the tree before. Fail one, revert. The headline band and the two "easier" guards grade the round; a miss goes to Fahad at the pause. |
| **M1:** the desk key | Round 6's lever 1. Always measured alone and kept in a copy; enters the tree only on Fahad's yes **and** the keep rule. With no answer, or no, it is skipped and the other levers run on the round 5 tree; the log says which. If unanswered by the pause, it is the pause's first option. §3 now has its table. **Found while writing the keep rule:** as review 2 measured it, the key misses person fire held (2% on one desktop seed, band ≥ 3%), and the keep rule reverts it for that. I haven't re-banded it. Waiving that one band is the coordinator's call, written into the plan as "none yet"; with none, the rule stands. |
| **M2:** A5's gate and full misses | A5 now starts with its `[readable]` gate at col 211, before any scorecard. As measured it fails, so it is expected to revert there, with no backdrop work. Its full misses and its burst (`which` '211 257 263 305' only if kept) are listed. It is no longer called "the only lever that adds a site". |
| **M3:** the stepped `[dodge]` set-up | Round 5 moves it +15 (floor 277–279, hole 280–282, bookcase 297, asks at 277 and 297); the rule is frozen. The comment rule is widened to `test-challenge.js` (four comments, named) and `game.js`. |
| **M4:** the lever order and the waves | Order: the desk key, the runway's wave, the squad's wave, A5, flags. The waves' spec is pointed to (round 3's "Waves, and the guards in turn", and its table in the report), with their round 3 failures named to watch. The bot rule is written: a sleeping toy is no target for the bots. **Partly different:** the review's budget is "by half the round"; a builder session has no clock, so each wave gets one build and one tuning pass instead, then reverts if it fails. |
| **M5:** `mk.js` drops the comments | Round 5 edits the data by hand, comments kept, with the byte-for-byte diff guard of `node build-level.js` and `--upper` against the tools' reference. `mk.js` now also fixes the limit's message ("two to five"), and round 5 writes the same. |
| **M6:** paths and ids | The tools' full path is in the rounds plan, §1 and the appendix. The coordinator's, `layout-plan`'s and `ex-r4-review`'s session ids are in the question route. `serve.js` now takes a port (any free one). |
| **m1:** the time bands' reason | The claim is gone. The +1 s stays as a re-baseline for the level's length; it moves the careful score from 99.8 to 100.0, and decides no check. |
| **m2:** two edits not needed | The pencils check and `[readable]` are "verify, no edit", with the measured readings. The camera check is the only `test-desk` rewrite. |
| **m3:** the pencil spot, and `draw()` | `[185,0]` → `[121,0]`. `draw()` p95 left the "met" list: round 5 measures both trees at matching spots in one shown page, ≤ 1 ms where `ex-r4`'s twin meets it, else no worse than it by more than 0.1 ms. |
| **m4:** when the merge happens | Done now, by me (§7). The session prompt keeps its spots and tag range until round 5 changes them. |
| **m5:** "far lip" | Defined as the gap's last hole column (282), in §1 and in the rule. |
| **m6:** round 7's differences | "Any difference is a bug, found and fixed." |
| **m7:** the flags lever | Kept last, "if time remains", and first to give way on an overrun. |

**Two more changes of my own, found while applying these:**
- **Round 6's toy-on-camera band** was "≥ 55%", but the reference has 54% on
  desktop. Under the keep rule's "every other band met", that would have
  reverted every lever, whatever it did. It is now "≥ the reference (54% /
  61%), toward ≥ 55% / 65%". This band is written before building, and no
  lever's figure set it.
- **The overrun order** changed with the levers: the flags, then the waves,
  then the A3 count give way. The desk key and A5's gate cost almost nothing
  and always run.

**Rejected:** none. M4's budget is the one finding applied in a different
form, for the reason in its row.

**Settled since (2026-12-16), both written into the rounds plan:**
- Fahad: "Yes, remove the key".
- The coordinator: no waiver of person fire held for the key. If that is
  its only miss, the key is reverted and goes first on the pause's list,
  with both tables.

## Appendix: how the figures were measured

All of it was done in my scratchpad, outside the project. No project file was
written but this one, and nothing was committed.

1. **The copies:**
   - **R4 final:** `git archive ex-r4` into a scratch folder;
   - **the C2 reference:** the same, with §1's map built by
     `layout-plan-tools/mk.js` from `c2data.js`, synced by `sync.js`
     (`DESK_LAMP` 221, `GRILLE_COL` 283), and the scorecard cut to round 5's
     11 sections and `CHAIR` [176, 236];
   - **the levers:** each a copy of the reference with one change to the
     data block;
   - **the desk key's map check:** the reference's build with
     `[213, -18, 'k']` removed, through `--curve` (review 2 measured its
     scorecard).
   The tools are in
   `C:\Users\asadi\AppData\Local\Claude-Data\claude_pzs8sxrjxfjjc\side-session-notes\local_2b5223e0-51f4-405c-92ad-f75c80b02f5e\layout-plan-tools\`.
2. **Serving:** each copy served by `serve.js` (`node serve.js <copy>
   <port>`, any free port) as the site's root, and loaded fresh in the
   Browser pane.
3. **Running:** `scorecard-ex.js` loaded with its `fetch('/` made relative,
   then `EX.start()`: four bots, six seeds, both cameras.
4. **Checking the harness:** `ex-r4` on today's map reproduced round 4's
   committed figures exactly. That is the check on it.
5. **Earlier figures are superseded:**
   - the first draft's (old dodge rule, the fan in);
   - the first revision's (the frozen rule before round 4's review fixed
     the bots).
   Only the `ex-r4` figures count.
