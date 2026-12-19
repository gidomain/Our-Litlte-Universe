import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { SurpriseModal } from '../components/modals/SurpriseModal';
import { AmbientParticles } from '../components/motion/AmbientParticles';
import { KineticText } from '../components/motion/KineticText';
import { STORY_CONTENT } from '../content/storyContent';

gsap.registerPlugin(ScrollTrigger);

export function Chapter06Surprise() {
  const sectionRef = useRef<HTMLElement>(null);
  const ringOuterRef = useRef<HTMLDivElement>(null);
  const ringInnerRef = useRef<HTMLDivElement>(null);
  const starWrapRef = useRef<HTMLDivElement>(null);
  const whisperRef = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);

  const { surprise } = STORY_CONTENT;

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

        const depth = isDesktop ? 1 : 0.5;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            end: 'center 42%',
            scrub: 0.85,
          },
        });

        if (ringOuterRef.current) {
          tl.fromTo(
            ringOuterRef.current,
            { rotateZ: -45, rotateX: 68, scale: 0.72, opacity: 0.25 },
            { rotateZ: 35, rotateX: 52, scale: 1.08, opacity: 0.75, ease: 'none', duration: 1 },
            0
          );
        }
        if (ringInnerRef.current) {
          tl.fromTo(
            ringInnerRef.current,
            { rotateZ: 60, rotateY: 54, scale: 0.76, opacity: 0.25 },
            { rotateZ: -40, rotateY: -22, scale: 1.12, opacity: 0.8, ease: 'none', duration: 1 },
            0
          );
        }
        if (starWrapRef.current) {
          tl.fromTo(
            starWrapRef.current,
            { scale: 0.82, y: 18 * depth },
            { scale: 1.12, y: 0, ease: 'none', duration: 1 },
            0
          );
        }
        if (whisperRef.current) {
          tl.fromTo(
            whisperRef.current,
            { opacity: 0.14, y: 18 * depth },
            { opacity: 1, y: 0, ease: 'none', duration: 0.85 },
            0.15
          );
        }
      },
      sectionRef
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      id="chapter-06"
      ref={sectionRef}
      className="relative min-h-[100dvh] flex items-center justify-center px-4 sm:px-6 py-24 bg-light-surface-container overflow-hidden"
    >
      <div className="absolute inset-0 film-grain pointer-events-none" aria-hidden="true" /><div className="cinema-light-beam pointer-events-none absolute -inset-x-24 top-0 h-[520px] opacity-55" aria-hidden="true" />
      <AmbientParticles variant="warm" className="opacity-55" />

      <div className="relative z-10 max-w-2xl mx-auto text-center flex flex-col items-center gap-5 perspective-scene">
        <span className="font-label text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-light-on-surface-variant">
          {surprise.eyebrow}
        </span>

        <KineticText
          as="h2"
          mode="scrub"
          text={surprise.title}
          className="font-display text-3xl sm:text-4xl md:text-5xl font-medium text-light-on-surface text-balance"
        />

        <p className="font-body text-sm text-light-on-surface-variant max-w-md">
          {surprise.hint}
        </p>

        {/* 3D Celestial Locket & Orbital Rings */}
        <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center my-2">
          <div
            ref={ringOuterRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border border-soft-gold/55 shadow-[0_0_32px_rgba(215,185,130,0.22)] will-change-transform"
          />
          <div
            ref={ringInnerRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-5 rounded-full border border-dusty-rose/45 will-change-transform"
          />

          <div ref={starWrapRef} className="relative z-10 will-change-transform">
            <motion.button
              type="button"
              whileHover={{ scale: 1.12, rotate: 8 }}
              whileTap={{ scale: 0.94 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setOpen(true)}
              aria-label="Reveal hidden birthday message"
              className="group relative inline-flex items-center justify-center w-22 h-22 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-[#FFFDF9] via-soft-champagne/70 to-muted-blush/55 border-2 border-soft-gold shadow-[0_14px_40px_rgba(215,185,130,0.38)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-4 focus-visible:ring-offset-light-surface-container"
            >
              <Sparkles
                className="w-9 h-9 text-soft-gold transition-transform duration-300 group-hover:scale-110"
                aria-hidden="true"
              />
            </motion.button>
          </div>
        </div>

        <p
          ref={whisperRef}
          className="font-script text-2xl sm:text-3xl text-light-primary max-w-md text-drift-gentle will-change-transform"
        >
          {surprise.whisper}
        </p>

        <span className="font-label text-[10px] uppercase tracking-[0.22em] text-light-on-surface-variant/75">
          Tap the star to open
        </span>
      </div>

      <SurpriseModal open={open} onClose={() => setOpen(false)} />
    </section>
  );
}