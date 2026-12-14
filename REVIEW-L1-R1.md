# Review of level 1, round 1 (stage D part 1, and the chair's front leg)

Reviewer: an independent game designer, new session, 2026-12-14.
Lens: a new player, on a desktop viewport and on a 740 × 360 touch phone.

**How it was judged.** The dev server's preview pane was hidden for this
session, so `requestAnimationFrame` ran at about a fifth of real time. Three
seconds of real time with → held moved him 123 px, not 570. Any real-time
feel judgement would be wrong, so there is none in this report. Everything
below was judged one of four ways:

- real key presses and clicks in the pane, for the pause and splash;
- frames stepped with `update(1/60)`;
- pixels read off the canvas;
- the code.

**One process slip, disclosed.** While reading `CHALLENGE-PLAN.md` stage D, I
printed past the bullets and gate, and saw the builder's "Stage D, part 1"
paragraph. Nothing below depends on it: every finding was measured, or read
in the code, before or apart from it. Its claim that the faces' tops are at
y 306, against a floor line at 300, I re-measured myself.

## Suites

I ran all twelve in the page, one at a time. **All green, 325 of 325.**

| Suite | Passed |
|---|---|
| teach | 6/6 |
| desk | 23/23 |
| challenge | 27/27 |
| game | 74/74 |
| room | 6/6 |
| feel | 37/37 |
| soldier | 38/38 |
| rusty | 21/21 |
| mouse | 19/19 |
| rescue | 13/13 |
| jack | 23/23 |
| audio | 38/38 |

## First impressions (cold, before code)

- **Desktop splash.** It reads at a glance: `← →` move, `SPACE` jump and
  climb, `J` fire, drawn as keycaps. It does not say how to pause. It does
  not say that A/D, W/↑, and Z/Shift also work, which is fine.
- **Touch splash.** The same three controls, as the pad faces, in the pads'
  own colours. "Tap to start". That is clear, and better than a bare title.
- **Touch, in play.** The pads now sit as a low strip under the floor line.
  For the first time on this phone the soldier and the toys walk on a floor
  that nothing covers. This is the most visible improvement of the round.
- **First toy.** Walking right from the start, he stops at the low block at
  x 422. 2.93 s after starting, "PRESS J TO FIRE" appears. I knew what to do.
  On touch, the same prompt reads "PRESS ● TO FIRE", matching the red-ringed
  pad.
- **What looked wrong.** Two things:
  - the pause icon still shows two bars while the game is paused, with a
    yellow focus ring left on it;
  - on the desk, a pale-capped green strip under the chair seat, which I
    could not place at first (finding 4).

## Findings

### 1. Should-fix: Enter does not resume after a mouse click on the pause button (*real-time preview, real keys*)

How it fails:

1. Click the new pause button with the mouse.
2. Press Enter, the most natural "go on" key besides Space.

The game stays paused. The overlay says "press any key to go on".

Measured with real key events: `paused` was true after the click and still
true after Enter. Space does resume.

Why it happens:

- The clicked button keeps focus.
- On keydown, the pause listener unpauses.
- Enter is not in `KEYMAP`, so nothing calls `preventDefault`. The browser
  then activates the focused button, and its `click` handler pauses again.

The sound button already has the same trap. Pressing Enter after muting
toggles the sound.

A player would meet this in one run if they use the button and then Enter:
the overlay's promise is broken. A fix that does not add a mechanic is to
blur the button after its click, or to swallow every key while paused.

### 2. Should-fix: on touch, the tap that resumes also acts (*stepped frames*)

How it fails:

1. Pause.
2. Press the ▲ pad with a pointer event.
3. Step one frame.

The game is unpaused, `keys.jump` is true, and he leaves the ground at
`vy` −405.

The keyboard path clears every key on the keypress that resumes, so a key
"goes on" and does nothing else. The pad path does not: `pointerdown` on a
pad sets its key, then bubbles to the window listener, which unpauses and
leaves the key down.

Why it matters: the game pauses itself when a phone notification takes
focus. The player returns mid-climb, the overlay says "tap to go on", and
the thumb is already resting on a pad:

- if it is ▲, he jumps;
- if it is ◀ or ▶, he walks, off the desk edge if that is where he stood.

The keyboard was made safe against exactly this; the touch screen is where
it happens most.

### 3. Nit: the pause button's icon does not change, and a toppling corpse keeps toppling while paused (*real-time preview; code*)

- The button shows ❚❚ in both states. On a phone, after tapping it, nothing
  on the button says "tap me to go on".
- `afterDraw` still runs while paused, with `held` false, so corpse `tilt`
  keeps counting down. A toy shot just before the pause finishes falling
  under the PAUSED overlay. This is cosmetic.

### 4. Nit: the chair's front leg as desk panel reads as a step bolted on, not as the pedestal (*pixels read off the canvas; opinion*)

**Rule 7 at the rung's far end is fixed.** Col 136, from the rung to the
seat, is now flat green, the pedestal's own colour (`#8ea896`). Nothing
there is drawn like the climbable back leg. The desk suite passes,
including its hint and "told" checks.

What reads oddly is the strip's top. Measured on the canvas, column x 439:

- the seat underside ends at world y ≈ −32;
- under it, 7 px of back wall shows through;
- then the strip has its own pale cap, `#bcd0bf` and `#a9c0ae`, from
  y ≈ −25 to −17, with a dark seam under it at about −4;
- its left edge has a 2 px lit line `#a9c0ae` all the way down.

The pedestal's main body has no such cap at that height. It runs on up to
the desk top. The pedestal is therefore drawn one tile wider between rung
and seat than below the rung, where the chair's wooden front leg still
stands. It reads as a small ledge or side panel at its own depth, sitting
under the seat.

The chair, for its part, now has a front leg that stops at the rung, so its
seat's right end rests on the desk.

Nothing here invites a climb, and the room's rules hold. It looks
unfinished rather than wrong. This is Fahad's call, not a fix list item.

### 5. Nit: hints name only J for fire (*code*)

"PRESS J TO FIRE" and "LET GO OF J TO REWIND" are right for the default
key. A player firing with Z or Shift is told about a key they are not
using. "The device's words" is met. "The key under the player's hand" is
not, quite.

The cushion hint always says "TAP → →", whatever way he faces. This was
true before the round.

### 6. Nit: the touch pads' gap is 8 px (*measured*)

At 740 × 360, the button hit areas are:

| Pad | x range |
|---|---|
| ◀ | 6–90 |
| ▶ | 98–182 |
| ● | 542–626 |
| ▲ | 634–734 |

The gap between ● and ▲ was 14 px before. A thumb rolling from fire to
jump has less room. I did not observe a mis-press; this is only the
geometry.

### 7. Nit: the splash does not mention pause (*real-time preview*)

P and Esc pause, and the button's tooltip says "Pause (P)", but a keyboard
player learns pause only by accident. A fourth item on the splash would add
no mechanic.

## What earns praise

- **The pads clear of the floor.** At 740 × 360 the floor line is at y 300
  and the highest face top at 306. At 844 × 390 they are 325 and 331. The
  faces sit only in the floor's boards and the letterbox. The 84 × 120
  invisible hit areas keep them easy to press.
  - Measured on the live page, and also by the teach suite.
  - The camera's 0.3 anchor keeps him clear of the left hit areas.
- **The first-shot prompt.** It is shown once, after 1.5 s in range, and
  never again once a shot is fired. In my run it came at 2.93 s, before any
  damage was taken. It fills a real hole without nagging.
- **Pause on blur releases held keys.** It does: the teach suite checks
  this. This fixes a real "walked off the desk by himself" bug.
- **Every hint follows the last input device.** No ▲ is left in a keyboard
  hint (grep over every `say(`), and the hint box widens to its words.

## Hard rules

None is broken by this round.

- **Content:** no new characters or props.
- **The desk:** it holds no frame, screen, writing or poster.
- **The look:** RUN is still 190, no new enemies, and the pixel art has not
  changed.
- **One depth per object:** the strip is the desk's, and is drawn as desk.
- **Climbable:** nothing new looks climbable; the fix removes a false leg.
- **Bullet colour:** the only new moving thing is UI, and it is not
  bullet-coloured.

## Ideas for Fahad (not for fixing this round)

- Show a play triangle on the pause button while paused.
- On the PAUSED overlay, show the three controls again, as on the splash,
  for a player who comes back after a while.
- Whether the chair should be drawn complete in front of the desk, its front
  leg whole to the seat, with the seat's right end and the pedestal strip
  behind it. That would be a redraw at the same resolution, and a
  depth-order decision, so it is his.

## Verdict

**Round 1 passes, with two should-fixes for round 2.** The round does what
stage D part 1 asked:

- the controls are taught in the device's own words;
- the first shot is asked for;
- the pads finally leave the floor alone;
- the false chair leg is gone;
- all 325 checks pass.

The two should-fixes are both in the new pause:

- **Enter re-pauses** after the pause button is clicked (finding 1).
- **A resuming tap acts** on touch (finding 2).

Both make the pause screen's own words untrue, and the second can drop him
off the desk on a phone. Neither is a blocker: nothing traps the player,
and the round could ship as it stands.
