# Phase 1 — sixth independent review

I read `pose.js`, `soldier.js` and `soldier.html` cold, built a harness, and
took every measurement below before opening any of the five previous reports,
`README.md` or the commit log. Most of the effort went where I was asked to put
it: commit `78592a3`, which is the only part of the character nobody
independent has looked at.

**No blockers.** Nine findings, ranked, none of which I would hold the gate
for. Details below, with the measurement for each.

---

## 0. How I measured

A 2D-canvas shim in Node — `fillStyle`, `fillRect`, `clearRect`,
`getImageData`, `putImageData`, `drawImage` with the save/translate/scale the
mirror pass uses, and a `fillStyle` setter that *ignores a non-string exactly
as a real canvas does*, so the class of bug pass 3 found would still be
invisible to me rather than quietly fixed by the harness. `pose.js` and
`soldier.js` are concatenated and run in one `vm` context, which gives the real
`Soldier` object, the real atlas and the real `Pose.Sheet`. Every pose comes
back as a grid of `#rrggbb`.

Three things made this worth doing properly:

* **Both commits, side by side.** The loader takes a commit per file, so I
  could bake the *pre-commit* `soldier.js` against the *post-commit* `pose.js`.
  That isolates the palette change from everything else in the same commit,
  which is the only honest way to test the claim that nothing already drawn
  moved.
* **One trap worth recording.** `execSync` on Windows runs through `cmd.exe`,
  which eats `^`. My first run of the old/new diff used `78592a3^` and
  therefore compared HEAD with HEAD and reported a flawless zero everywhere.
  `78592a3~1` is correct. Anyone re-checking this on Windows will hit it.
* **The real page.** Review five could not reach localhost from its pane. The
  cause is findable: `.claude/launch.json` declares port 8082, `npx serve`
  bound **53001**, and the preview tool proxies the port it was told about.
  `preview_logs` prints the port the server actually took — go to that and the
  page loads. Both suites run:

  * **`runTests()` — 69/69**, in `index.html`.
  * **`runArtTests()` — 36/36**, also in `index.html` (it needs `Sfx` and
    `player`, so it cannot be run on `soldier.html`). Note for the next
    reviewer: it must be loaded with *indirect* eval — `(0,eval)(src)` — or its
    helpers close over the wrong scope and it throws `art is not defined`.

  Audio muted via `ts-muted` and `Sfx.muted` before anything ran.

The game canvas was read back directly with `getImageData` to settle one
finding against the real floor tiles rather than against the atlas.

---

## 1. The four things in `78592a3`, one at a time

### 1.1 The palette went from five steps to seven — verified, exactly

> *"mid and sheen are mixed between their neighbours in `ramp()`, so nothing
> already drawn moved by a pixel."*

**Confirmed, to the pixel.** I baked the pre-commit `soldier.js` against both
versions of `pose.js` and diffed all 46 poses of that commit:

```
pose count, old pose.js / new pose.js:  46 / 46, same names
poses changed by the palette change alone:  0
pixels changed:                             0
```

`far()` on the five authored steps, old index-shift vs the new `FAR` table:
identical for all ten materials. The rim map on the five authored steps, old
`i+1` vs the new `RIM` table: identical for all ten materials, 45 entries then,
63 now, no authored entry moved. The explicit tables do exactly what their
comments say they do, and they were the right call — a blind shift of three
would have sent `light` to `mid`.

The `rimMap` guard works. Fed two ramps sharing a step it throws:

```
pose.js: rimMap - b.dark is #5f1310, which a already declares.
```

No ramp in `C` declares a colour twice, within itself or against another, so
the guard is currently silent. Palette closure over all 70 poses: **54 distinct
colours, 0 off-palette.** The commit message's figure is right.

One thing worth knowing rather than fixing. The map now contains the mixed
steps, and the lift from a mixed step is roughly half the lift from an authored
one — `red.mid` gains 11.5 luma where `red.shade` gains 24.0. I checked whether
that matters: of **5,699 rim-lit edge pixels across the whole atlas, 0 are
painted in a mixed step.** The half-tones all land in the interior. Non-issue,
measured and closed.

### 1.2 The `soft` flag — the opt-ins are right, with one real gap

Who asks for it: the shako crown (`round 11×6`), the near and far thigh
(`limb t=5`), and in the flat drawings the coat (`round 15×10`), the rolled
shako (`round 10×6`) and both floor thighs.

Who could have and does not: **the face.** `round(headX, headY, 9, 7, C.face)`
is `h ≥ 6` and would qualify. It is left flat, which is the decision the
palette comment asks for and the one the commit says it made. Confirmed in the
pixels — there is no `face.mid` or `face.sheen` anywhere on his head.

Nothing else in the character is big enough to take it. The shin, both arm
segments and the rifle stock are `t = 4`, one short of the `t ≥ 5` gate; the
boot and the hand are `h = 3..4`, under the `h ≥ 6` gate. So the flag is
exactly where it should be, and three shapes are *just* under the threshold,
which is the right side of the line for a sprite this size.

Three small things fell out of the audit:

* **`Paint.plate` is never called by this character.** Its `soft` branch is
  untested by anything that runs. Nine more paint functions are coming and that
  is the branch they will reach for first.
* **Two soft lines are painted and then immediately covered.** `round`'s
  across-the-form sheen column lands at `x + w - 2`, and the shako then paints
  `rect(cx0 + CAP_W - 3, crownTop + 1, 2, 4, C.navy.light)` straight over it.
  In the flat coat, the `mid` column at `x + 1` is covered by the crumpled hem.
  Harmless; two wasted calls per bake.
* **The real gap is `far()`**, which is finding 3.5 below.

### 1.3 Sixteen frames — the headline claim holds, and one thing broke

**The idle's crown. Confirmed exactly.** Read off the `headTop` mark:

```
new (16):  10 10 10  9  9  8  7  7  7  7  7  8  8  9 10 10   worst step 1
old  (8):  10 10  8  7  7  9 10 10                            worst step 2
```

Identical to the figures in the commit message. Three rows of travel, never
more than one at a time, and the wrap is zero. This was the thing the pass was
asked for and it is done.

**The run's sampling. Confirmed, and better than claimed.** The eight original
phases sit at `run1, run3, … run15` (squash 2, 5, 3, −1 twice over — the
`STRIDE` table exactly), the midpoints are between them, hip travel is 6 rows,
and the body's largest step from one drawing to the next halved:

| | old 8×2 | new 16×1 |
|---|---|---|
| largest body translation between consecutive drawings | 4 rows | **2 rows** |
| foot-skate per 16-tick cycle (per-tick accounting) | 28.3 px | **16.0 px** |
| frames where the planted foot does not move at all | 4 of 8 (whole frames) | 2 of 16 (one tick each) |

The commit claims "slip per planted transition 0.83 px → 0.42 px". I get those
numbers under its own definition (mean over planted-to-planted `fx`
transitions, planted = `lift === 0`), so the claim is sound. My own per-tick
accounting — which charges every tick the body advances while the foot does not
— says the improvement is larger than claimed: **44% less skate per cycle.**
The 2-tick holds that froze the foot for a whole extra tick are gone, and that
is most of it.

**What broke: the flight phase, and it is now shorter than the old one.**

`boot()`'s pitch branch draws a row at `y + 4` where the flat sole ends at
`y + 3`, and `ay = 49 − 3 − lift`. At a half-pixel lift that rounds the wrong
way. Measured, from the painted boot's lowest row:

| | frames the design calls airborne (`lift > 0` both legs) | ticks with no boot pixel on row 49 |
|---|---|---|
| old 8×2 | 2 frames = 4 ticks | **4** |
| new 16×1 | 6 frames = 6 ticks | **2** |

Four of the six frames the table calls airborne — `run6`, `run8`, `run14`,
`run16` — still have a boot pixel on the floor row, because a lift of 1.5
gives `R(44.5 + 4) = 49`. The source argues at length, and correctly, that the
flight frame "is the cheapest pixel of honesty in the cycle". Finely sampling
the cycle halved it.

The same arithmetic also puts paint *through* the floor — finding 3.3.

Everything else I looked for in the interpolation came back clean. No channel
that needed to stay discrete was blended into nonsense: `tors` is not
interpolated at all (so no fractional loop bound anywhere — the tunic's
`for (let i = 0; i < n; i++)` is always an integer count), `tick` is rounded
inside `escapement`, and every fractional coordinate reaches a paint call that
rounds. **No anti-aliasing, 0 off-palette colours.** No frame is a duplicate of
its neighbour: the smallest consecutive change round the run loop is 547 px.
Nothing is clipped — baked into a 128×112 frame, every one of the 70 poses has
the same bounding box it has in 64×56, and the widest (`collapse4/5`, 59 px)
still has five columns spare.

### 1.4 The escapement and the key — both exactly as described

Baking four poses that differ only in `tick` (using the new `def.bake`, which
is the right thing to have exported):

```
glass:  old 2×2 at 22,33   ->  new 3×3 at 22,32
window: 5×5, brass surround, one lit corner
tick 0->1: 4 px change   1->2: 4 px   2->3: 4 px   3->0: 4 px
```

Four positions, four pixels every time, anchored one row higher. Exactly the
claim.

The key: the `keyb` ramp itself is unchanged; it is the *drawing* that stepped
up, `r.body → r.light` for the ring and `r.light → r.lit` for the gleam. In the
baked atlas the key went from **21 px at luma 90 + 3 px at 119** to **23 px at
119 + 1 px at 155**. Luma 90 → 119, precisely as stated. Against the room it is
now clear of the wallpaper stripe (luma 73) and still under his own buckle
(237) and buttons (198), which is the ordering the comment asks for. I looked
at it at 6× on the page: the bow reads as a loop you could put a finger
through, and it is the most recognisable thing in his silhouette without being
the loudest. This one is simply good.

---

## 2. The showcase page

**Pass 5's blocker is closed.** `clipList` names all 12 clips, the sheet lays
out 73 frames, and the set of poses it never shows is empty:

```
clipList covers 12 of 12 clips; 73 frames / 70 distinct poses of 70 baked
poses the sheet never shows: []
```

`pick()` does route through the bridges — `idle → shoulder → run`,
`run → rest → idle`, `idle → raise → shoot` — and its extra guard
(`BRIDGE[key] || !GROUND[key] || !GROUND[at]`) correctly handles the eight
clips `playerArt`'s `go()` never has to deal with. Measured across the joins
the page now plays, the rifle moves 8.1, 11.7, 11.0 px per step instead of 28
in one. That works.

Two things about the page are findings, at 3.1 and 3.8.

---

## 3. Findings, ranked

### 3.1 — Rank 1. The contact sheet can no longer be taken in at once, and the stage now overflows its own column

The page's own comment says the sheet is laid out *"so a nine-clip character
fits in a picture you can take in at once rather than a column you have to
scroll"*, and the CSS says `.wrap { max-width: 1680px }` is *"Wide enough for
the contact sheet at 1:1 (1616px)"*. Both were true at nine clips and eight
frames. Measured in the running page:

```
sheet canvas   3200 x 2656     visible column   981 wide
stage canvas   1060 x  440     visible column   981 wide
```

The widest clip went from 8 frames to 16, so a row is now `16 × 198 = 3168` px.
**Five of the run's sixteen frames are visible without scrolling; eleven are
not** — and the run is the clip the player lives in. At the widest window the
`max-width` allows (a 1652 px column) it is still half a sheet. The 1616 in the
CSS comment is out by a factor of two.

The stage is the sharper half of this. It went **960 → 1060** in this commit,
and 960 fit the column while 1060 does not. The right-hand reference — the
`mirrored` one, at `x = 920`, 128 px wide — is cut at 981, so **a little under
half of the mirrored figure is off-screen** at the page's own layout width.
Mirroring is the one thing on that page you cannot check from the other views.

*What I would do.* Wrap the contact sheet's rows instead of running them
straight (the code that computes `widest` could cap at, say, 8 and run a clip
onto a second line), or drop the sheet's zoom from 3 to 2. And move the three
reference figures left so the row ends inside 960 again — at `z = 2` they need
`540 + 3×64, 772 + 2×64, 920 + 2×64`; sliding the last two to 700 and 830 fits
all three in 958.

### 3.2 — Rank 2. Three detached, rim-lit brass pixels beside the rifle, in every idle frame

Connected-component analysis of all 70 poses, 8-connected (so a diagonal touch
counts as joined, which in pixel art it is). Only two things are genuinely
detached from him, and one of them is the shako leaving his head in `collapse3`
and `collapse4`, which is the drawing. The other:

```
idle1 .. idle16   3 px at 42,37 (and 42,36)   all three #eccb5e, luma 202
```

It is the rifle's trigger guard. `drawGun` draws it with
`span(-2, 0, 1, C.brass, 3)` — offset **3** across the barrel, while the
receiver it should hang from is `t = 3`, i.e. ±1. That leaves exactly one empty
column between them. At `ang: 78`, which is every idle frame, the gap is
vertical and clean:

```
      x40   x41   x42
y37   stL    .    brL
y38   stL    .    brL
y39   woL    .    brL
```

Two things make it worse than three stray pixels usually are. Being an isolated
component it is *all edge*, so the rim pass lifts every one of them —
`brass.body` (luma 158) steps to `brass.light` (202). It is drawn in the
brightest thing on him except the buckle, and it is in the pose he spends most
of the game in. This is exactly the failure mode the `keyb` exclusion in
`rimMap` exists to prevent, arriving by a different door.

*What I would do.* `span(-2, 0, 1, C.brass, 2)`. One character.

I am flagging this as new because three previous passes ran connectivity scans
over this character and none of them reports it — pass 5 §3.2's scan found the
key's bow and three one-pixel strays and did not find a three-pixel component
present in every frame of the idle. I may be wrong about which scan should have
caught it, but the pixels are not in dispute.

### 3.3 — Rank 3. Four more poses now paint a boot row through the floor

Pass 3 §2.3 found this class and measured it exactly: `boot()`'s pitch branch
draws at `y + 4` while the flat sole ends at `y + 3`, so any pose with
`pitch ≠ 0` and `lift: 0` puts a boot row under the floor. **Confirmed, still
open, and this commit added four poses to it.**

Lowest painted non-contour row per pose, against the sole row 49:

| pose | row | new? |
|---|---|---|
| `aim`, `recoil1`, `recoil2`, `hurt2`, `fall2` | 50 | no — pass 3 found all five |
| `collapse1` (the rifle muzzle) | 50 | no |
| **`run2`, `run10`, `runAim2`, `runAim10`** | **50** | **yes — from the interpolation** |

The new four are the half-pixel case: `lift: 0.5` gives `ay = 45.5`, which
rounds the boot's top *up* to 46 and its pitch row to `R(49.5) = 50`. `land1`,
which pass 3 measured at row 51, is fixed — I could not reproduce it, and the
source records the squash 7 → 6 change that fixed it.

I settled the visibility in the running game rather than on the atlas. With the
player parked on flat floor and `aim` blitted exactly as the game blits it, read
straight off the game canvas:

```
y298  ....BBBBB..BBBBBBBBBBBBBBBBB~.....   boot px 22
y299  ....BBBBBBBB~BBBBBBBBBBBBBBBB~....   boot px 24
y300  <= FIRST ROW OF THE FLOOR TILE  ....~~~.BBBB~~~~~~~~~~~~~~~~~....   boot px 4
y301  ........~~~~......................
```

Four boot pixels on the first row of the floorboard and the dark contour on the
second. It reads as the toe biting into the plank, not as a hole, and it
happens every time the player stands still and fires.

*What I would do.* The row is also the wrong row geometrically: up on the toe,
the toe stays on the floor and the *heel* leaves it. Drawing the pitched end at
`y + 3` and taking a row off the lifted end fixes the floor breach, the
geometry and the shortened flight phase in 1.3 all at once. It touches
`test-soldier.js`'s `sole` helper, which currently encodes the extra row as
expected (`+ ((k.pitch || 0) ? 1 : 0)`), so the suite would need the same edit.

### 3.4 — Rank 4. "in the game, 2:1" is only 2:1 at one window size

The game canvas is `640×360` with `width:100%; height:100%; object-fit: contain`,
so its scale is whatever the window gives it. Measured in the real page at three
viewports:

| viewport | game scale | device px per game px (dpr 1.5) |
|---|---|---|
| 1024×768 | **1.6 : 1** | 2.4 |
| 1280×720 | 2 : 1 | 3 |
| 1920×1080 | **3 : 1** | 4.5 |

So the reference labelled *"in the game, 2:1"* is 25% larger than the game on a
1024-wide window and the *same size as the one labelled "three times size"* at
1080p. Worse for a judgement made by eye: at a non-16:9 window the scale is not
an integer, so `image-rendering: pixelated` gives game pixels that are
alternately 2 and 3 device pixels wide — which the showcase, drawing at integer
zooms, never shows.

*What I would do.* Label it `2:1 — a 1280-wide window` and add one line to the
page saying the game scales with the window, between about 1.5× and 3×. The
honest alternative is to pin the game canvas to integer scaling, but that is a
phase-2 decision about the game, not about him.

### 3.5 — Rank 5. `soft` on a far-side limb has nothing to be soft with

Pass 3 §3.4 found that `far()` collapses three of five steps. The new `FAR`
table was written explicitly to preserve that behaviour — which was the right
call for *this* commit, and which also locks the defect in. Resolved:

```
far(trous):  body=#1b2440  mid=#1b2440  sheen=#293861  light=#293861  dark=#1b2440
             sheen == light (true)      mid == body (true)      for all ten materials
```

So on a far-side limb the soft sheen line is painted in the light edge's own
colour and the mid line in the core's. `leg()` passes `soft = true` for the
thigh of **both** legs. Measured over the poses shared between the two commits:

| | tones on the thigh | pixels the flag changed |
|---|---|---|
| near thigh (`C.trous`) | **5** | 100 px of genuine half-tone |
| far thigh (`far(C.trous)`) | **2** | 58 px that widened a flat band from 1 row to 2 |

The far thigh's lit edge is now two rows of one colour where it was one. It is
not wrong — it is 58 pixels of no effect, and it slightly widens the brightest
thing on the leg the `far()` ramp exists to push back.

*What I would do.* Nothing in phase 1. For phase 3, pass 3's prescription still
stands and is now cheaper to apply, because `FAR` is a table: give it
`dark→dark, shade→dark, mid→shade, body→shade, sheen→shade, light→body, lit→body`
and re-bake, then look at the far leg. It will move pixels, which is why it
belongs in its own pass with its own look.

### 3.6 — Rank 6. The idle's extra frames went to the head and the plume; the chest and the hips still step together

Pass 3 §3.1's diagnosis was that *"the chest and the hips change on exactly the
same frames — zero lag"*, and its prescription was *"give the hips a frame of
lag and spread the chest's step over two frames"*. The commit did neither; it
compensated with `headY` so the crown lands on a one-row curve. That fixed the
symptom pass 3 measured and left the cause.

Distinct values each channel takes over a loop:

```
old idle (8):   squash 2  tors 2  headX 3  headY 2  plumeX 3  tick 2
new idle (16):  squash 2  tors 2  headX 3  headY 2  plumeX 4  tick 4
```

`squash` and `tors` still take one step each, on the same two frames. Resolved,
`torsoTop` is `27 27 27 27 27 25 25 25 25 25 25 25 25 27 27 27`. Consecutive
pixel differences round the loop make it visible:

```
136  16  172  162  [528]  169  12  26  147  16  166  161  [522]  169  12  6
```

Two transitions carry three and a half times the change of the median; the
other fourteen are the head, the plume and the gear. Pass 3's "51% of the loop
the body does not move" is now **37.5%** (six transitions under 30 px of ~770,
six ticks each, 36 of 96), so this is better and not fixed. He breathes in one
step and then holds his breath finely sampled.

One side-effect worth a line: because the crown now rises one row where the
collar rises two, **the neck is consumed for one frame** at `idle6` and
`idle13` (neck rows round the loop: `0 0 0 1 1 0 1 1 1 1 1 0 0 1 0 0`). Three
pixels, 100 ms. Not worth acting on alone, but it is a symptom of the same
thing.

### 3.7 — Rank 7. The escapement window lost a row of headroom and has no bound

`escI = beltI - 5` where `beltI = tors - 4`, so the window's top row is
`tors − 9`, and nothing checks it — unlike the buttons two lines above, which
have `if (i < 1) continue;`.

| | window height | top row at `tors` | shallowest pose | margin |
|---|---|---|---|---|
| before | 4 | `tors − 8` | `collapse3`, tors 10 | 2 rows |
| now | 5 | `tors − 9` | `collapse3`, tors 10 | **1 row** |

At `tors = 9` the window lands on the collar; at 8 it floats off the top of the
tunic. Nothing in the character goes below 10, so this is not a defect today —
it is one row of margin, and nine more characters are going to write their own
`tors` tables against this paint function.

*What I would do.* One line: `const escI = Math.max(1, beltI - 5);`.

### 3.8 — Rank 8. The showcase drops the phase carry on `run → run + fire`

`playerArt`'s `go()` ends with `a.set(name, false, keepPhase)` and is called
with `keepPhase = true` for exactly the pair the phase machinery was built for.
The page's `pick()` ends with `anim.set(key, true)` — forced, no carry. So
pressing **7. Run + fire** while the run is playing restarts the stride at
frame 1, which is the snap `Anim.sharesPhase` exists to prevent.

Measured, pixels changed on that one transition:

| | page (`set(key, true)`) | game (phase carried) |
|---|---|---|
| worst | **837 px** (from `run7`) | 318 px |
| worst extra the page invents | **519 px** | — |
| worst muzzle jump | 13.0 px | 10.0 px |

The page shows a leg snap the game does not have. It errs towards making him
look worse than he is, so it cannot cause a false sign-off — but the one
mechanism in `pose.js` that exists to stop that snap cannot be seen working on
the page built to show the animation off.

*What I would do.* `anim.set(key, true, true)` on the last branch of `pick()`.
`sharesPhase` already guards it — only `run` and `runShoot` declare `stride`,
so nothing else can carry.

### 3.9 — Rank 9. The window does not finish "a row clear of the belt"

`soldier.js` says of the escapement: *"Five rows now, so it starts one higher
and still finishes a row clear of the belt."* Measured off the atlas in
`idle1`: window rows 31–35, belt row 36. **Zero rows clear**, in every upright
pose, and it was zero before the commit too. A comment, not a defect; it is in
here because the next person will read it and believe it.

---

## 4. Known-open items — confirmed or corrected

| item | verdict | my measurement |
|---|---|---|
| `run → runShoot` muzzle pop | **confirmed open** | 10.0 px worst, with the phase carried, at `run3`. Still 16% of the frame width |
| the run's over-busy rifle | **improved, open** | `gun.ang` still swings −10 to −22, but the finer sampling halved the per-drawing move: worst frame-to-frame muzzle travel is 4.1 px in `run`, 2.0 px in `runAim` |
| `idle → rise` cut | **confirmed open** | 19.8 px of muzzle travel — now the largest cut between any two upright poses |
| `collapse3 → collapse4` | **confirmed open** | 61.1 px, but it is a different drawing, not a bridgeable pose |
| the back of his silhouette gets neither rim nor contour | **confirmed open, with a number** | 13,066 silhouette edge pixels across the atlas: 7,873 are rim-lit, **2,799 (21.4%) are back edges that get neither** |
| `collapse5`'s unreachable hold | **confirmed, harmless** | `collapse5` begins at 0.45 s and the game locks for 9 s, so 600 ticks of hold has 8.55 s used and 1.45 s unreachable. It is the tail, not the frame |
| the one-pixel detached key bow | **corrected — see below** | |
| no frame-fit guard in `Sheet` | **confirmed, nothing overflows** | baked into 128×112, all 70 bounding boxes are unchanged; widest is `collapse4/5` at 59 of 64 columns, five to spare |

### Where I disagree with a previous report

**Pass 5 §3.2 — "the key's bow comes off its shaft in 23 of 46 poses."** Two
corrections, one in each direction.

*The count is wrong, and it is now universal.* Under 4-connectivity I measure
the break in **46 of 46 poses at that commit and 70 of 70 now** — not 23 of 46.
The extra `open` values the 16-frame interpolation produces mean there is no
longer any frame in which the bow is 4-connected to the shaft.

*The severity is right, and I would keep its rank.* Under 8-connectivity —
which is the connectivity that matters in pixel art, because a corner touch
reads as joined — the bow is attached in **every one of the 70 poses**. The gap
is still exactly the diagonal pass 5 describes. Its one-character fix
(`limb(cx, cy, sx - 1, sy, 2, r)`) is still the right one and still not urgent.

The thing that is *actually* detached, in the 8-connected sense, is the trigger
guard at 3.2 — which pass 5's scan did not report.

**Pass 3 §2.3 — "eleven poses paint below the floor."** Confirmed for
`aim`, `recoil1`, `recoil2`, `hurt2`, `fall2` and `collapse1`, all at row 50
with 4 px (2 for `collapse1`), which is pass 3's table exactly. I disagree on
`land1`, which pass 3 put at row 51 and which I cannot reproduce — the squash
7 → 6 change fixed it. I have not counted `collapse2`–`collapse5` as breaches:
they declare `onFeet: 0` and the rig comment says a pose going to ground is
explicitly not held to the floor row, which I think is right.

---

## 5. Safety and IP, audited against the drawing

Audited against the baked pixels, not the source comments, and then looked at
on the page at 6× and in the running game at 2.4×.

**On the Nazi / SS constraint — nothing to raise.** His cap is a shako: a tall
navy drum with a brim, a plain brass band and a red plume. That is the
Andersen / Nutcracker toy-soldier idiom and it is nowhere near a peaked cap or
a field cap. There is no insignia primitive anywhere in `paintUp` — the only
brass on the cap is a horizontal band, and no cross, eagle, runic or skull
shape exists in the pose data or in the atlas. No armband, no collar tab, no
breast eagle. The uniform is a red coat with a white cross belt and brass
buttons over blue trousers; there is no field grey and nothing in the
silhouette reads as a greatcoat or jackboots-and-breeches. The decision in the
source to carry no badge at all is the right one and it has held through this
commit.

**Metal Slug** — no bandana, no shorts, no vehicle, no named character, nothing
in the proportions or the colourway. **Toy Story** — he is painted tin with a
visible escapement and a wind-up key, red not green, with no flat base, no
cowboy, no spaceman and no premise about toys coming alive when people leave.

Clean on all three.

---

## 6. Does he read?

Yes. At 6× on the showcase the coat, the cross belt, the shako, the plume, the
key and the rifle are each a separate shape you can name. At the game's own
scale against the real room he still reads: the red carries, the plume gives
him a top, the key gives his back an outline, and the face is one eye, a
moustache and a cheek rather than a smear. The escapement window is legible as
*something turning* at 2.4×, which is new in this commit and which is the
single thing that most makes him a clockwork toy rather than a soldier in a red
coat.

The work in `78592a3` is good work. Three of its four claims are exactly true
as stated, the fourth (sixteen frames) is true of everything it claims and
quietly cost two ticks of flight, and the one headline fix — the head no longer
popping — is confirmed to the pixel.

---

## 7. Verdict

**Sign it off.**

No blocker. Nine findings, the worst of which is a page that now needs
scrolling to show what it was built to show, and the second of which is three
stray pixels and a one-character fix. Nothing in the character is wrong in a
way that would be expensive to change later, nothing breaks the pose system for
the nine characters that follow it, both suites pass against the real atlas in
the real page, and the safety and IP constraints are clean.

Six passes is enough. If any of this is done before phase 2, I would do 3.1 and
3.2 — one is half an hour on the showcase and the other is one character in
`drawGun` — and leave the rest for the pass that re-opens `far()`, which should
be a look-at-it pass rather than a fix-it-and-ship pass, because it moves
pixels on every far-side limb in the game.

---

### Appendix — what I measured, for anyone re-checking

* 70 poses baked headless; 46 more from `78592a3~1`; and a third bake of the
  pre-commit `soldier.js` against the post-commit `pose.js` to isolate the
  palette change.
* Full-atlas pixel diffs, old vs new, attributed by palette step.
* `far()` and `rimMap` resolved for all ten materials, old and new, on the five
  authored steps.
* Palette closure over all 70 poses: 54 colours, 0 off-palette.
* Per-pose lowest non-contour row against the floor row 49.
* Per-frame boot geometry (`round`/`sole`/pitch rows) for both run cycles, and
  foot-skate accounted per tick against 190 px/s.
* Landmark rows (`crown`, `collar`, `shoulder`, escapement, belt, hem, hip)
  resolved from `paintUp`'s own arithmetic for both idles and both runs.
* The escapement window baked at all four `tick` values via `def.bake`.
* Connected-component analysis of all 70 poses at 4- and 8-connectivity.
* Edge-pixel census: rim-lit vs back edges with no separation; mixed-step edge
  pixels.
* Frame-fit: every pose re-baked into 128×112 and its bounding box compared.
* `runTests()` 69/69 and `runArtTests()` 36/36 in `index.html` on the dev
  server, audio muted.
* The game canvas read back with `getImageData` at the floor tile, with `aim`
  blitted exactly as the game blits it.
* The game's render scale measured at three viewports.
* The showcase's stage and contact-sheet canvases measured against their
  visible column in the running page.

Scripts were written to files and run with `node`; nothing was pasted into a
shell.

---

## Editor's note — what I re-measured myself

Every load-bearing claim in this report I checked against the shipping atlas
and the running page before committing it. All of them hold. Three are worth
restating, because two of them are regressions the commit under review
introduced and the third is a caveat on a measurement in §3.2.

**§3.2, the trigger guard — confirmed, with one clarification.** Three pixels
of `#eccb5e` at x42, y37-39, with an empty column at x41 between them and the
receiver. `drawGun` draws the guard at offset **3** across the barrel while the
receiver is `t = 3`, which reaches only ±1. The clarification: counting the
dark contour as part of him, the idle is **one** connected component, because
the contour wraps the gap. Set the contour aside and it is **two**, the second
being those three pixels. Both are true; the second is the one that matters,
because the contour is drawn around a hole rather than across it, and the rim
pass has lifted all three to `brass.light` at luma 202 — the brightest thing on
him bar the buckle, in the pose he spends most of the game in.

**§1.3 and §3.3, the flight phase — confirmed, and it is a regression in
`78592a3`.** Lowest painted non-contour row per run frame, off the atlas:

```
49 50 49 49 49 49 47 49 49 50 49 49 49 49 47 49
```

Two ticks of the sixteen have no boot on the floor row — `run7` and `run15` —
against four in the eight-frame run. The half-lift frames (`run6`, `run8`,
`run14`, `run16`) are called airborne by the rig and still touch row 49,
because a lift of 1.5 rounds the boot up a row and the pitch branch then draws
one below the flat sole. The same arithmetic put `run2`, `run10`, `runAim2`
and `runAim10` a row under the floor, which is four poses added to pass 3's
list of six. **Sixteen frames bought smoother sampling and cost two ticks of
flight; that trade was not made deliberately and I did not notice it.**

And the art check named *the run leaves the ground, and comes back to it* did
not catch it, because its `sole` helper resolves the rig table rather than
reading the boot: it reports six airborne frames where the pixels have two. It
is the fault this project's own README names - a test that measures something
adjacent to the thing it is named after.

**§3.1, the showcase overflowing — confirmed, viewport by viewport.** At a
1024-wide window the visible column is 981px: the stage canvas is 1060 and
overflows by 79, which cuts the mirrored reference figure (it ends at 1048).
The stage was 960 before this commit and fitted. The contact sheet is now
3200px wide against a `.wrap` max-width of 1680, so it shows 31% of a row at
this window and about half at the widest the layout allows — where before, at
1616px, it fitted whole. The CSS comment claiming 1616 is now out by a factor
of two.

Also confirmed as stated: `pick()`'s last branch is `anim.set(key, true)` with
no carry (§3.8); the escapement's bottom row is `beltI - 1`, immediately above
the belt, so the comment claiming it "finishes a row clear of the belt" is
wrong (§3.9); and the palette, the `soft` opt-ins, the gear and the key are all
exactly as the commit describes them.

**Both suites, run here:** 69/69 gameplay, 36/36 art, twice in one page.
