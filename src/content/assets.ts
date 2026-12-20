export interface AssetRef {
  id: string;
  label: string;
  src: string;
  subtitle?: string;
}

export const OPENING_ASSETS = {
  background: '/assets-opt/fluffy/bg-clouds-fluffy.webp',
  envelope: '/assets-opt/fluffy/envelope-fluffy-jc-closed.webp',
  envelopeOpen: '/assets-opt/fluffy/envelope-fluffy-jc-open.webp',
  heartCharm: '/assets-opt/fluffy/heart-plush-charm.webp',
  maleChibi: '/assets-opt/characters/male/CHAR_MALE_CHIBI_01.webp',
  femaleChibi: '/assets-opt/characters/female/CHAR_FEMALE_CHIBI_01.webp',
} as const;

export const CHARACTER_MODELS = {
  juan: {
    glb: '/assets/characters/juan.glb',
    hasGlb: false,
    standee: '/assets-opt/characters/male/CHAR_MALE_GOTHIC_01.webp',
    portrait: '/assets-opt/characters/male/CHAR_MALE_GOTHIC_01.webp',
    label: 'Juan',
  },
  cina: {
    glb: '/assets/characters/cina.glb',
    hasGlb: false,
    standee: '/assets-opt/characters/female/CHAR_FEMALE_GOTHIC_01.webp',
    portrait: '/assets-opt/characters/female/CHAR_FEMALE_GOTHIC_01.webp',
    label: 'Cina',
  },
} as const;

export const BACKDROP_ASSETS = {
  clouds: '/assets-opt/fluffy/bg-clouds-fluffy.webp',
  aerial: '/assets-opt/keyframes/SHOT_1_1_AERIAL.webp',
  path: '/assets-opt/keyframes/SHOT_1_2_STONE_PATH.webp',
} as const;

export const PROP_URLS = {
  portal: '/assets-opt/props/PROP_PORTAL_RING.webp',
  heart: '/assets-opt/props/PROP_GLASS_HEART.webp',
  gift: '/assets-opt/props/PROP_GIFT_BOX.webp',
  giftCluster: '/assets-opt/props/PROP_GIFT_CLUSTER_PASTEL.webp',
  cake: '/assets-opt/props/PROP_BIRTHDAY_CAKE.webp',
  crystal: '/assets-opt/props/PROP_CRYSTAL.webp',
  orbs: '/assets-opt/props/PROP_ORBS_CLUSTER.webp',
  balloonBouquet: '/assets-opt/props/PROP_BALLOON_BOUQUET_21.webp',
  balloonStar: '/assets-opt/props/PROP_BALLOON_STAR_PINK.webp',
  balloonHeart: '/assets-opt/props/PROP_BALLOON_HEART_TEAL.webp',
  confetti: '/assets-opt/props/PROP_CONFETTI_RIBBONS.webp',
  partyHat: '/assets-opt/props/PROP_PARTY_HAT.webp',
  heartCharm: '/assets-opt/fluffy/heart-plush-charm.webp',
} as const;

export const AUDIO_TRACKS = {
  /** Lagu intro di halaman amplop & surat (Merry Go Round of Life piano) */
  intro: '/audio/intro.mp3',
  /** Lagu romantis utama di dalam 9 bab (Barasuara - Terbuang Dalam Waktu Lo-Fi Remix) */
  story: '/audio/romantic-story.mp3',
} as const;

const MEMORY_CAPTIONS: string[] = [
  'lucu banget di sini ♡',
  'yang bikin aku kangen terus',
  'senyum kamu juara sih',
  'momen paling manis ✨',
  'si paling gemesin',
  'pengin ketemu langsung deh',
  'Juan ganteng kan',
  'kalo rambut gimbal mode buaya',
  'kangen yapping bareng kamu',
  'si bawel kesayangan ♡',
  'manjanya nggak pernah hilang',
  'tiap hari makin sayang',
  'bikin lupa capek banget',
  'saking ga ada foto ber 2 aku buat pake AI',
  'sexy pol, nggak ada obat',
  'selalu jadi favorit aku',
  'kalo depan muka pen aku cubit pipinya',
  'kapan nih foto bareng? ♡',
  'nambah satu kenangan lagi',
  'bahagia terus ya, Cina',
  '21 tahun makin bersinar',
  'selamanya jadi kesayangan ♡',
];

export const PHOTO_ASSETS: AssetRef[] = Array.from({ length: 22 }, (_, i) => {
  const num = String(i + 1).padStart(2, '0');
  return {
    id: `mem-${num}`,
    label: MEMORY_CAPTIONS[i] ?? `Kenangan ${num}`,
    src: `/images/memories/mem-${num}.webp`,
  };
});
