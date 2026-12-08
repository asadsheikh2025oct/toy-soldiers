# Phase 2 — second independent review (game design)

I drove commit `d168907` on the running page, took every number below off it,
and read `REVIEW-PHASE2-PASS1.md` and the `9975e78..d168907` diff first,
because this round was written against that review and judging it any other
way would be judging the wrong thing. I am not reviewing the code as code. I
am answering three questions: **does the kill land now, were the first
review's thirteen findings actually fixed, and what did this round get wrong.**

**The tuning landed.** Round 1 built the layer and tuned none of it; round 2
tuned nearly all of it and did not add a system. Eleven of the thirteen
findings are genuinely fixed and several are fixed well — the preroll, the
camera retract, the landing dust and the shake budget are all materially
better and I have numbers for each. The kill is now a moment rather than a
disappearance.

**And the blocker is only half fixed.** Nothing rotates, which is true, and
the three lying drawings are flat — the rusty soldier's fallen pose is 12
colours with no blended half-tones, exactly as claimed. But the corpse is only
*lying down* for the second half of its life. For the first twelve frames it
is in the air, and the airborne branch of `drawCorpse` still calls
`drawEnemy`, which draws the mouse with `ellipse` and the jack with `arc` and
`stroke`. Measured by difference against the same frame without the body:

```
                            corpse pixels   distinct colours   appearing <=2x
rusty soldier, in the air        369               11                 1
rusty soldier, lying             235               12                 0
wind-up mouse, in the air        252               67                61
wind-up mouse, lying             132                5                 0
jack-in-the-box, in the air      555              100                90
jack-in-the-box, lying           268                5                 0
```

The rotated corpse that held round 1 was 241 colours over three frames. The
mouse's corpse today is 67 colours over **ten** frames and the jack's is 100.
They are not a regression — the *living* mouse and jack have always been drawn
with curves — but that is the point, and it is the most useful thing I can
tell you: **the first review's diagnosis was incomplete, and this fix
inherited the gap.** §1.2 and §2 (3.1).

**Two blockers, in §6.** Both are inside `drawCorpse` and both are small.

Three suites, run on the page, audio muted via `ts-muted` and `Sfx.muted`
(port 8082 was already taken, so the launch config's server came up elsewhere):

* `runTests()` — **69/69**
* `runArtTests()` — **36/36**
* `runFeelTests()` — **27/27**, on 117 of 120 runs. The three failures are two
  different checks and neither is the one round 1 shipped. §2 (3.11).

---

## 0. How I measured

Same gate as the first review, for the same reason — the browser pane pauses
`requestAnimationFrame` when it is not the visible tab, so everything here was
driven by hand reproducing `frame()` exactly:

```js
artDt = dt;
if (!Fx.held(dt)) update(dt);
draw();
```

Four techniques, three of them the first review's and one new.

* **Pixel diff of the real frame**, for anything about the corpse: `draw()`,
  read back, `corpses.length = 0`, `draw()`, read back, diff. The first review
  recorded one trap in this (`Fx.offset()` is random, so a live shake makes the
  two frames differ by the whole world). **There is a second trap, and it is
  the one that matters here: `draw()` calls `drawPlayer`, which calls
  `playerArt(artDt)`, so the second `draw()` advances the soldier's animation
  by one tick.** With `artDt` left alone the diff reports the corpse *plus the
  player*:

  ```
  artDt live   371 px, x 307-403, 40 colours,  7 appearing <=2x
  artDt = 0    235 px, x 378-403, 12 colours,  0 appearing <=2x
  ```

  378-403 is the corpse. 307-340 is the soldier. The regression test written
  to guard the blocker has this hole in it — §2 (3.11).
* **Paint area on a transparent probe**, for "how much ink is on the screen":
  `Fx.draw()` onto a blank canvas translated by `-Math.round(cam.x)`, then
  count pixels with `alpha > 0`. Particles live in world coordinates; without
  the translate the probe comes back empty, which is how I wasted my first
  attempt at §1.
* **Isolated drawings**, for the fallen poses: clear the game canvas, call
  `drawFallen` directly at identity transform, read the region back and blow it
  up at 2x, 3x, 5x and 8x against the boards.
* **Frame strips** of the live canvas, cropped on the toy, at 4x and 5x,
  because "does the kill read" is a question about what the eye does and no
  amount of counting answers it on its own.

Also `Fx.list`, `Fx.count`, `Fx.holding`, `Fx.shaking`, `FALLEN` and
`corpses`, all of which the author exposed, and all of which made this faster.

---

## 1. Does the kill land now?

**Most of it does.** The three frozen frames now show something, the body is
thrown rather than toppling where it stood, the screen moves along one axis
instead of rattling, and the white is over in half the time. Here is the
moment, driven and photographed, a rusty soldier on a shelf:

| frame | what is on the screen |
|---|---|
| **0** | the toy goes white. 29 pieces spawn, already **34 x 28** and 98 lit pixels, because the burst is prerolled. Shake +3. Hold begins. |
| **1, 2, 3** | identical, held. Still white. Shake 0, -2, 0. The soldier's firing arm keeps moving. |
| 4 | hold releases. Brown again. Debris 41 x 35. |
| 4–15 | the body drifts **up 4px and right 11px**, perfectly upright, feet in the air. Debris to 132 x 73; peak ink **145** at frame 17. |
| **16** | the body cuts from standing to lying in one frame, jumping 8px right and 2px down. A 4-piece scuff and a 1px shake. |
| 17–82 | the body does not move again. Not a rock, not a settle, not a twitch. |
| 56–82 | it fades out. |
| 48 | debris spread **325 x 87**, 61 lit pixels, still going. |

Four things to say about that shape.

**The preroll is the best change in the round, and it works.** Measured on the
frame of the kill: 98 lit pixels in a 34 x 28 box, against round 1's 24
particles in 8 x 9. Over 300 kills the horizontal span is 21–42px, median 33.
The freeze now shows a toy that has come apart instead of a huddle behind a
rectangle. This was finding 3.4 and it is closed.

**But the freeze still shows a white toy.** `flash: 0.03` is two frames of
*simulation*, and the simulation is exactly what hit-stop stops: the flash does
not decay during the hold, so it is drawn on the kill frame and on all three
frozen frames. **Four frames of white, not two** — and three of them are the
three frames the phase exists to make the player look at. The commit message's
number is the live-frame count, not what is on screen. Round 1 was eight
frames, this is four, the plan's useful number is one or two — and the half of
§3.7 that mattered, *flash the highlight and keep the darks dark so the player
can still read which toy it was*, was not done. `drawEnemy` still swaps the
base tin for `#ffffff`.

**The body is thrown now, and then it is furniture.** 1.89px of travel became
11.4px with a 4px arc over 12 frames, which is a real improvement and closes
two thirds of §3.8. The third part got worse. `if (c.down) continue;` is the
first line of the corpse loop, so once it lands *nothing happens to it at all*:

```
                  round 1                 round 2
in motion         14 frames               12 frames
motionless        76 frames (of 102)      67 frames (of 79)
share motionless  75%                     85%
```

The corpse is shorter and a larger fraction of it is a still life. And between
the two states there is no transition: the toy stands bolt upright in mid-air
for twelve frames, feet off the boards, and then is flat on the next one. The
cheap option the first review offered was "two clean frames" — 0° then 90°.
What shipped is 0° for twelve frames and 90° for sixty-seven.

**The debris was never re-tuned.** Nothing in round 2 touched the shard
velocities (`rnd(140, 330)`), and this was one of the first review's own three
headline faults in its §1 — the one it never gave a number to, and therefore
the one that was not acted on:

```
the rusty soldier, drawn           369 lit pixels
its debris at its densest (f17)    145 lit pixels   (39% of the toy)
     area at f17                   146 x 81
     area at f48                   325 x 87,  61 lit pixels
```

Better than round 1's 98 and 27%, because the preroll concentrates the early
frames and the corpse's landing scuff adds four pieces. Still a 16-pixel-wide
toy throwing its tin 160 pixels to each side and ending as sixty specks across
half the screen. §4.3.

### What reads, and what does not

**Reads: the shove.** The shake is a damped oscillation along one axis now and
the difference over 25 seconds of run-and-fire is large:

```
                                     round 1        round 2
frames with a live shake            534 / 1500     128 / 1500
frames where the screen MOVED       105            55
   of those, by exactly 1px          91            21
   by 2px or more                    14            34
```

Half as much movement, and most of what is left is 2px or more instead of 1px.
That is the right trade and it is the clearest "this feels better" number in
the round.

**Reads: the landing dust.** `Fx.scuff()` is a real improvement and it is
genuinely graded:

```
fell at 225 px/s   10 pieces   24 lit px   35 x 3
fell at 400        12          43          48 x 4
fell at 575        16          51          67 x 5
fell at 700        16          54          64 x 5
```

Round 1 was 38 lit pixels in a 19 x 6 box that *rose*. This goes sideways from
under both boots and I can pick it out at 4x without being told where to look.
§3.13 closed.

**Reads, barely: the spark.** The jitter did what it was asked to — frame 1
went from 1 lit pixel to 4, in a 2 x 3 box — and it is struck on the tin now.
It is still 5 pixels at its peak and gone in 8 frames. 3.10 is closed and the
first review's §1 complaint about it is not: the commonest feedback event in
the game is still its faintest.

**Does not read: the muzzle flash.** **Unchanged** — 13 lit pixels, a static
5 x 5 cross, three identical frames, one colour. Never numbered in pass 1,
therefore never touched.

**Does not read as a dead toy:** the mouse and the jack for their first ten
frames (§1.2), and the jack for all of them (§3.3).

### 1.2 The corpse is only flat once it is lying down

The measurement is at the top of this report. The mechanism is three lines:

```js
if (!c.down) {
  drawEnemy({ kind: c.kind, ... });      // ellipse, arc, stroke
} else {
  drawFallen(c.kind, ...);               // fillRect only
}
```

`drawEnemy` for the mouse is an `ellipse` body, an `arc` head and a 1.5px
`stroke` tail; for the jack it is an `arc` head, a 2px `stroke` spring and a
filled triangle hat. Those are anti-aliased by the renderer the same way the
rotated `fillRect` was, and they always have been — **the living toys carry it
too**:

```
                          lit px   partly transparent px   distinct colours
rusty soldier (alive)       369             0                     11
wind-up mouse (alive)       254            77                     57
jack-in-the-box (alive)     519            89                     75
```

So the blocker's premise — "the one new drawing in phase 2 abandons [the
palette]... it is the single clearest way in which phase 2 walks back what
phase 1 settled" — was **wrong in its second half**, and I would rather say so
plainly than let it stand. Phase 1 settled the *hero*. Three of the four
characters in this game have never been drawn to it, which is exactly what
section 3 of the plan says phase 3 is for. The rotation was a symptom; the
cause is that `drawEnemy` is still ad-hoc canvas calls with curve primitives.

What makes it *this round's* problem rather than phase 3's is that round 2 drew
three sharp, flat, 5-to-12-colour lying poses and then used them for only half
of each death. A mouse now dies by cutting from a soft 67-colour ellipse to a
hard-edged 5-colour pixel drawing. **The corpse is the crispest picture of that
character in the game, and the resolution changes at the moment it lands.**
That is a worse inconsistency than the one that was fixed, because it is
visible as a change rather than as a texture.

The fix is one decision and it closes four findings at once: **draw the fallen
pose from the first frame of the corpse's life.** The toy is coming apart; it
does not need to be standing to attention while it does. That gives flat
colours for the whole death, kills the twelve upright frames, kills the
one-frame snap and the 8px sideways jump, and makes the footprint consistent so
`c.y` can be seated once. Add one in-between drawing per toy later if the
transition wants selling; it does not need one to be better than this.

---

## 2. The first review's thirteen findings, measured

I did not take the commit message's word for any of these. Verdicts: **closed**,
**half**, **open**.

### 3.1 (B) The corpse is anti-aliased — **half**

Closed for the lying pose, on all three toys, and the mirroring really is an
integer reflection (`translate(round(x)*2 + w); scale(-1,1)` maps pixel `x + a`
to `x + w - a`, whole numbers throughout). Open for the airborne pose on two of
three toys: 67 and 100 distinct colours, 61 and 90 of them appearing once or
twice, for ten frames of every death. Numbers and reasoning in §1.2. **The
blocker should not be considered closed.**

### 3.2 The corpses do not rest on the floor — **closed, and done properly**

The seating uses the fallen footprint now, and I checked the drawings rather
than the constant: the lowest lit row of each `drawFallen` is exactly
`f.h - 1`, so all three sit flush.

```
                 standing box   FALLEN     lowest drawn row   result
rusty soldier       16 x 24     26 x 14          13           flush
wind-up mouse       20 x 12     20 x 11          10           flush
jack-in-the-box     20 x 24     20 x 14          13           flush
```

The hovering soldier and the half-buried mouse are gone. The mouse stood on its
nose reading as an egg is gone.

**One thing to know rather than fix.** The soldier's fallen footprint is 26
wide where his box is 16, and the ground probe
(`Fx.solid(c.x + c.w / 2, ...)`) still tests the *standing* centre. A corpse
that comes to rest near the lip of a shelf can therefore hang over the drop. I
checked all ten toys on today's level at their landing positions and none of
them does. That is luck, not design, and it is worth a comment before anyone
builds level 2.

### 3.3 The debris pops out of existence — **closed**

`fade: 0.35` on shards, cog and spring; checked on the live particles, not only
in the source. The tin dims over its last third instead of sitting at full
opacity and blinking out.

### 3.4 Hit-stop freezes the burst — **closed, and it is the best change here**

8 x 9 became 34 x 28 and 98 lit pixels, on the frame of the kill. `preroll()`
is three frames of the same integrator, which is the cheap version of the right
idea.

Two notes for later rather than now. `preroll` does not run the `land` check,
so a burst spawned close to a floor could be prerolled into it and walked back
out on the first live frame — the shards all leave with negative `vy`, so it
cannot fire today. And `spawnedAt = Fx.count` is an index into `ps`, which
`add()` shifts when the 260 cap is hit, so nine simultaneous kills would preroll
the wrong particles. Both are latent in the way 3.12 was latent, and I am not
ranking either.

### 3.5 The per-shot shake — **closed**

Deleted. The numbers in §1 are the proof: 534 live frames became 128, and the
share of screen movement that is a single random pixel fell from 87% to 38%.

### 3.6 The shake has no shape — **closed in kind, mis-tuned**

It is a damped oscillation along a per-call-site axis now, in whole pixels, and
the axis is honoured. The traces:

```
kill    (3,   0.18, away)   :  3  0 -2  0  2  0 -1  0  0  0  0
hurt    (4,   0.20, knock)  : -3  0  3  0 -2  0  2  0 -1  0  0
landing (2.5, 0.09, down)   :  2  0 -1  0  0  0 ...
hit     (1.4, 0.07, bullet) : -1  0  0  0  0  0 ...
corpse  (1.2, 0.07, down)   :  1  0  0  0  0  0 ...
```

The improvement is real: the largest jump between consecutive frames is now the
amplitude, where white noise made it twice the amplitude (the first review's
sampled `-3, +3` was a six-pixel jump between two frames). But `OMEGA` being
exactly 15Hz at 60fps is a trap dressed as a feature. A quarter turn a frame
means the sine is sampled at 0, 1, 0, -1 — so **every other frame of every
shake in the game is exactly at centre**. The kill shake moves the screen on 4
of its 11 frames and is at home for the other 7. That is a flicker pattern, not
a vibration, and it throws away half of a budget this round just spent effort
concentrating.

And three of the five call sites now produce *one frame of one pixel*, which is
word for word what 3.5 condemned the per-shot shake for. The fault moved from
the shot to the hit, the small landing and the corpse's landing.

Two options, both small: run `OMEGA` at something that is not a divisor of the
frame rate (2π·11 and 2π·18 both land off the zeroes), or — better for a kill —
make the first half-cycle a shove and decay monotonically back, which is the
other shape 3.6 offered and the one that reads as *being hit* rather than as
*buzzing*. Either way, anything under about 1.5px wants deleting rather than
tuning.

### 3.7 The white flash deletes the toy — **half**

0.09s became 0.03s, which is 8 visible frames down to 4. Good, and not the two
the commit claims, because the flash does not decay while the hold runs. The
second half — flash the highlight, keep the darkest pixels dark — was not done,
so for the entire duration of hit-stop the thing in the middle of the frame is
a white block with a dark cap. The three most valuable frames in the phase now
show a well-dispersed burst arranged around an unreadable toy.

### 3.8 The topple is over in 0.23s and then it lies still — **two thirds closed, one third worse**

The shove: 1.89px of travel became 11.4px, 4.1px of rise, 12 frames of air, at
ordinary gravity with no per-frame damping. Closed.

The backwards ease: gone with the rotation. Closed.

The proportions: worse — 75% motionless to 85%, and now *absolutely*
motionless rather than merely slow. Numbers in §1. This is the part of the
finding that was about feel rather than about a bug, and it is the part that
did not get acted on. A toy that stops dead on the frame it lands is a toy that
was never made of anything. One 2–3px bounce, or a three-frame settle of the
fallen pose, or the key giving one last quarter turn, would spend 5 of those 67
frames.

### 3.9 The camera lead points the wrong way after you turn — **closed, cleanly**

```
lead-in from standstill, running right (unchanged, deliberately):
  0.25s 27.5px   0.50s 42.4px   1.00s 54.8px   1.50s 58.5px

reversing from a settled +58.5:
  +1f +37.9   +2f +19.9   +3f +5.3   +4f -6.7      (round 1: 17 frames)
  +10f -18.3  +30f -41.6  +60f -54.6
```

Four frames instead of seventeen, and the extension rate is untouched, which is
exactly what the finding asked for. §4.5 has the one cost.

### 3.10 The spark lands in mid-air — **closed**

Clamped into the struck toy's box and jittered by a pixel. Frame 1 went from 1
lit pixel to 4.

### 3.11 The flaky check, and its failure message — **fixed, and reintroduced twice**

The original coin flip is gone: the "comes to rest" check passed 120 times out
of 120 and its detail string now reports both halves. Good.

Two new ones took its place, and they fail for the same underlying reason — a
randomised quantity asserted against a threshold that sits at the edge of its
own distribution.

**`[hold] the burst is already out when the freeze starts`.** The assertion is
`spanX > v5.w + 6`, i.e. `> 22`. Sampling the span directly over 300 kills:

```
21 22 22 22 23 24 24 24 24 24 ... median 33 ... 41 41 42 42
 ^ threshold is > 22
```

**4 failures in 300 — about 1.3%.** The margin at the bottom of the
distribution is one pixel.

**`[no blend] the fallen toy is drawn in flat colours`.** This one is more
interesting, because the check is right and the *measurement* is wrong. It
diffs two `draw()` calls, and `draw()` advances the soldier's animation through
`playerArt(artDt)` — the fact the first review's own §0 recorded. So the diff
is the corpse plus any pixel of the player that changed between the two draws.
Demonstrated in §0: with `artDt` live the same corpse reports 40 colours and
371 pixels spanning x 307-403; with `artDt = 0` it reports 12 colours and 235
pixels spanning x 378-403, which is the corpse alone. On most runs the player
happens to be in a held pose and it reports 12/0. About one run in 120 it lands
on a frame boundary and reports **17 colours, 5 of them appearing once or
twice**, and fails. The fix is one line — `artDt = 0` before the pair of draws
— and it also makes the number exact rather than lucky.

Three failures in 120 full-suite runs, so the suite as shipped fails roughly
**1 run in 40**. The commit message says "all 27 pass, ten runs in a row". Ten
runs in a row is what a 2.5% failure rate looks like three quarters of the time.

And the second half of 3.11 — the half the first review said mattered more — is
unfixed in principle. The two new failure messages, verbatim:

```
FAIL [hold] the burst is already out when the freeze starts — debris spread
     21x30px on the frame it died, against a 16x24 toy (it used to be 8x9)
FAIL [no blend] the fallen toy is drawn in flat colours, not blended ones —
     17 distinct colours across its pixels, 5 of them appearing once or twice
```

The first reads as a triumph. "21x30 against 8x9" is the sentence you would
write in a commit message. Anyone who sees that printed after the word FAIL
will conclude the formatter is broken and stop reading failures — which is
precisely the chain of events 3.11 described. A detail string on a failing check
has to name the threshold it missed.

### 3.12 A bigger, shorter shake overshoots — **fixed on one branch of two**

`shake()` has two branches and the fix went on the second one. The first is
untouched, and it is now the one carrying the bug:

```js
if (amp <= sh.amp && sh.t > 0) { sh.t = Math.max(sh.t, secs); return; }   // branch 1
sh = { t: ..., dur: Math.max(sh.t, secs), amp, dx, dy };                  // branch 2, fixed
```

Branch 1 extends `t` and never touches `dur`, so `t > dur` and `offset()`
computes `amp * (t / dur)` with the ratio above 1. Demonstrated the same way
the first review demonstrated the original:

```
Fx.shake(3, 0.10); one frame; Fx.shake(2, 0.40)
   requested amplitude   2
   actual               11 px      (-11 0 +11 0 -9 0 +9 ...)
```

The new test, `[pixels] a bigger, shorter shake never overshoots its own
amplitude`, exercises only branch 2 — 5 asked, 5 delivered, which I reproduced.
Like the original this needs a specific ordering to fire, and like the original
it is one line: `dur` wants setting in branch 1 too.

**Branch 1 also has a live consequence that round 2 created, and this one fires
today.** It returns early, so a shake arriving under a larger running one keeps
the running shake's **amplitude and direction** and contributes only duration.
The direction is new this round. Measured:

```
Fx.shake(1.4, 0.07, -1, 0)   // a non-lethal hit, sideways
one frame
Fx.shake(1.2, 0.09,  0, 1)   // landing on a platform, downward
offsets:  0,0   -1,0   0,0   0,0 ...
```

The landing's vertical shake is drawn horizontally, with the hit's amplitude,
and the screen never moves down at all. Shooting a toy and landing within four
frames is an ordinary thing to do; so is landing during a kill shake, and being
hurt during a landing. The axis is the feature this round added, and it is
discarded in exactly the case the axis exists for.

### 3.13 The landing puff is a wisp of steam — **closed, well**

`Fx.scuff()` with its own physics, from two points under the boots, graded by
`fellVy`, in a lighter colour. Numbers in §1. It saturates at `fellVy` 608
against a terminal velocity of 700, so the top of the fall range is flat; that
is fine and I would not change it.

**Score: 8 closed, 4 half, 1 reintroduced.** For a tuning round written against
a thirteen-item list that is a good hit rate, and the four halves are halves
rather than misses.

---

## 3. The three lying drawings

I was asked to be blunt about these, so I rendered each one in isolation at 1x,
2x, 3x, 5x and 8x against the floorboards, and beside its own living drawing.

### 3.1 The rusty soldier — **reads at 3x, a lump at 2x, and the legs are the problem**

At 8x it is clearly a soldier on his side, and the three things that carry it
are all right: the rifle lying flat along the bottom row pointing away from him,
the cap, and the cream face block with the dark eye in it. The face does most of
the work — it is the one piece a player can match to the living toy. At 3x it
still reads: a grey streak, a pale patch, a brown mass. At 2x it is a brown lump
with a lighter end. That is acceptable; the toy is 26 x 14 and the game is
played at 3x.

Three specific faults, in order of what they cost:

**The legs read as fins.** They are two bars at `x 20-26`, rows 1-3 and rows
6-8 — above the torso's top row (4) and partly inside it. The upper one sticks
out of the back of the body with nothing under it; the lower one is drawn over
the torso in a near-neighbour brown (`#5f4a39` on `#9a6b4f`) and reads as a
smudge rather than a limb. A toy on its side wants its legs continuing the body
line with one knee bent, below the spine, not two stubs above it.

**There is no break between head and body.** The cap runs `x 2-6`, the face
`6-13`, the torso `12-23` — three abutting blocks with overlaps and no gap, so
the silhouette is one continuous 24-pixel bar. That is why it reads as a loaf at
small sizes. One column of background, or one dark pixel of shoulder between
face and torso, would separate them for nothing.

**The far end floats.** Rows 12 and 13 are occupied from x 0 to x 23 and then
stop; `x 24-26` has nothing on the bottom two rows. The body touches the boards
along most of its length and then the back end is two pixels up in the air.

None of that is a redraw. It is three small edits to one function and I would
make them before anything else in §3.

**One thing it gets right that is worth keeping:** the orientation is driven by
`c.dir`, and because the toys always face the player the head always ends up
pointing back toward whoever shot it. That is the correct read and I checked
both facings. It is luck rather than design — `away` is the direction of the
throw and `dir` is the facing, and they only agree because of how the toys aim.
A mouse shot in the back while charging away will lie head-first into its own
direction of travel.

### 3.2 The wind-up mouse — **the clearest of the three, and it grows legs**

On its back, four legs up, key still on its belly, the eye visible. It reads at
8x and at 3x — the key is yellow against grey and that single contrast is what
sells it. At 2x it is a grey bar with a yellow dot.

Two faults:

**It has four legs and the living mouse has none.** The living drawing is an
ellipse, a head, a tail and a key — no legs at all, which is right for a wind-up
mouse that ought to have wheels. The corpse grows four 1-pixel posts. A toy that
gains anatomy when it dies is a continuity break, and at one pixel wide those
legs will not survive the first scale change anyway. Four tiny *wheels* on its
side, or just the key and the belly, would be truer and cheaper.

**It loses the tail.** The living mouse's tail is a 7-pixel stroke and it is the
second-most identifiable thing about it after the key; the corpse has a 2-pixel
stub. A limp tail trailing 5-6 pixels would cost nothing and would tie the two
drawings together.

### 3.3 The jack-in-the-box — **this one does not read as dead at all**

This is the worst of the three and it is a gameplay problem rather than an art
one. I rendered the fallen jack beside a *living* jack in its `hide` state,
seated identically:

```
jack, alive and shut   20 x 14   a blue box, lighter band across the top
jack, dead             20 x 14   a blue box, lighter band across the top,
                                 a shut lid, two dents, one pixel of spring
```

At 3x they are the same object. At 2x they are indistinguishable. The game's own
69 checks say the shut phase lasts **2.0 seconds of a 6.7-second cycle** and that
a shut jack is invulnerable — so a blue box on a shelf is already a meaningful
and dangerous thing in this game, and the corpse of a jack is now another one.
For the 1.3 seconds the body lasts, a player who looks away and back cannot tell
whether they killed it or it hid.

The deeper problem is that the whole identity of the character — the round white
head, the red cone hat, the spring — is deleted. The commit says "that is what it
means for this one to be finished with". I disagree: it is what it means for this
one to be *hiding*. A toy that dies by becoming invisible is the fault phase 2
exists to fix, applied to one enemy instead of all three.

What I would draw instead, and it is no bigger than what is there: the lid
**sprung open and bent**, the head slumped out over the lip of the box, the
spring kinked. That is unmistakably dead, unmistakably not the hide pose, it
keeps the red hat on screen, and it is the same number of rectangles.

---

## 4. What else round 2 got wrong or made worse

Beyond the half-finished items in §2 and the drawings in §3:

### 4.1 The hit stops the world and not the soldier

Unfixed, un-numbered in pass 1, one line, and it happens on every kill. During a
hold the simulation clock advances `0.0000`s — I verified that, and it is
genuinely watertight — but `frame()` still sets `artDt = dt` and `draw()` still
calls `playerArt(artDt)`. Over the real 3-frame hold the soldier draws **two
distinct poses** (`lift1`, `lift2`); over a 30-frame hold he draws seven and runs
on into idle. So at the moment of every kill the world stops and the soldier's
firing arm keeps moving. That is the difference between hit-stop reading as time
stopping and reading as a hitch, and it is `artDt = 0` inside the `if`.

### 4.2 The non-lethal hit shake went up without being declared

`Fx.shake(0.8, 0.05)` became `Fx.shake(1.4, 0.07, ...)`. The commit message does
not mention it. It is defensible — 0.8 rounded to zero on most frames — but what
it produces is one frame of one pixel (§2, 3.6), which is the exact thing the
round deleted from the shot. Most bullets in this game do not kill, so this is
now the commonest camera event in the game and it is a dropped pixel. I would
delete it and put the feedback on the toy: the hit flash already exists
(`e.hurt = 0.12`), and two frames of 1px recoil on the toy itself would say
"that landed" far better than nudging the room.

### 4.3 The debris was never re-tuned

Covered in §1. Shard speed `rnd(140, 330)` down to roughly `rnd(90, 200)`, with
more drag, would halve the spread and double the apparent density without
changing the count. 325 x 87 at frame 48 is the number I would put in front of
you.

### 4.4 A corpse-landing shake was added

`Fx.shake(1.2, 0.07, 0, 1)` when the body lands. Nothing asked for it, it is one
frame of one pixel, and it fires 12 frames after the kill shake — so every kill
now has two shakes with a gap between them. It also walks straight into the
branch-1 path in 3.12 whenever anything else is still running. I would delete
it; the four-piece scuff it is paired with is the better half of the idea and is
enough on its own.

### 4.5 The camera retract is fast enough to whip

`LOOK_BACK = 11` fixed 3.9 and I would keep it. The cost is measurable:

```
camera movement per frame, world pixels
  settled run                       3.17
  first four frames of a reversal   25.1, 21.1, 17.8, 15.1
  tapping left/right every 7f       +16.6 / -25.2, eight times a second
```

79 pixels of pan in 67ms, against a camera that otherwise never exceeds 3.2px a
frame. It is a smaller evil than 0.28 seconds of wrong-way lead and I am not
asking for that back. But a per-frame cap on the retract — around 10px — crosses
zero in six frames instead of four and takes the top off the whip, and it is one
`Math.min`. Worth doing only if it reads as a whip to you in motion: I can
measure it and I cannot feel it.

### 4.6 Two small ones, pre-existing, both one line, both about the gun

**The player's bullets are drawn at fractional x.**
`ctx.fillRect(b.x, b.y, ...)` with `b.x = 363.83`. A 5 x 3 rectangle paints
**18 pixels in 4 colours** — two columns of half-tone on the thing that is on
screen most often while you are shooting, in a game whose effects layer opens
with the rule that everything lands on a whole pixel. `Math.round` in the draw.

**The cog is the colour of a collectible.** `#e3c04a` is the key pickup and the
mouse's wind-up key. For a third of a second after every kill the toy throws out
something the same colour as a thing you are meant to run toward. The first
review flagged this and also said it was the bullet's colour — it is not,
bullets are `#ffd36e` — but the pickup collision is real and is unaddressed. A
cooler brass separates them.

---

## 5. The plan's phase 2 list, again

| plan item | round 1 | round 2 |
|---|---|---|
| Enemy deaths — dust, spring, cog, body toppling and fading | done badly | **done; the lying half is good, the airborne half is not drawn** |
| Hit-stop ~3 frames on a kill | working against the debris | **closed, except that the soldier keeps animating** |
| Shake on kills, small, short, scaled | over-applied, no shape | **closed in kind; half its frames are at centre and three sites are 1px** |
| Muzzle flash | minimal | **untouched** |
| Spark where the bullet lands | invisible | **in the right place; still 5 pixels** |
| A kick as he fires | phase 1's | **still phase 1's, still a hard 2px step with no ease** |
| Landing dust | invisible | **closed** |
| Camera look-ahead ~60px, eased | good, one fault | **closed** |
| Squash and stretch on jump and landing | not delivered | **not delivered** |

### Are the two deferred items the right next ones?

**A muzzle flash on the toys' guns — yes, and I would raise it.** `fireAt()`
still has no `Fx` call of any kind. It is the only event in this game with no
visual tell, and it is the one the player most needs: incoming fire is what
costs them wind, and the first they know of it is a `#ff7a5e` circle already in
the air. It is the cheapest fairness win available, it is unambiguously feel
rather than content, and it needs no new art — `Fx.flash` exists and `fireAt`
already has the direction vector. Round 3.

**A graded landing squash — yes, but not next.** The analysis in pass 1 §2.9 is
right and I re-measured the silhouettes to be sure: `land1` is 36 x 35 against
`run1` at 41 x 39, the cap drops five rows, and `rise1`/`rise2` are 35 and 38
against 41 standing, so there is still no stretch anywhere in the game. A
`land0` at squash 8-9 above a second threshold is the right shape of fix. But it
is one more baked pose in a system that needs a round of its own in phase 3, and
it improves a moment that already works, whereas four items in §6 improve
moments that do not. I would put it last in phase 2 or first in phase 3.

**The thing I would put ahead of both** is not on the plan's list and is not an
addition: finish the death. The airborne corpse (§1.2), the white flash (§2,
3.7), the jack's lying pose (§3.3) and the debris spread (§4.3) are all the same
moment, they are all tuning or drawing rather than systems, and together they
are the difference between "something happens when I shoot a toy" and "the toy
came apart". That moment is the one the plan calls the single biggest missing
piece in the game, and it is the only item in phase 2 that is not yet finished.

---

## 6. The findings, ranked

Ranked by what they cost the player, not by how hard they are. **(B)** marks the
two I would hold the phase for; both are inside `drawCorpse` and both are an
hour.

| # | the fix | size | blocker |
|---|---|---|---|
| 1 | **(B)** draw the fallen pose from the corpse's first frame, not from its landing — flat colours for the whole death, no twelve upright frames, no one-frame snap | small | **yes** |
| 2 | **(B)** redraw the jack's lying pose so it is not the live hide pose — lid sprung, head slumped over the lip, spring kinked | a drawing | **yes** |
| 3 | stop the hold showing a white toy: flash the highlight, keep the darks dark, and decay the flash during the hold or spend one frame on it | small | |
| 4 | a muzzle flash on the toys' guns — `fireAt()` has no tell at all | small | |
| 5 | `artDt = 0` while held, so the soldier stops with the world | one line | |
| 6 | the soldier's fallen legs, and a break between head and body | a drawing | |
| 7 | set `dur` in branch 1 of `shake()` too, and let a new shake replace the running direction instead of inheriting it | two lines | |
| 8 | `artDt = 0` around the `[no blend]` diff; move both new thresholds off the edge of their distributions; make the two failure messages name what they missed | small | |
| 9 | give the corpse 3-5 frames of settle instead of 67 of nothing — a 2px bounce, or one last turn of the key | small | |
| 10 | take `OMEGA` off the quarter-turn so half the shake frames stop landing on zero; delete any shake under 1.5px | one line | |
| 11 | re-tune the debris: slower shards, more drag, so it lands near its own feet | one line | |
| 12 | delete the corpse-landing shake and the non-lethal hit shake; put the hit on the toy | two lines | |
| 13 | the muzzle flash: a bright core, then a dimmer and larger ring | small | |
| 14 | the mouse: lose the four legs, keep a trailing tail | a drawing | |
| 15 | `Math.round` the bullets; re-colour the cog off the pickup brass | two lines | |
| 16 | a graded landing squash — one more baked pose | one pose | |
| 17 | cap the camera retract at ~10px a frame, if it reads as a whip to you | one line | |

Items 1, 2, 3, 6 and 9 are all the same twenty seconds of game. If only one
thing is done in round 3, do those.

---

## 7. What round 2 got right

* **It added nothing.** The first review asked for a round that only changed
  code that already existed, and that is exactly what this is. Everything in
  `fx.js` is a modification of something already there plus one spawner and one
  helper, and the 69 gameplay checks are still untouched — which I verified
  rather than assumed.
* **The preroll.** 8 x 9 to 34 x 28 for three lines. The best
  effort-to-visible-result in either round.
* **The lying poses exist at all.** The first review offered a cheap option and
  a right option and recommended the cheap one; the author took the right one,
  and the rusty soldier's fallen drawing is 12 flat colours with no blended
  half-tones, measured. The exact seating came free with it on all three toys.
  That the idea is applied to only half of each death is a gap, not a mistake.
* **The shake budget.** 534 live frames to 128, and the surviving movement is
  mostly 2px rather than 1px. That is the hardest kind of improvement to believe
  without measuring, and it measures.
* **The camera retract.** Seventeen frames to four, with the extension rate
  deliberately untouched. Precisely the fix that was asked for and nothing else.
* **The author found 3.12 himself and tested it.** The test is on the wrong
  branch, but the instinct — fix the latent one, prove it, say in the comment why
  it cannot fire today — is right, and it is why I went looking at the other
  branch at all.
* **The commit message argues with the review it is answering**, and shows the
  measurement when it does. That is the right relationship between an author and
  a reviewer and it is worth naming.

---

## 8. The suites — what they cover and what they do not

```
runTests()  69/69    runArtTests()  36/36    runFeelTests()  27/27 on 117 of 120
```

**`test-game.js` (69)** is the simulation and nothing else: level shape,
movement, aim, combat outcomes, damage, checkpoints, the assist ladder, pickups,
and three full playthroughs. It does not reference `Fx`, `corpses` or `cam.look`,
which is why phase 2 has been able to move so much without moving any of these
numbers. One thing it does not notice: the 60px look-ahead changes which toys
are on screen, and toys wake when they come on screen, so a feel feature does
slightly change when enemies activate. The suite only tests the negative ("toys
off screen stay asleep"), which still passes.

**`test-soldier.js` (36)** measures the hero's atlas and poses by reading
pixels. It knows nothing about `fx.js` and nothing about the three toys.

**`test-feel.js` (27)** covers the hold, the particle cap, debris landing and
resting, whole-pixel particles, the shake's axis and settle and one of its two
overshoot branches, the burst size at the freeze, the cog count, the fade
fractions, the muzzle anchor, the spark's contact point, the camera's lead,
clamp and retract, and reset hygiene. That is a good spread for 27 checks.

What it does not cover, in the order I would add it:

* **The mouse and the jack.** All seven enemy checks do
  `enemies.find(e => e.kind === 't')`. The two toys whose corpses are 67 and 100
  colours, and whose lying poses are brand new, are never killed by the suite.
  The one check that guards the blocker therefore proves the only case that was
  already flat.
* **The airborne half of the corpse.** Every corpse assertion samples after
  `down` is true.
* **The white flash.** Nothing counts the frames the toy is white, which is how
  "two frames" could be written in a commit message and be four on screen.
* **The landing dust.** `Fx.scuff` is new this round and nothing measures it.
* **How much ink is on the screen.** Every effect is asserted by extent or by
  particle count, never by lit pixels, which is why "too small to see" and
  "spread over half the screen" are both invisible to the suite.
* **The shake's direction surviving a second call.** §2 (3.12).

---

## 9. Verdict

**Phase 2 is about three quarters done, and the last quarter is all one
moment.** Round 1 built the layer; round 2 tuned it, and tuned most of it well —
eleven of thirteen findings closed or materially improved, no new systems, no
movement in the gameplay suite, and three of the changes (the preroll, the shake
budget, the camera retract) are improvements I would defend to anyone. The game
is meaningfully better to play than it was at `9975e78`, and the difference is
not subtle.

What is left is that the toy's death is still only half-drawn. For ten of its
twelve airborne frames two of the three toys are soft-edged and three times over
the palette; for all three of the frozen frames the toy is a white block; the
jack's corpse is the same picture as a live jack waiting to pop; and once the
body lands it is a still life for 85% of its life. Each of those is small.
Together they are the one item the plan calls the single biggest missing piece
in the game.

I would not close the phase on round 2 — and I would not close it on §6 items 3
through 17 either. It closes when a player who has never seen this game shoots a
jack-in-the-box and knows, without being told, that it is dead.

**Rounds left: two.** Round 3 is §6 items 1-9: all of it is the kill, all of it
is small, and it should be reviewed, because items 1, 2 and 6 are drawings and
drawings are the thing this project has consistently needed a second pair of
eyes on. Round 4 is the two additions (the toys' muzzle flash, the graded
landing pose) plus the debris re-tune and the leftovers from §6, and it should
close the phase. A fifth only if round 3's redraw opens something I have not
anticipated — and on the evidence of phase 1, where six rounds went into one
character, I would not be shocked.

One note for phase 4, following the first review's. The three frozen frames now
have something in them worth looking at, which makes them a better place for a
sound than they were. The slot is 50 milliseconds and it is the only silence in
the game that is deliberate.

```
69/69 gameplay   36/36 art   27/27 feel (117 runs in 120; two checks, 1.3% and ~0.8%)
```
