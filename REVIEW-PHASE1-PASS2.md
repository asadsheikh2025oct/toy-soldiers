# Phase 1, pass two — re-review

Second adversarial pass over the wind-up tin soldier, against commit `861ec5f`
("The fourth pass: fix the rig, not the drawing"). The brief was to re-measure
rather than believe the commit message, so every number below was taken again
off the live atlas or by resolving the rig arithmetic, the same way the first
review took them. `REVIEW-PHASE1.md` is unchanged in the repo and the two sets
of numbers sit side by side throughout.

No source file was touched. Nothing was committed.

---

## Verdict

**Yes — close phase 1, with one small correction made first.** This is a real
pass, not a cosmetic one. The joint model is now right, and the measurements
confirm it rather than merely not contradicting it: the shortest shin went from
1.00 px to 4.47 against a 5 px bone, every one of the eighty legs is inside
what the bones can reach, and the atlas is now exactly palette-closed — zero
off-palette pixels in 28,603, which is the strongest single number in the
commit and it is true to the pixel. The stride is honest where it used to lie,
the face has stopped reading as a skull, the air poses are four distinct poses,
and the showcase now stands him in the room he will actually be seen in.
Thirteen of my sixteen findings are fixed outright. But three things need
saying. **The arms were not given the treatment the legs got** — twenty-four of
eighty arms still ask for a hand further away than the bones reach, and the
forearm silently stretches up to 8.35 px against a 7 px bone, including in all
sixteen run-and-fire poses. **The phase-carry fix has a blast radius nobody
checked**: `idle` and `run` both have eight frames, so the guard lets them carry
too, and starting to run now jumps up to six frames of the cycle in a single
tick. And on the thing the owner said matters most — **the cogwheel is not a
cogwheel.** Its top tooth is painted over by the plume, so what ships is a
three-pixel brass bar with a stem; unoccluded it would be a gold cross. The
safety rule the README writes is "this one does not get to be abstract", and as
shipped it is abstract. That is the correction I would make before closing.

---

## 1. The sixteen, walked

| # | Finding (pass 1) | Status |
|---|---|---|
| 1 | Run skates 3.69× | **Partly fixed** |
| 2 | No bone-length constraint | **Fixed for legs, not for arms** |
| 3 | Legs merge at the pass; `far()` collides | **Fixed** (with a cost) |
| 4 | Face reads as a scowl/skull | **Fixed** (two small residuals) |
| 5 | Idle has 1 px of movement | **Fixed** |
| 6 | Buttons pop once per idle | **Fixed** |
| 7 | `limb()` flips lit side 5× per cycle | **Fixed** (2 remain, correctly placed) |
| 8 | Rim lifts dark materials hardest; 35 off-palette colours | **Fixed, completely** |
| 9 | collapse3 hat detaches then teleports | **Partly fixed** |
| 10 | Rifle brightest long object; sight floats; butt in the floor | **Fixed** |
| 11 | Clip transitions reset to frame 0 | **Fixed, and a new bug introduced** |
| 12 | Reads as a nutcracker, not tin | **Not addressed** |
| 13 | Coat is a bell over a column | **Partly fixed** |
| 14 | Key dominates; silhouette pulses 5 px | **Fixed** |
| 15 | Air poses are the idle translated | **Fixed** |
| 16 | Showcase previews on the wrong background | **Fixed** |

### 1 — The stride. Partly fixed, and honestly reported.

| | pass 1 | pass 2 |
|---|---|---|
| ground per step | 12 px (by stretching the leg) | 12 px (inside a 9 px leg) |
| cycle | 28 ticks / 0.467 s | 16 ticks / 0.267 s |
| implied foot speed | 51.4 px/s | **90.0 px/s** |
| slip against `RUN = 190` | 3.69× | **2.11×** |
| share of motion that is slide | 73% | **53%** |

**The commit's "90px/s" is exact.** The in-file comment at `soldier.js:601` says
"around a hundred pixels a second", which overstates it; the README's "90" is
right. Use the README's number.

Two things worth putting on the record, because neither is in the commit
message and both are to the pass's credit:

- **The stride length did not change.** It was 12 px a step before and it is 12
  px a step now. The whole speed gain came from cadence, exactly as claimed —
  but the old 12 px was bought by telescoping the leg, and the new 12 px is
  bought honestly. That is the real achievement here and it is undersold.
- **The heel-to-toe roll is worth two thirds of the stride.** Counting only the
  frames where `lift === 0`, the planted foot covers **4 px a step — 30 px/s**.
  The pitched frames (`run1` heel-down, `run4` toe-down, `lift: 1`) are what
  take it to 12 px and 90 px/s. I checked the pixels rather than the intent:
  `run1` row 49 is solid at x34–41, `run2` at x29–37, `run4`'s toe extension at
  x26–29, so all four stance frames genuinely touch the sole row. **The roll is
  worth 60 of the 90 px/s.** It is the cleverest thing in the pass.

What is left: at 2.11× he still slides more than half the way, and the README
is right that this cannot be closed from the art side alone. But it is now a
*gait* question rather than a rig question, and that leads to the one real
regression in this area — see §2.

### 2 — Bones. Fixed for legs. Not fixed for arms.

**Legs — the claim is true and I can confirm it exactly.**

| | pass 1 | pass 2 |
|---|---|---|
| shortest shin | 1.00 px (`run2/F`, `run6/B`, `land1`, `land2`) | **4.47 px** |
| shin range | 1.00 – 6.32 | **4.47 – 5.39** |
| thigh range | 2.24 – 7.28 | **3.61 – 4.47** |
| `land1` knee | **below** the ankle, both legs | 4.47 px shin, both legs |
| legs out of reach | not measured, many | **0 of 80** |

"Shortest shin anywhere is now 4.47px" — verified to the hundredth. The residual
±0.5 px is pixel-rounding of the solved knee and is not visible. On screen
`land1` is now a proper crouch with the knees out and both boots planted, where
it used to be two thigh stubs. That was the single worst drawing in the set and
it is now one of the better ones.

**One number in the commit and the README is wrong.** Both say "all eighty-four
legs", and the test's own message string says `all 84 legs inside reach`. The
loop walks `upright`, which is the 40 non-flat poses, so it checks **80 legs**.
The other four belong to `collapse4`/`collapse5` — and those are not merely
uncounted, they are the one place the new rule does not hold (see §3).

**Arms — this is the finding the pass missed.**

`Pose.joint` returns a `short` flag when the target is further than `l1 + l2`,
and nothing acts on it. The solver straightens the limb, but the *hand* stays
where the pose put it, so the drawn forearm is `d − UPPER`, longer than `FORE`.
Measured over all 80 arms:

- **24 of 80 arms are out of reach.** `legsShort` is empty; `armsShort` is not.
- Forearm range **6.71 – 8.35 px** against `FORE = 7` — a 1.64 px swing, 23% of
  nominal.
- Worst offenders: `recoil2/B` 8.35, `recoil1/B` 8.21, `recoil2/F` 8.00.
- **All sixteen `runAim` arms are short** (reach 12.37, forearm 7.28), which is
  every frame of run-and-fire, the game's commonest action.
- Within the `shoot` clip the forearm runs 7.28 → 7.49 → 8.00 → 7.28. That is
  the same rubber-arm shape as before, one quarter the size.

This is much better than pass 1 (where the range was 5.39 – 12.37, a 7 px
swing) and I would not hold the gate for it. But the commit's framing — bones
fixed, solver placing the joints, a test that walks everything — reads as
though limbs are now guaranteed, and for arms they are not. **Fix:** either
clamp the hand to the reachable circle (and let the rifle grip move a pixel),
or raise `FORE` to 8 and re-check, or make the test fail on `short` for arms as
it does for legs and then resolve whatever it catches.

### 3 — The lower half. Fixed, with a cost worth naming.

`far()` now shifts two steps. I checked all ten materials: `far(r).light ===
r.body` is **false for all ten**, where it was true for all ten. The collision
is gone. ✓

On screen the far leg is now unmistakably behind the near one in every run
frame, and the pass frames read as one supporting leg rather than the old
17 × 6 undifferentiated slab. At `run3` the lower band is 10–11 px wide and
belongs to a single leg; at `run7` likewise.

**The cost:** a two-step shift clamps at index 0, so `far(r).dark`,
`far(r).shade` and `far(r).body` are now **all `r.dark`** — every far material
has three distinct values where a near one has five, and I confirmed
`farBodyEqFarDark` is true for all ten. In `limb()` that means a far limb is
painted body `r.dark` with a dark edge also `r.dark` and only the lit edge
(`r.shade`) distinct: **two values, where the near limb has three.** On screen
the far leg in `run4`/`run8` is a flat near-black wedge — correctly behind, but
no longer a volume.

This is the trade I asked for and I would take it over the collision. The right
end state, which I flagged in pass 1 and will flag again for character two, is a
**separate five-step far ramp per material** — compress toward dark rather than
clamping — so the far side keeps its modelling. `Pose.far` is a two-line change
away from accepting one.

### 4 — The face. Fixed. Two residuals.

The skull is gone. One eye (a single `#0f1422` pixel at `headX+6, headY+3`,
maximum contrast against `#dcbb95`), a row of clear face above it, a 3 px
moustache in `navy.shade` with a darker tip, a chin band in `face.shade` with a
one-pixel mouth, the cheek on the near side, and the nose now at `headY+4` —
below the eye — breaking the silhouette. At 15× it reads as paint on tin. At 1×
it reads as a face. That is the change that most alters what the character is,
and it landed.

Two things I would still move, both measured off `idle1` (head at x23–31,
`headY = 20`):

- **The moustache is under the eye, not under the nose.** The eye is at x29 and
  the moustache spans x28–30; the nose pokes out at x32. In profile the
  moustache belongs under the nose, so it wants to be 1–2 columns forward
  (x30–31). As drawn it sits in the middle of the cheek.
- **The cheek dot is at x27** — `headX + 4`, the centre of a nine-wide head. A
  rouged toy cheek sits forward and low; x29–30 at row 24–25 would read better.
  At 1× it currently reads as a mark in the middle of his face rather than as a
  cheek.

Not fixed, and not claimed: `Paint.round()` still only insets the first and last
row, so the head is a rectangle with four nipped corners. Fine for this
character; the next one with a rounder head will need more from `round()`.

### 5 — The idle. Fixed.

| | pass 1 | pass 2 |
|---|---|---|
| plume top travel over the loop | 1 px | **3 px** (`y0` = 7,7,5,4,4,6,7,7) |
| head offsets | zero in all 8 frames | `headY` 0/−1, `headX` ±1 |
| hips | 0 px | 1 px (`IDLE_HIP`) |
| left edge swing | 5 px | **2 px** |

Four channels now move one frame apart (chest, hips, head, plume), as claimed,
and on the contact strip you can see the head rise and sway across frames 3–5
and lean back across 7–8. It is still a restrained idle — one pixel of hip, one
of sway — but it reads as a wound toy ticking over rather than a frozen one,
which is what the note was about. The feet correctly never move.

### 6 — Buttons. Fixed.

Counted up from the belt and fixed at three pairs. Across every pose with
`tors >= 11` the button rows are identical. The only pose that drops to two
pairs is `collapse3` (`tors: 10`), where the guard `if (i < 1) continue` bites —
one frame of a death, where the coat is crushed anyway. I would leave it.

### 7 — `limb()` lit side. Fixed; two flips remain and they are in the right place.

| | pass 1 | pass 2 |
|---|---|---|
| near-thigh lit-side flips per 8-frame cycle | **5** | **2** |
| far thigh | 5 | 2 |
| shins | — | 2 each |

The new test takes the normal that faces up-and-ahead, which is a property of
the room. It still has a sign change, but it now happens where `dx + dy = 0` —
the limb lying *along* the lamp axis, where both edges are equally lit and the
choice is physically arbitrary. That is the least damaging place to put it, and
with a binary lit edge you cannot do better; removing it entirely would need the
highlight to dither through the transition. I am satisfied with this.

### 8 — The rim and the palette. Fixed, completely.

| | pass 1 | pass 2 |
|---|---|---|
| off-palette colours | 35 | **0** |
| off-palette pixels | 8,548 of 28,877 (29.6%) | **0 of 28,603** |
| unique colours in the atlas | 75 | 48 (of 52 declared) |
| boot-toe rim | `#56534f`, +69 luma | steps one ramp place, +9 |

**"The atlas contains 0 off-palette pixels out of 28,603" is exact, both
numbers.** This is the cleanest fix in the pass. Stepping up the material's own
ramp is the right mechanism and it generalises to all ten characters.
Leaving `keyb` out of the map is a good call and it works — see §14.

### 9 — collapse3. Partly fixed.

| | pass 1 | pass 2 |
|---|---|---|
| gap between brim and head | **4 rows** | **1 row** (row 36 is empty across x30–52) |
| direction the hat leaves | up and back, then a 26 px teleport right | forward, toward where `collapse4` has it |

The reversal is gone and the gap is down to a single row, which for a 5-tick
frame reads as "the hat has just come off" rather than as a fault. I would still
overlap them by a pixel rather than leave one row of wall showing between a hat
and the head it just left, but this is close enough to leave.

`collapse3` is still the least legible drawing in the set — a red heap with a
cream blob, a brass ring and a grey stick. That is partly inherent to a body
folding over, and it holds for 5 ticks.

### 10 — The rifle. Fixed.

- **Brightest pixel on the barrel is now `#8a93a6`, luma 146**, against 173
  before. It now sits below the coat's rim (`#f99f8d`, 184), the brass
  (`#eccb5e`, 200) and the face (`#f2ddc0`, 224). The claim holds. The
  `BARREL = down(C.steel, 1)` trick is neat and keeps the palette closed.
- **The front sight no longer floats.** At offset `-1` it is contiguous with
  the barrel; the pass-1 "gap at x51–52, speck at x53" is gone.
- **The butt is out of the floor.** `idle1` row 49 carries the wood
  (`#523c28` at x39–41) and row 50 is pure contour. Lowest solid row in every
  idle frame is now 49 — level with his soles — where it used to be 51.

### 11 — Clip phase. Fixed for the case it was for; broken for a case nobody checked. See §2 of the regressions.

### 12 — Tin. Not addressed, and not claimed.

The chipped-paint story is still a 3 × 1 bar at the hem (`soldier.js:383`), one
pixel on the ribs (`:384`) and two per knee (`:283–285`) — eight pixels out of
~780. No stamped seam, no held specular. He still reads nutcracker rather than
tin. The commit does not claim otherwise, so this is a deferral, not a miss —
but it is the last thing standing between "a very good toy soldier" and "a
*tin* soldier", and it is the cheapest of the three things I would still do.

### 13 — The coat hem. Partly fixed.

The flare is now asymmetric — 1 px behind, 2 in front (`soldier.js:328–329`) —
and the hem row is broken with two `r.shade` pixels instead of being a ruled
dark line (`:336–340`). On screen the bell read is reduced. The hem is still
wider than the legs beneath it and still steps in one row, and the coat still
has no lag of its own in any pose, so the follow-through note from pass 1
stands. Good enough to leave.

### 14 — The key. Fixed.

| | pass 1 | pass 2 |
|---|---|---|
| left-edge swing over the idle | 5 px (x0 = 7,9,12,9,7,9,12,9) | **2 px** (8,8,10,8,8,8,10,8) |
| rim | lifted `keyb.body` to `#a0844c` | excluded from the map entirely |

"The key's outline swings 2px rather than 5" — exact. I checked that clamping
the ring did not cost it the hole: at `turn = 0` it bakes as a closed loop with
a clear interior, and at `turn = 0.25` it is a narrower closed loop, still with
the hole. It still reads as a key. Moving the turn onto a travelling bright
pixel was the right call.

### 15 — Air poses. Fixed.

`rise1` is a genuine tuck (knees up, feet back), `rise2` opens out, `fall1`
splits the legs, `fall2` reaches for the floor heel-first. On the contact sheet
all four are now distinguishable from each other and from standing. One
limitation, not a defect: `plumeX` only moves the plume's tip horizontally, so
"the plume streams up behind him" cannot actually be drawn — the plume can lean
forward or back but not rise. If that matters, the plume needs a `plumeY`.

### 16 — The showcase background. Fixed.

Both the stage and the contact sheet now use the game's wall. The stage has the
gradient (`#2d3550` → `#4a4360`), the stripes, the skirting board and the
floorboards; the contact sheet uses `#39405e`, the wall flattened. Judging him
against this immediately shows what the dark box hid — the trousers sitting
close to the wall in value, the far leg's new flatness. This was the cheapest
item on my list and it is the one that will keep paying.

---

## 2. Regressions

A pass that touched the joints, the stride, `far()`, `limb()` and the rim pass
was always going to break something. Four things did.

### R1. `idle` and `run` now silently carry phase into each other. *(New bug, from the fix for finding 11.)*

`Anim.set(name, force, carry)` keeps the phase when
`this.clip.frames.length === c.frames.length` (`pose.js`). `game.js:679–681`
passes `carry = true` on **both** branches. Frame counts: `idle` 8, `run` 8,
`runShoot` 8. So the guard lets `idle ↔ run` through as well.

I reproduced it with the game's own call signature:

```
after 40 ticks of idle   idle, frame 4, t = 4
set('run', false, true)  run,  frame 4, t = 4     -> run4, the toe-off pose
one tick later           run,  frame 6            -> jumped two frames in one tick
```

The carried `t` is on the idle's 11–13 tick scale and the run's holds are 2, so
`advance()` burns through the surplus immediately. Brute-forcing all 8 × 13
entry points, **the worst case jumps six frames in a single tick** (from `idle1`
at `t = 11` the first run tick lands on `run7`).

Net effect: starting to run never begins at the contact pose and can begin
anywhere in the cycle, arriving there in one frame. It is not catastrophic — the
run is a loop and the legs are already in motion — but it is a real pop that
did not exist before, in the second-commonest thing the player does.

The intended case is correct and I confirmed it: `run4` → `runAim4` → `run4`,
no reset. The fix is to narrow the guard: an explicit `sharesPhaseWith` on the
clip, or compare the clips' pose lists rather than their lengths. Equal frame
counts is too loose a proxy, and it will get looser with ten characters.

### R2. The run lost its airborne frame. It is now a fast walk.

In pass 1, `run4` and `run8` had both feet at `lift: 2` — a flight phase. In
pass 2, checking every frame: `(liftF, liftB)` is `(1,4) (0,6) (0,6) (1,2) (4,1)
(6,0) (6,0) (2,1)`. **There is no frame with both feet clear of the ground**, and
every frame has a pixel on row 49.

That is a direct and probably unavoidable consequence of buying ground from
contact time — you cannot both be in the air and be pushing the floor past you.
And for a clockwork tin toy a marching gait is arguably *more* right than a run.
But it is a change of gait that happened as a side effect, the clip is still
called `run`, and nobody named it. I would name it, decide it on purpose, and
then either keep it (and lean in — this is a toy that marches) or give back two
pixels of ground for one airborne frame.

A forward-looking note that falls out of this and belongs with §4: once the
later characters inherit this stride table, **do not line several of them up
marching in step.** The README already flags "a ranked, uniformed mass" as the
way a game like this stumbles; a shared no-flight march cycle is exactly how
that happens by accident.

### R3. The run's vertical travel shrank, and the cap stopped moving in it.

| | pass 1 | pass 2 |
|---|---|---|
| head-top travel over the cycle | 6 px (`y0` = 8,10,6,4) | **4 px** (9,12,10,8) |
| `squash` range | −2 … +3 (5 px) | +1 … +5 (4 px) |

Less bounce. Partly offset by the faster cadence, but it is a measurable loss of
weight in the cycle.

Worse, two rig channels are now dead in the run. `capY: s.squash > 0 ? 1 : 0`
and `capX: s.squash < -1 ? -1 : 0` (`soldier.js:638`) are unchanged from the old
table, but the new `squash` values are `2, 5, 3, 1` — **always positive and never
below −1.** So `capY` is 1 in all eight frames and `capX` is 0 in all eight. The
shako no longer reacts to the stride at all. It used to at least step. These
conditions are now constants and should either be re-derived against the new
numbers or deleted.

### R4. The far side of the body lost its modelling.

Covered under finding 3 above: `far()` clamping at index 0 collapses three of
five steps into one for all ten materials, so a far limb is two values instead
of three. Correct trade, real cost, and the fix (a dedicated far ramp) is small.

---

## 3. New problems the pass introduced

### N1. The flat poses were left behind by the bone rule.

`paintDown` draws the legs with literal `limb()` calls and was never updated to
the new bones:

```
soldier.js:478   limb(30, G-7+s, 23, G-4, 5, far(C.trous))   -> 7.62 px   (THIGH = 4)
soldier.js:479   limb(23, G-4,   17, G-3, 4, far(C.trous))   -> 6.08 px   (SHIN  = 5)
soldier.js:481   limb(30, G-4,   23, G-2, 5, C.trous)        -> 7.28 px
soldier.js:482   limb(23, G-2,   17, G-1, 4, C.trous)        -> 6.08 px
```

**In the death pose his thigh is 7.3–7.6 px against a 4 px bone — 80–90% over —
and his shin is 6.08 against 5.** This is the pose that holds for 600 ticks (ten
seconds) after every death, and it is the one drawing in the set where the rule
the whole pass is built on does not apply. The test cannot catch it because it
filters to `upright`. Either re-derive those four calls from `THIGH`/`SHIN`, or
say in the file that the flat poses are hand-drawn and exempt — but do not let
the README claim all eighty-four legs are covered when four of them are drawn by
hand at nearly double length.

### N2. The cogwheel is not a cogwheel. (Expanded in §4 — this is the safety item.)

### N3. The cap badge is a different shape lying down than standing up.

Upright (`soldier.js:437–440`) the badge is a top tooth, a 3-wide bar with a
dark hub, and a bottom tooth. In `paintDown` (`:530–532`) it is a 3-wide bar
with a dark pixel and a tooth **above**. So the flat version is a "T" and the
upright version — after the plume eats its top tooth — is an upside-down one.
Small, but it is the same object drawn two ways, which is the class of thing
this project has been good about elsewhere.

### N4. The new idle's `IDLE_SWAY` moves the head and cap together, by the same amount.

`headX: IDLE_SWAY[i], capX: IDLE_SWAY[i]` (`soldier.js:569`). The cap is welded
to the head's sway with zero lag, which is the one place in the pass where the
"each thing a frame behind the one above" principle is not applied. One frame of
delay on `capX` would cost nothing and would make the hat feel like a hat. The
plume already lags; the cap does not.

### N5. The run's toe-pitch leaves a one-pixel hole in the ground line.

`run4` row 49 reads `###.#####` across x22–30 — the far boot's contour at
x22–24, a gap at x25, the pitched toe at x26–29. Cosmetically invisible at 1×;
noting it only because it is the kind of thing that becomes visible if the
contour colour ever changes.

---

## 4. The safety constraint, audited independently

I audited this against the rule as the README states it, without reference to
the pass's own conclusion, then compared.

**I agree with the audit on everything except the badge.** Point by point:

- **Palette.** Tunic `#bd3127` family (saturated red), trousers `#3d548c`
  (mid-blue), cap `#273352` (navy), boots `#28334a`. Nothing field-grey — no
  grey-green anywhere in the ten ramps — and nothing black: the darkest value on
  him is `#0d111a`, used only as boot shadow. ✓
- **The cap.** A tall tapered shako with a flat crown, a brass band and a brim,
  topped by a red plume. The shapes it must not be — a peaked service cap with a
  soft high front and a leather peak, or a steel helmet — are structurally
  different, and the plume removes any residual ambiguity. ✓
- **Collar and shoulders.** The collar is one brass row with a brighter patch at
  the front; it is not a pair of patches flanking the throat, which is what
  collar tabs are. The epaulettes are two short brass marks at the shoulder
  points — universal in 18th/19th-century dress. ✓
- **The cross belt.** Off-white `strap` ramp, over the far shoulder to the near
  hip. White leather cross belt plus shako is specifically the Napoleonic/
  toy-soldier line. ✓
- **Boots.** 7 × 4 px — ankle height on a 40 px figure — in navy, with a **brass
  toe cap**. Jackboots are knee-high and black. The brass toe cap is a good
  anti-cue: no real uniform has one, it reads as a toy. ✓
- **Silhouette.** Shako + plume + skirted coat + key on the back. Not close to
  either of the two silhouettes in question. ✓
- **The escapement window.** A 4 × 4 brass square with a dark glass and a gear
  behind it, at `BL + 3` — his *far* breast, mid-chest. It is the only other
  emblem-shaped object on him. I think it is fine as drawn, because it is
  visibly a window with a moving part. Keep it that way: if it ever simplifies
  into a plain plate on the breast, it moves into the same category as the
  badge.

**Where I disagree: the shako badge.**

I read the baked pixels rather than the source. On `idle1` (`cx0 = 22`,
`crownTop = 13`) the badge should occupy four positions. What is actually in the
atlas:

```
row 14   x29  #bd3127   <- RED. the plume, not brass
row 15   x28  #eccb5e   x29  #7a5a16   x30  #eccb5e
row 16   x29  #c89a2c
```

**The plume's base triangle starts at `px0 = cx0 + 7` on row `crownTop + 1`
(`soldier.js:449–450`) and is drawn after the badge, so it paints over the top
tooth.** What ships is a three-pixel brass bar with a dark centre and one pixel
hanging below it — a stub, not a gear.

And even unoccluded, the intended shape is:

```
.  B  .
L  D  L
.  B  .
```

a 3 × 3 gold **plus** with a dark hub. A gear needs teeth around a rim; four
arms at the cardinals is a cross. On a dark military cap, a small gold cross is
precisely the class of abstract emblem the README's own rule is written against:
*"Any abstract plate, bird, wreath or monogram on a military cap is a shape a
viewer supplies the meaning for, so this one does not get to be abstract."* As
shipped it is more abstract than the plate it replaced, not less.

The practical risk is low — I rendered him at 1×, 2×, 3×, 4× and 6× against the
game's wall, and **at 1× the badge is not visible at all**; at 2× it is a single
gold speck. So it does no harm today. But it also does no good today, and it
will be reused on later characters at other sizes, and the rule the project
wrote for itself is not met.

**What I would do, in order of preference:**

1. **Drop the badge.** A plain brass band on a shako is period-correct, carries
   no symbol at all, and is the safest shape on the cap. At game size nothing is
   lost, because nothing is currently visible. The cogwheel idea can live on the
   chest, where the escapement window already does it better and bigger.
2. If you want it, **make it actually a gear and give it room**: at least 5 × 5
   — a brass disc, a dark hub, four to six notches cut into the rim — and move
   the plume base one column so it stops eating the top of it. Then check the
   baked pixels, not the source.

Either way: **the thing to verify is the atlas, not the intent.** The pass
audited the code and the code said "cogwheel". The pixels say otherwise, and the
pixels are what ships.

One forward note, since the rule binds the later characters: the gait change in
R2 means every character built on this stride table will march rather than run.
A single hero in a red coat marching is a toy. Several identical uniformed
figures marching in step is the composition the README already warns about.
Decide that before character two, not after character six.

---

## 5. The six new tests

Genuinely good that they exist, and good that each one is a number this pass
moved. Three are strong, three are weaker than they look.

**Strong.**

- *"the atlas contains no colour the palette does not declare"* — reads the real
  atlas including both facings, asserts exactly zero, no threshold to drift.
  Best test of the six.
- *"no pose asks for a foot further than his leg reaches"* — right assertion,
  right mechanism, reads `j.short` from the real solver. Two gaps: the message
  string says "all 84 legs" when the loop walks 80, and `short` only catches
  `d > l1 + l2`, not the other degenerate case `d < |l1 − l2|`.
- *"the idle does not pulse"* — reads the baked left edge. Tight (passes at
  exactly `2`, with zero margin, which I like). It checks only the left edge,
  though; the overall width still swings 3 px (38–41) and is unguarded.

**Weaker than they look.**

- *"no limb telescopes — every shin is a shin"* asserts `worstShin >= 3.5`
  against a 5 px bone. **It only tests the minimum.** The defect was *variation*,
  not shortness — a shin that grew to 8 px would pass. The assertion that
  matches the finding is on the spread: `max − min <= 1`. Today that is
  5.39 − 4.47 = 0.92, so it would pass now and would catch the real failure
  mode. It also tests legs only, while **the arms have a live defect** (§2).
- *"his buttons sit the same way above his belt"* does not read a pixel. It
  **re-implements the button loop's arithmetic inside the test**, so if the loop
  in `soldier.js` changed, the test's private copy would not, and it would keep
  passing. The comment is honest about why a pixel count is hard (the near arm
  covers a different amount in every pose) — but comparing the same chest rows
  between `idle1` and `idle3` would work and would test the drawing.
- *"his feet very nearly keep up with him"* computes `perStep = max(fx) −
  min(fx)` over frames with `lift <= 1`. **That is the extent of the planted
  positions, not the distance the planted foot travels.** It does not check the
  frames are contiguous, that travel is monotonic, or that `pitch` actually puts
  a pixel on row 49. Today they coincide; a table edit that scattered the
  planted frames would keep the test green while the foot skated. And at
  `footSpeed >= 80` against `RUN = 190`, the name "very nearly keep up" is
  generous for a 2.1× slip — the number is honest, the sentence is not.

**Missing, in the order I would add them:**

1. Arms: `short.length === 0` and a forearm-spread check, mirroring the leg
   tests. There is a live failure here today.
2. Limb lengths in `paintDown` — or an explicit exemption in the test with a
   comment, so N1 is a decision rather than an oversight.
3. No pose touches column 0 or column 63 (`collapse4` was clipped before; now at
   `x0 = 3`, and nothing guards it).
4. Nothing solid below the sole row — the rifle-butt regression is one gun
   `y` value away from returning.
5. `far(r).light !== r.body` for all materials, so the fix cannot be undone by a
   palette edit.

---

## 6. Verdict

**Close phase 1 — after fixing the badge.**

Thirteen of sixteen findings are fixed, two of the remaining three are
improvements with named residuals, and the one deferral (tin, #12) is honest
about itself. More importantly, the things that got fixed are the structural
ones: the joint model, the palette closure, the lighting rule. Those are what
the next nine characters inherit, and they are now right. The character has gone
from "handsome but sitting on a rig that does not hold" to "good, with a known
list". That is what a gate is for.

Three things before you call it done, in order:

1. **The badge.** Drop it, or redraw it as a gear that survives the plume and
   reads as a gear. This is the one item on the owner's hard line that the
   pixels do not deliver, and it is twenty minutes.
2. **The arms.** Either clamp the hand to the reachable circle or raise `FORE`,
   and make the test fail on `short` for arms the way it does for legs.
   Twenty-four of eighty arms are out of reach today, including every frame of
   run-and-fire.
3. **Narrow the phase-carry guard** so `idle` and `run` stop carrying into each
   other. One line, and it removes a six-frame jump from the start of every run.

Everything else on this page — the flat poses' bone lengths, the dead `capX`/
`capY`, the moustache a column too far back, the far-side ramp, the "84 legs"
that are 80 — is a list for pass five or for character two, not a reason to hold
the gate.

And one thing worth saying plainly, because a review that only lists faults
misrepresents the work: **the heel-to-toe roll is the best idea in this pass.**
Four pixels a step became twelve without a single bone lying about its length,
and it was arrived at by accepting a real constraint rather than arguing with
it. That is the instinct the next nine characters need most.
