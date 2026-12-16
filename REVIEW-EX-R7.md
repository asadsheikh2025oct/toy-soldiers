# Review: excitement round 7, layout 3, the room behind it

*Independent review, 2026-12-16. Lens: art and readability. Tree: `ex-r6`
plus the uncommitted round 7 changes (`git diff ex-r6`),
`scorecard/ex-r7-contact.png` and `scorecard/ex-r7-landmarks.png`. I changed
no project file but this one, and committed nothing. I didn't read
`ROUND-STATE.md`. Every measurement ran on copies in my scratchpad, each
served as the site's root on 127.0.0.1 and freshly loaded.*

**In short: no blockers. Two majors: one about the room, one about what
Fahad will read.**
- **The tree is right.** It changes drawing only. All 48 scorecard runs are
  identical to `ex-r6`'s, field for field. The suites give 375/378 twice,
  and the only misses are the three known ones, word for word.
- **The school bag works as a landmark.** It covers the bare stretch, it
  hides no toy at any camera, and nothing on it looks like a ledge. The rug's
  new end is clean, and both re-pinned checks catch a break.
- **M1. The slipper at 243 now looks more like a step than it did before.**
  It stands alone on open floor, 44 px tall, within jump height, with its lit
  top level with the squad wall. Taste call 12 asks Fahad about exactly this,
  and the move makes it worse without saying so.
- **M2. The pause's crossfire item says the bookcase spot "wasn't built".**
  It was built, in a copy, and measured. The round 6 log still has the row.
  Fahad is asked whether he wants a toy there without seeing that result.
- **Minors:** four wording fixes in the pause section (the key's heading and
  how his "yes" is quoted, an unmeasured claim about "spacing only", the
  aim-switch paragraph, "the middle of the level"), the bag's silhouette,
  and the shoebox. Plus nits.

**Verdict: ready to commit as `ex-r7` and show Fahad once M2's wording is
fixed, and M1 is either fixed or put to Fahad plainly with the two stills
(§8).**

---

## 1. Conditions

- **The Browser pane was hidden.** `show_pane` isn't available in this
  session, so I couldn't bring it on screen. Because of that:
  - I played by stepping frames from the console. I also watched the person
    bot's own run (seed 1) through the bag and slipper stretches, and took
    stills of it with a hook at chosen columns;
  - the stills were posted from the canvas to a local receiver in my
    scratchpad, and read at native size and at 3× zoom;
  - the `draw()` band is **not judged** (§7).
- **My copies:**
  - `head`: the project's working files;
  - `r6`: `git archive ex-r6`;
  - `m-rug170`, `m-rug155`, `m-nobag`, `m-bagfar`: `head` with one break
    each (§5).

## 2. The room's back layer

*Read in the stills, then measured.*

**The school bag (furniture, 0.72, centred on col 146):**
- **It fills the gap it was made for.** Behind the pencils, the first jack
  and the shelf pair, the wall used to show a copy of the first socket. It
  now has a single big, quiet object at the bed's depth. The colour sits
  between the wall's violet and the bed's darker plum, and nothing in play
  shares it.
- **It hides no toy.** *Measured* with `test-room`'s own `mass()` function,
  but swept across every camera position 16 px apart (the check itself uses
  only two), for every toy in cols 116–176 and 228–262:
  - the jacks at 147 and 158: 100% at every camera. Their gold rims part
    from the plum even when the box sits right on the bag's foot;
  - the runway mouse at 163: worst 78%. That matches the round's figure,
    and the bag isn't the cause (it's the rug);
  - the soldier at 257: 100%;
  - the hero standing at 142, 146 and 150: worst 97%, 90% and 94%.
- **It doesn't look like a platform.** *Read and measured.* The top is a dome
  160 px up, more than twice the jump's 62 px. The carry loop is out of
  reach, and no flat lit edge sits in the play band. The trailing strap is
  4 px high, on the floor.
- **Opinion, minor m5: the silhouette reads as a bag only second.** At play
  size it's a dark dome with a ring on top and two curved straps. My first
  read was a covered birdcage, or a bell. It's still a quiet, plausible
  bedroom object, and no rule is touched.

**The rug, ending at 166:**
- It now ends under the runway mouse's right wall (the K and P blocks at
  167–168). The shelf pair's floor is one surface, and the chair climb's
  book pile stands on bare boards. That's cleaner than ending half-way along
  the mouse's run, as it did at 155. *Read in the stills.*
- No block on 151–166 is the blue one (`[blocks]` passes).

**The slipper, moved to 243:** see M1. *Measured and opinion.*
- At 266 (stills taken on `ex-r6`), it sat behind flag 4, the X and Z
  blocks and the lip mouse's wall. The clutter in front broke it up.
- At 243, the person bot's own run shows it alone on the open floor between
  the shoebox and the squad's wall. It's a lavender block 44 px tall
  (`cm(7, 0.85)`) with a 6 px white lit top. When the hero reaches the wall
  (col 250–251), the slipper's top (screen y ≈ 256) lines up with the top of
  the wall's two-block stack (≈ 260). The two together read as a step up
  onto the wall.

**The socket stopgap is gone:**
- the loop in `room.js` now draws the first socket only;
- the contact sheet's pencils cell lost exactly the socket's 1,879 px
  (*measured*, §6).

**The bed, shoebox, grille and lamp,** left where round 5 put them:
- **The lamp:** on the desk at 221, a plain stick lamp, its shade whole.
  `[lamp]` passes.
- **The grille:** by its duct.
- **The bed:** starts at the squad's wall.
- **The shoebox (nit N3):** I agree with review 5 that it's well placed. But
  it's a flat lid with a lit edge, 76 px up, right under the desk's drop.
  Its top is 14 px over the jump. It's the other flat-topped box in the
  same 30 columns as the slipper, so look at the two together if M1 is
  fixed.

**Does the room tell you where you are?** Yes. The stretch from the door
reads in order: the radiator, the socket, the bag, the rug ending at the
chair, the desk with its lamp, the shoebox at the landing, the bed over the
squad, the grille at the gap, the corner. The bag gives the jacks' stretch a
name of its own ("by the bag"). Before, it had none.

## 3. The hard rules

*Read.*
- **No writing in the room:** the bag has no badge, label or letters, and
  `[writing]` passes. The blocks keep their single letters.
- **Pixel art at this resolution:** the bag is whole-pixel `fillRect`s in
  2 px columns. Its shadow is a 0.3 alpha fill, baked once, as the room's
  other shadows are. There's no smoothing and no redraw at a higher
  resolution.
- **No likeness:** a plain, unbranded backpack seen from behind. It looks
  like nothing in Toy Story, Metal Slug or any franchise I know. Nothing on
  the banned list.
- **The room's rules:**
  - one depth per object: the bag at 0.72 only;
  - pre-rendered: `[baked]`, 0 builds in 100 frames;
  - nothing moves.
  - **"Anything that looks climbable in the play band is climbable"** is
    the one in tension, at the slipper (M1). It's a matter of opinion, and
    it's already with Fahad as taste call 12, so I rate it major, not a
    blocker.
- No character was added or changed, so the Nazi/SS line isn't touched.

## 4. Play is unchanged

*Measured.*
- **Scorecard, both cameras, `head` and `r6` each in a fresh page:**
  - all 48 runs (four bots × six seeds × two cameras) give identical JSON,
    run by run;
  - my own FNV hash over every field of all 48 is `800ffa84` on both trees.
    It's a different hash function from the builder's 5041d8c0, so the two
    hash values can't be compared directly; the agreement is mine;
  - `DG()` is identical on both and matches the log: 6 / 4 collapses (296
    296 297 299 317 317 / 293 294 294 317), 1 section, 67% / 75%, 60.0 C /
    75.0 B, person fire held 3.5 2.6 3.8 4.6 3.4 5.1, toy on camera 54% /
    61%, careful 45.4 / 43.9 s, sprayer 2/6 / 6/6.
- **The suites, twice in one fresh page (`head`), in the prompt's order:
  375/378 on both passes.**
  - teach 23, desk 23, room 15, mouse 19, challenge 30/33, game 76, feel
    39, soldier 38, rusty 21, rescue 13, jack 23, audio 55. The same on
    pass 2.
  - The challenge failures are the same on both passes, string for string,
    and are the three known misses at the reference's figures:
    - `[sprayer]` 2/6;
    - `[rank]`: careful 100.0 A ×6; sprayer 77.5 B ×4, 30.0 D, 38.5 D;
    - `[toggle]`: planted 0 collapses, 375 wind, 129.9 s; free 13, 1450,
      290.0 s.
  - 20 minutes for both passes in the hidden pane. The audio suite is
    about half of that.
- **A person-bot run (seed 1), with my still hook,** clears with no
  collapse, as in the scorecard.

## 5. The checks, broken on purpose

*Measured, each in its own fresh page, `test-room` alone.*

| Break | Result |
|---|---|
| **the rug runs on to 170** (tests at 166): the other side of the builder's break | fails exactly the two `[floor]` checks: "top course at cols 64/65/166/167: … rgb(111,134,176)" (167 cool), and "at the right #8a9ec4" (no fringe at 167) |
| **the bag drawn, its `mark()` removed** | fails `[coverage]` alone: "11 landmarks; 13.6% … longest bare run 784px from camera x 2240 (col 125)", the builder's figure exactly |
| **the bag moved to col 196** (drawing and mark) | fails `[coverage]` alone, the same 13.6% |

- **Both re-pinned guards bite,** from both directions. They also confirm
  the builder's two breaks (the rug at 155; the bag out).
- **Nit N2:** `[coverage]` reads landmarks' recorded extents, not pixels. A
  bag that kept its `mark()` but drew nothing would pass. That has been the
  check's design since R1b, and round 7 doesn't change it. It's only noted
  because "the coverage check guards the new landmark" really means "guards
  its mark".
- **The `test-mouse` change** is a comment only (the rug's range in a note),
  so there's nothing to break.

## 6. The stills

*Measured.*
- **`ex-r7-contact.png` against `ex-r6-contact.png`, pixel by pixel, cell by
  cell:** 0, 0, 0, 0, 0, 0, **1,879** (the pencils: the socket gone), **14**
  (the toy box, noise). That's the builder's figures exactly.
- **`ex-r7-landmarks.png`:** six cells, each showing what the log says.
  - **The bag cell has the hero standing in front of it,** which hides the
    first jack's spot. My sweep (§2) covers that.
  - **The slipper cell** is taken from the far side, past the slipper. It
    doesn't show the view a player gets walking in from the landing, which
    is where M1 shows. My stills `bot-246.png` and `slip-250.png` are in the
    scratchpad (`stills\`).

## 7. The `draw()` band

**Not measured.** The pane was hidden, and this session couldn't show it.
- The round adds one baked object and moves one, so per-frame work is
  unchanged (*read*: the room is one blit per layer; `[cost]` 0.003–0.006
  ms).
- The builder's hidden figures (median 0.3 ms on both trees) are consistent
  with that, but the band is still open. It's now four rounds old (review
  6's m4). For the coordinator: measure it once with a shown pane before
  round 8, on `ex-r4` and `ex-r7` in one page.

## 8. Findings

### Blockers

None.

### Majors

**M1. The slipper's move puts it where it reads most as a step, and the
pause doesn't say so.** *Measured (height, position) and opinion (reading).*
- **What changed:**
  - at 266, it was a broken-up shape behind a flag, two blocks and a wall;
  - at 243, it's the one lit-topped low box on open floor between the
    landing and the squad;
  - its 44 px is within the 62 px jump, and its top lines up with the
    squad wall's two-block top (§2). Walking in, it reads as the first
    stair onto the wall.
- **Why it matters:**
  - the room rule says anything in the play band that looks climbable must
    be climbable. An earlier reviewer already read the slipper as a ledge
    (taste call 12);
  - round 7's own rule reading in the log covers the bag but not the
    slipper;
  - the pause tells Fahad the move fixes the collar sitting beside the
    flag, which it does. But it presents the move as neutral on the step
    question.
- **Fix, either of these:**
  - **(a) Make it read as floor litter, not a step** (drawing only; play is
    untouched, and the rule-break run goes the same way):
    - lay it on its side, about 3.5 cm high at 0.85 (about 22 px), under a
      third of the jump;
    - turn the white collar away, or darken it to the bed's shadow tone, so
      there's no lit flat top;
    - then re-run `test-room` and the contact sheet, and add the walking-in
      still to the landmarks sheet.
  - **(b) Leave it at 243, and say it plainly in taste call 12 and the
    pause's slipper line.** For example: "it now stands alone on open floor
    just before the two soldiers' wall, so it may read even more like a
    step than before", with the two walking-in stills (266 on `ex-r6`, 243
    now) beside each other for him to judge.
  - I'd do (a). It's the smallest change, and it takes the question off
    Fahad's list instead of making it harder.

**M2. "Wasn't built" is wrong about the bookcase spot, and the result Fahad
needs is left out.** *Read.*
- **What the documents say:**
  - `FOR-FAHAD.md` §2 says the lip-and-bookcase spot "wasn't built", and
    `EXCITEMENT-REPORT.md`'s round 6 line says "not built";
  - the round 6 log's lever table keeps the row: a jack on the bookcase,
    `[295, 10, 's']`, built in a copy and measured. 3 collapses on the
    laptop, 61.8 C, the sprayer 0/6, reverted on points 1 to 3. That is,
    it made the level easier, like the shelf mouse;
  - the log's own note explains that the planner's "don't build it" came
    after that measurement.
- **Why it matters:** Fahad is asked "Would you like a toy firing from on
  top of the bookcase?" The one measurement that bears on his answer is
  that, as tried, it made the level easier for the bots.
- **Also in §2:** "the sprayer stopped collapsing at all" holds on the
  laptop only. On the phone it still collapses on 6 of 6.
- **Fix, two sentences:**
  - in `FOR-FAHAD.md` §2: "It was tried once in a copy, a jack on top of
    the bookcase, before the planner advised leaving your arena alone. Like
    the shelf mouse, it made the run easier for the bots (3 collapses
    instead of 6 on the laptop), so it wasn't kept.";
  - "stopped collapsing at all" → "stopped collapsing on the laptop";
  - the report's round 6 line: "built once in a copy, measured, reverted;
    then not to be built without Fahad".

### Minors

**m1. The desk key's heading and his quoted "yes".** *Read.*
- The key is in the level now, so "keep it removed anyway?" (the heading,
  and the question at the end) reads backwards. Make it "Remove it
  anyway?".
- "You said 'yes, remove the key', subject to the rule…" puts the keep rule
  in his mouth. The plan records his answer as "Yes, remove the key", with
  the keep rule as the rounds' own condition.
- **Fix:** "You said 'yes, remove the key'. The rounds keep a change only if
  it makes nothing else worse, and this one…".

**m2. "Spacing only" gets an unmeasured claim.** *Read.* "That keeps the old
spread of collapses" is stated as fact, and two sentences later the text
says "It was never built or measured".
- **Fix:** "It would probably keep the old spread of collapses…", or drop
  the clause.

**m3. The aim-switch paragraph says the effect reversed, but not what it was
for.** *Read.* "Loses a quarter of the wind to the toys that it loses with
free aim" is hard to parse.
- **Fix:** "Planted aim, the default, was meant to make running and firing
  cost more than free aim. Under layout C it costs less: a bot that runs
  with fire held loses 375 wind to the toys with planted aim, and 1450 with
  free aim (no collapses, against 13). The switch still works; …"

**m4. "It makes the middle of the level dangerous again."** *Read.* Without
the key, the new collapses land at 223 (the desk's far end) and 259–265
(the two soldiers), 70–83% of the way along.
- **Fix:** "It makes the end of the desk and the two soldiers dangerous
  again".

**m5. The bag's silhouette** (§2). *Opinion.* A dark dome with a top ring
reads first as a birdcage cover or a bell.
- **Fix, optional:** one cue that only a bag has. For example, a 1 px
  lighter zip line following the dome's rim, or a stronger sag to one side
  so it slumps rather than stands. Keep it pocket-free, which the builder
  found turned it into a cabinet.
- Or leave it to Fahad's "does the room still tell you where you are?".

### Nits

- **N1.** Taste call 12 still opens "The slipper **under** the bed". It's
  now in front of the bed's head, not under it. Change it with M1.
- **N2.** `[coverage]` guards marks, not pixels (§5).
- **N3.** The shoebox: see §2. Look at it beside the slipper if M1 is fixed.
- **N4.** The landmarks sheet's bag cell has the hero covering the first
  jack's spot. A cell with him a few columns back would show the bag and
  the jack together.
- **N5.** At the tag: stage by name. `LEVEL2-PLAN.md` is modified, and
  `REVIEW-L2-*`, `NEXT-SESSION-PROMPT.md` and `EXCITEMENT-SESSION-PROMPT.md`
  are untracked. The two new scorecard PNGs and this file go in.

## 9. The pause section, checked against the logs

*Read, plus measured where the map allows.*

| Claim | Against | Holds? |
|---|---|---|
| Toys by third 4 / 2 / 10 → 4 / 4 / 8 | `LAYOUT-REWORK-PLAN.md`; my count off both maps, without the run-down toy at 109 | yes |
| Longest run with no toy 54 → 57 columns, the desk both times, about 6 s | **measured** off both maps: 110–164 on `ex-r4`, 163–220 now | yes |
| Person collapses 10 / 14 → 6 / 4; 2 / 2 → 1 / 1 sections; 40% / 50% → 67% / 75% | round 4 and round 5 logs; my scorecard | yes |
| Rank C / C → C / B; careful 44 / 43 → 45 / 44 s | `ex-r4` 60.0 C / 51.0 C, 44.4 / 43.0 s; now 60.0 C / 75.0 B, 45.4 / 43.9 s | yes |
| **The desk key's two misses:** fire held 2.3% (3 of 6 under 3.0) against 2.6 on one with the key; suite rank 37.8 D against the scorecard's 40.6 C | round 6 log, lever 1; review 6 M1 | yes, with M1 of review 6 applied. The sprayer is correctly not a miss |
| Key table: 19 / 16; 3 / 3; 37% / 50%; 41 C / 47 C | round 6 log | yes |
| "Makes the middle of the level dangerous" | collapse columns 223, 259–265 | loosely (m4) |
| "Spacing only … keeps the old spread" | never measured | no (m2) |
| **A3: 1 place;** the shelf mouse made it easier and was reverted | round 6 log table | yes, but "the sprayer stopped collapsing at all" is laptop only (M2) |
| **The bookcase:** "wasn't built" | round 6 log table row `[295, 10, 's']` | **no (M2)** |
| **Flag 55:** a point-blank shot within 4 s, then contact; half the wind in 5 s; the patrol runs through the flag; 118 → 121 fixed flag 2 | review 6 m2 (3.7 s, 4.6 s, 25 + 25) | yes |
| **`[toggle]`:** 375 against 1450, 0 against 13; reversed under C | my suites; round 5 log | yes; wording (m3) |
| Still waiting: guards in turn, the rank re-scale, the turnaround (round 3's B1) | plan's pause list | yes, complete |

**Plain language:** mostly good. It's short, the tables are clear, and it
explains its terms ("person" bot, "careful" bot, "sprayer"). M2 and m1–m4
are the places where a non-programmer would be misled or would stall.
**Complete:** every item in the plan's pause list is there.

## 10. Verdict

**Ready to commit as `ex-r7` and show Fahad, after:**
- **M2's two sentences** in `FOR-FAHAD.md` and the report;
- **M1, fixed or disclosed:** (a) the redrawn slipper, re-run through
  `test-room` and the stills, or (b) the plain sentence and the two stills
  in taste call 12;
- **m1–m4:** wording, five minutes.

The tree itself needs nothing: play is identical to `ex-r6`, run for run,
and every check the round leans on bites.
