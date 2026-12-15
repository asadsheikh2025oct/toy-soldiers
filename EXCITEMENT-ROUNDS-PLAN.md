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

