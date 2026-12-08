# Toy Soldiers

A wind-up tin soldier fights his way across a bedroom floor. Run-and-gun, in the
spirit of Metal Slug but with its own world and its own look. Plain HTML, CSS and
JavaScript on a canvas — no engine, no libraries, every piece of art drawn in code.

One level so far: **The Bedroom Floor**.

## Playing it

Open `index.html`, or serve the folder (`npx serve -l 8082 .`) and visit it.

| Do | Keyboard | Phone |
|---|---|---|
| Run | A / D, or arrow keys | ◀ ▶ stacked on the left |
| Jump | Space, W, ↑ — hold to keep hopping | ▲ on the right |
| Fire | J, Z, left Shift — hold it down | ● on the right |
| Play again | R, on the clear screen | the button |

Firing aims itself: hold the button and the gun points at the nearest toy ahead of
you that it has a clear line to, including diagonally up at shelves.

## The world, and what it must never be

The hero is a **wind-up tin** soldier — clockwork, keys and levers. The enemies are
rusted clockwork toys. There are no humans anywhere, and the premise is *not* that
toys come alive when people leave.

That is deliberate. This game must not resemble Metal Slug (SNK) or Toy Story
(Pixar). In particular, never add: green plastic army men with flat bases, a
cowboy doll, a spaceman, a piggy bank, a slinky dog, a potato-head, little green
aliens, a destructive child next door, or any Metal Slug character, vehicle or
name. The soldier wears red rather than green for the same reason, and the toy you
rescue is a wound-down toy you re-wind, not a tied-up prisoner.

**And he must never read as a Nazi German soldier or an SS officer.** Not the
uniform, not the cap, not the insignia, not a silhouette that could be mistaken
for one. He is in the Andersen and Hoffmann toy-soldier line and nowhere else:
a red coat, a navy shako with a red plume, a white cross belt, brass buttons
and short boots. Nothing on him is field grey or black; he has no peaked
service cap and no steel helmet, no death's head, no eagle, no runes, no
armband, no collar tabs and no jackboots.

**His cap carries no badge at all**, and that is a decision rather than an
omission. Any plate, bird, wreath, monogram or device on a military cap is a
shape the viewer supplies the meaning for, so the safest cap is one with
nothing on it but its band. It had a brass plate, then a cogwheel meant to say
"clockwork" — and reading the baked atlas rather than the source showed the
plume painted over the top of the cogwheel and left a bar with a stub, while
the intended shape was a small gold cross: *more* abstract than what it
replaced. **Verify the pixels, not the intent.** The clockwork is said on his
chest instead, by the escapement window, which is visibly a window with a
moving part and cannot be read as an emblem. If that window ever simplifies
into a plain plate on his breast it moves into the same category as the badge
and the same rule applies to it.

The same rule binds the nine characters that follow and the enemies especially:
a squad of flat-based figures or a ranked, uniformed mass is exactly how a game
like this stumbles into territory it has no business in. One more thing belongs
here, because it is easy to arrive at by accident: his run cycle currently has
**no airborne frame** — it is a march. A single toy marching is a toy. Several
identical uniformed figures marching in step is the composition above. Decide
the later characters' gait on purpose, before character two.

## The files

| File | What it is |
|---|---|
| `game.js` | The whole game: level parsing, physics, enemies, art, sound, HUD |
| `pose.js` | The pose system: bakes a character's poses into an offscreen atlas, blits them, plays named clips. Character-agnostic — the other nine use it too |
| `soldier.js` | The tin soldier: his palette, his rig, his 70 poses and 12 clips |
| `fx.js` | The feel layer: debris, dust, sparks, hit-stop, screen shake. Character-agnostic, like `pose.js` — it draws small rectangles and knows nothing about this game |
| `soldier.html` | The showcase. Open it to watch him on his own, with a contact sheet of every frame |
| `index.html`, `style.css` | The page, the HUD, the touch pads, the splash |
| `build-level.js` | Builds the level map from a short description — **and refuses to emit one that breaks the design rules** |
| `test-game.js` | The gameplay tests — the simulation. Run in the browser console (see below) |
| `test-soldier.js` | The pose-system tests — the drawing layer. Same way |
| `test-feel.js` | The phase 2 tests — debris, hit-stop, shake, camera lead. Same way |
| `package.json` | `npm test` checks the map in `game.js` still matches the generator |

## Changing the level

Edit the description at the top of `build-level.js` — gaps, shelves, blocks,
tacks and the list of things — then run it:

```
node build-level.js
```

It prints the map ready to paste into the `LEVEL.map` array in `game.js`, and it
**exits with an error instead if the level breaks a rule**. The rules it enforces:

- nothing floating, and nothing sharing a tile with anything else
- the jump arc: a jump clears about 62px, so two tiles is the safe climb, checked
  for every column of a shelf rather than the shelf as a whole
- gaps no wider than three tiles, with headroom above them to jump through
- hazards kept clear of gaps, and raised ground kept well back from them
- no enemy patrol within twelve tiles of the spawn
- a checkpoint before every gap, and no long stretch without one
- every enemy with room to walk
- a flood fill proving the exit, every checkpoint, every key and the wound-down
  toy can be reached from the start — walls included

After pasting, confirm the two agree:

```
npm test            # node build-level.js --check
```

The jump constants are read out of `game.js`, so changing `JUMP` or `GRAV` there
re-checks the whole level against the new arc rather than silently going stale.

## The soldier

**Signed off on 2026-12-08**, after six independent reviews. The look, the
resolution and the pose system below are settled — the nine characters still
to come are drawn to this standard, in this system, at this size.

Everything the player character is drawn from lives in `pose.js` and
`soldier.js`. A character is a **rig** — a handful of numbers per pose saying
where the hips, feet, shoulders, hands, head, cap, rifle and wind-up key are —
plus one paint function that reads the rig, plus a table of **clips** naming
poses and how many 60ths of a second to hold each.

**A pose says where the foot goes, never where the knee goes.** Bone lengths
are fixed per character (`THIGH`, `SHIN`, `UPPER`, `FORE` in
`soldier.js`) and `Pose.joint` — two-bone IK — puts the knee and the elbow
where a limb of those bones would have to put them. Before that existed, a pose
gave the knee and the ankle as separate free offsets and nothing checked they
still added up to a leg: the same shin measured five pixels in one frame of the
run and one pixel two frames later, and the deepest landing pose had the knee
below the ankle on both legs. The eye is very good at bone length, and when it
changes the read is rubber rather than force. If a target is out of reach the
limb straightens and stops; it never stretches. There is a test that walks all
eighty legs and fails if any pose asks for more leg than he has.

**An arm cannot be fixed the same way, because the hand is not free.** A foot
that is out of reach can simply be moved; a hand is pinned to the rifle grip,
and moving it lets go of the gun. So for a while the arms had the bones and
not the promise: a third of them asked for a hand further off than
`UPPER + FORE` reaches, and the forearm quietly stretched to carry the
difference — ten pixels of forearm on a seven-pixel bone, in the idle, which
is the pose he spends most of his life in. `Pose.reach` fixes it by moving the
**shoulder**, which is what a shoulder girdle does when you reach past your
arm's length, up to two pixels on a torso eighteen wide. Only what the roll
cannot absorb clamps the hand, and the test fails on a single clamped pixel,
so the clamp is a floor rather than a crutch. The worst roll in the sheet is
1.44 px of the 2 available and nothing clamps.

Every pose is painted once into an offscreen atlas when the page loads, so a
frame of him costs **one `drawImage`**. Nothing is redrawn with canvas calls
per frame. Facing left is the mirror of the pixels already baked, never a
second painting, so the two directions cannot drift apart.

`drawPlayer()` in `game.js` only chooses a clip, from the state `update()`
already keeps. The simulation knows nothing about animation.

**His size is decided in `soldier.js`, not in `game.js`.** `reset()` reads
`Soldier.box`, so there is one copy of it and the art owns it. He is an 18×40
hitbox — two tiles tall — painted inside a 64×56 frame that the rifle, the
plume, the key and a long stride all reach outside of. Before he grew, the
level was measured: the tightest headroom above anywhere he can stand is eight
tiles and there are no corridors at all, so the new size needed no change to
the map. If he ever grows again, measure it again first.

The light comes from above and in **front** of him, not from the top left.
Top left is the usual pixel-art convention and it puts a character's face and
chest in shadow; the face is the thing that has to read. It also leaves the
wind-up key, which lives between his shoulder blades, in the shade where it
belongs instead of competing with him. The light mirrors with him.

Which edge of a limb is the lit one is a property of the ROOM, not of the
limb. `Paint.limb` takes it from the limb's normal against a fixed light
vector. The old test — more vertical than horizontal — flipped at exactly 45°,
and a running thigh swings through 45° five times in an eight-frame loop, so
the highlight strobed between the top edge and the front edge on the largest
moving shape on him.

Two things are applied to every pose automatically, from the finished pixels,
because every pose needs them and no pose should have to remember: a rim of
lamplight along his top and front edges, and a dark contour under the rest.
That is `edge` in the sheet definition and `edgePass` in `pose.js`.

**The rim steps a pixel one place up its own ramp.** It used to lerp 30%
toward a lamp colour, which lifts a dark material far harder than a bright one
— his matte boot gained 69 luma where his enamel gained 14, so the darkest part
of him wore a pale grey fringe that read as an outline — and it manufactured 35
colours belonging to no ramp across 30% of the painted atlas, which made the
five-steps-per-material discipline a claim the output did not keep. Stepping up
the ramp gives the same separation, dark things stop glowing, and the palette
stays closed: there is a test that fails if a single baked pixel is a colour
this file did not declare. The wind-up key is deliberately left out of the map,
because a one-pixel ring is almost all edge and any rim at all turns dim bronze
into bright gold.

`Pose.far` shifts a material **two** steps darker for the far side of the
body, not one. At one step `far(r).light` was exactly `r.body` for all ten
materials, so a far limb's highlight was painted in the near limb's base
colour and the depth cue cancelled itself wherever the two touched.

To look at him:

```
soldier.html
```

Pick a clip, step through it a frame at a time, flip him, magnify him, or read
the contact sheet at the bottom — one block per clip, every frame in order,
with how long the clip runs. Clips wrap at eight frames a line, which keeps
the sheet at 1:1 inside the page and puts the two halves of a sixteen-frame
cycle one above the other.

**The showcase stands him in the game's own room** — the same wallpaper
gradient, the same skirting board, the same floorboards. It used to be a dark
box at half the game's brightness with a floor four times darker, which is how
nobody noticed his trousers sit eleven luma from the bottom of the real wall.
Judge a character against the background he will be seen on, or his darkest
colours will all look fine.

A few things that were learnt drawing him, written down so the next nine do not
have to learn them again:

* **Sleeves are the colour of the coat.** His arms started navy, like the cap
  and the trousers, and a red-coated soldier read as a blue one.
* **A head needs a neck.** Any rig value that lifts the head can open a hole at
  his throat, so the neck is drawn to whatever height the pose leaves. A hat
  cannot have the same treatment, because in the collapse it has to come off —
  so there is a test instead, and only the frame where he is pitching over is
  allowed a gap between the brim and the head.
* **A one-pixel ring is all edge**, so the rim-light pass brightens the whole
  of it. That is what turned the key's bow into a gold hoop the size of his
  head the first time round.
* **A hand goes on the small of the stock**, not on the receiver, or the arm is
  drawn across the middle of the rifle and it reads as two unrelated objects.
* **Generate a cycle, do not type it.** The run is one four-phase stride table
  played twice with the legs swapped, and `runShoot` is built from the run, so
  the halves cannot drift however much the table is fiddled with.
* **A short-legged character gets its ground from cadence, not from stride.**
  His leg is nine pixels of bone and his hip is eight rows above his ankle, so
  a planted foot can only be about six pixels out at the top of the bounce and
  about eight at the bottom of it — and no amount of wanting changes that. The
  old table asked for eight everywhere and the limbs obliged by stretching. The
  honest version covers eleven pixels a step; the ground came from dropping the
  frame holds from 4,3,4,3 to a flat 2, which took the cycle from 28 ticks to
  16 and his feet from 51 px/s to 83 against a run speed of 190. He still
  slips, and he always will: a toy with short legs in a long coat cannot stride
  like a sprinter, and `RUN` is a settled control. The beat the uneven holds
  used to give the cycle comes from the hips now, which is where a run's beat
  belongs anyway.
* **Decide the gait; do not let it fall out of something else.** Buying that
  ground out of contact time left a foot on the floor in all eight frames,
  which is a march, under a clip still called `run` — a real change of gait
  that nobody had chosen. Two frames are airborne again, and the arithmetic
  says it is not a trade: he covers twenty-five pixels of ground a step and his
  foot covers eleven, so a planted foot is always visibly sliding and the only
  frames that do not slide are the ones touching nothing. Four planted frames
  meant sliding transitions of 1.3, 2.3 and 3.3 pixels; lifting the toe-off
  clear removes the worst of them and lets the pass frame take its ground, and
  the two that remain are 1.3 and 0.3. The flight frame also gives back the
  bounce the shorter stride had cost, because that is the one frame where a
  negative squash makes sense. **And nothing that comes after him inherits
  this table without deciding again.** A shared no-flight cycle is exactly how
  a game like this ends up with a uniformed mass moving in step, which is the
  one composition this project has written rules against. Nothing marches, and
  nothing marches in formation with anything else.
* **Equal length is not equal cadence.** `Anim.set` can carry a clip's phase
  into the next clip so that firing on the move does not snap the legs back to
  frame one. The first version of that guard compared frame COUNTS — and the
  idle is also sixteen frames, at six ticks a frame against the run's one, so
  starting to run carried the idle's phase in and then burned the surplus off
  on the first tick, jumping up to six frames of the cycle at once.
  A clip now has to declare a named `phase` and match hold for hold. With ten
  characters coming, a proxy that happens to be true today is not a guard.
* **A condition can quietly become a constant.** `capY: squash > 0 ? 1 : 0` and
  `capX: squash < -1 ? -1 : 0` were written against an older stride table.
  When the squash values changed under them both conditions became true in
  every frame, so the shako stopped reacting to the stride at all and two
  passes went by without anyone noticing. `capY` is a column in the table now
  and there is a test that fails if a run channel takes the same value in all
  eight frames.
* **Anchor detail to the landmark that moves with the body.** The buttons were
  counted down from the collar with the loop's bound set by the torso's height,
  so a fourth pair arrived on his chest for three frames of the idle — 38% of
  the loop — and left again. Counted up from the belt and fixed at three pairs,
  they cannot.
* **A pose can ask for a shape the bones cannot make, and the answer is
  worse than a stretch.** `land1` asked the hips to drop seven rows with the
  back foot five pixels behind them, which puts the hip ONE row above the
  ankle. A nine-pixel leg folded into a one-pixel vertical span has to throw
  its knee about four pixels off the hip-ankle line, and for a foot that is
  behind the hip that direction is DOWN: the solver put the knee on row 49,
  below its own ankle, and the five-pixel thigh bar reached row 51 — two rows
  of leg through the floorboards, on the most emphatic frame in the game. The
  solver was right; it was a lunge, and a lunge is what the numbers described.
  Six rows with the feet twelve apart instead of seventeen is still the
  deepest pose in the game. There is a test for it now, and it is scoped by a
  rig flag (`onFeet`) rather than by a rule worked out from the numbers,
  because a pose that is on its way to the ground is allowed a knee on the
  floor and a pose that is standing is not.
* **What a clip carries across is more than the legs.** `Anim`'s phase carry
  was built so that firing on the move would not snap the leg cycle, and it
  does not — but `runAim` inverted the plume's lag for no reason anyone ever
  wrote down and flattened the lean to a constant, so the plume tip jumped
  seven and eight pixels sideways on an eighteen-pixel body at the instant of
  the swap, once going in and once coming out, constantly. The legs were held
  and the head was thrown. It is a uniform one pixel now, measured in the
  baked atlas, and the aiming lean follows the run's own rather than
  replacing it, which also gives the clip the player lives in some horizontal
  life back.
* **A test must measure the thing it is named after.** "A forearm is a
  forearm" compared the UNROUNDED hand against the ROUNDED elbow — a quantity
  nothing draws and nothing promised. It reported 6.44–7.40 while the bar on
  screen ran 5.83–7.28, so the drawing was breaking the test's own rule and
  the test was looking somewhere else. Both ends are rounded now, the way
  `Paint.seg` rounds them, and the tolerance is **derived from the pixel
  grid** — rounding two endpoints can move each by at most √½, so a drawn
  bone may differ from its bone length by up to twice that and no more.
  A threshold taken from the grid is a constraint. A threshold taken from
  today's output is a regression alarm wearing a constraint's name, and the
  next person reads it as the second.
* **Look at the seams, not only at the clips.** Three reviews measured
  landmarks inside clips and across one clip boundary. Nobody measured the
  transitions the state machine actually produces, and the largest
  single-frame move on the whole character was hiding there: his idle holds
  the rifle at ease, almost vertical, every other upright clip carries it
  across him, and there was nothing in between — so the muzzle moved **28.2
  px in one frame**, 44% of the frame width, on the longest object on him,
  every time the player pushed the stick or let go of it. It is a two-frame
  bridge each way now and the worst ground transition is 11 px. The part
  that belongs to the system rather than to the soldier: `Anim` could chain
  **out** of a clip with `next` and had no way to chain **in**, so there was
  nowhere for a transition to live. `set()` takes a `then` now. Every one of
  the nine characters after him will have a rest stance, and every one of
  them would have hit this.
* **Two cues for one event must be the same line of code.** The sprite's
  recoil shove fired on the shot; the recoil *animation* did not, because
  the call that selects the firing clip is deliberately not forced and so is
  a no-op once the clip is already running. An 11-tick clip free-ran against
  a 10-tick fire rate, and the recoil drifted further behind every shot
  until it wrapped — up to a sixth of a second late, in the action the
  player performs most. Both come off the same `if` now.
* **A primitive that cannot be misused is worth more than a rule about it.**
  `Paint` has two families — `plate`, `round` and `limb` take a RAMP, and
  `rect`, `px`, `oval`, `ring`, `tri`, `dither`, `seg`, `disc` and `gleam`
  take a COLOUR STRING — and for a long time nothing at the call site told
  them apart. Hand one the other and nothing threw: assigning an object or
  `undefined` to `ctx.fillStyle` is **silently ignored** by the canvas, the
  previous `fillStyle` stays in force, and the shape comes out in whatever was
  painted just before it. Which is almost always a declared palette colour, so
  the closed-palette test stays green and no check in the repository can see
  it at all. Two calls out of ninety were wrong, both in the collapse: his head
  was painted **brass** and his dropped hand **far steel**, in the two frames
  that hold for 609 ticks — a gold-headed soldier for every death
  screen, through three passes and two reviews. Both primitives throw now. The
  general lesson is the one in the heading: nine more paint functions are
  coming, they will be written by someone who knows the rule, and they will
  slip anyway.
* **A sprite is only honest at 1:1 or at a whole multiple.** The game's canvas
  had no `image-rendering`, so the browser bilinear-filtered every pixel of
  him — 2× on a 1280×720 window, 1.25× on an 800×450 one — while `soldier.html`
  set `pixelated` and showed him crisp. He was being judged sharper than he
  shipped. The showcase had the mirror of the same fault: both its canvases
  were `width: 100%`, so the contact sheet rendered at 0.47× on an 800px
  window and more than half of every sprite's pixels never reached the screen.
  Both are fixed; the sheet scrolls sideways rather than resample.
* **A palette can get deeper without anyone choosing more colours.** Seven
  steps a material, but still five authored: `mid` and `sheen` are the
  midpoints of the pairs either side of them, mixed in `ramp()`. Ten
  materials times five hand-picked colours is already more palette than
  anybody holds in their head; seventy would be a palette nobody could keep
  consistent, and the midpoint is the one value that cannot be wrong. The
  five that were authored keep their exact values, so nothing that was drawn
  before this changed by a pixel.
* **Softness is asked for, not inferred from size.** The first version of
  that change gave the half-tones to any shape big enough to hold them. His
  head is 9x7 and qualified, so it got a two-pixel shadow down one side and
  a banded forehead — on the one surface the palette comment calls flat
  enamel on purpose. `plate`, `round` and `limb` take a `soft` flag now and
  default to off. The shape knows what it is; its bounding box does not.
* **More frames is a sampling change, and it must not become a timing
  change.** The run went from eight frames held two ticks to sixteen held
  one: the same sixteen-tick cycle, the same stride, the same speed, twice
  the sampling. The eight the table describes are kept exactly, at the even
  positions, and the new ones are their midpoints — so the gait that four
  reviews argued over is still the gait, and the slip measured per planted
  transition actually halved, from 0.83px to 0.42px. Blend over front and
  back leg rather than over lead and trail: at the half-cycle those two
  trade places, and a blend in their terms swaps a leg in mid-step.
* **A test that counts to eight by hand expires.** Six run checks and two
  idle ones had the frame count typed into them, so doubling either clip
  failed them for being out of date rather than for being wrong. They ask
  the clip how long it is now. A test should name a property, not a size.
* **Two pixels is not motion.** The escapement window was 16 pixels with one
  of them hopping between two corners of a 2x2 glass — two changed pixels a
  step, where the quietest thing else in the idle changes thirty. It reads
  as a painted-on detail, which is the opposite of the point of putting
  clockwork on the front of a clockwork soldier. 5x5 with a 3x3 glass and a
  two-tooth gear turning 45 degrees a step: four pixels change every time,
  for nine more pixels of chest.
* **A character is its definition, not its atlas.** `Soldier.def` is
  exported, with a `bake()` that makes a sheet from poses you supply. The
  gear test needed two poses differing in one rig channel and no two poses
  in the real atlas differ in only one — so without this the only honest way
  to measure a single channel was not available at all.
* **A test that models the drawing agrees with the drawing, right up until
  the drawing changes.** The check named *the run leaves the ground, and
  comes back to it* resolved the rig table and added a row for pitch,
  because that is what `boot()` did. When the sixteen-frame run started
  handing it half a pixel of lift, the rounding put boots back on the
  boards and the check went on reporting six airborne frames where the
  pixels had two. It passed through the one commit it existed to catch.
  Both floor checks read `getImageData` now: the lowest row he actually
  paints, contour aside.
* **An exclusion in a test is a defect with a note on it.** *No leg is
  drawn through the floor* left the boots out on purpose, with a comment
  explaining that a pitched boot's extra row reads as a toe resting on the
  plank. It did not: it was six poses painting under the floor, the next
  commit quietly made it ten, and the test could not say so because the
  exclusion was written to stop it saying so. The roll happens about the
  end that is on the floor, so it must not make the boot deeper — a pitched
  boot starts a row higher and lands exactly where a flat sole does. The
  rule is the whole of him again: all 66 standing poses stop at row 49.
* **A component that is all edge is all rim light.** The rifle's trigger
  guard hung one column clear of the receiver it should hang from. Three
  pixels — but being detached it had no interior, so the rim pass lifted
  every one of them to `brass.light`, making them the brightest thing on
  him bar the buckle, in the pose he spends most of the game in. The rim
  pass is an amplifier: it finds whatever is floating and makes it glow.
* **Measure the thing, do not read the code for it.** Every defect fixed in the
  fourth and fifth passes was found by someone resolving the rig arithmetic or reading
  `getImageData` off the baked atlas. All of them had survived several
  readings of the source, and most of them are now tests with a number in
  them — shortest shin, off-palette pixel count, silhouette pulse, feet-per-
  second — because a defect you can put a number on is a defect that cannot
  quietly come back.

## Running the tests

Serve the folder, open it, and in the browser console:

```js
eval(await (await fetch('test-game.js?x=' + Date.now())).text()); runTests()
```

It mutes the audio, drives `update(1/60)` by hand — deterministic, and it works
even when the tab is hidden — and returns `{passed, of, failures, lines}`. Among
them are bots that must finish the level while holding every button down, while
never firing a shot, and without dying.

The drawing layer has its own suite, kept apart so the gameplay one stays at 69:

```js
eval(await (await fetch('test-soldier.js?x=' + Date.now())).text()); runArtTests()
```

And the feel layer has a third, for the same reason the second one exists —
its very first check is that hit-stop can never reach the simulation, and a
suite sharing a file with the simulation's own checks could not prove that:

```js
eval(await (await fetch('test-feel.js?x=' + Date.now())).text()); runFeelTests()
```

Three of its checks are counter-examples for bugs that were really there:
`onGround` is **not** a steady signal — standing on flat ground it alternates
true/false every frame, which flickered him between standing and falling;
`reset()` puts `stats.shots` back to 0, so a shot counter that only ever moved
up sat above it for good and the firing poses never played again; and a `capY`
of −1 lifts the shako a pixel clear of his head, which on a hat that size does
not read as a bounce, it reads as the hat coming off.
