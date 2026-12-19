import { useEffect, useRef } from 'react';
import { storyController } from '../../controllers/StoryController';

export function ReadingProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return storyController.subscribeProgress((progress) => {
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }
    });
  }, []);

  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 h-1 bg-light-surface-container/60 pointer-events-none"
      aria-hidden="true"
    >
      <div
        ref={barRef}
        className="h-full bg-light-primary origin-left will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}