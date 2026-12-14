# Review of level 1, round 2 (stage D part 2: the key, the rank, the clear screen)

Reviewer: an independent game designer, new session, 2026-12-14.
Lens: systems and tests.

**How it was judged.**
- The preview pane was hidden for the whole session, so `requestAnimationFrame` ran at about 2 frames a second. Nothing here is a real-time judgement of feel.
- Every finding was judged one of these ways:
  - frames stepped with `tick(1/60)` / `update(1/60)`;
  - stills and pixels read off the canvas;
  - the suites and the bots;
  - deliberate breaks of the new checks, patched into the live page and restored afterwards;
  - the code.
- I did not open `LEVEL1-REPORT.md`, `FOR-FAHAD.md`, `NEXT-SESSION-PROMPT.md` or the builder's stage D paragraphs.

**One process slip, disclosed.** My first pass over the suites showed five old suites failing (soldier 33/38, rusty 16/21, mouse 14/19, rescue 10/13, jack 17/23, audio 25/38). That was my fault: I started a second batch while a timed-out batch was still running, and the two interleaved. Run one at a time on a fresh page, every suite passes (below). The round broke nothing.

## Suites

All twelve were run one at a time. **All green, 332 of 332.**

| Suite | Passed |
|---|---|
| teach | 12/12 |
| desk | 23/23 |
| challenge | 28/28 |
| game | 74/74 |
| room | 6/6 |
| feel | 37/37 |
| soldier | 38/38 |
| rusty | 21/21 |
| mouse | 19/19 |
| rescue | 13/13 |
| jack | 23/23 |
| audio | 38/38 |

## The bots, six seeds each, with the new score

| Bot | Clears | Time | Collapses | Toys | Score (rank) |
|---|---|---|---|---|---|
| walker | 0/6 | — | 9 | 0 | — |
| sprayer | 6/6 | 49.9–58.1 s | 1–2 | 5–6 | 58.7–66.4 (all C) |
| careful | 6/6 | 42.7–44.6 s | 0–1 | 12 | 90.7–96.9 (all A) |
| person | 6/6 | 53.8–69.2 s | 3–4 | 5–6 | 36.9–51.8 (median 45.2, C; seed 5 a D) |

The person bot rescues the toy on every seed it was checked on (1, 3, 5).

The careful bot never stops the 13th toy, a rusty soldier near x 4884. I placed the hero in front of it and it went down in 29 frames, so 13/13 can be reached.

## First impressions (cold, before code)

- **The key.**
  - Taken at 40 wind, the bar climbs in visible 10 % steps over about a quarter of a second. The little brass key at the bar's end flips with each step. It reads as winding.
  - Taken at full wind, nothing visible happens at all.
- **The clear screen.**
  - He hops into the toy box and drops out of sight, then pops up to the waist.
  - The room dims. "LEVEL CLEAR", then the stats one line at a time, then a big grey "C", then a gold "NEW BEST TIME AND RANK! best 27.4s · C".
  - Then "Level 1 of 1 - play again for a better rank: 10 toys left going.", and the Play again button.
  - It lands as one beat, and the order is right.
  - On 740 × 360 touch it fits, and the pads are gone.
- **What I did not understand.**
  - My first-ever clear told me I had set a "NEW BEST … RANK".
  - "best 0.7s · C" (after a teleport probe) paired a best time with a rank from another run.
  - A probe run that stopped no toys, rescued nothing and lost no wind scored 50, a **C**. That is already the grade the plan sets for a typical person's run.
- **Did the rank feel fair?** No. Doing nothing well was worth as much as trying. Finding 1 measures this.

## Findings

### 1. Should-fix: the rank pays for running past toys, which it says it must not (*measured: bots and the score table*)

The code's own comment at `game.js:3078` says "the rank should not pay for" running through with fire held. It does:

- **The sprayer outscores the person bot on every seed.** The sprayer scores 58.7–66.4, and the person bot 36.9–51.8. Both stop 5–6 toys. The sprayer wins on time and collapses.
- **One collapse fewer turns the sprayer into a B.**
  - Its 65.7 on seed 1 is made of: toys 15.4, rescue 10, collapses 18.75, time 21.6.
  - With no collapse, that is 72.0, a B, without stopping one more toy.
  - The person bot's best seed is 51.8.
- **Doing nothing scores a C.** No toys, no rescue, no collapse, inside 45 s scores 50, a C. That is above the person bot's median of 45.2.
- **Why: the weights.**
  - One toy is worth 40/13 = 3.1 points.
  - One collapse costs 6.25.
  - 10 s costs 5.6.
  - So stopping to shoot is worth about nothing, and the policy that wins is: don't stop, don't get hit.
- **Neither check can see this.**
  - `test-challenge.js:686` asserts only that the sprayer's letter is C or D. The C band is 40–70 points wide.
  - `test-teach.js:302` is named "nothing done is a D". It measures 5 collapses at 200 s, not "nothing done".

The two anchors the plan set do hold: the person bot's median is a C, and a clean run with every toy is an A. But the plan also asked that the rank "can't be gamed", and it can.

**Fix inside scope** (weights and checks, no new mechanic):
- give the toys more of the 100 and time less;
- assert that the sprayer's best score stays under the person bot's median;
- assert that a fast run with nothing done is a D.

The table itself stays Fahad's taste call.

### 2. Should-fix: "NEW BEST RANK!" when the rank did not change (*measured, stepped frames*)

`keepBest` (`game.js:3142`) compares the **score**, so the banner names a rank that did not change. Three clears in a row, starting with no stored best:

| Run | Score | Banner |
|---|---|---|
| 1 | — | "NEW BEST TIME AND RANK! best 30.1s · C" |
| 2 | 62.3 | "NEW BEST RANK! best 30.1s · C" (C before, C now) |
| 3 | — | "NEW BEST TIME! best 20.1s · C" |

- **A player sees this on their second clear.** Most runs in a band score a little differently, and run 2 calls a C-to-C a new best rank.
- **The best line reads as one run, but is two.** In "best 20.1s · C" the time is from run 3 and the C from run 2.

**Fix:**
- say NEW BEST RANK only when the letter rises;
- label the two bests apart, for example "best time 20.1s · best rank C".

### 3. Should-fix: a best record with no numeric `time` freezes the game for good (*measured in the live loop*)

- **What happens.** `readBest` (`game.js:3097`) checks only `typeof b.score === 'number'`. With `ts-best-1` set to `{"score":50,"rank":"C"}`:
  - the clear screen reaches t = 2.70 s;
  - `drawOutro` throws on `b.time.toFixed` (console: `game.js:3200`);
  - `frame()` never asks for another frame, so the game is frozen, and the Play again button never appears.
- **It cannot recover.** `keepBest` writes the bad `time` back, so every later clear on that device freezes the same way until storage is cleared. `{"time":null,…}` does the same.
- **How likely.** The game's own writes cannot produce this record: `stats.time` is always a number. It takes an old or foreign record under that key, or a hand edit.
- **Severity.** That is why this is a should-fix and not a blocker. But the consequence is a permanent soft-lock, and the fix is one condition: require a finite `time` too.

Two things work as they should:
- **Storage blocked**, where `getItem` and `setItem` throw: no crash. The test-teach `[best]` check covers this.
- **Garbage, an array, a string time or a missing rank**: all handled.

### 4. Should-fix: the `[ratchet]` check does not measure the click or the turn it names (*measured, deliberate break*)

`[ratchet]` says the bar climbs "a notch at a time with a click each", with the brass key turning. I broke two things in the live page:
- removed `Sfx.rewind()` from `ratchetWind`;
- removed the `.turn` toggle from `paintHud`.

Then I re-ran test-teach:
- **12/12 still passed.** The line still read "in 5 clicks; brass key in the HUD true", while 0 click sounds played and the key's class never changed.
- **Why.** "Clicks" is `ratchet.clicks`, a counter that is bumped next to the sound, not the sound itself. "Turned" is `document.querySelector('.bkey') !== null` (`test-teach.js:281`), which only checks that the element exists.

The bar's notching is measured properly: a snapping bar fails the check. The other two claims are not.

**Fix:**
- count calls to `Sfx.rewind` while the bar climbs;
- assert that `.bkey`'s class changes on each notch.

### 5. Should-fix: the `[clear]` check's "in the box, out of sight" reads positions, not pixels (*measured, deliberate break*)

- **The break.** With `clipToBox` emptied, 64 red pixels of his coat show on the box's front at t = 0.58 s. With the clip in place there are 0. `[clear]` still passed.
- **Why.** Its `inBox` (`test-teach.js:353`) only checks `player.y` against the rim. Being hidden is the clip's job, and nothing measures the clip.

**Fix:** count hero-coloured pixels below the rim during the hop. The "0 vs 64" count above is that check.

### 6. Should-fix: any fresh key or tap skips the whole beat, from its first frame (*stepped frames*)

- **What skips it.** Any new keydown, or any pointerdown that is not on the Play again button, at any time before 3.0 s.
  - This includes the pause button: `pause()` refuses outside play, so tapping it only skips.
  - Measured: a J press at t = 0.33 s jumped the outro to 3.0 s.
- **The sounds pile up.** The four line clicks and the rank stamp all played on that one frame.
- **Who it catches.** A player who taps fire or jump as they reach the box, which is exactly how the sprayer plays, never sees the hop, the lines or the rank land. And they cannot know they missed it.

**Fix:** ignore input until the panel is up (`OUTRO.panel`, 0.75 s). After a skip, play only the rank's stamp.

### 7. Nit: after every collapse, the bar reads nearly empty for half a second at full wind (*measured*)

- **What happens.** On respawn the real wind is 100 at once. Because the ratchet treats any rise as a key, the bar climbs from 0 in ten notches, with ten clicks, over 0.55 s.
- **Severity.**
  - It may be the right picture, "he is wound back up". But it is a side effect, not a decision, and it is the spring's click ten times.
  - The bar falls at once on a hit, as it should. A death while the bar is still winding is handled: the bar drops to the real wind on the same frame.
- **For Fahad:** decide whether respawn should snap the bar or wind it.

### 8. Nit: a key taken at full wind does nothing you can see (*measured*)

- **What happens.** `Sfx.key` plays, and the key is used up. Nothing ratchets and the brass key does not turn.
- **Why it matters.** The plan says picking up a key "visibly winds the bar", and here a player sees nothing.
- **Fix:** turn the key once, without changing the rules.

### 9. Nit: with storage blocked, every clear says "NEW BEST TIME AND RANK!" (*measured, via the `[best]` check's own output*)

- **What happens.** Nothing is kept, so nothing should be claimed as a new best.
- **Fix:** skip the banner when `writeBest` fails.

### 10. Nit: the closing line (*code*)

- **"1 toys left going"** at 12/13 (`game.js:3207`).
- **The A line is not always true.** It says "the whole bedroom floor, cleared at its best". The careful bot earns an A with a toy still going.
- **"Level 1 of 1"** says there is nothing after, but not whether more is coming. That is Fahad's to word.

### 11. Nit: two comments swapped (*code*)

`game.js:354`: `RATCHET_STEP` carries `FIRE_TELL`'s comment ("seconds a toy is in range…"), and `FIRE_TELL` (`game.js:348`) has lost its own.

### 12. Nit, for Fahad: one click for four jobs (*opinion*)

The HUD ratchet, the clear screen's stat lines and the gun's spring all use `Sfx.rewind`. In play, the ratchet's notches are indistinguishable from a reload.

## What earns praise

- **The sequence's order.** It is measured frame by frame by the check, and matches my stills:
  - in the box by 0.45 s;
  - LEVEL CLEAR at 0.75 s;
  - the lines every 0.28 s;
  - rank at 2.25 s;
  - best at 2.7 s;
  - closing line and button at 3.0 s.
- **The score is the same everywhere.** It is computed once from the stats the player can see, the same function drives the screen and the bots, and nothing changes after the touch, because `update` stops at `state !== 'play'`.
- **Replay is clean.** After R:
  - `outro` is null;
  - the ratchet is reset;
  - the button is hidden;
  - the pads are back;
  - kills and time are zero.
- **The ratchet is honest about the rules.** The wind is real at once and only the drawing climbs, so a hit while the bar winds can never be "unfair". Pausing holds the notches, because they run on the game clock.
- **The two anchors the plan asked for hold.**
  - The person bot's median is a C.
  - Every careful run is an A, and 13/13 is reachable.
  - The rank's basis is the reacting bot, not the perfect one, as the plan asked.
- **"toys 3/13", "rescued 1/1"**: totals shown, as asked.

## Hard rules

None is broken by this round.

- **Content:** no new characters or props.
- **The look:** RUN is still 190, and there are no new enemies.
- **The new UI:** the brass key is HUD (DOM), drawn in whole pixels and not bullet-coloured. The hero in the box is the existing sprite.

## Ideas for Fahad (not for fixing)

- Show the score's four parts under the rank on the clear screen, so "why a C" can be read.
- Mark which toys were left going, so a replay has a target.
- The box's lid, timed to this sequence. Round 4 already plans it.

## Verdict

**Round 2 passes, with no blocker and six should-fixes.** The key winds where you can see it, the clear screen is now a real beat in the right order, the best is kept, and all 332 checks pass. The rank meets the plan's two anchors.

But:
- **The rank pays for running past toys** (finding 1): every sprayer run outscores every person run, and doing nothing scores a C.
- **The best banner misnames a same-letter run as a new best rank** (finding 2).
- **A malformed stored best freezes every clear for good** (finding 3).
- **Two new checks pass against breaks of the very things they name** (findings 4 and 5).
- **Any input skips the whole beat from its first frame** (finding 6).

Findings 1, 2 and 6 are what a player meets. Findings 4 and 5 are what let the next round break this unnoticed. All six fit inside round 2's own scope, with no new mechanic.
