# Review: level 1, round 5 (sound)

An independent review of the uncommitted round 5 against tag `l1-r4`. My lens: phone and touch, plus the melody check.

**How each finding was judged:**
- *measured*: offline renders through Audio2's own bus, the suites, a deliberate break, element rects, console state;
- *stepped frames*: the game driven with `update(1/60)`;
- *real-time preview*: the game played in the browser pane;
- *opinion*: anything I could not measure. Anything about how it *sounds* is Fahad's call: I can't hear.

**Setup.** The browser pane was hidden for this session, so I judged the moving parts by console state and offline renders, not by watching. `launch.json` pins port 8082; another server held it, so the preview came up on 55690. It serves this folder.

**A disclosure.** After my cold pass, a `grep` for "music" over `QUALITY-PLAN.md` printed about six one-line matches from the round write-up block (lines 699 and 784–804). I stopped there. Every finding below rests on code, renders or mutations, not on that text.

## Suites

| Suite | Result |
|---|---|
| teach | 15/15 |
| desk | 23/23 alone. 22/23 after teach in one page, which happens at `l1-r4` too (N10) |
| challenge (bots) | 28/28 |
| game | 74/74 |
| room | 15/15 |
| feel | 37/37 |
| soldier (art) | 38/38 |
| rusty | 21/21 |
| mouse | 19/19 |
| rescue | 13/13 |
| jack | 23/23 |
| audio | 42/42 |

**The bots are unchanged** (*measured*). I exported `l1-r4` and the working copy into `_mut/`, each with a `<base href>`. I ran `runChallengeTests` first in a fresh page for each. All 28 result lines are identical, character for character. Round 5 touches no collision: only `audio.js`, the pause, the switches, the shake offset and one pause line.

## Breaking the new checks

| Break | Check | Result |
|---|---|---|
| `killToy` without its `duck` | `[duck]` | **FAIL**: −44.4 dB before, −42.9 after (−47.6 with the duck) |
| music wired past `musicOut` | `[switches]` | **FAIL**: music off is 4.4e-2 from the shot alone |
| `shakeOffset` ignores the setting | `[shake]` | **FAIL**: off 4 px |
| the pause hint at 10 px | `[text]` | **FAIL**: "H: screen shake on" 10px |
| `draw()` back to `Fx.offset()` | `[shake]` | **passes 15/15**: see N1 |
| `pause()` without `Music.stop()` | teach, audio | **passes 15/15 and 42/42**: see N2 |
| the footstep back to 0.016 / 220 Hz | `[phone]` | not run. The review it answers measured −41.3 dB, under the bar. The check's one seed decides, though (S3) |

The duck check has a fair margin: no duck reads +1.5 dB, the bar is −2.5 dB, and the duck gives −3.2. `_mut/` is deleted.

## The melody

`Music.MELODY`, in eighth notes, C major, 100 bpm (`.` holds, `-` rests), one bar per line:

| Bar | Notes | Bar | Notes |
|---|---|---|---|
| 1 | C5 . E5 G5 . A5 G5 . | 5 | E5 G5 C6 . B5 G5 A5 . |
| 2 | E5 . D5 . C5 . - - | 6 | G5 E5 F5 . D5 . - - |
| 3 | D5 . F5 A5 . B5 A5 . | 7 | C5 D5 E5 G5 F5 D5 B4 . |
| 4 | F5 . E5 . D5 . - - | 8 | C5 . . . - - - - |

The bass, on beats one and three: C3 G2 | C3 G2 | D3 A2 | G2 D3 | C3 E3 | F2 G2 | A2 G2 | C3 G2.

**The opening phrases as notes:**
- **C E G A G | E D C** (bars 1–2), rhythm long-short-long-short-long;
- then the same phrase a step up: **D F A B A | F E D** (bars 3–4);
- then **E G C' B G A | G E F D** and **C D E G F D B C** (bars 5–8).

**Do I recognise it?** No. I can't name a nursery rhyme, march, folk song, film or game theme that it is. The closest echoes I can find:
- the first five notes, **C–E–G–A–G**, share their outline with the start of "Michael, Row the Boat Ashore" (C–E–G–E–G–A–G). That song has an extra E–G, a different rhythm, and goes on E–G–A–G, not E–D–C;
- **G–A–G–E** is a stock figure in 19th-century American folk tunes;
- repeating a phrase a step higher, as bars 3–4 do, is a stock device.

**My doubt is low but not zero.** The plan makes any doubt a stop-and-ask, so this goes to Fahad: hum bars 1–4 once and say whether they call anything to mind (*opinion*).

## First impressions (cold, before code)

- **Desktop.** The splash gives way and the game starts. Three round buttons sit top right: ♪, pause, and the speaker. On the pause screen:
  - the canvas says "H: screen shake on";
  - **a DOM button below it says the same thing**, "Screen shake: on".
- **The music starts a beat after the first key.** In one run I pressed P about 1.5 s in, and Music was not playing while paused. That led to S1.
- **The two off states look different.** Effects off swaps 🔊 for a colour 🔇 emoji. Music off only dims the ♪. At a glance, the dimmed ♪ reads as "disabled".
- **Touch, 740 × 360.**
  - The icons are hidden on the splash and shown in play.
  - The pause screen shows "tap to go on" and a pill button, "Screen shake: on".
  - Tapping the pill toggles shake and stays paused.
  - Tapping ♪ while paused switches the music on without starting it, and it starts when play goes on.
- **The switches persist** (*measured*): `ts-sfx`, `ts-music` and `ts-shake` survive a reload, and the buttons repaint from them.
- **Each switch silences only its own half** (*measured*): with effects off, `musicOut` stays at 1 and the music plays; with music off, `musicOut` is 0 and the effects play.

## Findings

### Should-fix

**S1. Pause in the first 1.7 s and the music never starts, for the whole run.** (*measured*, console)
- Steps: `launch()`, `pause()` 300 ms later, wait 2.5 s, `unpause()`, wait 2.5 s. Result: `Music.playing === false`, and it stays false.
- Why:
  - `launch()` starts the music from a 1.7 s `setTimeout` guarded by `!paused`, so while paused the timer does nothing;
  - `pause()` records `musicWas = Music.playing`, which is false before the timer fires;
  - so `unpause()` doesn't start it either.
- How a player hits it:
  - press P or Esc straight after the splash;
  - on a phone, a notification or app switch in those 1.7 s (`blur` and `visibilitychange` both pause).
- They then play the level in silence, with the ♪ showing "on". Only toggling ♪ twice brings the music back.
- Fix direction: let `unpause()` start the music when `Audio2.musicOn && started` and no jingle timer is still pending. Add a check for it.

**S2. On a phone speaker, the "pizzicato" and the "marching snare" fall under the suite's own audibility floor.** (*measured*, offline renders through a 300 Hz high-pass, 8 bars)

| Part | Peak, full range | Peak, high-pass | RMS, high-pass |
|---|---|---|---|
| music box | −30.5 dB | −30.5 dB | −46.0 dB |
| bass (triangle, C3–G2) | −30.0 dB | **−39.7 dB** | **−66.6 dB** |
| snare | −42.4 dB | **−42.5 dB** | −70.7 dB |
| all | −24.7 dB | −29.4 dB | −45.9 dB |

- The bass sits at 98–147 Hz, under the high-pass. Its RMS falls 14 dB through it and ends 20 dB under the music box.
- The snare is under −40 dB even at full range.
- `[music]` measures only the sum, which the music box carries.
- On a phone, then, the bedroom track is in effect a music box alone. The round asked for three instruments.
- Possible directions (*opinion*):
  - lift the bass an octave, or give the pluck a brighter partial;
  - bring the snare up toward the effects' floor.
- Measure each part through the high-pass. Whether the bed should be that thin is Fahad's ear.

**S3. The footstep fix is marginal, and its check depends on the seed.** (*measured*)
- `[phone]` renders `step` once, on seed 1, and reads −37.2 dB.
- I rendered `step(0)` and `step(1)` on 12 seeds each, through the same high-pass:
  - peaks ran from **−41.6 to −33.9 dB**;
  - **2 of the 24 fall under −40**.
- A peak of filtered noise is the wrong statistic to set a floor with. Over its 35 ms the step's RMS is −53.8 dB.
- The music's 35 ms RMS through the high-pass is higher than that **52% of the time**: median −52.9, p90 −40.0, max −37.4.
- So with the music on, the step is now under the music about half the time, in the band a phone plays.
- `[music]` passes because it compares the music's *RMS* (−46.0) with the quietest voice's *peak* (−38.6). That comparison flatters the music by roughly the noise's crest factor.
- Fix direction:
  - measure the voices by RMS, or the worst of several seeds;
  - compare the music's short-term level with the step's.
- Whether the footstep survives on a real phone, with music on, is Fahad's check. REVIEW-PHASE4-PASS1 §5.1's points also still stand: give the step some tin, and keep it out from under the shot (*opinion*).

### Nits

**N1. `[shake]` tests the helper, not the screen.** (*measured*) With `draw()` reverted to `Fx.offset()`, teach is 15/15. Every shake path does go through `shakeOffset()` today: `draw` and `drawOutro`, by grep. Read the drawn offset, or spy `ctx.translate`, under a live shake.

**N2. Nothing checks that pausing stops the music or that going on restarts it.** (*measured*) With `Music.stop()` removed from `pause()`, teach is 15/15 and audio 42/42. The new teach clause checks only the reverse: music that was off stays off. The behaviour itself is right (*real-time preview*: paused stops it, going on restarts it, from where it was).

**N3. After a main-thread stall, the sequencer plays every missed step at once.** (*measured*)
- With the music playing I blocked the thread for 1 s.
- The scheduler then booked **8 music voices at the same instant** (delay 0): box notes, a bass and a snare from about three steps.
- A stall over about 95 ms (the 120 ms lookahead minus the 25 ms timer) makes a cluster. A phone's GC or a busy frame can cause one.
- Fix: when `next < currentTime`, skip `next` forward instead of booking the past.

**N4. The two switches show "off" in two different visual languages, and neither carries its state for a screen reader.** (*measured* CSS, *opinion*)
- Effects off swaps the glyph to a colour emoji.
- Music off is `opacity: 0.45` plus `line-through`. That line is about 1 px across a narrow 17 px ♪, and in a close crop it barely shows.
- Neither button has `aria-pressed`, and the effects button has no `aria-label`.
- Done item 8 asks for "no state shown by colour alone". Dimming isn't hue, so it passes on paper, but it's the weakest cue on the bar.

**N5. Touch targets** (*measured* rects at 740 × 360, *real-time preview*):
- The three icons are **36 × 36 px, 8 px apart**, under the usual 44–48 px guidance. They are distinct and reachable.
- The shake pill is 143 × 33.
- Any tap on the pause screen that misses the pill **goes on with play** instead of toggling shake. It's recoverable, but a near-miss feels like the button ignored you.
- **They do not cover play** (*stepped frames*): over 112,192 frames of the challenge bots, run with the touch camera, the hero and the toys never entered the buttons' area (canvas x 554–640, y 0–44). Enemy shots crossed it in 13 frames.

**N6. The desktop pause screen offers shake twice:** the canvas line "H: screen shake on", and the DOM pill "Screen shake: on" under it (*real-time preview*). Show one, for example the pill with "(H)" in it.

**N7. The music plays on under the level-clear sting and the clear screen** (*opinion*). `levelClear` ducks it to 0.3 for 1.8 s, then it swells back to full over the stats and rank. A fade or stop on clear would let the sting be the full stop. That's for Fahad's ear.

**N8. The loop is 8 bars, 19.2 s.** The careful bot clears in about 43 s and the person bot in 37–67 s, so a first-time player hearing it 6–12 times is plausible. Whether it wears is Fahad's ear (*opinion*).

**N9. With effects off and music on, the first 1.7 s after the tap are silent,** because the jingle is an effect (*measured* by code). Minor.

**N10. Older, not round 5: test order.** The desk suite's cushion check fails after `runTeachTests` in the same page ("rose up to 5px … steepest step 7px"), at `l1-r4` too. Alone it passes 23/23. Some state leaks out of teach.

**N11. Older, not round 5: the bots' ranks depend on the viewport.** At 740 × 360, with the touch camera, `[rank]` fails identically at `l1-r4` and round 5: the sprayer earns a B on seeds 1 and 6. The rank table in `FOR-FAHAD.md` describes the desktop camera only.

**N12. For the phone check, not testable here.** On an iPhone, Web Audio is commonly silenced by the ring/silent switch. If so, the whole sound round is mute for those players. Fahad should try it with the switch both ways (*opinion*).

## What earns praise

- **The routing is right.**
  - The effects go to their own gain, and the music to `musicGain`, then `musicOut`, then the bus.
  - So the duck and the music switch never fight over one value.
  - The switch test compares whole renders to 1e-6 and fails on a miswire.
- **The small-text check is real.**
  - It spies `fillText`, every canvas string goes through `fillText`, and the smallest font in `game.js` is 12 px.
  - A 10 px break failed it.
- **Shake off really is off on every path,** the outro included.
- **The music is booked on the audio clock,** and the offline render is driven through the game's own bus.
- **The duck check has real margin** against its break.

## Ideas for Fahad

- Should the music stop at the clear, so the sting ends the level?
- Should the music box get a second 8-bar section, given how often the loop will play?
- Should the rank table also be shown for the touch camera?

## For Fahad's ears and phone

1. **The melody:** hum bars 1–4 (C E G A G, E D C, then the same a step up). Does it call any tune to mind? (stop-and-ask)
2. **On a phone with music on:** can you hear the bass and the snare at all (S2)? The footsteps while running (S3)?
3. **The music under a kill:** a dip you can feel, or nothing?
4. **On an iPhone:** with the silent switch on, is there any sound (N12)?

## Verdict

Round 5 delivers the scope:
- music;
- the jingle;
- separate, persistent switches;
- the duck;
- the shake toggle;
- no canvas text under 11 px.

The new checks mostly measure what they name. **No blocker.**

**One should-fix is a plain bug: S1.** An early pause loses the music for the whole run. Fix it, and add a check for it, before round 6. **S2 and S3 are the mix not yet doing its job on a phone.** The bass and snare vanish, and the footstep is marginal and seed-dependent. They need a per-part measurement, then Fahad's ear. The melody is not a tune I recognise. Its opening contour is generic enough that Fahad should confirm it by ear.
