// Round 10b's break copies. node _tools/mut-r10b.js <names...>
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = process.cwd(), out = path.join(root, '_mut');
const G = 'game.js', B = 'build-level.js';
const V = {
  toys0: [[G, "Number.isFinite(b.toys[i]) ? b.toys[i] : null;", "Number.isFinite(b.toys[0]) ? b.toys[0] : null;"]],
  keepToysAlways: [[G, "const toys = o.newTime ? spawn.checks.map((c, i) => Number.isFinite(stats.splitToys[i]) ? stats.splitToys[i] : null) : wasToys;", "const toys = spawn.checks.map((c, i) => Number.isFinite(stats.splitToys[i]) ? stats.splitToys[i] : null);"]],
  noColour: [['style.css', ".wind i.held { background: #a8bde0; }", ".wind i.held { }"]],
  split15: [[G, 'const CHAIN_GAP = 2.0, SPLIT_SHOW = 2.0;', 'const CHAIN_GAP = 2.0, SPLIT_SHOW = 1.5;']],
  greenAnyToys: [[G, "cls = d > 0 ? 'slower' : wasToys !== null && stats.kills >= wasToys ? 'faster' : 'level';", "cls = d > 0 ? 'slower' : 'faster';"]],
  toysNotKept: [[G, '  if (toys) o.best.toys = toys;', '']],
  legacyGreen: [[G, "wasToys !== null && stats.kills >= wasToys ? 'faster' : 'level'", "stats.kills >= (wasToys || 0) ? 'faster' : 'level'"]],
  heldOnAny25: [[G, "  if (drainHeld && !drainHeldNow()) drainHeld = false;   // round 10b: off the floor (or down), the held colour goes",
                    "  if (drainHeld && !drainHeldNow()) drainHeld = false;   // round 10b: off the floor (or down), the held colour goes\n  if (settings.drain && Math.abs(player.wind - DRAIN_FLOOR) < 1e-6) drainHeld = true;"]],
  heldSticky: [[G, "const drainHeldNow = () => drainHeld && settings.drain && state === 'play' && player.down <= 0 && Math.abs(player.wind - DRAIN_FLOOR) < 1e-6;",
                   "const drainHeldNow = () => drainHeld;"]],
  heldIgnoresSwitch: [[G, "const drainHeldNow = () => drainHeld && settings.drain && state", "const drainHeldNow = () => drainHeld && state"]],
  flag55: [[B, "  [44, 14, 'C'], [58, 14, 'k'],", "  [55, 14, 'C'], [58, 14, 'k'],"], ['sync']],
  flag49: [[B, "  [44, 14, 'C'], [58, 14, 'k'],", "  [49, 14, 'C'], [58, 14, 'k'],"], ['sync']],
};
for (const name of process.argv.slice(2)) {
  const v = V[name]; if (!v) throw new Error('no ' + name);
  const dir = path.join(out, name); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(root)) if (/\.(js|html|css|png|json)$/.test(f)) fs.copyFileSync(path.join(root, f), path.join(dir, f));
  const ix = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); fs.writeFileSync(path.join(dir, 'index.html'), ix.replace('<head>', `<head><base href="/_mut/${name}/">`));
  for (const [file, a, b] of v) {
    if (file === 'sync') { console.log(cp.execSync('node ' + JSON.stringify(path.join(root, '_tools', 'sync.js')) + ' ' + JSON.stringify(dir)).toString().trim()); continue; }
    let s = fs.readFileSync(path.join(dir, file), 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
    if (s.split(a).length !== 2) throw new Error(name + ': count ' + (s.split(a).length - 1));
    s = s.replace(a, () => b);
    fs.writeFileSync(path.join(dir, file), crlf ? s.replace(/\n/g, '\r\n') : s);
  }
  console.log(name, 'ok');
}
