# Review of level 1, round 3 (stage R2 part 1: floor, rug, alphabet blocks, the book)

Reviewer: an independent game designer, new session, 2026-12-14.
Lens: art and readability.

**How it was judged.**
- The preview pane was hidden for the whole session, so `requestAnimationFrame` ran at about 3 frames a second. **No finding here is a real-time judgement of feel.**
- Every finding was judged one of these ways:
  - *stepped frames*: state set and `update(1/60)` / `draw()` called from the console, the canvas copied at once into a nearest-neighbour overlay and screenshotted;
  - *measured*: pixels read with `getImageData`, Lab ΔE and luma, `draw()` timed over 400 calls, the suites and the bots;
  - *code*;
  - *opinion*, marked as such. Taste is for Fahad.
- Both viewports were looked at: desktop, and 740 × 360 touch after a reload.

**One process slip, disclosed.** While printing the R2 stage text from `ROOM-PLAN.md` by line range, I printed past the gate into the builder's "R2, part 1" block. Nothing below rests on it:
- its claims that touch my findings (rules 5 and 7 hold; draw fell from 0.3 to 0.2 ms; the rug's ΔE figures) were each measured again myself;
- finding 2 disagrees with it.

I did not open `LEVEL1-REPORT.md`, `FOR-FAHAD.md` or `NEXT-SESSION-PROMPT.md`.

## Suites

All twelve were run one at a time in the page. **All green on reruns, 336 of 336.**

| Suite | Passed |
|---|---|
| teach | 13/13 |
| desk | 23/23 (22/23 once, see finding 11) |
| challenge | 28/28 |
| game | 74/74 |
| room | 9/9 (3 new: `[floor]`, `[blocks]`, `[book]`) |
| feel | 37/37 |
| soldier | 38/38 |
| rusty | 21/21 |
| mouse | 19/19 (the contrast check re-aimed at the course he runs on) |
| rescue | 13/13 |
| jack | 23/23 |
| audio | 38/38 |

## The gate: are the bots unchanged to the frame?

**Yes, when compared like with like** (*measured*).

How I checked:
1. I exported tag `l1-r2`'s source into `_mut/r2/` and loaded it in an iframe.
2. I ran `runChallengeTests` there.
3. I ran it again on the working copy, also in a fresh iframe.

The two outputs match **field for field** for walker, sprayer, careful and person, seeds 1–6: times, collapses, wind lost, toys, shots, x reached and scores. Zero fields differ. `_mut/` is deleted.

One caveat is finding 10: the first in-page run, made after eleven other suites, came out different from both.

| Bot (fresh page, both versions) | Clears | Time | Collapses | Toys | Score |
|---|---|---|---|---|---|
| walker | 0/6 | — | 9 | 0 | — |
| sprayer | 6/6 | 49.9–58.2 s | 1–2 | 5–6 | 58.6–66.4, all C |
| careful | 6/6 | 42.7–44.6 s | 0–1 | 12 | 90.7–96.9, all A |
| person | 6/6 | 53.8–69.2 s | 3–4 | 5–6 | 36.9–51.8, median 45.2, C |

## First impressions (cold, before code)

- **The floor reads as floor.**
  - Warm oak in two courses: a lit top lip, then a darker course and a deep band under it.
  - Board joints are staggered.
  - At the ducts, the board ends show end grain, so the gaps read as cuts in a floor and not as missing tiles.
  - It is the clearest "this is a bedroom" change since the wall.
- **The blocks read as blocks to jump.**
  - Red, blue, green or yellow paint, a cream panel with one letter, and a bare-wood top strip.
  - They stand out from both the oak and the rug, and nothing else in the play band looks like them.
- **The rug** is a blue-grey band on the floor's top course from col 65.
  - The rusty soldiers and the mouse on it are easier to pick out than on oak.
  - The hero's dark boots still read on it.
  - At its right end it just stops (finding 4).
  - At the duct, the duct cuts it square (finding 5).
- **The book**, at cols 279–286, reads at once as a big book: red covers, a cream page block, a ribbon. The hero walks under it.
  - Its two support stacks read as blocks standing a little behind.
  - But at 1× there is visibly **wall between the stacks' tops and the book's underside** (finding 1).
  - Walking in, the hero passes straight through the left stack (finding 2).
- **The end wall of blocks** by the toy box: two columns of seven lettered blocks. My eye read "BJ" in its bottom-but-one row before anything else (finding 3).
- **"TOYS" is printed on the toy box** (finding 12). It is old, but it is writing in the room.
- **Touch, 740 × 360.**
  - The pads cover the floor's lower courses, but the top course, the blocks and the toys' feet stay clear.
  - At that size a "P" block read to me as "F". The two differ only in their top three rows (opinion).

## Findings

### 1. Should-fix: the book does not reach its stacks (*measured, stepped frames*)

`drawBigBook` (`game.js:2512`) builds each stack from 16 px blocks, upward from the floor, while `by >= y1 - 2`.
- The book's underside is at y 260.
- Two blocks reach only y 268.

What fills the 8 px between them:
- a 3 px dark underside;
- a 5 px shadow at 35 % over the wall.

At 6× the result is plain: cover, dark line, a band of shaded wall, then the block's top. At 1× it is a 5 px band of wall under a 40 px book. The book reads as **floating just above** what holds it up.

Item 3's whole point is a support you can believe in: "laid across two block stacks". The check `[book]` only reads the top cover's red, so it cannot see this.

**Fix, inside scope:** end the stack in a part-block or a thin shim up to `y1`, or shorten the shadow so a block's top meets the underside.

**Is the book honest about what holds it up?** Not quite, even with the gap closed (*opinion*).
- The stacks stand at the back, against the skirting, and the hero walks under the front edge.
- So the book is held only along its back strip, and its front half overhangs his path.
- A real book on supports at its back edge only would tip forward. It is a small lie, and the eye accepts it from the front.
- The gap is the part a player sees.

### 2. Should-fix: the stacks break rule 7 as written: 0.8 scale in the play band, outlined, and walked through (*measured; reading is opinion*)

Rule 7: anything in the play band that is not climbable "is drawn at 0.6 or further, dimmer and bluer."
- **Dimmer and bluer: yes.** The paint is at 45 % under a navy wash.
- **0.6: no.** The stack blocks are 16 px against the play blocks' 20, a scale of **0.8**. Each has a full dark `#2a2b3c` frame, the same kind of bold outline the rule names.
- **They are walked through.** They stand in the hero's band, y 268–300, and he walks through the left one on every pass under the book. The still at col 279.6 shows him overlapping it.

The builder's text says nothing in the band "looks like a step it isn't". At 0.8 with outlines, I read them as near blocks, one step back.

**Fix:** draw them at 12 px (0.6), with no dark frame or a mid-tone one. Three or four blocks then reach the book, which also helps finding 1.

### 3. Should-fix: block letters that read as crude abbreviations, at the toy box (*measured letters; reading is opinion, for Fahad*)

The check `[blocks]` bans vowels, and nothing more. Consonant pairs still read as things.
- **"BJ"**, left to right: row 13 of the end wall, cols 303–304. It is at eye height beside the toy box, which every clear ends at.
- **"DP"**, top to bottom: col 238, and inside both end-wall columns (303: D P J F X B K; 304: B K Z D P J F).
- **"XP"** twice: cols 221–222 and 237–238.

None of these is a word, so the rule as written holds. But a parent glancing at the screen at the goal reads "BJ" before the toys.

**Fix:**
- choose the end wall's letters by hand;
- add a short banned-pairs list to `[blocks]`, read in both directions.

### 4. Nit: the rug's right-hand fringe is never seen (*measured*)

`drawBoard` paints the fringe at col 155 into `x + TILE` to `x + TILE + 3`, which is col 156's tile. The bake loop runs left to right, so col 156's board is drawn over it afterwards.

Read off the canvas at cols 155–156: `8a9ec4 … | d6a46c`, with no `#d6dbe3` anywhere. The left fringe survives only because col 64 was drawn first. The comment says "a fringe at each end".

**Fix:** draw the fringes in a second pass after the boards.

### 5. Nit: the duct cuts the rug square, and the end grain is painted over the rug (*stepped frames, code*)

At the duct inside the rug (cols 71–73):
- the rug stops dead at both edges;
- the end-grain stripes (`gapL` / `gapR`) are drawn from `y + 1` down the whole tile, over the rug's blue.

At 2.5× this reads as blue paint on a board, not a rug lying across the floor.

**Fix:** start the end grain under the rug's 9 px on rug tiles, and give the rug its dark woven edge at the cut. Round 4 opens the ducts and is the natural place for this.

### 6. Nit: the same block, stamped (*measured*)

`blockLetter` repeats every 8 columns and `blockColour` every 4. The level's low pairs fall 16 apart, so:
- cols 36–37, 84–85 and 100–101 are all a blue Z and a red X;
- cols 221–222 and 237–238 are the same X and P, in the same colours.

Three identical "ZX" pairs in the first 100 columns look stamped.

**Fix:** mix in a second hash term, or set the low pairs by hand.

### 7. Nit: the only blocks on the rug are the blue ones (*measured; opinion*)

Both blocks inside cols 65–155 (84 and 100, the Z) take the blue paint `#3f6fa8`, luma 103, on a rug of luma 132 (face) and 156 (top).
- They still part by value.
- But a block's whole job is to stand off the floor, and blue on blue is the weakest pairing available.

Finding 6's fix can pick red or yellow there.

### 8. Nit: blocks and the book are drawn per frame (*measured*)

Rule 1 ("pre-rendered, never per frame") is about background layers. So this is not a breach, and the floor, the big one, is baked (6100 × 60, 1.46 MB).

But:
- each alphabet block costs 8.6 µs, its letter drawn pixel by pixel;
- the book costs 7.3 µs.

At the end wall, about 16 blocks are about 0.14 ms of a 0.24 ms `draw()`.

| Camera at col | `l1-r2` draw | round 3 draw |
|---|---|---|
| 20 | 228 µs | 178 µs |
| 85 | 413 µs | 138 µs |
| 140 (desk) | 788 µs | 538 µs |
| 200 | 616 µs | 184 µs |
| 281 (book) | 502 µs | 166 µs |
| 300 (end wall) | 400 µs | 241 µs |

Every spot measured is cheaper than before. If cost ever matters on a phone, 8 letters × 4 paints × 2 tops is 64 tiny sprites to bake once.

### 9. Nit: the hero gives up a little contrast on the rug (*measured*)

His lowest 8 rows, against each surface:
- against the rug face, mean ΔE **42.8**;
- against the oak face, **51.5**.

The rug was tuned for the rusty soldier (48.1 against 41.3) and the mouse. The hero loses 9, but stays above the 41.3 the rusty soldier was accepted at on oak.

No action. This is recorded so a later palette change does not push the rug bluer without measuring him too.

### 10. Nit: the bot results depend on what ran before them in the page (*measured*)

My first `runChallengeTests` ran in the main page after the other eleven suites. It differed from `l1-r2` in:
- walker shots and wind (seeds 1, 3, 4, 6);
- the sprayer's seed 5 (58.1 s against 58.2 s);
- the person bot's seed 4 (63.3 s, 3 collapses, against 59.9 s).

In a fresh page, both versions agree exactly.

So "unchanged to the frame" is true, but only for runs made under the same conditions. That is a systems note, outside this lens. The scorecard should say "fresh page, challenge alone". Interestingly, REVIEW-L1-R2's bot table matches my in-page variant, not the fresh-page one.

### 11. Nit: one desk failure that did not come back (*measured*)

On the first batch, `[desk art]` "the cushion is drawn soft…" failed once ("steepest step 7px"). It then passed 23/23 three times:
- in the page alone;
- in a fresh iframe alone;
- in a fresh iframe after teach.

I cannot reproduce it, or tie it to this round.

### 12. Blocker, but pre-existing and out of this round's scope: "TOYS" is printed on the toy box (*code, stepped frames*)

`game.js:3186`: `ctx.fillText('TOYS', …)`. The hard rule allows no writing on things in the room beyond the blocks' single letters.
- It dates from the first commit, so round 3 did not cause it.
- R2 item 6 replaces the exit with the shop box in round 4.

I list it because the definition makes it a blocker, and it must not survive round 4.

### 13. Nit, out of scope: the back-layer picture books behind the first rug blocks (*opinion*)

The R1 pile of five picture books (`room.js:250`) stands directly behind the Z/X pair at cols 84–85.
- With bright lettered blocks now in front of it, the pile and the blocks read together as a staircase of books rising from the blocks.
- The pile is not climbable, so this is a rule-7 question.
- It is a background prop from R1, so it belongs to the round-9 art pass.

## What earns praise

- **The floor is baked, and it paid.** One `drawImage` slice a frame, and `draw()` is cheaper than round 2 at every camera spot measured. That is rule 1 done properly.
- **The rug's colour was chosen by measurement, from both sides** (the rusty soldier's boots, and the mouse's value), and both checks were re-aimed at the course the toys stand on. I re-measured: boots ΔE 48.1 on the rug against 41.3 on oak; the mouse 44 luma above the rug, the rusty soldier 66 below.
- **No collision or layout moved.** The tile map is untouched, and the bots match `l1-r2` field for field.
- **Rule 8 holds.** Nothing new moves. The ribbon is a static navy 3 × 9, and no new pixel is coral.
- **Rule 5 holds for the book as an object.** It sits at the play depth whole, and its supports are a separate object behind it.
- **The book check guards a real bug class:** the book is drawn whole wherever the camera starts, including from inside it.
- **The content limits hold.** No new characters. The only new writing is single block letters.

## Ruling on the disputed finding (REVIEW-L1-R2, finding 1): **partly upheld, mostly overturned**

What I checked:
- `runScore()` and `RANKS` (`game.js:3242`), unchanged in weights since round 2;
- the bots in a fresh page;
- the corner cases through `runScore` directly.

**Overturned:**
- **"Doing nothing in 45 s scores a C."** It cannot happen. The box opens only once its 3 guards are stopped (`game.js:609`, and `test-challenge.js:422` asserts it). The least clear is 3/13 toys, no rescue, no collapse, 45 s: **59.2, a C**, held at C or below by the new `[rank]` check in test-teach. The builder's point (a) is right.
- **"Every sprayer run outscores every person run" as proof the rank pays for running past toys.** Both bots stop the same 5–6 toys. The sprayer wins on what the rank is meant to weigh:
  - collapses: 1–2 against 3–4;
  - time: 50–58 s against 54–69 s.

  It even loses less wind to the toys than the person bot (175–300 against 225–325). The builder compares it only to the careful bot, but this strengthens their case. The sprayer is simply the better player of the two, so ranking it higher is the rank working. Why a reacting player collapses more than one holding fire and running is a stage C balance question, not a rank question. It is already with Fahad.

**Upheld, in part:**
- **On the number, the least clear still beats every fair-bar run.**
  - The least clear scores 59.2. The person bot's best seed is 51.8, and its median 45.2.
  - With the rescue added, it scores 69.2, 0.8 short of a B.
  - The letter is the same C, and only the letter is shown, so a player never sees this.
- **Ten toys are worth exactly three collapses and 22 s.** A clean dash past 10 of the 13 toys, rescue taken, scores 69.2. So does a run that stops all 13 with 3 collapses in 66.7 s.
- **Is the clean dash reachable?** No bot reaches it. The best run past the toys, the sprayer's, collapses at least once (66.4 at best).

So the exploit is theoretical today, and the weights are a taste call that has rightly gone to Fahad. **Severity now: nit, for Fahad.** Nothing here is a should-fix.

## Ideas for Fahad (not for fixing)

- A hand-placed end wall of blocks, letters chosen for the picture, for example the soldier's regiment initials in a row. That is still single letters, but it would be read as a choice.
- The rug could carry one darker woven border line along its top edge, so it reads as a rug at a glance even where no toy stands on it.

## Verdict

**Round 3 passes its gate.**
- The bots are unchanged to the frame against `l1-r2` (fresh page, field for field).
- The readability checks pass on the new floor and rug.
- All 336 checks pass.
- `draw()` got cheaper.
- The floor, the rug and the blocks do what the plan asked: the floor reads as floor, a block as a block to jump, and the rusty soldiers and the mouse stand off the rug better than off oak.

**Three should-fixes, all inside this round's scope:**
1. The book floats 8 px above its stacks (finding 1).
2. The stacks are 0.8 scale and outlined in the band he walks through, against rule 7's 0.6 (finding 2).
3. "BJ" and "DP" in the blocks, the first beside the toy box (finding 3).

**One pre-existing blocker that this round did not cause:** "TOYS" on the toy box (finding 12). It must go with round 4's shop box.

**On the disputed rank finding:** partly upheld, mostly overturned. What remains is a nit for Fahad's taste.
