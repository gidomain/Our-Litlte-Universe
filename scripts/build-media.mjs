// Builds the three checkpoint MP4 clips (+ posters) and the ambient audio loop with ffmpeg.
// Composites are assembled from our own rendered assets with sharp, then animated with ffmpeg zoompan.
import { mkdir, rm, stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const PUB = path.join(ROOT, 'public');
const SRC = path.join(ROOT, '.media-src');
const VID = path.join(PUB, 'videos');
const AUD = path.join(PUB, 'audio');

const W = 1920;
const H = 1080;
const asset = (rel) => path.join(PUB, 'assets', rel);

function run(cmd, args, label) {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
  if (r.status !== 0) {
    console.error(`FAILED ${label}\n${r.stderr?.slice(-1200)}`);
    throw new Error(`${label} exited ${r.status}`);
  }
  return r;
}

async function place(canvas, rel, opts = {}) {
  const { h, w, x = W / 2, y = H / 2, blend = 'over', rotate = 0 } = opts;
  const file = asset(rel);
  const meta = await sharp(file).metadata();
  const targetH = h ?? Math.round((w ?? meta.width) * (meta.height / meta.width));
  let base = sharp(file).resize({ height: targetH, withoutEnlargement: false });
  if (rotate) base = base.rotate(rotate, { background: { r: 0, g: 0, b: 0, alpha: 0 } });
  const buf = await base.png().toBuffer();
  const m = await sharp(buf).metadata();
  const out = await canvas.composite([{ input: buf, left: Math.round(x - m.width / 2), top: Math.round(y - m.height / 2), blend }]).png().toBuffer();
  return sharp(out);
}

async function cover(canvas, rel, blend = 'screen') {
  const buf = await sharp(asset(rel)).resize(W, H, { fit: 'cover' }).png().toBuffer();
  const out = await canvas.composite([{ input: buf, left: 0, top: 0, blend }]).png().toBuffer();
  return sharp(out);
}

async function makeStill(name, build) {
  let canvas = sharp(asset(build.bg)).resize(W, H, { fit: 'cover' });
  for (const step of build.steps) {
    canvas = step.type === 'cover' ? await cover(canvas, step.rel, step.blend) : await place(canvas, step.rel, step);
  }
  const png = path.join(SRC, `${name}-still.png`);
  await canvas.png().toFile(png);
  const jpg = path.join(SRC, `${name}-still.jpg`);
  await sharp(png).jpeg({ quality: 88, mozjpeg: true }).toFile(jpg);
  return { png, jpg };
}

const CLIPS = {
  portal: {
    bg: 'backgrounds/BG_02_QUANTUM_PORTAL.jpg',
    steps: [
      { type: 'place', rel: 'quantum/portals/QUANTUM_PORTAL_03.png', h: 960, x: 1380, y: 500 },
      { type: 'place', rel: 'character/couple/COUPLE_FLOATING_01.png', h: 800, x: 1040, y: 590 },
      { type: 'cover', rel: 'quantum/particles/QUANTUM_PARTICLES_01.png' },
      { type: 'cover', rel: 'quantum/particles/QUANTUM_LIGHT_TRAIL_01.png' },
    ],
    zoom: { step: 0.0007, max: 1.13, dir: 'in' },
  },
  birthday: {
    bg: 'backgrounds/BG_04_BIRTHDAY_MOMENT.jpg',
    steps: [
      { type: 'cover', rel: 'birthday/BIRTHDAY_GLOW_01.png' },
      { type: 'place', rel: 'birthday/BIRTHDAY_BALLOONS_01.png', h: 580, x: 1600, y: 310 },
      { type: 'place', rel: 'character/couple/COUPLE_HOLDING_CAKE_01.png', h: 800, x: 1060, y: 600 },
      { type: 'place', rel: 'birthday/BIRTHDAY_GIFT_01.png', h: 300, x: 250, y: 800 },
      { type: 'cover', rel: 'birthday/BIRTHDAY_CONFETTI_01.png' },
    ],
    zoom: { step: 0.0006, max: 1.11, dir: 'in' },
  },
  'final-light': {
    bg: 'backgrounds/BG_07_THE_FINAL_LIGHT.jpg',
    steps: [
      { type: 'place', rel: 'quantum/objects/QUANTUM_ENERGY_RING_01.png', w: 980, x: 1080, y: 500, blend: 'screen' },
      { type: 'place', rel: 'quantum/objects/QUANTUM_HEART_02.png', h: 230, x: 1080, y: 260 },
      { type: 'place', rel: 'character/couple/COUPLE_ROMANTIC_FINAL_01.png', h: 800, x: 1060, y: 620 },
      { type: 'cover', rel: 'quantum/particles/QUANTUM_PARTICLES_03.png' },
      { type: 'cover', rel: 'decorative/DECO_LENS_FLARE_01.png' },
    ],
    zoom: { step: 0.0007, max: 1.14, dir: 'out' },
  },
};

function fixRel(rel) {
  // 'character/' -> 'characters/' (paths above use the folder name)
  return rel.replace(/^character\//, 'characters/');
}

async function main() {
  await rm(SRC, { recursive: true, force: true });
  await mkdir(SRC, { recursive: true });
  await mkdir(VID, { recursive: true });
  await mkdir(AUD, { recursive: true });

  for (const [name, clip] of Object.entries(CLIPS)) {
    const build = { ...clip, steps: clip.steps.map((s) => ({ ...s, rel: fixRel(s.rel) })) };
    const still = await makeStill(name, build);
    // poster straight from the composed still
    const poster = path.join(VID, `checkpoint-${name}.jpg`);
    await sharp(still.png).jpeg({ quality: 86, mozjpeg: true }).toFile(poster);

    const mp4 = path.join(VID, `checkpoint-${name}.mp4`);
    const { step, max, dir } = clip.zoom;
    const zExpr = dir === 'in' ? `min(zoom+${step},${max})` : `max(zoom-${step},1.0)`;
    const startZoom = dir === 'in' ? 1.0 : max;
    const frames = 150; // 6s @ 25fps
    const vf = [
      `zoompan=z='${zExpr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${W}x${H}:fps=25`,
      'format=yuv420p',
      'fade=t=in:st=0:d=0.7',
      'fade=t=out:st=5.2:d=0.8',
    ].join(',');
    run(
      'ffmpeg',
      [
        '-y',
        '-hide_banner',
        '-loglevel', 'error',
        '-loop', '1',
        '-framerate', '25',
        '-i', still.png,
        '-frames:v', String(frames),
        '-vf', vf,
        '-c:v', 'libx264',
        '-preset', 'medium',
        '-crf', '20',
        '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart',
        '-an',
        mp4,
      ],
      `video ${name}`,
    );
    const st = await stat(mp4);
    console.log(`clip ${name}: ${(st.size / 1024).toFixed(0)} KB, poster ${poster}`);
  }

  // Gentle 60s ambient pad, built from sine partials with integer cycle counts so the loop is seamless-ish.
  const mp3 = path.join(AUD, 'our-story.mp3');
  const partials = [
    { f: 220, v: 0.16, lp: 900 }, // A3
    { f: 277.2, v: 0.11, lp: 1300 }, // C#4
    { f: 329.67, v: 0.10, lp: 1600 }, // E4
    { f: 440, v: 0.06, lp: 2200 }, // A4
    { f: 554.4, v: 0.035, lp: 2800 }, // C#5
  ];
  const inputs = partials.flatMap((p) => ['-f', 'lavfi', '-i', `sine=frequency=${p.f}:sample_rate=44100:duration=60`]);
  const chains = partials.map((p, i) => `[${i}]volume=${p.v},lowpass=f=${p.lp}[s${i}]`);
  const mix = partials.map((_, i) => `[s${i}]`).join('') + `amix=inputs=${partials.length}:normalize=0,aecho=0.8:0.7:240|420:0.28|0.18,afade=t=in:st=0:d=2.5,afade=t=out:st=57.5:d=2.5,alimiter=limit=0.72[out]`;
  const filter = [...chains, mix].join(';');
  run(
    'ffmpeg',
    [
      '-y',
      '-hide_banner',
      '-loglevel', 'error',
      ...inputs,
      '-filter_complex', filter,
      '-map', '[out]',
      '-t', '60',
      '-c:a', 'libmp3lame',
      '-b:a', '128k',
      '-ar', '44100',
      '-ac', '2',
      mp3,
    ],
    'audio',
  );
  const ast = await stat(mp3);
  console.log(`audio: ${(ast.size / 1024).toFixed(0)} KB -> ${mp3}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
