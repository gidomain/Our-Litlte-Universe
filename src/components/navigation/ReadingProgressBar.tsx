import { useEffect, useRef } from 'react';
import { storyController } from '../../controllers/StoryController';
import { useStoryController } from '../../hooks/useStoryController';
import type { ChapterId } from '../../types/story';

const SCENE_MARKERS: { id: ChapterId; label: string }[] = [
  { id: 'chapter-01', label: 'Opening' },
  { id: 'chapter-02', label: 'The Letter' },
  { id: 'chapter-03', label: 'Memories' },
  { id: 'chapter-04', label: 'Little Things' },
  { id: 'chapter-05', label: 'Gallery' },
  { id: 'chapter-05-video', label: 'Our Film' },
  { id: 'chapter-06', label: 'Secret' },
  { id: 'chapter-07', label: 'The Wish' },
  { id: 'chapter-08', label: 'Finale' },
];

export function ReadingProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);
  const { snapshot, controller } = useStoryController();

  const isNocturnal =
    snapshot.activeChapter === 'chapter-07' || snapshot.activeChapter === 'chapter-08';

  useEffect(() => {
    return storyController.subscribeProgress((progress) => {
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }
    });
  }, []);

  return (
    <>
      {/* Top Cinema Hairline Progress */}
      <div
        className={`fixed top-0 left-0 right-0 z-50 h-[2px] pointer-events-none transition-colors duration-500 ${
          isNocturnal ? 'bg-dark-surface-container/60' : 'bg-light-surface-container/70'
        }`}
        aria-hidden="true"
      >
        <div
          ref={barRef}
          className={`h-full origin-left will-change-transform transition-colors duration-500 ${
            isNocturnal
              ? 'bg-gradient-to-r from-dusty-rose via-dark-primary to-warm-ivory'
              : 'bg-gradient-to-r from-dusty-rose via-light-primary to-soft-gold'
          }`}
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Subtle Cinema Scene Indicator (Replaces harsh OS scrollbar on desktop) */}
      <aside
        aria-label="Scene Progress"
        className="fixed right-4 top-1/2 -translate-y-1/2 z-30 hidden lg:flex flex-col items-end gap-2.5"
      >
        {SCENE_MARKERS.map((scene) => {
          const active = snapshot.activeChapter === scene.id;
          return (
            <button
              key={scene.id}
              type="button"
              aria-label={`Jump to ${scene.label}`}
              onClick={() => controller.jumpToChapter(scene.id, false)}
              className="group flex items-center gap-2 py-0.5 cursor-pointer focus-visible:outline-none"
            >
              <span
                className={`font-label text-[10px] uppercase tracking-[0.18em] transition-all duration-300 opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none ${
                  isNocturnal ? 'text-dark-on-surface-variant' : 'text-light-on-surface-variant'
                }`}
              >
                {scene.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  active
                    ? isNocturnal
                      ? 'w-2 h-5 bg-dark-primary shadow-[0_0_12px_rgba(225,194,139,0.55)]'
                      : 'w-2 h-5 bg-light-primary shadow-[0_0_10px_rgba(113,61,75,0.35)]'
                    : isNocturnal
                      ? 'w-1.5 h-1.5 bg-dark-on-surface-variant/35 group-hover:bg-dark-primary/80'
                      : 'w-1.5 h-1.5 bg-light-on-surface-variant/30 group-hover:bg-light-primary/75'
                }`}
              />
            </button>
          );
        })}
      </aside>
    </>
  );
}