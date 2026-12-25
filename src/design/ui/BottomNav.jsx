import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import { BiHomeAlt2, BiSolidHome, BiCompass, BiSolidCompass, BiBookmark, BiSolidBookmark, BiUser, BiSolidUser } from 'react-icons/bi';

const TABS = [
  { id: 'home',      page: 'home',      icon: BiHomeAlt2, on: BiSolidHome,     label: 'Beranda' },
  { id: 'explore',   page: 'search',    icon: BiCompass,  on: BiSolidCompass,  label: 'Jelajahi' },
  { id: 'watchlist', page: 'watchlist', icon: BiBookmark, on: BiSolidBookmark, label: 'Daftar Saya' },
  { id: 'profile',   page: 'profile',   icon: BiUser,     on: BiSolidUser,     label: 'Profil' },
];

/** Navigasi bawah untuk HP, tablet, dan PC */
export default function BottomNav({ activePage, onNavigate, hidden }) {
  const active = ['movies', 'series', 'search'].includes(activePage) ? 'explore'
    : activePage === 'history' ? 'profile'
    : activePage;

  return (
    <nav
      aria-label="Navigasi utama"
      className={`fixed bottom-0 inset-x-0 z-50 bg-vanta-bg/90 backdrop-blur-xl border-t border-white/[0.07] justify-center px-2 pt-1.5 pb-[calc(env(safe-area-inset-bottom)+0.4rem)] ${hidden ? 'hidden' : 'flex'}`}
    >
      {TABS.map(({ id, page, icon, on, label }) => {
        const isActive = active === id;
        const Icon = isActive ? on : icon;
        return (
          <motion.button
            key={id}
            whileTap={{ scale: 0.88 }}
            onClick={() => onNavigate(page)}
            aria-current={isActive ? 'page' : undefined}
            className={`relative flex-1 max-w-[150px] min-h-[52px] flex flex-col items-center justify-center gap-1 transition-colors duration-200 ${isActive ? 'text-white' : 'text-gray-400 hover:text-white'}`}
          >
            {isActive && (
              <motion.span
                layoutId="nav-glow"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="absolute -top-1.5 h-[2px] w-9 rounded-full bg-vanta shadow-[0_2px_14px_2px_rgba(228,228,244,0.45)]"
              />
            )}
            <Icon key={String(isActive)} className={`text-[23px] ${isActive ? 'v-pop' : ''}`} />
            <span className={`text-[11px] leading-none ${isActive ? 'font-bold' : 'font-normal'}`}>{label}</span>
          </motion.button>
        );
      })}
    </nav>
  );
}

BottomNav.propTypes = {
  activePage: PropTypes.string.isRequired,
  onNavigate: PropTypes.func.isRequired,
  hidden: PropTypes.bool,
};
