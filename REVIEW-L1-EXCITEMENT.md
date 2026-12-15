# Level 1: why it is dull, and what would fix it

*An independent design review, 2026-12-14. Fahad's words were that the game
is "built well but apart from the table, it seems very dull", and that the
music "feels like a lullaby" and should be fast like Metal Slug or Mega Man.
This review makes no change to the game. It writes this file only, and
commits nothing.*

**How it was played.** The browser pane was hidden for this session, so the
game would not run in real time. The level was played by driving the
game's own `update(1/60)`, using the suite's own bots (`run()` from
`test-challenge.js`) with a hook on every frame. The hook logged:
- position;
- toys alive near the hero and on camera;
- the fire button;
- kills, hits taken and shots, on both sides.

Six screens were also captured mid-run and looked at. Each piece of
evidence below is marked **measured**, **played** (seen on those screens or
in the bots' runs) or **opinion**.

---

## 1. The diagnosis in one paragraph

Level 1 is a well-made **obstacle course with a few toys in it**, not a
shooting game. The careful bot clears it in 42.8 s with these numbers:
- it holds fire **8%** of the time;
- a toy is on camera **45%** of the time;
- the toys fire **3 shots** at it in the whole run.

Its 12 kills come in three clumps:
- **3** kills in the first 10 s;
- **none at all for 17.5 s**, from the mouse at col 87 to the jack at
  col 203. That is the chair, the desk, the drop and the pencils;
- **9** kills in the last 14 s.

So the run has three parts:
- a gentle tutorial;
- a stretch of pure traversal, which is the part Fahad liked, because it
  is the only part with something new happening;
- a short, dense exam at the toy box, where every one of the person bot's
  collapses happens.

Between them, nothing asks the player to decide anything. The music is a
sine-wave music box at 100 bpm with no kick drum, which is, quite
literally, a lullaby. The fix is not new toys. It is:
- **more of the toys there are, placed in the player's way, fighting back**;
- **one real set piece**;
- **more shooting per second**;
- **a track with a drum kit under it.**

## 2. What was measured

Six seeds each. The careful bot stops on the instant a toy can be hit. The
person bot is the same, with human reaction times of 0.2–0.4 s.

| | Careful (6 seeds) | Person (6 seeds) |
|---|---|---|
| Time to clear | 42.7–44.6 s | 53.5–69.2 s |
| Collapses | 0 (one seed 1) | 2–4 |
| Toys stopped, of 13 | 12 | **4–5** |
| Shots fired | 33–36 | 9–14 |
| Time with fire held | **8–9%** | **2–4%** |
| Time with a toy on camera | 45–47% | 67–74% (it loiters at the end) |
| Longest stretch between two kills | **17.5 s** (cols 87–203) | 9.6–22.3 s |
| Shots the toys fired at it | **3–4** | 14–23, nearly all in cols 257–285 |

More from the same runs (**measured**):
- **The person bot stops 4–5 of 13 toys and still clears.** The sprayer,
  which holds fire and runs, stops 5 and clears in 51 s. Most toys can
  simply be run past. They cost nothing to ignore and give little for
  being stopped (taste call 2: ten toys are worth three collapses).

  > **[Revised, §8.1: the person bot's figure is partly the bot.** It
  > waits at most 6 s per toy and re-times its reaction on every change of
  > target, so it gives up on toys a person would finish. The sprayer's 5
  > of 13 stands on its own.**]**
- **The run on one line:** 6100 px at RUN 190 is 32 s of running. The
  careful bot's 42.8 s is therefore **75% running**. Of the other 11 s,
  most goes on climbs, the cushion and waiting for jack lids.
- **Every hit the person bot took after col 74 came between cols 208 and
  285,** and every collapse was in 264–283. All the danger sits in the
  last fifth of the level.
- **The toys are slow and patient** (read from `game.js`):

  | Toy | Moves at | Fires |
  |---|---|---|
  | Rusty soldier | 26 px/s, chases at 42 | one 240 px/s shot every 1.5–2.2 s, after a 0.35 s tell |
  | Jack | does not move | at 170 px/s every 0.75 s, only while up and on screen |
  | Mouse | charges at 150 px/s | does not fire; it bites |

  Against a hero at 190 px/s with a 230 px gun, most of them never get a
  turn.
- **The hero's gun** (from the code):
  - 8 shots;
  - 0.15 s apart, so it is empty after 1.2 s of held fire;
  - it rewinds one shot every 0.3 s, **only with the button up**, so 2.4 s
    to full.

  It was added on purpose (CHALLENGE-PLAN stage B), so that holding fire
  would not always be right. It works: nobody holds fire. It also makes
  shooting the thing you ration in a game whose verb is shooting.
- **The music** (from `audio.js`):
  - 100 bpm, eighth-note steps, a 64-step loop of **19.2 s**, heard about
    three times in a typical run;
  - the melody is **34 notes in 19.2 s, 1.8 a second**, on sine waves at
    gain 0.02;
  - the bass plays a half note on beats 1 and 3, on a triangle wave;
  - the snare is a filtered hiss at gain 0.028, with nothing on the
    downbeat;
  - there is **no kick drum and no hi-hat,** and there is nothing that
    reacts to play;
  - every kill ducks it to 0.55.

## 3. Pacing and encounter design

### 3.1 The level's shape, section by section (measured and played)

| Cols | Time (careful) | What happens | Verdict |
|---|---|---|---|
| 0–20 | 0–2 s | run | fine, a breath |
| 20–37 | 2–3 s | one soldier, killed in under a second | over before it starts |
| 38–64 | 3–7 s | duct, key, flag, tack; **no toy on camera for 3.5 s** | empty |
| 65–85 | 7 s | a soldier across the second duct | the best early beat, and too short |
| 86–101 | 9.6 s | one mouse | fine |
| 102–119 | 10–12 s | the shelves, the rescue toy, a tack: **no toy** | a puzzle with no pressure |
| 120–184 | 12–25 s | chair, cable, ruler, pins, book pile, the drop: **no toy** | the good part, but 13 s without a shot |
| 185–199 | 25–27 s | the pencils: **no toy** | a gimmick with nothing to do with it |
| 200–260 | 27–35 s | a jack; a jack over a mouse; two soldiers | the level finally starts |
| 261–300 | 35–41 s | a mouse on the lip, a jack across the gap, then the bookcase jack, a soldier and a mouse | a wall: every collapse is here |

**The pattern: novelty carries the middle, and combat carries only the
end** (opinion, from the table). Fahad's "apart from the table" fits
exactly. The desk is the only place where the next ten seconds are
different from the last ten.

### Recommendations

**P1. Re-place the toys for a cadence: something to shoot every 3–5 s, the
whole way.**
- *Problem:* 17.5 s without a kill; 3.5 s and 13 s stretches with no toy on
  camera; 9 of 12 kills in the last 14 s. *Measured.*
- *Change:* use only the toys there are, in `build-level.js`'s `THINGS`,
  with these new placements:
  - **cols 40–46:** a mouse that comes at you over the first duct's far
    lip, so the first jump has a target;
  - **cols 104–110, on the upper shelf:** a soldier firing down at the
    rescue toy's ledge, so the shelves are climbed under fire. The aim
    already reaches diagonally up;
  - **on the desk:** a mouse running the strip past the springboard
    (cols 149–151), and a jack on the desk top before the glass;
  - **at the landing:** a soldier waiting past flag 3, so the drop off the
    desk lands into a fight;
  - **at the pencils:** a mouse that charges while you rock. The pencils
    then become a problem instead of a toy-shop curiosity.

  Keep the section the plan calls "climbing up, and nothing hostile up
  there" (cols 120–135) clear. A climb is where you learn, and the chair
  stays a breath.
- *Cost:* **small to medium.** The map tool, the flood fill and the
  flag-range rule already police placement. The bots' bands will move, and
  must be re-set on purpose, with the reason logged.
- *Risk:* **medium.** More toys on the desk means more collapses there,
  and taste call 8 (flag 2's place) becomes urgent. Each new toy must keep
  the flag-out-of-range rule and the 12-tile spawn rule, and must not
  stand on a climbable.

**P2. Flatten the cliff at the end, and lift the middle.**
- *Problem:* every collapse of the person bot is in cols 264–283, and the
  rest of the level hardly scratches it. *Measured.*
- *Change:*
  - move one of the four toys at cols 262–295 forward into the 200–260
    stretch, for example the mouse on the near lip;
  - make the middle (P1) carry part of the difficulty;
  - this turns the level from easy-easy-wall into a ramp.
- *Cost:* **small.**
- *Risk:* **low to medium.** It moves the rank bands (taste call 2).

**P3. A set piece at the toy box: the guards wake up in turn.**
- *Problem:* nothing in the level is an event. The toy box is reached, not
  won. *Opinion*, supported by the bots: the end is a static arena you
  wait out.
- *Change:* entering the arena (col 274) starts a short, scripted sequence
  of about 20 s:
  1. The bookcase jack's lid flies, and its music layer comes in (§5).
  2. A mouse scuttles out from under the bookcase, from the right.
  3. A rusty soldier drops off the bookcase top onto the floor.
  4. Last, the two jacks open together.

  The toy box's lid stays shut, held down, until the last guard stops. Then
  it pops: a clear, earned ending.

  > **[Revised, §8.4: wrong.** The box is *already* shut until its guards
  > stop (`guarded()`, stage C). What is missing is the staging, not the
  > lock.**]**

  Use existing toys only, and **never more than two soldiers at once,
  never in step, never in a line**. Each has its own Anim phase already,
  and the README's "nothing marches in formation" rule stays the line.

  A small banner in the HUD, not on any object in the room, counts the
  guards left.
- *Cost:* **medium to large.** It needs:
  - spawning toys at run time (today they come only from the map);
  - a lock on the exit;
  - a way to re-arm it after a collapse;
  - new bot behaviour and tests.
- *Risk:* **medium.** The arena is already where people die. Pair it with
  P2, and with a flag that restores the sequence from its start.

**P4. A small set piece in the middle: the desk drop.**
- *Problem:* the drop off the desk (col 179) is a big moment that lands on
  nothing. *Played.*
- *Change:* stage a fight at the drop:
  - the desk lamp's glow (`DESK_LAMP`) flickers as you pass;
  - a jack on the book pile springs up behind you;
  - you land into the soldier from P1 with the pencils ahead.

  It needs nothing new beyond P1's placements and a scripted lid. It gives
  the desk, the part Fahad likes, a climax rather than a stairwell out.
- *Cost:* **small to medium.**
- *Risk:* **low.** Keep the lid's tell (the jack's judder) so it is fair
  from behind.

**P5. Make the toys fight back: tune behaviour per placement.**
- *Problem:* 3 enemy shots in the careful bot's whole run. The rusty
  soldier walks at 26 px/s and fires once in about 2 s. A toy that never
  threatens is scenery. *Measured.*
- *Change:* behaviour tuning, not a new type. A per-placement field in
  `THINGS` (for example `t2`), read by `mkEnemy`:

  | Toy | Later in the level |
  |---|---|
  | Soldier | a cooldown of 0.9–1.2 s; a **two-shot burst** with the same 0.35 s tell (the second shot along the same committed bearing, so the tell stays honest) |
  | Mouse | charges sooner, and turns once |
  | Jack | stays up a little longer |

  The early toys stay as gentle as they are, so the teaching holds. Also
  let the soldier step **forward** while winding when you are far, so the
  approach is pressure rather than a stroll.
- *Cost:* **small.**
- *Risk:* **medium.** It moves every band. Rule 8 is safe, since bullets
  keep their look. The "never from off screen" check stays.

**P6. Make skipping a toy cost something, and stopping one pay.**
- *Problem:* the sprayer stops 5 of 13 toys and clears; the person bot
  stops 4–5. The toys are optional, so attention is optional. *Measured.*
- *Change, one of these:*
  - **(a)** P1's placements put toys on the line of travel: on the shelf
    you have to use, on the landing you have to stand on;
  - **(b)** a stopped toy drops a small **wind cog** worth about 5 wind
    (the debris cog already flies; let one be collectable), so killing
    heals;
  - **(c)** weight toys more in the rank (taste call 2).

  (b) is the strongest: it is the Metal Slug loop of kill, pick up and
  stay alive, in this game's own clockwork terms.

  > **[Revised, §8.2: (a) first, (b) deferred.** Healing on kills lowers the
  > tension that P5 is there to raise, and it competes with the keys, which
  > already are the wind pickup.**]**
- *Cost:* **small** for (a) and (c); **small to medium** for (b): a
  pickup, a sound and the HUD's ratchet, all of which exist.
- *Risk:* **low.** (b) makes the level easier for good players and needs a
  cap.

**P7. Reward skill on the spot: a chain.**
- *Problem:* nothing tells a player in the moment that they are playing
  well. The rank arrives only at the end. *Opinion.*
- *Change:*
  - kills within about 2 s of each other build a **chain**, "×2", "×3",
    shown small beside the HUD's wind bar, never on an object in the room;
  - each link raises the kill sound's pitch a step (clockwork going up the
    scale);
  - the chain counts towards the rank.

  A no-hit stretch is already rewarded, by keeping the spread gun; say so
  on screen when it is lost, for example by a pellet icon breaking.
- *Cost:* **small.**
- *Risk:* **low.**

**P8. A second line through the room.** **[Revised, §8.2: cut.** Medium
cost and a risk to the bookcase jack's design, for a 45 s level where the
time is better spent on what is in the one line.**]**
- *Problem:* the level is one line. There is no route choice and nothing
  to find. *Played.*
- *Change:* two optional high routes:
  - over the shelves at 104–110, with a key;
  - over the bookcase top at 279–286, which is today a slab you walk
    under.

  The high route is faster or holds a spare key, and the low one is
  safer.
- *Cost:* **medium.** It needs climb-rule care (room rule 7) and the
  flood fill.
- *Risk:* **medium.** The bookcase is designed so that its jack cannot be
  hopped. Any route over it must not undo that.

## 4. Game feel and juice

### What is there, and it is good (code and played)

- **The kill:**
  - 3 frames of hit-stop (`HOLD` 0.05 s);
  - a 3 px shake away from the shot;
  - tin shards, a cog, a key and, on mice and jacks, a spring;
  - a layered tin, hiss and ratchet sound that ducks the music.

  This is a proper kill.
- **The hurt:** 4 px shake, hit-stop, dust, a knock-back and a stagger.
- **The muzzle flash** sits on the rifle's real muzzle, with recoil on the
  sprite.
- **Landing dust and scuffs,** with a small shake on hard landings.

### What is thin

**F1. Hits that do not kill are nearly silent and invisible.**
- *Evidence:* a hit plays one quiet `tin`, and the toy plays its 0.065 s
  `hurt` clip. A jack takes 3 hits, so two of every three shots on the
  toughest toy barely register. *Code and opinion.*
- *Change:*
  - a 1–2 frame white flash on the toy's sprite;
  - a 1 px knock-back;
  - a tiny spark already exists, so make it 3–4 sparks.
- *Cost:* **small.** *Risk:* **low.** Watch rule 2's readability checks
  for the flash.

**F2. Too few shots happen at all.**
- *Evidence:* fire held 2–9% of a run. *Measured.* The spring is the main
  cause; shot feel is not.
- *Change, to try in order and measure:*
  - **(a)** `SPRING` 8 → 12;
  - **(b)** let the spring rewind slowly even while firing, at half rate;
  - **(c)** `REWIND_STEP` 0.3 → 0.2.

  Keep the empty click: running dry should stay a moment, just a rarer
  one. This is a reversal of part of stage B. Say so to Fahad, with the
  numbers.
- *Cost:* **small** (constants). *Risk:* **medium.** The sprayer band was
  set so that holding fire is not always right. P5's tougher toys are what
  keep that true once the gun is freer.

**F3. The spread gun is a word in the HUD.**
- *Evidence:*
  - the reward for the level's one kind act is "spread" in the HUD and
    three 5×3 pellets at ±0.17 rad;
  - the sound is the same `shoot()`;
  - taste call 13 already doubts the word.

  *Code and opinion.*
- *Change:*
  - on pickup: a 2-frame screen flash in brass, the gun's spring sound
    rising, and a music stinger (§5);
  - on every shot: a distinct sound, the pop gun plus a higher tin partial
    a fifth up, so a spread shot sounds like a chord;
  - bigger pellets, 6×4 still in the hero's colour, never coral (rule 8);
  - on loss: the pellets visibly "drop" from the HUD.
- *Cost:* **small.** *Risk:* **low.**

**F4. Pickups.**
- *Evidence:* the key's ratchet climb on the wind bar is a lovely piece of
  feedback (*played*, from the code). Checkpoints get a music-box triad.
- *Change:* a small sparkle burst at the pickup itself, in `Fx` dust in
  brass. *Cost:* **trivial.** *Risk:* **none.**

**F5. The frame is mostly empty wall.**
- *Evidence:* in the six captured screens the hero and the toys are small
  dark shapes on a low, dim purple band. The top two-thirds of the screen
  are still wallpaper, and nothing in the room moves. *Played.*
- *Change:*
  - **motion behind the play band**, within room rules 1, 2 and 8: the cut
    R5 stretch goal (dust in the lamp light, a radiator pipe ticking), the
    curtain stirring by the window, the lamp cable's swing echoed in its
    shadow;
  - also, **keep the camera's vertical framing nearer the action on the
    floor stretches.** This is not a zoom: today the floor sits low with a
    tall empty wall above it.

  None of this changes the resolution or smooths anything.

  > **[Revised, §8.2: drop the camera half.** The camera's lead and look
  > were tuned over several rounds (`LOOK`, `CAM_ANCHOR`), and the touch
  > camera differs. Re-framing it is a risk for an unmeasured gain. Keep
  > the background motion.**]**
- *Cost:* **medium.** *Risk:* **low to medium.** Rule 2's contrast checks
  must re-run at every spot.

**F6. Speed: a question for Fahad, not a change.** RUN = 190 is settled.
The evidence that bears on it:
- the level is 6100 px, 32 s of pure running;
- the careful run is 75% running;
- the hero's feet cover 83 px/s against his 190, which the README says
  will always slip.

My opinion: the dullness comes from **what is in the way, not from the
speed**. P1, P5 and F2 should be tried first. If after them the floor still
feels slow, the question for Fahad is whether a **short burst of speed**
would fit, for example the key spinning for a second after a pickup or a
chain, leaving RUN as it is. Or whether RUN itself should be revisited.
That is his call.

## 5. The music: a brief

### Why the current track is a lullaby (measured)

It is a lullaby by construction:
- a music box, sine waves only;
- 100 bpm in eighths, 1.8 melody notes a second;
- a half-note bass;
- a hissed snare kept under −40 dB on a phone;
- no kick;
- one 19.2 s loop that never changes.

It was written as "the bedroom". Fahad wants the fight.

### The brief

**Tempo: 152 bpm, in sixteenth-note steps.**
- *Why:*
  - it sits in the range action platformers live in, about 140–170;
  - sixteenths at 152 are 10 steps a second, close to the hero's spread
    rate of fire (9 a second) and footsteps (7.5 a second), so shooting
    and running feel locked to the beat without anyone syncing them;
  - above about 170, 8-bit-style bass runs smear on a phone speaker.

  > **[Revised, §8.6: the second reason is weak.** Nothing syncs shots or
  > steps to the beat, so "feel locked" is a hope, not a mechanism. The
  > tempo stands on the first and third reasons.**]**
- *The sequencer:* it already books ahead on the audio clock. Only `BPM`
  and the step division change. Its 120 ms lookahead covers a 99 ms
  sixteenth with margin.

**Key and harmony: a minor mode.** For example E minor or D dorian. A
driving i–VII–VI–VII or i–iv–VII–III motion, not the major I–V of the
current tune. Minor plus fast reads as determined rather than sweet.

**The rhythm section.** It has to carry on a phone, where nothing under
300 Hz plays:

| Voice | How to make it in `audio.js` terms | Pattern |
|---|---|---|
| **Kick** | `tone(150 → 45 Hz, 0.12 s, 'sine', 0.06)` plus a 5 ms `hiss` click through 1–4 kHz. The click is what a phone hears | beats 1 and 3, plus a pickup on the "a" of 2 every other bar |
| **Snare** | today's `hiss` (1.6–5.2 kHz), louder (about 0.05), with a `triangle` body at 220 → 180 Hz | backbeat on 2 and 4; a flam roll into every fourth bar |
| **Hats** | `hiss(0.02, 0.015, 7000, 12000)`, open hat 0.08 s | 16ths in the busy layer, 8ths in the calm one, open on the off-beat "and" |
| **Tin clank** (the toy-room signature) | `tin(Audio2.vary(1050), 0.06, 0.02)`, a struck tin can, never a cowbell sample | off-beat 8ths, accenting the groove |
| **Bass** | a pulsing **square** bass, root and octave, in 16ths or driving 8ths. Needs one small addition: a `BiquadFilter` lowpass (about 1.2 kHz, Q 4) on a bass voice. `tone()` has no filter today; the noise voices already use them, so it is a few lines. Played an octave higher than you'd think, so a phone carries it (the round-5 lesson) | root-octave gallop under the riff; follows the chords |

**The lead: the toy-room identity.** Two instruments, both already almost
in the file:
- **A "tin whistle" lead:** a `square` wave at 25% duty. That needs a
  `PeriodicWave`, about 10 lines. Short notes, a fast 6 Hz vibrato on held
  notes, slight pitch slides into the note (`tone`'s from → to already
  does slides). It carries the melody, a new one written for this game:
  short phrases, syncopated, with leaps of a fourth and fifth, a hook in
  bars 1–2 and an answer in bars 3–4.
- **The music box survives as the arpeggio.** The current sine-and-
  partials tine plays fast broken chords in 16ths, an octave above the
  lead. The bedroom's instrument is kept and made to run, which is the
  identity: the same toy, wound tight.

**Structure: about 48 s, not 19 s.** At 152 bpm, 32 bars is 50.5 s, so a
45 s run hears it about once, not three times:

| Bars | Section | Content |
|---|---|---|
| 1–2 | Intro | a ratchet wind-up (the jingle's) into the kick |
| 3–10 | A | riff and lead hook |
| 11–18 | A′ | the hook answered, with the arpeggio up an octave |
| 19–26 | B | a contrasting section in the relative major, bass in 8ths, lead in longer notes. A lift, not a breakdown |
| 27–32 | Turnaround | drums and a bass gallop, building back into A |

**Intensity layers.** The same loop, with voices gated on and off on bar
lines, through three gains on the music bus:

| Layer | When | Voices |
|---|---|---|
| **L0, explore** | no toy in reach | kick, snare, 8th hats, bass, the music-box arpeggio. Already driving, never lullaby |
| **L1, combat** | any live toy within `AIM_RANGE` (260 px) | adds the lead, 16th hats, the tin clank |
| **L2, the arena and the toy box** | from col 273, or P3's set piece | adds an octave-doubled bass and a crash on each 4-bar downbeat |

**Reacting to play:**
- **Toys near:** L0 to L1, decided each bar from a flag `update()`
  already has the data for (`aimTarget()` or any toy in reach). It drops
  back after 2 bars with no toy, so it does not flicker.
- **The climb:** while `player.climb`, drop the kick to beats 1 only, a
  "climb" texture, so the desk keeps its own feel inside the same track.
- **Low wind** (below 25): a lowpass on the music bus closes to about
  1.5 kHz, and a tin clank doubles the kick. The track sounds like it is
  running down. Nothing breathy, nothing that implies a throat, per
  `audio.js`'s rule.
- **The spread gun:** a 1-bar stinger (the arpeggio's top note up an
  octave), then the lead plays an octave up until you are hit.
- **Kill ducking:** keep it, but shallower (0.75, not 0.55). With a kick
  under it, a deep duck on every kill will pump.

**Levels.** The current track was balanced so its loudest note matched the
shot through a phone high-pass (`test-audio.js`, `[music]`). A drum kit
will be denser. Keep the music's RMS through the 300 Hz high-pass at or
below today's, and let the shot and the kill stay on top: those checks
exist and should gate the new track.

**Originality (hard rule).**
- Take the energy only:
  - tempo;
  - a minor key;
  - a busy rhythm section;
  - a hooky lead.
- Do not borrow from Metal Slug or Mega Man:
  - no melody;
  - no riff;
  - no bass line;
  - no drum fill;
  - no characteristic sound.
- Write the melody here, written out in `audio.js` as the current one is,
  and do the same "hum it once" check in FOR-FAHAD. Specifically avoid:
  - opening on a run up a minor scale from the tonic;
  - the "heroic fourth" leap on bar 1's downbeat, the most generic action
    opening.

### Cost and risk

**Medium.** Most of the work is writing:
- the sequencer exists;
- a filtered bass voice, a 25% duty square and three layer gains are small
  engine additions;
- the rest is composing, and re-balancing against `test-audio.js`.

**Risk to what works: low.** It touches no gameplay. The tests that pin
the current melody (`Music.MELODY`, its notes, loop length) will need
rewriting on purpose. Fahad's ears are the gate: offer two 8-bar sketches
before writing the whole 32.

## 6. Anything else that makes it dull

- **Text interrupts the action.** The hints appear in a box mid-screen,
  for example "A TOY ON THE RULER HAS RUN DOWN · BUMP INTO IT". They are
  correct and needed once, but they stay about 3 s after they're done
  (taste call 11). In a level this short, a box of words every few seconds
  in the first 15 s slows the start. Clear a hint the moment its action is
  done. **Small, low risk.** *Played.*
- **The rescue is the only story beat, and it is quiet.** Winding the toy
  up is a lovely idea. Make it a moment:
  - a 0.3 s hit-stop;
  - the wind sound;
  - the spread stinger (§5);
  - a burst of brass sparks.

  **Small.** *Opinion.*
- **No visible goal.** Nothing on screen says how far the toy box is.
  - A thin progress tick on the HUD, or a glimpse of the box at the start;
  - better, a camera "look" at the toy box during the 1.7 s jingle, then a
    pan back.

  **Small.** *Opinion.*
- **A new enemy type: a question for Fahad, not a proposal.** Variety can
  come from placement, combination, tuning and the set piece. I don't
  think level 1 needs a new type. The one gap the three toys leave is a
  threat **from above**, since all three live on the floor or a shelf. If
  after P1–P5 the level still feels flat, ask Fahad whether a fourth
  clockwork toy that comes from the air belongs in level 1 or should wait
  for level 2, for example a wind-up tin bird on a string from the
  ceiling, swinging, which is not on the banned list.

## 7. Top five, by impact for cost

| # | What | Fixes | Cost | Risk |
|---|---|---|---|---|
| 1 | **The new track** (§5): 152 bpm, kit, filtered square bass, tin-whistle lead, music box as arpeggio, 3 layers that react to toys near | "a lullaby", directly; makes every second feel faster without touching RUN | medium | low: no gameplay |
| 2 | **Re-place the toys for a 3–5 s cadence** (P1 + P2), including the desk top, the landing and the pencils, with the arena's load spread back | the 17.5 s gap, 75% running, an end-loaded difficulty | small to medium | medium: re-set the bot bands |
| 3 | **Let the gun be used** (F2) and **make the toys fight back** (P5) | fire held 2–9%, 3 enemy shots a run | small | medium: tune together, measure the sprayer |
| 4 | **The toy box set piece** (P3) | no event, an ending that is reached and not won | medium to large | medium |
| 5 | **The juice pass** (F1 + F3 + P7 + the rescue moment) | hits that don't register, a reward that is a word, no feedback for playing well | small | low |

**Order to build them in:**
1. **The music first.** It is independent of everything, fixes the most
   explicit complaint, and changes how every later playtest feels. Show
   Fahad two 8-bar sketches before the full track.
2. **Then F2 and P5 together.** They are constants and small behaviour
   fields. Tune them on today's map, so you know how dangerous one toy is
   before deciding how many to place.
3. **Then P1 and P2,** placement in `build-level.js`, re-running the flood
   fill, the flag-range rule and the bots, and logging the new bands on
   purpose.
4. **Then the juice pass.** It is cheap, and it pays off most once there
   are more toys to hit.
5. **Last, the toy box set piece,** built on a level whose pacing is
   already right, with its own flag and tests.

Between steps 3 and 4, put the build in front of Fahad. If the floor still
feels slow with the toys in the way, that is the moment to ask him the
speed question in F6, with the new numbers.

---

## 8. Improving the plan

*Added after Fahad read §1–§7 and asked "good plan, can it be improved?".
Written as a critic of the plan, not its author. Earlier sections are left
as they were; where I now disagree, they carry a **[Revised, §8.n]** mark.*

### 8.1 Where the evidence is weaker than it looked

- **The toy box is already locked.** `guarded()` keeps the box shut until
  its guards stop, which is stage C. P3 proposed a lock that exists. What
  the end lacks is *staging*: the guards are all awake and waiting, so the
  arena plays as a wall rather than a sequence. This makes P3 much
  cheaper (§8.4).
- **The person bot's 4–5 kills are partly the bot.** It caps its wait at
  6 s per toy and re-times its reaction on every change of target. The
  sprayer's 5 of 13 is the clean evidence that toys are optional.
- **The careful bot's 8% fire share is a ceiling, not a typical player.**
  It kills on the first frame it can, so it wastes no shots. A person
  fires more per toy. The finding still holds, because a person bot that
  fires 2–4% of the time is worse, but the target in §8.7 is set on both
  bots, not on the careful one alone.
- **"Locked to the beat"** in the music brief was a hope. Nothing syncs a
  shot to the beat. See the mark in §5.

### 8.2 What to cut, merge or split

| Item | Verdict | Why |
|---|---|---|
| P8, a second route | **Cut** | medium cost and a risk to the bookcase jack, for a level whose single line is still under-filled |
| P6(b), wind cogs from kills | **Defer** | healing cuts the tension P5 adds, and the keys already are the wind pickup |
| F5, re-framing the camera | **Drop**; keep the background motion as a later art round | the camera was tuned over many rounds, and touch has its own anchor |
| P1 + P5 + F2 | **Merge into one combat pass, done in two steps** | they are one balance problem: how many toys, how dangerous, how much gun. Tuning them apart means re-setting the bots' ranges three times |
| The juice pass | **Split.** Cheap feedback (hit flash, hints that clear when done, a pickup sparkle) rides along with step 2; the bigger feedback goes into a new "reasons to play well" item | the cheap half is under an hour and helps every playtest after it |
| P4, the desk drop | **Fold into the combat pass** as two placements, not a scripted piece | a jack behind you on the book pile is a placement; the lamp flicker is decoration and can wait |

### 8.3 What the plan was missing

**M1. The opening 30 seconds are a tutorial, not a hook.** *Measured:* in
the first 30 s the careful bot stops 4 toys, all in the first 10 s, then
17 s with none. Fahad's first impression of the game is formed exactly
there. The opening needs:
- one memorable beat inside 10 s. The soldier across the second duct
  (col 78) is already the best one. Add a mouse coming over the first
  duct's lip (P1), so the first jump is also the first fight;
- the new track's intro, a ratchet wind-up into the kick, landing on the
  first step the player takes.

This is P1 aimed, not a new item. It sets the order *inside* the combat
pass: fill the first 30 s first.

**M2. No reason to play again, and no reading of progress.** The clear
screen already gives a rank, your best time and your best rank. What it
doesn't give is anything *during* the run. Three cheap additions, all on
the HUD and never on an object in the room:
- **Split times at each flag,** "+1.4" or "−0.8" against your best run,
  shown for 1.5 s as you touch it. This is the strongest replay hook a
  short level can have, and it doubles as a sense of progress: four flags
  are four checkpoints you race. *Small*: the flags and the best record
  already exist; this stores four more numbers.
- **"Every toy" and "no collapse"** marks on the clear screen, kept with
  your best: two goals that aren't the rank.
- **The chain** (P7), moved into this item.

**M3. Surprise.** Every toy today is in view, or under its lid, before it
matters. One or two moments where the room itself acts would break the
pattern, using toys there are:
- a mouse that drops off the desk's edge after you have passed under it on
  the far side;
- a jack in the book pile, behind you.

Both must keep their tell, so a surprise is never a free hit: the mouse's
gather, the jack's judder. *Small*, as placements in the combat pass.

**M4. Repeating the same stretch after a collapse.** *Measured:* every
person-bot collapse is at cols 264–283, behind flag 4 at col 253. After
each collapse it waits out 1.1 s of the down animation, respawns, and
replays the same wall. Repetition of a hard part is a large share of what
"dull" feels like to someone who is failing. The fix is §8.4's staging,
which makes the arena a sequence you get further into, and keeping the
respawn short. Check the time from collapse to control as one of the
targets (§8.7).

### 8.4 The three proposals that touch decisions Fahad made

**#2: re-placing the challenge layout he signed off.**
- *Smallest version:* **add, don't move.** Four new toys in the empty
  stretches, and every signed-off toy left where it is:
  - a mouse at the first duct's far lip;
  - a soldier on the upper shelf at cols 106–110;
  - a mouse on the desk past the springboard;
  - a soldier at the landing past flag 3.

  The arena is untouched in this step.
- *Most of the gain:* it closes the 17.5 s kill gap and the 13 s with no
  toy on camera, which are the two biggest measured faults.
- *Ask Fahad:* "May I add four toys in the empty stretches: the first
  duct, the shelves, the desk top and the landing? Nothing you placed
  moves, and the climb up the chair stays toy-free."
- *De-risk:* the map tool's rules already refuse a toy that is floating,
  too near a flag or too near the spawn. Each new spot also needs the
  rule-2 contrast check: the desk is grey-green, not oak, and the mouse
  at col 94 is already the lowest-contrast toy, at 78% against a 70% bar.

**#3: changing the gun's spring from stage B.**
- *Smallest version:* `SPRING` 8 → **12**, and nothing else. A held
  trigger then runs 1.8 s instead of 1.2 s, and the rule "rewinds only
  with the button up" stays, so stage B's lesson stands.
- *Do it after P5,* the tougher late toys, not before: the spring was
  added because a free gun let a player stop toys before they acted. With
  toys that fire two-shot bursts, the sprayer still pays for holding fire.
- *Ask Fahad:* "The gun runs dry after 1.2 s of held fire, and players
  hold fire 2–9% of a run. May it hold 12 shots instead of 8, keeping
  the same rewind rule?"
- *Measure:* the sprayer must still collapse on at least 4 of 6 seeds.
  That range exists for this reason.

**#4: changing how the guarded toy box works.**
- *Smallest version:* keep the lock as it is. Change only the *order the
  guards wake up*. The bookcase jack's lid opens first; the second jack
  stays shut, and does not see you, until the first guard stops; then
  the soldier and the mouse. No toys spawn at run time, which was the
  costly part of P3. It needs:
  - a "dormant until" field on three existing toys;
  - a lid-lift moment, with a sound, when the last guard stops;
  - the music's arena layer (§5).
- *Cost:* **small to medium**, down from medium to large.
- *Ask Fahad:* "The toy box's guards are all awake at once now, and every
  collapse in the bots' runs is there. May they wake one after another,
  so the end is a fight you get further into, rather than a wall?"
- *De-risk:* a collapse resets the sequence to its start, from flag 4.
  Never more than one soldier awake in the arena, so nothing reads as a
  rank of soldiers. Re-run the person bot: it must still clear 6 of 6.

### 8.5 The riskiest proposals, and how to de-risk them

| Risk | Where | De-risk |
|---|---|---|
| **The bots' ranges move, and nobody can tell a good move from a bad one** | the combat pass | write the new target ranges (§8.7) **before** building, as the rounds plan did; a change that misses them is reverted, not re-banded |
| **The rank shifts** | more toys means more points; harder toys mean more collapses | keep the person bot's median at C, by re-scaling the toy share of the rank, not the letter bars. Ask Fahad taste call 2 at the same time, because he is being asked about toys anyway |
| **Phone play gets harder than desktop** | the touch camera holds him further left (`CAM_ANCHOR` 0.3), so toys appear sooner; the pads are less precise for timing a burst | run every bot on the touch camera too, and require the person bot to clear 6 of 6 there; taste call 3 (the rank on a phone) is the same question |
| **Readability on the desk and the shelf** | new toys on grey-green and on rulers | the rule-2 contrast check at every new spot; nothing new in the bullets' coral |
| **The music is too dense under the effects** | a kit under the shot and the kill | `test-audio.js`'s existing checks gate it (§8.6) |
| **The cushion and climbs become places to be shot** | a toy whose reach covers the cushion or the cable | no new toy may have a climbable or the cushion inside its `AIM_RANGE` while the hero is on it; a check in `build-level.js` |

### 8.6 The music: how to know it works without ears

**Measured bars**, all renderable offline the way `test-audio.js` already
renders the current track:

| Measure | Today | Target |
|---|---|---|
| Tempo | 100 bpm, 8ths | 152 bpm, 16ths |
| Melody notes a second, lead layer | 1.8 | 4–6 |
| Percussion onsets a second | about 3 (snare only) | ≥ 6 in L0, ≥ 9 in L1 |
| A kick on beat 1 of every bar | no | yes, and through the 300 Hz high-pass it peaks within 6 dB of the snare (the click is doing its job on a phone) |
| Loop length | 19.2 s | ≥ 45 s, with no 2-bar block repeated more than 4 times in a row |
| Music peak against the shot, through the high-pass | the existing check | the shot still at least as loud as the music's loudest moment |
| Music RMS through the high-pass | today's value | no more than 3 dB above it |
| Layers in a careful-bot run | none | L1 is on 40–70% of the run, and switches at most once every 2 bars |
| Originality (mechanical part) | the old melody | the new melody shares no 5-note interval run with the old tune or the jingle. This proves only that it isn't self-borrowed; the rest is Fahad's ears |

**What Fahad listens for**, in a 5-minute session:
- Does a foot start tapping within the first two bars?
- Does it sound like the same bedroom, through the music box and the tin,
  but wound tight?
- On the third time round, is it still welcome?
- When the first toy comes into view, does he notice the track lift,
  without it sounding like a switch?
- Are the shot and the kill still on top?
- Is it a tune he knows? He hums the first four bars once.

Two 8-bar sketches first, A and B, in the game, before the full 32 bars
are written.

### 8.7 How success is measured after the changes

Targets set before building, on the same bots and seeds as the
scorecard, desktop and touch camera both:

| Measure | Today | Target |
|---|---|---|
| Longest gap between two kills, careful bot | 17.5 s | **≤ 8 s**, except the chair climb (≤ 10 s) |
| Time with a toy on camera, careful bot | 45% | **≥ 65%** |
| Time with fire held | careful 8%, person 2–4% | **careful ≥ 18%, person ≥ 12%** |
| Shots the toys fire at the careful bot | 3 | **12–25** |
| Toys stopped by the sprayer | 5 of 13 | **≥ 50%** of the level's toys |
| Kills in the first 30 s, careful bot | 4 | **≥ 6**, and no 8 s stretch without one |
| Where the person bot's collapses fall (6 seeds) | all in cols 264–283 | **at least 3 sections have one, and no 20-column window holds more than 40%** |
| Person bot clears | 6 of 6 | **6 of 6**, on desktop and touch |
| Sprayer collapses | 6 of 6 seeds | **still ≥ 4 of 6**: holding fire is still not always right |
| Careful bot's time | 42.8 s | 45–52 s: more fighting, not more walking |
| Person bot's median rank | C | **C** |
| Time from collapse to control again | not measured | measured, and ≤ 2 s |
| Draw cost, p95 | 0.7 ms | ≤ 1 ms |
| Readability at every new toy spot | mouse at col 94, 78% | every spot ≥ 70% |

The first five rows are the "dull" numbers. Two together make a good
quick-look metric: the **kill-gap ceiling** and the **fire share**. If
both hit their targets and Fahad still finds it dull, the next suspect is
the speed question (F6), and the evidence will then be clean.

### 8.8 Revised top five, and build order

| # | What | Fixes | Cost | Risk | Needs Fahad |
|---|---|---|---|---|---|
| 1 | **The new track**, in two 8-bar sketches first, measured by §8.6 | "a lullaby" | medium | low | his ears on the sketches |
| 2 | **The combat pass**: four toys added in the empty stretches (§8.4 #2, M1, M3), the late toys made to fight back (P5), then the spring at 12 (§8.4 #3). Cheap feedback rides along: hit flash, hints that clear when done, a pickup sparkle | the 17.5 s gap, 2–9% firing, 3 shots a run, a weak first 30 s | medium (it was three smalls; together they need one re-banding) | medium, de-risked by §8.5 and §8.7 | two yes/no questions |
| 3 | **The guards wake in turn** (§8.4 #4): no spawning, a dormant field, a lid moment, the arena music layer | the wall at the end, repetition after collapses, no ending event | small to medium | medium | one yes/no question |
| 4 | **Reasons to play well**: flag splits against your best, the chain, "every toy" and "no collapse" marks, a bigger spread gun (F3) and rescue moment | no replay pull, no sense of progress, a reward that is a word | small | low | none: HUD and sound only |
| 5 | **The room comes alive** behind the play band (F5's background motion, the cut R5 items) | still frames, empty wall | medium | low to medium (rule 2) | none |

**Cut from the plan:** the second route (P8), wind cogs from kills
(P6(b)), and re-framing the camera (F5's camera half).

**Build order:**
1. **Ask Fahad the three questions together** (§8.4): adding toys, the
   spring, and the guards waking in turn. Ask taste call 2 (the rank)
   alongside them, because the answers interact. Meanwhile **write the
   music sketches,** which need no answer.
2. **Write the §8.7 targets into the rounds plan** before anything is
   built.
3. **The combat pass,** in this order:
   1. P5, on today's map;
   2. the four added toys, first-30-seconds first;
   3. the spring at 12, last.

   Measure after each step against §8.7, with the cheap feedback riding
   along.
4. **The guards in turn.**
5. **Reasons to play well.** This one could run alongside step 4: it
   touches only the HUD and the clear screen.
6. **Fahad plays it.** If the kill-gap and fire-share targets are met and
   it still feels slow, ask him the speed question (F6), and whether a toy
   from the air belongs in level 1 (§6).
7. **The room comes alive** last, as an art round.

---

## 9. Going further

*Added after Fahad approved §8 (yes to the four toys, the 12-shot spring
and the guards waking in turn) and said: "this is good, but still doesn't
feel very exciting". §8 is now the baseline. This section asks what would
make level 1 a game you can't put down.*

*It is in two clearly separate halves:*
- *§9.3, **within the limits**: placement, behaviour tuning of the three
  toys there are, set pieces, presentation;*
- *§9.4, **questions for Fahad**: new verbs, new mechanics, a new enemy
  type and RUN, each with its cost and risk.*

*The hard content rules are not in question anywhere.*

### 9.1 Three new measurements

The same bots and seeds as before, with a frame hook. All **measured**.

| Measure | Careful (6 seeds) | Person (6 seeds) |
|---|---|---|
| Enemy bullets that came within 14 px of the hero | 2–4 | 8–18 |
| ...of which hit | **all but one** (2–3 hits) | **nearly all** (9–18 hits) |
| Lowest wind in the run | 50 on 5 seeds | **0**, every seed |
| Times the wind dropped below 50 | 0 on 5 seeds | 4–6 |
| Kills made in the air | 4–5 of 12 | 0 of 4–5 |

What they say:

1. **There are no near-misses.** A bullet that comes close hits. The
   toys fire one slow shot at a time at an 18×40 hero, so the shot either
   never gets near or connects. Dodging isn't part of the game, which
   means the most exciting feeling in an action game, *that was close*,
   never happens.
2. **Wind is binary.** A good player is never in danger: the careful bot
   never drops below half. A struggling one falls straight through to
   zero, four to six times a run. There is no middle where you're hurt,
   fighting back and recovering. That middle is where comebacks live.
3. **Shooting in the air already happens** for a good player, 40% of
   their kills. It's a strength to build on, not a gap.

### 9.2 Why §8 alone will still feel flat

§8 fixes *density*: more toys, more often, firing more. It leaves the
moment-to-moment loop as it is, and that loop is the problem:

> **Every two seconds today, the player:** holds right. When a toy comes
> into reach, holds fire. The gun aims itself, the toy stops, and they
> walk on.

The aim is automatic. Dodging doesn't happen. Wind only goes down, so
there is nothing to gain by being bold. The gun never gets stronger past
the one spread gun, which is lost on the first hit. A denser version of
that loop is busier, but not more exciting. Excitement needs **decisions
under pressure, with a payoff for boldness:**
- *push on or hold back*;
- *jump the shot or take it*;
- *dive in for the kill that saves me*.

Each proposal below is aimed at one of those.

### 9.3 Within the limits

**A1. Toys that arrive, not toys that wait: a tension curve in every
section.**
- *Problem:* every toy is visible and stationary before it matters
  (*played*). A section has no shape: you see the problem, then solve it.
- *Change:* generalise the "dormant until" field that §8.4 builds for the
  toy box, and use it everywhere. Each section gets a small arc:
  1. **intro:** one toy, in view;
  2. **build:** a second *arrives*: a mouse scuttles out from under the
     bookcase or the chair, a soldier steps off a shelf edge, a jack's lid
     bursts on a box you'd taken for scenery;
  3. **peak:** two at once, from two heights;
  4. **release:** a key, a flag, a beat of quiet, with the music dropping
     to L0.

  Every arrival keeps its tell (the mouse's gather, the soldier's wind,
  the jack's judder), so it surprises without being unfair. Nothing arrives
  in step or in a line.
- *Cost:* **medium**, mostly design. The mechanism is §8's.
- *Risk:* **medium.** Arrivals behind the player must never fire from off
  screen; the existing check holds.
- *Target:* every section between flags has at least one arrival. The
  person bot's hits are spread over at least 5 sections.

**A2. Bullets you can dodge.**
- *Problem:* no near-misses at all (§9.1). *Measured.*
- *Change:* behaviour tuning of the toys there are. Fewer instant single
  shots; **readable patterns:**

  | Toy | Pattern |
  |---|---|
  | Jack | when it's up, a **fan of three** slower shots (about 130 px/s) along fixed angles: a jump over the low one, a duck under the high one |
  | Later soldiers | their burst (P5) fired in a **low-high pair** that you hop between |
  | Mouse | its charge leaves a beat at the end where it's open to a shot |

  Slower and more numerous beats fast and single: it can be read, so it
  can be dodged.
- *Cost:* **small to medium.**
- *Risk:* **medium.** Rule 8 holds; the bullets keep their coral look.
  Check the phone: slower bullets help on touch.
- *Target:* for the person bot, **at least 2 near-misses (within 14 px,
  no hit) per hit taken**. Today it is about 0.

**A3. Crossfire: toys combined on two heights.**
- *Change:* placements only:
  - a jack on the upper shelf (cols 104–110) firing down while a mouse
    charges along the floor below;
  - two soldiers on different levels at cols 239–250 rather than both on
    the floor.

  The aim already reaches diagonally up, so the player chooses which
  threat to take first. That choice, made every few seconds, is the loop.
- *Cost:* **small.** *Risk:* **low to medium.**
- *Target:* at least 4 places in the level with two live toys on two
  heights at once.

**A4. Risk and reward in the map.**
- *Change:* placements:
  - keys where a bold player can take them: on a shut jack's lid, in the
    middle of a duct's jump arc, at the far end of a mouse's runway;
  - a safe route that passes them by.
- *Cost:* **small.** *Risk:* **low.**
- *Target:* every key in the level is optional. The careful bot takes at
  least half; the walker takes fewer.

**A5. Two more set pieces from things that exist.**
- **The ruler launch over a firing line.** The springboard throws him high
  over the pins. Put two toys under the arc, a mouse and a soldier, so the
  launch becomes a **shooting run in the air**. The aim follows, and air
  kills are already a strength (§9.1). *Small. Risk: low;* the landing
  stays clear.
- **The lamp flickers.**
  - For a stretch on the desk, the desk lamp (`DESK_LAMP`) stutters off
    and on.
  - In the dark beats, the play band is lit only by the muzzle flash and
    by each toy's tell: the soldier's key glints as it winds, the mouse's
    eyes catch light.
  - One section, 6–8 s, with the music dropping to drums.

  *Medium.* *Risk: high for readability.* Rule 2's contrast checks must
  hold in the "on" beats, and the dark beats must never hide a toy that
  can hurt you without a lit tell. If it fails that check, cut it.

**A6. Show power growing, with the tools there are.**
- *Change:* tie §8's chain into the feedback:
  - each link of a chain adds a frame of hit-stop, more shards and a step
    up in the kill's pitch;
  - at ×4 the music's lead jumps an octave until the chain breaks.

  The player hears and sees themselves getting better within a run.
- *Cost:* **small.** *Risk:* **low.**
- *Target:* the careful bot reaches ×3 at least three times a run.

**A7. Toys that make situations, not just targets.**
- **The key-carrier.** A mouse runs a brass key towards a wound-down rusty
  soldier further along. If it gets there, the soldier winds up and
  joins the fight. Stop the mouse and the key is yours.
  - It's a **race with a visible stake**, using two existing toys and the
    existing key.
  - It's behaviour work, not a new type. The mouse carries, the soldier
    starts dormant.
  - It reads in this game's own clockwork language: winding is the
    premise.
  - *Medium.* *Risk: medium.* The run-down soldier must not look like the
    rescue toy: it must be visibly a rusty one, slumped.
- **The jack as a platform.**
  - A *shut* jack can be stood on.
  - When its lid lets go with him on it, he's thrown up like the
    springboard.
  - A threat becomes a way up, and a careful player can use its timing.
  - *Small to medium. Risk: medium:* room rule 7 (it must look
    standable, and a shut jack's lid does) and the flood fill.
- *Target:* each situation is resolved in at least two different ways
  across the bots' seeds.

### 9.4 Questions for Fahad

Each goes beyond a standing limit. I recommend trying the strongest
three **behind toggles in the pause menu**, which already holds "Screen
shake: off". Then Fahad can play the same level with and without each one
before anything is decided.

**Q1. Wind that runs down, and kills that wind you up.** *(A new mechanic.
I recommend this most.)*
- *What:*
  - wind falls slowly while you play, about **1 a second**;
  - every toy you stop gives some back, **+8**, or **+14** for a kill
    inside 60 px;
  - keys stay at +50.
- *Why:* it changes the loop at its root.
  - Standing still costs you.
  - Pushing on and fighting pays.
  - A hurt player recovers by being *bolder*, not more careful.

  That is the comeback curve §9.1 found missing. It's the soldier's own
  premise, a clockwork toy running down, turned into the core pressure.
  **This reverses my §8.2 deferral of P6(b):** healing on kills lowered
  the tension *on its own*. With a drain, it is the tension.
- *Cost:* **small** in code. **Medium** in balance: every bot, the rank
  and the key placements need re-tuning.
- *Risk:* **high to balance; low to the build.**
  - The climbs and the cushion must pause the drain, or the desk becomes
    a timer.
  - The walker bot will now fail sooner, which is fine.
- *Target:* the careful bot's wind dips below 50 at least twice a run and
  recovers. The person bot's collapses don't rise, and its kills rise to
  at least 9.

**Q2. The spring lunge: a dash.** *(A new verb.)*
- *What:*
  - a short burst forward, about 0.25 s at 420 px/s, once on the ground
    and once in the air;
  - he can't be hit by bullets in its first 0.15 s, so you **lunge through
    a shot**: the near-miss verb A2 sets up;
  - it costs 4 wind if Q1 is in;
  - a key on keyboard (K or X) and **a fourth pad on touch**.
- *Why:* movement today is run and jump. The lunge makes speed something
  the player *does*, which is the honest answer to "it feels slow" without
  touching RUN.
- *Cost:* **medium to large.**
  - 3–4 new poses in the pose system, to the README's standard;
  - a fourth touch pad;
  - `build-level.js` must model the lunge's reach, or it can skip the
    springboard pins and break the desk.
- *Risk:* **high to the map rules:**
  - the gaps are tuned to a jump's reach;
  - the lunge must be stopped on climbs and the cushion, and limited so
    every rule still holds.
- *Target:* the person bot (given a lunge rule) uses it at least 10 times
  a run. Near-misses per hit taken reach at least 3.

**Q3. Overwinding: a charge shot that comes out of the spring.** *(A new
mechanic; no new button.)*
- *What:* with the spring full (12, as approved), keep the fire button up
  for a further 0.8 s and the spring **overwinds**, with a glint and a
  tightening ratchet. The next shot is a heavy cork that:
  - goes through toys;
  - knocks a soldier back a tile;
  - opens a shut jack's lid.
- *Why:* it makes *not* firing a choice with a payoff, which is the
  decision the spring was built to create, made exciting instead of
  merely rationed.
- *Cost:* **small to medium:** one bullet kind, one sound, a glint.
- *Risk:* **low.** It rewards the rhythm the spring already asks for.
- *Target:* the careful bot (given the rule) lands at least 2 overwound
  kills a run, at least one through two toys.

**Q4. Power that grows over the run.** *(Changes Fahad's decision 6: the
spread gun is lost on any hit.)*
- *What:* three run-down toys instead of one, placed through the level.
  Each one wound up adds a tier:
  1. spread;
  2. a faster spring;
  3. pellets that go through.

  A hit costs **one tier**, not all of it.
- *Why:* today the gun's peak is reached at col 109 and usually lost at
  the next hit. A run should build to a peak at the toy box.
- *Cost:* **medium:**
  - two more rescue toys (the same toy, placed);
  - tiers, their sounds and HUD.
- *Risk:* **medium.** It makes the end easier for a good player; P5's
  tougher late toys balance it.
- *Target:* the person bot reaches tier 2 and holds a tier for at least
  40% of the run.

**Q5. A near-miss reward.** *(A small mechanic.)*
- *What:* a toy's bullet passing within 6 px without hitting:
  - plays a bright tin "zip";
  - puts one shot back on the spring;
  - extends the chain.
- *Why:* it makes A2's dodges felt, which is the "that was close" feeling.
- *Cost:* **small.** *Risk:* **low.**
- *Target:* at least 5 near-misses rewarded in a person-bot run.

**Q6. The last turn: a comeback at zero.** *(A small mechanic.)*
- *What:*
  - when wind hits 0, once per flag, he doesn't fall at once;
  - he totters for 1.5 s on the last turn of his key, slowed, the music
    filtered right down;
  - if he stops a toy in that time, he's back on 25;
  - if not, he collapses as now.
- *Why:* every collapse becomes a moment of drama first, and some become
  comebacks. In the clockwork terms of the game, the last turn of the
  spring.
- *Cost:* **small to medium:** a state, a pose blend, a sound.
- *Risk:* **low to medium.** It interacts with the rank's collapse count:
  saved, so not counted.
- *Target:* about 1 in 3 of the person bot's would-be collapses saved.
  Fahad notices it the first time without being told.

**Q7. A boss at the toy box.** *(A new enemy type.)*
- *What:* when the guards are stopped (§8.4), the toy box isn't the end.
  The big event is a **wind-up tin carousel** that starts turning on the
  floor in front of the bookcase:
  - its riders are tin horses on poles: moving platforms you can ride,
    and that fire on each pass;
  - its weak point is the brass crank on top, reached by riding a horse
    up;
  - it speeds up in three phases as it winds tighter;
  - stopped, it runs down with the longest ratchet in the game, and the
    box's lid lifts.
- *Why:* both of the genres Fahad named end a stage with a boss. It is
  the single biggest "event" a first level can have, and this one is
  movement and shooting at once.
  - The carousel is a common toy;
  - nothing on the banned list;
  - no uniforms, no figures in ranks: horses, not soldiers.
- *Cost:* **large:**
  - the biggest drawing in the game, in the pose system;
  - moving platforms the physics doesn't have yet;
  - phases, tests and a bot that can beat it.
- *Risk:* **high** to the schedule; **low** to what already works,
  because it is an addition after the existing arena.
- *A cheaper alternative,* if a boss is too much: a **spinning top** that
  sweeps the arena floor on a timer. It's a hazard you jump, and a new
  type but small.
- *Target:* the person bot beats the boss in 30–45 s; its collapses there
  don't exceed the arena's today.

**Q8. Toppling block stacks.** *(A new mechanic.)*
- *What:* an alphabet-block stack takes 6 hits and topples forward. The
  blocks crush a toy behind it and leave a low step. The letters stay
  single, as the rules require.
- *Why:* it lets the player change the room and set up a kill, the kind
  of situation the toys alone can't create.
- *Cost:* **medium.** *Risk:* **medium to high.** The map changes mid-run,
  so the flood fill and every rule must hold with the stack both standing
  and fallen.
- *Target:* the careful bot (given the rule) topples one at least once a
  run.

**Q9. RUN = 190.**
- *My recommendation: don't change it.* The lunge (Q2) and the drain (Q1)
  answer "slow" where it lives, in what the player chooses to do.
- If Fahad wants to try it anyway, try **205**, not more. `build-level.js`
  reads RUN, so every gap and the whole map re-check against it
  automatically. The run cycle's foot slip, already 83 px/s of foot
  against 190 of body, will get worse.
- *Cost:* small in code, large in re-verification. *Risk:* medium.

**Q10. Manual aim.** *Not recommended.* Auto-aim keeps phone play fair,
and it was built and tested over many rounds. The expression it lacks is
better supplied by choosing *when* to fire (Q3) and *where to be* (Q2,
A2, A3).

### 9.5 What the best first levels do that this one doesn't

My opinion, with where each is answered:

| What the genre does in level 1 | Here today | Answered by |
|---|---|---|
| Something spectacular in the first 10 seconds | one soldier, stopped in under a second | §8 M1, A1, the music's intro |
| Toys keep coming; the screen is rarely empty | a toy on camera 45% of the time | §8 combat pass, A1 |
| Threats you can read and dodge | no near-misses | A2, Q5 |
| A mid-level event | the desk climb, which is why Fahad likes it | A5, A7 |
| A boss | an arena | §8.4 staging, Q7 |
| The environment reacts to you | nothing breaks or moves | Q8, A7 (the jack as a platform), F5 |
| Power that grows | one spread gun, lost on a hit | Q4, A6 |
| A signature movement verb | run and jump | Q2 |
| Fast, pumping music | a lullaby | §5, §8.6 |

### 9.6 How we'd know it worked

These add to §8.7's targets, on the same bots and seeds, desktop and touch.
The bots need a rule for each new verb before they can be measured.

| Measure | Today | Target |
|---|---|---|
| "Things that ask for a decision" per 10 s (a toy arriving, a shot to dodge, a key at risk, a hazard), careful bot | about 2 | **≥ 4** |
| Near-misses per hit, person bot | about 0 | **≥ 2** (A2); **≥ 3** with Q2 |
| Wind curve, careful bot | never below 50 | **dips below 50 at least twice and recovers** (Q1) |
| Person bot's collapses that were nearly avoided (wind back above 25 within 5 s of a low) | not measured | **≥ 1 a run** (Q1, Q6) |
| Kills in the air, careful bot | 4–5 | **≥ 6** (A5) |
| Chain ×3 or more, careful bot | — | **≥ 3 a run** (A6) |
| Power held, person bot | spread, usually lost at the next hit | **a tier held ≥ 40% of the run** (Q4) |
| Sections where the person bot is hurt | the last two | **≥ 5** |
| Fahad, after a run | "dull" | **he starts a second run without being asked**, and names a moment from the first |

The last row is the real one. The others are how a session without
Fahad's hands can tell whether the build is heading the right way.

### 9.7 The changes that would most transform it, ranked

| # | Change | Limits | Why it ranks here | Cost |
|---|---|---|---|---|
| 1 | **Wind runs down, and kills wind you up** (Q1) | **question for Fahad** | it changes what the player does every two seconds: push, fight, recover. Nothing else on this list does that alone | small code, medium balance |
| 2 | **Toys that arrive, and bullets you can dodge** (A1 + A2) | **within the limits** | every section gets a shape, and "that was close" exists for the first time | medium |
| 3 | **The spring lunge** (Q2) | **question for Fahad** | a movement verb that is speed and dodge at once; answers "slow" without RUN | medium to large |
| 4 | **A boss at the toy box: the carousel** (Q7) | **question for Fahad** (a new enemy type) | an ending that is an event; the cheaper spinning top if not | large (small for the top) |
| 5 | **Power that grows, and overwinding** (Q4 + Q3) | **question for Fahad** (changes decision 6; a new mechanic) | the run builds to a peak, and not firing becomes a choice with a payoff | medium |
| 6 | **Crossfire, the ruler launch and the key-carrier** (A3, A5, A7) | **within the limits** | situations, not targets, built from the three toys there are | small to medium |

**If every question is answered no,** the within-the-limits path is still
a real step up: §8, then A1 + A2, then A3 + A5 + A7, then A6.

**Suggested order if Fahad says yes:**
1. **Q1, behind a pause-menu toggle,** on the §8 build. It's the cheapest
   test of the biggest idea: one session of Fahad playing with it on and
   off decides it.
2. **A1 + A2**, the within-limits core.
3. **Q2 and Q3, behind toggles,** then decide.
4. **Q4.**
5. **Q7 last.** It's the largest piece of work, and it is best designed
   once the hero's final verbs are known.
