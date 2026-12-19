import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { AmbientParticles } from '../components/motion/AmbientParticles';
import { KineticText } from '../components/motion/KineticText';
import { STORY_CONTENT } from '../content/storyContent';
import { useStoryController } from '../hooks/useStoryController';

gsap.registerPlugin(ScrollTrigger);

export function Chapter08FinalLetter() {
  const { snapshot, controller } = useStoryController();
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const letterCardRef = useRef<HTMLElement>(null);
  const sigRef = useRef<HTMLDivElement>(null);

  const { finalLetter, identity } = STORY_CONTENT;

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

        // Cinematic slow dolly-out background horizon
        if (bgRef.current) {
          gsap.fromTo(
            bgRef.current,
            { scale: 1.18, yPercent: -4 * depth },
            {
              scale: 1.0,
              yPercent: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top bottom',
                end: 'bottom bottom',
                scrub: 0.9,
              },
            }
          );
        }

        // 3D Final Keepsake Letter unfolds forward gently
        if (letterCardRef.current) {
          gsap.fromTo(
            letterCardRef.current,
            { opacity: 0.25, y: 42 * depth, rotateX: 12 * depth, scale: 0.94, transformPerspective: 1200 },
            {
              opacity: 1,
              y: 0,
              rotateX: 0,
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: letterCardRef.current,
                start: 'top 90%',
                end: 'top 44%',
                scrub: 0.85,
              },
            }
          );
        }

        if (sigRef.current) {
          gsap.fromTo(
            sigRef.current,
            { opacity: 0, y: 16 * depth },
            {
              opacity: 1,
              y: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: sigRef.current,
                start: 'top 94%',
                end: 'top 72%',
                scrub: 0.75,
              },
            }
          );
        }
      },
      sectionRef
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      id="chapter-08"
      ref={sectionRef}
      className="relative min-h-[115dvh] flex items-center justify-center px-4 sm:px-6 pt-28 pb-32 bg-dark-surface text-dark-on-surface overflow-hidden"
    >
      {/* Background Starlit Horizon (Dolly-out) */}
      <div ref={bgRef} aria-hidden="true" className="absolute inset-0 will-change-transform">
        <img
          src={finalLetter.backgroundImage}
          alt="Starlit midnight horizon"
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-surface via-dark-surface/72 to-dark-surface" />
      </div>

      <AmbientParticles variant="midnight" className="opacity-75" />

      <div className="relative z-10 w-full max-w-2xl mx-auto text-center flex flex-col items-center gap-6 sm:gap-8 perspective-scene">
        <div className="flex flex-col items-center gap-2">
          <span className="font-label text-[11px] sm:text-xs font-semibold uppercase tracking-[0.24em] text-dark-primary">
            {finalLetter.eyebrow}
          </span>
          <KineticText
            as="h2"
            mode="scrub"
            text={finalLetter.headline}
            className="font-display text-4xl sm:text-5xl md:text-6xl font-medium text-dark-on-surface text-balance leading-[1.08]"
          />
          <p className="font-body text-sm sm:text-base text-dark-on-surface-variant max-w-xl">
            {finalLetter.subtitle}
          </p>
        </div>

        {/* 3D Final Keepsake Letter */}
        <article
          ref={letterCardRef}
          className="w-full rounded-2xl bg-dark-surface-container/92 backdrop-blur-md border border-soft-gold/40 p-6 sm:p-10 text-left flex flex-col gap-4 shadow-[0_28px_72px_rgba(0,0,0,0.45)] will-change-transform"
        >
          <p className="font-headline text-xl sm:text-2xl italic text-dark-primary leading-snug">
            {finalLetter.salutation}
          </p>

          <div className="flex flex-col gap-3.5 font-body text-sm sm:text-[15px] text-dark-on-surface-variant leading-relaxed">
            {finalLetter.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div
            ref={sigRef}
            className="pt-4 mt-1 border-t border-dark-outline-variant/60 flex flex-col gap-1 will-change-transform"
          >
            <p className="font-label text-xs font-semibold uppercase tracking-[0.22em] text-dark-primary text-ink-shimmer">
              {finalLetter.signatureTop}
            </p>
            <p className="font-label text-xs uppercase tracking-[0.22em] text-dark-on-surface-variant">
              {finalLetter.signatureBottom}
            </p>
          </div>
        </article>

        {/* Closing Dedication & Replay Trigger */}
        <footer className="pt-4 flex flex-col items-center gap-3 text-dark-on-surface-variant">
          <p className="font-body text-sm">{finalLetter.footerNote}</p>
          <p className="font-label text-xs font-semibold tracking-[0.24em] text-dark-primary">
            {identity.celebrationDateShort} ♡
          </p>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => controller.replay(false)}
            className={`mt-2 inline-flex items-center gap-2 px-6 py-3 rounded-full font-label text-xs font-semibold uppercase tracking-[0.2em] cursor-pointer transition-colors ${
              snapshot.state === 'completed'
                ? 'bg-dark-primary text-dark-on-primary shadow-[0_12px_28px_rgba(225,194,139,0.28)]'
                : 'border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface hover:border-dark-primary/70'
            }`}
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Replay Our Story</span>
          </motion.button>
        </footer>
      </div>
    </section>
  );
}