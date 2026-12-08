// fx.js - the feel layer.
//
// Phase 2 is "juice": the things that happen around an event rather than the
// event itself. A bullet already took a toy's last hit point long before this
// file existed; what was missing was the half second afterwards where the toy
// comes apart and the screen admits that something happened.
//
// Written the way pose.js was written - knowing nothing about this game.  It
// takes positions, colours and velocities, and it draws small rectangles. The
// soldier, the toys, the level and the camera are all somebody else's problem,
// because phase 3 adds nine more characters and every one of them will break.
//
// THREE RULES THIS FILE KEEPS
//
// 1. Everything lands on a whole pixel. The game is a 640x360 canvas scaled up
//    with image-rendering: pixelated, so a particle drawn at x = 11.4 is drawn
//    across two device pixels at 3x and reads as a smudge next to a character
//    whose every pixel is square. Phase 1 settled that look; an effects layer
//    is not the place to quietly give it up.
// 2. The count is capped. A particle system with no ceiling is a frame-rate
//    cliff waiting for the first busy moment. (GrassHopper lesson: per-frame
//    canvas work cost 5ms a frame, and that was without debris.)
// 3. Nothing here touches the simulation. Hit-stop is a decision about when to
//    CALL update, taken by the caller, not a pause inside it - so the game's
//    own tests, which drive update(1/60) by hand and count frames, cannot tell
//    this file was ever added.
const Fx = (() => {
  'use strict';

  const MAX = 260;                 // see rule 2
  const R = Math.round;
  const rnd = (a, b) => a + Math.random() * (b - a);

  let ps = [];
  let hold = 0;                    // hit-stop remaining, in seconds
  let sh = { t: 0, dur: 1, amp: 0 };

  // The level is injected rather than imported: give it a function that says
  // whether a world pixel is solid and debris will land on the floorboards
  // instead of falling through them. Leave it unset and debris simply falls,
  // which is what a showcase page wants.
  let solid = null;

  function add(p) {
    // Oldest first, so a burst never erases itself mid-burst.
    if (ps.length >= MAX) ps.shift();
    ps.push(p);
    return p;
  }

  // ------------------------------------------------------------ pieces ----
  // One record type. A cog is a 3x3 with its corners knocked off and a spring
  // is three pixels in a line that tumbles; both are rectangles underneath,
  // because a shape you can only draw one way is a shape the next character
  // cannot borrow.
  function piece(o) {
    return add({
      x: o.x, y: o.y,
      vx: o.vx || 0, vy: o.vy || 0,
      g: o.g == null ? 820 : o.g,
      drag: o.drag || 0,
      w: o.w || 1, h: o.h || o.w || 1,
      col: o.col,
      life: o.life, max: o.life,
      shape: o.shape || 'rect',
      spin: o.spin || 0, ang: o.ang || 0,
      grow: o.grow || 0,
      land: !!o.land, bounces: o.bounces == null ? 1 : o.bounces,
      fade: o.fade == null ? 1 : o.fade,     // fraction of life spent fading
    });
  }

  // ----------------------------------------------------------- spawners ----
  // A puff of tin dust: rises, spreads, fades. Used for a toy coming apart and
  // for boots hitting the boards.
  function dust(x, y, n, col, power = 1) {
    for (let i = 0; i < n; i++) {
      piece({ x: x + rnd(-3, 3), y: y + rnd(-2, 2),
              vx: rnd(-48, 48) * power, vy: rnd(-46, -10) * power,
              g: 55, drag: 2.1, w: rnd(0, 1) < 0.45 ? 2 : 3,
              h: 2, col, life: rnd(0.3, 0.55), grow: 1, fade: 0.75 });
    }
  }

  // Tin shards: the body itself, in pieces. Heavy, spinning, and they land.
  function shards(x, y, n, cols, power = 1) {
    for (let i = 0; i < n; i++) {
      const a = rnd(-Math.PI * 0.92, -Math.PI * 0.08);
      const sp = rnd(140, 330) * power;
      piece({ x: x + rnd(-2, 2), y: y + rnd(-4, 4),
              vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
              w: rnd(0, 1) < 0.4 ? 3 : 2, h: rnd(0, 1) < 0.45 ? 2 : 1,
              col: cols[(Math.random() * cols.length) | 0],
              life: rnd(0.75, 1.3), spin: rnd(-14, 14), land: true });
    }
  }

  // The one cog and the one spring. Deliberately singular: a toy that sheds
  // twelve cogs is a bag of cogs, and a toy that sheds one was a mechanism.
  function cog(x, y, dir, col) {
    piece({ x, y, vx: rnd(40, 110) * dir, vy: rnd(-200, -130),
            w: 3, col, life: rnd(0.9, 1.4), spin: rnd(9, 16) * dir,
            shape: 'cog', land: true });
  }
  function spring(x, y, dir, col) {
    piece({ x, y, vx: rnd(60, 150) * dir, vy: rnd(-230, -160),
            w: 5, h: 3, col, life: rnd(0.8, 1.2), spin: rnd(-20, 20),
            shape: 'spring', land: true, bounces: 2 });
  }

  // A bullet biting into something: a few bright pixels thrown back along the
  // line it came in on, gone in a sixth of a second.
  function spark(x, y, nx, ny, col = '#ffe9a8', n = 5) {
    for (let i = 0; i < n; i++) {
      const sp = rnd(60, 180);
      piece({ x, y, vx: (-nx + rnd(-0.6, 0.6)) * sp, vy: (-ny + rnd(-0.6, 0.6)) * sp,
              g: 300, w: 1, col, life: rnd(0.07, 0.17) });
    }
  }

  // The muzzle. Three frames of light, no velocity, drawn as a cross so it
  // reads as a flash rather than as a dropped pixel.
  function flash(x, y, dx, dy, col = '#ffe9a8') {
    piece({ x, y, vx: dx * 26, vy: dy * 26, g: 0, w: 3, h: 3,
            col, life: 0.05, shape: 'flash', fade: 1 });
  }

  // ------------------------------------------------------------ driving ----
  function update(dt) {
    if (sh.t > 0) sh.t -= dt;
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      p.life -= dt;
      if (p.life <= 0) { ps.splice(i, 1); continue; }
      if (p.drag) { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; }
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.ang += p.spin * dt;
      if (p.land && solid && p.vy > 0 && solid(p.x, p.y + p.h)) {
        // Walk back up out of the solid, a pixel at a time, rather than
        // snapping to a tile grid - this file does not know there is one.
        // A shard buried a pixel inside a floorboard shows only its top row
        // and reads as a drawing mistake.
        for (let n = 0; n < 24 && solid(p.x, p.y + p.h); n++) p.y--;
        if (p.bounces > 0) { p.bounces--; p.vy = -p.vy * 0.34; p.vx *= 0.55; p.spin *= 0.5; }
        else { p.vy = 0; p.vx = 0; p.g = 0; p.spin = 0; }
      }
    }
  }

  function draw(ctx) {
    for (const p of ps) {
      const t = p.life / p.max;
      ctx.globalAlpha = p.fade >= 1 ? 1 : Math.min(1, t / p.fade);
      ctx.fillStyle = p.col;
      const gw = p.w + (p.grow ? R((1 - t) * 2) : 0);
      const x = R(p.x), y = R(p.y);
      if (p.shape === 'cog') {
        ctx.fillRect(x, y, 3, 3);
        // Four teeth, turning. Three pixels is not enough to rotate, so the
        // teeth move around the hub instead and the eye reads it as spin.
        const q = ((R(p.ang) % 4) + 4) % 4;
        const t4 = [[1, -1], [3, 1], [1, 3], [-1, 1]];
        ctx.fillRect(x + t4[q][0], y + t4[q][1], 1, 1);
        ctx.fillRect(x + t4[(q + 2) % 4][0], y + t4[(q + 2) % 4][1], 1, 1);
      } else if (p.shape === 'spring') {
        // Three coils, flattening as it tumbles.
        const flat = Math.abs(Math.cos(p.ang)) < 0.5;
        for (let i = 0; i < 3; i++) {
          if (flat) ctx.fillRect(x + i * 2, y, 1, 2);
          else ctx.fillRect(x, y + i * 2, 2, 1);
        }
      } else if (p.shape === 'flash') {
        ctx.fillRect(x - 1, y, 5, 1);
        ctx.fillRect(x, y - 1, 3, 3);
        ctx.fillRect(x + 1, y - 2, 1, 5);
      } else {
        ctx.fillRect(x, y, gw, p.h);
      }
    }
    ctx.globalAlpha = 1;
  }

  // -------------------------------------------------------- hit and hold ----
  // Hit-stop. The caller asks whether time is held and skips its update if so,
  // which is the whole mechanism: three frames where nothing moves and the
  // thing you just killed is still on the screen in one piece.
  function holdFor(s) { hold = Math.max(hold, s); }
  function held(dt) {
    // Not `hold <= 0`. 0.05 minus three sixtieths is 1.7e-17 in binary
    // floating point, which is greater than zero, so a hold asked for in
    // whole frames ran one frame long - and hit-stop is tuned in frames.
    if (hold <= 1e-9) { hold = 0; return false; }
    hold -= dt;
    if (sh.t > 0) sh.t -= dt;          // the shake is presentation; it keeps going
    return true;
  }

  // Shake with an amplitude, not a flag. A kill and a face full of tin need to
  // feel different, and "shake > 0" could only ever say yes.
  function shake(amp, secs) {
    if (amp <= sh.amp && sh.t > 0) { sh.t = Math.max(sh.t, secs); return; }
    sh = { t: Math.max(sh.t, secs), dur: secs, amp };
  }
  // Whole pixels only, and decaying - a shake that stops dead reads as a
  // glitch, and a fractional one smears every pixel on the screen at 3x.
  function offset() {
    if (sh.t <= 0) return { x: 0, y: 0 };
    const k = sh.amp * (sh.t / sh.dur);
    return { x: R(rnd(-k, k)), y: R(rnd(-k, k)) };
  }

  function clear() { ps = []; hold = 0; sh = { t: 0, dur: 1, amp: 0 }; }

  return {
    dust, shards, cog, spring, spark, flash, piece,
    update, draw, clear, held, offset, shake,
    hold: holdFor,
    get count() { return ps.length; },
    // For the tests. A copy of the array, not the array: a suite that can
    // reach in and move a particle is a suite that can pass by moving it.
    get list() { return ps.slice(); },
    get holding() { return hold; },
    get shaking() { return sh.t > 0 ? sh.amp * (sh.t / sh.dur) : 0; },
    set solid(fn) { solid = fn; },
    get solid() { return solid; },
    MAX,
  };
})();
