# Level 1, made exciting: the rounds plan

*Drafted 2026-12-14 at Fahad's request ("plan the rounds"), after
`REVIEW-L1-EXCITEMENT.md` §§1–9. The same loop that finished level 1
(`LEVEL1-ROUNDS-PLAN.md`): each round is built, proved, and then reviewed by
a fresh independent reviewer in a new session. No round has started.*

## What Fahad has decided (2026-12-14)

He watched level 1 played through: "built well, but apart from the table
it seems very dull", and "the music feels like a lullaby ... it needs to be
fast paced".

**Yes to:**
- **The music:** fast and driving, about 152 bpm, as `REVIEW-L1-EXCITEMENT`
  §5 and §8.6 brief it. The energy of action platformers; nothing borrowed.
- **Four new toys** in the empty stretches: the first duct, the shelves,
  the desk top and the landing. Nothing he placed moves, and the chair climb
  stays free of toys.
- **The spring holds 12 shots**, not 8, with the same rewind rule.
- **The toy-box guards wake one after another.**
- **Wind runs down slowly, and stopping a toy winds you back up** (§9 Q1).
- **Power grows over the run** (§9 Q4): each run-down toy wound up adds a gun
  tier, and a hit costs one. **The overwound charge shot** (§9 Q3). This
  changes his decision 6.
- **A carousel boss at the toy box** (§9 Q7): a new enemy type.

**Not now:** the spring-lunge dash (Q2), a different RUN (Q9), manual aim
(Q10).

**Within the existing limits, from the review:** toys that arrive in waves
with a quiet beat between (A1); bullets you can dodge (A2); crossfire on two
heights (A3); set pieces from things that exist (A5); showing power grow
(A6); toys that make situations (A7); reasons to play well (split times,
marks, the kill chain); cheap feedback (a hit flash, hints that clear when
done, a pickup sparkle).

## Behind switches first

Each of the three bold changes (draining wind, growing power with the
charge shot, the carousel boss) comes in behind a switch on the pause
screen. That way Fahad plays the level with it on and off before it
becomes the game.
- Each switch is kept on the device, like the shake switch.
- Each is measured both ways in the scorecard.
- **The default is on**, because that is the direction he chose. Turning
  one off gives back the level as it was.
- The switches come out, or stay, at his word after his session.

## Level 1 is exciting when

The targets from `REVIEW-L1-EXCITEMENT` §8.7 and §9.6, measured on the
same bots and seeds, on a desktop camera and a touch camera, with every
switch on:

| Measure | Today | Target |
|---|---|---|
| Longest gap between kills, careful bot | 17.5 s | ≤ 8 s (≤ 10 s at the chair climb) |
| Time with a toy on camera, careful bot | 45% | ≥ 65% |
| Fire held, careful bot | 8% | ≥ 18% |
| Fire held, person bot | 2–4% | ≥ 12% |
| Shots the toys fire at the careful bot | 3 | 12–25 |
| Toys stopped by the sprayer | 5 of 13 | ≥ half the level's toys |
| Things that ask for a decision, per 10 s | about 2 | ≥ 4 |
| Near-misses per hit, person bot | about 0 | ≥ 2 |
| Wind, careful bot | never below 50 | dips below 50 at least twice and recovers |
| A gun tier held, person bot | — | ≥ 40% of the run |
| Chain ×3 or more, careful bot | — | ≥ 3 a run |
| Sections where the person bot is hurt | the last two | ≥ 5 |
| Where the person bot collapses | all at cols 264–283 | at least 3 sections, and no 20-column window holds more than 40% |
| Person bot clears | 6 of 6 | 6 of 6, desktop and touch |
| The person bot's median rank | C | C (the rank is re-scaled for the new toys, not its letter bars) |

**Also required:**
- **The music meets §8.6's bars:**
  - 152 bpm in 16ths;
  - a kick drum a phone can hear;
  - a loop of 45 s or more;
  - under the effects through the high-pass;
  - layers that switch at most once every 2 bars;
  - a reviewer writes out its opening and doesn't recognise it.
- **Every check passes**, every new check is broken on purpose once, and
  every hard rule holds.
- **The last row is Fahad's:** he starts a second run without being asked,
  and names a moment from the first. That one goes in `FOR-FAHAD.md`, not a
  check.

## The rounds

| Round | Scope | Review lens |
|---|---|---|
| 0 | **Baseline:** today's figures for every target above, on both cameras; the pause-screen switch mechanism (with no switches yet); the new bot rules each later round will need. No review. | — |
| 1 | **The music.** Two 8-bar sketches, A and B, chosen by a switch, each meeting §8.6's measurable bars. Fahad picks one in his session; the round 2 reviewer, who can't hear, checks originality and the measures. | phone and the melody check |
| 2 | **The combat pass, step 1:**<br>- the four new toys;<br>- the 12-shot spring;<br>- the cheap feedback: a hit flash, hints that clear when done, a pickup sparkle.<br>The bots' target ranges are written before building, and a change that misses them is reverted, not re-ranged. | systems and tests |
| 3 | **The combat pass, step 2:**<br>- tougher late toys: later soldiers fire two-shot bursts;<br>- the guards wake one after another;<br>- toys that arrive in waves, with a quiet beat between (A1). | new player |
| 4 | **Bullets you can dodge (A2)** with near-misses, crossfire on two heights (A3), and the set pieces from things that exist (A5): the shooting run off the ruler launch, and the mouse carrying a key (A7). | art and readability |
| 5 | **Wind runs down, kills wind you up** (Q1), behind its switch. Tuned so the person bot still clears 6 of 6. | systems and tests |
| 6 | **Power grows, and the charge shot** (Q4 and Q3), behind their switch: three run-down toys, gun tiers, a hit costs a tier, overwinding fires a charged shot. Shown on the HUD (A6). | new player |
| 7 | **Reasons to play well:** split times at each flag against your best, "every toy" and "no collapse" marks on the clear screen, the kill chain. | phone and touch |
| 8 | **The carousel boss** at the toy box, behind its switch: a wind-up tin carousel, a new enemy type. Designed against the hard rules first (nothing like Toy Story or Metal Slug, no banned toy). Its own pattern, telegraphs and contrast checks. | art and readability, plus the content limits |
| 9 | **A cold whole-level review,** with every switch on, both viewports, then its fixes. | new player |
| 10 | **Verification only:** a fresh reviewer checks every fix since round 9 and every target above. `FOR-FAHAD.md` becomes one session again. | verification |

If rounds overrun, **round 4's A3, A5 and A7 give way first**, then round
7's marks. The music, the combat pass, the three bold changes and the boss
don't.

## How each round works

As in `LEVEL1-ROUNDS-PLAN.md`, with these carried over unchanged:
- `FAHAD-NOTES.md` is read first, and "stop" stops the run;
- a fresh-session reviewer per round, on the fixed brief and a rotating
  lens, who plays cold before reading anything;
- findings rated blocker, should-fix or nit, each saying how it was judged;
- disputed findings go to the next reviewer with their evidence;
- I may not dispute feel, sound or taste;
- a parking lot for anything out of scope;
- one tagged commit per round, \`ex-r0\` to \`ex-r10\`, made at the start
  of the next round;
- every new check broken on purpose before it is trusted;
- the scorecard row each round, and the same eight stills.

**What changes from level 1's plan:**
- **This is a play run, not an art run.** The bots' bands are re-set by
  design, before each round that moves them, with the reason written down.
  A result that lands outside its new band is reverted, not re-banded.
- **Overrides of Fahad's decisions:** none beyond what he has approved above.
  Anything else a review wants that would change one of his decisions goes
  to `FOR-FAHAD.md` as a question.
- **The content limits stay absolute:**
  - nothing like Metal Slug or Toy Story, in look, characters or music;
  - nothing from the banned list: green army men, a cowboy, a spaceman, a
    piggy bank, a slinky dog, a potato-head, little green aliens, a
    destructive child, humans, or toys coming alive when people leave;
  - no Nazi or SS likeness;
  - the hero stays a wind-up tin soldier;
  - pixel art at the current resolution;
  - no writing in the room beyond block letters;
  - the music not a known tune.

  The carousel is held to these before any of it is drawn.

## When I stop and ask

- `FAHAD-NOTES.md` says stop.
- A hard rule is in question: a sprite, the carousel's look or a melody.
- A blocker survives two rounds of fixes.
- A target can't be met without changing one of Fahad's decisions he
  hasn't approved.
- The person bot can't clear 6 of 6 with a switch on after a round of
  tuning.

## What you get at the end

- **The level** with its new music, combat, the three switches, the
  reasons to play well and the boss.
- **`EXCITEMENT-REPORT.md`:** every round, finding and outcome, the
  scorecard against the targets above, and the parking lot.
- **`FOR-FAHAD.md` as one session again:**
  - pick music A or B;
  - play with each switch on and off;
  - say which stay;
  - the boss;
  - and the real test: whether you start a second run.

---

## The bot rules for the rounds ahead (written at round 0, 2026-12-15)

The bots are `run()` in `test-challenge.js`; the scorecard
(`scorecard-ex.js`) watches them and changes nothing. Each new verb gets
its rule **in the round that adds the verb, before its bands are set**. A
rule is written here first and built as written; changing it later is a
logged decision, never a fix for a missed band.

Every rule keeps the four bots what they are:
- **walker:** never fires, never dodges; the floor of play;
- **sprayer:** holds fire and runs, and uses nothing it would have to
  think about;
- **careful:** acts on the instant; the ceiling;
- **person:** the careful policy with a 0.2–0.4 s reaction to each new
  thing, drawn from its own seeded generator; the fair bar.

| Round | New verb or thing | Rule |
|---|---|---|
| 2 | four toys, the 12-shot spring, cheap feedback | none: the existing rules play them. Bands written before building. |
| 3 | bursts, the guards waking in turn, waves | none. |
| 4 | **bullets you can dodge (A2)** | careful and person: an enemy bullet whose path meets his box within 0.5 s is a thing to react to. On the ground, jump; in the air, nothing. The person bot reacts after its 0.2–0.4 s, timed from the shot's firing. Walker and sprayer: no dodge. |
| 4 | **the mouse carrying a key (A7)** | none: the key falls where the mouse stops and lies on the path. If it can fall somewhere off the path, the round writes a rule before building. |
| 5 | **wind runs down, kills wind you up (Q1)** | none: no new input. Measured with the switch on and off. |
| 6 | **run-down toys and gun tiers (Q4)** | careful and person wind up a run-down toy their path takes them past, as they do the one there is today. One off the path is passed unless the round places it on one. |
| 6 | **the overwound charge shot (Q3)** | careful and person: with the spring full and no target, keep holding fire once the charge is possible, and let go on the next target, after the person bot's reaction. The sprayer lets go when empty and never charges; the walker never fires. |
| 7 | splits, marks, the chain | none: no new input. The chain is read from `stats.chains3` once it exists. |
| 8 | **the carousel boss (Q7)** | the careful policy plays it as any toy, plus the round 4 dodge. If the boss needs a rule beyond that (a safe spot, a tell to wait for), the round writes it before tuning, and the person bot must clear 6 of 6 with it. |

**Every switch is measured both ways:** `EX.start()` with every switch on,
then `EX.start({ <id>: false })` for each, on both cameras. With a switch
off, the level must measure as the round before it added that switch.

## Round log

### Round 0: the baseline (2026-12-15)

- **The scorecard** is `scorecard-ex.js`, committed, so every round and
  every reviewer measures the same way. It watches `run()` through a hook
  in `test-challenge.js` that is absent unless set, and changes no bot's
  result. Its definitions are in its comments: sections are §3.1's ten, a
  near-miss is a bullet that came within 14 px edge to edge without
  reaching him, a decision is a toy, a shot from on camera or a hazard
  (a row of pins, a spill of pencils) coming on camera.
- **The switch mechanism:** `addSwitch(id, label, key)` in `game.js` adds
  a line to the pause screen under the shake switch and sets
  `settings[id]`; it is on unless the device has it off, and it is kept
  under `ts-sw-<id>`. No switch is added yet. One new check in
  `test-teach.js`, broken three ways.
- **The baseline** is in `EXCITEMENT-REPORT.md`, with where it differs
  from the review's figures.

### Round 1: the music (2026-12-15)

- **Two 8-bar sketches,** A (E minor, a dotted hook) and B (D dorian,
  staccato tin). They replace the lullaby, and the pause screen picks
  between them: `addSwitch('music', 'Music', 'KeyM')`, on is A. Both are
  written out in `audio.js`. Both meet §8.6's measurable bars for an 8-bar
  sketch, measured in `test-audio.js` (44 checks to 57):
  - tempo;
  - lead notes a second;
  - percussion onsets a second in L0 and L1;
  - a kick on every bar's first beat, heard on a phone;
  - the shot on top;
  - RMS against the old track;
  - no 5-note interval run shared with the old tune or the jingle.
- **Two layers** gated on bar lines from "a live toy within `AIM_RANGE`",
  held at least two bars. The L1 share in a careful-bot run (40–70%) is
  for the full track, measured once the track is chosen.
- **The footstep check gates the mix** more than the +3 dB allowance, so
  the music sits at the old track's RMS.
- **Decision logged:** the duck check now compares the same window with
  and without a kill, not before against after. With drums in the track
  the old comparison measured the beat, not the duck.
- **Next:** Fahad picks A or B in his session. The full 32-bar track
  (with the intro, A′, the relative-major B section, the turnaround, and
  L2 at the toy box) and the ≥ 45 s loop are written from his pick.

### Round 2: the combat pass, step 1 — bands written before building (2026-12-15)

**What the round changes:** four toys added at the first duct, the
shelves, the desk top and the landing (nothing Fahad placed moves; the
chair climb, cols 120–135, stays free of toys); `SPRING` 8 → 12, same
rewind rule; a stronger hit flash, hints that clear once done, a pickup
sparkle. 13 toys become 17.

**Why these bands:** the four toys fill the two empty stretches §3.1
measured (cols 38–64 and 102–184), so the kill gap, the toy-on-camera
share, the first 30 s and the toys' shots move; the spring moves fire held.
Bursts, the guards in turn and waves (round 3) carry the rest of each final
target, so the bands sit between today and the target. A result outside
its band is reverted, not re-banded.

| Measure (careful unless named; both cameras) | R0 | Round 2 band | Final target |
|---|---|---|---|
| Longest gap between kills | 17.4 s / 16.9 s | ≤ 11 s if it spans the chair climb; ≤ 8 s anywhere else | ≤ 10 s / ≤ 8 s |
| Kills in the first 30 s | 4 / 6 | ≥ 6 | ≥ 6 |
| Toy on camera | 45–47% / 51% | ≥ 55% | ≥ 65% |
| Fire held | 8–9% / 9–10% | ≥ 11% | ≥ 18% |
| Fire held, person | 2–4% / 3–4% | ≥ 4% | ≥ 12% |
| Shots the toys fire | 3–4 | 4–12 | 12–25 |
| Toys stopped by the sprayer | 5–6 / 6–7 of 13 | ≥ 7 (of 17 as planned; of 16 once the landing soldier went) | ≥ half |
| Decisions per 10 s | 4.9 / 5.1–5.3 (fewest 1) | ≥ 5, fewest in any 10 s ≥ 2 | ≥ 4 |
| Sections the person bot is hurt in | 2–3 | ≥ 3 | ≥ 5 |
| Careful bot's time | 42.7–44.6 / 41.0–41.4 s | 43–50 s desktop, 41–50 s touch | 45–52 s |
| Walker / sprayer / careful / person | 0/6, ≥4/6 collapse, 6/6, 6/6 | unchanged, both cameras | unchanged |
| Person median rank | C / C | C | C |
| Collapse to control, person | 0.42–1.10 s | ≤ 2 s | ≤ 2 s |
| `draw()` p95 | 0.90 ms | ≤ 1 ms | ≤ 1 ms |
| Readability at every toy spot (`test-room.js`) | ≥ 70% | ≥ 70%, the four new spots included | ≥ 70% |

Not moved by design this round, so tracked and not banded: where the
person bot collapses (round 3's guards), near-misses (round 4's dodge),
wind dips (round 5), tiers and chains (rounds 6–7). The music's L1 share
(review N2) is recorded beside the scorecard: §8.6's 40–70% is for the
finished track, so a figure over 70% goes to the round that writes it,
not back onto the toys.

**The four spots, decided before building** (the map's own rules decide
what fits):
- **The first duct:** a rusty soldier on the far lip, col 52. Not the
  review's mouse: the mouse is met first, alone, at col 86 (stage C's
  curve, a `build-level.js` check: one new idea a section), and a mouse
  here would make "a gap" bring in two. The duct section then pairs a gap
  with a soldier before any flag, so it is listed as a hard beat
  (`pair-without-checkpoint`, col 38): the spawn is 35 tiles back.
- **The shelves:** a rusty soldier on the upper shelf, col 106 (§8.4's
  spot), firing down at the climb up. Its patrol ends 14 tiles short of
  the chair's leg, outside `AIM_RANGE`.
- **The desk top:** a mouse on the strip past the glass, cols 162–168,
  met coming down off the book pile. Not the review's cols 149–151: the
  ruler's throw comes down there, and a `build-level.js` rule keeps that
  plain surface.
- **The landing:** a rusty soldier on the floor below the desk's far end,
  between the desk leg and a book lying on the floor at col 175, added
  so his patrol stays out of sight of the pencils (Fahad's rule, a
  `build-level.js` check). Past flag 3, where the review put him, every
  spot can see the pencils. A slow step off the desk lands beside him;
  a running drop lands past the book.
- **A new map check**, from §8.5: no toy's patrol comes within
  `AIM_RANGE` of a climbable or the cushion.

**Round 2's state (2026-12-15): built, measured, stopped mid-round on a
decision.** The four toys, the 12-shot spring and the cheap feedback are
in, uncommitted. Met: the toy-on-camera share, the first 30 s, careful
fire held, decisions, hurt sections, times, the four bots' clears.
Missed: the gap spanning the climb on desktop (11.3 s against ≤ 11), the
person median rank on touch (D), shots fired at the careful bot (3), the
sprayer's toys (5–6 of 17), the fewest decisions on touch (1), person fire
held on some seeds (3%). The desk mouse is both the toy that closes the
gap and the one that costs the rank (`EXCITEMENT-REPORT.md`, round 2).
Reverting it, as the band rule says, undoes the round's main gain;
re-scaling the rank, which the plan allows, is Fahad's taste call 2. So
the decision goes to him (`FOR-FAHAD.md`, "A question first") before the
round is finished. Not re-banded.

**Round 2, finished (2026-12-15), after Fahad's decision** ("Yes, keep
the mouse"):
- **The desk mouse stays** at col 164. The rank's toy share and its band
  are left as they are. **The person bot's D on touch (36.6) is a known,
  accepted miss**, by his decision; the rank is re-scaled once, after all
  the new toys are in (deferred, logged in `EXCITEMENT-REPORT.md`).
- **The landing soldier is gone**, with its book at col 175. No bot
  killed it. Moved past the pencils it was killed (kills over the three
  firing bots, six seeds, desktop: 175 at cols 215, 216 or 217, against
  170 dropped and 162 where it stood), but each move missed a band: the
  careful bot's touch time (51.1 s) and a 8.6 s gap at col 216, the
  careful bot collapsing at 215, the person median D on both cameras at
  217. So it went, and 17 toys are 16.
- **The duct soldier starts at col 50, not 52:** the same lip and
  patrol, in front of the plain wall. From col 53 the wall behind is
  bright, and test-challenge's rusty-soldier readability check reads the
  wind-up against what stands behind every soldier's start.
- **Bands:** none moved. The sprayer's band stays "≥ 7", now of 16.
- **Fahad's music pick (2026-12-15, during round 2): "music B".** Not
  written in round 2. **Round 3 first writes B's full 32-bar track** (the
  intro, A′, the relative-major B section, the turnaround, L2 at the toy
  box) and the ≥ 45 s loop, then measures the L1 share (§8.6: 40–70%),
  then goes on to its own plan. B's melody must still pass the six-note
  originality check. Sketch A stays in the code for now; whether it and
  the music switch come out is round 3's call, once the full track exists.

### Round 3: the combat pass, step 2 — bands written before building (2026-12-15)

**First, round 2's review** (`REVIEW-EX-R2.md`; outcomes in the report):
the hint fixed, the readability check judged spot by spot, and the shelf
soldier started at col 110 of his same patrol, where the wall behind him
is plain. One attempt was made at the new toys' purpose (the duct soldier
on the near lip at col 44, or the far end at col 66; the shelf soldier at
cols 104, 108, 110); none made a toy fire at the careful bot, and col 44
trapped the person bot in the duct. Each new toy still moves a band of its
own (without the duct soldier the toy-on-camera share falls 56% → 53%;
without the shelf soldier the gap is 12.3 s), so none is reverted. The
misses carry, and round 3's bands are written against **round 2 final**
(the tree with the review's fixes), not R0.

**What the round changes:**
- **Bursts:** the later soldiers (from the jacks on, col 200: cols 242,
  248 and 290) fire a second shot 0.2 s after the first, along the same
  bearing; a hit between the two cancels the second, as a hit cancels the
  wind-up.
- **Waves, and the guards in turn (A1, §8.4 #4):** a toy can sleep until
  the toy before it in its wave has been stopped for a beat (1.2 s), or
  until he comes right up to it. Asleep, it stands at rest, sees nothing,
  is no target for the gun, does not hurt to touch, and bullets glance off
  it as off a shut jack; the music does not count it as in reach. It wakes
  on screen, with its own tell. The waves: the squad (248 after 242); the
  runway (the mouse at 233 after the shelf jack at 228); the guards (the
  soldier at 290 after the bookcase jack at 283, the mouse at 295 after
  him). No toy is added, moved or made a new type.

**Why these bands:** the bursts make the late soldiers cost more for a
player slower than the careful bot, and the waves turn the two places
where every person-bot collapse happens (the squad at col 244, the toy
box) from walls into fights you get further into, so **where the person
bot collapses** is the band this round moves by design. The waves' quiet
beats and the sleeping toys also bring **the music's L1 share** (§8.6:
40–70%, measured now on the full track) down from 74–77%. Nothing in round
3 lets a toy outrange the careful bot (AIM_RANGE 260 against a soldier's
sight of 230, and a hit cancels his wind-up), so **shots at the careful
bot are not moved** here; the bursts only add shots at slower players.
The other measures must not get worse. A result outside its band is
reverted, not re-banded.

| Measure (careful unless named) | R2 final, desktop / touch | Round 3 band (both cameras) | Final target |
|---|---|---|---|
| **Where the person bot collapses** | 2 sections; 55% / 47% in one 20-col window | **≥ 2 sections, no 20-col window over 50%** | ≥ 3 sections, ≤ 40% |
| **Music L1 share** | 74–75% / 77% | **40–70%** | 40–70% |
| Longest kill gap, spanning the climb | 11.3 / 11.2 s | ≤ 11.3 / ≤ 11.2 s (no worse; carried miss of ≤ 11) | ≤ 10 s |
| ...not spanning it | 3.2 / 3.3 s | ≤ 8 s (a wave's beat must not open a hole) | ≤ 8 s |
| Kills in the first 30 s | 7 / 8 | ≥ 6 | ≥ 6 |
| Toy on camera | 55% / 64% | ≥ 55% | ≥ 65% |
| Fire held | 11–12% / 12% | ≥ 11% | ≥ 18% |
| Fire held, person | 3–4% / 3–5% | ≥ 3% (no worse; carried miss of ≥ 4%) | ≥ 12% |
| Shots the toys fire at the careful bot | 3 / 3 | ≥ 3 (not moved by design) | 12–25 |
| Toys stopped by the sprayer | 7 / 5–6 of 16 | ≥ 5 of 16 (no worse; carried miss of ≥ 7) | ≥ half |
| Decisions per 10 s; fewest in any 10 s | 5.4 / 5.7; 2 / 2 | ≥ 5; ≥ 2 | ≥ 4 |
| Sections the person bot is hurt in | 3–5 / 3–5 | ≥ 3 | ≥ 5 |
| Careful bot's time | 44.1–44.2 / 42.3 s | 43–50 / 41–50 s | 45–52 s |
| Walker / sprayer / careful / person | 0/6, 6/6 collapse, 6/6, 6/6 | 0/6, ≥ 4/6 collapse, 6/6, 6/6 | the same |
| Person median rank | 40.5 C / 37.0 D | tracked: the D is Fahad's accepted miss until the one re-scale | C |
| Collapse to control, person | 0.42–1.10 s | ≤ 2 s | ≤ 2 s |
| `draw()` p95 | 0.5–0.7 ms | ≤ 1 ms | ≤ 1 ms |
| Readability at every toy spot | ≥ 70%; every soldier spot passes `[readable]` on its own | the same | the same |

Each wave and the bursts are measured on their own (a copy with that one
change taken back), so a change that misses a band can be reverted alone.

**Round 3, as built (2026-12-15):**
- **The music:** sketch B's full 32-bar track (the intro once, then a
  47.4 s loop of bars 3–32; A′, the F-major B section, the turnaround, L2
  at the toy box). Sketch A and the music switch came out (Fahad picked
  B). **Decision logged:** the lift drops one bar after the last toy, not
  two, which brings the L1 share to 65–68% (§8.6: 40–70%); the "never two
  changes inside two bars" rule is unchanged. The music now sits 3 dB or
  more under the shot in every layer (ex-r1's review N3).
- **Kept: the bursts.** Every band met on both cameras.
- **Reverted, by the band rule:** the guards in turn (the sprayer never
  collapsed on desktop: 0/6 against ≥ 4/6), the squad's wave (66% of
  collapses in one window against ≤ 50%), the runway's wave (shots at the
  careful bot 2 against ≥ 3, person fire held 2% against ≥ 3%). With them
  the waves (A1) are out of round 3. The guards in turn were Fahad's own
  yes, so that one is a question in `FOR-FAHAD.md`, not re-banded.
- Figures and breaks in `EXCITEMENT-REPORT.md`, round 3.

### Round 4: bullets you can dodge, crossfire, set pieces — bands written before building (2026-12-16)

**First, round 3's review** (`REVIEW-EX-R3.md`; outcomes in the report):
the turnaround rewritten at Fahad's word (B1); the burst made a high-low
pair 0.1 s apart, so the dodge that beats one shot beats it (S1); the
sprayer's B explained and gone, and `[rank]` split in two (S2). Round 3
is committed as `ex-r3` with those fixes, and **round 4's bands are
written against that tree** ("R3 final" below, measured with the
scorecard in a fresh copy, 2026-12-16).

**What the round changes, in the order it gives way** (A3, A5, A7 first,
as the rounds table says):
1. **A2, the dodge (bots):** the rule written at round 0, built as
   written. Careful and person: each frame on the ground (or in coyote
   time), an enemy bullet whose straight path meets his box, as it stands
   that frame, within 0.5 s is a thing to react to: jump, and hold it 0.3
   s (a full jump). In the air, nothing. The person bot reacts after 0.2–
   0.4 s from the shot's firing, drawn per bullet from a generator of its
   own (so its other reactions are untouched). Walker and sprayer: no
   dodge.
2. **A2, the jack's fan (game):** a jack that is up fires one fan of
   three slower shots (130 px/s), centred on its bearing to him and
   ±15° either side, instead of its aimed 170 px/s shots every 0.75 s.
   Slower and spread, so it can be read and jumped.
3. **A3, crossfire on two heights** (placements only, the §9 A3 spots),
   **A5, the shooting run off the ruler launch**, **A7, the mouse carrying
   a key**: built only if 1 and 2 are in and measured.

**Why these bands:** the dodge and the fan are for near-misses (§9.1:
none to speak of); the fan adds the jacks' shots at the careful bot. The
rest must not get worse. Measured alone too (a copy with one change taken
back), so a change that misses can be reverted alone.

| Measure (careful unless named) | R3 final, desktop / touch | Round 4 band (both cameras) | Final target |
|---|---|---|---|
| **Near-misses per shot that reached him, person** (pooled over six seeds) | 32/63 = 0.51 / 37/44 = 0.84 | **≥ 1.0** | ≥ 2 |
| **Shots the toys fire at the careful bot** | 4 / 3 | **≥ 4** | 12–25 |
| Where the person bot collapses | 2 sections; 45% / 50% | ≥ 2 sections, no 20-col window over 50% | ≥ 3, ≤ 40% |
| Sections the person bot is hurt in | 3–5 / 3–5 | ≥ 3 | ≥ 5 |
| Longest kill gap, spanning the climb; not | 11.3 / 11.2 s; 3.2 / 3.3 s | ≤ 11.3 / ≤ 11.2 s; ≤ 8 s | ≤ 10 s; ≤ 8 s |
| Kills in the first 30 s | 7 / 8 | ≥ 6 | ≥ 6 |
| Toy on camera | 55% / 64% | ≥ 55% | ≥ 65% |
| Fire held; person | 11–12% / 12%; 3–5% / 3–5% | ≥ 11%; ≥ 3% | ≥ 18%; ≥ 12% |
| Toys stopped by the sprayer | 5–7 / 5–7 of 16 | ≥ 5 | ≥ half |
| Decisions per 10 s; fewest | 5.7 / 5.7; 2 / 2 | ≥ 5; ≥ 2 | ≥ 4 |
| Careful bot's time | 44.1–44.2 / 42.3 s | 43–50 / 41–50 s | 45–52 s |
| Walker / sprayer / careful / person | 0/6, 6/6 collapse, 6/6, 6/6 | 0/6, ≥ 4/6 collapse, 6/6, 6/6 | the same |
| Music L1 share | 67–68% / 65% | 40–70% | 40–70% |
| Collapse to control, person | 0.42–1.10 s | ≤ 2 s | ≤ 2 s |
| `draw()` p95 | 0.8–0.9 ms | ≤ 1 ms | ≤ 1 ms |
| Person median rank | 40.6 C / 37.6 D | tracked (the accepted miss) | C |
| Places with two live toys on two heights at once (A3) | not counted yet | if A3 is built: ≥ 4 | ≥ 4 |

**Round 4, stopped mid-round (2026-12-16) on a question about the bands.**
Steps 1 and 2 were built and measured (figures in the report, round 4):
- **The dodge rule, as written, moves the bands by itself.** With the
  round 3 game and only the new bot rule (the fan taken back), the person
  bot collapses 73% in one 20-col window on desktop (band ≤ 50%; it jumps
  into col 267 ten times), its fire held falls to 2% on a seed (band ≥ 3%),
  and shots at the careful bot fall to 2 (band ≥ 4). These bands were
  written against R3 final as the old bots measured it, so **they can't
  judge a game change once the bots dodge**.
- **The jack's fan, measured against the dodging bots,** meets its own two
  bands (near-misses 1.08 / 1.00 a hit; shots at the careful bot 11 / 6),
  but HEAD misses careful fire held on desktop (10%, band ≥ 11%), person
  fire held (2%) and the collapse window (78% desktop).
- **Both are reverted** (the code is kept in `_tools/r4-a2-wip.patch`),
  nothing of round 4 is in the tree but these bands. **The question,
  for the coordinator to settle or take to Fahad:** may round 4's bands be
  re-written against R3 final measured *with* the dodging bots, as a
  logged decision (the bot rule was written at round 0 and is unchanged;
  only the baseline it is measured from moves)? Or is the dodge rule itself
  to be changed (a logged decision too), for example "jump only when the
  shot will arrive within the jump's window" rather than "within 0.5 s"?

**Method decision (2026-12-16, the coordinator, with round 3's reviewer;
no final target is loosened, so it doesn't need Fahad): the dodge rule is
changed once, then the baseline is re-measured.** Logged before anything
is re-measured:
1. **The rule, as changed:** careful and person, on the ground (or in
   coyote time): a shot that would meet his box within the next second if
   he went on as he is (his current run or stand) is a threat. He jumps
   only if a full jump started on this frame, carried on his current run
   (simulated frame by frame from `JUMP` and `GRAV` against the shot's own
   speed and height), keeps his box clear of that shot until it has
   passed, the landing included. No fixed time window, so the rule holds
   for the soldiers' 240 px/s, the jack's 170, the fan's 130 and the
   burst's high-low pair. The person bot acts only 0.2–0.4 s after each
   shot is fired (its own generator, drawn per shot). In the air, nothing.
   While the dodge lasts (0.3 s of jump held) he keeps the run and the
   fire key he had on the frame it began. Walker and sprayer: no dodge.
2. **A dodge that would land in a hole or on a pin is declined,** and he
   takes the hit. The scorecard counts declined dodges by column (person),
   a tracked measure. If one place tops the count (col 267 is the
   suspect), that is a design finding for the layout rework or a later
   round, not something to tune away.
3. **The rule is frozen after this one change.** If the re-measure looks
   bad, the answer is the game, not the rule.
4. **Before the new baseline is used,** the round explains the odd moves
   of the first rule (shots at the careful bot down to 2, person fire held
   down to 2%) and fixes any side effect in the bot; the walker and the
   sprayer don't dodge, so their round 3 figures must come out identical.
5. **Both baselines are kept** in the bands table (R3 final as the old
   bots measured it, and as the fixed bots measure it), and the fan is
   measured alone.

**Scope, changed (2026-12-16):** round 4 is now the dodge rule and the
jack's fan only. **A3 (crossfire), A5 (the ruler-launch shooting run) and
A7 (the mouse carrying a key) are deferred to the layout rework** (Fahad
chose layout C; `LAYOUT-PROPOSAL.md`, `REVIEW-LAYOUT-C.md` and the rework
plan put them in its round 6, because their spots move with the layout).
Deferred, not dropped. Round 4's bands are re-written below against R3
final as the fixed bots measure it, and the table above is superseded
for every measure the dodge moves.

**The re-measure, and why the first rule moved things (2026-12-16).**
Scorecard in fresh copies, both cameras:
- **The walker and the sprayer** come out identical, run for run (time to
  the millisecond, kills, collapses, score, shots at them), with the old
  bots and the fixed ones. The fixed rule touches nothing it shouldn't.
- **Person fire held, 2% under the first rule, was a side effect:** in
  the air the careful policy's own branch lets go of fire and runs right,
  so every dodge dropped the fire key and ran him forward. The fixed rule
  keeps the keys he had: person fire held 3–4% / 3–5% again.
- **Shots at the careful bot, 4 → 2, is not a side effect:** traced on
  seed 1, the careful bot jumps the shelf jack's shot at col 218; that
  moves its timing so it stops the squad soldier at col 242 before his
  wind-up ends, and his burst (two of the four shots) is never fired.
- **The collapse window, 45% → 74% on desktop, is the dodge working, and
  a design finding:** the person bot now jumps the squad's shots, so three
  of its six collapses at col 244 become collapses at col 267 (the toy
  box's first guard), eight in all there. ~~No dodge was declined
  anywhere, so 267 is not about landing; it is the next wall after the
  squad.~~ **Corrected by round 4's review (S2, S3):** the careful bot
  declines a dodge at col 262 on every seed (the scorecard showed only the
  person's), and every collapse at col 267 is a fall into the hole at
  cols 265-267, from an old bot habit (below), not the toy box's guard.

**Round 4's bands, re-written against R3 final as the fixed bots measure
it** (by the same principles as the first table: the two A2 measures get
a step toward their targets, everything else no worse). *Written after
the fan's first figures were on screen: the fan was run in the same batch
as the re-baseline, so I saw them; the bands follow the first table's
principles mechanically, not the fan.*

| Measure | R3 final, old bots | R3 final, fixed bots (desktop / touch) | Round 4 band |
|---|---|---|---|
| Near-misses per hit, person (pooled) | 0.51 / 0.84 | 41/44 = 0.93 / 31/44 = 0.70 | ≥ 1.0 |
| Shots at the careful bot | 4 / 3 | 2 / 3 | ≥ 4 |
| Most person collapses in 20 cols; sections | 45% / 50%; 2 | 74% / 59%; 2 | ≤ 74% / ≤ 59% (no worse); ≥ 2 |
| Fire held, careful; person | 11–12% / 12%; 3–5% | 13% / 13%; 3–4% / 3–5% | ≥ 11%; ≥ 3% |
| Sections the person is hurt in | 3–5 | 3–5 | ≥ 3 |
| Careful time | 44.1 / 42.3 s | 43.8 / 42.6 s | 43–50 / 41–50 s |
| Decisions per 10 s; fewest | 5.7; 2 | 5.2 / 5.6; 2 | ≥ 5; ≥ 2 |
| Kill gaps; first 30 s; toy on camera; sprayer's toys; the four bots; L1 share; collapse to control | as before | unchanged but for the touch gap off the climb 2.8 s | as in the first table |
| Dodges, careful; person (tracked) | 0 | 2 / 3; 0–3 | tracked |
| Declined dodges by column (tracked) | — | none | tracked |

**Round 4, as built (2026-12-16):**
- **Kept: the dodge rule** (the bots), as changed once and now frozen.
- **Reverted, by the band rule: the jack's fan.** Measured against the
  fixed bots it missed three bands: near-misses on touch 0.84 a hit
  (≥ 1.0), the collapse window on desktop 75% (≤ 74%), person fire held
  2% on a desktop seed (≥ 3%); and the person bot's desktop collapses went
  from 23 to 40, 22 of them at cols 275–282 under the bookcase jack.
  It met shots at the careful bot (11 / 6) and near-misses on desktop
  (1.07). The code is in `_tools/r4-a2-wip.patch` (its game.js half).
- **A3, A5 and A7: deferred to the layout rework** (its round 6), as
  above.
- Figures, the trace and the checks: `EXCITEMENT-REPORT.md`, round 4.

**Round 4's review, and round 4 final (2026-12-16).** `REVIEW-EX-R4.md`:
no blockers, four should-fixes; outcomes in the report. Two are bot
fixes, logged here as decisions (the coordinator's calls):
- **S1, the code made to match the frozen rule, not a rule change:** the
  rule says "a full jump ... keeps his box clear"; the code flew a smooth
  arc through ceilings, so under the bookcase it "dodged" by rising 0 and
  24 px. Now a jump whose head meets a solid tile on the way up isn't a
  dodge, and the arc is the game's own, stepped at 1/60 s (58 px at the
  top, not 61.6; N2).
- **S2, a bot bug fixed (logged):** landing with a jump buffered from the
  air, the careful policy let go of jump, so the game fired the buffered
  jump and cut it to a 6 px hop; a gap met mid-hop then got no jump. Now,
  with a gap ahead, the careful and person bots hold a buffered jump for
  0.25 s from the landing. (Held on every buffered landing, it stranded
  the careful bot in the second duct, so it is held only with a gap
  ahead.) Walker and sprayer untouched: their runs are identical.

**Round 4 final, the bots as fixed** (scorecard, fresh copies), beside the
earlier baselines. With the S2 fix off, the same tree measures as in the
"fixed bots" column again but for the ceiling fix's small shifts, kept
for the record:

| Measure | R3 final, old bots | R3 final, first fixed bots | S2 fix off (S1 on) | **Round 4 final** |
|---|---|---|---|---|
| Person collapses (count) | 20 / 20 | 23 / 17 | 23 / 17 | **10 / 14** |
| Most in 20 cols; sections | 45% / 50%; 2 | 74% / 59%; 2 | 74% / 59%; 2 | **40% / 50%; 2** |
| At col 267 | 2 / 3 | 8 / 3 | 8 / 3 | **0 / 1** |
| Near-misses per hit, person | 0.51 / 0.84 | 0.93 / 0.70 | 0.91 / 0.74 | 0.87 / 0.71 |
| Shots at the careful bot | 4 / 3 | 2 / 3 | 2 / 3 | 2 / 3 |
| Fire held, careful; person | 11–12%, 3–5% / 12%, 3–5% | 13%, 3–4% / 13%, 3–5% | 13%, 3–4% / 13%, 3–5% | 14%, 3–5% / 12%, 3–5% |
| Person median | 40.6 C / 37.6 D | 31.1 D / 49.8 C | 31.1 D / 48.5 C | **60.0 C / 51.0 C** |
| Dodges, careful; person | 0 | 2 / 3; 0–3 | 2 / 3; 0–2 / 0–1 | 2 / 3; 0–2 / 0–1 |
| Declined dodges, careful; person | — | 262 ×6; none (both) | 262 ×6; none | 262 ×6; none |

Everything else holds as before (kill gaps 11.2 / 11.2 and 3.1 / 2.6 s,
first 30 s 7 / 8, toy on camera 57% / 65%, the sprayer's toys 5–7, the
four bots' clears, decisions 5.2 / 5.6, the L1 share 67–68%, collapse to
control ≤ 1.1 s, careful time 44.4 / 43.0 s).

**Col 267, now:** with a person who jumps a pit properly, no desktop run
and one touch run falls there. The real design finding left for the
layout rework is the **careful bot's declined dodge at col 262** (its
jump would land in the hole), and the squad (244/245) and the bookcase
(278–284) as before.

**The bands, settled (N4):** one rule, written per measure. The two A2
measures step toward their targets (near-misses ≥ 1.0, shots ≥ 4); every
other measure is **no worse than the baseline**, careful fire held
included (≥ 13%, the fixed bots' figure), as the collapse window is; the
person collapse count is tracked beside its ratio. The fan was judged
against the first fixed-bots column and reverted; it is not re-measured
here (round 4 final has no game change), and its code is kept in the
report, round 4, so it survives (N5). Round 4 final is the tree the layout
rework re-measures from.
