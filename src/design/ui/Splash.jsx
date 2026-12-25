import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/** Animasi pembukaan logo Vanta+ setiap kali aplikasi dibuka. */
export default function Splash() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const id = setTimeout(() => setShow(false), 2200);
    return () => clearTimeout(id);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="splash"
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] bg-[#05060b] flex flex-col items-center justify-center overflow-hidden pointer-events-none select-none"
        >
          {/* Ambient radial glow */}
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 0.55, scale: 1.15 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute w-80 h-80 rounded-full bg-vanta/20 blur-[90px]"
          />

          {/* Main logo artwork with cinematic reveal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.78, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-[82vw] max-w-[380px] rounded-2xl overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.85)] ring-1 ring-white/10"
          >
            <img
              src="/vanta-intro.jpg"
              alt="Vanta+"
              draggable={false}
              className="block w-full h-auto"
            />
            {/* Silver shimmer sweep */}
            <motion.div
              initial={{ x: '-120%' }}
              animate={{ x: '220%' }}
              transition={{ duration: 1.1, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent -skew-x-12"
            />
          </motion.div>

          {/* Subtle loading hairline */}
          <div className="relative mt-8 w-32 h-[2px] rounded-full bg-white/10 overflow-hidden">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.85, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: '0% 50%' }}
              className="h-full w-full bg-gradient-to-r from-vanta/40 via-white to-vanta/60"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
