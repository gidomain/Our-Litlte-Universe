import * as THREE from 'three';
import { ASSET_SPECS, renderSpecScene, type RenderSpec } from './scenes';
import { draw2D } from './draw2d';

/* Dev-only WebGL/Canvas2D render harness driven by scripts/render-assets.mjs. */

declare global {
  interface Window {
    __meta: () => Array<Omit<RenderSpec, 'kind'> & { kind: RenderSpec['kind'] }>;
    __render: (id: string) => Promise<boolean>;
  }
}

const glCanvas = document.createElement('canvas');
const twoDCanvas = document.createElement('canvas');
glCanvas.id = 'gl-canvas';
twoDCanvas.id = '2d-canvas';
document.body.append(glCanvas, twoDCanvas);
showCanvas('gl');
let renderer: THREE.WebGLRenderer | null = null;
let envMap: THREE.Texture | null = null;

function showCanvas(which: 'gl' | '2d') {
  glCanvas.style.display = which === 'gl' ? 'block' : 'none';
  twoDCanvas.style.display = which === '2d' ? 'block' : 'none';
}

/** A small dark photo-studio with saturated softboxes so glass and metal pick up teal / violet / amber reflections. */
function buildStudioEnvironment(renderer: THREE.WebGLRenderer) {
  const env = new THREE.Scene();
  env.background = new THREE.Color('#0b1024');
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(36, 28, 36),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#141a36').multiplyScalar(0.55), side: THREE.BackSide })
  );
  env.add(room);
  const panel = (
    color: [number, number, number],
    w: number,
    h: number,
    pos: [number, number, number],
    lookAt: [number, number, number] = [0, 0, 0]
  ) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color[0], color[1], color[2]), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAt);
    env.add(mesh);
  };
  // Key softbox (warm white, top-front)
  panel([4.2, 3.9, 3.5], 7, 4, [0, 8, 7]);
  panel([2.4, 2.3, 2.2], 3, 3, [5, 5, 8]);
  // Teal wall light (left)
  panel([0.25, 2.6, 2.4], 6, 9, [-10, 2.5, 2]);
  // Violet / magenta wall light (right)
  panel([2.7, 0.7, 2.5], 6, 9, [10, 2, 1]);
  // Warm amber panel (back-right)
  panel([3.6, 1.7, 0.5], 7, 5, [4, 3.5, -10]);
  // Cool cyan strip (back-left + top strip)
  panel([0.4, 1.9, 2.6], 7, 5, [-4, 2, -10]);
  panel([1.2, 2.4, 2.6], 10, 1.6, [0, 9, -4]);
  // Soft pink bounce from below
  panel([1.4, 0.55, 0.95], 8, 5, [0, -7, 2]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(env, 0.035).texture;
  pmrem.dispose();
  env.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
  });
  return tex;
}

function ensureRenderer(width: number, height: number) {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setClearColor(0x000000, 0);
    envMap = buildStudioEnvironment(renderer);
  }
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.setClearColor(0x000000, 0);
  return renderer;
}

window.__meta = () =>
  ASSET_SPECS.map(({ id, file, dir, width, height, format, fit, kind }) => ({ id, file, dir, width, height, format, fit, kind }));

window.__render = async (id: string) => {
  const spec = ASSET_SPECS.find((s) => s.id === id);
  if (!spec) throw new Error('unknown spec ' + id);
  document.documentElement.style.width = `${spec.width}px`;
  document.documentElement.style.height = `${spec.height}px`;
  document.body.style.width = `${spec.width}px`;
  document.body.style.height = `${spec.height}px`;

  if (spec.kind === '2d') {
    showCanvas('2d');
    twoDCanvas.width = spec.width;
    twoDCanvas.height = spec.height;
    twoDCanvas.style.width = `${spec.width}px`;
    twoDCanvas.style.height = `${spec.height}px`;
    const ctx = twoDCanvas.getContext('2d')!;
    draw2D(spec.draw, ctx, spec.width, spec.height);
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    return true;
  }

  showCanvas('gl');
  glCanvas.style.width = `${spec.width}px`;
  glCanvas.style.height = `${spec.height}px`;
  const r = ensureRenderer(spec.width, spec.height);
  const { scene, camera } = renderSpecScene(spec, envMap!);
  r.render(scene, camera);
  // Render a second frame so transmission / lazy env lookups settle.
  r.render(scene, camera);
  await new Promise((res) => requestAnimationFrame(() => res(null)));
  return true;
};

window.addEventListener('error', (e) => {
  document.title = 'RENDER_ERROR: ' + e.message;
});
window.addEventListener('unhandledrejection', (e) => {
  document.title = 'RENDER_ERROR: ' + String((e as PromiseRejectionEvent).reason);
});

