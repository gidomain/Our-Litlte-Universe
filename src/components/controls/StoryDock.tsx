import { Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { STORY_CONTENT } from '../../content/storyContent';
import { useMusicController } from '../../hooks/useMusicController';
import { useStoryController } from '../../hooks/useStoryController';
import type { StoryState } from '../../types/story';

const STATE_META: Record<StoryState, { badge: string; actionLabel: string; isRunning: boolean }> = {
  intro: { badge: 'Sealed Letter', actionLabel: 'Play Story', isRunning: false },
  'opening-letter': { badge: 'Opening...', actionLabel: 'Pause', isRunning: true },
  autoplay: { badge: 'Autoplay', actionLabel: 'Pause', isRunning: true },
  paused: { badge: 'Paused', actionLabel: 'Resume', isRunning: false },
  manual: { badge: 'Manual', actionLabel: 'Resume', isRunning: false },
  'video-waiting': { badge: 'Video Memory', actionLabel: 'Resume', isRunning: false },
  'video-playing': { badge: 'Watching Video', actionLabel: 'Paused', isRunning: false },
  'video-ended': { badge: 'Resuming...', actionLabel: 'Pause', isRunning: true },
  finale: { badge: 'Finale', actionLabel: 'Pause', isRunning: true },
  completed: { badge: 'Fin \u2661', actionLabel: 'Replay', isRunning: false },
};

export function StoryDock() {
  const { snapshot: story, controller: storyCtrl } = useStoryController();
  const { snapshot: music, controller: musicCtrl } = useMusicController();

  const meta = STATE_META[story.state];
  const isNocturnal =
    story.activeChapter === 'chapter-07' || story.activeChapter === 'chapter-08';

  const shellClass = isNocturnal
    ? 'bg-dark-surface/92 border-dark-outline-variant text-dark-on-surface'
    : 'bg-light-surface/95 border-light-outline-variant text-light-on-surface';

  const primaryBtnClass = isNocturnal
    ? 'bg-dark-primary text-dark-on-primary'
    : 'bg-light-primary text-light-on-primary';

  const wavePaused = !music.isPlaying || music.isMuted || music.isDucked;
  const waveColor = isNocturnal ? 'bg-dark-primary' : 'bg-light-primary';

  return (
    <>
      {/* DESKTOP: Story Controls (Bottom-Left) */}
      <aside
        aria-label="Story Playback Controls"
        className={`fixed bottom-4 left-4 z-40 hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-full border shadow-lg backdrop-blur-md transition-colors duration-300 ${shellClass}`}
      >
        <span
          className={`font-label text-[11px] font-semibold uppercase tracking-wider pr-2 border-r ${
            isNocturnal
              ? 'text-dark-primary border-dark-outline-variant'
              : 'text-light-primary border-light-outline-variant'
          }`}
        >
          {meta.badge}
        </span>

        <button
          type="button"
          disabled={story.state === 'video-playing'}
          onClick={() => storyCtrl.togglePlayPause()}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-xs font-semibold uppercase tracking-wider transition-transform hover:scale-105 disabled:opacity-50 cursor-pointer ${primaryBtnClass}`}
        >
          {story.state === 'completed' ? (
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          ) : meta.isRunning ? (
            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>{meta.actionLabel}</span>
        </button>

        <button
          type="button"
          aria-label="Skip to next scene"
          onClick={() => storyCtrl.skipToNextChapter()}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-label text-xs uppercase tracking-wider transition-colors cursor-pointer ${
            isNocturnal
              ? 'bg-dark-surface-container text-dark-on-surface hover:bg-dark-surface-container-high'
              : 'bg-light-surface-container text-light-on-surface hover:bg-light-secondary-container'
          }`}
        >
          <span>Skip</span>
          <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          aria-label="Replay story from beginning"
          onClick={() => storyCtrl.replay(false)}
          className="inline-flex items-center justify-center w-8 h-8 rounded-full opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
        </button>
      </aside>

      {/* DESKTOP: Persistent Music Player (Bottom-Right) */}
      <aside
        aria-label="Our Little Soundtrack"
        className={`fixed bottom-4 right-4 z-40 hidden sm:flex items-center gap-2.5 px-3.5 py-2 rounded-full border shadow-lg backdrop-blur-md transition-colors duration-300 ${shellClass}`}
      >
        <button
          type="button"
          aria-label={music.isPlaying ? 'Pause soundtrack' : 'Play soundtrack'}
          onClick={() => musicCtrl.togglePlay()}
          className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-transform hover:scale-105 cursor-pointer ${primaryBtnClass}`}
        >
          {music.isPlaying ? (
            <Pause className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Play className="w-4 h-4 translate-x-[1px]" aria-hidden="true" />
          )}
        </button>

        <div className="flex flex-col pr-1 leading-tight">
          <span
            className={`font-label text-[11px] font-semibold uppercase tracking-wider ${
              isNocturnal ? 'text-dark-primary' : 'text-light-primary'
            }`}
          >
            {STORY_CONTENT.audio.trackTitle}
          </span>
          <span className="font-body text-[11px] opacity-75">
            {music.isDucked
              ? 'Paused for video'
              : music.usingFallbackSynth && music.isPlaying
                ? 'Piano Ambience'
                : STORY_CONTENT.audio.trackSubtitle}
          </span>
        </div>

        <div
          className={`${wavePaused ? 'wave-paused' : ''} flex items-end gap-0.5 h-4 px-1`}
          aria-hidden="true"
        >
          <span className={`wave-bar w-0.5 h-3 rounded-full ${waveColor}`} />
          <span className={`wave-bar w-0.5 h-4 rounded-full ${waveColor}`} style={{ animationDelay: '0.2s' }} />
          <span className={`wave-bar w-0.5 h-2.5 rounded-full ${waveColor}`} style={{ animationDelay: '0.4s' }} />
          <span className={`wave-bar w-0.5 h-3.5 rounded-full ${waveColor}`} style={{ animationDelay: '0.1s' }} />
        </div>

        <button
          type="button"
          aria-label={music.isMuted ? 'Unmute soundtrack' : 'Mute soundtrack'}
          onClick={() => musicCtrl.toggleMute()}
          className="inline-flex items-center justify-center w-8 h-8 rounded-full opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
        >
          {music.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(music.volume * 100)}
          aria-label="Soundtrack volume"
          onChange={(e) => musicCtrl.setVolume(Number(e.target.value) / 100)}
          className="hidden md:block w-16 accent-burgundy cursor-pointer"
        />
      </aside>

      {/* MOBILE (< 640px): Unified Compact Bottom Dock */}
      <aside
        aria-label="Story and Music Controls"
        className={`fixed bottom-3 left-3 right-3 z-40 flex sm:hidden items-center justify-between gap-2 px-3 py-2 rounded-full border shadow-lg backdrop-blur-md transition-colors duration-300 ${shellClass}`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            disabled={story.state === 'video-playing'}
            onClick={() => storyCtrl.togglePlayPause()}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full font-label text-[11px] font-semibold uppercase tracking-wider shrink-0 disabled:opacity-50 ${primaryBtnClass}`}
          >
            {story.state === 'completed' ? (
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            ) : meta.isRunning ? (
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{meta.actionLabel}</span>
          </button>

          <button
            type="button"
            aria-label="Skip to next chapter"
            onClick={() => storyCtrl.skipToNextChapter()}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full opacity-85"
          >
            <SkipForward className="w-4 h-4" aria-hidden="true" />
          </button>

          <span className="font-label text-[10px] uppercase tracking-wider opacity-75 truncate">
            {meta.badge}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 pl-2 border-l border-current/15">
          <button
            type="button"
            aria-label={music.isPlaying ? 'Pause music' : 'Play music'}
            onClick={() => musicCtrl.togglePlay()}
            className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${primaryBtnClass}`}
          >
            {music.isPlaying ? (
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 translate-x-[1px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            aria-label={music.isMuted ? 'Unmute music' : 'Mute music'}
            onClick={() => musicCtrl.toggleMute()}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full opacity-85"
          >
            {music.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </aside>
    </>
  );
}