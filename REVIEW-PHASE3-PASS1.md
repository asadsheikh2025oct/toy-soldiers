# Phase 3, round 1 — independent review

`670de8f`, "the rusty soldier, and a tell before he shoots". Reviewed 9 December
2026 against `QUALITY-PLAN.md` §3 (phase 3), `REVIEW-PHASE2-PASS5.md` §6, and
the two claims the round makes for itself.

Everything numbered below was measured in the running game at `localhost`, by
driving `tick(dt)` / `draw()` / `afterDraw(dt, held)` by hand and reading pixels
out of the baked atlas and off the canvas. Where I quote a number, it came out
of the build, not out of the source.

All four suites are green: **13 + 37 + 69 + 36 = 155/155.**

---

## 1. Verdict

**Claim 1 — that phase 1's pose system carries to a second character without
anything generic changing — is true, and it is worth less than it sounds.**
`pose.js` is byte-for-byte untouched and `rusty.js` is exactly what the system
promised: a palette, fifteen poses, one paint function, a clip table. That is a
real result. But the exercise was shallow. `rusty.js` uses `ramp`, `far`,
`rimMap`, `round`, `rect`, `px`, `seg`, `limb`, `ring`, `Sheet` and `Anim`, and
nothing else. It never calls `reach`, `joint`, `plate`, `tri`, `dither`, `oval`,
`disc` or `gleam`; it never passes `soft`; it never uses `phase`, `carry` or
`then`. The two-bone solver — the largest thing in `pose.js`, and the thing
phase 1's reviews were actually about — is unused, and the legs are back to
being free offsets that nothing checks. §5.1. The system carried the easy half
of a character. The half it was built for has not been tested yet.

**Claim 2 — that the wind-up is a real telegraph rather than a delay with a
drawing attached — does not hold as built.** It is a real telegraph for about
fourteen of its twenty-one ticks, and it is a lie in the two situations the
player will reach for first.

- **Shoot him mid-tell and the picture restarts while the timer does not.**
  `e.wind` is `0.35` before a non-lethal hit and `0.35` after it; he fires on
  exactly the twenty-first tick either way. The clip goes
  `hurt×8 → idle×1 → wind×12`, restarted from `wind1`, so the bullet leaves
  while the drawing is still on `wind2` — rifle at `aim 0.55`, muzzle on row 21
  instead of row 19. §2.1. `game.js:157` warns, in its own words, that "a tell
  whose drawing and whose timer disagree is worse than no tell, because the
  player learns the picture and the picture lies." This is that, and the
  commit message asserts the opposite ("Being shot interrupts it").
- **Cross him mid-tell and he shoots backwards.** `e.dir` is never updated
  inside the wind branch. With him facing left and the player at +90, the
  bullet leaves at `vx = +129` from a muzzle **8 px off his back**, and the
  sprite is drawn facing left through the whole shot. §2.2. The code this
  replaced set `e.dir` on the frame it fired; this is a regression the round
  introduced.
- **The fairness arithmetic written into `WIND` is false.** He re-aims at the
  player's centre at the instant of launch. Spend all sixty-seven pixels of
  "running room" and then stop, and you are hit on frame 44 — the same frame as
  if you had never moved. §2.3.

**He is a mannequin with one good idea on him.** The rifle droop-to-level is a
genuinely good tell and the best thing in the round. Everything else about the
drawing is static or nearly so: the key — which the file's own header calls
*THE* tell, in capitals — is eighteen brass pixels that do not turn (§3.1); two
of the six march frames are the same drawing and the cycle has three silhouettes
rather than six (§3.3); no foot ever leaves the ground (§3.4); and he is painted
in the floor's colours, within 3–9 luma of the two most common surfaces in the
level (§3.2). The hero got six reviews and 70 poses; this is 15 poses and one
pass, and it shows in exactly the places you would expect.

**On PASS5's three reservations: neither better nor worse on their own terms,
and worse in combination.** The corpse drawings were not touched, so the 52
white pixels are still 52. The thinness ratio improved by accident — 155 ink
against 273 standing (57%) where PASS5 measured 155 against 369 (42%) — because
the living toy got thinner, not because the corpse got fuller. But the living
toy now has a closed 28-colour palette that shares **not one colour** with the
corpse, the shards or the key it sheds, and the corpse is the lighter of the
two. The moment of death is now a substitution of one character for a
differently-coloured one, on the three frames hit-stop exists to make you look
at. §4.

**Should Fahad sign round 1 off?** No — but it is two one-line fixes away from
being worth another look. §2.1 and §2.2 are a line each. Do those, fix the
thirteenth check so it cannot pass again, and the round's central claim becomes
arguable rather than refuted.

---

## 2. Findings — the tell

### 2.1 — A non-lethal hit resets the drawing and not the timer — **BLOCKER, phase 3**

The round's own argument for why the telegraph has counterplay is: *"Being shot
interrupts it. A telegraph you cannot punish has nothing on the other end of
it."* `rustyArt` repeats it: *"the stagger IS the counterplay."*

Nothing zeroes `e.wind`. The hit path at `game.js:626` sets `e.hp--`,
`e.hurt = 0.065`, `e.kx`, `e.knock` and nothing else. `rustyArt` changes the
**clip**; the simulation never hears about it.

Driven by hand — wind started, one bullet landed (2hp → 1hp), then counted:

```
  e.wind the frame before the hit      0.3500   (21 ticks)
  e.wind the frame after  the hit      0.3500   (21 ticks)
  frames from the hit to the bullet    21
  clip played in those 21 frames       hurt hurt hurt hurt hurt hurt hurt hurt
                                       idle
                                       wind wind wind wind wind wind wind wind
                                       wind wind wind wind
                                       shoot
```

Three separate costs, worst first.

1. **The wind clip restarts.** `Anim.set('wind')` after nine frames of something
   else is a cold start: `this.i = 0`. So the player sees `wind1` again — the
   frame that is 27 pixels different from standing still (§2.5) — with nine
   ticks left on a timer they cannot see. The bullet leaves on `wind2`. The
   muzzle is on row 21; the player has learned that he fires from row 19.
2. **Nine of the twenty-one ticks of telegraph are spent showing a different
   animation.** `e.hurt` is 0.065 s (3.9 ticks) but the guard
   `a.name === 'hurt' && !a.done` holds the clip for its full 9 ticks, and then
   `hurt.next = 'idle'` costs one more frame before the chain reaches `wind`.
3. **Shooting him is the player's intuitive answer to a tell, and it is the one
   action that corrupts it.** He has 2 hp, so the common outcome of shooting at
   a telegraphing soldier is one hit and a corrupted telegraph — see §2.4 for
   why landing two inside the window is close to impossible.

**The suite cannot see this, and its thirteenth check is why it shipped.**
`test-rusty.js:218` asserts `e2.anim.name === 'hurt'` and prints "he wound on
through being shot" on failure. It never reads `e2.wind`. He *does* wind on
through being shot; the check is measuring the drawing and reporting it as the
simulation, which is the mirror image of the instrument fault PASS5 praised
round 5 of phase 2 for fixing.

**Fix:** `e.wind = 0` wherever `e.hurt` is set, and a check that asserts the
bullet does *not* arrive on schedule. One line and four.

### 2.2 — He fires the wrong way if the player crosses him mid-tell — **BLOCKER, phase 3**

`e.dir` is assigned only in the `else if (sees)` branch. Once `e.wind > 0` that
branch is unreachable for the whole 21 ticks, so his facing is frozen at
whatever it was when the wind started. `fireAt` takes live `dx, dy` for the
bullet's velocity but `muzzleOf` takes `e.dir` for the mark's mirror, and the
blit takes `e.dir` for the sprite.

Started the wind with the player on his left, moved the player to +90, ran to
the shot:

```
  e.dir at wind start                  -1   (facing left)
  e.dir at the moment he fires         -1   (facing left)
  player                               +90  (to his right)
  bullet vx                            +129 (travelling right)
  bullet spawn, relative to e.x        -8.3 px   — he is 16 px wide
  pose drawn                           fire1, mirrored to face left
```

So the flash appears eight pixels behind his back, the bullet crosses his own
body, and he plays a firing animation pointing the other way. At 3× that is a
25-pixel error on the one object whose position decides whether you lose a
quarter of your wind.

This is not a corner case. Twenty-one ticks is 67 px of movement and the
soldier is 16 px wide; getting past him is the obvious thing a player does with
a telegraph. Before this round, `e.dir` was set on the same frame as `fireAt`
and this could not happen.

**Fix:** set `e.dir = Math.sign(dx) || e.dir` at the top of the wind branch.
One line. Whether he should also be *allowed* to re-face mid-tell is a design
question (a soldier who tracks you is harder); whether the picture should agree
with the bullet is not.

### 2.3 — "67 pixels of running room" is not what the mechanic does — phase 3 (the comment), phase 5 (the design)

`game.js:149` and the commit message both argue the tell's length from the room
it gives you: *"he runs 190px a second, so 21 frames is 66 pixels of room to get
out of the way — two body widths."*

`fireAt(e, dx, dy, 165)` is called with `dx, dy` recomputed on the firing frame.
He aims at where you are when he shoots, not at where you were when he started.
Moving during the tell therefore changes nothing about whether the bullet is
pointed at you. Measured, from 110 px, player on the ground:

| what the player does with the 21 ticks | pixels moved | result |
|---|---|---|
| nothing | 0 | **hit**, 44 frames after the shot |
| runs for the full 21 ticks, then stops | −67 | **hit**, 44 frames after the shot |
| runs for 12 ticks, then stops | −38 | **hit**, 44 frames after the shot |
| runs through the shot and keeps running | −67 and onward | **miss** |
| reacts at tick 12 by jumping | — | **hit**, 24 frames after the shot |

Using every pixel of the advertised room and then stopping is worth exactly
nothing: the same frame, the same damage. The only thing that avoids the bullet
is lateral movement *after* the flash — and that was true before this round too,
because a 165 px/s projectile crossing 110 px gives you forty frames to step out
of its way whether or not you were warned.

Two further notes on this arithmetic:

- **The one intuitive reaction does not work.** Jumping is *worse* than standing
  still — hit on frame 24 instead of 44 — because he aims at your centre and the
  player is 40 px tall, so a jump carries you up into the line rather than out
  of it.
- **The wind branch never re-checks `sees`.** Start the tell and then back off
  to 269 px, still on screen, and he fires anyway. `FIRE_RANGE` is 200.
  (Sprinting far enough to be culled does cancel it, because the cull resets
  `e.wind` — so the behaviour is "he fires up to 360 px away, then suddenly
  cannot", which is a cliff rather than a range.)

What the tell genuinely buys the player is *anticipation* — knowing to be
moving when the flash comes. That is worth having and the round should claim it.
It is not room to get out of the way, and the number 21 was tuned against an
argument that does not describe the mechanic.

### 2.4 — At the reaction time the design budgets for, the tell cannot be punished — phase 3 / phase 5

`game.js:149` sets the budget: *"the player needs about 12 frames to see a thing
and act on it."* Player shot cooldown is `0.15 s` = 9 ticks; a bullet at 470
px/s crosses 110 px in about 12 frames.

Held `fire` starting at tick *n* of the tell, player stationary, soldier at 2 hp:

| start firing at tick | shots fired | bullets landed before tick 21 | outcome |
|---|---|---|---|
| 0 (frame-perfect, impossible) | 3 | 2 | **killed on tick 20** — one frame to spare |
| 12 (the design's own budget) | 1 | 1 | he fires on tick 21, still 2 hp at 110 px |
| 12, at 60 px | 1 | 1 | he fires on tick 21, 1 hp |
| 15 | 1 | 1 | he fires on tick 21 |
| 18 | 1 | 1 | he fires on tick 21 |

The window is razor-thin by construction: with a 9-tick cooldown and a 12-frame
flight, the second bullet lands on tick 21 at the earliest, and only if the
first was fired on tick 0. **You can land at most one bullet inside the
telegraph unless you were already shooting before it began.** Combined with
§2.1, the realistic outcome of reacting to a tell by shooting is: one hit, he
survives, the telegraph resets to frame one, and the shot arrives early relative
to the picture.

The tuning is not obviously wrong — a tell that guarantees a free kill would
make him trivial, which is the failure mode the brief rightly worries about.
But "21 ticks" and "12 frames of reaction" cannot both be the design's numbers
while the gun is the counterplay. Pick one: either the tell is long enough that a
human reaction can deny the shot, or the counterplay is movement and cover and
the documentation should stop promising a punish.

### 2.5 — The first seven ticks of the tell are very nearly invisible — phase 3

`stand → wind1`, measured against the baked atlas:

```
  pixels changed, whole frame           27  of 273 ink
  pixels changed in the key             0
  pixels changed in the legs            0
  pixels changed in the cap and head    0
  silhouette pixels changed             17
  muzzle mark                           row 25 -> row 24   (one row)
  boot span                             identical to standing
```

Every one of those 27 pixels is the rifle, and it moves one row. `wind1` is
`aim 0.15`, `lean 0`, `bob 0`, `key 0.10` — a pose that differs from standing
about by a single pixel of barrel.

So the readable telegraph is **14 ticks, 44 px of running room**, not 21 and 67.
The first third is a held frame with a rounding error on it. If the length is
meant to be 21 ticks of *information*, `wind1` needs to do something — the
plant itself (legs together, a visible stop) would be the cheapest thing, and
it currently costs zero pixels because `stand`, `wind1`, `march3` and `march6`
all have the same boot span.

### 2.6 — The muzzle flash and the enemy bullet come off the wrong pose — phase 3

`fireAt` runs inside `update()`, which is before `draw()`. `e.anim.pose()` at
that moment is still last frame's pose — `wind3` — while the frame being drawn
is `fire1`, whose `kick: 2` pulls the barrel back.

```
  pose used for the muzzle mark         wind3    mark x = -8
  pose drawn on that frame              fire1    mark x = -5
  error                                 3 px  (9 screen px at 3x)
```

The mechanism here is right and is the round's best structural decision — the
mark is recorded by the paint function as it draws the barrel, which is exactly
the lesson phase 2 paid three rounds for. It is the *frame* that is wrong, and
it is wrong for the same reason the player's flash was wrong in phase 2: the
thing asking where the gun is runs before the thing that decides where the gun
is drawn. The player's own flash solved this by being *requested* in `shoot()`
and *placed* in `drawPlayer`. The enemy's does not get that treatment.

The suite checks `aim`, `fire1` and `wind3` each have steel under their own
mark — all true, and none of them can see that the wrong one of the three is
being used.

---

## 3. Findings — the drawing

### 3.1 — The key does not turn. It is not the tell. — phase 3

`rusty.js`'s header, in capitals: *"THE KEY IS THE TELL… the thing that winds is
the key on his back… Twenty-one frames of it."*

The key is 18 brass pixels. It is **18 pixels in every pose in the atlas** —
stand, all six march frames, all three wind frames, aim, both fire frames, both
hurt frames. Isolated by colour (brass is excluded from `rimMap`, so these
pixels are unambiguous):

```
  pose     brass pixels    key bounding box     key pixels changed vs previous
  stand        18          11,19 .. 16,25       —
  wind1        18          11,19 .. 16,25       0     byte-identical to stand
  wind2        18          12,18 .. 17,24       30    a (+1,-1) translation
  wind3        18          14,18 .. 18,24       20    one column narrower
```

`wind1`'s key is byte-identical to `stand`'s. `wind2`'s box is `wind1`'s box
moved exactly (+1, −1) — which is `lean: 1` and `bob: -1`, i.e. the torso
carrying the key, not the key turning. The only rotation in the whole twenty-one
ticks is `wind3` losing one column off the left edge of the bow and losing its
one highlight pixel, because `|cos(0.80·τ)| = 0.309` falls under the `> 0.35`
gate. **Total rotation across the telegraph: about two pixels, on the last frame
of three.**

The cause is `rx = 1 + R(open * 2)`, which has exactly two values — 2 and 3 —
and the three wind poses sample `|cos|` at 0.809, 0.951 and 0.309, which round
to 3, 3, 2. The march is worse: `key: i/6` gives `|cos|` of 1, 0.5, 0.5, 1, 0.5,
0.5, so the "one full turn per cycle" is two width states alternating, and the
bob moves the whole key further than the rotation does.

I looked at this at 14× against the body and it is unmistakable: a static gold
ring being carried about. What the player actually reads as the tell is the
**rifle** — muzzle row 25 → 24 → 21 → 19, a six-row rise with a silhouette
change behind it. That is a good tell. The file should either make the key move
or stop claiming it is the one doing the work, because right now the design
argument and the drawing are about different objects.

### 3.2 — He is painted in the floor's colours — phase 3

The palette comment: *"The body colour sits a touch darker than the room's
wallpaper stripe so he never disappears into it, which is the one thing this
ramp has to do."*

The wallpaper is not what he stands on, stands in front of, or is seen against.
Histogram of one real frame of level 1:

| colour | pixels | luma | what it is |
|---|---|---|---|
| `#8d5c38` | **18,240** | 99.8 | floor and shelf body — the commonest colour on screen |
| `#b4784a` | **7,187** | 129.4 | floor and shelf highlight |
| `#744b2e` | 3,600 | 81.6 | floor shade |
| `#5b5270` | 5,173 | 86.1 | wallpaper stripe |

Against the rust ramp:

```
  rust.body   #8a5134  luma 91.0    vs floor  #8d5c38  luma  99.8
              channel delta (3, 11, 4)          luma delta 8.8
  rust.light  #b4734c  luma 126.0   vs floor  #b4784a  luma 129.4
              channel delta (0,  5, 2)          luma delta 3.4   — identical red
```

His two main surface colours are inside ten luma and eleven channel-counts of
the two most common colours in the level. Rendered against `#8d5c38` at 1× — the
screenshot I took of the real game confirms it — the only parts of him that read
are the brass key ring, the grey rifle and the dark contour. The body, cap, head
and legs merge.

And the claim as written is wrong by sign even against the wallpaper:
`rust.body` at 91.0 is *lighter* than every wallpaper stripe I sampled (70.7,
84.0, 86.1, 90.4), not "a touch darker". What saves him there is hue, not value
— orange against purple-grey — and that same hue argument is what fails against
the floor, because the floor is orange too.

This is the single highest-value art change available in phase 3, and it is
cheap: the ramp is five hex values. Cooling him toward the steel end, or
darkening the body a full step so the contour and the floor are not competing,
would do it. He does not need more detail; he needs to not be the floor.

### 3.3 — The march has three silhouettes, not six, and two frames are the same drawing — phase 3

```
  march1 vs march4    56 px differ   bounding boxes IDENTICAL   ink 301 / 301
  march2 vs march5    32 px differ   bounding boxes IDENTICAL   ink 287 / 287
  march3 vs march6     0 px differ   —                          ink 273 / 273
```

`march3` and `march6` are the same image. Both are `step: 0, bob: -1, aim: 0`,
and `key: 2/6` and `key: 5/6` both give `|cos| = 0.5`, so even the key agrees.
Two of the six frames of the only walk cycle in the round are one drawing.

The other two pairs differ only in *tone*: `step: +2` and `step: -2` put the
same two 4 px legs on the same two columns, and all that swaps is which of them
is painted down `far(C.rust)`. That tone swap is strong — `far(rust).body` is
`#3a2015` at luma 36.7 against `rust.body` at 91.0, a 54-luma difference — so
the lead-leg cue genuinely exists. But it is a 4×7 patch changing colour, not a
leg moving, and the outline of the character is identical between the two halves
of the cycle.

The suite's march check compares **neighbours only** — `(1,2) (2,3) (3,4) (4,5)
(5,6) (6,1)` — so the zero-pixel pair at `(3,6)` is invisible to it, and it
reports "the smallest change between neighbouring frames is 36 pixels" while two
frames are identical. The check that exists to catch "six frames and one
drawing" needs to be all-pairs, not adjacent-pairs.

### 3.4 — No foot ever leaves the ground — phase 3

`const CAP = Y + bob, HEAD = Y + 4 + bob, TORSO = Y + 9 + bob, HIP = Y + 17;`

`HIP` has no `bob`. `leg()` is a 4×5 rect and a 4×2 boot, translated
horizontally by `±step`. So across the whole cycle the boots stay on the same
two rows, both feet are planted in all six frames, and the stride is a scissor
that opens and closes. Boot span: 5 → 7 → 9 → 5 → 7 → 9 px. There is no knee,
no ankle, no foot lift, no contact/passing distinction.

The comment in the file says the legs "need daylight between them". They never
get any: at `step: ±2` the two 4-wide legs sit on columns 18–21 and 22–25 —
touching, with no gap, so `edgePass` cannot put a contour between them and they
read as one 8-wide block.

This is also where claim 1 is weakest. `pose.js:85–130` exists precisely because
"a pose used to give the knee and the ankle as separate free offsets, and
nothing checked that they still added up to a leg". `rusty.js` does not call
`joint` or `reach`; it types offsets. The second character did not inherit the
discipline, only the atlas.

### 3.5 — A chasing soldier pinned at his patrol bound plays a one-frame idle — phase 3, with a phase 5 tail

`idle` is `[['stand', 30]]` — one pose. The hero's idle is 16 frames. The rusty
soldier standing still is a completely frozen image.

That would barely matter if he were never still, but the chase clamps him:
`e.x = Math.max(e.min, Math.min(e.max, e.x + e.dir * e.chase * dt))`. The five
soldiers' patrol ranges are 64, 64, 124, 144 and 284 px against a `FIRE_RANGE`
of 200, so for most of any approach he is pinned at a bound, `e.x` stops
changing, and `rustyArt`'s `Math.abs(e.x - e.wasX) > 0.01` test puts him in
`idle`. A wind-up toy that is awake, aware of you and shooting, rendered as one
unchanging frame.

Two or three frames of `stand` with the key stepping and a 1 px breath would fix
the art side. The patrol widths are phase 5.

### 3.6 — The contrast check is the right idea with the wrong instrument — phase 3 test hygiene

`rusty 83.8 luma against the soldier's 85.3` — a 1.8% margin, on a check whose
whole purpose is "an enemy drawn brighter than the player is a game that reads
backwards". Mean luma is area-weighted, so it mostly measures how much shadow a
sprite has, and it will go the wrong way the first time a character is drawn
darker overall but with a hot highlight.

The relationship that actually matters is comfortable, which is the good news:

```
                  mean    p99     max     px over 150   px over 180   ink
  rusty.stand     83.8   205.3   205.3        34            11        273
  hero.idle1      85.3   241.7   250.5       117            69        767
```

The hero wins by 45 luma at the peak and by 6× in the count of near-white
pixels. Measure *that* — peak, or the count above a threshold — and the check
will still be true for the eight characters after him.

---

## 4. Findings — what round 1 broke, and PASS5's reservations

### 4.1 — The march snaps to standing for three frames inside every hit-stop — **phase 3**

`rustyArt` decides which clip to play from a position delta taken inside
`draw()`:

```js
else if (Math.abs(e.x - (e.wasX === undefined ? e.x : e.wasX)) > 0.01) a.set('march');
else a.set('idle');
e.wasX = e.x;
```

During hit-stop `update()` does not run, so `e.x` does not change, so a marching
soldier is classified as idle. Two soldiers on screen, one killed:

```
  pose before the kill        march:march4
  the three frozen frames     idle:stand   idle:stand   idle:stand
  the three frames after      march:march1 march:march1 march:march1
```

Three costs:

1. **The picture changes while the world is stopped.** `afterDraw`'s own comment
   calls that "the one thing a freeze is supposed to make impossible", and PASS5
   §2.2 logged the corpse version of it as a finding. This is a new instance,
   on a bigger object, introduced by this round.
2. **The legs snap shut and the body drops a pixel** — boot span 9 → 5, `bob`
   −1 → 0 — for the three frames the hit-stop exists to let you look at.
3. **The march restarts from frame one afterwards**, so the cycle's phase is
   destroyed on every kill and on every time the player is hurt (both call
   `Fx.hold(HOLD)`).

The same mechanism makes the march/idle decision one frame stale in general,
because `e.wasX` is written in draw.

The hero does not have this problem: `playerArt` picks its clip from the
player's state. The comment above `rustyArt` claims the same split — *"the
simulation owns the state, draw() owns the picture"* — and then derives the
state from a position difference measured inside the picture. `Anim` already has
`carry` and `sharesPhase` for exactly the "do not restart a cycle" case and
neither is used.

### 4.2 — The death is now a change of character — **phase 3**

The round replaced the living drawing and left `drawTipping`, `drawFallen`,
`TIN` and `Fx.key`'s colour alone. Those are still the ad-hoc palette:
`#9a6b4f`, `#6d4833`, `#bb8a6a`, `#c9a98f`, `#5f4a39`, `#4b3728`, `#2b1f16`,
`#8a5f45`, `#4a3a2c`, `#c8a85c`.

`rusty.js` declares `#3a2015 #5a3321 #72422b #8a5134 #9f6240 #b4734c #d79d74`
for the tin, plus paint, steel, brass and face.

**They share no colours at all.** And the corpse is the lighter of the two —
body `#9a6b4f` at luma 114.9 against the living `#8a5134` at 91.0, highlight
`#bb8a6a` at 142.5 against `#b4734c` at 126.0. So on the frame the toy dies, it
is replaced by a brighter, differently-hued toy, together with sixteen shards
and a key in the old palette, and the swap is held still for three frames.

Against PASS5 §6.1 specifically:

| PASS5's reservation | state after round 1 |
|---|---|
| the topple carries 155 ink against 369 standing | **155 against 273** (42% → 57%) — improved, but because the living toy got thinner, not because the corpse got fuller |
| 52 of that 155 goes pure white on all three frozen frames | **unchanged — still 52 of 155, 34%** |
| the living toys have not been brought to the hero's palette | **half-done, and the half that was done opened a new seam** |

Worth noting for contrast: the *living* toy's new hit flash is well judged.
Highlights only, baked rather than composited, **26–33 white pixels on 269–301
ink — about 10%** across every pose. That is a third of the corpse's 34%, and it
is the number PASS5 wanted. The problem is not the new flash; it is that the old
one is now three times louder than the new one and arrives a frame later.

I would not patch the corpse. It needs the same treatment the standing drawing
just got, and it should get it in the round that does the mouse and the jack, so
the three are drawn in one idiom. But it should be *recorded* that the seam is
new and that round 1 opened it.

### 4.3 — `drawEnemy` is called with no camera cull — phase 7, minor

`draw()` runs `for (const e of enemies) if (e.alive) drawEnemy(e);` with no
visibility test, so `rustyArt` and a 48×40 `drawImage` run every frame for all
five soldiers including the four off screen. Meanwhile `update()`'s cull calls
`e.anim.set('idle', true)` every frame for the culled ones, which force-restarts
the clip sixty times a second to no effect.

The old path also drew off-screen rectangles, so this is not a regression, and
nothing here is measurably slow. It is the sort of thing that stops being free
at ten characters and seven levels. Phase 7's performance pass, "only if
something actually feels slow".

### 4.4 — The showcase page was never wired to him — process

`rusty.js` exports a `clipList` with human labels — `'Idle'`, `'March'`,
`'Winding up (the tell)'`, `'Firing'`, `'Hit'` — which exists for exactly one
consumer. `soldier.html` loads `pose.js` and `soldier.js` and reads
`Soldier.clipList`. Nothing loads `rusty.js`.

`QUALITY-PLAN.md` §3 says the phase-1 character was "presented on a quiet screen
— no enemies, no level — so the animation is what is being judged and nothing
else", and that is the instrument that got the hero through six reviews. The
second character exports precisely the data that instrument needs and cannot be
opened in it. §3.1 (a key that does not turn) and §3.3 (two identical frames)
are both things a contact sheet would have shown in ten seconds.

### 4.5 — Blit convention drift — nit, phase 3

The hero: `Soldier.sheet.blit(ctx, pose, p.facing, p.x, p.y, shove, 0)` — raw
position, nudge in `dx`, which is what `blit`'s contract says `dx` is for.
The enemy: `Rusty.sheet.blit(ctx, pose, e.dir, Math.round(e.x) + kx, Math.round(e.y))`
— pre-rounded position with the recoil folded into it. Same result almost
always, different by a pixel when `e.x` lands on a half. Worth making the same
before eight more characters copy whichever one they find first.

---

## 5. What I checked and found clean

### 5.1 — `pose.js` is untouched, and the claim is true as stated

`git show --stat` lists `game.js`, `index.html`, `rusty.js`, `test-rusty.js` and
nothing else. A second character was added with a palette, a pose table, a paint
function and a clip table, and no generic code moved. That is the claim and it
holds.

My caveat in §1 is about coverage, not truth: the parts of `pose.js` the second
character exercised are the parts that were never in doubt. `reach`, `joint`,
`plate`, `tri`, `dither`, `oval`, `disc`, `gleam`, `soft`, `phase`, `carry` and
`then` are all unused. The next character to need a limb that holds something —
the wound-down toy's salute, say — will be the first real test of the solver, and
`Anim`'s `carry`/`sharesPhase` will be the first real test of clip chaining.
Expect that round to be the one that actually answers claim 1.

### 5.2 — The IP and safety constraints — looked at explicitly

I rendered the cap and head at 10× on the floor colour, and the whole character
at 1×, 2×, 4× and 5× in the running game, facing both ways.

**No Nazi or SS resemblance.** The cap is `p.round(X+4+lean+tilt, CAP, 10, 3,
C.rust, true)` with `p.rect(X+3+lean+tilt, CAP+3, 12, 1, C.paint.shade)` under
it: a 10×3 rounded crown with a 12×1 band one pixel proud on *both* sides —
symmetric front and back, so it reads as a brim or a hatband, not a peak. There
is no visor, no badge, no eagle, no skull, no wreath, no runes, no device of any
kind. There is no armband, no collar tab, no shoulder board, no belt-and-cross
strap. The only non-rust colours on him are a dull brick red (`#8f3027` /
`#6b2019`, one row on the chest and one on the cap band), blue-grey steel on the
barrel and boot caps, dull brass on the key and two buttons, and a tan painted
face. The silhouette is a biscuit-tin wind-up toy. It stays plain at 3× on a
screen — I checked at 5× and 10× as well, and there is nothing there that
resolves into insignia at any magnification, because there is nothing there.
**Clean.**

**No Metal Slug resemblance.** The nearest thing in that game is the Rebel
infantryman, whose read is a *peaked* cap with a visor, sunglasses, a tan or
olive field uniform, and a slung rifle held across the body. This character has
no peak, no visor, no eyewear (one pixel of eye, deliberately — the file notes
that two eyes in profile turn a toy into a doll), no fatigues, and a rifle held
out along the facing. No vehicle, no name, no mechanic borrowed. **Clean.**

**No Toy Story resemblance.** Not a green plastic army man: he is stamped tin
with a wind-up key, rust and flaked enamel, standing on his own boots with no
base of any kind, and the game's premise is a bedroom floor with clockwork toys
in it, not toys animating when people leave. No cowboy, no spaceman, no piggy
bank, no slinky, no potato-head, no aliens, no child, no humans. **Clean.**

One observation rather than a finding: he is 25 px of drawing against the hero's
44, so "the hero's older cousin" reads at game size as a noticeably *smaller*
toy rather than a same-manufacture one. That matches his 16×24 hitbox, which is
settled, so it is not something to change — but if the family resemblance is
meant to carry, it will have to come from shape language and the key, not from
scale.

### 5.3 — Things the round got right

- **The palette is closed.** 28 colours across the whole atlas, every one of
  them declared, verified pixel by pixel. No stray from a `fillStyle` that got
  handed a ramp — the `needCol` / `needRamp` guards in `pose.js` are doing their
  job on a second author.
- **Every pose has a baked `Hit` twin**, 15 of 15, and the flash is highlights
  only at ~10% of ink. One `drawImage` per character per frame is intact.
- **The rifle droop is the right idea, well executed.** A rifle already pointing
  at you says nothing when he decides to use it; the muzzle travelling rows
  25 → 24 → 21 → 19 → 19 and the barrel breaking the silhouette is a tell a
  player can learn. This is the best thing in the round and it should survive
  whatever happens to the key.
- **The muzzle is a mark recorded while the barrel is drawn**, not an offset
  typed beside it. Wrong frame (§2.6), right mechanism.
- **`WIND` and the wind clip are one number**, and the suite asserts it. Keep
  that check; it will matter more once the timer can be interrupted.
- **`e.fired = 0.25` is exactly the shoot clip's 15 ticks**, and `shoot`'s
  `next: 'idle'` lands as the flag expires. No seam there.
- **The cull resets `e.wind`, `e.fired` and the `Anim`.** A soldier you walk
  away from is not still winding when you come back.
- **One `Anim` per enemy, not one shared.** The reason given in the diff is
  right and the five soldiers do not march in lockstep.
- **Rate of fire measured in the running game**: 113–143 frames between shots
  (1.88–2.38 s), which is `cool` 1.5–2.2 plus the 0.35 wind, as intended — a
  16–19% reduction in rate of fire in exchange for the telegraph. That is a
  defensible trade and I would not change it.
- **The hero still wins the frame.** Peak luma 250.5 against 205.3, 69 near-white
  pixels against 11, 767 ink against 273. The "he must lose to the hero" rule
  holds comfortably, whatever the check measures.
- **155/155 green**, and four of the thirteen new checks are genuine
  counter-examples for faults that were really there. The suite is a good suite
  with one bad check in it (§2.1).

---

## 6. What the next round should do

Shortest path first. The first three are an afternoon and they are the
difference between "the telegraph does not work" and "the telegraph works".

1. **`e.wind = 0` when he is hit** (`game.js:626`), and **`e.dir = Math.sign(dx)
   || e.dir` at the top of the wind branch**. Two lines. Closes §2.1 and §2.2,
   the only two blockers.
2. **Fix the thirteenth check so it cannot pass again.** Assert on `e.wind` and
   on the frame the bullet arrives, not on `e.anim.name`. Four lines. Without
   this, the fix in (1) is unprotected and the next round can undo it silently —
   which is exactly how this one shipped.
3. **Drive the clip from state, not from a position delta.** `rustyArt` should
   read `e.wind`, `e.fired`, `e.hurt` and whether the simulation moved him this
   tick — not `e.x - e.wasX` inside `draw()`. Closes §4.1, and uses `Anim`'s
   `carry`/`sharesPhase` so the march stops restarting.
4. **Take the muzzle off the pose being drawn.** Either request the flash in
   `update()` and place it in `drawEnemy` the way the player's works, or advance
   the clip before firing. Closes §2.6.
5. **Repaint him off the floor.** Five hex values. This is the biggest visible
   improvement per minute anywhere in the round: he currently sits inside ten
   luma of 25,000 pixels of floor and shelf. Closes §3.2.
6. **Make `wind1` cost something.** The plant — feet together, a visible stop,
   one row of settle — so the telegraph is 21 ticks of information rather than
   14. Closes §2.5.
7. **Either animate the key or stop calling it the tell.** If it moves: the bow
   needs more than two width states, which at this size probably means drawing
   three or four explicit bow shapes rather than deriving `rx` from `|cos|`. If
   it does not: rewrite the header, and spend the pixels on the rifle and the
   lean instead. Closes §3.1.
8. **Give the march a foot lift and six distinct silhouettes.** `HIP` needs
   `bob` or its own lift, the legs need a gap at full stride, and `march3` must
   stop being `march6`. Change the suite's march check to all-pairs. Closes
   §3.3 and §3.4.
9. **Two or three frames of idle**, so a pinned soldier is not a frozen image.
   Closes §3.5.
10. **Wire him into `soldier.html`.** `Rusty.clipList` is already there. This is
    the instrument that would have caught items 7, 8 and 9 before they shipped,
    and it has to exist before the next seven characters are drawn. Closes §4.4.

### What I would not spend a round on

- **The 21-tick number.** It is tuned against an argument that does not describe
  the mechanic (§2.3) and against a counterplay that is not available (§2.4).
  Fix what the tell *buys* first; re-tune afterwards, with the numbers meaning
  what they say. Changing 21 now is guessing.
- **The corpse and tipping drawings.** PASS5 put them in phase 3 and they belong
  there, but they belong in the round that redraws the mouse and the jack, so
  all three deaths come out of one palette. Patching the rusty soldier's corpse
  alone would be the second half of the seam §4.2 describes, not the close of it.
- **A richer or taller drawing of him.** The resolution is settled and he fills
  his 16×24 box exactly. He does not need more pixels; he needs the ones he has
  to be a different colour from the floor and to move.
- **The 1.5-luma contrast margin.** The check is weak (§3.6) but the
  relationship it is protecting is comfortable — 45 luma at the peak. Fix the
  instrument when something else touches that file; do not re-balance the
  character over it.
- **The off-screen draw cull** (§4.3). Nothing is slow. Phase 7, and only if
  something feels slow.
- **Anything about patrol widths, the spread gun's placement, the difficulty
  curve or the evenly-spread toys.** §3.5 brushes against the first of these and
  §2.4 against the last. They are phase 5 by the plan's own structure, they
  change how the level plays rather than how it animates, and deciding them now
  would be deciding them before the four remaining characters exist.
- **`RUN`, the controls, the resolution, sound.** Settled, settled, settled,
  phase 4.

---

## 7. Summary table

| # | finding | phase | cost |
|---|---|---|---|
| 2.1 | a non-lethal hit resets the tell's drawing and not its timer | 3 | **blocker** |
| 2.2 | `e.dir` is frozen through the wind; he fires out of his own back | 3 | **blocker** |
| 4.1 | the march snaps to standing for 3 frames in every hit-stop | 3 | high |
| 3.2 | he is painted within 3–9 luma of the floor and shelves | 3 | high |
| 2.3 | the "67 px of running room" argument does not describe the mechanic | 3 / 5 | high |
| 3.1 | the key does not turn; the rifle is the tell | 3 | medium |
| 2.4 | the tell cannot be punished at the reaction time it budgets for | 3 / 5 | medium |
| 3.3 | 2 of 6 march frames identical; 3 silhouettes, not 6 | 3 | medium |
| 2.5 | the first 7 ticks of the tell change 27 px, all of them rifle | 3 | medium |
| 4.2 | the corpse shares no colour with the living toy | 3 | medium |
| 3.4 | no foot leaves the ground; no knee; legs never separate | 3 | medium |
| 2.6 | muzzle flash and bullet come off `wind3`, not the drawn frame | 3 | low |
| 3.5 | a pinned chasing soldier plays a one-frame idle | 3 / 5 | low |
| 3.6 | the contrast check measures mean luma, margin 1.8% | 3 | low |
| 4.4 | the showcase was never wired to him | process | low |
| 4.3 | `drawEnemy` runs with no camera cull | 7 | nil today |
| 4.5 | blit convention drifts from the hero's | 3 | nit |
