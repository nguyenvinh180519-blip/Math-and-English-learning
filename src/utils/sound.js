/**
 * 8-bit / Arcade Sound Effects Synthesizer using Web Audio API.
 * Requires zero external audio files.
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  setEnabled(val) {
    this.enabled = Boolean(val);
  }

  getContext() {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration, type = 'square', startOffset = 0, volume = 0.12, slideTo = null) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(620, 0.045, 'triangle', 0, 0.06, 820);
  }

  playHit(combo = 1) {
    const base = 340 + Math.min(combo, 6) * 45;
    this.playTone(base, 0.08, 'square', 0, 0.11, base * 1.6);
    this.playTone(base * 1.5, 0.11, 'square', 0.06, 0.1, base * 2.1);
  }

  playCrit(combo = 2) {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const pitchBoost = 1 + Math.min(combo - 2, 4) * 0.06;
    notes.forEach((n, idx) => {
      this.playTone(n * pitchBoost, 0.09, 'sawtooth', idx * 0.045, 0.12);
    });
  }

  playDamage() {
    this.playTone(220, 0.14, 'sawtooth', 0, 0.14, 95);
    this.playTone(140, 0.2, 'square', 0.1, 0.13, 55);
  }

  playVictory() {
    const melody = [
      { f: 523.25, d: 0.1, t: 0 },
      { f: 659.25, d: 0.1, t: 0.11 },
      { f: 783.99, d: 0.1, t: 0.22 },
      { f: 1046.5, d: 0.26, t: 0.33 },
      { f: 783.99, d: 0.1, t: 0.6 },
      { f: 1046.5, d: 0.35, t: 0.72 },
    ];
    melody.forEach((m) => this.playTone(m.f, m.d, 'square', m.t, 0.11));
  }

  playDefeat() {
    const notes = [
      { f: 392.0, d: 0.16, t: 0 },
      { f: 369.99, d: 0.16, t: 0.18 },
      { f: 349.23, d: 0.16, t: 0.36 },
      { f: 261.63, d: 0.42, t: 0.54 },
    ];
    notes.forEach((m) => this.playTone(m.f, m.d, 'sawtooth', m.t, 0.1));
  }
}

export const soundEngine = new SoundEngine();
