# Review: excitement round 5, layout 1, the move

*Independent review, 2026-12-16. Lens: systems and tests. Tree: `ex-r4` plus
the uncommitted round 5 changes (`git diff ex-r4`) and
`scorecard/ex-r5-contact.png`. I changed no project file but this one and
committed nothing. I didn't read `ROUND-STATE.md`. Every measurement ran on
the dev server or on copies in my scratchpad.*

**In short: no blockers and no majors.** Round 5 builds C2 exactly.
- The map is byte-equal to my own C2 reference, built from `ex-r4` with the
  planner's tools.
- Outside comments, the game code differs from that reference only in
  `RANK_FAST`/`RANK_SLOW`.
- The scorecard equals the reference in all 48 runs, every field but the
  rank score.
- The three known misses fail with the reference's figures.
- Every break I made failed the check it should.

**One open item, as for the builder:** the `draw()` band needs a shown pane,
and this session has no window either.

**Three minors** (§8).

---

## 1. Conditions

- **The Browser pane could not be shown:** `show_pane` says the session isn't
  open in any window. So:
  - I played by stepping frames from the console, and took stills by posting
    the canvas to a local receiver;
  - the `draw()` band is not judged (§7).
- **My C2 reference:**
  - `git archive ex-r4` into my scratchpad, then `mk.js` and `sync.js` from
    the planner's tools;
  - the project's `scorecard-ex.js`, `test-challenge.js` and `test-desk.js`
    copied in;
  - served by `serve.js` on 127.0.0.1:8131.
- **The project:** served on the dev server, 8082.
- **Breaks:** made in copies under my scratchpad's `mut/` folder, served on
  8133. I also wrote my own copy of `_tools/sync.js` there.
  - **A trap for whoever comes next:** `_tools/sync.js` has the project
    path built in, so run against a copy it writes into the project. Don't
    run it on a copy.

## 2. The map

**Measured:**
- `node build-level.js --check` on the project:

  ```
  game.js map matches build-level.js
  ok: 320x18 (+28 above), 3 gaps, 2 climbs, 3 shelves, 5 checkpoints
  ```
- `--curve` prints §1's sections: 102 shelf; 116 pencil; 138 jack; 150 the
  jack over the runway; 176 climb; 183 cushion; 192 springboard; 208 the
  desk mouse; 254 two soldiers; 276 the gap the jack fires across; 289 the
  toy box. **It is identical, line for line, to `--curve` on my reference.**
- **The diff guard, project against my reference:**

  | Output | md5, both trees |
  |---|---|
  | `node build-level.js` | f83b7154…ebcbc8 |
  | `node build-level.js --upper` | e694f4c9…7437a1 |

  The figures equal the builder's.
- **`game.js`, project against the reference**
  (`diff --strip-trailing-cr`):
  - five hunks;
  - four of them are comments (the burst, the rug);
  - the fifth is `RANK_FAST, RANK_SLOW = 46, 91`.
  - The map rows, `DESK_LAMP` 221 and `GRILLE_COL` 283 are equal.
  - Every other game file is byte-equal, except `room.js`, which only
    draws.
- **The data block against the plan's column table (read):**
  - every row of §1's tables is in `build-level.js`;
  - the new wall at 167–168, flag 118, and the jack at 286 with its comment
    are there;
  - the five-flag limit reads `> 5` with "two to five are allowed", and its
    comment has the "since layout C" line;
  - `HARD_BEATS` `flag-in-range` is at 276, with 270–271 in its reason.
- **The comments that name a column (read):** each one I checked was
  corrected or marked as history. That covers:
  - the patrol "ended 14 tiles short … since layout C the leg is at col 180";
  - 215, 224, 218–224;
  - the landing at 235–236 and its 236–240 range;
  - `PAIR_REACH` 16 / 62;
  - `CHECK_SPACING` 63 / 74. These are 55 → 118 → 192, which I checked by
    hand.

## 3. Leftover numbers from the old layout

**Read.** I grepped every `.js` file in the project and in `_tools/` for:
- `N * TILE` with N from 120 to 305;
- "col N" and "cols N";
- bare `tileAt(N…`, `standAt`, `x/col = N`;
- every old column in §1's "Was" columns.

`README.md` and `EXCITEMENT-SESSION-PROMPT.md` were checked too.

**What is left, all of it classified correctly:**
- **`BURST_FROM = 200 * TILE` and `LATER = 200 * TILE`:** kept. They pick 257,
  263 and 305, measured below.
- **`test-room.js:321`:** the rug's fringe at 65/156. This is `RUG`, which
  stays where it is.
- **`test-room.js:225` and `room.js:162`:** "cols 194-204". This is history,
  and it says so.
- **`test-game.js:950` and `:1005`:** "col 250", "col 302". This is round 2's
  bot history.
- **The hints:** each one reads the map or the player's state. None names a
  column.
- **`HX.SPOTS`, in `_tools/harness.js` and the session prompt:**
  `[184,-6] [206,-20] [121,0] [305,0]`, as the plan says. The tag range
  reads `ex-r0` to `ex-r13`.
- **`room.js`:**
  - the bed is at `Q(252)`, the slipper at `S(266)` and the shoebox at
    `S(236)`;
  - the second socket is at `P(140)`;
  - the far corner follows `wallW`;
  - the other `P/Q/S` calls are all on the unmoved stretch, at 4, 13, 58, 80
    and 92.

**One comment reads half-true (N2):** in `game.js` at line 472, the burst
block still opens "from the jacks on, a soldier's wind-up pays out twice".

## 4. The suites

**Measured:** all twelve, twice, in one freshly loaded page on the dev
server, in the session prompt's order, with its `__suite`. Each pass was
**374/377**, and the two passes were identical:

| Suite | Pass 1 | Pass 2 |
|---|---|---|
| teach | 23/23 | 23/23 |
| desk | 23/23 | 23/23 |
| room | 15/15 | 15/15 |
| mouse | 19/19 | 19/19 |
| challenge | **30/33** | **30/33** |
| game | 75/75 | 75/75 |
| feel | 39/39 | 39/39 |
| soldier | 38/38 | 38/38 |
| rusty | 21/21 | 21/21 |
| rescue | 13/13 | 13/13 |
| jack | 23/23 | 23/23 |
| audio | 55/55 | 55/55 |

`test-audio` finished in the hidden pane, slowly: each pass took well over
ten minutes. I also ran the first eleven again in a second fresh page, and
they gave the same results.

**The three failures are the known misses,** with their known-miss wording.
They fail with exactly the reference's figures, which are also the plan's:
- `[sprayer]`: "2/6 collapsed";
- `[rank]` careful-and-sprayer: "careful 100.0A ×6; sprayer 77.5B 77.5B
  77.5B 30.0D 77.5B 38.5D";
- `[toggle]`: "planted: collapses 0, 375 wind to toys, 129.9s; aim=free:
  collapses 13, 1450, 290.0s".

**The other `test-challenge` checks are untouched by the move:**
- `[burst]` passes with "bursting soldiers at cols 257 263 305";
- the stepped `[dodge]` and the dodge sweep pass (both squad soldiers
  found);
- `[readable]` passes.

## 5. Every new or moved check, broken on purpose

I made seven breaks. Six of them differ from the builder's, and one
repeats the builder's break 2 as a cross-check.

| Break | What failed | Verdict |
|---|---|---|
| **New rule:** the gap's jack to col 289 (7 past the lip, one over the band) | `--check`: only "no jack stands 1-6 columns past the last gap's far lip (col 282)" | fails as it should, at the band's edge |
| **New rule:** the gap three left (277–279), the builder's break 2, repeated | the new rule (lip 279), the lip mouse floating at 277, `raised-before-gap` @ 271 | matches the builder exactly |
| **`test-desk` camera check:** landing flag to col 234, short of where he lands | `test-desk` 22/23: only the camera check ("front edge at col 235.6 (the landing's flag at 234…)") | the "short of its flag" half bites (the builder broke the "clear of toys" half) |
| **Stepped `[dodge]`:** the last gap moved to 277–279 in `game.js`'s map only | `test-challenge` 32/33: only `[dodge]`, "tiles as expected false" | the precondition pins the +15 set-up |
| **`[burst]` the other way:** `BURST_FROM` 100 tiles, so the shelf soldier bursts too | `[burst]`: "bursting soldiers at cols 110 257 263 305"; the three known misses at the reference's figures | fails as it should |
| **The stopgap socket removed** | `test-room` 14/15: coverage, "longest bare run 784px from camera x 2240 (col 125)" | exactly the plan's figure: the socket carries the check |
| **`DESK_LAMP.col` back to 165** | `test-room` 14/15: "no lamp on a desk"; `test-desk` 23/23 | the lamp's column is guarded |

One side observation from the gap-left copy: `[sprayer]`, `[rank]` and
`[toggle]` all **pass** there (32/33, with `[dodge]` the only failure). The
known misses really do hang on the stretch between the shelves and the
squad, as the plan says.

## 6. The scorecard, against the reference

**Measured.**
- `EX.start()` ran on the project and on my reference, each in a freshly
  loaded page: four bots, six seeds, both cameras.
- For each run I took a SHA-1 of every field but `score` and `rank`.
- **All 48 runs are equal** (walker, sprayer, careful and person, ×6, ×2
  cameras).
- **The rank scores move only by the time bands,** exactly as the builder
  logged:
  - careful: 99.77 → 100.00 A;
  - desktop person seed 2: 39.77 D → 40.32 C, the one letter that moves;
  - touch sprayer: 57.70 → 58.26 C.
  - Both person medians are unchanged.

**The project's table, against `LAYOUT-REWORK-PLAN.md` §3's C2 column**
(desktop / touch):

| Measure | Measured | §3 |
|---|---|---|
| Person collapses | 6 (296 296 297 299 317 317) / 4 (293 294 294 317) | same |
| Sections; window | 1; 67% / 1; 75% | same |
| Person median | 60.0 C / 75.0 B | same |
| Near-misses, pooled | 20/41 / 15/35 | same |
| Decisions; fewest | 5.1; 2 / 5.7; 1 | same |
| Fewest window's columns (new print) | 139–187 ×6 / 139–191 ×6 | — |
| Sprayer with a collapse | 2/6 / 6/6 | same |
| Toy on camera | 54% / 61% | same |
| Fire held, careful; person | 13%; 3–5% / 12%; 3–6% | same |
| Shots at careful | 2 / 4 | same |
| Kill gap spanning the climb; not | 11.4; 5.7 / 11.4; 5.2 s | same |
| Careful time | 45.4 / 43.9 s | same |
| Kills in 30 s; sprayer's toys | 8; 7–9 / 8; 6 | same |
| L1 share; sections hurt | 61%; 4–6 of 11 / 67%; 4–6 of 11 | same |
| Clears: walker, careful, person | 0, 6, 6 of 6 | same |
| Declined dodges, careful | 277 ×6 / none | same |
| Collapse to control | 1.10 s | — |

**So the met list and the layout-shift list in the plan stand as written.**

## 7. Played, and the `draw()` band

**Played (stepped frames, opinion, with measurements where marked).**
I took ten stills along the moved stretch, at cols 118, 126, 141, 156, 172,
222 (desk top), 237, 250, 274 and 292, and read the builder's contact sheet.

- **The pencils, the jack and the runway pair:** they read as one floor
  stretch. The runway mouse's new wall at 167–168 is drawn as alphabet
  blocks, like the other pens, so it reads as a pen. The chair's book pile
  follows four tiles on.
- **The desk lamp at 221:** right. It stands at the desk's far end over the
  desk mouse, with the glass and the book pile left of it. That is the same
  relation it had at 165 to the desk ending at 168. Its shade is whole in
  the desk still. `test-room`'s lamp check guards it (§5).
- **The shoebox at 236:** sensible, and better placed than before. Its own
  comment says "where you come down off the desk". At 196 it stood 16
  columns past the old drop; now it sits right behind where he lands, with
  flag 238 in front of it. The white flag reads against its blue.
- **The bed from `Q(252)`:** it starts at the squad's left wall and runs over
  the squad into the arena. The slipper sits under it, by the second
  soldier. `[readable]` passes at every toy spot.
- **The second socket:** it reads as a socket over the pencils, but it is
  plainly a copy of the first one. Fine as round 7's stopgap.
- **The grille at 283:** it sits by the last gap as before.
- **The far corner:** it ends the room at 320, on the toy-box still.

**One unfair spot, measured, and it comes from C2, not the builder: flag 118
is in the shelf soldier's reach, behind you.**
- Toys keep their state across a collapse (`respawn()` resets only the
  pencils and the bullets). So a player who ran past the shelf soldier
  (col 110, row 10) and collapsed before the desk respawns at 118 with
  that soldier 8 columns behind him, facing away.
- **Measured:** only that soldier alive, a real `respawn()` at flag 118, then
  5 s standing still: 1 shot and 1 hit (wind 100 → 75). Running on at once:
  no hit.
- **The same at 121:** no shot in 5 s.
- The map's `flag-in-range` rule can't see this: it only looks at the pair
  past a flag.
- §1 already allows 118–121 and measured the same scorecard at both, so this
  is round 6's lever 5 (M3, below).

**`draw()`: not judged, an open item.**
- The pane can't be shown, so the band ("p95 at the eight spots in a shown
  pane") can't be measured here, on either tree.
- I didn't repeat the builder's hidden-pane table. Their own figures show
  hidden-pane noise as large as any difference.
- **Read:** the only drawing changes are these:
  - the room's second socket, in the pre-rendered room canvas, so drawn
    once and not per frame;
  - the lamp's and the grille's columns;
  - the bed, slipper and shoebox at new columns.

  None of them adds per-frame work. I'd expect the band to hold, but the
  plan asks for it measured.

## 8. Findings

### Blockers

None.

### Majors

None.

### Minors

**M1. The new rule doesn't check the jack's row.** *Read.*
- "A gap the jack fires across" accepts any `s` 1–6 columns past the far
  lip, on any row.
- A jack on a shelf or in the bookcase in that band would satisfy it, but
  such a jack doesn't fire across the gap at floor height.
- **Fix:** filter `t[1] === 14` (on the floor), and break it once by moving
  the jack to row 12 on a block.

**M2. The `draw()` band is still open.** *Read (no window).*
- **Fix:** the next session that has a window loads `ex-r4` and round 5 in
  turn in one page, at the twin spots, as the plan says, and logs the
  table.
- Don't hold the `ex-r5` tag on it: nothing in the diff adds per-frame
  drawing (§7).

**M3. Flag 118 respawns you inside the shelf soldier's reach, behind
you.** *Measured* (1 hit in 5 s standing; none at 121). This is C2's
column, not the builder's error.
- **Fix, for round 6's lever 5:** move the flag to 121, which §1 says gives
  the same scorecard. Re-measure it.
- Also consider a `flag-in-range` twin that looks behind the flag, at toys
  with a clear line to it: a toy within `AIM_RANGE` that can see the flag
  fails it. Break it with the flag at 118.

### Nits

**N1. `RANK_FAST`/`RANK_SLOW` move one letter.**
- Desktop person seed 2 goes from D to C. That decides no check, and the
  median is unchanged.
- The plan's "(it doesn't decide any check)" holds, but the round log
  should keep saying a letter moved, as the builder's log does.

**N2. The burst comment still opens "from the jacks on".** It is in
`game.js` at line 472.
- Since layout C the jacks come before the chair, and the burst starts past
  the desk.
- **Fix:** "past the desk, a soldier's wind-up pays out twice". The
  sentence the builder added below it already says so.

**N3. `_tools/sync.js` has the project path built in.**
- It is not wrong, but anyone who runs it against a scratch copy writes the
  copy's map into the project's `game.js`.
- **Fix:** take the root as an argument, as the planner's `sync.js` does.

## 9. Verdict

**Ready to commit as `ex-r5`.**
- The map, the reference, the scorecard and the known misses all reproduce
  exactly.
- Every moved check still tests what it was written for, and fails when
  broken.
- I found no leftover column from the old layout.

**Before the tag (optional, five minutes):** N2's comment wording and N3.

**Carried, not blocking:**
- M1, the row filter, can go in at the start of round 6 with its break.
- M2 waits for a session with a window.
- M3 goes to round 6's flag lever.
