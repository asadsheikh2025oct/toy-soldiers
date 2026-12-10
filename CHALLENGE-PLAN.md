# Toy Soldiers — the challenge plan

*Written 2026-12-10, after the first independent game-design review
(`REVIEW-GAME-DESIGN-1.md`). Nothing here is built. Section 5 lists the
decisions that are Fahad's. Nothing starts until he has answered them.*

---

## 1. The problem, in measured numbers

The review's verdict was "a beautifully made toy, not yet a game", and the
numbers behind it check out against the code at `8627b79`:

| What | Value | Where |
|---|---|---|
| Enemies see and fire within | 200 px | `FIRE_RANGE`, `game.js:95` |
| The hero's auto-aim reaches | 340 px | `game.js:430` |
| Rusty soldier's bullet | 165 px/s, so ~1.2 s to cross his own range | `game.js:850` |
| A respawn sets wind to | 100, clears enemy bullets, restarts the 1.5 s grace | `respawn()`, `game.js:546` |
| Checkpoints | 5 in 140 columns; the builder demands one before every gap | `build-level.js` |
| Spread gun lasts | 10 s, from col 41 to about col 95 | `game.js:993` |
| A run without one shot (the reviewer's measurement) | cleared in 14.15 s, 0 collapses | review, run 3 |

So the game cannot be lost and does not need the gun. Collapsing heals you, a
checkpoint is a refill station, and the hero outranges every enemy by 140 px.
The level asks one question four times, because the builder's rules exclude
every harder beat.

Most of the remedy was already planned. Phase 5 in `QUALITY-PLAN.md` lists
hit-stagger (decided *yes, behind a toggle*), a difficulty curve, the open
question about the wound-up soldier, and score and rank (decided *yes*).
This plan pulls that work forward, adds what the review measured, and puts it
in an order where each step can be judged before the next.

## 2. The principle

**First make it losable, then make it interesting, then make it long.** A
longer level that cannot be lost is 28 seconds of walking instead of 14.
Every stage below changes as little as it can and ends at a gate.

## 3. How "harder" gets measured without lying

The project's two rules apply here as much as anywhere. **A bot is a region
standing in for a player.** A bot that clears the level does not mean a
person enjoys it. So bots are used only to set a floor and a ceiling, never as
the verdict:

- **The walker** holds right and jumps gaps and tacks, and never fires. It
  must **not** clear the level. Today it clears in 14 s.
- **The sprayer** holds right and holds fire. It must take real damage, and
  must collapse at least once on most seeds. Today no enemy bullet touches it.
- **The careful bot** stops, shoots each telegraph, and waits out a jack's
  open phase. It must clear on every seed, or the level is unfair rather than
  hard.

Every bot asserts its own preconditions in its detail line: that it reached
each section, how many enemies saw it, and how many shots were fired at it.
A walker that "fails" because it got stuck on a shelf proves nothing, and
must say so instead of passing.

**The verdict is Fahad's hands**, at each gate, on a laptop and on a phone.

## 4. The stages

### Stage A — Make it losable *(numbers only; no new art, no layout change)*

1. **Close the range gap.** Cap the hero's auto-aim near the enemies' range,
   and lift the enemies' range only as far as the visible screen allows: a toy
   must never fire from off screen. Starting point: auto-aim 260 px, enemy sight
   240 px, tuned by playing. `RUN = 190` is not touched.
2. **Make the rusty soldier's shot matter.** Bullet speed 165 → about
   240 px/s, keeping the 21-tick wind-up exactly as it is. The telegraph is what
   makes a faster shot fair.
3. **A collapse costs.** Respawn at the wind you had when you touched the
   checkpoint, not at 100, and a fall stops being a refill.
4. **Grace ends once you fire.** It exists so a new player can find the
   buttons, and a player who is firing has found them.
5. **Hit-stagger**, as decided on 7 December: being hit costs about half a
   second of control, behind a toggle so both versions can be played back to
   back.

**Gate A:** the walker fails, the sprayer is hurt, the careful bot clears,
and the 256 existing checks still pass, with any check that encodes an old
number updated *and saying why*. Then Fahad plays both toggle settings.

### Stage B — Give the gun one decision

Today holding fire is always right, yet the clear screen grades accuracy.
Pick **one** mechanic, not several:

- **Recommended: a spring in the gun.** About eight shots, then it has to
  rewind, and it rewinds only while you are not firing, with a visible
  ratchet on the hero's key. This is clockwork, which nothing else in the game
  is allowed to forget. It costs the sprayer, rewards picking moments, and
  needs one small HUD element and one ratchet sound (`Audio2.ratchet` exists).
- Alternative: a charged shot on release, which would pay off on the 3-hp jack.
- Alternative: the jack's lid takes damage only from the front.

Two more changes go with it:
- **The spread gun lasts until you are hit**, not for 10 seconds, so keeping
  the rescue toy's reward is a skill.
- **Accuracy counts only shots fired with a target in range.** Otherwise it
  is dropped from the clear screen.

**Gate B:** the sprayer does measurably worse than the careful bot on the
same seeds, and Fahad plays it.

### Stage C — Rebuild the level as a curve

1. **One idea at a time**, as phase 5 already says: a lone rusty soldier,
   then a gap, then a soldier across a gap, then the mouse, then the jack. Then
   the ideas in pairs.
2. **A "hard beat" allowance in `build-level.js`.** The builder's rules are
   right for the *floor* of the curve and stay as the safety net. A beat may
   break one rule only where it is listed by name, with the reason. Examples:
   a 3-tile gap a jack fires across, and a mouse's charge along a shelf you
   have to be on. The `--check` still fails on any break that is not listed.
3. **Set pieces built from the three existing toys.** A jack on a shelf over
   a mouse's runway. A rusty soldier across a gap, so you jump into his line.
   **A last encounter at the toy box:** the exit is earned, not walked into.
4. **The first tack moves to after the first enemy.** Today it costs a
   quarter of your wind in the first half second, before you have learned
   anything.
5. **Fewer checkpoints.** Two or three, placed before the hard beats rather
   than before every gap. The builder's "one before each gap" rule changes
   with them.
6. **Readability of the warnings.** The shut jack is 1.6–2.1 : 1 against the
   wall, measured by the reviewer, so his warning is the thing you cannot see.
   Give the box a lighter lid edge, to at least 3 : 1. Give the rusty
   soldier's wind-up one change you can read from across the screen. These
   touch phase-3 drawings, which is why they are listed in section 5.

**Gate C:** the bots pass again on the new layout. There is a check for the
curve itself: no two consecutive sections introduce two new ideas at once.
Then an independent design review, round 2, in the pattern of
`REVIEW-GAME-DESIGN-1.md`, and Fahad's play.

### Stage D — Teach it and grade it

- The three controls on the splash, as keys on a keyboard and as the pad
  shapes on touch. The jump hint uses the same choice ("HOLD SPACE", not "▲",
  on a keyboard).
- A brass key at the left end of the wind bar. Picking up a key visibly winds
  the bar, with a ratchet tick.
- **Score and rank**, decided on 7 December: a letter grade from time, toys
  stopped out of the total, rescued and collapses. Stats written as "toys
  7/10" and "rescued 0/1", so a player can see what they missed.
- **Best time and best rank kept** in `localStorage`, the second reason to
  play twice.
- **Touch pads clear of the floor**, where the review measured them covering
  the action.

**Gate D:** Fahad plays it on a phone from cold, with no explanation.

## 5. Decisions for Fahad

**Answered 2026-12-10: Fahad accepted all seven recommendations as written.**
The order is: round 1's sound-suite fixes (review §9: suite and wiring; the
voice changes wait for his listening pass), then stage A, then each stage after
its gate.

1. **Order.** Pause phase 4 after round 1's test fixes, do this, then
   do the music. *Recommended:* the music is best judged in a level where
   something is at stake, and round 1's fixes are small and fresh. Your
   listening pass on round 1 can happen at any point.
2. **Reopen level 1.** The layout and the builder's rules were settled. This
   plan changes both, but keeps it to one level and adds no new enemy types.
   *Recommended: yes.*
3. **Length.** *Recommended:* about one and a half times as long (≈210
   columns), using more of the three toys you already have. Twice as long is
   the review's suggestion, but the right length is the one the curve needs,
   so this is decided at stage C by playing, not here.
4. **The wound-up soldier** (open since phase 3). *Recommended:* he fires
   anyway, along the bearing he had when he started winding. Committing to the
   shot costs him accuracy, and stepping out of his line becomes a skill.
5. **The gun's one decision.** *Recommended:* the spring, with eight shots
   and then a rewind. The alternatives are in stage B.
6. **The spread gun lasts until you are hit.** *Recommended: yes.*
7. **Touch two phase-3 drawings** for readability: the shut jack's lid
   contrast and the rusty soldier's wind-up tell. *Recommended: yes, and only
   those two.*

## 6. What this plan does not do

- No new enemy types, no levels 2–7, and no change to `RUN`, the resolution,
  the hero's look or the pixel-art scale.
- No bedroom background. That is phase 6, and the review rated it moderate
  for identity and minor for play.
- It does not decide any number by argument. Every number above is a
  starting point for the gate that tests it.
