// Round 4: copies with edits. node _tools/mut-r4.js name ... ; variants in V.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = process.cwd(), out = path.join(root, '_mut');
const G = 'const BURST_FROM = 200 * TILE, BURST_GAP = 0.1, BURST_DIP = 0.2;';
const V = {
  nododge: [['test-challenge.js', "        if (kind === 'careful') {\n          if (dodge <= 0", "        if (false) {\n          if (dodge <= 0"]],
  nofan: [['game.js', 'if (!e.fanned && e.cool <= 0 && sees && onScreen(e)) {', 'if (e.cool <= 0 && sees && onScreen(e)) { fireAt(e, dx, dy, 170); e.cool = 0.75; } if (false) {']],
  g05d16: [['game.js', G, 'const BURST_FROM = 200 * TILE, BURST_GAP = 0.05, BURST_DIP = 0.16;']],
  g10d20: [['game.js', G, 'const BURST_FROM = 200 * TILE, BURST_GAP = 0.1, BURST_DIP = 0.2;']],
  g07d20: [['game.js', G, 'const BURST_FROM = 200 * TILE, BURST_GAP = 0.07, BURST_DIP = 0.2;']],
  r3burst: [['game.js', G, 'const BURST_FROM = 200 * TILE, BURST_GAP = 0.2, BURST_DIP = 0;']],
  audR4: [['audio.js', "['T', 'D3', 'D F A', 'D5 . F5 - A5 . C6 D6 - E6 . C6 - A5 D6 .'],", "['T', 'D3', 'D F A', 'A5 - A5 - D6 - A5 - F6 - A5 - E6 - A5 -'],"],
          ['audio.js', '    Audio2.tin(Audio2.vary(300), 0.22, 0.085);\n    Audio2.hiss(0.1, 0.07, 150, 2600, 0.01);\n    Audio2.ratchet(7, 0.22, 900, 0.03, 1.8, 0.04);           // the spring unwinding\n    Audio2.tone(190, 70, 0.3, \'triangle\', 0.05, 0.05);', '    Audio2.tin(Audio2.vary(300), 0.22, 0.021);\n    Audio2.hiss(0.1, 0.017, 150, 2600, 0.01);\n    Audio2.ratchet(7, 0.22, 900, 0.0075, 1.8, 0.04);           // the spring unwinding\n    Audio2.tone(190, 70, 0.3, \'triangle\', 0.0125, 0.05);']],
  pedal27: [['audio.js', "['T', 'D3', 'D F A', 'D5 . F5 - A5 . C6 D6 - E6 . C6 - A5 D6 .'],", "['T', 'D3', 'D F A', 'A5 - A5 - D6 - A5 - F6 - A5 - E6 - A5 -'],"]],
};
module.exports = V;
if (require.main === module) for (const name of process.argv.slice(2)) {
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
