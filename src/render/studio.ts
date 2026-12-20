import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { glassMat, iridescentMat, glowSprite } from './props';

export type StudioTheme = 'cool' | 'warm' | 'party' | 'gold' | 'rose';

export function setupStudio(scene: THREE.Scene, theme: StudioTheme = 'cool') {
  const themes: Record<StudioTheme, { hemiSky: string; hemiGround: string; key: string; fill: string; rimA: string; rimB: string; keyI: number; fillI: number; rimI: number }> = {
    cool: { hemiSky: '#e6f7ff', hemiGround: '#463766', key: '#fff5e8', fill: '#8fe9ff', rimA: '#ffb0ea', rimB: '#7ee3d7', keyI: 1.85, fillI: 0.7, rimI: 1.5 },
    warm: { hemiSky: '#fff0dd', hemiGround: '#6a3d4f', key: '#ffe2bf', fill: '#ffb48f', rimA: '#ffd08a', rimB: '#ff9ec4', keyI: 2.0, fillI: 0.75, rimI: 1.6 },
    party: { hemiSky: '#fff3f8', hemiGround: '#5b3c6b', key: '#fff0e6', fill: '#ffb6d9', rimA: '#ffd28f', rimB: '#7ee3d7', keyI: 1.95, fillI: 0.75, rimI: 1.55 },
    gold: { hemiSky: '#fff6e6', hemiGround: '#6f4a4a', key: '#ffe4b8', fill: '#ffe0a8', rimA: '#ffcf7e', rimB: '#8fe9dc', keyI: 2.05, fillI: 0.75, rimI: 1.7 },
    rose: { hemiSky: '#fff0f4', hemiGround: '#5a3558', key: '#ffe6e0', fill: '#ffb0c8', rimA: '#ffa8ce', rimB: '#b8a4ff', keyI: 1.95, fillI: 0.78, rimI: 1.6 },
  };
  const t = themes[theme];
  scene.add(new THREE.HemisphereLight(t.hemiSky, t.hemiGround, 0.6));
  const key = new THREE.DirectionalLight(t.key, t.keyI);
  key.position.set(3.5, 6.5, 7.5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(t.fill, t.fillI);
  fill.position.set(-5.5, 2.6, 4.5);
  scene.add(fill);
  const rimA = new THREE.DirectionalLight(t.rimA, t.rimI);
  rimA.position.set(-2.8, 4.8, -6.5);
  scene.add(rimA);
  const rimB = new THREE.DirectionalLight(t.rimB, t.rimI * 0.7);
  rimB.position.set(4.5, 1.8, -4.5);
  scene.add(rimB);
  const front = new THREE.DirectionalLight('#ffffff', 0.28);
  front.position.set(0, 2.2, 9);
  scene.add(front);
}

export function makeCamera(
  width: number,
  height: number,
  pos: [number, number, number],
  target: [number, number, number],
  fov = 28
) {
  const cam = new THREE.PerspectiveCamera(fov, width / height, 0.1, 140);
  cam.position.set(...pos);
  cam.lookAt(...target);
  return cam;
}

let heartTexCache: THREE.CanvasTexture | null = null;
let starTexCache: THREE.CanvasTexture | null = null;

function heartSpriteTexture() {
  if (heartTexCache) return heartTexCache;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.translate(128, 122);
  const s = 132;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.34);
  ctx.bezierCurveTo(-s * 0.78, -s * 0.18, -s * 0.36, -s * 0.76, 0, -s * 0.3);
  ctx.bezierCurveTo(s * 0.36, -s * 0.76, s * 0.78, -s * 0.18, 0, s * 0.34);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -s * 0.6, 0, s * 0.4);
  g.addColorStop(0, '#fff0f6');
  g.addColorStop(0.35, '#ff8fbe');
  g.addColorStop(1, '#ff4f8f');
  ctx.shadowColor = 'rgba(255,120,170,0.95)';
  ctx.shadowBlur = 34;
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 12;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.ellipse(-38, -36, 20, 12, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.fill();
  heartTexCache = new THREE.CanvasTexture(c);
  heartTexCache.colorSpace = THREE.SRGBColorSpace;
  return heartTexCache;
}

function starSpriteTexture() {
  if (starTexCache) return starTexCache;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.translate(128, 128);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 120);
  glow.addColorStop(0, 'rgba(255,255,255,0.95)');
  glow.addColorStop(0.25, 'rgba(190,244,255,0.5)');
  glow.addColorStop(1, 'rgba(160,220,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-128, -128, 256, 256);
  const r = 104;
  const inner = 14;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : inner;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.shadowColor = 'rgba(140,232,255,1)';
  ctx.shadowBlur = 26;
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  starTexCache = new THREE.CanvasTexture(c);
  starTexCache.colorSpace = THREE.SRGBColorSpace;
  return starTexCache;
}

export function addHeartSprite(root: THREE.Object3D, x: number, y: number, z: number, size: number, rot = 0, opacity = 0.96) {
  const mat = new THREE.SpriteMaterial({ map: heartSpriteTexture(), transparent: true, depthWrite: false, rotation: rot, opacity });
  const s = new THREE.Sprite(mat);
  s.position.set(x, y, z);
  s.scale.set(size, size, 1);
  s.renderOrder = 5;
  root.add(s);
  return s;
}

export function addStarSprite(root: THREE.Object3D, x: number, y: number, z: number, size: number, color = '#ffffff', rot = 0, opacity = 0.95) {
  const mat = new THREE.SpriteMaterial({ map: starSpriteTexture(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity, rotation: rot });
  const s = new THREE.Sprite(mat);
  s.position.set(x, y, z);
  s.scale.set(size, size, 1);
  s.renderOrder = 5;
  root.add(s);
  return s;
}

export function buildSeat() {
  const g = new THREE.Group();
  const cushion = new THREE.Mesh(
    new RoundedBoxGeometry(1.72, 0.34, 1.12, 5, 0.14),
    new THREE.MeshPhysicalMaterial({ color: '#f4eefc', roughness: 0.34, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.12, iridescence: 0.7, envMapIntensity: 1.5 })
  );
  cushion.position.set(0, 0.46, 0.16);
  g.add(cushion);
  const base = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.28, 0.95, 4, 0.1), glassMat('#cfefff', { transmission: 0.8, roughness: 0.08, thickness: 0.7 }));
  base.position.set(0, 0.16, 0.12);
  g.add(base);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.03, 12, 80), iridescentMat({ metalness: 0.9 }));
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(1, 1.18, 1);
  rim.position.set(0, 0.64, 0.16);
  g.add(rim);
  const glow = glowSprite('#9fb8ff', 3.4, 0.22);
  glow.position.y = 0.4;
  g.add(glow);
  return g;
}
