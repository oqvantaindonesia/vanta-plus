import React, { useState, memo, useCallback, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import { FaPlay, FaStar, FaPlus, FaCheck, FaTrash, FaVolumeMute, FaVolumeUp } from 'react-icons/fa';
import { useWatchlist } from '../../context/WatchlistContext';

const ContentCard = memo(({
  title,
  poster,
  rating,
  onClick = () => { },
  className = '',
  placeholderImage = '/placeholder.svg',
  releaseDate,
  // Watchlist props — optional
  mediaId,
  mediaType, // 'movie' | 'tv'
  posterPath,
  voteAverage,
  onNeedAuth,
  isWatchlistPage = false,
  topTen = false,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [wlLoading, setWlLoading] = useState(false);

  const { watchlistIds, toggleWatchlist, ready, user } = useWatchlist();

  // Instantly read from shared in-memory Set — no async, no flash
  const inWatchlist = ready && !!mediaId && watchlistIds.has(String(mediaId));

  const handleWatchlist = useCallback(async (e) => {
    e.stopPropagation();
    if (!user) {
      if (onNeedAuth) {
        onNeedAuth();
      } else {
        window.dispatchEvent(new Event('openAuthModal'));
      }
      return;
    }
    if (!mediaId) return;
    setWlLoading(true);
    try {
      await toggleWatchlist({
        mediaId,
        type: mediaType || 'movie',
        title,
        poster_path: posterPath || null,
        vote_average: voteAverage || rating || 0,
        release_date: releaseDate || null,
      }, onNeedAuth);
    } finally {
      setWlLoading(false);
    }
  }, [user, mediaId, mediaType, title, posterPath, voteAverage, rating, releaseDate, onNeedAuth, toggleWatchlist]);

  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick?.();
    }
  }, [onClick]);

  const src = imageError ? placeholderImage : poster;
  const year = releaseDate ? new Date(releaseDate).getFullYear() : null;
  const ratingNum = rating ? Math.round(rating * 10) : null;
  const showWatchlistBtn = !!mediaId;

  // ── Hover Trailer Logic ──
  const [showTrailer, setShowTrailer] = useState(false);
  const [trailerKey, setTrailerKey] = useState(null);
  const [trailerError, setTrailerError] = useState(false);
  const [popoutOrigin, setPopoutOrigin] = useState('center');
  const [isMuted, setIsMuted] = useState(true);
  const [iframeReady, setIframeReady] = useState(false);
  
  const hoverTimerRef = useRef(null);
  const iframeRef = useRef(null);

  const toggleMute = useCallback((e) => {
    e.stopPropagation();
    e.preventDefault();
    if (!iframeRef.current) return;
    const newState = !isMuted;
    setIsMuted(newState);
    iframeRef.current.contentWindow.postMessage(
      JSON.stringify({
        event: 'command',
        func: newState ? 'mute' : 'unMute',
        args: []
      }),
      '*'
    );
  }, [isMuted]);

  const handleMouseEnter = useCallback((e) => {
    if (!mediaId || !mediaType) return;
    // Skip trailer on touch-only devices (mobile/tablet)
    if (window.matchMedia('(hover: none)').matches) return;
    
    if (e?.currentTarget) {
      const rect = e.currentTarget.getBoundingClientRect();
      const vw = window.innerWidth;
      // Cards too close to the left/right edges must transform away from the edge
      if (rect.left < vw * 0.15) setPopoutOrigin('left');
      else if (rect.right > vw * 0.85) setPopoutOrigin('right');
      else setPopoutOrigin('center');
    }

    hoverTimerRef.current = setTimeout(() => {
      setShowTrailer(true);
    }, 800); // 800ms hover creates an intentional feel
  }, [mediaId, mediaType]);

  const handleMouseLeave = useCallback(() => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setShowTrailer(false);
    setIsMuted(true);
    setIframeReady(false);
  }, []);

  useEffect(() => {
    if (showTrailer && !trailerKey && !trailerError) {
      let cancelled = false;
      const API_KEY = import.meta.env.VITE_TMDB_API;
      fetch(`https://api.themoviedb.org/3/${mediaType}/${mediaId}/videos?api_key=${API_KEY}`)
        .then(res => res.json())
        .then(data => {
          if (cancelled) return;
          const v = data.results?.find(vid => vid.type === 'Trailer' && vid.site === 'YouTube');
          if (v) setTrailerKey(v.key);
          else setTrailerError(true);
        })
        .catch(() => setTrailerError(true));
      return () => { cancelled = true; };
    }
  }, [showTrailer, mediaId, mediaType, trailerKey, trailerError]);

  return (
    <motion.div
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={`group relative w-full cursor-pointer transition-shadow duration-200 ${showTrailer ? 'z-50' : 'z-10'} ${className}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyPress={handleKeyPress}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-label={`${title}${year ? ` (${year})` : ''}`}
    >
      {/* ── KARTU POSTER ── */}
      <div className="relative w-full aspect-[2/3] rounded-xl overflow-hidden bg-vanta-card ring-1 ring-white/[0.07] group-hover:ring-white/30 transition-shadow duration-300 group-hover:shadow-2xl group-hover:shadow-black/70 z-20">
        {!imageLoaded && !imageError && <div className="absolute inset-0 v-skeleton" />}

        <img
          src={src}
          alt=""
          loading="lazy"
          draggable={false}
          className={`w-full h-full object-cover transition-all duration-500 ease-out group-hover:scale-105 ${imageLoaded ? 'opacity-100' : 'opacity-0 scale-105'}`}
          onLoad={() => setImageLoaded(true)}
          onError={() => { setImageError(true); setImageLoaded(true); }}
        />

        <div className="absolute bottom-0 inset-x-0 h-3/5 bg-gradient-to-t from-black via-black/60 to-transparent pointer-events-none" />

        {topTen ? (
          <div className="absolute top-0 left-1.5 bg-vanta-red text-white font-black text-center leading-none px-1.5 pt-1.5 pb-1 rounded-b-md pointer-events-none">
            <span className="block text-[9px]">TOP</span>
            <span className="block text-[15px]">10</span>
          </div>
        ) : mediaType === 'tv' && !isWatchlistPage && (
          <div className="absolute top-2 left-2 bg-black/70 text-white text-[10px] font-medium px-2 py-1 rounded-md pointer-events-none">Serial</div>
        )}

        {ratingNum && (
          <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/70 text-white text-[11px] font-medium px-1.5 py-1 rounded-md">
            <FaStar className="text-[9px] text-vanta-gold" />
            {rating.toFixed(1)}
          </div>
        )}

        <div className="absolute bottom-0 inset-x-0 p-2.5 pointer-events-none">
          <p className="text-white text-sm font-medium leading-[1.2] line-clamp-2">{title}</p>
          {year && <p className="text-gray-300 text-xs mt-1">{year}</p>}
        </div>

        {/* Aksi saat kursor di atas kartu — tidak dipasang di layar sentuh supaya ketukan selalu membuka judul */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hidden [@media(hover:hover)]:flex items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-full bg-vanta flex items-center justify-center scale-75 group-hover:scale-100 transition-transform duration-200">
            <FaPlay className="text-vanta-ink text-sm ml-0.5" />
          </div>
          {showWatchlistBtn && (
            <button
              onClick={handleWatchlist}
              disabled={wlLoading}
              title={inWatchlist ? 'Hapus dari Daftar Saya' : 'Simpan ke Daftar Saya'}
              className={`v-press w-12 h-12 rounded-full flex items-center justify-center scale-75 group-hover:scale-100 border ${
                inWatchlist && !isWatchlistPage ? 'bg-vanta border-vanta text-vanta-ink' : 'bg-black/60 border-white/30 text-white hover:border-white'
              }`}
            >
              {inWatchlist
                ? (isWatchlistPage ? <FaTrash className="text-sm" /> : <FaCheck key="on" className="v-pop text-sm" />)
                : <FaPlus className="text-sm" />}
            </button>
          )}
        </div>

        {/* Di layar sentuh, halaman Daftar Saya tetap punya tombol hapus */}
        {isWatchlistPage && inWatchlist && (
          <button
            onClick={handleWatchlist}
            disabled={wlLoading}
            aria-label={`Hapus ${title} dari Daftar Saya`}
            className="v-press [@media(hover:hover)]:hidden absolute top-1 left-1 w-11 h-11 flex items-center justify-center"
          >
            <span className="w-8 h-8 rounded-full bg-black/75 flex items-center justify-center"><FaTrash className="text-white text-xs" /></span>
          </button>
        )}
      </div>

      {/* ── POPOUT TRAILER OVERLAY ── */}
      {showTrailer && trailerKey && (
        <div 
          className="absolute z-50 pointer-events-none"
          style={{ 
            top: '50%',
            width: '220%',
            ...(popoutOrigin === 'left' 
              ? { left: '0%', transform: 'translate(0%, -50%)' } 
              : popoutOrigin === 'right' 
                ? { right: '0%', transform: 'translate(0%, -50%)' } 
                : { left: '50%', transform: 'translate(-50%, -50%)' }
            )
          }}
        >
          <div 
            className={`w-full bg-[#12131b] rounded-xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.95)] ring-1 ring-white/10 v-pop-in pointer-events-auto flex flex-col ${
              popoutOrigin === 'left' ? 'origin-left' : popoutOrigin === 'right' ? 'origin-right' : 'origin-center'
            }`}
            onMouseLeave={handleMouseLeave}
            onPointerDown={(e) => e.stopPropagation()}
          >
            {/* 16:9 Video Top */}
            <div className="relative w-full aspect-video bg-black cursor-pointer overflow-hidden">
              <iframe
                ref={iframeRef}
                title="Trailer"
                src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&modestbranding=1&loop=1&playlist=${trailerKey}&playsinline=1&enablejsapi=1`}
                className="w-full h-full scale-[1.35] pointer-events-none"
                allow="autoplay; encrypted-media"
                onLoad={() => setTimeout(() => setIframeReady(true), 800)}
              />
              {/* Poster cover — hides YouTube loader/logo while buffering */}
              <div
                className="absolute inset-0 transition-opacity duration-500 pointer-events-none"
                style={{ opacity: iframeReady ? 0 : 1 }}
              >
                {poster && (
                  <div
                    className="w-full h-full"
                    style={{
                      backgroundImage: `url(${poster})`,
                      backgroundSize: '100% 100%',
                      backgroundPosition: 'center center',
                      filter: 'blur(12px)',
                      transform: 'scale(1.15)',
                    }}
                  />
                )}
                {/* Dark scrim so it doesn't look too bright */}
                <div className="absolute inset-0 bg-black/50" />
              </div>
              <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-[#12131b] to-transparent pointer-events-none" />
              {/* Mute / Unmute button */}
              <button
                type="button"
                onClick={toggleMute}
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute bottom-2 right-2 z-20 w-8 h-8 rounded-full bg-black/60 border border-white/30 flex items-center justify-center text-white hover:bg-black/80 hover:border-white transition-all backdrop-blur-sm"
              >
                {isMuted ? <FaVolumeMute className="text-[11px]" /> : <FaVolumeUp className="text-[11px]" />}
              </button>
            </div>

            {/* Info Panel Bottom */}
            <div className="px-4 py-4 shrink-0 flex flex-col gap-2.5 relative z-10 -mt-[1px] bg-[#12131b]">
              <div className="flex items-center gap-2">
                <button 
                  onClick={(e) => { e.stopPropagation(); onClick(); }}
                  className="w-8 h-8 rounded-full bg-white flex items-center justify-center hover:bg-gray-200 transition-colors shadow-lg shadow-white/10"
                >
                  <FaPlay className="text-black text-[10px] ml-0.5" />
                </button>
                {showWatchlistBtn && (
                  <button 
                    onClick={handleWatchlist}
                    className="w-8 h-8 rounded-full bg-white/10 border border-white/30 flex items-center justify-center hover:border-white transition-colors"
                  >
                    {inWatchlist 
                      ? (isWatchlistPage ? <FaTrash className="text-white text-[10px]" /> : <FaCheck className="text-white text-[10px]" />) 
                      : <FaPlus className="text-white text-[10px]" />
                    }
                  </button>
                )}
              </div>
              
              <h4 className="text-white text-sm font-bold leading-tight">{title}</h4>
              <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-semibold">
                {ratingNum && <span className="flex items-center gap-1 text-white"><FaStar className="text-vanta-gold" /> {rating.toFixed(1)}</span>}
                {year && <span className="text-gray-400">{year}</span>}
                {mediaType && <span className="text-gray-400 border border-gray-600 px-1 rounded-sm uppercase text-[9px]">{mediaType === 'tv' ? 'Serial' : 'Film'}</span>}
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
});

ContentCard.propTypes = {
  title: PropTypes.string.isRequired,
  poster: PropTypes.string,
  rating: PropTypes.number,
  onClick: PropTypes.func,
  className: PropTypes.string,
  placeholderImage: PropTypes.string,
  releaseDate: PropTypes.string,
  mediaId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  mediaType: PropTypes.oneOf(['movie', 'tv']),
  posterPath: PropTypes.string,
  voteAverage: PropTypes.number,
  onNeedAuth: PropTypes.func,
  isWatchlistPage: PropTypes.bool,
  topTen: PropTypes.bool,
};

ContentCard.displayName = 'ContentCard';
export default ContentCard;
