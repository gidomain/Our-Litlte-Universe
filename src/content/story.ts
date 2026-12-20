import { BACKDROP_ASSETS, PROP_URLS } from './assets';

export type CharacterAction = 'idle' | 'walk' | 'wave' | 'approach' | 'hug' | 'celebrate';

export interface WorldPropPlacement {
  src: string;
  offset: [number, number, number];
  scale: number;
  floatAmp?: number;
  floatSpeed?: number;
}

export interface StoryChapter {
  id: string;
  label: string;
  title: string;
  story: string;
  tone: 'light' | 'dark';
  backdrop: string;
  /** World-space center of this chapter station */
  station: [number, number, number];
  /** Camera offset relative to station [x, y, z] */
  camOffset: [number, number, number];
  /** Look-at offset relative to station [x, y, z] */
  lookOffset: [number, number, number];
  /** Visual accent color for lighting/fog blend */
  fogColor: string;
  skyTop: string;
  skyBottom: string;
  couplePortrait: string;
  soloLeft?: string;
  soloRight?: string;
  action: CharacterAction;
  props: WorldPropPlacement[];
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'ch-chibi',
    label: 'BAB 01 · AWAL DI ROBLOX',
    title: 'Semua Bermula di Velrosa',
    story:
      'Siapa sangka pertemuan kita berawal dari Roblox. Mabar bersama di komunitas Velrosa, lalu pelan-pelan menjadi begitu dekat.',
    tone: 'dark',
    backdrop: BACKDROP_ASSETS.aerial,
    station: [0, 0, 0],
    camOffset: [0, 3.6, 12.2],
    lookOffset: [0, 1.8, 0],
    fogColor: '#dfd1b8',
    skyTop: '#d7e2ec',
    skyBottom: '#f2dec0',
    couplePortrait: '/assets-opt/characters/couple/COUPLE_CHIBI_01.webp',
    soloLeft: '/assets-opt/characters/male/CHAR_MALE_CHIBI_01.webp',
    soloRight: '/assets-opt/characters/female/CHAR_FEMALE_CHIBI_01.webp',
    action: 'wave',
    props: [
      { src: PROP_URLS.portal, offset: [0, 2.3, -2.6], scale: 4.8, floatAmp: 0.14, floatSpeed: 0.9 },
      { src: PROP_URLS.balloonStar, offset: [-4.6, 3.4, 2.0], scale: 1.9, floatAmp: 0.25, floatSpeed: 1.2 },
      { src: PROP_URLS.balloonHeart, offset: [4.8, 3.2, 1.8], scale: 1.9, floatAmp: 0.22, floatSpeed: 1.05 },
      { src: PROP_URLS.confetti, offset: [0, 4.8, -2.2], scale: 6.2, floatAmp: 0.08, floatSpeed: 0.6 },
    ],
  },
  {
    id: 'ch-bear',
    label: 'BAB 02 · SETAHUN LEBIH',
    title: 'Bawel, Yapping, dan Manja',
    story:
      'Tak terasa sudah lebih dari setahun kita bersama. Yang paling menggemaskan darimu selalu sama: bawel, yapping tiada habisnya, manja, dan gerakan tambahan yang cuma kamu yang punya.',
    tone: 'light',
    backdrop: BACKDROP_ASSETS.clouds,
    station: [3.2, 0, -14],
    camOffset: [-3.4, 2.5, 9.2],
    lookOffset: [0, 1.9, 0],
    fogColor: '#f1e4f2',
    skyTop: '#c9e4f5',
    skyBottom: '#fbe8ef',
    couplePortrait: '/assets-opt/characters/couple/COUPLE_BEAR_01.webp',
    soloLeft: '/assets-opt/characters/male/CHAR_MALE_BEAR_STAND_01.webp',
    soloRight: '/assets-opt/characters/female/CHAR_FEMALE_BEAR_STAND_01.webp',
    action: 'approach',
    props: [
      { src: PROP_URLS.heartCharm, offset: [0, 4.0, -1.6], scale: 1.6, floatAmp: 0.22, floatSpeed: 1.3 },
      { src: PROP_URLS.balloonBouquet, offset: [-4.5, 1.9, -0.8], scale: 3.1, floatAmp: 0.16, floatSpeed: 0.9 },
      { src: PROP_URLS.giftCluster, offset: [4.2, 1.0, -0.4], scale: 2.6, floatAmp: 0.05, floatSpeed: 0.7 },
      { src: PROP_URLS.partyHat, offset: [3.1, 3.6, 1.6], scale: 1.2, floatAmp: 0.18, floatSpeed: 1.4 },
    ],
  },
  {
    id: 'ch-manga',
    label: 'BAB 03 · OBROLAN PANJANG',
    title: 'Pelan-Pelan Menjadi Kita',
    story:
      'Dari yang awalnya hanya menemani bermain, kini kamu menjadi orang yang paling aku tunggu ceritanya setiap hari. Di balik cerewetmu, kamu selalu begitu pengertian.',
    tone: 'dark',
    backdrop: BACKDROP_ASSETS.path,
    station: [-2.8, 0, -28],
    camOffset: [3.6, 2.4, 9.0],
    lookOffset: [0, 1.9, 0],
    fogColor: '#dfd1b8',
    skyTop: '#cbd8e6',
    skyBottom: '#f0dab8',
    couplePortrait: '/assets-opt/characters/couple/COUPLE_MANGA_01.webp',
    soloLeft: '/assets-opt/characters/male/CHAR_MALE_MANGA_01.webp',
    soloRight: '/assets-opt/characters/female/CHAR_FEMALE_MANGA_01.webp',
    action: 'walk',
    props: [
      { src: PROP_URLS.crystal, offset: [0, 3.8, -2.2], scale: 2.1, floatAmp: 0.2, floatSpeed: 1.1 },
      { src: PROP_URLS.heart, offset: [-4.2, 2.1, 0.8], scale: 1.9, floatAmp: 0.18, floatSpeed: 1.0 },
      { src: PROP_URLS.gift, offset: [4.0, 1.0, -0.5], scale: 2.0, floatAmp: 0.04, floatSpeed: 0.6 },
    ],
  },
  {
    id: 'ch-gothic',
    label: 'BAB 04 · SOAL JARAK',
    title: 'Di Antara Call Suara & Chat',
    story:
      'LDR memang tidak selalu mudah. Selama ini kita hanya saling menemukan lewat call suara dan chat—aku benar-benar ingin bertemu langsung, video call bersama, dan menerima kiriman pap darimu.',
    tone: 'dark',
    backdrop: BACKDROP_ASSETS.aerial,
    station: [2.4, 0, -42],
    camOffset: [0.6, 2.6, 9.6],
    lookOffset: [0, 1.8, -1.0],
    fogColor: '#d9ccb6',
    skyTop: '#cfd8e8',
    skyBottom: '#ebd5b8',
    couplePortrait: '/assets-opt/characters/couple/COUPLE_GOTHIC_01.webp',
    soloLeft: '/assets-opt/characters/male/CHAR_MALE_GOTHIC_01.webp',
    soloRight: '/assets-opt/characters/female/CHAR_FEMALE_GOTHIC_01.webp',
    action: 'approach',
    props: [
      { src: PROP_URLS.orbs, offset: [0, 3.9, -2.4], scale: 2.4, floatAmp: 0.25, floatSpeed: 1.0 },
      { src: PROP_URLS.crystal, offset: [-4.5, 1.8, 0.5], scale: 1.9, floatAmp: 0.16, floatSpeed: 0.9 },
      { src: PROP_URLS.balloonHeart, offset: [4.6, 3.0, 1.4], scale: 1.8, floatAmp: 0.22, floatSpeed: 1.25 },
    ],
  },
  {
    id: 'ch-angel-demon',
    label: 'BAB 05 · BERBEDA TAPI SERASI',
    title: 'Saling Melengkapi',
    story:
      'Kita mungkin tidak selalu memiliki warna dan sifat yang sama. Namun justru di situlah nyamannya—dua sisi berbeda yang tetap memilih berjalan beriringan.',
    tone: 'dark',
    backdrop: BACKDROP_ASSETS.path,
    station: [-3.0, 0, -56],
    camOffset: [-3.0, 2.2, 8.6],
    lookOffset: [0, 1.9, 0],
    fogColor: '#dfd1b8',
    skyTop: '#d0dae6',
    skyBottom: '#eed8ba',
    couplePortrait: '/assets-opt/characters/couple/COUPLE_ANGEL_DEMON_01.webp',
    soloLeft: '/assets-opt/characters/male/CHAR_MALE_DEMON_01.webp',
    soloRight: '/assets-opt/characters/female/CHAR_FEMALE_ANGEL_01.webp',
    action: 'hug',
    props: [
      { src: PROP_URLS.heart, offset: [0, 4.1, -2.0], scale: 2.2, floatAmp: 0.18, floatSpeed: 0.95 },
      { src: PROP_URLS.balloonStar, offset: [-4.4, 3.2, 1.4], scale: 1.8, floatAmp: 0.24, floatSpeed: 1.15 },
      { src: PROP_URLS.orbs, offset: [4.5, 2.2, -0.4], scale: 2.0, floatAmp: 0.2, floatSpeed: 1.05 },
    ],
  },
  {
    id: 'ch-batik',
    label: 'BAB 06 · DOA DI UMUR 21',
    title: 'Makin Dewasa & Menghargai',
    story:
      'Di usiamu yang ke-21 ini, aku berharap kamu tumbuh semakin dewasa, semakin baik, dan lebih menghargai setiap hal kecil di sekitarmu.',
    tone: 'light',
    backdrop: BACKDROP_ASSETS.clouds,
    station: [2.6, 0, -70],
    camOffset: [2.8, 2.5, 9.2],
    lookOffset: [0, 1.85, 0],
    fogColor: '#f4e6ec',
    skyTop: '#cfe6f6',
    skyBottom: '#fce9df',
    couplePortrait: '/assets-opt/characters/couple/COUPLE_BATIK_01.webp',
    soloLeft: '/assets-opt/characters/male/CHAR_MALE_BATIK_01.webp',
    soloRight: '/assets-opt/characters/female/CHAR_FEMALE_BATIK_01.webp',
    action: 'idle',
    props: [
      { src: PROP_URLS.gift, offset: [0, 3.9, -2.0], scale: 2.0, floatAmp: 0.16, floatSpeed: 0.9 },
      { src: PROP_URLS.balloonBouquet, offset: [-4.6, 1.9, -0.8], scale: 3.0, floatAmp: 0.15, floatSpeed: 0.85 },
      { src: PROP_URLS.giftCluster, offset: [4.3, 1.0, -0.6], scale: 2.6, floatAmp: 0.04, floatSpeed: 0.6 },
    ],
  },
  {
    id: 'ch-winter',
    label: 'BAB 07 · 22 DESEMBER 2026',
    title: 'Ulang Tahun Kedua Bersama',
    story:
      'Hari ini kamu genap 21 tahun—ulang tahunmu yang kedua yang kita rayakan bersama. Selamat ulang tahun, Natalia Diana Christy.',
    tone: 'dark',
    backdrop: BACKDROP_ASSETS.aerial,
    station: [-1.8, 0, -84],
    camOffset: [-1.8, 2.9, 10.0],
    lookOffset: [0, 2.0, 0],
    fogColor: '#dbe0ea',
    skyTop: '#c4d8ed',
    skyBottom: '#ede2d0',
    couplePortrait: '/assets-opt/characters/couple/COUPLE_NATAL_01.webp',
    soloLeft: '/assets-opt/characters/male/CHAR_MALE_NATAL_01.webp',
    soloRight: '/assets-opt/characters/female/CHAR_FEMALE_NATAL_01.webp',
    action: 'celebrate',
    props: [
      { src: PROP_URLS.confetti, offset: [0, 4.8, -2.2], scale: 6.4, floatAmp: 0.1, floatSpeed: 0.65 },
      { src: PROP_URLS.balloonBouquet, offset: [-4.6, 1.9, -0.6], scale: 3.2, floatAmp: 0.18, floatSpeed: 0.95 },
      { src: PROP_URLS.balloonHeart, offset: [4.6, 3.2, 1.2], scale: 2.0, floatAmp: 0.22, floatSpeed: 1.15 },
      { src: PROP_URLS.giftCluster, offset: [4.4, 1.0, -0.8], scale: 2.7, floatAmp: 0.05, floatSpeed: 0.7 },
    ],
  },
  {
    id: 'ch-street',
    label: 'BAB 08 · KE DEPANNYA',
    title: 'Semoga Segera Bertemu',
    story:
      'Aku ingin kamu semakin menyayangiku. Masih banyak hal sederhana yang ingin aku jalani bersamamu—bukan lagi sebatas di dalam game atau di balik layar.',
    tone: 'dark',
    backdrop: BACKDROP_ASSETS.path,
    station: [2.0, 0, -98],
    camOffset: [2.2, 2.3, 8.8],
    lookOffset: [0, 1.9, 0],
    fogColor: '#dfd1b8',
    skyTop: '#cbd8e8',
    skyBottom: '#f0dab8',
    couplePortrait: '/assets-opt/characters/couple/COUPLE_STREET_01.webp',
    soloLeft: '/assets-opt/characters/male/CHAR_MALE_STREET_01.webp',
    soloRight: '/assets-opt/characters/female/CHAR_FEMALE_STREET_01.webp',
    action: 'walk',
    props: [
      { src: PROP_URLS.crystal, offset: [-4.2, 2.1, -0.5], scale: 1.9, floatAmp: 0.16, floatSpeed: 0.9 },
      { src: PROP_URLS.cake, offset: [4.1, 1.3, -0.4], scale: 2.3, floatAmp: 0.08, floatSpeed: 0.8 },
      { src: PROP_URLS.balloonStar, offset: [4.8, 3.5, 1.2], scale: 1.9, floatAmp: 0.24, floatSpeed: 1.2 },
    ],
  },
  {
    id: 'ch-casual-finale',
    label: '22 · 12 · 2026 · PENUTUP',
    title: 'Selamat Ulang Tahun ke-21, Cina',
    story:
      'Terima kasih sudah bertahan dan berjalan bersamaku selama lebih dari setahun ini. Sehat selalu, bahagia terus, dan tetaplah menjadi Cina yang aku sayang.',
    tone: 'light',
    backdrop: BACKDROP_ASSETS.clouds,
    station: [0, 0, -112],
    camOffset: [0, 4.2, 11.4],
    lookOffset: [0, 2.1, 0],
    fogColor: '#f5e7ef',
    skyTop: '#c2e4f2',
    skyBottom: '#fde3ec',
    couplePortrait: '/assets-opt/characters/couple/COUPLE_CASUAL_01.webp',
    soloLeft: '/assets-opt/characters/male/CHAR_MALE_CASUAL_01.webp',
    soloRight: '/assets-opt/characters/female/CHAR_FEMALE_CASUAL_01.webp',
    action: 'hug',
    props: [
      { src: PROP_URLS.cake, offset: [0, 3.8, -3.9], scale: 7.6, floatAmp: 0.08, floatSpeed: 0.55 },
      { src: PROP_URLS.cake, offset: [0, 1.1, 1.4], scale: 2.1, floatAmp: 0.05, floatSpeed: 0.8 },
      { src: PROP_URLS.confetti, offset: [0, 4.9, -2.2], scale: 7.0, floatAmp: 0.1, floatSpeed: 0.6 },
      { src: PROP_URLS.balloonBouquet, offset: [-4.8, 2.1, -0.4], scale: 3.3, floatAmp: 0.2, floatSpeed: 0.9 },
      { src: PROP_URLS.giftCluster, offset: [4.5, 1.0, -0.5], scale: 2.8, floatAmp: 0.05, floatSpeed: 0.7 },
      { src: PROP_URLS.partyHat, offset: [2.8, 3.8, 1.5], scale: 1.3, floatAmp: 0.18, floatSpeed: 1.35 },
    ],
  },
];
