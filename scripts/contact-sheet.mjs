// Builds labeled contact sheets for auditing existing / newly generated image assets.
// Usage: node scripts/contact-sheet.mjs <outPng> <cellSize> <files...>
import sharp from 'sharp';
import path from 'node:path';
import fs from 'node:fs';

const [outPath, cellArg, ...files] = process.argv.slice(2);
const cell = Number(cellArg) || 320;
const cols = 5;
const rows = Math.ceil(files.length / cols);
const labelH = 26;
const sheetW = cols * cell;
const sheetH = rows * (cell + labelH);

const composites = [];
const checks = [];

for (let i = 0; i < files.length; i++) {
  const file = files[i];
  const meta = await sharp(file).metadata();
  const hasAlpha = Boolean(meta.hasAlpha);
  let stat = null;
  try {
    stat = await sharp(file).stats();
  } catch {}
  const alphaMin = stat?.channels?.[3]?.min;
  checks.push({
    file: path.basename(file),
    w: meta.width,
    h: meta.height,
    hasAlpha,
    alphaMin: alphaMin ?? null,
    format: meta.format,
  });
  const x = (i % cols) * cell;
  const y = Math.floor(i / cols) * (cell + labelH);
  const thumb = await sharp(file)
    .resize(cell - 8, cell - 8, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();
  composites.push({ input: thumb, left: x + 4, top: y + 4 });
  const label = path.basename(file).slice(0, 34);
  const svg = `<svg width="${cell}" height="${labelH}"><rect width="100%" height="100%" fill="#11131f"/><text x="6" y="18" font-family="monospace" font-size="12" fill="#9ef3e8">${label}</text></svg>`;
  composites.push({ input: Buffer.from(svg), left: x, top: y + cell });
}

await sharp({
  create: {
    width: sheetW,
    height: sheetH,
    channels: 4,
    background: { r: 34, g: 36, b: 56, alpha: 1 },
  },
})
  .composite(composites)
  .png()
  .toFile(outPath);

fs.writeFileSync(outPath.replace(/\.png$/, '.json'), JSON.stringify(checks, null, 2));
console.log(`Wrote ${outPath} (${files.length} files) -> ${sheetW}x${sheetH}`);
console.log(checks.map((c) => `${c.file} ${c.w}x${c.h} alpha=${c.hasAlpha} alphaMin=${c.alphaMin}`).join('\n'));
