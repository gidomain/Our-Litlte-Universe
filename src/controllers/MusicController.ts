import { STORY_CONTENT } from '../content/storyContent';
import type { MusicSnapshot } from '../types/story';

const STORAGE_VOL_KEY = 'olu_music_volume';
const PIANO_PROGRESSION_HZ = [261.63, 329.63, 392.0, 493.88, 220.0, 261.63, 329.63, 392.0];

type Listener = () => void;

export class MusicController {
  private readonly audioUrl: string;
  private htmlAudio: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private mediaSource: MediaElementAudioSourceNode | null = null;
  private masterGain: GainNode | null = null;
  private synthTimer: number | null = null;
  private volumeRaf: number | null = null;
  private mediaRoutedToWebAudio = false;
  private wasPlayingBeforeDuck = false;
  private listeners = new Set<Listener>();
  private snapshot: MusicSnapshot;

  constructor(audioUrl = STORY_CONTENT.audio.url, defaultVolume = STORY_CONTENT.audio.defaultVolume) {
    this.audioUrl = audioUrl;
    const saved = this.readSavedVolume(defaultVolume);
    this.snapshot = {
      isPlaying: false,
      isMuted: saved === 0,
      isDucked: false,
      volume: saved,
      usingFallbackSynth: false,
    };
  }

  private readSavedVolume(fallback: number): number {
    try {
      const raw = window.localStorage.getItem(STORAGE_VOL_KEY);
      if (raw !== null) {
        const parsed = Number.parseFloat(raw);
        if (Number.isFinite(parsed)) {
          return Math.min(1, Math.max(0, parsed));
        }
      }
    } catch {
      // Ignore storage access errors in private browsing modes.
    }
    return fallback;
  }

  private ensureAudioContext(): AudioContext | null {
    if (this.audioCtx) return this.audioCtx;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    this.audioCtx = new Ctx();
    this.masterGain = this.audioCtx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, this.audioCtx.currentTime);
    this.masterGain.connect(this.audioCtx.destination);
    return this.audioCtx;
  }

  private ensureHtmlAudio(): HTMLAudioElement {
    if (this.htmlAudio) return this.htmlAudio;
    const audio = new Audio(this.audioUrl);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    audio.addEventListener('error', () => {
      if (!this.snapshot.usingFallbackSynth) {
        this.updateSnapshot({ usingFallbackSynth: true });
      }
    });
    this.htmlAudio = audio;
    return audio;
  }

  private updateSnapshot(partial: Partial<MusicSnapshot>): void {
    const next: MusicSnapshot = { ...this.snapshot, ...partial };
    const changed =
      next.isPlaying !== this.snapshot.isPlaying ||
      next.isMuted !== this.snapshot.isMuted ||
      next.isDucked !== this.snapshot.isDucked ||
      next.volume !== this.snapshot.volume ||
      next.usingFallbackSynth !== this.snapshot.usingFallbackSynth;

    if (!changed) return;
    this.snapshot = next;
    this.listeners.forEach((listener) => listener());
  }

  public subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  public getSnapshot = (): MusicSnapshot => this.snapshot;

  private getEffectiveGain(multiplier = 1): number {
    if (this.snapshot.isMuted || !this.snapshot.isPlaying) return 0;
    const duckFactor = this.snapshot.isDucked ? 0 : 1;
    const base = this.snapshot.usingFallbackSynth ? this.snapshot.volume * 0.45 : this.snapshot.volume;
    return Math.min(1, Math.max(0, base * duckFactor * multiplier));
  }

  private rampGain(target: number, durationMs: number): void {
    if (this.masterGain && this.audioCtx && (this.mediaRoutedToWebAudio || this.snapshot.usingFallbackSynth)) {
      const now = this.audioCtx.currentTime;
      const safeTarget = Math.max(0.0001, target);
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(safeTarget, now + Math.max(0.05, durationMs / 1000));
      return;
    }

    if (!this.htmlAudio) return;
    if (this.volumeRaf !== null) {
      cancelAnimationFrame(this.volumeRaf);
      this.volumeRaf = null;
    }

    const startVol = this.htmlAudio.volume;
    const startTime = performance.now();
    const audio = this.htmlAudio;

    const step = (now: number) => {
      const t = durationMs <= 0 ? 1 : Math.min(1, (now - startTime) / durationMs);
      try {
        audio.volume = Math.min(1, Math.max(0, startVol + (target - startVol) * t));
      } catch {
        // Some mobile browsers treat HTMLAudioElement.volume as read-only.
      }
      if (t < 1) {
        this.volumeRaf = requestAnimationFrame(step);
      } else {
        this.volumeRaf = null;
      }
    };

    this.volumeRaf = requestAnimationFrame(step);
  }

  private playFeltPianoNote(freq: number, startTime: number, durationSec: number): void {
    if (!this.audioCtx || !this.masterGain) return;
    const osc = this.audioCtx.createOscillator();
    const overtone = this.audioCtx.createOscillator();
    const filter = this.audioCtx.createBiquadFilter();
    const env = this.audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(0.22, startTime + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    const overtoneGain = this.audioCtx.createGain();
    overtoneGain.gain.setValueAtTime(0.06, startTime);

    osc.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + durationSec + 0.05);
    overtone.stop(startTime + durationSec + 0.05);
  }

  private startSynthLoop(fadeMs: number): void {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    this.updateSnapshot({ usingFallbackSynth: true, isPlaying: true });
    this.rampGain(this.getEffectiveGain(), fadeMs);

    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
    }

    let stepIdx = 0;
    this.playFeltPianoNote(PIANO_PROGRESSION_HZ[0], ctx.currentTime + 0.05, 2.8);
    this.synthTimer = window.setInterval(() => {
      if (!this.snapshot.isPlaying || this.snapshot.isDucked || !this.audioCtx) return;
      stepIdx = (stepIdx + 1) % PIANO_PROGRESSION_HZ.length;
      this.playFeltPianoNote(PIANO_PROGRESSION_HZ[stepIdx], this.audioCtx.currentTime + 0.05, 2.7);
    }, 1650);
  }

  private stopSynthLoop(): void {
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
  }

  public async start(fadeMs = 1800): Promise<void> {
    if (this.snapshot.isPlaying && !this.snapshot.isDucked) return;

    const ctx = this.ensureAudioContext();
    if (ctx && ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignore resume rejection if triggered outside gesture.
      }
    }

    if (this.snapshot.usingFallbackSynth) {
      this.startSynthLoop(fadeMs);
      return;
    }

    const audio = this.ensureHtmlAudio();
    try {
      if (ctx && this.masterGain && !this.mediaRoutedToWebAudio && !this.mediaSource) {
        this.mediaSource = ctx.createMediaElementSource(audio);
        this.mediaSource.connect(this.masterGain);
        this.mediaRoutedToWebAudio = true;
        audio.volume = 1;
      }
      await audio.play();
      this.updateSnapshot({ isPlaying: true, isDucked: false });
      this.rampGain(this.getEffectiveGain(), fadeMs);
    } catch {
      this.startSynthLoop(fadeMs);
    }
  }

  public pause(fadeMs = 450): void {
    if (!this.snapshot.isPlaying) return;
    this.rampGain(0, fadeMs);
    this.stopSynthLoop();
    const audio = this.htmlAudio;
    this.updateSnapshot({ isPlaying: false });
    window.setTimeout(() => {
      if (!this.snapshot.isPlaying && audio && !audio.paused) {
        audio.pause();
      }
    }, fadeMs + 40);
  }

  public togglePlay(): void {
    if (this.snapshot.isPlaying) {
      this.pause();
    } else {
      void this.start(1000);
    }
  }

  public setMuted(muted: boolean): void {
    this.updateSnapshot({ isMuted: muted });
    if (this.snapshot.isPlaying) {
      this.rampGain(this.getEffectiveGain(), 250);
    }
  }

  public toggleMute(): void {
    this.setMuted(!this.snapshot.isMuted);
  }

  public setVolume(value: number): void {
    const clamped = Math.min(1, Math.max(0, value));
    try {
      window.localStorage.setItem(STORAGE_VOL_KEY, String(clamped));
    } catch {
      // Ignore storage write errors.
    }
    this.updateSnapshot({ volume: clamped, isMuted: clamped === 0 });
    if (this.snapshot.isPlaying) {
      this.rampGain(this.getEffectiveGain(), 180);
    }
  }

  // Smoothly silences/pauses music during video playback so audio never clashes,
  // then fades back in when video ends.
  public duck(active: boolean, fadeMs = 600): void {
    if (active === this.snapshot.isDucked) return;

    if (active) {
      this.wasPlayingBeforeDuck = this.snapshot.isPlaying;
      this.updateSnapshot({ isDucked: true });
      if (!this.wasPlayingBeforeDuck) return;

      this.rampGain(0, fadeMs);
      if (this.htmlAudio && !this.htmlAudio.paused) {
        const audio = this.htmlAudio;
        window.setTimeout(() => {
          if (this.snapshot.isDucked && !audio.paused) {
            audio.pause();
          }
        }, fadeMs + 40);
      }
      return;
    }

    this.updateSnapshot({ isDucked: false });
    if (!this.wasPlayingBeforeDuck || !this.snapshot.isPlaying) return;

    if (this.snapshot.usingFallbackSynth) {
      this.rampGain(this.getEffectiveGain(), fadeMs);
    } else if (this.htmlAudio) {
      void this.htmlAudio.play().then(() => {
        this.rampGain(this.getEffectiveGain(), fadeMs);
      }).catch(() => {
        // Ignore if browser requires gesture again.
      });
    }
  }

  public fadeOutForEnding(fadeMs = 3000): void {
    if (!this.snapshot.isPlaying) return;
    this.pause(fadeMs);
  }

  public resetForReplay(): void {
    this.wasPlayingBeforeDuck = false;
    this.updateSnapshot({ isDucked: false });
    this.pause(350);
    if (this.htmlAudio) {
      try {
        this.htmlAudio.currentTime = 0;
      } catch {
        // Ignore if media metadata not loaded yet.
      }
    }
  }

  public destroy(): void {
    this.stopSynthLoop();
    if (this.volumeRaf !== null) {
      cancelAnimationFrame(this.volumeRaf);
      this.volumeRaf = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio = null;
    }
    if (this.audioCtx) {
      void this.audioCtx.close();
      this.audioCtx = null;
    }
    this.listeners.clear();
  }
}

export const musicController = new MusicController();