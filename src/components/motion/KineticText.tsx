import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type TextTag = 'h1' | 'h2' | 'h3' | 'p' | 'span';
type KineticMode = 'entrance' | 'scrub' | 'trigger' | 'writing' | 'drift' | 'parallax';

interface KineticTextProps {
  text: string;
  as?: TextTag;
  className?: string;
  mode?: KineticMode;
  delay?: number;
  start?: string;
  end?: string;
  parallaxDistance?: number;
}

export function KineticText({
  text,
  as: Tag = 'h2',
  className = '',
  mode = 'scrub',
  delay = 0,
  start = 'top 88%',
  end = 'top 46%',
  parallaxDistance = 26,
}: KineticTextProps) {
  const rootRef = useRef<HTMLElement>(null);
  const words = text.split(' ');

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add(
      {
        isDesktop: '(min-width: 768px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        if (context.conditions?.reduceMotion) return;
        const isDesktop = Boolean(context.conditions?.isDesktop);
        const depth = isDesktop ? 1 : 0.45;
        const nodes = el.querySelectorAll<HTMLElement>('[data-kinetic-word]');

        if (mode === 'drift') {
          if (nodes.length > 0) {
            gsap.to(nodes, {
              y: -5 * depth,
              duration: 2.6,
              repeat: -1,
              yoyo: true,
              stagger: { each: 0.08, from: 'start' },
              ease: 'sine.inOut',
            });
          }
          return;
        }

        if (mode === 'parallax') {
          gsap.fromTo(
            el,
            { y: parallaxDistance * depth, rotateX: 8 * depth, transformPerspective: 1000 },
            {
              y: -parallaxDistance * depth,
              rotateX: -4 * depth,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.85,
              },
            }
          );
          return;
        }

        if (nodes.length === 0) return;

        if (mode === 'writing') {
          gsap.fromTo(
            nodes,
            {
              clipPath: 'inset(0% 100% 0% 0%)',
              x: -8 * depth,
              opacity: 0.15,
            },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              x: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.032,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: el,
                start,
                toggleActions: 'play none none reverse',
              },
            }
          );
          return;
        }

        if (mode === 'entrance') {
          gsap.fromTo(
            nodes,
            {
              yPercent: 115,
              rotateX: 34,
              opacity: 0,
              transformPerspective: 900,
              transformOrigin: '50% 100%',
            },
            {
              yPercent: 0,
              rotateX: 0,
              opacity: 1,
              duration: 0.9,
              delay,
              stagger: 0.055,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
          return;
        }

        if (mode === 'trigger') {
          gsap.fromTo(
            nodes,
            {
              yPercent: 105,
              rotateX: 24,
              opacity: 0,
              transformPerspective: 900,
              transformOrigin: '50% 100%',
            },
            {
              yPercent: 0,
              rotateX: 0,
              opacity: 1,
              duration: 0.72,
              stagger: 0.028,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start,
                toggleActions: 'play none none reverse',
              },
            }
          );
          return;
        }

        gsap.fromTo(
          nodes,
          {
            yPercent: 112,
            rotateX: 30,
            opacity: 0,
            transformPerspective: 900,
            transformOrigin: '50% 100%',
          },
          {
            yPercent: 0,
            rotateX: 0,
            opacity: 1,
            stagger: 0.05,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start,
              end,
              scrub: 0.75,
            },
          }
        );
      },
      rootRef
    );

    return () => mm.revert();
  }, [text, mode, delay, start, end, parallaxDistance]);

  const modeClass = mode === 'drift' ? 'text-drift-gentle' : '';

  return (
    <Tag ref={rootRef as React.RefObject<never>} className={`${className} ${modeClass}`.trim()}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline">
          <span className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em]">
            <span data-kinetic-word className="inline-block will-change-transform">
              {word}
            </span>
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}