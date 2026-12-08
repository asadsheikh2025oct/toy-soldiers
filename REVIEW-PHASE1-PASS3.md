# Phase 1 review, pass 3 — the wind-up tin soldier

Third independent review. I measured before I read: every number below came
out of the baked atlas (`getImageData` on `Soldier.sheet.canvas`), out of an
instrumented re-bake that recorded every `Paint.limb` / `Pose.reach` /
`Pose.joint` call the paint function makes, or out of the resolved rig
arithmetic — before I opened `README.md` or `git log`. Where a measurement and
a claim disagree I say so.

**Verdict: do not close phase 1 yet.** Four things have to change first, and
one of them is a bug in the pixels that three passes and two reviews have
walked past. All four are small. I would expect this to be half a day's work
and then the gate closes.

What is already good is genuinely good, and I have said so in §7 rather than
burying it, because the things I flag should carry weight.

---

## 1. Blockers

### 1.1 The dead soldier's head is painted brass

`soldier.js:527`

```js
p.oval(44, G - 4, 5, 3, C.face);                       // the head itself
```

`Paint.oval` takes a **colour string**. `C.face` is a **ramp object**. Setting
`ctx.fillStyle` to an object is an invalid assignment, which the Canvas API
*silently ignores* — the previous `fillStyle` stays in force. I verified that
directly:

```
ctx.fillStyle = '#eccb5e'; ctx.fillStyle = {dark:'#111'};  →  '#eccb5e'
```

The line immediately above is `p.px(39, G - 5, C.brass.light)`. So the head
oval of `collapse4` and `collapse5` is filled in **`#eccb5e` — brass.light**.

Measured in the atlas, head region x 39–49, rows 42–48:

| pose | painted px | brass px | face px |
|---|---|---|---|
| `collapse4` | 67 | **24** | 27 |
| `collapse5` | 66 | **24** | 27 |

A third of his head is gold. The face-coloured pixels that are there are only
the ones painted *after* the oval — the skull back, the lamp line along the
top, the nose, the chin.

`collapse4` + `collapse5` hold for 9 + 600 ticks = **10.15 seconds**. That is
the whole death screen, every time the player dies, and it is one of the nine
rows on the contact sheet Fahad will be shown.

The palette test cannot catch this, and passes: brass.light is a declared
colour.

### 1.2 The dropped hand in the same two frames is painted dark steel

`soldier.js:520`

```js
p.round(21, G - 3 + s, 4, 3, HAND.shade);              // a hand, let go of it all
```

The same mistake the other way round: `Paint.round` takes a **ramp**, and
`HAND.shade` is a **string**. `r.light`, `r.body` and `r.dark` are all
`undefined`, `fillStyle = undefined` is ignored, and the last colour set
survives — `far(C.steel).body` = `#262c37`, from `windingPlate` on the line
above. Measured: 8 of the 15 painted pixels in that 5×3 region are steel.

So in the two frames he is in for ten seconds, his head is gold and his hand
is a grey smudge.

Both lines date from `8beebf9` (the second commit). They have survived three
passes and two reviews. The fifth-pass commit says *"The run, idle, firing,
hurt, landing and air poses were looked at as pixels at 5x with the floor row
marked"* — the collapse poses are not on that list, and the collapse poses are
where both bugs live. That is the whole lesson of this one.

### 1.3 The system that allows 1.1 and 1.2 — and will allow them nine more times

This is the blocker that matters for the gate, because phase 1 exists to
decide what nine more characters inherit.

`Paint` has two families of primitive with no way to tell them apart at the
call site:

* take a **ramp**: `plate`, `round`, `limb`
* take a **colour**: `rect`, `px`, `oval`, `ring`, `tri`, `dither`, `seg`,
  `disc`, `gleam`

Confuse them and nothing throws, nothing warns, and the shape comes out in
whatever colour was last used — which is almost always a *declared palette
colour*, so the closed-palette test stays green and the defect is invisible to
every automated check in the repository.

I audited all 90 `Paint` calls in `soldier.js`. Exactly two are wrong, and
both are the two above. One character, written by someone who knew the rules,
got it wrong twice. Nine more paint functions are coming.

The fix belongs in `pose.js`, not in `soldier.js`: have the ramp-taking
primitives throw on a string and the colour-taking ones throw on an object
(`typeof col !== 'string'`). Three lines. It converts a class of silent,
ten-second-on-screen defect into a load-time exception.

### 1.4 The game does not render him as pixel art

`style.css:7`

```css
canvas { width: 100%; height: 100%; object-fit: contain; touch-action: none; }
```

There is no `image-rendering`. Measured in the running game:

| viewport | canvas | CSS size | scale | `image-rendering` |
|---|---|---|---|---|
| 1280×720 | 640×360 | 1280×720 | **2.000×** | **`auto`** |
| 800×450 | 640×360 | 800×450 | **1.250×** | **`auto`** |

`soldier.html` sets `image-rendering: pixelated`. `style.css` does not. So the
showcase page shows him crisp and the *game* — the product — bilinear-filters
every one of his pixels, at a scale that is fractional on most real windows.

Everything this phase has been arguing about is one pixel wide: the one-pixel
eye, the one-pixel gloss on the enamel, the one-pixel nose that breaks the
silhouette, the rim that steps one place up its own ramp, the 4×4 escapement
window, the brass chip on the knee. None of it survives a fractional bilinear
upscale.

This is pre-existing and not a phase-1 regression. I am ranking it as a
blocker anyway, for two reasons. First, the gate is *"is the art good enough"*
and the answer is currently being judged on a page that flatters the art
relative to where it ships. Second, it is one CSS declaration.

It also makes the showcase's own `ref(788, floor, 1, 'in the game')` label
wrong on both counts: in the game he is bigger than that **and** blurrier.

---

## 2. Should fix before the gate — cheap, and visible

### 2.1 The showcase page is itself resampling the art

Both canvases on `soldier.html` are `width: 100%` with no `max-width`, inside
a `max-width: 1180px` wrap. Measured:

| viewport | canvas | attribute size | displayed | scale |
|---|---|---|---|---|
| 800 px | `#stage` | 960×440 | 757×347 | **0.79×** |
| 800 px | `#sheet` | 1616×1996 | 757×935 | **0.47×** |
| 1180 px (max) | `#stage` | 960×440 | 1152×528 | 1.20× |
| 1180 px (max) | `#sheet` | 1616×1996 | 1152×1423 | **0.71×** |

The contact sheet — *"the picture to look at if you only want to look at one
picture"* — is never shown at 1:1 on any window narrower than ~1650 CSS px.
At 0.47× more than half of every sprite's pixels never reach the screen.
The big stage is at a non-integer scale, which with `pixelated` means some
sprite pixels are drawn one screen pixel wide and some two.

Three reviews have been reading this page. Give both canvases
`width: auto; max-width: 100%` and size the stage to an integer multiple, or
cap the sheet's zoom so it fits.

### 2.2 Firing while running pops the plume 8 px sideways

`Anim.sharesPhase` and the `phase: 'stride'` declaration exist specifically so
that squeezing the trigger mid-stride does not snap the legs. It works — I
confirmed it. But the *upper body* snaps instead, and nothing guards that.

`runAim` is built from `run` with `plumeX: -r.plumeX` and `lean: 2`. Measured
displacement of the topmost painted pixel (the plume tip) at the instant the
clip swaps, same frame index:

| frame | `run` tip x | `runAim` tip x | shift | `run` lean → `runAim` lean |
|---|---|---|---|---|
| 1 | 37 | 30 | **−7** | 5 → 2 |
| 2 | 37 | 29 | **−8** | 4 → 2 |
| 3 | 33 | 33 | 0 | 4 → 2 |
| 4 | 31 | 34 | +3 | 3 → 2 |

Eight pixels, on a body eighteen wide, in one tick, every time the trigger
goes down and again when it comes up — which in a run-and-gun is constantly.
The head moves too: `headTop.x` is 14,13,13,12 across the run and a dead
constant 11 across `runShoot`.

The `lean: 2` half is deliberate (it is the aiming upper body). The
`plumeX: -r.plumeX` half is not explained anywhere in the file or in any
commit, and it accounts for 4–5 px of the jump on its own. I would delete the
negation and ease the lean, or give `runAim` its own four-phase plume column.

Related: because `lean` is constant at 2 across all eight `runShoot` frames,
the upper body has **zero horizontal life** in the clip the player spends most
of their time in.

### 2.3 Eleven poses paint below the floor

Measured: lowest painted non-contour row per pose, against the sole row
(`ANCHOR.y + BOX.h - 1` = 49, which is also the bottom of the hitbox).

| pose | px below row 49 | lowest row | what it is |
|---|---|---|---|
| `aim`, `recoil1`, `recoil2`, `hurt2` | 4 each | 50 | the braced back boot |
| `fall2` | 4 | 50 | the reaching front boot |
| `land1` | 13 | 51 | trousers — the knee |
| `collapse1` | 2 | 50 | the rifle |
| `collapse2`, `collapse3` | 12, 30 | 51 | trousers |
| `collapse4`, `collapse5` | 28 each | 51 | the flat drawing |

Two causes. `boot()`'s pitch branch draws at `y + 4` while the flat sole
already ends at `y + 3`, so any pose with `pitch ≠ 0` and `lift: 0` puts the
heel or the toe one row under the floor — that is `aim` and both `recoil`
frames, i.e. the whole firing cycle. And `land1`'s `squash: 7` leaves the hip
one row above the ankle, so the two-bone solve throws the knee out sideways
and the 5-px-thick thigh bar spills below the sole.

It renders as an overlap, not a hole — the player is drawn after the tiles, so
the toe sits *on top of* the floorboard rather than leaving a gap. For the one
boot pixel that is arguably fine. For `land1`, two rows of leg through the
floor on the most emphatic frame in the game is not.

Nothing in the suite checks the floor from above. Test 7 (`the run leaves the
ground`) only ever asks whether a sole is *higher* than row 49.

---

## 3. Worth fixing, not blocking

### 3.1 The idle is still for half of its loop

The commit that built this idle says *"a wound-up soldier standing dead still
for a second and a half is the note the owner gave twice"*, and describes
*"four things, each one frame behind the one above it"*. Measured against the
baked frames:

**Frames 1 and 2 are the same body, and so are frames 7 and 8.** Every
landmark (`headTop`, `capBrim`, `key`, `muzzle`) has a delta of exactly
`[0,0]` across both pairs. Only 31 and 51 pixels change — the escapement
tooth, the key's travelling gleam, and a one-pixel plume shift.

Holds are 13,11,12,13,12,11,12,13 = 97 ticks. So:

* frames 1–2: **24 ticks = 0.40 s** with the body frozen
* frames 7–8: **25 ticks = 0.42 s** with the body frozen
* **49 of 97 ticks — 51% of the loop — the body does not move.**

Resolving the four tables also shows the stated phase offsets are not there:

| frame | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| `IDLE_BREATH` (chest) | 0 | 0 | **1** | 1 | 1 | **0** | 0 | 0 |
| `IDLE_HIP` (hips) | 1 | 1 | **0** | 0 | 0 | **1** | 1 | 1 |
| `IDLE_HEAD` | 0 | 0 | 0 | **−1** | −1 | −1 | **0** | 0 |

The chest and the hips change on **exactly the same frames** — zero lag — and
in antiphase, so `squash` lifts the hips by one row at the same instant `tors`
adds a row to the chest. Resolving it: `torsoTop` goes 27 → 25 and `hipY` goes
39 → 38 in one frame. The top of the silhouette travels 7 → 5 → 4 → 4 → 6 → 7
across the loop, so his head bobs **three rows** in a standing idle, two of
them in a single 11-tick frame (592 pixels change in that one transition).

The head does lag by one frame. The plume does not lag the head by two — it
changes on frames 1, 2, 4, 5, 6 and 7.

None of this is a bug. It is a claim in the source that the data does not
support, and an idle whose rhythm is *hold, 2-row pop, hold, 2-row pop* rather
than a breath. Give the hips a frame of lag and spread the chest's step over
two frames and it will read as breathing instead of jogging.

### 3.2 `collapse3 → collapse4` is still a hard cut

Measured landmark deltas across that one transition:

* `muzzle`: **61 px** (atlas x 62 → x 1). The rifle reverses end for end —
  `ang: 2` in `collapse3`, `ang: 182` in the flat drawing.
* the shako: brim at atlas x 43 in `collapse3`, lying at x ≈ 51–60 in
  `collapse4` — about **13 px plus a 90° turn**, in one frame.

`collapse3` holds 5 ticks, `collapse4` holds 9. The previous pass fixed half
the hat teleport (`capX: 7` carries it 14 px of the way). The rifle was never
looked at, and it is the bigger jump of the two.

There is also a structural seam here: `collapse3` is already drawn horizontal
by `paintUp` with `lean: 9`, and `collapse4` is a completely different
left-to-right layout from `paintDown`. Two drawings of a man on the floor,
from two incompatible systems, back to back. One in-between frame — the flat
drawing with the rifle still up near his chest and the hat mid-air — would
cost one pose and fix both jumps.

### 3.3 The run's lean is a sawtooth

`lean` across the stride is 5, 4, 4, 3, and then back to 5. Measured
`headTop.x`: 14, 13, 13, 12, 14, 13, 13, 12. So the head drifts two pixels
backwards through every step and snaps two pixels forward at the step
boundary, twice a cycle, at 2 ticks a frame. Two pixels is small, but a ramp
that resets is the shape the eye reads as a stutter rather than as a cycle.
A symmetric column (3, 5, 4, 3, say) would cost nothing.

### 3.4 `far()` flattens every far-side limb to two tones

Not a defect introduced here, but it is a `pose.js` decision that all ten
characters inherit, and it is exactly measurable.

`far()` shifts two steps: `o[STEPS[i]] = r[STEPS[max(0, i - 2)]]`. For a
five-step ramp that makes `far.dark`, `far.shade` and `far.body` **the same
colour**. I resolved it for all ten ramps — every one of them collapses three
of its five steps.

`Paint.limb` draws the bar in `r.body`, the lit edge in `r.light` and the dark
edge in `r.dark`. For a far limb that is `far.body` and `far.dark`, which are
identical. So **every far-side limb in the game — the back arm and the back
leg in all 40 upright poses — is drawn in two tones with its dark edge the
same colour as its bar**, against the near limb's three.

The comment explains why one step was wrong (`far(r).light === r.body`, so the
far highlight was painted in the near base colour). Two steps fixes that end
and breaks the other. It is also part of why the far leg reads flat. A
non-uniform map (`dark, shade, body, light, lit` → `dark, dark, shade, body,
light`) keeps separation at both ends.

---

## 4. The test suite

29/29 art checks pass; 69/69 gameplay checks pass; I ran both. The suite is
unusually good for a project this size — it measures pixels and resolves rig
arithmetic rather than asserting on the source, and several checks are real
counter-examples. Four things about it, in order of how much they matter for
nine more characters.

### 4.1 "a forearm is a forearm in every pose" measures the solver, not the drawing

```js
const fore = Math.hypot(a.bx - ex, a.by - ey);
```

`a.bx`/`a.by` are the **unrounded** hand position from `Pose.reach`; `ex`/`ey`
are the **rounded** elbow. But `arm()` passes the unrounded hand straight into
`p.limb`, and `Paint.seg` rounds *both* ends. So the test measures a different
quantity from the one that gets drawn.

Reported by the test: forearm **6.44 – 7.40** against `FORE` 7.
Measured off an instrumented re-bake, with both ends rounded as `seg` rounds
them: forearm **5.83 – 7.28**.

| pose | drawn forearm | error |
|---|---|---|
| `land2` | 5.83 | **−1.17** |
| `recoil1` | 6.00 | −1.00 |
| `hurt2` | 6.08 | −0.92 |

The test's own rule is `foreHi - FORE <= 1 && FORE - foreLo <= 1`. The drawing
breaks it; the test does not notice, because it is looking somewhere else.

In practice this is one pixel of rounding on a 3-px-thick bar — far from the
10.17-on-7 stretch that justified `Pose.reach`, and arguably reads as
foreshortening. I am not asking for the art to change. I am asking for the
test to measure the thing it is named after, because the same test is about to
be the contract for nine more rigs. (Same note on the leg checks: they
re-derive from `Pose.joint` rather than reading the baked limbs. The legs
happen to come out at ±0.53, which I confirmed independently.)

### 4.2 Two thresholds were set to match the output

* **`footSpeed >= 80`**, measured 82.5 — a 3% margin. Nothing between 80 and
  82.5 is a meaningful design line; that number was chosen after the fact.
* **`pulse <= 2`**, measured exactly 2 (left edges 8,8,10,8,8,8,10,8). Zero
  margin, and the check's name — *"his outline stays his outline"* — is
  certifying a 2-px swing on an 18-px body.

Neither is dishonest; both are reported with their real numbers in the detail
line. But a threshold set at the measurement is a regression alarm, not a
constraint, and it will be read as a constraint by whoever builds character
two.

### 4.3 "no limb telescopes" only has a floor

```js
worstShin = Math.min(worstShin, ...);
rec(..., worstShin >= 3.5, ...)
```

Only the minimum is asserted. A 7-px shin would pass a check called *no limb
telescopes*. (Measured range: shins 4.47–5.39 against 5, thighs 3.61–4.47
against 4 — so there is nothing wrong today, and the ceiling costs one line.)

### 4.4 Nothing tests the system — only the soldier

Every check in `test-soldier.js` runs against `Soldier`. There is no test that
builds a second `Sheet` from a different `def`, no test that a pose stays
inside its frame, no test that nothing is drawn below the sole row, and no
frame-to-frame continuity check on anything but the hat.

For a phase whose entire purpose is *"a small reusable pose system, because
nine more characters follow"*, the suite does not currently test the system at
all. The three cheapest additions, each of which would have caught something
in this review:

1. a type guard in `Paint` (would have caught §1.1 and §1.2 at load);
2. "no pose paints outside its frame or below the sole row" (would have caught
   §2.3; `collapse3` currently reaches column 62 of 63, one pixel of margin);
3. "no landmark moves more than N px between consecutive frames of a clip,
   except where the clip declares it" (would have caught §2.2 and §3.2).

---

## 5. Safety and IP, audited against the drawing

I checked the pixels and the resolved geometry, not the comments. **I found
nothing that approaches the line.** Specifically:

**The cap.** I scanned the crown rows of all 39 upright poses — every pixel
from `crownTop` to `brimY - 2`, across the full cap width plus a margin — for
any pixel in the brass or bronze ramps. **Zero, in every pose.** The only
metal on the shako is a plain band one pixel deep, with a three-pixel lighter
section at the front that reads as a highlight. There is no badge, plate,
device, bird, wreath, skull, wheel or rune anywhere on his head. The previous
pass's removal is real in the pixels, not just in the source.

**The form of the headgear.** A tall tapering shako with a flat brim and a
vertical plume — the Andersen/Hoffmann/nutcracker line. Not a peaked service
cap, not a steel helmet, not a coal-scuttle silhouette.

**Colour.** Scarlet enamel, navy, brass, buff cross belt, dark navy boots.
Nothing field grey. Nothing black-and-silver.

**Insignia inventory, read off the drawing:** one brass collar bar, two
epaulette bars, three pairs of round buttons counted up from the belt, a plain
buckle, one barrel band, brass toe caps, and a 4×4 brass-rimmed window with a
dark centre on the chest. No armband — the sleeves are solid coat red from
shoulder to cuff in every pose. No collar tabs, no chevrons, no cross shape,
no wheel.

**The cross belt** is a single baldric from the far shoulder to the near hip.
Not an X, not a Sam Browne.

**Posture.** I resolved the arm geometry for all 80 arms across the 40 upright
poses and looked for the salute: an arm that is both straight and raised
forward. There is none. The only straight raised arm in the sheet is
`recoil1`'s front arm, 6.6° above horizontal, with both hands on a rifle. No
pose comes within 15° of the shape.

**Boots** are four rows deep. Not jackboots.

**IP.** Red, not green. No flat base. A brass wind-up key between the shoulder
blades in all 40 upright poses, and it is the strongest single silhouette cue
he has. A visible escapement on the chest. Nothing of Metal Slug: no modern
fatigues, no headband, no vehicle, no name. Nothing of Toy Story. The
README's forward rule about never building a ranked uniformed mass is the
right rule and is now backed by two genuinely airborne frames in the cycle.

**One thing to flag under the README's own rule.** The README says that if the
escapement window *"ever simplifies into a plain plate on his breast it moves
into the same category as the badge"*. It is 16 pixels — 2% of him — and in
the game it is upscaled and bilinear-smoothed (§1.4). At the size he is
actually played at, smoothed, it is already close to a plain brass dot. That
is an argument for fixing the smoothing, not for removing the window. The
window is the right answer; it just needs to survive to the screen.

---

## 6. Does he read, and do the animations work?

**He reads.** At 2× on the game's own wall the read is immediate and
unambiguous: shako, red plume, scarlet coat, white cross belt, brass key,
blue legs. The key is the best decision on the character — it is the only
shape that breaks his silhouette behind him, and it survives down to 1×. The
materials read as enamel over tin, not plastic and not cloth: the reds are
saturated with a hard light edge and a dark hem, the brass is brass, and the
bare-steel chips at the knee and hem are a good idea even though they are one
or two pixels and go at game size. The face is the single best piece of
drawing in the sheet — one eye, a gloss pixel on the enamel, a painted cheek,
a nose that breaks the profile — and it holds at 3×.

**Where he is weakest is the lower half.** Measured material shares of his
painted pixels:

| pose | legs (trousers + boots) | coat (red) |
|---|---|---|
| `idle1` | 17.5% | 22.9% |
| `run1` | 19.9% | 22.9% |
| `run2` | 14.7% | 25.2% |
| `run3` | 14.3% | 26.8% |

The legs are at most a fifth of him and the boots are dark navy sitting on a
`#0a0c14` contour. The run cycle *does* read as a run, but it is carried by
the six-row hip bounce, the two airborne frames and the swing of the leading
boot — not by the legs, which are the least visible thing moving. That is a
consequence of the long coat and the short legs he was deliberately given. It
is the ceiling on how good this run can get without changing the costume, and
I think the right call is to accept it rather than fight it.

**The run holds up.** Hips travel six rows (rows 40, 43, 41, 37, repeated).
Frames 4 and 8 are genuinely off the floor — lowest painted row 47 against a
sole row of 49. The contact patches at the ground row, read out of the atlas,
are 34–37 (heel), 29–36, 23–30, then nothing, then 27–30, 22–29, 16–23, then
nothing: eleven pixels of ground per step, in two clean steps of 5 and 6, with
no foot ever sliding forward. That is a correct cycle.

**One claim in the run does not survive measurement.** `soldier.js` says
*"With the heel-to-toe roll on top he now covers around a hundred pixels a
second against the game's 190."* Measured: **82.5 px/s** (11 px a step, 16
ticks a cycle). The README says 83 and is right; the test prints 83 and is
right; `soldier.js`'s own comment is 20% high and contradicts both. The fourth
pass's commit says 90, which was also never true of this table.

And the heel-to-toe roll contributes **nothing** to that number. Resolving the
stride: the lead foot is `pitch: -1` on the contact frame (heel), `pitch: 0`
on the next two — flat-footed for the whole of the stance — and `pitch: +1`
only on frame 4, which is airborne. He never rolls onto his toe while touching
the floor. The ground all comes from ankle travel. The roll is a nice drawing
and it is not a mechanism.

The rest of the fifth pass's arithmetic checks out exactly: mean slip per
planted transition 0.833 px (sprite travel 6.333 px/frame against foot travel
5 and 6), hip travel 4 → 6 rows, worst shoulder roll 1.44 of 2, zero clamps.

**The landing** is the best clip. `headTop.y` goes 19 → 14 → 10 over eight
ticks; the hips drop seven rows, the tunic crushes two, the cap bounces. It
has real weight and it recovers rather than sitting in a crouch.

**The air poses** are now four distinct drawings rather than the idle with the
feet apart. `rise1` is a tuck, `rise2` opens out, `fall1` splits, `fall2`
reaches. Good.

**The shoot cycle** reads, with one note: the shako moves nine pixels
backwards in a single frame between `aim` and `recoil1` (brim x 11 → 2) while
the head moves six, so the hat slides three pixels relative to the head and
his forehead comes out in front of the brim. That is intended ("knocks the
shako askew") and at 3 ticks it works, but it is at the limit — any more and
it reads as the hat coming off rather than being knocked.

---

## 7. What is right, and should not be touched

Said plainly, so the list above carries weight.

* **The palette is closed, and I verified it independently.** 57,032 painted
  pixels in the atlas, 48 distinct colours, every one either a declared ramp
  step, the contour (`#0a0c14`, 6,962 px) or the escapement glass (`#0b0f17`,
  234 px). **Zero pixels of partial alpha anywhere** — nothing has been
  antialiased by accident. The rim-steps-up-its-own-ramp decision is correct
  and it is the reason the palette stays closed.
* **Mirroring is exact.** I compared all 42 poses pixel for pixel in both
  facings — 150,528 comparisons, not the suite's one-in-four sample of five
  poses. Zero mismatches. Mirroring the baked pixels rather than painting
  twice is the right architecture and it cannot drift.
* **The bones hold.** Instrumented re-bake: 0 of 80 hands clamped, 0 of 80
  feet out of reach, worst shoulder roll 1.44 px of 2. Drawn shins 4.47–5.39
  against a 5-px bone, drawn thighs 3.61–4.47 against 4 — all of that
  sub-pixel rounding. The rubber-limb problem from the first review is
  genuinely solved, and `Pose.reach`'s travelling shoulder is the right answer
  to a hand pinned to a grip.
* **No pose clips its frame.** Measured bounding boxes for all 42: x 3–62,
  y 2–52, inside a 64×56 frame.
* **The muzzle mark is correct in both facings** — `(39, 23)` right,
  `(−22, 23)` left, mirrored about the hitbox exactly. Phase 2 can hang a
  flash off it on day one.
* **`pose.js` is genuinely character-agnostic.** I read it looking for soldier
  specifics and found none. That is the thing phase 1 was for, and it is done.
* **The phase-carry rule** — a clip must declare a named phase *and* match
  hold for hold — is the right rule, tightly reasoned, and it works: all 104
  idle entry points start the run at the contact pose, and firing mid-stride
  keeps the leg phase.
* **The documentation discipline is unusual and worth keeping.** Almost every
  number in `README.md` that I checked independently was right.

---

## 8. Will this system survive nine more characters?

Mostly yes. The split — rig numbers + one paint function + a clip table, baked
once into an atlas, mirrored for free — is correct and I would not change it.
The problems are all at the seams.

**What character two would be forced to copy out of `soldier.js`:**

* `NEUTRAL` / `SUB` / `rig(...overs)` — the whole pose-merge mechanism. Every
  character needs it; it belongs in `pose.js` with the rig's shape passed in.
* `dirOf`, and `down(r, n)` — a second shift-the-ramp helper that duplicates
  `Pose.far` with a parameter.
* the derived geometry (`BL`, `FOOT`, `HIP` from `BOX` and `ANCHOR`).
* the `eight()` clip helper.
* `arm()` and `leg()`. Their *pattern* — solve, two `limb` calls, a joint
  pixel, a terminal shape — is the same for any biped. Only the materials and
  the thicknesses differ.
* **`soldier.html` in its entirety.** It is hard-wired to the `Soldier` global
  in a dozen places (`Soldier.sheet`, `Soldier.clips`, `Soldier.clipList`,
  `Soldier.frame`, `Soldier.box`, `Soldier.anchor`). Character two gets a
  copied page, and then there are two showcases to keep in step. Parameterise
  it now — `?c=soldier` against a registry — while there is exactly one
  character to migrate. This is the cheapest thing on this list and the one
  that pays the most.

**Decisions character two inherits that it should be making itself:**

* `far()`'s two-step shift (§3.4), which is baked into `pose.js` with no
  per-character control, and which flattens every far-side limb to two tones.
  A light-coloured character will suffer from it more than this one does.
* `rimMap` keys by RGB, so two materials that share a step silently merge
  and one of them will step up the other's ramp. Not a defect today — I
  checked, and all 50 of the soldier's palette entries are distinct — but it
  is a trap with no guard, and character two is likelier to hit it.

**One thing to size now rather than later.** The atlas bake is synchronous at
load. Measured: **35.8 ms** for this character's 42 poses, producing a
2688×112 canvas (1.15 MB). Ten characters at that rate is roughly 360 ms of
main-thread work on this machine before the first frame, and plausibly 1–2 s
on the phones the touch controls exist for. Nothing currently measures it.
Add a budget assertion while there is one character and the number is small.

---

## 9. Regressions

The fifth pass does not appear to have broken anything. 69/69 gameplay and
29/29 art, both run. The run's flight frames, the hip travel, the phase guard
and the `capY` channel are all real in the pixels. The rifle coming in 3 px in
the idle keeps the butt two rows clear of the floor and the whole weapon clear
of the silhouette.

Two defects I traced to earlier commits rather than this one, for the record:

* §1.1 and §1.2 (brass head, steel hand) date from `8beebf9`, the second
  commit. They are not regressions; they are three passes old.
* §2.3's sub-floor boot pixels arrived with `861ec5f`, the fourth pass — the
  same change that introduced `boot()`'s pitch, which was itself fixing
  something real.

---

## 10. Verdict

**Do not close phase 1 yet.**

He is a good character. The silhouette reads, the materials read, the rig is
honest, the palette is closed, the mirroring is exact, the run has weight and
leaves the ground, and `pose.js` is the clean, character-agnostic system the
phase was asked for. Two reviews' worth of real defects have been genuinely
fixed, not papered over, and the numbers in the README are — with one
exception I found — true of the pixels.

But the thing the gate is deciding is whether nine more characters can be
built on this, and the answer right now is *not until the silent-colour hole
is closed*, because that hole has already produced a ten-second-long defect in
this character that every test in the repository passed over.

**What has to change before I would close it:**

1. Fix `soldier.js:527` (`p.oval(..., C.face)`) and `soldier.js:520`
   (`p.round(..., HAND.shade)`). His head is brass and his hand is steel for
   the whole of the death screen.
2. Make `Paint` throw on the wrong argument type — a ramp where a colour
   belongs and a colour where a ramp belongs. Three lines in `pose.js`. This
   is the one that is really about phase 1.
3. Add `image-rendering: pixelated` to the game canvas in `style.css`. The
   product currently bilinear-filters every pixel decision this phase has been
   arguing about.
4. Stop `soldier.html` downscaling its own canvases, so the page Fahad judges
   him on is showing the art rather than a resampling of it.

**What I would do in the same sitting, because it is cheap and visible:**
the `runAim` plume inversion (§2.2), `land1`'s knee through the floor (§2.3),
and the forearm test measuring what it is named after (§4.1).

**What I would put on the phase-3 list rather than hold the gate for:** the
idle's two dead half-seconds (§3.1), the `collapse3 → collapse4` cut (§3.2),
`far()`'s flattened far-side limbs (§3.4), parameterising the showcase, and a
bake-time budget.

Fix 1–4 and I would close it without hesitation.

---

### How I measured

For anyone re-checking this. All numbers came from the running page at
`soldier.html` / `index.html`:

* **The atlas**, read with `getImageData` over
  `Soldier.sheet.canvas` (2688×112): palette census, alpha census, per-pose
  bounding boxes, mirror comparison of all 42 poses, ground-contact patches,
  sub-floor pixels, material shares, and the head/hand colour counts in §1.
* **An instrumented re-bake**: `Soldier.sheet.def.paint` re-invoked per pose
  with `Pose.Paint.prototype.limb`, `Pose.reach` and `Pose.joint` wrapped to
  record every call. This is where the drawn bone lengths in §4.1 and the
  roll/clamp figures come from — it measures what `seg` actually rounds to,
  which is not the same as what the solver returns.
* **Resolved rig arithmetic** for the idle tables, the stride, the arm angles
  in §5 and the cap-crown scan.
* **`Sheet.mark`** for the landmark trajectories in §2.2, §3.1 and §3.2.
* **Computed styles and element geometry** for §1.4 and §2.1.
* Both suites run in the live game: 69/69 and 29/29.

I read `README.md`, the commit log and the two previous reviews only after all
of the above was recorded.
