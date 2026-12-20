import { useEffect } from 'react';
import { motion } from 'motion/react';
import { OPENING_ASSETS } from '../content/assets';

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const;

interface PaperPlaneTransitionProps {
  onComplete: () => void;
}

/**
 * Three-beat cinematic transition (4.6s total):
 * 1) 0.0–1.5s: Ivory stationery letter gently folds inward along crisp gold creases.
 * 2) 1.5–3.8s: Folded paper plane lifts off and glides slowly along a curved pastel trail.
 * 3) 3.8–4.6s: Smooth dissolve into the already-mounted 3D world below.
 */
export function PaperPlaneTransition({ onComplete }: PaperPlaneTransitionProps) {
  useEffect(() => {
    const id = window.setTimeout(onComplete, 4800);
    return () => window.clearTimeout(id);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: [1, 1, 1, 0] }}
      transition={{ duration: 4.8, times: [0, 0.25, 0.84, 1], ease: 'easeInOut' }}
      className="fixed inset-0 z-[100] overflow-hidden pointer-events-none bg-[#f5e7f0]"
    >
      {/* Sky backdrop tracking the plane gently forward */}
      <motion.img
        src={OPENING_ASSETS.background}
        alt=""
        aria-hidden="true"
        initial={{ scale: 1.04, x: 0, y: 0 }}
        animate={{ scale: [1.04, 1.09, 1.38], x: [0, -10, -34], y: [0, 4, 22] }}
        transition={{ duration: 4.8, times: [0, 0.36, 1], ease: EASE_CINEMA }}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#3a263e]/26 via-transparent to-[#fff6fb]/42" />

      {/* Beat 1: Letter sheet visibly folds into triangular creases */}
      <motion.div
        initial={{ opacity: 1, scale: 1, rotateX: 0, rotateZ: 0 }}
        animate={{
          opacity: [1, 1, 0.92, 0],
          scale: [1, 0.78, 0.48, 0.32],
          rotateX: [0, 34, 62, 72],
          rotateZ: [0, -4, -12, -16],
        }}
        transition={{ duration: 1.9, times: [0, 0.45, 0.82, 1], ease: EASE_CINEMA }}
        className="absolute inset-0 flex items-center justify-center perspective-scene"
      >
        <div
          style={{
            background: 'radial-gradient(ellipse at 30% 20%, #FFFDFA 0%, #FDF5EC 65%, #F4E6DA 100%)',
          }}
          className="relative w-[300px] sm:w-[420px] aspect-[4/3] rounded-[14px] border border-[#DFC4A6] shadow-[0_24px_54px_rgba(78,48,82,0.28)] overflow-hidden"
        >
          {/* Left wing crease folding inward */}
          <motion.div
            initial={{ rotateY: 0, opacity: 0.25 }}
            animate={{ rotateY: [0, -68, -112], opacity: [0.25, 0.88, 0.98] }}
            transition={{ duration: 1.55, times: [0, 0.55, 1], ease: EASE_CINEMA }}
            style={{ transformOrigin: 'right center' }}
            className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#F0DEC9] to-[#FFFDFA] border-r border-[#C9966B]/70"
          />
          {/* Right wing crease folding inward */}
          <motion.div
            initial={{ rotateY: 0, opacity: 0.25 }}
            animate={{ rotateY: [0, 68, 112], opacity: [0.25, 0.88, 0.98] }}
            transition={{ duration: 1.55, times: [0, 0.55, 1], ease: EASE_CINEMA }}
            style={{ transformOrigin: 'left center' }}
            className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#F0DEC9] to-[#FFFDFA] border-l border-[#C9966B]/70"
          />
          {/* Gold diagonal fold lines */}
          <svg viewBox="0 0 400 300" className="absolute inset-0 w-full h-full" aria-hidden="true">
            <motion.line
              x1="0" y1="0" x2="200" y2="150"
              stroke="#C9966B" strokeWidth="1.8" strokeDasharray="7 6"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: [0, 0.9, 0.55] }}
              transition={{ duration: 1.15, ease: EASE_CINEMA }}
            />
            <motion.line
              x1="400" y1="0" x2="200" y2="150"
              stroke="#C9966B" strokeWidth="1.8" strokeDasharray="7 6"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: [0, 0.9, 0.55] }}
              transition={{ duration: 1.15, ease: EASE_CINEMA }}
            />
            <motion.line
              x1="200" y1="0" x2="200" y2="300"
              stroke="#C9966B" strokeWidth="1.4"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: [0, 0.75, 0.4] }}
              transition={{ duration: 0.95, ease: EASE_CINEMA }}
            />
          </svg>
          <p className="relative z-10 flex h-full items-center justify-center font-script text-2xl sm:text-3xl text-[#8A5B72]">
            Untuk Cina ♡
          </p>
        </div>
      </motion.div>

      {/* Curved golden flight trail appearing as the plane takes off */}
      <svg
        viewBox="0 0 1200 700"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <motion.path
          d="M 520 400 C 660 330, 820 240, 1140 120"
          fill="none"
          stroke="url(#planeTrail)"
          strokeWidth="3.5"
          strokeDasharray="10 10"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: [0, 0, 1], opacity: [0, 0, 0.95, 0] }}
          transition={{ duration: 4.3, times: [0, 0.34, 0.84, 1], ease: 'easeInOut' }}
        />
        <defs>
          <linearGradient id="planeTrail" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F5C69A" stopOpacity="0.1" />
            <stop offset="48%" stopColor="#FFF7EE" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#7CECE0" stopOpacity="0.95" />
          </linearGradient>
        </defs>
      </svg>

      {/* Beat 2: Folded ivory paper plane lifts off from center and glides into the 3D world */}
      <motion.div
        initial={{ x: 0, y: 0, rotate: -12, scale: 0.65, opacity: 0 }}
        animate={{
          x: [0, 0, '8vw', '28vw', '48vw'],
          y: [0, 0, '-6vh', '-18vh', '-30vh'],
          rotate: [-12, -16, -18, -12, -8],
          scale: [0.65, 1.05, 1.15, 0.72, 0.28],
          opacity: [0, 0, 1, 1, 0],
        }}
        transition={{ duration: 4.4, times: [0, 0.3, 0.44, 0.8, 1], ease: EASE_CINEMA }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <svg viewBox="0 0 180 120" className="w-40 sm:w-52 h-auto drop-shadow-[0_20px_30px_rgba(92,58,95,0.32)]">
          <polygon points="8,58 172,18 96,76" fill="#FFFDFA" stroke="#DFC4A6" strokeWidth="1.6" />
          <polygon points="8,58 96,76 74,106" fill="#F2E2D4" stroke="#DFC4A6" strokeWidth="1.3" />
          <polygon points="96,76 172,18 118,98" fill="#FDF5EC" stroke="#D8B692" strokeWidth="1.3" />
          <line x1="96" y1="76" x2="172" y2="18" stroke="#C9966B" strokeWidth="1.6" />
        </svg>
      </motion.div>

      {/* Soft narrative captions synced cleanly without overlapping */}
      <motion.p
        initial={{ opacity: 1, y: 0 }}
        animate={{ opacity: [1, 1, 0], y: [0, 0, -6] }}
        transition={{ duration: 1.65, times: [0, 0.72, 1] }}
        className="absolute inset-x-0 bottom-14 sm:bottom-16 text-center font-script text-2xl sm:text-3xl text-[#5F4159] drop-shadow-[0_2px_10px_rgba(255,255,255,0.94)]"
      >
        melipat surat ini menjadi doa kecil...
      </motion.p>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: [0, 0, 1, 1, 0], y: [10, 10, 0, 0, -8] }}
        transition={{ duration: 4.5, times: [0, 0.46, 0.56, 0.86, 1] }}
        className="absolute inset-x-0 bottom-14 sm:bottom-16 text-center font-script text-2xl sm:text-3xl text-[#5F4159] drop-shadow-[0_2px_10px_rgba(255,255,255,0.94)]"
      >
        terbang menuju dunia kita...
      </motion.p>
    </motion.div>
  );
}
