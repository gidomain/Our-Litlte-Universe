import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { MailOpen, RotateCcw } from 'lucide-react';
import { AmbientParticles } from '../components/motion/AmbientParticles';
import { KineticText } from '../components/motion/KineticText';
import { STORY_CONTENT } from '../content/storyContent';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

export function Chapter02Letter() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  const glowRef = useRef<HTMLDivElement>(null);
  const haloRingRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const envelopeUnitRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const pullLetterRef = useRef<HTMLDivElement>(null);
  const letterSheetRef = useRef<HTMLElement>(null);
  const quoteRef = useRef<HTMLParagraphElement>(null);
  const para1Ref = useRef<HTMLParagraphElement>(null);
  const para2Ref = useRef<HTMLParagraphElement>(null);
  const signatureRef = useRef<HTMLDivElement>(null);

  const { openingLetter, identity } = STORY_CONTENT;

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

        // Initial sealed state: pullLetterRef tucked cleanly inside pocket (z-15 behind front pocket z-20 & flap z-30)
        gsap.set(glowRef.current, { scale: 0.72, opacity: 0.42 });
        gsap.set(haloRingRef.current, { rotateX: 68, rotateZ: -12, scale: 0.85, opacity: 0.45 });
        gsap.set(envelopeUnitRef.current, {
          y: 22,
          scale: 0.94,
          opacity: 1,
        });
        gsap.set(flapRef.current, { rotateX: 0, zIndex: 30 });
        gsap.set(sealRef.current, { scale: 1, y: 0, rotate: 0, opacity: 1 });
        gsap.set(pullLetterRef.current, { y: 0, scale: 0.96, opacity: 1 });
        gsap.set(letterSheetRef.current, {
          y: -18,
          scale: 0.88,
          rotateX: -14,
          opacity: 0,
          pointerEvents: 'none',
          transformPerspective: 1200,
        });
        gsap.set([quoteRef.current, para1Ref.current, para2Ref.current, signatureRef.current], {
          opacity: 0,
          y: 16,
          rotateX: 14,
          transformPerspective: 800,
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinRef.current,
            start: 'top top',
            end: isDesktop ? '+=260%' : '+=210%',
            pin: true,
            pinSpacing: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        triggerRef.current = tl.scrollTrigger ?? null;

        // Stage 1 (0.00 -> 0.12): Camera glides into sealed envelope & 3D halo rotates
        tl.to(glowRef.current, { scale: 1.42, opacity: 0.92, ease: 'none', duration: 0.88 }, 0);
        tl.to(haloRingRef.current, { rotateX: 56, rotateZ: 28, scale: 1.25, opacity: 0.22, ease: 'none', duration: 1 }, 0);
        tl.to(
          envelopeUnitRef.current,
          { y: 18, scale: 1.02, ease: 'power2.out', duration: 0.12 },
          0
        );

        // Stage 2 (0.09 -> 0.25): Wax seal lifts off; 3D flap opens cleanly upward (▲) and moves behind letter (z-5)
        tl.to(
          sealRef.current,
          { scale: 1.22, y: -14, rotate: 14, opacity: 0, ease: 'power2.in', duration: 0.1 },
          0.09
        );
        tl.to(flapRef.current, { rotateX: 180, ease: 'power2.inOut', duration: 0.17 }, 0.11);
        tl.fromTo(
          flapRef.current,
          { zIndex: 30 },
          { zIndex: 5, duration: 0.001, ease: 'steps(1)', immediateRender: false },
          0.19
        );

        // Stage 3 (0.22 -> 0.44): Letter physically slides UP out of the pocket mouth (z-15 behind front lip z-20)
        tl.to(
          pullLetterRef.current,
          { y: isDesktop ? -148 : -122, scale: 1, ease: 'power2.out', duration: 0.22 },
          0.22
        );
        tl.to(headerRef.current, { y: -14, opacity: 0.55, ease: 'power1.out', duration: 0.18 }, 0.22);

        // Stage 4 (0.44 -> 0.60): Envelope glides smoothly down & fades while full personal letter opens forward
        tl.to(
          envelopeUnitRef.current,
          { y: 185, scale: 0.88, opacity: 0, ease: 'power2.inOut', duration: 0.16 },
          0.44
        );
        tl.fromTo(
          envelopeUnitRef.current,
          { pointerEvents: 'auto' },
          { pointerEvents: 'none', duration: 0.001, ease: 'steps(1)', immediateRender: false },
          0.48
        );
        tl.fromTo(
          letterSheetRef.current,
          { pointerEvents: 'none' },
          { pointerEvents: 'auto', duration: 0.001, ease: 'steps(1)', immediateRender: false },
          0.48
        );
        tl.to(
          letterSheetRef.current,
          { y: 0, scale: 1, rotateX: 0, opacity: 1, ease: 'power3.out', duration: 0.18 },
          0.46
        );
        tl.to(headerRef.current, { y: -4, opacity: 0.96, ease: 'power1.out', duration: 0.15 }, 0.48);

        // Stage 5 (0.58 -> 0.90): Kinetic progressive typography reveal (100% reversible on scroll up)
        tl.to(quoteRef.current, { opacity: 1, y: 0, rotateX: 0, ease: 'power2.out', duration: 0.09 }, 0.58);
        tl.to(para1Ref.current, { opacity: 1, y: 0, rotateX: 0, ease: 'power2.out', duration: 0.11 }, 0.65);
        tl.to(para2Ref.current, { opacity: 1, y: 0, rotateX: 0, ease: 'power2.out', duration: 0.11 }, 0.74);
        tl.to(signatureRef.current, { opacity: 1, y: 0, rotateX: 0, ease: 'power2.out', duration: 0.09 }, 0.83);

        // Stage 6 (0.91 -> 1.00): Calm reading hold
        tl.to({}, { duration: 0.09 }, 0.91);
      },
      sectionRef
    );

    return () => {
      triggerRef.current = null;
      mm.revert();
    };
  }, []);

  const scrubToProgress = (ratio: number) => {
    const st = triggerRef.current;
    if (!st) return;
    const targetY = st.start + (st.end - st.start) * ratio;
    gsap.to(window, { duration: 0.95, ease: 'power2.inOut', scrollTo: { y: targetY, autoKill: true } });
  };

  return (
    <section
      id="chapter-02"
      ref={sectionRef}
      className="relative bg-light-surface-container-low"
    >
      <div
        ref={pinRef}
        className="relative h-[100dvh] w-full overflow-hidden flex items-center justify-center px-4 sm:px-6 perspective-scene"
      >
        <div className="absolute inset-0 film-grain pointer-events-none" aria-hidden="true" />
        <AmbientParticles variant="warm" className="opacity-65" />

        {/* Directional Golden Light Glow */}
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute w-[440px] h-[440px] sm:w-[580px] sm:h-[580px] rounded-full bg-[radial-gradient(circle,rgba(232,216,188,0.85)_0%,rgba(232,201,199,0.28)_50%,transparent_75%)] blur-2xl will-change-transform"
        />

        {/* 3D Orbital Depth Ring */}
        <div
          ref={haloRingRef}
          aria-hidden="true"
          className="pointer-events-none absolute w-[520px] h-[520px] sm:w-[700px] sm:h-[700px] rounded-full border border-soft-gold/30 will-change-transform"
        />

        <div className="relative z-10 w-full max-w-2xl mx-auto flex flex-col items-center pt-20 pb-20 sm:pt-24 sm:pb-20">
          {/* Chapter Header */}
          <div ref={headerRef} className="text-center flex flex-col items-center gap-1 mb-5 sm:mb-7 will-change-transform">
            <span className="font-label text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-light-primary">
              {openingLetter.eyebrow}
            </span>
            <KineticText
              as="h2"
              mode="trigger"
              text={openingLetter.title}
              className="font-display text-3xl sm:text-4xl md:text-5xl font-medium text-light-on-surface leading-tight"
            />
            <p className="font-body text-xs sm:text-sm text-light-on-surface-variant">
              {openingLetter.hint}
            </p>
          </div>

          {/* Physical Envelope + Foreground Unfolding Personal Letter */}
          <div className="relative w-full max-w-xl min-h-[300px] sm:min-h-[340px] flex items-center justify-center perspective-scene">
            {/* ENVELOPE UNIT (NO preserve-3d so child z-index layers sort strictly!) */}
            <div
              ref={envelopeUnitRef}
              className="absolute z-[20] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[332px] sm:w-[404px] h-[200px] sm:h-[222px] rounded-xl shadow-[0_26px_58px_rgba(62,44,40,0.18)] perspective-scene will-change-transform"
            >
              {/* 1. Inner Champagne Lining (z-0) */}
              <div className="absolute inset-0 z-0 rounded-xl bg-gradient-to-b from-[#D9C29D] via-[#EBE0CE] to-[#F7F1E8] border border-light-outline-variant overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(62,44,40,0.14),transparent_58%)]" />
              </div>

              {/* 2. Top 3D Triangular Flap (transformStyle preserve-3d ONLY here) */}
              <div
                ref={flapRef}
                style={{
                  transformOrigin: 'top center',
                  transformStyle: 'preserve-3d',
                }}
                className="pointer-events-none absolute top-0 inset-x-0 h-[114px] sm:h-[126px] z-30 will-change-transform"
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

              {/* 3. PHYSICAL LETTER SLIDING UP OUT OF THE POCKET (z-15: behind front pocket z-20, in front of open flap z-5) */}
              <div
                ref={pullLetterRef}
                className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[12px] z-[15] w-[294px] sm:w-[356px] h-[168px] sm:h-[186px] rounded-xl bg-[#FFFDF9] border border-soft-gold/75 shadow-[0_14px_34px_rgba(62,44,40,0.16)] p-4 sm:p-5 text-left flex flex-col justify-between will-change-transform"
              >
                <div className="flex items-center justify-between border-b border-light-outline-variant/55 pb-2">
                  <span className="font-label text-[10px] font-semibold uppercase tracking-[0.2em] text-light-primary">
                    Personal Letter
                  </span>
                  <span className="font-label text-[10px] font-semibold tracking-[0.16em] text-light-on-surface-variant">
                    {identity.celebrationDateShort}
                  </span>
                </div>
                <p className="font-headline text-base sm:text-lg italic text-light-on-surface leading-snug line-clamp-3">
                  {openingLetter.quote}
                </p>
                <div className="flex items-center justify-between">
                  <span className="font-script text-xl text-light-primary">{openingLetter.signature}</span>
                  <span className="font-label text-[10px] uppercase tracking-widest text-light-on-surface-variant/70">
                    For Cina
                  </span>
                </div>
              </div>

              {/* 4. Front Paper Pocket Folds (z-20) */}
              <div className="pointer-events-none absolute inset-0 z-[20] rounded-xl overflow-hidden">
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

                <div className="absolute inset-x-0 bottom-3 flex flex-col items-center pointer-events-auto">
                  <button
                    type="button"
                    onClick={() => scrubToProgress(0.88)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-[10px] font-semibold uppercase tracking-[0.18em] shadow-sm hover:scale-[1.03] transition-transform cursor-pointer"
                  >
                    <MailOpen className="w-3 h-3" aria-hidden="true" />
                    <span>Unfold Letter</span>
                  </button>
                </div>
              </div>

              {/* 5. Embossed Wax Seal (z-35) */}
              <div
                ref={sealRef}
                className="pointer-events-none absolute top-[86px] sm:top-[96px] left-1/2 -translate-x-1/2 z-[35] w-14 h-14 sm:w-15 sm:h-15 rounded-full bg-gradient-to-br from-[#8B4A5A] via-burgundy to-[#532934] border-2 border-soft-gold shadow-[0_8px_20px_rgba(62,44,40,0.32)] flex items-center justify-center will-change-transform"
              >
                <div className="w-11 h-11 rounded-full border border-soft-gold/55 flex items-center justify-center">
                  <span className="font-script text-base sm:text-lg font-semibold text-soft-champagne">
                    {openingLetter.sealText}
                  </span>
                </div>
              </div>
            </div>

            {/* FULL UNFOLDED PERSONAL LETTER SHEET (z-[35]) */}
            <article
              ref={letterSheetRef}
              className="relative z-[35] w-full rounded-2xl bg-[#FFFDF9] border border-soft-gold/65 p-5 sm:p-8 shadow-[0_28px_68px_rgba(62,44,40,0.16)] text-left flex flex-col gap-3 sm:gap-4 will-change-transform"
            >
              <div className="flex items-center justify-between border-b border-light-outline-variant/60 pb-2.5">
                <span className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-light-primary">
                  Personal Letter
                </span>
                <button
                  type="button"
                  onClick={() => scrubToProgress(0)}
                  className="inline-flex items-center gap-1 font-label text-[11px] uppercase tracking-wider text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Replay Seal</span>
                </button>
              </div>

              <p
                ref={quoteRef}
                className="font-headline text-lg sm:text-2xl font-medium text-light-on-surface italic leading-snug will-change-transform"
              >
                {openingLetter.quote}
              </p>

              <div className="flex flex-col gap-2.5 sm:gap-3 font-body text-sm sm:text-[15px] text-light-on-surface-variant leading-relaxed">
                <p ref={para1Ref} className="will-change-transform">{openingLetter.paragraphs[0]}</p>
                <p ref={para2Ref} className="will-change-transform">{openingLetter.paragraphs[1]}</p>
              </div>

              <div
                ref={signatureRef}
                className="pt-2.5 sm:pt-3 border-t border-light-outline-variant/60 flex items-center justify-between will-change-transform"
              >
                <span className="font-script text-2xl sm:text-3xl text-light-primary">
                  {openingLetter.signature}
                </span>
                <span className="font-label text-xs font-semibold tracking-[0.18em] text-light-on-surface-variant">
                  {identity.celebrationDateShort}
                </span>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}