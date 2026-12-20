import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type CharVariant = 'male' | 'female';
export type ExpressionName = 'neutral' | 'smile' | 'happy' | 'cute' | 'surprised' | 'smitten';

export interface CharPose {
  /** World-space offset of the whole character (x, z). */
  x?: number;
  z?: number;
  /** Extra vertical offset of the rig (floating / sitting). */
  rigY?: number;
  /** Facing rotation in degrees around Y (0 = facing camera). */
  rootRotY?: number;
  rigRotX?: number;
  rigRotZ?: number;
  torsoRotX?: number;
  torsoRotY?: number;
  torsoRotZ?: number;
  headRotX?: number;
  headRotY?: number;
  headRotZ?: number;
  /** [rotX, rotY, rotZ] in degrees */
  armL?: [number, number, number];
  armR?: [number, number, number];
  elbowL?: number;
  elbowR?: number;
  legL?: [number, number];
  legR?: [number, number];
  kneeL?: number;
  kneeR?: number;
  expression?: ExpressionName;
  /** Optional hand props rendered by the rig. */
  holdBouquet?: boolean;
  holdCake?: boolean;
  balloons?: boolean;
  /** Hide legs / lower body? unused */
}

const PALETTE = {
  female: {
    skin: '#f3c09c',
    skinShade: '#d99e78',
    hair: '#3a251d',
    beanie: '#c28f68',
    beanieLight: '#dcae87',
    hoodie: '#f1e5d4',
    hoodieShade: '#dccbb5',
    pants: '#b8956f',
    pantsShade: '#997a58',
    shoes: '#fbf7f0',
    sole: '#d9d2c8',
    accent: '#e6c17a',
  },
  male: {
    skin: '#eab68f',
    skinShade: '#cc9069',
    hair: '#33231c',
    beanie: '#b98d68',
    beanieLight: '#d5ad88',
    hoodie: '#eedfcb',
    hoodieShade: '#d2bfa6',
    pants: '#3c2f28',
    pantsShade: '#2c221d',
    shoes: '#f8f3ea',
    sole: '#cfc7bb',
    accent: '#d8d6d2',
  },
} as const;

function std(color: string, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.76,
    metalness: 0.02,
    envMapIntensity: 0.55,
    ...opts,
  });
}

function mesh(geo: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = false;
  return m;
}

/* ------------------------------------------------------------------ */
/*  Face texture (transparent overlay drawn on the front of the head) */
/* ------------------------------------------------------------------ */

function drawHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.32);
  ctx.bezierCurveTo(cx - size * 0.72, cy - size * 0.18, cx - size * 0.34, cy - size * 0.7, cx, cy - size * 0.28);
  ctx.bezierCurveTo(cx + size * 0.34, cy - size * 0.7, cx + size * 0.72, cy - size * 0.18, cx, cy + size * 0.32);
  ctx.closePath();
}

function createFaceTexture(variant: CharVariant, expression: ExpressionName) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const female = variant === 'female';
  const pal = PALETTE[variant];
  const ink = '#2b1c19';
  const iris = female ? '#6a4227' : '#4a3122';
  const lash = female ? 11 : 7;
  const eyeRx = female ? 52 : 44;
  const eyeRy = female ? 58 : 46;
  const eyeY = 236;
  const eyeL = 172;
  const eyeR = 340;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawOpenEye = (cx: number, cy: number, rx: number, ry: number, heart: boolean) => {
    if (heart) {
      ctx.save();
      ctx.shadowColor = 'rgba(255,110,150,0.85)';
      ctx.shadowBlur = 18;
      drawHeart(ctx, cx, cy + 2, ry * 1.7);
      ctx.fillStyle = '#ff6f9c';
      ctx.fill();
      ctx.restore();
      drawHeart(ctx, cx, cy + 2, ry * 1.7);
      ctx.fillStyle = 'rgba(214, 52, 104, 0.55)';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx - rx * 0.28, cy - ry * 0.24, rx * 0.2, ry * 0.16, -0.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fill();
      return;
    }
    // Sclera
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fffaf4';
    ctx.fill();
    // Iris
    ctx.beginPath();
    ctx.ellipse(cx, cy + ry * 0.06, rx * 0.66, ry * 0.7, 0, 0, Math.PI * 2);
    ctx.fillStyle = iris;
    ctx.fill();
    // Pupil
    ctx.beginPath();
    ctx.ellipse(cx, cy + ry * 0.08, rx * 0.36, ry * 0.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#1a0f0d';
    ctx.fill();
    // Highlights
    ctx.beginPath();
    ctx.ellipse(cx - rx * 0.26, cy - ry * 0.24, rx * 0.22, ry * 0.2, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + rx * 0.22, cy + ry * 0.26, rx * 0.11, ry * 0.1, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.fill();
    // Upper lash line
    ctx.beginPath();
    ctx.ellipse(cx, cy - ry * 0.12, rx * 1.04, ry * 0.96, 0, Math.PI * 1.07, Math.PI * 1.93);
    ctx.strokeStyle = ink;
    ctx.lineWidth = lash;
    ctx.stroke();
    if (female) {
      // Outer lash wings
      const dir = cx < 256 ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + dir * rx * 0.92, cy - ry * 0.36);
      ctx.quadraticCurveTo(cx + dir * rx * 1.28, cy - ry * 0.62, cx + dir * rx * 1.42, cy - ry * 0.74);
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + dir * rx * 0.8, cy - ry * 0.7);
      ctx.lineTo(cx + dir * rx * 1.12, cy - ry * 0.98);
      ctx.lineWidth = 5;
      ctx.stroke();
    }
  };

  const drawClosedHappyEye = (cx: number, cy: number) => {
    ctx.beginPath();
    ctx.moveTo(cx - eyeRx * 0.92, cy + 10);
    ctx.quadraticCurveTo(cx, cy - eyeRy * 0.95, cx + eyeRx * 0.92, cy + 10);
    ctx.strokeStyle = ink;
    ctx.lineWidth = lash + 2;
    ctx.stroke();
    if (female) {
      const dir = cx < 256 ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + dir * eyeRx * 0.72, cy - 6);
      ctx.lineTo(cx + dir * eyeRx * 1.18, cy - 22);
      ctx.lineWidth = 5;
      ctx.stroke();
    }
  };

  const drawBrow = (cx: number, cy: number, dir: number, raised: boolean) => {
    ctx.beginPath();
    const h = raised ? 26 : 8;
    ctx.moveTo(cx - dir * 42, cy + 14 + (raised ? 12 : 0));
    ctx.quadraticCurveTo(cx, cy - 16 - h, cx + dir * 46, cy + 4);
    ctx.strokeStyle = pal.hair;
    ctx.lineWidth = female ? 11 : 15;
    ctx.globalAlpha = 0.92;
    ctx.stroke();
    ctx.globalAlpha = 1;
  };

  const drawMouth = () => {
    const mx = 256;
    const my = 344;
    ctx.strokeStyle = '#8a3e42';
    ctx.fillStyle = '#7a3238';
    switch (expression) {
      case 'happy': {
        ctx.beginPath();
        ctx.moveTo(mx - 42, my - 8);
        ctx.quadraticCurveTo(mx, my + 52, mx + 42, my - 8);
        ctx.quadraticCurveTo(mx, my + 8, mx - 42, my - 8);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(mx - 34, my - 4);
        ctx.quadraticCurveTo(mx, my + 10, mx + 34, my - 4);
        ctx.fillStyle = '#fff6f0';
        ctx.fill();
        ctx.strokeStyle = '#7a3238';
        ctx.lineWidth = 4;
        break;
      }
      case 'surprised': {
        ctx.beginPath();
        ctx.ellipse(mx, my + 8, 17, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(120,50,56,0.5)';
        ctx.lineWidth = 4;
        ctx.stroke();
        break;
      }
      case 'cute': {
        ctx.beginPath();
        ctx.moveTo(mx - 26, my);
        ctx.quadraticCurveTo(mx - 8, my + 22, mx, my + 4);
        ctx.quadraticCurveTo(mx + 8, my + 22, mx + 26, my);
        ctx.strokeStyle = '#8a3e42';
        ctx.lineWidth = 8;
        ctx.stroke();
        break;
      }
      case 'smile': {
        ctx.beginPath();
        ctx.moveTo(mx - 32, my - 4);
        ctx.quadraticCurveTo(mx, my + 28, mx + 32, my - 4);
        ctx.lineWidth = 8;
        ctx.stroke();
        break;
      }
      case 'smitten': {
        ctx.beginPath();
        ctx.moveTo(mx - 30, my - 2);
        ctx.quadraticCurveTo(mx, my + 40, mx + 30, my - 2);
        ctx.quadraticCurveTo(mx, my + 10, mx - 30, my - 2);
        ctx.closePath();
        ctx.fill();
        ctx.lineWidth = 4;
        break;
      }
      default: {
        ctx.beginPath();
        ctx.moveTo(mx - 20, my);
        ctx.quadraticCurveTo(mx, my + 13, mx + 20, my);
        ctx.lineWidth = 7;
        ctx.stroke();
      }
    }
  };

  // Soft blush (always a little, stronger for cute/smitten)
  const blush = (x: number, y: number, alpha: number) => {
    const g = ctx.createRadialGradient(x, y, 2, x, y, 58);
    g.addColorStop(0, `rgba(255, 122, 138, ${alpha})`);
    g.addColorStop(1, 'rgba(255, 122, 138, 0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1.25, 0.72);
    ctx.translate(-x, -y);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  const blushStrength = expression === 'cute' || expression === 'smitten' ? 0.52 : 0.26;
  blush(128, 306, blushStrength);
  blush(384, 306, blushStrength);

  // Subtle nose
  ctx.beginPath();
  ctx.arc(256, 292, 10, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = pal.skinShade;
  ctx.lineWidth = 5;
  ctx.globalAlpha = 0.75;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Eyes
  const happyClosed = expression === 'happy' || expression === 'cute' && false;
  if (happyClosed) {
    drawClosedHappyEye(eyeL, eyeY);
    drawClosedHappyEye(eyeR, eyeY);
  } else if (expression === 'cute' && female) {
    drawOpenEye(eyeL, eyeY, eyeRx, eyeRy, false);
    drawClosedHappyEye(eyeR, eyeY);
  } else if (expression === 'cute') {
    drawOpenEye(eyeL, eyeY, eyeRx, eyeRy, false);
    drawOpenEye(eyeR, eyeY, eyeRx, eyeRy, false);
  } else if (expression === 'surprised') {
    drawOpenEye(eyeL, eyeY - 4, eyeRx * 1.08, eyeRy * 1.12, false);
    drawOpenEye(eyeR, eyeY - 4, eyeRx * 1.08, eyeRy * 1.12, false);
  } else if (expression === 'smitten') {
    drawOpenEye(eyeL, eyeY, eyeRx, eyeRy, true);
    drawOpenEye(eyeR, eyeY, eyeRx, eyeRy, true);
  } else {
    drawOpenEye(eyeL, eyeY, eyeRx, eyeRy, false);
    drawOpenEye(eyeR, eyeY, eyeRx, eyeRy, false);
  }

  // Brows
  const raised = expression === 'surprised';
  if (!(expression === 'happy')) {
    drawBrow(eyeL, 150, -1, raised);
    drawBrow(eyeR, 150, 1, raised);
  } else {
    drawBrow(eyeL, 158, -1, true);
    drawBrow(eyeR, 158, 1, true);
  }

  drawMouth();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ------------------------------------------------------------------ */
/*  Rig                                                                 */
/* ------------------------------------------------------------------ */

/** Base height of the rig so shoe soles rest on y = 0 when standing. */
export const CHAR_BASE_Y = 1.21;

export interface CharacterRig {
  root: THREE.Group;
  pivot: THREE.Group;
  update(pose: CharPose): void;
}

export function createCharacter(variant: CharVariant, initialPose: CharPose = {}): CharacterRig {
  const pal = PALETTE[variant];
  const female = variant === 'female';

  const skinMat = std(pal.skin, { roughness: 0.62 });
  const hairMat = std(pal.hair, { roughness: 0.52 });
  const beanieMat = std(pal.beanie, { roughness: 0.86 });
  const beanieLightMat = std(pal.beanieLight, { roughness: 0.86 });
  const hoodieMat = std(pal.hoodie, { roughness: 0.88 });
  const hoodieShadeMat = std(pal.hoodieShade, { roughness: 0.9 });
  const pantsMat = std(pal.pants, { roughness: 0.88 });
  const pantsShadeMat = std(pal.pantsShade, { roughness: 0.9 });
  const shoeMat = std(pal.shoes, { roughness: 0.55 });
  const soleMat = std(pal.sole, { roughness: 0.8 });
  const accentMat = std(pal.accent, { roughness: 0.35, metalness: 0.55 });
  const darkMat = std('#241a17', { roughness: 0.4 });

  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);

  // Body root
  const rig = new THREE.Group();
  rig.position.y = CHAR_BASE_Y;
  pivot.add(rig);

  // Pelvis
  const pelvis = mesh(new RoundedBoxGeometry(0.94, 0.34, 0.52, 3, 0.09), pantsMat, 0, 0.1, 0);
  rig.add(pelvis);

  // Legs
  const buildLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.25, 0.02, 0);
    rig.add(leg);
    leg.add(mesh(new RoundedBoxGeometry(0.45, 0.56, 0.48, 3, 0.1), pantsMat, 0, -0.26, 0));
    // Cargo pocket on outer thigh
    leg.add(mesh(new RoundedBoxGeometry(0.1, 0.22, 0.3, 2, 0.03), pantsShadeMat, side * 0.21, -0.3, 0.02));
    const knee = new THREE.Group();
    knee.position.y = -0.52;
    leg.add(knee);
    knee.add(mesh(new RoundedBoxGeometry(0.43, 0.52, 0.46, 3, 0.1), pantsMat, 0, -0.24, 0));
    // Folded cuff
    knee.add(mesh(new RoundedBoxGeometry(0.46, 0.1, 0.49, 2, 0.035), pantsShadeMat, 0, -0.44, 0));
    // Sneaker
    const shoe = new THREE.Group();
    shoe.position.set(0, -0.55, 0.07);
    knee.add(shoe);
    shoe.add(mesh(new RoundedBoxGeometry(0.46, 0.22, 0.68, 4, 0.09), shoeMat, 0, 0, 0));
    shoe.add(mesh(new RoundedBoxGeometry(0.49, 0.09, 0.71, 2, 0.04), soleMat, 0, -0.13, 0));
    shoe.add(mesh(new RoundedBoxGeometry(0.34, 0.07, 0.3, 2, 0.03), soleMat, 0, 0.1, 0.16));
    if (!female) {
      shoe.add(mesh(new RoundedBoxGeometry(0.44, 0.045, 0.2, 2, 0.02), std('#cdbfae', { roughness: 0.7 }), 0, 0.06, 0.05));
    }
    return { leg, knee };
  };
  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  // Torso group (seated directly atop pelvis so there is no waist gap)
  const torso = new THREE.Group();
  torso.position.set(0, 0.24, 0);
  rig.add(torso);

  torso.add(mesh(new RoundedBoxGeometry(1.0, 1.06, 0.56, 4, 0.14), hoodieMat, 0, 0.5, 0));
  // Waistband
  torso.add(mesh(new RoundedBoxGeometry(1.02, 0.16, 0.58, 3, 0.07), hoodieShadeMat, 0, 0.04, 0));
  // Kangaroo pocket
  torso.add(mesh(new RoundedBoxGeometry(0.56, 0.3, 0.1, 3, 0.05), hoodieShadeMat, 0, 0.26, 0.26));
  // Hood roll behind neck
  const hood = mesh(new THREE.TorusGeometry(0.34, 0.13, 12, 28, Math.PI * 1.15), hoodieShadeMat, 0, 1.03, -0.1);
  hood.rotation.set(Math.PI / 2, 0, Math.PI * 0.925);
  torso.add(hood);
  torso.add(mesh(new RoundedBoxGeometry(0.68, 0.3, 0.26, 4, 0.12), hoodieShadeMat, 0, 0.96, -0.32));

  // Drawstrings
  const drawstringMat = std(female ? '#e7d9c2' : '#d9c8ae', { roughness: 0.85 });
  torso.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 8), drawstringMat, -0.12, 0.8, 0.295));
  torso.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), drawstringMat, 0.12, 0.82, 0.295));

  if (female) {
    // Gold necklace
    const neck = mesh(new THREE.TorusGeometry(0.19, 0.022, 8, 26), accentMat, 0, 1.08, 0.05);
    neck.rotation.x = Math.PI / 2.3;
    torso.add(neck);
    torso.add(mesh(new THREE.SphereGeometry(0.045, 14, 12), accentMat, 0, 0.92, 0.27));
    // Crossbody bag strap (front diagonal)
    const strap = mesh(new RoundedBoxGeometry(0.075, 0.9, 0.05, 2, 0.025), std('#f8f4ec', { roughness: 0.8 }), 0.02, 0.57, 0.3);
    strap.rotation.z = -0.62;
    torso.add(strap);
    const strapBack = mesh(new RoundedBoxGeometry(0.075, 0.9, 0.05, 2, 0.025), std('#f8f4ec', { roughness: 0.8 }), 0.02, 0.57, -0.3);
    strapBack.rotation.z = 0.62;
    torso.add(strapBack);
    // Mini bag at right hip
    const bag = new THREE.Group();
    bag.position.set(0.56, 0.24, 0.05);
    torso.add(bag);
    bag.add(mesh(new RoundedBoxGeometry(0.3, 0.28, 0.2, 3, 0.07), std('#fbf8f2', { roughness: 0.75 }), 0, 0, 0));
    bag.add(mesh(new RoundedBoxGeometry(0.24, 0.18, 0.06, 2, 0.03), std('#efe7da', { roughness: 0.75 }), 0, -0.02, 0.11));
    bag.add(mesh(new RoundedBoxGeometry(0.1, 0.05, 0.04, 2, 0.015), accentMat, 0, 0.06, 0.145));
  } else {
    // Silver chain + cross pendant
    const chain = mesh(new THREE.TorusGeometry(0.2, 0.02, 8, 26), accentMat, 0, 1.1, 0.05);
    chain.rotation.x = Math.PI / 2.3;
    torso.add(chain);
    torso.add(mesh(new RoundedBoxGeometry(0.045, 0.2, 0.045, 2, 0.015), accentMat, 0, 0.89, 0.285));
    torso.add(mesh(new RoundedBoxGeometry(0.15, 0.045, 0.045, 2, 0.015), accentMat, 0, 0.92, 0.285));
    // Wallet chain on hip
    const hipChain = mesh(new THREE.TorusGeometry(0.17, 0.024, 8, 22), accentMat, 0.5, 0.16, 0.1);
    hipChain.rotation.y = 0.5;
    hipChain.rotation.x = 0.3;
    torso.add(hipChain);
  }

  // Arms
  const buildArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.66, 0.93, 0);
    torso.add(arm);
    // Shoulder cap
    arm.add(mesh(new RoundedBoxGeometry(0.39, 0.5, 0.43, 4, 0.13), hoodieMat, 0, -0.22, 0));
    const elbow = new THREE.Group();
    elbow.position.y = -0.47;
    arm.add(elbow);
    elbow.add(mesh(new RoundedBoxGeometry(0.37, 0.46, 0.41, 4, 0.13), hoodieMat, 0, -0.22, 0));
    elbow.add(mesh(new RoundedBoxGeometry(0.39, 0.1, 0.43, 2, 0.04), hoodieShadeMat, 0, -0.4, 0));
    elbow.add(mesh(new RoundedBoxGeometry(0.33, 0.28, 0.35, 4, 0.12), skinMat, 0, -0.58, 0));
    return { arm, elbow };
  };
  const armL = buildArm(-1);
  const armR = buildArm(1);

  // Head pivot
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.1, 0);
  torso.add(headPivot);
  headPivot.add(mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.16, 18), skinMat, 0, 0.08, 0));
  const head = mesh(new RoundedBoxGeometry(0.82, 0.76, 0.76, 5, 0.17), skinMat, 0, 0.47, 0);
  headPivot.add(head);

  // Face overlay
  let faceTexture = createFaceTexture(variant, initialPose.expression ?? 'smile');
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTexture, transparent: true, depthWrite: false });
  const face = mesh(new THREE.PlaneGeometry(0.74, 0.7), faceMat, 0, 0.45, 0.386);
  face.renderOrder = 2;
  headPivot.add(face);

  // Ears
  headPivot.add(mesh(new THREE.SphereGeometry(0.09, 16, 12), skinMat, -0.41, 0.43, 0));
  headPivot.add(mesh(new THREE.SphereGeometry(0.09, 16, 12), skinMat, 0.41, 0.43, 0));

  // Hair
  const hairBack = mesh(new RoundedBoxGeometry(0.86, 0.52, 0.36, 4, 0.14), hairMat, 0, 0.44, -0.26);
  headPivot.add(hairBack);
  // Bangs tufts peeking under beanie
  const tufts: Array<[number, number, number, number]> = [
    [-0.28, 0.7, 0.31, 0.19],
    [-0.1, 0.73, 0.35, 0.2],
    [0.09, 0.72, 0.35, 0.21],
    [0.27, 0.69, 0.31, 0.19],
  ];
  for (const [tx, ty, tz, tr] of tufts) {
    const tuft = mesh(new THREE.SphereGeometry(tr, 18, 14), hairMat, tx, ty, tz);
    tuft.scale.set(1.15, 0.78, 0.72);
    headPivot.add(tuft);
  }
  if (female) {
    // Long wavy hair falling past shoulders
    for (const side of [-1, 1] as const) {
      const lock = mesh(new RoundedBoxGeometry(0.22, 1.2, 0.3, 4, 0.1), hairMat, side * 0.42, -0.02, 0.02);
      lock.rotation.z = side * 0.08;
      headPivot.add(lock);
      const curl = mesh(new THREE.SphereGeometry(0.17, 18, 14), hairMat, side * 0.46, -0.64, 0.04);
      curl.scale.set(1.05, 1.35, 0.95);
      headPivot.add(curl);
      const curl2 = mesh(new THREE.SphereGeometry(0.15, 18, 14), hairMat, side * 0.38, -0.84, -0.02);
      curl2.scale.set(1, 1.25, 0.9);
      headPivot.add(curl2);
      // Face-framing wisp
      const wisp = mesh(new RoundedBoxGeometry(0.12, 0.46, 0.14, 3, 0.06), hairMat, side * 0.4, 0.42, 0.26);
      wisp.rotation.z = side * -0.12;
      headPivot.add(wisp);
    }
    headPivot.add(mesh(new RoundedBoxGeometry(0.82, 1.18, 0.2, 4, 0.1), hairMat, 0, -0.05, -0.36));
  } else {
    // Short sideburns
    for (const side of [-1, 1] as const) {
      headPivot.add(mesh(new RoundedBoxGeometry(0.1, 0.3, 0.26, 3, 0.05), hairMat, side * 0.42, 0.55, 0.06));
    }
  }

  // Teddy-bear beanie
  const beanie = new THREE.Group();
  beanie.position.set(0, 0.7, -0.01);
  beanie.rotation.x = -0.06;
  headPivot.add(beanie);
  const domeGeo = new THREE.SphereGeometry(0.47, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.58);
  const dome = mesh(domeGeo, beanieMat, 0, 0.02, 0);
  dome.scale.set(1.02, 0.92, 1.0);
  beanie.add(dome);
  const brim = mesh(new THREE.TorusGeometry(0.435, 0.07, 14, 40), beanieLightMat, 0, 0.05, 0);
  brim.rotation.x = Math.PI / 2;
  brim.scale.set(1.03, 1, 1);
  beanie.add(brim);
  // Ears
  for (const side of [-1, 1] as const) {
    const ear = mesh(new THREE.SphereGeometry(0.155, 24, 18), beanieMat, side * 0.33, 0.36, -0.02);
    ear.scale.set(1, 1.05, 0.8);
    beanie.add(ear);
    const inner = mesh(new THREE.SphereGeometry(0.085, 18, 14), beanieLightMat, side * 0.33, 0.35, 0.06);
    inner.scale.set(1, 1, 0.5);
    beanie.add(inner);
  }
  // Bear face on the front of the beanie
  const muzzle = mesh(new THREE.SphereGeometry(0.15, 24, 18), beanieLightMat, 0, 0.15, 0.4);
  muzzle.scale.set(1.15, 0.82, 0.55);
  beanie.add(muzzle);
  beanie.add(mesh(new THREE.SphereGeometry(0.05, 14, 12), darkMat, 0, 0.19, 0.475));
  beanie.add(mesh(new THREE.SphereGeometry(0.032, 12, 10), darkMat, -0.1, 0.27, 0.42));
  beanie.add(mesh(new THREE.SphereGeometry(0.032, 12, 10), darkMat, 0.1, 0.27, 0.42));

  /* Props ---------------------------------------------------------- */
  const bouquet = new THREE.Group();
  const flowerColors = ['#ffd1e3', '#e6d4ff', '#ffe9c7', '#bfeee8', '#ffc2d4'];
  const rnd = (i: number) => {
    const x = Math.sin(i * 127.1) * 43758.5453;
    return x - Math.floor(x);
  };
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const r = i === 0 ? 0 : 0.16 + rnd(i) * 0.08;
    const fx = Math.cos(a) * r;
    const fy = Math.sin(a) * r * 0.8;
    const fz = 0.05 + rnd(i + 4) * 0.06;
    const flower = mesh(new THREE.SphereGeometry(0.085 + rnd(i + 9) * 0.03, 18, 14), std(flowerColors[i % flowerColors.length], { roughness: 0.6 }), fx, 0.12 + fy, fz);
    flower.scale.z = 0.6;
    bouquet.add(flower);
    bouquet.add(mesh(new THREE.SphereGeometry(0.035, 10, 8), std('#f8e4a8', { roughness: 0.5 }), fx, 0.125 + fy, fz + 0.055));
  }
  // Stems and wrap
  for (let i = 0; i < 5; i++) {
    const stem = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.5, 8), std('#5f8a6a', { roughness: 0.7 }), (i - 2) * 0.035, -0.16, 0.02);
    stem.rotation.z = (i - 2) * 0.12;
    bouquet.add(stem);
  }
  const wrap = mesh(new THREE.ConeGeometry(0.19, 0.36, 18, 1, true), std('#f6efe3', { roughness: 0.8, side: THREE.DoubleSide }), 0, -0.16, 0.02);
  wrap.rotation.x = Math.PI;
  bouquet.add(wrap);
  bouquet.visible = false;
  torso.add(bouquet);

  // Cake (two-tier pastel birthday cake with candle)
  const cake = new THREE.Group();
  const plate = mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.05, 32), std('#f3ede2', { roughness: 0.35 }), 0, 0, 0);
  cake.add(plate);
  const tier1 = mesh(new THREE.CylinderGeometry(0.35, 0.37, 0.28, 32), std('#f6dfe8', { roughness: 0.85 }), 0, 0.17, 0);
  cake.add(tier1);
  const drips = mesh(new THREE.TorusGeometry(0.355, 0.05, 12, 36), std('#fff6ec', { roughness: 0.8 }), 0, 0.275, 0);
  drips.rotation.x = Math.PI / 2;
  cake.add(drips);
  const tier2 = mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.22, 28), std('#e8d7fa', { roughness: 0.85 }), 0, 0.42, 0);
  cake.add(tier2);
  const drips2 = mesh(new THREE.TorusGeometry(0.245, 0.04, 12, 30), std('#fff6ec', { roughness: 0.8 }), 0, 0.5, 0);
  drips2.rotation.x = Math.PI / 2;
  cake.add(drips2);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    cake.add(mesh(new THREE.SphereGeometry(0.035, 12, 10), std(i % 2 ? '#ffd0a1' : '#7ee3d7', { roughness: 0.4, emissive: i % 2 ? '#ff9436' : '#18b7a7', emissiveIntensity: 0.4 }), Math.cos(a) * 0.36, 0.3, Math.sin(a) * 0.36));
  }
  const candle = mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.24, 12), std('#f7e7c9', { roughness: 0.6 }), 0, 0.65, 0);
  cake.add(candle);
  const flame = mesh(new THREE.SphereGeometry(0.05, 14, 12), new THREE.MeshBasicMaterial({ color: '#ffd27a' }), 0, 0.82, 0);
  flame.scale.set(0.75, 1.35, 0.75);
  cake.add(flame);
  const flameCore = mesh(new THREE.SphereGeometry(0.028, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff7de' }), 0, 0.8, 0.02);
  flameCore.scale.set(0.75, 1.2, 0.75);
  cake.add(flameCore);
  cake.visible = false;
  torso.add(cake);

  // Balloon bundle (held in one hand)
  const balloons = new THREE.Group();
  const balloonCols = ['#7ee3d7', '#c4b0ff', '#ffb6cf', '#ffd7a3', '#a7e9df'];
  for (let i = 0; i < 4; i++) {
    const bx = (i - 1.5) * 0.26;
    const by = 0.82 + (i % 2) * 0.16;
    const b = mesh(new THREE.SphereGeometry(0.2, 24, 18), std(balloonCols[i], { roughness: 0.15, metalness: 0.05, envMapIntensity: 1.2 }), bx, by, 0.06);
    b.scale.set(1, 1.18, 1);
    balloons.add(b);
    balloons.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.72, 6), std('#e8e2da', { roughness: 0.8 }), bx * 0.5, by - 0.58, 0.04));
  }
  balloons.visible = false;
  torso.add(balloons);

  const update = (pose: CharPose) => {
    const rad = THREE.MathUtils.degToRad;
    rig.position.y = CHAR_BASE_Y + (pose.rigY ?? 0);
    rig.rotation.set(rad(pose.rigRotX ?? 0), 0, rad(pose.rigRotZ ?? 0));
    torso.rotation.set(rad(pose.torsoRotX ?? 0), rad(pose.torsoRotY ?? 0), rad(pose.torsoRotZ ?? 0));
    headPivot.rotation.set(rad(pose.headRotX ?? 0), rad(pose.headRotY ?? 0), rad(pose.headRotZ ?? 0));
    const al = pose.armL ?? [0, 0, -5];
    const ar = pose.armR ?? [0, 0, 5];
    armL.arm.rotation.set(rad(al[0]), rad(al[1]), rad(al[2]));
    armR.arm.rotation.set(rad(ar[0]), rad(ar[1]), rad(ar[2]));
    armL.elbow.rotation.set(rad(pose.elbowL ?? -6), 0, 0);
    armR.elbow.rotation.set(rad(pose.elbowR ?? -6), 0, 0);
    const ll = pose.legL ?? [0, 0];
    const lr = pose.legR ?? [0, 0];
    legL.leg.rotation.set(rad(ll[0]), 0, rad(ll[1]));
    legR.leg.rotation.set(rad(lr[0]), 0, rad(lr[1]));
    legL.knee.rotation.set(rad(pose.kneeL ?? 0), 0, 0);
    legR.knee.rotation.set(rad(pose.kneeR ?? 0), 0, 0);
    root.position.set(pose.x ?? 0, 0, pose.z ?? 0);
    root.rotation.y = rad(pose.rootRotY ?? 0);

    // Expressions swap the face texture lazily
    const expr = pose.expression ?? 'smile';
    const key = `${variant}:${expr}`;
    if (face.userData.exprKey !== key) {
      face.userData.exprKey = key;
      const next = createFaceTexture(variant, expr);
      faceTexture.dispose();
      faceTexture = next;
      faceMat.map = next;
      faceMat.needsUpdate = true;
    }

    bouquet.visible = Boolean(pose.holdBouquet);
    if (pose.holdBouquet) {
      bouquet.position.set(0, 0.5, 0.8);
      bouquet.rotation.set(0.42, 0, 0);
      bouquet.scale.setScalar(1.34);
      // Arms cradle the bouquet from both sides so the blooms stay visible
      armL.arm.rotation.set(rad(-48), 0, rad(-26));
      armR.arm.rotation.set(rad(-48), 0, rad(26));
      armL.elbow.rotation.set(rad(-56), 0, rad(8));
      armR.elbow.rotation.set(rad(-56), 0, rad(-8));
    }
    cake.visible = Boolean(pose.holdCake);
    if (pose.holdCake) {
      cake.position.set(0, 0.28, 0.68);
    }
    balloons.visible = Boolean(pose.balloons);
    if (pose.balloons) {
      balloons.position.set(-0.74, -0.05, 0.2);
      armL.arm.rotation.set(rad(-40), 0, rad(-18));
      armL.elbow.rotation.set(rad(-40), 0, 0);
    }
  };

  update(initialPose);

  return { root, pivot, update };
}



