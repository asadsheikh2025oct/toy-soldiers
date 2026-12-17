// Round 2: where the landing soldier goes. Copies with build-level.js edited,
// checked and synced in the copy. node _tools/mut-r2-land.js [names]
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = process.cwd(), out = path.join(root, '_mut');
const BASE_T = '', BASE_B = '';
const variants = {
  d52at50: { from: "  [52, 14, 't'],", to: "  [50, 14, 't']," },
  drop171: { t: '', b: '' },
  mv216: { t: "  [216, 14, 't'],\n", b: '  [14, 212, 212],\n' },
  mv217: { t: "  [217, 14, 't'],\n", b: '  [14, 213, 213],\n' },
  pen215: { t: "  [215, 14, 't'],\n", b: '  [14, 212, 212], [14, 218, 218],\n' },
};
const want = process.argv.slice(2);
for (const [name, v] of Object.entries(variants)) {
  if (want.length && !want.includes(name)) continue;
  const dir = path.join(out, name); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(root)) if (/\.(js|html|css|png|json)$/.test(f)) fs.copyFileSync(path.join(root, f), path.join(dir, f));
  const ix = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); fs.writeFileSync(path.join(dir, 'index.html'), ix.replace('<head>', `<head><base href="/_mut/${name}/">`));
  let b = fs.readFileSync(path.join(dir, 'build-level.js'), 'utf8').replace(/\r\n/g, '\n');
  if (v.from) { if (!b.includes(v.from)) throw new Error('no ' + v.from); b = b.replace(v.from, v.to); }
  // new toy just before the pencils' comment-free jack line at 211; block at the end of BLOCKS
  if (v.t) b = b.replace("  [211, 14, 's'],\n", "  [211, 14, 's'],\n" + v.t);
  if (v.b) b = b.replace('];\n// THE BOOKCASE', v.b + '];\n// THE BOOKCASE');
  fs.writeFileSync(path.join(dir, 'build-level.js'), b);
  const run = a => cp.execSync('node build-level.js' + a, { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] }).toString().replace(/\r\n/g, '\n').trimEnd();
  let chk; try { chk = run(' --check'); } catch (e) { chk = 'CHECK FAILS: ' + (e.stdout + e.stderr).slice(0, 800); }
  const map = run(''), upper = run(' --upper');
  let s = fs.readFileSync(path.join(dir, 'game.js'), 'utf8').replace(/\r\n/g, '\n');
  s = s.replace(/map: \[\n[\s\S]*?\n  \],/, () => 'map: [\n' + map + '\n  ],').replace(/upper: \[\n[\s\S]*?\n  \],/, () => 'upper: [\n' + upper + '\n  ],');
  fs.writeFileSync(path.join(dir, 'game.js'), s);
  console.log(name, '->', chk.split('\n').slice(-3).join(' | '));
}
