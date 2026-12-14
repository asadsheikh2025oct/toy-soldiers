# Review: Level 1, round 10 (verification only)

*Independent verification, 2026-12-14. Lens: **verification**. Nothing was
built in this round, and I changed no project file except this one. I
committed nothing and made no `_mut/`. I read `LEVEL1-ROUNDS-PLAN.md`,
`LEVEL1-REPORT.md`, `FOR-FAHAD.md`, `REVIEW-L1-R9.md` (and parts of R5–R8),
and the code where a claim needed it.*

## How this was run, and what it cannot show

- **The session was not open in a window, so the Browser pane stayed
  hidden.** In a hidden pane the page's own frames run at about 1–2 a second.
  **I could not play in real time.** Everything below about play was done
  by stepping frames (`tick(1/60)`, `draw()`, `afterDraw()`), with real
  key and tap events where noted. I judged no feel, timing or sound by ear.
- The dev server (`preview_start` `toy-soldiers`) did not get port 8082. It
  was assigned 8090, and `serve` in fact listened on **54272**, which is
  what I used.
- Pictures were taken from the canvas (`toDataURL`), magnified with no
  smoothing in a throwaway overlay, then captured from the pane.
- **Clean-up.** My bot runs reached the clear screen, which stored a best
  (`ts-best-1`) in the preview browser's storage. I removed it each time,
  and it is absent now, as it was when I started. The suites' own runs left
  it untouched (absent before and after both passes). One key, `ts-shake = 1`
  (the default), is left in the preview's storage.

## Summary

| | |
|---|---|
| Files changed since `l1-r9` | **`FOR-FAHAD.md` and `LEVEL1-REPORT.md` only** (plus the untracked `REVIEW-L1-R9.md` and `NEXT-SESSION-PROMPT.md`). `HEAD` = `l1-r9` = `86c1a99`. No game or test file changed. |
| `node build-level.js --check` | passes: "game.js map matches build-level.js"; 305×18 (+28 above), 3 gaps, 2 climbs, 3 shelves, 4 checkpoints |
| All 12 suites, in order, twice, one fresh page | **357 / 357, then 357 / 357.** teach 21, desk 23, room 15, mouse 19, challenge 28, game 75, feel 37, soldier 38, rusty 21, rescue 13, jack 23, audio 44. No failure, no throw. Desk after teach passes both times. |
| Bots, seeds 1–6, fresh desktop page | **All bands hold**, the same to the hundredth as round 9's row (table below) |
| Play, desktop | splash → real Enter → stepped play by hand (fire and rewind hints) → person bot (seed 3) to the clear; clear sequence stepped from its first frame |
| Play, 740 × 360 touch | splash → real tap → stepped play (fire hint in pad words) → person bot to the clear |
| Hard rules | hold, as far as I could see (one question for Fahad: finding N4) |
| Blockers / should-fix | **none** |
| Nits | 7 |

### The bots (fresh desktop page, `run()` from `test-challenge.js`)

| Bot | Result | Band |
|---|---|---|
| Walker | 0/6 clear; collapses 8 9 9 9 9 9 | clears 0/6 ✔ |
| Sprayer | 6/6 clear, collapses 1 1 1 1 2 1 (**collapses on 6/6**); 51.13 s ×4, 57.30, 49.90; ranks C ×6 | collapses on ≥ 4/6 ✔ |
| Careful | 6/6 clear; 42.72–44.62 s (median ≈ 42.78); ranks A ×6 | 6/6 ✔; within 10% of 42.8 ✔ |
| Person | 6/6 clear; 66.27, 57.05, 53.65, 53.53, 69.23, 58.62 s; collapses 4 2 3 3 4 4; scores 38.6, 56.2, 51.8, 48.8, 36.9, 42.8 → ranks **D C C C D C, median 45.8, a C** | 6/6 ✔; median C ✔ |

With a per-frame hook spliced in (which changed no result: seed 3 is
53.65 s with and without it), the person bot's teaching times are: first
shot 7.0 s (seeds 3, 5, 6) or 26.7–26.8 s (1, 2, 4); first climb 13.6–13.7 s;
**first rewind 7.7 s or 27.3 s**.

**On a page loaded fresh at 740 × 360 (the touch camera):** the sprayer
collapses on 6/6 and earns **C C C C C and one B (seed 2, 70.9)**. The person
bot clears 6/6, all C (45.9–69.5 s).

`draw()` at the eight scorecard spots, 960 timings: **0.30 ms median,
0.70 ms p95** (in a background tab).

## 1. "Level 1 is done when"

| # | Item | Verdict | Evidence |
|---|---|---|---|
| 1 | Every round built, or cut with a reason logged in `FOR-FAHAD.md` | **Met** | Tags `l1-r0`–`l1-r9` exist, one per round, and the report has a section for each. Round 10 builds nothing, by the plan. `FOR-FAHAD.md` "Cut or deferred": R4 out (Fahad's call), and R5 cut with its reason. R5 was a stretch goal for a round with nothing above a nit open; every round to 8 had a should-fix, and round 9 was the last that could build. The report's round 7–8 tables bear that out. |
| 2 | No blocker or should-fix open or disputed | **Met** | Round 9's review: none. Every earlier should-fix is recorded *fixed*, or *partly true* and ruled on. Round 2's disputed rank finding was ruled on by REVIEW-L1-R3 ("partly upheld, mostly overturned"). This review finds none (below). N4 is a hard-rule *question* that only Fahad can close; I do not rate it a blocker. |
| 3 | A fresh reviewer plays it cold, splash to clear, desktop and 740 × 360 touch, and reports no blocker | **Met in the letter; real-time play by hand still Fahad's** | REVIEW-L1-R6 was the cold review. It played both viewports splash to clear, at about 62 Hz on a timer, with real key and pointer events driven by small scripts, and reported 0 blockers. Rounds 7–9 changed things after that. I re-ran splash to clear on both viewports on today's build and found no blocker, but **I stepped frames**, I was not cold (I had read the plan), and the clear was reached by the person bot. No reviewer has played it with hands at full speed. That is section 1 of Fahad's session. |
| 4 | The scorecard shows no regression against round 0 that is not explained | **Met, with two recording gaps (N3)** | Today against round 0: checks 357 vs 319; walker, sprayer and careful as at round 0; person 6/6, 53.5–69.2 s vs 53.8–69.2, collapses no worse; `draw()` 0.30/0.70 vs 0.30/0.90 ms. Memory is 24.0 vs 22.6 MB (a 14th canvas, from round 3) and the page 497 vs 441 KB: growth from building rounds 1–5. The first shot moving from 6.8 s to 26.8 s on three seeds is explained in round 7 (the pin moved; the bot jumps there). Gaps: the first-rewind column has read "–" since round 7 with no reason, though the rewind is still there (7.7 / 27.3 s, measured). The readability column switched from the jack (round 0) to the mouse (round 3 on) while rounds 1–2 say "unchanged". |
| 5 | The first minute teaches run, jump, shoot, rewind and climb, in the device's words, with a check for each hint | **Met** | Run: the splash (← → move / ◀ ▶ move). Jump: "HOLD SPACE TO JUMP" after falls (`game.js:858`), and the stuck reminder. I saw these fire, stepping frames with real key events: "PRESS J TO FIRE" at 2.95 s in front of the first toy; then, holding fire until empty, "LET GO OF J TO REWIND" (3 shots back in the next second). On touch I saw "PRESS ● TO FIRE" and "SOFT! TAP ▶ ▶ QUICKLY". Climb: `climbWords()` ("LET GO OF → · PRESS AND HOLD SPACE TO CLIMB"). The checks are test-teach's "every control hint is given… in the device's own words", "first shot", "climb" and "words follow the last thing pressed", all passing twice. |
| 6 | The clear is one designed beat, and the game says what comes after level 1 | **Met** | Stepped from the first frame of the clear, captured within one script so the page's own frames could not run ahead. 0.2 s: he hops at the box. 0.5 s: he is gone below its rim. 0.9 s: he pops up and LEVEL CLEAR comes in. 1.6 s: the stats arrive line by line. Then the rank, "NEW BEST TIME AND RANK!", "Level 1 of 1 – for a better rank: stop the 8 toys still going." and the Play again button (both viewports). The sting is `levelClear`, which test-audio checks plays at the exit. |
| 7 | Sound mixed: every voice and the music measured through a 300 Hz high-pass; separate mutes; music ducks under hit-stop | **Met by measurement; the ear is Fahad's** | test-audio 44/44 twice: "every voice still clears −40 dBFS through a 300 Hz high-pass"; "the music… sits under the effects through a phone speaker"; "the effects switch silences the effects and not the music…"; "the music ducks under a kill's hit-stop". In the code, both hit-stops (`unwind` and the kill, `Fx.hold`) play a voice that calls `Audio2.duck`. |
| 8 | Basic accessibility | **Met** | Canvas fonts are 12–56 px, and test-teach "every word drawn on the canvas is 11 px or larger" passes. The HUD's CSS text is 12 px. The flags show touched by shape (test-room), and the sound switches are struck through as well as dimmed. "Screen shake: on (H)" is on the pause screen (test-teach "shake"). `visibilitychange` and `blur` both pause (`game.js:3838–3839`; test-teach "pause"). |
| 9 | Everything needing Fahad's hands, a phone or his ears is in `FOR-FAHAD.md` as one session ≤ 20 min, with what to look for | **Met, with small omissions (N5, N6)** | One session: 8 + 4 + 6 = 18 minutes, laptop → listening → phone, each with what to look for. It covers gates R3a, R3b, R2 and D, frame timing, the iPhone silent switch, the voices and the music, then 12 taste calls, overrides (none) and cuts. Missing: an explicit touch-climb check on the phone (the plan names "touch climbing on four buttons"), and round 9's "spread" idea. |

## 2. Since the last review

- **Nothing but the two write-ups changed.** `git diff --stat l1-r9`:
  `FOR-FAHAD.md` and `LEVEL1-REPORT.md`, and nothing else. `git rev-parse`
  gives `HEAD` = `l1-r9`. `_harness.js` is untracked, ignored, not loaded by
  `index.html`, and dated before the tag.
- **Round 9's six nits are recorded truthfully**, in the round 9 section's
  table and in the right places:
  - N1 (the 12 s cutoff), N2 (`init`'s noise fill), N3 (no `finally`) and
    N6 (the lever line at 4.3 : 1) are in the parking lot, each worded as
    the review found it;
  - N4 (the slipper) is taste call 12;
  - N5 (the hints that outstay their task) is taste call 11.
- One slip in carrying it over: the round 9 summary says "all **377**
  checks pass". The twelve suites total **357** (N2 below). The error is
  in REVIEW-L1-R9's own summary row, where its numbers add up to 357.

## 3. Claims checked in `FOR-FAHAD.md` and the report

| Claim | Holds? |
|---|---|
| The splash shows the three controls and P to pause | Yes, both viewports (pad icons and ⏸ on touch) |
| "PRESS J TO FIRE", "LET GO OF → · PRESS AND HOLD SPACE TO CLIMB" | Yes: seen, and in `game.js:321` |
| The ending: hop in, stats, rank, best, and a line on what would lift the rank | Yes, stepped |
| The rank table (40 / 10 / 25 less 6.25 each / 25 from 45 s to 90 s; A 85, B 70, C 40) | Yes: `game.js:3484–3510` |
| An A needs every toy, the rescue and no collapse in about 72 s | Yes: 75 + 25 × (90 − t)/45 ≥ 85 gives t ≤ 72 s |
| "Ten toys are worth exactly three collapses and 22 s" | Near enough: there are 13 toys, so 10 are worth 30.8 points, against 18.75 + 12.2 = 31.0. Not "exactly", but true to 0.2 points. |
| Person bot median about 46, a C; careful all A; sprayer all C on desktop | Yes, measured (45.8) |
| **On the touch camera the sprayer earns a B on two seeds** | **No longer true:** one seed (2), not seeds 1 and 6 (N1) |
| The tune: E C F E A \| B D C, then F D G F B \| C E D; a 19-second loop | Yes: `audio.js:342–344`, 64 eighths at 100 bpm = 19.2 s |
| The music stops at the level clear and comes back with the next run | Yes: `Music.stop()` at the exit (`game.js:1261`); `musicCue` skips `clear` |
| A frame costs 0.2 ms median, 0.7 ms p95 | 0.30 / 0.70 ms here: the same at this timer's 0.1 ms grain |
| The mouse bites about every 1.2 s and empties a full wind in under 4 s | Yes: gather 0.3 + dash 0.55 + spent 0.3 = 1.15 s a cycle; 25 a hit, out of 100 |
| The box soldier is his own drawing at his own size, faded to 55% | Yes: `blit(…, 1, …)` at `globalAlpha 0.55` (`game.js:2799–2800`) |
| Overrides: none | Yes: no override is logged in any round, and the scorecard reads 0 of 2 throughout |

## 4. Hard rules

- **Content limits.**
  - The hero is a **wind-up tin soldier**, seen at 4×: a red coat, white
    cross belt and brass buttons, navy trousers, and a navy shako with a
    red plume, with a brass key on his back and a rifle.
  - His shako is a tall flat-topped shako with a plume: no peaked cap, no
    helmet, no insignia, no eagle, no skull, no collar tabs. **Nothing
    Nazi- or SS-like** in uniform, cap or insignia, in the hero or any
    toy I saw.
  - The enemies are the same three kinds as at round 0 (`t` rusty soldier,
    `r` wind-up mouse, `s` jack-in-the-box): **no new enemy type**.
  - I found nothing like Metal Slug or Toy Story. No green army men, no
    cowboy (but see N4), no spaceman, piggy bank, slinky dog, potato-head,
    green aliens, child or human. Nothing in the code or the stills
    stages toys coming alive when people leave.
  - A grep of every game script for the banned names, and for swastika,
    eagle, iron cross or SS, finds only a comment on "the back of his
    skull".
- **No writing on things in the room** beyond single block letters.
  - The blocks use only the consonants B D F K P X Z J. Pairs that read as
    something are banned (`game.js:2531–2541`). There is no S, so no "SS"
    can be made.
  - Every `fillText` call is HUD, clear card or pause text, never a room
    object.
  - The book, desk, lamp (a straight stem and a drum shade), power strip
    and box carry no writing in the stills.
- **The music is not a known tune.** The opening, in eighths at 100 bpm,
  C major:
  - bar 1: **E5 . C5 F5 . E5 A4 .**
  - bar 2: **B4 . D5 . C5 . – –**
  - bar 3: **F5 . D5 G5 . F5 B4 .** (bar 1 a step up)
  - bar 4: **C5 . E5 . D5 . – –**

  **I do not recognise it.** The falling third E–C is the first two notes
  of the Westminster quarters (E C D G), as REVIEW-L1-R6 said, and of many
  tunes. The leap up to F and down to A matches nothing I know. The
  "Michael, Row the Boat Ashore" outline (C E G A G) is gone. The splash
  jingle is a ratchet and a rising C major arpeggio (C E G C) with a high E:
  a figure, not a tune.
- **The look.**
  - The canvas is 640 × 360 (`index.html:11`), with `image-rendering:
    pixelated`, and `imageSmoothingEnabled = false` wherever sprites are
    scaled.
  - The stills are hard-edged pixel art at that resolution.
  - `RUN = 190` (`game.js:15`, and build-level reads the same).

## Findings

No blocker. No should-fix. Seven nits. There is no fix round after this
one, so each is listed for whoever next edits the write-ups, or for Fahad.

**N1. Taste call 3, and the parking lot, say the sprayer earns a B on two
touch seeds (1 and 6). Today it is one (seed 2).** (*measured*: a page
loaded fresh at 740 × 360, seeds 1–6: C C C C C and a B at 70.9 on seed 2)
- The claim dates from round 5. Round 9's change to the sound's random
  re-baselined the bots, which probably moved it.
- The question for Fahad stands, and the number in it should read "one
  seed".
- A side note for anyone re-measuring: the camera follows the viewport
  at load. Flipping `input.touch` in a desktop-loaded page does not
  switch it, and a page loaded at 740 × 360 and then resized keeps the
  touch camera.

**N2. "All 377 checks pass" (round 9 section of the report) should be
357.** (*measured*: 21 + 23 + 15 + 19 + 28 + 75 + 37 + 38 + 21 + 13 + 23 +
44 = 357, the same per-suite numbers REVIEW-L1-R9 lists)
- The scorecard row's "357 / 357" is right.

**N3. Two scorecard columns changed without a word.** (*measured* and
*read*)
- **Teaching, rewind:** it was 7.6 s at round 0. Since round 7 it reads
  "–", with no reason given. The person bot still rewinds: at **7.7 s**
  (seeds 3, 5, 6) and **27.3 s** (seeds 1, 2, 4). The 27.3 s follows the
  first shot moving to 26.8 s, which round 7 explains.
- **Lowest readability:** round 0 says "jack: 19 lid px at 3 : 1". Rounds
  1–2 say "unchanged". Round 3 says "mouse at col 94: 78%… as before".
  Either the measure or the weakest spot changed, unsaid.
- Neither hides a regression, but item 4 asks that the card explain
  itself.

**N4. The rusty soldier's hat: name the banned item it is checked
against.** (*stepped frames*, 7× and at play size; *opinion*)
- Magnified, he is a dun-brown figure in a dark brimmed hat with a red
  band. At play size he is a small brown figure in a hat with a long gun.
- It was drawn as a weathered shako, and REVIEW-L1-R7 (N8) and R9 judged
  it clear of the banned list. I agree that it does not break a rule as
  drawn.
- But the one banned item a brown figure in a brimmed hat comes nearest is
  **the cowboy**. Taste call 10 says only "might read as a brimmed hat".
- The plan makes any doubt over the banned list a stop-and-ask, so Fahad
  should be asked the actual question: *does he read as a cowboy?*
- Wording fix only: no art change is proposed here.

**N5. The phone section has no climb.** (*read*)
- The plan's "What I cannot do alone" lists "touch climbing on four
  buttons" for a real phone.
- `FOR-FAHAD.md` §3 asks "can you play with the pads", but never asks him
  to climb the chair leg and the cable with ▲. "Press and hold" is the
  hardest instruction on a touch screen.
- One line would cover it: "climb the chair leg and the cable with ▲:
  let go of ▶, press and hold ▲".

**N6. REVIEW-L1-R9's idea for Fahad about "spread" in the HUD isn't in
`FOR-FAHAD.md`.** (*read*)
- The plan sends reviewers' ideas there. Its other idea (the slipper and
  shoebox) became taste call 12; "spread" (e.g. "spread shot") was
  dropped.

**N7. The round 10 placeholders are still open.** (*read*)
- The scorecard's round 10 row reads "*(verification pending)*". The
  round 10 section says the verdict "is added below when it comes".
- That's expected at this point, and noted only so it is not forgotten
  when this review's verdict is carried over. The `l1-r10` tag is also
  still to be made, per the plan.

## What I could not check

- **Real-time play, feel and timing** on either viewport. The pane was
  hidden, so every run was stepped frames, and the full run to the clear
  was the person bot's, not my hands'.
  - A side effect of the hidden pane: a single tap on a pad lasted less than
    one of its 1–2 frames a second, so it was not seen. Input is read by
    level, so this is my test rig, not the game. At 60 fps a tap spans
    several frames. A real phone will tell.
- **Any sound by ear:** the music, the jingle, the mix, the ducking as
  heard. The suite measures them; only Fahad can listen.
- **A real phone:** frame rate, touch latency, the iPhone silent switch.
- **The 4× CPU throttle** the plan's scorecard asks for. The report says
  so too.
- I did not re-run the deliberate breaks of earlier rounds. Nothing has
  changed since round 9 verified them.

## Verdict

**Yes: by the plan's definition, level 1 is done, apart from what only Fahad
can do.**
- Items 1, 2, 5, 6, 7 and 8 are met on evidence I ran or read.
- Item 3 is met in the letter, by round 6's cold review and by my
  stepped re-run of both viewports today, neither of which found a
  blocker. But no one has yet played it with hands at full speed.
- Item 4 is met with two columns that need a sentence each (N3).
- Item 9 is met with two small omissions (N5, N6).
- Nothing changed in the game or the tests after `l1-r9`. All 357 checks
  pass twice in one page, the build check passes, and every bot band
  holds to the hundredth of round 9's figures.
- The hard rules hold as far as stills and code can show.

Open for Fahad, beyond his 18-minute session and twelve taste calls:
- whether the rusty soldier reads as a cowboy (N4);
- the corrected touch-rank number (N1).

The other five nits are edits to the write-ups, and none is above a nit.
