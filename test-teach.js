// ============================================================================
//  test-teach.js - teach it (CHALLENGE-PLAN.md, stage D; LEVEL1-ROUNDS-PLAN
//  round 1)
//
//  What a player meets before the level asks anything of them:
//    - every hint names the button in the device's own words, and only those;
//    - the first shot is asked for, in front of the first toy, once;
//    - the game pauses when it is left, lets go of every button, and waits;
//    - the touch pads' faces sit below the floor line on two phone sizes;
//    - the splash shows the same three controls in the same words.
//  Driven through update() and frame() like every other suite; the layout
//  checks load the real page in a frame of a phone's size.
// ============================================================================

async function runTeachTests() {
  const out = [];
  const rec = (area, name, pass, detail) => out.push({ area, name, pass, detail });
  const wasMuted = Sfx.muted; Sfx.muted = true;
  const keepTouch = input.touch, keepNames = { ...input.keys };
  const clear = () => { keys.left = keys.right = keys.jump = keys.fire = keys.down = false; };
  const steps = n => { for (let i = 0; i < n; i++) update(1 / 60); };
  const calm = () => { reset(); clear(); enemies.forEach(e => { e.alive = false; }); grace = 0; Fx.clear(); };
  const floorY = GROUND_ROW * TILE;
  const GLYPHS = /[▲●◀▶]/, KEYWORDS = /SPACE|←|→|(^|\s)J(\s|$)/;

  // Every hint the game gives about a control, provoked where it is given.
  // Returns { name: text-or-null }.
  const provoke = () => {
    const told = {};
    const first = (name, n, pre) => {
      hint = null;
      for (let i = 0; i < n; i++) { if (pre) pre(i); player.wind = 100; steps(1); if (hint) break; }
      told[name] = hint ? hint.text : null; clear();
    };
    // The first shot: in front of the first toy on the floor, nothing fired.
    {
      reset(); clear(); Fx.clear();
      const e = enemies.filter(t => t.alive && Math.abs(t.y + t.h - floorY) < 2).sort((a, b) => a.x - b.x)[0];
      player.x = e.x - 150; player.y = floorY - player.h; player.vx = player.vy = 0; player.invuln = 99;
      first('fire', Math.ceil((FIRE_TELL + 1) * 60), () => { player.invuln = 99; });
    }
    // An empty gun with fire held.
    calm(); player.spring = 0;
    first('rewind', 90, () => { keys.fire = true; });
    // Falling at the same gap again and again.
    calm(); hint = null;
    for (let i = 0; i < ASSIST_AFTER; i++) noteFall(player.x);
    told.jump = hint ? hint.text : null;
    // At the foot of a climb, going nowhere.
    {
      calm();
      let foot = null;
      for (let c = 0; c < COLS && !foot; c++) for (let r = 0; r < ROWS - 1; r++) {
        if (!climbable(tileAt(c, r))) continue;
        let b = r; while (climbable(tileAt(c, b + 1))) b++;
        const f = b + 1, st = tileAt(c - 1, f);
        if ((solidTile(st) || shelfTile(st)) && !solidTile(tileAt(c - 1, f - 1)) && !solidTile(tileAt(c - 1, f - 2))) { foot = { c, f }; break; }
      }
      if (foot) { player.x = foot.c * TILE - player.w + 2; player.y = foot.f * TILE - player.h; player.vx = player.vy = 0; steps(2); }
      first('climb', Math.ceil((STUCK_SECS + 1) * 60));
    }
    // Sunk in the cushion.
    {
      calm();
      let uc = -1, ur = 0;
      for (let r = -UPPER; r < 0 && uc < 0; r++) for (let c = 0; c < COLS; c++) if (tileAt(c, r) === 'u') { uc = c; ur = r; break; }
      player.x = (uc + 2) * TILE; player.y = ur * TILE - player.h; player.vx = player.vy = 0;
      first('soft', 60, () => { keys.right = true; });
    }
    // Riding a loose pencil.
    {
      calm();
      const r = rollers[0];
      player.x = r.x + r.w / 2 - player.w / 2; player.y = r.y - player.h; player.vx = player.vy = 0;
      first('rolls', Math.ceil((ROCK_TELL + 1.5) * 60));
    }
    return told;
  };

  try {
    // ------------------------------------------- the device's own words --
    {
      input.touch = false; const kb = provoke();
      input.touch = true;  const tp = provoke();
      input.touch = keepTouch;
      const names = Object.keys(kb);
      const missing = names.filter(n => !kb[n] || !tp[n]);
      const kbWrong = names.filter(n => kb[n] && GLYPHS.test(kb[n]));
      const tpWrong = names.filter(n => tp[n] && KEYWORDS.test(tp[n]));
      // ...and each names the button it is about, as a word of its own: the
      // fire and rewind hints the fire button, the jump, climb and pencil
      // hints the jump button, the cushion the direction.
      const NEED = { fire: 'fire', rewind: 'fire', jump: 'jump', climb: 'jump', soft: 'right', rolls: 'jump' };
      const word = (t, w) => new RegExp('(^|\\s)' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\s|$)').test(t || '');
      const unnamed = names.filter(n => !word(kb[n], input.keys[NEED[n]]) || !word(tp[n], WORDS.pads[NEED[n]]));
      rec('words', 'every control hint is given, and names its button in the device\'s own words: keys on a keyboard, pads on touch',
          names.length === 6 && missing.length === 0 && kbWrong.length === 0 && tpWrong.length === 0 && unnamed.length === 0,
          names.map(n => `${n}: "${kb[n]}" / "${tp[n]}"`).join('; ') +
          (missing.length ? ` — NOT GIVEN: ${missing.join(', ')}` : '') +
          (kbWrong.length ? ` — pad glyph on a keyboard: ${kbWrong.join(', ')}` : '') +
          (tpWrong.length ? ` — key name on touch: ${tpWrong.join(', ')}` : '') +
          (unnamed.length ? ` — does not name its button: ${unnamed.join(', ')}` : ''));
    }
    // The words follow the last thing pressed, not the screen type: a key
    // pressed on a touch screen gets key names, a pad touched gets pads - and
    // on a keyboard, the key actually used: fire with Z and the rewind hint
    // says Z, not J (REVIEW-L1-R1, finding 5).
    {
      input.touch = true;
      dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyQ' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyQ' }));
      const afterKey = input.touch;
      const pad = document.querySelector('.pad');
      let afterPad = null;
      if (pad) { pad.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); pad.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); afterPad = input.touch; }
      dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyZ' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyZ' }));
      calm(); player.spring = 0; hint = null;
      for (let i = 0; i < 90 && !hint; i++) { keys.fire = true; steps(1); }
      const zText = hint && hint.text;
      Object.assign(input.keys, keepNames); input.touch = keepTouch; clear();
      rec('words', 'the words follow the last thing pressed: a key gives key names, a pad gives pads, and the key used is the key named',
          afterKey === false && afterPad === true && /(^|\s)Z(\s|$)/.test(zText || ''),
          `after a key: touch words ${afterKey}; after a pad: touch words ${afterPad}; firing with Z, told "${zText}"`);
    }

    // ------------------------------------------------- the first shot --
    // Asked for in front of the first toy, after FIRE_TELL seconds with it
    // in range; not asked for when a shot has been fired; and said where a
    // toy is in range, which is what makes it the right moment.
    {
      const setup = () => {
        reset(); clear(); Fx.clear();
        const e = enemies.filter(t => t.alive && Math.abs(t.y + t.h - floorY) < 2).sort((a, b) => a.x - b.x)[0];
        player.x = e.x - 150; player.y = floorY - player.h; player.vx = player.vy = 0;
        return e;
      };
      const watch = (n, pre) => { let at = null, text = null, dist = null;
        for (let i = 0; i < n; i++) { if (pre) pre(i); player.invuln = 99; player.wind = 100; steps(1);
          if (hint && at === null) { at = i / 60; text = hint.text; dist = Math.min(...enemies.filter(t => t.alive).map(t => Math.abs(cx(t) - cx(player)))); } }
        clear(); return { at, text, dist }; };
      const e = setup(); hint = null;
      const told = watch(Math.ceil((FIRE_TELL + 1) * 60));
      setup(); hint = null;
      const shot = watch(Math.ceil((FIRE_TELL + 1) * 60), i => { keys.fire = i === 0; });
      rec('first shot', `in front of the first toy, nothing fired, he is told which button fires after ${FIRE_TELL}s - and not once a shot is fired`,
          !!told.text && /FIRE/.test(told.text) && told.at >= FIRE_TELL - 0.05 && told.at <= FIRE_TELL + 0.1 && told.dist < FIRE_RANGE &&
          !(shot.text && /FIRE/.test(shot.text)),
          `the toy at col ${Math.floor(e.x / TILE)}: told "${told.text}" after ${told.at === null ? '-' : told.at.toFixed(2)}s, ${Math.round(told.dist)}px from a toy (range ${FIRE_RANGE}); ` +
          `having fired once: told "${shot.text || 'nothing'}"`);
    }

    // ---------------------------------------------------------- pause --
    // Leaving the window pauses it, every held button is let go, nothing
    // moves for real frames, coming back does not start it, and a key does.
    {
      calm();
      const keepStarted = started, raf = window.requestAnimationFrame;
      let r;
      try {
        window.requestAnimationFrame = () => 0; started = true;
        let now = last + 16;
        const run = ms => { const t0 = stats.time; frame(now); now += ms; frame(now); return stats.time - t0; };
        keys.right = true; keys.fire = true;
        dispatchEvent(new Event('blur'));
        const p1 = paused, letGo = !keys.right && !keys.fire;
        const still = run(500);
        dispatchEvent(new Event('focus'));
        const stillAfterFocus = paused && run(500) === 0;
        dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyK' }));
        const back = !paused, moved = run(100);
        dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyP' }));
        const byKey = paused;
        // The key that goes on is swallowed whole, Enter included: a focused
        // button would otherwise be pressed by it (REVIEW-L1-R1, finding 1).
        const enter = new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', cancelable: true });
        dispatchEvent(enter);
        const enterGoes = !paused && enter.defaultPrevented;
        // The pause button gives the focus back once clicked.
        const pb = document.getElementById('pause-btn');
        let unfocused = null;
        if (pb) { pb.focus(); pb.click(); unfocused = document.activeElement !== pb && paused; unpause(); }
        // A tap on a pad that ends a pause presses nothing (finding 2).
        calm(); player.y = floorY - player.h; steps(5);
        pause();
        const jumpPad = document.querySelector('.pad[data-key="jump"]');
        let tapOnly = null;
        if (jumpPad) {
          jumpPad.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
          const y0 = player.y; steps(3);
          // Standing settles by a fraction of a pixel; a jump rises 60.
          tapOnly = !paused && !keys.jump && player.vy > -100 && Math.abs(player.y - y0) < 1;
          jumpPad.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
        }
        unpause();
        r = { p1, letGo, still, stillAfterFocus, back, moved, byKey, enterGoes, unfocused, tapOnly };
      } finally { window.requestAnimationFrame = raf; started = keepStarted; unpause(); clear(); }
      rec('pause', 'leaving the window pauses it and lets go of every button; nothing runs, coming back does not start it, a key does; P pauses',
          r.p1 && r.letGo && r.still === 0 && r.stillAfterFocus && r.back && r.moved > 0 && r.byKey,
          `on blur paused ${r.p1}, buttons let go ${r.letGo}; clock over 0.5s paused +${r.still.toFixed(3)}s; ` +
          `still paused after focus ${r.stillAfterFocus}; a key goes on ${r.back} (clock +${r.moved.toFixed(3)}s); P pauses ${r.byKey}`);
      rec('pause', 'what ends a pause does nothing else: Enter is swallowed, the pause button lets go of the focus, and a tap on ▲ does not jump',
          r.enterGoes && r.unfocused === true && r.tapOnly === true,
          `Enter goes on and is swallowed ${r.enterGoes}; pause button unfocused after its click ${r.unfocused}; ▲ tapped while paused: goes on without jumping ${r.tapOnly}`);
    }

    // ---------------------------------- the page, at a phone's sizes --
    // The real page in a frame: index.html with every script, at 740x360
    // (the size the reviews measured) and 844x390 (a larger phone).
    // Relative to this page's own base, so a copy of the game in a folder of
    // its own (a deliberate break) is measured, not the one at the root.
    const page = async (w, h, touch) => {
      const here = new URL('.', document.baseURI).href;
      let html = await (await fetch(here + 'index.html?' + Date.now())).text();
      if (!/<base /.test(html)) html = html.replace('<head>', `<head><base href="${here}">`);
      const f = document.createElement('iframe');
      f.style.cssText = `position:fixed;left:-3000px;top:0;width:${w}px;height:${h}px;border:0`;
      f.srcdoc = html; document.body.appendChild(f);
      await new Promise(res => { f.onload = res; });
      const d = f.contentDocument;
      d.documentElement.classList.toggle('touch-ui', touch);
      await new Promise(res => setTimeout(res, 50));
      return { f, d, w: f.contentWindow };
    };
    {
      const sizes = [[740, 360], [844, 390]], rows = [];
      let ok = true;
      for (const [w, h] of sizes) {
        const { f, d } = await page(w, h, true);
        // Out of the splash, into the level, as a tap would.
        const sp = d.getElementById('splash'); if (sp) sp.remove();
        const scale = Math.min(w / 640, h / 360), top = (h - 360 * scale) / 2, floorLine = top + 300 * scale;
        const faces = [...d.querySelectorAll('.pad span')].map(s => s.getBoundingClientRect());
        const hits = [...d.querySelectorAll('.pad')].map(b => b.getBoundingClientRect());
        const shown = d.querySelector('.touch') && getComputedStyle(d.querySelector('.touch')).display !== 'none';
        const highest = Math.min(...faces.map(r => r.top));
        const overlap = faces.some((a, i) => faces.some((b, j) => i < j && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom));
        const inside = faces.every(r => r.left >= 0 && r.right <= w && r.bottom <= h);
        const small = hits.filter(r => r.width < 76 || r.height < 96).length + faces.filter(r => r.width < 70 || r.height < 28).length;
        const good = shown && faces.length === 4 && highest >= floorLine && !overlap && inside && small === 0;
        ok = ok && good;
        rows.push(`${w}x${h}: floor line at y ${floorLine.toFixed(0)}, highest face top ${highest.toFixed(0)}, faces ${faces.map(r => `${Math.round(r.width)}x${Math.round(r.height)}`).join(' ')}, hit areas ${hits.map(r => `${Math.round(r.width)}x${Math.round(r.height)}`).join(' ')}${overlap ? ', OVERLAP' : ''}${inside ? '' : ', OFF SCREEN'}${shown ? '' : ', NOT SHOWN'}`);
        f.remove();
      }
      rec('pads', 'on two phone sizes, every pad face sits below the floor line, inside the screen, apart, and each button is a thumb-sized hit area',
          ok, rows.join('; '));
    }
    // The splash shows the three controls, in the words the hints will use.
    {
      const read = async touch => {
        const { f, d } = await page(740, 360, touch);
        const vis = sel => [...d.querySelectorAll(sel)].filter(n => getComputedStyle(n).display !== 'none').map(n => n.textContent.replace(/\s+/g, ' ').trim());
        const r = { controls: vis('.splash .controls'), go: vis('.splash .go') };
        f.remove(); return r;
      };
      const kb = await read(false), tp = await read(true);
      const has = (txt, words) => Object.values(words).every(w => txt.includes(w));
      rec('splash', 'the splash shows the three controls in the device\'s words - the same words the hints use - and how to start',
          kb.controls.length === 1 && tp.controls.length === 1 && has(kb.controls[0], WORDS.keys) && has(tp.controls[0], WORDS.pads) &&
          !GLYPHS.test(kb.controls[0]) && !/SPACE/.test(tp.controls[0]) && /key/i.test(kb.go.join(' ')) && /tap/i.test(tp.go.join(' ')),
          `keyboard: "${kb.controls.join(' / ')}", "${kb.go.join(' / ')}"; touch: "${tp.controls.join(' / ')}", "${tp.go.join(' / ')}"`);
    }
  } finally {
    input.touch = keepTouch; Object.assign(input.keys, keepNames); clear(); reset(); Sfx.muted = wasMuted;
  }

  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  console.log(`${out.length - failures.length}/${out.length} passed`);
  return { passed: out.length - failures.length, of: out.length, failures, lines };
}
