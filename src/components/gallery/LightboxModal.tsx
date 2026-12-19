import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem } from '../../types/story';

interface LightboxModalProps {
  items: GalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (nextIndex: number) => void;
}

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onSelectIndex,
}: LightboxModalProps) {
  const touchStartXRef = useRef<number | null>(null);
  const currentItem = activeIndex !== null ? items[activeIndex] ?? null : null;

  const goPrev = () => {
    if (activeIndex === null || items.length === 0) return;
    onSelectIndex((activeIndex - 1 + items.length) % items.length);
  };

  const goNext = () => {
    if (activeIndex === null || items.length === 0) return;
    onSelectIndex((activeIndex + 1) % items.length);
  };

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <AnimatePresence>
      {currentItem && activeIndex !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={currentItem.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-deep-midnight/85 backdrop-blur-md perspective-scene"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, rotateX: 8, y: 18 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => {
              touchStartXRef.current = e.changedTouches[0]?.screenX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null) return;
              const diff = (e.changedTouches[0]?.screenX ?? touchStartXRef.current) - touchStartXRef.current;
              touchStartXRef.current = null;
              if (Math.abs(diff) >= 48) {
                if (diff > 0) goPrev();
                else goNext();
              }
            }}
            className="w-full max-w-3xl rounded-2xl bg-dark-surface text-dark-on-surface border border-dark-outline-variant p-4 sm:p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-dark-primary">
                  {currentItem.category} — {currentItem.dateLabel}
                </span>
                <h3 className="font-headline text-xl sm:text-2xl font-medium text-dark-on-surface mt-0.5">
                  {currentItem.title}
                </h3>
              </div>

              <button
                type="button"
                aria-label="Close lightbox"
                onClick={onClose}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container text-dark-on-surface hover:bg-dark-primary hover:text-dark-on-primary transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative rounded-xl overflow-hidden bg-dark-surface-container-low aspect-[4/3] mb-4 border border-dark-outline-variant/60">
              <img
                src={currentItem.image}
                alt={currentItem.title}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="font-body text-xs sm:text-sm text-dark-on-surface-variant leading-relaxed">
                {currentItem.caption}
              </p>

              <div className="flex items-center gap-2 shrink-0">
                <span className="font-label text-xs text-dark-on-surface-variant/80 pr-1">
                  {activeIndex + 1} / {items.length}
                </span>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={goPrev}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container text-dark-on-surface hover:bg-dark-primary hover:text-dark-on-primary transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={goNext}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container text-dark-on-surface hover:bg-dark-primary hover:text-dark-on-primary transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}