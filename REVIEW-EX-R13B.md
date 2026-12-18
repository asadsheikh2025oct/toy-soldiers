# Review: excitement round 13b (Fahad's three changes)

*Independent reviewer, 2026-12-18. Reviewed against `ex-r13` (1df5fe8).
This file is written in two parts. Part 1 is the coordinator's question on
C1, answered first because the builder is waiting on it. Part 2 is the full
review, added once the builder's final tree (after its re-GO) is measured.*

## Part 1. The ruling on C1: is a clear-only `[rank]` an instrument fix?

**Ruling: no. It would be a re-band after a miss, so it is not allowed. C1
stays reverted.**

### What I checked myself

- **The miss is real.** I applied the builder's patch
  (`ex-r13b-c1-touch-and-all.patch`) to a fresh `git archive ex-r13` copy
  and ran test-challenge in its own page. The result was 35/36, and only
  `[rank]` failed. The sprayer scored 70.1 B, 70.1 B, 70.1 B, 24.1 D,
  70.1 B and 49.3 C, against the band "never above a C". That is the
  builder's figure.
- **What the clause was written to protect.** Its comment in
  `test-challenge.js` says it is from stage D of `LEVEL1-ROUNDS-PLAN`:
  *"the sprayer - fire held, running through - never ranks above a C: the
  rank does not pay for what stage C made cost."* In plain words, the
  rank must not reward a reckless player for the very thing the game
  punishes. Round 3's review split it out as its own check so that a
  sprayer B could never again hide inside a failing check.
- **How round 12 (R4) set it up.** R4 moved the clause to carousel-on runs
  as an instrument fix. Its band was written before building, with the
  expected figures C 58.2 ×4, D 24.1 and C 49.3. **Those expected figures
  are already the scores of runs that never clear.** At round 12 the
  coordinator, the builder and the reviewer all accepted that this check
  judges the sprayer's unfinished runs. That was the instrument as
  approved.

### Why it is a re-band, not a fix

1. **It would judge nothing.** With the carousel on, 0 of the 12 sprayer
   runs clear, before C1 and after it (the builder's own count, which it
   offered as the weak point of its own proposal; I did not re-count it).
   A "clear-only" clause has no runs to judge, so it passes
   on any touch rule at all, including one that hands the sprayer an A.
   That removes the clause. It does not measure the same band more
   soundly.
2. **The timing.** A genuine instrument fix is identified, banded and
   expected before the change it would judge, as R4 was. This one is
   proposed only because a change missed, and its only effect is to turn
   that miss into a pass. That is exactly what "reverted, never
   re-banded, no waivers" is for.
3. **The score is partly an artifact, but not entirely.** The builder is
   right that the game shows a rank only on the clear screen, and that
   the sprayer's time is set by the test's 15 s stall cut. But the
   difference C1 made is not only that cut. The sprayer collapsed once
   instead of twice because the softer touch costs reckless contact less.
   That is the very thing the clause watches. A sound replacement measure
   could exist, but it would have to be written before any touch change,
   with its own expected figures, and still able to fail.

### What happens next (for the coordinator)

- C1 stays reverted. C2 and C3 are judged on their own (Part 2).
- **For Fahad, as a plain question.** The softer touch works the way he
  asked: walking in leaves 75 wind rather than 50, he is pushed clear,
  and the person bot is unchanged. Its only cost is a game check that
  says a fire-holding, carousel-bumping player would score a B rather
  than a C on a run he never finishes. Fahad can decide that this check
  should not stand in its way. That decision is his, not the review's.
- **If the coordinator wants another route:** write a new instrument for
  the sprayer clause as its own round, before any touch change. Give it
  expected figures on today's touch, show that it fails when broken, and
  only then re-try C1 against it. One example is scoring the sprayer at a
  fixed run length, not at the stall cut. A measure that judges zero runs
  does not qualify.

## Part 2. The full review

**Verdict: OK to commit C2 (red eyes) and C3 with C3g (the clear screen's
strips and the Play again button), with no required fixes. C1 stays
reverted (Part 1). Two small suggestions follow.**

Reviewed against `ex-r13` on the builder's final tree (its re-GO after
C3g). Measured by me, in the in-app browser (a hidden pane), with my own
probes where I could.

### How the round was run

- **Bands before building.** The plan's "Round 13b" section has every
  band, with its expected figures worked out ahead of time (C2's ΔE values,
  C1's "about 4 knocks"). C3g was added later, dated, with the reason it is
  not a C3 re-band. Nothing is committed, so git cannot prove the order.
  What I saw is consistent with it, though. At the first GO, the button was
  still unchanged and recorded as an open question with the coordinator.
  `style.css` changed only after that, once C3g's band was written.
- **The tree moved after the first GO.** `style.css`, `test-teach.js`,
  `FOR-FAHAD.md` and two stills changed while I was measuring. I asked the
  builder to stop, and I re-ran everything that depends on them on the
  re-GO tree. A process nit, not a finding: a GO should mean the tree is
  frozen.
- **Only the expected files changed.** They are: `carousel.js` (the eye
  colour and its comment); `game.js` (`clearStrip()` and its two calls,
  with the closing line's words moved into a `const` and drawn
  byte-for-byte as before); `style.css` (`.again`'s `bottom` and its
  comment); `test-boss.js`; `test-teach.js`; the plan; `FOR-FAHAD.md`;
  the stills. Also `ROUND-STATE.md`, which is never committed. Not one
  line of play code changed.

### C1, the softer touch: reverted, correctly

- I reproduced the miss (Part 1): `[rank]` fails at 70.1 B with the
  builder's patch applied to `ex-r13`.
- With it reverted, the play hashes on the kept tree are **25bac5e7 /
  454f389a / 18b11d7f / 9262c5ef**. That is all four, 48 runs each, in
  their own page, equal to `ex-r13`. The touch is exactly `ex-r13`'s.
- `[boss-window]` and `[boss-webs]` pass with the same figures. test-boss
  is **14/14**.

### C2, the red eyes: every band met

| Band | My measurement | |
|---|---|---|
| C2a distinct | My own CIE76 in node: **27.7** from coral `#ff7a5e`, **75.8** from `#ffd36e`, **77.1** from `#e3c04a`, **85.6** from `#fff0a8`, **72.8** from `#e0b84a`. It is also 2.2 : 1 darker than coral, so it doesn't read as "this hurts". | met |
| C2b readable | `[boss-readable]`, run on the final tree and on a copy with only the eye set back to gold: **every row identical**. The spider in front, at its worst lap point (sin 0.2), is 89%; behind, 96%; asleep, arriving and landed are 99%; the webs are 100%. | met |
| C2c facing only | `[boss-states]` passes with the colour read from the palette: 2 eye pixels in front, 0 behind. | met |
| C2d only the eyes | `[boss-eyes]` passes: each of the nine frames, with its red painted back in gold, hashes as `ex-r13`'s. That is 2 pixels in each of the four front frames and none in the other five. | met |
| C2e play | The hashes above. | met |
| C2f the check catches a break | **I broke it twice myself**, in a scratch copy. (1) Eyes drawn in every pose: `[boss-eyes]` fails (behind1, behind2 and hop differ) and `[boss-states]` fails ("behind 2"). (2) A red just too close to coral, `#d8402e` at ΔE 19.8: `[boss-eyes]` fails on the 20 threshold. | met |

**The hard rules:** the eyes are the same two single bead pixels, red
instead of gold. There is still no mouth, no expression, no glow and no
new shape. In `scorecard/ex-r13b-eyes-after.png` they read as a wind-up
toy's painted beads. Nothing about the spider has become sinister beyond a
toy, and nothing is borrowed.

### C3, the strips: every band met

| Band | My measurement | |
|---|---|---|
| C3a contrast | **My own probe**, written apart from the builder's. It uses sRGB luminance, the box around each line's ink padded by 1 canvas pixel, and the canvas drawn with every word left out. Over **24 bot clears** (person and careful, seeds 1–6, carousel on and off), every clear-screen line is at least **6.78 : 1** against the median and against the brightest 5%. The faint "…: not yet" marks are **7.33 / 7.27**; the closing line in both its forms **10.2 / 9.09**; "longest chain" **7.27 / 6.99**. On paper too: the dimmest grey `#9aa3b8`, on the strip over the 0.62 dim, still reads **4.99 : 1 over pure white**. So it holds over anything the room can put behind it. | met |
| C3b overlaps | In my probe, no line's box overlaps another line's box, and no strip clips a line it doesn't hold. The strips are 147–493 × 174–194 and 140–500 × 220–240 (those clears' widths), on the canvas. | met |
| C3c `[marks]` | Passes; the words are byte-equal (the only `game.js` change to the closing line moves its string into a `const`). | met |
| C3d play | The hashes above. | met |
| C3e the check catches a break | **I broke it four ways.** With no strips it fails (3.71 at the brightest 5%). With the strips 8 px low it fails on overlaps. With the strips 40 px tall it fails on overlapping the "best" line. With the strips at 0.2 opacity, not 0.6, it fails at 4.42. | met |
| C3f `draw()` p95 | **Not measured in a shown pane, by the builder or by me:** this session isn't open in any window either, so the pane couldn't be shown. The strips are drawn only in `drawOutro()`, on the clear screen, so the eight spots can't be affected. The builder's hidden-page figure (0.8 ms) is indicative only. | said, as the band allows |
| C3g the button | **My own measurement** at 568×320 (touch, viewport emulated): the button spans **272.7–324.5** in canvas units, **32.7 px** clear of the closing strip. At the old 22% it overlapped that strip by **10.6 px**. All 8 taps inside its rounded outline land. `[again-clear]` passes at all four sizes. **I broke it twice:** at the old `bottom: 22%` it fails (−11.3 / −5.9 px), and pushed off the bottom (`-3%`) it fails on "inside" with only 5 of 8 taps landing. | met |

**The corner-tap correction is a sound instrument fix, not a re-band.** I
checked it myself. At 568×320 a tap 2 px inside the bounding box's corners
lands on the button **0 of 4 times at 10% and 0 of 4 at the old 22%**. The
button is a pill (23 px radius on a 46 px button), so those points are
never on it. The old wording could not tell a good position from a bad
one, and the new wording keeps its intent (the whole tap area lands). The
new wording can also still fail: 5 of 8 landed when I pushed the button
off-screen.

### Suites

- **411/411 on both passes, in one freshly loaded page** (re-GO tree):
  teach 33, desk 23, room 16, mouse 19, challenge 36, game 88, feel 39,
  soldier 38, rusty 21, rescue 13, jack 23, audio 62. That is 409 + the
  two new checks, `[clear-lines]` and `[again-clear]`.
- test-boss **14/14** in its own page (13 + `[boss-eyes]`).
- `node build-level.js --check`: ok, and the map matches.

### Required fixes

None.

### Suggestions (not required)

- **S1. FOR-FAHAD's button paragraph.** It says the button moved "on a
  phone-sized screen". It moved on every screen: on a computer its top
  went from 257.8 to 300.7 in canvas units. That is harmless, and it is
  still clear of everything. Say "on every screen; on a phone it used to
  cover the last line".
- **S2. Freeze the tree at GO.** Send GO only when nothing more is
  coming, or say in the GO what is still being built.

### Questions for Fahad, in plain words

1. **The carousel's touch.** The softer touch you asked for works. Walking
   into the carousel now costs one knock, not two, and pushes you clear.
   But one of the game's own tests says a player who only holds fire and
   bumps into things must never score above a C, and with the softer touch
   that kind of player gets a B on a run they never finish. So it's out
   for now. **Should the softer touch go in anyway?**
2. **The red eyes.** They are two small red dots that show only when the
   spider faces you, which is when you can hit it. Look at
   `scorecard/ex-r13b-eyes-after.png`. **Do they look like a toy's eyes to
   you, and not scary?**
