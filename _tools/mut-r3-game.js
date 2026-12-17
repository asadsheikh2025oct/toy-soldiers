// Round 3: copies with game.js edited (one change taken back, or one kept).
const fs = require('fs'), path = require('path');
const root = process.cwd(), out = path.join(root, '_mut');
const W = "const WAVES = [\n  [228, 233],                  // the runway mouse, after the jack on the shelf above it\n  [242, 248],                  // the squad: the second soldier after the first\n  [283, 290], [290, 295],      // the toy box's guards, one after another: the bookcase jack, the soldier, the mouse\n];";
const V = {
  noburst: [['const BURST_FROM = 200 * TILE,', 'const BURST_FROM = Infinity,']],
  nowaves: [[W, 'const WAVES = [];']],
  onlyguards: [[W, 'const WAVES = [[283, 290], [290, 295]];']],
  onlysquad: [[W, 'const WAVES = [[242, 248]];']],
  onlyrunway: [[W, 'const WAVES = [[228, 233]];']],
  burstonly: [[W, 'const WAVES = [];']],
  burstrunway: [[W, 'const WAVES = [[228, 233]];']],
  nothing: [[W, 'const WAVES = [];'], ['const BURST_FROM = 200 * TILE,', 'const BURST_FROM = Infinity,']],
};
for (const name of process.argv.slice(2)) {
  const v = V[name]; if (!v) throw new Error('no ' + name);
  const dir = path.join(out, name); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(root)) if (/\.(js|html|css|png|json)$/.test(f)) fs.copyFileSync(path.join(root, f), path.join(dir, f));
  const ix = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); fs.writeFileSync(path.join(dir, 'index.html'), ix.replace('<head>', `<head><base href="/_mut/${name}/">`));
  let s = fs.readFileSync(path.join(dir, 'game.js'), 'utf8').replace(/\r\n/g, '\n');
  for (const [a, b] of v) { if (!s.includes(a)) throw new Error(name + ': no ' + a.slice(0, 50)); s = s.replace(a, b); }
  fs.writeFileSync(path.join(dir, 'game.js'), s); console.log(name, 'ok');
}
