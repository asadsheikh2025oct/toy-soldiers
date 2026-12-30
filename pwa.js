'use strict';
/* Makes the game behave like an app: it installs to the home screen, plays
 * offline, and the browser's own touch gestures are kept out of the way. */
(() => {
  const installed = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});

  // no pinch zoom, double-tap zoom, long-press menu, rubber-banding or pull to reload
  const stop = e => e.preventDefault();
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick', 'contextmenu', 'selectstart', 'dragstart']) document.addEventListener(ev, stop, { passive: false });
  const scrolls = el => { for (; el && el !== document.body; el = el.parentElement) if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true; return false; };
  document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !scrolls(e.target)) e.preventDefault(); }, { passive: false });
  document.documentElement.style.touchAction = 'manipulation';
  document.documentElement.style.overscrollBehavior = 'none';

  // installed: a back swipe stays in the game instead of closing it
  if (installed) {
    let held = false;
    const hold = () => history.pushState({ toy: 1 }, '');
    addEventListener('pointerup', () => { if (!held) { held = true; hold(); } });
    addEventListener('popstate', () => { if (held) hold(); });
    return;
  }

  // not installed yet: on the first page, on a phone, offer to
  if (!matchMedia('(pointer: coarse)').matches || !/(\/|index\.html)$/.test(location.pathname)) return;
  const apple = /iP(hone|ad|od)/.test(navigator.userAgent);
  let ask = null, chip = null;
  const show = (text, onTap) => {
    if (!chip) {
      chip = document.createElement('button'); chip.id = 'install-app';
      chip.style.cssText = 'position:fixed;z-index:20;left:max(8px,env(safe-area-inset-left));top:8px;max-width:46vw;padding:7px 12px;border-radius:16px;border:1px solid #ffd36e;background:#14183ae6;color:#ffd36e;font:bold 12px system-ui';
      for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'mousedown']) chip.addEventListener(ev, e => e.stopPropagation());
      document.body.appendChild(chip);
      // gone once play begins
      const away = e => { if (chip && e.target !== chip) { chip.remove(); chip = null; removeEventListener('pointerdown', away, true); removeEventListener('keydown', away, true); } };
      addEventListener('pointerdown', away, true); addEventListener('keydown', away, true);
    }
    chip.textContent = text; chip.onclick = e => { e.stopPropagation(); onTap(); };
  };
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); ask = e;
    show('\u2913 Install the app', () => { ask.prompt(); ask = null; if (chip) chip.remove(); chip = null; });
  });
  if (apple) show('Play as an app: Share \u2192 Add to Home Screen', () => { chip.remove(); chip = null; });
})();
