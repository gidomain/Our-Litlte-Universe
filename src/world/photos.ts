import * as THREE from 'three';
import type { AssetRef } from '../content/assets';
import type { StoryChapter } from '../content/story';

export interface PhotosRig {
  update: (elapsed: number, activeIndex: number) => void;
  dispose: () => void;
}

export function buildPhotos(
  scene: THREE.Scene,
  chapters: StoryChapter[],
  photos: AssetRef[]
): PhotosRig {
  const loader = new THREE.TextureLoader();
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const frameGeo = new THREE.BoxGeometry(2.8, 2.0, 0.12);
  const frameMat = new THREE.MeshStandardMaterial({
    color: '#fdf6fa',
    roughness: 0.35,
    metalness: 0.15,
  });
  const imgGeo = new THREE.PlaneGeometry(2.5, 1.7);
  disposables.push(frameGeo, frameMat, imgGeo);

  const items: Array<{ mesh: THREE.Group; baseY: number; phase: number; chapterIdx: number }> = [];

  photos.forEach((photo, idx) => {
    // Spread photo frames organically in the corridors between chapters
    const chapterIdx = Math.min(chapters.length - 1, idx + 1);
    const ch = chapters[chapterIdx];
    const side = idx % 2 === 0 ? 1 : -1;

    const tex = loader.load(photo.src);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: tex });
    disposables.push(tex, mat);

    const frame = new THREE.Group();
    const border = new THREE.Mesh(frameGeo, frameMat);
    const pic = new THREE.Mesh(imgGeo, mat);
    pic.position.z = 0.065;
    frame.add(border, pic);

    frame.position.set(ch.station[0] + side * 4.5, 2.3 + (idx % 2) * 0.45, ch.station[2] + 5.2);
    frame.rotation.y = side * -0.45;
    frame.rotation.z = side * -0.04;

    group.add(frame);
    items.push({ mesh: frame, baseY: frame.position.y, phase: idx * 1.3, chapterIdx });
  });

  scene.add(group);

  const update = (elapsed: number, activeIndex: number) => {
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      it.mesh.visible = Math.abs(it.chapterIdx - activeIndex) <= 2;
      if (it.mesh.visible) {
        it.mesh.position.y = it.baseY + Math.sin(elapsed * 0.8 + it.phase) * 0.14;
      }
    }
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
    scene.remove(group);
  };

  return { update, dispose };
}
