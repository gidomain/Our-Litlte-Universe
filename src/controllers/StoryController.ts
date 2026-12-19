import gsap from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import type { ChapterId, StorySnapshot, StoryState } from '../types/story';
import { musicController, type MusicController } from './MusicController';

gsap.registerPlugin(ScrollToPlugin);

export const SCENE_ORDER: readonly ChapterId[] = [
  'chapter-01',
  'chapter-02',
  'chapter-03',
  'chapter-04',
  'chapter-05',
  'chapter-05-video',
  'chapter-06',
  'chapter-07',
  'chapter-08',
];

type StateListener = () => void;
type ProgressListener = (progress: number) => void;

export class StoryController {
  private readonly music: MusicController;
  private stateListeners = new Set<StateListener>();
  private progressListeners = new Set<ProgressListener>();
  private snapshot: StorySnapshot;

  private attached = false;
  private autoScrollActive = false;
  private lastTickSec = 0;
  private isProgrammaticScroll = false;
  private scrollTween: gsap.core.Tween | null = null;
  private delayedTimer: number | null = null;
  private touchStartY: number | null = null;
  private scrollRaf: number | null = null;
  private reducedMotionQuery: MediaQueryList | null = null;

  constructor(music: MusicController = musicController) {
    this.music = music;
    this.snapshot = {
      state: 'intro',
      activeChapter: 'chapter-01',
      scrollProgress: 0,
      videoCompleted: false,
      isReducedMotion: false,
    };
  }

  public subscribe = (listener: StateListener): (() => void) => {
    this.stateListeners.add(listener);
    return () => {
      this.stateListeners.delete(listener);
    };
  };

  public subscribeProgress = (listener: ProgressListener): (() => void) => {
    this.progressListeners.add(listener);
    listener(this.snapshot.scrollProgress);
    return () => {
      this.progressListeners.delete(listener);
    };
  };

  public getSnapshot = (): StorySnapshot => this.snapshot;

  private updateSnapshot(partial: Partial<StorySnapshot>): void {
    const next: StorySnapshot = { ...this.snapshot, ...partial };
    const changed =
      next.state !== this.snapshot.state ||
      next.activeChapter !== this.snapshot.activeChapter ||
      next.videoCompleted !== this.snapshot.videoCompleted ||
      next.isReducedMotion !== this.snapshot.isReducedMotion;

    this.snapshot = next;
    if (!changed) return;
    this.stateListeners.forEach((listener) => listener());
  }

  private emitProgress(progress: number): void {
    const clamped = Math.min(1, Math.max(0, progress));
    this.snapshot = { ...this.snapshot, scrollProgress: clamped };
    this.progressListeners.forEach((listener) => listener(clamped));
  }

  private clearPendingTimers(): void {
    if (this.delayedTimer !== null) {
      window.clearTimeout(this.delayedTimer);
      this.delayedTimer = null;
    }
    if (this.scrollTween) {
      this.scrollTween.kill();
      this.scrollTween = null;
    }
  }

  private stopTicker(): void {
    if (this.autoScrollActive) {
      gsap.ticker.remove(this.onAutoScrollTick);
      this.autoScrollActive = false;
    }
  }

  private startTicker(): void {
    if (this.snapshot.isReducedMotion) {
      this.updateSnapshot({ state: 'manual' });
      return;
    }
    this.lastTickSec = performance.now() / 1000;
    if (!this.autoScrollActive) {
      this.autoScrollActive = true;
      gsap.ticker.add(this.onAutoScrollTick);
    }
  }

  private detectActiveChapter(): ChapterId {
    const markerY = window.innerHeight * 0.38;
    let current: ChapterId = 'chapter-01';

    for (const id of SCENE_ORDER) {
      const el = document.getElementById(id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= markerY) {
        current = id;
      }
    }
    return current;
  }

  private syncScrollMetrics(): void {
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    this.emitProgress(ratio);

    const activeChapter = this.detectActiveChapter();
    if (activeChapter !== this.snapshot.activeChapter) {
      const nextState: StoryState =
        activeChapter === 'chapter-08' && this.snapshot.state === 'autoplay'
          ? 'finale'
          : this.snapshot.state;
      this.updateSnapshot({ activeChapter, state: nextState });
    }
  }

  private readonly onAutoScrollTick = (): void => {
    if (this.snapshot.state !== 'autoplay' && this.snapshot.state !== 'finale') {
      this.stopTicker();
      return;
    }

    const nowSec = performance.now() / 1000;
    const dt = Math.min(0.05, Math.max(0, nowSec - this.lastTickSec));
    this.lastTickSec = nowSec;

    // Pause cleanly when Video Memory chapter enters center viewport
    if (!this.snapshot.videoCompleted) {
      const videoSection = document.getElementById('chapter-05-video');
      if (videoSection) {
        const rect = videoSection.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.24 && rect.bottom >= window.innerHeight * 0.45) {
          this.stopTicker();
          this.updateSnapshot({ state: 'video-waiting', activeChapter: 'chapter-05-video' });
          return;
        }
      }
    }

    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (window.scrollY >= maxScroll - 2) {
      this.stopTicker();
      this.updateSnapshot({ state: 'completed', activeChapter: 'chapter-08' });
      this.music.fadeOutForEnding(3200);
      return;
    }

    const speedPxPerSec = window.innerWidth >= 768 ? 76 : 62;
    const nextY = Math.min(maxScroll, window.scrollY + speedPxPerSec * dt);

    this.isProgrammaticScroll = true;
    window.scrollTo({ top: nextY, behavior: 'instant' });
    this.syncScrollMetrics();
    this.isProgrammaticScroll = false;
  };

  private readonly onUserWheel = (): void => {
    if (this.snapshot.state === 'autoplay' || this.snapshot.state === 'finale') {
      this.enterManualMode();
    }
  };

  private readonly onTouchStart = (e: TouchEvent): void => {
    this.touchStartY = e.touches[0]?.clientY ?? null;
  };

  private readonly onTouchMove = (e: TouchEvent): void => {
    if (this.touchStartY === null) return;
    const currentY = e.touches[0]?.clientY ?? this.touchStartY;
    if (Math.abs(currentY - this.touchStartY) > 6) {
      if (this.snapshot.state === 'autoplay' || this.snapshot.state === 'finale') {
        this.enterManualMode();
      }
    }
  };

  private readonly onTouchEnd = (): void => {
    this.touchStartY = null;
  };

  private readonly onKeyDown = (e: KeyboardEvent): void => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', 'Home', 'End'].includes(e.code)) {
      if (this.snapshot.state === 'autoplay' || this.snapshot.state === 'finale') {
        this.enterManualMode();
      }
    }
  };

  private readonly onWindowScroll = (): void => {
    if (this.isProgrammaticScroll) return;
    if (this.scrollRaf !== null) return;
    this.scrollRaf = requestAnimationFrame(() => {
      this.scrollRaf = null;
      this.syncScrollMetrics();
    });
  };

  private readonly onReducedMotionChange = (e: MediaQueryListEvent): void => {
    this.updateSnapshot({ isReducedMotion: e.matches });
    if (e.matches && (this.snapshot.state === 'autoplay' || this.snapshot.state === 'finale')) {
      this.enterManualMode();
    }
  };

  public attach(): void {
    if (this.attached || typeof window === 'undefined') return;
    this.attached = true;

    this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.updateSnapshot({ isReducedMotion: this.reducedMotionQuery.matches });
    this.reducedMotionQuery.addEventListener('change', this.onReducedMotionChange);

    window.addEventListener('wheel', this.onUserWheel, { passive: true });
    window.addEventListener('touchstart', this.onTouchStart, { passive: true });
    window.addEventListener('touchmove', this.onTouchMove, { passive: true });
    window.addEventListener('touchend', this.onTouchEnd, { passive: true });
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('scroll', this.onWindowScroll, { passive: true });
    window.addEventListener('resize', this.onWindowScroll, { passive: true });

    this.syncScrollMetrics();
  }

  public detach(): void {
    if (!this.attached) return;
    this.attached = false;

    this.clearPendingTimers();
    this.stopTicker();

    if (this.scrollRaf !== null) {
      cancelAnimationFrame(this.scrollRaf);
      this.scrollRaf = null;
    }

    this.reducedMotionQuery?.removeEventListener('change', this.onReducedMotionChange);
    this.reducedMotionQuery = null;

    window.removeEventListener('wheel', this.onUserWheel);
    window.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchmove', this.onTouchMove);
    window.removeEventListener('touchend', this.onTouchEnd);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('scroll', this.onWindowScroll);
    window.removeEventListener('resize', this.onWindowScroll);
  }

  // STEP 02: Primary trigger after explicit user click
  public openMyLetter(): void {
    this.clearPendingTimers();
    this.updateSnapshot({ state: 'opening-letter' });
    void this.music.start(1800);

    if (this.snapshot.isReducedMotion) {
      this.jumpToChapter('chapter-02');
      return;
    }

    this.delayedTimer = window.setTimeout(() => {
      this.delayedTimer = null;
      this.updateSnapshot({ state: 'autoplay' });
      this.startTicker();
    }, 2200);
  }

  public startManualBrowse(): void {
    this.clearPendingTimers();
    this.stopTicker();
    void this.music.start(1800);
    this.jumpToChapter('chapter-02');
  }

  public pause(): void {
    this.clearPendingTimers();
    this.stopTicker();
    this.updateSnapshot({ state: 'paused' });
  }

  public enterManualMode(): void {
    this.clearPendingTimers();
    this.stopTicker();
    this.updateSnapshot({ state: 'manual' });
  }

  public resume(): void {
    if (this.snapshot.state === 'intro') {
      this.openMyLetter();
      return;
    }
    if (this.snapshot.state === 'completed') {
      this.replay(true);
      return;
    }

    this.clearPendingTimers();
    void this.music.start(1200);
    if (this.snapshot.isReducedMotion) {
      this.updateSnapshot({ state: 'manual' });
      return;
    }

    const nextState: StoryState = this.snapshot.activeChapter === 'chapter-08' ? 'finale' : 'autoplay';
    this.updateSnapshot({ state: nextState });
    this.startTicker();
  }

  public togglePlayPause(): void {
    if (this.snapshot.state === 'autoplay' || this.snapshot.state === 'finale') {
      this.pause();
    } else {
      this.resume();
    }
  }

  public jumpToChapter(chapterId: ChapterId, resumeAutoplayAfter = false): void {
    const el = document.getElementById(chapterId);
    if (!el) return;

    this.clearPendingTimers();
    this.stopTicker();

    if (this.snapshot.isReducedMotion) {
      this.isProgrammaticScroll = true;
      el.scrollIntoView({ behavior: 'auto', block: 'start' });
      this.syncScrollMetrics();
      this.isProgrammaticScroll = false;
      this.updateSnapshot({ state: 'manual', activeChapter: chapterId });
      return;
    }

    this.isProgrammaticScroll = true;
    this.scrollTween = gsap.to(window, {
      duration: 0.9,
      ease: 'power2.inOut',
      scrollTo: { y: el, autoKill: true },
      onUpdate: () => this.syncScrollMetrics(),
      onComplete: () => {
        this.isProgrammaticScroll = false;
        this.scrollTween = null;
        this.syncScrollMetrics();

        if (chapterId === 'chapter-05-video' && !this.snapshot.videoCompleted) {
          this.updateSnapshot({ state: 'video-waiting', activeChapter: chapterId });
          return;
        }

        if (resumeAutoplayAfter) {
          const nextState: StoryState = chapterId === 'chapter-08' ? 'finale' : 'autoplay';
          this.updateSnapshot({ state: nextState, activeChapter: chapterId });
          this.startTicker();
        } else {
          this.updateSnapshot({ state: 'manual', activeChapter: chapterId });
        }
      },
      onInterrupt: () => {
        this.isProgrammaticScroll = false;
        this.scrollTween = null;
        this.updateSnapshot({ state: 'manual' });
      },
    });
  }

  public skipToNextChapter(): void {
    const idx = SCENE_ORDER.indexOf(this.snapshot.activeChapter);
    const nextIdx = Math.min(SCENE_ORDER.length - 1, idx + 1);
    const nextChapter = SCENE_ORDER[nextIdx];
    const shouldResume = this.snapshot.state === 'autoplay' || this.snapshot.state === 'finale';
    this.jumpToChapter(nextChapter, shouldResume);
  }

  // STEP 04: Event-driven HTML5 Video synchronization
  public onVideoPlay(): void {
    this.clearPendingTimers();
    this.stopTicker();
    this.updateSnapshot({ state: 'video-playing', activeChapter: 'chapter-05-video' });
    this.music.duck(true, 500);
  }

  public onVideoPause(): void {
    this.stopTicker();
    if (this.snapshot.state === 'video-playing') {
      this.updateSnapshot({ state: 'video-waiting', activeChapter: 'chapter-05-video' });
    }
  }

  public onVideoEnded(): void {
    this.clearPendingTimers();
    this.stopTicker();
    this.updateSnapshot({
      state: 'video-ended',
      videoCompleted: true,
      activeChapter: 'chapter-05-video',
    });
    this.music.duck(false, 900);

    if (this.snapshot.isReducedMotion) {
      this.updateSnapshot({ state: 'manual' });
      return;
    }

    this.delayedTimer = window.setTimeout(() => {
      this.delayedTimer = null;
      if (this.snapshot.state !== 'video-ended') return;
      this.updateSnapshot({ state: 'autoplay' });
      this.startTicker();
    }, 750);
  }

  public continuePastVideo(): void {
    this.clearPendingTimers();
    this.stopTicker();
    this.updateSnapshot({
      state: 'video-ended',
      videoCompleted: true,
    });
    this.music.duck(false, 900);
    this.jumpToChapter('chapter-06', !this.snapshot.isReducedMotion);
  }

  public replay(autoStartAfter = false): void {
    this.clearPendingTimers();
    this.stopTicker();
    this.music.resetForReplay();
    this.updateSnapshot({
      state: 'intro',
      activeChapter: 'chapter-01',
      videoCompleted: false,
    });

    this.isProgrammaticScroll = true;
    this.scrollTween = gsap.to(window, {
      duration: this.snapshot.isReducedMotion ? 0 : 0.85,
      ease: 'power2.inOut',
      scrollTo: { y: 0, autoKill: false },
      onUpdate: () => this.syncScrollMetrics(),
      onComplete: () => {
        this.isProgrammaticScroll = false;
        this.scrollTween = null;
        this.syncScrollMetrics();
        if (autoStartAfter) {
          this.openMyLetter();
        }
      },
    });
  }
}

export const storyController = new StoryController(musicController);