import { useState, useEffect, useCallback } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { BiUpArrowAlt } from 'react-icons/bi';
import BottomNav from '../ui/BottomNav';
import SiteFooter from '../ui/SiteFooter';
import Splash from '../ui/Splash';
import { useReduceMotionPref } from '../ui/motionPref';
import AuthModal from "../../login/AuthModal";

function ParentComponent() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showTop, setShowTop] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [reduceMotion] = useReduceMotionPref();

  useEffect(() => {
    const handleOpenAuthModal = () => setIsAuthModalOpen(true);
    window.addEventListener('openAuthModal', handleOpenAuthModal);
    return () => window.removeEventListener('openAuthModal', handleOpenAuthModal);
  }, []);

  const activePage =
    location.pathname === '/'                  ? 'home'
    : location.pathname.startsWith('/movies')  ? 'movies'
    : location.pathname.startsWith('/series')  ? 'series'
    : location.pathname.startsWith('/search')  ? 'search'
    : location.pathname.startsWith('/watchlist') ? 'watchlist'
    : location.pathname.startsWith('/profile') ? 'profile'
    : location.pathname.startsWith('/history') ? 'history'
    : location.pathname.startsWith('/person')  ? 'search'
    : location.pathname.startsWith('/movie/')  ? 'movies'
    : location.pathname.startsWith('/tv/')     ? 'series'
    : 'home';

  const handleScroll = useCallback(() => {
    setShowTop(window.scrollY > 600);
  }, []);
  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  // Sembunyikan menu bawah saat keyboard layar terbuka (hanya perangkat sentuh; di PC menu selalu tampil)
  useEffect(() => {
    if (!window.matchMedia('(hover: none)').matches) return;
    let timeoutId;
    const handleFocus = (e) => {
      const tag = e.target.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') {
        setKeyboardOpen(true);
      }
    };
    const handleBlur = (e) => {
      const tag = e.target.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') {
        // Delay closing slightly to prevent flicker if jumping between inputs
        timeoutId = setTimeout(() => {
          // Double check if focus moved to another input
          const activeTag = document.activeElement?.tagName?.toLowerCase();
          if (activeTag !== 'input' && activeTag !== 'textarea') {
            setKeyboardOpen(false);
          }
        }, 150);
      }
    };

    // Use capture phase for focus/blur as they are much more reliable than focusin/focusout bubbling on iOS PWAs
    document.addEventListener('focus', handleFocus, true);
    document.addEventListener('blur', handleBlur, true);

    const vv = window.visualViewport;
    const handleResize = () => {
      if (vv && vv.height < window.innerHeight * 0.85) {
        setKeyboardOpen(true);
      }
    };
    if (vv) vv.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('focus', handleFocus, true);
      document.removeEventListener('blur', handleBlur, true);
      if (vv) vv.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleNavigation = (page) => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (page === 'home')        navigate('/');
    else if (page === 'movies') navigate('/movies');
    else if (page === 'series') navigate('/series');
    else                        navigate(`/${page}`);
  };

  return (
    <MotionConfig reducedMotion={reduceMotion ? 'always' : 'user'}>
      <div className="min-h-screen relative text-white bg-vanta-bg">
        <Splash />
        <AnimatePresence>
          {showTop && (
            <motion.button
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              whileTap={{ scale: 0.88 }}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-4 md:right-8 z-40 w-12 h-12 flex items-center justify-center rounded-full bg-vanta text-vanta-ink shadow-lg shadow-black/50"
              aria-label="Kembali ke atas"
            >
              <BiUpArrowAlt className="text-2xl" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Isi halaman — transisi hanya opacity supaya elemen sticky/fixed tetap benar */}
        <div className="pb-[calc(4.5rem+env(safe-area-inset-bottom))]">
          <motion.main
            key={location.pathname.split('/')[1] || 'home'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.main>
          {location.pathname === '/' && <SiteFooter />}
        </div>

        <BottomNav activePage={activePage} onNavigate={handleNavigation} hidden={keyboardOpen} />

        <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      </div>
    </MotionConfig>
  );
}

export default ParentComponent;
