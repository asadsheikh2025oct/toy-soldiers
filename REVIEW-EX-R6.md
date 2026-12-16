# Review: excitement round 6, layout 2, the spread pass

*Independent review, 2026-12-16. Lens: new player. Tree: `ex-r5` plus the
uncommitted round 6 changes (`git diff ex-r5`) and
`scorecard/ex-r6-contact.png`. I changed no project file but this one and
committed nothing. I didn't read `ROUND-STATE.md`. Every measurement ran on
the dev server or on copies in my scratchpad.*

**In short: no blockers. Two majors, both about what Fahad will read at the
pause, not about the tree.**
- **The tree is right.** It carries none of the reverted levers. Its game
  code differs from `ex-r5` only by flag 118 → 121 and the gap rule's floor
  row. It plays as round 5 does, bit for bit: all 48 scorecard runs hash
  equal.
- **The levers were measured honestly.** I rebuilt the desk key, both tuned
  waves and A5's gate in my own copies. Each gave the builder's figures, to
  the decimal.
- **M1. The key's three misses are really two.** The "sprayer ranks worse"
  is the sprayer scoring *lower*, which is what its check asks for. And the
  person bot's "D" comes from the same six runs as the scorecard's "40.6 C":
  the two tools take the median differently. Fahad should get both facts.
- **M2. A3's two named candidates were never tried.** The plan names them
  for exactly this case, a short count. The round didn't overrun, and the
  builder didn't ask.
- **Minors:** nothing guards flag 121, so moving it back to 118 passes every
  check; flag 55's pause note names the wrong cause; the waves' patch sits
  in an untracked folder. Plus some nits.

**Verdict: ready to commit as `ex-r6`** once M1's wording is fixed in the
log and the report. M2 is the coordinator's call: run the two candidates
first, or rule them out in writing.

---

## 1. Conditions

- **The Browser pane could not be shown:** `show_pane` says this session
  isn't open in any window. So:
  - I played by stepping frames from the console, and took stills by
    posting the canvas to a local receiver;
  - the `draw()` band is not judged (§7).
- **My copies** are in my scratchpad, each served as the site's root on
  127.0.0.1, each run in a freshly loaded page:
  - `r5`: `git archive ex-r5`;
  - `key`: `r5` with only `[213, -18, 'k']` removed from `THINGS`, synced
    with `_tools/sync.js`. `--check` passes. The map differs from `r5`
    only in upper row 18;
  - `w2` and `w3`: `r5` with the builder's `_tools/wave-r6.js`, the
    runway wave (`163:158`) and the squad's wave (`263:257`), each at its
    tuned 160 px;
  - `head`: the project's working files;
  - `mut`: `head` with A5's soldier `[211, -18, 't']`, synced;
  - `bm/*`: `build-level.js` breaks (§5).
- **The project** was also served on the dev server, for play.
- **A trap I fell into once, for whoever comes next:** on `ex-r5`, flag 192
  and the key share one source line, `[192, -14, 'C'], [213, -18, 'k'],`.
  Deleting the line to remove the key also removes the flag, and
  `--check` then fails "120 tiles between checkpoints". Remove the key's
  tuple only.

## 2. The tree carries none of the reverted levers

**Measured and read.**
- `git diff ex-r5` on code touches only `build-level.js` and `game.js`:
  - flag 118 → 121, in `THINGS` and in `game.js`'s floor row;
  - its comment and `CHECK_SPACING`'s comment (66 and 71: right);
  - the gap rule's floor row (M1 of review 5), with its comment;
  - the burst comment (N2);
  - the A3 count and its floor.
- `[213, -18, 'k']` is still in `THINGS`. No `WAVES`, `asleep` or `WAKE_`
  anywhere in `game.js`. No soldier at 211. `BURST_FROM` is unchanged.
- `node build-level.js --check`: ok, 320×18 (+28 above), 3 gaps, 2 climbs,
  3 shelves, 5 checkpoints. `game.js`'s map matches. Against `ex-r5`'s
  build the map differs in one row, the floor row, by the flag.
- **The round's bands are as written before building:** the plan's diff
  only adds lines; no band row was edited.

## 3. The levers, reproduced

All on my copies, both cameras, six seeds, freshly loaded
(desktop / touch).

| Copy | Person collapses; sections; window | Median | Person fire held per seed, desktop | Other |
|---|---|---|---|---|
| `r5` | 6; 1; 67% / 4; 1; 75% | 60.0 C / 75.0 B | 3.5 **2.6** 3.8 4.6 3.4 5.1 | the reference, as round 5's review |
| `head` | **every one of the 48 runs hashes equal to `r5`** | | | |
| `key` | 19; 3; 37% / 16; 3; 50% | 40.6 C / 47.1 C | 3.8 **2.3 2.7 2.8** 4.0 4.5 | sprayer desktop 27.5 D / 32.5 D on seeds 4 and 6; touch 68.3 C ×6 (was 58.3 C) |
| `w2` (runway, 160 px) | 6; 1; 67% / 4; 1; 75% | 60.0 C / 75.0 B | as `r5` | careful kills in the air **3** / 5; declined dodges at 151 ×6 / 152 ×6 |
| `w3` (squad, 160 px) | 11; 1; 64% / 16; 1; 75% | 48.3 C / 54.8 C | 3.7 2.4 **2.3** 4.3 3.3 4.9 (touch 2.2 lowest) | sprayer 6/6 on both cameras |

- **Collapse columns** match the log, column for column, on all four.
- **The key's challenge suite**, in its own fresh page: 29/33, the fourth
  failure `[rank]` "person 40.6C 31.9D 53.1C 35.0D 21.3D 41.6C (median
  37.8, D)". `[sprayer]` 2/6 and `[toggle]` (planted 0, 375, 129.9 s; free
  13, 1450, 290.0 s) are the reference's figures exactly.
- **A5's gate**, the `mut` copy's challenge suite: `[readable]` "col 211
  0.000-0.000: winding 80+, march or stand 103 FAILS", as logged. The map's
  rules pass with the soldier there; it fails only at the gate.
- **The keep-rule verdicts follow from the figures,** with one exception in
  wording, M1 below:
  - the runway wave moves nothing toward the headline (point 2) and drops
    careful kills in the air to 3 (point 3);
  - the squad's wave actually lowers the desktop window, 67% → 64%, so it
    passes point 2 there. It fails on point 3 only (fire held 2.3% / 2.2%),
    which is what the log says;
  - I didn't rebuild the waves' first, untuned builds. The budget rule
    makes the tuned build the one measured for the verdict.
- **The waves were built to the spec, read:** asleep through `sealed()`
  (no target, no touch, glancing bullets, the music doesn't count it), a
  wake only on screen, the tell a 3 px hop in whole pixels. No bot code
  changed, so the plan's bot rule holds through `aimTarget()`.

## 4. A3, counted

**Is it the plan's intent?** *Read, opinion.*
- The plan asks to "count it, with every other place that has two live toys
  on two heights at once", band ≥ 4. A static count off the map, toys in
  reach of each other on rows two or more apart, is a fair reading. The
  planner's sight line is a reasonable addition: the floor mouse at 94
  can't see the shelf soldier at 110 through the wall at 100–101, so that
  isn't crossfire.
- **But the plan also says what to do when the count is short:** "A3's other
  candidates, if the count is short: the shelves with the run-down toy; the
  lip with the bookcase, as long as no arena toy moves". The overrun order
  makes the A3 count the last thing to give way. The round didn't overrun.
  The builder wrote "the round has no lever for that, so they were not
  tried". The plan's own sentence is that lever. That's M2.

**Is it built correctly?** *Read and measured.*
- `build-level.js`'s `solid` is the same tile set as the game's
  `solidTile` (`#BzKDcg`), so `sees()` is `clearShot` with tile lookups.
- `--curve` prints "two heights at once (A3): 1 place - toys at cols 147,
  158, 163".

**Was it broken on purpose properly?** *Measured, in my own copies.*

| Break | `--check` | A3 line |
|---|---|---|
| the shelf jack 158 put on the floor | fails only "0 places with toys on two heights at once (A3); the map held 1 at excitement round 6" | 0 places |
| the shelf jack 158 taken away | the same, only | 0 places |
| the wall at 100–101 taken away | fails, on four other rules ("r" at 94 can see the pencils) | 2 places: 94, 110; 147, 158, 163 |
| the sight line deleted from `sees()` (code) | **ok** | 2 places |

- The floor bites, both ways it should.
- **The sight line itself is unguarded** (nit N2): delete it and nothing
  fails, because a floor can't see over-counting. The builder's wall break
  shows the count move, but `--check` fails there on other rules.

## 5. The two new rules, broken

*Measured, in copies of the project's `build-level.js`.*

**The gap rule's floor row (review 5's M1): it bites.**

| Break | New filter | Old filter |
|---|---|---|
| the jack at 286 moved to row 12, on a two-row block at 286 | fails only "no jack stands on the floor 1-6 columns past the last gap's far lip (col 282)" | ok (the jack accepted) |
| the jack at row 12 with nothing under it | fails "floating" and the floor rule, exactly two | fails "floating" only |

**The flag at 121: there is no rule, so it can't fail.**
- Flag 121 → 118 and → 119: `--check` ok, the A3 line unchanged. No suite
  names the flag's column (searched: no test file mentions 118 or 121).
- **So a later edit can put the flag back at 118** and every check stays
  green. That's minor m1. The coordinator ruled out a rule over every flag
  (flag 55 would fail it). A probe pinned to this flag alone doesn't cross
  that ruling.

**The respawn probe, reproduced** (*measured*: only the toys behind the
flag alive, a real `respawn()`, 5 s standing):

| Tree | 55 | 118 / 121 | 192, 238, 268 |
|---|---|---|---|
| `r5` | 2 hits, wind 50 | **118: 1 hit, wind 75** (a shot from col 111) | none, 100 |
| `head` | wind 50 | **121: none, 100** | none, 100 |

- **Played** (*measured*, stepped frames, the dev server): from col 112 run
  right through flag 121 with every toy alive. The shelf soldier hits him
  on the way, wind 75. Collapse at 123, respawn at 121 after 1.10 s, stand
  5 s: no hit, the shelf soldier alive above and behind.
- **Opinion, new player:** the respawn reads well. The flag stands under the
  hero three columns short of the first pencil. The shelf soldier is in view
  above-left but has no line to him. The pencils lie ahead with room to
  start the jump.
- **Flag 55 is not "a shot from behind"** (minor m2). On `r5`, the duct
  soldier's shot is fired *from col 55*, point blank, 3.7 s after the
  respawn. Then at 4.6 s he walks into the hero for a second 25 with no
  shot. His patrol runs through the flag itself. The pause note says "1
  shot, wind 100 to 50", which hides the contact hit and the real cause.

## 6. The suites and the scorecard

**The suites, twice in one fresh page (`head`), in the prompt's order.**
*Measured.*
- **374/377 on both passes,** and the failure text is identical between
  them, word for word.
- Per suite: teach 23, desk 23, room 15, mouse 19, challenge 30/33,
  game 75, feel 39, soldier 38, rusty 21, rescue 13, jack 23, audio 55.
- **The three misses are the known ones, at the reference's figures:**
  - `[sprayer]` 2/6;
  - `[rank]`: careful 100.0 A ×6; sprayer 77.5 B ×4, 30.0 D and 38.5 D;
  - `[toggle]`: planted 0 collapses, 375 wind, 129.9 s; free 13, 1450,
    290.0 s.
- About 15 minutes for both passes in the hidden pane (the audio and mouse
  suites wait on timers).

**The scorecard, both cameras.** *Measured.*
- `head` against `r5`: all 48 runs (walker, sprayer, careful, person × six
  seeds × two cameras) hash equal, every field, score and rank included.
  Equal to round 5 apart from the flag, which no bot's run reaches the
  moment it would matter (no collapse falls between 118 and 121).
- The table reproduces round 5's: 6 (296 296 297 299 317 317) / 4 (293 294
  294 317); 1; 67% / 75%; 60.0 C / 75.0 B; careful 45.4 / 43.9 s; toy on
  camera 54% / 61%; kills in the air 4 / 6; sprayer 2/6 / 6/6.

**The eight stills.** *Measured.* I compared `ex-r6-contact.png` with
`ex-r5-contact.png`, pixel by pixel, cell by cell:
- they differ in cell 3 (the shelves, 166 px) and cell 6 (the pencils,
  145 px): the flag, and nothing else;
- plus 11–13 px in cell 7, the toy box. That is noise. Two sheets I made in
  one page on `r5` differ by 9 px in the same cell.

## 7. The `draw()` band

**Not measured:** the pane can't be shown in this session either. The tree's
drawing differs from `ex-r5` only by the flag's column, so nothing adds
per-frame work (*read*). It stays open, as review 5's M2. It is now three
rounds old, and round 7's own band is "`draw()` p95 at the eight spots, as
round 5's band", a band nobody has yet measured. See m4.

## 8. Findings

### Blockers

None.

### Majors

**M1. The key's misses, as written for Fahad, are partly wrong.**
*Measured.* This doesn't reopen the ruling: the key stays reverted, and goes
to Fahad first at the pause. It corrects what he'll be told.
- **"The sprayer ranks worse" is not a miss.** The check is "the sprayer
  never ranks above a C". With the key, the sprayer's two D runs fall,
  30.0 → 27.5 and 38.5 → 32.5. That is *toward* the check, not away from
  it. The four 77.5 B runs that make the check fail are unchanged. On
  touch, the sprayer rises 58.3 → 68.3, still a C. By keep point 3
  ("fail no worse than the reference"), `[rank]`'s sprayer clause is no
  worse.
- **"The person bot ranks D in the suite" is the same six runs as the
  scorecard's "40.6 C".** The desktop person runs score 40.6, 31.9, 53.1,
  35.0, 21.3 and 41.6.
  - The scorecard takes the upper-middle value: 40.6, a C.
  - The suite averages the two middle values: 37.8, a D.
  - The log's "on the suite's seeds" reads as if they were different runs.
    The D is real, since the suite is the gate. But Fahad should know it
    is 2.2 points under the C line, on a median that the scorecard
    rounds the other way.
- **Fire held: one seed under 3% read at whole percent, but three under
  3.0 at one decimal** (2.3, 2.7, 2.8, against `r5`'s one at 2.6). The
  rounding doesn't change the verdict. "A 1-point dip on one seed" still
  understates how close the key sits to the line.
- **Fix:** in the round log's key line, the report's key bullet and the
  pause's `FOR-FAHAD.md` item, say:
  - **two misses, not three:** person fire held (2.3% on desktop seed 2;
    3 of 6 desktop seeds under 3.0 at one decimal), and the suite's
    person rank, D at 37.8 (the scorecard's median of the same runs reads
    40.6 C);
  - and that the sprayer scores *lower* with the key, which its check
    wants.

**M2. A3's named candidates were not tried, and the count missed by 3.**
*Read.*
- The plan names two candidates "if the count is short": the shelves with
  the run-down toy, and the lip with the bookcase (no arena toy moved).
  The overrun order puts the A3 count last to give way. The round didn't
  overrun: none of the levers spent its budget on time.
- The builder asked the planner three questions about A3, but not this one.
  The log gives "the round has no lever for that" as the reason, which the
  plan's own text contradicts.
- **Each try is cheap:** a placement, `--check`, a 5-second scorecard on
  both cameras, the suites. Each would go through the keep rule like any
  lever.
- **Watch one interaction:** review 5's M1 floor row now forbids raising the
  lip jack (286) off the floor. So the lip-and-bookcase candidate has to
  come from another toy.
- **Fix, the coordinator's call:**
  - either run both candidates under the keep rule before the tag, and log
    them like the other levers;
  - or rule in writing that they are out of round 6, and carry the A3 miss
    to the pause with that ruling beside it.

### Minors

**m1. Nothing guards the flag at 121.** *Measured:* flag 118 or 119 passes
`--check` and names no suite.
- **Fix:** a probe pinned to this flag alone, in `test-game.js` or
  `test-challenge.js`. Respawn at flag 2 with only the toys behind it
  alive, stand 5 s, expect no wind lost. Break it with the flag at 118
  (1 hit, wind 75).
- It is not a rule over every flag, so it stays inside the coordinator's
  ruling, and flag 55 stays a note.

**m2. Flag 55's pause note names the wrong cause.** *Measured.*
- The duct soldier fires from col 55, at the flag, then walks into the
  hero: 25 to the shot, 25 to the contact. His patrol crosses the flag.
- "In the duct soldier's reach behind you, 1 shot" points a later fix at
  the wrong thing: the flag's column, not the patrol.
- **Fix:** in the log's respawn note and the report's parking-lot line,
  write "the duct soldier patrols through flag 55: a point-blank shot and a
  contact hit in 5 s standing".

**m3. The waves' patch is cited as `_tools/wave-r6.js`, which
`.git/info/exclude` keeps out of the commit.** *Read.*
- The same goes for review 5's N3 fix to `_tools/sync.js`: it isn't in any
  commit either.
- **Fix:** either say "local only, not committed" where they're cited, or
  copy the patch into the shared notes folder and cite that.

**m4. `draw()` has gone unmeasured for three rounds, and round 7's band
leans on it.** *Read.*
- **Fix:** before round 7 starts, the coordinator either gets a session with
  a shown pane to measure `ex-r4`, `ex-r5` and this tree in one page, or
  rewrites round 7's band to compare against this tree measured in round
  7's own pane.

### Nits

- **N1.** `build-level.js` still opens the flag's comment with "Columns
  118-121 make sensible respawns", then says 118 and 119 take a shot. Make
  it "120-121".
- **N2.** A3's sight line has no check that fails without it (§4). If
  wanted: pin the place list (`147, 158, 163`), not just the floor of 1.
- **N3.** In the log's A3 paragraph, "The plan's other A3 candidates ..." is
  run into the last break's list item. It should be its own paragraph.
- **N4.** The round 6 log doesn't yet name round 6's reviewer's id. Round 7's
  question route looks for it there. The coordinator adds it.
- **N5.** At the tag: `LEVEL2-PLAN.md` is modified in the working tree, and
  `REVIEW-L2-*`, `NEXT-SESSION-PROMPT.md` and `EXCITEMENT-SESSION-PROMPT.md`
  are untracked. Stage by name, as round 5 did.

## 9. Does the log serve Fahad's decision and round 7?

- **The key:** both tables are there, the copy is one line, and the
  ruling's path is clear. With M1's corrections, Fahad gets a fair choice:
  "the spread back (3 sections, 37% / 50%) at the cost of a level the
  person bot finds a notch too hard: fire held just under 3% on a few
  seeds, and a median 2 points under C".
- **The headline miss** is stated plainly, with the reason (no lever kept).
- **Round 7:**
  - "every play measure as round 6 final, run for run" is well defined,
    since round 6 final is round 5's, hash for hash;
  - there are no new toy spots for the contrast checks;
  - the contact sheet differs only by the flag;
  - what round 7 lacks is the `draw()` baseline (m4) and the reviewer's id
    (N4).

## 10. Verdict

**Ready to commit as `ex-r6`, after M1's wording fix** (log, report and the
pause item).
- **M2** is for the coordinator to settle before the tag: run the two A3
  candidates, or rule them out in writing.
- **m1 to m3** are five-minute fixes that are better made now.
- **m4** has to be settled before round 7 starts.
