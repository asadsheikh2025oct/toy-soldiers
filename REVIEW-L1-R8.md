# Review — Level 1, round 8 (round 7's findings, and a seeded `playBot`)

*Independent game-design review, 2026-12-14. Lens: **systems and tests**.
Scope: the fixes for `REVIEW-L1-R7.md` S1′ and N1–N5, the key moved from
col 62 to col 58, and `playBot` seeded with "no help" asked of three seeds.
I did not read `LEVEL1-REPORT.md`, `FOR-FAHAD.md`, `NEXT-SESSION-PROMPT.md`
or any round write-up.*

**How I played and measured.** This session was not open in a window, so
the Browser pane could not be shown. The page ran as a background tab at
about 1.5 frames a second. I drove the clock myself (`tick`/`update` at
1/60 s, then `draw`), on desktop and on a 740 × 360 touch viewport after a
reload. Nothing here is judged by real-time feel. "Stepped frames" means
this. Fresh pages were iframes of the game; broken copies lived in `_mut/`
(deleted after). Bots and suites were also run in pages *with* and
*without* an AudioContext, for the reason in S2.

## Summary

| | |
|---|---|
| Suites, each alone in a fresh page | teach 20/20, desk 23/23, challenge 28/28, game 74/74, room 15/15, feel 37/37, soldier 38/38, rusty 21/21, mouse 19/19, rescue 13/13, jack 23/23, audio 43/43 |
| All twelve in one unstarted page, in order, twice | 366/366 both passes. No result moved |
| Teach then desk, in a **started** page | desk 22/23 on 1 run of 2 (the known leak; found, S3) |
| Bots vs `l1-r7`, page with no AudioContext | **identical** on all 24 runs (clear, time to 0.01 s, collapses, kills, score) |
| Bots vs `l1-r7`, page with an AudioContext | 21/24 identical; sprayer 5, person 1, person 2 differ by 0.02–1.9 s (S2) |
| Bands | in band in both page states: walker never clears; sprayer collapses on every seed; careful and person clear every seed; person median 45.8, **C** |
| Broken copies | 6 made. The 4 changed checks each caught theirs, alone. The key move and the seed being ignored are caught by nothing |
| Blockers | none |
| Should-fix | 4 (one from this round's fix, one from this round's new claim, two older) |
| Nits | 3 |

## First impressions (written before reading the diff or plans)

- The first climb hint is now `LET GO OF → · HOLD SPACE TO CLIMB`.
- On the desk's first shelf, walking on into the green cabinet, I was told
  `← PRESS SPACE ON THE LEG`. A one-frame press there lifted him 2 px and he
  dropped back; held, he climbed to the top. The same on the cushion:
  `← PRESS SPACE ON THE CABLE`, a press does not grab, held he climbs.
  So "press" is still on screen at two climbs.
- The rescue hint, `A TOY ON THE RULER HAS RUN DOWN · BUMP INTO IT`, says
  where and what to do. Better on a phone than "touch".
- From the first flag, the key is in plain sight two tiles before the pin.
- The clear card's time line reads `time 70.4s`; a bot clear in my own page
  wrote "NEW BEST" to storage, which I followed up (S4).
- Touch splash: ◀ ▶ move, ▲ "jump, and climb", ● fire, "Tap to start".

## Findings

### Should-fix

**S1. The climb is a fresh press *then* a hold, and the three climb hints
say only one half each.** (*measured*, stepped frames)
- At the leg (col 124), arriving with jump held, as the "hold every
  button" player does, then letting go of → and **keeping jump held**:
  - he hops on the spot (y 122–146) and never climbs;
  - at 11.8 s he is told `LET GO OF → · HOLD SPACE TO CLIMB`, which he is
    already doing.
- Releasing jump and holding it again climbs to the top (y 60).
- So round 8 traded which player the hint fails:
  - R7's tapper is served;
  - the player already holding jump is now told to keep doing the thing
    that does not work.
  - The code says why: "a climb starts on a fresh PRESS of jump
    (decision 6), and holding it down never will" (`game.js:1167-1169`).
- The two "go back to the climb" hints were not touched and still say only
  PRESS: `game.js:1180`, `` `${way(back.dir)}  PRESS  ${J}  ON THE … LEG/CABLE` ``.
  - On the cable a one-frame press does not grab at all.
  - On the leg it lifts 2 px.
- `test-game.js:425-428` still argues the opposite: "the game must tell
  him … to press - not 'hold'". The check under it matches only `/CLIMB/`,
  so it is green either way.
- Fix direction: one wording for all three, naming both halves, e.g.
  `PRESS AND HOLD` (Fahad's ear decides).
  - Have `climbWords()` take the place ("ON THE LEG/CABLE") and use it at
    `game.js:1180` too.
  - In test-teach, pin both verbs, and add a probe that the back-to-the-climb
    hint uses the same words.
  - Fix the `test-game.js` comment.

**S2. A seeded run is not the same run in every page: the sound draws from
the same `Math.random`, but only once an AudioContext exists.**
(*measured*)
- `audio.js` `hiss()` returns before `Math.random()` when there is no
  context (`audio.js:113-119`). `vary()` also draws.
- A context exists after the first key or tap, or once test-teach
  (line 563) or test-audio has run.
- So the seeded stream is shared between the toys and the sounds. Same
  seed, same build, fresh pages, with and without `Sfx.init()`:

  | Run | No context | Context |
  |---|---|---|
  | `playBot` no help, seed 1 | C, 2 collapses, 59.67 s | C, 2, 62.48 s |
  | seed 2 | C, 1, 56.58 s | C, 2, 67.93 s |
  | seed 37 | **clears**, 60.78 s | **stalls** at col 250, 49.33 s |
  | challenge person, seed 1 | 66.37 s, 38.5 D | 70.40 s, 36.3 D |

- Consequences:
  - test-game's new comment, "A pass or a fail now means the same thing
    every time", holds only for one page state. Running teach or audio
    first, or pressing start, gives different runs.
  - "Bots identical to `l1-r7`" is true without a context (24/24) and false
    with one (3/24 differ). Moving the key moved a pickup sound, and that
    shifted the stream. A change to *sound alone* can now move the
    bots.
- Fix direction: give `audio.js` (and, if wanted, `fx.js`) a random of its
  own. For example, take a reference to the unseeded `Math.random` at load
  and use that, or a small PRNG. The bots and `playBot` would then see only
  the gameplay draws. Re-baseline the bots once after.

**S3. Found: what leaks from test-teach into desk's "the cushion is drawn
soft".** (*measured*; older, since at least `l1-r4`)
- The chain:
  1. Teach's pause check drives `frame(now)` with its own clock
     (`test-teach.js:166-168`: `now = last + 16`, then +500, +500, +100 …).
     It leaves the global `last` over a second ahead of the real clock.
  2. When `requestAnimationFrame` is given back, every real frame until the
     clock catches up gets a **negative dt**. `frame()` clamps dt only from
     above: `Math.min(0.05, …)` at `game.js:3851`.
  3. In a started page `tick()` runs on it, and `playerArt` gets a negative
     `artDt`. `Math.max(0, s.lock - dt)` then *grows*: lock, fire and kick
     climb, and the clip runs backwards.
  4. `reset()` does not reset `art`. So desk draws him in a held collapse
     pose, and his reds land in the 14 px strip the cushion check scans.
- Proof:
  - In a fresh **started** page, `tick(-0.2)` five times gives `art.lock`
    9.6 s, `fire`/`kick` 1, clip `collapse` at t -48. Desk then gives
    **22/23** with the exact R5 detail ("rose up to 5px … steepest step
    7px").
  - The same page with no negative ticks gives 23/23.
  - With dt -0.6 it also fails.
- Why it comes and goes: it needs a *started* page (an unstarted page never
  ticks; there teach then desk passed every time), and a few real frames
  before the clock catches up. Throttled background tabs vary that.
  - Started page, teach then desk: 1 failure in 2.
  - With `last` reset after teach: 1 in 3. The damage is already done
    during teach's later awaits.
- Fix direction:
  - `Math.max(0, …)` in `frame()`: one line, and it also guards a real
    non-monotonic timestamp.
  - Teach's pause check puts `last` back to `performance.now()` in its
    `finally`, before it restores rAF.
  - Optionally, `reset()` also resets `art`.

**S4. test-game writes the player's real best: a 0.07 s clear.**
(*measured*; older, since round 2, `52f0736`)
- The cheer check (`test-game.js:776-782`) clears the level for real,
  4 frames from the toy box. `outroStep` runs to `keepBest()`, which stores
  `ts-best-1 = {time: 0.0667, score: 50, rank: "C"}`.
- I checked all twelve suites, each in a fresh page with the key cleared
  first. **Only test-game writes it**, even in an unstarted page.
- In a browser where the suites run on the same origin as play, every real
  clear after that says "best time 0.1s" and can never be a new best time.
  A player would see it on the first card.
- test-teach already swaps `BEST_KEY` for a test key and restores it. Do
  the same around the cheer check (or around all of `runTests`).

### Nits

**N1. Seeding is honest about the level, but it steps round a bot loop the
comments say is fixed.** (*measured*)
- The level holds:
  - seeds 1–20 pass every assertion the five `playBot` calls make: no help,
    with help, never jumps, holds jump, never fires;
  - seeds 21–80 for the two must-clear calls fail only on **seed 37**,
    both calls, in a page with a context.
  - That is about 1 seed in 80, so about one full test-game run in 13,
    which fits "about one in ten".
- Seed 37 stalls at col 249, facing left, hopping. The gun's aim is locked
  on a rusty soldier one column behind, alive, in state `hide`.
- From that exact state a person walks out: right with jumps reaches col
  270 in 3 s, unhurt. So it is not a soft-lock.
- The cause is the bot's "at most 6 s on one sighting" cap:
  1. `stood` resets the moment the sighting drops.
  2. It gives up, walks right, and loses sight.
  3. The "toy behind, turn round" rule turns it back, and it sees the toy
     again.
  4. It hops, for ever.
- This is the col-250 loop that `test-game.js:960-963` records as fixed.
- Fix direction: remember the toy it gave up on, and do not turn for it.
  Then the seed list could widen without a flaky seed.
- Also unpinned: if `playBot` ignored `opts.seed`, the three-seed check
  would still pass (*code*). Its detail line would just show the same
  collapses three times.

**N2. The key's new place has no check.** (*measured*)
- R7's jumps, taking off 35–8 px before the pin with a 6- or 20-frame
  hold, now take the key **12/12** (r7: 4/6).
- Early take-offs, 45–80 px out, miss it: a long hold sails over the key
  and the pin, and a short one lands on the pin. But the key now sits in
  plain sight two tiles before the hazard, and walking back is two tiles.
  **N2 closed.**
- A broken copy with the key back at col 62, in both `game.js` and
  `build-level.js`, passed teach, game, challenge and desk.
  `npm test` (`build-level.js --check`) catches only a one-file edit.
- If its place matters, a two-line probe would hold it: "the first key is
  between flag 1 and the pin".

**N3. The rank check sets `stats.time` for the lever's words but not
`stats.kills`.** (*measured*)
- `rankLever` scores from its argument but words the toys part from
  `stats.kills` (`game.js:3595`). The check's "all but toys" case,
  `kills: 3`, is told "stop the 13 toys still going" where the run it
  describes has 10 left.
- The check matches `/stop the \d+ toys/`, so it cannot tell.
- In play, `stats` is the run, so the card is right.
- Fix direction: `rankLever(r, s = stats)`, with the words from `s`; the
  check passes its object.

### What earns its place

- **Each changed check now measures what it names.** Broken copies:
  - no `told.rescue = true` → `rescue` fails (19/20), the hint counted on
    every frame;
  - climb words back to PRESS → `climb` fails;
  - respawn 38 px nearer the pin → `respawn` fails (42 px against 76).
    It reads `respawn()` itself now; the old copied formula would have
    stayed green;
  - the lever's time words fixed to one answer → `rank` fails, on both the
    200 s and the 70 s case.
  - None failed anything else.
- **The `say` spy** counts every call and puts `say` back in a `finally`.
  It is the right tool, and it does not leak.
- **The bots are unchanged** where they should be, and the bands hold in
  both page states.

## Round 7's findings

| R7 | Status | How judged |
|---|---|---|
| S1′ climb hint says PRESS where a hold is needed | **Not closed.** The first hint now serves the tapper. It misleads the player already holding jump, and the two back-to-the-climb hints still say only PRESS. See S1. | measured, stepped frames |
| N1 rescue "once" unmeasured | **Closed.** The broken copy fails it. | measured: broken copy |
| N2 key just past the pin | **Closed.** 12/12 on R7's jumps. Unguarded (N2 here). | measured |
| N3 respawn check copied the formula | **Closed.** It calls `respawn()`. The broken copy fails it. | measured: broken copy |
| N4 "touch it", "it" unpointed | **Closed.** "On the ruler", "bump into it". | opinion, touch viewport |
| N5 the card's time line | **Closed.** At or over 90 s: "a run under 90s - time counts from there". Under: the full-marks number. | measured: broken copy |
| Parking lot: `playBot` flaky | **Closed for one page state.** It is deterministic per page, but not across pages (S2), and the col-250 loop is still there (N1). | measured |

## Ideas for Fahad

- Which two words for the climb: "PRESS AND HOLD", or "PRESS, THEN HOLD"?
  It is the same verb pair on all three climb hints.
- Whether the test suites should ever touch this browser's saved best and
  settings at all. They could run under a test key prefix by default.

## Verdict

Round 8's work is small and well aimed. Four of round 7's five nits are
closed, and each changed check now fails its own broken copy and nothing
else. The bots are where they should be.

Round 7's should-fix is **not closed**. "HOLD" fixes the tapper and
misleads the player already holding jump. The two other climb hints still
say "PRESS". The climb needs both words, in one wording for all three
hints (S1).

The new seeding makes a run repeatable only within one page state, because
the sounds draw from the same random stream once audio exists (S2). Seed 37
still shows a bot loop that seeding steps round (N1).

The long-standing desk-after-teach failure is now explained, with a
one-line guard (S3). test-game has been writing a 0.07 s "best" into the
player's own storage since round 2 (S4).

No blocker. The level itself plays as well as last round.
