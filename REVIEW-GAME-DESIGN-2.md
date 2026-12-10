# Toy Soldiers: game design review 2

*An independent review of the rebuilt level 1 (challenge stage C), uncommitted
on top of `8f03f79`. It is gate C's review, in the pattern of
`REVIEW-GAME-DESIGN-1.md`. It covers the design, not the code. No game or test
file was changed.*

---

## How this was played, and what that means for the findings

- The dev server was started through the preview tool as `toy-soldiers`, on
  port 8082.
- **The browser pane was hidden for this whole session**, because the session
  was not open in any window. So `requestAnimationFrame` did not run. As in
  review 1, I tapped through the splash with a real click. After that, every
  frame of play was driven from script, with the game's own `update(1/60)` or
  `tick(1/60)` and with `keys.*` set by a policy. **I never played in real
  time with my own hands.** Judgements about feel come from frame sequences,
  stills and numbers, not muscle memory.
- Viewports: **1280 × 720** (desktop), and **740 × 360 with touch emulation**
  (a phone held sideways, the same size review 1 used). Stills were magnified
  7-8× by copying the canvas nearest-neighbour.
- **I did not hear any sound.**
- **All 284 checks pass**: game 74, challenge 21, feel 37, jack 23, rusty 21,
  mouse 19, rescue 13, art 38, audio 38. This matches the stage C write-up.

### The bots I added, and how far to trust them

The suite's careful bot has two properties no person has. It reacts on the
frame a toy becomes hittable (0 s reaction). And it reads `aimTarget()`, so it
knows the gun's exact reach. To ask "is it too easy for someone who stops and
aims?", I wrote a variant in the page (not in the repo) with one extra knob:

- **careful (r)**: the suite's careful policy, except that after a toy becomes
  hittable it keeps doing what it was doing (running, jumping) for *r* seconds
  before it stops and fires. Its ground test is `onGround || coyote > 0`,
  because `onGround` alone flickers on alternate frames. The suite's bot uses
  `onGround` alone, so it only acts on every other frame. That is why my *r* = 0
  run differs a little from the suite's (29.5 s against 25.2 s).
- I also used the suite's sprayer policy, and `playBot` from `test-game.js`
  (the "crude bot" the stage C write-up cites).

Seeds 1-6 unless stated. **These are bots, so every number below sets a floor
or a ceiling and is not the verdict.** One caution, measured: the same bot and
seed gave different results on two page loads (careful 0.5 s, seed 6: 56.1 s
and 5 collapses in one load, 84.1 s and 10 collapses in the next, after the
viewport changed). Read single runs as examples and ranges as the finding.

### The runs this review rests on

| Run | Result |
|---|---|
| careful, reaction 0 s (suite) | cleared every seed, 25.2 s, **0 shots at it** |
| careful, reaction 0.1-0.4 s | cleared 6/6 at each setting, 28-33 s, **0-1 collapses, 8-14 shots at it** |
| careful, reaction 0.5 s | cleared 6/6 with stagger on, 32-84 s, **1-10 collapses, 15-55 shots at it** |
| careful 0.5 s, stagger off, seed 6 | **not cleared: 45 collapses in 150 s**, looping at the toy box on 25 wind |
| the same run with a 50-wind floor on respawn | cleared in 44.3 s, 3 collapses |
| `playBot`, seeds 1-8 | cleared every seed, 39-55 s, 2-4 collapses; **flag 3 touched on 25 on seeds 4 and 6** |
| every bot, every seed | **never picked up the key at col 172** |

---

## The verdict first

**Stage C did what stage A and stage B could not: the level is now a game.**
It has a shape, it can be lost, and it ends on an encounter instead of a
doorway. The curve teaches one thing at a time and then pairs them, and the
builder now proves that. Planted aim was the right call: it is the one change
that made running cost more than stopping.

Three things stand between this level and Fahad's hands:
- **a soft lock that the checkpoint spiral turns into a real one**;
- **a toy box that can go silent with a guard still alive and out of sight**;
- **pairs that dissolve back into singles** for a player who stops, because
  each pair has a safe place to stand, usually the checkpoint itself.

Each one has a cheap fix inside the project's limits.

---

## Findings, ranked by how much they hurt the player

### 1. The checkpoint spiral is real, and a misplaced key causes it. Severity: critical

**Evidence.**
- **The key before flag 3 sits under a jump arc.** The map has a one-tile
  block at cols 170-171, the key at col 172 and the flag at col 174. To get
  over the block you jump it, and that jump carries you over the key. I traced
  the hero's path: over col 172 his feet are at y ≈ 231, and the key's box is at
  y 284-298. That is about 50 px clear. **No bot took this key on any run:**
  `playBot` on seeds 1-8, and the sprayer and careful 0, 0.3 and 0.5 s on seeds
  1-3. Every one took the keys at col 62 and col 105.
- So **flag 3 records whatever wind you brought from the jack-over-mouse
  section.** `playBot` touched it on 75, 50 or 25. The seeds on 25 were 4 and
  6, and that matches the "two of eight seeds" in the stage C write-up.
- **No key comes after flag 3.** A player who respawns there starts the
  hardest stretch on the same wind every time.
- **The guards patrol all the way back to the gap.** The final floor runs
  unbroken from col 183 to the back wall, and the bookcase has a clear
  underside, so the soldier and the mouse roam it. In the looping run they
  were at cols 186-196 at each collapse, well outside the toy box.
- **The result is a loop with no way out.** The careful 0.5 s bot with
  stagger off, on seed 6, touched flag 2 on 25 and flag 3 on 25. It then
  collapsed **45 times in 150 s, about one every 3 s**, always between col 188
  and col 197, and never cleared. A player who gets a hit in and dies does make
  progress, because stopped toys stay stopped (`respawn()` keeps the world).
  This bot never stopped the jack at col 187, so it made none.

**Fixes, measured on the same bot** (careful 0.5 s, seeds 1-6). The fixes
were applied in the page by wrapping `respawn` and `reset`, not by editing
files:

| variant | stagger on | stagger off |
|---|---|---|
| as built | 6/6 cleared, 1-10 collapses | **5/6, one run 45 collapses** |
| respawn wind at least 50 | unchanged (no respawn was under 50) | 6/6, 2-3 collapses |
| key moved onto the block top (col 170, row 13) | 0 collapses (5/6; the sixth is the bot artefact in finding 3) | 6/6, 1-3 collapses |
| both | as the key alone | 6/6, 1-2 collapses |

**Design opinion.** Stage A's rule is right: a collapse should cost.
What it should not do is turn the last checkpoint into a trap you can enter
with no margin. Do both of these:
1. **Put the key where the line goes.** Place it on top of the block at col
   170, or past the flag. This is a layout fix, and it makes the level say
   what it meant.
2. **A flag never holds less than half a wind.** On first touch it stores
   `max(wind, 50)`. A player who arrived with more than 50 still pays for a
   collapse in full. A player who arrived broken comes back two hits from
   collapsing, not one. That is the smallest rule that cannot loop.

A builder rule would keep this from coming back: **a key placed within N
columns before a flag must be reachable on the jump line**, or simply **no
one-tile block directly in front of a key**.

### 2. The last guard can be a shut box you have walked past, and the game says the wrong thing. Severity: major

**Evidence.**
- A shut jack cannot be hurt and does no harm on contact (`sealed()`), so you
  can walk under the bookcase past the jack at col 198 before it opens.
- I stopped the soldier and the mouse, put the hero past the jack and walked
  him into the toy box, then left him there for 15 s:
  - the box stayed shut;
  - the jack stayed shut, **379 px behind him**, which is outside its 230 px
    sight;
  - the game said "THE TOY BOX IS GUARDED" once, then after 10 s **"HOLD ▲ TO
    JUMP"**. That is the stuck reminder, and here it is wrong advice.
- Walking back, the jack woke at 227 px.
- My careful 0.5 s bot (stagger on, key moved, seed 6) reached exactly this
  state and stood at the back wall for 20 s. A bot that never turns round is
  an artefact. But a person in the same spot sees a quiet room, a shut box and
  a hint about jumping.

**Suggestions.**
- **Let the guards see the whole arena.** While the player is past col 189, a
  guard wakes whatever the distance. Then the last guard comes to you.
- Or **show what is left.** Draw one small lamp or latch on the toy box per
  guard, going dark as each one stops. It is diegetic and uses no new toy.
- Either way, **do not fire the "HOLD ▲ TO JUMP" reminder while the player is
  touching a guarded box.**

### 3. For a player who stops, the pairs come apart, usually at the checkpoint. Severity: major

This is open question 2. The short answer: **not too easy for a person, but
easy in the wrong way.**

**How hard it is, by reaction time** (stagger on, seeds 1-6):

| reaction | cleared | collapses | shots at it |
|---|---|---|---|
| 0 s (suite) | 6/6, 25.2 s | 0 | 0 |
| 0.1 s | 6/6 | 0 | 9 |
| 0.2 s | 6/6 | 0-1 | 9-13 |
| 0.3 s | 6/6 | 0-1 | 8-12 |
| 0.4 s | 6/6 | 0-1 | 10-14 |
| 0.5 s | 6/6 | 1-10 | 15-55 |

"Never shot at" is a property of a 0-second bot, not of the level. With any
human reaction time the jacks shoot back. Between 0.4 s and 0.5 s the cost
jumps from at most one collapse to as many as ten. A first-time player will
sit near the 0.5 s end, and a practised one near 0.2 s. That is a fair spread.

**Where the danger comes from.** I counted enemy shots by toy over six seeds.
At 0.3 s reaction, the jacks at col 126, 143, 187 and 198 fired 6, 6, 24 and
6 shots. Each of the soldiers at cols 30, 160 and 167 fired about once a run,
and no hit landed anywhere near them. At 0.5 s the jack at col 187 alone fired
75 of the 154 shots. The hits land at cols 122, 141-142 and 185-197, which is
the jacks and the toy box, plus one at col 74 (the soldier across the gap) at
0.5 s. **For a player who
stops, the rusty soldiers, 5 of the 12 toys, are never a threat.** At 0.3 s
the bot did not even stop the soldiers at col 30, 160 or 167: it jumped over
them in their walled pits.

**Why the pairs come apart.** These are the columns the careful bot fired
from when each toy died (seed 1):
- **"A soldier across a gap"** (col 78): shot from col 64, **the first flag**,
  242 px away, or from col 67 at 0.3 s. The gap is at cols 70-72. Nobody has to
  jump into his line.
- **"A jack over the mouse's runway"** (cols 143 and 148): both shot from col
  133, **the second flag**.
- **"A gap the jack fires across"** (col 187): shot from col 178, the near
  lip. Nobody jumps under fire.
- **The toy box's three guards**: shot from cols 188-194, from outside the
  bookcase.

All three flags sit within aim range of the next pair's first toy, so you
come back from a collapse already in a position to shoot it. Stopping costs
the 0 s bot 6.3 s of standing in a 29.5 s run, against a 22.3 s straight-line
minimum.

**What not to do.** Stage C's own table shows that every change to the toys
(more sight, more hp, leading the shot) hurt only the bot that stops. Do not
make the toys stronger.

**Suggestions, within the limits (no new toys, `RUN` unchanged).**
1. **A builder rule: no flag within `AIM_RANGE` of the first toy of the
   section it guards.** Flags 1 and 3 move back three or four tiles, and flag 2
   about four. Then every pair is *approached*, not shot from the respawn
   point. That costs a line in `build-level.js` and a few columns of layout.
2. **Give one pair a toy that comes to you.** The mouse is the only toy that
   closes distance. Put one on the near side of the jack's gap (cols 174-179,
   behind the moved flag 3). Then waiting on the lip for the jack to open
   means a mouse at your heels: the stop has a cost, and it is a decision.
3. **Leave the soldiers as they are for now.** They are the "breathing" toy
   of the curve, and that is a role a level needs. If Fahad wants one to
   matter, put a single soldier on a shelf whose line covers a standing spot,
   rather than giving him more numbers.

### 4. On a phone, planted aim puts the target under the fire button. Severity: major (on touch)

**Evidence** (740 × 360, touch emulated; the canvas is 640 × 360 at x = 50):
- The pads are where review 1 measured them. The fire pad is at x 544-620,
  y 270-346, and the jump pad at x 634-726, y 254-346.
- With planted aim, a player stops about 230-260 px short of a toy. The camera
  holds the hero about 260 px from the left edge. **So the toy you are
  shooting sits at about x 520-590 on screen, which is under the fire pad.**
- Over a whole careful run (seed 1, 30.1 s, 3,600 frames), **50% of on-screen
  toy-frames had the toy more than half covered by a pad**. The soldier
  guarding the toy box was covered for 100% of his time on screen, and so were
  the soldiers at col 78 and col 167 and the mouse at col 148. In the
  arena still, the guard soldier stands inside the fire pad's ring. The hero
  himself was covered for 0.6% of frames.

**Why it matters now.** In review 1 this was moderate: the pads covered the
floor. Stage C made it structural: the thing you stop to aim at is, by
construction, under your thumb.

**Suggestions.** Bring forward stage D's "touch pads clear of the floor".
On touch, any one of these would fix it:
- lift the camera so the floor sits above y ≈ 250;
- shift the hero's screen anchor left, so a toy at 260 px lands around
  x 420-470;
- make the pads mostly transparent while a toy is under them.

### 5. The new readability is half there. Severity: moderate

- **The soldier's bright barrel works.** At 7× the wind pose is a pale tin
  bar pointing at the hero, and it is the brightest thing on him. The suite's
  measurement (31-33 pixels at 3 : 1 against 16 in any other pose) matches
  what I see. **Keep it.** Checked against the hard line: he is still a brown
  rusted tin toy with a brimmed hat and a red band. Nothing reads as field
  grey, a peaked service cap or insignia.
- **The jack's brass rim is a single pixel row.** I measured on the game's
  own frame, at col 187, against what sits behind it (luminance 0.055-0.125,
  from the stripe to the skirting band). **20 of the box's 672 pixels reach
  3 : 1 against both, and the best is 3.55 : 1. Every one of them is on the
  rim.** The body of the box is about **1.1-1.8 : 1**. So what reads is a gold
  line at floor height, not a box. That is enough to say "something is here".
  It is thin on a phone, where one canvas pixel is one CSS pixel. A
  second rim row, or brass corners, would cost about ten pixels.
- **The "low bookcase" reads as a floating piece of floor.** It is drawn with
  the floor's studded orange tiles. In the desktop still it looks like a ledge
  you should jump onto, and you cannot: its top is 80 px up against a 62 px
  jump. That is the one piece of new geometry in the set piece, and nothing
  says "bookcase". Drawing it as book spines, at the current pixel scale,
  would make its rule (walk under, never jump) readable. This is a new drawing,
  so it is Fahad's call under §5's "only those two" decision.

### 6. Hit-stagger: keep it on. Severity: none (an opinion, as asked)

Measured on the same bots, stagger on against off:

| bot | stagger on | stagger off |
|---|---|---|
| sprayer | 6/6, 36.8 s, 1 collapse each | 5/6, mostly 22.7 s, 0 collapses |
| careful 0.3 s | 6/6, 28.8-32.8 s, 0-1 collapses | 6/6, 27.4-31.6 s, 0-1 collapses |
| careful 0.5 s | 6/6, 32-84 s, 1-10 collapses | 5/6, 36-39 s with 2 collapses, plus one 45-collapse loop |

**Stagger is what makes running cost.** Without it the sprayer clears in
22.7 s without collapsing, faster than any careful bot. It costs a careful
player almost nothing. Fahad's choice to keep it on is supported. The loop
in finding 1 happened with stagger off, which shows the loop is not a stagger
problem.

### 7. The suite measures less than it says. Severity: moderate (for the gate, not the player)

- **The range check is now blind.** "The hero's gun reaches no more than 40px
  past a soldier's sight" reports *gun 165px, sight 175px*. Those are the
  walls around the first soldier (the one-tile blocks at cols 22-23), not the
  ranges. The soldier at col 160 gives 135/155 for the same reason. Putting
  `AIM_RANGE` back to 340 would still pass. Probe on open floor, or clear the
  blocks for the probe.
- **Six seeds are one run.** The sprayer and the careful bot give identical
  times and collapses on all six seeds (36.8 s, 25.2 s), and the walker
  differs by one collapse. "Every seed" is one sample.
- **The fair bar uses a 0-second player.** Add a careful bot with about 0.3 s
  of reaction as the "must clear" bar. It clears 6/6 today, and that is the
  claim a person can recognise.

---

## The areas the brief asked about, in brief

**The curve.** It holds. `node build-level.js --curve` shows one new idea
per section through the jack, then pairs. The teaching order is good: a
two-tile first gap before the three-tile ones, the first tack after the first
soldier, and the shelves introduced with the rescue toy as the reward for
climbing. The sections are 12-31 columns long, and the level runs about 25-37
s for bots that clear, against review 1's 14. My complaint is not the order
but finding 3: the "pair" sections are paired on the map and single in play,
for anyone who stops.

**The guarded toy box.** "Earned, not walked into" is the right rule, and a
bookcase you cannot jump is a good way to stop a jack being hopped. Its three
problems are findings 1, 2 and 5: the last flag can trap you, the last guard
can go silent behind you, and the bookcase does not look like one.

**The gun.** The spring and planted aim together give the gun a real
decision, and the bot tables support it: the sprayer ran dry 10 times and
loses 175 wind, while the suite's careful bot loses 0. With `aim=free` the sprayer
is back to clearing without collapsing (suite: 0 collapses on seeds 1-3,
against 3 planted). So **G and `?aim=free` should stay a test switch, not a
player option.** The cost lands on phones (finding 4).

**The three checkpoints.** Their number is right and their spacing is
right. What is wrong is their placement, on two counts: each one gives a free
shot at the next pair (finding 3), and the last one can record 25 wind
(finding 1).

**The readability changes.** The barrel is a clear win. The rim is enough at
desktop size and thin on a phone. See finding 5.

**Identity and the limits.** No new enemy types, no new levels, `RUN`
untouched, and the pixel scale unchanged. The bookcase is the only new
object. Nothing in the set piece resembles Metal Slug or Toy Story: no army
men and no human world, just a tin soldier, a mouse and a jack under a shelf
of books.

---

## The three changes that would most improve the level

1. **Close the spiral.** Move the key at col 172 onto the line the jump
   takes, and make a flag store at least 50 wind. Measured: the 45-collapse
   loop becomes 2-3 collapses, and the careful 0.5 s bot drops to 0 collapses
   with stagger on.
2. **Make the last guard find you.** Wake the guards anywhere in the arena, or
   show the guards left on the box, and silence the jump hint at a guarded
   box.
3. **Move each flag out of aim range of the pair it guards, and give the
   jack's gap a mouse on the near side.** Then a player who stops still has to
   approach every pair, and stopping costs something. Then raise the touch
   pads off the floor before anyone plays it on a phone.

**Verdict.** *Now a game, with one trap in it.* Stage C turned 14 seconds of
corridor into a level with a shape, an ending and a real choice about the gun.
Fix change 1 before Fahad plays it. A collapse loop in the last minute is the
one thing that could make him judge the whole curve on its worst moment.
Changes 2 and 3 can wait for his hands to say whether the stopping game feels
too safe. The numbers here say it is not too easy for a person, but that it
is safe in the wrong places.
