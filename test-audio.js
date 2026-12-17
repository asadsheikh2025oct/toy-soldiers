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

// WIND RUNS DOWN (excitement round 8) is a switch, on by default. This
// suite's checks measure the level as it was, so it holds the switch off
// while it runs and puts back what it found; a check of the drain sets it
// on itself.
async function runAudioTests() {
  const keep = settings.drain, keepBoss = settings.boss; settings.drain = false; settings.boss = false;   // round 11: the carousel off, as the drain
  try { return await runAudioTestsAsWas(); } finally { settings.drain = keep; settings.boss = keepBoss; }
}
async function runAudioTestsAsWas() {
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

  // No live music while rendering: its timer books notes into whatever
  // context Audio2 holds, which during a render is the offline one.
  const musicWas = Music.playing; Music.stop();
  const render = async (fn, secs = 3, opts = {}) => {
    const rate = opts.sr || SR;
    const oc = new OfflineAudioContext(1, Math.ceil(rate * secs), rate);
    const keepRng = Audio2.rng;
    const keep = { ctx: Audio2.ctx, bus: Audio2.bus, musicGain: Audio2.musicGain, musicOut: Audio2.musicOut, sfx: Audio2.sfx,
                   noise: Audio2.noise, muted: Audio2.muted, sfxOn: Audio2.sfxOn, musicOn: Audio2.musicOn };
    const rnd = Math.random;
    try {
      Math.random = seeded(opts.seed == null ? 1 : opts.seed);
      Audio2.rng = Math.random;                       // the sound's own random, seeded for the render
      Audio2.ctx = null; Audio2.muted = !!opts.muted;
      Audio2.sfxOn = opts.sfxOn !== false; Audio2.musicOn = opts.musicOn !== false;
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
      Audio2.rng = keepRng;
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
    // Envelope: RMS in 5ms windows, COUNTED FROM THE ONSET. The first
    // version counted from sample 0, so the same sound started 5ms later
    // moved all its energy one slot along and the envelope cosine fell to
    // 0.88: an exact copy of `key`, a quarter of a frame late, passed as a
    // different voice. Aligned, a delay is not a difference.
    // "End" is the last window within 40dB of the loudest one - the point
    // after which the sound is not heard over anything else in a room - and
    // is reported on the render's clock, onset included.
    const from = Math.max(0, onset);
    const env = [];
    for (let i = from; i + WIN <= x.length; i += WIN) {
      let s = 0; for (let k = i; k < i + WIN; k++) s += x[k] * x[k];
      env.push(Math.sqrt(s / WIN));
    }
    const top = Math.max(...env);
    let last = 0; env.forEach((v, i) => { if (v > top * 0.01) last = i; });
    const end = (from + (last + 1) * WIN) / SR;
    // Spectrum over the audible part, in log bands.
    const bands = new Float64Array(BANDS);
    let cNum = 0, cDen = 0;
    const to = Math.min(x.length, from + (last + 1) * WIN);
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

  // The game's source, read once: the coverage checks read its calls and the
  // slot checks read numbers out of it rather than retyping them.
  const src = slurp('game.js');
  const FORCE = +(src.match(/player\.fellVy \/ (\d+)/) || [])[1];

  try {
    // ------------------------------------------------------ the voice set --
    // Every function on Sfx is a voice except init. Two are deliberately
    // not called from game.js, and each is named here with the reason so
    // the coverage check below can hold the rest to "every one is wired".
    //
    // The set is PINNED BY NAME. It was `>= 13`, and with Sfx.pop and its
    // one call deleted the suite stayed 30/30 - the jack's lid, which is
    // the warning that it is about to fire, opening in silence. A voice
    // added or removed now fails here until this list is changed on purpose.
    const VOICES = Object.keys(Sfx).filter(k => k !== 'init' && k !== 'muted' && typeof Sfx[k] === 'function');
    // rewind and dry came with the gun's spring (challenge stage B); their
    // wiring is checked in test-challenge.js, where the spring is.
    const PINNED = ['shoot', 'jump', 'land', 'step', 'rewind', 'dry', 'hitToy', 'killToy', 'hurt', 'pop',
                    'key', 'checkpoint', 'wind', 'rescue', 'levelClear', 'jingle',
                    // the carousel boss (excitement round 11): its wake, its landing, its music-box
                    // notes, a shot glancing off it, its grind to a stop, and a web thrown
                    'bossWake', 'bossLand', 'bossNote', 'bossTink', 'bossGrind', 'web'];
    const NOT_CALLED = {
      wind: 'the body of rescue(), which is what game.js calls',
      jingle: 'the splash screen, which is phase 4 round 2',
    };
    {
      const missing = PINNED.filter(k => !VOICES.includes(k)), extra = VOICES.filter(k => !PINNED.includes(k));
      rec('set', `the voice set is exactly the ${PINNED.length} this suite was written against`,
          missing.length === 0 && extra.length === 0,
          `${VOICES.length} voices: ${VOICES.join(', ')}` +
          (missing.length ? ` — MISSING: ${missing.join(', ')}` : '') + (extra.length ? ` — NEW: ${extra.join(', ')}` : ''));
    }

    // ------------------------------------------------ the chain's pitch --
    // Excitement round 10 (P7), as REVIEW-EX-R10 M3 tuned it: link 1 is the
    // kill as it was (near 300 Hz, with its wobble); from link 2 the tin is
    // D minor pentatonic on D4 (293.66 Hz): +3 +5 +7 +10 +12 +15 +17
    // semitones for links 2-8, held from 8 on. The figures are written here,
    // not read from audio.js. Measured from the render: the strongest partial
    // within 1.5 semitones of where the tin's lowest should be, in the first
    // 80 ms, from a zero-padded FFT with a parabolic peak.
    {
      const peakNear = (x, hz) => {
        let on = 0; while (on < x.length && Math.abs(x[on]) < 1e-3) on++;
        const M = 65536, L = Math.round(SR * 0.08), re = new Float64Array(M), im = new Float64Array(M);
        for (let k = 0; k < L && on + k < x.length; k++) re[k] = x[on + k] * (0.5 - 0.5 * Math.cos(2 * Math.PI * k / (L - 1)));
        fft(re, im);
        const mag = k => Math.hypot(re[k], im[k]);
        let best = 0, bk = 0;
        for (let k = Math.floor(hz * Math.pow(2, -1.5 / 12) * M / SR); k <= Math.ceil(hz * Math.pow(2, 1.5 / 12) * M / SR); k++) if (mag(k) > best) { best = mag(k); bk = k; }
        const a = mag(bk - 1), b = mag(bk), c = mag(bk + 1), d = 0.5 * (a - c) / (a - 2 * b + c || 1);
        return (bk + d) * SR / M;
      };
      const D4 = 293.66, PLAN = [3, 5, 7, 10, 12, 15, 17];
      const got = [];
      for (let link = 2; link <= 9; link++) {
        const want = D4 * Math.pow(2, PLAN[Math.min(7, link - 1) - 1] / 12);
        got.push({ link, want, hz: peakNear(await render(() => Sfx.killToy(link), 1), want) });
      }
      const ones = [];
      for (const seed of [1, 2, 3, 4, 5, 6]) ones.push(peakNear(await render(() => Sfx.killToy(1), 1, { seed }), 300));
      const tuned = got.filter(g => g.link <= 8).every(g => Math.abs(12 * Math.log2(g.hz / g.want)) <= 0.3);
      const rises = got.slice(0, 7).every((g, i) => i === 0 || g.hz > got[i - 1].hz) && Math.max(...ones) < got[0].hz;
      const held = Math.abs(12 * Math.log2(got[7].hz / got[6].hz)) <= 0.05;
      const k1 = await render(() => Sfx.killToy(1), 1), k0 = await render(() => Sfx.killToy(), 1);
      // Within 1e-6: two renders of the same call differ by about 1.5e-8 (float).
      let diff = k0.length === k1.length ? 0 : Infinity; for (let i = 0; i < k0.length; i++) diff = Math.max(diff, Math.abs(k0[i] - k1[i]));
      const same = diff <= 1e-6;
      rec('chain-pitch', 'each link of a chain is struck higher than the last: links 2-8 on D minor pentatonic from D4 (\u00b10.3 semitone), held from 8 on, every lone kill (six wobbles) under link 2; a kill with no link given is the lone one (within 1e-6)',
          tuned && rises && held && same,
          `lone ${ones.map(h => h.toFixed(1)).join(' ')} Hz; ${got.map(g => 'x' + g.link + ' ' + g.hz.toFixed(1) + ' (' + (12 * Math.log2(g.hz / g.want)).toFixed(2) + ')').join(', ')}; ` +
          `tuned ${tuned}, rises ${rises}, held ${held}; killToy() equal to killToy(1): ${same} (largest difference ${diff.toExponential(1)})`);
    }

    // ------------------------------------------------------------ coverage --
    // The audio equivalent of a clip that is named and never advances: a
    // voice with no call site is a sound the player never hears, and a call
    // to a name that does not exist throws inside update() and stops the
    // game. Read from the source, the way phase 3's showcase check was.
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

    // THROUGH A PHONE'S SPEAKER (LEVEL1-ROUNDS-PLAN, "done" item 7): it
    // passes almost nothing under 300 Hz, so every voice is measured again
    // through a 300 Hz high-pass (a second-order RBJ filter, run over the
    // render here) and must still clear -40 dBFS. The footstep did not: -41.3
    // (REVIEW-PHASE4-PASS1, §1 item 3).
    const highpass = (x, fc = 300) => {
      const w = 2 * Math.PI * fc / SR, al = Math.sin(w) / (2 * Math.SQRT1_2), c = Math.cos(w), a0 = 1 + al;
      const b0 = (1 + c) / 2 / a0, b1 = -(1 + c) / a0, b2 = b0, a1 = -2 * c / a0, a2 = (1 - al) / a0;
      const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
      return y;
    };
    const peakOf = x => { let p = 0; for (const v of x) p = Math.max(p, Math.abs(v)); return p; };
    const rmsOf = (x, a = 0, b = x.length) => { let e = 0; for (let i = a; i < b; i++) e += x[i] * x[i]; return Math.sqrt(e / Math.max(1, b - a)); };
    // The footstep is noise, and a peak of noise depends on the slice that
    // comes up (REVIEW-L1-R5, S3): it is rendered on twelve seeds, each foot,
    // and its worst counts.
    const HP = {};
    for (const k of VOICES) HP[k] = peakOf(highpass(await render(() => Sfx[k](...(args[k] || [])), 3)));
    const stepSeeds = [];
    for (let sd = 1; sd <= 12; sd++) for (const w of [0, 1]) stepSeeds.push(peakOf(highpass(await render(() => Sfx.step(w), 0.5, { seed: sd }))));
    HP.step = Math.min(...stepSeeds);
    const quiet = VOICES.filter(k => !(HP[k] > 0.01));
    rec('phone', 'every voice still clears -40dBFS through a 300 Hz high-pass, as a phone speaker plays it', quiet.length === 0,
        VOICES.map(k => `${k} ${db(HP[k])}`).join(', ') + (quiet.length ? ` — UNDER: ${quiet.join(', ')}` : ''));

    // THE SOUND HAS ITS OWN RANDOM (REVIEW-L1-R8, S2): with a live context,
    // every voice and a bar of music draw nothing from Math.random, which is
    // the game's - and the bots' seeded stream.
    {
      Sfx.init();
      const realR = Math.random; let draws = 0;
      Math.random = function () { draws++; return realR(); };
      try { for (const k of VOICES) Sfx[k](...(args[k] || [])); Music.bookAhead(Music.BAR, null, { from: Music.INTRO, layer: 2 }); } finally { Math.random = realR; }
      rec('random', 'with a live audio context, no voice and no bar of music draws on the game\'s random numbers',
          Audio2.ready() && draws === 0, `context ${Audio2.ready()}; ${VOICES.length} voices and a bar of music in L2 drew ${draws} times`);
    }
    // THE MUSIC (excitement rounds 1 and 3): sketch B's full track, 32 bars,
    // rendered through the same bus and measured against REVIEW-L1-EXCITEMENT
    // §8.6's bars. The whole song is rendered once through - the intro and
    // the 30-bar loop - in L1 (the lead, the sixteenth hats and the tin on)
    // unless it says L0 or L2.
    const SONG = Music.LEN * Music.STEP, LOOPSEC = Music.LOOP * Music.STEP;
    const PERC = ['kick', 'snare', 'hat', 'tin'], PARTS = ['lead', 'bass', 'arp', 'kick', 'snare', 'hat', 'tin'], PARTS2 = ['bass8', 'crash'];
    const play = (only = null, layer = 1) => render(() => Music.bookAhead(Music.LEN, only, { layer }), SONG + 1.2);
    // ONSETS, counted in the sound: RMS in 2 ms windows through the phone's
    // high-pass; an onset is a window above -60 dB and more than twice the
    // window 6 ms before it, at least 30 ms after the last. The bookings
    // start 10 ms in. A window is 88 samples, 1.9955 ms: its time is read as
    // that, not as 2 ms (round 3: counted at 2 ms, every onset ran 0.23%
    // late, 3.5 ms a bar - hidden over the 12.6 s sketches, half a sixteenth
    // by the end of the 50 s song).
    const onsetsOf = x => {
      const W2 = Math.round(SR * 0.002), env = [];
      for (let i = 0; i + W2 <= x.length; i += W2) env.push(rmsOf(x, i, i + W2));
      const at = []; let last = -1e9;
      for (let w = 3; w < env.length; w++)
        if (env[w] > 1e-3 && env[w] > 2 * env[w - 3] && w - last >= 15) { at.push(w * W2 / SR); last = w; }
      return at;
    };
    const inSong = ts => ts.filter(t => t < SONG + 0.005);
    // What the data books, step by step, for comparison with what is heard.
    const booked = (parts, layer = 1) => { let n = 0; for (let i = 0; i < Music.LEN; i++) if (Music.notes(i, layer).some(q => parts.includes(q.part))) n++; return n; };
    const mus = await play(), musHP = highpass(mus);
    const M8 = { mus, musHP, peak: peakOf(musHP), rms: rmsOf(musHP), rms8: rmsOf(musHP, 0, Math.round(SR * SONG)) };
    const floorFx = Math.min(...VOICES.map(k => HP[k]));
    // THE SHAPE: 32 bars, the intro once and the other 30 looped, the loop
    // 45 s or more (§8.6; ex-r1's review N1: the sketch looped in 12.6 s);
    // the step after the last bar is bar 3's first, for ever; and no 2-bar
    // block of the lead repeated more than 4 times in a row.
    {
      const same = (a, b) => JSON.stringify(Music.notes(a, 2)) === JSON.stringify(Music.notes(b, 2));
      let loops = true; for (let k = 0; k < Music.LOOP * 2; k += 7) loops = loops && same(Music.LEN + k, Music.INTRO + (k % Music.LOOP));
      const two = []; for (let b = 2; b + 1 < Music.BARS; b += 2) two.push(Music.lead.slice(b * Music.BAR, (b + 2) * Music.BAR).join(' '));
      let run = 1, most = 1; for (let i = 1; i < two.length; i++) { run = two[i] === two[i - 1] ? run + 1 : 1; most = Math.max(most, run); }
      rec('music', 'the track is 32 bars: the intro once, then a loop of bars 3-32 of 45 s or more, no 2-bar block repeated more than 4 times in a row',
          Music.BARS === 32 && Music.INTRO === 2 * Music.BAR && LOOPSEC >= 45 && loops && most <= 4,
          `${Music.BARS} bars, ${SONG.toFixed(2)} s once through; the loop ${Music.LOOP / Music.BAR} bars, ${LOOPSEC.toFixed(2)} s; bar 33 is bar 3 ${loops}; most 2-bar blocks in a row ${most}`);
    }
    // It must be heard and sit under the effects through the phone's
    // high-pass: its loudest moment under the shot BY 3 dB OR MORE in every
    // layer (ex-r1's review N3: the sketches' margin was 1.2-2.0 dB, and L2
    // adds a crash and a doubled bass), its average under the quietest
    // voice's peak; each of its parts heard, not only their sum
    // (REVIEW-L1-R5, S2); and no gap.
    {
      let silentStretch = 0, run = 0;
      const win = Math.round(SR * 0.05);
      for (let i = 0; i + win < Math.round(SR * SONG); i += win) { run = rmsOf(mus, i, i + win) < 1e-4 ? run + 1 : 0; silentStretch = Math.max(silentStretch, run); }
      const parts = {};
      for (const p of PARTS) parts[p] = peakOf(highpass(await play(p)));
      for (const p of PARTS2) parts[p] = peakOf(highpass(await play(p, 2)));
      const l0 = peakOf(highpass(await play(null, 0))), l2 = peakOf(highpass(await play(null, 2)));
      const margin = x => 20 * Math.log10(HP.shoot / x);
      const worst = Math.min(margin(M8.peak), margin(l0), margin(l2));
      // The kill on its own too (ex-r3's review N3: the brief asks for the
      // shot AND the kill on top, and only the shot was checked).
      const killBy = Math.min(...[M8.peak, l0, l2].map(x => 20 * Math.log10(HP.killToy / x)));
      rec('music', 'the music and each of its nine parts are heard, it sits 3 dB or more under the shot and the kill through a phone speaker in all three layers, and never drops out for half a second',
          M8.peak > 0.01 && Object.values(parts).every(v => v > 0.01) && worst >= 3 && killBy >= 3 && M8.rms < floorFx && silentStretch * 0.05 < 0.5,
          `parts: ${Object.entries(parts).map(([p, v]) => p + ' ' + db(v)).join(', ')}; the song (${SONG.toFixed(2)}s): peak L0 ${db(l0)}, L1 ${db(M8.peak)}, L2 ${db(l2)}; the shot ${db(HP.shoot)}, so ${worst.toFixed(1)} dB under at the closest; the kill ${db(HP.killToy)}, ${killBy.toFixed(1)} dB; RMS ${db(M8.rms)} against the quietest voice's ${db(floorFx)}; longest silence ${(silentStretch * 0.05).toFixed(2)}s`);
    }
    // THE FOOTSTEP OVER THE MUSIC, short-term (REVIEW-L1-R5, S3): the
    // step's level over its 35 ms, worst of its 24 renders, against the
    // music's level over every 35 ms window of the song: the step must be
    // above the music's median window, so on most steps it is heard.
    {
      const W35 = Math.round(SR * 0.035);
      let stepRms = Infinity;
      for (let sd = 1; sd <= 12; sd++) for (const w of [0, 1]) { const x = highpass(await render(() => Sfx.step(w), 0.5, { seed: sd })); let best = 0; for (let i = 0; i + W35 < x.length; i += 64) best = Math.max(best, rmsOf(x, i, i + W35)); stepRms = Math.min(stepRms, best); }
      const wins = [];
      for (let i = 0; i + W35 < Math.round(SR * SONG); i += W35) wins.push(rmsOf(musHP, i, i + W35));
      wins.sort((a, b) => a - b);
      const med = wins[Math.floor(wins.length / 2)], p90 = wins[Math.floor(wins.length * 0.9)];
      rec('music', 'through a phone speaker the quietest footstep is louder than the music\'s median moment',
          stepRms > med, `the quietest of 24 footsteps over its 35 ms: ${db(stepRms)}; the music's 35 ms windows: median ${db(med)}, 90th percentile ${db(p90)}`);
    }
    // THE LEVEL AGAINST THE OLD TRACK (§8.6: "no more than 3 dB above
    // it"). OLD_RMS is the ex-r0 track's eight bars (19.2 s, the 1.2 s tail
    // left out) through this same high-pass, measured in this suite's render
    // on 2026-12-15 before the track was replaced: -45.4 dB.
    {
      const OLD_RMS = -45.4, d = 20 * Math.log10(M8.rms8);
      rec('music', 'the track\'s RMS through the phone high-pass is not more than 3 dB above the old track\'s',
          d <= OLD_RMS + 3, `${d.toFixed(1)}dB against the old ${OLD_RMS}dB, bar ${(OLD_RMS + 3).toFixed(1)}dB`);
    }
    // THE TEMPO, heard: 152 bpm in sixteenths. Each booked hat is matched
    // to an onset heard within 10 ms of its booking (the onset rule finds a
    // hat 3-7 ms after it is booked), and the first and last matched turned
    // back into beats a minute over the sixteenths between them.
    // Preconditions: 99% of the booked hats heard where booked, and no more
    // than 1% of what is heard unbooked.
    {
      const on = inSong(onsetsOf(highpass(await play('hat'))));
      const steps = []; for (let i = 0; i < Music.LEN; i++) if (Music.notes(i, 1).some(q => q.part === 'hat')) steps.push(i);
      const at = st => 0.01 + st * Music.STEP;
      const pairs = steps.map(st => { const o = on.find(x => Math.abs(x - at(st)) < 0.01); return o == null ? null : [st, o]; }).filter(Boolean);
      const extra = on.filter(x => !steps.some(st => Math.abs(x - at(st)) < 0.01)).length;
      const [s0, o0] = pairs[0] || [0, 0], [s1, o1] = pairs[pairs.length - 1] || [0, 0];
      const bpm = s1 > s0 ? 60 / (4 * (o1 - o0) / (s1 - s0)) : 0;
      rec('tempo', '152 bpm in sixteenths, measured from the hats',
          pairs.length >= steps.length * 0.99 && extra <= steps.length * 0.01 && Math.abs(bpm - 152) < 0.5 && Math.abs(Music.BPM - 152) < 1e-9,
          `${pairs.length} of ${steps.length} booked hats heard within 10 ms of their booking, ${extra} onsets unbooked; first to last matched over ${s1 - s0} sixteenths = ${bpm.toFixed(2)} bpm`);
    }
    // THE KICK: on beat one of every bar, and a phone hears it - through
    // the high-pass it peaks within 6 dB of the snare (the click doing its
    // job). Each bar's first 30 ms of the kick alone must clear -40 dB.
    {
      const BARSEC = Music.BAR * Music.STEP;
      const kick = highpass(await play('kick')), snare = peakOf(highpass(await play('snare')));
      const firsts = [];
      for (let b = 0; b < Music.BARS; b++) { const s = Math.round(SR * (0.01 + b * BARSEC)); let p = 0; for (let i = s; i < s + Math.round(SR * 0.03); i++) p = Math.max(p, Math.abs(kick[i])); firsts.push(p); }
      const kp = peakOf(kick), gapDb = 20 * Math.log10(kp / snare);
      rec('kick', 'a kick on beat one of every bar of the 32, heard through the phone high-pass within 6 dB of the snare',
          firsts.length === 32 && firsts.every(p => p > 0.01) && Math.abs(gapDb) <= 6,
          `beat one, quietest of the 32 bars ${db(Math.min(...firsts))}; kick peak ${db(kp)}, snare ${db(snare)} (${gapDb >= 0 ? '+' : ''}${gapDb.toFixed(1)} dB)`);
    }
    // THE PERCUSSION'S ONSETS A SECOND, heard (§8.6: at least 6 in L0, 9 in
    // L1), with what the data books as the precondition that the counter
    // counts (within 10%).
    {
      const got = [];
      for (const layer of [0, 1]) {
        const heard = inSong(onsetsOf(highpass(await play(PERC, layer)))).length, want = booked(PERC, layer);
        got.push({ layer, heard, want, rate: heard / SONG });
      }
      rec('drums', 'at least 6 percussion onsets a second in L0 and 9 in L1, heard, over the whole song',
          got[0].rate >= 6 && got[1].rate >= 9 && got.every(g => Math.abs(g.heard - g.want) <= g.want * 0.1),
          got.map(g => `L${g.layer} ${g.rate.toFixed(2)}/s (${g.heard} heard, ${g.want} booked)`).join('; '));
    }
    // THE LEAD: 4 to 6 notes a second (§8.6), heard, against the booked count.
    {
      const heard = inSong(onsetsOf(highpass(await play('lead')))).length, want = booked(['lead']);
      rec('lead', 'the lead plays 4 to 6 notes a second over the whole song, heard',
          heard / SONG >= 4 && heard / SONG <= 6 && Math.abs(heard - want) <= 1,
          `${heard} lead onsets heard, ${want} booked, over ${SONG.toFixed(2)} s: ${(heard / SONG).toFixed(2)} a second`);
    }
    // NOT SELF-BORROWED (§8.6, the mechanical half of the originality
    // check): no run of five lead notes - four intervals in semitones - is
    // shared with the old tune or the jingle. The old tune is the ex-r0
    // track's melody, as written in its audio.js; the jingle's notes are
    // read from Sfx.jingle's source. Both melodies are taken as loops (the
    // intro has no lead, so the song's lead as a loop is the loop's). The
    // rest is Fahad's ears: this proves only that it is not our own.
    {
      const midi = f => Math.round(12 * Math.log2(f / 440) + 69);
      const OLD = ('E5 . C5 F5 . E5 A4 . B4 . D5 . C5 . - - F5 . D5 G5 . F5 B4 . C5 . E5 . D5 . - - ' +
                   'E5 G5 C6 . B5 G5 A5 . G5 E5 F5 . D5 . - - C5 D5 E5 G5 F5 D5 B4 . C5 . . . - - - -').split(' ').filter(n => n !== '.' && n !== '-').map(n => midi(Music.hz(n)));
      const jsrc = String(Sfx.jingle), arr = /\[([\d,\s]+)\]\.forEach/.exec(jsrc), top = /tone\((\d+), \1, 0\.9/.exec(jsrc);
      const JING = arr && top ? [...arr[1].split(',').map(Number), +top[1]].map(midi) : [];
      const runs = (m, loop) => { const s = new Set(); for (let i = 0; i < (loop ? m.length : m.length - 4); i++) { const r = []; for (let j = 0; j < 4; j++) r.push(m[(i + j + 1) % m.length] - m[(i + j) % m.length]); s.add(r.join(',')); } return s; };
      const old = runs(OLD, true), jing = runs(JING, false);
      const lead = Music.lead.filter(n => n !== '.' && n !== '-').map(n => midi(Music.hz(n)));
      const mine = runs(lead, true), hit = [...mine].filter(r => old.has(r) || jing.has(r));
      rec('melody', 'the lead shares no five-note interval run with the old tune or the jingle',
          OLD.length === 34 && JING.length === 5 && lead.length > 150 && hit.length === 0,
          `old tune ${OLD.length} notes, jingle ${JING.map(String).join(' ')} (MIDI); the lead ${lead.length} notes, ${mine.size} runs, ${hit.length ? 'SHARED ' + hit.join(' | ') : 'none shared'}`);

      // NOT A KNOWN TUNE WE HAVE BEEN CAUGHT NEAR (ex-r1's review, B-1 and
      // B-2): no run of six lead notes - five intervals - is shared with
      // the well-known openings of the three tunes the review heard in the
      // sketches. Written as note names from memory of how they go, in A
      // minor; only the intervals count, so the key doesn't matter. Six
      // notes, not five: at five, neighbour turns and scale steps that a
      // thousand tunes share would match (the review's §3.1). This catches
      // only these three; the rest is still a reviewer's and Fahad's ears.
      const KNOWN = {
        'Bella Ciao': 'E4 A4 B4 C5 A4 E4 A4 B4 C5 A4 E4 A4 B4 C5 B4 A4 C5 B4 A4 C5 B4 A4 E5 E5 D5 E5 F5 F5',
        'Greensleeves': 'A4 C5 D5 E5 F5 E5 D5 B4 G4 A4 B4 C5 A4 A4 G#4 A4 B4 G#4 E4 A4 C5 D5 E5 F5 E5 D5 B4 G4 A4 B4 C5 B4 A4 G#4 F#4 G#4 A4',
        'Korobeiniki': 'E5 B4 C5 D5 C5 B4 A4 A4 C5 E5 D5 C5 B4 C5 D5 E5 C5 A4 A4 D5 F5 A5 G5 F5 E5 C5 E5 D5 C5 B4 B4 C5 D5 E5 C5 A4 A4',
      };
      const runs6 = (m, loop) => { const s = new Set(); for (let i = 0; i < (loop ? m.length : m.length - 5); i++) { const r = []; for (let j = 0; j < 5; j++) r.push(m[(i + j + 1) % m.length] - m[(i + j) % m.length]); s.add(r.join(',')); } return s; };
      const known = Object.entries(KNOWN).map(([k, v]) => [k, runs6(v.split(' ').map(n => midi(Music.hz(n))), false)]);
      const mine6 = runs6(lead, true), hit6 = [];
      for (const [k, r] of known) for (const x of mine6) if (r.has(x)) hit6.push(k + ' ' + x);
      rec('melody', 'the lead shares no six-note interval run with Bella Ciao, Greensleeves or Korobeiniki',
          known.every(([, r]) => r.size >= 15) && lead.length > 150 && hit6.length === 0,
          known.map(([k, r]) => `${k} ${r.size} runs`).join(', ') + `; the lead ${mine6.size} six-note runs, ${hit6.length ? 'SHARED ' + hit6.join(' | ') : 'none shared'}`);

      // NO PEDAL-NOTE FIGURE (ex-r3's review B1; Fahad, 2026-12-16: "yes
      // there's a mild resemblence, rewrite the part that resembles the
      // bloody tears tune"): round 3's turnaround struck one pitch on
      // every other note with a line moving above it (bar 27, A A D A F A
      // E A). No lead bar may hold one pitch on every other note three
      // times running (X ? X ? X): five notes, most of any bar of 7-9.
      // A repeated note (A5 A5, the hook's own) is not the figure.
      const pedal = [];
      Music.SONG.forEach(([, , , l], b) => {
        const ns = l.split(/\s+/).filter(n => n !== '.' && n !== '-');
        for (let i = 0; i + 4 < ns.length; i++) if (ns[i] === ns[i + 2] && ns[i] === ns[i + 4]) { pedal.push(`bar ${b + 1}: ${ns.slice(i, i + 5).join(' ')}`); break; }
      });
      const self = ['A5', 'A5', 'D6', 'A5', 'F6', 'A5'].some((n, i, a) => i + 4 < a.length && n === a[i + 2] && n === a[i + 4]);   // the rule finds the old figure
      rec('melody', 'no lead bar strikes one pitch on every other note three times running (the pedal figure of round 3\'s turnaround)',
          Music.SONG.length === 32 && self && pedal.length === 0,
          `${Music.SONG.length} bars read; ${pedal.length ? 'PEDAL ' + pedal.join(' | ') : 'none'}`);
    }
    // THE LAYERS (§8.6: "switches at most once every 2 bars"): fed a toy in
    // reach on patterns of bars - one bar on and two off, one on and three
    // off, and 64 bars of a fixed scramble - the layer never changes twice
    // inside two bars, and the patterns do make it change (at least four
    // times in each); held in reach it goes up on the first bar line, and
    // comes down on the first bar without (round 3; it was two). In the toy
    // box (2) it goes to L2, and from L1 only after L1 has stood two bars.
    {
      const walk = (pattern, st = { layer: 0, held: 2, quiet: 2 }) => { const seen = []; for (const n of pattern) { st = Music.nextLayer(st, n); seen.push(st.layer); } return seen; };
      const changes = seen => { const at = []; for (let i = 1; i < seen.length; i++) if (seen[i] !== seen[i - 1]) at.push(i); return at; };
      let q = 7; const scramble = Array.from({ length: 64 }, () => { q = (q * 75 + 74) % 65537; return q % 3 === 0; });
      const pats = { '1 on 2 off': Array.from({ length: 30 }, (_, i) => i % 3 === 0), '1 on 3 off': Array.from({ length: 32 }, (_, i) => i % 4 === 0), scramble,
                     'near then the box': Array.from({ length: 24 }, (_, i) => i < 1 ? 1 : i < 12 ? (i % 4 === 0 ? 1 : 0) : 2) };
      const got = Object.entries(pats).map(([k, p]) => { const seen = walk(p), ch = changes([0, ...seen]); return { k, seen: seen.join(''), n: ch.length, gap: ch.length > 1 ? Math.min(...ch.slice(1).map((c, i) => c - ch[i])) : Infinity }; });
      const steady = walk(Array(8).fill(true).concat(Array(8).fill(false)));
      const box = walk([1, 2, 2, 2]), boxCold = walk([2, 2]);
      rec('layers', 'the layer goes up on the first bar with a toy in reach, down on the first bar without, to L2 in the toy box, and never changes twice inside two bars',
          steady[0] === 1 && steady.indexOf(0, 8) === 8 && got.every(g => g.n >= (g.k === 'near then the box' ? 2 : 4) && g.gap >= 2) &&
          box.join('') === '1122' && boxCold[0] === 2,
          got.map(g => `${g.k}: ${g.seen} (${g.n} changes, closest ${g.gap} bars apart)`).join('; ') + `; in reach 8 bars then not: ${steady.join('')}; a toy, then the box: ${box.join('')}; the box from cold: ${boxCold.join('')}`);
    }
    // The two switches each silence their own half and nothing else.
    // In the same order as the render they are compared with: the shot and
    // the snare draw on the same seeded random numbers.
    const noFx = await render(() => { Music.bookAhead(8); Sfx.shoot(); }, 2, { sfxOn: false });
    const noMus = await render(() => { Sfx.shoot(); Music.bookAhead(8); }, 2, { musicOn: false });
    const onlyMus = await render(() => Music.bookAhead(8), 2), onlyFx = await render(() => Sfx.shoot(), 2);
    const diff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) d = Math.max(d, Math.abs(a[i] - b[i])); return d; };
    rec('switches', 'the effects switch silences the effects and not the music, the music switch the music and not the effects',
        diff(noFx, onlyMus) < 1e-6 && diff(noMus, onlyFx) < 1e-6 && peakOf(onlyMus) > 0.01 && peakOf(onlyFx) > 0.01,
        `effects off: ${diff(noFx, onlyMus).toExponential(1)} from the music alone; music off: ${diff(noMus, onlyFx).toExponential(1)} from the shot alone`);
    // UNDER HIT-STOP the music ducks: a toy stopped at 1.2s, and the
    // music's level in the 0.15s after it against the same 0.15s of the same
    // music with no kill (effects off, so it is the music measured). It was
    // against the 0.15s before; with drums in the track that compares one
    // beat with another, and with the tempo moved it failed with the duck
    // untouched (excitement round 1).
    const ducked = await render(() => Music.bookAhead(32, null, { from: Music.INTRO }), 3, { sfxOn: false, at: [{ t: 1.2, f: () => Sfx.killToy() }] });
    const plain = await render(() => Music.bookAhead(32, null, { from: Music.INTRO }), 3, { sfxOn: false });
    const before = rmsOf(plain, Math.round(SR * 1.2), Math.round(SR * 1.35)), after = rmsOf(ducked, Math.round(SR * 1.2), Math.round(SR * 1.35));
    rec('duck', 'the music ducks under a kill\'s hit-stop', before > 1e-3 && after < before * 0.75,
        `music RMS ${db(after)} in the 0.15s after the kill, ${db(before)} in the same 0.15s with no kill`);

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
    //
    // The start times are built THE WAY THE GAME BUILDS THEM: currentTime
    // advances in 128-sample quanta and the voices add their own delays, so
    // each start is a quantum boundary plus one of those delays, added in
    // floats. Sweeping fractions of a sample did not reproduce the bug.
    //
    // MEASURED AS WHAT IT IS: one sample far above its neighbours. The
    // second version compared the loudest sample anywhere with the volume
    // asked for, and band-filtered noise has a crest factor of its own -
    // correct code read up to 2.19x against a 2x bar at 48kHz, so the bar
    // sat inside the noise. Now each burst's first few samples are held
    // against the median of the next 10ms of the same burst. And it is
    // rendered at 48kHz as well as 44.1kHz, because 48k is what a fresh
    // AudioContext reported in this browser, and the delays are whole
    // samples at one rate and not the other.
    //
    // The tone half has never reproduced the spike in Chromium (an
    // OscillatorNode emits nothing before its start); it is measured the
    // same way so that an engine where it does would fail here.
    {
      const DELAYS = [0, 0.01, 0.03, 0.04, 0.05, 0.07, 0.1, 0.14, 0.42, 0.5];
      const sweep = async (make, sr) => {
        const starts = [];
        const x = await render(() => {
          for (let k = 0; k < 300; k++) {
            const t = (k * 17 * 128) / sr + DELAYS[k % DELAYS.length];
            starts.push(t); make(t);
          }
        }, 16, { sr });
        const ref = Math.round(0.01 * sr);
        let worst = 0;
        for (const t of starts) {
          const s = Math.floor(t * sr);
          let head = 0; for (let i = s - 2; i <= s + 3; i++) head = Math.max(head, Math.abs(x[i] || 0));
          const body = Array.from(x.subarray(s + 4, s + 4 + ref), Math.abs).sort((a, b) => a - b);
          const med = body[body.length >> 1] || 1e-9;
          worst = Math.max(worst, head / med);
        }
        return worst;
      };
      const SPIKE = 15;
      const got = [];
      for (const sr of [44100, 48000]) {
        got.push({ sr, h: await sweep(d => Audio2.hiss(0.03, 0.01, 2500, 11000, d), sr),
                       t: await sweep(d => Audio2.tone(760, 266, 0.04, 'square', 0.035, d), sr),
                       // the music's note(), filtered and on the pulse wave (excitement round 1)
                       n: await sweep(d => Audio2.note(760, 0.04, { wave: 'pulse', vol: 0.035, delay: d, lp: 1200, q: 4 }), sr) });
      }
      rec('level', 'no primitive lets a stray full-gain sample through, at 44.1k or 48k',
          got.every(g => g.h < SPIKE && g.t < SPIKE && g.n < SPIKE),
          got.map(g => `${g.sr / 1000}k: hiss ${g.h.toFixed(1)}×, tone ${g.t.toFixed(1)}×, note ${g.n.toFixed(1)}×`).join('; ') +
          ` (burst onset over its own median, 300 starts each; bar ${SPIKE}×)`);
    }

    // ------------------------------------------------------------- slots --
    // THE KILL'S SLOT. Three frames of hit-stop, HOLD seconds, and the plan
    // says the sound there is an impact, not a sustain: its peak lands
    // inside the first of them. Precondition: HOLD is the three-frame hold
    // this is about, read from the game and not retyped here.
    // On the SOUND'S clock: relative to when it is scheduled. The real
    // context here reported 10ms base and 40ms output latency, so what
    // reaches the speaker is later by about the whole hold; the screen is
    // late too, and nothing here measures whether the two land together.
    rec('slot', 'killToy peaks inside the first hit-stop frame, counted from when it is scheduled',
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
    // Run steps come two per stride. One that rang longer than the gap
    // between them would smear into a hum. The gap is read from the clip:
    // the contact frames soldier.js derives, times the ticks each frame
    // holds - not typed here, where a re-timed clip would leave it behind.
    {
      const C = Soldier.runContacts, ticks = Soldier.clips.run.frames.slice(C[0], C[1]).reduce((s, f) => s + f[1], 0);
      const gap = ticks / 60;
      rec('slot', 'a footstep is over before the other foot lands',
          C.length === 2 && gap > 0 && M.step.end < gap,
          `step audible ${(M.step.end * 1000).toFixed(0)}ms; contacts on run frames ${C.join(' and ')}, ` +
          `${(gap * 1000).toFixed(0)}ms apart`);
    }

    // Landing is graded: the softest landing that sounds at all (fellVy just
    // over LAND_VY) against the hardest (1.6). The divisor is read out of
    // the landing in game.js, not retyped.
    {
      const soft = measure(await render(() => Sfx.land(LAND_VY / FORCE), 2));
      const hard = measure(await render(() => Sfx.land(1.6), 2));
      rec('slot', 'a hard landing is louder than a soft one', !!FORCE && hard.peak > soft.peak * 2,
          FORCE ? `force ${f3(LAND_VY / FORCE)} → ${db(soft.peak)}, force 1.6 → ${db(hard.peak)}`
                : 'COULD NOT READ the force divisor from game.js');
    }

    // "The only sound here that takes its time" - the wind's comment. Held
    // to it against everything heard DURING play; the level end and the
    // splash are outside play.
    {
      // bossGrind is the carousel's finish (round 11b), after the last toy has
      // stopped: the level's end, like levelClear. [level]'s 2.5 s still holds it.
      const inPlay = VOICES.filter(k => !['wind', 'rescue', 'levelClear', 'jingle', 'bossGrind'].includes(k));
      const longer = inPlay.filter(k => M[k].end >= M.wind.end);
      rec('slot', 'winding the rescue toy is the longest sound in play', longer.length === 0,
          `wind ${M.wind.end.toFixed(2)}s; next longest ` +
          inPlay.map(k => [k, M[k].end]).sort((a, b) => b[1] - a[1]).slice(0, 2)
                .map(([k, e]) => `${k} ${e.toFixed(2)}s`).join(', ') +
          (longer.length ? ` — AS LONG OR LONGER: ${longer.join(', ')}` : ''));
    }

    // -------------------------------------------- the carousel's finish --
    // EXCITEMENT ROUND 11b (the plan's round 11b bands). The figures are
    // written here as numbers, not read from audio.js.
    //
    // THE TUNE'S RAMP (R1-R3): the cell A5 C6 E6 D6 climbs one step of D
    // dorian a hit, held at 6 hits. The first note at 0-6 hits, and the top
    // cell (6 hits; 9 hits must be the same, the cap), measured from the
    // render with a zero-padded FFT and a parabolic peak.
    {
      const pitchNear = (x, hz) => {
        let on = 0; while (on < x.length && Math.abs(x[on]) < 1e-3) on++;
        const Mz = 65536, L = Math.round(SR * 0.08), re = new Float64Array(Mz), im = new Float64Array(Mz);
        for (let k = 0; k < L && on + k < x.length; k++) re[k] = x[on + k] * (0.5 - 0.5 * Math.cos(2 * Math.PI * k / (L - 1)));
        fft(re, im);
        const mag = k => Math.hypot(re[k], im[k]);
        let best = 0, bk = 0;
        for (let k = Math.floor(hz * Math.pow(2, -1.5 / 12) * Mz / SR); k <= Math.ceil(hz * Math.pow(2, 1.5 / 12) * Mz / SR); k++) if (mag(k) > best) { best = mag(k); bk = k; }
        const a = mag(bk - 1), b = mag(bk), c = mag(bk + 1), d = 0.5 * (a - c) / (a - 2 * b + c || 1);
        return (bk + d) * SR / Mz;
      };
      const st = (a, b) => 12 * Math.log2(a / b);
      const FIRST = [880, 987.77, 1046.5, 1174.66, 1318.51, 1396.91, 1567.98];   // A5 B5 C6 D6 E6 F6 G6
      const TOP = [1567.98, 2093.0, 1760.0, 2349.32];                           // G6 C7 A6 D7
      const OLD = [880, 1174.66, 987.77, 1318.51];                              // the cell at 0 hits: A5 D6 B5 E6
      const W35 = Math.round(SR * 0.035);
      const best35 = x => { let b = 0; for (let i = 0; i + W35 < x.length; i += 64) b = Math.max(b, rmsOf(x, i, i + W35)); return b; };
      // The arena's music, L2, eight bars of the loop, through the phone.
      const arena = highpass(await render(() => Music.bookAhead(8 * Music.BAR, null, { from: Music.INTRO, layer: 2 }), 8 * Music.BAR * Music.STEP + 0.5));
      const wins = []; for (let i = 0; i + W35 < Math.round(SR * 8 * Music.BAR * Music.STEP); i += W35) wins.push(rmsOf(arena, i, i + W35));
      wins.sort((a, b) => a - b);
      const med = wins[Math.floor(wins.length / 2)];
      const rows = [];
      for (let h = 0; h <= 6; h++) {
        const x = await render(() => Sfx.bossNote(0, h), 0.6), hp = highpass(x);
        rows.push({ h, hz: pitchNear(x, FIRST[h]), peak: peakOf(hp), rms: best35(hp) });
      }
      const tuned = rows.every(r => Math.abs(st(r.hz, FIRST[r.h])) <= 0.3);
      const rises = rows.every((r, i) => i === 0 || r.hz > rows[i - 1].hz);
      const heard = rows.every(r => r.peak > 0.01 && r.rms > med);
      const top = [], over = [];
      for (let n = 0; n < 4; n++) {
        top.push(pitchNear(await render(() => Sfx.bossNote(n, 6), 0.6), TOP[n]));
        over.push(pitchNear(await render(() => Sfx.bossNote(n, 9), 0.6), TOP[n]));
      }
      const capped = top.every((f, n) => Math.abs(st(f, TOP[n])) <= 0.3 && f <= 2349.32 * Math.pow(2, 0.3 / 12)) &&
                     over.every((f, n) => Math.abs(st(f, top[n])) <= 0.05);
      const old = [];
      let diff = 0;
      for (let n = 0; n < 4; n++) {
        const a = await render(() => Sfx.bossNote(n), 0.6), b = await render(() => Sfx.bossNote(n, 0), 0.6);
        for (let i = 0; i < a.length; i++) diff = Math.max(diff, Math.abs(a[i] - b[i]));
        old.push(pitchNear(a, OLD[n]));
      }
      const asWas = diff <= 1e-6 && old.every((f, n) => Math.abs(st(f, OLD[n])) <= 0.05);
      rec('boss-ramp', 'the carousel\'s tune climbs a step of D dorian at every hit (its first note A5 B5 C6 D6 E6 F6 G6 at 0-6 hits, ±0.3 semitone, each higher), heard at every hit over the arena\'s music through a phone; capped at G6 C7 A6 D7 (nothing over D7 2349 Hz, 9 hits the same as 6); with no hits given it is the cell at 0 hits, A5 D6 B5 E6',
          tuned && rises && heard && capped && asWas,
          `first note by hits: ${rows.map(r => r.hz.toFixed(1)).join(' ')} Hz (tuned ${tuned}, rises ${rises}); ` +
          `through the phone ${rows.map(r => db(r.peak)).join(' ')}, best 35 ms ${rows.map(r => db(r.rms)).join(' ')} against the arena music's median 35 ms ${db(med)} (heard ${heard}); ` +
          `top cell ${top.map(f => f.toFixed(1)).join(' ')}, at 9 hits ${over.map(f => f.toFixed(1)).join(' ')} (capped ${capped}); ` +
          `bossNote(n) = bossNote(n, 0) within ${diff.toExponential(1)}, at ${old.map(f => f.toFixed(1)).join(' ')} Hz (the cell at 0 hits ${asWas})`);
    }
    // THE CELL IS NO KNOWN TUNE (round 11b; Fahad, 2026-12-17: "Yes, replace
    // it", after review 11b found round 11's A C E D in Korobeiniki). Every
    // four-note run of the looped cell - three intervals, each rotation - at
    // every number of hits 0-6, as bossPitch plays it, is held against every
    // four-note run of these tunes, at the same intervals in any key. Typed
    // from memory as note names (only the intervals count); four notes, not
    // the lead's six, because the cell is only four. This catches only what
    // is here; the rest is the reviewer's and Fahad's ears.
    {
      const KNOWN = {
        "Korobeiniki (Tetris)": 'E5 B4 C5 D5 C5 B4 A4 A4 C5 E5 D5 C5 B4 C5 D5 E5 C5 A4 A4 D5 F5 A5 G5 F5 E5 C5 E5 D5 C5 B4 B4 C5 D5 E5 C5 A4 A4 E5 C5 D5 B4 C5 A4 G#4 B4 E5 C5 D5 B4 C5 E5 A5 G#5',
        "Twinkle Twinkle / Baa Baa / ABC": 'C4 C4 G4 G4 A4 A4 G4 F4 F4 E4 E4 D4 D4 C4 G4 G4 F4 F4 E4 E4 D4 G4 G4 F4 F4 E4 E4 D4 C4 C4 G4 G4 A4 A4 G4 F4 F4 E4 E4 D4 D4 C4',
        "Frere Jacques": 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4 E4 F4 G4 G4 A4 G4 F4 E4 C4 G4 A4 G4 F4 E4 C4 C4 G3 C4 C4 G3 C4',
        "Mary Had a Little Lamb": 'E4 D4 C4 D4 E4 E4 E4 D4 D4 D4 E4 G4 G4 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4',
        "Happy Birthday": 'C4 C4 D4 C4 F4 E4 C4 C4 D4 C4 G4 F4 C4 C4 C5 A4 F4 E4 D4 Bb4 Bb4 A4 F4 G4 F4',
        "Ode to Joy": 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4 D4 D4 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4 C4 C4 D4 D4 E4 C4 D4 E4 F4 E4 C4 D4 E4 F4 E4 D4 C4 D4 G3',
        "Jingle Bells": 'E4 E4 E4 E4 E4 E4 E4 G4 C4 D4 E4 F4 F4 F4 F4 F4 E4 E4 E4 E4 D4 D4 E4 D4 G4 E4 E4 E4 E4 E4 E4 E4 G4 C4 D4 E4 F4 F4 F4 F4 F4 E4 E4 E4 G4 G4 F4 D4 C4',
        "London Bridge": 'G4 A4 G4 F4 E4 F4 G4 D4 E4 F4 E4 F4 G4 G4 A4 G4 F4 E4 F4 G4 D4 G4 E4 C4',
        "Row Row Row Your Boat": 'C4 C4 C4 D4 E4 E4 D4 E4 F4 G4 C5 C5 C5 G4 G4 G4 E4 E4 E4 C4 C4 C4 G4 F4 E4 D4 C4',
        "Hot Cross Buns": 'E4 D4 C4 E4 D4 C4 C4 C4 C4 C4 D4 D4 D4 D4 E4 D4 C4',
        "Old MacDonald": 'G4 G4 G4 D4 E4 E4 D4 B4 B4 A4 A4 G4 D4 G4 G4 G4 D4 E4 E4 D4 B4 B4 A4 A4 G4',
        "Pop Goes the Weasel": 'C4 C4 D4 D4 E4 G4 E4 C4 G3 C4 C4 D4 D4 E4 C4 G3 C4 C4 D4 D4 E4 G4 E4 C4 A4 D4 F4 E4 C4',
        "Brahms Lullaby": 'E4 E4 G4 E4 E4 G4 E4 G4 C5 B4 A4 A4 G4 D4 E4 F4 D4 D4 E4 F4 D4 F4 B4 A4 G4 B4 C5',
        "Rock-a-bye Baby": 'E4 G4 E4 D4 C4 D4 E4 C4 G3 E4 F4 E4 D4 B3 C4 D4 G3 E4 G4 E4 D4 C4 D4 E4 C4',
        "Hickory Dickory Dock": 'C4 D4 E4 F4 G4 G4 A4 G4 F4 E4 D4 C4',
        "Itsy Bitsy Spider": 'G3 C4 C4 C4 D4 E4 E4 E4 D4 C4 D4 E4 C4 E4 E4 F4 G4 G4 F4 E4 F4 G4 E4',
        "Fur Elise": 'E5 D#5 E5 D#5 E5 B4 D5 C5 A4 C4 E4 A4 B4 E4 G#4 B4 C5 E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4 C4 E4 A4 B4 E4 C5 B4 A4',
        "Greensleeves": 'A4 C5 D5 E5 F5 E5 D5 B4 G4 A4 B4 C5 A4 A4 G#4 A4 B4 G#4 E4 A4 C5 D5 E5 F5 E5 D5 B4 G4 A4 B4 C5 B4 A4 G#4 F#4 G#4 A4',
        "Bella Ciao": 'E4 A4 B4 C5 A4 E4 A4 B4 C5 A4 E4 A4 B4 C5 B4 A4 C5 B4 A4 C5 B4 A4 E5 E5 D5 E5 F5 F5',
        "Minuet in G": 'D5 G4 A4 B4 C5 D5 G4 G4 E5 C5 D5 E5 F#5 G5 G4 G4 C5 D5 C5 B4 A4 B4 C5 B4 A4 G4 F#4 G4 A4 B4 G4 A4',
        "Blue Danube": 'D4 D4 F#4 A4 A4 A5 A5 F#5 F#5 D4 D4 F#4 A4 A4 A5 A5 G5 G5 C#4 C#4 E4 B4 B4 B5 B5 G5 G5',
        "Over the Waves (Sobre las Olas)": 'E4 D#4 E4 G4 F#4 E4 D#4 E4 B4 A4 G#4 A4 C5 B4 A4 G#4 A4 F#4 E4 D#4 E4 G4 F#4',
        "The Entertainer": 'D4 D#4 E4 C5 E4 C5 E4 C5 C5 D5 D#5 E5 C5 D5 E5 B4 D5 C5 D4 D#4 E4 C5 E4 C5 E4 C5 A4 G4 F#4 A4 C5 E5 D5 C5 A4 D5',
        "Westminster Chimes": 'E4 C4 D4 G3 G3 D4 E4 C4 E4 D4 C4 G3 G3 D4 E4 C4 C4 E4 D4 G3',
        "Swan Lake": 'F#4 B3 C#4 D4 E4 F#4 D4 F#4 D4 F#4 B3 D4 B3 G3 D4 B3',
        "Skaters Waltz": 'D4 F#4 A4 A4 B4 A4 G4 F#4 E4 E4 A3 C#4 E4 E4 F#4 E4 D4 C#4 D4',
        "Super Mario Bros overworld": 'E5 E5 E5 C5 E5 G5 G4 C5 G4 E4 A4 B4 Bb4 A4 G4 E5 G5 A5 F5 G5 E5 C5 D5 B4',
        "Zelda overworld": 'Bb4 F4 Bb4 Ab4 Gb4 Ab4 Bb4 F4 Bb4 C5 D5 Eb5 F5 F5 F5 Gb5 Ab5 Bb5',
        "Zeldas Lullaby": 'B4 D5 A4 G4 A4 B4 D5 A4 B4 D5 A5 G5 D5 C5 B4 A4',
        "Song of Storms": 'D4 F4 D5 D4 F4 D5 E5 F5 E5 F5 E5 C5 A4',
        "Final Fantasy prelude": 'C4 D4 E4 G4 C5 D5 E5 G5 C6 G5 E5 D5 C5 G4 E4 D4 A3 B3 C4 E4 A4 B4 C5 E5 A5 E5 C5 B4 A4 E4 C4 B3',
        "Pac-Man intro": 'B4 B5 F#5 D#5 B5 F#5 D#5 C5 C6 G5 E5 C6 G5 E5 B4 B5 F#5 D#5 B5 F#5 D#5 D#5 E5 F5 F5 F#5 G5 G5 G#5 A5 B5',
        "Close Encounters": 'D5 E5 C5 C4 G4',
      };
      const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
      const midiOf = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };
      const known = new Map();
      for (const [k, v] of Object.entries(KNOWN)) { const m = v.split(' ').map(midiOf); for (let i = 0; i + 3 < m.length; i++) { const r = [1, 2, 3].map(j => m[i + j] - m[i + j - 1]).join(','); if (!known.has(r)) known.set(r, k); } }
      const shared = [], cells = [];
      for (let h = 0; h <= 6; h++) {
        const p = [0, 1, 2, 3].map(n => Math.round(12 * Math.log2(bossPitch(n, h) / 440) + 69));
        cells.push(p.join(' '));
        for (let i = 0; i < 4; i++) { const r = [1, 2, 3].map(j => p[(i + j) % 4] - p[(i + j - 1) % 4]).join(','); if (known.has(r)) shared.push(`${h} hits: ${r} (${known.get(r)})`); }
      }
      // The instrument: round 11's cell must be caught (Korobeiniki).
      const kor = [3, 4, -2].join(','), caught = known.get(kor);
      rec('boss-cell', 'the carousel\'s four-note cell, looped, at every number of hits, shares no four-note interval run with any of the known tunes (Korobeiniki, nursery tunes, waltzes, music-box standards, chimes, game themes); round 11\'s A C E D is caught',
          Object.keys(KNOWN).length >= 30 && known.size > 300 && /Korobeiniki/.test(caught || '') && shared.length === 0,
          `${Object.keys(KNOWN).length} tunes, ${known.size} runs; the cell by hits (MIDI) ${cells.join(' | ')}; ${shared.length ? 'SHARED ' + shared.join('; ') : 'none shared'}; A C E D's 3,4,-2 found in ${caught || 'NOTHING'}`);
    }
    // THE WIND-DOWN AND THE SILENCE (R5, T2). bossGrind's sound: the dominant
    // pitch in each 100 ms window from 0.3 s to 1.2 s falls at every window,
    // 1.5-2.5 octaves in all; through the phone it is under -60 dBFS (10 ms
    // RMS) from 1.3 s; 1.3-1.7 s is silent. The clear jingle called 0.3 s
    // after the hit (him at the box at once) waits: its first onset at 1.7 s
    // or later, nothing of it before. Called at 3.0 s it starts within 10 ms;
    // with no finish before it, at once.
    {
      const dominant = (x, a, b) => {
        const Mz = 16384, re = new Float64Array(Mz), im = new Float64Array(Mz), L = b - a;
        for (let k = 0; k < L; k++) re[k] = x[a + k] * (0.5 - 0.5 * Math.cos(2 * Math.PI * k / (L - 1)));
        fft(re, im);
        let best = 0, bk = 0;
        for (let k = Math.ceil(200 * Mz / SR); k < Mz / 2; k++) { const m = Math.hypot(re[k], im[k]); if (m > best) { best = m; bk = k; } }
        return bk * SR / Mz;
      };
      const g = await render(() => Sfx.bossGrind(), 3), gh = highpass(g);
      const pitches = []; for (let w = 0; w < 9; w++) pitches.push(dominant(g, Math.round((0.3 + w * 0.1) * SR), Math.round((0.4 + w * 0.1) * SR)));
      const falls = pitches.every((p, i) => i === 0 || p < pitches[i - 1]);
      const oct = Math.log2(pitches[0] / pitches[8]);
      const W10 = Math.round(SR * 0.01);
      let lastLoud = 0; for (let i = 0; i + W10 <= gh.length; i += W10) if (rmsOf(gh, i, i + W10) > 1e-3) lastLoud = (i + W10) / SR;
      let gap = 0; for (let i = Math.round(1.3 * SR); i < Math.round(1.7 * SR); i++) gap = Math.max(gap, Math.abs(gh[i]));
      // The jingle's own part: the finish with it, less the finish alone (the
      // same seed, so the same noise), then its first onset.
      // The first sample over -60 dBFS: the two renders differ by ~1e-8
      // elsewhere. (A 10 ms window here read 8 ms early: a window that starts
      // before a sound already holds it.)
      const firstOnset = x => { for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > 1e-3) return i / SR; return Infinity; };
      const minus = (a, b) => a.map((v, i) => v - b[i]);
      const early = minus(await render(() => Sfx.bossGrind(), 4, { at: [{ t: 0.3, f: () => Sfx.levelClear() }] }), await render(() => Sfx.bossGrind(), 4));
      const late = minus(await render(() => Sfx.bossGrind(), 5, { at: [{ t: 3.0, f: () => Sfx.levelClear() }] }), await render(() => Sfx.bossGrind(), 5));
      const alone = await render(() => Sfx.levelClear(), 3);
      const tEarly = firstOnset(early), tLate = firstOnset(late) - 3.0, tAlone = firstOnset(alone);
      const waits = tEarly >= 1.7 - 1e-3, prompt = tLate >= -1e-3 && tLate <= 0.01 && tAlone <= 0.01;
      rec('boss-finish', 'the seventh hit\'s sound winds the tune down: its pitch falls in every 100 ms from 0.3 s to 1.2 s, 1.5-2.5 octaves in all; it is done by 1.3 s and 1.3-1.7 s is silent; the clear jingle waits for 1.7 s if he reaches the box sooner, and plays at once otherwise',
          falls && oct >= 1.5 && oct <= 2.5 && lastLoud <= 1.3 && gap < 1e-3 && waits && prompt,
          `pitch by window ${pitches.map(p => p.toFixed(0)).join(' ')} Hz (falls ${falls}), ${oct.toFixed(2)} octaves; last 10 ms over -60 dB ends ${lastLoud.toFixed(2)} s; 1.3-1.7 s peak ${db(gap)}; ` +
          `the jingle called at 0.3 s starts ${tEarly.toFixed(3)} s, at 3.0 s starts +${(tLate * 1000).toFixed(1)} ms, alone ${(tAlone * 1000).toFixed(1)} ms`);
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
    // itself. The same voice on another seed, and the same voice heard 5ms
    // and 20ms later, have to come out ALIKE - otherwise "nothing is alike"
    // would be the instrument, not the sounds. The late copies are the ones
    // that matter: every voice that schedules part of itself with a delay
    // is one nudge away from a copy of another.
    {
      const again = measure(await render(() => Sfx.hitToy(), 3, { seed: 2 }));
      const raw = await render(() => Sfx.key(), 3);
      const late = ms => {
        const n = Math.round(ms / 1000 * SR), y = new Float32Array(raw.length);
        y.set(raw.subarray(0, raw.length - n), n); return measure(y);
      };
      const K = measure(raw);
      const rows = [['hitToy seed 1 vs 2', M.hitToy, again], ['key vs key 5ms late', K, late(5)],
                    ['key vs key 20ms late', K, late(20)]]
        .map(([name, a, b]) => ({ name, s: cos(a.bands, b.bands), e: cos(a.env, b.env) }));
      rec('distinct', 'precondition: a voice IS alike to itself on another seed and heard later',
          rows.every(r => r.s > SPEC && r.e > ENV),
          rows.map(r => `${r.name}: spec ${f3(r.s)} env ${f3(r.e)}`).join('; '));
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
      // It reads the flag, not the bus - the check above is the one that
      // proves the bus is what goes quiet - so the name says only this.
      rec('mute', 'Sfx.muted toggles the flag and does not write storage', flips && during === before,
          `toggled ${was} → ${!was}; storage ${JSON.stringify(before)} → ${JSON.stringify(during)}`);
    }
  } finally {
    // eslint-disable-next-line no-global-assign
    update = liveUpdate;
    if (musicWas) Music.start();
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
    // THE GAME ASKS FOR THE LAYERS: a toy in reach asks for L1, and inside
    // the toy box's arena it asks for L2 whatever is in reach; nothing in
    // reach and outside it, nothing. Read off Music.near as the game calls it.
    {
      const realNear = Music.near, asked = [];
      const frame = () => { asked.length = 0; step(1); return asked.length ? Math.max(...asked) : 0; };
      const r = {}, keepState = state;
      try {
        Music.near = (lv = 1) => { asked.push(lv); };
        calm(); state = 'play'; grace = 99; enemies.forEach(e => { e.alive = true; });
        const t = enemies.find(e => e.kind === 't' && !e.guard);
        player.x = t.x - 200; player.y = t.y + t.h - player.h; player.vx = player.vy = 0; player.invuln = 99;
        r.toy = frame();
        enemies.forEach(e => { e.alive = false; }); r.none = frame();
        player.x = arenaX + 2 * TILE; player.y = GROUND_ROW * TILE - player.h; r.box = frame();
      } finally { Music.near = realNear; reset(); state = keepState; }
      rec('game', 'the game asks the music for L1 with a toy in reach, L2 in the toy box\'s arena, and nothing otherwise',
          r.toy === 1 && r.none === 0 && r.box === 2, `a toy 200 px off: ${r.toy}; nothing near: ${r.none}; in the arena: ${r.box}`);
    }
    // LAND: a real fall from 120px, and a step down that must stay silent.
    {
      calm(); player.y = floorY - player.h - 120; player.vy = 0;
      const s = spy(['land']);
      let fell = 0; for (let i = 0; i < 90 && !player.onGround; i++) { step(1); fell = Math.max(fell, player.vy); }
      step(3); s.done();
      const f = s.log[0] && s.log[0].a[0];
      rec('game', 'a real landing plays land(), once, graded by the fall',
          fell > LAND_VY && s.count('land') === 1 && Math.abs(f - Math.min(1.6, fell / FORCE)) < 0.05,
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
      // The contact frames are soldier.js's, derived from its STRIDE table;
      // game.js reads the same list, so this asserts what the list must BE
      // as well - one per leg, half a stride apart - or "0 off the contact
      // frames" would hold for any list at all.
      const C = Soldier.runContacts, RUN_N = Soldier.clips.run.frames.length;
      const ticksTo = (from, to) => Soldier.clips.run.frames.slice(from, to).reduce((n, fr) => n + fr[1], 0);
      const half = C.length === 2 && ticksTo(C[0], C[1]) === ticksTo(C[1], RUN_N) + ticksTo(0, C[0]);
      const wrongFrame = at.filter(x => !C.includes(x.i)).length;
      const alternates = at.every((x, i) => i === 0 || x.w !== at[i - 1].w);
      // One step per half stride (in ticks, one tick a frame here), plus the
      // one on entry: the clip starts on its first frame, which is a contact.
      const gapFrames = ticksTo(C[0], C[1]);
      const expect = onRun / gapFrames + 1;
      rec('game', 'running plays a step on each contact frame, alternating feet',
          half && C[0] === 0 && onRun > 60 && at.length > 0 && wrongFrame === 0 && alternates && Math.abs(at.length - expect) <= 1,
          `contacts [${C.join(', ')}] of ${RUN_N}${half ? ', half a stride apart' : ' NOT HALF A STRIDE APART'}; ${onRun} of 120 frames on the run clip → expect ~${expect.toFixed(1)} steps; heard ${at.length}, ` +
          `${wrongFrame} off the contact frames, ${alternates ? 'alternating' : 'NOT alternating'}`);
    }
    {
      calm(); player.y = floorY - player.h; real(30);
      const s = spy(['step']); real(60); const still = s.count('step'); s.done();
      calm(); player.y = floorY - player.h - 150; player.vy = 0; real(1);
      const s2 = spy(['step']); keys.right = true;
      // In the air the clip is rise or fall, so the run clip - which is the
      // only thing that can step - is never on. That is what keeps the air
      // silent, and the `grounded` in game.js's step line only restates it:
      // deleting that clause changed nothing here. So this measures the
      // construction itself: frames in the air ON A RUN CLIP, which must be
      // none, rather than "no steps", which could not fail.
      let airFrames = 0, airRun = 0;
      for (let i = 0; i < 40 && !player.onGround; i++) {
        real(1); airFrames++;
        if (!player.onGround && (art.anim.name === 'run' || art.anim.name === 'runShoot')) airRun++;
      }
      clear(); const air = s2.count('step'); s2.done();
      rec('game', 'no steps standing still; in the air the run clip never plays, so nothing can step',
          still === 0 && airRun === 0 && air === 0 && airFrames > 10,
          `standing 60 frames: ${still} steps; ${airFrames} frames airborne holding right: ${airRun} on a run clip, ${air} steps`);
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

    // THE SPREAD GUN'S TWO PELLETS. The per-bullet rule above let two
    // bullets on ONE frame bring the chord back: 2hp → 1hp voiced a hit,
    // 1hp → 0 voiced the kill, both in the same frame. Two bullets, one
    // update, and only the kill may sound. And the other way round: two
    // pellets into a toy that survives them is ONE hit, not a doubled one.
    {
      calm();
      const e = enemies.find(x => x.kind === 't');
      e.alive = true; e.hp = 2; e.hurt = 0;
      const s = spy(['hitToy', 'killToy']);
      const pellet = dy => ({ x: cx(e) - 4, y: cy(e) - 1 + dy, w: 5, h: 3, vx: 470, vy: 0, life: 1.1 });
      bullets.push(pellet(0), pellet(2)); step(1);
      const kill2 = { alive: e.alive, h: s.count('hitToy'), k: s.count('killToy') };
      s.log.length = 0;
      e.alive = true; e.hp = 3; e.hurt = 0;
      bullets.push(pellet(0), pellet(2)); step(1);
      const hit2 = { hp: e.hp, h: s.count('hitToy'), k: s.count('killToy') };
      s.done();
      rec('game', 'two pellets on one frame make one sound: the kill alone, or one hit',
          !kill2.alive && kill2.h === 0 && kill2.k === 1 && hit2.hp === 1 && hit2.h === 1 && hit2.k === 0,
          `2hp, two pellets: alive ${kill2.alive}, hitToy ${kill2.h}, killToy ${kill2.k}; ` +
          `3hp, two pellets: hp ${hit2.hp}, hitToy ${hit2.h}, killToy ${hit2.k}`);
    }

    // THE SEVEN PROVEN ONLY BY THEIR TEXT. Until now shoot, jump, hurt,
    // pop, key, checkpoint and rescue were "wired" because a regex found
    // their names in game.js; a call left in a dead branch would have
    // counted. Each is now played by doing the thing, and counted - and
    // each check asserts the thing happened (the bullet left, the hero
    // rose, the wind dropped, the lid knocked, the key went, the flag
    // moved, the toy was freed), so a silent count of 1 cannot pass on a
    // game that did nothing.
    {
      calm(); player.y = floorY - player.h; step(10);
      const s = spy(['shoot']); const n0 = bullets.length;
      keys.fire = true; step(1); clear();
      const left = bullets.length - n0, shots = s.count('shoot'); s.done();
      rec('game', 'pulling the trigger plays shoot(), once per shot',
          left > 0 && shots === 1, `bullets out ${left}; shoot ×${shots}`);
    }
    {
      calm(); player.y = floorY - player.h; step(10);
      const s = spy(['jump']); const ground = player.onGround;
      keys.jump = true; step(1); const rising = player.vy < 0; step(5); clear();
      const n = s.count('jump'); s.done();
      rec('game', 'jumping plays jump(), once', ground && rising && n === 1,
          `on the ground ${ground}; rising after the press ${rising}; jump ×${n}`);
    }
    {
      calm(); player.y = floorY - player.h; step(10);
      const s = spy(['hurt']); const w0 = player.wind;
      ebullets.push({ x: cx(player) - 2, y: cy(player) - 2, w: 4, h: 4, vx: 0, vy: 0, life: 1 }); step(1);
      const w1 = player.wind, n = s.count('hurt'); s.done();
      rec('game', 'being shot plays hurt(), once', w1 < w0 && n === 1, `wind ${w0} → ${w1}; hurt ×${n}`);
    }
    {
      // The jack's lid: it must stay quiet while it waits its 1.6s with the
      // hero in sight, and knock as the judder starts - the sound IS the
      // warning, so a pop late or early is a warning that lies.
      calm();
      const e = enemies.find(x => x.kind === 's');
      e.alive = true; e.state = 'hide'; e.t = 0;
      player.x = e.x - 90; player.y = e.y + e.h - player.h; player.vy = 0;
      const s = spy(['pop']);
      let early = 0, at = -1;
      for (let i = 0; i < 150 && at < 0; i++) {
        step(1);
        if (e.state === 'judder') at = i; else if (s.count('pop')) early++;
      }
      const n = s.count('pop'); s.done();
      rec('game', 'the jack\'s lid plays pop() as it starts to knock, and not before',
          at > 0 && early === 0 && n === 1,
          at > 0 ? `judder on frame ${at + 1} (${((at + 1) / 60).toFixed(2)}s); pop ×${n}, ${early} before it`
                 : `THE JACK NEVER STARTED TO KNOCK (state ${e.state}); pop ×${n}`);
    }
    {
      calm();
      const p = pickups[0];
      player.x = p.x - 2; player.y = p.y - 2; player.vy = 0; player.wind = 40;
      const s = spy(['key']); step(1);
      const n = s.count('key'); step(5); const n2 = s.count('key'); s.done();
      rec('game', 'picking up a key plays key(), once', p.taken && n === 1 && n2 === 1,
          `taken ${p.taken}; key ×${n}, ×${n2} five frames later`);
    }
    {
      calm();
      const c = spawn.checks[0];
      player.x = c.x + 4; player.y = c.y + c.h - player.h - 2; player.vy = 0;
      const s = spy(['checkpoint']); step(1);
      const n = s.count('checkpoint'), at = spawn.at; step(5); const n2 = s.count('checkpoint'); s.done();
      rec('game', 'reaching a checkpoint plays checkpoint(), once', at === 0 && n === 1 && n2 === 1,
          `spawn.at ${at}; checkpoint ×${n}, ×${n2} five frames later`);
    }
    {
      calm();
      const t = rescues[0];
      player.x = t.x; player.y = t.y + t.h - player.h; player.vy = 0;
      const s = spy(['rescue']); step(1);
      const n = s.count('rescue'); step(5); const n2 = s.count('rescue'); s.done();
      rec('game', 'freeing the rescue toy plays rescue(), once', t.freed && player.spread > 0 && n === 1 && n2 === 1,
          `freed ${t.freed}, spread ${player.spread > 0 ? 'on' : 'off'}; rescue ×${n}, ×${n2} five frames later`);
    }

    // THE CAROUSEL'S TUNE IN THE LOOP (round 11b, R2-R3): the boss on, the
    // fight on, 2 s at each number of hits. Each quarter turn plays one
    // note, told how many hits it has taken; the notes a second rise at
    // every hit and stay at 7 or under.
    {
      const keepSw = { boss: settings.boss, drain: settings.drain };
      const rates = [], wrongArg = [];
      try {
        settings.boss = true; settings.drain = false; calm();
        enemies.forEach(e => { e.alive = e.kind === 'b'; });
        const b = enemies.find(e => e.kind === 'b');
        player.x = 312 * TILE + 2; player.y = GROUND_ROW * TILE - player.h; player.vx = player.vy = 0; player.invuln = 9999;
        for (let i = 0; i < 400 && b.phase !== 'fight'; i++) step(1);
        for (let h = 0; h <= 6; h++) {
          b.hits = h; player.invuln = 9999;
          // The rate from the notes' own spacing over 4 s (a count in 2 s is
          // whole notes, and 3.6 and 4.4 a second both counted 8).
          const at = [], s = spy(['bossNote']);
          for (let f = 0; f < 240; f++) { const n0 = s.log.length; step(1); if (s.log.length > n0) at.push(f / 60); }
          s.done();
          rates.push(at.length > 1 ? +((at.length - 1) / (at[at.length - 1] - at[0])).toFixed(2) : 0);
          if (s.log.some(l => l.a[1] !== h)) wrongArg.push(h);
        }
      } finally { Object.assign(settings, keepSw); reset(); }
      const rises = rates.every((r, i) => i === 0 || r > rates[i - 1]);
      rec('boss-ramp', 'in the loop the tune\'s notes come faster at every hit, 7 a second or fewer at the top, each told the hits taken',
          rates.length === 7 && rates[0] > 0 && rises && Math.max(...rates) <= 7 && wrongArg.length === 0,
          `notes a second by hits: ${rates.join(', ')}; rises ${rises}; ${wrongArg.length ? 'WRONG HITS PASSED at ' + wrongArg.join(', ') : 'each note told its hits'}`);
    }
    // THE SEVENTH HIT (round 11b, T1 and R4): the boss on, six hits in. The
    // first six ask no hold (as at ex-r11); the seventh asks 0.25 s, which the
    // real frame (tick) holds for 13-17 frames at 60 a second. The music is
    // stopped and hushed: Music.start(), which every cue goes through (the
    // pause and back, the music button, the first tap), can't restart it;
    // the cut silences what was booked (Audio2.cut, from both Music.hush and
    // bossGrind; an offline render with the music booked: under -60 dBFS
    // 50 ms after the cut). A restart (reset) lets it play again.
    {
      const keepSw = { boss: settings.boss, drain: settings.drain };
      const r = {};
      const wasPlaying = Music.playing;
      const realCut = Audio2.cut; let cuts = 0;
      try {
        settings.boss = true; settings.drain = false; calm();
        enemies.forEach(e => { e.alive = e.kind === 'b'; });
        const b = enemies.find(e => e.kind === 'b');
        player.x = 312 * TILE + 2; player.y = GROUND_ROW * TILE - player.h; player.vx = player.vy = 0; player.invuln = 9999;
        for (let i = 0; i < 400 && b.phase !== 'fight'; i++) step(1);
        const asked = [];
        for (let h = 0; h < 6; h++) { Fx.clear(); bossHit(b); asked.push(Fx.holding); }
        r.six = asked;
        Sfx.init(); Music.start(); r.before = Music.playing;
        Audio2.cut = function () { cuts++; return realCut.apply(this, arguments); };
        const s = spy(['bossGrind']);
        Fx.clear(); bossHit(b); s.done();
        r.grind = s.count('bossGrind'); r.hits = b.hits; r.asked = Fx.holding;
        r.after = Music.playing; r.hushed = Music.hushed; r.cuts = cuts;
        Music.start(); r.cue = Music.playing;
        let n = 0; while (n < 60 && tick(1 / 60)) n++;
        r.frames = n;
        reset(); r.unhushed = !Music.hushed; Music.start(); r.again = Music.playing;
      } finally { Audio2.cut = realCut; Music.stop(); Object.assign(settings, keepSw); reset(); if (wasPlaying) Music.start(); }
      // bossGrind cuts too, in its own right (a render of it alone is all the
      // offline check below needs).
      let grindCuts = 0;
      Audio2.cut = function () { grindCuts++; return realCut.apply(this, arguments); };
      try { await render(() => Sfx.bossGrind(), 0.1); } finally { Audio2.cut = realCut; }
      const W10 = Math.round(SR * 0.01);
      const rmsOf = (x, a, z) => { let e = 0; for (let i = a; i < z; i++) e += x[i] * x[i]; return Math.sqrt(e / Math.max(1, z - a)); };
      const book = () => Music.bookAhead(4 * Music.BAR, null, { from: Music.INTRO, layer: 2 });
      const open = await render(book, 3), shut = await render(book, 3, { at: [{ t: 1.0, f: () => Audio2.cut() }, { t: 1.1, f: () => Audio2.duck(0.3, 1.8) }] });   // a duck (the clear jingle's) can't undo the cut
      // Uncut, the music over the stretch (its quietest 10 ms fall between
      // notes, so the whole stretch); cut, its loudest 10 ms.
      const openMin = rmsOf(open, Math.round(1.05 * SR), Math.round(1.75 * SR));
      let shutMax = 0;
      for (let i = Math.round(1.05 * SR); i + W10 <= Math.round(1.75 * SR); i += W10) shutMax = Math.max(shutMax, rmsOf(shut, i, i + W10));
      const holdOk = r.six.every(v => v === 0) && Math.abs(r.asked - 0.25) < 1e-9 && r.frames >= 13 && r.frames <= 17;
      const cutOk = r.before && !r.after && r.hushed && !r.cue && r.cuts >= 1 && grindCuts === 1 && openMin > 1e-3 && shutMax < 1e-3;
      rec('boss-finish', 'the seventh hit holds 0.25 s (13-17 real frames) where hits 1-6 hold nothing; it plays bossGrind once, the music stops and no cue restarts it until the level begins again; the cut silences what was booked within 50 ms, and a duck does not undo it',
          r.grind === 1 && r.hits === 7 && holdOk && cutOk && r.unhushed && r.again,
          `hits 1-6 asked ${r.six.join(', ')} s; the 7th asked ${r.asked} s, held ${r.frames} frames; bossGrind ×${r.grind}; ` +
          `music playing ${r.before} → ${r.after}, hushed ${r.hushed}, a cue restarts it ${r.cue}; cut ×${r.cuts} in the hit, ×${grindCuts} in bossGrind; ` +
          `booked music 1.05-1.75 s: ${db(openMin)} uncut, loudest ${db(shutMax)} cut at 1.0 s and ducked at 1.1 s; after a restart hushed ${!r.unhushed}, plays ${r.again}`);
    }

    // A COLLAPSE AFTER THE SEVENTH HIT (review 11b N2, the coordinator's
    // ruling): the respawn lifts the cut-out and the music plays again, with
    // the game started and the music on; with the music turned off it stays
    // off, and a respawn with nothing cut starts nothing.
    {
      const keepSw = { boss: settings.boss, drain: settings.drain }, keepStarted = started, wasPlaying = Music.playing;
      const r = {};
      try {
        settings.boss = true; settings.drain = false; calm();
        enemies.forEach(e => { e.alive = e.kind === 'b'; });
        const b = enemies.find(e => e.kind === 'b');
        player.x = 312 * TILE + 2; player.y = GROUND_ROW * TILE - player.h; player.vx = player.vy = 0; player.invuln = 9999;
        for (let i = 0; i < 400 && b.phase !== 'fight'; i++) step(1);
        b.hits = 6; b.inv = 0;
        Sfx.init(); started = true; Music.stop();
        Music.start(); bossHit(b); r.cut = Music.hushed && !Music.playing;
        respawn(); r.back = !Music.hushed && Music.playing;
        // The music turned off by the player: the cut is lifted, nothing plays.
        Music.stop(); Music.hush(); Audio2.musicOn = false;
        respawn(); r.offStays = !Music.hushed && !Music.playing;
        Audio2.musicOn = true;
        // Nothing cut: a respawn starts nothing.
        Music.stop(); respawn(); r.plain = !Music.playing;
      } finally { Audio2.musicOn = true; Music.stop(); started = keepStarted; Object.assign(settings, keepSw); reset(); if (wasPlaying) Music.start(); }
      rec('boss-finish', 'a collapse after the seventh hit brings the level music back at the respawn (music on); with the music turned off it stays off, and a respawn with nothing cut starts nothing',
          r.cut && r.back && r.offStays && r.plain,
          `cut on the hit ${r.cut}; playing after the respawn ${r.back}; music off stays off ${r.offStays}; plain respawn starts nothing ${r.plain}`);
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
