# Level 1, made exciting: the rounds plan

*Drafted 2026-12-14 at Fahad's request ("plan the rounds"), after
`REVIEW-L1-EXCITEMENT.md` §§1–9. The same loop that finished level 1
(`LEVEL1-ROUNDS-PLAN.md`): each round is built, proved, and then reviewed by
a fresh independent reviewer in a new session. No round has started.*

*Revised 2026-12-16: the layout rework (layout C) is merged in as rounds
5, 6 and 7, then a pause for Fahad's go-ahead. The old rounds 5–10 are now
8–13. The rework's rounds are in "The layout rework" below; its design and
evidence stay in `LAYOUT-REWORK-PLAN.md`.*

## What Fahad has decided (2026-12-14)

He watched level 1 played through: "built well, but apart from the table
it seems very dull", and "the music feels like a lullaby ... it needs to be
fast paced".

**Yes to:**
- **The music:** fast and driving, about 152 bpm, as `REVIEW-L1-EXCITEMENT`
  §5 and §8.6 brief it. The energy of action platformers; nothing borrowed.
- **Four new toys** in the empty stretches: the first duct, the shelves,
  the desk top and the landing. Nothing he placed moves, and the chair climb
  stays free of toys.
- **The spring holds 12 shots**, not 8, with the same rewind rule.
- **The toy-box guards wake one after another.**
- **Wind runs down slowly, and stopping a toy winds you back up** (§9 Q1).
- **Power grows over the run** (§9 Q4): each run-down toy wound up adds a gun
  tier, and a hit costs one. **The overwound charge shot** (§9 Q3). This
  changes his decision 6.
- **A carousel boss at the toy box** (§9 Q7): a new enemy type.

**Later, 2026-12-16:** **layout C**, re-laying level 1 more evenly, built
in rounds 5–7 with a pause after them. Shown what it costs the collapse
spread, he said "Keep layout C".

**Not now:** the spring-lunge dash (Q2), a different RUN (Q9), manual aim
(Q10).

**Within the existing limits, from the review:** toys that arrive in waves
with a quiet beat between (A1); bullets you can dodge (A2); crossfire on two
heights (A3); set pieces from things that exist (A5); showing power grow
(A6); toys that make situations (A7); reasons to play well (split times,
marks, the kill chain); cheap feedback (a hit flash, hints that clear when
done, a pickup sparkle).

## Behind switches first

Each of the three bold changes (draining wind, growing power with the
charge shot, the carousel boss) comes in behind a switch on the pause
screen. That way Fahad plays the level with it on and off before it
becomes the game.
- Each switch is kept on the device, like the shake switch.
- Each is measured both ways in the scorecard.
- **The default is on**, because that is the direction he chose. Turning
  one off gives back the level as it was.
- The switches come out, or stay, at his word after his session.

## Level 1 is exciting when

The targets from `REVIEW-L1-EXCITEMENT` §8.7 and §9.6, measured on the
same bots and seeds, on a desktop camera and a touch camera, with every
switch on:

| Measure | Today | Target |
|---|---|---|
| Longest gap between kills, careful bot | 17.5 s | ≤ 8 s (≤ 10 s at the chair climb) |
| Time with a toy on camera, careful bot | 45% | ≥ 65% |
| Fire held, careful bot | 8% | ≥ 18% |
| Fire held, person bot | 2–4% | ≥ 12% |
| Shots the toys fire at the careful bot | 3 | 12–25 |
| Toys stopped by the sprayer | 5 of 13 | ≥ half the level's toys |
| Things that ask for a decision, per 10 s | about 2 | ≥ 4 |
| Near-misses per hit, person bot | about 0 | ≥ 2 |
| Wind, careful bot | never below 50 | dips below 50 at least twice and recovers |
| A gun tier held, person bot | — | ≥ 40% of the run |
| Chain ×3 or more, careful bot | — | ≥ 3 a run |
| Sections where the person bot is hurt | the last two | ≥ 5 |
| Where the person bot collapses | all at cols 264–283 | at least 3 sections, and no 20-column window holds more than 40% |
| Person bot clears | 6 of 6 | 6 of 6, desktop and touch |
| The person bot's median rank | C | C (the rank is re-scaled for the new toys, not its letter bars) |

**Also required:**
- **The music meets §8.6's bars:**
  - 152 bpm in 16ths;
  - a kick drum a phone can hear;
  - a loop of 45 s or more;
  - under the effects through the high-pass;
  - layers that switch at most once every 2 bars;
  - a reviewer writes out its opening and doesn't recognise it.
- **Every check passes**, every new check is broken on purpose once, and
  every hard rule holds.
- **The last row is Fahad's:** he starts a second run without being asked,
  and names a moment from the first. That one goes in `FOR-FAHAD.md`, not a
  check.

## The rounds

| Round | Scope | Review lens |
|---|---|---|
| 0 | **Baseline:** today's figures for every target above, on both cameras; the pause-screen switch mechanism (with no switches yet); the new bot rules each later round will need. No review. | — |
| 1 | **The music.** Two 8-bar sketches, A and B, chosen by a switch, each meeting §8.6's measurable bars. Fahad picks one in his session; the round 2 reviewer, who can't hear, checks originality and the measures. | phone and the melody check |
| 2 | **The combat pass, step 1:**<br>- the four new toys;<br>- the 12-shot spring;<br>- the cheap feedback: a hit flash, hints that clear when done, a pickup sparkle.<br>The bots' target ranges are written before building, and a change that misses them is reverted, not re-ranged. | systems and tests |
| 3 | **The combat pass, step 2:**<br>- tougher late toys: later soldiers fire two-shot bursts;<br>- the guards wake one after another;<br>- toys that arrive in waves, with a quiet beat between (A1). | new player |
| 4 | **Bullets you can dodge (A2)**, done as `ex-r4` (61c31b8): the dodge rule, changed once and frozen, with its review's two bot fixes; the jack's fan reverted. A3 and A5 moved to round 6; A7 to the parking lot. | art and readability |
| **5** | **Layout 1, the move:** layout C built exactly; the map's checks; every column-based number re-baselined; the room's landmarks moved with their pieces. Its bands are the C2 reference, run for run. | systems and tests |
| **6** | **Layout 2, the spread pass:** the desk key (Fahad's call), the waves at the shelf pair and the squad, A3 counted, A5's book-pile soldier, flags last; each kept only by the keep rule. | new player |
| **7** | **Layout 3, the room behind it:** the back layer re-composed for the new geography, readable at every toy's spot. | art and readability |
| — | **Pause for Fahad's go-ahead,** with `ex-r7` committed. | — |
| 8 | **Wind runs down, kills wind you up** (Q1), behind its switch. Tuned so the person bot still clears 6 of 6. | systems and tests |
| 9 | **Power grows, and the charge shot** (Q4 and Q3), behind their switch: three run-down toys, gun tiers, a hit costs a tier, overwinding fires a charged shot. Shown on the HUD (A6). | new player |
| 10 | **Reasons to play well:** split times at each flag against your best, "every toy" and "no collapse" marks on the clear screen, the kill chain. | phone and touch |
| 11 | **The carousel boss** at the toy box, behind its switch: a wind-up tin carousel, a new enemy type. Designed against the hard rules first (nothing like Toy Story or Metal Slug, no banned toy). Its own pattern, telegraphs and contrast checks. | art and readability, plus the content limits |
| 12 | **A cold whole-level review,** with every switch on, both viewports, then its fixes. Carried to it: the three known misses (`[sprayer]`, `[rank]`, `[toggle]`), and the HUD running into the music button on 568-wide phones (it reached 447 against the icons at 432 before round 10; REVIEW-EX-R10 m1). | new player |
| 13 | **Verification only:** a fresh reviewer checks every fix since round 12 and every target above. `FOR-FAHAD.md` becomes one session again. | verification |

**A7, the key-carrying mouse, is in the parking lot.** It is behaviour code
on two types, round 6's size again, and the one stretch it was meant for,
the landing, is closed by layout C's fifth flag (`LAYOUT-REWORK-PLAN.md`
§2). Round 12's cold review may call it back if the middle is still quiet;
it would then need a round of its own.

**Power tiers with the 3 s shield are in the parking lot too,** for level 2
or later (Fahad, 2026-12-16: it "sounds very promising, lets keep it for
either level 2 or later"). Round 9's reviewer probed it on a lab copy:
without the cork, it met every band. Level 1 doesn't retry it. A retry
writes the shield's length before measuring and checks 2 s and 4 s either
side (`REVIEW-EX-R9.md` M2, m1).

If rounds overrun: **in round 6, the flags give way first, then the waves
(by their budget), then the A3 count;** then round 10's marks. The music,
the combat pass, the layout, the three bold changes and the boss don't.

## How each round works

As in `LEVEL1-ROUNDS-PLAN.md`, with these carried over unchanged:
- `FAHAD-NOTES.md` is read first, and "stop" stops the run;
- a fresh-session reviewer per round, on the fixed brief and a rotating
  lens, who plays cold before reading anything;
- findings rated blocker, should-fix or nit, each saying how it was judged;
- disputed findings go to the next reviewer with their evidence;
- I may not dispute feel, sound or taste;
- a parking lot for anything out of scope;
- one tagged commit per round, \`ex-r0\` to \`ex-r13\`, made at the start
  of the next round (but `ex-r7`, made at the pause);
- every new check broken on purpose before it is trusted;
- the scorecard row each round, and the same eight stills;
- *(adopted at round 10's review)* **new HUD text is readable where it
  shows:** a contrast of at least 4.5 : 1 against the median, and at
  least 3 : 1 against the brightest 5%, of the canvas pixels behind it,
  measured at the moments it appears (any backing counted, the text shadow
  not).

**What changes from level 1's plan:**
- **This is a play run, not an art run.** The bots' bands are re-set by
  design, before each round that moves them, with the reason written down.
  A result that lands outside its new band is reverted, not re-banded.
- **Overrides of Fahad's decisions:** none beyond what he has approved above.
  Anything else a review wants that would change one of his decisions goes
  to `FOR-FAHAD.md` as a question.
- **The content limits stay absolute:**
  - nothing like Metal Slug or Toy Story, in look, characters or music;
  - nothing from the banned list: green army men, a cowboy, a spaceman, a
    piggy bank, a slinky dog, a potato-head, little green aliens, a
    destructive child, humans, or toys coming alive when people leave;
  - no Nazi or SS likeness;
  - the hero stays a wind-up tin soldier;
  - pixel art at the current resolution;
  - no writing in the room beyond block letters;
  - the music not a known tune.

  The carousel is held to these before any of it is drawn.

## When I stop and ask

- `FAHAD-NOTES.md` says stop.
- A hard rule is in question: a sprite, the carousel's look or a melody.
- A blocker survives two rounds of fixes.
- A target can't be met without changing one of Fahad's decisions he
  hasn't approved.
- The person bot can't clear 6 of 6 with a switch on after a round of
  tuning.

## What you get at the end

- **The level** with its new music, combat, the three switches, the
  reasons to play well and the boss.
- **`EXCITEMENT-REPORT.md`:** every round, finding and outcome, the
  scorecard against the targets above, and the parking lot.
- **`FOR-FAHAD.md` as one session again:**
  - pick music A or B;
  - play with each switch on and off;
  - say which stay;
  - the boss;
  - and the real test: whether you start a second run.

---

## The layout rework: rounds 5, 6 and 7, then the pause (merged 2026-12-16)

*Merged from `LAYOUT-REWORK-PLAN.md` after its two reviews
(`REVIEW-LAYOUT-PLAN-1.md`, `REVIEW-LAYOUT-PLAN-2.md`). That file keeps the
design and the evidence: §1, the map column by column; §2, the fifth flag;
§3, the reference figures and the levers measured. **This section is the
one builders follow.** Where the two differ, this section wins. In this
section, a bare §1, §2 or §3 means `LAYOUT-REWORK-PLAN.md`'s.*

**Decided:**
- **Fahad (2026-12-16):** layout C. Shown the trade (today's level nearly
  meets the spread target on `ex-r4`, and C2 gives that up), he said **"Keep
  layout C"**. A miss in round 6 is reported to him at the pause; it does
  not stop the work or switch the layout.
- **The coordinator:** the **corrected** layout C ("C2"): the desk +56; the
  pencils at 124–133; the first jack at 147; the shelf mouse with its own
  wall; a new flag at 118; the last gap 4 columns from its jack. The squad
  keeps today's shape, so the level is **320 columns**.
- **The desk's spare key (213)** is Fahad's call, asked 2026-12-16. Round 6
  is written to work either way (lever 1).
  - **His answer (2026-12-16): "Yes, remove the key".** Round 6 measures
    it alone; it is kept if it passes the keep rule (no waiver: see lever
    1).
  - **Final, at the pause (2026-12-16), after watching runs with and
    without it: "keep the key since this is level 1, we want players to
    move to the next level knowing that collecting keys helps them".** The
    key stays. Difficulty, if wanted later, comes from more hazards or
    obstacles, not from taking keys away. "For now this looks fine."

**Who answers questions while these rounds run:**
- **Round 5's layout questions** (the map, its columns, the reference, the
  plan's intent) go to `layout-plan`,
  `local_045c3ae2-5425-44f7-b23c-9cf4f035f7b9`. If it is gone, they go to
  the reviewer of round 4 below.
- **Every other question** goes to the **previous round's reviewer**:
  - for round 5, `ex-r4-review`,
    `local_a9209060-616d-4e7d-842c-2e9e371bbcab`;
  - for rounds 6 and 7, the reviewer of round 5 or 6, whose id is in that
    round's log entry.
- **Copy every question** to the coordinator,
  `local_2b5223e0-51f4-405c-92ad-f75c80b02f5e`.
- **The steps:**
  1. Send the question by `SendMessage`.
  2. **Don't wait idle.** Work on around the question where you can, and act
     on the answer when it comes. If none comes before you have nothing else
     to do, take the cautious choice: the one that changes least and can be
     reverted alone.
  3. Log the question, the answer and your call in the round's write-up.
  4. **The coordinator may overrule a call at the round's end.** The change
     is then reverted before the tag.
- **Only these go to Fahad,** as a question in `FOR-FAHAD.md`. The round
  waits on them only if it can't go on around them:
  - a possible known tune;
  - a doubt under a hard rule (a likeness, the banned list, writing in the
    room, the Nazi/SS line);
  - anything that would undo one of his decisions: layout C; the squad's
    shape; the desk, the pencils, the bookcase and the arena as he placed
    them; the desk mouse; music B; a switch;
  - taste: how something looks, sounds or feels, where the measures can't
    decide.
- **Everything else is the coordinator's,** logged: re-baselining a column,
  a rule's limit, a band missed and carried, a keep-rule waiver.

**The rules each layout round keeps** (as in "How each round works" above):
- `FAHAD-NOTES.md` first; a fresh builder and a fresh reviewer; the reviewer
  plays cold first; findings rated, each saying how it was judged;
- one tagged commit per round, made at the start of the next;
- every new check broken on purpose once;
- the scorecard row and the eight stills every round;
- the bots run in a freshly loaded page, and each suite in its own page;
- **bands are written before building, and a change that misses its band is
  reverted, not re-banded.** The one exception is the layout itself, which
  is Fahad's: round 5's bands are the reference.

**The tools** (the planner's, used for the reference only):
`C:\Users\asadi\AppData\Local\Claude-Data\claude_pzs8sxrjxfjjc\side-session-notes\local_2b5223e0-51f4-405c-92ad-f75c80b02f5e\layout-plan-tools\`
- `node mk.js <ex-r4 copy>\build-level.js <ref copy>\build-level.js` splices
  `c2data.js` (§1's data) into the build, and raises the flag limit and its
  message to five. **It drops the data block's 164 comment lines,** so it
  never touches the project's own `build-level.js`.
- `node sync.js <ref copy> build-level.js` writes the map and the upper rows
  into that copy's `game.js`, and sets `DESK_LAMP` 221 and `GRILLE_COL` 283.
- `node serve.js <copy> <port>` serves the copy as the site's root on
  127.0.0.1. Use any free port; 8097 may be held by an earlier session.

---

### Round 5: layout 1, the move

**Read first:** this round; `LAYOUT-REWORK-PLAN.md` §1 (the map) and §3
(the reference figures).

**Step 1, before any change: the C2 reference.**
- Into a scratch folder outside the project: `git archive ex-r4`. Make a
  second copy, and in it run `mk.js`, then `sync.js` (above).
- In that copy, cut the scorecard's sections as in point 4 below.
- Serve it, load it fresh, and run `EX.start()`: four bots, six seeds, both
  cameras.
- That is the reference. Compare it with `LAYOUT-REWORK-PLAN.md` §3. If it
  differs, the new figures replace §3's, and that is logged.
- Keep the reference copy. It is also the target of the diff guard (step 2)
  and of the known misses' figures (point 5).

**Step 2: the map, by hand.**
- Edit `build-level.js`'s data block by hand to §1's data. **Keep every
  comment,** and correct each one that names a column. Don't use `mk.js`
  here.
- **The diff guard, before any scorecard run:** `node build-level.js` and
  `node build-level.js --upper` in the project, and the same in the
  reference copy. The outputs must be equal byte for byte. Any difference is
  a build error.

**Scope:**
1. **`build-level.js`:**
   - the data in §1; `COLS` 320; `SECTIONS` as `--curve` shows them in §1;
   - the five-flag limit: `checkCols.length > 5`, with the message "two to
     five are allowed", and the rule's comment's new line "five since layout
     C";
   - the hard beat `flag-in-range` moved from 261 to 276;
   - every comment that names a column, re-read and corrected;
   - one new rule and one re-broken rule (below).
   Synced into `game.js` with the map script.
2. **`game.js`:**
   - `DESK_LAMP.col` 165 → **221**; `GRILLE_COL` 268 → **283**;
   - `BURST_FROM` stays at 200 tiles: it picks exactly the three late
     soldiers (257, 263, 305). Its comment is re-worded.
   - **The rank's time bands** (`RANK_FAST` 45, `RANK_SLOW` 90) move by the
     careful bot's median time change on desktop, from `ex-r4` (today's map)
     to the reference, rounded to the second, both ends by the same amount.
     A rounded change of 0 moves nothing.
     - Measured: 44.4 → 45.4 s, so +1 s, giving **46 and 91**.
     - **Decision:** this is a re-baseline for the level's length, logged.
       It is not the rank's one re-scale, which stays deferred, and the
       letter bars don't move. (It changes the careful bot's score from
       99.8 to 100.0, both A. It doesn't decide any check.)
   - **`RUG` stays at 65–155,** logged. Under C2 it ends under the shelf
     pair; it passes its checks unchanged; round 7 owns where it ends.
   - **Every comment in `game.js` that names a column,** corrected.
   - Every other number that is a column: list them all first, and classify
     each in the report.
3. **`room.js`, the minimum to stay correct.** A landmark tied to a piece
   moves with it:
   - **the bed:** `Q(222)` → `Q(252)`, the squad's left wall;
   - **the slipper,** "under the bed, by the two soldiers": `S(251)` →
     `S(266)`;
   - **the shoebox,** "at the landing, where you come down off the desk":
     `S(196)` → `S(236)`, where the drop now comes down (its own comment
     decides this, not +56);
   - **the far corner** is placed from the wall's end, so it follows `COLS`
     by itself. Check it.
   - **the bare stretch 116–175:** a second wall socket, re-using the
     existing socket's drawing, at `P(140)`. Without it `test-room`'s
     coverage fails ("784 px from col 125"). Round 7 composes the stretch
     properly.
   - **The gate:** `test-room` passes (15/15 measured), and so does every
     soldier's `[readable]` on its own.
4. **The checks.** Change only what is listed; verify the rest:
   - **`test-desk`, the camera check** ("a drop off the desk … short of the
     pencils"): rewritten. A drop off the desk now lands on the landing,
     clear of any toy, before flag 238 (measured: col 235.6). It is the only
     `test-desk` failure on C2.
   - **`test-desk`, the pencils check: verify, no edit.** It reads the
     pencils from the map, and passes unchanged.
   - **`test-challenge`, `[burst]`:** `which` becomes `'257 263 305'`; the
     squad's range becomes `x` in 250–270 tiles; its comment "the squad's
     wall at cols 237-238 stands between col 236 and the first of them"
     becomes 252–253 and col 251.
   - **`test-challenge`, `[dodge]` "the rule, stepped":** its set-up moves
     by +15. The precondition becomes floor `[277, 278, 279]`, hole
     `[280, 281, 282]` and the bookcase at 297 (`tileAt(297, 12)` solid,
     `tileAt(297, 15)` floor); the asks become `ask(277, 150, RUN)`,
     `ask(277, 150, RUN, 'land')`, `ask(297, 90, 0)` and
     `ask(297, 90, 0, 'ceiling')`. **The rule itself is frozen: not one line
     of it changes.**
   - **`test-challenge`, the dodge sweep:** it covers the squad's range,
     which moves above. A difference is reported, not hidden.
   - **`test-challenge`, `[readable]`: verify, no edit.** It reads its spots
     from the map. Measured on C2: col 257 at 0.037–0.094, col 263 at
     0.078–0.081, the shut jacks at 0.059–0.081, all passing.
   - **`test-challenge`'s comments that name columns:** "cols 279-286" (the
     bookcase, near the top) → 294–301; "col 267 … the hole at 265-267" (the
     buffered-jump fix) → 282 and 280–282; "col 262 … 265-267 … col 282"
     (the stepped check) → 277, 280–282 and 297.
   - **`scorecard-ex.js`:**
     - `SECTIONS` becomes `[0 run] [20 first soldier] [38 first duct]
       [65 second duct] [86 mouse] [102 shelves] [116 pencils] [138 jacks]
       [176 chair climb] [236 squad] [276 the toy box]`;
     - `CHAIR` becomes `[176, 236]`;
     - **Decision:** 11 sections, not 10. The squad and the runway pair now
       have the desk between them, and one section over both would hide
       that. The "≥ 3 sections" target is kept, and the 20-column window,
       which no section cut can game, is the real guard.
     - **New, tracked:** the scorecard prints where the fewest-decisions
       10 s window falls (its first and last column).
     - The comments at its lines 9 and 89 that name rounds 5 and 6 become
       "excitement round 8" and "excitement round 9".
   - **The eight stills and `HX.cost()`'s spots** (`HX.SPOTS`, the session
     prompt's Appendix B), moved here in round 5:
     - `[128,-6]` (the chair) → `[184,-6]`;
     - `[150,-20]` (the desk) → `[206,-20]`;
     - `[185,0]` (in front of the pencils) → `[121,0]`. Not `[124,0]`: after
       its 90 frames that stands him on the first pencil.
     - `[290,0]` (the toy box) → `[305,0]`;
     - the rest unchanged.
   - **`EXCITEMENT-SESSION-PROMPT.md`:** the spots above, and its tag range
     `ex-r0` to `ex-r10` becomes `ex-r0` to `ex-r13`.
5. **Three suite checks are known misses caused by the layout.** On C2 the
   sprayer keeps the spread gun from the run-down toy (109) to the jacks,
   and collapses on 2 of 6 desktop seeds. Three `test-challenge` checks
   follow from that:

   | Check | Fails on the reference with |
   |---|---|
   | `[sprayer]` "a bot that runs and holds fire is hurt, and collapses on most seeds" | 2/6 collapsed |
   | `[rank]` "every careful run is an A, and the sprayer never ranks above a C" | careful all A (100.0); the sprayer 77.5 B on four seeds |
   | `[toggle]` "planted aim costs the sprayer more wind to the toys than aim=free (seeds 1-3)" | planted 375 wind, 0 collapses; aim=free 1450 wind, 13 collapses |

   - Each check's text gains "(a known miss under layout C2: the sprayer
     keeps the spread gun to the jacks; route: round 6, then round 9)",
     like the `[rank]` person check's "known miss" wording. **Nothing else
     in them changes.**
   - **Each must fail with exactly the reference's figures.** Run
     `test-challenge` on the reference copy (with this round's test edits)
     to get them. A different figure is a build error.
   - `[toggle]`'s reversal is a fact about Fahad's switch: under C2 the
     default planted aim costs the sprayer a quarter of the wind that free
     aim does. Today it is the other way round. It goes on the pause's
     `FOR-FAHAD.md` list.

**Rules in `build-level.js`, each broken on purpose once:**
- **New: "a gap the jack fires across", keyed to the gap.**
  - The rule: for the last gap (280–282), a jack must stand 1–6 columns past
    the gap's **far lip, meaning its last hole column** (282). It fails if
    there is none. The jack at 286 is 4 past it, as today (267 → 271).
  - **Break 1:** move the jack into the arena (col 291).
  - **Break 2:** move the gap three columns left.
  - Each must fail this rule; the report names anything else that fails
    with it.
- **Existing, re-broken on the new map: no toy within AIM_RANGE of a climb**
  (the §8.5 check). The runway mouse's new right wall (167–168) is the only
  thing keeping it true. Break it by taking the wall away: only this rule
  and its sight-on-climb twin fail (measured).

**The bot rules:** none. There is no new verb.

**The bands: the reference itself.**
- The map is fixed by §1, and the bots are deterministic per seed. Round 5's
  other changes don't touch play.
- So **round 5's scorecard must equal the reference, run for run,** on every
  measure but the rank score.
- **A difference is a build error, and is fixed.** It is not logged as the
  layout's shift.
- **`draw()` p95,** at the eight spots, measured in a **shown** pane, with
  `ex-r4` and round 5 loaded in turn in the same page session at matching
  spots: ≤ 1 ms where `ex-r4`'s twin spot meets it; otherwise no worse than
  that twin by more than 0.1 ms, logged. (A hidden pane read 1.1–1.5 ms on
  both trees, too noisy to judge.)

**Against `ex-r4`'s bands,** every measure falls into one of two lists,
written now from §3. Re-sort them only if step 1's reference differs.

*Met by the reference (must still be met):*
- walker 0/6, careful 6/6, person 6/6;
- kills in the first 30 s ≥ 6;
- decisions ≥ 5 per 10 s;
- the kill gap not spanning the climb ≤ 8 s;
- careful fire held ≥ 11%; person fire held ≥ 3%;
- sprayer's toys ≥ 5;
- careful time 43–50 / 41–50 s;
- L1 share 40–70%;
- sections hurt ≥ 3;
- shots at the careful bot no worse than `ex-r4` (2 / 3);
- collapse to control ≤ 2 s;
- readability ≥ 70% at every spot.

*Missed by the layout itself,* logged as the layout's shift, each with its
route:

| Measure | `ex-r4` | Reference | Route |
|---|---|---|---|
| Collapse sections; window | 2; 40% / 2; 50% | **1; 67% / 1; 75%** | round 6 (the desk key above all) |
| Person collapses | 10 / 14 | **6 / 4** | round 6's "easier" guard |
| Person median rank | 60.0 C / 51.0 C | 60.0 C / **75.0 B** | round 6's "easier" guard |
| Near-misses per shot that reached him | 0.87 / 0.71 | **0.49 / 0.43** | round 6 (the key measured 0.64 / 0.57); toward `ex-r4` by round 12 |
| Fewest decisions in 10 s | 2 / 2 | 2 / **1** | round 6, at the window the new print names; else carried to round 12 |
| Toy on camera | 57% / 65% | **54%** / 61% | round 6 |
| Sprayer, seeds with a collapse | 6/6 | **2/6** / 6/6 | round 6, then round 9, where a hit costs a tier |
| Kill gap spanning the climb | 11.2 / 11.2 s | **11.4 / 11.4 s** | carried as the climb's known miss (≤ 10 s is the final target) |
| `[sprayer]`, `[rank]`, `[toggle]` | pass | **fail** (point 5) | round 6, then round 9; round 9 reverted, so now round 12's cold review |

**The proof:**
- the reference's scorecard and round 5's, side by side, equal run for run;
- the diff guard's result;
- `node build-level.js --check`, and `--curve` printed;
- every suite, each in its own page, passing **but `[sprayer]`, `[rank]`
  (its careful-and-sprayer check) and `[toggle]`, which fail with exactly
  the reference's figures.** `test-audio` runs in a shown pane: it doesn't
  finish in a hidden one;
- the new rule broken twice, the old rule once;
- the eight stills at their new spots, and the `draw()` table;
- a table of every moved number, old and new, including every comment
  corrected;
- a running drop off the desk, measured.

**Stop and ask if:**
- `FAHAD-NOTES.md` says stop;
- the layout can't pass every rule without changing the shape of something
  Fahad placed;
- the person bot can't clear 6/6;
- a suite fails beyond the listed ones, and only a change to play would fix
  it;
- a hard rule is in doubt.

**The review lens:** systems and tests.
- Were the column-like numbers found and classified, comments included?
- Does each re-baselined check still test what it was written to test? The
  camera check and the stepped `[dodge]` above all.
- Were the rules broken?
- Does the scorecard equal the reference, and do the three known misses
  fail with its figures?

---

### Round 6: layout 2, the spread pass

**Read first:** this round; `LAYOUT-REWORK-PLAN.md` §3; the desk key's
status under "Decided" above.

**Scope:** make the middle of the level lethal again. Each lever is built,
then measured **alone** on the round 5 tree, and **together**, on the tree
with every lever kept so far. Both cameras, six seeds, the suites.

**The keep rule.** A lever is kept only if it passes all of these, both
alone (against the round 5 tree) and together (against the tree before it
was added):
1. **Not worse on either camera:** no fewer collapse sections, no higher
   share in one 20-column window, no fewer person collapses, and no higher
   person median score than the tree it is compared with.
2. **Toward the headline band on at least one camera:** more sections, or a
   lower window share.
3. **Every other band in the table below is met** (the "met" list and this
   round's own rows), and `[sprayer]`, `[rank]` and `[toggle]` fail no
   worse than the reference.
4. **The suites pass** (but the three known misses), `[readable]` at any new
   spot included.

Fail any one and the lever is reverted. **The headline band then grades
the round;** missed, it is logged and goes to Fahad at the pause.

**The levers, in this order:**

1. **The desk key.** Remove the spare key at 213 from the desk's book pile
   (`[213, -18, 'k']` in `THINGS`). No code.
   - **Measured by review 2 on the C2 reference:** person collapses 6 / 4 →
     **19 / 16**; 3 sections on both cameras; window 67% / 75% →
     **37% / 50%**; median 60.0 C / 75.0 B → **40.1 C / 46.6 C**; clears
     6/6; near-misses 0.64 / 0.57. The squad (259–265) is lethal again.
     Moving the key to the chair cushion changes nothing: it is having a
     spare key between the shelf pair and the squad that matters.
   - **The map's rules pass without it** (`--curve`, five flags, measured).
   - **Its one known miss:** person fire held 2% on one desktop seed, band
     ≥ 3%. By point 3 of the keep rule, that reverts it. **Waiving that one
     band for the key is the coordinator's call** (a keep-rule waiver),
     asked 2026-12-16. **The coordinator's ruling (2026-12-16): no waiver.**
     Bands are not re-banded after measuring, for any lever. Measure the
     key on the round 5 tree. If it passes the keep rule there, it is kept
     (on Fahad's yes). If fire held is its only miss, revert it, and put it
     at the top of the pause's `FOR-FAHAD.md` list with both tables:
     "the key wins the spread back, at a 1-point dip in fire held on one
     seed; keep it anyway?" Fahad decides then.
   - **Always measure it alone, and keep the copy.** It enters the tree only
     if **Fahad has said yes** by then **and** it passes the keep rule (with
     any waiver the coordinator has given). Otherwise it is skipped, and
     the other levers run on the round 5 tree.
   - **Log which way it went, and why.** If Fahad hasn't answered by the
     pause, its table is the pause's first option.
   - If it is kept, `build-level.js`'s comment on the desk piles ("the pile
     to climb, with a key on top") is corrected.
2. **The shelf pair: the runway's wave.** The mouse (163) sleeps until the
   jack over it (158) has been stopped for 1.2 s, or he comes within 100 px.
   - **The spec,** since round 3's code was not kept:
     `EXCITEMENT-ROUNDS-PLAN.md`, round 3, "Waves, and the guards in turn":
     a sleeping toy has no target and does no touch damage; bullets glance
     off it; the music doesn't count it; it wakes on screen, with a tell.
     Round 3's measured result is in `EXCITEMENT-REPORT.md`, round 3's
     table.
   - **What it failed on before:** round 3's runway wave cut shots at the
     careful bot to 2 (band ≥ 3) and person fire held to 2%. The reference
     already sits at both edges. Watch them first.
   - **A3 is counted here:** the jack on its shelf over the mouse's floor is
     two heights already. Count it, with every other place that has two
     live toys on two heights at once.
3. **The squad: the squad's wave** (263 wakes after 257), the same spec.
   - The squad keeps its shape: two soldiers on the floor, 6 apart.
   - **What it failed on before:** round 3's squad wave put 66% / 57% of
     collapses in one window. A wave makes a fight you get further into, and
     that bunches collapses.
   - **The waves' budget:** each wave gets one build and one tuning pass
     (one change to its wake numbers), then its measurement. If it fails the
     keep rule after that, it is reverted; it is not tuned further.
4. **The desk: A5, the book-pile soldier** (rusty, col 211, row −18, patrol
   210–215). **Its gate comes first, before any scorecard:** `[readable]`
   must pass at col 211.
   - **Measured by review 2: it fails.** The backdrop's luminance at its
     spot is 0.000, because the room draws nothing above the desk top. Its
     wind-up reads 80+ pixels against a stand of 103.
   - No backdrop work in round 6 to fix it, and round 7 can't either: the
     room draws nothing above its top edge.
   - **So expect to revert it at the gate.** Log that, with the figure.
   - **Only if the gate passes:** `BURST_FROM` (200 tiles) picks it, so the
     bursting soldiers become '211 257 263 305', and `[burst]`'s `which`
     follows. Its full measured misses, all under the keep rule: desktop
     collapses 6 → 4, all at 209 (100% in one window); the sprayer 0/6 on
     desktop; careful kills in the air 3 on a desktop seed (band ≥ 4); the
     careful bot's touch time 51.2 s (band ≤ 50); the touch L1 share 72%
     (band ≤ 70%); `[sprayer]`, `[rank]` (the sprayer 78.8 B on all six
     seeds) and `[toggle]` all worse. As measured it fails points 1 and 3.
5. **Flags, only if time remains.** 118 may become any of 118–121, the
   landing flag any of 236–240. They change only what a collapse replays:
   in every variant measured, nothing collapses between 238 and 257. Flag 4
   stays (dropping it is far too hard, §2).

**A3's other candidates,** if the count is short: the shelves with the
run-down toy; the lip with the bookcase, as long as no arena toy moves.
**The arena itself is not a candidate:** it is Fahad's piece. If a review
wants crossfire there, it goes to the pause as a question.

**If the round overruns,** give way in this order: the flags, then the
waves (by their budget), then the A3 count. The desk key and A5's gate cost
almost nothing and always run.

**The bot rules** (written before building):
- **A sleeping toy is no target for the bots,** as it is none for the gun:
  the bots' target scan skips it, and they don't stop for it, until it wakes.
- The desk key, A3 and A5: none. A5's soldier is played as any toy, with the
  frozen dodge.

**The bands,** both cameras:

| Measure | Band | Why |
|---|---|---|
| **Headline: collapse sections; most in one 20-col window** | **≥ 2; ≤ 40% / ≤ 50%** (no worse than `ex-r4`), toward ≥ 3; ≤ 40% | Grades the round. The reference misses it (1; 67% / 75%). Missed, it goes to Fahad at the pause; the layout stays. |
| **Headline guard against "easier": person median** | **no better than C** on either camera (score < 70) | The reference misses it on touch (75.0 B). |
| **Headline guard against "easier": person collapses** | **≥ 7 desktop, ≥ 9 touch** (two-thirds of `ex-r4`'s 10 / 14) | The reference misses it (6 / 4). |
| Guard against "harder": person clears | 6/6, both cameras | |
| Toy on camera | ≥ 54% / ≥ 61% (the reference), toward ≥ 55% / 65% | |
| Near-misses per shot that reached him | ≥ the reference (0.49 / 0.43), toward 0.87 / 0.71 | |
| Fewest decisions in 10 s | ≥ 2, or a logged miss with the window named | |
| Sprayer, seeds with a collapse | ≥ the reference (2/6 / 6/6), toward ≥ 4/6 | |
| `[sprayer]`, `[rank]`, `[toggle]` | no worse than the reference's figures (round 5, point 5) | |
| Kill gap spanning the climb | ≤ 12.5 s | |
| ...not spanning it | ≤ 8 s | |
| Places with two live toys on two heights (A3) | counted; ≥ 4 | |
| Kills in the air, careful | ≥ 4 | the reference: 4 / 6 |
| Careful time; music L1 share | 43–50 / 41–50 s; 40–70% | |
| Everything in round 5's "met" list | still met | |

**The proof:**
- each lever's scorecard row, alone and together, both cameras, with its
  keep-rule verdict, point by point;
- the person bot's collapse columns, printed;
- the suites;
- new checks broken on purpose: the A3 place count, and the wave's wake if
  it has a check;
- a still of each new situation;
- the desk key's line in the log: kept, skipped (no answer, or no) or
  reverted (which point).

**Stop and ask if:**
- anything new on screen raises a doubt under a hard rule;
- the person bot can't clear 6/6.

A missed headline band is not a stop: it is logged, the kept levers stay,
and it goes to Fahad at the pause. The layout is not reverted.

**The review lens:** new player.
- Does the middle of the level now ask for something?
- Does the climb read as a breather before the desk's fight?
- Is any new situation unfair: shot while rocking on a pencil, or under fire
  at a respawn?
- At the lip, the careful bot declines a dodge at col 277 on every desktop
  seed (`LAYOUT-REWORK-PLAN.md` §3): the jump would land in the hole. Is a
  shot you can't jump there fair, or a finding for the coordinator?

---

### Round 7: layout 3, the room behind it

**Scope:** the back layer, re-composed for the new order. The room's
geography stays the same walk, from the door to the far wall (`ROOM-PLAN.md`
§3).
- The bed, the shoebox, the slipper and the grille are composed where the
  pieces now stand, not only shifted.
- The stretch behind the pencils, the first jack and the shelf pair
  (116–175) gets a landmark of its own in place of round 5's second socket,
  drawn at its own depth.
- **The rug:** where it ends, and with it `test-room`'s pinned columns (65,
  155, and the fringe's `65 * TILE - 2` and `156 * TILE + 1`) and
  `test-mouse`'s rug note, if it moves.
- The desk lamp is checked over the moved desk.
- The contrast checks run at every spot a toy can stand, round 6's new
  spots included.

**The room's rules hold throughout:** one depth per object; anything that
looks climbable in the play band is climbable; nothing in the room moves in
a bullet's colour or size; pre-rendered, never per frame.

**The content limits too:** no writing beyond the blocks' single letters;
nothing of Toy Story (no sky-and-cloud wallpaper, no articulated desk lamp,
none of the banned list); pixel art at the current resolution.

**The bot rules:** none.

**The bands:**
- every play measure as round 6 final, run for run. The back layer can't
  move a bot, so **any difference is a bug, and is found and fixed;**
- `test-room` coverage, no bare run over its limit;
- readability ≥ 70% at every spot, every soldier's `[readable]` on its own;
- `draw()` p95 at the eight spots, as round 5's band;
- the layers baked once.

**The proof:** the contact sheet and the eight stills; a still at each
re-composed landmark; the suites; any new room check broken on purpose.

**Stop and ask if:**
- a landmark is in doubt under a content limit;
- a toy can't be made readable at a spot without moving it. That goes to the
  coordinator, because a toy's place is round 6's.

**The review lens:** art and readability. Does the room tell you where you
are? Does anything read as climbable that isn't? Does any toy disappear into
the wall?

---

### The pause, after round 7

**When:** after round 7's review and its fixes.
- `ex-r7` is committed and tagged at the pause, not at the start of round 8,
  so Fahad plays a committed tree.
- Nothing of round 8 starts until he says go.

**What he gets, in `FOR-FAHAD.md`, short:**
- **Play the re-laid level:** the pencils and jacks before the desk, the
  climb as a breather, the desk top as a fight, the room re-dressed.
- **The figures, today against now:** the thirds of toys; the longest
  stretch without a toy; the person bot's collapse spread and rank; the
  careful bot's time.
- **Any miss round 6 couldn't win back.** It is a report, not a vote on the
  layout: he has kept layout C. Beside it, the options:
  - **the desk key,** if he hasn't answered yet, first, with its table;
  - the layout review's smaller "spacing only" change.
- **A fact about his aim switch:** under C2, `[toggle]` reverses. The
  default planted aim costs the sprayer a quarter of the wind free aim does;
  today it is the other way round. The switch still works.
- **His open questions,** still waiting: the guards in turn, and round 3's
  B1 if it is still open.

---

## Round 8: wind runs down, kills wind you up (Q1) — written before building (2026-12-16)

*Fahad said "Start round 8" after the pause. This is `REVIEW-L1-EXCITEMENT`
§9.4 Q1, the first of the three bold changes, behind its switch. The bands
below are written before any of it is built, and they don't change after
measuring.*

**Scope** (`game.js`; the scorecard's reading of "hurt"; new checks; nothing
in the map, the room or the art):
- **The drain.** While he is in play and on his feet, wind falls **1 a
  second** (`DRAIN`).
  - **Paused:** on a climb (the chair's leg, the cable, the desk's legs),
    sunk in the cushion, while he is down, and whenever play is not running
    (the pause, the splash, the clear). Q1 asks this: "the climbs and the
    cushion must pause the drain, or the desk becomes a timer".
  - **A floor:** the drain alone never takes him below **25**
    (`DRAIN_FLOOR`, one toy's hit). It brings him to one hit from down. It
    never collapses him by itself. A player lost at the foot of the chair is
    in danger, not on a timer.
- **Kills wind you up.** A toy his gun stops gives **+8** wind, or **+14**
  if its centre is within **60 px** of his (Q1's figures), capped at 100.
  Only while he is up. *Ruled after review 8 (M1):* a kill winds him only
  up to **75** (`KILL_CAP`); only a key fills the bar. Uncapped, the
  careful bot sat higher with the switch on than off. The bar shows it the way a key's wind shows: the
  key on his back turns a notch, with its click.
- **Unchanged:** a key's +50, a hit's 25, a tack's 25, the flags' half-wind
  floor, the respawn at the flag's wind, the spring, the rank.
- **The switch:** `addSwitch('drain', 'Wind runs down', 'KeyU')`, a line on
  the pause screen, **"Wind runs down: on (U)"**, kept on the device under
  `ts-sw-drain`.
  - **Default on.** "Behind switches first" above says the default is on,
    because that is the direction Fahad chose. He plays it both ways and
    decides at the next pause.
  - **Off is the level as `ex-r7` left it:** no drain and no wind from kills.
- **The bots:** no new rule (the bot rules' row 8: no new input).
- **The scorecard:** "hurt" now means wind lost to a hit or a tack, not to
  the drain. The game counts what the drain took (`stats.drained`) and what
  kills gave (`stats.wound`), and the scorecard leaves both out of "hurt".
  New tracked fields: kills, wind drained, and wind wound, per run.
- **The suites:** their existing checks measure the level as it was. So
  each suite holds the switch off while it runs, and puts back what it
  found. New checks set it on themselves.

**New checks, each broken on purpose before it is trusted:**
- `test-game` **`[drain]`**, five checks:
  - the rate: 10 s standing on open floor with no toy near, at 80, takes
    10 (to ±0.05); with the switch off, 0;
  - the floor: from 30, 20 s leaves him at 25, up, with no collapse;
  - the pauses: none on the chair's leg, none sunk in the cushion, none
    while down;
  - kills: a toy stopped far gives +8, one within 60 px +14, capped at 100,
    and with the switch off +0;
  - a key still gives +50.
- `test-teach` **`[drain-switch]`:** the switch is on the pause screen as
  "Wind runs down: on (U)", on by default, and U switches it while paused.
- `test-challenge` **`[drain]`:** the person and careful bots, six seeds,
  with the switch on, clear 6/6. *Amended while building:* the person bot's
  collapses are also no more than with the switch off (N3). A drain of 6 a
  second with no floor still cleared 6/6, because there is no game over, so
  "clears" alone had no teeth.
- *Amended while building:* the `test-game` checks state the plan's
  figures as numbers. A first version read `DRAIN` from the game, and
  passed with it set to 2.

**The bands, measured with the switch off** (any difference is a bug,
found and fixed, never accepted):
- **O1.** All 48 scorecard runs (`EX.start({ drain: false })`) are equal to
  `ex-r7`'s, run for run, on `ex-r7`'s fields. Both trees are hashed in one
  page by one method.
- **O2.** The suites pass twice in one page: 375/378 plus the new checks.
  The three known misses are word for word at their figures: `[sprayer]`
  2/6; `[rank]` careful 100.0 A ×6, sprayer 77.5 B ×4, 30.0 D, 38.5 D;
  `[toggle]` planted 0, 375, 129.9 s; free 13, 1450, 290.0 s.
- **O3.** `node build-level.js --check` is ok, and the map is unchanged.

**The bands, measured with the switch on** (`EX.start()`, both cameras):
- **N1.** The person bot clears **6 of 6**, desktop and touch.
- **N2.** The careful bot clears 6 of 6. The walker clears 0 of 6.
- **N3.** The person bot's collapses don't rise (Q1's own bar): over six
  seeds, at most what the switch off gives (6 desktop, 4 touch).
- **N4.** The person bot's median rank is C or better on both cameras.
- **N5 and N6, added by the coordinator's ruling on review 8 (E1, E2),
  revert bands:** mean wind (`player.wind` averaged over every frame, then
  over six seeds), switch on minus switch off:
  - **N5 (E1):** the person bot's at least **3 lower**;
  - **N6 (E2):** the careful bot's at least **2 lower**.

  They catch a drain that does too little. As first built (no cap) N6
  failed: +1.6 / +0.5.
- **Q1's "the careful bot dips below 50 twice" is unreachable in level 1
  while the keys are kept** (review 8 §3.2): four keys refill it, and it is
  hit twice, late. It stays tracked, not a target for the drain. N6 is
  what the drain is held to instead.
- **Tracked, not a revert band:** the careful bot's lowest wind and dips. Also tracked: kills, the person bot's sections hurt, the collapse
  spread, fire held, and wind drained and wound.

**Tuning, and when to revert:**
- The figures start at Q1's (1 a second, +8, +14 within 60 px). If N1–N4
  miss, the tuning ladder runs one step at a time. Each step is measured on
  both cameras:
  1. drain 0.75 a second;
  2. drain 0.5 a second;
  3. the floor at 50, not 25.
- **If a step meets N1–N4, it stands.** Kill values and the pauses stay
  Q1's.
- **If the last step still misses, the drain is reverted** (its code and
  its switch), and the coordinator is told. That is the plan's "the person
  bot can't clear 6 of 6 with a switch on after a round of tuning".
- **Off bands O1–O3 are never tuned:** they are met exactly, or the round
  isn't done.

---

## Round 9: power grows, and the charge shot (Q4 and Q3) — written before building (2026-12-16)

*Outcome: built, measured and reverted on the coordinator's ruling (no waivers): P5 and P4 missed on every rung of the ladder, and the cork alone missed P4. See the round log, round 9. The section stands as written.*

*The plan's row 9: `REVIEW-L1-EXCITEMENT` §9.4 Q4 and Q3, the second of the
three bold changes, behind one switch. Shown on the HUD (A6's "show power
growing", with the tools there are; A6's chain is round 10's). The bands
are written before any of it is built and don't change after measuring.
Lens: new player.*

**Measured before writing** (`ex-r8` as it will be committed, a fresh page,
the drain on, both cameras):
- The run-down toy at col 109 (on the ruler shelf, row 10) is off the
  person bot's path on the laptop on 4 of 6 seeds: it never takes it, and
  holds the spread for 0–10% of its run (phone: every seed, 7–9%). The
  careful bot takes it at 12.9 s every seed and holds it 50% of the run.
- Cells every careful and person run stands on, both cameras (24 of 24),
  past col 150: the floor at 150; the chair 176–190; **the desk top, row
  −14, at cols 206–207 and 223**; the book pile 208–216; **the floor at
  238–251**; 265, 267; the toy box 293–314.
- They reach col 207 on the desk top at 28–29 s and col 246 at 33–34 s;
  runs end at 43–64 s. The person bot is hit 3–11 times after col 207.

**Scope** (`game.js`, `audio.js` (two sounds), `style.css` (the HUD),
`scorecard-ex.js`, `test-challenge.js` (fields only), new checks; nothing
in `build-level.js`, the map, `room.js` or the art):
- **The switch:** `addSwitch('power', 'Power grows', 'KeyO')`, a line on
  the pause screen, **"Power grows: on (O)"**, kept on the device under
  `ts-sw-power`. **Default on** ("Behind switches first"). **Off is the
  level as `ex-r8` left it,** with either setting of the drain.
- **Q4, two more run-down toys,** the same toy (its art, its wind-up, its
  sound), placed only with the switch on, from a list in `game.js`, not
  the map (so the map stays byte-equal and off stays `ex-r8`):
  - **on the desk top, col 207, row −14:** where the springboard lands him
    past the pins; the climb's reward;
  - **on the floor, col 246, row 14:** past the fifth flag (col 240),
    before the squad and the toy box.

  Both are on cells all 24 bot runs stand on (above), so the bot rule's
  "on the path" holds. The ruler's hint ("A TOY ON THE RULER…") stays the
  ruler toy's; the new two say nothing of their own before they're touched.
  "rescued n/3" on the HUD and the clear screen, with the switch on.
- **Q4, the tiers.** Each run-down toy wound up adds a tier, up to 3:
  1. **spread:** three pellets a pull, as the rescue gives today;
  2. **a quicker spring:** it rewinds a shot every **0.2 s**, not 0.3;
  3. **pellets go through:** a pellet that strikes a toy flies on, and
     strikes each toy once.

  **A hit costs one tier**, not all of it (switch off: a hit takes the
  spread, as now). A collapse costs only the hit that caused it. A toy
  skipped still leaves the next one a tier.
- **Q3, overwinding.** With the spring full (12), the fire button **up**
  for a further **0.8 s** overwinds it: a glint on the key and a short
  tightening ratchet (a new `Sfx.overwind`). The next pull fires **a
  cork** instead of pellets (one turn of the spring, as any shot):
  - it goes through toys, and takes **2** from each it strikes (a soldier
    or a mouse stopped outright; a jack, 3, left at 1);
  - a soldier it strikes and doesn't stop is knocked back a tile (20 px,
    if the tile is open). In level 1 every soldier has 2, so this arm only
    acts after the ladder's step T1 below; it is built and checked anyway;
  - a shut jack it strikes starts its knock (the judder, then the lid
    rises as now); the cork flies on;
  - drawn as a cork (a short brown plug, the pellet's size class), with a
    deeper pop (`Sfx.cork`). Same speed and reach as a pellet.

  Overwound stays until it's fired; a respawn rewinds the spring fresh and
  clears it. Firing at nothing spends it.
- **Q3 and A6, shown (the new-player lens):**
  - the HUD's yellow word after "rescued": **"spread" / "spread · quick" /
    "spread · quick · through"** for tiers 1–3 (switch off: "spread", as
    now); and **"· cork"** while overwound;
  - the spring's pips turn pale gold while overwound;
  - the first overwind of a run says, once, **"THE SPRING IS OVERWOUND ·
    YOUR NEXT SHOT IS A CORK"**, and each tier the first time it's reached
    says what it does (**"QUICKER SPRING"**, **"PELLETS GO THROUGH"**),
    only when no other hint is up.
- **The bots:** the bot rules' row 9 for the run-down toys holds as written
  (both new toys are on the path). **Row 9 for the charge shot is amended
  before building, and logged:** it describes a hold-to-charge, let-go-to-
  fire mechanic. Q3, the approved mechanic, charges with the button *up*.
  The careful and person policies already let go of fire with no target,
  so they overwind on their own and fire the cork at the next target, after
  the person bot's reaction, with no new input. The sprayer presses again
  the moment the spring is full, so it never overwinds; the walker never
  fires. No bot code changes.
- **The scorecard:** new tracked fields per run: the highest tier, time at
  tier ≥ 1 / ≥ 2 / 3, corks fired, cork kills, corks that stop two toys or
  more. "Power held" reads `player.tier` (built in at round 0 for this),
  which with the switch off is the spread (0 or 1), so off reads as now.
- **The suites** hold the switch off while they run (each wrapper, as for
  the drain), so their checks measure the level as it was. New checks set
  it on themselves.

**New checks, each broken on purpose before it is trusted** (figures as
numbers, not read from the game's constants):
- `test-game` **`[power]`:**
  1. the toys: 3 run-down toys with it on (at 109/10, 207/−14 and 246/14, as
     tile cells), 1 with it off; the map unchanged;
  2. tiers: winding the three in turn gives tiers 1, 2, 3, a fourth would
     stay 3; a hit takes one; off, the toy gives the spread and a hit takes
     it;
  3. what a tier does: tier 1 fires 3 pellets a pull; tier 2 rewinds 12
     shots in 2.4 s (0.2 each; off or tier 1, 3.6 s); tier 3, one pellet
     stops two 1-hp toys in a line;
  4. overwinding: full spring, button up 0.75 s, not overwound; 0.85 s,
     overwound; spring at 11, never; off, never;
  5. the cork: one cork, through a line of two soldiers, both stopped; a
     3-hp soldier struck is pushed 20 px back; a shut jack struck starts
     its judder; the spring loses one turn; the next pull is pellets.
- `test-teach` **`[power-switch]`:** "Power grows: on (O)" on the pause
  screen; the game ships it on (the real page, nothing kept); O switches
  it while paused; the button stays in its place.
- `test-teach` **`[power-hud]`:** the HUD's word for tiers 0–3 and for
  overwound, and the pips' overwound class; off, "spread" or nothing, as
  now.
- `test-challenge` **`[power]`:** careful and person, six seeds, switch on
  (drain on): clear 6/6; the person bot collapses no more than switch off
  (P2) and at least half as often (P4); the careful bot reaches tier 3 and
  stops at least 2 toys with corks on every seed (P5, P6).

**The bands, switch off** (any difference is a bug, fixed, never
accepted):
- **PO1.** With `{ power: false }` all 48 scorecard runs equal `ex-r8`'s
  (the drain on), run for run, on `ex-r8`'s fields (`ex-r7`'s 38, plus
  `drained`, `wound`, `wmean`). With `{ power: false, drain: false }` the
  48 hash **999c5170**, `ex-r7`'s. Both trees in one method.
- **PO2.** The suites twice in one page: 385/388 plus the new checks; the
  three known misses word for word at their figures.
- **PO3.** `node build-level.js --check` ok; `build-level.js` unchanged; the
  map byte-equal.

**The bands, switch on,** each against the switch off at the same drain
setting, both cameras. Measured with the drain on (the default) **and**
with the drain off; every band holds in both:
- **P1, clears:** the person and careful bots 6/6; the walker 0/6.
- **P2, not harder:** the person bot's collapses over six seeds no more
  than with power off (drain on: 6 / 2; drain off: 6 / 4).
- **P3, rank:** the person bot's median rank C or better, and no more than
  one letter above power off's.
- **P4, not much easier** (Fahad: "for now this looks fine"): the person
  bot's collapses at least half of power off's, rounded down (drain on:
  ≥ 3 / ≥ 1; drain off: ≥ 3 / ≥ 2).
- **P5, the tiers do something (Q4):** the careful bot reaches tier 3 on
  every seed; the person bot reaches tier 2 on at least 4 of 6 seeds; the
  person bot's power held (tier ≥ 1) is at least **15 points** higher than
  power off's, on the median seed.
- **P6, the cork does something (Q3):** the careful bot stops at least 2
  toys with corks on every seed (Q3's own target); the person bot fires at
  least one cork on every seed.
- **P7, the drain still bites with power on** (review 8's E1/E2, the
  "tier versus cap" question): with power on, drain on minus drain off,
  mean wind: person at least 3 lower, careful at least 2 lower.

**Tracked, not revert bands:** Q4's "a tier held ≥ 40% of the run" for the
person bot (the plan's end target; the ruler toy is off its laptop path,
and the map toy doesn't move, so the first tier comes at 28 s there);
Q3's "a cork through two toys at least once a run"; kills; fire held;
sections hurt; the collapse spread; the sprayer's figures (power gives it
tiers too); mean wind.

**Tuning, and when to revert,** one step at a time, each measured on both
cameras with the drain on, then checked with it off:
- **Too easy** (P4 or P3's ceiling missed):
  - T1: the cork takes 1 from each toy, not 2;
  - T2: tier 2 rewinds at 0.25 s, not 0.2.
- **Too little** (P5 or P6 missed):
  - T3 (P5): the desk-top toy moves to the floor at col 150 (a cell all
    24 runs stand on, at 18 s);
  - T4 (P6): the overwind wait is 0.5 s, not 0.8.
- **Harder** (P1 or P2 missed): no ladder; reverted.
- **If a step meets every band, it stands.** If the last step on its side
  still misses, the change is reverted (its code and its switch) and the
  coordinator told: the plan's "can't clear 6 of 6 after a round of
  tuning", in both directions.
- **PO1–PO3 are never tuned.**

---

## Round 10: reasons to play well (splits, marks, the chain) — written before building (2026-12-16)

*The plan's row 10: `REVIEW-L1-EXCITEMENT` §8 M2 (split times at each
flag, "every toy" and "no collapse" marks kept with your best) and P7, the
chain, which A6 ties to the feedback. Lens: phone and touch. The bands are
written before any of it is built and don't change after measuring.*

**Measured before writing** (`ex-r9`, whose code is `ex-r8`'s; a fresh
page; the drain on; kill times read once a frame from the scorecard's hook):
- Five flags, at cols 54, 120, 191, 237 and 267. 16 toys.
- Chains, as "times a run ×3 was reached / the longest chain", per seed,
  for a window between kills of:

  | window | careful, laptop | careful, phone | person, laptop | person, phone | sprayer |
  |---|---|---|---|---|---|
  | 1.5 s | 1/3 every seed | 2/3 | 1 0 1 0 1 0 ×3 | 0 1 1 1 1 1 | 0, longest 2 |
  | **2.0 s** | **2/3** every seed | **3/4** | 1 0 1 0 1 0 | 0 1 1 1 1 1 | 0, longest 2 |
  | 2.5 s | 4/4 | 3/7 | as 2.0 | as 2.0 | 0 |
  | 3.0 s | 3/7 | 3/7 | as 2.0 | as 2.0 | 0 |

- **The window is P7's "about 2 s", fixed at 2.0 s.** It is not fitted to
  the plan's end target ("chain ×3 or more, careful bot, ≥ 3 a run"): 2.0
  meets it on the phone and misses it on the laptop (2), where 2.5 would
  meet both. That target stays tracked, as Q1's dips were in round 8. At 3
  s the careful bot's longest chain is 7, most of the toy box: a chain that
  long says nothing.

**Scope** (`game.js`, `audio.js` (one argument), `style.css` (the HUD),
`scorecard-ex.js` (fields only), new checks; nothing in `build-level.js`,
the map, `room.js` or the art; **nothing drawn in the room**: the new
words are on the HUD and the clear screen only):
- **No switch.** "Behind switches first" names the three bold changes;
  these change no rule of play. Instead, **play must be untouched** (R1
  below): every bot run, field for field, as `ex-r8`'s.
- **The chain (P7, A6):**
  - a toy his gun stops within **2.0 s** (`CHAIN_GAP`, game time) of the
    last one links to it: ×2, ×3, ...; a longer gap starts a new chain at
    1, and so does going down;
  - shown small on the HUD, right after the spring's pips (beside the wind
    bar, P7): **"×2"**, **"×3"**, ..., while the chain can still grow (2.0
    s from the last kill), then gone;
  - each link raises the kill's pitch a step up a major scale (link 1 as
    now; ×2 two semitones, ×3 four, ... capped at an octave at ×8):
    `Sfx.killToy(link)`. **No hit-stop, shards, music or power change**:
    the shards draw on `Math.random`, which the bots seed, so more of them
    would move every run; and review 9 warns that a chain handing out power
    reopens P4 without a band. It does not count towards the rank (the
    rank's one re-scale is Fahad's taste call 2).
  - counted: `stats.chains3` (times ×3 was reached) and `stats.chainBest`.
- **Split times (M2):**
  - touching a flag for the first time in a run shows, for **1.5 s**, in
    the HUD's place for the level's name: **"flag 2  −0.8"** against the
    split your best time set at that flag (faster in pale green, slower in
    pale red, as the ranks' colours), or **"flag 2  14.3s"** with no best
    split yet;
  - the best keeps the splits of the run that set the best time
    (`best.splits`, one time per flag, `null` for one not touched). A
    record without splits is still a best (old devices);
  - the HUD is real DOM, so this is no canvas text and nothing in the room.
- **Marks (M2), on the clear screen,** one line under the stats, with the
  best's line: **"EVERY TOY"** (every toy stopped) and **"NO COLLAPSE"**,
  each in gold when this run earned it; otherwise dim, as "every toy: kept
  from before" when an earlier run earned it, or "every toy: not yet".
  Kept with your best (`best.marks`, never lost once earned). The same line
  ends **"longest chain ×N"** (N ≥ 2; nothing at 1). 13 px.
- **The bots:** no rule (the bot rules' row 10).
- **The scorecard:** `chains3` already reads `stats.chains3`; a new
  tracked field `chainBest`.

**New checks, each broken on purpose before it is trusted** (figures as
numbers, not read from the game's constants):
- `test-game` **`[chain]`:** three kills 1.9 s apart read ×3 and count one
  `chains3`; a fourth 2.1 s later reads 1; going down resets it; the HUD
  shows "×3" then nothing 2.1 s after the last kill; `killToy` is called
  with the link (1, 2, 3).
- `test-audio` **`[chain-pitch]`:** `Sfx.killToy(3)`'s struck tin is 4
  semitones above `killToy(1)`'s (measured from the render, ±0.5), and
  `killToy()` renders as today's.
- `test-teach` **`[splits]`:** with a test `BEST_KEY`, a careful-bot run
  (seed 1) cleared twice: the first stores 5 splits and shows "flag n
  t.ts" at each; the second, the same run, shows "flag n  ±0.0" at each of
  the 5 for 1.5 s (gone at 1.6 s); a stored best with no splits still reads
  as a best.
- `test-teach` **`[marks]`:** a clear with every toy and no collapse shows
  both in gold and keeps them; a later clear with neither shows both "kept
  from before"; a fresh device "not yet"; `[text]`'s 11 px holds with the
  line up.
- `test-teach` **`[hud-phone]`:** the real page at 740×360 and 844×390,
  touch: with the HUD at its widest ("The Bedroom Floor", "×8", "spread",
  "rescued 1/1"), its right edge is at least 8 px left of the leftmost
  icon; with the split up ("flag 5  −10.4") the same; every HUD word is
  11 px or larger.

**The bands.**

*Play untouched* (catches the change doing too much; any difference is a
bug, fixed, never accepted):
- **R1.** `EX.start()`: all 48 runs hash **4534a658** on `ex-r8`'s 41
  fields with `chains3` read as `null` (it was `null` until now); with
  `{ drain: false }`, **999c5170** on `ex-r7`'s 38, `chains3` as `null`.
  The method: FNV-1a 32-bit over `JSON.stringify(keys.map(k => run[k]))`,
  then over the 48 hex strings joined with nothing.
- **R2.** The suites twice in one page: 385/388 plus the new checks, the
  three known misses word for word at their figures.
- **R3.** `node build-level.js --check` ok; `build-level.js` unchanged; the
  map byte-equal; the contact sheet equal to `ex-r8-contact.png` but the
  toy box's known noise (≤ 7 px).

*Doing something* (catches the change doing too little), both cameras, the
drain on (the default):
- **D1, the chain is reached:** the careful bot reaches ×3 at least once on
  every seed (measured before: 2 / 3); the person bot reaches ×2 on at
  least 4 of 6 seeds on each camera.
- **D2, the chain means something:** the careful bot's longest chain is at
  most 5 on every seed (measured: 3 / 4); the sprayer never reaches ×3.
- **D3, the splits are seen:** in the careful and person runs, a split is
  shown at every flag the bot touches (5 of 5 for every clear), each for
  1.5 s ± one frame, and with a best stored, a signed figure, never a
  time.
- **D4, the marks separate play:** the careful bot earns "every toy" on 6
  of 6 seeds per camera and the person bot on at most 1 (it stops 4–7 of
  16); "no collapse" is shown exactly on the runs with 0 collapses (read
  from the run's own stats), and it is earned by the careful bot on 6 of 6.

*Phone and touch* (the lens):
- **T1.** `[hud-phone]` holds at both sizes: nothing new overlaps the
  icons, the pads (below the floor line, `[pads]` unchanged) or leaves the
  screen; HUD words 11 px or larger; the clear screen's marks line inside
  the canvas (measured width at most 600 of 640) and not overlapping the
  stats, the rank or the best line.
- **T2.** A still of the HUD with a split and a chain up, and of the clear
  screen with both marks, at 740×360 touch, added to the contact sheet's
  folder and read by eye.

**Tracked, not revert bands:** the plan's "chain ×3 or more, careful bot,
≥ 3 a run" (2 laptop / 3 phone at 2.0 s); the person bot's chains3; the
splits' spread between bots.

**Tuning, and when to revert:** none. There is no number to tune that
moves a band: the window is fixed above, and R1 forbids any change to play.
- **A band missed in D1–D4 or T1 reverts the part that missed it** (the
  chain, the splits or the marks: each stands alone), and the coordinator
  is told.
- **R1–R3 are never tuned:** met exactly, or the round isn't done.

---

## Round 10b: Fahad's six answers (written before building, 2026-12-16)

*At the pause after round 10, Fahad answered the open questions
(`FOR-FAHAD.md`, "Answered … at the pause after round 10") and said "Yes,
build them". This round builds six of those answers and nothing else. Out
of scope: keys-only wind-up (undecided), the turnaround (he is listening),
the 568-wide HUD overlap (round 12), the boss (round 11). No switch. The
bands are written before building and don't change after measuring. A
change that misses its band is reverted, not re-banded.*

**Measured before writing** (`ex-r10`, c6dee50, a fresh page each):
- `EX.start()`: 48 runs hash **9fb3f0d5** on all 42 fields, and
  **4534a658** on `ex-r8`'s 41 fields with `chains3` as `null` (= round
  10's R1).
- **No bot collapses before col 282** on either camera, so no bot run ever
  respawns at the first flag. The flag's move should therefore leave every
  run as it is.
- **Flag 55 probed:** respawn at the flag, wind 100, drain off, stand 300
  frames, counting hits:
  - **in place:** with only the toys behind it up (round 6's probe), 2 hits
    and wind 50. With every toy up and the duct soldier anywhere on his lip
    (cols 49–69), 1–4 hits, down to wind 0.
  - **The map's own rules allow only cols 42–46 and 49–59.** The shelves'
    pair reach (≤ 60) puts the flag at col ≥ 42. Section 65's
    flag-in-range puts it at col ≤ 59. At col ≤ 40, section 38 takes the
    flag as its own and fails flag-in-range (`--check`, in a copy).
  - **Every column on his lip (49–59) is worse than col 55, or no
    better.**
  - **Cols 41–46 (before the duct), with the toys behind up:** 0 hits,
    wind 100. The wall at 36–37 hides soldier 30.
  - **Cols 41–46, with every toy up:** in reset state, 1 shot at
    3.3–3.8 s, across the gap. None when he is at his lip's far end
    (59–69), where he is after you have passed him.

**Scope** (`game.js`, `style.css`, `room.js`, `build-level.js` with the
map synced, new checks, and `scorecard-ex.js` only if a new field is
needed):
1. **Splits reward rushing.**
   - The best keeps the toys stopped by each flag (`best.toys`, beside
     `best.splits`, from the same run).
   - A split at or under the best's (signed "−" or "±") shows green only
     when this run has stopped at least as many toys by that flag as the
     best run had. Otherwise it shows the signed figure in the HUD's plain
     white, on the same dark backing.
   - A slower split stays pale red. Fahad's rule speaks only of the
     faster one.
   - **A best saved before this change has no toy counts.** Its faster
     splits show in plain white, never green, until a run sets a new best
     time and stores counts. Green means better, not just quicker, and an
     old best's toys are unknown. The figure itself still shows.
2. **A split stays up 2.0 s** (`SPLIT_SHOW` 1.5 → 2.0). The flags are at
   least 4.25 s apart for the careful bot, so a split never runs into the
   next.
3. **Flag 55 moves out of the duct soldier's patrol, before the duct:
   col 44** (pending the reviewer's answer, logged).
   - It stands 3 columns short of the gap and 5 short of his patrol, so a
     respawn faces him across the gap. It is no longer in his walk.
   - Every `--check` rule must pass, including the flag spacing: 3 → 44 →
     121 is 41 and 77, both ≤ 90.
   - **The comments that name 55, and the key's ("a run from the flag
     takes it"), are rewritten to the measured facts.**
   - `test-game` gets a check pinned to this flag (below).
4. **The slipper, as a flip-flop** (taste call 12). It lies flat as before,
   at about 22 px, with no lit white top:
   - a flat sole seen side-on, thicker at the heel;
   - a thong strap rising in a low V from the toe post;
   - its colours as quiet as today's. Nothing near white on top.
5. **The school bag, redrawn** (taste call 14) as a child's backpack
   standing against the wall, front to us. Shoulder straps over its
   shoulders, a front pocket with its seam, a top flap with a buckle or
   clasp, a carry loop. Square-ish, with rounded corners stepped in whole
   pixels. No dome, nothing that reads as a cage, a bell or a cover. No
   writing and no badge. It stays on the furniture layer at col 146, in a
   colour no toy or bullet shares.
6. **The wind drain, visible** (taste call 15): **the bar turns a steady,
   cool slate blue while the drain is holding him at a quarter.**
   - It comes on only when the drain's own decrement brings him to the
     floor (25). It goes off the moment the wind rises (a key or a kill),
     falls (a hit or a tack), he collapses, or the drain is switched off.
   - **Never a pulse, a flash or red,** so it can't read as a hit. A hit
     that lands him on 25 doesn't turn it on: only the drain's slide does.
   - Only the fill's colour changes, nothing else. It is the answer to the
     question Fahad answered ("change colour … when the drain is holding
     him at a quarter").
   - DOM only, touched when the state changes; nothing drawn on the canvas.

**The bands.**

*Play untouched* (for everything but the flag; any difference is a bug,
fixed, never accepted):
- **P1.** On the tree with changes 1, 2 and 4–6 and the flag still at 55,
  `EX.start()` hashes **9fb3f0d5** on all 42 fields and 4534a658 on round
  8's 41. `EX.start({ drain: false })` matches `ex-r10`'s drain-off hash
  (**4a45bd61**, measured before building) on all 42 fields, and 999c5170 on
  `ex-r7`'s 38 with `chains3` as `null`.

*The flag* (both cameras, drain on and off):
- **F1. The scorecard may change only through respawns at the first
  flag.**
  - Since `ex-r10` has none, all 48 runs must hash equal to `ex-r10`, run
    for run, on all 42 fields, both drain settings.
  - If any run differs, only these fields may move, and only on runs that
    respawn at flag 1 or collapse between cols 44 and 55: `deaths`,
    `deathCols`, `secs`, `score`, `rank`, `hurtSections`, `hurtWhere`,
    `lowWind`, `dips`, `recoveries`, `wmean`, `drained`, `wound`,
    `toControl`.
  - Bounded even then: person clears 6/6 per camera, the median rank C or
    better, and collapses no more than `ex-r10`'s (6 / 4). Careful clears
    6/6 with no collapse. Walker 0/6.
  - A change to any other field, or a changed run that never respawns at
    flag 1, is a miss.
- **F2. The respawn probe** (`test-game`, new, pinned to the first flag):
  - respawn there with the toys behind it up and wind 100, drain off;
  - stand 5 s: **0 hits, wind 100**;
  - the flag is left of the duct soldier's patrol (`flagX + TILE ≤ his
    min`), and at least one toy is behind it.
  - Broken on purpose with the flag back at 55: it fails, alone.
- **F3.** `node build-level.js --check` is ok (every map rule and
  `CHECK_SPACING`). The map differs from `ex-r10`'s only by the flag's
  column.
- **Tracked, not a band:** the every-toy-up probe at the new flag (in reset
  state, and with the duct soldier at 49, 55, 62 and 69).

*The splits* (new and amended checks, each broken on purpose):
- **S1.** `test-teach` `[splits]`, amended:
  - shown for 2.0 s and gone by 2.1 s;
  - a faster split with fewer toys than the best by that flag shows
    "−1.0" in plain white (not `faster`);
  - the same with as many toys shows `faster`;
  - slower is still `slower`;
  - the best stores `toys`, one per flag, from the run that set the time;
  - a best with splits but no `toys` shows "−1.0" white and "+1.0"
    `slower`.
- **S2.** D3 again, on the scorecard's bots: a split shows at every flag
  touched, **120 frames (2.0 s) each**, signed after the first clear.
- **S3, tracked:** with the careful run as the best, the person bot's
  faster splits now read white, not green. Counted per camera.

*The drain on the bar:*
- **W1.** `test-game` `[drain-held]` (new), five checks:
  - from 30, the drain brings him to 25 and the bar's fill takes the held
    state within one frame of arriving;
  - a hit from 50 to 25 does not;
  - a kill (+8) or a key clears it on the next paint;
  - a hit from 25 clears it;
  - with the switch off, it is never on.
- **W2. Contrast (the HUD rule, as for text).** The held colour is
  measured against the bar's empty part: 0.45 black over the canvas pixels
  behind the bar, at the moments it shows on the scorecard's careful and
  person runs, phone camera. It must be **≥ 4.5 : 1 against the median
  and ≥ 3 : 1 against the brightest 5%**. The bar's existing gradient is
  measured the same way, for the record.
- **W3. Not a hit.** It never comes on in a frame in which wind fell by a
  hit or a tack, across all 48 runs. Its hue is not red (between 180° and
  250°).
- **Tracked:** how often it shows and for how long, per bot.

*The art* (taste calls 12 and 14; `room.js` only):
- **A1. No toy hidden behind the new art.**
  - `test-room` `[readable]` passes.
  - Measured with its method, every toy at its start and at both ends of
    its patrol within 30 columns of the bag (146) or the slipper (243)
    parts from the room by **≥ 70%** of its pixels.
  - None loses more than 5 points against `ex-r10` at the same spot.
- **A2. Background coverage:** `test-room` `[coverage]` passes, with bare
  wall no higher than `ex-r10`'s figure.
- **A3. The flip-flop is not a step:**
  - its topmost pixel is at most **22 px** above the floor line;
  - none of its pixels in the top 6 px of it is lighter than luma 0.45;
  - its strap is no wider than 2 px, so it can't read as a ledge.
- **A4. Room rules:**
  - baked once (`[baked]`), whole pixels, no writing (`[writing]`);
  - no colour a bullet uses;
  - nothing in the play band that looks climbable and isn't;
  - the bag and the slipper keep their columns and layers.
- **A5. By eye:** before and after stills of each, and of the bar with the
  drain held, saved in `scorecard/` for Fahad.

*Everything:*
- **E1.** The suites twice in one page: 391/394 plus the new and amended
  checks. The three known misses only, word for word at their figures.
- **E2.** The seeded contact sheet (seeds 7 and 3) is equal to `ex-r10`'s
  in every cell but those the change is seen in. Those are the col-45 cell
  (the flag) and the col-121 cell if the bag is in it. Each differing cell
  is named and looked at.
- **E3.** The person bot stays at C or better on both cameras, with 6/6
  clears (F1 holds this).

**Tuning, and when to revert:** none to tune.
- A miss in S1–S2 reverts the split change that missed. P1 then has to
  hold without it.
- A miss in W1–W3 reverts the bar's state.
- A miss in A1–A4 reverts that drawing to `ex-r10`'s, and the coordinator
  is told.
- A miss in F1–F3 puts the flag back at 55. Fahad is told why, with the
  probe's figures.
- P1 and E1 are never tuned.

---

## Round 10c: the bag, the flip-flop, and keys-only wind (written before building, 2026-12-17)

*Fahad, 2026-12-17: "improve the school bag and flip flop"; "they keys
should only be the way to wind up"; "i think the music is fine". This round
builds the first two and nothing else. Out of scope: the quarter notch on
the bar (unanswered), the 568-wide HUD overlap (round 12), the boss (round
11). No new switch. The bands are written here before any code and don't
change after measuring. A change that misses its band is reverted, never
re-banded, and there are no waivers after measuring. Where a band and
Fahad's direction conflict, the band protects safety only: the coordinator
is asked before a direction he gave is reverted.*

**Baselines** (`ex-r10b`, f1906c4): drain on **9fb3f0d5**, drain off
**4a45bd61**, both on all 42 fields (round 10b's re-proof, re-measured
in a fresh page before building, below).

**Scope** (`room.js` for the art; `game.js` for the wind; the checks that
name kill wind; the pause line, HUD text and docs that promise it):
1. **The school bag, a child's school bag** (review 10b m2): a brighter
   flap than the body, in a muted teal or mustard; a pocket in a
   contrasting colour; lighter straps. Same pixel grid, same footprint,
   same column and layer. No writing, no logo, nothing banned, no bullet
   or toy colour. Harmonious with the room's palette.
2. **The flip-flop, clearer at play size** (review 10b m1): the thong
   strap arched higher, convex from the toe post, in a lighter colour, and
   a lighter sole edge. It stays lying down, low and flat, never a step,
   with nothing light on top (A3 of round 10b holds).
3. **Keys are the only wind-up** (Fahad). With the drain on, stopping a
   toy no longer gives wind: `KILL_WIND`, `KILL_WIND_CLOSE`, `KILL_CLOSE`
   and `KILL_CAP` go, and with them the ratchet's click and key-turn on a
   kill (they only signalled kill wind). The drain stays on by default
   (`drain`, U, 1 a second, floor 25, rests through the blink). A key still
   gives 50. With the drain off, the level is the one before round 8.
   - `[drain]`'s kill check becomes: a toy stopped gives **0** wind, far
     or close, at 50, switch on or off. `[drain-held]`'s kill case
     becomes: a kill leaves the held colour on (the wind didn't move).
     Both are broken on purpose once (the old +8 put back).
   - Text: the pause line, the `DRAIN` comment, `FOR-FAHAD.md`'s and the
     report's wording that promises wind from a toy stopped.

**The bands.**

*Art* (changes 1 and 2):
- **A1. Play hashes unchanged** for the art alone: on the tree with only
  `room.js` changed, `EX.start()` hashes **9fb3f0d5** and
  `EX.start({ drain: false })` **4a45bd61**, all 48 runs equal
  `ex-r10b`'s.
- **A2. The seeded contact sheet** (`Math.random` seeded, seeds 7 and 3)
  differs from `ex-r10b`'s only in the cells that show the bag (col 146)
  or the flip-flop (col 243). Each differing cell is named and looked at.
- **A3. Collision unchanged:** the map (`build-level.js` output) is
  byte-equal to `ex-r10b`'s, and the bag's and the flip-flop's collision
  boxes (whatever the room or the map gives them) are equal, field for
  field.
- **A4. Room rules** (round 10b's A1–A4 held): `test-room` passes
  `[readable]`, `[coverage]`, `[baked]`, `[writing]`; the flip-flop's top
  pixel at most 22 px above the floor line, nothing in its top 6 px
  lighter than luma 0.45, its strap no wider than 2 px; no bullet colour.
  Every toy at its start and both patrol ends within 30 columns of 146 or
  243 parts from the room by ≥ 70% of its pixels and loses no more than 5
  points against `ex-r10b`.

*Wind* (change 3), measured on the tree with every change:
- **W1.** The person bot clears **6/6** on desktop and on touch, drain
  on. Careful 6/6. Walker as before (0/6).
- **W2.** The person bot's median rank holds: **C desktop, B touch** (or
  better).
- **W3.** Per seed, the person bot collapses no more than **2 extra
  times** against `ex-r10b` drain on, on either camera.
- **W4.** `[drain-held]` passes (as amended above).
- **W5. Drain off is the level before round 8:** `EX.start({ drain:
  false })` hashes **4a45bd61**, all 48 runs equal `ex-r10b`'s.
- **Tracked, not bands:** person and careful mean wind (drain on), the
  person bot's collapses summed per camera, time below 50.

*Suites:*
- **E1.** The twelve suites twice in one fresh page: **393/396 or
  better**, the misses only the known `[sprayer]`, `[rank]` and
  `[toggle]`. `node build-level.js --check` ok.
- **Noted before measuring:** `test-challenge`'s `[drain]` asks that the
  person bot collapse no more with the drain on than off (round 8's Q1
  bar). Kill wind was what paid the drain back; without it this check may
  fail. If it does, that is an E1 miss and a conflict with Fahad's
  direction: measured, reported to the coordinator, nothing reverted
  without asking.

*Stills:* `scorecard/ex-r10c-bag.png`, `-bag-ingame.png`,
`-flipflop.png`, `-flipflop-ingame.png` (made as `-slipper*`, round 10b's name, after review 10c): close up and in play, top before
(`ex-r10b`), bottom after.

*The quarter notch (added to round 10c by the coordinator, 2026-12-17,
before it was built; Fahad: "yes add the quarter mark but only for levle 1
to help a player realize that wind drain occurs and collecting keys help to
wind up"):*

4. **A fixed notch at 25% of the wind bar**, where the drain stops. A 2 px
   mark the bar's height: a light cream pixel column with a dark one beside
   it, so it reads over the empty track and over the fill (gold-green or
   round 10b's slate blue) alike. DOM only (`.wind .quarter`), whole
   pixels, no writing, nothing red, never moving or flashing. Shown only
   while `settings.drain` is on **and** `LEVEL_NO === 1` (a new constant:
   the game had no level number), so level 2 on never shows it.

*Notch bands* (written before building):
- **N1. Play hashes unchanged:** `EX.start()` and `{ drain: false }` hash
  as the wind change alone left them (18b11d7f / 9262c5ef, all 48 runs).
- **N2. Contrast (the HUD rule):** the cream column ≥ 4.5 : 1 against the
  median and ≥ 3 : 1 against the brightest 5% of what is behind it where
  it shows over the empty track (0.45 black over the canvas behind the
  bar, phone camera, careful and person runs, sampled at the bar's 25%);
  the dark column ≥ 4.5 : 1 against the fill at 25% (the gradient's colour
  there, and `#a8bde0`).
- **N3. No overlap:** at 640×360 and 740×360 the notch lies inside the
  bar's box and overlaps no other HUD element (key, spring, chain, name,
  split, rescued, hot, the icons).
- **N4. Present and absent:** a new `test-game` check `[notch]`: shown at
  25% (± 1 px) of the bar with the drain on in level 1; absent with the
  drain off; absent with `LEVEL_NO` 2; back when switched on again. Broken
  on purpose twice (the drain gate and the level gate removed), each
  failing `[notch]` alone.
- **N5. Suites** as E1 (393/396 plus `[notch]`, the known three misses
  only). **Still:** `scorecard/ex-r10c-hud-notch.jpg` (written as .png here before building; it was made as a .jpg screenshot): the bar at wind
  60, 25 held (blue) and 10, top before, bottom after.
- **A miss in N1–N5 reverts the notch,** after asking the coordinator
  (it is Fahad's direction).

**When to revert:** an A miss reverts that drawing to `ex-r10b`'s. A W or
E miss in the wind change is reported to the coordinator before anything
is reverted (it is Fahad's direction).

---

## Round 11b: the boss's big finish (written before building, 2026-12-17)

*Fahad approved idea #1 of `RESEARCH-PLATFORMER-ENGAGEMENT.md` §3 ("Yes,
after review", then "Start round 11b"). Audio and hit-stop only, behind the
existing `boss` switch. The bands are written here before any code and don't
change after measuring. A miss is reverted, never re-banded, and there are no
waivers.*

**Baselines** (`ex-r11`, 8802925): boss on, drain on **25bac5e7**; boss on,
drain off **454f389a**; boss off **18b11d7f** / **9262c5ef** (48 runs each).

**Scope** (`audio.js`, `game.js`, `test-audio.js`; nothing in `carousel.js`,
the map or `draw()`):
1. **The tune ramp.** The carousel already plays a music-box cell, one note a
   quarter turn: A5 C6 E6 D6 (round 11's; replaced on Fahad's word by A5 D6 B5 E6, below). It is kept
   as the tune, and it climbs **one step of D dorian** (the track's key and
   mode) with each hit: at 1 hit B5 D6 F6 E6, at 6 hits G6 B6 D7 C7. Its tempo
   is the quarter-turn rate, which already rises ×1/0.82 a hit with the spin.
   **Caps:** the top note is D7 (2349 Hz) and the top rate 7 notes a second
   (6 hits: 4 / 0.608 s = 6.6).
2. **The 7th hit:**
   - a hit-stop of **0.25 s** (15 frames), where it was `HOLD` (0.05 s); hits
     1–6 keep no hold, as at `ex-r11`;
   - **the level music cuts out** (its gain to 0 in 30 ms, the sequencer
     stopped) and **stays out** until the level is cleared or restarted;
   - `bossGrind` becomes the finish: a tin clank on the hit, then from 0.25 s
     (when the hold lets go and the carousel starts its 1.0 s grind) **the tune
     winds down**: its notes slowing and falling in a glissando, about two
     octaves over 1.0 s, over the slowing ratchet. *(Made concrete before any
     measuring: the glissando is the tune's tines running down every step of
     D dorian from D7, the top of the ramp, to D5, each later than the last,
     over a quiet sliding tone. Cycling the cell while it fell would rise
     note to note, and R5 asks it to fall.)*
   - **a beat of silence**, 0.4 s;
   - **then the clear jingle,** when he reaches the box: `levelClear` waits for
     the end of that silence (1.7 s after the hit) if he gets there sooner, and
     plays at once if later.
3. **The switch:** all of it happens only on the boss's 7th hit, so with the
   switch off nothing is reached.

**The tune: a new cell, A5 D6 B5 E6** *(Fahad, 2026-12-17: "Yes, replace
it")*. Review 11b found that round 11's cell, A C E D, is exactly the first
four notes of the second line of "Korobeiniki" (the Tetris theme), and 11b's
speeding-up added to the likeness. It is replaced for the whole fight (round
11's tune and 11b's ramp). The new cell is two rising fourths, the second a
step above the first (A up to D, B up to E), played evenly and looped, like a
chime. Same key and mode (D dorian), same register, same rhythm; the ramp is
the same mechanism (one step of D dorian a hit, capped at 6 hits: G6 C7 A6
D7, the top still D7).

**Why it is clear.** test-audio's `[boss-cell]` takes every four-note run of
the looped cell (each rotation, three intervals) at every number of hits 0–6,
as the game plays it, and holds it against every four-note run of 33 tunes,
at the same intervals in any key: Korobeiniki (both lines), Twinkle, Frère
Jacques, Mary Had a Little Lamb, Happy Birthday, Ode to Joy, Jingle Bells,
London Bridge, Row Your Boat, Hot Cross Buns, Old MacDonald, Pop Goes the
Weasel, Brahms' Lullaby, Rock-a-bye Baby, Hickory Dickory Dock, Itsy Bitsy
Spider, Für Elise, Greensleeves, Bella Ciao, Minuet in G, the Blue Danube,
Over the Waves (Sobre las Olas), The Entertainer, the Westminster chimes,
Swan Lake, the Skaters' Waltz, Super Mario Bros, Zelda's overworld, Zelda's
Lullaby, the Song of Storms, the Final Fantasy prelude, Pac-Man and Close
Encounters. **None shares a run.** The old cell is caught (Korobeiniki and
The Entertainer). The tunes are typed from memory as note names, so this
catches only what is listed and as well as it was remembered; "The Carousel
Waltz" is not in it (not remembered well enough to type), and the reviewer's
and Fahad's ears stay the last check. The cell was found by trying every
four-note D dorian cell of different notes in A5–E6 against the list: a
handful pass, and this one was picked for sounding like a music box. The
wind-down is a plain falling D dorian scale, which is not a tune.

**Bands:**

| # | Band |
|---|---|
| **P1** | **Play unchanged.** Boss on: **25bac5e7** (drain on) and **454f389a** (drain off), all 48 runs. (The bots step `update()` and never `tick()`, so the hold cannot reach them; any change at all is a miss.) Boss off: **18b11d7f** / **9262c5ef**. B1–B4 and B7 then hold as round 11 measured them. |
| **P2** | **The map** byte-equal; `node build-level.js --check` ok. |
| **T1** | **The 7th hit's hold is 0.2–0.3 s, measured in the running loop** (the real `requestAnimationFrame` loop, frames held counted against `performance.now()`), and 13–17 frames of `tick(1/60)`. Hits 1–6 ask no hold, as at `ex-r11`. *(Corrected before any measuring, 2026-12-17: this said "ask `HOLD` (0.05 s), as before". At `ex-r11` only the 7th hit held, for `HOLD`; hits 1–6 had none, and keep none.)* |
| **T2** | **The wind-down and the silence fit before the clear jingle, with no overlap.** Rendered: the finish's sound has ended (below −60 dBFS through the phone's high-pass) by 1.3 s; 1.3–1.7 s is silent; `levelClear` called at 0.3 s (him at the box at once) has its first onset at 1.7 s or later and none before; called at 3.0 s, it starts within 10 ms (no wait when there is nothing to wait for); with no finish it starts at once, as now. |
| **R1** | **The ramp is heard at every hit:** `bossNote` at 0–6 hits each clears −40 dBFS through the phone's high-pass, and each is louder than the arena music's (L2) median 35 ms moment. |
| **R2** | **Its steps are monotone:** the first note's measured pitch rises at every hit, 0 to 6 (each within ±0.3 semitone of its D dorian note), and in the loop the notes a second rise at every hit. |
| **R3** | **The caps:** no note above 2349 Hz (+0.3 semitone); no more than 7 notes a second at 6 hits; `bossNote(n)` with no hits given is round 11's note, within 1e-6. |
| **R4** | **The cut-out:** in the loop, on the 7th hit the music stops and its gain falls under 0.01 within 50 ms; a music cue (pause and back, the music button) can't restart it before the clear; after a restart (R / Play again) it plays again. |
| **R5** | **The wind-down falls:** the dominant pitch in successive 100 ms windows from 0.3 s to 1.2 s falls at every window, by about two octaves in all (1.5–2.5). |
| **S1** | **test-audio** passes, with R1–R5 and T2 as new checks (`[boss-ramp]`, `[boss-finish]`), each broken once on purpose. The voice set is unchanged (`bossGrind` *is* the finish). `[distinct]` still passes with the new `bossGrind`: no pair alike in both spectrum and envelope, and none with the hero's sounds. **One reading written now:** `[slot]`'s "the rescue toy's wind is the longest sound in play" leaves out `bossGrind`, as it leaves out `levelClear` and `jingle`: it is the level's finish, after the last toy has stopped. `[level]`'s 2.5 s still holds it. |
| **S2** | **Suites:** 395/398 or better twice in one fresh page, with only `[sprayer]`, `[rank]` and `[toggle]` missing; test-boss 12/12. |
| **S3** | **`draw()` is unchanged:** no line of `draw()` or `carousel.js` changes (read from the diff); p95 measured at the fight if a shown pane allows, else said so. |

**When to revert:** a P or T miss reverts the hold and the cut-out to
`ex-r11`; an R miss reverts the ramp (the cell stays as round 11's). A doubt
on the tune goes to the coordinator, and on to Fahad.

---

## Round 12: the cold review's fixes (written before building, 2026-12-18)

*The cold reviewer's fix list (`REVIEW-EX-R12.md` §3) gives R1–R5 as
required, with their bands. They are copied here before any code and don't
change after measuring. A miss is reverted, never re-banded, and there are
no waivers. S1–S5 are built only on the coordinator's word; S6 is carried.*

**Baselines** (`ex-r11b`, 9d229d0): boss on, drain on **25bac5e7**; boss on,
drain off **454f389a**; boss off **18b11d7f** / **9262c5ef** (48 runs each).
Suites 401/404 (only `[sprayer]`, `[rank]`, `[toggle]` missing), test-boss
12/12, test-audio 62/62, `node build-level.js --check` ok.

**Nothing in this round changes play.** All four hashes must equal
`ex-r11b`'s; any change at all is a miss.

| # | Band |
|---|---|
| **R1** | **The HUD clears the music button at 568×320 (touch):** the HUD's right edge is **≤ 424** (8 px clear of the icons at 432) in every state: no split, and the splits "flag 5  123.4s", "flag 5  −100.0" and "flag 5  +2.4", each with rescued 1/1, the spread gun and a chain showing. At 640×360 and on desktop (1280×720), every HUD node's rectangle is unchanged. Any text that moves meets the HUD contrast rule where it shows (≥ 4.5 : 1 against the median, ≥ 3 : 1 against the brightest 5% of the canvas behind it). Every suite as before. |
| **R2** | **The pause switches clear the touch pads at 568×320:** paused, every switch's rectangle is ≥ 4 px clear of every `.pad` hit area; `elementFromPoint` at each switch's four corners inset 2 px returns the switch; the switches' text is unchanged; 640×360 and desktop layouts unchanged. |
| **R3** | **`[toggle]` measured before the guards** (an instrument fix): the sprayer's wind lost to toys while `player.x < guardX`, seeds 1–3, planted against aim=free. **Band unchanged: planted > free** (expected 225 against 100). The detail still prints the whole-run wind, collapses and times. Broken once with the whole-run measure, it must fail. The known-miss note comes off its text; every other check's figures unchanged. |
| **R4** | **`[sprayer]` and `[rank]` (careful and sprayer) measured with the carousel on, as the game ships** (an instrument fix): for these two checks only, sprayer and careful runs with `settings.boss = true` (drain held off). **Bands unchanged:** `[sprayer]` hurt, shot at, held at the box, collapsing on more than half the seeds; `[rank]` careful all A, the sprayer never above C. Expected: the sprayer collapses 6/6 (2, 2, 2, 8, 2, 3), C 58.2 ×4, D 24.1, C 49.3; careful A 100.0 ×6. The boss-off figures stay as an unjudged "(off: …)" line; the detail counts distinct runs. Every other check keeps its boss-off runs word for word. Broken once each with the carousel off, they must fail at today's figures. Void if Fahad drops the carousel (Q1). **Fahad, 2026-12-18, on Q1: "Yes, it stays"**, so it is measured as the game ships. |
| **R5** | **The school bag's mark covers its left strap:** `mark()`'s x0 is `bx − 14`. Not one canvas pixel changes (the seeded contact sheet identical); `[coverage]` passes with its bare share the same or lower; every suite as before. |
| **S** | **Suites 404/404** twice in one fresh page (or every remaining miss explained); test-boss 12/12; test-audio 62/62; `node build-level.js --check` ok; `draw()` unchanged (read from the diff). |

**The suggestions, approved by the coordinator (2026-12-18), with their bands
written before building.** Each adds words or readability only, with no
change to play. Every new hint is HUD or speech text; nothing is written in
the room. Q2–Q5 are with Fahad: the boss's size, its contact damage and
running past toys are not touched.

"The hint rule" below means all four of these:
- it shows at most once a run;
- it never replaces a live hint: it waits until no hint is showing, or the
  one showing has already been followed and is fading;
- once followed, it clears within 0.6 s (`HINT_CLEAR`);
- its words, gold on the hint bar's backing, are ≥ 4.5 : 1 against the
  median and ≥ 3 : 1 against the brightest 5% of what is behind them.

| # | Band |
|---|---|
| **S1** | **Teach the keys** (Fahad's standing direction: level 1 teaches keys). With the drain on, the first time the wind is under half while a key not yet taken is on screen: `KEYS WIND YOU UP`, followed (cleared) when a key is taken. The hint rule. All four play hashes unchanged. test-teach gains a check: it shows in that situation; not with the drain off; not twice; it clears within 0.6 s of a key being taken; it doesn't replace a live hint. Broken once. |
| **S2** | **A word at first contact with the carousel.** On the first hit from touching the carousel's body: `KEEP CLEAR OF IT`. It has no action to follow, so it stands its 4.5 s, as `OVER YOU GO` does. The hint rule (but the clearing clause). The contact damage itself is unchanged. Hashes unchanged. A test-boss or test-teach check: it shows on that touch, once, and not on a web or a bullet. Broken once. |
| **S3** | **The clear screen's small lines at the facts' size:** the marks row and the closing line ("for a better rank: …" and its two A forms) go from 13 px to 14 px, the facts' size; the words are unchanged. Every clear-screen line is ≥ 4.5 : 1 against the canvas behind it (measured with the text left out, median and brightest 5%); no two lines' boxes overlap, and every line fits inside the 640 px canvas (the canvas is the same 640×360 at 568×320 and 640×360, only scaled). test-teach's `[marks]` passes with its 600 px limit. |
| **S4** | **The cushion's hint says what it is:** `SOFT CUSHION!  TAP → →  QUICKLY` (in the device's words for the arrow), in both places it is said. test-teach passes, with only its quoted words updated. |
| **S5** | **Say what the rescue gives:** on the rescue, `SPREAD GUN · UNTIL YOU ARE HIT`, followed (cleared) when the spread gun is lost. The hint rule; it may follow the rescue's own hint, which the rescue has just answered. Hashes unchanged. A test-teach check, broken once. |
| **S6** | **The held colour comes back** (review 10b m4). Fixed only if small and contained. If the bar was blue (held) when the drain was switched off, and it is switched on again with the wind still on the quarter, the bar is blue again at once. It is not blue if the wind has moved in between, and not after a hit to exactly 25 that the drain didn't make. A test-game check, broken once. Hashes unchanged. If it can't be made that small, it stays carried, and this row says so. |
| **S** | All of the above together: the four hashes equal `ex-r11b`'s; the suites pass twice in one fresh page; test-boss and test-audio pass; `draw()`'s only change is the S3 font size. |

**When to revert:** a miss on any band reverts that fix alone to `ex-r11b`.

---

## Round 13b: Fahad's three changes (written before building, 2026-12-18)

*Fahad's answers after round 13 (`FOR-FAHAD.md`, "Answered"): the
carousel's touch "make it softer"; the spider's eyes "make the eyes red";
the clear screen's faint grey lines "yes" (a lighter grey or a dark strip:
round 12's reverted S3). The bands are written here before any code and
don't change after measuring. A miss reverts that change alone to `ex-r13`;
nothing is re-banded, and there are no waivers.*

**Baselines** (`ex-r13`, 1df5fe8; the coordinator, shown pane): boss on,
drain on **25bac5e7**; boss on, drain off **454f389a**; boss off
**18b11d7f** / **9262c5ef** (48 runs each). `draw()` p95 0.6–1.0 ms over
the eight spots, boss on and off. Suites 409/409, test-boss 13/13.

### C1. The carousel's touch, softer

**Today:** touching the carousel's body is `unwind(25)`, as any toy, with
its 6 px shove and 0.9 s of safety. The carousel is 64 px wide, so the shove
leaves him inside it, and he is knocked again every 0.9 s: a full wind is
gone in about 2.7 s (REVIEW-EX-R12 §1 item 7).

**The rule (approved by the coordinator, 2026-12-18):**
- A touch of the carousel's body is **one knock**, as other toys hurt: the
  same `unwind(25)` (its shake, sound, stagger and hop), and the spread gun
  lost, as now.
- **He is pushed clear of it** at once, to the nearer side, 2 px past its
  edge (as `bossLand()` moves him), and out of any wall sideways, as
  `unwind()` already does for its shove.
- **Then its body can't hurt for 2.5 s** (`BOSS.bump`), however he
  touches it. The 0.9 s safety still applies to everything else; the webs
  hurt as now.
- Nothing else changes: no web, timer, spider, hit or camera rule. Only
  `game.js` (the touch and one timer on the boss) and `test-boss.js`.

**What that gives, worked out before measuring:** walking into it from full
wind and holding toward it, he is knocked at once (75) and again 2.5 s later
(50): about 4 knocks to empty, in about 7.5 s, against 2.7 s.

| # | Band |
|---|---|
| **C1a** | **The walk:** from full wind, the drain off, walking into the carousel in the fight and holding toward it for 3.0 s leaves **≥ 50 wind**, from either side. Also written down, not banded: the time to empty holding toward it, and the same walk with the drain on. |
| **C1b** | **Clear at once:** the frame after a body knock he doesn't overlap the carousel, on either side; and a second touch within 2.5 s costs nothing. A web inside those 2.5 s (after the 0.9 s safety) still costs 25. |
| **C1c** | **The person bot clears 6/6** on desktop and touch, carousel on, drain on and off. |
| **C1d** | **Its median rank holds: C desktop, B touch, or better** (B2's re-scale unchanged). |
| **C1e** | **B3 and B7 hold:** per seed, no more than 2 extra collapses with the carousel on than off, either camera; outside the arena (cols < 288), collapses and their 20-column spread no worse than `ex-r10c`'s. |
| **C1f** | **`[boss-window]` and `[boss-webs]` pass unchanged**, and with them every test-boss check; the webs' figures in their detail lines are word for word `ex-r13`'s. |
| **C1g** | **Carousel off, play is unchanged:** **18b11d7f / 9262c5ef**, all 48 runs. (Carousel on, the two hashes may move; they are written down.) |
| **C1h** | **`KEEP CLEAR OF IT` still shows** on the first body knock, once a run, and not on a web: `[boss-hint]` passes unchanged. |
| **C1i** | A new test-boss check, **`[boss-touch]`**, pins C1a and C1b. Broken once with the old touch (no push, no 2.5 s): it must fail. |

### C2. The spider's eyes, red

**The colour:** `#c81e2e`, a deep red, in place of the keys' gold
`#e0b84a`. Only the palette entry changes; the two bead pixels stay where
they are, in the front poses only. Worked out before building (CIE76 ΔE, the
measure `[readable]` uses): **27.7** from coral `#ff7a5e` (and darker:
2.2 : 1 in luminance), **76** from his gold `#ffd36e`, **77** from the keys'
`#e3c04a`; 2.9 : 1 against the tin `#b3bac3` round it.

| # | Band |
|---|---|
| **C2a** | **Distinct:** the eye colour is ΔE ≥ 20 from coral `#ff7a5e`, and ΔE ≥ 40 from his gold `#ffd36e` and the keys' `#e3c04a` / `#fff0a8` and from `#e0b84a`. |
| **C2b** | **`[boss-readable]`** (test-room's `[readable]` measure) holds: the spider in front at the worst of its 8 lap points **≥ 70%**, and no row lower than at `ex-r13` by more than 2 points. |
| **C2c** | **Eyes only facing him:** `[boss-states]` passes with its eye colour read from the palette, not typed: the front poses show 2 eye pixels, the behind, hide, hop and back poses none. |
| **C2d** | **Only the eye pixels change:** the seeded contact sheet with the carousel off equals `ex-r13`'s; a front-pose spider frame differs from `ex-r13`'s in exactly its 2 eye pixels and those are `#c81e2e`; every other spider frame is identical. |
| **C2e** | **Play unchanged:** all four hashes equal those after C1 (the eyes are art only). |
| **C2f** | A new check, **`[boss-eyes]`**, pins C2a and C2d's frame test. Broken once with the old gold: it must fail. |

### C3. The clear screen's faint lines (round 12's S3)

**The change:** **a dark strip behind each of the two lines**, the marks row
("every toy: not yet …") and the closing line ("for a better rank: …" and
its two A forms). The strip is the hint bar's backing, `rgba(10,12,28,0.6)`,
the line's width plus 14 px each side, 20 px tall around its text. It fades
in with its line. The words, sizes (13 px) and colours are unchanged. A
lighter grey alone was weighed and not chosen: the closing line is already
the light grey `#c9d2e3` and reads 4.31 : 1 at the brightest 5%.

| # | Band |
|---|---|
| **C3a** | **Every clear-screen line ≥ 4.5 : 1** against the median **and** the brightest 5% of the canvas pixels behind its text (the text left out, the strips and the 0.62 dim counted), at the clear screen as each bot run ends it: person and careful, seeds 1–6, carousel on and off, with the lines' every form that shows (the "not yet" and gold marks, the closing line's forms). For the dim marks that means `#9aa3b8` on the strip. |
| **C3b** | **Nothing overlaps:** no line's text box overlaps another line's box or strip, and every strip and line fits inside the 640 px canvas (the same 640×360 canvas at 568×320 and 640×360, only scaled); measured at the longest form of each line. |
| **C3c** | **`[marks]`** passes with its 600 px limit; the words are byte-equal. |
| **C3d** | **Play unchanged:** all four hashes equal those after C1. |
| **C3e** | A new test-teach check, **`[clear-lines]`**, pins C3a (at one clear screen, carousel on and off) and C3b. Broken once without the strips: it must fail. |
| **C3f** | **`draw()` p95 ≤ 1 ms** at the eight spots, measured in a shown pane, or said that it couldn't be. |
| **C3g** | *(Added 2026-12-18 on the coordinator's word, after the strips were built and before the button is touched. Found while measuring C3's baseline: at `ex-r13` the Play again button already covers the closing line, its top at 229.4 at 568×320 and 234.8 at 640×360 against the line's text at 224–237, in canvas units; 1280×720 is clear at 257.8. Not a C3 result, so not a re-band.)* **The Play again button clears the clear screen's lines.** At 568×320 (touch), 640×360 (touch and not) and 1280×720, on the clear screen: the button's box is **≥ 2 px clear** of every line's text box and every strip (canvas units); its whole box is **inside the canvas** and the viewport (its full tap area on screen); a tap 2 px inside each of its corners lands on it *(instrument correction, the coordinator's ruling, 2026-12-18: read as "2 px inside its rounded outline, at its ends, top, bottom and the four corner arcs". The button is a pill, 24 px corners on a 47 px button, so a point 2 px inside its bounding-box corner is outside it at any position: it failed at the old 22% just as at 10%, so it couldn't tell a good position from a bad one. The new wording keeps the intent, that the whole tap area lands)*; it is **≥ 4 px clear** of every touch pad and HUD button that shows there. **Only `.again`'s position changes** in `style.css` (`bottom`, read from the diff). A new test-teach check, **`[again-clear]`**, broken once with the old `bottom: 22%`: it must fail. Hashes unchanged. Stills before and after at 568×320. |

### All three together

| # | Band |
|---|---|
| **S** | Suites **409 + the new checks** twice in one fresh page, all passing; test-boss passes; `node build-level.js --check` ok; the map byte-equal. Stills `scorecard/ex-r13b-*` before and after each change. |

**When to revert:** a miss on any C1 band reverts the touch; on any C2
band, the eye colour; on any C3 band, the strips. Each to `ex-r13`.

---

## The bot rules for the rounds ahead (written at round 0, 2026-12-15)

The bots are `run()` in `test-challenge.js`; the scorecard
(`scorecard-ex.js`) watches them and changes nothing. Each new verb gets
its rule **in the round that adds the verb, before its bands are set**. A
rule is written here first and built as written; changing it later is a
logged decision, never a fix for a missed band.

Every rule keeps the four bots what they are:
- **walker:** never fires, never dodges; the floor of play;
- **sprayer:** holds fire and runs, and uses nothing it would have to
  think about;
- **careful:** acts on the instant; the ceiling;
- **person:** the careful policy with a 0.2–0.4 s reaction to each new
  thing, drawn from its own seeded generator; the fair bar.

| Round | New verb or thing | Rule |
|---|---|---|
| 2 | four toys, the 12-shot spring, cheap feedback | none: the existing rules play them. Bands written before building. |
| 3 | bursts, the guards waking in turn, waves | none. |
| 4 | **bullets you can dodge (A2)** | careful and person: an enemy bullet whose path meets his box within 0.5 s is a thing to react to. On the ground, jump; in the air, nothing. The person bot reacts after its 0.2–0.4 s, timed from the shot's firing. Walker and sprayer: no dodge. |
| — | **the mouse carrying a key (A7)**, now in the parking lot | none: the key falls where the mouse stops and lies on the path. If it can fall somewhere off the path, the round that calls it back writes a rule before building. |
| 5 | layout C, the move | none: no new verb. |
| 6 | **the waves** (a toy asleep until woken) | a sleeping toy is no target for the bots, as it is none for the gun: their target scan skips it, and they don't stop for it, until it wakes. The desk key, A3 and A5: none (A5's soldier is played as any toy, with the frozen dodge). |
| 7 | the room behind | none. |
| 8 | **wind runs down, kills wind you up (Q1)** | none: no new input. Measured with the switch on and off. |
| 9 | **run-down toys and gun tiers (Q4)** | careful and person wind up a run-down toy their path takes them past, as they do the one there is today. One off the path is passed unless the round places it on one. |
| 9 | **the overwound charge shot (Q3)** | *Amended in round 9's section, before building:* none, no new input. Q3 overwinds with the fire button **up**, and the careful and person policies already let go of fire with no target, so they overwind on their own and fire the cork at the next target (the person bot after its reaction). The sprayer presses again the moment the spring is full and never overwinds; the walker never fires. (The first wording described a hold-to-charge mechanic, which is not Q3's.) Measured in round 9: careful 9–10 corks a run, person 2–6, sprayer 0. |
| 10 | splits, marks, the chain | none: no new input. The chain is read from `stats.chains3` once it exists. |
| 11 | **the carousel boss (Q7)** | the careful policy plays it as any toy, plus the round 4 dodge. If the boss needs a rule beyond that (a safe spot, a tell to wait for), the round writes it before tuning, and the person bot must clear 6 of 6 with it. |
| 11 | **the carousel and its tin spider** *(written 2026-12-17, before building, from `ROUND-11-DESIGN.md` §6; each rule active only while the boss is the bot's target)* | **As any toy, plus the round 4 dodge, unchanged:** sealed (asleep or arriving), the boss is skipped by the target scan; webs are enemy shots, so the dodge rule jumps them. **R11c, fire only at an open spider** (careful and person): hold fire unless a shot fired now would reach the spider while it is in front and up, read from the boss's own timers and the shot's speed. The careful bot fires the moment that is true; the person bot 0.2–0.4 s after it first becomes true in each window (a new draw per window, from a generator of its own). Both keep facing the carousel and dodging webs; held fire rewinds the spring. **R11a, no stopping under a ceiling** (careful and person): where the dodge rule's ceiling test says no full jump is possible (under the bookcase), the bot walks away from the carousel until one is, then stops; the person bot after its own reaction. **R11b, no giving up on it** (careful and person): the 6-second wait cap doesn't apply. **Walker and sprayer:** no rule. |
| 11 | **the carousel: what the bots needed to play it at all** *(2026-12-17, added during debugging, before the tuning pass; approved by the coordinator; each only while the boss is the bot's target)* | **R11d, close in** (careful and person): in the fight and on screen but out of the gun's reach (260 px) or line, the bot walks toward the carousel and stops at the first spot in reach and line, not closer (measured: col 315, never 306-308). *Evidence:* from the back wall (x 6340) the spider is 258-290 px away; seed 1, careful: pop-up at 46 s, 0 hits, a stall. **R11d in the air:** while closing in, a jump carries him on toward it or nowhere, with no hop at a wall. *Evidence:* the base policy's in-air run right took him back to the wall each jump. **R11c in the air and in a dodge:** the open-spider test holds wherever he is, timed to the spider's near edge and middle. *Evidence:* at 6 hits each window fell inside a dodge jump and the person bot never fired (seeds 1 and 6 stalled at 6 hits). **The carousel stays the seen toy through a jump.** *Evidence:* the person bot's reaction restarted on every landing, and it never turned to the carousel. **R11b, a reading:** a spider hit counts as progress for the 15 s stall cut, as a collapse does. |
| 11 | **R11c, the person bot reacts only to a spider it can see** *(2026-12-17, REVIEW-EX-R11 F1; the coordinator's decision, an instrument fix)* | The person bot's R11c window opens only while the spider is up (`&& (!reacts || bossSeen.up)`). The careful bot is unchanged: it is the ceiling. Shots at a spider visibly running round the back stay allowed. *Evidence:* timed from a shot's arrival alone, its window opened about 0.45 s before an unwarned pop-up, and on every seed 3 of its 7 hits came from shots fired into the closed hatch, landing 0.20–0.37 s after the spider appeared. [boss-bots] now pins "the person bot never fires while the spider is hidden"; with the old timing it fails (4 and 3 such shots). |

**Every switch is measured both ways:** `EX.start()` with every switch on,
then `EX.start({ <id>: false })` for each, on both cameras. With a switch
off, the level must measure as the round before it added that switch.

## Round log

### Round 0: the baseline (2026-12-15)

- **The scorecard** is `scorecard-ex.js`, committed, so every round and
  every reviewer measures the same way. It watches `run()` through a hook
  in `test-challenge.js` that is absent unless set, and changes no bot's
  result. Its definitions are in its comments: sections are §3.1's ten, a
  near-miss is a bullet that came within 14 px edge to edge without
  reaching him, a decision is a toy, a shot from on camera or a hazard
  (a row of pins, a spill of pencils) coming on camera.
- **The switch mechanism:** `addSwitch(id, label, key)` in `game.js` adds
  a line to the pause screen under the shake switch and sets
  `settings[id]`; it is on unless the device has it off, and it is kept
  under `ts-sw-<id>`. No switch is added yet. One new check in
  `test-teach.js`, broken three ways.
- **The baseline** is in `EXCITEMENT-REPORT.md`, with where it differs
  from the review's figures.

### Round 1: the music (2026-12-15)

- **Two 8-bar sketches,** A (E minor, a dotted hook) and B (D dorian,
  staccato tin). They replace the lullaby, and the pause screen picks
  between them: `addSwitch('music', 'Music', 'KeyM')`, on is A. Both are
  written out in `audio.js`. Both meet §8.6's measurable bars for an 8-bar
  sketch, measured in `test-audio.js` (44 checks to 57):
  - tempo;
  - lead notes a second;
  - percussion onsets a second in L0 and L1;
  - a kick on every bar's first beat, heard on a phone;
  - the shot on top;
  - RMS against the old track;
  - no 5-note interval run shared with the old tune or the jingle.
- **Two layers** gated on bar lines from "a live toy within `AIM_RANGE`",
  held at least two bars. The L1 share in a careful-bot run (40–70%) is
  for the full track, measured once the track is chosen.
- **The footstep check gates the mix** more than the +3 dB allowance, so
  the music sits at the old track's RMS.
- **Decision logged:** the duck check now compares the same window with
  and without a kill, not before against after. With drums in the track
  the old comparison measured the beat, not the duck.
- **Next:** Fahad picks A or B in his session. The full 32-bar track
  (with the intro, A′, the relative-major B section, the turnaround, and
  L2 at the toy box) and the ≥ 45 s loop are written from his pick.

### Round 2: the combat pass, step 1 — bands written before building (2026-12-15)

**What the round changes:** four toys added at the first duct, the
shelves, the desk top and the landing (nothing Fahad placed moves; the
chair climb, cols 120–135, stays free of toys); `SPRING` 8 → 12, same
rewind rule; a stronger hit flash, hints that clear once done, a pickup
sparkle. 13 toys become 17.

**Why these bands:** the four toys fill the two empty stretches §3.1
measured (cols 38–64 and 102–184), so the kill gap, the toy-on-camera
share, the first 30 s and the toys' shots move; the spring moves fire held.
Bursts, the guards in turn and waves (round 3) carry the rest of each final
target, so the bands sit between today and the target. A result outside
its band is reverted, not re-banded.

| Measure (careful unless named; both cameras) | R0 | Round 2 band | Final target |
|---|---|---|---|
| Longest gap between kills | 17.4 s / 16.9 s | ≤ 11 s if it spans the chair climb; ≤ 8 s anywhere else | ≤ 10 s / ≤ 8 s |
| Kills in the first 30 s | 4 / 6 | ≥ 6 | ≥ 6 |
| Toy on camera | 45–47% / 51% | ≥ 55% | ≥ 65% |
| Fire held | 8–9% / 9–10% | ≥ 11% | ≥ 18% |
| Fire held, person | 2–4% / 3–4% | ≥ 4% | ≥ 12% |
| Shots the toys fire | 3–4 | 4–12 | 12–25 |
| Toys stopped by the sprayer | 5–6 / 6–7 of 13 | ≥ 7 (of 17 as planned; of 16 once the landing soldier went) | ≥ half |
| Decisions per 10 s | 4.9 / 5.1–5.3 (fewest 1) | ≥ 5, fewest in any 10 s ≥ 2 | ≥ 4 |
| Sections the person bot is hurt in | 2–3 | ≥ 3 | ≥ 5 |
| Careful bot's time | 42.7–44.6 / 41.0–41.4 s | 43–50 s desktop, 41–50 s touch | 45–52 s |
| Walker / sprayer / careful / person | 0/6, ≥4/6 collapse, 6/6, 6/6 | unchanged, both cameras | unchanged |
| Person median rank | C / C | C | C |
| Collapse to control, person | 0.42–1.10 s | ≤ 2 s | ≤ 2 s |
| `draw()` p95 | 0.90 ms | ≤ 1 ms | ≤ 1 ms |
| Readability at every toy spot (`test-room.js`) | ≥ 70% | ≥ 70%, the four new spots included | ≥ 70% |

Not moved by design this round, so tracked and not banded: where the
person bot collapses (round 3's guards), near-misses (round 4's dodge),
wind dips (round 5), tiers and chains (rounds 6–7). The music's L1 share
(review N2) is recorded beside the scorecard: §8.6's 40–70% is for the
finished track, so a figure over 70% goes to the round that writes it,
not back onto the toys.

**The four spots, decided before building** (the map's own rules decide
what fits):
- **The first duct:** a rusty soldier on the far lip, col 52. Not the
  review's mouse: the mouse is met first, alone, at col 86 (stage C's
  curve, a `build-level.js` check: one new idea a section), and a mouse
  here would make "a gap" bring in two. The duct section then pairs a gap
  with a soldier before any flag, so it is listed as a hard beat
  (`pair-without-checkpoint`, col 38): the spawn is 35 tiles back.
- **The shelves:** a rusty soldier on the upper shelf, col 106 (§8.4's
  spot), firing down at the climb up. Its patrol ends 14 tiles short of
  the chair's leg, outside `AIM_RANGE`.
- **The desk top:** a mouse on the strip past the glass, cols 162–168,
  met coming down off the book pile. Not the review's cols 149–151: the
  ruler's throw comes down there, and a `build-level.js` rule keeps that
  plain surface.
- **The landing:** a rusty soldier on the floor below the desk's far end,
  between the desk leg and a book lying on the floor at col 175, added
  so his patrol stays out of sight of the pencils (Fahad's rule, a
  `build-level.js` check). Past flag 3, where the review put him, every
  spot can see the pencils. A slow step off the desk lands beside him;
  a running drop lands past the book.
- **A new map check**, from §8.5: no toy's patrol comes within
  `AIM_RANGE` of a climbable or the cushion.

**Round 2's state (2026-12-15): built, measured, stopped mid-round on a
decision.** The four toys, the 12-shot spring and the cheap feedback are
in, uncommitted. Met: the toy-on-camera share, the first 30 s, careful
fire held, decisions, hurt sections, times, the four bots' clears.
Missed: the gap spanning the climb on desktop (11.3 s against ≤ 11), the
person median rank on touch (D), shots fired at the careful bot (3), the
sprayer's toys (5–6 of 17), the fewest decisions on touch (1), person fire
held on some seeds (3%). The desk mouse is both the toy that closes the
gap and the one that costs the rank (`EXCITEMENT-REPORT.md`, round 2).
Reverting it, as the band rule says, undoes the round's main gain;
re-scaling the rank, which the plan allows, is Fahad's taste call 2. So
the decision goes to him (`FOR-FAHAD.md`, "A question first") before the
round is finished. Not re-banded.

**Round 2, finished (2026-12-15), after Fahad's decision** ("Yes, keep
the mouse"):
- **The desk mouse stays** at col 164. The rank's toy share and its band
  are left as they are. **The person bot's D on touch (36.6) is a known,
  accepted miss**, by his decision; the rank is re-scaled once, after all
  the new toys are in (deferred, logged in `EXCITEMENT-REPORT.md`).
- **The landing soldier is gone**, with its book at col 175. No bot
  killed it. Moved past the pencils it was killed (kills over the three
  firing bots, six seeds, desktop: 175 at cols 215, 216 or 217, against
  170 dropped and 162 where it stood), but each move missed a band: the
  careful bot's touch time (51.1 s) and a 8.6 s gap at col 216, the
  careful bot collapsing at 215, the person median D on both cameras at
  217. So it went, and 17 toys are 16.
- **The duct soldier starts at col 50, not 52:** the same lip and
  patrol, in front of the plain wall. From col 53 the wall behind is
  bright, and test-challenge's rusty-soldier readability check reads the
  wind-up against what stands behind every soldier's start.
- **Bands:** none moved. The sprayer's band stays "≥ 7", now of 16.
- **Fahad's music pick (2026-12-15, during round 2): "music B".** Not
  written in round 2. **Round 3 first writes B's full 32-bar track** (the
  intro, A′, the relative-major B section, the turnaround, L2 at the toy
  box) and the ≥ 45 s loop, then measures the L1 share (§8.6: 40–70%),
  then goes on to its own plan. B's melody must still pass the six-note
  originality check. Sketch A stays in the code for now; whether it and
  the music switch come out is round 3's call, once the full track exists.

### Round 3: the combat pass, step 2 — bands written before building (2026-12-15)

**First, round 2's review** (`REVIEW-EX-R2.md`; outcomes in the report):
the hint fixed, the readability check judged spot by spot, and the shelf
soldier started at col 110 of his same patrol, where the wall behind him
is plain. One attempt was made at the new toys' purpose (the duct soldier
on the near lip at col 44, or the far end at col 66; the shelf soldier at
cols 104, 108, 110); none made a toy fire at the careful bot, and col 44
trapped the person bot in the duct. Each new toy still moves a band of its
own (without the duct soldier the toy-on-camera share falls 56% → 53%;
without the shelf soldier the gap is 12.3 s), so none is reverted. The
misses carry, and round 3's bands are written against **round 2 final**
(the tree with the review's fixes), not R0.

**What the round changes:**
- **Bursts:** the later soldiers (from the jacks on, col 200: cols 242,
  248 and 290) fire a second shot 0.2 s after the first, along the same
  bearing; a hit between the two cancels the second, as a hit cancels the
  wind-up.
- **Waves, and the guards in turn (A1, §8.4 #4):** a toy can sleep until
  the toy before it in its wave has been stopped for a beat (1.2 s), or
  until he comes right up to it. Asleep, it stands at rest, sees nothing,
  is no target for the gun, does not hurt to touch, and bullets glance off
  it as off a shut jack; the music does not count it as in reach. It wakes
  on screen, with its own tell. The waves: the squad (248 after 242); the
  runway (the mouse at 233 after the shelf jack at 228); the guards (the
  soldier at 290 after the bookcase jack at 283, the mouse at 295 after
  him). No toy is added, moved or made a new type.

**Why these bands:** the bursts make the late soldiers cost more for a
player slower than the careful bot, and the waves turn the two places
where every person-bot collapse happens (the squad at col 244, the toy
box) from walls into fights you get further into, so **where the person
bot collapses** is the band this round moves by design. The waves' quiet
beats and the sleeping toys also bring **the music's L1 share** (§8.6:
40–70%, measured now on the full track) down from 74–77%. Nothing in round
3 lets a toy outrange the careful bot (AIM_RANGE 260 against a soldier's
sight of 230, and a hit cancels his wind-up), so **shots at the careful
bot are not moved** here; the bursts only add shots at slower players.
The other measures must not get worse. A result outside its band is
reverted, not re-banded.

| Measure (careful unless named) | R2 final, desktop / touch | Round 3 band (both cameras) | Final target |
|---|---|---|---|
| **Where the person bot collapses** | 2 sections; 55% / 47% in one 20-col window | **≥ 2 sections, no 20-col window over 50%** | ≥ 3 sections, ≤ 40% |
| **Music L1 share** | 74–75% / 77% | **40–70%** | 40–70% |
| Longest kill gap, spanning the climb | 11.3 / 11.2 s | ≤ 11.3 / ≤ 11.2 s (no worse; carried miss of ≤ 11) | ≤ 10 s |
| ...not spanning it | 3.2 / 3.3 s | ≤ 8 s (a wave's beat must not open a hole) | ≤ 8 s |
| Kills in the first 30 s | 7 / 8 | ≥ 6 | ≥ 6 |
| Toy on camera | 55% / 64% | ≥ 55% | ≥ 65% |
| Fire held | 11–12% / 12% | ≥ 11% | ≥ 18% |
| Fire held, person | 3–4% / 3–5% | ≥ 3% (no worse; carried miss of ≥ 4%) | ≥ 12% |
| Shots the toys fire at the careful bot | 3 / 3 | ≥ 3 (not moved by design) | 12–25 |
| Toys stopped by the sprayer | 7 / 5–6 of 16 | ≥ 5 of 16 (no worse; carried miss of ≥ 7) | ≥ half |
| Decisions per 10 s; fewest in any 10 s | 5.4 / 5.7; 2 / 2 | ≥ 5; ≥ 2 | ≥ 4 |
| Sections the person bot is hurt in | 3–5 / 3–5 | ≥ 3 | ≥ 5 |
| Careful bot's time | 44.1–44.2 / 42.3 s | 43–50 / 41–50 s | 45–52 s |
| Walker / sprayer / careful / person | 0/6, 6/6 collapse, 6/6, 6/6 | 0/6, ≥ 4/6 collapse, 6/6, 6/6 | the same |
| Person median rank | 40.5 C / 37.0 D | tracked: the D is Fahad's accepted miss until the one re-scale | C |
| Collapse to control, person | 0.42–1.10 s | ≤ 2 s | ≤ 2 s |
| `draw()` p95 | 0.5–0.7 ms | ≤ 1 ms | ≤ 1 ms |
| Readability at every toy spot | ≥ 70%; every soldier spot passes `[readable]` on its own | the same | the same |

Each wave and the bursts are measured on their own (a copy with that one
change taken back), so a change that misses a band can be reverted alone.

**Round 3, as built (2026-12-15):**
- **The music:** sketch B's full 32-bar track (the intro once, then a
  47.4 s loop of bars 3–32; A′, the F-major B section, the turnaround, L2
  at the toy box). Sketch A and the music switch came out (Fahad picked
  B). **Decision logged:** the lift drops one bar after the last toy, not
  two, which brings the L1 share to 65–68% (§8.6: 40–70%); the "never two
  changes inside two bars" rule is unchanged. The music now sits 3 dB or
  more under the shot in every layer (ex-r1's review N3).
- **Kept: the bursts.** Every band met on both cameras.
- **Reverted, by the band rule:** the guards in turn (the sprayer never
  collapsed on desktop: 0/6 against ≥ 4/6), the squad's wave (66% of
  collapses in one window against ≤ 50%), the runway's wave (shots at the
  careful bot 2 against ≥ 3, person fire held 2% against ≥ 3%). With them
  the waves (A1) are out of round 3. The guards in turn were Fahad's own
  yes, so that one is a question in `FOR-FAHAD.md`, not re-banded.
- Figures and breaks in `EXCITEMENT-REPORT.md`, round 3.

### Round 4: bullets you can dodge, crossfire, set pieces — bands written before building (2026-12-16)

**First, round 3's review** (`REVIEW-EX-R3.md`; outcomes in the report):
the turnaround rewritten at Fahad's word (B1); the burst made a high-low
pair 0.1 s apart, so the dodge that beats one shot beats it (S1); the
sprayer's B explained and gone, and `[rank]` split in two (S2). Round 3
is committed as `ex-r3` with those fixes, and **round 4's bands are
written against that tree** ("R3 final" below, measured with the
scorecard in a fresh copy, 2026-12-16).

**What the round changes, in the order it gives way** (A3, A5, A7 first,
as the rounds table says):
1. **A2, the dodge (bots):** the rule written at round 0, built as
   written. Careful and person: each frame on the ground (or in coyote
   time), an enemy bullet whose straight path meets his box, as it stands
   that frame, within 0.5 s is a thing to react to: jump, and hold it 0.3
   s (a full jump). In the air, nothing. The person bot reacts after 0.2–
   0.4 s from the shot's firing, drawn per bullet from a generator of its
   own (so its other reactions are untouched). Walker and sprayer: no
   dodge.
2. **A2, the jack's fan (game):** a jack that is up fires one fan of
   three slower shots (130 px/s), centred on its bearing to him and
   ±15° either side, instead of its aimed 170 px/s shots every 0.75 s.
   Slower and spread, so it can be read and jumped.
3. **A3, crossfire on two heights** (placements only, the §9 A3 spots),
   **A5, the shooting run off the ruler launch**, **A7, the mouse carrying
   a key**: built only if 1 and 2 are in and measured.

**Why these bands:** the dodge and the fan are for near-misses (§9.1:
none to speak of); the fan adds the jacks' shots at the careful bot. The
rest must not get worse. Measured alone too (a copy with one change taken
back), so a change that misses can be reverted alone.

| Measure (careful unless named) | R3 final, desktop / touch | Round 4 band (both cameras) | Final target |
|---|---|---|---|
| **Near-misses per shot that reached him, person** (pooled over six seeds) | 32/63 = 0.51 / 37/44 = 0.84 | **≥ 1.0** | ≥ 2 |
| **Shots the toys fire at the careful bot** | 4 / 3 | **≥ 4** | 12–25 |
| Where the person bot collapses | 2 sections; 45% / 50% | ≥ 2 sections, no 20-col window over 50% | ≥ 3, ≤ 40% |
| Sections the person bot is hurt in | 3–5 / 3–5 | ≥ 3 | ≥ 5 |
| Longest kill gap, spanning the climb; not | 11.3 / 11.2 s; 3.2 / 3.3 s | ≤ 11.3 / ≤ 11.2 s; ≤ 8 s | ≤ 10 s; ≤ 8 s |
| Kills in the first 30 s | 7 / 8 | ≥ 6 | ≥ 6 |
| Toy on camera | 55% / 64% | ≥ 55% | ≥ 65% |
| Fire held; person | 11–12% / 12%; 3–5% / 3–5% | ≥ 11%; ≥ 3% | ≥ 18%; ≥ 12% |
| Toys stopped by the sprayer | 5–7 / 5–7 of 16 | ≥ 5 | ≥ half |
| Decisions per 10 s; fewest | 5.7 / 5.7; 2 / 2 | ≥ 5; ≥ 2 | ≥ 4 |
| Careful bot's time | 44.1–44.2 / 42.3 s | 43–50 / 41–50 s | 45–52 s |
| Walker / sprayer / careful / person | 0/6, 6/6 collapse, 6/6, 6/6 | 0/6, ≥ 4/6 collapse, 6/6, 6/6 | the same |
| Music L1 share | 67–68% / 65% | 40–70% | 40–70% |
| Collapse to control, person | 0.42–1.10 s | ≤ 2 s | ≤ 2 s |
| `draw()` p95 | 0.8–0.9 ms | ≤ 1 ms | ≤ 1 ms |
| Person median rank | 40.6 C / 37.6 D | tracked (the accepted miss) | C |
| Places with two live toys on two heights at once (A3) | not counted yet | if A3 is built: ≥ 4 | ≥ 4 |

**Round 4, stopped mid-round (2026-12-16) on a question about the bands.**
Steps 1 and 2 were built and measured (figures in the report, round 4):
- **The dodge rule, as written, moves the bands by itself.** With the
  round 3 game and only the new bot rule (the fan taken back), the person
  bot collapses 73% in one 20-col window on desktop (band ≤ 50%; it jumps
  into col 267 ten times), its fire held falls to 2% on a seed (band ≥ 3%),
  and shots at the careful bot fall to 2 (band ≥ 4). These bands were
  written against R3 final as the old bots measured it, so **they can't
  judge a game change once the bots dodge**.
- **The jack's fan, measured against the dodging bots,** meets its own two
  bands (near-misses 1.08 / 1.00 a hit; shots at the careful bot 11 / 6),
  but HEAD misses careful fire held on desktop (10%, band ≥ 11%), person
  fire held (2%) and the collapse window (78% desktop).
- **Both are reverted** (the code is kept in `_tools/r4-a2-wip.patch`),
  nothing of round 4 is in the tree but these bands. **The question,
  for the coordinator to settle or take to Fahad:** may round 4's bands be
  re-written against R3 final measured *with* the dodging bots, as a
  logged decision (the bot rule was written at round 0 and is unchanged;
  only the baseline it is measured from moves)? Or is the dodge rule itself
  to be changed (a logged decision too), for example "jump only when the
  shot will arrive within the jump's window" rather than "within 0.5 s"?

**Method decision (2026-12-16, the coordinator, with round 3's reviewer;
no final target is loosened, so it doesn't need Fahad): the dodge rule is
changed once, then the baseline is re-measured.** Logged before anything
is re-measured:
1. **The rule, as changed:** careful and person, on the ground (or in
   coyote time): a shot that would meet his box within the next second if
   he went on as he is (his current run or stand) is a threat. He jumps
   only if a full jump started on this frame, carried on his current run
   (simulated frame by frame from `JUMP` and `GRAV` against the shot's own
   speed and height), keeps his box clear of that shot until it has
   passed, the landing included. No fixed time window, so the rule holds
   for the soldiers' 240 px/s, the jack's 170, the fan's 130 and the
   burst's high-low pair. The person bot acts only 0.2–0.4 s after each
   shot is fired (its own generator, drawn per shot). In the air, nothing.
   While the dodge lasts (0.3 s of jump held) he keeps the run and the
   fire key he had on the frame it began. Walker and sprayer: no dodge.
2. **A dodge that would land in a hole or on a pin is declined,** and he
   takes the hit. The scorecard counts declined dodges by column (person),
   a tracked measure. If one place tops the count (col 267 is the
   suspect), that is a design finding for the layout rework or a later
   round, not something to tune away.
3. **The rule is frozen after this one change.** If the re-measure looks
   bad, the answer is the game, not the rule.
4. **Before the new baseline is used,** the round explains the odd moves
   of the first rule (shots at the careful bot down to 2, person fire held
   down to 2%) and fixes any side effect in the bot; the walker and the
   sprayer don't dodge, so their round 3 figures must come out identical.
5. **Both baselines are kept** in the bands table (R3 final as the old
   bots measured it, and as the fixed bots measure it), and the fan is
   measured alone.

**Scope, changed (2026-12-16):** round 4 is now the dodge rule and the
jack's fan only. **A3 (crossfire), A5 (the ruler-launch shooting run) and
A7 (the mouse carrying a key) are deferred to the layout rework** (Fahad
chose layout C; `LAYOUT-PROPOSAL.md`, `REVIEW-LAYOUT-C.md` and the rework
plan put them in its round 6, because their spots move with the layout).
Deferred, not dropped. Round 4's bands are re-written below against R3
final as the fixed bots measure it, and the table above is superseded
for every measure the dodge moves.

**The re-measure, and why the first rule moved things (2026-12-16).**
Scorecard in fresh copies, both cameras:
- **The walker and the sprayer** come out identical, run for run (time to
  the millisecond, kills, collapses, score, shots at them), with the old
  bots and the fixed ones. The fixed rule touches nothing it shouldn't.
- **Person fire held, 2% under the first rule, was a side effect:** in
  the air the careful policy's own branch lets go of fire and runs right,
  so every dodge dropped the fire key and ran him forward. The fixed rule
  keeps the keys he had: person fire held 3–4% / 3–5% again.
- **Shots at the careful bot, 4 → 2, is not a side effect:** traced on
  seed 1, the careful bot jumps the shelf jack's shot at col 218; that
  moves its timing so it stops the squad soldier at col 242 before his
  wind-up ends, and his burst (two of the four shots) is never fired.
- **The collapse window, 45% → 74% on desktop, is the dodge working, and
  a design finding:** the person bot now jumps the squad's shots, so three
  of its six collapses at col 244 become collapses at col 267 (the toy
  box's first guard), eight in all there. ~~No dodge was declined
  anywhere, so 267 is not about landing; it is the next wall after the
  squad.~~ **Corrected by round 4's review (S2, S3):** the careful bot
  declines a dodge at col 262 on every seed (the scorecard showed only the
  person's), and every collapse at col 267 is a fall into the hole at
  cols 265-267, from an old bot habit (below), not the toy box's guard.

**Round 4's bands, re-written against R3 final as the fixed bots measure
it** (by the same principles as the first table: the two A2 measures get
a step toward their targets, everything else no worse). *Written after
the fan's first figures were on screen: the fan was run in the same batch
as the re-baseline, so I saw them; the bands follow the first table's
principles mechanically, not the fan.*

| Measure | R3 final, old bots | R3 final, fixed bots (desktop / touch) | Round 4 band |
|---|---|---|---|
| Near-misses per hit, person (pooled) | 0.51 / 0.84 | 41/44 = 0.93 / 31/44 = 0.70 | ≥ 1.0 |
| Shots at the careful bot | 4 / 3 | 2 / 3 | ≥ 4 |
| Most person collapses in 20 cols; sections | 45% / 50%; 2 | 74% / 59%; 2 | ≤ 74% / ≤ 59% (no worse); ≥ 2 |
| Fire held, careful; person | 11–12% / 12%; 3–5% | 13% / 13%; 3–4% / 3–5% | ≥ 11%; ≥ 3% |
| Sections the person is hurt in | 3–5 | 3–5 | ≥ 3 |
| Careful time | 44.1 / 42.3 s | 43.8 / 42.6 s | 43–50 / 41–50 s |
| Decisions per 10 s; fewest | 5.7; 2 | 5.2 / 5.6; 2 | ≥ 5; ≥ 2 |
| Kill gaps; first 30 s; toy on camera; sprayer's toys; the four bots; L1 share; collapse to control | as before | unchanged but for the touch gap off the climb 2.8 s | as in the first table |
| Dodges, careful; person (tracked) | 0 | 2 / 3; 0–3 | tracked |
| Declined dodges by column (tracked) | — | none | tracked |

**Round 4, as built (2026-12-16):**
- **Kept: the dodge rule** (the bots), as changed once and now frozen.
- **Reverted, by the band rule: the jack's fan.** Measured against the
  fixed bots it missed three bands: near-misses on touch 0.84 a hit
  (≥ 1.0), the collapse window on desktop 75% (≤ 74%), person fire held
  2% on a desktop seed (≥ 3%); and the person bot's desktop collapses went
  from 23 to 40, 22 of them at cols 275–282 under the bookcase jack.
  It met shots at the careful bot (11 / 6) and near-misses on desktop
  (1.07). The code is in `_tools/r4-a2-wip.patch` (its game.js half).
- **A3, A5 and A7: deferred to the layout rework** (its round 6), as
  above.
- Figures, the trace and the checks: `EXCITEMENT-REPORT.md`, round 4.

**Round 4's review, and round 4 final (2026-12-16).** `REVIEW-EX-R4.md`:
no blockers, four should-fixes; outcomes in the report. Two are bot
fixes, logged here as decisions (the coordinator's calls):
- **S1, the code made to match the frozen rule, not a rule change:** the
  rule says "a full jump ... keeps his box clear"; the code flew a smooth
  arc through ceilings, so under the bookcase it "dodged" by rising 0 and
  24 px. Now a jump whose head meets a solid tile on the way up isn't a
  dodge, and the arc is the game's own, stepped at 1/60 s (58 px at the
  top, not 61.6; N2).
- **S2, a bot bug fixed (logged):** landing with a jump buffered from the
  air, the careful policy let go of jump, so the game fired the buffered
  jump and cut it to a 6 px hop; a gap met mid-hop then got no jump. Now,
  with a gap ahead, the careful and person bots hold a buffered jump for
  0.25 s from the landing. (Held on every buffered landing, it stranded
  the careful bot in the second duct, so it is held only with a gap
  ahead.) Walker and sprayer untouched: their runs are identical.

**Round 4 final, the bots as fixed** (scorecard, fresh copies), beside the
earlier baselines. With the S2 fix off, the same tree measures as in the
"fixed bots" column again but for the ceiling fix's small shifts, kept
for the record:

| Measure | R3 final, old bots | R3 final, first fixed bots | S2 fix off (S1 on) | **Round 4 final** |
|---|---|---|---|---|
| Person collapses (count) | 20 / 20 | 23 / 17 | 23 / 17 | **10 / 14** |
| Most in 20 cols; sections | 45% / 50%; 2 | 74% / 59%; 2 | 74% / 59%; 2 | **40% / 50%; 2** |
| At col 267 | 2 / 3 | 8 / 3 | 8 / 3 | **0 / 1** |
| Near-misses per hit, person | 0.51 / 0.84 | 0.93 / 0.70 | 0.91 / 0.74 | 0.87 / 0.71 |
| Shots at the careful bot | 4 / 3 | 2 / 3 | 2 / 3 | 2 / 3 |
| Fire held, careful; person | 11–12%, 3–5% / 12%, 3–5% | 13%, 3–4% / 13%, 3–5% | 13%, 3–4% / 13%, 3–5% | 14%, 3–5% / 12%, 3–5% |
| Person median | 40.6 C / 37.6 D | 31.1 D / 49.8 C | 31.1 D / 48.5 C | **60.0 C / 51.0 C** |
| Dodges, careful; person | 0 | 2 / 3; 0–3 | 2 / 3; 0–2 / 0–1 | 2 / 3; 0–2 / 0–1 |
| Declined dodges, careful; person | — | 262 ×6; none (both) | 262 ×6; none | 262 ×6; none |

Everything else holds as before (kill gaps 11.2 / 11.2 and 3.1 / 2.6 s,
first 30 s 7 / 8, toy on camera 57% / 65%, the sprayer's toys 5–7, the
four bots' clears, decisions 5.2 / 5.6, the L1 share 67–68%, collapse to
control ≤ 1.1 s, careful time 44.4 / 43.0 s).

**Col 267, now:** with a person who jumps a pit properly, no desktop run
and one touch run falls there. The real design finding left for the
layout rework is the **careful bot's declined dodge at col 262** (its
jump would land in the hole), and the squad (244/245) and the bookcase
(278–284) as before.

**The bands, settled (N4):** one rule, written per measure. The two A2
measures step toward their targets (near-misses ≥ 1.0, shots ≥ 4); every
other measure is **no worse than the baseline**, careful fire held
included (≥ 13%, the fixed bots' figure), as the collapse window is; the
person collapse count is tracked beside its ratio. The fan was judged
against the first fixed-bots column and reverted; it is not re-measured
here (round 4 final has no game change), and its code is kept in the
report, round 4, so it survives (N5). Round 4 final is the tree the layout
rework re-measures from.

### Round 5: layout 1, the move — its bands the C2 reference (2026-12-16)

**Read first:** `FAHAD-NOTES.md` (no stop, no direction); `ROUND-STATE.md`;
this plan's layout rework and round 5; `LAYOUT-REWORK-PLAN.md` §1–§3.
**Fahad on the desk key: none yet** (checked here and in `FAHAD-NOTES.md`).
No question was needed this round: every step was written in the plan, and
nothing went to the planner, the round 4 reviewer or the coordinator.

**Step 1, the C2 reference.** `git archive ex-r4` twice into my
scratchpad; in the second, `mk.js` then `sync.js` (`DESK_LAMP` 221,
`GRILLE_COL` 283), and the scorecard cut to the 11 sections and `CHAIR`
[176, 236]. Served by `serve.js`, freshly loaded, `EX.start()`. **It
reproduces §3 exactly, both cameras:** person collapses 6 / 4 (296 ×2, 297,
299, 317 ×2 / 293, 294 ×2, 317), 1 section, 67% / 75%; median 60.0 C /
75.0 B; near-misses 20/41 / 15/35; the sprayer 2/6 / 6/6; toy on camera
54% / 61%; kill gaps 11.4 / 11.4 and 5.7 / 5.2 s; careful time 45.4 /
43.9 s; declined dodges 277 ×6 / none. So §3 stands and the two lists
below stand unsorted.

**Step 2, the map by hand.** `build-level.js`'s data block edited by hand
to §1, every comment kept and each one naming a column corrected.
**Diff guard:** `node build-level.js` and `--upper`, project against the
reference copy: **equal byte for byte** (5904 and 9184 bytes; md5
f83b71…cbc8 and e694f4…74031), run before any scorecard run, and again
after the new rule went in.

**The scorecard, round 5 against the reference: equal run for run.** All
48 runs (four bots, six seeds, two cameras), every field compared
(`kills`, `secs`, `deaths`, `deathCols`, `firedAt`, `nearMisses`, every
share, `declined`, …): **0 differences** but the rank score, which moves
only by the time bands (below). Both person medians are unchanged
(60.0 C / 75.0 B). The rank scores that moved, by +0.23 to +0.56: careful
99.77 → 100.00 A (all six desktop); desktop person seeds 2, 4, 6 (seed 2
39.77 D → 40.32 C, the one letter that moved); desktop sprayer seed 6;
touch sprayer all six (57.70 → 58.26 C); touch person seeds 1 and 2. The
only check that reads them is `[rank]`, and its figures are the
reference's (below).
- **New, tracked: where the fewest-decisions 10 s falls:** cols **139–187**
  on every desktop seed, **139–191** on every touch seed: from the first
  jack across the shelf pair and the runway mouse to the chair's foot.
  Round 6's window.

**Against `ex-r4`'s bands,** as the plan sorted them before building:
*met, and still met:* walker 0/6, careful 6/6, person 6/6; kills in the
first 30 s 8 / 8; decisions 5.1 / 5.7; the kill gap not spanning the climb
5.7 / 5.2 s; careful fire held 13% / 12%, person 3–5% / 3–6%; the
sprayer's toys 7–9 / 6; careful time 45.4 / 43.9 s; L1 61% / 67%; sections
hurt 4–6 of 11; shots at the careful bot 2 / 4; collapse to control 1.10 s;
readability at every spot (the suites). *Missed by the layout itself*, each
exactly as the table above predicts, with its route there: collapse
sections and window, person collapses, the touch median B, near-misses,
the touch fewest-decisions 1, toy on camera 54% desktop, the sprayer 2/6
desktop, the climb's kill gap 11.4 s, and the three suite checks.

**The three known misses fail with exactly the reference's figures.**
`test-challenge` on the reference copy with this round's test edits (and
the +1 s time bands, which the plan's careful 100.0 includes):
- `[sprayer]`: 2/6 collapsed;
- `[rank]` careful-and-sprayer: careful 100.0 A ×6; sprayer 77.5 B, 77.5 B,
  77.5 B, 30.0 D, 77.5 B, 38.5 D;
- `[toggle]`: planted 0 collapses, 375 wind to toys, 129.9 s; aim=free 13
  collapses, 1450, 290.0 s.

The project, both passes: the same three, word for word.

**Suites, twice in one page:** 374/377 both passes, the three known misses
the only failures (teach 23, desk 23, room 15, mouse 19, challenge 30/33,
game 75, feel 39, soldier 38, rusty 21, rescue 13, jack 23, audio 55). The
pane could not be shown (this session has no window); `test-audio`
finished hidden anyway, both passes.
`node build-level.js --check`: ok, 320×18 (+28 above), 3 gaps, 2 climbs,
3 shelves, 5 checkpoints. `--curve`: 102 shelf; 116 pencil; 138 jack; 150
the jack over the runway; 176 climb; 183 cushion; 192 springboard; 208 the
desk mouse; 254 two soldiers; 276 the gap the jack fires across; 289 the
toy box, as §1.

**The running drop off the desk:** off the desk's end at col 224, his front
edge comes down at **col 235.6**, the landing's flag at 238, no toy on the
landing, the floor on screen for the last 25 of 67 falling frames.

**Every new or moved check, broken on purpose** (map rules in scratch
copies of `build-level.js` and `game.js`; the rest in `_mut/` copies,
`_tools/mut-r5.js`, run from the main page one after another):
- **New rule, break 1, the jack into the arena (col 291):** only "no jack
  stands 1-6 columns past the last gap's far lip (col 282)".
- **New rule, break 2, the gap three columns left (277–279):** the new rule
  (far lip 279), and with it the lip mouse at 277 floating over the hole,
  and `raised-before-gap` at 271 (the lip mouse's wall 6 tiles before it).
- **The old rule, the runway mouse's right wall (167–168) taken away:**
  exactly the climb rule ("r" at 163 within 4 tiles of the climb at 180)
  and its twin `sight-on-climb` @ 180, as measured in the plan.
- **The five-flag limit, a sixth flag at 300:** only "6 checkpoints; two to
  five are allowed".
- **The moved hard beat, listed at 261 again:** the unlisted break
  `flag-in-range` @ 276 and "listed but breaks nothing" at 261, only.
- **`test-desk`'s camera check, a soldier put on the landing at col 245:**
  22/23, only the camera check ("toys on the landing: t@245").
- **`[burst]`, `BURST_FROM` 260 tiles:** `[burst]` fails (the late
  soldier at 257 fires 1 shot; bursting at "263 305").
- **The dodge sweep, round 3's same-bearing burst (0.2 s, no dip):** fails
  at both squad soldiers, 85 px open with one shot against 35 with the
  burst.
- **The stepped `[dodge]`, the landing test taken out of the rule:**
  fails ("at the hole: jumped true, declined 0"); the ceiling test taken
  out: fails ("under the bookcase: jumped true").
In each `test-challenge` copy the three known misses still fail. Game
changes move their figures (burstsame: the sprayer 3/6, planted 700 wind;
noland: careful 92.6 A, from collapses in the hole) and the test-only
breaks leave them as the reference.

**`draw()`, ex-r4 and round 5 at twin spots, one page session:**
**not judged.** The band asks for a shown pane, and this session has no
window, so the pane stays hidden (as round 4 found). Measured anyway, each
tree loaded four times in turn, 400 samples of 5 frames a spot:

| Spot (ex-r4 → round 5) | ex-r4 median; p95 | round 5 median; p95 |
|---|---|---|
| door 8 | 0.20–0.26; 0.38–0.62 | 0.20–0.26; 0.48–0.64 |
| duct 45 | 0.22–0.28; 0.38–0.66 | 0.22–0.28; 0.42–0.84 |
| mouse 80 | 0.20–0.26; 0.32–0.54 | 0.20–0.28; 0.40–0.68 |
| shelves 110 | 0.32–0.50; 0.88–1.16 | 0.26–0.32; 0.90–1.00 |
| chair 128 → 184 | 0.48–0.78; 1.38–1.64 | 0.50–0.80; 1.10–1.68 |
| desk 150 → 206 | 0.42–0.58; 0.94–1.58 | 0.42–0.72; 0.96–1.54 |
| pencils 185 → 121 | 0.22–0.28; 0.42–0.86 | 0.24–0.30; 0.84–0.94 |
| toy box 290 → 305 | 0.30–0.38; 0.82–1.02 | 0.30–0.56; 0.82–1.14 |

The medians match twin to twin. The p95s swing as much between loads of
one tree as between the trees (an earlier 120-frame pass read ex-r4's desk
at 0.8–4.1 ms). The pencils' twin is not the same view: [121, 0] also has
flag 118, the shelf's end and the new socket in frame. **The shown-pane
measure is open, for the reviewer** or the next session with a window.

**The eight stills** (`scorecard/ex-r5-contact.png`, at the new
spots): the door, the first duct, the mouse and radiator, the shelves; the
chair at 184 with its hint; the desk top at 206 with the pins, the book
pile, the glass and the lamp at 221; the pencils at 121, flag 118 and the
second socket over them; the toy box at 305, the far corner and its pipe at
the level's new end, the bed behind the squad. Memory: 10 canvases,
3.7 MB.

**Every moved number** (old → new):

| Where | What | Old → new | Kind |
|---|---|---|---|
| `build-level.js` | `COLS` | 305 → 320 | column |
| | `SECTIONS` | 13 → 16 entries as §1 (pencils 116, jack 138, runway 150, desk +56, squad 254, gap 276, toy box 289) | columns |
| | `PITS` last | 265–267 → 280–282 | +15 |
| | `SHELVES` second | 225–231 → 155–161 | moved |
| | `BLOCKS` | runway wall 221–222 → 151–152; **new** 167–168; squad 237–238/238 → 252–253/253; 251–252 → 266–267; 255–256 → 270–271; arena 273 → 288 | moved, +15 |
| | `BOOKS` | 279–286 → 294–301 | +15 |
| | `PILES` | 121–124 → 177–180; 152–159 → 208–215 | +56 |
| | `WALLS` | 303–304 → 318–319 | +15 |
| | `DESK`, `CHAIR`, `CHAIR_RAILS`, `GLASS`, `CLIMBS`, `CABLES`, `CUSHIONS`, `DESK_PINS`, `SPRINGS` | every column +56 | +56 |
| | `TACKS` | 245 → 260 | +15 |
| | `THINGS` | flag **118 new**; pencils 188–197 → 124–133; jack 211 → 147; shelf jack 228 → 158; runway mouse 233 → 163; desk flag 136 → 192; key 157 → 213; desk mouse 164 → 220; landing flag 182 → 238; squad 242, 248 → 257, 263; key 251 → 266; flag 4 253 → 268; lip mouse 262 → 277; jack 271 → 286; bookcase jack 283 → 298; guard 290 → 305; guard mouse 295 → 310; goal 300 → 315 | moved |
| | `HARD_BEATS` `flag-in-range` | 261 → 276 (its reason: block 255–256 → 270–271) | +15 |
| | the flag limit | `> 4` → `> 5`, "two to four" → "two to five", a line "up to five since layout C" | rule |
| | **new rule** | "a gap the jack fires across" | rule |
| | comments | the shelf soldier's patrol "14 tiles short of the chair's leg" → "ended 14 … since layout C the leg is at col 180, 70 tiles on"; the book pile's "col 159" → 215; the desk top "ends at 168" → 224; the desk mouse "cols 162-168" → 218–224; the landing "179-180, measured 2026-12-11 … the pencils six columns on" → "235-236, measured in excitement round 5", with the landing's 236–240 range and why it holds no toy; round 2's fourth toy marked "on the map before layout C"; the pencils "since layout C before the chair"; the sections' comment re-ordered; the jack at 286 "not 287 … arena wall at 288"; `PAIR_REACH`'s and `CHECK_SPACING`'s reasons given their layout C figures (16 and 62; 63 and 74) | comments |
| `game.js` | the map, the upper rows | synced | — |
| | `DESK_LAMP.col` | 165 → 221 | +56 |
| | `GRILLE_COL` | 268 → 283 | +15 |
| | `RANK_FAST`, `RANK_SLOW` | 45, 90 → 46, 91, with the reason | re-baseline |
| | `BURST_FROM` | 200 tiles, unchanged; its comment says it picks 257, 263, 305 | column, kept |
| | the burst comments | "before col 242" → 257; "at cols 242 and 248" → 257 and 263 (242 and 248 before layout C) | comments |
| | the rug's comment | adds "since layout C it ends under the shelf pair; round 7 decides" (`RUG` stays 65–155) | comment |
| | **kept, classified:** `LAMP_X = 34 * TILE` (the standing lamp, cols 0–115, unmoved); "the first mouse … on the desk, 70 columns on" (a history of the sort, true of the map it names); "col 94" in the rug's colour notes (unmoved); `climbAlong`'s 16, `GUARD_TILES`, `arenaX`, every `TILE`-scaled px figure (not columns, or read off the map) | — |
| `room.js` | the bed | `Q(222)` → `Q(252)`, comment names the squad's left wall | moved |
| | the shoebox | `S(196)` → `S(236)`, comment names the measured drop | moved |
| | the slipper | `S(251)` → `S(266)` | +15 |
| | **new** second wall socket | the socket's drawing made a loop, drawn at `P(48)` and `P(140)` | stopgap |
| | the bed's foot-leg colour note | "stands right behind the jack" → "stood … before layout C" (the bed moved 30, the jack 15) | comment |
| | the far corner | from `wallW`, follows `COLS` by itself; checked on the toy-box still | — |
| | **kept:** "cols 194-204" (review 1 of the room plan's map, history) | — |
| `test-challenge.js` | `[burst]` `which` | '242 248 290' → '257 263 305' | +15 |
| | the dodge sweep's squad range | 200–260 → 250–270 tiles | moved |
| | the stepped `[dodge]` | floor 262–264 → 277–279, hole 265–267 → 280–282, bookcase 282 → 297; asks at 262/282 → 277/297. **The rule: not one line changed** | +15 |
| | comments | bookcase 279–286 → 294–301; col 267 / 265–267 → 282 / 280–282 (old figures kept in brackets); the squad wall 237–238 / col 236 → 252–253 / col 251; the stepped check's 262, 265–267, 282 → 277, 280–282, 297 | comments |
| | `[sprayer]`, `[rank]` (careful and sprayer), `[toggle]` | the known-miss note added to each text; nothing else | known misses |
| | **kept:** `LATER = 200 * TILE` (picks the same soldiers) | — |
| `test-desk.js` | the camera check | "short of the pencils" → "on the landing: clear of every toy, short of its flag" | rewritten |
| | the pencils check | reads the map: unchanged, passes | — |
| **kept, all suites:** `test-game.js` "col 250 … col 302" and "col 250" (round 2's bot history); `test-room.js` cost spots 10–200 (spread along the level, not landmarks), "cols 194-204" (history), the rug fringe 65/156 (`RUG`, unmoved); `test-mouse.js` "cols 65-155" (`RUG`) | — |
| `scorecard-ex.js` | `SECTIONS`, `CHAIR` | 10 → 11 sections as the plan; [120, 185] → [176, 236] | columns |
| | **new** | where the fewest-decisions window falls | tracked |
| | comments | "(round 5 on)" → "(excitement round 8 on)"; "(round 6)" → "(excitement round 9)" | comments |
| `_tools/harness.js`, `EXCITEMENT-SESSION-PROMPT.md` | `HX.SPOTS` | [128,−6] → [184,−6]; [150,−20] → [206,−20]; [185,0] → [121,0]; [290,0] → [305,0] | moved |
| `EXCITEMENT-SESSION-PROMPT.md` | the tag range | `ex-r0` to `ex-r10` → `ex-r13` | — |

**Decisions, logged (all the plan's own):** the rank's time bands +1 s, a
re-baseline for length, not the re-scale; `RUG` stays at 65–155; 11
sections, not 10; the second socket at `P(140)` as a stopgap for round 7.
**Mine:** the camera check's "clear of every toy" reads each toy's own
patrol bounds (`min`/`max`, a jack its spot) against the floor between the
desk's far end and the landing's flag; and the fewest-decisions print gives
the columns crossed (least to most) in the first window with the fewest.

**Not done:** the `draw()` band in a shown pane (above: no window here).
Not committed: round 5 is committed at the start of round 6, after its
review, with the layout papers. `[toggle]`'s reversal is for the
pause's `FOR-FAHAD.md` list (the plan's point 5), not written there yet:
that list is made at the pause.

### Round 6: layout 2, the spread pass — its bands written before building (2026-12-16)

**Read first:** `FAHAD-NOTES.md` (no stop, no direction); `ROUND-STATE.md`;
this plan's layout rework, round 6 and round 5's log; `REVIEW-EX-R5.md`;
`LAYOUT-REWORK-PLAN.md` §3. **Fahad on the desk key: "Yes, remove the
key"** (2026-12-16, "Decided" above). The bands are round 6's table above,
written before building and not moved after.

**Round 5 committed** as `ex-r5` (01b304e, tagged) with its review and the
layout papers, staged by name.

**Round 5's review, applied:**
- **M1, the gap rule's row:** "a gap the jack fires across" now asks for
  the jack on the floor (`t[1] === GROUND - 1`), and its message says so.
  Broken twice in scratch copies (each synced):
  - the jack at 286 moved to row 12 on a two-row block at 286: `--check`
    fails only "no jack stands on the floor 1-6 columns past the last gap's
    far lip (col 282)". With the old filter the same map passes;
  - the reviewer's cleaner break, the jack at row 12 with nothing under it:
    exactly two failures, "\"s\" at col 286 row 12 is floating" and the
    floor rule. With the old filter, "floating" alone: the jack was still
    accepted.
- **N2:** the burst comment now opens "past the desk, a soldier's wind-up
  pays out twice".
- **N3:** `_tools/sync.js` takes the tree as its argument and has no
  default. Run with none it stops with a usage line; run on a scratch copy
  it wrote that copy and left the project's `game.js` byte-equal (md5
  a76e7f…bc8d before and after). The session prompt's Appendix A still has
  the project path built in (that file is the coordinator's; not edited).
- **M3** is lever 5, below. **M2** (`draw()` in a shown pane) stays open:
  no window this session either.

**The round 5 tree, re-measured first** (a copy, freshly loaded, both
cameras): equal to round 5's log on every row. One figure the table
rounds: **the person bot's fire held on desktop seed 2 is 2.6%** (shown
"3–5%"). The band ≥ 3% is read, as before, at the table's whole percent.

**The levers, each measured alone on the round 5 tree** (copies in the
scratchpad, each freshly loaded; desktop / touch):

| Lever | Collapses; sections; window | Where | Median | Other misses | Verdict |
|---|---|---|---|---|---|
| none (round 5) | 6; 1; 67% / 4; 1; 75% | 296 ×2, 297, 299, 317 ×2 / 293, 294 ×2, 317 | 60.0 C / 75.0 B | — | — |
| **1. the desk key gone** | **19; 3; 37% / 16; 3; 50%** | 223 ×2, 259 ×4, 265 ×3, 282, 296, 297 ×2, 299, 301, 317 ×4 / 223 ×2, 260 ×4, 282 ×2, 293 ×3, 294 ×3, 317 ×2 | **40.6 C / 47.1 C** | person fire held **2.3%** on desktop seed 2 (band ≥ 3%; 2.3, 2.7, 2.8 on three desktop seeds at one decimal); `[rank]` person **37.8 D** in the suite (a 4th suite failure: the same six desktop runs, the mean of the two middle ones, where the scorecard takes the upper middle, 40.6 C). The sprayer's D runs score lower, 27.5 / 32.5 on seeds 4 and 6 (reference 30.0 / 38.5): toward its check, not a miss (review 6, M1) | **reverted: points 3 and 4** |
| 2. the runway's wave, built (wake 1.2 s / 100 px) | 6; 1; **83%** / 6; 1; 67% | 297, 299, 300 ×2, 317 ×2 / 293 ×2, 294 ×2, 317 ×2 | 60.0 C / 75.0 B | careful kills in the air **3** on desktop (band ≥ 4) | fails points 1 and 3 |
| 2. ...its one tuning pass (wake at 160 px) | 6; 1; 67% / 4; 1; 75% | as round 5 | 60.0 C / 75.0 B | careful kills in the air **3** on desktop | **reverted: points 2 and 3** (budget spent) |
| 3. the squad's wave, built (263 after 257, 1.2 s / 100 px) | 9; 1; 67% / 16; 1; **81%** | 283, 293, 296, 299, 300, 317 ×4 / 293–299 ×13, 317 ×3 | 50.8 C / 55.2 C | person fire held 2.5% / 2.3% (band ≥ 3%) | fails points 1 and 3 |
| 3. ...its one tuning pass (wake at 160 px) | 11; 1; 64% / 16; 1; 75% | 293, 296 ×2, 297, 300, 317 ×6 / 293 ×2, 294, 295 ×3, 298 ×5, 299, 317 ×4 | 48.3 C / 54.8 C | person fire held **2.3% / 2.2%** (band ≥ 3%) | **reverted: point 3** (budget spent) |
| 4. A5, the book-pile soldier (col 211) | — | — | — | **the gate:** `[readable]` "col 211 0.000-0.000: winding 80+, march or stand 103 FAILS", as review 2 measured | **reverted at the gate** (no scorecard) |
| 5. flag 118 → 121 (M3) | 6; 1; 67% / 4; 1; 75% | as round 5 | 60.0 C / 75.0 B | none: equal to round 5 on every row | **kept, as a review fix, not a spread lever** (the coordinator's ruling, below) |

Every other band held for every lever not marked above: clears 6/6, toy
on camera, near-misses (the key 0.64 / 0.57), the sprayer, the kill gaps,
careful time and L1 share. The waves added declined dodges at col 151 /
152 on every seed (the runway wave: the shelf jack's shot, with the
runway wall's block where the jump lands).

**The desk key's line:** Fahad said yes; it is **reverted by the keep
rule**, on points 3 and 4, not on fire held alone. The coordinator's
ruling covered "fire held its only miss"; it misses one more. **Its misses
are two** (corrected after review 6, M1; first written as three):
- **person fire held under 3%:** 2.3% on desktop seed 2, the one seed under
  3% at whole percent; at one decimal, three desktop seeds are under 3.0
  (2.3, 2.7, 2.8; the round 5 tree has one, 2.6);
- **the person bot's rank in the suite, D:** 37.8, the mean of the two
  middle runs of the same six desktop runs that the scorecard reads as
  40.6 C (it takes the upper middle). 2.2 points under the C line.

The sprayer's D runs score *lower* with the key (30.0 → 27.5, 38.5 →
32.5), which is what its check asks for: not a miss. It goes first on the
pause's `FOR-FAHAD.md` list with both tables (the round 5 tree's row and
the key's, above) and its two misses: "the key wins the spread back (3
sections, 37% / 50%), at fire held just under 3% on three seeds and a
person rank 2 points under C in the suite; keep it anyway?" Its copy is kept in the log: one line of `THINGS`,
`[213, -18, 'k']` removed, the map's rules all pass.

**The waves, as built** (the code, for the record; reverted with its
copy): `WAVES = [[sleeper col, lead col]]`, `WAKE_BEAT` 1.2 s,
`WAKE_NEAR` 100 px edge to edge across the floor, `WAKE_TELL` 0.35 s;
`sealed()` grows `e.asleep || e.waking > 0`, which gives the spec's
"no target, no touch, bullets glance, the music doesn't count it" through
the code that already reads `sealed`; asleep, a toy counts its lead's
stopped time every frame and wakes only on screen; the tell is a 3 px hop
in place, drawn in whole pixels, its art not advanced while asleep. No bot
code changed: the bots' target scan is `aimTarget()`, which skips sealed
toys, as the plan's bot rule asks. One tuning pass each, as the budget
says: the wake radius 100 → 160 px, so the second toy wakes while the
first is still up.

**The pattern under every lever** (measured, for the pause): each lever
that makes the middle lethal (the key, the squad's wave) brings the person
bot's fire held under 3% on a seed. The reference already sits at 2.6% on
desktop seed 2. Fire held is a share of the run's frames, and a run with
more collapses has more frames spent down, walking back and on climbs.

**A3, counted** (new, `build-level.js`, printed by `--curve`): a place is
a set of toys each within `AIM_RANGE` of another (a walker's nearest
patrol end, a jack's spot), on rows two or more apart, **with a clear
line between them** (the game's `clearShot` in 8 px steps, between the
nearest points of their beats; the planner's addition). **The round's tree
holds 1:** the runway (the jacks at 147 and 158, the mouse at 163). Without
the sight line it was 2: the floor mouse at 94 and the shelf soldier at
110 also counted, but the mouse's back wall at 100–101 stands between
them. **Band ≥ 4: missed**, graded at the round's end (the planner), and
no lever lowered it. A floor guards it: `A3_PLACES = 1`, and `--check`
fails below it. Broken in scratch copies:
- the shelf jack 158 put on the floor: only "0 places with toys on two
  heights at once (A3); the map held 1 at excitement round 6";
- the shelf jack 158 taken away: the same, only;
- the sight line, the other way: the wall at 100–101 taken away, and the
  count rises to 2 (94, 110; 147, 158, 163).

The plan's other A3 candidates (the shelves with the
run-down toy, the lip with the bookcase) need a toy added or moved, and
the round has no lever for that, so they were not tried.

**Respawns, probed** (M3, measured on the round 5 tree): respawn at each
flag, with only the toys behind the flag alive, and stand 5 s:

| Flag | Shots | Wind after | Toys behind |
|---|---|---|---|
| 55 | 1 | 50 | 30, 50 (the duct soldier) |
| 118 | 1 | 75 | 50, 78, 94, 110 (the shelf soldier) |
| 119 | 1 | 75 | same |
| 120 | 0 | 100 | same |
| 121 | 0 | 100 | same |
| 192, 238, 268 | 0 | 100 | — |

So flag 55 has the same fault as 118, and has had it since before layout C.
**Its cause** (corrected after review 6, m2): the duct soldier patrols
through flag 55 itself. Standing there, you take a point-blank shot (fired
from col 55, 3.7 s after the respawn), then he walks into you (4.6 s), 25
wind each, 100 to 50 in 5 s. Not a shot from behind: a fix would be to his
patrol or the flag, not a "behind the flag" rule.
A "behind the flag" rule over every flag would fail on it. By the
coordinator's ruling, flag 55 is not changed this round and no rule over
every flag is added; flag 55 goes to the pause list as a fairness note.
**On the round's tree (flag 121):** 55: 1 shot, wind 50; 121, 192, 238, 268:
no shot, wind 100.

**Questions, and the answers** (asked while working; I went on around them):
- **To the planner** (`local_045c3ae2…`): is the A3 band a gate under keep
  point 3 for every lever, and is the count static or live; the wave's
  100 px and its tell; whether "met" means "no worse than the round 5 tree"
  for rows the reference misses. *My cautious readings*: A3 counted
  statically and graded at the round's end; 100 px edge to edge, the tell
  a hop with no text or symbol; a row the reference itself misses is met if
  no worse than it. **Answered: all three right,** with one addition, a
  clear sight line for A3 (built, above). Rows with an absolute band that
  round 5 meets stay absolute, person fire held ≥ 3% among them. The
  coordinator let the answers stand.
- **To round 5's reviewer** (`local_453050e3…`): M3's rule, and M1's break.
  *My calls:* M1 broken as the review describes; M3's behind-the-flag rule
  not built (flag 55, above). **Answered: agreed on both,** with a cleaner
  M1 break (run, above). Its rule was "build it only if the flag moves";
  the coordinator's later ruling (no rule over every flag) takes it.
- **To the coordinator** (`local_2b5223e0…`), as keep-rule calls: the key
  misses more than fire held, so is it still the pause's first item; and a
  waiver of point 2 for flag 121, M3's fairness fix. **Ruled:**
  - **the key:** reverted, first on the pause's `FOR-FAHAD.md` list with
    both tables and all its misses in plain words (written then as three:
    fire held 2.3% on one seed, the person bot ranks D in the suite, the
    sprayer ranks worse; review 6's M1 corrected them to two, above). It
    wins the spread back but makes the level harder than the bands allow.
    Fahad decides at the pause;
  - **flag 121: kept.** "A review fix, not a spread lever: it measures
    identical to the round 5 tree, so it is kept." Flag 118 was new in C2,
    not one Fahad placed. `build-level.js` has the flag at 121 with the
    respawn figures in its comment, and `CHECK_SPACING`'s comment 66 and
    71 (55 → 121 → 192);
  - **flag 55:** unchanged, a fairness note for the pause, no rule over
    every flag.

**The headline grades the round: missed.** 1 section, 67% / 75% in one
window; person collapses 6 / 4 (band ≥ 7 / ≥ 9); the touch median 75.0 B
(band < 70). No lever passed the keep rule, so the round's tree measures
as round 5's, run for run (flag 121 changes only where a collapse
replays, and none falls between 118 and 121). It goes to Fahad at the
pause, with the desk key's table beside it. The layout stays.

**The proof, on the round's tree** (round 5's play, flag 121, M1's rule,
N2's comment, the A3 count; the project served on 127.0.0.1:8125 and 8126,
re-run after the flag moved):
- **Suites twice in one fresh page: 374/377 both passes,** identical, the
  three known misses only, word for word the reference's (`[sprayer]` 2/6;
  `[rank]` careful 100.0 A ×6, sprayer 77.5 B ×4, 30.0 D, 38.5 D;
  `[toggle]` planted 0 collapses, 375 wind, 129.9 s; free 13, 1450,
  290.0 s). teach 23, desk 23, room 15, mouse 19, challenge 30/33, game 75,
  feel 39, soldier 38, rusty 21, rescue 13, jack 23, audio 55. Run on the
  tree before the flag moved and again after, both times the same. The
  no-key copy, one pass: 373/377 (`[rank]` person the fourth).
- `node build-level.js --check`: ok, 320×18 (+28 above), 3 gaps, 2 climbs,
  3 shelves, 5 checkpoints. The map differs from round 5's only by the
  flag (md5 bf7841…c3b2; the upper rows equal, e694f4…37a1). `--curve`
  adds the A3 line.
- **The scorecard, both cameras, freshly loaded, flag 121:** equal to round
  5 on every row, person fire held per seed included (above).
- **New checks broken on purpose:** the gap rule's row (M1, twice) and the
  A3 floor (twice, plus the sight line shown to bite), above. The waves had no check to break: they were
  reverted before one was written.
- **Switches both ways:** none exists yet (`addSwitch` has no caller).
- **The eight stills:** `scorecard/ex-r6-contact.png`, the same eight spots.
  The one change on screen: the pencils still (121) now has the flag under
  the hero. Memory: 10 canvases, 3.7 MB.

**Not done:** `draw()` in a shown pane (M2: no window). Not committed:
round 6 is committed at the start of round 7, after its review.

**Round 6's review** (`REVIEW-EX-R6.md`, lens new player, by
`local_73bdd670-db92-4d5a-b05f-a5aba7de5d29`; no blockers), **applied by
round 7's builder before the tag**, on the coordinator's rulings:
- **M1, the key's misses:** two, not three. Corrected in the key's row and
  line above, the coordinator's ruling above (marked), the report's key
  bullet and the pause list. The ruling and the revert stand.
- **M2, A3's two named candidates,** each built alone on the round 6 tree,
  measured once, under the keep rule (desktop / touch; a fresh page each,
  the round 6 tree re-measured beside them and equal to this log):

  | Candidate | A3 | Person collapses; sections; window | Median | Other | Verdict |
  |---|---|---|---|---|---|
  | none (round 6) | 1 | 6; 1; 67% / 4; 1; 75% | 60.0 C / 75.0 B | sprayer 2/6 / 6/6; near-misses 0.49 / 0.43 | — |
  | **the shelves with the run-down toy:** a mouse on the floor under the shelves, `[104, 14, 'r']`, penned by a one-tile block at 110 (at 112 it could see the pencil at 124, and `--check` failed) | **2** (104, 110) | **3**; 1; 67% / 4; 1; 75% | **61.8 C** / 74.1 B | sprayer **0/6** / 6/6; near-misses 0.88 / **0.42** | **reverted: points 1, 2 and 3** |
  | **the lip with the bookcase:** a jack on top of the bookcase, `[295, 10, 's']` (no arena toy moved; the lip jack may not leave the floor, review 5's M1) | **1**: the bookcase stands between it and both floor jacks | **3**; 1; 67% / 4; 1; 75% | **61.8 C** / 74.1 B | sprayer **0/6** / 6/6 | **reverted: points 1, 2 and 3** |
  | **the shelves, to the planner's spec** (answered after the round, below): `[104 → 110, 14, 'r']`, against a two-column wall `[14, 111, 112]`, col 113 clear | **2** (110, 110: the mouse and the shelf soldier see each other) | **2**; 1; **50%** / 4; 1; 75% | **61.8 C / 76.5 B** | sprayer **0/6** / 6/6; near-misses 0.88 / 0.46; person fire held 4.0 2.9 3.8 4.9 3.4 4.4 | **reverted: points 1 and 3** (fewer collapses, a higher median on both cameras, the sprayer 0/6), though it lowers the desktop window |

  All three make the desktop run easier (fewer collapses, a higher median,
  the sprayer no longer collapses), and none moves the headline to a
  second section. **The planner's answers** (`local_045c3ae2…`, after
  round 7 was built; the coordinator agreed): build the shelves mouse at
  110 against a two-column wall at 111–112 (built and measured once, the
  last row, and reverted); and **don't build the lip with the bookcase**:
  "not built: its only high spot is the arena's bookcase; to the pause as
  a question, with the A3 count beside it". My jack-on-the-bookcase row
  above was my own reading, measured before that answer; it stands only as
  a record, and the candidate goes to the pause. **A3 stays
  at 1 place, against a band of 4: missed,** and it goes to the pause with
  the headline. Neither was re-banded or re-placed after measuring. The
  placements were my readings of the plan's two phrases; I asked the
  planner (`local_045c3ae2…`) to confirm them while I measured (the
  answer is logged in round 7's entry).
- **m1, flag 121 unguarded:** `test-game.js` now respawns you at the flag
  past the shelves, with only the toys behind it up, and asks for no wind
  lost in 5 s standing. Pinned to that flag alone (not a rule over every
  flag; flag 55 stays a note). Passes on the tree: "flag at col 121, 5 toys
  behind it up, 0 hits, wind 100" (76/76). **Broken on purpose** with the
  flag back at 118 in a synced copy: fails, alone, "flag at col 118, 5 toys
  behind it up, 1 hits, wind 75" (75/76, three times running).
- **m2, flag 55's cause:** corrected in the respawn note above and the
  report: the duct soldier patrols through the flag.
- **m3:** the tools cited in this log and the report (`_tools/wave-r6.js`,
  `_tools/sync.js`, `_tools/r4-a2-wip.patch` and the rest) are **local
  only: `_tools/` is kept out of git by design** (`.git/info/exclude`).
- **Nits:** N1, the flag's comment now says columns 120-121; N3, the A3
  paragraph split; N4 (the reviewer's id) is above; N2 (pin A3's place
  list) not done, as the floor already bites; N5 is the staging, by name.
- **m4** (`draw()`): the coordinator's ruling for round 7 is to measure it
  hidden on `ex-r6` and round 7 and log the band as not judged (round 7's
  entry).

### Round 7: layout 3, the room behind it — its bands written before building (2026-12-16)

**Read first:** `FAHAD-NOTES.md` (no stop, no direction); `ROUND-STATE.md`;
this plan's layout rework, round 7 and round 6's log; `REVIEW-EX-R6.md`;
the session prompt's hard rules. **Round 6's review applied and `ex-r6`
committed first** (0a1fe01, tagged; round 6's entry above).

**The bands** (the plan's round 7 list, restated before the room was
touched in the project; first drafts of the bag were tried in a scratch
copy while the A3 candidates ran):
- **every play measure as round 6 final, run for run:** the scorecard's
  48 runs (four bots × six seeds × two cameras), every field of `DG()`,
  equal to `ex-r6`'s; any difference is a bug, found and fixed;
- **the suites:** 375/378 twice in one page (round 6's 374/377 plus m1's
  probe), the three known misses only, word for word;
- **`test-room` coverage:** at most 1% of camera places bare, no bare run
  over a screen;
- **readability ≥ 70% at every spot** (`test-room`'s `[readable]`, every
  toy and the hero, desk and chair included), and every soldier's
  `[readable]` in `test-challenge` on its own;
- **`draw()` p95 at the eight spots, as round 5's band:** needs a shown
  pane. With no window, measured hidden on `ex-r6` and on this round, and
  logged as **not judged, for the coordinator** (the coordinator's ruling);
- **the layers baked once** (`[baked]`);
- **the room's rules and the content limits,** read: one depth per object,
  nothing in the play band that looks climbable and isn't, nothing that
  moves in a bullet's colour or size, pre-rendered; no writing, nothing of
  Toy Story, pixel art at this resolution.

**What was built** (`room.js`, `game.js`'s rug, the two room tests' pinned
columns; nothing in play):
- **The stretch behind the pencils, the first jack and the shelf pair
  (116–175) has a landmark of its own: a school bag** dropped against the
  wall, at the furniture's depth (0.72, the bed's), in place of round 5's
  stopgap second socket at col 140 (the first socket, at 48, stays). A
  plain canvas backpack seen from behind, 26 × 30 cm at its depth (139 ×
  160 px), centred on col 146: a domed top sagging to one side, the carry
  loop, two shoulder straps bowing down its back to dull buckles, one strap
  trailing out along the floor. Stepped in whole pixels, no ledge or rung,
  no writing or badge, a dusky brown-plum (`#4e3d4a`) that no toy, bullet
  or the hero's navy shares. A first draft (30 × 34 cm, flat-topped, slate
  teal, a front pocket) read as a cabinet in the stills, and was redrawn
  before any measurement.
- **The rug ends at col 166, not 155:** at the runway mouse's right wall
  (167–168), so the shelf pair's floor is one surface (it ended half-way
  along the mouse's runway) and the chair climb starts on bare boards. No
  block changes its paint: the blocks at 151–152 were on the rug before,
  and 167–168 are off it now as then. `test-room`'s pinned columns move with
  it: `P1` 166, the right fringe at `167 * TILE + 1`, the blue-block rule
  to col 166; `test-mouse`'s rug note says 65–166.
- **The slipper** (things layer, 0.85) moves from col 266 to 243, by the
  head of the bed, just short of the squad's wall (252–253). At 266 (round
  5's shift) it lay behind flag 4, the key's block and the lip mouse's
  wall, its white collar beside the flag's paper; at 246 (tried) its collar
  tucked behind the wall's blocks.
- **Composed where they stand, read in the stills and left:** the bed
  starts at the squad's left wall (252) and runs over the squad, the last
  gap and the arena to the corner; the shoebox stands at the landing,
  behind the landing flag; the grille leans on the skirting beside the
  duct it came off (280–282), at 283; the radiator (92) and the first
  socket (48) are as they were.
- **The desk lamp over the moved desk:** stands on the desk top at col
  221, its whole shade on screen with him there, 90 px tall, glow 170 px,
  the nearest jack 1385 px away (`test-room` `[lamp]`, and the still). It
  is a plain stick lamp, not an articulated one.
- **Contrast at every spot a toy can stand:** no new spots (round 6 kept
  no toy). `test-room` `[readable]`: 57 places, the worst 78% (the mice at
  94, 163, 277 and 310), against the band of 70%. Every soldier's
  `[readable]` in `test-challenge` passes on its own (below).

**The room's rules and the content limits, read:** one depth per object
(the bag only at 0.72); nothing climbable-looking in the play band (the
bag is soft and domed, its top 160 px up, far over a 62 px jump); nothing
moves (the room is baked); no writing (`[writing]` passes); nothing of Toy
Story or the banned list; whole-pixel rectangles at the current
resolution.

**The proof, on the round's tree** (the project served on 127.0.0.1 from
copies in the scratchpad, each freshly loaded; `ex-r6` served beside it):
- **Every play measure as round 6, run for run: met.** All 48 scorecard
  runs (walker, sprayer, careful, person × six seeds × two cameras), every
  field, hash equal to `ex-r6`'s (combined 5041d8c0), on the tree before
  and after the slipper moved. `DG()` reads round 6's row exactly: 6 / 4
  collapses (296 296 297 299 317 317 / 293 294 294 317), 1 section, 67% /
  75%, 60.0 C / 75.0 B, person fire held 3.5 2.6 3.8 4.6 3.4 5.1, toy on
  camera 54% / 61%, careful 45.4 / 43.9 s.
- **Suites twice in one fresh page: 375/378 both passes,** the failure text
  identical between them and the three known misses only, at the
  reference's figures (`[sprayer]` 2/6; `[rank]` careful 100.0 A ×6,
  sprayer 77.5 B ×4, 30.0 D, 38.5 D; `[toggle]` planted 0, 375, 129.9 s;
  free 13, 1450, 290.0 s). teach 23, desk 23, room 15, mouse 19, challenge
  30/33, game 76 (m1's probe), feel 39, soldier 38, rusty 21, rescue 13,
  jack 23, audio 55. Every soldier's `[readable]` passes. (A first pair of
  passes, started before the slipper moved, was stopped and run again on
  the final tree.)
- **`test-room`:** `[readable]` 57 places, worst 78% (the mouse at 94; the
  hero by the slipper, col 246, 98%); `[coverage]` 12 landmarks, 0.0%
  bare, longest bare run 0 px; `[baked]` 0 builds in 100 frames; `[edges]`
  ok; `[lamp]` ok; `[cost]` 0.003–0.006 ms a frame for the room.
- `node build-level.js --check`: ok, the map unchanged from `ex-r6`
  (`build-level.js` not touched this round).
- **Checks broken on purpose** (copies, each in its own fresh page):
  - **the bag taken out:** `test-room` fails `[coverage]` alone, "13.6% of
    camera places under a tenth covered; longest bare run 784px from camera
    x 2240 (col 125)": the coverage check guards the new landmark;
  - **the rug back at 155** with the tests at 166: `test-room` fails
    exactly the two `[floor]` checks ("top course at cols 64/65/166/167:
    … rgb(155,106,64) rgb(155,106,64)"; "at the right #b98252").
  No new room check was written: the existing coverage and floor checks
  carry the round, re-pinned and shown to bite.
- **`draw()` p95 at the eight spots: not judged, for the coordinator.** No
  window again. Hidden, three runs each, the same eight spots: `ex-r6`
  median 0.3 ms, p95 0.8 / 0.5 / 0.8; round 7 median 0.3 ms, p95 0.9 /
  0.7 / 0.7. The medians match; the p95s are timer noise (the room is one
  blit per layer, 0.003–0.006 ms).
  - **Measured by the coordinator in a shown pane, at the pause
    (2026-12-16), on `ex-r7`:** `HX.cost()` three times, median 0.3 / 0.2 /
    0.2 ms, **p95 0.6 / 0.6 / 0.5 ms**. That's ≤ 1 ms at every run, so the
    band is **met** for rounds 5–7 (≤ 1 ms absolute; no twin needed).
- **The eight stills:** `scorecard/ex-r7-contact.png`. Against
  `ex-r6-contact.png`, pixel by pixel: the pencils cell differs by 1,879
  px (round 5's stopgap socket gone from the wall), the toy box cell by
  14 px (noise, as review 6 measured), the other six not at all.
- **A still at each re-composed landmark:** `scorecard/ex-r7-landmarks.png`
  (the bag, the rug's end, the lamp on the desk, the shoebox at the
  landing, the slipper by the bed's head, the grille by its duct).
- **Memory:** 10 canvases, 3.7 MB, on both trees in a fresh page. (Read in
  a page that had just drawn the sheets, it said 14 and 25 MB: an
  artefact of measuring there, not of the round.)
- **Switches both ways:** none exists yet.

**Questions:** one, to the planner (`local_045c3ae2…`), at the start: the
exact placements of round 6's two A3 candidates (review 6 M2), with my
cautious readings. **The answer came after the round was built** (the
coordinator agreed with it): the shelves mouse at 110 against a two-column
wall, which I then built and measured once (reverted by the keep rule:
round 6's entry); the lip with the bookcase not built, to the pause as a
question. Nothing went to round 6's reviewer
or the coordinator: no hard-rule doubt, no taste call beyond the ones
listed for Fahad, no waiver.

**The pause's `FOR-FAHAD.md` section** is written, at the top of the
file, in plain words: play the re-laid level; the figures before and
after; the desk key with both tables and its two misses, and "spacing
only" beside it; A3's one place; flag 55; `[toggle]`'s reversal; and the
open questions (the guards in turn, the rank's re-scale, the turnaround).
Taste call 12 notes the slipper's move.

**Not committed:** round 7 is committed as `ex-r7` at the pause, after its
review.

**Round 7's review** (`REVIEW-EX-R7.md`, lens art and readability; no
blockers), **applied before the tag** on the coordinator's rulings:
- **M1, the slipper reads as a step at 243:** standing there, 44 px tall
  with a white lit top, its top lined up with the squad's two-block wall
  and read as the first stair onto it. **Laid on its side:** `cm(3.5,
  0.85)`, 22 px high (about a third of the 62 px jump), a low felt hump
  stepped in whole pixels, its sole towards us, the fleece collar turned
  away to a dark rim, no flat lit top. Same felt as before (`#5d4f7e`, a
  dim `#6f6192` edge); a darker first try (`#4f4470`) was lost against
  the skirting in the still and was changed before measuring. Its mark
  (and so `[coverage]`) is unchanged. Before and after, walking in, for
  Fahad: `scorecard/ex-r7-slipper.png` (266 on `ex-r6`; 243 standing; 243
  lying), and taste call 12 rewritten around it.
- **M2:** `FOR-FAHAD.md` and the report now say the bookcase jack was
  built once in a copy and measured (3 collapses instead of 6 on the
  laptop) before the planner's "leave the arena alone", and "the sprayer
  stopped collapsing" is limited to the laptop (6/6 on the phone).
- **m1–m4,** the pause's wording: the key is in the level, and the
  question is "remove it anyway?", with his "yes" quoted alone and the
  keep rule as the rounds' own; "spacing only" no longer claims what it
  would do; the aim-switch paragraph says what planted aim was meant to
  do; the key's collapses land at the end of the desk and the two
  soldiers.
- **m5, the bag:** left as drawn; taste call 14 asks Fahad ("a covered
  birdcage?").
- **N1:** taste call 12 and the session's slipper line say "by the bed".
  **N4:** the landmarks sheet's bag cell now has the hero a few columns
  back, so the bag and the first jack show together. N2, N3: noted, no
  change. **`draw()`:** still not judged; the coordinator measures it with
  Fahad.
- **Proof after the fixes** (the final tree, fresh pages): suites twice
  in one page, **375/378 both passes**, the failure text identical and the
  three known misses at the reference's figures; `--check` ok; all 48
  scorecard runs hash 5041d8c0, equal to `ex-r6`; `test-room` 15/15
  (`[floor]` and `[coverage]` unchanged: rug 65–166 with both fringes, 0.0%
  bare; `[readable]` worst 78%, the hero by the slipper at col 246 97%);
  the contact sheet equal to round 7's first one but for 9 px of noise at
  the toy box (the slipper is in none of the eight spots).

**Committed as `ex-r7`, tagged, at the pause.** Nothing of round 8 starts
until Fahad says go.

### Round 8: wind runs down, kills wind you up (Q1) — its section written before building (2026-12-16)

**Read first:** `FAHAD-NOTES.md` (no stop, no direction); `ROUND-STATE.md`;
this plan's top sections, the bot rules, rounds 5–7's logs and Q1;
`REVIEW-EX-R7.md`; the session prompt's hard rules. `ex-r7` was already
committed and tagged at the pause (8c99d6b). The coordinator's edits made
after it (this plan, `FOR-FAHAD.md`) are kept for `ex-r8`.

**The section:** "Round 8" above, written before any code: its scope, the
switch, the off bands O1–O3, the on bands N1–N4, the tuning ladder and
when to revert. It was sent to round 7's reviewer to check before the
build (see "Questions" below).

**What was built:**
- **`game.js`:**
  - `DRAIN` 1 a second, `DRAIN_FLOOR` 25, `KILL_WIND` 8,
    `KILL_WIND_CLOSE` 14 within `KILL_CLOSE` 60 px;
  - the drain runs in `update()` while he is up and not on a climb or sunk
    in the cushion. Down, paused, on the splash or the clear, `update()`
    doesn't reach it;
  - kills wind him up in `kill()`, which only his gun calls. That arms the
    key's ratchet, so the bar winds a notch with its click, as a key's does;
  - `stats.drained` and `stats.wound`;
  - `addSwitch('drain', 'Wind runs down', 'KeyU')`.
  - With the switch off, none of these lines runs. The two new stats stay
    at 0.
- **`scorecard-ex.js`:**
  - "hurt" puts back the frame's drain and takes off its kill wind before
    comparing;
  - new fields: `drained` and `wound`;
  - new table rows: wind drained and wound (careful, person), and toys
    stopped (careful, person).
- **The suites:** each of the twelve wraps its body as `…AsWas()`, holds
  the switch off while it runs, and puts back what it found.
  - `test-teach` also repaints the switch's button after, so the pause
    screen doesn't read "off" with the switch on. A first run left it so.
  - `test-challenge`'s `botsOnly` (the scorecard's bots) is left alone. It
    plays whatever the caller set.
- **New checks (7):**
  - `test-game` `[drain]` ×5: the rate, the floor, the pauses, kills, and
    the key;
  - `test-teach` `[drain-switch]`;
  - `test-challenge` `[drain]`.
- **Two checks were amended while building** (noted in the section; the
  bands themselves didn't change):
  - `test-game`'s figures are written as numbers. Its first version read
    `DRAIN` and passed with `DRAIN = 2`.
  - `test-challenge` `[drain]` adds N3. "Clears" alone passed a drain of
    6 a second with no floor: there is no game over.

**Tuning:** none. Q1's figures met N1–N4 at the first measurement, so the
ladder wasn't used.

**The proof** (copies in the scratchpad, each served as the site's root on
127.0.0.1 and freshly loaded; `ex-r7` from `git archive`):
- **O1, met:** with `EX.start({ drain: false })`, all 48 runs hash equal to
  `ex-r7`'s on `ex-r7`'s 38 fields. Both are FNV-1a over each run's
  fields in `ex-r7`'s order, in two fresh pages: **9ac4bd52** on both.
  `DG()` reads round 7's row exactly:
  - 6 / 4 collapses;
  - 60.0 C / 75.0 B;
  - fire held 3.5 2.6 3.8 4.6 3.4 5.1;
  - careful 45.4 / 43.9 s.

  The new fields read 0 / 0 on every run.
- **O2, met:** the suites twice in one fresh page, **382/385 on both
  passes** (375 + the 7 new). The failure text is identical between passes,
  and the misses are the three known ones at their figures:
  - `[sprayer]` 2/6;
  - `[rank]` careful 100.0 A ×6; sprayer 77.5 B ×4, 30.0 D, 38.5 D;
  - `[toggle]` planted 0, 375, 129.9 s; free 13, 1450, 290.0 s.

  By suite: teach 24, desk 23, room 15, mouse 19, challenge 31/34, game 81,
  feel 39, soldier 38, rusty 21, rescue 13, jack 23, audio 55.
- **O3, met:** `node build-level.js --check` is ok, and `build-level.js`
  is unchanged from `ex-r7` (the map isn't touched).
- **The switch on** (`EX.start()`, a fresh page), desktop / touch:

  | | off (= `ex-r7`) | on | band |
  |---|---|---|---|
  | person clears | 6/6 / 6/6 | **6/6 / 6/6** | N1 6/6 |
  | careful clears; walker clears | 6/6, 0/6 | **6/6, 0/6** both | N2 |
  | person collapses, six seeds | 6 / 4 | **6 / 2** | N3 ≤ 6 / ≤ 4 |
  | person median rank | 60.0 C / 75.0 B | **60.0 C / 75.0 B** | N4 C or better |
  | person collapses by column | 296 296 297 299 317 317 / 293 294 294 317 | 296 297 299 317 317 317 / 294 317 | tracked |
  | careful wind: lowest, dips, recoveries | — | 74,0,0 / 73,0,0 every seed | tracked (target 2 dips) |
  | wind drained; wound by kills, careful | 0; 0 | 41; 67 / 39; 66 | tracked |
  | wind drained; wound, person | 0; 0 | 32–53; 32–66 / 32–39; 32–64 | tracked |
  | toys stopped, careful; person | 16; 4–7 | 16; 4–7 both | tracked (Q1: person ≥ 9) |
  | person hurt in (sections) | 4–6 of 11 | 4–6 of 11 both | tracked |
  | collapse spread (sections; 20-col window) | 1; 67% / 1; 75% | 1; 67% / 1; 50% | tracked |
  | fire held, person | 3–5% / 3–6% | 3–5% / 3–6% | tracked |
  | careful time | 45.4 / 43.9 s | 45.4 / 43.9 s | — |

  **N1–N4 met.** N3 is met with no room on the laptop: 6 against 6.
- **Tracked, and missed:** Q1's aim that the careful bot's wind dips below
  50 twice a run. Its lowest is 73–74, and it never dips.
  - The careful bot is hit twice (50 wind), stops all 16 toys (+67), and
    loses about 40 to the drain in 45 s.
  - The person bot stops only 4–7 toys, so Q1's "kills rise to at least 9"
    isn't met either. The bots' policy didn't change (no new rule), so
    their kills didn't change.
  - Both are for the end of the rounds. Round 9's tiers move the wind curve
    again. No band was written for them in round 8.
- **Checks broken on purpose** (copies, each in its own fresh page; each
  fails its own check alone):

  | Break | Fails |
  |---|---|
  | `DRAIN = 2` | `[drain]` rate: "80 -> 60.000 in 10 s" |
  | `DRAIN_FLOOR = 0` | `[drain]` floor: "30 -> 10.0" |
  | the climb and cushion pauses removed | `[drain]` pauses: "wind 79.5 … wind 79.0" |
  | the close kill gives +8 | `[drain]` kills: "close +8" |
  | the cap at 200 | `[drain]` kills: "at 95 +14" |
  | a key gives 40 with the drain on | `[drain]` key: "40 -> 79.983" |
  | the switch on key V | `[drain-switch]`: "there false" |
  | `DRAIN = 6`, no floor | `test-challenge` `[drain]`: "person collapses 37 on, 6 off". The three known misses are word for word. |
  | the suite's pin removed (`test-challenge`) | two `[rules]` checks (respawn on 49.07, not 50), and the known misses move (`[rank]` sprayer 68.2 C; `[toggle]` free 18, 1776, 360.0 s) |
  | the scorecard's "hurt" back to plain wind going down (one person run, seed 1, switch on) | sections hurt 11 of 11 ("run, first soldier, …"), against 4 fixed |
- **Switch both ways:**
  - the scorecard on and off, above;
  - `[drain-switch]` (U while paused flips it, kept as "0"; on for a device
    that never said);
  - the pause line reads "Wind runs down: on  (U)".
- **The eight stills:** `scorecard/ex-r8-contact.png`, taken with the
  switch on. Pixel by pixel against `ex-r7-contact.png`: 0 0 0 0 0 0 0 5
  (the toy box's known noise). With the switch off the sheet differs by
  7 px at the toy box and nothing elsewhere. The drain draws nothing on the
  canvas: the bar is the page's own HUD.
- **Not measured this round:** `draw()` (nothing per frame was added to
  drawing) and memory.

**Questions:** one, to round 7's reviewer
(`local_75da6a2e-43c9-4cd1-9e0c-88553d8360c8`): check the section before
the build (the bands, N3, the dips being tracked, and the suites holding
the switch off). Its answer came after the measurements: it was queued
while this session was busy, and was read from its transcript.
- **Its main point:** every on band guards against "harder", and every
  tuning step makes it easier. So a switch that did nothing, or made the
  level easier, would pass. It suggested three things:
  - a revert band: the careful bot's lowest wind lower with the switch on,
    and below 50 at least once on the middle seed;
  - a ceiling: the person bot's median rank no higher with the switch on;
  - a ladder step the other way (less wind per kill, or a faster drain).
- **Measured against it** (laptop, seeds 1, 3 and 5, lowest wind / dips
  below 50 / collapses):
  - careful: 75 / 0 / 0 off, 74 / 0 / 0 on;
  - person: 50 / 0, 25 / 3, 50 / 0 off; 35 / 2, 19 / 3, 38 / 2 on, no
    collapses in either.

  The drain bites the person bot and barely touches the careful one. Of
  the suggested bands:
  - "lower lowest wind" holds (74 < 75);
  - "rank no higher" holds (C = C, B = B);
  - "careful below 50 on the middle seed" misses, as the tracked target
    does.
  - The phone's person collapses fall from 4 to 2: on that one measure,
    the switch makes the level easier.
- **My call:** the bands stay as written, because they don't change after
  measuring. The reviewer's point and these figures are passed on. Whether
  the drain should be harsher is a matter of taste for Fahad ("on but
  gentler or harsher" is in `FOR-FAHAD.md`). The coordinator may also
  rule a harsher ladder before the tag. Nothing was reverted or retuned.
- **Its smaller points:**
  - **The suites set the switch in memory only, never stored, and restore
    it in `finally`.** So a failing suite can't leave a device with the
    drain off.
  - **Only `kill()` gives wind, and only his bullets call it.** Not the
    run-down toy, not a fall, not a toy's crossfire.
  - **The drain does run during a hit's stagger and a respawn's
    blink.** Neither is a climb or the cushion, and Q1 names only those.
    Logged, not changed.
  - **Fractional wind:** the bar rounds; the flag floor takes a
    `max`; a collapse is `wind <= 0`. Read, not tested.
  - **A reload keeping the switch, and U doing nothing outside the
    pause:** the existing `[switches]` check covers both, for every
    switch.
  - **A suite pass with the switch on, for information:** the pin break
    above is that pass for `test-challenge`. Two `[rules]` checks read
    the respawn wind exactly (49.07 against 50), and the known misses move.
    The other suites weren't run so.

**Review 8 and its fixes** (`REVIEW-EX-R8.md`, lens systems and tests;
applied by round 9's builder at the coordinator's GO, before `ex-r8`):
- **The coordinator's rulings:**
  - **M1, adopted:** `KILL_CAP = 75`. A kill winds him only to 75; a key
    still fills to 100, and a kill never lowers a key's wind. Everything
    else stays Q1's. Bands N5 (E1) and N6 (E2) added to the section.
  - **M2:** `FOR-FAHAD.md` uses the review's wording, says plainly that a
    player who stops every toy barely feels the drain and that the cap is
    what makes it bite, and states "dips below 50" as unreachable, a fact.
  - **m1:** the bar shows at least 1% while he stands (`ratchetWind`).
  - **m2:** `[drain-switch]` loads the real page with nothing kept and
    asserts the game ships the drain on.
  - **m3:** the drain rests through the respawn's 1.2 s blink
    (`player.fresh`, counted down after the drain reads it, so the frame
    the blink ends on rests too). The stagger still drains.
  - **m4:** `[drain-switch]` puts the button back where it was.
  - **m5:** no art change; taste call 15 in `FOR-FAHAD.md`.
  - **n2:** the kills check tests at 70 (+5, to 75) and at 95 (+0).
- **New and changed checks** (385 → 388): `test-game` `[drain]` gains two
  (the bar above 0% after a hit at 25.3; the flag's 50 still 50 when the
  blink ends, and 49.00 a second later); `test-challenge` `[drain]` gains
  N5/N6 (mean wind, every frame, six seeds, both bots); `[drain-switch]`
  gains `shipsOn` and `inPlace`; the kills check is restated for the cap.
  `test-challenge`'s `run()` returns `wmean`; the scorecard tracks it and
  has a row for it.
- **The cap reproduces the review's figures** (fresh page, `EX.start()`,
  desktop / touch):
  - person collapses **6 / 2**; median **60.0 C / 75.0 B**; per seed on the
    desktop 72.5 42.1 60.0 43.6 60.0 55.2 (the review's, exactly);
  - mean wind, careful **90.6 / 91.7** against 95.0 / 96.1 off (−4.4 /
    −4.4); person **60.7 / 60.4** against 67.2 / 66.9 (−6.5 / −6.5, the
    review's figure with the blink pause);
  - careful lowest wind 69 every seed; drained 41, wound 12; the sprayer's
    collapses 9 / 6. Every clear unchanged (person and careful 6/6, walker
    0/6).
- **O1, re-proved:** `EX.start({ drain: false })` against `ex-r7`'s own
  scorecard, two fresh pages, FNV-1a over each run's 38 `ex-r7` fields in
  order, then over the 48: **999c5170** on both. Drained / wound 0 / 0 on
  every run. (This hash's method differs from the round's first, 9ac4bd52;
  the agreement is what counts.) Mean wind off: 95.0 / 67.2 desktop, 96.1 /
  66.9 touch.
- **O2, re-proved:** the suites twice in one fresh page: **385/388 on both passes** (382 + the three new), the failure text identical between passes, the three known misses only, at their figures (`[sprayer]` 2/6; `[rank]` careful 100.0 A ×6, sprayer 77.5 B ×4, 30.0 D, 38.5 D; `[toggle]` planted 0, 375, 129.9 s; free 13, 1450, 290.0 s). By suite: teach 24, desk 23, room 15, mouse 19, challenge 32/35, game 83, feel 39, soldier 38, rusty 21, rescue 13, jack 23, audio 55. About 16 minutes a pass in a background tab.
- **O3:** `node build-level.js --check` ok; `build-level.js` unchanged.
- **Every fix broken on purpose** (a copy each, a fresh page each, the
  suite alone):

  | Break | Fails, alone |
  |---|---|
  | `KILL_CAP = 100` | `test-game` 82/83: kills "at 70 +14, at 95 +5"; `test-challenge`: N6 "careful 95.0 off, 96.6 on (1.6)" beside the three known misses word for word |
  | `ratchetWind` back to `Math.max(0, …)` | `test-game` 82/83: "wind 0.30, down 0, bar 0%" |
  | the blink pause removed | `test-game` 82/83: "wind 48.80… at its end" |
  | the game ships the drain off (review 8 §6's line) | `test-teach` 23/24: `shipsOn false` |
  | `insertBefore` removed, and a second switch added after the drain (as round 9's will be) | `test-teach` 23/24: `inPlace false` |
  | `DRAIN = 0` (kills only, with the cap) | `test-challenge` 31/35: N5/N6 "person 67.2 off, 67.1 on (−0.1); careful 95.0 off, 95.0 on (0.0)", beside the three known misses word for word |

  With one switch the button is last either way, so `inPlace` was broken
  with a second switch present.

**Committed** as `ex-r8`, with `REVIEW-EX-R8.md` and the contact sheet.

### Round 9: power grows, and the charge shot (Q4 and Q3) — built, measured, and reverted (2026-12-16)

**Read first:** `FAHAD-NOTES.md` (no stop, no direction); `ROUND-STATE.md`;
this plan's top sections, the bot rules, round 8's section and log, Q3, Q4
and A6; `REVIEW-EX-R8.md`; the session prompt's hard rules. Round 8's
review was applied and `ex-r8` committed first (round 8's log, "Review 8
and its fixes").

**The section:** "Round 9" above, written before any code, with bands both
ways (P2 harder; P3's ceiling and P4 easier; P5, P6, P7 doing too little),
and the ladder T1–T4. Its "measured before writing" figures (the bots' path
cells, the ruler toy off the person bot's laptop path on 4 of 6 seeds) are
from a trace on `ex-r8`. It was sent to round 8's reviewer before the
build; the answer came after the measurements (below).

**Outcome: every game change is reverted, on the coordinator's ruling.**
The working tree's code is `ex-r8`'s, byte for byte (`git diff ex-r8` is
empty for every `.js`, `.css` and `.html`). What round 9 leaves is this log,
`FOR-FAHAD.md`'s pause item, and two patches in the coordinator's shared
notes folder: `ex-r9-q4-tiers.patch` (the whole build, tiers and toys and
cork, with T1) and `ex-r9-q3-cork.patch` (the cork alone).

**What was built** (all behind one switch, on O, default on; off was
`ex-r8` exactly):
- **Q4:** two more run-down toys, the same toy, placed from a list and not
  the map, on cells all 24 careful and person runs stand on (the desk top
  at col 207, row −14; the floor at col 246); tiers 1 spread, 2 a quicker
  spring (0.2 s a shot), 3 pellets through; a hit costs one tier.
- **Q3:** full spring, fire button up 0.8 s more, overwinds (a glint, a
  rising ratchet, `Sfx.overwind`); the next pull is a cork (`Sfx.cork`,
  drawn as a plug): through toys, 2 from each, a shut jack's lid knocked
  open. The knock-back was built, then cut with the cork alone (round 8's
  reviewer: dead at 2, and T1 would have switched on unplayed behaviour).
- **A6 on the HUD:** "spread · quick · through" and "· cork"; the spring's
  pips pale gold while overwound; a once-a-run line for the first overwind.
- **The bot rule for the charge shot amended before building** (the row
  described hold-to-charge; Q3 is button-up): no new input. Confirmed in
  play: the careful bot overwinds and fires 9–10 corks a run, the person bot
  2–6, the sprayer none.
- **Checks:** `test-game` `[power]` ×5 (later `[overwind]` ×2),
  `test-teach` `[power-switch]` and `[power-hud]`, `test-challenge`
  `[power]`; each suite holding the switch off. **All 12 breaks** of the
  full build failed their own check alone (toys placed with it off; a hit
  taking every tier; tier 2 at 0.3 s; no pierce; overwind at 0.5 s; the cork
  stopped by its first toy; no knock-back; no jack opening; the game
  shipping it off; no "cork" on the HUD; overwinding never happening, which
  failed `test-challenge` `[power]` with the three known misses word for
  word). Removing `test-rescue`'s hold of the switch changed nothing (13/13):
  it is blind to the switch.

**The measurements** (fresh pages, both cameras, person collapses over six
seeds, laptop / phone; power off: drain on 6 / 2, medians 60.0 C / 75.0 B;
drain off 6 / 4):

| build | drain on: collapses; median | drain off: collapses | person highest tier | careful | misses |
|---|---|---|---|---|---|
| Q4 + Q3 as built | 4 / **0**; 66.7 C / 77.5 B | 5 / 2 | 1 on every seed | tier 3, 8 cork kills | P4, P5 |
| + T1 (cork 1) | 5 / 1; 66.7 C / 72.5 B | 6 / **7** | 1 | tier 3, 2–3 | P2, P5 |
| + T2 (tier 2 at 0.25 s) | 4 / 0 (as built) | 5 / 2 | 1 | tier 3, 8 | P4, P5 |
| + T3 (desk toy to col 150) | 4 / 0 | — | 1 | tier 3, 8 | P4, P5 |
| T1 + T3 | 5 / 1 | — | 1 | tier 3, 2–3 | P5 (P2 not run) |
| **the cork alone** (cork 2) | 4 / **0**; 60.0 C / 77.5 B | 5 / 2 | — | 7 / 9 cork kills | P4 |
| the cork alone + T1 | 5 / **0**; 60.0 C / 75.0 B | 4 / 3 | — | 2 cork kills | P4 |

- **P5, the tiers do too little for the fair bar:** the person bot never
  passes tier 1, on any seed or rung. Traced (laptop, seeds 1 and 3): it
  winds the desk toy at col 206 (28.3 s) and the desk mouse hits it at col
  223 (30.4 s); it winds the floor toy at col 245 (33.2 s) and the squad
  hits it at col 259 (34.9 s); the ruler toy (seed 1, 12.4 s) is lost to
  the jacks at col 144 (16.9 s). With "a hit costs a tier", a player hit
  about 2 s after each power-up never stacks one. Its power held: 4–19%
  against 0–10% off.
- **P4, too easy on the phone with the drain on:** 0 collapses against 2
  off, with the cork in, at 2 or at 1. Overwinding hands the person bot a
  piercing shot at the start of most fights.
- **T1's P2 miss with the drain off:** at the cork's 1, with the spread, a
  cork does less to a single toy than a spread pull's three pellets, so the
  phone's collapses at the toy box rose to 7.
- **What held throughout:** P1 (every clear; the walker 0/6), P3 (C / B),
  P6 (the careful bot's cork kills ≥ 2 every seed; the person bot fired
  2–6), P7 (the drain still bites with power on: person mean wind 5.7–7.2
  lower, careful 4.0–4.3), PO1 (power off with the drain on hashes
  4534a658 = `ex-r8` on its 41 fields; both off 999c5170 = `ex-r7`), PO3.
  The sprayer: 2 / 6 seeds with a collapse with the drain on, as off, and
  0 0 0 8 0 1 / 1 1 1 1 1 1 collapses with the cork alone.

**Questions and rulings:**
- **To the coordinator** (`ex-r9-p5.md` in the shared notes folder): P5
  missed after the ladder. I recommended waiving its person half; then,
  with the drain-off figures, P4 too. **Ruled: no waivers.** P5 is the
  band that catches a feature doing too little, and waiving it would repeat
  round 8's mistake. Revert Q4; keep the cork only if it meets its bands
  alone, as built, with the section's ladder; otherwise revert all of round
  9's game changes. The cork alone missed P4 with and without T1, so all of
  it came out.
- **Round 8's reviewer, on the section** (answered after the measurements):
  sound to build. P4 per camera is decided by one seed flipping; band it
  summed over both cameras (≥ 4 drain on, ≥ 5 off), with a "+10 at most
  over off's median" guard. The careful bot's tier 3 has little teeth; the
  person bot's +15 and P6 are the teeth. Track the person bot's time at
  tier 2. Check that the bots really overwind (they do), cut the dead
  knock-back (done for the cork alone), and check the desk toy against the
  springboard's landing (not reached). Passed to the coordinator as a band
  change after measuring; the coordinator ruled no waivers.

**Re-proof of the reverted tree** (code = `ex-r8` byte for byte):
- `node build-level.js --check` ok;
- the suites twice in one fresh page: **385/388 on both passes**, the failure
  text identical, the three known misses only (`[sprayer]`, `[rank]`,
  `[toggle]`, at their figures);
- the scorecard, fresh pages, both cameras: `EX.start()` hashes **4534a658**
  (= `ex-r8`, 41 fields); `EX.start({ drain: false })` **999c5170** (= `ex-r7`);
- the contact sheet: the code is `ex-r8`'s, so `scorecard/ex-r8-contact.png`
  stands; none was taken.

**Review 9 and its fixes** (`REVIEW-EX-R9.md`, lens new player; applied by
round 10's builder at the coordinator's GO, before `ex-r9`):
- **Verdict:** ready to commit as a docs-only round once M1 is fixed. The
  reviewer re-ran five rows of the table from the patches, all exact; the
  revert is complete (hashes 4534a658 and 999c5170, suites 385/388 twice).
- **The coordinator's rulings, applied:**
  - **M1:** `FOR-FAHAD.md`'s round 9 item says "too easy" rests on one run
    (power off's 2 phone collapses are both on seed 1), and that under the
    summed bands proposed afterwards the cork as built would have passed
    (4 ≥ 4 drain on, 7 ≥ 5 off; medians +0 / +2.5). The revert stands:
    those bands came after measuring.
  - **M2:** the item adds the reviewer's probe: a 3 s shield after each
    power-up, without the cork, matched power off's collapses on every band
    (6 / 2 and 6 / 4) and reached tier 2 on 12 of 12 runs; the 3 s was
    picked after seeing the trace. "Only a collapse costs a tier" was too
    easy (phone 0, the sprayer never collapses). The shield is presented as
    the most promising retry, for Fahad to choose. Not built.
  - **M3:** the item says a retried cork must cost something: 4 turns of
    the spring, or charging only while he stands still.
  - **m1:** the reviewer's three extra retry bands (the sprayer as a guard,
    the shield's length fixed with its neighbours, P5's person half kept)
    are in the item.
  - **The three known misses** (`[sprayer]`, `[rank]`, `[toggle]`), routed
    to round 9, are re-routed to round 12's cold whole-level review. Their
    check text in `test-challenge.js` now ends "route: round 6, then round 9,
    now the round 12 cold review" (text only). `FOR-FAHAD.md`'s pause item
    lists them as "carried; layout C causes them".
- **The hash method,** confirmed between three sessions: FNV-1a 32-bit over
  `JSON.stringify(keys.map(k => run[k]))` for each run, then over the 48 hex
  strings joined.

**Committed** as `ex-r9` (docs only, and the three check texts), with
`REVIEW-EX-R9.md`.

**Fahad's answer (after `ex-r9`, recorded by round 10's builder at the coordinator's word):** **Answered 2026-12-16: the 3 s shield after a gun power-up "sounds very promising, lets keep it for either level 2 or later".** Power tiers with the 3 s shield are parked for level 2 or later; level 1 doesn't retry them. It is in the parking lot beside A7 (see "The rounds"). No build work.

### Round 10: reasons to play well (splits, marks, the chain) — its section written before building (2026-12-16)

**Read first:** `FAHAD-NOTES.md` (no stop, no direction); `ROUND-STATE.md`;
this plan's top sections, the bot rules, rounds 8 and 9's sections and
logs, and every mention of round 10's ideas; `REVIEW-EX-R9.md`; the
session prompt's hard rules. Review 9's fixes were applied and `ex-r9`
committed first (round 9's log, "Review 9 and its fixes").

**The section:** "Round 10" above, written before any code. It covers the
scope (no switch: play must be untouched), the "play untouched" bands
R1–R3, the "doing something" bands D1–D4, and the phone bands T1–T2. Its
"measured before writing" table (chains at four windows) comes from
`ex-r9`. It was sent to round 9's reviewer before the build; see
"Questions" below.

**What was built:**
- **`game.js`:**
  - `CHAIN_GAP` 2.0 and `SPLIT_SHOW` 1.5;
  - the chain in `kill()` (`stats.chain`, `chainAt`, `chains3`,
    `chainBest`), reset on both collapses;
  - `flagSplit()` at each first flag touch (`stats.splits`);
  - `keepBest()` keeps `best.splits` (from the run that set the best time)
    and `best.marks` (ORed, never lost);
  - `marksLine()` and its line on the clear screen at y 188, 13 px;
  - the HUD's `.chain` span after the spring, and the name span showing
    the split.
- **`audio.js`:** `killToy(link = 1)`, with the struck tin and the
  triangle raised `[0, 2, 4, 5, 7, 9, 11, 12]` semitones by link. Link 1
  is the kill as it was.
- **`style.css`:** the chain (gold, bold) and the split's two colours.
- **`scorecard-ex.js`:** a `chainBest` field and a "longest chain" row
  (`chains3` already read `stats.chains3`).
- **New checks (5):** `test-game` `[chain]`; `test-audio` `[chain-pitch]`;
  `test-teach` `[splits]`, `[marks]`, `[hud-phone]`.
- **Amended while building** (the bands themselves didn't change):
  - **`[splits]` scripts the run.** It touches the five flags in turn,
    10 s apart, then clears, twice. It doesn't use a careful-bot run:
    test-teach has no bots. The bots' splits are D3, measured with the
    scorecard's own bots.
  - **`[chain-pitch]`'s "sample for sample" is within 1e-6.** Two renders
    of the same call differ by about 1.5e-8 (floating point), so its
    first, exact version failed on identical code.

**Tuning:** none, as the section says.

**The proof** (the project's dev server, port 8083 for this session;
every bot run in a freshly loaded page):
- **R1, met.** The hash method is the plan's (FNV-1a over each run's
  fields, then over the 48 joined).
  - `EX.start()`, 41 fields with `chains3` read as `null`: **4534a658**
    (= `ex-r8`).
  - `EX.start({ drain: false })`, 38 fields, `chains3` as `null`:
    **999c5170** (= `ex-r7`).

  Play is untouched.
- **R2, met:** the suites twice in one fresh page, **390/393 on both
  passes** (388 plus the five new checks), with the failure text identical
  between passes. The three known misses are word for word at their
  figures:
  - `[sprayer]` 2/6;
  - `[rank]` careful 100.0 A ×6, sprayer 77.5 B ×4, 30.0 D, 38.5 D;
  - `[toggle]` planted 0, 375, 129.9 s; free 13, 1450, 290.0 s.

  By suite: teach 27, desk 23, room 15, mouse 19, challenge 32/35, game
  84, feel 39, soldier 38, rusty 21, rescue 13, jack 23, audio 56. About
  18 minutes for both passes in a background tab.
- **R3:** `node build-level.js --check` is ok, `build-level.js` is
  unchanged, and the map is byte-equal to `ex-r9`'s.
  - **The contact sheet's band was worded wrong.** The unseeded sheet
    (`scorecard/ex-r10-contact.png`) differs from `ex-r8-contact.png` by
    **10 px** in the toy-box cell (0 elsewhere), and the band allowed the
    "known noise" of ≤ 7.
  - **Two unseeded sheets of this same tree differ by 12 px** in that
    cell, so 7 was a guess at the noise, not its size.
  - **Seeded the same way** (`Math.random` seeded before the sheet), this
    tree's sheet and an `ex-r9` archive's are **equal in every cell (0
    px)** (`ex-r10-contact-seeded.png`, `ex-r9-contact-seeded.png`).

  Nothing new is drawn on the canvas in play.
  - **The coordinator's ruling: R3's instrument was too noisy (12 px
    self-difference); measured seeded instead: 0 px, met. The band is
    unchanged.** It is a fix to the measuring instrument, not a waiver.
    From now on, contact sheets are compared seeded.
- **D1, met.** The careful bot reaches ×3 **2 / 3** times a run on every
  seed (laptop / phone). The person bot reaches ×2 on 5 of 6 / 6 of 6
  seeds (longest chains `313232` / `233333`).
- **D2, met.** The careful bot's longest chain is 3 / 4 on every seed,
  and the sprayer's is 2 on all 12 runs.
- **D3, met.** Two passes of careful and person, six seeds, both cameras,
  with a test best (48 runs):
  - every run touched 5 flags and showed a split at each, for **90 frames
    (1.5 s) each**;
  - every split after a best was stored is signed;
  - the first run (no best) shows times.
- **D4, met.** Over both cameras:
  - "EVERY TOY": careful 6 / 6 and 6 / 6; person 0 / 6 and 0 / 6 (it
    stops 4–7 of 16);
  - "NO COLLAPSE" appears exactly on the runs with 0 collapses: careful
    12 / 12; person 3 / 6 on the laptop and 5 / 6 on the phone;
  - the other runs show "not yet".
- **T1, met.** `[hud-phone]`: at 740×360 the HUD's widest ends at x 469
  against the icons at 604; with a split up, 434. At 844×390, 469 and 434
  against 708. HUD words are 12 px. `[marks]`: the line is at y 188,
  between the stats (170) and the best line (210), 277 px wide.
  `[pads]` and `[text]` pass.
- **T2:** `scorecard/ex-r10-phone-hud.jpg` (740×360, touch: "×3" in gold
  after the spring, "flag 3 −0.8" in pale green in the name's place) and
  `scorecard/ex-r10-phone-clear.jpg` (the clear screen: "EVERY TOY" in
  gold, "no collapse: kept from before", "longest chain ×4"). Read by eye:
  both fit, nothing overlaps, and nothing is written in the room.
- **Tracked:**
  - the plan's "chain ×3 or more, careful, ≥ 3 a run" is 2 on the laptop
    (missed) and 3 on the phone;
  - the person bot's chains3 is `101010` / `011111`.
- **A finding the bands don't cover: the splits reward rushing.** With
  the careful bot's run as the best, the person bot reads **faster at
  every flag** on every seed (−0.2 to −1.4 s): it skips toys the careful
  bot stops. "EVERY TOY" is the counterweight, and the rank still weighs
  toys at 40 of 100. Passed to `FOR-FAHAD.md` as a question.
- **Checks broken on purpose** (a copy each, in a frame of its own; each
  failed its own check alone):

  | Break | Fails, alone |
  |---|---|
  | `CHAIN_GAP = 3.0` | `[chain]`: "2.1 s later ×3 … after a 2.1 s gap 4" (83/84) |
  | the collapse no longer resets the chain | `[chain]`: "down true, chain 2, next kill 3" |
  | `Sfx.killToy()` given no link | `[chain]`: "links ,,,,," |
  | the scale's third step 3 semitones, not 4 | `[chain-pitch]`: "2.99 semitones" (55/56) |
  | `SPLIT_SHOW = 3` | `[splits]`: still shown at 1.6 s (26/27) |
  | the best's splits not kept | `[splits]`: "stored undefined", the second run shows times |
  | the marks kept from this run only | `[marks]`: kept `{"every":false,"clean":false}` after a run with neither |
  | the marks line at y 206 | `[marks]`: "y 206 between 170 and 210" |
  | the chain at 10 px | `[hud-phone]`: "smallest 10px" at both sizes |
  | the chain padded 140 px right | `[hud-phone]`: "right 609, icons from 604" |

  The last one was first made with 60 px, which didn't reach the icons
  (529 against 596) and so broke nothing the check guards. It was remade
  at 140 px.
- **Not measured this round:** `draw()` cost (nothing per frame was added
  to the canvas; the HUD is DOM, touched only when a value changes) and
  memory.

**Questions:** one, to round 9's reviewer
(`local_921d36f6-f0b0-4f5f-8922-7e78821cbae1`): check the section (the
fixed 2.0 s window with "≥ 3" tracked; "no switch, play untouched"; D1–D4's
teeth; T1–T2).

**Its answer** arrived after the measurements. It was queued while this
session was busy, and was read from its transcript. (The same message arrived later through the queue, adding two measured
figures. "NO COLLAPSE" is earned by the person bot on 3 of 6 laptop seeds
and 5 of 6 phone seeds with the drain on, and 3 / 4 with it off. D1's
person half had a measured figure before writing, in the raw trace behind
the table: longest chains `313232` / `233333` at 2.0 s, so ×2 was reached
on 5 / 6 seeds. It wasn't printed in the section, and should have been.) The bands stay as
written: they don't change after measuring. What follows is how each point
was weighed.
- **The 2.0 s window, with "≥ 3" tracked:** right, it says, because it is
  P7's figure and not fitted. It notes that the person bot's chains are
  the same at every window from 1.5 to 3.0 s, so the chain is feedback for
  a good player. Agreed, and logged.
- **"No switch, play untouched":** it holds (nothing new draws on
  `Math.random`). But R1 can't hear the rising kill pitch, and Fahad can't
  switch it off to compare, so his item now names it. A hit that doesn't
  collapse him leaves the chain alone, as built: only the two collapse
  lines reset it.
- **D1–D4 check that the features work more than that they bite.** The
  careful bot's halves of D4 were met before building. "EVERY TOY" is the
  real separator (person 0 of 12). "NO COLLAPSE" barely separates on the
  phone (5 of 6). Agreed, and logged as the band's limit.
  - Its suggested band (the person bot sees ×2 on screen on 4 of 6 seeds)
    is D1's person half as written. On screen it is the same thing: the
    HUD shows ×n whenever the chain is 2 or more within 2.0 s. Met at
    5 / 6 and 6 / 6.
- **T2's "read by eye" can't fail.** It suggested three things:
  - **contrast ≥ 4.5 for the split's colours and the ×N.** Measured,
    tracked and not a band: WCAG contrast against the canvas pixels behind
    the HUD (cols along the level, the HUD's band), at the brightest 1% /
    5% / median, with the text shadow not counted:
    - the HUD's existing white: 2.10 / 2.86 / 8.79;
    - the existing gold (also the ×N's): 1.81 / 2.47 / 7.58;
    - the new pale green: 1.84 / 2.51 / 7.70;
    - **the new pale red: 1.14 / 1.55 / 4.77, the weakest of the four.**
    For round 10's reviewer, under the phone lens.
  - **the sign always shown:** it is ("+", "−", "±"), so colour is never
    the only cue;
  - **2.5 s, not 1.5:** 1.5 is §8 M2's figure, and the length is Fahad's
    taste. Asked in his item.
- **The pitch's octave at ×8:** no bot passes ×4 (the careful bot's
  longest is 3 / 4), so ×5 to ×8 are unheard in measurement. Cap it at ×5
  or check ×8 against the music by ear: for round 10's reviewer and
  Fahad's ear.
- **Can a bot run save over Fahad's best?** No, read in the code: the best
  is kept in `outroStep()`, which only `tick()` (a real frame) calls,
  never `update()`; the bots' loop stops when `state` leaves `'play'`.
  `test-game`'s `[best]` check guards its own bot, and `[splits]` and
  `[marks]` use a test key.

**Review 10 and its fixes** (`REVIEW-EX-R10.md`, lens phone and touch;
applied by round 10's builder at the coordinator's word, before `ex-r10`):
- **Verdict:** no blockers. R1, R2 and D1–D2 reproduce, and the R3 ruling
  is sound. Fix M1 and M2 before the commit.
- **M1, three real bugs passed every new check:**
  - a fall no longer resetting the chain;
  - ahead and behind swapped;
  - "NO COLLAPSE" stored after a collapse.

  The fixes are in the tests:
  - `[chain]` also collapses him by a fall into a gap (after waiting out
    the first collapse's respawn: the first try fell while he was still
    down, and nothing happened);
  - `[splits]` adds runs a second behind and a second ahead: "+1.0"
    `slower`, "−1.0" `faster`;
  - `[marks]` checks the fresh-device run with a collapse stores
    `{ every: false, clean: false }`.

  Each re-broken (below).
- **M2, a bot run could save over the device's real best:** a bare
  `run()` left in a visible page cleared, and 2.7 s of the page's own
  frames kept its time, splits and marks.
  - **`run()`'s `finally` now ends a bot's clear:** `state = 'play'`,
    `outro = null`, and **he is moved out of the toy box**.
  - **The reviewer's two lines alone are not enough, measured:** with only
    `state` and `outro` reset, he is still in the box, clears again on the
    next frame, and the best is written 2.7 s later (`[best]` failed with
    "writes 1 … state clear").
  - **New check, `test-challenge` `[best]`:** a careful clear, then 200
    `tick()`s with `started` true; `writeBest` is never called and
    `ts-best-1` is unchanged.
  - **R1 holds:** 4534a658, drain on.
- **M3, the chain's pitch:** link 1 is the kill as it was. From link 2 the
  tin is tuned, with no wobble, on D minor pentatonic from D4 (293.66 Hz):
  +3 +5 +7 +10 +12 +15 +17 semitones for links 2–8, held from 8 on. The
  triangle under it is D3 an octave down. No cap is needed.
  - `[chain-pitch]` now renders links 2–9 and six wobbles of link 1. Links
    2–8 are within 0.06 semitone, each higher than the last, and every lone
    kill (282–315 Hz) is under link 2 (348 Hz).
  - The melody checks in `test-audio` pass: no shared runs with the old
    tune, the jingle, Bella Ciao, Greensleeves or Korobeiniki, and no
    pedal figure.
- **Minors:**
  - **m2 (contrast):** the split and the ×N each sit on a dark backing,
    `rgba(0,0,0,0.7)`. At 0.55, the reviewer's figure, the red measured
    2.31 against the brightest 5% at some flag spots, so 0.7 was used.
  - **m3 (the double space):** the split keeps its two spaces
    (`white-space: pre`).
  - **m4 (the ×N shifting the split):** the ×N sits under the spring's
    first pip, out of the row's flow (`position: absolute`, placed from
    the spring's `offsetLeft`), so its coming and going never moves the
    split.
  - **m1 (the 568-wide HUD overlap):** predates this round, so it is
    routed to round 12's cold review and not fixed here.
  - **m5 (the marks line's backing):** not taken; readable at 740×360.
- **Contrast, measured where the text shows** (740×360, touch). Careful
  and person bots, six seeds, the moment each split comes up (60) and
  each chain link of ×2 or more (65). The backing is composited, the
  shadow not counted. Minimum against the median, then against the
  brightest 5% of the pixels behind the span:
  - pale green 13.2 / 6.5;
  - **pale red 8.2 / 4.0**, taken as if it showed at every flag spot;
  - gold ×N 10.2 / 9.1.

  The new standing rule is ≥ 4.5 / ≥ 3.0. All three meet it.
- **Every fix broken on purpose** (a copy each, in a frame of its own):

  | Break | Fails, alone (the three known misses beside it in `test-challenge`) |
  |---|---|
  | the fall's collapse no longer resets the chain | `[chain]`: "into a gap … collapses +1, chain 2" (83/84) |
  | "+" and "−" swapped | `[splits]` (26/27) |
  | "NO COLLAPSE" stored on `deaths <= 1` | `[marks]`: fresh with a collapse stored as clean (26/27) |
  | `run()`'s clear-ending line removed | `test-challenge` `[best]`: "writes 1 {time 45.4, A, five splits, marks every and clean}; state clear" (32/36) |
  | the reviewer's two lines only (no move out of the box) | `[best]`: "writes 1 …; state clear" (32/36) |
  | the tin's wobble kept from link 2 | `[chain-pitch]`: "x2 330.8 (−0.94) … tuned false" (55/56) |

- **The re-proof** (fresh pages):
  - the suites twice in one page, **391/394 on both passes** (390 plus
    `[best]` in `test-challenge`), the failure text identical between
    passes, and the three known misses only, at their figures. By suite:
    teach 27, desk 23, room 15, mouse 19, challenge 33/36, game 84, feel
    39, soldier 38, rusty 21, rescue 13, jack 23, audio 56. About 14.5
    minutes;
  - `node build-level.js --check` ok, `build-level.js` unchanged;
  - the scorecard, `EX.start()`: **4534a658**, and no best written;
  - the contact sheet, seeded at 7 and at 3: equal to `ex-r9`'s in every
    cell at both (`scorecard/ex-r10-contact-seeded.png`,
    `ex-r9-contact-seeded.png`, seed 7);
  - the phone still `scorecard/ex-r10-phone-hud.jpg` was retaken with the
    backings: "flag 3  +0.8" in pale red, the ×3 under the spring.

**Committed** as `ex-r10`, with `REVIEW-EX-R10.md` and the stills. Then
the pause for Fahad.
- **Fahad's questions,** in his item: should a faster split show green
  only with at least the best run's toys stopped by that flag (the
  reviewer's idea); should a split stay up 2.5 s (flags are at least
  4.25 s apart); and he should listen to the rising kill sound, which
  can't be switched off.
- **A standing rule adopted** ("How each round works"): new HUD text
  measures ≥ 4.5 : 1 against the median and ≥ 3 : 1 against the brightest
  5% of what is behind it, where it shows.


### Round 10b: Fahad's six answers — its section written before building (2026-12-16/17)

**Read first:** `FAHAD-NOTES.md` (no stop, no direction); `ROUND-STATE.md`;
`FOR-FAHAD.md` (the answers at the pause, the round 10 item, flag 55,
taste calls 12, 14 and 15); this plan's top sections, round 6's flag-121
fix, rounds 8 and 10; `REVIEW-EX-R10.md`; the session prompt's hard rules.
`ex-r10` was already committed and tagged (c6dee50).

**The section:** "Round 10b" above, written before any code, with the
`ex-r10` baselines measured first. They are 9fb3f0d5 / 4534a658 with the
drain on and 4a45bd61 / 999c5170 with it off. Four groups of bands: play
untouched (P1), the flag (F1–F3), the splits (S1–S3), the bar (W1–W3) and
the art (A1–A5), then E1–E3.

**What was built:**
- **`game.js`:**
  - `SPLIT_SHOW` 2.0;
  - `stats.splitToys`, the toys stopped at each flag touch;
  - `flagSplit()` reads `best.toys`. A quicker split is `faster` (green)
    only with at least that many, otherwise `level` (plain white), and a
    best without toy counts gives `level`;
  - `keepBest()` keeps `best.toys` beside `best.splits`, from the same
    run;
  - `drainHeld`, set only by the drain's own decrement reaching
    `DRAIN_FLOOR`, and cleared at the top of `update()` and in `paintHud()`
    once `drainHeldNow()` fails (wind off 25, down, not in play, or the
    switch off). The bar's fill takes the class `held`. Play reads nothing
    of it.
- **`style.css`:** `.name.level` (the HUD's white) and `.wind i.held`
  (`#a8bde0`, a steady slate blue).
- **`room.js`:**
  - **the school bag**, redrawn front-on: a rounded body; a top flap with
    two buckled straps; a zipped front pocket; a carry loop; the shoulder
    straps looping out at its sides, one loose end on the floor. Same
    colour family; its mark is now 4 px wider (bx − 10 to bx + bw + 44);
  - **the slipper as a flip-flop:** a teal sole, 6 px at the toe to 9 at
    the heel, its footbed mid-tone; a thong post; a two-strap V in rose,
    2 px thin. The top is at 22 px.
- **`build-level.js`:** the first flag from `[55, 14]` to `[44, 14]`,
  with its measured reasons in the comment. `CHECK_SPACING`'s comment now
  reads 77 and 71, and the key's comment no longer says "a run from the
  flag". The map was synced; it differs from `ex-r10`'s in the flag's two
  cells only.
- **Checks:**
  - `test-teach` `[splits]`, amended: 2.0 s; fewer toys → white; as many →
    green; toys stored; an old best → white ahead and red behind;
  - `test-game` `[drain-held]`, new;
  - `test-game` "the first flag stands short of the duct soldier's
    patrol", new, beside flag 121's.
- **Amended while building** (the bands didn't change):
  - `[drain-held]`'s switch-off case first started at 30 and never reached
    25, so a break that ignored the switch couldn't fail it. It now also
    switches the drain off while he is held at 25.
  - The flag check also pins "with every toy up, 0 hits by contact", at
    the reviewer's word (below).

**Questions:** one, to round 10's reviewer
(`local_6554e383-f10a-4a82-91ed-67714c7fecf0`). No legal column gives 0
shots with every toy up, so which probe?

**Its answer** (read from its transcript; it had not arrived here):
- use round 6's probe, toys behind the flag up, as flag 121 was accepted
  on;
- col 44 answers Fahad's "move the flag";
- pin: the probe at 0 hits, wind 100; left of the patrol; and 0 contact
  hits with every toy up;
- track the every-toy shot, and the same probe at the other flags and the
  start.

Accepted as given. Its expectation that the bots' hash would change didn't
hold: no bot respawns at the first flag (below).

**The proof** (the dev server on port 8084 this session; every bot run in
a freshly loaded page):
- **P1, met:**
  - On the flag-55 tree (a synced copy), `EX.start()` hashes **9fb3f0d5**
    on all 42 fields and **4534a658** on round 8's 41. Both equal
    `ex-r10`.
  - On the final tree: drain on, **9fb3f0d5** / 4534a658, every one of the
    48 runs equal to `ex-r10`'s run hash. Drain off, **4a45bd61** /
    **999c5170**.
- **F1, met: no run changed.** In `ex-r10`, no bot collapses before col
  282, so no run respawns at flag 1, and moving it moves nothing in play.
  Person 6/6 clears, the median and collapses all as `ex-r10`.
- **F2, met:**
  - "flag at col 44, his patrol from col 49; toys behind up: 1 behind, 0
    hits, wind 100; every toy up: 1 hits (0 by contact), wind 75";
  - broken with the flag back at 55: fails alone, "2 hits, wind 50; every
    toy up: 2 hits (1 by contact)";
  - broken at 49 (on his lip): fails alone, "every toy up: 4 hits (3 by
    contact)", and not left of his patrol.
- **F3, met:** `node build-level.js --check` is ok (5 checkpoints, every
  rule). The spacing is 41, 77, 71, 46, 30, 47.
- **Tracked: the every-toy-up probe, three draws each:**

  | Respawn at | Hits in 5 s |
  |---|---|
  | start | 0, 0, 0 |
  | flag 44 | 1 at 3.6, 1 at 4.0, 1 at 3.6 |
  | 121, 192, 238, 268 | 0 at each |

  With the duct soldier placed on his lip, the shot comes from 49–55
  (2 hits), and nothing comes from 59–69. Flag 55 was 2–4 hits, with
  contact.
- **S1, met:** `[splits]` 27/27. Four breaks, each failing only
  `[splits]`:
  - `SPLIT_SHOW` 1.5;
  - green regardless of toys ("fewer: … faster");
  - toys not kept ("toys stored undefined", all white);
  - an old best treated as 0 toys ("old best ahead: faster").
- **S2, met:**
  - careful, careful and person per seed, six seeds, both cameras: 36
    runs, 5 splits each, **every split 120 frames**;
  - signed after the first clear (0 unsigned);
  - the careful replay reads "±0.0" green at all 60.
- **S3, tracked:** against the careful best, the person bot's quicker
  splits read **white at 30 / 30 per camera** (were green). It stops 0, 1,
  2, 2, 2 toys by the flags where the careful bot stopped 1, 5, 8, 9, 11
  (seed 1).
- **W1, met:**
  - `[drain-held]`: "slid to 25.000 in 300 frames, held true (before
    false), a second on true; after a kill false, back true, after a hit
    false; a hit 50 to 25.00: false; switch off ever false".
  - Three breaks, each failing only `[drain-held]`:
    - held at any 25: "a hit 50 to 25.00: true";
    - never cleared: "after a kill true …";
    - the switch ignored: "switch off ever true".
- **W2, met.** Measured at each moment it comes on, on the bar's empty
  part (0.45 black over the canvas behind it), median / brightest 5%:
  - at 740×360 touch: **8.36 / 7.59**, and at 1024×768 touch, 8.41 /
    7.64. The bar's own gradient, the same way: yellow 9.03 / 8.20, green
    8.34 / 7.57.
- **W3, met:** all 48 runs, both cameras.
  - It came on 4 times (person: seed 2 on the laptop; seeds 2, 3, 6 on the
    phone; about 1.7 s each). Never in a frame where a hit or tack took
    wind. Never shown off the floor.
  - Hue 218°.
  - (A first measurement found the raw flag still set for 66 frames while
    he was down, because bots never paint. The bar was right, but the flag
    now clears at the top of `update()` too.)
- **A1, met.** `test-room` `[readable]` passes. Every toy within 30 cols
  of the bag or the slipper, at its start and both patrol ends, measures
  **the same as `ex-r10` at every spot**:
  - jacks 147 and 158: 100;
  - the mouse 163 at 163, 153 and 166: 77.8, 77.8 and 78.9;
  - soldiers 257 and 263: 99.6 at each end.
- **A2, met:** `[coverage]` 0.0% bare, longest bare run 0 px.
- **A3, met:** the flip-flop's top is at **22 px**. Its brightest pixel in
  the top 6 px is luma **0.444**. Nothing above 12 px is thicker than
  2 px: no 3×3 solid block, where the old slipper had 568.
- **A4, met:**
  - `[baked]`, `[writing]` and `[pixels]` pass;
  - no bullet colour: the toys' `#ff7a5e`, the gun's creams and golds;
  - the bag and the slipper keep their columns and layers.
- **A5:** stills in `scorecard/`, top before and bottom after:
  - `ex-r10b-bag.png` (2×) and `ex-r10b-bag-ingame.png`;
  - `ex-r10b-slipper.png` (4×) and `ex-r10b-slipper-ingame.png`;
  - `ex-r10b-hud-drain-before.jpg` and `-after.jpg`, with `-zoom.png`
    crops (740×360 touch).
- **E2, met:** the seeded contact sheet, seeds 7 and 3, against `ex-r10`
  (`git archive`, served beside it):
  - only cell 2 (col 45: the flag, 184 px) and cell 7 (col 121: the bag,
    1175 px) differ;
  - every other cell is 0 px;
  - the same tree against itself, 0 px. `scorecard/ex-r10b-contact-seeded.png`.
- **E1, met:** the suites twice in one fresh page, on the final tree,
  **393/396 on both passes**: 391, plus `[drain-held]` and the first-flag
  check. The three known misses only, word for word at their figures:
  - `[sprayer]` 2/6;
  - `[rank]` careful 100.0 A ×6, sprayer 77.5 B ×4, 30.0 D, 38.5 D;
  - `[toggle]` planted 0, 375, 129.9 s; free 13, 1450, 290.0 s.

  By suite: teach 27, desk 23, room 15, mouse 19, challenge 33/36, game 86,
  feel 39, soldier 38, rusty 21, rescue 13, jack 23, audio 56. About 16
  minutes in a hidden pane. (A first run was restarted midway, because the
  flip-flop's strap was lifted from `#8a5a6a` to `#a8566e` after it
  began. It read faint at play size. A3 was re-measured after: 0.444.)
- **E3, met:** the person bot clears 6/6 on both cameras with its median
  as `ex-r10`'s (F1: no run changed).
- **Not done:** `draw()` cost and memory, as round 10. The bag is one
  baked layer and nothing is drawn per frame.

**Not committed:** it becomes `ex-r10b` after its review. Then the pause
for Fahad.

**Review 10b and its fixes** (`REVIEW-EX-R10B.md`, lenses art and
readability plus systems; applied by round 10b's builder on the
coordinator's rulings, before `ex-r10b`):
- **Verdict:** no blockers. P1, F1, F3 and E1 reproduce, and the flag is
  fair: the first shot comes at 3.2 s or later, and firing from the flag
  stops him first.
- **M1, two split-rule bugs passed `[splits]`:** reading the first flag's
  count (`b.toys[0]`), and a slower run storing its own toys. The fix is
  in the test:
  - the best now stops 1, 2, 3, 4, 5 toys by the flags;
  - a run a second ahead with 1, 1, 3, 3, 5 must read green, white, green,
    white, green;
  - after a slower run, the best's splits and toys must be unchanged;
  - an old best must still have no toy counts after a slower run.

  Both of the reviewer's breaks now fail `[splits]` alone (26/27):
  - `b.toys[0]`: "fewer: level, faster, faster, faster, faster";
  - toys stored from any run: "after a slower run: toys [5,5,5,5,5]".
- **M2, the green read as white on a phone:** `.faster` is now `#7fe39a`
  (was `#bfe3c8`). On its 0.7 black backing over pure white, the worst
  case anywhere, it measures **5.42 : 1** (computed), so the HUD rule holds
  wherever it shows. White (6.96) and the pale red are unchanged.
- **m3 and m5, `[drain-held]`:**
  - it now reads the bar's computed colour while held, which must be
    `rgb(168, 189, 224)` with no gradient;
  - a key pickup clears it too.

  The reviewer's "no colour" break now fails `[drain-held]` alone (85/86):
  "looks rgba(0, 0, 0, 0) / linear-gradient(…)". The "never cleared" break
  fails it with "a key: true -> true".
- **M3, m1 and m2 go to Fahad as questions** (the coordinator's ruling),
  in his round 10b item:
  - a fixed notch at a quarter of the bar, since the blue shows on about 4
    runs in 24;
  - whether to push the bag further toward a child's bag;
  - whether to make the flip-flop's strap clearer.
- **m4** (switching the drain off and on in the pause while held strands
  the colour off until the wind moves): noted. It is harmless, and it
  follows the plan's "off when the switch is off".
- **The re-proof** (fresh pages):
  - `EX.start()`: **9fb3f0d5**, all 48 runs equal `ex-r10`'s.
    `{ drain: false }`: **4a45bd61** / 999c5170;
  - `node build-level.js --check` ok;
  - test-teach 27/27 and test-game 86/86 on their own;
  - the suites twice and the seeded contact sheet: below.
  - **the suites twice in one fresh page: 393/396 on both passes**, with
    every suite's count as before the fixes (teach 27, desk 23, room 15,
    mouse 19, challenge 33/36, game 86, feel 39, soldier 38, rusty 21,
    rescue 13, jack 23, audio 56). The three known misses only, word for
    word at their figures;
  - **the seeded contact sheet** (seeds 7 and 3) against `ex-r10`: only
    the flag's cell (184 px) and the bag's (1175 px) differ, and this tree
    against itself is 0 px. `scorecard/ex-r10b-contact-seeded.png`.

**Committed** as `ex-r10b`, with `REVIEW-EX-R10B.md` and the stills. Then
the pause for Fahad.
### Round 10c: the bag, the flip-flop, keys-only wind, the quarter notch — its section written before building (2026-12-17)

**Read first:** `FAHAD-NOTES.md` (no stop); `ROUND-STATE.md`; `FOR-FAHAD.md`
(his 2026-12-17 answers); this plan's top, rounds 8 and 10b;
`REVIEW-EX-R10B.md`; `REVIEW-EX-R8.md` §3. `ex-r10b` was committed
(f1906c4). **The section:** "Round 10c" above: bands A1–A4, W1–W5 and E1
written before any code. The notch's N1–N5 were added before it was built,
when the coordinator brought it into the round.

**What was built:**
- **`room.js`:** the bag in a berry body (`#5e3848`), teal flap
  (`#3d6a6b`, rim `#538385`) and teal pocket (`#3a6466`), lighter berry
  straps (`#7d5566` / `#97697c`); same grid, size, column and layer. The
  flip-flop's sole two-tone with a lighter edge (`#6d97a8`, 6–9 px above
  the floor); the strap `#c24470` (Rec. 601 luma 0.434; first drawn `#d4507a`, see review 10c below) in a hump from a short toe
  post to its peak at 22 px and down to the sole; the far strap `#8e3f5a`
  5 px lower, never touching it.
- **`game.js`:** `KILL_WIND`, `KILL_WIND_CLOSE`, `KILL_CLOSE`, `KILL_CAP`
  and the kill's wind-up (with its ratchet click and key-turn) removed;
  `stats.wound` stays, always 0. `LEVEL_NO = 1` (new) and
  `quarterShown()`. The HUD's `.wind .quarter`, toggled on change.
- **`style.css`:** the notch, two 1 px columns at 21–22 px of the bar's
  88 px inside: `#1c1a26` and `#f4ead2`.
- **Checks (`test-game`):** `[drain]`'s kill check is now "no wind and no
  click" (5 cases); `[drain-held]` keeps the held colour through a kill;
  `[notch]` (new). The pause line ("Wind runs down") never promised kill
  wind, so it is unchanged. `FOR-FAHAD.md`'s round 8 and 10b text now says
  keys alone wind him.

**Measured** (fresh pages; my hash is FNV-1a of each run's JSON, so its
values differ from round 10b's 9fb3f0d5 / 4a45bd61, but both trees are
hashed the same way):
- **A1:** art only, `EX.start()` **b555758d** and `{ drain: false }`
  **9262c5ef**, equal to `ex-r10b`'s, all 48 runs. Met.
- **A2:** seeded sheets (seeds 7 and 3, ten spots: round 10b's eight plus
  cols 146 and 236) against `ex-r10b`: 0 px in every cell but col 121
  (1671 px, the bag at its edge), col 146 (5650, the bag) and col 236
  (326, the flip-flop). This tree against itself is 0 px.
  `scorecard/ex-r10c-contact-seeded.png`. Met.
- **A3:** `--check` ok, the map unchanged (the room is drawing only,
  nothing in it is collision); the bag's and the flip-flop's marks are
  equal (2112–2305 and 4179–4336). Met.
- **A4:** the flip-flop top at 22 px; the top 6 px no lighter than luma
  0.436 (**Rec. 709, the wrong scale; review 10c R1 below**); no 3×3 block of strap colour anywhere (the first draw had 14,
  where the near and far straps touched, so the far one went 5 px lower).
  The art sweep: every toy within 30 cols ≥ 77.8%, none worse than
  `ex-r10b` (the mouse at 153 is 2.2 better). Met.
- **W1–W3** (drain on, full tree, 18b11d7f): person 6/6 on both cameras,
  careful 6/6 with no collapse, walker 0/6. Medians **60.0 C / 75.0 B**.
  Person collapses per seed: desktop 0 2 0 2 0 2 (as `ex-r10b`), touch
  2 **2** 0 0 0 0 (seed 2 +2, against 2 0 0 0 0 0). Met.
  - Tracked: person mean wind 56.8 / 57.5 (60.7 / 60.5 before); careful
    89.9 / 91.2 (90.6 / 91.7), lowest 66.8 / 67.6; wound by kills 0.
- **W4:** `[drain-held]` passes. **W5:** `{ drain: false }` **9262c5ef**,
  equal to `ex-r10b`, all 48 runs. Met.
- **Breaks:** the old kill wind put back fails `[drain]` ("+8 (1 clicks),
  +14 (2 clicks), +5 (1 clicks)…") and `[drain-held]` ("after a kill
  false"), 84/86, nothing else. The notch without its drain gate fails
  `[notch]` alone ("drain off: true"), and without its level gate
  ("level 2: true"), 86/87 each.
- **N1:** with the notch, 18b11d7f / 9262c5ef. **N2:** cream against the
  track behind it (19,830 samples, careful and person, phone camera,
  740×360): 13.3 : 1 median, 7.3 : 1 brightest 5% (4.4 at the single
  brightest). The dark column against the fill: 8.85 at worst along the
  gradient, 9.00 against the blue. **N3:** at 640 and 740 wide the notch
  lies inside the bar and overlaps nothing. **N4:** `[notch]` passes.
  Met.
- **E1 / N5:** the suites twice in one fresh page (final tree):
  **394/397 on both passes**, identical: teach 27, desk 23, room 15, mouse
  19, challenge 33/36, game **87** (with `[notch]`), feel 39, soldier 38,
  rusty 21, rescue 13, jack 23, audio 56. The misses are only `[sprayer]`
  2/6, `[rank]` (sprayer 77.5B 77.5B 77.5B 30.0D 77.5B 38.5D) and
  `[toggle]` (planted 0, 375, 129.9 s; free 13, 1450, 290.0 s), at round
  10b's figures. `test-challenge's` `[drain]` (collapses no more with the
  drain on than off, and it bites) passes. Met.

**Review 10c** (`REVIEW-EX-R10C.md`): one required fix.
- **R1:** the strap `#d4507a` was luma **0.487** in the flip-flop's top
  6 px (88 px over 0.45) on Rec. 601, the scale round 10b's A4 and
  `test-room`'s `lumaOf` use. My 0.436 was Rec. 709. A miss.
- **The coordinator's ruling:** that drawing is out; the band and its
  measure stay. One new drawing, the reviewer's s1: the same shape with the
  strap in `#c24470`, measured fresh. If it missed anything, `ex-r10b`'s
  flip-flop would stay, with no third colour.
- **s1, measured:**
  - A4: the top at 22 px; the top 6 px at most **0.434** (Rec. 601), 0 px
    over; no 3×3 block above the sole;
  - A1 / W5 / N1: 18b11d7f and 9262c5ef, unchanged;
  - A2: seeds 7 and 3 against `ex-r10b`, still only cols 121 (1671 px),
    146 (5650) and 236 (326); this tree against itself 0 px;
  - the art sweep: lowest 77.8%, none worse than `ex-r10b`.
  - **Kept.**
- **n1, new check:** `test-room` `[slipper]` (top ≤ 22 px, nothing over
  0.45 by `lumaOf` in the top 6 px, no 3×3 block above 12 px). It passes on
  s1. The old pink breaks it alone, 15/16: "luma 0.487 (88 px over 0.45)".
  The first draw's touching straps break it alone too: "14 3x3 blocks".
- **n3, n4:** the notch still's name noted here, and FOR-FAHAD's round 8
  text says "(until round 10c)". **n2** (the bag's left strap reaches 4 px
  past its mark, since 10b) is left as it is: changing the mark would move
  `[coverage]`'s figure, and it is carried to round 12.
- The stills are now `scorecard/ex-r10c-slipper*` (round 10b's name).
- **The suites twice in one fresh page: 395/398 on both passes**,
  identical: room **16** (with `[slipper]`), game 87, the rest as before,
  and only the known three misses at their figures.

**Committed** as `ex-r10c` after the reviewer's re-check, with `REVIEW-EX-R10C.md`. Then the pause for Fahad.


### Round 11: the carousel and its tin spider — built, measured, and stopped at the tuning (2026-12-17)

**Read first:** `ROUND-11-DESIGN.md` (FINAL, then its Amendment 1), this plan's
"How each round works", the rule table, `ROUND-STATE.md`, `REVIEW-EX-R10C.md`.
Built only after the designer's "DESIGN FINAL".

**Baselines, before any code** (a fresh page, the `ex-r10c` tree): drain on
**18b11d7f**, off **9262c5ef** (48 runs each). Person collapses: desktop
296 296 297 299 317 317 (by seed 0 2 0 2 0 2), touch 293 294 294 317
(2 2 0 0 0 0): **none outside the arena** (B7's bar).

**Bot rules:** R11a, R11b and R11c went into the rule table before building.
Four more came out of the first runs, asked of the coordinator, and approved
(R11d and the lead):
- **R11d, close in:** from the back wall (x ≈ 6340) the spider is 258–290 px
  away, past the gun's 260. Out of reach or line, the boss is still the target
  and the bot walks to it. In the air too, with no hop at a wall: the base
  policy's in-air "run right and jump at walls" took it straight back.
- **R11c in the air and in a dodge:** each window fell inside a dodge jump, and
  the person bot never fired. R11c also times the shot to the spider's near
  edge as well as its middle.
- **R11b's reading:** a hit is progress for the 15 s stall cut.
- **The seen toy through a jump:** the person bot's reaction restarted on every
  landing while it hopped at the wall.

**Game fixes found by tracing:**
- the gun **leads the spider** (aims where it will be when the shot arrives),
  across a pop-up too. Aimed where it was, shots passed behind it.
- while the spider can be hit, the carousel's middle doesn't stop a shot at
  its height: it runs in front of the pole there. Without this, the far half
  of every front crossing was shielded.
- a web due while the spider is hidden is skipped (Amendment 1).

**What stands, measured:**
- **B5:** `{ boss: false }` **18b11d7f**, `{ boss: false, drain: false }`
  **9262c5ef**: equal to `ex-r10c`, all 48 runs. Met.
- **B6:** the map byte-equal, `--check` ok. Met.
- **Checks:** `[boss-off]`, `[boss-sealed]`, `[boss-land]`, `[boss-spin]`,
  `[boss-readable]` (asleep 99%, arriving 99%, landed 99%, spider in front 89%,
  behind 95%, webs 100%) and `[boss-baked]` passed. The other checks had fixes
  in progress when the tuning stopped (`[boss-wake]`'s first tick, the
  collapse check's camera, col 306 out of `[boss-webs]` by the designer's
  ruling). Not yet broken on purpose.

**The tuning, and why it stops** (boss and drain on, both cameras, six seeds):

| Set (lap start / up / hidden / flinch) | Fairness floor, worst 4 s | Person fight, median | Webs at the person, median | Other bands |
|---|---|---|---|---|
| Starting values, 2.4 / 2.0 / 1.0 / 0.5 (before the aim fixes) | **0.533 s at 2 hits: misses 0.6** | 15.3 s | 8 | all met |
| A, 2.2 / 2.3 / 1.0 / 0.5 (before the aim fixes) | 0.633 s | **11.4 s: misses 12** | 7 | met (C 61.8 / B 76.5 at a 17 s re-scale) |
| B, 2.0 / 2.2 / 1.2 / 0.5 (before the aim fixes) | 0.650 s | **11.7 s: misses 12** | — | — |
| Amendment 1's pass: B with a 1.0 s flinch (after the fixes, re-scale 14 s measured first) | 0.650 s | **11.7 s: misses 12** | **5: misses 6** | person 6/6 both, careful 6/6, walker 0/6; C 61.8 / B 76.5; collapses per seed as boss off; none outside the arena |

- After the aim fixes, the starting values give a person fight of
  12.3–13.4 s on desktop (careful 10.2 s). Its fairness floor still fails by
  construction: it pops up at front centre, so at 1–2 hits the first window is
  P/4 (0.54–0.49 s) and the second is cut short by the hide.
- **Why the person bot is fast:** it lands a hit in nearly every front window
  (0 or 1 a window, about 8 windows a run), and no web has ever reached it
  (31 of 31 jumped). A longer flinch only stops a second hit in one window,
  which it never takes.
- **Per Amendment 1 the pass missed, so the boss is not committed.** The game is
  back on the design's starting values, with the fixes kept. The question
  goes to Fahad through the coordinator.

**The dive pass (Amendment 1, the post-hit dive, approved 2026-12-17).**
Built as written: after hits 1–6 the spider is down for D where it is, drawn
hidden, and its lap, hide rhythm and web timer stand still. Set A (lap 2.2,
up 2.3, hidden 1.0) with **D = 0.7 s**: G, the longest gap between two
windows of ≥ 0.6 s with no dive, measured 2.667 s, so D < 0.733. The careful
bot was measured first: 8.33 s wake to stop on every seed, so the B2
re-scale was 9 s. Then the scorecard, both cameras, boss and drain on:

| Band | Measured | |
|---|---|---|
| B1 | person 6/6 both, careful 6/6, walker 0/6 | met |
| B2 | C 60.2 desktop, B 75.2 touch | met |
| B3, B7 | collapses per seed as boss off; none outside the arena | met |
| B4, person fight | 12.4 s median (12.2–14.4) | met |
| **B4, careful fight** | **6.3 s, under its 8 s floor** | **missed** |
| **B4, webs at the person bot** | **median 5 (3–5), under 6** | **missed** |

**Why the dive shortens the fight rather than lengthening it.** The flinch
(0.5 s) runs out inside the dive (0.7 s), and the clocks stand still. So the
spider comes back up in the same open window, where it was, and can be hit at
once. A window that gave one hit now gives a hit after every dive: the
careful bot hits on emerging (6.3 s for 7 hits). The person bot's fresh
0.2–0.4 s reaction per remainder slows it more. With the fight shorter there
are fewer webs. The amendment's "exactly 6 × D longer" holds only if a
window can't be hit again on emerging.

**Missed, so not committed.** game.js is back on the starting values with the
dive off (`BOSS.dive = 0`; its code stays, unused). The fixes and the bot
rules stay. The question goes to Fahad through the coordinator.

**Fahad's decision 2026-12-17 (accept a shorter fight).** His words: "Accept
a shorter fight". He owns the keep rule, so this is his decision, not a
waiver. **B4's floors move:**

| Band | As written | Now | Measured (set B, flinch 1.0 s) |
|---|---|---|---|
| B4, the person bot's fight, median | 12–35 s | **11–35 s** | 11.7 s |
| B4, webs at the person bot, median | at least 6 | **at least 5** | 5 |

Every other band stays as written, including the careful bot's 8–25 s and
`[boss-window]`. The build goes back to **set B as measured**: lap 2.0 s, up
2.2 s, hidden 1.2 s, flinch 1.0 s, B2's re-scale 14 s, no dive (its code
removed). The three bug fixes, the web-skip and the approved bot rules stay.
The set B scorecard is re-run once to confirm the figures.

**Set B confirmed** (re-run once, after the dive code was removed):
- **Hashes:** boss and drain on **2d8df443**, the same as the set B pass;
  boss on, drain off **0970ec8c**, with the same play figures. Boss off:
  **18b11d7f** / **9262c5ef**, equal to `ex-r10c` (B5).
- **Figures:** person 6/6 on both cameras, careful 6/6, walker 0/6; C 61.8 /
  B 76.5; person fight 11.7 s, webs 5; careful fight 11.4 s (13.4 s wake to
  stop, so B2's re-scale is 14 s: 60 and 105).
- **Collapses:** as boss off, none outside the arena.
- **Fairness:** [boss-window]'s worst 4 s is 0.650 s with no hits. In the
  bots' own fights, in real time, it is 0.650–0.683 s.

**Two design corrections from the final checks** (the designer's rulings,
2026-12-17):
- **[boss-webs]' 0.43 s clause** covers cols 311–314, not 310. The web's 16 px
  width puts col 310 at 0.37 s; 311 is 0.47 s.
- **The spider behind** is drawn over the carousel, still dimmer, eyeless and
  higher on the base. Drawn under it, the centre pole cut it in two at the
  back, and it read at 47%. [boss-readable] now takes the worst of 8 places
  across each half of the lap: front 89%, behind 96%.

**Two sounds changed for test-audio:**
- `bossGrind` is now 0.75 s, under the wind-up's 0.90 s; [slot] keeps the
  rescue toy's wind-up the longest sound in play.
  *(Round 11b, review 11b F2, the coordinator's ruling (a), 2026-12-17: 11b
  made `bossGrind` the finish, 1.24 s, and narrowed [slot] to the sounds of
  play before the finish: `bossGrind` is left out, like `levelClear`. The
  7th hit already clears every web in flight, so nothing is in play during
  it.)*
- `bossLand` is a deep clunk and its bells. The first draft was too like
  the hero's landing ([distinct], spectrum 0.926 and envelope 0.955).

**Each new check broken once on purpose**, and each failed:

| Check | Break |
|---|---|
| [boss-off] | an extra Math.random draw in mkBoss: 17 draws |
| [boss-sealed] | the gun targets the sleeping carousel: targeted 192 |
| [boss-wake] | the beat at 1.0 s: woke after 60 ticks |
| [boss-land] | he is not moved clear: clear false at 303–305 |
| [boss-window] | the starting values: 0.533 s at 2 hits |
| [boss-hits] | the flinch at 0.5 s: 30 ticks between hits |
| [boss-webs] | a speed cap of 230: "follows false" |
| [boss-spin] | no spin-up: 2.00 quarter-turns at every hit |
| [boss-bots] | R11c taken out of the bot source: 30 shots at a closed spider |
| [boss-states] | the bead eyes painted out: eyes 0 |
| [boss-baked] | text drawn in drawBoss: fillText 1 |
| [boss-readable] | the web in the wall's colour: 0% at every web spot |

Taking R11b out (the 6 s cap back) did **not** fail [boss-bots]: R11d and
R11c keep the bots playing anyway. So R11b is covered only by the bots
clearing.

**Not measured:** `draw()` (A4). This session isn't in a window, so the pane
couldn't be shown. The coordinator measures it in a shown pane.

**Final tree, measured:**
- **E1:** the twelve suites twice in one fresh page, **395/398 on both passes**
  and identical. The only misses are the known three at round 10c's figures:
  `[sprayer]` 2/6, `[rank]` (sprayer 77.5B 77.5B 77.5B 30.0D 77.5B 38.5D),
  and `[toggle]` (planted 0 / 375 / 129.9 s; free 13 / 1450 / 290.0 s).
  test-audio is 56/56, with the six new voices pinned.
- **test-boss:** 12/12, in a page of its own (it is not in
  `_tools/suites.js`).
- **A5:** the seeded sheets (seeds 7 and 3), with the switch off, equal
  `ex-r10c` cell for cell (hashed against a `git archive` of the tag). With
  it on, only the toy-box cell differs: 469 px, the sleeping carousel.
  `scorecard/ex-r11-contact-seeded.png`.
- **A1–A3:** met (`[boss-readable]`, `[boss-states]`, `[boss-baked]`; no
  HUD was added).
- **A4: met**, measured by the coordinator in a shown pane: at the eight spots with the boss on, draw() p95 is 0.6–0.7 ms, the same as with it off. In the fight (the person bot, seeds 1–4, 5,600 samples) p95 is 0.5 ms and the median 0.2 ms, with one 206 ms outlier, most likely garbage collection. At most one web was ever out at once, so the fight figure is for a single web.
- **Stills:** `scorecard/ex-r11-carousel.png`, `-spider.png`,
  `-asleep.png`, `-arrival.png`, `-fight.png`, `-behind.png`, `-stop.png`.

**Review 11** (`REVIEW-EX-R11.md`). The reviewer re-measured every band
independently and found one required fix.
- **F1:** the person bot was reacting to a spider it couldn't see. The fix
  is in the rule table above.
- **Q-C1:** the flinch is set to **0.8 s**, inside its 0.4–0.8 s range. Fahad's
  option didn't name 1.0 s, and every figure measures the same at 0.8.
- **n2, n3:** the wording of [boss-webs] and [boss-hits] is corrected to
  claim only what each checks.

**Re-measured after F1 and the 0.8 s flinch** (the coordinator's ruling: B4
is measured against its floors as written before building):

| Band | Measured | |
|---|---|---|
| B1 | person 6/6 both cameras, careful 6/6, walker 0/6 | met |
| B2 | C 57.8 desktop, B 72.7 touch (re-scale 14 s: careful 13.42 s wake to stop, unchanged) | met |
| B3, B7 | person collapses per seed 0 2 0 2 0 2 / 2 2 0 0 0 0, as boss off; none outside the arena | met |
| **B4, as first written** | person fight **21.7 s** (12–35); webs at the person bot **9** (≥ 6); careful 11.4 s (8–25) | **met** |
| B5 | boss off: 18b11d7f / 9262c5ef = `ex-r10c` | met |

- **Hashes:** boss and drain on **25bac5e7**; boss on, drain off
  **454f389a**, with the same play figures.
- **Webs:** 54 thrown at the person bot, all at col 315, none reached him.
- **Fahad's lowering of B4** (11 s, 5 webs) was made on the 11.7 s figure.
  That figure came from the bot firing into the closed hatch, so the
  lowering is **moot**. The fight is about 22 s, a little over his "15-20
  seconds is fine", and waits on his word. Nothing was tuned for length.
- **Checks after F1:** test-boss 12/12 on the final tree; [boss-bots]' new
  clause fails with the old timing (4 and 3 shots by the person bot while
  the spider hid). test-challenge, the only suite whose file changed (its
  boss-only branch), is 33/36 twice in a fresh page, with only the known
  three, so E1 stays 395/398.
- **The commit is on hold:** HEAD bf8cb1f (made and pushed before this
  build) tracks never-commit files, and Fahad decides first.

**Review 11 re-check:** the reviewer re-measured the final tree on a fresh copy and gave its OK, with no further fixes (addendum in `REVIEW-EX-R11.md`). The commit waits on the coordinator (bf8cb1f).

**Fahad on the fights length (2026-12-17, relayed by the coordinator):** "22 seconds is fine". The ~22 s fight stands as measured. Committed as `ex-r11`.

### Round 11b: the boss's big finish — built and measured (2026-12-17)

**Read first:** this plan's round 11b section (the bands, written before any
code), `ROUND-11-DESIGN.md`, `REVIEW-EX-R11.md`, idea #1 of
`RESEARCH-PLATFORMER-ENGAGEMENT.md`.

**What was built** (`audio.js`, `game.js`, `test-audio.js`; `carousel.js`, the
map and `draw()` untouched):
- `bossNote(n, hits)`: round 11's cell, one step of D dorian higher a hit,
  held at 6 (`bossPitch`, outside `Sfx` so the voice set stays 22). The game
  passes the hits.
- The 7th hit: `Fx.hold(HOLD_FINISH)`, 0.25 s, where it was `HOLD`; then
  `Music.hush()` (the sequencer stopped, `Audio2.cut()` takes the gain to 0
  in 30 ms and back to 1 at 0.8 s; `Music.start` refuses until `reset()`
  calls `unhush`).
- `bossGrind` is the finish: a tin clank, then from 0.25 s a falling
  glissando of tines, D7 down every step of D dorian to D5, slowing, over a
  sliding tone and the slowing ratchet; done by 1.22 s. `Audio2.quiet(1.7)`;
  `levelClear` waits out what is left of it.
- **Found in my own review, fixed before measuring S2:** the clear jingle's
  `duck()`, called within 0.8 s of the cut (him already at the box), cancelled
  the cut and brought the music's booked tail back (−38.8 dB in an offline
  render). `duck()` now leaves a cut alone for its 0.8 s, and `[boss-finish]`
  ducks inside the cut (−180 dB fixed; the old `duck` brings it back).

**Two corrections to the section, both before any measuring:** T1 said hits
1–6 "ask `HOLD`, as before"; at `ex-r11` they ask no hold, and keep none. The
wind-down was made concrete as a falling scale of the tines (cycling the cell
while it fell would rise note to note, and R5 asks it to fall).

**Measured:**

| Band | Measured | |
|---|---|---|
| P1 | boss on: **25bac5e7** drain on, **454f389a** drain off; boss off **18b11d7f** / **9262c5ef**; all 48 runs; equal to `ex-r11` | met |
| P2 | `node build-level.js --check` ok, the map matches | met |
| T1 | the 7th hit asks 0.25 s; `tick(1/60)` holds 15 frames; hits 1–6 ask 0. In the running rAF loop the frames held add up to 0.250 s of game time (twice). **Wall-clock not measured:** the pane can't be shown from this session (the session isn't open in a window), and a hidden tab runs about 1 frame a second, each clamped to 0.05 s (5 frames, 5 s). The reviewer or the coordinator should time it in a shown pane. | met in game time; **wall-clock 0.223–0.247 s over five runs** (review 11b, the game's own `frame()` driven at ~59/s with `performance.now()` timestamps) |
| T2 | finish under −60 dB from 1.22 s; 1.3–1.7 s peak −80.3 dB; the jingle called at 0.3 s starts at 1.700 s; at 3.0 s, +1.4 ms; alone, 0.2 ms | met |
| R1 | `bossNote` at 0–6 hits: −28.3 to −28.8 dB through the phone; best 35 ms −37.7 dB against the arena music's (L2) median 35 ms −51.1 dB | met |
| R2 | first note 880.0 987.8 1046.5 1174.7 1318.5 1396.9 1568.0 Hz (each on its D dorian note, each higher); in the loop 2, 2.44, 2.97, 3.62, 4.42, 5.38, 6.58 notes a second | met |
| R3 | top cell 1568.0 1976.5 2350.2 2093.6 Hz (D7 +0.01 semitone); 9 hits = 6 hits; top rate 6.58/s; `bossNote(n)` = `bossNote(n, 0)` within 3.7e-9, at 880 / 1047 / 1319 / 1175 | met |
| R4 | music playing → stopped and hushed on the 7th hit; `Music.start()` refuses; booked music cut to −180 dB from 1.05 s (uncut −42.9 dB), a duck inside the cut included; after `reset()` it plays | met |
| R5 | pitch by 100 ms window 1962 1561 1314 1165 985 875 778 657 584 Hz: falls at every window, 1.75 octaves | met |
| S1 | test-audio **60/60** (56 + 4 new); voice set unchanged (22); `[distinct]` closest pairs rewind/web and pop/bossNote as before, bossGrind/levelClear spec 0.722 env 0.703; `[slot]` leaves out bossGrind as written | met |
| S2 | the twelve suites twice in one fresh page, on the final tree: **399/402 both passes** (395/398 as before, plus test-audio's 4 new), missing only `[sprayer]`, `[rank]`, `[toggle]`; test-boss **12/12**; the four hashes re-measured on the final tree in a fresh page, all equal | met |
| S3 | no line of `draw()` or `carousel.js` changed (diff); p95 not measured: no shown pane | met by the diff |

**Each new check broken once, in one run** (each break touches only what its
own check guards): the game passing no hits (`[boss-ramp]` in the loop: wrong
hits at 0–6); `bossPitch` ignoring hits (`[boss-ramp]` render: tuned false);
`levelClear` not waiting (`[boss-finish]` render: the jingle at 0.302 s); the
7th hit back to `HOLD` (`[boss-finish]` in the loop: 0.05 s, 3 frames).
56/60, exactly those four. The duck clause added after: its break measured in
the page (old `duck`: −38.8 dB against the −60 dB bar).

**Three instrument fixes in my new checks after their first run** (the bands'
figures unchanged): the jingle's onset was read from the start of a 10 ms
window that already held it (1.692 s for a jingle at 1.700 s); now the first
sample over −60 dB. The loop's rate was a 2 s count in whole notes (3.6 and
4.4 a second both 8); now from the notes' spacing over 4 s. The uncut music's
baseline was its quietest 10 ms, which falls between notes; now its level
over the stretch.

**Review 11b** (`REVIEW-EX-R11B.md`): every band met on the reviewer's own
measures (hashes, suites 399/402 twice, test-boss 12/12, test-audio 60/60, eight
breaks all caught; the hold 0.223–0.247 s wall-clock). **F1, applied:** the
cell A C E D is the start of Korobeiniki's (Tetris's) second line; the plan,
the comment above `Sfx.bossNote` and `FOR-FAHAD.md` now say so and ask Fahad
(Q1), where they had said it matched nothing. **The commit waits for Fahad's
answer**, as "When I stop and ask" says for a melody in question. Not taken:
N1 (the detail line's "rises" figure), left for the coordinator.

**N2, fixed on the coordinator's ruling (2026-12-17: "a silent walk back reads
as a bug"; a behaviour fix, not a band change):** `respawn()` lifts the
cut-out and `resumeMusic()` starts the level music again, only when it was
cut; music the player turned off stays off. Pinned by a new `[boss-finish]`
check in test-audio's in-game part (cut on the hit; playing after the
respawn; off stays off; a plain respawn starts nothing): **61/61**. Broken
once (the line removed): **60/61**, that check alone ("playing after the
respawn false"). The four hashes re-measured on the fixed tree in a fresh
page: 25bac5e7 / 454f389a / 18b11d7f / 9262c5ef, all equal to `ex-r11`. The
other suites were not re-run: the line acts only after a cut, which no
existing suite makes. A RE-GO for N2 alone went to the reviewer.

**F2, the coordinator's ruling (a), 2026-12-17:** the longer grind stands;
`[slot]` guards the sounds of play before the finish. Noted in round 11's log
line. No web change: the 7th hit already clears every web in flight
(`bossHit`, `ebullets.filter(b => !b.web)`), as the reviewer showed.

**The new cell (Fahad, 2026-12-17, on review 11b's Q1: "Yes, replace it"):**
A5 D6 B5 E6, D dorian degrees 4 7 5 8, for the whole fight (round 11's tune
and 11b's ramp); at 6 hits G6 C7 A6 D7. Found by trying every four-note D
dorian cell of four different notes in A5–E6 (spanning at least a fourth)
against the 33-tune list: a handful pass at every hit level; this one was
picked as the most chime-like. The coordinator's bands for it:

| Band | Measured | |
|---|---|---|
| The four play hashes equal `ex-r11` | 25bac5e7 / 454f389a / 18b11d7f / 9262c5ef, fresh page | met |
| test-audio and test-boss pass | test-audio **62/62** (60 + N2's check + `[boss-cell]`); test-boss **12/12** | met |
| The new-cell check broken once with the old cell | `bossPitch` back to A C E D in the page: **60/62**, `[boss-cell]` (Korobeiniki's 3,4,−2 at 0, 3 and 4 hits) and `[boss-ramp]` (it pins the cell's pitches) | met |
| Suites 399/402 or better | **401/404 both passes** in one fresh page (395/398 + 6 new in test-audio), missing only `[sprayer]`, `[rank]`, `[toggle]` | met |

`[boss-ramp]`'s "with no hits given" clause now pins the new cell at 0 hits
(880 / 1174.7 / 987.8 / 1318.5 Hz) where it pinned round 11's, as Fahad's
decision requires; its first notes (A5 … G6) and cap (D7) are unchanged.

### Round 12: the cold review's fixes — built and measured (2026-12-18)

The cold review (`REVIEW-EX-R12.md`) gave five required fixes, R1–R5, all
changing no play. Their bands were written in the round 12 section above
before any code. S1–S5 were not built (they wait for the coordinator's
word); S6 is carried. Fahad answered the review's Q1, "Yes, it stays" (the
carousel), so R4 stands.

**What changed:**
- `style.css`: one block under 600 px wide. "spread" moves under the wind bar on the chain's dark backing (R1). With touch, the pause switches go a size smaller (0.7rem, padding 5/10, corners 6 px) and centre on the gap between the pads, 8 px left of the screen's middle (R2).
- `test-challenge.js`: `run()` also counts the wind lost to toys before the guard line, `byToysPre`, with him read where he stood when hit. Adding it doesn't move a hash: the scorecard copies named fields only. `[toggle]` is judged on it (R3). A second sprayer and careful set runs with the carousel on, judged by `[sprayer]`'s collapse check and `[rank]`'s careful-and-sprayer check only. Both print the carousel-off figures, unjudged, and count distinct runs (R4). The known-miss notes come off all three.
- `room.js`: the school bag's mark starts at `bx − 14` (R5).
- `test-teach.js`: a third `[hud-phone]` check (568×320) and a new `[pause-phone]` check (R1, R2).

| Band | Measured | |
|---|---|---|
| **Play unchanged** | Four hashes in a fresh page: **25bac5e7 / 454f389a / 18b11d7f / 9262c5ef**, 48 runs each, all equal to `ex-r11b` | met |
| **R1** | At 568×320 with touch, the HUD's right edge is **397** (no split, and full), **377** ("123.4s"), **380** ("−100.0") and **366** ("+2.4"), against ≤ 424; `ex-r11b` was 447 / 427 / 430 / 416. I loaded both trees' CSS in one page (the same pixel ratio) at 640×360 and 1280×720, with and without touch, in all five HUD states. Every HUD node, icon, pad and switch rectangle is identical. "spread" sits at x 30–76, y 26–42, under the wind bar. Its contrast, over every camera place across the level (419 places, its 0.7 black backing counted): **13.1 : 1** against the median, **10.2 : 1** against the brightest 5%, **7.6 : 1** at the brightest pixel. | met |
| **R2** | At 568×320 with touch, paused: the switches are **33.4 / 27.5 / 10.1 px** clear of the nearest pad's hit area (`ex-r11b`: 13.2 / 6.5 / **−13.5**). Every inset corner returns its switch, 4/4 each. At `ex-r11b`, the 16 px round corners let every corner tap fall through to `#options` or the fire pad. The text is unchanged; 640×360 and desktop are identical (R1's comparison). | met |
| **R3** | `[toggle]`, before the guards (x < 5762): planted **225** (75 × 3), aim=free **25** (0 / 25 / 0). planted > free. Whole run still printed: 375 against 1450. | met (band); see the note |
| **R4** | Carousel on: the sprayer collapses **6/6** (2, 2, 2, 8, 2, 3), 3 distinct runs; ranks **58.2 C ×4, 24.1 D, 49.3 C**; careful **100.0 A ×6**, 1 distinct run. Exactly the review's figures. | met |
| **R5** | The seeded contact sheet is identical on both trees (**922e7be4**, every cell the same, the bag's included). `[coverage]`: 0.0% bare, the same as before. The strap's reach is `bx + 4 − round(18 · sin)`, and its middle row reaches 18, so `bx − 14`. | met |
| **S** | Suites twice in one fresh page: **406/406** both passes (404 + the two new checks; no known miss left). test-boss 12/12, test-audio 62/62 (in the suites), `node build-level.js --check` ok. `draw()` is untouched (read from the diff). | met |

**Every other challenge line is unchanged:** 33 of the 36 lines are byte-equal
to `ex-r11b`'s. Only `[sprayer]`'s collapse check, `[rank]`'s
careful-and-sprayer check and `[toggle]` differ.

**Broken on purpose, once each:**
- **R3 and R4**, in one run: the whole-run measure, and `settings.boss = false` for the new set. Result 33/36. `[sprayer]` fails at 2/6. `[rank]` fails at the sprayer's 77.5 B ×4, 30.0 D, 38.5 D. `[toggle]` fails at 375 against 1450.
- **R1 and R2:** the narrow block switched off (`max-width: 1px`) gives test-teach 27/29. The new `[hud-phone]` fails at 447 / 427 / 430 (416 passes alone). `[pause-phone]` fails at 13.2 / 6.4 / −13.5 px clear, with corners 0/4 each. Restored.

**R3's figure, a note for the reviewer:** the review expected 100 for
aim=free (25 / 50 / 25); I get 25 (0 / 25 / 0). A trace of every toy hit
(where he stood, where he ended, the wind):
- aim=free, seeds 1 and 3: the first hit lands at x 5944, past the line at 5762;
- aim=free, seed 2: one hit before the line, at x 5723, then 5925 and 5995;
- planted: hits at 4461, 5188 and 5445 before the line, then 5947.

The reviewer's 100 would follow from the guards' own x (5962, without the
200 px), counted only until he first passes it. The band holds on either
line. The check uses the line the review named, the suite's `guardX`.

**The reviewer's OK on R1–R5** (REVIEW-EX-R12.md, addendum): R3's 225 against
25 is right. The review's 100 had counted a tack's hit.

**The suggestions, S1–S6, built and measured (2026-12-18)**, on the
coordinator's word, against the bands written above before building:

| Band | Measured | |
|---|---|---|
| **S1** `KEYS WIND YOU UP` | `[keys-hint]` passes. It is said with the drain on, the wind under half and a key in view. It is not said over half, with the drain off, or over a live hint, and not twice in a run. After the key is taken it is gone in **0.617 s**, timed from the action, as `[hints]` times its hints (HINT_CLEAR, plus a frame for the game to see the key taken, within its 4-frame slack). Contrast over 200 camera places: **11.3 : 1** against the median, **7.5 : 1** against the brightest 5%. | met |
| **S2** `KEEP CLEAR OF IT` | `[boss-hint]` (test-boss) passes. The first touch costs 25 wind and says it; 1.5 s more of touching doesn't say it again; a web costs 25 and says nothing. The contact damage is unchanged. The same contrast as S1. | met |
| **S3** the clear screen's small lines at 14 px | **Missed; reverted to 13 px.** At 14 px every line's median contrast is 6.2 : 1 or more, nothing overlaps, and everything fits. But at the brightest 5% behind it, the marks row's dim "every toy: not yet" reads **2.88 : 1** and the closing line **4.31 : 1**, against my band of 4.5 at both. The size doesn't cause this: the same colours sit on the same spot at 13 px. Raised with the coordinator as a finding (a colour or backing change would need a band of its own). | missed, reverted |
| **S4** `SOFT CUSHION!` | Both places say `SOFT CUSHION!  TAP  → →  QUICKLY` (in the device's words). No test quoted the old words. test-teach passes. | met |
| **S5** `SPREAD GUN  ·  UNTIL YOU ARE HIT` | `[spread-hint]` passes. It comes 2 frames after the rescue, once the rescue's own hint is answered. It waits behind a live hint and is dropped if the gun goes first. It is said once a run. It is gone 0.617 s after the gun is lost (as S1). | met |
| **S6** the held colour comes back | Small and contained: a `change` on the drain switch, and one flag (`drainOffHeld`), cleared when the wind moves. `[drain-held]`'s new S6 check passes. Held again at once when switched back on; not if the wind moved while it was off; not after a hit onto 25. test-game 88/88. test-teach's `[drain-switch]` re-adds the switch the way the game does, so it now keeps the switch's `change` (without that, every later check in the page ran without it). | met |
| **S** | The four hashes with S1–S6 in: **25bac5e7 / 454f389a / 18b11d7f / 9262c5ef**, equal to `ex-r11b`. Suites **409/409 twice** in one fresh page (404 + `[hud-phone]` 568, `[pause-phone]`, `[keys-hint]`, `[spread-hint]`, S6's `[drain-held]`; audio 62/62 within). test-boss **13/13**. `node build-level.js --check` ok. `draw()` is unchanged (S3 reverted). | met |

**Broken on purpose, once each** (one copy, four separate breaks): S1's
condition never true, S2 on a kind that doesn't exist, S5's flag not set, S6's
`change` a no-op. test-teach 29/31 (`[keys-hint]`, `[spread-hint]`),
test-boss 12/13 (`[boss-hint]`), test-game 87/88 (S6's `[drain-held]`), and
nothing else failed. Restored and checked.

**Stills:** `scorecard/ex-r12-hint-{keys,spread,carousel}.png` (640×360,
headless Edge, `_tools/r12-hint.html`).

### Round 13: verification only (2026-12-18)

A fresh verifier, on `ex-r12`, changed nothing in the game, its tests or
its map. The full table is in `REVIEW-EX-R13.md`.

| What | Measured | |
|---|---|---|
| Suites, twice in one fresh page | **409/409** and **409/409** | met |
| test-boss; test-audio | 13/13; 62/62 | met |
| Hashes: drain on / off (carousel on); carousel off, drain on / off | **25bac5e7 / 454f389a / 18b11d7f / 9262c5ef** | met |
| `node build-level.js --check` | ok | met |
| The bots' bands, B1–B7, W1–W5 | all met | met |
| The hard rules | all hold | met |
| The targets table | 4 of 15 met (toy on camera, decisions, person clears, rank), 11 missed, as on record | missed, carried |
| The music's L1 share (§8.6, 40–70%) | **74% on touch, 69% desktop, with the carousel on** (off: 67% / 61%). New: no round since 11 recorded it. | **missed (new), for the coordinator** |
| `draw()` p95 | not measurable: the pane couldn't be shown | open: the coordinator |

`FOR-FAHAD.md` is one session again, with the record kept below it, and
`EXCITEMENT-REPORT.md` has its summary, its end scorecard and rounds 11–13.

### Round 13b: Fahad's three changes — built and measured (2026-12-18)

Built against the bands in the round 13b section above, written before any
code. **C2 (red eyes) and C3 (the strips) are kept. C1 (the softer touch)
met every one of its own bands but broke a suite check, `[rank]`, so it was
reverted, as the keep rule asks.**

**C1, the softer touch: built, measured, reverted.**

| Band | Measured | |
|---|---|---|
| **C1a** the walk | From full wind, the drain off, holding toward it for 3 s: **75** from the left, **75** from the right (one knock; he walks through it inside the 2.5 s). At `ex-r13` the same walk left **50** (two knocks, then he walked out the far side). The 2.7 s figure is standing in it: knocked every 0.9 s. | met |
| **C1b** clear at once | Each knock put him clear, to his own side, both sides; touching it at 1.0 s and 2.4 s cost 0; a web at 1.2 s cost 25; touching at 3.2 s cost 25. | met |
| **C1c** person 6/6 | 6/6 desktop and touch, drain on and off; careful 6/6. | met |
| **C1d** rank | 54.7 C desktop / 71.6 B touch: the same as `ex-r13`. | met |
| **C1e** B3, B7 | Person collapses, carousel on against off, per seed: desktop 0,2,0,2,0,2 against 0,2,0,2,0,2; touch 2,2,0,0,0,0 against 2,2,0,0,0,0 (0 extra). None before col 288 either way. | met |
| **C1g** carousel off | **18b11d7f / 9262c5ef**. Carousel on moved to 697f8b2c (drain on) / 86f7ec9a (drain off). | met |
| **C1h** the hint | `[boss-hint]` passes unchanged. | met |
| **C1i** `[boss-touch]` | Passes. Broken with the old touch (no push, no 2.5 s): it fails at 50 / 50, not clear, 25 for the touch inside the pause. | met |
| **S** suites | **`[rank]` fails** (test-challenge 35/36). With the carousel on, the sprayer scores **70.1 B** on seeds 1, 2, 3 and 5 (`ex-r13`: 58.2 C), against "the sprayer never above C". | **missed** |

**Why `[rank]` moved.** Only the sprayer's runs changed; the person, careful
and walker runs are the same, field for field. The sprayer never stops the
carousel and never clears: it runs into it, gets stuck, and its run ends at
the 15 s stall cut. With the old touch it collapsed there (two collapses,
78.8 s); with the softer touch it collapses once and stalls sooner (one
collapse, 64.5 s). Its run score rises from 58.2 to 70.1 with the shorter
time and the collapse it avoided. The patch is kept in the shared notes
folder (`ex-r13b-c1-touch-and-all.patch`). Whether that check should judge a
run that never clears was put to the reviewer (the coordinator's ruling). **The reviewer ruled it a re-band, not an instrument fix** (REVIEW-EX-R13B.md, Part 1): 0 of 12 sprayer runs clear with the carousel on, so a clear-only clause would judge nothing, and round 12's R4 banded it on exactly those runs. C1 stays reverted, and goes to Fahad as a plain question.

**C2, the red eyes: kept.**

| Band | Measured | |
|---|---|---|
| **C2a** distinct | `#c81e2e`: ΔE **27.7** from coral `#ff7a5e`; **75.8** from `#ffd36e`, **77.1** from `#e3c04a`, **85.6** from `#fff0a8`, **72.8** from `#e0b84a`. | met |
| **C2b** `[boss-readable]` | The spider in front, at its worst lap point (sin 0.2): **89%**, the same as `ex-r13`; every row the same. | met |
| **C2c** facing only | `[boss-states]` passes, its eye colour now read from the palette: 2 eye pixels in front, 0 behind. | met |
| **C2d** only the eyes | Every spider frame, with its red pixels painted back in the old gold, hashes as `ex-r13`'s: 2 eye pixels in each of the four front frames, none in the five others. The seeded contact sheet, both trees served side by side and each taken first in a fresh page: carousel off **962b2a63**, every cell equal to `ex-r13`'s; carousel on, every cell equal too (in the toy-box cell the spider is not facing out). (A first try, taken in a page that had already run other probes, differed in every cell: the sheet depends on the page's state, so only same-way comparisons count.) | met |
| **C2e** play | The four hashes equal `ex-r13`'s (with C1 reverted): **25bac5e7 / 454f389a / 18b11d7f / 9262c5ef**. | met |
| **C2f** `[boss-eyes]` | Passes. Broken with the old gold: it fails (ΔE 4.5 from the keys' gold, 0 from its own). | met |

**C3, the strips: kept.**

| Band | Measured | |
|---|---|---|
| **C3a** contrast | Over 24 bot clears (person and careful, seeds 1–6, carousel on and off), every clear-screen line: at least **7.28 : 1** against the median and **6.79 : 1** against the brightest 5%. "every toy: not yet" **7.39 / 7.27** (`ex-r13` at the same clears: 6.72 / 6.43); the closing line **10.3 / 9.1** (6.18 / **4.31**). | met |
| **C3b** overlaps | At 568×320 and 640×360 (touch and not) and 1280×720, in canvas units: the marks strip 131–509 × 174–194, the closing strip 101–538 × 220–240. No line touches another line or another line's strip; all on the canvas. **Not in the band, found while measuring:** the Play again button already overlaps the closing line at `ex-r13` (its top at **229.4** at 568×320 and **234.8** at 640×360, against the text's 224–237); 1280×720 is clear (257.8). Raised with the coordinator, who approved a band of its own, C3g (below). | met |
| **C3c** `[marks]` | Passes; the words byte-equal; 277 px wide. | met |
| **C3d** play | The four hashes as above. | met |
| **C3e** `[clear-lines]` | Passes (48 lines in 4 screens). Without the strips it fails: "not yet" 3.71 and the closing line 4.31 against the brightest 5%. | met |
| **C3g** the button | `style.css`: `.again` `bottom: 22%` → **`10%`**, nothing else. On the clear screen, in canvas units: at **568×320** (touch) the button spans 271.9–324.5 (`ex-r13`: 229.4–281.3), **31.9 px** clear of the closing strip; at **640×360** (touch and not) 277.3–324.0, **37.3 px** clear; at **1280×720** 300.7–324.0, **60.7 px** clear. Wholly on the canvas at all four; taps 2 px inside its rounded outline **8/8** at all four (the corrected clause); **197 px** or more from any other button (the pads are hidden on the clear screen). `[again-clear]` passes; broken with the old 22% it fails at 568×320 (**−11.3 px**) and 640×360 (**−5.9 px**). Hashes: `.again` is DOM only, read by no bot. | met |
| **C3f** `draw()` p95 | **Not measurable as the band asks:** this session isn't open in any window, so the pane couldn't be shown. Indicative only, in the hidden page: p95 **0.8 ms** at the eight spots (median 0.3), and **0.7 ms** on the clear screen with the strips (median 0.4). The only `draw()` change is two `fillRect`s on the clear screen. | not measured (said) |

**All together (C2 and C3):** suites **411/411 twice** in one fresh page after C3g (409 + `[clear-lines]` + `[again-clear]`; 410/410 twice before C3g; test-challenge 36/36 with C1 reverted, audio 62/62 within); test-boss **14/14** (13 + `[boss-eyes]`), with `[boss-window]` and `[boss-webs]` word for word as at `ex-r13`; `node build-level.js --check`
ok; the map unchanged (no map edit).

**Stills:** `scorecard/ex-r13b-eyes-{before,after}.png` (the spider's
frames close up, and in the fight), `scorecard/ex-r13b-clear-{before,after}.png`
(the clear screen), `scorecard/ex-r13b-again-{before,after}.png` (the clear screen at 568×320, touch: the button), `scorecard/ex-r13b-touch-before.png` (him standing in the
carousel after the first knock; C1 has no after, since it is reverted).
