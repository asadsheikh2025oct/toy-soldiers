# Review — Level 1, round 6: the whole level, played cold

Reviewer: an independent game designer, new to the project. Date: 2026-12-14.

Two passes. Pass 1 was written before I opened any file in this folder. Pass 2 follows it and was written after reading the plan, the five earlier reviews and the code.

**How the play was done.** This session was not open in any window, so the browser pane was hidden. In a hidden pane the page's `requestAnimationFrame` ran at 2 frames a second. So for both runs I drove the page's own `frame()` from a 16 ms timer, with the page's rAF switched off. That is real-time play at about 62 Hz. I measured the run speed under that clock at about 190 px/s, so the clock is honest. Inputs were real `keydown`/`keyup` events on desktop and `pointerdown`/`pointerup` on the touch pads. I steered with small scripts ("hold right, jump at x, fire every 0.5 s"), so I played like a careful player with no feel for timing. One side effect: the game kept running during my tool calls, about 5–10 s each, so the hero sometimes stood still longer than a person would. Where that cost a life, I say so.

---

## Pass 1 (cold)

### What the splash taught me
- **Desktop:** the title, then one row of keys: `← →` move · `SPACE` jump, and climb · `J` fire · `P` pause. Then "Press any key to start".
- **Touch:** the same row with pad icons (◀ ▶ ▲ ●, ⏸) and "Tap to start".
- It taught the controls and nothing else. It did not tell me:
  - what I am trying to do;
  - that the green bar is my life;
  - that the orange ticks are bullets that refill;
  - that there is someone to rescue.
- "and climb" planted a question it never answered: climb what?

### What I understood about the goal
- The HUD said "The Bedroom Floor · rescued 0/1". So someone needed rescuing, but nothing said who or where. I assumed "go right and survive".
- I never found the rescue. I finished both runs at **rescued 0/1**.
- Afterwards I learned from the page's own `rescues` list that the captive sat on the upper ruler near x≈2180. On the first run I had seen a small yellow figure up there. I logged it as "a yellow enemy on the pink ruler" and walked under it. Nothing about it said "friend" to me: no glow, no beckon, no difference in colour language from the enemies.

### Every moment I was confused or stuck
1. **The HUD has no labels.**
   - I learned that the green bar was life when a pin took a quarter of it.
   - I learned that the orange ticks were bullets when they ran out. They refill at about one a second.
   - The little key icon at the far left meant nothing to me until a floor key gave life back.
2. **Floor gaps.**
   - The first gap (x≈930) is a dark slot in the boards. Running right, I went straight in.
   - There had been no flag yet, so it sent me back to the very start.
   - The second gap (x≈1395) sits just past the first flag, and I fell into it too.
   - Both gaps are plain to see once you know to look. Nothing ahead of them warns a running player.
3. **Floor pins.**
   - They are tiny: a red base and a short needle, at floor level, about 6 px wide on a 640 px screen.
   - Each costs 25% of the wind bar. It also stops you dead: walking into one stalls the hero, so a careless jump lands you on it again.
   - One sits about 50 px after the first flag (x≈1160), so the respawn point walks you straight onto it.
   - Others: x≈2280 at the foot of the book stairs; x≈4890 next to the two enemy soldiers.
4. **The mouse.**
   - It comes from behind and underneath and bites about every 1.2 s, 25% a bite.
   - Standing still for four seconds beside it is death. I lost a life on each run to the one behind the book stack (x≈1740).
   - Part of that was my tool latency, but the lesson is real: it is low, it is behind you, and you must turn round to shoot it.
   - One shot kills it once you face it.
5. **Climbing.**
   - At the desk leg, holding right and jumping only bounced me off it.
   - After I stood still, "PRESS SPACE TO CLIMB" appeared. But a *press* (an 80 ms tap) only hopped.
   - It took a *hold* of Space, with **no direction held**, to climb.
   - The hint says "press", and it fails for a player who keeps holding → into the wall, which is what everyone does.
   - From the chair seat, climbing on up the same post would not start where I stood (x=2481). It started only after a nudge right (to x=2496). That was fussy and unexplained.
6. **The chair cushion.**
   - On the chair's top rail, the hero sank into the red cushion and froze. Keys registered, but there was no movement left or right and no jump, for about 20 s.
   - Then "SOFT! TAP ←← QUICKLY" appeared. The arrows pointed left only because my last key had been left. I wanted to go right.
   - Tapping →→ got me across. The rule is clever, but the freeze before the hint felt like a bug.
7. **Getting onto the desk.**
   - From the chair, the green pedestal looks like a wall to climb, but it isn't.
   - The way up is a thin hanging cord, about 1 px wide. I saw it only because the camera peeked upward during a jump.
   - No hint pointed to it.
8. **The crayons ("rollers").** "IT ROLLS! PRESS SPACE TO JUMP OFF" appeared after I had already got off them. Until then, holding right on one just rocked me in place.
9. **The jack-in-the-box past the third gap (x≈5422).** I jumped the gap, landed about 80 px from it, and lost my last 50% at once. From the near edge of the gap it dies to three shots, with no risk, but nothing invites you to stop at the edge and shoot.
10. **Alphabet blocks silently eat bullets.** I emptied a clip into a block between me and two enemy soldiers. Nothing showed the shots were blocked.
11. **Shot range.** Enemy soldiers 200 px away took no damage. I had to close to about 100 px. I couldn't tell whether the bullets fell short or missed.

### Where I first collapsed, and why
- **Literally first:** the floor gap at x≈930, about five seconds in. I was running right with the room's art to look at, and nothing set the gap apart from the boards around it. It sent me back to the start.
- **First that felt unfair:** the mouse by the book stack (x≈1740). It was a small grey shape behind me at floor level. It bit four times while I was still working out where the damage came from, and the respawn put me back at the first flag.
- **Hardest stretch:** the second floor section, x≈4380–5450. There the jack on the ruler, a mouse, two enemy soldiers, a pin and the second jack come one after another. I collapsed there four times on the first run.
- The game counted **13 collapses** on run 1 (desktop, learning) and **2** on run 2 (touch, knowing the route).

### How the ending landed
- Walking into the toy box with the soldier painted on its lid ends the level. The hero hops up onto the box.
- A "LEVEL CLEAR" card shows:
  - toys 13/13;
  - rescued 0/1;
  - time;
  - collapses;
  - accuracy;
  - a big rank letter;
  - "NEW BEST TIME AND RANK!";
  - "Level 1 of 1 · play again for a better rank";
  - a Play again button.
- It is clean and it reads well, and the toy box is a good full stop.
- But the card raised a question it didn't answer: "toys 13/13". Are those the enemies? It reads as if I collected toys.
- "rescued 0/1" sat on the card like a reproach, and I still didn't know whom I had missed.

### Whether the rank felt fair
**No.**
- Run 1: 13 collapses, 541.7 s, 77% accuracy → **C**.
- Run 2: 2 collapses, 176.6 s, 92% accuracy → **C**.
- A run three times faster with an eleventh of the deaths earned the same letter.
- From the outside it looks as if the missed rescue capped the rank. If so, the game never told me the rescue mattered that much. The card only said "play again for a better rank".

### What the room looks like
- A night-time bedroom seen at floor height:
  - a dusky wall with a skirting board;
  - a radiator;
  - a wall socket feeding a power strip on the floor;
  - stacked books with blank white spine labels;
  - single-letter alphabet blocks;
  - rulers laid as ledges;
  - a wooden chair with a red cushion;
  - a desk with a green drawer pedestal, a lamp and a glass of water;
  - crayons rolling on the floor;
  - a long duct with a grille;
  - at the end, the toy box and a wall of letter blocks.
- The warm lamp glow on the desk is the prettiest moment.
- It reads as a real room at a toy's scale, and the pixel art is consistent.
- The two long floor sections (x≈0–2300 and x≈3600–6000) share one palette and one wall. The far end looks much like the start, apart from the duct.
- **Writing:**
  - The only letters I saw were on the alphabet blocks, one letter each.
  - Book labels are blank rectangles.
  - The toy-box lid is a picture, not text.
- **The hero** (magnified 10×): a red tunic, a blue shako with a red plume, blue trousers and a brass wind-up key in his back. He is clearly a wind-up tin soldier.
- **The enemy soldiers** (10×): dark brown tunics with red collar and belt, a wind-up key, a bayonet, and a **brown wide-brimmed hat with a red band**. Nothing Nazi-like in uniform, cap or insignia: no peaked cap, no grey, no badges. The hat is a campaign hat, but at play size it may read to some eyes as a cowboy hat (see pass 2).

### What I heard
- Nothing. I can't hear.
- The page tells me there are three toggles at top right: Music (♪, "Music: on"), Sound effects (🔊, "Sound effects: on") and Pause. All three carry `aria-pressed`.
- The pause card has a "Screen shake: on" toggle.
- The listening is for Fahad.

### Touch at 740 × 360
- The four pads (◀ ▶ bottom-left; ● ▲ bottom-right) are large: about 84–100 × 120 px of hit area.
- Drawn, they sit over the floor band and the bottom of the play area. Pins and mice at floor level on the right of the screen came out close to the ▲/● pads, but stayed visible above them.
- The pads have **no accessible names** (empty buttons).
- The touch hints swap the key for the pad glyph ("PRESS ▲ TO JUMP OFF"), which is right.
- The climb hint never appeared on the touch run, although I stood at the leg and bumped it. It may be shown once per page session (unclear).
- On returning to the desktop size after touch, the pads stayed on screen and the pause card still said "tap to go on". Touch mode, once on, stays on.

---
## Pass 2 (informed)

Read for this pass:
- `LEVEL1-ROUNDS-PLAN.md`;
- `REVIEW-L1-R1.md` to `REVIEW-L1-R5.md`;
- the parts of `game.js`, `audio.js`, `rescue.js` and `rusty.js` that the cold findings touched.

Not read, as the brief asked: `LEVEL1-REPORT.md`, `FOR-FAHAD.md`, `NEXT-SESSION-PROMPT.md`, and any round write-up in `ROOM-PLAN.md`, `CHALLENGE-PLAN.md` or `QUALITY-PLAN.md`.

### Corrections to pass 1
- **The pins are not 6 px wide.** `drawPin` draws a head 12 px wide on a needle 15 px tall, so a pin is 12 × 15 game px. It is still the smallest hazard on screen.
- **The cushion "freeze before the hint" was my harness, not the game.** The cushion says its hint the moment he first sinks (`game.js:974`, `trouble.toldSoft`), and a hint lasts 4.5 s. My script spent its first six seconds there pressing into the cushion and stalling, so the first showing came and went unseen. The hint I did see was the ten-second repeat, which takes its arrows from his facing.
- **The rescue did not cap the rank.** The rank is `runScore` (`game.js:3475`):
  - stopping toys is worth 40;
  - the rescue 10;
  - collapses 25 (6.25 off for each, nothing after 4);
  - time 25 (full at 45 s or faster, none at 90 s or slower).
- My runs scored:
  - run 1: 40 + 0 + 0 + 0 = **40.0**;
  - run 2: 40 + 0 + 12.5 + 0 = **52.5**.
- C runs from 40 to 69.9, so both are C. With the rescue, run 2 would have been 62.5: still C. What held both runs down was **time**: a first clear slower than 90 s earns nothing for time. That matches the plan's anchor ("the person bot's median run earns a C"). See S3.
- **The touch climb hint did not fail.** The climb hint is the "stuck" reminder, which waits `STUCK_SECS = 10` (`game.js:328`). On the touch run I gave up at the leg after about 6 s. See S1.

### The suites (measured)
I ran all twelve in the page, one at a time, in a fresh page:

| Suite | Result | Time |
|---|---|---|
| test-teach.js | 16/16 | 1.0 s |
| test-desk.js | 23/23 | 0.6 s |
| test-challenge.js | 28/28 | 5.0 s |
| test-game.js | 74/74 | 21.6 s |
| test-room.js | 15/15 | 16.5 s |
| test-feel.js | 37/37 | 23.4 s |
| test-soldier.js | 38/38 | 9.5 s |
| test-rusty.js | 21/21 | 24.0 s |
| test-mouse.js | 19/19 | 36.0 s |
| test-rescue.js | 13/13 | 15.4 s |
| test-jack.js | 23/23 | 51.5 s |
| test-audio.js | 43/43 | 7.3 s |
| **All** | **350/350** | |

I did not run `node build-level.js --check` or the bots. The brief named only the suites.

### Earlier findings I could check
- **REVIEW-L1-R5 S1 (an early pause loses the music) is fixed** (*measured*). I started the game, called `pause()` 300 ms in, waited 2.5 s, then called `unpause()`. 2.5 s later `Music.playing` was `true`.
- **A pause on switching away works** (*measured*). After a `blur` event, `paused` is `true`.
- **HUD text is 12 px** at a 1024 px window (*measured*, computed style). I did not measure it at 640 × 360.

### The melody check
`Music.MELODY` as the page holds it (*measured*; it matches the comment in `audio.js:319–322`). C major, 100 bpm, eighth notes; `.` holds a note, `-` is a rest.

| Bar | Notes | Bar | Notes |
|---|---|---|---|
| 1 | E5 . C5 F5 . E5 A4 . | 5 | E5 G5 C6 . B5 G5 A5 . |
| 2 | B4 . D5 . C5 . - - | 6 | G5 E5 F5 . D5 . - - |
| 3 | F5 . D5 G5 . F5 B4 . | 7 | C5 D5 E5 G5 F5 D5 B4 . |
| 4 | C5 . E5 . D5 . - - | 8 | C5 . . . - - - - |

**The new opening phrases:**
- **E C F E A, | B D C** (bars 1–2): a fall of a third, a leap of a fourth, a step down, then a drop of a fifth to the A below, rising back through B and D to C;
- **F D G F B, | C E D** (bars 3–4): the same shape one step up;
- bars 5–8 are unchanged from round 5, which that review checked.

**Do I recognise it?** No. I can't name a nursery rhyme, hymn, march, folk song, carol, classical theme, or film or game theme that begins like this.
- The only echo I can find is the first two notes. **E–C** is how the Westminster Quarters chime begins (E C D G). The chime then goes to D; this goes up to F, and nothing after matches.
- The "Michael, Row the Boat Ashore" outline (C–E–G–A–G) is gone.

**My doubt is low.** Two-note openings are shared by thousands of tunes. Still, per the plan, Fahad should hum bars 1–4 once (*opinion*).

### Hard rules
- **Metal Slug and Toy Story:** nothing like either that I saw.
- **The banned list:** none of it. The hero is a tin soldier, and the rabbit, mouse and jack are tin or wooden toys. There are no humans and no "toys come alive when people leave" framing.
- **The hero:** a wind-up tin soldier, with the key drawn on his back. ✔
- **No Nazi or SS likeness:**
  - The hero wears a red coat and a blue shako with a plume.
  - The enemy soldier is the hero's own design gone to rust (`rusty.js`): dark brown, a red collar band, and the shako weathered into a brimmed shape.
  - Neither has grey or field-grey, a peaked officer's cap, a helmet of that shape, or any badge or insignia.
  - **Pass** (*stepped frames*, 10× stills).
- **Writing in the room:**
  - The alphabet blocks carry one letter each.
  - The book labels are blank.
  - The toy-box lid is a picture.
  - I saw no other text. **Pass** (*stepped frames*).
- **The music is not a known tune:** pass, with the low doubt noted above.
- **Pixel art at its resolution; RUN = 190; no new enemy types:**
  - I measured RUN under my clock at 190 px/s;
  - the enemy kinds are the soldier, mouse and jack, and the rabbit is the friend;
  - nothing is smoothed (the canvas is 640 × 360, scaled with no smoothing).
  - **Pass.**

### Findings

**No blocker.** Nothing trapped me. Every stop had a way on, and the level is beatable with human reactions.

#### Should-fix

**S1. The first climb is not taught when it is met, and the hint, when it comes, leaves out the one thing that defeats it.** (*measured*: code and real-time preview)
- The splash says "jump, and climb". The desk leg at x≈2480 is the first climb in the game.
- The only climb hint is the stuck reminder, `PRESS ${J} TO CLIMB` (`game.js:1154`). It fires after `STUCK_SECS = 10` s without progress (`game.js:1142`); `test-teach.js` checks it at 11 s.
- So a new player at the leg gets ten seconds of nothing.
- A climb starts on a fresh press of jump (`game.js:922`). But **any direction held ends it in the same frame**: `if (!run || dir) player.climb = false` (`game.js:929`).
- Every player I have seen pushes into a wall they want to get over. Holding → and pressing Space just bounces off the leg. I did that for several attempts before the hint came. The hint says "press", which is true, but not "let go of →", which is the part that matters.
- Fix direction, inside the existing hint system and without changing the climb:
  - say the climb hint at once, the first time he touches a climbable run;
  - include the release in the hint, for example: `LET GO OF  →,  HOLD  SPACE  TO CLIMB`, and in pad glyphs on touch.
- This is also "done when" item 5 ("teaches … climb by doing").

**S2. The rescue is not legible as a goal.** (*real-time preview; stepped frames; opinion*)
- The HUD says "rescued 0/1" from the first frame. Nothing else in the level says who, where or why.
- The rabbit sits slumped and still on the upper (pink) ruler at x≈2180, y≈198, above the floor route.
- I saw it on the first run and logged it as an enemy. That is how a cold player reads an unmoving yellow figure, among toys that shoot.
- The design note in `rescue.js` relies on stillness and the brightest luma in the room to mean "friend". From a running player's eye-line, those two things read as "something on a shelf".
- Its reward (`player.spread = 1`, the spread shot) is also unseen.
- Both runs ended 0/1, and the card asked me to play again without saying whom I'd missed.
- Fix direction, inside existing systems:
  - a one-time hint when he passes under it unrescued (in the same voice as "THE TOY BOX IS GUARDED");
  - and/or the rabbit's wind-up glint, if that tell already exists in its clip.
- No new object.

**S3. The rank card never says what would lift the rank.** (*measured*: two clears; *opinion* on the remedy)
- Two very different clears both earned C:
  - 13 collapses, 541.7 s;
  - 2 collapses, 176.6 s.
- Because the time part is zero for any clear over 90 s, a first-time player's letter rests almost entirely on collapses and the rescue.
- The card says "play again for a better rank", and nothing else.
- The table is Fahad's taste call and stays his.
- But the card could name the one part that would lift the letter the most, in one line (for example "under 90 s lifts the rank", or "find the rabbit"). That is a line on an existing card, not a new screen.

**S4. The first flag respawns you 40 px from a pin.** (*measured*)
- Flag 1 respawns the hero at x≈1102, and his right edge is at 1120.
- The floor pin's tile starts at x=1160. That is **40 px, or 0.21 s at RUN**.
- A pin costs 25 wind and staggers him for 0.5 s (`STAGGER_SECS`).
- I hit this pin on two of my first three passes after respawning. On a respawn you hold → and look ahead, not down.
- Fix direction: move the pin or the flag a tile or two, so the first second after a respawn is safe.

#### Nits

- **N1. The longest stretch between flags holds the most new things.** (*measured* distances; *opinion*)
  - The flags are at x = 1090, 2710, 3630 and 5050.
  - Between flags 1 and 2 (1620 px) come, in order: the second gap, a pin, the first mouse, the book stairs, a second pin and the first climb.
  - I collapsed four times in this stretch on run 1, each time sent back across the gap.
  - For Fahad: whether to move flag 2 down to the floor before the desk.
- **N2. The mouse punishes standing still.** (*measured*) It bit every ~1.2 s, from 100% wind to zero in under four seconds beside it. That is fine for a player who keeps moving and turns to shoot, which kills it in one hit. It is the commonest cause of my deaths. Worth Fahad's eyes, not a change.
- **N3. Bullets that hit an alphabet block vanish without a mark I could see.** (*real-time preview*) I emptied a clip into one before finding out.
- **N4. "IT ROLLS!" comes after `ROCK_TELL`,** often as you leave the crayon. Tell it on the first rock instead (*real-time preview*).
- **N5. Seat → top rail.** After climbing the leg to the seat, he is stepped out beside the leg (`game.js:943–946`). Climbing on up needs a step back onto the leg's column. The ten-second reminder covers it ("← PRESS ▲ ON THE LEG") (*measured*).
- **N6. The touch pads have no accessible names** (`button.pad` with empty text and no `aria-label`) (*measured*).
- **N7. "toys 13/13" reads as "collected" more than "stopped"** (*opinion*). "toys stopped 13/13" would match the code's comment.
- **N8. At play size, some eyes may read the rusty soldier's weathered shako as a brimmed hat** (*opinion*, 10× still). It is not a cowboy doll and not on the banned list as drawn. It is listed only so that Fahad looks once.
- **N9. Touch mode stays on** after the viewport goes back to desktop. The pause card still said "tap to go on" (*real-time preview*). This may be an emulation artifact; on a hybrid laptop it is right.
- **N10. The HUD's bar and ticks are unlabeled** (*opinion*). The existing hints ("LET GO OF J TO REWIND", the key filling the bar) do teach them in play. Leave as is unless Fahad's own play says otherwise.

### Against "Level 1 is done when"

| # | Item | Judgement |
|---|---|---|
| 1 | Every round built or cut with a reason | **Can't judge.** Rounds 1–5 are committed (git log). The record of cuts is in `FOR-FAHAD.md`, which I was not to read. |
| 2 | No blocker or should-fix open or disputed | **Not met.** S1–S4 above are open. Earlier reviews' should-fixes I could test (R5 S1) are fixed. |
| 3 | A cold reviewer plays splash → clear on both viewports and reports no blocker | **Met by this review.** Both viewports cleared, no blocker. One caveat: the pane was hidden, so I drove the frame clock myself at 62 Hz. |
| 4 | No unexplained scorecard regression | **Can't judge.** The scorecard is in `LEVEL1-REPORT.md`. |
| 5 | The first minute teaches run, jump, shoot, rewind, climb by doing, in the device's words; a check proves each hint fires | **Partly met.** Run, jump, shoot and rewind are taught, in the device's words on both viewports (▲/● on touch). The climb is the gap (S1): taught only after 10 s stuck, without the release. `test-teach` 16/16 proves the hints fire, but proves the climb's at 11 s. |
| 6 | The clear is one designed beat, and the game says what comes after level 1 | **Met as far as I saw** (*real-time preview*): the hop onto the box, the panel, stats line by line, rank, best, Play again, then "Level 1 of 1 · play again for a better rank". S3 asks that line to say *how*. |
| 7 | The sound is mixed, through a 300 Hz high-pass; separate mutes; ducking | **Can't judge by ear.** `test-audio` 43/43 passes. Separate ♪ and 🔊 toggles exist, with `aria-pressed`. The listening is Fahad's. |
| 8 | Accessibility: no HUD text under 11 px; no state by colour alone; a shake toggle; pause on switching away | **Mostly met** (*measured*): HUD text 12 px (at 1024 px wide); flags change shape when touched; "Screen shake: on" on the pause card; `blur` pauses. Nit N6 (unnamed pads). |
| 9 | Fahad's hands, phone and ears written up as one ≤20-minute session | **Can't judge** (`FOR-FAHAD.md`). |

### Ideas for Fahad (not for fixing)
- A one-line goal under the splash controls, e.g. "stop the toys · find the friend · reach the toy box". That is words on the existing splash; it is yours to decide.
- Show the rank's four parts, small, under the letter on the clear card.
- Let the rabbit lift its head when the hero passes beneath it.

### Verdict

**Level 1 is close: playable, complete and handsome, with no blocker and every check green (350/350).**

What stands between it and "done" is teaching and legibility, not building:
- the first climb isn't taught when it's met (S1);
- the one friend in the level isn't read as a friend (S2);
- the rank doesn't say what lifts it (S3);
- a pin waits 40 px past the first flag (S4).

Each is a hint, a line of text or a tile move inside systems that already exist. None needs a new mechanic, object or screen. With those four fixed, and Fahad's ear on the melody and the mix, I'd expect round 7's reviewer to find nothing above a nit.

For Fahad's own play:
- the first climb at the desk leg;
- the mouse behind the book stack;
- whether he notices the rabbit on his first run.
