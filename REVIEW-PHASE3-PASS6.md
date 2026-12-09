# Phase 3, round 6 — the friend, the cheer, and a check that was thrown away

`d61bc38`, "Phase 3, round 6: the friend, the cheer, and a check I threw away".
Reviewed 9 December 2026 against `d03f36d`, against the round-5 review, and
against `QUALITY-PLAN.md`.

Everything numbered below came out of the running build on `localhost`, driving
`tick(dt)` → `draw()` → `afterDraw(dt, held)` by hand, compositing into a
separate canvas, reading pixels off the baked atlas and off the game canvas,
and — where a check is in question — rebuilding `rescue.js` from source with
the fault put back and re-running the suite against it. Where I quote a number
it came from the build, not from a comment.

All seven suites are green on a cold page with no console errors:
**71 + 12 + 23 + 19 + 21 + 37 + 36 = 219/219**, the count the commit claims.
The showcase opens on all five characters and `soldier.html#rescue` lists all
five rescue clips.

---

## 1. Verdict

**Round 6 cannot be signed off, and phase 3 cannot close with it.** Three
things, in descending order of how much they matter, and the first two are the
phase's own recurring lesson wearing its sixth and seventh costume.

**The spring-up is genuinely good.** `rise1`→`rise5` — ears first, then the
body, then an overshoot and a settle — is the best three-quarters of a second
of animation in the game after the hero's own run. At 1× on the shelf, with
the player standing next to it, a yellow lump that was asleep unfolds into a
rabbit and you can read every stage of it. The decision to make `slump` one
frame is right and the drawing earns it: closed eyes plus total stillness in a
level where nothing else is still is a clear, cheap, wordless signal. The `next`
chain works exactly as advertised — `set()` is called once, on the touch, and
the clip table carries the other three handovers. That part of the round is
done and done well.

**What the round cannot keep:**

1. **The salute does not read.** At its apex — `arm: 3`, held for 19 of the
   salute's 32 ticks — the raised paw contributes **four pixels** of silhouette
   above the eyes, because it is drawn *inside the head's own outline* in the
   head's own tin colour. The whole gesture adds **23** silhouette pixels
   against the resting pose, which is **fewer than the 30** that `arm: 2` adds
   one frame earlier. The salute peaks in its approach frame and collapses into
   the body at the top. This is the ear fault — *an ear drawn behind a body is
   still an ear as far as a pose table is concerned* — committed a second time
   in the same character, in the frame the whole character exists for. §3.

2. **Both checks written against this round's two screenshot-found faults pass
   against those faults.** I put each fault back and re-ran the suite:
   - the ear check scores slump1 at **4** against a bar of `< 4` with the ears
     deleted and replaced by a stub inside the body — it passes, 12/12 green.
     The commit says "the ear check reads 0 against the broken drawing". It
     reads 4. All six pixels it counts on the *shipped* `slump1` are **black
     contour at x=23**; not one of them is an ear.
   - the salute-contact check passes with **no arm in the drawing at all** —
     its window starts one pixel inside the head, so the head's own pixels
     satisfy it. It cannot fail.
   This is worse than having no checks there, because the file states in
   writing that "both checks were confirmed red against the broken drawing".
   §4.

3. **The cheer has no check of any kind, and it is missing from `clipList`.**
   `Soldier.clips` has 13 entries; `Soldier.clipList` has 12. The showcase —
   which drives entirely off `clipList` and promises "the contact sheet at the
   bottom for every frame at once" — lays out **70 of 75 poses**, and the five
   it omits are `cheer1`–`cheer5`. That is the phase-1 fault repeated verbatim,
   eight lines under the comment in `soldier.js:1113–1116` that describes it:
   *"They were built and then left off this list … and the newest work in the
   character was the part nobody could see."* The other four characters are
   complete. Nothing in any suite asserts that the cheer plays, or that the
   hero is visible on the clear screen; put the panel back to 0.78 or delete
   the second blit and all 219 checks stay green. §5.

Beyond the hold: the rusty soldier's corpse repaint is good work and the
numbers behind it check out (§7); the jack's lifted invariant is a real
strengthening and I confirmed it goes red (§6); and the decision to throw the
corpse-legibility check away was **defensible but premature** — a version
exists that passes all three shipped corpses by a wide margin and fails a
camouflaged one, and I built and measured it (§8). The one thing the discarded
instrument was right about that the round then talked itself out of is in §7.3:
the corpse's background is **75% wallpaper, not floor**, and the repaint
optimised the rifle against the 25%.

---

## 2. How the rescue toy reads, walking into it

Driven in the real game: `reset()`, player placed west of the toy on its shelf,
`keys.right` held until `t.freed`, then released, 220 ticks, cropping a 38×42
window of the live canvas around the toy's frame at each new pose.

The chain runs exactly as claimed: `slump → wind → rise → salute → idle`, one
`set()`, 76 ticks of animation (26 + 18 + 32). The three things the brief says
the animation has to say, scored honestly:

| it has to say | does it | why |
|---|---|---|
| *this toy has run down* | **yes** | closed eyes, total stillness, folded body. Reads at 1×. The best decision in the file. |
| *you have wound it* | **no** | the only thing that moves for the first 16 ticks is a **5-pixel** brass mark, and the first 4 of those ticks change **nothing at all**. §2.1 |
| *it is thanking you* | **no** | the apex of the salute is 4 pixels of silhouette inside the head's outline. §3 |

### 2.1 The winding is five pixels, and it opens with four ticks of nothing

`slump1` and `wind1` are **pixel-identical** — `differ() === 0` over the whole
32×36 frame. So the `wind` clip opens with 4 ticks in which literally nothing
on screen changes after the player has touched the toy.

After that, measured as changed pixels between consecutive drawings out of the
~210 the toy occupies:

```
slump1 -> wind1    0 px      (identical)
wind1  -> wind2    9 px
wind2  -> wind3    8 px
wind3  -> wind4    7 px
wind4  -> wind5   76 px      <- eyes open, ears lift: the first readable change
wind5  -> wind6  199 px
```

Every brass pixel in every one of the 19 drawings is a count of exactly **5**.
In `slump1`/`wind1` those 5 are a one-pixel-wide vertical bar at x=9, rows
28–32, hard against the body's left edge at x=10. In `wind2`–`wind4` they
spread across a 5×3 box. I confirmed they are not occluded by the hero on the
touch frame — all 5 reach the screen — but 5 pixels is 1.7% of the toy's 300
on-screen pixels, and it is carrying 16 ticks (0.27 s) on its own.

The comment in `rescue.js` calls this "a deliberate hold … the same trick as
the jack's lid knocking before anything comes out of the box". The jack's knock
moves a **twelve-row lid**. This moves five pixels. A hold is only a beat if
the player can see what is being held; from where the player stands this is the
toy not reacting for a fifth of a second after they walked into it.

It is cheap to fix without touching the structure: give `wind1` a visible
difference from `slump1` (one row of settle, an ear twitch, a single frame of
the whole toy jolting as the spring catches), and make the key a 2-pixel bar or
put a brass glint on the frame the key passes vertical. The six-frame hold can
stay.

### 2.2 The atlas bakes 21 poses and 19 drawings

Two cross-clip duplicate pairs, byte-identical:

```
slump1 [slump]  ==  wind1  [wind]
rise5  [rise]   ==  idle3  [idle]
```

`rise5 == idle3` is harmless — a settle frame that happens to equal a breath
frame. `slump1 == wind1` is §2.1. Both slip past "no clip holds the same
drawing twice", which is all-pairs *within* a clip. The chain check's detail
line — "21 of 21 drawings seen in one rescue" — is therefore true of the pose
table and overstates the art by two.

---

## 3. The salute: the gesture is inside the silhouette

This is the finding I would most want on the first page.

### 3.1 What is actually drawn

`arm: 3` resolves to shoulder (20, 21) → elbow (22, 22) → paw (18, 10), with
`p.rect(pxA - 1, pyA, 2, 2)` in `C.tin.light` for the paw itself. The head is a
disc of radius 4 centred on (15, 13), so it occupies x 12–18 at row 10. **The
paw is drawn on top of the head**, in a tone one step up the same ramp the head
is painted in.

Alpha maps, `sal3` against `idle1` (x 8–26):

```
       idle1                        sal3
 9  ..o.TTTTTT.o.......     9  ..o.TTTTTT.........
10  ....BBBBBBLo.......    10  ....BBBBBBLLo......
11  ....BBBBBBL........    11  ....BBBBBBBL.......
12  ...LWDBBWDBLo......    12  ...LWDBBWDBBLo.....
13  ...BDDBBDDBLo......    13  ...BDDBBDDBBLo.....
14  ...BBBBBBBBLo......    14  ...BBBBBBBBBL......
15  ....BBBPBBLo.......    15  ....BBBPBBBBDLo....
16  ....BBBBBBLo.......    16  ....BBBBBBL.DLo....
17  ....sssssB.........    17  ....sssssB..DL.....
```

(`B` = tin.body, `L` = tin.light, `D` = tin.dark, `o` = contour, `T` = tin.lit,
`W` = white gleam, `P` = blush.)

The salute's entire visible contribution at head height is: **one extra column**
at rows 10–14, and a detached 2×3 nub at x 20–21, rows 15–17, separated from
the head by a gap at x 19. That nub sits beside the jaw, not at the brow.

### 3.2 Measured, by baking `arm` 0–3 with every other parameter held

```
          new silhouette px     of which above the body top (y<18)     at the brow (rows 10-13)
arm 1              9                          0                                 0
arm 2             30                         11                                 0
arm 3             23                         12                                 4
```

Three facts fall out of that table:

- **The apex is a smaller gesture than the frame before it.** `arm: 3` adds 23
  new pixels; `arm: 2` adds 30. The salute reads at its strongest on the way
  up and then shrinks.
- **The paw at the brow is four pixels**, one per row, 10 through 13 — a single
  bump on the right edge of a head that is 12 px wide, in the head's own
  colour family.
- `arm: 2` is visible at 1× and `arm: 3` is not. I have the in-game strip:
  in `sal2` there is a clear paw out beside the head; in `sal3` and `sal4` it
  has gone into the head and all that is left is a nub at jaw height.

### 3.3 And the apex is the frame that is held

```
salute = [['sal1',4], ['sal2',4], ['sal3',5], ['sal4',14], ['sal5',5]]  = 32 ticks
```

`sal3` and `sal4` are both `arm: 3`; they differ by **8 pixels**, all of them
the key. So **19 of the salute's 32 ticks (59%)** are the pose in which the
gesture is inside the silhouette, and 4 ticks — `sal2` — are the pose in which
it is outside it. The comment says "Three frames up, a hold, two down. The hold
is most of it: a salute that goes up and comes straight back down reads as a
scratch." The hold is most of it, and the hold is the invisible one.

### 3.4 What went wrong, and it is instructive

The commit is right that the first version failed: a paw three pixels clear of
the head reads as holding something up for inspection, and "a salute is defined
by CONTACT". The fix overcorrected from *3 px clear* to *2 px inside*. Contact
in a silhouette means the paw touches the head's edge **from outside it** —
sharing one or two columns, with the arm's run to it reading as an arm. The
target wants to be around x 19–20 at rows 10–11, with the limb's outer edge
clear of the head from the elbow up, so the drawing gains a visible wedge
between the arm and the ear.

That is not a big change. But a salute that the player cannot see is the same
deliverable failure as a wheel that turns in the atlas and sits buried in the
floor, and it is in the one frame the character was built to reach.

---

## 4. Both new checks in `test-rescue.js` pass against the faults they were written for

Method: fetch `rescue.js`, rewrite it in memory with the fault restored,
re-evaluate it, swap the rebuilt `sheet`/`poses`/`clips`/`palette` onto the
global `Rescue`, re-run `runRescueTests()`. A null mutation (rebuild, no
change) reproduces 12/12 and 21 poses, so the harness is sound.

### 4.1 The ear check measures the body's outline, not the ears

`earless = earRows.filter(r => r.outside < 4)`, where `outside` counts drawn
pixels at `x < bodyL - 1` or `x > bodyR + 1`, i.e. outside x 9…22.

The flopped ears in `slump1` are drawn at **x 9–11 and x 20–22**. The band the
check excludes is **x 9–22**. The ears are entirely inside the window the check
treats as "body". Enumerating the six pixels it does count on the shipped
`slump1`:

```
(23,26) contour   (23,27) contour   (23,32) contour
(23,33) contour   (23,34) contour   (23,35) contour
```

Every one of them is `#0a0c14`, the contour of the body and the near foot.

**Mutation:** replace the flopped-ear block with a 4×2 stub at `headCy + 1`
inside the body — the fault the commit describes. Result:

```
ok   [ears] the ears break the body outline in every pose, slumped included —
     slump1 4px clear of the body, wind1 4px, wind4 7px, rise1 8px, rise3 19px,
     idle1 4px (drawn at headCy+1 they were inside the body and this read 0)
12/12 passed
```

`slump1` scores **4** with no ears on screen, and the bar is `< 4`. The
remaining four are the same contour pixels at (23, 32–35). The parenthetical
"(drawn at headCy+1 they were inside the body and this read 0)" is printed
unconditionally from a string literal; it is not a measurement and it is not
true.

Note also that `idle1` scores **4 in the shipped build** — the check is
one pixel of body contour from failing on a pose with two eight-row ears
standing straight up.

**What it should measure.** Not "pixels outside a hard-coded column band" but
"pixels outside the body as drawn". Bake the same pose twice — once normally,
once with the ear block suppressed, exactly the way `test-mouse.js:216` already
bakes `bareSheet` with the body omitted — and require the ear-only difference
to exceed N pixels *and* to lie outside the alpha of the ear-less bake. That is
immune to where the body happens to be and it cannot be satisfied by contour.

### 4.2 The salute-contact check cannot fail

```js
let headR2 = 0;
for (let x = F.w - 1; x >= 0; x--) if (alphaAt(idlePx, x, brow) > 8) { headR2 = x; break; }
let touches = false;
for (let x = headR2 - 1; x <= headR2 + 2; x++)
  if (alphaAt(salutePx, x, brow) > 8 || alphaAt(salutePx, x, brow - 1) > 8) touches = true;
```

`headR2` is the head's own right edge at the brow (x = 18 in this build). The
scan therefore starts at **x = 17, which is inside the head**, and any drawing
with a head satisfies it.

**Mutation A** — paw three pixels clear, `pxA` third entry `bx + 10` → `ax + 3`,
the exact fault the file names:

```
ok [salute] the salute puts an arm across the brow that the idle does not have
   — 41 pixels present in sal3 and absent from idle1 …
ok [salute] and the paw touches the head rather than hovering beside it
   — head's right edge at the brow is x 18; sal3 has toy pixels within two of it
12/12 passed
```

Worse than a false negative: the first check *rewards* the broken drawing
(41 added pixels against the shipped 23), because an arm held out in mid-air
adds more non-head pixels than an arm tucked into the head.

**Mutation B** — delete the raised arm entirely (`if (arm <= 0)` → `if (true)`,
so every salute pose draws the paw at its side):

```
FAIL [salute] the salute puts an arm across the brow … — 0 pixels …
ok   [salute] and the paw touches the head rather than hovering beside it
FAIL [clips] no clip holds the same drawing twice — salute: sal1=sal5
10/12
```

The contact check is still green with **no arm in the drawing**. It is
measuring that the toy has a head.

The first of the pair is not useless but it is far looser than it reads: its
own detail line reports it is counting "above row 34" — `headBot` resolves to
34, the bottom of the frame, not the bottom of the head, because the loop that
computes it walks columns 15–16 all the way through the body to the feet. So it
is a differential over the entire right half of the sprite, which is why an arm
anywhere at all satisfies `added >= 6`.

**What it should measure.** The contact the comment describes: that the paw's
pixels are *adjacent to but outside* the head's silhouette. Bake the pose with
`arm: 0` as the reference (not `idle1`, which also differs in key and squash),
take the arm-only pixel set, and require (a) at least M of them above the head's
own bottom row, and (b) at least one of them orthogonally adjacent to a
reference-pose head pixel while not being one. Mutation A then fails on (b) and
mutation B fails on (a).

### 4.3 The `doc` check does not check the doc

```js
rec('doc', 'the tick count the comments quote is the one the clips add up to',
    whole === 76,
    `wind ${windTicks} + rise ${riseTicks} + salute ${salTicks} = ${whole} ticks ` +
    `(${(whole / 60).toFixed(2)}s), quoted as ${whole} in game.js and rescue.js`);
```

It asserts a literal against the clip table and reads **no comment at all**. The
detail string interpolates `whole`, so it will report "quoted as 76 in game.js
and rescue.js" whatever the comments say. And as shipped it is false:
`game.js:999` says 76; **`rescue.js` does not quote the figure anywhere** —
`grep -n "76" rescue.js` returns one hit and it is the hex digits of
`#8a6f2c`. The round fixed the "96 ticks" in `game.js` and deleted rather than
corrected the one in `rescue.js`, leaving the check's own claim stale.

If the intent is to tie comments to the build, the check has to read the source:
fetch `game.js` and `rescue.js`, regex out `/(\d+) ticks/` near the word
"salute" or "rescue", and compare. That is five lines and it would actually
catch the class of fault this round admits to committing for the fourth time.

---

## 5. The cheer

### 5.1 The clip itself is worth having, and the loop is the right call

Five poses, 5 + 4 + 6 + 5 + 7 = **27 ticks**, 2.2 hops a second. That is lively,
not stuck: the rifle sweeps through roughly 36° and back, the plume lags a
frame, the legs tuck, the key turns a full revolution across the hop. Two of the
five frames are grounded (12 of 27 ticks), which is the right proportion — it
doesn't read as floating. A looping hop beats a held pose here; the argument in
the comment is correct and the result on screen supports it.

### 5.2 But the rifle does not clear his shako, and the comment says it does

> *"so the barrel clears the top of his shako and lies along the sky"*
> — `soldier.js`, and the same claim in the commit and in `QUALITY-PLAN`.

Measured off the atlas, topmost navy pixel (the shako crown) against topmost
steel pixel (the barrel), per pose:

```
            cap crown   barrel top   barrel below the crown by
cheer1          21          14            -7   (above - but diagonal across him)
cheer2           7          11            +4
cheer3           4           9            +5
cheer4           8          10            +2
cheer5          20          14            -6
idle1           13          19            +6
```

In the three lifted frames — which are the hop — the barrel's highest pixel is
**2 to 5 rows below the top of the cap**. It does not lie along the sky; it lies
across his head. The only frames where it is above the cap are `cheer1` and
`cheer5`, the two grounded ones, where it is diagonal.

The related claim "The grip comes IN to x 24–31 across the hop" is also wrong
against the build: `gun.x` across the five poses is 31, 28, 28, 28, 30. No cheer
pose uses 24.

### 5.3 The real cost of holding it there: his face

Face-ramp pixels per pose:

```
idle1 65   run1 63   aim 63
cheer1 21   cheer2 20   cheer3 34   cheer4 45   cheer5 33
```

**Through the cheer he shows 31–69% of the face he shows everywhere else**, and
in the two frames worst affected, under a third. The rifle's grip and receiver
sit across his eyes. At 8× on a flat background it is obvious; at 1× it reads
as a figure whose head has gone muddy for the duration.

He is the only character in the cast with a face, and the clear screen is the
one moment the player has nothing to do but look at him. Dropping the barrel a
few rows — or raising it those 5 rows so it genuinely clears the crown, which is
what the comment already says it does — buys the face back without touching the
hop. The suite's own `capBrim`/`headTop` marks mean a "no pose hides more than
half the face" check is three lines in the same loop that already walks every
pose.

### 5.4 The fix to the clear screen works, and the reason given for it is wrong

The hero is now visible on the clear screen — I drove the real goal touch and
screenshotted it, and he is the one undimmed thing on the frame. Good.

But:

> *"The dim still has to be here: the statistics are white 13px text over a lit
> wooden floor and they are unreadable without it."*

The clear screen is deterministic — the goal is at x 2714 and the camera clamps
at 2160 — so there is exactly one backdrop to measure. The text occupies roughly
x 150–490, y 136–212, and **every pixel of that region is wallpaper**; the
floorboards start at y ≈ 288. Measured over the 25,840 pixels of that region,
WCAG contrast of white against the backdrop:

```
                    median      99th pct    worst
undimmed            10.45:1      7.64:1     7.56:1
0.60 panel          15.43:1     13.88:1    13.83:1
0.78 panel          16.97:1     16.15:1    16.12:1
```

White 13px text over the **undimmed** frame is 7.56:1 at its worst, above WCAG
AAA for normal text. The text was never the reason for the panel and it is not
the reason now. The panel is doing something real — it separates a frozen world
from a results screen — but the sentence justifying it is a measured-sounding
claim the build contradicts, which is the thing this project keeps catching
itself at. Say what it is for.

### 5.5 Nothing checks the cheer, and the showcase cannot show it

Covered in §1.3. To put numbers on it: `Object.keys(Soldier.clips).length === 13`,
`Soldier.clipList.length === 12`, `Pose.posesOf(Soldier.clips).length === 75`,
`Pose.posesOf(clipList)` → **70**. Missing: `cheer1`–`cheer5`. Rusty, mouse,
jack and rescue are all complete (5/5, 4/4, 7/7, 5/5 clips listed).

`test-soldier.js` has 36 checks. Its `[play]` group covers idle, shoot,
runShoot, rise/fall/land, hurt and collapse. There is no `[play]` check for
cheer, and no check anywhere that `state === 'clear'` puts the hero on screen.
The generic sheet checks — "no upright pose lifts the shako off his head",
"no pose asks for a hand his shoulder cannot bring within reach" — did their job
and rejected the first two attempts, which is the suite working. But the fault
this round actually found by screenshot was *invisibility*, and the fix for it
has no guard. Two checks close that: one asserting `clipList` covers `clips`
(generic, applies to all five characters, would also have caught the phase-1
bridges), and one that drives the goal touch and asserts the hero's pixels
differ from the dimmed backdrop by more than the panel alone would leave.

### 5.6 A shake running when the goal is touched freezes forever, and now shows a double hero

`Fx.update(dt)` is called only from `update()`, and `update()` returns
immediately when `state !== 'play'`. So any shake still in flight when the level
clears never decays. Reproduced:

```
play   {"x":0,"y":3}
clear  {"x":0,"y":3} t=2.50
clear  {"x":0,"y":3} t=2.50      ... for ever
```

That was a cosmetic oddity before this round (the whole world sat 3 px low).
Round 6 makes it visible, because `drawHud` blits the hero a second time
**without the shake offset**:

```js
Soldier.sheet.blit(ctx, art.anim.pose(), player.facing,
                   Math.round(player.x) - Math.round(cam.x), Math.round(player.y));
```

while `draw()` has translated the world copy by `(sx, sy)`. The result is two
heroes 3 px apart, both drawn every frame, for as long as the clear screen is
up. I have the screenshot.

Reachability is narrow but real: `game.js:635` fires `Fx.shake(2.5, 0.09, 0, 1)`
on a hard landing, and the goal test at `game.js:711` runs later in the *same*
`update()`. A player who lands within ~17 px of the goal's left lip and walks in
during the next 5 frames gets it; so does a player hit at the goal
(`game.js:1131`). Fix either by passing `sx, sy` to the HUD blit or by zeroing
`Fx` when `state` becomes `clear`. The second is better — the frozen shake is
wrong on its own account.

(Also, minor: the world copy honours the invulnerability flicker and the recoil
`shove`; the HUD copy honours neither. Harmless while the HUD copy is always on
top, but it means the hero on the clear screen is drawn from two different
rules.)

---

## 6. The jack's sealed invariant — good, and it goes red

Lifting the invariant from frames to clips is strictly stronger and I confirmed
it is not decorative. Patching `jackArt` to leave `hurt` running while
`e.state === 'hide'` — round 5's actual bug:

```
FAIL while it cannot be shot, only a sealed clip is ever playing
FAIL and the measured set covers every pose those clips declare
FAIL while the jack cannot be shot, there is nothing out of the box to shoot at
FAIL and no head, cap or spring shows above the lid in any of them
FAIL and every drawing of every clip actually reaches the screen
18/23
```

Restored: 23/23. The enumeration-plus-cross-check structure is the right shape
and I'd like to see it used on the other characters.

The generalised corpse seam check in `test-game.js` is also real — adding one
stray `#123456` pixel to `drawFallen('t', …)`:

```
FAIL [seam] every toy keeps its own colours when it dies — rusty soldier 11/12,
     wind-up mouse 5/5, jack-in-the-box 10/10 — rusty soldier dies into colours
     its living atlas does not contain: #123456
```

I also checked the 90×48 window it draws into is big enough for all six
drawings; the widest is the jack's tipping at x 48–71 and the tallest the
jack's fallen at y 26–41. Nothing is clipped, so no colour is silently missed.
Moving it out of the character suites was the right call.

**One claim in it is wrong.** The comment says the trajectory now runs five
times "for a fraction of what one long run costs", and the commit says "for a
fifth of the ticks". The old loop was `1500` iterations; the new one is
`5 × 300 = 1500`. It is **exactly the same cost**. The phase-coverage argument
is good and stands on its own; the cost claim is a number the build does not
support.

**And one citation is stale.** `test-game.js` says box.light is the tone
"`jack.js:83-86` documents as overlapping the wallpaper ON PURPOSE". Lines
83–86 are the measured floor/wallpaper ranges; the sentence meant is at
`jack.js:99–103` ("`light` and `lit` do overlap the wallpaper's range, which is
allowed and deliberate"). Round 5 lost time to a `jack.js` comment attributing
something to the wrong soldier; line references in this repo are load-bearing
and they drift.

---

## 7. The rusty soldier's corpse

### 7.1 The numbers check out, and so does "fourteen, not thirteen"

Living atlas colours (hit twins excluded): 28. Corpse colours across
`drawFallen('t')` + `drawTipping('t')`:

```
before:  14 colours, 14 of them orphans   — including #ad7249, which exists in
                                            no literal: it is the composite of
                                            rgba(190,120,70,0.55) over #9a6b4f
after:   11 colours,  0 orphans
```

The "fourteen rather than thirteen, because a translucent fill makes a new
opaque colour that belongs to no ramp" explanation is exactly right, and it is
a good catch — that pixel was invisible to any check reading source.

Camouflage claim, measured against **every floorboard pixel in the level**
(178,662 of them, sampled by panning the camera the width of the world):

```
                        share of the floor within       share within
                        dE76 < 22 in Lab                20 luma
old torso  #9a6b4f           94.5%                        78.6%
new rust.body #5a3a2f        10.1%                        10.1%
```

The commit says 86% → 7% and `drawTipping`'s comment says 75% by luma; my
sample is the whole level rather than one strip, so it comes out a few points
higher. The direction and the magnitude are confirmed: the old torso *was*
camouflage against the boards, not merely low-contrast, and the new one is not.

`rust.body` luma 66.3 ("66, which is 37 clear" of the floor's commonest tone at
102.6 — correct). `rust.lit` 147.3 ("147" — correct). `steel.light` 146.5 and
146.5 − 132.7 = 13.8 ("a bright bar at luma 146 would sit 13 from the floor" —
correct). The thinned highlight: `rust.lit` is **25.8%** of the tipping drawing
at two rows a step and **12.9%** at one (the comment says 26% and 14%; the
first is right, the second rounds to 13).

**One number is wrong.** `drawFallen` says *"the old torso was 113"*. `#9a6b4f`
is luma **117.9** by the 0.299/0.587/0.114 weights every other file in this
repo uses — and `drawTipping`, 100 lines above in the same commit, says **118**
for the same colour. Two comments in one change give the same tone two values.

### 7.2 Does he still read as a dead tin soldier? Yes.

I killed a rusty soldier on the main floor and another on a shelf and looked at
both. He reads: a cream face with a dark eye and the shako knocked off to the
side is instantly a toppled soldier. Measured element by element, against the
real pixels where he falls (local 7×7 background mean, CIE76):

```
          old dE   new dE      old dLuma   new dLuma     old min dE   new min dE
torso      33.6     36.2          36.9       54.9            2.1        23.3
legs       25.6     25.5          21.1       42.2            3.2        16.5
face       38.0     38.4          69.1       71.5            8.4        11.3
cap        30.3     29.1          28.2       33.9           10.0        10.0
rifle      16.4     12.5          30.6       21.0           10.2        10.1
```

The body is a clear improvement — the torso's worst-separated pixel goes from
dE 2.1 (indistinguishable) to 23.3, and the legs from 3.2 to 16.5. The repaint
is a net win and I would not ask for it back.

### 7.3 Except the rifle, and this is the bit the round argued itself out of

The corpse does not lie against the floor. It lies **on** it, and it is seen
against what is behind it. I measured the ring of background pixels within 2 px
of each corpse's drawn pixels, as it falls in the real level:

```
            ring px     floorboard     wallpaper
rusty         207          24.6%          75.4%
mouse         168          21.4%          78.6%
jack          224          25.0%          75.0%
```

**Three quarters of what is behind a corpse in this level is blue-grey
wallpaper.** That is precisely what the third, discarded instrument reported —
"every toy in this level dies against the same blue-grey wallpaper" — and the
round read it as the instrument's flaw rather than as a fact about the level.

Against the dominant wallpaper tone `#3e3d59` (luma 64):

```
                              dE from the wall     luma from the wall
old rifle   #6b7280                  23.5                  49
new steel.shade #3b4252               8.8                   1
old torso   #9a6b4f                  46.3                  53
new rust.body #5a3a2f                29.6                   2
```

`drawFallen`'s comment reasons: *"a bright bar at luma 146 would sit 13 from the
floor: the bar is `steel.shade`"*. That optimised the rifle against 25% of its
background and put it at **dE 8.8 and one luma** from the 75%. Measured on the
canvas, the rifle's mean separation drops from dE 16.4 to 12.5 and its luma
separation from 30.6 to 21.0. In the screenshot it is a faint grey streak that
nearly disappears into the wall.

The same thing happened to the torso — luma 2 from the wallpaper — but there
the hue carries it (dE 29.6), which is the mouse's own argument and I accept it.
The rifle does not have that margin.

This is small and it is a one-line fix: `steel.body` (#5c6578, luma 95) or
`steel.light` separates from the wall without approaching the floor, because
the floor is not what the bar is in front of. But it is worth saying plainly:
**the instrument that was thrown away was right about this, and the reasoning
that replaced it was aimed at the wrong background.**

The same error, benignly, is in `test-rescue.js`: its one contrast check reads
`ctx.getImageData(0, 300, W, 40)` — a strip of floorboards — and its comment
says it measures "Against a REAL FRAME of the level, not against the wallpaper".
The rescue toy stands on a shelf; its background ring measures **85% wallpaper,
15% floorboard**. The verdict happens to be right either way (tin body at luma
166 against a wall at 64), but the instrument is pointed away from the thing
the character is seen against, on purpose, in writing.

---

## 8. The check that was not shipped

**Throwing it away was right; stopping there was premature.** Three instruments
that each disagreed with a screenshot differently is three pieces of evidence
that the model was wrong, not that the question is unanswerable, and the commit
itself names the missing model in one word: *mass*. That is buildable, and I
built it.

**The candidate.** For each corpse, where it actually falls: render the frame
without it, composite the corpse drawing over that one frame, and for every
drawn pixel compute CIE76 against the mean of its own 7×7 background
neighbourhood. Mark a pixel *separated* at dE ≥ 12. Then take the **largest
4-connected component of separated pixels** and require it to be at least 50% of
the drawing.

It is a shape measure wearing a tone measure's clothes, and it answers all three
failures the round recorded:

- it does not condemn the mouse, because a cool mass on warm wood is separated
  by Lab even where luma agrees;
- it does not condemn the rusty soldier's face, because it reads each pixel
  against *its own* local background rather than a sampled floor strip;
- it does not condemn the jack for `box.light` overlapping the wallpaper on
  purpose, because a sparse lit edge failing to separate costs nothing as long
  as the dark mass beneath it does.

**Measured on the shipped build:**

```
                          drawn px   largest separated mass   share
rusty soldier (shipped)      215              175              81%
rusty soldier (old paint)    215              178              83%
wind-up mouse                132              119              90%
jack-in-the-box              255              195              76%
```

All three pass 50% with 26 points of margin or better, so the bar is not tuned
to let the art through. **And it discriminates:** repainting the rusty corpse
entirely in the wallpaper's own tones takes it from 81% to **43%** — a fail —
while leaving the same 215 pixels on screen.

As a bonus it ranks the repaint correctly at a tighter bar: at dE ≥ 15 the new
rusty corpse scores 78% against the old paint's 68%, which is the same verdict
§7.2 reaches pixel by pixel.

I am not claiming this is the final form. The neighbourhood radius and the
connectivity rule both want a second opinion, and it will need a deterministic
spot per kind so it does not depend on where a bot happens to leave a body. But
"a corpse must present one connected separated mass of at least half itself" is
a defensible sentence, it is not a tuned threshold, and it would have failed a
genuinely invisible corpse. Shipping it green at 76–90% with a 50% bar costs
the suite nothing and gives the next character's corpse a tripwire on the day
it is written — which is exactly the argument the round made, correctly, for
moving the seam check into `test-game.js`.

---

## 9. Palette, IP and the new character

No concerns. The wound-down toy is a litho tin rabbit in butter yellow
(`tin.body` luma 165.7, measured; the commit says 166, `rescue.js`'s header says
"about 168") with a printed blue panel, a brass key and a pink nose. No uniform,
no cap, no insignia, no rank, no base, no military silhouette of any kind. It is
not a third soldier and it does not read as one. The salute is a bent-elbow
hand-to-brow salute from a character with no uniform, in a game whose hero is a
tin soldier — it is in-world and it is nowhere near the gesture this project has
a hard line about.

Nothing in it approaches Metal Slug or Toy Story. A wind-up tin rabbit with a
back key is 1950s Japanese and German litho-tin, which is the lineage the whole
cast is already drawn from.

Palette closure holds: 30 declared colours, no strays, and the two white pixels
are the eye gleams, which earn their exemption — they are the difference between
a toy and a toy that is awake. Four characters answering one orange room in four
directions is a real piece of art direction and the brightest-thing-on-the-floor
answer is the right one for the only character you are not meant to shoot.

---

## 10. Numbers the build does not support

Collected, since the commit asks for them. Six, of which one is in the check
that was written to catch exactly this.

1. `game.js` `drawFallen`: **"the old torso was 113"**. `#9a6b4f` is luma 117.9,
   and `drawTipping` in the same commit says 118.
2. `soldier.js`: **"the barrel clears the top of his shako and lies along the
   sky"**. In all three lifted frames the barrel's top is 2–5 rows below the
   cap's crown. (§5.2)
3. `soldier.js`: **"The grip comes IN to x 24-31 across the hop"**. `gun.x` is
   31, 28, 28, 28, 30. Nothing uses 24.
4. `game.js` `drawHud`: **"the statistics are … unreadable without it"**. White
   13px on the undimmed clear-screen backdrop measures 7.56:1 at worst over the
   entire text region. (§5.4)
5. `test-rescue.js` `[doc]`: **"quoted as 76 in game.js and rescue.js"**.
   `rescue.js` does not quote it, and the string is interpolated so it cannot
   ever say otherwise. (§4.3)
6. `test-game.js`: **"for a fraction of what one long run costs"** (and the
   commit's "for a fifth of the ticks"). 5 × 300 = 1500, the same as the 1500
   it replaced. (§6)

Plus two softer ones: `drawTipping`'s "At one row it is 14%" measures 12.9%, and
`test-game.js`'s citation of `jack.js:83-86` points eight lines short of the
sentence it quotes.

And one inside the art rather than a comment: `rescue.js`'s parameter block
documents `squash 0..2`, and `rise3` passes `squash: -1`. It works — it is the
stretch on the overshoot and it is a good frame — but the documented range is
wrong by the only pose that needs it.

---

## 11. Smaller things

- **`drawRescue` advances animation inside `draw()`.** It is the house pattern
  (`drawEnemy` does it too) and `artDt` makes it hit-stop-correct, so no
  objection — but it means a second `draw()` on the same frame advances the
  world by a frame. Anyone writing a probe that renders the frame twice to diff
  something will get the wrong answer; it cost me twenty minutes. Worth a line
  in the comment that already explains `artDt`.
- **`reset()` rebuilds the rescue toy correctly** — new object, `freed: false`,
  clip back to `slump`, `player.spread` cleared. I checked, because the chain
  test calls `t2.anim.set('slump', true)` after `reset()`, which reads like a
  workaround for state that survives. It isn't one; the line is redundant and
  slightly misleading.
- **Dead locals in `test-rescue.js`:** `gap` is computed twice and never
  asserted on; `earRows`'s `w` and `h` fields are never read. `browFilled` is
  only printed.
- **The 0.60 panel vs the hero's own invuln flicker.** `drawPlayer` skips the
  world copy on flicker frames, `drawHud` never skips. The flicker is therefore
  cancelled on the clear screen. That is probably what you want, but it is
  accidental rather than decided.
- `idle4` drops `ears` to 1, which shortens both ears by a row *and* removes
  the one-pixel outward tilt, so both ears jump a pixel inward once per breath
  cycle. At 1× it reads as a twitch and I rather like it; mentioning it only
  because it is a two-axis change where the rest of the idle is one.

---

## 12. Must change, in priority order

1. **Bring the salute's paw outside the head's silhouette** so the apex is the
   largest frame in the clip, not the smallest. Target roughly x 19–20 at rows
   10–11 with the limb clearing the head from the elbow up. The pose that is
   held 14 ticks has to be the one the player can see. (§3)
2. **Make the ear check measure ears.** Diff the pose against a bake with the
   ear block suppressed — `test-mouse.js:216` already has the idiom — and prove
   it red against ears at `headCy + 1`. Delete the parenthetical claiming it
   reads 0; it reads 4 and passes. (§4.1)
3. **Make the salute-contact check capable of failing.** Reference `arm: 0`
   rather than `idle1`, require arm-only pixels above the head's bottom row,
   and require adjacency to — not occupancy of — the head. Prove it red against
   both mutations in §4.2: paw at `ax + 3`, and no arm at all. (§4.2)
4. **Add `cheer` to `Soldier.clipList`**, and add the generic check that every
   character's `clipList` covers its `clips`, so this is the last time. (§5.5)
5. **Add one check that the cheer reaches the screen** — drive the goal touch,
   assert `art.anim.name === 'cheer'` and that the hero's pixels are brighter
   than the panel alone would leave them. Without it the fix to the dimming has
   no guard. (§5.5)
6. **Zero `Fx` when `state` becomes `clear`** (or pass the shake offset to the
   HUD blit). Today a shake in flight at the goal freezes for ever and draws
   two heroes 3 px apart. (§5.6)
7. **Give `wind1` something to show**, and widen or brighten the key. Four ticks
   of a pixel-identical drawing and twelve more of a five-pixel mark is not a
   beat the player can read. (§2.1)
8. **Fix the six wrong numbers in §10**, and either make the `[doc]` check read
   the source or stop claiming it checks the doc.
9. **Repaint the fallen rifle bar off `steel.shade`.** It is dE 8.8 and one luma
   from the wallpaper that is 75% of what it is seen against. (§7.3)
10. **Lower the barrel or raise it clear of the shako in the cheer**, so his face
    is not two-thirds hidden for the one screen where the player only looks at
    him. (§5.3)

Items 1–6 are the hold. 7–10 are the ones I would want in the same commit.

---

## 13. What signs off

The rusty soldier's corpse repaint, the generalised seam check, the jack's
clip-level sealed invariant and the five-phase trajectory, the `next` chain and
the one-frame slump, the spring-up, and the decision to put the hero back on
top of the clear screen. That is most of the round and it is good work.

Phase 3's goal — every character on one pose system with real telegraphs — is
met in structure. It is not met in the one frame of the fifth character that
the whole character was built to reach, and the two checks that were supposed
to protect this character's two known faults protect neither. Fix those and the
phase closes.
