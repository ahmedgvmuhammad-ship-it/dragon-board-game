// Web Audio API synthesizer: calm medieval background music, wooden pawn knocks,
// flight whoosh, and subtle unique sounds for all 10 fantasy creatures.

const AUDIO_PREFS_KEY = 'dragon_audio_levels_v1';
const MUSIC_GAINS = [0, 0.08, 0.16, 0.25, 0.36, 0.48];
const SFX_GAINS = [0, 0.24, 0.45, 0.7, 0.88, 1.0];
const ALLOWED_SPEEDS = [1, 1.25, 1.5, 2, 2.5, 3];

class SoundEngine {
  constructor() {
    this.ctx = null;
    const saved = this.loadPrefs();
    this.musicLevel = saved.musicLevel;
    this.sfxLevel = saved.sfxLevel;
    this.musicSpeed = saved.musicSpeed;
    this.lastMusicLevel = this.musicLevel > 0 ? this.musicLevel : 3;
    this.lastSfxLevel = this.sfxLevel > 0 ? this.sfxLevel : 3;
    this.sfxMuted = this.sfxLevel === 0;
    this.musicEnabled = this.musicLevel > 0;
    this.musicGain = null;
    this.sfxGain = null;
    this.musicTimer = null;
    this.melodyStep = 0;
    this.userInteracted = false;
  }

  loadPrefs() {
    try {
      const raw = localStorage.getItem(AUDIO_PREFS_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        const speed = ALLOWED_SPEEDS.includes(Number(p.musicSpeed)) ? Number(p.musicSpeed) : 1;
        return {
          musicLevel: Math.max(0, Math.min(5, Number(p.musicLevel ?? 3))),
          sfxLevel: Math.max(0, Math.min(5, Number(p.sfxLevel ?? 3))),
          musicSpeed: speed,
        };
      }
    } catch {}
    return { musicLevel: 3, sfxLevel: 3, musicSpeed: 1 };
  }

  savePrefs() {
    try {
      localStorage.setItem(
        AUDIO_PREFS_KEY,
        JSON.stringify({
          musicLevel: this.musicLevel,
          sfxLevel: this.sfxLevel,
          musicSpeed: this.musicSpeed,
        })
      );
    } catch {}
  }

  ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = MUSIC_GAINS[this.musicLevel] || 0;
      this.musicGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = SFX_GAINS[this.sfxLevel] || 0;
      this.sfxGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlockFromGesture() {
    this.userInteracted = true;
    const ctx = this.ensureCtx();
    if (ctx && this.musicEnabled && !this.musicTimer) {
      this.startMusicLoop();
    }
  }

  setMusicLevel(level) {
    const next = Math.max(0, Math.min(5, Number(level) || 0));
    this.musicLevel = next;
    if (next > 0) this.lastMusicLevel = next;
    this.musicEnabled = next > 0;
    this.savePrefs();

    const ctx = this.ensureCtx();
    if (this.musicGain && ctx) {
      this.musicGain.gain.setTargetAtTime(MUSIC_GAINS[next], ctx.currentTime, 0.08);
    }
    if (this.musicEnabled) {
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
    return this.musicLevel;
  }

  setSfxLevel(level) {
    const next = Math.max(0, Math.min(5, Number(level) || 0));
    this.sfxLevel = next;
    if (next > 0) this.lastSfxLevel = next;
    this.sfxMuted = next === 0;
    this.savePrefs();

    const ctx = this.ensureCtx();
    if (this.sfxGain && ctx) {
      this.sfxGain.gain.setTargetAtTime(SFX_GAINS[next], ctx.currentTime, 0.04);
    }
    return this.sfxLevel;
  }

  setMusicSpeed(speed) {
    const val = Number(speed);
    this.musicSpeed = ALLOWED_SPEEDS.includes(val) ? val : 1;
    this.savePrefs();
    if (this.musicTimer) {
      this.stopMusicLoop();
      this.startMusicLoop();
    }
    return this.musicSpeed;
  }

  toggleMute() {
    const target = this.sfxLevel > 0 ? 0 : this.lastSfxLevel || 3;
    this.setSfxLevel(target);
    return this.sfxMuted;
  }

  toggleMusic() {
    const target = this.musicLevel > 0 ? 0 : this.lastMusicLevel || 3;
    this.setMusicLevel(target);
    return this.musicEnabled;
  }

  // ==================== MEDIEVAL CALM AMBIENT MUSIC ====================

  startMusicLoop() {
    if (this.musicTimer || !this.musicEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;

    // Gentle D-Dorian medieval lute & drone progression scaled by musicSpeed (1x..3x)
    const speed = this.musicSpeed || 1;
    const beatMs = Math.max(220, Math.round(880 / speed));
    const noteDur = Math.max(0.24, 0.78 / Math.sqrt(speed));
    const padDur = Math.max(0.5, 1.65 / Math.sqrt(speed));
    // Notes in Hz: D4=293.66, E4=329.63, F4=349.23, G4=392.00, A4=440.00, B4=493.88, C5=523.25, D5=587.33
    const melody = [
      293.66, 440.0, 392.0, 349.23,
      329.63, 392.0, 349.23, 293.66,
      261.63, 349.23, 392.0, 440.0,
      392.0, 349.23, 329.63, 293.66,
    ];
    // Bass drone roots (D3, C3, Bb2, A2)
    const basses = [146.83, 146.83, 130.81, 130.81, 116.54, 116.54, 110.0, 146.83];

    const playBeat = () => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const step = this.melodyStep % melody.length;
      const freq = melody[step];

      // Soft plucked medieval lute note
      this.playLuteNote(freq, noteDur, 0.09);

      // Soft warm fifth/drone on every 2nd beat
      if (step % 2 === 0) {
        const bassFreq = basses[Math.floor(step / 2) % basses.length];
        this.playDronePad(bassFreq, padDur, 0.055);
      }

      this.melodyStep += 1;
    };

    playBeat();
    this.musicTimer = setInterval(playBeat, beatMs);
  }

  stopMusicLoop() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playLuteNote(freq, duration, volume) {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  playDronePad(freq, duration, volume) {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  // ==================== LOW-LEVEL SFX HELPERS ====================

  playTone(freq, duration, type = 'sine', volume = 0.07, delay = 0, slideTo = null, cutoff = 2400) {
    const ctx = this.ensureCtx();
    if (!ctx || this.sfxMuted || !this.sfxGain) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  playNoiseBurst(duration, volume = 0.05, delay = 0, filterType = 'bandpass', freq = 800, slideFreq = null) {
    const ctx = this.ensureCtx();
    if (!ctx || this.sfxMuted || !this.sfxGain) return;

    const now = ctx.currentTime + delay;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, now);
    if (slideFreq) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(80, slideFreq), now + duration);
    }
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  // ==================== GAMEPLAY SOUNDS ====================

  playDiceRoll() {
    for (let i = 0; i < 5; i++) {
      this.playNoiseBurst(0.035, 0.055, i * 0.065, 'bandpass', 620 + Math.random() * 240);
      this.playTone(170 + Math.random() * 90, 0.035, 'triangle', 0.04, i * 0.065, 110, 900);
    }
  }

  // Gentle wooden pawn knock while stepping; stops cleanly when pawn stops
  playStep() {
    const pitch = 235 + (Math.random() * 24 - 12);
    this.playTone(pitch, 0.048, 'triangle', 0.055, 0, pitch * 0.52, 720);
    this.playNoiseBurst(0.022, 0.035, 0, 'bandpass', 950);
  }

  // Smooth air whoosh when flying along a green/red jump arrow
  playFlight(isForward = true) {
    if (isForward) {
      this.playNoiseBurst(0.42, 0.055, 0, 'bandpass', 380, 1250);
      this.playTone(320, 0.36, 'sine', 0.045, 0.02, 660, 1400);
    } else {
      this.playNoiseBurst(0.45, 0.06, 0, 'bandpass', 1100, 260);
      this.playTone(420, 0.4, 'triangle', 0.045, 0.02, 165, 1100);
    }
  }

  // Subtle distinct sound for each of the 10 special-tile creatures
  playCreatureSound(creatureId) {
    switch (creatureId) {
      case 'dragon':
        // Deep warm dragon growl + subtle flame whoosh
        this.playTone(115, 0.58, 'sawtooth', 0.075, 0, 58, 420);
        this.playTone(82, 0.65, 'triangle', 0.06, 0.06, 48, 320);
        this.playNoiseBurst(0.42, 0.048, 0.12, 'lowpass', 700, 240);
        break;
      case 'wyvern':
        // Frost breath shimmer + crisp hiss
        this.playNoiseBurst(0.46, 0.05, 0, 'highpass', 1800, 3200);
        this.playTone(740, 0.22, 'sine', 0.04, 0.04, 520, 2200);
        this.playTone(587, 0.28, 'triangle', 0.04, 0.16, 415, 1800);
        break;
      case 'hydra':
        // Triple staggered serpent hiss/snarl
        for (let i = 0; i < 3; i++) {
          this.playTone(155 - i * 18, 0.2, 'sawtooth', 0.045, i * 0.13, 92, 560);
          this.playNoiseBurst(0.14, 0.032, i * 0.13, 'bandpass', 1600);
        }
        break;
      case 'griffin':
        // Bright noble eagle cry
        this.playTone(780, 0.18, 'triangle', 0.055, 0, 1080, 2600);
        this.playTone(1040, 0.26, 'sine', 0.045, 0.14, 720, 2400);
        break;
      case 'unicorn':
        // Crystalline harp arpeggio
        [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
          this.playTone(n, 0.24, 'sine', 0.045, i * 0.065, null, 2800);
        });
        break;
      case 'elf':
        // Woodland flute & chime
        this.playTone(587.33, 0.24, 'sine', 0.048, 0, 659.25, 1800);
        this.playTone(880, 0.34, 'sine', 0.042, 0.16, null, 2000);
        break;
      case 'phoenix':
        // Warm rising firebird chord
        this.playNoiseBurst(0.28, 0.04, 0, 'bandpass', 900, 1800);
        [440, 554.37, 659.25, 880].forEach((n, i) => {
          this.playTone(n, 0.26, 'triangle', 0.042, i * 0.05, null, 2200);
        });
        break;
      case 'fairy':
        // Time Fairy 2x hourglass sparkle
        [659.25, 880, 1174.66, 1318.51].forEach((n, i) => {
          this.playTone(n, 0.18, 'sine', 0.05, i * 0.065, null, 3000);
        });
        break;
      case 'spider':
        // Quick web plucks
        [340, 290, 250, 210].forEach((n, i) => {
          this.playTone(n, 0.08, 'triangle', 0.045, i * 0.07, n * 0.85, 1200);
        });
        break;
      case 'gargoyle':
        // Heavy stone rumble
        this.playTone(130, 0.32, 'triangle', 0.07, 0, 65, 380);
        this.playNoiseBurst(0.22, 0.045, 0.05, 'lowpass', 360);
        break;
      default:
        this.playTone(440, 0.18, 'sine', 0.045, 0);
        break;
    }
  }

  // Legacy wrappers preserved for compatibility
  playGreenBoost() {
    this.playCreatureSound('unicorn');
  }

  playDragonRoar() {
    this.playCreatureSound('dragon');
  }

  playExtraTurn() {
    this.playCreatureSound('fairy');
  }

  playSkipTurn() {
    this.playCreatureSound('gargoyle');
  }

  playVictory() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const times = [0, 0.12, 0.24, 0.36, 0.54, 0.68];
    const durs = [0.14, 0.14, 0.14, 0.18, 0.14, 0.45];
    fanfare.forEach((f, i) => this.playTone(f, durs[i], 'triangle', 0.09, times[i]));
  }
}

export const sound = new SoundEngine();
