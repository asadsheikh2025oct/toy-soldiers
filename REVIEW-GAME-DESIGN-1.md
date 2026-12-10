# Toy Soldiers: game design review 1

*An independent review of the game as a player would pick it up, at HEAD
`8627b79`. It covers the design, not the code. No game file was changed.*

---

## How this was played, and what that means for the findings

- The dev server was started through the preview tool. `serve` landed on a
  free port because 8082 was taken.
- The browser pane was hidden for this session, so `requestAnimationFrame`
  was paused. I tapped through the splash with a real click. After that, every
  frame of play was driven with the game's own `tick(1/60); draw();
  afterDraw()` and with `keys.*` set from script: one frame at a time,
  exactly as the game's own loop runs it. So the numbers below are exact, but
  **I never played in real time with my own hands.** Judgements about how the
  game *feels* come from the tuning numbers, the frame sequence and stills.
  They are not muscle memory. Treat them that way.
- I took screenshots at the default canvas scale, and through a magnifier
  that copies the canvas pixel-for-pixel at 3x to 7x (nearest-neighbour).
- **I did not hear any sound.** Every remark about sound below comes from
  `audio.js` and its call sites in `game.js`.

The full-level runs:

| Run | Inputs | Result |
|---|---|---|
| 1. Naive first steps | Hold right only | Lost 25 wind to the tack at col 8 **28 frames after starting**, then walked into the pit at col 30 |
| 2. Hold right + fire, simple jump rule | Jump when a gap, tack or block is 1-2 tiles ahead | **Cleared in 17.0 s.** 10 of 10 toys, 1 rescued, 1 collapse (the deliberate pit fall in run 1, same session), accuracy 18% |
| 3. Pacifist | Same jump rule, **fire never pressed** | **Cleared in 14.15 s**, 0 collapses, 0 shots, ended on 25 wind |
| 4. Standing still, no shooting, grace off | Placed in front of each enemy type | Rusty soldier: **2 hits in 30 s**. Jack: 4 hits, collapse at 8.3 s. Mouse: 4 hits, collapse at 6.4 s |

Those four lines are most of this review.

---

## The verdict first

**The hero, the kill and the clockwork idea are a real game's worth of craft.
The level around them is not a game yet.** It is a 2,800-pixel corridor that
takes 14 seconds to run. You can finish it without firing a shot and without
dying, and the person who holds fire down the whole way scores worse on the
only skill stat. Seven review rounds have polished the frames of the drawings.
Almost none of that effort has gone into the question a player asks within a
minute: *what am I trying to do, and is it hard?*

---

## Findings, ranked by how much they hurt the player

### 1. There is no challenge, and nothing makes the fight necessary. Severity: critical

**Evidence.**
- Run 3 cleared the level with **zero shots and zero collapses in 14.15 s.**
  The level is 140 tiles × 20 px = 2,800 px. At `RUN = 190` the minimum time is
  about 14.2 s, so the pacifist run was *as fast as the level allows*. The
  enemies cost it nothing but wind, and the three keys gave that back (+50
  each, against 25 per hit).
- Run 2 held fire the whole way and killed all 10 toys. The only damage taken
  was the tack. **No enemy bullet touched the player in the whole run.**
- **The player outranges every enemy.** Enemies see and fire only inside
  `FIRE_RANGE = 200` px horizontally. The player's auto-aim reaches 340 px, and
  a player bullet travels 470 × 1.1 = 517 px. Holding fire kills most toys
  before they are allowed to notice you.
- **The rusty soldier, which is 4 of the 10 enemies, is close to harmless.**
  In run 4 he landed 2 hits in 30 seconds on a player standing in front of him
  and not shooting. His 21-tick wind-up (0.35 s) plus a 165 px/s bullet means
  the bullet takes about 1.2 s to cross his own range.
- **The first enemy dies inside the arrival grace period.** Firing from x=200,
  the first rusty soldier fell 27 frames (0.45 s) after the shooting started.
  `GRACE = 1.5` s stops him seeing you at all in that time. The player's first
  fight is against a target that cannot fight back.
- **Dying costs about two seconds and *heals* you.** `respawn()` sets wind to
  100 at the last checkpoint. There are five checkpoints in a 14-second level,
  one every 2-3 seconds of running. In run 1, falling into the first pit at 75
  wind brought me back at 100. There are no lives and no game over.

**Why it hurts.** A run-and-gun lives on the tension between pushing forward
and staying alive. Here neither choice matters. The gun is decoration on a
running game, and the running game has no failure.

**Suggestions, cheapest first.**
1. **Close the range gap.** Let enemies see and fire at up to about 280-300 px,
   or cap the player's auto-aim at the enemies' range. Do not touch `RUN`.
2. **Make the rusty soldier dangerous at his own range.** Raise the bullet
   speed to about 230-260 px/s, or fire two shots per wind-up, and keep the
   readable 21-tick wind. The telegraph is what makes it fair, so you can
   afford to make the shot itself hurt.
3. **Respawn at the wind you had at the checkpoint**, not at full, and stop a
   fall refilling you. Then a checkpoint is a place you reach, not a heal.
4. **Space the checkpoints out.** Two in this level, not five, until the level
   is long enough to need more.
5. **End the grace period early once the player fires.** It exists so a new
   player can find the buttons, and a player who is shooting has found them.

### 2. The level is 14 seconds long and one beat repeated. Severity: critical

**Evidence.** `build-level.js` describes the whole level:
- four pits, every one exactly 3 tiles wide;
- five tacks, all on open floor;
- shelves 1 or 2 tiles high;
- ten enemies, laid out in roughly the same order in each of the four
  sections between gaps: an enemy, a shelf, a key, a tack, a pit.

**Nothing in the second half asks anything the first 30 seconds did not.**
The difficulty curve is flat by construction: the generator's rules (no gap
over 3 tiles, every hazard kept clear of every jump) exclude any harder beat.
There is no set piece, no pair of enemies covering each other, no
jump-under-fire, and no ending encounter. The exit is a purple rectangle that
you walk into.

**Why it hurts.** After the first pit you have seen the level. A first-time
player will reach the toy box in under a minute and feel the game has not
started.

**Suggestions.**
- Keep `build-level.js` as the safety net, but give it a **"hard beat"
  allowance**: up to N places where the rules may be broken on purpose and
  marked as such. One example is a 3-tile gap with a jack firing across it;
  another is a mouse charging along a shelf you have to be on. The rules are
  right for the *floor* of the curve. They are not a ceiling.
- **Build the last screen as an event.** Before the toy box, two or three
  toys in one space that cover each other: a jack above, a rusty soldier
  below, a mouse to dodge.
- **For Fahad to decide:** the plan holds the game at one level until sound is
  done. That is defensible. But as a player I would trade some of phase 4 for
  making this level twice as long and three times as varied. That change is
  worth more than any single sound.

### 3. The player is never told the controls, the goal or what the HUD means. Severity: major

**Evidence.**
- **The splash says "Tap to start", on a keyboard too, and nothing else.** No
  controls appear anywhere in the game on desktop. A new player has to guess
  that J, Z or Shift fires.
- **The only in-game prompt is "HOLD ▲ TO JUMP"**, after 10 seconds without
  progress or three falls into the same gap. ▲ is the phone button's glyph, so
  on a keyboard it names nothing.
- **The HUD bar has no label or icon.** It is a green-to-yellow bar with "The
  Bedroom Floor" and "rescued 0/1" beside it. A player will read it as health,
  which it is, but the clockwork idea (a wind gauge that keys top up) is
  invisible. In most games a key opens a door. Here three keys sit on the
  floor and nothing says they are fuel.
- **The first hazard arrives before the first lesson.** The tack at col 8 cost
  me 25% of my wind in the first half-second of walking. Nothing about a small
  white cone says "spike" against the floor, and the hit gives no knockback to
  teach "that hurt you".

**What is good here.** The level's opening teaches *some* things wordlessly,
and they work:
- The checkpoint pencil flag turns green when you pass it.
- A closed jack-in-the-box throws sparks off bullets, which teaches "wait for
  it to open" without a word.
- The "OVER YOU GO" helping hand after repeated falls is kind and well judged.

**Suggestions.**
- Put the three controls on the splash, with the glyphs for the device in use:
  keys on desktop, the pad shapes on touch.
- Choose the glyph for the hint by input type ("HOLD SPACE TO JUMP" on a
  keyboard).
- Draw a small brass key at the left end of the wind bar, and make picking up
  a key visibly wind it: the bar fills with a ratchet tick.
- **Move the first tack** to after the first enemy, so the player meets it with
  the spare wind to learn from it.

### 4. The fight is "hold fire". Shooting has no decisions in it. Severity: major

**Evidence.**
- **Auto-aim picks the nearest visible toy** within 340 px, in the facing
  direction, diagonals included. Holding the fire button is always correct.
  The README instructs it: "Fire … hold it down".
- **Yet the clear screen grades accuracy**, and the run that did exactly what
  the README says scored **18%**. The game tells you to spray and then marks
  you down for spraying.
- **The spread gun lasts 10 seconds** (`player.spread = 10`). It comes from
  the level's only rescue at col 41 and runs out around col 95. In run 2 it
  helped kill a 3-hp jack within about half a second of the jack opening. It
  is a nice moment, but it barely changes how you play, and you never feel it
  leave.

**Suggestions.**
- **Drop accuracy from the clear screen**, or count only shots fired while a
  target was in range. Then it measures what the game asks for.
- Give the shot one decision. Pick **one** of these, not all:
  - a short overheat or spring-wind on the gun, so holding fire has a cost;
  - a charged shot when you release, which pays off on the 3-hp jack;
  - enemies that need you to stop and face them, for example a jack's lid that
    only takes damage from the front.
- **Make the spread gun last until you are hit**, as many run-and-guns do,
  rather than for 10 seconds. Then rescuing the rabbit and *keeping* the
  reward is a skill.

### 5. The enemies are better drawn than they are designed. Severity: major

**What earns praise.** Each enemy has a real telegraph, and each telegraph is
honest about time:
- **The rusty soldier** stops and winds for 21 ticks before he fires, and a
  hit during the wind cancels the shot. Shooting the telegraph is a real piece
  of design.
- **The mouse** gathers for 18 ticks, then dashes for 0.55 s at 150 px/s,
  about 82 px, then rests for 18 ticks. That is a clean read-commit-recover
  loop.
- **The jack** judders for 21 ticks, rises for 21, stays up for 2.4 s firing
  every 0.75 s, then drops. While it is shut it cannot be hurt, and bullets
  spark off it.

**The problem.** None of these loops gets the chance to run, because of
finding 1. Each one is also a solo act: no two enemies are ever placed so
their timings combine. The mouse is the most interesting enemy and appears
three times on open floor, where the player simply jumps it or shoots it first.

**Readability at play size.**
- **The jack is almost invisible while shut.** It is a dark navy box on a dark
  purple wall: I measured contrast of **1.6-2.1 : 1** against the wallpaper
  around it. Shut is exactly when it has to read, because it is the warning.
- **The rusty soldier** is 16 × 24 px, mostly dark brown, against the same
  purple. He reads at 7x, as a rusted brother of the hero with a brimmed hat,
  a red band and a key: a good idea. At 1x he is a dark smudge, and his wind
  pose changes only a few pixels on a figure that small.
- **Enemy bullets** are a 5-px plus sign in coral. That is fine on the wall,
  weaker against the orange floor.

**Suggestions.**
- Give the shut jack a lighter lid edge or a painted face on the box, so the
  box itself is a warning. Aim for 3 : 1 or better against the wall.
- Give the rusty soldier's wind-up one *big* change: a flash of the rifle's
  tin, or the key on his back spinning visibly faster. Something you can see
  from across the screen.
- **Combine them.** A jack on a shelf above a mouse's runway. A rusty soldier
  on the far side of a gap, so you must jump into his line of fire.

### 6. The bedroom is never shown. Severity: moderate (for identity), minor (for play)

**Evidence.** `drawRoom()` is one gradient, a band of vertical stripes at 25%
parallax, and a skirting strip. The "floor" is a row of orange tiles with
square studs. The blocks are plain boxes. The level is called *The Bedroom
Floor*, and nothing on screen says bedroom: no bed leg, rug edge, book spine,
lettered block, sock, crayon or slipper.

Several objects are not drawn as pixel art, next to characters that are:
- The exit is a flat purple rectangle with the word "TOYS" in a 9-px system
  font.
- The checkpoint "pencil" is a 3-px grey bar.
- Keys are canvas arcs with a 2-px stroke, so they are anti-aliased next to
  hand-placed pixels.

**Why it matters.** The hero's art is good enough to show its scale only
against things the player recognises. A tin soldier the height of a book
spine is the joke and the charm of the premise, and at the moment it is never
made.

**Suggestions.** None of these change the resolution or smooth anything:
- three or four background props at the current pixel scale: a bed leg and
  the dark under the bed, a rug's fringe, a stack of books, a lettered block;
- the exit drawn as a real toy box with a lid that opens on the clear;
- the checkpoint drawn as a real pencil, hexagonal and yellow with a pink
  eraser;
- keys drawn as pixel sprites, like everything else.

### 7. Touch controls cover the floor where the action is. Severity: moderate

**Evidence.** With a 740 × 360 landscape viewport and touch emulation on:
- The pads are 76 px; the jump pad is 92 px.
- The canvas is pillarboxed to 640 × 360 at x = 50.
- The fire and jump pads sit at x = 544-726 and y = 254-346. That is **the
  bottom-right quarter of the play area**: the floor band, at the side
  enemies come in from. In the screenshot, a rusty soldier was standing under
  the ▲ button.
- The two direction pads are stacked vertically on the left. A player who
  slides a thumb from ◀ to ▶ gets nothing: each pad listens only for its own
  `pointerdown`, so you have to lift and tap again to change direction.
- **The game never pauses.** There is no pause key, and nothing in `game.js`
  listens for blur, visibility or orientation. Turning the phone upright
  mid-play shows "Turn your phone" while the game keeps running underneath,
  and toys can unwind you behind the overlay.

**The portrait screen itself is good.** It has a clear animated phone, a
plain message, and colours that match the splash. It appears only on a coarse
pointer, so a narrow desktop window is not blocked.

**Suggestions.**
- Pause when the rotate overlay is showing and when the page loses focus, and
  add a pause key (Esc/P).
- Put ◀ and ▶ side by side, and let a held pointer move between them.
- Make the pads more transparent while nothing is under them, or lift the
  camera so the floor sits higher on short screens.

### 8. The clear screen ends the game without a reason to go again. Severity: moderate

**Evidence.** The clear screen shows "LEVEL CLEAR" over a 60% dim, the hero
cheering at full brightness (a nice touch), and two lines of plain system-ui
text with the stats. It has no rank and no best time. **Score and rank were
decided "Yes" on 7 December** (QUALITY-PLAN, table at the top) and are not
built. "Toys stopped 10" does not say *out of how many*. Nothing is saved
between runs.

**Suggestions.**
- Build the planned rank: a letter grade from time, toys stopped out of the
  total, rescued and collapses.
- Show and store the **best time and best rank** (`localStorage`). A 14-second
  level is a speedrun level whether or not it was designed as one, so lean in.
- Write the stats as "toys 10/10" and "rescued 1/1", so a player who missed
  something knows it exists.

---

## The areas the brief asked about, in brief

**The first 30 seconds.** The splash has no art, no hero and no controls. Then
you are in the room with a tack, a rusty soldier on a shelf, a flag and a pit
on the first screen. That is a good amount to *see*, and too much to *survive
by guessing*. The hero is instantly likeable: idle with his key turning,
plume, shako, red coat, all readable at 1x. The first lesson the game
actually teaches is that the white cone took a quarter of your health.

**Controls and feel.** These numbers are sound:
- instant run at 190 px/s;
- a jump of about 62 px, with variable height (velocity cut to −140 on
  release), 0.10 s of coyote time and a 0.12 s jump buffer;
- fire every 0.15 s (0.11 s with the spread gun) at 470 px/s.

The landing is graded, with dust and a little shake, and earlier reviewers
called it the best-felt moment; the frames support that. **The kill is
excellent.** It holds for 3 frames (`HOLD = 0.05`) with a 3-px directional
shake over 0.12 s, the toy bursts into tin shards, its key and a cog fly off,
and the body tips and bounces once. In the magnified still, the toy's key
spinning out of the burst is the most characterful frame in the game. My
reservation is that hit-stop on *every* kill, with the gun firing about 6.7
times a second at enemies that die in 1-3 hits, will stack up on a dense
screen. On this level, though, the screens are never dense.

**Rescue, keys, wind, tacks, checkpoints.** All five make sense once you know
them. Wind as health that keys refill is the best systemic idea in the game,
and it is entirely unexplained (finding 3). The rescue is lovely: the tin
rabbit slumps, is wound, rises and salutes. But it triggers from a touch of
its hitbox, even from the shelf below while jumping, and the reward is 10
seconds long (finding 4). Checkpoints are too frequent and too generous
(finding 1). Tacks are readable once you know them, and not before.

**Pacing and the difficulty curve.** The curve is flat (finding 2). The level
is four repeats of one section, and all ten enemies are within reach of a
player holding fire.

**Art readability, HUD, clear screen.** The hero, the mouse (cool lavender
against the orange floor) and the rabbit read well. The jack and the rusty
soldier are too dark against the wall (finding 5). The HUD is small and
legible but unlabelled. The clear screen is covered in finding 8.

**Mobile.** See finding 7. The rotate screen is the best-finished screen in
the game.

**Identity.** It has one, and it lives in three places:
- **the tin soldier himself**, whom nobody will mistake for anyone else's
  character;
- **the clockwork logic**: wind as health, keys as fuel, toys that come apart
  into springs and cogs, a rescue done by winding;
- **the death of a toy** as a little burst of tin and a key.

It does **not** yet live in the world (finding 6) or the sound. From the code,
`audio.js` is written as a set of rules ("something you could make with tin, a
spring, or a wooden floor"), which is exactly the right brief. The splash
jingle is not wired yet, and there is no music. **I have not heard any of it.**
It stays well clear of Metal Slug and Toy Story: no army men, no humans, and
no "toys alive when people leave" framing. The rusty soldier checks out at 7x
against the hard line on uniforms. He is a brown rusted tin toy with a
brimmed hat and a red band, and nothing about him reads as field grey, a
peaked service cap or insignia.

**What it would take to be played twice.** In order: a reason to survive (finding 1),
a level with a shape (finding 2), a number to beat (finding 8), and something
to find. There is nothing off the main path: no hidden key, no second rescue
tucked behind a hard jump, no route over the shelves that is faster or
riskier.

---

## The three changes that would most improve the game

1. **Make the enemies a threat, and make death cost something.** Bring the
   player's range down to the enemies' range or the enemies' up to the
   player's. Make the rusty soldier's shot faster. Respawn without a free
   refill, and use two checkpoints instead of five. This is a handful of
   numbers, and it turns a walk into a game.
2. **Rebuild the level's second half as escalation, and end it on a set
   piece.** Combine enemies, put one jump under fire, and add one optional
   route with the second rescue or a hidden key on it. Let `build-level.js`
   mark deliberate exceptions instead of forbidding every hard beat.
3. **Teach it and grade it.** Show the controls on the splash, give the wind
   bar a key icon, and choose the hint glyph by device. Build the rank
   that was already decided, with a saved best time, and drop "accuracy" or
   redefine it so it does not punish the way the game tells you to play.

**Verdict.** *A beautifully made toy, not yet a game.* The craft in the hero,
the kill and the clockwork theme is real and is the reason to keep going. But
the player's experience today is 14 seconds long, cannot be lost, and does
not need the gun. I would not put this in front of a stranger until change 1
is in. I would recommend that Fahad weigh changes 1 and 2 above the rest of
phase 4. Every sound added now will be judged inside a level where nothing is
at stake.
