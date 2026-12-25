import { useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlay, FaStar } from 'react-icons/fa';
import { BiArrowBack, BiSearch, BiShareAlt, BiBookmark, BiSolidBookmark } from 'react-icons/bi';

const BACKDROP = 'https://image.tmdb.org/t/p/w1280';
const POSTER = 'https://image.tmdb.org/t/p/w500';

const iconBtn = 'v-press w-11 h-11 rounded-full flex items-center justify-center text-white text-[22px] hover:bg-white/10';

/** Bagian atas halaman detail film & serial */
export default function DetailHero({
  title, tagline, backdropPath, posterPath, rating, meta = [], genres = [],
  inWatchlist, onToggleWatchlist, onBack, onPlay, playLabel = 'Tonton Sekarang',
}) {
  const navigate = useNavigate();
  const [toast, setToast] = useState('');

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setToast('Tautan disalin');
        setTimeout(() => setToast(''), 1800);
      }
    } catch { /* dibatalkan pengguna */ }
  };

  return (
    <div className="relative w-full min-h-[66svh] md:min-h-[78vh] flex flex-col justify-end pt-32 pb-6 md:pb-14">
      <div className="absolute inset-0 select-none overflow-hidden">
        {backdropPath || posterPath ? (
          <img src={`${BACKDROP}${backdropPath || posterPath}`} alt="" className="v-kenburns w-full h-full object-cover object-top" />
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-[#1a1c2a] to-vanta-bg" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-vanta-bg via-vanta-bg/60 via-30% to-transparent" />
        <div className="absolute inset-0 hidden md:block bg-gradient-to-r from-vanta-bg/90 via-vanta-bg/30 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 to-transparent" />
      </div>

      <div className="absolute top-0 inset-x-0 z-20 px-2.5 md:px-8 pt-[calc(env(safe-area-inset-top)+0.75rem)] md:pt-6 flex items-center">
        <button onClick={onBack} aria-label="Kembali" className={iconBtn}><BiArrowBack /></button>
        <div className="ml-auto flex">
          <button onClick={() => navigate('/search')} aria-label="Cari" className={iconBtn}><BiSearch /></button>
          <button onClick={share} aria-label="Bagikan" className={iconBtn}><BiShareAlt /></button>
        </div>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-20 right-4 z-30 bg-vanta text-vanta-ink text-sm font-medium px-4 py-2 rounded-xl"
          >
            {toast}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 md:px-12 flex items-end gap-10">
        {posterPath && (
          <img src={`${POSTER}${posterPath}`} alt={title} className="v-rise hidden md:block w-52 lg:w-60 rounded-2xl ring-1 ring-white/10 shadow-2xl shadow-black/70" />
        )}

        <div className="flex-1 min-w-0 max-w-2xl">
          {tagline && <p className="v-rise text-vanta/70 text-sm mb-2 hidden md:block">{tagline}</p>}
          <h1 style={{ '--i': 1 }} className="v-rise text-[30px] md:text-5xl lg:text-6xl font-bold text-white leading-[1.12] text-balance mb-3">
            {title}
          </h1>

          <div style={{ '--i': 2 }} className="v-rise flex flex-wrap items-center gap-x-4 gap-y-2.5 text-[15px] text-gray-300 mb-6">
            {rating && (
              <span className="flex items-center gap-1.5 text-white"><FaStar className="text-vanta-gold" /> {rating}</span>
            )}
            {meta.filter(Boolean).map(m => <span key={m}>{m}</span>)}
            {genres.length > 0 && (
              <span className="flex flex-wrap gap-1.5">
                {genres.map(g => (
                  <span key={g.id} className="bg-white/[0.12] text-white text-xs font-medium px-2 py-1 rounded-md">{g.name}</span>
                ))}
              </span>
            )}
          </div>

          <div style={{ '--i': 3 }} className="v-rise flex gap-3 md:max-w-md">
            <button
              onClick={onPlay}
              className="v-press group flex-1 h-[52px] flex items-center justify-center gap-3 rounded-2xl bg-vanta hover:bg-white text-vanta-ink font-bold text-base"
            >
              <FaPlay className="text-sm transition-transform duration-200 group-hover:translate-x-0.5" />
              {playLabel}
            </button>
            <button
              onClick={onToggleWatchlist}
              aria-pressed={!!inWatchlist}
              aria-label={inWatchlist ? 'Hapus dari Daftar Saya' : 'Simpan ke Daftar Saya'}
              className="v-press w-[52px] h-[52px] shrink-0 rounded-2xl bg-vanta-card/80 backdrop-blur border border-white/10 hover:border-white/30 flex items-center justify-center text-[22px] text-white"
            >
              {inWatchlist ? <BiSolidBookmark key="on" className="v-pop text-vanta" /> : <BiBookmark key="off" className="v-pop" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

DetailHero.propTypes = {
  title: PropTypes.string.isRequired,
  tagline: PropTypes.string,
  backdropPath: PropTypes.string,
  posterPath: PropTypes.string,
  rating: PropTypes.string,
  meta: PropTypes.arrayOf(PropTypes.string),
  genres: PropTypes.array,
  inWatchlist: PropTypes.bool,
  onToggleWatchlist: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  onPlay: PropTypes.func.isRequired,
  playLabel: PropTypes.string,
};
