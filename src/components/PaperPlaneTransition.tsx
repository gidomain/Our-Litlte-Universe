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
    const id = window.setTimeout(onComplete, 4600);
    return () => window.clearTimeout(id);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 0] }}
      transition={{ duration: 4.6, times: [0, 0.08, 0.82, 1], ease: 'easeInOut' }}
      className="fixed inset-0 z-[70] overflow-hidden pointer-events-none"
    >
      {/* Sky backdrop tracking the plane gently forward */}
      <motion.img
        src={OPENING_ASSETS.background}
        alt=""
        aria-hidden="true"
        initial={{ scale: 1.04, x: 0, y: 0 }}
        animate={{ scale: [1.04, 1.08, 1.36], x: [0, -8, -32], y: [0, 4, 20] }}
        transition={{ duration: 4.6, times: [0, 0.34, 1], ease: EASE_CINEMA }}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#3a263e]/26 via-transparent to-[#fff6fb]/42" />

      {/* Beat 1: Letter sheet visibly folds into triangular creases */}
      <motion.div
        initial={{ opacity: 1, scale: 1, rotateX: 0 }}
        animate={{
          opacity: [1, 1, 0.9, 0],
          scale: [1, 0.72, 0.42, 0.3],
          rotateX: [0, 42, 68, 75],
          rotateZ: [0, -4, -14, -18],
        }}
        transition={{ duration: 1.75, times: [0, 0.48, 0.82, 1], ease: EASE_CINEMA }}
        className="absolute inset-0 flex items-center justify-center perspective-scene"
      >
        <div
          style={{
            background: 'radial-gradient(ellipse at 30% 20%, #FFFDFA 0%, #FDF5EC 65%, #F4E6DA 100%)',
          }}
          className="relative w-[300px] sm:w-[400px] aspect-[4/3] rounded-[14px] border border-[#E2C9AE] shadow-[0_24px_54px_rgba(78,48,82,0.24)] overflow-hidden"
        >
          {/* Left wing crease folding inward */}
          <motion.div
            initial={{ rotateY: 0, opacity: 0 }}
            animate={{ rotateY: [0, -68, -110], opacity: [0, 0.85, 0.95] }}
            transition={{ duration: 1.5, times: [0, 0.55, 1], ease: EASE_CINEMA }}
            style={{ transformOrigin: 'right center' }}
            className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#F3E3D5] to-[#FFFDFA] border-r border-[#D9BC9D]/70"
          />
          {/* Right wing crease folding inward */}
          <motion.div
            initial={{ rotateY: 0, opacity: 0 }}
            animate={{ rotateY: [0, 68, 110], opacity: [0, 0.85, 0.95] }}
            transition={{ duration: 1.5, times: [0, 0.55, 1], ease: EASE_CINEMA }}
            style={{ transformOrigin: 'left center' }}
            className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#F3E3D5] to-[#FFFDFA] border-l border-[#D9BC9D]/70"
          />
          {/* Diagonal fold lines */}
          <svg viewBox="0 0 400 300" className="absolute inset-0 w-full h-full" aria-hidden="true">
            <motion.line
              x1="0" y1="0" x2="200" y2="150"
              stroke="#C9966B" strokeWidth="1.4" strokeDasharray="6 6"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: [0, 0.8, 0.4] }}
              transition={{ duration: 1.1, ease: EASE_CINEMA }}
            />
            <motion.line
              x1="400" y1="0" x2="200" y2="150"
              stroke="#C9966B" strokeWidth="1.4" strokeDasharray="6 6"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: [0, 0.8, 0.4] }}
              transition={{ duration: 1.1, ease: EASE_CINEMA }}
            />
            <motion.line
              x1="200" y1="0" x2="200" y2="300"
              stroke="#C9966B" strokeWidth="1.2"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: [0, 0.65, 0.35] }}
              transition={{ duration: 0.9, ease: EASE_CINEMA }}
            />
          </svg>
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
          d="M 560 390 C 660 340, 790 250, 1110 130"
          fill="none"
          stroke="url(#planeTrail)"
          strokeWidth="3"
          strokeDasharray="10 10"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: [0, 0, 1], opacity: [0, 0, 0.9, 0] }}
          transition={{ duration: 4.1, times: [0, 0.32, 0.85, 1], ease: 'easeInOut' }}
        />
        <defs>
          <linearGradient id="planeTrail" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F5C69A" stopOpacity="0.1" />
            <stop offset="48%" stopColor="#FFF7EE" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#7CECE0" stopOpacity="0.9" />
          </linearGradient>
        </defs>
      </svg>

      {/* Beat 2: Folded ivory paper plane lifts off from center and glides into the 3D world */}
      <motion.div
        initial={{ x: 0, y: 0, rotate: -14, scale: 0.45, opacity: 0 }}
        animate={{
          x: [0, 0, '8vw', '28vw', '46vw'],
          y: [0, 0, '-6vh', '-18vh', '-30vh'],
          rotate: [-14, -16, -18, -12, -8],
          scale: [0.45, 0.95, 1.05, 0.65, 0.25],
          opacity: [0, 0, 1, 1, 0],
        }}
        transition={{ duration: 4.2, times: [0, 0.28, 0.42, 0.78, 1], ease: EASE_CINEMA }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <svg viewBox="0 0 180 120" className="w-36 sm:w-44 h-auto drop-shadow-[0_18px_28px_rgba(92,58,95,0.28)]">
          <polygon points="8,58 172,18 96,76" fill="#FFFDFA" stroke="#DFC4A6" strokeWidth="1.5" />
          <polygon points="8,58 96,76 74,106" fill="#F4E6DA" stroke="#DFC4A6" strokeWidth="1.2" />
          <polygon points="96,76 172,18 118,98" fill="#FDF5EC" stroke="#D8B692" strokeWidth="1.2" />
          <line x1="96" y1="76" x2="172" y2="18" stroke="#C9966B" strokeWidth="1.4" />
        </svg>
      </motion.div>

      {/* Soft narrative captions synced with fold & flight */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: [0, 1, 1, 0], y: [10, 0, 0, -6] }}
        transition={{ duration: 1.75, times: [0, 0.2, 0.78, 1] }}
        className="absolute inset-x-0 bottom-14 sm:bottom-16 text-center font-script text-2xl sm:text-3xl text-[#5F4159] drop-shadow-[0_2px_10px_rgba(255,255,255,0.92)]"
      >
        melipat surat ini menjadi doa kecil...
      </motion.p>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: [0, 0, 1, 1, 0], y: [10, 10, 0, 0, -8] }}
        transition={{ duration: 4.3, times: [0, 0.36, 0.46, 0.82, 1] }}
        className="absolute inset-x-0 bottom-14 sm:bottom-16 text-center font-script text-2xl sm:text-3xl text-[#5F4159] drop-shadow-[0_2px_10px_rgba(255,255,255,0.92)]"
      >
        terbang menuju dunia kita...
      </motion.p>
    </motion.div>
  );
}
