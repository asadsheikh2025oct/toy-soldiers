// Round 10b, band A1: every toy within 30 cols of the bag (146) or the
// slipper (243), at its start and both patrol ends, measured with
// test-room's own `mass` (its source, up to `const worst`), worst of two
// cameras. Runs in whichever page (or frame) evaluates it.
window.ARTSWEEP = async (base = '/') => {
  const src = await (await fetch(base + 'test-room.js?' + Date.now())).text();
  const head = src.slice(src.indexOf('function runRoomTestsAsWas() {') + 'function runRoomTestsAsWas() {'.length, src.indexOf('  const worst = '));
  const body = head + `
  const shotAt = (i, x, camX) => {
    reset(); Fx.clear(); grace = 99;
    enemies.forEach(e => { e.alive = false; }); pickups.forEach(p => { p.taken = true; });
    player.invuln = 0; player.x = -9999; cam.x = camX; cam.y = 0; cam.look = 0;
    draw(); draw();
    const y = enemies[i].y, ox = Math.round(x - cam.x) - 20, oy = Math.round(y - cam.y) - 24;
    const bg = ctx.getImageData(ox, oy, RW, RH).data;
    enemies[i].alive = true; enemies[i].x = x; draw();
    return mass(bg, ctx.getImageData(ox, oy, RW, RH).data, RW, RH);
  };
  const rows = [];
  const keep = settings.drain; settings.drain = false;
  try {
    reset();
    const list = enemies.map((e, i) => ({ i, kind: e.kind, x: e.x, min: e.min, max: e.max, y: e.y }));
    for (const e of list) {
      const col = e.x / TILE; if (!((col >= 116 && col <= 176) || (col >= 213 && col <= 273))) continue;
      if (e.y + 20 < 0) continue;   // up on the desk: not in front of either
      const xs = e.kind === 's' ? [e.x] : [e.x, e.min, e.max];
      for (const x of xs) {
        const c1 = Math.max(0, Math.min(WORLD_W - W, x - 200)), c2 = c1 >= 128 ? c1 - 128 : c1 + 128;
        let best = null; for (const cx of [c1, c2]) { const m = shotAt(e.i, x, cx); if (!best || m.share < best.share) best = m; }
        rows.push({ who: NAMES[e.kind] + '@' + Math.round(e.x / TILE), at: Math.round(x / TILE), share: +(best.share * 100).toFixed(1), drawn: best.drawn });
      }
    }
  } finally { settings.drain = keep; reset(); Sfx.muted = wasMuted; }
  return rows;`;
  return Function(body)();
};
'artsweep ok';
