# Phase 2 — fifth review: verification of round 5

This is not a fresh survey. Round 5 (`ead26bc`) was written against the fourth
review's list, and my job is to say whether the answer is real. I read
`REVIEW-PHASE2-PASS4.md` in full and the `7ef9077..ead26bc` diff before I
touched the game, then took every number below off the running page at
`ead26bc`.

**Both blockers are genuinely closed, and I closed them by measurement rather
than by reading the diff.** The shake reverses now — standing still, the
screen moves `+1, -2, -1, +2, +1, -1`, four changes of direction where round 4
gave `0, -1, 0, 0, 0, -1`; running, the screen moves **+2 on the third frozen
frame against a scroll that was carrying it -3 a frame**, which is the first
time in this phase the camera has done something it was not already going to
do. §1.1. And the topple is three drawn frames and the body no longer rises:
over a whole level, ten kills, `c.vy` was never negative on any frame, and the
corpse skids 9.3px along the boards instead of climbing six into the air.
§1.2.

**Of the other ten findings, six are closed, three are partial and one was
deferred by decision and is now written down**, which is exactly what the
fourth review asked for it. Nothing I found is worth a sixth round.

**Round 5 broke one small thing and traded away one small thing.** A landing
soft enough to sit near the shake's 1.5px floor now draws `0, -1, -1, 0` — no
reversal, a one-pixel maximum step, and a first frame with no displacement at
all — and it is the one case the new motion check does not cover. §2.1. And
the last of the three frozen frames of a kill now draws the *flat* corpse,
because the tipping countdown starts a frame earlier than the freeze does;
three tipping frames is right, but they are not the freeze's three frames, and
both the commit message and `QUALITY-PLAN.md` say they are. §2.2.

Three suites, run on the page, muted via `ts-muted`:

* `runFeelTests()` — **37/37, first act on a cold page**, and 37/37 on six
  further consecutive runs
* `runTests()` — **69/69**, three times
* `runArtTests()` — **36/36**, three times

Plus two full playthroughs driven through `frame()`'s real order with `draw()`
on every frame: **level cleared both times, 10 kills, 0 deaths, no
exceptions**, 894 frames each, identical.

---

## 0. How I measured, and what I could not do

The browser pane still pauses `requestAnimationFrame` when it is not the
visible tab, and this session has no window to show it in. I confirmed it
directly before trusting anything: a bare rAF chain ran **0 frames in 1000ms
of wall clock**, and `stats.time` advanced 0.000s over 1.5s. **So I have not
seen this game move at 60Hz either.** Every motion judgement below comes from
frames driven by hand in `frame()`'s exact order —

```js
artDt = dt;
if (Fx.held(dt)) artDt = 0; else update(dt);
for (const c of corpses) if (c.tilt > 0) c.tilt = Math.max(0, c.tilt - dt);
draw();
```

— installed through `(0,eval)` so the bare `artDt` assignment reaches game.js's
top-level lexical binding rather than creating a `window` property. I verified
the rig before using it: a bare `Fx.hold(0.05)` through it produced
`artDt = 0, 0, 0, 0.0167, 0.0167`, which is the three-frame freeze the game is
supposed to have.

**Two things about this round that a hand-driven rig gets wrong if you are not
careful, and both of them bit me.**

* `c.tilt` now ticks in `frame()`, *after* the held/update decision and
  *before* `draw()`. A loop that calls only `update()` and `draw()` never
  ticks it at all; a loop that starts measuring after the kill misses the
  tick that happens on the kill frame itself. The new suite check models the
  second of those — see §1.10.
* `kill()` runs at game.js:580, inside the bullet loop; `Fx.update(dt)` runs at
  game.js:654. **So one `dt` of decay is applied to a shake between the frame
  it is struck and the frame it is first drawn.** Reading `Fx.offset()`
  straight after `Fx.shake()` gives you a frame the player never sees. Every
  shake number in this review is the drawn one, and where the commit message
  and the suite disagree with me, this is why.

Four techniques: paint-area probes by colour census for "how much ink, of what
class"; frame-by-frame traces of `-round(cam.x) + sx` and `sy`, which is how
`draw()` composes the screen; dominant-colour row scans across the floor line
for the skirting seam; and isolated drawings blown up at 7-10x through a
throwaway overlay canvas, so the pixel art was looked at rather than described
from numbers. No files were modified and nothing was monkey-patched except a
counting wrapper on `Fx.flash` in §2.6, which was put back.

---

## 1. The fourth review's findings, one at a time

### 1.1 (B) "The shake never changes direction" — **CLOSED**

`offset()` is `R(sh.dx * sh.amp * (sh.t/sh.dur) * Math.cos((sh.dur - sh.t) * OMEGA))`,
`OMEGA = 2π·11`. Here is what the screen actually does, in screen pixels a
frame, look-ahead and shake added the way `draw()` adds them. `k=0` is the
frame the shot lands; `k=1,2,3` are the frozen frames.

```
standing still, a toy dies
  shake offset     +1   -1   -2    0   +1    0
  screen moves     +1   -2   -1   +2   +1   -1
  round 4 moved     0   -1    0    0    0   -1
```

Four changes of direction, maximum step two pixels — six screen pixels at 3x,
against a camera that is standing still. Round 4 delivered three pixels one at
a time, always the same way.

```
running right at RUN=190, a toy dies   (baseline scroll -3.2px/frame)
  k:               -1    0    1    2    3    4    5    6
  screen moves     -2   -2   -2   -1   +2   -2   -4   -3
                             └─ frozen ─┘
```

**The third frozen frame moves the screen +2 while the run is carrying it -3.**
That is a five-pixel departure from where the camera was going, fifteen at 3x,
and it is the property the fourth review said the phase could not close
without. Round 4's equivalent trace had no frame on which the screen reversed
at all.

Being hit is stronger still, and it is the same formula:

```
hurt (4px, 0.20s, knocked sideways)
  shake offset     +1   -2   -3    0   +2   +2    0   -1   -1
```

Three reversals, peak three pixels, steps of up to three.

**One correction to the commit message, which does not change the verdict.**
It says "the kill now reads 3, 1, -1, -2, 0, 1" and that "the first drawn frame
is the full amplitude". It is not. Because of the `kill()`/`Fx.update()`
ordering described in §0, one `dt` of decay lands before the first draw, and
the drawn sequence is the modelled one shifted by one frame:

```
                        asked   as the suite reads it      as drawn
  kill                    3     3  1 -1 -2  0  1        1 -1 -2  0  1
  hurt                    4     4  1 -2 -3  0  2  2     1 -2 -3  0  2  2
  hard landing          2.5     3  1 -1 -1  0           1 -1 -1  0
  soft landing          1.5     2  0 -1 -1  0           0 -1 -1  0
```

The drawn peak of a kill is **2px, not 3**. This is not a regression — round 4
had the same one-frame decay and the fourth review's own real-game trace
reflects it — but it means the amplitudes the suite certifies are one frame
ahead of the ones the player sees, and it is why the soft landing in §2.1 gets
away with failing the new check. The `cos` fix works because of the reversal,
not because of the amplitude, which is what the fourth review said all along.

### 1.2 (B) "The tipping drawing runs six frames and rises" — **CLOSED on both halves**

**The rise is gone, completely.** Over a full playthrough — ten kills, 894
frames, `draw()` on every one — `c.vy < 0` occurred on **zero frames**, and no
corpse ever ended below the boards. Traced on a single standing kill:

```
  k:          0     1     2     3     4   ...  19
  c.y       206   206   206   206   206       206      never moves
  c.vy        0     0     0     0     0         0
  c.x      1435  1435  1435  1435  1436.5    1444      9.0px of skid
  c.vx     92.4  92.4  92.4  92.4   77.6         0      slowing all the way
```

The body stays on the row it died on and travels along it. The commit says
"9px over eighteen frames, slowing the whole way"; measured, 9.0px over
sixteen. That is the fourth review's §3.2 second half and the third review's
§3.9, both closed.

**The duration is three drawn frames**, confirmed twice: directly on a traced
kill, and across a whole level, where ten kills produced exactly 30 frames
with `c.tilt > 0`. See §2.2 for the part that is still not quite what the
commit says.

### 1.3 "A strip of wallpaper opens under the skirting board" — **CLOSED**

Read off real frames, dominant colour of each row across the middle 400px of
the screen, at every vertical offset the shake can produce:

```
  sy        ... 296   297   298   299   300   301   302   303
   0          SKIRT SKIRT SKIRT SKIRT floor floor floor floor
  +1          SKIRT SKIRT SKIRT SKIRT SKIRT floor floor floor
  +2          SKIRT SKIRT SKIRT SKIRT SKIRT SKIRT floor floor
  +3          SKIRT SKIRT SKIRT SKIRT SKIRT SKIRT SKIRT floor
  +4          SKIRT SKIRT SKIRT SKIRT SKIRT SKIRT SKIRT SKIRT
  -1          SKIRT SKIRT SKIRT floor floor floor floor floor
  -3          SKIRT floor floor floor floor floor floor floor
  -5          floor floor floor floor floor floor floor floor
```

**There is no wallpaper row between the skirting and the floor at any offset
from -5 to +6.** The `13 + Math.max(0, -sy)` is doing the right job: when the
floor rises, the skirting is overdrawn downward and the floorboards, painted
later inside the translate, win the overlap. When the floor drops, wallpaper
appears *above* the skirting, which is the far wall being revealed and is the
point of holding it still.

### 1.4 "The mouse has no topple" — **CLOSED**

```
                 living        tipping        fallen
  silhouette     28 x 14       20 x 15        23 x 10
  ink               249            142            132
```

Was 12, 11, 11. The tipping drawing is now the tallest of the three and the
only diagonal one. Looked at at 7x it is a wedge nose-down into the boards
with the tail up, the back wheel clear of the floor and the key still on top —
a genuinely different silhouette from both neighbours, which is the whole job
of the middle frame of a death. The fourth review asked for 15 or 16 tall
against a flat 11; it got 15 against 10.

### 1.5 "The tipping drawings are half-empty" — **PARTIAL**

```
                 living fill   tipping fill   fallen fill
  rusty soldier     95%          36% -> 39%      59%
  wind-up mouse    105%          57% -> 44%      50%
  jack-in-the-box   91%          50% -> 50%      62%
```

The specific complaint is fixed and the general one is not. The soldier's
torso staircase was separated 6x5 and 5x3 blocks with a gap at every riser;
it is now three 7x5 and 6x5 blocks stepping 3 across and 3 down, so **the
steps overlap by four columns and two rows and the silhouette is continuous**.
At 7x it reads as one connected diagonal body with the cap clear of the head
and the rifle swinging out, not as loose debris. That was the fourth review's
actual prescription — "fill the interior angles... so the silhouette is
continuous" — and it was followed.

What did not change is the mass: 142 ink to 155, against 369 standing and 215
lying. He is still the thinnest picture in his own death, and the fill number
barely moved because a diagonal body cannot fill a square box. The mouse's
fill went *down*, from 57% to 44%, in exchange for the silhouette in §1.4 —
the right trade, but it means the new drawing is the emptiest tipping pose in
the game. The fourth review itself put these two drawings in "if round 5 has
room, and otherwise phase 3". They belong in phase 3.

### 1.6 "The muzzle flash is 2px off every shot, 5px off the first" — **CLOSED, and verified at the pixel**

The flash is no longer placed in `shoot()`. `shoot()` sets `player.flashReq`
and `drawPlayer` places it, off the same `pose` and `shove` it is about to
blit. The suite's checks now compute the same expression, which makes them
agree with the code by construction — so I measured it a different way: render
**only the player's sprite** on black, then find the nearest lit sprite pixel
to the flash's spawn point.

```
                            pose       flash at    nearest sprite ink   distance
  running, firing         runAim8      269,283          269,283           0.0px
  standing, 2nd shot      aim          337,283          337,283           0.0px
  standing, 3rd shot      aim          337,283          337,283           0.0px
  standing, FIRST shot    lift1        330,271          330,273           2.0px
```

Zero on every ordinary shot. The first shot of a standing burst — the case the
fourth review measured at **6.57px** and described as "hanging in empty air up
and to the right" — is now 2px from the barrel of the half-raised rifle, which
at 7x reads as a flash on the muzzle. I looked at it.

And it cannot silently stop happening: over a full playthrough, **87 shots
produced 87 flashes**, fired from 18 distinct poses including `fall1`,
`fall2`, `rise1`, `land3` and `swing2`. The `if (m)` guard in `drawPlayer`
never dropped one.

### 1.7 "The camera retract is a whip with a velocity cliff" — **PARTIAL**

`LOOK_MAX` is gone and `LOOK_BACK` went 11 to 7.5. Measured from a settled
59.1px lead, pressing left:

```
  cam.look   59.1  44.2  31.2  19.8   9.8   1.1  -6.6  -8.7 -10.7 -12.7
  per frame        -14.9 -13.0 -11.4 -10.0  -8.7  -7.7  -2.1  -2.0  -2.0
  screen px         18.1  16.2  14.6  13.2  11.9  10.9   5.3   5.2   5.2
  round 4's         13    14    13    13    13    13     6     5     5
```

**The linearity is gone and the retract decelerates**, which is what was asked
for. Two things are not fixed.

The first frame now moves 15 world pixels of lead where the clamp held it to
10 — **45 screen pixels at 3x against the clamp's 30**. The fourth review's
prescription was explicit that the ease should "start no faster than the clamp
does"; this starts half again as fast. And **the velocity corner survives**:
the moment `cam.look` crosses zero, `wrongWay` goes false and the rate changes
from `LOOK_BACK` to `LOOK_EASE` in one frame, dropping the step from -7.7 to
-2.1. It is a smaller corner in a better place than round 4's, but it is the
same discontinuity, and `LOOK_BACK ≈ 5` would have given the 12, 9, 7, 5, 4, 3
profile that was actually described.

### 1.8 "The living toy's hit flash is eight frames" — **CLOSED**

`e.hurt` 0.12 → 0.065. Measured on a real hit: the toy is lit for **4 frames**,
not 8. The fourth review asked for "three or four frames. It is one number."
It is one number. The look of the flash — white on the highlight bands — was
not asked to change and did not.

### 1.9 "The shed key does not read on the rusty soldier" — **CLOSED**

The key is a 6x1 stem with a 3x3 bow and a **1px hole of `#3a3026` punched
through the bow**. Rendered over the rusty soldier's three tins and over
wallpaper at 9x, the hole gives it an interior edge that no chip of tin has,
and it separates on all four grounds including `#c9a98f`, the one it was
within seven units of luminance of. This is the right answer: the fourth
review said "luminance is not the problem; hue is", and rather than fight the
warm palette the round added a feature no tin chip can have. Measured in the
burst, the mechanism class went from 18% of the ink to **20%** for the extra
pixels.

### 1.10 "Nothing in the suite measures the shake's motion" — **PARTIAL**

Three checks went in and two were rebuilt, and they are the right three. The
muzzle checks now `draw()` before reading, and measure the rifle as blitted —
that is a real repair and it is why §1.6 could be closed. The motion check
asserts a sign change and a 2px frame-to-frame step. The duration check
asserts tipping frames against frozen frames.

Three gaps, in order of how much they matter.

**The shake checks read `Fx.offset()` one frame before the player sees it.**
Both the amplitude check and the new motion check sample the offset
immediately after `Fx.shake()`, which is the frame §0 shows is never drawn.
Run the same judgement on the drawn sequence:

```
                     suite's way              as drawn            covered?
  hard landing   3 1 -1 -1   flip ✓ step 2   1 -1 -1 0  flip ✓ step 2   yes
  kill           3 1 -1 -2   flip ✓ step 2   1 -1 -2 0  flip ✓ step 2   yes
  hurt           4 1 -2 -3   flip ✓ step 3   1 -2 -3 0  flip ✓ step 3   yes
  soft landing   2 0 -1 -1   flip ✓ step 2   0 -1 -1 0  flip ✗ step 1   NO
```

The three cases the check covers pass either way. **The one case it does not
cover is the one that fails as drawn** — see §2.1.

**The duration check does not model the kill frame.** It runs its kill with a
bare `update()` loop and begins counting afterwards, so it never ticks
`c.tilt` on the frame the corpse is created, which `frame()` does. It arrives
at 3 against 3, which is the right answer for the wrong reason, and it is
structurally blind to the one-frame offset in §2.2.

**The countdown is not guarded against a jittery `dt`.** `held()` carries an
explicit `1e-9` epsilon with a comment explaining that `0.05` minus three
sixtieths is `1.7e-17`, not zero. `c.tilt` has no such guard, and three frames
is exactly that floating-point residue:

```
  dt            tipping frames   frozen frames
  1/60 exactly        3                3
  0.0167              2                3
  0.0168              2                3
  0.0160              4                4
```

At a real 59.9Hz or 60.1Hz the tipping drawing is two frames or four. The
suite only ever drives `dt = 1/60`.

### 1.11 "The player's own death has no escalation" — **deferred by decision, and now written down**

Still true, and I measured it rather than assuming: losing the last 25 wind
produces `Fx.shake` trace `+1, -2, -3, 0, +2, +2`, six particles and one hold —
byte for byte the same event as losing a quarter of it. The fourth review
explicitly did not ask for it in round 5; it asked that it "should be written
down before the phase closes rather than discovered in phase 4". It is now in
`QUALITY-PLAN.md` under "Two things phase 2 leaves open on purpose", with the
reasoning. That is the ask, met. I am not reopening it.

### 1.12 "The player's bullet is an undrawn yellow brick" — **CLOSED**

A 3x1 `#8a6a2e` trail behind, the 5x3 `#ffd36e` body, a 1x1 `#fff6d0` hot tip
at the front. Looked at at 24x, it reads as a shot travelling rather than a
rectangle sliding. The hitbox is unchanged and the trail is drawn outside it.

---

## 2. What round 5 broke

I went looking for this harder than for anything else, because five rounds of
changes on top of each other is how a game acquires a feel nobody chose. Most
of what I expected to find is not there. What is:

### 2.1 The soft landing lost its shake and did not gain a reversal

`amp = player.fellVy / 260`, floored at 1.5 and capped at 2.5. For amplitudes
below about 1.7 — a drop of a shelf or two, `fellVy` under ~440 — the drawn
sequence is:

```
  amp 1.5   drawn   0  -1  -1   0        no reversal, 1px maximum step
  round 4   drawn   2   2   1   1  0     no reversal, 1px maximum step, 2px peak
```

Round 4's small landing did not reverse either, so this is not a loss of the
property the round was about — but it **was** two pixels of displacement and
is now one, and **its first drawn frame has no displacement at all**. On the
commonest landing (`fellVy ≈ 600`, amp 2.3) the drawn trace is `1, -1, -1, 0`:
one reversal, one 2px step, which is fine. So the damage is confined to the
small drop, and the new motion check is the one check in the suite that would
have caught it and the one case it excludes. Small, and it is a number.

### 2.2 The last frozen frame of a kill now draws the flat corpse

`c.tilt` ticks in `frame()`, before `draw()`, on *every* frame including the
one the corpse is created on. The hold is taken during that same `update()`,
so `held()` does not start returning true until the next frame. The two
countdowns are therefore offset by one:

```
  k:            0        1        2        3        4
  held        no       YES      YES      YES      no
  drawing     TIP      TIP      TIP      FLAT     flat
  shake        +1       -1       -2        0       +1
              ^kill    └──── the freeze ────┘
```

Three tipping frames, which is right and which the commit claims. But they are
**not the freeze's three frames** — the toy snaps flat on the third frozen
frame, so the drawing changes while the world is stopped. Both the commit
message ("the drawing and the freeze are the same three frames by
construction") and `QUALITY-PLAN.md` describe something the code does not do,
which is the exact complaint the fourth review made of round 4's commit, in a
smaller size. Starting the tipping on the frame the shot lands is defensible
and may even be the better choice; claiming it is the freeze's three frames is
not.

### 2.3 The camera retract's first frame is faster than the clamp it replaced

§1.7. 15 world pixels against the clamp's 10. The thing the clamp was put in
to stop now happens 50% harder on its first frame, in exchange for a profile
that eases.

### 2.4 `QUALITY-PLAN.md`'s phase-4 note quotes a sequence that is not drawn

The new note for the composer says "it is a decaying cosine now and they come
out at 3, 1, -2 pixels". The three frozen frames are **-1, -2, 0**, for the
reason in §0. The paragraph's conclusion — that the picture inside the freeze
moves, and that the slot can carry an impact rather than a sustain — is
correct and is the part that matters. The numbers in it are the modelled ones.

### 2.5 The bounce branch is now unreachable on this level

`if (c.bounce > 0 && c.vy > 70)` fires only for a body killed over a drop. In
two full playthroughs, across twenty kills, **it never fired once** — every toy
on this level dies standing on something. That is the right behaviour and the
right guard; it is worth knowing that the branch is dead code here, so nobody
tunes it by eye.

### 2.6 What I checked and found clean

* **The kill's ink ratio survived.** Measured by colour census on the frozen
  frame of a rusty soldier: dust 23%, tin 57%, mechanism 20% — against the
  fourth review's 23 / 59 / 18 on round 4. The bigger key moved mechanism up
  two points and nothing else shifted. The round's best previous work is
  intact.
* **The flash cannot be dropped.** 87 shots, 87 flashes, 18 poses. §1.6.
* **No corpse escapes.** Zero frames with `c.vy < 0`, zero bodies below the
  boards, across two cleared levels, despite `vx` going 70 to 110.
* **The hit-stop rig is unchanged.** `Fx.hold(0.05)` still yields exactly three
  frames with `artDt = 0`, and the soldier holds one pose across them.
* **The suite's old blocker stays closed.** Seven consecutive `runFeelTests()`
  runs, the first of them the first thing to touch the canvas on a cold page:
  37/37 every time. The third review's failure returned on the eighth warm-up
  read; this check cannot have it, and I could not provoke it.
* **The level still clears.** Twice, through the real `frame()` order with
  `draw()` on every frame, identical both times, no exceptions.

---

## 3. What is left, ranked

Ranked by what it costs the player. **Nothing here is a blocker.**

| # | the finding | size | phase |
|---|---|---|---|
| 3.1 | the soldier's and the mouse's tipping drawings carry a third to a half of their own mass (§1.5) | two drawings | **3** |
| 3.2 | the suite's shake checks read a frame that is never drawn, and the one landing that fails as drawn is the one case they exclude (§1.10, §2.1) | one line in two checks, one case added | 2 or 3 |
| 3.3 | the tipping drawing's length is two, three or four frames depending on `dt`, because the countdown has no epsilon guard where `held()` has one (§1.10) | one constant | 3 |
| 3.4 | the third frozen frame of a kill draws the flat corpse, and two documents say otherwise (§2.2) | a comment, or one line | 3 |
| 3.5 | the corpse's own flash turns 34% of the soldier's tipping drawing pure white for all three frozen frames — the thinnest picture in the sequence is also the one most of which is white | one number | 3 |
| 3.6 | the camera retract starts 50% faster than the clamp it replaced and keeps its corner at the zero crossing (§1.7) | one constant | 2 or 3 |
| 3.7 | `QUALITY-PLAN.md`'s phase-4 note quotes the modelled shake, not the drawn one (§2.4) | three numbers | 4 brief |

3.5 is the one I had not expected and did not see in any previous review.
Measured on the isolated drawings: with `flash` on, the soldier's tipping pose
is 52 pure-white pixels of 155, the mouse's 36 of 142, the jack's 40 of 238.
It is highlights-only, as round 4's comment claims — it is not the white
silhouette that was removed — but on the soldier the highlights are the top two
rows of each of three stacked blocks, which is most of what you can see of a
body going over. It is the same observation the fourth review made about the
living toy's "white tape", applied to the frames hit-stop exists to show. It
reads as a struck toy, not as markings, because the bands are on a diagonal
rather than aligned with the body — but it is a third of the picture, and it
belongs with the pose work.

---

## 4. The suites

```
runFeelTests()  37/37   cold, first on the page, then six more
runTests()      69/69   three times
runArtTests()   36/36   three times
```

The three new checks are the three the fourth review asked for, and the two
rebuilt ones repair a real blindness. `[muzzle]` now calls `draw()` and
measures the blit, which is why a two-pixel error that sat under 34 green
checks is now a zero. That is the right lesson learned and it is worth saying
plainly.

What they still do not cover, in the order I would add it:

* **The drawn frame, for the shake.** §1.10. One `Fx.update(1/60)` between the
  `shake()` and the first `offset()` would make all four shake checks measure
  what the screen does, and would fail the 1.5px landing honestly.
* **The 1.5px landing.** One entry in an existing array.
* **The kill frame, in the duration check.** Drive the kill through the same
  three lines the check already uses for the frames after it.
* **A `dt` other than 1/60.** Every timing check in the suite assumes an exact
  sixtieth. Two of them are a floating-point residue away from a different
  answer.
* **Ink, still.** Asked for by the third and fourth reviews and still true: the
  dust/tin/mechanism ratio is the best design decision in this phase and
  nothing asserts it. Every number in §2.6 had to be taken by hand.
* **The skirting seam.** §1.3 is closed by construction now, but a check that
  no row between the skirting and the floor changes class under a shake would
  keep it closed.

---

## 5. Where I think the fourth review was right, and one place it was not

It was right about both blockers, right about the prescription for the shake
(the reversal, not the amplitude, is what makes a shake read), right that the
mouse pitches rather than topples, and right that the first shot of a standing
burst looked broken. All four were reproduced on round 4 and all four are
fixed.

Where it was slightly wrong: **the fill percentage is the wrong instrument for
a tipping drawing.** A body drawn on a diagonal inside a square declared box
cannot reach the fill of a body drawn upright inside a tight one, and chasing
the number would mean fattening the pose rather than connecting it. Round 5
connected it — the soldier's staircase is continuous now — and the fill moved
three points. The right measurement is the one the fourth review actually
described in prose ("a staircase needs its risers filled in"), and by that
measurement the soldier is fixed and the mass is a separate, smaller question.

---

## 6. Verdict

**Yes. Fahad can sign phase 2 off on `ead26bc`.**

Both blockers are closed, and closed on their substance rather than their
symptom. The shake reverses: four direction changes standing still, and a
+2 against a -3 scroll on the third frozen frame of a running kill, which is
the first frame in this phase on which the screen has done something it was
not already doing. The topple is three drawn frames and the body goes along
the boards instead of into the air — zero frames of `c.vy < 0` across a whole
level, against six pixels of climb in round 4. Of the fourth review's other
ten findings, six are closed, three are partial in ways that are art or test
hygiene rather than feel, and the tenth was deferred by decision and is now
written into `QUALITY-PLAN.md`, which is precisely what was asked of it.

Round 5 also did the thing I most wanted to see and could not have demanded:
it fixed the *instrument*. The muzzle checks measure the drawn frame now, and
the two-pixel error that lived under 34 green checks died with them. That is a
better suite than the one the fourth review praised, for the second round
running.

**Three reservations, and the phase each belongs to.**

1. **Two tipping drawings are thin, and a third of one of them is white**
   (§1.5, §3.5). The soldier's staircase is continuous and reads; it still
   carries 155 ink against 369 standing, and 52 of that 155 goes pure white on
   all three frozen frames. The mouse's new topple is the right silhouette and
   the emptiest picture in the game. **These are phase 3** — they are pose and
   palette work on toys that phase 3 exists to redraw, and `QUALITY-PLAN.md`
   already says the living toys have not been brought to the hero's palette.
   Do not spend a round of phase 2 on them.
2. **The suite measures a frame the player never sees, for the shake** (§1.10,
   §2.1). Every shake check samples the offset one frame before the decay that
   `update()` applies, and the only landing that fails as drawn is the only
   case the motion check omits. **This is phase 2's own hygiene** and it is
   about four lines, but it is not worth holding the phase: it protects
   against a future regression rather than fixing a present one, and it can
   ride along with the first change anyone makes to `fx.js`.
3. **Two documents describe behaviour the code does not have** (§2.2, §2.4) —
   the freeze's three frames are not the tipping drawing's three frames, and
   the phase-4 note quotes `3, 1, -2` where the drawn frames are `-1, -2, 0`.
   **The first is phase 3's to tidy** when the corpse poses are touched; **the
   second belongs in the phase-4 brief now**, because a composer will read it,
   and it is three numbers in a paragraph whose argument is right.

The camera retract (§1.7) is the one place I would have tuned differently —
`LOOK_BACK = 5` rather than 7.5 would have given the profile the fourth review
described, and would have kept the first frame no faster than the clamp. It is
one constant, it is not a regression in feel so much as an overshoot of the
prescription, and it is not worth a round on its own. If anyone touches
`game.js` again before phase 3, change it then.

**What I would not reopen.** Squash and stretch, the player's death having no
escalation, and the living toys' ad-hoc drawing are all settled and recorded.
`RUN = 190`, the resolution and the controls are settled. The lead itself
(`LOOK = 60`) is the best single thing in this phase and the fourth review was
right that it should not be touched.

**For phase 4**, the slot is unchanged and the fourth review's description of
it stands, with one amendment and one addition. The amendment is §2.4's
numbers. The addition is this: the three frozen frames are no longer one
picture — the corpse's drawing changes on the third of them (§2.2) — so if a
sound is built to land on a still image, it has an extra event in it that
nobody put there on purpose.
