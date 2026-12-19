import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, X } from 'lucide-react';
import { STORY_CONTENT } from '../../content/storyContent';

interface SurpriseModalProps {
  open: boolean;
  onClose: () => void;
}

export function SurpriseModal({ open, onClose }: SurpriseModalProps) {
  const { surprise } = STORY_CONTENT;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="surprise-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-midnight/80 backdrop-blur-md perspective-scene"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotateX: 12, y: 20 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl bg-dark-surface text-dark-on-surface border border-soft-gold/55 p-7 sm:p-8 shadow-[0_28px_70px_rgba(0,0,0,0.45)] text-center"
          >
            <button
              type="button"
              aria-label="Close secret message"
              onClick={onClose}
              className="absolute top-4 right-4 inline-flex items-center justify-center w-8 h-8 rounded-full bg-dark-surface-container text-dark-on-surface hover:bg-dark-primary hover:text-dark-on-primary transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex flex-col items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-dark-surface-container border border-soft-gold/60 flex items-center justify-center shadow-[0_0_28px_rgba(225,194,139,0.28)]">
                <Sparkles className="w-6 h-6 text-dark-primary" aria-hidden="true" />
              </div>

              <h3 id="surprise-modal-title" className="font-headline text-2xl sm:text-3xl font-medium text-dark-on-surface">
                {surprise.modalTitle}
              </h3>

              <p className="font-body text-sm sm:text-[15px] text-dark-on-surface-variant leading-relaxed">
                {surprise.modalBody}
              </p>

              <p className="font-script text-3xl text-dark-primary pt-1">
                {surprise.modalSignature}
              </p>

              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-6 py-2.5 rounded-full bg-dark-primary text-dark-on-primary font-label text-xs font-semibold uppercase tracking-[0.18em] hover:scale-[1.03] transition-transform cursor-pointer"
              >
                Keep Exploring
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}