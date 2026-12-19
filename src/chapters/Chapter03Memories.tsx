import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STORY_CONTENT } from '../content/storyContent';

gsap.registerPlugin(ScrollTrigger);

export function Chapter03Memories() {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineWrapRef = useRef<HTMLDivElement>(null);
  const filmLineRef = useRef<HTMLDivElement>(null);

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

        // Chapter header kinetic entrance
        gsap.fromTo(
          '[data-ch3-header]',
          { opacity: 0, y: 28 * depth },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '[data-ch3-header-wrap]',
              start: 'top 84%',
              end: 'top 42%',
              scrub: 0.7,
            },
          }
        );

        // Center vertical film line draws down along the memory sequence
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

        // Shot 01: Curtain clip-path unmask + slow dolly-in + foreground petal sweep
        const shot1 = sectionRef.current?.querySelector('[data-shot="dolly-mask"]');
        if (shot1) {
          const media = shot1.querySelector('[data-shot-media]');
          const img = shot1.querySelector('[data-shot-img]');
          const text = shot1.querySelector('[data-shot-text]');
          const petal = shot1.querySelector('[data-shot-petal]');

          const tl1 = gsap.timeline({
            scrollTrigger: {
              trigger: shot1,
              start: 'top 88%',
              end: 'bottom 30%',
              scrub: 0.85,
            },
          });

          if (media) {
            tl1.fromTo(
              media,
              { clipPath: 'inset(14% 0% 14% 0% round 14px)', y: 24 * depth },
              { clipPath: 'inset(0% 0% 0% 0% round 14px)', y: -12 * depth, ease: 'none', duration: 0.65 },
              0
            );
          }
          if (img) {
            tl1.fromTo(img, { scale: 1.14 }, { scale: 1.0, ease: 'none', duration: 1 }, 0);
          }
          if (text) {
            tl1.fromTo(
              text,
              { opacity: 0.15, y: 36 * depth },
              { opacity: 1, y: -14 * depth, ease: 'none', duration: 0.75 },
              0.08
            );
          }
          if (petal) {
            tl1.fromTo(
              petal,
              { x: -24 * depth, y: 32 * depth, rotate: -14 },
              { x: 64 * depth, y: -56 * depth, rotate: 24, ease: 'none', duration: 1 },
              0
            );
          }
        }

        // Shot 02: Directional counter-pan (media pans from right, text pans from left)
        const shot2 = sectionRef.current?.querySelector('[data-shot="pan-left"]');
        if (shot2) {
          const media = shot2.querySelector('[data-shot-media]');
          const text = shot2.querySelector('[data-shot-text]');

          const tl2 = gsap.timeline({
            scrollTrigger: {
              trigger: shot2,
              start: 'top 88%',
              end: 'bottom 32%',
              scrub: 0.85,
            },
          });

          if (media) {
            tl2.fromTo(
              media,
              { x: 56 * depth, scale: 0.94, opacity: 0.45 },
              { x: 0, scale: 1.03, opacity: 1, ease: 'none', duration: 0.75 },
              0
            );
          }
          if (text) {
            tl2.fromTo(
              text,
              { x: -42 * depth, opacity: 0.15 },
              { x: 0, opacity: 1, ease: 'none', duration: 0.7 },
              0.06
            );
          }
        }

        // Shot 03: Multi-depth overlapping frames (center pulls forward, side frames drift outward)
        const shot3 = sectionRef.current?.querySelector('[data-shot="multi-depth"]');
        if (shot3) {
          const media = shot3.querySelector('[data-shot-media]');
          const bgLeft = shot3.querySelector('[data-shot-bg-left]');
          const bgRight = shot3.querySelector('[data-shot-bg-right]');
          const text = shot3.querySelector('[data-shot-text]');

          const tl3 = gsap.timeline({
            scrollTrigger: {
              trigger: shot3,
              start: 'top 88%',
              end: 'bottom 28%',
              scrub: 0.85,
            },
          });

          if (media) {
            tl3.fromTo(media, { scale: 0.9, y: 22 * depth }, { scale: 1.05, y: -12 * depth, ease: 'none', duration: 1 }, 0);
          }
          if (bgLeft) {
            tl3.fromTo(
              bgLeft,
              { x: -12 * depth, y: 34 * depth, rotate: -3 },
              { x: -42 * depth, y: -28 * depth, rotate: -10, ease: 'none', duration: 1 },
              0
            );
          }
          if (bgRight) {
            tl3.fromTo(
              bgRight,
              { x: 12 * depth, y: -26 * depth, rotate: 3 },
              { x: 42 * depth, y: 26 * depth, rotate: 10, ease: 'none', duration: 1 },
              0
            );
          }
          if (text) {
            tl3.fromTo(
              text,
              { opacity: 0.15, y: 30 * depth },
              { opacity: 1, y: 0, ease: 'none', duration: 0.65 },
              0.1
            );
          }
        }

        // Shot 04: Gentle tilt-to-level + dolly-out settle
        const shot4 = sectionRef.current?.querySelector('[data-shot="tilt-level"]');
        if (shot4) {
          const media = shot4.querySelector('[data-shot-media]');
          const text = shot4.querySelector('[data-shot-text]');

          const tl4 = gsap.timeline({
            scrollTrigger: {
              trigger: shot4,
              start: 'top 88%',
              end: 'bottom 30%',
              scrub: 0.85,
            },
          });

          if (media) {
            tl4.fromTo(
              media,
              { rotate: -4 * depth, scale: 1.07, opacity: 0.45 },
              { rotate: 0, scale: 1.0, opacity: 1, ease: 'none', duration: 0.8 },
              0
            );
          }
          if (text) {
            tl4.fromTo(
              text,
              { opacity: 0.15, y: 32 * depth },
              { opacity: 1, y: -10 * depth, ease: 'none', duration: 0.72 },
              0.08
            );
          }
        }

        // Shot 05: Panoramic 16:9 horizon widen into Chapter 04
        const shot5 = sectionRef.current?.querySelector('[data-shot="panoramic"]');
        if (shot5) {
          const media = shot5.querySelector('[data-shot-media]');
          const text = shot5.querySelector('[data-shot-text]');

          const tl5 = gsap.timeline({
            scrollTrigger: {
              trigger: shot5,
              start: 'top 88%',
              end: 'bottom 32%',
              scrub: 0.85,
            },
          });

          if (media) {
            tl5.fromTo(
              media,
              { scale: 0.93, y: 20 * depth, opacity: 0.5 },
              { scale: 1.03, y: -8 * depth, opacity: 1, ease: 'none', duration: 0.85 },
              0
            );
          }
          if (text) {
            tl5.fromTo(
              text,
              { opacity: 0.15, y: 26 * depth },
              { opacity: 1, y: 0, ease: 'none', duration: 0.7 },
              0.1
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
      className="relative py-24 sm:py-28 px-4 sm:px-6 bg-light-surface overflow-x-clip"
    >
      <div className="max-w-5xl mx-auto">
        <header
          data-ch3-header-wrap
          className="text-center max-w-2xl mx-auto mb-16 sm:mb-24 flex flex-col items-center gap-3"
        >
          <span
            data-ch3-header
            className="font-label text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-light-primary"
          >
            {memoriesHeader.eyebrow}
          </span>
          <h2
            data-ch3-header
            className="font-display text-3xl sm:text-4xl md:text-5xl font-medium text-light-on-surface text-balance leading-[1.12]"
          >
            {memoriesHeader.title}
          </h2>
          <p
            data-ch3-header
            className="font-body text-sm sm:text-base text-light-on-surface-variant text-balance leading-relaxed"
          >
            {memoriesHeader.subtitle}
          </p>
        </header>

        <div ref={timelineWrapRef} className="relative flex flex-col gap-20 sm:gap-28 md:gap-32">
          {/* Desktop Vertical Film Line */}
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
                  className="relative grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-10 items-center"
                >
                  <div
                    data-shot-petal
                    aria-hidden="true"
                    className="hidden md:block pointer-events-none absolute -left-8 top-6 w-14 h-14 text-muted-blush/80 z-20 will-change-transform"
                  >
                    <svg viewBox="0 0 64 64" fill="currentColor" className="w-full h-full">
                      <path d="M32 6C18 18 12 31 14 43C16 54 25 60 35 58C46 56 53 45 51 33C49 21 41 12 32 6Z" />
                    </svg>
                  </div>

                  <div className="md:col-span-6 will-change-transform" data-shot-media>
                    <div className="rounded-xl overflow-hidden bg-light-surface-container border border-light-outline-variant shadow-[0_18px_42px_rgba(62,44,40,0.10)] aspect-[4/3]">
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

                  <div
                    data-shot-text
                    className="md:col-span-6 md:pl-10 flex flex-col gap-2.5 will-change-transform"
                  >
                    <span className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-light-primary">
                      {shot.chapterLabel}
                    </span>
                    <h3 className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface">
                      {shot.title}
                    </h3>
                    <p className="font-body text-sm sm:text-[15px] text-light-on-surface-variant max-w-prose leading-relaxed">
                      {shot.caption}
                    </p>
                  </div>
                </article>
              );
            }

            if (shot.layout === 'pan-left') {
              return (
                <article
                  key={shot.id}
                  data-shot="pan-left"
                  className="relative grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-10 items-center"
                >
                  <div className="md:col-span-6 md:order-2 will-change-transform" data-shot-media>
                    <div className="rounded-xl overflow-hidden bg-light-surface-container border border-light-outline-variant shadow-[0_18px_42px_rgba(62,44,40,0.10)] aspect-[16/10]">
                      <img
                        src={shot.image}
                        alt={shot.alt}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  <div
                    data-shot-text
                    className="md:col-span-6 md:order-1 md:pr-10 md:text-right flex flex-col gap-2.5 md:items-end will-change-transform"
                  >
                    <span className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-light-primary">
                      {shot.chapterLabel}
                    </span>
                    <h3 className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface">
                      {shot.title}
                    </h3>
                    <p className="font-body text-sm sm:text-[15px] text-light-on-surface-variant max-w-prose leading-relaxed">
                      {shot.caption}
                    </p>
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
                  className="relative grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-10 items-center"
                >
                  <div className="md:col-span-6 relative flex items-center justify-center py-6">
                    {leftSupport && (
                      <div
                        data-shot-bg-left
                        className="hidden sm:block absolute left-0 top-3 w-36 aspect-[4/3] rounded-lg overflow-hidden border border-light-outline-variant shadow-md opacity-80 will-change-transform"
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
                        className="hidden sm:block absolute right-0 bottom-3 w-36 aspect-[4/3] rounded-lg overflow-hidden border border-light-outline-variant shadow-md opacity-80 will-change-transform"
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
                      className="relative z-10 w-4/5 max-w-xs rounded-xl overflow-hidden bg-light-surface-container border border-light-outline-variant shadow-[0_22px_50px_rgba(62,44,40,0.16)] aspect-[3/4] will-change-transform"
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

                  <div
                    data-shot-text
                    className="md:col-span-6 md:pl-10 flex flex-col gap-2.5 will-change-transform"
                  >
                    <span className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-light-primary">
                      {shot.chapterLabel}
                    </span>
                    <h3 className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface">
                      {shot.title}
                    </h3>
                    <p className="font-body text-sm sm:text-[15px] text-light-on-surface-variant max-w-prose leading-relaxed">
                      {shot.caption}
                    </p>
                  </div>
                </article>
              );
            }

            if (shot.layout === 'tilt-level') {
              return (
                <article
                  key={shot.id}
                  data-shot="tilt-level"
                  className="relative grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-10 items-center"
                >
                  <div className="md:col-span-6 md:order-2 will-change-transform" data-shot-media>
                    <div className="rounded-xl overflow-hidden bg-light-surface-container border border-light-outline-variant shadow-[0_18px_42px_rgba(62,44,40,0.10)] aspect-[4/3]">
                      <img
                        src={shot.image}
                        alt={shot.alt}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  <div
                    data-shot-text
                    className="md:col-span-6 md:order-1 md:pr-10 md:text-right flex flex-col gap-2.5 md:items-end will-change-transform"
                  >
                    <span className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-light-primary">
                      {shot.chapterLabel}
                    </span>
                    <h3 className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface">
                      {shot.title}
                    </h3>
                    <p className="font-body text-sm sm:text-[15px] text-light-on-surface-variant max-w-prose leading-relaxed">
                      {shot.caption}
                    </p>
                  </div>
                </article>
              );
            }

            return (
              <article
                key={shot.id}
                data-shot="panoramic"
                className="relative grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-10 items-center"
              >
                <div className="md:col-span-7 will-change-transform" data-shot-media>
                  <div className="rounded-xl overflow-hidden bg-light-surface-container border border-light-outline-variant shadow-[0_20px_48px_rgba(62,44,40,0.12)] aspect-[16/9]">
                    <img
                      src={shot.image}
                      alt={shot.alt}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div
                  data-shot-text
                  className="md:col-span-5 md:pl-8 flex flex-col gap-2.5 will-change-transform"
                >
                  <span className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-light-primary">
                    {shot.chapterLabel}
                  </span>
                  <h3 className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface">
                    {shot.title}
                  </h3>
                  <p className="font-body text-sm sm:text-[15px] text-light-on-surface-variant max-w-prose leading-relaxed">
                    {shot.caption}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}