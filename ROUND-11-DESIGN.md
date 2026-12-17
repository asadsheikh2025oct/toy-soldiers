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
- **Behind** it is dimmer, half hidden by the pole and the horses, with
  no eyes.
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
  can't be hit again for **0.5 s**. So a window gives one or two hits, not
  a whole spring of them. It doesn't hide because it was hit; the rhythm
  stays fixed.
- **A fairness floor, as a check:** in every 4 s of the fight there is at
  least one front window of ≥ 0.6 s while it is up. The 3 s hide rhythm
  and the lap must never line up to keep it hidden through its windows.

**The webs**, Fahad's only attack:
- **Low only.** Each web is 16 × 9 and slides along the floor at his feet.
  **Jump it.** A full jump clears it easily.
- **Thrown only while the spider is up,** from the base on his side.
- **It speeds up with each hit.** A web travels at 130 px/s plus 14 for
  each hit; at 6 hits that is 214 px/s, still under his run.
- **It comes more often with each hit.** A new web comes every 2.4 s, 0.25
  s sooner with each hit, to a floor of 0.9 s.
- A web goes at a wall, or after 3.0 s.
- **Under the bookcase he can't jump, and webs slide under it,** so it is
  no shelter. R11a steps the bots out from there, and a player learns to.
- Every web is an ordinary enemy shot (`ebullets`), drawn as a web. **A
  web costs 25,** as every shot does. The round 4 dodge rule and
  `blocksShot` handle it as they are.

**Should a web give a sign before it's thrown?** Fahad's "no warning"
covers hiding and dodging. For the throw I propose **a very short one**:
the spider rears its front legs for 0.2 s. This is about fairness, not
looks:
- at 6 hits, webs come every 0.9 s at 214 px/s;
- standing near the carousel (60–100 px away), a web reaches him in under
  half a second;
- a person needs about a quarter of a second to see it and jump.

The tell is shorter than any other toy's, so the boss still feels
different. **It's Fahad's call: question 1.** The bands hold either way.
Without the tell, the dodge rule still reacts to the web itself.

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
| Web interval, floor | 0.8–1.2 s |
| Web speed, start | 110–150 px/s |
| Web speed, added per hit | 8–16 px/s, never above 230 px/s |
| Flinch after a hit | 0.4–0.8 s |

**If the person bot can't clear 6 of 6 after that pass,** the builder
stops and asks the coordinator.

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
| **A2** | **Each state can be seen:** in front, the bead eyes show and it is fully lit; behind, it is dimmer and has no eyes; hidden, it is half in the hatch. Each state's drawing matches its timer, counted in ticks **in the running loop**, as the jack's suite does. **If Fahad wants the 0.2 s web tell,** the rear-up is held to the same rule. **The lights never use the gold or coral colours,** and the coral knot stays **≥ 3 : 1** against the floor behind it. |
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
| `[boss-hits]` | 7 hits stop it, never fewer, never more. The 0.5 s flinch holds. Its hits, its spin and its web rate are kept across a collapse. |
| `[boss-webs]` | Webs are low only. The dodge rule's full jump clears a web at its top speed from every column he can stand on in the arena (289–293, 306–314). The web interval and speed follow the hits, and stop at their floor and cap. |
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

1. **A tiny sign before a web?** The spider would lift its front legs for
   a split second before it throws. Late in the fight, webs come fast and
   close, so this keeps it fair. Hiding and dodging still get no sign.
   **My pick is yes, the tiny sign. Or no sign at all?**
2. **When can you hit the spider?** I've made it: when it runs across the
   **front** of the carousel, and you can see its **two little eyes**.
   When it's at the back, it hops your shots. **Is that what you meant?**
3. **The fight's length.** With 7 hits, front-only, and the hiding, it is
   about **15–20 seconds** for a good player and longer for others. If
   that's too long, I'd make the spider run slower, not ask for fewer
   hits. **Is that OK?**
4. **The new look.** It has more colours (cream, plum, green, pale
   blue-green), a ring of small warm lights that chase, and three
   coloured horses. **Is it right now?**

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
