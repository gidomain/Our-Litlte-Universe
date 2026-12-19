import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KineticText } from '../components/motion/KineticText';
import { STORY_CONTENT } from '../content/storyContent';

gsap.registerPlugin(ScrollTrigger);

export function Chapter03Memories() {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineWrapRef = useRef<HTMLDivElement>(null);
  const filmLineRef = useRef<HTMLDivElement>(null);
  const orbTopRef = useRef<HTMLDivElement>(null);
  const orbMidRef = useRef<HTMLDivElement>(null);

  const { memoriesHeader, memories } = STORY_CONTENT;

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

        if (orbTopRef.current) {
          gsap.to(orbTopRef.current, {
            y: -130 * depth,
            x: 45 * depth,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          });
        }
        if (orbMidRef.current) {
          gsap.to(orbMidRef.current, {
            y: 150 * depth,
            x: -55 * depth,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          });
        }

        if (filmLineRef.current && timelineWrapRef.current) {
          gsap.fromTo(
            filmLineRef.current,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: timelineWrapRef.current,
                start: 'top 75%',
                end: 'bottom 65%',
                scrub: 0.6,
              },
            }
          );
        }

        // Shot 01: Bolder 3D Spatial Swing + Curtain Mask + Dolly-In
        const shot1 = sectionRef.current?.querySelector('[data-shot="dolly-mask"]');
        if (shot1) {
          const media = shot1.querySelector('[data-shot-media]');
          const backplate = shot1.querySelector('[data-shot-backplate]');
          const img = shot1.querySelector('[data-shot-img]');
          const petal = shot1.querySelector('[data-shot-petal]');

          const tl1 = gsap.timeline({
            scrollTrigger: {
              trigger: shot1,
              start: 'top 90%',
              end: 'bottom 26%',
              scrub: 0.85,
            },
          });

          if (media) {
            tl1.fromTo(
              media,
              {
                clipPath: 'inset(14% 0% 14% 0% round 14px)',
                y: 34 * depth,
                rotateY: -18 * depth,
                rotateX: 10 * depth,
                transformPerspective: 1100,
              },
              {
                clipPath: 'inset(0% 0% 0% 0% round 14px)',
                y: -16 * depth,
                rotateY: 5 * depth,
                rotateX: -2 * depth,
                ease: 'none',
                duration: 0.9,
              },
              0
            );
          }
          if (backplate) {
            tl1.fromTo(
              backplate,
              { x: -18 * depth, y: 26 * depth, rotateY: -22 * depth, transformPerspective: 1100 },
              { x: 14 * depth, y: -12 * depth, rotateY: 8 * depth, ease: 'none', duration: 0.9 },
              0
            );
          }
          if (img) {
            tl1.fromTo(img, { scale: 1.2 }, { scale: 1.0, ease: 'none', duration: 1 }, 0);
          }
          if (petal) {
            tl1.fromTo(
              petal,
              { x: -24 * depth, y: 40 * depth, rotate: -14 },
              { x: 76 * depth, y: -66 * depth, rotate: 28, ease: 'none', duration: 1 },
              0
            );
          }
        }

        // Shot 02: 3D Counter-Pan Swing
        const shot2 = sectionRef.current?.querySelector('[data-shot="pan-left"]');
        if (shot2) {
          const media = shot2.querySelector('[data-shot-media]');
          const backplate = shot2.querySelector('[data-shot-backplate]');

          const tl2 = gsap.timeline({
            scrollTrigger: {
              trigger: shot2,
              start: 'top 90%',
              end: 'bottom 28%',
              scrub: 0.85,
            },
          });

          if (media) {
            tl2.fromTo(
              media,
              {
                x: 68 * depth,
                scale: 0.9,
                rotateY: 20 * depth,
                rotateX: 8 * depth,
                opacity: 0.35,
                transformPerspective: 1100,
              },
              {
                x: 0,
                scale: 1.04,
                rotateY: -5 * depth,
                rotateX: -2 * depth,
                opacity: 1,
                ease: 'none',
                duration: 0.9,
              },
              0
            );
          }
          if (backplate) {
            tl2.fromTo(
              backplate,
              { x: 30 * depth, y: 24 * depth, rotateY: 24 * depth, transformPerspective: 1100 },
              { x: -12 * depth, y: -10 * depth, rotateY: -8 * depth, ease: 'none', duration: 0.9 },
              0
            );
          }
        }

        // Shot 03: 3D Diorama Overlapping Frames
        const shot3 = sectionRef.current?.querySelector('[data-shot="multi-depth"]');
        if (shot3) {
          const media = shot3.querySelector('[data-shot-media]');
          const bgLeft = shot3.querySelector('[data-shot-bg-left]');
          const bgRight = shot3.querySelector('[data-shot-bg-right]');

          const tl3 = gsap.timeline({
            scrollTrigger: {
              trigger: shot3,
              start: 'top 90%',
              end: 'bottom 24%',
              scrub: 0.85,
            },
          });

          if (media) {
            tl3.fromTo(
              media,
              { scale: 0.86, y: 30 * depth, rotateX: 12 * depth, transformPerspective: 1100 },
              { scale: 1.06, y: -16 * depth, rotateX: -3 * depth, ease: 'none', duration: 1 },
              0
            );
          }
          if (bgLeft) {
            tl3.fromTo(
              bgLeft,
              { x: -8 * depth, y: 46 * depth, rotate: -3, rotateY: 22 * depth, transformPerspective: 1000 },
              { x: -54 * depth, y: -38 * depth, rotate: -12, rotateY: 6 * depth, ease: 'none', duration: 1 },
              0
            );
          }
          if (bgRight) {
            tl3.fromTo(
              bgRight,
              { x: 8 * depth, y: -36 * depth, rotate: 3, rotateY: -22 * depth, transformPerspective: 1000 },
              { x: 54 * depth, y: 34 * depth, rotate: 12, rotateY: -6 * depth, ease: 'none', duration: 1 },
              0
            );
          }
        }

        // Shot 04: 3D Dutch-Angle Tilt-to-Level + Dolly-Out
        const shot4 = sectionRef.current?.querySelector('[data-shot="tilt-level"]');
        if (shot4) {
          const media = shot4.querySelector('[data-shot-media]');
          const backplate = shot4.querySelector('[data-shot-backplate]');

          const tl4 = gsap.timeline({
            scrollTrigger: {
              trigger: shot4,
              start: 'top 90%',
              end: 'bottom 26%',
              scrub: 0.85,
            },
          });

          if (media) {
            tl4.fromTo(
              media,
              {
                rotateZ: -6 * depth,
                rotateY: 16 * depth,
                rotateX: 10 * depth,
                scale: 1.08,
                opacity: 0.35,
                transformPerspective: 1100,
              },
              {
                rotateZ: 0,
                rotateY: -4 * depth,
                rotateX: 0,
                scale: 1.0,
                opacity: 1,
                ease: 'none',
                duration: 0.88,
              },
              0
            );
          }
          if (backplate) {
            tl4.fromTo(
              backplate,
              { rotateZ: 5 * depth, x: 24 * depth, y: 22 * depth },
              { rotateZ: -2 * depth, x: -12 * depth, y: -10 * depth, ease: 'none', duration: 0.88 },
              0
            );
          }
        }

        // Shot 05: Widescreen 3D Panoramic Cinema Unmask
        const shot5 = sectionRef.current?.querySelector('[data-shot="panoramic"]');
        if (shot5) {
          const media = shot5.querySelector('[data-shot-media]');
          const tl5 = gsap.timeline({
            scrollTrigger: {
              trigger: shot5,
              start: 'top 90%',
              end: 'bottom 28%',
              scrub: 0.85,
            },
          });

          if (media) {
            tl5.fromTo(
              media,
              {
                clipPath: 'inset(10% 0% 10% 0% round 16px)',
                rotateX: 16 * depth,
                scale: 0.89,
                y: 32 * depth,
                opacity: 0.4,
                transformPerspective: 1100,
              },
              {
                clipPath: 'inset(0% 0% 0% 0% round 16px)',
                rotateX: 0,
                scale: 1.04,
                y: -10 * depth,
                opacity: 1,
                ease: 'none',
                duration: 0.9,
              },
              0
            );
          }
        }
      },
      sectionRef
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      id="chapter-03"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-4 sm:px-6 bg-light-surface overflow-x-clip"
    >
      <div className="absolute inset-0 film-grain pointer-events-none" aria-hidden="true" /><div className="cinema-light-beam pointer-events-none absolute -inset-x-24 top-0 h-[520px] opacity-70" aria-hidden="true" />

      <div
        ref={orbTopRef}
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-[18%] w-[420px] h-[420px] rounded-full bg-soft-champagne/35 blur-3xl will-change-transform"
      />
      <div
        ref={orbMidRef}
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-[55%] w-[460px] h-[460px] rounded-full bg-muted-blush/35 blur-3xl will-change-transform"
      />

      <div className="relative z-10 max-w-5xl mx-auto">
        <header className="text-center max-w-2xl mx-auto mb-16 sm:mb-24 flex flex-col items-center gap-3 perspective-scene">
          <span className="font-label text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-light-primary">
            {memoriesHeader.eyebrow}
          </span>
          <KineticText
            as="h2"
            mode="scrub"
            text={memoriesHeader.title}
            className="font-display text-3xl sm:text-4xl md:text-5xl font-medium text-light-on-surface text-balance leading-[1.12]"
          />
          <KineticText
            as="p"
            mode="trigger"
            text={memoriesHeader.subtitle}
            className="font-body text-sm sm:text-base text-light-on-surface-variant text-balance leading-relaxed"
          />
        </header>

        <div ref={timelineWrapRef} className="relative flex flex-col gap-20 sm:gap-28 md:gap-36">
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-light-outline-variant/35"
          >
            <div
              ref={filmLineRef}
              className="w-full h-full bg-gradient-to-b from-light-primary via-dusty-rose to-soft-gold origin-top will-change-transform"
            />
          </div>

          {memories.map((shot) => {
            if (shot.layout === 'dolly-mask') {
              return (
                <article
                  key={shot.id}
                  data-shot="dolly-mask"
                  className="relative grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-10 items-center perspective-scene"
                >
                  <div
                    data-shot-petal
                    aria-hidden="true"
                    className="hidden md:block pointer-events-none absolute -left-8 top-6 w-14 h-14 text-muted-blush/80 z-20 will-change-transform"
                  >
                    <svg viewBox="0 0 64 64" fill="currentColor" className="w-full h-full">
                      <path d="M32 58C14 48 8 24 22 10C28 14 31 12 32 10C35 6 43 7 48 13C58 26 52 48 32 58Z" />
                    </svg>
                  </div>

                  <div className="md:col-span-6 relative">
                    <div
                      data-shot-backplate
                      aria-hidden="true"
                      className="hidden sm:block pointer-events-none absolute -inset-2.5 rounded-2xl border border-soft-gold/45 bg-soft-champagne/25 will-change-transform"
                    />
                    <div className="relative z-10 will-change-transform" data-shot-media>
                      <div className="rounded-xl overflow-hidden bg-light-surface-container border border-light-outline-variant shadow-[0_24px_54px_rgba(62,44,40,0.16)] aspect-[4/3]">
                        <img
                          data-shot-img
                          src={shot.image}
                          alt={shot.alt}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover will-change-transform"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-6 md:pl-10 flex flex-col gap-2.5">
                    <span className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-light-primary">
                      {shot.chapterLabel}
                    </span>
                    <KineticText
                      as="h3"
                      mode="scrub"
                      text={shot.title}
                      className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface"
                    />
                    <KineticText
                      as="p"
                      mode="trigger"
                      text={shot.caption}
                      className="font-body text-sm sm:text-[15px] text-light-on-surface-variant max-w-prose leading-relaxed"
                    />
                  </div>
                </article>
              );
            }

            if (shot.layout === 'pan-left') {
              return (
                <article
                  key={shot.id}
                  data-shot="pan-left"
                  className="relative grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-10 items-center perspective-scene"
                >
                  <div className="md:col-span-6 md:order-2 relative">
                    <div
                      data-shot-backplate
                      aria-hidden="true"
                      className="hidden sm:block pointer-events-none absolute -inset-2.5 rounded-2xl border border-dusty-rose/40 bg-muted-blush/20 will-change-transform"
                    />
                    <div className="relative z-10 will-change-transform" data-shot-media>
                      <div className="rounded-xl overflow-hidden bg-light-surface-container border border-light-outline-variant shadow-[0_24px_54px_rgba(62,44,40,0.16)] aspect-[16/10]">
                        <img
                          src={shot.image}
                          alt={shot.alt}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-6 md:order-1 md:pr-10 md:text-right flex flex-col gap-2.5 md:items-end">
                    <span className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-light-primary">
                      {shot.chapterLabel}
                    </span>
                    <KineticText
                      as="h3"
                      mode="scrub"
                      text={shot.title}
                      className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface"
                    />
                    <KineticText
                      as="p"
                      mode="trigger"
                      text={shot.caption}
                      className="font-body text-sm sm:text-[15px] text-light-on-surface-variant max-w-prose leading-relaxed"
                    />
                  </div>
                </article>
              );
            }

            if (shot.layout === 'multi-depth') {
              const leftSupport = shot.supportingImages?.[0];
              const rightSupport = shot.supportingImages?.[1];

              return (
                <article
                  key={shot.id}
                  data-shot="multi-depth"
                  className="relative grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-10 items-center perspective-scene"
                >
                  <div className="md:col-span-6 relative flex items-center justify-center py-6">
                    {leftSupport && (
                      <div
                        data-shot-bg-left
                        className="hidden sm:block absolute left-0 top-3 w-36 aspect-[4/3] rounded-lg overflow-hidden border border-light-outline-variant shadow-xl opacity-85 will-change-transform"
                      >
                        <img
                          src={leftSupport}
                          alt="Kenangan pendukung pertama"
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    {rightSupport && (
                      <div
                        data-shot-bg-right
                        className="hidden sm:block absolute right-0 bottom-3 w-36 aspect-[4/3] rounded-lg overflow-hidden border border-light-outline-variant shadow-xl opacity-85 will-change-transform"
                      >
                        <img
                          src={rightSupport}
                          alt="Kenangan pendukung kedua"
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div
                      data-shot-media
                      className="relative z-10 w-4/5 max-w-xs rounded-xl overflow-hidden bg-light-surface-container border border-light-outline-variant shadow-[0_28px_64px_rgba(62,44,40,0.20)] aspect-[3/4] will-change-transform"
                    >
                      <img
                        src={shot.image}
                        alt={shot.alt}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-6 md:pl-10 flex flex-col gap-2.5">
                    <span className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-light-primary">
                      {shot.chapterLabel}
                    </span>
                    <KineticText
                      as="h3"
                      mode="scrub"
                      text={shot.title}
                      className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface"
                    />
                    <KineticText
                      as="p"
                      mode="trigger"
                      text={shot.caption}
                      className="font-body text-sm sm:text-[15px] text-light-on-surface-variant max-w-prose leading-relaxed"
                    />
                  </div>
                </article>
              );
            }

            if (shot.layout === 'tilt-level') {
              return (
                <article
                  key={shot.id}
                  data-shot="tilt-level"
                  className="relative grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-10 items-center perspective-scene"
                >
                  <div className="md:col-span-6 md:order-2 relative">
                    <div
                      data-shot-backplate
                      aria-hidden="true"
                      className="hidden sm:block pointer-events-none absolute -inset-2.5 rounded-2xl border border-soft-gold/45 bg-soft-champagne/25 will-change-transform"
                    />
                    <div className="relative z-10 will-change-transform" data-shot-media>
                      <div className="rounded-xl overflow-hidden bg-light-surface-container border border-light-outline-variant shadow-[0_24px_54px_rgba(62,44,40,0.16)] aspect-[4/3]">
                        <img
                          src={shot.image}
                          alt={shot.alt}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-6 md:order-1 md:pr-10 md:text-right flex flex-col gap-2.5 md:items-end">
                    <span className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-light-primary">
                      {shot.chapterLabel}
                    </span>
                    <KineticText
                      as="h3"
                      mode="scrub"
                      text={shot.title}
                      className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface"
                    />
                    <KineticText
                      as="p"
                      mode="trigger"
                      text={shot.caption}
                      className="font-body text-sm sm:text-[15px] text-light-on-surface-variant max-w-prose leading-relaxed"
                    />
                  </div>
                </article>
              );
            }

            return (
              <article
                key={shot.id}
                data-shot="panoramic"
                className="relative grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-10 items-center perspective-scene"
              >
                <div className="md:col-span-7 will-change-transform" data-shot-media>
                  <div className="rounded-xl overflow-hidden bg-light-surface-container border border-light-outline-variant shadow-[0_28px_64px_rgba(62,44,40,0.18)] aspect-[16/9]">
                    <img
                      src={shot.image}
                      alt={shot.alt}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="md:col-span-5 md:pl-8 flex flex-col gap-2.5">
                  <span className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-light-primary">
                    {shot.chapterLabel}
                  </span>
                  <KineticText
                    as="h3"
                    mode="scrub"
                    text={shot.title}
                    className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface"
                  />
                  <KineticText
                    as="p"
                    mode="trigger"
                    text={shot.caption}
                    className="font-body text-sm sm:text-[15px] text-light-on-surface-variant max-w-prose leading-relaxed"
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}