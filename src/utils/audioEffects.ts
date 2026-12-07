/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Synthesized Web Audio API sound effects for detective atmosphere

type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

interface ToneOptions {
  type: OscillatorType;
  frequency: number;
  endFrequency?: number;
  gain: number;
  endGain?: number;
  startOffset?: number;
  rampDuration: number;
  stopDuration: number;
}

const STALE_RESUME_THRESHOLD_MS = 300;

class SoundManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private unlockBound: boolean = false;

  private bindUnlockListeners() {
    if (this.unlockBound || typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
      return;
    }
    this.unlockBound = true;

    const unlock = () => {
      if (!this.ctx || this.ctx.state === 'closed') return;
      if ((this.ctx.state as string) !== 'running') {
        void this.safeResume(this.ctx);
      }
    };

    const opts: AddEventListenerOptions = { passive: true, capture: true };
    window.addEventListener('pointerdown', unlock, opts);
    window.addEventListener('touchstart', unlock, opts);
    window.addEventListener('keydown', unlock, opts);
  }

  private ensureCtx(): AudioContext | null {
    if (this.ctx && this.ctx.state === 'closed') {
      this.ctx = null;
    }
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
          this.bindUnlockListeners();
        } catch {
          this.ctx = null;
        }
      }
    }
    return this.ctx;
  }

  private safeResume(ctx: AudioContext): Promise<boolean> {
    if ((ctx.state as string) === 'running') {
      return Promise.resolve(true);
    }
    if (ctx.state === 'closed') {
      return Promise.resolve(false);
    }
    try {
      // Mobile Safari uses 'interrupted' alongside 'suspended'; both require resume().
      const maybePromise = ctx.resume();
      if (maybePromise && typeof maybePromise.then === 'function') {
        return maybePromise
          .then(() => (ctx.state as string) === 'running')
          .catch(() => false);
      }
      return Promise.resolve((ctx.state as string) === 'running');
    } catch {
      return Promise.resolve(false);
    }
  }

  private withRunningContext(schedule: (ctx: AudioContext, now: number) => void) {
    if (this.isMuted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const runSchedule = () => {
      if (this.isMuted || (ctx.state as string) !== 'running') return;
      try {
        const now = Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
        schedule(ctx, now);
      } catch {
        // Audio fallback silent
      }
    };

    if ((ctx.state as string) === 'running') {
      runSchedule();
      return;
    }

    const requestedAt = Date.now();
    void this.safeResume(ctx).then((running) => {
      // Drop stale sounds if resume resolved much later on a subsequent gesture.
      if (!running || Date.now() - requestedAt > STALE_RESUME_THRESHOLD_MS) return;
      runSchedule();
    });
  }

  private scheduleTone(ctx: AudioContext, now: number, opts: ToneOptions) {
    const startAt = now + (opts.startOffset ?? 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = opts.type;
    osc.frequency.setValueAtTime(opts.frequency, startAt);
    if (opts.endFrequency !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(opts.endFrequency, startAt + opts.rampDuration);
    }
    gain.gain.setValueAtTime(opts.gain, startAt);
    gain.gain.exponentialRampToValueAtTime(opts.endGain ?? 0.001, startAt + opts.rampDuration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + opts.stopDuration);
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public playKeyClick() {
    this.withRunningContext((ctx, now) => {
      this.scheduleTone(ctx, now, {
        type: 'square',
        frequency: 800 + Math.random() * 200,
        gain: 0.04,
        endGain: 0.0001,
        rampDuration: 0.04,
        stopDuration: 0.05,
      });
    });
  }

  public playTerminalBeep(freq: number = 1200) {
    this.withRunningContext((ctx, now) => {
      this.scheduleTone(ctx, now, {
        type: 'sine',
        frequency: freq,
        gain: 0.06,
        rampDuration: 0.08,
        stopDuration: 0.09,
      });
    });
  }

  public playPinSound() {
    this.withRunningContext((ctx, now) => {
      this.scheduleTone(ctx, now, {
        type: 'triangle',
        frequency: 320,
        endFrequency: 140,
        gain: 0.12,
        rampDuration: 0.12,
        stopDuration: 0.13,
      });
    });
  }

  public playSuccessSound() {
    this.withRunningContext((ctx, now) => {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C E G C
      notes.forEach((freq, idx) => {
        this.scheduleTone(ctx, now, {
          type: 'sine',
          frequency: freq,
          gain: 0.06,
          startOffset: idx * 0.08,
          rampDuration: 0.3,
          stopDuration: 0.35,
        });
      });
    });
  }

  public playErrorSound() {
    this.withRunningContext((ctx, now) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.setValueAtTime(110, now + 0.12);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    });
  }

  public playTick() {
    this.withRunningContext((ctx, now) => {
      this.scheduleTone(ctx, now, {
        type: 'sine',
        frequency: 1800,
        gain: 0.03,
        rampDuration: 0.03,
        stopDuration: 0.04,
      });
    });
  }
}

export const soundManager = new SoundManager();
