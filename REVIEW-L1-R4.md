# Review of level 1, round 4 (stage R2 part 2: rulers, ducts, key, pins, checkpoint, toy box)

Lens: art and readability. Reviewer: an independent game designer, in a fresh session.

How each finding was judged:
- *measured*: pixels read with `getImageData`, the suites, the bots, `draw()` timed, a deliberate break;
- *stepped frames*: `update`/`outroStep` stepped by hand and stills read off the canvas at 2–4×;
- *real-time preview*: the game running in the browser pane;
- *opinion*: taste, for Fahad.

Both viewports were looked at: desktop, and 740 × 360 touch after a reload.

A disclosure: while reading `ROOM-PLAN.md`'s R2 stage text (after my cold pass and after reading the code), I printed a line range that ran on into the "R2, part 1" and "R2, part 2" write-up blocks, which I was not meant to read. My cold notes were already written by then, and every finding below rests on the code, stills or measurements, not on that text.

## Suites

All 342 checks pass. I ran each suite alone in one page, and the challenge suite in a fresh page.

| Suite | Result |
|---|---|
| room | 15/15 |
| teach | 13/13 |
| desk | 23/23 |
| game | 74/74 |
| feel | 37/37 |
| soldier (art) | 38/38 |
| rusty | 21/21 |
| mouse | 19/19 |
| rescue | 13/13 |
| jack | 23/23 |
| audio | 38/38 |
| challenge (bots) | 28/28 |

## The gate: are the bots unchanged to the frame?

**Yes** (*measured*).

How I checked:
1. I exported tag `l1-r3` into `_mut/r3/` and the working copy into `_mut/r4/`, each with a `<base href>`.
2. I loaded each as a fresh top-level page and ran `runChallengeTests` first, with nothing before it.
3. I compared the 28 result lines as strings.

They are **identical, character for character**. That covers walker, sprayer, careful and person on seeds 1–6: times, collapses, wind lost, toys, shots, x reached and ranks.

Only `game.js` and `test-room.js` differ from the tag (CR/LF aside). The new code touches no collision: `stepBoxLid` only writes `boxLid.slide`, which only drawing reads. `_mut/` is deleted.

## First impressions (cold, before code)

- **The ducts read as holes at once.** Each is a dark slot with lit steel lips at the boards, sides fading into the dark, and a faint seam deep inside. It's the best thing this round.
- **The rulers read as flat strips to stand on.** They are steel with dark tick marks along the top and a shadow under them. They are thin (6 px), but bright enough against the lavender wall. I did not read them as blades.
- **The grille** is a small grey slatted panel by the last duct, slanted and dim. I read it as the duct's grille, but also as a small mesh crate.
- **The key** is a brass butterfly wind-up key, and it is unmistakable.
- **The pin** has a coloured head on the floor and a steel needle up. It reads as a hazard.
- **The checkpoint** is a yellow pencil in a pink rubber.
  - Untouched, a cream strip of paper hangs furled beside it.
  - Touched, a white banner flies out.
  - The shape changes, so it can be told apart without colour.
- **The toy box, shut,** is a tall cream card with red bands and a washed-out print of the hero. It reads more as a poster or a door than as a box. Open, it is a dark doorway in a cream frame. No writing.
- **Touch, 740 × 360:** the rulers are still legible, and the ducts sit clear between the bottom pads.

## Findings

### 1. Should-fix: the box is drawn open at the front, but he goes in and comes out through its top (*stepped frames*)

What the code draws:
- The lid, with the print, is the box's **front face**. It slides right, off that face.
- Under it, `drawToyBox` paints a dark well with a card insert, **facing us**.

What happens on the clear, stepped with `outroStep` at t = 0.12–2.92 s:
- He jumps up in front of the open front.
- He then drops **behind the box's top red band**, so its top edge is what hides him.
- For about 0.8 s he is nowhere to be seen, though the dark well is open towards the camera and he is meant to be in it.
- He then pops up **out of the top** to the waist, above a box whose front is open.

So the box shows two different openings in one second. A front-opening box would show him inside it. A box you hop into from above needs its opening on top.

Most players won't name it, but it is on every clear, the level's last image, and the item was this round's.

**On the builder's change (standing on end): partly right.**
- **For it:**
  - a box taller than the hero is a clearer goal than a long low one;
  - the print faces the camera.
- **Against its stated reason** ("a flat box would show him lying on the floor"): a flat box about 24 px tall, seen front-on, hides a standing 40 px soldier to the waist. That is the plan's picture, and his hop-and-pop already fits it.

**Fix, either way:**
- *On end:* make the opening agree with the sequence. Either he steps into the front well and is seen in it, dark, or the box opens at its top.
- *Flat, as planned:* hop in over the rim, pop up to the waist.

Which one is Fahad's call. This is listed as finding 1 because the current mix is wrong whichever he picks.

### 2. Should-fix: the `[duct]` check does not measure the grille it names (*measured, deliberate break*)

The check claims "the grille … leans at the back: 0.6 of the duct". Its condition is `36 <= Math.round(ductW * 0.6)`, which tests the **duct's** width against a constant. The grille's "36px wide" in its output is a literal string, and the brightness window is a fixed 39 × 20 px.

The break:
- I drew the grille full size (`w = 60, h = 34`) in a copy;
- `[duct]` still passed, still reporting "grille 36px wide … brightest luma 115".

**Fix:** measure the grille's own extent from the pixels it paints (or its `fillRect`s, as `[flag]` does), and hold its width to ≤ 0.6 × the duct.

### 3. Nit: the grille is sized for 0.6 but lives on the 1.0 layer (*code, measured; reading is opinion*)

`drawGrille` runs inside `drawTiles`, so it scrolls with the floor. The skirting it "leans on" is in `room.js` at `WALL_F = 0.6`. So it slides along the skirting at 0.4 × the camera's speed, against rule 6 ("on a layer of parallax f, draw a thing at f times its true size") and rule 5.

Rule 7's letter is met, and it follows round 3's own prescription for the book's stacks:
- 0.6 of the duct's size;
- dim (brightest luma 115);
- bluer;
- behind the hero: he is drawn in front of it.

Its 20 px of height at the hero's feet still reads to me as a low crate he walks through.

Two cheaper improvements:
- bake it into the wall layer at the skirting, so it is honestly at 0.6;
- draw the lean as foreshortening (shorter, top darker) rather than a sideways shear. As drawn, the top is 3 px to the right, so it leans sideways against nothing.

### 4. Nit: the three ruler kinds are one kind, and it is the hazards' steel (*measured*)

`RULERS` has boxwood, blue plastic and steel, picked by hash. All three shelf runs in the level (cols 104–110 row 13, 106–110 row 11, 225–231 row 13) hash to **steel**, so the other two are never drawn.

That is luckier than it looks:
- the boxwood (`#d9bd84`, lit `#efdcab`) is close to the desk's **springboard ruler** (`#d9cfa4`, top `#efe6c2`), which throws him;
- a boxwood shelf would teach "rulers throw you".

Steel has its own echo, though: the pin needle is `#d9dde6`, and the steel's lit edge is `#e2e7ec`.

**Suggestion:** choose the kind by hand per run, not by hash. Blue plastic is the one that rhymes with no other object in the level. The material is Fahad's taste.

### 5. Nit: a wall pipe poses as a ruler's support (*stepped frames, code*)

At cols 100–106 the radiator's valve pipe (`room.js` line 150, wall layer, 0.6) slides behind the ruler ends as you walk.
- At one camera position it meets the lower ruler's left end.
- At another it meets the upper ruler's left end, capped like a post.

For a moment it reads as a pole holding a ruler up, which is the very support the plan says to draw only where honest. It's a coincidence of parallax and hard to avoid, so it's only a nit. Moving the valve a few px or the radiator's run would clear it.

### 6. Nit: the touched flag's stripes look like two lines of text (*stepped frames; opinion*)

The flown flag carries an 11 px green bar over a 7 px one. That is the universal pictogram for "lines of writing on a note". It isn't writing, and `[writing]` is right to pass it, but the room's rule is about the impression too.

One stripe, a chevron, or a plain green flag (the shape already does the telling) would avoid it.

### 7. Nit: the print hangs a couple of pixels off the box (*stepped frame, 4×*)

The printed soldier is placed at `(w - Soldier.box.w)/2 - 9`, and the clip starts at `x - 2`. On the shut box, his wind key's ring crosses the box's left edge into the air.

Clip to `x`, or shift the print right.

### 8. Nit: the print is a second hero at the hero's size (*stepped frame; opinion*)

The lid carries his own idle frame at 1:1, 0.8 alpha under a cream wash. At the goal, with him in front of it, two soldiers of the same size face the same way. The wash keeps them apart for me. The builder's own code comment records that a frame check took the lid for the hero.

Not a fix for this round. Noted for Fahad.

### 9. Nit: per-frame cost (*measured*)

Median `draw()` per call, fresh pages (r3 → r4):

| Col | `l1-r3` | round 4 |
|---|---|---|
| 40 | 108 µs | 152 µs |
| 105 | 143 µs | 220 µs |
| 250 | 155 µs | 205 µs |
| 268 | 185 µs | 173 µs |
| 292 | 288 µs | 225 µs |

The numbers are noisy, and everything is under 0.3 ms. Rule 1 holds where it applies: the ducts are baked into the floor canvas. The rulers, pins, key, flags and box are drawn live, which is fine at this size.

## Rules checked

- **Rule 1, pre-rendered:** holds for the layers (the ducts are baked with the floor). The play sprites are drawn live (nit 9).
- **Rule 3, whole pixels, no smoothing or rotation:** holds.
  - The key, pin, flag and box are `fillRect` only (`[pixels]` passes, and I read the code).
  - The key's bob and the lid's slide are `Math.round`ed.
  - The grille's lean is a whole-pixel shear, not a rotation.
- **Rule 5, one depth per object:** the grille breaks it in spirit (nit 3). The box is at one depth, but its opening is not where the hero uses it (finding 1).
- **Rule 7:**
  - The rulers are stood on, as they look.
  - The grille is 0.6 size, dim and bluer, but on the 1.0 layer (nit 3).
- **Rule 8:** nothing moving is coral or 5 × 3. The lid's red is `#c24a3f` and 52 px wide, and the key is brass.
- **Writing:** none. "TOYS" is gone, and `[writing]` spies `fillText` over 19 cameras along the level. **Round 3's blocker (finding 12) is closed.** Near-writing: nit 6.
- **Content limits:** the printed figure is the tin soldier himself: red coat, shako, plume. Nothing near the banned list.

## What earns praise

- **The ducts.** Steel lips on the boards, sides that fade, a seam deep down, baked once. They read as holes from the first frame, on both viewports, and they make the gaps a place in the room instead of missing tiles.
- **The checkpoint tells its state by shape.** It is checked by measuring rectangle reach (furled 5 px, flown 19 px), not by colour. That is the accessibility rule done properly.
- **The key** is a real pixel sprite that matches the one on his back. It was a stroked circle.
- **The `[writing]` check spies the drawing call itself** across the whole level, so no future word can sneak back in.
- **The lid is stepped in `update()`, not in `draw()`,** with the reason written down. That keeps every frame check honest.
- **The bots are identical to `l1-r3`,** to the character.

## Ideas for Fahad (not for fixing)

- If the box stays on end, a narrow dark side face (two or three pixels of the box's depth) would make it read as a box, not a card, while it is shut.
- The ruler's material could be chosen for what it says: blue plastic (a school ruler, rhymes with nothing dangerous) for every shelf, and keep the boxwood colour for the springboard alone.

## Verdict

**Round 4 passes its gate.**
- The bots are unchanged to the frame against `l1-r3`.
- All 342 checks pass.
- Round 3's blocker ("TOYS") is closed, and a check now guards it.
- No collision moved.
- The rulers read as things to stand on, the ducts as holes, the key, pin and checkpoint as what they are, and the checkpoint's state reads without colour.

**Two should-fixes:**
1. The box opens at its front, but the clear sequence uses its top (finding 1). Standing it on end is defensible, but the builder's reason for it does not hold, and the opening must agree with the hop. Fahad picks the version.
2. `[duct]` passes with the grille at full size: it does not measure the grille (finding 2).

**Seven nits.** The most useful are the grille's layer (3) and choosing the ruler material by hand (4).
