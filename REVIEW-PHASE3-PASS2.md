# Phase 3, round 2 — verification of the answer to PASS1

`f9bb05d`, "the telegraph does what it says". Reviewed 9 December 2026 against
`REVIEW-PHASE3-PASS1.md` — its §1 verdict, its §6 list and its §7 table — and
against `QUALITY-PLAN.md` §3.

This is a verification pass. Every status below is CLOSED, PARTIAL or OPEN with
the measurement that decides it. Everything numbered was taken out of the
running build at `localhost`, driving `tick(dt)` → `draw()` → `afterDraw(dt,
held)` by hand and reading pixels out of the baked atlas and off the canvas.
Where I quote a number it came from the build, not from the commit message.

All four suites are green: **19 + 37 + 69 + 36 = 161/161**, which is the count
the commit claims. 42 poses baked, one `drawImage` per character intact, no
console errors across a run of the real loop.

---

## 1. Verdict

**Both blockers are genuinely closed, and they were closed by measurement
rather than by assertion.** §2.1 and §2.2 are the strongest work in the round:
I reproduced each fault's conditions independently, with the player's own gun
and the player's own movement, and in both cases the new behaviour is what the
commit says it is, including the second-order failure the commit describes and
pre-empts (the cooldown that was already expired). §2.

**Nine of the other eleven are closed or materially closed.** The march has six
silhouettes and a foot that leaves the floor; he is 36 luma off the floor he
stands on; the clip comes off simulation state and survives hit-stop on all six
march frames; a pinned soldier breathes; the muzzle comes off the pose that is
drawn; the showcase opens on him. The two still open are open by explicit,
recorded decision (the corpse seam) or were already parked (the cull). §3.

**But the round repeated, in a new place, the exact fault it was convened to
remove.** Round 1 shipped two blockers because a check read the drawing and
reported it as the simulation. Round 2's new key check reads *absolute brass
pixel positions*, so a key that is merely carried about by a leaning torso
scores as a key that turns. It reports "5 distinct bow shapes across the 7 wind
frames". Normalised against its own bounding box, there is **one** bow shape
across all seven, and the only per-frame change in the entire twenty-one-tick
telegraph is a single highlight pixel going on, off, on, off, on, off, on — the
flicker that `key()`'s own comment forbids by name. The key still does not turn
during the tell, the file's header still says in capitals that it is THE tell,
and the check written to catch that cannot fail. §3.1.

**And the comment that replaced a false claim is false in two of its three
promises.** `game.js:157` now tells the next author that the window buys "the
chance to put something between you and him, to drop off the ledge he is on, or
to shoot him first". Measured: the wind branch still never re-checks `sees`, so
a player who breaks line of sight entirely, or retreats to 330 px — 65% past
`FIRE_RANGE` — still takes an aimed bullet on tick 21. Only the third promise
works. §3.3.

**He is a much better character than he was this morning.** The telegraph is
readable at play scale against the real room; the plant is a real plant; the
rifle rise is a real rise; the walk is a walk. Judged by playing against it
frame by frame, the counterplay PASS1 said did not exist now exists: reacting at
the design's own twelve-frame budget denies the shot at every distance inside
his range. §5.

**Should Fahad sign round 2 off?** Not yet, and the list is four items, three of
which are one line each. §8.

---

## 2. The two blockers

### 2.1 — a non-lethal hit reset the drawing and not the timer — **CLOSED**

Driven by hand: one soldier, player at 90 px, the player's own `shoot()` fired
on the sixth tick of his wind-up. Nothing injected, nothing faked.

```
  e.wind the frame before the hit        0.267   (16 ticks left)
  e.wind the frame after  the hit        0
  e.cool before the hit                 -0.010   (already expired - the trap)
  e.cool after  the hit                  1.382
  he re-wound                            83 frames after the hit
  his next bullet arrived               105 frames after the hit
  it would have arrived                   9 frames after the hit
```

The control run, left alone: wind starts frame 156, bullet frame 178, gap 22,
pose at the bullet `shoot:fire1`.

The fix did not move the problem. The commit's account of the first attempt —
"the enemy loop runs before the bullet loop, his cooldown was already expired,
and he simply re-wound on the next frame" — is confirmed by the `-0.010` above:
without the `e.cool` write the next frame would have started a fresh wind. With
it, he re-winds 83 frames later.

The replacement check is honest. It shoots him with a real bullet mid-tell and
asserts on the arrival of *his* next bullet (`gap >= 55`), not on
`e.anim.name`. Running it: "the interrupted wind had 18 ticks left; the next
shot came 104 frames after the hit, and he is down to 1hp." It fails if the
timer is ever reconnected.

One behaviour is worth recording rather than fixing, in §7.1: being staggered
costs him **less** time than taking the shot does.

### 2.2 — `e.dir` froze through the wind — **CLOSED**

Wind started with the player on his left; player crossed to +90 on the first
wind frame; measured at the instant of launch.

```
  e.dir at wind start                   -1   (facing left)
  e.dir at the moment he fires          +1   (facing right)
  bullet vx                           +129
  muzzle, relative to his centre      +12.0 px   (he is 16 wide: 4px past his
                                                  own leading edge)
  bullet spawn, relative to centre    +14.2 px
  pose drawn                           shoot:fire1, facing right
```

Round 1 put the muzzle at **−8.3 px**, eight pixels off his back, with the
sprite mirrored the other way. The flash, the bullet and the drawing now agree,
and they agree on the side he is shooting at.

One consequence to be aware of rather than a fault: he now tracks you through
the whole tell, so crossing him is no longer an escape. It was never an escape
for the *bullet* (he re-aims at launch, §3.3), but it did used to produce a
backwards shot you could walk out of. The drawing is right now; the design
question of whether a planted toy should track is phase 5's, and the comment in
`update()` says so.

---

## 3. The other eleven

### 3.1 — "the key does not turn; the rifle is the tell" — **PARTIAL, and the check cannot see it**

The commit: "Four explicit bow drawings now — face, three-quarter, edge,
three-quarter — and the poses sample them so consecutive frames differ."

The four drawings exist and they are right. The sampling is wrong for the one
clip that matters.

Brass isolated by colour, then normalised against the bow's own bounding box so
a leaning torso cannot be mistaken for a turning key:

| clip | distinct bow shapes, absolute (what the suite counts) | distinct bow shapes, translation-invariant | bow widths across the clip |
|---|---|---|---|
| idle (3 frames) | 3 | **3** | 6 → 5 → 3 px |
| march (6 frames) | 5 | **4** | 6, 5, 3, 5, 6, 5 px |
| wind (7 frames) | 7 | **1** | 5, 5, 5, 5, 5, 5, 5 px |

Grouped, the seven wind frames are two sets that differ by exactly one pixel:

```
  wind1 wind3 wind5 wind7   bow geometry G, highlight ON
  wind2 wind4 wind6         bow geometry G, highlight OFF
  set difference            one pixel, at (2,0) of the bow's own box
```

The cause is arithmetic. `BOW` is indexed `R(t*8) % 8 % 4`, and the seven wind
poses are keyed `.125 .375 .625 .875 .125 .375 .625` — **the odd eighths only**,
which land on indices 1 and 3. `BOW[1]` and `BOW[3]` are both `rx: 2`; they
differ only in `lit`. The march is keyed `0 .125 .25 .375 .5 .625`, hits all
four drawings, and is fine. The wind is aliased onto two of them.

So the telegraph contains a 5-pixel ring that never changes width and one
highlight pixel toggling every three ticks for a second — which is what
`key()`'s own comment calls "how a turning key becomes a flickering one". I
checked this at 6× in the showcase contact sheet as well as in the atlas: the
gold ring is visibly the same ring in all seven frames and only travels with the
body.

**The check.** `test-rusty.js` builds its bow signature from the flat pixel
index of every brass pixel in the frame — an absolute coordinate. `lean` and
`bob` move the key, so every wind frame gets a different signature. It asserts
`windKeys.size >= 4` and prints "5 distinct bow shapes across the 7 wind
frames". It is measuring translation and reporting rotation, which is the same
class of instrument fault that produced both of round 1's blockers, in the same
round that removed it from the interrupt check. Normalise the signature against
its own bounding box and the check fails at 1.

Seven numbers fix the drawing (`0 .125 .25 .375 .5 .625 .75` samples all four
bows and ends face-on at the shot); one line fixes the check.

### 3.2 — he is painted in the floor's colours — **CLOSED**

Against a real frame of level 1, the floor is unchanged from PASS1's histogram:
`#8d5c38` 18,240 px at luma 99.8, `#b4784a` 7,183 px at 129.4.

```
                        round 1                  round 2
  rust.body    #8a5134  L 91.0  Δfloor  8.8   #5a3a2f  L 64.0  Δfloor 35.8
  rust.light   #b4734c  L126.0  Δhigh   3.4   #86604f  L102.9  Δhigh  26.5
```

The two numbers the file's new comment claims — "Body sits 36 luma under the
floor and his highlight 27 under the floor's" — are 35.8 and 26.5. They check
out.

Measured in a real frame rather than against swatches: his own pixels average
**71.2** luma, the two-pixel ring around his hitbox averages **94.9**. A 23.7
luma separation from his actual surroundings, where round 1 had under nine.

**Has he collided with something else?** Three answers:

- **The floor, residually.** `rust.light` at 102.9 is now within 3.1 luma of
  the floor's commonest colour (99.8). That is 25 px — 9% of his ink — and it is
  his highlight band, not his mass. The collision moved from his main surface
  to his trim, which is a different order of problem.
- **The wallpaper, in value.** `rust.body` at 64.0 sits on the wallpaper's
  mid-darks (`#413f5b` 65.4, `#3f3e5a` 64.2): 33 px, 12% of his ink, within 5
  luma. The comment's claim that this is "separation by VALUE" is true of the
  floor and false of the wallpaper, which is what is behind him most of the
  time. What saves him there is hue and the contour: 30% of his ink is now at
  luma ≤ 22 (`#0a0c14` at 12.2, `rust.dark` at 22.0), so he carries his own
  outline onto any background. I rendered him over all six of the room's
  commonest surfaces at 1×, 2× and 4× and he reads on every one.
- **Shadows: there are none.** `grep` finds no shadow drawing anywhere in
  `game.js`, `fx.js` or `build-level.js`, so there is nothing there to collide
  with.
- **The hero.** Still comfortable, and better than round 1 on the measure PASS1
  §3.6 recommended:

```
                   mean    p99     max    px>150  px>180   ink
  rusty.stand      74.4   205.3   205.3     21      11     273
  hero.idle1       85.3   241.7   250.5    117      69     767
```

### 3.3 — "67 pixels of running room" — **PARTIAL; the false claim was replaced with a different false claim**

The arithmetic is gone from both `game.js:149` and the suite, and the suite's
new wording ("21 ticks, 350ms — against roughly 200ms of human reaction") is
accurate. That half is closed.

The replacement comment makes three promises. Measured:

| the comment's promise | measured |
|---|---|
| "put something between you and him" | **false** — line of sight broken on the second tick of the wind; the bullet still left on tick 21 |
| "drop off the ledge he is on" | **false** — same mechanism; `Math.abs(dy) < 90` is only tested in the `sees` branch |
| "shoot him first" | **true** — §5 |

The cleanest demonstration: the tell starts at 150 px, the player moves to 330
px — 65% past `FIRE_RANGE` of 200 — and 21 ticks later he fires an aimed bullet
anyway (`vx −152`). A control at 330 px from the start never fires at all. So
the behaviour is still "he fires up to 360 px away, then suddenly cannot", which
is the cliff PASS1 described, and the comment now actively tells the next author
the opposite.

This is a one-line fix either way: re-check `sees` inside the wind branch, or
write down what the window actually buys. Picking which is a design call; saying
something untrue in the file is not.

### 3.4 — the tell cannot be punished at the budgeted reaction time — **CLOSED in effect**

Not by changing the tell's length, which the commit deliberately did not touch,
but by making one bullet enough. Three player policies against one soldier, 20
seconds each, player not invulnerable, reacting 12 frames after the tell starts:

```
  ignore  @ 60px:  he fired 8, hit me 3, he lived
  ignore  @110px:  he fired 6, hit me 5, he lived
  ignore  @160px:  he fired 4, hit me 4, he lived
  move    @ 60px:  he fired 3, hit me 2, he lived
  move    @110px:  he fired 2, hit me 2, he lived
  move    @160px:  he fired 2, hit me 2, he lived
  shoot   @ 60px:  he fired 0, hit me 0, he died
  shoot   @110px:  he fired 1, hit me 0, he died
  shoot   @160px:  he fired 1, hit me 0, he died
```

PASS1's table had "start firing at tick 12 → he fires on tick 21 anyway" at
every distance. The telegraph now has something on the other end of it.

Two notes for phase 5, not for this phase: shooting dominates moving by a wide
margin, and being interrupted is cheaper for him than firing (§7.1).

### 3.5 — the first seven ticks changed 27 pixels — **PARTIAL; fixed at the front, reappeared at the back**

The plant is real and it is the best new drawing in the round:

```
                       round 1        round 2
  stand -> wind1        27 px          303 px   (of 291 ink)
  silhouette rows        2              24      (of 40)
  boot span          5 -> 5 px       5 -> 9 px
```

The muzzle through the whole tell: `25 → 26 → 25 → 23 → 22 → 20 → 19 → 19`. It
dips one row on the plant — deliberate, and the check allows it on frame one
only — then rises seven rows and never retreats.

But the dead frame moved to the end. Adjacent-frame diffs across the clip:

```
  stand -> wind1   303 px
  wind1 -> wind2    28 px
  wind2 -> wind3   299 px
  wind3 -> wind4   155 px
  wind4 -> wind5   270 px
  wind5 -> wind6   156 px
  wind6 -> wind7     1 px      <-- the last six ticks are one drawing
  wind7 -> fire1   142 px
```

`wind6` and `wind7` differ by exactly one pixel, and it is the key highlight
from §3.1 — `aim: 0.90` and `aim: 1.00` round to the same barrel. So six of the
twenty-one ticks, the six immediately before the shot, are a held frame. That is
better placed than round 1's held opening (a warning that plateaus at maximum is
not a warning that is absent at minimum, and "locked on" is a defensible final
beat), but it is the same fault, it is in the clip the round rewrote, and the
round's own argument is "the warning gets louder as it goes". It does not: it
gets louder for fifteen ticks and then stops.

The all-pairs identical-frame check the round added applies **only to the
march**. The wind clip — the one that now contains a one-pixel pair — has no
such check.

### 3.6 — the muzzle flash came off the wrong pose — **CLOSED, with a one-frame residue**

In the clean case the pose that answers is the pose that is drawn: at the
instant of launch, `e.anim.pose()` is `fire1` and the frame drawn is `fire1`.
Confirmed across every probe in this review.

The residue: a bullet landing on the **exact frame he fires** reproduces the
old mismatch. The enemy loop runs first (`fireAt` sets `shoot`, places the flash
and the bullet from `fire1`), then the bullet loop sets `e.hurt`, then `rustyArt`
gives `hurt` top priority and draws `hurt1`. Reproduced:

```
  frame 225: flash and bullet placed from fire1, pose drawn hurt:hurt1
```

One frame, on a collision that is rare, and `e.wind` is already ≤ 0 so the hit
correctly costs him nothing. Low. It is the price of the chosen fix — advancing
the clip inside `update()` rather than deferring the placement — and it is worth
knowing before three more characters copy the pattern.

### 3.7 — the march: three silhouettes and two identical frames — **CLOSED**

```
  distinct silhouettes across the six frames    6   (was 3)
  closest pair anywhere in the cycle            48 px, march3/march6 (was 0)
  next closest                                  67 px, march2/march6
  ink across the cycle                   307 292 263 306 294 273
```

The all-pairs check that replaced the adjacent-pairs check is the right
instrument and it is the one that would have caught round 1.

### 3.8 — no foot leaves the ground — **CLOSED, with two numbers that are not what the commit says**

```
  bottom boot row, across the cycle    10  5  5  10  5  5  px
                                       (contact / push-off / passing)
```

Two feet down on the contact frames, one on the other four. The lift is visible
on the push-off frames as the trailing leg ending two rows above the planted
one.

Two corrections to the commit, neither of them a fault:

- **"three pixels of daylight between the legs at full stride" is one.** At
  `step: ±3` the two 4-wide legs sit two columns apart before the edge pass, and
  the contour takes one from each side, leaving a single column of background
  between them at rows 27–31. One column is enough — the contour exists, which
  is what round 1 lacked — but it is one, not three.
- **The lift is occluded on the two passing frames.** `march3` and `march6` are
  `step: 0`, so both legs sit on the same columns and the lifted boot is drawn
  behind the planted thigh. The "trailing boot at its highest on the passing
  frame" is in the pose table but not on the screen.

### 3.9 — a pinned chasing soldier plays a one-frame idle — **CLOSED**

Pinned at his patrol bound with the player in range, over 900 frames:

```
  idle runs:  1, 14, 85, 115, 89, 110, 104 frames
  poses in the runs of 85+:  stand, stand2, stand3
```

The three-frame idle is 64 ticks and the cooldown between shots is 90–132, so
the long idles cycle it twice. He breathes.

### 3.10 — the contrast check measures mean luma — **OPEN**

Unchanged. `test-rusty.js:286` is still `mine < hero` on area-weighted mean
luma. The margin improved from 1.8% to 12.8% as a side effect of the darker
palette (74.4 against 85.3), so the relationship is safer than it was, but the
instrument is the same one PASS1 said will go the wrong way the first time a
character is drawn dark overall with a hot highlight. PASS1 said to fix it when
something else touches that file. Something else touched that file.

### 3.11 — the corpse shares no colour with the living toy — **OPEN by decision, and wider**

Recorded in `QUALITY-PLAN.md` §3 and deferred to the round that redraws the
mouse and the jack, which is the right call and matches PASS1's own
recommendation. Measured on a real death:

```
  corpse top colours on the frozen frames:
    #c28a52 188px L146   #9a6b4f 46px L115   #ffffff 52px L255
  colours shared with the living toy's 28:   none
  pure-white pixels on every frozen frame:   52   (unchanged)
```

The seam is now about twice as wide as round 1 left it, because the living toy
got darker and the corpse did not:

```
            corpse        round 1 gap      round 2 gap
  body      L115.0          23.9              51.0
  shade     L 78.3          20.4              40.0
  light     L146.1          20.1              43.3
  lit       L173.9           7.6              29.1
```

`QUALITY-PLAN` records the direction ("before round 2 darkened the living one
further") but not the size. Worth having the number in the file when that round
starts: a toy dying currently brightens by 51 luma and is held still for three
frames while it does.

### 3.12 — `drawEnemy` runs with no camera cull — **OPEN, phase 7**

`game.js:967` is unchanged: `for (const e of enemies) if (e.alive)
drawEnemy(e);`. Nothing is slow. Phase 7, and only if something feels slow.

### 3.13 — blit convention drift — **OPEN, nit**

`game.js:1238` is unchanged apart from being wrapped across two lines: still
`Math.round(e.x) + kx` with the recoil folded into the position and no `dx`,
against the hero's `p.x, p.y, shove, 0`. Still worth making the same before
eight more characters copy whichever one they find first.

### 3.14 — the showcase was never wired to him — **CLOSED, with a papercut**

`soldier.html` takes a character name, the nav works, and the page is the
instrument PASS1 asked for: the contact sheet shows the idle's key stepping
through three bow shapes, the march's six silhouettes, and — in ten seconds —
the wind's seven frames carrying one unchanging ring. It found §3.1 and §3.5
for me visually before I measured them, which is exactly the argument for its
existence.

The papercut: the URL written in the file's own comment, `soldier.html?who=rusty`,
does not work on this project's own dev server. `serve` rewrites it to
`/soldier` and drops the query, landing you on the hero with no indication that
it ignored you. `/soldier?who=rusty` works. One character in a comment.

---

## 4. What round 2 broke

Nothing that costs the player anything today. Four things that cost the next
author something, in order.

### 4.1 — the `carry` comment in `rustyArt` describes a mechanism that is not there — **medium**

```js
// carry: march and idle declare the same phase, so a soldier who stops for
// a frame at the end of his patrol and starts again does not restart his
// legs.
else if (e.walking) a.set('march', false, true);
```

No clip in `Rusty.clips` declares a `phase`. `Pose.Anim.sharesPhase` requires
`a.phase && a.phase === b.phase`, so it returns `false`, and `carry` is a no-op:

```
  phases declared by Rusty.clips    idle (none)  march (none)  wind (none)
                                    shoot (none) hurt (none)
  sharesPhase(march, idle)          false
  frame before stopping             4
  frame after restarting            1
```

The hero declares `phase: 'stride'` on `run` and `runShoot`, which is the
working example two files away. The practical cost here is small — `e.walking`
fixed the hit-stop case, which was the expensive one, and a clamped soldier sits
in `idle` rather than oscillating — but the comment asserts a guard that is not
running, and this is the second character of ten.

### 4.2 — the key check cannot fail — **high**

§3.1. Listed again here because it is a *regression in the instrument*, not just
an open art item: round 1's blockers shipped behind a check that read the
drawing and reported the simulation, and PASS1 §6 item 2 said the fix is
unprotected without a check that cannot pass again. Round 2 did that for the
interrupt and then wrote a new check with the same disease for the key. If this
ships, the next three characters inherit it.

### 4.3 — `artDt` is restored only in `frame()`, so the suites animate at zero after the first hit-stop — **medium, pre-existing, newly load-bearing**

`tick()` sets `artDt = 0` on a frozen frame and never restores it; `artDt = dt`
lives in `frame()`, the `requestAnimationFrame` loop. Any hand-driven loop —
all four suites, and every probe in this review and in PASS1 — therefore runs
with `artDt` stuck at 0 for the rest of the run once anything calls `Fx.hold`.

Demonstrated: a marching soldier held on `march1` for 200 consecutive frames,
then the same 200 frames with `artDt = 1/60` set by hand showing a clean
`march1…march6` cycle.

This is phase-2 code and no player ever sees it, but the comment above `tick`
says the two halves exist "so the suite can drive a real frame instead of
writing its own", and a frame that does not advance the art is not a real frame.
It also means the new freeze check's evidence line — "across the frozen frames:
march:march1 march:march1 march:march1" — is weaker than it reads: the clip
could not have advanced even if `rustyArt` had wanted it to. (The check is still
sound, because the round-1 fault switched the *clip*, which `set()` does
instantly regardless of `artDt`. I re-ran the freeze on all six march frames
with `artDt` restored and all six hold.) One line in `tick()`.

### 4.4 — two small couplings and three stale comments — **low / nit**

- **The cull does not reset `e.walking`.** `game.js:553` resets `hurt`, `kx`,
  `knock`, `wind`, `fired` and forces `e.anim.set('idle', true)` — and then the
  same frame's `rustyArt` reads the stale `e.walking` and puts the clip straight
  back to `march`. The forced idle is defeated for exactly the enemies it was
  written for. Add `e.walking = false` beside `e.wind = 0`.
- **`fireAt` mutating `e.anim`** is the new simulation→drawing coupling, and
  its one-frame residue is §3.6. It is guarded (`e.anim && e.anim.clips.shoot`)
  so the jack is unaffected today; when the jack gets a pose system in the next
  round, a clip named `shoot` will inherit this behaviour silently.
- **`e.cool` written from inside the bullet loop** is the other new coupling.
  It is correct, it is guarded by `if (e.wind > 0)` so a second bullet in the
  same frame cannot re-pay it, and it introduces `Math.random()` into the damage
  path — the new check's `gap >= 55` has margin against the 60–90 tick spread, so
  that is fine.
- **`paint()`'s parameter list is stale.** It documents `step -2..2` (the march
  now uses ±3), `bob -1..0` (`wind1`/`wind2` use +1), and does not mention `lift`
  or `flift` at all, which are the two parameters the round added.
- **The muzzle check's pose list went stale with the clip.** It still tests
  `['aim', 'fire1', 'wind3']`, written when the wind had three poses and `wind3`
  was its last. I checked all 21 poses by hand: every one has ink under its
  muzzle mark, so there is no live fault, only a list that stopped covering what
  it was written to cover.

---

## 5. Playing against it

Judged frame by frame from filmstrips cut out of real frames of the running
game — the room, the camera, the HUD — rather than from the atlas. (The live
`requestAnimationFrame` loop is throttled while this session's browser pane is
hidden, so real-time hands-on play was not available to me; everything below is
the game's own `tick`/`draw`/`afterDraw` frame, driven at 60 Hz, with the
pictures taken off the canvas.)

**Is it readable at real speed and real size?** Yes. The game is drawn between
about 1.5× and 3×. At 2:1 and 3:1 the nine sampled ticks of a real tell read as
one motion: he plants with his feet apart and settles a row, the rifle climbs
out of the hang into level across the middle of the window, the torso leans back
and then forward. The plant is the part that does the work, and PASS1 was right
that an outline change is what carries: 24 of 40 silhouette rows and a boot span
going 5 → 9 is visible before you have focused on him.

**Is it readable at the edge of the screen?** The question is partly answered by
the geometry. `FIRE_RANGE` is 200 and the camera keeps the player roughly
centred, so a soldier who can shoot you is at screen x ≈ 175 or ≈ 465 of 640 —
the outer third, never the edge. At maximum range (195 px, screen x 464) I cut
the same filmstrip against the wallpaper he actually stands in front of: the
rifle's climb still reads at 2:1, and the dark contour holds his shape against
the purple. The one case where he *is* near the edge while firing is §3.3's — a
tell you have run away from — and that case should not exist.

**The one thing that does not read:** the last six ticks. Ticks 18, 21 and 24 of
the filmstrip are indistinguishable until the flash appears. The warning stops
escalating at tick 15 and the shot arrives out of a held frame. See §3.5.

**Is he still a threat, now that interrupting him costs him a second?** Yes, and
the trade is sound. A player who ignores him takes 3–5 hits in twenty seconds. A
player who moves on the tell takes 2. A player who shoots on the tell takes none
and kills him — which is what a telegraph is for, and which was *not* available
before this round. He is not free.

The asymmetry underneath it is the thing to know, and it is phase 5's: see §7.1.

---

## 6. IP and safety — checked explicitly, naming what I looked at

The palette changed this round; **the cap did not.** I diffed it: `p.round(X + 4
+ lean + tilt, CAP, 10, 3, C.rust, true)` and `p.rect(X + 3 + lean + tilt, CAP +
3, 12, 1, C.paint.shade)` are byte-for-byte what round 1 shipped. What changed
is the comment above them and the colour `C.rust` resolves to. So this is a
re-check of the same geometry in a darker, cooler ramp, not a check of new art.

What I looked at: the head and cap at **14×** over the floor colour, in both
facings, on `stand`, `march1`, `wind1`, `wind7`, `fire1` and `hurt1`; the whole
figure at **10×** over the floor colour in both facings on nine poses; the whole
figure at 1×, 2× and 4× over all six of the room's commonest surfaces; and the
showcase at **6×** and on the full contact sheet.

**No Nazi or SS resemblance — clean.** A 10×3 rounded crown with a 12×1 dull
brick-red band one pixel proud on *both* sides, symmetric front and back, so it
reads as a hatband or a soft brim. There is no peak, no visor, no badge, no
eagle, no skull, no wreath, no runes and no device of any kind. There is no
armband, no collar tab, no shoulder board, no belt or cross-strap. At 14× the
only marks on him are the hat band, one row of the same red at the collar, two
brass buttons, one eye pixel, a blue-grey rifle and boot caps, and the key. The
darker ramp made the band *less* distinct, not more. Nothing resolves into
insignia at any magnification, because there is nothing there.

**No Metal Slug resemblance — clean.** The nearest figure in that game reads as
a peaked cap with a visor, sunglasses, tan or olive fatigues and a rifle carried
across the body. This character has a brimmed soft hat, no eyewear, one eye, a
stamped tin coat with flaked enamel, and a rifle held out along the facing. No
vehicle, no name, no mechanic borrowed. The darker, browner ramp moved him
*further* from olive drab than round 1's rust did.

**No Toy Story resemblance — clean.** Stamped tin with a wind-up key, rust and
flaked paint, standing on his own boots with no base. Not green, not plastic, no
cowboy, no spaceman, no piggy bank, no slinky, no potato-head, no aliens, no
child, no humans. The premise is unchanged.

One observation, not a finding: the new silhouette at 10× reads as a small
figure in a broad soft hat, which is further from any military cap than round 1
was. That is the right direction for the constraint.

---

## 7. What is left, ranked

Each marked with the phase that owns it.

| # | item | phase | cost |
|---|---|---|---|
| 1 | the key does not turn through the tell, and the check that says it does measures translation (§3.1, §4.2) | 3 | **high** |
| 2 | `game.js:157` promises two escapes from the tell that do not work; `sees` is never re-checked in the wind branch (§3.3) | 3 (the comment) / 5 (the design) | **high** |
| 3 | the last six ticks of the telegraph are one drawing; the wind clip has no identical-frame check (§3.5) | 3 | medium |
| 4 | `rustyArt`'s `carry` comment describes a guard that is not running — no clip declares a `phase` (§4.1) | 3 | medium |
| 5 | `artDt` is restored only in `frame()`, so every hand-driven loop animates at zero after the first hit-stop (§4.3) | 3 (test hygiene) | medium |
| 6 | the corpse still shares no colour with the living toy, and the gap doubled to 51 luma (§3.11) | 3, deferred by plan | medium |
| 7 | the contrast check still measures area-weighted mean luma (§3.10) | 3 | low |
| 8 | the cull does not reset `e.walking`, so its forced idle is undone the same frame (§4.4) | 3 | low |
| 9 | a bullet landing on the firing frame still puts the flash on a pose that is not drawn (§3.6) | 3 | low |
| 10 | `paint()`'s parameter ranges are stale; `lift`/`flift` undocumented (§4.4) | 3 | nit |
| 11 | the muzzle check still tests three poses of twenty-one (§4.4) | 3 | nit |
| 12 | `soldier.html?who=rusty` loses its query on this project's own dev server (§3.14) | process | nit |
| 13 | blit convention still drifts from the hero's (§3.13) | 3 | nit |
| 14 | `drawEnemy` runs with no camera cull (§3.12) | 7 | nil today |

### 7.1 — for phase 5, recorded not fixed

Being staggered is **cheaper for him than firing**. Measured over six runs each:

```
  e.cool after he completes a shot      1.83  2.08  1.83  2.03  1.94  1.87
  e.cool after being interrupted        1.19  1.19  1.17  1.11  1.45  1.46
```

So a player who interrupts every tell faces a wind-up roughly every 1.55 s,
where a player who lets him shoot faces one every 2.3 s — about 48% more
telegraphs for the player who is playing well. That is not wrong (they are
taking no damage for it, and it keeps him present rather than silent), and the
commit's framing of it as a cost to him is true of the *shot* if not of the
*clock*. It belongs in the balance pass with the patrol widths and the 21-tick
number, and it should be decided deliberately rather than inherited from
`1 + Math.random() * 0.5` being smaller than `1.5 + Math.random() * 0.7`.

Also still phase 5, unchanged from PASS1: the tell gives anticipation rather
than room, jumping is worse than standing still, shooting dominates movement as
counterplay, and the patrol widths put him at a bound for most of an approach.

### What I would still not spend a round on

The 21-tick number (the commit is right that re-tuning it before the mechanic is
honest would be guessing twice); the corpse drawings (item 6 belongs to the
mouse-and-jack round, as the plan now says); a richer or taller drawing of him;
the off-screen draw cull; `RUN`, the controls, the resolution; sound.

---

## 8. Can round 2 be signed off?

**No — but it is four items from it, and three of them are one line.**

Both blockers are closed by measurement and the character is materially better
than the one PASS1 reviewed. If the round had claimed only what it delivered I
would sign it. What holds it is that the round was convened to remove a specific
fault — *a check that reads one quantity and reports another, letting a false
claim ship* — and it reproduced that fault in the same commit, on the one object
the file says in capitals is the whole point of this character.

**What must change:**

1. **Make the bow turn through the tell, and make the check able to see that it
   does.** The seven wind poses sample the odd eighths only, which alias onto
   two drawings that differ by one highlight pixel; `0 .125 .25 .375 .5 .625
   .75` hits all four bows and ends face-on. And normalise the check's bow
   signature against its own bounding box, so translation cannot score as
   rotation. Seven numbers and one line. (§3.1, §4.2)
2. **Make `game.js:157` true.** Either re-check `sees` inside the wind branch,
   or stop telling the next author that breaking line of sight cancels the shot.
   One line either way; which one is a design call, and the design half is phase
   5's. (§3.3)
3. **Fix the `carry` comment or declare the phase.** `march` and `idle` do not
   share a cadence, so the honest fix is to delete the claim. One line. (§4.1)
4. **Restore `artDt` in `tick()`.** The suites are the instrument this project
   runs on, and after the first hit-stop they are measuring a still image. One
   line. (§4.3)

Items 3–14 of §7 can be carried, and item 6 should be — it is the mouse-and-jack
round's by the plan's own structure. I would not hold the round for §3.5's held
final frames either, but I would want them *written down* rather than left for
the fourth reviewer to find, because the clip has no check that can see them.

**Is the rusty soldier done enough to move on to the mouse and the jack?**

Yes, once the four above land. Everything structural is now right and will be
copied forward correctly: the clip comes off simulation state, the muzzle comes
off the drawn pose, the palette separates by value against the surface he
stands on, the march is a walk, the showcase takes a character name, and the
suite has four or five checks in it that are genuine counter-examples for faults
that were really there. The parts of `pose.js` the second character still has
not touched — `reach`, `joint`, `plate`, `tri`, `dither`, `oval`, `disc`,
`gleam`, `soft`, `phase`, `carry`, `then` — are the same twelve PASS1 listed,
and `carry` is now worse than untouched because it is claimed and not working.
The jack's juddering lid and the rescue toy's salute are where the solver and
clip chaining finally get tested, and that round is still the one that answers
round 1's claim 1.
