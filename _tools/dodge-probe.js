// Dodge-window probe (round 4, S1). Eval in a fresh game page (or iframe window).
// For each soldier col, for gap g (null = single shot), for D = 0..140 step 5:
// the hero stands 150 px off on the side the soldier can see, and starts a
// full jump (jump held 40 frames) when the first shot is D px from his centre
// (horizontally). Records whether any shot hit him. The second shot is fired
// by the probe itself, g after the first, on the first's bearing, so any gap
// can be tried in one page; the soldier's own burst is switched off.
window.DodgeProbe = (cols, gaps, opt = {}) => {
  const realFire = fireAt, realUnwind = unwind;
  const out = {};
  const hold = opt.hold || 40, off = opt.off || 150;
  try {
    for (const col of cols) for (const g of gaps) {
      const row = [];
      for (let D = 0; D <= 140; D += 5) {
        reset(); keys.left = keys.right = keys.jump = keys.fire = false; enemies.forEach(e => e.alive = false); grace = 0; Fx.clear();
        const e = enemies.find(x => x.kind === 't' && Math.floor(x.x / TILE) === col) || enemies.filter(x => x.kind === 't').sort((a, b) => Math.abs(a.x / TILE - col) - Math.abs(b.x / TILE - col))[0];
        e.alive = true; e.cool = 0; e.hp = 9; if (!opt.real) e.burst = false;
        player.y = e.y + e.h - player.h; player.vx = player.vy = 0; player.invuln = 0; player.wind = 100;
        player.x = e.x - off; if (!clearShot(cx(e), cy(e), cx(player), cy(player))) player.x = e.x + off;
        cam.x = Math.max(0, player.x - 200);
        let hits = 0, first = null, t = 0, jumpT = -1, second = null, aim = null;
        // eslint-disable-next-line no-global-assign
        fireAt = function (en, dx, dy, sp) { const r = realFire.call(this, en, dx, dy, sp); if (en === e && !first) { first = ebullets[ebullets.length - 1]; aim = { dx, dy, sp }; second = g == null ? null : t + g; } return r; };
        // eslint-disable-next-line no-global-assign
        unwind = function (...a) { hits++; return realUnwind.apply(this, a); };
        for (let i = 0; i < 150; i++) {
          keys.jump = jumpT >= 0 && i - jumpT < hold;
          player.wind = 100;
          update(1 / 60); t += 1 / 60;
          if (second != null && t >= second && e.alive) { second = null; fireAt(e, aim.dx, aim.dy + (opt.low || 0), aim.sp); }
          if (first && jumpT < 0 && Math.abs(first.x + 2.5 - cx(player)) <= D) jumpT = i;
          if (first && t > 1.4) break;
        }
        keys.jump = false;
        row.push(hits ? 'x' : '.');
      }
      out[col + (g == null ? ' single' : ' gap ' + g)] = row.join('');
    }
  } finally {
    // eslint-disable-next-line no-global-assign
    fireAt = realFire;
    // eslint-disable-next-line no-global-assign
    unwind = realUnwind;
    keys.jump = false; reset();
  }
  return out;
};
