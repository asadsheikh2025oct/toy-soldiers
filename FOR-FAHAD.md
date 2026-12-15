# For Fahad: what only you can do

*One session, about 20 minutes, in this order. Nothing needs to be done in
order to keep the game working: these are the things no check and no
reviewer could judge for you. Answer in `FAHAD-NOTES.md`, or just tell me.*

**Before you start:** if you have ever run the test suites in your own
browser (before round 9), the game may have stored a fake best time of
0.1 s. Run `localStorage.removeItem('ts-best-1')` in the console on the
game's page, so the first "NEW BEST" you see is real.

## The session

### 1. On the laptop, cold (8 minutes)

- **Open the game.** The splash shows the three controls and P to pause.
- **Play to the toy box without reading anything else.** Look for:
  - **The hints:** do they come when you need them, in your keys' words?
    For example "PRESS J TO FIRE", or "LET GO OF → · PRESS AND HOLD SPACE
    TO CLIMB" at the chair leg.
  - **The desk and chair (gates R3a and R3b):**
    - does every climb read as climbable before you try it?
    - does the cushion feel soft?
    - does anything look like a step that isn't? The slipper under the bed
      may (see taste call 12).
  - **The floor (gate R2):**
    - oak boards, the blue rug, the alphabet blocks;
    - rulers for shelves, and open ducts;
    - the bookcase as one big book on two block stacks at the back;
    - the toy box, a cream-and-red shop box with its lid on top.

    Do the things you jump on read as things you jump on?
  - **A key:** the wind bar winds up with clicks.
  - **The run-down toy on the ruler:** did you know what it was?
- **Clear the level and watch the end.**
  - He hops into the box. Then the stats, the rank, your best, and a line
    saying what would lift the rank.
  - Does it feel like an ending?
  - Was the rank fair to how you played?
- **Press P mid-climb:** paused. Press a key: it goes on, and the key does
  nothing else.

### 2. Listening (4 minutes; the laptop is fine, a phone speaker is better)

- **The splash jingle**, then **the new music** (excitement round 1). **You
  picked B (2026-12-15); no need to pick again.** Its full 32-bar track is
  written next (round 3); until then you hear the 8-bar sketch. The lullaby is gone. In its place are two 8-bar sketches of a
  fast track, at 152 bpm, built from a kick, a snare, hats, a struck tin,
  a square bass, the old music box running as a quick arpeggio, and a new
  "tin whistle" lead. Pause (P), press **M** (or tap "Music: A") to switch
  between them, then go on. Each loops every 12.6 s for now. The whole
  32-bar track is B's, being written now.
  - **A, E minor:** a dotted hook that pushes against the beat.
  - **B, D dorian:** staccato, repeated notes, more of a march.
  - **The lead comes in when a toy is near you** and drops out two bars
    after the last one. Do you notice the lift, without it sounding like a
    switch?
  - Does a foot start tapping in the first two bars? Is it still the same
    bedroom, the music box and the tin, only wound tight?
  - Are the shot and the kill still on top?
- **Is either tune a known one?** Hum the first four bars of each once:
  - **A:** B E A, B G E | A B D B A F♯ E F♯ A | E G C, D E G | F♯ E D A B A F♯ D.
  - **B:** A A D C A F G | B G D G B A G | A A F E C D A | C G E G C B A.
  - The reviewer heard Bella Ciao in B's bar 3 and Greensleeves in its
    bars 7–8, and six notes of Korobeiniki (the Tetris theme) in A's bar
    7. You said rewrite them, and they were (2026-12-15). A check now
    fails if either sketch shares six notes' intervals with any of those
    three, and still five with the old tune or the jingle. It catches only
    those; doubt is still your call.
- **The music stops at the level clear,** so the sting is the full stop,
  and comes back with the next run. Right, or should it play on under the
  stats?
- **The effects:** the footstep (louder now, for phone speakers), the shot,
  the minor-chord voices.
- **The two switches:** 🔊 for effects, ♪ for music. Each should silence
  only its own half.

### 3. On a phone (6 minutes)

- **From cold, with no explanation (gate D).** Can you play with the pads,
  the low strip under the floor?
- **Climb the chair leg on the pads:** let go of ▶, then press and hold ▲.
  Does it work under your thumbs?
- **Smoothness:** on the laptop a frame costs 0.2 ms median and 0.7 ms
  p95. Does the phone hold a smooth 60?
- **Switch apps and come back:** it should be paused, and a tap goes on
  without the tap pressing anything.
- **On an iPhone,** try the ring/silent switch both ways. Web Audio is
  often silenced by it.
- **Pause, and try "Screen shake: off".**

## Taste calls

Decisions the rounds left to you, with what was measured.

1. **The strip under the chair seat.** Above the rung, col 136 is the
   desk's green side, as you chose. It has its own pale cap under the seat,
   so it can read as a small ledge bolted on. Nothing there looks
   climbable. Keep it, or draw the chair whole in front with the strip
   behind?
2. **The rank table.** Out of 100:
   - toys stopped: 40;
   - rescued: 10;
   - collapses: 25, less 6.25 for each;
   - time: 25 at 45 s, nothing at 90 s or slower.

   A ≥ 85, B ≥ 70, C ≥ 40, D below.

   | Bot | Ranks |
   |---|---|
   | Person bot (human reactions) | median about 46, a C, before round 2's new toys; with them about 40 on a desktop (C by a hair) and 37 on a phone (D) |
   | Careful bot | all A |
   | Sprayer | all C on a desktop |

   You kept the desk mouse knowing it costs the phone rank. The table is
   re-scaled once, after all the new toys are in, and brought to you
   then.

   - Is an A, which needs nearly every toy, the rescue and no collapse in
     about 72 s, the right bar?
   - Should accuracy count? It doesn't now.
   - Ten toys are worth exactly three collapses and 22 s. Do you want
     stopping toys to count for more?
3. **The rank on a phone.** On the touch camera, which holds him further
   left, the sprayer earns a B on one seed. On the desktop it never does.
   Fine, or should the rank hold the same on both?
4. **What the clear screen says after level 1:** "Level 1 of 1 – for a
   better rank: …", naming the part that would lift it most. It makes no
   promise of a level 2. Is that what you want it to say?
5. **The toy box stands on end** (the plan had it long and flat), because
   the ending has him hop in and pop up to the waist. Upright, or flat?
6. **The soldier printed on the box** is his own drawing at his own size,
   faded to 55%. At the goal, two soldiers face the same way. Smaller, or
   keep it?
7. **One click for four jobs:** the wind bar's ratchet, the clear screen's
   lines and the gun's rewind share one click. Should the ratchet have its
   own?
8. **Flag 2's place.** Between flags 1 and 2 come the second duct, a pin,
   the first mouse, the book stairs, another pin and the first climb. The
   cold reviewer collapsed four times there. Bring flag 2 down to the floor
   before the desk?
9. **The mouse** bites about every 1.2 s, emptying a full wind in under
   four seconds beside it. Fine for a player who keeps moving and turns to
   shoot, but it was the cold reviewer's commonest death.
10. **The rusty soldier's weathered shako** might read as a brimmed hat at
    play size, and the banned item that comes nearest is the cowboy. Nothing
    on the banned list as drawn. Look once.
11. **The run-down toy's hint** ("A TOY ON THE RULER HAS RUN DOWN · BUMP INTO
    IT") and the cushion's stayed up about three seconds after you'd done
    what they ask. Round 2 (built, not yet reviewed) clears every hint
    within 0.6 s of your doing it, as you approved in the cheap feedback.
12. **The slipper under the bed** reads to the last reviewer as a ledge
    within jump height, which it isn't (room rule 7). Move it back, dim it,
    or leave it?
13. **"spread" in the HUD.** After the rescue the HUD reads "rescued 1/1
    spread", and the three pellets are the only explanation. Should it say
    "spread shot"?

## Answered (2026-12-15, during round 2)

- **Music A or B:** **"music B"**. B (D dorian, the staccato march) is
  the track. Round 3 writes its full 32 bars and the 45-second loop, and
  the melody must still pass the six-note originality check. Sketch A
  stays in the code until the full track exists; whether it and the
  music switch then come out is round 3's call.

- **The mouse on the desk past the glass**, which fixes the longest wait
  between kills (17 s down to 11 s) but drops a human-paced player's rank
  on a phone from C to D: **"Yes, keep the mouse"**. Kept; the rank table
  is re-scaled once, after all the new toys are in. Until then the D on a
  phone is a known miss.
- **The soldier at the landing** was never shot by any bot (a running
  drop lands past him). Moved past the pencils he cost other things, so
  he was taken out: three new toys, not four, 16 in all.

## Answered (2026-12-15, after the round 1 review)

- **Sketch B's Bella Ciao and Greensleeves phrases, and sketch A's
  Korobeiniki one** (REVIEW-EX-R1, B-1 and B-2): **"rewrite them"**. Done
  in round 2: B's bar 3 and bar 7 and A's bar 7 are new; the hum lines
  above are the current ones.

## Answered (2026-12-14, after REVIEW-L1-EXCITEMENT §8)

- **Four new toys** in the empty stretches (the first duct, the shelves,
  the desk top, the landing), with nothing you placed moved and the chair
  climb kept free of toys: **yes**.
- **The gun's spring from 8 shots to 12**, with the same rewind rule:
  **yes**.
- **The toy-box guards waking one after another**, not all at once:
  **yes** ("sure").
- **The music** should be fast-paced, not a lullaby (your note after
  watching the run).
- **From REVIEW-L1-EXCITEMENT §9** (each to be built behind a pause-menu
  switch first, so you can play with it on and off before deciding):
  - **yes** to **wind that runs down, with kills winding you back up**
    (Q1);
  - **yes** to **power that grows over the run, and the overwound charge
    shot** (Q4 and Q3). This changes your decision 6;
  - **yes** to **the carousel boss at the toy box** (Q7), a new enemy type;
  - **no** to the spring-lunge dash (Q2), for now.

## Overrides of your decisions

**None.** No review asked to change a decision you had made after playing,
so the cap of two was never used.

## Cut or deferred

- **R4 (things in the foreground):** out, your call.
- **R5 (dust in the lamp light, a silent alarm clock, the radiator pipe):**
  **cut.** It was a stretch goal, to be built only in a round with nothing
  above a nit open. Every round up to round 8 had a should-fix open. Round
  9 was the last round allowed to build, and round 10 only verifies. Pick
  it up in a later round if you want it.
