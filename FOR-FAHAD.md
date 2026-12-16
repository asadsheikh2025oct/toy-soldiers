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

- **The splash jingle**, then **the new music: B, written out in full**
  (excitement round 3). You picked B (2026-12-15). It is 32 bars at 152
  bpm: two bars of a tin ratchet winding up into the kick, played once;
  then a loop of 47 s:
  - **A (bars 3–10):** the sketch you heard;
  - **A′ (11–18):** the hook answered higher, the music box an octave up;
  - **B (19–26):** in F major, the lead in longer notes, a lift rather
    than a breakdown;
  - **the turnaround (27–32), rewritten in round 4 at your word:** four
    on the floor and a galloping bass under a lead that climbs while the
    bass falls: two bars of arpeggios from low in the range, a figure
    twice, a step higher the second time, a climb to the top B♭, and the
    A chord back into bar 3. **It starts 41.1 s into the track** (bar 27),
    and again every 47.4 s after (88.4 s, 135.8 s, ...).

  Sketch A and the M switch are gone: there was nothing left to choose.
  - **The lead comes in when a toy is near you** and now drops out one
    bar after the last one (it was two). **In the toy box** a third layer
    comes in: the bass doubled an octave up, and a crash every four bars.
    Do you notice each lift, without it sounding like a switch?
  - **The mix is about 4 dB lower** in the lead, the drums and the bass
    than the sketch you heard: over 32 bars the parts meet more often, and
    the music's loudest moment had come over the shot. The music box and
    the hats are as they were. Is the tin whistle still the tune you
    follow, or has the music box taken over?
  - Does a foot start tapping in the first two bars? Is it still the same
    bedroom, the music box and the tin, only wound tight? On the third
    time round, is it still welcome?
  - Are the shot and the kill still on top?
- **Is any of it a known tune?** Hum the new bars once:
  - **A′:** A A D C A F G | B D G D B E D | F F D A C D F | E C G E G F E |
    D D B♭ F B♭ C D F | C C A F A C F E | D D B G D G F D | E G E C D E.
  - **B:** C A F G A F | E G E C D | F A F D E F | D B♭ C D F |
    C A G F C A | G C E G E C | B♭ D G F D C | E G C E G.
  - **The turnaround (new in round 4):** D F A C D E C A D |
    C E G C D E D G C | D B♭ F D E F G F E | E C G E F G A G F |
    F D B♭ A G F G A B♭ | A E C♯ D E G F E C♯. Round 3's (A A D A F A E A
    ...) is gone, and a check now fails if any bar strikes one note on
    every other note three times running.
  - Two bars of the B section, as first written, had the old lullaby's
    shape (up a third, up a fourth, down a step, down a third); the check
    against the old tune caught it, and they were rewritten. A check also
    fails if the lead shares six notes' intervals with Bella Ciao,
    Greensleeves or Korobeiniki, and five with the old tune or the jingle.
    It catches only those; doubt is still your call.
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

## A question from round 3: the toy box's guards in turn

You said yes to **the guards waking one after another**. Round 3 built it:
the bookcase jack first; the soldier asleep until the jack had been stopped
for 1.2 s (or you walked up to him); then the mouse after him. Asleep, a
toy stood still, saw nothing, and bullets glanced off it as off a shut jack.

Measured on the bots, it did what it was for at the box, but **the sprayer,
the bot that holds fire and runs, stopped collapsing on a desktop: 0 of 6
seeds, against at least 4 of 6**. That band is the reason the 12-shot
spring is fair: holding the trigger down must still cost you. A change that
misses a band is reverted, so it is out. The squad (the second soldier at
col 248 waking after the first) and the runway mouse waking after the shelf
jack were tried too, and each missed a band.

**What would you like?**
- try the guards again in a later round in another shape (a shorter beat,
  or only the soldier waiting for the jack), measured the same way; or
- keep it as built, and accept the sprayer surviving the box on a desktop
  (the band moves, by your word); or
- leave the guards all awake, as now.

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

## Answered (2026-12-16, after the round 3 review)

- **The turnaround's repeated-note figure** (REVIEW-EX-R3, B1: the
  reviewer was reminded of Castlevania's "Bloody Tears"): **"yes there's
  a mild resemblence, rewrite the part that resembles the bloody tears
  tune"**. Done in round 4: bars 27–32 are new (the hum line above), the
  pedal-note figure is gone from every bar, and `test-audio.js` fails if
  it comes back. The new bars start 41.1 s into the track.
- **The desk mouse and the rank:** you kept the mouse, accepting a lower
  rank until the one re-scale. The rank check is now two checks, so your
  accepted miss can't hide anything else.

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
