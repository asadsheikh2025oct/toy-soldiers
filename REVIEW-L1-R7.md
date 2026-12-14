# Review — Level 1, round 7 (the cold review's should-fixes)

*Independent game-design review, 2026-12-14. Lens: **a new player**, on both
devices. Scope: the fixes for `REVIEW-L1-R6.md` S1–S4, plus nits N6 (pad
names) and N7 ("toys stopped"). I did not read `LEVEL1-REPORT.md`,
`FOR-FAHAD.md`, `NEXT-SESSION-PROMPT.md` or any round write-up.*

**How I played.** The Browser pane could not be put on screen in this
session, so the page ran as a background tab. I drove the frame clock myself
(`tick`/`update` at 1/60 s, then `draw`), on desktop and on a 740 × 360 touch
viewport with the page reloaded. Nothing below is judged by real-time feel;
"stepped frames" means this. Timing is measured in frames, not felt.

## Summary

| | |
|---|---|
| Suites | teach 20/20, desk 23/23 alone (22/23 after teach in one page: the known order leak, R5 N10), game 74/74, room 15/15, feel 37/37, soldier 38/38, rusty 21/21, mouse 19/19, rescue 13/13, jack 23/23, audio 43/43, challenge 28/28 (fresh page) |
| Bots vs `l1-r6` | walker, sprayer, careful: identical on all six seeds. Person: r6 47.7 C, 42.8 C, 51.8 C, 51.4 C, 36.9 D, 42.7 C (median 45.2, C); r7 38.5 D, 56.2 C, 51.8 C, 48.8 C, 36.9 D, 42.8 C (median 45.8, C). Seeds 1, 2 and 4 moved with the pin. **All in band.** |
| Broken copies | 6 made, 5 caught. The rescue "once" is not measured (below) |
| Blockers | none |
| Should-fix | 1 (the climb hint says "press" where the climb needs "hold") |
| Nits | 6 |

## First impressions (written before reading the diff or plans)

- The climb hint arrives the instant he stands at the chair leg holding →:
  `LET GO OF → · PRESS SPACE TO CLIMB`. On touch it reads
  `LET GO OF ▶ · PRESS ▲ TO CLIMB`, the same glyphs as the pads. The words come
  in the order you act on them. This is a real improvement on ten silent
  seconds.
- The rescue hint, `A TOY HAS RUN DOWN · TOUCH IT TO WIND IT`, appears as
  the rabbit comes on screen. At that moment two small yellow things are in
  view: the rabbit on the pink ruler, and the brass key on the blue ruler
  below. "It" is not pointed at. On the phone, "touch it" reads to me as "tap
  it".
- The clear card's last line, `Level 1 of 1 - for a better rank: fewer
  collapses.`, gives a reason where there was none. It is small and grey,
  under the gold "NEW BEST" line, but readable.
- Back at flag 1 the pin is further off. Running on at once, he crosses it
  unhurt.
- The pads now announce Left, Right, Fire, and Jump and climb.

## Findings

### Should-fix

**S1′. The climb hint says "PRESS", and the climb needs the button held.**
(*measured*, stepped frames)
- At the leg (col 124), with → released:
  - a 1-frame press lifts him 2 px;
  - 6 frames (an ordinary tap) lift him 13 px;
  - 12 frames lift him 26 px.
- Each time he **slides back down to the books** the moment jump is let go
  (`player.climb` stays true and y falls about 1 px a frame).
- Held, the climb reaches the top (y 59) in 56 frames (0.93 s).
- Tapping at four presses a second does get there, in 6.8 s, as a crawl with
  slides between.
- So a new player who does exactly what the hint says (lets go of →, then
  presses Space) sees him hop and drop back. That is the failure the hint
  exists to prevent, so a player would notice it on the first run.
- R6 proposed "HOLD SPACE". The splash and the first hint already use
  "HOLD … TO JUMP", so "HOLD" is the device's own verb here.
- Fix direction: in `climbWords()` (`game.js:318`), change `PRESS` to `HOLD`.
  The stuck reminder already uses `climbWords()`, so it follows.
- `test-teach` "climb" checks for `LET GO` and the button names, so it would
  stay green with either word. Add `/HOLD/` to it.

### Nits

**N1. The rescue check does not measure "once".** (*measured*: broken copy)
- In the copy, I removed `told.rescue = true`, so the hint was re-said every
  frame near the rabbit. `test-teach` still passed **20/20**.
- The cause: the check collects *distinct* texts
  (`if (hint && !said.includes(hint.text)) said.push(…)`). A text said 60
  times counts as one.
- The climb check does catch the same mutation (it walks away and back), and
  so do the others:
  - climb words without "LET GO";
  - the pin back at col 58;
  - `rankLever` fixed to one answer;
  - the climb hint delayed 3 s.
- Fix direction: count calls to `say` with the text, or clear `hint` and
  re-approach, as the climb check does.

**N2. The pin move put the first key one tile past the pin, and a full jump
over the pin now sails over the key.** (*measured*)
- The pin is at x 1200–1220 and the key (`k`) at x 1244; on `l1-r6` they were
  84 px apart, now 24.
- I ran six jumps from a run, taking off between 35 and 8 px before the pin,
  holding for 6 or 20 frames:
  - r7: the key was missed on 2 of 6 (both full 20-frame holds);
  - r6: the same jumps, shifted with the pin, took the key 6 of 6.
- It is the first key in the game. It can be walked back to, and it does not
  touch the rank. Worth a look when the floor is next touched; col 59 or a
  key a tile further on would both do.

**N3. The respawn check re-derives the respawn spot instead of reading it.**
(*measured*: code)
- The `respawn` check computes `c.flagX + 2 + player.w`, a copy of
  `respawn()`'s formula (`game.js:882`).
- It agrees today: 40 px with the pin at col 58, 80 px now. But a change to
  where `respawn()` puts him would not move the check.
- The check also ignores the 1.2 s `invuln` that `respawn()` grants. Running
  on at once crossed the pin unhurt on **both** `l1-r6` and r7 (I measured
  wind 100 all the way to x 1292).
- So what S4 actually fixes is the player who waits a beat after coming back,
  then runs: the pin is 0.42 s off instead of 0.21. That is the real case, and
  it is fixed. Say it in the check's comment, so nobody "tightens" it against
  the wrong thing.

**N4. "Touch it" on a phone; "it" unpointed.** (*opinion*, touch viewport)
- On the phone, "TOUCH IT TO WIND IT" invites a tap on the rabbit, which does
  nothing.
- With the key also yellow and on screen, "it" has two candidates.
- Something like `A TOY HAS RUN DOWN · WALK INTO IT TO WIND IT` would work on
  both devices. Fahad's ear decides the wording.
- No pointer or new object is proposed.

**N5. The card's time lever names the full-marks time, not where time starts
to count.** (*measured* scores; *opinion* on wording)
- `rankLever` picks the part with the most points still to win, which is
  right. I checked seven runs:
  - person-bot-like runs give "fewer collapses" or "stop the 8 toys still
    going";
  - a 540 s run with 13 collapses gives "stop the 10 toys still going";
  - all perfect bar the rabbit gives "wind up the run-down toy".
- But a 177 s clear is told "a quicker run - full marks for time at 45s".
  Time scores nothing above 90 s. For that player the useful number is 90
  (where time starts to count), not 45, which only the careful bot reaches.
  Consider "under 90s starts to count".

**N6. The two new hints can follow close on each other.** (*measured*)
- Running the floor-and-ruler route without stopping, the rescue hint fires
  at x 2023. The climb hint replaces it at the leg **3.5 s** later; on the
  person bot's quicker route it is 2.6 s.
- That is enough to read eight words, and in the person bot's runs the rabbit
  was always wound first.
- The soft-cushion hint at the chair comes about 2.3 s after the climb hint on
  the bot's route, and later for a human who reads first. Its gap from the
  rescue hint was the same on `l1-r6`, since that one was new here. Nothing
  overlaps on screen: each replaces the last.
- No change asked; listed so the order is known.

### Closed from round 6

| R6 | Status | How judged |
|---|---|---|
| S1 first climb taught when met, with the release | **Mostly closed.** Timing: told on the first grounded frame at the leg (0.02 s in the check; on arrival in my runs). The release: named, with the right arrow for the facing (← when coming from the right). Words on touch: pad glyphs. **Open:** the verb (S1′ above). | measured, stepped frames |
| S2 the run-down toy said for what it is | **Closed.** Once a run, within 160 px and on screen, from the floor or the ruler route; never once it is wound. N4 is a wording nit. | measured, stepped frames |
| S3 the card names what would lift the rank | **Closed.** One line on the existing card, the biggest remaining part. N5 is a wording nit. | measured |
| S4 no respawn just before a pin | **Closed.** 80 px / 0.42 s from flag 1 to the pin, and 1.2 s of invuln on respawn on top of that. N2 is the side effect. | measured |
| N6 pads' accessible names | **Closed.** `aria-label` Left, Right, Fire, "Jump and climb", read in the accessibility tree at 740 × 360. | measured |
| N7 "toys stopped" | **Closed** on the card; the teach outro check was updated to match. | measured, stepped frames |

## Notes for the next round

- **The bots never see the climb hint.** They press jump on the frame they
  arrive (`climbPress`), so `player.climb` is already true when the hint is
  checked. Only `test-teach`'s pushing-in probe exercises it. That is fine,
  but no bot run shows the hint in its sequence.
- Pushing → and holding jump at the leg makes him hop in place
  (y 121 ↔ 177), forever. This is unchanged from r6. With the hint on screen
  at once, and the stuck reminder repeating `climbWords()` about 10 s later,
  it now teaches its way out.
- The middle dot in `A · B` hints draws as a short dash at play size. The
  card uses a real hyphen. Harmless.

## Ideas for Fahad (not for fixing)

- Whether the rescue hint should name the rabbit ("A RABBIT HAS RUN DOWN")
  rather than "a toy". It would settle which yellow thing is meant.
- Whether "a quicker run" should give a number at all on a first clear.

## Verdict

Round 7 does what round 6 asked, with small, well-placed changes inside the
existing hint system and card. S2, S3 and S4 are **closed**. S1 is **closed
in timing, place, device words and the release**, but the hint tells you to
*press* a button the climb needs *held*. That is a one-word should-fix
(S1′), and its check should pin the word. No blocker. The bots stay in their
bands; the person median rank is still C (45.8 vs 45.2). The level is
nearer done than at any review so far. With S1′ fixed, I would expect no
should-fix left on the teaching.
