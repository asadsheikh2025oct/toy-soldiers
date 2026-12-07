# Start prompt — Phase 1 (the art gate)

Paste everything below the line into a new session.

---

You are picking up a game project mid-build. Read this in full before touching anything.

**The project.** Toy Soldiers, at `C:\Users\asadi\Documents\claude-local-drive\games\toy-soldiers` — a git repo with no remote. It is a run-and-gun platformer in the spirit of Metal Slug: plain HTML, CSS and JavaScript on a canvas, no engine, no libraries, every piece of art drawn in code. One level exists, works, and has 69 passing tests. The owner is Fahad.

**Read these first, in this order:**

1. `README.md` in that folder — the world, the files, the tools, how to run everything.
2. `QUALITY-PLAN.md` in that folder — why this work exists, the seven phases, and the five decisions settled on 7 December 2026.
3. `C:\Users\asadi\Documents\claude-local-drive\games\Game Project Journey & Lessons.md` — lessons from two finished games. Sections 2.5 (testing), 2.6 (measuring performance), 2.9 (editing code with scripts) and 2.9b–2.9c (reviews, and assistance) are the ones that will bite you here.

## Your job: Phase 1 only — the art gate

Fahad played the game and said it needs a lot of work on animation, gameplay and sound. He is right: three build rounds went into mechanics, level tooling and tests, and almost none into how it feels. Phase 1 settles the look before nine more characters and a drawer full of effects get drawn in it.

**Rebuild the player character — the wind-up tin soldier — as a proper set of animated poses, at the highest quality code-drawn art can reach. Nothing else gets touched.**

Poses needed: idle (the key turning, a little breathing), a four-pose run cycle with real weight in it, jump, falling, landing, shooting with recoil, hurt, and collapse.

Requirements:

- **Draw each pose once into an offscreen canvas at load, then blit it.** Never redraw a character with canvas calls every frame — on the previous game, per-frame canvas work cost 5ms a frame and had to be rewritten.
- **Build it as a small, reusable pose system**, because nine more characters follow in phase 3. Right now every sprite is drawn with ad-hoc canvas calls inside one function, which will not survive that.
- **Present it on a quiet showcase screen**: no enemies, no level, no HUD. A plain background, the soldier, and a way to step through each pose and watch them in motion. The animation is what is being judged, so nothing else should be on screen competing with it. A separate page — `soldier.html` — is probably cleanest.
- **Keep the existing game working.** The 69 gameplay tests must still pass when you are done.

## Fixed decisions — do not revisit these

- **Art stays drawn in code.** No sprite sheets, no image files, no libraries.
- **The soldier wears red, not green**, and has a brass wind-up key on his back. Both are deliberate — see the IP rules below.
- **The controls are settled** and were play-tested: direction arrows stacked on the left, fire and jump on the right, hold to fire, hold to keep hopping, auto-aim at the nearest enemy ahead with a clear line of sight.

## IP rules — hard constraints

The game must not resemble **Metal Slug** (SNK) or **Toy Story** (Pixar). Never introduce: green plastic army men with flat bases, a cowboy doll, a spaceman, a piggy bank, a slinky dog, a potato-head, little green aliens, a destructive child next door, humans of any kind, "toys come alive when people leave" as a premise, or any Metal Slug character, vehicle or name.

The hero is a wind-up **tin** soldier — clockwork, keys and levers. That lineage is the whole point.

## How to work

- **Fahad confirms each phase before the next one starts.** Phase 1 ends with him judging the soldier. Do not start phase 2, and do not drift into it.
- **Run the dev server with the preview tool, not Bash.** The launch configuration is named `toy-soldiers` and uses port 8082.
- **Mute the audio while testing.** The setting lives at the `ts-muted` localStorage key.
- **Tests.** `npm test` checks the shipped level map still matches its generator. The gameplay suite runs in the browser console:
  `eval(await (await fetch('test-game.js?x='+Date.now())).text()); runTests()`
- **Write patch scripts to a scratchpad file and run them with node.** Never paste them into the shell — quoting mangles template literals and regular expressions, which has silently produced broken code on this project before.
- **Commit when the phase is done**, with a message saying what was tested.

## A trap specific to this setup

The browser pane pauses `requestAnimationFrame` when it is not the visible tab, so a recording or screenshot can show a frozen game and look like a bug. Drive the animation by hand — call the update and draw functions in a loop — when you need stills. The existing test suite does exactly this and is worth reading first.

## What "done" looks like

Fahad opens the showcase, watches the soldier idle, run, jump, land, shoot, take a hit and collapse, and either approves the style or redirects it. Give him screenshots as well as the link, because stills are what he can judge quickly.

**Do not:** add enemies, touch the level, build levels 2–7, change the controls, or start the sound work. Those are later phases and each has its own gate.
