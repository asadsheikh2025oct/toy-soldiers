# Phase 2 — fourth independent review (game design)

I drove commit `7ef9077` on the running page and took every number below off
it. I read `REVIEW-PHASE2-PASS3.md` and the `fba9daf..7ef9077` diff first,
because round 4 was written against the third review's list and judging it any
other way would be judging the wrong thing. I am not reviewing the code as
code. I am answering the four questions I was asked: **do the tipping
drawings read, does the kill read as a wind-up toy coming apart, does the
shake work in motion, and what did round 4 make worse.**

**The blocker is properly closed, and it was closed the right way.** Not with
a bigger warm-up read but by making the check incapable of the problem:
`[no blend]` paints a flat ground, draws the body on it, and reads it once.
One frame cannot disagree with itself. It now covers all three toys in both
facings and both poses instead of whichever body happened to be lying there.
I ran the feel suite as the **first act on a freshly loaded page**, before
anything else touched the canvas, and then seven more times: **34/34, eight
times running.** 69/69 and 36/36 alongside it, also first-run. That is a
better instrument than the thing it replaced, and I could not break it. §4.

**And round 4 broke the screen shake.** Not subtly — it is one of the five
things this phase exists to deliver and it no longer registers. The shake is
now a displacement that only ever decays, so it never changes direction. Run
a kill while standing still and the screen moves **0, -1, 0, 0, 0, -1, 0, 0,
-1** over nine frames: three pixels, delivered one at a time, always the same
way. Run the same kill while running — which is what this game is — and the
camera is already moving 5 to 6 pixels a frame and **the shake contributes
one pixel to three of them, with no reversal.** It is invisible. The previous
reviewer's diagnosis was right and the prescription was wrong, and the fix is
one character. §3.1.

**The topple exists now, and it runs for twice as long as the commit thinks.**
`c.tilt` is only decremented inside `update()`, which hit-stop skips — so the
tipping drawing is on screen for the three frozen frames **plus three live
ones**, 100ms rather than the 50ms the commit message describes. The three
live ones are worse than long: the corpse is travelling at `vy = -150`, so a
mid-topple pose **floats upward and outward** for three frames before
snapping flat. §3.2.

Three suites, run on the page, muted via `ts-muted`:

* `runFeelTests()` — **34/34, first run on a cold page, feel suite first**
* `runTests()` — **69/69**
* `runArtTests()` — **36/36**

---

## 0. How I measured, and what I could not do

The browser pane in this session pauses `requestAnimationFrame` when it is not
visible, and this session has no window to show it in. I confirmed that
directly: 1.5 seconds of wall clock advanced the game clock by 0.000s. **So I
never saw this game move at 60Hz.** Every judgement below about motion comes
from frames driven by hand, reproducing `frame()` exactly —

```js
if (Fx.held(dt)) artDt = 0; else { artDt = dt; update(dt); }
draw();
```

— and from the frame-to-frame numbers, which is how the three reviews before
this one worked too. Where a judgement is an inference from a trace rather
than something I watched, I have said so.

**One trap worth recording for the next reviewer.** `artDt` is a top-level
`let` in game.js. It is a global *lexical* binding, not a property of
`window`, so `window.artDt = 0` silently creates a different variable and the
soldier's art keeps advancing through hit-stop while you think you have
frozen it. It has to be set from a bare assignment inside `(0,eval)`. My first
pass at the muzzle numbers was wrong for exactly this reason and I re-took
them.

**A second trap, and it is the one that cost round 3 a round.** Repeated
full-frame `getImageData` moves the canvas between the GPU and CPU
rasterisers, and the lamplight's radial gradient then dithers differently
between two reads of the *same* frame. In a three-way diff this shows up as
~950 pixels of spurious difference on the third read. It is real, it is still
there, and it is why the rewritten `[no blend]` check is right to read one
frame instead of comparing two.

Four techniques, three of them the earlier reviews':

* **Paint-area probes** for "how much ink is on the screen", by class of
  particle, rasterised separately rather than counted.
* **Three-way diffs** — the frame, the frame without particles, the frame
  without particles or body — for coverage. `Fx.clear()` also resets the
  shake, so clearing it between the reads moves the body three pixels and
  reports 78% coverage where the truth is 1%. Neutralise `Fx.draw` instead.
  My first attempt at this was wrong for that reason.
* **Isolated drawings** blown up at 5x and 8x.
* **Frames pushed out of the browser** to a 20-line HTTP sink on a spare port,
  so the pixel art is looked at as PNG rather than described from numbers.
  Port 8099 was already taken by the previous reviewer's sink — pick another.

---

## 1. The four questions, answered directly

**1. Do the three tipping drawings read as going over?**

**Two of three do as pictures, none of them does as a sequence, and the mouse
does neither.**

The soldier's tipping drawing is a diagonal staircase with the cap already off
and clear of the head, and the jack's is a box on its corner with the lid
leaving and the head out over the lip. Both are the right idea and both read
as a thing at an angle. The mouse's does not exist as a topple at all:

```
                 living        tipping       fallen
rusty soldier    16 x 24       20 x 20       26 x 14
wind-up mouse    20 x 12       20 x 11       24 x 11
jack-in-the-box  20 x 24       24 x 20       24 x 18
```

The mouse's silhouette goes 12 tall, 11 tall, 11 tall. It never goes over; it
changes shape in place and then changes shape again. Measured on ink the two
lying drawings are the same picture — 126px against 132px, with the same four
dominant colours in the same order — and the only difference a player can see
is that one has a key on it and the other does not. For the mouse this is
still a swap between two pictures, and round 4 has made it a swap between
three, two of which are indistinguishable.

**And all three lose half the toy at the cut**, which is what stops the
sequence reading even where the drawing is good:

```
                 living ink    tipping ink   fallen ink   tipping box fill
rusty soldier       366            142           215          36%
wind-up mouse       252            126           132          57%
jack-in-the-box     439            238           267          50%
```

A toy going over should keep its mass and change its orientation. The soldier
loses 61% of his ink on the frame he dies and gets a third of it back two
frames later. At 36% fill his tipping drawing is the emptiest picture in the
whole sequence, and it is the one hit-stop parks on. On the strip he reads as
a thin diagonal of loose blocks, not as the chunky brown toy that was standing
there a frame ago.

**Does the tipping pose sit right against the flat one?** Vertically yes — it
is bottom-aligned on the fallen footprint and does not hop. Horizontally it is
anchored by the head, which is the right choice and is nowhere written down.
What does not sit right is the *motion*: see §3.2. The toy goes over and then
floats up.

**2. Does the kill read as a wind-up tin toy coming apart?**

**The ratio is fixed. This part of round 4 worked and I would not touch it.**
Rasterised by class, on the frozen frame and again eight frames later:

```
                 dust          tin           mechanism
rusty soldier    23% -> 30%    59% -> 54%    18% -> 16%   (was 45% -> 57% dust)
wind-up mouse    21% -> 25%    52% -> 50%    27% -> 25%
jack-in-the-box  27% -> 28%    50% -> 51%    22% -> 21%
```

Cream smoke is no longer the loudest thing in the picture, tin is, and every
toy now sheds a winder. That is the right shape for the answer.

**What it does not yet buy is lineage on the toy that makes up half the
kills.** The key is `#c8a85c`. The rusty soldier's tin is `#c9a98f`,
`#bb8a6a`, `#9a6b4f` — the key is 7 units of luminance from the first and 20
from the second, and in the *same warm family*. On the mouse (`#b9b3c7`,
`#8c8599`) and the jack (`#8fa0d4`) it separates instantly, because there the
brass crosses a warm/cool divide. On the soldier it is one more warm chip
among warm chips. Five of the ten toys on this level are rusty soldiers, so
the clearest mechanical signifier in the game is missing from half the deaths
in it. §3.9.

**One palette note while I am here.** `TIN.r` contains `#2b2733`, luminance
42. The wallpaper behind it runs 54 to 72. The mouse's darkest shards are
darker than anything that can be behind them, and on the strip they read as
holes punched in the wall rather than as pieces of a toy.

**3. The shake, judged in motion.**

**It is not a shake. It is a camera drift, and in play it is invisible.** This
is §3.1 and it is the thing I would hold the phase for.

**4. What did round 4 make worse?**

Three things, and one of them is the shake.

* **The shake.** §3.1. Round 3's version delivered one pixel less than it
  asked for but it reversed. Round 4's delivers the full amplitude and never
  reverses. Of the two faults the second is much worse, because a
  displacement that only decays is the definition of a camera move.
* **The topple's second half.** §3.2. Before round 4 the thing floating
  upward through the air was the flat drawing, which was merely odd. Now it is
  the mid-topple drawing, which actively contradicts itself: a toy caught in
  the act of falling over, rising.
* **The skirting board.** §3.3. The seam between the fixed skirting and the
  shaken floor existed before, but round 3's shake oscillated so it flickered.
  Round 4's is monotonic and positive, so now it opens to its full width on
  the first frame and crawls shut — a full-width strip of wallpaper under the
  skirting, on every landing, every kill and every hit.

---

## 2. What round 4 got right

Said plainly, because a lot of it is right.

* **The blocker, closed properly.** The rewritten `[no blend]` cannot have the
  fault it is accused of. It covers 3 kinds x 2 facings x 2 poses — twelve
  cases where there was effectively one — and it is deterministic by
  construction. 34/34 on the first run of a cold page with the feel suite run
  first, and eight consecutive runs green. Independently confirmed.
* **The body is visible through its own burst, and by more than the suite
  thinks.** Three-way diffed on the frozen frames, the body's own pixels that
  are painted over by its own debris: **soldier 1%, mouse 5%, jack 0%.** The
  suite reports 25% because it builds its template with `flash: 0` while the
  real corpse has `flash > 0` on exactly those frames, so it counts the hit
  flash as debris. Round 3's 65-69% is gone, and gone further than claimed.
* **And the burst still touches the toy**, which is the failure mode the fix
  could easily have walked into. 2 to 4 pieces overlap the toy's box and the
  nearest outside piece is adjacent to it, so the body and the debris are one
  mass and not a toy with a firework going off above it. The rim spawn plus
  the upward-only angle range is doing real work here.
* **The kill's ratio.** §1, question 2.
* **The toys' muzzle flash.** Looked at at 7x: a small warm burst on the end
  of the barrel, clearly on the gun, clearly warmer than the player's own. The
  one event in the game that used to have no tell now has a good one.
* **The running muzzle flash.** At 8x it is an eight-pointed star just past
  the muzzle of a level rifle. This is the common case and it reads.
* **The two holds are one constant.** `HOLD = 0.05`, with the reasoning
  written down for phase 4. Exactly right.
* **The soldier's cap and the jack's hat, knocked off and lying clear.** A tin
  soldier whose shako has come off is instantly a dead tin soldier. That is
  the best single idea in the round and it costs eight pixels.

---

## 3. The findings, ranked

Ranked by what they cost the player. **(B)** marks the ones I would hold the
phase for.

| # | the fix | size | blocker |
|---|---|---|---|
| 3.1 | **(B)** the shake never changes direction, so it reads as a camera drift and is invisible while running | one character | **yes** |
| 3.2 | **(B)** the tipping drawing runs for six frames, not three, and rises through the last three | two lines | **yes** |
| 3.3 | a full-width strip of wallpaper opens under the skirting board on every shake | one line | |
| 3.4 | the mouse has no topple — its two lying drawings are the same picture | one drawing | |
| 3.5 | the tipping drawings are 36-57% filled where the living toys are 91-105% | three drawings | |
| 3.6 | the muzzle flash is 2px off the barrel on every shot and 5px off on the first shot of a standing burst | one line | |
| 3.7 | the camera retract is still a 240-screen-pixel whip, now with a velocity cliff at the end | one line | |
| 3.8 | the living toy's hit flash is two hard white stripes for eight frames | one number | |
| 3.9 | the shed key does not read on the rusty soldier — five of the ten toys | one colour | |
| 3.10 | the suite measures the shake's amplitude but nothing measures its motion | one check | |
| 3.11 | the player's own death gets exactly the same feedback as a scratch | small | |
| 3.12 | the player's bullet is an undrawn 5x3 yellow brick | small | |

---

### 3.1 (B) The shake never changes direction

`offset()` is now `R(dx * amp * (t/dur))`. One axis, one sign, monotonic
decay. Measured on `Fx.offset()` at every call site:

```
kill    (3, 0.18, away, 0.35)   x: 3 3 2 2 2 2 1 1 1 0     y: 1 1 1 1 1 1 0
hurt    (4, 0.20, knock, 0.35)  x: 4 3 3 3 3 2 2 2 1 1 1 0 y: 1 1 1 1 1 1 1 1 0
hurt    (4, 0.20, 0, 0.35)      y: 4 4 3 3 3 2 2 2 1 1 1 0
landing (2.5, 0.09, 0, 1)       y: 3 2 2 1 1 0
landing (1.5, 0.09, 0, 1)       y: 2 1 1 1 0
```

The amplitude is now delivered — that part of the fix worked, and the
reasoning about a sine starting at zero was correct. But what the player's eye
integrates is not the offset, it is the *change* in it. Here is what the
screen does, in screen pixels a frame, with the look-ahead and the shake added
together the way `draw()` adds them:

```
standing still, a toy dies:   0  -1   0   0   0  -1   0   0  -1
running right, a toy dies:    0  -1   0  -6  -5  -6  -6  -5  -6  -5  -5
```

Standing, the whole event is three pixels delivered one at a time over 150ms.
That is slower than the camera's own ease. Running, the camera is already
moving 5 to 6 pixels a frame and the shake modulates it by at most one, in the
same direction it was already going. **There is no frame in a running kill on
which the screen does anything it was not going to do anyway.**

And the frames that matter most get the least. The three frozen frames of
hit-stop show the picture at +3, +3, +2 — one pixel of movement across the
three frames the whole phase is built to make the player look at. The phase-4
brief inherited from the last three reviews says "three frames of frozen
silence, now with a shake moving a still picture across them". The picture is
not moving.

**The fix is one character, and it keeps everything round 4 bought.** Go back
to round 3's formula and change `sin` to `cos`:

```js
const k = sh.amp * (sh.t / sh.dur) * Math.cos((sh.dur - sh.t) * OMEGA);
```

`cos` starts at 1, so the first drawn frame IS the amplitude — which is
precisely what round 4 set out to fix and what the sine could not give. And it
still crosses zero. Modelled against the three versions, for the 3px kill:

```
round 3 (sin)   x: 0  2  2 -1 -2 -1  1  1  0    peak 2   reverses
round 4 (ramp)  x: 3  3  2  2  2  2  1  1  1    peak 3   never reverses
cos             x: 3  1 -2 -2  0  1  1  0 -1    peak 3   reverses
```

Frame-to-frame, `cos` moves the screen -2, -3, 0, +2, +1 — steps of up to
three pixels that change sign, which is legible against a 5 to 6 pixel run
scroll in a way that one pixel in the same direction never is. The three
frozen frames become 3, 1, -2: a picture that genuinely vibrates.

I would also shorten the kill from 0.18s to about 0.12s. At 0.18 the tail
spends six frames below two pixels doing nothing except keeping `sh.t` alive.
Modelled at 0.12 the same 3px kill settles in six frames with two reversals.

**This is a blocker.** It is one of the five things named in the phase brief,
it is one character, and the phase cannot close with its screen shake
invisible during the activity the game consists of.

### 3.2 (B) The tipping drawing runs twice as long as intended, and rises

The commit says the three tipping drawings are "held for exactly the three
frames of the hold". They are not. `c.tilt` starts at 0.05 and is decremented
in the corpse loop inside `update()` — and hit-stop's whole mechanism is that
`update()` is not called. So tilt does not tick during the freeze, and the
tipping pose gets the hold *and then* its own 0.05 on top. Traced, identical
for all three kinds:

```
step:      0     1     2     3     4     5     6
          HOLD  HOLD  HOLD   -     -     -     -
          tip   tip   tip   tip   tip   tip   flat
          still still still  up    up    up    up
```

Six drawn frames of the tipping drawing, 100ms, not 50. Three of them frozen,
which is right, and **three of them with the corpse moving at `vy` between
-150 and -100 — rising.** A mid-topple pose that floats upward and outward for
three frames is a worse picture than no mid-topple pose at all, because it
asserts something the eye knows to be false. Then it snaps flat.

The rise itself is the third review's §3.9, unfixed: `vy: -150` on the corpse
means the body climbs about 6 pixels over its first nine frames before gravity
wins. Round 4 did not address it and the tipping drawing has made it
conspicuous.

Two lines. Tick `c.tilt` in `frame()` next to the hold so the tipping drawing
and the freeze are the same three frames, as the comment says they are; and
take the corpse's upward throw down to zero or slightly positive, so the thing
that has come apart goes down. If you want the body to travel, give it
horizontal speed, not lift.

**This is a blocker** because it is the headline of the round, the commit
message describes behaviour the code does not have, and both halves are small.

### 3.3 A strip of wallpaper opens under the skirting board on every shake

`drawRoom()` paints the wallpaper and the skirting board **before**
`ctx.translate(-round(cam.x) + sx, sy)`. The floor tiles are painted after it.
So a vertical shake moves the floor and leaves the skirting where it was. Read
off the real frame at x=320, at the first frame of a hard landing:

```
y      at rest    shaken (sy = +3)
299    #5b5270    #5b5270      skirting
300    #b4784a    #57536d   <- floorboard becomes wallpaper
301    #b4784a    #57546d   <-
302    #b4784a    #57536d   <-
303    #b4784a    #b4784a
```

Three pixels — nine screen pixels at 3x — of dark wallpaper, the full width of
the screen, between the skirting and the floor. At 6x it is unmistakable: the
floor detaches from the wall and the skirting's highlight line doubles.

This existed before round 4, but round 3's shake oscillated, so the gap
flickered open and shut and half the frames closed it by overlapping. Round
4's is monotonic and `dy` is positive at every call site, so it now opens to
full width on frame one and crawls shut over five, every time. Landing is the
commonest thing in this game after shooting.

Draw the skirting inside the translate, or pass `sy` into `drawRoom`. One
line. Do it in the same change as §3.1 — fixing the shake alone restores the
flicker, which is better but still wrong.

### 3.4 The mouse has no topple

Covered in §1. `TIPPING.r` is 20x11 against `FALLEN.r` at 24x11, and the
living mouse is 12 tall: the silhouette goes 12, 11, 11. Ink 126 against 132,
same dominant colours in the same order. The player sees an ellipse become a
slab, and then a slab become a slightly wider slab.

The mouse is the one toy whose topple is easiest to draw, because a thing on
wheels does not topple, it **pitches**. Give it a tipping drawing that is
genuinely taller than its flat one — 15 or 16 against the flat 11 — nose down,
tail up, the back wheel off the ground and the key still on top. That is a
different silhouette from both the living toy and the corpse, which is what
the middle frame of a death has to be.

### 3.5 The tipping drawings are half-empty

```
                 living fill   tipping fill   fallen fill
rusty soldier       95%            36%            59%
wind-up mouse      105%            57%            50%
jack-in-the-box     91%            50%            62%
```

(Fill is lit pixels over the drawing's own declared box; the mouse exceeds
100% because `drawEnemy` paints its key and tail outside the hitbox.)

Hit-stop freezes on a picture that is a third full. The soldier is the worst
of the three and the strip shows why: his tipping drawing is a staircase of
separated 6x5 and 5x3 blocks with gaps between every step, so at 3x it reads
as loose debris rather than as a body. The staircase is the right *idea* — it
is how a pixel drawing tilts, and the fallen rifle uses it well — but a
staircase needs its risers filled in when it is the body rather than a thin
object like a rifle.

Cheapest version: fill the interior angles of the soldier's torso staircase
and carry the legs' tone across the gap, so the silhouette is continuous. He
should be the same amount of brown going over as he was standing up.

### 3.6 The muzzle flash is still off the barrel, by a different two pixels

The third review's §3.5 was about `shoot()` running before `moveBody`. That is
genuinely fixed. Two sources remain, and the suite cannot see either.

`drawPlayer` blits the sprite with `art.kick > 0 ? -p.facing * 2 : 0`, and
`art.kick` is set to 0.07 in `playerArt` on the very frame the shot is counted
— so the rifle is drawn two pixels back from where the flash was placed, for
four frames, and the flash only lives five. Instrumented on both the blit and
the flash:

```
running right, firing   f0  flash on "run6"      | rifle "runAim7"  shove -2   MISS -2.0px
                        f10 flash on "runAim16"  | rifle "runAim1"  shove -2   MISS -2.0px
                        f20 flash on "runAim10"  | rifle "runAim11" shove -2   MISS -2.0px
standing still, firing  f0  flash on "idle11"    | rifle "lift1"    shove -2   MISS +5.0px
                        f10 flash on "recoil2"   | rifle "aim"      shove -2   MISS -1.0px
```

Two pixels on **every shot in the game**, six screen pixels at 3x. And five on
the first shot of a standing burst, because `shoot()` reads
`art.anim.pose()` during `update()` while `playerArt` picks a different clip
during `draw()` — on the frame the idle breaks into the raise bridge those are
different drawings with different marks.

At 8x the standing case looks broken: the rifle is still mid-raise, angled 45
degrees across his body, and the flash is hanging in empty air up and to the
right of it. That is the first thing a player does when they stop to shoot
something.

The suite's `[muzzle] 0.43px behind the gun at a run` computes
`Soldier.sheet.mark(pose)` without the kick offset, which is why 34 green
checks do not see a constant two-pixel error. One line: subtract
`player.facing * 2` from the flash position in `shoot()`, since the recoil is
guaranteed to be running on that frame. The first-shot case wants the flash
placed after `playerArt` has chosen the pose, or the bridge given the same
muzzle mark as the pose it is bridging to.

### 3.7 The camera retract is still a whip, and now it stops dead

`LOOK_MAX = 10` went in on the third review's recommendation. Measured at a
settled 54.8px lead, screen movement in world pixels a frame from the frame
`left` is pressed:

```
13 14 13 13 13 13  6  5  5  5  5  5  5  5  5  4
```

and `cam.look` over the same frames:

```
44.8 34.8 24.8 14.8 4.8 -5.2 -7.4 -9.5 -11.5 -13.4 ...
```

Six frames at a flat 13-14 world pixels — 40 screen pixels a frame at 3x, 240
screen pixels in total — and then an abrupt drop to 5. The cap did not remove
the whip, because the whip is the *total swing* and that is set by the lead,
not by the rate. It stretched the same 240 pixels from 67ms to 100ms and added
a velocity discontinuity where there was none: a clamp makes the retract
linear, so it travels at a constant speed and then changes to an exponential
ease in one frame.

Lose the clamp and raise `LOOK_BACK` instead, so the retract is an ease that
decelerates: a profile like 12, 9, 7, 5, 4, 3 covers the same ground, starts
no faster than the clamp does, and never has a corner in it. The lead itself
is the best thing in the phase and I would not touch `LOOK`.

### 3.8 The living toy's hit flash is two white stripes for eight frames

Round 4 moved the flash off the whole body and onto `tin()`'s highlight bands,
which is right and is a clear improvement on round 3's white silhouette. Two
things are left.

`e.hurt = 0.12` is eight frames, 133ms. That is long for a flash — long enough
that the eye stops reading it as light and starts reading it as paint. And
because the bands are exactly the highlight rows, they are two crisp white
rectangles that align with the toy's own structure, which is what makes them
read as markings. At 8x the rusty soldier looks like he has white tape across
his cap and his chest.

The rusty soldier has 2 hp, so a kill is two hits: measured, the toy is lit on
8 of the 27 frames between the first bullet landing and the kill. A third of
the visible life of a dying toy is spent striped.

Three or four frames. It is one number, and nothing else in the phase is tuned
this long.

### 3.9 The key does not read on the toy that half the kills are

Covered in §1. `#c8a85c` against the rusty soldier's `#c9a98f` is 7 units of
luminance in the same warm family. Against the jack's `#8fa0d4` it is 8 units
— but across the warm/cool divide, so it separates. Luminance is not the
problem; hue is.

Either give the shed key a cooler, brighter brass that separates from warm tin
as well as it does from cool, or give it a one-pixel dark edge so it has an
outline the tin chips do not, or make it bigger than a 5x1 stem with a 2x3
bow. Eleven pixels is a small budget for the loudest idea in the kill.

### 3.10 Nothing in the suite measures the shake's motion

`[pixels] a shake moves the screen as far as it was asked to` now reads
`Fx.offset()` rather than the envelope, which is the third review's §3.4
properly closed and is why round 4's amplitudes are right. But it takes a
**peak**, and a peak cannot tell a shove from a pan. `[kill] and the screen is
shoved — 2.7px` still reads `Fx.shaking`, the envelope.

One check would have caught §3.1: assert that `Fx.offset()` changes sign at
least once during a shake, and that the largest frame-to-frame step is at
least two pixels. That is the difference between an amplitude and a movement,
and it is the whole content of this finding.

Two more gaps worth the same sentence each. The coverage check builds its
template with `flash: 0` against a corpse that is flashing, so it reports 25%
where the truth is 1% — it should pass `body6.flash` through. And nothing
asserts the tipping drawing's *duration*, which is how §3.2 shipped with a
commit message that describes the opposite of what happens.

### 3.11 The player's own death has no escalation

Losing your last 25 wind and losing a quarter of it produce exactly the same
event: `Fx.hold(0.05)`, `Fx.shake(4, 0.2)`, six dust pieces. The collapse pose
is good and the invulnerability flicker is a strong tell, but the moment the
run ends is, in feel terms, a scratch. It is not on the phase's named list, so
I am not asking for it in round 5 — but it is the obvious hole in the phase
and it should be written down before the phase closes rather than discovered
in phase 4 when somebody goes looking for a sound to put on it.

### 3.12 The player's bullet is the least-drawn object in the game

`ctx.fillRect(round(b.x), round(b.y), 5, 3)` in flat `#ffd36e`. No shape, no
trail, no taper. At 8x it is a yellow brick. Every other object the player
looks at in this game has had a round of care spent on it, and the thing they
produce six times a second has had none. The enemy bullet got a plus-shape in
an earlier round; the player's did not.

---

## 4. The blocker, independently confirmed closed

This is what I was asked to confirm, so here it is on its own.

On a page loaded fresh, with the feel suite as the first thing to touch the
canvas:

```
FIRST RUN on a cold page:  feel 34/34   game 69/69   art 36/36
SECOND RUN:                feel 34/34   game 69/69   art 36/36
feel suite, eight consecutive runs:  34/34 x 8
```

The third review's failure came back on the eighth round of warm-up reads. It
does not come back here, and it cannot, because the check no longer compares
two frames. Painting a flat ground and reading one frame is the right answer
and I would keep it even if the rasteriser flip were fixed tomorrow. Widening
it from one body to twelve cases was the other half of the job and it was done
in the same change.

`test-feel.js` went from 30 checks to 34 and the four new ones are earning
their place. This is a better suite than the one the third review praised.

---

## 5. Where I think a previous reviewer was wrong

**The third review's §3.4, on the shake.** The measurement was right — every
shake did deliver a pixel less than it asked for, and the reason given (the
first half-cycle's peak falling between two frames because a sine starts at
zero) is exactly correct. The prescription that followed it is what I disagree
with: *"A hit is a displacement that recovers, not a vibration."* That
sentence is true of a single impulse in isolation and false of a camera. A
camera that is displaced and recovers is a camera that panned, and the player
has no way to tell those apart — which is why, at a run, this one literally
cannot be seen. The property that makes a screen shake read as force is not
the amplitude, it is the **reversal**: the screen going somewhere it was not
going. Round 3 had that and lost a pixel; round 4 found the pixel and threw
the reversal away. `cos` keeps both and was available the whole time.

**The third review's §3.13, on the camera retract.** "Cap it at 10" was taken
literally and the cap does what it says, but it addressed the rate rather than
the thing that makes the turn feel bad, which is the 240 screen pixels of
total swing. The result is the same journey, half as long again, with a corner
in it. Not wrong so much as aimed at the wrong quantity.

**And one place where the third review was right and has not been acted on.**
§3.9's "the flat body rises" is still true, and §3.2 above is what it has
turned into. It was listed and it was not fixed.

Everything else in the third review that I re-took, I reproduced, including
the 65-69% coverage figure on `fba9daf` and the camera's uncapped 25-pixel
first frame.

---

## 6. The suites

```
runTests() 69/69    runArtTests() 36/36    runFeelTests() 34/34 cold, first run, eight times
```

What they still do not cover, in the order I would add it:

* **Motion, not amplitude.** §3.10. One check, and it is the only one that
  would have caught the biggest finding in this review.
* **The tipping drawing's duration.** §3.2. The commit message and the code
  disagree by a factor of two and 34 green checks had nothing to say about it.
* **The corpse's direction of travel.** One assertion that `c.vy >= 0` on the
  frame a toy dies would have held §3.2's second half for three rounds.
* **The muzzle anchor against the drawn sprite**, kick included, rather than
  against the pose's mark. §3.6.
* **Ink, still.** The third review asked for this and round 4's best work —
  the dust/tin/mechanism retune — is still asserted by nothing. Every number
  in §1's ratio table had to be taken by hand. One check that cream is under a
  third of the burst's ink would protect the thing this round got most right.
* **The seam at the skirting board.** §3.3. A check that no row of the frame
  changes colour between a shaken frame and a still one *outside* the shaken
  layer's own bounds.

---

## 7. Verdict

**Phase 2 does not close on this commit, and what is left is one round's work
that is smaller than what was left after round 3.**

Round 4 did the hardest thing on the list properly: it closed a blocker that
had survived two rounds, and it closed it by making the check incapable of the
fault rather than by papering over it. It fixed the kill's ratio, which was
the phase's biggest open design question, and the answer is right. It drew
three tipping poses where there were none, and two of them are good pictures.
The body is visible through its own burst now by a wide margin. The toys have
a tell when they shoot at you. The game is better than it was at `fba9daf`.

It does not close for two reasons, and both are small.

**The screen shake does not work.** Measured, not inferred: three pixels
delivered one at a time over nine frames when you are standing still, and one
pixel of modulation on a five-pixel-a-frame scroll when you are running, which
is the state the player is in for most of this game. A phase called "game
feel" cannot sign off with one of its five named deliverables invisible during
play. The fix is `sin` to `cos` in a formula the project already had, verified
above to deliver both the full amplitude round 4 wanted and the reversal round
3 had.

**The topple exists but it is built wrong.** It runs for six frames where the
commit says three, and it spends the last three floating upward. Two lines:
tick `c.tilt` where the hold is taken, and stop throwing the corpse into the
air.

**The shortest path to closing it**, in order, and I would not do anything
else in round 5:

1. `sin` -> `cos` in `offset()`, and the kill's duration 0.18 -> 0.12. (§3.1)
2. `c.tilt` ticked in `frame()`; corpse `vy` from -150 to 0. (§3.2)
3. The skirting board inside the translate. (§3.3)
4. `player.facing * 2` off the flash position in `shoot()`. (§3.6)
5. `e.hurt` 0.12 -> 0.06. (§3.8)
6. One check that the shake reverses, one that the tipping drawing lasts three
   frames, one that `c.vy >= 0` at death. (§3.10)

That is four one-line changes, two numbers and three checks — half a day, and
it is the whole difference between "the feedback is correct" and "the feedback
is good". The mouse's topple (§3.4) and the soldier's half-empty staircase
(§3.5) are the two drawings I would most like to see, and if round 5 has room
after the six above, they are next. If it does not, they belong with the rest
of the pose work in phase 3 — they make a good thing better, where the six
above stop bad things being bad. I would not reopen the squash and stretch
decision; §6 of the third review and `QUALITY-PLAN.md` have it right, and the
narrower-not-taller note is the correct thing to have written down.

**One note for phase 4**, following the three before it. The slot is unchanged
and still the best one in the game. The new thing I would add to the brief is
that **the three frozen frames currently contain almost no movement at all** —
the picture shifts one pixel across them. If §3.1 goes in, they become 3, 1,
-2 and the frozen picture genuinely vibrates, which changes what a sound has
to do there: it can be an impact rather than a sustain. Worth knowing before
anybody writes one.

```
69/69 gameplay   36/36 art   34/34 feel, first run on a cold page, eight times over
```
