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
//    Paint   pixel-art primitives, light from the top-left
//    Sheet   bakes {poses, paint} into an atlas; blit() puts one on a canvas
//    Anim    plays named clips of poses with per-frame hold times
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
  const ramp = (dark, shade, body, light, lit) => ({ dark, shade, body, light, lit });

  // The same material seen on the far side of the body: everything one step
  // darker, so a back arm reads as behind rather than beside.
  const far = r => ({ dark: r.dark, shade: r.dark, body: r.shade, light: r.body, lit: r.light });

  // ------------------------------------------------------------- Paint ----
  // Draws in whole pixels on purpose. At 14x26 a soldier has no pixels to
  // waste on antialiasing, so every primitive rounds and nothing is rotated
  // by the canvas - angles are resolved to pixels here instead.
  class Paint {
    constructor(ctx) { this.c = ctx; }

    rect(x, y, w, h, col) {
      if (w <= 0 || h <= 0) return;
      this.c.fillStyle = col;
      this.c.fillRect(R(x), R(y), R(w), R(h));
    }
    px(x, y, col) { this.rect(x, y, 1, 1, col); }

    // A flat tin panel: lit along the top edge, dark along the bottom.
    plate(x, y, w, h, r) {
      this.rect(x, y, w, h, r.body);
      if (h >= 2) this.rect(x, y, w, 1, r.light);
      if (h >= 3) this.rect(x, y + h - 1, w, 1, r.dark);
      if (w >= 3 && h >= 3) this.rect(x + w - 1, y + 1, 1, h - 2, r.shade);
    }

    // A panel with its corner pixels cut away, which is how a small shape
    // reads as rounded. Light down the left side, shade down the right.
    round(x, y, w, h, r) {
      x = R(x); y = R(y); w = R(w); h = R(h);
      for (let i = 0; i < h; i++) {
        const inset = (i === 0 || i === h - 1) ? 1 : 0;
        this.rect(x + inset, y + i, w - inset * 2, 1,
                  i === 0 ? r.light : i === h - 1 ? r.dark : r.body);
      }
      if (w >= 4 && h >= 3) {
        this.rect(x, y + 1, 1, h - 2, r.light);
        this.rect(x + w - 1, y + 1, 1, h - 2, r.shade);
      }
    }

    // A line of square brush, Bresenham. Limbs and the spokes of the key are
    // angles, and this is where an angle becomes pixels.
    seg(x0, y0, x1, y1, t, col) {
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

    // A limb: the bar, then a lit edge on the side the light comes from and a
    // dark edge opposite. Which side that is depends on how the limb lies.
    limb(x0, y0, x1, y1, t, r) {
      this.seg(x0, y0, x1, y1, t, r.body);
      if (t < 2) return;
      const o = Math.floor((t - 1) / 2);
      const vertical = Math.abs(y1 - y0) > Math.abs(x1 - x0);
      if (vertical) {
        this.seg(x0 - o, y0, x1 - o, y1, 1, r.light);
        this.seg(x0 - o + t - 1, y0, x1 - o + t - 1, y1, 1, r.dark);
      } else {
        this.seg(x0, y0 - o, x1, y1 - o, 1, r.light);
        this.seg(x0, y0 - o + t - 1, x1, y1 - o + t - 1, 1, r.dark);
      }
    }

    disc(cx, cy, rad, col) {
      for (let y = -rad; y <= rad; y++) {
        const w = Math.floor(Math.sqrt(Math.max(0, rad * rad - y * y)) + 0.4);
        this.rect(cx - w, cy + y, w * 2 + 1, 1, col);
      }
    }

    // A straight edge of light along the top of something already drawn.
    gleam(x, y, w, col) { this.rect(x, y, w, 1, col); }
  }

  // ------------------------------------------------------------- Sheet ----
  // def = {
  //   frame:  {w, h}       the box each pose is painted into
  //   box:    {w, h}       the collision box the game actually moves about
  //   anchor: {x, y}       where that box sits inside the frame
  //   poses:  {name: rig}  whatever the paint function understands
  //   paint:  (paint, rig, info) => void      always drawn facing RIGHT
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
    set(name, force) {
      if (!force && this.name === name) return this;
      const c = this.clips[name];
      if (!c) throw new Error('pose.js: no clip named ' + name);
      this.name = name; this.clip = c; this.i = 0; this.t = 0; this.done = false;
      return this;
    }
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
          if (this.clip.next) { this.set(this.clip.next, true); }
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

  return { Paint, Sheet, Anim, ramp, far, posesOf, canvas: mk };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Pose;
