// ============================================================================
//  pose.js - the pose system.
//
//  A character is described once as a set of named POSES. Every pose is
//  painted ONCE into an offscreen atlas when the page loads, and from then on
//  a frame costs a single drawImage. Nothing is ever drawn with canvas calls
//  per frame. (GrassHopper lesson: per-frame canvas work cost 5ms a frame.)
//
//  Nine more characters follow this one, so everything generic lives here and
//  only the palette, the poses and the paint function live in the character
//  file next to it.
//
//    Paint   pixel-art primitives, light from the top-front
//    Sheet   bakes {poses, paint} into an atlas; blit() puts one on a canvas
//    Anim    plays named clips of poses with per-frame hold times, and can
//            chain one into another in either direction
//    reach   two bones to a target, the root travelling if it cannot be met
//
//  No dependencies. Loaded as a plain script; exposes one global, `Pose`.
// ============================================================================

const Pose = (() => {
  'use strict';

  const mk = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  };
  const R = Math.round;

  // ------------------------------------------------------------- ramps ----
  // Every material is five steps of one colour, darkest first. Keeping the
  // shape of a ramp fixed is what makes two characters look like they were
  // drawn by the same hand.
  //
  // The light comes from the top and from the FRONT - above and ahead of the
  // character, who is always painted facing right. Top-left is the usual
  // pixel-art convention, but it puts a character's face and chest in shadow
  // and lights the back of his head, and the face is the thing that has to
  // read. Lighting the front also means the wind-up key, which lives between
  // his shoulder blades, sits in shade where it belongs instead of competing
  // with him. The light mirrors with him, so it is always on his face.
  // A material is still AUTHORED as five colours. Two more are mixed in
  // between - mid, halfway from shade to body, and sheen, halfway from body
  // to light - so a surface wide enough to show it can fall off in four
  // bands instead of two. Derived rather than picked: five hand-chosen
  // colours per material times ten materials is a palette nobody can keep
  // in their head, and the midpoint is the one value that cannot be wrong.
  const mix = (a, b) => {
    const p = hexRGB(a), q = hexRGB(b);
    return '#' + [0, 1, 2].map(i => R((p[i] + q[i]) / 2).toString(16).padStart(2, '0')).join('');
  };
  const ramp = (dark, shade, body, light, lit) => ({
    dark, shade, mid: mix(shade, body), body, sheen: mix(body, light), light, lit,
  });

  // The same material seen on the far side of the body. TWO steps darker,
  // not one. One step put far(r).light exactly equal to r.body for every
  // material in the palette, so a far limb's highlight was painted in the
  // near limb's base colour and the depth cue cancelled itself wherever the
  // two touched - which is most of why the legs read as one block.
  const STEPS = ['dark', 'shade', 'mid', 'body', 'sheen', 'light', 'lit'];
  // Written out rather than computed as an index shift. The five authored
  // steps are no longer evenly spaced in the list, so a shift of three
  // would have sent light to mid where it used to go to shade, and the far
  // side of him would have got lighter without anyone deciding it should.
  const FAR = { dark: 'dark', shade: 'dark', mid: 'dark', body: 'dark',
                sheen: 'shade', light: 'shade', lit: 'body' };
  const far = r => {
    const o = {};
    STEPS.forEach(k => { o[k] = r[FAR[k]]; });
    return o;
  };
  // The rim steps to the next AUTHORED colour, skipping the mixed ones. A
  // rim that stepped to the midpoint would be half as strong as the one
  // three reviews measured and signed off.
  const RIM = { dark: 'shade', shade: 'body', mid: 'body', body: 'light',
                sheen: 'light', light: 'lit', lit: 'lit' };

  // --------------------------------------------------------------- IK ------
  // Two bones of FIXED length between a root and a target, which is the one
  // thing the old rig never promised. A pose used to give the knee and the
  // ankle as separate free offsets, and nothing checked that they still added
  // up to a leg: the same shin measured 5 px in one frame of the run and 1 px
  // two frames later. The eye is very good at bone length, and when it
  // changes the read is rubber rather than force.
  //
  // So a pose now says where the FOOT is and the solver places the knee.
  // `bend` is +1 or -1 and picks which way the joint buckles. If the target
  // is out of reach the limb simply straightens - it never stretches.
  const joint = (ax, ay, bx, by, l1, l2, bend) => {
    let dx = bx - ax, dy = by - ay;
    let d = Math.hypot(dx, dy);
    if (d < 1e-6) { dx = 0; dy = 1; d = 1e-6; }
    const c = Math.min(l1 + l2, Math.max(Math.abs(l1 - l2), d));
    const a = (c * c + l1 * l1 - l2 * l2) / (2 * c);
    const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const ux = dx / d, uy = dy / d;
    return {
      x: ax + ux * a - uy * h * bend,
      y: ay + uy * a + ux * h * bend,
      short: d > l1 + l2,            // the target was further than the limb reaches
    };
  };

  // joint() keeps the bones honest and leaves the TARGET where the pose put
  // it, so a pose that asks for too much gets a straight limb and a tip that
  // has come adrift from the bone. For a foot that is fine - move the foot.
  // For a hand it is not: the hand is pinned to a rifle grip, and moving it
  // lets go of the gun. A shoulder girdle solves this by travelling, which is
  // what yours does when you reach past your arm's length, so:
  //
  //   roll   the root slides toward the target, up to this many pixels
  //   then   the target is clamped onto what is left of the reach
  //
  // In that order, so the clamp only ever sees what the roll could not take.
  // rolled and clamped come back out because a rig that needs the clamp
  // is a rig to fix, and the test suite fails on a non-zero one.
  const reach = (ax, ay, bx, by, l1, l2, bend, roll = 0) => {
    const span = l1 + l2;
    let dx = bx - ax, dy = by - ay;
    let d = Math.hypot(dx, dy) || 1e-6;
    let rolled = 0, clamped = 0;
    if (d > span && roll > 0) {
      rolled = Math.min(roll, d - span);
      ax += dx / d * rolled; ay += dy / d * rolled;
      dx = bx - ax; dy = by - ay; d = Math.hypot(dx, dy) || 1e-6;
    }
    if (d > span) {
      clamped = d - span;
      bx = ax + dx / d * span; by = ay + dy / d * span;
    }
    return { ax, ay, bx, by, rolled, clamped,
             j: joint(ax, ay, bx, by, l1, l2, bend) };
  };

  // The rim light steps a pixel one place UP ITS OWN RAMP rather than lerping
  // toward a lamp colour. A flat lerp lifted the darkest materials hardest -
  // a matte boot gained 69 luma where enamel gained 14, so the darkest part of
  // him wore a light grey fringe - and it invented 35 colours that exist in no
  // ramp, 30% of the painted atlas. Stepping up the ramp gives the same
  // separation, dark things stop glowing, and the palette stays closed.
  const rimMap = (ramps, exclude = []) => {
    const m = {}, owner = {};
    for (const name of Object.keys(ramps)) {
      if (exclude.includes(name)) continue;
      const r = ramps[name];
      for (let i = 0; i < STEPS.length; i++) {
        const from = r[STEPS[i]], to = r[RIM[STEPS[i]]];
        const key = hexRGB(from).join(',');
        // Two ramps sharing a colour would make the rim step one pixel up
        // whichever ramp was declared LAST, silently, on a material that
        // belongs to the other one. The map cannot tell them apart, so the
        // palette has to keep them apart.
        if (owner[key] && owner[key] !== name) {
          throw new Error('pose.js: rimMap - ' + name + '.' + STEPS[i] + ' is ' + from +
            ', which ' + owner[key] + ' already declares. Two ramps cannot share a step.');
        }
        owner[key] = name;
        m[key] = hexRGB(to);
      }
    }
    return m;
  };

  // ------------------------------------------------------------- Paint ----
  // Draws in whole pixels on purpose. A sprite this size has no pixels to
  // waste on antialiasing, so every primitive rounds and nothing is rotated
  // by the canvas - angles are resolved to pixels here instead.
  // Paint has two families of primitive and NOTHING at the call site tells
  // them apart: plate, round and limb take a RAMP, everything else takes a
  // COLOUR STRING. Hand one the other and nothing threw. Assigning an object
  // or undefined to ctx.fillStyle is silently ignored by the canvas - the
  // PREVIOUS fillStyle stays in force - so the shape comes out in whatever
  // was painted just before it. Which is almost always a declared palette
  // colour, so the closed-palette test stays green and no check in this
  // repository can see the defect at all.
  //
  // It cost the soldier a brass head and a steel hand for the whole of the
  // ten-second death screen, through three passes and two reviews, from two
  // wrong calls out of ninety. Nine more paint functions are coming and they
  // will be written by someone who knows the rule and slips anyway. So the
  // slip is a load-time exception now, which is the cheapest moment there is
  // to find out.
  const needCol = (col, who) => {
    if (typeof col === 'string') return col;
    const ramp = col && typeof col === 'object' && typeof col.body === 'string';
    throw new TypeError('pose.js: Paint.' + who + ' takes a colour string, not ' +
      (ramp ? 'a ramp - a step of it, such as r.body' : String(col)));
  };
  const needRamp = (r, who) => {
    if (r && typeof r === 'object' && typeof r.body === 'string') return r;
    throw new TypeError('pose.js: Paint.' + who + ' takes a ramp {dark..lit}, not ' +
      (typeof r === 'string' ? 'the single colour ' + r + ' - pass the whole ramp'
                             : String(r)));
  };

  class Paint {
    constructor(ctx) { this.c = ctx; }

    rect(x, y, w, h, col) {
      needCol(col, 'rect');
      if (w <= 0 || h <= 0) return;
      this.c.fillStyle = col;
      this.c.fillRect(R(x), R(y), R(w), R(h));
    }
    px(x, y, col) { needCol(col, 'px'); this.rect(x, y, 1, 1, col); }

    // A flat tin panel: lit along the top edge, dark along the bottom, and
    // shaded down the back edge, which is the left one.
    plate(x, y, w, h, r, soft = false) {
      needRamp(r, 'plate');
      this.rect(x, y, w, h, r.body);
      if (h >= 2) this.rect(x, y, w, 1, r.light);
      if (h >= 3) this.rect(x, y + h - 1, w, 1, r.dark);
      if (w >= 3 && h >= 3) this.rect(x, y + 1, 1, h - 2, r.shade);
      if (soft && h >= 5) {                       // asked for, and room for it
        this.rect(x, y + 1, w, 1, r.sheen);
        this.rect(x, y + h - 2, w, 1, r.mid);
        if (w >= 3) this.rect(x, y + 1, 1, h - 2, r.shade);
      }
    }

    // A panel with its corner pixels cut away, which is how a small shape
    // reads as rounded. Light down the front - the right side - and shade
    // down the back.
    round(x, y, w, h, r, soft = false) {
      needRamp(r, 'round');
      x = R(x); y = R(y); w = R(w); h = R(h);
      for (let i = 0; i < h; i++) {
        const inset = (i === 0 || i === h - 1) ? 1 : 0;
        this.rect(x + inset, y + i, w - inset * 2, 1,
                  i === 0 ? r.light : i === h - 1 ? r.dark : r.body);
      }
      // A form that asks to be soft, and is deep enough to show it, takes
      // the midpoints on the row under its lit top and the row over its
      // shaded bottom, so the curve turns over instead of stepping.
      if (soft && h >= 6) {
        this.rect(x + 1, y + 1, w - 2, 1, r.sheen);
        this.rect(x + 1, y + h - 2, w - 2, 1, r.mid);
      }
      if (w >= 4 && h >= 3) {
        this.rect(x + w - 1, y + 1, 1, h - 2, r.light);
        this.rect(x, y + 1, 1, h - 2, r.shade);
      }
      if (soft && w >= 7 && h >= 3) {             // and across, on a wide one
        this.rect(x + w - 2, y + 1, 1, h - 2, r.sheen);
        this.rect(x + 1, y + 1, 1, h - 2, r.mid);
      }
    }

    // A filled ellipse. disc() only does circles, and the bow of a wind-up
    // key - the loop you grip - is an oval.
    oval(cx, cy, rx, ry, col) {
      needCol(col, 'oval');
      cx = R(cx); cy = R(cy);
      for (let y = -ry; y <= ry; y++) {
        const t = 1 - (y * y) / (ry * ry);
        const w = t <= 0 ? 0 : Math.floor(rx * Math.sqrt(t) + 0.4);
        this.rect(cx - w, cy + y, w * 2 + 1, 1, col);
      }
    }

    // The outline of an ellipse. The bow of a key has to be a hole you could
    // put a finger through, not a blob, or it stops reading as a key.
    ring(cx, cy, rx, ry, col) {
      needCol(col, 'ring');
      const n = Math.max(16, R((rx + ry) * 5));
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2;
        this.px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, col);
      }
    }

    // A triangle, scanline, whole pixels. A shako tapers and a plume comes to
    // a point, and nothing else gets either of them right.
    tri(x0, y0, x1, y1, x2, y2, col) {
      needCol(col, 'tri');
      const pts = [[x0, y0], [x1, y1], [x2, y2]].map(q => [R(q[0]), R(q[1])]);
      const top = Math.min(pts[0][1], pts[1][1], pts[2][1]);
      const bot = Math.max(pts[0][1], pts[1][1], pts[2][1]);
      for (let y = top; y <= bot; y++) {
        let lo = Infinity, hi = -Infinity;
        for (let i = 0; i < 3; i++) {
          const a = pts[i], b = pts[(i + 1) % 3];
          if ((a[1] <= y && b[1] >= y) || (b[1] <= y && a[1] >= y)) {
            if (a[1] === b[1]) { lo = Math.min(lo, a[0], b[0]); hi = Math.max(hi, a[0], b[0]); }
            else {
              const x = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]);
              lo = Math.min(lo, x); hi = Math.max(hi, x);
            }
          }
        }
        if (lo <= hi) this.rect(R(lo), y, R(hi) - R(lo) + 1, 1, col);
      }
    }

    // Half-tone. A checker of one colour over another is how a curve gets
    // from one step of a ramp to the next without inventing a sixth colour
    // or softening an edge.
    dither(x, y, w, h, col, phase = 0) {
      needCol(col, 'dither');
      x = R(x); y = R(y); w = R(w); h = R(h);
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++)
          if (((i + j + phase) & 1) === 0) this.px(x + i, y + j, col);
    }

    // A line of square brush, Bresenham. Limbs and the spokes of the key are
    // angles, and this is where an angle becomes pixels.
    seg(x0, y0, x1, y1, t, col) {
      needCol(col, 'seg');
      x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1);
      const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
      const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      const o = Math.floor((t - 1) / 2);
      let err = dx - dy, x = x0, y = y0, guard = 0;
      for (;;) {
        this.rect(x - o, y - o, t, t, col);
        if ((x === x1 && y === y1) || ++guard > 400) break;
        const e2 = 2 * err;
        if (e2 > -dy) { err -= dy; x += sx; }
        if (e2 < dx) { err += dx; y += sy; }
      }
    }

    // A limb: the bar, then a lit edge on the side the lamp reaches and a
    // dark edge opposite.
    //
    // Which side that is belongs to the ROOM, not to the limb. The old test
    // asked whether the limb was more vertical than horizontal, which flips
    // at exactly 45 degrees - and a running thigh swings straight through 45
    // degrees five times in an eight-frame loop, so the highlight jumped from
    // the top edge to the front edge and back five times a cycle on the
    // largest moving shape on him. Now the lit edge is whichever normal faces
    // the lamp, which is up and ahead, so a swinging limb rotates its
    // highlight instead of snapping it somewhere else.
    limb(x0, y0, x1, y1, t, r, soft = false) {
      needRamp(r, 'limb');
      this.seg(x0, y0, x1, y1, t, r.body);
      if (t < 2) return;
      const o = (t - 1) / 2;
      const len = Math.hypot(x1 - x0, y1 - y0) || 1;
      let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
      if (nx - ny < 0) { nx = -nx; ny = -ny; }     // the normal facing up and ahead
      const lx = nx * o, ly = ny * o;
      // Five pixels thick is the first width with a pixel to spare on each
      // side of the core, so a limb that asks for it turns over through the
      // half-tones. Nothing thinner can, and nothing gets it unasked.
      if (soft && t >= 5) {
        const hx = nx * (o - 1), hy = ny * (o - 1);
        this.seg(x0 + hx, y0 + hy, x1 + hx, y1 + hy, 1, r.sheen);
        this.seg(x0 - hx, y0 - hy, x1 - hx, y1 - hy, 1, r.mid);
      }
      this.seg(x0 + lx, y0 + ly, x1 + lx, y1 + ly, 1, r.light);
      this.seg(x0 - lx, y0 - ly, x1 - lx, y1 - ly, 1, r.dark);
    }

    disc(cx, cy, rad, col) {
      needCol(col, 'disc');
      for (let y = -rad; y <= rad; y++) {
        const w = Math.floor(Math.sqrt(Math.max(0, rad * rad - y * y)) + 0.4);
        this.rect(cx - w, cy + y, w * 2 + 1, 1, col);
      }
    }

    // A straight edge of light along the top of something already drawn.
    gleam(x, y, w, col) { needCol(col, 'gleam'); this.rect(x, y, w, 1, col); }
  }

  // --------------------------------------------------------- edge pass ----
  // Run once per pose while the atlas is being baked. A character has to
  // separate from whatever happens to be behind him, and two things do it: a
  // rim of light along the edges the lamp can reach, and a dark contour along
  // the ones it cannot. Both are a property of the silhouette, so they are
  // found from the finished pixels rather than drawn by hand - every pose
  // needs them and no pose should have to remember.
  const hexRGB = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16),
                       parseInt(h.slice(5, 7), 16)];

  const edgePass = (ctx, w, h, opt) => {
    const img = ctx.getImageData(0, 0, w, h), d = img.data;
    const solid = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) solid[i] = d[i * 4 + 3] > 128 ? 1 : 0;
    const up = opt.up || null;            // colour -> one step up its own ramp
    const con = opt.contour ? hexRGB(opt.contour) : null;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, o = i * 4;
      const uu = y > 0 && solid[i - w], dn = y < h - 1 && solid[i + w];
      const lf = x > 0 && solid[i - 1],  rt = x < w - 1 && solid[i + 1];
      if (solid[i]) {
        // His own pixel, with sky above it or ahead of it: the lamp gets here.
        // A material left out of the map - the wind-up key - takes no rim at
        // all, which is how a thing that is almost entirely edge stays dim.
        if (up && (!uu || !rt)) {
          const nx = up[d[o] + ',' + d[o + 1] + ',' + d[o + 2]];
          if (nx) { d[o] = nx[0]; d[o + 1] = nx[1]; d[o + 2] = nx[2]; }
        }
      } else if (con && (uu || lf) && !dn && !rt) {
        // Empty, with him above or behind it and nothing below or ahead: the
        // underside of the silhouette, where he meets his own shadow. The
        // !dn && !rt is what stops this filling the gaps between his legs.
        d[o] = con[0]; d[o + 1] = con[1]; d[o + 2] = con[2]; d[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  // ------------------------------------------------------------- Sheet ----
  // def = {
  //   frame:  {w, h}       the box each pose is painted into
  //   box:    {w, h}       the collision box the game actually moves about
  //   anchor: {x, y}       where that box sits inside the frame
  //   poses:  {name: rig}  whatever the paint function understands
  //   paint:  (paint, rig, info) => void      always drawn facing RIGHT
  //   edge:   {rim, contour, strength}        optional; see edgePass above
  // }
  // Facing left is the mirror of the pixels already rendered, not a second
  // painting, so the two directions can never drift apart.
  class Sheet {
    constructor(def) {
      this.def = def;
      this.frame = def.frame;
      this.box = def.box;
      this.anchor = def.anchor;
      this.names = Object.keys(def.poses);
      this.index = {};
      this.marks = {};

      const { w: fw, h: fh } = this.frame;
      this.canvas = mk(fw * this.names.length, fh * 2);
      const atlas = this.canvas.getContext('2d');
      const scratch = mk(fw, fh);
      const sctx = scratch.getContext('2d');
      const paint = new Paint(sctx);

      this.names.forEach((name, i) => {
        this.index[name] = i;
        const marks = this.marks[name] = {};
        sctx.clearRect(0, 0, fw, fh);
        def.paint(paint, def.poses[name], {
          name, frame: this.frame, box: this.box, anchor: this.anchor,
          // the paint function records points of interest - the muzzle, say -
          // as it draws them, so they can never go stale against the art
          mark: (key, x, y) => { marks[key] = [x, y]; },
        });
        if (def.edge) edgePass(sctx, fw, fh, def.edge);
        atlas.drawImage(scratch, i * fw, 0);
        atlas.save();
        atlas.translate((i + 1) * fw, fh);
        atlas.scale(-1, 1);
        atlas.drawImage(scratch, 0, 0);
        atlas.restore();
      });
    }

    has(name) { return this.index[name] !== undefined; }

    // Where the hitbox's left edge sits inside the frame, for a facing.
    originX(facing) {
      return facing < 0 ? this.frame.w - this.anchor.x - this.box.w : this.anchor.x;
    }

    // px, py = the TOP-LEFT OF THE HITBOX in the destination's coordinates.
    // dx, dy nudge the art only - a recoil kick, a hit shudder - and never
    // move the box the game is colliding with.
    blit(ctx, name, facing, px, py, dx = 0, dy = 0) {
      const i = this.index[name];
      if (i === undefined) throw new Error('pose.js: no pose named ' + name);
      const f = this.frame;
      ctx.drawImage(this.canvas,
        i * f.w, facing < 0 ? f.h : 0, f.w, f.h,
        R(px - this.originX(facing) + dx), R(py - this.anchor.y + dy), f.w, f.h);
    }

    // The whole frame, unscaled or magnified, for the showcase page.
    blitFrame(ctx, name, facing, x, y, zoom = 1) {
      const i = this.index[name];
      if (i === undefined) throw new Error('pose.js: no pose named ' + name);
      const f = this.frame, was = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.canvas,
        i * f.w, facing < 0 ? f.h : 0, f.w, f.h,
        R(x), R(y), f.w * zoom, f.h * zoom);
      ctx.imageSmoothingEnabled = was;
    }

    // A marked point, relative to the hitbox's top-left, mirrored to match
    // the facing. Phase 2 hangs muzzle flashes and sparks off these.
    mark(name, key, facing) {
      const m = (this.marks[name] || {})[key];
      if (!m) return null;
      const f = this.frame;
      const mx = facing < 0 ? f.w - 1 - m[0] : m[0];
      return { x: mx - this.originX(facing), y: m[1] - this.anchor.y };
    }
  }

  // -------------------------------------------------------------- Anim ----
  // clips = { name: { frames: [[pose, ticks], ...], loop: bool, next: name } }
  // A tick is one 60th of a second, which is how animation gets talked about,
  // and dt is real seconds, which is how the game loop talks.
  class Anim {
    constructor(sheet, clips, start) {
      this.sheet = sheet; this.clips = clips;
      this.name = null;
      this.set(start || Object.keys(clips)[0], true);
    }
    // carry: keep the phase when the two clips are the SAME CADENCE - they
    // declare the same `phase` name and hold every frame for the same number
    // of ticks. Running and running-while-firing share a leg table on
    // purpose, so restarting at frame one every time the player squeezes the
    // trigger snapped the legs back to the contact pose - twice per burst, in
    // the commonest action in the game.
    //
    // The first version of this guard compared frame COUNTS, which is far too
    // loose: idle and run are both eight frames, so starting to run carried
    // the idle's phase into the run - and the idle holds for eleven to
    // thirteen ticks where the run holds for two, so the surplus t burned
    // through on the first tick and the cycle jumped up to six frames at
    // once. Equal length is not equal cadence. With ten characters coming,
    // a clip now has to say out loud what it shares a phase with.
    sharesPhase(a, b) {
      return !!a && !!b && !!a.phase && a.phase === b.phase &&
             a.frames.length === b.frames.length &&
             a.frames.every((f, i) => f[1] === b.frames[i][1]);
    }
    //
    // `then` is where to go when this clip finishes, overriding the clip's
    // own `next`. A clip could already chain OUT of itself; this is the
    // other half, and without it there is no way to chain INTO anything.
    // That absence had a visible symptom: the soldier's idle holds his rifle
    // at ease, almost vertical, and every other upright clip carries it
    // across him, so the muzzle jumped 28 pixels - 44% of the frame - in a
    // single frame every time the player pushed the stick or let go of it.
    // A bridging clip is the answer, and a bridging clip is useless if it
    // can only ever land in one place: the same two frames of him bringing
    // the rifle down have to run into the run, into running fire, or into
    // whatever the next character wants. Every one of the nine after him
    // will have a rest stance, so every one of them would have hit this.
    set(name, force, carry, then) {
      if (!force && this.name === name) return this;
      const c = this.clips[name];
      if (!c) throw new Error('pose.js: no clip named ' + name);
      const keep = carry && this.sharesPhase(this.clip, c);
      const i = keep ? this.i : 0, t = keep ? this.t : 0;
      this.name = name; this.clip = c; this.i = i; this.t = t; this.done = false;
      this.then = then || null;
      return this;
    }
    // Where this clip will hand over to when it ends, if anywhere.
    get after() { return this.then || this.clip.next || null; }
    advance(dt) {
      const f = this.clip.frames;
      this.t += dt * 60;
      let guard = 0;
      while (this.t >= Math.max(1, f[this.i][1]) && ++guard < 200) {
        this.t -= Math.max(1, f[this.i][1]);
        if (this.i < f.length - 1) this.i++;
        else if (this.clip.loop) this.i = 0;
        else {
          this.done = true; this.t = 0;
          const after = this.after;
          if (after) this.set(after, true);
          break;
        }
      }
      return this;
    }
    pose() { return this.clip.frames[this.i][0]; }
    // how far through the clip, 0..1 - handy for fading or scaling an effect
    at() {
      const f = this.clip.frames;
      let total = 0, before = 0;
      for (let i = 0; i < f.length; i++) { if (i < this.i) before += f[i][1]; total += f[i][1]; }
      return total ? (before + this.t) / total : 0;
    }
    blit(ctx, facing, px, py, dx, dy) {
      this.sheet.blit(ctx, this.pose(), facing, px, py, dx, dy);
    }
  }

  // Lists every pose a clip table touches, in clip order - the showcase walks
  // this to lay out its contact sheet.
  const posesOf = clips => {
    const seen = [];
    for (const name of Object.keys(clips)) {
      for (const [pose] of clips[name].frames) if (!seen.includes(pose)) seen.push(pose);
    }
    return seen;
  };

  return { Paint, Sheet, Anim, ramp, far, joint, reach, rimMap, posesOf, canvas: mk };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Pose;
