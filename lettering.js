'use strict';
/* The game's own lettering: a pixel alphabet and the TOY SOLDIERS logo, drawn
 * in code. No other file is needed.
 *
 *   Lettering.draw(ctx, text, x, y, { size, colour, align, shadow })
 *       y is the baseline, as in fillText. size is the height of a capital in
 *       the canvas's own pixels (7 is one to one; default 7). align is 'left',
 *       'center' or 'right'. shadow is true for a dark edge below and to the
 *       right, or a colour. Returns the width drawn.
 *   Lettering.width(text, size)         how wide those words come out
 *   Lettering.logo(ctx, x, y, h)        the logo, its top middle at x, y, h high
 *   Lettering.into(element, text, { size, colour, shadow })
 *       the same letters in a page element: the words stay in it for tests and
 *       screen readers. One letter pixel is one --lu (a CSS length) wide.
 *   <h1 data-letter="14" data-colour="#fff">WORDS</h1> does that by itself.
 */
const Lettering = (() => {
  // Rows from the top of a capital down: seven, then two for tails.
  const A = {
    A: '.###. #...# #...# ##### #...# #...# #...#', B: '####. #...# #...# ####. #...# #...# ####.',
    C: '.#### #.... #.... #.... #.... #.... .####', D: '####. #...# #...# #...# #...# #...# ####.',
    E: '##### #.... #.... ####. #.... #.... #####', F: '##### #.... #.... ####. #.... #.... #....',
    G: '.#### #.... #.... #.### #...# #...# .####', H: '#...# #...# #...# ##### #...# #...# #...#',
    I: '### .#. .#. .#. .#. .#. ###', J: '..### ...#. ...#. ...#. ...#. #..#. .##..',
    K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#', L: '#... #... #... #... #... #... ####',
    M: '#...# ##.## #.#.# #.#.# #...# #...# #...#', N: '#...# ##..# ##..# #.#.# #..## #..## #...#',
    O: '.###. #...# #...# #...# #...# #...# .###.', P: '####. #...# #...# ####. #.... #.... #....',
    Q: '.###. #...# #...# #...# #.#.# #..#. .##.#', R: '####. #...# #...# ####. #.#.. #..#. #...#',
    S: '.#### #.... #.... .###. ....# ....# ####.', T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
    U: '#...# #...# #...# #...# #...# #...# .###.', V: '#...# #...# #...# #...# #...# .#.#. ..#..',
    W: '#...# #...# #...# #.#.# #.#.# ##.## #...#', X: '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
    Y: '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..', Z: '##### ....# ...#. ..#.. .#... #.... #####',
    a: '.... .... .##. ...# .### #..# .###', b: '#... #... ###. #..# #..# #..# ###.', c: '.... .... .### #... #... #... .###',
    d: '...# ...# .### #..# #..# #..# .###', e: '.... .... .##. #..# #### #... .###', f: '.## #.. ### #.. #.. #.. #..',
    g: '.... .... .### #..# #..# #..# .### ...# ###.', h: '#... #... ###. #..# #..# #..# #..#', i: '# . # # # # #',
    j: '.# .. .# .# .# .# .# .# #.', k: '#... #... #..# #.#. ##.. #.#. #..#', l: '#. #. #. #. #. #. .#',
    m: '..... ..... ####. #.#.# #.#.# #.#.# #.#.#', n: '.... .... ###. #..# #..# #..# #..#', o: '.... .... .##. #..# #..# #..# .##.',
    p: '.... .... ###. #..# #..# #..# ###. #... #...', q: '.... .... .### #..# #..# #..# .### ...# ...#', r: '... ... #.# ##. #.. #.. #..',
    s: '.... .... .### #... .##. ...# ###.', t: '.#. .#. ### .#. .#. .#. .##', u: '.... .... #..# #..# #..# #..# .###',
    v: '..... ..... #...# #...# #...# .#.#. ..#..', w: '..... ..... #...# #.#.# #.#.# #.#.# .#.#.', x: '..... ..... #...# .#.#. ..#.. .#.#. #...#',
    y: '.... .... #..# #..# #..# #..# .### ...# ###.', z: '.... .... #### ...# .##. #... ####',
    0: '.###. #...# #..## #.#.# ##..# #...# .###.', 1: '.#. ##. .#. .#. .#. .#. ###', 2: '.###. #...# ....# ...#. ..#.. .#... #####',
    3: '####. ....# ....# .###. ....# ....# ####.', 4: '...#. ..##. .#.#. #..#. ##### ...#. ...#.', 5: '##### #.... ####. ....# ....# #...# .###.',
    6: '.###. #.... #.... ####. #...# #...# .###.', 7: '##### ....# ...#. ..#.. ..#.. .#... .#...', 8: '.###. #...# #...# .###. #...# #...# .###.',
    9: '.###. #...# #...# .#### ....# ....# .###.',
    '.': '. . . . . . #', ',': '.. .. .. .. .. .# .# #.', '!': '# # # # # . #', '?': '.###. #...# ....# ...#. ..#.. ..... ..#..',
    "'": '# # . . . . .', '"': '#.# #.# ... ... ... ... ...', ':': '. . # . . # .', ';': '.. .. .# .. .. .# #.',
    '-': '... ... ... ### ... ... ...', '+': '..... ..#.. ..#.. ##### ..#.. ..#.. .....', '=': '.... .... #### .... #### .... ....',
    '/': '...# ...# ..#. ..#. .#.. .#.. #...', '%': '##..# ##..# ...#. ..#.. .#... #..## #..##', '(': '.# #. #. #. #. #. .#', ')': '#. .# .# .# .# .# #.',
    '|': '# # # # # # #', '&': '.##.. #..#. #.#.. .#... #.#.# #..#. .##.#', '*': '..... #.#.# .###. ##### .###. #.#.# .....', '_': '.... .... .... .... .... .... ####',
    '\u00b7': '. . . # . . .', '\u00d7': '..... ..... #...# .#.#. ..#.. .#.#. #...#', '\u00b1': '..... ..#.. ..#.. ##### ..#.. ..... #####',
    '\u2026': '..... ..... ..... ..... ..... ..... #.#.#', '\u25b2': '....... ...#... ...#... ..###.. ..###.. .#####. #######',
    '\u25bc': '....... ####### .#####. ..###.. ..###.. ...#... ...#...', '\u25c0': '...... ....## ..#### ###### ..#### ....## ......',
    '\u25b6': '...... ##.... ####.. ###### ####.. ##.... ......', '\u25cf': '....... ..###.. .#####. .#####. .#####. ..###.. .......',
    '\u25cb': '....... ..###.. .#...#. .#...#. .#...#. ..###.. .......', '\u25ac': '...... ...... ###### ###### ###### ...... ......',
    '\u2605': '...#... ...#... ####### .#####. ..###.. .##.##. .#...#.', '\u2606': '...#... ..#.#.. ##...## .#...#. ..#.#.. .#.#.#. .#...#.',
    '\u2190': '....... ..#.... .#..... ####### .#..... ..#.... .......', '\u2192': '....... ....#.. .....#. ####### .....#. ....#.. .......',
    '\u2191': '..#.. .###. #.#.# ..#.. ..#.. ..#.. ..#..', '\u2193': '..#.. ..#.. ..#.. ..#.. #.#.# .###. ..#..', '\u266a': '..##. ..#.# ..#.. ..#.. ###.. ###.. .#...',
  };
  Object.assign(A, { '\u2212': A['-'], '\u2013': A['-'], '\u2014': '...... ...... ...... ###### ...... ...... ......', '\u2019': A["'"], '\u2018': A["'"], '\u201c': A['"'], '\u201d': A['"'] });
  const GAP = 1, SPACE = 3;
  // each letter once: its width and its runs of pixels, [x, y, length]
  const cut = {};
  function glyph(ch) {
    if (cut[ch]) return cut[ch];
    const src = A[ch] || A[ch.normalize('NFD')[0]] || A['?'], rows = src.split(' '), runs = [];
    rows.forEach((row, y) => { for (const m of row.matchAll(/#+/g)) runs.push([m.index, y, m[0].length]); });
    return (cut[ch] = { w: rows[0].length, runs });
  }
  // Big words have thicker uprights, or they look thin beside the pictures.
  const thick = size => (size >= 12 ? 0.5 : 0);
  const units = (text, b) => { let n = 0; for (const ch of text) n += (ch === ' ' || ch === '\u00a0' ? SPACE : glyph(ch).w + b) + GAP; return Math.max(0, n - GAP); };
  const width = (text, size = 7) => units(String(text), thick(size)) * size / 7;

  // One path for a whole line, its edges put on whole screen pixels so that
  // no seam shows inside a letter.
  function path(ctx, text, x, y, s, b, m) {
    let at = 0;
    const snapX = m ? v => (Math.round(v * m.a + m.e) - m.e) / m.a : v => v, snapY = m ? v => (Math.round(v * m.d + m.f) - m.f) / m.d : v => v;
    ctx.beginPath();
    for (const ch of text) {
      if (ch === ' ' || ch === '\u00a0') { at += SPACE + GAP; continue; }
      const g = glyph(ch);
      for (const [gx, gy, n] of g.runs) {
        const x0 = snapX(x + (at + gx) * s), y0 = snapY(y + (gy - 7) * s), x1 = snapX(x + (at + gx + n + b) * s), y1 = snapY(y + (gy - 6) * s);
        ctx.rect(x0, y0, x1 - x0, y1 - y0);
      }
      at += g.w + b + GAP;
    }
    ctx.fill();
  }
  function draw(ctx, text, x, y, { size = 7, colour = '#f4ecd8', align = 'left', shadow = false } = {}) {
    text = String(text);
    const s = size / 7, b = thick(size), w = units(text, b) * s;
    if (align === 'center') x -= w / 2; else if (align === 'right') x -= w;
    let m = ctx.getTransform ? ctx.getTransform() : null;
    if (m && (m.b || m.c || !m.a || !m.d)) m = null;           // turned or skewed: nothing to line up with
    // start on a whole screen pixel, or one-to-one letters come out ragged
    if (m) { x = (Math.round(x * m.a + m.e + 0.01) - m.e) / m.a; y = (Math.round(y * m.d + m.f + 0.01) - m.f) / m.d; }
    const was = ctx.fillStyle;
    if (shadow) { ctx.fillStyle = shadow === true ? '#14101e' : shadow; path(ctx, text, x + s, y + s, s, b, m); }
    ctx.fillStyle = colour; path(ctx, text, x, y, s, b, m);
    ctx.fillStyle = was;
    return w;
  }

  // ------------------------------------------------------------ the logo --
  // Painted tin letters, nine wide and eleven high, lit from above and set on
  // a dark plate edge, with a wind-up key turning out of the last S.
  const BIG = {
    T: '######### ######### ######### ...###... ...###... ...###... ...###... ...###... ...###... ...###... ...###...',
    O: '.#######. ######### ######### ###...### ###...### ###...### ###...### ###...### ######### ######### .#######.',
    Y: '###...### ###...### ###...### ######### .#######. ..#####.. ...###... ...###... ...###... ...###... ...###...',
    S: '.######## ######### ######### ###...... ########. ######### .######## ......### ######### ######### ########.',
    L: '###...... ###...... ###...... ###...... ###...... ###...... ###...... ###...... ######### ######### #########',
    D: '########. ######### ######### ###...### ###...### ###...### ###...### ###...### ######### ######### ########.',
    I: '### ### ### ### ### ### ### ### ### ### ###',
    E: '######### ######### ######### ###...... #######.. #######.. ###...... ###...... ######### ######### #########',
    R: '########. ######### ######### ###...### ###...### ######### ########. ###.###.. ###..###. ###...### ###...###',
  };
  const LOGO_W = 134, LOGO_H = 17;
  let plate = null;
  function logoArt() {
    if (plate) return plate;
    plate = document.createElement('canvas'); plate.width = LOGO_W; plate.height = LOGO_H;
    const g = plate.getContext('2d'), px = [];
    let x = 2;
    for (const ch of 'TOY SOLDIERS') {
      if (ch === ' ') { x += 6; continue; }
      const rows = BIG[ch].split(' ');
      rows.forEach((row, y) => [...row].forEach((c, i) => { if (c === '#') px.push([x + i, y + 2, y]); }));
      x += rows[0].length + 2;
    }
    const box = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
    // the key: a shaft out of the last letter and a bow of two rings
    const key = (dx, dy, c) => { for (const [a, b, w, h] of [[x - 2, 7, 6, 2], [x + 4, 2, 5, 2], [x + 4, 12, 5, 2], [x + 3, 3, 2, 4], [x + 8, 3, 2, 4], [x + 3, 9, 2, 4], [x + 8, 9, 2, 4], [x + 4, 7, 5, 2]]) box(a + dx, b + dy, w, h, c); };
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 2], [1, 2], [-1, 2]]) { for (const [a, b] of px) box(a + dx, b + dy, 1, 1, '#1a1020'); key(dx, dy, '#1a1020'); }
    for (const [a, b] of px) box(a, b + 1, 1, 1, '#7a3a1e');                                   // the thickness of the tin
    const shade = ['#fff1b8', '#ffe08a', '#ffd36e', '#ffd36e', '#ffd36e', '#f4bf52', '#f4bf52', '#e8a53c', '#e8a53c', '#d98a34', '#c8742c'];
    for (const [a, b, row] of px) box(a, b, 1, 1, shade[row]);
    key(0, 0, '#c9d2e3'); box(x + 4, 2, 5, 1, '#fff'); box(x - 2, 7, 11, 1, '#fff'); box(x + 4, 13, 5, 1, '#8a93a8');
    return plate;
  }
  function logo(ctx, x, y, h = LOGO_H) {
    const w = h * LOGO_W / LOGO_H, was = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false; ctx.drawImage(logoArt(), Math.round(x - w / 2), Math.round(y), w, h); ctx.imageSmoothingEnabled = was;
    return w;
  }

  // -------------------------------------------------- letters on the page --
  const SCALE = 6;                                              // canvas pixels to a letter pixel, for sharp phones
  function sheet(el, words, art, w, h) {
    el.textContent = ''; el.classList.add('lettered');
    const said = document.createElement('span'); said.className = 'lt-words'; said.textContent = words;
    art.className = 'lt-art'; art.setAttribute('aria-hidden', 'true');
    art.style.width = `calc(${w} * var(--lu, 2px))`; art.style.height = `calc(${h} * var(--lu, 2px))`;
    el.append(said, art);
  }
  function into(el, text, { size = 7, colour = '#f4ecd8', shadow = false } = {}) {
    text = String(text);
    const s = size / 7, w = Math.ceil(units(text, thick(size)) * s + s), h = Math.ceil(10 * s);      // room for tails and the shadow
    const c = document.createElement('canvas'); c.width = Math.max(1, w * SCALE); c.height = h * SCALE;
    const g = c.getContext('2d'); g.scale(SCALE, SCALE);
    draw(g, text, 0, size, { size, colour, shadow });
    sheet(el, text, c, w, h);
  }
  function dress(root = document) {
    for (const el of root.querySelectorAll('[data-letter]')) into(el, el.textContent.replace(/\s+/g, ' ').trim(), { size: +el.dataset.letter || 7, colour: el.dataset.colour || '#f4ecd8', shadow: true });
    for (const el of root.querySelectorAll('[data-logo]')) {
      const c = document.createElement('canvas'); c.width = LOGO_W * SCALE; c.height = LOGO_H * SCALE;
      logo(c.getContext('2d'), c.width / 2, 0, c.height);
      sheet(el, el.textContent.trim(), c, LOGO_W, LOGO_H);
    }
  }
  if (typeof document !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => dress()); else dress(); }

  return { draw, width, logo, into, dress, LOGO_W, LOGO_H, has: ch => !!A[ch] };
})();
