// Synthesized sound: every effect is a few WebAudio oscillators, so the
// game ships no audio files. The context is created lazily on the first
// user gesture, as browsers require; screenshot scenes never touch it.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    this.ctx = new AudioCtor();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
    return true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.5, this.ctx.currentTime, 0.03);
    }
  }

  tone(freq, { type = 'sine', at = 0, dur = 0.25, gain = 0.2, slideTo = null } = {}) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noiseBurst({ at = 0, dur = 0.18, gain = 0.12, freq = 900 } = {}) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + at;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const env = this.ctx.createGain();
    env.gain.value = gain;
    source.connect(filter).connect(env).connect(this.master);
    source.start(t0);
  }

  // A bright two-note chime; pitch climbs with the combo streak.
  playFound(combo = 1) {
    if (!this.ensureContext()) return;
    const base = 659.25 * Math.pow(2, Math.min(combo - 1, 6) / 12);
    this.tone(base, { type: 'sine', dur: 0.32, gain: 0.22 });
    this.tone(base * 1.5, { type: 'sine', at: 0.07, dur: 0.4, gain: 0.2 });
    this.tone(base * 2, { type: 'triangle', at: 0.14, dur: 0.36, gain: 0.12 });
    this.noiseBurst({ dur: 0.12, gain: 0.05, freq: 5200 });
  }

  playMiss() {
    if (!this.ensureContext()) return;
    this.tone(196, { type: 'triangle', dur: 0.28, gain: 0.22, slideTo: 130 });
    this.noiseBurst({ dur: 0.16, gain: 0.1, freq: 420 });
  }

  playHint() {
    if (!this.ensureContext()) return;
    for (let i = 0; i < 3; i++) {
      this.tone(880 * Math.pow(2, i / 6), { type: 'sine', at: i * 0.09, dur: 0.3, gain: 0.13 });
    }
  }

  playClick() {
    if (!this.ensureContext()) return;
    this.tone(740, { type: 'triangle', dur: 0.09, gain: 0.1 });
  }

  playTick() {
    if (!this.ensureContext()) return;
    this.tone(1180, { type: 'square', dur: 0.05, gain: 0.045 });
  }

  playFanfare(big = false) {
    if (!this.ensureContext()) return;
    const notes = big
      ? [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5]
      : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.tone(freq, { type: 'triangle', at: i * 0.13, dur: 0.5, gain: 0.2 });
      this.tone(freq / 2, { type: 'sine', at: i * 0.13, dur: 0.5, gain: 0.1 });
    });
    this.noiseBurst({ at: notes.length * 0.13, dur: 0.5, gain: 0.06, freq: 6400 });
  }

  playGameOver() {
    if (!this.ensureContext()) return;
    [392, 370, 349.23, 311.13].forEach((freq, i) => {
      this.tone(freq, { type: 'triangle', at: i * 0.22, dur: 0.44, gain: 0.18 });
    });
  }

  // Gentle music-box loop: a slow pentatonic wander over a soft pad root.
  startMusic() {
    if (!this.ensureContext() || this.musicTimer) return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 783.99, 659.25, 587.33];
    const roots = [261.63, 220, 174.61, 196];
    const step = () => {
      if (this.muted) return;
      const i = this.musicStep++;
      if (i % 8 === 0) {
        this.tone(roots[(i / 8) % roots.length], { type: 'sine', dur: 3.4, gain: 0.07 });
      }
      if (i % 2 === 0 || Math.random() < 0.4) {
        this.tone(scale[i % scale.length], { type: 'sine', dur: 1.1, gain: 0.055 });
      }
    };
    step();
    this.musicTimer = setInterval(step, 620);
  }

  stopMusic() {
    if (this.musicTimer) clearInterval(this.musicTimer);
    this.musicTimer = null;
  }
}
