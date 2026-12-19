import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { ArrowDown, Film, Pause, Play, PlayCircle } from 'lucide-react';
import { AmbientParticles } from '../components/motion/AmbientParticles';
import { KineticText } from '../components/motion/KineticText';
import { STORY_CONTENT } from '../content/storyContent';
import { useStoryController } from '../hooks/useStoryController';

gsap.registerPlugin(ScrollTrigger);

const FALLBACK_REEL_DURATION_MS = 6000;

export function Chapter05bVideoMemory() {
  const { snapshot, controller } = useStoryController();
  const sectionRef = useRef<HTMLElement>(null);
  const frameWrapRef = useRef<HTMLDivElement>(null);
  const glowLeftRef = useRef<HTMLDivElement>(null);
  const glowRightRef = useRef<HTMLDivElement>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const reelIntervalRef = useRef<number | null>(null);
  const reelElapsedRef = useRef(0);

  const [videoStarted, setVideoStarted] = useState(false);
  const [usingFallbackReel, setUsingFallbackReel] = useState(false);
  const [reelPaused, setReelPaused] = useState(false);
  const [reelProgress, setReelProgress] = useState(0);

  const { videoMemory } = STORY_CONTENT;

  const clearFallbackReel = () => {
    if (reelIntervalRef.current !== null) {
      window.clearInterval(reelIntervalRef.current);
      reelIntervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearFallbackReel();
  }, []);

  // Reset local video state when story resets to intro (Replay)
  useEffect(() => {
    if (snapshot.state === 'intro') {
      clearFallbackReel();
      setVideoStarted(false);
      setUsingFallbackReel(false);
      setReelPaused(false);
      setReelProgress(0);
      reelElapsedRef.current = 0;
      if (videoRef.current) {
        videoRef.current.pause();
        try {
          videoRef.current.currentTime = 0;
        } catch {
          // Ignore if metadata not loaded.
        }
      }
    }
  }, [snapshot.state]);

  // 3D Cinema Frame perspective approach & warm light parallax
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 768px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const isDesktop = Boolean(context.conditions?.isDesktop);
        const reduceMotion = Boolean(context.conditions?.reduceMotion);
        if (reduceMotion) return;

        const depth = isDesktop ? 1 : 0.45;

        if (frameWrapRef.current) {
          gsap.fromTo(
            frameWrapRef.current,
            { rotateX: 11 * depth, scale: 0.92, y: 36 * depth, opacity: 0.4 },
            {
              rotateX: 0,
              scale: 1,
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 84%',
                end: 'top 28%',
                scrub: 0.85,
              },
            }
          );
        }

        if (glowLeftRef.current) {
          gsap.to(glowLeftRef.current, {
            y: -60 * depth,
            x: 30 * depth,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.9,
            },
          });
        }
        if (glowRightRef.current) {
          gsap.to(glowRightRef.current, {
            y: 60 * depth,
            x: -30 * depth,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.9,
            },
          });
        }
      },
      sectionRef
    );

    return () => mm.revert();
  }, []);

  const runFallbackTick = () => {
    clearFallbackReel();
    reelIntervalRef.current = window.setInterval(() => {
      reelElapsedRef.current += 100;
      const ratio = Math.min(1, reelElapsedRef.current / FALLBACK_REEL_DURATION_MS);
      setReelProgress(ratio);
      if (reelElapsedRef.current >= FALLBACK_REEL_DURATION_MS) {
        clearFallbackReel();
        setUsingFallbackReel(false);
        setVideoStarted(false);
        setReelProgress(0);
        controller.onVideoEnded();
      }
    }, 100);
  };

  const startFallbackReel = () => {
    setUsingFallbackReel(true);
    setVideoStarted(true);
    setReelPaused(false);
    reelElapsedRef.current = 0;
    setReelProgress(0);
    controller.onVideoPlay();
    runFallbackTick();
  };

  const handleToggleFallbackReelPause = () => {
    if (!usingFallbackReel) return;
    if (reelPaused) {
      setReelPaused(false);
      controller.onVideoPlay();
      runFallbackTick();
    } else {
      setReelPaused(true);
      clearFallbackReel();
      controller.onVideoPause();
    }
  };

  const handlePlayMemory = () => {
    const video = videoRef.current;
    if (!video) {
      startFallbackReel();
      return;
    }

    setVideoStarted(true);
    video.controls = true;
    controller.onVideoPlay();
    void video.play().catch(() => {
      startFallbackReel();
    });
  };

  const handleContinueStory = () => {
    clearFallbackReel();
    setUsingFallbackReel(false);
    setVideoStarted(false);
    setReelPaused(false);
    setReelProgress(0);
    if (videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
    controller.continuePastVideo();
  };

  return (
    <section
      id="chapter-05-video"
      ref={sectionRef}
      className="relative min-h-[100dvh] flex flex-col items-center justify-center px-4 sm:px-6 py-24 bg-light-surface-container-low overflow-hidden"
    >
      <div className="absolute inset-0 film-grain pointer-events-none" aria-hidden="true" />
      <AmbientParticles variant="warm" className="opacity-70" />

      {/* Multi-Layer Ambient Bokeh Depth */}
      <div
        ref={glowLeftRef}
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/4 w-96 h-96 rounded-full bg-muted-blush/45 blur-3xl will-change-transform"
      />
      <div
        ref={glowRightRef}
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-1/4 w-96 h-96 rounded-full bg-soft-champagne/55 blur-3xl will-change-transform"
      />

      <div className="relative z-10 w-full max-w-3xl mx-auto text-center flex flex-col items-center gap-6 perspective-scene">
        <header className="flex flex-col items-center gap-2 max-w-xl">
          <span className="inline-flex items-center gap-1.5 font-label text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-light-primary">
            <Film className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{videoMemory.label}</span>
          </span>
          <KineticText as="h2" mode="scrub" text={videoMemory.title} className="font-display text-3xl sm:text-4xl md:text-5xl font-medium text-light-on-surface text-balance" />
          <KineticText as="p" mode="trigger" text={videoMemory.subtitle} className="font-body text-sm sm:text-base text-light-on-surface-variant leading-relaxed" />
        </header>

        {/* 3D Framed Cinema Screen */}
        <div
          ref={frameWrapRef}
          className="relative w-full p-2 sm:p-3 rounded-2xl bg-gradient-to-b from-warm-ivory via-soft-champagne/60 to-warm-ivory border border-soft-gold/55 shadow-[0_28px_70px_rgba(62,44,40,0.20)] will-change-transform"
        >
          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-dark-surface border border-dark-outline-variant/60">
            <video
              ref={videoRef}
              poster={videoMemory.posterUrl}
              playsInline
              preload="metadata"
              onPlay={() => controller.onVideoPlay()}
              onPause={(e) => {
                if (!e.currentTarget.ended) controller.onVideoPause();
              }}
              onEnded={() => {
                setVideoStarted(false);
                controller.onVideoEnded();
              }}
              className="w-full h-full object-cover"
            >
              <source src={videoMemory.videoUrl} type="video/mp4" />
            </video>

            {/* Graceful Animated Film-Reel Fallback until real MP4 is placed in public/videos/our-memory.mp4 */}
            {usingFallbackReel && (
              <div className="absolute inset-0 bg-dark-surface flex flex-col items-center justify-center p-6 text-center">
                <img
                  src={videoMemory.fallbackReelImage}
                  alt="Moving memory reel"
                  className="absolute inset-0 w-full h-full object-cover opacity-50 transition-transform duration-[6000ms] ease-out scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-surface via-dark-surface/55 to-dark-surface/35" />
                <div className="relative z-10 max-w-md flex flex-col items-center gap-3">
                  <span className="font-label text-[11px] font-semibold uppercase tracking-[0.22em] text-dark-primary">
                    Memory Reel Playing
                  </span>
                  <p className="font-headline text-lg sm:text-2xl italic text-dark-on-surface leading-snug">
                    {videoMemory.fallbackReelCaption}
                  </p>
                  <div className="w-48 h-1.5 rounded-full bg-dark-surface-container overflow-hidden mt-1">
                    <div
                      className="h-full bg-dark-primary origin-left transition-transform duration-100"
                      style={{ transform: `scaleX(${reelProgress})` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleFallbackReelPause}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant font-label text-xs uppercase tracking-wider cursor-pointer"
                  >
                    {reelPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    <span>{reelPaused ? 'Resume Reel' : 'Pause Reel'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Poster Overlay & Strict User-Initiated Play Trigger */}
            {!videoStarted && !usingFallbackReel && (
              <div className="absolute inset-0 bg-dark-surface/55 flex flex-col items-center justify-center gap-4 p-6 backdrop-blur-[2px]">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handlePlayMemory}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-warm-ivory text-light-on-surface font-label text-xs font-semibold uppercase tracking-[0.18em] shadow-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary"
                >
                  <PlayCircle className="w-5 h-5 text-light-primary" aria-hidden="true" />
                  <span>Play Memory</span>
                </motion.button>
                <span className="px-4 py-1 rounded-full bg-dark-surface/85 font-label text-[11px] uppercase tracking-widest text-dark-on-surface">
                  Soundtrack gently pauses while you watch
                </span>
              </div>
            )}
          </div>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleContinueStory}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-light-outline-variant bg-warm-ivory text-light-on-surface font-label text-xs font-semibold uppercase tracking-wider hover:bg-light-secondary-container transition-colors cursor-pointer"
        >
          <span>Continue Story</span>
          <ArrowDown className="w-4 h-4" aria-hidden="true" />
        </motion.button>
      </div>
    </section>
  );
}