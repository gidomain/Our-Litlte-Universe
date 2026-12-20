import * as THREE from 'three';
import type { StoryChapter } from '../content/story';

export class CameraPath {
  private readonly posCurve: THREE.CatmullRomCurve3;
  private readonly lookCurve: THREE.CatmullRomCurve3;
  private readonly currentPos = new THREE.Vector3();
  private readonly currentLook = new THREE.Vector3();
  private readonly targetPos = new THREE.Vector3();
  private readonly targetLook = new THREE.Vector3();
  private readonly chapterCount: number;
  private initialized = false;

  constructor(chapters: StoryChapter[]) {
    this.chapterCount = chapters.length;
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

    // Gentle alternating camera gaze: characters -> left photo album -> right photo album -> characters
    if (!reducedMotion && !snap && this.chapterCount > 1) {
      const seg = t * (this.chapterCount - 1);
      const localT = seg - Math.floor(seg);
      // Smooth bell sway inside each chapter segment (zero at chapter boundaries so hero framing stays crisp)
      const envelope = Math.sin(localT * Math.PI);
      const swayDir = Math.sin(localT * Math.PI * 2);
      const swayAmp = isMobile ? 0.55 : 2.35;
      const panOffset = swayDir * envelope * swayAmp;
      const liftOffset = Math.abs(swayDir) * envelope * (isMobile ? 0.35 : 0.42);
      const dollyOffset = -Math.abs(swayDir) * envelope * (isMobile ? 0.25 : 0.65);

      this.targetPos.x += panOffset * 0.65;
      this.targetPos.y += liftOffset * 0.5;
      this.targetPos.z += dollyOffset;
      this.targetLook.x += panOffset * 0.92;
      this.targetLook.y += liftOffset * 0.6;
    }

    // Subtle cinematic breathing & pointer parallax (desktop only)
    const parallaxScale = isMobile || reducedMotion ? 0 : 1;
    const breathScale = reducedMotion ? 0 : 0.12;
    this.targetPos.x += pointer.x * 1.1 * parallaxScale + Math.sin(elapsed * 0.42) * breathScale;
    this.targetPos.y += -pointer.y * 0.5 * parallaxScale + Math.cos(elapsed * 0.34) * (breathScale * 0.6);

    // Aspect-aware framing across mobile portrait, mobile landscape, tablet, and desktop
    const aspect = camera.aspect;
    if (aspect < 0.85) {
      this.targetPos.z += 5.8;
      this.targetPos.y += 0.65;
    } else if (window.innerHeight < 520) {
      // Short mobile landscape screens need a gentle pullback so feet & titles never clip
      this.targetPos.z += 2.8;
      this.targetPos.y += 0.2;
    } else if (isMobile) {
      this.targetPos.z += 1.6;
    }

    if (!this.initialized || reducedMotion || snap) {
      this.currentPos.copy(this.targetPos);
      this.currentLook.copy(this.targetLook);
      this.initialized = true;
    } else {
      const alpha = 1 - Math.exp(-Math.min(0.05, dt) * 4.8);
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
