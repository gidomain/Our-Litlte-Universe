import { useEffect, useRef, useState } from 'react';
import type { MotionValue } from 'motion/react';
import { STORY_CHAPTERS } from '../content/story';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { isWebGLAvailable, LittleUniverseWorld } from '../world/World';

interface WorldCanvasProps {
  progress: MotionValue<number>;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  activeChapterIndex: number;
  onChapterChange: (index: number) => void;
}

export function WorldCanvas({
  progress,
  pointerX,
  pointerY,
  activeChapterIndex,
  onChapterChange,
}: WorldCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [webglOk, setWebglOk] = useState(() => isWebGLAvailable());

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !webglOk) return;

    let world: LittleUniverseWorld | null = null;
    try {
      world = new LittleUniverseWorld(el, {
        reducedMotion,
        onChapterChange,
      });
    } catch {
      setWebglOk(false);
      return;
    }

    world.setProgress(progress.get());
    const unsubP = progress.on('change', (v) => world?.setProgress(v));
    const unsubX = pointerX.on('change', (v) => world?.setPointer(v, pointerY.get()));
    const unsubY = pointerY.on('change', (v) => world?.setPointer(pointerX.get(), v));

    // Sync progress from World's imperative debug handle only via React state
    return () => {
      unsubP();
      unsubX();
      unsubY();
      world?.dispose();
    };
  }, [webglOk, reducedMotion, progress, pointerX, pointerY, onChapterChange]);

  // Graceful non-WebGL fallback using optimized 2D portrait assets
  if (!webglOk) {
    const ch = STORY_CHAPTERS[activeChapterIndex] ?? STORY_CHAPTERS[0];
    return (
      <div className="absolute inset-0 bg-[#14162b] overflow-hidden">
        <img
          src={ch.backdrop}
          alt={ch.title}
          className="w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <img
            src={ch.couplePortrait}
            alt={ch.title}
            className="w-64 sm:w-80 h-auto object-contain drop-shadow-[0_24px_40px_rgba(0,0,0,0.45)]"
          />
        </div>
        <div className="absolute top-6 right-5 rounded-full bg-black/55 px-3 py-1 text-[10px] text-white/80">
          Mode 2D (WebGL tidak tersedia)
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Dunia 3D Our Little Universe"
      className="absolute inset-0 w-full h-full"
    />
  );
}
