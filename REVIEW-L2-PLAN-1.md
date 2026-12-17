# Review of the level 2 plan, 1

*Independent review of `LEVEL2-PLAN.md` (draft of 2026-12-14), written
2026-12-14. Nothing built was changed. Sources: the plan, `README.md`,
`LEVEL1-REPORT.md`, `CHALLENGE-PLAN.md` §2-4, `ROOM-PLAN.md` §2, 3 and 6,
`FOR-FAHAD.md`, `build-level.js` and `game.js`. **Not played:** the browser
pane refused screenshots ("policy check in progress") twice, so level 1 is
judged from its code, its measured scorecard and its reviews, not from my
hands. Every finding says which of those it rests on.*

## Verdict

Under the bed and up it is the right level 2: same room, new light, and it
turns the game from flat to vertical. But three parts of the plan need
redesign before a greybox. **The top, as specified, is a waiting game** the
auto-aim gun can't even shoot at. **The wall climb contradicts the climbing
controls level 1 teaches**, and it arrives so late that the level's new verb
gets two sections. **Ending on the pillow** both breaks an accepted room
decision ("no bed covers") and walks towards the most famous place in Toy
Story. Fix those three, cut the marbles (they need slopes the engine doesn't
have), add bots to the scope, and this is a good plan.

## Findings

### 1. The top can't be shot while it spins, and the gun won't even aim at it: a waiting game. **should-fix**

**What's wrong.** "Bullets spark off it" while spinning, shootable only in a
~1 s wobble, then "it rewinds itself and spins again... it never runs down"
(plan §3.1). The player has nothing to do between wobbles but jump it, and
the top, not the player, decides when the wobble comes.

**Evidence (read from code).**
- If the top is armoured the way the jack is, `aimTarget()` skips it
  (`game.js`, `if (!e.alive || sealed(e)) continue;`). With planted aim, a
  standing shot at a toy the gun won't pick flies straight ahead.
- A straight shot leaves at `cy(player) - 2` (`shoot()`): the soldier is 40
  px tall (`soldier.js` `BOX`), so the bullet runs 22 px above the floor. A
  top any lower than about 20 px is **under every unaimed shot**. The mouse
  (12 px) already has this property.
- The plan's "level 1's toys ask *where*, the top asks *when*" isn't quite
  true: the jack already asks *when* (armoured shut, judders, opens, then 3
  hits; `sealed()` in `game.js`). A second armour-window toy repeats the
  jack's question on a moving body.
- The spring (8 shots, rewinds only while fire is up) is the game's best
  idea from stage B, and this top gives it nothing to do: no shot is worth
  firing until the wobble.

**Proposed change: shots slow it.** Keep the silhouette, the wall bounces and
the wobble, and change who controls the timing:
- The top is **not sealed**. The gun aims at it. Each hit while it spins
  **knocks it back a little and takes spin off it** (sparks, a lower hum, the
  painted bands visibly slowing). It can't be killed while spinning.
- A wall bounce takes a little spin too, so wall spacing still tunes it, as
  the plan wants.
- At zero spin it **wobbles** (about 1.2 s), and three hits topple it.
- Missed the wobble? It rewinds, **but only to part spin** (say 60%), so the
  player's progress is kept and it isn't a reset.
- Starting numbers to greybox: spin 100; a hit takes 20 (a spread pull, at
  3 pellets, takes 60); a wall bounce takes 10. From full that's five aimed
  shots, then three more in the wobble: exactly the spring's 8. **A player
  who holds fire empties the spring on the spin and meets the wobble with
  nothing.** That's stage B's lesson, asked by a new toy.

This gives the player agency (shoot to make the window), uses the spring,
keeps the gun's auto-aim honest, and stops the spread gun from trivialising
it in one pull (finding 2). It's still a *when* question: when to stop
shooting so you have shots left for the wobble.

### 2. The spread gun kills a wobbling top with one pull. **nit (opinion)**

`shoot()` fires three pellets for one turn of the spring, cooldown 0.11 s. At
close range all three hit: a 3-hit wobble is one trigger pull. The plan sees
this ("the spread makes the wobble easy", section 7) and calls it a reward.
That's fine for section 7. But sections 9 and 14 are then decided by whether
the player kept the spread, which is lost on any hit (`unwind()`). Under
finding 1's design the spread slows the top three times faster instead,
which is a reward without making the fight disappear.

### 3. The top needs numbers the plan doesn't give. **should-fix**

None of these are set, and each changes whether it's fair:
- **Speed.** At more than `RUN` (190) it can't be outrun and only jumped.
  The jump's air time is 2 × 430 / 1500 = 0.57 s (`build-level.js`
  `AIR_TIME`). A top closing at 150 plus a running 190 covers 195 px in that
  time, more than a screen third. Cap it at about 120 px/s, under the mouse's
  150 dash, so the mouse stays the fast thing.
- **Height:** 16-18 px, so it reads as low and is jumpable with margin.
- **What it does to other toys.** It passes through them (simplest), or it
  bounces off them. Bouncing makes a mouse a moving wall, which is chaotic in
  the finale. Decide: pass through.
- **What it does to shelves and ducts.** Does it fall into a duct? It should
  stop at the lip, or the "walls" rule of thumb breaks.
- **Contact** is "like a tack": 25 wind and a throw. In a short space between
  walls, the throw can land you on its return path. Invulnerability is 0.9 s
  (`unwind()`). Check that a thrown player can't be hit on the bounce-back in
  the shortest planned space.
- **Sparks** must not be a bullet's coral (room rule 8). Use the hero's brass
  or white.
- **"A pull of its ripcord".** Who pulls it? It implies a hand. Make it a
  clockwork **plunger top** that winds itself, which is what the plan
  describes anyway, and drop the word.
- **Tilt without rotating pixels** (room rule 3): the wobble must be drawn
  as poses in the pose system, which the plan's stage L2-C says. The greybox
  wobble should be a different flat colour, so the gate in L2-B tests the
  timing and not the art.

### 4. Wall climbing contradicts the climb controls level 1 teaches. **should-fix**

**What's wrong.** Plan §3.2: on the bedspread "← and → move him sideways"
and "jump still climbs, with the same controls as room decision 6". But
decision 6, and the code, say **left or right steps off**: `if (!run || dir)
player.climb = false;` (`game.js`, climbing). And every climb hint level 1
shows says **"LET GO OF ▶ · PRESS AND HOLD ▲ TO CLIMB"** (`climbWords()`).
Level 1 spends three rounds teaching that an arrow ends a climb. On the cloth
it would mean the opposite.

**What it leaves undecided:**
- how you get off the wall;
- what holding ▲ plus an arrow does (climb diagonally?);
- what releasing ▲ while holding an arrow does (slide diagonally?).

**Proposed rules,** so they're decided before the greybox and not found in
it:
- **Grab** as now: a fresh ▲ press while touching the cloth.
- **Hold ▲:** climb at `CLIMB_UP`. **Hold ▲ + arrow:** climb diagonally, at
  half `RUN` sideways. **Release ▲:** slide at `CLIMB_SLIDE`, and an arrow
  steers the slide.
- **Off:** at the top, onto a patch (a ledge, step on it as at the top of a
  pole), by sliding to the floor, or by moving past the cloth's side edge.
  Never by an arrow alone.
- **A new hint** for the cloth: "HOLD ▲ TO CLIMB · ◀ ▶ TO MOVE ACROSS". The
  pole hint must not show on the cloth.

This works on four buttons, with ▲ on one thumb and the arrows on the other,
which is how a phone player already runs and jumps. The steering slide also
gives the safety pins a real question: you plan a path down as well as up.

### 5. A hit on the wall drops him off the whole bedspread. **should-fix**

`unwind()`: `player.climb = false; // a hit on a climb makes him let go`. On a
pole of 260 px that costs a few seconds. On a bedspread the plan calls "the
tallest climb in the game", with soldiers on the patches (section 12), it
costs the climb, a fall of up to about 400 px, and probably a life. And he
can't fire while climbing, so he can't answer.

The mattress top is about 50-55 cm up, which is **370-400 px** at the room's
scale (1.35 mm/px, `ROOM-PLAN.md` §2). At `CLIMB_UP = 130` that's 3 s or
more of climbing, against decision 6's "no climb lasts over 2 s".

**Proposed change:**
- **On the cloth,** a hit knocks him down one tile, and he keeps his grip.
  Poles keep today's rule.
- **Patches every ≤ 2 s of climb** (≤ 260 px apart), so decision 6's limit
  holds per stretch, and each patch is a rest and a firing step.
- **A toy on a patch must not be able to see the climber below the patch's
  row.** Sight is already `Math.abs(dy) < 90` (`game.js`, `sees`). Put each
  toy at least 5 tiles above the last safe patch and set back from the edge,
  so the fight starts when you step onto a patch, not while you hang
  helpless. The builder should enforce this as a rule.

### 6. The new verb arrives at 75% and gets two sections. **should-fix**

The bedspread climb is section 11 of 14, around col 270 of 360. Everything
before it is a floor level with a top in it. The level's whole pitch ("it
goes from flat to vertical") is its last quarter.

That last quarter is also where the person bot collapses in level 1: **cols
267 (×7) and 285 (×4) of 305**, the arena before the box
(`LEVEL1-REPORT.md`, round 0). Measured fatigue and density meet there.
Level 2 puts a **new verb, its test and a finale** in the same stretch.

**Proposed change:** teach the cloth early and safely, and test it late.
At the fringe, a short climbable cloth with nothing hostile, the way the
desk's first climb was: a pillowcase or the bedspread's own corner draped
over a fallen book, 3-4 rows, one safety pin to steer around. Then the
finale climb is a test of something known, not a lesson under fire. (See "A
better section 4".)

### 7. Marbles need a slope, and the engine has no slopes. **should-fix**

"Roll downhill... on the slope where the carpet runs under the bed" (§3.4),
"built on the rocking pencil's code". But:
- `build-level.js` and `game.js` are whole-tile collision: no slope anywhere
  (read from code; grep finds none).
- The pencil rocks you in place when you stand on it (`ROCK_RANGE`). It isn't
  a rolling hazard.

So marbles are a new collision shape plus a new moving-hazard type. That's a
fourth new idea in a level whose plan says "about three", and a likely
rebuild of the collision code.

**Proposed change:** cut them from level 2. If a rolling thing is wanted,
roll it on flat floor, released from a tipped jar on a timer, and use the
mouse's runway code. Better kept for level 3.

### 8. The pillow ending breaks room decision 9, and leans towards Toy Story. **should-fix**

- `ROOM-PLAN.md` §2: **"No bed covers, no posters, no window, no people."**
  That was accepted on 2026-12-10. The plan's §2 cites decision 9 only for
  "no window or poster" and builds an act on the bedspread. It can be
  revised, since decision 9 exempts "the furniture he climbs". But it must be
  put to Fahad as a change to an accepted decision, not passed through.
- **Toy Story 1** is built around a child's bed: the toys' leader's place on
  the bed, a new toy taking it, toys climbing on and leaping off the bed. A
  toy soldier fighting up a bedspread to the pillow, to wind a toy waiting
  there, is that film's most famous geography. Nothing in it is on the
  README's named list, so this is not a blocker. But it's the drift the hard
  rules exist to stop, and it's the level's ending, the frame people
  remember.
- **The bedspread's pattern** must be checked too: no cowboy or space motif,
  no clouds, no stars-and-rockets. A plain woven or check cloth.
- **Practically,** a top won't spin on a pillow or a mattress (finding 13),
  and the plan's finale puts two tops there.

**Proposed change:** go up the bedspread, cross a short stretch of mattress,
and end on **the bedside table**: hard wood, the next piece of furniture. It
holds a **wind-up alarm clock**, which R5 already proposed and cut. The run-down toy waits by it.
- It's clockwork, the hero's own theme: a ticking giant over the last fight.
- It's a hard surface for the tops.
- It's not Toy Story's bed. The bed becomes the way up, not the destination.

If the pillow is kept, Fahad should choose it knowing this.

### 9. The dim will sink the jack, the weakest silhouette in the game. **should-fix**

The jack's box is painted near-black navy (`jack.js`: `#0d1120` to
`#495a97`). It's already the lowest readability score in level 1: "19 lid px
at 3:1 (bar 12)" at round 0 (`LEVEL1-REPORT.md`, measured).

"Toys drawn above the dimming" keeps their colours, but contrast is against
the background. A dark toy on a dimmed set loses its edge. The same goes for
the set itself:
- a coin or a book you must land on;
- a duct you must not fall in.

These are geometry, not mood. Dimming them is the visibility mechanic the
plan rejects.

**Proposed change:**
- Run the readability check on the **greybox dim** (L2-B), not after the art.
- Put every jack under the bed in a light bar, or give it a lit rim.
- Give every standable top edge and every duct lip a lit edge line.
- Dim towards a blue-grey, not black, so dark tin still has an edge.

### 10. The dim as a full-world overlay could double memory on a phone. **nit (measured base, estimate)**

Level 1 already uses 24.0 MB in 14 canvases (`LEVEL1-REPORT.md`, round 10). A
baked overlay the width of a 360-column world:
- 7,200 px wide × roughly 700 px tall × 4 bytes is about 20 MB;
- that's on top of level 2's own set layers.

**Proposed change:** bake the dim into the under-bed set pieces' own colours,
or into screen-wide tiles, and put "memory under 30 MB" in L2-D's gate.

### 11. Sections 8, 6 and 13 each have a likely unfair death. **should-fix**

- **8, the charger cable with a jack at the top.** He can't fire while
  climbing, and a hit makes him let go. If the jack can see the top of the
  cable, it shoots a defenceless player off a climb. Level 1 made its first
  desk climb "nothing hostile up there" for exactly this reason
  (`build-level.js` SECTIONS, col 120). Set the jack back so it sees him only
  after he steps off (`dy < 90` and range), and fight on the top.
- **6, the mouse nest: three mice in a tight space.**
  - The mouse is the cold reviewer's **commonest death**, and it bites about
    every 1.2 s, emptying a full wind in under four seconds (`FOR-FAHAD.md`
    taste call 9).
  - A tight space removes the answer level 1 relies on: back off and shoot
    the over-run.
  - Release the mice at least 2.5 s apart, give the space room to retreat,
    and put a flag before it.
  - The section must wait for Fahad's answer to taste call 9.
- **13, springs over "a gap in the covers".** On a mattress a gap is a fall
  to the floor, 370+ px down, and the whole climb again. Either the gap lands
  on something soft one tile down (a fold in the cover), or a flag sits at
  the top of the bedspread. The plan's flag at its **foot** doesn't cover
  this.

### 12. The "soft going" mattress will be a slog. **nit (opinion, from code)**

The cushion sinks you, and "only quick double taps move you" (`build-level.js`
legend `u`; the "SOFT! TAP ▶ ▶ QUICKLY" hint fires for two of the three bots
in level 1). A mattress of it, even "shallower", is a stretch of tapping
before the finale. Keep soft going to a few columns, as on the chair, or
make the mattress ordinary ground with the springs as its feature.

### 13. Tops on soft ground. **nit**

A top doesn't spin on a pillow or a mattress. Players who've spun one know
this, and it will read as wrong. Keep tops on hard surfaces: the floor, the
coin, a book, the bedside table.

### 14. The bots aren't in the scope, and they're the gates. **should-fix**

Level 1's gates were the four bots' bands (`LEVEL1-REPORT.md`):
- walker clears 0/6;
- sprayer collapses on at least 4/6;
- careful bot clears 6/6;
- person bot clears 6/6.

The plan's L2-B gate is only "you play it". For the bands to mean anything
on level 2, the careful and person bots must learn two new things:
- **shooting a top,** under finding 1's design: aim, stop at the right shot
  count, wait for the wobble;
- **climbing a wall sideways around pins.**

That's new bot code in `test-challenge.js`, not a parameter change. Without
it, the first measured curve arrives after the art.

**Proposed change:** L2-B builds the bots for tops and walls, and its gate is
the four bands plus Fahad's play.

### 15. The length estimate ignores the vertical and the waiting. **nit (estimate)**

360 columns at level 1's pace gives the plan's ~70 s person median. But
several things take time that columns don't count:
- the bedspread climb is mostly rows, about 3 s or more of climbing;
- the cable is about 2 s;
- every top costs a wait or a wobble;
- soft going is slow.

My estimate is 80-90 s for the person bot. `RANK_FAST = 45` and
`RANK_SLOW = 90` are constants in `game.js`. As decision 8 implies, they
must become per-level, or level 2's time score is near zero for everyone.
Measure by the bot, not by columns.

### 16. Room decision 6 and room rule 7 need a word for walls. **nit**

Rule 7: "anything that looks climbable in the play band is climbable". Under
the bed, cloth is everywhere: the sock, the fringe, the bed skirt. Say which
cloth is climbable. For example: only cloth that hangs **with a visible hem
and stitched patches**. Draw every other fabric at 0.6 depth or lying flat.

### 17. The plan's status line is out of date. **nit**

§1 says "Round 10 (verification) has not run". It has: commit `557e57d`
("Level 1 round 10: verified"), with a round 10 row in `LEVEL1-REPORT.md`.
What's open is Fahad's session and the 12 open taste calls (`FOR-FAHAD.md`
lists 13). Update §1 and decision 1 to match.

### 18. The level 1 baseline will move under L2-A. **should-fix**

L2-A's gate is "level 1's bots identical to the frame". Fahad's session can
change level 1, and two of the calls it settles move the bots:
- flag 2's place (taste call 8);
- the mouse's bite rate (taste call 9).

If L2-A runs alongside the session, its reference frame moves under it.

**Proposed change:** apply the session's level 1 changes first, re-baseline,
then run L2-A against that. Or run L2-A first and apply the session's
changes as a separate, measured step after it. Don't interleave them.

### 19. Hard-rule check of every named object. **nit (no violation)**

Each object checked against the Toy Story films (1-4), Metal Slug and the
README's rules:

| Object | Finding |
|---|---|
| Tin top, sock, coin, book, charger cable, bed springs, mouse nest | No match. |
| Cymbal monkey | Correctly ruled out (Toy Story 3). |
| Bed, bedspread, pillow | Finding 8. |
| Chattering teeth (offered for level 3) | Verify against all four films before it goes into any plan. I'm not certain it's clear. |
| Rusty soldiers on stacked patches (section 12) | Two uniformed figures in a vertical column can read as a formation. Never two on one screen in matching poses: their Anims are already separate (`mkEnemy`), keep their beats offset. |
| Three mice | "Never in step" is right. Make it a builder check: release times differ. |

## A better section 4

About 340 columns, but the climb adds rows, so measure it by the bot (target
person median 75-85 s, careful about 55 s). Three new ideas: **the dim, the
wall, the top**. Everything else is a recap or a pair. Marbles are cut, and
the springs are the ruler in new clothes. Five flags (F1-F5).

| # | Section | New idea | What it asks |
|---|---|---|---|
| 1 | Out of the box, across the rug (cols 0-22) | none (recap) | run, shoot a lone soldier, one duct |
| 2 | The fringe (23-42) | **the dim** | walk from light into dark under the bedspread's edge. A mouse in the first light bar. Ducts and ledges have lit edges. |
| 3 | A cloth over a fallen book (43-58) | **the wall** | climb 3-4 rows, steering round one safety pin, onto the book. Nothing hostile. **F1** on the book. |
| 4 | A top seen from above (59-80) | **the top** | from the book, a top spins in a long space below and can't reach you. Shoot it slow, wait for the wobble, topple it. Learn it where it can't hurt you. |
| 5 | A top on your level (81-102) | none (pair: top and floor) | down to its level, in a long space with one block. Jump it, shoot it slow, use the wobble. |
| 6 | The mouse nest (103-125) | set piece | **F2** before it. Three mice from a sock, at least 2.5 s apart, with room to back off. |
| 7 | The run-down toy (126-145) | none | rescue for the spread gun, guarded by a top. The spread spins it down three times faster. |
| 8 | Up the charger cable (146-165) | none (recap: the cable) | a climb with a jack set back on the bed rail, out of sight until you step off. **F3** on the rail. |
| 9 | Under the bed's far end (166-200) | none (pair) | a top in a **short** space while a jack fires across it: the hard pairing, after a flag |
| 10 | Out, to the foot of the bedspread (201-215) | none | light again, a breather, **F4** |
| 11 | Up the bedspread, lower half (216-228; about 10 rows) | none (the wall, tested) | steer round pins and loose threads from patch to patch. One soldier on the top patch, out of sight until you reach its row. |
| 12 | The bedspread's upper half (229-240; about 10 rows) | none (pair: wall and toys) | patches with a soldier and a mouse along a hem. A hit knocks you a tile down, not off. **F5** at the top edge. |
| 13 | Across the mattress (241-275) | none (the ruler, as bed springs) | firm going with two soft folds. Springs throw you over a dip in the cover, onto cloth, not over the edge. |
| 14 | The bedside table (276-340) | finale | a hop down onto hard wood. Two tops and a jack, under a ticking wind-up alarm clock. The run-down toy by the clock is the goal. |

Flag gaps: 0→48→103→160→210→240. Each is under 60 columns, against level 1's
limit of 70, and each sits before something new or hard.

## The decisions in section 7

1. **Order.** **Agree, with a change.** Fahad's session first. Round 10 is
   already done (finding 17). Start L2-A only after the session's level 1
   changes have landed and the bots are re-baselined (finding 18), or its
   "identical to the frame" gate measures against a moving target.
2. **One new enemy, the top.** **Agree to one, and the top, but not as
   specified.** Shots slow it and it wobbles at zero spin (finding 1), with
   the numbers of finding 3. As written it's an armoured waiting game the
   gun won't aim at.
3. **The setting.** **Agree to under the bed and up it. Disagree with ending
   on the pillow.** End on the bedside table (finding 8), and ask Fahad
   explicitly to revise room decision 9's "no bed covers".
4. **The new verb.** **Agree,** with the control rules of finding 4, the
   hit rule of finding 5, and the cloth taught early (finding 6). The
   alternative, a ledge staircase, is what the desk's book pile already is.
   It would make level 2 a reskin.
5. **The dim.** **Agree: mood only.** Add lit edges on everything you stand
   on or fall into, a light or rim for every jack, and the readability check
   run at greybox (finding 9).
6. **Wind carry-over.** **Agree: no.** Every level starts full, so a level
   can be replayed alone and its rank stays comparable.
7. **Locked until level 1 is cleared.** **Agree.** Add a URL switch for
   testing (like `?aim=free`), so reviewers and bots can open level 2
   directly.
8. **The rank bar.** **Agree.** Make `RANK_FAST`/`RANK_SLOW` per level, set
   from level 2's own person bot (finding 15). Settle taste call 2 first, so
   the table isn't changed twice.
9. **How many levels.** **Agree: "Level 2 of 2"** until level 3 is planned.
   Simpler still: drop "of N" from both clear screens and say "Level 2". Then
   nothing promises or under-promises.
