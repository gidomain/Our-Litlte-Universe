import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles } from 'lucide-react';
import { AmbientParticles } from '../components/motion/AmbientParticles';
import { KineticText } from '../components/motion/KineticText';
import { STORY_CONTENT } from '../content/storyContent';

gsap.registerPlugin(ScrollTrigger);

export function Chapter07BirthdayWish() {
  const sectionRef = useRef<HTMLElement>(null);
  const daylightVeilRef = useRef<HTMLDivElement>(null);
  const starFarRef = useRef<HTMLDivElement>(null);
  const starNearRef = useRef<HTMLDivElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const linesWrapRef = useRef<HTMLDivElement>(null);

  const { birthdayWish } = STORY_CONTENT;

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

        // Warm Daylight -> Deep Midnight continuous veil dissolve
        if (daylightVeilRef.current) {
          gsap.fromTo(
            daylightVeilRef.current,
            { opacity: 0.92 },
            {
              opacity: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 95%',
                end: 'top 25%',
                scrub: 0.9,
              },
            }
          );
        }

        // 3-layer 3D starfield parallax (far vs near move at different velocities)
        if (starFarRef.current) {
          gsap.fromTo(
            starFarRef.current,
            { opacity: 0.2, y: 30 * depth },
            {
              opacity: 1,
              y: -55 * depth,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.9,
              },
            }
          );
        }
        if (starNearRef.current) {
          gsap.fromTo(
            starNearRef.current,
            { opacity: 0.15, y: 60 * depth, scale: 0.96 },
            {
              opacity: 1,
              y: -115 * depth,
              scale: 1.08,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.85,
              },
            }
          );
        }
        if (auraRef.current) {
          gsap.fromTo(
            auraRef.current,
            { scale: 0.72, opacity: 0.2 },
            {
              scale: 1.32,
              opacity: 0.65,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 80%',
                end: 'bottom 20%',
                scrub: 1,
              },
            }
          );
        }

        // Progressive wish line illumination (100% reversible)
        const lines = Array.from(
          linesWrapRef.current?.querySelectorAll<HTMLElement>('[data-wish-line]') ?? []
        );
        lines.forEach((line) => {
          gsap.fromTo(
            line,
            { opacity: 0.15, y: 24 * depth, rotateX: 12 * depth, transformPerspective: 900 },
            {
              opacity: 1,
              y: 0,
              rotateX: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: line,
                start: 'top 86%',
                end: 'top 52%',
                scrub: 0.75,
              },
            }
          );
        });
      },
      sectionRef
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      id="chapter-07"
      ref={sectionRef}
      className="relative min-h-[120dvh] bg-dark-surface text-dark-on-surface flex items-center justify-center px-4 sm:px-6 py-28 sm:py-36 overflow-hidden"
    >
      {/* Daylight-to-Midnight Transition Veil */}
      <div
        ref={daylightVeilRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-light-surface-container via-light-surface-container/50 to-transparent z-[15]"
      />

      {/* Far Starfield Layer */}
      <div ref={starFarRef} className="pointer-events-none absolute inset-0 will-change-transform">
        <AmbientParticles variant="midnight" className="opacity-70" />
      </div>

      {/* Near Starfield Layer (faster parallax depth) */}
      <div
        ref={starNearRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 will-change-transform"
      >
        <span className="star-twinkle absolute top-[18%] left-[12%] w-2 h-2 rounded-full bg-soft-gold/90 shadow-[0_0_12px_rgba(225,194,139,0.75)]" />
        <span className="star-twinkle absolute top-[28%] right-[16%] w-2.5 h-2.5 rounded-full bg-warm-ivory/85 shadow-[0_0_14px_rgba(247,241,232,0.7)]" style={{ animationDelay: '-1.3s' }} />
        <span className="star-twinkle absolute bottom-[26%] left-[22%] w-2 h-2 rounded-full bg-muted-blush/80 shadow-[0_0_12px_rgba(232,201,199,0.65)]" style={{ animationDelay: '-2.6s' }} />
        <span className="star-twinkle absolute bottom-[18%] right-[24%] w-1.5 h-1.5 rounded-full bg-soft-gold/85" style={{ animationDelay: '-3.4s' }} />
      </div>

      {/* Volumetric Nocturnal Gold Aura */}
      <div
        ref={auraRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] sm:w-[680px] sm:h-[680px] rounded-full bg-[radial-gradient(circle,rgba(215,185,130,0.16)_0%,rgba(113,61,75,0.10)_42%,transparent_72%)] blur-2xl will-change-transform"
      />

      <div className="relative z-10 max-w-2xl mx-auto text-center flex flex-col items-center gap-6 sm:gap-8 perspective-scene">
        <div className="flex flex-col items-center gap-2">
          <Sparkles className="w-5 h-5 text-dark-primary" aria-hidden="true" />
          <span className="font-label text-[11px] sm:text-xs font-semibold uppercase tracking-[0.24em] text-dark-primary">
            {birthdayWish.eyebrow}
          </span>
        </div>

        <KineticText
          as="h2"
          mode="scrub"
          text={birthdayWish.headline}
          className="font-display text-4xl sm:text-5xl md:text-6xl font-medium text-dark-on-surface text-balance leading-[1.08]"
        />

        <div
          ref={linesWrapRef}
          className="flex flex-col gap-6 sm:gap-7 text-center font-body text-base sm:text-lg text-dark-on-surface-variant leading-relaxed max-w-xl"
        >
          {birthdayWish.lines.map((line, idx) => (
            <p key={idx} data-wish-line className="will-change-transform">
              {line}
            </p>
          ))}
          <p
            data-wish-line
            className="font-headline text-xl sm:text-2xl italic text-dark-primary text-ink-shimmer pt-2 will-change-transform"
          >
            {birthdayWish.closingLine}
          </p>
        </div>
      </div>
    </section>
  );
}