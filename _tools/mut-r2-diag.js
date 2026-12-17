// Round 2 diagnosis: copies of the game with one change taken back each.
const fs = require('fs'), path = require('path');
const root = process.cwd(), out = path.join(root, '_mut');
const TOYS = { d52: [52, 14], d106: [106, 10], d164: [164, -14], d171: [171, 14] };
function unToy(s, c, r) {
  const key = r < 0 ? 'upper' : 'map';
  const m = new RegExp(key + ': \\[\\n([\\s\\S]*?)\\n  \\],').exec(s);
  const lines = m[1].split('\n');
  let idx = r < 0 ? lines.length + r : r; if (r < 0) idx = lines.findIndex(l => 'trs'.includes(l[l.indexOf('"') + 1 + c]));
  const L = lines[idx]; const q = L.indexOf('"') + 1;
  const ch = L[q + c]; if (!'trs'.includes(ch)) throw new Error('no toy at ' + c + ',' + r + ': ' + ch);
  lines[idx] = L.slice(0, q + c) + '.' + L.slice(q + c + 1);
  return s.replace(m[1], () => lines.join('\n'));
}
const variants = {
  s8: { spring: 8, drop: [] },
  notoys: { spring: 12, drop: Object.keys(TOYS) },
  d52: { spring: 12, drop: ['d52'] }, d106: { spring: 12, drop: ['d106'] },
  d164: { spring: 12, drop: ['d164'] }, d171: { spring: 12, drop: ['d171'] },
  m155: { spring: 12, drop: ['d164'], put: [155, 'k', 157] },
  m155n171: { spring: 12, drop: ['d164', 'd171'], put: [155, 'k', 157] },
};
const want = process.argv.slice(2);
for (const [name, v] of Object.entries(variants)) {
  if (want.length && !want.includes(name)) continue;
  const dir = path.join(out, name); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(root)) if (/\.(js|html|css|png|json)$/.test(f)) fs.copyFileSync(path.join(root, f), path.join(dir, f));
  const ix = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); fs.writeFileSync(path.join(dir, 'index.html'), ix.replace('<head>', `<head><base href="/_mut/${name}/">`));
  let s = fs.readFileSync(path.join(dir, 'game.js'), 'utf8').replace(/\r\n/g, '\n');
  s = s.replace('const SPRING = 12;', 'const SPRING = ' + v.spring + ';');
  for (const d of v.drop) s = unToy(s, ...TOYS[d]);
  if (v.put) { const [c, mark, mc] = v.put; const lines = s.split('\n'); const i = lines.findIndex(l => l.includes('"') && l[l.indexOf('"') + 1 + mc] === mark && /^\s+"[.#=KDgczuLHnCkRtrs^PGBo]+",?$/.test(l)); const q = lines[i].indexOf('"') + 1; if (lines[i][q + c] !== '.') throw new Error('occupied'); lines[i] = lines[i].slice(0, q + c) + 'r' + lines[i].slice(q + c + 1); s = lines.join('\n'); }
  fs.writeFileSync(path.join(dir, 'game.js'), s);
}
console.log('made');
