import { useEffect, useRef } from 'react';

type ParticleKind = 'sakura' | 'snow' | 'heart';

interface Particle {
  kind: ParticleKind;
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  phase: number;
  alpha: number;
  color: string;
}

const SAKURA_COLORS = ['#ffd6e6', '#ffb8d2', '#ffe6f0', '#f7c4d8'];
const HEART_COLORS = ['#ff9ebb', '#ffc0d6', '#ffd2e4', '#a8f0e8'];

function makeParticle(w: number, h: number, kind: ParticleKind, randomY: boolean): Particle {
  const size =
    kind === 'sakura'
      ? 6 + Math.random() * 6
      : kind === 'heart'
        ? 5 + Math.random() * 5
        : 1.8 + Math.random() * 2.8;
  return {
    kind,
    x: Math.random() * (w + 60) - 30,
    y: randomY ? Math.random() * h : kind === 'heart' ? h + 20 : -20 - Math.random() * 60,
    size,
    vx: kind === 'sakura' ? -10 + Math.random() * 22 : kind === 'snow' ? -6 + Math.random() * 12 : -4 + Math.random() * 8,
    vy:
      kind === 'sakura'
        ? 22 + Math.random() * 26
        : kind === 'snow'
          ? 16 + Math.random() * 20
          : -(14 + Math.random() * 18),
    angle: Math.random() * Math.PI * 2,
    spin: -0.9 + Math.random() * 1.8,
    phase: Math.random() * Math.PI * 2,
    alpha: kind === 'snow' ? 0.45 + Math.random() * 0.4 : 0.55 + Math.random() * 0.35,
    color:
      kind === 'sakura'
        ? SAKURA_COLORS[Math.floor(Math.random() * SAKURA_COLORS.length)]
        : kind === 'heart'
          ? HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)]
          : '#ffffff',
  };
}

function drawHeart(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s * 0.9, -s * 0.3, -s * 0.45, -s * 1.0, 0, -s * 0.4);
  ctx.bezierCurveTo(s * 0.45, -s * 1.0, s * 0.9, -s * 0.3, 0, s * 0.35);
  ctx.closePath();
  ctx.fill();
}

function drawSakuraPetal(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  ctx.moveTo(0, s);
  ctx.bezierCurveTo(-s * 0.9, s * 0.4, -s * 0.95, -s * 0.65, 0, -s * 0.85);
  ctx.bezierCurveTo(s * 0.95, -s * 0.65, s * 0.9, s * 0.4, 0, s);
  ctx.closePath();
  ctx.fill();
}

/**
 * Lightweight global romantic atmosphere layer rendered on a single 2D canvas:
 * falling sakura petals, soft drifting snowflakes, and rising mini pastel hearts.
 */
export function AtmosphereOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles: Particle[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const mobile = width < 768;
      const sakuraCount = mobile ? 14 : 26;
      const snowCount = mobile ? 18 : 34;
      const heartCount = mobile ? 8 : 14;

      particles = [
        ...Array.from({ length: sakuraCount }, () => makeParticle(width, height, 'sakura', true)),
        ...Array.from({ length: snowCount }, () => makeParticle(width, height, 'snow', true)),
        ...Array.from({ length: heartCount }, () => makeParticle(width, height, 'heart', true)),
      ];
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let rafId: number | null = null;
    let lastTs = performance.now();
    let elapsed = 0;

    const frame = (now: number) => {
      if (document.hidden) {
        rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const sway = Math.sin(elapsed * 0.9 + p.phase) * (p.kind === 'sakura' ? 18 : 10);
        p.x += (p.vx + sway) * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;

        // Wrap around viewport smoothly
        if (p.kind !== 'heart' && p.y > height + 24) {
          p.y = -20;
          p.x = Math.random() * width;
        } else if (p.kind === 'heart' && p.y < -24) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 32) p.x = -24;
        else if (p.x < -32) p.x = width + 24;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (p.kind === 'sakura') {
          ctx.rotate(p.angle);
          const tilt = 0.55 + 0.45 * Math.abs(Math.cos(elapsed * 1.4 + p.phase));
          ctx.scale(1, tilt);
          drawSakuraPetal(ctx, p.size);
        } else if (p.kind === 'heart') {
          ctx.rotate(Math.sin(elapsed * 1.1 + p.phase) * 0.25);
          drawHeart(ctx, p.size);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      if (document.hidden && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && rafId === null) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    rafId = requestAnimationFrame(frame);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[55] pointer-events-none"
    />
  );
}
