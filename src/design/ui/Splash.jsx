import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LogoMark, LogoWord } from './Logo';

const KEY = 'vanta_splash_seen';
const seen = () => {
  try { return !!sessionStorage.getItem(KEY); } catch { return true; }
};

/** Intro logo singkat, hanya sekali per sesi. */
export default function Splash() {
  const [show, setShow] = useState(() => !seen());

  useEffect(() => {
    if (!show) return;
    const id = setTimeout(() => {
      try { sessionStorage.setItem(KEY, '1'); } catch { /* abaikan */ }
      setShow(false);
    }, 1100);
    return () => clearTimeout(id);
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="splash"
          aria-hidden="true"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[100] bg-vanta-bg flex flex-col items-center justify-center gap-6 pointer-events-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ scale: 1.15 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <LogoMark className="w-32" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <LogoWord className="w-40" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
