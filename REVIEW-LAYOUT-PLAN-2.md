# Review 2 of the layout rework plan (LAYOUT-REWORK-PLAN.md)

*An independent review, written 2026-12-16, of the plan as revised after
review 1. It is the second of two reviews before anything is built. It does
not reopen layout C, the hard rules, the desk mouse, music B, the guards
staying awake, or the chair climb staying free of toys.*

**What I read:**
- the plan, and `REVIEW-LAYOUT-PLAN-1.md`, checking each finding against the
  revised text;
- `REVIEW-LAYOUT-C.md`, `LAYOUT-PROPOSAL.md`, `EXCITEMENT-ROUNDS-PLAN.md`
  (round 3's waves especially), `REVIEW-EX-R4.md`, and round 3's table in
  `EXCITEMENT-REPORT.md`;
- `build-level.js`, `scorecard-ex.js`, `test-challenge.js` (the frozen dodge
  rule and its stepped check), `room.js`, the column-tied parts of `game.js`,
  and every test file;
- `EXCITEMENT-SESSION-PROMPT.md` from "Hard rules" to "Known traps", and its
  Appendix B (`HX.SPOTS`);
- the planner's notes and tools in the notes folder.

**How I measured.** Everything ran in my own scratchpad, from
`git archive ex-r4` (61c31b8). I wrote no project file except this one and
committed nothing.
- **Copies:**
  - `today`: `ex-r4` as committed;
  - `c2`: `ex-r4` with the planner's `c2data.js`, spliced by `mk.js`, synced
    by `sync.js`, with the scorecard cut to the plan's 11 sections and
    `CHAIR` [176, 236];
  - `c2r5`: `c2` plus the rest of round 5 as written: the bed `Q(252)`, the
    slipper `S(266)`, the shoebox `S(236)`, a second socket at `P(140)`, and
    `RANK_FAST` / `RANK_SLOW` 46 / 91;
  - `c2r5t`: `c2r5` with round 5's listed test edits (`[burst]` `which`
    '257 263 305', the squad's range 250–270), plus the `[dodge]` columns of
    M3 moved by +15;
  - levers, each `c2` with one data change: `a5` (the book-pile soldier,
    col 211, row −18), `nokey` (no key at 213), `chairkey` (the key moved
    from 213 to the chair cushion, col 186, row −3).
- **Checks:** `node build-level.js --check` and `--curve` on each copy.
- **Bots:** `EX.start()` (four bots, seeds 1–6, both cameras), each copy in a
  freshly loaded page, served from the scratchpad on 127.0.0.1.
- **Suites:** each in its own freshly loaded frame of the copy.
- **`draw()` cost:** `HX.cost()`'s loop at the old and new spots.

**How each finding was judged:** *measured*, *read*, or *opinion*.

---

## What I confirm (measured)

- **`--check` passes on C2,** with five flags allowed. The `--curve` order
  is the plan's (102, 116, 138, 150, 176, 183, 192, 208, 254, 276, 289).
- **Today's map on `ex-r4` reproduces round 4's figures** run for run: 10 /
  14 collapses, 2 sections at 40% / 50%, 60.0 C / 51.0 C, careful 44.4 /
  43.0 s.
- **The C2 reference is exactly §3's table,** on every row I compared:
  - 6 / 4 collapses (296 ×2, 297, 299, 317 ×2 / 293, 294 ×2, 317);
  - 1 section, 67% / 75%;
  - 60.0 C / 75.0 B;
  - near-misses 20/41 and 15/35;
  - sprayer 2/6 / 6/6;
  - toy on camera 54% / 61%;
  - fewest decisions 2 / 1;
  - kill gap 11.4 s;
  - careful 45.4 / 43.9 s;
  - L1 61% / 67%;
  - declined dodges at 277 ×6 on desktop, none on touch.
- **A5 reproduces §3 exactly:** 4 collapses at 209 (100%) / 17 in 2 sections
  (53%), 55.1 C / 45.0 C, careful touch time to 51.2 s, touch L1 to 72%.
- **Round 5's room landmarks work.** On C2 without the second socket,
  `test-room` coverage fails: the same "784 px from col 125" as the layout
  review. With the socket at `P(140)`, `test-room` passes 15/15, and the bed,
  the slipper and the shoebox break nothing.
- **These suites pass unchanged on `c2r5`:** teach 23, room 15, mouse 19,
  game 75, feel 39, soldier 38, rusty 21, rescue 13, jack 23. `test-audio` did
  not finish in the hidden pane, and nothing in it reads the map.

**Review 1's findings, checked against the revised plan:**

| Review 1 | Fixed? |
|---|---|
| B1: re-measure on `ex-r4` | **Yes.** The reference is measured, and it reproduces. |
| S1: the jack-gap rule keyed to the gap | **Yes,** with two breaks. "Far lip" needs defining (m5). |
| S2: A7 can't fit the landing | **Yes:** parked, with the reason. |
| S3: the arena off A3's list | **Yes.** |
| S4: column-tied numbers | **Mostly.** The rug, the spots, the bed and the shoebox are in. **Missed:** the stepped `[dodge]` check's columns (M3), and three suite checks that fail on the layout (B1). |
| S5: a guard against "easier" | **Yes, but** the reference already fails both guards, and there is no rule for which levers are kept (B2). |
| S6: the lever order | **Partly.** Flags are now last, and the desk is decided as a site. The waves come first, though both failed bands that are still in force (M4). |
| S7: round 6's size | **Yes:** A7 is out, and the overrun order is written. |
| S8: the question route | **Yes,** apart from two session ids and the tools' path (M6). |
| N1–N5 | **Yes.** N2's new claim is wrong (m1). |

---

## Findings

### Blockers

**B1. Round 5 can't pass its own proof. On the reference, three
`test-challenge` checks fail, and the plan lists none of them.**
*Measured.*

On `c2r5t` (round 5 as written, with its listed test edits and M3's),
`test-challenge` passes 30 of 33. On `today` it passes 33 of 33. The three
that fail:

| Check | On C2 |
|---|---|
| `[sprayer]` "collapses on most seeds" | 2/6 collapsed |
| `[rank]` "every careful run is an A, and the sprayer never ranks above a C" | careful all A (100.0); **the sprayer 77.5 B on four seeds** |
| `[toggle]` "planted aim costs the sprayer more wind to the toys than aim=free (seeds 1–3)" | planted 375 wind, 0 collapses; aim=free **1450 wind, 13 collapses** |

**Why it blocks:**
- All three follow from the sprayer's 2/6 on desktop. The plan routes that
  figure to round 6 and round 9 in its scorecard table, but not in the
  suites.
- Round 5's band is "the scorecard equals the reference, run for run", so
  the builder can't change play to fix them.
- A suite check can't be re-banded either.
- Yet the proof asks for "the twelve suites … all passing". The builder is
  stuck, or will quietly edit three checks.

**`[toggle]` is more than a number.** Under C2, the default planted aim
costs the sprayer a quarter of the wind that free aim does. Today it is the
other way round. The switch still works, but what it is for has reversed at
the level's scale. Switches are on §5.3's list for Fahad.

**Change:**
- In round 5, name the three as **known misses caused by the layout**, like
  the `[rank]` person check's "known miss" wording. Each check's text gains
  "(a known miss under layout C2: the sprayer keeps the spread gun to the
  jacks; route: round 6's A3, then round 9)". Each must fail with exactly
  the reference's figures.
- The proof becomes "every suite passes but these three, which fail as on
  the reference".
- Round 6's bands include them: a lever that makes them worse is not kept.
- Add `[toggle]`'s reversal to the pause's `FOR-FAHAD.md` list, as a fact
  about his switch.

**B2. Round 6 has no rule for which levers are kept, and its bands start
out missed.** *Measured + read.*

**The reference already fails three of round 6's headline bands:**
- the collapse band: 1 section, 67% / 75%, against ≥ 2 and ≤ 40% / ≤ 50%;
- the collapse guard: 6 / 4, against ≥ 7 / ≥ 9;
- the rank guard on touch: 75.0 B, against "no better than C".

**The rules then contradict each other:**
- Round 6 says "each is kept only if the bands hold". By that rule, no lever
  that falls short of the full band can be kept.
- Its stop rule says that when the band can't be met, "the kept levers
  stay". Which levers count as kept is never defined.

**A5 shows the gap.**
- On touch it moves toward the band: 17 collapses, 2 sections, 53%.
- On desktop it moves away: 4 collapses, all at 209, 100%.
- A builder can't tell from the plan whether that is kept.

**Change:** write a keep rule relative to the round 5 tree (the reference),
measured both alone and together:
1. **Not worse on either camera:** no fewer sections, no higher window share
   and no fewer collapses than the reference.
2. **Toward the band on at least one camera.**
3. **Every other band in round 6's table met,** and the B1 checks no worse.
4. **The suites pass,** including `[readable]` at any new spot.

Fail any one, and the lever is reverted. The headline band then grades the
round. Missed, it is logged and goes to the pause, as the plan already says.
By this rule, A5 as measured is reverted (desktop 67% → 100%, 6 → 4
collapses).

### Majors

**M1. The strongest lever measured is missing from round 6: the desk's
spare key.** *Measured.*

§3's diagnosis says "its spare key (213) winds him up before the squad",
but nothing in it measures the key. I did:

| | C2 reference | **No key at 213** | Key moved to the chair (186, row −3) |
|---|---|---|---|
| Person collapses, desktop / touch | 6 / 4 | **19 / 16** | 6 / 4 |
| Sections; window, desktop | 1; 67% | **3; 37%** | identical to the reference |
| Sections; window, touch | 1; 75% | **3; 50%** | identical |
| Where, desktop | 296–299, 317 | **223 ×2, 259 ×4, 265 ×3, 282, 296–301, 317 ×4** | — |
| Where, touch | 293–294, 317 | **223 ×2, 260 ×4, 282 ×2, 293–294, 317 ×2** | — |
| Person median | 60.0 C / 75.0 B | **40.1 C / 46.6 C** | identical |
| Person clears | 6/6 | 6/6 | 6/6 |
| Near-misses, pooled | 0.49 / 0.43 | 0.64 / 0.57 | — |
| Careful time; L1; shots at careful; sprayer | 45.4 / 43.9 s; 61 / 67%; 2 / 4; 2/6 / 6/6 | unchanged | unchanged |
| Person fire held | 3–5% / 3–6% | **2–4%** / 3–5% | — |

**What this shows:**
- **Without the desk key, C2 meets round 6's collapse band on both cameras,
  and both "easier" guards.** On desktop it meets the final target
  (≥ 3 sections, ≤ 40%).
- The squad is lethal again (259–265). It is the middle that review 1 and
  §3 say went quiet.
- **It is having a spare key between the shelf pair and the squad that
  matters, not where the key lies.** Moved to the chair, nothing changes.
- **Its misses:**
  - person fire held 2% on one desktop seed (band ≥ 3%);
  - the touch window sits at the 50% edge;
  - the median of 40.1 C is near the D line;
  - the three B1 checks are unchanged.

**Why it isn't simply "adopt it":** the desk's book pile is written as "the
pile to climb, with a key on top" (`build-level.js`, the desk piles).
Removing the key changes the desk set piece, which §5.3 lists as Fahad's.
So it is his call, not the coordinator's. *Opinion:* it is one key, and it
costs nothing in code. Of all the levers measured, it alone wins back the
spread his choice of C gave up.

**Change:**
- **Round 6, lever 1: "the desk key".** Measure it alone on the round 5
  tree, and keep it in a copy.
- **Put it to Fahad as a `FOR-FAHAD.md` question the moment it is measured,**
  with the table above. Round 6 goes on around it, so the round doesn't
  wait.
- It enters the tree only on his yes. With no answer by the pause, it is
  the pause's first option, beside the review's "spacing only".
- **The coordinator's call:** because it shrinks the trade Fahad was shown,
  this may be worth asking before round 5, with the trade-off itself.
- **Not measured, and design if wanted:** a key kept on the desk but made a
  risk (A7's "key at risk", say). Don't guess it into round 6.

**M2. A5 fails `[readable]` at its own spot, joins the bursting soldiers,
and misses more bands than the plan counts.** *Measured.*

`test-challenge` on `a5` passes 26 of 33. Beyond B1's three and the test
edits round 5 makes, two failures are new:
- **`[readable]`, spot by spot, at col 211:** the backdrop's luminance is
  **0.000–0.000**, because the room draws nothing above the desk top at row
  −18. The wind-up reads 80+ pixels against a stand of 103, so it **FAILS**.
  - That is room rule 2, and the suite gate.
  - Round 6 can't fix it: the backdrop is round 7's work.
  - Round 7 can't fix it either without drawing something above the room's
    top edge, which the room's own premise forbids ("nothing above that is
    ever drawn").
- **`[burst]`:** `BURST_FROM` (200 tiles) picks the pile soldier, so the
  bursting soldiers become '211 257 263 305'.
  - Round 5's statement that it "still picks exactly the three late
    soldiers" holds only without A5.
  - §3's A5 figures include that burst.

**Band misses the plan doesn't count** (it says "two band misses"):
- the sprayer 0/6 on desktop, against "≥ the reference (2/6)";
- the careful bot's kills in the air 3 on a desktop seed, against "≥ 4";
- the desktop collapse guard 4, against "≥ 7";
- `[sprayer]`, `[rank]` and `[toggle]` all worse (sprayer 78.8 B on all six
  seeds).

The real count is six or more, not two.

**Change:**
- List every miss in round 6.
- Add "`[readable]` passes at col 211" as A5's gate. If it fails, A5 is
  reverted, with no backdrop work in round 6.
- Say whether a pile soldier would burst. Either way, `[burst]`'s `which`
  follows.
- Under B2's rule, A5 is likely reverted. Keep it last, as the plan does,
  but stop calling it "the only lever measured to add a site": M1's key
  adds two.

**M3. The frozen dodge rule's stepped check pins today's columns, and round
5 doesn't move them.** *Measured.*
- `[dodge]` "the rule, stepped" (round 4's review, S4) has a precondition
  on `[262, 263, 264]` (floor), `[265, 266, 267]` (hole) and `282` (the
  bookcase), and asks the rule at 262 and 282.
- On C2 it fails with "tiles as expected false".
- The plan's "the dodge check: re-run at the squad's new columns" means the
  burst-dodge sweep. That sweep is the squad's range, which the plan does
  cover.

**Change:**
- Round 5 moves this check's set-up by +15: floor 277–279, hole 280–282,
  bookcase 297, and `ask(277, …)` / `ask(297, …)`.
- **The rule itself is not touched.** It is frozen.
- Measured: with this and the plan's two `[burst]` edits, the stepped check
  passes on C2, and `test-challenge` fails only B1's three.
- Also correct the comments in `test-challenge.js` that name columns:
  - "cols 279–286", the bookcase, near the top;
  - "col 267 … hole at 265–267", in the buffered-jump fix;
  - "cols 237–238", in `[burst]`;
  - "col 262 … 265–267 … col 282", in the stepped check.

  The plan's "every comment that names a column" covers only
  `build-level.js`. Widen it to the tests and `game.js`.

**M4. Round 6 puts first the two levers with a measured record of failing
bands that are still in force.** *Read (round 3's table) + opinion.*
- **Round 3's squad wave** put 66% / 57% of collapses in one window. The
  wave makes a fight you get further into, and that bunches collapses.
- **Round 3's runway wave** cut shots at the careful bot to 2 (band ≥ 3) and
  person fire held to 2%.
- **On C2 the reference already sits at those edges:** shots at the careful
  bot 2 on desktop (round 5's "met" band: no worse than 2 / 3), and person
  fire held 3%.
- Both are behaviour code rebuilt from a log entry. Building them first
  spends the round where the evidence is weakest.

**Change:**
- Order round 6 as:
  1. the desk key (M1, measured, no code);
  2. the runway's wave;
  3. the squad's wave;
  4. A5;
  5. flags.
- Give the waves a stated budget. If both waves together aren't built and
  measured by half the round, they are dropped, not finished late.
- **Point the builder at the wave's spec,** since the code is gone:
  - `EXCITEMENT-ROUNDS-PLAN.md`, round 3, "Waves, and the guards in turn":
    asleep until the toy before it has been stopped 1.2 s, or he is within
    100 px; no target, no touch damage; bullets glance off; the music
    doesn't count it; it wakes on screen with a tell;
  - `EXCITEMENT-REPORT.md`, round 3's table.
- **Write the bot rule** in place of "as round 3 played it": a sleeping toy
  is no target for the bots, as it is none for the gun.

**M5. Splicing with `mk.js` would delete the data block's 164 comment
lines.** *Measured.*
- `mk.js` replaces `build-level.js` from `const COLS = 305` to the end of
  `HARD_BEATS`. On `ex-r4` that range holds 164 comment lines: the reasons
  for every piece, from the review history.
- The plan tells round 5 to write "the data in §1" and correct every comment
  that names a column, but not how. The tools are the easy way, and they
  would wipe the comments.
- `mk.js` also leaves the limit's message "two to four are allowed".

**Change:**
- Round 5 hand-edits the data block, keeping and correcting its comments.
  `mk.js` builds only the reference copy.
- **Add a cheap build-error guard,** before any scorecard run: diff
  `node build-level.js` and `--upper` byte for byte against the mk.js-built
  reference. Any difference is a build error.
- Fix the message: "two to five are allowed".

**M6. A fresh builder can't find the tools or reach two of the people the
route names.** *Read.*
- The plan names "the notes folder's `layout-plan-tools`" without a path. It
  is
  `C:\Users\asadi\AppData\Local\Claude-Data\claude_pzs8sxrjxfjjc\side-session-notes\local_2b5223e0-51f4-405c-92ad-f75c80b02f5e\layout-plan-tools\`.
- §5 says "with a copy to the coordinator" and "round 4's reviewer", with no
  session ids.

**Change:**
- Write the path in round 5, and in the appendix.
- Write the ids:
  - the coordinator: `local_2b5223e0-51f4-405c-92ad-f75c80b02f5e`;
  - round 4's reviewer `ex-r4-review`:
    `local_a9209060-616d-4e7d-842c-2e9e371bbcab`;
  - `layout-plan`, already there.
- The tools also use port 8097, which may be held by an earlier session.
  Say "any free port".

### Minors

**m1. The rank's time bands: the stated reason is wrong.** *Measured.*
- On C2 with `RANK_FAST` 45 left as it is, every careful run scores 99.8 A.
  With 46 they score 100.0 A.
- The +1 s is not "what keeps `[rank]` passing". `[rank]` fails anyway, on
  its sprayer clause (B1).
- Keep the +1 s if you want it as a re-baseline for the level's length, but
  drop the claim.

**m2. Two of round 5's test edits aren't needed, and a builder may invent
some.** *Measured.*
- **`test-desk`'s pencil check** passes unchanged on C2. It reads the
  pencils from the map.
- **`[readable]`** reads its spots from the map. It passes on `c2r5` with no
  edit: col 257 at 0.037–0.094, col 263 at 0.078–0.081, and the shut jacks
  at 0.059–0.081.
- The only `test-desk` failure is the camera check: he lands at col 235.6.
- **Change:** write these as "verify they read the new spots; no edit", so
  that nothing is re-written to pass.

**m3. `HX.SPOTS` `[124, 0]` stands him on a pencil.** *Measured.*
- After its 90 frames he is at col 124.8, on the rocking pencil. Today's
  `[185, 0]` stands him 3 columns short of the pencils.
- **Change:** use `[121, 0]`, the same view of the pencils ahead.
- **Also:** draw p95 sits in round 5's "met by the reference" list, but §3
  never measured it. In my hidden pane the timing was too noisy to confirm.
  Today's own spots read 1.2–1.5 ms at the chair and desk there, and C2's
  read 1.1–1.3 ms. Round 5 should measure both trees in the same page, in a
  shown pane.

**m4. When the spots move, and when the plan is merged.** *Read.*
- §7 says the merge sets `HX.SPOTS` to round 5's spots, while round 5 says
  they move "in round 5, not at the merge".
- Nobody is named to do the merge before round 5's builder starts, and the
  builder reads `EXCITEMENT-ROUNDS-PLAN.md`, where round 5 is still the
  drain.
- **Change:** the planner (or the coordinator) merges §4–§7 before round 5
  starts. The session prompt keeps the old spots until round 5 moves them.
  Its tag range (`ex-r0` to `ex-r10` in the hard rules) changes at the
  merge.

**m5. "Far lip" is undefined.** *Read.*
- The jack at 286 is 4 columns past the last hole column (282), and 3 past
  the first floor column (283). The rule's "1–6 past the far lip" and the
  plan's "4 columns past, as today" need one meaning.
- **Change:** define it as the last hole column.

**m6. Round 7's "any difference is found and explained".** *Read.*
- The back layer can't move a bot, so a difference is a bug.
- **Change:** "found and fixed", as round 5 says.

**m7. Round 6's flags lever.** *Measured in part.*
- The plan and review 1 measured 118 → 121 as identical. I didn't re-run
  that. In every variant I did run, nothing collapses between 238 and 257.
- It is correctly last. It could be dropped to save the round's time.

---

## The questions asked

**Can a builder carry out each round from the plan alone?**
- **Round 5:** nearly.
  - It needs B1 (the three known misses), M3 (the dodge check's columns),
    M5 (how to edit the data, and the diff guard) and M6 (the paths).
  - Measured: with M3 added, the plan's listed edits leave exactly B1's
    three failures and the `test-desk` camera rewrite.
- **Round 6:** not yet. It has no keep rule (B2), A5's gate is missing
  (M2), and the wave's spec isn't pointed to (M4).
- **Round 7:** yes. Its determinism band is right (m6).

**Are the bands written before building, measurable, and honest?**
- **Round 5:** yes. The reference is real and reproduces, and "run for run"
  can't be gamed. Only B1's suite contradiction remains.
- **Round 6:** measurable, and honest in saying the band is unlikely. But
  three of its headline bands are missed by the starting point, and they
  aren't marked as targets with a separate keep rule (B2).
  - **The "unlikely" is now too pessimistic.** One measured lever meets the
    band on both cameras (M1); it only needs Fahad's word.

**Is every column-tied thing listed?** All but these:
- the stepped `[dodge]` set-up, and the test comments (M3);
- the `mk.js` comment loss (M5);
- `BURST_FROM` with A5 (M2).

Room art, hints and the scorecard are covered. The hints read the map; I
found nothing in `test-teach` tied to a column, and it passes 23/23.

**Does each round say when to revert?**
- Round 5: a difference is a build error, and is fixed. Good.
- Round 6: no (B2).
- Round 7: nearly (m6).

**Is round 6's plan the best available to win back spread?**
- No. The best lever measured is the desk key (M1), and the plan doesn't
  have it.
- Of the plan's own levers, A5 is reverted by any honest keep rule (M2),
  and the waves carry their round 3 failures (M4).
- So with M1 put to Fahad, round 6 has a real route to its band. Without
  it, the plan's own forecast stands: a logged miss at the pause.

**Fahad's decisions:** none is changed by the plan. The desk key (M1) would
change one, so it goes to him.

---

## Verdict

**Not ready for autonomous building as written, but close.**

**Before round 5 starts (required):**
- B1: name the three known misses;
- M3: move the `[dodge]` set-up;
- M5: hand-edit with the diff guard;
- M6: write the paths and ids;
- m4: merge before round 5.

**Before round 6 starts (required):**
- B2: the keep rule;
- M2: A5's full misses and its `[readable]` gate;
- M4: the lever order, the waves' budget, the spec and the bot rule;
- M1: the desk key added as lever 1, as a question to Fahad.

**With those in, the three rounds can run on their own to the pause.** The
desk key gives the pause something better than a logged miss to put in
front of Fahad.
