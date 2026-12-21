// Plays the extracted background score (looping with smooth fades) plus subtle brass bell chimes.
const SCORE_SRC = './assets/audio/wedding-score.mp3';
const TARGET_VOLUME = 0.65;

export class TempleAudio {
  private ctx: AudioContext | null = null;
  private bgAudio: HTMLAudioElement | null = null;
  private isMuted = true;
  private fadeTimer: number | null = null;

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.bgAudio) {
      const audio = new Audio(SCORE_SRC);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      this.bgAudio = audio;
    }
    return this.bgAudio;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  private fadeVolumeTo(target: number, durationMs: number): void {
    const audio = this.bgAudio;
    if (!audio) return;

    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }

    const startVol = audio.volume;
    const diff = target - startVol;
    if (Math.abs(diff) < 0.01 || durationMs <= 0) {
      audio.volume = target;
      if (target === 0) audio.pause();
      return;
    }

    const steps = 16;
    const intervalMs = Math.max(16, Math.round(durationMs / steps));
    let currentStep = 0;

    this.fadeTimer = window.setInterval(() => {
      currentStep += 1;
      const ratio = Math.min(1, currentStep / steps);
      audio.volume = Math.max(0, Math.min(1, startVol + diff * ratio));
      if (ratio >= 1) {
        if (this.fadeTimer !== null) {
          window.clearInterval(this.fadeTimer);
          this.fadeTimer = null;
        }
        if (target === 0) {
          audio.pause();
        }
      }
    }, intervalMs);
  }

  public async unlockAndPlay(restart = false): Promise<boolean> {
    const audio = this.ensureAudio();
    if (!audio) return false;

    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    try {
      audio.muted = false;
      if (restart) {
        audio.currentTime = 0;
        audio.volume = 0.08;
      }
      if (audio.paused) {
        audio.volume = Math.min(audio.volume, 0.12);
        await audio.play();
      }
      this.isMuted = false;
      this.fadeVolumeTo(TARGET_VOLUME, 900);
      this.playBellChime();
      return true;
    } catch {
      this.isMuted = true;
      return false;
    }
  }

  public stopAndReset(): void {
    const audio = this.bgAudio;
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    this.isMuted = true;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = 0;
    }
  }

  public playBellChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const harmonics = [
      { freq: 587.33, gain: 0.075, dur: 2.2 },
      { freq: 1174.66, gain: 0.025, dur: 1.8 },
      { freq: 1760.0, gain: 0.012, dur: 1.3 },
    ];

    harmonics.forEach((h) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(h.freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(h.gain, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + h.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + h.dur + 0.05);
    });
  }

  public async toggleMute(): Promise<boolean> {
    const audio = this.ensureAudio();
    if (!audio) return true;

    if (this.isMuted) {
      try {
        audio.muted = false;
        if (audio.paused) {
          audio.volume = 0.05;
          await audio.play();
        }
        this.isMuted = false;
        this.fadeVolumeTo(TARGET_VOLUME, 550);
        return false; // unmuted
      } catch {
        this.isMuted = true;
        return true;
      }
    }

    this.isMuted = true;
    this.fadeVolumeTo(0, 320);
    return true; // muted
  }

  public getMuted(): boolean {
    return this.isMuted;
  }
}
