/**
 * audio.js — âm thanh tổng hợp kiểu hộp nhạc cute & pháo hoa bằng WebAudio.
 */

const PENTATONIC_PHRASES = [
  [523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0, 523.25],
  [783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 659.25],
  [587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 523.25, 587.33],
];

const LULLABY_SCALE = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

export class AudioKit {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.space = null;
    this.noiseBuffer = null;
    this.enabled = false;
    this.mode = 'pentatonic';
    this.ambientTimer = 0;
    this.phraseIndex = 0;
    this.stepIndex = 0;
    this.lastPop = 0;
    this.lastSpark = 0;
  }

  async toggle() {
    if (!this.ctx) this.#build();
    if (this.ctx.state === 'suspended') await this.ctx.resume();

    this.enabled = !this.enabled;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(this.enabled ? 0.36 : 0, now, 0.09);

    if (this.enabled) this.#startAmbient();
    else this.#stopAmbient();

    return this.enabled;
  }

  async setMode(mode) {
    if (!['pentatonic', 'lullaby', 'sfx'].includes(mode)) return this.mode;
    this.mode = mode;

    if (!this.enabled) {
      await this.toggle();
    } else {
      this.#startAmbient();
    }
    return this.mode;
  }

  #build() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new Ctx();

    this.master = this.ctx.createGain();
    this.master.gain.value = 0;

    const delay = this.ctx.createDelay(1);
    delay.delayTime.value = 0.3;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.24;
    const wet = this.ctx.createGain();
    wet.gain.value = 0.22;

    this.master.connect(this.ctx.destination);
    this.master.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wet);
    wet.connect(this.ctx.destination);
    this.space = delay;
  }

  #ensureNoiseBuffer() {
    if (this.noiseBuffer || !this.ctx) return;
    const length = Math.floor(this.ctx.sampleRate * 0.7);
    this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  }

  #note(freq, duration, gain = 0.06, type = 'triangle', when = 0.01) {
    if (!this.ctx || !this.enabled) return;
    const start = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gain, start + 0.016);
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(env).connect(this.master);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  #pluck(freq, duration = 1.4, gain = 0.055, when = 0.01) {
    this.#note(freq, duration, gain, 'triangle', when);
    this.#note(freq * 2, duration * 0.45, gain * 0.3, 'sine', when);
  }

  #startAmbient() {
    this.#stopAmbient();
    if (!this.enabled || this.mode === 'sfx') return;

    const interval = this.mode === 'pentatonic' ? 540 : 880;
    this.ambientTimer = window.setInterval(() => {
      if (!this.enabled || document.hidden) return;

      if (this.mode === 'pentatonic') {
        const phrase = PENTATONIC_PHRASES[this.phraseIndex % PENTATONIC_PHRASES.length];
        const freq = phrase[this.stepIndex];
        if (Math.random() < 0.86) {
          this.#pluck(freq, 1.35, 0.048);
        }
        if (this.stepIndex === 0) {
          this.#note(130.81, 3.2, 0.028, 'sine');
        } else if (this.stepIndex === 4) {
          this.#note(196.0, 2.2, 0.022, 'sine');
        }
        this.stepIndex++;
        if (this.stepIndex >= phrase.length) {
          this.stepIndex = 0;
          this.phraseIndex = Math.floor(Math.random() * PENTATONIC_PHRASES.length);
        }
      } else {
        if (Math.random() < 0.72) {
          const octave = Math.random() < 0.25 ? 0.5 : 1;
          const freq = LULLABY_SCALE[Math.floor(Math.random() * LULLABY_SCALE.length)] * octave;
          this.#note(freq, 2.0, 0.042, 'sine');
        }
        if (Math.random() < 0.16) {
          this.#note(130.81, 3.0, 0.026, 'sine');
        }
      }
    }, interval);
  }

  #stopAmbient() {
    if (this.ambientTimer) {
      window.clearInterval(this.ambientTimer);
      this.ambientTimer = 0;
    }
  }

  /** Âm thanh "boop!" siêu dễ thương khi chạm vào bé chibi. */
  boop() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(1040, now + 0.11);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.11, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(env).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.2);

    this.#note(1318.5, 0.35, 0.04, 'sine', 0.08);
  }

  chime() {
    this.#note(659.25, 0.9, 0.07, 'triangle', 0);
    this.#note(880.0, 1.1, 0.05, 'sine', 0.09);
    this.#note(1318.5, 0.8, 0.03, 'sine', 0.18);
  }

  sparkle() {
    if (!this.ctx || !this.enabled) return;
    const notes = [783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((f, i) => this.#note(f, 0.65, 0.042, 'sine', i * 0.06));
  }

  celebrate() {
    if (!this.ctx || !this.enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => this.#pluck(f, 1.25, 0.052, i * 0.075));
  }

  shake() {
    if (!this.ctx || !this.enabled) return;
    this.#ensureNoiseBuffer();
    const now = this.ctx.currentTime;

    for (let i = 0; i < 4; i++) {
      const start = now + i * 0.095;
      const source = this.ctx.createBufferSource();
      source.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400 + i * 220, start);
      filter.Q.value = 3.2;

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.16, start);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.07);

      source.connect(filter).connect(env).connect(this.master);
      source.start(start);
      source.stop(start + 0.08);
    }
  }

  spark() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    if (now - this.lastSpark < 0.07) return;
    this.lastSpark = now;
    this.#note(1400 + Math.random() * 900, 0.14, 0.015, 'sine', 0);
  }

  pop() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    if (now - this.lastPop < 0.08) return;
    this.lastPop = now;

    this.#ensureNoiseBuffer();

    const source = this.ctx.createBufferSource();
    source.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2100, now);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.36);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.35, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);

    source.connect(filter).connect(env).connect(this.master);
    source.start(now);
    source.stop(now + 0.48);
  }

  dispose() {
    this.#stopAmbient();
    if (this.ctx) this.ctx.close();
    this.ctx = null;
  }
}
