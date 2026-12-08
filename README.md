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

## The files

| File | What it is |
|---|---|
| `game.js` | The whole game: level parsing, physics, enemies, art, sound, HUD |
| `pose.js` | The pose system: bakes a character's poses into an offscreen atlas, blits them, plays named clips. Character-agnostic — the other nine use it too |
| `soldier.js` | The tin soldier: his palette, his rig, his 21 poses and 9 clips |
| `soldier.html` | The showcase. Open it to watch him on his own, with a contact sheet of every frame |
| `index.html`, `style.css` | The page, the HUD, the touch pads, the splash |
| `build-level.js` | Builds the level map from a short description — **and refuses to emit one that breaks the design rules** |
| `test-game.js` | The gameplay tests — the simulation. Run in the browser console (see below) |
| `test-soldier.js` | The pose-system tests — the drawing layer. Same way |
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

Everything the player character is drawn from lives in `pose.js` and
`soldier.js`. A character is a **rig** — a handful of numbers per pose saying
where the hips, knees, shoulders, head, cap, rifle and wind-up key are — plus
one paint function that reads the rig, plus a table of **clips** naming poses
and how many 60ths of a second to hold each.

Every pose is painted once into an offscreen atlas when the page loads, so a
frame of him costs **one `drawImage`**. Nothing is redrawn with canvas calls
per frame. Facing left is the mirror of the pixels already baked, never a
second painting, so the two directions cannot drift apart.

`drawPlayer()` in `game.js` only chooses a clip, from the state `update()`
already keeps. The simulation knows nothing about animation.

To look at him:

```
soldier.html
```

Pick a clip, step through it a frame at a time, flip him, magnify him, or read
the contact sheet at the bottom for every frame at once.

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

Two of its checks are counter-examples for bugs that were really there:
`onGround` is **not** a steady signal — standing on flat ground it alternates
true/false every frame, which flickered him between standing and falling — and
`reset()` puts `stats.shots` back to 0, so a shot counter that only ever moved
up sat above it for good and the firing poses never played again.
