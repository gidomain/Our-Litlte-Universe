import { useCallback, useEffect, useRef, useState } from 'react';
import { useMotionValue, useSpring } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { AtmosphereOverlay } from './components/AtmosphereOverlay';
import { FilmHud } from './components/FilmHud';
import { Opening, type OpeningStage } from './components/Opening';
import { PaperPlaneTransition } from './components/PaperPlaneTransition';
import { WorldCanvas } from './components/WorldCanvas';
import { AUDIO_TRACKS, PHOTO_ASSETS } from './content/assets';
import { STORY_CHAPTERS } from './content/story';
import { useReducedMotion } from './hooks/useReducedMotion';

type AppStage = OpeningStage | 'transition' | 'film';

const INTRO_VOL = 0.36;
const STORY_VOL = 0.44;

export default function App() {
  const [stage, setStage] = useState<AppStage>('sealed');
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [musicOn, setMusicOn] = useState(true);
  const reducedMotion = useReducedMotion();
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const introAudioRef = useRef<HTMLAudioElement | null>(null);
  const storyAudioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const startedRef = useRef(false);
  const [worldMounted, setWorldMounted] = useState(false);

  const rawProgress = useMotionValue(0);
  const smoothProgress = useSpring(rawProgress, {
    stiffness: reducedMotion ? 1000 : 52,
    damping: reducedMotion ? 100 : 24,
    restDelta: 0.0005,
  });

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const cancelFade = () => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  };

  /** Smoothly crossfades volume using setInterval so it stays steady even during WebGL mount. */
  const crossfadeAudio = useCallback(
    (to: 'intro' | 'story', durationMs = 4200) => {
      const intro = introAudioRef.current;
      const story = storyAudioRef.current;
      if (!intro || !story) return;

      cancelFade();
      startedRef.current = true;
      if (!musicOn) {
        intro.pause();
        story.pause();
        return;
      }

      const incoming = to === 'intro' ? intro : story;
      const outgoing = to === 'intro' ? story : intro;
      const targetInVol = to === 'intro' ? INTRO_VOL : STORY_VOL;
      const startOutVol = outgoing.paused ? 0 : outgoing.volume;
      const startInVol = incoming.paused ? 0 : incoming.volume;

      if (incoming.paused) {
        incoming.volume = 0;
        incoming.play().catch(() => {});
      }

      const t0 = performance.now();
      fadeTimerRef.current = window.setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / durationMs);
        const ease = 0.5 - 0.5 * Math.cos(Math.PI * k);
        incoming.volume = startInVol + (targetInVol - startInVol) * ease;
        outgoing.volume = Math.max(0, startOutVol * (1 - ease));

        if (k >= 1) {
          cancelFade();
          if (!outgoing.paused) outgoing.pause();
        }
      }, 45);
    },
    [musicOn]
  );

  useEffect(() => {
    return () => cancelFade();
  }, []);

  // Only handle manual mute/unmute toggle here (never interrupt an active stage crossfade!)
  useEffect(() => {
    const intro = introAudioRef.current;
    const story = storyAudioRef.current;
    if (!intro || !story) return;
    if (!musicOn) {
      cancelFade();
      intro.pause();
      story.pause();
    } else if (startedRef.current && fadeTimerRef.current === null) {
      const active = stage === 'film' || stage === 'transition' ? story : intro;
      active.volume = stage === 'film' || stage === 'transition' ? STORY_VOL : INTRO_VOL;
      active.play().catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [musicOn]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'mouse') return;
      pointerX.set((e.clientX / window.innerWidth) * 2 - 1);
      pointerY.set((e.clientY / window.innerHeight) * 2 - 1);
    },
    [pointerX, pointerY]
  );

  // Warm browser cache with all lightweight WebP scene assets & 22 real memories
  useEffect(() => {
    const urls = new Set<string>();
    STORY_CHAPTERS.forEach((ch) => {
      urls.add(ch.backdrop);
      urls.add(ch.couplePortrait);
      if (ch.soloLeft) urls.add(ch.soloLeft);
      if (ch.soloRight) urls.add(ch.soloRight);
      ch.props.forEach((p) => urls.add(p.src));
    });
    PHOTO_ASSETS.forEach((p) => urls.add(p.src));
    urls.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  }, []);

  // Envelope sealed -> opening -> letter transition
  useEffect(() => {
    if (stage !== 'opening') return;
    const timer = window.setTimeout(() => setStage('letter'), reducedMotion ? 200 : 1350);
    return () => window.clearTimeout(timer);
  }, [stage, reducedMotion]);

  const handleScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll > 0) {
      rawProgress.set(Math.max(0, Math.min(1, el.scrollTop / maxScroll)));
    }
  }, [rawProgress]);

  const jumpToChapter = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(STORY_CHAPTERS.length - 1, idx));
      setAutoPlay(false);
      const el = scrollerRef.current;
      if (el) {
        const maxScroll = el.scrollHeight - el.clientHeight;
        const targetTop = (clamped / (STORY_CHAPTERS.length - 1)) * maxScroll;
        el.scrollTo({ top: targetTop, behavior: reducedMotion ? 'auto' : 'smooth' });
      }
      rawProgress.set(clamped / (STORY_CHAPTERS.length - 1));
      setActiveIndex(clamped);
    },
    [rawProgress, reducedMotion]
  );

  useEffect(() => {
    if (stage !== 'film') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        jumpToChapter(activeIndex + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        jumpToChapter(activeIndex - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        jumpToChapter(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        jumpToChapter(STORY_CHAPTERS.length - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        setAutoPlay((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, activeIndex, jumpToChapter]);

  // Relaxed auto-play pace so reading & music flow emotionally
  useEffect(() => {
    if (stage !== 'film' || !autoPlay) return;
    const el = scrollerRef.current;
    if (!el) return;

    let rafId = 0;
    let lastTs = 0;
    const step = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      const maxScroll = el.scrollHeight - el.clientHeight;
      if (el.scrollTop < maxScroll - 2) {
        el.scrollTop += dt * 62;
        rafId = requestAnimationFrame(step);
      } else {
        setAutoPlay(false);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [stage, autoPlay]);

  // Delay mounting the heavy WebGL world until 1.8s into the transition
  // so the letter-fold animation runs smoothly at 60 FPS without main-thread stalls.
  useEffect(() => {
    if (stage !== 'transition') return;
    const id = window.setTimeout(() => setWorldMounted(true), 1800);
    return () => window.clearTimeout(id);
  }, [stage]);

  const handleStartFilm = useCallback(() => {
    rawProgress.set(0);
    setActiveIndex(0);
    setAutoPlay(false);
    setWorldMounted(false);
    // Always play the requested letter-fold -> paper-plane transition and smooth 4.5s crossfade
    crossfadeAudio('story', 4500);
    setStage('transition');
  }, [rawProgress, crossfadeAudio]);

  const handleTransitionComplete = useCallback(() => {
    setWorldMounted(true);
    setStage('film');
    window.requestAnimationFrame(() => {
      if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
    });
  }, []);

  const handleReplay = useCallback(() => {
    setAutoPlay(false);
    setStage('sealed');
    crossfadeAudio('intro', 1600);
  }, [crossfadeAudio]);

  return (
    <div
      onPointerMove={handlePointerMove}
      className="fixed inset-0 w-screen h-[100dvh] overflow-hidden select-none bg-[#0D1020]"
    >
      <audio ref={introAudioRef} src={AUDIO_TRACKS.intro} loop preload="auto" />
      <audio ref={storyAudioRef} src={AUDIO_TRACKS.story} loop preload="auto" />

      <AtmosphereOverlay />

      <button
        type="button"
        onClick={() => setMusicOn((prev) => !prev)}
        aria-label={musicOn ? 'Matikan musik' : 'Nyalakan musik'}
        className="fixed top-7 left-5 z-[80] inline-flex items-center gap-1.5 rounded-full bg-black/38 backdrop-blur-md border border-white/20 px-3 py-1.5 text-[10px] tracking-[0.1em] uppercase text-white/90 hover:bg-black/55 cursor-pointer transition-colors"
      >
        {musicOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
        <span className="hidden sm:inline">{musicOn ? 'Musik' : 'Mati'}</span>
      </button>

      {(stage === 'sealed' || stage === 'opening' || stage === 'letter') && (
        <Opening
          stage={stage}
          onOpenEnvelope={() => {
            if (stage === 'sealed') {
              crossfadeAudio('intro', 1100);
              setStage('opening');
            }
          }}
          onStartFilm={handleStartFilm}
          onCloseLetter={handleReplay}
        />
      )}

      {/* Mount 3D world smoothly after the letter finishes folding into the paper plane */}
      {(stage === 'film' || (stage === 'transition' && worldMounted)) && (
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          onWheel={() => {
            if (autoPlay) setAutoPlay(false);
          }}
          onTouchStart={() => {
            if (autoPlay) setAutoPlay(false);
          }}
          className="fixed inset-0 z-40 overflow-y-auto overflow-x-hidden bg-[#0D1020] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          <div style={{ height: `${STORY_CHAPTERS.length * 240}vh` }} className="relative w-full">
            <div className="sticky top-0 w-full h-[100dvh] overflow-hidden">
              <WorldCanvas
                progress={smoothProgress}
                pointerX={pointerX}
                pointerY={pointerY}
                activeChapterIndex={activeIndex}
                onChapterChange={setActiveIndex}
              />
              <FilmHud
                chapters={STORY_CHAPTERS}
                activeIndex={activeIndex}
                progress={smoothProgress}
                autoPlay={autoPlay}
                onToggleAuto={() => setAutoPlay((p) => !p)}
                onJumpTo={jumpToChapter}
                onReplay={handleReplay}
              />
            </div>
          </div>
        </div>
      )}

      {stage === 'transition' && (
        <PaperPlaneTransition onComplete={handleTransitionComplete} />
      )}
    </div>
  );
}
