// Round 10c helpers (local only): the bag and the flip-flop, old (ex-r10b, served on 8141) against new.
window.post = (name, c) => fetch('http://127.0.0.1:8099/?name=' + name, { method: 'POST', body: c.toDataURL('image/png') }).then(r => r.text());
window.loadRooms = async () => {
  const get = async p => Function((await (await fetch(p + '?' + Date.now())).text()) + '\n;return Room;')();
  draw(); const play = roomLayers && roomLayers.marks ? roomLayers.marks.filter(m => m.layer === 'play').map(m => ({ x0: m.x0, x1: m.x1, what: m.what })) : [];
  const args = { W, H, worldW: WORLD_W, floorY: GROUND_ROW * TILE, TILE, play };
  window.LO = (await get('http://127.0.0.1:8141/room.js')).build(args); window.LN = (await get('/room.js')).build(args);
  return [LO.layers.length, LN.layers.length];
};
window.crop = (L, layer, col, w, h, sc) => {
  const at = (c, f) => Math.round((c * TILE - W / 2) * f + W / 2);
  const c = document.createElement('canvas'); c.width = w * sc; c.height = h * sc; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const fy = GROUND_ROW * TILE;
  for (const ly of L.layers) { if (ly.name !== 'wall' && ly.name !== layer && !(layer === 'things' && ly.name === 'furniture')) continue;
    g.drawImage(ly.canvas, at(col, ly.f) - w / 2, fy - h, w, h, 0, 0, w * sc, h * sc); }
  return c;
};
window.stack = (a, b) => { const c = document.createElement('canvas'); c.width = Math.max(a.width, b.width); c.height = a.height + b.height + 6; const g = c.getContext('2d');
  g.fillStyle = '#888'; g.fillRect(0, 0, c.width, c.height); g.drawImage(a, 0, 0); g.drawImage(b, 0, a.height + 6); return c; };
window.pair = (layer, col, w, h, sc) => stack(crop(LO, layer, col, w, h, sc), crop(LN, layer, col, w, h, sc));
// In play: the real frame, the camera centred on `col`, with roomLayers swapped; Math.random seeded.
window.frameAt = (L, col, cropW, cropH, sc) => {
  let a = 7; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  reset(); state = 'play'; enemies.forEach(e => e.alive = false); keys.left = keys.right = keys.jump = keys.fire = false;
  player.x = col * TILE; for (let r = 0; r < ROWS; r++) { const ch = tileAt(col, r); if (solidTile(ch)) { player.y = r * TILE - player.h; break; } }
  for (let k = 0; k < 90; k++) update(1 / 60); grace = 99;
  const keep = roomLayers; roomLayers = L; draw(); draw(); roomLayers = keep;
  const c = document.createElement('canvas'); c.width = cropW * sc; c.height = cropH * sc; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const sx = ctx.canvas.width / W;
  g.drawImage(ctx.canvas, 0, (H - cropH) * sx, W * sx, cropH * sx, 0, 0, cropW * sc, cropH * sc); return c;
};
window.ingame = (col, h, sc) => { const a = frameAt(LO, col, W, h, sc), b = frameAt(LN, col, W, h, sc); reset(); return stack(a, b); };
'r10c ok';
// A window of the real frame (canvas px of the 640x360 game), scaled up.
window.frameRect = (L, col, rx, ry, rw, rh, sc) => {
  frameAt(L, col, W, H, 1);
  const keep = roomLayers; roomLayers = L; draw(); draw(); roomLayers = keep;
  const c = document.createElement('canvas'); c.width = rw * sc; c.height = rh * sc; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const k = ctx.canvas.width / W; g.drawImage(ctx.canvas, rx * k, ry * k, rw * k, rh * k, 0, 0, rw * sc, rh * sc); return c;
};
window.ingameRect = (col, rx, ry, rw, rh, sc) => { const a = frameRect(LO, col, rx, ry, rw, rh, sc), b = frameRect(LN, col, rx, ry, rw, rh, sc); reset(); return stack(a, b); };
window.show = (...cs) => { document.getElementById('ov')?.remove(); const d = document.createElement('div'); d.id = 'ov'; d.style.cssText = 'position:fixed;inset:0;background:#222;z-index:999;display:flex;flex-direction:column;gap:8px';
  for (const c of cs) { c.style.maxWidth = '100vw'; c.style.imageRendering = 'pixelated'; d.appendChild(c); } document.body.appendChild(d); };
