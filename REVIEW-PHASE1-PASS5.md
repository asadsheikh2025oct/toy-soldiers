# Phase 1 — fifth independent review

Read the code first, took my own measurements, and only then read the four
reports before this one. Where I confirm something they found I say so and move
on; where my number disagrees with theirs I say which and why.

Four passes of fixes have gone in and all nine previous blockers are closed in
the pixels. **I found one thing I would not sign off without, and it is in
`soldier.html`, not in the art.** Everything else is ranked for a later phase.

---

## 0. How I measured

I wrote my own 2D-canvas shim in Node — `fillRect`, `clearRect`,
`getImageData`, `putImageData`, `drawImage` (nearest-neighbour, source rects,
mirrored draws), `save`/`restore`/`translate`/`scale`, and the silent
non-string `fillStyle` ignore — and baked the real atlas headless from the
shipping `pose.js` and `soldier.js`.

I could not reach the running game: the Browser pane in this session was
refused `localhost`, so unlike pass 4 I could not check my bake against Chrome
directly, and **I could not run the 69 gameplay tests or the 34 art checks.** I
changed no file in the repository, so neither suite can have moved; but that is
an argument, not a measurement, and it is the one thing in this report I did
not verify myself.

Instead I cross-checked the bake against three numbers that other people
already took off the real thing:

| check | mine | theirs |
|---|---|---|
| distinct colours in the atlas | **48** | 48, pass 4, verified against Chrome |
| key's left edge over the idle loop | **8, 8, 10, 8, 8, 8, 10, 8** | identical, pass 2 §14 |
| mirror drift, 46 poses × 2 facings | **0 of 164,864 px** | 0, passes 3 and 4 |

Three independent agreements on numbers that would diverge immediately if my
rasteriser were wrong. Every figure below is off the shipping atlas.

On top of the bake I built one tool the previous passes did not have: a
**per-pixel provenance map**. Each pose is re-painted through an instrumented
`Paint` that records, for every pixel, which function in `soldier.js` wrote it
*last*. Last writer wins, so the map is exactly what survives overdraw — which
is how the "how much of him is clockwork" and "which edges get separation"
numbers below are taken on the finished drawing rather than on the source.

Also: composites over the real room (the `drawRoom` gradient, the stripes at
10% white, the `#5b5270` skirting, the `drawTiles` floorboard) at the exact
rows he occupies standing on flat ground; connected-component analysis of every
silhouette; and the baked sprite rendered to PNG at 1×, 2×, 4×, 6× and 14× so I
could look at him rather than only at numbers.

---

## 1. The one thing I would not sign off without

### 1.1 — BLOCKER. The page the gate is judged from cannot show 4 of the 46 poses, and claims it can

`soldier.html:77`, `soldier.js:959`.

The contact sheet is headed **"Every frame of every clip, in order"** and the
read-out under the stage prints **"46 poses baked"**. Both are driven by
`Soldier.clipList`, which lists nine clips. `Soldier.clips` has twelve.

Missing: **`shoulder`, `raise` and `rest`** — and with them the four poses
`swing1`, `swing2`, `lift1`, `lift2`.

| | |
|---|---|
| poses in the atlas | 46 |
| poses on the contact sheet | **42** |
| clips playable on the stage | **9 of 12** |

Those four poses are the fix that closed pass 4's top blocker — the rifle's
28-pixel quarter-turn every time the player pushes the stick. They went in at
`8e4226d`, which is the most recent commit. **The newest and most-argued-over
work in phase 1 is the one part of it the owner cannot see on the page he is
being asked to judge from.**

It is worse than four missing cells, because of a second line:

```js
function pick(key) { anim.set(key, true); ... }      // soldier.html:258
```

Pressing a clip button hard-cuts. The stage has no path from one clip into
another, so **no clip-to-clip transition can be seen on this page at all** —
not the rifle bridge, not `land → rest → idle`, not `run → runShoot`. Two of
the last three reviews put their top finding in exactly that gap, and the
instrument the gate uses is blind to it.

I am ranking this a blocker on a narrow ground, not a general one: a page whose
own heading and counter overstate what it is showing is not a safe instrument
for a sign-off. The art is not at fault and nothing needs redrawing.

**What I would do.** Three entries in `clipList` (`shoulder` / "Rifle down",
`raise` / "Rifle up", `rest` / "Back to rest"), which fixes the contact sheet,
the counter and the heading at once. Then a "play the transition" control: let
`pick()` route through `go()`'s logic — `anim.set('shoulder', true, false, key)`
when leaving the idle — so the stage shows what the game shows. Keyboard
`1`–`9` then covers nine of twelve; either extend it to `0` and two more keys
or accept that the last three are mouse-only.

While that file is open: `ref(788, floor, 1, 'in the game')` at
`soldier.html:150` is still labelled **1×**. The canvas is 640×360 and
`style.css` scales it to the window with `object-fit: contain`, so the game
renders him at **2× on a 1280×720 window and 3× on a maximised 1920×1080 one**.
Pass 3 §1.4 named this label as wrong; the CSS half of that finding was fixed
and the label was not. The zoom buttons offer 3×, 4× and 6× — **there is no 2×
on the page**, which is the single most useful size on it.

---

## 2. Character, charm and the wind-up conceit

This is the axis none of the four reports engaged with at length, and it is the
one the owner will judge on. Two of the three things below are new.

**First, the part that works.** The key's bow is drawn as a ring, and the hole
in it punches a hole in his silhouette. On a flattened silhouette sheet of all
46 poses, that loop is the most distinctive thing about him — more than the
shako, more than the rifle. Whoever decided the bow had to be a hole you could
put a finger through was right, and it is the single best decision in the
drawing. Do not undo it.

### 2.1 — Rank 1 for phase 2. The game's health is literally called *wind*, and the art never reads it

`game.js:168, 226-237, 490`; `playerArt()` at `game.js:654`.

The player has `player.wind`, 0–100. Damage is `unwind(25)`. At zero he goes
`down` and the collapse clip plays. The pickup that restores 50 is a key, and
it plays `Sfx.key()`. The HUD's bar is `.wind`. The entire health system of
this game *is* the wind-up conceit, stated in the code in those words.

`playerArt()` reads `p.down`, `p.invuln`, `p.vy`, `p.onGround` and
`stats.shots`. **It never reads `p.wind`.** Grepped the whole function: not
once.

So the key on his back turns at exactly the same rate at 100 wind and at 5. A
wind-up toy one hit from stopping looks identical to a freshly wound one,
except for an HTML bar in the corner of the screen. The conceit is carried by
the fiction and by a div, and not by the character.

This is not a phase-1 defect — the brief was the art and the pose system, and
both exist. It is the highest-value thing phase 2 can do with what phase 1
built, and it is nearly free:

```js
s.anim.advance(dt * (0.55 + 0.45 * player.wind / 100));
```

One line. The whole animation slows as he runs down — the key turns slower, the
escapement ticks slower, the idle breathes slower, the run drags — which is
precisely what a spring running down looks like, and it costs no poses. If you
want more than that later, the pose table already carries `key` and `tick` per
frame, so a `windDown` idle of eight poses with the key barely moving is an
afternoon.

### 2.2 — Rank 2. He wears the dimmest key in his own game

Measured off the atlas. The hero's key uses three colours:

| | colour | luma |
|---|---|---|
| bow and shaft, 21 of 25 px | `#775815` | **89.7** |
| the travelling gleam, 3 px | `#9a7520` | 118.6 |
| 1 px | `#3f2e0c` | 36 |

Now every other clockwork cue in the game, all of it hand-drawn in `game.js`:

| | colour | luma | where |
|---|---|---|---|
| the wind-up mouse's key | `#e3c04a` | **190.9** | `game.js:765` |
| the pickup key | `#e3c04a` | **190.9** | `drawKey`, `game.js:791` |
| the rescue toy's key, which *visibly rotates* when wound | `#e3c04a` | **190.9** | `game.js:822` |

And on the soldier himself, his buttons and belt buckle are `brass.light`
`#eccb5e` (luma 196) and `brass.lit` `#fff3bd` (luma 241). **The brightest
brass on the character is on his belt. The key is less than half as bright as
his own buckle, and 100 luma darker than the key an enemy mouse wears.**

The dimming was right when it was made — pass 1 §14 measured the key as the
loudest thing in the idle and pass 2 confirmed the fix. But it was made against
*his own face*, and nobody re-checked it against *the rest of the screen*. The
result is measurable against the real room:

| | median \|ΔL\| vs the wall behind it |
|---|---|
| key on plain wallpaper (`idle1`) | 23.1 |
| key on a wallpaper stripe (`idle1`) | **4.2** — 19 of its 25 px below ΔL 10 |
| key on plain wallpaper, bow edge-on (`idle3`) | **1.3** |

The wallpaper stripes are 26 px wide every 64, so roughly 40% of the time a
stripe is behind his shoulder blades, and in those frames the key is within 4
luma of the wall. It survives on hue, not on value — which is why it still
*looks* fine in a still at 4×, and why it is the first thing to disappear when
anything else is going on behind him. The key is also deliberately excluded
from `rimMap` (`soldier.js:982`), so unlike every other material on him it gets
no edge separation at all.

**What I would do.** Not revert the dimming — put one step back. `keyb.light`
(`#9a7520`, luma 119) as the bow's body colour instead of `keyb.body` sits it
between his face and his buckle, keeps it below the brass on his chest, and
doubles its separation from the stripe. Or leave the material alone and let
`keyb` into the rim map with the contour already under it; the pass-1
complaint was that a *lerped* rim turned it bright gold, and a rim that steps
up its own ramp will not.

### 2.3 — Rank 4. The escapement window is 16 pixels and two of them move

`soldier.js:214`. Pass 1 §12 and pass 4 §4 both named its size. I can now say
exactly what it does, which is less than either assumed.

Provenance census, `idle1`: the window is **16 visible px** of 678 — 2.4%. Of
those, 10 are `brass.shade`, 3 are the dark glass `#0b0f17`, and three are
single highlight pixels. The tick is one pixel moving diagonally inside a 2×2
hole. Across the whole idle loop, frame-to-frame, **the escapement accounts for
exactly 2 changed pixels per transition**, out of 31 to 592.

Over all 46 poses the full clockwork story — key, winding plate and window
together — is a mean of **8.2% of his visible pixels**, and the window is the
smallest third of that. It is on screen in 44 of 46 poses (both flat poses have
none, correctly). So it is doing its job as a *statement* — there is a window
with a moving part on his chest and it cannot be read as an emblem, which is
the safety argument and it holds — but it is not doing any work as *motion*.
Two pixels at ~5 fps is below the threshold of being seen.

Leave it for phase 1. If a later pass wants the clockwork louder, this is the
cheapest place: 5×5 with a 3×3 glass and a two-tooth gear gives four or five
moving pixels for nine more pixels of chest. There is room: provenance shows
all 16 px survive in 28 of the 44 upright poses, and the worst occlusion in the
whole set is `collapse3`, at 6 px — in the ordinary clips the floor is
`run7` / `runAim7` at 10.

---

## 3. Other new findings, ranked for phase 3

### 3.1 — Rank 3. The back of his silhouette has no separation at all

`pose.js:325`, `edgePass`.

I classified every silhouette boundary pixel in all 46 poses by which side the
empty pixel is on, and asked whether that boundary got a rim lift, a dark
contour outside it, or neither.

| empty side | boundary px | rim-lifted | contour outside it |
|---|---|---|---|
| up | 3,149 | 2,458 (78%) | 0 |
| ahead (front) | 2,922 | 2,381 (81%) | 1,966 (67%) |
| down | 3,149 | 647 (21%) | 2,354 (75%) |
| **behind (back)** | **2,922** | 674 (23%) | **0** |

**About 2,250 of his 2,922 back-edge boundary pixels — 77% — get neither.**

This is the rules working as written. `edgePass` lifts a pixel with sky *above
or ahead*, and fills an empty pixel with body *above or behind* it, which puts
the contour below him and in front of him. Nothing in either rule ever touches
the back edge, which is the one edge in shade on both sides.

In practice he gets away with it: the back edge is his darkest material against
a mid-value wall, so value does the job the contour would. But it is the reason
the low-contrast edges I measured against the real room cluster where they do,
and it is a decision that was never made on purpose. It is also the one that
travels worst: a pale character — and there will be nine more — has no dark back
edge to fall back on and will have a genuinely invisible rear silhouette.

**What I would do.** Nothing for phase 1. Before character two, extend the
contour rule to `(uu || lf || rt)` with the matching guards, or give `edge` a
`contourSides` option so a light character can ask for a back contour and this
one can keep the look it has.

### 3.2 — Rank 5. The key's bow comes off its shaft in 23 of 46 poses

Connected-component analysis of every silhouette. In **23 poses** the bow is a
separate 4-connected component from the rest of him:

| clip | frames with the bow detached | ticks of the clip |
|---|---|---|
| idle | 2, 3, 4, 6, 7, 8 | **72 of 97 per loop (74%)** |
| run | 2, 3, 4, 6, 7, 8 | **12 of 16 per loop (75%)** |
| runShoot | 2, 3, 4, 6, 7, 8 | 12 of 16 per loop |
| hurt | hurt3 | 6 of 17 |
| land, rise, fall, shoot | one frame each | — |

**Before anyone acts on that: the gap is exactly 1 pixel, diagonally, in every
single case.** The bow still touches the shaft corner to corner, which in pixel
art reads as joined. I rendered the region at 2× — the game's smallest real
scale — and it is invisible; at 8× you can see the bow sitting a pixel clear in
`idle3` and `idle7`. So this is a wobble, not a floating ring, and I am ranking
it accordingly.

The cause is worth recording because it is a side-effect of a good fix. Pass 2
§14 clamped the ring's width to stop the silhouette pulsing 5 px, and the clamp
is what moved the bow's rightmost pixel off the shaft's reach on the narrow
frames. Nobody re-checked connectivity after the clamp landed, because nobody
was looking for it.

**What I would do.** One pixel: draw the shaft one longer, `limb(cx, cy, sx-1,
sy, 2, r)`. It costs nothing in silhouette width and welds the bow on in every
frame.

Three one-pixel strays turned up in the same scan and are the same size of
thing: `fall2` and `collapse3` each leave the plume's tip highlight
(`soldier.js:470`) as an isolated pixel when the plume leans hard, and `hurt2`
leaves the rifle's front sight (`soldier.js:177`) detached from the barrel at
`ang: 30`. All three are 1 px, all three are 1 px away from what they belong
to, and none is worth a commit on its own.

### 3.3 — Rank 6. `posesOf` is dead code, and it is the function that would have caught §1.1

`pose.js:529`. Exported, documented as *"the showcase walks this to lay out its
contact sheet"*, and called by nothing — `soldier.html` walks `clipList`
instead. `Pose.posesOf(Soldier.clips)` returns all 46. Had the page used the
function written for it, the contact sheet would have been complete the moment
the bridge poses were added.

---

## 4. Verification — do the last three passes' fixes hold in the pixels?

| claim | verdict | my measurement |
|---|---|---|
| **Pass 4 §1.1**: the rifle now travels | **Closed** | Unbridged `idle1 → run1` moves the muzzle **28.2 px** in one frame. Through `shoulder` it is **8.1, 11.7, 11.0** px per frame; through `raise`, 8.1, 11.7, 2.2; through `rest`, 11.0, 11.7, 8.1. The worst bridge step (11.7) is inside the clips' own vocabulary — `shoot` has a 10.3 and `hurt` an 11.4. |
| **Pass 3 §2.3**: eleven poses paint below the floor | **Six now, and the bad one is gone** | Non-contour pixels below row 49, standing poses only: `aim`, `recoil1`, `recoil2`, `fall2`, `hurt2` — 4 px of boot each at row 50; `collapse1` — 2 px of rifle at row 50. **`land1` is clean**, confirming pass 4. The remaining 22 px are the ones pass 4 composited over the real floorboard and cleared. |
| **Pass 3 §3.1**: the idle pops rather than breathes | **Open, unchanged** | `headTop` across the loop: **20, 20, 18, 17, 17, 19, 20, 20** — steps of 0, 0, −2, −1, 0, +2, +1, 0. Two 2-row jumps per loop after 11–13 tick holds. 592 and 572 pixels change on those two transitions, against 31 to 211 on the other six. Pass 3's diagnosis is exact. The cheapest fix is still a one-frame lag on `IDLE_HIP`, which spreads it to 20, 19, 18, 17, 17, 18, 19, 20 — same amplitude, same eight frames, no step over 1. |
| **Pass 3 §3.2**: `collapse3 → collapse4` is a hard cut | **Open, unchanged** | The muzzle moves **61.1 px** in that one frame. Every other transition in the whole table is under 12. |
| The palette is closed | **Holds** | 10 ramps, 50 declared steps, **50 distinct — zero collisions**, matching pass 3. 48 colours in the atlas, 4 declared steps unused, and the only colour off a ramp is `#0b0f17`, the escapement glass, which is a declared literal. |
| `needCol` / `needRamp` guard the `fillStyle` class of bug | **Holds, by construction** | Baking all 46 poses raised **zero** exceptions and my shim counted **zero** non-string `fillStyle` assignments reaching the canvas. The pass-3 blocker class cannot recur silently. |
| Nothing is clipped by the frame | **Holds, with 1 px to spare** | **0 of 46** poses touch the frame edge. Tightest margins: left 3 (`hurt1`), **right 1 (`collapse3`)**, top 2 (`hurt1`), bottom 3 (`collapse2`). The right margin is one pixel; a slightly longer rifle or a flatter gun angle clips silently, and nothing checks. |

### Does he read, and do the poses read in one frame?

Silhouette-only IoU between consecutive frames, which is the honest test of
whether motion is visible at all:

| clip | mean IoU | min |
|---|---|---|
| run | **0.538** | 0.491 |
| runShoot | 0.556 | 0.496 |
| hurt | **0.467** | 0.392 |
| land | 0.557 | 0.513 |
| collapse | 0.537 | 0.293 |
| idle | 0.888 | 0.770 |

Everything that should move, moves — about half the silhouette changes per
frame in the action clips. The idle is deliberately still and is the one entry
pass 3 already wrote up. Between clips, first frame against first frame, the
lowest distinctness is `run` vs `runShoot` at **0.759**, which is correct: they
share a leg table on purpose.

Composited over the real room, his silhouette edge sits at a median \|ΔL\| of
54 against plain wallpaper and 70 against a stripe, with 5 to 15 of ~220 edge
pixels below ΔL 10. The exceptions are the key (§2.2) and, in a few poses, the
blue trousers against the `#5b5270` skirting board — the skirting occupies
rows 287–300 and his legs occupy 288–300, so **every leg pixel he has is
against the skirting board and never against the wall**. `trous.body` is luma
83 against the skirting's 86. The dark boots and the contour under them carry
it; the thigh and shin do not. Worth a sentence in phase 3, not a finding.

I also looked at him, at 1×, 2×, 4×, 6× and 14×, on the real room. He reads. He
is charming. At 2× you can tell idle from run from fire from fall in a single
frame, the plume and the shako carry the head, the key reads as a key, and the
one-pixel nose that breaks the profile is worth every argument that went into
it.

---

## 5. Safety and IP, audited against the drawing

I audited the baked pixels, not the comments, and reached this independently
before reading pass 3 §5 or pass 4 §4. **Nothing is close to the line.**

* **The uniform is Napoleonic, which is the opposite end of history from the
  thing the rule is about.** Tall tapering shako with a flat brim and a vertical
  red plume; scarlet coatee; a single buff cross belt over the far shoulder to
  the near hip; navy trousers; brass buttons counted up from the belt. There is
  no peaked service cap, no helmet, no black, no silver, no death's head, no
  eagle, no runes, no armband, no collar tab, no chevron.
* **The cap carries no badge.** I scanned the cap region of all 44 upright
  poses in the provenance map: above the band there is navy and the red plume
  and nothing else. The band itself is a plain 11×1 brass bar with a 3-px
  highlight and no shape in it.
* **Colour census over the whole atlas**: the top ten colours are scarlet enamel
  `#bd3127` (3,981 px), the contour `#0a0c14`, navy `#273352`, brass `#9c7520`,
  trouser blue `#3d548c`, navy `#1b2440`, steel `#262c37`, face enamel
  `#dcbb95`, boot `#0d111a`, dark red `#5f1310`. Nothing field grey. Nothing
  black-and-silver.
* **The face is a toy's face**: a 9×7 enamel head, one eye of one pixel, a
  gloss highlight no face has, a dab of red on the cheek, a soft moustache
  lifted clear of the mouth. Nothing on it could be mistaken for a person.
* **IP**: red, not green. No flat base. A brass wind-up key between the
  shoulder blades in every one of the 46 poses — provenance confirms zero poses
  with no key pixels visible. An escapement window on the chest. Nothing of
  Metal Slug — no modern military silhouette, no bandana, no helmet, no vehicle.
  Nothing of Toy Story — no humans anywhere in the game, no child, no flat-based
  army men, and the rescue toy is explicitly a clockwork idea rather than a
  tied-up prisoner. The lineage he reads from is the nutcracker and the
  steadfast tin soldier, both long out of copyright and both exactly the
  lineage this project named for itself.

I confirm pass 4's reading of `recoil1` — the only near-straight raised arm on
him is at the end of a rifle's kick, with both hands on the weapon, and it is
not a salute.

---

## 6. Nine more characters

Pass 3 §8 and pass 4 §3 cover this well and I am not restating them. Three
things I can add from my own numbers:

* **Atlas cost scales fine.** 2944×112×4 = **1.26 MB** per character, **12.6 MB**
  for ten. No browser canvas limit is anywhere near. My headless bake of 46
  poses took **12.1 ms**, which is consistent with pass 3's 35.8 ms in a real
  browser for 42; ten characters is a few hundred milliseconds of synchronous
  main-thread work at load, and pass 3's call for a budget assertion still
  stands.
* **`rimMap`'s RGB collision has no guard and still should.** I re-measured and
  confirm pass 3: all 50 of this character's declared steps are distinct, so
  there is no collision today. But `rimMap` builds its map keyed by RGB with
  last-ramp-wins and says nothing when two ramps share a step. Three lines in
  `rimMap` to throw on a duplicate would be exactly the `needCol`/`needRamp`
  move that closed the pass-3 blocker class, and the next palette is likelier to
  hit it than this one was.
* **Add the frame-fit check pass 4 asked for, and make it a margin and not a
  clip.** Nothing in `pose.js` notices a pose painting outside its frame, and
  this character's right margin is already **1 pixel**. A `Sheet` that scanned
  the baked scratch canvas's border rows and threw would catch it at load, which
  is the cheapest moment, and is the same guard shape the rest of the file has
  settled on.

---

## 7. Verdict

**Sign off phase 1 once `clipList` names the three bridge clips.**

The art is good. He reads at the scale the game draws him, his poses are
distinct frame to frame, his silhouette is strong and the hole in the key's bow
is the best thing in it, the palette is closed, nothing clips, nothing stands
through the floor that anyone can see, and the uniform is nowhere near the line
the owner drew. The nine previous blockers are closed in the pixels and I
verified the two most recent of them myself. The pose system is the right
split and it will carry nine more characters.

The one blocker is three lines in the showcase page, and it is a blocker only
because phase 1 ends with a human looking at that page and the page currently
overstates what it is showing him. Fix that, show him the contact sheet, and
let him judge.

The thing I would take into phase 2 above everything else is §2.1. The game
already calls its health *wind*, restores it with keys and ends it by winding
him down — and the character does not know. One line in `playerArt` and the
whole conceit starts working.

---

### Appendix — what I measured, for anyone re-checking

Per-pixel provenance for all 46 poses (which `soldier.js` function wrote each
surviving pixel). Connected components of all 46 silhouettes, with the
Chebyshev distance from each detached piece to the body. Silhouette IoU between
every consecutive pair inside all 9 listed clips and between the first frames of
all 9. Edge-contrast of every boundary pixel against the real room at the rows
he stands on, with and without a wallpaper stripe, split by which side the empty
pixel is on and whether it was rim-lifted or contoured. Colour census and
palette closure over the whole atlas. Frame margins and edge contact per pose.
Non-contour pixels below the sole row for every standing pose. `headTop`,
`capBrim`, `key` and `muzzle` marks for all 46 poses, and muzzle travel across
eight named clip transitions. Bake time and atlas size. PNG renders at 1×, 2×,
3×, 4×, 5×, 6×, 8× and 14×, flat and composited over the room, plus a flattened
silhouette sheet of all 46.

Not measured, and stated as such: the running game, the 69 gameplay tests and
the 34 art checks — the Browser pane in this session could not reach localhost.
No file in the repository was modified by this review except this one.

---

## Editor's note — the gap this reviewer declared, filled

The fifth reviewer could not reach `localhost` from its own browser pane and
said so, naming the two suites as the one thing in the report it had not
verified itself. Run here, on the same working tree it read, both pass:

* **69/69** gameplay checks (`runTests`).
* **34/34** art checks (`runArtTests`), twice in one page load.
* `npm test` — the level check — and `node --check` on all six scripts.

Two corrections to §1.1, both of which sharpen it rather than soften it:

* The **"46 poses baked"** read-out is **not** driven by `clipList`. It prints
  `sheet.names.length` (`soldier.html:157`), so it is telling the truth. The
  page therefore contradicts itself on screen: a truthful counter saying 46
  above a contact sheet that lays out 42, under a heading that says it is
  showing every frame of every clip.
* The count of cells is **43**, not 42, because `shoot` plays `aim` twice. The
  count of distinct poses shown is 42, and the four never shown are `swing1`,
  `swing2`, `lift1`, `lift2`, as reported.

Measured here: `Soldier.poses` 46, `sheet.names` 46, `Soldier.clips` 12,
`clipList` 9, `Pose.posesOf(Soldier.clips)` 46. The missing clips are
`shoulder`, `raise`, `rest`.
