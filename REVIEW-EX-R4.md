# Review: excitement round 4, the dodge rule and the re-baseline

*Independent review, 2026-12-16. Lens: systems and tests, and whether the
measuring method is honest. Tree: `ex-r3` plus the uncommitted round 4
changes to `test-challenge.js` and `scorecard-ex.js`. I changed no project
file but this one and committed nothing. Every probe below ran in memory,
in a fresh page, on a copy of the source text fetched from the dev server.*

**In short:** no blockers.
- The fixed rule leaves the walker and the sprayer untouched, run for run.
- The re-baseline reproduces to the digit, and so do the reverted fan's
  figures.
- No trace of the fan is left in the code.

**Four should-fixes, all measured:**
- **S1:** the dodge's jump simulation ignores ceilings.
- **S2:** the col-267 "design finding" is a pit the bot walks into, through
  an old bot habit.
- **S3:** the careful bot declines a dodge on every seed. The plan says
  none was declined.
- **S4:** `[dodge]` doesn't pin the rule it guards.

---

## 1. Cold pass (written before reading any code or plan)

**Conditions:**
- The Browser pane couldn't be shown: this session isn't open in a window.
- So I played in stepped frames. I drove `frame(t)` by hand with keyboard
  events and crude input: hold right, fire, hop when stuck.
- Desktop screenshots stopped rendering after about 25 s of play. The touch
  run (740 × 360, reloaded) rendered.
- Only the levers the game exposes on `window` were read before this was
  written.

**What I saw:**
- **Splash:** clean, with the control legend. Touch says "Tap to start".
- **Opening:** the rusty soldier's shots are small yellow dashes at chest
  height along the floor line. Readable.
- **The first two pits:**
  - I fell into the pit after the outlet section, and into the one after
    the shallow water.
  - Each fall cost the wind and put me back at the flag quickly.
  - With a planned hop I cleared them.
- **Shots:** several were in flight at once near the book stack and the
  water. A runner holding fire who never dodges went 100 → 75 → 50 wind in
  the first ~2000 px.
- **My crude input stalled at a climb near x 2482.** That is my input, not
  the game.
- **Touch:**
  - The pads sit over the floor band.
  - The fire pad covers the far lip of the first pit, and a soldier
    standing at it.
  - This is round 3's parked item; nothing new.
- **This round:** nothing new on screen that I could see. That fits a
  round that changes only the measuring.

---

## 2. What changed since `ex-r3`

`git diff ex-r3 -- '*.js'` touches two files:

**`test-challenge.js` (+71 / −3):**
- Each enemy shot is stamped with `seeAt` as it leaves `fireAt`:
  - at once for the careful bot;
  - 0.2–0.4 s later for the person bot, from its own generator, `dodgeRnd`.
- The frozen rule: `meets`, `standing`, `jumping`, `badLanding`,
  `dodgeNow`.
- A dodge holds jump for 0.3 s and keeps the run and fire keys it began
  with.
- `run()` returns `dodges` and `declined`.
- A new check, `[dodge]`.

**`scorecard-ex.js` (+5):** two tracked rows.
- "dodges, careful; person".
- "declined dodges by column, person".

**Unchanged against `ex-r3`:**
- `game.js`, `jack.js`, `index.html`, `test-jack.js` and every other suite
  (`git diff --quiet`).
- `RUN = 190` (`game.js:15`).

---

## 3. The suites

*Measured.* Each suite ran in its own freshly loaded page, desktop
viewport, using the `__suite` loader.

| Suite | Result |
|---|---|
| teach | 23/23 |
| desk | 23/23 |
| room | 15/15 |
| mouse | 19/19 |
| game | 75/75 |
| feel | 39/39 |
| soldier | 38/38 |
| rusty | 21/21 |
| rescue | 13/13 |
| jack | 23/23 |
| audio | 55/55 |
| challenge | 31/32 |
| **Total** | **375/376** |

**The one failure is the accepted `[rank]` miss:** person 31.1 D, 40.6 C,
23.5 D, 29.4 D, 26.9 D, 42.1 C (median 30.3, D).

**The sprayer clause** now sits in its own check and passes: careful 100.0
A ×6, sprayer 64.4 C ×5 and 22.5 D.

**Why 376 and not 372 (see N1):**
- Round 3's review counted 372 before its fixes went in.
- Its fixes added `[burst]`'s dodge check, split `[rank]` in two, and added
  one audio check.
- Every suite but challenge is byte-identical to `ex-r3`.
- With the dodge switched off in memory, challenge is 30/32: `[dodge]` and
  `[rank]` fail. So `ex-r3` itself is 375, and round 4 adds one check.

---

## 4. The dodge rule

### 4.1 The walker and the sprayer are untouched

*Measured.* I ran the challenge suite twice:
- as is;
- with the dodge block's guard replaced by `if (false)` in memory.

**Result:**
- Every walker and sprayer line is identical, seed for seed: time, wind
  lost, toys stopped, shots at it, collapses and reach.
- The `[toggle]` and `[fair]` lines agree too, apart from the shot total,
  which includes the dodging bots.
- `dodgeRnd` is a generator of its own, so the game's random numbers and
  the person bot's target reactions are untouched.

### 4.2 Every dodge, traced

*Measured: the suite with a logger spliced into the copy.* Over the
suite's runs (6 careful, 6 person, desktop camera):

**The careful bot dodges twice a seed, the same two places every time:**
- col 222, standing, the shelf jack's shot, rising 58 px;
- col 262, running, a jack shot, also 58 px.
- Neither trigger shot hits it.
- Every careful run is identical, so the count is 12.

**The person bot dodges 7 times:**
- **Four are clean:** cols 206–207 on seeds 4, 5 and 6, and col 250 on
  seed 1. Each rises its full 58 px or more and isn't hit by the shot.
- **One is mixed:** col 258 on seed 1. It is clean against its own trigger
  shot, but a second shot struck him in the air. He lost no wind to it
  within the logger's 0.8 s window.
- **Two can't leave the ground:** col 286 on seed 1 rose 0 px, and col 280
  on seed 3 rose 24 px.
  - Both were hit by the shot they dodged.
  - Seed 3 collapsed from it.
  - See S1.

**Where the person bot's 44 shot hits come from:**
- 33 arrive before its reaction delay ran out.
- 9 more meet it in the air, during its own jumps.
- These cluster at the shelf jack (col 225), under the bookcase (cols
  278–286), and over the hole at 265–267. That is the rule working as
  written: a person reacting 0.2–0.4 s late takes those.
- One was seen while he was on the ground and wasn't dodged (col 207, seed
  1).
- Two are the failed dodges above.
- **Nothing in the trace shows the rule dodging a shot a person couldn't.**
  When it acts, it acts after the person's delay and with a jump the game
  really gives, except under a ceiling.

### 4.3 Is it a fair model of a careful player and of a person?

*Measured where stated; otherwise opinion.*

**What it gets right:**
- The person dodges 0–3 shots a run.
- Its hits are dominated by shots that arrive inside its reaction time,
  and by shots it meets in the air.
- Keeping the held run and fire keys fixed the first rule's side effect.
  Person fire held is back to 3–4% / 3–5%.

**Where it parts from a player:**
- **Ceilings (S1):** it jumps under the bookcase, where no jump exists. A
  player wouldn't try.
- **Its arc is the smooth one** (apex 61.6 px, `JUMP²/2·GRAV`). The game
  steps at 1/60 s and rises 58 px (measured). So the model is up to about
  4 px optimistic at the top. No dodge was lost to it in the trace (N2).
- **A declined dodge is retried a frame later.** At col 262 the careful bot
  declines (the landing would be the hole at 265–267), runs on 0.1 s, and
  jumps once the landing clears.
  - A player would do much the same.
  - But it means the declines exist and are real (S3).

**Does it still change other behaviour as a side effect?**
- Not the walker's or the sprayer's (4.1).
- For the careful and person bots, a dodge shifts timing. That changes
  which toys are met where, as the plan explains for shots at the careful
  bot (4 → 2).

**Measured, as a fact for the rank re-scale (N3), with the dodge on and
then off:**

| Person bot | Collapses, desktop | Collapses, touch | Median rank (suite) |
|---|---|---|---|
| Dodge on | 23 | 17 | 30.3 D |
| Dodge off | 20 | 20 | 35.6 D |

On desktop, most of the difference is S2's pit.

### 4.4 Col 267 is a pit, not a guard

*Measured.* This is the finding behind S2.

**The tiles:** row 15 at cols 265, 266 and 267 isn't solid. That is a
hole three tiles wide between the squad and the toy box.

**Every person collapse logged at col 267 is a fall into it:**
- 8 on desktop and 3 on touch, each at y 380–384 (floor at 300).
- They were recorded per collapse with the bot's own `run()`.
- These runs reproduce the scorecard's collapse columns exactly.

**Traced frame by frame (person, seed 4, t 37.35–37.95):**
- He lands at col 262 with a jump still buffered from the air.
- On the landing frame the policy lets go of jump. The buffered jump fires
  and is cut at once to −140, so vy is −115 a frame later.
- He bunny-hops about 6 px high at full run.
- When `gapAhead()` presses jump, he is mid-hop with no coyote time, so
  nothing happens.
- He runs off the lip into the hole.

**These cut hops are an old bot habit:** 31–49 a run, the same with the
dodge on or off.
- **With the dodge off:** the squad (col 244/245) takes most person runs
  first. Pit falls are 2 on desktop and 3 on touch.
- **With the dodge on:** more runs get past the squad, on 50 wind, and fall
  in here (8 on desktop).

---

## 5. Were the bands written honestly?

*Measured (the re-runs) and opinion (the judgment).*

### 5.1 The re-baseline reproduces

`EX.start()` ran in fresh pages, started once with `settings.touch` false
and once with it true. The two outputs are identical, and they match the
plan's "fixed bots" column:

| Measure | Desktop | Touch |
|---|---|---|
| Near-misses / hits, person | 41/44 | 31/44 |
| Collapse window | 74% | 59% |
| Shots at the careful bot | 2 | 3 |
| Fire held, careful | 13% | 13% |
| Fire held, person | 3–4% | 3–5% |
| Careful time | 43.8 s | 42.6 s |
| Decisions per 10 s | 5.2 | 5.6 |
| Dodges, careful; person | 2; 0–3 | 3; 0–3 |
| Declined, person | none | none |

### 5.2 The fan, rebuilt in memory, reproduces too

I put the patch's `game.js` half into `update()` in memory and ran the
scorecard. Every figure the plan gives comes out exactly:

| Measure | Desktop | Touch |
|---|---|---|
| Near-misses / hits | 95/89 = 1.07 | 47/56 = 0.84 (band ≥ 1.0: **miss**) |
| Collapse window | 30/40 = 75% (band ≤ 74%: **miss**) | 46% |
| Fire held, person | 2–4% (band ≥ 3%: **miss**) | 3–5% |
| Shots at the careful bot | 11 | 6 |
| Collapses, person | 40, 22 of them at cols 275–282 | — |

### 5.3 Did seeing the fan bend the bands?

**My judgment:** not toward the fan.
- The fan failed three of them and was reverted.
- The two A2 bands step toward their targets from the new baseline, as the
  first table did.

**Two weaknesses, neither of which changed this round's outcome (N4):**
- **Two principles, used side by side:**
  - The collapse window is "no worse" (≤ 74% / ≤ 59%, the baseline
    exactly).
  - Careful fire held keeps the old table's ≥ 11%, though the fixed
    baseline is 13%.
  - With the fan, careful fire held measures 11–13%. It passes ≥ 11% and
    would have missed a "no worse" ≥ 13%.
  - So where the choice mattered, the looser principle was the one the fan
    passed.
- **The collapse window is a ratio, banded at the baseline itself:**
  - The fan's miss there is 75% against 74%, which is 30/40 against 17/23:
    noise.
  - The fan's real harm was 23 → 40 person collapses, and no band counts
    that.
  - The revert was right on its other two misses. But "≤ 74%" will flip on
    a single collapse in later rounds.
  - S2 also matters here: 8 of the 17 collapses in that window are the
    bot's pit falls.

---

## 6. The reverted fan: anything left?

*Measured.* Nothing.
- `game.js`, `jack.js` and `test-jack.js` are byte-identical to `ex-r3`.
- A search of every `.js` and `.html` outside `_tools/` finds no
  `fanned`, `JACK_SHOT`, `JACK_FAN` or `r4-a2`.
- **The jack's firing line is the old aimed one:** 170 px/s, every
  0.75 s.
- `_tools/r4-a2-wip.patch` exists, as the plan says. `_tools/` is
  git-ignored, so the patch lives only there and in the shared notes
  folder.

---

## 7. Breaking `[dodge]`

*Measured: each break in a fresh page, in memory, on the fetched source.*

| Break | `[dodge]` |
|---|---|
| The dodge switched off (`if (false)`) | **FAIL**: careful 0, person 0 |
| Every bot dodges (the `kind` guard removed) | **FAIL**: walker 37, sprayer 10 |
| The rule's two clauses removed (jump at every threatening shot, ignore the landing) | **passes**: careful 18, person 6, declined none |

**It catches a dead dodge and a leak to the wrong bots. It doesn't catch
the rule being wrong** (S4).
- The dodge-off break failed only `[dodge]` and the accepted `[rank]`
  (30/32).
- For the other two breaks I read only the `[dodge]` line.

---

## 8. Findings

### Blockers

None.
- No hard rule is touched: no art, music, map or enemy changed, and
  `RUN = 190`.
- The person bot clears 6/6 on both cameras, with collapse-to-control at
  0.42–1.10 s.
- `[rank]` is the accepted miss.

### Should-fix

**S1. The dodge's jump ignores ceilings, so the bot "dodges" where no jump
exists.** *Measured (4.2), stepped frames.*
- **What `jumping()` does:** it flies the smooth arc through anything
  overhead.
- **Under the bookcase** (cols 279–286, solid `B` at rows 11–12, flush with
  his head):
  - the person bot's dodges rose 0 px (col 286, seed 1) and 24 px (col 280,
    seed 3);
  - both were hit by the shot they dodged;
  - seed 3 collapsed from it.
  - That is 2 of its 7 suite dodges.
- **Why it's in scope:** the rule as logged says he jumps only if "a full
  jump … keeps his box clear". A jump into a ceiling isn't one.
  - So this is making the code match the frozen rule, not changing it.
  - The fix: end the simulated arc, or count it as not clearing, where it
    meets a solid tile overhead.
- **After the fix:** the person runs' timing shifts, so the fixed-bot
  baseline needs re-measuring before round 5 uses it.

**S2. The person bot's col-267 collapses come from an old bot habit, not
the toy-box guard. The plan sends them to the layout rework as a design
finding.** *Measured (4.4).*
- **What the plan says:** these are collapses at "col 267 (the toy box's
  first guard)", "the next wall after the squad", and "logged for the
  layout rework".
- **What they are:** every one is a fall into the hole at cols 265–267.
  - The bot lets go of jump on landing, so a buffered jump is cut to a
    6 px hop.
  - It then presses jump for the gap in mid-hop, with no coyote time.
- **The habit is old:** 31–49 cut hops a run, the dodge on or off. The
  dodge only delivers more runs to the hole alive.
- **Why it matters:**
  - 8 of the 23 desktop person collapses, and so most of the 74% window
    that the "no worse" band is anchored to, are a bot artifact.
  - The layout rework may design against a problem that a person holding
    jump wouldn't have.
- **The fix, in order:**
  1. Correct the record in the plan's round 4 entry, and tell the layout
     planner.
  2. Whether to cure the gap-jump habit (hold the jump through the landing,
     or press fresh) is a logged bot decision for the coordinator. It is
     not the frozen dodge rule, but it does move the baseline.

**S3. The careful bot declines a dodge on every seed. The record says none
was declined.** *Measured (4.2, 7).*
- **What happens:** at col 262 the dodge would land in the 265–267 hole,
  so it is declined, then taken 0.1 s later.
- **Who reports it:**
  - The suite's own `[dodge]` line prints "declined at cols 262 262 262 262
    262 262".
  - The scorecard reports only the person's declines ("none").
- **What the plan says:** "No dodge was declined anywhere (no hole or pin
  under a dodge's landing)".
- **Fix:**
  - show the careful bot's declines in the scorecard row too, or say
    "person" in the record;
  - and correct the sentence. 262 is the same hole as S2.

**S4. `[dodge]` doesn't guard the rule it is named for.** *Measured (7).*
- **What it checks:** that some dodge happened, that walker and sprayer had
  none, and that `declined` is an array.
- **What slips through:** the round-0 style rule, with no clearance test
  and no landing test, passes it.
- **Suggested additions,** a stepped probe like `[burst]`'s second check,
  which is a check and not a mechanic:
  - a shot a full jump clears is dodged, and misses;
  - a shot no jump clears isn't jumped;
  - a jump that would land in a hole is declined, and counted;
  - and after S1: no jump under a ceiling.
- **Then** break each clause once.

### Nits

**N1. The brief's "372 checks" is stale.** *Measured (3).* It is 375 at
`ex-r3` and 376 now. Only the person `[rank]` fails.

**N2. The model's arc is about 4 px optimistic at the top.** *Measured.*
- The smooth arc tops out at 61.6 px. The game's 1/60 s steps reach 58 px.
- No dodge lost its shot to this in the trace.
- If a later shot comes in at head height, simulate the same steps the game
  takes.

**N3. The dodge costs the person bot on the measures that are tracked
rather than banded.** *Measured (4.3).*
- Desktop collapses 20 → 23; touch 20 → 17.
- Suite median 35.6 → 30.3, both D.
- On desktop this is mostly S2.
- It's recorded so the rank re-scale (Fahad's accepted miss) is set
  against the bots as they now are.

**N4. The band principles.** *Measured (5.2) and opinion.*
- Write per measure whether a band is "no worse than the baseline" or
  "the old floor", and use one rule.
- Consider banding the person's collapse count, or at least tracking it
  next to the ratio.
- The ratio alone hid the fan's 23 → 40 and flips on one collapse.

**N5. The fan's code survives only in an ignored folder.** *Measured.*
- `_tools/` is git-ignored, and the shared notes folder can be cleared.
- If the fan is to come back in the layout rework, keep the patch
  somewhere durable.

### For Fahad, or the parking lot

None from this round. *Opinion, from the cold pass:* the touch pads over
the floor strip, already parked by round 3.

---

## 9. Verdict

**No blockers. The measuring method is honest in what it does:**
- The walker and the sprayer are untouched.
- The re-baseline and the fan's figures reproduce exactly.
- The fan was reverted on real misses and left no trace.
- The dodge acts only after the person's delay.

**Its weak points are in what it reports and what it skips:**
- jumps into ceilings (S1);
- a bot-made pit fall written up as a design finding (S2);
- careful declines left out of the record (S3);
- a check that would pass a wrong rule (S4).

**Ready to commit as round 4 once:**
- S1 is fixed and the fixed-bot baseline is re-measured (the bands
  re-derived by the same principle, N4);
- S2 and S3 are corrected in the record, and the layout planner is told
  that col 267 is a bot artifact at a pit;
- S4 is in and broken on purpose once.
