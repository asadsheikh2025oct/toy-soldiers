// Round 3: break copies for every new or changed check. [file, from, to] edits.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = process.cwd(), out = path.join(root, '_mut');
const V = {
  // S1: the old done test back
  hintold: [['game.js', "say(`HOLD  ${btn('jump')}  TO JUMP`, () => player.onGround && player.x >= far);", "say(`HOLD  ${btn('jump')}  TO JUMP`, () => player.onGround && gapOf(player.x) !== g);"]],
  // S4: the shelf soldier back at col 106 (map, synced in the copy)
  shelf106: [['build-level.js', "  [110, 10, 't'],\n", "  [106, 10, 't'],\n"]],
  // the burst: none; and a hit that does not cancel the second shot
  noburst: [['game.js', 'const BURST_FROM = 200 * TILE,', 'const BURST_FROM = Infinity,']],
  nocancel: [['game.js', '        if (e.volley > 0) { e.volley = 0; e.volleyAim = null; }\n', '']],
  // audio A: the loop runs back into the intro; down after two bars; the game never asks for L2
  audA: [['audio.js', 'const pos = i => i < LEN ? Math.max(0, i) : INTRO + ((i - INTRO) % LOOP);', 'const pos = i => ((i % LEN) + LEN) % LEN;'],
         ['audio.js', 'const want = lv ? lv : s.quiet >= 1 ? 0 : s.layer;', 'const want = lv ? lv : s.quiet >= 2 ? 0 : s.layer;'],
         ['game.js', '  if (cx(player) >= arenaX) Music.near(2);\n  else for', '  for']],
  // audio B: the sketches' levels; the hats heard 20 ms late; no kick in bar 1
  audB: [['audio.js', 'const VOL = { lead: 0.0118, bass: 0.0082, bass8: 0.006, arp: 0.01, arpDur: 0.07, kick: 0.045, click: 0.0295, snare: 0.0152, body: 0.0148, hat: 0.014, open: 0.01, tin: 0.0082, crash: 0.0055 };',
                      'const VOL = { lead: 0.02, bass: 0.012, bass8: 0.007, arp: 0.01, arpDur: 0.07, kick: 0.075, click: 0.05, snare: 0.026, body: 0.025, hat: 0.014, open: 0.01, tin: 0.012, crash: 0.012 };'],
         ['audio.js', "        if (n.open) A.hiss(0.08, VOL.open, 7000, 12000, d, dest);\n        else A.hiss(0.02, VOL.hat, 7000, 12000, d, dest);", "        if (n.open) A.hiss(0.08, VOL.open, 7000, 12000, d + 0.02, dest);\n        else A.hiss(0.02, VOL.hat, 7000, 12000, d + 0.02, dest);"],
         ['audio.js', "    I1: Object.assign({}, A, { bass: 'R---------------', kick: 'x...............',", "    I1: Object.assign({}, A, { bass: 'R---------------', kick: '................',"]],
};
for (const name of process.argv.slice(2)) {
  const v = V[name]; if (!v) throw new Error('no ' + name);
  const dir = path.join(out, name); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(root)) if (/\.(js|html|css|png|json)$/.test(f)) fs.copyFileSync(path.join(root, f), path.join(dir, f));
  const ix = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); fs.writeFileSync(path.join(dir, 'index.html'), ix.replace('<head>', `<head><base href="/_mut/${name}/">`));
  let map = false;
  for (const [file, a, b] of v) {
    let s = fs.readFileSync(path.join(dir, file), 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
    if (s.split(a).length !== 2) throw new Error(name + ': ' + file + ' count ' + (s.split(a).length - 1) + ' ' + a.slice(0, 60));
    s = s.replace(a, b); fs.writeFileSync(path.join(dir, file), crlf ? s.replace(/\n/g, '\r\n') : s);
    if (file === 'build-level.js') map = true;
  }
  if (map) {
    const run = a => cp.execSync('node build-level.js' + a, { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] }).toString().replace(/\r\n/g, '\n').trimEnd();
    const m = run(''), up = run(' --upper');
    let s = fs.readFileSync(path.join(dir, 'game.js'), 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
    s = s.replace(/map: \[\n[\s\S]*?\n  \],/, () => 'map: [\n' + m + '\n  ],').replace(/upper: \[\n[\s\S]*?\n  \],/, () => 'upper: [\n' + up + '\n  ],');
    fs.writeFileSync(path.join(dir, 'game.js'), crlf ? s.replace(/\n/g, '\r\n') : s);
    console.log(name, 'map:', run(' --check').split('\n').pop());
  }
  console.log(name, 'ok');
}
