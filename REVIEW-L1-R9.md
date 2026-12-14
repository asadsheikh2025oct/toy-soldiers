# Review: Level 1, round 9 (the fixes for round 8's findings)

*Independent game-design review, 2026-12-14. Lens: **art and readability**,
and a last look at the whole room. Scope: the fixes for `REVIEW-L1-R8.md`
S1–S4 and N1–N3. I did not read `LEVEL1-REPORT.md`, `FOR-FAHAD.md`,
`NEXT-SESSION-PROMPT.md` or any round write-up.*

**How I played and measured.** This session was not open in a window, so
the Browser pane could not be shown. The page ran as a background tab at
**2 frames a second**, and real-time play was not possible. Everything
below was done by one of these:
- I drove `tick(1/60)`, `draw()` and `afterDraw()` by hand;
- I ran the challenge's `person` bot through the real frame path, capturing
  the canvas whenever he moved 500–700 px, met a new hint or was up on the
  desk.

I looked at those frames full size, and magnified 3–5× where it mattered. I
did this on desktop (1024 × 768) and on a 740 × 360 touch viewport after a
reload. "Stepped frames" means this. **Nothing here is judged by real-time
feel.**

Other methods:
- Fresh pages were iframes of the game.
- Broken copies were made in `_mut/`, deleted after.
- `l1-r8` was exported with `git archive` for the bot comparison, and
  deleted after.

## Summary

| | |
|---|---|
| Suites, each alone in a fresh page | teach 21/21, desk 23/23, challenge 28/28, game 75/75, room 15/15, feel 37/37, soldier 38/38, rusty 21/21, mouse 19/19, rescue 13/13, jack 23/23, audio 44/44 (**377/377**) |
| Broken copies | 10 made. The 9 that should be caught each fail their own check, alone. The noise fill in `init` back on `Math.random` is caught by nothing (N2) |
| Bots, round 9, with and without an AudioContext | **identical, 24/24** (clear, time to 0.01 s, collapses, kills, score) |
| Bots vs `l1-r8` (no context) | 3 of 24 moved: walker 1 from 9 to 8 collapses; sprayer 5 from 58.20 to 57.30 s; person 1 from 66.37 to 66.27 s (D either way) |
| Bands | all hold: walker clears 0/6; sprayer collapses on 6/6 (1–2 each); careful clears 6/6; person clears 6/6, ranks D C C C D C, median **C** (42.8–48.8), median time ≈ 57.8 s |
| `playBot`, no help, seeds 1–80, page with a context | 77 clear. Seeds 33, 62 and 78 stop at col 250 (N1) |
| The player's saved best | untouched by all twelve suites (`ts-best-1` before = after) |
| Blockers | none |
| Should-fix | none |
| Nits | 6 |

## First impressions (written before reading the diff or plans)

- **Splash.** Title, key caps, "Press any key to start" pulsing. On touch the
  pads are drawn as shapes: ◀ ▶, a gold ▲ "jump, and climb", a coral ●
  "fire". Clear.
- **The first screen.** The tin soldier is unmistakable:
  - a red tunic;
  - a tall shako with a red plume;
  - a brass wind-up key on his back.

  A big column radiator stands behind him with a folded cloth on top. It
  is dimmer and slides at wall depth, so it reads as background, and it is
  far above any jump.
- **The floor.** These read at once:
  - the alphabet blocks (single letters only);
  - the ducts as holes;
  - the pins as hazards;
  - the key;
  - the pencil-and-paper flag.

  The first key sits in plain sight between flag 1 and its pin.
- **The first climb hint**, at the leg, now reads
  `LET GO OF → · PRESS AND HOLD SPACE TO CLIMB`. On touch it reads
  `LET GO OF ▶ · PRESS AND HOLD ▲ TO CLIMB`. Pressing and holding climbed
  him to the seat.
- **Two hints outlive what they ask for.**
  - `A TOY ON THE RULER HAS RUN DOWN · BUMP INTO IT` was still the biggest
    text on screen after the HUD already said "rescued 1/1".
  - `SOFT! TAP → → QUICKLY` was still up while he climbed the cable,
    off the cushion.
- **The desk top** reads well. The five drawing pins are thin but have
  coloured heads. The lamp's warm pool is still the prettiest moment. The
  lampshade looks like a ledge, but it is 91 px above the desk, past any
  jump (62 px).
- **Under the bed** there is a purple slab with a white top beside the
  letter blocks. I read it as a box or step. It is the **slipper** (N4).
- **Enemy shots** are small coral marks, readable on the plum wall, if
  small.
- **The clear card** reads on both viewports. It shows stats, the rank
  letter, "NEW BEST", the lever line and the Play again button. On touch,
  the lever line runs across the cream book.
- **The toy box** shows a faded print of the hero himself, with no writing
  on it.
- **No character** resembles a Nazi or SS uniform, cap or insignia. The
  rusty soldiers and drummers are brown and round-capped, and the jacks
  are clowns.

## Round 8's findings

| R8 | Status | How judged |
|---|---|---|
| S1 climb hints name one half each | **Closed.** All three climb hints now say PRESS AND HOLD, on keyboard and touch. Breaking the first hint fails teach `climb` and game `playthrough`. Breaking the back-to-the-climb hint fails desk `chair`. Nothing else fails | measured (broken copies); stepped frames on both viewports |
| S2 the sound shares the seeded random | **Closed** for what it names. Bots are identical with and without a context, 24/24. Reverting `vary()` fails audio `random` (7 draws). The guard stops short of `init` (N2) | measured |
| S3 a backwards timestamp | **Closed.** `frame()` clamps at 0. Removing the clamp fails teach `clock`: art step -1 s, lock +9 s. Teach's pause check also puts `last` back | measured (broken copy) |
| S4 test-game writes the real best | **Closed.** All twelve suites leave `ts-best-1` as found. Removing the key swap fails game `best`: null → a 0.07 s C. A small leak path remains (N3) | measured (broken copy) |
| N1 bot loops on a given-up toy | **Fix in; its proof does not show it.** Seed 37 now clears even with the fix removed, because the random stream moved. Seeds 33/62/78 stop at col 250 for another reason (N1 here) | measured |
| N2 the key's place unguarded | **Closed.** Key moved before flag 1 (col 52) or past the pin (col 62): teach `respawn` fails either way, alone | measured (broken copies) |
| N3 rank check words from `stats.kills` | **Closed.** The check now pins `stop the 10 toys`. Reverting to `stats.kills` fails teach `rank` ("stop the 13 toys") | measured (broken copy) |

## Findings

No blocker, and no should-fix. The hard rules hold everywhere I looked:
- the hero is a tin soldier;
- no listed toy and no human;
- no Nazi or SS likeness;
- no writing beyond single block letters;
- pixel art at 640 × 360, unsmoothed;
- `RUN = 190`;
- no new enemy type in the diff.

### Nits

**N1. The col-250 stops are not a loop any more. They are the bot's own
12-second cutoff, and seed 37 proves nothing about the fix.** (*measured*)
- With N1's `gaveUp` removed, seed 37 still clears (60.8 s, 2 collapses), as
  it does with it in. The stream moved under it (S2's re-baseline), so it
  no longer meets the loop.
- `playBot` no-help over seeds 1–80 (with a context, so the same without):
  77 clear, and 33, 62 and 78 stop at col 250 at 49.4–49.7 s.
- I traced seed 33. After a collapse, he respawns at flag 3 (col 182) and
  walks back. He then stands 2.6 s at col 249 facing left, at two toys
  coming out of hiding behind him. The run then ends on
  `t - lastProgress > 12`, because the walk back counted against him.
  `gaveUp` is never set: he never stood 6 s.
- With the cutoff at 40 s, all three clear (62.9, 63.0, 67.6 s). So the
  level is fine and the bot is fine. The cutoff is short after a respawn
  far behind.
- The suite uses seeds 1–3, which clear, so nothing is flaky today.
- Fix direction, if wanted: reset `far` to the respawn x on a collapse, or
  count the cutoff from the first frame back at the old `far`. Then the
  seed list could widen.

**N2. The sound's own random stops short of `init`.** (*measured*)
- A broken copy with only the noise buffer's fill back on `Math.random`
  (`audio.js:68`) passes the audio suite **44/44**.
- A fresh `Sfx.init()` there draws **48 000** numbers from the game's
  stream.
- The check spies only after `Sfx.init()`, and its name ("no voice and no
  bar of music") is honest about that.
- It matters only if a context is created inside a seeded run, which no
  suite does today. But the next person to touch `makeNoise` gets no
  warning.
- Fix direction: spy around a context-free `Audio2.ctx = null; Sfx.init()`
  too.

**N3. test-game's best-key swap is not in a `finally`.** (*opinion*, from the
code; not broken)
- `BEST_KEY = 'ts-test-best'` (`test-game.js:782`) is put back at line 793,
  and is not in a `finally`.
- A throw in the ten lines between leaves the page saving every later clear
  under the test key. Then the removal never runs.
- The new `best` check would not see it: the real key is untouched.
- Fix direction: `try { … } finally { BEST_KEY = keepBestKey; }`.

**N4. The slipper under the bed reads as a ledge to stand on.**
(*stepped frames*, magnified; sizes from `room.js:281-289`; *opinion*)
- What it is: the "things" layer, parallax 0.85, at col 251, in the
  guarded stretch where the toys hide and the player jumps most.
  - It is 157 px long and 44 px high, a plum slab with a flat
    near-white strip along its taller end.
  - It stands just behind the letter blocks, which *are* solid.
  - Its white top is 24 px above theirs, and well inside a jump (62 px).
- At this size and angle it does not read as a slipper. It reads as a box
  or a step.
- The cost of trying it is nothing: he falls through to the floor. Its
  0.85 parallax slides it a little against the blocks.
- But room rule 7 ("anything that looks climbable in the play band is
  climbable … otherwise it is drawn at 0.6 or further, dimmer and bluer")
  is the line it crowds.
- The shoebox at col 196 is the same kind of thing. At 76 px it is past a
  jump, and it is not near solid blocks.
- Art fix only, for Fahad's eye: dimmer and bluer, a lower toe end, or no
  white top edge.

**N5. Two hints stay up after the thing they ask for is done.** (*measured*,
person bot, seeds 1–6)
- `A TOY ON THE RULER HAS RUN DOWN · BUMP INTO IT`:
  - it is said within 160 px of the toy;
  - it stays **3.6 s after the rescue** on every seed: 80 % of its 4.5 s;
  - meanwhile the HUD already reads "rescued 1/1  spread".
- `SOFT! TAP → → QUICKLY` stays 3.3 s after he is off the cushion, 1.7 s
  of it while he climbs the cable.
- A person taps across the cushion slower than the bot, so for a person the
  overlap is shorter. It is still the largest text on screen telling him to
  do what he has done.
- Fix direction, no new screen: end the hint when its condition ends:
  - `hint.until = stats.time + 0.6` (the fade) when the toy is freed
    (`game.js:1585`);
  - the same when he leaves the cushion with the SOFT hint up.

**N6. The clear card's lever line sits at 4.3 : 1 across the book on every
clear.** (*measured*, canvas pixels)
- The clear camera is always the same (cam.x 5460).
- The grey lever line (`#c9d2e3`, 13 px regular) sits at y 224–236. From
  x ≈ 120 to 320 it crosses the dimmed cream book (rgb 96,93,89):
  - **4.31 : 1** there;
  - 9–11 : 1 over the wall either side.
- It is readable, and just under 4.5 : 1 for small text, on the line that
  tells a player what to do next.
- Fix direction: a darker band behind that line, like the hint's.

### What earns its place

- **Every fix is small, aimed, and fenced by a check that fails its own
  break and nothing else.** S1 is fenced in two suites. The key's place
  is caught from both sides of the flag. The clock check reproduces the
  exact R8 failure (lock +9 s) when broken.
- **S2 does what it says where it matters.** Bots are the same run in a page
  with sound as without, to 0.01 s, on all 24 runs. A seed now means one
  run, whatever was pressed first.
- **The climb wording** is one wording for all three hints, in the device's
  words. "PRESS AND HOLD" is a phrase a child can act on.
- **The room**, end to end, still has the geography the plan asked for:
  - door and radiator;
  - power strip and book stack;
  - the desk with its lamp pool;
  - the bed and slipper;
  - the toy box at the far wall.

  Nothing in it moves in a bullet's colour.

## Ideas for Fahad

- Whether "spread" in the HUD, after the rescue, wants one more word
  (e.g. "spread shot"). Today the three pellets are the only explanation.
- Whether the slipper (and the shoebox) should be drawn to read as what
  they are at a glance, or simply pushed back toward the wall's depth and
  tone.

## Verdict

Round 9 closes round 8. S1–S4 and N2–N3 are closed, each with a check that
fails its own broken copy and nothing else. N1's fix is in, but seed 37
no longer shows it. The remaining col-250 stops are the bot's 12 s cutoff
after a respawn, not a loop, and not the level.

The bots are the same run with and without sound (24/24). Three runs moved
slightly from `l1-r8`, and every band holds: walker never clears; sprayer
collapses on 6/6; careful and person clear 6/6; person median C.

On the art-and-readability lens:
- I found no blocker and no should-fix.
- Nothing breaks a hard rule.
- Nothing on screen traps or deceives at a cost.
- The six nits are small:
  - two hints that outstay their task;
  - one grey line at 4.3 : 1;
  - a slipper that reads as a step;
  - two test-hygiene gaps.

Level 1 is ready for round 10's verification. Caveat: none of this was
played in real time. The pane could not be shown, so feel and sound were
not judged.
