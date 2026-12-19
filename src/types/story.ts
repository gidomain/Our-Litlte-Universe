export type StoryState =
  | 'intro'
  | 'opening-letter'
  | 'autoplay'
  | 'paused'
  | 'manual'
  | 'video-waiting'
  | 'video-playing'
  | 'video-ended'
  | 'finale'
  | 'completed';

export type ChapterId =
  | 'chapter-01'
  | 'chapter-02'
  | 'chapter-03'
  | 'chapter-04'
  | 'chapter-05'
  | 'chapter-05-video'
  | 'chapter-06'
  | 'chapter-07'
  | 'chapter-08';

export type GalleryCategory =
  | 'All'
  | 'Our Favorite Moments'
  | 'Little Adventures'
  | 'Random Memories'
  | 'Beautiful Days';

export interface StoryIdentity {
  projectTitle: string;
  tagline: string;
  recipientFullName: string;
  recipientNickname: string;
  senderFullName: string;
  senderNickname: string;
  birthDate: string;
  celebrationDate: string;
  celebrationDateShort: string;
  celebratingAge: number;
}

export interface MemoryShot {
  id: string;
  chapterLabel: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
  supportingImages?: [string, string];
  layout: 'dolly-mask' | 'pan-left' | 'multi-depth' | 'tilt-level' | 'panoramic';
}

export interface LoveNote {
  id: string;
  title: string;
  message: string;
  baseRotation: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  dateLabel: string;
  image: string;
  caption: string;
}

export interface VideoMemoryConfig {
  label: string;
  title: string;
  subtitle: string;
  videoUrl: string;
  posterUrl: string;
  fallbackReelCaption: string;
  fallbackReelImage: string;
}

export interface StoryContentConfig {
  identity: StoryIdentity;
  audio: {
    trackTitle: string;
    trackSubtitle: string;
    url: string;
    defaultVolume: number;
  };
  opening: {
    eyebrow: string;
    poeticLead: string;
    headline: string;
    subheadline: string;
    envelopeTitle: string;
    envelopeNote: string;
    primaryCta: string;
    secondaryCta: string;
    heroImage: string;
  };
  openingLetter: {
    eyebrow: string;
    title: string;
    hint: string;
    sealText: string;
    quote: string;
    paragraphs: string[];
    signature: string;
  };
  memoriesHeader: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  memories: MemoryShot[];
  loveNotesHeader: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  loveNotes: LoveNote[];
  galleryHeader: {
    eyebrow: string;
    title: string;
    categories: GalleryCategory[];
  };
  gallery: GalleryItem[];
  videoMemory: VideoMemoryConfig;
  surprise: {
    eyebrow: string;
    title: string;
    hint: string;
    whisper: string;
    modalTitle: string;
    modalBody: string;
    modalSignature: string;
  };
  birthdayWish: {
    eyebrow: string;
    headline: string;
    lines: string[];
    closingLine: string;
  };
  finalLetter: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    backgroundImage: string;
    salutation: string;
    paragraphs: string[];
    signatureTop: string;
    signatureBottom: string;
    footerNote: string;
  };
}

export interface StorySnapshot {
  state: StoryState;
  activeChapter: ChapterId;
  scrollProgress: number;
  videoCompleted: boolean;
  isReducedMotion: boolean;
}

export interface MusicSnapshot {
  isPlaying: boolean;
  isMuted: boolean;
  isDucked: boolean;
  volume: number;
  usingFallbackSynth: boolean;
}