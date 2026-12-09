# Phase 3, round 4 — the wind-up mouse

`015a2be`, "the mouse coils before it charges". Reviewed 9 December 2026 against
`REVIEW-PHASE3-PASS3.md` §8 and §9 — the standard the rusty soldier was closed
to — and against `QUALITY-PLAN.md` §3.

Everything numbered below came out of the running build at `localhost`, driving
`tick(dt)` → `draw()` → `afterDraw(dt, held)` by hand, reading pixels off the
baked atlas and off the game canvas, and re-baking sheets through
`Mouse.def.bake` to find out which checks can fail. Where I quote a number it
came from the build, not from the commit message.

All five suites are green, three runs on a cold page: **20 + 20 + 37 + 69 + 36 =
182/182**, which is exactly the count the commit claims. No console errors. The
showcase opens on all three characters.

---

## 1. Verdict

**Round 4 cannot be signed off, and the reason is not the mouse.**

The mouse is good. The telegraph is real, the over-run is a genuine free kill,
the silhouette reads as a mouse, and the death-seam check is the best check
anyone has written on this project — it fails on a one-bit colour drift and names
the orphan. If the round had only added `mouse.js` I would sign it.

What holds it is what the round did to the character it was told not to touch.
**`rustyArt` lost its `a.advance(artDt)` line, and the rusty soldier has not
animated since this commit.** The line was not deleted deliberately; the patch
inserted `mouseArt` *above* the existing `a.advance(artDt)` so that the shared
closing line was adopted by the new function and `rustyArt` was closed one line
early. `grep` finds exactly one `advance(artDt)` in `game.js`, at line 1390,
inside `mouseArt`.

Measured in the running game, one rusty soldier on screen, marching for 239
consecutive frames:

```
  poses the rusty soldier shows, 240 frames of walking   stand, march1
  march poses in his clip                                march1..march6
  poses he shows across wind / shoot / hurt              wind1, fire1, hurt1
  living poses baked for him                             21
  living poses that now reach the screen                 5
```

Six march silhouettes, a foot leaving the floor, a rifle that rises through
seven wind frames, four bow drawings on the key — three rounds and four reviews
of work — reduced to one frozen picture each. PASS3 §2.1's four turning bow
drawings are in the atlas and no player will ever see any of them. §2.

This is the same fault class the round was convened to prove it had learned:
round 1's soldier was "a drawing being slid along the floor", and he is one
again, this time with every check green.

**The instrument did not catch it, and nothing in the suite could have.** Every
drawing check in `test-rusty.js` reads the *atlas*, which is intact. The only two
checks that touch the live game read `e.anim.name` and never `e.anim.pose()`. One
of them prints the evidence of the regression inside a passing line:

```
  ok [play] and a freeze does not snap a marching soldier to standing —
            was march1; across the frozen frames: march:march1 march:march1 march:march1
```

That check exists to prove the drawing survives a hit-stop. It now passes because
the drawing never changes, frozen or not. §5.

**The round's own thesis is half true.** The instrument transferred in *breadth*
— every clip, not one — but not in *method*. The all-pairs identical-frame check
is absolute-pixel and has no translation term, which is the precise fault PASS2
forced off the soldier's key check two rounds ago. A degenerate over-run of three
identical drawings slid one pixel each scores **117 pixels on every pair** and
passes the entire suite. §4.2. And the wheel-rotation check that the commit
honestly admits "measured the atlas and not the eye" was *not changed* — I
rebuilt the bus regression and it still passes. §4.1.

**What must change is one line and one check.** §8.

---

## 2. What round 4 broke — the rusty soldier's animation

### 2.1 The missing line

```diff
   else if (e.walking) a.set('march');
   else a.set('idle');
+}
+
+function mouseArt(e) {
+  ...
+  else a.set('trot');
   a.advance(artDt);
 }
```

`rustyArt` ends at `else a.set('idle'); }`. The hero is unaffected — `playerArt`
advances its own clip at `game.js:1316`. The jack has no `anim` at all. Only the
rusty soldier is frozen, and he is frozen in every clip.

### 2.2 Verified, and verified to be one line

I patched `rustyArt` live (the file is untouched) to call `advance` and re-ran
the same 180-frame walk:

```
                           as shipped        with the line restored
  distinct march poses          1                     6
  poses seen                 stand march1      stand march1..march6
```

One line restores it. §8.

### 2.3 The suite cannot see it, and here is the check that can

Two lines, in the shape `test-rusty.js` already uses:

```js
  // the drawing has to ADVANCE, not merely be named: round 4 moved
  // a.advance(artDt) out of rustyArt and every check stayed green.
  rec('play', 'and the march actually advances in the running game',
      marchPoses.size >= 6, `${marchPoses.size} distinct march poses across 180 frames`);
```

Against the current build it returns **1** and fails. With the line restored it
returns **6**. That is the falsifiability test PASS2 §4.2 set and PASS3 §2.1
honoured, applied to the one quantity no suite measures: *does the atlas reach
the screen*.

### 2.4 The other things round 4 touched, and whether they broke

| touched | verdict |
| --- | --- |
| the cull's `e.anim.set('idle')` → `REST[e.kind]` | correct, and necessary — the mouse has no `idle`. But see §6.2 |
| the showcase's `'idle'` → `CHAR.clipList[0].key` | correct. All three pages load with no console error |
| every enemy countdown → `down()` | correct where applied; `e.knock` is correctly *not* applied. §6.1 |
| `TIN.r` particle colours | correct values, unchecked by any suite. §4.4 |
| `drawFallen('r')` / `drawTipping('r')` | correct and genuinely checked. §6.3 |
| the clip-selection split into `rustyArt`/`mouseArt` | **broke the rusty soldier.** §2.1 |

### 2.5 Which of `test-rusty.js`'s checks now pass for a different reason

Two of twenty, and they are the two that matter:

```
  [play] and a freeze does not snap a marching soldier to standing
         passes because the pose is march1 whether frozen or not
  [play] he winds himself up before every shot, in the running game
         counts frames where anim.name === 'wind'; the name is still set,
         the drawing behind it is wind1 for all 21 ticks
```

The other eighteen read the atlas, which round 4 did not touch, so they pass for
the same reason they always did. The soldier's telegraph is also genuinely one
tick shorter than when PASS3 signed it — 22 ticks to 21, correctly. §6.1.

---

## 3. The telegraph, played

### 3.1 The coil is readable, and the haunches are not what carries it

Eighteen ticks, planted, verified: `gatherTicks === 18` and it moves `0.000px`
while coiling. Silhouette change against `trot1`, per coil frame, out of 28 rows
of frame:

```
  gather1   14 rows change   top row 12   (the brake - it drops)
  gather2   15              10
  gather3   15              10
  gather4   12              10
  gather5   15              10
  gather6   16               9
  trot1      -              11
```

The tell is real and it is readable at 1.6×, but **the thing that reads is the
tail and the lean, not the haunches.** The top of the silhouette moves 11 → 12 →
10 and then sits at 10 for four of the six frames: three pixels of vertical
travel on a twelve-pixel toy, complete by frame 4 of 6. `hunch` runs
`0 → 1 → 2 → 3 → 3 → 3`. The tail runs `1 → 3 → 4 → 4 → 3 → 2 → 1` and the lean
runs `-2 → -2 → -1 → 0 → 1 → 3`, and those are the two that keep changing
through the last third.

Magnified on the floor it reads as a mouse gathering itself. The commit's
"THE HAUNCHES ARE THE TELL" overstates which element the player is actually
reading, and the pose table says so plainly if you read it: the haunch is maxed
at tick 9 of 18.

This matters because the check written to protect it cannot tell the difference.
`retreats === 0 && hunches[last] > hunches[0]` passes a table of
`0,3,3,3,3,3` exactly as happily as `0,1,2,3,3,3` — a tell that completes in one
frame and then holds for five. That is PASS1's finding on the soldier's wind-up
("the last six ticks were one drawing"), and the check imported to prevent it
tolerates it. §4.3.

### 3.2 The over-run is a real free hit — the strongest thing in the round

```
  mouse hp                                   1
  SPENT window                               18 ticks
  gap when the over-run began                71 px
  player fire rate                           6 shots/s
  bullet speed                               467 px/s
  ticks from the over-run starting to dead   8
```

Eight ticks of an eighteen-tick window, at the longest gap the charge leaves, to
kill outright. The window is more than twice what it needs to be, which is the
right side to err on. The claim that the over-run is "the player's free hit" is
true and under-stated — it is a free kill. **Closed, and well.**

### 3.3 The charge is cut short by the level, not by the timer

The room guard is `room(e, dir) > 12`. The charge's own reach is
`DASH × chase = 0.55 × 150 = 83 px`. Twelve against eighty-three.

The three mice in `The Bedroom Floor` have patrol runs of **160, 180 and 80
pixels**. The third is narrower than one charge. With a stationary player:

```
  mouse  patrol   room at the coil   tell played   charge     outcome
    0     160 px      68 px          18 ticks      33 ticks   reaches you
    1     180 px      88 px          18 ticks      33 ticks   reaches you
    2      80 px      13 px          18 ticks       6 ticks   13px, stops at the bound
    2      80 px      13 px          18 ticks       6 ticks   never reaches you (110px gap)
```

So from the half of its run nearest a bound, the third mouse plays the whole
eighteen-tick tell for a six-tick, thirteen-pixel launch, then lies helpless for
eighteen. That is the failure the room test was added to prevent —
"gather(18) charge(1) spent(17) repeating, which teaches the player that the tell
means nothing" — scaled from one tick to six, which teaches very nearly the same
lesson.

**And the suite's own check is tuned exactly low enough to call it prevented.**
`oneTickDashes` counts a dash only when `i - lastDash <= 2`. Six is not two, so
the check reports `0 of N launching for a tick or less` and passes. It is
measuring whether the *specific* number the author saw has gone, not whether the
property holds. The property that holds is `room > 12`; the property the comment
claims is "a toy on a track that cannot reach you should go back to trotting".

This is not a must-change — the threshold is a tuning number against a mechanic
phase 5 owns, which is PASS3 §8's own argument for leaving the soldier's 21
alone. It is item 1 of §7.

### 3.4 Committing is the right call. "The opposite of the soldier" is not true

Committing is right, and the reason the comment gives is the correct reason: a
charge the mouse can abort is a charge the player cannot answer by moving. The
over-run exists, it is generous, and one enemy you outshoot and one you avoid is
a real difference in how the two feel to meet.

But the claim that it is "deliberately the opposite of the soldier, who re-aims
at the instant he fires" is false about re-aiming, and it is false in `game.js`,
`mouse.js` and the commit message all three. The two branches are the same rule:

```js
  // the mouse                              // the soldier
  if (e.gather > 0) {                       if (e.wind > 0) {
    e.dir = Math.sign(dx) || e.dir;           e.dir = Math.sign(dx) || e.dir;
    e.gather = down(e.gather, dt);            e.wind = down(e.wind, dt);
    if (e.gather <= 0) e.dash = DASH;         if (e.wind <= 0) fireAt(e, dx, dy, 165);
  }                                         }
```

Both re-aim on every tick of the tell, including the tick they commit on.
Measured — the player crosses behind each one at tick 8 of its tell:

```
  the mouse    dir through the coil   -1 -1 -1 -1 -1 -1 -1 1 1 1 1 1 1 1 1 1 1 1
               dir at launch           1          (it turned, then launched at you)
  the soldier  dir through the wind    -1 ... 1    (it turned, then fired at you)
```

What actually differs is what happens *after* commitment: the soldier's bullet
arrives in about three ticks, so committing costs him nothing you can use; the
mouse's body takes thirty-three, so committing is the whole of the counterplay.
That is a better sentence than the one in the file, it is the true one, and it is
the same genus of claim that PASS2 and PASS3 held rounds 2 and 3 on — a comment
telling the next author something the build refutes, under the project's own
rule that nothing goes in a comment that has not been measured. It is item 2 of
§7, not a must-change, because unlike `game.js:163` in round 3 it misdescribes a
mechanism rather than the player's counterplay.

---

## 4. The suite, attacked

The round's whole thesis is the instrument. So: what would `test-mouse.js` not
catch, and is it the kind of fault that previously shipped?

### 4.1 The wheel check still measures the atlas, not the eye — **unfixed**

The commit says plainly: the first drawing "read as a BUS … wheels drawn and then
painted over by the shell they were carrying. The wheel-rotation check passed the
whole time, because it measured the atlas and not the eye."

The *drawing* was fixed. **The check was not.** I rebuilt the regression — a
sheet identical to the shipped one except that the shell is painted over the
wheels to the axle — and ran the shipped check over it:

```
                              iron px/frame   distinct trot   distinct charge   verdict
  shipped                           35              4               4           PASSES
  shell painted over the wheels     13              4               4           PASSES
```

Sixty-three percent of the wheel gone and the check does not move. `shapeOf`
normalises against the iron's *own* bounding box, so occluding the wheels down to
stubs leaves four shapes that are still distinct from each other. The quantity
that changed is the one the check does not read: how much iron there is.

This is the fault that previously shipped — it shipped in this very character,
through several iterations, and it is the one the commit says "looking at it is
still the check that nothing replaces". That is honest, and it leaves the fault
able to recur silently. A floor on the iron pixel count (`>= 30`) would have
caught it and costs one line.

### 4.2 The all-pairs check has no translation term — **the method did not transfer**

PASS2's finding on the soldier's key was that an absolute-pixel check scores
translation as rotation and therefore cannot fail. The fix — normalise against
the subject's own bounding box, carry colour — was applied here to `shapeOf`
(the key, the wheels). It was **not** applied to the check the commit advertises
loudest: the all-pairs identical-frame check, which is raw `differ()` on absolute
pixels with a threshold of 12.

`lean` translates the entire toy. So:

```
  pair            raw differ   best 1px shift   residual after the shift
  trot1 / trot3      112            1 px             26
  gather2/gather3    115            1 px             26
  gather4/gather5    120            1 px             28
```

Those pairs are reported as 112–120 pixels apart. Most of that is the toy moving
sideways.

**Built as a counter-example.** A degenerate over-run — three identical drawings
with `lean` 0, 1, 2 — run through `test-mouse.js`'s own checks:

```
  the only check on `spent` is all-pairs > 12
  worst pair   dg1/dg2 at 117 pixels      -> PASSES THE WHOLE SUITE
```

The `spent` clip has exactly one check on it and that check is translation-blind.
One drawing slid along the floor is the soldier's round-1 march, which cost
PASS1 and PASS2 two rounds. `test-rusty.js` carries a distinct-outline check for
the march that would have caught it; `test-mouse.js` dropped it. That is an
instrument that got broader and shallower in the same commit.

**Credit where it is due.** The same check *does* catch the tone-swap fault the
commit says it caught. A degenerate charge — one body, four wheel positions, the
near and far wheels swapping — scores **8 pixels** and fails. The wheel check
alone would have passed it at 4 distinct iron shapes. So the all-pairs check is
genuinely load-bearing and genuinely earned its line in the commit message; it is
blind in one axis, not blunt.

### 4.3 Checks that cannot fail, or fail for the wrong quantity

```
  check                                        what it actually asserts
  'it goes where it was pointed'               dirs.size === 1 during the dash.
                                               No code in the dash branch assigns
                                               e.dir. It cannot fail today; it is a
                                               guard against a future edit, which is
                                               fine, but it is evidence of nothing now.
  'the haunches never come back down'          retreats === 0 && last > first.
                                               Passes 0,3,3,3,3,3 - a tell that is
                                               over in one frame. §3.1
  'it does not telegraph a charge it has
   no room to make'                            oneTickDashes with `<= 2`. Passes a
                                               6-tick launch. §3.3
  'the documented ranges are the ranges
   the poses use'                              ranges only. §4.5
```

And one inherited from `test-rusty.js`, which the commit message itself calls
worthless and then left in place:

```
  ok [tell] the wind-up lasts exactly as long as the clip that draws it
            — clip 21 ticks, WIND 21 ticks
```

That is the declared-against-declared comparison the commit correctly identifies
as the reason three reviews missed the 22-tick telegraph. The round added an
observed-ticks check in `test-mouse.js` and left the broken one where it was, so
the suite now carries both and the bad one still reads like a pass.

### 4.4 The death particles are claimed as closed and are not checked

The commit: "Its fallen, tipping and **particle** colours are the living toy's
own five now … and the suite reads them back off the real canvas so it cannot
reopen."

The suite reads `drawFallen('r', …)` and `drawTipping('r', …)`. It does not read
`TIN.r`, and no suite in the project references `TIN` at all. The four values are
currently right —

```
  #b3abc4 yes   #6f6882 yes   #d3cde0 yes   #241f2c yes   (all in Mouse.palette)
```

— so this is a claim that is true today and unguarded, not a bug. Two of the
three things the sentence names are checked; "so it cannot reopen" is true of
two-thirds of them.

### 4.5 The doc check reads ranges, and the words beside them are wrong

The parameter-table check is a good idea and it works for what it reads. What it
reads is `lo..hi`:

```js
  /^\s*\/\/\s+(t|crouch|hunch|tail|ear|lean|key)\s+(-?\d+)\.\.(-?\d+)/gm
```

The prose after the range is not compared with anything. And one line of that
prose is wrong:

```
  documented   //   key   0..1   the wind-up key's rotation, one full turn per unit
  the code     BOW[((R(t*8) % 8) + 8) % 8 % 4]      (the %8 is dead; it is R(t*8)%4)
  measured     key 0 -> BOW[0]   0.125 -> [1]   0.25 -> [2]   0.375 -> [3]
               key 0.5 -> BOW[0]  0.625 -> [1]   0.75 -> [2]   0.875 -> [3]
```

**Two** full turns per unit, documented as one. The wheel's identical comment
(`t 0..1 … one turn per unit`) is correct — `R(t*4)%4`. PASS3 §9 called deriving
documentation from the data "the strongest argument in this phase"; this is the
half of that argument the check does not reach, and the first comment written
under it is already wrong. It costs one word.

---

## 5. The engine findings, verified independently

### 5.1 The float tail, and the soldier's 22-tick telegraph — **CONFIRMED**

```
  value         unguarded ticks   guarded ticks   residue after the declared count
  WIND  21/60        22                21              4.86e-17
  GATHER 18/60       19                18              4.86e-17
  SPENT 18/60        19                18              4.86e-17
  Fx.hold 0.05        4                 3              6.94e-18
```

And in the running game, player pinned, soldier's patrol pinned, cooldown zeroed:

```
  ticks from e.wind going positive to the bullet existing    21
  ticks where e.wind > 0                                     21
  WIND, declared                                             21
```

The commit's "about 6e-17" is 4.86e-17 for the three enemy timers; the order is
right and the conclusion is exactly right. The rusty soldier's telegraph *was*
22 ticks and *is* 21. Three reviews, mine included until now, were comparing two
declarations. This is the best finding in the round.

Note it for the record: this is a 16ms gameplay change to a character PASS3
signed off. It is in the correct direction (the behaviour now matches the number
beside it) and it should be on the record rather than inside a comment.

### 5.2 `down()` is applied everywhere it should be, and correctly **not** applied once — **CONFIRMED, with a trap**

Applied to six: `e.hurt`, `e.gather`, `e.dash`, `e.spent`, `e.wind`, `e.fired`.

Remaining unguarded countdowns, and whether they matter:

```
  e.knock     0.05 = exactly 3 frames   MUST STAY UNGUARDED - see below
  e.cool      1.5 + random              not a whole frame count, not visible
  b.life / c.life / p.life              particle lifetimes, cosmetic
  player.cool / spread / invuln / grace not whole frame counts
  c.tilt  (game.js:1783)                already guarded, written longhand
```

**`e.knock` is the one to be careful about**, and the round was right to leave it
alone — but nothing says so, and it sits four lines above a guarded sibling.
`drawEnemy` reads it as `e.knock > 0 ? ±(e.knock > 0.0333 ? 2 : 1) : 0`:

```
  frames of knock-back offset the player sees
    as shipped (unguarded)      2, 1, 1   -> 3 frames, which is what 0.05 means
    if down() were applied      2, 1, 0   -> 2 frames
```

The third frame of the recoil *lives in the residue*. "Finishing the job" by
applying `down()` to `e.knock` would silently drop phase 2's two-frames-of-recoil
to two-thirds of its length with every check green. That is precisely the shape
of trap PASS3 §7 item 2 flagged for `fireAt`, and the twenty-line comment above
`down()` does not mention the exception. One sentence in that comment closes it.

`c.tilt` at `game.js:1783` carries the same guard written out by hand rather
than calling the new helper, so the file now has two spellings of one idea.
Cosmetic.

### 5.3 The death-seam check genuinely fails — **CONFIRMED, and it is the best check in the project**

I broke it two ways, live, against the real suite:

```
  baseline              ok   5 colours in the fallen and tipping drawings, 5 also in the living atlas
  one pixel drifted
  #b3abc4 -> #b4abc4    FAIL 6 colours, 5 of them also in the living atlas; orphans: #b4abc4
  the realistic case:
  the OLD corpse grey
  #b9b3c7 reintroduced  FAIL 6 colours, 5 of them also in the living atlas; orphans: #b9b3c7
  restored              ok   5 colours, 5 of them also in the living atlas
```

It fails on a one-bit drift in one pixel, it fails on the exact regression that
would occur if someone reverted the corpse, and it names the offending hex in
its own failure text. It reads the real canvas rather than the source. That is
the standard the rest of the suite should be held to — and §2.3's two-line check
is cheap by comparison with what this one does.

Its one limit is §4.4: it reads two of the three drawings the commit's sentence
names.

### 5.4 The showcase's query-vs-hash finding — **CONFIRMED**

`soldier.html#mouse` loads the mouse. The address bar then reads
`http://localhost:.../soldier#mouse` — the preview has dropped the `.html` and
would have dropped a query with it. Round 2's `?who=` did select the hero every
time in this environment, as claimed. All three characters load with no console
error, and the `TITLES` table removes the ternary that would have called the
mouse "the wind-up tin soldier".

---

## 6. IP and safety — checked explicitly, naming what I looked at

**What I looked at.** `mouse.js` in full: the palette comment, `PROFILE`,
`paint`, `key`, `wheel`, every one of the 17 living poses and the four clips. The
showcase at `soldier.html#mouse` at 1×, 2:1, 3× and 6×, both facings, and the
full contact sheet of all 17 frames. The mouse on the real floor at 1.6× (play
scale) and at 6×, across the trot, all eighteen ticks of the coil, the charge and
the over-run. `drawFallen('r')` and `drawTipping('r')` on the canvas. The
`TIN.r` particle ramp. And the diff's changes to `game.js`, `soldier.html` and
the rusty soldier's corpse blocks.

**Does it read as any trademarked mouse? No.** The silhouette is a pressed-tin
shell on two dark road wheels, a wire tail, a brass key between the shoulders,
one small stamped ear, one dark pixel of eye and one red pixel of nose. It has
no clothing, no gloves, no shoes, no waistcoat, no round black ears, no white
face, no oversized eyes, no three-fingered hands, and no hands at all. It stands
on wheels rather than feet, which is the single strongest difference from every
anthropomorphic cartoon mouse: it is a vehicle-bodied object, not a character
with a body. `mouse.js`'s own comment states the intent ("Not a cartoon mouse -
no gloves, no round black ears, no waistcoat") and the drawing keeps it. The
reference it does land on is the generic 1950s lithographed tin wind-up animal, a
form with no single owner.

**Nazi / SS resemblance — none, and nothing close.** The mouse wears nothing. No
uniform, no tunic, no cap, no peaked cap, no helmet, no collar, no armband, no
belt, no boots, no epaulettes. No insignia of any kind: no eagle, no runes, no
skull, no cross, no chevron, no numerals. The palette is grey-lilac tin, dark
iron, dull brass and one dab of dull red on the nose and inner ear — the red is
one pixel and two pixels respectively, is a printed detail on a toy animal, and
carries no shape. The rusty soldier was unchanged in this respect by this commit
and re-checked: still a rusted tin toy soldier with no insignia. **The line is
held.**

**Metal Slug / Toy Story — no contact.** Nothing added is a green plastic army
man, a cowboy doll, a spaceman, a piggy bank, a slinky dog, a potato-head, a
little green alien, a child, or a human of any kind. No Metal Slug character,
vehicle or name appears. The premise is untouched — nothing in this round says
anything about toys animating when people leave.

**The other constraints.** Art is still drawn in code: the mouse is 34 poses
baked into one offscreen atlas at load, and `drawEnemy` now issues a single
`Mouse.sheet.blit` where it used to issue two `ctx.ellipse` calls, an `arc` and a
stroked 1.5px line — the one character drawn with antialiasing is gone. No sprite
sheets, no image files, no libraries. Resolution untouched, no smoothing. `RUN`
is still `190` in `game.js`. No sound added. No enemies added — the mouse already
existed; it was re-drawn, not introduced. The level layout is unchanged and no
level 2–7 work appears.

---

## 7. What is left, ranked

Everything above the line is a thing I measured. The phase each belongs to is
marked.

1. **The room guard is 12px against an 83px charge.** The level's third mouse has
   an 80px patrol and plays the full eighteen-tick tell for a six-tick launch
   from half its run. The check that is supposed to prevent this uses a `<= 2`
   tick tolerance and reports it as prevented. The threshold belongs to balance,
   the check does not. §3.3. — **check: phase 3. threshold: phase 5.**
2. **"The opposite of the soldier" is not what the code does.** Both re-aim every
   tick of the tell and commit on the launch tick. Three places say otherwise:
   `game.js`'s `DASH` comment, `mouse.js`'s header, and the commit message. The
   true sentence is better and is about travel time. §3.4. — **phase 3.**
3. **The wheel check cannot see occlusion.** Add a floor on the iron pixel count.
   One line, and it closes the one fault this round admits shipping. §4.1. —
   **phase 3.**
4. **The all-pairs check has no translation term,** and `test-mouse.js` dropped
   the distinct-outline check `test-rusty.js` carries. A three-frame clip of one
   drawing slid 1px scores 117 and passes. §4.2. — **phase 3.**
5. **`key 0..1 … one full turn per unit`** is two turns. One word. §4.5. —
   **phase 3, and cheap enough to take with §8.**
6. **The `down()` comment does not mention `e.knock`,** whose third visible frame
   is in the residue. One sentence stops the next author "finishing the job".
   §5.2. — **phase 3.**
7. **`REST` is a second hand-maintained table one typed name from the
   characters.** It has no entry for the jack, so it falls back to the literal
   `'idle'` — the exact assumption round 4 removed, re-armed one character ahead.
   `Pose.Anim.set` throws on a missing clip, so a wrong entry is a crash, and no
   suite checks `REST` against any character's clips. The showcase already does
   this right with `CHAR.clipList[0].key`. §2.4. — **phase 3, before the jack.**
8. **The haunch check passes a tell that is over in one frame.** `0,3,3,3,3,3`
   satisfies it. §3.1, §4.3. — **phase 3.**
9. **`TIN.r` is claimed closed and is unchecked.** The values are right. §4.4. —
   **phase 3.**
10. **`test-rusty.js` still carries the declared-against-declared wind check**
    that the commit itself identifies as the reason the 22 ticks survived three
    reviews. §4.3. — **phase 3.**
11. **`tin.shade` is 6.6 luma from the floor's commonest colour.** Measured off a
    real frame: the floor's two commonest warm colours are `#8d5c38` (19152 px,
    luma 102.5) and `#b4784a` (6943 px, luma 132.7); `tin.shade` is `#6f6882` at
    luma 109.1, and 0.3 luma from the nearest warm colour in the frame. The
    contrast check reads `tin.body` only and reports a 43.5 gap. The ear — the
    one element `mouse.js` says exists to "read against the background rather
    than against the toy" — is drawn in `tin.shade`. The body's lit top row and
    its dark tail both separate properly, so this is one element and not the
    character. §4. — **phase 3 if the ear is to carry what the comment says it
    carries, phase 5 otherwise.**
12. **`fireAt` still mutates `e.anim` behind `e.anim && e.anim.clips.shoot`.**
    PASS3 §8 said this "should be the first thing round 4 reads". It was not
    read. The guard holds today only because `mkEnemy` gives the jack no `anim`
    at all, and `game.js:682` calls `fireAt` on the jack on every shot. It arms
    on the jack's first pose table. — **phase 3, round 5, first.**
13. `c.tilt` at `game.js:1783` guards by hand instead of calling `down()`. —
    **phase 4 or later.**
14. The `%8` in `BOW[((R(t*8) % 8) + 8) % 8 % 4]` is dead code. — **whenever.**

Items PASS3 parked on the rusty soldier (its §7 items 6–14) are all still parked
and all still right to park.

---

## 8. The two answers

### Can round 4 be signed off?

**No. The must-change list is one line and one check.**

1. **Put `a.advance(artDt);` back at the end of `rustyArt`** (`game.js:1374`).
   The rusty soldier has shown one frozen pose per clip since this commit: five
   of his twenty-one living poses reach the screen, his six-frame march is
   `march1`, and the four turning bow drawings PASS3 §2.1 measured and signed off
   are in the atlas and invisible. Verified both ways in §2.2 — the one line
   restores all six march poses. (§2.1, §2.2)

2. **Add a check that fails when it is missing.** Two lines in `test-rusty.js`,
   asserting that the march shows six distinct poses across 180 frames of the
   running game. It returns **1** against the current build and **6** with the
   line restored. Without it, 182 green checks say nothing about whether the
   atlas reaches the screen, and §2.5 shows the one check written to protect the
   march printing `march1 march1 march1` as a pass. (§2.3, §2.5)

I would take item 5 of §7 with these — the key's "one full turn per unit" is one
word and it is a comment the build refutes, which is the thing this phase has now
held two rounds on. I would not hold the round for it.

I am explicitly **not** asking for anything else. Not the room threshold, not the
translation term, not the ear's contrast. Those are §7 and they are a round of
their own or a phase of their own.

**Why this is a hold and not a note.** The round's stated purpose was to find out
whether three rounds on one soldier bought anything transferable. It bought a
great deal — the seam check, the observed-ticks discipline, the `down()` finding,
an honest commit message that names its own misses. It also silently undid the
character those three rounds were spent on, and the suite that was supposed to be
the proof of transfer did not notice, could not have noticed, and printed the
evidence as a pass. Signing that off would say the instrument is trusted at
exactly the moment it has been shown not to measure the thing that matters.

### Should round 5 be the jack-in-the-box, or does the mouse need another round?

**The jack, and it is not close — after the two edits above.**

The mouse does not need another round. Its telegraph is eighteen planted ticks
with a readable brake and a committed launch; its over-run is a genuine free kill
with more than double the window it needs; its silhouette is an explicit
per-column profile that reads as an animal at 1.6× on the real floor; its corpse
is checked against its own living atlas by the best check in this project; its
palette separates from the floor in the opposite direction from the soldier,
measured against a real frame. Everything I can still find on it — the room
threshold, the haunch plateau, the ear's shade, two wrong words in two comments —
is tuning against a mechanic phase 5 owns, or a sentence.

What is waiting is larger than any of that. The jack and the rescue toy are still
ad-hoc canvas calls with no palette, no pose table, no clips and no checks, and
`pose.js`'s two-bone solver and clip chaining are still untested by any
character. The jack's juddering lid and the rescue toy's slump-then-salute are
the round that finally answers round 1's claim that phase 1's system carries.

Three things to read before writing a line of it:

- **§7 item 12.** `fireAt` mutating `e.anim`, and `game.js:682` calling `fireAt`
  on the jack every time it shoots. PASS3 asked for this to be round 4's first
  read; it was not read, and the jack is the character it arms on.
- **§7 item 7.** `REST` has no entry for `'s'`. The cull will ask the jack's new
  clip table for `'idle'` and `Pose.Anim.set` throws. That is the same crash
  round 4 just fixed, waiting one character ahead, in the table that was added
  to fix it.
- **§2.** Whatever else round 5 does, it should not be possible for it to stop a
  finished character animating and still be green.

---

## 9. Verification of `26d4d03` — round 4b

Appended 9 December 2026. This verifies only the two items §8 held round 4 on,
plus a look at the §7 items 4b took along the way. Nothing else was
re-reviewed. **20 + 21 + 37 + 69 + 36 = 183/183**, three runs on a cold page.

### The missing line (§8.1) — **CLOSED**

`a.advance(artDt)` is back at the end of `rustyArt`, and the whole character
came back with it. Measured in the real loop, same 180-frame walk as §2.2, and
the telegraph re-measured as in §5.1:

```
                              round 4        round 4b
  distinct march drawings        1              6     (march1..march6)
  distinct wind drawings         1              7     (wind1..wind7)
  observed wind ticks           21             21     (and the bullet still at 21)
```

All twenty-one of his living poses reach the screen again, and the 21-tick
telegraph §5.1 confirmed is unchanged. The comment left at the fix is the right
record to leave.

### The check that fails without it (§8.2) — **CLOSED, and it took a second check with it**

The decisive test is the one PASS2 §4.2 set: does the instrument return a
failing number on the input that fooled it. I reconstructed `rustyArt` in the
page with the `a.advance` line stripped out — round 4 exactly — and ran the real
suite:

```
  with the line        21/21
  line removed again   19/21
      FAIL  and the drawing ADVANCES in the running game, not merely gets named
            — 1 distinct march drawings ... across 180 frames of the real loop
      FAIL  he winds himself up before every shot, in the running game
            — 21 frames of wind-up showing 1 of the 7 wind drawings
  restored             21/21
```

Two checks go red, not one. Counting the seven wind *drawings* instead of the
frames the clip is named on was the better half of this edit: it turns a check
that already existed into a second independent witness, at the cost of one
`Set`. §2.5's pair is properly closed — and the freeze check's comment is right
to say what it says. It genuinely cannot catch a globally frozen animation, it
still passes with the line removed, and writing that down rather than implying
otherwise is the correct handling of a check that asks a different question.

One thing to note, in the spirit of the thing this phase keeps catching. The new
check's detail string ends `(reproduced with a.advance removed: 1 and 2)`. The
first figure is the assertion and is invariably 1. The second is not a constant —
run the file's own loop twelve times with the line removed and it comes out 2
seven times, 3 four times and 4 once, because `e.cool = 1 + Math.random()`
decides whether he reaches `wind1` and `fire1` inside the 180 frames. With the
line in, the same figure ranges 9 to 17. It is a sample quoted as a measurement,
in a non-asserted string, so it costs nothing today — but it is the third round
running in which a number written beside a correct fix was not the number the
build produces, and the fix for it is "about 2 to 4" or nothing at all.

And one claim in the fix's own comment is wrong: it says "test-game.js has a
check now that plays the real frame and asserts each character's POSE changes".
The check is in `test-rusty.js` (20 → 21), `test-game.js` is unchanged at 69 and
contains no occurrence of `advance`, and the check drives one character rather
than each. That matters more than a filename, because it is the general check
being described as already built — see §10.1.

### The §7 items 4b took — spot-checked, all four good

```
  item 5  key comment  TWO full turns per unit, in mouse.js AND rusty.js. Right
                       to find the second one: I only measured the mouse.
  item 2  re-aim       game.js:720 now says "It is NOT 'the opposite of the
                       soldier'. Both of them re-aim..." - the sentence §3.4
                       asked for, in the place a reader meets it.
  item 7  REST         gone, replaced by `restClip(e)` asking the character for
                       its own first clip. Verified for all three: cull and
                       showcase agree ('idle', 'idle', 'trot'), and the jack's
                       missing `anim` is skipped by the existing guard. The two
                       places now use two different notions of "first clip"
                       (`Object.keys(clips)[0]` against `clipList[0].key`); they
                       agree today and would be one line to unify.
  item 6  e.knock      the exception is written into the `down()` comment, with
                       the reason. Closed.
  item 3  wheel floor  see §10.2.
```

---

## 10. The two questions

### 10.1 Is there a general version of the ADVANCES check worth having?

**Yes, and `game.js` already tells the next author it exists.** That alone is
reason enough to build it. The fault was never about the rusty soldier — it was
about a split function, and the jack and the rescue toy each arrive by the same
route.

The shape I would build is the weak form in `test-game.js`, the cross-character
suite, keeping the strong per-character form where it is: drive N frames of the
real loop and assert, for every enemy carrying an `anim`, that `anim.pose()`
takes more than one value. That is `>= 2` rather than `>= 6`, it needs no
knowledge of any character's clip table, and it extends to character four by
doing nothing. It would have caught round 4 on its first run.

**The trap to design around is a vacuous pass, and it is easy to fall into.**
The cull calls `anim.set(restClip(e), true)` — with `force` — on every off-screen
enemy, every tick. An enemy outside the camera is therefore reset to frame zero
and advanced one tick, forever, so its pose never changes and a naive generic
check reports a frozen animation for a perfectly healthy character. This is not
hypothetical: it is how my own first measurement in §2 came back `trot:trot1`
for the mouse, which animates correctly. So the check must pin the camera to
each character in turn and assert only over the frames that character was
actually drawn. A generic check that silently measures culled enemies would pass
forever, and a check that cannot fail is worse than no check — which is the
sentence at the top of `mouse.js`.

### 10.2 Does the pixel floor close the occlusion case, or just move the threshold?

**It closes the case, and it is still a proxy.** Both halves are true and the
second is the one worth acting on.

Re-run of §4.1 against 4b — the same rebaked sheet with the shell painted back
over the wheels to the axle:

```
                              leanest iron frame     assertion     verdict
  shipped                            35 px            >= 18        passes
  shell painted over the wheels      12 px            >= 18        FAILS
```

Round 4's check passed that input. This one fails it, and the comment's own
"buried it was 9, it is 35 now" matches what I measure. §4.1 is closed as a
regression.

What it does not do is measure the property. It measures how much iron survives,
not whether the wheel is drawn on top of the body, and there is a lot of room
between 35 and 18 — a redraw can lose roughly half the wheel and still pass.
Two ways a future character slides under it without trying: draw bigger wheels
and then occlude them, keeping the count up while the eye loses the rotation; or
let the occluding shell take an iron tone, where the pixels being counted are
not wheel at all.

The non-proxy version is as cheap and has no magic number in it. Bake a second
sheet through `Mouse.def.bake` with the body omitted, count the iron in that —
the wheel as drawn, un-occluded — and assert the real frame retains most of it.
That is a ratio against the subject's own drawing rather than an absolute, which
is exactly the move PASS2 forced onto the key check and this round forced onto
the parameter table: stop comparing a measurement against a number someone typed,
and compare it against the thing itself. It cannot be slid under by a redraw,
because a redraw moves both sides of it.

I would not hold anything for this. 18 is a real floor and it fails the real
regression; the ratio is a better version of a check that now works. Phase 3 if
it is written before the jack's wheels, otherwise whenever.

---

## 11. The two answers, after `26d4d03`

### Is round 4 signed off?

**Yes.** Both must-change items are closed and closed better than asked: the one
line is back with an accurate record of what happened beside it, and the check
that catches its absence is joined by a second one that catches it independently.
Verified by removing the line again and watching the suite go to 19/21.

Five of the fourteen items in §7 were taken as well, including the two comments
the build refuted and the `REST` table that would have crashed on the jack, and
one of them (`item 5`) was found to be wrong in a second file I had not
measured. What is left is in `QUALITY-PLAN` with the phase assigned, which is
where it belongs.

The sample quoted as a measurement in §9 and the wrong filename in the fix's
comment are both worth one line each when someone is next in those files.
Neither is worth a round, and I am not asking for one.

### Is round 5 the jack?

**Yes.** Nothing has changed in that answer except that it is now safe to start.
The rusty soldier animates, the mouse needs no further round, `restClip` asks
the character instead of a table so the jack's clip names cannot crash the cull,
and the one trap that still arms on the jack — `fireAt` mutating `e.anim` behind
`e.anim && e.anim.clips.shoot`, with `game.js:682` calling it on every jack shot
— is written down as the first thing round 5 reads. §7 item 12.

The two checks worth having before or alongside it are §10.1's generic ADVANCES
check, which the jack and the rescue toy each need and neither will get for free,
and §10.2's ratio in place of the pixel floor, if the jack's lid turns out to
have anything that can be drawn and then painted over.
