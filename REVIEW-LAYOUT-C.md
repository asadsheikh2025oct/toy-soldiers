# Review: layout C (LAYOUT-PROPOSAL.md)

*Independent review, 2026-12-16, of the proposal to move the pencils, the
first jack and the second shelf in front of the chair and desk, and to grow
level 1 from 305 to 335 columns.*

**What I read:**
- `LAYOUT-PROPOSAL.md`;
- `build-level.js` (the map, the curve, the hard beats and every rule it
  checks);
- `ROOM-PLAN.md` §3;
- `EXCITEMENT-ROUNDS-PLAN.md` up to "## Round log".

**How I tested it, without touching the project:**
- **The level's checks:** I built the layout from a copy of `build-level.js`
  in my scratch folder, outside the project.
- **Play:** I loaded a copy of today's game in an in-page frame, with only
  its map and the desk lamp's column swapped. No project file was written,
  and nothing was copied into `_mut/`.
- **Bots and suites:** I ran them in that frame, in the browser, and they
  wrote nothing. Round 4's working tree was read, never changed.
- **This report** is the only file I added to the project. I committed
  nothing.

**How each finding was judged:** *measured*, *stepped frames*, *real-time
preview* or *opinion*. The Browser pane could not be shown, so there was no
real-time play.

**"Today"** means the working tree as it stands, rounds 2 and 3 in it.

---

## 1. Cold pass on today's level (stepped frames)

I ran the person bot (seed 1) through today's level, took a still every 22
columns and one at each collapse, and looked at the strip.

**What it showed:**
- **It clears** in 67.5 s, with three collapses: at cols 244 and 249 (the
  two-soldier squad), and at col 280 (the toy box).
- **Where it was hurt:** the duct at col 74, the desk mouse at 167, the
  first jack at 207, the shelf jack at 225 (every attempt), the squad at
  244–249, the lip at 257–269, and the arena.
- **Fahad's "bunched" is real on screen:**
  - The first shelves (104–110) run straight into the chair (120). Two
    pieces of furniture are 10 columns apart.
  - From the pencils (188) to the toy box (300), every screen has a toy or
    a hazard in it.
  - The landing (169–187) is the one plain stretch.
- **The squad is where the run goes wrong.** The shelf jack hurts him at
  col 225 on every attempt, then the squad finishes him at 244–250. It's
  one chain of wear, and the landing flag at 182 sends him back in front of
  both.

---

## 2. Layout C as written fails the level's own checks (measured)

I wrote the proposal's "rough columns" into `build-level.js` literally:
- **The chair and desk** move whole, by +45.
- **The pencils** go to 122–131, the first jack to 140.
- **The second shelf** goes to 148–154, with its jack at 151, the runway
  mouse at 157 and the mouse's back wall at 144–145.
- **The squad** goes to 236–263, soldiers at 240 and 256.
- **Flags** stay at 55, then go to 181, 227 and 266.
- **Further on:** the lip mouse at 276, the gap at 280–282, the toy box at
  303–334 with the goal at 330.

**Its own `--curve` check reports 8 problems:**

| # | Problem | Rule |
|---|---|---|
| 1 | 126 columns from flag 55 to the desk flag at 181; the limit is 90 | check-spacing |
| 2 | The shelf pair (jack + mouse) has no flag within 60 columns before it | pair-without-checkpoint |
| 3 | The landing flag at 227 is 11 tiles from the squad's first patrol; 14 are needed | flag-in-range |
| 4–6 | The shelf soldier at 110 can see the pencil at 122, and the jack at 140 the pencils at 128 and 131 | the pencils "out of every toy's sight" |
| 7–8 | The runway mouse at 157 patrols to 4 tiles from the chair leg at 169, and can see it | climbs not in AIM_RANGE; sight-on-climb |

**One break the checks don't catch:** the last gap at 280–282 and its jack at
~298 end up 16 columns apart (today 4). "A gap the jack fires across" no
longer has its jack at the gap.

**On the pencils at the foot of the climb:** as written, they sit on the old
chair's columns, 35 columns before the new climb, so they don't trouble it.
- The stuck reminder already chooses "IT ROLLS! PRESS JUMP" before any climb
  advice when he is on a pencil (`game.js`, the stuck branch).
- The pencil rule keeps every pencil 2 tiles clear of anything solid.

What does sit at the foot of the new climb is the runway mouse (problem 7).

---

## 3. A corrected layout C passes, apart from one rule (measured)

I then found the smallest moves that make the proposal's order pass. Two
versions:

**C-fixed, 335 columns** (the squad spread, as proposed):
- **Pencils** at 124, 127, 130 and 133, 14 tiles clear of the shelf soldier.
- **The first jack** at 147, 14 tiles past the last pencil.
- **The shelf pair:**
  - the mouse's back wall at 151–152;
  - the shelf at 155–161, its jack at 158, the mouse at 163;
  - **a new right wall at 167–168**, so the mouse stops 14 tiles short of
    the climb. Today the squad's wall does this job.
- **The chair and desk** move +56, not +45: the leg goes to 180, the desk
  flag to 192.
- **A new flag at col 118**, before the pencils, and the landing flag at
  238.
- **The squad:** wall at 252, soldiers at 256 and 272, flag 4 at 280.
- **The lip, gap and jack** keep today's spacing: mouse 292, gap 295–297,
  jack 301.
- **The toy box** at 303–334, as proposed.

**C2, 320 columns:** the same, but the squad keeps today's shape (soldiers 6
apart). The arena follows right after, so the level grows by 15 columns, not
30.

**The checks:**
- Both pass every `build-level.js` rule but one: **they need five flags**,
  at 55, 118, 192, 238 and 280. The rule allows two to four.
- A four-flag version without the landing flag also passes. But then a
  collapse at the squad sends you back to the desk top, to redo the ruler,
  the book pile and the desk mouse.
- **The curve:** one new idea per section, in the order the brief asks:
  pencil, then jack, then the pair, then climb, cushion and springboard.

---

## 4. Findings

### Blockers (on the proposal as written)

**B-1. As written, the runway mouse breaks "the chair climb stays free of
toys".** *Measured.* At ~157 it patrols to within 4 tiles (80 px) of the leg
at ~169. AIM_RANGE is 260 px.
- **The fix:** give the mouse its own right wall, and move the chair and
  desk +56, not +45 (§3).
- That means one new block stack in the play layer, which round 2's toys
  didn't need.

**B-2. As written, it fails six more of the level's checks** (§2, items 1–6).
*Measured.*
- **The flags:** the shelf pair needs a flag within 60 columns, and the
  stretch from flag 55 to the desk flag is 126 columns.
- **The pencils:** they can't sit between the shelf soldier and the first
  jack unless each toy is 14 tiles clear of them. Pencils, gap and jack need
  about 38 columns free of toys.
- **All of these are fixable** with the columns in §3. The proposal's
  numbers should be replaced by those, or by others that pass, before it goes
  into the plan.

### Should-fix (decide before building)

**S-1. Layout C needs a fifth flag: a change to the "two to four flags"
rule.** *Measured.*
- **Why:** with the desk later, the run from flag 55 to the desk top is too
  long, and the shelf pair needs a flag of its own. Today the landing flag
  covers that pair.
- **The choice:**
  - raise the limit to five;
  - or drop the landing flag, so squad collapses respawn on the desk top.
- I'd raise the limit. *Opinion.* The limit has already grown with the level
  twice before.

**S-2. Layout C makes the level easier for the person bot, and the change
lands on the targets the excitement rounds are chasing.** *Measured.* Bots,
seeds 1–6:

| | Today | C-fixed (335) | C2 (320, today's squad) |
|---|---|---|---|
| careful, desktop | 6/6, 44.1–44.2 s | 6/6, 46.5–46.8 s | 6/6, 45.0–45.1 s |
| person, desktop: median, collapses | 68.6 s, 20 | 62.3 s, 13 | 60.9 s, 18 |
| person, touch: median, collapses | 67.4 s, 20 | **44.8 s, 1** | 43.9 s, 7 |
| person collapses, where (desktop) | squad 244–250 (9), lip 267–282 (8), toy box 302 (3) | toy box only, 298–332 | lip 282–283 (7), toy box 293–317 (11) |
| sprayer, desktop | clears 5/6, collapses 6/6 | **clears 0/6**, collapses 6–8 times each | clears 5/6, collapses 2/6 |
| sprayer, touch | clears 4/6, collapses 6/6 | clears 6/6, **collapses 0/6** | clears 6/6, collapses 6/6 |

**The person bot:**
- It no longer collapses at the squad in either version.
- **Why:** the shelf pair that hurt him just before the squad now sits behind
  the whole desk, and a fresh flag stands at the landing. The chain of wear
  in §1 is gone.
- In C-fixed, the squad spread 16 apart takes away the rest: the pair
  becomes two single soldiers.

**The plan's targets move the wrong way:**
- "Where the person bot collapses: at least 3 sections, no 20-column window
  over 40%" falls from 3 sections today to 1 (C-fixed) or 2 (C2).
- **Today's sprayer** sits on a knife edge in the toy box: seeds 1–5 clear in
  57.3 s, and seed 6 collapses 9 times. C-fixed tips every seed onto the
  losing side on desktop, and off it on touch.
- **Bands that break:** C-fixed breaks the band "the sprayer collapses on
  6/6" on touch. C2 keeps it.
- **The careful bot** goes over the rank's 45 s time band in C-fixed (46.5 s).

**What to do about it:**
- Keep the squad's shape (C2). It is the cheaper version and the closer to
  today.
- Set the bots' new bands before building, as the plan's rules require.
- Expect the person bot's median rank to move. Today's challenge suite has a
  known rank miss, 35.6 D; under C-fixed that check passed, because the level
  got easier, not better.

**S-3. The room's back layer has to be re-placed, and two checks fail on it.**
*Measured, by the suites run against C-fixed.*
- **`test-room` coverage:** "longest bare run 784 px from camera x 2240
  (col 125)".
  - The chair and desk covered that wall.
  - The pencils, the jack and the shelf pair now stand in front of bare
    wall.
- **`test-challenge`, readable:** the squad soldier at col 272 starts against
  a backdrop with a luminance of 0.078–0.172. Not one frame of his wind-up
  reads (room rule 2).
- **Landmarks placed by column will need moving:**
  - the bed at 222, which was over the paired toys and is now over the
    landing;
  - the shoebox at 196, now behind the desk;
  - the slipper at 251;
  - the desk lamp at `game.js` col 165, which I moved by hand;
  - the grille at 268.
- This is art work, with the room's contrast checks after it.

### Nits

**N-1. The "lone" jack isn't seen alone.** *Measured (columns) + opinion.*
- At 147, it is 11 tiles from the shelf jack (158). Both fit on one
  32-column screen, so the curve passes by column but not by eye.
- Today is similar (17 tiles), so this is not new. If the room allows,
  another 6–8 columns between them would let the first jack be met alone.

**N-2. The extension, as written, goes where it does least good.** *Opinion,
with §2's measurement.*
- **As written:** "The extra room going to the end" opens 16 columns between
  the last gap and its jack, which breaks a set piece.
- **In practice:** the extension is spent on the desk's +56 (the climb's
  AIM_RANGE) and on the squad.
- **Where extra room would help:**
  - between the first jack and the shelf pair (N-1);
  - not in the arena, and not spreading the squad.

**N-3. The proposal's thirds (5 / 4 / 7 toys) hold for both corrected
versions.** *Measured.* The desk is still the longest stretch without a toy,
as the proposal says.

---

## 5. What C changes in play (opinion, from the stills and the numbers)

**Good:**
- **The spread gun is used at once.** The run-down toy at 109 is followed by
  the jacks, not by a calm desk.
  - Measured: the sprayer holds it to col 223 under C, against 167 today.
  - The plan's "power held" row should rise.
- **The desk becomes a breather** between two fights, not the middle of a
  calm first half. Fahad's furniture is spaced: shelves at 104, the second
  shelf at 155, the chair at 177, the bookcase at 309.

**Not as good:**
- **The level's first 17 s are now its busiest.** In that stretch come every
  toy kind, a tack, the pencils and the run-down toy.
- **The last third is still bunched.** It holds the squad, the lip and the
  four-toy arena, the part Fahad's question was most about, and the arena is
  his piece and doesn't change.
- **C trades a bunched end for a bunched start.**

---

## 6. Re-baselining and cost

**Measured:** 7 checks fail against C-fixed, against today's 1 known miss.

- **`test-desk`, camera:** "a drop off the desk … short of the pencils". The
  test assumes the pencils come after the desk, so it is rewritten, not just
  re-numbered.
- **`test-room`, coverage:** the bare wall at col 125 (S-3).
- **`test-challenge`, burst ×2:**
  - It names the bursting soldiers as "242 248 290", and finds the squad
    with `x` in 200–260 tiles.
  - Its dodge check found "0 px open" at the new col 256. Check whether that
    is the spacing or a real loss.
- **`test-challenge`, readable ×2:**
  - the soldier at col 272 (S-3);
  - the shut jack's backdrop spots.
- **Passed unchanged:** teach 23/23, mouse 19/19, game 75/75, feel 39/39,
  soldier 38/38, rusty 21/21, rescue 13/13, jack 23/23. I didn't run
  `test-audio` on C. Nothing in it depends on the map.

**Also to change:**
- `build-level.js`: the data and the sections; the comments name columns
  throughout. Also the checkpoint-count rule (S-1).
- `game.js`: `DESK_LAMP.col`, `GRILLE_COL`, and `BURST_FROM` (200 tiles,
  which still works).
- `room.js`: the landmarks.
- `scorecard-ex.js`: `SECTIONS` and `CHAIR` (the chair-climb kill-gap
  window).
- The scorecard's eight stills, the bots' bands, the rank's time bands, and
  every check that names a column. About 200 numbers across the tests look
  like columns; most are not.

**Rough size:**
- The map and the checks: half a day.
- The room's re-placement and its contrast checks: half a day to a day,
  needing an art eye.
- Re-banding the bots and tests: half a day.
- **About a round of the plan's size.**

**When:**
- **A round of its own, right after round 4,** as the proposal says.
- Not merged into round 4. Round 4 is in progress, and its set pieces (the
  shooting run off the ruler launch, the mouse carrying a key) are tied to
  the desk and the floor. They should be built first, then moved with
  everything else.
- **Before round 5,** which tunes the wind drain against the level's
  length and its flags.

---

## 7. What I would change

1. **Replace the proposal's columns with ones that pass** (§3's C2 is one
   such set):
   - desk +56;
   - pencils 124–133;
   - jack 147;
   - the shelf pair 151–168, with its own right wall;
   - a flag at 118;
   - the squad in today's shape;
   - the last gap kept 4 columns from its jack.
2. **Decide the fifth flag** (S-1) before building.
3. **Don't spread the squad.** It removes the level's middle collapse
   point (S-2).
4. **Write the bots' new bands first,** knowing C will make the person bot
   faster: on touch, today's median of 67.4 s fell to about 44 s.
5. **A smaller option, if the aim is only spacing:** keep today's order and
   spend the 30 columns on air between the things already bunched. That
   would be 6–8 columns:
   - before the shelf pair;
   - between the pair and the squad, with a wall to keep the runway mouse
     where it is;
   - before the lip.

   This keeps the curve, the flags, the room's landmarks and most of the
   tests as they are. It answers the end-third complaint directly. But it
   leaves the first shelves 10 columns from the chair, and it doesn't make
   the desk the mid-level breather. **I didn't build or measure it.**

---

## 8. Verdict

**Layout C is sound in idea, but not buildable from the proposal's numbers.**

**As written, it has two blockers:**
- it puts the runway mouse within 4 tiles of the chair climb;
- it fails six more of the level's checks.

**Corrected (§3), it passes every check but the flag count.**
- It plays in the order the brief wants: pencils, jack, the shelf pair, then
  the desk.
- But it measurably eases the level: the person bot's touch median goes from
  67.4 s to about 44 s, and its collapses gather in the toy box.
- It needs the room's back layer re-placed.

**My recommendation:**
- Go ahead with the corrected C2 (today's squad, 320 columns, five flags),
  as its own round after round 4.
- Write the bots' new bands before building it.
- Ask Fahad whether he would rather have the smaller spacing-only option.
  It meets his words ("spread more evenly") for a fraction of the work.
