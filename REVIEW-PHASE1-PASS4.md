# Phase 1 — fourth independent review

Fourth reviewer, no context from the work. I took every measurement below
**before** opening `README.md`, the commit log or the three previous reports,
then read them and compared. Where a claim and my measurement disagree, I say
so.

Three reviews have been done and acted on, so I have tried hard not to
re-derive what is already known. The bulk of this report is ground nobody has
covered: **the transitions between clips that the game actually produces**,
**the firing cycle against the fire rate**, **the death clip against the
respawn timer**, and **a second character actually built against `pose.js`**
rather than reasoned about.

---

## 0. How I measured

I wrote a 2D-canvas shim in Node — `fillRect`, `getImageData`, `putImageData`,
`drawImage`, `translate`/`scale`, and the silent `fillStyle` ignore — and baked
the real atlas headless. Then I checked it against the real thing:

> **All 42 poses identical** between the Node bake and Chrome's — bounding box,
> painted area and a per-pose pixel hash. **Colour census identical** (48
> colours, same counts). **All marks identical.** Mirror mismatch: **0 pixels**
> across 42 poses × 2 facings × 3584 px.

So every number in this report is a number off the shipping atlas, and I could
take thousands of them cheaply. On top of that:

* **The running game, stepped by hand** at a fixed `dt` with `requestAnimationFrame`
  stubbed out — this is where the transition, firing-cadence and respawn
  findings come from. They cannot be seen in the atlas or in the showcase,
  because they are properties of `playerArt()` driving `Anim`, not of any pose.
* **A second character built from scratch** against `pose.js` (§3).
* **Composites over the real level tiles** at 1×, 3× and 14× — the wall
  gradient, the skirting and `#b4784a` floorboard from `drawTiles()`, not a
  flat backdrop.
* Both suites run in the live game.

---

## 1. New findings

### 1.1 — BLOCKER. The rifle makes a 28-pixel quarter-turn every time he starts or stops running

The idle holds the rifle at **`ang: 78–79°`** — nearly vertical, butt down, the
"standing at ease" decision with the long comment on it. Every other upright
clip holds it between **`+2°` and `−22°`**. There is nothing in between, and
there is no transition.

Measured as `muzzle` mark deltas across the transitions `game.js` can actually
produce (frame coordinates, facing right):

| from | to | what the player did | muzzle moves | head | cap |
|---|---|---|---|---|---|
| `idle1` | `run1` | **pushed the stick** | **28.2 px** | 5.1 | 5.1 |
| `run1` | `idle1` | **let go of the stick** | **28.2 px** | 5.1 | 5.1 |
| `idle1` | `collapse1` | died standing | 34.0 px | 6.1 | 7.0 |
| `run1` | `hurt1` | hit while running | 29.6 px | 14.3 | 18.0 |
| `land3` | `idle1` | landed, stopped | 27.3 px | 1.0 | 1.0 |
| `fall2` | `idle1` | soft landing | 26.9 px | 3.2 | 1.4 |
| `idle1` | `aim` | opened fire standing | 21.3 px | 2.0 | 2.0 |
| `hurt3` | `idle1` | recovered | 20.5 px | 1.0 | 2.0 |
| `idle1` | `rise1` | jumped from a stand | 19.8 px | 2.2 | 1.4 |
| `rise2` | `fall1` | apex | 10.0 px | 3.6 | 2.2 |
| `fall2` | `run1` | landed still moving | **2.2 px** | 2.0 | 4.0 |

Every large number in that table is the idle's rifle angle, and every small one
is a transition that does not touch the idle.

The frame is 64 px wide and his hitbox is 18. **A 28-pixel move is 44% of the
frame, in one frame, on the longest object on him, on the commonest input in
the game.** I drove it in the real game: `vx` goes 0 → 190 and 190 → 0 in a
single tick, and the clip switches in the same tick, so there is genuinely
nothing between the two drawings. It is a cut, not a change of stance. I
filmstripped it at 6× and it reads as the gun teleporting.

The three previous reviews measured landmark deltas *within* clips and across
the one `collapse3 → collapse4` seam. Nobody measured the transitions the state
machine produces, which is where this lives.

**Why this belongs to phase 1 and not to the soldier.** `Anim` can chain *out*
of a clip (`next`) but has no way to chain *into* one. Any of the nine
characters with a distinct rest stance — and a rest stance is the normal thing
for a character to have — will hit exactly this, and will hit it the same way,
because the system offers nothing else. That makes it a system gap with a
visible symptom, not a soldier nit.

**Fix.** One or two bridging poses at `ang ≈ 30–45°` and a non-looping
`shoulder` / `unshoulder` clip with `next: 'idle'` / `next: 'run'`, 2–3 ticks
each. `Anim` already supports the outbound half; the inbound half is a
`from`/`enter` field or a call-site `set(bridge)` in `playerArt`. Cheapest
alternative if that is too much: bring the idle's gun down to ~40°, which halves
the jump and costs nothing. I would not take the second option — the at-ease
pose is a good drawing and it is the only still in the sheet that says
"wind-up toy standing in a room".

### 1.2 — BLOCKER. The recoil never lands on the shot. It drifts a tick per shot and wraps

The `shoot` clip is `aim 2, recoil1 3, recoil2 3, aim 3` = **11 ticks**.
`player.cool` after a shot is `0.15 s`, which at `dt = 1/60` resolves to
**10 ticks**. And `playerArt` only ever calls `s.anim.set('shoot', false, true)`,
which is a no-op once the clip is already running — so **the clip free-runs and
is never re-synchronised to a shot.**

Measured in the running game, holding fire, 90 ticks:

| shot at tick | 0 | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 |
|---|---|---|---|---|---|---|---|---|---|
| `recoil1` starts | 4 | 15 | 26 | 37 | 48 | 59 | 70 | 70 | 81 |
| **lag (ticks)** | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 0 | 1 |

The recoil drifts one tick further behind its shot every time, reaches a full
clip length behind, and wraps. Worst case the recoil the player sees is for the
*previous* shot, 167 ms late.

Meanwhile `art.kick` — the 2-px sprite shove — **is** per-shot
(`if (stats.shots > s.shots) { s.kick = 0.07; }`). So on every shot the sprite
jerks backwards on time and the arms and rifle recoil at some unrelated moment.
Two cues for the same event, deliberately separated by up to a tenth of a
second, in the action the player performs more than any other.

**Fix, one line**, in the branch that already exists:

```js
if (stats.shots > s.shots) { s.fire = 0.2; s.kick = 0.07; s.anim.set('shoot', true); }
```

(Or make the clip 10 ticks. Forcing the restart is better — it also makes the
first shot and the fiftieth look the same, which they currently do not: the
clip's two `aim` entries are adjacent across the loop point, so `aim` holds for
2 ticks on the first pass and 5 on every pass after.)

### 1.3 The death clip's last frame is never seen, and "609 ticks" is false of the game

`README.md:324`, the commit log and all three previous reports describe the flat
frames as holding **609 ticks** — *"a gold-headed soldier for the whole of every
death screen"*, *"10.15 seconds"*. That number is true of the clip table and is
**not true of anything the game shows.**

`respawn()` is called when `player.down` reaches 0. The collapse clip's
cumulative ticks are `collapse1` 0–6, `collapse2` 6–13, `collapse3` 13–18,
`collapse4` 18–27, `collapse5` 27–627.

| death | `player.down` | ticks before respawn | what is shown |
|---|---|---|---|
| **fell in a pit** (`game.js:379`) | `0.4` | **24** | `collapse1..4`. **`collapse5` never appears.** |
| **ran out of wind** (`game.js:234`) | `1.1` | **66** | `collapse5` for **39 ticks = 0.65 s** of its nominal 10 |

I confirmed both in the running game. The pit death — the commonest death in a
platformer — goes from `collapse4`, the frame where he has just hit the boards,
straight back to standing at the checkpoint. The frame the design calls *"a beat
later when everything has stopped"*, which is the payoff of the whole clip, is
dead content on that path.

`art.lock = 9` (nine seconds) in `playerArt` is from the same assumption and is
likewise never approached.

Three consequences worth naming:

1. `collapse5`'s hold should be a number the game can reach — 40–60 ticks — or
   the pit death's `down` should be raised to ~0.6 s so the clip can finish.
   One of the two, not neither.
2. The README's claim should be corrected. It is the kind of number this project
   is careful about everywhere else.
3. For the record, it slightly rescales history: the brass-headed soldier that
   pass 3 made a blocker was a defect for at most 0.65 s per death, not ten
   seconds. It was still a real defect and still worth fixing — the reasoning
   was wrong, the conclusion was right.

Not a blocker on its own.

### 1.4 The art suite passes 31/31 only on a fresh page

```
fresh load → runArtTests()  31/31
same page  → runArtTests()  30/31   "standing still never flickers out of idle — shoot, idle"
after test-game.js          30/31   same failure
test-game.js, twice         69/69   (idempotent)
```

The art suite's own firing checks leave `art.fire > 0`, and `reset()` rebuilds
`player`, `bullets`, `stats` and `cam` but **does not touch the `art` block**.
The next run's first check therefore sees the shoot clip.

The gate is "the suite is green", so a suite whose result depends on run order
is worth one line. The in-game consequence is small but real: pressing **Play
again** within 0.2 s of a shot spawns him playing `shoot` for ~3 frames. I
reproduced that too.

**Fix.** Reset `art` in `reset()` (`Object.assign(art, {lock:0, fire:0, kick:0,
shots:0, wasDown:false, wasGrounded:true, wasInvuln:0, air:0, fellAt:0})`), or
zero it at the top of `runArtTests()`. The first is better — it is the real
defect, and `art.fellAt` surviving a reset is the same class of bug waiting to
produce a spurious `land` clip.

### 1.5 `run → runShoot` still pops the rifle 3–10 px, after the pass that fixed the plume

The last commit fixed the plume's 7–8 px jump on the trigger. I verified it
(§2) — it is now a uniform 1.0 px in all eight phases, exactly as claimed. The
head and cap are 1.0 px. The **gun was not in that measurement**:

| phase | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| muzzle moves on the trigger | **8.1** | **10.0** | 6.1 | 3.0 | **8.1** | **10.0** | 6.1 | 3.0 |

`run` puts the grip at `y = 33 + gunY + squash` with `ang` swinging −10° to
−22°; `runShoot` puts it at `y = 32 + squash`, `ang: 0`. So on every trigger
press and release while moving, the plume moves 1 px and the muzzle moves up to
10.

Lower severity than 1.1 and 1.2 — raising a rifle to aim *should* be visible,
and this is a 10-px move rather than a 28-px one. But it is the same defect the
last commit was fixing, an order of magnitude larger, and nobody has measured it.
Worth a look in the same sitting as 1.1.

### 1.6 In the run, the rifle moves more than twice as far as his body

`gunY` across the stride is `1, 2, 0, −1` and `squash` is `2, 5, 3, −1`. They are
**perfectly in phase** — same peak, same trough — so they add rather than
cancel. With the 12° angle swing on a 19-px lever on top, the measured muzzle
travel is:

* **muzzle: 52 px per 8-frame cycle** (5.0, 6.0, 7.1, 8.1 per 2-tick frame)
* head: 26 px
* hips: 6 rows
* the same muzzle in `runShoot`: **24 px**

So at port arms, with both hands on it, the rifle is the busiest object in the
cycle — twice the head, and twice as busy as the same rifle when he is actually
aiming it. A weapon held in two hands against the chest should move roughly
*with* the chest. This reads as the rifle flapping rather than being carried.

Not a bug and not a blocker — a judgement call. If you agree, the cheapest
change is to make `gunY` oppose `squash` rather than echo it (`−1, −2, −1, +1`),
or simply halve it.

### 1.7 Smaller, measured, not worth holding anything for

* **`collapse1` drives the rifle's muzzle one row into the floor.** 2 px of
  `steel` at row 50, from the barrel at `ang −44` reaching `(49.2, 48.8)`. Same
  class as the known-open boot pitch, and arguably right — he is dropping and
  the muzzle hits the boards.
* **`collapse4` and `collapse5` declare `onFeet: 1`.** They are the two drawings
  of him flat on the floor. `rig({ flat: 1 })` inherits `NEUTRAL.onFeet = 1` and
  nothing overrides it. It is harmless today only because the floor test filters
  on `flat` first and never consults `onFeet` for these two — but `onFeet` is a
  hand-declared safety flag, and two of the 42 poses declare the opposite of the
  truth. Add `onFeet: 0` to both.
* **The `shoot` clip's two `aim` entries are adjacent across the loop point**, so
  `aim` holds 2 ticks on the first pass and 5 on every pass after. Fixed for free
  by 1.2's force-restart.

---

## 2. Verification — do the recent fixes hold up in the pixels?

I picked the claims that would matter most if they were false, and checked
those rather than all of them.

| claim | verdict | what I measured |
|---|---|---|
| The brass head in the flat poses is fixed | **Holds** | `collapse4`/`collapse5` head box (x 38–52, y 42–50): **47 face px against 9 brass**, and the 9 are the collar and chin strap that genuinely bridge into that box. Before: 24 brass against 27 face. |
| The dropped hand is no longer far steel | **Holds** | The hand is drawn in a `face`-derived ramp; the only steel in that region is the rifle's receiver lying across it. |
| `Paint` throws on a ramp/colour mix-up | **Holds, completely** | I probed **all twelve primitives** with the wrong argument type and with `undefined`. Every one throws, with the right message. This is the pass-3 blocker and the fix is not partial. |
| The plume no longer jumps on the trigger | **Holds, exactly as claimed** | Plume tip, `run` vs `runAim`: **1.0 px in all eight phases.** The commit said "a uniform −1px in all eight frames". It is. |
| `land1`'s knee is out of the floor | **Holds** | Nothing below row 49 in `land1` except the contour. It is off the sub-floor list entirely. |
| The palette is closed | **Holds, independently** | 48 distinct colours in the atlas, **0 undeclared**, against 52 declared (ramps + contour + escapement glass). Zero partial-alpha pixels. |
| Mirroring is exact | **Holds, independently** | **0 mismatching pixels** across all 42 poses, both facings. `Sheet.mark` mirrors correctly in both directions. |
| The run covers 11 px of ground a step and slips 1.3 and 0.3 px | **Holds exactly** | Planted-foot travel 36→31→25 (legF) and 29→24→18 (legB) = **11 px**; world travel 6.33 px per 2-tick frame; slips **1.3** and **0.3**. Cycle 16 ticks, 50.7 px per cycle at RUN 190. |
| `image-rendering: pixelated` on the game canvas | **Present** (`style.css:17`) |
| `soldier.html` renders at 1:1 | **Present** (`width:auto; height:auto; max-width:none`) |
| The wind-up key does not out-shout his face | **Holds** | `idle1`: key mean luma **92**, 25 px; face mean luma **187**, 63 px. Against the room's wall (luma 68) the key has 24 points of contrast and the face has 119. The brightest coherent blob on him is his face, which is correct. Keeping `keyb` out of `rimMap` is doing its job. |

I have no verification failures to report. The last three commits did what they
say they did.

---

## 3. Is this a system nine more characters can be built on?

**Yes.** I did not reason about this — I built one.

I wrote a second character (a clockwork tin mouse: body, head, two solved legs,
a felt tail, a wind-up key) in about 60 lines against `pose.js`, with **no change
to `pose.js` at all**. It bakes (3.8 ms, 3 poses, 96×48 atlas), mirrors, marks,
rim-lights, animates, carries a phase, and `posesOf` walks it. That is the real
answer to the gate question and it is a good one.

**What I was forced to copy out of `soldier.js`:**

1. **`rig()` / `NEUTRAL` / `SUB`** — the pose-override merge with its deep-merge
   key list. This is real duplication: every character needs it, it is ~25 lines,
   and every character will maintain its own `SUB` list in step with its own
   neutral table. It belongs in `pose.js` as `Pose.rigger(neutral, subKeys)`.
2. `down(ramp, n)` — three lines, duplicating `Pose.far` with a parameter.
3. `dirOf(deg)` — two lines of generic maths.

**What pass 3's §8 list says I would have to copy, and I did not:** `eight()`,
`arm()`, `leg()`, and the derived geometry (`BL`, `FOOT`, `HIP`). A mouse has
different limbs and a different frame, so it wants its own two lines of geometry
and its own limb functions — that is the system working, not failing. So the
forced duplication is narrower than it has been reported: **it is one function,
not six.** Move `rig()` and fold `down` into `far` and the copy-paste problem is
gone.

(`soldier.html` is still a copy-paste in its entirety. That is real and is
already on the list.)

**What the construction showed that reading did not.** I fed `pose.js` the
inputs a second rig would plausibly give it:

| input | what happens |
|---|---|
| a pose painted outside its frame | **silently clipped** — I asked for 3600 px, 128 were kept, no error, no warning |
| a clip naming a pose that does not exist | accepted by `new Anim(...)`; throws only at `blit`, mid-game. `Sheet.has()` exists and nothing in `pose.js` calls it |
| `advance(dt)` with a huge `dt` | the 200-iteration guard caps the *loop* but not `this.t` — a 100× `dt` leaves `t = 5204` ticks and the clip spins for several frames catching up. `game.js` clamps `dt` to 0.05 so the soldier is safe; a second driver would not be |
| `rimMap` over a palette with a non-ramp entry | throws `Cannot read properties of undefined (reading 'slice')` — correct behaviour, but a careless message from the file that wrote `needRamp`'s careful one |
| a clip with an empty frame list | throws in the constructor. Good |
| two clips sharing a `phase` name but not a cadence | correctly refuses to carry. The phase rule is right and it works |
| a frame held 0 ticks | `advance` floors at 1, `at()` divides by the raw value. Minor inconsistency |

The first two are the ones that matter. **Silent frame clipping is the one I
would add a test for before character two exists**, because the soldier is
already close: `collapse3` and `collapse4` reach column **62 of 63**, and
`hurt1` reaches row **2 of 55**. One character with a longer weapon or a taller
hat loses pixels and nothing says so.

**Cost, measured in the real browser** (not Node): **21.2 ms** to bake this
character's 42 poses; the edge pass and atlas copy alone are ~7 ms. Atlas
2688×112 = **1.15 MB** of RGBA, of which about **80% is empty** — the painted
area averages 690 px in a 3584-px frame. Ten characters at this rate is roughly
**210 ms of synchronous main-thread work before first paint** and **~11.5 MB of
texture**, on a desktop. Pass 3 asked for a budget assertion; there still is
none, and this is the right moment for it — one character, small number.

---

## 4. Safety and IP, audited against the drawing

I audited the pixels and the resolved geometry, independently of the comments
and of the previous report. **Nothing comes near the line.**

* **The cap carries no metal above the band.** I scanned every pixel from eight
  rows above `crownTop` down to `brimY − 2`, across the full cap width plus a
  2-px margin, in **all 40 upright poses**, for any pixel in the `brass` or
  `keyb` ramps. **Zero, in every pose.** The badge removal is real in the
  pixels, not just in the source. The only metal on his head is a 1-px band.
* **The headgear is a tall tapering shako** — 11 px wide, a 6-row crown, a flat
  brim, a vertical red plume. Not a peaked service cap, not a helmet, no
  coal-scuttle flare.
* **No armband.** `arm()` paints the sleeve in `C.red` / `far(C.red)` end to
  end; the only non-red on a sleeve is the brass cuff at the wrist and two
  shading pixels that are themselves red ramp steps. There is no band, stripe,
  patch, chevron, collar tab, wheel, bird, skull or cross anywhere on him.
* **No salute.** I re-resolved the arm geometry for all 80 arms. One arm is both
  near-straight and raised: `recoil1`'s front arm, at **7° above horizontal,
  with both hands on a rifle**. That is a weapon at the end of its kick, not a
  raised-arm salute, which is ~45° and empty-handed. I reached this
  independently and agree with pass 3's reading of it.
* **Colour.** Scarlet enamel 23.4% of him, navy 10.8%, blue trousers 11.0%,
  brass 9.0%, buff cross belt 1.9%. Nothing field grey, nothing black-and-silver.
* **The cross belt is a single baldric**, far shoulder to near hip. Not an X.
* **IP.** Red, not green. No flat base. Brass wind-up key between the shoulder
  blades in all 40 upright poses and in both flat ones. A visible escapement on
  the chest. Nothing of Metal Slug, nothing of Toy Story, no humans, no child.

One note under the project's own rule, which I offer because the README asks for
it: the escapement window is 16 px, 2% of him. At the ~2.3× the game renders at
on a 1500-px window it is a brass dot with a dark centre. It is still the right
answer — a window with a moving part cannot be read as an emblem — and it now
survives to the screen crisply since the `pixelated` fix. I raise it only so it
is on the record that it does its job by being a window, and that the moment any
character simplifies it into a plate, the rule applies.

---

## 5. Known-open items — which of them should block the gate

Pass 3's §3 and §4 and the last two commits name a number of things that were
deliberately left. I re-checked them all and I am only writing up the ones where
I have something to add. **None of them should block the gate.**

* **The boot pitch putting a toe or heel on row 50** (`aim`, `recoil1`,
  `recoil2`, `fall2`, `hurt2` — 4 px each, `boot.dark` ×3 and `boot.shade` ×1).
  The last commit left this on the argument that "the player is drawn over the
  tiles so it reads as a boot on the board". **I composited it over the real
  floorboard** (`#b4784a` top row, lit rows beneath) at 14× and at the scale the
  game actually runs at. At 14× the dark boot clearly cuts one row into the
  plank's bright top edge. At game scale it is invisible. The argument holds.
  **Do not block.** Same verdict for `collapse1`'s muzzle (§1.7).
* **`footSpeed >= 80` against a measured 82.5, and `pulse <= 2` against a
  measured 2.** Still exactly as reported; nothing moved. These are the only two
  checks in the suite that are regression alarms rather than constraints, and
  the suite is honest about the numbers in its detail lines. **Do not block** —
  but they are the two a future reader will mistake for design lines.
* **Nothing tests `pose.js` without the soldier.** Still true — every check in
  `test-soldier.js` runs against `Soldier`. **Do not block the gate on it, but
  it is the single most valuable test to add before character two exists**, and
  §3 above is a working template for it: build a 3-pose `Sheet` from a throwaway
  def, assert it bakes, mirrors and marks. Plus the frame-fit check, which is
  the one real hole I found.
* **`soldier.js`'s run comment still says "around a hundred pixels a second".**
  Measured: **82.5**. The README says 83 and is right; the test prints 83 and is
  right. Pass 3 named this and it was not fixed. One line. It is the only
  numerical claim in the repository I found to be still wrong after being
  reported, and this project's documentation discipline is otherwise better than
  anything I expect to see.

The idle's frozen half (pass 3 §3.1), the run's lean sawtooth (§3.3), `far()`'s
flattened far-side limbs (§3.4), the `collapse3 → collapse4` cut (§3.2) and
parameterising `soldier.html` are all still open, all still correctly diagnosed,
and all phase-3 work. I am not restating them.

---

## 6. Verdict

**Do not close phase 1 yet — but only for §1.1 and §1.2, and both are small.**

I want to be plain about the balance here, because this is the fourth review and
"not yet" is not automatically the rigorous answer.

**The art is done.** The palette is closed and I verified it independently. The
mirror is exact to the pixel. The bones are honest. Every fix from the last three
passes holds up in the pixels, with no exceptions — including the `Paint` type
guards, which I probed on all twelve primitives and which are complete rather
than partial. The silhouette reads at game size, the face is the best piece of
drawing in the sheet, the key is the right silhouette decision and it is
genuinely dim rather than merely declared dim. The run has weight, leaves the
ground twice a cycle, and its claimed arithmetic is exactly true. The landing is
excellent. `pose.js` is a real system, and I know that because I built a second
character on it in an hour without touching it. Nothing in the drawing comes
near the safety or IP lines, and I checked rather than took it on trust.

**What is not done is the driving of it.** Three reviews have looked at poses
and at clips. Nobody had looked at what happens *between* clips in the running
game, and that is where both remaining defects are:

1. **The rifle cuts 28 px on every start and stop of running** (§1.1). Largest
   single-frame move on the character outside the deliberate flat redraw, on the
   commonest input in the game, and the system has no way to bridge it — which
   is the part that belongs to phase 1, because nine more characters will each
   want a rest stance and each hit this.
2. **The recoil never lands on the shot** (§1.2). A one-line fix in the branch
   that already exists. Recoil that is up to 167 ms late, drifting, in a
   run-and-gun, is the kind of thing that makes a game feel loose without anyone
   being able to say why.

Neither is visible in a still. Both are visible the first minute anyone plays it.
Together they are a pose, a clip entry and a line of code — a session, not a
pass.

**What I would do in the same sitting, because it is cheap:** the `art` block
surviving `reset()` (§1.4, one line, and it makes the suite honest), `onFeet: 0`
on the two flat poses (§1.7), and correcting the two wrong numbers — the
609-tick death screen (§1.3) and "around a hundred pixels a second" (§5).

**What I would put on the phase-3 list:** `collapse5`'s unreachable hold (§1.3),
the `run → runShoot` muzzle pop (§1.5), the run's over-busy rifle (§1.6), moving
`rig()` into `pose.js` (§3), the frame-fit and second-`Sheet` tests (§3), a bake
budget (§3), and everything pass 3 already parked.

Fix §1.1 and §1.2 and I would close it without hesitation. He is a good
character and the system under him is the one the phase was asked for.

---

### Appendix — what I measured, for anyone re-checking

* **Headless bake** via a Node canvas shim, cross-checked against Chrome: 42/42
  poses identical by bbox, area and pixel hash; colour census identical; marks
  identical; mirror mismatch 0. Every atlas number here comes from that bake.
* **Per-pose:** bounding box, painted area, frame-edge contact, rows below the
  sole row with the contour excluded, per-material pixel counts and luma.
* **Per-clip:** landmark (`headTop`, `capBrim`, `muzzle`, `key`) trajectories
  frame to frame including across the loop point, silhouette area deltas, hold
  distribution.
* **Cross-clip:** the 16 transitions `playerArt()` can actually produce, driven
  in the running game at a fixed `dt` with `requestAnimationFrame` stubbed.
* **In the running game:** the firing cadence against the clip (90 ticks, fire
  held), the pit and wind-out death paths against the collapse clip, `reset()`
  and `respawn()` against the `art` block, both suites run repeatedly and in
  both orders.
* **A second character** defined against `pose.js` and baked, plus ten
  robustness probes of `Sheet`, `Anim`, `Paint` and `rimMap`.
* **Composites** over the real `drawTiles()` colours at 1×, 3×, 6× and 14×.
* **Browser timings** for the bake, and `MAX_TEXTURE_SIZE` for the atlas width.

Suites as run by me: **69/69 gameplay**, **31/31 art on a fresh page**
(30/31 on any re-run — see §1.4).
