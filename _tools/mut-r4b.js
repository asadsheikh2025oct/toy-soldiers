// Round 4's review fixes: break copies and the S2 on/off copy.
const fs = require('fs'), path = require('path');
const root = process.cwd(), out = path.join(root, '_mut');
const T = 'test-challenge.js';
const V = {
  noclear: [[T, "        if (o.no !== 'clear' && meets(b, jumping(run))) continue;", '']],
  noland: [[T, "        if (o.no !== 'land' && badLanding(run)) {", "        if (false) {"]],
  noceil: [[T, "        if (o.no !== 'ceiling' && ceiling(run)) continue;", '']],
  nododge: [[T, "        if (kind === 'careful') {\n          if (dodge <= 0", "        if (false) {\n          if (dodge <= 0"]],
  nohold: [[T, '!player.climb && gapAhead()) full = 0.25;', '!player.climb && gapAhead() && false) full = 0.25;']],
};
for (const name of process.argv.slice(2)) {
  const v = V[name]; if (!v) throw new Error('no ' + name);
  const dir = path.join(out, name); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(root)) if (/\.(js|html|css|png|json)$/.test(f)) fs.copyFileSync(path.join(root, f), path.join(dir, f));
  const ix = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); fs.writeFileSync(path.join(dir, 'index.html'), ix.replace('<head>', `<head><base href="/_mut/${name}/">`));
  for (const [file, a, b] of v) {
    let s = fs.readFileSync(path.join(dir, file), 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
    if (s.split(a).length !== 2) throw new Error(name + ': count ' + (s.split(a).length - 1));
    s = s.replace(a, b); fs.writeFileSync(path.join(dir, file), crlf ? s.replace(/\n/g, '\r\n') : s);
  }
  console.log(name, 'ok');
}
