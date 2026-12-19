import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { NoteModal } from '../components/modals/NoteModal';
import { KineticText } from '../components/motion/KineticText';
import { STORY_CONTENT } from '../content/storyContent';
import type { LoveNote } from '../types/story';

gsap.registerPlugin(ScrollTrigger);

export function Chapter04LoveNotes() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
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

        if (glowRef.current) {
          gsap.to(glowRef.current, {
            y: -90 * depth,
            scale: 1.25,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          });
        }

        const wrappers = Array.from(
          gridRef.current.querySelectorAll<HTMLElement>('[data-note-scrub]')
        );
        if (wrappers.length === 0) return;

        wrappers.forEach((el, idx) => {
          const rot = loveNotes[idx]?.baseRotation ?? 0;
          const sideTiltY = idx % 2 === 0 ? -14 * depth : 14 * depth;
          gsap.set(el, {
            y: 36 * depth,
            rotateZ: rot,
            rotateX: 18 * depth,
            rotateY: sideTiltY,
            scale: 0.92,
            opacity: 0.58,
            transformPerspective: 1000,
          });
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 84%',
            end: 'bottom 28%',
            scrub: 0.85,
          },
        });

        wrappers.forEach((el, idx) => {
          const rot = loveNotes[idx]?.baseRotation ?? 0;
          const startAt = idx * 0.72;

          tl.to(
            el,
            {
              y: -14 * depth,
              rotateZ: 0,
              rotateX: 0,
              rotateY: 0,
              scale: 1.05,
              opacity: 1,
              ease: 'power2.out',
              duration: 0.45,
            },
            startAt
          );

          tl.to(
            el,
            {
              y: 0,
              rotateZ: rot * 0.4,
              rotateX: -3 * depth,
              rotateY: 0,
              scale: 0.99,
              opacity: 0.95,
              ease: 'power2.inOut',
              duration: 0.45,
            },
            startAt + 0.54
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
      className="relative py-24 sm:py-32 px-4 sm:px-6 bg-light-surface-container-low overflow-x-clip"
    >
      <div className="absolute inset-0 film-grain pointer-events-none" aria-hidden="true" /><div className="cinema-light-beam pointer-events-none absolute -inset-x-24 top-10 h-[460px] opacity-60" aria-hidden="true" />
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-1/3 w-[560px] h-[560px] rounded-full bg-soft-champagne/40 blur-3xl will-change-transform"
      />

      <div className="relative z-10 max-w-5xl mx-auto">
        <header className="text-center max-w-2xl mx-auto mb-14 sm:mb-20 flex flex-col items-center gap-3">
          <span className="font-label text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-light-primary">
            {loveNotesHeader.eyebrow}
          </span>
          <KineticText
            as="h2"
            mode="scrub"
            text={loveNotesHeader.title}
            className="font-display text-3xl sm:text-4xl md:text-5xl font-medium text-light-on-surface text-balance leading-[1.12]"
          />
          <KineticText
            as="p"
            mode="writing"
            text={loveNotesHeader.subtitle}
            className="font-body text-sm sm:text-base text-light-on-surface-variant"
          />
        </header>

        <div
          ref={gridRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 items-stretch perspective-scene"
        >
          {loveNotes.map((note, idx) => {
            const dimmed = selected !== null && selected.note.id !== note.id;

            return (
              <div key={note.id} data-note-scrub className="relative will-change-transform">
                {/* 3D offset stationery shadow sheet behind each note */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 translate-x-1.5 translate-y-2 rounded-xl bg-soft-champagne/55 border border-light-outline-variant/60"
                />

                <motion.button
                  type="button"
                  whileHover={{ y: -6, scale: 1.025 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setSelected({ note, index: idx + 1 })}
                  className={`relative z-10 w-full h-full text-left rounded-xl bg-[#FFFDF9] p-6 border border-light-outline-variant shadow-[0_16px_38px_rgba(62,44,40,0.10)] hover:shadow-[0_24px_52px_rgba(62,44,40,0.17)] transition-opacity duration-300 flex flex-col justify-between gap-5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    dimmed ? 'opacity-45' : 'opacity-100'
                  }`}
                >
                  <div>
                    <span className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-light-primary">
                      A Little Thing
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