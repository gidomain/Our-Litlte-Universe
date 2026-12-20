import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Mail, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import { OPENING_ASSETS, PROP_URLS } from '../content/assets';

export type OpeningStage = 'sealed' | 'opening' | 'letter';

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const;

interface OpeningProps {
  stage: OpeningStage;
  onOpenEnvelope: () => void;
  onStartFilm: () => void;
  onCloseLetter: () => void;
}

export function Opening({
  stage,
  onOpenEnvelope,
  onStartFilm,
  onCloseLetter,
}: OpeningProps) {
  useEffect(() => {
    if (stage !== 'letter') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseLetter();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stage, onCloseLetter]);

  return (
    <>
      {/* Dreamy pastel fluffy sky backdrop */}
      <motion.div
        className="absolute inset-0 will-change-transform"
        animate={{
          scale: stage === 'sealed' ? 1 : stage === 'opening' ? 1.12 : 1.06,
        }}
        transition={{ duration: 1.15, ease: EASE_CINEMA }}
      >
        <img
          src={OPENING_ASSETS.background}
          alt="Latar awan 3D fluffy pastel"
          className="w-full h-full object-cover object-center pointer-events-none"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-[#fff7fb]/30 via-transparent to-[#f6e6f0]/48 pointer-events-none" />

      {/* Subtle floating birthday accents */}
      <motion.img
        src={PROP_URLS.confetti}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[380px] sm:w-[640px] md:w-[820px] opacity-48"
        animate={{
          opacity: stage === 'sealed' ? 0.48 : 0.1,
          scale: stage === 'sealed' ? 1 : 1.06,
        }}
        transition={{ duration: 0.9, ease: EASE_CINEMA }}
      />
      <motion.img
        src={PROP_URLS.balloonBouquet}
        alt=""
        aria-hidden="true"
        className="hidden sm:block absolute bottom-6 left-[2%] w-32 md:w-44 drop-shadow-[0_18px_30px_rgba(120,85,115,0.22)] pointer-events-none"
        animate={{
          y: [0, -10, 0],
          rotate: [-2, 2, -2],
          opacity: stage === 'sealed' ? 0.95 : 0.14,
        }}
        transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.img
        src={PROP_URLS.balloonStar}
        alt=""
        aria-hidden="true"
        className="hidden sm:block absolute top-14 left-[5%] w-20 md:w-28 drop-shadow-[0_14px_26px_rgba(232,140,175,0.26)] pointer-events-none"
        animate={{
          y: [0, -12, 0],
          rotate: [-5, 4, -5],
          opacity: stage === 'sealed' ? 0.92 : 0.14,
        }}
        transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.img
        src={PROP_URLS.balloonHeart}
        alt=""
        aria-hidden="true"
        className="hidden sm:block absolute top-14 right-[5%] w-20 md:w-28 drop-shadow-[0_14px_26px_rgba(94,210,200,0.26)] pointer-events-none"
        animate={{
          y: [0, 10, 0],
          rotate: [5, -4, 5],
          opacity: stage === 'sealed' ? 0.92 : 0.14,
        }}
        transition={{ duration: 5.9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.img
        src={PROP_URLS.giftCluster}
        alt=""
        aria-hidden="true"
        className="hidden md:block absolute bottom-5 right-[2%] w-36 lg:w-44 drop-shadow-[0_16px_28px_rgba(120,85,115,0.22)] pointer-events-none"
        animate={{ y: [0, -5, 0], opacity: stage === 'sealed' ? 0.94 : 0.14 }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="relative z-10 w-full h-full max-w-6xl mx-auto px-4 flex flex-col items-center justify-center text-center">
        <motion.div
          animate={{ opacity: stage === 'sealed' ? 1 : 0, y: stage === 'sealed' ? 0 : -24 }}
          transition={{ duration: 0.65, ease: EASE_CINEMA }}
          className="mb-3"
        >
          <p className="text-[11px] font-medium tracking-[0.28em] uppercase text-[#6A526F] mb-1">
            22 · 12 · 2026 — Untuk Natalia Diana Christy
          </p>
          <p className="font-script text-2xl sm:text-3xl text-[#B96982] mb-0.5 leading-snug">
            Selamat ulang tahun ke-21, sayang
          </p>
          <h1 className="font-display font-semibold text-4xl sm:text-5xl md:text-6xl text-[#4B344D] drop-shadow-[0_2px_16px_rgba(255,255,255,0.92)] leading-tight">
            Untuk Cina, Dari Juan.
          </h1>
          {/* Delicate SVG pen-stroke underline flourish */}
          <svg
            viewBox="0 0 240 16"
            aria-hidden="true"
            className="mx-auto mt-1 w-44 sm:w-56 h-4 text-[#D39E72]"
          >
            <motion.path
              d="M12 10 Q 120 2 228 10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.9 }}
              transition={{ duration: 1.4, delay: 0.35, ease: EASE_CINEMA }}
            />
          </svg>
          <p className="text-xs sm:text-sm text-[#66506B] mt-1">
            Ada sebuah surat kecil yang ingin aku titipkan untukmu hari ini.
          </p>
        </motion.div>

        <div className="relative w-full grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center justify-items-center gap-4 md:gap-6">
          <motion.img
            src={OPENING_ASSETS.maleChibi}
            alt="Avatar Chibi Juan"
            className="hidden md:block w-48 lg:w-56 object-contain drop-shadow-[0_20px_30px_rgba(85,58,95,0.2)]"
            animate={{
              y: [0, -8, 0],
              x: stage === 'sealed' ? 0 : -60,
              opacity: stage === 'sealed' ? 1 : 0,
            }}
            transition={{
              y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' },
              x: { duration: 0.8, ease: EASE_CINEMA },
              opacity: { duration: 0.45 },
            }}
          />

          {/* Tactile physical envelope with subtle float & smooth open transition */}
          <motion.div
            className="relative flex flex-col items-center perspective-scene"
            animate={{
              scale: stage === 'sealed' ? 1 : stage === 'opening' ? 1.15 : 0.94,
              y: stage === 'sealed' ? [0, -6, 0] : stage === 'opening' ? 8 : 0,
              opacity: stage === 'letter' ? 0 : 1,
            }}
            transition={{
              scale: { duration: 0.85, ease: EASE_CINEMA },
              y: stage === 'sealed' ? { duration: 4.6, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.8 },
              opacity: { duration: 0.55 },
            }}
          >
            {/* Soft radial glow behind envelope */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(255,244,234,0.8)_0%,rgba(255,220,235,0.25)_48%,transparent_72%)] blur-xl"
            />
            <button
              type="button"
              onClick={onOpenEnvelope}
              aria-label="Buka amplop surat dari Juan"
              className="relative z-10 w-[264px] sm:w-[328px] md:w-[372px] aspect-[4/3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38B8C8] rounded-3xl cursor-pointer group"
            >
              <motion.img
                src={OPENING_ASSETS.envelope}
                alt="Amplop bulu tertutup J ♡ C"
                animate={{
                  opacity: stage === 'sealed' ? 1 : 0,
                  scale: stage === 'sealed' ? 1 : 1.04,
                }}
                transition={{ duration: 0.6, ease: EASE_CINEMA }}
                className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_26px_42px_rgba(125,88,118,0.26)] transition-transform duration-500 group-hover:scale-[1.03] group-hover:-translate-y-1"
              />
              <motion.img
                src={OPENING_ASSETS.envelopeOpen}
                alt="Amplop bulu terbuka J ♡ C"
                initial={false}
                animate={{
                  opacity: stage === 'opening' ? 1 : 0,
                  scale: stage === 'opening' ? 1.04 : 0.96,
                }}
                transition={{ duration: 0.6, ease: EASE_CINEMA }}
                className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_28px_46px_rgba(125,88,118,0.3)]"
              />
            </button>
            <span className="mt-1.5 font-script text-lg sm:text-xl text-[#7B5A74]">
              ketuk amplop untuk membuka · 22.12.2026
            </span>
          </motion.div>

          <motion.img
            src={OPENING_ASSETS.femaleChibi}
            alt="Avatar Chibi Cina"
            className="hidden md:block w-48 lg:w-56 object-contain drop-shadow-[0_20px_30px_rgba(85,58,95,0.2)]"
            animate={{
              y: [0, -8, 0],
              x: stage === 'sealed' ? 0 : 60,
              opacity: stage === 'sealed' ? 1 : 0,
            }}
            transition={{
              y: { duration: 4.8, delay: 0.45, repeat: Infinity, ease: 'easeInOut' },
              x: { duration: 0.8, ease: EASE_CINEMA },
              opacity: { duration: 0.45 },
            }}
          />
        </div>

        <motion.button
          type="button"
          onClick={onOpenEnvelope}
          animate={{ opacity: stage === 'sealed' ? 1 : 0, y: stage === 'sealed' ? 0 : 12 }}
          whileHover={{ scale: 1.035 }}
          whileTap={{ scale: 0.97 }}
          className="mt-5 inline-flex items-center gap-2.5 rounded-full px-8 py-3.5 text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-white bg-gradient-to-r from-[#2EAAB9] via-[#4EC8C6] to-[#2EAAB9] shadow-[0_12px_28px_rgba(46,170,185,0.38),inset_0_1px_2px_rgba(255,255,255,0.6)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38B8C8]"
        >
          <Mail className="w-4 h-4" />
          Buka Suratku
        </motion.button>
      </div>

      {/* Integrated Ivory Parchment Letter Popup */}
      <AnimatePresence>
        {stage === 'letter' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE_CINEMA }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="letter-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#36263D]/30 backdrop-blur-[3px] perspective-scene"
          >
            <motion.div
              initial={{ opacity: 0, y: 34, rotateX: 16, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              exit={{ opacity: 0, y: -18, scale: 0.96 }}
              transition={{ duration: 0.72, ease: EASE_CINEMA }}
              style={{
                background:
                  'radial-gradient(ellipse at 20% 10%, #FFFDFA 0%, #FDF6EE 58%, #F6E9DE 100%)',
              }}
              className="relative w-full max-w-xl max-h-[92dvh] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden rounded-[18px] border border-[#E2C9AE]/80 shadow-[0_24px_60px_rgba(62,40,68,0.26),0_2px_0_rgba(255,255,255,0.8)_inset] px-6 sm:px-9 py-5 sm:py-7 text-center"
            >
              {/* Delicate inner stationery hairline */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 rounded-[12px] border border-[#DFC4A6]/55"
              />

              {/* Subtle close button */}
              <button
                type="button"
                onClick={onCloseLetter}
                aria-label="Tutup surat"
                className="absolute top-3.5 right-3.5 z-10 p-2 rounded-full text-[#8B6F7E] hover:bg-[#EFE0D4]/70 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <Sparkles className="relative w-4 h-4 text-[#C9966B] mx-auto mb-1" />
              <p className="relative text-[10px] sm:text-[11px] font-medium tracking-[0.26em] uppercase text-[#9A7459] mb-1">
                22 Desember 2026 · Surat Pribadi
              </p>
              <h2
                id="letter-title"
                className="relative font-display font-medium text-2xl sm:text-4xl text-[#52344B] mb-0.5"
              >
                Untuk Cina, dari Juan.
              </h2>
              <svg
                viewBox="0 0 180 12"
                aria-hidden="true"
                className="relative mx-auto mb-3.5 w-32 h-3 text-[#D5A377]"
              >
                <motion.path
                  d="M8 7 Q 90 1 172 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.1, delay: 0.25, ease: EASE_CINEMA }}
                />
              </svg>

              <div className="relative space-y-2.5 text-[13.5px] sm:text-[14.5px] leading-[1.62] text-[#55424F] font-body">
                <p>
                  Selamat ulang tahun yang ke-21, Cina. Tak terasa waktu sudah membawa kita
                  berjalan lebih dari setahun, hingga akhirnya hari ulang tahunmu yang kedua
                  kembali kita rayakan bersama.
                </p>
                <p>
                  Awalnya semua begitu sederhana: bertemu di Velrosa, mabar Roblox tanpa pernah
                  menduga sejauh ini. Dari sekadar menemani bermain, kini ceritamu selalu menjadi
                  bagian yang paling aku tunggu setiap hari.
                </p>
                <p>
                  Di balik jarak yang hanya dipertemukan suara dan pesan, ada rindu yang pelan-pelan
                  tumbuh—ingin suatu hari benar-benar bertemu, melihatmu lewat video call, atau
                  menerima kiriman pap darimu. Sebelum hari itu tiba, dunia kecil ini aku buatkan
                  agar bisa kamu kunjungi kapan pun kamu mau.
                </p>
              </div>

              <div className="relative mt-4">
                <p className="font-script text-2xl sm:text-3xl text-[#B9627B] leading-tight">
                  Dari Juan, sayang kamu.
                </p>
                <svg
                  viewBox="0 0 160 18"
                  aria-hidden="true"
                  className="mx-auto mt-0.5 w-36 h-3.5 text-[#D59BA9]"
                >
                  <motion.path
                    d="M14 9 C 48 16, 112 2, 146 10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.25, delay: 0.55, ease: EASE_CINEMA }}
                  />
                </svg>
              </div>

              <div className="relative mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onStartFilm}
                  className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs sm:text-sm font-semibold tracking-[0.12em] uppercase text-white bg-gradient-to-r from-[#2EAAB9] to-[#4EC8C6] shadow-[0_10px_24px_rgba(46,170,185,0.34)] hover:scale-[1.03] transition-transform cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  Masuk ke Dunia Kita
                </button>
                <button
                  type="button"
                  onClick={onCloseLetter}
                  className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-medium text-[#735A67] bg-[#F2E5DA] hover:bg-[#EAD8C9] cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Tutup Amplop
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
