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
