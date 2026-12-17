const fs = require('fs'), path = require('path');
const muts = {
  tempo140: ['audio.js', "const BPM = 152, STEP", "const BPM = 140, STEP"],
  tempo153: ['audio.js', "const BPM = 152, STEP", "const BPM = 153, STEP"],
};
const root = process.cwd(), out = path.join(root, '_mut');
for (const [name, [file, a, b]] of Object.entries(muts)) {
  const dir = path.join(out, name); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(root)) if (/\.(js|html|css|png|json)$/.test(f)) fs.copyFileSync(path.join(root, f), path.join(dir, f));
  const ix = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); fs.writeFileSync(path.join(dir, 'index.html'), ix.replace('<head>', `<head><base href="/_mut/${name}/">`));
  let s = fs.readFileSync(path.join(dir, file), 'utf8').replace(/\r\n/g, '\n'); if (s.split(a).length !== 2) throw name; fs.writeFileSync(path.join(dir, file), s.replace(a, () => b));
}
console.log('made', Object.keys(muts).length);
