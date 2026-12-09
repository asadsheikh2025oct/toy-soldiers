# Round 6b — verification of the six must-change items

Commit under review: `3c38deb`, against `d61bc38` (round 6) and my hold in
`REVIEW-PHASE3-PASS6.md`.

Everything below was measured in the running build on a cold page. Nothing here
is taken from the round's own account. Where the round claimed a mutation went
red, I wrote the mutation myself and ran it; where the round claimed a number, I
measured it. Two of the wrong numbers I found are mine, carried out of my own
round-6 review into a shipped comment, and they are listed with the rest.

**224/224 green on a cold page**, restored tree, no console errors:
game 74, rescue 13, jack 23, mouse 19, rusty 21, feel 37, art 37.

---

## Verdict

**The hold lifts. All six items.**

Five of them lift cleanly. The sixth — the shake offset — is fixed in the art and
I confirmed the fix by reverting it, but the round shipped no check for it, and
`runTests()` is **74/74 with the fix reverted**. That is the exact exposure the
round built the cheer check to close, in the same function, four lines away.

So: the hold lifts, and I am raising two new items. Both are one-line. I would
put both in before calling phase 3 finished, and I would not ask for anything
else.

**Phase 3 closes with 6c**, where 6c is those two lines plus the comment
corrections in §9. Everything else I found below is phase 4 art, not a defect in
this round.

---

## 1. The salute — LIFTS

I baked `arm` 0–3 off `sal4` with every other parameter held, and diffed each
against `arm: 0`, so what is counted is arm pixels the resting pose does not draw.

| `arm` | arm-only px | at or above the head's bottom row | in the brow band (rows `cy-r … cy-1`) |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 1 | 9 | 0 | 0 |
| 2 | 30 | 11 | 0 |
| 3 | **38** | **24** | **9** |

Round 6 had the apex at 23 px against `arm: 2`'s 30, with 4 px at the brow. It is
now 38 against 30, with 24 above the body top and 9 at the brow. The apex is the
largest frame in the clip and the only one that puts anything beside the eyes. The
alpha map shows the wedge between forearm and body open at x=20 on rows 13–17 and
contact at rows 10–12 — the paw touches the brow and the arm does not merge into
the torso. At 1× in the running game the raised paw reads as a raised paw.

This item is closed.

---

## 2. The ear check — LIFTS, and see the push-back in §11a

Two mutations, both on disk, both red:

| mutation | result |
|---|---|
| ear block back at `headCy + 1`, inside the body (the original fault) | **RED** — 2/0 rows |
| ears deleted outright | **RED** — 0/0 rows |

The bake-diff with the `noEars` flag is the right instrument and it is no longer
measuring a nominated column band. Round 6's version scored 4 with the ears
deleted, against a bar of `< 4`. This one scores 0.

I then measured all 21 poses rather than the six the check samples:

```
wind5 5/5, wind6 5/5, rise1 5/5, slump1 6/7, wind4 6/7, wind1 7/7, wind2 7/7,
wind3 7/7, rise2 7/7, idle4 7/7, sal3 9/8, sal4 9/8, rise3 9/9, rise4 9/9,
rise5 9/9, sal1 9/9, sal2 9/9, sal5 9/9, idle1 9/9, idle2 9/9, idle3 9/9
```

The sample is representative — `rise1`, one of the six, is one of the three
thinnest. See §11a: the margin is one row, not three, and the prose around the bar
describes a drawing the atlas does not contain.

---

## 3. The salute contact check — LIFTS, with one drawing it still passes

Four mutations on disk:

| mutation | result |
|---|---|
| M1 — paw at `ax + 3`, three columns clear of the head | **RED** — 0 touching |
| M2a — the exact round-6 drawing (old elbow *and* old paw) | **RED** — size clause; sal3/sal4 23 px against sal2's 30 |
| M3 — no arm drawn at all | **RED** — touching and clips |
| **M2b — paw back at `bx + 10`, keeping 6b's new elbow** | **PASSES 13/13** |

M2a confirms the round's claim as the round stated it. M2b is the gap. The round
reported the mutation as "paw back at `bx + 10` (your fault, exactly)" — but my
fault was the paw *and* the elbow together, and with 6b's raised elbow left in,
the paw buried inside the head still passes everything:

> 30 arm pixels the resting arm does not draw; 16 of them at or above the head's
> bottom row (17), 5 touching the head's own edge
>
> sal1 9px, sal2 30px, sal3 30px, sal4 30px, sal5 30px; held longest is sal4
> (14 ticks, 30px), largest is sal2 (30px)

Two reasons it survives:

- `high.length >= 8` is satisfied by the raised **elbow** alone — 16 px. The
  clause was written to ask about the paw and does not distinguish the two.
- `heldSize === biggest.px` is an equality on a maximum, so it passes on a **tie**.
  In M2b sal2 = sal3 = sal4 = sal5 = 30.

**A discriminating statistic exists and it is already in the table in §1.**
Arm-only pixels in the brow band (`cy-r … cy-1`):

| drawing | brow-band px |
|---|---|
| shipped | **9** |
| paw at `bx + 11` | 6 |
| paw at `bx + 10` (M2b) | 3 |
| the exact round-6 drawing | 3 |
| paw at `ax + 3`, clear of the head (M1) | 11 |

Replace `high.length >= 8` with a brow-band count `>= 6`, keep `touching >= 1`,
and all four bad drawings die: M2b and round-6 on the brow band, M1 on contact.
That is **new item A** and it is one line.

---

## 4. The corpse repaint — LIFTS, and the gain is larger than the round claimed

I reimplemented the dE instrument and measured the fallen rusty soldier's 27
rifle pixels against the mean of their own 7×7 background neighbourhood, at every
spawn, with `steel.body` and with round 6's `steel.shade`.

| spawn | shipped `steel.body` mean dE | px separating (of 27) | round 6 `steel.shade` mean dE | px separating |
|---|---|---|---|---|
| 1462 | 18.3 | 27 | 9.0 | 1 |
| 1982 | 18.2 | 27 | 9.0 | 1 |
| 362 | 16.1 | 27 | 9.1 | 2 |
| 1002 | 15.3 | 22 | 9.7 | 1 |
| **2362** | **10.4** | **5** | 11.0 | 2 |

Whole-corpse connected mass over the same five spawns: **76–79% shipped against
66–67% with the old rifle.** The repaint is worth 10–12 points of mass on this
character, which a dE claim of 16.4 → 12.5 does not convey. The claim about
`steel.shade` is exactly right: dE **8.8** from the wallpaper's `#3e3d59` and
**1.2 luma** from it. The old rifle was invisible — one or two of its 27 pixels
separated, at every spawn in the level.

**The residual.** At x=2362 the shipped rifle still separates only 5 of 27 pixels.
I measured the background ring within two pixels of the corpse where it falls, and
the comment's two-background model is missing the case that matters:

| spawn | dominant ring tone | luma |
|---|---|---|
| 1462, 1982 | `#3d3d59` 28% + `#3e3d59` 16% | 64 |
| 362 | `#413f5b` 18% | 67 |
| 1002 | `#5b5270` 14%, `#57536d` 9% | 87–88 |
| 2362 | `#5b5270` 14%, `#57536d` 13%, `#56536c` 12% | 86–88 |

The thin background is not the floorboards and not the wallpaper. It is the
**lamplit wall**, at luma 86–88, where `steel.body` has 12–14 luma of separation
rather than 36. That is the whole of the x=2362 result and the comment does not
mention it. The seam check scores the corpse at 68% there and passes, correctly —
the body holds, the rifle does not. Phase 4, not a hold, but the lamp is the
background to design corpse detail against and the round's comment points at the
wrong two.

---

## 5. `cheer` on `clipList`, and the cheer check — LIFTS

**The showcase check.** I removed `cheer` from `Soldier.clipList` — the exact
round-6 fault — and it goes red and names it:

> FAIL [showcase] — 154 poses reachable through clipList across 5 characters, 159
> owned — MISSING: soldier.cheer

**The cheer check.** Two on-disk mutations, both red:

| mutation | brightest luma | bar |
|---|---|---|
| panel back to 0.78 **and** the second blit deleted | **67** | 140 |
| panel left at 0.60, second blit deleted only | **107** | 140 |

(The round reported 69 for the first; I measure 67. Immaterial.) The move-140-px
isolation does what it claims — the heading and the room are identical in both
frames, so the differing pixels are his and nothing else's. This check is real in
both directions, which the narrow second mutation is what proves: the panel alone
is not carrying it.

**The residual.** The showcase check computes `posesShown` and `posesOwned`,
prints both, and asserts on neither. I added a pose to `Rescue.poses` reachable by
no clip; the detail line read *"159 poses reachable through clipList, 160 owned"*
and the check stayed **green**. A drawing in the atlas that the showcase never
shows is the same class of fault as a clip left off the list, and the number is
already in hand. `listGaps.length === 0 && posesShown === posesOwned`. Base is
159/159, so it costs nothing today. That is **new item B** and it is one line.

---

## 6. The shake offset — fixed, unguarded, and the one thing I would block on

I froze a shake in flight and cleared the level: `Fx.shake(2.5, 0.40, 0, 1)`, one
`Fx.update`, then `state = 'clear'`, which stops `Fx.update` for good. Frozen
offset `(0, 3)`. Then I isolated his own pixels with the cheer check's own
move-140 trick and measured their row span.

| build | his rows | bright hero rows | reading |
|---|---|---|---|
| no shake | 13–47, 38 rows | 13–47 | one hero |
| **shipped, offset (0,3)** | **16–50, 36 rows** | **16–50** | **one hero, moved with the world** |
| `kk` removed from the HUD blit | 13–51, **39 rows** | 13–47 | **two heroes, 3 px apart** |

The fix is correct and I have reproduced the fault it removes. Item 6 lifts as
written.

**And `runTests()` is 74/74 with the fix reverted.** Nothing in 224 checks sees
it. The round's own comment on the cheer states the standard — *"Nothing guarded
that, so putting the panel back would have been silent"* — and putting the shake
offset back is silent too, four lines from the check that was written for the
first half of the same bug.

The statistic is the one in the table: his row span with a frozen shake must equal
his row span with none. The `[cheer]` check already builds the pixel set it needs;
this is three lines inside it. **New item C.**

I am counting this as a new item and not as the hold, because the round did what
item 6 asked for. But it is the only thing in 6b I would not close phase 3 over.

---

## 7. `wind1`, the handover, and the duplicate that moved

**The fault is gone.** `slump1 == wind1` no longer holds; `wind1` carries a
quarter turn and a one-pixel squash. I reverted `wind1` to the round-6 spec on
disk, and also made `wind2` a copy of `wind3`, and both clip checks go red and
name the pairs:

> FAIL [clips] no clip holds the same drawing twice — wind: wind1=wind4, wind: wind2=wind3
>
> FAIL [clips] and the first drawing after a handover differs from the last one
> before it — **slump->wind 0px**, wind->rise 162px, rise->salute 49px,
> salute->idle 80px — NOTHING HAPPENS ON: slump1=wind1

Both checks are real, the 12-px bar is not a 0-px bar, and the handover check is
the one that was missing.

**The duplicate moved rather than went away.** I baked all 21 poses and compared
every pair over the whole 32×36 frame. Two pairs are pixel-identical:

- **`slump1 == wind4`.** The key runs 0.25 → 0.5 → 0.75 → 0, so frame 4 is a
  completed revolution and the toy is momentarily back where it started, for 4
  ticks mid-clip. The intervening frames differ, so motion is visible throughout.
  **This is correct animation, not the round-6 fault** — that fault was an
  identical frame at the instant the player expects a response. I name it because
  neither of the two checks can see it: one is all-pairs *within* a clip and
  `slump1` is not in the wind clip, the other is boundary-only. No change wanted.
- **`rise5 == idle3`.** `rise` hands to `salute`, not to `idle`, so this is not a
  handover and is a neutral upright pose recurring. No change wanted.

Worth stating in the comment that the handover check is boundary-only by design,
so the next person does not read it as all-pairs-across-clips.

---

## 8. The `[doc]` check — LIFTS

I changed `game.js`'s "take 76 ticks between them" to 80. Red, and specific:

> FAIL [doc] — wind 26 + rise 18 + salute 32 = 76 ticks (1.27s); found 1 quoted
> figure(s) in the source — game.js:80 — **WRONG: game.js says 80**

It reads the source, it asserts `quoted.length > 0` so it cannot go vacuous by
finding nothing, and the narrowed regex correctly excludes the rusty soldier's
"winds himself before he fires: 21 ticks" and `rescue.js`'s own "14 of the clip's
32 ticks". It finds exactly **one** figure, so the loop over two files earns its
second iteration only against the day somebody quotes the figure in `rescue.js`.
Fine as built.

---

## 9. The cheer's barrel, and nine numbers

### 9a. "the barrel clears the top of his shako" is still false

Topmost row per ramp, from the atlas, facing right. The shako body is `navy`; the
plume above it is `red`.

| pose | plume top | cap crown (navy) | barrel top (steel) | clears the cap? |
|---|---|---|---|---|
| idle1 | 7 | 13 | 19 | — |
| cheer1 | 15 | 21 | 14 | yes, by 7 |
| cheer2 | **1** | 7 | 6 | yes, by 1 |
| cheer3 | **0** | 4 | 6 | **no, 2 rows below** |
| cheer4 | **2** | 8 | 9 | **no, 1 row below** |
| cheer5 | 14 | 20 | 13 | yes, by 7 |

Round 6 had the barrel 2–5 rows below the crown in the three lifted frames. Five
rows up has bought 3–5 rows and the claim is now true in `cheer2` and false in
`cheer3` and `cheer4` — the two frames at the top of the hop. Against the full
silhouette, plume included, it is false in all five by 5–7 rows.

The gesture reads: the receiver is off his eyes and the rifle is a near-horizontal
bar at about cap height. What is wrong is the sentence, in the comment that was
written to correct the previous version of the same sentence.

### 9b. The face numbers

| pose | face px with the rifle | without it | taken |
|---|---|---|---|
| idle1 | 65 | 65 | 0% |
| cheer2 | 44 | 54 | 19% |
| cheer3 | **46** | 53 | 13% |
| cheer4 | **46** | 52 | 12% |
| land1 | 32 | 63 | 49% |
| collapse1 | 37 | 58 | 36% |

The comment says **"(44, 47, 47)"**. The build, measured with the suite's own
`faceOf`, says **44, 46, 46**. The shipped check agrees with me on cheer2 (it
reports 44 of 54).

### 9c. The sentence is cut in half

`soldier.js:1032`–`1042`. The nine-line paragraph about the five-row raise was
inserted between *"and lies along the sky: a"* and *"horizontal bar above a small
figure is the one shape that cannot be read as anything but a thing being held
up."* The clause the comment was most careful about is now split across the
paragraph that corrects it.

### 9d. The nine wrong things, measured

The phase's named recurring fault. Two of these are mine.

1. `soldier.js:1041` — "(44, 47, 47)" → **44, 46, 46**.
2. `soldier.js:1032` — "the barrel clears the top of his shako" → false in
   `cheer3` (−2) and `cheer4` (−1); false in all five against the plume.
3. `soldier.js:1032`–`1042` — the sentence split mid-clause (§9c).
4. `test-rescue.js` — "the bar is four, comfortably under **the shipped seven**" →
   the thinnest shipped pose is **5** rows a side (`wind5`, `wind6`, `rise1`). One
   row of margin, not three.
5. `test-rescue.js` — "The shipped ears **hang down past the head** across seven
   rows" → **no pose puts an ear pixel below the head's bottom row.** The flopped
   poses reach it exactly; the half-down ones stop 8 rows short. The rows counted
   are rows of the head's own height.
6. `test-game.js` — the jack "has **four points of room**" → it is at **51.85%**
   against a 50% bar. **1.85 points.**
7. `game.js:1833` — "`steel.body` is **luma 95**" → `#5c6578` is **luma 100.5** on
   the repo's 0.299/0.587/0.114. **This is my number, from my round-6 review.**
8. `game.js:1833` — "**31 clear** of the wall and **38 clear** of the floorboards"
   → 100.5 − 64.5 = **36** clear of the wall. "38 clear of the floorboards" is
   clear of the *lighter* of the two floor tones the same comment names (133); it
   is **8** clear of the commonest (103) and **12–14** clear of the lamplit wall,
   which is the background it actually struggles against (§4). Also downstream of
   my 95.
9. `test-jack.js:139` — the corrected sentence left a dangling "**for a**" at the
   end of the line above "the same 1500 ticks the one long run cost".

---

## 10. The legibility check — shipped, and real

Ten corpses, every spawn, measured with my own reimplementation of the instrument:
**51.85 – 79%**, worst the jack-in-the-box at x=2462 on 243 drawn pixels. These
are the round's numbers exactly.

Camouflage mutation — the whole rusty palette repainted in the wallpaper's own
`#3c3c58`, leaving the same 215 pixels on screen:

> FAIL [seam] — rusty soldier@1462 **29%**, @1982 **29%**, @362 **30%**,
> jack-in-the-box@1282 58%, wind-up mouse@1922 76%, jack-in-the-box@2462 52%,
> wind-up mouse@722 77%, rusty soldier@1002 **35%**, @2362 **36%**, wind-up
> mouse@2682 78% — VANISHING: all five rusty spawns

29–36%, as claimed, and the bar catches every one of them. The companion check
catches the same mutation from the other side ("dies into colours its living atlas
does not contain: #3c3c58"). This is the instrument I asked for, built as
specified, and it is not tuned to let the art through.

---

## 11. The three judgement calls

### 11a. The ear bar of 4 — the statistic is right, the margin is not what you wrote

Counting distinct **rows** of ear-only silhouette each side is the correct answer
to the question, and better than the total it replaced. An ear is a long thing;
the broken version gains the same 6 pixels a side as a two-row nub and the row
count is what tells them apart (2/0 against 6/7). Keep it. You should be more
confident in this than you are.

Two corrections, both from §9d:

- The thinnest shipped pose is **5/5**, not 7 — `wind5`, `wind6`, `rise1`, all on
  the half-down `ears >= -1` branch. The bar of 4 has **one row** of margin.
- The ears **never go below the head.** I measured the lowest ear-only row against
  `headOf(spec).cy + r` for all 21 poses: 0 rows below at best, 8 rows short on
  the half-down branch. "Hang down past the head" is not what the atlas contains.

I had intended to propose a second clause — the ears must reach below the head,
which is what the prose claims and what the row count alone does not say. **I
measured it and it would fail the shipped art**, so I am not proposing it. The
prose is what is wrong, not the drawing: the ears hang down the full height of the
head, which is as far as a 16-pixel-wide rabbit has to spare.

Keep the bar at 4. Fix the two sentences.

### 11b. Scoping the face check to looping clips — accept it; the reason given for `land1` does not hold

The scoping is right and it is not convenient. But the reason is not the one you
wrote.

- `collapse1` is genuinely transient and the player is being shot at. Agreed.
- **`land1` is not.** It plays on every landing from every jump, which is the most
  frequent discretionary action in the game. In total screen time across a
  playthrough it is in front of the player far more than the five cheer poses,
  which play once per level. "Plays while the player is busy being shot at" is
  true of `collapse1` and is the convenient part for `land1`. At 49% it is the
  worst face number in the file.

The defensible version of the scoping is the one your own comment names and the
code does not: the check is about **poses the player dwells on**. `looping` is
derived from `Soldier.clips[c].loop`, so `cheer` is covered because it happens to
be a loop today — make it a one-shot that settles into the idle, which the comment
at `soldier.js:1104` says was considered, and it silently leaves coverage. Name
the set, don't derive it from a flag that means something else.

So: accept the exclusion, keep the printed numbers, and make `land1` the **first**
art item of phase 4 rather than a footnote on it. Not a hold.

### 11c. The jack at 52% — the art is fine, the stated margin is wrong by half

Leaving the art alone is the right call. The jack's `box.light` matching the
wallpaper is deliberate, the dark mass under it holds, and the instrument was
specified to allow exactly that.

But it is **51.85%**, not 52 with four points of room. It has **1.85 points**, and
the comment that introduces the bar is the one that overstates it. At four points
I would leave it without comment. At under two, one repaint of the wallpaper, one
new background tile, or one lamp moved takes the jack under the bar — and the
first person to see it will be reading a failing check, not this comment.

Say the real number in the comment, and say which character fails first. Then
leave the drawing alone.

---

## New items for 6c

1. **Brow-band clause on the salute.** Replace `high.length >= 8` with a count of
   arm-only pixels in rows `cy-r … cy-1`, bar 6, keeping `touching >= 1`. Kills
   M2b (3), the exact round-6 drawing (3) and the paw at `bx + 11` (6) against a
   shipped 9, and M1 still dies on contact. One line. §3.
2. **Assert the orphan-pose number the showcase check already prints.**
   `listGaps.length === 0 && posesShown === posesOwned`. Base 159/159. One line. §5.
3. **Guard the shake offset.** Inside `[cheer]`: freeze a shake, clear, and assert
   his row span equals his row span with no shake — 36 against the 39 the broken
   build gives. Three lines, in a check that already has the pixel set. §6.

## Comment corrections for 6c

4. The nine items in §9d, including the two that are mine (7 and 8).
5. One sentence in §4 naming the lamplit wall at luma 86–88 as the background the
   fallen rifle is thin against, and the x=2362 result (5 of 27 pixels separating).
6. One clause in §7 saying the handover check is boundary-only, and that
   `slump1 == wind4` is a completed key revolution rather than a frozen frame.

## Phase 4, not now

- `land1` at 49% and `collapse1` at 36%. §11b.
- The barrel in `cheer3`/`cheer4`, if you want the sentence to be true rather than
  corrected. Two rows. §9a.
- Detail on the fallen rusty soldier designed against the lamp rather than the
  floor. §4.
