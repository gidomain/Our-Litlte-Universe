import * as THREE from 'three';
import type { StoryChapter } from '../content/story';

export class CameraPath {
  private readonly posCurve: THREE.CatmullRomCurve3;
  private readonly lookCurve: THREE.CatmullRomCurve3;
  private readonly currentPos = new THREE.Vector3();
  private readonly currentLook = new THREE.Vector3();
  private readonly targetPos = new THREE.Vector3();
  private readonly targetLook = new THREE.Vector3();
  private initialized = false;

  constructor(chapters: StoryChapter[]) {
    const posPoints = chapters.map(
      (ch) =>
        new THREE.Vector3(
          ch.station[0] + ch.camOffset[0],
          ch.station[1] + ch.camOffset[1],
          ch.station[2] + ch.camOffset[2]
        )
    );
    const lookPoints = chapters.map(
      (ch) =>
        new THREE.Vector3(
          ch.station[0] + ch.lookOffset[0],
          ch.station[1] + ch.lookOffset[1],
          ch.station[2] + ch.lookOffset[2]
        )
    );

    this.posCurve = new THREE.CatmullRomCurve3(posPoints, false, 'catmullrom', 0.45);
    this.lookCurve = new THREE.CatmullRomCurve3(lookPoints, false, 'catmullrom', 0.45);
  }

  update(
    camera: THREE.PerspectiveCamera,
    progress: number,
    pointer: { x: number; y: number },
    elapsed: number,
    dt: number,
    isMobile: boolean,
    reducedMotion: boolean,
    snap = false
  ): void {
    const t = THREE.MathUtils.clamp(progress, 0, 1);
    this.posCurve.getPointAt(t, this.targetPos);
    this.lookCurve.getPointAt(t, this.targetLook);

    // Subtle cinematic breathing & pointer parallax (desktop only)
    const parallaxScale = isMobile || reducedMotion ? 0 : 1;
    const breathScale = reducedMotion ? 0 : 0.14;
    this.targetPos.x += pointer.x * 1.15 * parallaxScale + Math.sin(elapsed * 0.42) * breathScale;
    this.targetPos.y += -pointer.y * 0.55 * parallaxScale + Math.cos(elapsed * 0.34) * (breathScale * 0.65);

    // Slightly pull back on narrow mobile viewports so characters never clip
    if (isMobile) {
      this.targetPos.z += 2.6;
      this.targetPos.y += 0.35;
    }

    if (!this.initialized || reducedMotion || snap) {
      this.currentPos.copy(this.targetPos);
      this.currentLook.copy(this.targetLook);
      this.initialized = true;
    } else {
      const alpha = 1 - Math.exp(-Math.min(0.05, dt) * 6.0);
      this.currentPos.lerp(this.targetPos, alpha);
      this.currentLook.lerp(this.targetLook, alpha);
    }

    camera.position.copy(this.currentPos);
    camera.lookAt(this.currentLook);
  }

  getDebugState() {
    return {
      x: Number(this.currentPos.x.toFixed(3)),
      y: Number(this.currentPos.y.toFixed(3)),
      z: Number(this.currentPos.z.toFixed(3)),
      lookZ: Number(this.currentLook.z.toFixed(3)),
    };
  }
}
