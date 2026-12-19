import { useEffect, useState } from 'react';
import { Menu, RotateCcw, X } from 'lucide-react';
import { useStoryController } from '../../hooks/useStoryController';
import type { ChapterId } from '../../types/story';

const DESKTOP_LINKS: { id: ChapterId; label: string }[] = [
  { id: 'chapter-01', label: 'Opening' },
  { id: 'chapter-02', label: 'Letter' },
  { id: 'chapter-03', label: 'Memories' },
  { id: 'chapter-04', label: 'Little Things' },
  { id: 'chapter-05', label: 'Gallery' },
  { id: 'chapter-07', label: 'Wish' },
  { id: 'chapter-08', label: 'Final' },
];

const MOBILE_LINKS: { id: ChapterId; label: string }[] = [
  { id: 'chapter-01', label: '01. Opening' },
  { id: 'chapter-02', label: '02. Letter' },
  { id: 'chapter-03', label: '03. Memories' },
  { id: 'chapter-04', label: '04. Little Things' },
  { id: 'chapter-05', label: '05. Gallery' },
  { id: 'chapter-05-video', label: '05B. Video' },
  { id: 'chapter-06', label: '06. Surprise' },
  { id: 'chapter-07', label: '07. Wish' },
  { id: 'chapter-08', label: '08. Final Letter' },
];

export function FloatingChapterNav() {
  const { snapshot, controller } = useStoryController();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isNocturnal =
    snapshot.activeChapter === 'chapter-07' || snapshot.activeChapter === 'chapter-08';

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const handleJump = (id: ChapterId) => {
    setDrawerOpen(false);
    controller.jumpToChapter(id, false);
  };

  return (
    <header className="fixed top-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-4xl">
      <nav
        aria-label="Chapter Navigation"
        className={`flex items-center justify-between gap-2 px-4 py-2 rounded-full border shadow-sm backdrop-blur-md transition-colors duration-300 ${
          isNocturnal
            ? 'bg-dark-surface/85 border-dark-outline-variant text-dark-on-surface'
            : 'bg-light-surface/90 border-light-outline-variant text-light-on-surface'
        }`}
      >
        <button
          type="button"
          onClick={() => handleJump('chapter-01')}
          className="font-display text-xl italic font-semibold tracking-tight hover:opacity-80 transition-opacity cursor-pointer"
        >
          C & B
        </button>

        <div className="hidden md:flex items-center gap-1">
          {DESKTOP_LINKS.map((item) => {
            const active =
              snapshot.activeChapter === item.id ||
              (item.id === 'chapter-05' && snapshot.activeChapter === 'chapter-05-video');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleJump(item.id)}
                className={`px-3 py-1 rounded-full font-label text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                  active
                    ? isNocturnal
                      ? 'bg-dark-primary text-dark-on-primary'
                      : 'bg-light-primary-container text-light-on-primary-container'
                    : isNocturnal
                      ? 'text-dark-on-surface-variant hover:text-dark-primary'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              controller.replay(false);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-label text-xs uppercase tracking-wider transition-colors cursor-pointer ${
              isNocturnal
                ? 'border-dark-outline-variant bg-dark-surface-container text-dark-on-surface hover:bg-dark-surface-container-high'
                : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-secondary-container'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Replay</span>
          </button>

          <button
            type="button"
            aria-label={drawerOpen ? 'Close chapter menu' : 'Open chapter menu'}
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((prev) => !prev)}
            className={`md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border cursor-pointer ${
              isNocturnal
                ? 'bg-dark-surface-container border-dark-outline-variant text-dark-on-surface'
                : 'bg-light-surface-container border-light-outline-variant text-light-on-surface'
            }`}
          >
            {drawerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {drawerOpen && (
        <div
          className={`mt-2 p-3 rounded-2xl border shadow-lg md:hidden ${
            isNocturnal
              ? 'bg-dark-surface border-dark-outline-variant text-dark-on-surface'
              : 'bg-light-surface border-light-outline-variant text-light-on-surface'
          }`}
        >
          <div className="grid grid-cols-2 gap-1.5">
            {MOBILE_LINKS.map((item) => {
              const active = snapshot.activeChapter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleJump(item.id)}
                  className={`text-left px-3 py-2 rounded-lg font-label text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                    active
                      ? isNocturnal
                        ? 'bg-dark-primary text-dark-on-primary'
                        : 'bg-light-primary-container text-light-on-primary-container'
                      : isNocturnal
                        ? 'hover:bg-dark-surface-container'
                        : 'hover:bg-light-surface-container'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}