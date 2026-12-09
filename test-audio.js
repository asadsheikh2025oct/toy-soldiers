// ============================================================================
//  test-audio.js - the sound, which cannot be screenshotted.
//
//  Phase 3's lesson was that an instrument measuring the atlas is not
//  measuring the game, and the screenshot was what caught it every time.
//  There is no screenshot for a sound. A voice that is silent, clipped, or
//  indistinguishable from its neighbour looks perfectly healthy to any check
//  that only asks whether a function ran - so nothing here asks that. Every
//  voice is RENDERED through the real bus (Audio2.init is handed an
//  OfflineAudioContext, so it is this file's bus and this file's noise
//  buffer, not a copy of them typed into the test) and the samples are what
//  get measured.
//
//  The two rules phase 3 paid for, kept apart on purpose:
//
//    1. Measure the thing, not a region standing in for it. The distinctness
//       check compares whole rendered sounds, not the parameters that were
//       passed in; the mute check renders a sound that is already playing
//       and cuts it, rather than reading the gain node's value.
//    2. Assert every precondition, not only the result. A mute check whose
//       unmuted render was silent too would pass; so the unmuted render's
//       level is asserted in the same line. A footstep check whose hero
//       never reached the run clip would count zero steps and could pass on
//       "no stray steps"; so the frames spent on the run clip are asserted.
//
//  ASYNC, unlike every other suite: rendering is. runAudioTests() returns a
//  promise of the same { passed, of, failures, lines } the others return.
// ============================================================================

async function runAudioTests() {
  const out = [];
  const rec = (area, name, pass, detail) => out.push({ area, name, pass, detail });
  const SR = 44100;
  const f3 = v => v.toFixed(3), db = v => (20 * Math.log10(Math.max(v, 1e-9))).toFixed(1) + 'dB';

  const slurp = file => {
    const x = new XMLHttpRequest();
    x.open('GET', file + '?x=' + Date.now(), false);
    x.send(null);
    return x.responseText;
  };

  // A seeded random, so a failure here is the same failure on the next run.
  // Every vary() and every slice of noise is drawn from it while a voice is
  // being scheduled - and from nothing else, because it is put back before
  // the render is awaited.
  const seeded = seed => () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };

  // The game keeps running underneath an async suite, and a jack that sees
  // the hero would pop() straight into whatever context Audio2 holds - the
  // offline one, mid-test. So the simulation is switched off for the renders.
  const liveUpdate = update;
  // eslint-disable-next-line no-global-assign
  update = () => {};

  const render = async (fn, secs = 3, opts = {}) => {
    const oc = new OfflineAudioContext(1, Math.ceil(SR * secs), SR);
    const keep = { ctx: Audio2.ctx, bus: Audio2.bus, musicGain: Audio2.musicGain,
                   noise: Audio2.noise, muted: Audio2.muted };
    const rnd = Math.random;
    try {
      Math.random = seeded(opts.seed == null ? 1 : opts.seed);
      Audio2.ctx = null; Audio2.muted = !!opts.muted;
      Audio2.init(oc);
      fn();
      Math.random = rnd;
      for (const ev of opts.at || [])
        oc.suspend(ev.t).then(() => { ev.f(); oc.resume(); });
      const buf = await oc.startRendering();
      return buf.getChannelData(0).slice();
    } finally {
      Math.random = rnd;
      Object.assign(Audio2, keep);
    }
  };

  // ------------------------------------------------------- measurements --
  const fft = (re, im) => {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) {
          const ur = re[i + k], ui = im[i + k];
          const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
          const vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
          re[i + k] = ur + vr; im[i + k] = ui + vi;
          re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
          const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
  };
  const N = 2048, HOP = 512, WIN = Math.round(SR * 0.005);
  const BANDS = 24, LO = 60, HI = 16000;
  const bandOf = hz => Math.floor(BANDS * Math.log(hz / LO) / Math.log(HI / LO));

  const measure = x => {
    let peak = 0, peakAt = 0, onset = -1;
    for (let i = 0; i < x.length; i++) {
      const v = Math.abs(x[i]);
      if (v > peak) { peak = v; peakAt = i; }
      if (onset < 0 && v > 1e-3) onset = i;
    }
    // Envelope: RMS in 5ms windows. "End" is the last window within 40dB of
    // the loudest one - the point after which the sound is not heard over
    // anything else in a room.
    const env = [];
    for (let i = 0; i + WIN <= x.length; i += WIN) {
      let s = 0; for (let k = i; k < i + WIN; k++) s += x[k] * x[k];
      env.push(Math.sqrt(s / WIN));
    }
    const top = Math.max(...env);
    let last = 0; env.forEach((v, i) => { if (v > top * 0.01) last = i; });
    const end = (last + 1) * WIN / SR;
    // Spectrum over the audible part, in log bands.
    const bands = new Float64Array(BANDS);
    let cNum = 0, cDen = 0;
    const from = Math.max(0, onset), to = Math.min(x.length, (last + 1) * WIN);
    for (let s = from; s < to; s += HOP) {
      const re = new Float64Array(N), im = new Float64Array(N);
      for (let k = 0; k < N && s + k < x.length; k++)
        re[k] = x[s + k] * (0.5 - 0.5 * Math.cos(2 * Math.PI * k / (N - 1)));
      fft(re, im);
      for (let k = 1; k < N / 2; k++) {
        const hz = k * SR / N, e = re[k] * re[k] + im[k] * im[k];
        cNum += hz * e; cDen += e;
        const b = bandOf(hz);
        if (b >= 0 && b < BANDS) bands[b] += e;
      }
    }
    return { peak, peakT: peakAt / SR, onset: onset / SR, end, env: env.map(v => v / (top || 1)),
             bands: Array.from(bands, Math.sqrt), centroid: cNum / (cDen || 1) };
  };
  const cos = (a, b) => {
    let ab = 0, aa = 0, bb = 0;
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      const p = a[i] || 0, q = b[i] || 0; ab += p * q; aa += p * p; bb += q * q;
    }
    return ab / (Math.sqrt(aa * bb) || 1);
  };

  try {
    // ------------------------------------------------------ the voice set --
    // Every function on Sfx is a voice except init. Two are deliberately
    // not called from game.js, and each is named here with the reason so
    // the coverage check below can hold the rest to "every one is wired".
    const VOICES = Object.keys(Sfx).filter(k => k !== 'init' && k !== 'muted' && typeof Sfx[k] === 'function');
    const NOT_CALLED = {
      wind: 'the body of rescue(), which is what game.js calls',
      jingle: 'the splash screen, which is phase 4 round 2',
    };
    rec('set', 'the voice set is the one this suite was written against',
        VOICES.length >= 13 && Object.keys(NOT_CALLED).every(k => VOICES.includes(k)),
        `${VOICES.length} voices: ${VOICES.join(', ')}`);

    // ------------------------------------------------------------ coverage --
    // The audio equivalent of a clip that is named and never advances: a
    // voice with no call site is a sound the player never hears, and a call
    // to a name that does not exist throws inside update() and stops the
    // game. Read from the source, the way phase 3's showcase check was.
    const src = slurp('game.js');
    const called = new Set([...src.matchAll(/\bSfx\.(\w+)\s*\(/g)].map(m => m[1]));
    const unknown = [...called].filter(k => typeof Sfx[k] !== 'function');
    const unwired = VOICES.filter(k => !called.has(k) && !NOT_CALLED[k]);
    rec('coverage', 'every Sfx call in game.js names a voice that exists', unknown.length === 0 && called.size > 0,
        `${called.size} names called` + (unknown.length ? ` — MISSING: ${unknown.join(', ')}` : ''));
    rec('coverage', 'every voice has a call site in game.js', unwired.length === 0,
        unwired.length ? `NEVER CALLED: ${unwired.join(', ')}` :
        `all ${VOICES.length - Object.keys(NOT_CALLED).length} wired; not called by design: ` +
        Object.entries(NOT_CALLED).map(([k, v]) => `${k} (${v})`).join('; '));
    // ...and the one exemption that is an alias has to actually BE one.
    {
      const w = Sfx.wind; let n = 0; Sfx.wind = () => { n++; };
      try { Sfx.rescue(); } finally { Sfx.wind = w; }
      rec('coverage', 'rescue() plays wind(), so wind is heard although never named', n === 1, `wind ran ${n} time(s)`);
    }
    // The old inline Sfx in game.js would SHADOW this file's - a const
    // declared twice is a SyntaxError, and one declared once in the wrong
    // file is eight blips. Neither should exist.
    rec('coverage', 'game.js declares no Sfx of its own', !/\b(const|let|var)\s+Sfx\b/.test(src),
        /\b(const|let|var)\s+Sfx\b/.test(src) ? 'game.js still declares Sfx' : 'only audio.js does');

    // -------------------------------------------------------- render them --
    const args = { land: [1], step: [0] };
    const M = {};
    for (const k of VOICES) M[k] = measure(await render(() => Sfx[k](...(args[k] || [])), 3));

    // Every voice makes a sound. -40dBFS is the floor: quieter than that and
    // it is under the noise of the room the phone is in.
    const silent = VOICES.filter(k => !(M[k].peak > 0.01));
    rec('level', 'every voice is audible (peak above -40dBFS)', silent.length === 0,
        VOICES.map(k => `${k} ${db(M[k].peak)}`).join(', ') + (silent.length ? ` — SILENT: ${silent.join(', ')}` : ''));

    // No voice clips on its own, over eight seeds of vary() and noise.
    let worst = { k: '', p: 0 };
    for (let seed = 1; seed <= 8; seed++)
      for (const k of VOICES) {
        const p = measure(await render(() => Sfx[k](...(args[k] || [])), 3, { seed })).peak;
        if (p > worst.p) worst = { k, p };
      }
    rec('level', 'no voice clips on its own (8 seeds)', worst.p < 1, `loudest ${worst.k} at ${f3(worst.p)} (${db(worst.p)})`);

    // ...nor the worst pile-up the game can make in one frame: a lethal shot
    // that lands as he does, while an enemy round hits him. There is no
    // limiter on the bus, so headroom is the only thing preventing this.
    {
      const pile = measure(await render(() => { Sfx.shoot(); Sfx.killToy(); Sfx.land(1.6); Sfx.hurt(); }, 2));
      rec('level', 'the worst one-frame pile-up does not clip', pile.peak < 1,
          `shoot + killToy + land(1.6) + hurt peak ${f3(pile.peak)} (${db(pile.peak)})`);
    }

    // Nothing runs on. A voice that is still audible after 2.5s has a ramp
    // that never reached its end.
    const long = VOICES.filter(k => M[k].end > 2.5);
    rec('level', 'every voice has finished inside 2.5s', long.length === 0,
        VOICES.map(k => `${k} ${M[k].end.toFixed(2)}s`).join(', '));

    // THE STRAY SAMPLE. Everything above starts at t = 0, and the game never
    // does: it plays every sound at whatever currentTime happens to be. A
    // GainNode sits at 1 until its first event, and when the source and the
    // event round to different samples one sample goes through at full gain
    // - a hiss asked for at 0.01 rendered a 0.219 spike at 0.14s, and the
    // first version of this suite passed it because it only rendered at 0.
    // So: 300 hisses and 300 square tones, and the loudest against its volume.
    //
    // The start times are built THE WAY THE GAME BUILDS THEM, which the
    // first version of this check did not do and so passed the bug: it
    // swept fractions of a sample, and the spike needs a time that lands a
    // floating-point hair off a whole sample. That is what the game makes:
    // currentTime advances in 128-sample quanta, and the voices' own delays
    // (0.01, 0.04, 0.07, 0.14...) are whole samples at 44.1kHz. So each start
    // is a quantum boundary plus one of those delays, added in floats.
    {
      const DELAYS = [0, 0.01, 0.03, 0.04, 0.05, 0.07, 0.1, 0.14, 0.42, 0.5];
      const sweep = async make => {
        const x = await render(() => {
          for (let k = 0; k < 300; k++) make((k * 17 * 128) / SR + DELAYS[k % DELAYS.length]);
        }, 16);
        let p = 0; for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i]));
        return p;
      };
      const h = await sweep(d => Audio2.hiss(0.03, 0.01, 2500, 11000, d));
      const t = await sweep(d => Audio2.tone(760, 266, 0.04, 'square', 0.035, d));
      rec('level', 'no primitive lets a full-gain sample through at any start time',
          h < 0.01 * 2 && t < 0.035 * 2,
          `300 starts each: hiss vol 0.01 peaked ${f3(h)} (${(h / 0.01).toFixed(1)}×), ` +
          `square tone vol 0.035 peaked ${f3(t)} (${(t / 0.035).toFixed(1)}×); bar 2×`);
    }

    // ------------------------------------------------------------- slots --
    // THE KILL'S SLOT. Three frames of hit-stop, HOLD seconds, and the plan
    // says the sound there is an impact, not a sustain: its peak lands
    // inside the first of them. Precondition: HOLD is the three-frame hold
    // this is about, read from the game and not retyped here.
    rec('slot', 'killToy peaks inside the first hit-stop frame',
        Math.abs(HOLD - 3 / 60) < 1e-9 && M.killToy.peakT < 1 / 60,
        `HOLD ${HOLD}s (${(HOLD * 60).toFixed(1)} frames); peak at ${(M.killToy.peakT * 1000).toFixed(1)}ms, ` +
        `first frame ends at ${(1000 / 60).toFixed(1)}ms`);
    rec('slot', 'killToy is heard over the whole hold, not just its first frame',
        M.killToy.end > HOLD, `audible to ${(M.killToy.end * 1000).toFixed(0)}ms against a ${HOLD * 1000}ms hold`);

    // The pop gun: one shot is over before the next can leave. The cooldowns
    // are read out of shoot() in game.js, not typed in - the spread gun's is
    // the shorter and is the one that matters.
    {
      const m = src.match(/player\.cool = player\.spread > 0 \? ([\d.]+) : ([\d.]+)/);
      const gap = m ? Math.min(+m[1], +m[2]) : NaN;
      rec('slot', 'one shot has finished before the next can fire', m && M.shoot.end < gap,
          m ? `shoot audible for ${(M.shoot.end * 1000).toFixed(0)}ms; fastest fire ${gap * 1000}ms` :
              'COULD NOT READ the cooldown from game.js');
    }

    // Footsteps: "quieter" is the comment's claim, so measure it. Under the
    // shot, which he fires over them constantly, and under the landing,
    // which is the same foot on the same board with weight behind it.
    rec('slot', 'a footstep is quieter than a shot and than a landing',
        M.step.peak < M.shoot.peak && M.step.peak < M.land.peak,
        `step ${db(M.step.peak)}, shoot ${db(M.shoot.peak)}, land ${db(M.land.peak)}`);
    // Run steps come two per 16-tick stride, 133ms apart. One that rang
    // longer than that would smear into a hum.
    rec('slot', 'a footstep is over before the other foot lands', M.step.end < 8 / 60,
        `step audible ${(M.step.end * 1000).toFixed(0)}ms; steps ${(8000 / 60).toFixed(0)}ms apart`);

    // Landing is graded: the softest landing that sounds at all (fellVy just
    // over LAND_VY, force 0.5) against the hardest (1.6).
    {
      const soft = measure(await render(() => Sfx.land(LAND_VY / 380), 2));
      const hard = measure(await render(() => Sfx.land(1.6), 2));
      rec('slot', 'a hard landing is louder than a soft one', hard.peak > soft.peak * 2,
          `force ${f3(LAND_VY / 380)} → ${db(soft.peak)}, force 1.6 → ${db(hard.peak)}`);
    }

    // "The only sound here that takes its time" - the wind's comment. Held
    // to it against everything heard DURING play; the level end and the
    // splash are outside play.
    {
      const inPlay = VOICES.filter(k => !['wind', 'rescue', 'levelClear', 'jingle'].includes(k));
      const longer = inPlay.filter(k => M[k].end >= M.wind.end);
      rec('slot', 'winding the rescue toy is the longest sound in play', longer.length === 0,
          `wind ${M.wind.end.toFixed(2)}s; next longest ` +
          inPlay.map(k => [k, M[k].end]).sort((a, b) => b[1] - a[1]).slice(0, 2)
                .map(([k, e]) => `${k} ${e.toFixed(2)}s`).join(', ') +
          (longer.length ? ` — AS LONG OR LONGER: ${longer.join(', ')}` : ''));
    }

    // -------------------------------------------------------- distinctness --
    // Two events the player has to tell apart must not sound alike. Compared
    // on the whole rendered sound in two independent ways - where its energy
    // sits (24 log bands, 60Hz-16kHz) and how it moves (5ms envelope) - and
    // a pair is CONFUSABLE only if it is alike in both. rescue is wind by
    // design and is left out of the comparison with it.
    const SPEC = 0.9, ENV = 0.9;
    const pairs = [];
    const cast = VOICES.filter(k => k !== 'rescue');
    for (let i = 0; i < cast.length; i++)
      for (let j = i + 1; j < cast.length; j++) {
        const a = M[cast[i]], b = M[cast[j]];
        pairs.push({ a: cast[i], b: cast[j], s: cos(a.bands, b.bands), e: cos(a.env, b.env) });
      }
    const alike = pairs.filter(p => p.s > SPEC && p.e > ENV);
    const closest = pairs.slice().sort((p, q) => Math.min(q.s, q.e) - Math.min(p.s, p.e)).slice(0, 4);
    rec('distinct', `no two voices are alike in both spectrum and envelope (cos > ${SPEC} and > ${ENV})`,
        alike.length === 0,
        `${pairs.length} pairs; closest: ` +
        closest.map(p => `${p.a}/${p.b} spec ${f3(p.s)} env ${f3(p.e)}`).join('; ') +
        (alike.length ? ` — ALIKE: ${alike.map(p => p.a + '/' + p.b).join(', ')}` : ''));
    // Precondition for the line above: the measure can tell a sound from
    // itself. The same voice, seed 1 and seed 2, has to come out ALIKE -
    // otherwise "nothing is alike" would be the instrument, not the sounds.
    {
      const again = measure(await render(() => Sfx.hitToy(), 3, { seed: 2 }));
      const s = cos(M.hitToy.bands, again.bands), e = cos(M.hitToy.env, again.env);
      rec('distinct', 'precondition: a voice IS alike to itself on another seed', s > SPEC && e > ENV,
          `hitToy seed 1 vs 2: spec ${f3(s)} env ${f3(e)}`);
    }
    // The pairs the plan names, held to a margin on the single feature that
    // most separates them, so a slow drift shows up before the AND above
    // gives way.
    {
      const lines = [];
      const ok1 = Math.abs(M.shoot.centroid - M.hitToy.centroid) > 0.25 * Math.min(M.shoot.centroid, M.hitToy.centroid);
      lines.push(`shoot ${M.shoot.centroid.toFixed(0)}Hz vs hitToy ${M.hitToy.centroid.toFixed(0)}Hz`);
      const ok2 = M.killToy.end > M.hitToy.end * 1.5;
      lines.push(`killToy ${(M.killToy.end * 1000).toFixed(0)}ms vs hitToy ${(M.hitToy.end * 1000).toFixed(0)}ms`);
      rec('distinct', 'shooting and hitting differ in brightness; a kill outlasts a hit', ok1 && ok2, lines.join('; '));
    }
    // Left and right feet differ - the comment says "alternating".
    {
      const other = measure(await render(() => Sfx.step(1), 2));
      rec('distinct', 'the two feet do not sound the same',
          Math.abs(other.centroid - M.step.centroid) > 0.1 * M.step.centroid,
          `step(0) ${M.step.centroid.toFixed(0)}Hz, step(1) ${other.centroid.toFixed(0)}Hz`);
    }

    // ---------------------------------------------------------------- mute --
    // Muted at start: the bus is built at zero, and a voice played into it
    // produces nothing - while the same voice unmuted, same seed, is loud.
    {
      const on = measure(await render(() => Sfx.killToy(), 2)).peak;
      const off = measure(await render(() => Sfx.killToy(), 2, { muted: true })).peak;
      rec('mute', 'muted from the start, a voice is silent (and unmuted it is not)', on > 0.01 && off < 1e-4,
          `killToy unmuted ${db(on)}, muted ${db(off)}`);
    }
    // Muted MID-SOUND. This is the GrassHopper bug: a mute read inside each
    // voice cannot stop a sound already scheduled, and the button felt
    // broken. The wind is started, the mute is pressed 200ms in, and what is
    // left of the sound after 300ms is compared with the same moment unmuted.
    {
      const cut = x => { let p = 0; for (let i = Math.round(0.3 * SR); i < x.length; i++) p = Math.max(p, Math.abs(x[i])); return p; };
      const on = cut(await render(() => Sfx.wind(), 2));
      const off = cut(await render(() => Sfx.wind(), 2, { at: [{ t: 0.2, f: () => { Sfx.muted = true; } }] }));
      rec('mute', 'muting mid-sound silences what is already playing (the bus, not the voice)',
          on > 0.01 && off < on * 0.01,
          `wind after 300ms: unmuted ${db(on)}, muted at 200ms ${db(off)}`);
    }
    // The setter does not persist. Every suite sets Sfx.muted on entry and
    // restores it on exit; one that threw halfway would otherwise leave the
    // player's game muted for good.
    {
      let before = null; try { before = localStorage.getItem('ts-muted'); } catch (e) { /* blocked */ }
      const was = Sfx.muted;
      Sfx.muted = !was;
      let during = null; try { during = localStorage.getItem('ts-muted'); } catch (e) { /* blocked */ }
      const flips = Sfx.muted === !was && Audio2.muted === !was;
      Sfx.muted = was;
      rec('mute', 'Sfx.muted drives the bus and does not write storage', flips && during === before,
          `toggled ${was} → ${!was}; storage ${JSON.stringify(before)} → ${JSON.stringify(during)}`);
    }
  } finally {
    // eslint-disable-next-line no-global-assign
    update = liveUpdate;
  }

  // ------------------------------------------------------ in the game ----
  // The renders above prove the sounds; these prove they are played at the
  // moment they belong to. Each voice is replaced by a recorder for the
  // length of one check.
  const wasMuted = Sfx.muted; Sfx.muted = true;
  const spy = names => {
    const log = [], saved = {};
    for (const n of names) { saved[n] = Sfx[n]; Sfx[n] = (...a) => log.push({ n, a }); }
    return { log, count: n => log.filter(l => l.n === n).length, done: () => Object.assign(Sfx, saved) };
  };
  const step = n => { for (let i = 0; i < n; i++) update(1 / 60); };
  const real = n => { for (let i = 0; i < n; i++) { const h = tick(1 / 60); draw(); afterDraw(1 / 60, h); } };
  const clear = () => { keys.left = keys.right = keys.jump = keys.fire = false; };
  const floorY = 15 * TILE;
  const calm = () => { reset(); clear(); enemies.forEach(e => e.alive = false); grace = 0; Fx.clear(); };

  try {
    // LAND: a real fall from 120px, and a step down that must stay silent.
    {
      calm(); player.y = floorY - player.h - 120; player.vy = 0;
      const s = spy(['land']);
      let fell = 0; for (let i = 0; i < 90 && !player.onGround; i++) { step(1); fell = Math.max(fell, player.vy); }
      step(3); s.done();
      const f = s.log[0] && s.log[0].a[0];
      rec('game', 'a real landing plays land(), once, graded by the fall',
          fell > LAND_VY && s.count('land') === 1 && Math.abs(f - Math.min(1.6, fell / 380)) < 0.05,
          `fell at ${fell.toFixed(0)}px/s (bar ${LAND_VY}); land ×${s.count('land')} force ${f == null ? '—' : f3(f)}`);
    }
    {
      calm(); player.y = floorY - player.h; step(10);
      let flips = 0, was = player.onGround;
      const s = spy(['land']);
      for (let i = 0; i < 120; i++) { step(1); if (player.onGround !== was) flips++; was = player.onGround; }
      s.done();
      // The precondition is the flicker itself: standing, onGround toggles
      // every frame. If it ever stops, this check is no longer testing the
      // thing that made it worth writing, and says so.
      rec('game', 'standing still plays no landings, through the onGround flicker',
          flips > 20 && s.count('land') === 0, `onGround flipped ${flips} times in 120 frames; land ×${s.count('land')}`);
    }

    // STEP: two per stride, on the contact frames, alternating, and never
    // standing or in the air. Driven by REAL frames, because the footstep
    // hangs off the art, which only runs in draw().
    {
      calm(); player.y = floorY - player.h; real(10);
      const s = spy(['step']);
      const at = [];
      const orig = Sfx.step; Sfx.step = w => { at.push({ w, i: art.anim.i, name: art.anim.name }); orig(w); };
      keys.right = true;
      let onRun = 0;
      for (let i = 0; i < 120; i++) { real(1); if (art.anim.name === 'run') onRun++; }
      clear(); s.done();
      const wrongFrame = at.filter(x => x.i !== 0 && x.i !== 8).length;
      const alternates = at.every((x, i) => i === 0 || x.w !== at[i - 1].w);
      // A 16-tick stride at one tick a frame is a step every 8 frames, plus
      // the one on entry: the clip starts on run1, which is a contact.
      const expect = onRun / 8 + 1;
      rec('game', 'running plays a step on each contact frame, alternating feet',
          onRun > 60 && at.length > 0 && wrongFrame === 0 && alternates && Math.abs(at.length - expect) <= 1,
          `${onRun} of 120 frames on the run clip → expect ~${expect.toFixed(1)} steps; heard ${at.length}, ` +
          `${wrongFrame} off the contact frames, ${alternates ? 'alternating' : 'NOT alternating'}`);
    }
    {
      calm(); player.y = floorY - player.h; real(30);
      const s = spy(['step']); real(60); const still = s.count('step'); s.done();
      calm(); player.y = floorY - player.h - 150; player.vy = 0; real(1);
      const s2 = spy(['step']); keys.right = true;
      let airFrames = 0; for (let i = 0; i < 40 && !player.onGround; i++) { real(1); airFrames++; }
      clear(); const air = s2.count('step'); s2.done();
      rec('game', 'no steps standing still, and none in the air',
          still === 0 && air === 0 && airFrames > 10,
          `standing 60 frames: ${still}; ${airFrames} frames airborne holding right: ${air}`);
    }

    // KILL: a rusty soldier, two bullets. The first is a hit, the second a
    // kill and ONLY a kill.
    {
      calm();
      const e = enemies.find(x => x.kind === 't');
      e.alive = true; e.hp = 2;
      const s = spy(['hitToy', 'killToy']);
      const fire = () => { bullets.push({ x: cx(e) - 4, y: cy(e) - 1, w: 5, h: 3, vx: 470, vy: 0, life: 1.1 }); step(1); };
      fire(); const h1 = s.count('hitToy'), k1 = s.count('killToy'), hp1 = e.hp;
      e.hurt = 0; fire(); const h2 = s.count('hitToy'), k2 = s.count('killToy');
      s.done();
      rec('game', 'a hit plays hitToy; the lethal hit plays killToy and not hitToy as well',
          hp1 === 1 && !e.alive && h1 === 1 && k1 === 0 && h2 === 1 && k2 === 1,
          `after shot 1: hp ${hp1}, hitToy ${h1}, killToy ${k1}; after shot 2: alive ${e.alive}, hitToy ${h2}, killToy ${k2}`);
    }

    // LEVEL END: levelClear, not rescue. This line called rescue() until
    // phase 4, so the level ended on the sound of winding a toy up.
    {
      calm();
      const before = state;
      const s = spy(['levelClear', 'rescue', 'wind']);
      player.x = spawn.goal.x; player.y = spawn.goal.y; player.vy = 0; step(1);
      s.done();
      rec('game', 'reaching the exit plays levelClear and not the rescue wind-up',
          before !== 'clear' && state === 'clear' && s.count('levelClear') === 1 && s.count('rescue') === 0 && s.count('wind') === 0,
          `state ${before} → ${state}; levelClear ${s.count('levelClear')}, rescue ${s.count('rescue')}`);
    }
  } finally {
    clear(); reset(); Sfx.muted = wasMuted;
  }

  const failures = out.filter(r => !r.pass);
  const lines = out.map(r => `${r.pass ? 'ok  ' : 'FAIL'} [${r.area}] ${r.name} — ${r.detail}`);
  console.log(lines.join('\n'));
  console.log(`${out.length - failures.length}/${out.length} passed`);
  return { passed: out.length - failures.length, of: out.length, failures, lines };
}
