# Phase 1 review — the wind-up tin soldier

An outside read of the character art and animation only: `soldier.js`, `pose.js`,
`soldier.html`, and `drawPlayer`/`playerArt` in `game.js`. I did not look at the
level, the enemies, the sound or the simulation. Everything below comes from
looking at the render at 6×–10×, from `getImageData` on the baked atlas, and from
arithmetic on the rig tables — not from the commit messages or the README.

---

## Verdict

**No — not as it stands.** This is a good character that is being let down by its
rig, and the gap between the two is wide enough that I would send it back. The
silhouette works: shako, plume, cross belt and a brass key read instantly at game
size and read as *him* and nobody else. The palette is handsome and the decision
to light from the front was right. But three things are wrong at a level that a
player will feel without being able to name: **his planted foot moves at 27% of his
running speed, so he skates**; **nothing in the rig conserves limb length, so his
shins collapse to one pixel and his forearms stretch by 30% between adjacent
frames**; and **for roughly a third of the run cycle his two legs merge into a
single solid block of blue with no gap between them.** Those are not polish items —
they are the reason the animation reads as poses rather than motion, which is the
note the owner has already given twice. On top of that, the face as currently
pixelled reads as a scowl or a skull rather than a painted toy, which is the one
thing that has to land on a character this size. The pose system underneath is
*architecturally* right and I would keep it, but its joint model is wrong and
character two will hit exactly the same wall.

---

## Problems, worst first

### 1. The run cycle does not carry him. He skates 73% of the way.

`soldier.js:490-518` (STRIDE), `soldier.js:638` (the clip), `game.js:15` (`RUN = 190`).

Follow one leg's ankle through the cycle. `fx` for the near leg across run1–run8 is
`+8, +4, 0, −4, −8, −7, −3, +4`, and `lift` is `0, 0, 0, 2, 3, 5, 5, 2`. So the foot
is planted for three frames and travels from `+8` to `0`, leaving the ground at `−4`:
**12 px of ground per step, 24 px per full cycle.**

The cycle's holds are `4,3,4,3,4,3,4,3` = **28 ticks = 0.467 s**. So the feet say he
is travelling at `24 / 0.467` = **51.4 px/s**. The game moves him at **190 px/s**
(`game.js:15`). He covers **88.7 px per cycle** while his feet account for 24 of them.

**Slip factor: 3.69×.** Three-quarters of his forward motion is the sprite sliding.
This is invisible in `soldier.html` — the showcase has no scrolling ground — and
obvious the moment you hold right in the game.

There is a second, smaller slip inside the first: during the planted phase the foot
moves a uniform 4 px per frame while the frames are held 4, 3 and 4 ticks. So even
the contact phase varies its ground speed by ±33%.

**What I would do.** You cannot close a 3.7× gap by lengthening the stride alone —
an 18 px-wide body will not reach much past ±11 px. Do both: push `fx` out to about
±11 (44 px of ground per cycle) and cut the holds to `2,2,2,2` (16 ticks, 0.267 s).
That gives ~165 px/s against a game speed of 190 — a 1.15× slip, which reads as a
fast run rather than as ice. If that cadence feels buzzy, the other lever is `RUN`
itself; 190 px/s is 4.75 body-heights a second for a 40 px character, and he was
made half again taller without the speed being revisited.

### 2. Nothing conserves bone length. The limbs telescope.

`soldier.js:204-212` (`arm`), `soldier.js:214-223` (`leg`), and every rig table.

A pose gives the knee and elbow as free offsets from the hip and shoulder, and the
ankle and hand as separate free points. Nothing anywhere checks that the two
segments still add up to a leg. Measured straight off the rig (Euclidean distance,
px):

| pose | front shin | front thigh | thigh+shin |
|---|---|---|---|
| run1 (contact) | 5.00 | 5.66 | 10.66 |
| run2 (down) | **1.00** | 5.83 | **6.83** |
| run3 (pass) | 3.16 | 5.10 | 8.26 |
| run4 (up) | 5.00 | 4.12 | 9.12 |

**The same leg loses 38% of its bone length between run1 and run2 and gets it back
two frames later.** At run2 the knee is at `(33, 46)` and the ankle at `(34, 46)` —
the shin is literally one pixel. On screen (I cropped rows 30–53 at 9×) the lead leg
in run2 is a single straight blue bar from hip to boot with no knee in it at all.
run6 does the same thing to the far leg.

It is worse in the landing, which is the pose carrying the most weight in the game:

- `land1` (`soldier.js:547`): `legF {kx:5, ky:2}` with `squash: 7` puts the knee at
  `(35, 47)` and the ankle at `(35, 46)` — **the knee is one pixel *below* the ankle.
  Both legs. Shin length 1.00 on each side.** The deepest crouch in the game has no
  knee bend in it; it reads as two thigh stubs with boots stuck on.
- `land2`: both shins 1.00 again.

And the arms, in the clip the player triggers most often:

| pose | upper arm | forearm | total |
|---|---|---|---|
| `aim` | 3.61 | 9.06 | 12.67 |
| `recoil1` | **1.41** | **11.74** | 13.15 |
| `recoil2` | 2.83 | 10.93 | 13.76 |

The elbow collapses into the shoulder on the recoil frame and the forearm grows
30%. `hurt1` is the outlier: front arm 2.24 + 12.37 = **14.6 px against the idle's
10.8** — 35% longer.

This is the single thing most responsible for the "lacks life" note. The eye is very
good at bone length; when it changes, the read is rubber, not force.

**What I would do.** This has to be fixed in `pose.js`, not pose by pose. Give the
system fixed segment lengths per character and let a pose specify **angles**, with
the solver placing the knee and ankle. Where a pose genuinely wants a straight-line
target (a hand on the rifle grip), solve two-bone IK to it and let the solver clamp
— then `brace: true` becomes correct by construction instead of by luck. Until
that exists, every pose table for the next nine characters will have this bug in it
and nobody will see it until it is on screen.

### 3. At the passing frames the two legs are one solid block.

Measured on `run3` (and `run7`, its mirror), rows 40–45 of the baked frame:

```
y40  x18..34  span 17  filled 16
y41  x18..34  span 17  filled 16
y42  x18..34  span 17  filled 16
...
```

Seventeen pixels wide, sixteen of them solid. **There is no gap between the legs at
all** — one 17×6 slab of blue. `run3` and `run7` are held 4 ticks each out of 28, so
this is **29% of the run cycle**.

Two causes compound. The obvious one is that `legB` and `legF` are only a few pixels
apart at the pass. The subtler one is in `pose.js:46`:

```js
const far = r => ({ dark: r.dark, shade: r.dark, body: r.shade, light: r.body, lit: r.light });
```

This shifts a ramp one step darker — which means **`far(r).light` is exactly equal
to `r.body`, for every one of the ten materials.** I checked all ten; all ten
collide. So the far leg's highlight is painted in precisely the near leg's base
colour, and the depth cue the helper exists to provide is cancelled wherever a far
limb's lit edge touches a near form. The same thing happens to the back arm (far red
light `#bd3127` = near red body `#bd3127`) and the far boot.

**What I would do.** Make `far()` a two-step shift, or better, give each material an
explicit far-side ramp of its own — the "one step darker" rule is what produces the
collision, and nothing about it is load-bearing. Separately, widen the pass by a
couple of pixels and raise the trailing heel so the gap survives.

### 4. The face reads as a scowl, not as paint on tin.

`soldier.js:322-340`.

At 10× against the game's own background this is the first thing that goes wrong.
Row by row, on a 9×7 head:

- `+2` near brow, 3 px `navy.shade`; `+3` near eye, 2 px `navy.dark` (lines 332–333).
  Adjacent rows, overlapping columns — they fuse into a **solid 3×2 dark navy block**
  that reads as an eyepatch or a sunglass lens, not an eye.
- `+5` moustache, 5 px `navy.dark` (line 338) sitting on a row already filled with
  `face.shade`. A second hard dark bar.
- Between them, row `+4` is empty except two red dots at the extreme left and right
  edges (lines 336–337). So the face is: **dark bar, blank, dark bar.** That is a
  skull.
- The left-hand cheek dot (`headX + 1`) is on the **back of his skull**, and it is
  the brighter of the two (`red.light` vs `red.body` on the near cheek). A cheek on
  the far side of a head seen in profile should not be visible, and certainly should
  not out-read the near one. On screen it looks like a wound.
- The "nose" (lines 330–331) is at `headX + HEAD_W` — one column *outside* the head —
  on the same rows as the eye. A lone bump level with the eye reads as noise, not a
  nose. It also catches the rim pass and lights up.
- The chin strap (line 340) is at `headX + 1..3`, i.e. across the **back** of the jaw.
  It reads as a beard smear.
- `Paint.round()` (`pose.js:74`) only insets the first and last row, so a 9×7 head is
  a rectangle with four corner pixels nipped. It reads as a cream brick under a navy
  brick.

**What I would do.** Drop the far eye and far brow entirely — in profile you should
see one eye. Make the near eye a single `navy.dark` pixel with one `face.light`
pixel of white beside it, and put a one-row gap between brow and eye. Thin the
moustache to 3 px and lift it a row so there is a mouth row under it. Move the cheek
to the near side only. Put the nose on row `+4`, below the eye. Move the chin strap
to the front of the jaw or delete it. Give the head one more inset row at the top so
the skull is round.

### 5. The idle has one pixel of movement in it.

`soldier.js:457-469`.

Over all eight idle frames, measured off the baked atlas: the top of the plume moves
**1 px**, the hips move **0**, the feet move **0**, the back arm's hand moves **1 px**.
`headX`, `headY`, `capX` and `capY` are zero in every idle pose, so the head and
shako are nailed in place; the "breath" is `tors` going 13→14, which simply
translates the whole torso and head up one row. That is not a breath — a breath
expands the chest while the shoulders rise and the head lags.

The only thing with real motion is the key, which is a problem of its own (see #14).
Over 97 ticks — 1.6 seconds — a wound-up clockwork soldier stands still. The owner's
note that the animation lacked life is still true here.

**What I would do.** Keep the feet planted and move things that cost nothing in
silhouette: let the hips drop 1 px on the exhale while the shoulders hold, give the
head a 1 px delayed bob and a 1 px forward/back sway, and let the plume carry two
frames behind the head instead of one. An eight-frame idle can afford all of that
and it is the difference between "standing" and "ticking over".

### 6. Details appear and vanish between poses.

`soldier.js:290-294`:

```js
for (let i = 3; i <= n - 5; i += 2) {           // two rows of brass buttons
```

`n` is `tors`, which changes per pose. So the button count is a function of torso
height:

| `tors` | pairs of buttons | poses |
|---|---|---|
| 10 | 2 | collapse3 |
| 11 | 2 | land1, collapse2 |
| 12 | 3 | rise1, land2, collapse1 |
| 13 | 3 | idle1/2/6/7/8, all run, fall, land3, aim, recoil |
| 14 | 4 | **idle3/4/5**, rise2, hurt1 |

**A fourth pair of brass buttons appears on his chest during the idle, for three of
its eight frames — 37 of 97 ticks, 38% of the loop — and then vanishes.** They appear
at `torsoTop + 9`, exactly where the belt sat the frame before (the belt is at
`tors − 4`, so it also slides down a row). Two bright `brass.lit`/`brass.light`
pixels popping in and out on a dark red chest, once per idle, in the clip the player
sees most.

The chest window has the same problem in a quieter way: `escapement` is pinned to
`torsoTop + 5` (`soldier.js:295`) while the belt is at `tors − 4`, so the gap between
them goes 4 → 5 → 4 across the idle and 5 → 3 → 2 → 1 down the collapse. The
clockwork window drifts down his chest as he dies.

**What I would do.** Anchor the buttons and the escapement to the **belt**, counting
up, not to the collar counting down — the belt is the landmark that moves with the
body. Then fix the pair count explicitly rather than letting a loop bound decide it.

### 7. `limb()` flips which side the light is on, five times per run cycle.

`pose.js:159-170`:

```js
const vertical = Math.abs(y1 - y0) > Math.abs(x1 - x0);
```

If a limb is more vertical than horizontal the lit edge goes on its **right**; otherwise
on its **top**. That test flips at exactly 45°, and the run swings the thighs straight
through 45°. Taking the near thigh across run1–run8 (`kx, ky` = `4,4 / 3,5 / 1,5 /
−1,4 / −3,3 / −1,2 / 3,1 / 5,3`), the rule evaluates:

`horizontal, vertical, vertical, vertical, horizontal, vertical, horizontal, horizontal`

**Five flips in one eight-frame loop.** Each flip jumps the highlight from the top
edge of the thigh to its right edge — on the largest moving shape in the cycle. That
is a strobe, and it is a large part of why the legs read as noise rather than as
two tubes.

**What I would do.** The lamp's direction is a property of the scene, not of the
limb. Compute the lit side from the limb's actual normal against a fixed light
vector (up-and-right), so a limb crossing 45° rotates its highlight smoothly instead
of snapping it to another edge.

### 8. The rim pass lights the dark materials hardest, which is backwards.

`pose.js:195-215`, configured at `soldier.js:666` with `strength: 0.3` toward
`#ffeccb`. It is a flat 30% lerp applied to every silhouette-edge pixel regardless of
what material is underneath. The relative effect is wildly uneven:

| material | base | rim-lit | luma gain |
|---|---|---|---|
| `boot.dark` | `#0d111a` (L 15) | `#565350` (L 84) | **+69** |
| `trous.light` | `#5876b4` (L 118) | `#767d95`… | +~30 |
| `red.light` | `#e05c4e` (L 141) | `#e98774` (L 155) | +14 |

A dark matte boot catches five times as much rim as bright enamel. The visible
result: **the toe of his boot is a mid-grey pixel** (`#56534f` at `(34, 49)` in idle1)
and the front edge of the boot cap is `#797e8a` — a light grey fringe around the
darkest part of him, which reads as an outline rather than as light.

It also costs the palette. The declared palette is 51 colours across ten five-step
ramps plus one black. The baked atlas contains **75 distinct colours over 28,877
painted pixels, of which 8,548 (29.6%) are off-palette** — 35 colours that exist in
no ramp, manufactured by the lerp. Excluding the deliberate contour colour that is
still 34 colours over 4,845 pixels (17%). The "five steps per material" discipline is
a claim the output does not keep.

**What I would do.** Make the rim snap to the material's own ramp — one step up,
clamped at `lit` — rather than lerping toward a light colour. You get the same
separation, you keep the palette closed, and dark things stop glowing.

### 9. The collapse breaks in the middle, and the shako teleports.

`soldier.js:611-627`.

`collapse3` has `headY: 4` and `capX: -7, capY: -3`. Resolving the rig: the head
lands at `x 32..40, rows 37..43`, and the shako at `x 24..34, rows 27..33`. They
overlap in three columns and **there is a four-row gap of empty frame between the
brim and the top of his head.** On screen at 6× the hat is plainly detached and
floating. If it is meant to come off, it needs to come off in an arc, with rotation
and a reason; as drawn it reads as a rendering bug.

Then it jumps. In `collapse4` the shako is at `x 50..61`, "rolled on ahead of him"
(`soldier.js:439`) — **its centre moves 26 px to the right in a single frame**, with
nothing in between. Three frames of the hat creeping about on his head, then a
teleport.

Two more things in the same clip:

- **The rifle is clipped by the frame.** `paintDown` draws the gun at `x: 15, ang: 182`
  (`soldier.js:385`); the barrel runs to `d = 17`, which lands at `x = −2`. I read
  column 0 of `collapse4` directly: `#adaeb1` at row 49, `#262c37` at 50, `#d7d7d7`
  at 51–52, and then the frame ends. **The last few pixels of barrel are cut off by
  the frame edge**, and the `muzzle` mark (`d = 19`) resolves to `x ≈ −4` — outside
  the frame entirely, which phase 2 will hang muzzle flashes off.
- **The key changes material.** Everywhere upright it is `C.keyb`, the dimmed bronze
  (`soldier.js:47`); in `paintDown` it is `C.brass` (`soldier.js:414`). The same object
  in two palettes. The intent is understandable but a viewer reads it as a different
  object.
- `collapse4` → `collapse5` is a 1 px settle on three parts, held against a 600-tick
  final frame. For the last beat of a death that is very thin.

**What I would do.** Replace `collapse3` with a pose where he is genuinely folded —
and let the hat leave his head *to the right*, in front of him, in two frames, so
`collapse4`'s position is where it was going. Pull the flat rifle in 5 px so it fits
the frame.

### 10. The rifle is the brightest long element on the character.

`soldier.js:115-139`.

The barrel is `C.steel` at 2 px thick. Its top row is almost entirely rim-lit,
because there is nothing above it — I read `run1` rows 38–41 and the barrel is
`#adaeb1` (luma 173) over `#262c37`. **It is the third-brightest material on him,
behind only his face and the brass highlights, and it is about 17 px long.** At idle
it stands vertically from roughly row 21 to row 51 — a thirty-row bright grey
stroke, three quarters of his height, cutting the composition in half. Against the game's purple
wall it is the highest-contrast edge in the frame, and it is the least important
thing in it.

Three smaller faults in the same drawing:

- **The front sight floats.** `soldier.js:135`: `at(15, -2)` on a 2 px barrel puts the
  sight clear of the barrel's top edge on its own row. At `run1` row 38 the pixels
  read `…#8d8e91` at x50, **gap at x51–52**, `#d7d7d7` at x53. A detached white speck
  above the barrel.
- **The bolt handle** (`soldier.js:128-129`) is a 2×2 of `steel.lit` at the same −2
  offset — another bright blob mid-rifle. At game size it reads as damage.
- **The butt goes through the floor.** In every idle frame the rifle is at `ang 78`
  with its butt at `y ≈ 49`; after `seg`'s rounding and 4 px brush the wood occupies
  **rows 50 and 51**, with the contour at 52. His soles end at row 49, which is the
  bottom of the hitbox. So **the rifle butt sits two pixels below the ground he is
  standing on.** It is the only pose where the art extends below the collision box
  downwards, and in the game it buries itself in the floor tile.

**What I would do.** Drop the steel ramp two steps for the barrel so it sits below
the tunic in value; exclude the barrel from the rim pass or let it take a one-step
rim only. Bring the sight and bolt offsets to −1 so they touch the barrel. Raise the
idle gun by 2 px.

### 11. Clip transitions reset to frame zero, so the legs snap.

`pose.js:321-328` (`Anim.set` sets `this.i = 0; this.t = 0`), `game.js:679`.

`runAim1..8` are built from `run1..8` and share their leg tables
(`soldier.js:580-587`) — which is a genuinely good idea. But the moment the player
fires while running, `s.anim.set('runShoot')` restarts the clip at frame 1, so the
legs jump from wherever they were to the contact pose. Same again when `fire`
expires 0.2 s later and it goes back to `run`. **Every burst of fire while moving
costs two leg pops**, in what is the game's most common action.

**What I would do.** Give `Anim.set` an option to carry `i` and `t` across when the
two clips have the same frame count — one line, and it is exactly the case these two
clips were designed for.

### 12. He reads as a nutcracker. The "tin" is in the comments more than on screen.

The code talks at length about enamel over stamped metal, bare steel at the knees
and elbows and hem, paint chipped off a toy that has been handled. On the rendered
sprite that story is:

- a 3×1 bar of `steel.shade` at the hem (`soldier.js:302`)
- one `steel.body` pixel on the ribs (`soldier.js:303`)
- two pixels per knee (`soldier.js:219-221`)

**Eight pixels out of 778 — one percent.** At game size, none of them is visible. The
coat is drawn as sheared rows with a flared hem and the limbs as soft-cornered tubes,
so the material read is cloth over wood. He is a handsome *nutcracker*; he is not
yet obviously *tin*.

The clockwork fares a little better — the key is unmistakable, and the escapement
window (`soldier.js:184-191`) is a nice idea — but the window is 4×4, sits under the
cross belt and behind the near arm in most poses, and at 1× it is a gold dot
indistinguishable from a button.

**What I would do.** Pick two or three tin cues big enough to survive 1×: a stamped
seam line down the centre of the tunic, a hard specular on the shoulder that stays
put as he moves (tin has a mirror in it, cloth does not), and chipping that is 2–3 px
clusters at the hem corners and elbow rather than single pixels. Move the escapement
out from under the belt or make it 5×5 with a brighter rim.

### 13. The coat is a bell over a column.

Measured on `idle1`: at the hem row the tunic spans **22 px** (`BOX.w` + the 2 px
flare each side, `soldier.js:263`); the two legs below it span **13 px**, and the
width drops from 22 to 13 in a single row. The hem row itself is painted flat
`red.dark` across its whole width. The result is a hard horizontal shelf with a
right-angled step at each end, over an undifferentiated blue column — the "skirt"
read that persists at every zoom.

**What I would do.** Make the flare asymmetric and raggy — one pixel of flare on the
back, two at the front, and break the hem's bottom row so it is not a single flat
dark line. Also give the hem a per-pose lag so the coat trails the body instead of
being welded to it; at the moment `flare` is a constant and the coat never moves
independently of the torso in any pose, which is a missed piece of
follow-through on a character whose only soft material is his coat and his plume.

### 14. The key dominates, and its silhouette pulses.

`soldier.js:159-177`.

The bow is drawn flat-on when `open ≈ 1` and edge-on when `open ≈ 0`, with
`open = |cos(turn · 2π)|`. Across the idle, `key = i/8`, so `open` goes
`1, .71, 0, .71, 1, .71, 0, .71` — and the drawn ring width goes with it. Measured on
the baked frames, the left edge of the silhouette (`x0`) across idle1–idle8 is:

`7, 9, 12, 9, 7, 9, 12, 9`

**A 5 px pulse on his left edge, twice per idle loop**, on a character whose hitbox
is 18 px wide. The whole figure's bounding width swings between 36 and 42 px for the
same reason. Physically the key *is* turning, so it is not wrong — but it means the
single largest movement in his idle is a piece of hardware on his back, and the eye
goes there instead of to him.

The brightness is a separate matter. The comment at `soldier.js:45-47` says the key
is deliberately dimmed so it does not shout — but the rim pass undoes most of that.
`keyb.body` is `#775815` (luma 92); on an edge it is lifted to `#a0844c` (luma 134),
and at 476 px `#a0844c` is the third most common of the 35 colours the rim pass
invents across the sheet. The ring
is a closed gold loop on open background, so almost all of it is edge. Against the
game's wall it reads as bright gold, not as dim bronze in shade.

**What I would do.** Clamp the ring's minimum width so the silhouette never swings
more than 2 px, and let the *turn* read from the highlight moving round the bow
rather than from the outline changing shape. Exempt `keyb` from the rim pass.

### 15. Jump and fall are the idle, translated.

`soldier.js:524-539`. `rise1`: `legF {kx:4, ky:2, fx:2, lift:7}` with `squash: −2` puts
the knee at `(34, 38)` and the ankle at `(32, 39)` — **the ankle is one row below the
knee**. The leg is essentially straight, pointing down and slightly forward. `rise2`,
`fall1` and `fall2` are the same shape with a couple of pixels of variation. On the
contact sheet all four read as "standing with the feet apart", and against each other
they are near-indistinguishable at 1×.

Air poses are where a platformer character sells its weight, and these four are the
weakest in the set. `rise1` should be a hard tuck — knees up, heels under him, the
coat and plume streaming down. `fall2` should be a reach — the leading leg extended
for the floor, the arms up.

### 16. Smaller things, in passing

- **His hands are painted in the face ramp.** Defensible for a toy, but at 1× a hand
  held near the chest reads as a second head-coloured blob.
- **The epaulette** (`soldier.js:279-280`) is 5 px of `brass.light` plus a `brass.body`
  fringe pixel, and it is the brightest cluster on the torso after the buckle. It
  reads as a flame at small size.
- **The far-side arm and leg are the same lightness as the near-side's base**, per #3,
  which is why the back arm disappears into the tunic in every braced pose.
- **`soldier.html` previews him on the wrong background.** The showcase stage is
  `#171a23` (luma 26) with a floor at `#1d212c` (luma 33). The game's wall runs
  `#2d3550` → `#4a4360` (luma 54–72) and the floor is `#b4784a` (luma 133). So the
  showcase shows him on a background **half** the game's brightness and a floor
  **four times** darker. That is almost certainly why nobody caught that his trousers
  (`#3d548c`, luma 83.5) are only **11 luma** from the bottom of the game's wall —
  against the showcase they are 57 apart and look fine. **Put the game's actual room
  behind the showcase stage.** It is the cheapest fix in this document and it would
  have caught several of the problems above.

---

## The pose system itself

I would keep it. The architecture is right and most of it will serve ten characters
without complaint:

- **Baking every pose once into an atlas** and reducing a frame to one `drawImage` is
  correct, and the discipline of never drawing with canvas calls per frame is worth
  keeping.
- **Mirroring the baked pixels for the left facing** rather than painting twice means
  the two directions cannot drift. Good.
- **`info.mark()`** — recording the muzzle and cap positions *as they are drawn* — is a
  genuinely nice idea and exactly what phase 2 will need.
- **Tick-based clip holds** with `next` and `loop` are the right vocabulary, and `at()`
  for clip progress is foresight.
- **The split** between character-agnostic (`pose.js`) and character-specific
  (`soldier.js`) is drawn in about the right place.

Three things will fight whoever writes character two:

1. **The joint model.** Free offsets with no length constraint (#2). Every author will
   reproduce the telescoping, and they will not see it until it is on screen. This is
   the one change I would make before starting character two, not after.
2. **`far()`** (#3) is broken as a depth helper — all ten materials collide — and every
   character will inherit it silently.
3. **`limb()`'s** lit-side heuristic (#7) is a function of the limb's slope rather than
   of the light, so it strobes through 45°. Also worth noting: `limb` draws with
   square-brush Bresenham, which on a shallow diagonal gives a ragged 2–3 px band
   rather than a clean tube; the rifle barrel is the visible case.

Smaller: `Paint.round()` only insets the first and last row, so anything taller than
4 px is a slab with nipped corners — a character with a rounder head than this one
will need something better. `Anim` has no phase carry and no concept of two clips
sharing a leg table (#11). And there is no notion of a per-pose offset *in the sheet*
— `blit`'s `dx/dy` is per-call, so a pose that wants to sit one pixel high has to
bake it into its own art.

---

## What genuinely works

Kept short and honest.

- **The silhouette.** Shako, plume and the key make a shape nobody else will have.
  At 1× against the game's wall you know who that is immediately.
- **The cross belt.** Running it over the far shoulder down to the near hip was the
  right call — it is two pale pixels and it does more for "uniform" than anything
  else on the chest.
- **The palette.** The red/navy/brass triad is genuinely good, and the trousers being
  a step lighter than the cap was the right compromise even though it is still a step
  short (#16).
- **The decision to light from the front.** Unconventional and correct for a character
  whose face has to read at 40 px, and the mirroring keeps it honest.
- **The run's vertical shape.** The hip travel is a real run: `squash` goes
  `+1, +3, 0, −2` through contact/down/pass/up, and the top of his head moves
  `8, 10, 6, 4` — lowest just after contact, highest at the push-off. That is the
  correct ordering and it is doing something. The problem is everything around it,
  not this.
- **The flat poses** (`collapse4`/`5`). Laying him out boots-to-hat left-to-right was
  the right instinct — they are the most readable drawings in the set, and the key
  standing up in the air with everything stopped is the one image in the whole sheet
  that tells a story.
- **Uneven frame holds.** `4,3,4,3` on the run and `13,11,12,13…` on the idle is the
  right instinct even though the run's version has the side-effect noted in #1.
- **The pose/clip/sheet separation**, as above.

### IP

Clean, and not marginally so. A red-coated figure in a navy shako with a red plume,
a white cross belt and a brass key between the shoulder blades sits squarely in the
Andersen/Hoffmann toy-soldier tradition, which is public domain and is the lineage
the brief asks for. There are no green plastic army men, no flat bases, no humans, no
"toys come alive when people leave", and nothing of SNK's. The one thing I would keep
an eye on is the enemy redesign in a later phase: the thing that would make this
dangerous is not the hero, it is a squad of flat-based figures standing next to him.

---

## Is this good enough to close phase 1?

**No. It needs one more pass — but one, not three.** The character is right; the rig
underneath it is not, and the faults are concentrated enough that a focused pass will
clear most of this document.

Three things that pass should fix, in order:

1. **Conserve bone length, and make the stride carry him.** Give `pose.js` fixed
   segment lengths and angle-driven (or IK-solved) joints, then rebuild the run with
   the stride widened to ±11 and the holds cut to 2 ticks. That is problems #1 and #2,
   and between them they are most of the "lacks life" note. It is also the change that
   has to land before character two starts, because every later character inherits the
   joint model.

2. **Make the lower half read.** Fix `far()` so the far side is two steps darker
   (#3), fix `limb()`'s lit-side test so the highlight stops strobing (#7), and open
   the gap at the passing frames. Right now one third of his body is an
   undifferentiated blue mass at the exact moment he is doing the thing the player
   spends most of the game watching.

3. **Redraw the face.** One eye, a gap between brow and eye, a thinner moustache with
   a mouth row under it, the cheek on the near side only, the nose below the eye
   (#4). This is maybe twenty pixels of work and it changes what the character *is* —
   at the moment he scowls.

If there is room for a fourth, it is putting the game's own room behind
`soldier.html` (#16) before any of the above, so the pass is judged against what the
player will actually see. Everything else in this document — the button popping, the
rifle butt in the floor, the clipped barrel, the hat teleport, the clip-phase snap —
is a short list of individually cheap fixes that can ride along with that pass.

I would not call this phase 1 complete, but I would not be discouraged either. The
hard, unglamorous part — the atlas, the mirroring, the marks, the clip model — is
built and it is built well. What is left is a rig fix and a redraw of about thirty
pixels, and the character will be worth the nine that follow it.
