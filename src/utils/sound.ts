// Web Audio API synthesized cartoon sound effects (100% offline-friendly)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.14,
    delay = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playTap() {
    this.playTone(520, 740, 0.075, 'triangle', 0.12);
  }

  public playPop() {
    this.playTone(360, 880, 0.09, 'sine', 0.15);
  }

  public playDrop() {
    this.playTone(260, 140, 0.09, 'triangle', 0.13);
  }

  public playSuccess() {
    // Joyful ascending cartoon fanfare
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.02, 0.18, 'triangle', 0.14, idx * 0.085);
    });
  }

  public playError() {
    // Gentle cartoon boing/bonk
    this.playTone(240, 150, 0.14, 'sawtooth', 0.08, 0);
    this.playTone(190, 120, 0.16, 'triangle', 0.1, 0.1);
  }

  public playHint() {
    this.playTone(880, 1174.66, 0.16, 'sine', 0.12, 0);
    this.playTone(1318.5, 1318.5, 0.22, 'sine', 0.1, 0.1);
  }

  public playMascot() {
    this.playTone(480, 720, 0.08, 'sine', 0.11, 0);
    this.playTone(620, 920, 0.1, 'sine', 0.11, 0.08);
  }
}

export const sound = new SoundEngine();
