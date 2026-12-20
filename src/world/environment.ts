import * as THREE from 'three';
import type { StoryChapter } from '../content/story';

export interface EnvironmentRig {
  update: (
    progress: number,
    elapsed: number,
    dt: number,
    camera: THREE.PerspectiveCamera
  ) => void;
  setQuality: (high: boolean) => void;
  dispose: () => void;
}

function hash2(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/** Soft layered radial cloud puff texture with painterly shading. */
function createFluffyCloudTexture(
  core: string,
  mid: string,
  edge: string,
  seed: number
): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const count = 8;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + seed;
    const dist = i === 0 ? 0 : 28 + hash2(seed * 7 + i * 3.1) * 32;
    const x = 128 + Math.cos(a) * dist * 1.25;
    const y = 136 + Math.sin(a) * dist * 0.52 - (i % 3 === 0 ? 12 : 0);
    const r = 46 + hash2(seed * 13 + i * 5.7) * 30;
    const g = ctx.createRadialGradient(x, y - r * 0.24, r * 0.08, x, y, r);
    g.addColorStop(0, core);
    g.addColorStop(0.48, mid);
    g.addColorStop(1, edge);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft painterly moss/meadow texture with subtle flower & sunlight dapples. */
function createPainterlyGroundTexture(isPastel: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = isPastel ? '#f4e0ea' : '#96a86e';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 240; i++) {
    const x = hash2(i * 3.1) * 256;
    const y = hash2(i * 5.7) * 256;
    const r = 6 + hash2(i * 7.3) * 16;
    ctx.fillStyle = isPastel
      ? i % 3 === 0
        ? 'rgba(255, 249, 253, 0.32)'
        : i % 3 === 1
          ? 'rgba(226, 198, 234, 0.25)'
          : 'rgba(252, 224, 210, 0.24)'
      : i % 3 === 0
        ? 'rgba(128, 150, 82, 0.34)'
        : i % 3 === 1
          ? 'rgba(222, 206, 148, 0.26)'
          : 'rgba(98, 122, 68, 0.25)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny wildflower / sparkle dots
  for (let i = 0; i < 64; i++) {
    const x = hash2(i * 11.3 + 2) * 256;
    const y = hash2(i * 13.7 + 5) * 256;
    ctx.fillStyle = isPastel
      ? i % 2 === 0
        ? 'rgba(255,255,255,0.62)'
        : 'rgba(244,182,208,0.52)'
      : i % 2 === 0
        ? 'rgba(255,244,200,0.48)'
        : 'rgba(248,210,224,0.42)';
    ctx.beginPath();
    ctx.arc(x, y, 2.2 + hash2(i * 17.1) * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Layered warm cliff/rock texture so island undersides look sculpted, not flat plastic. */
function createLayeredRockTexture(isPastel: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  if (isPastel) {
    bg.addColorStop(0, '#e5d4e8');
    bg.addColorStop(0.55, '#cbb6d4');
    bg.addColorStop(1, '#a893b8');
  } else {
    bg.addColorStop(0, '#bba78d');
    bg.addColorStop(0.52, '#99856d');
    bg.addColorStop(1, '#6f5f50');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  // Soft strata bands
  for (let i = 0; i < 26; i++) {
    const y = hash2(i * 9.7) * 256;
    const h = 4 + hash2(i * 3.9) * 14;
    ctx.fillStyle = isPastel
      ? i % 2 === 0
        ? 'rgba(255,245,252,0.12)'
        : 'rgba(130,104,148,0.12)'
      : i % 2 === 0
        ? 'rgba(244,226,196,0.14)'
        : 'rgba(72,58,48,0.14)';
    ctx.fillRect(0, y, 256, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/** Soft warm cobblestone texture for the curved fantasy stone bridge. */
function createBridgeStoneTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#c8b8a2';
  ctx.fillRect(0, 0, 512, 256);

  for (let row = 0; row < 10; row++) {
    const y = row * 26;
    const offset = (row % 2) * 24;
    for (let col = -1; col < 12; col++) {
      const x = col * 48 + offset + (hash2(row * 17 + col) - 0.5) * 6;
      const w = 42 + (hash2(row * 13 + col * 3) - 0.5) * 6;
      const h = 21 + (hash2(row * 7 + col * 5) - 0.5) * 3;
      const shade = 200 + Math.floor((hash2(row * 29 + col * 11) - 0.5) * 28);
      ctx.fillStyle = `rgb(${shade + 12}, ${shade}, ${shade - 18})`;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 8);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 1.4);
  return tex;
}

/**
 * Builds an organic sculpted floating island with layered cliff texture,
 * grassy/pastel top meadow, and soft painterly foliage silhouettes.
 */
function createFloatingIsland(
  radius: number,
  depth: number,
  seed: number,
  isPastel: boolean,
  withFoliage: boolean,
  groundTex: THREE.CanvasTexture,
  rockTex: THREE.CanvasTexture,
  disposables: Array<{ dispose: () => void }>
): THREE.Group {
  const g = new THREE.Group();

  // Organic tapered rocky underside with multi-frequency ridge sculpting
  const rockGeo = new THREE.SphereGeometry(
    radius * 0.96,
    22,
    10,
    0,
    Math.PI * 2,
    Math.PI * 0.44,
    Math.PI * 0.56
  );
  const pos = rockGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const ang = Math.atan2(vz, vx);
    const t = Math.max(0, -vy / (radius * 0.96));
    const ridge =
      0.86 +
      0.11 * Math.sin(ang * 3 + seed) +
      0.07 * Math.cos(ang * 5 - seed * 1.3) +
      0.04 * Math.sin(ang * 7 + t * 5 + seed);
    const taper = 1 - Math.pow(t, 1.45) * 0.24;
    pos.setX(i, vx * ridge * taper);
    pos.setZ(i, vz * ridge * taper);
    pos.setY(i, vy * (depth / radius) * (0.92 + 0.12 * Math.sin(ang * 4 + seed)));
  }
  rockGeo.computeVertexNormals();
  const rockMat = new THREE.MeshStandardMaterial({
    map: rockTex,
    roughness: 0.94,
    metalness: 0.0,
    flatShading: false,
  });
  const rock = new THREE.Mesh(rockGeo, rockMat);
  rock.position.y = -0.18;
  g.add(rock);

  // Soft pillowy meadow/cloud top cap with subtle rolling contours
  const capGeo = new THREE.SphereGeometry(radius * 1.0, 22, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);
  capGeo.scale(1, 0.14, 1);
  const cPos = capGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const vx = cPos.getX(i);
    const vz = cPos.getZ(i);
    const ang = Math.atan2(vz, vx);
    const wave =
      0.89 +
      0.09 * Math.sin(ang * 3 + seed) +
      0.05 * Math.cos(ang * 5 - seed * 1.3);
    cPos.setX(i, vx * wave);
    cPos.setZ(i, vz * wave);
  }
  capGeo.computeVertexNormals();
  const capMat = new THREE.MeshStandardMaterial({
    map: groundTex,
    roughness: 0.92,
    metalness: 0.0,
    flatShading: false,
  });
  const cap = new THREE.Mesh(capGeo, capMat);
  cap.position.y = -0.12;
  g.add(cap);

  disposables.push(rockGeo, rockMat, capGeo, capMat);

  if (withFoliage) {
    const bushGeo = new THREE.SphereGeometry(0.54, 18, 12);
    const bushMatA = new THREE.MeshStandardMaterial({
      color: isPastel ? '#f6cfe1' : '#85a662',
      roughness: 0.9,
      flatShading: false,
    });
    const bushMatB = new THREE.MeshStandardMaterial({
      color: isPastel ? '#e7d7f4' : '#a4ba72',
      roughness: 0.9,
      flatShading: false,
    });
    const bushMatC = new THREE.MeshStandardMaterial({
      color: isPastel ? '#fbe4ee' : '#6c8d4f',
      roughness: 0.92,
      flatShading: false,
    });
    const trunkGeo = new THREE.CylinderGeometry(0.06, 0.13, 0.85, 10);
    const trunkMat = new THREE.MeshStandardMaterial({
      color: isPastel ? '#bfa7c2' : '#7b6149',
      roughness: 0.94,
    });
    disposables.push(bushGeo, bushMatA, bushMatB, bushMatC, trunkGeo, trunkMat);

    const clusterCount = radius > 3.5 ? 3 : 2;
    for (let k = 0; k < clusterCount; k++) {
      const a = seed * 1.65 + k * 2.15 + 0.6;
      const rr = radius * 0.72;
      const cx = Math.cos(a) * rr;
      const cz = Math.sin(a) * rr;
      const sc = 0.6 + hash2(seed + k * 9.1) * 0.42;

      if (k === 0) {
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.set(cx, 0.3 * sc, cz);
        trunk.scale.setScalar(sc);
        trunk.rotation.z = (hash2(seed) - 0.5) * 0.14;
        g.add(trunk);
      }

      // Layered organic canopy puffs
      const baseH = k === 0 ? 0.76 * sc : 0.14 * sc;
      const mats = [bushMatA, bushMatB, bushMatC];
      const offsets: Array<[number, number, number, number, number]> = [
        [0, 0, 0, 1.18, 0.76],
        [0.36, -0.06, 0.16, 0.82, 0.62],
        [-0.32, -0.04, -0.14, 0.74, 0.56],
      ];
      offsets.forEach(([ox, oy, oz, sx, sy], oi) => {
        const p = new THREE.Mesh(bushGeo, mats[(k + oi) % mats.length]);
        p.position.set(cx + ox * sc, baseH + oy * sc, cz + oz * sc);
        p.scale.set(sc * sx, sc * sy, sc * sx * 0.92);
        g.add(p);
      });
    }
  }

  return g;
}

export function buildEnvironment(
  scene: THREE.Scene,
  chapters: StoryChapter[],
  isMobile: boolean
): EnvironmentRig {
  const disposables: Array<{ dispose: () => void }> = [];

  const fogColor = new THREE.Color(chapters[0].fogColor);
  const fog = new THREE.FogExp2(fogColor.getHex(), 0.0088);
  scene.fog = fog;
  scene.background = fogColor.clone();

  // Soft sky gradient dome
  const skyGeo = new THREE.SphereGeometry(180, 24, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color(chapters[0].skyTop) },
      uBottom: { value: new THREE.Color(chapters[0].skyBottom) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = position;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uBottom;
      varying vec3 vWorldPos;
      void main() {
        float h = clamp(normalize(vWorldPos).y * 0.55 + 0.5, 0.0, 1.0);
        vec3 col = mix(uBottom, uTop, smoothstep(0.15, 0.9, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  scene.add(sky);
  disposables.push(skyGeo, skyMat);

  // Hybrid 2.5D distant painted backdrops matching user's uploaded sky island / bridge / cloud art
  const texLoader = new THREE.TextureLoader();
  const uniqueBackdrops = [...new Set(chapters.map((c) => c.backdrop))];
  const backdropMeshes = new Map<string, { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }>();
  const backdropGroup = new THREE.Group();
  const bdGeo = new THREE.PlaneGeometry(1, 1);
  disposables.push(bdGeo);
  const backdropAspects = new Map<string, number>();

  uniqueBackdrops.forEach((url) => {
    const tex = texLoader.load(url, (loaded) => {
      const img = loaded.image as { width?: number; height?: number } | undefined;
      if (img?.width && img?.height) {
        backdropAspects.set(url, img.width / img.height);
      }
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(bdGeo, mat);
    mesh.renderOrder = -10;
    backdropGroup.add(mesh);
    backdropMeshes.set(url, { mesh, mat });
    disposables.push(tex, mat);
  });
  scene.add(backdropGroup);

  // Warm dreamy golden-hour + pastel lighting
  const hemi = new THREE.HemisphereLight('#fff8f2', '#9788a3', 1.45);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight('#ffeed2', 1.9);
  keyLight.position.set(16, 26, 20);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#8ef0e5', 0.78);
  rimLight.position.set(-14, 10, -18);
  scene.add(rimLight);

  // Shared painterly textures
  const grassTex = createPainterlyGroundTexture(false);
  const pastelTex = createPainterlyGroundTexture(true);
  const rockTex = createLayeredRockTexture(false);
  const pastelRockTex = createLayeredRockTexture(true);
  const bridgeTex = createBridgeStoneTexture();
  disposables.push(grassTex, pastelTex, rockTex, pastelRockTex, bridgeTex);

  // 1) Organic floating islands (9 main stations + flanking satellites)
  const islandsGroup = new THREE.Group();
  const satelliteIslands: Array<{ group: THREE.Group; baseY: number; phase: number; speed: number }> = [];

  chapters.forEach((ch, idx) => {
    const isLight = ch.tone === 'light';
    const island = createFloatingIsland(
      4.8,
      3.9 + (idx % 3) * 0.45,
      idx * 3.1 + 1,
      isLight,
      true,
      isLight ? pastelTex : grassTex,
      isLight ? pastelRockTex : rockTex,
      disposables
    );
    island.position.set(ch.station[0], -0.1, ch.station[2]);
    islandsGroup.add(island);

    const sideCount = isMobile ? 1 : 2;
    for (let s = 0; s < sideCount; s++) {
      const sign = s === 0 ? -1 : 1;
      const seed = idx * 7.3 + s * 4.7 + 2;
      const satRadius = 2.1 + hash2(seed) * 1.9;
      const satDepth = 2.4 + hash2(seed + 1) * 2.4;
      const sat = createFloatingIsland(
        satRadius,
        satDepth,
        seed,
        isLight,
        true,
        isLight ? pastelTex : grassTex,
        isLight ? pastelRockTex : rockTex,
        disposables
      );
      const sx = ch.station[0] + sign * (13.2 + hash2(seed + 2) * 8.0);
      const sy = -1.9 + hash2(seed + 3) * 4.6;
      const sz = ch.station[2] - 4.5 + (hash2(seed + 4) - 0.5) * 6.0;
      sat.position.set(sx, sy, sz);
      islandsGroup.add(sat);
      satelliteIslands.push({ group: sat, baseY: sy, phase: seed, speed: 0.3 + hash2(seed + 5) * 0.24 });
    }
  });
  scene.add(islandsGroup);

  // 2) Graceful curved fantasy stone bridge with cobblestone texture & smooth flowing handrails
  const bridgeCurvePoints = chapters.map((c) => new THREE.Vector3(c.station[0], -0.16, c.station[2]));
  const bridgeCurve = new THREE.CatmullRomCurve3(bridgeCurvePoints);
  const deckGeo = new THREE.TubeGeometry(bridgeCurve, 130, 1.32, 16, false);
  deckGeo.scale(1, 0.14, 1);
  const deckMat = new THREE.MeshStandardMaterial({
    map: bridgeTex,
    roughness: 0.92,
    metalness: 0.02,
    transparent: true,
    opacity: 0.94,
  });
  const deckMesh = new THREE.Mesh(deckGeo, deckMat);

  // Smooth continuous left & right handrails following the curve
  const buildRailPoints = (side: -1 | 1) => {
    const pts: THREE.Vector3[] = [];
    const samples = 42;
    const p = new THREE.Vector3();
    const t = new THREE.Vector3();
    const s = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i <= samples; i++) {
      bridgeCurve.getPointAt(i / samples, p);
      bridgeCurve.getTangentAt(i / samples, t);
      s.crossVectors(t, up).normalize();
      pts.push(new THREE.Vector3(p.x + s.x * side * 1.28, p.y + 0.36, p.z + s.z * side * 1.28));
    }
    return pts;
  };
  const railMat = new THREE.MeshStandardMaterial({
    color: '#d9ccb7',
    roughness: 0.88,
    metalness: 0.04,
  });
  const railGeoL = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(buildRailPoints(-1)), 96, 0.06, 8, false);
  const railGeoR = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(buildRailPoints(1)), 96, 0.06, 8, false);
  const railL = new THREE.Mesh(railGeoL, railMat);
  const railR = new THREE.Mesh(railGeoR, railMat);

  // Slender stone posts supporting the handrails
  const postGeo = new THREE.CylinderGeometry(0.055, 0.08, 0.42, 10);
  const postCount = isMobile ? 28 : 48;
  const posts = new THREE.InstancedMesh(postGeo, railMat, postCount * 2);
  const dummy = new THREE.Object3D();
  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const sideVec = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < postCount; i++) {
    const t = i / (postCount - 1);
    bridgeCurve.getPointAt(t, pt);
    bridgeCurve.getTangentAt(t, tan);
    sideVec.crossVectors(tan, up).normalize();
    for (let s = 0; s < 2; s++) {
      const sign = s === 0 ? -1 : 1;
      dummy.position.set(pt.x + sideVec.x * sign * 1.28, pt.y + 0.16, pt.z + sideVec.z * sign * 1.28);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      posts.setMatrixAt(i * 2 + s, dummy.matrix);
    }
  }
  posts.instanceMatrix.needsUpdate = true;

  const bridgeGroup = new THREE.Group();
  bridgeGroup.add(deckMesh, railL, railR, posts);
  scene.add(bridgeGroup);
  disposables.push(deckGeo, deckMat, railGeoL, railGeoR, railMat, postGeo);

  // 3) Soft Fluffy Painterly 3D Cloud Layers (3 palette variations across Z depth)
  const cloudTexWarm = createFluffyCloudTexture(
    'rgba(255, 250, 242, 0.94)',
    'rgba(248, 228, 212, 0.5)',
    'rgba(255, 242, 232, 0)',
    1.1
  );
  const cloudTexBlush = createFluffyCloudTexture(
    'rgba(255, 246, 251, 0.92)',
    'rgba(244, 212, 228, 0.48)',
    'rgba(255, 238, 246, 0)',
    3.7
  );
  const cloudTexLav = createFluffyCloudTexture(
    'rgba(248, 246, 255, 0.9)',
    'rgba(222, 214, 244, 0.44)',
    'rgba(240, 236, 255, 0)',
    6.4
  );
  const cloudMats = [
    new THREE.SpriteMaterial({ map: cloudTexWarm, transparent: true, depthWrite: false, opacity: 0.72 }),
    new THREE.SpriteMaterial({ map: cloudTexBlush, transparent: true, depthWrite: false, opacity: 0.66 }),
    new THREE.SpriteMaterial({ map: cloudTexLav, transparent: true, depthWrite: false, opacity: 0.62 }),
  ];
  disposables.push(cloudTexWarm, cloudTexBlush, cloudTexLav, ...cloudMats);

  const cloudCount = isMobile ? 38 : 74;
  const cloudGroup = new THREE.Group();
  const cloudItems: Array<{ sprite: THREE.Sprite; baseX: number; baseY: number; speed: number; phase: number }> = [];

  for (let i = 0; i < cloudCount; i++) {
    const layer = i % 3;
    const sprite = new THREE.Sprite(cloudMats[i % 3]);
    // Keep foreground center clear around character silhouettes; fill misty sea below & flanks
    const sideBias = layer === 1 ? (i % 2 === 0 ? -1 : 1) * (10 + hash2(i * 4.3) * 24) : (hash2(i * 11.1) - 0.5) * 68;
    const y =
      layer === 0
        ? -4.4 - hash2(i * 13.3) * 3.0
        : layer === 1
          ? -1.2 + (hash2(i * 15.7) - 0.5) * 4.4
          : 6.4 + hash2(i * 17.9) * 6.5;
    const z = 14 - hash2(i * 19.1) * 145;
    const w = (layer === 0 ? 16 : 11) + hash2(i * 21.3) * 8;
    const h = w * 0.54;
    sprite.position.set(sideBias, y, z);
    sprite.scale.set(w, h, 1);
    cloudGroup.add(sprite);
    cloudItems.push({ sprite, baseX: sideBias, baseY: y, speed: 0.08 + hash2(i * 31.3) * 0.14, phase: i * 1.4 });
  }
  scene.add(cloudGroup);

  // 4) Instanced floating golden/pastel atmospheric sparkles
  const particleCount = isMobile ? 140 : 280;
  const pGeo = new THREE.SphereGeometry(0.06, 8, 6);
  const pMat = new THREE.MeshBasicMaterial({
    color: '#fff8ee',
    transparent: true,
    opacity: 0.72,
  });
  const particles = new THREE.InstancedMesh(pGeo, pMat, particleCount);
  const basePos = new Float32Array(particleCount * 3);
  const phase = new Float32Array(particleCount);
  const speeds = new Float32Array(particleCount);
  const colorA = new THREE.Color('#ffe0b2');
  const colorB = new THREE.Color('#8ff0e6');
  const colorC = new THREE.Color('#ffd6ea');

  for (let i = 0; i < particleCount; i++) {
    const x = (Math.random() - 0.5) * 38;
    const y = Math.random() * 13 - 0.5;
    const z = 12 - Math.random() * 136;
    basePos[i * 3] = x;
    basePos[i * 3 + 1] = y;
    basePos[i * 3 + 2] = z;
    phase[i] = Math.random() * Math.PI * 2;
    speeds[i] = 0.45 + Math.random() * 0.9;
    dummy.position.set(x, y, z);
    dummy.scale.setScalar(0.5 + Math.random() * 0.9);
    dummy.updateMatrix();
    particles.setMatrixAt(i, dummy.matrix);
    particles.setColorAt(i, i % 3 === 0 ? colorA : i % 3 === 1 ? colorB : colorC);
  }
  particles.instanceMatrix.needsUpdate = true;
  if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
  scene.add(particles);
  disposables.push(pGeo, pMat);

  const tmpTop = new THREE.Color();
  const tmpBot = new THREE.Color();
  const tmpFog = new THREE.Color();
  const targetTop = new THREE.Color();
  const targetBot = new THREE.Color();
  const targetFog = new THREE.Color();
  const camDir = new THREE.Vector3();
  const bdPos = new THREE.Vector3();

  let activeParticleCount = particleCount;

  const update = (
    progress: number,
    elapsed: number,
    dt: number,
    camera: THREE.PerspectiveCamera
  ) => {
    sky.position.copy(camera.position);

    const fIdx = THREE.MathUtils.clamp(progress * (chapters.length - 1), 0, chapters.length - 1);
    const i0 = Math.floor(fIdx);
    const i1 = Math.min(chapters.length - 1, i0 + 1);
    const blend = fIdx - i0;

    tmpTop.set(chapters[i0].skyTop);
    targetTop.set(chapters[i1].skyTop);
    skyMat.uniforms.uTop.value.copy(tmpTop).lerp(targetTop, blend);

    tmpBot.set(chapters[i0].skyBottom);
    targetBot.set(chapters[i1].skyBottom);
    skyMat.uniforms.uBottom.value.copy(tmpBot).lerp(targetBot, blend);

    tmpFog.set(chapters[i0].fogColor);
    targetFog.set(chapters[i1].fogColor);
    fog.color.copy(tmpFog).lerp(targetFog, blend);
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(fog.color);
    }

    const dist = 76;
    camera.getWorldDirection(camDir);
    bdPos.copy(camera.position).addScaledVector(camDir, dist);
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const viewH = 2 * Math.tan(vFov / 2) * dist * 1.1;
    const viewW = viewH * camera.aspect;

    const url0 = chapters[i0].backdrop;
    const url1 = chapters[i1].backdrop;
    backdropMeshes.forEach(({ mesh, mat }, url) => {
      let targetAlpha = 0;
      if (url === url0 && url === url1) targetAlpha = 0.94;
      else if (url === url0) targetAlpha = 0.94 * (1 - blend);
      else if (url === url1) targetAlpha = 0.94 * blend;

      mat.opacity = targetAlpha;
      mesh.visible = targetAlpha > 0.01;
      if (!mesh.visible) return;

      const aspect = backdropAspects.get(url) ?? 16 / 9;
      let w = viewW;
      let h = viewW / aspect;
      if (h < viewH) {
        h = viewH;
        w = viewH * aspect;
      }
      mesh.position.copy(bdPos);
      mesh.quaternion.copy(camera.quaternion);
      mesh.scale.set(w, h, 1);
    });

    const lightMix = THREE.MathUtils.lerp(
      chapters[i0].tone === 'light' ? 1 : 0,
      chapters[i1].tone === 'light' ? 1 : 0,
      blend
    );
    hemi.intensity = THREE.MathUtils.lerp(1.32, 1.62, lightMix);
    keyLight.intensity = THREE.MathUtils.lerp(1.78, 1.98, lightMix);
    fog.density = THREE.MathUtils.lerp(0.009, 0.0072, lightMix);

    for (let i = 0; i < satelliteIslands.length; i++) {
      const s = satelliteIslands[i];
      s.group.position.y = s.baseY + Math.sin(elapsed * s.speed + s.phase) * 0.34;
    }

    for (let i = 0; i < cloudItems.length; i++) {
      const c = cloudItems[i];
      c.sprite.position.x = c.baseX + Math.sin(elapsed * c.speed + c.phase) * 1.6;
      c.sprite.position.y = c.baseY + Math.cos(elapsed * c.speed * 0.7 + c.phase) * 0.22;
    }

    for (let i = 0; i < activeParticleCount; i++) {
      const bx = basePos[i * 3];
      const by = basePos[i * 3 + 1];
      const bz = basePos[i * 3 + 2];
      const ph = phase[i];
      const sp = speeds[i];
      dummy.position.set(
        bx + Math.sin(elapsed * sp * 0.45 + ph) * 0.5,
        by + Math.cos(elapsed * sp * 0.55 + ph) * 0.45,
        bz
      );
      dummy.scale.setScalar(0.5 + 0.35 * Math.sin(elapsed * sp + ph));
      dummy.updateMatrix();
      particles.setMatrixAt(i, dummy.matrix);
    }
    particles.instanceMatrix.needsUpdate = true;

    rimLight.position.x = -14 + Math.sin(elapsed * 0.3) * 4;
    void dt;
  };

  const setQuality = (high: boolean) => {
    activeParticleCount = high ? particleCount : Math.floor(particleCount * 0.45);
    particles.count = activeParticleCount;
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
    scene.remove(sky, backdropGroup, islandsGroup, bridgeGroup, cloudGroup, particles, hemi, keyLight, rimLight);
  };

  return { update, setQuality, dispose };
}
