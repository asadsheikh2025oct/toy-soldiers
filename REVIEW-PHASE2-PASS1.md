# Phase 2 — first independent review (game design)

I played and drove commit `9975e78`, took every measurement below off the
running page, and read `fx.js` and the changed parts of `game.js` before
opening the commit message or any of the six phase 1 reports. I am answering
one question: **does this game feel better to play now, and what is worth
changing next.** I am not reviewing the code as code.

**It does feel better.** Before this commit, killing a toy produced nothing at
all — the sprite stopped being drawn. That was the worst moment in the game and
it is no longer the worst moment in the game. The architecture is also right:
`fx.js` knows nothing about this game, hit-stop is a decision taken outside
`update()`, and the 69 gameplay checks are genuinely untouched. Round 1 bought
the right thing.

**One blocker.** The toppling corpse is drawn with `ctx.rotate` at angles that
are not axis-aligned, and canvas anti-aliases it. For three of the five frames
of every topple the body is painted in **169–241 distinct colours** where the
upright toy uses **11**. Phase 1 settled a 54-colour palette and
`image-rendering: pixelated`; the one new drawing in phase 2 abandons both, and
it does it on the single moment the phase exists to sell. Measurements in §3.1.

**Thirteen findings, ranked in §3.** Six of them say round 1 did something
wrong rather than left something out, which is what I was asked for. The
headline is in §1, and it is not the one I expected: the kill is not too small.
It is too **white**, too **scattered**, and it hides its own best three frames.

Three suites run here, in `index.html`, audio muted via `ts-muted` and
`Sfx.muted`:

* `runTests()` — **69/69**
* `runArtTests()` — **36/36**
* `runFeelTests()` — **18/19**, and the nineteenth is a coin flip. See §3.11.

---

## 0. How I measured

Everything in this report came off the real page at `http://localhost:8082`,
not off a shim. The browser pane pauses `requestAnimationFrame` when it is not
the visible tab, so every sequence below was driven by hand, reproducing
`frame()` exactly:

```js
if (!Fx.held(1/60)) update(1/60);
draw();
```

That gate matters more than it looks. Drive `update()` alone and hit-stop
cannot be observed at all; drive `update()` without `draw()` and `playerArt`
never runs, because it is called from `drawPlayer`. Several of the findings
below only exist in the gap between those two.

Four techniques, so these numbers can be re-checked:

* **Paint area on a transparent probe.** `Fx.draw(probeCtx)` onto a blank
  canvas and count pixels with `alpha > 0`. This is the only honest way to ask
  "how much ink does this effect actually put on the screen", and it is
  immune to the world behind it.
* **Pixel diff of the real frame.** `draw()`, read back, remove one thing
  (`corpses = []`), `draw()` again, diff. **Trap worth recording:** `Fx.offset()`
  is random per call, so if any shake is live the two draws differ by the whole
  world layer and the diff is 140,000 pixels of nothing. Either sample after the
  shake has expired or `Fx.clear()` first. My first two attempts at §3.2 were
  wrong for exactly this reason.
* **Silhouettes off the atlas.** `Soldier.sheet.blit` into a 64×56 canvas and
  take the alpha bounding box. This is how §2.9 is settled.
* **Frame strips.** Crop the live canvas each frame into a grid and look at it
  at 5× — because "does the kill land" is a question about what the eye does,
  and no amount of counting answers it on its own.

Everything else is `Fx.list`, `Fx.count`, `Fx.holding`, `Fx.shaking` and
`corpses`, which the author exposed and which made this review much faster than
the phase 1 ones.

**A note on cost, since the plan raises it.** The particle cap is not the
constraint and nothing here is near one. Median frame cost, 200 frames each:

```
quiet frame            0.10 ms   (p95 0.20)
260 particles, the cap 0.20 ms   (p95 0.40)      budget: 16.67 ms
```

Holding the cap full costs **a tenth of a millisecond**. Every recommendation
below that asks for *more* debris or *longer-lived* debris is free. The
GrassHopper lesson does not apply to this file.

---

## 1. Does the kill land?

Honestly: **about half of it lands.** Something clearly happens now, and that
alone is the difference between a dead game and a live one. But the moment
itself is mis-shaped, and the mis-shaping is consistent — every part of the
kill is loudest at the wrong time.

Here is the moment, frame by frame, driven and photographed:

| frame | what is on the screen |
|---|---|
| 0 | the toy, alive |
| **1** | the toy goes **solid white**. 24 pieces spawn in an **8×9 pixel** area, under it. Hold begins. |
| **2, 3** | identical. Nothing moves. The debris is still an 8×9 clump. |
| 4 | hold releases. Still white. Debris begins to leave. |
| 8 | still white-ish. Debris in a 75×32 box. Body at ~22°. |
| 12 | body brown again, at ~45°, soft-edged. Debris leaving the frame. |
| 20 | body flat. Debris spread over **181×71**. |
| 40 | debris spread over **357×86** — half the screen. |
| 45–100 | body lies still. Debris pops out one piece at a time. |
| 102 | body fades. |

Three things are wrong with that shape, and they are the three biggest
findings in this review.

**The three frames that exist to sell the kill show nothing.** Hit-stop is
there so the player can look at the moment. What the player looks at is a
white rectangle with 24 overlapping particles hidden underneath it, held
perfectly still. I measured the debris bounding box at spawn and at the frame
the hold releases: **8×9 pixels, both times** — because `Fx.update` is called
inside `update()`, and `update()` is exactly what hit-stop skips. The two best
ideas in the commit are cancelling each other out.

**The toy is deleted, not hit.** `drawCorpse` passes `hurt: c.flash` into
`drawEnemy`, which swaps the base tin colour for `#ffffff`. For a 16×24 toy at
this resolution that is not a flash on a toy, it is a white toy. And it lasts
**three frozen frames plus about five live ones** — roughly 0.14s — so for the
whole first quarter of the death you cannot tell *which* toy died. In the strip
the only readable thing on the kill frame is the yellow cog.

**The debris is thin and enormous at the same time.** This is the number I
would put in front of Fahad:

```
the rusty soldier, drawn            369 lit pixels
its debris, at its densest (f8)      98 lit pixels   (27% of the toy)
its debris, area at f8                75 x 32
its debris, area at f20              181 x 71
its debris, area at f40              357 x 86
```

A 16-pixel-wide toy throws its tin **178 pixels to each side**. At no point
does the debris put more than about a hundred pixels of ink on the screen, but
by the time you can see it, it is scattered across a third of the canvas. The
eye reads that as "some specks appeared in the air near where something was",
not as "that toy came apart". A toy coming apart wants the opposite: dense,
close, brief, and *landing near its own feet*.

So: it lands enough to be worth keeping, and nothing about the structure needs
redoing. The spawn numbers, the timings and the flash need re-tuning, and the
corpse needs to stop being rotated through angles the renderer cannot draw.

### What reads, and what does not — specifically

**Reads:** the cog. It is the best thing in the commit. One yellow 3×3 with
moving teeth, thrown clear of the body, visible in every frame of the strip.
"A toy that sheds twelve cogs is a bag of cogs" is right and the restraint pays
off. **One caveat:** `#e3c04a` is also the key pickup's colour and the bullet's
colour, so for a third of a second the kill throws out something that looks
like a collectible. Worth a different brass.

**Reads:** the land-squash on the soldier. Not round 1's work (§2.9), but it is
the best-felt moment in the game and it survives contact with the new dust.

**Does not read:** the impact spark. Measured on a transparent probe: **1 lit
pixel at spawn** (all five sparks are spawned at the same point and overlap),
**5 lit pixels** in a 7×6 box three frames later, **2 pixels** at frame 8, gone
by frame 10. Five single pixels for a sixth of a second, on top of the enemy's
own white hurt flash in the same frames. Most bullets in this game do not kill
— the rusty soldier has 2 hp, the jack has 3 — so **the commonest feedback
event in phase 2 is the weakest thing in it.**

**Does not read:** the landing dust. **38 lit pixels in a 19×6 box** at its
widest, under a soldier drawn 39 pixels wide. In the strip I could not pick it
out at 5× magnification. §3.13.

**Does not read:** the muzzle flash. It is correctly placed — the suite proves
it sits on the barrel, and I confirmed it — but it is **13 lit pixels in a 5×5
cross, identical on all four frames**: no decay, no size change, one colour. It
is a punctuation mark, not a flash.

**Does not read as a toy at all:** the corpse. See §3.1 and §3.2, with
pictures' worth of numbers.

---

## 2. The plan's phase 2 list, item by item

| plan item | verdict |
|---|---|
| Enemy deaths — dust, spring, cog, body toppling and fading | **done, done badly** |
| Hit-stop ~3 frames on a kill | **done, and it is working against the debris** |
| Shake on kills, small, short, scaled to the hit | **done, then over-applied to four other events** |
| Muzzle flash | **done, minimally** |
| Spark where the bullet lands | **done, below the threshold of noticing** |
| A kick as he fires | **already delivered in phase 1; round 1 added nothing** |
| Landing dust | **done, too small to see** |
| Camera look-ahead ~60px, eased | **done, and it is the best new thing in the commit** |
| Squash and stretch on jump and landing | **claimed, not delivered by round 1** |

### 2.1 Enemy deaths — done, done badly

Everything the plan names is present: dust, tin shards, one cog, a spring for
the mouse and the jack, the body toppling, the body fading. The bulk scaling is
real and sensible (`sqrt(w*h)/18`, giving 24 pieces for the rusty soldier, 20
for the mouse, 28 for the jack). The faults are §3.1 through §3.8 and they are
all tuning or drawing, not structure.

### 2.2 Hit-stop — done, and it needs one more decision

Measured: `Fx.hold(0.05)` holds for **exactly 3 frames**, and the floating-point
guard at `1e-9` is correct and necessary — without it, 0.05 minus three
sixtieths is positive and the hold runs a fourth frame. That is a careful piece
of work.

But the hold is not total, and the part it leaks is the part the player is
looking at. During a hold, `draw()` still runs, `artDt` is still set, and
`drawPlayer` still calls `playerArt(artDt)`. I held the game for 30 frames and
counted the soldier's poses:

```
simulation clock advanced:        0.0000 s
distinct soldier poses drawn:     19
  hurt2, hurt3, lift2, swing1, swing2, run1 ... run14
```

At the real 3-frame hold that is three ticks of the run cycle: the world stops
dead and **the soldier keeps running on the spot**. It is subtle, and it is
exactly the difference between hit-stop reading as *time stopping* and reading
as *a hitch*. One line in `frame()` — pass `0` to `artDt` while held — fixes it.

The bigger problem is §3.4: the hold freezes the debris at the spawn point.

### 2.3 Shake on kills — done, then spent elsewhere

The plan asks for shake "on kills, not only on damage. Small, short, scaled to
the hit." Round 1 delivered that and then added shake to four more events:
every shot fired, every non-lethal bullet hit, every hard landing, and (already
there) every time you are hurt. I played 25 seconds of run-and-fire and counted:

```
frames with a live shake                    534 / 1500   (35.6%)
frames where the screen ACTUALLY moved      105 / 1500   ( 7.0%)
   of those, moved by exactly 1px            91
   moved by 2px or more                      14
```

And with only the per-shot shake suppressed:

```
frames with a live shake                    114  (was 534)
frames where the screen actually moved       45  (was 105)
```

So **the per-shot shake accounts for 79% of the shake bookkeeping and 57% of
all screen movement in the game, and every bit of it is a random one-pixel
twitch.** It is noise, and it dilutes the kill shake it sits next to. Details
and the fix in §3.5. The shake also has no *shape* — §3.6.

### 2.4 Muzzle flash — done, and correctly anchored

Hanging it off `Sheet.mark(pose,'muzzle',facing)` is the right call and it
works: the suite's measurement and mine agree that the flash lands on the
barrel through the whole recoil. That is phase 1 paying off, exactly as the
plan predicted it would.

The flash itself is minimal: 13 lit pixels, a static 5×5 cross, one colour,
four frames at full alpha then gone. It wants a bright core on frame 1 and a
dimmer, larger ring on frame 2 — two more `fillRect`s and no new system.

**One asymmetry worth naming.** The player's gun flashes; the toys' guns do
not. `fireAt()` has no `Fx` call at all. So the one piece of information that
would most help a player read incoming fire — *that toy just fired* — is the
one event in the game with no visual tell. This is a feel item, not a new
enemy and not a level change, and I think it is worth more to the game than
three of the items the plan already lists.

### 2.5 Impact spark — done, invisible

See §1. Five 1×1 pixels for 0.07–0.17s. It is also in the wrong place — §3.10.

### 2.6 The kick — already there, and it is not round 1's

This one needs saying plainly, because the commit message implies more than
happened. `git log -S` puts both halves of the kick in **`8beebf9`**, a phase 1
commit:

```
playerArt:   s.kick = 0.07
drawPlayer:  art.kick > 0 ? -p.facing * 2 : 0
```

The plan's "a tiny kick pushing the soldier back a pixel or two as he fires"
was delivered by the art gate. Round 1 added `Fx.shake(1, 0.05)` on the same
line — which is to say it put a *camera* effect where the plan asked for a
*character* effect, and the character effect was already done. Taking the
per-shot shake out (§3.5) costs nothing, because the kick is still there.

The kick is a hard 2px jump for four frames and a hard jump back, with no
recovery ramp. At 190px/s that is fine while running and reads as a pop while
standing. Low priority, but it is a one-line ease.

### 2.7 Landing dust — done, invisible

See §3.13.

### 2.8 Camera look-ahead — the best new thing in the commit, with one fault

This is the item I would defend hardest. 60px of eased lead genuinely changes
how it feels to run right: you can see the next toy before it can see you, and
the room stops feeling like a corridor you are discovering a frame at a time.
Leading by **running direction** rather than facing is also the right call and
the author's reasoning is sound — I checked the failure case he was worried
about and he is right that facing-based lead would swing 120px of level past a
player who only turned on the spot.

I also checked the failure case **I** was worried about and was wrong about it.
I expected the lead to fight the player at a wall. It does not: `resolve()`
sets `o.vx = 0` on a horizontal collision, and the lead is computed from
`player.vx` *after* `moveBody`, so pushing into a wall produces a lead of zero
and the camera re-centres. That is correct and I suspect it is correct by
luck rather than by design — it is worth a comment before someone re-orders
those two lines.

The real fault is the reversal, §3.9.

### 2.9 Squash and stretch — this is being claimed rather than delivered

I was asked to be careful here and the answer is more interesting than yes or
no. **Round 1 did not touch this item at all.** There is no squash or stretch
code in the commit, and there cannot be: `Soldier.sheet.blit(ctx, pose, facing,
x, y, dx, dy)` takes offsets and no scale, and adding a scale to a pixel-art
blit would resample the sprite — which the settled resolution forbids. So any
squash and stretch in this game must be *drawn into the poses*, and the only
question is whether phase 1 already drew it.

Partly. Here are the silhouettes measured off the atlas, alpha bounding box:

| pose | drawn h | drawn w | top row |
|---|---|---|---|
| `idle1` | 41 | 28 | 0 |
| `run1` | 41 | 39 | 0 |
| `rise1` | **35** | 39 | 0 |
| `rise2` | 38 | 39 | 0 |
| `fall1` | 38 | 40 | 0 |
| `fall2` | 41 | 40 | 0 |
| **`land1`** | **36** | 35 | **5** |
| `land2` | 39 | 38 | 2 |
| `land3` | 41 | 39 | 0 |

Three honest readings:

**The landing squash is real and it is good.** `land1` is 12% shorter than
standing and the top of the cap drops **five rows**, held 6 ticks, recovering
over 14. In the strip it is the clearest piece of weight in the game. The plan's
item is, for landing, substantially satisfied — by phase 1.

**It is a crouch, not a squash.** Volume is not preserved: `land1` is 36×35
against `run1` at 41×39, so he gets shorter *and narrower*. Classical squash
spreads as it compresses. Whether that matters is an art-direction call Fahad
has already signed off once, and I would not reopen it.

**On the jump there is no stretch at all.** `rise1` is 35 tall and `rise2` is
38, against 41 standing — the soldier is never *taller* than standing at any
point in the game. Those are leg tucks (`legF.lift 7`, `legB.lift 6`), not a
stretch. The silhouette's top row never moves above 0 because the plume already
sits at the top of the frame, which is the real constraint: **there is no room
in the 64×56 frame to stretch upward.** Stretching would have to come from
lowering the feet, not raising the head.

**And it is not graded.** The landing dust scales with `fellVy` and the landing
shake scales with `fellVy`; the pose does not. A 200px/s landing that just
clears `LAND_VY` and a 700px/s landing from the top shelf play the identical
`land1`. That is the gap I would close, and it is cheap: one more pose, a
`land0` at squash 8–9, played only above some second threshold.

So the item is **partly delivered by phase 1, not at all by round 1, and the
delivered half is ungraded.** If phase 2 is going to tick this box it owes the
plan a graded landing and an honest admission that the jump has no stretch in
it.

---

## 3. The findings, ranked

Ranked by what they cost the player, not by how hard they are. **(B)** marks
the one I would hold the phase for. In short:

| # | the fix | size | blocker |
|---|---|---|---|
| 3.1 | stop rotating the corpse through angles canvas must blend | small, or a drawing | **yes** |
| 3.2 | rest the corpse on its *drawn* extent, not its upright box | small | |
| 3.3 | `fade: 0.35` on shards, cog, spring | one line | |
| 3.4 | pre-advance the burst, or spawn it when the hold releases | two lines | |
| 3.5 | delete `Fx.shake(1, 0.05)` from `shoot()` | one line | |
| 3.6 | give the shake a direction or an oscillation | ~10 lines | |
| 3.7 | one or two frames of flash, and flash the highlight not the base | small | |
| 3.8 | re-time the topple: accelerate into the floor, settle afterwards | small | |
| 3.9 | asymmetric camera ease — slow out, fast back | two lines | |
| 3.10 | spark at the contact point, jittered | one line | |
| 3.11 | fix the flaky check **and its failure message** | small | |
| 3.12 | `dur: Math.max(sh.t, secs)` — latent today | one line | |
| 3.13 | landing dust that goes sideways, from two points, graded | small | |

Two more that are not faults but are the best value left on the table, both
inside phase 2's remit: a **muzzle flash on the toys' guns** (§2.4 — the one
event in the game with no visual tell), and a **graded landing squash**
(§2.9 — one extra baked pose). One I would explicitly *not* do in phase 2:
spawning bullets at the muzzle mark instead of the player's centre. It would
look better and it moves the simulation, which puts all 69 gameplay checks in
play for a cosmetic win. That belongs in a phase with a gameplay gate.

### 3.1 (B) The toppling corpse is anti-aliased, and it is the only thing in the game that is

`drawCorpse` quantises the angle to eighths of a turn and the comment says why:

> *"stepping the angle keeps him on [the pixel grid], and reads as a toy going
> over rather than a sprite being spun."*

**It does not keep him on the grid.** Only 0° and ±90° are grid-preserving;
22.5°, 45° and 67.5° are not, and canvas anti-aliases `fillRect` under a
rotated transform regardless of `imageSmoothingEnabled` (which only governs
`drawImage`). I pixel-diffed the corpse out of a real frame at each step and
counted the colours in its own pixels:

```
angle    corpse pixels   distinct colours   colours appearing <=2x
   0°         369               11                    1
 22.5°        436              241                  231
   45°        434              169                  140
 67.5°        437              235                  226
  90°         369               11                    1
```

The upright toy is eleven colours. At 22.5° it is **241**, of which **231
appear once or twice** — i.e. more than half of its pixels are unique blended
half-tones. Phase 1 declared 70 colours on seven-step ramps and measured 54 on
screen. One toppling corpse adds up to 241 in a 26×23 patch, and every edge
goes soft.

And the topple is only five frames wide, so **three of the five frames of every
death in the game are smeared.** It is the single clearest way in which phase 2
walks back what phase 1 settled, and it happens at the exact moment the phase
is built around.

The fix is a choice, and both options stay inside "art drawn in code":

* **Cheap:** stop rotating. Snap to 0° and ±90° only, and sell the in-between
  with position and timing — the body drops and skids as it goes over. Two
  clean frames beat five of which three are mush.
* **Right:** draw the lying pose. `drawEnemy` already takes a `state`; a
  `state: 'down'` branch that draws each toy on its side is three small
  drawings, it is the same pipeline, and it fixes §3.2 for free because a
  drawing knows where its own floor is.

I would take the cheap one now and schedule the right one for phase 3, where
the nine characters get drawn anyway.

### 3.2 The corpses do not rest on the floor — one is buried 12 pixels in it

The corpse comes to rest when its **upright** box bottom (`c.y + c.h`) meets a
solid tile, but it is **drawn rotated about its centre**, so what the eye sees
is governed by the box's other dimension plus whatever the drawing spills
outside its box. I pixel-diffed each corpse at rest against the surface it
stood on:

| toy | box | drawn at rest | result |
|---|---|---|---|
| rusty soldier | 16×24 | 26×23 | **floats 5px above the boards** |
| mouse | 20×12 | 14×30 | **sinks 12px into the boards** |
| jack-in-the-box | 20×24 | 42×20 | **floats 3px above the boards** |

Twelve pixels is the mouse's entire lower half. At 3× that is 36 screen pixels
of mouse inside a floorboard. I looked at all three at 8× and they are
unmistakable: the soldier hovers with a clean gap of wall under it, the mouse
is half-swallowed, the jack hangs.

Two further things the pictures show that the numbers do not:

* **Every kind topples exactly ±90°, whatever shape it is.** The mouse is a
  low, wide toy; stood on its nose it reads as an **egg**, not as a dead mouse.
  The jack lying down is 42 pixels long and reads as a flag. A topple angle per
  kind — or §3.1's drawn lying pose — fixes this and nothing else will.
* **The rusty soldier's rifle ends up pointing straight up** out of the top of
  the fallen body, like a flagpole. It is the most legible thing in the corpse
  and it is telling the wrong story.

### 3.3 The debris pops out of existence; only the dust fades

`piece()` defaults `fade` to 1, and `draw()` reads `p.fade >= 1 ? 1 : ...` — so
**`fade: 1` means no fade at all.** Checked for every spawner:

| effect | `fade` | alpha over its life |
|---|---|---|
| `dust` | 0.75 | fades out properly |
| `shards` | 1 | **full alpha, then gone** |
| `cog` | 1 | **full alpha, then gone** |
| `spring` | 1 | **full alpha, then gone** |
| `spark` | 1 | full alpha, then gone |
| `flash` | 1 | full alpha, then gone |

For the sparks and the flash that is correct — they are too short to fade. For
the tin, the cog and the spring it is the classic tell of an unfinished
particle system, and I measured how visible it is. Spawning 40 shards onto the
floorboards and watching each one from the frame it stopped moving to the frame
it disappeared:

```
32 shards came to rest
time sitting motionless at full opacity before vanishing:
  min 0.02s   median 0.38s   max 0.92s
```

So the tin lands on the boards, sits there in plain sight for about four tenths
of a second on average, and then **blinks out, one piece at a time, over about
three quarters of a second.** Meanwhile the body it came off fades gracefully
over its last 0.5s. The body is polite and its debris is not.

One line: `fade: 0.35` on `shards`, `cog` and `spring`. Free, given §0's
timings.

### 3.4 Hit-stop freezes the burst it exists to show

Measured, three kinds:

```
                        debris bounding box
                   at death    when the hold releases
rusty soldier        8 x 9            8 x 9
mouse                8 x 9            8 x 9
jack                 7 x 9            7 x 9
```

`Fx.update(dt)` is the last line of `update()`, and hit-stop skips `update()`.
So the three frames of frozen time — the most valuable three frames in phase 2
— are spent looking at 24 particles stacked in a space smaller than a tile,
behind a white rectangle.

The standard fix is to decide *what* the freeze is showing. Either:

* **spawn the burst when the hold releases**, so the freeze shows a clean white
  silhouette and the debris explodes out of it the instant time resumes; or
* **pre-advance the burst two or three frames at spawn** (`Fx.update` the new
  pieces only), so the freeze shows debris already 25–30px out and hanging in
  the air.

The second is the more expensive-looking one and it is two lines. I would try
it first.

### 3.5 Four fifths of the shake budget is spent on the gun firing

Numbers in §2.3. `Fx.shake(1, 0.05)` on every shot produces, per shot,
*roughly one frame where the screen moves by one random pixel* — I profiled 400
instances and a typical sequence of the four frames is `0, +1, 0, 0`. It is not
a kick, it is not weight, and it is not a camera being hit. It is a dropped
pixel.

It also costs the kill. The player holds fire; the shake system is live 36% of
the time; when the kill's amp-3 shake arrives it arrives into a camera that was
already twitching. **Taking the per-shot shake out makes the kill shake bigger
without changing a number in it** — and the kick the plan actually asked for is
still there (§2.6).

Delete the line. If something is wanted on the shot, it belongs on the
character or the muzzle, not on the camera.

### 3.6 The shake has no shape — it is white noise

`offset()` returns `R(rnd(-k, k))` independently each frame. I profiled 400
instances of each call site and counted sign flips between consecutive non-zero
frames:

```
kill    (3, 0.18)   11 frames   50% of consecutive non-zero frames flip sign
hurt    (4, 0.20)   13 frames   50%
landing (1.65,0.09)  6 frames   54%
```

A sampled kill shake: `-3, +3, -1, -2, -1, +1, 0, +1, 0, 0, 0`. The screen
jumps six pixels between frames 1 and 2, then rattles. On pixel art at 3× that
reads as the display malfunctioning, not as something being hit.

Impact shake wants either a **direction** — displace the camera *away from the
hit* and ease back, which is one vector and a lerp — or a **decaying
oscillation**, `sin(t * ω) * amp * (t/dur)`, which alternates on a fixed period
instead of randomly. Either is a handful of lines in `offset()` and either
would let the amplitudes come *down* while reading as more force. The amplitude
is also quantised to whole pixels, which is correct, but it means every amp
below about 1.5 is mostly rounding to zero — so the current small shakes are
not "subtle", they are absent.

### 3.7 The white flash deletes the toy instead of hitting it

The corpse spawns with `flash: 0.09`, which does not decay during the hold, so
the white lasts 3 frozen frames plus ~5 live ones. In the strip the body is
white on frames 1, 2, 3, 4 and still pale at 8. `drawEnemy`'s flash path swaps
the base tin for `#ffffff` while keeping the shade and highlight arguments, so
at this size the toy becomes a white block with a dark cap.

A flash is meant to say *this was hit*. A white silhouette held for an eighth
of a second says *this was removed*. One or two frames is the whole
announcement, and keeping the darkest pixels dark — flashing the highlight
rather than the base — would let the player still read which toy it was while
it happens.

### 3.8 The topple is over in 0.23s and then it lies still for 1.3s

Frame-by-frame, a rusty soldier killed on flat floor:

```
frame   0 1 | 2 3 | 4 5 6 | 7 8 9 ... 13 | 14 ... 59
angle   0°  | 23° | 45°   | 68°          | 90°
frames per drawn angle:  2, 2, 3, 7, then 46
total horizontal travel:  1.89 px
peak rise:                0.60 px
```

Three things fall out of that.

**The shove is two pixels.** `vx: away * 34, vy: -48` against gravity of
`GRAV * 0.8 = 1200` gives an apex of 0.96px and five frames of air — and the
ground check fires on **frame 2**, after which `c.vx *= 0.25` runs *every frame*
(the body re-enters the floor each frame under gravity, so the damping
re-applies). `34 → 8.5 → 2.1 → 0.5`. The comment says "a shove and ordinary
weight"; the measurement says the body does not move. It topples precisely
where it stood.

**The topple decelerates into the floor.** Because `down` is true from frame 2,
the angle is governed by the `down` ease — `ang += (lie - ang) * min(1, 9*dt)`
— which is exponential, so it is fastest at the start and crawls into 90°. A
real toy toppling is a falling pendulum: slow at first, *accelerating* into the
boards. The current curve is backwards, and it is why the user's instinct
("a sprite being spun") is right.

**The proportions are wrong.** 14 frames of toppling, 46 frames lying still,
30 frames fading. Four fifths of the corpse's life is spent as a motionless
object. If the body is going to be on screen for 1.7 seconds it should still be
settling for some of it — a bounce, a rock, a last twitch of the spring.

I checked the thing I expected to find and did not: **the rotation never runs
away.** Even dropped 150px it peaks at 97° before `down` catches it. That part
is fine.

### 3.9 The camera lead points the wrong way for 0.28s after you turn around

Measured on a 560px open stretch with the enemies removed:

```
lead-in from standstill, running right:
  0.25s  27.5px    0.5s  42.4px    1.0s  54.8px    1.5s  58.5px

then reversing to run left, from a settled +58.5:
  +0.10s  +32.7px     <- still leading the way you came from
  +0.25s   +4.2px
  +0.28s    0.0px     <- 17 frames before it even points the right way
  +0.50s  -25.2px
  +0.57s  -30.0px     <- half lead, the new way
  +1.00s  -49.8px
```

At the frame of the turn the camera is showing **114 pixels less** in the
direction you are now running than a settled lead would. At RUN = 190 that is
**0.6 seconds of running you cannot see into**, which is precisely the failure
the look-ahead was added to prevent — now happening on every direction change
instead of continuously.

`LOOK_EASE = 2.4` is a 0.42s time constant, and it is a good number for
*extending* the lead: slow extension is what stops the camera feeling nervous.
It is a bad number for *retracting* one. The fix is an asymmetric ease — keep
2.4 when `sign(want) === sign(cam.look)` or the lead is growing, and use
something like 9–12 when the lead is pointing the wrong way. That kills the
0.28s of wrong-way lead and does not touch the settled feel at all.

A second-order note I would **not** change: while the lead builds, the world
scrolls at 4.78px/frame against the player's 3.17px/frame, so he drifts
backwards on screen by about 48px over the first half second. That is what
look-ahead *is*, and at this ease rate it is mild. Leave it.

### 3.10 The spark lands in mid-air, 3.4 pixels short of what it hit

`Fx.spark(b.x, b.y, ...)` uses the bullet's **top-left corner**, and bullets
are 5×3 travelling at 470px/s. Measured against a rusty soldier:

```
bullet speed            456 px/s effective   (7.6 px per frame)
toy's left edge         x = 1447.3
spark spawned at        x = 1443.9
                        3.4 px short of the toy, in the air
```

Two causes stacked: the bullet's `x` is its left edge, not its centre, and the
overlap test fires at whatever sub-position the 7.6px-per-frame step happened to
land on. Spawning at `b.x + b.w/2, b.y + b.h/2` clamped into the struck toy's
box costs one line and puts the spark on the tin.

**While in there:** all five sparks are spawned at the identical point, so the
first frame paints **one pixel**. Jittering the spawn by ±1px costs nothing and
triples the first frame.

### 3.11 `test-feel.js` is 18 checks and a coin flip

One of the 19 fails, and it fails **56% of the time**. I ran the suite 25 times:

```
failures: "and it comes to rest rather than sliding for ever"  —  14 / 25
```

The assertion is `resting.length > 5 && moving.length === 0`. The movement half
always passes. The count half is the problem: 30 shards are spawned with random
lifetimes of 0.75–1.3s and random trajectories, then sampled at 1.083s, so how
many are both alive and on the floor is a lottery. Observed over 25 runs:

```
2 2 3 3 3 4 4 4 4 5 5 5 5 5 6 6 7 7 8 8 9 9 10 10 10
                      ^ threshold is > 5
```

Two things to fix, and the second matters more than the first:

* **The threshold.** Sample earlier (the shards are all down well before 1.0s),
  or give them fixed lifetimes for the test, or drop the count to `> 1`.
* **The failure message lies.** It prints `0 of 5 shards on the boards are
  still moving` — which reads as a *pass*. The detail string reports the half
  that succeeded and says nothing about the half that failed. This project's own
  README names this fault for other tests; it is here now. A failure message
  that reads like success is worse than no message, because the next person
  runs the suite, sees "FAIL ... 0 of 5 still moving", decides it is a
  formatting quirk, and stops reading failures.

The commit message says "test-feel.js is a third suite, 19 checks. 69 + 36 +
19" and does not mention that one of them does not pass. I would want that
corrected before the phase closes, on the same principle the phase 1 reviews
applied: the number has to be true.

### 3.12 A bigger, shorter shake overshoots its own amplitude (latent)

```js
function shake(amp, secs) {
  if (amp <= sh.amp && sh.t > 0) { sh.t = Math.max(sh.t, secs); return; }
  sh = { t: Math.max(sh.t, secs), dur: secs, amp };
}
```

If a shake arrives with a **larger amplitude and a shorter duration** than the
one running, `t` keeps the old longer value while `dur` takes the new short
one, and `offset()` computes `amp * (t/dur)` with `t > dur`. Demonstrated:

```
Fx.shake(3, 0.30); one frame; Fx.shake(5, 0.05)
   requested amplitude   5
   actual amplitude     28.33 px
```

**It cannot fire today.** I tried all 25 ordered pairs of the five amplitudes
`game.js` uses, and none overshoots, because amplitude and duration happen to
be ordered together (hurt 4/0.2 > kill 3/0.18 > landing ≤2.5/0.09 > shoot
1/0.05 > hit 0.8/0.05). So this is latent, not live, and I am not ranking it
higher than this.

It becomes live the moment anyone adds a short punchy shake — which is exactly
what a phase 3 character tell or a phase 5 hit-stagger is. The fix is
`dur: Math.max(sh.t, secs)` on that line.

### 3.13 The landing puff is a wisp of steam

Measured on a transparent probe, widest extent:

```
landing dust:  5 particles,  38 lit pixels,  19 x 6 box
the soldier:                369 lit pixels,  39 x 41
```

Half his width, six pixels tall, and it **rises** rather than spreading —
`dust()` was written for a toy coming apart (`vy: rnd(-46,-10)`, `g: 55`) and
reused for boots hitting boards, which want the opposite physics: fast
horizontal, almost no vertical, hugging the floor. Over 20 frames the landing
dust spreads 12px sideways and rises 7px. It is a puff of smoke, not displaced
dust.

Three cheap changes, none of them a new system:

* a second spawner, or a `power` axis — `vx: ±(70..110)`, `vy: rnd(-14, -2)`,
  `g: 180` — so it goes out and settles rather than up;
* spawn it at **two points**, one under each boot, rather than at `cx(player)`;
* `#cbb79c` is close to the floorboard's own tan. A cooler, lighter dust would
  separate from the boards.

Also worth scaling the count with `fellVy`, the way the shake already is: five
particles for a hop off a shelf and five for a drop from the top of the room is
the same ungraded-impact problem as §2.9.

---

## 4. What round 1 got right

Short, because it is mostly structural and structural things do not photograph,
but it would be dishonest to leave it out.

* **`fx.js` is character-agnostic and it means it.** It takes positions,
  colours and velocities and draws rectangles. The level is *injected* through
  `Fx.solid` rather than imported. Phase 3 adds nine characters and this file
  will not need to change for any of them. That is the single best decision in
  the commit.
* **Hit-stop is outside `update()`, and it is proved rather than asserted.**
  The first check in `test-feel.js` drives 10 ticks with a full second of hold
  asked for and verifies the clock advanced exactly 10/60. 69/69 still passing,
  untouched, is the real proof. Had this gone inside `update()` it would have
  moved every number in the gameplay suite and nobody would have noticed for a
  week.
* **The whole-pixel rule.** The old shake was a fractional translate on a
  canvas scaled 3× with `image-rendering: pixelated`, which smeared every pixel
  on screen while it ran. Replacing it was a real improvement to how the art
  looks, and the suite now guards it. (Which makes §3.1 the sharper irony: the
  commit removed fractional translation from the whole screen and introduced
  fractional *rotation* on the one new drawing.)
* **One cog.** The restraint is right and it is the clearest thing in the kill.
* **The floating-point guard on `held()`.** 0.05 minus three sixtieths is
  1.7e-17, which is greater than zero. Catching that before shipping is the
  kind of thing that usually gets found by a reviewer, not by the author.
* **The camera leads where you run, not where you face**, for a reason the
  author worked out and wrote down.

---

## 5. Verdict

**Phase 2 is roughly a third done.** Round 1 built the layer, wired it to the
right events, and proved it cannot reach the simulation. What it has not done
is *tune* any of it, and feel is tuning — the plan's own framing, "the cheapest,
most visible improvement available", only pays off if the visible part is right.

Where the nine plan items actually stand: two are delivered and good (the
camera lead, the cog-and-spring restraint), four are delivered and
mis-tuned (the burst, the flash, the sparks, the landing dust), one is
delivered and actively working against itself (hit-stop versus the debris),
one was already done in phase 1 and is being counted twice (the kick), and one
has not been started (graded squash, and the admission that the jump has no
stretch).

I would not close the phase on round 1, and I do not think that is a surprise
to anyone — four to five rounds were planned and this is the first. But I would
not start round 2 by adding anything. **Everything in §3.1 through §3.8 is a
change to code that already exists**, and the game would feel meaningfully
better at the end of a round that added nothing at all.

One last thing, for the record, since the plan defers it: there is no sound
recommendation anywhere above, but the kill as it now stands has a *hole* where
a sound goes, and it is the three hit-stop frames. Three frames of frozen
silence is the cheapest place in the whole game for a sound to land, and phase
4 should know that phase 2 built it the slot.

```
69/69 gameplay   36/36 art   18/19 feel (the nineteenth, 14 times in 25)
```
