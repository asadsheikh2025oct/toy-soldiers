# Toy Soldiers: review of the level-1 rounds plan

*An independent producer/design review of `LEVEL1-ROUNDS-PLAN.md`, done
2026-12-14 before any round starts. I read the plan, `ROOM-PLAN.md` (R2, R3a,
R3b, R4, R5, §3 rules, §6 decisions), `CHALLENGE-PLAN.md` (stages A–D and its
decisions), `QUALITY-PLAN.md` (phases 4–7), `REVIEW-DESK-1/2/3.md`,
`REVIEW-GAME-DESIGN-2.md`, `REVIEW-PHASE4-PASS1.md` and `PHASE4-HANDOFF.md`, and
looked at the code where the plan makes a claim about it (`game.js`,
`audio.js`). I did not play the game. I changed no project file except this
one and committed nothing. Fahad's decisions at the top of the plan are taken
as given; where one carries a risk, I say so.*

Line numbers below are the plan's (`LEVEL1-ROUNDS-PLAN.md`).

---

## Summary

The plan is honest about what Claude cannot do (L76–90), its proof step is
strong (L28–33: break every new check on purpose, which this project has
earned the right to insist on), and its hard rules are complete. Those are
real strengths.

Its weaknesses are in three places:
- **It has no definition of "done".** The only end condition is "two rounds
  in a row with nothing above a nit" (L119). That measures how hard the
  reviewers push, not whether the level is finished.
- **Its order puts art before the play changes it has to sit around.** The
  device-aware hint wording and the touch pads (round 4) rewrite text and
  screen space that rounds 1–3 will have just reviewed and tested.
- **The loop lets the builder mark its own homework.** Claude checks the
  reviewer's claims (L46), Claude decides overrides of Fahad's decisions
  (L17–22), and the last round's fixes are never reviewed (L51–53).

The per-round scope is also optimistic against this project's own history:
one stage has typically needed two to four review cycles, not one.

---

## Findings

### 1. There is no definition of "done" for level 1 (blocker)

**Where:** L114–120 ("When I stop early"), L122–130 ("What you get at the end"),
and the round table L55–74.

**Problem.** The plan lists *work* (R2, D, R5, music), not the *state* the
level must reach. Its only finish line is "two rounds in a row end with
nothing above a nit. Then the level is done" (L119–120). That can fire with
scope still unbuilt (for example, after rounds 2 and 3, with no stage D or
music), and it can fire because a reviewer was mild. Meanwhile several things
a player meets in the first minute are owned by no round:

- **Onboarding beyond the splash.** Stage D puts the controls on the splash.
  Nothing checks that the first 30 seconds teach run, jump, shoot, the
  spring's rewind and climbing, in that order, without a wall of text. The
  hints are the onboarding (four strings use "▲" in `game.js`), and they are
  the thing most changed by round 4.
- **The ending as one beat.** Today the clear screen is a dimmed panel with
  "LEVEL CLEAR", a line of stats and a replay on R or a button
  (`game.js:3007–3040`, `3172`, `3183`). The plan builds the box lid sliding
  off in round 3, the rank in round 5 and the music in round 7, but no
  round designs them as one sequence: box opens → soldier goes in → sting →
  stats → rank → best → "again". And since level 1 is the only level, the
  plan never says what the game tells a player after it, which is the last
  thing they see.
- **The audio mix.** The phase-4 round-1 voices still wait for Fahad's
  listening pass, and one is measured too quiet for a phone speaker
  (`REVIEW-PHASE4-PASS1.md` §1 item 3: `step` peaks at −41.3 dBFS through a
  300 Hz high-pass). Round 7 adds music on top of an unbalanced set. There is
  no mix step and no separate music toggle.
- **Phone performance and memory.** R3b's cost is "not yet measured on a real
  phone" (`ROOM-PLAN.md` L913). R2 re-bakes the play layer; the baked layers
  were already 9.4 MB (`ROOM-PLAN.md` L326–327). Nothing measures this per
  round.
- **Accessibility basics.** HUD text is 13 px, and one label is 9 px
  (`game.js:2993`), on a 640 × 360 canvas scaled down onto a phone. Flags
  signal state by green against grey alone (`game.js:3002`). There is no
  option to turn off screen shake. None of these needs new art.
- **Pause and tab-away.** I found no pause and no `visibilitychange`
  handling in `game.js`. On a phone, a notification mid-climb is the common
  case.

**Change to the plan.** Add a section after "The rounds, in order":

> ## Level 1 is done when
> 1. Every round in the table is built, or cut with a reason logged in
>    `FOR-FAHAD.md`.
> 2. No blocker or should-fix is open or disputed (see "Check the review").
> 3. A fresh reviewer who has not seen the code plays it cold, from the
>    splash to the clear screen, on a desktop viewport and a 740 × 360 touch
>    viewport, and reports no blocker.
> 4. The scorecard (see "What each round records") shows no regression
>    against round 0 that is not explained.
> 5. The first minute teaches run, jump, shoot, rewind and climb by doing,
>    with the device's own words, and a check proves each hint fires where it
>    should.
> 6. The clear sequence is one designed beat (box, sting, stats, rank, best,
>    again), and the game says what comes after level 1.
> 7. The sound is mixed: every voice and the music are measured through a
>    phone-speaker high-pass, music and effects mute separately, and the
>    music ducks under hit-stop as `audio.js`'s `duck` already allows.
> 8. Basic accessibility: no HUD text under 11 px at 640 × 360, no state
>    shown by colour alone, a shake-off toggle, and a pause that tab-away
>    triggers.
> 9. The phone, hands and ears checks are written up in `FOR-FAHAD.md` as a
>    single session of 20 minutes or less, with what to look for.

Items 6–8 should be given rounds (see the revised table) or explicitly put to
Fahad as out of scope. They should not be silently absent.

### 2. Stage D's hint wording comes after the desk's hints are finished, so the desk work is rewritten (should-fix)

**Where:** rounds 1 and 4 (L63, L66).

**Problem.** Round 1 finishes the desk, whose open item is hint wording:
REVIEW-DESK-3 §5 asks for "◀ BACK TO THE FIRST LEG" if the leg stays, and the
hint test at `test-desk.js:338` asserts exact text. Round 4 then makes "hint
wording matched to the device" (`CHALLENGE-PLAN.md` stage D: "HOLD SPACE",
not "▲"), which rewrites every hint string, desk ones included, and the tests
that pin them. The same text is reviewed twice, and round 4's reviewer has to
re-verify desk rhythms that round 1 already proved.

Round 4 also moves the touch pads. That changes which part of the screen is
covered on a phone, which is what R2's readability checks (rounds 2–3)
sample against (`REVIEW-GAME-DESIGN-2.md` finding 4).

**Change to the plan.** Merge round 1 with stage D part 1. The chair-leg fix
is small: one tile column (`REVIEW-DESK-2.md` §2, option (a)) plus the builder
checks. Then do D part 2 before the floor art. See the revised table.

### 3. The art goes in before the owner has played the play changes, which is the wrong way round, and the plan states the risk slightly wrong (should-fix)

**Where:** "The risk" (L87–90), rounds 2–5.

**Problem.** The plan names the risk as "R2 before the desk's shape is
played". That risk is smaller than it says: R2 is the floor, outside the
desk's columns, and Fahad already moved past the R3a gate when he said
"start the desk art" (`ROOM-PLAN.md` L858). The real risk is the reverse.
Stage D changes what the player reads and where their thumbs go, and Gate D is
"Fahad plays it on a phone from cold" (`CHALLENGE-PLAN.md` L421). Those are the
changes most likely to come back from his hands. Putting them in rounds 4–5,
after the floor art, means the most-likely-to-change work lands late and the
art is reviewed against a HUD and pad layout that then moves.

The exit box is a second coupling: the lid that "slides off sideways when the
guards stop" (round 3) is the first frame of the clear sequence, and the
clear screen is redesigned in round 5. Designing the box before the screen it
opens onto invites redoing the box's timing.

**Change to the plan.** Order the rounds as: desk + teaching → grading and
clear sequence → floor art → props and box → music → whole-level review. Edit
"The risk" to say:

> The plays most likely to change after Fahad's hands are stage D's (hints,
> pads, rank). They go first, so the art is drawn around the final HUD and
> pads, and the box lid is timed to the clear sequence that already exists.

### 4. The last round's fixes are never reviewed, and neither is the plan's biggest change (should-fix)

**Where:** L51–53; round 8 (L70); rounds 9–10 (L71).

**Problem.** "Round 10's review fixes are made and checked by me but not
reviewed again." In this project's own history, fixes have been where new
faults appear: phase 3 needed 6b, 6c, 6d and 6e because each fix round broke
or under-tested something ("a third check that could not fail", commit
`731c545`). The desk needed three reviews for one stage. So the final state
of the game, the one Fahad will play, is the one state no one independent
has checked.

Also, the whole-level review is in round 8. Its fixes land in round 9, and
round 10 is "buffer and report". So the only review designed to see the level
as a new player would gets one chance, and its fixes are reviewed at most once.

**Change to the plan.** Replace L51–53 with:

> The last round builds nothing new. Its reviewer only verifies: every fix
> since the previous review, and every disputed finding, against the game.
> Any finding it opens above a nit goes to `FOR-FAHAD.md` as open, not fixed
> unreviewed.

Move the whole-level review to round 6, so it has two fix-and-verify cycles
after it.

### 5. "Check the review" lets the builder dismiss findings with no one checking the dismissal (should-fix)

**Where:** step 4, L46–47; stop rule L118.

**Problem.** "A claim that doesn't hold up is noted, not fixed." The person who
built the work decides whether a criticism of it holds, against their own
reproduction. Three failure modes:
- a claim that is partly true is dismissed whole;
- "I could not reproduce it" becomes "it does not hold", when the reviewer
  measured on a different viewport, seed or page load (`REVIEW-GAME-DESIGN-2.md`
  L45–48 records the same bot and seed giving 56 s on one load and 84 s on
  the next);
- the stop rule "a blocker survives two rounds of fixes" (L118) can never fire
  for a blocker that was dismissed in round one.

**Change to the plan.** Replace step 4 with:

> 4. **Check the review.** For each finding I record one of: *fixed*,
>    *partly true (the true part fixed)*, *disputed*, or *deferred to Fahad*.
>    A *disputed* finding needs my reproduction attempt (steps, viewport,
>    seeds, what I saw). The next reviewer gets the list of disputed findings
>    and their evidence **after** writing its own cold findings, and rules on
>    each. A disputed blocker counts as open for the stop rule. I may not
>    dispute a finding about feel, sound or taste: those go to Fahad.

### 6. Reviewer independence is weaker than it looks (should-fix)

**Where:** step 3, L34–44.

**Problem.** "Fresh session" removes the builder's write-ups, which is
right. But:
- **Every reviewer is the same model**, briefed by the builder. Their blind
  spots are correlated, and the builder writes the brief, which decides what
  gets looked at.
- **Each reviewer reads all the earlier `REVIEW-*.md` files first.** That
  anchors it on old findings and old vocabulary. Ten rounds of that and the
  reviews converge on checking the last review's list.
- **No reviewer has hands or ears.** The past reviews say so plainly
  (`REVIEW-DESK-3.md` L14–15: "I did not play in real time or on a phone";
  `REVIEW-GAME-DESIGN-2.md` L13–18: the pane was hidden, so
  `requestAnimationFrame` never ran). Yet reviews still give verdicts on
  "soft", "snaps" and "reads as". Those verdicts then feed the override rule
  (finding 8).

**Change to the plan.** Add to step 3:

> - The reviewer's brief is a fixed template, written into this plan before
>   round 1, with only the round's scope filled in.
> - It does a **cold pass first**: it plays from the splash in a visible
>   preview (real time, `requestAnimationFrame` running), on both viewports,
>   and writes first impressions before it reads any earlier review or the
>   diff.
> - Each round's review has a **lens**, rotated: new player; art and
>   readability; systems and tests; phone and touch. The lens is named in the
>   brief.
> - Each finding says how it was judged: *measured*, *stepped frames*,
>   *real-time preview*, or *opinion*. A finding about feel or sound that is
>   not *measured* is logged for Fahad, not acted on.

### 7. Reviews will drift into scope creep (should-fix)

**Where:** step 1 ("plus every blocker and should-fix the last review
raised", L26–27).

**Problem.** Every should-fix is automatically taken on. The past reviews
show what that means: REVIEW-DESK-3 raised a new should-fix about a cushion
edge after the previous round fixed the cushion's horns. That is good
reviewing, but with no scope boundary each round adds work at the rate the
reviewer finds polish, and rounds 9–10 are the only buffer.

**Change to the plan.** Add severity definitions and a parking lot:

> - **Blocker:** breaks a hard rule, traps or soft-locks the player, makes
>   the level unfair for the fair-bar bot, or breaks a check.
> - **Should-fix:** inside this round's scope, a player would notice it
>   within one run.
> - Anything outside the round's scope that is not a blocker goes to a
>   **parking lot** in `LEVEL1-REPORT.md`. It is taken on only in a fix round,
>   by priority, and never as a new feature.
> - Reviews may not propose new mechanics, new objects in the play layer or
>   new screens. Such ideas go to `FOR-FAHAD.md`.

### 8. The rule for overriding Fahad's decisions has no limit, no reviewer and no window (should-fix; a risk in an owner decision)

**Where:** L17–22.

**Problem.** The owner chose this rule; I take it as given. But as written:
- Claude both proposes and judges the override, with evidence from bots,
  checks and stills, none of which measures feel. The past bot work says the
  human-speed bot does worse than the sprayer (`CHALLENGE-PLAN.md` L368–377),
  so a bot-justified change to, for example, a speed could easily make the
  game worse for a person.
- There is no cap. Ten unattended rounds could stack several overrides,
  each defensible, that together change the game Fahad signed off ("I think
  it's fine", `CHALLENGE-PLAN.md` L405).
- An override in round 9 or 10 is never reviewed (finding 4).

**Change to the plan.** Keep the rule, add guards:

> An override:
> - is made only on a finding from an independent review, never on my own
>   initiative;
> - must be reviewed by the next round's reviewer, who is told it is an
>   override;
> - is behind one constant or a toggle, so undoing it is one line, and
>   `FOR-FAHAD.md` names that line;
> - is never made in the last two rounds;
> - is never made to a decision Fahad made after playing (the challenge's
>   verdict, the chair leg, R4 out, the scope);
> - counts toward a cap of **two** for the whole run. A third needed
>   override is a stop-and-ask.

### 9. Ten rounds with no human: add an off-switch and an asynchronous check-in (should-fix)

**Where:** "When I stop early and ask" (L114–120).

**Problem.** The stop rules only fire on things Claude notices. What goes
wrong unattended is the opposite: a direction drifts, each round agrees with
the last, and Fahad sees the result only at the end. The plan has no way for
Fahad to interrupt short of stopping the session, and no point where he can
cheaply say "yes, carry on" or "no, not that".

Also unguarded: **originality of the music.** A music-box tune composed note
by note can land on a well-known melody, including a nursery tune or a film
theme. The hard rules cover images, not tunes.

**Change to the plan.** Add:

> - **Off-switch:** each round starts by reading `FAHAD-NOTES.md` in the
>   project folder. If it says stop, I stop. Anything else in it is taken as
>   his direction for that round.
> - **Check-in, not a gate:** after the round that finishes stage D, I write
>   a five-minute play note in `FOR-FAHAD.md` (what changed, what to try, on
>   which device) and carry on. If he answers in `FAHAD-NOTES.md`, the next
>   round takes it in first.
> - **Each round's commit is tagged** (`l1-r1`, `l1-r2`, …) so any round can be
>   rolled back whole.
> - **The music's melody** must not be a known tune. The reviewer of the music
>   round writes the opening phrases down as note names and says whether it
>   recognises them. Doubt is a stop-and-ask, as for the banned list.
> - Add to the stop list: **any round where a bot's clear time or collapse
>   count moves outside its band** (finding 11) with no change in that
>   round's scope meant to move it.

### 10. The scope per round is optimistic against this project's own record (should-fix)

**Where:** the round table L55–74; "If an earlier round overruns" L73–74.

**Evidence of the pace.**
- The desk (R3a + R3b) has had three reviews and still has one open item
  (`REVIEW-DESK-3.md` verdict table).
- Phase 3 round 6 took six commits (6, 6b, 6c, 6d, 6e, and a verdict).
- Phase 4 round 1 is not signed off after its review (`REVIEW-PHASE4-PASS1.md`
  §1).

So the realistic rate is one stage per two to three rounds, and the plan
gives one each for seven scoped rounds. Where it will overrun:
- **Round 3 (R2 part 2)** is the heaviest: honest pencil and ruler supports,
  open ducts plus a leaning grille, four sprites, and an animated box lid,
  each with readability checks and Gate R2's "bots unchanged to the frame".
- **Round 5 (D part 2)**: the rank's thresholds are a design call that no bot
  can settle (the careful bot is perfect; the person bot collapses three or
  four times). Expect a review to dispute them.
- **Round 7 (music)**: a loop that is pleasant on the tenth hearing,
  with a marching snare that does not fight the footsteps and shots, judged
  by a reviewer who cannot hear. That is medium-to-large work at best.

**Change to the plan.** Cut R5 now, rather than as the first thing to give
way: it is "Gate R5: Fahad" only (`ROOM-PLAN.md` L942), it changes no play,
and rule 8 makes every moving prop a risk to review. Keep it as the stretch
item for a round that finishes early. Give the music a whole round, and do
not let it give way before R5 (L73–74 says both give way first; the music is
in phase 4, where `QUALITY-PLAN.md` L628 says "perceived quality jumps").

### 11. Bot times are "recorded", not bounded (should-fix)

**Where:** step 2, L31.

**Problem.** "The bots' times are recorded against the round before" has no
threshold. Art rounds should change nothing (Gate R2: unchanged to the frame,
`ROOM-PLAN.md` L834). Play rounds should move numbers on purpose. Without
bands, a regression reads as a number in a table.

**Change to the plan.** Replace L31 with:

> - the bots, six seeds each, against bands set at round 0: the walker does
>   not clear; the sprayer collapses on most seeds; the careful and person
>   bots clear every seed. In an art round every bot's result is unchanged to
>   the frame. In a play round any move over 10% in time or one collapse is
>   explained in the log.

### 12. The commit rule contradicts the round loop (nit)

**Where:** L12–14 vs L48–53 and L111–112.

**Problem.** Fahad's decision is "one per round, once its review fixes are
checked". The loop says "the next round opens with the fixes from this
round's review", so round *n*'s fixes are built in round *n+1*. So which
commit holds them? Also step 5 (L48–49) and the rules (L111–112) still say
"commit if Fahad agrees", which he has.

**Change to the plan.** Say: "Round *n*'s commit is made at the start of round
*n+1*, after round *n*'s review fixes are made and checked, and holds round *n*'s
work and those fixes." Delete "if Fahad agrees" in L48–49 and L111–112.

### 13. Round 8's reviewer is asked to play "as a new player would", but it will read the code first (nit)

**Where:** L70.

**Problem.** A reviewer with the code, the plans and nine earlier reviews
cannot play as a new player. Gate D's "on a phone from cold, with no
explanation" can't be emulated by someone who has read the plans.

**Change to the plan.** The whole-level reviewer gets only the URL and the
hard rules for its first pass: no code, no plans, no earlier reviews. It
writes its new-player findings before it opens anything else. Its brief asks
specifically: what did you not understand, and where did you first collapse?

### 14. The rank needs a stated basis, or it will be tuned to the bots (nit)

**Where:** round 5 (L67).

**Problem.** Stage D's rank is "a letter grade from time, toys stopped,
rescued and collapses". Without a rule for thresholds, the obvious source is
the bots, and the careful bot plays perfectly at 0 s reaction. A top grade set
from it is one no person reaches. `QUALITY-PLAN.md` decision 4 also lists
accuracy, which stage D drops, without saying why.

**Change to the plan.** Add to round 5: "Thresholds are set from the person
bot (0.2–0.4 s): its median earns a C, a clean run with every toy earns the
top grade, and the table is in `FOR-FAHAD.md` as one of the taste calls. Say
whether accuracy is in, and why."

### 15. Strengths to keep (no action)

- **Breaking every new check on purpose** (L33, L108–110). In this project
  that rule has caught checks that could not fail at least four times.
- **Not giving the reviewer the builder's write-ups** (L41–42) is the right
  instinct; findings 6 and 13 push it further.
- **"What I cannot do alone"** (L76–85) is honest and specific, and queueing
  it as it comes up, not at the end, is right.
- **The hard rules** are complete and correctly kept outside the override
  rule (L21–22).

---

## What each round should record (the scorecard)

Tests passing and bot times are not enough for Fahad to see progress. Each
round should add one row to a table in `LEVEL1-REPORT.md`, with the same
columns every round, starting with a round-0 baseline taken before round 1:

| Group | Measure |
|---|---|
| Checks | suites passed / total; new checks, each with its break |
| Bots (6 seeds) | per bot: clears, time median and range, collapses, wind lost, toys stopped, hints fired per run |
| Where people fail | collapses by column for the person bot (a small text histogram) |
| Teaching | for the person bot: seconds to the first shot, first climb, first rewind |
| Readability | the lowest readability figure on any surface, and where it is |
| Cost | `draw()` ms, median and p95, at normal speed and under 4× CPU throttle; total baked canvas memory, MB; page weight, KB |
| Sound | per voice and the music: peak and RMS through a 300 Hz high-pass; headroom at the worst pile-up |
| Findings | opened / fixed / partly / disputed / deferred, by severity; overrides used (of 2) |
| Fahad's queue | items waiting in `FOR-FAHAD.md` |
| Stills | the **same** eight camera positions every round, as one contact sheet, so the room's progress can be seen at a glance; plus a short frame strip of the person bot's run |

The fixed contact sheet is the single most useful thing for Fahad: it lets him
see ten rounds of art in one page without playing.

---

## Proposed revised round table

| Round | Scope | Review lens | Notes |
|---|---|---|---|
| 0 | Baseline only: the scorecard, the contact sheet, the reviewer's brief template, `FAHAD-NOTES.md` created. No review. | — | Part of round 1's session, not a round of its own. |
| 1 | **The desk and the teaching.** The chair's front leg as Fahad chose. Stage D part 1: controls on the splash, every hint in the device's words (desk hints included), touch pads clear of the floor. Pause on tab-away. | New player, on both viewports | Hint tests are rewritten once, here. |
| 2 | **Grading and the ending.** Stage D part 2: key on the wind bar with its tick, score and rank (thresholds per finding 14), "toys 7/10" stats, best kept. The clear sequence designed as one beat, including what the game says after level 1. | Systems and tests | Then write the five-minute play note for Fahad (finding 9). |
| 3 | **R2 part 1:** floorboards, the rug, alphabet blocks, the bookcase as a book on two stacks. | Art and readability | Gate R2: bots unchanged to the frame. |
| 4 | **R2 part 2:** pencils and rulers, ducts and the leaning grille, the key, pin and checkpoint sprites, the exit box timed to round 2's clear sequence. | Art and readability | The heaviest round; its fixes may take round 5's start. |
| 5 | **Sound:** the bedroom music, the splash jingle, and a mix pass over the round-1 voices (`step`'s level), separate music and effects mute, music ducking under hit-stop. Shake toggle and small-text fixes ride along. | Phone and touch, plus the melody check | — |
| 6 | **Whole-level review, cold** (finding 13), on both viewports. Fixes from round 5. | New player | The most important review of the run. |
| 7 | Fixes from round 6. R5 only if nothing above a nit is open. | Whichever lens round 6 found weakest | — |
| 8 | Fixes, parking-lot items by priority. | Systems and tests | No overrides from here on. |
| 9 | Last fixes. | Art and readability | — |
| 10 | **Verification only:** a fresh reviewer checks every fix since its last review and every disputed finding. `LEVEL1-REPORT.md` and `FOR-FAHAD.md` finished. | Verification | Nothing new is built. |

The stop rule "two rounds with nothing above a nit" applies only from round 6
on, and only once every scoped round is built or cut.

---

## Verdict

**Not ready to run as written, but close: the changes are to the plan's text,
not its approach.** The build-prove-review loop is the right shape, and the
honesty about hands, phones and ears is rare and correct. Before round 1, it
needs a definition of "done" (finding 1), play changes before the art drawn
around them (findings 2 and 3), a reviewed final round (finding 4), and guards
on the two places where the builder judges itself: dismissing findings and
overriding Fahad (findings 5 and 8). With R5 cut to a stretch item, ten rounds
is a realistic budget for the rest. Without those changes, the most likely
outcome is a level that is well drawn, well tested and reported done, where
the thing Fahad plays first (the hints, the pads and the ending) is the
least reviewed part.
