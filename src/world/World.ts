import * as THREE from 'three';
import { PHOTO_ASSETS } from '../content/assets';
import { STORY_CHAPTERS } from '../content/story';
import { CameraPath } from './camera';
import { buildCharacters, type CharacterSystem } from './characters';
import { buildEnvironment, type EnvironmentRig } from './environment';
import { buildPhotos, type PhotosRig } from './photos';
import { buildProps, type PropsRig } from './props';

export interface WorldDebugAPI {
  setProgress: (p: number, snap?: boolean) => void;
  getState: () => {
    progress: number;
    chapterIndex: number;
    chapterId: string;
    camera: { x: number; y: number; z: number; lookZ: number };
    characters: ReturnType<CharacterSystem['getStatus']>;
    highQuality: boolean;
  };
}

declare global {
  interface Window {
    __world?: WorldDebugAPI;
  }
}

export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export class LittleUniverseWorld {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly cameraPath: CameraPath;
  private readonly env: EnvironmentRig;
  private readonly characters: CharacterSystem;
  private readonly photos: PhotosRig;
  private readonly props: PropsRig;
  private readonly isMobile: boolean;
  private readonly reducedMotion: boolean;

  private progress = 0;
  private pointer = { x: 0, y: 0 };
  private rafId: number | null = null;
  private lastTs = 0;
  private elapsed = 0;
  private disposed = false;
  private highQuality = true;
  private slowFrames = 0;

  private onChapterChange?: (index: number) => void;
  private lastChapterIndex = -1;

  constructor(
    container: HTMLElement,
    opts: { reducedMotion: boolean; onChapterChange?: (index: number) => void }
  ) {
    this.isMobile = window.innerWidth < 768;
    this.reducedMotion = opts.reducedMotion;
    this.onChapterChange = opts.onChapterChange;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      this.isMobile ? 54 : 46,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      240
    );

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isMobile,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    container.appendChild(this.renderer.domElement);

    this.cameraPath = new CameraPath(STORY_CHAPTERS);
    this.env = buildEnvironment(this.scene, STORY_CHAPTERS, this.isMobile);
    this.characters = buildCharacters(this.scene, STORY_CHAPTERS);
    this.photos = buildPhotos(this.scene, STORY_CHAPTERS, PHOTO_ASSETS);
    this.props = buildProps(this.scene, STORY_CHAPTERS);

    window.addEventListener('resize', this.handleResize, { passive: true });
    document.addEventListener('visibilitychange', this.handleVisibility);

    window.__world = {
      setProgress: (p: number, snap = false) => {
        this.setProgress(p);
        if (snap) this.stepFrame(0.016, true);
      },
      getState: () => {
        const idx = this.getActiveChapterIndex();
        return {
          progress: Number(this.progress.toFixed(4)),
          chapterIndex: idx,
          chapterId: STORY_CHAPTERS[idx].id,
          camera: this.cameraPath.getDebugState(),
          characters: this.characters.getStatus(),
          highQuality: this.highQuality,
        };
      },
    };

    // Initial synchronous frame so canvas is never blank
    this.stepFrame(0.016);
    this.startLoop();
  }

  private getActiveChapterIndex(): number {
    return Math.min(
      STORY_CHAPTERS.length - 1,
      Math.max(0, Math.round(this.progress * (STORY_CHAPTERS.length - 1)))
    );
  }

  setProgress(p: number): void {
    this.progress = THREE.MathUtils.clamp(p, 0, 1);
    const idx = this.getActiveChapterIndex();
    if (idx !== this.lastChapterIndex) {
      this.lastChapterIndex = idx;
      this.onChapterChange?.(idx);
    }
  }

  setPointer(x: number, y: number): void {
    this.pointer.x = THREE.MathUtils.clamp(x, -1, 1);
    this.pointer.y = THREE.MathUtils.clamp(y, -1, 1);
  }

  private handleResize = (): void => {
    const parent = this.renderer.domElement.parentElement;
    if (!parent || this.disposed) return;
    const w = parent.clientWidth;
    const h = Math.max(1, parent.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleVisibility = (): void => {
    if (document.hidden) {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    } else if (!this.disposed) {
      this.lastTs = performance.now();
      this.startLoop();
    }
  };

  private stepFrame(dt: number, snap = false): void {
    this.elapsed += dt;
    const activeIndex = this.getActiveChapterIndex();

    this.cameraPath.update(
      this.camera,
      this.progress,
      this.pointer,
      this.elapsed,
      dt,
      this.isMobile,
      this.reducedMotion,
      snap
    );
    this.env.update(this.progress, this.elapsed, dt, this.camera);
    this.characters.update(this.progress, this.elapsed, dt, activeIndex, snap);
    this.photos.update(this.elapsed, activeIndex);
    this.props.update(this.elapsed, activeIndex, this.camera);
    this.renderer.render(this.scene, this.camera);
  }

  private startLoop(): void {
    if (this.rafId !== null || this.disposed) return;
    this.lastTs = performance.now();
    const tick = (now: number) => {
      if (this.disposed || document.hidden) {
        this.rafId = null;
        return;
      }
      const rawDt = (now - this.lastTs) / 1000;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      this.lastTs = now;

      // Simple adaptive quality step-down if sustained slow frames occur
      if (this.highQuality && rawDt > 0.055) {
        this.slowFrames++;
        if (this.slowFrames > 35) {
          this.highQuality = false;
          this.renderer.setPixelRatio(1);
          this.env.setQuality(false);
        }
      } else {
        this.slowFrames = Math.max(0, this.slowFrames - 1);
      }

      this.stepFrame(dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('visibilitychange', this.handleVisibility);
    this.env.dispose();
    this.characters.dispose();
    this.photos.dispose();
    this.props.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    if (window.__world) delete window.__world;
  }
}
