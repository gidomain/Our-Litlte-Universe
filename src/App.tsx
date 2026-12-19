import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Chapter01Opening } from './chapters/Chapter01Opening';
import { Chapter02Letter } from './chapters/Chapter02Letter';
import { Chapter03Memories } from './chapters/Chapter03Memories';
import { Chapter04LoveNotes } from './chapters/Chapter04LoveNotes';
import { Chapter05Gallery } from './chapters/Chapter05Gallery';
import { Chapter05bVideoMemory } from './chapters/Chapter05bVideoMemory';
import { Chapter06Surprise } from './chapters/Chapter06Surprise';
import { Chapter07BirthdayWish } from './chapters/Chapter07BirthdayWish';
import { Chapter08FinalLetter } from './chapters/Chapter08FinalLetter';
import { StoryDock } from './components/controls/StoryDock';
import { CinematicPetalCanvas } from './components/motion/CinematicPetalCanvas';
import { FloatingChapterNav } from './components/navigation/FloatingChapterNav';
import { ReadingProgressBar } from './components/navigation/ReadingProgressBar';
import { useStoryController } from './hooks/useStoryController';

gsap.registerPlugin(ScrollTrigger);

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
        <Chapter05Gallery />
        <Chapter05bVideoMemory />
        <Chapter06Surprise />
        <Chapter07BirthdayWish />
        <Chapter08FinalLetter />
      </main>
    </div>
  );
}