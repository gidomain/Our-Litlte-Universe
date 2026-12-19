import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { NoteModal } from '../components/modals/NoteModal';
import { STORY_CONTENT } from '../content/storyContent';
import type { LoveNote } from '../types/story';

gsap.registerPlugin(ScrollTrigger);

export function Chapter04LoveNotes() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<{ note: LoveNote; index: number } | null>(null);

  const { loveNotesHeader, loveNotes } = STORY_CONTENT;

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
        if (reduceMotion || !gridRef.current) return;

        const depth = isDesktop ? 1 : 0.45;
        const wrappers = Array.from(
          gridRef.current.querySelectorAll<HTMLElement>('[data-note-scrub]')
        );
        if (wrappers.length === 0) return;

        // Initial resting tilt angles for tactile paper notes
        wrappers.forEach((el, idx) => {
          const rot = loveNotes[idx]?.baseRotation ?? 0;
          gsap.set(el, {
            y: 22 * depth,
            rotate: rot,
            scale: 0.96,
            opacity: 0.72,
          });
        });

        // Scroll-scrubbed spotlight wave across the 6 notes (100% reversible)
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 82%',
            end: 'bottom 32%',
            scrub: 0.85,
          },
        });

        wrappers.forEach((el, idx) => {
          const rot = loveNotes[idx]?.baseRotation ?? 0;
          const startAt = idx * 0.75;

          // Lift & level into camera focus
          tl.to(
            el,
            {
              y: -10 * depth,
              rotate: 0,
              scale: 1.03,
              opacity: 1,
              ease: 'power2.out',
              duration: 0.45,
            },
            startAt
          );

          // Gently settle into resting constellation
          tl.to(
            el,
            {
              y: 0,
              rotate: rot * 0.45,
              scale: 0.99,
              opacity: 0.92,
              ease: 'power2.inOut',
              duration: 0.45,
            },
            startAt + 0.55
          );
        });
      },
      sectionRef
    );

    return () => mm.revert();
  }, [loveNotes]);

  return (
    <section
      id="chapter-04"
      ref={sectionRef}
      className="relative py-24 sm:py-28 px-4 sm:px-6 bg-light-surface-container-low border-t border-light-outline-variant/50 overflow-x-clip"
    >
      <div className="max-w-5xl mx-auto">
        <header className="text-center max-w-2xl mx-auto mb-14 sm:mb-20 flex flex-col items-center gap-3">
          <span className="font-label text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-light-primary">
            {loveNotesHeader.eyebrow}
          </span>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-medium text-light-on-surface text-balance leading-[1.12]">
            {loveNotesHeader.title}
          </h2>
          <p className="font-body text-sm sm:text-base text-light-on-surface-variant">
            {loveNotesHeader.subtitle}
          </p>
        </header>

        <div
          ref={gridRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 items-stretch"
        >
          {loveNotes.map((note, idx) => {
            const dimmed = selected !== null && selected.note.id !== note.id;

            return (
              /* Outer node owned exclusively by GSAP scroll-scrub */
              <div key={note.id} data-note-scrub className="will-change-transform">
                {/* Inner interactive paper card owned exclusively by Motion for React */}
                <motion.button
                  type="button"
                  whileHover={{ y: -4, scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setSelected({ note, index: idx + 1 })}
                  className={`w-full h-full text-left rounded-xl bg-warm-ivory p-6 border border-light-outline-variant shadow-[0_10px_28px_rgba(62,44,40,0.08)] hover:shadow-[0_16px_38px_rgba(62,44,40,0.13)] transition-opacity duration-300 flex flex-col justify-between gap-5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    dimmed ? 'opacity-45' : 'opacity-100'
                  }`}
                >
                  <div>
                    <span className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-light-primary">
                      Note 0{idx + 1}
                    </span>
                    <h3 className="font-script text-2xl sm:text-[28px] text-light-on-surface mt-1.5 leading-snug">
                      {note.title}
                    </h3>
                    <p className="font-body text-sm text-light-on-surface-variant mt-2.5 leading-relaxed">
                      {note.message}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1.5 font-label text-[11px] font-semibold uppercase tracking-[0.16em] text-light-primary">
                    <span>Tap to focus</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </motion.button>
              </div>
            );
          })}
        </div>
      </div>

      <NoteModal
        note={selected?.note ?? null}
        noteNumber={selected?.index ?? 1}
        onClose={() => setSelected(null)}
      />
    </section>
  );
}