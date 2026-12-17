// Round 10b helpers (local only): stills of the room's art, old against new.
window.post = (name, c) => fetch('http://127.0.0.1:8099/?name=' + name, { method: 'POST', body: c.toDataURL('image/png') }).then(r => r.text());
window.loadRooms = async () => {
  const get = async p => Function((await (await fetch(p + '?' + Date.now())).text()) + '\n;return Room;')();
  const args = { W, H, worldW: WORLD_W, floorY: GROUND_ROW * TILE, TILE, play: [] };
  window.LO = (await get('/_mut/r10/room.js')).build(args); window.LN = (await get('/room.js')).build(args);
};
window.crop = (L, layer, col, w, h, sc) => {
  const ly = L.layers.find(l => l.name === layer), at = (c, f) => Math.round((c * TILE - W / 2) * f + W / 2);
  const c = document.createElement('canvas'); c.width = w * sc; c.height = h * sc; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const fy = GROUND_ROW * TILE;
  g.drawImage(L.layers[0].canvas, at(col, L.layers[0].f) - w / 2, fy - h, w, h, 0, 0, w * sc, h * sc);
  if (layer === 'things') { const fu = L.layers[1]; g.drawImage(fu.canvas, at(col, fu.f) - w / 2, fy - h, w, h, 0, 0, w * sc, h * sc); }
  g.drawImage(ly.canvas, at(col, ly.f) - w / 2, fy - h, w, h, 0, 0, w * sc, h * sc);
  return c;
};
window.pair = (layer, col, w, h, sc) => { const a = crop(LO, layer, col, w, h, sc), b = crop(LN, layer, col, w, h, sc);
  const c = document.createElement('canvas'); c.width = a.width; c.height = a.height * 2 + 6; const g = c.getContext('2d');
  g.fillStyle = '#888'; g.fillRect(0, 0, c.width, c.height); g.drawImage(a, 0, 0); g.drawImage(b, 0, a.height + 6); return c; };
'r10b ok';
// W2/W3: run the bots (as the scorecard does), watch drainHeld every frame.
// At each rising edge, draw the frame and read the canvas behind the bar.
window.HELD = { done: false };
window.heldRun = async (touch, kinds = ['walker', 'sprayer', 'careful', 'person'], contrastKinds = ['careful', 'person']) => {
  const src = await (await fetch('/test-challenge.js?' + Date.now())).text();
  const f = Function(src + '\n;return runChallengeTests;')(); f.botsOnly = true; const bots = f();
  const keep = { touch: settings.touch, drain: settings.drain }; settings.touch = touch; settings.drain = true;
  const wasMuted = Sfx.muted; Sfx.muted = true;
  const lum = (r, g, b) => { const c = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b); };
  const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const FILL = lum(0xa8, 0xbd, 0xe0), GY = lum(0xe3, 0xc0, 0x4a), GG = lum(0x4c, 0xd3, 0x8a);
  const res = { runs: [], edges: 0, hitEdges: 0, offFloor: 0, samples: [] };
  // the bar in canvas pixels: the HUD's own layout, scaled to the canvas
  paintHud(); const cv = ctx.canvas.getBoundingClientRect(), bar = document.querySelector('.hud .wind');
  try {
    for (const kind of kinds) for (const seed of [1, 2, 3, 4, 5, 6]) {
      let prevHeld = false, prevWind = 100, held = 0, frames = 0, edges = 0;
      f.hook = () => {
        frames++;
        const now = drainHeld && drainHeldNow();
        if (now) { held++; if (Math.abs(player.wind - 25) > 1e-6) res.offFloor++; }
        if (now && !prevHeld) {
          edges++; res.edges++;
          if (prevWind - player.wind > 1 / 60 + 1e-6) res.hitEdges++;
          if (contrastKinds.includes(kind)) {
            draw(); const br = bar.getBoundingClientRect(), sx = 640 / cv.width, sy = 360 / cv.height;
            const x = Math.round((br.left - cv.left) * sx), y = Math.round((br.top - cv.top) * sy), w = Math.max(1, Math.round(br.width * sx)), h = Math.max(1, Math.round(br.height * sy));
            const d = ctx.getImageData(x, y, w, h).data;
            for (let i = 0; i < d.length; i += 4) res.samples.push(lum(d[i] * 0.55, d[i + 1] * 0.55, d[i + 2] * 0.55));
          }
        }
        prevHeld = now; prevWind = player.wind;
      };
      bots.run(kind, seed, kind === 'careful' || kind === 'person' ? 180 : 120);
      res.runs.push({ kind, seed, frames, held, edges, share: +(held / Math.max(1, frames) * 100).toFixed(1) });
      await new Promise(r => setTimeout(r, 0));
    }
  } finally { f.hook = null; bots.done(); Object.assign(settings, keep); Sfx.muted = wasMuted; f.botsOnly = false; }
  const s = res.samples.slice().sort((a, b) => a - b);
  const q = p => s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : null;
  if (s.length) res.contrast = { n: s.length, bar: [cv.width, cv.height],
    held: { median: +ratio(FILL, q(0.5)).toFixed(2), bright5: +ratio(FILL, q(0.95)).toFixed(2) },
    gradYellow: { median: +ratio(GY, q(0.5)).toFixed(2), bright5: +ratio(GY, q(0.95)).toFixed(2) },
    gradGreen: { median: +ratio(GG, q(0.5)).toFixed(2), bright5: +ratio(GG, q(0.95)).toFixed(2) } };
  delete res.samples; return res;
};
// S2/S3: splits on the scorecard's bots. A test best key; the careful run of
// each seed is stored as the best (as keepBest would: time, splits, toys),
// then the person run of the same seed is read against it.
window.splitRun = async (touch) => {
  const src = await (await fetch('/test-challenge.js?' + Date.now())).text();
  const f = Function(src + '\n;return runChallengeTests;')(); f.botsOnly = true; const bots = f();
  const keep = { touch: settings.touch, key: BEST_KEY }; settings.touch = touch; BEST_KEY = 'ts-test-best-10b';
  const wasMuted = Sfx.muted; Sfx.muted = true; const out = [];
  try {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      localStorage.removeItem(BEST_KEY);
      for (const kind of ['careful', 'careful', 'person']) {
        const shows = []; let cur = null;
        f.hook = () => { const vis = splitShown && stats.time < splitShown.until - 1e-9 ? splitShown : null;
          if (vis && vis !== cur) { cur = vis; shows.push({ text: vis.text, cls: vis.cls, frames: 0 }); }
          if (vis) shows[shows.length - 1].frames++; };
        const r = bots.run(kind, seed, 180);
        out.push({ kind, seed, touch, cleared: r.cleared, flags: stats.splits.filter(Number.isFinite).length, toys: stats.splitToys.slice(), shows: shows.map(s => `${s.text.replace(/\s+/g, ' ')}|${s.cls}|${s.frames}`) });
        if (kind === 'careful' && !readBest()) writeBest({ time: stats.time, score: 99, rank: 'A', splits: spawn.checks.map((c, i) => Number.isFinite(stats.splits[i]) ? stats.splits[i] : null), toys: spawn.checks.map((c, i) => Number.isFinite(stats.splitToys[i]) ? stats.splitToys[i] : null) });
        await new Promise(r => setTimeout(r, 0));
      }
    }
  } finally { f.hook = null; bots.done(); localStorage.removeItem(BEST_KEY); BEST_KEY = keep.key; settings.touch = keep.touch; Sfx.muted = wasMuted; f.botsOnly = false; }
  return out;
};
// The seeded contact sheet, drawn in window `w` (this page or a frame), the
// harness's eight spots, Math.random seeded (mulberry32) before it.
window.seededSheet = (w, seed) => w.eval(`(() => {
  let a = ${seed} >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const SPOTS = [[8, 0], [45, 0], [80, 0], [110, 0], [184, -6], [206, -20], [121, 0], [305, 0]];
  const standAt = (col, fromRow) => { for (let r = fromRow; r < ROWS; r++) { const ch = tileAt(col, r); if (solidTile(ch) || shelfTile(ch)) { player.x = col * TILE + 1; player.y = r * TILE - player.h; player.vy = 0; return true; } } return false; };
  const S = document.createElement('canvas'); S.width = 640; S.height = 720; const g = S.getContext('2d'); g.imageSmoothingEnabled = false;
  for (let i = 0; i < SPOTS.length; i++) { reset(); state = 'play'; keys.left = keys.right = keys.jump = keys.fire = false; standAt(SPOTS[i][0], SPOTS[i][1]); for (let k = 0; k < 90; k++) update(1 / 60); grace = 99; draw(); draw(); g.drawImage(ctx.canvas, (i % 2) * 320, Math.floor(i / 2) * 180, 320, 180); }
  reset(); return S;
})()`);
window.cellDiff = (A, B) => { const out = []; for (let i = 0; i < 8; i++) { const x = (i % 2) * 320, y = Math.floor(i / 2) * 180;
  const a = A.getContext('2d').getImageData(x, y, 320, 180).data, b = B.getContext('2d').getImageData(x, y, 320, 180).data; let n = 0;
  for (let k = 0; k < a.length; k += 4) if (a[k] !== b[k] || a[k + 1] !== b[k + 1] || a[k + 2] !== b[k + 2]) n++; out.push(n); } return out; };
