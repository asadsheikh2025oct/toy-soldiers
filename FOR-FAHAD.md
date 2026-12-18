# For Fahad: what only you can do

*One session, about 20 minutes, in this order. Round 13, the last of the
level 1 rounds, re-checked everything on `ex-r12` and changed nothing in the
game. Everything below the line "Record" is the history: your answers and
each round's notes, kept as they were.*

**Where it stands (round 13, the last check):**
- Everything that was promised to hold, holds:
  - every test passes, twice;
  - the test bots play exactly as at the last round;
  - every hard rule holds.
- **But the plan's own targets are mostly missed: 4 of 15 met, 11 missed.**
  This isn't new. Each miss was reported in its round, and several moved a
  long way. The level is much busier than it was, but by the numbers it is
  not yet the level the plan's table describes. The table is in
  `EXCITEMENT-REPORT.md`, at the top.
- **One new small miss:** with the carousel on, the music's lead layer
  plays 74% of a phone run, against a band of 40–70%. You won't hear it as
  a fault. It's for the coordinator.

**Before you start:**
- In the game's folder run `npx serve -l 8082 .`, then open
  **http://localhost:8082**. (Any free port works; 8082 is the one the
  project is set up for.)
- Turn the sound and the music on (🔊 and ♪, top right).
- If you have ever run the test suites in your own browser, the game may
  have stored a fake best time. Run `localStorage.removeItem('ts-best-1')`
  in the console on the game's page, so the first "NEW BEST" you see is
  real.

## 1. Play it cold (6 minutes)

Play level 1 once, start to finish, without reading anything else here.
Both switches are on, as the game ships. Just play.

Afterwards, one thing to note down: **a moment you remember from that
run.**

## 2. Each switch, off and on (5 minutes)

Press **P** to pause. Two lines under "PAUSED" are the switches. Each takes
effect from the next start (**R**, or Play again).

- **"Wind runs down" (U).** On: the wind slides slowly toward the quarter
  mark on the bar, and only keys wind you back up. Off: the wind only falls
  when you are hit, as before round 8.
- **"Carousel at the toy box" (C).** On: when the three guards are down,
  the carousel wakes and you fight its tin spider. Off: the box opens as
  soon as the guards are down.

Play a stretch with each one off, then on again. **Which stay?** For each:
keep it, or take it out.

## 3. The boss and its finish (4 minutes)

Both switches on. Play to the toy box and stop the three guards.
- The carousel wakes, rolls off the bookcase and lands; the spider pops up.
- **Hit the spider 7 times,** only while it runs across the front with its
  eyes showing. Jump its low webs. Stand back: close in, the webs are hard.
- **The 7th hit:** a short freeze, the music cuts out, the carousel grinds
  to a stop as its tune runs down, a beat of silence, then the clear jingle
  when you step into the box.

Does the fight feel like the end of level 1?

## 4. Listen (2 minutes)

Do the fight once more, this time listening.
- **The carousel's tune:** "ding-DONG, ding-DONG" (A up to D, B up to E),
  one step higher and a bit faster with each hit.
- **The finish:** the tune winding down, the silence, then the jingle.

## 5. Your open questions

**None left.** You answered them all on 2026-12-18 (in "Answered" under
Record, below). Three of your answers are changes, for round 13b:
- the carousel's touch softer;
- the spider's eyes red;
- the clear screen's faint grey lines made easier to read.

## 6. The real test

**After your first full run, did you feel like playing again straight
away?** That's the real test of whether the level is exciting. Write yes
or no, and the moment from your first run you noted in step 1.

Answer in `FAHAD-NOTES.md`, or just tell me.

---

# Record

*Everything below is the history, kept as it was: your answers, and each
round's notes for you, newest first. The older "The session" section is
kept below, renamed: the one above replaces it.*

## Round 13b: your three changes (2026-12-18)

You asked for three things after round 13. Two are in; one was built and
then taken back out.

**The spider's eyes are red now** (you: "make the eyes red"). They are a
deep red, `#c81e2e`, instead of the keys' gold. They are clearly darker than
the coral on a web's knot (which means "this hurts"), and nothing like the
gold. As before, they show only while it faces you, which is when you can
hit it. The two eye pixels are the only change to the drawing. See
`scorecard/ex-r13b-eyes-before.png` and `-after.png`.

**The clear screen's faint lines have a dark strip behind them** (you:
"yes"). These are the marks row ("every toy: not yet …") and the last line
("for a better rank: …"). Each now sits on the same dark band the hints
use, so the grey reads over the brightest bit of the room behind it. The
words, size and colours are the same. See `scorecard/ex-r13b-clear-before.png`
and `-after.png`.

**Touching the carousel is NOT softer yet** (you: "make it softer").
The softer touch was built and met every target set for it:
- one knock, then he is pushed clear of it, then 2.5 s before it can hurt
  him again;
- walking into it from full wind left 75 wind instead of 50, and standing
  in it no longer empties you;
- the test player still clears 6 of 6, with the same rank.

It was taken back out because it let a reckless player rank higher. A
player who only holds fire and runs never beats the carousel, but with the
softer touch it collapses once instead of twice before getting stuck, so
its score rose from a C to a B. The game's own rule is that such a player
never rates above C. The rule is kept, so the change is out.

**The choice is yours:** keep the carousel's touch as it is, or have the
softer touch anyway and let that reckless run score a B. It is ready to go
back in if you want it.

**Answered (2026-12-18):** "Leave it". The carousel's touch stays as it is,
and the softer touch is not going back in. Closed.

**Answered (2026-12-18):**
- Whether the spider's red eyes still look like a toy's: "the eyes look
  fine". Closed.
- After your first full run, did you feel like playing again straight away:
  "no not really". Recorded; nothing is changed for it yet.

**The "Play again" button has moved down a little, on every screen.** On a
phone it used to cover the bottom of that last line (it had done so since
before this round). It now sits lower, clear of the words, and still
fully on screen. See `scorecard/ex-r13b-again-before.png` and `-after.png`.

## Answered (2026-12-18, after round 13): the session's open questions

In your words, relayed by the coordinator:
- **The boss's size on a phone:** "keep the boss as is for now".
- **Touching the carousel** (empties the wind in about 3 s): "make it
  softer". A change, for round 13b.
- **The spider's eyes** (the keys' gold): "make the eyes red". A change,
  for round 13b.
- **Whether the spider at the back reads as behind:** "its fine for now".
- **Whether the tune is too shrill by the end, and whether A D B E reminds
  you of a tune:** first "need to check". Then, after listening to the fight
  and the finish in your own Chrome: "yes i heard it, the tune is fine".
  Both closed.
- **Running past toys:** "its fine for now".
- **The rusty soldier's hat:** "its fine for now".
- **The clear screen's faint grey lines** (round 12's S3): "yes", try a
  lighter grey or a dark strip. A change, for round 13b.
- **"Do you start a second run?"** wasn't clear. It now reads: "After your
  first full run, did you feel like playing again straight away? That's the
  real test of whether the level is exciting."

Round 13 stayed verification only, so none of the three changes is built
there.

## Round 12: the cold review's fixes (2026-12-18)

A fresh reviewer played the whole level cold, with every switch on, on a
desktop and on a small phone. It found nothing wrong with how the level
plays. It asked for five small fixes, and none of them changes how the game
plays: the bots play exactly as before, run for run.

**What you might see, and only on a small phone (568 wide, like an iPhone SE
on its side):**
- **"spread" now sits under the wind bar,** on a small dark label like the
  chain's. On that phone it used to run in under the music button.
- **The pause screen's switches are a size smaller,** and sit between the
  pads. "Carousel at the toy box" used to run under the fire pad, so a tap
  on its end paused nothing and fired instead. Now every corner of every
  switch can be tapped.
- On a bigger phone or a computer, nothing has moved by even a pixel.

Before and after, at 568 wide: `scorecard/ex-r12-hud-*`,
`ex-r12-split-*` and `ex-r12-pause-*`.

**The three tests that always failed now pass, and the game didn't change:**
- **Two of them** asked whether a player who just runs and holds fire gets
  punished. They measured with the carousel off, and then that player gets
  through with a B. You said the carousel stays ("Yes, it stays", 2026-12-18), so they
  now measure the game as it ships. With the carousel, that player never gets out: he
  collapses on every try and ranks C or D. With the carousel off, they would still fail: that runner
  gets through with a B. Those figures are printed beside them, as a fact
  about the level, not counted as a pass.
- **The third** asked whether your aim switch matters. It counted the wind
  lost over the whole run, and most of that is lost at the toy box, for as
  long as the test lets the run go on. It now counts the wind lost before
  the guards, where the aim decides it. Planted aim (yours) costs the
  runner 225 there, free aim 25.
- **And the school bag:** its record for the coverage test now reaches as
  far as its left strap really does. Not one pixel of it changed.

**And a few words, on every screen size.** None of them changes play:
- **"KEYS WIND YOU UP"**, once a run: the first time your wind drops under
  half while a key you haven't taken is in view. It is the one thing the
  game never said in words. It goes when you take a key.
- **"SPREAD GUN · UNTIL YOU ARE HIT"**, once, just after you wind up the
  toy on the ruler. It goes when a hit takes the gun.
- **"KEEP CLEAR OF IT"**, the first time touching the carousel costs you
  wind. Touching it still costs the same.
- **The cushion's hint** now says "SOFT CUSHION!" instead of "SOFT!".
- **The wind bar's blue** (held by the wind running down) now comes back at
  once if you switch "Wind runs down" off and on again on the pause screen.
  Before, it stayed gold until the wind moved.

Each waits for any other hint to finish. Stills:
`scorecard/ex-r12-hint-keys.png`, `-spread` and `-carousel`.

**One thing tried and taken back:** the reviewer suggested making the clear
screen's two small lines (your marks, and "for a better rank") the same size
as the lines above them. At the bigger size the dim grey "not yet" marks
don't stand out enough from the brightest bits of the room behind them, so
it went back as it was. It may need a lighter grey or a dark strip behind
it. That is for a later round, if you'd like it.

Nothing here needs you. The reviewer's other questions (Q2 to Q5 in
`REVIEW-EX-R12.md`: running past toys, the carousel's size on a phone, the
rusty soldier's hat, touching the carousel) are still yours.

## Round 11b: the boss's big finish (2026-12-17)

Built from idea #1 you approved and reviewed, with the new carousel tune you
asked for; committed once the review re-checks it. It is all sound
and one freeze: nothing about how the fight plays has changed.
- **The carousel's tune climbs with every hit.** Its little music-box tune
  (four new notes, below) goes one step higher with each hit, and
  faster, in step with the spin: from 2 notes a second at the start to about
  6½ before the last hit. It stops climbing there, so it never gets shrill.
- **The 7th hit:**
  - the game freezes for a quarter of a second (other hits don't freeze);
  - the level music cuts out at once;
  - as the carousel grinds to a stop, the tune winds down like an overwound
    music box: its notes run down two octaves, slower and slower;
  - a short beat of silence;
  - then the clear jingle, when you step into the toy box. If you get there
    before the silence is over, the jingle waits for it.
- **The music stays off** after the last hit until you clear the level or
  start again. If you collapse before reaching the box, it comes back when
  you get up at the flag.
- **The switch:** the same one, "Carousel at the toy box" (C). Off, the level
  is exactly as before.

**The carousel's tune is new** (you said "Yes, replace it"). The old four
notes were the start of the second line of the Tetris song. The new ones go
"ding-DONG, ding-DONG": A up to D, then B up to E, round and round, a bit like
a chime. It climbs a step with each hit, as before, and the freeze, the music
cutting out and the wind-down are unchanged.
- **Why it's clear:** a test holds every four notes in a row of it, at every
  hit, against 33 tunes we know (Tetris, nursery songs like Twinkle and Frère
  Jacques, waltzes like Over the Waves and the Blue Danube, Für Elise, The
  Entertainer, Big Ben's chimes, and Mario, Zelda, Final Fantasy and
  Pac-Man). None of them has those four notes in that shape. The old tune
  fails that test, as it should.
- The test only knows the tunes in it. If the new one reminds you of
  anything, say so.

**And: is the tune too shrill or too busy by the end?** By the last hit it
plays about 6½ quick high notes a second, quietly. Exciting, or does it get on
your nerves after a few tries?

**To hear it:**
1. In the game's folder run `npx serve -l 8082 .`, then open
   **http://localhost:8082** and turn the sound and music on.
2. Pause (P) and check the line "Carousel at the toy box: on (C)". If it
   says off, press C and reload the page (it is on unless you turned it off).
3. Play to the toy box and stop the three guards; the carousel wakes. Listen
   to its tune climb as you hit the spider, and to the finish on the 7th hit.

## Round 11: the carousel and its tin spider (2026-12-17)

Built from the design you approved, and waiting for its review.
- **When the three guards at the toy box stop,** the carousel on top of the
  bookcase waits a moment, then wakes:
  - its key clicks and its lights flicker on;
  - it trundles off the end of the bookcase and lands on the floor;
  - the spider pops up.

  The box stays shut until the spider is beaten. The landing never hurts
  you.
- **Hit the spider 7 times.** It can only be hit while it runs across the
  front with its two little eyes showing. At the back it hops your shots,
  and it hides inside every few seconds. None of this has a warning.
- **It throws low webs** along the floor: jump them. They come faster and
  more often with every hit, and a web costs a quarter of your wind, like a
  bullet.
- **The carousel spins faster with every hit,** its lights and music-box
  notes speeding up with it. On the 7th hit it grinds to a stop: the lights
  go out one by one, the canopy sags and the spider ends on its back. There
  is no life bar.
- **The switch:** "Carousel at the toy box" on the pause screen (C). It
  takes effect from the next start (R, or Play again). Off, the level is
  exactly as before.

**The fight takes about 22 seconds** for the person-like test bot, and it
faces about 9 webs. The careful bot takes 11.4 s. That's a little over your
"15–20 seconds is fine", so it's a question for you (below).
- **Why this replaces "about 12 seconds".** You accepted a shorter fight
  on a figure of 11.7 s. The review then found the person-like bot was
  cheating: it fired before the spider popped up, at a spider no person
  could see coming. 3 of its 7 hits came that way. Fixed, it takes
  21.7 s, so the shorter fight you accepted no longer applies.
- **Nothing was changed to make the fight longer or shorter.**

**Is about 22 seconds OK?** Answered 2026-12-17: "22 seconds is fine".

**A fact, plainly:** no web has ever reached the person-like test bot. It
jumped all 54 in the final runs. It always stands well back (column 315),
where it has time to see each web. A player who stands close to the
carousel will find the webs much harder.

**One change you'll notice: the gun aims ahead of the spider.** The spider
runs round the carousel, and a shot takes half a second to cross the floor.
Aimed at where the spider was, every shot passed behind it. Now the gun
leads it, for the spider only; every other toy is aimed at as before.

**What the test bots found** (carousel on, wind running down):
- **Every run finishes:** the person-like bot clears all six on the laptop
  and the phone, and so does the careful bot.
- **The rank holds:** C on the laptop (57.8), B on the phone (72.7). With
  the carousel on, the time it takes for full marks moves 14 s later, to
  pay for the fight.
- **No extra collapses:** the person-like bot collapses exactly as often as
  without the carousel, and nowhere earlier in the level.
- **It costs nothing to draw** (measured by the coordinator): a frame with
  the carousel takes as long as one without, well under a millisecond.

**Pictures:** `scorecard/ex-r11-carousel.png` (the carousel's frames close
up) and `ex-r11-spider.png` (the spider's). In play:
- `ex-r11-asleep.png`: asleep on the bookcase;
- `ex-r11-arrival.png`: landing;
- `ex-r11-fight.png`: the spider in front, with a web out;
- `ex-r11-behind.png`: the spider at the back;
- `ex-r11-stop.png`: stopped.

**To try it:** play to the toy box, stop the three guards, and beat the
spider. Watch for its eyes, and stand back from the carousel.

## Answered (2026-12-17, after round 10b), for round 10c

- **Bag and flip-flop:** "improve the school bag and flip flop". Round 10c
  pushes both further: the bag toward a child's school bag (brighter, not
  one dusky colour), the flip-flop's strap clearer at play size (still low
  and flat, never a step).
- **Keys-only wind-up:** "they keys should only be the way to wind up".
  Round 10c removes the wind from stopping toys; the drain stays on, keys
  give half a bar as before.
- **The turnaround:** "i think the music is fine". Closed.
- **The quarter notch on the wind bar:** "yes add the quarter mark but only
  for levle 1 to help a player realize that wind drain occurs and collecting
  keys help to wind up". Round 10c, level 1 only, while the drain is on.

## Round 10c: the bag, the flip-flop, keys-only wind and the quarter mark (2026-12-17)

Your four answers are built and waiting for their review.
- **The school bag** is now a child's school bag: a teal flap and front
  pocket on a berry-red body, with lighter straps. Same size and place, no
  writing. `scorecard/ex-r10c-bag.png` (close up) and
  `ex-r10c-bag-ingame.png` (in play). Top is before, bottom is after.
- **The flip-flop** has a clear thong now: a pink strap that rises from
  the toe post, arches over the foot and comes down to the sole, with a
  darker far strap under it. The sole has a lighter edge. It still lies
  flat, is no higher than before, and has nothing light on top.
  `scorecard/ex-r10c-slipper.png` and `ex-r10c-slipper-ingame.png`.
- **Keys are the only way to wind up.** Stopping a toy no longer gives
  wind, and the key on the bar no longer turns or clicks when you stop one.
  The wind still runs down (switch "Wind runs down", U), and a key still
  gives half a bar. With the switch off, the level plays exactly as it did
  before round 8.
  - **What the test bots found:** the bot that plays like a person still
    finishes every run, on a laptop and on a phone. Its rank holds (C on
    the laptop, B on the phone). On the phone it collapses 4 times over six
    runs, against 2 before; on the laptop it's 6, the same as before.
- **The quarter mark:** a small fixed notch on the wind bar at a quarter,
  where the drain stops. Level 1 only, and only while the wind runs down.
  It's dark on one side and cream on the other, so you can see it over the
  full bar, the blue bar and the empty bar. It never moves or flashes.
  `scorecard/ex-r10c-hud-notch.jpg`: top row before, bottom row after, at
  60, at a quarter (blue), and at 10. `ex-r10c-hud-notch-ingame.jpg` shows
  it at phone size.

**To try it:** play once and stop every toy you can. The bar only goes up
when you pick up a key. Watch it slide toward the notch.

## Answered (2026-12-17): the carousel boss, for round 11's design

On `ROUND-11-DESIGN.md`'s four questions he redirected the boss. The
designer is redrawing it on paper; nothing is built.
- **Look:** "add more colours and lights similar to a real carousel".
- **No key** in the carousel fight.
- **No life bar:** it spins faster with each hit, and the final hit grinds
  it to a stop.
- **A spider** (a wind-up tin spider, his approval as part of the boss)
  circles the carousel. It can be hit only while it faces the hero at the
  front. It hides inside for about 1 s every 2 s, and jumps or hides to
  dodge shots from anywhere else. **7 hits** beat it.
- **Spider webs instead of hoops:** low only, jumped. They get faster and
  more frequent as the spider is hit.
- **No warning or twitch before it hides:** "its the level 1 final boss and
  must be different to other toys".
- **No warning before a web either** (2026-12-17): "no web warning".
- **The last three** (2026-12-17): "front half, eyes showing" is right
  ("yes"); "15-20 seconds is fine"; the look "looks right, build it".
  Round 11 is building.
- **The boss's big finish** (`RESEARCH-PLATFORMER-ENGAGEMENT.md` idea #1:
  the carousel's tune speeds up with each hit, and the last hit gets a long
  freeze and a music-box wind-down): "Yes, after review". It becomes round
  11b, started once `ex-r11` is committed.
- **A shorter boss fight** (2026-12-17): "Accept a shorter fight". The
  measured setting (set B: lap 2.0 s, up 2.2 s, hidden 1.2 s, flinch 1.0 s,
  no dive) met every target except the fight-length floor: the person-like
  bot took 11.7 s (floor 12 s) and faced 5 webs (floor 6). Fahad lowered
  B4's floors to 11 s and 5 webs. This is his decision, not a coordinator
  waiver. The careful bot's 8 s floor is unchanged (11.4 s).
  - *Later the same day:* the review found the 11.7 s came from a test bot
    firing into the closed hatch. Fixed, the fight is about 22 s with 9
    webs, which meets the floors as first written, so the lowering no
    longer applies. The flinch is now 0.8 s, inside its range; every
    figure measures the same. Fahad: "22 seconds is fine".
- **The carousel's four notes** (A C E D) are the start of the Tetris
  theme's second line (round 11b review, Q1). Fahad, 2026-12-17: "Yes,
  replace it". Round 11b wrote the new cell, A5 D6 B5 E6 (A up to D, B up to E); the freeze, cut-out,
  wind-down and jingle stay.
- **The carousel stays** (round 12 review, Q1), 2026-12-18: "Yes, it
  stays". So `[sprayer]` and `[rank]` are measured with it on, as the game
  ships.

## Round 10b: your six answers, built (2026-12-17)

You said "Yes, build them". All six are in, waiting for their review.
Nothing else changed: the test bots play the level exactly as before, run
for run.
- **Splits:** a quicker split is green only when you've stopped at least
  as many toys by that flag as your best run had. Otherwise it shows the
  same signed figure in plain white. A slower split is still pale red.
  Each split now stays up for **2 seconds**.
  - **One thing to know:** a best saved before this round doesn't know how
    many toys it had stopped. Until you set a new best time, its quicker
    splits show white, never green.
- **The first flag** is now at col 44, just before the first duct. It was
  at col 55, inside the duct soldier's walk. Come back there after a
  collapse and you face him across the gap. He no longer patrols through
  you, and nothing walks into you.
  - With every toy still up, he can still take one shot at you across the
    gap, about 3.5 s after you're back. You can shoot him first. That's
    the fight in front of you now, not a trap at the flag.
  - The map's rules allow no flag spot where he can't shoot at all.
  - Every other flag, and the start, take no shot in 5 s.
- **The slipper is a flip-flop:** a flat sole with a thong strap, still
  lying down at the same height, with nothing light on top.
  - Before and after: `scorecard/ex-r10b-slipper.png` (close up) and
    `ex-r10b-slipper-ingame.png` (in play). In each, top is before,
    bottom is after.
- **The school bag is redrawn** as a child's backpack: a top flap with two
  buckled straps, a zipped front pocket, a carry loop, and the shoulder
  straps at its sides.
  - `scorecard/ex-r10b-bag.png` and `ex-r10b-bag-ingame.png`, top before,
    bottom after.
- **Seeing the wind run down:** when the drain has run you down to a
  quarter and is holding you there, the wind bar turns a steady pale slate
  blue. It goes back the moment your wind moves (a key or a hit; since round
  10c, stopping a toy no longer moves it).
  - It never flashes and is never red, so it doesn't look like a hit. A hit
    that lands you on a quarter doesn't turn it on.
  - `scorecard/ex-r10b-hud-drain-before.jpg` and `-after.jpg` (phone
    size, 740×360), plus a zoom of the bar in each.

**To try it:** play twice and watch the top of the screen at each flag.
Collapse once after the first flag. Stand still for 75 seconds with the
wind running down, and watch the bar turn blue at a quarter.

**After its review**, the green split is a clearer green: the old pale mint
looked almost white on a phone. It is committed as `ex-r10b`.

**Three questions from its review:**
1. **The wind bar.** The blue only shows when the drain has taken you all
   the way down to a quarter, and in play that's rare. The test players saw
   it on about 4 runs in 24, for under 2 seconds each. Most of the time the
   wind is draining but the bar doesn't tell you where it will stop.
   **Should we also add a small fixed notch at a quarter of the bar,** so
   you can always see the fill closing in on where the drain stops?
2. **The school bag.** The reviewer thinks it now reads as a backpack, but
   more like an old-style rucksack than a *child's* school bag (it's all one
   dusky brown-plum). Look at `scorecard/ex-r10b-bag.png` and
   `ex-r10b-bag-ingame.png` (top before, bottom after). **Is it right, or
   should it be pushed further,** for example a brighter flap in a muted
   teal or mustard?
3. **The flip-flop.** Close up it is clearly a flip-flop. At play size it
   reads only weakly: more like a dark strip with a thin red strap. Look at
   `scorecard/ex-r10b-slipper.png` and `ex-r10b-slipper-ingame.png`.
   **Is it right, or should the strap be clearer,** for example arched
   higher with a lighter colour? It would stay low and flat, never a step.

## Round 8: wind that runs down (2026-12-16)

This is your yes to "wind runs down slowly, and stopping a toy winds you
back up". It's behind a switch, so you can play the level both ways and
then say which one stays.

**What it does, with the switch on:**
- **His wind runs down slowly while you play,** about a tenth of the bar
  every 10 seconds. Standing still costs you.
- **It stops running down** while he climbs (the chair's leg, the cable)
  and while he wades through the cushion, so the desk is never a race.
- **It never knocks him down by itself.** It stops at a quarter of the bar.
  From there, one more hit puts him down.
- **Since round 10c, keys are the only wind-up** (your answer: "the keys
  should only be the way to wind up"). From round 8 to 10b, every toy you
  stopped wound him back up a little, to three-quarters at most; that is
  gone, and so is the key's turn and click on a kill.
- **Keys still give half a bar,** as before.

**How to try it:**
1. Start the game, then pause (**P** or **Esc**, or the pause button on a
   phone).
2. Under "Screen shake" there's a new line: **"Wind runs down: on (U)"**.
3. Press **U** (or tap the line) to switch it off, and again to switch it
   back on. The game remembers your choice on that device.
4. Play once with it on and once with it off. **It starts on.**

**What the test bots found:**
- **With it on,** the bot that plays like a person still finishes every
  run, on a laptop and on a phone.
  - On a phone it collapses less with it on (2 times against 4), because
    stopping toys wound it back up (until round 10c). On the laptop it's 6 either way.
  - Its rank doesn't change: C on the laptop, B on the phone.
- **A player who stops every toy barely feels the drain, and the cap is
  what makes it bite.** Before the cap, the bot that plays perfectly sat
  *higher* on average with it on than off (kills paid the drain back in
  full). With the cap, its average wind is 4 points lower with it on, and
  the person-like bot's is 6 to 7 points lower. Neither collapses more.
- **A fact, not a question:** the perfect bot's wind never drops below
  half in level 1, with it on or off. The four keys keep refilling it, and
  it's hit only twice, late. That stays true while the keys are kept, which
  is your decision, so the drain can't be tuned to reach it.
- **With it off,** the level plays exactly as it did before this round.

**Answered 2026-12-16: keep it on.** "keep wind drain on, the key is the
only way wind up, thus adding to difficulty, see what the reviewer say
about this idea?" So: the drain stays on. Keys-only wind-up (no wind from
stopping toys) is sent to round 8's reviewer to measure; not built.

**Your call, when you've played it:** keep it on, keep it off, or keep it
on but gentler or harsher. Is wind running down something you feel while
you play, or do you not notice it?

## Round 9: growing power and the charge shot were built, then taken out (2026-12-16)

This was your yes to "power grows over the run" (each run-down toy wound
up adds a gun tier, a hit costs one) and "the overwound charge shot". Both
were built behind a switch, measured, and **taken out**. Nothing in the game
changed this round; the level is exactly as round 8 left it.

**What was built:**
- two more run-down toys, one on the desk top past the tacks and one on the
  floor past the fifth flag;
- gun tiers: 1 the spread, 2 a quicker spring, 3 pellets that go through
  toys; a hit took one tier away;
- **the charge shot:** with the gun full, leave fire alone a moment longer
  and the spring overwinds (a click and a glint); the next shot is a cork
  that goes through toys and knocks a shut jack's lid open.

**Why the tiers came out:** a typical player gets hit about 2 s after each
new power-up, so with "a hit costs a tier" they never get past tier 1. The
person-like test bot never reached tier 2 on any of 12 runs: it winds the
desk toy and the desk mouse hits it two seconds later; it winds the floor
toy and the two soldiers just after hit it. Only the perfect bot, which is
hit twice all run, reached tier 3. Moving a toy earlier didn't help.

**Why the charge shot came out too:** on a phone, the person-like bot
stopped collapsing (0 times in six runs, against 2 without it, and both of
those 2 were in the same run). Scores barely moved: C on the laptop either
way, B on the phone (77.5 against 75.0). "Too easy" rests on that one run,
so it is a thin reason, not a verdict that the cork makes the level a walk.
The rule for these rounds says a change comes out if it misses a band
written before building, and it did, by that one run. **Counted over the
laptop and the phone together,** as the better bands below suggest, the
cork as built would have passed (4 collapses against at least 4 with the
wind running down; 7 against at least 5 without). The removal stands,
because those bands were proposed after the measuring, and a band can't be
changed once the results are in.

**Answered 2026-12-16: the 3 s shield after a gun power-up "sounds very promising, lets keep it for either level 2 or later".** Power tiers with the 3 s shield are parked for level 2 or later; level 1 doesn't retry them.

**Your call:** which of these, if any, should a later round try? None of
them is built. Round 9's reviewer tried the first two quickly on lab
copies (probes, not builds):
1. **Only a collapse costs a tier,** not every hit. *Probed: too easy.*
   The person-like bot held the top tier for its whole phone run and never
   collapsed there, and the bot that just holds fire and runs never
   collapsed on either screen. It would carry a button-masher.
2. **A short shield after each power-up** (3 seconds in which a hit
   doesn't cost the tier), keeping "a hit costs a tier" otherwise.
   *Probed, without the cork: it met every band,* with the wind running
   down and without. The person-like bot collapsed exactly as often as
   with no tiers at all, reached tier 2 on 12 of 12 runs, and held a tier
   for about a third of its run (against under a tenth now). **This is the
   most promising retry.** Two honest caveats: the 3 seconds was picked
   after seeing the "hit about 2 s later" trace, so a retry must fix the
   length before measuring and check 2 and 4 seconds too; and it passes
   partly because it changes little where runs are decided (the toy box):
   the tiers would show you growing more than change the last fight.
3. **The cork as a standalone charge shot,** with no tiers: it's the part
   that worked as a feeling (the perfect bot fired 9 or 10 corks a run,
   stopping 7–9 toys with them). Measured by the better bands it passes as
   built. But as built it costs nothing: it overwinds whenever you leave
   fire alone, even walking, so nearly every fight opens with a free cork,
   and its hint shows about 2 seconds into level 1, before your first shot.
   **If it is retried it must cost something:** it spends 4 turns of the
   spring (a third of it), or it charges only while he stands still, so it
   is a choice before a fight. Its first hint would wait until you've
   fired at least once.

Or leave level 1's gun as it is: one spread, lost on a hit.

**If any of these is tried, measure it by better bands.** Round 8's reviewer proposed these after the measurements, too late to use this round:
- count the person-like bot's collapses over the laptop and the phone together, not each alone (a single run decides the phone's figure);
- its median score no more than 10 points above the level without the change, on each;
- and track how long it holds tier 2.

Round 9's reviewer adds three, also to be written before measuring: the
bot that holds fire and runs must still collapse on at least half as many
runs as without the change (so a masher can't be carried); the shield's
length fixed in advance, with its neighbours checked; and the old "tier 2
on 4 of 6 runs" bar kept, since it's the one that caught the problem.

## Round 10: reasons to play well (2026-12-16)

Three small things that give you a reason to play the level again, and
to play it well. None of them changes how the level plays: the test bots
play it exactly as they did before, run for run. Nothing new is written in
the room; it's all on the bar at the top and on the clear screen.

**What's new:**
- **Split times at each flag.** When you touch a flag, the level's name
  at the top is replaced for a second and a half by, say, **"flag 3
  −0.8"**: you are 0.8 s ahead of your best run at that flag (in green),
  or behind it (a plus, in pale red), on a small dark patch so it reads
  against any wall. On your first clear there is no best yet, so it shows
  your time there instead.
- **The chain.** Stop toys quickly one after another (each within 2
  seconds of the last) and a small gold **"×2"**, **"×3"**... appears just
  under the shots on the bar. Each link plays the kill sound a step
  higher, up the music's own scale (after round 10's review, so it always
  rises and never clashes with the tune). It gives no extra power and
  doesn't change the rank.
- **Two marks on the clear screen,** under the stats: **"EVERY TOY"**
  (you stopped them all) and **"NO COLLAPSE"**. Earned in that run, they
  show in gold. Once you've earned one, it's kept on that device ("kept
  from before"). The same line shows your longest chain.

**How to try it:** play the level twice. The second time, watch the top
of the screen as you touch each flag. On a phone, the two stills in
`scorecard/` (`ex-r10-phone-hud.jpg` and `ex-r10-phone-clear.jpg`) show
how it looks at 740×360.

**What the test bots found:**
- The bot that plays perfectly reaches a ×3 chain twice a run on the
  laptop and three times on a phone. It earns both marks on every run.
- The person-like bot reaches ×2 or ×3 on most runs. It never earns
  "every toy" (it stops 4 to 7 of 16), and earns "no collapse" on 3 of 6
  laptop runs and 5 of 6 phone runs.

**Three questions for you** (none of these is built):
1. **The splits reward rushing.** Measured against the perfect bot's run
   as "your best", the person-like bot is *ahead* at every flag, in green,
   because it skips toys the perfect bot stops. A split only measures time.
   (The rank, which still counts toys most, pulls the other way.)
   Round 10's reviewer suggests: **a faster split shows green only when
   you've also stopped at least as many toys by that flag as your best run
   had.** Otherwise it still shows the time, signed, in plain white. Yes or
   no?
2. **How long a split stays up:** 1.5 s now. Both reviewers think **2.5 s**
   is easier to catch on a phone, where your eyes are on the soldier and
   your thumbs on the pads. The flags are at least 4 seconds apart, so it
   never runs into the next one. 1.5 or 2.5?
3. **Listen to the new rising kill sound.** It can't be switched off,
   because nothing in this round changes play. Does a ×3 or ×4 sound good
   against the music? Each link goes up the music's own scale; no test bot
   gets past ×4.

## The pause: layout C is built (2026-12-16)

Rounds 5, 6 and 7 re-laid level 1 as you chose ("Keep layout C"). The
work now stops until you say go. Nothing below needs doing to keep the
game working; these are your calls.

### Play the re-laid level first (5 minutes)

- **The order is new:** after the shelves come the loose pencils, then the
  first jack, then the second shelf with its jack and the mouse running
  under it. Only then the chair and the desk, and past the desk the two
  soldiers, the last gap and the toy box.
- **The climb up the chair is meant as a breather,** and the desk top as a
  fight.
- **The room behind is re-dressed** for the new order:
  - a school bag dropped against the wall behind the pencils and the
    second shelf (that stretch had nothing of its own);
  - the blue rug now runs to the wall at the end of the mouse's runway, so
    the chair climb starts on bare boards;
  - the slipper lies on its side by the head of the bed, just before the
    two soldiers. It used to stand behind the fourth flag, its white top
    beside the flag's. (Taste call 12 below has the before and after.)

  Does the room still tell you where you are?

### What changed, in numbers

Measured with the test bots (a "person" bot with human reaction times, and
a "careful" one), on a laptop screen and a phone screen.

| | Before layout C | Now |
|---|---|---|
| Toys in each third of the level | 4 / 2 / 10 | 4 / 4 / 8 |
| Longest run with no toy (the desk, both times) | 54 columns, about 6 s | 57 columns, about 6 s |
| Person bot: collapses (laptop / phone) | 10 / 14 | 6 / 4 |
| ...in how many parts of the level | 2 / 2 | 1 / 1 |
| ...the share in its worst spot | 40% / 50% | 67% / 75% |
| Person bot's rank | C / C | C / B |
| Careful bot's time to clear | 44 s / 43 s | 45 s / 44 s |

**In short: the level is more even to walk, but the person bot now
collapses in one place only, the toy box, and on a phone it finds the
level easier (a B).** The aim was collapses spread over at least 3 parts
of the level. Round 6 tried four ways to win that back, and none passed
the rule that a change must not make anything else worse. This is a
report, not a vote: you've kept layout C. Your options are below.

### 1. The desk's spare key: remove it anyway?

**Answered 2026-12-16: keep the key.** "keep the key since this is level
1, we want players to move to the next level knowing that collecting keys
helps them." More difficulty, if wanted, comes later from hazards or
obstacles.

**The key is in the level now.** You said "yes, remove the key". The
rounds keep a change only if it makes nothing else worse, and this one
**wins the spread back** but **misses two of those lines**, so the key was
put back. The question is whether to take it out despite its two misses.

| | With the key (now) | Without it |
|---|---|---|
| Person bot: collapses (laptop / phone) | 6 / 4 | 19 / 16 |
| ...in how many parts of the level | 1 / 1 | 3 / 3 |
| ...the share in its worst spot | 67% / 75% | 37% / 50% |
| Person bot's rank | 60 C / 75 B | 41 C / 47 C |
| Person bot clears | 6 of 6 | 6 of 6 |

**Its two misses:**
- **The person bot holds the trigger a little less.** The bar is "at least
  3% of the run". Without the key it is 2.3% on one laptop run, and three
  of the six laptop runs are under 3% (2.3, 2.7, 2.8; with the key, one is,
  at 2.6). More of the run is spent collapsed and walking back.
- **The person bot's rank in the test suite drops to a D:** 37.8, against
  a C line of 40. The scorecard reads the same six runs as a C (40.6): the
  two tools take the middle of six runs differently.

(The "sprayer" bot, which holds fire and runs, also scores lower without
the key. That is what its check wants, so it isn't a miss.)

**Remove it anyway?** Without it, the end of the desk and the two
soldiers become dangerous again (that's where the new collapses land), at
the cost of a level that's a notch harder for a human-paced player.

**The other option** a reviewer offered when layout C was planned:
**"spacing only"**. Go back to the old order and spend the extra room as
air between the bunched pieces (before the second shelf, between it and
the two soldiers, before the last gap). The desk would then no longer be
a breather in the middle. It was never built or measured, so what it
would do to the collapses isn't known.

### 2. Crossfire from two heights: 1 place, not 4

The plan wanted at least 4 places where toys shoot at you from two heights
at once. The level has 1: the second shelf, a jack above and the mouse
below. After round 6's review two more were tried, each once, in a copy:
- **a mouse on the floor under the first shelves,** with the shelf soldier
  above. It made the level easier for the bots (2 collapses instead of 6
  on the laptop, a higher rank, and the sprayer stopped collapsing on the
  laptop; on the phone it still collapses on all six runs), so it came
  out;
- **a jack on top of the bookcase,** by the last gap. It was tried before
  the planner advised leaving your arena alone. Like the shelf mouse, it
  made the run easier for the bots (3 collapses instead of 6 on the
  laptop), so it wasn't kept.

**Would you like a toy firing from on top of the bookcase, or other
crossfire at the toy box?** It would change the arena as you placed it,
and as tried it made the level easier, not harder.

### 3. The first flag (col 55) is a hot spot

*Answered "move the flag"; built in round 10b (now col 44). See the top.*

If you collapse after the first flag, you come back right in the path of
the soldier who walks the first duct. **His patrol runs through the flag
itself:** standing there, he shoots you point-blank within 4 s, then walks
into you. That's half your wind in 5 s. It has been this way since before
layout C. Round 6 fixed the same fault at the second flag by moving it
three columns (118 to 121). **Move the first flag, or shorten his walk?**

### 4. A fact about your aim switch

Planted aim, the default, was meant to make running with the trigger held
cost more than free aim. Under layout C it costs less: a bot that runs
with fire held loses 375 wind to the toys with planted aim, and 1450 with
free aim (no collapses, against 13). Before layout C it was the other way
round. The switch still works; this is just what it now does.

### 5. Still waiting from before

- **Three test checks that fail on purpose, carried; layout C causes them.**
  Under layout C the bot that holds fire and runs keeps its spread gun to
  the jacks, so it collapses on fewer runs than three old checks expect
  (`[sprayer]`, `[rank]`, `[toggle]`). They were due to be settled by
  round 9's "a hit costs a tier", which was taken out; they now go to
  round 12's cold whole-level review. Nothing is broken in play.

- **The toy box's guards in turn:** your question below.
- **The rank's one re-scale,** done once all the new toys are in; the
  table is in taste call 2.
- **Your ear on the turnaround:** bars 27–32 of the music were rewritten
  at your word (the "Bloody Tears" resemblance). They start 41 s into the
  track. Is it gone?

## The old session (before round 13; replaced by the one at the top)

### 1. On the laptop, cold (8 minutes)

- **Open the game.** The splash shows the three controls and P to pause.
- **Play to the toy box without reading anything else.** Look for:
  - **The hints:** do they come when you need them, in your keys' words?
    For example "PRESS J TO FIRE", or "LET GO OF → · PRESS AND HOLD SPACE
    TO CLIMB" at the chair leg.
  - **The desk and chair (gates R3a and R3b):**
    - does every climb read as climbable before you try it?
    - does the cushion feel soft?
    - does anything look like a step that isn't? The slipper by the bed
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
12. **The slipper by the bed.** It looked like a step, so we laid it
    down. Two reviewers read it as a ledge within jump height, which it
    isn't (room rule 7). Round 7 moved it from behind the fourth flag to
    the head of the bed, just before the two soldiers, where standing up
    its top lined up with the soldiers' wall like a stair. So it now lies
    on its side, about a third of a jump high, with no white top. Before
    and after, walking in: `scorecard/ex-r7-slipper.png` (top: where it
    was, standing; middle: moved, standing; bottom: now, lying down).
    **Say if you prefer it standing, or back at its old place.**
13. **"spread" in the HUD.** After the rescue the HUD reads "rescued 1/1
    spread", and the three pellets are the only explanation. Should it say
    "spread shot"?
14. **The school bag** behind the pencils: a reviewer thought it could read
    as a covered birdcage. Keep it, or redraw it?
15. **Seeing the wind run down.** The bar is 92 px wide, so the drain
    moves it under a pixel a second, and nothing marks the point where the
    drain stops (a quarter, one hit from down). Round 8's reviewer could
    see it fall only by looking for it. Nothing was redrawn. Should the
    bar change colour, or pulse once, when the drain is holding him at a
    quarter?

## Answered (2026-12-16, at the pause after round 10)

Fahad's answers, in his words where given. Six are **built in round 10b**
(2026-12-17, waiting for review), marked below. The rest are noted.
- **The wind drain:** keep it on. He asked whether keys should be the only
  wind-up. Round 8's reviewer measured it: safe, but it barely adds
  difficulty (person C / B kept, clears 6/6, mean wind −3 to −4). **His
  answer on keys-only (2026-12-17): "they keys should only be the way to
  wind up". Round 10c.**
- **The splits reward rushing:** "yes". A faster split shows green only
  when you've stopped at least as many toys by that flag as your best run
  had; otherwise it shows plain white. **Built (round 10b).**
- **How long a split stays up:** "2 seconds". **Built (round 10b).**
- **The rising kill sound:** "its fine".
- **Flag 55, the hot spot:** "move the flag". **Built (round 10b):** now at
  col 44, before the duct.
- **The toy box's guards in turn:** "leave all guards awake". Closed.
- **The turnaround (Bloody Tears resemblance):** he listened: "i think the
  music is fine" (2026-12-17). Closed.
- **The slipper (taste call 12):** keep it lying down, "but needs
  improvement, make it look like a flip-flop slipper". **Built (round 10b).**
- **The school bag (taste call 14):** "redraw school bag - doesnt look
  nice at all." **Built (round 10b).**
- **Seeing the wind run down (taste call 15):** "make it more visible".
  **Built (round 10b):** the bar turns slate blue while the drain holds
  you at a quarter.
- **The rank re-scale (taste call 2):** he didn't follow the question; it
  was explained again in plain words.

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
