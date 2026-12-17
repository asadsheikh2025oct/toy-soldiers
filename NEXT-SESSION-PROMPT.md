# Prompt to continue Toy Soldiers in a new session

Paste everything below the line into a new Code session opened on this folder
(`C:\Users\asadi\Documents\claude-local-drive\games\toy-soldiers`).

---

You are continuing work on **Toy Soldiers**, a pixel-art run-and-gun browser
game in this folder. I'm Fahad, and I confirm every gate. The last commit is
`dd71f89` "Room stage R3b: the desk and chair drawn for real" on `main`. The
working tree was clean apart from this prompt file.

## Step 0: archive the previous sessions (do this first)

The work so far happened in one long session, plus four independent reviewer
sessions it started. All of them are finished. Archive these five sessions
with the session-management tools (`archive_session`). Load the tool with
ToolSearch first if it isn't loaded.

| Session | id |
|---|---|
| Audio engine integration and testing (the main session) | `local_904f3efb-4e8e-42f7-9682-b5fbd8a70720` |
| Independent design review of the room plan | `local_ef56b371-bcc2-4024-bc8b-202bbf4e07d6` |
| Design review round 2: Stage C's level 1 | `local_58a3ceb7-d082-42cb-bfe3-57546b978d2f` |
| Phase 4 round 1: independent sound review | `local_d257492e-0e95-4ae7-b2f2-01dc2a45b905` |
| Independent game-design review of the game so far | `local_c1810909-7b45-4938-88f6-d117171fb9d6` |

- Archive only these five, and nothing else in my sidebar.
- If one is still running or waiting on me, skip it and tell me which.
- Report which were archived. Their reports are already saved as the
  `REVIEW-*.md` files here, so nothing is lost.

## Step 1: read before doing anything

- `ROOM-PLAN.md`: the current plan (phase 6, the room). Read section 4 in
  full, and sections 6 and 7.
- `CHALLENGE-PLAN.md`, stage D: what comes after the room.
- `QUALITY-PLAN.md`, section 6 ("Where this picks up"): the history.
- `REVIEW-DESK-1.md`: the last desk review. Findings 1–4 are fixed;
  findings 5–8 are open.
- Your memory files for this project (MEMORY.md is loaded automatically).

## Where level 1 stands

**Built and committed:**
- Challenge stages A, B and C.
- Room stages R1, R1b, R3a (the desk and chair as a greybox, with climbing)
  and R3b (the desk and chair drawn).
- Since R3a:
  - pencils on the floor that rock and must be jumped off;
  - a haphazard book pile;
  - a ruler springboard that only throws him over the pins.
- 312/312 checks pass.
- The careful autopilot clears the level in about 48 s.

**Still open, in plan order:**
1. **Gates R3a and R3b:** my verdict on the drawn desk, and the frame cost
   measured once on a real phone (0.3–0.64 ms a frame on the laptop).
2. **Stage R2, the play layer becomes the room** (ROOM-PLAN.md §4):
   - alphabet blocks;
   - pencil or ruler shelves, with supports only where honest;
   - the bookcase as a book across two block stacks;
   - open floor ducts with the grille leaning beside them;
   - floorboards and a blue-grey rug under cols 65–155;
   - sprites for the key, pin, checkpoint and exit (a cream-and-red shop box
     whose lid slides off sideways).

   To pass, the bots' results are unchanged to the frame, readability passes
   on the new floor and rug, and I play it.
3. **REVIEW-DESK-1 findings 5–8** (small):
   - the book pile still rises in one-tile steps;
   - the stuck hint at the rung's far end (re-check: the front leg is now
     solid);
   - the cushion doesn't look soft;
   - the pencils can read as ramps.
4. **R4 (foreground bands) and R5 (small living details)**: only if I want them.
5. **Challenge stage D**: controls on the splash, the key on the wind bar,
   score and rank with best kept in localStorage, and touch pads clear of the
   floor. I play it on a phone from cold.

**After level 1:** the music (phase 4 round 2), a listen to the footstep and
shot sounds, and phase 7 (PWA, tests under Node).

**Begin by asking me which of these to start.** R2 is the plan's next stage.

## Hard rules (never break)

- **Content limits:**
  - No resemblance to Metal Slug or Toy Story.
  - No green army men, cowboy, spaceman, piggy bank, slinky dog, potato-head,
    little green aliens, destructive child, humans, or "toys come alive when
    people leave".
  - The hero is a wind-up TIN soldier.
- **No character may resemble a Nazi German soldier or SS officer** in
  uniform, cap or insignia.
- **The look:**
  - Pixel art stays at the current resolution. Never offer a redraw or
    smoothing.
  - RUN = 190 is unchanged. No new enemy types.
- **Commits:**
  - Commit only when I ask.
  - Commit trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Delete scratch files (`_harness.js`, `_mut/`) before committing.
- **Measurement rules:**
  - Measure the thing itself.
  - Assert every precondition.
  - Never write an unmeasured number in a comment.
  - Every new check must fail against a deliberate break before it is
    trusted.
- **Room rules:**
  - Each object lives at one depth (rule 5).
  - Anything that looks climbable is climbable (rule 7).
  - Nothing in the room moves in a bullet's colour or size (rule 8).
  - The desk holds no photo frame, screen, mirror, writing, calendar or
    poster.
  - The lamp has a straight stem and a drum shade.
- **Reviews:** independent design reviews go to a fresh reviewer (a subagent
  or a session), which writes `REVIEW-*.md`, given the code and not my
  conclusions.

## How the project works

- **Map:**
  - TILE = 20, GROUND_ROW = 15, COLS = 305, UPPER = 28 rows above the screen
    (`LEVEL.upper`). The canvas is 640×360.
  - The level is authored in `build-level.js`, which also enforces the design
    rules (`node build-level.js --check`).
  - After changing it, sync the map into `game.js` with the script in
    Appendix A, then run `--check`.
- **Edits:** Python is not installed. Do edits with Edit/Write or small node
  scripts (normalise CRLF; require each anchor to match exactly once).
- **Dev server:** `preview_start` with name `toy-soldiers` (port 8082; see
  `.claude/launch.json`).
- **The browser pane is often hidden and throttled:**
  - run one or two suites per `javascript_tool` call (45 s limit);
  - don't await timers while it's hidden;
  - after any timed-out call, reload `http://localhost:8082/` before trusting
    results, because the old call keeps running.
- **Test suites** (each defines a run function you call in the page):

  | File | Function |
  |---|---|
  | test-soldier.js | runArtTests |
  | test-game.js | runTests |
  | test-feel.js | runFeelTests |
  | test-rusty.js | runRustyTests |
  | test-mouse.js | runMouseTests |
  | test-jack.js | runJackTests |
  | test-rescue.js | runRescueTests |
  | test-challenge.js | runChallengeTests |
  | test-room.js | runRoomTests |
  | test-desk.js | runDeskTests |
  | test-audio.js | runAudioTests (async) |

  Load a file with `fetch` + `Function(src)` in the page, then call it.
- **Break tests:** copy the game into `_mut/<name>/` with one deliberate
  break and a `<base href>`, load it in an iframe, and run the suite there.
- **Stills:** call `update(1/60)` and `draw()`, then
  `ctx.canvas.toDataURL()`, and show the result as an `<img>` overlay.
- **Watching the autopilot:** when I say "play it", open a fresh page, run
  Appendix B in it, and click the canvas to start. Stop it with:
  ```js
  window.__pilotOn=false; keys.left=keys.right=keys.jump=keys.fire=false;
  ```

## Appendix A: map sync (save as a scratch file and run with node)

```js
const fs=require('fs'),cp=require('child_process');
const root='C:/Users/asadi/Documents/claude-local-drive/games/toy-soldiers/';
const run=a=>cp.execSync('node build-level.js'+a,{cwd:root,stdio:['ignore','pipe','pipe']}).toString().replace(/\r\n/g,'\n').trimEnd();
const map=run(''), upper=run(' --upper');
let s=fs.readFileSync(root+'game.js','utf8');const crlf=s.includes('\r\n');s=s.replace(/\r\n/g,'\n');
s=s.replace(/map: \[\n[\s\S]*?\n  \],/, ()=>'map: [\n'+map+'\n  ],');
s=s.replace(/upper: \[\n[\s\S]*?\n  \],/, ()=>'upper: [\n'+upper+'\n  ],');
fs.writeFileSync(root+'game.js',crlf?s.replace(/\n/g,'\r\n'):s);
console.log('synced');
```

## Appendix B: the careful autopilot (run in the page)

```js
(() => {
window.__pilotOn = true;
const realUpdate = update;
const tileAhead = (px, dy) => tileAt(Math.floor(px / TILE), Math.floor((player.y + player.h + dy) / TILE));
// At his shins and at his chest: a book that sticks out over a slot too low
// to get into is a step as much as a block is (REVIEW-DESK-1, finding 5).
  const solidAhead = () => [6, 26].some(d => solidTile(tileAt(Math.floor((player.x + player.w + 3) / TILE), Math.floor((player.y + player.h - d) / TILE))));
const gapAhead = () => { const ch = tileAhead(player.x + player.w + 16, 6); return !solidTile(ch) && !shelfTile(ch); };
const tackAhead = () => tileAhead(player.x + player.w + 12, -4) === '^' || tileAhead(player.x + player.w + 12, 1) === '^';
const toyAhead = () => enemies.some(e => e.alive && e.x > player.x && e.x - player.x < 70 && Math.abs(e.y - player.y) < 40);
const pencilAhead = () => rollers.some(r => r.x > player.x && r.x - (player.x + player.w) < 40 && Math.abs(r.y + r.h - (player.y + player.h)) < 20);
const wantsJump = () => solidAhead() || gapAhead() || tackAhead() || toyAhead() || pencilAhead();
const target = () => { const e = aimTarget(); return e ? { x: cx(e) - cx(player), e } : null; };
const shutJackAhead = () => enemies.find(e => e.alive && e.kind === 's' && sealed(e) &&
  cx(e) > cx(player) && cx(e) - cx(player) < FIRE_RANGE * 0.85 && Math.abs(cy(e) - cy(player)) < 60);
let reload = false, wait = 0, climbPress = false, tapT = 0, lastSeen = null, sawAt = 0, t = 0, rideT = 0;
window.__ev = [];
update = function (dt) {
  if (state === 'play' && window.__pilotOn) {
    t += dt;
    keys.left = keys.right = keys.jump = keys.fire = false;
    const careful = player.onGround || player.coyote > 0;
    if (player.spring <= 0) reload = true; else if (player.spring >= SPRING) reload = false;
    const seenT = careful ? target() : null;
    if (seenT && seenT.e !== lastSeen) { lastSeen = seenT.e; sawAt = t; }
    if (!seenT) lastSeen = null;
    const tg = seenT && t - sawAt >= 0.25 ? seenT : null;
    const jack = careful ? shutJackAhead() : null;
    if (tg && wait < 6) {
      keys.fire = !reload; wait += dt;
      if (Math.sign(tg.x) !== player.facing && tg.x !== 0) keys[tg.x > 0 ? 'right' : 'left'] = true;
    } else if (jack && wait < 6 && cx(jack) - cx(player) < FIRE_RANGE * 0.85) {
      wait += dt;
    } else {
      keys.right = true; keys.jump = wantsJump();
      if (!tg && !jack) wait = 0;
    }
    const crun = climbAt(player);
    if (player.climb) { keys.left = keys.right = keys.fire = false; keys.jump = true; }
    else if (crun && careful && player.y + player.h > crun.topY + 4) { keys.left = keys.right = keys.fire = false; keys.jump = !climbPress; }
    climbPress = keys.jump;
    if (player.onRoller) { rideT += dt; keys.fire = false; keys.left = false; keys.right = true; keys.jump = rideT > 1.2 && !player.rollHeld; if (rideT < dt * 1.5) __ev.push(`${stats.time.toFixed(1)}s on a pencil`); }
    else if (player.onGround) rideT = 0;
    tapT += dt;
    if (onCushion(player) && keys.right) { keys.right = (tapT % 0.13) < 0.05; keys.jump = false; }
  }
  return realUpdate.call(this, dt);
};
return 'pilot installed';
})()
```
