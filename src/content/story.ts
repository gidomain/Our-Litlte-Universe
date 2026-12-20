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
    label: 'BAB 01 · PERTEMUAN',
    title: 'Kamu inget ga? Semua Bermula di Velrosa',
    story:
      'Lucu ya kalau diingat lagi. Awalnya kita cuma ketemu di map salon terus join caln yg kamu buat masuk Discordnya Velrosa, main Roblox bareng sambil ketawa-ketawa nggak jelas. Nggak ada yang nyangka, dari obrolan ringan malam itu, namamu justru pelan-pelan jadi orang yang paling aku cari setiap hari.',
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
    label: 'BAB 02 · GA KERASA KAN SAYANG TAU TAU UDAH SETAHUN LEBIH HEHE',
    title: 'Kamu Bawel, Kamu Tukang Yapping, Kamu Tukang Rusuh dan Manja',
    story:
      'Sudah lebih dari setahun, dan jujur aku masih suka senyum sendiri tiap inget kebiasaanmu. Bawelmu, yapping yang nggak ada remnya, sikap manjamu, sampai gerakan tambahan kamu yang absurd tapi entah kenapa selalu bikin hari yang berat terasa ringan.',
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
    label: 'BAB 03 · KARENA ITU KAMU',
    title: 'Pelan-Pelan Menjadi Kita',
    story:
      'Dulu cuma nemenin main biar nggak sepi. Sekarang rasanya aneh banget kalau sehari nggak dengar cerita kamu. Di balik cerewetnya, kamu selalu punya cara halus buat bikin aku merasa didengar, ditenangkan, dan pulang.',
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
    label: 'BAB 04 · LDR',
    title: 'Suka Bete Sama Kamu',
    story:
      'Kadang ada malam yang bikin dada agak sesak juga. LDR itu nggak selalu gampang, apalagi selama ini kita cuma bisa saling nemuin lewat call suara sama chat. Aku kangen banget rasanya bisa ketemu langsung, ngobrol lewat video call, atau sesimpel dikirimin pap dari kamu.',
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
    label: 'BAB 05 · SALING MELENGKAPI',
    title: 'Kamu Selalu Ikutin Gaya Aku',
    story:
      'Kita emang nggak selalu sama. Kadang beda pendapat, kadang sifatnya bertolak belakang. Tapi anehnya, justru di situ letak nyamannya. Dua orang yang beda warna, tapi tiap kali ditanya mau jalan sama siapa, jawabannya tetap sama.',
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
    label: 'BAB 06 · DOA UNTUK MU',
    title: 'Makin Dewasa & Menghargai',
    story:
      'Di umur 21 ini, aku cuma pengin kamu baik-baik saja di mana pun kamu berada. Semoga kamu tumbuh makin dewasa, makin kuat kalau lagi capek, dan bisa lebih menghargai hal-hal kecil yang pelan-pelan selalu ada buatmu.',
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
      'Hari ini kamu resmi 21 tahun. Nggak kerasa banget, ini sudah ulang tahun kamu yang kedua yang kita rayain bareng. Terima kasih ya sudah tetap tinggal sejauh ini. Selamat ulang tahun, Natalia Diana Christy.',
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
      'Kalau boleh minta satu hal sederhana ke depannya, aku cuma mau kamu makin sayang sama aku, pelan-pelan tapi pasti. Masih banyak hal receh yang pengin banget aku lakuin bareng kamu nanti, bukan cuma lewat game atau layar HP lagi.',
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
      'Terima kasih ya sudah bertahan sejauh ini, buat semua tawa, semua yapping malam, dan semua rindu yang kita simpan bareng. Sehat selalu, bahagia terus, dan jangan berubah jadi orang lain. Tetap jadi Cina yang aku sayang. maafin aku yah aku akhir-akhir ini sibuk ngoding sebenernya aku lagi buat hadiah dunia ini buat kamu mekanya aku ngodingnya serius bgt ga mau di ganggu sama kamu ,karena semua itu aku nyiapin website ini buat kamuuu sayangkuuu Mwahhhhh ❤️',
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
