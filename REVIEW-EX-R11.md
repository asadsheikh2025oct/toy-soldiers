# Review of excitement round 11: the carousel and its tin spider

*Independent review, 2026-12-17. The work is the uncommitted change against
`ex-r10c`:
- code: `carousel.js` (new), `game.js`, `audio.js`, `index.html`;
- tests and tools: `test-boss.js` (new), `test-challenge.js`,
  `scorecard-ex.js`, and the boss-off guards in the other suites;
- docs: the plan's round 11 rows and log, `ROUND-11-DESIGN.md`'s final
  values, and `FOR-FAHAD.md`'s round 11 section;
- the stills, `scorecard/ex-r11-*`.

The lens is art, readability and the content limits.*

*Every measurement was made on copies in my scratchpad
(`C:\Users\asadi\AppData\Local\Temp\claude\s\077195365608\scratchpad\`),
each served as the site's root and loaded fresh:
- `r11`, this tree, on port 8191;
- `r10c`, `git archive ex-r10c`, on port 8192.

I added two temporary server entries to `.claude/launch.json` and removed
them afterwards. The only project file I wrote is this one. I didn't edit
game code.*

Each finding is marked **measured** (I ran it), **read** (from the code) or
**opinion**.

## Verdict

**The game can be committed as built. The bot measure behind its fight
length can't, yet. There is one required fix (F1), and it is to the person
bot and the record, not the game.**

- **Every band is met** on my own measurements (§1–§4): B1–B7 with B4's
  floors as Fahad moved them, A1–A5, E1, and `test-boss` 12/12.
- **The content limits hold** (§5): a plain tin spider, a tabletop
  carousel, no writing, no smoothing, and lights clear of gold and coral.
- **F1: the person bot lands 3 of its 7 hits on a spider it can't see**
  (§2).
  - R11c starts its 0.2–0.4 s reaction when a shot fired now *would* reach
    an open spider. Shots take about 0.45 s to cross, so that moment
    comes before the spider pops up.
  - So on every seed the bot fires into the closed hatch, and the shot
    meets the spider 0.2–0.37 s after it appears. No person can react to
    a pop-up that hasn't happened, and Fahad ruled there is no warning.
  - **With the bot allowed to react only to a spider that is up, the
    person fight is 21.7 s with 9 webs, not 11.7 s with 5.** Every band
    still holds: 6/6 on both cameras, C 57.8 / B 72.7, collapses
    unchanged, none outside the arena. It even meets B4's original
    floors (12 s, 6 webs).
  - **So "accept a shorter fight" was decided on a figure a person can't
    reach.** `FOR-FAHAD.md`'s "about 12 seconds" needs correcting, and
    Fahad should hear the real figure (Q1).

## 1. Play: B1–B7 (measured)

Hashes are FNV-1a over each run's JSON, then over the 48 run hashes, as in
round 10c's `_tools/hash-r10c.js`.

| Tree and switches | Hash (48 runs) |
|---|---|
| `ex-r10c`, `EX.start()` | 18b11d7f |
| `ex-r10c`, `{ drain: false }` | 9262c5ef |
| r11, `{ boss: false }` | **18b11d7f**, equal run for run |
| r11, `{ boss: false, drain: false }` | **9262c5ef**, equal run for run |
| r11, boss on, drain on | 2d8df443, the builder's figure |
| r11, boss on, drain off | 0970ec8c, the builder's figure |

- **B5, met.** With the switch off, the level is `ex-r10c`'s, run for run,
  on both drain settings.
- **B6, met.** `node build-level.js --check` is ok. The `LEVEL` literal in
  `game.js` is byte-equal to `ex-r10c`'s once line endings are
  normalised.
- **Boss on, drain on, as built** (the person bot as committed):

| Band | Desktop | Touch | |
|---|---|---|---|
| B1 | person 6/6, careful 6/6, walker 0/6 | the same | met |
| B2 | 61.8 C | 76.5 B | met (14 s re-scale from careful's 13.4 s wake-to-stop) |
| B3 | person collapses by seed 0 2 0 2 0 2, as boss off | 2 2 0 0 0 0, as boss off | met |
| B4, person fight / webs | 11.7 s / 5 | 11.7 s / 5 | met against Fahad's 11 s / 5 |
| B4, careful fight | 11.4 s | 11.4 s | met (8–25 s) |
| B7 | none outside the arena | none | met |

- **Tracked:**
  - Every web faced was at col 315: 31 thrown, 0 reached him.
  - Hits per front window: 0 or 1, for both bots.
  - Shots that glanced: careful 19 a run; person 4–8. The careful bot's
    19 are the shots still in the air when a hit starts the 1.0 s flinch.
    `[boss-bots]` confirms none was fired at a closed spider.
  - The fight is identical across seeds (11.7 s on five of six): the
    boss draws nothing random, and the bot always stands at col 315.
- **Fahad's "15–20 seconds is fine":** the careful bot's fight is
  **11.4 s**, under it. That is within his later "accept a shorter fight".
  But see F1: for a person-like player the fight is longer than either
  figure the record gives.

## 2. The bot rules (read and measured)

**Written before tuning:** yes. R11a–c are row 11 of the plan's rule
table, dated before building. R11d, R11c in the air and in a dodge, the
seen toy held through a jump, and R11b's "a hit is progress" are a second
row. They were added during debugging, before the tuning pass, with
evidence, and approved by the coordinator. All are scoped to the boss
being the target (read).

**Tuning inside the stated ranges:** lap 2.0 (range 2.0–3.0), lap floor
1.4, up 2.2, hidden 1.2, web 2.4 / 0.9 floor, web speed 130 + 11 a hit to
200. All are inside. **The flinch, 1.0 s, is outside its 0.4–0.8 s.** The
record attributes it to Fahad's "accept a shorter fight". See Q-C1: I
measured that it changes nothing.

**Does any rule make a bot better than a person?** The coordinator asked
this.
- **R11d (close in), R11c in the air and in a dodge, the seen toy held
  through a jump, R11b's reading:** no.
  - Each lets the bot do what a person plainly would: walk into range,
    keep shooting while hopping a web, and keep looking at the boss.
  - R11d stops at the first spot in reach (col 315). That is not an
    unusually safe spot for a person: it is simply the nearest from the
    box.
- **R11c itself: yes, for the person bot (F1).**
  - I traced which shot made each hit, with the spider's state when that
    shot was fired, on six seeds:

  | Bot | Hits fired while the spider was hidden | Hits fired while it was behind | Hits fired while it was open | When the hidden-fired shots land |
  |---|---|---|---|---|
  | person | **3 of 7, every seed** | 3–4 | 0–1 | **0.20–0.37 s after the pop-up** |
  | careful | 3 of 7 | 4 | 0 | 0.02–0.03 s after the pop-up |

  - The pop-up comes with no warning (Fahad). Its first front stretch
    lasts P/4: 0.50 s at the start, 0.35 s from 4 hits.
  - A person who sees it, reacts in 0.2–0.4 s and fires lands 0.65–0.85 s
    after it, with the spider already round the back.
  - Only the careful bot, the stated ceiling, may act on the instant.
    For it, pre-firing on a rhythm it knows is fair.
  - Shots fired while it is *behind* are fair for both: it is in plain
    sight, running round, and a person leads a visible target.
- **The fix I measured** (in a scratch copy of `test-challenge.js` only):
  the person bot's window opens only while the spider is up,
  `… && spiderOpenAt(bossSeen, fly) && (!reacts || bossSeen.up)`. Both
  cameras, six seeds, boss and drain on:

| | As built | Person reacts only to a spider that is up |
|---|---|---|
| person clears | 6/6, 6/6 | **6/6, 6/6** |
| person rank | 61.8 C, 76.5 B | **57.8 C, 72.7 B** |
| person fight, median | 11.7 s | **21.7 s** (21.7–21.8) |
| webs at the person bot, median | 5 | **9** (9–10) |
| person collapses by seed | 0 2 0 2 0 2; 2 2 0 0 0 0 | **the same** |
| outside the arena | none | **none** |
| webs that reached him | 0 of 31 | **0 of 54** |
| careful fight | 11.4 s | 11.4 s (unchanged) |

## 3. The checks (measured)

**`test-boss`: 12/12** in a fresh page of its own.

**Broken on purpose, by me, one at a time** (switched at run time in my
copy, then restored):

| Break | Caught by | Result |
|---|---|---|
| one extra `Math.random` in `mkBoss` | `[boss-off]` | failed: 16 against 17 draws |
| the quiet beat at 1.0 s | `[boss-wake]` | failed: woke after 60 ticks |
| he isn't moved clear on landing | `[boss-land]` | *(the builder's; not repeated)* |
| starting values 2.4 / 2.0 / 1.0 | `[boss-window]` | failed: 0.533 s at 2 hits |
| 6 hits stop it | `[boss-hits]` | failed |
| web interval floor 0.8 s | `[boss-webs]` | failed: "follows false" |
| 14 a hit, cap 230 | `[boss-webs]` | failed |
| no spin-up | `[boss-spin]` | failed: 2.00 at every hit |
| text drawn in `drawBoss` | `[boss-baked]` | failed: fillText 1 |
| **a warning frame before a web** (the hop pose 0.2 s before each throw) | `[boss-states]` | **failed: 97 of 1,200 ticks off the timer.** `[boss-webs]`' own "no pre-throw frame" clause passed (n2). |
| **a warning frame before a hide** (the hide pose 0.2 s early) | `[boss-states]` | **failed: 55 of 1,200 ticks** |
| the flinch at 0.8 s (out of the band's 1.0) | `[boss-hits]` | **passed**: the fewest ticks between hits is 64 either way (n3) |

So the no-warning rules are pinned, both for the web and for the hide. The
gap the builder found stands too: taking R11b out isn't caught by
`[boss-bots]`.

**E1: the twelve suites, twice in one fresh page: 395/398 on both passes,
identical.** The only misses are the known three, at round 10c's figures:
- `[sprayer]`, 2/6;
- `[rank]`, sprayer 77.5B 77.5B 77.5B 30.0D 77.5B 38.5D;
- `[toggle]`, planted 0 / 375 / 129.9 s, free 13 / 1450 / 290.0 s.

`test-audio` is 56/56.

## 4. Art and readability: A1–A5

- **A1, met (measured).** `[boss-readable]`:
  - the carousel asleep, arriving and landed: 99% each;
  - the spider in front: 89%, the worst of 8 places on its lap;
  - the spider behind: 96–97%;
  - webs at cols 291, 308 and 312: 100%.

  `[baked]` and `[writing]` hold: two blits, no fillText, no paths.
- **A2, met (measured).**
  - In front it shows 2 eyes, behind 0. Behind is dimmer (luma 142
    against 182). Hidden, it is cut at the hatch line.
  - The drawing matches its timer on 1,200 of 1,200 ticks in the loop.
  - My two warning-frame breaks above show this measure would see a
    tell.
  - No gold or coral is in the carousel's frames.
  - The coral knot is **3.13 : 1** against the median of the floor behind
    it. The worst single pixel is 1.73 : 1 (n4).
- **A3, met (read).** No HUD was added.
- **A4, met (measured, with a caveat).** The band's ninth spot asks for
  two webs out. The coordinator's fight figure (p95 0.5 ms) had at most
  one, so I measured the ninth spot as written:
  - the fight, the spider up, the lights chasing and **two webs forced
    out**;
  - 600 draws: **p95 0.6 ms, median 0.3 ms**;
  - the same frame with the boss and webs taken out: also 0.6 / 0.3.

  The page reported itself visible (`document.hidden` false), but this
  session isn't in a window, so I couldn't show the pane myself.
- **The coordinator's figures** (port 8083, `document.hidden` false), on
  the same tree:
  - **The eight spots, run twice each:** boss off, median 0.3 / 0.2 ms
    and p95 0.7 / 0.5 ms; boss on, median 0.2 / 0.2 ms and p95
    0.7 / 0.6 ms.
  - **The fight:** person bot, seeds 1–4, 5,600 samples. Median 0.2 ms,
    p95 0.5 ms, and one 206 ms outlier (one sample, likely garbage
    collection). At most one web was out at once.

  Together with my two-web figure, **A4 is met**. A caveat on their note
  that two webs never happen in play: that holds for the bot as built. A
  slower player at 5–6 hits (webs every 0.9–1.15 s, each living up to
  3 s) can see two. My forced two-web figure covers that case.
- **A5, met (measured).**
  - Seeded sheets, seeds 7 and 3, with the switch off: all ten cells
    hash-equal to `ex-r10c`'s.
  - With it on, only cell 8, the toy box, differs: **469 px**, the
    sleeping carousel on the bookcase.

  I looked at that cell.

**Looked at, in the stills and in frames I drew** (hidden, hopping, the hit
flash, mid-grind, stopped):
- the carousel reads as a small brass-and-cream wind-up toy on a
  bookcase, then on the floor;
- the bulbs chase, and the canopy sags as it stops;
- the spider hiding half in the hatch reads;
- the hop reads as a lift;
- the white hit flash is the same language as every other toy;
- on its back at the end it is a pale V with a brass key: small, but
  enough at play size.

## 5. The content limits (read and looked at)

| Limit | Finding |
|---|---|
| **Toy Story's mutant toys** | Met. One round tin body, eight thin jointed legs, and a brass key. No head, no doll or baby part, nothing mismatched. Two 1-px bead eyes, no mouth and no expression. |
| **Known spider bosses** (§1's list) | Met. It never leaves the carousel and never hangs from a thread. There is no big eye, no brood and no little spiders. It has no guns and no armour. Its webs slide on the floor and vanish at a wall or after 3 s, and the room is unchanged. |
| **Metal Slug** | Met. No gun, turret, track or barrel. Nothing explodes: the seventh hit grinds it to a stop (hitstop, a ratchet, the lights out one by one), with no sparks or debris. |
| **A carnival or fairground boss** | Met. A tabletop toy with 7 rim bulbs and 9 tiny base bulbs. No clown, booth, sign or face. Its sound is a music box: a 4-note cycle (A, C, E, D) quickening with the spin, which is no known tune. |
| **No banned toy** | Met. The horses have no riders, and there is nothing human or soldier-like. It wakes because its key turns, not because people left. |
| **No Nazi or SS likeness** | Met. No insignia, eagle, skull, cross or banner. Cream, plum, green and brass, with no red-white-black scheme. The carousel is side-on only. The legs are a side-on fan. The web is an 8-spoke silver asterisk with a coral knot: plainly a web, and not a wheel or sun symbol. |
| **No writing** | Met (`[boss-baked]`: fillText 0; nothing in the atlases). |
| **Pixel art at this resolution, no smoothing** | Met. Everything is baked into `Pose` atlases at 1:1 and blitted at rounded positions. Webs are drawn at rounded x and y from a 16 × 9 canvas. |
| **The lights avoid player gold and coral, and don't swamp the spider or the webs** | Met. The bulb `#fff4e2` is ΔE 46 from the player's gold and 64 from coral; the halo `#f2c79c` is ΔE 28.5 and 44. The spider reads at 89% against the lit carousel, and the webs at 100%. |

## Required fixes

**F1. The person bot must not react to a spider it can't see** (measured,
§2). Fix it, re-measure, and correct the record. It is a bot-rule change,
so it is the coordinator's logged decision, not a re-band.
1. In `test-challenge.js`'s R11c, the person bot's window opens only while
   the spider is up:
   `const open = !bossFar && spiderOpenAt(bossSeen, edge) && spiderOpenAt(bossSeen, fly) && (!reacts || bossSeen.up);`.
   - The careful bot is unchanged: it is the ceiling, and acts on the
     instant.
   - Shots fired while it is behind and running round stay allowed: it
     is in plain sight.
2. Add a clause to `[boss-bots]`: "the person bot never fires while the
   spider is hidden". Break it once, by taking the condition out.
3. Re-run the scorecard (boss on, both cameras, drain on and off) and
   record the new figures. Mine are in §2: 21.7 s, 9 webs, C 57.8 / B
   72.7, and collapses unchanged.
4. **Correct `FOR-FAHAD.md`.**
   - "The fight is about 12 seconds" and "the person-like test bot takes
     11.7 s" describe a bot that fires into a closed hatch.
   - Give him the person-like figure, about 22 s, with 9 webs. That is a
     little over his "15–20 seconds is fine".
   - Also update the plan's round 11 log and `ROUND-11-DESIGN.md`'s "a
     shorter fight" section, so the reason for the lowered floors is on
     record with this finding next to it.

## Suggestions (not required)

- **s1. The spider's bead eyes are the key's gold** (measured). `#e0b84a`
  is ΔE 4.5 from the key's `#e3c04a`: the same colour to the eye. The band
  covers the lights only, so it passes. But the "you can hit me" sign
  borrows the "pick me up" colour. The carousel's own brass `#bd9a3c` (ΔE
  17) or the bulbs' warm white would keep them apart. They are 2 px each,
  so it is minor.
- **s2. The spider "behind" reads as a different state, not as behind**
  (opinion). It is drawn over the near horses and pole (the designer's
  ruling, for the 47% → 96% readability). Dim and eyeless, it is clearly
  "not hittable". But to my eye it sits in the middle of the carousel,
  not at its back. It's a taste call for Fahad (Q3), with
  `scorecard/ex-r11-behind.png` to look at.
- **s3. The flinch** can go back inside its range at 0.8 s with no
  measurable change. Both bots' fights are identical at 0.8 and 1.0, and
  so is `[boss-hits]`'s fewest gap. Only if the coordinator agrees it was
  not Fahad's own choice (Q-C1).

## Nits

- **n1.** `[boss-bots]` doesn't catch R11b being taken out (the builder
  found this too). R11b is pinned only by the bots clearing.
- **n2.** `[boss-webs]` says "no pre-throw frame", but a hop pose 0.2 s
  before each throw passed it. `[boss-states]` catches it, so the cover
  is real. Either drop the words from `[boss-webs]` or point them at
  `[boss-states]`.
- **n3.** `[boss-hits]` says "no second hit inside the 1.0 s flinch" but
  can't tell 0.8 s from 1.0 s: the window closes first. That is harmless,
  but its wording claims more than it checks.
- **n4.** The coral knot is 3.13 : 1 against the median behind it, just
  over the band. Its worst single pixel is 1.73 : 1. In play the knot sits
  inside the web's dark rim, so this reads fine at 1:1.
- **n5.** No web has reached either bot: 0 of 31 as built, and 0 of 54
  with F1. The bots always stand at col 315. B1 therefore tells us nothing
  about the webs for a player who stands closer (cols 307–310, reached in
  0.07–0.37 s). That is the design's "don't hug the carousel", so it is
  tracked, not banded.

## Questions for Fahad (short and plain)

1. **The fight is longer than we told you.** The test bot was cheating:
   it fired before the spider popped up. Played fairly, a good player's
   fight is **about 22 seconds**, with about 9 webs. **Is 22 seconds OK,
   or should the spider be a bit quicker to beat?**
2. **The spider's eyes are the same gold as the keys.** **Keep them, or
   make them brass or white?**
3. **When the spider is at the back,** it's drawn darker and without eyes,
   but in front of the horses (`scorecard/ex-r11-behind.png`). **Does it
   look like it's at the back to you?**

## For the coordinator

- **Q-C1.** The flinch is 1.0 s, out of its 0.4–0.8 s range, "as part of
  his decision". Did the option Fahad picked name the 1.0 s, or only "a
  shorter fight"? 0.8 s measures the same on every figure.
- **Out of scope, but found:** HEAD (`bf8cb1f`) tracks files the rounds
  never commit: `_tools/` (31 files), `ROUND-STATE.md`,
  `NEXT-SESSION-PROMPT.md`, `EXCITEMENT-SESSION-PROMPT.md`,
  `LEVEL2-PLAN.md` and `REVIEW-L2-PLAN-1/2.md`. That commit was made
  before this round's build, not by the builder.

---

## Addendum: the re-check after RE-GO (2026-12-17)

**Verdict: OK to commit.** F1 is fixed as written, the new check catches
its break, and every band is met on B4's floors as first written. The
commit is still on hold for Fahad (`bf8cb1f`), on the coordinator's
ruling, and his three questions stand.

Measured on a fresh copy of the final tree, on port 8193.

**What changed since the review** (read, diffed against my first copy):
- `test-challenge.js`: R11c's person window carries
  `&& (!reacts || bossSeen.up)`, exactly as F1 gave it, with a comment.
  Nothing else changed.
- `game.js`: `BOSS.flinch` is 0.8 (was 1.0), plus its comment. Nothing
  else changed.
- `test-boss.js`:
  - `[boss-bots]` gains "the person bot never fires while the spider is
    hidden";
  - `[boss-hits]` pins 48 ticks and says the window usually closes first
    (n3);
  - `[boss-webs]` no longer claims the pre-throw frame and points to
    `[boss-states]` (n2).
- `carousel.js`, `audio.js` and `scorecard-ex.js` are unchanged.

**Re-measured** (measured):

| | Final tree | |
|---|---|---|
| B5, boss off | **18b11d7f / 9262c5ef**, as `ex-r10c` | met |
| Boss on, drain on / off | 25bac5e7 / 454f389a, the builder's figures | — |
| B1 | person 6/6 on both cameras, careful 6/6, walker 0/6 (drain off too) | met |
| B2 | C 57.8 / B 72.7; careful 13.4 s wake to stop, so the re-scale stays 14 s | met |
| B3, B7 | collapses 0 2 0 2 0 2 / 2 2 0 0 0 0, as boss off; none outside the arena | met |
| B4, as first written | person fight **21.7 s** (12–35), webs **9** (≥ 6), careful **11.4 s** (8–25) | met |
| Tracked | 54 webs faced at col 315, 0 reached him; person shots that glanced 12–16 | — |

**Checks** (measured):
- **`test-boss`: 12/12** on the final tree. `[boss-hits]`' fewest gap is
  64 ticks, against its 48.
- **The new clause, broken:** I ran it against the old timing (a copy of
  `test-challenge.js` with the condition taken out). **`[boss-bots]`
  fails:** person seed 1 fires 4 shots while the spider hid, seed 4 fires
  3. Those are the builder's figures.
- **`test-challenge`: 33/36**, only the known three.
  - This is the only suite whose file changed.
  - The flinch change reaches only boss-on play, and every other suite
    holds the boss off. So my earlier 395/398 runs stand for the rest.

**The record** (read):
- `FOR-FAHAD.md` now gives about 22 s and 9 webs, says why that replaces
  "about 12 seconds", and asks him. Its rank line says C 57.8 / B 72.7,
  and its web line says 54 of 54 jumped.
- The "shorter fight" entry is marked as no longer applying.
- `ROUND-11-DESIGN.md` and the plan's round 11 log carry the correction.
  The rule table has F1 as the coordinator's dated decision, with the
  evidence.

**Still open, for Fahad, not blocking:**
- Q1: is about 22 s OK?
- Q2 / s1: the eyes are in the key's gold.
- Q3 / s2: how the spider at the back reads.
- The stray commit.

Nits n1 (R11b not pinned by `[boss-bots]`), n4 (the knot's worst pixel)
and n5 (no web reaches a bot at col 315) stand as tracked.
