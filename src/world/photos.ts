import * as THREE from 'three';
import type { AssetRef } from '../content/assets';
import type { StoryChapter } from '../content/story';

export interface PhotosRig {
  update: (elapsed: number, activeIndex: number) => void;
  dispose: () => void;
}

/** Renders a sweet handwritten caption strip beneath each polaroid memory frame. */
function createCaptionTexture(text: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fffaf5';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = '#6c495b';
  ctx.font = '600 42px "Caveat", "Georgia", cursive';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2 + 2, c.width - 28);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildPhotos(
  scene: THREE.Scene,
  chapters: StoryChapter[],
  photos: AssetRef[]
): PhotosRig {
  const loader = new THREE.TextureLoader();
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const frameMat = new THREE.MeshStandardMaterial({
    color: '#fffaf5',
    roughness: 0.42,
    metalness: 0.06,
  });
  const baseBoxGeo = new THREE.BoxGeometry(1, 1, 0.08);
  const basePicGeo = new THREE.PlaneGeometry(1, 1);
  const baseCapGeo = new THREE.PlaneGeometry(1, 1);
  disposables.push(frameMat, baseBoxGeo, basePicGeo, baseCapGeo);

  const items: Array<{
    mesh: THREE.Group;
    station: [number, number, number];
    side: number;
    slotInChapter: number;
    phase: number;
    chapterIdx: number;
  }> = [];

  const chapterCounts = new Array<number>(chapters.length).fill(0);

  photos.forEach((photo, idx) => {
    const chapterIdx = Math.floor((idx * chapters.length) / Math.max(1, photos.length));
    const slotInChapter = chapterCounts[chapterIdx]++;
    const ch = chapters[chapterIdx];
    const side = slotInChapter % 2 === 0 ? -1 : 1;

    const frame = new THREE.Group();
    const border = new THREE.Mesh(baseBoxGeo, frameMat);
    const picMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const pic = new THREE.Mesh(basePicGeo, picMat);

    const capTex = createCaptionTexture(photo.label);
    const capMat = new THREE.MeshBasicMaterial({ map: capTex });
    const cap = new THREE.Mesh(baseCapGeo, capMat);
    frame.add(border, pic, cap);

    // Polaroid proportions: extra bottom margin for the cute handwritten caption
    const setAspect = (w: number, h: number) => {
      const ratio = w / Math.max(1, h);
      const maxDim = 2.1;
      const pw = ratio >= 1 ? maxDim : maxDim * ratio;
      const ph = ratio >= 1 ? maxDim / ratio : maxDim;
      const capH = 0.42;
      const pad = 0.12;
      const totalH = ph + pad * 2 + capH;

      pic.scale.set(pw, ph, 1);
      pic.position.set(0, capH * 0.5, 0.045);

      cap.scale.set(pw, capH, 1);
      cap.position.set(0, -ph * 0.5 - pad * 0.35, 0.046);

      border.scale.set(pw + pad * 2, totalH, 1);
      border.position.set(0, 0, 0);
    };
    setAspect(4, 3);

    const tex = loader.load(photo.src, (loaded) => {
      const img = loaded.image as { width?: number; height?: number } | undefined;
      if (img?.width && img?.height) {
        setAspect(img.width, img.height);
      }
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    picMat.map = tex;
    picMat.needsUpdate = true;
    disposables.push(tex, picMat, capTex, capMat);

    group.add(frame);
    items.push({
      mesh: frame,
      station: ch.station,
      side,
      slotInChapter,
      phase: idx * 0.9,
      chapterIdx,
    });
  });

  scene.add(group);

  const update = (elapsed: number, activeIndex: number) => {
    const isPortrait = window.innerWidth / Math.max(1, window.innerHeight) < 0.85;
    const isShortLandscape = window.innerHeight < 520 && !isPortrait;

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      it.mesh.visible = Math.abs(it.chapterIdx - activeIndex) <= (isPortrait ? 1 : 2);
      if (!it.mesh.visible) continue;

      const bob = Math.sin(elapsed * 0.72 + it.phase) * 0.12;
      if (isPortrait) {
        const row = Math.floor(it.slotInChapter / 2);
        const x = it.slotInChapter === 2 ? 0 : it.side * 1.95;
        const y = (it.slotInChapter === 2 ? 6.35 : 5.0) + row * 0.4;
        it.mesh.position.set(x, y + bob, it.station[2] - 2.6 - row * 0.6);
        it.mesh.rotation.set(0, it.slotInChapter === 2 ? 0 : it.side * -0.18, it.side * -0.025);
        it.mesh.scale.setScalar(0.7);
      } else if (isShortLandscape) {
        const tier = it.slotInChapter;
        const x = it.side * (4.4 + (tier === 2 ? 1.2 : 0));
        const y = 2.0 + tier * 0.85;
        const z = it.station[2] + (tier === 0 ? 0.6 : -0.8);
        it.mesh.position.set(it.station[0] + x, y + bob, z);
        it.mesh.rotation.set(0, it.side * -0.32, it.side * -0.03);
        it.mesh.scale.setScalar(0.74);
      } else {
        const tier = it.slotInChapter;
        const x = it.side * (4.7 + (tier === 2 ? 1.5 : 0));
        const y = 2.05 + tier * 1.1;
        const z = it.station[2] + (tier === 0 ? 1.4 : tier === 1 ? 0.6 : -1.2);
        it.mesh.position.set(it.station[0] + x, y + bob, z);
        it.mesh.rotation.set(0, it.side * -0.34, it.side * -0.03);
        it.mesh.scale.setScalar(0.92);
      }
    }
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
    scene.remove(group);
  };

  return { update, dispose };
}
