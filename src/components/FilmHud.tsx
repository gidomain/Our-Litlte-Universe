import { AnimatePresence, motion, type MotionValue } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import type { StoryChapter } from '../content/story';

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const;

interface FilmHudProps {
  chapters: StoryChapter[];
  activeIndex: number;
  progress: MotionValue<number>;
  autoPlay: boolean;
  onToggleAuto: () => void;
  onJumpTo: (index: number) => void;
  onReplay: () => void;
}

export function FilmHud({
  chapters,
  activeIndex,
  progress,
  autoPlay,
  onToggleAuto,
  onJumpTo,
  onReplay,
}: FilmHudProps) {
  const chapter = chapters[activeIndex] ?? chapters[0];
  const isLight = chapter.tone === 'light';
  const isFinale = activeIndex === chapters.length - 1;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between">
      {/* Top progress bar */}
      <div className="relative pt-4 px-5 flex items-center justify-between">
        <div className="absolute top-0 inset-x-0 h-14 bg-gradient-to-b from-black/38 to-transparent" />
        <div className="relative z-10 w-full h-[3px] rounded-full bg-white/25 overflow-hidden">
          <motion.div
            style={{ scaleX: progress, transformOrigin: 'left center' }}
            className="h-full w-full rounded-full bg-gradient-to-r from-[#7CECE0] via-[#F9D8E6] to-[#F5C69A] will-change-transform"
          />
        </div>
      </div>

      {/* Subtle status pill */}
      <div className="absolute top-7 right-5 z-10 rounded-full bg-black/38 backdrop-blur-md border border-white/18 px-3 py-1 text-[10px] tracking-[0.12em] uppercase text-white/88">
        {String(activeIndex + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')} · 2.5D Hybrid 3D
      </div>

      {/* Kinetic Typography + Controls */}
      <div className="relative px-4 sm:px-6 pb-5 sm:pb-7 [@media(max-height:500px)]:pb-2.5 flex flex-col items-center text-center">
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-72 [@media(max-height:500px)]:h-40 bg-gradient-to-t ${
            isLight
              ? 'from-[#221729]/82 via-[#221729]/42 to-transparent'
              : 'from-[#161324]/86 via-[#161324]/44 to-transparent'
          }`}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={chapter.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.52, ease: EASE_CINEMA }}
            className="relative z-10 max-w-2xl mx-auto mb-5 [@media(max-height:500px)]:mb-2 [@media(max-height:500px)]:max-w-xl"
          >
            <p className="text-[10px] sm:text-[11px] font-medium tracking-[0.28em] uppercase text-[#9AF3E9] drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] mb-1 [@media(max-height:500px)]:mb-0.5 [@media(max-height:500px)]:text-[9px]">
              {chapter.label}
            </p>
            <h2 className="font-display font-medium text-3xl sm:text-5xl [@media(max-height:500px)]:text-2xl text-[#FFFBF7] drop-shadow-[0_4px_20px_rgba(0,0,0,0.75)] leading-[1.12]">
              {chapter.title}
            </h2>
            {/* Delicate hand-drawn SVG underline flourish */}
            <svg
              viewBox="0 0 180 12"
              aria-hidden="true"
              className="mx-auto my-1.5 [@media(max-height:500px)]:my-0.5 w-32 sm:w-40 [@media(max-height:500px)]:w-24 h-3 text-[#F3CBA3]"
            >
              <motion.path
                d="M10 7 Q 90 1 170 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.9 }}
                transition={{ duration: 0.95, delay: 0.12, ease: EASE_CINEMA }}
              />
            </svg>
            <p className="text-sm sm:text-[15.5px] [@media(max-height:500px)]:text-[11.5px] leading-[1.7] [@media(max-height:500px)]:leading-[1.35] text-white/95 drop-shadow-[0_2px_12px_rgba(0,0,0,0.88)] font-body">
              {chapter.story}
            </p>
            {isFinale && (
              <p className="mt-1.5 [@media(max-height:500px)]:mt-0.5 font-script text-2xl sm:text-3xl [@media(max-height:500px)]:text-xl text-[#FFD6E6] drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)]">
                Dari Juan, sayang kamu. ♡
              </p>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Interactive dock */}
        <div className="pointer-events-auto relative z-10 flex items-center gap-1.5 sm:gap-2 rounded-full bg-black/45 backdrop-blur-md px-3 sm:px-4 py-2 border border-white/20 shadow-[0_12px_32px_rgba(0,0,0,0.36)]">
          <button
            type="button"
            onClick={() => onJumpTo(Math.max(0, activeIndex - 1))}
            disabled={activeIndex === 0}
            aria-label="Bab sebelumnya"
            className="p-1.5 rounded-full text-white/85 hover:bg-white/15 disabled:opacity-35 cursor-pointer disabled:cursor-default"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleAuto}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold bg-[#2EAAB9] text-white cursor-pointer hover:bg-[#2696a4]"
          >
            {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white" />}
            {autoPlay ? 'Jeda' : 'Auto'}
          </button>

          <div className="flex items-center gap-1 sm:gap-1.5 px-1 sm:px-2" role="tablist" aria-label="Pilih bab">
            {chapters.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Bab ${idx + 1}: ${ch.title}`}
                onClick={() => onJumpTo(idx)}
                className={`h-1.5 sm:h-2 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex
                    ? 'w-4 sm:w-5 bg-[#7CECE0]'
                    : 'w-1.5 sm:w-2 bg-white/38 hover:bg-white/70'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => onJumpTo(Math.min(chapters.length - 1, activeIndex + 1))}
            disabled={activeIndex === chapters.length - 1}
            aria-label="Bab berikutnya"
            className="p-1.5 rounded-full text-white/85 hover:bg-white/15 disabled:opacity-35 cursor-pointer disabled:cursor-default"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onReplay}
            aria-label="Ulangi dari amplop"
            className="p-1.5 rounded-full text-white/80 hover:bg-white/15 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
