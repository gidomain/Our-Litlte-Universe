import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Mail, Pause, Play, PlayCircle, RotateCcw, Sparkles } from 'lucide-react';
import { StoryDock } from './components/controls/StoryDock';
import { FloatingChapterNav } from './components/navigation/FloatingChapterNav';
import { ReadingProgressBar } from './components/navigation/ReadingProgressBar';
import { STORY_CONTENT } from './content/storyContent';
import { useStoryController } from './hooks/useStoryController';

const FALLBACK_REEL_DURATION_MS = 6000;

export default function App() {
  const { snapshot, controller } = useStoryController(true);

  const videoRef = useRef<HTMLVideoElement>(null);
  const reelIntervalRef = useRef<number | null>(null);
  const reelElapsedRef = useRef(0);

  const [videoStarted, setVideoStarted] = useState(false);
  const [usingFallbackReel, setUsingFallbackReel] = useState(false);
  const [reelPaused, setReelPaused] = useState(false);
  const [reelProgress, setReelProgress] = useState(0);

  const clearFallbackReel = () => {
    if (reelIntervalRef.current !== null) {
      window.clearInterval(reelIntervalRef.current);
      reelIntervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearFallbackReel();
  }, []);

  // Reset local video state when user clicks Replay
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

  const startFallbackReel = () => {
    clearFallbackReel();
    setUsingFallbackReel(true);
    setVideoStarted(true);
    setReelPaused(false);
    reelElapsedRef.current = 0;
    setReelProgress(0);
    controller.onVideoPlay();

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

  const handleToggleFallbackReelPause = () => {
    if (!usingFallbackReel) return;
    if (reelPaused) {
      setReelPaused(false);
      controller.onVideoPlay();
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
      // Fallback smoothly when /videos/our-memory.mp4 is not uploaded yet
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

  const {
    opening,
    openingLetter,
    memoriesHeader,
    loveNotesHeader,
    galleryHeader,
    videoMemory,
    surprise,
    birthdayWish,
    finalLetter,
  } = STORY_CONTENT;

  return (
    <div className="relative bg-light-surface text-light-on-surface">
      <ReadingProgressBar />
      <FloatingChapterNav />
      <StoryDock />

      <main>
        {/* CHAPTER 01: Sealed Entry (No autoplay or audio before click) */}
        <section
          id="chapter-01"
          className="relative min-h-[100dvh] flex flex-col items-center justify-center px-6 pt-24 pb-24 text-center gap-5 overflow-hidden"
        >
          <div className="absolute inset-0 film-grain pointer-events-none" aria-hidden="true" />
          <span className="font-label text-xs uppercase tracking-[0.2em] text-light-primary">
            {opening.eyebrow}
          </span>
          <h1 className="font-display text-4xl md:text-6xl font-medium text-balance">
            {opening.headline}
          </h1>
          <p className="font-body text-base md:text-lg text-light-on-surface-variant max-w-xl">
            {opening.subheadline}
          </p>

          <div className="w-full max-w-md rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-6 shadow-md flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-light-secondary-container border-2 border-soft-gold flex items-center justify-center">
              <span className="font-script text-xl text-light-primary">{openingLetter.sealText}</span>
            </div>
            <p className="font-title text-xl">{opening.envelopeTitle}</p>
            <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
              {opening.envelopeNote}
            </p>
          </div>

          <div className="flex flex-col items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => controller.openMyLetter()}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-light-primary text-light-on-primary font-label text-xs font-semibold uppercase tracking-[0.18em] shadow-md hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>{opening.primaryCta}</span>
            </button>
            <button
              type="button"
              onClick={() => controller.startManualBrowse()}
              className="font-label text-xs uppercase tracking-widest text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
            >
              {opening.secondaryCta}
            </button>
          </div>
        </section>

        {/* CHAPTER 02 */}
        <section
          id="chapter-02"
          className="min-h-[100dvh] flex flex-col items-center justify-center px-6 py-24 bg-light-surface-container-low border-t border-light-outline-variant/50 text-center gap-4"
        >
          <span className="font-label text-xs uppercase tracking-[0.2em] text-light-primary">
            {openingLetter.eyebrow}
          </span>
          <h2 className="font-display text-3xl md:text-5xl">{openingLetter.title}</h2>
          <p className="font-headline text-xl italic max-w-xl">{openingLetter.quote}</p>
          <p className="font-body text-sm text-light-on-surface-variant max-w-lg">
            (Phase 3 Core Engine Test Anchor — animasi 3D amplop masuk di Phase 4A)
          </p>
        </section>

        {/* CHAPTER 03 */}
        <section
          id="chapter-03"
          className="min-h-[100dvh] flex flex-col items-center justify-center px-6 py-24 bg-light-surface border-t border-light-outline-variant/40 text-center gap-4"
        >
          <span className="font-label text-xs uppercase tracking-[0.2em] text-light-primary">
            {memoriesHeader.eyebrow}
          </span>
          <h2 className="font-display text-3xl md:text-5xl max-w-2xl">{memoriesHeader.title}</h2>
          <p className="font-body text-base text-light-on-surface-variant max-w-xl">
            {memoriesHeader.subtitle}
          </p>
        </section>

        {/* CHAPTER 04 */}
        <section
          id="chapter-04"
          className="min-h-[100dvh] flex flex-col items-center justify-center px-6 py-24 bg-light-surface-container-low border-t border-light-outline-variant/40 text-center gap-4"
        >
          <span className="font-label text-xs uppercase tracking-[0.2em] text-light-primary">
            {loveNotesHeader.eyebrow}
          </span>
          <h2 className="font-display text-3xl md:text-5xl max-w-2xl">{loveNotesHeader.title}</h2>
          <p className="font-body text-base text-light-on-surface-variant max-w-xl">
            {loveNotesHeader.subtitle}
          </p>
        </section>

        {/* CHAPTER 05 */}
        <section
          id="chapter-05"
          className="min-h-[100dvh] flex flex-col items-center justify-center px-6 py-24 bg-light-surface border-t border-light-outline-variant/40 text-center gap-4"
        >
          <span className="font-label text-xs uppercase tracking-[0.2em] text-light-primary">
            {galleryHeader.eyebrow}
          </span>
          <h2 className="font-display text-3xl md:text-5xl max-w-2xl">{galleryHeader.title}</h2>
        </section>

        {/* CHAPTER 05B: VIDEO MEMORY (Event-Driven Pause / Play / Auto-Resume) */}
        <section
          id="chapter-05-video"
          className="min-h-[100dvh] flex flex-col items-center justify-center px-6 py-24 bg-light-surface-container-low border-t border-light-outline-variant/50 text-center gap-6"
        >
          <div className="flex flex-col items-center gap-2 max-w-xl">
            <span className="font-label text-xs uppercase tracking-[0.2em] text-light-primary">
              {videoMemory.label}
            </span>
            <h2 className="font-display text-3xl md:text-5xl">{videoMemory.title}</h2>
            <p className="font-body text-sm md:text-base text-light-on-surface-variant">
              {videoMemory.subtitle}
            </p>
          </div>

          <div className="relative w-full max-w-3xl aspect-video rounded-2xl overflow-hidden bg-dark-surface border border-light-outline-variant shadow-xl">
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

            {/* Fallback Reel when /videos/our-memory.mp4 is not uploaded yet */}
            {usingFallbackReel && (
              <div className="absolute inset-0 bg-dark-surface flex flex-col items-center justify-center p-6 text-center">
                <img
                  src={videoMemory.fallbackReelImage}
                  alt="Fallback memory reel"
                  className="absolute inset-0 w-full h-full object-cover opacity-45"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-surface via-dark-surface/60 to-dark-surface/40" />
                <div className="relative z-10 max-w-md flex flex-col items-center gap-3">
                  <span className="font-label text-xs uppercase tracking-[0.2em] text-dark-primary">
                    Placeholder Memory Reel (6s)
                  </span>
                  <p className="font-headline text-xl italic text-dark-on-surface">
                    {videoMemory.fallbackReelCaption}
                  </p>
                  <div className="w-48 h-1.5 rounded-full bg-dark-surface-container overflow-hidden">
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

            {/* Poster Overlay (Strict User-Initiated Play) */}
            {!videoStarted && !usingFallbackReel && (
              <div className="absolute inset-0 bg-dark-surface/55 flex flex-col items-center justify-center gap-4 p-6 backdrop-blur-[2px]">
                <button
                  type="button"
                  onClick={handlePlayMemory}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-light-surface text-light-on-surface font-label text-xs font-semibold uppercase tracking-[0.18em] shadow-xl hover:scale-105 transition-transform cursor-pointer"
                >
                  <PlayCircle className="w-5 h-5 text-light-primary" aria-hidden="true" />
                  <span>Play Memory</span>
                </button>
                <span className="px-4 py-1 rounded-full bg-dark-surface/85 font-label text-[11px] uppercase tracking-widest text-dark-on-surface">
                  Soundtrack gently pauses while you watch
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleContinueStory}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-xs uppercase tracking-wider hover:bg-light-secondary-container transition-colors cursor-pointer"
          >
            <span>Continue Story</span>
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </button>
        </section>

        {/* CHAPTER 06 */}
        <section
          id="chapter-06"
          className="min-h-[100dvh] flex flex-col items-center justify-center px-6 py-24 bg-light-surface-container border-t border-light-outline-variant/50 text-center gap-4"
        >
          <span className="font-label text-xs uppercase tracking-[0.2em] text-light-on-surface-variant">
            {surprise.eyebrow}
          </span>
          <h2 className="font-display text-3xl md:text-5xl">{surprise.title}</h2>
          <p className="font-script text-2xl text-light-primary">{surprise.whisper}</p>
        </section>

        {/* CHAPTER 07 */}
        <section
          id="chapter-07"
          className="min-h-[100dvh] flex flex-col items-center justify-center px-6 py-24 bg-dark-surface text-dark-on-surface text-center gap-5"
        >
          <Sparkles className="w-5 h-5 text-dark-primary" aria-hidden="true" />
          <span className="font-label text-xs uppercase tracking-[0.2em] text-dark-primary">
            {birthdayWish.eyebrow}
          </span>
          <h2 className="font-display text-3xl md:text-5xl max-w-2xl">{birthdayWish.headline}</h2>
          <p className="font-headline text-xl italic text-dark-primary max-w-xl">
            {birthdayWish.closingLine}
          </p>
        </section>

        {/* CHAPTER 08 */}
        <section
          id="chapter-08"
          className="min-h-[100dvh] flex flex-col items-center justify-center px-6 pt-24 pb-32 bg-dark-surface text-dark-on-surface border-t border-dark-outline-variant/40 text-center gap-5"
        >
          <span className="font-label text-xs uppercase tracking-[0.2em] text-dark-primary">
            {finalLetter.eyebrow}
          </span>
          <h2 className="font-display text-4xl md:text-6xl max-w-2xl">{finalLetter.headline}</h2>
          <p className="font-body text-base text-dark-on-surface-variant max-w-xl">
            {finalLetter.subtitle}
          </p>
          <div className="pt-4 flex flex-col items-center gap-1">
            <p className="font-label text-xs uppercase tracking-[0.2em] text-dark-primary">
              {finalLetter.signatureTop}
            </p>
            <p className="font-label text-xs uppercase tracking-[0.2em] text-dark-on-surface-variant">
              {finalLetter.signatureBottom}
            </p>
          </div>
          {snapshot.state === 'completed' && (
            <button
              type="button"
              onClick={() => controller.replay(false)}
              className="mt-4 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-dark-primary text-dark-on-primary font-label text-xs font-semibold uppercase tracking-widest cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Replay Our Story</span>
            </button>
          )}
        </section>
      </main>
    </div>
  );
}