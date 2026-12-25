import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const MARK = '/vanta-mark.png';
const WORD = '/vanta-wordmark.png';

/**
 * Animasi pembukaan Vanta+ dengan gaya pita lengkung modern (selaras Vantanime),
 * memakai aset logo Vanta+ transparan tanpa bingkai kotak.
 */
export default function Splash() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const id = setTimeout(() => setShow(false), 2350);
    return () => clearTimeout(id);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="splash"
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] bg-[#07080f] flex flex-col items-center justify-center overflow-hidden pointer-events-none select-none"
        >
          {/* Pita lengkung atas */}
          <motion.svg
            viewBox="0 0 400 220"
            preserveAspectRatio="none"
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-0 left-0 w-full h-[26vh] max-h-[240px]"
          >
            <defs>
              <linearGradient id="vp-ribbon-top" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e4e4f4" stopOpacity="0.22" />
                <stop offset="45%" stopColor="#7c82a8" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#2b2e45" stopOpacity="0.06" />
              </linearGradient>
              <linearGradient id="vp-ribbon-edge-top" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.0" />
                <stop offset="40%" stopColor="#e4e4f4" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#8b90b8" stopOpacity="0.05" />
              </linearGradient>
            </defs>
            <path
              d="M210,0 C190,65 110,95 0,125 L0,168 C135,132 238,90 258,0 Z"
              fill="url(#vp-ribbon-top)"
            />
            <path
              d="M210,0 C190,65 110,95 0,125"
              fill="none"
              stroke="url(#vp-ribbon-edge-top)"
              strokeWidth="1.5"
            />
            <path
              d="M258,0 C238,90 135,132 0,168"
              fill="none"
              stroke="url(#vp-ribbon-edge-top)"
              strokeWidth="1"
            />
          </motion.svg>

          {/* Pita lengkung bawah */}
          <motion.svg
            viewBox="0 0 400 220"
            preserveAspectRatio="none"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-0 left-0 w-full h-[26vh] max-h-[240px]"
          >
            <defs>
              <linearGradient id="vp-ribbon-bot" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e4e4f4" stopOpacity="0.2" />
                <stop offset="50%" stopColor="#7277a0" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#1e2033" stopOpacity="0.08" />
              </linearGradient>
              <linearGradient id="vp-ribbon-edge-bot" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8b90b8" stopOpacity="0.05" />
                <stop offset="55%" stopColor="#e4e4f4" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path
              d="M0,45 C145,58 290,92 385,220 L400,220 L400,175 C295,62 150,24 0,8 Z"
              fill="url(#vp-ribbon-bot)"
            />
            <path
              d="M0,8 C150,24 295,62 400,175"
              fill="none"
              stroke="url(#vp-ribbon-edge-bot)"
              strokeWidth="1.5"
            />
          </motion.svg>

          {/* Cahaya radial lembut di belakang logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.65 }}
            animate={{ opacity: 0.6, scale: 1.1 }}
            transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
            className="absolute w-72 h-72 rounded-full bg-vanta/20 blur-[95px]"
          />

          {/* Konten utama: simbol V + orbit + wordmark + subtitel */}
          <div className="relative flex flex-col items-center px-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.78, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex items-center justify-center w-[220px] sm:w-[250px] h-[145px] sm:h-[160px]"
            >
              {/* Lingkaran orbit tipis di belakang & depan simbol */}
              <svg
                viewBox="0 0 280 140"
                className="absolute inset-0 w-full h-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="vp-orbit" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#9aa0c8" stopOpacity="0.85" />
                    <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#a7add4" stopOpacity="0.65" />
                  </linearGradient>
                </defs>
                <motion.ellipse
                  cx="140"
                  cy="82"
                  rx="118"
                  ry="28"
                  transform="rotate(-11 140 82)"
                  fill="none"
                  stroke="url(#vp-orbit)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.9 }}
                  transition={{ duration: 1.05, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>

              {/* Simbol V transparan dengan kilau logam */}
              <span
                className="v-shine relative w-[165px] sm:w-[190px] drop-shadow-[0_14px_34px_rgba(228,228,244,0.22)]"
                style={{ '--logo': `url(${MARK})` }}
              >
                <img
                  src={MARK}
                  alt="Vanta+"
                  width={553}
                  height={332}
                  draggable={false}
                  className="block w-full h-auto"
                />
              </span>

              {/* Bintang kilau (+) kecil di kanan atas simbol */}
              <motion.svg
                viewBox="0 0 24 24"
                initial={{ opacity: 0, scale: 0.2, rotate: -30 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 0.6, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="absolute right-[8%] top-[10%] w-8 h-8 text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.85)]"
                fill="currentColor"
              >
                <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z" />
              </motion.svg>
            </motion.div>

            {/* Wordmark VANTA+ transparan */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 w-[205px] sm:w-[235px]"
            >
              <img
                src={WORD}
                alt="VANTA+"
                width={858}
                height={100}
                draggable={false}
                className="block w-full h-auto drop-shadow-[0_6px_22px_rgba(228,228,244,0.22)]"
              />
            </motion.div>

            {/* Subtitel minimalis */}
            <motion.p
              initial={{ opacity: 0, letterSpacing: '0.5em' }}
              animate={{ opacity: 0.72, letterSpacing: '0.38em' }}
              transition={{ duration: 0.75, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 text-[11px] font-medium text-vanta uppercase pl-[0.38em]"
            >
              by oqvanta
            </motion.p>
          </div>

          {/* Garis progres ramping di bagian bawah */}
          <div className="absolute bottom-[10vh] w-28 h-[3px] rounded-full bg-white/15 overflow-hidden">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 2.0, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: '0% 50%' }}
              className="h-full w-full rounded-full bg-gradient-to-r from-vanta/60 via-white to-vanta"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
