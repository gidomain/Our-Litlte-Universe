import { useEffect, useRef, useState } from 'react';

interface AmbientParticlesProps {
  variant: 'warm' | 'midnight';
  className?: string;
}

interface ParticleSpec {
  id: string;
  top: string;
  left: string;
  sizeClass: string;
  colorClass: string;
  delay: string;
  desktopOnly?: boolean;
  shape: 'dot' | 'bokeh' | 'petal';
}

const WARM_PARTICLES: ParticleSpec[] = [
  { id: 'w1', top: '14%', left: '12%', sizeClass: 'w-2 h-2', colorClass: 'bg-soft-gold/70', delay: '0s', shape: 'dot' },
  { id: 'w2', top: '24%', left: '82%', sizeClass: 'w-3 h-3', colorClass: 'bg-dusty-rose/55', delay: '-2.2s', shape: 'dot' },
  { id: 'w3', top: '72%', left: '18%', sizeClass: 'w-2.5 h-2.5', colorClass: 'bg-soft-champagne/80', delay: '-4.1s', shape: 'dot' },
  { id: 'w4', top: '60%', left: '86%', sizeClass: 'w-3 h-3', colorClass: 'bg-muted-blush/75', delay: '-5.8s', shape: 'dot' },
  { id: 'w5', top: '18%', left: '66%', sizeClass: 'w-20 h-20', colorClass: 'bg-soft-champagne/25 blur-xl', delay: '-1.5s', desktopOnly: true, shape: 'bokeh' },
  { id: 'w6', top: '68%', left: '72%', sizeClass: 'w-24 h-24', colorClass: 'bg-muted-blush/25 blur-xl', delay: '-3.7s', desktopOnly: true, shape: 'bokeh' },
  { id: 'w7', top: '34%', left: '7%', sizeClass: 'w-5 h-5', colorClass: 'text-dusty-rose/65', delay: '-2.8s', shape: 'petal' },
  { id: 'w8', top: '42%', left: '91%', sizeClass: 'w-4 h-4', colorClass: 'text-soft-gold/60', delay: '-6.4s', desktopOnly: true, shape: 'petal' },
  { id: 'w9', top: '80%', left: '46%', sizeClass: 'w-4 h-4', colorClass: 'text-muted-blush/80', delay: '-3.1s', desktopOnly: true, shape: 'petal' },
];

const MIDNIGHT_PARTICLES: ParticleSpec[] = [
  { id: 'm1', top: '14%', left: '16%', sizeClass: 'w-1.5 h-1.5', colorClass: 'bg-soft-gold/90', delay: '0s', shape: 'dot' },
  { id: 'm2', top: '22%', left: '74%', sizeClass: 'w-1 h-1', colorClass: 'bg-warm-ivory/80', delay: '-1.4s', shape: 'dot' },
  { id: 'm3', top: '36%', left: '84%', sizeClass: 'w-2 h-2', colorClass: 'bg-soft-gold/70', delay: '-2.9s', shape: 'dot' },
  { id: 'm4', top: '68%', left: '24%', sizeClass: 'w-1.5 h-1.5', colorClass: 'bg-muted-blush/70', delay: '-2.1s', shape: 'dot' },
  { id: 'm5', top: '52%', left: '10%', sizeClass: 'w-1.5 h-1.5', colorClass: 'bg-warm-ivory/65', delay: '-3.6s', desktopOnly: true, shape: 'dot' },
  { id: 'm6', top: '76%', left: '82%', sizeClass: 'w-2 h-2', colorClass: 'bg-soft-gold/75', delay: '-0.9s', desktopOnly: true, shape: 'dot' },
  { id: 'm7', top: '28%', left: '42%', sizeClass: 'w-1 h-1', colorClass: 'bg-warm-ivory/75', delay: '-4.2s', desktopOnly: true, shape: 'dot' },
  { id: 'm8', top: '16%', left: '58%', sizeClass: 'w-28 h-28', colorClass: 'bg-soft-gold/10 blur-2xl', delay: '-2s', desktopOnly: true, shape: 'bokeh' },
];

export function AmbientParticles({ variant, className = '' }: AmbientParticlesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const list = variant === 'warm' ? WARM_PARTICLES : MIDNIGHT_PARTICLES;
  const animClass = variant === 'warm' ? 'particle-float' : 'star-twinkle';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {list.map((p) => {
        const visibility = p.desktopOnly ? 'hidden md:block' : 'block';
        const style: React.CSSProperties = {
          top: p.top,
          left: p.left,
          animationDelay: p.delay,
          animationPlayState: inView ? 'running' : 'paused',
        };

        if (p.shape === 'petal') {
          return (
            <svg
              key={p.id}
              viewBox="0 0 24 24"
              fill="currentColor"
              style={style}
              className={`${visibility} ${animClass} absolute ${p.sizeClass} ${p.colorClass}`}
            >
              <path d="M12 2C8.2 6.4 6 10.6 6 14.2C6 18.1 8.7 21 12 21C15.3 21 18 18.1 18 14.2C18 10.6 15.8 6.4 12 2Z" />
            </svg>
          );
        }

        return (
          <span
            key={p.id}
            style={style}
            className={`${visibility} ${animClass} absolute rounded-full ${p.sizeClass} ${p.colorClass}`}
          />
        );
      })}
    </div>
  );
}