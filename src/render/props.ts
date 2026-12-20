import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mulberry32 } from './rng';

export type PropName =
  | 'portal-vortex'
  | 'portal-ring'
  | 'orb-single'
  | 'orb-duo'
  | 'iridescent-sphere'
  | 'liquid-glass'
  | 'glass-panel'
  | 'energy-ring'
  | 'sculpture'
  | 'heart-glass'
  | 'crystal-cluster'
  | 'organic-shape'
  | 'platform'
  | 'balloons';

/* ------------------------------------------------------------------ */
/*  Shared helpers                                                     */
/* ------------------------------------------------------------------ */

export function glowTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(126,227,215,0.55)', outer = 'rgba(126,227,215,0)') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, inner);
  g.addColorStop(0.32, mid);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function glowSprite(color: string, size: number, opacity = 0.85) {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    })
  );
  sprite.scale.set(size, size, 1);
  return sprite;
}

export function iridescentMat(opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    metalness: 0.72,
    roughness: 0.14,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    iridescence: 1,
    iridescenceIOR: 1.7,
    iridescenceThicknessRange: [120, 520],
    envMapIntensity: 2.4,
    ...opts,
  });
}

export function glassMat(color: string, opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.05,
    roughness: 0.08,
    transmission: 0.94,
    thickness: 0.7,
    ior: 1.45,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    iridescence: 0.75,
    iridescenceIOR: 1.6,
    envMapIntensity: 2.0,
    transparent: true,
    opacity: 0.96,
    ...opts,
  });
}

function emissiveMat(color: string, intensity = 2.4) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.3,
    metalness: 0.1,
  });
}

function swirlMaterial(palette: [string, string, string], seed: number, spiral = 5.0) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uA: { value: new THREE.Color(palette[0]) },
      uB: { value: new THREE.Color(palette[1]) },
      uC: { value: new THREE.Color(palette[2]) },
      uSeed: { value: seed },
      uSpiral: { value: spiral },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uA; uniform vec3 uB; uniform vec3 uC;
      uniform float uSeed; uniform float uSpiral;
      varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p); vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float fbm(vec2 p){
        float v = 0.0; float a = 0.5;
        for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.02 + 13.7; a *= 0.5; }
        return v;
      }
      void main(){
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float a = atan(p.y, p.x);
        float n = fbm(vec2(cos(a), sin(a)) * 1.8 + r * 3.0 + uSeed);
        float bands = 0.5 + 0.5 * sin(a * 3.0 + r * uSpiral * 3.0 - n * 5.0 + uSeed);
        float bands2 = 0.5 + 0.5 * sin(a * 5.0 - r * uSpiral * 2.0 + n * 8.0);
        vec3 col = mix(uA, uB, smoothstep(0.15, 0.85, bands));
        col = mix(col, uC, smoothstep(0.55, 1.0, bands2) * 0.6);
        float alpha = smoothstep(1.0, 0.28, r) * (0.35 + 0.65 * bands) * (0.55 + 0.45 * n);
        alpha += smoothstep(0.42, 0.0, r) * 0.55;
        gl_FragColor = vec4(col * (0.7 + 0.7 * n), alpha);
      }
    `,
  });
}

/* ------------------------------------------------------------------ */
/*  Quantum props                                                      */
/* ------------------------------------------------------------------ */

function buildPortal(variant: 'vortex' | 'ring') {
  const g = new THREE.Group();
  const rnd = mulberry32(variant === 'vortex' ? 11 : 29);

  const swirl = new THREE.Mesh(
    new THREE.CircleGeometry(1.52, 96),
    swirlMaterial(['#18b7a7', '#8e75e6', '#fff3d6'], variant === 'vortex' ? 1.7 : 4.2, variant === 'vortex' ? 7 : 4)
  );
  g.add(swirl);

  const ringMat = iridescentMat({ metalness: 0.85, roughness: 0.1 });
  const mainRing = new THREE.Mesh(new THREE.TorusGeometry(1.5, variant === 'vortex' ? 0.075 : 0.11, 28, 160), ringMat);
  g.add(mainRing);

  const haloMat = emissiveMat('#7ee3d7', 3.2);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.024, 14, 140), haloMat);
  g.add(halo);
  const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.018, 12, 120), emissiveMat('#c4b0ff', 2.6));
  g.add(innerHalo);

  // Orbiting shards & beads
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 1.62 + rnd() * 0.5;
    const s = 0.02 + rnd() * 0.055;
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(s, 12, 10),
      emissiveMat(i % 3 === 0 ? '#ffd6a3' : i % 3 === 1 ? '#7ee3d7' : '#cbb8ff', 2.2)
    );
    bead.position.set(Math.cos(a) * r, Math.sin(a) * r, (rnd() - 0.5) * 0.4);
    g.add(bead);
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + rnd();
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.1 + rnd() * 0.06, 0), iridescentMat());
    shard.position.set(Math.cos(a) * (1.66 + rnd() * 0.2), Math.sin(a) * (1.66 + rnd() * 0.2), 0.1);
    shard.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    g.add(shard);
  }

  // Wide glow behind
  const glow = glowSprite('#38d9cb', 6.2, 0.42);
  glow.position.z = -0.6;
  g.add(glow);
  const glow2 = glowSprite('#a98cff', 4.4, 0.32);
  glow2.position.set(0.4, -0.2, -0.5);
  g.add(glow2);

  if (variant === 'vortex') {
    g.rotation.x = 0.16;
    g.rotation.y = 0.22;
  } else {
    g.rotation.x = 0.42;
    g.rotation.y = -0.28;
    g.scale.set(1.12, 0.9, 1);
  }
  return g;
}

function buildCrystalCluster() {
  const g = new THREE.Group();
  const rnd = mulberry32(77);
  const matA = glassMat('#aeeaff', { iridescence: 1, roughness: 0.07, thickness: 1.6, transmission: 0.8, envMapIntensity: 1.7 });
  const matB = glassMat('#dcc4ff', { iridescence: 1, roughness: 0.08, thickness: 1.4, transmission: 0.8, envMapIntensity: 1.7 });
  const matC = glassMat('#ffd4ab', { iridescence: 0.9, roughness: 0.09, thickness: 1.2, transmission: 0.82, envMapIntensity: 1.7 });

  const shard = (len: number, rad: number, angle: number, tilt: number, mat: THREE.Material, z = 0) => {
    const geo = new THREE.ConeGeometry(rad, len, 6, 3);
    // Elongate both ends: use octahedron-style double cone by mirroring
    const m = new THREE.Mesh(geo, mat);
    const group = new THREE.Group();
    const upper = m;
    upper.position.y = len / 2;
    const lower = new THREE.Mesh(geo, mat);
    lower.position.y = -len / 2;
    lower.rotation.x = Math.PI;
    lower.scale.set(1, 0.55, 1);
    group.add(upper, lower);
    group.position.set(Math.cos(angle) * 0.28, Math.sin(angle) * 0.16, z);
    group.rotation.z = tilt;
    group.rotation.y = angle * 0.6;
    return group;
  };

  g.add(shard(1.9, 0.34, 1.57, 0.06, matA));
  g.add(shard(1.45, 0.27, 0.5, -0.55, matB, 0.1));
  g.add(shard(1.35, 0.25, 2.6, 0.62, matB, -0.05));
  g.add(shard(1.05, 0.2, 0.05, 1.06, matC, 0.08));
  g.add(shard(0.95, 0.18, 3.05, -1.08, matC, 0.12));
  g.add(shard(0.75, 0.15, 1.1, 1.2, matA, 0.16));
  g.add(shard(0.62, 0.12, 2.0, -1.25, matC, 0.2));
  for (let i = 0; i < 12; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 1.1 + rnd() * 0.9;
    const bit = new THREE.Mesh(new THREE.OctahedronGeometry(0.05 + rnd() * 0.07, 0), i % 2 ? matA : matB);
    bit.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.7, (rnd() - 0.5) * 0.8);
    bit.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    g.add(bit);
  }
  const glow = glowSprite('#6fdcff', 4.4, 0.24);
  glow.position.z = -0.4;
  g.add(glow);
  return g;
}

function buildOrbCluster(mode: 'single' | 'duo') {
  const g = new THREE.Group();
  const rnd = mulberry32(mode === 'single' ? 5 : 51);
  const coreMat = emissiveMat('#2fd9c6', 1.25);
  const glass = glassMat('#c4edff', { iridescence: 1, roughness: 0.08, thickness: 1.3, transmission: 0.68, envMapIntensity: 1.6 });
  const ringMat = iridescentMat({ metalness: 0.9, roughness: 0.12 });

  const makeOrb = (radius: number) => {
    const orb = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 36), glass);
    orb.add(shell);
    const core = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.42, 24, 18), coreMat);
    orb.add(core);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.38, radius * 0.045, 14, 80), ringMat);
    ring.rotation.set(1.15, 0.35, 0.2);
    orb.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.62, radius * 0.02, 10, 70), emissiveMat('#c9b6ff', 2.2));
    ring2.rotation.set(-0.6, 0.9, 0.4);
    orb.add(ring2);
    const glow = glowSprite('#65e9dd', radius * 5.6, 0.34);
    orb.add(glow);
    return orb;
  };

  if (mode === 'single') {
    const orb = makeOrb(0.62);
    g.add(orb);
    for (let i = 0; i < 14; i++) {
      const a = rnd() * Math.PI * 2;
      const r = 1.05 + rnd() * 0.55;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.025 + rnd() * 0.04, 12, 10), emissiveMat(i % 2 ? '#7ee3d7' : '#ffd6a3', 2.4));
      b.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.8, (rnd() - 0.5) * 0.6);
      g.add(b);
    }
  } else {
    const a = makeOrb(0.52);
    a.position.set(-0.62, 0.28, 0);
    const b = makeOrb(0.36);
    b.position.set(0.72, -0.34, 0.2);
    const c = makeOrb(0.2);
    c.position.set(0.16, 0.72, -0.2);
    g.add(a, b, c);
  }
  return g;
}

function buildIridescentSphere() {
  const g = new THREE.Group();
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.9, 96, 72), iridescentMat({ color: '#c9f2ff', metalness: 0.9, roughness: 0.12, iridescenceThicknessRange: [140, 620], envMapIntensity: 1.7 }));
  g.add(sphere);
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.03, 14, 120), iridescentMat({ metalness: 0.9, roughness: 0.1 }));
  band.rotation.set(1.12, 0.3, 0.45);
  g.add(band);
  const band2 = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.014, 10, 110), emissiveMat('#9df2ea', 2.0));
  band2.rotation.set(-0.5, 0.7, -0.3);
  g.add(band2);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.035 + (i % 3) * 0.02, 12, 10), emissiveMat(i % 2 ? '#ffd7a8' : '#7ee3d7', 2.4));
    d.position.set(Math.cos(a) * 1.35, Math.sin(a) * 1.1, Math.sin(a * 2) * 0.35);
    g.add(d);
  }
  const glow = glowSprite('#ffd9f2', 4.5, 0.3);
  glow.position.z = -0.6;
  g.add(glow);
  return g;
}

function buildLiquidGlass() {
  const g = new THREE.Group();
  const mat = glassMat('#d9f6ff', { iridescence: 1, roughness: 0.05, thickness: 1.4 });
  const blob1 = new THREE.Mesh(new THREE.SphereGeometry(0.68, 64, 48), mat);
  blob1.position.set(-0.22, 0.15, 0);
  blob1.scale.set(1.05, 0.9, 0.82);
  const blob2 = new THREE.Mesh(new THREE.SphereGeometry(0.48, 56, 44), mat);
  blob2.position.set(0.42, -0.2, 0.06);
  blob2.scale.set(1.1, 1.25, 0.9);
  const blob3 = new THREE.Mesh(new THREE.SphereGeometry(0.34, 48, 36), mat);
  blob3.position.set(0.35, 0.52, -0.04);
  const torus = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.13, 24, 90), iridescentMat({ metalness: 0.6, roughness: 0.1 }));
  torus.position.set(0, 0.08, 0);
  torus.rotation.set(1.05, 0.35, 0.4);
  g.add(blob1, blob2, blob3, torus);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 20), iridescentMat());
  drop.position.set(-0.72, -0.55, 0.15);
  g.add(drop);
  const glow = glowSprite('#a6ecff', 4.6, 0.36);
  glow.position.z = -0.6;
  g.add(glow);
  return g;
}

function buildGlassPanel() {
  const g = new THREE.Group();
  const panel = new THREE.Mesh(
    new RoundedBoxGeometry(2.3, 1.52, 0.08, 5, 0.08),
    new THREE.MeshPhysicalMaterial({
      color: '#e3f7ff',
      metalness: 0.0,
      roughness: 0.16,
      transmission: 0.9,
      thickness: 0.35,
      ior: 1.4,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      iridescence: 0.9,
      iridescenceIOR: 1.5,
      transparent: true,
      opacity: 0.92,
      envMapIntensity: 1.8,
    })
  );
  g.add(panel);
  const frameMat = iridescentMat({ metalness: 0.95, roughness: 0.08 });
  const edges = new THREE.EdgesGeometry(new RoundedBoxGeometry(2.34, 1.56, 0.06, 3, 0.1), 20);
  const frame = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: '#bff4ef', transparent: true, opacity: 0.95 }));
  g.add(frame);
  // Corner accents
  for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const corner = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), frameMat);
    corner.position.set(sx * 1.14, sy * 0.75, 0);
    g.add(corner);
  }
  // inner frosted reflection bars
  const sheen = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.35), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending }));
  sheen.position.set(-0.55, 0, 0.05);
  sheen.rotation.z = -0.55;
  g.add(sheen);
  const glow = glowSprite('#8fe6ff', 4.8, 0.26);
  glow.position.z = -0.5;
  g.add(glow);
  g.rotation.set(0.08, -0.3, 0.06);
  return g;
}

function buildEnergyRing() {
  const g = new THREE.Group();
  const rnd = mulberry32(303);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.07, 24, 160), iridescentMat({ metalness: 0.95, roughness: 0.08 }));
  g.add(ring);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.16, 20, 140), emissiveMat('#2bd7c6', 1.8));
  (halo.material as THREE.MeshStandardMaterial).transparent = true;
  (halo.material as THREE.MeshStandardMaterial).opacity = 0.32;
  g.add(halo);
  const halo2 = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.022, 12, 130), emissiveMat('#c7b4ff', 2.6));
  g.add(halo2);
  for (let i = 0; i < 40; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 1.2 + (rnd() - 0.5) * 0.24;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.018 + rnd() * 0.04, 10, 8), emissiveMat(i % 3 ? '#7ee3d7' : '#ffe0b0', 2.6));
    p.position.set(Math.cos(a) * r, Math.sin(a) * r, (rnd() - 0.5) * 0.16);
    g.add(p);
  }
  const glow = glowSprite('#43dccd', 5.2, 0.36);
  g.add(glow);
  g.rotation.set(0.92, 0.12, -0.28);
  g.scale.set(1, 1, 1);
  return g;
}

function buildSculpture() {
  const g = new THREE.Group();
  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.78, 0.24, 220, 36, 2, 3),
    new THREE.MeshPhysicalMaterial({
      color: '#f7f2ea',
      metalness: 0.32,
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      iridescence: 0.85,
      iridescenceIOR: 1.55,
      envMapIntensity: 2.2,
    })
  );
  g.add(knot);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.03, 14, 120), iridescentMat({ metalness: 0.9, roughness: 0.1 }));
  ring.rotation.set(1.1, 0.2, 0.4);
  g.add(ring);
  const glow = glowSprite('#ffe4c4', 4.8, 0.28);
  glow.position.z = -0.8;
  g.add(glow);
  g.rotation.set(0.25, -0.35, 0.08);
  return g;
}

function heartShape(scale: number) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5 * scale);
  s.bezierCurveTo(-0.85 * scale, 0.02 * scale, -0.55 * scale, 0.72 * scale, 0, 0.3 * scale);
  s.bezierCurveTo(0.55 * scale, 0.72 * scale, 0.85 * scale, 0.02 * scale, 0, -0.5 * scale);
  return s;
}

function buildHeartGlass() {
  const g = new THREE.Group();
  const geo = new THREE.ExtrudeGeometry(heartShape(1.5), {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.16,
    bevelSegments: 6,
    curveSegments: 48,
  });
  geo.center();
  const heart = new THREE.Mesh(geo, glassMat('#ffc6dd', { iridescence: 1, roughness: 0.06, thickness: 1.4, transmission: 0.78, envMapIntensity: 1.6 }));
  heart.rotation.z = Math.PI;
  g.add(heart);
  const inner = new THREE.Mesh(
    new THREE.ExtrudeGeometry(heartShape(0.86), { depth: 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4 }),
    emissiveMat('#ff6fae', 1.0)
  );
  inner.geometry.center();
  inner.rotation.z = Math.PI;
  inner.position.z = 0.05;
  g.add(inner);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.035, 14, 120), emissiveMat('#ffd7b0', 2.2));
  halo.rotation.set(0.9, 0.2, 0.3);
  g.add(halo);
  const glow = glowSprite('#ff9fc9', 5.2, 0.5);
  glow.position.z = -0.5;
  g.add(glow);
  const glow2 = glowSprite('#ffe1c2', 3.6, 0.38);
  glow2.position.set(0.3, 0.4, -0.4);
  g.add(glow2);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.03 + (i % 3) * 0.015, 10, 8), emissiveMat(i % 2 ? '#ffd7b0' : '#9ff0e6', 2.4));
    bead.position.set(Math.cos(a) * (1.25 + (i % 3) * 0.12), Math.sin(a) * 1.15, (i % 2 ? 0.1 : -0.1));
    g.add(bead);
  }
  return g;
}

function buildOrganicShape() {
  const g = new THREE.Group();
  const mat = glassMat('#e6e1ff', { iridescence: 1, roughness: 0.07, thickness: 1.2, transmission: 0.9 });
  const a = new THREE.Mesh(new THREE.SphereGeometry(0.66, 64, 48), mat);
  a.scale.set(1.25, 0.92, 0.78);
  a.position.set(-0.18, 0.08, 0);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.46, 56, 44), mat);
  b.scale.set(0.95, 1.35, 0.8);
  b.position.set(0.38, 0.25, 0.05);
  b.rotation.z = -0.5;
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.32, 48, 36), mat);
  c.position.set(0.2, -0.45, 0.02);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.1, 20, 90), iridescentMat());
  loop.position.set(-0.05, -0.05, 0);
  loop.rotation.set(0.7, 0.4, 0.3);
  g.add(a, b, c, loop);
  const glow = glowSprite('#cbbcff', 4.4, 0.34);
  glow.position.z = -0.6;
  g.add(glow);
  return g;
}

function buildPlatform() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.35, 0.16, 96, 1), iridescentMat({ metalness: 0.55, roughness: 0.2, color: '#dfe8ff' }));
  base.position.y = -0.08;
  g.add(base);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.1, 0.06, 96, 1), glassMat('#cfefff', { transmission: 0.6, roughness: 0.1, thickness: 0.4 }));
  top.position.y = 0.02;
  g.add(top);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.05, 16, 140), emissiveMat('#67e6d8', 2.6));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.03;
  g.add(rim);
  const rim2 = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.022, 12, 120), emissiveMat('#c7b4ff', 2.0));
  rim2.rotation.x = Math.PI / 2;
  rim2.position.y = 0.06;
  g.add(rim2);
  // floating ring lights above the platform edge
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(2.55 + i * 0.22, 0.012, 10, 120), emissiveMat(i % 2 ? '#c7b4ff' : '#7ee3d7', 1.9));
    r.rotation.x = Math.PI / 2 + 0.06 * i;
    r.position.y = 0.25 + i * 0.14;
    g.add(r);
  }
  const glow = glowSprite('#5fe6d8', 7.2, 0.3);
  glow.position.y = 0.1;
  glow.scale.set(8, 2.4, 1);
  g.add(glow);
  return g;
}

function buildBalloons() {
  const g = new THREE.Group();
  const rnd = mulberry32(909);
  const cols = ['#7ee3d7', '#cbb6ff', '#ffb6cf', '#ffd8a3', '#ffe9c9', '#a5d8ff', '#f7b0d8'];
  const spots: Array<[number, number, number]> = [
    [-1.15, 0.5, 0.1],
    [-0.55, 1.05, 0.25],
    [0.1, 1.32, 0.0],
    [0.72, 1.0, 0.2],
    [1.25, 0.45, 0.05],
    [-0.35, 0.42, -0.15],
    [0.45, 0.5, -0.1],
  ];
  spots.forEach(([bx, by, bz], i) => {
    const color = cols[i % cols.length];
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 44, 32),
      new THREE.MeshPhysicalMaterial({ color, roughness: 0.14, metalness: 0.08, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.6 })
    );
    ball.scale.set(0.94, 1.2, 0.94);
    ball.position.set(bx, by, bz);
    g.add(ball);
    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.09, 12), new THREE.MeshStandardMaterial({ color, roughness: 0.4 }));
    knot.position.set(bx, by - 0.45, bz);
    g.add(knot);
    // string
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(bx, by - 0.47, bz),
      new THREE.Vector3(bx * 0.55 + (rnd() - 0.5) * 0.2, by * 0.15, bz + 0.1),
      new THREE.Vector3((rnd() - 0.5) * 0.24, -1.75, 0.06),
    ]);
    const string = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, 0.009, 6, false),
      new THREE.MeshStandardMaterial({ color: '#efe9e1', roughness: 0.85 })
    );
    g.add(string);
    // highlight
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 }));
    shine.position.set(bx - 0.13, by + 0.2, bz + 0.28);
    shine.scale.set(0.7, 1.3, 0.5);
    g.add(shine);
  });
  const glow = glowSprite('#ffd9ee', 5.2, 0.24);
  glow.position.set(0, 0.4, -0.6);
  g.add(glow);
  return g;
}

export function createProp(name: PropName): THREE.Group {
  switch (name) {
    case 'portal-vortex':
      return buildPortal('vortex');
    case 'portal-ring':
      return buildPortal('ring');
    case 'orb-single':
      return buildOrbCluster('single');
    case 'orb-duo':
      return buildOrbCluster('duo');
    case 'iridescent-sphere':
      return buildIridescentSphere();
    case 'liquid-glass':
      return buildLiquidGlass();
    case 'glass-panel':
      return buildGlassPanel();
    case 'energy-ring':
      return buildEnergyRing();
    case 'sculpture':
      return buildSculpture();
    case 'heart-glass':
      return buildHeartGlass();
    case 'crystal-cluster':
      return buildCrystalCluster();
    case 'organic-shape':
      return buildOrganicShape();
    case 'platform':
      return buildPlatform();
    case 'balloons':
      return buildBalloons();
  }
}

