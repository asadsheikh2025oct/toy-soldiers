# Review of excitement round 9: power tiers and the charge shot (built, measured, reverted)

*Independent review, 2026-12-16. Lens: new player. Scope as re-briefed at
GO: every game change of round 9 was reverted, so the round is docs-only.
The work is `git diff ex-r8` (the plan's round 9 section and log,
`EXCITEMENT-REPORT.md`, `FOR-FAHAD.md`), plus the builder's two patches in
the shared notes folder. I didn't read `ROUND-STATE.md`.*

*Every measurement was made on copies in my own scratchpad
(`C:\Users\asadi\AppData\Local\Temp\claude\s\838701299131\scratchpad\`),
each tree served on its own local port, each scorecard in a freshly loaded
page. The project's files are untouched except this one.*

## Verdict

**Ready to commit as `ex-r9`, a docs-only round, once M1 is fixed in
`FOR-FAHAD.md`.** No blockers.

- The attempt was measured honestly. Every builder figure I re-ran matched
  exactly.
- The revert is complete. The code is `ex-r8`'s byte for byte, both
  scorecard hashes match, and the suites pass twice (§2).
- M1 is a fix to the write-up for Fahad. It tells him the cork made the phone
  "too easy" and "a walk". That rests on a single run, and by the better
  bands the same item recommends, the cork as built would have passed. M2 and
  M3 add measured evidence to his options. Neither blocks the commit, but the
  pause item is what Fahad decides from, so it should be fixed first.

## 1. Was the attempt measured honestly? Yes (measured)

I applied `ex-r9-q4-tiers.patch` and `ex-r9-q3-cork.patch` to clean `ex-r8`
archives. Both applied cleanly. I also made an "as built" copy of the Q4
patch with `CORK_HP = 2`, because the patch is saved at T1 (`CORK_HP = 1`).
Every run is `EX.start()` from each copy's own `scorecard-ex.js`, giving
person-bot collapses laptop / phone.

| build | drain | builder's log | mine |
|---|---|---|---|
| Q4 + Q3 as built (cork 2) | on | 4 / 0; 66.7 C / 77.5 B; person tier 1 on every seed; careful tier 3, 8 cork kills | **identical** (person tiers `111111` on both cameras, careful `333333`, cork kills 8 on every seed) |
| + T1 (cork 1) | on | 5 / 1; 66.7 C / 72.5 B; careful 2–3 cork kills | **identical** (2 laptop / 3 phone) |
| + T1 | off | 6 / **7** (P2 miss) | **identical** (phone `130030`, collapses at cols 293–317) |
| the cork alone (cork 2) | on | 4 / **0**; 60.0 C / 77.5 B; careful 7 / 9 cork kills; sprayer `000801` / `111111` | **identical**, sprayer included |
| the cork alone | off | 5 / 2 | **identical** |

- **The P5 miss is real, and the trace's explanation fits.** In every Q4
  variant the person bot's highest tier is 1 on 12 of 12 runs. Its time at
  tier 2 is 0% on every run.
- **The P4 miss is real, and so is the P2 miss** at T1 with the drain off.
- **Not re-run:** T2, T3, T1 + T3, the cork alone at T1, and the as-built
  drain-off row. With the five rows above all exact, I see no reason to
  doubt them.
- **The coordinator's ruling was right.** Neither P4 nor P5 is met, and the
  section's ladder was walked one rung at a time as written. Round 8's
  reviewer proposed the band changes after measuring, so taking them would
  be the "re-measure until it passes" the session rules forbid. Refusing
  the waivers is what keeps P5, the "does too little" band, meaningful.

## 2. Is the revert complete? Yes (measured)

- **Code:** `git diff ex-r8 --quiet -- '*.js' '*.css' '*.html'` is clean.
  Against a fresh `git archive ex-r8`, `game.js`, `audio.js`, `style.css`,
  `scorecard-ex.js` and `test-challenge.js` are byte-equal, and every other
  file differs only in line endings (the `autocrlf` checkout).
- **The scorecard** (my hash is FNV-1a over `JSON.stringify` of each run's
  field values in order, then over the 48 run hashes):
  - `EX.start()` on the working tree, all 41 fields: **4534a658**, `ex-r8`'s
    figure in the log;
  - `EX.start({ drain: false })` on the working tree, `ex-r7`'s 38 fields:
    **999c5170**;
  - `ex-r7`'s own tree and scorecard, in one method: **999c5170**, with all
    48 per-run hashes identical to the working tree's. Drained and wound are
    0 / 0 on every run.

  My serialiser gives the builder's values, so the method is now shared.
  It's worth writing into the plan (§4).
- **The suites twice in one fresh page,** in the session prompt's order:
  **385/388 on both passes**, with the failure text identical between them.
  The only misses are the three known ones, at their logged figures:
  - `[sprayer]` 2/6;
  - `[rank]`: careful 100.0 A ×6; sprayer 77.5 B ×4, 30.0 D, 38.5 D;
  - `[toggle]`: planted 0, 375, 129.9 s; free 13, 1450, 290.0 s.

  By suite: teach 24, desk 23, room 15, mouse 19, challenge 32/35, game 83,
  feel 39, soldier 38, rusty 21, rescue 13, jack 23, audio 55. That took
  15.5 minutes for both passes.
- **`build-level.js`** is unchanged (no diff against `ex-r8`).
- **New checks to break:** none. Round 9 left no checks in the tree. The
  builder's 12 breaks were made on code that has since been removed, so I
  didn't repeat them.

## 3. Is the write-up for Fahad sound?

The item is plain, short and mostly accurate. It says what was built, why
each part came out, and asks one question. Three findings change what it
tells him.

### M1 (major). "On its own it made the phone too easy" overstates one run, and leaves out that the better bands pass the cork. *Measured.*

- **With power off, the phone's 2 collapses are both on seed 1** (per seed
  `200000`, score 50.5). With the cork, seed 1 scores 70.0 and collapses 0
  times. The phone's P4 is decided by whether that one run collapses twice
  or not at all. That is round 8's reviewer's point, which the item quotes
  but doesn't connect to the cork.
- **The medians hardly move.** With the cork alone and the drain on, the
  laptop median is 60.0 C, the same as without it; the phone's is 77.5 B
  against 75.0 B. With the drain off the laptop has 5 collapses against 6,
  and the phone 2 against 4.
- **By the bands the item recommends, the cork as built passes:**
  - collapses summed over both cameras, at least half of power off's:
    drain on 4 + 0 = 4 against ≥ 4; drain off 5 + 2 = 7 against ≥ 5;
  - median no more than 10 points above, on each camera: +0.0 / +2.5.

  So the item's "it needs tuning so it doesn't make the phone a walk"
  isn't supported. "A walk" is not a fair word for 0 against 2 collapses
  in one run.
- **Fix:** reword the "Why the charge shot came out too" paragraph:

  > "On a phone, the person-like bot stopped collapsing (0 in six runs,
  > against 2, both in the same run, without it). Scores barely moved. The
  > rule for these rounds says a change comes out if it misses a band
  > written before building, and it did, by that one run. Counted over the
  > laptop and the phone together, as the bands below suggest, it would
  > have passed."

  Then present option 3 as "the cork as built, measured by the better
  bands", not "made weaker". The revert itself stands: the bands are the
  ones written before building.

### M2 (major). The options are offered as "none tested". A cheap probe of each shows option 2 meets every band, and option 1 doesn't. *Measured, on lab copies, not builds.*

I made three one-line variants of the as-built Q4 patch in my scratchpad.
These are probes for Fahad's options, not tuning steps: the round is
reverted and stays so.
- **opt1:** only a collapse costs a tier (`unwind`: tier −1 only if
  `player.wind <= 0`);
- **opt2:** a 3 s shield (a hit within 3 s of a tier gained doesn't cost
  it);
- the `…n` variants: the same, with the cork disabled (`OVERWIND = 1e9`).

| variant | drain | person collapses (off: on 6 / 2, off 6 / 4) | median | person highest tier | person tier ≥ 1 held (off: 0–10% / 7–9%) | sprayer seeds with a collapse |
|---|---|---|---|---|---|---|
| opt1 + cork | on | 3 / **0** | 69.2 C / 77.5 B | `322223` / `333333` | 33–80% / 71% | **0 / 0** (off 2 / 6) |
| opt1, no cork | on | 6 / **0** | 66.7 C / 75.0 B | `322223` / `333333` | 29–80% / 71% | **0 / 0** |
| opt2 + cork | on | 4 / **0** | 66.7 C / 77.5 B | `222222` / `222222` | 17–44% / 34% | 2 / 0 |
| **opt2, no cork** | on | **6 / 2** | 66.7 C / 75.0 B | `222222` / `222222` | 16–44% (median 33) / 25–34% (median 33) | 2 / 0 |
| **opt2, no cork** | off | **6 / 4** | 66.7 C / 75.0 B | `222222` / `222222` | 17–44% / 25–34% | 2 / 0 |

- **Option 2 without the cork meets P1–P5, both drain settings, by the
  section's own per-camera bands:**
  - its collapses equal power off's exactly;
  - the person bot reaches tier 2 on 12 of 12 runs;
  - power held is +33 / +24 points on the median seed;
  - every clear holds;
  - person mean wind with the drain on minus off is −6.5 / −6.5 (P7's
    person half; I didn't record the careful bot's).
- **Option 1 is too easy on the phone,** with or without the cork. The
  person bot holds tier 3 for the whole phone run and never collapses, and
  the sprayer never collapses on either camera. The item's "it makes the
  end easier for a good player" undersells it: it carries a button-masher.
- **The cork is what breaks the phone's P4,** in every variant that has it.
- **Caveats to state with it:**
  - **The 3 s was chosen after seeing the builder's "about 2 s" trace,** so
    it's fitted to this bot. A later round must write the shield's length
    before measuring, and check 2 s and 4 s either side.
  - **Option 2 passes partly because it changes little for the person bot.**
    Its collapses are identical, all at the toy box (cols 293–317), and its
    time at tier 2 is only 6–9%. The tiers would *show* growth, without
    changing the fight that decides the run. That is a feel question for
    Fahad, not a band.
- **Fix:** in the item, mark option 2 as "probed, not built: met every band
  without the cork", and option 1 as "probed: too easy on the phone". Keep
  "none is built".

### M3 (major, opinion and measured). The item doesn't say why the cork plays as a free opener, which matters more than its strength.

- **Measured, in the as-built copy:**
  - From `launch()`, one second standing and one walking right overwinds
    the spring. The cork overwinds whenever fire is up, walking included.
  - The line "THE SPRING IS OVERWOUND · YOUR NEXT SHOT IS A CORK" goes up
    about 2 s into level 1, before the player has fired a single shot or
    met a toy.
- **What follows from that:** any pause of 0.8 s with a full spring, which
  is every walk between fights, means nearly every fight opens with a cork.
  The careful bot fires 9–10 a run, the person bot 2–6. Q3's case, "it makes
  *not* firing a choice with a payoff", doesn't hold. It costs nothing and
  needs no decision.
- **For a new player,** it teaches a charge shot before they've learned the
  gun, in the level that teaches keys. The HUD's "cork" is a few small
  pixels after "rescued 0/3", and pale gold pips next to the ordinary ones
  are hard to tell apart.
- **Fix:** add one line to option 3, untested: "make the cork a trade,
  not a freebie: it spends a third of the spring (4 turns), or it charges
  only while he stands still, so it's a choice before a fight". If tried,
  hold its first hint until the player has fired at least once.

### Minor

- **m1 (read):** the retry bands are right as far as they go: summed P4,
  +10 median, tier 2 time tracked. I'd add three, written before measuring:
  - **the sprayer as a guard:** seeds with a collapse no fewer than half
    of power off's (each camera). Tiers took the phone's 6 to 0 in every
    tier variant. Without this, "carried a masher" goes unseen.
  - **the shield's length** (if option 2), with its neighbours checked;
  - **P5's person half kept as written** (tier 2 on 4 of 6 seeds, +15
    points held). It was the band that caught the problem.
- **m2 (read):** the item's words are consistent with the rest of
  `FOR-FAHAD.md` ("the perfect bot", "the tacks" are its established
  terms), and "never reached tier 2 on any of 12 runs" holds for every
  variant (§1). No change.

## 4. For round 10

- **What the `ex-r9` commit takes:** `EXCITEMENT-ROUNDS-PLAN.md`,
  `EXCITEMENT-REPORT.md`, `FOR-FAHAD.md` and this review. It does **not**
  take `LEVEL2-PLAN.md`, which is modified in the tree by other work (a
  level 2 file: never commit), nor the untracked `EXCITEMENT-SESSION-PROMPT.md`,
  `NEXT-SESSION-PROMPT.md` or `REVIEW-L2-PLAN-*`. Stage files by name, never
  `git add -A`.
- **No contact sheet is needed.** The canvas is `ex-r8`'s, and
  `scorecard/ex-r8-contact.png` (committed) stands.
- **The hash method** is now confirmed between three sessions: FNV-1a 32-bit
  over `JSON.stringify(keys.map(k => run[k]))`, then over the 48 hex strings
  joined. Put it in the plan's measuring notes so round 10's O-band hashes
  compare directly.
- **Where the person bot collapses:** in every variant, switch on or off,
  its collapses are at the toy box (cols 282–317). Round 10's "no collapse"
  mark and the splits will be decided there for a typical player, and round
  11's carousel boss lands on the same spot. Measure the boss's effect on
  difficulty against that cluster, not the level's total.
- **A6 now has no "show power" work.** Round 9's HUD tier words were
  reverted with it. Round 10's chain is the only A6 left, and the most
  natural home for "the player sees themselves getting better within a
  run". If the chain gives a reward (pitch, octave), it shouldn't also hand
  out power, or it reopens P4 without a band.
- **P4 per camera on six seeds is noise-bound.** Power off's phone figure is
  2 collapses in one run. If round 10 has a "not much easier" band, write it
  summed over both cameras from the start.
- **The three known misses are routed to round 9, which is now empty.**
  Their names in `test-challenge.js` say "route: round 6, then round 9".
  With round 9 reverted, nothing is due to fix the sprayer keeping the
  spread to the jacks. The coordinator should re-route them, to a named
  later round or to "accepted, tracked", and the check names should follow.
  Round 10 must not edit them silently. (Read.)
- **The suites take a while in a hidden pane** (test-audio's timers). Leave
  them running and poll; don't run a scorecard in the same page.

## Appendix: method

- **Trees** (all in the scratchpad):
  - `r7`, `r8`: `git archive` of the tags;
  - `q4`: `ex-r8` plus `ex-r9-q4-tiers.patch`, which is T1;
  - `q4b`: `q4` with `CORK_HP = 2`, as built;
  - `cork`: `ex-r8` plus `ex-r9-q3-cork.patch`;
  - `opt1`, `opt2`, `opt1n`, `opt2n`: one-line edits of `q4b`'s `unwind()`,
    and of `OVERWIND` for the `n` copies.
- **Serving:** a 20-line static server (`serve*.js`), one port per tree,
  `127.0.0.1` only.
- **Runs:** each scorecard run is in a freshly loaded page of its own tree.
  The suites run on the project's own dev server (`toy-soldiers`, 8082), in
  a page with nothing else run in it.
