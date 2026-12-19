import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import type { LoveNote } from '../../types/story';

interface NoteModalProps {
  note: LoveNote | null;
  noteNumber: number;
  onClose: () => void;
}

export function NoteModal({ note, noteNumber, onClose }: NoteModalProps) {
  useEffect(() => {
    if (!note) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [note, onClose]);

  return (
    <AnimatePresence>
      {note && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="note-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-midnight/70 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-warm-ivory text-light-on-surface border border-light-outline-variant p-6 sm:p-8 shadow-2xl"
          >
            <header className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="font-label text-[11px] font-semibold uppercase tracking-[0.22em] text-light-primary">
                  Little Note 0{noteNumber}
                </span>
                <h3
                  id="note-modal-title"
                  className="font-script text-3xl text-light-on-surface mt-1 leading-tight"
                >
                  {note.title}
                </h3>
              </div>

              <button
                type="button"
                aria-label="Close note"
                onClick={onClose}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-primary-container transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </header>

            <p className="font-body text-base sm:text-[17px] text-light-on-surface-variant leading-relaxed">
              {note.message}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}