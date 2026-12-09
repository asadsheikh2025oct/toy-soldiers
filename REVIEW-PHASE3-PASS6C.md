# Round 6c — verification of the three new items

Commit under review: `731c545`, against `3c38deb` and the three items in
`REVIEW-PHASE3-PASS6B.md`.

**225/225 green on a cold page**, clean tree: game 75, rescue 13, jack 23,
mouse 19, rusty 21, feel 37, art 37.

---

## Verdict

**All three items are closed, and I verified each by breaking the code.** The
brow-band clause kills M2b, which is the drawing that found the gap. The
showcase check asserts the number it prints. The shake guard goes red at 41 rows
against 38 with `kk` removed from the HUD blit, on disk.

**Phase 3 closes with one more clause.** The shake guard — the check written as
the answer to the vacuity problem — is itself vacuous in one direction I tested
and you did not: it prints the offset it froze and does not assert it. With
`Fx.shake` replaced by a no-op the check passes, reporting *"38 rows with no
shake and 38 with one frozen at (0, 0)"*. That is the same fault a fourth time,
in the check built to end it. It is one clause.

Two comment numbers are still wrong, and one of them is mine for the second
round running. Those plus the clause are the last things I would ask for, and I
am saying so plainly: with them in, phase 3 is done and I have nothing further.

---

## 1. The brow-band clause — verified, all five drawings

I rebuilt the mutations myself rather than trusting the description that caused
last round's miss. Six variants of `rescue.js`, each loaded into a live page and
run through `runRescueTests` unmodified. The identity case reproduces 13/13 and
the shipped detail lines exactly, so the harness is faithful.

| variant | result | brow band | touching | why it dies |
|---|---|---|---|---|
| shipped `bx + 12` | 13/13 | **9** | 6 | — |
| M1 — paw at `ax + 3`, three columns clear | **12/13** | 11 | **0** | contact |
| M2a — round-6 elbow *and* paw | **11/13** | **3** | 7 | brow band **and** size clause |
| **M2b — paw at `bx + 10`, 6c elbow kept** | **12/13** | **3** | 5 | **brow band** |
| M2c — paw at `bx + 11` | 13/13 | **6** | 6 | passes |
| M3 — no arm drawn | **11/13** | 0 | 0 | brow band, and the clips duplicate check |

M2b is dead, which was the whole point. The elbow can no longer stand in for the
paw: it contributes 16 pixels above the head's bottom row and **zero** inside
`cy-r … cy-1`.

The size clause reverting to `>=` is right and your reason is right. I confirm
the shipped build: `sal1 9, sal2 30, sal3 38, sal4 38, sal5 30`. `sal3` and
`sal4` are the same arm with the key a quarter turn on; demanding a unique
maximum would have been a bar written to exclude a drawing that is correct. The
all-30 tie is killed by the brow band, which is where it belonged.

### `bx + 11` at exactly 6 — go with the bar. My prose was loose.

I dropped the alpha maps side by side rather than argue it. `#` is the silhouette
without the arm, `A` is arm-only silhouette inside the brow band (rows 9–12),
`a` is arm-only below it.

```
     shipped bx+12            M2c bx+11              M2b bx+10
 9> ....#.######.#...    ....#.######.#...    ....#.######.#...
10> ......########AAA    ......########AA.    ......########...
11> ......#######AAA.    ......#######AA..    ......#######AAA.
12> .....##########AA    .....##########AA    .....##########..
13  .....##########aa    .....##########a.    .....##########aa
```

`bx + 12` is a 3×3 paw standing clear of the head on three brow rows.
`bx + 11` is the same paw with one column eaten — two wide, still on three rows,
still outside the silhouette. **It reads.** It is the shipped drawing one pixel
tighter, not a fault.
`bx + 10` has nothing on rows 10 or 12 and a three-pixel stub on row 11: a lump
on the head's edge, which is the fault.

So `>= 6` is correct and you were right to follow the bar over my sentence. My
6b review put `bx + 11` in a table and then wrote "all four bad drawings die",
which conflated a legitimate drawing with the faults — that was my error, not an
intention you should have honoured. **Do not change it to `> 6`.** A bar drawn to
exclude a drawing nobody measured is exactly the tuning this phase threw a check
away for.

If you ever want margin on both sides rather than zero against the thinnest
legitimate drawing, the faults sit at 3 and the legitimate drawings at 6, 9, 11,
so anything in 4–6 separates and 5 sits in the middle of the gap. It changes no
verdict on any drawing that exists. Not worth a round.

---

## 2. The showcase check — verified

Two mutations, both red:

> FAIL [showcase] — **159 poses reachable** through clipList across 5
> characters, **160 owned** — 1 pose(s) belong to no clip and the showcase
> cannot draw them

> FAIL [showcase] — 154 reachable, 159 owned — MISSING: soldier.cheer — 5
> pose(s) belong to no clip and the showcase cannot draw them

The orphan case I raised is caught, the original clip case still is, and the
sentence added to the detail says the right thing. Closed.

---

## 3. The shake guard — verified red, and vacuous in one direction

**On disk**, `kk` removed from the HUD blit:

> FAIL [cheer] and a shake frozen at the goal does not leave two of him on the
> screen — he spans 38 rows with no shake and **41** with one frozen at (0, 3)

That is the fault, and this catches it. The move-140 isolation is the right
instrument and your account of why the luma threshold was not is correct — the
duplicate is the dim copy under a 0.60 panel, capped at 92, and a 120 threshold
cannot see it. I did not have to take that on trust: it is the same reasoning
that made the first version of the cheer check vacuous on the white heading.

**But the check does not assert the offset it freezes.** I replaced `Fx.shake`
with a no-op and ran the suite:

> PASS [cheer] and a shake frozen at the goal does not leave two of him on the
> screen — he spans 38 rows with no shake and 38 with one **frozen at (0, 0)**

75/75. It compared a frame with no shake against a frame with no shake, reported
agreement, and printed the number that disproves it. `Fx.shake(2.5, 0.40, 0, 1)`
followed by one `Fx.update(1/60)` is not a guaranteed non-zero offset: `offset()`
rounds to whole pixels and `fx.js:331` records that a shake below about 1.5 px
spends most of its frames rounding to zero. Change the amplitude curve, the
decay, or the rounding, and this check goes quietly green for ever.

**This is the same mistake a fourth time, in the check written to end it** — and
it is the strongest possible argument for the pattern you wrote into the commit
message. A region standing in for a thing is one shape of it; a *precondition
printed and not asserted* is the other, and all four of these had the number in
the detail line.

```js
rec('cheer', 'and a shake frozen at the goal does not leave two of him on the screen',
    (shookBy.x !== 0 || shookBy.y !== 0) && shookRows === calmRows,
```

That is **item A**, and it is the one thing standing between here and the end of
phase 3.

---

## 4. The nine corrections — eight right, and one of mine is still wrong

Checked against the build, not against the list.

| correction | verdict |
|---|---|
| jack "1.85 points of room, not four" | ✔ 51.85% measured |
| ears "the thinnest shipped pose is FIVE rows a side (`wind5`, `wind6`, `rise1`)… one row of margin" | ✔ exactly |
| ears — "hang down past the head" dropped, replaced with vertical extent beside the head | ✔ and correct: no pose puts an ear pixel below `cy + r` |
| handover check "boundary-only by design", `slump1 == wind4` explained as a completed revolution | ✔ |
| `test-jack.js` — the dangling "for a" | ✔ the sentence reads |
| cheer face pixels "48, 44, 46, 46, 34" | ✔ all five match the build |
| the paragraph inserted mid-clause | ✔ out, and the sentence is whole |
| `steel.body` is "luma 100.5", "36 clear of the wallpaper's 64.5" | ✔ 100.5 and 36.0 |
| **"8 clear of the commonest floorboard tone at 103"** | ✘ see below |

### 4a. "8 clear of the commonest floorboard tone at 103" — item B, and mine again

The commonest floorboard tone is `#8d5c38`, **luma 102.5**. `steel.body` is
**100.5**. It is not 8 clear of it; it is **2 luma below it**.

My 8 came from `103 − 95`, computed off the very luma the round was correcting.
You took the corrected 100.5 and kept my subtraction, so the sentence now
contradicts itself in its own clause. That is the second round running that a
number of mine has gone in unmeasured, and the second time your note — *a
reviewer's number is still a number I am responsible for checking* — has been the
right one.

What is actually true, measured:

| background | luma gap from `steel.body` | CIE76 dE |
|---|---|---|
| wallpaper `#3e3d59` | +36.0 | 17.7 |
| commonest floorboard `#8d5c38` | **−2.0** | **43.2** |
| lamplit wall `#5b5270` (dominant on the x 2362 shelf) | +12.4 | **11.8** |

So: the rifle does not separate from the floorboards by **luma at all** — it
separates by **hue**, dE 43, blue-grey against orange-brown, which is a stronger
answer than the one the comment gives and the opposite kind of answer.

And against the lamplit wall it is **dE 11.8**, which is *under the legibility
check's own dE-12 separation bar*. That is not an approximation of why only 5 of
its 27 pixels separate at x 2362 — it is the whole of it, to one decimal place.
Worth having in the comment, because it says what phase 4 has to beat.

Suggested replacement for the clause:

> …36 clear of the wallpaper's 64.5, and 2 luma *below* the commonest floorboard
> tone at 102.5 — against the floor it separates by hue rather than by value,
> dE 43. The lamplit stretch of wall is the one it loses to: dE 11.8 against
> `#5b5270`, under the dE 12 the legibility check calls separation, which is
> exactly why only 5 of its 27 pixels count on the x 2362 shelf.

(`luma 82-88` for the lamplit wall is fine — the dominant tones measure
86.2–88.1 and the band runs lower.)

### 4b. The cheer's altitude sentence is wrong for the third round running — item C

The correction is honest in direction and unmeasured in substance. It now reads:
*"in the lifted frames the barrel's top pixel is 1 to 2 rows below the crown and
below the plume in all five."* Measured, topmost `steel` against topmost `navy`
(the shako body) and against the topmost `red` inside the cap's own columns (the
plume):

| pose | crown row | plume row | barrel row | vs crown | vs plume |
|---|---|---|---|---|---|
| cheer1 | 21 | 15 | 14 | **+7 above** | **+1 above** |
| cheer2 | 7 | 6 | 6 | **+1 above** | **level** |
| cheer3 | 4 | 1 | 6 | −2 below | −5 below |
| cheer4 | 8 | 2 | 9 | −1 below | −7 below |
| cheer5 | 20 | 14 | 13 | **+7 above** | **+1 above** |

- "1 to 2 rows below the crown" in the lifted frames: `cheer2` is **1 row above**
  it. The range across cheer2–4 is +1 to −2.
- "below the plume in all five": **false in three of five.** `cheer1` and
  `cheer5` clear the plume by a row and `cheer2` is level with it.

And one more in the same sentence: *"the grip comes IN to x 25-33"*. The build's
cheer grips are **33, 28, 28, 28, 30** — the range is **28–33**. Nothing holds at
25. (Round 6 said 24–31, 6b said 28–31, 6c says 25–33; the true range has not
changed.)

**This is the one claim in the file that has now been written wrong three rounds
in a row**, and it is two lines to make impossible: `test-soldier.js` already
bakes every cheer pose for the face check. Topmost `steel` row against topmost
`navy` row, per cheer pose, asserted against whatever the sentence says. I would
rather you added that than rewrote the sentence a fourth time — but either is
fine, and the check can be phase 4's.

---

## 5. What I did not find

- The brow band's `rows 9-12` is derived from `headOf(spec)`, not hard-coded, so
  it follows the pose. Good.
- The handover, clips, ears, doc, seam and showcase checks are unchanged from 6b
  and I re-confirmed them green on the cold page.
- `slump1 == wind4` and `rise5 == idle3` remain the only pixel-identical pairs in
  the rescue atlas, both correctly left alone and now explained in place.
- The suite does not regress: 225/225 twice, no console errors, and every
  mutation I applied restored cleanly to 225/225.

---

## The list, in full

**A.** Assert the offset in the shake guard: `(shookBy.x !== 0 || shookBy.y !== 0)
&& shookRows === calmRows`. One clause. §3. **This is the one that closes phase 3.**

**B.** `game.js:1834` — "8 clear of the commonest floorboard tone at 103" is
wrong and is my number again. Replacement wording in §4a. One sentence.

**C.** `soldier.js:1031-1041` — "x 25-33" should be 28-33; "1 to 2 rows below the
crown" is +1 to −2 across the lifted frames; "below the plume in all five" is
false in three of five. Table in §4b. One sentence, optionally plus a two-line
check so it is the last time.

**Then phase 3 is finished.** Three items raised, three closed, verified by
mutation. Nothing else in `3c38deb` or `731c545` is a defect in the work; what is
left after A, B and C is phase 4's art — `land1` at 49%, the fallen rifle against
the lamp, and two rows on the cheer's barrel if the original sentence is worth
making true.
