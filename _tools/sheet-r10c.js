// Seeded contact sheet (round 10b's spots plus the bag and flip-flop), as PNG data, local only.
window.sheetData = seed => {
  let a = seed >>> 0; const keepR = Math.random; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const SPOTS = [[8, 0], [45, 0], [80, 0], [110, 0], [184, -6], [206, -20], [121, 0], [305, 0], [146, 0], [236, 0]];
  const standAt = (col, fromRow) => { for (let r = fromRow; r < ROWS; r++) { const ch = tileAt(col, r); if (solidTile(ch) || shelfTile(ch)) { player.x = col * TILE + 1; player.y = r * TILE - player.h; player.vy = 0; return true; } } return false; };
  const S = document.createElement('canvas'); S.width = 640; S.height = 900; const g = S.getContext('2d'); g.imageSmoothingEnabled = false;
  for (let i = 0; i < SPOTS.length; i++) { reset(); state = 'play'; keys.left = keys.right = keys.jump = keys.fire = false; standAt(SPOTS[i][0], SPOTS[i][1]); for (let k = 0; k < 90; k++) update(1 / 60); grace = 99; draw(); draw(); g.drawImage(ctx.canvas, (i % 2) * 320, Math.floor(i / 2) * 180, 320, 180); }
  reset(); Math.random = keepR; return S;
};
window.cells = S => { const out = []; for (let i = 0; i < 10; i++) { const x = (i % 2) * 320, y = Math.floor(i / 2) * 180; out.push(Array.from(S.getContext('2d').getImageData(x, y, 320, 180).data)); } return out; };
'sheet ok';
