import { useEffect, useSyncExternalStore } from 'react';
import { storyController } from '../controllers/StoryController';
import type { StorySnapshot } from '../types/story';

export function useStoryController(attachLifecycle = false): {
  snapshot: StorySnapshot;
  controller: typeof storyController;
} {
  useEffect(() => {
    if (!attachLifecycle) return;
    storyController.attach();
    return () => storyController.detach();
  }, [attachLifecycle]);

  const snapshot = useSyncExternalStore(
    storyController.subscribe,
    storyController.getSnapshot,
    storyController.getSnapshot
  );

  return { snapshot, controller: storyController };
}