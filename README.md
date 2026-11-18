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
| `index.html`, `style.css` | The page, the HUD, the touch pads, the splash |
| `build-level.js` | Builds the level map from a short description — **and refuses to emit one that breaks the design rules** |
| `test-game.js` | The gameplay tests. Run in the browser console (see below) |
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

## Running the tests

Serve the folder, open it, and in the browser console:

```js
eval(await (await fetch('test-game.js?x=' + Date.now())).text()); runTests()
```

It mutes the audio, drives `update(1/60)` by hand — deterministic, and it works
even when the tab is hidden — and returns `{passed, of, failures, lines}`. Among
them are bots that must finish the level while holding every button down, while
never firing a shot, and without dying.
