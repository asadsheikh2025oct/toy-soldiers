# Phase 3, round 3 — verification of the answer to PASS2

`919d93d`, "the four the second review held it on". Reviewed 9 December 2026
against `REVIEW-PHASE3-PASS2.md` — its §8 must-change list and its §7 table of
what could be carried — and against `REVIEW-PHASE3-PASS1.md` §6 and
`QUALITY-PLAN.md` §3.

This is a verification pass, not a fresh survey. Every status below is **CLOSED**,
**PARTIAL** or **OPEN** with the measurement that decides it. Everything numbered
came out of the running build at `localhost`, driving `tick(dt)` → `draw()` →
`afterDraw(dt, held)` by hand and reading pixels out of the baked atlas and off
the game canvas. Where I quote a number it came from the build, not from the
commit message.

All four suites are green, three runs in a row: **20 + 37 + 69 + 36 = 162/162**,
which is the count the commit claims (PASS2 saw 161; round 3 adds one check). 42
poses baked, no console errors, and one `drawImage` per character still holds —
five rusty soldiers and the hero on screen cost six `drawImage` calls in a
counted frame.

---

## 1. Verdict

**Three of the four held items are closed, and two of them are closed well
beyond what the commit claims for them.**

The key turns. Normalised against the bow's own bounding box and carrying
colour — PASS2's own method, run again independently — the telegraph now holds
**four** distinct bow drawings where PASS2 measured **one**, and **17 to 26
brass pixels** change on every consecutive pair where PASS2 measured **one
pixel**. The bow's own width runs 3, 5, 6, 5, 3, 5, 6 px where it was 5 px flat
across all seven frames. §2.1.

The check can now fail. I re-baked the sheet with round 2's odd-eighth sampling
and ran the new signature over it: it returns **2** where it asserts `>= 4`. The
instrument is falsifiable, which is the whole of PASS2 §4.2. §2.1.

`artDt` is set in `tick()`, and the consequence is larger than the commit claims
for it. §2.4, §4.

**The fourth item is not closed, and the round made it worse in a new way.**
`game.js` was held because its comment told the next author two things the build
refutes. Round 3 added a paragraph saying so — and left the refuted paragraph
sitting nine lines above it, so the file now asserts and denies the same thing
inside one comment block. Worse, the correction carries a *new* claim of its own:
that "reacting inside the twelve frames the budget assumes denies the shot at
every distance inside his range". Measured in the running game, reacting at tick
12 denies the shot at **82 px of his 200 px range** and at no distance beyond
it; at 195 px the shot cannot be denied at all, even at zero reaction time. That
is the third consecutive round in which this one comment block ships a sentence
the build contradicts, and this time the round that shipped it was convened to
fix exactly that. §2.2, §5.

**He is finished as a character.** Everything I can still find on him is
sub-pixel, comment-level, or already parked by the plan. The mouse and the jack
are still ad-hoc canvas calls with no pose system at all, and `fireAt`'s
`e.anim` mutation is a trap that arms itself the moment the jack gets a clip
named `shoot`. §6, §7, §8.

**Can round 3 be signed off?** Not as it stands, but the must-change list is one
comment block and it should not cost a build round. §8.

---

## 2. The four held items

### 2.1 — the key turns, and the check can see it (PASS2 §3.1, §4.2) — **CLOSED**

PASS2's method, reproduced independently: isolate brass by colour inside the
key's own neighbourhood (computed from each pose's declared `lean`/`bob`, so the
two chest buttons fall outside it), normalise against the bow's own bounding box,
and carry colour in the signature.

```
  pose     key    bow width   brass px   normalised signature
  wind1    0.25     3 px          9      A   (edge on - a bar)
  wind2    0.375    5 px         18      B   (three-quarter, shaded back)
  wind3    0.5      6 px         18      C   (face on, lit)
  wind4    0.625    5 px         18      D   (three-quarter, lit face)
  wind5    0.75     3 px          9      A
  wind6    0.875    5 px         18      B
  wind7    1.0      6 px         18      C
```

Four distinct drawings, in a cycle, ending face-on on the frame the shot leaves —
which is what the commit says and what PASS2 asked for. Against PASS2's table:

```
                             round 2             round 3
  distinct bow shapes           1                   4
  bow width across the clip   5 5 5 5 5 5 5       3 5 6 5 3 5 6
  brass px changed per step     1                 23 26 17 21 23 26
```

The march is 4 distinct drawings on the same measure (PASS2 measured 4
translation-invariant, while the absolute check reported 5).

**Colour is load-bearing, not decoration.** Position alone gives **3** distinct
wind shapes, not 4: `wind2`/`wind6` and `wind4` occupy *identical normalised
positions* and are told apart only by tone — 18 pixels at `brass.shade`
(`#6b521c`) against 17 at `brass.body` plus one at `brass.light`. So the
signature's colour term is the thing that lets the check count four, and the
commit's reasoning for adding it is correct.

**The check can fail.** This is the decisive test, because PASS2's finding was
that it could not: I re-baked the sheet through `Rusty.def.bake` with round 2's
seven wind poses (`.125 .375 .625 .875 .125 .375 .625`) and ran the new
signature over the result.

```
  new sampling,  with colour   4 distinct   assertion is >= 4   PASSES
  old sampling,  with colour   2 distinct                       FAILS
  old sampling,  shape only    1 distinct   (= PASS2's number, reproduced)
```

The instrument now reports rotation and not translation, and it returns a
failing number on the exact input that produced round 2's false green. §4.2 is
closed as a regression and §3.1 as an art item.

**One loosening, unexplained.** The same edit changed the march assertion from
`marchKeys.size >= 4` to `>= 3`, while the measured value is 4. `>= 4` would pass
today. Nothing in the commit message mentions the relaxation, and it means the
march could silently lose one of its four bow drawings without the check noticing.
§4, R4.

### 2.2 — `game.js`'s comment about what the window buys (PASS2 §3.3) — **PARTIAL**

Two halves. The negative half is right. The positive half is a new false claim,
and the old false claim was not deleted.

**What is now true and verified.** The comment says the branch never re-checks
`sees` once the wind has started, and that `fireAt` re-aims at the player's live
position at launch. Both confirmed in the source — `game.js:614` opens
`if (e.wind > 0)` with no `sees` term anywhere inside it, and `fireAt(e, dx, dy,
165)` takes live `dx`/`dy` — and both reproduce in the build. That is the half
PASS2 asked for, and the `QUALITY-PLAN` entry parking the design question in
phase 5 with three named answers is the right place for it.

**What is still in the file.** The paragraph PASS2 measured as false is still
there, verbatim, at `game.js:163–165`:

> "What the window actually buys is the chance to put something between you and
> him, to drop off the ledge he is on, or to shoot him first, and only the last
> of those is a sure thing."

and nine lines below it:

> "It does NOT buy cover, and it does not buy distance. ... An earlier version of
> this comment told the next author the opposite on both counts."

The "earlier version" is the paragraph immediately above, still current. A reader
meets the false claim first. PASS2 asked for one line — "stop telling the next
author that breaking line of sight cancels the shot". The truth was added; the
lie was not removed.

**What is new and false.** The correction carries a positive claim PASS2 did not
ask for:

> "reacting inside the twelve frames the budget assumes denies the shot at every
> distance inside his range."

Measured. One rusty soldier isolated at a known centre distance, player
stationary and facing him, the player's first shot fired exactly R ticks after
`e.wind` goes positive, running until either an `ebullets` entry appears (he
fired) or the hit lands (denied).

```
  reaction (ticks)    greatest distance at which the shot is denied
       0                176 px
       3                152 px
       6                130 px
       9                106 px
      12                 82 px      <- the budget the comment names
```

`FIRE_RANGE` is 200. At the design's own twelve-frame budget the counterplay
reaches **41% of his range**. At 100, 120, 150 and 195 px a player reacting at
tick 12 takes the bullet. At 195 px the shot cannot be denied at any reaction
time, including zero: the player's bullet travels at 470 px/s, so 187 px of
flight is 24 ticks against a 21-tick telegraph.

The arithmetic is not hidden — it is one division — which is what makes the
claim's appearance under the words "measured rather than assumed" the thing to
fix, rather than the claim itself.

**He is not unfair, and the comment could have said so.** A player who simply
holds the fire button is in a different position entirely:

```
  distance   his shots fired   player hits landed   he dies
     60 px          0                  2             yes
    100 px          0                  2             yes
    150 px          0                  2             yes
    195 px          1                  2             yes
```

So the honest sentence is available and is a better sentence: holding fire beats
him at every range, and *reacting* to the tell beats him inside about 80 px. The
comment only has to say which it means.

### 2.3 — the `carry` claim in `rustyArt` (PASS2 §4.1) — **CLOSED**

`carry` and the comment are both gone, and the replacement comment is accurate
on all three of its claims:

```
  Anim.set early-returns on an unchanged name   confirmed, pose.js:214
  sharesPhase wants a declared phase            confirmed, pose.js:196
  ... and equal frame counts and equal holds    confirmed, pose.js:198-199
  idle                                          3 frames at 22 / 20 / 22 ticks
  march                                         6 frames at 7 ticks
  the hero's run / runShoot                     phase: 'stride', soldier.js:1022-23
```

The claim that `e.walking` "does not flap" also checks out. Driving a chase into
a patrol bound for 90 frames, the clip transitions exactly **once** (march →
idle, on the frame the clamp bites) and is steady for the remaining 40 frames.
Deleting the guard was the right call: `march` and `idle` could never have shared
a phase.

### 2.4 — `artDt` in `tick()` (PASS2 §4.3) — **CLOSED, and it bought more than the commit claims**

The mechanism, hand-driven with no `requestAnimationFrame` involved:

```
  Fx.hold(0.05); then five ticks of 1/60
  held   true  true  true  false  false
  artDt  0     0     0     1/60   1/60     <- restored inside tick(), not frame()
```

And the behavioural claim. A marching soldier, hand-driven, across a three-frame
freeze:

```
  before   march1 ... march5
  frozen   march5 march5 march5
  after    march6 march1 march2 march3 march4 march5 march6   (all six)
```

The commit's account of this is the understated part of the round. See §4 — the
audit of what it does to the 162 checks is where this line earns itself.

---

## 3. The art bug round 3 claims it found

**The mechanism is real and I reproduced it in isolation.** `key()` draws the bow
as `ring(x, y + 2, rx, 3, …)` and then puts the highlight at `px(x, y - 1)`. The
ring's vertical radius is 3 and its centre row is `y + 2`, so its own top pixel
is at `(x, y - 1)` — the same pixel. Drawn standalone at `rx: 2` and `rx: 3`,
that pixel is already painted by the ring in both cases:

```
  ring(cx, cy, 2, 3) owns (cx, cy-3)    yes   (#937327, the ring's own body)
  ring(cx, cy, 3, 3) owns (cx, cy-3)    yes
```

So `lit` has never added a pixel to the bow's silhouette. It recolours one pixel
the ring already owns, at every radius — which is a slightly wider statement of
the bug than the commit makes, and it is still true of `BOW[0]` and `BOW[1]`
today.

**"Byte-identical" is an overstatement.** Reconstructing round 2's `key()`
exactly and diffing its two three-quarter bows:

```
  old BOW[1] (rx 2, lit) vs old BOW[3] (rx 2, unlit)
  pixels differing   1
  at                 the ring's top pixel
  colours            #bd9a3c (brass.light) against #937327 (brass.body)
```

One pixel, by colour — which is exactly what PASS2 measured and reported ("set
difference one pixel, at (2,0) of the bow's own box"). The commit says zero. It
overstates its own finding while citing the review that measured it correctly.
This changes nothing about the conclusion — a one-pixel tone toggle at 50 ms
intervals is a flicker and not a rotation, which is `key()`'s own comment's point
— but it is a claim in a commit message that the build does not support, in a
round whose subject is claims the build does not support. §4, R5.

**The fix is right, and is more than a bug fix.** The receding three-quarter is
drawn in `brass.shade`, so the two same-width positions are told apart by tone
rather than by a pixel. The four positions now form a coherent revolution: face
(lit, 6 px) → three-quarter coming round (lit, 5 px) → edge (bar, 3 px) →
three-quarter going away (shaded, 5 px) → face. That is the right reading of a
bow past edge-on, and "what it should always have been" is a fair description.

**Does it read as rotating at play size, or only at 6×?**

Both, with a caveat. At 10× the sequence is unmistakable: bar, dim narrow ring,
bright wide ring, bright narrow ring, bar, dim narrow ring, bright wide ring. At
the scale the game actually runs — the showcase page says between 1.5× and 3×,
and the pane here plays at 1.6× — the bow's change is **perceptible but
secondary**. In live frames cut out of the running game the gold mark on his back
visibly alternates between a bar and a ring across the telegraph, and on one beat
it is the *whole* change in the frame:

```
  transition     whole frame changed   of which brass
  wind1->wind2         57 px               23 px      <- the key is the frame
  wind2->wind3        301 px               26 px
  wind3->wind4        152 px               17 px
  wind4->wind5        283 px               21 px
  wind5->wind6        155 px               23 px
  wind6->wind7        128 px               26 px
```

So the key carries 8–40% of the per-frame change and the plant and the rifle
carry the rest. `rusty.js`'s header still says in capitals that THE KEY IS THE
TELL. After this round that sentence is defensible rather than false — PASS1 was
right that it was false — but the thing a player reads at 1.6× is still the plant
and the rifle climbing. I would not change the header; I record it so the next
character's author does not copy a size budget that does not exist.

**One measured weakness in the new drawing.** The shaded position has about a
third the separation of the lit ones from what is behind him most of the time:

```
  bow position            mean luma   nearest neighbour colour   delta
  wind2 / wind6 (shade)      83.4     wallpaper #413f5b (65)     18.4
  wind4 (lit, 5 px)         118.4     wallpaper #413f5b (65)     53.4
  wind3 / wind7 (face)      120.6     wallpaper #413f5b (65)     55.1
  wind1 / wind5 (edge)      120.6     wallpaper #413f5b (65)     55.1
```

It still clears, and it keeps its own dark contour (`#0a0c14`, 12 luma, on 9 of
its 18 edge neighbours), so it does not disappear. But two of the seven frames of
the telegraph are the quiet one, and at 1.6× they will read as "the key dimmed"
rather than "the key turned past edge-on". This is correct physics and I would
leave it — see §7 for why.

---

## 4. What round 3 broke

It touched the palette's use, the bow table, the pose table, the clip sampling,
`tick()`, `rustyArt` and the suite. Nothing it touched costs the player anything
today. Five things cost the next author something, in order.

### R1 — the new claim in `game.js` is false past 82 px — **medium**

§2.2. Listed here as a regression and not only as an open item, because the
sentence did not exist before this round and it is in the one comment block the
round was convened to repair.

### R2 — the superseded paragraph was left in the file — **medium**

§2.2. The file asserts and denies the same thing inside one comment block, and
the denial describes the assertion as "an earlier version of this comment" while
that version is nine lines above it and still current.

R1 and R2 are one edit to one block.

### R3 — `lean` now reaches 3 and `paint()`'s parameter list still says `-1..2` — **low**

`wind7` was changed to `lean: 3` this round. `rusty.js:92` still reads
`lean   -1..2`. PASS2 §4.4 already listed that seven-line block as carrying three
stale numbers. Round 3 made it four, five lines from the comment, in the commit
whose thesis is that a file must not say untrue things.

```
  documented     actual, measured from Rusty.poses
  step  -2..2    -3..3
  bob   -1..0    -1..1
  lean  -1..2    -1..3     <- widened by this round
  lift  (absent)  0..2
  flift (absent)  0..3
```

### R4 — the march bow threshold was relaxed from `>= 4` to `>= 3` — **low**

§2.1. The measured value is 4; `>= 4` passes today; the relaxation is
undocumented and buys the check nothing.

### R5 — the commit message overstates its own art finding — **nit**

§3. "Byte-identical" where the measurement, in this round's own cited review, is
one pixel.

### The `artDt` audit: what the 162 checks now measure

The question is whether any check now passes for a different reason, or should
have started failing and did not. I answered it by running every suite twice in
one page: once as shipped, and once with `tick()` wrapped so `artDt` is pinned at
0 for the whole hand-driven run — which is round 2's behaviour the moment
anything calls `Fx.hold`, and is the state PASS2 observed.

```
                     as shipped   artDt pinned at 0   evidence lines changed
  test-rusty   (20)    20/20           20/20                1 (+2 noise)
  test-feel    (37)    37/37           37/37                2 (+4 noise)
  test-game    (69)    69/69           69/69                0
  test-soldier (36)    36/36           36/36                0
```

**No check flips, in either direction.** Nothing that should have started failing
did not, because nothing in either suite asserts that the art does *not* advance:
the freeze checks assert across held frames, and `artDt` is still 0 there by
design. Two of the four suites do not depend on `artDt` at all — their 105 lines
are byte-identical in both modes.

**Two checks now pass for a materially different reason, and one of them was
vacuous.**

*test-rusty, "a freeze does not snap a marching soldier to standing."* Reports
`march1 march1 march1` pinned at 0; reports `march6 march6 march6` as shipped.
PASS2 called this evidence "weaker than it reads", because the clip could not
have advanced even if `rustyArt` had wanted it to. It now reports a real cycle
position held across the freeze. Same verdict, real evidence.

*test-feel, "including the first shot of a burst, where the rifle is still coming
up."* This is phase 2's flagship muzzle check — the one its own comment says cost
three rounds. Its evidence line:

```
  artDt pinned at 0   worst 0.00px over three shots (hurt1, hurt1, hurt1)
  as shipped          worst 0.00px over three shots (lift2, lift2, lift2)
```

Pinned at 0 it was sampling a stale `hurt1` three times — a pose that probe never
produces, left over from an earlier section of the suite, with no rifle coming up
anywhere in it. And because `drawnMuzzle()` reads the mark of whatever pose is
current while `drawPlayer` places the flash from the same frozen pose, the two
agreed trivially: `worst 0.00px`. **It was a check that could not fail.** As
shipped it samples `lift2`, the raise bridge — the exact hazard its own comment
names. The companion check beside it moves with it (flash at 330,271 → 336,281).

That is the round's most valuable line and the commit under-claims it. The
general statement — "the suites were measuring a still image" — is true; the
specific one is that a one-line scope error in phase 2 had left phase 2's
hardest-won check self-confirming, and this round removed it. It is the same
disease as §2.1's, in a third place, found by accident.

Everything else that differs between the two runs is `Math.random()` in `e.cool`
and in debris counts (44 vs 42 pieces, a bullet at frame 204 vs 218).

---

## 5. Playing against it

Unchanged from PASS2 in character; one number is worth correcting and one is
worth adding.

**The counterplay is narrower than either the comment or PASS2 §5 says.** PASS2
measured three player policies at 60 and 110 px and concluded that reacting at
the twelve-frame budget "denies the shot at every distance inside his range".
Swept across the range (§2.2) that holds to 82 px and fails beyond it. PASS2's
own §3.4 conclusion — that one bullet is enough, and that interrupting is real
counterplay — is unaffected; what is wrong is the generalisation to the whole
range, which round 3 then copied into the file.

**He is still not unfair**, because the auto-aim and a 0.15 s cooldown mean a
player who holds the button kills him before he fires at every range to 150 px
and takes one shot at 195. The gap between those two tables is the interesting
design fact, and it belongs in phase 5 beside §7.1's cooldown asymmetry: the tell
rewards *having already been shooting* rather more than it rewards reacting.

**The last beat.** PASS2's §3.5 complaint is fixed as a drawing — the closest
pair anywhere in the wind clip is now `wind1`/`wind2` at 57 px, where
`wind6`/`wind7` were 1 — and the clip has the same all-pairs check the march has.
But the rifle itself still stops rising at the end: muzzle rows run
`25 → 26 → 25 → 23 → 22 → 20 → 19 → 19`, and the escalation on the final three
ticks is carried by `lean` alone. That is a real beat and the frames are 128 px
apart, so it is no longer a held frame; it is simply the quietest part of the
warning, in the three ticks before the bullet. Recorded, not held.

---

## 6. IP and safety — checked explicitly, naming what I looked at

**Nothing round 3 touched is in this area, and I verified that before looking.**
The diff touches `BOW` (four entries), `key()`'s two colour arguments, the seven
`wind` pose values, three comment blocks, `rustyArt`'s clip branch, `tick()` and
the suite. `C.rust`, `C.paint`, the cap, the head and the collar are
byte-for-byte what round 2 shipped, which PASS2 checked in full. So this is a
re-check of unchanged geometry plus one new drawing: a brass ring in a darker
step of the same brass ramp.

What I looked at: the head and cap at **14×** over the floor colour, in both
facings, on `stand`, `march1`, `wind1`, `wind7`, `fire1` and `hurt1`; the whole
figure at **5×** over the floor colour on those six poses; the seven wind frames
whole-figure at **1×, 2× and 3×** over the wallpaper; the bow region alone at
**10×** across all seven wind frames; live frames of the running game at play
scale; and the showcase at 6× with the contact sheet.

**No Nazi or SS resemblance — clean.** A 10×3 rounded crown with a 12×1 dull
brick-red band standing one pixel proud on *both* sides, symmetric front and
back: a hatband and a soft brim. No peak, no visor, no badge, no eagle, no skull,
no wreath, no runes, no device of any kind. No armband, no collar tab, no
shoulder board, no belt, no cross-strap. At 14× the only marks on him are the hat
band, one row of the same red at the collar, two brass buttons, one eye pixel, a
blue-grey rifle and boot caps, and the key. The new shaded bow is a dull ring on
his back and resolves into nothing at any magnification I used.

**No Metal Slug resemblance — clean.** Brimmed soft hat, no eyewear, one eye,
stamped tin with flaked enamel, rifle held out along the facing. No peaked cap,
no sunglasses, no olive drab, no vehicle, no name, no borrowed mechanic. The
darker ramp round 2 introduced is unchanged and still further from olive than
round 1's rust was.

**No Toy Story resemblance — clean.** Stamped tin with a wind-up key, rust and
flaked paint, standing on his own boots with no base. Not green, not plastic. No
cowboy, no spaceman, no piggy bank, no slinky, no potato-head, no aliens, no
child, no humans. The premise is unchanged, and no new character was introduced
this round.

**The other constraints.** `RUN = 190` is untouched. The resolution is untouched
and nothing in the round proposes otherwise. No sprite sheet, no image file, no
library — the atlas is still baked in code at load, one `drawImage` per character
in a counted frame. No enemy was added, no level geometry changed, no levels 2–7.
No sound.

---

## 7. What is left, ranked

Each marked with the phase that owns it. Items carried from PASS2 §7 keep their
wording where it still applies.

| # | item | phase | cost |
|---|---|---|---|
| 1 | `game.js:163–185` contains a false paragraph, its own refutation, and a new false claim about the 12-frame budget (§2.2, R1, R2) | 3 | **high** |
| 2 | `fireAt` mutates `e.anim` behind `e.anim.clips.shoot`; the jack inherits it silently the moment it gets a clip of that name (PASS2 §4.4) | **4** | medium, and it arms next round |
| 3 | the corpse still shares no colour with the living toy (PASS2 §3.11) | 3, deferred by the plan to the mouse-and-jack round | medium |
| 4 | `paint()`'s parameter ranges: four stale numbers, `lean` newly stale (R3) | 3 | low |
| 5 | the march bow check was relaxed to `>= 3` against a measured 4 (R4) | 3 | low |
| 6 | the contrast check still measures area-weighted mean luma (PASS2 §3.10) | 3 | low |
| 7 | the cull does not reset `e.walking`, so its forced idle is undone in the same frame — reproduced: `update()` sets `idle`, `draw()` puts it back to `march` (PASS2 §4.4) | 3 | low |
| 8 | a bullet landing on the firing frame still puts the flash on a pose that is not drawn (PASS2 §3.6) | 3 | low |
| 9 | the muzzle check still tests three poses of twenty-one (PASS2 §4.4) | 3 | nit |
| 10 | the shaded bow has 18 luma of separation from the wallpaper against 53–55 for the other three positions (§3) | 3, leave it | nit |
| 11 | the last three ticks of the telegraph escalate on `lean` alone; the muzzle row is flat at 19 (§5) | 3, leave it | nit |
| 12 | `soldier.html?who=rusty` loses its query on this project's dev server; `/soldier?who=rusty` works (PASS2 §3.14) | process | nit |
| 13 | blit convention still drifts from the hero's (PASS2 §3.13) | 3 | nit |
| 14 | `drawEnemy` runs with no camera cull (PASS2 §3.12) | 7 | nil today |

### 7.1 — for phase 5, added to what PASS2 recorded

The counterplay table in §2.2 and the held-fire table beside it. The tell rewards
a player who was already shooting far more than it rewards a player who reacts to
it: holding the button beats him at every range, reacting at the budget beats him
inside 82 px. That sits next to PASS2 §7.1's finding that interrupting him is
*cheaper* for him than firing (1.2 s of cooldown against 1.9 s), and the two
together are the balance question for this character. Both belong with the patrol
widths and the 21-tick number, and none of them should be re-tuned until the
mechanic is settled.

### What I would still not spend a round on

The 21-tick number; the corpse drawings (item 3, which belongs to the
mouse-and-jack round by the plan's own structure); the shaded bow's contrast; the
last three ticks of the rifle rise; a richer or taller drawing of him; the
off-screen draw cull; `RUN`, the controls, the resolution; sound.

---

## 8. The two answers

### Can round 3 be signed off?

**Not as it stands — and the must-change list is one comment block.**

Three of the four held items are closed by measurement, two of them more
convincingly than the commit claims. The key turns through four drawings and 17
to 26 pixels a step; the check that says so returns a failing number on round 2's
own input; `artDt` is fixed, and it retroactively repaired a check in phase 2's
suite that could not fail. If the round had stopped there I would sign it.

What holds it is the fourth item, and it holds it for the same reason PASS2 held
round 2. `game.js:163–185` was the one place in this phase where a comment was
known to be telling the next author something untrue. The round added a correct
paragraph, left the incorrect one above it, and introduced a third claim —
"denies the shot at every distance inside his range" — that the build refutes at
100 px, under the words "measured rather than assumed". The measurement is one
division: 470 px/s against 21 ticks.

**What must change — one edit:**

1. **Make the `WIND` comment block say one thing.** Delete the superseded
   paragraph at `game.js:163–165`, and replace "denies the shot at every distance
   inside his range" with what the build does: reacting at the twelve-frame
   budget denies the shot inside about 80 px of his 200 px range, and holding the
   fire button beats him at every range. Both numbers are in §2.2 and neither
   requires a design decision. (§2.2, R1, R2)

Everything else in §7 can be carried. I would also take R3 — one number in
`rusty.js:92`, `lean -1..3` — because it is in the same class and costs a
keystroke, but I would not hold the round for it.

I am explicitly **not** asking for a fourth build round on this character. One
comment block, then sign.

### Should round 4 be the mouse and the jack, or more of the rusty soldier?

**The mouse and the jack, without hesitation.**

He is finished to the standard the hero set, and I can say what finished means
here rather than asserting it. The clip comes off simulation state and survives
hit-stop on all six march frames. The muzzle comes off the drawn pose. The
palette separates by value against the surface he stands on. The march has six
silhouettes and a foot that leaves the floor. The telegraph has four bow
drawings, a plant that changes 25 rows of silhouette, a rifle that rises and
never retreats, no two identical frames, and an all-pairs check on both of its
moving clips. The suite has five checks in it that are genuine counter-examples
for faults that were really there, and the one check that could not fail has been
replaced by one that returns 2 on the input that fooled it.

**What I would leave undone on him, and why that is the right call.** Items 4–14
of §7. Every one of them is a comment, a check threshold, a single pixel of
contrast, or a coupling that costs nothing until another character touches it.
The two that look most like real art — the shaded bow's quietness against the
wallpaper, and the flat muzzle row on the last three ticks — are each worth less
than one pixel of the player's attention at 1.6×, and both would be reopened
anyway by phase 5's balance pass, which owns the telegraph's length and therefore
its shape. Fixing them now is tuning against a mechanic that is not settled,
which is the argument the commit itself makes for leaving the 21 alone, and it is
right.

**What is waiting on the other side, and why it is urgent rather than merely
next.** The mouse, the jack and the rescue toy are still drawn by ad-hoc canvas
calls inside one function, with no palette, no pose table, no clips and no
checks — which is where this character was three rounds ago, except that nobody
has looked at them yet. Three rounds on one enemy have produced a rig and a set
of habits; the return on those is in applying them, not in polishing the one body
that already has them. Twelve of `pose.js`'s features are still untouched by any
character — `reach`, `joint`, `plate`, `tri`, `dither`, `oval`, `disc`, `gleam`,
`soft`, `phase`, `carry`, `then` — and `carry` is at least honestly untouched now
rather than claimed and absent. The jack's juddering lid and the rescue toy's
slump-then-salute are where the two-bone solver and clip chaining finally get
tested, and that round is still the one that answers round 1's claim that phase
1's system carries.

And there is a trap with a date on it. `fireAt` mutates `e.anim` and is guarded
only by `e.anim && e.anim.clips.shoot`. That guard holds today because the jack
has no pose system. It stops holding on the first commit of round 4 that gives
the jack a clip named `shoot`, and it will fail the way phase 2's muzzle bugs
failed: silently, in the drawing, with every check green. Item 2 of §7 should be
the first thing round 4 reads.

---

## 9. Verification of `ca4c01b` — round 3b

Appended 9 December 2026. This verifies only the one item §8 held round 3 on,
plus R3 and R4, which 3b took as well. Nothing else was re-reviewed.

### The comment block (§2.2, R1, R2) — **CLOSED**

The superseded paragraph is gone, and gone properly: `grep` over `game.js` finds
"between you and him", "drop off the ledge" and "every distance inside his range"
**nowhere in the file**, and "67 pixels of running room" exactly once — inside
the sentence that names all three wrong versions as history. Opening the block
with its own errata is a better answer than the one §8 asked for, because it
makes the three phrases unquotable as current claims rather than merely absent.
The diff also shows why round 3 failed here: the patch *inserted* the correction
after the false claim instead of replacing it. That is worth keeping on the
record — it was an editing fault, not a judgement fault.

3b also caught a fourth wrong number in the same block that neither PASS2 nor I
flagged: it said the wind clip was "3 poses, 7 ticks each". `Rusty.clips.wind` is
seven frames at three ticks. Same 21, stated backwards, through three rounds and
three reviews.

### R3, the parameter table — **CLOSED**, all nine lines

Measured from `Rusty.poses` over the 21 living poses, independently:

```
  documented      measured        documented      measured
  step   -3..3    -3..3           key     0..1     0..1
  bob    -1..1    -1..1           kick    1..2     1..2  (set on 2 poses)
  lean   -1..3    -1..3           tilt   -2..1    -2..1  (set on 2 poses)
  lift    0..3     0..3           aim     0..1     0..1
  flift   0..3     0..3
```

Every line agrees, including the three the commit says it got wrong from memory
before measuring. That the hand-written correction to a stale-numbers finding was
itself wrong in three further places is the strongest argument in this phase for
deriving documentation from the data, and the comment says so.

### R4 — **CLOSED**

`marchKeys.size >= 4` restored. The measured value is 4, so the check now has no
slack: losing one bow drawing fails it. **20 + 37 + 69 + 36 = 162/162, three
times on a cold page.**

### The two measurements we disagreed on

**The 195 px held-fire case: the file's number is right and mine was the
artefact.** The whole difference is `e.cool` at the start of the trial. I forced
it to 0, so the player arrives on the exact tick his cooldown expires:

```
  e.cool at the start of the trial      his shots away at 195px
    0     (he winds on tick 3)                  1
    0.1   (6 ticks of head start)               0
    0.2 / 0.3 / 0.4 / 0.5                       0
    1.0 / 2.0  (his spawn value is 1+rand)      0
```

At 60, 100 and 150 px it is zero either way. So "he dies without getting a single
shot away in all four cases" is true of every encounter the game can actually
produce — an enemy spawns with `cool: 1 + Math.random()` and that timer only
reaches zero while the player can already see and shoot him. My 195 px figure
described a one-tenth-of-a-second coincidence at maximum range and should not be
in the file. Carry yours.

**The reaction table: keep the approximations.** Re-swept at 1 px granularity I
get 177 / 130 / 83 against your ~175 / ~135 / ~80, so we agree on two rows and
sit 5 px apart on the six-tick one. The file's own reason for writing them loosely
is the correct one, and there is a mechanism behind it: the bullet moves 7.83 px
a tick, so the denial boundary is quantised in ~8 px steps before the muzzle
offset is taken into account, and 5 px is less than one step of flight. A precise
number there would be precision the measurement does not have. If you ever want a
single centre for that row, mine came out at 130 twice — but I would not spend an
edit on it.

### What you left alone

Both right. The 21-tick `WIND` should not be re-tuned before the mechanic is
settled — that is the commit's own argument from round 3 and it still holds — and
shoot-through-cover is a difficulty change with three defensible answers already
written into `QUALITY-PLAN`. Neither belongs to phase 3.

### Is the rusty soldier closed?

**Yes. Round 3 signs off, and round 4 should be the mouse and the jack.**

The single must-change item in §8 is closed, and closed better than the one line
it asked for. Nothing in §7 above item 3 is open: item 1 is this section, item 4
is R3, item 5 is R4. What remains on him is items 6–14 — a check that measures
mean luma, a cull that does not reset one flag, a one-frame flash residue, a
stale pose list, a blit convention and a phase-7 cull — none of which is visible
to a player and none of which is worth a round when the mouse, the jack and the
rescue toy still have no palette, no pose table, no clips and no checks.

Item 2 of §7 is the one thing to carry forward rather than file: `fireAt` mutates
`e.anim` behind `e.anim && e.anim.clips.shoot`, and that guard stops holding on
the first commit of round 4 that gives the jack a clip named `shoot`. It should be
the first thing that round reads.
