'use strict';
/* The level buttons on every title card: stars earned, and the secret, shut
 * until the Bookcase gives it up. With ?test in the address, tapping the
 * shut "?" five times opens it. */
function levelMap(holder, current) {
  if (!holder) return;
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const list = [['1', 'Bedroom', 'index.html', 'bedroom'], ['2', 'Bookcase', 'level2.html', 'bookcase'], ['3', 'Stairs', 'level3.html', 'stairs'],
    ['4', 'Bathroom', 'level4.html', 'bathroom'], ['5', 'Kitchen', 'level5.html', 'kitchen'], ['6', 'Attic', 'level6.html', 'attic'], ['?', 'Secret', 'tank.html', 'tank']];
  const quiet = el => { for (const ev of ['pointerdown', 'touchstart', 'keydown']) el.addEventListener(ev, e => e.stopPropagation()); };
  let taps = 0;
  const draw = () => {
    holder.textContent = '';
    for (const [mark, name, href, id] of list) {
      const open = id !== 'tank' || get('ts-tank') === '1', stars = +get(`ts-${id}-stars`) || 0;
      const el = document.createElement(open ? 'a' : 'button');
      el.className = 'lv' + (id === current || (id === 'bedroom' && current === 'index') ? ' on' : '') + (id === 'tank' ? ' secret' : '');
      el.innerHTML = `<b>${id === 'tank' && open ? '&#9733;' : mark}</b><span>${id === 'tank' && open ? 'Fish tank' : name}</span><i>${stars ? '&#9733;'.repeat(stars) + '&#9734;'.repeat(3 - stars) : '&nbsp;'}</i>`;
      if (open) el.href = href;
      else el.addEventListener('click', () => { if (/[?&]test\b/.test(location.search) && ++taps >= 5) { try { localStorage.setItem('ts-tank', '1'); } catch (e) { /* blocked */ } draw(); } });
      quiet(el); holder.appendChild(el);
    }
  };
  draw();
}
