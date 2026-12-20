import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const OUT_ROOT = path.join(ROOT, 'public', 'assets-opt');

const JOBS = [
  { dir: 'public/assets/characters/couple', out: 'characters/couple', max: 1024, quality: 82 },
  { dir: 'public/assets/characters/male', out: 'characters/male', max: 1024, quality: 82 },
  { dir: 'public/assets/characters/female', out: 'characters/female', max: 1024, quality: 82 },
  { dir: 'public/assets/props', out: 'props', max: 800, quality: 82 },
  { dir: 'public/assets/keyframes', out: 'keyframes', max: 1920, quality: 80 },
  { dir: 'public/images/fluffy', out: 'fluffy', max: 1920, quality: 82 },
];

let created = 0;
let skipped = 0;
let inBytes = 0;
let outBytes = 0;

for (const job of JOBS) {
  const srcDir = path.join(ROOT, job.dir);
  if (!fs.existsSync(srcDir)) continue;
  const dstDir = path.join(OUT_ROOT, job.out);
  fs.mkdirSync(dstDir, { recursive: true });

  for (const name of fs.readdirSync(srcDir)) {
    if (!/\.(png|jpe?g)$/i.test(name)) continue;
    const src = path.join(srcDir, name);
    const dst = path.join(dstDir, name.replace(/\.(png|jpe?g)$/i, '.webp'));
    const maxDim =
      job.out === 'fluffy' && /\.(png)$/i.test(name) ? 1024 : job.max;

    const srcStat = fs.statSync(src);
    inBytes += srcStat.size;

    if (fs.existsSync(dst) && fs.statSync(dst).mtimeMs >= srcStat.mtimeMs) {
      outBytes += fs.statSync(dst).size;
      skipped++;
      continue;
    }

    await sharp(src)
      .resize({ width: maxDim, height: maxDim, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: job.quality, effort: 4 })
      .toFile(dst);

    outBytes += fs.statSync(dst).size;
    created++;
  }
}

console.log(
  `optimize-assets: created=${created} skipped=${skipped} ` +
    `in=${(inBytes / 1e6).toFixed(1)}MB out=${(outBytes / 1e6).toFixed(1)}MB ` +
    `saved=${(((inBytes - outBytes) / Math.max(1, inBytes)) * 100).toFixed(1)}%`
);
