import { useCallback, useEffect, useRef, useState } from 'react';
import { useMotionValue, useSpring } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { FilmHud } from './components/FilmHud';
import { Opening, type OpeningStage } from './components/Opening';
import { WorldCanvas } from './components/WorldCanvas';
import { AUDIO_TRACKS } from './content/assets';
import { STORY_CHAPTERS } from './content/story';
import { useReducedMotion } from './hooks/useReducedMotion';

type AppStage = OpeningStage | 'film';

export default function App() {
  const [stage, setStage] = useState<AppStage>('sealed');
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [musicOn, setMusicOn] = useState(true);
  const reducedMotion = useReducedMotion();
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrackRef = useRef<string>('');

  // Plays intro track on envelope/letter and switches cleanly to story track in chapters
  const playTrack = useCallback(
    (track: 'intro' | 'story') => {
      const audio = audioRef.current;
      if (!audio) return;
      const src = AUDIO_TRACKS[track];
      if (currentTrackRef.current !== src) {
        currentTrackRef.current = src;
        audio.src = src;
        audio.loop = true;
      }
      audio.volume = track === 'intro' ? 0.35 : 0.45;
      if (musicOn) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    },
    [musicOn]
  );

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!musicOn) {
      audio.pause();
      return;
    }
    if (currentTrackRef.current) {
      audio.play().catch(() => {});
    }
  }, [musicOn]);

  const rawProgress = useMotionValue(0);
  const smoothProgress = useSpring(rawProgress, {
    stiffness: reducedMotion ? 1000 : 75,
    damping: reducedMotion ? 100 : 24,
    restDelta: 0.0005,
  });

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'mouse') return;
      pointerX.set((e.clientX / window.innerWidth) * 2 - 1);
      pointerY.set((e.clientY / window.innerHeight) * 2 - 1);
    },
    [pointerX, pointerY]
  );

  // Warm browser cache with all lightweight WebP scene assets while user reads envelope/letter
  useEffect(() => {
    const urls = new Set<string>();
    STORY_CHAPTERS.forEach((ch) => {
      urls.add(ch.backdrop);
      urls.add(ch.couplePortrait);
      if (ch.soloLeft) urls.add(ch.soloLeft);
      if (ch.soloRight) urls.add(ch.soloRight);
      ch.props.forEach((p) => urls.add(p.src));
    });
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

  // Keyboard navigation while in film stage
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

  // Smooth auto-play through the 3D world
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
        el.scrollTop += dt * 110;
        rafId = requestAnimationFrame(step);
      } else {
        setAutoPlay(false);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [stage, autoPlay]);

  const handleStartFilm = useCallback(() => {
    rawProgress.set(0);
    setActiveIndex(0);
    setAutoPlay(false);
    setStage('film');
    playTrack('story');
    window.requestAnimationFrame(() => {
      if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
    });
  }, [rawProgress, playTrack]);

  const handleReplay = useCallback(() => {
    setAutoPlay(false);
    setStage('sealed');
    playTrack('intro');
  }, [playTrack]);

  return (
    <div
      onPointerMove={handlePointerMove}
      className="fixed inset-0 w-screen h-[100dvh] overflow-hidden select-none bg-[#0D1020]"
    >
      <audio ref={audioRef} preload="none" />

      <button
        type="button"
        onClick={() => {
          const next = !musicOn;
          setMusicOn(next);
          if (next) playTrack(stage === 'film' ? 'story' : 'intro');
        }}
        aria-label={musicOn ? 'Matikan musik' : 'Nyalakan musik'}
        className="fixed top-7 left-5 z-[60] inline-flex items-center gap-1.5 rounded-full bg-black/38 backdrop-blur-md border border-white/20 px-3 py-1.5 text-[10px] tracking-[0.1em] uppercase text-white/90 hover:bg-black/55 cursor-pointer transition-colors"
      >
        {musicOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
        <span className="hidden sm:inline">{musicOn ? 'Musik' : 'Mati'}</span>
      </button>

      {stage !== 'film' && (
        <Opening
          stage={stage}
          onOpenEnvelope={() => {
            if (stage === 'sealed') {
              playTrack('intro');
              setStage('opening');
            }
          }}
          onStartFilm={handleStartFilm}
          onCloseLetter={handleReplay}
        />
      )}

      {stage === 'film' && (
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
          <div style={{ height: `${STORY_CHAPTERS.length * 100}vh` }} className="relative w-full">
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
    </div>
  );
}
