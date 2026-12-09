# Round 6d — verification, and the phase verdict

Commit under review: `5587fc8`.

**226/226 green, twice, on a cold page**, clean tree: game 75, rescue 13, jack 23,
mouse 19, rusty 21, feel 37, art 38.

---

## Verdict

**Phase 3 closes. Take it to Fahad.**

All three items are in and all three go red when broken. I have nothing left that
touches the work of this phase.

Two things to carry with it, neither of which blocks sign-off:

1. **The lesson you want to write into the phase record is the wrong one** — or
   rather, it is one of two, and it is the one that would have caught the fewest.
   I checked it against the four actual checks. §3.
2. **One more instance of the pattern, found by sweeping all 227 `rec()` calls**:
   `test-game.js:83` prints `vy capped at ${TERMINAL_VY}` and asserts
   `player.vy <= 901`. I raised `TERMINAL_VY` to 900 on disk and it passes,
   reporting *"vy capped at 900"*. One word. It predates phase 3 and it is the
   only other one in the suite. §4.

---

## 1. The three items — verified red

| mutation | check | result |
|---|---|---|
| `Fx.shake` replaced by a no-op | `[cheer]` shake guard | **RED** — *"38 rows with no shake and 38 with one frozen at (0, 0) — AND NO SHAKE WAS IN FLIGHT, so this proved nothing"* |
| `kk` removed from the HUD blit, on disk | `[cheer]` shake guard | **RED** — 41 rows against 38 |
| `cheer3` gun `y: 8 → 14`, on disk | `[sheet]` barrel | **RED** — *"cheer3 crown 4 barrel 12 (−8); worst of the three lifted is cheer3 at −8"* |

The clause closes the hole in both directions: the guard still catches the fault
it was written for, and it no longer passes when there is nothing to catch. The
added sentence in the detail is the right touch — a reader who sees `(0, 0)` is
now told what it means instead of having to work it out.

The barrel check is well built and I tried to get round it:

- `lifted.length === 3` is asserted, so a pose that drifted out of the lifted set
  by its crown row fails rather than silently shrinking the sample.
- `heights.every(h => h.crown >= 0 && h.barrel >= 0)` catches `topRowOf`
  returning −1, so repainting the cap or the rifle cannot make the check pass by
  finding nothing.
- The ±2 band is the claim the comment makes, not a threshold fitted to the
  drawing, which is the distinction this phase has spent three rounds on.

Shipped numbers, which match my 6c table to the row: **cheer1 +7, cheer2 +1,
cheer3 −2, cheer4 −1, cheer5 +7.**

Two notes, neither an item:

- **`cheer3` sits exactly on the bar at −2.** One more row down and it fails.
  That is the correct behaviour for a bar that *is* the claim, but it means the
  next person to touch `cheer3`'s grip gets a red check rather than a margin, and
  the comment does not say so. Worth half a sentence next to the five numbers.
- `topRowOf(n, steelCols)` takes the topmost steel pixel **anywhere** in the
  frame and calls it the barrel. True today — the rifle is the only steel on the
  hero in these poses — but a steel buckle or badge drawn high would move the
  measurement without moving the barrel. Cheap to pin by requiring the topmost
  steel to be right of the cap's columns, if you ever add one.

---

## 2. B and C, checked against the build

| claim | measured | ✔ |
|---|---|---|
| `steel.body` luma 100.5, 36 clear of the wallpaper's 64.5 | 100.5, 64.5, gap 36.0 | ✔ |
| 2 luma **below** the commonest floorboard at 102.5 | `#8d5c38`, luma 102.5, gap −2.0 | ✔ |
| separates from the floor by hue, dE 43 | 43.2 | ✔ |
| dE 11.8 from the lamplit wall `#5b5270`, under the dE 12 the check calls separation | 11.8 | ✔ |
| 5 of 27 rifle pixels count on the x 2362 shelf | 5 of 27 | ✔ |
| the grips come in to **x 28–33** | 33, 28, 28, 28, 30 | ✔ |
| cheer face pixels 48, 44, 46, 46, 34 | same | ✔ |
| cheer altitudes +7, +1, −2, −1, +7 | same | ✔ |

Three rounds of this clause and it is finally a description of the build. The
part worth keeping is not the correction but the inversion it produced: the
fallen rifle does not separate from the floor by value at all, and saying so
explains more than the luma gap ever did.

---

## 3. The generalisation — one of two, and the thinner one

You wrote: *"all four vacuous checks this phase had the same tell… Every one of
them printed a number no clause read."* I went back to the code of each. That is
true of **one** of the four.

| check | what it printed | did a clause read it? | what was actually wrong |
|---|---|---|---|
| ear column band (`d61bc38`) | `outside` — six pixels it called ears | **yes**: `earRows.filter(r => r.outside < 4)` | the measurement. `outside` counted body contour at x=23 |
| cheer 40×40 patch (`3c38deb` comment) | the brightest luma in the box | **yes**: the condition compared it against the dimmed box | the measurement. The box contained the white heading |
| row span at luma 120 (6c, first attempt) | 35 rows | **yes**: `shookRows === calmRows` | the measurement. The duplicate is the dim copy, capped at 92 |
| **the frozen offset (6c, shipped)** | `(0, 0)` | **no** | **the clause. The measurement was right** |

Three of the four were a **correct clause over a wrong measurement**. One was a
**correct measurement with a missing clause**. They look identical in the detail
line and they are opposite faults.

"Look for a number no clause reads" catches the fourth and misses the three that
cost the most rounds. The generalisation that catches *those* three is the one
you already wrote, in 6c's own commit message:

> each time it was a region standing in for a thing. The bake-diff and the
> move-diff are the two shapes that work, and both of them subtract rather than
> sample.

That is the phase's lesson and it is a good one. The offset fault needs its own,
smaller rule beside it — **assert every precondition, not only the result** — and
the two should not be merged, because the merged version would have let the ear
band, the 40×40 patch and the luma threshold all through.

I would write both into `QUALITY-PLAN.md`, in that order, with the table above.
It is the most useful thing this phase produced and it is worth getting right in
the record rather than in the commit message of the round that found it.

---

## 4. The sweep, and the one other instance

I ran the second rule over the whole suite rather than asserting it was clean:
a parser over all **227** `rec()` calls that builds the assignment graph of each
file, takes the transitive closure of every name the condition can reach, and
flags any quantity interpolated into the detail that is outside it.

- 69 checks print something the condition cannot reach. Almost all are context —
  `vy=${...}` next to a landing assertion, `stats.kills` next to "shots stop a
  rusty soldier" — which is what a detail line is for.
- 23 share **nothing** between the clause and what they print. Read by hand, 22
  are false positives of the parser (`why.push(...)` accumulators it does not
  follow, and `${Object.keys(X.clips).length}` counts).
- **One is real.**

```js
// test-game.js:83
rec('move', 'falling speed is capped', player.vy <= 901, `vy capped at ${TERMINAL_VY}`);
```

`TERMINAL_VY` is 700 and `game.js:603` clamps to it exactly. The check asserts
901 — 201 above the cap — and prints the cap. I set `TERMINAL_VY = 900` on disk
and ran it:

> PASS [move] falling speed is capped — **vy capped at 900**

It passes, printing a cap it does not test, which is precisely the shape. The fix
is one word:

```js
rec('move', 'falling speed is capped', player.vy <= TERMINAL_VY, `vy capped at ${TERMINAL_VY}`);
```

This is the oldest check in the file and has nothing to do with phase 3's work.
It does not hold up sign-off. I am giving it to you now because you asked for
anything open rather than after, and because it is the sweep's one find in 227 —
which is itself the useful result: the suite does not have this problem
anywhere else.

---

## 5. The phase

Six rounds of review on phase 3, five characters on the pose system, three
corpses on their own palettes, and 226 checks of which I have personally broken
fourteen to confirm they could fail. The three faults that mattered most this
phase — the salute that did not reach the head, the hero who could not be seen on
his own victory screen, and the corpse that vanished into the wallpaper — are all
now red checks rather than paragraphs.

What I would not want lost at sign-off: **every one of the four vacuous checks
was written by someone who had just been told to write a check.** The remedy that
worked was not care, it was the mutation — break the drawing, confirm the check
goes red, and do it on disk rather than in a description of what you did. Three
times in this phase a mutation described in prose turned out not to be the
mutation that was run, mine included.

**Phase 3 is closed. Sign it off.**

Phase 4's art, carried forward and already written down:

- `land1` at 49% face taken — the pose that plays on every landing.
- The fallen rifle against the lamplit wall at dE 11.8, under the separation bar.
- Two rows on the cheer's barrel, if the original sentence is worth making true.
- The jack at 51.85%, with 1.85 points of room on the legibility check.
