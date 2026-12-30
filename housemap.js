'use strict';
/* The level map as a little house cut open: each room is a level. Used on a
 * title card: holder.appendChild(HouseMap.build(current)), where `current` is
 * 'bedroom' (or 'index'), 'bookcase', 'stairs', 'bathroom', 'kitchen', 'attic'
 * or 'tank'. Brings its own styles. Stars come from ts-<id>-stars; the fish
 * tank shows as "?" until ts-tank says it is open (with ?test in the address,
 * five taps on the "?" open it). Set --hm-h on a parent to size the house. */
const HouseMap = (() => {
  // id, name, page, then its place on the 210 x 100 drawing
  const ROOMS = [
    ['attic', 'Attic', 'level6.html', 62, 8, 86, 24],
    ['bedroom', 'Bedroom', 'index.html', 6, 34, 64, 31],
    ['stairs', 'Stairs', 'level3.html', 72, 34, 66, 39],
    ['bathroom', 'Bathroom', 'level4.html', 140, 34, 64, 31],
    ['bookcase', 'Bookcase', 'level2.html', 6, 67, 64, 31],
    ['tank', 'Fish tank', 'tank.html', 72, 75, 66, 23],
    ['kitchen', 'Kitchen', 'level5.html', 140, 67, 64, 31],
  ];
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };

  const CSS = `
  .housemap { position: relative; flex: none; height: var(--hm-h, clamp(112px, 38vh, 190px)); aspect-ratio: 21 / 10; max-width: 94vw;
    font: bold clamp(9px, 2.5vh, 12px)/1.1 system-ui, sans-serif; letter-spacing: 0; text-shadow: none; text-align: center; }
  .housemap svg { position: absolute; inset: 0; width: 100%; height: 100%; shape-rendering: crispEdges; }
  .housemap .hm-rooms { position: absolute; inset: 0; }
  .housemap .hm-rooms .lv.hm-room { position: absolute; display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
    margin: 0; padding: 0 0 1px; width: auto; border: 1px solid transparent; border-radius: 2px; background: none; color: #f4ecd8; font: inherit;
    letter-spacing: 0; text-decoration: none; text-shadow: 0 1px 2px #000, 0 0 3px #000; cursor: pointer; touch-action: manipulation; }
  .housemap .hm-rooms .lv.hm-room::after { display: none; }
  .housemap .hm-rooms .lv.hm-room.on { border: 2px solid #ffd36e; color: #ffd36e; }
  .housemap .hm-rooms .lv.hm-room:active { background: rgba(255,211,110,0.25); }
  .housemap .hm-name { display: block; --lu: clamp(1.05px, 0.31vh, 1.6px); white-space: nowrap; padding: 1px 3px 0; border-radius: 3px; background: rgba(10,8,24,0.62); }
  .housemap .hm-stars { display: block; color: #ffd36e; font-size: 0.95em; }
  .housemap .hm-q { position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); font-size: 1.7em; color: #8fe0ff; }
  .splash .chips:has(> .housemap) { display: flex; justify-content: center; margin: 2px 0; border: 0; }
  .splash .chips:has(> .housemap)::before { display: none; }
  `;

  function style() {
    if (document.getElementById('housemap-css')) return;
    const s = document.createElement('style');
    s.id = 'housemap-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  // The house itself: walls, roof and what stands in each room.
  function picture(open) {
    let s = '';
    const R = (x, y, w, h, c) => { s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`; };
    const P = (pts, c) => { s += `<polygon points="${pts}" fill="${c}"/>`; };
    // roof, chimney, walls
    R(168, 8, 12, 22, '#7a4038'); R(166, 6, 16, 4, '#9a5648');
    P('0,34 105,0 210,34', '#1c1228'); P('4,32 105,2 206,32', '#8a4a58'); P('16,32 105,6 194,32', '#2e2030');
    R(4, 32, 202, 68, '#c9a878'); R(6, 34, 198, 64, '#3a2a30');
    // attic: boards, a round window, a trunk and a crate
    R(62, 9, 86, 23, '#4a3540'); for (let x = 70; x < 148; x += 12) R(x, 9, 1, 23, '#3c2a34');
    s += '<circle cx="105" cy="13" r="5" fill="#c9a878"/><circle cx="105" cy="13" r="3.5" fill="#8fb0e8"/>';
    R(66, 23, 16, 9, '#7a5030'); R(66, 26, 16, 1, '#c59a30'); R(132, 22, 12, 10, '#8a6a3a'); R(134, 24, 8, 1, '#5a4020');
    // bedroom: striped wall, window and moon, bed
    R(6, 34, 64, 31, '#45446c'); for (let x = 10; x < 70; x += 8) R(x, 34, 3, 31, '#4e4d78');
    R(11, 37, 16, 14, '#c9a878'); R(13, 39, 12, 10, '#1c2a55'); R(19, 40, 4, 4, '#f1e9c8');
    R(36, 53, 32, 7, '#a85a70'); R(36, 50, 9, 4, '#e8dcc2'); R(34, 46, 2, 19, '#6a4030'); R(68, 52, 2, 13, '#6a4030'); R(36, 60, 32, 5, '#140e20');
    // stairs: a red runner going up
    R(72, 34, 66, 39, '#3f5a86');
    for (let i = 0; i < 9; i++) { R(76 + i * 6.5, 68 - i * 4, 7, 5 + i * 4, '#7a5236'); R(76 + i * 6.5, 68 - i * 4, 7, 2, '#c2453c'); }
    R(108, 39, 12, 9, '#c59a30'); R(110, 41, 8, 5, '#6a8a6a');
    // bathroom: tiles, bath, duck
    R(140, 34, 64, 31, '#4f8a92');
    for (let x = 148; x < 204; x += 9) R(x, 34, 1, 31, '#66a2a8'); for (let y = 42; y < 65; y += 9) R(140, y, 64, 1, '#66a2a8');
    R(150, 52, 42, 10, '#eef0f4'); R(148, 50, 46, 3, '#fff'); R(153, 62, 4, 3, '#c59a30'); R(185, 62, 4, 3, '#c59a30');
    R(176, 45, 7, 5, '#ffd34a'); R(180, 42, 5, 4, '#ffd34a'); R(185, 44, 2, 2, '#e8792a');
    // bookcase: two shelves of books
    R(6, 67, 64, 31, '#5a3a2a'); R(9, 69, 58, 29, '#2e1c1a');
    const spines = ['#a85a60', '#4a72a2', '#5a9a60', '#b89a48', '#8a5a9a'];
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 13; i++) { const h = 8 + (i * 5 + row * 3) % 5; R(11 + i * 4.2, 82 + row * 15 - h, 3, h, spines[(i + row * 2) % 5]); }
      R(9, 82 + row * 15, 58, 2, '#9a6a3c');
    }
    // kitchen: blue wall, hanging pans, counter and cooker
    R(140, 67, 64, 31, '#4a6a9a'); R(146, 71, 46, 1, '#c9d2e3');
    for (const [x, r] of [[152, 4], [166, 5], [181, 3.5]]) { R(x, 71, 1, 4, '#c9d2e3'); s += `<circle cx="${x}" cy="${75 + r}" r="${r}" fill="#c8743a"/>`; }
    R(140, 86, 64, 3, '#d8b070'); R(140, 89, 64, 9, '#8a5c36'); R(184, 86, 20, 12, '#d8dce6'); R(188, 90, 12, 6, '#2a2636');
    // below the stairs: the fish tank, dark until it is found
    R(72, 75, 66, 23, '#2a1c24'); R(75, 77, 60, 19, '#c59a30');
    R(77, 79, 56, 15, open ? '#1f7a9a' : '#141826');
    if (open) {
      R(77, 79, 56, 2, '#7fd8e8'); R(77, 91, 56, 3, '#c9a878');
      for (const [x, y, c] of [[84, 83, '#ff9a4a'], [118, 85, '#ffd34a']]) { R(x, y, 7, 4, c); R(x - 3, y - 1, 3, 6, c); R(x + 5, y + 1, 1, 1, '#14101e'); }
      for (const x of [96, 126]) { R(x, 85, 2, 6, '#4aba6a'); R(x + 2, 82, 2, 4, '#4aba6a'); }
    }
    // floors and the ground
    R(4, 65, 66, 2, '#c9a878'); R(138, 65, 68, 2, '#c9a878'); R(70, 34, 2, 64, '#c9a878'); R(138, 34, 2, 64, '#c9a878'); R(72, 73, 66, 2, '#c9a878');
    R(0, 98, 210, 2, '#6b4628');
    return `<svg viewBox="0 0 210 100" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
  }

  function build(current) {
    style();
    if (current === 'index') current = 'bedroom';
    const house = document.createElement('div');
    house.className = 'housemap'; house.setAttribute('role', 'group'); house.setAttribute('aria-label', 'The levels');
    let taps = 0;
    const draw = () => {
      const open = get('ts-tank') === '1';
      house.innerHTML = picture(open) + '<div class="hm-rooms"></div>';
      const rooms = house.lastChild;
      for (const [id, name, href, x, y, w, h] of ROOMS) {
        const shut = id === 'tank' && !open, stars = +get(`ts-${id}-stars`) || 0;
        const el = document.createElement(shut ? 'button' : 'a');
        el.className = 'lv hm-room hm-' + id + (id === current ? ' on' : '') + (id === 'tank' ? ' secret' : '');
        el.style.cssText = `left:${x / 2.1}%;top:${y}%;width:${w / 2.1}%;height:${h}%`;
        el.innerHTML = shut ? '<span class="hm-q">?</span>'
          : `<span class="hm-name"></span>` + (stars ? `<span class="hm-stars">${'&#9733;'.repeat(stars)}${'&#9734;'.repeat(3 - stars)}</span>` : '');
        const tag = el.querySelector('.hm-name');
        if (tag && typeof Lettering !== 'undefined') Lettering.into(tag, name, { size: 7, colour: id === current ? '#ffd36e' : '#f4ecd8' });
        else if (tag) tag.textContent = name;
        el.setAttribute('aria-label', shut ? 'Secret level, not found yet' : name + (stars ? `, ${stars} of 3 stars` : ''));
        if (!shut) el.href = href;
        else el.addEventListener('click', () => { if (/[?&]test\b/.test(location.search) && ++taps >= 5) { try { localStorage.setItem('ts-tank', '1'); } catch (e) { /* blocked */ } draw(); } });
        // a tap on a room must not also start the level under the card
        for (const ev of ['pointerdown', 'touchstart', 'keydown']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true });
        rooms.appendChild(el);
      }
    };
    draw();
    return house;
  }

  return { build };
})();
