import { useEffect, useRef } from 'react';
import { storyController } from '../../controllers/StoryController';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface Petal {
  x: number;
  y: number;
  size: number;
  depth: number; // 0.45 (far) -> 1.15 (near foreground)
  vx: number;
  vy: number;
  angle: number;
  spinSpeed: number;
  tumblePhase: number;
  tumbleSpeed: number;
  swayPhase: number;
  swayFreq: number;
  swayAmp: number;
  paletteIndex: number;
  baseAlpha: number;
}

interface PetalColors {
  light: string;
  mid: string;
  deep: string;
  vein: string;
}

const WARM_PALETTES: PetalColors[] = [
  { light: '#FDF6F0', mid: '#F0D5D3', deep: '#D4A1A6', vein: 'rgba(113,61,75,0.14)' },
  { light: '#FBF3E8', mid: '#ECD5BE', deep: '#D5B096', vein: 'rgba(96,75,70,0.12)' },
  { light: '#F9ECEC', mid: '#E6BFC2', deep: '#BF848B', vein: 'rgba(113,61,75,0.16)' },
  { light: '#FFF8F2', mid: '#F4DFC8', deep: '#DFBE94', vein: 'rgba(140,104,70,0.12)' },
];

const MIDNIGHT_PALETTES: PetalColors[] = [
  { light: '#F7E3BE', mid: '#DFBE86', deep: '#A78452', vein: 'rgba(255,245,220,0.22)' },
  { light: '#F2D3D6', mid: '#CC949B', deep: '#87505A', vein: 'rgba(255,235,238,0.18)' },
  { light: '#F8ECDA', mid: '#E3C6A2', deep: '#9E7C59', vein: 'rgba(255,244,225,0.20)' },
  { light: '#EFD0CA', mid: '#C58B8F', deep: '#7A4852', vein: 'rgba(255,235,235,0.18)' },
];

function createPetal(width: number, height: number, randomY: boolean): Petal {
  const depth = 0.48 + Math.random() * 0.67;
  const size = (10 + Math.random() * 12) * depth;
  return {
    x: Math.random() * (width + 120) - 60,
    y: randomY ? Math.random() * height : -size * 2 - Math.random() * 90,
    size,
    depth,
    vx: (-8 + Math.random() * 18) * depth,
    vy: (18 + Math.random() * 24) * depth,
    angle: Math.random() * Math.PI * 2,
    spinSpeed: (-0.55 + Math.random() * 1.1) * (0.7 + depth * 0.4),
    tumblePhase: Math.random() * Math.PI * 2,
    tumbleSpeed: 0.7 + Math.random() * 1.15,
    swayPhase: Math.random() * Math.PI * 2,
    swayFreq: 0.55 + Math.random() * 0.65,
    swayAmp: (14 + Math.random() * 24) * depth,
    paletteIndex: Math.floor(Math.random() * WARM_PALETTES.length),
    baseAlpha: 0.42 + depth * 0.36,
  };
}

function drawRosePetal(
  ctx: CanvasRenderingContext2D,
  petal: Petal,
  colors: PetalColors,
  opacityScale: number
): void {
  const s = petal.size;
  const tilt = 0.38 + 0.62 * Math.abs(Math.cos(petal.tumblePhase));
  const skew = Math.sin(petal.tumblePhase) * 0.24;

  ctx.save();
  ctx.translate(petal.x, petal.y);
  ctx.rotate(petal.angle);
  ctx.transform(1, skew, 0, tilt, 0, 0);
  ctx.globalAlpha = Math.min(0.88, petal.baseAlpha * opacityScale);

  const grad = ctx.createRadialGradient(-s * 0.18, -s * 0.22, s * 0.08, 0, s * 0.1, s * 1.15);
  grad.addColorStop(0, colors.light);
  grad.addColorStop(0.58, colors.mid);
  grad.addColorStop(1, colors.deep);

  // Organic asymmetric rose petal silhouette with soft notched tip
  ctx.beginPath();
  ctx.moveTo(0, s * 0.92);
  ctx.bezierCurveTo(-s * 0.82, s * 0.55, -s * 0.98, -s * 0.38, -s * 0.34, -s * 0.88);
  ctx.quadraticCurveTo(-s * 0.08, -s * 0.72, 0, -s * 0.82);
  ctx.quadraticCurveTo(s * 0.14, -s * 0.96, s * 0.42, -s * 0.82);
  ctx.bezierCurveTo(s * 0.96, -s * 0.32, s * 0.76, s * 0.56, 0, s * 0.92);
  ctx.closePath();

  ctx.fillStyle = grad;
  ctx.fill();

  // Subtle sunlit highlight rim
  ctx.strokeStyle = 'rgba(255, 252, 248, 0.28)';
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // Delicate central petal vein
  ctx.beginPath();
  ctx.moveTo(0, s * 0.78);
  ctx.quadraticCurveTo(s * 0.06, 0, -s * 0.02, -s * 0.55);
  ctx.strokeStyle = colors.vein;
  ctx.lineWidth = 0.55;
  ctx.stroke();

  ctx.restore();
}

export function CinematicPetalCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let petals: Petal[] = [];

    const setupSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width >= 1024 ? 26 : width >= 640 ? 18 : 12;
      if (petals.length < targetCount) {
        while (petals.length < targetCount) {
          petals.push(createPetal(width, height, true));
        }
      } else if (petals.length > targetCount) {
        petals = petals.slice(0, targetCount);
      }
    };

    setupSize();

    let isNocturnal = false;
    let isWatchingVideo = false;
    const syncStoryState = () => {
      const snap = storyController.getSnapshot();
      isNocturnal = snap.activeChapter === 'chapter-07' || snap.activeChapter === 'chapter-08';
      isWatchingVideo = snap.state === 'video-playing';
    };
    syncStoryState();
    const unsubStory = storyController.subscribe(syncStoryState);

    let lastScrollY = window.scrollY;
    let scrollWind = 0;
    const onScroll = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      scrollWind = Math.max(-180, Math.min(180, scrollWind + dy * 0.42));
    };

    window.addEventListener('resize', setupSize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let rafId: number | null = null;
    let lastTime = performance.now();
    let elapsed = 0;
    let currentOpacityScale = 1;

    const frame = (now: number) => {
      if (document.hidden) {
        rafId = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      // Gently soften petals while user is actively watching video so video remains crisp
      const targetOpacity = isWatchingVideo ? 0.36 : 1;
      currentOpacityScale += (targetOpacity - currentOpacityScale) * Math.min(1, dt * 3.5);

      // Natural wind decay from scroll motion
      scrollWind *= Math.pow(0.08, dt);

      ctx.clearRect(0, 0, width, height);
      const palettes = isNocturnal ? MIDNIGHT_PALETTES : WARM_PALETTES;

      for (let i = 0; i < petals.length; i += 1) {
        const p = petals[i];
        const swayVelocity = Math.cos(elapsed * p.swayFreq + p.swayPhase) * p.swayAmp;

        p.x += (p.vx + swayVelocity + scrollWind * 0.14 * p.depth) * dt;
        p.y += (p.vy - scrollWind * 0.32 * p.depth) * dt;
        p.angle += (p.spinSpeed + scrollWind * 0.0025) * dt;
        p.tumblePhase += p.tumbleSpeed * dt;

        // Wrap smoothly around viewport edges
        const pad = p.size * 2.5 + 24;
        if (p.y > height + pad) {
          p.y = -pad;
          p.x = Math.random() * width;
        } else if (p.y < -pad * 1.5) {
          p.y = height + pad * 0.7;
          p.x = Math.random() * width;
        }

        if (p.x > width + pad) {
          p.x = -pad;
        } else if (p.x < -pad) {
          p.x = width + pad;
        }

        drawRosePetal(ctx, p, palettes[p.paletteIndex], currentOpacityScale);
      }

      rafId = requestAnimationFrame(frame);
    };

    const startLoop = () => {
      if (rafId !== null || document.hidden) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(frame);
    };

    const onVisibilityChange = () => {
      if (document.hidden && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden) {
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    startLoop();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      unsubStory();
      window.removeEventListener('resize', setupSize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[25] pointer-events-none"
    />
  );
}