// Round 3: copies with build-level.js edited, checked and synced in the copy.
// node _tools/mut-r3.js name... ; variants: list of [from, to] replacements in build-level.js
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = process.cwd(), out = path.join(root, '_mut');
const V = {
  base: [],
  noduct: [["  [50, 14, 't'],\n", ''], ["  ['pair-without-checkpoint', 38,", "  // ['pair-without-checkpoint', 38,"]],
  duct44: [["  [50, 14, 't'],\n", "  [44, 14, 't'],\n"]],
  duct66: [["  [50, 14, 't'],\n", "  [66, 14, 't'],\n"], ["  ['pair-without-checkpoint', 38,", "  // ['pair-without-checkpoint', 38,"]],
  noshelf: [["  [106, 10, 't'],\n", '']],
  shelf108: [["  [106, 10, 't'],\n", "  [108, 10, 't'],\n"]],
  shelf110: [["  [106, 10, 't'],\n", "  [110, 10, 't'],\n"]],
  shelflow: [["  [106, 10, 't'],\n", "  [104, 12, 't'],\n"]],
};
for (const name of process.argv.slice(2)) {
  const v = V[name]; if (!v) throw new Error('no variant ' + name);
  const dir = path.join(out, name); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(root)) if (/\.(js|html|css|png|json)$/.test(f)) fs.copyFileSync(path.join(root, f), path.join(dir, f));
  const ix = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); fs.writeFileSync(path.join(dir, 'index.html'), ix.replace('<head>', `<head><base href="/_mut/${name}/">`));
  let b = fs.readFileSync(path.join(dir, 'build-level.js'), 'utf8').replace(/\r\n/g, '\n');
  for (const [from, to] of v) { if (!b.includes(from)) throw new Error(name + ': no ' + from); b = b.replace(from, to); }
  fs.writeFileSync(path.join(dir, 'build-level.js'), b);
  const run = a => cp.execSync('node build-level.js' + a, { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] }).toString().replace(/\r\n/g, '\n').trimEnd();
  let map, upper; try { map = run(''); upper = run(' --upper'); } catch (e) { console.log(name, 'REFUSED:', String(e.stderr).trim()); continue; }
  let s = fs.readFileSync(path.join(dir, 'game.js'), 'utf8').replace(/\r\n/g, '\n');
  s = s.replace(/map: \[\n[\s\S]*?\n  \],/, () => 'map: [\n' + map + '\n  ],').replace(/upper: \[\n[\s\S]*?\n  \],/, () => 'upper: [\n' + upper + '\n  ],');
  fs.writeFileSync(path.join(dir, 'game.js'), s);
  let chk; try { chk = run(' --check'); } catch (e) { chk = 'CHECK FAILS: ' + (String(e.stdout) + String(e.stderr)).slice(0, 1500); }
  console.log(name, '->', chk.split('\n').slice(-4).join(' | '));
}
