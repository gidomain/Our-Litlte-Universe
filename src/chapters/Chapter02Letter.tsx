import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { MailOpen, RotateCcw } from 'lucide-react';
import { AmbientParticles } from '../components/motion/AmbientParticles';
import { STORY_CONTENT } from '../content/storyContent';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

export function Chapter02Letter() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  const glowRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const envelopeShellRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const peekCardRef = useRef<HTMLDivElement>(null);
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

        gsap.set(glowRef.current, { scale: 0.72, opacity: 0.42 });
        gsap.set(envelopeShellRef.current, { y: 34, scale: 0.92, opacity: 0.96 });
        gsap.set(flapRef.current, { rotateX: 0, zIndex: 30 });
        gsap.set(sealRef.current, { scale: 1, y: 0, rotate: 0, opacity: 1 });
        gsap.set(peekCardRef.current, { y: 120, opacity: 0 });
        gsap.set(letterSheetRef.current, { y: 42, scale: 0.93, opacity: 0 });
        gsap.set([quoteRef.current, para1Ref.current, para2Ref.current, signatureRef.current], {
          opacity: 0,
          y: 16,
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinRef.current,
            start: 'top top',
            end: isDesktop ? '+=235%' : '+=190%',
            pin: true,
            pinSpacing: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        triggerRef.current = tl.scrollTrigger ?? null;

        // 0.00 -> 0.14: Camera approaches sealed envelope & warm light blooms
        tl.to(glowRef.current, { scale: 1.38, opacity: 0.92, ease: 'none', duration: 0.85 }, 0);
        tl.to(envelopeShellRef.current, { y: 14, scale: 1, opacity: 1, ease: 'power2.out', duration: 0.14 }, 0);

        // 0.10 -> 0.28: Header lifts gently; seal lifts; 3D flap opens upward (▲)
        tl.to(headerRef.current, { y: -22, opacity: 0.24, ease: 'power1.out', duration: 0.18 }, 0.1);
        tl.to(sealRef.current, { scale: 1.24, y: -12, rotate: 14, opacity: 0, ease: 'power2.in', duration: 0.12 }, 0.1);
        tl.to(flapRef.current, { rotateX: 180, ease: 'power2.inOut', duration: 0.2 }, 0.12);
        tl.fromTo(
          flapRef.current,
          { zIndex: 30 },
          { zIndex: 5, duration: 0.001, ease: 'steps(1)', immediateRender: false },
          0.22
        );

        // 0.22 -> 0.42: Inner letter slides up out of the envelope pocket mouth
        tl.to(peekCardRef.current, { y: -64, opacity: 1, ease: 'power2.out', duration: 0.2 }, 0.22);

        // 0.36 -> 0.54: Empty envelope drops & fades while full personal letter unfolds at center stage
        tl.to(
          envelopeShellRef.current,
          { y: 135, scale: 0.86, opacity: 0, ease: 'power2.inOut', duration: 0.2 },
          0.36
        );
        tl.to(
          letterSheetRef.current,
          { y: 0, scale: 1, opacity: 1, ease: 'power3.out', duration: 0.22 },
          0.34
        );
        tl.to(headerRef.current, { y: -8, opacity: 0.92, ease: 'power1.out', duration: 0.18 }, 0.48);

        // 0.50 -> 0.88: Progressive kinetic typography reveal (100% reversible on scroll up)
        tl.to(quoteRef.current, { opacity: 1, y: 0, ease: 'power2.out', duration: 0.11 }, 0.5);
        tl.to(para1Ref.current, { opacity: 1, y: 0, ease: 'power2.out', duration: 0.13 }, 0.59);
        tl.to(para2Ref.current, { opacity: 1, y: 0, ease: 'power2.out', duration: 0.13 }, 0.69);
        tl.to(signatureRef.current, { opacity: 1, y: 0, ease: 'power2.out', duration: 0.11 }, 0.79);

        // 0.90 -> 1.00: Quiet reading hold
        tl.to({}, { duration: 0.1 }, 0.9);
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
    gsap.to(window, { duration: 0.9, ease: 'power2.inOut', scrollTo: { y: targetY, autoKill: true } });
  };

  return (
    <section
      id="chapter-02"
      ref={sectionRef}
      className="relative bg-light-surface-container-low border-t border-light-outline-variant/50"
    >
      <div
        ref={pinRef}
        className="relative h-[100dvh] w-full overflow-hidden flex items-center justify-center px-4 sm:px-6"
      >
        <div className="absolute inset-0 film-grain pointer-events-none" aria-hidden="true" />
        <AmbientParticles variant="warm" className="opacity-65" />

        {/* Directional Golden Light Glow */}
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute w-[420px] h-[420px] sm:w-[540px] sm:h-[540px] rounded-full bg-[radial-gradient(circle,rgba(232,216,188,0.85)_0%,rgba(232,201,199,0.28)_50%,transparent_75%)] blur-2xl will-change-transform"
        />

        <div className="relative z-10 w-full max-w-2xl mx-auto flex flex-col items-center pt-14 pb-16 sm:pt-16 sm:pb-14">
          {/* Chapter Header */}
          <div ref={headerRef} className="text-center flex flex-col items-center gap-1 mb-5 sm:mb-7 will-change-transform">
            <span className="font-label text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-light-primary">
              {openingLetter.eyebrow}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-medium text-light-on-surface">
              {openingLetter.title}
            </h2>
            <p className="font-body text-xs sm:text-sm text-light-on-surface-variant">
              {openingLetter.hint}
            </p>
          </div>

          {/* Physical Envelope + Foreground Personal Letter Stage */}
          <div className="relative w-full max-w-xl min-h-[320px] sm:min-h-[360px] flex items-center justify-center perspective-scene">
            {/* Physical Envelope */}
            <div
              ref={envelopeShellRef}
              className="absolute z-[10] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[348px] sm:max-w-[420px] h-[204px] sm:h-[224px] rounded-xl shadow-[0_24px_54px_rgba(62,44,40,0.16)] will-change-transform"
            >
              {/* Inner Champagne Lining */}
              <div className="absolute inset-0 z-0 rounded-xl bg-gradient-to-b from-[#D9C29D] via-[#EBE0CE] to-[#F7F1E8] border border-light-outline-variant overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(62,44,40,0.14),transparent_58%)]" />
              </div>

              {/* Pocket Slot Clip-Mask for Emerging Letter Paper */}
              <div className="pointer-events-none absolute inset-x-0 -top-[160px] bottom-[8px] z-[12] overflow-hidden flex items-end justify-center px-5">
                <div
                  ref={peekCardRef}
                  className="w-full h-[180px] rounded-t-xl bg-[#FFFDF9] border border-soft-gold/70 shadow-md p-4 text-center flex flex-col items-center gap-1.5 will-change-transform"
                >
                  <span className="font-label text-[10px] font-semibold uppercase tracking-[0.2em] text-light-primary">
                    Personal Letter
                  </span>
                  <p className="font-headline text-base italic text-light-on-surface line-clamp-2">
                    {openingLetter.quote}
                  </p>
                </div>
              </div>

              {/* Front Paper Pocket Folds */}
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
                    onClick={() => scrubToProgress(0.86)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-[10px] font-semibold uppercase tracking-[0.18em] shadow-sm hover:scale-[1.03] transition-transform cursor-pointer"
                  >
                    <MailOpen className="w-3 h-3" aria-hidden="true" />
                    <span>Unfold Letter</span>
                  </button>
                </div>
              </div>

              {/* Top Triangular 3D Flap (Fixed rotateY(180deg) -> stands UP ▲ when opened!) */}
              <div
                ref={flapRef}
                style={{
                  transformOrigin: 'top center',
                  transformStyle: 'preserve-3d',
                }}
                className="pointer-events-none absolute top-0 inset-x-0 h-[116px] sm:h-[126px] will-change-transform"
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

              {/* Wax Seal */}
              <div
                ref={sealRef}
                className="pointer-events-none absolute top-[88px] sm:top-[96px] left-1/2 -translate-x-1/2 z-[35] w-14 h-14 sm:w-15 sm:h-15 rounded-full bg-gradient-to-br from-[#8B4A5A] via-burgundy to-[#532934] border-2 border-soft-gold shadow-[0_8px_20px_rgba(62,44,40,0.32)] flex items-center justify-center will-change-transform"
              >
                <div className="w-11 h-11 rounded-full border border-soft-gold/55 flex items-center justify-center">
                  <span className="font-script text-base sm:text-lg font-semibold text-soft-champagne">
                    {openingLetter.sealText}
                  </span>
                </div>
              </div>
            </div>

            {/* Foreground Scroll-Emerged Full Personal Letter Sheet */}
            <article
              ref={letterSheetRef}
              className="relative z-[30] w-full rounded-2xl bg-[#FFFDF9] border border-light-outline-variant p-5 sm:p-8 shadow-[0_24px_60px_rgba(62,44,40,0.16)] text-left flex flex-col gap-3 sm:gap-4 will-change-transform"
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
                className="font-headline text-lg sm:text-2xl font-medium text-light-on-surface italic leading-snug"
              >
                {openingLetter.quote}
              </p>

              <div className="flex flex-col gap-2.5 sm:gap-3 font-body text-sm sm:text-[15px] text-light-on-surface-variant leading-relaxed">
                <p ref={para1Ref}>{openingLetter.paragraphs[0]}</p>
                <p ref={para2Ref}>{openingLetter.paragraphs[1]}</p>
              </div>

              <div
                ref={signatureRef}
                className="pt-2.5 sm:pt-3 border-t border-light-outline-variant/60 flex items-center justify-between"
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