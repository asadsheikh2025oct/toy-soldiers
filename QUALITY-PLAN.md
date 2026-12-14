# Toy Soldiers — plan to rework the quality

Written 18 November 2026, after Fahad played level 1 and said it needs a lot of
work on animation, gameplay and sound. He is right. This is the plan to fix it.

**Decisions taken 7 December 2026** (see section 5 for what each one was weighed
against):

| | |
|---|---|
| **Art direction** | Code-drawn still. **One character taken to a high bar first** — the tin soldier alone — for Fahad to approve or redirect before the style is applied to the other nine. |
| **Order** | **Soldier first**, then game feel, then the rest of the animation, then sound. Changed from the original "feel first" because a toy coming apart into tin and springs *is* character art, and drawing it before the style settles means drawing it twice. |
| **Hit-stagger** | **Yes**, and built behind a toggle so both versions can be played back to back and judged by feel. |
| **Score and rank** | **Yes** — accuracy, toys stopped, toys rescued, time and collapses, into a score and a letter rank. |
| **Scope** | **Hold at one level** until sound is done, then build the rest at that standard. |

---

## 1. Where it actually stands

Three build rounds went into mechanics, level tooling and tests. Almost none went
into how the game **feels**. The result is a game that is correct and lifeless.

| | What is there now | What is missing |
|---|---|---|
| **Soldier** | One run cycle: legs alternate, body bobs 1px | Idle, jump pose, falling pose, landing, shooting recoil, being hit, collapsing |
| **Enemies** | A 2-frame flash when hit | They **vanish instantly** when destroyed — no puff, no debris, no sound tail |
| **Shooting** | A yellow rectangle leaves the gun | No muzzle flash, no impact spark, no shell, no kick |
| **Impacts** | Screen shake when *you* are hit | Nothing when you hit *them*. The feedback is backwards |
| **Sound** | 4 single-oscillator blips | No music at all. No footsteps, landing, no level-clear sting |
| **Camera** | Locked to the player's centre | No look-ahead, no smoothing, no lead when running |
| **Background** | One stripe layer + skirting | No depth, no parallax, nothing in the room |
| **Gameplay** | Run, shoot, jump, 3 enemy types | The gun is near-free to ignore; no difficulty curve; the powerup is optional; nothing rewards skill |

The honest summary: **the skeleton is good and the flesh is missing.** Everything
below is the flesh. None of it needs the engine rewritten, which is the one piece
of good news — the three review rounds bought a foundation that can carry this.

---

## 2. The principle this plan follows

**Fix feel before adding content.** One level that feels superb teaches us the bar
for levels 2–7. Seven levels built at today's bar is seven levels to redo. So
nothing in this plan adds a second level until level 1 is something you would
show someone.

The order below is deliberately **highest return per hour first**, so if we stop
early, we stop having done the things that mattered most.

---

## 3. The phases

Same way we have worked all along: one phase, then you look at it, then the next.

### Phase 1 — The soldier (the art gate) — SIGNED OFF 2026-12-08
*Short, and nothing else gets touched. The point is to settle the look before
nine more characters and a drawer full of effects are drawn in it.*

**Closed by Fahad on 2026-12-08.** The look is settled: 38x44 pixels of
drawing in a 64x56 frame, `image-rendering: pixelated`, 54 colours on screen
out of a declared 70 on seven-step ramps, 70 poses in 12 clips, baked once
into an offscreen atlas. Six
independent reviews, the last of them with no blockers. The nine characters
of phase 3 are drawn to this standard, in this system, at this resolution.

- The tin soldier rebuilt as a proper set of poses: idle with the key turning,
  a 4-pose run cycle with weight in it, jump, fall, land, shoot with recoil,
  hurt, collapse.
- Poses drawn once into offscreen canvases and blitted, not redrawn with canvas
  calls every frame. (GrassHopper lesson: per-frame canvas work cost 5ms a frame.)
- Presented on a quiet screen — no enemies, no level — so the animation is what
  is being judged and nothing else.
- **Fahad approves or redirects before phase 2 starts.** If the style is wrong,
  this is the cheap moment to find out.

### Phase 2 — Game feel ("juice") — SIGNED OFF 2026-12-09
*The cheapest, most visible improvement available. Nothing here is a new system.*

- **Enemy deaths**: the toy comes apart — a puff of tin dust, a spring that pings
  loose, a cog or two, the body toppling and fading. This is the single biggest
  missing piece in the game.
- **Hit-stop**: freeze everything for ~3 frames on a kill. It is two lines and it
  is most of what makes shooting feel good.
- **Shake on kills**, not only on damage. Small, short, scaled to the hit.
- **Muzzle flash** at the gun, a **spark** where the bullet lands, a tiny **kick**
  pushing the soldier back a pixel or two as he fires.
- **Landing dust**, a puff when you hit the ground from height.
- **Camera look-ahead**: lead the player by ~60px in the direction they are
  running, eased, so you can see what you are running into.
- **Squash and stretch** on jump and landing.

*Why first:* it changes every second of play, needs no new art pipeline, and the
reviewer independently called enemy death effects "the single highest-value hour
of polish available".

**On squash and stretch, after three independent reviews.** The squash is in and
it works: `land1` is a real compression with graded dust and graded shake under
it, and all three reviewers called the landing the best-felt moment in the game.
The **stretch is not available at this resolution and the plan should stop
asking for one.** `land1` is 36x35 against `run1` at 41x39, nothing in the game
is ever taller than 41, and the plume is already on row 0 of a 64x56 frame:
there is no room in the frame to grow upward. The honest version of "stretch"
here is **narrower, not taller** - a `rise0` at the same 41 height and about 30
wide, arms in and legs together, held two or three ticks off the ground.

That drawing, and a second graded landing pose (`land0`), are **deferred to
phase 3**, where the pose system gets a round of its own and nine more
characters need the same treatment, so the cost is amortised across all of them.
The third review put it plainly and this plan agrees: a second baked pose makes
a good moment slightly better, and everything it would have displaced in round 4
made a bad moment stop being bad.

**Four things phase 2 leaves open on purpose.** The first two were found by
the fourth review and deliberately not built in round 5; the last two were
found by the fifth, which measured them and placed them in phase 3:

- **The player's own death has no escalation.** Losing your last 25 wind and
  losing a quarter of it produce exactly the same event: one hold, one shake,
  six pieces of dust. The collapse pose is good and the invulnerability flicker
  is a strong tell, but in feel terms the moment a run ends is a scratch. It is
  not on phase 2's named list, so it was not built here - but it is the obvious
  hole in the phase, and it is written down now rather than discovered in phase
  4 by somebody looking for a sound to put on it.
- **The mouse's and the soldier's standing drawings** are still `drawEnemy`'s
  ad-hoc ellipses, arcs and strokes - 57 and 75 colours against the hero's
  settled palette. Only the fallen and tipping drawings were brought to it.
  That is phase 3's job and the reason phase 3 exists; it is recorded here so
  nobody reads the flat corpses as a claim that the living toys match them.
- **The tipping drawings are thin.** The soldier's topple carries 155 ink
  against 369 standing, and the mouse's new pitch is the emptiest picture in
  the game. The silhouettes are right and the staircase reads at 3x - this is
  not a bug, it is a pose drawn to half the density of the one beside it, on
  toys phase 3 exists to redraw.
- **A third of the topple goes white.** The corpse's hit flash is
  highlights-only, as intended, but on the soldier the highlights are the top
  two rows of each of three stacked blocks - 52 pure-white pixels of 155, on
  frames the hit-stop exists precisely to let you look at. It reads as a
  struck toy rather than as markings, because the bands run diagonally rather
  than along the body, which is why it survived three reviews. It belongs with
  the pose work and not with a tuning pass: the number to change is one
  number, but what it is worth depends on a drawing that is about to be
  redrawn.

### Phase 3 — The rest of the animation
*The soldier's pose system from phase 1, applied to everything else. Right now
every other sprite is drawn with ad-hoc canvas calls inside one function, which
will not survive seven levels and four more enemy types.*

- **Soldier**: a cheer at the level end.
- **Rusty soldier**: march cycle, a wind-up before it fires, a stagger when hit.
- **Mouse**: a visible *tell* before it charges — it winds up, then goes.
- **Jack-in-the-box**: the lid judders before it opens.
- **The wound-down toy**: slumps, then springs up and salutes when wound.

*Why second:* it needs the pose system to exist first, and phase 1 will have
already told us which moments deserve frames.

**The death seam, opened by round 1 and owed by this phase.** Bringing the
rusty soldier's STANDING drawing onto the pose system left his dying one
behind: `drawTipping`, `drawFallen`, `TIN` and the colour `Fx.key` sheds are
still the ad-hoc palette, and the first review of this phase measured that the
two palettes now share **not one colour** - and that the corpse is the
*lighter* of the two (body luma 114.9 against the living 91.0, before round 2
darkened the living one further). So on the frame a toy dies it is replaced by
a brighter, differently-hued toy, and hit-stop holds that substitution still
for three frames.

This is not patched character by character, on purpose. The corpse drawings
need the same treatment the standing drawing just got, and they should get it
in the round that redraws the mouse and the jack, so all three deaths come out
of one idiom. Patching the rusty soldier's corpse alone would be the second
half of the seam rather than the end of it.

**Round 4 closed the mouse's half of it, and added the check.** Rewriting the
living mouse made its seam worse before it made it better: the new tin ramp
had nothing in common with the old corpse at all, so the two drawings shared
no colour by construction. Its `drawFallen`, `drawTipping` and death-particle
colours are now the living mouse's own five, scoped to its own blocks because
two of those hexes are shared with the jack's eyes and the rescue toy's key.
`test-mouse.js` reads the colours back off the real canvas and fails on any
colour in the fallen or tipping drawing that is not also in the living atlas,
so this half cannot reopen. **The rusty soldier's and the jack's halves are
still owed, and now they are the odd ones out rather than the rule.**

It also carries PASS5's reservation forward: 52 of the topple's 155 pixels go
pure white on every frozen frame, where the living toy's new baked hit frame
is about 10%. The number to copy already exists; it is the old drawing that
has not been brought to it.

**What round 4 found in the engine rather than in a character.** A countdown
that decrements by `dt` never reaches zero: subtracting 1/60 from 0.3 eighteen
times leaves about 6e-17, which is still greater than zero. Every unguarded
enemy timer therefore ran one tick longer than the number written beside it,
so the rusty soldier's twenty-one-tick telegraph was a twenty-two-tick
telegraph for its whole life. Phase 2 found this same tail twice - in
`Fx.held` and in the corpse tilt - and guarded both; nobody carried the guard
to the enemy timers. Three independent reviews did not catch it either,
because `test-rusty.js` asserts that the wind clip's length equals `WIND` and
both of those are the DECLARED 21. The checks that matter measure observed
ticks, and `test-mouse.js` now measures the soldier's telegraph that way as
well as the mouse's.

**Round 4b: what the fourth review found, and what is deliberately left.**
The review held round 4 on one line. Splitting `mouseArt` out of the bottom
of `rustyArt` closed that function one line early, so `a.advance(artDt)`
became the mouse's and **the rusty soldier stopped animating entirely** -
one frozen pose per clip, for a whole commit, through 182 green checks and a
review that had just signed the character off. Every check that looks at his
march drives `a.set`/`a.advance` itself or reads `anim.name` rather than
`anim.pose()`, so not one of them was looking at whether the atlas reaches
the screen. There is a check now that plays the real frame and asserts the
drawing advances; it is red with the line missing and green with it there,
verified both ways.

Taken with it: the wheel check has a visibility floor (it passed throughout
the round the wheels were buried under the shell); `REST` is gone, replaced
by asking the character for its own first clip, because that table re-armed
the 'idle' assumption one character ahead and `Pose.Anim.set` throws on a
clip that does not exist; and three comments that the build refutes are
corrected - the key turns TWICE per unit and said once in both `rusty.js`
and `mouse.js`, and the mouse is NOT "the opposite of the soldier" on
re-aiming, since both re-aim every tick of their tell. What differs is what
commitment costs: his bullet arrives in three ticks, the mouse's body takes
thirty-three.

Left on purpose, with the phase each belongs to:

- **The room guard is 12px against an 83px charge**, so the level's third
  mouse plays the full tell for a six-tick launch from half its 80px run.
  The threshold is balance - **phase 5** - but the check that reports it as
  prevented uses a two-tick tolerance and should be tightened - **phase 3**.
- **The all-pairs check has no translation term**, and `test-mouse.js` did
  not carry over `test-rusty.js`'s distinct-outline check: a clip of one
  drawing slid a pixel scores 117 and passes. **Phase 3.**
- **`fireAt` still mutates `e.anim` behind an `e.anim &&` guard.** PASS3
  said this should be the first thing round 4 read and it was not. It holds
  today only because `mkEnemy` gives the jack no `anim` at all, and the jack
  is called through `fireAt` on every shot - so it arms on the jack's first
  pose table. **Phase 3, round 5, first thing.**
- **`tin.shade` is 0.3 luma from a warm colour in a real frame.** The
  contrast check reads `tin.body` only. One element is affected - the ear,
  which `mouse.js` says exists to read against the background. **Phase 3 if
  the ear is to carry that, phase 5 otherwise.**
- The haunch check passes a tell that is over in one frame; `TIN.r` is
  claimed closed and unchecked; `test-rusty.js` still carries the
  declared-against-declared wind-length check that let the 22 ticks survive
  three reviews; `c.tilt` guards its own float tail by hand instead of
  calling `down()`; and the `%8` in the bow index is dead code. **Phase 3,
  except the tilt, which is phase 4 or later.**

**Round 5: the jack-in-the-box, and the fault a screenshot found in one
second.** It had no tell at all - the whole of its warning was a sound
effect, and on one frame a head was out and a quarter of your wind was
gone. It judders now: twenty-one ticks, three rising knocks, the crank
turning, the crate shivering on the boards, and the BOX EMPTY throughout.
`sealed()` keeps it safe from bullets, auto-aim and contact for the whole
telegraph, so its warning always arrives before it can be touched.

Two sentences in the first version of this entry were wrong and the fifth
review killed both. The lid is **not** shut through the judder - it knocks to
6 of its 7 and stands taller than the crate, which is most of why the tell
reads at all; what holds is that nothing is out of the box yet. And
"distance, not damage" was false at every distance measured: thirty-two runs
across seven trigger distances and four reaction delays, and **holding the
fire button killed the jack in all thirty-two**, denying it its shot more
often than running away did, because the armour ends 37 ticks before the shot
and three hits fit inside that. What the armour really buys is narrower and
still worth having: **the jack is the only toy in the cast whose telegraph
cannot be pre-empted** - the soldier can be shot while idle, the mouse
mid-patrol, this one not until the lid has knocked. Whether backing off
should also be the better answer is a question about `e.cool` and belongs to
phase 5.

Round 4's trap was disarmed first, as the review asked: `fireAt` no longer
guesses the firing clip from `e.anim.clips.shoot`. The character names it in
`mkEnemy`, and the jack - which goes through `fireAt` on every shot and was
about to get a 'shoot' clip - now opts in deliberately instead of by
accident.

**Everything green, and a screenshot showed the character was broken.** The
jack wore its hat through a closed lid: two cap points and two bobbles above
the crate in `shut` and in all six judder frames, because a crate is twelve
rows tall and a head with a cap on it is fifteen. The box the player is
meant to read as shut, safe and empty visibly had a clown in it - so the
judder had nothing to change FROM. Every check passed. The poses were all
distinct, the tell was timed to the tick, the palette closed, the clips all
existed. None of them asked what is above the lid when the lid is shut.

That check is now the first in `test-jack.js`, verified by restoring the bug
(8 to 24 px of cap leaked through every sealed pose). It is the third
costume this phase's one lesson has worn: the mouse's wheels turned in the
atlas and sat buried on the floor, the soldier's clips were named but never
advanced, and the jack's silhouette was right in every frame and wrong in
the state it spends most of its life in. **An instrument that measures the
atlas is not measuring the game.**

Three more faults the eye caught and the numbers did not: the open lid was a
twenty-pixel slab tilted seven pixels, which is a diving board and not a lid
- it rotates and foreshortens now; the spring was dark steel in the same
pixels as the dark lid and vanished, so the head read as sitting ON the box
rather than being thrown out of it; and the crank was one brass pixel moving
one pixel.

And one the numbers caught after the eye had signed it off: the crate's
first palette went dark to luma 59.6, landing within five luma of **five of
the room's ten commonest colours at once**. The screenshot that convinced me
it worked happened to be against a lighter stripe of wallpaper. The floor
runs 84 to 133 and the wallpaper 55 to 88, which leaves two places for a
large object; the head holds the top at 185, so the crate went to 32.

The float tail bit a third time, from the other end: `e.t > 21/60` after
twenty-one additions of 1/60 is false, so all three of the jack's timed
states ran one tick long behind drawings with no such frame. `over()` is the
up-counting counterpart to `down()`, and `test-jack.js` counts the ticks in
the running game rather than comparing a declared number to itself - which
is exactly how the soldier's 22-tick wind-up survived three rounds and four
reviews.

The generic ADVANCES check the fourth review asked for is in `test-game.js`,
and **the weak form it specified is vacuous**: with `a.advance` stripped the
soldier still reports four distinct poses, because `a.set` changes the clip
and `pose()` returns whichever frame that clip is parked on. A frozen
character moving between four frozen clips clears any "more than one pose"
bar. It is measured per clip now - does THIS clip's drawing change while it
is the one playing - and only over frames the character was actually drawn,
because the cull force-resets every off-screen enemy and would otherwise
report healthy characters as frozen. Verified red for either character.

The wheel check's typed floor became a ratio against the wheel as drawn,
baked a second time with the body omitted: 100% correct, 77% with the draw
order reversed, and the old floor of 18 pixels passed that second input.

**Round 6: the wound-down toy, the hero's cheer, and a check that was wrong
three times.** Both owed items are built. The rescue toy is on the pose
system as `rescue.js` - a wind-up tin rabbit, deliberately not a third
soldier - and its chain is `slump → wind → rise → salute → idle`, three
handovers carried by `next`, which had been written, documented and noted by
three reviews without a single character using it. The simulation calls
`set()` exactly once, on the touch; everything after that is the clip table.
`slump` is one frame on purpose, because a toy whose spring has run down is
the only motionless thing in the level and that stillness is the signal.
Its old drawing used `arc` and `rotate`, in a game whose corpse code boasts
there is no rotation anywhere in it.

The hero's cheer is a repeated hop with the rifle lifted over his head. It
was built, passed its checks, and **could not be seen**: the clear screen
painted a 78% dark panel over the whole frame, so the clip existed and the
player could not watch it. The panel is 60% now and he is drawn again on top
of it, the one undimmed thing on the screen. A clip nobody can look at is
not a delivered animation, and that is the same class of fault as the
mouse's wheels turning in the atlas while buried in the floor.

The rusty soldier's corpse is repainted onto his own living ramps, which
closes the seam for all three. It was the last one and it was the worst:
measured against the real boards, his old torso was within perceptual reach
of **86% of the floor**, which is not poor contrast but camouflage. It is 7%
now. The seam check that found it is in `test-game.js` over every kind at
once rather than copied into three character suites.

**What is NOT shipped, deliberately, and the full record is in the commit.**
A check for whether a corpse can still be SEEN where it falls. The question
is real - `drawFallen`'s own comment says a toy that dies by becoming
invisible is the fault this phase exists to fix - but three versions of the
instrument disagreed with a screenshot three different ways: by luma it
condemned the mouse, which is the most legible corpse in the game; in Lab
against a sampled floor strip it condemned the rusty soldier's face, which
dies against a wall; and against the real pixels ringing each corpse it
condemned all three, on the one fact that every toy here dies against the
same blue-grey wallpaper. What it is missing is a model of why they read -
mass, the eye, the cap - which is shape, not tone. A check whose bar has to
be tuned until the art passes is not measuring the art, so it is a known gap
with its evidence written down rather than a green number.

**Round 6b: what the sixth review held it for.** Six must-change items, and
the two that matter are the same fault twice. The salute's apex was drawn
INSIDE the head's own outline, in the head's own colour - so the frame held
for 14 of the clip's 32 ticks added 23 silhouette pixels where the frame
before it added 30, and the gesture peaked on the way up and vanished at the
top. And both checks written against this round's two screenshot-found
faults passed against those faults: the ear check was counting six pixels of
body contour, the salute check scanned from one pixel INSIDE the head so any
drawing with a head satisfied it. The round said in writing that both had
been "confirmed red against the broken drawing". They had not been. I
asserted it instead of running it, which is the same class of unbacked claim
as the "96 ticks", one level up - about my own verification rather than
about the art.

Both are rebuilt on bake-diffing - the same pose baked twice and subtracted,
so what is measured is the thing as drawn - and this time the mutations are
run: four of them, including the exact shipped fault. The salute's paw now
sits outside the head and touches its edge, and the apex is the biggest
frame in the clip (38 pixels against `arm: 2`'s 30) rather than the
smallest. `cheer` is on `clipList`, with a check over all five characters
that every clip a character owns appears on the list the showcase draws -
the phase-1 fault, repeated in round 6 eight lines under the comment
describing it. The clear screen's shake offset reaches the hero's blit, so a
shake in flight at the goal no longer freezes and draws two heroes 3px
apart. `wind1` was pixel-identical to `slump1`, so the chain opened with
four ticks in which nothing changed after the player touched the toy; it
carries a jolt and a quarter turn now, and a check covers the handover
frames the all-pairs check could not see.

**And the check I threw away is shipped, because the reviewer built a
working one.** The missing model was mass, which the round named and did not
pursue: each pixel against the mean of its own 7x7 background neighbourhood
in Lab, then the largest 4-connected component of separated pixels, which
must be at least half the drawing. Measured where each enemy actually
spawns. The ten corpses score 52-79%; repainting the rusty soldier in the
wallpaper's own #3c3c58 - the same 215 pixels on screen - takes him to
29-36%. Three instruments disagreeing with a screenshot was evidence the
model was wrong, not that the question could not be answered, and stopping
at "known gap" was the premature half of a decision whose first half was
right.

The rifle on the fallen soldier was repainted off `steel.shade`: 75% of what
a corpse here is seen against is wallpaper, not floorboard, and the round
had aimed that one tone at the 25%. The cheer's barrel came off his face -
he showed 20 face pixels against the 65 he shows idle, on the one screen
where the player has nothing to do but look at him - and a check now
measures what the rifle takes rather than how much face is left, which
promptly told me `land1` and `collapse1` lose as much inside one-shot clips.
Those are printed, not silently exempted, and they are phase 4's business.

**Round 6c: three one-line gaps, and a third vacuous check.** The sixth
review verified 6b by writing the mutations itself and lifted the hold on
all six items - then raised three new ones, each of which is the same
failure in a different place: a check that prints a number it does not
assert.

The salute's "at the head" clause asked for 8 arm pixels at or above the
head's bottom row, and the raised ELBOW supplies 16 of those on its own - so
the paw could be buried inside the head and the clause still passed. The
reviewer found it by running a mutation I had described imprecisely: I
reverted the paw AND the elbow together and called it "the exact round-6
drawing", which it was, but the paw alone with 6b's elbow left in survived
everything. It counts arm pixels in the brow band now - shipped 9, paw one
column in 6, paw inside the head 3 - and all four bad drawings die. The
showcase check printed "159 of 159 owned" and asserted only the clip
coverage, so a pose belonging to no clip at all would have been invisible to
it; it asserts the number it prints.

And the shake guard I wrote for the third item was vacuous on the first
attempt, for the third time in two rounds: it took rows whose luma cleared
120, and the duplicate hero is the DIM copy under the panel, which cannot
exceed 92. It passed with the fix reverted. Measuring by moving him instead
of by brightness - the trick the check four lines above it already used -
makes it red at 41 rows against 38.

Nine comment corrections, two of them numbers I copied from a review instead
of measuring: `steel.body` is luma 100.5, not 95, and the separations that
followed from it were wrong in both directions. The jack has 1.85 points of
room on the legibility check, not four.

**Round 6d: the fourth one, in the check built to end them.** The shake
guard - written as the answer to three vacuous checks - printed the frozen
offset and never asserted it. With `Fx.shake` stubbed to a no-op it passed,
reporting "38 rows with no shake and 38 with one frozen at (0, 0)": the
number that disproves it, in its own detail line. The reviewer broke it that
way; I had only ever broken it the other way, by removing the fix it guards.

I wrote in that round's commit that the tell had been identical all four
times - "a number printed and not read" - and the reviewer went back to the
code of each and found it true of ONE. Which makes my sentence about this
phase's recurring fault an instance of this phase's recurring fault: a
measured-sounding generalisation over four cases, checked against none.

**The two rules, and they are opposite faults that look identical in a
detail line.** Three of the four were a correct clause over a WRONG
MEASUREMENT; one was a correct measurement with a MISSING CLAUSE.

| check | what it printed | did a clause read it? | what was wrong |
|---|---|---|---|
| ear column band | six pixels it called ears | yes | the measurement: it counted body contour at x 23 |
| cheer 40x40 patch | the brightest luma in the box | yes | the measurement: the box held the white heading |
| row span at luma 120 | 35 rows | yes | the measurement: the duplicate is the dim copy, capped at 92 |
| the frozen offset | (0, 0) | **no** | **the clause. The measurement was right** |

1. **A region standing in for a thing.** The three expensive ones all
   sampled somewhere a human nominated instead of measuring the thing
   itself. The two shapes that work - baking a pose twice and subtracting,
   moving the hero and subtracting - both SUBTRACT rather than sample.
2. **Assert every precondition, not only the result.** That catches the
   fourth, and only the fourth.

They must not be merged. "Look for a number no clause reads" is the merged
version, and it would have let the first three straight through - which is
to say it would have missed every one that actually cost a round.

The second rule was then swept over all 227 `rec()` calls, rather than
asserted to be clean: one real find, `test-game.js:83`, which asserted
`player.vy <= 901` against a cap of 700 and printed the cap. It passed with
`TERMINAL_VY` raised to 900. It is the oldest check in the file and has
nothing to do with phase 3.

And repairing the bar was not enough, which is the better half of the
story: it read `player.vy` AFTER the 90 steps, by which time he has landed
and his vy is zero, so deleting the terminal-velocity clamp outright left it
green and only the tunnelling check beside it noticed. It takes the PEAK of
the fall now and goes red at 850 against the cap. A check on a cap has to
watch the fall rather than the landing - which is rule 1 again, in the one
check the sweep for rule 2 turned up. One find in 227, and it needed both
rules to finish it.

Two numbers left, one of them a reviewer's that I carried over the top of its
own correction: `steel.body` is 2 luma BELOW the commonest floorboard, not 8
above it, so against the floor it separates by hue at dE 43 rather than by
value at all. And it is dE 11.8 from the lamplit wall - under the dE 12 the
legibility check itself calls separation, which is the whole of why only 5 of
its 27 pixels count on the x 2362 shelf.

And the cheer's barrel height, wrong in three consecutive rounds, now has a
check instead of a fourth sentence: topmost steel against topmost navy, per
pose, asserted against the range the comment claims (+7, +1, -2, -1, +7).
Rewriting a sentence nobody measures is not a correction.

**Still owed by phase 3**: nothing. Five characters are on the pose system,
all three corpses are on their own palettes, a corpse that vanishes into the
wall is a red check rather than a paragraph, and the three sentences this
phase kept getting wrong are each tied to a number that fails.

### Phase 4 — Sound and music
*GrassHopper's music engine is proven and directly reusable — a step sequencer
with note-name notation, per-track bass/arp/melody/drums. That is a large head
start; we are not starting from nothing.*

- A **full effects set**: shoot, impact, kill, jump, land, footsteps, hurt,
  key pickup, toy wound up, checkpoint, carried-across, level clear.
- **One music track for the bedroom** — toybox-ish: music box, pizzicato,
  a marching snare under it.
- A **launch jingle** on the splash screen, the way GrassHopper opens.
- **Level-clear sting**.
- Keep the mute button and first-tap start, both of which already work.

**What phase 2 leaves for the sound.** All four independent reviews of phase 2
ended by naming the same slot, so it is written down here rather than
rediscovered: **the three frozen frames of hit-stop are the best place for a
sound in this game.** Two things about them that a composer needs to know.

Both holds are the same three frames on purpose - `HOLD` in `game.js`, one
constant, used by the kill and by being hurt. They were 0.05 and 0.045, which
both rounded to three frames, so they were one length with two names.

And the picture inside those three frames **moves**. Until round 5 the shake
was a monotonic ramp and shifted the frozen picture by a single pixel across
all three; it is a decaying cosine now. Read off the frames that are actually
drawn - not off the model - a rusty soldier's death goes:

```
  the shot lands   x = +3     the toy is going over
  frozen           x = +1     going over
  frozen           x = -1     going over
  frozen           x = -2     going over
  the world moves  x =  0     flat
```

So the blow itself is the full three pixels on the frame it lands, and the
freeze carries a reversal and a two-pixel step inside it. That changes what a
sound has to do there: it can be an impact rather than a sustain.

One more thing a composer should know: the three frozen frames are **one
picture**. The toy is drawn going over on every frame of the freeze and does
not snap flat until the world starts again, so there is no event inside the
slot that nobody put there on purpose.

### Phase 5 — Gameplay depth
*These are the design questions. Each one is yours to accept or reject — I will
bring them back with a recommendation rather than deciding.*

- **A wound-up soldier finishes his shot whatever you do.** Found by phase 3's
  second review, and left alone on purpose: the wind branch never re-checks
  `sees`, so breaking line of sight on the second tick of the telegraph, or
  retreating to 330px — well past the 200px firing range — still takes an aimed
  bullet on tick 21, because `fireAt` re-aims at the player's live position at
  the moment of launch. Shooting him first is the only counterplay the window
  actually buys.

  Two defensible answers and they are different games. *He is committed* — a
  wound-up toy cannot stop, which is the more characterful reading and makes
  cover useless against him. *He loses you* — re-check `sees` and the shot is
  cancelled, which makes the level's shelves and furniture into real cover and
  makes him much weaker. There is a third: he fires anyway, but along the
  bearing he had when the wind started rather than re-aiming, so committing to
  the shot costs him accuracy. That one is probably right, and it is still a
  difficulty change, which is why it is here and not in phase 3.

  Phase 3 owed this a comment that does not lie about it, and `game.js` now
  says plainly what the window does and does not buy.

- **Hit-stagger** so the gun matters: being hit costs you half a second of
  control. Running past three soldiers then costs more than shooting them. This
  is the cheapest fix for "the gun is free to ignore" and needs no new art.
- **A difficulty curve**: introduce one idea at a time — a lone soldier, then a
  gap, then a soldier across a gap, then the mouse, then the jack. Right now the
  ten toys are sprinkled almost perfectly evenly from start to finish.
- **Make the spread gun worth the climb**: it currently sits up two shelves while
  everything you need is on the floor.
- **Score and rank** at the end of the level — accuracy, toys stopped, time, toys
  rescued, collapses. This is what makes an arcade game worth replaying, and you
  asked for the arcade feel at the start.
- Possibly **one gated moment** per level: something that only opens when the
  thing guarding it stops.

### Phase 6 — The world
- **Parallax layers**: wallpaper, then furniture legs and skirting, then the play
  layer, then a blurred foreground (pre-rendered, never a per-frame blur — that
  cost GrassHopper 5ms a frame).
- **Things in the room**: a bed leg, a toy box, books, a rug, a plug socket — so
  it reads as a bedroom rather than a striped wall.
- **Set-pieces** instead of evenly spread enemies: a squad behind a barricade of
  blocks, a mouse nest, the jack guarding the last gap.

### Phase 7 — Platform and housekeeping
*Last, because none of it changes how the game feels.*

- PWA: manifest, service worker, offline, cache version bumped every release.
- The 69 gameplay tests running under `npm test` in Node instead of needing a
  browser console — the reviewer's point that a test needing a human to remember
  it is the one that stops being run.
- A performance pass **only if something actually feels slow**, measured properly
  with paced frames and median/p95 (the trap GrassHopper fell into).

---

## 4. Roughly what this costs

Phases 2 and 4 are where the perceived quality jumps. Phase 3 is the biggest
single chunk of work. Phase 1 is deliberately small — it exists to be judged.

| Phase | Size | What it changes | Gate |
|---|---|---|---|
| 1 — The soldier | Small | Settles the look | **Fahad approves before phase 2** |
| 2 — Game feel | Small | Every second of play | |
| 3 — The rest of the animation | Large | How the game looks in motion | |
| 4 — Sound and music | Medium | How it feels to be in the room | **Decide on more levels after this** |
| 5 — Gameplay depth | Medium | Whether it is worth replaying | |
| 6 — The world | Medium | Whether it looks like a place | |
| 7 — Platform | Small | Nothing visible; needed before release | |

---

## 5. The five decisions, and what they were weighed against

Settled 7 December 2026. Recorded with the alternatives, so a later change of
mind is an informed one rather than a rediscovery.

**1. Art direction — one character to a high bar first.**
The alternatives were refining the flat shapes already there (fastest, but
"well-animated simple shapes" may still read as a prototype) and going richer
everywhere (if the direction is wrong, we find out after ten characters are
drawn). Taking the soldier alone means the cheap moment to change course comes
before the expensive work, not after it.

**2. Order — soldier, then feel, then the rest of the animation, then sound.**
Originally feel-first, because the juice needs no art decision. Changed once the
art gate was agreed: the biggest single item in the feel work is a toy coming
apart into tin and springs, and that is character art. Doing it first means
doing it twice.

**3. Hit-stagger — yes, behind a toggle.**
It is the cheapest fix for the gun being free to ignore, and it makes the game
harder. Since both of those are matters of feel rather than argument, it ships
switchable so both versions can be played back to back.

**4. Score and rank — yes.**
Accuracy, toys stopped, toys rescued, time and collapses, into a score and a
letter rank. The arcade feel was one of the three things wanted from Metal Slug
at the start, and this is the piece that delivers it.

**5. Scope — hold at one level until sound is done.**
Building levels 2–7 before the bar is set means building them twice. This is the
mistake that cost days on GrassHopper, when the theme was decided after the
mechanics and every asset and level had to be redone.

---

## 6. Where this picks up

**Phase 1 is closed.** Fahad signed the soldier off on 2026-12-08. The look,
the resolution and the pose system are settled, and the characters of phase 3
inherit all three.

**Phase 2 is closed.** Game feel, signed off after four independent reviews.

**Phase 3 is closed.** Fahad signed it off on 2026-12-09, after six review
rounds and five follow-up passes on the sixth. All five characters are on the
shared pose system with telegraphs the player can read; the rescue toy and the
hero's cheer were the last two built; every corpse is painted from its own
character's palette and checked for it. 226 checks.

The phase's own lesson, which the sixth review made me get right rather than
merely state: **three of the four checks that failed silently were a region
standing in for a thing, and the instruments that work subtract rather than
sample.** The fourth was a missing clause over a correct measurement, which is
the opposite fault and needs the opposite rule. Phase 4 should expect to make
this mistake in a new medium, where there is no screenshot to catch it.

**Phase 4 — sound and music — is open. Round 1 (the effects set) is built
and awaiting its independent review.** `audio.js` is wired in and the old
inline blips are gone; `land`, `step` (on the run's two contact frames),
`killToy` and `levelClear` have call sites, and the level end no longer plays
the rescue toy's wind-up. `test-audio.js` renders every voice through the real
bus with `OfflineAudioContext` and measures the samples: 30 checks, 256 in
all. Every check was run red against a deliberate break before it was
trusted, and one of them went green against its own bug on the first try,
which is phase 3's mistake arriving on schedule: the stray-sample check swept
start times by fractions of a sample, and the click it was written for only
happens at start times shaped the way the game makes them. The fix it guards
is real: every `hiss` could let one sample through at full gain, 7x to 22x
its volume, depending on how its start time rounded.

**Decided 2026-12-10: the challenge first.** Fahad accepted all seven
recommendations in `CHALLENGE-PLAN.md` §5. The first
independent design review (`REVIEW-GAME-DESIGN-1.md`) cleared the level in
14 s without firing a shot or collapsing, and every number behind that checks
out in the code. `CHALLENGE-PLAN.md` pulls phase 5 forward in four gated
stages: make it losable, give the gun one decision, rebuild the level as a
curve, then teach and grade it. It also lists seven decisions that are
Fahad's, chief among them pausing phase 4 after round 1's test fixes and
reopening level 1's layout. The sound review (`REVIEW-PHASE4-PASS1.md`) found
four test faults in round 1 and a too-quiet footstep. None of that blocks
listening.

**Round 1's suite fixes, done 2026-12-10** (review §9, suite and wiring; the
voices themselves wait for Fahad's listening pass). Envelopes are counted
from each sound's onset, and the precondition now demands that `key` 5ms
and 20ms late reads as `key`. The voice set is pinned to its 14 names. The
seven voices proven only by a regex (shoot, jump, hurt, pop, key, checkpoint,
rescue) each have a check that does the thing in the game and counts the
call. The stray-sample check measures a burst's first samples against that
burst's own median, at 44.1k and 48k: correct code reads 6.3× and 7.5×,
`hiss` without its zeroing 56× and 48×, bar 15× (one seed). The footstep
frames are derived from the STRIDE table in `soldier.js` (`runContacts`)
and read by both `game.js` and the test. Two spread pellets on one frame
now voice one sound, not the hit-and-kill chord. Suite 38 checks, 264 in
all, every new check red against its own deliberate break (16 breaks).

**Challenge stage A built 2026-12-10; gate A passed the same day, with
stagger kept on after Fahad played both settings.** Stage B (the spring gun)
is next and waits on his go.

**Challenge stage B built 2026-12-10; gate B passed the same day** (Fahad: the rewind feels right). He also listened to killToy and hurt and said they are fine, which closes `REVIEW-PHASE4-PASS1.md` §5.2. The footstep, the shot and the minor-chord voices wait for a later listen. The gun is a
spring: 8 shots, rewinding only with fire up. The spread gun lasts until a
hit, and accuracy counts only aimed shots. The sprayer now loses twice the
careful bot's wind and still never collapses; that bar moves to stage C. The
details are in `CHALLENGE-PLAN.md` under Stage B. 280 checks.

**Challenge stage C built 2026-12-10, awaiting gate C** (an independent design
review, then Fahad's play). Level 1 is rebuilt as a curve, 220 columns, with
three checkpoints and a guarded toy box. The gun aims itself only while you
stand (Fahad's call; G toggles it). The jack's lid and the soldier's wind-up
are readable against the wall. The sprayer now collapses on every seed. 284
checks. Details in `CHALLENGE-PLAN.md` under Stage C.

**Review 2's seven findings fixed the same day** (`REVIEW-GAME-DESIGN-2.md`):
a flag holds at least 50 wind, keys and flags moved, the arena's guards find
you, the camera sits left on touch, the jack has brass corners, and the
bookcase is drawn as books. A careful bot with human reaction time is now
the fair bar, and it clears every seed. 289 checks.

**Gate C passed 2026-12-10.** Fahad watched the fixed level played and said:
"I think it's fine, just the overall quality needs to improve, it seems we are
just moving while the background is changing." A bug was found while he
watched and fixed: the clock and the grace period ran under the title screen.
290 checks. **Next, at his word: overall quality**, which is mostly phase 6
(the world). It comes before challenge stage D. The plan for it is
`ROOM-PLAN.md`; Fahad accepted its five decisions on 2026-12-10. Stage R1 (the wall,
the furniture, the door's light) is built; Fahad called it "much better". On
2026-12-11 he chose climbing over moving into the room, an independent review
of the plan followed (`REVIEW-ROOM-PLAN-1.md`), and the plan was reworked from
it: R1b, then the desk as a greybox (R3a, engine first), then the floor (R2).
Fahad accepted decisions 6 to 13 the same day. R1b (more landmarks, a
third layer, the arena's own) is built, and Fahad said start the desk. Stage
R3a, the desk as a greybox, is built: the engine grew upward, he climbs a
chair leg and the lamp's cable to the desk top, and every bot climbs too. It
waits on Fahad's hands. At his word the desk top was deepened: a ruler
springboard over thumb pins, a stack of books to climb, and a loose pencil that
rolls you over a spill. 307 checks. Results, what moved from the plan and why, and what stage A does
not do (the sprayer) are in `CHALLENGE-PLAN.md` under Stage A. 274 checks.

What no check here can say is whether any of it sounds GOOD. Nothing in this
round has been heard by a person. That is the review's job and Fahad's.
Round 2 is the music (music box, pizzicato, marching snare) and the splash
jingle, which is written and deliberately not yet called.

**Phase 4 round 2, built in the level-1 rounds (round 5; 2026-12-14).**
- **The bedroom music.** An original eight-bar tune in C major at 100 bpm:
  a music box (a sine with a fainter octave and twelfth) over a plucked
  triangle bass, and a marching snare kept low. Its notes are written out
  as note names in `audio.js`, so anyone can check it isn't a known tune. A
  small sequencer books the notes on the audio clock, 120 ms ahead every
  25 ms. The music stops when the game pauses and starts again after.
- **The splash jingle** plays on the first tap, and the music after it.
- **Effects and music switch apart.** The sound button is the effects, and
  a ♪ beside it the music; each is kept on the device. A device muted under
  the old single button keeps both off, once.
- **The mix, measured as a phone speaker plays it,** through a 300 Hz
  high-pass:
  - every voice clears −40 dBFS. The footstep didn't (−41); its scuff is
    louder now, at −37.2;
  - the music's loudest moment (−29.5) is under the shot (−24.3), and its
    average (−46.0) under the quietest voice (−38.6);
  - it ducks under a kill's hit-stop.

What no check can say is whether the tune is pleasant on the tenth hearing.
That's Fahad's ears.

**Phase 2 — game feel — is next, and it has its own gate.** It has not
started. Nothing above it is open: the art gate asked for a character and got
one, and phase 2 asks for no new art pipeline, which is why it is the cheapest
visible win on the list. The first hour of it is enemy deaths — the toy coming
apart — and hit-stop, which is two lines.

What phase 1 leaves behind for it: `Pose.Sheet` bakes any character's poses
into an atlas and blits them, `Soldier.def.bake()` makes a sheet from poses you
supply, and `test-soldier.js` is 36 checks that measure the drawing rather than
the code that made it. Debris, dust and cogs are drawings too.
