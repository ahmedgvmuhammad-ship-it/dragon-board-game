// Lightweight Web Audio API synthesizer for fantasy board game sound effects.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureCtx() {
    if (this.muted) return null;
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

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration, type = 'sine', volume = 0.14, delay = 0, slideTo = null) {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playDiceRoll() {
    for (let i = 0; i < 6; i++) {
      this.playTone(180 + Math.random() * 240, 0.05, 'triangle', 0.09, i * 0.065);
    }
  }

  playStep() {
    this.playTone(340, 0.075, 'sine', 0.09, 0, 480);
  }

  playGreenBoost() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.playTone(n, 0.16, 'triangle', 0.13, i * 0.07));
  }

  playDragonRoar() {
    // Low growl + fire whoosh
    this.playTone(130, 0.45, 'sawtooth', 0.14, 0, 58);
    this.playTone(95, 0.5, 'square', 0.08, 0.05, 45);
  }

  playExtraTurn() {
    const notes = [659.25, 880, 1174.66, 1318.51];
    notes.forEach((n, i) => this.playTone(n, 0.18, 'sine', 0.12, i * 0.06));
  }

  playSkipTurn() {
    this.playTone(220, 0.22, 'sawtooth', 0.1, 0, 110);
    this.playTone(146.8, 0.3, 'triangle', 0.12, 0.12, 85);
  }

  playVictory() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const times = [0, 0.12, 0.24, 0.36, 0.54, 0.68];
    const durs = [0.14, 0.14, 0.14, 0.18, 0.14, 0.45];
    fanfare.forEach((f, i) => this.playTone(f, durs[i], 'triangle', 0.16, times[i]));
  }
}

export const sound = new SoundEngine();
