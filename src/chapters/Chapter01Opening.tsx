import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { ChevronDown, Mail } from 'lucide-react';
import { AmbientParticles } from '../components/motion/AmbientParticles';
import { KineticText } from '../components/motion/KineticText';
import { STORY_CONTENT } from '../content/storyContent';
import { useStoryController } from '../hooks/useStoryController';

gsap.registerPlugin(ScrollTrigger);

export function Chapter01Opening() {
  const { snapshot, controller } = useStoryController();
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);

  const bgLayerRef = useRef<HTMLDivElement>(null);
  const lightFlareRef = useRef<HTMLDivElement>(null);
  const depthRingRef = useRef<HTMLDivElement>(null);
  const midParticlesRef = useRef<HTMLDivElement>(null);
  const contentStageRef = useRef<HTMLDivElement>(null);
  const petalLeftTopRef = useRef<HTMLDivElement>(null);
  const petalRightTopRef = useRef<HTMLDivElement>(null);
  const petalLeftBottomRef = useRef<HTMLDivElement>(null);
  const petalRightBottomRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);

  const headerGroupRef = useRef<HTMLDivElement>(null);
  const ctaGroupRef = useRef<HTMLDivElement>(null);
  const envBackRef = useRef<HTMLDivElement>(null);
  const envFrontRef = useRef<HTMLDivElement>(null);
  const envFlapRef = useRef<HTMLDivElement>(null);
  const envSealRef = useRef<HTMLDivElement>(null);
  const letterCardRef = useRef<HTMLDivElement>(null);
  const openTlRef = useRef<gsap.core.Timeline | null>(null);

  const isLetterTriggered = snapshot.state !== 'intro';
  const { opening, openingLetter, identity } = STORY_CONTENT;

  // Scroll-driven 5-layer 2.5D parallax & camera dolly-in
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
        if (reduceMotion || !pinRef.current) return;

        const depth = isDesktop ? 1 : 0.45;

        gsap.fromTo(
          '[data-ch1-enter]',
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.14,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinRef.current,
            start: 'top top',
            end: isDesktop ? '+=185%' : '+=140%',
            pin: true,
            pinSpacing: true,
            scrub: 0.85,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        tl.to(
          bgLayerRef.current,
          { scale: isDesktop ? 1.28 : 1.15, yPercent: -6 * depth, ease: 'none', duration: 1 },
          0
        );
        tl.to(
          lightFlareRef.current,
          { scale: 1.45, xPercent: 10 * depth, opacity: 0.9, ease: 'none', duration: 1 },
          0
        );
        tl.to(
          depthRingRef.current,
          { scale: 1.65, rotateX: 62, rotateZ: 32, opacity: 0.1, ease: 'none', duration: 1 },
          0
        );
        tl.to(midParticlesRef.current, { y: -100 * depth, ease: 'none', duration: 1 }, 0);
        tl.to(
          contentStageRef.current,
          { y: -60 * depth, scale: 0.92, opacity: 0, ease: 'power1.in', duration: 0.68 },
          0.12
        );
        tl.to(
          petalLeftTopRef.current,
          { x: -155 * depth, y: -76 * depth, rotate: -34, scale: 1.38, ease: 'none', duration: 1 },
          0
        );
        tl.to(
          petalRightTopRef.current,
          { x: 165 * depth, y: -58 * depth, rotate: 28, scale: 1.34, ease: 'none', duration: 1 },
          0
        );
        tl.to(
          petalLeftBottomRef.current,
          { x: -130 * depth, y: 84 * depth, rotate: -26, scale: 1.42, ease: 'none', duration: 1 },
          0
        );
        tl.to(
          petalRightBottomRef.current,
          { x: 138 * depth, y: 80 * depth, rotate: 32, scale: 1.4, ease: 'none', duration: 1 },
          0
        );
        tl.to(veilRef.current, { opacity: 1, ease: 'power1.inOut', duration: 0.36 }, 0.64);
      },
      sectionRef
    );

    return () => mm.revert();
  }, []);

  // Exact Batch 4B.1 single-timeline physical envelope opening (no preserve-3d parent conflict)
  useEffect(() => {
    const back = envBackRef.current;
    const front = envFrontRef.current;
    const flap = envFlapRef.current;
    const seal = envSealRef.current;
    const letter = letterCardRef.current;
    const header = headerGroupRef.current;
    const cta = ctaGroupRef.current;
    if (!back || !front || !flap || !seal || !letter || !header || !cta) return;

    openTlRef.current?.kill();

    if (!isLetterTriggered) {
      gsap.set([header, cta], { opacity: 1, y: 0, scale: 1 });
      gsap.set([back, front], { y: 0, scale: 1, opacity: 1 });
      gsap.set(flap, { rotateX: 0, y: 0, opacity: 1, zIndex: 30 });
      gsap.set(seal, { scale: 1, y: 0, rotate: 0, opacity: 1 });
      gsap.set(letter, {
        y: 12,
        scale: 0.9,
        rotateX: 12,
        opacity: 0,
        clipPath: 'inset(0% 0% 34% 0% round 16px)',
      });
      return;
    }

    const tl = gsap.timeline();
    openTlRef.current = tl;

    tl.to(header, { opacity: 0, y: -24, scale: 0.97, duration: 0.45, ease: 'power2.out' }, 0);
    tl.to(cta, { opacity: 0, y: 18, scale: 0.96, duration: 0.38, ease: 'power2.out' }, 0);
    tl.to(seal, { scale: 1.18, y: -10, rotate: 12, opacity: 0, duration: 0.38, ease: 'power2.out' }, 0.06);
    tl.to(flap, { rotateX: 180, duration: 0.66, ease: 'power2.inOut' }, 0.18);
    tl.set(flap, { zIndex: 5 }, 0.49);

    tl.to(letter, { opacity: 1, duration: 0.28, ease: 'power1.out' }, 0.46);
    tl.to(
      letter,
      {
        y: -52,
        scale: 1.04,
        rotateX: 0,
        clipPath: 'inset(0% 0% 0% 0% round 16px)',
        duration: 1.18,
        ease: 'power3.out',
      },
      0.48
    );

    tl.to([back, front, flap], { y: 175, scale: 0.92, duration: 1.15, ease: 'power2.inOut' }, 0.66);
    tl.to([back, front, flap], { opacity: 0, duration: 0.58, ease: 'power1.out' }, 1.18);

    return () => {
      tl.kill();
    };
  }, [isLetterTriggered]);

  return (
    <section id="chapter-01" ref={sectionRef} className="relative bg-light-surface">
      <div
        ref={pinRef}
        className="relative h-[100dvh] w-full overflow-hidden flex items-center justify-center px-4 sm:px-6 perspective-scene"
      >
        {/* LAYER 1: Atmospheric Background Photography */}
        <div
          ref={bgLayerRef}
          className="absolute inset-0 will-change-transform origin-center"
          aria-hidden="true"
        >
          <img
            src={opening.heroImage}
            alt="Warm champagne petals atmosphere"
            className="w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-warm-ivory/88 via-warm-ivory/68 to-light-surface" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,transparent_25%,rgba(62,44,40,0.12)_100%)]" />
          <div className="absolute inset-0 film-grain" />
        </div>

        {/* Volumetric Champagne Light Flare */}
        <div
          ref={lightFlareRef}
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-[540px] rounded-full bg-soft-champagne/45 blur-3xl opacity-55 will-change-transform"
        />

        {/* 3D Tilted Golden Halo Ring in Depth Space */}
        <div
          ref={depthRingRef}
          aria-hidden="true"
          style={{ transform: 'perspective(1200px) rotateX(70deg)' }}
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[580px] h-[580px] sm:w-[760px] sm:h-[760px] rounded-full border border-soft-gold/35 shadow-[0_0_60px_rgba(215,185,130,0.22)] will-change-transform"
        />

        {/* LAYER 2: Background Depth Dust & Bokeh Particles */}
        <div ref={midParticlesRef} className="absolute inset-0 pointer-events-none will-change-transform">
          <AmbientParticles variant="warm" />
        </div>

        {/* LAYER 4: Soft-Focus Foreground Lens-Edge Rose Petals */}
        <div
          ref={petalLeftTopRef}
          aria-hidden="true"
          className="pointer-events-none absolute -left-4 top-[18%] sm:left-6 md:left-14 w-16 h-16 sm:w-20 sm:h-20 text-muted-blush/85 blur-[1px] will-change-transform"
        >
          <svg viewBox="0 0 64 64" fill="currentColor" className="w-full h-full -rotate-18">
            <path d="M32 58C14 48 8 24 22 10C28 14 31 12 32 10C35 6 43 7 48 13C58 26 52 48 32 58Z" />
          </svg>
        </div>

        <div
          ref={petalRightTopRef}
          aria-hidden="true"
          className="pointer-events-none absolute -right-5 top-[22%] sm:right-8 md:right-16 w-14 h-14 sm:w-20 sm:h-20 text-soft-champagne/90 blur-[1px] will-change-transform"
        >
          <svg viewBox="0 0 64 64" fill="currentColor" className="w-full h-full rotate-24">
            <path d="M32 58C14 48 8 24 22 10C28 14 31 12 32 10C35 6 43 7 48 13C58 26 52 48 32 58Z" />
          </svg>
        </div>

        <div
          ref={petalLeftBottomRef}
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute left-10 bottom-[16%] w-24 h-24 text-dusty-rose/45 blur-[2px] will-change-transform"
        >
          <svg viewBox="0 0 64 64" fill="currentColor" className="w-full h-full rotate-12">
            <path d="M32 58C14 48 8 24 22 10C28 14 31 12 32 10C35 6 43 7 48 13C58 26 52 48 32 58Z" />
          </svg>
        </div>

        <div
          ref={petalRightBottomRef}
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute right-12 bottom-[14%] w-24 h-24 text-muted-blush/65 blur-[2px] will-change-transform"
        >
          <svg viewBox="0 0 64 64" fill="currentColor" className="w-full h-full -rotate-30">
            <path d="M32 58C14 48 8 24 22 10C28 14 31 12 32 10C35 6 43 7 48 13C58 26 52 48 32 58Z" />
          </svg>
        </div>

        {/* LAYER 3 & 5: Kinetic Film Title + Physical Envelope */}
        <div
          ref={contentStageRef}
          className="relative z-10 w-full max-w-2xl mx-auto text-center flex flex-col items-center gap-3 sm:gap-4 pt-12 pb-16 sm:pt-14 sm:pb-12 will-change-transform"
        >
          <div
            ref={headerGroupRef}
            className={`flex flex-col items-center gap-1.5 sm:gap-2 will-change-transform ${
              isLetterTriggered ? 'pointer-events-none' : ''
            }`}
          >
            <div data-ch1-enter className="flex flex-col items-center gap-0.5">
              <span className="font-label text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-light-primary">
                {opening.eyebrow}
              </span>
              <KineticText
                as="p"
                mode="entrance"
                delay={0.12}
                text={opening.poeticLead}
                className="font-body text-xs sm:text-sm text-light-on-surface-variant italic"
              />
            </div>

            <KineticText
              as="h1"
              mode="entrance"
              delay={0.22}
              text={opening.headline}
              className="font-display text-4xl sm:text-5xl md:text-6xl font-medium text-light-on-surface tracking-tight leading-[1.06] text-balance"
            />

            <KineticText
              as="p"
              mode="entrance"
              delay={0.44}
              text={opening.subheadline}
              className="font-body text-sm sm:text-base text-light-on-surface-variant max-w-xl text-pretty"
            />
          </div>

          {/* Physical Envelope Stage (flat stacking context so z-index works cleanly) */}
          <div
            data-ch1-enter
            className="relative w-full max-w-[348px] sm:max-w-[420px] h-[204px] sm:h-[224px] pt-1 perspective-scene"
          >
            {/* 1. Envelope Inner Lining (z-0) */}
            <div
              ref={envBackRef}
              className="absolute inset-0 z-0 rounded-xl bg-gradient-to-b from-[#D9C29D] via-[#EBE0CE] to-[#F7F1E8] border border-light-outline-variant shadow-[0_24px_54px_rgba(62,44,40,0.16)] overflow-hidden will-change-transform"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(62,44,40,0.14),transparent_58%)]" />
            </div>

            {/* 2. Top 3D Triangular Flap (transformStyle preserve-3d ONLY on flap itself) */}
            <div
              ref={envFlapRef}
              style={{
                transformOrigin: 'top center',
                transformStyle: 'preserve-3d',
              }}
              className="pointer-events-none absolute top-0 inset-x-0 h-[116px] sm:h-[126px] z-30 will-change-transform"
            >
              <div
                style={{ backfaceVisibility: 'hidden' }}
                className="absolute inset-0 drop-shadow-[0_7px_12px_rgba(62,44,40,0.12)]"
              >
                <svg viewBox="0 0 420 126" preserveAspectRatio="none" className="w-full h-full block" aria-hidden="true">
                  <polygon points="0,0 420,0 210,124" fill="#F8F0E6" />
                  <polyline points="0,0 210,124 420,0" fill="none" stroke="#D3B3AA" strokeWidth="1.4" />
                </svg>
              </div>
              <div
                style={{
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                }}
                className="absolute inset-0 drop-shadow-[0_-4px_10px_rgba(62,44,40,0.08)]"
              >
                <svg viewBox="0 0 420 126" preserveAspectRatio="none" className="w-full h-full block" aria-hidden="true">
                  <polygon points="0,0 420,0 210,124" fill="#E6D5B8" />
                  <polyline points="12,4 210,116 408,4" fill="none" stroke="#C9A86E" strokeWidth="1.1" strokeOpacity="0.6" />
                </svg>
              </div>
            </div>

            {/* 3. Letter Card sliding out (z-15) */}
            <div
              ref={letterCardRef}
              style={{ opacity: 0 }}
              className="pointer-events-none absolute inset-x-3 sm:inset-x-4 top-2 z-[15] rounded-2xl bg-[#FFFDF9] border border-soft-gold/75 shadow-[0_26px_64px_rgba(62,44,40,0.18)] p-3 sm:p-4 text-center will-change-transform"
            >
              <div className="border border-soft-gold/35 rounded-xl px-4 py-4 sm:px-6 sm:py-5 flex flex-col items-center gap-1.5 sm:gap-2">
                <span className="font-label text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-light-primary">
                  A Little Note · {identity.celebrationDateShort}
                </span>
                <p className="font-display text-2xl sm:text-3xl font-medium text-light-on-surface leading-snug">
                  {opening.envelopeTitle}
                </p>
                <p className="font-body text-xs sm:text-sm text-light-on-surface-variant leading-relaxed max-w-xs">
                  {opening.envelopeNote}
                </p>
                <span className="pt-1 font-script text-xl sm:text-2xl text-light-primary">
                  {openingLetter.sealText}
                </span>
              </div>
            </div>

            {/* 4. Front Paper Pocket Folds (z-20) */}
            <div
              ref={envFrontRef}
              className="pointer-events-none absolute inset-0 z-[20] rounded-xl overflow-hidden will-change-transform"
            >
              <svg
                viewBox="0 0 420 220"
                preserveAspectRatio="none"
                className="w-full h-full block"
                aria-hidden="true"
              >
                <polygon points="0,0 175,112 0,220" fill="#F2E8DB" />
                <polygon points="420,0 245,112 420,220" fill="#ECE0D1" />
                <polygon points="0,220 175,112 245,112 420,220" fill="#FAF4EC" />
                <line x1="0" y1="0" x2="175" y2="112" stroke="#D9BEB6" strokeWidth="1.1" />
                <line x1="420" y1="0" x2="245" y2="112" stroke="#D9BEB6" strokeWidth="1.1" />
                <polyline
                  points="0,220 175,112 245,112 420,220"
                  fill="none"
                  stroke="#D5B6AE"
                  strokeWidth="1.25"
                />
              </svg>

              <div className="absolute inset-x-0 bottom-3.5 sm:bottom-4 flex flex-col items-center">
                <span className="font-display italic text-sm sm:text-base text-light-on-surface-variant/90">
                  For Cina · {identity.celebrationDateShort}
                </span>
              </div>
            </div>

            {/* 5. Embossed Wax Seal (z-35) */}
            <div
              ref={envSealRef}
              className="pointer-events-none absolute top-[88px] sm:top-[96px] left-1/2 -translate-x-1/2 z-[35] w-14 h-14 sm:w-15 sm:h-15 rounded-full bg-gradient-to-br from-[#8B4A5A] via-burgundy to-[#532934] border-2 border-soft-gold shadow-[0_8px_20px_rgba(62,44,40,0.32)] flex items-center justify-center will-change-transform"
            >
              <div className="w-11 h-11 rounded-full border border-soft-gold/55 flex items-center justify-center">
                <span className="font-script text-base sm:text-lg font-semibold text-soft-champagne">
                  {openingLetter.sealText}
                </span>
              </div>
            </div>
          </div>

          {/* Primary Action Button */}
          <div
            ref={ctaGroupRef}
            data-ch1-enter
            className={`pt-3 flex flex-col items-center gap-2 will-change-transform ${
              isLetterTriggered ? 'pointer-events-none' : ''
            }`}
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => controller.openMyLetter()}
              className="inline-flex items-center justify-center gap-2.5 px-7 sm:px-8 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-xs font-semibold uppercase tracking-[0.2em] shadow-[0_12px_28px_rgba(113,61,75,0.28)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>{opening.primaryCta}</span>
            </motion.button>

            <button
              type="button"
              onClick={() => controller.startManualBrowse()}
              className="inline-flex items-center gap-1 font-label text-[11px] uppercase tracking-[0.18em] text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
            >
              <span>{opening.secondaryCta}</span>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Seamless Champagne Dissolve Veil -> Chapter 02 */}
        <div
          ref={veilRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-20 bg-light-surface-container-low"
        />
      </div>
    </section>
  );
}