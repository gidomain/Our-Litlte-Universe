// Builds a labelled contact sheet from .render-output PNGs.
// Usage: node scripts/sheet.mjs [--filter=substr1,substr2] [--cols=4] [--cw=360] [--ch=420] [--out=.audit/sheet.png] [--bg=dark|light|checker]
import sharp from 'sharp';
import { readdirSync, readFileSync, existsSync } from 'node:fs';

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const m = a.match(/^--([^=]+)=?(.*)$/);
    return m ? [m[1], m[2] || '1'] : [a, '1'];
  })
);
const dir = args.dir || '.render-output';
const filters = (args.filter || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
const cols = Number(args.cols || 4);
const cw = Number(args.cw || 360);
const ch = Number(args.ch || 420);
const out = args.out || '.audit/sheet.png';
const labelH = 26;
const meta = existsSync(`${dir}/meta.json`) ? JSON.parse(readFileSync(`${dir}/meta.json`, 'utf8')) : [];
let files = readdirSync(dir).filter((f) => f.endsWith('.png')).sort();
const fileToFinal = new Map(meta.map((m) => [m.id + '.png', m.file]));
if (filters.length) files = files.filter((f) => filters.some((x) => (f + ' ' + (fileToFinal.get(f) || '')).toLowerCase().includes(x)));
if (!files.length) throw new Error('no files match filters');

const comps = [];
for (let i = 0; i < files.length; i++) {
  const buf = await sharp(`${dir}/${files[i]}`)
    .resize(cw - 16, ch - labelH - 14, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  comps.push({ input: buf, left: (i % cols) * cw + 8, top: Math.floor(i / cols) * ch + 8 });
}
const rows = Math.ceil(files.length / cols);
const bgColor = args.bg === 'light' ? { r: 238, g: 234, b: 226 } : args.bg === 'checker' ? { r: 120, g: 126, b: 150 } : { r: 38, g: 42, b: 66 };
const bg = await sharp({ create: { width: cols * cw, height: rows * ch, channels: 3, background: bgColor } }).png().toBuffer();
const labelFill = args.bg === 'light' ? '#1c2030' : '#ffffff';
const labels = Buffer.from(
  `<svg width="${cols * cw}" height="${rows * ch}" xmlns="http://www.w3.org/2000/svg">` +
    files
      .map((f, i) => {
        const spec = meta.find((m) => m.id === f.replace('.png', ''));
        const name = spec ? spec.file : f.replace('.png', '');
        return `<text x="${(i % cols) * cw + 10}" y="${Math.floor(i / cols) * ch + ch - 8}" fill="${labelFill}" font-size="12" font-family="Consolas, monospace">${name}</text>`;
      })
      .join('') +
    '</svg>'
);
await sharp(bg).composite([...comps, { input: labels, left: 0, top: 0 }]).png().toFile(out);
console.log('sheet', out, files.length, 'files', cols * cw, 'x', rows * ch);
