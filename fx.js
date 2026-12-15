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
  let sh = { t: 0, dur: 1, amp: 0, dx: 0, dy: 1 };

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

  // Boots hitting boards. The opposite physics to a toy coming apart: fast
  // sideways, almost no lift, and it settles. Borrowing dust() for this
  // gave a 19x6 wisp that ROSE - a puff of steam where a landing wanted
  // displaced dust hugging the floor.
  function scuff(x, y, n, col, power = 1) {
    for (let i = 0; i < n; i++) {
      const out = i % 2 ? 1 : -1;
      piece({ x: x + out * rnd(1, 4), y: y + rnd(-1, 1),
              vx: out * rnd(55, 120) * power, vy: rnd(-16, -2) * power,
              g: 190, drag: 2.6, w: rnd(0, 1) < 0.4 ? 3 : 2, h: rnd(0, 1) < 0.3 ? 2 : 1,
              col, life: rnd(0.22, 0.42), fade: 0.6 });
    }
  }

  // Tin shards: the body itself, in pieces. Heavy, spinning, and they land.
  // `box` is the toy the pieces are coming off. Given one, each piece starts
  // on its rim travelling outward instead of at its centre, which is what
  // leaves the body visible during hit-stop: round 1 hid the debris behind
  // the body and round 3 hid the body behind the debris, two thirds of it,
  // on the three frames the freeze exists to show.
  function shards(x, y, n, cols, power = 1, box = null) {
    for (let i = 0; i < n; i++) {
      const a = rnd(-Math.PI * 0.95, -Math.PI * 0.05);
      let sx = x + rnd(-2, 2), sy = y + rnd(-4, 4);
      if (box) {
        const ca = Math.cos(a), sa = Math.sin(a);
        const k = Math.min(box.w / 2 / (Math.abs(ca) || 1e-6),
                           box.h / 2 / (Math.abs(sa) || 1e-6));
        sx = x + ca * k; sy = y + sa * k;
      }
      // 140-330 cleared the body and then kept going: the burst spread
      // over 325px and read as thin. Slower, with drag, lands it near its
      // own feet and doubles the apparent density for the same count.
      const sp = rnd(95, 210) * power;
      piece({ x: sx, y: sy, drag: 0.9,
              vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
              w: rnd(0, 1) < 0.4 ? 3 : 2, h: rnd(0, 1) < 0.45 ? 2 : 1,
              col: cols[(Math.random() * cols.length) | 0],
              life: rnd(0.75, 1.3), spin: rnd(-14, 14), land: true, fade: 0.35 });
    }
  }

  // The one cog and the one spring. Deliberately singular: a toy that sheds
  // twelve cogs is a bag of cogs, and a toy that sheds one was a mechanism.
  // A winder, tumbling. The hero wears one of these on his back, and until
  // now no enemy had one anywhere - alive or dead. The only thing in a death
  // that said CLOCKWORK was a nine-pixel cog, and five of the ten toys on
  // this level shed nothing else at all: half the deaths in the game were a
  // puff of dust, some tin, and nine pixels of mechanism.
  function key(x, y, dir, col) {
    piece({ x, y, vx: rnd(55, 125) * dir, vy: rnd(-215, -140),
            w: 2, col, life: rnd(0.9, 1.4), spin: rnd(7, 13) * -dir,
            shape: 'key', land: true, fade: 0.35 });
  }

  function cog(x, y, dir, col) {
    piece({ x, y, vx: rnd(40, 110) * dir, vy: rnd(-200, -130),
            w: 3, col, life: rnd(0.9, 1.4), spin: rnd(9, 16) * dir,
            shape: 'cog', land: true, fade: 0.35 });
  }
  function spring(x, y, dir, col) {
    piece({ x, y, vx: rnd(60, 150) * dir, vy: rnd(-230, -160),
            w: 5, h: 3, col, life: rnd(0.8, 1.2), spin: rnd(-20, 20),
            shape: 'spring', land: true, bounces: 2, fade: 0.35 });
  }

  // A bullet biting into something: a few bright pixels thrown back along the
  // line it came in on, gone in a sixth of a second.
  function spark(x, y, nx, ny, col = '#ffe9a8', n = 9) {
    for (let i = 0; i < n; i++) {
      const sp = rnd(60, 180);
      // Jittered by a pixel. Spawned at one point, every one of them paints
      // the same pixel on the frame that matters most - the first one.
      //
      // Five 1x1 pieces lasting a tenth of a second made the thing that
      // happens most often in this game the faintest thing in it, and three
      // reviews running said so. Nine, a third longer, and one of them twice
      // the size, so the strike has a centre.
      piece({ x: x + rnd(-1, 1), y: y + rnd(-1, 1),
              vx: (-nx + rnd(-0.6, 0.6)) * sp, vy: (-ny + rnd(-0.6, 0.6)) * sp,
              g: 300, w: i === 0 ? 2 : 1, col, life: rnd(0.10, 0.22) });
    }
  }

  // The muzzle: a dim, wide ring for one frame longer than a bright core
  // inside it. One cross on its own is a dropped pixel wearing a hat - the
  // two together have an edge that moves, which is what a flash is.
  function flash(x, y, dx, dy, col = '#ffe9a8', dim = '#e09a4a') {
    // The ring outlives the core and opens as it goes; the core has corners
    // the ring does not cover. Before this they were both a fixed 9x7 for
    // four frames, and the core's pixels were a strict subset of the ring's,
    // so the only thing that changed on screen was the colour of a few
    // interior pixels. A flash is an edge that moves.
    piece({ x, y, vx: dx * 20, vy: dy * 20, g: 0, w: 3, h: 3,
            col: dim, life: 0.08, shape: 'glow', fade: 1 });
    piece({ x, y, vx: dx * 26, vy: dy * 26, g: 0, w: 3, h: 3,
            col, life: 0.035, shape: 'flash', fade: 1 });
  }

  // THE HIT FLASH (excitement round 2): a hit that does not kill. A white
  // cross opening from the strike for three frames, over a dimmer warm ring
  // a frame longer - the muzzle flash's two-part shape, in white, so it is
  // told from a shot leaving a barrel by its colour and from a kill by its
  // size: nothing comes off the toy.
  function hitFlash(x, y) {
    piece({ x: x - 1, y, g: 0, w: 3, h: 3, col: '#f2d9a0', life: 0.07, shape: 'glow', fade: 1 });
    piece({ x: x - 1, y, g: 0, w: 3, h: 3, col: '#ffffff', life: 0.05, shape: 'flash', fade: 1 });
  }

  // THE PICKUP SPARKLE (excitement round 2, REVIEW-L1-EXCITEMENT F4): a key
  // taken throws eight brass glints out from where it lay, slow and floating,
  // gone in under half a second. 1-2 px each: a glint, never a bullet's size.
  function sparkle(x, y, cols = ['#ffd36e', '#f2e2a8', '#c8a85c']) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + rnd(-0.25, 0.25), sp = rnd(30, 70);
      piece({ x: x + Math.cos(a) * 3, y: y + Math.sin(a) * 3, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20,
              g: -10, drag: 3, w: i % 3 === 0 ? 2 : 1, col: cols[i % cols.length], life: rnd(0.3, 0.45), fade: 0.6 });
    }
  }

  // Run the pieces spawned since the mark forward a few frames, so a burst
  // held by hit-stop is ALREADY out when the freeze starts. Without it the
  // three most valuable frames in the phase show a 8x9 huddle of debris
  // behind a white rectangle - the freeze hiding the thing it exists for.
  function preroll(from, frames, dt = 1 / 60) {
    for (let f = 0; f < frames; f++) {
      for (let i = from; i < ps.length; i++) {
        const p = ps[i];
        if (p.drag) { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; }
        p.vy += p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.ang += p.spin * dt;
      }
    }
  }

  // ------------------------------------------------------------ driving ----
  function update(dt) {
    if (sh.born) sh.born = false;
    else if (sh.t > 0) sh.t -= dt;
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
      } else if (p.shape === 'key') {
        // A stem with a bow on the end, end over end - and a hole punched
        // through the bow. Eleven flat pixels of #c8a85c sat 7 units of
        // luminance from the rusty soldier's own #c9a98f in the same warm
        // family, so on five of the ten toys on this level the loudest idea
        // in the kill did not read at all. The hole gives it an edge that a
        // chip of tin does not have, which is a cheaper separation than any
        // colour available in this palette.
        const flat = Math.abs(Math.cos(p.ang)) < 0.5;
        if (flat) { ctx.fillRect(x, y, 6, 1); ctx.fillRect(x, y - 1, 3, 3); }
        else { ctx.fillRect(x, y, 1, 6); ctx.fillRect(x - 1, y, 3, 3); }
        ctx.fillStyle = '#3a3026';
        if (flat) ctx.fillRect(x + 1, y, 1, 1); else ctx.fillRect(x, y + 1, 1, 1);
      } else if (p.shape === 'spring') {
        // Three coils, flattening as it tumbles.
        const flat = Math.abs(Math.cos(p.ang)) < 0.5;
        for (let i = 0; i < 3; i++) {
          if (flat) ctx.fillRect(x + i * 2, y, 1, 2);
          else ctx.fillRect(x, y + i * 2, 2, 1);
        }
      } else if (p.shape === 'flash') {
        // A tight core with four loose corners. The corners are the part the
        // ring never covers, so the two shapes read as two things.
        ctx.fillRect(x, y - 1, 3, 3);
        ctx.fillRect(x - 2, y - 2, 1, 1); ctx.fillRect(x + 4, y - 2, 1, 1);
        ctx.fillRect(x - 2, y + 2, 1, 1); ctx.fillRect(x + 4, y + 2, 1, 1);
      } else if (p.shape === 'glow') {
        // Opens from a 3x3 to a 9x9 cross across its life.
        const r = 1 + R((1 - t) * 3);
        ctx.fillRect(x + 1 - r, y, r * 2 + 1, 1);
        ctx.fillRect(x + 1, y - r, 1, r * 2 + 1);
        ctx.fillRect(x, y - 1, 3, 3);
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
    // The shake is presentation; it keeps going through a freeze.
    if (sh.born) sh.born = false;
    else if (sh.t > 0) sh.t -= dt;
    return true;
  }

  // Shake with an amplitude AND a direction. A kill and a face full of tin
  // need to feel different, and "shake > 0" could only ever say yes.
  //
  // dur takes the longer of the two, not the new one: a bigger, shorter
  // shake arriving over a longer one left t > dur, and offset() computed
  // amp * (t/dur) - 5px asked for, 28px delivered. It could not fire with
  // today's five call sites, whose amplitudes and durations happen to be
  // ordered together, and it would fire the day anybody adds a short punchy
  // one, which is exactly what a phase 3 character tell is.
  function shake(amp, secs, dx = 0, dy = 1) {
    const d = Math.hypot(dx, dy) || 1;
    // What the screen is doing at this instant, not what it was asked for.
    // Round 3 kept the larger amplitude but reset dur, so every new call put
    // the envelope back to 1: a landing arriving under a kill restarted the
    // kill at full strength on the landing's axis. The axis was thrown away
    // in the one case it exists for, which is the same fault round 2 had,
    // inverted.
    const live = sh.t > 0 ? sh.amp * (sh.t / sh.dur) : 0;
    if (amp >= live) {
      // A blow bigger than the ring it lands in takes over outright.
      sh = { t: secs, dur: secs, amp, dx: dx / d, dy: dy / d, born: true };
    } else {
      // A smaller one cannot restart it. It turns it, and nothing else:
      // a landing during a kill should not re-strike the kill.
      sh = { t: sh.t, dur: sh.dur, amp: sh.amp, dx: dx / d, dy: dy / d, born: sh.born };
    }
  }

  // A DAMPED OSCILLATION ALONG ONE AXIS, in whole pixels.
  //
  // It used to be R(rnd(-k, k)) on each axis independently, every frame:
  // white noise. Half of all consecutive frames flipped sign, a sampled
  // kill went -3 +3 -1 -2 -1 +1, and on pixel art at 3x a screen that jumps
  // six pixels between frames reads as the display malfunctioning rather
  // than as something being hit. Noise also wasted the amplitude: every
  // shake below about 1.5px spent most of its frames rounding to zero, so
  // the small ones were not subtle, they were absent.
  //
  // OMEGA is 11Hz, deliberately NOT a divisor of the frame rate. At 15Hz
  // the phase advanced exactly a quarter turn a frame and the sine was
  // sampled at 0, 1, 0, -1 for ever - half of every shake in the game sat
  // at dead centre. 11Hz steps 66 degrees, so the samples walk round the
  // circle and the screen is somewhere other than home on nearly every
  // frame it is shaking.
  const OMEGA = Math.PI * 2 * 11;
  function offset() {
    if (sh.t <= 0) return { x: 0, y: 0 };
    // Two faults, one formula, and it took three rounds to get both at once.
    //
    // A SINE starts at zero, so the peak of its first half-cycle fell between
    // two frames: every shake in the game delivered a pixel less than it
    // asked for, a 3px kill moving the screen 2. Round 4 fixed that with a
    // monotonic ramp - and a ramp never changes sign, so what the eye
    // actually integrates, the CHANGE in the offset, went to one pixel a
    // frame in a single direction. Standing still that is three pixels
    // dealt out over 150ms, slower than the camera's own ease; running, the
    // camera is already moving 5-6px a frame and the shake modulated it by
    // one, the way it was already going. There was no frame in a running
    // kill on which the screen did anything it was not going to do anyway.
    // The amplitude was right and the movement was gone.
    //
    // COSINE starts at 1. The first drawn frame is the full amplitude, and
    // it still crosses zero: steps of up to three pixels that change sign,
    // which is legible against a running scroll in a way that one pixel in
    // the same direction never is.
    const k = sh.amp * (sh.t / sh.dur) * Math.cos((sh.dur - sh.t) * OMEGA);
    return { x: R(sh.dx * k), y: R(sh.dy * k) };
  }

  function clear() { ps = []; hold = 0; sh = { t: 0, dur: 1, amp: 0, dx: 0, dy: 1, born: false }; }

  return {
    dust, scuff, shards, cog, key, spring, spark, flash, piece, preroll, hitFlash, sparkle,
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
