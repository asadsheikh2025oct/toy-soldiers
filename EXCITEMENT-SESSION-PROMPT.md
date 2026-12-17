# Prompt: start the "level 1, made exciting" rounds in a new session

*Open a new Code session on this folder and paste in everything below the line.*

---

You are continuing work on **Toy Soldiers**, a 2D pixel-art run-and-gun platformer in vanilla JS, in this folder. The canvas is 640×360. A wind-up tin soldier crosses a child's bedroom, shooting clockwork toys; level 1 is the only level.

Level 1 was finished over ten built-and-reviewed rounds (tags `l1-r0` to `l1-r10`): 357 checks pass. Then Fahad, the owner, watched it played through and said:
- "built well, but apart from the table it seems very dull";
- the music "feels like a lullaby ... it needs to be fast paced".

An independent designer measured why and proposed fixes (`REVIEW-L1-EXCITEMENT.md`). Fahad approved a set of them, and **`EXCITEMENT-ROUNDS-PLAN.md` is the agreed plan: rounds 0 to 10. Your job is to run it, autonomously, from round 0.**

## Step 0: housekeeping (do this first)

1. **Archive these two sessions if they are idle,** and skip either one that is running or waiting on Fahad:
   - the previous main session, `local_0a8a0ef0-87b5-4d8e-a33b-ee21bf95b245`, which ran the level 1 rounds;
   - "Level 1: independent review on making it less dull", `local_f39e8887-a782-487e-88a5-2c71a5c70d48`.

   Say which you archived.
2. **Leave `LEVEL2-PLAN.md` and `REVIEW-L2-PLAN-1.md` alone.** Another session is drafting a level 2 plan. Don't edit them, and don't commit them unless Fahad asks.

## Read first, in this order

1. `EXCITEMENT-ROUNDS-PLAN.md`: the plan. Its decisions, its targets ("Level 1 is exciting when"), the rounds, the stop rules.
2. `REVIEW-L1-EXCITEMENT.md`: the whole review. §8 and §9 are the parts the plan builds on:
   - §5 and §8.6, the music brief and its measurable bars;
   - §8.4, the smallest versions of the three approved changes;
   - §8.5, the de-risking;
   - §8.7 and §9.6, the targets;
   - §9.3, ideas A1–A7;
   - §9.4, Q1, Q3, Q4 and Q7.
3. `LEVEL1-ROUNDS-PLAN.md`: the round loop, the reviewer's fixed brief, severity definitions, disputes, the parking lot. The new plan says "as in" this file.
4. `FOR-FAHAD.md`: Fahad's answers (the "Answered" section) and his open taste calls.
5. `LEVEL1-REPORT.md`: the level 1 scorecard, every past finding, the parking lot, and the bots' current figures.
6. `README.md`, `ROOM-PLAN.md` §3 (the room's eight rules), and `QUALITY-PLAN.md` phase 4 (sound).

## What Fahad has decided (2026-12-14)

**Yes to:**
- **The music:** fast and driving, about 152 bpm, with a kick drum a phone can hear. Its energy is that of action platformers, but **nothing borrowed**.
- **Four new toys** in the empty stretches: the first duct, the shelves, the desk top and the landing. Nothing he placed moves, and the chair climb stays free of toys.
- **The spring holds 12 shots instead of 8,** with the same rewind rule.
- **The toy-box guards wake one after another.**
- **Wind runs down slowly, and stopping a toy winds you back up** (Q1).
- **Power grows over the run** (Q4): each run-down toy wound up adds a gun tier, and a hit costs one. Plus the overwound charge shot (Q3). This changes his decision 6.
- **A carousel boss at the toy box** (Q7): a new enemy type.

**No, for now:** the spring-lunge dash (Q2), a different RUN (Q9), manual aim (Q10).

The three bold changes (wind, power with the charge shot, the boss) each come in **behind a switch on the pause screen**. They are on by default and kept on the device, so Fahad can play each one on and off before he decides.

## Hard rules (never break; no review can override them)

**Content limits:**
- No resemblance to Metal Slug or Toy Story, in look, characters or music.
- None of these: green army men, a cowboy, a spaceman, a piggy bank, a slinky dog, a potato-head, little green aliens, a destructive child, humans, or "toys come alive when people leave".
- The hero is a wind-up **tin** soldier.
- **No character may resemble a Nazi German soldier or SS officer** in uniform, cap or insignia. This covers the carousel's riders and anything else new.
- No writing on things in the room beyond the alphabet blocks' single letters.
- The music must not be a known tune. Write its opening as note names; any doubt is a stop-and-ask.

**The look:** pixel art stays at the current resolution. Never offer or do a higher-resolution redraw or smoothing.

**Settled:**
- RUN = 190.
- No new enemy types beyond the approved carousel.
- No overrides of Fahad's decisions beyond what he approved above. Anything else goes to `FOR-FAHAD.md` as a question.

**The room's rules** (`ROOM-PLAN.md` §3):
- one depth per object;
- anything that looks climbable in the play band is climbable;
- nothing in the room moves in a bullet's colour or size;
- pre-rendered, never per frame.

**Measuring:**
- Measure the thing itself.
- Assert every precondition.
- Write no unmeasured number in a comment.
- **Break every new check on purpose before trusting it.**

**Commits:**
- One tagged commit per round, `ex-r0` to `ex-r13`, made at the start of the next round, with this trailer:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
- Delete scratch files (`_mut/`, `_harness.js`) first.
- Never commit `NEXT-SESSION-PROMPT.md`, this prompt file, or the level 2 files.
- Round 0's commit also takes in `EXCITEMENT-ROUNDS-PLAN.md`, `REVIEW-L1-EXCITEMENT.md` and the current `FOR-FAHAD.md`.

**Reviews:**
- Every round's review is a **fresh session**, started with `start_session`: `initiation` "user_asked", `context` "fresh", `use_worktree` false, `wake_when_done` true.
- Use the fixed brief in `LEVEL1-ROUNDS-PLAN.md`, with the round's scope and lens filled in.
- Withhold the builder's own write-ups: `EXCITEMENT-REPORT.md`, `FOR-FAHAD.md`, this prompt, and the round write-up blocks in the plans.
- Tell the reviewer to run suites one at a time, never two in one page, and the bots in a freshly loaded page.

**Privacy:** the user's email is private. Never put it in an external request.

## How the project works

**The map:**
- It is authored in `build-level.js`. `node build-level.js --check` verifies it.
- It is copied into `game.js` with the sync script in Appendix A. Save it to your scratchpad and run it with node.
- TILE is 20. The player's box is 18 × 40. A jump rises 62 px, and he steps up at most two tiles.

**Tile letters:**

| Letter | Meaning |
|---|---|
| `#` | block, or floor at row 15 and below |
| `=` | ruler shelf |
| `^` | pin |
| `K` | books |
| `u` | cushion |
| `n` | seat or rung |
| `c` | chair frame |
| `H` | climbable leg |
| `L` | cable |
| `D` | desk |
| `z` | the springboard ruler |
| `g` | glass |
| `B` | the big book |
| `C` | flag |
| `k` | key |
| `R` | run-down toy |
| `t` | rusty soldier |
| `r` | mouse |
| `s` | jack-in-the-box |
| `o` | loose pencil |

**The dev server:**
- `preview_start` with name `toy-soldiers` (port 8082), from `.claude/launch.json`.
- The browser pane is usually hidden, which throttles timers and `requestAnimationFrame` to a crawl.
- Drive the game from the console: `update(1/60)`, `draw()`, `keys`, `player`, `enemies`, `reset()`, `launch()`, `frame(t)`, `runScore()`, `Music`, `Audio2`, `Sfx`.
- `javascript_tool` calls time out at 45 s. Start long work without awaiting it, store results on `window`, and poll in separate calls.
- Show the pane with `mcp__ccd_view__show_pane` (pane "preview") when Fahad wants to watch.

**The suites:** twelve, each run in the page with:
```js
window.__suite = async (file, fn) => { const src = await (await fetch('/' + file + '?' + Date.now())).text(); return Function(src + '\n;return ' + fn + ';')()(); };
```
Each returns `{passed, of, failures, lines}`.

| File | Function |
|---|---|
| test-teach.js | runTeachTests |
| test-desk.js | runDeskTests |
| test-room.js | runRoomTests |
| test-mouse.js | runMouseTests |
| test-challenge.js | runChallengeTests |
| test-game.js | runTests |
| test-feel.js | runFeelTests |
| test-soldier.js | runArtTests |
| test-rusty.js | runRustyTests |
| test-rescue.js | runRescueTests |
| test-jack.js | runJackTests |
| test-audio.js | runAudioTests |

At `l1-r10`, 357 checks pass. All twelve pass twice in one page, in that order.

**The bots:**
- They live inside `test-challenge.js` as `run(kind, seed, maxSecs)`. The kinds are `walker`, `sprayer`, `careful` and `person`. `person` is the "fair bar", with 0.2–0.4 s reactions.
- Get them, plus a per-frame hook, with the harness in Appendix B. It also gives draw cost, memory, the eight-camera contact sheet, and a still sent to a local receiver.
- Bands at `l1-r10`:
  - the walker clears 0/6;
  - the sprayer collapses on 6/6;
  - the careful and person bots clear 6/6;
  - the person bot's median rank is C (about 46).
- `test-game.js`'s `playBot` is seeded.
- `audio.js` draws on its own random, so seeded runs are the same with or without audio.

**Breaking a check on purpose:**
- Copy the game into `_mut/<name>/` with the script in Appendix C, which adds a `<base href="/_mut/<name>/">`.
- Load it in an iframe and run the suite there:
  - fetch `w.fetch(file)`, which resolves relative to the copy;
  - reach top-level consts with `w.eval('name')`.
- The break should fail only its own check. Delete `_mut/` after.

**Stills:**
- Run the receiver in Appendix D in the background (`node recv.js`). It saves POSTed PNGs into `scorecard/`.
- Read them with the Read tool.

**Known traps:**
- A synthetic keydown can launch the game from the splash, which cues the music 1.7 s later.
- Never leave `last` (the frame clock) ahead of real time.
- Tests that clear the level must use a test `BEST_KEY`.
- Bot results drift if other suites ran first in the same page, so measure bots in a freshly loaded page.

## Start

Do step 0, read the files above, then begin round 0 of `EXCITEMENT-ROUNDS-PLAN.md`:
- the baseline figures for every target, on the desktop and touch cameras;
- the pause-screen switch mechanism;
- the bot rules the later rounds will need.

Then run the rounds autonomously, as the plan describes. Report to Fahad briefly after each round's review. Stop and ask only where the plan's stop rules say to.

---

## Appendix A: map sync (save as a scratch file; run with node)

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

## Appendix B: the scorecard harness (save as `_harness.js` in the project; never commit it)

Load it in the page with `(0,eval)(await (await fetch('/_harness.js?'+Date.now())).text())`. Then:
- `HX.bots()`, and poll `HX.out.done` / `HX.summary()`;
- `HX.cost()`;
- `await HX.sheet('ex-r<n>-contact.png')`;
- `await HX.memory()`.

```js
window.HX = (() => {
  const out = { runs: [], done: false, log: [] };
  async function getRun() {
    let src = await (await fetch('/test-challenge.js?' + Date.now())).text();
    src = src.slice(0, src.indexOf('  const fmt = r =>')) + '  return run;\n}\n';
    src = src.replace('update(1 / 60); t += 1 / 60;', 'update(1 / 60); t += 1 / 60; if (window.__hook) window.__hook(t);');
    if (!src.includes('window.__hook')) throw new Error('hook not spliced');
    return Function(src + '\n;return runChallengeTests;')()();
  }
  function oneRun(run, kind, seed) {
    const m = { said: 0, deathCols: [], firstShot: null, firstClimb: null, firstRewind: null };
    let deaths = 0, spring = SPRING; const realSay = say;
    say = function (t) { m.said++; (m.texts = m.texts || []).push(t); return realSay.call(this, t); };
    window.__hook = t => {
      if (stats.deaths > deaths) { deaths = stats.deaths; m.deathCols.push(Math.floor(player.x / TILE)); }
      if (m.firstShot === null && stats.shots > 0) m.firstShot = t;
      if (m.firstClimb === null && player.climb) m.firstClimb = t;
      if (m.firstRewind === null && player.spring > spring) m.firstRewind = t;
      spring = player.spring;
    };
    try { const r = run(kind, seed, kind === 'careful' || kind === 'person' ? 180 : 120); m.sc = runScore(); m.rescued = stats.rescued; return Object.assign(r, m); }
    finally { say = realSay; window.__hook = null; }
  }
  async function bots(seeds = [1, 2, 3, 4, 5, 6]) {
    out.runs = []; out.done = false;
    const run = await getRun(), jobs = [];
    for (const k of ['walker', 'sprayer', 'careful', 'person']) for (const s of seeds) jobs.push([k, s]);
    const wasMuted = Sfx.muted; Sfx.muted = true;
    const step = () => { const job = jobs.shift(); if (!job) { Sfx.muted = wasMuted; out.done = true; reset(); return; }
      try { out.runs.push(oneRun(run, job[0], job[1])); } catch (e) { out.log.push(String(e && e.stack || e)); } setTimeout(step, 0); };
    step();
  }
  function summary() {
    const g = {}; out.runs.forEach((r, i) => { const k = ['walker', 'sprayer', 'careful', 'person'][Math.floor(i / 6)]; (g[k] = g[k] || []).push(r); });
    const res = {};
    for (const [k, rs] of Object.entries(g)) res[k] = {
      clears: rs.filter(r => r.cleared).length + '/' + rs.length, secs: rs.map(r => r.secs.toFixed(2)).join(' '),
      deaths: rs.map(r => r.deaths).join(' '), kills: rs.map(r => r.kills).join(' '), score: rs.map(r => r.sc.score.toFixed(1) + r.sc.rank).join(' '),
      deathCols: rs.map(r => r.deathCols.join(',')).join(' | '), firstShot: rs.map(r => r.firstShot === null ? '-' : r.firstShot.toFixed(1)).join(' '),
      firstRewind: rs.map(r => r.firstRewind === null ? '-' : r.firstRewind.toFixed(1)).join(' '), hints: rs.map(r => r.said).join(' ') };
    return res;
  }
  const SPOTS = [[8, 0], [45, 0], [80, 0], [110, 0], [184, -6], [206, -20], [121, 0], [305, 0]];
  function standAt(col, fromRow) { for (let r = fromRow; r < ROWS; r++) { const ch = tileAt(col, r); if (solidTile(ch) || shelfTile(ch)) { player.x = col * TILE + 1; player.y = r * TILE - player.h; player.vy = 0; return true; } } return false; }
  function placeAt(i) { reset(); state = 'play'; keys.left = keys.right = keys.jump = keys.fire = false; standAt(SPOTS[i][0], SPOTS[i][1]); for (let k = 0; k < 90; k++) update(1 / 60); grace = 99; }
  function cost() { const t = []; for (let i = 0; i < SPOTS.length; i++) { placeAt(i); for (let k = 0; k < 10; k++) draw(); for (let k = 0; k < 120; k++) { const a = performance.now(); draw(); t.push(performance.now() - a); } } t.sort((a, b) => a - b); reset(); return { median: +t[Math.floor(t.length / 2)].toFixed(3), p95: +t[Math.floor(t.length * 0.95)].toFixed(3) }; }
  async function post(name, body) { return (await fetch('http://127.0.0.1:8099/?name=' + encodeURIComponent(name), { method: 'POST', body })).text(); }
  async function sheet(name) { const S = document.createElement('canvas'); S.width = 640; S.height = 720; const g = S.getContext('2d'); g.imageSmoothingEnabled = false;
    for (let i = 0; i < SPOTS.length; i++) { placeAt(i); draw(); draw(); g.drawImage(ctx.canvas, (i % 2) * 320, Math.floor(i / 2) * 180, 320, 180); }
    reset(); return post(name, S.toDataURL('image/png')); }
  async function still(name, setup) { if (setup) setup(); draw(); draw(); return post(name, ctx.canvas.toDataURL('image/png')); }
  async function memory() { let html = await (await fetch('/index.html?' + Date.now())).text();
    html = html.replace('<head>', '<head><base href="/"><script>window.__cv=[];const _ce=document.createElement.bind(document);document.createElement=function(t,...a){const e=_ce(t,...a);if(String(t).toLowerCase()==="canvas")__cv.push(e);return e;};</script>');
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:-2000px;top:0;width:740px;height:360px'; f.srcdoc = html; document.body.appendChild(f);
    await new Promise(r => f.onload = r); await new Promise(r => setTimeout(r, 1500));
    const cv = f.contentWindow.__cv, bytes = cv.reduce((s, c) => s + c.width * c.height * 4, 0); f.remove(); return { canvases: cv.length, MB: +(bytes / 1048576).toFixed(1) }; }
  return { out, bots, summary, cost, sheet, still, memory, post, SPOTS, placeAt, standAt };
})();
'harness ok';
```

## Appendix C: break copies (save as a scratch file; edit `muts`; run with node from the project folder)

```js
const fs = require('fs'), path = require('path');
const muts = {
  // name: [file, exact text to find (must occur once), replacement]
  example: ['game.js', "const SPRING = 12;", "const SPRING = 8;"],
};
const root = process.cwd(), out = path.join(root, '_mut');
for (const [name, [file, a, b]] of Object.entries(muts)) {
  const dir = path.join(out, name); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(root)) if (/\.(js|html|css|png|json)$/.test(f)) fs.copyFileSync(path.join(root, f), path.join(dir, f));
  const ix = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); fs.writeFileSync(path.join(dir, 'index.html'), ix.replace('<head>', `<head><base href="/_mut/${name}/">`));
  let s = fs.readFileSync(path.join(dir, file), 'utf8').replace(/\r\n/g, '\n'); if (s.split(a).length !== 2) throw name; fs.writeFileSync(path.join(dir, file), s.replace(a, () => b));
}
console.log('made');
```

## Appendix D: the still receiver (save as `recv.js` in your scratchpad; run in the background)

```js
const http = require('http'), fs = require('fs'), path = require('path');
const DIR = 'C:/Users/asadi/Documents/claude-local-drive/games/toy-soldiers/scorecard';
http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') { res.setHeader('Access-Control-Allow-Headers', '*'); return res.end(); }
  const name = (new URL(req.url, 'http://x').searchParams.get('name') || '').replace(/[^a-z0-9._-]/gi, '');
  let body = ''; req.on('data', d => body += d); req.on('end', () => {
    if (!name) { res.statusCode = 400; return res.end('no name'); }
    const m = /^data:image\/png;base64,(.*)$/s.exec(body);
    fs.writeFileSync(path.join(DIR, name), m ? Buffer.from(m[1], 'base64') : body);
    res.end('ok ' + name);
  });
}).listen(8099, '127.0.0.1', () => console.log('recv on 8099'));
```
