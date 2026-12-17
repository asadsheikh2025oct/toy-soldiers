# Round state: the handover between sessions

*Read this first. Rewrite it as your last act. It is the only memory one
round's session passes to the next, so keep it short and current. Not
committed (it is in `.git/info/exclude`), and never shown to a reviewer.*

## PAUSED for Fahad after round 10c (ex-r10c, ff2072f, committed and tagged, 2026-12-17); round 11 only on his go

Round 10c builds Fahad's four answers after 10b. Nothing for round 11
(a designer, ex-r11-design, works on paper only: ROUND-11-DESIGN.md and
scorecard/ex-r11-design-*, never staged in ex-r10c):
- the bag as a child's school bag (teal flap and pocket, berry body);
- the flip-flop's thong as a clear hump, with a lighter sole edge;
- **keys are the only wind-up** (kill wind, KILL_CAP and the kill's click
  removed; the drain unchanged);
- a fixed **quarter notch** on the wind bar, level 1 (new LEVEL_NO) and
  drain on only.

**Measured** (plan, round 10c log): every band met. My hash (FNV-1a of
each run's JSON) is drain on 18b11d7f, off 9262c5ef = ex-r10b off;
ex-r10b on was b555758d. Person 6/6, C / B, collapses 6 / 4 (touch seed 2
+2). Suites 395/398 twice (the known three only). Review 10c R1: the first pink (#d4507a, Rec. 601 0.487) missed A4; s1 (#c24470, 0.434) kept, test-room [slipper] added. The reviewer re-checked and gave its OK.

**Next:** nothing until Fahad says go for round 11 (read FAHAD-NOTES.md first).

## Where we are

- **Committed and tagged:** `ex-r10` (c6dee50); `ex-r10b` (f1906c4); `ex-r10c` (ff2072f).
  - review 10c n2 (the bag's left strap 4 px past its mark) is carried to round 12.
- **Carried to round 12's cold review:**
  - the three known misses (`[sprayer]`, `[rank]`, `[toggle]`);
  - the HUD running into the music button on 568-wide phones;
  - review 10b's m4: switching the drain off and on while held leaves the
    blue off until the wind moves.
- **Standing rules:** contact sheets compared seeded; new HUD text and
  colours ≥ 4.5 : 1 against the median and ≥ 3 : 1 against the brightest
  5% where they show.

**Fahad's standing decisions:**
- keep the desk key;
- difficulty from hazards, never from removing keys;
- "for now this looks fine" (person bot C or better);
- the drain stays on; keys are the only wind-up (2026-12-17).

## Traps learned (round 10c adds the first three)

- **Luma here is Rec. 601** (test-room's `lumaOf`: 0.299/0.587/0.114), never
  Rec. 709: a pink read 0.436 on 709 and 0.487 on 601, and missed A4.

- **The wind bar is border-box:** 92 px outside, **88 inside**; the fill's %
  is of 88 (a quarter ends at 22 px).
- **A ratchet check needs `ratchet.shown` synced first:** after `reset()`
  it is -1 and the first `ratchetWind()` just jumps, so a click count reads
  0 even with kill wind back.

- **`reset()` rebuilds `spawn.checks`:** set a flag's `flagX` after it,
  never before, or a probe measures one spot for every column.
- **Bots never paint:** state cleared only in `paintHud()` stays set in a
  bot run. Clear HUD-only state in `update()` too, or measure what shows
  (`drainHeldNow()`).
- **`serve` drops a copy's trailing slash** (`/_mut/x/index.html` becomes
  `/_mut/x`), and relative scripts then load from `/_mut/`. Every copy's
  `index.html` needs its `<base href="/_mut/x/">`. `_tools/mut-r10b.js`
  adds it, and `git archive` copies need it by hand.
- **A cross-session reply may not arrive:** read the other session's
  transcript (`list_events`) once it is idle.

- **Ending a bot's clear needs more than `state = 'play'`:** he is still in
  the toy box and clears again on the next frame. Move him out too (as
  `run()`'s `finally` does).

- **The contact sheet's toy-box cell is unseeded noise** of 10–13 px
  between sheets of one tree. Seed `Math.random` in the page (or the
  frame) before `HX.sheet` to compare trees exactly.
- **A render of the same sound twice differs by about 1.5e-8;** compare
  renders within a tolerance.
- **A break must reach what the check guards:** 60 px of HUD padding
  didn't reach the icons; 140 px did. Read the figure before calling a
  break "passed".
- **`serveall-r6.js` crashes** if a tab asks for a port you've dropped from
  `ports.json`: keep old ports listed, or restart it.
- **The map print is off by one** if you strip the quote badly: the ruler
  toy is at col **109** (game coordinates), not 110. Trust a bot trace's
  `Math.floor(cx(player) / TILE)` over a printed string.
- **Measure every band with each other switch both ways before deciding a
  rung stands:** round 9's T1 met every band with the drain on and broke P2
  with it off.
- **Round 8's switch is on by default:** every suite holds it off itself;
  the scorecard plays whatever is set (`EX.start({ drain: false })` for
  off). A hidden pane can't decode images: diff PNGs in node.
- **A check that reads the game's own constant can't catch that constant
  changing;** write the plan's figure as a number.
- **There is no game over,** so "clears 6/6" alone has no teeth; pair it
  with collapses.
- **Mean wind** (`wmean`) told "does nothing" from "works" for the drain;
  lowest wind and dips didn't.
- **`RUN` is a game constant** (190): don't name a page helper `RUN`.
- **Measure memory in a fresh page.**
- **`test-challenge`'s `[rank]` person takes the mean of the two middle
  runs;** the scorecard takes the upper middle.
- **Toys keep their state across a collapse.**
- **The map's output must stay byte-equal** when only a rule changes.
- **A hidden pane throttles timers** (the audio suite takes ~5 minutes a
  pass); keep results on `window`, poll short. `javascript_tool` times out
  at 45 s.
- **A just-reloaded page** may not have run `game.js` yet: wait 1.5 s.
- No Python here; use node.

## How the work is split

- **The coordinator** is the session `local_2b5223e0-51f4-405c-92ad-f75c80b02f5e`.
  It starts one **builder** per round, then one **reviewer**, and reports
  to Fahad. It builds nothing.
- **A builder:** reads `FAHAD-NOTES.md` (stop means stop); commits the last
  round, tagged; applies the last review; works from this round's bands in
  the plan, written before building; builds; proves (every suite twice in
  one page, `node build-level.js --check`, every new check broken on
  purpose, the scorecard on both cameras, every switch both ways, the
  contact sheet); logs the round in the report and the plan; rewrites this
  file; reports.

## Commits

- One per round, `ex-r<n>`, after its review (`ex-r8` 417b65c). The
  tags are lightweight. Trailer:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Never commit:** `EXCITEMENT-SESSION-PROMPT.md`, `NEXT-SESSION-PROMPT.md`,
  `LEVEL2-PLAN.md`, any `REVIEW-L2-*` file (another session owns them;
  don't edit them either), `_tools/`, `_mut/`, this file.
- Stage by name, never `git add -A`.

## Tools (in `_tools/`, local only)

- **Contact sheets are compared seeded** (the coordinator, round 10): seed
  `Math.random` in the page or frame before `HX.sheet`, and take both trees'
  sheets the same way. Unseeded, the toy-box cell alone varies 10–13 px.

- `r10c.js` (stills, old room from 8141; `frameAt`, `ingameRect`), `hash-r10c.js` (`runEX`, `HH`), `sheet-r10c.js` (ten-spot seeded sheet), `notch-r10c.js` (N2). The ex-r10b copy is served by `serveall-r6.js` from the scratchpad on 8141 and in `_mut/r10b/`.
- `r10b.js` (stills, `heldRun`, `splitRun`, `seededSheet`/`cellDiff`); `artsweep.js` (toys at patrol ends against the art); `mut-r10b.js` (break copies, with a `sync` step).
- `sync.js <root>`; `suites.js` (`window.__passes`, poll `SU.done`);
  `digest.js` (`DG()` after `EX.start()`); `harness.js` (`HX`);
  `serveall-r6.js <dir>` (each copy in `<dir>/ports.json` on its own port);
  `recv.js` (stills to `scorecard/`).
- To compare two trees run for run: hash `JSON.stringify` of each run in
  `EX.out.desk` and `EX.out.touch`.

