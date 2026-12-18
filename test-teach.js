// ============================================================================
//  test-teach.js - teach it and grade it (CHALLENGE-PLAN.md, stage D;
//  LEVEL1-ROUNDS-PLAN rounds 1 and 2)
//
//  What a player meets before the level asks anything of them:
//    - every hint names the button in the device's own words, and only those;
//    - the first shot is asked for, in front of the first toy, once;
//    - the game pauses when it is left, lets go of every button, and waits;
//    - the touch pads' faces sit below the floor line on two phone sizes;
//    - the splash shows the same three controls in the same words;
//    - a key winds the bar a notch at a time, with a click each;
//    - the rank's table, and the best kept and compared;
//    - the clear screen comes in order, can be skipped, and he goes into the box.
//  Driven through update() and frame() like every other suite; the layout
//  checks load the real page in a frame of a phone's size.
// ============================================================================

// WIND RUNS DOWN (excitement round 8) is a switch, on by default. This
// suite's checks measure the level as it was, so it holds the switch off
// while it runs and puts back what it found; a check of the drain sets it
// on itself. Its button is painted again after, as [drain-switch] paints it.
async function runTeachTests() {
  const keep = settings.drain, keepBoss = settings.boss; settings.drain = false; settings.boss = false;   // round 11: the carousel off, as the drain
  try { return await runTeachTestsAsWas(); }
  finally { settings.drain = keep; settings.boss = keepBoss; const sw = switches.find(s => s.id === 'drain'); if (sw) paintSwitch(sw); }
}
async function runTeachTestsAsWas() {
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
        // Whether the music was playing as the pauses began: a key sent to
        // the page can launch it from the splash, whose cue starts the music
        // a moment later. What is checked is that pausing leaves it as it was.
        var musicBefore = Music.playing;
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
        // ...and going on from a pause leaves the music as it was: never
        // starts music that was not playing when it paused.
        const musicNow = Music.playing === musicBefore;
        r = { p1, letGo, still, stillAfterFocus, back, moved, byKey, enterGoes, unfocused, tapOnly, musicNow };
      } finally { last = performance.now(); window.requestAnimationFrame = raf; started = keepStarted; unpause(); clear(); }   // its own clock put back (REVIEW-L1-R8, S3)
      rec('pause', 'leaving the window pauses it and lets go of every button; nothing runs, coming back does not start it, a key does; P pauses',
          r.p1 && r.letGo && r.still === 0 && r.stillAfterFocus && r.back && r.moved > 0 && r.byKey,
          `on blur paused ${r.p1}, buttons let go ${r.letGo}; clock over 0.5s paused +${r.still.toFixed(3)}s; ` +
          `still paused after focus ${r.stillAfterFocus}; a key goes on ${r.back} (clock +${r.moved.toFixed(3)}s); P pauses ${r.byKey}`);
      rec('pause', 'what ends a pause does nothing else: Enter is swallowed, the pause button lets go of the focus, and a tap on ▲ does not jump',
          r.enterGoes && r.unfocused === true && r.tapOnly === true && r.musicNow === true,
          `Enter goes on and is swallowed ${r.enterGoes}; pause button unfocused after its click ${r.unfocused}; ▲ tapped while paused: goes on without jumping ${r.tapOnly}; the music as it was before the pauses: ${r.musicNow}`);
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
    // ------------------------------------------------- the ratchet (D2) --
    // A key puts the wind back at once, and the bar climbs to it a notch at
    // a time: each notch heard (the spring's click, counted at Sfx itself,
    // not at a counter beside it) and each turning the brass key (its class
    // read off the HUD). A hit takes the bar down at once. Coming back from
    // a collapse is not a key: the bar is full at once, without a click
    // (REVIEW-L1-R2, findings 4 and 7). A key at full wind still turns the
    // key once (finding 8).
    {
      const realRewind = Sfx.rewind; let heard = 0;
      Sfx.rewind = function () { heard++; return realRewind.apply(this, arguments); };
      let r;
      try {
        calm(); paintHud();
        player.wind = 30; steps(1); paintHud();
        const keyEl = document.querySelector('.bkey');
        const p = pickups[0];
        player.x = p.x; player.y = p.y + p.h - player.h; player.vx = player.vy = 0;
        const seen = [hudShown.wind], turns = [keyEl && keyEl.className];
        heard = 0;
        let realAt = null;
        for (let i = 0; i < 45; i++) {
          steps(1); paintHud();
          if (realAt === null && player.wind >= 79) realAt = i;
          if (seen[seen.length - 1] !== hudShown.wind) { seen.push(hudShown.wind); turns.push(keyEl && keyEl.className); }
        }
        const clicks = heard;
        const notches = seen.slice(1).map((v, i) => v - seen[i]);
        const turned = turns.slice(1).every((c, i) => c !== turns[i]);
        const w0 = hudShown.wind; player.invuln = 0; unwind(25, player.x + 50); paintHud();
        const down = hudShown.wind, hitWind = Math.round(player.wind);
        // A collapse, and back at the flag.
        calm(); paintHud(); player.wind = 5; steps(1); paintHud(); player.invuln = 0; unwind(25, player.x + 50);
        for (let i = 0; i < 200 && player.down > 0; i++) steps(1);
        heard = 0; steps(1); paintHud();
        const back = { wind: Math.round(player.wind), bar: hudShown.wind, clicks: heard };
        // A key at full wind.
        calm(); paintHud();
        const p2 = pickups[0]; const k0 = keyEl && keyEl.className; heard = 0;
        player.x = p2.x; player.y = p2.y + p2.h - player.h; player.vx = player.vy = 0;
        steps(2); paintHud();
        const full = { took: p2.taken, turned: keyEl && keyEl.className !== k0, clicks: heard };
        r = { realAt, seen, clicks, notches, turned, w0, down, hitWind, back, full };
      } finally { Sfx.rewind = realRewind; }
      rec('ratchet', 'a key winds the bar where you see and hear it: the wind at once, the bar a notch at a time, a click and a turn of the key on each, a hit down at once; back from a collapse the bar is full at once; a key at full wind still turns',
          r.realAt === 0 && r.seen[0] <= 31 && r.seen[r.seen.length - 1] === 80 && r.notches.length >= 4 && r.clicks === r.notches.length &&
          r.notches.every(n => n > 0 && n <= RATCHET_NOTCH) && r.turned && r.down === r.hitWind && r.down < r.w0,
          `wind 30 + key: real wind ${r.realAt === 0 ? 'at once' : 'after ' + r.realAt + ' frames'}; bar ${r.seen.join(' → ')}, ` +
          `${r.clicks} clicks heard for ${r.notches.length} notches, the key turning on each ${r.turned}; hit: bar ${r.w0} → ${r.down} the same frame`);
      rec('ratchet', 'only a key ratchets: back from a collapse the bar is full at once and silent; a key at full wind turns once',
          r.back.wind === r.back.bar && r.back.clicks === 0 && r.full.took && r.full.turned && r.full.clicks === 1,
          `back at the flag: wind ${r.back.wind}, bar ${r.back.bar}, ${r.back.clicks} clicks; ` +
          `a key at full wind: taken ${r.full.took}, the key turned ${r.full.turned}, ${r.full.clicks} click`);
    }

    // ----------------------------------------------------- the rank (D2) --
    // The table at its corners: everything done in good time is an A; a run
    // that does everything badly is a D; each part counts in the direction it
    // should. And the least a clear can be - the box opens only once its
    // guards are stopped, so the guards and nothing else, no rescue - is no
    // better than a C however clean and quick (REVIEW-L1-R2, finding 1: a
    // C is what running past every toy you can should earn, not more).
    {
      const at = o => runScore(Object.assign({ kills: 0, rescued: 0, deaths: 0, time: 60 }, o));
      const all = at({ kills: enemies.length, rescued: rescues.length, deaths: 0, time: 70 });
      const none = at({ kills: 0, rescued: 0, deaths: 5, time: 200 });
      const mid = at({ kills: 6, deaths: 2, time: 60 });
      const guards = enemies.filter(e => e.guard).length;
      const least = at({ kills: guards, rescued: 0, deaths: 0, time: RANK_FAST });
      const monotone = at({ kills: 7, deaths: 2, time: 60 }).score > mid.score && at({ kills: 6, deaths: 1, time: 60 }).score > mid.score &&
        at({ kills: 6, deaths: 2, time: 55 }).score > mid.score && at({ kills: 6, rescued: 1, deaths: 2, time: 60 }).score > mid.score;
      rec('rank', 'every toy and rescue, no collapse, in 70s is an A; everything badly is a D; each part raises the score; the guards alone, clean and quick, are no better than a C',
          all.rank === 'A' && none.rank === 'D' && monotone && Math.abs(all.parts.toys - 40) < 1e-9 && guards >= 1 && 'CD'.includes(least.rank),
          `all in 70s: ${all.score.toFixed(1)} ${all.rank}; nothing, 5 collapses, 200s: ${none.score.toFixed(1)} ${none.rank}; ` +
          `6 toys, 2 collapses, 60s: ${mid.score.toFixed(1)} ${mid.rank}; one more toy, one fewer collapse, 5s quicker or a rescue each score higher: ${monotone}; ` +
          `only the ${guards} guards, no rescue, no collapse, ${RANK_FAST}s: ${least.score.toFixed(1)} ${least.rank}`);
    }

    // -------------------------------------------- the clear sequence (D2) --
    // Played out a frame at a time from the touch: what is on the screen,
    // what is heard, and when the button to play again appears.
    const keepKey = BEST_KEY;
    try {
      BEST_KEY = 'ts-test-best'; localStorage.removeItem(BEST_KEY);
      const clearIt = () => {
        reset(); clear(); Fx.clear();
        enemies.forEach(e => { e.alive = false; });
        stats.kills = 7; stats.deaths = 2;
        const g = spawn.goal;
        player.x = g.x - 30; player.y = g.y + g.h - player.h; player.vx = player.vy = 0;
        for (let i = 0; i < 90 && state !== 'clear'; i++) { keys.right = true; steps(1); }
        clear();
        return g;
      };
      const texts = () => {
        const seen = [], real = ctx.fillText;
        ctx.fillText = function (t) { seen.push(String(t)); return real.apply(this, arguments); };
        try { drawHud(); } finally { ctx.fillText = real; }
        return seen;
      };
      // HIS PIXELS BELOW THE RIM, not his position (REVIEW-L1-R2, finding 5):
      // the frame drawn with him, against the same frame with him moved far
      // off; what differs inside the box's front, below its rim, is him.
      const belowRim = g => {
        draw();
        const bx = Math.round(g.x - cam.x), by = Math.round(g.y - cam.y) + 4, bw = g.w, bh = Math.max(1, g.h - 4);
        const a = ctx.getImageData(bx, by, bw, bh).data;
        const keepX = player.x; player.x += 400; draw(); const b = ctx.getImageData(bx, by, bw, bh).data; player.x = keepX; draw();
        let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n++;
        return n;
      };
      const heard = [], realSfx = {};
      for (const k of ['levelClear', 'rewind', 'checkpoint']) { realSfx[k] = Sfx[k]; Sfx[k] = function () { heard.push([k, outro ? outro.t : -1]); return realSfx[k].apply(this, arguments); }; }
      let timeline = [], g, hero = [], hidden = 0, inBoxFrames = 0;
      try {
        g = clearIt();
        const firstAt = {};
        for (let i = 0; i <= Math.ceil(OUTRO.end * 60) + 2; i++) {
          const shown = texts();
          const mark = (name, test) => { if (firstAt[name] === undefined && shown.some(test)) firstAt[name] = outro.t; };
          mark('clear', t => t === 'LEVEL CLEAR');
          mark('toys', t => /^toys stopped \d+\/\d+$/.test(t)); mark('rescued', t => /^rescued \d+\/\d+$/.test(t));
          mark('time', t => /^time /.test(t)); mark('collapses', t => /^collapses /.test(t));
          mark('rank', t => /^[ABCD]$/.test(t)); mark('best', t => /best /.test(t)); mark('after', t => /^Level 1 of 1/.test(t));
          if (firstAt.again === undefined && againBtn && againBtn.style.display === 'block') firstAt.again = outro.t;
          hero.push({ t: outro.t, feet: player.y + player.h, top: player.y });
          if (outro.t > OUTRO.hop * 0.6 && outro.t < OUTRO.panel) { inBoxFrames++; hidden += belowRim(g); }
          outroStep(1 / 60);
        }
        timeline = ['clear', 'toys', 'rescued', 'time', 'collapses', 'rank', 'best', 'after', 'again'].map(k => [k, firstAt[k]]);
      } finally { for (const k in realSfx) Sfx[k] = realSfx[k]; }
      const times = timeline.map(([, t]) => t);
      const inOrder = times.every((t, i) => t !== undefined && (i === 0 || t >= times[i - 1]));
      const nothingFirst = timeline[0][1] >= OUTRO.hop;
      const ticks = heard.filter(([k]) => k === 'rewind').length, stamp = heard.find(([k]) => k === 'checkpoint');
      const inBox = hero.some(h => h.t > OUTRO.hop && h.t < OUTRO.pop && h.top > g.y - 8) && hero[hero.length - 1].top < g.y && hero[hero.length - 1].feet > g.y;
      rec('clear', 'the clear screen comes in order - he goes into the box, out of sight below its rim, then LEVEL CLEAR, the stats a line at a time, the rank, the best, what comes next, and last the button to play again',
          inOrder && nothingFirst && ticks === 4 && !!stamp && Math.abs(stamp[1] - OUTRO.rank) < 0.02 && inBox && inBoxFrames > 5 && hidden === 0,
          timeline.map(([k, t]) => `${k} ${t === undefined ? 'NEVER' : t.toFixed(2) + 's'}`).join(', ') +
          `; heard ${heard.map(([k, t]) => k + '@' + t.toFixed(2)).join(' ')}; in the box, then up to the waist: ${inBox}; ` +
          `his pixels on the box below its rim over ${inBoxFrames} frames: ${hidden}`);

      // Skipping: nothing before the room dims; after, a key shows all of it,
      // with only the rank's chime heard; the next R plays again.
      clearIt();
      for (let i = 0; i < 20; i++) outroStep(1 / 60);
      const tEarly = outro.t;
      dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyJ' }));
      const notEarly = outro.t === tEarly && state === 'clear';
      while (outro.t < OUTRO.panel + 0.05) outroStep(1 / 60);
      const sk = []; const keep2 = { r: Sfx.rewind, c: Sfx.checkpoint };
      Sfx.rewind = function () { sk.push('click'); return keep2.r.apply(this, arguments); };
      Sfx.checkpoint = function () { sk.push('chime'); return keep2.c.apply(this, arguments); };
      try { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR' })); } finally { Sfx.rewind = keep2.r; Sfx.checkpoint = keep2.c; }
      const skipped = state === 'clear' && outro && outro.t >= OUTRO.end && againBtn.style.display === 'block' && texts().some(t => /^Level 1 of 1/.test(t));
      dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR' }));
      const again = state === 'play';
      rec('clear', 'a key before the room dims does not skip; after, it skips to the end with only the rank\'s chime; R then plays again',
          notEarly && skipped && sk.join(' ') === 'chime' && again,
          `a key ${tEarly.toFixed(2)}s in: skipped ${!notEarly}; a key after the dim: all shown ${skipped}, heard "${sk.join(' ')}"; R again: playing ${again}`);

      // THE BEST, kept on this device: the quickest clear and the best score
      // apart, named apart; "NEW BEST RANK" only when the letter rises; a
      // stored record that is not a whole best is no best; with storage
      // blocked, nothing is claimed.
      const bestLine = () => { clearIt(); while (outro.t < OUTRO.panel) outroStep(1 / 60); outroSkip(); return texts().find(t => /best/.test(t)) || ''; };
      // An old best quicker than any clear here (they take a fraction of a second), at a D.
      localStorage.setItem(BEST_KEY, JSON.stringify({ time: 0.01, score: 5, rank: 'D' }));
      const line1 = bestLine();
      const kept = JSON.parse(localStorage.getItem(BEST_KEY));
      // The same letter again, a higher score inside it.
      localStorage.setItem(BEST_KEY, JSON.stringify({ time: 0.01, score: kept.score - 1, rank: kept.rank }));
      const line2 = bestLine();
      // Records that are not a whole best: each clear still reaches its end.
      const bad = [{ score: 50, rank: 'C' }, { time: null, score: 50, rank: 'C' }, { time: 'x', score: 50, rank: 'C' }, { time: 3, score: 50, rank: 'Q' }];
      const survived = bad.map(b => { localStorage.setItem(BEST_KEY, JSON.stringify(b)); try { const l = bestLine(); return outro.t >= OUTRO.end && /NEW BEST TIME AND RANK/.test(l); } catch (e) { return false; } });
      const realGet = Storage.prototype.getItem, realSet = Storage.prototype.setItem;
      let line3 = '';
      try {
        Storage.prototype.getItem = () => { throw new Error('blocked'); };
        Storage.prototype.setItem = () => { throw new Error('blocked'); };
        line3 = bestLine();
      } finally { Storage.prototype.getItem = realGet; Storage.prototype.setItem = realSet; }
      rec('best', 'your best is kept, time and rank apart and named apart; NEW BEST RANK only when the letter rises; a broken record is no best; storage blocked claims nothing',
          kept.time === 0.01 && kept.rank !== 'D' && /NEW BEST RANK/.test(line1) && !/TIME/.test(line1) && /best time 0\.0s · best rank /.test(line1) &&
          !/NEW/.test(line2) && survived.every(Boolean) && !/NEW/.test(line3) && /cannot be kept/.test(line3),
          `stored 0.01s / D, then a clear: kept ${JSON.stringify(kept)}, said "${line1}"; the same letter again: "${line2}"; ` +
          `broken records reach the end: ${survived.join(' ')}; storage blocked: "${line3}"`);
    } finally { localStorage.removeItem('ts-test-best'); BEST_KEY = keepKey; }

    // ------------------------------------------- small text (round 5) --
    // Every word the canvas draws, at 640x360, is 11 px or larger: along the
    // level with a hint up, on the pause screen and on the clear screen at
    // its end (LEVEL1-ROUNDS-PLAN, "done" item 8). The font is read as each
    // word is drawn.
    {
      const sizes = [], realFT = ctx.fillText;
      ctx.fillText = function (t) { const m = /(\d+(?:\.\d+)?)px/.exec(ctx.font); sizes.push({ t: String(t), px: m ? +m[1] : 0 }); return realFT.apply(this, arguments); };
      const keepStarted = started;
      try {
        for (let x = 0; x <= WORLD_W - W; x += W) { reset(); cam.x = x; say('HOLD  SPACE  TO JUMP'); draw(); }
        reset(); started = true; pause(); draw(); unpause();
        reset(); enemies.forEach(e => { e.alive = false; }); state = 'clear'; outro = null; beginOutro(); outro.t = OUTRO.end; outro.best = { time: 50, score: 50, rank: 'C' }; outro.stored = true; draw();
      } finally { ctx.fillText = realFT; started = keepStarted; unpause(); reset(); }
      const small = sizes.filter(z => z.px < 11);
      rec('text', 'every word drawn on the canvas is 11 px or larger: in play, paused, and on the clear screen',
          sizes.length > 10 && small.length === 0,
          `${sizes.length} words drawn, smallest ${Math.min(...sizes.map(z => z.px))}px` + (small.length ? ` — UNDER 11: ${[...new Set(small.map(z => '"' + z.t + '" ' + z.px + 'px'))].join(', ')}` : ''));
    }
    // ------------------------------- what the cold review missed (round 7) --
    // THE FIRST CLIMB IS TOLD WHEN IT IS MET (REVIEW-L1-R6, S1): at the foot
    // of the leg, pushing into it as every new player does, he is told within
    // half a second, and the words name the arrow to let go of as well as the
    // jump; told once a run, not again on the next climb.
    {
      calm();
      let foot = null;
      for (let c = 0; c < COLS && !foot; c++) for (let r = 0; r < ROWS - 1; r++) {
        if (!climbable(tileAt(c, r))) continue;
        let b = r; while (climbable(tileAt(c, b + 1))) b++;
        const f = b + 1, st = tileAt(c - 1, f);
        if ((solidTile(st) || shelfTile(st)) && !solidTile(tileAt(c - 1, f - 1))) { foot = { c, f }; break; }
      }
      player.x = foot.c * TILE - player.w - 2; player.y = foot.f * TILE - player.h; player.vx = player.vy = 0; player.facing = 1; steps(2);
      hint = null; let at = null, text = null;
      for (let i = 0; i < 90 && at === null; i++) { keys.right = true; player.wind = 100; steps(1); if (hint) { at = i / 60; text = hint.text; } }
      clear();
      const atFoot = !!climbAt(player);
      hint = null; for (let i = 0; i < 30; i++) { keys.left = true; steps(1); } clear(); for (let i = 0; i < 30; i++) { keys.right = true; steps(1); } clear();
      const again = hint && hint.text;
      rec('climb', 'at the foot of the first climb, pushing into it, he is told at once: let go of the arrow, PRESS AND HOLD jump (a press grabs, the hold climbs) - and only once',
          atFoot && at !== null && at < 0.6 && text.includes(btn('right')) && text.includes(btn('jump')) && /LET GO/.test(text) && /PRESS/.test(text) && /HOLD/.test(text) && !again,
          `at col ${foot.c}: told "${text}" after ${at === null ? '-' : at.toFixed(2)}s of pushing in; at a climb ${atFoot}; back again: ${again ? '"' + again + '"' : 'nothing'}`);
    }
    // THE RUN-DOWN TOY IS SAID FOR WHAT IT IS (S2), once, passing near it;
    // not when it is already wound.
    {
      const near = freed => {
        calm(); const t = rescues[0]; t.freed = freed;
        player.x = cx(t) - 400; player.y = GROUND_ROW * TILE - player.h; player.vx = player.vy = 0; steps(2);
        // Every say() counted as it is said (REVIEW-L1-R7: collecting the
        // distinct texts could not tell once from every frame).
        hint = null; const said = [], realSay = say;
        // eslint-disable-next-line no-global-assign
        say = function (txt) { said.push(txt); return realSay.apply(this, arguments); };
        try { for (let i = 0; i < 70; i++) { player.x += 8; player.wind = 100; player.invuln = 99; steps(1); } }
        finally { /* eslint-disable-next-line no-global-assign */ say = realSay; }
        clear(); return said;
      };
      const unwound = near(false), wound = near(true);
      reset();
      rec('rescue', 'passing the run-down toy, he is told once what it is; once it is wound, nothing',
          unwound.filter(t => /RUN DOWN/.test(t)).length === 1 && !wound.some(t => /RUN DOWN/.test(t)),
          `unwound: ${unwound.map(t => '"' + t + '"').join(', ') || 'nothing'}; wound: ${wound.map(t => '"' + t + '"').join(', ') || 'nothing'}`);
    }
    // HINTS THAT CLEAR ONCE DONE (excitement round 2): a hint followed is
    // gone within HINT_CLEAR of the frame it is followed; one not followed
    // stands its full 4.5 s. Three hints, each driven by its own action:
    // the first shot (fire pressed), the rewind (fire let go, a shot wound
    // back) and the run-down toy (bumped and wound).
    {
      const shown = () => !!hint && stats.time < hint.until;
      // Seconds from `act` starting until the hint is gone (null if it stays
      // past 6 s); `act(i)` is called each frame.
      const until = act => { let n = 0; for (; n < 360 && shown(); n++) { player.wind = 100; player.invuln = 99; act(n); steps(1); } clear(); return shown() ? null : n / 60; };
      const res = {};
      // The first shot.
      const atToy = () => { reset(); clear(); Fx.clear();
        const e = enemies.filter(t => t.alive && Math.abs(t.y + t.h - floorY) < 2).sort((a, b) => a.x - b.x)[0];
        player.x = e.x - 150; player.y = floorY - player.h; player.vx = player.vy = 0; hint = null;
        for (let i = 0; i < Math.ceil((FIRE_TELL + 1) * 60) && !hint; i++) { player.invuln = 99; player.wind = 100; steps(1); }
        return hint && hint.text; };
      res.fireText = atToy(); res.fire = until(i => { keys.fire = i === 0; });
      res.fireIdle = (atToy(), until(() => {}));
      // The rewind: fire held on an empty gun, then let go.
      const dry = () => { calm(); player.spring = 0; hint = null; for (let i = 0; i < 90 && !hint; i++) { keys.fire = true; steps(1); } return hint && hint.text; };
      res.rewindText = dry(); keys.fire = false; res.rewind = until(() => {});
      res.rewindHeld = (dry(), until(() => { keys.fire = true; }));
      // The run-down toy, bumped: put on it once the hint is up.
      { calm(); const t = rescues[0]; player.x = cx(t) - 400; player.y = floorY - player.h; hint = null;
        for (let i = 0; i < 80 && !hint; i++) { player.x += 8; player.wind = 100; player.invuln = 99; steps(1); }
        res.rescueText = hint && hint.text;
        res.rescue = until(i => { if (i === 0) { t.freed = true; } }); }
      // The gap (REVIEW-EX-R2 S1): fallen in three times at the first floor
      // gap, so the jump hint is up. Standing back at the spawn is not
      // jumping it; standing on the floor past its far edge is.
      {
        let g0 = -1, g1 = -1;
        for (let c = 1; c < COLS && g1 < 0; c++) {
          if (g0 < 0 && tileAt(c, GROUND_ROW) !== '#' && tileAt(c - 1, GROUND_ROW) === '#') g0 = c;
          else if (g0 >= 0 && tileAt(c, GROUND_ROW) === '#') g1 = c;
        }
        const fallen = () => { calm(); hint = null; for (let i = 0; i < ASSIST_AFTER; i++) noteFall(g0 * TILE + 10); return hint && hint.text; };
        const stand = c => { player.x = c * TILE + 1; player.y = floorY - player.h; player.vx = player.vy = 0; };
        res.gapAt = g0 + '-' + (g1 - 1);
        res.jumpText = fallen(); stand(3);
        res.jumpIdle = until(() => {});
        fallen(); stand(g0 - 2);
        res.jumpLip = until(() => {});
        fallen(); stand(3);
        res.jump = until(i => { if (i === 30) stand(g1 + 1); });
        if (res.jump !== null) res.jump = Math.max(0, res.jump - 0.5);
      }
      reset();
      // Four frames over: the action lands a frame after the press (a shot, a
      // rewind click) and the hint reads it at the top of the next update.
      const SLACK = 4 / 60 + 1e-9;
      const okDone = x => x !== null && x <= HINT_CLEAR + SLACK;
      const okStay = x => x === null || x >= 4.4;
      rec('hints', `a hint followed clears within ${HINT_CLEAR} s - fire pressed, the gun rewound, the toy wound, the gap jumped - and one not followed stays`,
          /FIRE/.test(res.fireText || '') && okDone(res.fire) && okStay(res.fireIdle) &&
          /REWIND/.test(res.rewindText || '') && res.rewind !== null && res.rewind <= REWIND_STEP + HINT_CLEAR + SLACK && (res.rewindHeld === null || res.rewindHeld >= 4.4) &&
          /RUN DOWN/.test(res.rescueText || '') && okDone(res.rescue) &&
          /JUMP/.test(res.jumpText || '') && okStay(res.jumpIdle) && okStay(res.jumpLip) && okDone(res.jump),
          `fire: "${res.fireText}" gone ${res.fire} s after the press, ${res.fireIdle === null ? 'still up' : res.fireIdle + ' s'} with none; ` +
          `rewind: "${res.rewindText}" gone ${res.rewind} s after letting go, ${res.rewindHeld === null ? 'still up' : res.rewindHeld + ' s'} held; ` +
          `run-down toy: "${res.rescueText}" gone ${res.rescue} s after it was wound; ` +
          `the gap at cols ${res.gapAt}: "${res.jumpText}" ${res.jumpIdle === null ? 'still up' : 'gone after ' + res.jumpIdle + ' s'} standing at the spawn, ` +
          `${res.jumpLip === null ? 'still up' : 'gone after ' + res.jumpLip + ' s'} on the near lip, gone ${res.jump} s after standing past it`);
    }
    // BACK AT A FLAG, THE FIRST MOMENT IS SAFE (S4): from where each flag
    // puts him, running on, no pin in the first 0.4 s - at flag 1 there was
    // one 40 px off, a fifth of a second, and a respawn is when you look ahead.
    {
      // Where respawn() itself puts him (REVIEW-L1-R7: the formula was copied).
      const rows = spawn.checks.map((c, i) => {
        reset(); spawn.at = i; respawn();
        const x = player.x + player.w, r = Math.floor((player.y + player.h) / TILE) - 1;
        let d = Infinity;
        for (let col = Math.floor(x / TILE); col < Math.floor(x / TILE) + 20; col++) if (tileAt(col, r) === '^') { d = col * TILE - x; break; }
        return { at: Math.floor(c.flagX / TILE), d };
      });
      reset();
      const safe = RUN * 0.4;
      // ...and the first key lies between where flag 1 puts him and its pin, so
      // a run from the flag takes it before the hazard (REVIEW-L1-R8, N2).
      reset(); spawn.at = 0; respawn();
      const x1 = player.x, pinC = (() => { let c = Math.floor(x1 / TILE); while (c < COLS && tileAt(c, GROUND_ROW - 1) !== '^') c++; return c; })();
      const keyBetween = pickups.some(p => p.x >= x1 && p.x + p.w <= pinC * TILE && Math.abs(p.y + p.h - GROUND_ROW * TILE) < TILE);
      reset();
      rec('respawn', `from every flag, running on, the first pin is more than 0.4 s away (${safe.toFixed(0)} px at a run)`,
          rows.every(q => q.d > safe) && keyBetween, `first key between flag 1 and its pin: ${keyBetween}; ` + rows.map(q => `flag at col ${q.at}: ${q.d === Infinity ? 'no pin in 20 tiles' : q.d + 'px to the first pin'}`).join('; '));
    }
    // THE CARD SAYS WHAT WOULD LIFT THE RANK MOST (S3): whichever part has the
    // most points still to win.
    {
      const lever = o => { const s = Object.assign({ kills: enemies.length, rescued: rescues.length, deaths: 0, time: 40 }, o); return rankLever(runScore(s), s); };
      // The lever reads stats.time for its wording, so the time is set there too.
      const at = (o, tm) => lever(Object.assign({ time: tm }, o));
      const slow = at({}, 200), soon = at({}, 70), few = at({ kills: 3 }, 40), lost = at({ deaths: 6 }, 40), alone = at({ rescued: 0 }, 40);
      rec('rank', 'the clear card names the part that would lift the rank most: time, toys, collapses or the run-down toy',
          new RegExp(`under ${RANK_SLOW}s`).test(slow) && /quicker/.test(soon) && new RegExp(`stop the ${enemies.length - 3} toys`).test(few) && /fewer collapses/.test(lost) && /run-down toy/.test(alone),
          `all but time, 200s: "${slow}"; 70s: "${soon}"; all but toys: "${few}"; all but collapses: "${lost}"; all but the rescue: "${alone}"`);
    }
    // --------------------------------- the music and the pause (round 5) --
    // Pausing stops the music and going on starts it again (REVIEW-L1-R5,
    // N2); and a pause before the music has come in after the jingle does
    // not lose it for the run (S1): the cue that would start it, falling
    // while paused, leaves it to come in when play goes on.
    {
      const keepStarted = started, keepOn = Audio2.musicOn;
      let r;
      try {
        Sfx.init(); reset(); started = true; Audio2.musicOn = true;
        Music.start(); const was = Music.playing;
        pause(); const stopped = !Music.playing; unpause(); const back = Music.playing;
        Music.stop(); reset();
        pause(); musicCue(); const notYet = !Music.playing; unpause(); const late = Music.playing;
        r = { was, stopped, back, notYet, late };
      } finally { Music.stop(); unpause(); started = keepStarted; Audio2.musicOn = keepOn; reset(); }
      rec('music', 'pausing stops the music and going on starts it; paused before it first comes in, it comes in when play goes on',
          r.was && r.stopped && r.back && r.notYet && r.late,
          `playing ${r.was}; paused: stopped ${r.stopped}; on again: playing ${r.back}; its first cue while paused: held ${r.notYet}, playing once going on ${r.late}`);
    }
    // A CLOCK THAT GOES BACK runs nothing backwards (REVIEW-L1-R8, S3): a frame
    // with a timestamp behind the last one is a frame of no time.
    {
      const keepStarted = started, raf = window.requestAnimationFrame, keepLast = last;
      let dts;
      try {
        window.requestAnimationFrame = () => 0; reset(); started = true;
        const lock0 = art.lock; const t0 = stats.time;
        frame(keepLast + 2000); const a1 = artDt;
        frame(keepLast + 1000); const a2 = artDt;
        dts = { a1, a2, lock: art.lock - lock0, back: stats.time - t0 };
      } finally { window.requestAnimationFrame = raf; started = keepStarted; last = performance.now(); reset(); }
      rec('clock', 'a frame whose timestamp is behind the last one is a frame of no time: nothing runs backwards',
          dts.a2 === 0 && dts.a1 >= 0 && dts.lock <= 0.05 + 1e-9,
          `a frame 1 s behind the last: art step ${dts.a2}s (the frame before it ${dts.a1}s); art lock grew by ${dts.lock.toFixed(3)}s`);
    }
    // ---------------------------------------- screen shake off (round 5) --
    // Switched off, a shake in flight moves nothing; switched on, it does.
    // H on the pause screen switches it without going on, and it is kept.
    {
      const keepShake = settings.shake, keepStarted = started;
      let on = 0, off = 0, viaH, still, kept;
      try {
        // Read off the frame itself (REVIEW-L1-R5, N1: the helper alone was
        // measured, and draw() could ignore it): the world's translation in
        // draw(), against the camera's.
        // The world's translation is the one within a shake of -cam.x.
        const moved = () => { let m = null; const realT = ctx.translate; ctx.translate = function (x, y) { const dx = x + Math.round(cam.x); if (m === null && Math.abs(dx) <= 10) m = Math.abs(dx) + Math.abs(y + Math.round(cam.y)); return realT.apply(this, arguments); }; try { draw(); } finally { ctx.translate = realT; } return m === null ? 999 : m; };
        settings.shake = true; Fx.clear(); Fx.shake(4, 0.5, 0, 1);
        for (let i = 0; i < 10; i++) { on = Math.max(on, moved()); Fx.held(1 / 60); update(1 / 60); }
        settings.shake = false; Fx.clear(); Fx.shake(4, 0.5, 0, 1);
        for (let i = 0; i < 10; i++) { off = Math.max(off, moved()); Fx.held(1 / 60); update(1 / 60); }
        reset(); started = true; settings.shake = true; pause();
        dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyH', cancelable: true }));
        viaH = settings.shake === false; still = paused;
        try { kept = localStorage.getItem('ts-shake'); } catch (e) { kept = 'blocked'; }
      } finally {
        unpause(); started = keepStarted; settings.shake = keepShake; Fx.clear();
        try { localStorage.setItem('ts-shake', keepShake ? '1' : '0'); } catch (e) { /* blocked */ }
      }
      rec('shake', 'with screen shake off a shake moves nothing; H on the pause screen switches it, stays paused, and is kept',
          on > 0 && off === 0 && viaH && still && kept === '0',
          `shake on: up to ${on}px; off: ${off}px; H while paused: switched ${viaH}, still paused ${still}, kept "${kept}"`);
    }
    // ------------------------- the pause screen's switches (excitement r0) --
    // A switch the game adds is on until this device says off; it shows on
    // the pause screen only, under the shake switch; its key switches it
    // while paused without going on; a tap on it switches it without going
    // on; and what it was left at is what the next load reads.
    {
      const keepStarted = started, KEY = 'ts-sw-probe';
      const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return 'blocked'; } };
      const shown = el => !!el && getComputedStyle(el).display !== 'none' && el.getClientRects().length > 0;
      let r = {};
      try {
        try { localStorage.removeItem(KEY); } catch (e) { /* blocked */ }
        const sw = addSwitch('probe', 'Probe', 'KeyY');
        const box = document.getElementById('options');
        r.fresh = settings.probe === true;
        r.under = !!box && box.firstElementChild && box.firstElementChild.id === 'shake-btn' && sw.btn.parentNode === box && sw.btn.previousElementSibling != null;
        reset(); started = true;
        r.hiddenInPlay = !shown(sw.btn);
        pause();
        r.shownPaused = shown(sw.btn) && /Probe: on/.test(sw.btn.textContent);
        dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyY', cancelable: true }));
        r.viaKey = settings.probe === false && paused && read() === '0' && /Probe: off/.test(sw.btn.textContent);
        sw.btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        sw.btn.click();
        r.viaTap = settings.probe === true && paused && read() === '1';
        toggleSwitch(sw);
        dropSwitch('probe');
        addSwitch('probe', 'Probe', 'KeyY');
        r.kept = settings.probe === false;
        let clash = false; try { addSwitch('probe2', 'Probe 2', 'KeyH'); } catch (e) { clash = true; }
        r.noClash = clash && !switches.some(s => s.id === 'probe2');
      } finally {
        unpause(); dropSwitch('probe'); dropSwitch('probe2'); started = keepStarted; reset();
        try { localStorage.removeItem(KEY); } catch (e) { /* blocked */ }
      }
      rec('switches', 'a pause-screen switch: on by default, shown only paused under shake, switched by its key or a tap without going on, kept on the device',
          Object.values(r).length === 8 && Object.values(r).every(Boolean),
          Object.entries(r).map(([k, v]) => `${k} ${v}`).join(', '));
    }
    // ROUND 8'S SWITCH: wind runs down, on the pause screen as the
    // mechanism above makes every switch, on unless this device said off,
    // and U switches it while paused. What the device kept is put back.
    {
      const keepStarted = started, KEY = 'ts-sw-drain', keepSet = settings.drain;
      const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return 'blocked'; } };
      const kept = read();
      let sw = switches.find(s => s.id === 'drain');
      let r = {};
      try {
        r.there = !!sw && sw.code === 'KeyU' && sw.label === 'Wind runs down' && !!sw.btn && sw.btn.parentNode === document.getElementById('options');
        // On for a device that never said: taken back and added again as the
        // game adds it, with nothing kept (the suite holds it off meanwhile).
        try { localStorage.removeItem(KEY); } catch (e) { /* blocked */ }
        // Back in its own place in the list after, not at the end of it
        // (REVIEW-EX-R8 m4).
        const box = sw.btn.parentNode, after = sw.btn.nextSibling, at = [...box.children].indexOf(sw.btn);
        // ...with its own change (round 12, S6), or every check after this one
        // would run a game whose drain switch had lost it.
        const ch = sw.change; dropSwitch('drain'); sw = addSwitch('drain', 'Wind runs down', 'KeyU', ch ? { change: ch } : {});
        if (box) box.insertBefore(sw.btn, after);
        r.inPlace = [...box.children].indexOf(sw.btn) === at;
        r.onUnlessOff = settings.drain === true;
        // And the game's own default, not addSwitch's (REVIEW-EX-R8 m2): the
        // real page, freshly loaded with nothing kept, has the drain on and
        // says so on its pause screen.
        {
          const { f, d, w } = await page(740, 360, false);
          try { r.shipsOn = w.eval('settings.drain') === true && /^Wind runs down: on/.test((d.getElementById('sw-drain-btn') || {}).textContent || ''); }
          finally { f.remove(); }
        }
        reset(); started = true; pause();
        settings.drain = true; paintSwitch(sw);
        r.reads = /^Wind runs down: on/.test(sw.btn.textContent) && (input.touch || /\(U\)$/.test(sw.btn.textContent));
        dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyU', cancelable: true }));
        r.viaU = settings.drain === false && paused && read() === '0' && /Wind runs down: off/.test(sw.btn.textContent);
      } catch (e) { r.threw = false; r.err = String(e); }
      finally {
        unpause(); started = keepStarted; settings.drain = keepSet; if (sw) paintSwitch(sw); reset();
        try { if (kept === null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, kept); } catch (e) { /* blocked */ }
      }
      rec('drain-switch', 'the pause screen has "Wind runs down: on (U)", on unless this device said off (the game ships it on), and U switches it while paused',
          Object.keys(r).length === 6 && Object.values(r).every(v => v === true),
          Object.entries(r).map(([k, v]) => `${k} ${v}`).join(', '));
    }
    // ---------------------------------- reasons to play well (round 10) --
    // REVIEW-L1-EXCITEMENT §8 M2. A test BEST_KEY throughout. The figures are
    // the plan's (2.0 s since round 10b, five flags), as numbers.
    {
      const keepKey10 = BEST_KEY;
      const nameText = () => { paintHud(); const n = hudEl && hudEl.querySelector('.name'); return n ? n.textContent : 'NO HUD'; };
      const nameClass = () => { const n = hudEl && hudEl.querySelector('.name'); return n ? n.className : ''; };
      // Every toy asleep, then the flags touched in turn at 10 s apart, then
      // the toy box: the clear runs to its end, which keeps the best.
      const touchFlags = (kills, deaths, late = 0, toys = 0) => {
        reset(); clear(); Fx.clear(); enemies.forEach(e => { e.alive = false; }); grace = 0;
        const seen = [];
        spawn.checks.forEach((c, i) => {
          stats.time = 10 * (i + 1) + late; stats.kills = Array.isArray(toys) ? toys[i] : toys; player.x = c.x + c.w / 2 - player.w / 2; player.y = c.y + c.h - player.h; player.vx = player.vy = 0; player.invuln = 99;
          steps(1);
          const at = stats.time, shown = nameText(), cls = nameClass();
          stats.time = at + 1.9; const still = nameText();
          stats.time = at + 2.1; const gone = nameText();
          stats.time = at;
          seen.push({ shown, cls, still, gone });
        });
        stats.kills = kills; stats.deaths = deaths;
        const g = spawn.goal;
        player.x = g.x - 30; player.y = g.y + g.h - player.h; player.vx = player.vy = 0;
        for (let i = 0; i < 90 && state !== 'clear'; i++) { keys.right = true; steps(1); }
        clear();
        while (outro && outro.t < OUTRO.panel) outroStep(1 / 60);
        outroSkip();
        return seen;
      };
      try {
        BEST_KEY = 'ts-test-best'; localStorage.removeItem(BEST_KEY);
        // [splits]
        const first = touchFlags(0, 1);
        const stored = JSON.parse(localStorage.getItem(BEST_KEY) || 'null');
        const second = touchFlags(0, 1);
        // Behind, then ahead, by a second at every flag (REVIEW-EX-R10 M1):
        // the sign and the colour, read, not just the same run replayed.
        const behind = touchFlags(0, 1, 1.0), ahead = touchFlags(0, 1, -1.0);
        const signedOk = behind.every((r, i) => r.shown === 'flag ' + (i + 1) + '  +1.0' && /slower/.test(r.cls)) &&
                         ahead.every((r, i) => r.shown === 'flag ' + (i + 1) + '  \u22121.0' && /faster/.test(r.cls));
        // ROUND 10b: green only with at least the best's toys BY THAT FLAG.
        // The best stops 1, 2, 3, 4, 5 toys by the five flags, rising as a
        // real run does (REVIEW-EX-R10B M1: a constant count let a rule that
        // read the first flag's count pass). Against it, a second ahead:
        // with 1, 1, 3, 3, 5 - green, white, green, white, green; with
        // fewer at every flag - white; with as many - green. A slower run
        // leaves the best's splits and toys as they were (M1: a slower run
        // writing its own counts passed). A best from before round 10b
        // (splits, no toy counts): a second ahead is white, a second behind
        // pale red, and the slower run gives it no counts.
        localStorage.removeItem(BEST_KEY);
        touchFlags(5, 1, 0, [1, 2, 3, 4, 5]);
        const withToys = localStorage.getItem(BEST_KEY), storedToys = JSON.parse(withToys || 'null');
        const mixed = touchFlags(5, 1, -1.0, [1, 1, 3, 3, 5]);
        localStorage.setItem(BEST_KEY, withToys);
        const fewer = touchFlags(0, 1, -1.0, [0, 1, 2, 3, 4]);
        localStorage.setItem(BEST_KEY, withToys);
        const asMany = touchFlags(5, 1, -1.0, [1, 2, 3, 4, 5]);
        localStorage.setItem(BEST_KEY, withToys);
        touchFlags(5, 1, 1.0, [5, 5, 5, 5, 5]);
        const afterSlow = JSON.parse(localStorage.getItem(BEST_KEY) || 'null');
        const slowKept = !!afterSlow && JSON.stringify(afterSlow.toys) === JSON.stringify(storedToys.toys) && JSON.stringify(afterSlow.splits) === JSON.stringify(storedToys.splits);
        const legacy = JSON.stringify(Object.assign({}, storedToys, { toys: undefined }));
        localStorage.setItem(BEST_KEY, legacy);
        const oldAhead = touchFlags(5, 1, -1.0, 5);
        localStorage.setItem(BEST_KEY, legacy);
        const oldBehind = touchFlags(5, 1, 1.0, 5);
        const oldAfter = JSON.parse(localStorage.getItem(BEST_KEY) || 'null'), oldStaysBare = !!oldAfter && oldAfter.toys === undefined;
        const white = r => /\blevel\b/.test(r.cls) && !/faster|slower/.test(r.cls);
        const mixedWant = ['faster', 'level', 'faster', 'level', 'faster'];
        const toysOk = storedToys && JSON.stringify(storedToys.toys) === '[1,2,3,4,5]' && slowKept && oldStaysBare &&
          mixed.every((r, i) => r.shown === 'flag ' + (i + 1) + '  \u22121.0' && (mixedWant[i] === 'level' ? white(r) : /faster/.test(r.cls))) &&
          fewer.every((r, i) => r.shown === 'flag ' + (i + 1) + '  \u22121.0' && white(r)) &&
          asMany.every((r, i) => r.shown === 'flag ' + (i + 1) + '  \u22121.0' && /faster/.test(r.cls)) &&
          oldAhead.every((r, i) => r.shown === 'flag ' + (i + 1) + '  \u22121.0' && white(r)) &&
          oldBehind.every((r, i) => r.shown === 'flag ' + (i + 1) + '  +1.0' && /slower/.test(r.cls));
        localStorage.setItem(BEST_KEY, JSON.stringify({ time: 50, score: 50, rank: 'C' }));
        reset(); stats.time = 3; flagSplit(0); const oldRec = nameText();
        const fives = spawn.checks.length === 5;
        const firstOk = first.length === 5 && first.every((r, i) => new RegExp('^flag ' + (i + 1) + '  \\d+\\.\\ds$').test(r.shown) && r.still === r.shown && r.gone === LEVEL.name);
        const secondOk = second.length === 5 && second.every((r, i) => r.shown === 'flag ' + (i + 1) + '  \u00b10.0' && /faster/.test(r.cls) && r.still === r.shown && r.gone === LEVEL.name);
        const storedOk = stored && Array.isArray(stored.splits) && stored.splits.length === 5 && stored.splits.every(Number.isFinite);
        rec('splits', 'each flag shows its split for 2.0 s in the name\'s place: the time on a first run, against your best\'s split after ("\u00b10.0" for the same run, "+1.0" slower a second behind, "\u22121.0" faster a second ahead); green only with at least the best\'s toys by that flag, else plain white (round 10b), and white against a best with no toy counts; the best keeps the 5 splits and toys; a best with no splits still counts',
            fives && firstOk && storedOk && secondOk && signedOk && toysOk && /^flag 1  3\.0s$/.test(oldRec) && readBest() !== null,
            `flags ${spawn.checks.length}; first run: ${first.map(r => '"' + r.shown + '"/' + (r.still === r.shown) + '/"' + r.gone + '"').join(' ')}; ` +
            `stored ${stored && JSON.stringify(stored.splits)}; second: ${second.map(r => '"' + r.shown + '" ' + r.cls).join(', ')}; ` +
            `a second behind: ${behind.map(r => '"' + r.shown + '" ' + r.cls.replace('name split ', '')).join(', ')}; a second ahead: ${ahead.map(r => '"' + r.shown + '" ' + r.cls.replace('name split ', '')).join(', ')}; a best with no splits: "${oldRec}"; ` +
            `toys stored ${storedToys && JSON.stringify(storedToys.toys)}; 1,1,3,3,5 ahead: ${mixed.map(r => r.cls.replace('name split ', '')).join(',')}; after a slower run toys ${afterSlow && JSON.stringify(afterSlow.toys)}, splits kept ${slowKept}; old best after a slower run: toys ${oldAfter && JSON.stringify(oldAfter.toys)}; fewer: ${fewer.map(r => '"' + r.shown + '" ' + r.cls.replace('name split ', '')).join(', ')}; as many: ${asMany.map(r => r.cls.replace('name split ', '')).join(',')}; ` +
            `old best ahead: ${oldAhead.map(r => r.cls.replace('name split ', '')).join(',')}; old best behind: ${oldBehind.map(r => r.cls.replace('name split ', '')).join(',')}`);

        // [marks]
        const marks = () => {
          const seen = [], real = ctx.fillText;
          ctx.fillText = function (t, x, y) { seen.push({ t: String(t), y, gold: ctx.fillStyle === '#ffd36e', px: +((/(\d+)px/.exec(ctx.font) || [0, 0])[1]) }); return real.apply(this, arguments); };
          try { drawHud(); } finally { ctx.fillText = real; }
          return seen;
        };
        localStorage.removeItem(BEST_KEY);
        const toys = enemies.length;
        touchFlags(toys, 0); stats.chainBest = 3; const m1 = marks(), w1 = marksLine().width;
        const kept1 = JSON.parse(localStorage.getItem(BEST_KEY)).marks;
        touchFlags(0, 2); stats.chainBest = 1; const m2 = marks();
        const kept2 = JSON.parse(localStorage.getItem(BEST_KEY)).marks;
        localStorage.removeItem(BEST_KEY);
        touchFlags(0, 1); const m3 = marks();
        const kept3 = JSON.parse(localStorage.getItem(BEST_KEY)).marks;
        const at = (m, re) => m.find(z => re.test(z.t));
        const ok1 = at(m1, /^EVERY TOY$/) && at(m1, /^EVERY TOY$/).gold && at(m1, /^NO COLLAPSE$/) && at(m1, /^NO COLLAPSE$/).gold && at(m1, /longest chain \u00d73$/);
        const ok2 = at(m2, /^every toy: kept from before$/) && !at(m2, /^every toy: kept/).gold && at(m2, /^no collapse: kept from before$/) && !at(m2, /chain/);
        const ok3 = at(m3, /^every toy: not yet$/) && at(m3, /^no collapse: not yet$/);
        const line = at(m1, /^EVERY TOY$/), coll = at(m1, /^collapses /), best = at(m1, /best /);
        const placed = line && coll && best && line.y - 13 > coll.y && line.y + 4 < best.y - 14 && line.px >= 11 && w1 <= 600;
        rec('marks', 'the clear screen marks EVERY TOY and NO COLLAPSE in gold when earned, "kept from before" once earned, "not yet" before, and the longest chain; kept with the best; under the stats, over the best line, at most 600 px wide',
            !!(ok1 && ok2 && ok3 && placed) && kept1.every && kept1.clean && kept2.every && kept2.clean && kept3.every === false && kept3.clean === false,
            `earned: ${m1.filter(z => z.y === (line && line.y)).map(z => (z.gold ? '*' : '') + z.t).join('|')}; later: ${m2.filter(z => /kept|not yet|chain/.test(z.t)).map(z => z.t).join('|')}; ` +
            `fresh: ${m3.filter(z => /not yet/.test(z.t)).map(z => z.t).join('|')}; kept ${JSON.stringify(kept1)} then ${JSON.stringify(kept2)}, fresh with a collapse ${JSON.stringify(kept3)}; ` +
            `y ${line && line.y} between ${coll && coll.y} and ${best && best.y}, ${line && line.px}px, ${w1.toFixed(0)} px wide`);
      } finally { localStorage.removeItem('ts-test-best'); BEST_KEY = keepKey10; clear(); reset(); paintHud(); }
    }

    // ROUND 13b (round 12's S3; the plan's C3a, C3b): [clear-lines]. At the
    // clear screen, carousel on and off, each line in each form here (the
    // marks not yet and earned, the closing line's "better rank" and A
    // forms) reads 4.5 : 1 or more against the median and against the
    // brightest 5% of the canvas behind its text, drawn with every word left
    // out (the strips and the dim counted). No line's box overlaps another's
    // or another line's strip; every box fits the 640 x 360 canvas.
    {
      const keepKey13 = BEST_KEY, keepBoss = settings.boss, keepDrain = settings.drain, rows = [], bad = [];
      const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      const lum = (r2, g, b) => 0.2126 * lin(r2) + 0.7152 * lin(g) + 0.0722 * lin(b);
      const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      // To the box, as a run ends there: `kills` toys stopped (the guards
      // first), `deaths` collapses; then the clear screen to its end.
      const toClear = (boss, kills, deaths) => {
        settings.boss = boss; reset(); clear(); Fx.clear(); state = 'play'; grace = 0; hint = null; localStorage.removeItem(BEST_KEY);
        let n = 0; for (const e of enemies) if (e.guard || n < kills) { e.alive = false; n++; }
        stats.kills = n; stats.deaths = deaths; stats.rescued = 1; stats.time = 98.4; stats.chainBest = 3;
        const g = spawn.goal; player.x = g.x + g.w / 2 - player.w / 2; player.y = g.y + g.h - player.h; player.vx = player.vy = 0; player.invuln = 99;
        for (let i = 0; i < 5 && state !== 'clear'; i++) steps(1);
        if (state === 'clear') outroStep(OUTRO.end);
        return state === 'clear';
      };
      const measure = label => {
        const calls = [], strips = [], realT = ctx.fillText, realR = ctx.fillRect;
        ctx.fillText = function (t, x, y) { const m = ctx.measureText(t); calls.push({ t: String(t), col: String(ctx.fillStyle), l: x - m.actualBoundingBoxLeft, r: x + m.actualBoundingBoxRight, top: y - m.actualBoundingBoxAscent, bot: y + m.actualBoundingBoxDescent }); return realT.apply(this, arguments); };
        ctx.fillRect = function (x, y, w2, h2) { if (String(ctx.fillStyle).startsWith('rgba(10, 12, 28')) strips.push({ l: x, top: y, r: x + w2, bot: y + h2 }); return realR.apply(this, arguments); };
        try { draw(); } finally { ctx.fillText = realT; ctx.fillRect = realR; }
        ctx.fillText = () => {}; try { draw(); } finally { ctx.fillText = realT; }
        const k = ctx.canvas.width / W, CW = ctx.canvas.width, img = ctx.getImageData(0, 0, CW, ctx.canvas.height).data;
        const lines = calls.filter(c => c.t.trim() && /^#/.test(c.col));
        for (const c of lines) {
          const ls = [];
          for (let y = Math.floor(c.top * k); y < Math.ceil(c.bot * k); y++) for (let x = Math.floor(c.l * k); x < Math.ceil(c.r * k); x++) { const i = (y * CW + x) * 4; ls.push(lum(img[i], img[i + 1], img[i + 2])); }
          ls.sort((a, b) => a - b);
          const L = lum(...[1, 3, 5].map(i => parseInt(c.col.slice(i, i + 2), 16)));
          const med = ratio(L, ls[Math.floor(ls.length / 2)]), hi = ratio(L, ls[Math.floor(ls.length * 0.95)]);
          rows.push({ label, t: c.t, med, hi });
          if (!(med >= 4.5 && hi >= 4.5)) bad.push(`${label} "${c.t}" ${med.toFixed(2)}/${hi.toFixed(2)}`);
          if (c.l < 0 || c.top < 0 || c.r > W || c.bot > H) bad.push(`${label} "${c.t}" off the canvas`);
        }
        // a line's own strip is the one that holds its box; any other strip or line must not touch it
        const meet = (a, b) => a.l < b.r && b.l < a.r && a.top < b.bot && b.top < a.bot;
        const owns = (s, c) => s.l <= c.l && s.r >= c.r && s.top <= c.top && s.bot >= c.bot;
        for (const a of lines) {
          for (const b of lines) if (a !== b && meet(a, b)) bad.push(`${label} "${a.t}" overlaps "${b.t}"`);
          for (const s of strips) if (!owns(s, a) && meet(a, s)) bad.push(`${label} "${a.t}" overlaps another line's strip`);
        }
        for (const s of strips) if (s.l < 0 || s.top < 0 || s.r > W || s.bot > H) bad.push(`${label} a strip off the canvas`);
        return { lines: lines.length, strips: strips.length };
      };
      const seen = [];
      try {
        BEST_KEY = 'ts-test-best-13b'; settings.drain = false;
        for (const boss of [true, false]) {
          for (const [kills, deaths, what] of [[6, 2, 'not yet, better rank'], [99, 0, 'every mark, an A']]) {
            const label = `${boss ? 'on' : 'off'}, ${what}`;
            if (!toClear(boss, kills, deaths)) { bad.push(`${label}: no clear`); continue; }
            seen.push(`${label}: ${JSON.stringify(measure(label))}`);
          }
        }
      } finally { localStorage.removeItem('ts-test-best-13b'); BEST_KEY = keepKey13; settings.boss = keepBoss; settings.drain = keepDrain; outro = null; state = 'play'; clear(); reset(); paintHud(); }
      const worst = re => rows.filter(x => re.test(x.t)).reduce((a, x) => ({ med: Math.min(a.med, x.med), hi: Math.min(a.hi, x.hi) }), { med: Infinity, hi: Infinity });
      const f2 = o => `${o.med.toFixed(2)} / ${o.hi.toFixed(2)}`;
      rec('clear-lines', 'C3: every clear-screen line reads 4.5 : 1 or more against the median and the brightest 5% behind it, carousel on and off, the marks not yet and earned, the closing line in its forms; no line overlaps another or another\'s strip; all on the canvas',
          rows.length >= 30 && bad.length === 0 && seen.length === 4,
          `${rows.length} lines in ${seen.length} screens (${seen.join('; ')}); worst, median / brightest 5%: "not yet" ${f2(worst(/not yet/))}, closing ${f2(worst(/^Level 1 of 1/))}, gold marks ${f2(worst(/^(EVERY TOY|NO COLLAPSE)$/))}, every line ${f2(worst(/./))}` +
          (bad.length ? ` — MISSES: ${bad.join('; ')}` : ''));
    }

    // ROUND 12 (REVIEW-EX-R12 S1 and S5): two hints that wait their turn.
    //  - [keys-hint]: with the drain on, wind under half and a key in view:
    //    KEYS WIND YOU UP; not over half, not with the drain off, not over a
    //    live hint, once a run; it clears within 0.6 s of a key being taken.
    //  - [spread-hint]: after the rescue, SPREAD GUN  ·  UNTIL YOU ARE HIT,
    //    once the rescue's own hint is answered, never over a live one; it
    //    clears within 0.6 s of the gun being lost.
    {
      const KEYS = 'KEYS WIND YOU UP', SPREAD = 'SPREAD GUN  \u00b7  UNTIL YOU ARE HIT';
      const keepD = settings.drain, r = {}, s = {};
      const shown = () => hint && stats.time < hint.until ? hint.text : null;
      // Timed from the action, as [hints] times it, with its slack: the game
      // sees a key taken or the gun lost on the frame after.
      // (A key away from the run-down toy: its own hint, said on sight, would take the bar.)
      const SLACK = 4 / 60 + 1e-9, clearTime = () => { let n = 0; while (shown() && n < 120) { steps(1); n++; } return n / 60; };
      try {
        const nearKey = (drain, wind) => {
          settings.drain = drain; calm(); hint = null;
          const k = pickups.find(q => q.y >= 0 && q.y + q.h <= floorY && Math.abs(q.x - rescues[0].x) > W);
          player.x = k.x - 120; player.y = k.y + k.h - player.h; player.vx = player.vy = 0; player.invuln = 99;
          steps(2); player.wind = wind; steps(3);
          return { said: shown(), inView: onScreen(k), k };
        };
        const a = nearKey(true, 40); r.under = a.said; r.inView = a.inView;
        hint = null; player.wind = 40; steps(30); r.twice = shown();
        r.over = nearKey(true, 60).said; r.off = nearKey(false, 40).said;
        settings.drain = true; calm(); say('LIVE', () => false);
        { const k = pickups.find(q => q.y >= 0 && q.y + q.h <= floorY && Math.abs(q.x - rescues[0].x) > W); player.x = k.x - 120; player.y = k.y + k.h - player.h; player.invuln = 99; steps(2); player.wind = 40; steps(5); }
        r.live = shown();
        const b = nearKey(true, 40);
        b.k.taken = false; player.x = b.k.x + b.k.w / 2 - player.w / 2; player.y = b.k.y + b.k.h - player.h; player.vx = player.vy = 0;
        steps(1); r.taken = b.k.taken; r.clear = clearTime();
      } finally { settings.drain = keepD; clear(); reset(); }
      rec('keys-hint', 'S1: with the drain on, wind under half and a key in view: KEYS WIND YOU UP; not over half, not with the drain off, not over a live hint, once a run; clear within 0.6 s of a key taken',
          r.under === KEYS && r.inView && !r.twice && !r.over && !r.off && r.live === 'LIVE' && r.taken && r.clear > 0 && r.clear <= HINT_CLEAR + SLACK,
          `under half with a key in view (${r.inView}): ${r.under ? '"' + r.under + '"' : 'nothing'}; again: ${r.twice || 'nothing'}; over half: ${r.over || 'nothing'}; drain off: ${r.off || 'nothing'}; ` +
          `with a live hint up: "${r.live}"; key taken ${r.taken}, gone in ${r.clear.toFixed(3)} s`);
      try {
        const atToy = () => { calm(); hint = null; const t = rescues[0]; t.freed = false; player.x = t.x + t.w / 2 - player.w / 2; player.y = t.y + t.h - player.h; player.vx = player.vy = 0; player.invuln = 0; return t; };
        // after the rescue's own hint, answered by the rescue
        let t = atToy(); player.x -= 60; say('A TOY ON THE RULER HAS RUN DOWN  \u00b7  BUMP INTO IT', () => t.freed); player.x += 60;
        let n = 0; while (shown() !== SPREAD && n < 10) { steps(1); n++; }
        s.after = shown(); s.frames = n; s.freed = t.freed;
        player.invuln = 0; unwind(25, player.x + 60); s.lost = player.spread <= 0; s.clear = clearTime();
        hint = null; steps(30); s.twice = shown();
        // never over a live hint: it waits, and is dropped if the gun goes first
        t = atToy(); say('LIVE', () => false); steps(20); s.live = shown();
        hint = null; steps(2); s.late = shown();
        t = atToy(); say('LIVE', () => false); steps(2); player.invuln = 0; unwind(25, player.x + 60); hint = null; steps(5); s.dropped = shown();
      } finally { clear(); reset(); }
      rec('spread-hint', 'S5: on the rescue, SPREAD GUN  ·  UNTIL YOU ARE HIT once the rescue\'s hint is answered, never over a live hint, once a run, dropped if the gun goes first; clear within 0.6 s of the gun being lost',
          s.after === SPREAD && s.frames <= 3 && s.freed && s.lost && s.clear <= HINT_CLEAR + SLACK && !s.twice && s.live === 'LIVE' && s.late === SPREAD && !s.dropped,
          `after the rescue: "${s.after}" in ${s.frames} frames (freed ${s.freed}); gun lost ${s.lost}, gone in ${s.clear.toFixed(3)} s; again: ${s.twice || 'nothing'}; ` +
          `with a live hint up: "${s.live}", once it goes: ${s.late || 'nothing'}; gun lost behind a live hint: ${s.dropped || 'nothing'}`);
    }

    // [hud-phone]: the real page on two phones, touch, the HUD at its widest.
    {
      const rows = []; let ok = true;
      for (const [w, h] of [[740, 360], [844, 390]]) {
        const { f, d, w: win } = await page(w, h, true);
        try {
          await new Promise(res => setTimeout(res, 300));
          const sp = d.getElementById('splash'); if (sp) sp.remove();
          const g = win.eval('(() => { paintHud(); return true; })()');
          const hud = d.getElementById('hud');
          const set = (sel, t) => { const n = hud.querySelector(sel); if (n) n.textContent = t; return !!n; };
          const icons = [...d.querySelectorAll('.icon')].map(n => n.getBoundingClientRect()).filter(r => r.width > 0);
          const iconLeft = Math.min(...icons.map(r => r.left));
          const measure = label => {
            const r = hud.getBoundingClientRect();
            const words = [...hud.querySelectorAll('span')].filter(n => n.textContent).map(n => parseFloat(getComputedStyle(n).fontSize));
            const kids = [...hud.children].map(n => n.getBoundingClientRect()).filter(q => q.width > 0);
            const right = Math.max(...kids.map(q => q.right));
            const good = right <= iconLeft - 8 && r.top >= 0 && Math.min(...words) >= 11;
            ok = ok && good;
            rows.push(`${w}x${h} ${label}: right ${right.toFixed(0)}, icons from ${iconLeft.toFixed(0)}, smallest ${Math.min(...words)}px${good ? '' : ' — FAILS'}`);
          };
          const has = set('.chain', '\u00d78') && set('.hot', 'spread') && set('.res', 'rescued 1/1') && set('.name', 'The Bedroom Floor');
          if (!has || !g) { ok = false; rows.push(w + 'x' + h + ': NO HUD NODES'); continue; }
          measure('widest');
          set('.name', 'flag 5  \u221210.4'); hud.querySelector('.name').className = 'name split slower';
          measure('split up');
        } finally { f.remove(); }
      }
      rec('hud-phone', 'on two phones, touch, the HUD at its widest (x8, spread, a split up) ends 8 px or more left of the icons, every word 11 px or more',
          ok, rows.join('; '));
    }

    // ROUND 12 (REVIEW-EX-R12 R1 and R2): a 568x320 phone, touch.
    //  - [hud-phone]: in every state (no split, and the three split widths,
    //    each with rescued 1/1, spread and a chain) the HUD ends 8 px or more
    //    left of the icons; "spread" sits under the wind bar there, and stays
    //    in the row at 640x360.
    //  - [pause-phone]: paused, every switch is 4 px or more clear of every
    //    pad's hit area, and a tap 2 px inside each of its corners lands on it.
    {
      const rows = [], prow = []; let ok = true, pok = true, rowAt640 = false;
      {
        const { f, d, w: win } = await page(640, 360, true);
        try {
          await new Promise(res => setTimeout(res, 300));
          win.eval('(() => { paintHud(); return true; })()');
          const hud = d.getElementById('hud'), hot = hud.querySelector('.hot'), name = hud.querySelector('.name');
          hot.textContent = 'spread';
          rowAt640 = Math.abs(hot.getBoundingClientRect().top - name.getBoundingClientRect().top) < 0.5;
        } finally { f.remove(); }
      }
      const { f, d, w: win } = await page(568, 320, true);
      try {
        await new Promise(res => setTimeout(res, 300));
        const sp = d.getElementById('splash'); if (sp) sp.remove();
        win.eval('(() => { input.touch = true; switches.forEach(paintSwitch); paintShake(); paintHud(); return true; })()');
        const hud = d.getElementById('hud');
        const set = (sel, t, cls) => { const n = hud.querySelector(sel); if (n) { n.textContent = t; if (cls) n.className = cls; } return !!n; };
        const icons = [...d.querySelectorAll('.icon')].map(n => n.getBoundingClientRect()).filter(r => r.width > 0);
        const iconLeft = Math.min(...icons.map(r => r.left));
        const has = set('.chain', '\u00d73') && set('.hot', 'spread') && set('.res', 'rescued 1/1');
        if (!has) { ok = false; rows.push('NO HUD NODES'); }
        const wind = hud.querySelector('.wind').getBoundingClientRect(), hotR = () => hud.querySelector('.hot').getBoundingClientRect();
        for (const [label, t, cls] of [['no split', 'The Bedroom Floor', 'name'], ['123.4s', 'flag 5  123.4s', 'name split faster'],
                                       ['\u2212100.0', 'flag 5  \u2212100.0', 'name split slower'], ['+2.4', 'flag 5  +2.4', 'name split level']]) {
          set('.name', t, cls);
          const right = Math.max(...[...hud.children].map(n => n.getBoundingClientRect()).filter(q => q.width > 0).map(q => q.right));
          const good = right <= iconLeft - 8;
          ok = ok && good;
          rows.push(`${label}: right ${right.toFixed(0)}${good ? '' : ' — FAILS'}`);
        }
        const h = hotR(), under = h.top >= wind.bottom && h.left >= wind.left - 1 && h.right <= wind.right;
        ok = ok && under && rowAt640;
        rows.push(`spread at ${h.left.toFixed(0)}-${h.right.toFixed(0)}, y ${h.top.toFixed(0)} (wind bar ${wind.left.toFixed(0)}-${wind.right.toFixed(0)}, ends y ${wind.bottom.toFixed(0)}); in the row at 640x360 ${rowAt640}`);
        rows.push('icons from ' + iconLeft.toFixed(0));
        // paused
        d.body.classList.add('paused');
        await new Promise(res => setTimeout(res, 50));
        const pads = [...d.querySelectorAll('.pad')].map(n => n.getBoundingClientRect()).filter(r => r.width > 0);
        const opts = [...d.querySelectorAll('.option')];
        if (!opts.length || pads.length !== 4) { pok = false; prow.push(`${opts.length} switches, ${pads.length} pads`); }
        for (const n of opts) {
          const r = n.getBoundingClientRect();
          const clear = Math.min(...pads.map(q => Math.max(q.left - r.right, r.left - q.right, q.top - r.bottom, r.top - q.bottom)));
          const pts = [[r.left + 2, r.top + 2], [r.right - 2, r.top + 2], [r.left + 2, r.bottom - 2], [r.right - 2, r.bottom - 2]];
          const lands = pts.filter(([x, y]) => d.elementFromPoint(x, y) === n).length;
          const good = clear >= 4 && lands === 4;
          pok = pok && good;
          prow.push(`"${n.textContent}" ${r.left.toFixed(0)}-${r.right.toFixed(0)}: ${clear.toFixed(1)} px clear, corners ${lands}/4${good ? '' : ' — FAILS'}`);
        }
      } finally { f.remove(); }
      rec('hud-phone', 'on a 568x320 phone, touch, the HUD ends 8 px or more left of the icons with no split and each split width (rescued 1/1, spread, a chain); spread sits under the wind bar there and in the row at 640x360',
          ok, rows.join('; '));
      rec('pause-phone', 'on a 568x320 phone, touch, paused: every switch is 4 px or more clear of every pad, and a tap 2 px inside each corner lands on it',
          pok, prow.join('; '));
    }

    // ROUND 13b (the plan's C3g): [again-clear]. On the clear screen at
    // 568x320 (touch), 640x360 (touch and not) and 1280x720, the Play again
    // button is 2 px or more clear of every line's text and every strip (in
    // canvas units), wholly inside the canvas and the window, a tap 2 px
    // inside each corner lands on it, and it is 4 px or more clear of any
    // pad or HUD button showing there.
    {
      const arow = []; let aok = true;
      for (const [w0, h0, touch] of [[568, 320, true], [640, 360, true], [640, 360, false], [1280, 720, false]]) {
        const { f, d, w: win } = await page(w0, h0, touch);
        try {
          await new Promise(res => setTimeout(res, 300));
          const sp = d.getElementById('splash'); if (sp) sp.remove();
          const g = win.eval(`(() => {
            input.touch = ${touch}; const keepKey = BEST_KEY; BEST_KEY = 'ts-test-again-13b'; localStorage.removeItem(BEST_KEY);
            settings.boss = true; reset(); state = 'play'; grace = 0; hint = null;
            let n = 0; for (const e of enemies) if (e.guard || n < 6) { e.alive = false; n++; }
            stats.kills = n; stats.deaths = 2; stats.rescued = 1; stats.time = 98.4; stats.chainBest = 3;
            const gl = spawn.goal; player.x = gl.x + gl.w / 2 - player.w / 2; player.y = gl.y + gl.h - player.h; player.vx = player.vy = 0;
            for (let i = 0; i < 5 && state !== 'clear'; i++) update(1 / 60);
            const cleared = state === 'clear'; if (cleared) outroStep(OUTRO.end);
            const boxes = [], realT = ctx.fillText, realR = ctx.fillRect;
            ctx.fillText = function (t, x, y) { const m = ctx.measureText(t); if (String(t).trim()) boxes.push({ t: String(t), l: x - m.actualBoundingBoxLeft, r: x + m.actualBoundingBoxRight, top: y - m.actualBoundingBoxAscent, bot: y + m.actualBoundingBoxDescent }); return realT.apply(this, arguments); };
            ctx.fillRect = function (x, y, ww, hh) { if (String(ctx.fillStyle).startsWith('rgba(10, 12, 28')) boxes.push({ t: 'a strip', l: x, r: x + ww, top: y, bot: y + hh }); return realR.apply(this, arguments); };
            try { draw(); } finally { ctx.fillText = realT; ctx.fillRect = realR; }
            localStorage.removeItem(BEST_KEY); BEST_KEY = keepKey;
            const cr = ctx.canvas.getBoundingClientRect();
            return { cleared, boxes, cr: { left: cr.left, top: cr.top, right: cr.right, bottom: cr.bottom, width: cr.width }, W };
          })()`);
          const btn = d.querySelector('.again'), b = btn.getBoundingClientRect(), s = g.W / g.cr.width;
          const cb = { l: (b.left - g.cr.left) * s, r: (b.right - g.cr.left) * s, top: (b.top - g.cr.top) * s, bot: (b.bottom - g.cr.top) * s };
          const gap = (p, q) => Math.max(p.l - q.r, q.l - p.r, p.top - q.bot, q.top - p.bot);
          const nearLine = g.boxes.reduce((a, x) => { const v = gap(cb, x); return v < a.v ? { v, t: x.t } : a; }, { v: Infinity, t: '' });
          const inside = b.left >= g.cr.left && b.right <= g.cr.right && b.top >= g.cr.top && b.bottom <= g.cr.bottom && b.left >= 0 && b.top >= 0 && b.right <= w0 && b.bottom <= h0;
          // 2 px inside its ROUNDED outline (the coordinator's ruling, 2026-12-18):
          // it is a pill, so its bounding box's corners are not the button.
          // Its two ends, top, bottom, and the four corner arcs.
          const rad = Math.min(parseFloat(getComputedStyle(btn).borderTopLeftRadius) || 0, b.height / 2), kk = rad * (1 - Math.SQRT1_2) + 2;
          const mx = (b.left + b.right) / 2, my = (b.top + b.bottom) / 2;
          const pts = [[b.left + 2, my], [b.right - 2, my], [mx, b.top + 2], [mx, b.bottom - 2],
                       [b.left + kk, b.top + kk], [b.right - kk, b.top + kk], [b.left + kk, b.bottom - kk], [b.right - kk, b.bottom - kk]];
          const lands = pts.filter(([x, y]) => { const e = d.elementFromPoint(x, y); return e === btn || btn.contains(e); }).length;
          const others = [...d.querySelectorAll('.pad, .touch, .icon, button')].filter(n => n !== btn && !btn.contains(n)).map(n => n.getBoundingClientRect()).filter(q => q.width > 0 && q.height > 0);
          const nearUi = others.reduce((a, q) => Math.min(a, Math.max(q.left - b.right, b.left - q.right, q.top - b.bottom, b.top - q.bottom)), Infinity);
          const good = g.cleared && getComputedStyle(btn).display !== 'none' && nearLine.v >= 2 && inside && lands === 8 && nearUi >= 4;
          aok = aok && good;
          arow.push(`${w0}x${h0}${touch ? ' touch' : ''}: button ${cb.l.toFixed(0)}-${cb.r.toFixed(0)} x ${cb.top.toFixed(1)}-${cb.bot.toFixed(1)}, ${nearLine.v.toFixed(1)} px from "${nearLine.t.slice(0, 24)}", inside ${inside}, taps inside its outline ${lands}/8, ${nearUi === Infinity ? 'no other button showing' : nearUi.toFixed(0) + ' px from the nearest other button'}${good ? '' : ' — FAILS'}`);
        } finally { f.remove(); }
      }
      rec('again-clear', 'C3g: on the clear screen at 568x320, 640x360 (touch and not) and 1280x720, Play again is 2 px or more clear of every line and strip, wholly on the canvas, a tap 2 px inside its rounded outline (ends, top, bottom, corner arcs) lands on it, and 4 px or more clear of any pad or HUD button',
          aok, arow.join('; '));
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
