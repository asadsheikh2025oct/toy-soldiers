// Round 5's break copies (excitement round 5, the move). node _tools/mut-r5.js <names...>
const fs = require('fs'), path = require('path');
const root = process.cwd(), out = path.join(root, '_mut');
const T = 'test-challenge.js', G = 'game.js';
// a toy on the landing: a soldier at col 245, row 14, written into game.js's map
const landingToy = s => { const L = s.split('\n'); const i = L.findIndex(l => l.startsWith('  map: [')) + 1 + 14;
  const q = L[i].indexOf('"'); const row = L[i].slice(q + 1); if (row[245] !== '.') throw new Error('not empty: ' + row[245]);
  L[i] = L[i].slice(0, q + 1) + row.slice(0, 245) + 't' + row.slice(246); return L.join('\n'); };
const V = {
  landtoy: [[G, landingToy]],
  burst260: [[G, 'const BURST_FROM = 200 * TILE,', 'const BURST_FROM = 260 * TILE,']],
  burstsame: [[G, 'BURST_GAP = 0.1, BURST_DIP = 0.2;', 'BURST_GAP = 0.2, BURST_DIP = 0;']],
  noland: [[T, "        if (o.no !== 'land' && badLanding(run)) {", "        if (false) {"]],
  noceil: [[T, "        if (o.no !== 'ceiling' && ceiling(run)) continue;", '']],
};
for (const name of process.argv.slice(2)) {
  const v = V[name]; if (!v) throw new Error('no ' + name);
  const dir = path.join(out, name); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(root)) if (/\.(js|html|css|png|json)$/.test(f)) fs.copyFileSync(path.join(root, f), path.join(dir, f));
  const ix = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); fs.writeFileSync(path.join(dir, 'index.html'), ix.replace('<head>', `<head><base href="/_mut/${name}/">`));
  for (const [file, a, b] of v) {
    let s = fs.readFileSync(path.join(dir, file), 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
    if (typeof a === 'function') s = a(s);
    else { if (s.split(a).length !== 2) throw new Error(name + ': count ' + (s.split(a).length - 1)); s = s.replace(a, b); }
    fs.writeFileSync(path.join(dir, file), crlf ? s.replace(/\n/g, '\r\n') : s);
  }
  console.log(name, 'ok');
}
