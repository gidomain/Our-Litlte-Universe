import type { StoryContentConfig } from '../types/story';

export const STORY_CONTENT: StoryContentConfig = {
  identity: {
    projectTitle: 'OUR LITTLE UNIVERSE \u2014 A STORY WRITTEN BY TWO',
    tagline: 'FROM BEWOK, WITH LOVE. FOR CINA, ALWAYS. \u2661',
    recipientFullName: 'Natalia Diana Christy',
    recipientNickname: 'Cina',
    senderFullName: 'Nugi Anugrah',
    senderNickname: 'Bewok',
    birthDate: '22 December 2005',
    celebrationDate: '22 December 2026',
    celebrationDateShort: '22.12.2026',
    celebratingAge: 21,
  },
  audio: {
    trackTitle: 'Our Little Soundtrack',
    trackSubtitle: 'Made of Memories',
    url: '/audio/our-story.mp3',
    defaultVolume: 0.35,
  },
  opening: {
    eyebrow: '22.12.2026 \u2014 For Natalia Diana Christy',
    poeticLead: 'To the day the world became a little more beautiful.',
    headline: 'For Cina, From Bewok.',
    subheadline: "There's something special I have been wanting to tell you.",
    envelopeTitle: 'Untuk Cina, dari Bewok.',
    envelopeNote:
      'Aku punya sesuatu yang ingin aku ceritakan. Jadi, izinkan aku mengajakmu berjalan melewati sedikit cerita dan kenangan kita.',
    primaryCta: 'Open My Letter',
    secondaryCta: 'Or scroll manually to explore',
    heroImage: '/images/placeholders/image_1.webp',
  },
  openingLetter: {
    eyebrow: 'Chapter 02',
    title: 'A Letter From Bewok',
    hint: 'Keep scrolling to unseal and unfold the letter.',
    sealText: 'B \u2661 C',
    quote: '"Untuk Cina, seseorang yang selalu punya tempat istimewa dalam cerita Bewok."',
    paragraphs: [
      'Aku membuat tempat kecil ini bukan hanya untuk merayakan hari lahirmu. Aku ingin menyimpan beberapa bagian dari cerita kita, supaya kapan pun kamu ingin kembali mengingatnya, semuanya masih ada di sini.',
      'Ada banyak hal yang mungkin tidak selalu bisa aku ungkapkan secara langsung. Jadi, kali ini aku mencoba merangkumnya dalam sesuatu yang bisa kamu buka kapan saja.',
    ],
    signature: 'With love, Bewok.',
  },
  memoriesHeader: {
    eyebrow: 'Chapter 03 \u2014 Cinematic Memory Film',
    title: 'Every Moment Has a Place in My Heart',
    subtitle:
      'Somewhere between yesterday, today, and all the tomorrows, there is a little universe that belongs to us.',
  },
  memories: [
    {
      id: 'memory-01',
      chapterLabel: 'Memory 01 \u2014 The Beginning',
      title: 'The Day Our Story Began',
      caption:
        'Kadang sesuatu yang besar dimulai dari hal yang sangat sederhana. Dan tanpa kita sadari, beberapa momen sederhana justru menjadi awal dari cerita yang begitu berarti.',
      image: '/images/placeholders/image_2.webp',
      alt: 'Placeholder kenangan awal cerita kita',
      layout: 'dolly-mask',
    },
    {
      id: 'memory-02',
      chapterLabel: 'Memory 02 \u2014 Little Adventures',
      title: 'Places, Moments, and Us',
      caption:
        'Tidak selalu tentang ke mana kita pergi. Yang membuatnya istimewa adalah siapa yang ada di samping kita.',
      image: '/images/placeholders/image_3.webp',
      alt: 'Placeholder petualangan kecil bersama',
      layout: 'pan-left',
    },
    {
      id: 'memory-03',
      chapterLabel: 'Memory 03 \u2014 Small Things I Remember',
      title: 'The Little Things',
      caption:
        'Hal-hal kecil yang mungkin tidak diingat orang lain, tetapi selalu punya tempat tersendiri dalam ingatanku.',
      image: '/images/placeholders/image_6.webp',
      alt: 'Placeholder hal-hal kecil yang selalu diingat',
      supportingImages: [
        '/images/placeholders/image_4.webp',
        '/images/placeholders/image_5.webp',
      ],
      layout: 'multi-depth',
    },
    {
      id: 'memory-04',
      chapterLabel: 'Memory 04 \u2014 The Days I Want to Keep',
      title: 'Moments Worth Remembering',
      caption:
        'Ada beberapa hari yang rasanya ingin kusimpan lebih lama. Bukan karena semuanya sempurna, tetapi karena kita menjalaninya bersama.',
      image: '/images/placeholders/image_7.webp',
      alt: 'Placeholder hari yang ingin selalu disimpan',
      layout: 'tilt-level',
    },
    {
      id: 'memory-05',
      chapterLabel: 'Memory 05 \u2014 Still Writing Our Story',
      title: 'To Be Continued',
      caption:
        'Dan cerita kita belum selesai. Masih banyak halaman yang menunggu untuk ditulis.',
      image: '/images/placeholders/image_8.webp',
      alt: 'Placeholder cerita yang masih berlanjut',
      layout: 'panoramic',
    },
  ],
  loveNotesHeader: {
    eyebrow: 'Chapter 04',
    title: 'Cina, There Are So Many Little Things I Adore',
    subtitle: 'Scroll to move through each paper note\u2014or tap any note to read it up close.',
  },
  loveNotes: [
    {
      id: 'note-1',
      title: 'Your smile.',
      message:
        'Senyum kamu selalu punya cara paling tenang untuk membuat hari yang berat terasa jauh lebih ringan.',
      baseRotation: -1.5,
    },
    {
      id: 'note-2',
      title: 'Your little habits.',
      message:
        'Kebiasaan-kebiasaan kecilmu yang mungkin tidak kamu sadari, tapi selalu diam-diam aku perhatikan dan aku rindukan.',
      baseRotation: 1.2,
    },
    {
      id: 'note-3',
      title: 'The way you make ordinary days feel special.',
      message:
        'Bahkan hari yang paling biasa sekalipun bisa berubah menjadi kenangan yang ingin aku ulang kalau dijalani bersamamu.',
      baseRotation: -2,
    },
    {
      id: 'note-4',
      title: 'The comfort of having you around.',
      message:
        'Bersamamu, tidak perlu banyak kata untuk merasa pulang dan merasa cukup.',
      baseRotation: 1.4,
    },
    {
      id: 'note-5',
      title: 'The little things that make you, you.',
      message:
        'Cara kamu bercerita, cara kamu tertawa, dan cara kamu peduli pada hal-hal sederhana.',
      baseRotation: -1.2,
    },
    {
      id: 'note-6',
      title: 'How you become part of so many of my favorite memories.',
      message:
        'Hampir setiap cerita favorit yang aku simpan selalu punya namamu di dalamnya.',
      baseRotation: 1.8,
    },
  ],
  galleryHeader: {
    eyebrow: 'Chapter 05 \u2014 Cinematic Gallery',
    title: 'A Gallery Full of Little Forever Moments',
    categories: [
      'All',
      'Our Favorite Moments',
      'Little Adventures',
      'Random Memories',
      'Beautiful Days',
    ],
  },
  gallery: [
    {
      id: 'g1',
      title: 'Sunlit Afternoon',
      category: 'Our Favorite Moments',
      dateLabel: 'Golden Hour',
      image: '/images/placeholders/image_4.webp',
      caption: 'Two shadows walking side by side in warm afternoon light.',
    },
    {
      id: 'g2',
      title: 'Rainy Evening Warmth',
      category: 'Random Memories',
      dateLabel: 'Quiet Night',
      image: '/images/placeholders/image_5.webp',
      caption: 'Warm amber lights outside the window while time slowed down.',
    },
    {
      id: 'g3',
      title: 'Morning Coffee Notes',
      category: 'Beautiful Days',
      dateLabel: 'Simple Start',
      image: '/images/placeholders/image_2.webp',
      caption: 'Two cups on a sunlit table, and a conversation that lingered.',
    },
    {
      id: 'g4',
      title: 'Coastal Horizon',
      category: 'Little Adventures',
      dateLabel: 'Open Road',
      image: '/images/placeholders/image_3.webp',
      caption: 'Chasing quiet horizons and collecting moments along the way.',
    },
    {
      id: 'g5',
      title: 'Pressed Petals & Film',
      category: 'Random Memories',
      dateLabel: 'Keepsake',
      image: '/images/placeholders/image_6.webp',
      caption: 'Little fragments of days I never want to forget.',
    },
    {
      id: 'g6',
      title: 'Evening Walk',
      category: 'Our Favorite Moments',
      dateLabel: 'Sunset',
      image: '/images/placeholders/image_7.webp',
      caption: 'Walking slowly under warm trees as the sky turned to gold.',
    },
  ],
  videoMemory: {
    label: 'Video Memory \u2014 Moving Pictures',
    title: 'A Moment Worth Pressing Play',
    subtitle:
      'The story pauses here for you. Press play whenever you are ready, and the film will continue once it ends.',
    videoUrl: '/videos/our-memory.mp4',
    posterUrl: '/images/placeholders/image_4.webp',
    fallbackReelCaption:
      '"Every quiet afternoon with you feels like a scene I never want to end."',
    fallbackReelImage: '/images/placeholders/image_4.webp',
  },
  surprise: {
    eyebrow: 'Chapter 06',
    title: 'There Is Something Hidden Here',
    hint: 'As you draw closer, the quiet star begins to glow.',
    whisper: '"Even in quiet moments, you are my favorite thought."',
    modalTitle: 'You Found It',
    modalBody:
      'Hey, Cina. Kalau kamu menemukan pesan ini, berarti kamu sudah menjelajahi tempat kecil yang aku siapkan dengan penuh cinta. Jangan lupa kalau ada seseorang yang selalu punya banyak alasan untuk bersyukur karena bisa mengenal kamu.',
    modalSignature: '\u2014 Bewok \u2661',
  },
  birthdayWish: {
    eyebrow: 'Chapter 07 \u2014 22.12.2026',
    headline: 'Happy 21st Birthday, My Beautiful Cina.',
    lines: [
      'Di hari lahirmu ini, aku berharap hidup selalu memberikan banyak alasan untukmu tersenyum.',
      'Semoga setiap langkahmu dipenuhi hal-hal baik. Semoga kamu selalu dikelilingi orang-orang yang menyayangimu, diberikan kekuatan ketika menghadapi hal-hal sulit, dan selalu menemukan kebahagiaan bahkan dari hal-hal sederhana.',
      'Aku berharap kamu selalu tumbuh menjadi versi dirimu yang paling bahagia.',
    ],
    closingLine: 'Dan semoga masih ada banyak cerita indah yang bisa kita ciptakan bersama.',
  },
  finalLetter: {
    eyebrow: 'Chapter 08 \u2014 Finale',
    headline: 'Our Story Is Still Being Written.',
    subtitle: 'And I hope there will always be another beautiful page waiting for us.',
    backgroundImage: '/images/placeholders/image_9.webp',
    salutation: 'Untuk Natalia Diana Christy, Cina kesayanganku.',
    paragraphs: [
      'Terima kasih sudah menjadi bagian dari banyak cerita dalam hidupku. Aku mungkin tidak selalu bisa membuat semuanya menjadi sempurna, tetapi aku ingin kamu tahu bahwa setiap momen yang kita lalui memiliki tempat tersendiri dalam ingatanku.',
      'Selamat ulang tahun, Cina. Semoga setiap tahun yang datang membawa lebih banyak kebahagiaan, kesempatan, harapan, dan hal-hal indah untukmu.',
      'Dan kalau suatu hari kamu ingin mengingat kembali semua cerita kecil ini, tempat ini akan selalu menyimpan kenangan yang bisa kamu kunjungi lagi.',
    ],
    signatureTop: 'FROM BEWOK, WITH LOVE.',
    signatureBottom: 'FOR CINA, ALWAYS. \u2661',
    footerNote: 'Made with love, for Cina.',
  },
};