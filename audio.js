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

    // THE MUSIC CUT OUT (excitement round 11b): the carousel's seventh hit.
    // The sequencer is stopped by the caller; this silences what it had
    // already booked (up to 0.12 s ahead, and its tails), then gives the gain
    // back once all of that is over, so the next start is at full level.
    cut() {
      if (!this.musicGain) return;
      const t = this.ctx.currentTime, g = this.musicGain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(0, t + 0.03);
      g.setValueAtTime(1, t + 0.8);
      this.cutTill = { ctx: this.ctx, until: t + 0.8 };
    },
    // A STRETCH KEPT QUIET for the clear jingle to wait out: `quiet(s)` from
    // now; `quietLeft()` is what remains of it on this context. Tied to its
    // context, so a stretch booked on the live one never delays a render.
    quiet(s) { if (this.ctx) this.hush = { ctx: this.ctx, until: this.ctx.currentTime + s }; },
    quietLeft() { return this.hush && this.hush.ctx === this.ctx ? Math.max(0, this.hush.until - this.ctx.currentTime) : 0; },

    // Dip the music under a big moment and let it swell back.
    // Not over a cut (round 11b): the clear jingle's duck, him at the box
    // 0.3 s after the carousel's last hit, brought the cut music's booked
    // tail back.
    duck(level, seconds) {
      if (!this.musicGain) return;
      if (this.cutTill && this.cutTill.ctx === this.ctx && this.ctx.currentTime < this.cutTill.until) return;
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

// THE CAROUSEL'S TUNE, as pitches (round 11b): the cell's note n at `hits`,
// in Hz. The cell is A5 D6 B5 E6, D dorian degrees 4 7 5 8 counted from D5;
// each hit moves every note up one step of D dorian, held at 6 hits (G6 C7
// A6 D7). It replaced round 11's A5 C6 E6 D6 on Fahad's word ("Yes, replace
// it", 2026-12-17): those four notes open the second line of Korobeiniki.
function bossPitch(n = 0, hits = 0) {
  const DOR = [0, 2, 3, 5, 7, 9, 10], semi = d => 12 * Math.floor(d / 7) + DOR[d % 7];
  const d = [4, 7, 5, 8][((n % 4) + 4) % 4] + Math.max(0, Math.min(6, hits | 0));
  return 587.33 * Math.pow(2, semi(d) / 12);
}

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
  // A CHAIN (excitement round 10) steps it up the track's own scale, D minor
  // pentatonic on D4, a link at a time: link 1 is the kill as it always was
  // (struck near 300 Hz, with its wobble); from link 2 the tin is tuned, no
  // wobble, so every link is surely higher than the last (REVIEW-EX-R10 M3:
  // a major scale from 300 Hz with the wobble fell on 13.5% of x3 -> x4, and
  // its third and seventh clashed with the music's F and C). Every step is
  // 2 or 3 semitones: D F G A C D F G, and x8 and on hold the top G.
  killToy(link = 1) {
    const PENTA = [0, 3, 5, 7, 10, 12, 15, 17], n = Math.max(1, link | 0);
    const tuned = n >= 2, up = Math.pow(2, PENTA[Math.min(7, n - 1)] / 12);
    Audio2.tin(tuned ? 293.66 * up : Audio2.vary(300), 0.22, 0.085);
    Audio2.hiss(0.1, 0.07, 150, 2600, 0.01);
    Audio2.ratchet(7, 0.22, 900, 0.03, 1.8, 0.04);           // the spring unwinding
    // The triangle under it: as it was at link 1; from link 2, D3 an octave under the tin.
    const tri = tuned ? 146.83 * up : 190;
    Audio2.tone(tri, tri * 70 / 190, 0.3, 'triangle', 0.05, 0.05);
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

  // --- the carousel (excitement round 11) ------------------------------
  // Its key turning three clicks, then a rising three-note music-box chime:
  // it wakes. A music box, not a fairground: no calliope, no waltz.
  bossWake() {
    Audio2.ratchet(3, 0.3, 1700, 0.045, 1);
    [659, 784, 988].forEach((f, i) => Audio2.tone(f, f, 0.28, 'sine', 0.05, 0.34 + i * 0.09));
    Audio2.tin(1976, 0.18, 0.02, 0.55);
  },
  // Off the end of the bookcase onto the boards: a deep tin clunk, then its
  // little bells ringing on. Not the hero's landing (board, body, feet):
  // test-audio's [distinct] held the first draft too close to it.
  bossLand() {
    Audio2.tone(105, 52, 0.2, 'triangle', 0.075);
    Audio2.tin(660, 0.12, 0.045);
    [990, 1320, 1760].forEach((f, i) => Audio2.tin(f, 0.32, 0.024, 0.05 + i * 0.06));
  },
  // THE CAROUSEL'S TUNE: one music-box note a quarter turn, so as the spin
  // quickens, so do they. The cell is four notes, A5 D6 B5 E6, looped: two
  // rising fourths, the second a step above the first, like a chime. With
  // each hit it climbs one step of D dorian, the track's key and mode
  // (round 11b): at 1 hit B5 E6 C6 F6 ... at 6, G6 C7 A6 D7, the cap.
  // WHY IT IS CLEAR: test-audio's [boss-cell] holds every four-note run of
  // the loop, at every hit, against 33 known tunes (Korobeiniki in full,
  // nursery tunes, waltzes, music-box standards, chimes, game themes): none
  // shares one at the same intervals. Round 11's A C E D did (Korobeiniki).
  bossNote(n = 0, hits = 0) {
    const f = bossPitch(n, hits);
    Audio2.tone(f, f, 0.16, 'sine', 0.028);
    Audio2.tin(f * 2, 0.05, 0.008);
  },
  // A shot glancing off the carousel: a small, bright tink.
  bossTink() { Audio2.tin(Audio2.vary(2200, 0.03), 0.05, 0.03); },
  // THE SEVENTH HIT, the big finish (round 11b): how a real overwound music
  // box dies. A tin clank on the hit, in the 0.25 s hit-stop. Then, as the
  // carousel grinds for 1.0 s, the tune winds down: a falling glissando of
  // its tines, every step of D dorian from the top of the ramp (D7) down two
  // octaves to D5, coming slower and slower, over a sliding tone and the
  // spring's slowing ratchet. It is done by 1.3 s; then 0.4 s of nothing
  // before the clear jingle may play (`quiet`). The level music is cut on
  // the hit (`cut`; the game also stops the sequencer).
  bossGrind() {
    const T0 = 0.25, GL = 1.0, DOR = [0, 2, 3, 5, 7, 9, 10], N = 15;
    Audio2.cut();
    Audio2.tin(392, 0.22, 0.06);                               // the hit: a struck tin drum
    Audio2.hiss(0.06, 0.05, 300, 2600);
    for (let k = 0; k < N; k++) {                              // D7 C7 B6 A6 ... D5, slowing
      const d = 14 - k, f = 587.33 * Math.pow(2, (12 * Math.floor(d / 7) + DOR[d % 7]) / 12);
      const u = Math.pow(k / N, 1.3);
      Audio2.tone(f, f * 0.97, 0.16, 'sine', 0.03 * (1 - 0.4 * u), T0 + 0.97 * GL * u);
    }
    Audio2.tone(2349, 587, 0.9 * GL, 'sine', 0.012, T0);       // the slide under it
    Audio2.ratchet(12, 0.85 * GL, 700, 0.05, 2.2, T0);         // the spring, slowing
    Audio2.quiet(Sfx.FINISH);
  },
  // From the seventh hit to the earliest the clear jingle may start: the
  // hold, the wind-down, and a beat of silence.
  FINISH: 1.7,
  // A web thrown: a soft dry flick, the throw itself and nothing before it.
  web() { Audio2.hiss(0.05, 0.04, 900, 5000); Audio2.tin(1500, 0.03, 0.012); },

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
  // After the carousel's finish it waits out the finish's silence (round 11b).
  levelClear() {
    const w = Audio2.quietLeft();
    [523, 659, 784, 1047, 1319].forEach((f, i) =>
      Audio2.tone(f, f, 0.34, 'sine', 0.055, w + i * 0.1));
    [523, 659, 784, 1047].forEach(f =>
      Audio2.tone(f, f * 1.004, 1.5, 'sine', 0.03, w + 0.52));    // the chord blooming
    Audio2.hiss(0.1, 0.05, 1400, 5000, w + 0.5);
    Audio2.tin(2093, 0.5, 0.02, w + 0.6);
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
// THE BEDROOM, WOUND TIGHT (excitement rounds 1 and 3). Fahad heard the old
// track as "a lullaby ... it needs to be fast paced": a music box at 100 bpm
// in eighths, no kick. Round 1 wrote two 8-bar sketches, A and B; he picked
// B (2026-12-15), and round 3 wrote it out as the full track below, after
// REVIEW-L1-EXCITEMENT §5's plan: 32 bars, the intro once, then a loop of
// the other 30 (47.4 s at 152 bpm, §8.6's "45 s or more").
//
// What it keeps from the brief: 152 bpm in sixteenths; D dorian, with the
// B section in the relative major (F); a kick on beat one of every bar with
// a click a phone can hear; a snare on two and four with a roll into every
// fourth bar; hats; a struck-tin clank on the off-beats; a square bass
// through a lowpass, an octave up so a phone carries it; the old music box
// kept as a fast arpeggio above the lead; and a lead on a 25% pulse, the
// "tin whistle". Every voice is still tin, a spring or a box (audio.js's
// rule): the kick is a box being thumped, the clank a struck tin, the crash
// a tin lid.
//
// THREE LAYERS, gated on bar lines: L0 (nothing in reach) is kick, snare,
// eighth hats, bass and arpeggio; L1 (a toy in reach) adds the lead,
// sixteenth hats and the tin clank; L2 (the toy box, from the arena's wall)
// adds the bass doubled an octave up and a crash on each 4-bar downbeat of
// the loop. A layer is held at least two bars before it may change again
// (§8.6: "switches at most once every 2 bars"), and drops after one bar
// with nothing in reach.
//
// The melody is new, written for this game; written out here so anyone can
// check it is not a known tune. One token a sixteenth, '.' holds, '-'
// rests, one bar a line.
//
//   INTRO (bars 1-2, once): no lead. A box thumped, then wound: the tin
//   ratchet in quarters, then eighths, then sixteenths, into the kick.
//     1 Dm  (no lead)
//     2 A   (no lead)
//   A (bars 3-10), Dm G Dm C | Dm G F C: sketch B as Fahad heard it.
//     3 Dm  -  -  A5 .  A5 -  D6 .  -  C6 A5 -  F5 .  G5 .
//     4 G   B5 .  -  G5 -  D5 -  G5 B5 .  -  A5 .  G5 .  .
//     5 Dm  -  -  A5 .  A5 -  F6 .  -  E6 C6 -  D6 .  A5 .
//     6 C   C6 .  -  G5 -  E5 -  G5 C6 .  -  B5 .  A5 .  .
//     7 Dm  D6 .  D6 -  A5 .  D6 .  -  F6 .  E6 D6 .  C6 .
//     8 G   B5 .  B5 -  G5 .  B5 .  -  D6 .  C6 B5 .  A5 .
//     9 F   A5 .  A5 -  F5 .  A5 .  -  C6 .  B5 A5 .  G5 .
//    10 C   E6 .  -  C6 .  -  G5 .  -  E5 .  G5 .  -  -  -
//   A' (bars 11-18), Dm G Dm C | Bb F G C: the hook, answered higher, the
//   music box up an octave.
//    11 Dm  -  -  A5 .  A5 -  D6 .  -  C6 A5 -  F5 .  G5 .
//    12 G   B5 .  -  D6 -  G5 -  D6 B5 .  -  E6 .  D6 .  .
//    13 Dm  -  -  F6 .  F6 -  D6 .  -  A5 C6 -  D6 .  F6 .
//    14 C   E6 .  -  C6 -  G5 -  E6 G6 .  -  F6 .  E6 .  .
//    15 Bb  D6 .  D6 -  Bb5 . F5 .  -  Bb5 . C6 D6 .  F6 .
//    16 F   C6 .  C6 -  A5 .  F5 .  -  A5 .  C6 F6 .  E6 .
//    17 G   D6 .  D6 -  B5 .  G5 .  -  D6 .  G6 F6 .  D6 .
//    18 C   E6 .  -  G6 .  -  E6 .  -  C6 .  D6 .  E6 .  .
//   B (bars 19-26), in F, F C Dm Bb | F C Bb C: a lift, not a breakdown -
//   the lead in longer notes, the bass in straight eighths.
//    19 F   C6 .  .  .  A5 .  F6 .  .  .  G6 .  A6 .  F6 .
//    20 C   E6 .  .  .  G6 .  E6 .  .  .  C6 .  D6 .  .  .
//    21 Dm  F6 .  .  .  A6 .  F6 .  .  .  D6 .  E6 .  F6 .
//    22 Bb  D6 .  .  .  Bb5 . C6 .  .  .  D6 .  F6 .  .  .
//    23 F   C6 .  .  .  A6 .  G6 .  .  .  F6 .  C6 .  A5 .
//    24 C   G5 .  .  .  C6 .  E6 .  .  .  G6 .  E6 .  C6 .
//    25 Bb  Bb5 . .  .  D6 .  G6 .  .  .  F6 .  D6 .  C6 .
//    26 C   E6 .  .  .  G6 .  C6 .  .  .  E6 .  G6 .  .  .
//   TURNAROUND (bars 27-32), Dm C Bb C | Bb A: four on the floor and a
//   galloping bass; the lead climbs while the bass falls. Two bars of
//   arpeggios wound up from the bottom of the lead's range, then a figure
//   (a third down, a leap up, a step run to the top and back) twice, a
//   step higher the second time, then a climb to B-flat at the top of the
//   range, falling a half step into the A chord and back to bar 3. Round 4
//   rewrote it: round 3's was a pedal note on every other eighth with a
//   line above (A A D A F A E A), and Fahad heard a mild likeness to a
//   known tune in it (ex-r3's review B1). test-audio.js's [melody] keeps
//   that figure out of every bar.
//    27 Dm  D5 .  F5 -  A5 .  C6 D6 -  E6 .  C6 -  A5 D6 .
//    28 C   C5 .  E5 -  G5 .  C6 D6 -  E6 .  D6 -  G5 C6 .
//    29 Bb  D6 .  Bb5 - F6 .  D6 E6 -  F6 .  G6 -  F6 E6 .
//    30 C   E6 .  C6 -  G6 .  E6 F6 -  G6 .  A6 -  G6 F6 .
//    31 Bb  F6 .  D6 -  Bb6 . A6 G6 -  F6 .  G6 -  A6 Bb6 .
//    32 A   A6 .  E6 -  C#6 . D6 E6 -  G6 .  F6 -  E6 C#6 .
// None of it opens on a run up the scale from the tonic, nor on a leap of
// a fourth on the first downbeat (§5, "specifically avoid"). test-audio.js
// checks that the lead shares no run of five notes' intervals with the old
// tune or the jingle, nor a run of six with Bella Ciao, Greensleeves or
// Korobeiniki (ex-r1's review heard those in round 1's sketches; those bars
// were rewritten in round 2). The rest is ears.
//
// Sketch A (E minor) came out in round 3: Fahad picked B, and a switch
// that could only bring back the sketch he passed over had nothing left to
// choose. It is in git at ex-r2.
// THE VOICES OF LEVELS 2 TO 6 AND THE TANK (REVIEW-FABLE, improvement 6). Kept apart
// from Sfx, whose set test-audio.js pins by name to what game.js calls. A
// sound for each gun, one for each way a toy warns, and the dash.
const LevelSfx = {
  // a glass marble flicked off a thumb: a hard click with a ring to it
  marble() {
    const f = Audio2.vary(2350, 0.05);
    Audio2.tone(f, f * 0.94, 0.12, 'sine', 0.04);
    Audio2.tone(f * 1.51, f * 1.5, 0.06, 'sine', 0.022);
    Audio2.tone(900, 700, 0.03, 'triangle', 0.03);
    Audio2.tone(f * 1.12, f * 1.1, 0.07, 'sine', 0.026, 0.085);    // it clicks against the next one
  },
  // a bubble leaving a wire loop: a round rising blip, no edge on it
  bubble() {
    const f = Audio2.vary(330, 0.08);
    Audio2.tone(f * 1.7, f * 2.9, 0.06, 'sine', 0.05);
    Audio2.tone(f * 2.6, f * 4.6, 0.09, 'sine', 0.05, 0.075);      // and it closes behind itself
  },
  // a rubber band let go: a snap, then the twang falling away
  band() {
    const f = Audio2.vary(185, 0.05);
    Audio2.hiss(0.018, 0.07, 2600, 10000);
    Audio2.tone(f * 1.25, f, 0.2, 'sawtooth', 0.034, 0.008);
    Audio2.tone(f * 3.75, f * 3, 0.13, 'triangle', 0.022, 0.008);
  },
  // the spring dash: his key spinning, and the air he leaves behind
  dash() {
    Audio2.hiss(0.2, 0.075, 500, 3400);
    Audio2.tone(240, 900, 0.15, 'triangle', 0.03);
    Audio2.ratchet(7, 0.13, 3200, 0.022, 0.6);
  },
  // --- what a toy does just before it acts, by the way it behaves -------
  // paper and tin wings beating
  warnWings() { for (let i = 0; i < 6; i++) Audio2.hiss(0.028, 0.042, 1300 + i * 170, 5200, i * 0.055); Audio2.tone(780, 1240, 0.3, 'sine', 0.014); },
  // a key wound up tight: clicks climbing with a note under them
  warnAim() { Audio2.ratchet(5, 0.3, 1500, 0.035, 0.8); Audio2.tone(250, 500, 0.34, 'square', 0.016); },
  // a lid straining on its hinge
  warnLid() { Audio2.tone(118, 176, 0.36, 'sawtooth', 0.026); Audio2.tone(620, 880, 0.3, 'triangle', 0.018, 0.05); },
  // teeth and tin legs chattering on the spot
  warnRush() { for (let i = 0; i < 7; i++) Audio2.tin(i % 2 ? 1150 : 920, 0.03, 0.026, i * 0.05); },
  // a spring pressed flat
  warnSpring() { Audio2.tone(560, 190, 0.26, 'triangle', 0.05); Audio2.tone(1120, 380, 0.22, 'sine', 0.016); },
};

const Music = (() => {
  'use strict';
  const BPM = 152, STEP = 60 / BPM / 4, BAR = 16;
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 440 * Math.pow(2, (SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1) - 69) / 12); };
  const up = (n, k) => { const m = /^([A-G](?:#|b)?)(\d)$/.exec(n); return m[1] + (+m[2] + k); };

  // Each section's kit: the bass (R the root, O its octave, 5 the fifth),
  // the music box's octave, and the drums as one string a bar (x a hit,
  // o an open hat). `tin` is a clank in every layer (the intro's ratchet);
  // `tin1` only in L1 and up.
  const A = {
    bass: 'R-R-O-R-5-R-O-RR', arpUp: 0,
    kick: 'x.....x.x..x....', pickup: 14,
    snare: '....x.......x...', roll: '....x.......x.xx',
    hat0: 'x.xxx.x.x.x.x.xx', hat1: 'xxoxxxxxxxoxxxxx',
    tin1: '...x...x...x...x',
  };
  const KIT = {
    I1: Object.assign({}, A, { bass: 'R---------------', kick: 'x...............', pickup: -1, snare: '................', roll: '................',
                              hat0: '................', hat1: '................', tin: 'x...x...x...x...', tin1: '................' }),
    I2: Object.assign({}, A, { bass: 'R-R-R-R-RRRRRRRR', kick: 'x.......x.......', pickup: -1, snare: '............xxxx', roll: '............xxxx',
                              hat0: 'x.x.x.x.x.x.x.x.', hat1: 'x.x.x.x.xxxxxxxx', tin: 'x.x.x.x.xxxxxxxx', tin1: '................' }),
    A,
    A2: Object.assign({}, A, { arpUp: 1 }),
    B: Object.assign({}, A, { bass: 'R-R-R-R-O-R-5-R-', tin1: '..x...x...x...x.' }),
    T: Object.assign({}, A, { bass: 'R-RRO-OOR-RRO-OO', kick: 'x...x...x...x...', pickup: -1 }),
    T6: Object.assign({}, A, { bass: 'R-RRO-OOR-RRO-OO', kick: 'x...x...x...x...', pickup: -1, snare: '....x...x.x.xxxx', roll: '....x...x.x.xxxx' }),
  };
  // The 32 bars: section, chord (the bass's root and the arpeggio's notes),
  // and the lead.
  const SONG = [
    ['I1', 'D3', 'D F A', '- - - - - - - - - - - - - - - -'],
    ['I2', 'A2', 'A C# E', '- - - - - - - - - - - - - - - -'],
    ['A', 'D3', 'D F A', '- - A5 . A5 - D6 . - C6 A5 - F5 . G5 .'],
    ['A', 'G2', 'G B D', 'B5 . - G5 - D5 - G5 B5 . - A5 . G5 . .'],
    ['A', 'D3', 'D F A', '- - A5 . A5 - F6 . - E6 C6 - D6 . A5 .'],
    ['A', 'C3', 'C E G', 'C6 . - G5 - E5 - G5 C6 . - B5 . A5 . .'],
    ['A', 'D3', 'D F A', 'D6 . D6 - A5 . D6 . - F6 . E6 D6 . C6 .'],
    ['A', 'G2', 'G B D', 'B5 . B5 - G5 . B5 . - D6 . C6 B5 . A5 .'],
    ['A', 'F2', 'F A C', 'A5 . A5 - F5 . A5 . - C6 . B5 A5 . G5 .'],
    ['A', 'C3', 'C E G', 'E6 . - C6 . - G5 . - E5 . G5 . - - -'],
    ['A2', 'D3', 'D F A', '- - A5 . A5 - D6 . - C6 A5 - F5 . G5 .'],
    ['A2', 'G2', 'G B D', 'B5 . - D6 - G5 - D6 B5 . - E6 . D6 . .'],
    ['A2', 'D3', 'D F A', '- - F6 . F6 - D6 . - A5 C6 - D6 . F6 .'],
    ['A2', 'C3', 'C E G', 'E6 . - C6 - G5 - E6 G6 . - F6 . E6 . .'],
    ['A2', 'Bb2', 'Bb D F', 'D6 . D6 - Bb5 . F5 . - Bb5 . C6 D6 . F6 .'],
    ['A2', 'F2', 'F A C', 'C6 . C6 - A5 . F5 . - A5 . C6 F6 . E6 .'],
    ['A2', 'G2', 'G B D', 'D6 . D6 - B5 . G5 . - D6 . G6 F6 . D6 .'],
    ['A2', 'C3', 'C E G', 'E6 . - G6 . - E6 . - C6 . D6 . E6 . .'],
    ['B', 'F2', 'F A C', 'C6 . . . A5 . F6 . . . G6 . A6 . F6 .'],
    ['B', 'C3', 'C E G', 'E6 . . . G6 . E6 . . . C6 . D6 . . .'],
    ['B', 'D3', 'D F A', 'F6 . . . A6 . F6 . . . D6 . E6 . F6 .'],
    ['B', 'Bb2', 'Bb D F', 'D6 . . . Bb5 . C6 . . . D6 . F6 . . .'],
    ['B', 'F2', 'F A C', 'C6 . . . A6 . G6 . . . F6 . C6 . A5 .'],
    ['B', 'C3', 'C E G', 'G5 . . . C6 . E6 . . . G6 . E6 . C6 .'],
    ['B', 'Bb2', 'Bb D F', 'Bb5 . . . D6 . G6 . . . F6 . D6 . C6 .'],
    ['B', 'C3', 'C E G', 'E6 . . . G6 . C6 . . . E6 . G6 . . .'],
    ['T', 'D3', 'D F A', 'D5 . F5 - A5 . C6 D6 - E6 . C6 - A5 D6 .'],
    ['T', 'C3', 'C E G', 'C5 . E5 - G5 . C6 D6 - E6 . D6 - G5 C6 .'],
    ['T', 'Bb2', 'Bb D F', 'D6 . Bb5 - F6 . D6 E6 - F6 . G6 - F6 E6 .'],
    ['T', 'C3', 'C E G', 'E6 . C6 - G6 . E6 F6 - G6 . A6 - G6 F6 .'],
    ['T', 'Bb2', 'Bb D F', 'F6 . D6 - Bb6 . A6 G6 - F6 . G6 - A6 Bb6 .'],
    ['T6', 'A2', 'A C# E', 'A6 . E6 - C#6 . D6 E6 - G6 . F6 - E6 C#6 .'],
  ];
  const BARS = SONG.length, INTRO = 2 * BAR, LEN = BARS * BAR, LOOP = LEN - INTRO;
  const lead = [];
  SONG.forEach(([, , , l], b) => { const t = l.split(/\s+/); if (t.length !== BAR) throw new Error(`bar ${b + 1}: ${t.length} lead steps, not ${BAR}`); lead.push(...t); });
  // Where step i of the music falls in the song: the intro once, then the
  // loop of bars 3-32 for ever.
  const pos = i => i < LEN ? Math.max(0, i) : INTRO + ((i - INTRO) % LOOP);
  // The chord's notes for the arpeggio, in the sixth octave (or the fifth,
  // from F up), with the root an octave up as the fourth.
  const arpNotes = (chord, k) => { const ns = chord.split(' '); const o = (SEMI[ns[0][0]] >= SEMI.F ? 5 : 6) + k; return [ns[0] + o, ...ns.slice(1).map(n => n + (SEMI[n[0]] < SEMI[ns[0][0]] ? o + 1 : o)), ns[0] + (o + 1)]; };
  const ARP = [0, 2, 1, 3, 0, 2, 1, 3, 3, 1, 2, 0, 3, 1, 2, 1];

  // The notes of one step, as data: what the sequencer plays and what a
  // test can read without hearing it. `layer` 0, 1 or 2.
  function notes(i, layer = 1) {
    const p = pos(i), bar = p / BAR | 0, st = p % BAR, out = [];
    const [sec, root, chord] = SONG[bar], kit = KIT[sec];
    // The lead, in L1 and up: a note rings to the next note or rest.
    const m = lead[p];
    if (layer >= 1 && m !== '.' && m !== '-') {
      let k = 1; while (k < BAR && lead[pos(i + k)] === '.') k++;
      out.push({ part: 'lead', note: m, hz: hz(m), steps: k });
    }
    // The bass; in L2 doubled an octave up, the two in phase, so the root
    // steps back (dim) under its double.
    const b = kit.bass[st];
    if (b !== '-') {
      const f = b === 'O' ? hz(up(root, 1)) : b === '5' ? hz(root) * 1.5 : hz(root);
      out.push({ part: 'bass', note: root, hz: f, dim: layer >= 2 });
      if (layer >= 2) out.push({ part: 'bass8', note: up(root, 1), hz: f * 2 });
    }
    // The music box, in sixteenths.
    { const an = arpNotes(chord, kit.arpUp)[ARP[st]]; out.push({ part: 'arp', note: an, hz: hz(an) }); }
    // The drums. The loop's bars count from bar 3: a roll into every fourth.
    const q = bar - 2;
    if (kit.kick[st] === 'x' || (q >= 0 && q % 2 === 1 && st === kit.pickup)) out.push({ part: 'kick' });
    const sn = (q >= 0 && q % 4 === 3 ? kit.roll : kit.snare)[st];
    if (sn === 'x') out.push({ part: 'snare', v: kit.snare[st] === 'x' ? 1 : 2 });   // 2: a roll stroke, softer
    // In L2 the crash takes the hat's place on each 4-bar downbeat.
    const crash = layer >= 2 && q >= 0 && q % 4 === 0 && st === 0;
    const h = (layer >= 1 ? kit.hat1 : kit.hat0)[st];
    if (h !== '.' && !crash) out.push({ part: 'hat', open: h === 'o' });
    if ((kit.tin && kit.tin[st] === 'x') || (layer >= 1 && kit.tin1[st] === 'x')) out.push({ part: 'tin' });
    if (crash) out.push({ part: 'crash' });
    return out;
  }

  // THE LAYER, decided on each bar line from what the bar just gone held:
  // `near` is 0 (nothing), 1 or true (a toy in reach) or 2 (the toy box).
  // Up as soon as one is; down after a bar without; never two changes
  // inside two bars (`held`), so it cannot flicker. Round 3 made it a bar,
  // not two: with the 16 toys of round 2 the lift was on 74-77% of a
  // careful run, and §8.6 asks 40-70%; down after one bar it is 65-68%.
  function nextLayer(st, near) {
    const lv = near === true ? 1 : (+near || 0);
    const s = { layer: st.layer, held: st.held + 1, quiet: lv ? 0 : st.quiet + 1 };
    const want = lv ? lv : s.quiet >= 1 ? 0 : s.layer;
    if (want !== s.layer && s.held >= 2) { s.layer = want; s.held = 0; }
    return s;
  }

  // Levels, set against the effects through a phone's speaker in
  // test-audio.js ([music]): the shot on top with a margin, the footstep
  // over the music's median moment, and the music's RMS within 3 dB of the
  // old track's.
  // Round 3 took the lead, the drums, the tin and the bass down 4-4.5 dB
  // from the sketches' levels: across 32 bars the parts meet more often
  // (kick and snare in the turnaround, lead, bass and kick in the B
  // section, the crash in L2), and the music's loudest moment had come
  // 0.6 dB over the shot; [music] now asks 3 dB under it in every layer
  // (ex-r1's review N3). The arpeggio and the hats are as they were.
  const VOL = { lead: 0.0118, bass: 0.0082, bass8: 0.006, arp: 0.01, arpDur: 0.07, kick: 0.045, click: 0.0295, snare: 0.0152, body: 0.0148, hat: 0.014, open: 0.01, tin: 0.0082, crash: 0.0055 };

  let hushed = false;                    // round 11b: the carousel's finish, until a clear or a restart
  let on = false, timer = null, next = 0, step = 0, lay = { layer: 0, held: 2, quiet: 2 }, near = 0;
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
        A.note(n.hz, STEP * 0.9, { wave: 'square', vol: VOL.bass * (n.dim ? 0.6 : 1), delay: d, dest, lp: 1200, q: 4, hold: 0.3 });
        break;
      case 'bass8':                                      // L2: the same, an octave up
        A.note(n.hz, STEP * 0.9, { wave: 'square', vol: VOL.bass8, delay: d, dest, lp: 2400, q: 4, hold: 0.3 });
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
      case 'crash':                                      // L2: a tin lid struck, ringing out
        A.hiss(0.5, VOL.crash, 3500, 11000, d, dest);
        A.tin(A.vary(1600), 0.3, VOL.crash * 0.6, d, dest);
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
      if (step % BAR === 0) { lay = nextLayer(lay, near); near = 0; }
      for (const n of notes(step, lay.layer)) play(n, next);
      next += STEP; step++;
    }
  }
  return {
    BPM, STEP, BAR, BARS, LEN, LOOP, INTRO, SONG, KIT, VOL, lead, pos, notes, nextLayer, hz,
    get playing() { return on; },
    get layer() { return lay.layer; },
    // Called by the game each frame a toy is in reach (1), or he is in the
    // toy box's arena (2); read on the next bar line.
    near(level = 1) { near = Math.max(near, level); },
    start() {
      const A = Audio2;
      if (on || hushed || !A.ctx) return;
      on = true; next = A.ctx.currentTime + 0.06; step = 0; lay = { layer: 0, held: 2, quiet: 2 }; near = 0;
      schedule(); timer = setInterval(schedule, 25);
    },
    stop() { on = false; if (timer) clearInterval(timer); timer = null; },
    // THE CUT-OUT (round 11b): the carousel's seventh hit stops the music,
    // and nothing starts it again - not a pause and back, not the music
    // button - until the level is cleared or begun again (`unhush`, from
    // reset()). Audio2.cut() silences what was already booked.
    hush() { hushed = true; this.stop(); Audio2.cut(); },
    unhush() { hushed = false; },
    get hushed() { return hushed; },
    // Book `steps` from `o.from` (default 0) at once - for an offline render
    // in the tests, where there is no timer to drive it. `only` keeps one
    // part (a name or a list); `o.layer` (default 1).
    bookAhead(steps, only = null, o = {}) {
      const A = Audio2, layer = o.layer == null ? 1 : o.layer, from = o.from || 0;
      const want = only == null ? null : [].concat(only);
      let t = A.ctx.currentTime + 0.01;
      for (let k = 0; k < steps; k++) { for (const n of notes(from + k, layer)) if (!want || want.includes(n.part)) play(n, t); t += STEP; }
    },
  };
})();
