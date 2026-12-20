import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { CHARACTER_MODELS } from '../content/assets';
import type { CharacterAction, StoryChapter } from '../content/story';

export interface CharacterSystem {
  update: (
    progress: number,
    elapsed: number,
    dt: number,
    activeIndex: number,
    snap?: boolean
  ) => void;
  getStatus: () => {
    juan: 'glb' | 'standee';
    cina: 'glb' | 'standee';
    clipsJuan: string[];
    clipsCina: string[];
  };
  dispose: () => void;
}

interface SlotState {
  mode: 'glb' | 'standee';
  group: THREE.Group;
  standee: THREE.Mesh | null;
  mixer: THREE.AnimationMixer | null;
  actions: Map<string, THREE.AnimationAction>;
  activeClip: string | null;
}

const ACTION_CLIP_MAP: Record<CharacterAction, string[]> = {
  idle: ['idle', 'idle_variation'],
  walk: ['walk', 'walk_forward'],
  wave: ['wave', 'idle'],
  approach: ['approach', 'walk_forward', 'walk'],
  hug: ['hug_hold', 'hug_start', 'idle'],
  celebrate: ['wave', 'idle_variation', 'idle'],
};

function playClip(slot: SlotState, action: CharacterAction) {
  if (!slot.mixer || slot.actions.size === 0) return;
  const candidates = ACTION_CLIP_MAP[action];
  const matched = candidates.find((name) => slot.actions.has(name));
  if (!matched || matched === slot.activeClip) return;

  const next = slot.actions.get(matched)!;
  const prev = slot.activeClip ? slot.actions.get(slot.activeClip) : null;
  next.reset().fadeIn(0.35).play();
  if (prev) prev.fadeOut(0.35);
  slot.activeClip = matched;
}

/**
 * Renders Juan & Cina directly as frameless transparent 2.5D character sprites
 * inside the 3D scene (no photo frames, borders, cards, or rectangular boxes).
 * Couple showcase avatars beside each station are also rendered frameless.
 * Automatic GLB loader stays ready when hasGlb is switched to true.
 */
export function buildCharacters(
  scene: THREE.Scene,
  chapters: StoryChapter[]
): CharacterSystem {
  const pairRoot = new THREE.Group();
  scene.add(pairRoot);

  // Soft ground contact shadow discs directly beneath Juan & Cina
  const shadowGeo = new THREE.CircleGeometry(1.05, 32);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const grad = sCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(20, 16, 28, 0.42)');
  grad.addColorStop(0.6, 'rgba(20, 16, 28, 0.16)');
  grad.addColorStop(1, 'rgba(20, 16, 28, 0.0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  });
  // Top surface height of the curved floating island cap where Juan & Cina stand (r ≈ 1.5 m)
  const GROUND_Y = 0.44;
  const shadowL = new THREE.Mesh(shadowGeo, shadowMat);
  const shadowR = new THREE.Mesh(shadowGeo, shadowMat);
  shadowL.position.set(-1.4, 0.02, 0);
  shadowR.position.set(1.4, 0.02, 0);
  pairRoot.add(shadowL, shadowR);

  const texLoader = new THREE.TextureLoader();
  const standeeHeight = 3.85;
  const standeeGeo = new THREE.PlaneGeometry(standeeHeight * 0.75, standeeHeight);
  standeeGeo.translate(0, standeeHeight / 2, 0);
  const disposables: Array<{ dispose: () => void }> = [
    shadowGeo,
    shadowTex,
    shadowMat,
    standeeGeo,
  ];

  const createStandeeSlot = (url: string, startX: number): SlotState => {
    const group = new THREE.Group();
    group.position.set(startX, 0, 0);

    const tex = texLoader.load(url, (loaded) => {
      const img = loaded.image as { width?: number; height?: number } | undefined;
      if (!img?.width || !img?.height || !mesh.parent) return;
      const aspect = img.width / img.height;
      mesh.scale.set(aspect / 0.75, 1, 1);
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.02,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(standeeGeo, mat);
    group.add(mesh);

    // Subtle radial rim-light halo behind character so 2.5D cutout blends warmly into the 3D scene
    const haloCanvas = document.createElement('canvas');
    haloCanvas.width = 128;
    haloCanvas.height = 128;
    const hCtx = haloCanvas.getContext('2d')!;
    const hGrad = hCtx.createRadialGradient(64, 58, 6, 64, 58, 60);
    hGrad.addColorStop(0, 'rgba(130, 240, 232, 0.28)');
    hGrad.addColorStop(0.55, 'rgba(255, 224, 238, 0.12)');
    hGrad.addColorStop(1, 'rgba(255, 224, 238, 0)');
    hCtx.fillStyle = hGrad;
    hCtx.fillRect(0, 0, 128, 128);
    const haloTex = new THREE.CanvasTexture(haloCanvas);
    const haloMat = new THREE.SpriteMaterial({
      map: haloTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.position.set(0, standeeHeight * 0.54, -0.18);
    halo.scale.set(3.8, 4.4, 1);
    group.add(halo);

    pairRoot.add(group);
    disposables.push(tex, mat, haloTex, haloMat);

    return {
      mode: 'standee',
      group,
      standee: mesh,
      mixer: null,
      actions: new Map(),
      activeClip: null,
    };
  };

  // Juan on the left, Cina on the right
  const juan = createStandeeSlot(CHARACTER_MODELS.juan.standee, -1.55);
  const cina = createStandeeSlot(CHARACTER_MODELS.cina.standee, 1.55);

  // Optional future GLB loader (skipped while hasGlb === false)
  const gltfLoader = new GLTFLoader();
  let disposed = false;

  const tryLoadGlb = (slot: SlotState, url: string, hasGlb: boolean) => {
    if (!hasGlb) return;
    fetch(url, { method: 'HEAD' })
      .then((res) => {
        if (!res.ok || disposed) return;
        const ct = res.headers.get('content-type') ?? '';
        if (ct.includes('text/html')) return;
        gltfLoader.load(
          url,
          (gltf) => {
            if (disposed) return;
            if (slot.standee) {
              slot.group.remove(slot.standee);
              slot.standee = null;
            }
            const model = gltf.scene;
            slot.group.add(model);
            slot.mode = 'glb';
            if (gltf.animations.length > 0) {
              const mixer = new THREE.AnimationMixer(model);
              gltf.animations.forEach((clip) => {
                slot.actions.set(clip.name.toLowerCase(), mixer.clipAction(clip));
              });
              slot.mixer = mixer;
              playClip(slot, chapters[0]?.action ?? 'idle');
            }
          },
          undefined,
          () => {
            // Keep 2.5D standee on load failure
          }
        );
      })
      .catch(() => {});
  };

  tryLoadGlb(juan, CHARACTER_MODELS.juan.glb, CHARACTER_MODELS.juan.hasGlb);
  tryLoadGlb(cina, CHARACTER_MODELS.cina.glb, CHARACTER_MODELS.cina.hasGlb);

  // Frameless 2.5D transparent Roblox couple + solo male/female accents flanking each chapter
  // placed cleanly outside the main character path (NO photo frame, border, or rectangular box).
  const coupleAccents: Array<{ sprite: THREE.Sprite; baseY: number; phase: number; chapterIdx: number; amp: number }> = [];
  const addAccentSprite = (
    url: string,
    x: number,
    y: number,
    z: number,
    height: number,
    opacity: number,
    phase: number,
    chapterIdx: number,
    amp = 0.1
  ) => {
    const tex = texLoader.load(url, (loaded) => {
      const img = loaded.image as { width?: number; height?: number } | undefined;
      if (!img?.width || !img?.height) return;
      const aspect = img.width / img.height;
      sprite.scale.set(height * aspect, height, 1);
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      opacity,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(x, y, z);
    sprite.scale.set(height * 0.78, height, 1);
    disposables.push(tex, mat);
    scene.add(sprite);
    coupleAccents.push({ sprite, baseY: y, phase, chapterIdx, amp });
  };

  chapters.forEach((ch, idx) => {
    const side = idx % 2 === 0 ? -1 : 1;
    // Couple accent flanking the station
    addAccentSprite(
      ch.couplePortrait,
      ch.station[0] + side * 4.25,
      1.65,
      ch.station[2] - 2.3,
      2.45,
      0.94,
      idx * 1.1,
      idx,
      0.1
    );
    // Solo male & female avatars scattered further out off the main path
    const jitterM = ((idx * 37) % 10) / 10;
    const jitterF = ((idx * 53) % 10) / 10;
    if (ch.soloLeft) {
      addAccentSprite(
        ch.soloLeft,
        ch.station[0] - (5.8 + jitterM * 2.2),
        1.8 + jitterM * 1.1,
        ch.station[2] - (3.6 + jitterM * 2.4),
        2.15,
        0.88,
        idx * 1.7 + 0.5,
        idx,
        0.14
      );
    }
    if (ch.soloRight) {
      addAccentSprite(
        ch.soloRight,
        ch.station[0] + (5.8 + jitterF * 2.2),
        1.7 + jitterF * 1.2,
        ch.station[2] - (3.4 + jitterF * 2.5),
        2.15,
        0.88,
        idx * 2.1 + 1.2,
        idx,
        0.14
      );
    }
  });

  const curPos = new THREE.Vector3(
    chapters[0].station[0],
    chapters[0].station[1] + GROUND_Y,
    chapters[0].station[2]
  );
  const targetPos = new THREE.Vector3();

  const update = (progress: number, elapsed: number, dt: number, activeIndex: number, snap = false) => {
    const fIdx = THREE.MathUtils.clamp(progress * (chapters.length - 1), 0, chapters.length - 1);
    const i0 = Math.floor(fIdx);
    const i1 = Math.min(chapters.length - 1, i0 + 1);
    const alpha = fIdx - i0;

    targetPos.set(
      THREE.MathUtils.lerp(chapters[i0].station[0], chapters[i1].station[0], alpha),
      THREE.MathUtils.lerp(chapters[i0].station[1], chapters[i1].station[1], alpha) + GROUND_Y,
      THREE.MathUtils.lerp(chapters[i0].station[2], chapters[i1].station[2], alpha)
    );
    if (snap) {
      curPos.copy(targetPos);
    } else {
      const damp = 1 - Math.exp(-Math.min(0.05, dt) * 6.5);
      curPos.lerp(targetPos, damp);
    }
    pairRoot.position.copy(curPos);

    const active = chapters[activeIndex];
    const action = active.action;

    // Gentle floating motion for frameless flanking couple avatars
    for (let i = 0; i < coupleAccents.length; i++) {
      const a = coupleAccents[i];
      a.sprite.visible = Math.abs(a.chapterIdx - activeIndex) <= 1;
      if (a.sprite.visible) {
        a.sprite.position.y = a.baseY + Math.sin(elapsed * 1.05 + a.phase) * a.amp;
      }
    }

    if (juan.mode === 'glb') {
      playClip(juan, action);
      juan.mixer?.update(dt);
    }
    if (cina.mode === 'glb') {
      playClip(cina, action);
      cina.mixer?.update(dt);
    }

    // Refined transform-based 2.5D motion (no fake bone animation claims)
    const isNarrow = window.innerWidth / Math.max(1, window.innerHeight) < 0.85;
    const breathA = Math.sin(elapsed * 1.9);
    const breathB = Math.sin(elapsed * 1.9 + 0.85);
    let spacing = isNarrow ? 1.08 : 1.52;
    let tilt = 0;
    let liftA = (0.5 + 0.5 * breathA) * 0.06;
    let liftB = (0.5 + 0.5 * breathB) * 0.06;
    let rotY = 0.09;

    if (action === 'approach') {
      const pull = 0.5 + 0.5 * Math.sin(elapsed * 1.0);
      spacing = THREE.MathUtils.lerp(isNarrow ? 1.2 : 1.72, isNarrow ? 0.86 : 1.08, pull);
      tilt = 0.03 * pull;
    } else if (action === 'hug') {
      // Artistic 2D staging closer together (requires dedicated pose art for true embrace)
      spacing = isNarrow ? 0.8 : 0.98;
      tilt = 0.045;
    } else if (action === 'walk') {
      spacing = isNarrow ? 1.04 : 1.42;
      liftA = Math.abs(Math.sin(elapsed * 3.8)) * 0.08;
      liftB = Math.abs(Math.cos(elapsed * 3.8)) * 0.08;
      tilt = Math.sin(elapsed * 3.8) * 0.02;
    } else if (action === 'celebrate') {
      spacing = isNarrow ? 1.02 : 1.38;
      liftA = Math.abs(Math.sin(elapsed * 4.2)) * 0.16;
      liftB = Math.abs(Math.sin(elapsed * 4.2 + 0.7)) * 0.18;
      tilt = Math.sin(elapsed * 2.6) * 0.025;
    } else if (action === 'wave') {
      tilt = Math.sin(elapsed * 1.5) * 0.018;
      rotY = 0.11;
    }

    const scaleBreathA = 1 + breathA * 0.012;
    const scaleBreathB = 1 + breathB * 0.012;

    juan.group.position.set(-spacing, liftA, 0.04);
    cina.group.position.set(spacing, liftB, -0.04);
    juan.group.rotation.set(0, rotY, -tilt);
    cina.group.rotation.set(0, -rotY, tilt);
    juan.group.scale.setScalar(scaleBreathA);
    cina.group.scale.setScalar(scaleBreathB);

    shadowL.position.set(-spacing, 0.02, 0.04);
    shadowR.position.set(spacing, 0.02, -0.04);
  };

  const getStatus = () => ({
    juan: juan.mode,
    cina: cina.mode,
    clipsJuan: [...juan.actions.keys()],
    clipsCina: [...cina.actions.keys()],
  });

  const dispose = () => {
    disposed = true;
    juan.mixer?.stopAllAction();
    cina.mixer?.stopAllAction();
    disposables.forEach((d) => d.dispose());
    coupleAccents.forEach((a) => scene.remove(a.sprite));
    scene.remove(pairRoot);
  };

  return { update, getStatus, dispose };
}
