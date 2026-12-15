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

    // A PITCHED NOTE FOR THE MUSIC (excitement round 1): tone() plus the
    // three things the fast track needs and tone() has not got -
    //   wave 'pulse': a square at 25% duty, the "tin whistle" lead. A
    //     PeriodicWave made once per context from the pulse's Fourier
    //     series (cosine terms 2 sin(k pi d) / (k pi), d = 0.25);
    //   lp, q: a lowpass on the voice, for the square bass, which unfiltered
    //     is a buzz on a phone;
    //   vib: a 6 Hz vibrato of that depth (a ratio of the pitch), on notes
    //     long enough to hold, from 0.1 s in;
    //   slide: the note starts at this ratio of its pitch and slides up into
    //     it over 25 ms;
    //   hold: the share of the note at full level before it falls away;
    //   body: a tongued attack - from full level the note falls to this
    //     share of it over 40 ms, and holds there (the hold) before it goes.
    // The gain starts at 0 for the same reason as tone()'s.
    note(hz, dur, o = {}) {
      if (!this.ctx) return null;
      const t = this.ctx.currentTime + (o.delay || 0), vol = o.vol == null ? 0.05 : o.vol;
      const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
      if (o.wave === 'pulse') {
        if (!this.pulseWave || this.pulseCtx !== this.ctx) {
          const n = 24, re = new Float32Array(n), im = new Float32Array(n);
          for (let k = 1; k < n; k++) re[k] = 2 * Math.sin(k * Math.PI * 0.25) / (k * Math.PI);
          this.pulseWave = this.ctx.createPeriodicWave(re, im); this.pulseCtx = this.ctx;
        }
        osc.setPeriodicWave(this.pulseWave);
      } else osc.type = o.wave || 'square';
      osc.frequency.setValueAtTime(hz * (o.slide || 1), t);
      if (o.slide) osc.frequency.exponentialRampToValueAtTime(hz, t + 0.025);
      let lfo = null;
      if (o.vib && dur > 0.2) {
        lfo = this.ctx.createOscillator(); const depth = this.ctx.createGain();
        lfo.frequency.value = 6; depth.gain.value = 0;
        depth.gain.setValueAtTime(0, t + 0.1); depth.gain.linearRampToValueAtTime(hz * o.vib, t + 0.18);
        lfo.connect(depth).connect(osc.frequency);
        lfo.start(t); lfo.stop(t + dur + 0.02);
      }
      g.gain.value = 0;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.005);
      const sus = o.body ? vol * o.body : vol;
      if (o.body) g.gain.exponentialRampToValueAtTime(sus, t + Math.min(0.045, dur * 0.5));
      if (o.hold) g.gain.setValueAtTime(sus, t + Math.max(o.body ? Math.min(0.046, dur * 0.5) : 0.006, dur * o.hold));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      let out = g;
      if (o.lp) {
        const f = this.ctx.createBiquadFilter();
        f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = o.q || 1;
        osc.connect(f).connect(g);
      } else osc.connect(g);
      out.connect(o.dest || this.sfx || this.bus);
      osc.start(t); osc.stop(t + dur + 0.02);
      return osc;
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
// THE BEDROOM, WOUND TIGHT (excitement round 1). Fahad heard the old track
// as "a lullaby ... it needs to be fast paced": a music box at 100 bpm in
// eighths, no kick. This is two 8-bar sketches of its replacement, A and B,
// picked on the pause screen (game.js, the music switch), for him to choose
// between before the whole 32 bars are written (REVIEW-L1-EXCITEMENT §5).
//
// What they share, from the brief: 152 bpm in sixteenths; a minor mode; a
// kick on beat one of every bar with a click a phone can hear; a snare on
// two and four with a roll into every fourth bar; hats; a struck-tin clank
// on the off-beats; a square bass through a lowpass, an octave up so a phone
// carries it; the old music box kept as a fast arpeggio an octave above the
// lead; and a new lead on a 25% pulse, the "tin whistle". Every voice is
// still tin, a spring or a box (audio.js's rule): the kick is a box being
// thumped, the clank a struck tin.
//
// TWO LAYERS, gated on bar lines: L0 (nothing in reach) is kick, snare,
// eighth hats, bass and arpeggio; L1 (a toy in reach) adds the lead,
// sixteenth hats and the tin clank. A layer is held at least two bars
// before it may change again (§8.6: "switches at most once every 2 bars").
//
// The melodies are new, written for this game; written out here so anyone
// can check they are not known tunes. One token a sixteenth, '.' holds,
// '-' rests, one bar a line.
//
// A, in E minor, Em D C D | Em D C B. A dotted 3-3-3 hook against the beat:
//   1 Em  B5 .  -  E5 .  -  A5 .  -  B5 .  G5 .  E6 .  .
//   2 D   -  A5 B5 D6 .  B5 .  -  A5 .  F#5 . E5 F#5 A5 .
//   3 C   E6 .  -  G5 .  -  C6 .  -  D6 .  E6 .  G6 .  .
//   4 D   -  F#6 E6 D6 . A5 .  -  B5 .  A5 .  F#5 . D6 .
//   5 Em  (bar 1 again)
//   6 D   -  A5 B5 D6 .  F#6 . -  E6 .  D6 .  A5 .  B5 .
//   7 C   C6 .  -  G5 .  -  E6 .  -  D6 .  C6 .  F#5 A5 B5
//   8 B   D#6 . -  B5 .  -  F#5 . -  B5 .  A5 .  F#5 . .
// B, in D dorian, Dm G Dm C | Dm G F C. Staccato, repeated notes, the
// dorian B natural:
//   1 Dm  -  -  A5 .  A5 -  D6 .  -  C6 A5 -  F5 .  G5 .
//   2 G   B5 .  -  G5 -  D5 -  G5 B5 .  -  A5 .  G5 .  .
//   3 Dm  -  -  A5 .  A5 -  F6 .  -  E6 C6 -  D6 .  A5 .
//   4 C   C6 .  -  G5 -  E5 -  G5 C6 .  -  B5 .  A5 .  .
//   5 Dm  D6 .  D6 -  A5 .  D6 .  -  F6 .  E6 D6 .  C6 .
//   6 G   B5 .  B5 -  G5 .  B5 .  -  D6 .  C6 B5 .  A5 .
//   7 F   A5 .  A5 -  F5 .  A5 .  -  C6 .  B5 A5 .  G5 .
//   8 C   E6 .  -  C6 .  -  G5 .  -  E5 .  G5 .  -  -  -
// Neither opens on a run up the scale from the tonic, nor on a leap of a
// fourth on the first downbeat (§5, "specifically avoid"). test-audio.js
// checks that neither shares a run of five notes' intervals with the old
// tune or the jingle, nor a run of six with Bella Ciao, Greensleeves or
// Korobeiniki (ex-r1's review heard those in B's bars 3 and 7-8 and A's
// bar 7; those bars were rewritten in round 2).
const Music = (() => {
  'use strict';
  const BPM = 152, STEP = 60 / BPM / 4, BAR = 16, BARS = 8, LEN = BAR * BARS;
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 440 * Math.pow(2, (SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1) - 69) / 12); };
  const up = (n, k) => { const m = /^([A-G](?:#|b)?)(\d)$/.exec(n); return m[1] + (+m[2] + k); };
  const toks = bars => bars.join(' ').split(/\s+/);

  // Each sketch: its lead, its chords (the bass's root and the arpeggio's
  // notes, a bar each), and its drums as one string a bar (x a hit).
  const SKETCHES = {
    A: {
      name: 'A: E minor, the dotted hook',
      lead: toks([
        'B5 . - E5 . - A5 . - B5 . G5 . E6 . .',
        '- A5 B5 D6 . B5 . - A5 . F#5 . E5 F#5 A5 .',
        'E6 . - G5 . - C6 . - D6 . E6 . G6 . .',
        '- F#6 E6 D6 . A5 . - B5 . A5 . F#5 . D6 .',
        'B5 . - E5 . - A5 . - B5 . G5 . E6 . .',
        '- A5 B5 D6 . F#6 . - E6 . D6 . A5 . B5 .',
        'C6 . - G5 . - E6 . - D6 . C6 . F#5 A5 B5',
        'D#6 . - B5 . - F#5 . - B5 . A5 . F#5 . .',
      ]),
      chords: [['E3', 'E G B'], ['D3', 'D F# A'], ['C3', 'C E G'], ['D3', 'D F# A'],
               ['E3', 'E G B'], ['D3', 'D F# A'], ['C3', 'C E G'], ['B2', 'B D# F#']],
      // R the root, O its octave, 5 the fifth; a gallop of root, root-octave.
      bass: 'R-ROR-ROR-ROR-RO',
      arp: [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 1],
      kick: 'x.......x.......', pickup: 7,                 // the "a" of two, every other bar
      snare: '....x.......x...', roll: '....x.......xxxx',
      hat0: 'x.x.x.xxx.x.xxxx', hat1: 'xxxxxxoxxxxxxxox',   // o an open hat, on the "and"
      tin1: '..x...x...x...x.',
    },
    B: {
      name: 'B: D dorian, the staccato tin',
      lead: toks([
        '- - A5 . A5 - D6 . - C6 A5 - F5 . G5 .',
        'B5 . - G5 - D5 - G5 B5 . - A5 . G5 . .',
        '- - A5 . A5 - F6 . - E6 C6 - D6 . A5 .',
        'C6 . - G5 - E5 - G5 C6 . - B5 . A5 . .',
        'D6 . D6 - A5 . D6 . - F6 . E6 D6 . C6 .',
        'B5 . B5 - G5 . B5 . - D6 . C6 B5 . A5 .',
        'A5 . A5 - F5 . A5 . - C6 . B5 A5 . G5 .',
        'E6 . - C6 . - G5 . - E5 . G5 . - - -',
      ]),
      chords: [['D3', 'D F A'], ['G2', 'G B D'], ['D3', 'D F A'], ['C3', 'C E G'],
               ['D3', 'D F A'], ['G2', 'G B D'], ['F2', 'F A C'], ['C3', 'C E G']],
      bass: 'R-R-O-R-5-R-O-RR',                           // driving eighths, a kick at the end
      arp: [0, 2, 1, 3, 0, 2, 1, 3, 3, 1, 2, 0, 3, 1, 2, 1],
      kick: 'x.....x.x..x....', pickup: 14,
      snare: '....x.......x...', roll: '....x.......x.xx',
      hat0: 'x.xxx.x.x.x.x.xx', hat1: 'xxoxxxxxxxoxxxxx',
      tin1: '...x...x...x...x',
    },
  };
  for (const k in SKETCHES) {
    const s = SKETCHES[k];
    if (s.lead.length !== LEN) throw new Error(`sketch ${k}: ${s.lead.length} lead steps, not ${LEN}`);
  }

  let sketch = 'A';
  // The chord's notes for the arpeggio, in the sixth octave, with the root
  // an octave up as the fourth.
  const arpNotes = (s, bar) => { const ns = s.chords[bar][1].split(' '); const o = SEMI[ns[0][0]] >= SEMI.F ? 5 : 6; return [ns[0] + o, ...ns.slice(1).map(n => n + (SEMI[n[0]] < SEMI[ns[0][0]] ? o + 1 : o)), ns[0] + (o + 1)]; };

  // The notes of one step, as data: what the sequencer plays and what a
  // test can read without hearing it. `layer` 0 or 1.
  function notes(i, layer = 1, which = sketch) {
    const s = SKETCHES[which]; i = ((i % LEN) + LEN) % LEN;
    const bar = i / BAR | 0, p = i % BAR, out = [];
    // The lead, in L1: a note rings to the next note or rest.
    const m = s.lead[i];
    if (layer >= 1 && m !== '.' && m !== '-') {
      let k = 1; while (k < BAR && s.lead[(i + k) % LEN] === '.') k++;
      out.push({ part: 'lead', note: m, hz: hz(m), steps: k });
    }
    // The bass.
    const b = s.bass[p];
    if (b !== '-') {
      const root = s.chords[bar][0], fifth = hz(root) * 1.5;
      out.push({ part: 'bass', note: root, hz: b === 'O' ? hz(up(root, 1)) : b === '5' ? fifth : hz(root) });
    }
    // The music box, in sixteenths.
    { const an = arpNotes(s, bar)[s.arp[p]]; out.push({ part: 'arp', note: an, hz: hz(an) }); }
    // The drums.
    if (s.kick[p] === 'x' || (bar % 2 === 1 && p === s.pickup)) out.push({ part: 'kick' });
    const sn = (bar % 4 === 3 ? s.roll : s.snare)[p];
    if (sn === 'x') out.push({ part: 'snare', v: s.snare[p] === 'x' ? 1 : 2 });   // 2: a roll stroke, softer
    const h = (layer >= 1 ? s.hat1 : s.hat0)[p];
    if (h !== '.') out.push({ part: 'hat', open: h === 'o' });
    if (layer >= 1 && s.tin1[p] === 'x') out.push({ part: 'tin' });
    return out;
  }

  // THE LAYER, decided on each bar line from whether a toy was in reach in
  // the bar just gone. Up as soon as one is; down after two bars without;
  // and never two changes inside two bars.
  function nextLayer(st, near) {
    const s = { layer: st.layer, held: st.held + 1, quiet: near ? 0 : st.quiet + 1 };
    const want = near ? 1 : s.quiet >= 2 ? 0 : s.layer;
    if (want !== s.layer && s.held >= 2) { s.layer = want; s.held = 0; }
    return s;
  }

  // Levels, set against the effects through a phone's speaker in
  // test-audio.js ([music]): the shot on top, the footstep over the music's
  // median moment, and the music's RMS within 3 dB of the old track's.
  const VOL = { lead: 0.02, bass: 0.012, arp: 0.01, arpDur: 0.07, kick: 0.075, click: 0.05, snare: 0.026, body: 0.025, hat: 0.014, open: 0.01, tin: 0.012 };

  let on = false, timer = null, next = 0, step = 0, lay = { layer: 0, held: 2, quiet: 2 }, near = false;
  function play(n, t) {
    const A = Audio2, d = Math.max(0, t - A.ctx.currentTime), dest = A.musicGain;
    switch (n.part) {
      // The tin whistle: a slide in, a tongued attack, a vibrato on held
      // notes. Its body sits at a fifth of its attack: at a held body the
      // music's median moment rose over the footstep's ([music]).
      case 'lead': {
        const dur = n.steps * STEP * 0.92;
        A.note(n.hz, dur, { wave: 'pulse', vol: VOL.lead, delay: d, dest, slide: 0.97, vib: n.steps >= 3 ? 0.012 : 0, body: 0.2, hold: 0.7 });
        break;
      }
      case 'bass':                                       // a square bass, filtered, short
        A.note(n.hz, STEP * 0.9, { wave: 'square', vol: VOL.bass, delay: d, dest, lp: 1200, q: 4, hold: 0.3 });
        break;
      case 'arp':                                        // the old music-box tine, quick
        A.tone(n.hz, n.hz, VOL.arpDur, 'sine', VOL.arp, d, dest);
        A.tone(n.hz * 2, n.hz * 2, VOL.arpDur * 0.45, 'sine', VOL.arp * 0.3, d, dest);
        break;
      case 'kick':                                       // a box thumped: the body, and the click a phone hears
        A.tone(150, 45, 0.12, 'sine', VOL.kick, d, dest);
        A.hiss(0.006, VOL.click, 1000, 4000, d, dest);
        break;
      case 'snare':
        A.hiss(0.06, n.v === 2 ? VOL.snare * 0.55 : VOL.snare, 1600, 5200, d, dest);
        if (n.v !== 2) A.tone(220, 180, 0.07, 'triangle', VOL.body, d, dest);
        break;
      case 'hat':
        if (n.open) A.hiss(0.08, VOL.open, 7000, 12000, d, dest);
        else A.hiss(0.02, VOL.hat, 7000, 12000, d, dest);
        break;
      case 'tin':
        A.tin(A.vary(1050), 0.06, VOL.tin, d, dest);
        break;
    }
  }
  function schedule() {
    const A = Audio2;
    if (!on || !A.ctx) return;
    // After a stall longer than the lookahead, skip the steps that are
    // already past rather than book them all at once (REVIEW-L1-R5, N3).
    if (next < A.ctx.currentTime) { const behind = Math.ceil((A.ctx.currentTime - next) / STEP); step += behind; next += behind * STEP; }
    while (next < A.ctx.currentTime + 0.12) {
      if (step % BAR === 0) { lay = nextLayer(lay, near); near = false; }
      for (const n of notes(step, lay.layer)) play(n, next);
      next += STEP; step++;
    }
  }
  return {
    BPM, STEP, BAR, LEN, SKETCHES, VOL, notes, nextLayer, hz,
    get playing() { return on; },
    get sketch() { return sketch; },
    set sketch(k) { if (SKETCHES[k]) sketch = k; },
    get layer() { return lay.layer; },
    // Called by the game each frame a toy is in reach; read on the next bar line.
    near() { near = true; },
    start() {
      const A = Audio2;
      if (on || !A.ctx) return;
      on = true; next = A.ctx.currentTime + 0.06; step = 0; lay = { layer: 0, held: 2, quiet: 2 }; near = false;
      schedule(); timer = setInterval(schedule, 25);
    },
    stop() { on = false; if (timer) clearInterval(timer); timer = null; },
    // Book `steps` from now at once - for an offline render in the tests,
    // where there is no timer to drive it. `only` keeps one part (a name or
    // a list); `o.layer` (default 1) and `o.sketch` (default the chosen one).
    bookAhead(steps, only = null, o = {}) {
      const A = Audio2, keep = (o.sketch && SKETCHES[o.sketch]) ? o.sketch : sketch, layer = o.layer == null ? 1 : o.layer;
      const want = only == null ? null : [].concat(only);
      let t = A.ctx.currentTime + 0.01;
      for (let k = 0; k < steps; k++) { for (const n of notes(k, layer, keep)) if (!want || want.includes(n.part)) play(n, t); t += STEP; }
    },
  };
})();
