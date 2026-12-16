# Review 1 of the layout rework plan (LAYOUT-REWORK-PLAN.md)

*An independent review, written 2026-12-16, before anything is built. It is
the first of two reviews of the plan.*

**What I read:**
- the plan;
- `LAYOUT-PROPOSAL.md`, `REVIEW-LAYOUT-C.md` and `EXCITEMENT-ROUNDS-PLAN.md`,
  including round 4's uncommitted method decision;
- `build-level.js`, `ROOM-PLAN.md` §3, and the session prompt from "Hard rules"
  to "Known traps";
- `room.js`, the column-tied parts of `game.js`, `scorecard-ex.js`, and every
  test file, searched for column-like numbers.

**How I measured.** Everything ran in my scratchpad, outside the project. I
wrote no project file except this one and committed nothing.
- **Built C2:** from `ex-r3`'s `build-level.js` with the planner's data block
  (`c2data.js`). I ran `--curve` and `--check`, and broke rules in copies.
- **Ran the bots on both layouts:** the planner's two copies, `t4` (today's
  map) and `c24` (C2), each with round 4's jack fan. Into both I copied the
  **working tree's** `test-challenge.js` and `scorecard-ex.js`, which carry
  round 4's dodge rule, now changed once and frozen. The C2 copy's scorecard
  was cut into the plan's 11 sections. Then `EX.start()`: four bots, six
  seeds, both cameras, each in a freshly loaded page.
- **A caveat:** round 4 is still being built, so this isn't R4 final. But it
  is the bot rule round 4 has frozen, and the plan's own figures came from
  the older rule.

**How each finding was judged:** *measured*, *read*, or *opinion*.

---

## Findings

### Blocker

**B1. The plan's figures, and round 5's floors and its "not moved" list,
were measured with a dodge rule that no longer exists. With the frozen rule,
C2 is easier and more bunched than §3 says.** *Measured.*

The plan's §3 used `ex-r4-a2-wip.patch`, whose dodge was "jump a shot that
meets you within 0.5 s". Round 4 has since replaced that rule, once, and
frozen it (the method decision in `EXCITEMENT-ROUNDS-PLAN.md`). The new rule
simulates the jump and declines one that would land in a hole or on a pin.
The same two maps, measured with the frozen rule:

| Measure | Today, desktop | Today, touch | C2, desktop | C2, touch | Plan §3 said for C2 |
|---|---|---|---|---|---|
| Person collapses: count | 40 | 13 | 18 | **4** | 18 / 11 |
| ...sections; most in one 20-col window | 2; 75% | 2; 46% | **1; 72%** | **1; 100%** | 3; 50% / 1; 73% |
| ...where | 244 ×5, 250, 267 ×7, 275–286 ×22, 302 ×4 | 245 ×3, 278–282 ×6, 302 ×4 | 282 ×7, 293–301 ×6, 317 ×5 | 282 ×2, 293, 294 | 48; 72 ×2; 282 … |
| Person median | 27.5 D | 56.5 C | 41.4 C | **75.0 B** | 42.7 C / 64.4 C |
| Near-misses per shot that reached him, pooled | 95/89 = 1.07 | 47/56 = 0.84 | 56/74 = 0.76 | **15/59 = 0.25** | 0.80 / 0.58 |
| Decisions per 10 s; fewest | 6.8–7.0; 2 | 6.0; 2 | 6.6–6.9; **1** | 5.8–6.7; 2 | …; 2 |
| Sprayer: seeds with a collapse | 6/6 | 6/6 | 2/6 | 6/6 | 2/6 / 6/6 |
| Toy on camera | 57–58% | 65% | 53–55% | 62–63% | 54% / 61–62% |
| Fire held, careful | 11–13% | 12% | 11–13% | 11–12% | 11% / 9–10% |
| Kill gap spanning the climb | 11.3 s | 11.2 s | 11.1 s | 11.0 s | 11.0 / 11.6 s |
| Careful time | 45.6–47.3 s | 44.8 s | 46.3–48.1 s | 46.2–47.6 s | 47.9 / 46.0–48.5 s |
| Declined dodges | none | none | none | none | — |

**What this changes:**
- **The plan's "3 sections" on C2 desktop came from the old rule.** The
  collapses at 48 and 72 were the old dodge jumping into the two ducts. With
  the frozen rule, C2 collapses in **one section on both cameras**. On touch
  there are only four collapses in all, and the person bot ranks **B**, an
  easy-side miss of the "C" target.
- **Two of round 5's "not moved" bands are missed by the layout itself:**
  - "the fewest decisions in any 10 s ≥ 2" is **1** on desktop;
  - near-misses on touch are **0.25**, under the plan's own floor of 0.5.
- **The plan has no route for either case.** A layout miss can't be
  reverted (§3 point 1), and a "not moved" band can't be re-banded. A builder
  would be stuck, or would quietly invent a rule.
- **"Floors shift by the same difference"** (round 5) doesn't hold here. The
  dodge rule moved the collapse figures by kind, not by an offset: whole
  sections appeared and disappeared.

**Change:**
1. **Measure a "C2 reference" before round 5 builds.**
   - Take R4 final (`ex-r4`), put §1's map into a scratch copy, and run the
     scorecard on both cameras.
   - This is cheap: the planner's `mk.js`, `c2data.js` and `sync.js` do it,
     and `EX.start()` takes about 10 s a camera.
   - The map is fixed by §1, so the builder can't game the reference.
2. **Write round 5's bands from that reference:**
   - Any "not moved" measure the reference already misses moves to the
     "moved by design" table, logged.
   - Every floor is the reference figure less a stated margin, never a
     shifted guess.
3. **Make the rule explicit:** a round 5 figure worse than the reference
   beyond seed noise is a build error, and is fixed. It is not the layout's
   shift, and it is not logged as one.
4. **Re-write §3's table and its "Why the middle went quiet" from the
   reference,** and put the figures above in front of round 6. Round 6
   starts from one section on both cameras, not three.

### Should-fix

**S1. The new rule, "a gap the jack fires across", passes vacuously in the
very case it was written for, and its break as described can't be done.**
*Measured.*
- **The jack has nowhere further to go.** The jack at 286 is the furthest
  right it can stand: the arena wall is at 288, and its box is wider than a
  tile (the map's own comment at today's col 271).
- **The only way to "move it further" is into the arena section,** which
  leaves "a gap the jack fires across" with no jack.
- **I wrote the rule as the plan words it** ("the section's jack stands
  within 6 columns of its gap's far lip") into a C2 copy and moved the jack
  from 286 to 291:
  - **every rule passed**, the new one included;
  - that is B-2 of `REVIEW-LAYOUT-C.md` exactly.
- Jack 287 also passes the map, though in the game its box would touch the
  wall.

**Change:**
- Key the rule to the gap, not to the section. For the last gap (or for every
  gap with a jack across it, listed by name), a jack must stand **1–6 columns
  past the far lip**. It fails if there is none.
- Write the break as "move the jack into the arena (col 291)". A second
  break is "move the gap three columns left".

**S2. A7, "in the landing", is impossible under the plan's own constraint.**
*Read; arithmetic on §1's columns.*
- **The squeeze:** the landing runs 225–251, and toys must stay "14 tiles
  clear of flag 238", that is, outside 224–252.
  - With the flag at 236, toys fit only at 250–251.
  - With it at 240, only at 225–226.
- **No room to patrol:** two columns is less than the four a walker needs
  ("too little to look alive"), and A7 needs room for a mouse and a slumped
  soldier.
- **The fifth flag (§2) is what closes the landing.** The plan doesn't say
  that the two decisions trade against each other.

**Change:** decide before round 6, in the plan, one of:
- A7 somewhere else: the runway (151–168) or the desk top past the glass;
- A7 dropped from this run;
- A7 conditional on the four-flag option, which then becomes a question for
  Fahad at the pause.

**S3. A3's candidate "the arena" contradicts §5.3.** *Read.*
- §5.3 lists the arena among Fahad's decisions that only he may undo.
- `REVIEW-LAYOUT-C.md` §5 calls it "his piece and doesn't change".
- Placing crossfire in it changes it.

**Change:** strike "the arena" from round 6's A3 candidates, or route that
one placement to `FOR-FAHAD.md`. "The lip with the bookcase" is fine as long
as no arena toy moves.

**S4. Round 5 misses some column-tied numbers.** *Read.*
- **The rug.** `RUG = { c0: 65, c1: 155 }` in `game.js`. `test-room`
  [floor] pins 65 and 155 by hand, and the fringe check pins `65 * TILE - 2`
  and `156 * TILE + 1`. Under C2 the rug ends in the middle of the shelf pair
  (back wall 151–152, shelf 155), under the first jack and the pencils. Today
  it ends under the desk.
  - It passes its checks unchanged, but no round owns it.
  - Round 5 should leave it at 65–155, as a logged decision. Round 7 should
    own where it ends, with `test-room`'s pinned columns, and `test-mouse`'s
    rug note, if it moves.
- **The eight stills.** Their spots are column-tied (`HX.SPOTS` in the
  session prompt's Appendix B: `[128,-6]`, `[150,-20]`, `[185,0]`,
  `[290,0]`).
  - The same spots drive `HX.cost()`, so **the `draw()` p95 band is measured
    at different places** if they aren't moved.
  - At +56 / +15 they become 184, 206, 241 and 305.
  - The plan's merge step (§7) edits the session prompt only for the tag
    range, so it must also edit these.
- **The bed has no column.** Round 5 says only "over the squad and on into
  the arena". Name it, for example `Q(252)`: the squad's left wall, and about
  63 columns long, which runs to the goal.
- **The shoebox.** Today's col 196 is among the pencils, not at the landing.
  At +56 it sits behind the squad's left wall (252–253), beside soldier
  257's start, the spot where C-fixed failed `[readable]`. Name the
  readability check for 257 as the gate for it.
- **Comments in `scorecard-ex.js`** name rounds 5 and 6 (lines 9 and 89),
  which become 8 and 9.

**Change:** add the four items above to round 5's numbered list, and the
SPOTS to §7's merge step.

**S5. Round 6's collapse band is set at round 4's band, which today's tree
may not meet, and nothing guards against "easier".** *Measured + opinion.*
- **Today already misses the band.** With the frozen rule and the fan,
  today's tree has 75% in one window on desktop, against round 4's ≤ 50%.
  "At round 4's level" may be stricter than R4 final.
- **The window and section measures reward fewer collapses.** On C2 touch
  there are four collapses in all. One more collapse anywhere moves the
  window by 20 points, and three single collapses in three places would
  "meet ≥ 3 sections, ≤ 50%" on a level that has got easier still. The
  person's B on touch is the real signal, and the plan leaves the rank
  "tracked".

**Change:** round 6's bands become:
- the collapse sections and window **no worse than R4 final on each camera,
  and toward ≥ 3 / ≤ 50%**, the miss logged and carried as the plan already
  allows;
- **a guard against easier**, banded on both cameras:
  - the person median rank **no better than C**;
  - person collapses **at least R4 final's count less a margin**;
- the target ≥ 3 sections / ≤ 40% stays the final one, for rounds 8 and 12.

**S6. Round 6's levers are ordered by convenience, not by what moves
collapses.** *Measured + opinion.*
- **Flags don't make collapses:**
  - In every variant measured (the plan's and mine), no bot collapses
    between 238 and 268.
  - The plan's own lesson is that a section must be hard *inside* its own
    flag stretch.
  - Moving a flag only changes what a collapse replays, so flags first
    (lever 1) is the weakest lever.
- **The one hot spot is the lip gap.** On both layouts it is the last gap:
  today 267 ×7 on desktop, C2 282 ×7. That is a fall, the jack's fan across
  the gap pushing him in. It is the existing design of "a gap the jack fires
  across", and it sits inside flag 268's stretch, like the arena. Spreading
  needs a second place that can collapse a fresh bot: the shelf pair or the
  squad.
- **The spread gun reaches the jacks.** The run-down toy (109) now comes
  right before the jacks. The layout review measured the sprayer holding the
  spread gun to col 223 under C, against 167 today. The pencils, the first
  jack and the shelf pair are met with the spread gun. The plan's diagnosis
  ("the desk's key winds him up") misses that.
- **A5 contradicts round 6's own lens.** It puts a firing line on the desk,
  while the lens asks "does the desk read as a breather?". It is also the
  lever most likely to collapse the bot *inside* the desk flag's stretch.

**Change:**
- Order the levers by the stretch they make lethal:
  1. the shelf pair (A3 on it; the runway wave re-tried);
  2. the squad (the squad's wave re-tried);
  3. then flag places, to tune what a collapse replays.
- Decide in the plan whether the desk is a breather (A5 after the pause) or
  a spread site (A5 early).
- Record the spread gun at the jacks as part of the diagnosis.

**S7. Round 6 is two sessions of work.** *Opinion.*
- It has five levers, each measured alone and together on both cameras.
- **A7 is behaviour code on two types:**
  - a carried key;
  - a soldier that joins;
  - a new readability question ("never as the rescue toy");
  - its own check, broken on purpose.
- A3 and A5 are placements only, but each must also pass the climb rules.

**Change:**
- Take A7 out of round 6 (S2 already puts it in doubt), and run it as its
  own round after the pause, or drop it.
- Keep the overrun order for the rest: A5 gives way first, then A3. The
  spread band and the easier guard (S5) don't give way.

**S8. The question route can deadlock, and it skips the sessions that know
the layout.** *Read + opinion.*
- **The route doesn't name the next step.** §5.1 sends a builder's question
  to the previous round's reviewer, and §5.2 has the coordinator decide, but
  it doesn't say who carries the answer or whether the builder waits.
  Builder, reviewer and coordinator are each separate sessions, and a
  builder that waits on an idle coordinator is stuck.
- **The wrong reviewer for round 5.** Round 5's questions will mostly be
  about the layout, and round 4's reviewer will have reviewed the dodge and
  the fan.

**Change:** write the route out:
1. The builder sends the question to the previous reviewer, with a copy to
   the coordinator.
2. It proceeds on the reviewer's advice unless the question is on §5.3's
   list.
3. It logs the call in its write-up. The coordinator may overrule it at the
   round's end, and the overruled change is then reverted.

For round 5 only: layout questions go to `layout-plan`
(local_045c3ae2-5425-44f7-b23c-9cf4f035f7b9) or to this plan's second
reviewer. Tree questions go to round 4's reviewer.

### Nits

**N1. Flag 118's "legal range 105–139" holds many bad respawns.**
*Measured.* Every column from 105 to 139 passes `--curve`, including:
- 105–110, **under the shelf** and its soldier;
- 125–132, **between rocking pencils**;
- 134–139, eight to thirteen tiles from the jack at 147.

The shelf soldier's real sight (230 px, about 11.5 tiles from col 110) ends
at about 121. Columns 122–123 put a respawn one or two tiles before a pencil,
which is round L1-R6 S4's lesson (a respawn is when you hold right and look
ahead). **Change:** write the range as 118–121, and measure 118 against 121.

**N2. The rank's time bands.** *Measured.*
- With the frozen rule, the careful bot's median moves by under 1 s
  (desktop 45.6–47.3 to 46.3–48.1).
- Say that a rounded change of 0 moves nothing.
- Say that `[rank]` "every careful run is an A" is the check to watch: the
  careful bot already runs over 45 s on today's tree.

**N3. Renumbering.** *Read.*
- §7's "renumbered everywhere" should mean the forward plan only: the rounds
  table, the bot rules table, the overrun rule, the tag range, the SPOTS
  (S4) and the two `scorecard-ex.js` comments.
- The round log and the reports keep their numbers.
- Code comments that say "round 5" or "round 6" already mean level 1's
  rounds. Future comments should say "excitement round N".

**N4. Copy the planner's scratch tools somewhere durable.** *Read.*
- `mk.js`, `c2data.js`, `sync.js` and `serve.js` sit in a temp scratchpad,
  which a reboot clears.
- B1's reference needs them. Copy them into the notes folder, or write the
  data block into the plan's appendix.

**N5. The landmark for 116–175 is placed twice.** *Opinion.*
- Round 5 moves "the nearest existing landmark that fits", only for round 7
  to replace it with "a landmark of its own".
- Cheaper: round 5 logs the `test-room` coverage miss as a known one carried
  one round, which round 7 must close.
- But "every check passes" is the plan's rule. If the coordinator prefers
  that, name the landmark now (the socket or the plug board is the obvious
  donor), so round 5 doesn't make a taste call.

---

## The questions asked

**Is each round feasible in one session?**
- **Round 5: yes.** It is mechanical, the tools exist, and the suites the
  review counted are the ones that need re-baselining. Its lists need S4's
  additions and B1's reference.
- **Round 6: no,** as written (S7).
- **Round 7: yes.** It is an art round with sound stop rules. "The same seeds
  give the same columns" is a good, cheap determinism guard.

**Are the bands honest, and can a round game them?**
- **Round 5 is not honest yet:** its floors come from a superseded bot rule
  (B1). With B1's reference it can't be gamed, because the map is fixed and
  the reference is measured before any change.
- **Round 6 can be gamed by making the level easier** (S5), until it has the
  rank and count guard.

**Is the plan's answer to the main risk credible?**
- **Only in part.** The diagnosis ("hard inside its own flag stretch") is
  right and was measured well.
- **But the starting point is worse than it says:** one section on both
  cameras, B on touch.
- **Its lever order starts with the weakest lever** (S6).
- **Its A7 lever can't fit** (S2).

**What I would do instead:**
- re-measure (B1);
- guard against easier (S5);
- make the shelf pair and the squad lethal before touching flags (S6);
- accept that ≥ 3 sections and ≤ 40% may only arrive with round 8's drain,
  and say so to Fahad at the pause, with the figures, beside the
  spacing-only option.

**The fifth flag: agreed.** *Opinion, on measured grounds.*
- The reasoning holds with the frozen rule: no bot collapses between 238 and
  268, so the bots can't tell four flags from five.
- What decides it is the human who collapses at the squad. Sending them back
  over 62 columns of Fahad's desk is the wrong cost.
- Raising the limit to five is as honest as raising `PAIR_REACH` to 62, and
  better for play.
- Add the one cost it has: it closes the landing to A7 (S2).

**The renumbering, and are ten rounds enough?**
- **The numbers are fine:** `ex-r4` to `ex-r13`, the cold review and the
  verification kept.
- **Enough, if** round 6 is split or trimmed (S7) and the collapse target is
  honestly carried to rounds 8 and 12 (S5).
- **The real risk is late:** round 12, "a cold review with its fixes",
  inherits whatever spread is still missing after the drain.

**The autonomy:**
- **The stop rules are mostly right.** The gaps:
  - no rule for a floor missed, or for a layout-caused "not moved" miss
    (B1);
  - a question route that can deadlock (S8).
- **The pause falls where Fahad asked,** after three rework rounds, on a
  committed tree, and the plan says what he gets.
- **Drift from his decisions:**
  - the arena under A3 (S3);
  - nothing else found. The layout, the desk, the pencils, the desk mouse and
    the switches are all protected by §5.3.

**The hard rules.** None is broken by the plan:
- **RUN** stays 190.
- **No new enemy types:** A7 is behaviour on two existing types, and its
  slumped soldier is rightly held to "rusty, never the rescue toy".
- **The chair climb stays free of toys,** guarded by the runway mouse's new
  wall, and that guard is re-broken in round 5. Measured: without the wall,
  only the climb rule and its sight twin fail.
- **Nothing Fahad placed changes shape:** the chair, desk, pencils, bookcase
  and arena only move.
- **Round 7 carries the content limits:** no writing beyond the block
  letters, nothing of Toy Story, and pixel art at today's resolution.

**Confirmed as the plan states them** *(measured)*:
- `--curve` on §1's map passes with five flags allowed, in the order the
  plan lists;
- the hard beat is at 276;
- toys by third are 4 / 4 / 8;
- the flag spacing is 52, 63, 74, 46, 30, 47;
- removing the wall at 167–168 fails exactly the two climb rules.

---

## Verdict

**Not ready to build as written, but close.** Round 5 is sound in scope and
feasible in one session.

**Before round 5 starts:**
- **Required:** the plan re-measures C2 on R4 final with the frozen dodge
  rule, and writes round 5's floors and its "not moved" list from that
  reference (B1);
- the gap-and-jack rule is keyed to the gap (S1);
- round 5's list gains the rug, the SPOTS, the bed and the shoebox (S4);
- the question route is written out (S8).

**Before round 6 starts:**
- its bands gain a guard against "easier" (S5);
- its levers are re-ordered (S6);
- A7 is re-homed or dropped (S2, S7);
- the arena comes off A3's list (S3).

With those, the plan can run on its own to the pause.
