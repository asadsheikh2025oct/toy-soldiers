# Toy Soldiers: desk and chair review 1

*An independent game-design review of the desk and chair stretch (cols
115-205), with most attention on the round just finished: "The chair,
deepened" and "Books, pencils and ruler, after Fahad watched it" (ROOM-PLAN.md,
stage R3a, 2026-12-11). It reviews the working tree on top of `827b057`. No
game, test, builder or plan file was changed.*

---

## How this was checked

- **The dev server was already running** on http://localhost:8082/ (tab
  "seed"). The browser pane was hidden all session, so:
  - every frame was driven from script with `update(1/60)`, and the keys set
    from script;
  - stills were taken from the game's own canvas, cropped and scaled up 2-6x
    with no smoothing.
- **I did not play in real time, did not hear anything, and did not use a real
  phone.** Nothing here is a claim about feel in the hands. Where I talk about
  reaction time, I compare measured frame windows with ordinary human reaction
  (about 0.2-0.25 s). That is a general figure, not something I measured here.
- **Suites run in the page, all passing:**
  - desk 14/14;
  - challenge 27/27;
  - game 74/74;
  - feel 37/37.
  - The jack suite did not finish inside the hidden pane's 45 s limit. I did
    not run jack, mouse, rescue, room, rusty, art or audio. **So I have not
    confirmed the plan's 309 myself.**
- **Builder:** `node build-level.js --curve` passes, and `--check` says game.js
  matches.
- **"Measured"** below means I measured it in the page or in Node. **"Cited"**
  means the number comes from the plan or the code, and I name the source.

---

## The verdict

**The four things Fahad asked for are all built, and the art is a real step
up:**
- the books now read as a pile of books;
- the pencils read as colour pencils lying on the floor;
- the ruler has a face and marks;
- the chair has a far side.

**But the round has a serious fault and two holes that held buttons slip
through.**
- **The serious fault: the top of the chair's upper leg and the top of the
  cable leave him standing in mid-air.**
  - Unless ▶ is pressed inside a window of about 0.1 s, he falls straight back
    down: 140 px onto the rung, or 220 px onto the seat.
  - No person makes that window on purpose. The bots do, because they press ▶
    on the very next frame.
  - The test that should catch it checks his feet on the frame the climb ends,
    not where he is standing a moment later.
- **The holes: holding ▲ and ▶ together crosses both the cushion and the
  pencils as if they were not there.**
  - Each is touched for one or two frames.
  - The one-time hint for each is used up in passing, while he sails on.
  - What Fahad asked for ("two quick taps", "end up on top of the pencil") is
    only met by players who let go of jump.
- **The ruler does its job when walked onto.** But a full running jump at the
  pins from most of the short desk in front of it clears the ruler and lands on
  the pins, for 50 wind. That is the natural thing to do on a first visit.

Fix finding 1 before Fahad plays this again. Findings 2-4 are small code
changes.

---

## Findings, ranked by how much they matter to a player

### 1. The upper leg and the cable top out in mid-air (critical)

**What happens (measured):**
- A grab snaps him to the middle of the climbable column: x 2481 on the leg
  (col 124) and x 2701 on the cable (col 135).
  - At 18 px wide, his body then lies wholly inside that column.
- At the top, the game places him at the run's top with vy -60.
  - But neither column has anything to stand on at the top.
  - Col 124, row -2 is the leg itself ('H'), and the seat starts at col 125.
  - Col 135, row -13 is the cable ('L'), and the desk starts at col 136.
- So he rises a pixel and falls back down the column he just climbed.

**The window to step off (measured, 60 fps).** I pressed ▶ N frames after the
climb ended, with jump held or not:

| run | ▶ at frame N after the top | result |
|---|---|---|
| upper leg | 0-4 | on the seat |
| upper leg | 5 or later | back on the rung, 140 px down |
| cable | 0-3 | on the desk |
| cable | 4 or later | back on the seat, 220 px down |
| upper leg | 1-2 frames *before* the top | on the seat |
| upper leg | 3 or more frames before | he lets go mid-climb and falls |

- Pressing ▶ early does not help: left or right steps him off the climb by
  design.
- **So the whole window is about 6 frames, 0.1 s, centred on the moment he
  tops out.** That is well under ordinary human reaction (cited figure, not
  measured), and harder still with two thumbs on a phone.
- **Neither climb is a soft-lock.** He can press ▲ again and retry. But each
  failure costs a 1.1 s or 1.7 s climb (cited: test-desk's timings), and
  nothing tells him why it happened.
  - Nothing tells him because the stuck reminder does not count time on a
    climb.

**Why nothing caught it:**
- **test-desk's climb check** reads his feet *on the frame the climb ends*
  ("feet -41, top -40"), not where he stands a second later.
- **Every bot** releases ▶ while climbing and presses it again on the next
  frame. The "person" bot's 0.2-0.4 s reaction applies only to toys, not to the
  top of a climb.
- **The builder's flood fill** (`climbRun`, in `reachable`) counts every
  foothold within one column of a run's top as reached for free. It cannot see
  that the game needs a sideways move to get there.

**Recommendation (minimal):**
- At the top of a run with no floor under him, set him down on the surface the
  run holds up. That is the standable tile beside the top, on the side the run
  is attached to:
  - the seat, for the leg;
  - the desk, for the cable.
- Add a desk check: climb each run with jump held and **no other key**, wait
  one second, and require his feet on a surface at the run's top row.
- Give the bots' climbing habit the same 0.2-0.4 s reaction at the top that
  the person bot has for toys.

### 2. Holding ▲ + ▶ crosses the cushion without a single tap (high)

**What happens (measured):**
- Stand on the seat's wood at col 125 and hold ▲ and ▶.
- He bunny-hops over the cushion. He is sunk for **1 frame** and reaches col
  136 in **about 1.1 s**.
- The bot's tapping crosses at about 108 px/s (cited: test-desk's "108px" in a
  second). That puts the cushion's 140 px at about 1.3 s, so **holding is
  faster than doing it right.**
- The usual way off the leg gives the same result. With ▲ held and ▶ pressed
  just before the top, he hopped across the whole cushion (measured: x 2484 to
  2722 in 75 frames).

**Why:** `jumpBuf` is set to 0.12 on every airborne frame while ▲ is held,
because `!sunk` is true in the air. He lands on the cushion with a full buffer,
and the jump fires on the landing frame. The "two quick presses" gate only
guards jumps that start sunk.

**The hint is wasted.** "SOFT! TAP ▶ ▶ QUICKLY" fired on that one-frame
touch (measured), and `toldSoft` is then spent. A player who later walks onto
the cushion is not told again for 10 s (`STUCK_SECS`).

**Recommendation:**
- On a frame where he is sunk and `softJump` is false, clear `jumpBuf`.
- Show the soft hint only after he has been sunk for, say, 0.25 s.
- Add the held-▲+▶ case to the cushion check.

### 3. Holding ▲ + ▶ skips the pencils, and the stretch costs 0.2 s at most (high, for Fahad's ask)

Fahad asked that a player trying to jump the pencils "end up on top of the
pencil", and be rocked until he jumps away. I crossed from the landing flag
(col 182) to col 199 three ways (measured):

| how | time | time on a pencil | pencils mounted |
|---|---|---|---|
| plain floor, no pencils (17 cols at RUN) | 1.79 s | - | - |
| hold ▲ + ▶ | **1.80 s** | **0.03 s** (2 frames) | 2 |
| hold ▶, tap ▲ 0.3 s after landing on one | 2.00 s | 0.32 s | 2 |
| hold ▶ only | does not cross in 20 s | 19.4 s | 1 |

- **A player who holds jump never feels a pencil.** The test even says so
  ("held through the landing, the game's jump buffer hops him straight off
  again, as it should"), and releases jump to make its landing count.
- **A player who reacts is held for under a third of one 1.1 s rock.** He
  never sees the "forward and backward" Fahad described.
- "IT ROLLS! JUMP ▲ OFF" also fires on the two-frame touch (measured), after
  he has already left.

**Recommendation:**
- Landing on a pencil clears `jumpBuf`, so leaving one takes a fresh press of
  ▲. That is exactly what the hint already tells him.
- Then he rides at least one rock before he can react, and Fahad's picture
  holds for everyone.
- Delay the hint the same way as the cushion's.
- Whether the pencils then need any stakes is for Fahad to judge with his
  hands. As built they cost no wind and almost no time: a speed bump, not a
  beat.

### 4. A running jump at the pins clears the ruler and lands on them (medium)

The desk between the cable's top and the ruler is cols 136-140, five columns,
with the flag at 138. I took a full running jump (▲ held 25 frames, ▶ held)
from each start every 6 px (measured):

| take-off col | result |
|---|---|
| 136.1-137.0 (4 starts) | lands on the ruler, thrown over the pins, unhurt |
| 137.3-139.7 (9 starts) | **clears the ruler, lands on the pins: 50 wind lost** |
| 140.0 | lands on the pins: 25 lost |

- A player who sees five pins ahead and jumps (the instinct every earlier tack
  has trained) loses half his wind from **10 of these 14 take-off points**.
- **The ruler is flush with the desk, and nothing says "spring" until after it
  has thrown you.** The twang is drawn only after the throw.
- Walking onto it, or a short tap-hop, always works (measured: every tap-hop
  start from 136 to 140 was thrown, unhurt).

**Backing off makes it worse (measured).** From col 149, walking back left
over the pins (−50 wind) onto the ruler throws him **left, off the desk, onto
the chair seat** (col 134.8). He then has the cable to climb again, which runs
into finding 1. A player who landed on the pins and turns back "to use the
ruler properly" gets exactly this.

**The builder's check misses it.** "The pins sit beyond a plain jump" is
measured from the ruler's far end, not from the desk in front of it. Nothing
asks whether a plain jump from the approach overshoots the ruler.

**Recommendation (pick one):**
- **Lengthen the ruler's flush strip** so that a full running jump from any of
  the approach columns comes down on it. A builder rule can check this with
  `REACH_FAR` from each approach column.
- **Or shorten the approach to 1-2 columns,** so there is no room to jump.

Either way, the ruler should throw only to the right. Coming back left, it
should behave as plain desk, or the builder should require that the left throw
lands on the desk.

### 5. The book pile still climbs like a staircase (medium-low)

**The drawing is much better.** Each book is a book, with spines, pages, a lit
top and a dark right side, and the edges are offset by up to ±3 px (cited:
`drawBooks`, `(h % 7) - 3`). In a still it reads as a pile.

**The shape under it is still four one-tile risers, rising left to right**
(cited: `PILES`):
- row -14 starts at col 152;
- row -15 at 154;
- row -16 at 155;
- row -17 at 156.

Every book starts further right than the one below it. The two overhangs are
on the far side (col 159), where the player never approaches.

The 2, 1, 1 treads change the rhythm a little. But you still go up the way you
go up stairs: a hop per step, the same height each time.

**Recommendation:**
- Make one riser two rows: a thick book, 40 px, still under a jump's 62.
- Put one overhang on the near side.
- Then the silhouette and the hops are both uneven.
- The builder's step-height rule and flood fill already cover both changes.

### 6. Rule 7 and the chair leg: the climbable is the thin pale pole, the post beside it is solid (low)

**In a 2× still (measured), the near chair reads as two things:**
- the thing you climb (col 124) is a thin pale pole;
- a thick brown wooden post with a cap stands at col 125, and the same post at
  col 136. These are the walls under the rung.

**The posts are what look like chair legs.** Next to them, the pale pole reads
as something else.

**In play it does no harm.** The only side of the col 125 post a player can
reach is the books' top, and there a press of ▲ grabs the pole anyway.

**Recommendation:**
- Draw the near leg as one piece, the same wood as the post, from the floor to
  the seat.
- Leave the walls as they are.

### 7. Wrong advice at the far end of the rung (low)

**What happens (measured):** walk right along the rung to col 136, where it
meets the pedestal, and keep pressing. After 10 s the reminder says
"HOLD ▲ TO JUMP".

**Why it is wrong:** the seat is 140 px above him, so no jump reaches it. The
way on is back at col 124, with a fresh press.

**Recommendation:** when he is standing on a shelf that a climbable run comes
out on, point him back to the leg, for example "◀ PRESS ▲ ON THE LEG".

### 8. Smaller things (low)

- **The cushion barely looks soft.**
  - In a 6× still he sinks a few pixels, and the grimace (slit eye, gritted
    teeth) is there.
  - But at 1× the cushion is a flat dusty-red bar, the seat's own thickness.
    Nothing says "soft" before the hint does.
  - A sag in the middle, or a puff at its ends while he stands in it, would
    tell him first.
- **The glass is still greybox.** It is now the top step of the pile and the
  drop to the desk, and it is drawn in the desk's brown brick. That is fine
  for a greybox, but it is the one thing up there that does not look like
  itself.
- **The pencils' bodies go back up and to the right**, 22 px along and about
  16 px up. They can read as little ramps. Only the 16 × 14 end is solid.
  - I saw no harm in play: walking into one simply mounts it.
- **Rule 8 holds for the pencils.**
  - Their ΔE76 against the bullet's `#ff7a5e` (measured in Node):
    - red body 29.8;
    - red lit edge 19.5;
    - blue 94.6;
    - purple 83.0;
    - teal 89.8.
  - The lit edge is a 1-px line on a 16-px object, so neither colour nor size
    is a bullet's.
- **A plan figure differs from the test.** The plan says the ruler throws him
  172 px, while the ruler check today reports "rose 152px". The check's figure
  is the current one.

---

## Are the builder rules and checks measuring what they claim?

| rule or check | claims | measures | gap |
|---|---|---|---|
| climb check (test-desk) | every climb comes out on top | feet on the frame the climb ends | does not see him fall back (finding 1) |
| flood fill `climbRun` | a run's top reaches its neighbours | ±1 column for free | the game needs a ▶ press inside about 0.1 s |
| cushion check | a held direction goes nowhere, one press does not jump | from standing in it | not arriving in the air with ▲ held (finding 2) |
| pencils check | "jump at the pencils and he lands on one" | true, because the test lets go of ▲ while falling | a held ▲ never stays on one (finding 3) |
| "group longer than a jump" | you cannot clear them all | span 200 px > 109 | true, but you do not need to: you can touch each for a frame |
| "pins beyond a plain jump" | the pins need the ruler | from the ruler's far end | not from the approach before the ruler (finding 4) |
| "nothing inside the ruler's throw" | lands on plain desk | a rectangle, cols 143-150 | right going right; the throw going left is not checked |
| pencils out of toys' sight | no shooting while rocked | patrol ends vs `FIRE_RANGE` + 2 | sound |

**The bots clear the level, but for the wrong reason.** They react at the top
of a climb on frame 1, and they hold ▲ on a pencil and tap ▶ on the cushion.
So they pass through findings 1-3 without meeting them. **Their times are not
evidence that a person gets through the chair.**

---

## What I did not check

- **Real-time feel, sound, or a real phone.** The touch pads drive the same
  `keys`, so the 0.1 s window in finding 1 applies to touch too. I did not
  test it by hand.
- **The jack, mouse, rescue, room, rusty, art and audio suites.** The jack
  suite did not finish in the hidden pane, so I have not confirmed the 309
  total.
- **The room suite's contrast numbers against the new book and pencil
  colours.**
- **The far chair legs at every camera position.** I saw them at one.
- **Anything past col 205.**
