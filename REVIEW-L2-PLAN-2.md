# Review of the level 2 plan, 2

*Independent review of `LEVEL2-PLAN.md` (the excitement rewrite of
2026-12-14), written 2026-12-15. Nothing in the project was changed except
this file. Sources: the plan, `README.md`, `REVIEW-L1-EXCITEMENT.md`,
`EXCITEMENT-ROUNDS-PLAN.md`, `FOR-FAHAD.md`, `REVIEW-L2-PLAN-1.md`, the top
of `build-level.js`, `game.js` (working copy, which had uncommitted changes
from another session while I read it), `soldier.js`, `mouse.js`,
`rusty.js`, `jack.js`, `fx.js`, `test-challenge.js`.*

*How it was played: the browser pane opened and level 1 ran, but synthetic
key events drove it badly (the jump didn't register), so I saw the opening
screens, the fire and rewind hints, and the camera's framing, and nothing
more. Everything else is from the code. Each piece of evidence is marked
**read from code**, **measured** (arithmetic on the engine's own numbers),
**played** or **opinion**.*

## Verdict

**More exciting on paper, yes.** The shape (cold open, a pursuer, a climb
under fire, a ringing finale) is the right shape, and it fixes level 1's
"tutorial, traversal, exam" structure. **As specified, the two set pieces
it calls its spine don't work in this engine.** The chase is invisible when
you're doing well, and a death loop when you're caught. Its escape asks for
the game's most-failed input at the worst moment. The finale is the hero
watching another toy press a button. The plan was also written against a
level 1 that is about to stop existing: Fahad has approved wind drain, gun
tiers, the charge shot and a carousel boss, and the plan mentions none of
them. **It is buildable after the changes below,** most of which reuse
things the engine already has: the ruler's throw, the stall, the vertical
camera. Fix the chase, fix the alarm, re-base the plan on the approved
level 1, then greybox.

---

## Findings

### B1. Being caught by the big top is a death loop, not a "catch". **blocker**

**What's wrong.** The plan says contact costs 25 wind and "throws you
forward, ahead of it, with the usual invulnerability". The engine has no
such throw, and its stagger holds you inside the top.

**Evidence (read from code, measured).**
- `unwind(25, fromX)` (`game.js` ~803) shoves the hero **6 px** away from
  the source and sets `vy` to at most −170. That is the whole "throw".
- It also sets `stagger = 0.5 s` (no input at all) and `invuln = 0.9 s`.
- In 0.5 s of stagger the top, at 165 px/s, moves 82 px. The hero is now
  about 76 px inside a top 80–100 px wide.
- When the stagger ends he runs at 190 against its 165. He gains **25
  px/s**, so getting out of the front takes about 3 s. Invulnerability ends
  at 0.9 s, so he's hit again. And again: four hits of 25 is a collapse,
  in about 3.6 s, from one contact.
- The only quick way out is to turn and run **back** through it (355 px/s
  relative). No player will think of that.

**Change.** Make the catch a real event built from parts that exist:
- **The top stalls on contact** for about 0.8 s, exactly as it does at a
  bed leg (the plan already has that behaviour).
- **He's thrown forward** with the ruler's machinery (`player.thrown`,
  `throwVx`, `game.js` ~1100): about −JUMP up, and 120–150 px ahead.
- **No stagger on this hit.** The throw is the stagger.
- It still costs 25 wind, or a tier once Q4 lands (see S1).
- **Builder check:** after any contact, the top's front edge is at least
  60 px behind him when his invulnerability ends.

### B2. The chase's escape needs the game's most-failed input, under the most pressure, and the cloth contradicts it. **blocker**

**What's wrong.** You escape by grabbing the charger cable "with a fresh ▲
press", at full speed, holding ▶, with a pursuer on your heels.

**Evidence (read from code).**
- `game.js` ~937: `if (!run || dir) player.climb = false;`. **Any arrow
  held ends a climb on the frame it starts.** A player running right who
  presses ▲ at the cable grabs it and drops off in the same frame.
- The code's own comment (~1040) says this is "what defeats every new
  player": the arrow held into the leg. Level 1 needed three review rounds
  of hints for it (R7, R8 and the climb wording).
- Section 3 has just taught the opposite on cloth: "hold ▲ and an arrow =
  climb diagonally, never off by an arrow alone". Thirty seconds later the
  cable, a pole by level 1's rule, drops you for doing exactly that.
- **Timing (measured).** The top is 80–100 px tall, so his feet must rise
  about 100 px. At `CLIMB_UP` 130 that's 0.77 s after the grab, plus about
  0.3 s to let go of ▶ and press ▲. The plan's margin ("reaches the cable's
  foot at least 1 s after a player running at `RUN` could have grabbed it")
  is below that sum.

**Change.** Take one of these, in order of preference:
1. **Escape by springboard, not by climb.** A bed spring (`z`, the ruler's
   rule, which already throws only a player facing right) sits at the end
   of the corridor. Running onto it throws him onto the bed rail, and the
   top thunders past beneath. It needs no new input, keeps his momentum,
   and `SPRING_K` 1.6 gives a rise of about 158 px, which clears a 5-tile
   top. The cable becomes the rail's way down later, or is cut.
2. If the cable stays, **in level 2 an arrow doesn't end any climb while ▲
   is held**, poles included, so cloth and cable share one rule. Put it
   behind a per-level flag so level 1 stays identical to the frame. Allow
   at least 1.5 s between a `RUN` arrival and the top reaching the cable.

### S1. The plan is designed against a level 1 that won't exist. **should-fix** (fix before Fahad answers §7)

**What's wrong.** Fahad has said yes to four big changes to level 1:
- **Q1**, wind that runs down, with kills winding you back up;
- **Q4**, gun tiers from three run-down toys, where a hit costs one tier;
- **Q3**, the overwound charge shot that goes through toys and opens a
  jack;
- **Q7**, a carousel boss at the toy box.

(`FOR-FAHAD.md` "Answered"; `EXCITEMENT-ROUNDS-PLAN.md` lines 22–26.) The
plan's §1 lists only the four smaller approvals, and nothing in it accounts
for these.

**Evidence (read from the docs).**
- **Ricochet "lasts until you're hit", replacing the spread** (§3.4). Under
  Q4 the run-down toy gives a tier, and a hit costs one tier. The two rules
  can't both be true.
- **The top's budget is "exactly the 12-shot spring"** (§3.1). With a
  spread tier one pull takes 36 spin. A through-shot tier and the charge
  shot are unpriced. The budget only holds for a player with no tier.
- **Q1 changes every set piece.** The chase has no kills, the climbs pause
  the drain (Q1's own condition) and the view holds 2 s. Is the drain on
  in all of them? Wind costs (25 a catch) mean something different when
  wind falls on its own.
- **Q7 makes level 1 end on a boss.** Level 2 says "no bosses" (§8), and
  its finale is a guard arena with a hazard. That's a **smaller ending than
  the level before it.**
- **Spinning toys three times.** The carousel is a spinning tin toy. Q7's
  own cheaper fallback *was* a spinning top. Level 2's new toy and its
  headline hazard are spinning tops too. By level 2 the spin is no longer
  new.

**Change.**
- Re-base the plan on the approved level 1. Give each set piece a line on
  the drain, tiers and the charge shot.
- Make level 2's run-down toys **tiers in Q4's system**. If ricochet
  survives (see S5), it is tier 4, or a level-2 change to an existing tier.
- Decide the finale against the carousel (see S4). It must out-event it.
- Give the spin to one of them: if the carousel is built, the big top
  needs a different silhouette and motion from it.

### S2. The pursuer is off screen for the whole chase when you're doing well, and the engine would freeze it. **should-fix**

**What's wrong.** A chase's tension is the thing you can see behind you
gaining. Here you can't see it.

**Evidence (read from code, measured).**
- **The camera.** `CAM_ANCHOR` is 0.5 on desktop and 0.3 on touch, and
  `LOOK` puts him a further 60 px back while running. So the screen shows
  **about 260 px behind him on desktop and about 130 px on a phone.**
- **The start gap is ≥ 300 px**, and a player who never stops gains 25
  px/s. Each bed-leg stall adds about 80 px more. A good run ends about
  450–500 px ahead. **The top is never on screen.** The ratchet sound is
  the only threat.
- **Toothless.** You'd have to stand still for 1.8 s in total (300 / 165)
  before it touched you. The plan's own gate, "the person bot escapes 6 of
  6", tests nothing.
- **Culling.** Enemies more than 40 px off screen are reset every frame
  (`game.js` ~1274: `if (!onScreen(e, 40))`). Built as an enemy, the big
  top would freeze at the start, about 300 px behind, the moment the hero
  gets clear.
- **Ahead is fine.** He sees about 380 px ahead on desktop and 510 px on a
  phone. At 190 px/s that's 2 s or more, enough to read ducts.

**Change.**
- **Rubber-band it, don't race it.** The top holds a menace distance of
  about 120–180 px behind his back edge, so it's on screen.
  - Stop, and it closes at about 230 px/s.
  - Run well, and it eases off, but no further back than 200 px.
  - Each bed leg still stalls it, visibly: that's the rhythm the plan
    wants.
- **A chase camera:** anchor 0.45 on both desktop and touch, and no
  look-ahead, for the chase only.
- **Exempt it from culling.**
- **Gates that test tension:**
  - the top is on screen at least 70% of the chase for the person bot;
  - it comes within 60 px of the person bot at least once on most seeds;
  - the person bot still escapes 6 of 6.

### S3. The mice in the chase can't be shot on the run. **should-fix**

**What's wrong.** §3.2 says the chase's toys are "mice and one soldier, on
the floor, all shootable on the run".

**Evidence (read from code).**
- With planted aim, a running shot flies straight (`aimAt`, ~752).
- It leaves at `cy(player) - 2`: about 19–22 px above the floor, since the
  soldier's box is 18×40.
- The mouse's box is 20×12, so **every running shot passes over a mouse.**
  The rusty soldier (16×24) is hit.
- To shoot a mouse you must stop, which is exactly what the chase punishes.

**Change.** Make the chase's toys **soldiers to shoot through and mice to
jump**: a charging mouse is 12 px, and leaping it at speed is a good chase
beat. Say so in the plan, so the bots and the gates are built for it.
Don't put a top (16–18 px, also under the shot) in the chase.

### S4. The alarm: the hero doesn't end his own level, the kick is undefined, and "on the beat" fights the engine. **should-fix**

**What's wrong, and the evidence.**
- **The goal is backwards (opinion).** A ringing alarm says "turn me off".
  The plan's goal is "stop the guards", then bump a run-down toy that
  presses the button for you: the climax is a cutscene.
  - Under Q4, winding a run-down toy means a tier. Using one as the level's
    off-switch is a mixed signal.
  - It's also a new animation for the run-down toy.
- **"Each ring kicks the table"** (read from the plan). A ring lasts about
  2 s. Is that one kick or a kick per strike?
  - "He's bounced, unless he's in the air" can't be met for 2 s: a jump is
    0.57 s of air (`2·JUMP/GRAV`).
  - If every strike kicks, he's bounced for 2 s straight, and he can't
    plant to aim.
- **Tops "leap into the air".** The tops "stop at a lip, never fall in"
  (§3.1), but a top kicked with any sideways speed can land past the
  table's edge. The plan has no rule for this.
- **"Loose things slide"** is new prop physics the engine doesn't have.
- **On the music's beat (read from code).** Every hit and kill freezes the
  game for `HOLD` = 0.05 s (`Fx.hold`). The frame step is clamped to 0.05
  s, and pausing stops game time. Game time and audio time drift apart
  within seconds. Either the game is driven by the audio clock (holds
  break) or the music follows the game.
- **Is it the peak? (opinion).** Two tops, a jack and a soldier, waking in
  turn, is level 1's toy-box exam with a hazard added. Against level 1's
  carousel boss, and against this level's own chase, it's smaller.

**Change.** Make the ring the player's tool and the alarm the objective.
- **The ring is a springboard on the beat.** A ring is one kick, a short
  sharp hop of the whole table.
  - Standing on the table: he's bounced a little, and so is every guard.
    Tops hop straight up, with no sideways speed.
  - Standing on the clock's brass foot-plate at the ring: he's thrown
    `SPRING_K` high, onto the clock's top.
  - The ruler code already does this throw.
- **Escalate by phases.**
  - The clock rings every 10 s, then 8, then 6, as the hand comes round.
  - Each ring knocks the next guard off the clock or the lamp base, so the
    wakes *are* the rings.
- **When the guards are down,** the next ring throws him up. He lands on
  the button himself. Silence, then the sting.
- **The ring schedule runs on game time.** The music layer is cued from the
  ring and re-aligns at each one: switch the music to the game's events,
  not the game to the music.
- **Cut "loose things slide".**

### S5. Ricochet, as specified, will be nearly invisible in this engine. **should-fix**

**Evidence (read from code, measured).**
- **Standing, the gun aims at the toy's centre** (`aimAt`) and a clear line
  is required (`clearShot`), so planted shots rarely miss. There's little
  for a bounce to rescue.
- **Running, shots are horizontal.** A horizontal shot bounces off a wall
  straight back along its own line, and off the floor or the ceiling never.
- So the bounces a player would see are rare, a 5×3 px bullet changing
  direction. At 2:1 on a phone that's a dot turning round. Even the plan's
  test ("a top between two close walls, where ricochets shred it") has
  nothing to shred: aimed shots were already hitting it, and a ricochet hit
  takes the same 12 spin.

**Change.** If level 2 wants a new power, make it one the engine shows: a
**chain shot**. A bullet that hits a toy leaps on to the nearest other toy
within about 120 px, drawn as a bright line with a spark at each end.
- It pays off in the waking corridor and the alarm, where toys bunch.
- It counts once for accuracy, like the spread.
- It slots into Q4 as a tier.

Otherwise, keep level 1's tiers and spend the budget on the chase.

### S6. The intensity curve peaks at 45% and sags before the finale. **should-fix**

**Evidence (from the plan's table, estimated, opinion).**
- **The order:** mid, mid, low, mid, high, mid, **peak (the chase, cols
  150–205)**, high, low, high (short), low, mid, peak.
- **The back third.** From the rail (col 222) to the table (col 286) are:
  - section 9, "out into the light", with no toys;
  - the bedspread, about 3 s of pure climbing (400 px at 130) plus two
    patch fights;
  - section 11, "the view", 2 s held;
  - the mattress, with one soldier and one mouse.
- That's roughly 15–20 s with perhaps four kills, straight after the
  peak. **Two of the plan's three "dips" sit within 35 columns of each
  other.** It's the same flat middle level 1 was measured for (17.5 s
  without a kill), moved later.
- The careful bot's kill gap from the rail jack to the bedspread soldier
  will be close to the 8 s gate, and the view's 10 s allowance sits right
  next to it.

**Change.**
- **Cut section 9.** The chase's crash, the climb and the fight on the rail
  are the release. Go from the rail straight to the bedspread.
- **Keep the view as the only dip** (see S8), and put a fight right after
  it, at the mattress's first fold.
- Escalate the alarm by phases (S4), so the last 20 s outrun the chase.

### S7. The lost toys waking is a corridor of pop-ups as specified. **should-fix**

**Evidence (read from code, opinion).**
- **Toys already wake** as they come on screen (`onScreen(e, 40)`). Waking
  "as you pass" in front of you is level 1's loop with dust on it: walk,
  one toy wakes, stop, shoot, walk.
- **The careful bot** stops "for every toy it can shoot"
  (`test-challenge.js` ~76). It will chew through them one at a time, and
  the gate's "something every 3–5 s" will pass while it feels like a
  queue.
- **"Never two of a kind on the same beat"** is right for the hard rule,
  but the plan never asks for two *different* toys at once.

**Change.** Three cheap pressures, all on the trigger system:
- **Wakes behind him.** The sock is passed first, and its mice come out
  after he's gone by, so he must turn, and the gun aims behind him only
  within 30 px (`aimTarget`).
- **Noise wakes.** A shot fired wakes the nearest sleeper within about 200
  px. Sneak past, or fight on your terms: a real decision. It also gives
  the charge shot (Q3) a use, since holding fire *is* quiet.
- **Two heights at once.** A soldier on the coin and a mouse on the floor
  wake on the same beat: the crossfire review A3 asked for.

Make this the kill-chain stretch, and set a target for it: chain ×3 at
least twice here for the careful bot.

### S8. "The view" is not almost free. **should-fix**

**Evidence (read from code, opinion).**
- The vertical camera is tied to his feet, 120–300 px from the top of the
  screen (`game.js` ~1667). "Rises over the edge and holds 2 s" is a
  scripted camera override, with its own interaction with the
  falling-camera rule.
- **"The desk from level 1 across the room, the lamp at eye level, the toy
  box far below"** is a new picture: level 1's furniture redrawn small, in
  another perspective. Every piece of art in the game is drawn in code at
  1:1, to a pixel standard that took ten rounds. This is the most expensive
  2 s in the plan, and it's filed under "smaller things".

**Change.**
- Downgrade it to a **parallax silhouette band**: the far wall, the
  desk-lamp's glow and the window light, in flat shapes. The camera eases
  up about 80 px for 1.5 s, with no hold and no lock.
- If it still costs a stage, cut it: the climb's top patch and a music
  lift can do the same job.

### S9. The climb under fire can't be seen, and you can't answer it. **should-fix**

**Evidence (read from code, measured).**
- **Climbing**, the camera keeps his feet 120 px below the top of the
  screen, so about **80 px above his head** is visible: 0.6 s of climb.
- **The hem** is about 20 rows (400 px) above the start. The mouse
  knocking things down is off screen for almost the whole climb.
- **A reel dropped from the hem** falls 400 px under `GRAV` 1500 in about
  0.73 s, arriving at about 1,000 px/s. It's on screen for **about 0.1 s.**
  The shadow on the cloth is the whole telegraph: a dark patch on check
  cloth, in a dim scene, on a phone.
- **No firing while climbing**, and the threat's source can't be reached.
  It's a dodge beat with no answer. And at about 3 s of climbing, it's over
  before it builds.
- **A hit on a climb** clears `player.climb` and staggers him (`unwind`).
  "Knocked down a tile, grip kept" needs both overridden for cloth: the
  plan says what, but not that it fights `unwind`.

**Change.**
- **A cloth-climb camera:** feet held about 250 px from the top, so about
  210 px of cloth shows above his head.
- **Things roll down the cloth, not fall.** Reels tumble down at about
  160–200 px/s in a marked column, visible for more than 1 s, like barrels
  on a ladder game.
- **Let the patches be where you fight back.** From the top patch, the hem
  mouse is in aim range (260 px) and on screen. Stop it, and the rain
  stops. You climb through it or you deal with it: a choice.
- **Make it longer.** About 30 rows with three patches, so it builds
  instead of blinking past.

### S10. Hard rules: "lost toys" and "toys waking in the dark under a bed". **should-fix** (no breach as written; it leans)

**Evidence (opinion, from my memory of the films; check against them).**
- **"Lost toys" is Toy Story 4's vocabulary.** Bo Peep is a "lost toy",
  and the film's second half is a community of them.
- **Forgotten toys creeping out of the dark** around the hero is the
  shape of Sid's toys in Toy Story 1, and of the antique shop's dummies
  waking in Toy Story 4.
- **The plan's guard, mixed types waking on different beats, covers the
  marching rule, not this one.**

**Change.**
- Don't use "lost toys" in the game, the hints or Fahad's copy. Call it
  "under the bed" or "the dust", and the toys by what they are.
- **Art rule:** the sleepers are level 1's rusty clockwork types, dusty.
  No dolls, no faces, no damaged or stitched-together toys, no dummies.
- **The other named things** I can't connect to Toy Story or Metal Slug as
  specified:
  - the plunger top;
  - the alarm clock;
  - the charger cable;
  - the bedspread (plain cloth, no pillow ending);
  - cotton reels and buttons;
  - the coin;
  - the sock.
- **The giant rolling pursuer** is the Raiders boulder archetype, used
  everywhere. Keep it unmistakably a striped tin top: no ball, no globe,
  no wheels, treads or guns, which is where a big pursuer drifts toward
  Metal Slug's vehicles.
- **"The toys cheer" at the end:** see N4.
- **Nothing uniformed or in step** in the plan.

### S11. The trigger system and music layers are bigger than one table row. **should-fix**

**Evidence (read from code).**
- **`respawn()` resets only the rollers** (~891). The world otherwise keeps
  its state. The trigger system needs per-trigger reset rules for every
  set piece:
  - the chase replays its ratchet from F3;
  - the alarm's ring clock restarts;
  - woken toys that weren't stopped: back to sleep, or stay awake?
- **Culling** fights scripted actors (S2).
- **Level 1 must stay frame-identical** while its toy-box wakes move onto
  the same system: the level-1 guards' wake order becomes a regression
  risk.
- **Music layers** need level 1's fast track first (not built), and
  layer switches at most every 2 bars (the rounds plan's bar). A chase of
  6–7 s at 152 bpm is about 4 bars: one switch in and one out.

**Change.**
- Write the trigger spec now: trigger, reset-on-respawn rule, cull
  exemption, and determinism under the bot seeds.
- Budget it as its own stage between L2-A and L2-B.
- Greybox the chase with **one** drum layer. The rest of the layers come
  in L2-E.

### S12. The plunger top's budget has zero margin, and its lesson comes after a failure. **should-fix**

**Evidence (measured).**
- 100 spin at 12 a hit is 9 hits, plus 3 in the wobble: exactly 12. One
  stray shot and the wobble meets an empty gun.
- **The rewind is 0.3 s a shot** (`REWIND_STEP`). Three shots back takes
  0.9 s, then three fired at 0.15 takes 0.45 s: 1.35 s, against a 1.2 s
  wobble.
- So the plan's "hint fires the first time a wobble starts with the spring
  empty" fires on a guaranteed fail, every time, for every new player. And
  the top's contact (25 wind) will often land in that same window.

**Change.**
- Spin 84, which is 7 hits. That leaves a margin of 2 against a 12-shot
  spring, and the wobble is still a "save shots" moment.
- The wobble lasts 1.5 s.
- Price every tier and the charge shot (S1). The charge shot should
  **topple a wobbling top outright**: a real payoff for holding fire,
  which is the very lesson the top teaches.

### N1. The tease is behind a fight. **nit**

The big top rolls past "deep under the bed's edge" while a soldier and a
mouse attack at once (section 1). Most players will be looking at the fight
and will miss it (opinion).

**Change.** Roll it past during section 3's drape climb, where the eye is
free and the dim makes a silhouette read. Or roll it during the 1.5 s of
grace, with its rumble.

### N2. A 4–5 tile top is twice his height. **nit**

80–100 px on a 360 px screen is big, not "huge" (opinion). If the bed's
underside allows, go to 6 tiles, and say honestly that it's the biggest
drawing in the game. It needs a spin cycle, a stall, a crash and debris:
more than "a few poses".

**Change.** Draw the stripes procedurally, as bands redrawn each frame,
which isn't rotating pixels. Pose-draw only the stall lean and the crash.

### N3. The careful bot's 50–58 s target is unlikely. **nit**

**Estimate.**
- 340 columns is about 36 s of pure running.
- The climbs add about 5 s.
- The chase is fixed at about 7 s.
- An alarm arena on 8–10 s ring cycles is 15–20 s on its own.
- The careful bot will land nearer 60–70 s.

**Change.** Set the band from the greybox, not before. Or shorten the
mattress, which has the least to do.

### N4. "The toys cheer." **nit**

Which toys? Everything under the bed has been hostile.

**Change.** Cut it, or have only the run-down toys you wound cheer (a
pose they need anyway).

### N5. The chase bots are given the answer. **nit**

"Never stopping in the chase" written into the careful and person bots
makes the gate prove the bot, not the chase.

**Change.** Keep the person bot's policy unchanged, and gate on S2's
tension numbers. If it fails the chase, the chase is wrong.

### N6. The builder's curve rule doesn't fit set pieces. **nit**

`build-level.js` allows at most **one new idea per section**. Section 5
("the lost toys wake") and section 13 (the alarm) each bundle several.

**Change.** State level 2's rule in the plan before the greybox: set
pieces may combine ideas already met, and introduce at most one new one.

### N7. "Like a tack (25 wind and a throw)". **nit**

Tacks don't throw: `unwind(25)` has no `fromX` (~1236). The plunger top's
contact should say "like a toy's contact (`unwind(25, cx(top))`)", or it
will be built with no throw at all.

---

## Second by second, as I imagine playing it (careful, competent player)

| Time | Where | What it feels like |
|---|---|---|
| 0–2 s | out of the box | Good. Grace, then a soldier and a mouse at once. Hands busy at once. |
| 2–6 s | cold open | Two kills. The big top rolls past behind the fight. **I miss it.** (N1) |
| 6–11 s | the fringe | The dim. One soldier in a light bar. Pretty; one kill. |
| 11–15 s | the drape | **Flat.** A 3–4 row climb, nothing hostile. Fine as a breath, but it comes at 11 s, early for a dip. |
| 15–23 s | the first top | Interesting. Stand, shoot, watch it slow. The first wobble meets an empty gun. **Frustrating once**, then learned. (S12) |
| 23–35 s | the waking corridor | Busy, but one at a time: stop, shoot, walk, stop. **Risk of feeling like a queue.** (S7) |
| 35–40 s | the run-down toy | A power moment, but ricochet barely shows. **"What changed?"** (S5) |
| 40–47 s | the chase | Ratchet, "RUN!", sprint. As specified, **I never see the top**, only hear it, and I win easily. If I'm caught once, **I'm dead in 4 s.** (S2, B1) |
| 47–50 s | the cable | I'm holding ▶. ▲ does nothing useful. **Caught at the foot.** (B2) |
| 50–55 s | the rail | A good fight with the hidden jack. |
| 55–59 s | out into the light | **Flat.** No toys, straight after the peak. (S6) |
| 59–64 s | the bedspread | A shadow, then a thump. A reel I never saw. **Feels random.** (S9) |
| 64–67 s | the view | **Flat by design.** Lovely if it's drawn. Expensive. (S8) |
| 67–73 s | the mattress | Mid: one soldier, one mouse, a spring. **The third quiet-ish stretch in 20 s.** |
| 73–95 s | the alarm | Loud and busy, but I'm being bounced, I'm not sure what I'm for, and at the end **another toy** turns it off. (S4) |

Flat spots: 11–15 s (acceptable), **55–73 s (the real sag)**, and the
chase itself whenever the player is good.

---

## The 12 decisions

1. **Order: agree,** with one addition. Re-write this plan after level 1's
   excitement rounds land, so it's designed on the real wind drain, tiers,
   charge shot and boss (S1).
2. **The plunger top and the big top: yes,** with S12's numbers and the
   chase rebuilt (B1, S2). If the carousel boss is built, give the big top
   a clearly different look and motion from it.
3. **Under the bed, up the bedspread, ending on the bedside table, with
   decision 9's exemption: yes.** Drop the words "lost toys" (S10).
4. **Climbing cloth across and up: yes,** but with **one climb rule for the
   whole level** (B2). And give the bedspread a camera and rolling drops
   you can see (S9).
5. **The dim as mood only: agree.**
6. **Ricochet: no, as specified.** It barely shows in this engine and it
   conflicts with Q4. If there's a new power, make it a chain shot, as a
   Q4 tier (S5).
7. **The chase catches, doesn't kill: agree with the intent,** but the
   catch must be a stall and a forward throw, not `unwind` (B1). The top
   must be rubber-banded on screen, or the question doesn't matter (S2).
8. **The alarm as the finale: yes, redesigned.** The ring is a springboard
   on the beat, it escalates in phases, the hero turns it off himself, and
   the music follows the game (S4).
9. **No wind carried over: agree.** Even more so with the drain.
10. **Level 2 locked until level 1 is cleared, with `?level=2`: agree.**
11. **Per-level rank thresholds from level 2's person bot: agree,** after
    Q1 and Q4 change what the person bot does.
12. **"Level 1" and "Level 2", no "of N": agree.**
