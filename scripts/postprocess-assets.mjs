// Post-processes raw harness renders into public/assets, builds manifest.json and both ZIPs.
// Usage: node scripts/postprocess-assets.mjs
import { createReadStream, createWriteStream, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { copyFile, mkdir, open, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { writeSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { Zip, ZipPassThrough } from 'fflate';

const ROOT = process.cwd();
const RAW = path.join(ROOT, '.render-output');
const ASSETS = path.join(ROOT, 'public', 'assets');
const REDO_RAW = path.join(ROOT, '.render-processed');

const meta = JSON.parse(readFileSync(path.join(RAW, 'meta.json'), 'utf8'));

/* ------------------------------------------------------------------ */
/*  Descriptions (Indonesian)                                          */
/* ------------------------------------------------------------------ */

const SCENES = [
  'scene-01-awakening',
  'scene-02-portal',
  'scene-03-two-souls',
  'scene-04-birthday-moment',
  'scene-05-galaxy',
  'scene-06-dimensions',
  'scene-07-final-light',
];
const ALL = SCENES;
const AWAKEN = ['scene-01-awakening', 'scene-03-two-souls', 'scene-04-birthday-moment', 'scene-05-galaxy', 'scene-06-dimensions', 'scene-07-final-light'];

const CATEGORY = {
  'characters/male': 'karakter-pria',
  'characters/female': 'karakter-wanita',
  'characters/couple': 'pasangan',
  'characters/expressions': 'ekspresi',
  'quantum/portals': 'portal-kuantum',
  'quantum/particles': 'partikel-kuantum',
  'quantum/objects': 'objek-kuantum',
  'quantum/environments': 'lingkungan-kuantum',
  birthday: 'ulang-tahun',
  backgrounds: 'latar-belakang',
  decorative: 'dekoratif',
};

const COUPLE_INFO = {
  STANDING: ['Berdiri berdampingan sebagai pasangan di tengah panggung kosmik dengan cahaya lembut dari samping.', ['scene-01-awakening', 'scene-03-two-souls']],
  LOOKING_AT_EACH_OTHER: ['Cina dan Bewok saling menatap dari dua sisi, seolah berbicara tanpa kata di antara bintang.', ['scene-03-two-souls', 'scene-06-dimensions']],
  HOLDING_HANDS: ['Menggandeng tangan dengan pose hangat, dikelilingi percikan cahaya dan ornamen hati.', ['scene-03-two-souls', 'scene-05-galaxy', 'scene-06-dimensions']],
  WALKING: ['Berjalan bersama menyusuri lantai cahaya, langkah seirama menuju horizon.', ['scene-05-galaxy', 'scene-06-dimensions']],
  HUGGING: ['Berpelukan mesra dengan kepala saling bersandar dan hati melayang di atas mereka.', ['scene-03-two-souls', 'scene-06-dimensions', 'scene-07-final-light']],
  SITTING: ['Duduk berdua di atas bangku kosmik dengan pose santai dan senyum hangat.', ['scene-04-birthday-moment', 'scene-05-galaxy']],
  ROMANTIC: ['Pose romantis dengan buket bunga, hati bercahaya, dan suasana senja ungu.', ['scene-03-two-souls', 'scene-06-dimensions', 'scene-07-final-light']],
  FLOATING: ['Melayang di depan cincin portal bercahaya, kaki menggantung di antara bintang.', ['scene-02-portal', 'scene-03-two-souls']],
  BACK_TO_BACK: ['Punggung membelakangi satu sama lain sambil tetap saling menggenggam tangan, memandang semesta yang berbeda.', ['scene-03-two-souls', 'scene-06-dimensions']],
  LOOKING_AT_CAMERA: ['Berpose bersama menghadap kamera dengan ekspresi cerah seolah sedang berfoto kenangan.', ['scene-01-awakening', 'scene-04-birthday-moment', 'scene-05-galaxy']],
  CELEBRATING_BIRTHDAY: ['Merayakan ulang tahun dengan topi pesta, balon, dan hati yang melayang di atas kepala.', ['scene-04-birthday-moment']],
  HOLDING_CAKE: ['Bersama-sama memegang kue ulang tahun bertingkat dengan lilin menyala dan balon di sekelilingnya.', ['scene-04-birthday-moment']],
  SURROUNDED_BY_PARTICLES: ['Dikelilingi partikel cahaya, kristal, dan hati kecil yang melayang di orbit sekeliling tubuh mereka.', ['scene-03-two-souls', 'scene-05-galaxy', 'scene-07-final-light']],
  INSIDE_QUANTUM_PORTAL: ['Berdiri di depan pusaran portal kuantum raksasa dengan cincin energi bercahaya di belakang.', ['scene-02-portal', 'scene-06-dimensions']],
  ROMANTIC_FINAL: ['Pose penutup: berpegangan tangan di bawah gerbang cahaya keemasan dengan hati besar di antara mereka.', ['scene-07-final-light']],
};

const POSE_INFO = {
  STANDING_01: ['Berdiri tegak menghadap kamera dengan tatapan tenang dan senyum tipis.'],
  STANDING_SIDE_02: ['Berdiri menyamping tiga perempat, memperlihatkan siluet hoodie bear dan pose santai.'],
  STANDING_BACK_03: ['Berdiri membelakangi kamera, memperlihatkan bagian belakang hoodie dan telinga bear.'],
  WALKING_04: ['Sedang melangkah santai dengan satu kaki di depan dan ayunan tangan alami.'],
  SITTING_05: ['Duduk bersila dengan tangan bertumpu di pangkuan dan ekspresi rileks.'],
  FLOATING_06: ['Melayang di udara dengan kaki sedikit terangkat dan lengan terbuka ringan.'],
  LOOKING_AT_PARTNER_07: ['Menoleh ke samping dengan tatapan lembut, seolah menatap pasangannya.'],
  HOLDING_FLOWERS_08: ['Menggenggam buket bunga mawar di depan dada dengan wajah tersipu senang.'],
  ROMANTIC_09: ['Pose romantis dengan tangan di dekat dada dan kepala sedikit dimiringkan.'],
  HAPPY_10: ['Tersenyum lebar ceria dengan kedua tangan terangkat gembira.'],
  CUTE_11: ['Pose menggemaskan dengan kepala miring dan tangan di pipi.'],
  SURPRISED_12: ['Terkejut dengan mata membelalak dan kedua tangan terangkat ke samping.'],
  WAVING_13: ['Melambaikan satu tangan dengan senyum ramah ke arah kamera.'],
  LOOKING_UPWARD_14: ['Mendongak ke atas dengan kekaguman, seolah menatap bintang atau kembang api.'],
  REACHING_HAND_15: ['Mengulurkan satu tangan ke depan, seolah mengajak atau meraih tangan pasangannya.'],
};

const BG_INFO = {
  BG_01_QUANTUM_AWAKENING: ['Latar fajar kuantum: celah cahaya biru keemasan membelah horizon lautan kaca di bawah langit nebula dan bintang.', ['scene-01-awakening']],
  BG_02_QUANTUM_PORTAL: ['Latar portal raksasa: cincin energi ungu-biru dengan pusaran spiral dan pantulan cahaya di bawahnya, sisi kiri dibiarkan tenang untuk teks.', ['scene-02-portal']],
  BG_03_TWO_SOULS_ONE_UNIVERSE: ['Dua bintang jiwa—hangat dan dingin—terhubung pita cahaya dan konstelasi hati di langit ungu.', ['scene-03-two-souls']],
  BG_04_BIRTHDAY_MOMENT: ['Latar pesta ulang tahun: bokeh hangat, lampu hias menggantung, balon, dan konfeti berwarna-warni.', ['scene-04-birthday-moment']],
  BG_05_OUR_LITTLE_GALAXY: ['Galaksi spiral raksasa di langit malam, planet kecil bercincin, bulan, dan komet melintas.', ['scene-05-galaxy']],
  BG_06_LOVE_THROUGH_DIMENSIONS: ['Galeri pintu-pintu kaca bercahaya yang berjajar menuju titik cahaya di kejauhan, seolah menembus dimensi.', ['scene-06-dimensions']],
  BG_07_THE_FINAL_LIGHT: ['Cahaya terang keemasan dengan sinar memancar, cincin halo, dan hati-hati kecil yang naik perlahan.', ['scene-07-final-light']],
  QUANTUM_ENV_DIMENSIONAL_PORTAL_01: ['Lingkungan di dalam portal: gerbang-gerbang cahaya konsentris melesat ke arah penonton dengan partikel kecepatan.', ['scene-02-portal', 'scene-06-dimensions']],
  QUANTUM_ENV_DIMENSIONAL_PORTAL_02: ['Galeri dimensi: beberapa portal kaca melayang di kedalaman berbeda dengan pusaran warna-warni.', ['scene-02-portal', 'scene-06-dimensions']],
  QUANTUM_ENV_COSMIC_TUNNEL_01: ['Terowongan kosmik: tabung-tabung cahaya konsentris dan garis cahaya melesat menuju bintang jauh.', ['scene-02-portal', 'scene-06-dimensions', 'scene-07-final-light']],
};

const OBJECT_DESC = {
  QUANTUM_ORB_01: 'Orb kuantum tunggal dengan inti bercahaya biru kehijauan dan lapisan kaca transparan.',
  QUANTUM_ORB_02: 'Orb kuantum warna lavender-ungu dengan kilau pelangi di permukaannya.',
  QUANTUM_IRIDESCENT_SPHERE_01: 'Bola iridesen dengan pantulan warna pelangi ungu, biru, dan emas.',
  QUANTUM_LIQUID_GLASS_01: 'Gumpalan kaca cair organik transparan dengan lekukan lembut dan kilau cahaya.',
  QUANTUM_GLASS_PANEL_01: 'Panel kaca melayang berbentuk persegi panjang dengan tepi bercahaya dan efek buram.',
  QUANTUM_ENERGY_RING_01: 'Cincin energi bercahaya dengan tekstur berdenyut dan partikel di sepanjang lingkarannya.',
  QUANTUM_SCULPTURE_01: 'Patung abstrak 3D dengan lekukan likuid dan kilau logam pelangi.',
  QUANTUM_ORGANIC_SHAPE_01: 'Bentuk organik transparan seperti tetesan air raksasa dengan pantulan lembut.',
  QUANTUM_CRYSTAL_02: 'Kluster kristal kuarsa ungu-biru yang tumbuh dari dasar kaca.',
  QUANTUM_HEART_02: 'Hati kaca 3D dengan inti bercahaya merah muda keemasan.',
  QUANTUM_PLATFORM_01: 'Platform/panggung kaca melayang dengan cincin cahaya di bawahnya untuk memajang karakter.',
  QUANTUM_PORTAL_02: 'Portal cincin dengan pusaran biru kehijauan dan empat lapis cincin logam bercahaya.',
  QUANTUM_PORTAL_03: 'Portal pusaran penuh dengan pusat putih terang dan lengan spiral ungu-biru.',
  QUANTUM_PARTICLES_01: 'Sebaran partikel debu bintang kecil dengan berbagai ukuran dan warna.',
  QUANTUM_PARTICLES_02: 'Partikel bokeh bercahaya besar dengan lingkaran cahaya lembut.',
  QUANTUM_PARTICLES_03: 'Hati-hati bercahaya kecil yang tersebar acak untuk ornamen cinta.',
  QUANTUM_PARTICLES_04: 'Kilau bintang empat sudut (sparkle) dengan warna pelangi.',
  QUANTUM_STARFIELD_01: 'Medan bintang penuh dengan nebula samar dan bintang terang.',
  QUANTUM_LIGHT_TRAIL_01: 'Jejak cahaya melengkung seperti pita yang melesat di ruang angkasa.',
  QUANTUM_COSMIC_ENERGY_01: 'Aliran energi kosmik berupa pita-pita cahaya berlapis warna ungu, biru, dan emas.',
  BIRTHDAY_BALLOONS_01: 'Sekelompok balon warna-warni dengan tali melengkung.',
  BIRTHDAY_GLOW_01: 'Cahaya latar hangat keemasan untuk suasana pesta.',
  BIRTHDAY_CONFETTI_01: 'Serpihan konfeti warna-warni yang beterbangan.',
  BIRTHDAY_DECORATIONS_01: 'Rangkaian bendera hias segitiga (bunting) warna-warni.',
  BIRTHDAY_DECORATIONS_02: 'Umbul-umbul dan pita melengkung warna-warni untuk dekorasi pesta.',
  DECO_VIGNETTE_01: 'Bingkai vignette gelap di sekeliling layar untuk memperkuat fokus sinematik.',
  DECO_LENS_FLARE_01: 'Kilau lensa sinematik dengan garis cahaya mendatar.',
  DECO_LIGHT_LEAK_01: 'Kebocoran cahaya hangat-oranye di tepi layar seperti film analog.',
  DECO_FILM_GRAIN_01: 'Tekstur butiran film halus untuk lapisan akhir sinematik.',
  DECO_CONSTELLATION_01: 'Garis konstelasi bintang yang terhubung membentuk pola hati.',
};

function poseInfo(kind, key) {
  const parts = key.split('_');
  const suffix = parts.slice(-2).join('_');
  const info = POSE_INFO[suffix];
  const name = kind === 'male' ? 'Bewok' : 'Cina';
  const desc = info ? info[0] : 'Pose karakter.';
  const extra = suffix.startsWith('FLOATING') || suffix.startsWith('LOOKING_UPWARD') ? ['scene-02-portal', ...AWAKEN] : AWAKEN;
  return [`Karakter ${name} (hoodie bear, outfit Kalcer): ${desc.charAt(0).toLowerCase() + desc.slice(1)}`, extra];
}

function exprInfo(key) {
  const m = key.match(/^EXPR_(MALE|FEMALE)_([A-Z]+)/);
  const who = m?.[1] === 'MALE' ? 'Bewok' : 'Cina';
  const map = {
    HAPPY: 'wajah ceria tersenyum lebar dengan mata berbinar',
    CUTE: 'wajah menggemaskan dengan pipi merona dan mata berkilau',
    SURPRISED: 'wajah terkejut dengan mata membelakangi dan mulut membentuk O',
    ROMANTIC: 'wajah romantis dengan tatapan lembut dan pipi merona',
  };
  return [`Close-up ekspresi ${who}: ${map[m?.[2] || ''] || 'ekspresi wajah'}.`, ['scene-01-awakening', 'scene-03-two-souls', 'scene-04-birthday-moment', 'scene-06-dimensions', 'scene-07-final-light']];
}

const THEME_LABEL = {
  ANGEL_DEMON: 'Angel & Demon', BATIK: 'Batik', BEAR: 'Bear Hoodie', BRITISH: 'Red Beret', BRITISH_ZEPETO: 'Red Beret',
  CHIBI_CART: 'Chibi Cart', GOTHIC_FLAME: 'Gothic Flame', MANGA: 'Manga', SNOWMAN: 'Snowman', Y2K_EDGY: 'Y2K Edgy',
  Y2K_ZEPETO: 'Y2K Edgy', ANGEL: 'Angel & Demon', DEMON: 'Angel & Demon', BEAR_STAND: 'Bear Hoodie', BEAR_PEACE: 'Bear Hoodie',
  BEAR_CHIN: 'Bear Hoodie', GOTHIC_FLAME_2: 'Gothic Flame',
};

function themeFromFile(file) {
  for (const t of ['ANGEL_DEMON', 'GOTHIC_FLAME', 'CHIBI_CART', 'BEAR_PEACE', 'BEAR_STAND', 'BEAR_CHIN', 'Y2K_ZEPETO', 'Y2K_EDGY', 'BRITISH_ZEPETO', 'SNOWMAN', 'MANGA', 'BATIK', 'BEAR', 'DEMON', 'ANGEL']) {
    if (file.includes(`_${t}_`)) return THEME_LABEL[t];
  }
  return null;
}

function describe(spec) {
  const base = spec.file.replace(/\.(png|jpg)$/i, '');
  if (spec.dir === 'characters/couple') {
    const k = base.replace(/^COUPLE_/, '').replace(/_01$/, '');
    const i = COUPLE_INFO[k];
    if (i) return i;
    const theme = themeFromFile(spec.file);
    const who = /GOTHIC|Y2K|ANGEL|DEMON/.test(spec.file) ? 'Cina & Bewok' : 'Cina & Bewok';
    return [`Pasangan ${who} dengan tema ${theme || 'alternatif'}: berpose berdampingan sebagai satu pasangan yang serasi.`, ['scene-01-awakening', 'scene-03-two-souls', 'scene-05-galaxy', 'scene-06-dimensions']];
  }
  if (spec.dir === 'characters/male') {
    if (!/^CHAR_MALE_[A-Z_]+_\d+$/.test(base) || /_BEAR_|_DEMON_|_MANGA_|_GOTHIC_|_SNOWMAN_|_BRITISH_|_Y2K_/.test(base) && !/^\d+_/.test(base)) return null;
    return poseInfo('male', base.replace(/^CHAR_MALE_/, ''));
  }
  if (spec.dir === 'characters/female') {
    if (!/^CHAR_FEMALE_[A-Z_]+_\d+$/.test(base)) return null;
    return poseInfo('female', base.replace(/^CHAR_FEMALE_/, ''));
  }
  if (spec.dir === 'characters/expressions') return exprInfo(base);
  if (spec.dir === 'backgrounds') return BG_INFO[base] || null;
  if (spec.dir === 'quantum/environments') return BG_INFO[base] || null;
  if (OBJECT_DESC[base]) return [OBJECT_DESC[base], /PORTAL/.test(base) ? ['scene-02-portal', 'scene-06-dimensions'] : /PARTICLES|STARFIELD|TRAIL|COSMIC/.test(base) ? ALL : ['scene-02-portal', 'scene-03-two-souls', 'scene-05-galaxy', 'scene-06-dimensions', 'scene-07-final-light']];
  return null;
}

function describeExisting(relPath, file) {
  const base = file.replace(/\.png$/i, '');
  const theme = themeFromFile(file) || 'tema';
  if (relPath.startsWith('characters/couple/')) {
    return [`Pasangan ${theme}: Cina & Bewok dalam satu frame berpose bersama dengan outfit serasi tema ${theme}.`, ['scene-01-awakening', 'scene-03-two-souls', 'scene-05-galaxy', 'scene-06-dimensions']];
  }
  if (relPath.startsWith('characters/female/')) {
    return [`Karakter Cina (female) dengan outfit tema ${theme}, berdiri sebagai avatar tunggal berlatar transparan.`, ['scene-01-awakening', 'scene-03-two-souls', 'scene-04-birthday-moment', 'scene-05-galaxy', 'scene-06-dimensions', 'scene-07-final-light']];
  }
  if (relPath.startsWith('characters/male/')) {
    return [`Karakter Bewok (male) dengan outfit tema ${theme}, berdiri sebagai avatar tunggal berlatar transparan.`, ['scene-01-awakening', 'scene-03-two-souls', 'scene-04-birthday-moment', 'scene-05-galaxy', 'scene-06-dimensions', 'scene-07-final-light']];
  }
  if (relPath.startsWith('quantum/objects/QUANTUM_PORTAL')) {
    return ['Portal kuantum berbentuk cincin bercahaya dengan pusaran energi di tengahnya.', ['scene-02-portal', 'scene-06-dimensions']];
  }
  if (relPath.startsWith('quantum/objects/')) {
    const map = {
      QUANTUM_CRYSTAL_01: 'Kluster kristal kuantum transparan dengan pantulan biru-ungu.',
      QUANTUM_HEART_01: 'Hati kuantum kaca 3D dengan inti cahaya merah muda.',
      QUANTUM_ORB_CLUSTER_01: 'Kluster orb kaca transparan dengan inti bercahaya warna-warni.',
    };
    return [map[base] || 'Objek kuantum dekoratif 3D.', ['scene-02-portal', 'scene-03-two-souls', 'scene-05-galaxy', 'scene-06-dimensions', 'scene-07-final-light']];
  }
  if (file.startsWith('QUANTUM_PORTAL')) {
    return ['Portal kuantum utama berbentuk cincin bercahaya dengan pusaran energi biru-ungu.', ['scene-02-portal', 'scene-06-dimensions']];
  }
  if (file === 'BIRTHDAY_CAKE_01.png') return ['Kue ulang tahun bertingkat dengan frosting krem, lilin menyala, dan hiasan buah.', ['scene-04-birthday-moment']];
  if (file === 'BIRTHDAY_GIFT_01.png') return ['Kotak kado ulang tahun dengan pita besar dan hiasan pesta.', ['scene-04-birthday-moment']];
  return ['Aset visual Our Little Universe.', ALL];
}

/* ------------------------------------------------------------------ */
/*  1. Process fresh renders                                           */
/* ------------------------------------------------------------------ */

await mkdir(REDO_RAW, { recursive: true });
const entries = [];
const newRawByRel = new Map();

for (const spec of meta) {
  const rawPath = path.join(RAW, `${spec.id}.png`);
  if (!existsSync(rawPath)) throw new Error(`Missing raw render: ${rawPath}`);
  const destRel = `${spec.dir}/${spec.file}`;
  const destAbs = path.join(ASSETS, destRel);
  await mkdir(path.dirname(destAbs), { recursive: true });

  if (spec.format === 'jpg') {
    await sharp(rawPath)
      .resize(spec.width, spec.height, { fit: 'cover' })
      .jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: '4:4:4' })
      .toFile(destAbs);
  } else if (spec.fit === 'cutout') {
    let img = sharp(rawPath);
    const meta0 = await img.metadata();
    const pad = Math.round(Math.max(meta0.width, meta0.height) * 0.035);
    // trim transparent border, then pad back with breathing room; cap huge renders
    let buf = await sharp(rawPath)
      .trim({ threshold: 6 })
      .png({ compressionLevel: 9 })
      .toBuffer({ resolveWithObject: true });
    let w = buf.info.width;
    let h = buf.info.height;
    let pipeline = sharp(buf.data).extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } });
    const maxSide = spec.dir === 'characters' ? 1400 : 1800;
    if (Math.max(w + pad * 2, h + pad * 2) > maxSide) {
      pipeline = pipeline.resize({ width: w + pad * 2, height: h + pad * 2, fit: 'inside' });
      if (h > w) {
        pipeline = sharp(buf.data)
          .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
          .resize({ height: maxSide, withoutEnlargement: true });
      }
    }
    await pipeline.png({ compressionLevel: 9, effort: 8 }).toFile(destAbs);
  } else {
    // full-frame transparent 2D overlays: keep canvas size, just optimise
    await sharp(rawPath).png({ compressionLevel: 9, effort: 8 }).toFile(destAbs);
  }

  const desc = describe(spec);
  if (!desc) throw new Error(`No description rule for ${destRel}`);
  const md = await sharp(destAbs).metadata();
  const st = await stat(destAbs);
  entries.push({
    id: spec.id,
    file: spec.file,
    category: CATEGORY[spec.dir] || spec.dir,
    dir: spec.dir,
    path: `/assets/${destRel}`,
    downloadPath: `/assets/${destRel}`,
    description: desc[0],
    sceneUsage: desc[1],
    width: md.width,
    height: md.height,
    format: spec.format,
    bytes: st.size,
    source: 'render-3d/2d-procedural',
  });
  newRawByRel.set(destRel, true);
}

/* ------------------------------------------------------------------ */
/*  2. Merge existing audited assets                                   */
/* ------------------------------------------------------------------ */

async function walk(dir, out = []) {
  for (const d of await readdir(dir, { withFileTypes: true })) {
    if (d.name.startsWith('_') || d.name === 'node_modules') continue;
    const p = path.join(dir, d.name);
    if (d.isDirectory()) await walk(p, out);
    else out.push(p);
  }
  return out;
}

const existingFiles = await walk(ASSETS);
for (const abs of existingFiles) {
  const rel = path.relative(ASSETS, abs).replace(/\\/g, '/');
  if (rel === 'manifest.json' || newRawByRel.has(rel)) continue;
  if (!/\.(png|jpe?g|webp)$/i.test(rel)) continue;
  const dir = path.posix.dirname(rel);
  const file = path.posix.basename(rel);
  const md = await sharp(abs).metadata();
  const st = await stat(abs);
  const d = describeExisting(rel, file);
  entries.push({
    id: 'existing-' + file.replace(/\.[a-z]+$/i, '').toLowerCase().replace(/_/g, '-'),
    file,
    category: CATEGORY[dir] || dir,
    dir,
    path: `/assets/${rel}`,
    downloadPath: `/assets/${rel}`,
    description: d[0],
    sceneUsage: d[1],
    width: md.width,
    height: md.height,
    format: md.format === 'jpeg' ? 'jpg' : md.format,
    bytes: st.size,
    source: 'existing-audited',
  });
}

entries.sort((a, b) => a.dir.localeCompare(b.dir) || a.file.localeCompare(b.file));

/* ------------------------------------------------------------------ */
/*  3. Manifest                                                        */
/* ------------------------------------------------------------------ */

const counts = {};
for (const e of entries) counts[e.category] = (counts[e.category] || 0) + 1;

const manifest = {
  project: 'Our Little Universe — Quantum Love (Cina & Bewok · 22.12.2026)',
  generatedAt: new Date().toISOString(),
  note: 'Aset baru (source: render-3d/2d-procedural) dibuat secara prosedural sebagai render 3D Three.js dan lukisan kanvas 2D karena semua kanal AI image generator tidak tersedia saat pembuatan. Aset lama yang lolos audit dipertahankan (source: existing-audited).',
  naming: 'CHAR_{MALE|FEMALE}_<POSE>_NN.png · EXPR_{MALE|FEMALE}_<EMOTION>_01.png · COUPLE_<POSE>_01.png · QUANTUM_<JENIS>_NN.png · BIRTHDAY_<JENIS>_NN.png · BG_0N_<TEMA>.jpg · QUANTUM_ENV_<TEMA>_NN.jpg · DECO_<JENIS>_NN.png',
  zip: { file: 'quantum-love-assets.zip', path: '/quantum-love-assets.zip' },
  totals: {
    files: entries.length,
    bytes: entries.reduce((s, e) => s + e.bytes, 0),
    png: entries.filter((e) => e.format === 'png').length,
    jpg: entries.filter((e) => e.format === 'jpg').length,
    byCategory: counts,
  },
  assets: entries,
};

const manifestText = JSON.stringify(manifest, null, 2);
await writeFile(path.join(ASSETS, 'manifest.json'), manifestText);

/* ------------------------------------------------------------------ */
/*  4. ZIP (stored, uncompressed entries; PNG/JPG already compressed)  */
/* ------------------------------------------------------------------ */

async function buildZip(zipPath) {
  await rm(zipPath, { force: true });
  const fh = await open(zipPath, 'w');
  const fd = fh.fd;
  let written = 0;
  let zipError = null;
  const zip = new Zip((err, data) => {
    if (err) {
      zipError = err;
      return;
    }
    if (data && data.length) {
      let off = 0;
      while (off < data.length) off += writeSync(fd, data, off, data.length - off);
      written += data.length;
    }
  });

  const pushBytes = (name, bytes) => {
    const entry = new ZipPassThrough(name);
    zip.add(entry);
    entry.push(bytes, true);
  };

  pushBytes('manifest.json', Buffer.from(manifestText, 'utf8'));
  pushBytes('README.txt', Buffer.from(zipReadme(), 'utf8'));
  for (const e of entries) {
    const abs = path.join(ROOT, 'public', e.path);
    const entry = new ZipPassThrough(`assets/${e.path.replace(/^\/assets\//, '')}`);
    zip.add(entry);
    for await (const chunk of createReadStream(abs)) entry.push(chunk, false);
    entry.push(new Uint8Array(0), true);
  }
  zip.end();
  await new Promise((r) => setTimeout(r, 100));
  await fh.sync().catch(() => {});
  await fh.close();
  if (zipError) throw zipError;
  return written;
}

function zipReadme() {
  const lines = [
    'OUR LITTLE UNIVERSE — QUANTUM LOVE ASSET PACK',
    'Untuk Cina, dari Bewok · 22.12.2026',
    '',
    `Total file aset: ${entries.length} (PNG: ${manifest.totals.png}, JPG: ${manifest.totals.jpg})`,
    '',
    'Struktur folder di dalam ZIP:',
    '  manifest.json   Daftar lengkap file, kategori, deskripsi, dan pemakaian scene',
    '  assets/characters/male/       Karakter pria (Bewok) — 15 pose',
    '  assets/characters/female/     Karakter wanita (Cina) — 15 pose',
    '  assets/characters/couple/     Pasangan Cina & Bewok — 15 pose + 9 tema lama',
    '  assets/characters/expressions/ Close-up ekspresi — 8 file',
    '  assets/quantum/objects/       Orb, kristal, hati, kaca cair, dll.',
    '  assets/quantum/portals/       Portal kuantum',
    '  assets/quantum/particles/     Partikel, bintang, jejak cahaya, energi kosmik',
    '  assets/quantum/environments/  Latar lingkungan 3D (JPG)',
    '  assets/birthday/              Kue, kado, balon, dekorasi, konfeti, glow',
    '  assets/backgrounds/          7 latar belakang scene utama (JPG 1920×1080)',
    '  assets/decorative/            Vignette, lens flare, light leak, film grain, konstelasi',
    '',
    'Catatan: seluruh aset PNG karakter/objek memiliki latar transparan.',
    'Aset baru dibuat secara prosedural (render 3D Three.js + kanvas 2D), bukan keluaran AI image generator.',
  ];
  return lines.join('\n');
}

const pubZip = path.join(ROOT, 'public', 'quantum-love-assets.zip');
const t0 = Date.now();
const zipBytes = await buildZip(pubZip);
await copyFile(pubZip, path.join(ROOT, 'quantum-love-assets.zip'));
console.log(`manifest: ${entries.length} files (${manifest.totals.png} png, ${manifest.totals.jpg} jpg), total ${(manifest.totals.bytes / 1048576).toFixed(1)} MB`);
console.log(`zip: ${(zipBytes / 1048576).toFixed(1)} MB in ${((Date.now() - t0) / 1000).toFixed(1)}s -> public/quantum-love-assets.zip + ./quantum-love-assets.zip`);
for (const [k, v] of Object.entries(counts)) console.log(`  ${k}: ${v}`);
