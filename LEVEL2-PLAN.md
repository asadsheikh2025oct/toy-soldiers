# Toy Soldiers: the level 2 plan

*Drafted 2026-12-14 for Fahad. A draft to argue with: nothing is built and no
decision below is taken until you answer section 7. Written in the same shape
as `ROOM-PLAN.md` and `CHALLENGE-PLAN.md`.*

## 1. Where things stand

Level 1 is built through round 9. Three things are still open, and they
matter here:

- **Round 10 (verification) has not run.**
- **Your 20-minute session in `FOR-FAHAD.md` has not happened.**
- **12 taste calls are open.** Four of them set numbers level 2 inherits:
  - the rank table (2, 3);
  - "Level 1 of 1" on the clear screen (4);
  - flag spacing (8);
  - the mouse's bite rate (9).

**Recommendation: do the session and close round 10 before level 2's
greybox (stage L2-B below).** Stage L2-A, the engine work, can run alongside
them because it doesn't touch how level 1 plays.

### What level 1 teaches

| | |
|---|---|
| **Verbs** | run, jump, shoot (aim is automatic), rewind the spring, climb a leg or a cable, wade the cushion, ride the ruler springboard |
| **Toys** | the rusty soldier (winds up, fires along a bearing), the mouse (charges and bites), the jack (armoured while shut, judders, fires) |
| **Hazards and props** | ducts, tacks and pins, the spill, rocking pencils, keys, the run-down toy (gives the spread gun until you're hit), four flags |
| **Length** | 305 columns. The careful bot clears it in 42.8 s; the person bot's median is 58.8 s, a C. |

Level 2's job is to take all of that as known, give it one or two new things
to say, and ask harder questions with it.

## 2. The idea: under the bed, and up it

At 54 mm the bed is the biggest thing in the room. In level 1 it's a dark
band overhead with a slipper under it. Room decision 8 held the bed back
"until Fahad has played the desk". Level 2 is the bed.

**Level 1 was a lit room. Level 2 leaves the lamp behind.** It plays in
three acts:

1. **The bedspread's edge (lit).** Out of the box he climbed into at the end
   of level 1, across the rug to where the bedspread hangs to the floor. A
   short warm-up that uses only level 1's ideas.
2. **Under the bed (dim).** A long low space, lit in slanting bars where the
   lamp gets under the fringe. It holds what's lost under a bed: a sock, a
   coin, marbles, a fallen book, a charger cable, dust. This is where the new
   toy lives.
3. **Up the bedspread to the pillow.** Out the far side and up the hanging
   cloth: the first climb that's a wall, not a pole. Then across the mattress
   (soft, like the cushion, with springs underneath) to the pillow, where the
   level ends.

Why this and not somewhere else:

- **It's still the same room.** The art, palette and scale carry over, so
  level 2 is built in the established style, not a new one.
- **It changes the light, which nothing else has done.** Level 1's look was
  settled under one lamp. Light and shadow is the cheapest way to make a
  level feel new without new rules.
- **It goes from flat to vertical.** Level 1 is mostly a floor with a desk
  in the middle. Level 2 ends with the tallest climb in the game, so the
  ending is something you earn by going up.
- **It's clear of the banned list.** No window or poster (room decision 9),
  no humans, nothing from Toy Story or Metal Slug. The bed's contents are
  generic household things.

**Alternatives considered:**

- **The landing and the stairs.** It leaves the room, which needs a second
  art direction. Better for a level 3 or 4.
- **The bathroom** (water against clockwork is a strong theme). It also
  needs a new set and new water physics. Same answer.
- **The windowsill and curtains.** It's against room decision 9.

## 3. What's new: one toy, one verb, one place

The challenge plan's rule was **one new idea per section, then pairs.** A
level gets about three new ideas and spends the rest of its length
combining them with the old ones.

### 3.1 The new toy: the tin spinning top

A clockwork top that a pull of its ripcord sends **spinning along the floor.
It bounces off walls and wobbles as it slows.**

| | |
|---|---|
| **Spinning fast** | Bullets spark off it. It hurts like a tack on contact. You jump it. |
| **The wobble** (about 1 s) | It tilts, slows and grinds: the **telegraph**. This is when it can be shot (3 hits). |
| **After the wobble** | It rewinds itself and spins again. Unless it's stopped, it never runs down. |

What it adds:

- **A timing question.** Level 1's toys ask *where* to aim. The top asks
  *when*, which fits "the gun asks a question" from challenge stage B.
- **It turns walls into part of the fight.** A top in a short space between
  two walls comes back fast. In a long one it wobbles out in the open. The
  level can tune difficulty with wall spacing alone.
- **It's easy to read at 2:1.** A spinning top is a silhouette nobody
  mistakes. The wobble is a big motion, not a two-pixel tell, which the
  escapement lesson in the README warns about.
- **It's safe.** It isn't military, isn't uniformed and isn't in Toy Story
  or Metal Slug. It's a single object, so it can't become a uniformed mass.
  Like the hero, it's drawn in the rusty-tin palette family.

**Alternatives:**

- **Wind-up chattering teeth.** They hop in arcs, so they ask for a jump
  and a shot together. Good, and a candidate for level 3.
- **A tin pecking chick.** Too close to the mouse: one more thing that walks
  at you.
- **The cymbal monkey.** Ruled out: it's in Toy Story 3.

**Needs your yes:** level 1's rounds held "no new enemy types" as absolute.
That was a rule for level 1. Level 2 adding exactly one is your decision
(7.2).

### 3.2 The new verb: climbing a wall (the bedspread)

Level 1 taught climbing on poles: the chair leg and the lamp cable, both
straight up. **The hanging bedspread is a climbable surface several tiles
wide.**

- While on it, ← and → **move him sideways.**
- Jump still climbs, with the same controls as room decision 6, so the
  phone keeps its four buttons and nothing is relearned.
- Things are **pinned to the cloth:**
  - safety pins: tacks, but you go around them;
  - loose threads: you slide faster on them;
  - a sewn-on patch: a ledge, where you can stand and fire.
- **No firing while climbing**, as in level 1. The patches are where the
  fight happens.

It deepens a verb the player already knows instead of adding a fourth
button, and it makes the last act a vertical climb, unlike anything before.

### 3.3 The new place: the dim, and how it stays fair

The dark is a mood, not a mechanic.

- **Every telegraph stays readable.** Level 1's readability bar (70% at
  play size) applies under the bed too. Toys, bullets, keys and hazards are
  drawn **above** the dimming, not under it, so they keep full contrast.
  Only the set dims.
- **Bars of lamplight** fall through the gaps in the bedspread. They do
  nothing mechanically. They do two jobs:
  - they lead the eye along the route;
  - they make good spots for a flag or the run-down toy.
- **It stays cheap.** The dimming is drawn once, ahead of time, as a layer,
  never per frame. The phase 6 note about GrassHopper's 5 ms blur applies.

**Rejected:** a torch the player carries, or toys that only move in the
dark. Both make visibility a rule, and on a phone at 2:1 that's where a
pixel-art game stops being fair.

### 3.4 Smaller additions, each using an existing rule

| Thing | What it is | Built on |
|---|---|---|
| **Marbles** | Roll downhill when bumped; a moving hazard on the slope where the carpet runs under the bed | the rocking pencil's code |
| **The coin** | A wide, low, solid platform | a shelf |
| **The charger cable** | Climbable, hanging from the bed frame | the lamp cable (`L`) |
| **Bed springs** | Under a thin patch of mattress, they throw you | the ruler springboard (`z`) |
| **The mattress top** | Soft going | the cushion (`u`), shallower |
| **The mouse nest** | A set piece: three mice in a sock, let out one at a time, never in step | the mouse |

## 4. The level, section by section (a first draft)

This is a draft of the curve, not a layout. The layout comes from the
greybox, by playing it, the way level 1's did. **Target: about 360
columns**, roughly 1.2 times level 1. Time targets:

- careful bot: about 50 s;
- person bot: median about 70 s, still a C.

| # | Section | New idea | What it asks |
|---|---|---|---|
| 1 | Out of the box, across the rug | none (recap) | run, shoot a lone soldier, one duct |
| 2 | The fringe | **the dim** | walking from light into dark, with a soldier in the first light bar |
| 3 | A top between two blocks | **the top** | alone, on flat ground, close walls: learn the wobble safely |
| 4 | Marbles on the slope | **marbles** | timing a run under rolling marbles |
| 5 | The coin and the fallen book | none (pair) | a soldier on the coin, a top below |
| 6 | The mouse nest | **the set piece** | three mice in turn, in a tight space |
| 7 | The run-down toy | none | rescue for the spread gun, guarded by a top (the spread makes the wobble easy) |
| 8 | Up the charger cable | none (recap of the cable) | a climb with a jack at the top |
| 9 | Under the bed's far end | none (pair) | a top in a long space, a jack firing across it |
| 10 | Out, to the foot of the bedspread | none | light again, a breather, a flag |
| 11 | Up the bedspread | **wall climbing** | sideways around safety pins, from patch to patch |
| 12 | The bedspread's top half | none (pair) | climb, patches with soldiers on them, a mouse along the hem |
| 13 | The mattress | **springs** | soft going, and springs over a gap in the covers |
| 14 | The pillow, guarded | finale | two tops and a jack in an arena; the goal on the pillow |

Flags: five, one more than level 1. The builder's limit goes up from four,
with the reason written down, as room decision 13 did. One flag sits at the
**foot** of the bedspread climb, so a fall doesn't cost the whole under-bed
act. That's taste call 8's lesson applied before it costs anything.

**The goal.** He reached his box in level 1. In level 2 he reaches **the
pillow**, where a second run-down toy sits, the one level 2 is about.
Winding it is the ending:

- the two toys cheer;
- the stats and rank;
- "Level 2 of N".

This repeats level 1's ending as a pattern, so it reads as an ending, with a
new payoff.

## 5. Engineering: what has to change before a second level can exist

Level 1 is written as the only level. The game, the builder and every bot
assume it.

| Today | Needed |
|---|---|
| `game.js` holds one `LEVEL` constant | `LEVELS[]`, each level its own data file (`levels/l1.js`, `levels/l2.js`); `game.js` loads one by index |
| `build-level.js` has level 1's description inside it, `COLS = 305` | The builder reads a level file. Every rule check is shared, so level 2 gets the same refusals for free |
| `BEST_KEY = 'ts-best-1'`, "Level 1 of 1" | Best time per level; the clear screen offers "next level"; progress saved; a level picker on the splash, unlocked levels only |
| The room is drawn for one room | Per-level set and lighting; the room's drawing code split into shared pieces (floor, rug, blocks) and per-level pieces |
| Bots and checks hard-code level 1 columns | The suites run per level; **level 1's bots must stay unchanged to the frame** after the refactor. That's the proof the refactor broke nothing |
| One music loop | A level 2 tune: same instruments, darker key, a slower 19-ish-second loop |

**The rule for this stage:** it adds no content. It ends with level 1
playing identically, measured by its own scorecard, and an empty level 2
that loads.

## 6. Stages and gates

The same rhythm that got level 1 done: **greybox before art, your hands
before the next stage, an independent review each round.**

| Stage | What | Gate |
|---|---|---|
| **L2-A: Engine** | Section 5. No content. | Level 1's bots identical to the frame; the suites green |
| **L2-B: Greybox** | The whole level in flat shapes. The top built properly (it's play, not art), wall climbing, marbles. The builder's rules extended to tops and wall climbs. | **You play it.** Does the curve work, and is the top fun? |
| **L2-C: The top, drawn** | The top's rig and poses in the pose system, readability checked at play size, its sounds | You look at it, and the no-Nazi/SS and Toy Story check on it |
| **L2-D: The set, drawn** | Under the bed, the dimming and light bars, the bedspread, the mattress, the pillow | Stills, then play, on the laptop and a phone |
| **L2-E: Sound and the ending** | Level 2's tune, the new voices (spin, wobble, the marble's roll), the ending | Your listening pass |
| **L2-F: Rounds** | Up to six review rounds, as `LEVEL1-ROUNDS-PLAN.md`: a reviewer, fixes, a scorecard row each round | A cold full play with no blocker, and a `FOR-FAHAD.md` session |

Level 1 took ten rounds after its stages. Level 2 should need fewer: the
systems, the checks and the reviewer's brief exist now. Six rounds is the
cap, not the plan.

## 7. Decisions for you

1. **Order.** *Recommended:* your level 1 session and round 10 first. Stage
   L2-A can start now, alongside them.
2. **One new enemy type in level 2: the tin spinning top.** *Recommended:
   yes, and only that one.* Alternatives: chattering teeth (3.1), or no new
   toy (level 2 is a remix of level 1's three toys; weaker, I think).
3. **The setting: under the bed, then up it.** *Recommended: yes.*
   Alternatives are in section 2.
4. **The new verb: climbing the bedspread sideways.** *Recommended: yes.*
   The alternative is no new verb, and the bedspread drawn as a ledge
   staircase.
5. **The dim.** *Recommended: mood only, with toys and hazards drawn above
   it at full contrast.* The alternative is a visibility mechanic, which I
   recommend against (3.3).
6. **Does wind carry over from level 1?** *Recommended: no.* Every level
   starts full, so a level can be replayed alone and its rank means the same
   every time.
7. **Is level 2 locked until level 1 is cleared?** *Recommended: yes, with
   the picker remembering the unlock.* Otherwise a first-time player can
   skip the level that teaches the controls.
8. **The rank bar.** *Recommended:* the same table as level 1, with the
   time thresholds set from level 2's own person bot, so a C means the same
   thing in both levels. This waits on taste call 2.
9. **How many levels in all.** The quality plan says "levels 2–7", and the
   clear screen will say "Level 2 of N". *Recommended:* say "Level 2 of 2"
   until level 3 is planned. Promise only what exists.

## 8. What this plan does not do

- It doesn't change level 1's layout, toys or numbers. Level 1's scorecard
  is the regression check for everything here.
- It doesn't touch the hero's drawing, `RUN`, the jump, the gun, the
  resolution or the pixel scale.
- It adds no bosses. The pillow arena is a set piece made of existing toys
  plus the top. A true boss is a bigger idea, better kept for a later level.
- The hard lines are unchanged, for the top and anything after it:
  - no Nazi or SS resemblance;
  - nothing from Toy Story or Metal Slug;
  - no humans;
  - nothing that marches in step.
