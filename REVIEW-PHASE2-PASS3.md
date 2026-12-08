# Phase 2 — third independent review (game design)

I drove commit `fba9daf` on the running page, took every number below off it,
and read `REVIEW-PHASE2-PASS1.md`, `REVIEW-PHASE2-PASS2.md` and the
`d168907..fba9daf` diff first, because this round was written against the
second review's list and judging it any other way would be judging the wrong
thing. I am not reviewing the code as code. I am answering four questions:
**does the kill land now, do the three lying drawings read, what did this
round get wrong, and what should round 4 spend itself on.**

**The round did what it said it would do, and the drawings are the best work
in the phase so far.** The body is the fallen drawing from its first frame,
the jack is redrawn and it is genuinely good, the debris no longer ends as
sixty specks across half the screen, the toys' guns have a tell at last, the
soldier stops with the world, and the corpse flash takes the highlights
instead of the whole toy. Eight of the second review's seventeen items are
properly closed.

**And there is one blocker, and it is the suite again.** `runFeelTests()`
scores **29/30 on a fresh page** and 30/30 on every run after that, every
time. The check that fails is `[no blend]` — the one check in the project that
guards the blocker the first review raised and the second review re-raised.
The commit message says "69 + 36 + 30 green, three times over in one page",
and *in one page* is exactly the measurement that cannot see this: the first
full-frame `getImageData` is what moves the canvas off the GPU, so run 1
compares two frames off two rasterisers and runs 2 and 3 do not. The round-3
warm-up read is **1x1**. A full-size read fixes it; I verified that. §3.1.

**The headline below the blocker is not a drawing.** It is that the three
frozen frames of hit-stop — the frames this whole phase is built to make the
player look at — now show a body with **65–69% of its own pixels painted over
by its own burst.** Round 1 hid the debris behind the body; round 3 has hidden
the body behind the debris. §3.2.

**And the answer to the question about the drawings is the opposite of the one
expected.** The jack — the one there was least confidence in — is the only one
of the three that reads, and it reads because it keeps the character's
signature (white head, red hat) across the cut. The soldier and the mouse both
throw theirs away. §2.

Three suites, run on the page, audio muted via `ts-muted` and `Sfx.muted`
(port 8082 was already serving this working tree, so I used it):

* `runTests()` — **69/69**
* `runArtTests()` — **36/36**
* `runFeelTests()` — **29/30 on a cold page**, 30/30 from the second run on.

---

## 0. How I measured

Same gate as the first two reviews, for the same reason — the browser pane
pauses `requestAnimationFrame` when it is not the visible tab, so everything
here was driven by hand reproducing `frame()` exactly:

```js
if (Fx.held(dt)) artDt = 0; else { artDt = dt; update(dt); }
draw();
```

Four techniques. The first three are the earlier reviews'; the fourth is new
and it is the one that made this review possible.

* **Paint area on a transparent probe**, translated by `-Math.round(cam.x)`,
  for "how much ink is on the screen".
* **Pixel diff of the real frame**, with `artDt` pinned at 0, for anything
  about the corpse. Both earlier traps apply and a third one does — see §3.1.
* **Isolated drawings**: clear a patch of the game canvas, lay a floorboard
  under it, call `drawEnemy` and `drawFallen` directly at identity transform,
  and blow the result up at 2x, 3x, 6x and 12x.
* **Frames pushed out of the browser.** I ran a 40-line HTTP sink on a spare
  port and POSTed PNG strips to it from the page, so I could look at the real
  canvas at play scale rather than describe it from numbers. Every visual
  judgement below — the cut from alive to dead, the three lying poses, the
  landing scuff — came off a strip, not off a count. Recording it because it is
  cheap and the next reviewer will want it: a kill strip, three kinds, at 3x,
  is about ninety seconds of work this way.

**Three-way diffs.** For "how much of the body is covered by the burst" the
diff has to be three frames deep: the frame as it is, the frame with
`Fx.clear()`, and the frame with `corpses.length = 0` as well. Comparing the
first two against a bounding box instead counts the background inside the
body's box as body, and reports 73% where the truth is 65%. My first attempt at
§3.2 was wrong for exactly this reason.

**Cost.** Unchanged and still not a constraint. A quiet frame is 0.1ms and the
cap is 0.2ms against a 16.67ms budget. Everything below that asks for more
debris, longer debris or another baked pose is free.

---

## 1. Does the kill land now?

**More of it than before, and it is now failing in the opposite direction.**
Here is the moment, driven and photographed, a rusty soldier shot from the left
on a shelf:

| frame | what is on the screen |
|---|---|
| **0** | the toy is gone and the fallen drawing is in its place, highlights white. 29 pieces, a 31x20 burst, 106 lit pixels — sitting **on top of** the body. Screen +2,+1. Hold begins. |
| **1, 2, 3** | the same picture, translated +2/+1, then -1/0, then -2/-1. Nothing else moves. |
| 4 | hold releases. Highlights brown again. The body starts to rise. |
| 4–12 | the flat body drifts **up 6px and right 10px**, lying down, in the air. Debris to 74x31. |
| 13 | it lands. A 4-piece scuff. |
| 14–16 | the "bounce": the drawn row goes 206, 206, **205**, 206. One pixel, one frame. |
| 17–53 | the body does not move again, at full opacity, for 37 frames. |
| 54–82 | it fades out, still motionless. |
| 83 | gone. |

**The preroll has overshot.** Three-way diffed on the frozen frames:

```
                     body's own drawn pixels   of which painted over by its own burst
rusty soldier                 226                      148   (65%)
wind-up mouse                 154                      101   (66%)
jack-in-the-box               226                      156   (69%)
```

The first review's §3.4 found the freeze showing "24 particles stacked in a
space smaller than a tile, behind a white rectangle" and asked for the burst to
be run forward so it is already out. Round 2 added three frames of preroll.
Round 3 added a fourth frame **and slowed the shards from `rnd(140, 330)` to
`rnd(95, 210)` with drag** — two changes that pull in opposite directions, and
the slowdown won. The burst is now 31x20 against a body of 26x14, centred on
the same point. The three most valuable frames in the phase show a toy you
cannot see.

The debris retune on its own is right and I would keep every pixel of it — §4.
What is wrong is that the preroll was tuned against the old speeds and was not
retuned with them.

**The topple does not exist any more.** The second review asked for the fallen
drawing from the corpse's first frame and said an in-between could wait. On the
evidence of the strips it cannot wait as long as it looks: the toy cuts from a
16x24 upright silhouette to a 26x14 flat one between two frames, and then
hit-stop parks the eye on the result for 50ms. There is no frame in which the
toy is *going over*. What follows is stranger: the flat body **rises** 6px over
nine frames. A toy that has come apart should fall. See §3.9 — this is the one
place where a previous review's recommendation, taken literally, made the
moment worse, and it is cheap to fix now that the jack has proved how little a
lying drawing costs.

**The shake does not deliver what it asks for.** Measured at every call site,
peak of `Fx.offset()` over the life of the shake:

```
                  asked   delivered   frames the screen moved
kill    (3, 0.18)     3       2                7 of 11
hurt    (4, 0.20)     4       3                9 of 12
landing (2.5, 0.09)   2.5     2                3 of 6
landing (1.5, 0.09)   1.5     1                2 of 6
```

`OMEGA` at 11Hz steps the phase 66 degrees a frame, so the samples walk round
the circle — which was the point, and it worked: half of every shake is no
longer at dead centre. The cost was not noticed. The largest sample of `sin` is
now 0.914 and it lands on the frame where the envelope has already fallen to
0.909, so the peak is `0.83 x amp` and **every shake in the game rounds down
one pixel.** At 15Hz the kill delivered 3 and the hurt delivered 4.

That has a second consequence this round created. The landing gate added in
round 3 reads:

```js
// Under about 1.5px a whole-pixel shake is not subtle, it is absent
// on most of its frames [...]
if (amp >= 1.5) Fx.shake(Math.min(2.5, amp), 0.09, 0, 1);
```

A landing at exactly 1.5 delivers **1px, on 2 frames of 6** — precisely the
thing the comment says the gate exists to exclude. The gate is calibrated in
asked-for pixels and the screen gets asked-for minus one.

And the suite cannot see any of it: `[kill] and the screen is shoved — 2.7px of
shake` reads `Fx.shaking`, which is the envelope, not `Fx.offset()`, which is
the screen. 2.7 reported, 2 delivered.

### What reads, and what does not

**Reads: the lying poses as pictures.** 13 flat colours, no blended half-tones,
no arcs, no strokes, no rotation, for the whole death on all three toys. The
palette argument that held this phase for two rounds is settled and I could not
break it: I killed all three kinds in both facings, diffed each corpse out of
the real frame, and never found a rare colour. The mirroring is an integer
reflection and it holds.

**Reads: the jack.** §2.1. It is the best drawing in phase 2 and it is the
model for the other two.

**Reads: the seating.** I killed all ten toys on the level where they stand and
checked the fallen footprint against the tiles underneath:

```
10 of 10 landed flush, both ends supported, in 15 frames each
```

The second review's "that is luck, not design" note about the 26-wide footprint
tested at the standing centre is answered — `Fx.solid` now probes
`c.x + f.w / 2`.

**Reads: the landing scuff.** Unchanged from round 2 and still the best-tuned
effect in the file. A low spray of pale dashes hugging the boards, graded, from
under both boots. I can pick it out at 3x without being told where to look.

**Reads: the corpse flash.** Highlights only, 4 frames, and in the strips the
toy stays readable through it. The second review's item 3 is closed for the
corpse.

**Does not read: the hit.** And it is the commonest event in the game. §3.3.

**Does not read: the muzzle flash, still.** 23 lit pixels in a 9x7 box,
**identical on all four frames**, because the dim ring's pixels are a strict
superset of the bright core's. §3.11.

**Does not read: the spark, still.** 5 lit pixels at its peak, gone in 10
frames. Third review running. §3.8.

**Does not read as the toy it came from: the soldier and the mouse.** §2.

---

## 2. The three lying drawings

I rendered each one in isolation at 2x, 3x, 6x and 12x against the boards,
beside its own living drawing, and then — the measurement that actually
answered the question — I captured **the last frame in which the toy is alive
and the first frame in which it is dead, side by side, at 5x, for all three
kinds.** That pair is the whole question. A corpse is not judged on its own; it
is judged against the thing the player was looking at a sixtieth of a second
earlier.

The result is clean and it inverts the expectation:

```
                  alive -> dead, what survives the cut
rusty soldier     nothing. cap, rifle silhouette and standing shape all go
wind-up mouse     the key. the round body, the snout and the tail all go
jack-in-the-box   the white head AND the red hat, both intact
```

**The jack is the only one of the three that keeps its signature across the
cut, and it is the only one of the three that reads.** That is not a
coincidence and it is the specification for fixing the other two.

### 2.1 The jack-in-the-box — the best drawing in the phase

At 12x: the head slumped on the boards with its red hat still on, two dark
eyes, a kinked spring, the box, and the lid flung open in three steps. At 3x
the white block with the red top beside the blue box is unmistakable. At 2x it
still reads. Beside a *live, hiding* jack — a plain blue box — there is no
confusion at all. The second review's second blocker is properly closed, and
closed better than it asked for.

Three small things I would change, none of them a redraw:

* **The hat is a blob where the living one is a cone.** `R2(0,8,5,3)` plus
  `R2(1,7,3,1)` is a rounded lump; the living hat is a triangle. The cone is
  the single most characterful shape on this toy and a 5x4 staircase would keep
  it for one extra `fillRect`.
* **The head is a square where the living one is a circle.** `arc(r=7)` versus
  a 7x7 block. One pixel knocked off each corner would cost four `fillRect`s
  and tie the two drawings together.
* **The lid floats.** Its lowest step is on row 5–6 and the box top is row 8,
  so there is a clear row of wallpaper between them. A lid that has been blown
  open is still hinged to something. Touching the box at its near end would
  read as *flung* rather than as *hovering*.

### 2.2 The rusty soldier — a 26x14 brick with a face on it

The round-3 notes say the legs were reworked because he "read as a box with a
face on it". After the rework he reads as a box with a face on it. The legs
*are* better — two tones, a row of boards between them, the lower boot reaching
the floor — but the fault was never the legs.

**The fault is the silhouette.** Rows 4 to 13 are occupied continuously from x2
to x25: cap, face, shoulder column, torso, far leg, near leg, all flat-topped,
all the same height, with no notch anywhere along the top edge. The only break
in the outline is the rifle poking out at the bottom left. The second review
asked for "a break between head and body"; round 3 added
`R2(13, 5, 1, 9, '#6d4833')`, which is an **interior** colour change, not a
silhouette break. At 3x the interior does not survive; the outline does.

Three things, in order of what they buy:

* **Knock the cap off.** A tin soldier whose shako has come off and is lying a
  few pixels away is instantly a dead tin soldier, it breaks the brick into two
  shapes, and it is the same trick the jack's hat is already pulling. Four
  `fillRect`s.
* **Raise the rifle out of the outline.** It is the clearest "soldier" cue in
  the drawing and it is currently hidden along the bottom row where the boards
  are. Lying across him, or propped so one end is above the body line, puts the
  one unambiguous cue into the silhouette.
* **Drop one row out of the middle.** Anything — a bent knee, a gap at the
  waist, the head tipped back a pixel — that stops the top edge being a straight
  line from x2 to x25.

**One thing it gets right:** the cream face block with the dark eye is the
single pixel group a player can match to the living toy, and it is well placed.
Keep it exactly as it is.

### 2.3 The wind-up mouse — the wheels read as boxes, and it shows both its sides at once

Taking the specific question first: **the wheels do not read as wheels.** Each
is `R2(x, 1, 4, 3)` with a 2x1 dark slot in it — a rectangle with a letterbox
in it. At 12x they read as two small crates; at 3x as two grey nubs. A wheel at
this size needs one of three things and has none of them: a round corner, a hub
pixel of a different tone, or a spoke. Knocking the two top corners off each
one, or putting a single dark pixel at its centre instead of a slot, would cost
nothing and would make them turn into wheels.

**The harder problem is that the pose shows both sides of the toy at once.** In
`drawEnemy` the key is drawn at `y - 2` with the comment "key on its back". In
`drawFallen` the mouse is on its back — and the key is drawn **uppermost**,
between the two wheels. A toy lying on its back cannot show you its back. One
of the two has to go, and the choice decides what the drawing is *about*:

* keep the wheels, lose the key, and the drawing is **the underside of a toy
  you have never been allowed to see the underside of** — which is the idea the
  commit message states;
* keep the key, lose the wheels, and it is lying on its side, which is a
  different and duller picture.

I would keep the wheels. The key is already what the player reads at 3x, and
that is a problem rather than a feature: it is the brightest thing on the corpse
and it is the one element that should not be visible at all.

Two more:

* **The head is a dark blob.** `R2(1,5,4,4,'#8c8599')` with a 2x2 `#2b2733` eye
  inside it — the eye is a quarter of the head, so at 3x the whole snout reads
  black. The living mouse's head is a pale 4px circle with a small eye near its
  edge. Move the eye to the top corner and the head comes back.
* **The body is a rectangle where the living one is an ellipse.**
  `R2(2,4,16,6)` with flat ends. Two pixels off each of the four corners and the
  fallen mouse would have the living mouse's outline, which is the one thing
  that would make the cut read.

The tail is genuinely improved — two steps trailing 6px instead of a 2px stub —
and the four one-pixel legs are rightly gone.

---

## 3. The findings, ranked

Ranked by what they cost the player, not by how hard they are. **(B)** marks
the one I would hold the phase for.

| # | the fix | size | blocker |
|---|---|---|---|
| 3.1 | **(B)** warm the canvas with a full-size read, not a 1x1 one, so `[no blend]` passes on a cold page | one line | **yes** |
| 3.2 | retune the preroll against the new shard speeds — the freeze shows a body two thirds buried in its own burst | one number | |
| 3.3 | the *living* toy's hit flash is still a solid white body for 8 frames | small | |
| 3.4 | every shake delivers one pixel less than it asks for | one line | |
| 3.5 | the muzzle flash is 3.2px behind the barrel whenever he is running | one line | |
| 3.6 | a new shake re-strikes the running one at full amplitude and takes its axis | two lines | |
| 3.7 | the corpse is a still life for 81% of its life; the new bounce moves one pixel for one frame | small | |
| 3.8 | the spark is still 5 lit pixels — raised in both previous reviews | small | |
| 3.9 | one in-between pose per toy, so the toy is seen going over | three drawings | |
| 3.10 | the toys' muzzle flash is anchored to the toy's navel, and the suite asserts that | one line + one test | |
| 3.11 | the muzzle flash's bright core is a strict subset of its dim ring, so nothing changes shape | small | |
| 3.12 | the kill is about half smoke, and five of the ten toys shed no spring | small | |
| 3.13 | the camera retract whips — 237 screen pixels in 67ms | one `Math.min` | |
| 3.14 | the enemy bullet's hitbox is 2.2px right and 2.1px below where it is drawn | one line | |
| 3.15 | the enemy knock is a flat 2px for 6 frames with no ease in or out | one line | |

### 3.1 (B) The feel suite is 29/30 on a cold page, and the commit says 30

This is deterministic, not flaky. On a freshly loaded page:

```
run 1 of runFeelTests()   29/30   FAIL [no blend]
run 2                     30/30
run 3                     30/30
```

Reloading and repeating gives the same thing every time. Running the other two
suites first does not help — I ran `runTests()`, `runArtTests()` and
`runFeelTests()` in that order on a cold page and `[no blend]` still failed —
because `test-soldier.js` reads pixels off its own offscreen canvases, so the
**game** canvas's first full-size readback is still the one inside `[no blend]`.

The failure message, verbatim:

```
FAIL [no blend] the fallen toy is drawn in flat colours, not blended ones —
  the canvas drew the same frame two different ways (134597 pixels), so this
  measured the renderer, not the drawing; 387 distinct colours, over the limit
  of 24; 66 colours appear once or twice, over the limit of 4 - that is
  blending [diff 640x360 at 0,0, kind=t life=1.10 down=true alpha=1.00]
```

**The diagnosis in the commit message is right.** `getImageData` forces the
canvas off the GPU and the two rasterisers disagree by one unit per channel on
the wallpaper gradient. The precondition added to catch it works — it caught
it, which is why I could find this in five minutes rather than spending an
evening the way the author did.

**The fix is one size short.** The warm-up is

```js
draw(); ctx.getImageData(0, 0, 1, 1);
draw();
```

and a 1x1 read does not trigger the backend switch. The first **full-frame**
read does, and that read is `withBody` — the first of the pair being compared.
Measured on a cold page, with `artDt` pinned:

```
after the shipped 1x1 warm-up, first full-frame pair      139941 pixels differ
every full-frame pair after that                               0 pixels differ
```

Change the warm-up read to `ctx.getImageData(0, 0, game.width, game.height)`
and the suite is 30/30 on a cold page. I verified that directly: reload,
`draw()`, one full-size read, `runFeelTests()` → **30/30**.

Two more things about this check, and they matter as much as the fix:

* **The failure message argues with itself.** It says "this measured the
  renderer, not the drawing" and then reports "387 distinct colours ... that is
  blending" in the same sentence. The first clause invalidates the other two.
  When a precondition fails, the measurement it guards should not be printed at
  all — it is not a measurement, it is noise with a number on it. This is the
  third review in a row with a finding about a failure message in this suite,
  and the project's own rule from pass 1 §3.11 applies: a message that can be
  read the wrong way is how people learn to stop reading failures.
* **"Three times over in one page" is the measurement that cannot see this.**
  Run 1 warms the canvas for runs 2 and 3. The suite needs running on a fresh
  page, once, the way a person actually runs it — and that is worth writing down
  next to the number in the commit message, because this is the third round in
  which the suite's own honesty has been a finding.

I am calling this a blocker on the project's own terms rather than on mine. Two
rounds of this phase were held for a palette blocker. The single automated check
that guards it reports red the first time anybody runs it, and reports red *with
a sentence saying the drawing is blended*. Phase 2 cannot be signed off on that.

### 3.2 Hit-stop now shows the body buried in its own burst

The numbers are in §1. 65%, 66% and 69% of each fallen drawing's own pixels are
painted over by the burst on the three frozen frames.

The cause is two round-3 changes pulling against each other. Slowing the shards
to `rnd(95, 210)` with `drag: 0.9` was right — it is in §4 and I would keep it.
But `Fx.preroll(spawnedAt, 4)` was tuned when shards left at up to 330px/s: four
frames at the old speed moved a shard up to 22px, and at the new speed it moves
it up to 14px. The preroll got one frame longer and the thing it was advancing
got a third slower.

Three options, in the order I would try them:

* **Preroll further.** Eight frames at the new speeds puts the burst where four
  frames at the old ones did. It costs nothing — `preroll` is the same
  integrator and the particles are not aged by it.
* **Spawn on the rim, not the navel.** `Fx.shards(x, y, ...)` takes the toy's
  centre and jitters by ±2 and ±4. Spawning each shard on the perimeter of the
  toy's box, moving outward, leaves a hole where the body is. This is the
  version that would also look best in motion, and it is a few lines in
  `shards()`.
* **Keep the fast launch and add the drag.** `rnd(140, 330)` with `drag: 2.0`
  clears the body in the first three frames and still lands near its own feet,
  which is both things at once.

While in there: `Fx.dust` is spawned at the same centre with `grow: 1`, and in
the strips the cream puff sits squarely on the toy's face through the whole
freeze. Spawning the dust slightly **above** the body, where a puff belongs,
would take most of this finding away on its own.

### 3.3 The living toy's hit flash is still a solid white body, for eight frames

This is the one I would fix first after the blocker, because it happens more
often than anything else in the game. The rusty soldier has 2 hp and the jack
has 3, so most bullets that connect produce this and not a kill.

Measured on the real frame, a rusty soldier hit and surviving:

```
frames the toy is white            8   (e.hurt = 0.12)
white pixels, every one of them  101   (no decay at all, then off)
```

`drawEnemy` still does `flash ? '#ffffff' : '#9a6b4f'` on the base tin and
`flash ? '#fff' : '#c9a98f'` on the head. The first review's §3.7 named this
exact fault — "a white silhouette held for an eighth of a second says *this was
removed*" — and round 3 **fixed it on the corpse**, where the body is already
lying down and the pose change has done the announcing, and left it on the toy
that is still standing, where it is the only announcement there is. The fix has
already been written: `drawFallen`'s `lit = col => flash ? '#ffffff' : col`
applied to highlights only. The same two lines in `drawEnemy` would close it.

Round 3 added a 2px knock on the toy as well, which was the right instinct — see
3.15 for what is wrong with the knock itself.

### 3.4 Every shake delivers one pixel less than it asks for

Numbers in §1. Three fixes, any one of which works:

* add a pixel to each call site (3→4, 4→5, 2.5→3.5, and raise the landing gate
  to 2.5 so the smallest landing shake still delivers 2);
* start the oscillation at the peak instead of at zero — `Math.cos` in place of
  `Math.sin` — so the first drawn frame of a blow is the full amplitude, which
  is also where a blow wants its energy;
* better, and it is the shape the second review already offered: make the first
  half-cycle a shove and decay monotonically back. A hit is a displacement that
  recovers, not a vibration. It would let the amplitudes come *down* while
  reading as more force, and it removes the sampling problem entirely because
  there is no longer a sine to sample.

I would take the third. It is the one that makes the kill feel like a punch
rather than a buzz, and at 3x on pixel art a monotonic shove reads much better
than a three-cycle ring.

A note on what the change to 11Hz actually bought. Over 30 seconds of
run-and-fire — running right, firing on a 9-frame cycle, jumping, turning round
every 7 seconds, 9 kills, 160 shots:

```
frames with a live shake                    168 / 1800
frames where the screen actually moved      115
   of those, by exactly 1px                  69
   by 2px or more                            46
largest offset                                3px
largest frame-to-frame jump                   4px
```

The share that is a single pixel is higher than round 2's, but I would **not**
read that the way the second review read the equivalent number, and I want to
say so plainly: round 2's 1px frames were the tail of white noise, and these are
the tail of a decaying oscillation. A 1px frame at the end of a shake is a
settle, not a twitch. The problem is not that there are more small frames. The
problem is that the big frames are one pixel smaller than they were asked to be.

### 3.5 The muzzle flash is 3.2 pixels behind the barrel whenever he is running

New, and it is on the game's core action. `shoot()` is called from the player
block of `update()`, which runs **before** `moveBody(player, dt)`. So the flash
is placed at `player.x + m.x` using the pre-move `player.x`, and `draw()` blits
the rifle at the post-move one. Measured over 180 frames of running and firing,
the gap between the flash and the muzzle mark of the pose actually on screen:

```
standing still            0.00 px      every shot
running right            -3.17 px      every shot
running left             +3.17 px      every shot
```

3.17px is exactly one frame at `RUN = 190`. At 3x that is ten screen pixels of
flash trailing behind the gun, on every shot, for the whole time the player is
doing the thing the game is about. The first review called the muzzle anchor
"phase 1 paying off"; it pays off standing still and loses most of a tile in
motion.

The suite cannot see it: `[muzzle] the flash sits on the muzzle, not on his
chest` does `step(20)` standing still. Adding `keys.right = true` to that check
would catch it, and would have caught it in round 1.

One line: place the flash after `moveBody`, or add `player.vx * dt` to its x.

### 3.6 A new shake re-strikes the running one at full amplitude and takes its axis

Round 3 rewrote `shake()` to drop the early-return branch, which was right — the
second review's branch-1 bug is gone and I could not reproduce it. But the
replacement has a live consequence of its own:

```js
const t = Math.max(sh.t, secs);
sh = { t, dur: t, amp: Math.max(amp, sh.t > 0 ? sh.amp : 0), dx: dx / d, dy: dy / d };
```

`dur` is set to `t`, so the envelope `sh.t / sh.dur` is reset to **1** by every
new call. A small shake arriving under a big one therefore does not merely
inherit the big amplitude — it **restarts it at full strength, on the small
shake's axis**. Demonstrated:

```
Fx.shake(3, 0.18, away)   // a kill
one frame
Fx.shake(1.2, 0.09, down) // landing on a platform

asked for            1.2px, downward, 3 frames
delivered            2px, downward, 8 frames
and the kill's horizontal shove is gone from the remaining 8 frames
```

Landing within a few frames of a kill is an ordinary thing to do in this game;
so is killing something while a hurt shake is ringing, which inflates the kill
from 2px to 3px. The second review's finding was that a small shake discarded
its own axis and took the big one's. Round 3 inverted it: now the big shake
discards its axis and takes the small one's. Either way the axis is thrown away
in the case the axis exists for.

What I would do: keep `amp` at the larger of the two, keep the newest direction,
but **do not reset `dur`** — carry the envelope across, so a new blow adds to a
ring rather than restarting it. Two lines, and it needs a check: "a landing
during a kill shake does not restart the kill shake".

### 3.7 The corpse is a still life for 81% of its life, and the bounce is one pixel

The second review asked for "3-5 frames of settle instead of 67 of nothing — a
2px bounce, or one last turn of the key". Round 3 added `c.bounce = 1` with
`c.vy = -54`. Traced by **drawn** row, which is the only row that matters:

```
frame   12   13   14   15   16   17 ... 82
row    204  206  206  205  206  206 ... 206
```

`-54px/s` against gravity of 1500 is an apex of **0.97px**. The whole bounce is
one pixel, on one frame, and `Math.round` eats most of even that. Out of 83
frames of corpse, 16 have motion in them and 67 do not — 81%, against round 2's
85%. The 4-piece scuff it spawns is doing all the work, and it is doing it well;
the bounce itself is not on screen.

`c.vy = -110` would give a 4px hop over 6 frames and would actually be visible.
Better still, and cheaper than it sounds now that `drawFallen` exists: one
settle frame per toy — the soldier's cap rocking, the mouse's wheels giving a
last turn, the jack's spring sagging — played once on landing. The body is on
screen for 1.35 seconds and spends 0.63 of them motionless at full opacity
before the fade even starts.

### 3.8 The spark is still five pixels

Measured on a transparent probe, lit pixels per frame from the hit:

```
3  4  4  4  5  4  2  2  2  1  0
```

Five pixels at its peak, gone in 10 frames. It is in the right place, it is
jittered, and it is struck on the tin — all three of the first review's
mechanical complaints are closed. The complaint that was never mechanical is
not: **the commonest feedback event in this game is still its faintest thing**,
and this is the third review to say so.

It is also now competing for attention with the knock and the white flash that
land on the same toy in the same frames, which is an argument for fixing 3.3
first and then deciding whether the spark still needs more.

If it does: `n = 9` instead of 5, lives of 0.10–0.22 instead of 0.07–0.17, and
one 2x2 piece among the 1x1s. All three are free.

### 3.9 Nothing is ever seen going over

The second review wrote: "Add one in-between drawing per toy later if the
transition wants selling; it does not need one to be better than this." That was
right about *round 3* and wrong about *phase 2*, and the evidence is the
alive/dead pair at 5x in §2.

What the player sees is a hard swap between two silhouettes, followed by a 50ms
freeze on the second one, followed by the flat body rising 6px into the air.
Three things fall out of that:

* **The freeze is spent on the wrong frame.** Hit-stop exists to let the eye
  land on the moment of impact. The moment of impact is the toy *starting to go
  over*, which does not exist as a frame.
* **The throw now reads wrong.** `vy: -150` was added in round 2 when the body
  was still drawn upright in the air, where rising read as being knocked off its
  feet. A body already flat on its side rising six pixels reads as levitation.
  Either give it a frame in which it is tilting while it rises, or cut `vy` to
  about -60 and let it mostly skid.
* **The drawings are now cheap.** That is the real argument. `drawFallen` is
  three functions of `fillRect` calls and the jack proves a good one takes an
  afternoon. One tilted in-between per toy, held 2–3 frames before the flat
  pose, would cost three more and would close this, 3.2 and half of 3.7 at the
  same time.

I would schedule this for round 4 rather than treat it as a defect of round 3.
But I would not sign the phase off without it, because "the toy comes apart" is
the plan's single biggest item and there is currently no frame of it coming
apart — only a frame before and a frame after.

### 3.10 The toys' muzzle flash comes out of the toy's navel

This is new this round and it is a real improvement — `fireAt()` had no `Fx`
call at all and now it has a tell, which was the second review's item 4 and the
cheapest fairness win on the board. The anchor is wrong, though:

```
rusty soldier, facing left, firing
  toy's box            1448, 196, 16 x 24
  toy's centre         1456, 208
  flash drawn at       1451, 212
  rifle muzzle at      1441, 207
```

The flash is 10px short of the barrel and 5px below it — on the toy's hip. The
`glow` shape spans 9x7, so it just clips the back end of the rifle and misses
the muzzle entirely. For the jack it is worse in kind: `cy(e)` is the middle of
the box, so a jack that is up on its spring fires a flash out of the **box**,
twelve pixels below the head that is shooting at you.

The player's flash is anchored to a mark the art system records while it paints
each pose. The toys do not have a pose system yet — that is phase 3 — but they
do not need one for this: a short table of muzzle offsets per kind, or simply
`cx(e) + dir * (e.w / 2 + 3)` with the right `y` per kind, puts it on the gun.

**And the suite locks the wrong anchor in.** `[muzzle] a toy that fires at you
shows where the shot came from` asserts that the flash is **within 14px of
`cx(e), cy(e)`** — it will fail the day somebody moves the flash to the barrel.
It also calls `fireAt(shooter, 40, 0, 165)`, firing the toy to the right
regardless of which way it is facing, so it cannot see a flash coming out of a
toy's back either. Both are one-line changes to the check.

### 3.11 The muzzle flash still does not change shape

```
frame    0    1    2    3    4
lit     23   23   23   23    0
box    9x7  9x7  9x7  9x7    -
```

The `glow` piece lives 0.065s and the `flash` piece lives 0.04s, so the bright
core does expire a frame before the dim ring. It makes no difference on screen,
because the core's pixels are a **strict subset** of the ring's:

```
glow:  row y from x-3 to x+5;  column x+1 from y-3 to y+3;  x-1..x+3 by y-1..y+1
flash: row y from x-1 to x+3;  column x+1 from y-2 to y+2;  x..x+2   by y-1..y+1
```

Every rectangle in the second is inside a rectangle in the first. Their
velocities differ by 6px/s, which is 0.1px a frame, so they never separate
either. What the player sees is one fixed 9x7 shape for four frames, during
which a few interior pixels change from `#ffe9a8` to `#e09a4a`.

The first review asked for "a bright core on frame 1 and a dimmer, larger ring
on frame 2". The ring is there and it is larger, but both are on all four
frames. Make the ring **outlive** the core and **start smaller than it ends**,
or give the core a shape the ring does not contain — four corner pixels, a
longer spike along the barrel. The point of a flash is an edge that moves.

The toys' flash uses the same function, so this fix pays twice.

### 3.12 The kill is about half smoke, and five of the ten toys shed no spring

Taking the question about lineage directly. Ink on the frozen frames of a rusty
soldier's death, measured by category on a transparent probe:

```
                       frame 0     frame 8
cream dust               40 px       59 px     (it grows)
tin shards               44 px       44 px
the cog                   9 px        9 px
```

So the puff of `#d9cbb8` is **45% of the burst at the freeze and 57% by frame
8**, and it is the highest-contrast thing in the picture against the dark
wallpaper. The part of the kill that says *mechanism* is one 3x3 cog — nine
pixels — and the rusty soldier does not shed a spring at all:

```js
if (e.kind !== 't') Fx.spring(x - 2, y - 4, -away, '#9aa3b0');
```

Five of the ten toys on this level are rusty soldiers. **Half the deaths in the
game contain exactly nine pixels of clockwork.**

My honest answer to "does it read as a wind-up tin toy coming apart or as a
generic enemy explosion" is: **it reads as a small explosion with one good idea
in it.** The cog is the good idea and the restraint around it is right. The
problem is the ratio. Three changes, none of them a new system:

* **Give the soldier a spring too** — or better, a **key**. He is a wind-up toy
  and he has no visible winder, alive or dead. A single `#a89156` key tumbling
  out of him, the same way the cog does, would say *clockwork* louder than
  anything else available for the price.
* **Cut the dust count and the growth.** `Math.round(9 * bulk)` is ten pieces
  for a soldier, each 2–3px wide and growing by up to 2 more. Six pieces that do
  not grow would halve the smoke and lose nothing.
* **More tin, from the rim.** 3.2 already wants the shards spawned on the
  perimeter. Eighteen becoming twenty-four at the same spread would put the
  balance where it belongs without touching the cap.

One thing to protect while doing it: the cog's new colour `#a89156` is a real
improvement and it separates cleanly from the `#e3c04a` pickup key. Do not
quietly put the brass back.

### 3.13 The camera retract whips

`LOOK_BACK = 11` is unchanged this round and the second review left the decision
to whoever could watch it. I can watch it, and I would cap it. Measured in world
pixels of camera movement per frame:

```
settled run                         3.17
first four frames of a reversal    25.1, 21.1, 17.8, 15.1
tapping left/right every 7 frames  +23, -65, +36, -57, -33, -30
```

79 world pixels in four frames is **237 screen pixels at 3x in 67ms**, against a
camera that otherwise never exceeds 9.5 screen pixels a frame. That is eight
times the normal pan rate and it fires on every direction change, which in a
run-and-gun is constant. The -65 figure is the one I would put in front of you:
a third of the screen slides past in a tenth of a second because the player
tapped a key.

The fix the second review named is the right one and it is one `Math.min`: cap
the retract at about 10 world pixels a frame. It crosses zero in six frames
instead of four — still a quarter of round 1's seventeen — and it takes the top
off the whip without touching the extension rate, which is good and should not
be touched.

I checked the failure I expected and it is not there: pushing into a wall does
**not** fight the player. `resolve()` zeroes `vx`, `want` becomes 0, `wrongWay`
is false, and the lead decays gently from 50px to 11px over 40 frames. That is
correct and it reads well.

### 3.14 The enemy bullet's hitbox is not where the bullet is drawn

```
enemy bullet, in flight
  drawn centre     1454, 210
  hitbox centre    1456.2, 212.1
```

`ebullets.push({ x: cx(e), y: cy(e), w: 5, h: 5, ... })` stores a corner-based
box, and the draw treats `b.x, b.y` as the centre. So the thing that hurts you
is 2.2px right and 2.1px down from the thing you can see — about 7 screen pixels
at 3x, on the one object in the game whose exact position decides whether you
lose a quarter of your wind.

It is pre-existing, but round 3 rewrote that draw call — replacing the `arc` with
two `fillRect`s, which is a genuine palette win and I am glad of it — and kept
the offset. `b.x - b.w / 2` in the push, or `+ b.w / 2` in the draw, depending on
which one you want to be the truth.

### 3.15 The enemy knock is a flat step with no ease

```js
e.kx = (b.vx > 0 ? 1 : -1) * 2; e.ky = 0.09;
```

Traced: the toy is drawn 2px across for **six frames** at a constant offset and
then snaps back in one. The second review asked for "two frames of 1px recoil on
the toy itself"; what shipped is six frames of 2px, which is long enough to read
as the toy having *moved* rather than having been *hit*, and the snap back is a
second event.

2px on frame 1, 1px on frames 2–3, zero after, would be both shorter and
smoother, and it would sit better with the hit flash if 3.3 shortens that too.

Two small things while in there: `e.ky` is a timer with a velocity's name, which
will confuse somebody in phase 3; and it goes to `-0.01` before it is cleared,
which is harmless but means `e.ky > 0` and `e.kx !== 0` disagree for one frame.

---

## 4. What round 3 got right

Longer than the equivalent section in the last two reviews, because this round
earned it.

* **The jack.** The second review asked for the lid sprung, the head slumped and
  the spring kinked, and called it a blocker. What came back reads at 2x, is
  unmistakable beside a hiding jack, and keeps the red hat on screen. It is the
  best drawing in phase 2 and it is the thing the other two should be measured
  against.
* **The fallen pose from the first frame.** Both earlier reviews converged on
  this and it is right: the resolution no longer changes halfway through a
  death, the mouse no longer cuts from a 67-colour ellipse to a 5-colour pixel
  drawing, and the palette blocker that held two rounds is closed on the
  evidence rather than on the claim. I diffed all three kinds, both facings, and
  found no blended pixel.
* **The debris retune.** `rnd(140, 330)` to `rnd(95, 210)` with drag took the
  spread at frame 48 from 325x87 to 173x83 and nearly doubled the apparent
  density for the same count. This was the second review's item 11 and the first
  review's §1 complaint that nobody had ever given a number to. It is closed,
  and 3.2 is a consequence of closing it rather than a reason to undo it.
* **The seating, properly tested this time.** The ground probe moved to the
  fallen footprint's centre, and all ten toys on the level land flush with both
  ends supported.
* **The corpse flash on the highlights.** Four frames, readable throughout, and
  the `lit()` helper is exactly the right shape of fix. It needs copying into
  `drawEnemy` — 3.3 — but the hard part is done.
* **`artDt = 0` while held.** Verified: one pose held for the whole freeze. The
  world and the soldier stop together now.
* **The toys' guns have a tell.** The anchor is wrong (3.10) but the event
  exists, and "a red dot appears in mid-air with nothing to say where it came
  from" was the worst fairness problem in the phase.
* **The enemy bullets are `fillRect`s.** Nobody asked for it. It takes one more
  `arc` out of the frame and it makes phase 3's job smaller.
* **The cog off the pickup brass**, and the player's bullets rounded.
* **The investigation of the renderer artefact.** The diagnosis is correct, the
  precondition is the right instrument, and writing the whole thing down in the
  commit message is what let me find the remaining gap in five minutes. The fix
  being one size short does not make the work wrong — it makes it unfinished.
* **Nothing moved in the gameplay suite.** 69/69, untouched, three rounds
  running, while most of the feel layer has been rewritten under it. That is the
  architecture decision from round 1 continuing to pay.

---

## 5. The plan's phase 2 list, after three rounds

| plan item | round 1 | round 2 | round 3 |
|---|---|---|---|
| Enemy deaths — dust, spring, cog, body toppling and fading | done badly | lying half good, airborne half not drawn | **flat throughout and well seated; the toppling is now absent entirely, and the body is buried in its own burst for the frames that matter** |
| Hit-stop ~3 frames on a kill | fighting the debris | closed, but the soldier kept animating | **closed** |
| Shake on kills, small, short, scaled | over-applied, no shape | closed in kind, half its frames at centre | **shaped, and every call site delivers a pixel less than it asks for** |
| Muzzle flash | minimal | untouched | **bigger, still one static shape for four frames, and 3.2px behind the gun while running** |
| Spark where the bullet lands | invisible | right place, still 5 pixels | **still 5 pixels** |
| A kick as he fires | phase 1's | phase 1's | **still phase 1's** |
| Landing dust | invisible | closed | **closed; the shake under it is gated one pixel too low** |
| Camera look-ahead ~60px, eased | good, one fault | closed | **closed; the retract whips** |
| Squash and stretch on jump and landing | not delivered | not delivered | **not delivered** |

---

## 6. The four questions, answered directly

**1. The three lying drawings.** The jack — the one there was least confidence
in — is the best of the three and the only one that reads at 2x. The soldier and
the mouse do not read as the toys they came from. The reason is in §2 and it is
one sentence: the jack keeps its signature across the cut and the other two
throw theirs away. The soldier's silhouette is an unbroken 26x14 brick because
the rework added an *interior* colour break where the outline needed one; the
mouse's wheels read as two little crates, and it is showing you its underside
and its back at the same time. All three fixes are small and all three are
listed.

**2. Does the death read as a wind-up tin toy coming apart?** Half. Cream dust
is 45–57% of the burst's ink, the only mechanical signifier is a nine-pixel cog,
and five of the ten toys on this level shed no spring at all. The idea is right
and the ratio is wrong. Give the soldier a key, cut the dust, spawn the shards
off the rim — §3.12 and §3.2 are the same fix seen from two sides.

**3. Hit-stop, shake and look-ahead, in motion.**

* **Hit-stop: the length is right, the content is not.** Three frames is the
  right number and the hold is watertight. But the frame it freezes is the frame
  *after* the death, and two thirds of the body in it is covered by debris. Fix
  §3.2 and §3.9 and the same three frames will be worth twice as much without
  changing the hold by a sixtieth of a second.
* **Shake: one pixel too small everywhere, and it restarts itself.** The kill
  asks for 3 and the screen moves 2; the hurt asks for 4 and moves 3. And any
  small shake arriving during a big one restarts the big one at full strength on
  the small one's axis. §3.4 and §3.6. The shape is right now — this is tuning,
  not redesign.
* **Look-ahead: the lead is the best feature in the phase; the retract is too
  fast.** 60px, 0.42s to extend, and it genuinely changes how it feels to run
  right. Coming back it moves 25 world pixels in one frame against a settled
  3.17, and tapping left and right swings the room 65 pixels in seven frames.
  Cap it at 10. §3.13.

**4. Is a graded landing squash the right next priority?** **No, and I would put
it last in phase 2 rather than first in round 4.** I re-measured the silhouettes
to be sure, and the earlier reviews are right: `land1` is 36x35 against `run1`
at 41x39, the cap drops five rows, and nothing in the game is ever taller than
41, so there is no stretch anywhere and no room in the frame to add one upward.

Three reasons for leaving it:

* **It improves a moment that already works.** The landing is currently the
  best-felt moment in the game — a real squash, graded dust, graded shake — and a
  second baked pose makes a good thing slightly better. Everything in §3.2 to
  §3.5 makes a bad thing stop being bad.
* **It is one more baked pose in a system that gets a round of its own in phase
  3**, where nine more characters need the same treatment and the cost of a
  landing pose is amortised across all of them.
* **A stretch is not available at this resolution and the plan should say so.**
  The plume is already on row 0 of a 64x56 frame. The honest version of "stretch"
  here is **narrower, not taller** — a `rise0` at the same 41 height but about 30
  wide, arms in and legs together, held two or three ticks off the ground. That
  is a different drawing from the one being planned and it is worth writing down
  before it is drawn.

**What I would put ahead of it**, in order: the suite (§3.1), the hit-stop
frames (§3.2), the living toy's white flash (§3.3), the shake's missing pixel
(§3.4), and the running muzzle flash (§3.5). Those five are a day between them
and four of them are one line each. Then the three in-between poses (§3.9), and
then the landing squash.

---

## 7. Where I think a previous review was wrong

Asked for, so: two places.

**The second review's "one in-between drawing per toy later if the transition
wants selling; it does not need one to be better than this".** It was right that
drawing the fallen pose from frame 0 was better than cutting to it at frame 16.
It was wrong that the in-between is optional, and §2's alive/dead pairs are why:
the cut is now the whole death, it is the frame hit-stop parks on, and there is
no longer any frame in the game in which a toy is going over. "The toy comes
apart" is the plan's single biggest item. Round 3 took the advice exactly as
written and the result is that the phase's headline moment has no middle.

**The second review's reading of the 1px shake frames.** It treated "most of
what is left is 2px or more instead of 1px" as the clearest *this feels better*
number in the round. I do not think that metric survives the change from white
noise to a damped oscillation: a 1px frame at the tail of a decaying sine is a
settle and a 1px frame of white noise is a dropped pixel, and counting them
together makes the second kind of improvement look like a regression. I have
given my own numbers in §3.4 and I would not have anybody chase that count down.

Both of those are disagreements about judgement, not about measurement. Every
number in both earlier reviews that I re-took, I reproduced.

---

## 8. The suites

```
runTests()  69/69    runArtTests()  36/36    runFeelTests()  29/30 cold, 30/30 warm
```

`test-feel.js` grew from 27 checks to 30 and the three new ones are the right
three: the soldier holding one pose through the freeze, the body landing on its
side, and the toys' gun having a tell. The `[hold]` threshold moved off the edge
of its distribution and the reasoning is written down. The `[no blend]`
precondition is a genuinely good instrument. This is a better suite than it was.

What it still does not cover, in the order I would add it:

* **A cold page.** §3.1. Whatever else changes, the number in the commit message
  has to come from a first run.
* **The mouse and the jack, still.** Every enemy check is
  `enemies.find(e => e.kind === 't')`. The two toys with the brand-new lying
  poses are still never killed by the suite, and `[no blend]` therefore still
  proves only the case that was already flat.
* **Lit pixels.** The second review asked for this and it is still absent. Every
  effect is asserted by extent or by particle count, never by ink, which is why
  §3.12's "half the burst is smoke" and §3.2's "two thirds of the body is
  covered" are both invisible to 30 green checks.
* **The screen, rather than the envelope.** `[kill] and the screen is shoved`
  reads `Fx.shaking`. Reading `Fx.offset()` would have caught §3.4.
* **The muzzle anchor while moving.** One line in an existing check — §3.5.
* **The shake's envelope surviving a second call.** §3.6.
* **The toys' flash anchored to the gun rather than to the navel**, once §3.10
  is done, and the current check rewritten rather than kept.

---

## 9. Verdict

**Phase 2 is close, and what is left is smaller than what was left after round
2 — but it is not closeable on this commit.**

Round 1 built the layer. Round 2 tuned it. Round 3 drew it, and the drawing is
where the phase finally has something to be proud of: three flat, palette-clean
lying poses, one of them genuinely excellent, from the first frame of the death,
seated correctly on every toy on the level, with the debris retuned underneath
them and no movement anywhere in the 69 gameplay checks. The game is better to
play than it was at `d168907`.

It does not close for one hard reason and one soft one.

**The hard reason** is that the suite reports 29/30 the first time anybody runs
it, with a failure message that says the corpse is blended, and the commit says
30. This project has spent two rounds holding a phase for a palette blocker; the
check that guards it cannot be left reporting red and arguing with itself. It is
one line.

**The soft reason** is that the three frames hit-stop exists for are still not
showing the thing they exist to show. Round 1 hid the debris behind the body.
Round 3 hides the body behind the debris. And between the living toy and the
flat one there is now no frame at all — the toy is standing, and then it is down,
and the freeze lands on the second of those rather than between them. Fixing
both is one number (`preroll`) and three small drawings, and after that I think
a player who has never seen this game will watch a toy come apart and know what
they are looking at. That is the bar the second review set and it is the right
one.

**Rounds left: one, if round 4 is disciplined.** §3.1 through §3.5 are five
fixes, four of them one line, and they are the whole difference between "the
feedback is correct" and "the feedback is good". §3.9's three drawings are the
difference between a swap and a death. Everything else on the list — the spark,
the smoke ratio, the camera cap, the bullet hitbox, the knock ease — is an hour
between them. The graded landing pose goes last, or goes to phase 3.

One note for phase 4, following the two before it. The slot is unchanged and it
is still the best one in the game: three frames of frozen silence, now with a
shake moving a still picture across them. The one new thing I would add to the
brief is that there are **two** holds — `Fx.hold(0.05)` on a kill and
`Fx.hold(0.045)` when you are hurt — and both come out as exactly three frames.
If those are meant to be different lengths they are not, and if they are meant
to be the same they should say so.

```
69/69 gameplay   36/36 art   29/30 feel on a cold page, 30/30 warm
```
