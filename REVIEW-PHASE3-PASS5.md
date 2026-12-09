# Phase 3, round 5 — the jack-in-the-box

`22cffc6`, "the jack's lid knocks before it opens". Reviewed 9 December 2026
against `REVIEW-PHASE3-PASS4.md` §7, §8 and §10, and against `QUALITY-PLAN.md`.

Everything numbered below came out of the running build at `localhost`, driving
`tick(dt)` → `draw()` → `afterDraw(dt, held)` by hand, compositing into a
separate canvas, reading pixels off the baked atlas and off the game canvas, and
rebuilding broken versions of the character to find out which checks can fail.
Where I quote a number it came from the build, not from a comment.

All six suites are green on a cold page, no console errors: **70 + 18 + 20 + 21
+ 37 + 36 = 202/202**, the count the commit claims. The showcase opens on all
four characters and `soldier.html#jack` lists all seven clips.

---

## 1. Verdict

**Round 5 cannot be signed off.** Four things, all of them cheap, three of them
in the same family and the fourth created by this round.

**The judder is a real tell and it is the best telegraph in the game.** At 3×
on the real shelf, the lid flapping up and down is a bigger, earlier, more
unmissable silhouette change than the soldier's rifle or the mouse's haunches.
I measured it the way PASS2 measured the soldier's wind-up (§3) and the window
it buys is enormous: the shot leaves 58 ticks after the first knock, and a
player who reacts instantly and runs covers 174px against a 200px fire range.
No complaints about the tell as a tell.

**What the round cannot keep is the three sentences it wraps around the tell.**

1. **"the lid still SHUT the whole time"** (`jack.js:11`, `game.js:744`,
   `QUALITY-PLAN` round-5 entry) is refuted by the drawing. The judder's lid
   values are 2, 0, 4, 1, 6, 3 out of 7. At `judder5` the lid stands at 64° of
   its 75° travel, taller than the twelve-row crate. §4 has the screenshot. The
   box does not read as shut during the tell; it reads as a box coming open,
   which is *better* as a tell and incompatible with the sentence.

2. **"the answer to this character is distance, not damage"** (`game.js:745`,
   `jack.js:12`, `test-jack.js:239`) is false at every distance I could
   measure. Thirty-two runs across seven trigger distances and four reaction
   delays: **holding the fire button killed the jack in all thirty-two**, and
   denied it its shot in more of them than running away did. §3.3. This is the
   same class of claim as round 4's "the opposite of the soldier", which the
   fourth review took apart, and it is wrong for a structural reason the round
   can fix if it wants the sentence to be true. §3.4.

3. **The check written to prove that mechanic never puts a bullet near the
   jack.** `test-jack.js:250` places the player at `player.y = j2.y`; the jack
   stands on a shelf two tiles above the floor, so the player falls, and from
   tick ~24 onward every bullet leaves at y=278 against a hitbox at y 236–260.
   Counting bullets that would have overlapped the jack if `sealed()` were
   ignored: **13 during `hide`, 0 during `judder`.** Delete `'judder'` from
   `sealed()` and `hpAt.judder === 3` still reports 3, because nothing was ever
   shot at it. §5.2.

**And there is one real behaviour bug, in the exact shape of the fault the
round is proud of catching.** A bullet landing in the last third of `drop`
leaves the `hurt` clip playing into `hide`, where `sealed()` is true. For two
to four frames the game draws `hurt2` — **lid 7, head out at rise 17, cap and
all** — on a jack that bullets skip, auto-aim ignores, and contact cannot
touch. Reproduced with real bullets, at the shipped 3 hp, with no field
touched. §5.1. The suite's flagship check cannot see it because it tests a
hard-coded list of seven pose names rather than asking the running game what it
draws while sealed.

The round also repainted the living jack and left its corpse in the old
palette, so the character this round is about changes material at the moment of
death: crate luma 32 → 110, head 185 → 214. §6. One screenshot.

**What is genuinely good here, and it is a lot.** The `over()` finding is real
and verified (§7.1). The generic ADVANCES check PASS4 asked for is correct,
avoids the cull trap, and goes red on either character (§5.5). The wheel ratio
is a better check than the floor it replaced. The cap-through-the-lid check is
real — I restored the bug and it fails with 19px per frame. The palette is
measured against a real frame and the measurement holds, including the two
overlaps the comment admits to (§6.1). `fireAt` is properly fixed. The IP and
safety constraints hold cleanly (§8).

**Must change: §9.** Four items, none larger than a few lines.

---

## 2. What the round did, verified

| claim | verdict |
|---|---|
| judder is 21 ticks, six poses | ✔ 21 ticks observed in the real loop, all six drawn |
| rise 21, drop 18, matching their clips | ✔ 21 and 18 observed |
| `over()` fixes a one-tick overrun | ✔ 21 × (1/60) is not `> 21/60`; `over` makes it true |
| `sealed()` replaces three scattered comparisons | ✔ `aimAt` 438, bullets 880, contact 941 |
| `fireAt` no longer guesses the clip | ✔ `fireClip` named in `mkEnemy` for `'t'` and `'s'` |
| the muzzle comes off the art | ✔ bullet spawns on `shoot1`'s mouth mark, 0px error |
| `restClip` gives the jack `'shut'` | ✔ PASS4 §7 item 7 stays closed |
| the ADVANCES check is per clip, not `>= 2` poses | ✔ and the weak form really is vacuous |
| the wheel check is a ratio against a bare bake | ✔ 100% shipped, fails the reversed draw order |
| the lid is shut through the judder | ✘ §4 |
| distance is the answer, not damage | ✘ §3.3 |
| a bullet cannot land during the tell | untested by the suite; true in the code, §5.2 |

---

## 3. The telegraph, measured

### 3.1 The clock

Driven by hand with the player on the floor below the shelf, one jack alive,
nothing else on screen:

```
  knock starts (state hide -> judder)                    tick  0
  judder ends, lid begins its full travel                tick 21
  rise ends, head out, e.cool = 0.25                     tick 42
  the shot leaves                                        tick 58
```

58 ticks, 0.97s. The last 16 of those are `e.cool`, which is **16 ticks and not
15** — `e.cool -= dt` at `game.js:759` is the down-counting float residue that
`down()` at `game.js:280` exists for, and it is the one new countdown this round
introduced. One tick; §10 item 7.

Player travel from a standstill, measured in the loop: 21 ticks → 67px, 46 →
136px, 52 → 155px, 58 → **174px**.

### 3.2 The trigger radius is 200, not 220

`game.js:750` reads `if (e.t > 1.6 && sees && Math.abs(dx) < 220)`. `sees`
(`game.js:735`) already requires `Math.abs(dx) < FIRE_RANGE`, and `FIRE_RANGE`
is 200. **The `< 220` can never be the binding term.** It is dead code, and it
reads as a deliberate wake-up radius wider than the fire radius, which does not
exist. The jack always wakes inside its own fire range.

### 3.3 Can a player who reads the tell get clear? Yes — and shooting is better

Thirty-two runs. Policy applied `delay` ticks after the first knock, from a
standing start at trigger distance `d`, player at 100 wind on the floor below
the shelf:

```
                 d=20     d=40     d=60     d=80    d=100    d=120    d=140
  RUN  delay  0  denied   denied   denied   denied   denied   denied   denied
  RUN  delay  6  SHOT     denied   denied   denied   denied   denied   denied
  RUN  delay 12  SHOT     SHOT     denied   denied   denied   denied   denied
  RUN  delay 18  SHOT     SHOT     SHOT     denied   denied   denied   denied

  FIRE delay  0  denied†  denied†  denied†  SHOT†    SHOT†    SHOT†    SHOT†
  FIRE delay  6  denied†  denied†  denied†  denied†  SHOT†    SHOT†    SHOT†
  FIRE delay 12  denied†  denied†  denied†  denied†  denied†  denied†  SHOT†
  FIRE delay 18  denied†  denied†  denied†  SHOT†    SHOT†    SHOT†    SHOT†
                                                         († the jack is dead)
```

Read the top half first: **backing off works.** At PASS2's "roughly human" 12
ticks it denies the shot from 60px out, and at 0 ticks everywhere. That is a
real window and it is wider than the soldier's. The comments that say the
telegraph buys distance are, for once, telling the truth — the one in
`game.js:181` that had to be rewritten three times for the soldier would be
correct if it were written about this toy.

Now read the bottom half. **The dagger is on every single cell.** Holding the
fire button killed the jack in all sixteen runs, at every distance and every
reaction delay, and denied it its shot in ten of them against the run's nine.
Standing still and shooting is never worse than running and is usually better,
because it also removes the enemy.

Doing nothing costs two hits — 50 of 100 wind — and the jack re-arms.

### 3.4 Why "distance, not damage" cannot be true as the code stands

The armour ends 37 ticks before the shot: `rise` is 21 and `e.cool` is 16, and
the jack is shootable for all of it. The player's cooldown is 9 ticks
(`game.js:458`), firing costs no wind, bullets fly at 470px/s, and `aimAt`
re-acquires the jack on the frame it unseals. Three hits therefore land inside
the window at any range the jack can trigger from. Measured kill times, fire
held from the first knock: tick 53 at d=0, 55 at 40, 60 at 80, 65 at 120 —
every one of them before or within a few ticks of tick 58.

Two further things make shooting free rather than merely possible. A bullet
that reaches a sealed jack is **not consumed** (`game.js:880` is `continue`,
not `b.life = 0`), so a player holding the trigger through the judder loses
nothing. And the player cannot even tell they are wasting bullets, because
nothing is drawn when one passes through: no spark, no deflect, no sound. The
one mechanic the character is built on has no feedback at all. (`Fx.spark`
already exists one branch below; phase 4 owns the sound.)

**What the armour does buy, and it is worth saying plainly.** The jack is the
only toy in the cast whose telegraph cannot be pre-empted. The soldier can be
killed while he is idle; the mouse can be killed mid-patrol; the jack cannot be
touched until it has shown you the knock. That is a genuine and distinct design
contribution, and it is not what any of the comments say. The honest sentence
is about a guaranteed telegraph, not about distance.

**Is "distance" a non-answer because the jack is stationary?** Partly, and in a
way that is worse than free. Backing off denies the shot and buys nothing else:
the jack sits in `up` for 2.4s firing every 0.75s at anything inside 200px,
drops for 18 ticks, then needs 1.6s of `hide` before it can knock again, so a
retreating player must come back and do it over. Getting *past* it inside one
telegraph needs roughly 400px of travel in 58 ticks against 174px available —
it cannot be done. So the character teaches "back away" and then requires
"shoot it", which is the gap between the comment and the game in one sentence.

If the sentence is the thing worth keeping, the lever is `e.cool`: at 0.25s it
hands the player three free shots. The jack also sits on a 5-tile shelf two
tiles up (`build-level.js:78, 82`), where a player on the floor can only reach
it through auto-aim — which `sealed()` already denies. Those two together are a
real design, and they belong to phase 5, not here.

---

## 4. The lid is not shut during the judder

The judder's lid values are `2, 0, 4, 1, 6, 3` (`jack.js:320-325`) against a
documented range of `0..7`, "SHUT AT 0" (`jack.js:118`). `jack.js:253` maps
them through `(lid/7) × 75°`, so judder5 is 64°, and `lh = 20 × sin 64° = 18`:
the lid's free edge stands eighteen rows above the hinge on a crate that is
twelve rows tall.

On the real shelf, at 3× — which is the top of the stated play range — the
tell is unmistakable, and so is the fact that the lid is open:

```
  t0  judder1   lid 2    a bar lifted off the top edge, full width
  t3  judder2   lid 0    flat
  t6  judder3   lid 4    about 45°, half the crate's height
  t10 judder4   lid 1    nearly flat
  t13 judder5   lid 6    about 64°, taller than the crate
  t17 judder6   lid 3    about 30°
  t23 rise1     lid 7    75°, the cap appears
```

There is a defence, and it is half of one: the crate's top face is drawn as a
solid plate (`jack.js:236`), so a raised lid never reveals an opening — the
player sees a bar hinged at the corner swinging over a closed top. That is why
the cap-leak check can be true at the same time. But the parameter is called
`lid`, it is documented as shut at 0, it is at 6 of 7 in the middle of the
tell, and the sentence the player would write after watching it is "the box is
opening", not "the box is shut". Three files say otherwise.

Two choices, and both are fine. Keep the drawing and fix the three sentences —
the tell is excellent and does not need the word "shut". Or keep the sentence
and cap the judder at lid 1–2 with the shake and the crank carrying the rest —
but note that `test-jack.js:181` structurally forbids it, because it demands
six *distinct* lid silhouettes and `lid` is an integer 0..7, so six distinct
values force at least one of them to 5 or more. That is a good accident and I
would not weaken it.

**Related, and visible in the same screenshots:** when open, the lid is a 2px
line. `jack.js:244` is right that the first version's untilted slab was "a
diving board", and the foreshortening is geometrically correct, but what is on
screen at 75° is a thin dark bar with no face to it — it reads as a handle or
an aerial rather than a lid. One pixel of thickness at the free edge, or the
lid's inner face drawn in `box.light`, would fix it. §10 item 12.

---

## 5. The suite, attacked

Eighteen checks. I rebuilt broken versions of the character and ran them.

### 5.1 The flagship check is a hard-coded list, and the game escapes it — **the bug**

`test-jack.js:107` iterates `['shut1', 'drop4'].concat(judder frames)`: seven
pose names the author believes are the ones the game can show while it is
sealed. It is a list, not a measurement. Asking the running game instead:

```
  drawn while sealed(e) is TRUE      shut1, judder1..judder6, hurt2 (lid 7, rise 17)
  drawn while it is VULNERABLE       rise1..5, up1..4, shoot1..3, hurt1, hurt2,
                                     drop1..3, drop4 (lid 0, rise 0)
```

**`hurt2` is drawn while sealed.** `jackArt` (`game.js:1564-1566`) lets the
flinch finish — correctly, being shot interrupts whatever was happening — but
the `hurt` clip is 10 ticks and `drop` is 18, so a hit in the last third of
`drop` carries `hurt1`/`hurt2` across into `hide`, where `sealed()` is true.
Reproduced in genuine play with real bullets, the jack at its shipped 3 hp, no
field written:

```
  shots held across drop ticks 4-8   hide/hurt2  sealed=true  lid 7  rise 17   x2 frames
  shots held across drop ticks 6-10  hide/hurt2  sealed=true  lid 7  rise 17   x4 frames
                                     then shut1, snapping from rise 17 to 0 in one frame
```

So for up to four frames the player is shown a wide-open box with a clown's
head and cap out of it, and the next bullet they fire passes straight through
it. It is the cap-through-the-lid fault inverted, it arrives by the same route
(a drawing that outlives the state it belongs to), and the check written for
that fault cannot see it because it reads seven names from a literal.

The fix is one line in `jackArt` — let `hide` and `judder` override the flinch,
the way `e.hurt` overrides everything else — and the check becomes the table
above: drive the loop, collect `anim.pose()` while `sealed(e)`, and assert the
set is a subset of the poses whose `lid` and `rise` are 0. That cannot be slid
under by a new state or a new clip.

**The mirror case, which can wait:** `drop4` and `shut1` are **pixel-identical**
(verified: 0 differing pixels of 1280), and `drop4` is on screen for the last
five or six ticks of `drop`, during which the jack is *not* sealed — walking
into it costs 25 wind and a bullet hits it. `game.js:1735` already carries the
lesson in the corpse's own comment: "It used to be the box with the lid SHUT,
which is the same picture as a live jack hiding — and a hiding jack is
invulnerable". The living character now does the thing the corpse was fixed for.

### 5.2 The armour check cannot fail — **the check**

`test-jack.js:248-264` is the check the character's whole design rests on. I
replicated its setup exactly and counted bullets that geometrically overlapped
the jack's hitbox, ignoring `sealed()`:

```
                      bullets that reached the jack
  state hide                      13
  state judder                     0
  state rise / up / drop           0*          (* consumed on impact, not countable this way)
```

Zero. The reason is `player.y = j2.y` on line 250: the jack stands on the shelf
at `[13, 62, 66]`, the player is dropped onto the floor two tiles below, and
from tick ~24 onward every bullet leaves at y=278 against a hitbox spanning y
236–260. The `hide` reading is real — those 13 bullets genuinely passed through
a sealed jack, which is why `hpAt.hide === 3` means something. The `judder`
reading is not: remove `'judder'` from `sealed()` and the check stays green.

And the assertion has an escape hatch written into it:

```js
hpAt.hide === 3 && (hpAt.judder === undefined || hpAt.judder === 3)
```

If the judder is never observed, that half passes. It is observed today, and
the detail line prints `3 through the judder`, which is exactly the shape PASS4
warned about in §10.1: a check that reports a pass for a measurement it did not
take.

Fix: `player.y = j2.y + j2.h - player.h` so the player stands on the shelf
beside it, drop the `undefined` clause, and assert that bullets were actually
delivered — the cheapest form is to require `hpAt.up < 3` *and* to count
non-consumed bullet overlaps during `hide`/`judder` and require more than zero.
The check then measures the armour instead of the geometry.

(`test-jack.js:206` has the same `player.y = jack.x`-style placement. It is
harmless there — that scenario only counts state ticks — but it is the same
line, and whoever fixes one should fix both.)

### 5.3 The checks that are real — verified by breaking the build

Each row is a reconstructed broken version, run through `test-jack.js`:

```
  reconstruction                                    result
  full-height cap at rise 0 (the shipped bug)       FAIL [shut] 19px leaked, every sealed pose
  judder lid frozen at 2, shakes kept               FAIL [tell] 4 distinct lid shapes of 6
  judder lid never moves, crate shakes only         FAIL [tell] x2, and 0px on frame one
  judder lid lifts 1px instead of 2/4/6             FAIL [tell] 4 of 6
  a pose uses lid 9                                 FAIL [doc] says 0..7, poses use 0..9
  crate back to #5c6ea8 (luma 110)                  FAIL [contrast] x2
  crate at luma ~59 (the wallpaper trap)            FAIL [contrast]
  judder clip made 22 ticks                         FAIL [play] ran 21 against a 22-tick drawing
  judder clip made 20 ticks                         FAIL [play] ran 21 against a 20-tick drawing
  Anim.advance no-opped for Jack only               FAIL [play] judder 1 of 6, rise 1 of 5, ...
                                              and   FAIL [anim] in test-game.js, same detail
```

Ten reconstructions, ten reds. The cap check, the lid-movement check, the doc
check, the contrast check, the tick check and the two advance checks are all
load-bearing, and the tick check catches the mismatch in **both** directions,
which is what makes it a measurement rather than a declaration. The contrast
check specifically fails the luma-59 crate that a screenshot had already
approved — the strongest thing in the suite.

### 5.4 The checks that cannot fail, or do not measure what they say

- **`[armour] a shut lid stops bullets`** — §5.2. The `judder` half is vacuous.
- **`[shut] NOTHING of the head, cap or spring shows above a shut lid`** — real
  for the seven poses it names, blind to the eighth the game actually draws.
  §5.1.
- **`[clips] no clip contains the same drawing twice`** — within-clip only, as
  the comment says. Across clips the atlas holds **four pixel-identical pairs**
  in 25 declared poses: `shut1 = drop4`, `rise3 = up2 = shoot3`. The second
  group is benign (continuity between adjacent clips) and I would leave it; the
  first is §5.1's mirror case. The detail line "25 frames, all distinct within
  their clip" is true and reads as more than it is.
- **`[play] every drawing of every clip actually reaches the screen`** — prints
  `shut 1, judder 6, rise 5, up 4, shoot 3, drop 4`. **No `hurt`.** Nothing
  shoots the jack in that scenario, so the clip that produces §5.1's leak is
  the one clip never seen on screen by any check. It is also excluded from
  `test-game.js`'s generic form for the same reason.
- **`[shut] a shut jack is visibly shorter than an open one`** — the comment is
  admirably honest that this one does *not* catch the cap bug (I confirmed: 17
  rows with the bug restored, still passing). Given that, it asserts very
  little: a 22-row gap against a bar of 12.
- **`[tell] it changes on the FIRST frame`** — `kick >= 20` and the shipped
  value is 94. A 1px lid lift scores enough to pass this on its own; it is the
  lid-shape check doing the work, not this one.
- **`[muzzle]`, `[palette]`, `[sheet]`** — correct and cheap. The muzzle one I
  verified independently against the live bullet: it spawns on `shoot1`'s mouth
  mark to the pixel after one tick of travel.

### 5.5 The generic ADVANCES check — PASS4 §10.1, delivered correctly

`test-game.js:384-451`. It avoids the cull trap exactly as §10.1 asked (camera
parked, frames counted only while on screen), and the commit's claim that the
weak `>= 2` form is vacuous is **true and important** — I confirmed that a
frozen character moving between four frozen clips reports four distinct poses.
Measuring per clip, over clips seen at least as long as they are declared, is
the right shape, and it goes red for either character.

Two notes, neither worth holding for. It still only requires `poses.size >= 2`
within a clip, so a six-frame clip showing two drawings passes — acknowledged
in the code as the weak form, and the rusty soldier and the jack both have
strong per-character forms. The mouse does not; it is the one character with no
on-screen distinct-drawing count anywhere. And `drawnFrames` is computed and
then `void`ed, which is dead.

---

## 6. The art, on the floor and magnified

### 6.1 The palette holds, and the comment's admissions are exactly right

Sampled from a real frame, the 48×36 neighbourhood the jack actually sits in
(it is on a shelf against wallpaper, not on the floor):

```
  wallpaper behind it    #413f5b  L 66.8      #53526b  L 85.1
  crate body             #172038  L 32.0      34.8 clear of the nearest
  crate light            #2d3b68  L 59.9      5.6 from the wallpaper's dark stripe
  crate lit              #495a97  L 91.9      5.8 from the wallpaper's light stripe
  contour                #0a0c14  L 12.3
```

`jack.js:83-86` says `light` and `lit` overlap the wallpaper's range and that
this is deliberate because they are the sparse lit edge of a dark mass. That is
precisely what I measure, and the mass itself is 34.8 luma clear. The check at
`test-jack.js:342` fails both the luma-110 and the luma-59 crates. **This is
the part of the round that learned the most and the claim I would most happily
sign.** (`jack.js:36` says 32.1 where the suite prints 32.0 — rounding, not an
error, but this project counts those.)

### 6.2 The corpse is still the pre-round-5 jack — **the thing a screenshot found**

`drawFallen` (`game.js:1731+`) and `drawTipping` (`game.js:1625-1634`) draw the
dead jack in `#5c6ea8`, `#44538a`, `#3c4a74`, `#8fa0d4`, `#c0533f`, `#d8d2e4`,
`#efe9f6`, `#9aa3b0`, `#2b2733`. **None of those nine is in `Jack.palette`.**
The round repainted the living character and left the corpse where it was, so:

```
  character        corpse colours   in that character's living palette
  rusty soldier         13                      0      (pre-existing, rounds 1-3)
  wind-up mouse          4 / 5                  4 / 5  (round 4 did this work)
  jack-in-the-box        9                      0      (round 5 made it worse)
```

On screen the jack dies by turning from a near-black navy crate with a warm
cream head into a bright mid-blue box with a cool lavender head. Crate 32.0 →
110.4 luma, head 184.8 → 213.9, and the material changes from the lithographed
tin the whole §6.1 argument is built on to the colour the comment at
`jack.js:74-75` names as the mistake it was correcting.

Nothing in the suite can see it: every palette and contrast check reads
`sheet.names`, and the corpse is hand-drawn `fillRect` in `game.js`. One
screenshot found it, which is the standard this round set for itself.

`game.js:1659-1661` still says "the corpse is the one picture of each toy in
this game that is drawn to the palette the hero was settled on. The living toys
still are not: that is phase 3's job." For the jack that is now exactly
backwards, and the sentence should go with the repaint.

### 6.3 The rest, looked at

The tell reads at play scale — §4's strip. The head reads as a toy clown at 12×
and at 3×: a nine-pixel cream ball, two dot eyes, a painted grin that opens
into a clear dark hole when it fires, a soft two-pointed red cap with cream
bobbles. `gape 0` and `gape 2` are genuinely different pictures, which is more
than the mouse's first ear managed.

The spring is better than dark steel but still reads as a grey staircase rather
than a coil; it is four or five pixels and I would not spend a round on it. The
crank is a brass cross hanging off the crate's side and it does turn through
four positions across the judder, as claimed. `e.dir` is never assigned for
`kind === 's'` anywhere in `game.js`, so the jack never turns to face the
player — the crank and the shot's lean are always on the same side. Cosmetic.

---

## 7. The engine findings, checked independently

### 7.1 `over()` and the float tail — **CONFIRMED**

```
  21 additions of 1/60        0.35      > 21/60 ?  false      over() ?  true
  18 additions of 1/60                  > 18/60 ?  false
```

The claim that all three timed states ran one tick long is sound, the fix is
the right shape, and the check that protects it counts ticks in the real loop.
This is the best thing the round contributes to the engine.

### 7.2 `down()` was not applied to the one new countdown — **new**

`game.js:759` is `e.cool -= dt` with `e.cool = 0.25`. Counted down by `-= dt`
that is **16** ticks; through `down()` it is 15. Measured in the running game:
16 ticks from `up` entry to the bullet. The round added `over()` with a comment
calling it "the same bug from the other end" and then introduced a fresh
instance of the original bug four lines above it. One tick, one word, but it is
the fault class this round exists to close, in the branch it exists to write.
(`game.js:861`, the rusty soldier's, is the same and is pre-existing.)

### 7.3 `fireAt` — **CONFIRMED FIXED**

PASS4 §7 item 12 is closed properly: the clip is named by the character
(`game.js:370`, `game.js:386`), the guard is `e.fireClip && e.anim &&
e.anim.clips[e.fireClip]`, and the jack's shot leaves from the pose that is on
screen. Verified: bullet at (1284, 235) against a `shoot1` mouth mark at (1289,
236), which is the spawn centred on the mark plus one tick of travel.

---

## 8. IP and safety — checked explicitly

Looked at the atlas at 12×, the head alone at 12×, the character in situ at 1×
and 3×, and all 25 poses.

- **No Nazi or SS resemblance.** The cap is a soft two-pointed jester cap in
  the printed-paint red ramp with cream bobbles and a flat band across the
  brow. There is no peak, no visor, no stiff crown, no skull, no eagle, no
  runes, no black-and-silver, no badge of any kind. The crate is plain dark
  blue tin with one printed band and a brass crank; there is no device, emblem
  or lettering on it in any pose. Nothing on this character reads as a uniform.
  **Holds.**
- **No Toy Story resemblance.** No cowboy, no spaceman, no potato-head, no
  piggy bank, no slinky, no aliens. A clown on a spring in a box is a generic
  toy archetype and resembles no Pixar character.
- **No Metal Slug resemblance.** No vehicle, no sprite, no name.
- The hero's enamel red stays the most saturated red on screen; the jack's cap
  uses the mouse's printed-paint ramp, which is duller, as `jack.js:98-101`
  says.

The painted grin at `gape 2` is an open dark-red oval and nothing more; at the
size it is drawn it cannot read as anything but a toy's mouth.

---

## 9. Must change

Four items. None is more than a few lines.

1. **The jack is drawn wide open while it is sealed.** A hit in the last third
   of `drop` carries `hurt1`/`hurt2` into `hide`, where bullets skip it,
   auto-aim ignores it and contact is free, for two to four frames — lid 7,
   head out at rise 17. Reproduced with real bullets at 3 hp. Fix `jackArt`
   (`game.js:1564`) so `hide` and `judder` take the clip back from the flinch.
   **And replace `test-jack.js:107`'s hard-coded seven-name list with a
   measurement of the running game**: collect `anim.pose()` while `sealed(e)`
   and assert every one of them has `lid === 0` and `rise === 0`. §5.1.

2. **The armour check cannot fail on the half the character is built on.**
   `test-jack.js:250` puts the player two tiles below the jack's hitbox; zero
   bullets reach it during the judder, and `hpAt.judder === 3` is reported
   anyway. Stand the player on the shelf, drop the `hpAt.judder === undefined`
   clause, and assert that bullets were actually delivered. §5.2.

3. **Two sentences the build refutes.** (a) "the lid still SHUT the whole time"
   — `jack.js:11`, `game.js:744`, and the round-5 entry in `QUALITY-PLAN`. The
   lid travels to 6 of 7 and stands taller than the crate in the middle of the
   tell. (b) "the answer to this character is distance, not damage" —
   `jack.js:12`, `game.js:745`, `test-jack.js:239`. Holding fire killed it in
   32 of 32 runs and denied the shot in more cases than running did. The true
   sentence is better than both and is about a telegraph that cannot be
   pre-empted: the jack is the only toy you are not allowed to kill before it
   has warned you. §3.3, §3.4, §4. This phase has now held two rounds for
   comments stating measured-sounding numbers that the build contradicts; this
   is the third.

4. **The dead jack is the old jack.** Nine corpse colours, none of them in
   `Jack.palette`; the crate jumps 78 luma and the head changes hue at the
   moment of death. The mouse's corpse was brought onto its living palette in
   round 4 and this one was not, so the character this round is about is the
   one that changes material when it dies. Repaint the `else` branches of
   `drawFallen` and `drawTipping`, and delete the sentence at `game.js:1659`
   that now says the opposite of what is true. §6.2.

I am explicitly not asking for anything in §10, and I would not hold the round
for any of it.

---

## 10. What is left, ranked

1. **`drop4` is pixel-identical to `shut1` and is not sealed.** Five or six
   frames in which a box that looks exactly like the safe one costs 25 wind on
   contact. The corpse's own comment at `game.js:1735` is about this fault in a
   different place. Either extend `sealed()` over the tail of `drop` or leave
   the lid one pixel ajar in `drop4`. — **phase 3 or phase 5.**
2. **The `hurt` clip's two drawings are never checked on screen** by any suite:
   nothing shoots the jack in the scenario that counts poses, and the generic
   form skips it for the same reason. It is also the clip in must-change 1. —
   **phase 3.**
3. **`e.cool -= dt` does not use `down()`** (`game.js:759`); the 0.25s cool is
   16 ticks. §7.2. — **phase 3, one word.**
4. **`Math.abs(dx) < 220` at `game.js:750` is dead code** — `sees` already caps
   at `FIRE_RANGE` 200. It reads as a wake-up radius wider than the fire radius
   and there is no such thing. Delete it, or make it real by moving it out of
   the `sees` conjunction, which is a difficulty change. — **phase 3 to delete,
   phase 5 to make real.**
5. **No feedback when a bullet passes through a sealed jack.** The round's
   central mechanic is invisible: no spark, no deflect, nothing. `Fx.spark` is
   one branch below. — **phase 3 for the spark, phase 4 for the sound.**
6. **The open lid is a 2px line with no face** and reads as a handle rather
   than a lid at 75°. One pixel of thickness at the free edge. §4. — **phase 3
   if the lid is to read as a lid, whenever otherwise.**
7. **`jack.js:127` attributes `round(t*8)%4` to "the soldier's key".** That
   expression is in `mouse.js:279` and `rusty.js:256`; `soldier.js` has no such
   line, and its key turns once. A reader checking the file named will conclude
   the comment is wrong. One word. — **whenever.**
8. **The mouse has no on-screen distinct-drawing check** of its own — the rusty
   soldier and the jack both do, and the generic form only requires two. —
   **phase 3.**
9. **`drawnFrames` in `test-game.js` is computed and `void`ed.** Dead. —
   **whenever.**
10. **`QUALITY-PLAN` still lists "the jack's juddering lid" as owed** by phase
    3 in the paragraph directly under the round-5 entry that delivers it. —
    **whenever.**
11. **`e.dir` is never set for the jack**, so it never turns to face the player.
    Cosmetic — the head is symmetrical and only the crank side moves. — **phase
    5.**
12. **`rise3 = up2 = shoot3` are pixel-identical** across clips. Benign and
    arguably good; recorded so the next reviewer does not rediscover it. —
    **no action.**
13. **`jack.js:36` says the crate is 32.1 luma; it is 32.0.** — **whenever.**

PASS4's §7 items that were not taken (the mouse's room guard, the all-pairs
translation term, the ear's shade, the `down()` comment's `e.knock` sentence,
`c.tilt`, the dead `%8`) are all still open and all still right to leave open.

---

## 11. The two answers

### Is round 5 signed off?

**No, and the reason is not the tell.**

The judder is the best telegraph this game has. It is twenty-one honest ticks
that count correctly in the running loop, it is readable at play scale on the
real shelf against a palette that was measured against a real frame and holds,
and the suite around it contains six or seven genuinely load-bearing checks —
ten reconstructions, ten reds. The `over()` finding, the per-clip ADVANCES
check and the wheel ratio are all better than what PASS4 asked for. The round
also did the thing it was told to do first, properly.

What holds it is the same thing that held round 4, in a different costume.
**The round's own best lesson is "an instrument that measures the atlas is not
measuring the game", and the check it wrote to carry that lesson is a list of
seven pose names typed by hand — so the game escapes it in four frames out of
every drop, drawing a wide-open box that cannot be shot.** The check protecting
the mechanic that makes the character a character puts no bullet anywhere near
it, and would stay green if the mechanic were deleted. And the two sentences
that say what the character *is* are both contradicted by the build: the lid is
not shut, and the answer is not distance. The project has now held two rounds
for exactly that, and the commit message for this one opens by saying so.

Four fixes, none of them large, and the fourth is a block of `fillRect` and a
sentence.

I want to be clear that I am not asking for a redesign. "Distance, not damage"
can be made true by one number (`e.cool`), and whether it *should* be belongs
to phase 5. What phase 3 owes is a comment that does not lie, and the honest
sentence available right now is a good one: this is the only toy in the cast
whose warning you are not allowed to skip.

### What should round 6 be?

**The wound-down rescue toy — the slump and the spring-up salute — and then the
hero's cheer, in that order, in one round if they fit.**

The rescue toy is the larger of the two and the last character in phase 3's
list. It is also the only one left that will exercise `pose.js`'s clip chaining
in anger: slump → wound → salute → idle is three handovers, and `then`/`next`
have been written about in `pose.js:529-541` for a whole phase without a
character using them. The hero's cheer is a short clip on a sheet that already
exists and should not need a round of its own.

Three things to read before writing a line of it, all of them paid for here:

- **§5.1.** The rescue toy will have a state the player is told is safe
  (wound-down, inert) and a state where it is not. The jack's lesson is that
  the set of drawings a state can show is not the set the author listed — it is
  whatever outlives its clip. Measure it, do not enumerate it.
- **§5.2.** Both of this round's live-game scenarios place the player with
  `player.y = <enemy>.y`. The rescue toy is at `[41, 10, 'R']`, on a shelf two
  tiles above the shelf below it. Any check that fires, touches or walks into
  it will miss by geometry unless the placement puts the player's feet on the
  same surface.
- **§6.2.** `drawFallen` and `drawTipping` are hand-drawn `fillRect` in
  `game.js` and no palette check in the project can see them. Two of the four
  characters are now painted twice, in two palettes, with the suite green.

And the sentence that should go in the round-6 commit before any of that: the
round that proves a character is finished is the round where somebody opens a
screenshot of it dying.

---

## 12. Verification of `e7ee238` — round 5b

Only the four must-change items, as asked. Driven by hand in the running build
on a cold page; every number below was taken independently of the suite's own
detail lines, and three of the four were re-run with my original PASS5 harness
rather than a new one.

**205/205, three times cold, no console errors.** `test-jack.js` is 21 checks.

### §9.1 The jack drawn open while sealed — **CLOSED, and closed better than asked**

The fix is the ordering in `jackArt` (`game.js:1597-1618`): the sealed states
take the clip back before the flinch is considered. Re-run of the exact
reproduction from §5.1, real bullets, shipped 3 hp, nothing written:

```
  shots held across drop ticks 4-8    hide/shut1 only
  shots held across drop ticks 6-10   hide/shut1 only
  e.hurt forced at drop tick 10 / 14 / 17 / 18   shut1 in every case
```

And my own generalised measurement, 2000 ticks with a plinking player:

```
  drawn while sealed()   shut1(lid 0) judder1(2) judder2(0) judder3(4)
                         judder4(1) judder5(6) judder6(3)   - all rise 0
```

Seven drawings, every one with the head inside. The matching vulnerable set no
longer contains anything that looks shut.

**The check is now a measurement and it is load-bearing.** I restored the
pre-5b ordering by replacing `jackArt` at runtime and both new `[shut]` checks
went red, naming the poses and the pixel counts:

```
  FAIL [shut] ... nothing out of the box to shoot at — head out while immune:
                  hurt2 (rise 17), hurt1 (rise 13)
  FAIL [shut] ... no head, cap or spring shows above the lid — hurt2: 96px; hurt1: 63px
```

Splitting it into a parameter check and a pixel check over the same observed
set is better than what I asked for: the parameter form names the fault in the
language of the pose table, and the pixel form catches a leak that does not use
`lid` or `rise` to leak. The invariant was also re-cut correctly — "the box is
still empty" rather than "the lid is down" — and the detail line says out loud
that the lid opens, which is the honest version of §4.

The `[play] the flinch reaches the screen too` check closes §10 item 2 in the
same stroke: `hurt` was the one clip no suite had ever seen drawn.

### §9.2 The armour check — **CLOSED**

`Math.max(j2.min, j2.x - 60)` puts the player at x 1240 on a shelf spanning
1240–1320, and the player's feet sit at y 260 against the jack's 260 for the
whole run — same surface, verified every 60 ticks. The clamp generalises
correctly: patrol bounds really are derived from the toy's own surface, so no
check needs to know the level.

Sampling before `tick()` rather than after is the right call and the reason
given is correct — a landed bullet is removed inside the tick.

Measured independently:

```
  bullets overlapping the jack while hiding     22
  bullets overlapping the jack during judder     6
  hp through both                                3
  hp if 'judder' were NOT sealed (counterfactual, same run)   -3
```

Those six arrivals are three jack-lifetimes of damage. Removing `'judder'` from
`sealed()` therefore takes `hpAt.judder === 3` red, which is exactly what §5.2
said the old check could not do. The `arrivals > 0` conjuncts close the
`undefined` escape hatch as well.

One cosmetic oddity, not a fault: `arrivals.up` is structurally 0, because an
unsealed bullet is consumed inside the tick and the sample is taken before it.
The detail line therefore reads "hp fell to 0 while up, after 0 bullets reached
it", which undercuts itself. The assertion (`hpAt.up < 3`) is sound; the
sentence wants a word.

### §9.3 The two sentences — **CLOSED**

`grep` across every `.js` and `.md` in the repo: "distance, not damage",
"distance rather than damage" and every form of "the lid is SHUT" survive only
inside retractions that describe what was wrong. No file asserts either any
more. The replacement — the jack is the only toy whose telegraph cannot be
pre-empted — is in `jack.js`, `game.js`'s `sealed`, `test-jack.js` and the
plan, and the lid motion was kept rather than shrunk to rescue a word, which is
the right choice.

Re-measured after the `down()` change, because the clock moved:

```
  judder 21   rise 21   cool 15 (was 16)   knock to shot 57 ticks
```

The grid is unchanged in shape. Holding fire still kills the jack in **32 of
32** runs across seven distances and four reaction delays, so the retraction is
still the true statement after the fix, not only before it.

### §9.4 The corpse — **CLOSED, and better than the mouse's**

Read off the real canvas rather than the source, independently of the suite:
10 colours across `drawFallen('s')` and `drawTipping('s')`, **all 10 in the
living atlas and all 10 in `Jack.palette`**, zero orphans. Writing them as
`J.box.body` rather than hex is the right move and is one better than round 4's
mouse — there is no second copy to drift.

I opened a screenshot of it dying, which was the standard. The dead jack is now
the same dark navy crate and warm cream head as the living one; the 78-luma
material change is gone.

### The §10 items taken — spot-checked

`e.cool` through `down()` is 15 ticks, measured. The dead `< 220` is gone with
a note saying why. `drop4` is lid 1 and now differs from `shut1` by **80
pixels** — more than "one pixel ajar", and better for it; the only remaining
pixel-identical poses are the benign `rise3 = up2 = shoot3`. `drawnFrames` is
gone. `32.1` is `32.0` in both places.

The spark on a sealed hit is genuinely visible at play scale — a spray of pale
yellow off the lid, readable in a 6× crop of the real canvas — and not
consuming the bullet is the right call. Two small things came with it, neither
worth a round:

- It passes three arguments to a four-argument `Fx.spark(x, y, nx, ny, …)`, so
  `ny` is `undefined`, `vy` is `NaN`, and `Fx.piece`'s `o.vy || 0` silently
  turns it into 0. Every particle leaves with no vertical component instead of
  fanning off the impact normal. It still draws — I counted pixels per frame
  against a correct call and they match — so this is an undefined argument
  surviving on a falsy default, not a broken effect.
- It uses raw `b.x, b.y` where the branch fifteen lines below deliberately
  clamps to the hitbox, for the reason written there. Measured: the spark lands
  at (1280, 234) against a hitbox at x 1282–1302, y 236–260 — just outside the
  tin, which is the fault that comment exists to describe.

**One §10 item was reported as taken and is still there.** Item 7 named
`jack.js`'s crank table: it still reads "The soldier's key samples
`round(t*8)%4` and so turns twice per unit" (`jack.js:145-146`). That
expression is in `mouse.js:279` and `rusty.js:256`; `soldier.js` contains zero
occurrences of it. Two other mis-attributions in the same file were fixed
(`jack.js:67`, `:112`); this is the one the item was about.

---

## 13. The two questions

### 13.1 Is "shoot it for 1500 ticks" as good as the sealed-set check gets?

**No — and the better version is cheaper, not more expensive. Lift the
invariant from frames to clips.**

The scenario is a trajectory. What produced the bug was not a frame, it was a
structural fact: `jackArt` could leave a clip running whose poses are not in
the sealed set. A trajectory can only ever tell you that *this* run did not
provoke it, and it is sampling a 9-tick player cooldown against a ~300-tick
jack cycle, so which hit phases it visits is an accident of two periods.

The set of clips a sealed state can have running is **finite, small and
enumerable**. So assert that instead:

> while `sealed(e)`, `anim.name` is one of `shut`, `judder`

That cannot be escaped by any timing, because it is about which strip is
playing rather than which frame of it. Then run the pixel and parameter checks
over `Jack.clips.shut ∪ Jack.clips.judder` **by enumeration** — exhaustive, not
observed — and keep the measured set purely as a cross-check that the
enumeration is complete (if the game ever draws a clip outside the two, the
clip assertion goes red and names it). That is strictly stronger than 1500
ticks and it is three lines shorter.

If you want the trajectory as well, the cheap way to make it adversarial is
**phase coverage, not duration**: run it five times with `player.cool`
pre-loaded to 0, 2, 4, 6, 8 ticks. Five runs of 300 ticks sample every
relationship between the player's cadence and the state boundaries for a
fraction of what 1500 ticks costs, and it is deterministic — a fuzzer's
coverage without a fuzzer's flakiness.

Two gaps worth knowing about in the current scenario, neither urgent. `js.hp =
999` means the jack never dies in it, so nothing reachable at or after death is
sampled. And holding `keys.fire` permanently means it never produces a *single*
shot landing at a chosen tick, which is what my §5.1 reproduction needed — it
works here because the trigger covers the drop window densely, but it is not a
method you can rely on for the next character.

### 13.2 Does the rusty soldier's corpse belong in round 6?

**Split it: generalise the check now, do the repaint after the rescue toy and
the cheer, not alongside them.**

The repaint should not ride into round 6. That round already carries two
characters — the rescue toy's slump→wind→salute, which is the first real
exercise of `pose.js`'s clip chaining and the thing most likely to find
something, plus the hero's cheer. Round 4 is the argument: the one thing that
round broke was the character it was not convened for.

It is also not the mechanical substitution the jack's was. The jack's corpse
was the same drawing in the wrong colours, so `J.box.body` was a rename. The
rusty soldier's thirteen are a genuinely different palette — `#c9a98f`,
`#9a6b4f` — and they may have been picked to read against the floor he lies on,
which §6.1 says is where he has the least contrast in the game. That is a
drawing decision that needs its own screenshot, not a find-and-replace.

**What should happen now, and it is five lines:** generalise `test-jack.js`'s
seam check across all three kinds — loop `['t','r','s']`, compare each corpse's
canvas colours against that character's own atlas. It goes red on the rusty
soldier immediately, and the debt stops being a sentence in a comment and
becomes a failing check with a name. Then do the repaint when the check is red
and a round has room: at the tail of round 6 if the rescue toy and the cheer
land early, otherwise as the small round that closes phase 3.

---

## 14. Does round 5 sign off?

**Yes.**

All four must-change items are closed, verified independently, and three of
them are closed better than I asked. The sealed-set check became two checks and
measures the game instead of a list. The armour check counts arrivals, which
makes it the first version of it that could ever have gone red — and the
counterfactual says those six judder arrivals would take the jack from 3 hp to
−3. The corpse is written against `Jack.palette` by reference rather than
copied, which removes the class of fault rather than this instance of it. And
the two sentences are not merely deleted but replaced with the measured one,
with the lid motion kept rather than shrunk to make a word true.

What is left is a mis-attributed comment, a three-argument call to a
four-argument function, a spark two pixels off the tin, and a detail line that
reads oddly. None of it is a round.

**Round 6 is the wound-down rescue toy and the hero's cheer**, in that order,
with the generalised corpse-seam check (§13.2) written early so the rusty
soldier's thirteen colours stop being a promise and start being red.
