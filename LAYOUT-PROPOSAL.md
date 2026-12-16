# Level 1: a more even layout (proposal, layout C)

*Fahad's choice (2026-12-16): "layout C but have the layout reviewed by an
independent game designer or developer to spot any problems early". Nothing
is built. Once reviewed and confirmed, it is written into
`EXCITEMENT-ROUNDS-PLAN.md` after round 4.*

## Why

Fahad: "is it me or are the obstacles like the furniture items placed too
close to each other? ... can [they] be placed more evenly across the
level?"

Measured on today's map (`build-level.js`, 305 columns, a tile is 20 px,
RUN = 190 px/s):

| | First third (0–101) | Middle (102–203) | Last third (204–305) |
|---|---|---|---|
| Toys | 4 | 2 | 10 |

- The chair and desk (cols 120–168) are one 49-column piece in the middle,
  with one toy (the desk mouse); the landing past it (169–187) is empty.
- After the pencils, six furniture pieces and ten toys share about 110
  columns: the first jack, the shelf jack with its runway mouse, the
  two-soldier squad, the lip mouse over the last gap, and the toy box
  arena with its four guards.

## Layout C, in one line

Swap the desk with what comes after it: **the pencils, the first jack and the
second shelf come before the chair and desk, and the level grows by 30
columns (305 → 335, about 3 s at a run), the extra room going to the end.**

## Where things go (rough columns, to be set by the builder)

Unchanged, cols 0–119: the spawn, the first soldier's pen (22–37, soldier
30), the first duct (gap 47–48, soldier 50), flag 55, key 58, tack 60, the
second duct (gap 70–72, soldier 78), the mouse's pen (84–101, mouse 94), the
shelves (104–110, run-down toy 109, soldier 110, key 105), tack 114.

| Piece | Today | Layout C |
|---|---|---|
| The pencils (four, three columns apart) | 188–197 | 122–131 |
| The first jack, alone on the floor | 211 | ~140 |
| The second shelf, its jack and the runway mouse | shelf 225–231, jack 228, mouse 233 (wall 221–222) | shelf ~148–154, jack ~151, mouse ~157 |
| The chair and desk, whole, as Fahad shaped them (book pile, leg, rung, cushion, cable, ruler, desk pins, book pile, glass, desk mouse) | 120–168 | shifted +45: ~165–213 |
| Desk flag | 136 | ~181 |
| The landing and its flag | 169–187, flag 182 | ~214–230, flag ~227 |
| The two-soldier squad, with its tack | 237–252, soldiers 242 and 248, tack 245 | ~236–262, soldiers ~240 and ~256 (spread 16 apart, not 6), tack ~248 |
| Flag 4 and its key | 253, key 251 | ~266 |
| The lip mouse and the last gap | mouse 262, gap 265–267 | mouse ~276, gap ~280–282 |
| The toy box arena (bookcase with its jack, soldier, mouse, goal) | 273–303 (jacks 271, 283; soldier 290; mouse 295; goal 300) | ~293–333 (jacks ~298, ~313; soldier ~320; mouse ~328; goal ~330) |

Toys by third (0–111, 112–223, 224–335): **5 / 4 / 7**, against 4 / 2 / 10
today. The busiest 30 columns hold 4 things, against 6 today. The longest
stretch without a toy stays the chair climb (a rule: no toys in AIM_RANGE of
a climb), about 5.5 s at a run.

## What it changes that is known already

- **The order of ideas (the curve in `build-level.js`):** the pencils and
  the jack are now met before the desk. Each section still brings one new
  idea.
- **Fahad's own pieces keep their shape:** the chair, the desk, the
  pencils, the bookcase and the toy box only move.
- **Round 2's toys:** the duct and shelf soldiers stay; the desk mouse
  moves with the desk.
- **Everything measured against today's map moves:** the scorecard's
  sections, the flags, the camera's end, the rank's time bands (45 s / 90
  s), the bots' bands, the contact sheet, every check that names a column.
- **The level is longer:** a careful run grows by about 3 s.

## Open for the review

Whether this order plays well; whether the 30 extra columns are where they
help; whether any of it breaks a rule, a check, a climb, a flag, the camera
or the curve; what it costs to build; and what should change before it goes
into the plan.
