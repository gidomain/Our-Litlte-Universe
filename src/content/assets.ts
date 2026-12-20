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
  /** Lagu intro di halaman amplop & surat (ganti ke '/audio/intro.mp3' saat file baru diunggah) */
  intro: '/audio/our-story.mp3',
  /** Lagu romantis utama di dalam 9 bab (ganti ke '/audio/romantic-story.mp3' saat file baru diunggah) */
  story: '/audio/our-story.mp3',
} as const;

export const PHOTO_ASSETS: AssetRef[] = [
  { id: 'mem-1', label: 'Velrosa Days', subtitle: 'Awal Mabar', src: '/images/placeholders/image_1.webp' },
  { id: 'mem-2', label: 'Suara Kamu', subtitle: 'Call Panjang', src: '/images/placeholders/image_2.webp' },
  { id: 'mem-3', label: 'Cerita Malam', subtitle: 'Yapping Harian', src: '/images/placeholders/image_3.webp' },
  { id: 'mem-4', label: 'Kita Berdua', subtitle: 'Setahun Lebih', src: '/images/placeholders/image_4.webp' },
  { id: 'mem-5', label: 'Harapan 21', subtitle: '22.12.2026', src: '/images/placeholders/image_5.webp' },
  { id: 'mem-6', label: 'Nanti Ketemu', subtitle: 'Di Dunia Nyata', src: '/images/placeholders/image_6.webp' },
];
