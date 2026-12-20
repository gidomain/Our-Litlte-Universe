import * as THREE from 'three';
import type { StoryChapter } from '../content/story';

interface FloatingProp {
  mesh: THREE.Sprite;
  baseY: number;
  amp: number;
  speed: number;
  phase: number;
}

export interface PropsRig {
  update: (elapsed: number, activeChapterIndex: number, camera: THREE.PerspectiveCamera) => void;
  dispose: () => void;
}

export function buildProps(scene: THREE.Scene, chapters: StoryChapter[]): PropsRig {
  const loader = new THREE.TextureLoader();
  const textureCache = new Map<string, THREE.Texture>();
  const chapterGroups: THREE.Group[] = [];
  const floating: FloatingProp[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const getTexture = (url: string): THREE.Texture => {
    const existing = textureCache.get(url);
    if (existing) return existing;
    const tex = loader.load(url, (loaded) => {
      const img = loaded.image as { width?: number; height?: number } | undefined;
      if (!img?.width || !img?.height) return;
      const aspect = img.width / img.height;
      // Update any sprite using this texture to preserve natural aspect ratio
      floating.forEach((f) => {
        if (f.mesh.material.map === loaded) {
          const baseScale = f.mesh.userData.baseScale as number;
          f.mesh.scale.set(baseScale * aspect, baseScale, 1);
        }
      });
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    textureCache.set(url, tex);
    disposables.push(tex);
    return tex;
  };

  const preloadChapter = (idx: number) => {
    const ch = chapters[idx];
    if (!ch || ch.props.length === 0) return;
    const group = chapterGroups[idx];
    if (group.userData.loaded) return;
    group.userData.loaded = true;

    ch.props.forEach((p, pIdx) => {
      const tex = getTexture(p.src);
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        opacity: 0.96,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(
        ch.station[0] + p.offset[0],
        ch.station[1] + p.offset[1],
        ch.station[2] + p.offset[2]
      );
      sprite.userData.baseScale = p.scale;
      sprite.scale.set(p.scale, p.scale, 1);
      group.add(sprite);
      disposables.push(mat);
      floating.push({
        mesh: sprite,
        baseY: sprite.position.y,
        amp: p.floatAmp ?? 0.14,
        speed: p.floatSpeed ?? 0.9,
        phase: idx * 1.1 + pIdx * 0.85,
      });
    });
  };

  chapters.forEach(() => {
    const g = new THREE.Group();
    scene.add(g);
    chapterGroups.push(g);
  });

  // Preload all chapters upfront (optimized WebP assets are ~3.8 MB total)
  // so props never pop in or delay when scrolling/jumping between chapters.
  for (let i = 0; i < chapters.length; i++) {
    preloadChapter(i);
  }

  const update = (elapsed: number, activeChapterIndex: number, _camera: THREE.PerspectiveCamera) => {
    // Lazy load nearby chapters only (N-1 .. N+1)
    for (let i = Math.max(0, activeChapterIndex - 1); i <= Math.min(chapters.length - 1, activeChapterIndex + 1); i++) {
      preloadChapter(i);
    }

    // Animate only visible/nearby props
    for (let i = 0; i < chapterGroups.length; i++) {
      chapterGroups[i].visible = Math.abs(i - activeChapterIndex) <= 2;
    }

    for (let i = 0; i < floating.length; i++) {
      const f = floating[i];
      if (!f.mesh.parent?.visible) continue;
      f.mesh.position.y = f.baseY + Math.sin(elapsed * f.speed + f.phase) * f.amp;
    }
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
    chapterGroups.forEach((g) => scene.remove(g));
    textureCache.clear();
  };

  return { update, dispose };
}
