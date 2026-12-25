import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toDetailPath } from '../../pages/Home/urlUtils';
import { motion } from 'framer-motion';
import { FaPlay, FaStar } from 'react-icons/fa';
import { BiPlus, BiCheck, BiSearch, BiBookmark, BiUserCircle } from 'react-icons/bi';
import { LogoMark, LogoWord } from '../ui/Logo';
import { useWatchlist } from '../../context/WatchlistContext';

const API_KEY  = import.meta.env.VITE_TMDB_API;
const BASE_URL = import.meta.env.VITE_BASE_URL;
const BACKDROP = 'https://image.tmdb.org/t/p/w1280'; // Optimized down from 'original'
const BACKDROP_THUMB = 'https://image.tmdb.org/t/p/w300';
const INTERVAL = 7000;

/* TMDB genre ID → label */
const GENRE_MAP = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
  99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
  27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance',
  878: 'Sci-Fi', 53: 'Thriller', 10752: 'War', 37: 'Western',
  10759: 'Action & Adventure', 10762: 'Kids', 10765: 'Sci-Fi & Fantasy',
  10768: 'War & Politics',
};

const useTrending = () => {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const url = new URL(`${BASE_URL}/trending/all/week`);
        url.searchParams.append('api_key', API_KEY);
        url.searchParams.append('language', 'en-US');
        const res  = await fetch(url);
        const data = await res.json();
        if (!cancelled) {
          setItems(
            (data.results ?? [])
              .filter(i => i.backdrop_path && (i.title || i.name) && i.overview)
              .slice(0, 6)
          );
        }
      } catch { /* silently ignore */ }
      finally  { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, []);

  return { items, loading };
};

/* "John Wick: Chapter 4" → judul utama + sub-judul, angka terakhir diberi warna merah */
const splitTitle = (title) => {
  const [main, ...rest] = title.split(/:\s+/);
  const sub = rest.join(': ');
  const m = sub.match(/^(.*?)(\d+)$/);
  return { main, sub: m ? m[1].trim() : sub, num: m ? m[2] : '' };
};

const HeaderIcon = ({ label, onClick, icon: Icon }) => (
  <button onClick={onClick} aria-label={label} className="v-press w-11 h-11 rounded-full flex items-center justify-center text-[25px] text-white hover:bg-white/10">
    <Icon />
  </button>
);

export default function HeroBanner() {
  const { items, loading } = useTrending();
  const [active, setActive] = useState(0);
  const [fade,   setFade]   = useState(true);
  const [barKey, setBarKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const touchX = useRef(null);
  const navigate = useNavigate();
  const { user, watchlistIds, toggleWatchlist } = useWatchlist();

  const goTo = useCallback((next) => {
    setFade(false);
    setTimeout(() => {
      setActive(typeof next === 'function' ? next : () => next);
      setFade(true);
      setBarKey(k => k + 1);
    }, 300);
  }, []);

  useEffect(() => {
    if (items.length < 2) return;
    const id = setInterval(() => goTo(prev => (prev + 1) % items.length), INTERVAL);
    return () => clearInterval(id);
  }, [items.length, goTo, barKey]);

  const header = (
    <header className="absolute top-0 inset-x-0 z-30 flex items-center pl-5 pr-2 md:pl-14 md:pr-10 pt-[calc(env(safe-area-inset-top)+0.75rem)] md:pt-6">
      <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Vanta+" className="flex items-center gap-3 v-press">
        <LogoMark className="w-11" />
        <LogoWord className="w-[104px]" />
      </button>
      <div className="ml-auto flex">
        <HeaderIcon label="Cari" icon={BiSearch} onClick={() => navigate('/search')} />
        <HeaderIcon label="Daftar Saya" icon={BiBookmark} onClick={() => navigate('/watchlist')} />
        <HeaderIcon label="Profil" icon={BiUserCircle} onClick={() => navigate('/profile')} />
      </div>
    </header>
  );

  const shell = 'relative w-full h-[80svh] min-h-[520px] max-h-[760px] md:max-h-none md:h-[calc(100svh-4.5rem)] overflow-hidden bg-vanta-bg select-none';

  if (loading) {
    return (
      <div className={shell} aria-busy="true">
        {header}
        <div className="absolute inset-0 v-skeleton" />
        <div className="relative z-10 h-full flex flex-col justify-end md:justify-center px-5 md:px-14 pb-16 md:pb-16 max-w-2xl">
          <div className="w-20 h-4 rounded bg-white/[0.08] mb-4" />
          <div className="h-14 w-[80%] rounded-lg bg-white/[0.09] mb-3" />
          <div className="h-6 w-[55%] rounded-lg bg-white/[0.07] mb-6" />
          <div className="flex gap-3">
            <div className="h-[52px] flex-1 max-w-[220px] rounded-2xl bg-white/[0.14]" />
            <div className="h-[52px] flex-1 max-w-[220px] rounded-2xl bg-white/[0.07]" />
          </div>
        </div>
      </div>
    );
  }
  if (!items.length) return <div className="relative h-24">{header}</div>;

  const item    = items[active];
  const isTV    = item.media_type === 'tv';
  const title   = item.title  || item.name;
  const year    = (item.release_date || item.first_air_date || '').slice(0, 4);
  const rating  = item.vote_average > 0 ? item.vote_average.toFixed(1) : null;
  const genres  = (item.genre_ids ?? []).slice(0, 2).map(id => GENRE_MAP[id]).filter(Boolean);
  const { main, sub, num } = splitTitle(title);
  const saved   = watchlistIds.has(String(item.id));

  const open = (play) => navigate(toDetailPath(isTV ? 'tv' : 'movie', item.id, title), { state: { from: '/', play } });

  const toggleSave = async () => {
    if (!user) { window.dispatchEvent(new Event('openAuthModal')); return; }
    setSaving(true);
    try {
      await toggleWatchlist({
        mediaId: item.id,
        type: isTV ? 'tv' : 'movie',
        title,
        poster_path: item.poster_path || null,
        vote_average: item.vote_average || 0,
        release_date: item.release_date || item.first_air_date || null,
      });
    } finally {
      setSaving(false);
    }
  };

  // Geser jari kiri/kanan untuk pindah judul
  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchX.current === null || items.length < 2) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 50) return;
    goTo(prev => (prev + (dx < 0 ? 1 : -1) + items.length) % items.length);
  };

  return (
    <div className={shell} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {header}

      {/* Latar */}
      <div className={`absolute inset-0 transition-opacity duration-500 ${fade ? 'opacity-100' : 'opacity-0'}`}>
        <img
          key={item.id}
          src={`${BACKDROP}${item.backdrop_path}`}
          alt=""
          className="v-kenburns w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-vanta-bg via-vanta-bg/55 via-35% to-transparent" />
        <div className="absolute inset-0 hidden md:block bg-gradient-to-r from-vanta-bg via-vanta-bg/50 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/70 to-transparent" />
      </div>

      {/* Isi */}
      <div
        key={`c-${item.id}`}
        className={`relative z-10 h-full flex flex-col justify-end md:justify-center px-5 md:px-14 pb-16 max-w-2xl transition-opacity duration-300 ${fade ? 'opacity-100' : 'opacity-0'}`}
      >
        <div className="v-rise flex items-center gap-2 mb-2 text-[13px] tracking-[0.2em] text-gray-200">
          <LogoMark className="w-5" shine={false} />
          {isTV ? 'SERIAL' : 'FILM'}
        </div>

        <h2 style={{ '--i': 1 }} className="v-rise font-display italic font-extrabold uppercase text-white leading-[0.92] drop-shadow-[0_2px_20px_rgba(0,0,0,0.8)]">
          <span className={`block text-balance ${main.length > 16 ? 'text-[46px] md:text-7xl' : 'text-[68px] md:text-8xl'}`}>{main}</span>
          {(sub || num) && (
            <span className={`mt-2 flex flex-wrap items-baseline gap-x-3 ${sub.length > 14 ? 'text-2xl tracking-[0.08em]' : 'text-3xl tracking-[0.3em]'}`}>
              {sub}
              {num && <span className="text-vanta-red text-5xl tracking-normal">{num}</span>}
            </span>
          )}
        </h2>

        <p style={{ '--i': 2 }} className="v-rise mt-3 flex flex-wrap items-center gap-x-3 text-sm text-gray-200">
          {rating && <span className="flex items-center gap-1.5"><FaStar className="text-vanta-gold" /> {rating}</span>}
          {year && <span>{year}</span>}
          {genres.map(g => <span key={g}>{g}</span>)}
        </p>
        <p style={{ '--i': 3 }} className="v-rise mt-2 text-[15px] leading-relaxed text-gray-300 line-clamp-2 md:line-clamp-3 max-w-lg">{item.overview}</p>

        <div style={{ '--i': 4 }} className="v-rise mt-5 flex gap-3 md:max-w-md">
          <button onClick={() => open(true)} className="v-press group flex-1 h-[52px] flex items-center justify-center gap-3 rounded-2xl bg-vanta hover:bg-white text-vanta-ink font-bold text-[17px]">
            <FaPlay className="text-base transition-transform duration-200 group-hover:translate-x-0.5" />
            Putar
          </button>
          <button
            onClick={toggleSave}
            disabled={saving}
            aria-pressed={saved}
            className="v-press flex-1 h-[52px] flex items-center justify-center gap-2 rounded-2xl bg-vanta-card/80 backdrop-blur border border-white/10 hover:border-white/30 text-white font-medium text-[17px]"
          >
            {saved ? <BiCheck key="on" className="v-pop text-2xl" /> : <BiPlus key="off" className="v-pop text-2xl" />}
            {saved ? 'Tersimpan' : 'Daftar Saya'}
          </button>
        </div>
      </div>

      {/* Titik penanda */}
      {items.length > 1 && (
        <div className="absolute bottom-2 inset-x-0 z-20 flex items-center justify-center">
          {items.map((it, i) => (
            <button key={it.id} onClick={() => { if (i !== active) goTo(i); }} aria-label={`Judul ${i + 1}`} aria-current={i === active} className="h-10 px-[7px] flex items-center">
              <span className="relative block w-2 h-2 rounded-full bg-gray-600">
                {i === active && (
                  <motion.span layoutId="hero-dot" transition={{ type: 'spring', stiffness: 420, damping: 30 }} className="absolute inset-0 rounded-full bg-white" />
                )}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Thumbnail (desktop) */}
      {items.length > 1 && (
        <div className="absolute bottom-8 right-8 z-20 hidden lg:flex gap-2">
          {items.map((it, i) => (
            <button
              key={it.id}
              onClick={() => { if (i !== active) goTo(i); }}
              aria-label={it.title || it.name}
              className={`v-press relative w-[84px] h-[52px] rounded-lg overflow-hidden ring-1 ${i === active ? 'ring-vanta scale-105 opacity-100' : 'ring-white/10 opacity-45 hover:opacity-80'}`}
            >
              <img src={`${BACKDROP_THUMB}${it.backdrop_path}`} loading="lazy" alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
