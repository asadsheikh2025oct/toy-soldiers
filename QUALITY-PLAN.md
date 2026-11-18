# Toy Soldiers — plan to rework the quality

Written 18 November 2026, after Fahad played level 1 and said it needs a lot of
work on animation, gameplay and sound. He is right. This is the plan to fix it.

---

## 1. Where it actually stands

Three build rounds went into mechanics, level tooling and tests. Almost none went
into how the game **feels**. The result is a game that is correct and lifeless.

| | What is there now | What is missing |
|---|---|---|
| **Soldier** | One run cycle: legs alternate, body bobs 1px | Idle, jump pose, falling pose, landing, shooting recoil, being hit, collapsing |
| **Enemies** | A 2-frame flash when hit | They **vanish instantly** when destroyed — no puff, no debris, no sound tail |
| **Shooting** | A yellow rectangle leaves the gun | No muzzle flash, no impact spark, no shell, no kick |
| **Impacts** | Screen shake when *you* are hit | Nothing when you hit *them*. The feedback is backwards |
| **Sound** | 4 single-oscillator blips | No music at all. No footsteps, landing, no level-clear sting |
| **Camera** | Locked to the player's centre | No look-ahead, no smoothing, no lead when running |
| **Background** | One stripe layer + skirting | No depth, no parallax, nothing in the room |
| **Gameplay** | Run, shoot, jump, 3 enemy types | The gun is near-free to ignore; no difficulty curve; the powerup is optional; nothing rewards skill |

The honest summary: **the skeleton is good and the flesh is missing.** Everything
below is the flesh. None of it needs the engine rewritten, which is the one piece
of good news — the three review rounds bought a foundation that can carry this.

---

## 2. The principle this plan follows

**Fix feel before adding content.** One level that feels superb teaches us the bar
for levels 2–7. Seven levels built at today's bar is seven levels to redo. So
nothing in this plan adds a second level until level 1 is something you would
show someone.

The order below is deliberately **highest return per hour first**, so if we stop
early, we stop having done the things that mattered most.

---

## 3. The phases

Same way we have worked all along: one phase, then you look at it, then the next.

### Phase 1 — Game feel ("juice")
*The cheapest, most visible improvement available. Nothing here is a new system.*

- **Enemy deaths**: the toy comes apart — a puff of tin dust, a spring that pings
  loose, a cog or two, the body toppling and fading. This is the single biggest
  missing piece in the game.
- **Hit-stop**: freeze everything for ~3 frames on a kill. It is two lines and it
  is most of what makes shooting feel good.
- **Shake on kills**, not only on damage. Small, short, scaled to the hit.
- **Muzzle flash** at the gun, a **spark** where the bullet lands, a tiny **kick**
  pushing the soldier back a pixel or two as he fires.
- **Landing dust**, a puff when you hit the ground from height.
- **Camera look-ahead**: lead the player by ~60px in the direction they are
  running, eased, so you can see what you are running into.
- **Squash and stretch** on jump and landing.

*Why first:* it changes every second of play, needs no new art pipeline, and the
reviewer independently called enemy death effects "the single highest-value hour
of polish available".

### Phase 2 — Animation, done properly
*Right now every sprite is drawn with ad-hoc canvas calls inside one function.
That will not survive seven levels and four more enemy types.*

- Build a small **pose system**: each character is a set of named poses, each pose
  drawn once into an offscreen canvas at load and then blitted. (This is the
  GrassHopper lesson — per-frame canvas work was what cost us 5ms a frame there.)
- **Soldier**: idle with the key slowly turning, 4-pose run cycle, jump, fall,
  land, shoot, hurt, collapse, and a cheer at the level end.
- **Rusty soldier**: march cycle, a wind-up before it fires, a stagger when hit.
- **Mouse**: a visible *tell* before it charges — it winds up, then goes.
- **Jack-in-the-box**: the lid judders before it opens.
- **The wound-down toy**: slumps, then springs up and salutes when wound.

*Why second:* it needs the pose system to exist first, and phase 1 will have
already told us which moments deserve frames.

### Phase 3 — Sound and music
*GrassHopper's music engine is proven and directly reusable — a step sequencer
with note-name notation, per-track bass/arp/melody/drums. That is a large head
start; we are not starting from nothing.*

- A **full effects set**: shoot, impact, kill, jump, land, footsteps, hurt,
  key pickup, toy wound up, checkpoint, carried-across, level clear.
- **One music track for the bedroom** — toybox-ish: music box, pizzicato,
  a marching snare under it.
- A **launch jingle** on the splash screen, the way GrassHopper opens.
- **Level-clear sting**.
- Keep the mute button and first-tap start, both of which already work.

### Phase 4 — Gameplay depth
*These are the design questions. Each one is yours to accept or reject — I will
bring them back with a recommendation rather than deciding.*

- **Hit-stagger** so the gun matters: being hit costs you half a second of
  control. Running past three soldiers then costs more than shooting them. This
  is the cheapest fix for "the gun is free to ignore" and needs no new art.
- **A difficulty curve**: introduce one idea at a time — a lone soldier, then a
  gap, then a soldier across a gap, then the mouse, then the jack. Right now the
  ten toys are sprinkled almost perfectly evenly from start to finish.
- **Make the spread gun worth the climb**: it currently sits up two shelves while
  everything you need is on the floor.
- **Score and rank** at the end of the level — accuracy, toys stopped, time, toys
  rescued, collapses. This is what makes an arcade game worth replaying, and you
  asked for the arcade feel at the start.
- Possibly **one gated moment** per level: something that only opens when the
  thing guarding it stops.

### Phase 5 — The world
- **Parallax layers**: wallpaper, then furniture legs and skirting, then the play
  layer, then a blurred foreground (pre-rendered, never a per-frame blur — that
  cost GrassHopper 5ms a frame).
- **Things in the room**: a bed leg, a toy box, books, a rug, a plug socket — so
  it reads as a bedroom rather than a striped wall.
- **Set-pieces** instead of evenly spread enemies: a squad behind a barricade of
  blocks, a mouse nest, the jack guarding the last gap.

### Phase 6 — Platform and housekeeping
*Last, because none of it changes how the game feels.*

- PWA: manifest, service worker, offline, cache version bumped every release.
- The 69 gameplay tests running under `npm test` in Node instead of needing a
  browser console — the reviewer's point that a test needing a human to remember
  it is the one that stops being run.
- A performance pass **only if something actually feels slow**, measured properly
  with paced frames and median/p95 (the trap GrassHopper fell into).

---

## 4. Roughly what this costs

Phases 1 and 3 are where the perceived quality jumps. Phase 2 is the biggest
single chunk of work. Phases 4–6 are smaller but phase 4 needs your decisions.

| Phase | Size | What it changes |
|---|---|---|
| 1 — Game feel | Small | Every second of play |
| 2 — Animation | Large | How the game looks in motion |
| 3 — Sound and music | Medium | How it feels to be in the room |
| 4 — Gameplay depth | Medium | Whether it is worth replaying |
| 5 — The world | Medium | Whether it looks like a place |
| 6 — Platform | Small | Nothing visible; needed before release |

---

## 5. What I need from you

1. **Does this order sound right?** My strong recommendation is feel first,
   animation second, sound third — but if the silence bothers you most, sound can
   come first and the order below it still works.

2. **The art direction.** Everything is drawn in code, which we settled, but
   within that there is a real choice:
   - **(a) Refine what is there** — the same flat, bold shapes, but properly
     animated. Fastest, and consistent with what you have seen.
   - **(b) Go richer** — more detail per character, shading, outlines, more frames.
     Slower, and the look changes.
   - **(c) Let me build one character to a high bar first** so you can judge it
     before I apply it to everything. *This is what I would do.*

3. **Hit-stagger: yes or no?** It is the one change that makes the gun matter, and
   it will also make the game harder.

4. **Score and rank at the end of a level?** You asked for the arcade feel early
   on, and this is the piece that delivers it.

5. **Still one level?** I would keep it at one until the end of phase 3, then
   decide. Building levels 2–7 before the bar is set is the mistake that cost us
   days on the last game.
