**FINAL 2026-12-17.** Fahad has answered all four questions in §7. The
build starts from this text.

# Round 11: the carousel boss and its tin spider, designed on paper (2026-12-17, revised)

*Fahad chose "Design now, build after". This is the design only. No game
code, map or test has changed. The build starts after `ex-r10c` is
committed, and only once Fahad has seen this revision. Its numbers are
starting values. The bands in §6 are fixed now, before any code.*

*Revised the same day, after Fahad's answers. The boss is now a carousel
with lights, and a wind-up tin spider runs round it: you shoot the
spider, and the spider throws low webs. The first design (tin hoops) is
superseded; it is kept in a short note at the end. The coordinator's
rulings on the first draft still stand, carried over in §6 and at the
end.*

*Built against the level as committed at `ex-r10b`, with round 10c's
changes from its plan: keys are the only wind-up, the drain stays on (1 a
second, floor 25), and a toy you stop gives no wind back.*

**Fahad's answers (2026-12-17), in his words, which this design follows:**
- the look: "improve the design, perhaps add more colours and lights
  similar to a real carousel";
- "no key when fighting the carousel";
- "a life bar will crowd the screen, the carousel should spin faster and
  faster as it gets hit until the final hit which grinds the spinning
  carousel to a stop";
- the spider: "the carousel shows a spider spinning around the carousel,
  the idea is to hit the spider, the spider can hide inside the carousel
  to dodge the player's bullet, perhaps hides after every 2 seconds for
  about 1 seconds and then come up and spin around the carousel, the
  spider can only be hit if its infront facing the hero, the spider must
  jump over or hide to evade bullets if its not directly infront of the
  hero";
- "instead of hoops, we'll use spider webs, only low spider webs which can
  avoided by the player by jumping over, the difficulty comes with faster
  moving and more frequent spider webs as the spider gets hits";
- "to beat the spider, a player must hit the spider 7 times";
- "no warnings or twitch because its the level 1 final boss and must be
  different to other toys". This covers the spider's hiding and dodging.

**The spider is part of the carousel boss, not a new enemy type.** It is
a wind-up tin spider toy with a key on its back, not a real spider.
Fahad's request is his approval for it as part of the carousel boss (the
coordinator's ruling, 2026-12-17).

**The pictures** (`scorecard/`):
- `ex-r11-design-sprites.png`: the carousel at 3×, and at 1:1
  underneath. The frames are:
  - asleep, with its lights off;
  - four turning frames, with the lights chasing and the spider in front
    and behind;
  - the spider hiding;
  - the spider hopping a shot;
  - run down.
- `ex-r11-design-spider.png`: the tin spider at 6× and 1:1, in front,
  behind, hopping and run down, and a web.
- `ex-r11-design-arena-asleep.png`, `-arena-arrival.png`,
  `-arena-fight.png`: the carousel in real frames of the toy-box room
  (`ex-r10b`), with 3× close-ups. In the fight, the spider is in front
  and two webs are sliding at the soldier.
- `ex-r11-design-arena-behind-and-stop.png`: top, the spider behind (it
  can't be hit there); bottom, the carousel ground to a stop, the spider
  on its back.
- `ex-r11-design-superseded-hoops.png`: the first design, for the record.

These are mocks, drawn by a throwaway script outside the repo. The builder
redraws them properly, at the same size, palette and look.

---

## 1. The hard-rule check, done first

| Rule | How the carousel and the spider keep it |
|---|---|
| **Nothing like Toy Story** | **The spider is a plain tin spider:** one round tin body, eight thin jointed tin legs, and a brass wind key on its back. It has no doll or baby head and no mismatched toy parts on spider legs. Toy Story's spider-legged mutant toys are exactly what it avoids. It has no mouth and no expression. Its only features are **two small brass bead eyes**, which show only when it faces you, as the readable sign that it can be hit (question 2). |
| **Nothing like any known spider boss** | These are the familiar spider bosses, and what this one does instead: **(1) The giant spider that drops from the ceiling on a thread:** this one is toy-sized, never leaves its carousel, and never hangs from anything. **(2) A spider built round one big eye:** this one has two bead eyes and no eye-boss look. **(3) A spider queen** laying eggs or sending out little spiders: there is one spider, and it makes nothing. **(4) A mechanical spider tank with guns:** this one has no weapons and no armour; it throws webs that slide on the floor. **(5) A web-covered lair, or a spider climbing walls:** the room stays as it is, and its webs vanish at a wall or after 3 s. **For the reviewer:** check the build against this list, not against the word "spider". |
| **Nothing like Metal Slug** | No guns, barrels, turret or tracks, and nothing explodes. At the end it **grinds to a stop**, like an overwound music box. |
| **Nothing like a fairground or a carnival boss** | It has lights now, as Fahad asked, but it is a **tabletop toy carousel**, the kind that runs on a key and a few small bulbs. There are only 7 bulbs round the rim and 9 tiny ones on the base, all warm white. It has no clown, no ticket booth, no midway, no big bulb-studded sign and no calliope waltz, and **no face on the carousel**. |
| **No banned toy** | The three horses have **no riders**: no humans, no child, nothing soldier-like, no aliens. Neither a horse nor a tin spider is on the banned list. Nothing wakes because people left: it is clockwork, and the key you see turning is what wakes it. |
| **No Nazi or SS likeness** | Nobody rides it. Neither the carousel nor the spider carries any insignia, eagle, skull, cross, flag or banner. The colours are **cream, plum, dark tin green, a pale blue-green and brass**: no red, white and black scheme. It is drawn **side-on only**, so no top view of radial spokes appears. The spider's legs are drawn in a fan, side-on, never as a turning radial symbol. |
| **No writing beyond the blocks' letters** | None anywhere, on the carousel, the spider or the webs. |
| **Pixel art at the current resolution** | The carousel is 64 × 64 game pixels, the spider 22 × 13 with its outline, and a web 16 × 9. All are 1:1 on the 640 × 360 canvas, baked into atlases (`Pose`) like every toy. |
| **RUN = 190** | Untouched. |
| **The chair climb stays free of toys** | The boss is at cols 297–306. The chair is at cols 176–192. |
| **Nothing Fahad placed changes shape** | **The map is byte-equal.** The boss is not on the map: `game.js` adds it, behind its switch. The bookcase, the box, the three guards, flag 4, the key at col 266 and the walls are unchanged. **No key is added** (Fahad). |
| *Also:* navy, and a lid that rises, belong to the jack | Its blue-green is not navy (its darkest step is `#10262e`, a green-blue). Nothing on it lifts like a lid. The spider's hatch is a slot it drops into, not a lid that rises. |
| *Also:* colours with a meaning already | The lights are warm white `#fff4e2` with a peach halo `#f2c79c`. They avoid **the player's gold `#ffd36e`**, **the key's gold** (`#e3c04a`, `#fff0a8`) and **the coral `#ff7a5e`**. Coral, the game's "this hurts" colour, is used only for **the knot at each web's centre**: the webs are what hurt. |

**Doubts sent to the coordinator, not decided:** none on the content
limits. The bead eyes are a taste question for Fahad (question 2).

---

## 2. The look

**The carousel.**
- **On top:** a brass wind key.
- **The canopy:** a cone striped cream, plum, cream and dark tin green,
  with a brass rim. Below the rim is a dark plum scalloped edge carrying
  **a ring of 7 warm bulbs**. They chase: every other bulb is lit, and
  they swap in step with the turning.
- **The horses:** three on brass poles, in three coats (cream, pale
  blue-green, pale plum), with saddles in the canopy's colours.
- **The base:** a dark green drum with a brass rim and a plum band, **9
  tiny bulbs** (every other one lit), four brass feet, and a dark **hatch
  at the front** where the spider hides.

**The spider.**
- A light tin body lit from the left, with a brass key on its back.
- Eight light tin legs in a fan.
- A **dark 1-px outline**, so its thin legs join into one mass you can
  read. Without the outline it measured 50% against the carousel; with
  it, 98%.
- **In front** you see its two bead eyes: it faces you.
- **Behind** it is dimmer, sits higher on the base, and has no eyes.
  *(Changed 2026-12-17 at the build's final checks: this said "half
  hidden by the pole and the horses". At the very back the centre pole
  cuts it in two, and A1 measured 47%. So the behind spider is drawn
  **over** the carousel, and reads as behind from being dim, high and
  eyeless. A1 is measured at its worst lap position, not one sample.)*
- **Hiding**, it sits half down the hatch.
- **Hopping** a shot, it lifts with its legs tucked.
- **Run down**, it lies on its back with its legs up.

**The webs:** low, pale silver threads with **a coral knot at the
centre**, outlined dark. They slide along the floor.

**Spinning faster:**
- the canopy's stripes, the scallops, the horses' bob and the lights'
  chase all speed up;
- the music-box notes quicken with them;
- the spider's run speeds up too, within the fairness floor in §4.

**The final hit grinds it to a stop** over 1.0 s:
- the turning judders and slows;
- the lights go out one by one;
- a grinding ratchet sound, then silence;
- the canopy sags to one side;
- the spider tumbles onto its back.

What's left stays, harmless. There are **no sparks and no explosion**.

**Readability, on the mocks.** This is `test-room`'s `[readable]`
measure, re-typed for the mocks; the band is ≥ 70%:

| Spot | Measured |
|---|---|
| The carousel asleep on the bookcase | 98% |
| The carousel arriving | 100% |
| The carousel landed, with the spider | 100% |
| The carousel stopped | 100% |
| **The spider in front, against the lit carousel** | **98%** |
| **The spider behind** | **100%** |
| **A web on the floor** | **100%** |

The lights don't wash out the spider or the webs: the spider's outline and
the webs' dark rim part them from the bulbs. The build measures all of
these for real.

---

## 3. Where it sits, and how the fight starts and ends

**The toy-box room today** is cols 288–319:
- the arena's block is at col 288;
- the bookcase spans cols 294–301, so he can walk under it but **can't
  jump there**;
- the guards are the jack (298, under the bookcase), the soldier (305)
  and the mouse (310);
- the box is at col 315, and the back wall at cols 318–319.

**Asleep, from the start of the run.** With the switch on, the carousel
sits **on top of the bookcase**, centred about col 299, with its lights
off and the spider inside, out of sight. Asleep, it is **sealed**:
- it is no target;
- bullets glance off it;
- it hurts nothing.

It counts as a guard, so **the toy box stays shut** while it is going.
**The guard fight is exactly as now.**

**The arrival** starts when the last of the three guards stops:

| Time from the last guard stopping | What happens |
|---|---|
| 0–1.2 s | **The quiet beat.** Nothing moves. The lid stays shut. |
| 1.2–1.8 s | **It wakes:** its key turns three clicks, **the lights flicker on**, a rising three-note music-box chime plays, and it starts to turn. **A shadow marks its landing spot** on the floor, cols 302.5–305.7. |
| 1.8–2.6 s | It **trundles right** along the bookcase top. |
| 2.6–2.9 s | It **tips off the end** and drops to the floor: a thump and a small shake. |
| 2.9–3.2 s | It settles. **The spider pops up out of the hatch:** the fight is on. |

- **The landing never hurts.** If he is under it, he is moved clear to
  the nearer side, with no wind lost.
- **If the camera leaves it** mid-arrival, it finishes landed.

**Where he is when it lands.** During the arrival, a player and the bots
walk on to the shut box ("THE TOY BOX IS GUARDED"). So the fight usually
opens with the carousel **left of him**, 180–230 px away, on open floor
where he can jump (cols 306–314). A player who stayed back is **left of
it**: the open floor there is cols 289–293. Under the bookcase he can't
jump, and webs slide under it (§4, R11a).

**How it ends.** On the **seventh hit** on the spider:
- it grinds to a stop, as in §2;
- it counts as a toy stopped on that hit, for the kill count, the chain
  and "every toy";
- the lid slides off as now;
- **no wind** comes back.

**After a collapse** he is back at flag 4 (col 268). The boss **keeps its
hits, and with them its speed**, as every toy keeps its state. So each
try gets further, and the level always ends.

---

## 4. Its pattern

**The carousel never moves once landed.** Everything happens on the
carousel or comes out of it. The spider sees him anywhere on screen with a
clear line, by the jack's rule (|dy| < 90, `clearShot`), from the moment
it pops up. It throws only while it is on screen and up.

**The spider's round, and when it can be hit.**
- **It runs round the carousel** on the base, one lap every **P**
  seconds. P starts at 2.4 s and shortens by a tenth with each hit, to a
  floor of 1.4 s.
- **"In front, facing the hero"** is read as the **front half of its
  lap**, when you see it cross the front of the base with its bead eyes
  showing (question 2). **Only there, and only while it is up, does a
  shot hit it.** That front window lasts P/2: 1.2 s at the start, never
  under 0.7 s.
- **Anywhere else it evades:**
  - **Behind** (the back half), a shot that would reach it makes it
    **hop**. The shot passes under it, strikes the carousel, and glances
    off with a *tink*.
  - **Hidden**, there is nothing to hit. Shots glance off the carousel.
  - **No warning** comes before a hop or a hide (Fahad).
- **It hides** on a fixed rhythm: **up 2.0 s, then 1.0 s down the hatch**,
  repeating, with no warning (Fahad). It comes back up at the hatch,
  front centre, and runs on.
- **After a hit** it flinches with the white flash every toy has, and
  can't be hit again for **0.5 s**. Then it dives into the carousel for a moment (§6, Amendment 1). So a window gives one or two hits, not
  a whole spring of them. It doesn't hide because it was hit; the rhythm
  stays fixed.
- **A fairness floor, as a check:** in every 4 s of the fight there is at
  least one front window of ≥ 0.6 s while it is up. The 3 s hide rhythm
  and the lap must never line up to keep it hidden through its windows.

**The webs**, Fahad's only attack:
- **Low only.** Each web is 16 × 9 and slides along the floor at his feet.
  **Jump it.** A full jump clears it easily.
- **Thrown only while the spider is up,** from the base on his side.
- **It speeds up with each hit.** A web travels at 130 px/s plus 11 for
  each hit; at 6 hits that is 196 px/s. It never goes above 200 px/s, well
  under his run. *(Was 14 a hit and 214 px/s. Narrowed after Fahad's "no
  web warning": see "No sign before a web" below.)*
- **It comes more often with each hit.** A new web comes every 2.4 s, 0.25
  s sooner with each hit, to a floor of 0.9 s.
- **One web per throw, never a volley.** Webs live 3 s, so at the floor up
  to three can be out at once. They are always at least 0.9 s apart, and
  each is jumped on its own.
- A web goes at a wall, or after 3.0 s.
- **Under the bookcase he can't jump, and webs slide under it,** so it is
  no shelter. R11a steps the bots out from there, and a player learns to.
- Every web is an ordinary enemy shot (`ebullets`), drawn as a web. **A
  web costs 25,** as every shot does. The round 4 dodge rule and
  `blocksShot` handle it as they are.

**No sign before a web** (Fahad, question 1, answered 2026-12-17: "no
web warning"). The spider throws with no rear-up and no twitch, the same
as when it hides or dodges. The web itself is the only cue. The 0.2 s
rear-up this draft proposed is gone: no frame, no timer, no check.

**Is it still fair? The check, redone without the sign:**
- **The reaction the bands assume** is the person bot's: it sees a web
  0.2–0.4 s after it is thrown (the dodge rule's `seeAt`). Then it needs
  about 2 frames of rise to clear a 9-px web. So a web must take **at
  least 0.43 s** from the throw to reach him.
- **How far that is:** 0.43 s × the web's speed. Webs start at the
  carousel's edge on his side (x ≈ 6050 on the left, ≈ 6114 on the
  right). The columns he can stand on are:
  - **left, 289–293:** at least 170 px from the edge;
  - **right, 306–314:** col 306 ≈ 6 px, 308 ≈ 46, 310 ≈ 86, 311 ≈ 106,
    314 ≈ 166.
- **The first draft's numbers fail without the sign.**
  - At 214 px/s, 0.43 s is 92 px, and at the old 230 px/s cap it is 99
    px. So **cols 306–310** were too close for the slowest reaction.
  - The 0.2 s sign had covered this: it cut the distance needed to about
    49 px.
  - Col 310 is an easy place to stop, since the bots stop for a toy about
    70 px ahead.
- **So the speed range is narrowed**, rather than adding a sign back:
  - **cap 200 px/s** (was 230);
  - **8–12 px/s added per hit** (was 8–16), with 11 to start;
  - at 6 hits a web then goes 196 px/s, and 0.43 s is 84–86 px.
  - **Col 311 and everything further out is fair** for the slowest
    reaction. *(Corrected 2026-12-17 on the builder's measure: this
    said col 310. The distances above run from the carousel's edge, but a
    web is 16 px wide, so its leading edge starts at x 6130, 16 px
    nearer. In the loop at 200 px/s a web reaches col 310 in 0.37 s,
    col 311 in 0.47 s, col 312 in 0.57 s, and cols 289–293 in
    0.78–1.18 s. Col 310 still clears with a jump started within 0.33 s.)*
  - Cols 307–309 are hugging the carousel, and the advice is not to
    (below). A web there can still be cleared, but only with a fast jump
    (the builder measured the latest jump start that clears at 0.03 s
    for 307 and 0.13 s for 308).
  - **Col 306 is touching range.** A right-hand web is born at x 6114–6130
    and already overlaps him at x ≈ 6122, so no jump clears it. It
    counts like touching the carousel: a hit you take for standing that
    close. *(Corrected 2026-12-17 on the builder's measure. The first
    text wrongly said a web there was "jumpable on sight". The web's
    start point is unchanged.)*
- **The rate is narrowed too.**
  - After jumping a web he is up about 0.55 s. At an interval of I, he
    has I − 0.55 s on the floor before the next web reaches the same
    spot.
  - At the old 0.8 s floor that was 0.25 s, tight with no sign. So **the
    interval's floor range is now 0.9–1.2 s** (was 0.8–1.2). That keeps
    at least 0.35 s on the floor. The starting value of 0.9 s is
    unchanged.
- **Volleys:** there are none. One web per throw, at least 0.9 s apart,
  each read and jumped on its own. The first draft's volley was a hoop
  pattern and went with the hoops.
- **The bands still hold the rest.** B1 (person 6/6) and the tracked
  "webs faced, dodged and declined, by column" show it if a bot stops too
  close. `[boss-webs]` pins the 0.43 s figure (§6).

**Spinning faster, with no life bar** (Fahad):
- the carousel's turn starts at 2.0 s a lap, and each hit makes it 0.82
  times as long;
- the lights' chase and the music-box tempo follow it.

That is how you see how far along you are. **No HUD is added.**

**Touching the carousel** costs 25 with the knock-back, as any toy.

**No key in or near the arena** (Fahad). The nearest stays at col 266,
before flag 4.

**Fair under the new wind rules.**
- He arrives with what flag 4 gave him: at least 50, less the drain and
  the guards' hits.
- Two webs can end a try. Nothing else takes wind but a web or a touch,
  at 25 each.
- Every web is low and jumpable. The spider's windows never drop below
  0.6 s.
- The boss keeps its hits across a collapse.

The fight is long, so the drain bites here more than anywhere: about 20
wind over a 20 s fight. That is the drain doing its job, and B3 holds it
to a fair cost.

**How long, honestly.** Hits come only from the front, it hides 1 s in
every 3, and everything speeds up. Together that makes this much longer
than the hoop design:
- **The careful bot:** about **14–20 s**, from the spider's first pop-up
  to the stop. Laps are 2.4 s shrinking to 1.4 s, about two-thirds of
  the windows come while it is up, and early windows give 1–2 hits, late
  ones 1.
- **The person bot:** about **18–30 s**. It is late into each window by
  0.2–0.4 s, so it lands fewer double hits and misses more as the
  windows shorten.
- **A weak player:** more than that, with collapses and the run back from
  flag 4 (about 5 s each).
- **If it runs too long, the tuning moves the spider's speed, the hide
  timing and the web rate, never the 7 hits** (ranges in §6).

**What it asks of a player.** Watch the spider's lap, fire as it comes
round the front, and hold fire while it is behind. That saves the spring.
Jump the webs, faster and faster. Don't hug the carousel or stand under
the bookcase.

---

## 5. Its switch

- **The switch:** `addSwitch('boss', 'Carousel at the toy box', 'KeyC')`.
  The pause screen shows **"Carousel at the toy box: on (C)"**. C is free;
  checked in `game.js` at `ex-r10b`. It is **on** by default, kept on the
  device under `ts-sw-boss`.
- **It takes effect when the level next starts** (R, or Play again).
  `FOR-FAHAD.md` says so.
- **Off, the level is exactly as now.** All of these must hold:
  - no carousel or spider is made or drawn;
  - `enemies` is the same list;
  - `arenaX`, `guarded()`, the toy count and the rank's 46/91 are as now;
  - not one extra `Math.random` draw is made.
- **With it on, the other toys' random cool-downs stay the same draws:**
  - make the boss after the map scan;
  - give it fixed starting timers;
  - draw its hide rhythm and lap from fixed numbers, not `Math.random`;
  - compute `arenaX` from the map's guards only.
- **It is one toy in `enemies`.** Its body is the carousel, for touching
  and for the shots that glance off. Its hittable box is the spider's,
  which the gun's aim (`aimTarget`) follows while the spider is up.
- **Every existing suite holds `boss` off** itself, as it holds `drain`
  off. The new `[boss…]` checks and the scorecard switch it on.

---

## 6. The bands, written now for the build

**Baselines:** `ex-r10c`'s committed hashes, drain on and drain off,
measured in a fresh page before any code. The bands don't change after
measuring. A miss after the one tuning pass is not re-banded.

**The tuning pass may move only these.** The 7 hits are fixed by Fahad.
The tuning prefers the spider's speed, the hide timing and the web rate,
in that order.

| Knob | Range |
|---|---|
| Lap P, start | 2.0–3.0 s |
| Lap P, floor | 1.2–1.8 s, with the front window never under 0.6 s |
| Hide rhythm, up | 1.6–2.4 s |
| Hide rhythm, hidden | 0.8–1.2 s |
| Web interval, start | 2.0–3.0 s |
| Web interval, floor | 0.9–1.2 s *(narrowed from 0.8–1.2: no web sign)* |
| Web speed, start | 110–150 px/s |
| Web speed, added per hit | 8–12 px/s, never above 200 px/s *(narrowed from 8–16 and 230: no web sign)* |
| Flinch after a hit | 0.4–0.8 s |
| Post-hit dive D, hits 1–6 | 0.6–1.5 s, starting at 0.8 s *(Amendment 1)* |

**No sign before a web is fixed** (Fahad). The tuning pass may not add
one, nor any rear-up or twitch.

**If the person bot can't clear 6 of 6 after that pass,** the builder
stops and asks the coordinator.

### Fahad's decision, 2026-12-17: a shorter fight, final values

Fahad chose to **"Accept a shorter fight"**. The build uses these final
values:
- **Set B:** lap 2.0 s, up 2.2 s, hidden 1.2 s;
- **flinch 1.0 s**, which is above the table's 0.4–0.8 s, as part of his
  decision;
- **no dive**.

**B4's floors change, by his decision:**
- the person bot's fight: **11 s** (was 12 s);
- the webs at the person bot: **5** (was 6).

Everything else in §6 stands as written.

**Corrected after the review, 2026-12-17** (REVIEW-EX-R11 F1 and Q-C1, the
coordinator's rulings):
- **The 11.7 s figure came from a person bot firing into the closed hatch.**
  It reacted to a pop-up no person can see coming, and 3 of its 7 hits came
  that way.
- **Fixed** (it now reacts only to a spider that is up), set B gives a person
  fight of **21.7 s** with **9 webs**, and the careful bot 11.4 s. That meets
  B4's floors as first written (12–35 s, at least 6), so the lowered floors
  are **moot**. The ~22 s fight waits on Fahad's word.
- **The flinch is 0.8 s,** inside the table's 0.4–0.8 s. Fahad's option didn't
  name 1.0 s, and every figure measures the same at 0.8.
- **The final values:** set B, flinch 0.8 s, no dive.

### Amendment 1 (after measuring; bands unchanged), 2026-12-17: the post-hit dive

***Not used: withdrawn after two misses.*** *Kept below for the record.*

*This replaces a first Amendment 1, written the same day, that widened
the flinch to 0.5–1.0 s. That can't lengthen the fight: the person bot
lands at most one hit per front window, so the next window comes after
any flinch anyway. The flinch is back at 0.4–0.8 s.*

**Why.** The builder measured the fight before any tuning was kept:
- **No setting inside the ranges above meets both** `[boss-window]`'s
  0.6 s floor and B4's 12 s floor for the person bot's fight.
- **At the starting values** the person fight is 15.3 s. But in some 4 s
  stretch, the best window at 1–2 hits is only 0.53–0.55 s, under the
  floor.
- **Set A** (lap 2.2 s, up 2.3 s, hidden 1.0 s) and **set B** (lap
  2.0 s, up 2.2 s, hidden 1.2 s) meet the window floor. But the person
  fight drops to 11.4–11.7 s, under B4's floor.

The coordinator ruled that **the bands don't move**, and that the design
may be amended in writing before one fresh pass. So we need a knob that
**lengthens the fight without shortening any window.**

**The knob: after each hit, the spider dives.**
- **Hits 1 to 6:** after the hit's white flash, the spider ducks into the
  carousel **where it is**, drawn as the hidden state. It stays down for
  **D seconds**, then comes back up **at the same place** and carries on.
  D is a tuning knob: **0.6–1.5 s**, starting at **0.8 s**.
- **The 7th hit has no dive.** It grinds the carousel to a stop, as
  written.
- **No warning**, as Fahad asked. The dive follows your own hit, so the
  player sees why it happens. It is Fahad's "hide inside the carousel to
  dodge", not a new move.
- **The carousel keeps turning** while the spider is down. The turn is
  only the carousel's picture, and it has already sped up from the hit.

**What stops during a dive.** This is what makes the dive shorten no
window. **The spider's three clocks stop** for D seconds, then run on
from where they were:
- the lap (where it is on the base);
- the hide rhythm (2.0 s up / 1.0 s down);
- the web timer.

The fight on the spider's own clock is then exactly what it would have
been without the dive, only **D later from that hit on**:
- **No window is shortened.** A window cut by a hit carries on after the
  dive with all its time left. Every later window is the same length,
  just later.
- **The dive is not one of the hides,** and it doesn't move the hide
  rhythm against the lap. The rhythm is stopped, not restarted.
- **The fight gets exactly 6 × D longer** for every bot and every
  player. That is about +4.8 s at D = 0.8 s. Set A's 11.4 s then becomes
  about 16.2 s, and set B's 11.7 s about 16.5 s: both inside B4's 12–35 s
  and Fahad's 15–20 s. D's range gives +3.6 to +9.0 s.
- ***Correction, 2026-12-17, after the builder's pass: the bullet above
  is wrong.*** The pass missed B4:
  - the careful bot's fight was 6.3 s (floor 8 s);
  - the median number of webs at the person bot was 5 (floor 6);
  - the person bot's fight was 12.4 s.

  **Why the estimate was wrong:**
  - The flinch (0.5 s) ends inside the dive (0.7 s), and the clocks are
    stopped. So the spider comes back up **in the same open window,
    already hittable**.
  - Without the dive, the rest of that window was lost to the flinch.
    With it, the dive saves that time and hands it back after the
    flinch.
  - So each dive buys **another hit, not more time**.
  - "6 × D longer" holds only if the spider can't be hit as it comes up.

  **The fix:** the dive must **end the window it cuts**. For example:
  - while it dives, the lap runs on and the hide rhythm stays stopped;
  - or it comes up at the start of its back half.

  That is the coordinator's call. The figures are with the coordinator.

*Why this and not the dive as first described* (the spider comes up
"and carries on its lap"): if the lap kept running while the spider was
down, the dive would only cover time it couldn't be hit anyway, and
would add little. It would also cut into the next window whenever D was
longer than the gap to it. Stopping the clocks adds exactly D each time,
and can't shorten anything.

**What the pass may set:**
1. **D**, within 0.6–1.5 s.
2. **The lap, up and hidden values:** set A, set B, or any values inside
   their existing ranges above.
3. **Nothing else changes:**
   - 7 hits;
   - no warning before a hide, a hop, a dive or a web;
   - hits from the front only;
   - low webs only;
   - the flinch at 0.4–0.8 s;
   - every band (B1–B7, A1–A5) and every check as written, read as below.
4. **One measured pass.** If it misses any band or check, the boss is
   not committed, and the question goes to Fahad.

**The fairness check, with the dive:**
- **The 0.43 s reaction figure holds.**
  - The figure is about a web's speed and his distance. The dive changes
    neither.
  - A web already out when the spider dives flies on as thrown. Its
    0.43 s counts from its throw, as before.
  - No web is thrown during a dive, because the spider isn't up.
- **No webs bunch after a dive.**
  - The web timer stops during the dive. So the next web comes when it
    would have, plus D: never sooner.
  - A throw due during a dive is not saved up. The timer simply hasn't
    reached it yet.
  - The same holds after an ordinary hide: a throw due while hidden is
    not saved for the pop-up.
  - `[boss-webs]`' "never closer than the interval's floor" pins both.
- **One case to watch:** a hit can shorten the web interval to below the
  time already on the timer. Then a web would leave the moment the spider
  comes up.
  - That is allowed. The web's 0.43 s still holds, and the spider coming
    up is itself in plain sight.
  - It must still be at least the interval's floor after the last web.
- **`[boss-window]` is read in real time, as written.** *(Ruled
  2026-12-17 by the coordinator. This draft had proposed reading it on
  the spider's own clock, with dive time taken out. That is **not**
  adopted: the strict reading can't look like moving a goalpost after
  measuring. The stopped-clocks dive and the rest of this amendment are
  approved.)*
  - The 0.6 s floor and "a window of ≥ 0.6 s in every 4 s" are measured
    in **real time, dives included**.
  - **A window cut by a hit counts only for the part that was actually
    open, in real time.** The part before the dive and the part after it
    are two separate windows, and each must reach 0.6 s on its own to
    count.
  - **So D is limited by the measurement.** Call G the longest
    real-time gap the builder measures between two windows of ≥ 0.6 s,
    without dives. Then D must stay under **3.4 s − G**, as first
    written. The builder picks a D inside 0.6–1.5 s that meets this.
  - **If a window must lie wholly inside the 4 s stretch,** the strict
    bound is lower: **D ≤ 2.8 s − G**. That is because a stretch can
    start just after the last 0.6 s of one window. **The check itself
    decides, not the formula:** `[boss-window]` is run in real time with
    the dives in, and D passes only if the check passes.
  - **If no D in 0.6–1.5 s passes** with set A, set B or another
    in-range set, that is a miss. The boss is not committed, and the
    question goes to Fahad.
- **R11c's reading is confirmed** (ruled 2026-12-17): the remainder
  after a dive is a new window, with a fresh reaction draw.
- **The bots, under R11c:**
  - during a dive the spider isn't up, so both bots hold fire;
  - the window's remainder after a dive counts as a new window, so the
    person bot draws a fresh 0.2–0.4 s reaction for it;
  - it may well miss a short remainder. That is the person bot's lag
    doing its job, not unfairness.
  - This is a reading of R11c, written before the pass; it adds no rule.
- **What the dive does cost** is a longer fight, so more webs and more
  drain over the whole fight. B1 (person 6/6) and B3 (collapses) measure
  that.

**The art (A2):** a dive is drawn **as the hidden state**, at the
spider's place on the base, not at the hatch. A2's "each state's
drawing matches its timer" covers it: dive ticks are counted as hidden.

**`[boss-hits]` adds:** hits 1–6 each give exactly one dive of D; the 7th
gives none. While diving, shots glance, and the spider's lap, hide rhythm
and web timer don't move.

**The bot rules, written before tuning.** They go into the plan's rule
table before any building; changing one later is a logged decision. Each
is **active only while the boss is the bot's target** (ruled 2026-12-17).
- **As any toy, plus the round 4 dodge, unchanged.**
  - Sealed (asleep or arriving), the boss is skipped by the bots' target
    scan.
  - Webs are shots, so the dodge rule jumps them.
- **Rule R11c, fire only at an open spider** (careful and person, new):
  - The bots **hold fire unless a shot fired now would reach the spider
    while it is in front and up.** That is read from the boss's own
    timers and the shot's speed, as the dodge rule reads a shot's path.
  - The careful bot fires the moment that becomes true. The person bot
    fires 0.2–0.4 s after it first becomes true in each window (a new
    draw per window, from its own generator).
  - Both keep facing the carousel and dodging webs. Held fire lets the
    spring rewind.
  - **Why:** this is the skill the fight asks for, and a bot that held
    fire through every lap would empty the spring into the carousel and
    measure nothing.
- **Rule R11a, no stopping under a ceiling** (careful and person, kept):
  - When the dodge rule's ceiling test says no full jump is possible
    where it stands (under the bookcase), the bot walks away from the
    carousel until one is, then stops.
  - The person bot does this after its own reaction.
- **Rule R11b, no giving up on it** (careful and person, kept): the
  policy's 6-second wait cap doesn't apply. A 7-hit fight with front
  windows runs far past 6 s.
- **Walker and sprayer:** no rule. The walker never fires and never
  clears: 0 of 6, as now. The sprayer holds fire and runs into it.

**Play** (the scorecard, both cameras, six seeds, the boss on, the drain
on, unless named):

| # | Band |
|---|---|
| **B1** | The **person bot clears 6/6** on desktop and on touch. Careful 6/6. Walker 0/6, as now. |
| **B2** | **The person bot's median rank holds: C desktop, B touch, or better.** With the boss on, `RANK_FAST` and `RANK_SLOW` both move later by the careful bot's median desktop fight time (wake to stop), rounded up to the second. That figure is measured and written down **before** the person bot is measured. Off, they stay 46 and 91. *(Ruled 2026-12-17: the re-scale the plan means, after round 5's precedent.)* |
| **B3** | Per seed, the person bot collapses **no more than 2 extra times** with the boss on than off, on either camera. |
| **B4** | **A real fight:** the spider throws **at least 6 webs** at the person bot per run (median), on both cameras. Its fight (first pop-up to the stop) takes the person bot **12–35 s** (median). The careful bot's fight is **8–25 s** (median), written down for B2. |
| **B5** | **Switch off is the level as now:** `EX.start({ boss: false })` hashes `ex-r10c`'s drain-on figure, and `EX.start({ boss: false, drain: false })` its drain-off figure. All 48 runs must be equal, field for field. |
| **B6** | **The map is byte-equal** to `ex-r10c`'s, and `node build-level.js --check` is ok. |
| **B7** | *(Ruled 2026-12-17.)* **Outside the arena (cols < 288), with the boss on,** the person bot's collapses per camera, and how they spread across 20-column windows, are **no worse than `ex-r10c`'s.** The boss must not move trouble earlier in the level. |
| — | **Tracked, not banded:** the hits per front window; the shots that glanced (fired at a closed spider); webs faced, dodged and declined, by column; collapses per camera; the drain and wind means. **The arena's own collapses** (cols 288–319) are reported apart, with no band this round (ruled 2026-12-17). |

**Art and readability:**

| # | Band |
|---|---|
| **A1** | `[readable]` holds with the boss's spots added, each **≥ 70%**: the carousel asleep, arriving and landed; **the spider in front and behind, against the lit carousel**; **a web on the floor** at the arena's columns. `[baked]` and `[writing]` pass for all its art. |
| **A2** | **Each state can be seen:** in front, the bead eyes show and it is fully lit; behind, it is dimmer and has no eyes; hidden, it is half in the hatch. Each state's drawing matches its timer, counted in ticks **in the running loop**, as the jack's suite does. **No frame comes before a throw** (Fahad: no web warning). The spider's drawing is the same on the tick before a throw as on any other tick in its state. **The lights never use the gold or coral colours,** and the coral knot stays **≥ 3 : 1** against the floor behind it. |
| **A3** | **The HUD contrast rule, for any new HUD.** Fahad said no life bar, so none is planned. If any HUD is ever added for the boss, it must reach ≥ 4.5 : 1 against the median and ≥ 3 : 1 against the brightest 5% of the canvas pixels behind it, at the moments it shows. It must also keep clear of the icons on 568-wide phones. |
| **A4** | **`draw()` p95 ≤ 1 ms** at the eight spots, plus a ninth: the fight, lights chasing, the spider up and two webs out. Measured in a **shown** pane. The lights' chase is **baked into the carousel's frames** (turning frames × 2 light states, plus asleep, landing and stopped), so the carousel is still one atlas blit. Spinning faster only steps those frames faster. The spider is a second blit; the webs are a few rects each. |
| **A5** | The seeded contact sheet with the switch **off** equals `ex-r10c`'s. With it **on**, it differs only in the toy-box cell, named and looked at. |

**The new checks**, each broken on purpose once before it is trusted:

| Check | What it pins |
|---|---|
| `[boss-off]` | Switch off: no boss, the same `enemies`, `arenaX`, toy count and 46/91. |
| `[boss-sealed]` | Asleep and arriving: no target, bullets glance, touching is free, the box stays shut. |
| `[boss-wake]` | It wakes only 1.2 s after the last guard stops. From that stop to its own, the lid never moves. |
| `[boss-land]` | The landing never costs wind; he is moved clear. Culled mid-arrival, it ends landed. |
| `[boss-window]` | **A shot hits the spider only when it is in the front half and up.** Behind, it hops and the shot glances; hidden, it glances. The front window is never under 0.6 s. In every 4 s of the fight, at least one window of ≥ 0.6 s comes while it is up. |
| `[boss-hits]` | 7 hits stop it, never fewer, never more. The 0.5 s flinch holds. Hits 1–6 each give one dive (Amendment 1). Its hits, its spin and its web rate are kept across a collapse. |
| `[boss-webs]` | Webs are low only. The dodge rule's full jump clears a web at its top speed from every column he can stand on in the arena outside touching range (289–293, 307–314; col 306 is touching range, §4). The web interval and speed follow the hits, and stop at their floor and cap. **With no sign:** at top speed, a web takes ≥ 0.43 s from its throw to reach him from col 311 and every column further out (289–293, 311–314). *(Corrected 2026-12-17: was col 310; see §4.)* Webs are never closer than the interval's floor. There is no pre-throw frame. |
| `[boss-spin]` | Its spin rises with each hit, every time. The final hit's grind takes 1.0 s and ends still, with the lights out. |
| `[boss-bots]` | Rules R11a, R11b and R11c, as written above. |

**Suites:**
- **E1.** The twelve suites, twice in one fresh page: **393/396 or
  better**, plus the new checks all passing. The only misses are the
  known `[sprayer]`, `[rank]` and `[toggle]`. Every existing suite holds
  `boss` off, as it holds `drain` off.
- **E2.** Every switch measured both ways on both cameras: boss on and
  off, crossed with drain on and off.

**Stills:**
- `scorecard/ex-r11-carousel.png`: the carousel's frames, close up.
- `-spider.png`: the spider's frames, close up.
- `-asleep.png`, `-arrival.png`, `-fight.png`, `-behind.png`,
  `-stop.png`: in play, as the mocks here.

**For round 11's reviewer:** the lens is art and readability, plus the
content limits. §1's table is the checklist: the Toy Story mutant-toy
point, the spider-boss list, and no fairground.

---

## 7. Questions for Fahad

Short and plain, with my pick first. The new pictures are the
`ex-r11-design-…` files in `scorecard/`.

1. ~~**A tiny sign before a web?**~~ **Answered 2026-12-17: "no web
   warning".** No sign. To keep it fair without one, webs top out a bit
   slower (200 px/s, not 230) and never come closer than 0.9 s apart
   (§4).
2. **When can you hit the spider?** It can be hit when it runs across the
   **front** of the carousel and you can see its **two little eyes**.
   At the back, it hops your shots. **Answered 2026-12-17: "yes".**
3. **The fight's length.** With 7 hits, front-only, and the hiding, it is
   about **15–20 seconds** for a good player and longer for others.
   **Answered 2026-12-17: "15-20 seconds is fine".** The bands in B4 stand
   as written.
4. **The new look.** More colours (cream, plum, green, pale blue-green),
   a ring of small warm lights that chase, and three coloured horses.
   **Answered 2026-12-17: "looks right, build it".**

**All four questions are answered. The design is final.**

---

## Rulings from the coordinator (on the first draft, carried over)

### Ruled 2026-12-17

1. **Where collapses happen: agreed.**
   - The arena (cols 288–319) has no band this round, and its collapses
     are reported apart.
   - **One band is added, B7:** outside the arena (cols < 288), with the
     boss on, the person bot's collapses per camera, and how they spread
     across 20-column windows, are no worse than `ex-r10c`'s. The boss
     must not move trouble earlier in the level.
2. **R11a and R11b: yes.** They are the "extra rule written before
   tuning" the plan allows.
   - Each stays narrow: active only while the boss is the bot's target.
   - They go into the plan's rule table before any building, and
     changing one later is a logged decision.
   - **R11c** (fire only at an open spider) is new in this revision. It
     was written at the coordinator's request, on the same terms.
3. **B2's re-scale: yes.** It is the re-scale the plan means, after round
   5's precedent.
   - The careful bot's fight time is measured and written down before
     the person bot is measured.
   - It applies only with the switch on.

---

## Superseded: the first design, tin hoops (2026-12-17)

This was the first draft, before Fahad's answers:
- the carousel alone was the target: 20 hits, no spider;
- it threw coral tin hoops. **Low hoops** rolled along the floor, to be
  jumped. **High hoops** flew over a standing head, so you stayed down.
  From half strength it threw **a volley** of a low then a high hoop,
  0.75 s apart, followed by a 0.9 s slack;
- every throw had a 0.35 s tell;
- there was an optional key knocked off the bookcase on landing.

Fahad replaced all of it:
- the spider is the target, with 7 hits;
- low webs replace hoops;
- no key;
- no tells before hiding or dodging;
- no life bar.

The arrival and the switch carry over unchanged. Its picture is
`scorecard/ex-r11-design-superseded-hoops.png`.
