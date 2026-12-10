# Phase 4, round 1: the voices, and a check that a five-millisecond delay walks past

`8627b79`, "Phase 4, round 1: the voices are wired, and measured rather than
heard". Reviewed 9 December 2026 against `83dc2dc` and against
`QUALITY-PLAN.md` §6.

Every number below came out of the running build on `localhost`, a fresh page
with no tap, so `Audio2.ctx` was `null` and nothing had been initialised. Voices
were rendered through the real `Audio2` bus by handing `Audio2.init` an
`OfflineAudioContext`, the way `test-audio.js` does, with `ctx/bus/musicGain/noise/muted`
saved and put back each time. Game moments were driven by hand with
`tick` → `draw` → `afterDraw`. Where a check is in question I broke the thing it
guards in the live page, by re-evaluating the patched function at global scope
or by patching the suite's text before evaluating it, then re-ran
`runAudioTests` and restored the page. Each break is listed with the colour the
check came out. Where I quote a number it came from the page, not from a
comment.

All eight suites are green on a cold page with no console errors:
**38 + 75 + 37 + 23 + 19 + 13 + 21 + 30 = 256/256**, the count the commit
claims. I did not edit any code and committed nothing.

To show that the break harness worked, I made one mutation that had to go red:
`playerArt`'s contact test changed from `a.i === 8` to `a.i === 7`. It went red
(29/30, "6 off the contact frames"). So every green result reported below is
the check's own colour, not a patch that failed to apply.

---

## 1. Verdict

**Round 1 is ready for Fahad to listen to. It is not ready to sign off.**
Listening is what most of what remains needs, and §8 lists what to listen for.

The wiring is right, and I measured it rather than reading it. A landing plays
`land` once, graded by the fall. Standing through the `onGround` flicker plays
no landing. Steps fall on `run`/`runShoot` frames 0 and 8, 8 frames apart, and
the phase carries across the trigger as the comment says. Running, jumping and
landing while holding right does not stack a step on the landing: the first
step comes 18 frames after `land`, once the land clip's lock has run out. The
lethal single shot plays `killToy` alone, and the exit plays `levelClear`, not
the wind-up. Nothing clips: the loudest voice alone is `killToy` at 0.163, and
the worst pile-up the suite builds is 0.273, which leaves 11dB of headroom.
Mute cuts a sound already playing, at the bus. The stray-sample fix is real: I
put the old `hiss` back and the check read 7.4× and went red, as claimed.

What holds the round back, in descending order:

1. **The distinctness check fails only when two voices line up to the
   sample.** `checkpoint` rewritten as an exact copy of `key`, started 5ms
   later, passes: 30/30 green. Every one of the 78 comparisons it makes is
   phase-sensitive, so it measures "starts at the same instant" as much as
   "sounds the same". §3.
2. **One voice can disappear completely and all 30 stay green.** I deleted
   `Sfx.pop` and its call in `game.js`, and the jack went silent at 30/30. The
   voice-set check's bar is `>= 13` against a set of 14. More widely, 7 of the
   12 wired voices are proven wired only by a regex over the source text. §4.
3. **`step` is too quiet. Yes.** 89% of its energy is a 190→120Hz sine that a
   phone speaker does not reproduce. Through a 300Hz high-pass its peak is
   -41.3dBFS, under the suite's own -40dBFS floor. Holding fire while running,
   8 of 20 steps land inside a louder shot. And the one sound about the tin
   soldier's tin feet has no tin in it. §5.1.
4. **The stray-sample bar sits inside the noise.** At 48kHz, the rate this
   machine's real `AudioContext` runs at, the *fixed* code reads up to 2.19×
   against a 2× bar. That is the opposite fault: red on correct code, and
   the sample-rate precondition is never stated. §6.1.

Two smaller check faults also cannot fail: the "none in the air" clause (§6.2)
and the "drives the bus" clause (§6.3). There is also one wiring hole: the
spread gun can still play the hit-and-kill chord on a single frame (§7). None
of these blocks listening.

---

## 2. The suite, check by check: which ones can fail

I took the suite's own description of what each check guards and broke that
thing. "Red" means the check failed against the break, which is what it should
do. "Green" means it passed against the break and cannot see that fault.

| check | break | result |
|---|---|---|
| no primitive lets a full-gain sample through | `hiss` without `g.gain.value = 0` | **red**, 7.4× (44.1k) / 7.1× (48k) |
| same, tone half | `tone` without `g.gain.value = 0` | **green**, 1.3×, as the comment admits (§6.1) |
| muting mid-sound silences what is playing | `setMuted` sets the flag only, never the bus | **red**, -23.7dB both ways |
| Sfx.muted *drives the bus* and does not write storage | the same break | **green** (§6.3) |
| running plays a step on each contact frame | contact `8` → `7` | **red**, 6 off-frame |
| no steps standing still, *and none in the air* | `grounded &&` deleted from the step line | **green** (§6.2) |
| no two voices alike in spectrum and envelope | `checkpoint` := `key`, 5ms late | **green** (§3) |
| same | `checkpoint` := `key`, 0ms late | red |
| the voice set is the one this suite was written against, plus both coverage checks | `Sfx.pop` and its call deleted | **green** (§4) |

The commit says nine audio mutations and six `game.js` mutations all went red.
I believe it. The faults above are the ones those fifteen did not include.

---

## 3. Distinctness: an exact copy, a quarter of a frame late, is "distinct"

The check calls a pair confusable only if the spectral cosine is above 0.9
**and** the envelope cosine is above 0.9. The envelope is RMS in 5ms windows
taken from t = 0 of the render, and nothing aligns it to the onset. So shifting
a sound by one window moves all of its energy into different vector slots, and
the cosine drops even though the sound has not changed.

I replaced `checkpoint` with an exact copy of `key` (same `tin`, same two sine
notes), delayed by a growing amount, and read the pair out of the suite's own
`pairs` array:

```
shift   key/checkpoint spec   env     distinct check
 0ms         1.000            1.000   FAIL   (correct)
 5ms         1.000            0.877   ok     <- identical sound, passes
10ms         1.000            0.648   ok
20ms         1.000            0.329   ok
30ms         1.000            0.175   ok
```

Five milliseconds is a quarter of a frame, and nobody can hear it. In this file
it is also an ordinary thing for a voice to do: `killToy`, `hurt`, `pop`, `key`,
`checkpoint`, `wind` and `levelClear` all schedule parts of themselves with a
`delay`. A future voice made by copying another and nudging its timing will not
be caught.

The precondition next to it ("a voice IS alike to itself on another seed")
does not cover this, because both renders start at the same sample. It shows
that the instrument can say "alike" about an aligned pair. It does not show that
it can say "alike" about the same sound heard twice.

The envelope half also does very little work on the real cast. **20 of the 78
real pairs already score above 0.9 on envelope**, because every combat sound is
an attack followed by a decay: `hitToy/land` scores 0.998 and `shoot/hitToy`
0.991. Only one pair scores above 0.9 on spectrum. In practice the AND comes
down to "spectrum, at the same start instant".

**Fix:** align each envelope to its own onset (`measure` already finds `onset`),
or take the maximum envelope cosine over lags of ±50ms. Then add the shifted
copy to the precondition: the same voice, 5ms and 20ms late, must come out
ALIKE.

---

## 4. One voice can vanish and nothing notices

`rec('set', ..., VOICES.length >= 13 && ...)` with 14 voices. I deleted
`Sfx.pop` and stripped `Sfx.pop();` out of the `game.js` text the suite reads:

```
30/30
ok [set] the voice set is the one this suite was written against — 13 voices: shoot, jump, land, ...
ok [coverage] every Sfx call in game.js names a voice that exists — 12 names called
ok [coverage] every voice has a call site in game.js — all 11 wired; ...
```

The jack's lid would now open in silence, and that sound warns the player that
the jack is about to attack. The same deletion goes unnoticed for **`jump`, `pop`,
`key` and `checkpoint`**. The other voices are named somewhere else in the suite
(`M.shoot`, `Sfx.hurt()` in the pile-up, the spies), so deleting one of those
throws and the suite goes red, by accident rather than by design.

The wider version is rule 1 again. "Every voice has a call site" is a regex
over the source text, which stands in for "the game plays it". Only five voices
have a check that plays the game to the moment and counts the call: `land`,
`step`, `hitToy`, `killToy`, `levelClear`. The other seven (**`shoot`, `jump`,
`hurt`, `pop`, `key`, `checkpoint`, `rescue`**) are proven only by the text. A
call moved into a branch that never runs, or left behind in a commented-out
line, counts as wired.

**Fix:** pin the set by name (`VOICES` equals the 14 names listed, not
`>= 13`). Then give the seven a spy check each, in the same shape as the kill
check: fire, jump, take a hit, stand in the jack's sight line for 1.6s, touch
a key, a checkpoint and the toy. Each is a few lines and the harness exists.

---

## 5. The voices, as a designer

Levels below are peak, plus the loudest 50ms RMS window, at the suite's seed.
The "phone" column is the same render through two 300Hz high-pass biquads, a
rough stand-in for a phone speaker. It is a proxy and I say so. I have heard
none of this, and neither has anyone else yet.

| voice | peak | RMS50 | phone peak | phone RMS50 | reads as its event? |
|---|---|---|---|---|---|
| shoot | -27.5 | -37.8 | -22.1 | -36.1 | a "pew"; see 5.3 |
| jump | -27.4 | -37.6 | -26.2 | -34.5 | yes, a wound spring letting go |
| land | -21.1 | -34.1 | -23.1 | -36.4 | yes; the board is the right idea |
| **step** | **-38.7** | **-50.0** | **-41.3** | **-57.3** | **no; see 5.1** |
| hitToy | -21.7 | -34.1 | -18.9 | -30.8 | yes, struck tin |
| killToy | -15.8 | -27.7 | -16.2 | -26.8 | yes, and the loudest thing in play, as it should be |
| hurt | -16.9 | -28.2 | -20.2 | -31.4 | probably, but too close to the kill; see 5.2 |
| pop | -24.9 | -34.3 | -23.7 | -33.6 | yes |
| key | -19.9 | -32.2 | -19.4 | -31.6 | yes |
| checkpoint | -21.1 | -30.3 | -21.0 | -29.8 | yes, but see 5.4 |
| wind | -23.7 | -34.3 | -21.8 | -33.1 | yes |
| levelClear | -18.3 | -28.0 | -17.3 | -26.1 | yes |

The hierarchy is good. Kill sits above hit, hit above shot, and shot above
step. The shot, which fires most often, is one of the quietest. Every voice is
done inside 1.73s. As a set it is quiet against full scale: the worst pile-up
peaks at -11.3dBFS. That is fine while there is no music, but leave the
headroom question open for round 2, when the music has to fit underneath.

### 5.1 `step` is too quiet, and it is the wrong material

The commit asks whether -38.7dBFS is too quiet. It is, for three measured
reasons:

- **Most of it is below what a phone can play.** Split by component, the
  190→120Hz sine is **89% of the step's energy** (peak -39.7dB) and the noise
  burst is the rest (peak -40.9dB). Through the 300Hz high-pass the step's peak
  falls to **-41.3dBFS, under the -40dBFS floor the suite uses to mean
  audible**, and its RMS to -57.3. On a laptop the step is faint. On a phone
  it is almost certainly gone.
- **The shots cover it.** Running for 180 frames with fire held, I counted 20
  steps and 18 shots, and **8 of the 20 steps started 0–3 frames after a
  shot**, inside the shot's 65ms, under a sound 11dB louder. Running while
  firing is, as the `playerArt` comment says, "the commonest thing anyone does
  in this game".
- **It breaks the file's own rule in spirit.** `land` is "tin feet on a wooden
  board" and has a `tin(520)` in it. `step` is the same foot on the same board
  with less weight, and it is all board: a low sine and some filtered noise. The
  hero is the one character whose feet are tin, and his footstep is the one
  sound in the set with no metal in it.

The comment's worry, that "a footstep you can notice is a footstep you will
come to hate", is right. So the answer is not "louder". Make it a small bright
tick that a phone can play and that a gunshot does not erase: for example
`Audio2.tin(900 + which * 120, 0.03, 0.006)` on top of a lifted board burst
(high-pass up from 220 to about 400), with the overall peak brought up 4–6dB.
At those levels it would still be 5dB or more under the shot. That is a
starting point to listen to, not a measured answer.

### 5.2 The kill and the hurt are the same recipe, and what tells them apart is under the floor

`killToy` and `hurt` are both a struck `tin`, a filtered `hiss`, a `ratchet` and
a `duck`. Their envelope cosine is **0.967**, the third highest in the set.
What separates them is the pitch (300 against 210), `killToy`'s 190→70 triangle,
and the two ratchets, which the comments call "the spring unwinding" and "the
hero's own key rattling". I rendered each ratchet alone and set it against the
rest of its voice in the same window:

```
killToy 120-200ms: ratchet peak -39.4dB, body rms -47.5   <- audible in the tail, just
killToy 200-270ms: ratchet peak -40.1dB, body rms -61.8
hurt     50-150ms: ratchet peak -42.6dB, body rms -41.5   <- masked
hurt    150-250ms: ratchet peak -43.3dB, body rms -64.4   <- under the -40 floor
```

The ratchets carry 0.4% and 0.2% of their voices' energy. The kill's spring is
at the edge of hearing. The hurt's key rattle is below the suite's own
audibility floor for its whole length. So the one detail meant to make the
hurt the hero's own pain, rather than a toy breaking, is the one the player
will not hear. These are the two sounds the player most needs to tell apart in
a fight. Give the hurt something the kill does not have: the key rattle at 2–3×
its level, a falling pitch on the hero's own spring, or a doubled strike. Then
listen to the two side by side.

### 5.3 `shoot` is mostly a square-wave pew

By energy, `shoot` is **68% the square 760→266Hz sweep**, 22% `tin` and 10%
`hiss`. A falling square sweep is the most generic sound in game audio. The
header of `audio.js` says "a sound that could belong to either game is a sound
that has not been written yet", and of the twelve voices this is the one that
could belong to any game. A pop gun is a cork and a tube: a short noise click
with a hollow resonance. Try the tube as a triangle or sine around 500–700Hz,
and let the `tin` carry the body rather than sit at 0.018 under a square at
0.035. Fahad should listen to this one first, because it plays more than every
other voice combined.

### 5.4 Two of the three "kind" moments are in a minor key

From the frequencies in the source: `checkpoint` is 784 / 988 / 1319Hz = G5,
B5, E6, an **E minor** triad. `wind`'s answer is 880 / 1046 / 1318Hz = A5, C6,
E6, **A minor**. Only `levelClear` (C, E, G, C, E) is major, and `key` is a
plain fifth. A minor triad on a music box reads as wistful. That may be exactly
what the run-down rescue toy coming back to life should sound like, but for a
checkpoint it reads as faintly sad. This is a call for Fahad's ear, not a
fault. I raise it because nothing in the comments says it was chosen.

### 5.5 The rule at the top of the file

Everything passes the "tin, a spring or a wooden floor" rule except the
square-wave body of `shoot` (5.3). A music box is a steel comb driven by a
spring, so the sine voices fit. The "last marching snare" in `levelClear` is a
single 100ms hiss band, and a toy drum is a tin drum, so that is in bounds,
though it will probably read as a "tss" rather than a snare. Nothing implies a
throat. Nothing borrows from the two franchises the project steers clear of.

---

## 6. The other checks that do not measure what they say

### 6.1 The stray-sample check: the bar is inside the noise, and the rate is assumed

The check renders 300 hisses at volume 0.01 and fails if the global peak is
2× the volume or more. But band-filtered white noise has a crest factor of its
own, and on correct code that crest lands near the bar. I swept the **fixed**
`hiss` over 12 seeds at both rates:

```
44100 (what the suite renders):  1.38 1.38 1.46 1.27 1.30 1.50 1.65 1.50 1.22 1.78 1.32 1.30
48000 (this machine's real ctx): 1.87 1.74 1.73 1.75 1.54 1.91 1.77 1.58 1.57 2.19 2.03 1.74
```

At 48kHz, 2 of 12 seeds put correct code over the bar. The suite is safe only
because it renders at 44.1kHz with seed 1. The comment's argument that "the
voices' own delays are whole samples at 44.1kHz" is the same kind of
unstated precondition. A fresh `AudioContext` in this pane reported
`sampleRate: 48000`, which is the rate the game actually plays at here. (The
bug does reproduce at 48k: 7.1× unfixed.)

**Fix:** measure the defect itself, not a peak that stands in for it. The stray
sample is a **single** sample far above its neighbours, so test each burst's
first few samples against the median level of the burst. Also render the sweep
at both 44.1k and 48k.

The tone half of this check went green with `tone`'s zeroing removed (1.3×).
The comment says so, and I agree with what it says: in this browser an
`OscillatorNode` does not emit a sample before its start, so the bug cannot
happen there, and that half guards nothing in Chromium. Other engines are
untested.

### 6.2 "none in the air" cannot fail

With `grounded &&` deleted from the step line in `playerArt`, the check stays
green: "26 frames airborne holding right: 0", 30/30. That is not luck. A few
lines above, `if (!grounded) s.anim.set(rise/fall)` runs whenever `s.lock <= 0`,
and every clip that sets a lock (`hurt`, `land`, `collapse`, `cheer`) is not a
run clip. So `onRun && !grounded` cannot happen, and the clause guards dead
code. Asserting `airFrames > 10` asserts that the hero was in the air. The
property under test is that the run clip was playing in the air, and the hero
being airborne stood in for it. It is harmless today. Either say in the check
that the clause holds by construction, or drop it from the name.

### 6.3 "drives the bus" does not look at the bus

`flips` reads `Sfx.muted` and `Audio2.muted`, and the first is a getter for the
second. With `setMuted` reduced to `this.muted = m`, the check stayed green. The
mid-sound check next to it caught the same break (29/30), so nothing is lost.
But the name claims something the check does not measure. Rename it to "toggles
the flag and does not write storage".

### 6.4 Numbers in comments that nothing measures

- **"killToy peaks at 8ms, inside the first 16.7ms hit-stop frame."** That is
  true on the sound's own clock. The real `AudioContext` here reports
  `baseLatency` 0.010s and `outputLatency` 0.040s, so 50ms, which is the whole
  three-frame `HOLD`, passes before anything reaches the speaker. The display has
  latency too, so the two may still land together, but nothing measures that,
  and the claim should say "relative to when it is scheduled".
- **"run1 and run9 … where the STRIDE table puts the heel ON the board."** It
  is correct. Reading `soldier.js`, `CYCLE[0]` and `CYCLE[4]` are the two
  contact rows (`lead.lift 0`, "the heel is ON it"), and `at = i / 2` maps them
  to run indices 0 and 8. But `0` and `8` are typed in `game.js` and typed again
  in the test, so "0 off the contact frames" compares a number with itself.
  Re-time the clip and both stay green. Derive the indices from the clip, or
  assert them against the table.
- **`380` and `8 / 60`** are retyped in the test, from `game.js`'s force
  divisor and from the 1-tick run frames. Both are correct today and will drift
  silently.
- **`Sfx.ctx`, "kept for the old call sites"**: there are none. `grep`
  finds no `Sfx.ctx` in `game.js`.

---

## 7. A wiring hole: the chord the round removed comes back with the spread gun

The commit removed `hitToy` from the lethal hit because "two struck tins a
fifth apart was a chord, not an impact". `if (e.hp > 0) Sfx.hitToy()` decides
that per bullet. I pushed two bullets into a 2hp rusty soldier on one frame,
as two pellets of the three-pellet spread do at close range:

```
two bullets, one frame, 2hp rusty: alive false, voices ["hitToy","killToy"]
```

The first pellet takes it to 1hp and plays the hit. The second kills it on the
same frame and plays the kill. That is the same chord. The game check fires one
bullet per frame, so it cannot see this. It only happens with the spread gun,
which you get after the rescue and which lasts 10 shots. The fix is cheap: mark
the enemy as hit this frame and voice it once, after the bullet loop, as a kill
if it died and as a hit otherwise.

---

## 8. For Fahad: what to listen for

In the order I would listen, in the real game, on a phone and on a laptop:

1. **The shot**, for a minute of running and firing. Does it sound like a tin
   pop gun, or like a generic "pew"? (§5.3)
2. **Footsteps on a phone.** Can you hear them at all while running? Can you
   hear them while firing? (§5.1)
3. **A kill and a hurt, back to back.** Can you tell, eyes shut, which one
   happened to you? (§5.2)
4. **The checkpoint and the rescue toy waking.** Minor-key music box: right or
   sad? (§5.4)
5. **The level end** after the rescue. Is the major flourish the right
   full stop?

The `duck` calls in `killToy`, `hurt`, `wind` and `levelClear` do nothing yet:
`musicGain` has nothing connected until round 2. So the music-ducking side of
those moments cannot be judged now.

## 9. What should change before round 1 closes

In the suite:
- §3, onset-aligned envelopes, with a shifted copy in the precondition
- §4, the voice set pinned by name, plus spy checks for the seven voices proven only by their text
- §6.1, a per-burst spike measure, rendered at 44.1k and 48k
- §6.2 and §6.3, names that say what they measure

In the voices, after Fahad listens:
- §5.1, the step
- §5.2, the hurt
- §5.3, possibly the shot

In the wiring:
- §7, the spread gun's hit-and-kill chord
