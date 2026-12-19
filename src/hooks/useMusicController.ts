import { useSyncExternalStore } from 'react';
import { musicController } from '../controllers/MusicController';
import type { MusicSnapshot } from '../types/story';

export function useMusicController(): {
  snapshot: MusicSnapshot;
  controller: typeof musicController;
} {
  const snapshot = useSyncExternalStore(
    musicController.subscribe,
    musicController.getSnapshot,
    musicController.getSnapshot
  );

  return { snapshot, controller: musicController };
}