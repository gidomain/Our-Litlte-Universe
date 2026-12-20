import * as THREE from 'three';
import { createCharacter, type CharPose, type CharacterRig, type CharVariant, type ExpressionName } from './character';
import { createProp, type PropName } from './props';
import type { Draw2DName } from './draw2d';
import { COUPLE_IDS, buildCoupleScene, type CoupleId } from './couples';
import { setupStudio, makeCamera, addHeartSprite, addStarSprite, buildSeat, type StudioTheme } from './studio';

export { setupStudio, makeCamera, addHeartSprite, addStarSprite, buildSeat, buildCoupleScene };
export type { StudioTheme };

export type FitMode = 'cutout' | 'full' | 'trim';
export type AssetFormat = 'png' | 'jpg';

export interface RenderSpecBase {
  id: string;
  file: string;
  dir: string;
  width: number;
  height: number;
  format: AssetFormat;
  fit: FitMode;
}

export interface PoseSpec extends RenderSpecBase {
  kind: 'pose';
  variant: CharVariant;
  pose: CharPose;
  extras?: Array<'hearts' | 'sparkles' | 'seat' | 'up-stars' | 'star-burst'>;
  theme?: StudioTheme;
}
export interface ExprSpec extends RenderSpecBase {
  kind: 'expr';
  variant: CharVariant;
  expression: ExpressionName;
  extra?: 'hearts' | 'sparkles' | 'stars';
}
export interface PropSpec extends RenderSpecBase {
  kind: 'prop';
  prop: PropName;
  scale?: number;
  yOffset?: number;
  rotation?: [number, number, number];
  theme?: StudioTheme;
  camera?: { pos: [number, number, number]; target: [number, number, number]; fov: number };
}
export interface TwoDSpec extends RenderSpecBase {
  kind: '2d';
  draw: Draw2DName;
}
export interface CoupleSpec extends RenderSpecBase {
  kind: 'couple';
  couple: CoupleId;
}
export type RenderSpec = PoseSpec | ExprSpec | PropSpec | TwoDSpec | CoupleSpec;

/* ------------------------------------------------------------------ */
/*  Character pose specs                                                */
/* ------------------------------------------------------------------ */

const CHAR_W = 900;
const CHAR_H = 1200;
const EXPR_SIZE = 900;

type PoseSeed = { pose: CharPose; name: string; extra?: PoseSpec['extras']; theme?: StudioTheme; facing?: 'left' | 'right' };

const MALE_POSES: PoseSeed[] = [
  { name: 'STANDING', pose: { expression: 'smile', headRotY: -5, torsoRotY: 4, armL: [-4, 0, -8], armR: [-4, 0, 8], legL: [0, -4], legR: [0, 4], headRotZ: 1 } },
  { name: 'STANDING_SIDE', pose: { expression: 'smile', rootRotY: 74, headRotY: -18, headRotZ: 2, torsoRotY: 4, armL: [-8, 0, -5], armR: [-22, 0, 6], elbowR: -34, legL: [2, -2], legR: [-3, 2], rigRotZ: 1.5, x: -0.1 } },
  { name: 'STANDING_BACK', pose: { expression: 'smile', rootRotY: 180, headRotY: 24, headRotZ: -3, armL: [-12, 0, -10], elbowL: -42, armR: [-12, 0, 10], elbowR: -42, legL: [0, -4], legR: [0, 4], rigRotZ: -2 } },
  { name: 'WALKING', pose: { expression: 'happy', rootRotY: -26, torsoRotY: 7, torsoRotZ: 3, headRotY: 16, headRotZ: -3, armL: [-36, 0, -8], elbowL: -26, armR: [34, 0, 8], elbowR: -32, legL: [-30, -2], kneeL: 14, legR: [24, 2], kneeR: 32, rigY: 0.05, rigRotZ: -3, rigRotX: 3, x: -0.12 } },
  { name: 'SITTING', extra: ['seat'], pose: { expression: 'smile', rigY: -0.52, torsoRotX: 4, headRotX: 2, headRotZ: -3, armL: [-26, 0, -12], elbowL: -42, armR: [-26, 0, 12], elbowR: -42, legL: [-86, -7], kneeL: 88, legR: [-80, 7], kneeR: 92, x: 0.04 } },
  { name: 'FLOATING', extra: ['sparkles'], pose: { expression: 'happy', rigY: 0.5, rigRotX: -7, rigRotZ: 5, rootRotY: -12, headRotX: -8, headRotZ: -5, armL: [-12, 0, -60], elbowL: -22, armR: [-14, 0, 64], elbowR: -26, legL: [-22, -8], kneeL: 34, legR: [14, 8], kneeR: 40, x: 0.06 } },
  { name: 'LOOKING_AT_PARTNER', facing: 'right', pose: { expression: 'smile', rootRotY: 54, torsoRotY: 6, headRotY: 20, headRotX: 4, armR: [-60, 0, 30], elbowR: -24, armL: [-8, 0, -10], elbowL: -14, legL: [-8, -3], legR: [8, 4], kneeR: 10, x: -0.32, rigRotZ: 1.5 } },
  { name: 'HOLDING_FLOWERS', extra: ['sparkles'], pose: { expression: 'happy', holdBouquet: true, headRotZ: -5, torsoRotX: 2, legL: [0, -4], legR: [0, 4], rigRotZ: 1 } },
  { name: 'ROMANTIC', extra: ['hearts'], theme: 'rose', pose: { expression: 'smitten', rootRotY: 16, torsoRotZ: -3, torsoRotX: 3, headRotX: 11, headRotZ: 7, armR: [-44, 0, 38], elbowR: -110, armL: [14, 0, -12], elbowL: -24, legL: [-6, -3], legR: [6, 4], kneeR: 8 } },
  { name: 'HAPPY', extra: ['sparkles'], theme: 'party', pose: { expression: 'happy', rigY: 0.08, torsoRotX: -4, headRotX: -5, headRotZ: 4, armL: [-16, 0, -142], elbowL: -18, armR: [-16, 0, 142], elbowR: -18, legL: [-10, -9], kneeL: 20, legR: [12, 9], kneeR: 10, rigRotZ: 2 } },
  { name: 'CUTE', pose: { expression: 'cute', rigY: 0.03, torsoRotZ: -4, torsoRotX: 2, headRotZ: 8, headRotX: 4, armL: [-28, 0, 54], elbowL: -120, armR: [-28, 0, -54], elbowR: -120, legL: [0, 3], legR: [-12, -7], kneeR: 16, rigRotZ: -1.5 } },
  { name: 'SURPRISED', extra: ['star-burst'], theme: 'party', pose: { expression: 'surprised', rigY: 0.14, torsoRotX: -6, headRotX: -8, armL: [-28, 0, -150], elbowL: -12, armR: [-28, 0, 150], elbowR: -12, legL: [-16, -9], kneeL: 30, legR: [10, 9], kneeR: 34, rigRotZ: -2 } },
  { name: 'WAVING', extra: ['sparkles'], pose: { expression: 'happy', rootRotY: -8, torsoRotZ: 3, headRotZ: 6, armR: [-14, 0, 152], elbowR: -16, armL: [-30, 0, -34], elbowL: -78, legL: [-6, -3], legR: [4, 4], rigRotZ: -1 } },
  { name: 'LOOKING_UPWARD', extra: ['up-stars'], pose: { expression: 'smile', rootRotY: 14, torsoRotX: -7, headRotX: -24, headRotZ: -6, armL: [6, 0, -10], elbowL: -10, armR: [6, 0, 10], elbowR: -10, legL: [-4, -3], legR: [4, 3], rigRotZ: 1.5 } },
  { name: 'REACHING_HAND', facing: 'right', extra: ['sparkles'], pose: { expression: 'happy', rootRotY: -18, torsoRotX: -8, torsoRotY: -4, torsoRotZ: -4, headRotY: -8, headRotX: 2, armR: [-86, 0, 14], elbowR: -10, armL: [26, 0, -24], elbowL: -30, legL: [14, -3], legR: [-16, 3], kneeR: 20, rigY: 0.03, rigRotX: 4, x: -0.2 } },
];

const FEMALE_POSES: PoseSeed[] = [
  { name: 'STANDING', pose: { expression: 'smile', armL: [-4, 0, -6], armR: [-24, 0, 18], elbowR: -74, legL: [-3, -4], legR: [4, 4], headRotY: 6, headRotZ: -4, torsoRotZ: 2 } },
  { name: 'STANDING_SIDE', pose: { expression: 'smile', rootRotY: -68, headRotY: 28, headRotZ: 3, torsoRotY: 8, armL: [-10, 0, -6], armR: [-22, 0, 10], elbowR: -30, legL: [-4, -2], legR: [5, 2], kneeR: 8, rigRotZ: -1.5, x: 0.12 } },
  { name: 'STANDING_BACK', pose: { expression: 'smile', rootRotY: 180, headRotY: -26, headRotZ: 2, armL: [-8, 0, -28], elbowL: -46, armR: [-12, 0, 10], elbowR: -20, legL: [0, -3], legR: [8, 4], kneeR: 12, rigRotZ: 2 } },
  { name: 'WALKING', pose: { expression: 'happy', rootRotY: 28, torsoRotY: -6, torsoRotZ: -3, headRotY: -18, headRotZ: -4, armL: [30, 0, -10], elbowL: -30, armR: [-34, 0, 10], elbowR: -24, legL: [26, -2], kneeL: 28, legR: [-28, 2], kneeR: 12, rigY: 0.05, rigRotZ: 3, rigRotX: 2, x: 0.12 } },
  { name: 'SITTING', extra: ['seat'], pose: { expression: 'cute', rigY: -0.52, torsoRotX: 3, headRotX: 3, headRotZ: 6, armL: [-32, 0, 26], elbowL: -78, armR: [-32, 0, -26], elbowR: -78, legL: [-88, 3], kneeL: 84, legR: [-84, -3], kneeR: 88, x: -0.04 } },
  { name: 'FLOATING', extra: ['sparkles'], pose: { expression: 'happy', rigY: 0.55, rigRotX: -6, rigRotZ: -7, rootRotY: 10, headRotX: -9, headRotZ: 6, armL: [-10, 0, -98], elbowL: -20, armR: [-10, 0, 94], elbowR: -24, legL: [18, -6], kneeL: 46, legR: [-24, 6], kneeR: 22, x: -0.05 } },
  { name: 'LOOKING_AT_PARTNER', facing: 'left', pose: { expression: 'smile', rootRotY: -34, torsoRotY: -4, headRotY: -14, headRotZ: -5, armL: [-48, 0, -32], elbowL: -104, armR: [10, 0, 14], elbowR: -28, legL: [-8, -3], kneeL: 10, legR: [5, 4], x: 0.3, rigRotZ: -1.5 } },
  { name: 'HOLDING_FLOWERS', extra: ['sparkles'], pose: { expression: 'cute', holdBouquet: true, rootRotY: 10, torsoRotZ: 3, headRotZ: 6, headRotX: 5, legL: [-4, -3], kneeL: 10, legR: [5, 4] } },
  { name: 'ROMANTIC', extra: ['hearts'], theme: 'rose', pose: { expression: 'smitten', rootRotY: -14, torsoRotX: 2, torsoRotZ: 4, headRotX: 9, headRotZ: -9, armL: [-40, 0, -36], elbowL: -112, armR: [-28, 0, 30], elbowR: -96, legL: [6, -3], legR: [-6, 4], kneeR: 10, rigRotZ: -2 } },
  { name: 'HAPPY', extra: ['sparkles'], theme: 'party', pose: { expression: 'happy', rigY: 0.1, torsoRotX: -3, headRotX: -4, headRotZ: -5, armL: [-14, 0, -132], elbowL: -26, armR: [-14, 0, 136], elbowR: -30, legL: [14, -7], kneeL: 10, legR: [-18, 7], kneeR: 36, rigRotZ: -2 } },
  { name: 'CUTE', pose: { expression: 'cute', rigY: 0.03, torsoRotZ: 5, headRotZ: -9, headRotX: 5, armL: [-26, 0, -48], elbowL: -114, armR: [-26, 0, 48], elbowR: -114, legL: [0, -2], legR: [-14, 3], kneeR: 20, rigRotZ: 1.5 } },
  { name: 'SURPRISED', extra: ['star-burst'], theme: 'party', pose: { expression: 'surprised', rigY: 0.1, torsoRotX: 4, headRotX: 5, headRotZ: -6, armL: [-60, 0, -20], elbowL: -130, armR: [-60, 0, 20], elbowR: -130, legL: [-8, -5], kneeL: 14, legR: [6, 5], kneeR: 12 } },
  { name: 'WAVING', extra: ['sparkles'], pose: { expression: 'happy', rootRotY: 10, torsoRotZ: -3, headRotZ: -7, armL: [-12, 0, -150], elbowL: -18, armR: [-30, 0, 36], elbowR: -82, legL: [-8, -2], kneeL: 14, legR: [4, 4], rigY: 0.04, rigRotZ: 1.5 } },
  { name: 'LOOKING_UPWARD', extra: ['up-stars'], pose: { expression: 'smile', rootRotY: -12, torsoRotX: -5, headRotX: -23, headRotZ: 7, armL: [-68, 0, 26], elbowL: -120, armR: [-68, 0, -26], elbowR: -120, legL: [0, -3], legR: [-8, 3], kneeR: 12, rigRotZ: -1.5 } },
  { name: 'REACHING_HAND', facing: 'left', extra: ['sparkles'], pose: { expression: 'happy', rootRotY: 26, torsoRotX: -7, torsoRotZ: 5, torsoRotY: 4, headRotY: 8, headRotX: 4, armL: [-88, 0, -16], elbowL: -10, armR: [24, 0, 28], elbowR: -34, legL: [-14, -3], kneeL: 18, legR: [12, 3], rigY: 0.03, rigRotX: 4, x: 0.2 } },
];

const CHAR_SPECS: RenderSpec[] = [
  ...MALE_POSES.map<PoseSpec>((p, i) => ({
    kind: 'pose',
    id: `male-${p.name.toLowerCase().replace(/_/g, '-')}`,
    file: `CHAR_MALE_${p.name}_${String(i + 1).padStart(2, '0')}.png`,
    dir: 'characters/male',
    width: CHAR_W,
    height: CHAR_H,
    format: 'png',
    fit: 'cutout',
    variant: 'male',
    pose: p.pose,
    extras: p.extra,
    theme: p.theme,
  })),
  ...FEMALE_POSES.map<PoseSpec>((p, i) => ({
    kind: 'pose',
    id: `female-${p.name.toLowerCase().replace(/_/g, '-')}`,
    file: `CHAR_FEMALE_${p.name}_${String(i + 1).padStart(2, '0')}.png`,
    dir: 'characters/female',
    width: CHAR_W,
    height: CHAR_H,
    format: 'png',
    fit: 'cutout',
    variant: 'female',
    pose: p.pose,
    extras: p.extra,
    theme: p.theme,
  })),
];

const EXPR_DEFS: Array<{ key: string; expression: ExpressionName; extra?: ExprSpec['extra'] }> = [
  { key: 'HAPPY', expression: 'happy', extra: 'sparkles' },
  { key: 'CUTE', expression: 'cute', extra: 'sparkles' },
  { key: 'SURPRISED', expression: 'surprised', extra: 'stars' },
  { key: 'ROMANTIC', expression: 'smitten', extra: 'hearts' },
];

const EXPR_SPECS: RenderSpec[] = (['male', 'female'] as const).flatMap((variant) =>
  EXPR_DEFS.map<ExprSpec>((d) => ({
    kind: 'expr',
    id: `expr-${variant}-${d.key.toLowerCase()}`,
    file: `EXPR_${variant.toUpperCase()}_${d.key}_01.png`,
    dir: 'characters/expressions',
    width: EXPR_SIZE,
    height: EXPR_SIZE,
    format: 'png',
    fit: 'cutout',
    variant,
    expression: d.expression,
    extra: d.extra,
  }))
);

/* ------------------------------------------------------------------ */
/*  Prop specs                                                          */
/* ------------------------------------------------------------------ */

const PROP_CAM: Partial<Record<PropName, { pos: [number, number, number]; target: [number, number, number]; fov: number }>> = {
  platform: { pos: [0, 5.2, 6.4], target: [0, 0, 0], fov: 30 },
  'energy-ring': { pos: [0, 0.2, 8.0], target: [0, 0.02, 0], fov: 28 },
  balloons: { pos: [0, 0.25, 8.2], target: [0, 0.05, 0], fov: 28 },
  'orb-duo': { pos: [0, 0.15, 7.2], target: [0, 0.05, 0], fov: 28 },
  'orb-single': { pos: [0, 0, 6.6], target: [0, 0, 0], fov: 28 },
};

const PROP_SPECS: RenderSpec[] = (
  [
    ['orb-single', 'QUANTUM_ORB_01.png', 'quantum/objects', 'cool'],
    ['orb-duo', 'QUANTUM_ORB_02.png', 'quantum/objects', 'cool'],
    ['iridescent-sphere', 'QUANTUM_IRIDESCENT_SPHERE_01.png', 'quantum/objects', 'cool'],
    ['liquid-glass', 'QUANTUM_LIQUID_GLASS_01.png', 'quantum/objects', 'cool'],
    ['glass-panel', 'QUANTUM_GLASS_PANEL_01.png', 'quantum/objects', 'cool'],
    ['energy-ring', 'QUANTUM_ENERGY_RING_01.png', 'quantum/objects', 'cool'],
    ['sculpture', 'QUANTUM_SCULPTURE_01.png', 'quantum/objects', 'warm'],
    ['organic-shape', 'QUANTUM_ORGANIC_SHAPE_01.png', 'quantum/objects', 'cool'],
    ['crystal-cluster', 'QUANTUM_CRYSTAL_02.png', 'quantum/objects', 'cool'],
    ['heart-glass', 'QUANTUM_HEART_02.png', 'quantum/objects', 'rose'],
    ['platform', 'QUANTUM_PLATFORM_01.png', 'quantum/objects', 'cool'],
    ['balloons', 'BIRTHDAY_BALLOONS_01.png', 'birthday', 'party'],
  ] as Array<[PropName, string, string, StudioTheme]>
).map<PropSpec>(([prop, file, dir, theme]) => ({
  kind: 'prop',
  id: `${dir.split('/').pop()}-${file.replace('.png', '').toLowerCase()}`,
  file,
  dir,
  width: 1024,
  height: 1024,
  format: 'png',
  fit: 'cutout',
  prop,
  theme,
  camera: PROP_CAM[prop],
}));

const PORTAL_SPECS: RenderSpec[] = [
  {
    kind: 'prop',
    id: 'portal-02',
    file: 'QUANTUM_PORTAL_02.png',
    dir: 'quantum/portals',
    width: 1024,
    height: 1024,
    format: 'png',
    fit: 'cutout',
    prop: 'portal-ring',
    theme: 'cool',
    camera: { pos: [0, 0.1, 8.2], target: [0, 0, 0], fov: 28 },
  },
  {
    kind: 'prop',
    id: 'portal-03',
    file: 'QUANTUM_PORTAL_03.png',
    dir: 'quantum/portals',
    width: 1024,
    height: 1024,
    format: 'png',
    fit: 'cutout',
    prop: 'portal-vortex',
    theme: 'cool',
    rotation: [0.12, -0.32, 0.1],
    camera: { pos: [0, 0.2, 8.2], target: [0, 0, 0], fov: 28 },
  },
];

/* ------------------------------------------------------------------ */
/*  2D canvas specs                                                     */
/* ------------------------------------------------------------------ */

const TWO_D_SPECS: RenderSpec[] = (
  [
    ['QUANTUM_PARTICLES_01.png', 'quantum/particles', 1600, 900, 'particles-motes'],
    ['QUANTUM_PARTICLES_02.png', 'quantum/particles', 1600, 900, 'particles-bokeh'],
    ['QUANTUM_PARTICLES_03.png', 'quantum/particles', 1600, 900, 'particles-hearts'],
    ['QUANTUM_PARTICLES_04.png', 'quantum/particles', 1600, 900, 'particles-sparkles'],
    ['QUANTUM_STARFIELD_01.png', 'quantum/particles', 1600, 900, 'starfield'],
    ['QUANTUM_LIGHT_TRAIL_01.png', 'quantum/particles', 1600, 900, 'light-trail'],
    ['QUANTUM_COSMIC_ENERGY_01.png', 'quantum/particles', 1600, 900, 'cosmic-energy'],
    ['BIRTHDAY_GLOW_01.png', 'birthday', 1024, 1024, 'birthday-glow'],
    ['BIRTHDAY_CONFETTI_01.png', 'birthday', 1600, 900, 'confetti'],
    ['BIRTHDAY_DECORATIONS_01.png', 'birthday', 1600, 700, 'bunting'],
    ['BIRTHDAY_DECORATIONS_02.png', 'birthday', 1600, 900, 'streamers'],
    ['DECO_VIGNETTE_01.png', 'decorative', 1600, 900, 'vignette'],
    ['DECO_LENS_FLARE_01.png', 'decorative', 1600, 900, 'lens-flare'],
    ['DECO_LIGHT_LEAK_01.png', 'decorative', 1600, 900, 'light-leak'],
    ['DECO_FILM_GRAIN_01.png', 'decorative', 512, 512, 'film-grain'],
    ['DECO_CONSTELLATION_01.png', 'decorative', 1600, 900, 'constellation'],
  ] as Array<[string, string, number, number, Draw2DName]>
).map<TwoDSpec>(([file, dir, width, height, draw]) => ({
  kind: '2d',
  id: `2d-${file.replace('.png', '').toLowerCase()}`,
  file,
  dir,
  width,
  height,
  format: 'png',
  fit: 'full',
  draw,
}));

const COUPLE_SPECS: CoupleSpec[] = COUPLE_IDS.map((id) => ({
  kind: 'couple',
  id: `couple-${id}`,
  file: `COUPLE_${id.toUpperCase().replace(/-/g, '_')}_01.png`,
  dir: 'characters/couple',
  width: 1280,
  height: 1024,
  format: 'png',
  fit: 'cutout',
  couple: id,
}));

const BG_SPECS: TwoDSpec[] = (
  [
    ['BG_01_QUANTUM_AWAKENING.jpg', 'backgrounds', 'bg-quantum-awakening'],
    ['BG_02_QUANTUM_PORTAL.jpg', 'backgrounds', 'bg-quantum-portal'],
    ['BG_03_TWO_SOULS_ONE_UNIVERSE.jpg', 'backgrounds', 'bg-two-souls'],
    ['BG_04_BIRTHDAY_MOMENT.jpg', 'backgrounds', 'bg-birthday-moment'],
    ['BG_05_OUR_LITTLE_GALAXY.jpg', 'backgrounds', 'bg-our-galaxy'],
    ['BG_06_LOVE_THROUGH_DIMENSIONS.jpg', 'backgrounds', 'bg-love-dimensions'],
    ['BG_07_THE_FINAL_LIGHT.jpg', 'backgrounds', 'bg-final-light'],
    ['QUANTUM_ENV_DIMENSIONAL_PORTAL_01.jpg', 'quantum/environments', 'env-portal-01'],
    ['QUANTUM_ENV_DIMENSIONAL_PORTAL_02.jpg', 'quantum/environments', 'env-portal-02'],
    ['QUANTUM_ENV_COSMIC_TUNNEL_01.jpg', 'quantum/environments', 'env-cosmic-tunnel'],
  ] as Array<[string, string, Draw2DName]>
).map<TwoDSpec>(([file, dir, draw]) => ({
  kind: '2d',
  id: `2d-${file.replace(/\.(png|jpg)$/, '').toLowerCase()}`,
  file,
  dir,
  width: 1920,
  height: 1080,
  format: 'jpg',
  fit: 'full',
  draw,
}));

export const ASSET_SPECS: RenderSpec[] = [
  ...CHAR_SPECS,
  ...EXPR_SPECS,
  ...COUPLE_SPECS,
  ...PROP_SPECS,
  ...PORTAL_SPECS,
  ...TWO_D_SPECS,
  ...BG_SPECS,
];

/* ------------------------------------------------------------------ */
/*  Scene builders                                                      */
/* ------------------------------------------------------------------ */

function addPoseExtras(scene: THREE.Object3D, pose: CharPose, extras: PoseSpec['extras'] = []) {
  const px = pose.x ?? 0;
  const top = 1.21 + (pose.rigY ?? 0);
  if (extras.includes('seat')) {
    scene.add(buildSeat());
  }
  if (extras.includes('hearts')) {
    addHeartSprite(scene, px - 1.25, top + 2.25, 0.6, 0.62, 0.25);
    addHeartSprite(scene, px + 1.15, top + 2.82, 0.5, 0.46, -0.22);
    addHeartSprite(scene, px + 0.98, top + 1.75, 0.7, 0.3, 0.3);
    addStarSprite(scene, px - 0.95, top + 1.6, 0.6, 0.42, '#ffd9a8', 0.2);
    addStarSprite(scene, px + 1.4, top + 2.2, 0.4, 0.3, '#bff3ff', 0.2);
  }
  if (extras.includes('sparkles')) {
    addStarSprite(scene, px - 1.45, top + 2.6, 0.5, 0.5, '#bff3ff', 0.1);
    addStarSprite(scene, px + 1.42, top + 3.1, 0.4, 0.42, '#ffe2b0', 0.3);
    addStarSprite(scene, px + 1.5, top + 1.35, 0.6, 0.34, '#e2ccff', -0.2);
    addStarSprite(scene, px - 1.2, top + 1.15, 0.5, 0.28, '#ffffff', 0.4);
    addStarSprite(scene, px - 0.2, top + 3.72, 0.3, 0.34, '#ffe9c9', 0.1);
  }
  if (extras.includes('up-stars')) {
    addStarSprite(scene, px - 1.05, top + 3.5, 0.4, 0.62, '#ffe9c4', 0.1);
    addStarSprite(scene, px + 0.95, top + 3.62, 0.35, 0.46, '#bff4ff', 0.3);
    addStarSprite(scene, px + 0.22, top + 3.78, 0.3, 0.36, '#e8d6ff', -0.1);
    addStarSprite(scene, px - 0.55, top + 3.86, 0.2, 0.26, '#ffffff', 0.2);
  }
  if (extras.includes('star-burst')) {
    const rays: Array<[number, number, number]> = [
      [-1.55, 3.55, 0.52],
      [1.55, 3.62, 0.56],
      [-1.28, 2.75, 0.38],
      [1.32, 2.85, 0.36],
      [0.05, 4.32, 0.5],
      [-0.9, 4.18, 0.34],
      [0.98, 4.2, 0.36],
    ];
    for (const [x, y, s] of rays) addStarSprite(scene, px + x, top + y - 1.21 + 1.21, 0.35, s, '#ffe9b8', 0.15);
  }
}

export function renderSpecScene(spec: RenderSpec, envMap: THREE.Texture): { scene: THREE.Scene; camera: THREE.Camera } {
  const scene = new THREE.Scene();
  scene.environment = envMap;
  scene.environmentIntensity = 0.85;

  if (spec.kind === 'pose') {
    setupStudio(scene, spec.theme ?? 'cool');
    const rig: CharacterRig = createCharacter(spec.variant, spec.pose);
    scene.add(rig.root);
    addPoseExtras(scene, spec.pose, spec.extras);
    const camera = makeCamera(spec.width, spec.height, [0, 2.34, 11.7], [0, 2.34, 0], 28);
    return { scene, camera };
  }

  if (spec.kind === 'expr') {
    const theme: StudioTheme = spec.expression === 'smitten' ? 'rose' : spec.expression === 'happy' ? 'party' : 'cool';
    setupStudio(scene, theme);
    const tilt = spec.expression === 'cute' ? (spec.variant === 'female' ? 7 : -6) : spec.variant === 'female' ? -5 : 5;
    const pose: CharPose = {
      expression: spec.expression,
      headRotZ: tilt,
      headRotX: spec.expression === 'surprised' ? -4 : 3,
      headRotY: spec.variant === 'female' ? -8 : 8,
      torsoRotZ: tilt * 0.3,
      torsoRotY: spec.variant === 'female' ? -5 : 5,
      armL: [-6, 0, -10],
      armR: [-6, 0, 10],
    };
    const rig = createCharacter(spec.variant, pose);
    scene.add(rig.root);
    if (spec.extra === 'hearts') {
      addHeartSprite(scene, 0.78, 3.88, 0.6, 0.46, 0.24);
      addHeartSprite(scene, -0.82, 3.48, 0.5, 0.34, -0.2);
      addStarSprite(scene, 0.92, 3.24, 0.4, 0.3, '#ffd7ae', 0.2);
    } else if (spec.extra === 'stars') {
      addStarSprite(scene, 0.74, 3.86, 0.4, 0.46, '#ffe9b8', 0.2);
      addStarSprite(scene, -0.8, 3.72, 0.4, 0.36, '#bff4ff', -0.2);
      addStarSprite(scene, 0.86, 3.06, 0.4, 0.3, '#e8d6ff', 0.1);
      addStarSprite(scene, -0.86, 3.1, 0.4, 0.26, '#ffffff', 0.3);
    } else if (spec.extra === 'sparkles') {
      addStarSprite(scene, 0.8, 3.82, 0.4, 0.36, '#ffe9b8', 0.2);
      addStarSprite(scene, -0.84, 3.6, 0.4, 0.32, '#bff4ff', -0.2);
    }
    const camera = makeCamera(spec.width, spec.height, [0, 3.32, 4.35], [0, 3.3, 0.05], 26);
    return { scene, camera };
  }

  if (spec.kind === 'prop') {
    setupStudio(scene, spec.theme ?? 'cool');
    const prop = createProp(spec.prop);
    if (spec.scale) prop.scale.multiplyScalar(spec.scale);
    if (spec.yOffset) prop.position.y += spec.yOffset;
    if (spec.rotation) prop.rotation.set(...spec.rotation);
    scene.add(prop);
    const cam = spec.camera ?? { pos: [0, 0.15, 8.5] as [number, number, number], target: [0, 0, 0] as [number, number, number], fov: 28 };
    const camera = makeCamera(spec.width, spec.height, cam.pos, cam.target, cam.fov);
    return { scene, camera };
  }

  if (spec.kind === 'couple') {
    return buildCoupleScene(spec, envMap);
  }

  // 2D specs are rendered outside WebGL by the harness; this branch is unreachable.
  const camera = makeCamera(spec.width, spec.height, [0, 0, 8], [0, 0, 0], 30);
  return { scene, camera };
}


