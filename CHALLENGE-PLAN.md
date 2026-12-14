# Toy Soldiers — the challenge plan

*Written 2026-12-10, after the first independent game-design review
(`REVIEW-GAME-DESIGN-1.md`). Nothing here is built. Section 5 lists the
decisions that are Fahad's. Nothing starts until he has answered them.*

---

## 1. The problem, in measured numbers

The review's verdict was "a beautifully made toy, not yet a game", and the
numbers behind it check out against the code at `8627b79`:

| What | Value | Where |
|---|---|---|
| Enemies see and fire within | 200 px | `FIRE_RANGE`, `game.js:95` |
| The hero's auto-aim reaches | 340 px | `game.js:430` |
| Rusty soldier's bullet | 165 px/s, so ~1.2 s to cross his own range | `game.js:850` |
| A respawn sets wind to | 100, clears enemy bullets, restarts the 1.5 s grace | `respawn()`, `game.js:546` |
| Checkpoints | 5 in 140 columns; the builder demands one before every gap | `build-level.js` |
| Spread gun lasts | 10 s, from col 41 to about col 95 | `game.js:993` |
| A run without one shot (the reviewer's measurement) | cleared in 14.15 s, 0 collapses | review, run 3 |

So the game cannot be lost and does not need the gun. Collapsing heals you, a
checkpoint is a refill station, and the hero outranges every enemy by 140 px.
The level asks one question four times, because the builder's rules exclude
every harder beat.

Most of the remedy was already planned. Phase 5 in `QUALITY-PLAN.md` lists
hit-stagger (decided *yes, behind a toggle*), a difficulty curve, the open
question about the wound-up soldier, and score and rank (decided *yes*).
This plan pulls that work forward, adds what the review measured, and puts it
in an order where each step can be judged before the next.

## 2. The principle

**First make it losable, then make it interesting, then make it long.** A
longer level that cannot be lost is 28 seconds of walking instead of 14.
Every stage below changes as little as it can and ends at a gate.

## 3. How "harder" gets measured without lying

The project's two rules apply here as much as anywhere. **A bot is a region
standing in for a player.** A bot that clears the level does not mean a
person enjoys it. So bots are used only to set a floor and a ceiling, never as
the verdict:

- **The walker** holds right and jumps gaps and tacks, and never fires. It
  must **not** clear the level. Today it clears in 14 s.
- **The sprayer** holds right and holds fire. It must take real damage, and
  must collapse at least once on most seeds. Today no enemy bullet touches it.
- **The careful bot** stops, shoots each telegraph, and waits out a jack's
  open phase. It must clear on every seed, or the level is unfair rather than
  hard.

Every bot asserts its own preconditions in its detail line: that it reached
each section, how many enemies saw it, and how many shots were fired at it.
A walker that "fails" because it got stuck on a shelf proves nothing, and
must say so instead of passing.

**The verdict is Fahad's hands**, at each gate, on a laptop and on a phone.

## 4. The stages

### Stage A — Make it losable *(numbers only; no new art, no layout change)*

1. **Close the range gap.** Cap the hero's auto-aim near the enemies' range,
   and lift the enemies' range only as far as the visible screen allows: a toy
   must never fire from off screen. Starting point: auto-aim 260 px, enemy sight
   240 px, tuned by playing. `RUN = 190` is not touched.
2. **Make the rusty soldier's shot matter.** Bullet speed 165 → about
   240 px/s, keeping the 21-tick wind-up exactly as it is. The telegraph is what
   makes a faster shot fair.
3. **A collapse costs.** Respawn at the wind you had when you touched the
   checkpoint, not at 100, and a fall stops being a refill.
4. **Grace ends once you fire.** It exists so a new player can find the
   buttons, and a player who is firing has found them.
5. **Hit-stagger**, as decided on 7 December: being hit costs about half a
   second of control, behind a toggle so both versions can be played back to
   back.

**Gate A:** the walker fails, the sprayer is hurt, the careful bot clears,
and the 256 existing checks still pass, with any check that encodes an old
number updated *and saying why*. Then Fahad plays both toggle settings.

**Stage A, built 2026-12-10. Gate A passed 2026-12-10: Fahad played both
settings and kept stagger on.** It stays the default; T and `?stagger=0`
stay in as the off switch. What landed, against
the list above:

| | planned | built | why it moved |
|---|---|---|---|
| 1 | aim 260, sight 240 | **aim 260, sight 230** | at 240 the first soldier's patrol (237px from the spawn, centre to centre) shot a player standing at the start once grace ran out |
| 2 | bullet 165 → ~240 | **240**, wind-up untouched | |
| — | decision 4 | **he fires along the bearing he had when the wind started**, and faces it | Fahad's decision 4 had no stage; it belongs with a faster shot |
| — | (found) | **a soldier whose wind ends off screen does not fire** | three soldiers fired from behind the left edge (281-301px) after the hero ran on through their tell |
| 3 | respawn at checkpoint wind | as planned | |
| 4 | grace ends on firing | as planned | |
| 5 | stagger ~0.5s, toggle | **0.5s; T on a keyboard, `?stagger=0` in the address** | |

`test-challenge.js` (10 checks) holds the bots and each rule directly. On six
seeds, against the game before stage A and after it:

| bot | before | after (stagger on) |
|---|---|---|
| walker (never fires) | cleared 14.2s, 0 collapses, 5-6 shots at it | 19.3s, **2 collapses**, 6-8 shots at it |
| sprayer (holds fire, runs) | 14.5s, 0 collapses, 50 wind lost, 1 shot at it | 15.5s, 0 collapses, 50 lost to toys, 2 shots at it |
| careful (stops and shoots) | 16.1s, 0 collapses | 17.0-17.4s, 0 collapses |

What the numbers say, plainly:
- **The walker's collapses all come from stagger.** With stagger off it
  collapses 0 times (seeds 1-3, 42.2s against 57.8s). The ranges, the
  bullet and the respawn rule move no bot past a bar on their own; each
  has its own direct check instead.
- **Stage A does not touch the sprayer.** Holding fire still stops nearly
  every toy before it shoots, with aim at 240 as much as at 260. The plan's
  "collapses on most seeds" bar is not met and is not claimed; the check
  asks only that the toys hurt it. That bar moves to gate B, which is the
  stage built for it (the spring).
- Found on the way and fixed: the spawn put his feet 14px into the floor,
  and holding right on the first frame shoved him 20px back; the "stuck"
  reminder ran at half speed because of the onGround flicker, and its old
  check only passed because a mouse kept knocking him down at that wall.

Every new check was proven red against a deliberate break (8 breaks). All
274 checks pass. What none of this says is whether stagger is fun or
cruel. That is the toggle, and Fahad's: he kept it on.

### Stage B — Give the gun one decision

Today holding fire is always right, yet the clear screen grades accuracy.
Pick **one** mechanic, not several:

- **Recommended: a spring in the gun.** About eight shots, then it has to
  rewind, and it rewinds only while you are not firing, with a visible
  ratchet on the hero's key. This is clockwork, which nothing else in the game
  is allowed to forget. It costs the sprayer, rewards picking moments, and
  needs one small HUD element and one ratchet sound (`Audio2.ratchet` exists).
- Alternative: a charged shot on release, which would pay off on the 3-hp jack.
- Alternative: the jack's lid takes damage only from the front.

Two more changes go with it:
- **The spread gun lasts until you are hit**, not for 10 seconds, so keeping
  the rescue toy's reward is a skill.
- **Accuracy counts only shots fired with a target in range.** Otherwise it
  is dropped from the clear screen.

**Gate B:** the sprayer does measurably worse than the careful bot on the
same seeds, and Fahad plays it.

**Stage B, built 2026-12-10. Gate B passed 2026-12-10:** Fahad played it and said the 2.4s rewind feels right. What landed:

| | planned | built | why it moved |
|---|---|---|---|
| spring | about 8 shots, rewinds only while not firing | **8 shots; one comes back every 0.3s while fire is up, so empty to full in 2.4s** | the speed was tuned by the bots, below |
| ratchet | visible on the hero's key | **a five-pixel pale brass glint on the key, on each click**, placed by the key mark every pose already records | |
| HUD | one small element | **eight brass pips beside the wind bar** | |
| sound | one ratchet sound | **`Sfx.rewind`, one click per shot back; `Sfx.dry`, once per pull on an empty gun** | a trigger that does nothing in silence reads as a broken button |
| — | (added) | **"LET GO OF FIRE TO REWIND", once per run**, after holding an empty trigger for 0.6s | without it the spring is a rule the game never states. This is a little of stage D's teaching, brought forward |
| — | (added) | **a collapse comes back with a full spring** | the wind is what a collapse costs; an empty gun at the checkpoint would charge twice |
| spread | lasts until you are hit | as planned; any hit, a tack included | |
| accuracy | count only shots fired with a target in range | as planned, and **a spread shot counts once** however many pellets land. With no aimed shot the figure is left off | the old figure counted each pellet as a hit and each trigger pull as a shot, so with the spread gun it could go over 100% |

The rewind speed, measured on seeds 1-3 (wind lost to toys, sprayer against
careful bot):

| one shot back every | sprayer | careful |
|---|---|---|
| 0.1s | same as stage A | same as stage A |
| 0.25s | 75 a seed | 50 |
| **0.3s** | **100 a seed** | **50** |
| 0.4s | 100 a seed, with a slower refill | 50 |

0.3s is the fastest rewind at which the sprayer loses twice what the careful
bot does. On six seeds, before stage B and after it:

| bot | after stage A | after stage B |
|---|---|---|
| walker (never fires) | 19.3s, 2 collapses | unchanged |
| sprayer (holds fire, lets go when empty) | 15.5s, 0 collapses, 50 lost to toys, 9 toys stopped | 16.1s, 0 collapses, **100 lost to toys**, 6 toys stopped, ran dry 5 times |
| careful (stops and shoots) | 17.0-17.4s, 0 collapses, 50 lost (75 on seed 5) | unchanged |

What the numbers say, plainly:
- **Gate B's bar is met in wind, every seed:** the sprayer loses 100 to the
  toys, the careful bot 50 (75 once), and the careful bot pays nothing for
  the spring. Holding fire is no longer always right.
- **The sprayer still never collapses, and no spring tried made it.** 4, 6
  and 8 shots, a click every 0.1 to 0.4s: none collapsed it. At 4 shots the
  careful bot collapsed (3 times over seeds 1-3) before the sprayer did. The
  reason is the level, not the gun: every toy comes alone and dies in two or
  three shots, so a gun that is loaded most of the time is enough. Stage A
  moved this bar to gate B. It moves again, and this time to the stage that
  changes the level, stage C, whose set pieces are pairs of toys.
- **Five old checks encoded the endless gun and were changed, each saying
  why:** the two jack checks that measure it under sustained fire, and the
  recoil check, now keep the spring loaded, because they measure the jack and
  the recoil, not the gun. The playthrough bot lets go when the gun is empty,
  the habit the hint asks for. "Collapsing does not take the spread gun away"
  is now "it outlasts its old ten seconds, and a hit takes it".

Six new checks (four on the spring, one on accuracy, one for gate B). Each
was shown to fail against a deliberate break, 11 breaks in all; among them,
putting the rewind back to 0.1s turns gate B's check red. All 280 checks
pass. What no check can say is whether 2.4 seconds of rewind feels like
clockwork or like a chore. That is Fahad's: it feels right.

### Stage C — Rebuild the level as a curve

1. **One idea at a time**, as phase 5 already says: a lone rusty soldier,
   then a gap, then a soldier across a gap, then the mouse, then the jack. Then
   the ideas in pairs.
2. **A "hard beat" allowance in `build-level.js`.** The builder's rules are
   right for the *floor* of the curve and stay as the safety net. A beat may
   break one rule only where it is listed by name, with the reason. Examples:
   a 3-tile gap a jack fires across, and a mouse's charge along a shelf you
   have to be on. The `--check` still fails on any break that is not listed.
3. **Set pieces built from the three existing toys.** A jack on a shelf over
   a mouse's runway. A rusty soldier across a gap, so you jump into his line.
   **A last encounter at the toy box:** the exit is earned, not walked into.
4. **The first tack moves to after the first enemy.** Today it costs a
   quarter of your wind in the first half second, before you have learned
   anything.
5. **Fewer checkpoints.** Two or three, placed before the hard beats rather
   than before every gap. The builder's "one before each gap" rule changes
   with them.
6. **Readability of the warnings.** The shut jack is 1.6–2.1 : 1 against the
   wall, measured by the reviewer, so his warning is the thing you cannot see.
   Give the box a lighter lid edge, to at least 3 : 1. Give the rusty
   soldier's wind-up one change you can read from across the screen. These
   touch phase-3 drawings, which is why they are listed in section 5.

**Gate C:** the bots pass again on the new layout. There is a check for the
curve itself: no two consecutive sections introduce two new ideas at once.
Then an independent design review, round 2, in the pattern of
`REVIEW-GAME-DESIGN-1.md`, and Fahad's play.

**Stage C, built 2026-12-10. Gate C passed 2026-12-10:** the design review is
`REVIEW-GAME-DESIGN-2.md`, its findings are fixed (below), and Fahad watched
the fixed level played and said it is fine. His note for what comes next is
at the end of this section.
What landed:

| | planned | built | why it moved |
|---|---|---|---|
| 1 | one idea at a time, then pairs | **220 columns in 12 sections.** Alone: a soldier, a gap, a tack, the mouse, the shelves (with the rescue toy), the jack. Then pairs: a soldier across a gap, a jack over the mouse's runway, two soldiers, a gap the jack fires across | length came from the sections, not a target: it landed at the plan's "about one and a half times" |
| 2 | a hard-beat allowance | **`HARD_BEATS` in `build-level.js`**: a listed rule at a listed column, with a reason. An unlisted break fails, and so does a listing that breaks nothing. The list is empty: no beat needed one | proven with seven deliberate breaks of the builder (below) |
| 3 | set pieces; a last encounter at the toy box | the pairs above, and **the toy box stays shut until its guards are stopped**: a soldier, a mouse, and a jack under a low bookcase that cannot be jumped | "earned, not walked into" needed a rule, and this is the smallest one |
| 4 | first tack after the first enemy | as planned, and the builder now fails a level that does otherwise | |
| 5 | two or three checkpoints | **three**, each within 25 tiles before every paired section; no stretch longer than 70 tiles | |
| 6 | readability: the shut jack, the soldier's tell | **a brass rim on the jack's lid** (the dead jack's too); **the soldier's barrel goes bright tin for the whole wind-up** | measured on the game's own wall, below |
| — | (Fahad, 2026-12-10) | **the gun aims itself only while he stands still**; running, it fires straight. G on a keyboard, `?aim=free` in the address | see "what the first layout showed" |
| — | (found) | **a hit no longer knocks him into a wall** | the knock-back was a raw 6px shove; against the back wall the collision code then lifted him onto the top of it |

**What the first layout showed.** On the new level, before planted aim, both
firing bots cleared without losing any wind. They kill every toy before its
tell finishes, because the gun aims itself at 260px and fires as soon as a toy
is in range. No bullet ever hit a firing bot, on this level or the old one:
every hit the old level landed on the sprayer was a body hit, from landing
on a toy while jumping it. Then every toy change was tried on the new
layout, on seeds 1-3:

| change | sprayer | careful bot |
|---|---|---|
| none | clears, 0 lost | clears, 0 lost |
| toys see 260px | clears, 0 lost | 4 collapses, 325 lost |
| soldier 3hp | clears, 0 lost | 4 collapses, 400 lost |
| toys aim ahead of a runner | clears, 0 lost | clears, 0 lost |
| all three | clears, 0 lost | 4 collapses, 375 lost |
| **aim only when standing** | **100 lost, held at the box*** | **clears, 0 lost** |

Every toy change hurt only the bot that stopped to aim, which is backwards.
Planted aim was the one change that flipped it. Fahad chose it.

\* "Held at the box" was the wall bug below, not the level. After the fix, the
same bot collapses once and gets out.

**The bots after stage C, six seeds:**

| bot | after stage B (old level) | after stage C |
|---|---|---|
| walker (never fires) | 19.3s, 2 collapses | **does not get out**: cornered by the guards at the toy box, 12-13 collapses in 120s |
| sprayer (holds fire, lets go when empty) | 16.1s, 0 collapses, 100 lost | 36.8s, **1 collapse every seed**, 175 lost, ran dry 10 times |
| careful (stops and shoots) | ~17s, 0 collapses, 50 lost | 25.2s, 0 collapses, **0 lost, never shot at** |

The plan's sprayer bar, "collapse at least once on most seeds", is met on
all six, at the third stage that has carried it. The sprayer does get out:
a hit staggers it, and while it stands the gun aims itself and stops the
guards. With `aim=free` (seeds 1-3) it clears in 22.7s with no collapses.

What the numbers say, plainly:
- **The careful bot is never shot at.** It is a bot with perfect information,
  stopping for exactly the toys the gun can hit, so this is a floor, not a
  measure of how hard a person finds it. Gate C's review and Fahad's hands
  say whether it is too easy for someone who plays well.
- **A collapse can spiral.** A crude bot that stops to shoot but never dodges
  touched a checkpoint on 25 wind on two of eight seeds, and from then on came
  back on 25 every time: one hit from collapsing again. That is stage A's rule
  ("back on the wind you had at the flag") meeting stage C's three flags.
  Nothing was changed for it; it is for gate C.
- **Someone who never fires is never let out.** There is no game over, so the
  walker loops at the shut toy box. The game says "THE TOY BOX IS GUARDED"
  once.
- A first version of this write-up said the sprayer "cannot open the toy box".
  That was a bug, not the level: knocked into the back wall, it was lifted
  onto the top and stood there. It is fixed and has its own check.

**Readability, measured against both wallpaper stripes on the game's own
frame** (pixels at 3 : 1 or better against the lighter and the darker):
- the shut jack's lid: **19 pixels**. It had none; its best pixel was 1.91 : 1,
  which matches the review's 1.6-2.1.
- the rusty soldier: **31-33 pixels in every wind frame**, against 16 in any
  march or stand frame. Before, winding added none.

**Checks changed, each saying why:** eighteen older checks assumed the
old layout's positions (a soldier on a shelf, the first key on the floor, a
wall at col 42, the first jack's height, open floor for two seconds of
running). The playthrough bot now stops to shoot and turns for a toy behind
it, because the gun no longer aims on the run. "Finish it without dying" is
retired: the crude bot collapses two to four times, which is the level
working, and the careful bot is the fair bar. The stagger toggle's bot check
was replaced by one for the aim toggle: with the toy box guarded, the walker
ends cornered either way, and which loop it ends in is timing.

**One check was wrong, and stage C exposed it.** The corpse-visibility check
drew every *living* toy into the background it measured each corpse against,
the corpse's own toy included. It measured from one camera, though the
wallpaper scrolls under a lying body. And it counted every pixel more than
three in from a body's edge as not separating. The rim on the jack's lid
made two jack corpses "vanish" against their own living lids. Fixed on all
three counts: the twelve corpses now read 60-87%, and a soldier repainted in
the wallpaper's own colour still fails at 0-41%.

Builder: `node build-level.js --curve` prints each section's ideas. Breaks
that fail it: two new ideas in one section, the first tack before the first
toy, four checkpoints, a pair with no flag before it, an unlisted rule break,
a stale listing. A listed break passes its own rule, and the route-to-the-exit
check still holds. (The old level had been failing the builder's spawn rule
since stage A widened the toys' sight. Nothing ran the builder.)

Every new game check was shown to fail against its own deliberate break (7
game breaks, 7 builder breaks). All 284 checks pass. Gate C is the
independent design review, round 2, and Fahad's play, on a laptop and a
phone, both aim settings.

**Review 2's findings, fixed 2026-12-10** (`REVIEW-GAME-DESIGN-2.md`; Fahad:
"Fix the findings"). Each fix, and what measured it:

| finding | fix | measured |
|---|---|---|
| 1. checkpoint spiral | a flag stores at least 50 wind; flag 3's key moved onto the soldiers' wall, *before* the flag; builder rule: no floor key within three tiles past a one-tile block | flag touched on 25 brings you back on 50; both careful bots take that key in 12 of 12 runs (before: 0) |
| 2. the silent last guard | inside the arena the guards see you at any distance; a guarded box resets the "stuck" timer, so it never says "HOLD ▲ TO JUMP" | the bookcase jack, 335px behind the hero at the box, opens after 1.6s; in 14s the only thing said is "THE TOY BOX IS GUARDED" |
| 3. pairs shot from the flag | the flags moved to cols 55, 121 and 168, each more than the gun's reach (14 tiles) short of the pair it guards, and a builder rule now enforces it. A mouse on the near lip of the jack's gap, walled off from flag 3. A wall at col 136 keeps the runway mouse under its jack, and one at col 188 starts the guards' arena | builder passes; the lip mouse is the one listed hard beat (`flag-in-range` at col 176, with its reason) |
| 4. phone pads over the target | on touch the camera holds the hero at 30% of the screen, not 50% | running right, a toy at the gun's full reach lands at canvas x 394 on touch (522 on a desktop); review 2 measured the fire pad from 494 |
| 5. readability | brass corners on the jack's box; the bookcase is a new tile, `B`, drawn as book spines | the shut jack: 19 lid pixels and 32 in all at 3 : 1 against both wall stripes |
| 6. stagger | kept on, as the review advised | |
| 7. what the tests measure | the range probe moved to the longest open floor (34 tiles); a second careful bot, `person`, reacts in 0.2-0.4s from its own seeded generator and is the fair bar | gun 255px, sight 225px, measured on open floor; the person bot gives 5 different runs from 6 seeds |

**The bots after the fixes, six seeds:**

| bot | collapses | wind lost to toys | time | toys stopped |
|---|---|---|---|---|
| walker | 10 in 120s, does not get out | 1050-1100 | - | 0 |
| sprayer | 1-2 on every seed | 125-250 | 36-45s | 6-7 |
| careful, instant | 0 (1 on seed 6) | 50-75 | 30-32s | 12 |
| person, 0.2-0.4s | 3-4 | 225-325 | 41-56s | 5-6 |

What the numbers say, plainly:
- **The bot reacting at human speed does worse than the sprayer.** It clears
  every seed, so the fair bar holds. But it collapses three or four times, and
  stops only half the toys: while it reacts it runs on without firing, then
  stops in a toy's line, or past it. Its collapses come at the end, where the
  jack by the gap shoots it from behind as it goes on, and the guards now see
  you anywhere in the arena. Turning round for toys it had passed made it
  worse, 6-8 collapses, so that was taken out again. Whether a person plays
  like this bot is a question only Fahad's hands can answer. The test bot that
  plays the gun perfectly does far better than the sprayer.
- **A fix the measurement then made unnecessary.** Keys were given a taller
  trigger after the key on the block was taken in only 7 of 12 runs. Once the
  key moved before the flag, breaking that trigger left every check green, so
  it was reverted. No change stays that no check can see.
- **The layout found one trap on the way.** A one-tile wall six tiles before
  the jack's gap sent the careful bot into the gap 97 times. The builder's
  raised-ground rule exists for exactly that, and I had listed it away as a
  hard beat. The wall moved; flag 3 now sits in a two-tile pocket between two
  walls.

Five deliberate game breaks and two builder breaks each failed their checks. A
sixth game break stayed green, and that is the trigger that was reverted. 289
checks pass.

**Found while Fahad watched, and fixed.** The level ran under the title
screen. Its clock counted every second the title was up, so a run of about
30 seconds, started after three minutes on the title, cleared as "time
199.2s". The grace period before the first toy may shoot ran out there
too. Now nothing updates until the title is dismissed, and a check drives two
real frames each way. With the fix removed that check fails. 290 checks pass.

**Fahad's verdict on the stage, 2026-12-10:** "I think it's fine, just the
overall quality needs to improve, it seems we are just moving while the
background is changing." The challenge works. What it lacks is a world: the
hero crosses a striped wall and a floor, and nothing tells you you are in a
bedroom. That is `QUALITY-PLAN.md`'s phase 6 (the room, its furniture, its
parallax and its set pieces), and it is the next thing to look at, before
stage D.

### Stage D — Teach it and grade it

- The three controls on the splash, as keys on a keyboard and as the pad
  shapes on touch. The jump hint uses the same choice ("HOLD SPACE", not "▲",
  on a keyboard).
- A brass key at the left end of the wind bar. Picking up a key visibly winds
  the bar, with a ratchet tick.
- **Score and rank**, decided on 7 December: a letter grade from time, toys
  stopped out of the total, rescued and collapses. Stats written as "toys
  7/10" and "rescued 0/1", so a player can see what they missed.
- **Best time and best rank kept** in `localStorage`, the second reason to
  play twice.
- **Touch pads clear of the floor**, where the review measured them covering
  the action.

**Gate D:** Fahad plays it on a phone from cold, with no explanation.

**Stage D, part 1 (level-1 rounds, round 1; 2026-12-14).**
- **The controls in the device's words.** Every hint names the button under
  the player's hand: "HOLD SPACE TO JUMP" on a keyboard, "HOLD ▲ TO JUMP" on
  touch. The words follow whatever was pressed last, so a laptop with a touch
  screen gets the words of what it is being played with. The hint box is
  sized to its words.
- **The splash** lists the same three controls in the same words, as keys
  on a keyboard and as the pad faces on touch, and says "Press any key" or
  "Tap" to start.
- **The first shot is asked for.** Every other control had a hint for the
  moment it was needed, and firing had none. With a toy in range for 1.5 s
  and nothing fired yet, the game says which button fires. Once a shot is
  fired it is never said.
- **The pads are clear of the floor.** Each face now sits in the band under
  the floor line: the floor's own boards, and any letterbox. The button
  around it is a tall, invisible hit area (84 × 120 px), so a thumb that
  lands a little high still presses it. At 740 × 360 the faces' tops are at
  y 306, against a floor line at 300.
- **Pause.** Leaving the window or the tab pauses the game and lets go of
  every held button. Before, a key whose keyup went to another window stayed
  down for good. Coming back does not start it; a key or a tap does. P, Esc
  and a button beside the sound pause it by hand.
- **The chair's front leg** above the rung is now the desk's side
  (REVIEW-DESK-2, finding 2; Fahad's choice). The rung's far end is a flat
  green panel, not a leg drawn like the one he climbs.

Six checks in a new suite, `test-teach.js` (`runTeachTests`). Each was
broken on purpose, and each break failed its own check.

**Stage D, part 2 (level-1 rounds, round 2; 2026-12-14).**
- **The brass key on the wind bar.** A key puts his wind back at once. The
  bar climbs to it a notch at a time, 10 every 0.06 s, with the spring's
  click on each notch, and the brass key at the bar's end turns each time.
  A hit still takes the bar down at once.
- **The rank,** out of 100, from what the stats show:
  - toys stopped, out of all 13: 40;
  - rescued, out of 1: 10;
  - collapses: 25 with none, 6.25 less for each, none after four;
  - time: 25 at 45 s or quicker, none at 90 s.

  A is 85, B 70, C 40, below that D. Accuracy is shown but not ranked: the
  spring already costs a wasted shot, and ranking hits would teach holding
  fire back from toys you can only just see. The letters are set against
  the person bot, not the careful one, which plays perfectly. Its six runs
  score 36.9–51.8, median 45.2, a C. The careful bot's are all A (90.7–96.9).
  B was going to be 65, but the sprayer, which holds fire and runs, scored
  65.7. At 70 it is a C on every seed, so the rank doesn't pay for what
  stage C made cost.
- **Stats out of their totals**: "toys 7/13", "rescued 0/1".
- **Your best**, kept on this device (`localStorage`). The quickest clear
  and the best score are kept apart, so beating either one says so: "NEW
  BEST TIME", "NEW BEST RANK", or both. If storage is blocked, the run's
  result is still shown.
- **The clear screen as one beat.** It used to be one dimmed panel, all at
  once, on the frame he touched the box. Now, in order:
  - he hops over the rim into the open box as the sting plays, and pops up
    to the waist cheering;
  - the room dims and LEVEL CLEAR comes up;
  - the four stats, a line at a time, each with a click;
  - the rank lands, with the flag's chime;
  - the best is checked and kept;
  - last, a line on what comes next ("Level 1 of 1 – play again for a
    better rank: 2 toys left going", or, at an A, that the floor is cleared
    at its best) and the Play again button.

  Any key or tap skips to the end; R then plays again.

## 5. Decisions for Fahad

**Answered 2026-12-10: Fahad accepted all seven recommendations as written.**
The order is: round 1's sound-suite fixes (review §9: suite and wiring; the
voice changes wait for his listening pass), then stage A, then each stage after
its gate.

1. **Order.** Pause phase 4 after round 1's test fixes, do this, then
   do the music. *Recommended:* the music is best judged in a level where
   something is at stake, and round 1's fixes are small and fresh. Your
   listening pass on round 1 can happen at any point.
2. **Reopen level 1.** The layout and the builder's rules were settled. This
   plan changes both, but keeps it to one level and adds no new enemy types.
   *Recommended: yes.*
3. **Length.** *Recommended:* about one and a half times as long (≈210
   columns), using more of the three toys you already have. Twice as long is
   the review's suggestion, but the right length is the one the curve needs,
   so this is decided at stage C by playing, not here.
4. **The wound-up soldier** (open since phase 3). *Recommended:* he fires
   anyway, along the bearing he had when he started winding. Committing to the
   shot costs him accuracy, and stepping out of his line becomes a skill.
5. **The gun's one decision.** *Recommended:* the spring, with eight shots
   and then a rewind. The alternatives are in stage B.
6. **The spread gun lasts until you are hit.** *Recommended: yes.*
7. **Touch two phase-3 drawings** for readability: the shut jack's lid
   contrast and the rusty soldier's wind-up tell. *Recommended: yes, and only
   those two.*

## 6. What this plan does not do

- No new enemy types, no levels 2–7, and no change to `RUN`, the resolution,
  the hero's look or the pixel-art scale.
- No bedroom background. That is phase 6, and the review rated it moderate
  for identity and minor for play.
- It does not decide any number by argument. Every number above is a
  starting point for the gate that tests it.
