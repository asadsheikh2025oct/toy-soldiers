// Sound. Everything is synthesized at run time - there are no audio files in
// this project, for the same reason there are no image files: the whole game
// is one folder of plain scripts and it stays that way.
//
// The engine below is lifted from GrassHopper (`games/platformer/game.js`),
// which is where the step sequencer, the `tone`/`hiss` pair, the noise buffer
// and the ducking bus were proven. What is NOT lifted is a single voice. That
// game is a meadow - birds, crickets, water. This one is a wind-up tin toy on
// a bedroom floor, and the whole cast is made of pressed metal and clockwork.
// A sound that could belong to either game is a sound that has not been
// written yet.
//
// THE RULE EVERY VOICE HERE FOLLOWS: it has to be something you could make
// with tin, a spring, or a wooden floor. Struck metal, wound clockwork, a
// ratchet, a bell, a cardboard box, a foot on a board. Nothing orchestral,
// nothing breathy, nothing that implies a throat.

const Audio2 = (() => {
  'use strict';
  // THE SOUND'S OWN RANDOM (REVIEW-L1-R8, S2). It drew on Math.random, the
  // same stream as the toys - but only once a context existed - so a seeded
  // bot ran a different run after the first tap, or after the audio suite,
  // than before it, and a change to a sound alone could move the bots. The
  // reference is taken at load, before any test seeds Math.random; the
  // audio suite sets A.rng itself to render the same noise every time.
  const nativeRandom = Math.random;

  // ----------------------------------------------------------- the bus ----
  // One gain between every voice and the speakers, so `duck` can dip the lot
  // and the mute can be a single value rather than a flag every voice reads.
  // GrassHopper learned that the hard way: its mute was checked inside each
  // effect, so a sound already scheduled kept playing after you hit the
  // button and the button felt broken.
  const A = {
    ctx: null, bus: null, musicGain: null, sfx: null, noise: null, sfxOn: true, musicOn: true,
    rng: nativeRandom,
    muted: (() => { try { return localStorage.getItem('ts-muted') === '1'; } catch (e) { return false; } })(),

    // `given` is for test-audio.js, which hands in an OfflineAudioContext so
    // that what it renders went through THIS bus and THIS noise buffer, not a
    // copy of them written into the test.
    init(given) {
      if (this.ctx && !given) return;
      if (given) this.ctx = given;
      else {
        try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); }
        catch (e) { return; }                                 // no audio: every call below becomes a no-op
      }
      this.bus = this.ctx.createGain();
      this.bus.gain.value = this.muted ? 0 : 1;
      this.bus.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 1;
      // THE MUSIC AND THE EFFECTS MUTE APART (round 5): each has its own
      // switch between it and the bus. musicGain stays free for duck() to
      // move; the music's on/off is a gain of its own after it.
      this.musicOut = this.ctx.createGain();
      this.musicOut.gain.value = this.musicOn ? 1 : 0;
      this.musicGain.connect(this.musicOut).connect(this.bus);
      this.sfx = this.ctx.createGain();
      this.sfx.gain.value = this.sfxOn ? 1 : 0;
      this.sfx.connect(this.bus);
      // One second of white noise, made once. Every hiss, snare, footstep and
      // ratchet below is this buffer through a different filter - which is
      // most of why the whole sound set costs nothing to load.
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = this.rng() * 2 - 1;
      this.noise = buf;
    },

    // The browser suspends the context until a gesture. Called from the first
    // tap and from the mute button, both of which are gestures.
    resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },

    // Does NOT write storage. Every test suite sets Sfx.muted = true on entry
    // and restores it on exit, so a setter that persisted would leave the
    // player's game muted for good after any suite that threw halfway. The
    // mute button is the one place that saves the choice, and it does.
    setMuted(m) {
      this.muted = m;
      if (this.bus) this.bus.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.015);
    },

    ready() { return !!this.ctx; },
    setSfxOn(on) { this.sfxOn = on; if (this.sfx) this.sfx.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.015); },
    setMusicOn(on) { this.musicOn = on; if (this.musicOut) this.musicOut.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.05); },

    // ------------------------------------------------------ primitives ----
    // A pitch that slides from one frequency to another. `to === from` holds.
    tone(from, to, dur, type = 'square', vol = 0.15, delay = 0, dest = null) {
      if (!this.ctx) return null;
      const t = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(from, t);
      if (to !== from) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
      // Attack from near-silence rather than from zero: an exponential ramp
      // cannot touch 0, and starting at the full value instead gives a click
      // on every note - which at this game's rate of fire is a buzz.
      // A GainNode's value is 1 until its first event, and the source and
      // the event do not always round to the same sample. MEASURED IN
      // hiss(): one started at 0.14s let a single sample through at full
      // gain, 0.219 from a burst asked for at 0.01, and the game starts
      // every sound at an arbitrary currentTime, so that was a random click
      // on any noise voice. NOT reproduced here in tone(): test-audio.js
      // sweeps 300 square tones at game-shaped start times, at 44.1k and
      // 48k, and in Chromium an OscillatorNode emits nothing before its
      // start, so there is nothing for the gain to let through. Zeroed
      // anyway, because the node has the same shape; the same check would
      // fail on an engine where it did show.
      g.gain.value = 0;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(dest || this.sfx || this.bus);
      o.start(t); o.stop(t + dur + 0.02);
      return o;
    },

    // A burst of the noise buffer through a band. Thuds, scrapes, boards.
    hiss(dur, vol = 0.1, hp = 2000, lp = 8000, delay = 0, dest = null) {
      if (!this.ctx) return null;
      const t = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource(), g = this.ctx.createGain();
      const h = this.ctx.createBiquadFilter(), l = this.ctx.createBiquadFilter();
      src.buffer = this.noise;
      src.playbackRate.value = 0.8 + this.rng() * 0.4;     // so repeats are not the same slice of noise
      h.type = 'highpass'; h.frequency.value = hp;
      l.type = 'lowpass';  l.frequency.value = lp;
      g.gain.value = 0;                                        // see tone(): the stray full-gain sample
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(h).connect(l).connect(g).connect(dest || this.sfx || this.bus);
      src.start(t); src.stop(t + dur + 0.02);
      return src;
    },

    // STRUCK TIN, which is the sound this game is made of. A short
    // inharmonic stack - the partials are deliberately NOT integer multiples,
    // because integer partials are a musical note and what a biscuit tin does
    // when you hit it is not a note. The ratios are the ones that stopped it
    // sounding like a bell.
    tin(freq, dur = 0.18, vol = 0.1, delay = 0, dest = null) {
      if (!this.ctx) return;
      const parts = [1, 2.76, 5.4, 8.9], vols = [1, 0.45, 0.28, 0.12];
      for (let i = 0; i < parts.length; i++)
        this.tone(freq * parts[i], freq * parts[i] * 0.98, dur * (1 - i * 0.16),
                  'sine', vol * vols[i], delay, dest);
      this.hiss(0.03, vol * 0.5, 2500, 11000, delay, dest);    // the initial clank
    },

    // A ratchet: clockwork, a key being wound, a spring paying out. `n`
    // clicks over `dur`, accelerating or slowing with `curve`.
    ratchet(n, dur, freq = 1800, vol = 0.05, curve = 1, delay = 0) {
      if (!this.ctx) return;
      for (let i = 0; i < n; i++) {
        const u = Math.pow(i / Math.max(1, n - 1), curve);
        this.hiss(0.012, vol, freq * 0.7, freq * 2.2, delay + u * dur);
      }
    },

    // Small pitch wobble so a sound fired twenty times a minute does not
    // become a machine.
    vary(v, amt = 0.06) { return v * (1 + (this.rng() * 2 - 1) * amt); },

    // Dip the music under a big moment and let it swell back.
    duck(level, seconds) {
      if (!this.musicGain) return;
      const t = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(t);
      this.musicGain.gain.setValueAtTime(level, t);
      this.musicGain.gain.linearRampToValueAtTime(1, t + seconds);
    },
  };

  return A;
})();

// --------------------------------------------------------------- voices ----
// The effects set phase 4 asks for. Each one is a sentence about what the
// object is made of, and the comment says which, because "shoot" is not a
// design decision and "a spring-loaded tin pop gun" is.
const Sfx = {
  get muted() { return Audio2.muted; },
  set muted(m) { Audio2.setMuted(m); },

  init() { Audio2.init(); Audio2.resume(); },

  // --- the hero ---------------------------------------------------------
  // A TIN POP GUN, not a rifle. Spring, cork, a little tin resonance after.
  // The pitch varies because he fires fast enough that a fixed one turns
  // into a dial tone inside a second.
  shoot() {
    const f = Audio2.vary(760, 0.07);
    Audio2.tone(f, f * 0.35, 0.055, 'square', 0.035);
    Audio2.hiss(0.035, 0.035, 1800, 9000);
    Audio2.tin(f * 1.6, 0.07, 0.018, 0.01);
  },
  // Wound clockwork taking his weight, then letting go.
  jump() {
    const f = Audio2.vary(330, 0.1);
    Audio2.ratchet(4, 0.05, 2400, 0.025, 0.7);
    Audio2.tone(f, f * 2.4, 0.13, 'triangle', 0.045);
  },
  // Tin feet on a wooden board. The board is the point: this game is
  // SET on a bedroom floor and nothing in it has ever said so out loud.
  land(force = 1) {
    Audio2.hiss(0.08 * force, 0.05 * force, 90, 900);        // the board
    Audio2.tone(150, 70, 0.1, 'sine', 0.05 * force);         // its body
    Audio2.tin(520, 0.09, 0.03 * force);                     // him
  },
  // Quieter, alternating, and never twice the same - a footstep you can
  // notice is a footstep you will come to hate.
  // Its scuff carries it on a phone, whose speaker passes nothing under
  // about 300 Hz: at 0.016 it peaked at -41 dB there, under the -40 every
  // other voice clears (REVIEW-PHASE4-PASS1, §1 item 3). Measured through
  // that high-pass in test-audio.js.
  // And a tick of tin under the scuff, which does not depend on which slice
  // of noise comes up: over 24 seeds the scuff alone peaked anywhere from
  // -41.6 to -33.9 dB through the high-pass (REVIEW-L1-R5, S3).
  step(which = 0) {
    Audio2.hiss(0.035, 0.03, 300 + which * 90, 1900 + which * 500);
    Audio2.tin(Audio2.vary(1500 + which * 400, 0.04), 0.035, 0.012);   // the two feet apart: test-audio's [distinct] wants their brightness 10% apart
    Audio2.tone(190 + which * 40, 120, 0.04, 'sine', 0.012);
  },

  // THE GUN'S SPRING. One click of it coming back - the jump's ratchet,
  // brighter and alone, so a full rewind is eight clicks you can count.
  rewind() { Audio2.ratchet(1, 0, 2600, 0.02); },
  // Pulling the trigger on an empty spring: a tin catch with nothing behind
  // it. Short and dull on purpose - it is the sound of not shooting.
  dry() {
    Audio2.tin(1250, 0.035, 0.022);
    Audio2.hiss(0.015, 0.02, 600, 3000);
  },

  // --- hitting things ---------------------------------------------------
  // A bullet landing on a toy: struck tin, no pitch to speak of.
  hitToy() { Audio2.tin(Audio2.vary(430), 0.1, 0.055); },
  // THE KILL, and this is the sound the whole phase was pointed at. Three
  // frozen frames of hit-stop with a reversing shake inside them: an impact,
  // not a sustain, and it has to land on the first of the three. A struck
  // tin body, then the spring letting go underneath it.
  killToy() {
    Audio2.tin(Audio2.vary(300), 0.22, 0.085);
    Audio2.hiss(0.1, 0.07, 150, 2600, 0.01);
    Audio2.ratchet(7, 0.22, 900, 0.03, 1.8, 0.04);           // the spring unwinding
    Audio2.tone(190, 70, 0.3, 'triangle', 0.05, 0.05);
    Audio2.duck(0.55, 0.45);
  },
  // Being hurt: the same three frames, from the inside. Lower, with the
  // hero's own key rattling.
  hurt() {
    Audio2.tin(Audio2.vary(210), 0.26, 0.075);
    Audio2.hiss(0.22, 0.055, 120, 1500, 0.01);
    Audio2.ratchet(5, 0.3, 700, 0.022, 2.2, 0.05);
    Audio2.duck(0.35, 0.9);
  },
  // The jack's lid letting go - a box, not a toy.
  pop() {
    Audio2.hiss(0.05, 0.08, 300, 3000);                      // cardboard
    Audio2.tone(Audio2.vary(240), 620, 0.11, 'triangle', 0.055);
    Audio2.tin(880, 0.14, 0.03, 0.03);                       // the spring's own ring
  },

  // --- pickups and moments ---------------------------------------------
  // A brass key: small, bright, two notes up.
  key() {
    Audio2.tin(1180, 0.1, 0.045);
    Audio2.tone(1180, 1180, 0.08, 'sine', 0.03);
    Audio2.tone(1770, 1770, 0.13, 'sine', 0.028, 0.07);
  },
  // Reaching a checkpoint: a music-box triad, which is the one place the
  // bedroom's own instrument gets to speak during play.
  checkpoint() {
    [784, 988, 1319].forEach((f, i) => Audio2.tone(f, f, 0.3 + i * 0.1, 'sine', 0.05, i * 0.07));
    Audio2.tin(1568, 0.2, 0.02, 0.14);
  },
  // WINDING THE RESCUE TOY UP. It is the one kind thing in the level and
  // the only sound here that takes its time: a key turning against a
  // tightening spring, slowing as it goes, then the toy answering.
  wind() {
    Audio2.ratchet(13, 0.42, 1500, 0.045, 2.4);              // the key, slowing
    Audio2.tin(660, 0.16, 0.04, 0.44);                       // it comes alive
    [880, 1046, 1318].forEach((f, i) => Audio2.tone(f, f, 0.26, 'sine', 0.042, 0.5 + i * 0.1));
    Audio2.duck(0.5, 1.1);
  },
  // Kept under its old name because `game.js` calls it in two places and
  // they mean different things: see `rescue()` below.
  rescue() { this.wind(); },

  // The level ending. A music-box flourish over a last marching snare -
  // the two instruments of the bedroom track, used once together.
  levelClear() {
    [523, 659, 784, 1047, 1319].forEach((f, i) =>
      Audio2.tone(f, f, 0.34, 'sine', 0.055, i * 0.1));
    [523, 659, 784, 1047].forEach(f =>
      Audio2.tone(f, f * 1.004, 1.5, 'sine', 0.03, 0.52));    // the chord blooming
    Audio2.hiss(0.1, 0.05, 1400, 5000, 0.5);
    Audio2.tin(2093, 0.5, 0.02, 0.6);
    Audio2.duck(0.3, 1.8);
  },

  // The splash screen, on the first tap. A toy being wound and waking up,
  // which is the game's whole premise in one and a half seconds.
  jingle() {
    Audio2.ratchet(10, 0.4, 1400, 0.05, 2.0);
    Audio2.tin(392, 0.3, 0.06, 0.42);
    [523, 659, 784, 1047].forEach((f, i) =>
      Audio2.tone(f, f, 0.26, 'sine', 0.05, 0.46 + i * 0.1));
    Audio2.tone(1319, 1319, 0.9, 'sine', 0.035, 0.86);
    Audio2.hiss(0.12, 0.04, 1200, 6000, 0.86);
  },
};

// ---------------------------------------------------------------- music ----
// THE BEDROOM (phase 4 round 2; LEVEL1-ROUNDS-PLAN round 5). A music box
// over a pizzicato bass and a marching snare kept low, so the steps and the
// shots stay on top of it. A small step sequencer: every 25 ms it books the
// notes of the next 120 ms on the audio clock, so the timing is the audio
// clock's and not the timer's.
//
// The melody is new, written for this game; written out here so anyone can
// check it is not a known tune (the rounds plan asks the reviewer to). In
// eighth notes, '.' holds, '-' rests, one bar a line, C major, 100 bpm:
//   1  E5 .  C5 F5 .  E5 A4 .        5  E5 G5 C6 .  B5 G5 A5 .
//   2  B4 .  D5 .  C5 .  -  -        6  G5 E5 F5 .  D5 .  -  -
//   3  F5 .  D5 G5 .  F5 B4 .        7  C5 D5 E5 G5 F5 D5 B4 .
//   4  C5 .  E5 .  D5 .  -  -        8  C5 .  .  .  -  -  -  -
// The opening was C E G A G | E D C, whose first five notes share their
// outline with "Michael, Row the Boat Ashore" (REVIEW-L1-R5): rewritten to
// fall and leap - E down to C, up a fourth, down to the A below - which no
// tune its reviewer could name does.
// The bass, on beats one and three, an octave up from where it began so a
// phone's speaker plays it (REVIEW-L1-R5, S2: at C3-G2 it sat under the
// 300 Hz a phone passes): C4 G3 | C4 G3 | D4 A3 | G3 D4 | C4 E4 | F3 G3 |
// A3 G3 | C4 G3.
const Music = (() => {
  'use strict';
  const BPM = 100, STEP = 60 / BPM / 2;
  const MELODY = [
    'E5 . C5 F5 . E5 A4 .', 'B4 . D5 . C5 . - -', 'F5 . D5 G5 . F5 B4 .', 'C5 . E5 . D5 . - -',
    'E5 G5 C6 . B5 G5 A5 .', 'G5 E5 F5 . D5 . - -', 'C5 D5 E5 G5 F5 D5 B4 .', 'C5 . . . - - - -',
  ].join(' ').split(' ');
  const BASS = ['C4', 'G3', 'C4', 'G3', 'D4', 'A3', 'G3', 'D4', 'C4', 'E4', 'F3', 'G3', 'A3', 'G3', 'C4', 'G3'];
  // A marching snare: a soft tap on every beat, a little roll into the bar,
  // and nothing on the bar's first beat, where the bass lands.
  const SNARE = [0, 0, 1, 0, 1, 0, 1, 2];                // 0 none, 1 tap, 2 the roll's flam
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = n => 440 * Math.pow(2, (SEMI[n[0]] + 12 * (+n[n.length - 1] + 1) - 69) / 12);
  const LEN = MELODY.length;                             // 64 eighths: eight bars

  // How long each melody note rings: to the next note or rest, held notes included.
  const holdOf = i => { let k = 1; while (MELODY[(i + k) % LEN] === '.') k++; return k * STEP; };

  // The notes of one step, as data: what the sequencer plays and what a
  // test can read without hearing it.
  function notes(i) {
    i %= LEN;
    const out = [], m = MELODY[i];
    if (m !== '.' && m !== '-') out.push({ part: 'box', note: m, hz: hz(m), dur: Math.min(0.9, holdOf(i) + 0.3) });
    if (i % 4 === 0) { const b = BASS[i / 4]; out.push({ part: 'bass', note: b, hz: hz(b), dur: 0.22 }); }
    const s = SNARE[i % 8]; if (s) out.push({ part: 'snare', v: s });
    return out;
  }

  let on = false, timer = null, next = 0, step = 0;
  function play(n, t) {
    const A = Audio2, d = Math.max(0, t - A.ctx.currentTime), dest = A.musicGain;
    if (n.part === 'box') {                             // a tine: the note, and a fainter octave and a twelfth that die first
      // Levels set against the effects through a phone's speaker: at 0.032
      // the music's loudest note matched the shot (test-audio.js, [music]).
      A.tone(n.hz, n.hz, n.dur, 'sine', 0.02, d, dest);
      A.tone(n.hz * 2, n.hz * 2, n.dur * 0.45, 'sine', 0.006, d, dest);
      A.tone(n.hz * 3, n.hz * 3, n.dur * 0.2, 'sine', 0.003, d, dest);
    } else if (n.part === 'bass') {                     // a plucked string, with the bright edge of the pluck
      A.tone(n.hz, n.hz * 0.995, n.dur, 'triangle', 0.03, d, dest);
      A.tone(n.hz * 2, n.hz * 2, n.dur * 0.35, 'sine', 0.012, d, dest);
    } else {                                            // the snare: low, but above the -40 a phone needs (S2)
      A.hiss(0.045, n.v === 2 ? 0.02 : 0.028, 1600, 5200, d, dest);
      if (n.v === 2) A.hiss(0.04, 0.024, 1600, 5200, d + STEP / 2, dest);
    }
  }
  function schedule() {
    const A = Audio2;
    if (!on || !A.ctx) return;
    // After a stall longer than the lookahead, skip the steps that are already
    // past rather than book them all at once (REVIEW-L1-R5, N3: a one-second
    // block booked eight voices on the same instant).
    if (next < A.ctx.currentTime) { const behind = Math.ceil((A.ctx.currentTime - next) / STEP); step += behind; next += behind * STEP; }
    while (next < A.ctx.currentTime + 0.12) {
      for (const n of notes(step)) play(n, next);
      next += STEP; step++;
    }
  }
  return {
    STEP, LEN, MELODY, BASS, notes,
    get playing() { return on; },
    start() {
      const A = Audio2;
      if (on || !A.ctx) return;
      on = true; next = A.ctx.currentTime + 0.06;
      schedule(); timer = setInterval(schedule, 25);
    },
    stop() { on = false; if (timer) clearInterval(timer); timer = null; },
    // Book `n` steps from now at once - for an offline render in the tests,
    // where there is no timer to drive it.
    bookAhead(steps, only = null) { const A = Audio2; let t = A.ctx.currentTime + 0.01; for (let k = 0; k < steps; k++) { for (const n of notes(k)) if (!only || n.part === only) play(n, t); t += STEP; } },
  };
})();
