import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { Expand } from 'lucide-react';
import { LightboxModal } from '../components/gallery/LightboxModal';
import { KineticText } from '../components/motion/KineticText';
import { STORY_CONTENT } from '../content/storyContent';
import type { GalleryCategory } from '../types/story';

gsap.registerPlugin(ScrollTrigger);

export function Chapter05Gallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const bgGlowRef = useRef<HTMLDivElement>(null);

  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const { galleryHeader, gallery } = STORY_CONTENT;

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') return gallery;
    return gallery.filter((item) => item.category === activeCategory);
  }, [activeCategory, gallery]);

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

        const cards = Array.from(
          trackRef.current?.querySelectorAll<HTMLElement>('[data-gallery-card]') ?? []
        );

        if (isDesktop && pinRef.current && viewportRef.current && trackRef.current) {
          const getMaxShift = () => {
            if (!trackRef.current || !viewportRef.current) return 0;
            return Math.max(0, trackRef.current.scrollWidth - viewportRef.current.clientWidth + 40);
          };

          const update3DCoverflow = () => {
            if (!viewportRef.current) return;
            const vpRect = viewportRef.current.getBoundingClientRect();
            const vpCenter = vpRect.left + vpRect.width / 2;

            cards.forEach((card) => {
              const cRect = card.getBoundingClientRect();
              const cardCenter = cRect.left + cRect.width / 2;
              const norm = Math.max(-1.2, Math.min(1.2, (cardCenter - vpCenter) / (vpRect.width * 0.55)));
              const rotY = -norm * 14;
              const scale = 1.03 - Math.abs(norm) * 0.08;
              const yShift = Math.abs(norm) * 10;

              card.style.transform = `perspective(1100px) rotateY(${rotY.toFixed(2)}deg) translateY(${yShift.toFixed(1)}px) scale(${scale.toFixed(3)})`;
            });
          };

          const shift = getMaxShift();
          if (shift > 20) {
            gsap.to(trackRef.current, {
              x: () => -getMaxShift(),
              ease: 'none',
              scrollTrigger: {
                trigger: pinRef.current,
                start: 'top top',
                end: () => `+=${Math.max(520, getMaxShift() * 1.15)}`,
                pin: true,
                pinSpacing: true,
                scrub: 0.85,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                onUpdate: update3DCoverflow,
                onRefresh: update3DCoverflow,
              },
            });

            if (bgGlowRef.current) {
              gsap.to(bgGlowRef.current, {
                xPercent: 18,
                scale: 1.25,
                ease: 'none',
                scrollTrigger: {
                  trigger: pinRef.current,
                  start: 'top top',
                  end: () => `+=${Math.max(520, getMaxShift() * 1.15)}`,
                  scrub: 0.9,
                },
              });
            }
          }

          update3DCoverflow();
          return;
        }

        // Mobile vertical 3D depth card reveal (no horizontal overflow)
        cards.forEach((card) => {
          gsap.fromTo(
            card,
            { opacity: 0.35, y: 26, rotateX: 8, scale: 0.95 },
            {
              opacity: 1,
              y: 0,
              rotateX: 0,
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top 90%',
                end: 'top 55%',
                scrub: 0.7,
              },
            }
          );
        });
      },
      sectionRef
    );

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 60);
    return () => {
      window.clearTimeout(refreshId);
      mm.revert();
    };
  }, [activeCategory, filteredItems.length]);

  return (
    <section
      id="chapter-05"
      ref={sectionRef}
      className="relative bg-light-surface overflow-x-clip"
    >
      <div
        ref={pinRef}
        className="relative min-h-[100dvh] md:h-[100dvh] flex flex-col justify-center py-20 md:py-0 px-4 sm:px-6 overflow-hidden"
      >
        <div className="absolute inset-0 film-grain pointer-events-none" aria-hidden="true" />

        {/* Parallax Warm Gallery Ambient Light */}
        <div
          ref={bgGlowRef}
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-soft-champagne/40 blur-3xl opacity-65 will-change-transform"
        />

        <div className="relative z-10 max-w-6xl w-full mx-auto pt-8 md:pt-12 pb-6 md:pb-8">
          <header className="text-center max-w-2xl mx-auto mb-5 sm:mb-6 flex flex-col items-center gap-2">
            <span className="font-label text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-light-primary">
              {galleryHeader.eyebrow}
            </span>
            <KineticText as="h2" mode="trigger" text={galleryHeader.title} className="font-display text-3xl sm:text-4xl md:text-5xl font-medium text-light-on-surface text-balance leading-[1.12]" />
          </header>

          {/* Interactive Category Filters */}
          <div
            role="tablist"
            aria-label="Gallery categories"
            className="flex flex-wrap items-center justify-center gap-2 mb-6 sm:mb-8"
          >
            {galleryHeader.categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <motion.button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setLightboxIdx(null);
                    setActiveCategory(cat);
                  }}
                  className={`px-3.5 py-1.5 rounded-full font-label text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                    active
                      ? 'bg-light-primary text-light-on-primary shadow-sm'
                      : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-secondary-container'
                  }`}
                >
                  {cat}
                </motion.button>
              );
            })}
          </div>

          {/* 3D Exhibition Film Strip Viewport */}
          <div ref={viewportRef} className="w-full md:overflow-hidden py-3">
            <div
              ref={trackRef}
              className="grid grid-cols-1 gap-6 md:flex md:flex-nowrap md:gap-8 md:px-6 items-stretch will-change-transform"
            >
              {filteredItems.map((item, idx) => (
                <div
                  key={item.id}
                  data-gallery-card
                  className="md:w-[340px] lg:w-[370px] md:shrink-0 will-change-transform"
                >
                  <motion.article
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => setLightboxIdx(idx)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setLightboxIdx(idx);
                      }
                    }}
                    className="group h-full rounded-xl bg-warm-ivory p-4 border border-light-outline-variant shadow-[0_18px_40px_rgba(62,44,40,0.11)] hover:shadow-[0_24px_50px_rgba(62,44,40,0.16)] flex flex-col justify-between gap-3.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-light-secondary-container">
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center justify-center w-8 h-8 rounded-full bg-deep-midnight/55 text-warm-ivory backdrop-blur-xs opacity-85 group-hover:opacity-100 transition-opacity">
                        <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-[10px] font-semibold uppercase tracking-[0.18em] text-light-primary">
                          {item.category}
                        </span>
                        <span className="font-label text-[10px] uppercase tracking-wider text-light-on-surface-variant/75">
                          {item.dateLabel}
                        </span>
                      </div>
                      <h3 className="font-title text-xl font-semibold text-light-on-surface">
                        {item.title}
                      </h3>
                      <p className="font-body text-xs sm:text-sm text-light-on-surface-variant leading-relaxed">
                        {item.caption}
                      </p>
                    </div>
                  </motion.article>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <LightboxModal
        items={filteredItems}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onSelectIndex={setLightboxIdx}
      />
    </section>
  );
}