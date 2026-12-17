# Toy Soldiers: the level 2 plan

*Drafted 2026-12-14 for Fahad, and revised three times:*
- *after the first design review (`REVIEW-L2-PLAN-1.md`, 19 findings);*
- *after Fahad found it "still not very exciting": rebuilt around set
  pieces, with excitement targets as gates;*
- *2026-12-15, after the second design review (`REVIEW-L2-PLAN-2.md`, 2
  blockers, 12 should-fixes, 7 nits). Each finding was checked against the
  code before it was taken in (section 12).*

*Nothing is built. No decision is taken until Fahad answers section 7.*

## 1. Where things stand

### Level 1 is changing under this plan

Level 1 is verified (round 10, commit `557e57d`), but it's being reworked to
be exciting (`EXCITEMENT-ROUNDS-PLAN.md`). In `FOR-FAHAD.md` you approved:
- four more toys in its empty stretches;
- the spring at **12 shots**;
- the toy-box guards waking in turn;
- fast music;
- **wind that runs down**, with kills winding you back up (Q1);
- **gun tiers:** three run-down toys each add one, and a hit costs one
  (Q4);
- **the overwound charge shot** (Q3);
- **a carousel boss** at the toy box (Q7).

The last four are behind pause-menu switches until you've played them.

**Level 2 is designed on that level 1, not today's.** Every set piece
below says what the drain, the tiers and the charge shot do in it.
- **Numbers marked *provisional*** are re-set once level 1's excitement
  rounds land and its bots are re-measured.
- **If you switch any of Q1, Q3, Q4 or Q7 off,** the sections that lean
  on it are named, so the plan can be re-cut.

### Order

1. Level 1's excitement rounds and your session.
2. Level 1's bots re-baselined.
3. This plan's provisional numbers re-set.
4. Stage L2-A.

L2-A is gated on level 1 playing identically to the frame, so that
reference must not move under it.

### What level 1 measured as dull, and level 2 is built against

From `REVIEW-L1-EXCITEMENT.md`:
- 17.5 s without a kill;
- fire held 8% of the time;
- 3 shots fired at the careful bot in a run;
- every collapse in the last fifth;
- 75% of the run spent running.

## 2. The idea: one night under the bed

At 54 mm the bed is the biggest thing in the room. **Level 2 goes under it,
where toys get forgotten, and something big is waiting there.**

The level in a paragraph:

> You come out of the box fighting. Under the bed's dark edge you climb a
> drape, and something huge rolls past in the gloom and is gone. Dusty toys
> wake around you, and behind you, and every shot you fire wakes more. You
> wind a run-down toy and your gun gets a new trick: a shot that jumps from
> toy to toy. Then a ratchet clicks behind you: the huge thing was a giant
> top, and it's on your heels, on screen, gaining whenever you stop. You
> leap a bed spring onto the rail and it smashes past beneath you. You climb
> the bedspread while reels roll down at you, shoot the mouse knocking them
> loose, and at the top the room opens out below. Across the mattress and
> down to the bedside table, where the alarm clock starts to ring: faster,
> and faster, until you ride its kick up to the button and switch it off
> yourself.

**Four set pieces carry it:** the wakening, the chase, the climb under
fire, and the alarm. Between them, the fighting never stops for more than
a few seconds.

### Why this setting

- **The same room,** so the art, palette and scale carry over.
- **New light,** which nothing else has had.
- **Flat to vertical,** ending above where level 1 ever went.
- **The bed is the way up, not the destination.** It ends on the bedside
  table, not the pillow: a toy fighting up a bed to its pillow is Toy Story
  1's most famous geography.

**Needs your yes (7.3):** room decision 9 says "no bed covers". Its
exemption for "the furniture he climbs" is applied here to the bedspread.
The bedspread is plain woven or check cloth, with no cowboy, space, cloud
or star motif.

**Alternatives considered:**
- the landing and stairs, and the bathroom: both need a second art
  direction, so they suit a level 3 or 4;
- the windowsill: it breaks decision 9.

### Words and art for the under-bed toys

**The game never says "lost toys".** That's Toy Story 4's own term. It's
"under the bed" or "the dust", and the toys by what they are.

**The sleepers are level 1's rusty clockwork types, dusty:**
- no dolls;
- no faces beyond what level 1's toys already have;
- no damaged, stitched-together or mutilated toys;
- no dummies.

Toys creeping out of the dark is the shape of Sid's room and Toy Story 4's
antique shop. Keeping them as the same clockwork toys the player has been
fighting is what keeps level 2 clear of that.

## 3. What's new

| New | Kind | Where it's met |
|---|---|---|
| **The dim** | place | section 2 |
| **Climbing cloth** | verb | section 3, safe; section 9, under fire |
| **The plunger top** | toy | section 4 |
| **The chain shot** | a gun tier, reached only in level 2 | section 6 |
| **The big top** | set-piece hazard | glimpsed in section 3; the chase in section 7 |
| **The alarm** | the finale event, in phases | section 12 |

**The curve rule for level 2,** in the builder:
- each ordinary section introduces at most one new idea;
- **a set piece may combine ideas already met, and introduce at most one
  new one.**

### 3.1 The plunger top

A clockwork top that winds itself, **spins along hard floors, bounces off
walls, and wobbles when its spin runs out.** It's built as a toy, and its
contact is a toy's: `unwind(25, cx(top))`, with the knock.

**Shots slow it.** The gun aims at it, and it isn't armoured.

| Event | Effect (*provisional*, for the 12-shot spring) |
|---|---|
| Spawns | spin 84 |
| Hit while spinning | knocked back a little, −12 spin; it can't be killed while spinning |
| A spread pull, a chain hop, a through-pellet | −12 per hit, like any hit |
| Bounces off a wall | −10 spin |
| Spin reaches 0 | **wobbles for 1.5 s;** 3 hits topple it |
| **An overwound charge shot** (Q3) | **topples a wobbling top outright.** A charge into a spinning top takes 36 spin. |
| The wobble ends untoppled | rewinds to 60% spin |

From full spin: **7 aimed shots, then 3 in the wobble. Ten of the
spring's 12, so two spare.** One stray shot doesn't doom the wobble. A
player who holds fire throughout still meets it with an empty spring.

**The question it asks:** when to stop shooting. The best answer is
"stop, overwind, then topple it with one charge": holding fire as a
payoff. That's the lesson the spring and the charge shot were built for.

**It teaches itself.**
- The first time a wobble starts with **three or fewer shots left**, a
  hint fires: "IT'S WOBBLING · SAVE SHOTS FOR THIS".
- The first time a player overwinds near a wobbling top: "A FULL SPRING
  TOPPLES IT".

**Spin is shown without colour:**
- the bands' speed;
- the hum's pitch, falling;
- sparks thinning out;
- the wobble's lean.

| | |
|---|---|
| **Speed** | about 120 px/s: under the mouse's 150 dash, well under `RUN` 190 |
| **Height** | 16–18 px. The gun's aim reaches it; a running shot (19–22 px up) passes over it, so **a top is a standing fight**. |
| **Other toys** | it passes through them |
| **Ducts and edges** | it stops at a lip, never falls in |
| **Surfaces** | hard only: the floor, the coin, a book, the bedside table |
| **Sparks** | brass or white, never a bullet's coral |
| **Rebound check** | a player knocked back in its shortest space can't be hit again inside 0.9 s of invulnerability |
| **The wobble** | baked as poses, never rotated pixels. In the greybox it's a different flat colour, so the gate tests the timing. |

**It isn't the carousel.** Level 1's boss is a canopy with horses on poles,
turning in place. The top is a low, striped, travelling solid: a different
silhouette, motion and threat.

### 3.2 The big top and the chase

**The big top** is about six tiles tall, if the bed's underside allows, and
never under five. It's the biggest drawing in the game, and is budgeted as
such:
- a spin cycle of baked frames;
- a stall lean;
- a crash with debris.

It stays unmistakably a striped tin top: no ball, no globe, no wheels,
treads or guns. A big pursuer drifts towards Metal Slug's vehicles, and
this one must not.

**The tease** comes during section 3's drape climb, where the eye is free:
it rolls past deep in the dark, on a background layer, with a rumble. It
can't touch you.

**The chase** (section 7):
- **The warning.** Behind you, its plunger ratchets three clicks, louder
  each time, over about 1.5 s, and a hint says "RUN!".
- **It's on screen.** The top **holds a menace distance of about 120–180
  px behind his back edge,** the distance a real race couldn't keep:
  - stop, and it closes at about 230 px/s;
  - run well, and it eases off, but never more than 200 px back;
  - each bed leg stalls it, visibly, for about half a second, then it
    surges back. That gain-and-fall is the rhythm.
- **A chase camera** for its length: anchor 0.45 on both desktop and
  touch, and no look-ahead, so the pursuer and about 2 s of floor ahead
  share the screen.
- **It's never culled.** It's exempt from the off-screen freeze
  (`onScreen(e, 40)`).
- **It can't be stopped.** Shots spark off it. It's never a target:
  `aimTarget()` skips it.
- **What's in your way:**
  - two ducts;
  - a tack;
  - **two soldiers, shot through on the run;**
  - **two mice, which you jump.** A running shot flies over a 12 px mouse,
    so mice are leaps here, not targets.
  - no tops (a top is a standing fight);
  - one gap in the toys where the spring can rewind.
- **Being caught.** The top **stalls on contact for about 0.8 s,** and he's
  **thrown forward with the ruler's throw** (`player.thrown`, `throwVx`):
  up about one jump, and 120–150 px ahead. There's no stagger: the throw is
  the stagger. It costs 25 wind, or a tier once Q4 lands (*provisional*).
  **The builder checks:** after any contact, the top's front is at least
  60 px behind him when his invulnerability ends. A catch hurts; it never
  loops.
- **The escape: a bed spring, not a climb.** At the corridor's end a bed
  spring (`z`, the ruler's rule) throws a runner up onto the bed rail.
  There's no new input: run onto it at speed, as the chase has taught you.
  `SPRING_K` 1.6 gives a rise of about 158 px, which clears a six-tile top.
  It thunders past beneath and smashes into the bed's far leg, in tin,
  springs and debris, with the biggest shake in the game.
- **Length:** about 55 columns, 6–7 s.
- **The drain** (Q1) runs through it: it's paid back by the two soldiers,
  and the catch costs what it costs. A chase with nothing to kill would be
  a drain trap.
- **Its music:** in the greybox, one drum layer in on the ratchet and out
  on the crash. A chase of 6–7 s at 152 bpm is about four bars: one switch
  in and one out.

### 3.3 Climbing cloth

Level 2 has **no poles.** Every climb is cloth, and **one climb rule holds
for the whole level.** Level 1's pole rule, that an arrow ends a climb, is
never met in level 2, so nothing contradicts it.

| Input | On cloth |
|---|---|
| **Grab** | a fresh ▲ press while touching it |
| **Hold ▲** | climb at `CLIMB_UP` |
| **Hold ▲ and an arrow** | climb diagonally, sideways at half `RUN` |
| **Let go of ▲** | slide at `CLIMB_SLIDE`; an arrow steers the slide |
| **Get off** | at the top; onto a patch (a ledge); by sliding to the floor; past the cloth's side edge. **Never by an arrow alone.** |
| **Fire** | not while climbing. Patches are where you fight. |

**Its own hint:** "HOLD ▲ TO CLIMB · ◀ ▶ TO MOVE ACROSS". On a phone it's
the same four buttons.

**A hit on cloth** knocks him one tile down, and he keeps his grip. This
overrides two things `unwind()` does today: it clears `player.climb` and
sets the stagger. Both are skipped on cloth only, behind a per-level flag,
so level 1 stays identical.

**The drain is paused on cloth**, as Q1 pauses it on level 1's climbs.

**A climbing camera:** on cloth, his feet are held about 250 px from the
top of the screen, so about 210 px of cloth shows above his head.

**Rules the builder enforces:**
- patches no more than 2 s of climb apart (≤ 260 px);
- no toy can shoot a climber below the patch it guards;
- **rolling things** are telegraphed, spaced, and never block every
  column;
- climbable cloth has a visible hem and stitched patches. Other fabric is
  drawn flat or at 0.6 depth (room rule 7, for cloth).

**Things on the cloth:**
- safety pins: tacks, steered round;
- loose threads: you slide faster;
- patches: ledges.

### 3.4 The chain shot: level 2's tier

Level 1's run-down toys give Q4's tiers (spread, a faster spring, pellets
that go through). **Level 2's run-down toys give the same tiers, and one
of them is level 2's own new tier: the chain shot** (*provisional*: its
place in the order is settled when Q4 is built).

- **What it does:** a bullet that hits a toy leaps on to the nearest other
  toy within about 120 px, drawn as a bright line with a spark at each end.
- **It's seen,** where a ricochet wouldn't be. Planted shots aim at the
  toy's centre and rarely miss, so a bounce would have little to rescue,
  and a horizontal running shot bounces straight back along its own line.
  A chain is a visible line jumping between two toys.
- **It pays off** where toys bunch: the wakening and the alarm.
- **It counts once for accuracy,** like a spread pull.
- **It's lost like any tier:** a hit costs one tier.

### 3.5 The dim, kept fair

The dim is a mood, not a mechanic.
- **Drawn above the dimming, at full colour:** toys, bullets, keys and
  hazards.
- **Lit edge lines** on every top edge you can stand on and every duct
  lip.
- **Jacks stand in light bars,** or have a lit rim.
- **Dim towards blue-grey,** not black.
- **The readability check runs at the greybox.**
- **It's baked into the set pieces' colours** or screen-wide tiles, never
  one world-wide overlay. L2-D's gate: memory under 30 MB.

**Rejected:** a torch, and toys that move only in the dark.

### 3.6 The wakening

The stretch under the bed (section 5) is where Q1's drain, the kill chain
and the tiers all pay out. It's built so it isn't a queue of pop-ups.
- **Toys wake behind you.** The sock is passed first, and its mice come out
  after you've gone by. You have to turn: the gun aims behind you only
  within 30 px.
- **Noise wakes them.** A shot fired wakes the nearest sleeper within about
  200 px. You can sneak past on a held fire button, overwinding for a
  charge shot as you go, or start the fight on your own terms.
- **Two heights at once.** A soldier on the coin and a mouse on the floor
  wake on the same beat: crossfire.
- **Never two of a kind on the same beat.** The builder checks wake times.
- **Its target:** a chain of three or more at least twice here, for the
  careful bot.

### 3.7 The alarm: the finale, in phases

Level 1 ends on the carousel boss. **Level 2's ending must out-event it,**
with no new enemy type: the alarm clock is clockwork, a hazard, and the
objective.

**A ring is one kick:** the whole table hops once, sharply.
- On the table: he's bounced a little, and so is every guard.
- **Tops hop straight up, with no sideways speed,** so they land where
  they rose, never past the edge.
- On the clock's brass foot-plate at the ring: **he's thrown `SPRING_K`
  high,** onto the clock's top. It's the ruler's throw.
- In the air at the ring: nothing happens to him.

**Three phases,** as the hand comes round. The face is a timer you can
read:

| Phase | Rings every | What wakes |
|---|---|---|
| 1 | 10 s | each ring knocks the next guard off the clock or the lamp base. The rings *are* the wakes: two tops, then a jack. |
| 2 | 8 s | a soldier onto the clock's top. The foot-plate throw is now the way to reach him. |
| 3 | 6 s | the last guards, and the button glowing |

**When the guards are down,** stand on the foot-plate at the next ring: it
throws you up onto the button, and **you switch it off yourself.** Then
the ringing stops dead, the music drops to the sting, and the run-down
toys you wound cheer beside him. Then the stats, the rank and your best.

**The ring runs on game time.** The music is cued from the ring and
re-aligns at each one. Hit-stop, kills and pause all stop game time, so the
music follows the game, never the other way round.

**What the charge shot and the tiers do here:**
- a charge topples a wobbling top;
- it opens a shut jack;
- a chain shot jumps between guards bunched by a ring.

**Cut:** "loose things slide", which is prop physics the engine doesn't
have.

### 3.8 Smaller things, on existing rules

| Thing | What it is | Built on |
|---|---|---|
| The coin | a wide, low, solid platform; tops can spin on it | a shelf |
| The drape over a fallen book | the first, safe cloth climb | the cloth |
| The sock | the mice's nest; they come out behind you | the mouse |
| Bed springs | the chase's escape; the mattress | the ruler springboard (`z`) |
| Soft folds | two short stretches on otherwise firm mattress | the cushion (`u`) |
| The view | the camera eases up about 80 px for 1.5 s over a **flat silhouette band**: the far wall, the desk and the lamp's glow. No hold, no lock, no redrawn furniture, and no window (room decision 9). | the vertical camera |

**Cut:**
- marbles, because the engine has no slopes;
- the charger cable, because the chase escapes by spring and level 2 has
  no poles;
- a second route;
- "loose things slide";
- the breather after the chase;
- a mattress of soft going.

## 4. The level, section by section

The layout comes from the greybox. **About 330 columns, plus the climbs.**
- **Careful bot:** 60–70 s (*provisional*), set from the greybox. An alarm
  arena on 10/8/6 s rings is 20–25 s on its own.
- **Person bot:** median a C, its time set from its own runs.

| # | Section (cols) | Intensity | What happens |
|---|---|---|---|
| 1 | **Cold open** (0–24) | mid | out of the box into a fight: a soldier and a mouse at once on the rug |
| 2 | The fringe (25–44) | mid | **the dim.** A soldier lit in the first light bar. Lit ledges and duct lips. |
| 3 | The drape (45–58) | low | **the cloth, safe.** 3–4 rows round one pin onto a fallen book. Halfway up, **the big top rolls past in the dark.** **F1** on the book. |
| 4 | The first top (59–84) | mid | **the top.** Met below you from the book: shoot it slow, drop down, topple the wobble. A mouse wakes behind you. |
| 5 | **The wakening** (85–130) | high | **F2** at the start. Sleepers wake behind you and on two heights, and shots wake more. Chains, tiers and the drain all pay out here. |
| 6 | The run-down toy (131–149) | mid | wind it: **a tier, the chain shot in its order.** Three toys bunched round the coin to try it on. |
| 7 | **The chase** (150–205) | peak | **F3** at 150. The ratchet, "RUN!", then 6–7 s with the top on screen behind you: ducts, a tack, soldiers to shoot through, mice to jump. A bed spring throws you onto the rail; it smashes past beneath. |
| 8 | The rail (206–222) | high | the release is a fight: a jack set back on the rail, out of sight until you land, and a soldier. **F4** on the rail. |
| 9 | **The climb under fire** (223–240, about 30 rows) | high | straight from the rail onto the bedspread. **Three patches.** A mouse on the hem rolls cotton reels down marked columns, seen for more than a second at 160–200 px/s: climb through them, or stop on the top patch and shoot the mouse (it's in range there) to stop them. A soldier on the middle patch. |
| 10 | The view (the top edge) | low | the camera eases up over the silhouette band for 1.5 s, the only dip after the chase. **F5** here. |
| 11 | The mattress (241–270) | high | **a fight at the first fold, straight after the view.** Firm going, a soldier and a mouse, springs over a dip in the cover, landing on cloth, never over the edge. |
| 12 | **The alarm** (271–330) | peak | **F6** as you hop down to the bedside table. Three phases, the rings waking the guards, the foot-plate throw, and you switch it off. |

**Flags:** six, at about cols 52, 85, 150, 214, 240 and 271.
- No gap is over 70 columns.
- The chase and the alarm each restart at their own start.
- The builder's limit goes from four to six, with the reason written down.

**The intensity curve:** mid, mid, low, mid, high, mid, **peak**, high,
high, low, high, **peak**. Two dips only, sections 3 and 10, and the
finale outruns the chase.

## 5. Engineering

| Today | Needed |
|---|---|
| One `LEVEL` constant in `game.js` | `LEVELS[]`, a data file each, loaded by index |
| `build-level.js` holds level 1, `COLS = 305` | The builder reads a level file; every rule check is shared |
| `BEST_KEY = 'ts-best-1'`, "Level 1 of 1" | Best per level, the next level offered, progress saved, a picker on the splash |
| No direct way in | `?level=2`, for reviewers and bots |
| `RANK_FAST = 45`, `RANK_SLOW = 90` | Per level |
| One room's drawing | Shared pieces and per-level ones; per-level lighting |
| Bots hard-code level 1 | Per-level suites; level 1 identical to the frame |
| Per-level behaviour | Per-level flags (cloth hits, the chase camera, the climbing camera), so level 1's code paths can't change |
| One track | Per-level tracks with layers, cued from game events |
| No scripted moments | **The trigger system:** its own stage (L2-A2, section 6) |

## 6. Stages and gates

| Stage | What | Gate |
|---|---|---|
| **L2-A: Engine** | Section 5, except triggers. No content. | Level 1 identical to the frame against the fresh baseline; the suites green |
| **L2-A2: Triggers** | The trigger system, written to a spec first. For each trigger: what fires it, **what happens on respawn** (the chase replays from F3; the ring clock restarts; woken toys not stopped go back to sleep), cull exemption, and determinism under the bot seeds. Level 1's toy-box wakes move onto it. | Level 1's guards wake in the same order on the same frames; a respawn test for every trigger kind |
| **L2-B: Greybox** | The whole level in flat shapes: **the chase first, then the alarm,** then the rest. The builder's new rules. **The bots learn the new verbs:** shooting a top slow, overwinding for the wobble, steering cloth round pins and reels, jumping mice. **Their policy in the chase isn't changed:** if the person bot can't escape, the chase is wrong, not the bot. | The bot bands, the excitement and tension targets below, readability in the dim, **then you play it** |
| **L2-C: The tops, drawn** | The top and the big top, baked; spin shown by motion and sound | You look at both, with the hard-rule check, side by side with the carousel |
| **L2-D: The set, drawn** | Under the bed, the light bars, the bedspread, the mattress, the bedside table, the clock, the silhouette band | Stills, then play on the laptop and a phone; memory under 30 MB |
| **L2-E: Sound** | Level 2's track, after level 1's sets the style: layers for the dim, the chase, the climb and the alarm, cued from game events. Voices: spin, the slowing hum, the wobble, the ratchet, the roll and crash, rolling reels, the tick and the ring. | Your listening pass |
| **L2-F: Rounds** | Up to six review rounds, as in `LEVEL1-ROUNDS-PLAN.md` | A cold full play with no blocker, and a `FOR-FAHAD.md` session |

**Gates at L2-B,** with every level 1 switch on, desktop and touch
cameras:

| Measure | Target |
|---|---|
| Walker / sprayer / careful / person | clears 0 of 6 / collapses on ≥ 4 of 6 / clears 6 of 6 / clears 6 of 6 |
| Longest gap between kills (careful) | ≤ 8 s, except the view, which is ≤ 10 s |
| A toy on camera (careful) | ≥ 65% |
| Fire held | careful ≥ 18%, person ≥ 12% |
| Shots fired at the careful bot | 12–25 |
| Kills in the first 30 s (careful) | ≥ 6 |
| Person bot's collapses | in ≥ 3 sections, no 20-column window over 40% |
| **The chase: the big top on screen** | ≥ 70% of the chase, person bot |
| **The chase: a close call** | within 60 px of the person bot at least once, on most seeds |
| **The chase: escaped** | person bot, 6 of 6 |
| **A catch never loops** | no second contact inside 2 s of a first, on any seed |
| **The wakening: chains** | a chain of ≥ 3 at least twice (careful) |
| **The alarm: length** | person bot clears it in 20–40 s |
| Collapse to control | ≤ 2 s |
| Person median rank | C |
| Draw cost p95 | ≤ 1 ms |
| Readability, every toy spot in the dim | ≥ 70% |

## 7. Decisions for you

1. **Order.** *Recommended:* level 1's excitement rounds and your session,
   then re-baseline, re-set this plan's provisional numbers, then L2-A.
2. **New toys: the plunger top, and the big top as the chase's set piece.**
   *Recommended: yes,* each drawn to read nothing like the carousel.
3. **The setting, and decision 9's exemption for the bedspread.**
   *Recommended: yes,* ending on the bedside table.
4. **Climbing cloth, across as well as up, with no poles in level 2.**
   *Recommended: yes.*
5. **The dim as mood only.** *Recommended: yes.*
6. **The chain shot as a gun tier, met in level 2.** *Recommended: yes.*
   The alternative is level 1's three tiers only, spending the effort on
   the chase.
7. **The chase: on screen, rubber-banded, and a catch that throws you
   forward,** escaped by a bed spring. *Recommended: yes.*
8. **The alarm as a three-phase finale you switch off yourself.**
   *Recommended: yes.*
9. **Noise wakes sleepers** in the wakening. *Recommended: yes.* It gives
   held fire, and the charge shot, a second use.
10. **No wind carried over** from level 1. *Recommended: yes.*
11. **Level 2 locked until level 1 is cleared,** with `?level=2` for
    testing. *Recommended: yes.*
12. **Per-level rank thresholds** from level 2's person bot, after Q1 and
    Q4 land. *Recommended: yes.*
13. **"Level 1" and "Level 2"** on the clear screen, with no "of N".
    *Recommended: yes.*

## 8. What this plan does not do

- It doesn't change level 1, beyond its own excitement rounds and your
  session. Every level 2 behaviour that touches shared code sits behind a
  per-level flag.
- It doesn't touch the hero's drawing, `RUN`, the jump, the resolution or
  the pixel scale.
- **No new enemy type beyond the plunger top.** The big top is a hazard you
  escape. The clock is a hazard and the objective.
- **No poles, slopes, marbles or second route.**
- **The hard lines are unchanged:**
  - no Nazi or SS resemblance;
  - nothing from Toy Story or Metal Slug, including their vocabulary ("lost
    toys");
  - no humans;
  - nothing that marches in step.

  The sleepers are mixed clockwork types on different beats. Two soldiers
  never share a screen in matching poses.

## 9. Risks

| Risk | Containment |
|---|---|
| The chase is toothless or a loop | Rubber-banded on screen; a catch stalls the top and throws you forward; gated on screen-time, a close call, no loop, and escape 6 of 6 |
| The escape is missed | A spring you run onto, no new input; the builder checks the rise clears the top |
| The climb under fire feels random | A climbing camera; reels roll, visible > 1 s; telegraphed columns; the mouse can be shot from the top patch |
| The alarm is chaos | One kick per ring, tops straight up, phases on a readable face, the throw a known rule |
| Level 1 changes again | Provisional numbers re-set after its rounds; every section names the switch it leans on |
| The triggers break level 1 | Their own stage, and level 1's guard wakes must stay frame-identical |
| Too much for one level | **First cut:** the rolling reels (the climb still works). **Then:** the silhouette band (the camera ease alone). The chase and the alarm are what the level is. |
| The big top's art | Budgeted as the biggest drawing in the game: baked frames, a stall, a crash |

## 10. Review 1's findings, where they stand

All 19 findings of `REVIEW-L2-PLAN-1.md` still stand, with these updates
from review 2:
- the top's numbers (3.1);
- the charger-cable jack: the cable is cut, and the rail's jack is set back
  (section 8);
- the mattress gap: springs still land on cloth.

## 11. The excitement rewrite, where it stands

All of it stands except:
- **ricochet shots**, replaced by the chain shot (3.4);
- **the breather after the chase**, cut;
- **the view**, now a cheap silhouette band (3.8);
- **the alarm's toy pressing the button**: you press it yourself (3.7).

## 12. What review 2 changed

Every engine claim was checked in `game.js`:
- `unwind()` pushes 6 px and staggers 0.5 s;
- an arrow ends a climb at line 937;
- `CAM_ANCHOR` is 0.5 on desktop and 0.3 on touch;
- toys over 40 px off screen are culled;
- the ruler's `throwVx` exists;
- tacks call `unwind(25)` with no source;
- level 1's approved Q1, Q3, Q4 and Q7 are in `FOR-FAHAD.md`.

| # | Finding | Severity | Change |
|---|---|---|---|
| B1 | A catch was a death loop | blocker | The top stalls; he's thrown forward by the ruler's throw, no stagger; a builder check (3.2) |
| B2 | The cable escape fails with ▶ held, and contradicts the cloth | blocker | Escape by bed spring; no poles in level 2; one climb rule (3.2, 3.3) |
| S1 | The plan ignored level 1's approved changes | should-fix | Re-based: the drain, tiers, charge shot and carousel in every set piece; provisional numbers (1, 3) |
| S2 | The pursuer was never on screen, and would be culled | should-fix | Rubber band at 120–180 px, a chase camera, cull-exempt, tension gates (3.2, 6) |
| S3 | Running shots pass over mice | should-fix | Mice are jumped in the chase; no tops in it (3.2) |
| S4 | The alarm's goal, kick and beat-sync didn't work | should-fix | One kick per ring, three phases, you press the button, the music follows the game (3.7) |
| S5 | Ricochet would barely show | should-fix | The chain shot, as a tier (3.4) |
| S6 | The curve sagged after the chase | should-fix | The breather is cut; the view is the only dip, then a fight (4) |
| S7 | The wakening was a queue of pop-ups | should-fix | Wakes behind you, noise wakes, two heights, a chain target (3.6) |
| S8 | The view wasn't free | should-fix | A flat silhouette band and a 1.5 s ease. **The review's "window light" isn't taken: decision 9 bars windows.** (3.8) |
| S9 | The climb under fire couldn't be seen or answered | should-fix | A climbing camera, rolling reels, the mouse shootable from the top patch, 30 rows with three patches (3.3, 4) |
| S10 | "Lost toys" and creeping toys lean towards Toy Story | should-fix | The phrase banned; the sleepers are level 1's clockwork types, no dolls or damaged toys (2) |
| S11 | Triggers and music layers were under-scoped | should-fix | Their own stage with a respawn spec; one drum layer in the greybox (6, 3.2) |
| S12 | The top's budget had no margin | should-fix | Spin 84, 7 hits, a 1.5 s wobble, a charge topples it (3.1) |
| N1 | The tease was hidden behind a fight | nit | Moved to the drape climb (3.2) |
| N2 | The big top was small and under-costed | nit | Six tiles, budgeted as the biggest drawing. **Its stripes are baked frames, not redrawn each frame**, keeping the one-blit rule. (3.2) |
| N3 | The careful bot's time was optimistic | nit | 60–70 s, provisional, from the greybox (4) |
| N4 | Which toys cheer? | nit | The run-down toys you wound (3.7) |
| N5 | Bots given the chase's answer | nit | The person bot's policy is unchanged in the chase (6) |
| N6 | The curve rule didn't fit set pieces | nit | Level 2's rule written down (3) |
| N7 | Tacks don't throw | nit | The top's contact is a toy's (3.1) |
