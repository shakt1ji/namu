import { birthdayConfig } from '../config/birthdayConfig';

type SoundListener = (muted: boolean, started: boolean) => void;

/**
 * Rich, multi-minute romantic 6/8 waltz progression inspired by the warm vintage
 * sway of "I Think They Call This Love", paired with the real chorus clip at key
 * milestone moments (or a full-length MP3 if provided in birthdayConfig.music.fullSongUrl).
 */
interface WaltzBar {
  bass: number;
  chord: number[];
  melody: (number | null)[]; // 6 eighth-note slots in 6/8 waltz time
}

// Key of G Major / E minor romantic vintage waltz — 16 distinct evolving bars (~52s per full cycle,
// alternating variations across 3 minutes so it never sounds repetitive!)
const WALTZ_PROGRESSION: WaltzBar[] = [
  // Section A — Tender opening
  { bass: 196.0, chord: [293.66, 392.0, 493.88], melody: [587.33, null, 659.25, 739.99, null, 659.25] }, // Gmaj7
  { bass: 196.0, chord: [293.66, 392.0, 493.88], melody: [587.33, null, null, 493.88, null, 587.33] }, // Gmaj7
  { bass: 246.94, chord: [311.13, 392.0, 493.88], melody: [659.25, null, 587.33, 493.88, null, 440.0] }, // B7 / Em color
  { bass: 164.81, chord: [246.94, 329.63, 392.0], melody: [493.88, null, null, 392.0, null, 493.88] }, // Em7
  { bass: 130.81, chord: [261.63, 329.63, 392.0], melody: [523.25, null, 587.33, 659.25, null, 587.33] }, // Cmaj7
  { bass: 130.81, chord: [261.63, 311.13, 392.0], melody: [523.25, null, null, 493.88, null, 440.0] }, // Cm6 (vintage heartache)
  { bass: 146.83, chord: [220.0, 293.66, 369.99], melody: [440.0, null, 493.88, 587.33, null, 523.25] }, // D9
  { bass: 146.83, chord: [220.0, 293.66, 369.99], melody: [493.88, null, null, 440.0, null, 392.0] }, // D7

  // Section B — Rising dreamy bridge
  { bass: 196.0, chord: [293.66, 392.0, 493.88], melody: [783.99, null, 739.99, 659.25, null, 587.33] }, // Gmaj7 high
  { bass: 246.94, chord: [311.13, 369.99, 493.88], melody: [622.25, null, 659.25, 739.99, null, 659.25] }, // B7
  { bass: 130.81, chord: [261.63, 329.63, 493.88], melody: [659.25, null, null, 587.33, null, 523.25] }, // Cmaj7
  { bass: 130.81, chord: [261.63, 311.13, 440.0], melody: [587.33, null, 523.25, 493.88, null, 440.0] }, // Cm6
  { bass: 164.81, chord: [246.94, 329.63, 392.0], melody: [493.88, null, 587.33, 659.25, null, 783.99] }, // Em9
  { bass: 220.0, chord: [261.63, 329.63, 392.0], melody: [659.25, null, 587.33, 523.25, null, 493.88] }, // Am7
  { bass: 146.83, chord: [220.0, 261.63, 369.99], melody: [440.0, null, 523.25, 587.33, null, 659.25] }, // D7sus4
  { bass: 196.0, chord: [293.66, 392.0, 493.88], melody: [587.33, null, null, 392.0, null, null] }, // Gmaj7 resolve
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private fullTrackAudio: HTMLAudioElement | null = null;
  private chorusClipAudio: HTMLAudioElement | null = null;
  private muted = false;
  private started = false;
  private listeners = new Set<SoundListener>();
  private scoreTimer: number | null = null;
  private scoreStep = 0;
  private cycleCount = 0;
  private chorusActive = false;
  private letterMode = false;
  private ducked = false;
  private flightActive = false;
  private flightPhase: string = 'takeoff';
  private windNode: AudioBufferSourceNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private vrindavanTimer: number | null = null;
  private vrindavanStep = 0;
  private lastClickChimeAt = 0;
  private lastScratchSoundAt = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public subscribe(listener: SoundListener): () => void {
    this.listeners.add(listener);
    listener(this.muted, this.started);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.muted, this.started));
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private volumeFadeId: number | null = null;

  private ensureFullTrack(): HTMLAudioElement | null {
    if (!birthdayConfig.music.fullSongUrl || typeof Audio === 'undefined') return null;
    if (!this.fullTrackAudio) {
      const audio = new Audio(birthdayConfig.music.fullSongUrl);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = birthdayConfig.music.volume;
      this.fullTrackAudio = audio;
    }
    return this.fullTrackAudio;
  }

  private getTargetTrackVolume(): number {
    const base = birthdayConfig.music.volume;
    if (this.ducked) return base * 0.22;
    if (this.letterMode) return base * 0.58;
    if (this.flightActive) return base * 0.74;
    return base;
  }

  private fadeTrackVolume(target: number, durationMs = 500) {
    const audio = this.fullTrackAudio;
    if (!audio || typeof window === 'undefined') return;
    if (this.volumeFadeId !== null) {
      window.cancelAnimationFrame(this.volumeFadeId);
      this.volumeFadeId = null;
    }
    const startVol = audio.volume;
    const clampedTarget = Math.max(0, Math.min(1, target));
    const startTime = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / Math.max(1, durationMs));
      audio.volume = startVol + (clampedTarget - startVol) * t;
      if (t < 1) {
        this.volumeFadeId = window.requestAnimationFrame(step);
      } else {
        this.volumeFadeId = null;
      }
    };
    this.volumeFadeId = window.requestAnimationFrame(step);
  }

  /**
   * Attempts to begin continuous playback immediately on page load.
   * If browser autoplay policy blocks unmuted playback, returns false silently
   * so the very first tap/click anywhere starts the song cleanly.
   */
  public tryAutoplayOnLoad(): void {
    if (this.muted || this.started) return;
    const audio = this.ensureFullTrack();
    if (!audio) return;
    audio.volume = this.getTargetTrackVolume();
    audio
      .play()
      .then(() => {
        this.started = true;
        this.notify();
      })
      .catch(() => {
        // Browser requires a user gesture first; window gesture listener will trigger startExperienceAudio()
      });
  }

  public startExperienceAudio(): void {
    this.ensureContext();
    if (!this.started) {
      this.started = true;
    }

    if (this.muted) {
      this.notify();
      return;
    }

    const audio = this.ensureFullTrack();
    if (audio) {
      audio.volume = this.getTargetTrackVolume();
      if (audio.paused) {
        audio.play().catch(() => {
          this.startRomanticScore();
        });
      }
      this.notify();
      return;
    }

    // Fallback when no fullSongUrl is configured
    this.startRomanticScore();
    this.playChorusHighlightOnce();
    this.notify();
  }

  /**
   * Plays the real "I Think They Call This Love" clip once (non-looping) at major
   * emotional peaks while the long romantic instrumental bed softly ducks beneath it,
   * then seamlessly swells the long arrangement back in.
   */
  public playChorusHighlightOnce(): void {
    if (this.muted || birthdayConfig.music.fullSongUrl) return;
    if (!birthdayConfig.music.audioUrl || typeof Audio === 'undefined') return;
    if (this.chorusActive) return;

    if (!this.chorusClipAudio) {
      const audio = new Audio(birthdayConfig.music.audioUrl);
      audio.loop = false;
      audio.preload = 'auto';
      audio.addEventListener('ended', () => {
        this.chorusActive = false;
      });
      this.chorusClipAudio = audio;
    }

    this.chorusClipAudio.currentTime = 0;
    this.chorusClipAudio.volume = Math.min(0.65, birthdayConfig.music.volume);
    this.chorusActive = true;
    this.chorusClipAudio.play().catch(() => {
      this.chorusActive = false;
    });
  }

  private startRomanticScore() {
    if (this.scoreTimer !== null) return;

    const eighthMs = 430; // ~70 BPM compound 6/8 sway
    const tick = () => {
      if (this.muted || !this.started) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const totalSlots = WALTZ_PROGRESSION.length * 6;
      const slotInCycle = this.scoreStep % totalSlots;
      const barIdx = Math.floor(slotInCycle / 6);
      const beatInBar = slotInCycle % 6;
      const bar = WALTZ_PROGRESSION[barIdx];

      if (slotInCycle === 0 && this.scoreStep > 0) {
        this.cycleCount += 1;
      }
      this.scoreStep += 1;

      // Softly duck the instrumental bed while the vocal chorus clip or dramatic silence plays
      const baseLevel = this.ducked ? 0.12 : this.chorusActive ? 0.24 : this.letterMode ? 0.72 : 1;

      // Downbeat (beat 0): warm velvety bass + lush string pad chord
      if (beatInBar === 0) {
        this.playWarmPad(bar.bass, 2.7, 0.045 * baseLevel);
        bar.chord.forEach((freq, i) => {
          this.playWarmPad(freq, 2.55, (0.022 - i * 0.003) * baseLevel);
        });
      }

      // Gentle waltz harp/piano accompaniment on beats 1, 2, 4, 5
      if (beatInBar === 1 || beatInBar === 2 || beatInBar === 4 || beatInBar === 5) {
        const chordNote = bar.chord[(beatInBar + this.cycleCount) % bar.chord.length];
        const octaveShift = this.cycleCount % 2 === 1 && beatInBar >= 4 ? 2 : 1;
        this.playWarmPianoNote(chordNote * octaveShift, 1.35, 0.026 * baseLevel);
      }

      // Expressive melody voice (evolves octave / timbre across cycles for long-form beauty)
      const melodyFreq = bar.melody[beatInBar];
      if (melodyFreq && !this.chorusActive) {
        const variationMult = this.cycleCount % 3 === 2 ? 2 : 1;
        const timbreGain = (this.letterMode ? 0.052 : 0.042) * baseLevel;
        this.playWarmPianoNote(melodyFreq * variationMult, 1.85, timbreGain);
        if (this.cycleCount % 2 === 1 && beatInBar === 0) {
          // Subtle music-box shimmer overtone on phrase starts in cycle 2+
          this.playCelestaNote(melodyFreq * 2, 1.4, 0.018 * baseLevel);
        }
      }
    };

    tick();
    this.scoreTimer = window.setInterval(tick, eighthMs);
  }

  private stopRomanticScore() {
    if (this.scoreTimer !== null) {
      window.clearInterval(this.scoreTimer);
      this.scoreTimer = null;
    }
  }

  private playWarmPad(freq: number, duration: number, peakGain: number) {
    const ctx = this.ctx;
    if (!ctx || peakGain <= 0.0005) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(680, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.06);
  }

  private playWarmPianoNote(freq: number, duration: number, peakGain: number) {
    const ctx = this.ctx;
    if (!ctx || peakGain <= 0.0005) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650, now);
    filter.frequency.exponentialRampToValueAtTime(480, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overGain.gain.setValueAtTime(peakGain * 0.35, now);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.55);

    osc.connect(filter);
    overtone.connect(overGain);
    overGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration * 0.6 + 0.05);
  }

  private playCelestaNote(freq: number, duration: number, peakGain: number, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted || peakGain <= 0.0005) return;
    const now = ctx.currentTime + delay;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    // Shimmering metallic music-box partial (approx 2.756x bell harmonic)
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2.756, now);

    const bellGain = ctx.createGain();
    bellGain.gain.setValueAtTime(peakGain * 0.28, now);
    bellGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(0.28, duration * 0.45));

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(gain);
    osc2.connect(bellGain);
    bellGain.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.04);
    osc2.stop(now + duration + 0.04);
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;

    if (!this.started && !this.muted) {
      this.startExperienceAudio();
      return this.muted;
    }

    if (this.muted) {
      this.fullTrackAudio?.pause();
      if (this.chorusClipAudio) {
        this.chorusClipAudio.pause();
        this.chorusActive = false;
      }
      this.stopRomanticScore();
      this.stopFlightNodesOnly();
    } else {
      this.ensureContext();
      const audio = this.ensureFullTrack();
      if (audio) {
        audio.volume = this.getTargetTrackVolume();
        audio.play().catch(() => {});
      }
      if (this.flightActive) {
        this.startFlightAudio();
      } else if (!audio) {
        this.startRomanticScore();
      }
    }

    this.notify();
    return this.muted;
  }

  public duckForMoment(duck: boolean) {
    this.ducked = duck;
    if (this.fullTrackAudio && !this.muted) {
      this.fadeTrackVolume(this.getTargetTrackVolume(), duck ? 320 : 650);
    }
    if (this.chorusClipAudio && !this.muted) {
      this.chorusClipAudio.volume = duck ? 0.1 : Math.min(0.65, birthdayConfig.music.volume);
    }
  }

  public setLetterPianoMode(active: boolean) {
    this.letterMode = active;
    if (this.fullTrackAudio && !this.muted) {
      this.fadeTrackVolume(this.getTargetTrackVolume(), 600);
    }
  }

  /**
   * Signature "jhun-jhun" delicate music-box / fairy chime heard softly on every tap & click.
   */
  public playJhunJhun() {
    if (this.muted) return;
    const now = performance.now();
    if (now - this.lastClickChimeAt < 95) return;
    this.lastClickChimeAt = now;

    // Alternating airy crystalline bell doublets ("jhun-jhun")
    const roots = [1174.66, 1318.51, 1479.98, 1567.98, 1760.0];
    const base = roots[Math.floor(Math.random() * roots.length)];
    this.playCelestaNote(base, 0.36, 0.038, 0);
    this.playCelestaNote(base * 1.25, 0.44, 0.032, 0.055);
    this.playCelestaNote(base * 1.5, 0.5, 0.022, 0.11);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    peakGain = 0.08,
    delay = 0,
    endFreq?: number
  ) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  public playSparkle() {
    const chord = [987.77, 1174.66, 1479.98, 1975.53];
    chord.forEach((f, idx) => {
      this.playCelestaNote(f, 0.65, 0.042, idx * 0.055);
    });
  }

  public playEnvelopeOpen() {
    if (this.muted) return;
    // Magical music-box opening cascade ("jhun-jhun-jhun" swell)
    const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0];
    notes.forEach((f, i) => {
      this.playCelestaNote(f, 0.95, 0.05, i * 0.065);
    });
  }

  public playArrowWhoosh() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const bufferSize = ctx.sampleRate * 0.45;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.16);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.44);
    filter.Q.value = 2.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    this.playTone(620, 0.35, 'sine', 0.04, 0.04, 1320);
  }

  public playHeartbeat() {
    if (this.muted) return;
    this.playTone(72, 0.28, 'sine', 0.28, 0, 34);
    this.playTone(64, 0.34, 'sine', 0.22, 0.24, 30);
  }

  public playHeartExplosion() {
    if (this.muted) return;
    this.playTone(98, 0.8, 'sine', 0.2, 0, 38);
    const shimmer = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0, 2349.32];
    shimmer.forEach((f, idx) => {
      this.playCelestaNote(f, 1.35, 0.052, 0.05 + idx * 0.055);
    });
  }

  public playFlowerBloom() {
    const scale = [392.0, 493.88, 587.33, 739.99, 880.0, 1174.66];
    scale.forEach((f, idx) => {
      this.playCelestaNote(f, 1.15, 0.048, idx * 0.1);
    });
  }

  public playBubblePop() {
    this.playTone(320, 0.12, 'sine', 0.08, 0, 780);
    this.playCelestaNote(1174.66, 0.36, 0.045, 0.04);
    this.playCelestaNote(1479.98, 0.42, 0.036, 0.085);
  }

  public playStarConnect(index: number) {
    const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98];
    const base = notes[index % notes.length];
    this.playCelestaNote(base, 0.85, 0.06, 0);
    this.playCelestaNote(base * 1.5, 0.75, 0.032, 0.045);
  }

  public playScratchSparkle() {
    const now = performance.now();
    if (now - this.lastScratchSoundAt < 105) return;
    this.lastScratchSoundAt = now;
    const f = 1040 + Math.random() * 680;
    this.playCelestaNote(f, 0.16, 0.022, 0);
  }

  public playHourglassFlip() {
    const cascade = [1479.98, 1174.66, 987.77, 880, 739.99, 987.77, 1174.66];
    cascade.forEach((f, idx) => {
      this.playCelestaNote(f, 0.65, 0.044, idx * 0.06);
    });
  }

  public playLanternRelease(index: number) {
    const pentatonic = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66, 1318.51];
    const base = pentatonic[index % pentatonic.length];
    this.playCelestaNote(base, 0.95, 0.05, 0);
    this.playCelestaNote(base * 1.5, 0.72, 0.026, 0.075);
  }

  public playCandleLight(index: number) {
    const notes = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66, 1479.98];
    this.playCelestaNote(notes[index % notes.length], 0.65, 0.048, 0);
  }

  public playFirework() {
    this.playTone(210, 0.24, 'triangle', 0.075, 0, 88);
    const sparkle = [1174.66, 1479.98, 1760.0, 2349.32];
    sparkle.forEach((f, idx) => {
      this.playCelestaNote(f, 0.5, 0.032, 0.05 + idx * 0.04);
    });
  }

  // Tactile unboxing foley for the Chocolate Greeting Card Gift Box
  private playFilteredNoiseBurst(
    duration: number,
    startFreq: number,
    endFreq: number,
    q: number,
    peakGain: number,
    delay = 0
  ) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const env = Math.sin((i / length) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, endFreq), now + duration);
    filter.Q.value = q;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + duration * 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  public playBoxOpen() {
    if (this.muted) return;
    // Soft cardboard lid slide
    this.playFilteredNoiseBurst(0.42, 320, 920, 1.3, 0.085, 0);
    // Gentle shredded paper rustle
    this.playFilteredNoiseBurst(0.28, 1800, 3200, 2.2, 0.032, 0.14);
    // Warm fairy-lights reveal chime
    const notes = [659.25, 880.0, 1174.66, 1318.51, 1760.0];
    notes.forEach((f, idx) => {
      this.playCelestaNote(f, 0.9, 0.038, 0.22 + idx * 0.065);
    });
  }

  public playCardPickup() {
    if (this.muted) return;
    // Crisp cardstock slide off stack
    this.playFilteredNoiseBurst(0.22, 1100, 2200, 1.8, 0.048, 0);
    // Tiny metallic foil wrapper crinkle
    this.playFilteredNoiseBurst(0.11, 3400, 5200, 3.0, 0.022, 0.08);
    this.playCelestaNote(1174.66, 0.32, 0.024, 0.04);
  }

  public playCardFlip() {
    if (this.muted) return;
    // Quick smooth cardstock flick through air
    this.playFilteredNoiseBurst(0.2, 760, 1950, 1.5, 0.044, 0);
    this.playCelestaNote(1318.51, 0.34, 0.022, 0.05);
  }

  public playCardPlace() {
    if (this.muted) return;
    // Gentle matte paper settle tap on the table
    this.playTone(155, 0.09, 'sine', 0.042, 0, 72);
    this.playFilteredNoiseBurst(0.12, 900, 480, 1.2, 0.032, 0);
  }

  // ==========================================================================
  // SYNCHRONIZED 3D FLIGHT AUDIO (Wind, Wingbeat, Vrindavan Flute & Tanpura)
  // ==========================================================================

  public startFlightAudio() {
    this.flightActive = true;
    this.flightPhase = 'takeoff';
    const hasFullSong = Boolean(birthdayConfig.music.fullSongUrl);

    if (!hasFullSong) {
      if (this.chorusClipAudio) {
        this.chorusClipAudio.pause();
        this.chorusActive = false;
      }
      this.stopRomanticScore();
    }

    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.started = true;
    this.notify();

    // Keep "I Think They Call This Love" playing smoothly through the 3D flight!
    if (hasFullSong) {
      const audio = this.ensureFullTrack();
      if (audio) {
        if (audio.paused) {
          audio.volume = this.getTargetTrackVolume();
          audio.play().catch(() => {});
        } else {
          this.fadeTrackVolume(this.getTargetTrackVolume(), 700);
        }
      }
    }

    // Continuous sculpted stereo wind ambience buffer (soft bed beneath the song)
    if (!this.windNode) {
      const length = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.04 * white) / 1.04;
        data[i] = lastOut * 2.8;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 340;
      filter.Q.value = 1.1;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(hasFullSong ? 0.032 : 0.06, ctx.currentTime + 1.2);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();

      this.windNode = src;
      this.windFilter = filter;
      this.windGain = gain;
    }

    // Only layer the procedural flute loop if no full song MP3 is playing (no clashing melodies)
    if (!hasFullSong) {
      this.startFlightMusicalLoop();
    }
  }

  private startFlightMusicalLoop() {
    if (this.vrindavanTimer !== null) return;

    // Raga Bhupali / Yaman peaceful pentatonic notes (C D E G A C5 D5 E5)
    const skyNotes = [392.0, 493.88, 587.33, 739.99, 880.0, 739.99, 587.33, 493.88];
    const bansuriNotes = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 440.0];

    const stepTick = () => {
      if (this.muted || !this.flightActive) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const isVrindavan =
        this.flightPhase === 'vrindavan_approach' || this.flightPhase === 'arrival';
      const isPhoto = this.flightPhase === 'photo_reveal';

      if (isVrindavan) {
        // Warm peaceful tanpura Sa-Pa drone on phrase starts
        if (this.vrindavanStep % 4 === 0) {
          this.playWarmPad(130.81, 3.8, 0.042); // C3 Sa
          this.playWarmPad(196.0, 3.6, 0.028); // G3 Pa
          this.playWarmPad(261.63, 3.4, 0.02); // C4 Sa
        }
        // Expressive breathy Indian bansuri-inspired flute phrase
        const f = bansuriNotes[this.vrindavanStep % bansuriNotes.length];
        this.playFluteNote(f, 1.65, 0.045);
      } else if (isPhoto) {
        // Tender, intimate piano chords during sister photo reveal
        const photoChord = [261.63, 329.63, 392.0, 493.88];
        if (this.vrindavanStep % 2 === 0) {
          this.playWarmPad(174.61, 2.8, 0.035);
        }
        this.playWarmPianoNote(photoChord[this.vrindavanStep % photoChord.length] * 2, 1.9, 0.038);
      } else {
        // Soaring fantasy orchestral harp & warm sky pad
        if (this.vrindavanStep % 4 === 0) {
          this.playWarmPad(196.0, 3.5, 0.036);
          this.playWarmPad(293.66, 3.3, 0.022);
        }
        const f = skyNotes[this.vrindavanStep % skyNotes.length];
        this.playWarmPianoNote(f, 1.5, 0.034);
        if (this.vrindavanStep % 2 === 0) {
          this.playCelestaNote(f * 2, 1.1, 0.016, 0.12);
        }
      }

      this.vrindavanStep += 1;
    };

    stepTick();
    this.vrindavanTimer = window.setInterval(stepTick, 920);
  }

  private playFluteNote(freq: number, duration: number, peakGain: number) {
    const ctx = this.ctx;
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const vibrato = ctx.createOscillator();
    const vibGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    // Gentle meend-style pitch glide into the note
    osc.frequency.setValueAtTime(freq * 0.985, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.14);

    vibrato.type = 'sine';
    vibrato.frequency.setValueAtTime(4.8, now);
    vibGain.gain.setValueAtTime(3.2, now);
    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    vibrato.start(now);
    osc.stop(now + duration + 0.05);
    vibrato.stop(now + duration + 0.05);
  }

  public updateFlightAudio(speedRatio: number, altitudeRatio: number, phase: string) {
    this.flightPhase = phase;
    if (this.muted || !this.flightActive || !this.ctx || !this.windFilter || !this.windGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const targetCutoff = 220 + speedRatio * 520 + altitudeRatio * 240;
    const targetVol =
      phase === 'arrival'
        ? 0.015
        : phase === 'photo_reveal'
          ? 0.028
          : Math.min(0.14, 0.032 + speedRatio * 0.068);

    this.windFilter.frequency.setTargetAtTime(targetCutoff, now, 0.25);
    this.windGain.gain.setTargetAtTime(targetVol, now, 0.25);
  }

  public playWingWhoosh(speedRatio = 1) {
    if (this.muted || !this.flightActive) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const len = Math.floor(ctx.sampleRate * 0.34);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      d[i] = (Math.random() * 2 - 1) * env;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280 + speedRatio * 140, now);
    filter.frequency.exponentialRampToValueAtTime(110, now + 0.32);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  private stopFlightNodesOnly() {
    if (this.vrindavanTimer !== null) {
      window.clearInterval(this.vrindavanTimer);
      this.vrindavanTimer = null;
    }
    if (this.windNode) {
      try {
        this.windNode.stop();
        this.windNode.disconnect();
      } catch {
        // ignore
      }
      this.windNode = null;
      this.windFilter = null;
      this.windGain = null;
    }
  }

  public stopFlightAudio() {
    this.flightActive = false;
    this.stopFlightNodesOnly();
    // Smoothly restore the birthday song volume when leaving flight for the Final Letter
    if (!this.muted && this.started) {
      if (this.fullTrackAudio) {
        if (this.fullTrackAudio.paused) {
          this.fullTrackAudio.play().catch(() => {});
        }
        this.fadeTrackVolume(this.getTargetTrackVolume(), 650);
      } else {
        this.startRomanticScore();
      }
    }
  }
}

export const soundEngine = new SoundEngine();
