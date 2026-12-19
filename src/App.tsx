import { lazy, Suspense, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Chapter01Opening } from './chapters/Chapter01Opening';
import { Chapter02Letter } from './chapters/Chapter02Letter';
import { Chapter03Memories } from './chapters/Chapter03Memories';
import { Chapter04LoveNotes } from './chapters/Chapter04LoveNotes';
import { StoryDock } from './components/controls/StoryDock';
import { CinematicPetalCanvas } from './components/motion/CinematicPetalCanvas';
import { FloatingChapterNav } from './components/navigation/FloatingChapterNav';
import { ReadingProgressBar } from './components/navigation/ReadingProgressBar';
import { useStoryController } from './hooks/useStoryController';

gsap.registerPlugin(ScrollTrigger);

const Chapter05Gallery = lazy(() =>
  import('./chapters/Chapter05Gallery').then((m) => ({ default: m.Chapter05Gallery }))
);
const Chapter05bVideoMemory = lazy(() =>
  import('./chapters/Chapter05bVideoMemory').then((m) => ({ default: m.Chapter05bVideoMemory }))
);
const Chapter06Surprise = lazy(() =>
  import('./chapters/Chapter06Surprise').then((m) => ({ default: m.Chapter06Surprise }))
);
const Chapter07BirthdayWish = lazy(() =>
  import('./chapters/Chapter07BirthdayWish').then((m) => ({ default: m.Chapter07BirthdayWish }))
);
const Chapter08FinalLetter = lazy(() =>
  import('./chapters/Chapter08FinalLetter').then((m) => ({ default: m.Chapter08FinalLetter }))
);

function SceneFallback({ id, nocturnal = false }: { id: string; nocturnal?: boolean }) {
  return (
    <section
      id={id}
      aria-busy="true"
      className={`min-h-[100dvh] w-full ${
        nocturnal ? 'bg-dark-surface' : 'bg-light-surface'
      }`}
    />
  );
}

function RefreshTriggerOnReady() {
  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(id);
  }, []);
  return null;
}

export default function App() {
  useStoryController(true);

  useEffect(() => {
    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 250);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      window.clearTimeout(refreshId);
    };
  }, []);

  return (
    <div className="relative bg-light-surface text-light-on-surface">
      <CinematicPetalCanvas />
      <ReadingProgressBar />
      <FloatingChapterNav />
      <StoryDock />

      <main>
        <Chapter01Opening />
        <Chapter02Letter />
        <Chapter03Memories />
        <Chapter04LoveNotes />

        <Suspense fallback={<SceneFallback id="chapter-05" />}>
          <Chapter05Gallery />
        </Suspense>

        <Suspense fallback={<SceneFallback id="chapter-05-video" />}>
          <Chapter05bVideoMemory />
        </Suspense>

        <Suspense fallback={<SceneFallback id="chapter-06" />}>
          <Chapter06Surprise />
        </Suspense>

        <Suspense fallback={<SceneFallback id="chapter-07" nocturnal />}>
          <Chapter07BirthdayWish />
        </Suspense>

        <Suspense fallback={<SceneFallback id="chapter-08" nocturnal />}>
          <Chapter08FinalLetter />
          <RefreshTriggerOnReady />
        </Suspense>
      </main>
    </div>
  );
}