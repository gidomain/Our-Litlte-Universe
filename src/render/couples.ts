import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createCharacter, type CharPose, type CharVariant } from './character';
import { createProp, glassMat, iridescentMat, glowSprite } from './props';
import { setupStudio, makeCamera, addHeartSprite, addStarSprite, type StudioTheme } from './studio';
import type { CoupleSpec } from './scenes';

export type CoupleId =
  | 'standing'
  | 'looking-at-each-other'
  | 'holding-hands'
  | 'walking'
  | 'hugging'
  | 'sitting'
  | 'romantic'
  | 'floating'
  | 'back-to-back'
  | 'looking-at-camera'
  | 'celebrating-birthday'
  | 'holding-cake'
  | 'surrounded-by-particles'
  | 'inside-quantum-portal'
  | 'romantic-final';

export const COUPLE_IDS: CoupleId[] = [
  'standing',
  'looking-at-each-other',
  'holding-hands',
  'walking',
  'hugging',
  'sitting',
  'romantic',
  'floating',
  'back-to-back',
  'looking-at-camera',
  'celebrating-birthday',
  'holding-cake',
  'surrounded-by-particles',
  'inside-quantum-portal',
  'romantic-final',
];

type Cam = { pos: [number, number, number]; target: [number, number, number]; fov: number };
const BASE_CAM: Cam = { pos: [0, 2.3, 11.6], target: [0, 2.08, 0], fov: 28 };

/* ------------------------------------------------------------------ */
/*  Shared builders                                                     */
/* ------------------------------------------------------------------ */

function std(color: string, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, envMapIntensity: 0.8, ...opts });
}

function addRig(scene: THREE.Object3D, variant: CharVariant, pose: CharPose) {
  const rig = createCharacter(variant, pose);
  scene.add(rig.root);
  return rig;
}

/** Two-tier celebration cake on a glass plate. */
function makeCake(scale = 1) {
  const g = new THREE.Group();
  const cream = std('#fff4e8', { roughness: 0.6 });
  const pink = std('#ffb3d0', { roughness: 0.58 });
  const berry = std('#ff5f96', { roughness: 0.35 });
  const gold = std('#f4c777', { roughness: 0.28, metalness: 0.65 });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.9, 0.06, 56), glassMat('#e9fbff', { transmission: 0.85, roughness: 0.05, thickness: 0.5 }));
  plate.position.y = 0.03;
  g.add(plate);
  const plateRim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.025, 10, 72), iridescentMat({ metalness: 0.85 }));
  plateRim.rotation.x = Math.PI / 2;
  plateRim.position.y = 0.05;
  g.add(plateRim);
  const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.42, 56), pink);
  t1.position.y = 0.27;
  g.add(t1);
  // cream drips on lower tier
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), cream);
    d.position.set(Math.cos(a) * 0.6, 0.47, Math.sin(a) * 0.6);
    d.scale.set(1, 1.25 + (i % 3) * 0.3, 1);
    g.add(d);
  }
  const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.44, 0.36, 48), cream);
  t2.position.y = 0.64;
  g.add(t2);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 12, 64), gold);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.5;
  g.add(band);
  // berries + gold pearls around the top edge
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.2;
    const isBerry = i % 2 === 0;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(isBerry ? 0.07 : 0.045, 16, 12), isBerry ? berry : gold);
    ball.position.set(Math.cos(a) * 0.34, 0.83, Math.sin(a) * 0.34);
    g.add(ball);
  }
  // candles
  const candleCols = ['#7ee3d7', '#c9b7ff', '#ffd08a'];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
    const cx = Math.cos(a) * 0.15;
    const cz = Math.sin(a) * 0.15;
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.32, 16), std(candleCols[i], { roughness: 0.4 }));
    candle.position.set(cx, 0.97, cz);
    g.add(candle);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffe6a8' }));
    flame.scale.set(0.85, 1.5, 0.85);
    flame.position.set(cx, 1.17, cz);
    g.add(flame);
    const gl = glowSprite('#ffcf8a', 0.62, 0.7);
    gl.position.set(cx, 1.19, cz + 0.02);
    g.add(gl);
  }
  const topGlow = glowSprite('#ffd9c2', 2.2, 0.32);
  topGlow.position.y = 0.8;
  g.add(topGlow);
  g.scale.setScalar(scale);
  return g;
}

/** Wide glass loveseat for two. */
function makeBench(width = 2.45) {
  const g = new THREE.Group();
  const cushion = new THREE.Mesh(
    new RoundedBoxGeometry(width, 0.36, 1.15, 6, 0.15),
    new THREE.MeshPhysicalMaterial({ color: '#f6effd', roughness: 0.32, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.1, iridescence: 0.75, envMapIntensity: 1.5 })
  );
  cushion.position.set(0, 0.46, 0.16);
  g.add(cushion);
  const base = new THREE.Mesh(new RoundedBoxGeometry(width - 0.24, 0.28, 0.96, 4, 0.1), glassMat('#cfefff', { transmission: 0.8, roughness: 0.08, thickness: 0.8 }));
  base.position.set(0, 0.16, 0.12);
  g.add(base);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(width * 0.42, 0.03, 12, 96), iridescentMat({ metalness: 0.9 }));
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(1, 0.64, 1);
  rim.position.set(0, 0.64, 0.16);
  g.add(rim);
  const glow = glowSprite('#9fb8ff', 4.4, 0.22);
  glow.position.y = 0.4;
  g.add(glow);
  return g;
}

function miniOrb(scene: THREE.Object3D, x: number, y: number, z: number, r: number, color: string, glow = 0.4) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), iridescentMat({ color, roughness: 0.08, metalness: 0.85, envMapIntensity: 2.3 }));
  m.position.set(x, y, z);
  scene.add(m);
  const gl = glowSprite(color, r * 8, glow);
  gl.position.set(x, y, z - 0.08);
  scene.add(gl);
  return m;
}

function sparkleField(scene: THREE.Object3D, pts: Array<[number, number, number, number, string]>) {
  for (const [x, y, z, s, c] of pts) addStarSprite(scene, x, y, z, s, c, 0.15);
}

function partyHat(scene: THREE.Object3D, x: number, y: number, color: string, stripe: string) {
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.62, 28), std(color, { roughness: 0.5 }));
  cone.position.set(x, y + 0.31, 0.02);
  cone.rotation.z = x < 0 ? 0.08 : -0.08;
  scene.add(cone);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), std('#fff6e8', { roughness: 0.8 }));
  pom.position.set(x + (x < 0 ? -0.03 : 0.03), y + 0.66, 0.02);
  scene.add(pom);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.035, 10, 40), std(stripe, { roughness: 0.4 }));
  band.rotation.x = Math.PI / 2;
  band.position.set(x, y + 0.05, 0.02);
  scene.add(band);
}

function makeGift(size = 0.62, box = '#ffb6cf', ribbon = '#7ee3d7') {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new RoundedBoxGeometry(size, size * 0.86, size, 4, 0.05), std(box, { roughness: 0.5 }));
  b.position.y = size * 0.43;
  g.add(b);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(size * 1.1, size * 0.2, size * 1.1, 3, 0.04), std(box, { roughness: 0.45 }));
  lid.position.y = size * 0.86 + size * 0.08;
  g.add(lid);
  const r1 = new THREE.Mesh(new RoundedBoxGeometry(size * 0.16, size * 0.88, size * 1.13, 2, 0.02), std(ribbon, { roughness: 0.4, metalness: 0.2 }));
  r1.position.y = size * 0.43;
  g.add(r1);
  const r2 = new THREE.Mesh(new RoundedBoxGeometry(size * 1.13, size * 0.88, size * 0.16, 2, 0.02), std(ribbon, { roughness: 0.4, metalness: 0.2 }));
  r2.position.y = size * 0.43;
  g.add(r2);
  for (const s of [-1, 1]) {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(size * 0.15, size * 0.05, 10, 28), std(ribbon, { roughness: 0.4 }));
    bow.position.set(s * size * 0.16, size * 1.02, 0);
    bow.scale.set(1.25, 0.8, 1);
    bow.rotation.y = s * 0.5;
    g.add(bow);
  }
  return g;
}

function addPortalBackdrop(scene: THREE.Object3D, scale: number, y: number, z: number, withVortex = true) {
  if (withVortex) {
    const vortex = createProp('portal-vortex');
    vortex.scale.setScalar(scale);
    vortex.position.set(0, y, z);
    scene.add(vortex);
  }
  {
    const ring = createProp('portal-ring');
    ring.scale.setScalar(scale * 0.92);
    ring.position.set(0, y, z + 0.1);
    // Keep the portal's additive glows behind the couple by depth-testing them.
    ring.traverse((o) => {
      const sp = o as THREE.Sprite;
      if (sp.isSprite) {
        sp.material.depthTest = true;
        sp.renderOrder = -5;
      }
    });
    scene.add(ring);
  }
}

/* ------------------------------------------------------------------ */
/*  Couple scene table                                                  */
/* ------------------------------------------------------------------ */

interface CoupleDef {
  theme: StudioTheme;
  cam: Cam;
  build: (scene: THREE.Scene) => void;
}

const COUPLES: Record<CoupleId, CoupleDef> = {
  standing: {
    theme: 'cool',
    cam: BASE_CAM,
    build(scene) {
      addRig(scene, 'female', {
        expression: 'happy', x: -0.78, rootRotY: 4, torsoRotZ: 2, headRotZ: 4, headRotY: 6,
        armL: [-14, 0, -150], elbowL: -18, armR: [-8, 0, -14], elbowR: -26,
        legL: [-6, -3], legR: [5, 4], kneeR: 10,
      });
      addRig(scene, 'male', {
        expression: 'smile', x: 0.78, rootRotY: -4, torsoRotZ: -1, headRotZ: -3, headRotY: -5,
        armL: [-10, 0, 12], elbowL: -18, armR: [-14, 0, 148], elbowR: -22,
        legL: [0, -4], legR: [0, 4],
      });
      addHeartSprite(scene, 0.02, 4.32, 0.3, 0.52, 0.08);
      addHeartSprite(scene, -1.62, 3.72, 0.3, 0.3, -0.25);
      addHeartSprite(scene, 1.66, 3.6, 0.3, 0.26, 0.22);
      sparkleField(scene, [[-1.9, 2.2, 0.4, 0.34, '#bff4ff'], [1.95, 4.25, 0.3, 0.4, '#ffe2b0'], [0.9, 4.45, 0.2, 0.28, '#e2ccff'], [-0.9, 4.5, 0.2, 0.24, '#ffffff']]);
    },
  },

  'looking-at-each-other': {
    theme: 'rose',
    cam: { pos: [0, 2.42, 10.7], target: [0, 2.22, 0], fov: 28 },
    build(scene) {
      addRig(scene, 'female', {
        expression: 'smile', x: -0.88, rootRotY: 74, torsoRotY: 6, torsoRotX: 3, headRotY: 12, headRotX: -3, headRotZ: -4,
        armR: [-36, 0, -26], elbowR: -104, armL: [8, 0, -10], elbowL: -20,
        legL: [-10, -2], kneeL: 14, legR: [6, 2], kneeR: 6,
      });
      addRig(scene, 'male', {
        expression: 'happy', x: 0.88, rootRotY: -72, torsoRotY: -6, torsoRotX: 3, headRotY: -12, headRotX: -2, headRotZ: 4,
        armL: [-22, 0, 18], elbowL: -52, armR: [10, 0, 36], elbowR: -78,
        legL: [-8, -2], legR: [8, 2], kneeR: 10,
      });
      addHeartSprite(scene, 0, 3.62, 0.25, 0.56, -0.08);
      addHeartSprite(scene, -0.34, 3.96, 0.2, 0.28, 0.25);
      addHeartSprite(scene, 0.4, 3.3, 0.2, 0.24, -0.2);
      sparkleField(scene, [[-1.85, 3.3, 0.3, 0.38, '#ffd9e6'], [1.8, 3.75, 0.3, 0.42, '#ffe4bd'], [-1.3, 4.3, 0.2, 0.28, '#ffffff'], [1.3, 4.25, 0.2, 0.26, '#e2ccff']]);
    },
  },

  'holding-hands': {
    theme: 'cool',
    cam: { pos: [0, 2.28, 11.2], target: [0, 2.04, 0], fov: 28 },
    build(scene) {
      addRig(scene, 'female', {
        expression: 'cute', x: -0.8, rootRotY: 8, torsoRotZ: 3, headRotZ: 7, headRotX: 4, headRotY: 5,
        armR: [-26, 0, -33], elbowR: -16, armL: [-10, 0, -16], elbowL: -34,
        legL: [0, -3], legR: [-10, 4], kneeR: 16,
      });
      addRig(scene, 'male', {
        expression: 'happy', x: 0.8, rootRotY: -8, torsoRotZ: -3, headRotZ: -6, headRotX: 3, headRotY: -5,
        armL: [-26, 0, 33], elbowL: -16, armR: [-12, 0, 18], elbowR: -28,
        legL: [-6, -4], legR: [4, 4], kneeL: 8,
      });
      // Clasped hands glow + heart above
      const clasp = glowSprite('#ffe0ef', 1.5, 0.5);
      clasp.position.set(0, 1.56, 0.62);
      scene.add(clasp);
      addHeartSprite(scene, 0, 2.72, 0.7, 0.42, 0.05);
      addStarSprite(scene, 0, 1.58, 0.8, 0.42, '#fff2cf', 0.2);
      sparkleField(scene, [[-1.7, 3.9, 0.3, 0.4, '#bff4ff'], [1.72, 3.75, 0.3, 0.36, '#ffe2b0'], [-1.85, 2.0, 0.4, 0.3, '#e2ccff'], [1.85, 2.2, 0.4, 0.28, '#ffffff']]);
    },
  },

  walking: {
    theme: 'cool',
    cam: { pos: [0, 2.3, 11.4], target: [0, 2.06, 0], fov: 28 },
    build(scene) {
      addRig(scene, 'female', {
        expression: 'happy', x: -0.82, z: 0.22, rootRotY: 12, torsoRotY: -5, torsoRotZ: -3, headRotY: -8, headRotZ: -4, headRotX: -3,
        armL: [30, 0, -12], elbowL: -34, armR: [-36, 0, 14], elbowR: -28,
        legL: [26, -2], kneeL: 28, legR: [-28, 2], kneeR: 14, rigY: 0.05, rigRotZ: 3, rigRotX: 2,
      });
      addRig(scene, 'male', {
        expression: 'smile', x: 0.82, z: -0.12, rootRotY: -12, torsoRotY: 5, torsoRotZ: 3, headRotY: 6, headRotZ: -2, headRotX: -2,
        armL: [34, 0, -12], elbowL: -30, armR: [-38, 0, 12], elbowR: -26,
        legL: [-32, -2], kneeL: 16, legR: [28, 2], kneeR: 32, rigY: 0.04, rigRotZ: -2.5, rigRotX: 3,
      });
      addHeartSprite(scene, 0, 4.28, 0.3, 0.48, -0.1);
      sparkleField(scene, [[-1.9, 2.6, 0.5, 0.42, '#bff4ff'], [-1.55, 3.5, 0.3, 0.26, '#ffffff'], [1.9, 3.3, 0.3, 0.42, '#ffe2b0'], [1.5, 2.3, 0.5, 0.3, '#e2ccff'], [0.1, 4.5, 0.2, 0.26, '#ffd9e6']]);
    },
  },

  hugging: {
    theme: 'rose',
    cam: { pos: [0, 2.55, 10.1], target: [0, 2.3, 0], fov: 28 },
    build(scene) {
      addRig(scene, 'female', {
        expression: 'smitten', x: -0.6, z: 0.12, rootRotY: 50, torsoRotX: 5, headRotY: -26, headRotX: 4, headRotZ: -7, rigRotZ: -4,
        armL: [-74, 0, -26], elbowL: -48, armR: [-74, 0, 26], elbowR: -48,
        legL: [-4, -3], legR: [8, 3], kneeR: 14,
      });
      addRig(scene, 'male', {
        expression: 'happy', x: 0.6, z: 0.02, rootRotY: -50, torsoRotX: 5, headRotY: 26, headRotX: 4, headRotZ: 7, rigRotZ: 4,
        armL: [-74, 0, -26], elbowL: -48, armR: [-74, 0, 26], elbowR: -48,
        legL: [-8, -3], legR: [4, 3], kneeL: 10,
      });
      addHeartSprite(scene, 0, 4.38, 0.4, 0.6, 0.06);
      addHeartSprite(scene, 1.18, 3.86, 0.5, 0.36, -0.2);
      addHeartSprite(scene, -1.18, 3.62, 0.5, 0.3, 0.22);
      sparkleField(scene, [[-1.6, 2.6, 0.5, 0.42, '#ffd9e6'], [1.6, 2.4, 0.5, 0.4, '#ffe4bd'], [-1.25, 4.1, 0.3, 0.3, '#ffffff'], [1.3, 4.15, 0.3, 0.28, '#e2ccff']]);
      const aura = glowSprite('#ff9fc6', 5.2, 0.2);
      aura.position.set(0, 2.5, -0.4);
      scene.add(aura);
    },
  },

  sitting: {
    theme: 'cool',
    cam: { pos: [0, 1.95, 9.7], target: [0, 1.72, 0], fov: 28 },
    build(scene) {
      scene.add(makeBench(2.5));
      addRig(scene, 'female', {
        expression: 'cute', x: -0.62, rigY: -0.52, rootRotY: 6, torsoRotX: 4, torsoRotZ: 3, headRotX: 2, headRotZ: 8, headRotY: 4,
        armR: [-30, 0, -28], elbowR: -74, armL: [-12, 0, -26], elbowL: -42,
        legL: [-84, -5], kneeL: 86, legR: [-94, 3], kneeR: 72,
      });
      addRig(scene, 'male', {
        expression: 'smile', x: 0.62, rigY: -0.52, rootRotY: -6, torsoRotX: 4, torsoRotZ: -2, headRotX: 2, headRotZ: -7, headRotY: -4,
        armL: [-30, 0, 28], elbowL: -74, armR: [-12, 0, 26], elbowR: -42,
        legL: [-86, -3], kneeL: 92, legR: [-92, 5], kneeR: 76,
      });
      addHeartSprite(scene, 0, 2.9, 0.6, 0.44, -0.06);
      addHeartSprite(scene, 0.86, 2.42, 0.6, 0.26, 0.2);
      sparkleField(scene, [[-1.72, 2.75, 0.4, 0.36, '#bff4ff'], [1.75, 3.1, 0.4, 0.34, '#ffe2b0'], [-1.5, 1.35, 0.6, 0.28, '#e2ccff'], [1.55, 1.2, 0.6, 0.26, '#ffffff']]);
    },
  },

  romantic: {
    theme: 'rose',
    cam: { pos: [0, 2.32, 10.9], target: [0, 2.12, 0], fov: 28 },
    build(scene) {
      addRig(scene, 'female', {
        expression: 'smitten', x: -0.72, rootRotY: 18, torsoRotZ: 4, torsoRotX: 3, headRotY: 10, headRotX: 6, headRotZ: 6,
        armL: [-42, 0, 24], elbowL: -116, armR: [-42, 0, -24], elbowR: -116,
        legL: [4, -3], legR: [-8, 4], kneeR: 16, rigRotZ: -2,
      });
      addRig(scene, 'male', {
        expression: 'happy', x: 0.68, rootRotY: -24, holdBouquet: true, torsoRotX: 4, headRotY: -6, headRotX: 3, headRotZ: -5,
        legL: [-8, -3], legR: [6, 4], rigRotZ: 1.5,
      });
      addHeartSprite(scene, 0.12, 4.42, 0.3, 0.6, 0.08);
      addHeartSprite(scene, -1.05, 3.92, 0.3, 0.38, -0.22);
      addHeartSprite(scene, 1.55, 3.45, 0.4, 0.3, 0.24);
      addHeartSprite(scene, -1.55, 2.9, 0.5, 0.26, 0.12);
      sparkleField(scene, [[-1.9, 2.15, 0.4, 0.44, '#ffd9e6'], [1.95, 2.25, 0.4, 0.4, '#ffe4bd'], [0.35, 3.3, 0.5, 0.32, '#ffb3d6'], [-0.4, 3.25, 0.5, 0.26, '#ffffff']]);
      const aura = glowSprite('#ff8fbe', 5.6, 0.2);
      aura.position.set(0, 2.5, -0.5);
      scene.add(aura);
    },
  },

  floating: {
    theme: 'cool',
    cam: { pos: [0, 2.7, 11.9], target: [0, 2.5, 0], fov: 28 },
    build(scene) {
      const ring = createProp('portal-ring');
      ring.scale.setScalar(2.05);
      ring.position.set(0, 2.95, -2.6);
      ring.traverse((o) => {
        const sp = o as THREE.Sprite;
        if (sp.isSprite) {
          sp.material.depthTest = true;
          sp.renderOrder = -5;
        }
      });
      scene.add(ring);
      const halo = glowSprite('#8fe6ff', 7.4, 0.24);
      halo.position.set(0, 2.9, -2.9);
      scene.add(halo);
      addRig(scene, 'female', {
        expression: 'happy', x: -0.74, rigY: 0.52, rigRotZ: -8, rigRotX: -6, rootRotY: 20, torsoRotZ: -3, headRotX: -8, headRotZ: 5,
        armL: [-16, 0, -98], elbowL: -22, armR: [-14, 0, 92], elbowR: -22,
        legL: [20, -6], kneeL: 44, legR: [-24, 6], kneeR: 26,
      });
      addRig(scene, 'male', {
        expression: 'smile', x: 0.74, rigY: 0.44, rigRotZ: 8, rigRotX: -5, rootRotY: -20, torsoRotZ: 3, headRotX: -7, headRotZ: -5,
        armL: [-16, 0, -94], elbowL: -24, armR: [-14, 0, 96], elbowR: -24,
        legL: [-22, -6], kneeL: 30, legR: [18, 6], kneeR: 44,
      });
      miniOrb(scene, -1.95, 3.7, 0.2, 0.14, '#bff4ff');
      miniOrb(scene, 1.98, 3.3, 0.3, 0.17, '#ffd7a8');
      miniOrb(scene, 0.9, 1.55, 0.5, 0.1, '#e2ccff');
      miniOrb(scene, -1.15, 1.45, 0.5, 0.09, '#ffc0dc');
      sparkleField(scene, [[-1.75, 4.25, 0.3, 0.44, '#bff4ff'], [1.7, 4.3, 0.3, 0.4, '#ffe2b0'], [-0.15, 4.55, 0.2, 0.34, '#ffffff'], [1.45, 2.15, 0.6, 0.3, '#e2ccff'], [-1.6, 2.1, 0.6, 0.3, '#ffd9e6']]);
    },
  },

  'back-to-back': {
    theme: 'cool',
    cam: { pos: [0, 2.32, 11.3], target: [0, 2.12, 0], fov: 28 },
    build(scene) {
      addRig(scene, 'female', {
        expression: 'smile', x: -0.44, z: 0.04, rootRotY: -88, headRotY: 48, headRotX: -2, headRotZ: 4,
        armL: [-42, 0, 24], elbowL: -110, armR: [-42, 0, -24], elbowR: -110,
        legL: [-6, -3], legR: [6, 3], kneeR: 8,
      });
      addRig(scene, 'male', {
        expression: 'happy', x: 0.44, z: -0.04, rootRotY: 88, headRotY: -48, headRotX: -2, headRotZ: -4,
        armL: [-42, 0, 24], elbowL: -110, armR: [-42, 0, -24], elbowR: -110,
        legL: [6, -3], legR: [-6, 3], kneeL: 8,
      });
      const aura = glowSprite('#9fd8ff', 5.4, 0.2);
      aura.position.set(0, 2.5, -0.6);
      scene.add(aura);
      addHeartSprite(scene, 0, 4.42, 0.2, 0.56, 0.05);
      sparkleField(scene, [[-1.55, 4.0, 0.2, 0.5, '#bff4ff'], [1.55, 4.0, 0.2, 0.46, '#ffe2b0'], [-1.1, 4.5, 0.2, 0.3, '#e2ccff'], [1.1, 4.5, 0.2, 0.3, '#ffffff'], [-1.9, 3.15, 0.3, 0.36, '#ffe0ee'], [1.9, 3.15, 0.3, 0.36, '#ffd9b3']]);
      miniOrb(scene, -1.85, 2.75, 0.1, 0.12, '#bff4ff');
      miniOrb(scene, 1.85, 2.75, 0.1, 0.12, '#ffd7a8');
    },
  },

  'looking-at-camera': {
    theme: 'party',
    cam: { pos: [0, 3.22, 8.5], target: [0, 2.98, 0], fov: 30 },
    build(scene) {
      addRig(scene, 'female', {
        expression: 'cute', x: -0.64, z: 0.16, rootRotY: 8, torsoRotZ: 4, headRotZ: -12, headRotY: 8, headRotX: 4,
        armL: [-24, 0, -152], elbowL: -24, armR: [-44, 0, -26], elbowR: -116,
        legL: [-4, -3], legR: [4, 3],
      });
      addRig(scene, 'male', {
        expression: 'happy', x: 0.64, z: 0.06, rootRotY: -8, torsoRotZ: -2, headRotZ: 11, headRotY: -8, headRotX: 3,
        armL: [-40, 0, 28], elbowL: -118, armR: [-16, 0, 154], elbowR: -18,
        legL: [0, -4], legR: [0, 4],
      });
      addHeartSprite(scene, 0.02, 4.62, 0.25, 0.5, 0.06);
      addHeartSprite(scene, -1.42, 4.3, 0.2, 0.28, -0.24);
      sparkleField(scene, [[-1.5, 3.85, 0.2, 0.34, '#ffe4bd'], [1.52, 3.9, 0.2, 0.34, '#bff4ff'], [-0.35, 4.8, 0.1, 0.26, '#ffffff']]);
    },
  },

  'celebrating-birthday': {
    theme: 'party',
    cam: { pos: [0, 2.48, 12.15], target: [0, 2.2, 0], fov: 30 },
    build(scene) {
      addRig(scene, 'female', {
        expression: 'happy', x: -0.74, rootRotY: 8, torsoRotX: -3, torsoRotZ: 3, headRotZ: 6, headRotX: -3, headRotY: 4,
        armL: [-16, 0, -142], elbowL: -22, armR: [-36, 0, -16], elbowR: -48, holdCake: true,
        legL: [10, -6], kneeL: 12, legR: [-14, 5], kneeR: 28, rigY: 0.06, rigRotZ: -2,
      });
      addRig(scene, 'male', {
        expression: 'happy', x: 0.74, rootRotY: -8, torsoRotX: -3, torsoRotZ: -3, headRotZ: -5, headRotX: -3, headRotY: -4,
        armR: [-16, 0, 146], elbowR: -20, armL: [-28, 0, 14], elbowL: -34, balloons: true,
        legL: [-14, -5], kneeL: 26, legR: [10, 6], kneeR: 10, rigY: 0.05, rigRotZ: 2,
      });
      partyHat(scene, -0.78, 4.02, '#7ee3d7', '#ffb6cf');
      partyHat(scene, 0.78, 4.02, '#c9b7ff', '#ffd08a');
      // bunting across the top
      const flagCols = ['#7ee3d7', '#ffb6cf', '#c9b7ff', '#ffd08a', '#8fd8ff'];
      for (let i = 0; i < 11; i++) {
        const t = i / 10;
        const fx = -2.35 + t * 4.7;
        const fy = 4.72 - Math.sin(t * Math.PI) * 0.34;
        const shape = new THREE.Shape();
        shape.moveTo(-0.17, 0);
        shape.lineTo(0.17, 0);
        shape.lineTo(0, -0.34);
        shape.closePath();
        const flag = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color: flagCols[i % flagCols.length], side: THREE.DoubleSide }));
        flag.position.set(fx, fy, -0.15);
        flag.rotation.z = Math.cos(t * Math.PI) * 0.28;
        scene.add(flag);
      }
      // confetti sprites
      const confCols = ['#7ee3d7', '#ffb6cf', '#c9b7ff', '#ffd08a', '#ffffff'];
      for (let i = 0; i < 26; i++) {
        const a = i * 2.399;
        const rx = Math.cos(a) * (0.9 + (i % 5) * 0.3);
        const ry = 1.2 + ((i * 0.73) % 3.6);
        addStarSprite(scene, rx, ry, 0.35 + (i % 3) * 0.15, 0.16 + (i % 4) * 0.05, confCols[i % confCols.length], i * 0.4);
      }
      const extraBalloons = createProp('balloons');
      extraBalloons.scale.setScalar(1.05);
      extraBalloons.position.set(-2.15, 0.05, -0.5);
      scene.add(extraBalloons);
      const gift = makeGift(0.62, '#ffb6cf', '#7ee3d7');
      gift.position.set(2.15, 0.04, 0.35);
      gift.rotation.y = -0.3;
      scene.add(gift);
      const gift2 = makeGift(0.42, '#c9b7ff', '#ffd08a');
      gift2.position.set(2.62, 0.04, -0.3);
      gift2.rotation.y = 0.35;
      scene.add(gift2);
      const glow = glowSprite('#ffc7dd', 6.4, 0.24);
      glow.position.set(0, 2.6, -0.9);
      scene.add(glow);
    },
  },

  'holding-cake': {
    theme: 'warm',
    cam: { pos: [0, 2.32, 10.5], target: [0, 2.12, 0], fov: 28 },
    build(scene) {
      // Glass pedestal table with a soft glow disc
      const pedestal = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 0.98, 40), glassMat('#d9f6ff', { transmission: 0.82, roughness: 0.07, thickness: 1.0 }));
      stem.position.y = 0.5;
      pedestal.add(stem);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.8, 0.12, 48), iridescentMat({ color: '#e6f4ff', metalness: 0.8, roughness: 0.16 }));
      foot.position.y = 0.07;
      pedestal.add(foot);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.56, 0.1, 48), glassMat('#e9fbff', { transmission: 0.85, roughness: 0.05, thickness: 0.6 }));
      top.position.y = 1.03;
      pedestal.add(top);
      const halo = glowSprite('#ffd7b0', 3.2, 0.22);
      halo.position.set(0, 1.05, -0.2);
      pedestal.add(halo);
      scene.add(pedestal);
      const cake = makeCake(0.92);
      cake.position.set(0, 1.08, 0.04);
      scene.add(cake);

      addRig(scene, 'female', {
        expression: 'happy', x: -1.04, rootRotY: 26, torsoRotX: 7, torsoRotY: 6, headRotX: 8, headRotY: 10, headRotZ: -3,
        armR: [-58, 0, -22], elbowR: -26, armL: [-30, 0, -8], elbowL: -46,
        legL: [-6, -3], legR: [6, 3], kneeR: 8,
      });
      addRig(scene, 'male', {
        expression: 'smile', x: 1.04, rootRotY: -26, torsoRotX: 7, torsoRotY: -6, headRotX: 8, headRotY: -10, headRotZ: 3,
        armL: [-58, 0, 22], elbowL: -26, armR: [-30, 0, 8], elbowR: -46,
        legL: [6, -3], legR: [-6, 3], kneeL: 8,
      });
      addHeartSprite(scene, 0.05, 4.35, 0.3, 0.5, 0.05);
      addHeartSprite(scene, -1.25, 3.95, 0.3, 0.3, -0.2);
      sparkleField(scene, [[-1.85, 3.3, 0.3, 0.42, '#ffe4bd'], [1.85, 3.45, 0.3, 0.38, '#ffd9e6'], [-1.15, 2.2, 0.6, 0.28, '#ffffff'], [1.2, 2.3, 0.6, 0.28, '#e2ccff']]);
    },
  },

  'surrounded-by-particles': {
    theme: 'rose',
    cam: { pos: [0, 2.42, 12.0], target: [0, 2.24, 0], fov: 29 },
    build(scene) {
      addRig(scene, 'female', {
        expression: 'smitten', x: -0.58, rootRotY: 34, torsoRotY: 4, headRotY: 10, headRotX: -6, headRotZ: 4,
        armR: [-44, 0, -24], elbowR: -30, armL: [-10, 0, -30], elbowL: -20,
        legL: [-4, -3], legR: [6, 3], kneeR: 8,
      });
      addRig(scene, 'male', {
        expression: 'happy', x: 0.58, rootRotY: -34, torsoRotY: -4, headRotY: -10, headRotX: -6, headRotZ: -4,
        armL: [-44, 0, 24], elbowL: -30, armR: [-10, 0, 30], elbowR: -20,
        legL: [6, -3], legR: [-4, 3], kneeL: 8,
      });
      const aura = glowSprite('#ff9ecd', 6.6, 0.26);
      aura.position.set(0, 2.6, -0.9);
      scene.add(aura);
      const orbs: Array<[number, number, number, number, string]> = [
        [-2.05, 3.85, 0.3, 0.15, '#ffc4dd'], [2.02, 3.75, 0.3, 0.16, '#bff4ff'], [-2.15, 2.25, 0.5, 0.11, '#d9c6ff'],
        [2.1, 2.35, 0.5, 0.12, '#ffe0b3'], [-1.55, 4.35, 0.2, 0.1, '#ffffff'], [1.62, 4.3, 0.2, 0.1, '#ffd7a8'],
        [0.1, 4.55, 0.2, 0.12, '#ffb6d6'], [-1.0, 1.35, 0.6, 0.09, '#bff4ff'], [1.12, 1.4, 0.6, 0.09, '#ffc4dd'],
        [-1.92, 3.05, 0.4, 0.08, '#e2ccff'], [1.96, 2.95, 0.4, 0.08, '#ffe9c4'],
      ];
      for (const [x, y, z, r, c] of orbs) miniOrb(scene, x, y, z, r, c, 0.42);
      const hearts: Array<[number, number, number, number, number]> = [
        [0, 4.3, 0.2, 0.56, -0.06], [-1.5, 3.42, 0.4, 0.32, 0.24], [1.46, 3.5, 0.4, 0.34, -0.2],
        [-1.86, 2.66, 0.5, 0.26, -0.1], [1.9, 2.72, 0.5, 0.26, 0.12], [0.55, 3.2, 0.6, 0.22, 0.2], [-0.6, 3.3, 0.6, 0.2, -0.2],
      ];
      for (const [x, y, z, s, r] of hearts) addHeartSprite(scene, x, y, z, s, r);
      const pts: Array<[number, number, number, number, string]> = [];
      const cs = ['#ffe9c4', '#bff4ff', '#ffc4dd', '#e2ccff', '#ffffff'];
      for (let i = 0; i < 26; i++) {
        const a = i * 2.399;
        const rr = 1.15 + (i % 5) * 0.28;
        pts.push([Math.cos(a) * rr, 2.25 + Math.sin(a) * rr * 0.95, 0.2 + (i % 4) * 0.16, 0.2 + (i % 4) * 0.06, cs[i % cs.length]]);
      }
      sparkleField(scene, pts);
    },
  },

  'inside-quantum-portal': {
    theme: 'cool',
    cam: { pos: [0, 2.38, 11.7], target: [0, 2.26, 0], fov: 29 },
    build(scene) {
      addPortalBackdrop(scene, 2.25, 2.72, -2.6, false);
      const core = glowSprite('#7fe6ff', 7.4, 0.3);
      core.position.set(0, 2.72, -3.2);
      scene.add(core);
      const ringGlow = glowSprite('#c9a8ff', 9.6, 0.24);
      ringGlow.position.set(0, 2.72, -3.0);
      scene.add(ringGlow);
      const inner = glowSprite('#d6c2ff', 4.4, 0.2);
      inner.position.set(0, 2.72, -2.9);
      scene.add(inner);
      for (const g of [core, ringGlow, inner]) {
        g.material.depthTest = true;
        g.renderOrder = -6;
      }
      scene.add(ringGlow);
      addRig(scene, 'female', {
        expression: 'happy', x: -0.46, z: 0.25, rootRotY: 10, torsoRotZ: 2, headRotX: -5, headRotZ: 5, headRotY: 4, rigRotZ: -1.5,
        armR: [-28, 0, -34], elbowR: -18, armL: [-14, 0, -20], elbowL: -30,
        legL: [-6, -3], legR: [6, 3], kneeR: 8,
      });
      addRig(scene, 'male', {
        expression: 'smile', x: 0.46, z: 0.2, rootRotY: -10, torsoRotZ: -2, headRotX: -5, headRotZ: -5, headRotY: -4, rigRotZ: 1.5,
        armL: [-28, 0, 34], elbowL: -18, armR: [-14, 0, 20], elbowR: -30,
        legL: [6, -3], legR: [-6, 3], kneeL: 8,
      });
      // Floating shards / motes lifted from the portal floor
      miniOrb(scene, -1.95, 3.45, 0.4, 0.12, '#8fe9ff', 0.5);
      miniOrb(scene, 1.95, 3.4, 0.4, 0.12, '#d4b8ff', 0.5);
      miniOrb(scene, -1.7, 1.55, 0.5, 0.09, '#bff4ff', 0.45);
      miniOrb(scene, 1.75, 1.6, 0.5, 0.09, '#ffd7a8', 0.45);
      addHeartSprite(scene, 0, 1.58, 0.8, 0.4, 0.05);
      const pts: Array<[number, number, number, number, string]> = [
        [-1.75, 4.25, 0.3, 0.5, '#8fe9ff'], [1.75, 4.3, 0.3, 0.46, '#d4b8ff'], [-0.85, 4.55, 0.2, 0.32, '#ffffff'],
        [0.9, 4.55, 0.2, 0.32, '#ffe9c4'], [-2.1, 2.6, 0.5, 0.36, '#bff4ff'], [2.12, 2.5, 0.5, 0.36, '#ffc4dd'],
        [1.35, 1.25, 0.7, 0.28, '#bff4ff'], [-1.3, 1.3, 0.7, 0.28, '#d4b8ff'],
      ];
      sparkleField(scene, pts);
    },
  },

  'romantic-final': {
    theme: 'gold',
    cam: { pos: [0, 2.58, 10.2], target: [0, 2.36, 0], fov: 28 },
    build(scene) {
      // Iridescent halo behind the pair
      const halo = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.035, 16, 128), iridescentMat({ color: '#ffe2c0', metalness: 0.9, roughness: 0.1, envMapIntensity: 2.2 }));
      halo.position.set(0, 2.72, -1.05);
      scene.add(halo);
      const halo2 = new THREE.Mesh(new THREE.TorusGeometry(2.42, 0.018, 12, 128), iridescentMat({ color: '#ffe9c9', metalness: 0.9, roughness: 0.12 }));
      halo2.position.set(0, 2.72, -1.25);
      halo2.rotation.z = 0.3;
      scene.add(halo2);
      const sun = glowSprite('#ffd9a0', 9.0, 0.36);
      sun.position.set(0, 2.75, -1.6);
      scene.add(sun);
      addRig(scene, 'female', {
        expression: 'smitten', x: -0.58, z: 0.08, rootRotY: 46, torsoRotX: 5, torsoRotY: 5, headRotY: 8, headRotX: 6, headRotZ: -9, rigRotZ: -2,
        armR: [-62, 0, -18], elbowR: -48, armL: [-14, 0, -14], elbowL: -30,
        legL: [-4, -3], legR: [6, 3], kneeR: 8,
      });
      addRig(scene, 'male', {
        expression: 'smitten', x: 0.58, z: 0.0, rootRotY: -46, torsoRotX: 5, torsoRotY: -5, headRotY: -8, headRotX: 6, headRotZ: 9, rigRotZ: 2,
        armL: [-52, 0, 22], elbowL: -56, armR: [-42, 0, -26], elbowR: -66,
        legL: [6, -3], legR: [-4, 3], kneeL: 8,
      });
      // Arc of hearts nested in the halo
      const arc: Array<[number, number, number, number]> = [
        [-1.55, 3.75, -0.2, 0.4], [-1.0, 4.42, -0.2, 0.34], [-0.32, 4.78, -0.2, 0.3], [0.38, 4.76, -0.2, 0.32],
        [1.02, 4.4, -0.2, 0.36], [1.56, 3.72, -0.2, 0.4],
      ];
      arc.forEach(([x, y, z, s], i) => addHeartSprite(scene, x, y, z, s, (i - 2.5) * 0.12));
      miniOrb(scene, -1.95, 3.1, 0.3, 0.13, '#ffe0b0', 0.5);
      miniOrb(scene, 1.95, 3.1, 0.3, 0.13, '#ffd0c0', 0.5);
      miniOrb(scene, -1.75, 1.6, 0.5, 0.085, '#ffe9c4', 0.42);
      miniOrb(scene, 1.75, 1.6, 0.5, 0.085, '#ffd9d0', 0.42);
      sparkleField(scene, [[-1.9, 4.3, 0.2, 0.42, '#ffe9c4'], [1.9, 4.25, 0.2, 0.42, '#ffd9e6'], [-0.05, 4.98, 0.1, 0.36, '#ffffff'], [-1.4, 2.35, 0.6, 0.3, '#ffe4bd'], [1.42, 2.4, 0.6, 0.3, '#ffd9e6']]);
    },
  },
};

export function buildCoupleScene(spec: CoupleSpec, envMap: THREE.Texture): { scene: THREE.Scene; camera: THREE.Camera } {
  const def = COUPLES[spec.couple];
  if (!def) throw new Error('unknown couple scene: ' + spec.couple);
  const scene = new THREE.Scene();
  scene.environment = envMap;
  scene.environmentIntensity = 0.85;
  setupStudio(scene, def.theme);
  def.build(scene);
  const c = def.cam;
  const camera = makeCamera(spec.width, spec.height, c.pos, c.target, c.fov);
  return { scene, camera };
}
