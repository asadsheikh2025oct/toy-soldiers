# Level 1 to done: up to ten autonomous rounds

*Drafted 2026-12-14, at Fahad's request: "complete the work related to level 1,
excluding phase 7, autonomously; an independent game designer reviews the
work and improves the game play and quality; ten rounds at most." Revised the
same day with every change from the independent plan review
(`REVIEW-ROUNDS-PLAN.md`, findings 1–14), which Fahad accepted ("Yes, revise
it"). No round has started.*

## Fahad's decisions (2026-12-14)

- **The chair's front leg:** the desk's side goes where that part of the leg
  is.
- **Commits:** one per round, tagged `l1-r<n>`. Round *n*'s commit is made at
  the start of round *n+1*, once round *n*'s review fixes are made and
  checked, and holds round *n*'s work and those fixes. The last round's
  commit is made when its verification is done. The first commit also
  takes in the desk fixes already made and the plan and review files.
  `NEXT-SESSION-PROMPT.md` stays out. Scratch files are deleted first.
- **Scope:** the desk, stage D, R2 and the music with the splash jingle.
  **R4 is out.** R5 was in, and is now a **stretch goal** (the review's
  finding 10, which Fahad accepted): it is built only in a round that has
  nothing above a nit open.
- **When a review asks to change a decision of his** (a speed, the layout, the
  gun): judge whether it makes the play and the quality better, with
  evidence. If it does, make it, within the guards below. The content limits,
  the no-Nazi/SS rule, the pixel-art resolution and "no new enemy types" are
  not decisions of this kind: they stay absolute.

### Guards on overriding a decision of Fahad's

An override:
- is made only on a finding from an independent review, never on my own
  initiative;
- is reviewed by the next round's reviewer, who is told it is an override;
- sits behind one constant or toggle, so undoing it is one line, and
  `FOR-FAHAD.md` names that line with the before and after;
- is never made in rounds 9 or 10;
- is never made to a decision Fahad made after playing or choosing: the
  challenge's verdict ("I think it's fine"), the chair leg, R4 out, the scope;
- counts toward a cap of **two** for the whole run. A third would be a
  stop-and-ask.

## Level 1 is done when

1. Every round in the table is built, or cut with a reason logged in
   `FOR-FAHAD.md`.
2. No blocker or should-fix is open or disputed.
3. A fresh reviewer who has not seen the code plays it cold, from the splash
   to the clear screen, on a desktop viewport and a 740 × 360 touch viewport,
   and reports no blocker.
4. The scorecard shows no regression against round 0 that is not explained.
5. The first minute teaches run, jump, shoot, rewind and climb by doing, in
   the device's own words, and a check proves each hint fires where it
   should.
6. The clear sequence is one designed beat (box opens, soldier goes in,
   sting, stats, rank, best, again), and the game says what comes after
   level 1.
7. The sound is mixed: every voice and the music are measured through a
   300 Hz high-pass (a phone speaker), music and effects mute separately, and
   the music ducks under hit-stop.
8. Basic accessibility: no HUD text under 11 px at 640 × 360, no state shown
   by colour alone, a toggle to turn screen shake off, and a pause that
   switching away triggers.
9. Everything that needs Fahad's hands, a phone or his ears is written up in
   `FOR-FAHAD.md` as one session of 20 minutes or less, with what to look
   for.

## What a round is

0. **Read `FAHAD-NOTES.md`.** If it says stop, I stop. Anything else in it is
   his direction for this round and is taken in first.
1. **Commit the last round** (see the decisions), then **build** the round's
   scope, plus the last review's findings as decided in step 4.
2. **Prove it.**
   - every suite passes, and `node build-level.js --check` passes;
   - every new check fails against a deliberate break of its own;
   - **the bots, six seeds each, against the bands set at round 0:** the
     walker does not clear; the sprayer collapses on most seeds; the careful
     and person bots clear every seed. In an art round every bot's result is
     unchanged to the frame. In a play round any move over 10% in time, or of
     one collapse, is explained in the log;
   - the scorecard row (below), and the contact sheet.
3. **Review.** A **fresh session** is started each round, as an independent
   game designer, with the fixed brief below and only the round's scope and
   lens filled in.
4. **Check the review.** For each finding I record one of:
   - *fixed*;
   - *partly true* (the true part fixed, and what wasn't true said);
   - *disputed*, with my reproduction attempt: steps, viewport, seeds, what I
     saw. The next reviewer gets the disputed findings and their evidence
     **after** writing its own cold findings, and rules on each. A disputed
     blocker counts as open for the stop rules;
   - *deferred to Fahad*.

   I may not dispute a finding about feel, sound or taste: those go to Fahad.
   Anything out of the round's scope that isn't a blocker goes to the
   **parking lot** in `LEVEL1-REPORT.md`, taken on only in a fix round, by
   priority, and never as a new feature.
5. **Log it** in `LEVEL1-REPORT.md` and the plan the work belongs to.

### Severity, for every reviewer

- **Blocker:** breaks a hard rule, traps or soft-locks the player, makes the
  level unfair for the person bot, or breaks a check.
- **Should-fix:** inside the round's scope, and a player would notice it
  within one run.
- **Nit:** everything else.

Reviews may not propose new mechanics, new objects in the play layer or new
screens. Such ideas go to `FOR-FAHAD.md`.

### The reviewer's brief (fixed; only the bracketed parts change)

> You are an independent game designer reviewing round [n] of Toy Soldiers,
> level 1, a 2D pixel-art platformer in this folder. Its scope this round:
> [scope]. Your lens: [lens].
>
> 1. **Cold pass first.** Start the dev server (`preview_start` name
>    `toy-soldiers`) and make sure the pane is visible, so the game runs in real
>    time. Play from the splash, on a desktop viewport and on a 740 × 360
>    touch viewport. Write your first impressions before you open any code,
>    plan or earlier review: what you did not understand, where you first
>    collapsed, what looked wrong. [Round 6 only: this pass gets only the URL
>    and the hard rules.]
> 2. **Then read:** the diff since tag `l1-r[n-1]`, the plans' text for this
>    scope, the room's rules and the hard rules (below), and the disputed
>    findings with their evidence [list]. Rule on each disputed finding.
>    [Any override: say so, and ask for a verdict on it.]
> 3. **Look closely:** step frames, take stills, run the bots and the suites.
> 4. **Write** `REVIEW-L1-R[n].md`: findings rated blocker, should-fix or
>    nit (definitions below). Each says how it was judged: *measured*,
>    *stepped frames*, *real-time preview* or *opinion*. A finding about feel
>    or sound that is not measured is for Fahad, not for fixing. Propose no
>    new mechanics, play-layer objects or screens. End with a verdict.
> 5. Change no project file except your report, and commit nothing.
>
> [Hard rules and severity definitions, copied from this plan.]

The reviewer is not given my write-ups, this plan's log, or the next-session
prompt.

**The lens rotates:** new player; systems and tests; art and readability;
phone and touch; verification. The table names each round's.

## The rounds, in order

The play changes go before the art drawn around them: the teaching and the
ending first, then the floor, then the sound. The cold whole-level review is in
round 6, so it has two fix-and-verify rounds after it. Round 10 builds
nothing.

| Round | Scope | Review lens |
|---|---|---|
| 0 | **Baseline:** the scorecard's first row, the eight-camera contact sheet, the bots' bands, `FAHAD-NOTES.md` created. Part of round 1's session; no review. | — |
| 1 | **The desk and the teaching.** The chair's front leg as the desk's side. Stage D part 1: controls on the splash (keys on a keyboard, pad shapes on touch), every hint in the device's words (desk hints included, their tests rewritten once, here), touch pads clear of the floor. Pause when the player switches away. | New player, both viewports |
| 2 | **Grading and the ending.** Stage D part 2: the brass key on the wind bar (winds with a tick), score and rank, "toys 7/10" stats, best time and rank kept in `localStorage`. The clear sequence as one beat, and what the game says after level 1. Then the five-minute play note for Fahad. | Systems and tests |
| 3 | **R2 part 1:** floorboards, the blue-grey rug under cols 65–155, alphabet blocks (no stack spells a word), the bookcase as a book across two block stacks. | Art and readability |
| 4 | **R2 part 2:** pencil and ruler shelves (supports only where honest), open floor ducts with the grille leaning beside them, sprites for the key, pin and checkpoint flag, the exit box with its lid timed to round 2's clear sequence. The heaviest round; its fixes may take round 5's start. | Art and readability |
| 5 | **Sound:** the bedroom music, the splash jingle, a mix pass over the existing voices (`step` is too quiet through a phone speaker), separate music and effects mutes, the music ducking under hit-stop. The shake toggle, the small-text fixes and flags not shown by colour alone ride along. | Phone and touch, plus the melody check |
| 6 | **Whole-level review, cold**, on both viewports. Fixes from round 5. | New player |
| 7 | Fixes from round 6. R5 (stretch) only if nothing above a nit is open. | Whichever lens round 6 found weakest |
| 8 | Fixes, then parking-lot items by priority. | Systems and tests |
| 9 | Last fixes. No overrides from here on. | Art and readability |
| 10 | **Verification only.** A fresh reviewer checks every fix since its last review and every disputed finding. Any finding above a nit goes to `FOR-FAHAD.md` as open, not fixed unreviewed. `LEVEL1-REPORT.md` and `FOR-FAHAD.md` finished. | Verification |

**The rank** (round 2) is set from the person bot (0.2–0.4 s reactions), not
the careful bot, which plays perfectly at 0 s: its median run earns a C, and a
clean run with every toy earns the top grade. The table goes in `FOR-FAHAD.md`
as a taste call, with whether accuracy counts and why.

**The music** (round 5) must not be a known tune. Its reviewer writes the
opening phrases down as note names and says whether it recognises them. Doubt
is a stop-and-ask, as for the banned list.

## What each round records (the scorecard)

One row per round in `LEVEL1-REPORT.md`, same columns every time, from round 0:

| Group | Measure |
|---|---|
| Checks | suites passed / total; new checks, each with its break |
| Bots (6 seeds) | per bot: clears, time median and range, collapses, wind lost, toys stopped, hints fired per run |
| Where people fail | the person bot's collapses by column |
| Teaching | for the person bot: seconds to the first shot, first climb, first rewind |
| Readability | the lowest readability figure on any surface, and where |
| Cost | `draw()` ms, median and p95, at normal speed and under 4× CPU throttle; baked canvas memory, MB; page weight, KB |
| Sound | per voice and the music: peak and RMS through a 300 Hz high-pass; headroom at the worst pile-up |
| Findings | opened / fixed / partly / disputed / deferred, by severity; overrides used (of 2) |
| Fahad's queue | items waiting in `FOR-FAHAD.md` |
| Stills | the same eight camera positions every round, on one contact sheet |

## What I cannot do alone

No check and no reviewer replaces these. They are queued in `FOR-FAHAD.md`
as they come up, so nothing waits on them mid-run:
- **Playing it with your hands:** the gates for R3a, R3b, R2 and D.
- **A real phone:** frame timing, touch climbing on four buttons, and stage
  D's "on a phone from cold".
- **Listening:** the footstep, shot and minor-chord voices, and the music.
- **Taste calls** the plans leave to you, the rank table among them.

**The risk:** the changes most likely to come back from your hands are stage
D's (hints, pads, rank). They go first, so the art is drawn around the final
HUD and pads, and the box lid is timed to a clear sequence that already
exists. After round 2 you get a five-minute play note; answer in
`FAHAD-NOTES.md` whenever you like, and the next round takes it in.

## Rules that hold throughout

- **Content limits:**
  - nothing like Metal Slug or Toy Story;
  - nothing on the banned list: green army men, a cowboy, a spaceman, a
    piggy bank, a slinky dog, a potato-head, little green aliens, a
    destructive child, humans, or toys coming alive when people leave;
  - **no character may resemble a Nazi German soldier or SS officer** in
    uniform, cap or insignia;
  - the desk holds no photo frame, screen, mirror, writing, calendar or
    poster;
  - the lamp keeps a straight stem and a drum shade;
  - the music is not a known tune.
- **The look:** pixel art stays at the current resolution, with no redraws at
  a higher resolution and no smoothing. RUN = 190, and no new enemy types.
- **The room's rules:** one depth per object; anything that looks climbable
  is climbable; nothing in the room moves in a bullet's colour or size.
- **Measuring:** measure the thing itself, assert every precondition, write
  no unmeasured number in a comment, and break every new check on purpose
  before trusting it.

## When I stop early and ask

- `FAHAD-NOTES.md` says stop.
- A hard rule is in question, for example whether a sprite or a melody
  resembles something banned.
- A blocker, disputed or not, survives two rounds of fixes.
- A third override would be needed.
- A bot's clear time or collapse count moves outside its band in a round
  whose scope was not meant to move it, and I can't find why.
- From round 6 on, once every scoped round is built or cut: two rounds in a
  row end with nothing above a nit. Then the level is done, and round 10's
  verification is run next.

## What you get at the end

- `LEVEL1-REPORT.md`: what each round did, every finding and what happened to
  it, the scorecard round by round, the parking lot, and what is still open.
- `FOR-FAHAD.md`: one session of 20 minutes or less of plays, phone checks
  and listening, each with what to look for; the taste calls; any overrides
  with the line that undoes each.
- One tagged commit per round, `l1-r1` to `l1-r10`.
