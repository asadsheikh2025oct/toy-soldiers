# Prompt to continue phase 4 in a new session

Copy everything below the line into a new session in this folder.

---

Continue phase 4 (sound and music) of Toy Soldiers, in
`C:\Users\asadi\Documents\claude-local-drive\games\toy-soldiers`.

## Where things stand

Phase 3 closed and Fahad signed it off on 2026-12-09, after six independent
review rounds. HEAD is `46583b8`. The suite is **226 checks, all green**.

**Uncommitted work in progress, which is where you pick up:**

- `audio.js` — NEW, written but not wired, not tested, not committed. It holds
  an `Audio2` engine (bus, mute, `tone`, `hiss`, `tin`, `ratchet`, `vary`,
  `duck`, a one-second noise buffer) and an `Sfx` object with the phase's
  effects set: `shoot`, `jump`, `land`, `step`, `hitToy`, `killToy`, `hurt`,
  `pop`, `key`, `checkpoint`, `wind`/`rescue`, `levelClear`, `jingle`.
- `QUALITY-PLAN.md` — the phase 3 sign-off and the phase 4 opening are
  written into section 6.

Nothing else has been touched. `game.js` still carries its old inline `Sfx`
object (around line 58) with eight one-line blips, and still calls
`Sfx.shoot/hitToy/pop/hurt/jump/rescue/checkpoint/key`.

## What to do next, in order

1. **Delete the old inline `Sfx` from `game.js`** (the block under
   `// ---- audio ----`, about lines 55-78) and add `<script src="audio.js">`
   to `index.html` BEFORE `game.js`. Check `soldier.html` too — it loads the
   character files and may not need audio, but it must not break.
2. **Wire the events that do not fire yet.** `land`, `step`, `killToy` and
   `levelClear` are new names with no call sites. Specifically:
   - `land` when `player.onGround` goes false→true, scaled by impact speed.
   - `step` on a footfall during the run cycle — the hero's `run` clip is in
     `soldier.js` and the contact frames are the place to hang it.
   - `killToy` where an enemy's hp reaches 0 (search `e.alive = false`).
   - `levelClear` where `state = 'clear'` is set (`game.js` ~line 713). Note
     that line currently calls `Sfx.rescue()`, which is wrong — `rescue()` is
     the wind-up of the rescue toy and is correctly called at the touch
     (~line 1006). The level end should be `levelClear()`.
3. **Write `test-audio.js`.** This is the interesting problem of the phase and
   the reason to go slowly. You cannot screenshot a sound. Use
   `OfflineAudioContext`: render each voice into a buffer and measure it.
   Things worth asserting, all of which have failed in similar code before:
   - every voice actually produces sound (peak above silence) — the audio
     equivalent of a clip that is named but never advances;
   - no voice clips (peak <= 1.0);
   - no voice outranges its slot — e.g. `killToy` has to land its peak inside
     the first of the three hit-stop frames (50ms), because the plan says the
     slot is an impact, not a sustain;
   - distinct events are distinguishable — spectral centroid or peak-time
     between, say, `shoot` and `hitToy` must differ by a real margin;
   - mute is honoured by the bus, not per voice;
   - the whole set is in `clipList`-style coverage: every `Sfx` method that is
     a voice has a call site in `game.js`, and every `Sfx.` call in `game.js`
     names a method that exists. (Phase 3's showcase check is the model.)
4. **Listen to it.** Phase 3's recurring lesson was "an instrument that
   measures the atlas is not measuring the game", and phase 4's version is
   worse, because there is no screenshot at all. Render the voices offline and
   look at the waveform, and also play them in the running game and say
   plainly in the commit what you could and could not verify.
5. **Run everything cold** (226 + the new audio checks), three randomised
   playthroughs, then commit.
6. **Start an independent game-design reviewer** for phase 4 round 1 — fresh,
   not forked, in the pattern of `anim-review-1` through `anim-review-6`.

Music (the bedroom track: music box, pizzicato, marching snare) and the
launch jingle on the splash screen are phase 4 round 2 — `audio.js` already
has `Audio2.musicGain` and `duck` waiting for them, and
`games/platformer/game.js` lines 259-400 hold the proven step sequencer with
note-name notation to lift.

## The constraints, which are not negotiable

- **No resemblance to Metal Slug (SNK) or Toy Story (Pixar).** Never
  introduce green plastic army men with flat bases, a cowboy doll, a
  spaceman, a piggy bank, a slinky dog, a potato-head, little green aliens, a
  destructive child, humans of any kind, or "toys come alive when people
  leave" as a premise. The hero is a wind-up TIN soldier — clockwork, keys,
  levers.
- **No character may resemble a Nazi German soldier or SS officer** in
  uniform, cap or insignia. Fahad set this explicitly and it governs
  everything.
- **Settled, do not reopen:** art stays drawn in code; the hero wears red with
  a brass key on his back; `RUN = 190` must not change; the resolution is
  settled and a higher-resolution redraw or canvas smoothing must never be
  proposed; do not add enemies, change the level, or build levels 2-7.
- **Fahad confirms each phase before the next one starts.**

## How to work in this repo

- `python` is NOT on this machine. Use node.
- Write patch scripts to a file and run them with node. Never paste them into
  the shell — quoting mangles template literals and regexes and has silently
  produced broken code here before. There is a reusable anchor-patcher at
  `scratchpad/p6b/ap.js` (takes a dir and a JSON array of
  `[file, from-file, to-file]`, and throws unless each anchor matches exactly
  once).
- Run the dev server with the preview tool, not Bash. The launch config is
  named `toy-soldiers`, port 8082.
- Mute audio while testing via the `ts-muted` localStorage key — though note
  that this phase is about audio, so you will want it unmuted deliberately and
  the suites muted.
- The browser pane pauses `requestAnimationFrame` when it is not the visible
  tab. Drive the animation by hand (`tick`, `draw`, `afterDraw` in a loop).
- The test files are standalone and are not loaded by any HTML page. Fetch and
  eval them in the running page. Their entry points are NOT uniformly named:
  `test-soldier.js` → `runArtTests`, `test-game.js` → `runTests`, and the rest
  are `run<Name>Tests`. Run them with
  `new Function(text + '\nreturn ' + entry + '();')()`.
- Commit messages end with
  `Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>`.

## What phase 3 learned that phase 4 will need

Six rounds, and four checks shipped that could not fail. The sixth reviewer
made me separate two rules that look identical in a detail line:

1. **A region standing in for a thing.** Three of the four sampled somewhere
   convenient instead of measuring the thing itself — a column band that
   contained the body, a 40x40 patch that contained the heading, a luma
   threshold that excluded the very copy it was counting. The instruments that
   work SUBTRACT rather than sample: bake a pose twice and diff, move the hero
   and diff.
2. **Assert every precondition, not only the result.** The fourth printed the
   offset it had frozen and never asserted it, so with the shake stubbed out
   it passed reporting `frozen at (0, 0)`.

Do not merge these two rules. The merged version catches only the fourth.

And the habit underneath all of it: **a comment that states a measured-sounding
number the build does not support** happened nine times in phase 3. If you
write a number in a comment, measure it or tie it to a check.

Expect to make the same class of mistake in audio, where it will be easier,
because a sound that is silent, clipped, or identical to another sound looks
perfectly fine in a passing test.

---

Reviews of phase 3 are in `REVIEW-PHASE3-PASS6.md` through
`REVIEW-PHASE3-PASS6D.md` if you want the detail. `QUALITY-PLAN.md` section 6
is the shortest way in.
