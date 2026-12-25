import React, { useEffect, useLayoutEffect, useState, useCallback, memo, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import PropTypes from "prop-types";
import { fetchMovieDetails, fetchRelatedMovies } from "../../../pages/Home/Fetcher";
import { getIdFromDetailSlug, toDetailPath } from "../../../pages/Home/urlUtils";
import { saveToContinueWatching } from "../../../utils/continueWatching";
import { motion, AnimatePresence } from "framer-motion";
import { FaRedo, FaInfoCircle } from "react-icons/fa";
import DetailHero from "../../ui/DetailHero";
import Tabs from "../../ui/Tabs";
import SiteFooter from "../../ui/SiteFooter";
import DetailPageSkeleton from "../reused/DetailPageSkeleton";
import VideoPlayer from "./VideoPlayer";
import SEO from "../../../pages/Home/SEO";
import ContentCard from "../ContentCard";
import CastRow from "../reused/CastRow";
import AuthModal from "../../../login/AuthModal";
import { useWatchlist } from "../../../context/WatchlistContext";

const MemoizedVideoPlayer = memo(VideoPlayer);

const POSTER   = "https://image.tmdb.org/t/p/w500";

const MovieDetails = ({ movieId: movieIdProp }) => {
  const { slug } = useParams();
  const location = useLocation();
  const movieId = movieIdProp ?? getIdFromDetailSlug(slug);
  const navigate = useNavigate();
  const [movie,        setMovie]        = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);
  const [retrying,     setRetrying]     = useState(false);
  const [showOverview, setShowOverview] = useState(false);
  const [related,      setRelated]      = useState([]);
  const [showPlayer, setShowPlayer] = useState(false);
  const playerRef = useRef(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { user, watchlistIds, toggleWatchlist: ctxToggleWatchlist } = useWatchlist();
  const inWatchlist = movie?.id ? watchlistIds.has(String(movie.id)) : false;

  // Prevent one-frame stale detail flash when navigating between related titles.
  useLayoutEffect(() => {
    setLoading(true);
    setError(null);
    setMovie(null);
    setRelated([]);
    setShowOverview(false);
    setIsAuthModalOpen(false);
  }, [movieId]);

  const handleBack = () => {
    if (location.state?.from) {
      navigate(location.state.from);
      return;
    }
    navigate(-1);
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setRetrying(true);
    try {
      const [data, relatedData] = await Promise.all([
        fetchMovieDetails(movieId),
        fetchRelatedMovies(movieId),
      ]);
      setMovie(data);
      setRelated((relatedData ?? []).filter((item) => item?.id && item.id !== data.id).slice(0, 18));
    } catch {
      setError("Film gagal dimuat. Coba lagi.");
    } finally {
      setLoading(false);
      setRetrying(false);
    }
  }, [movieId]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [movieId]);

  // Save to "Continue Watching" tracking
  useEffect(() => {
    if (!movie || !user?.uid) return;
    saveToContinueWatching(user.uid, {
      id: movie.id,
      mediaType: 'movie',
      title: movie.title,
      poster_path: movie.poster_path,
      vote_average: movie.vote_average,
      release_date: movie.release_date,
    });
  }, [movie, user]);

  useEffect(() => {
    if (!movie?.id) return;
    const isLegacyRoute = location.pathname.startsWith('/movie/');
    if (!isLegacyRoute) return;
    const canonicalPath = toDetailPath('movie', movie.id, movie.title);
    if (location.pathname !== canonicalPath) {
      navigate(canonicalPath, { replace: true, state: location.state });
    }
  }, [movie, location.pathname, location.state, navigate]);

  const toggleWatchlist = () => {
    if (!movie?.id) return;
    ctxToggleWatchlist(
      {
        mediaId: movie.id,
        type: 'movie',
        title: movie.title,
        poster_path: movie.poster_path,
        vote_average: movie.vote_average,
        release_date: movie.release_date,
      },
      () => setIsAuthModalOpen(true)
    );
  };

  const handleRelatedSelect = useCallback((item) => {
    navigate(toDetailPath('movie', item.id, item.title || item.name), {
      state: { from: '/movies' },
    });
  }, [navigate]);

  // Buka langsung pemutar bila datang dari tombol "Putar" di Beranda
  useEffect(() => {
    setShowPlayer(!!location.state?.play);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  const openPlayer = () => {
    setShowPlayer(true);
    requestAnimationFrame(() => playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  };

  const formatRuntime = (m) => {
    if (!m) return null;
    const h = Math.floor(m / 60), min = m % 60;
    return h > 0 ? `${h}j ${min}m` : `${min}m`;
  };

  if (loading) return (
    <DetailPageSkeleton type="movie" />
  );

  if (error) return (
    <div className="min-h-[80vh] flex items-center justify-center p-6 bg-vanta-bg">
      <div className="v-rise bg-vanta-card border border-white/10 rounded-2xl p-8 max-w-sm w-full text-center">
        <p className="text-gray-200 mb-6">{error}</p>
        <button
          onClick={load}
          disabled={retrying}
          className="v-press w-full h-[52px] flex items-center justify-center gap-2 bg-vanta hover:bg-white disabled:opacity-50 text-vanta-ink font-bold rounded-2xl"
        >
          <FaRedo className={retrying ? "animate-spin" : ""} />
          {retrying ? "Memuat…" : "Coba lagi"}
        </button>
      </div>
    </div>
  );

  if (!movie) return null;

  const year     = movie.release_date?.slice(0, 4);
  const runtime  = formatRuntime(movie.runtime);
  const rating   = movie.vote_average > 0 ? movie.vote_average.toFixed(1) : null;
  const genres   = (movie.genres ?? []).slice(0, 4);
  const overview = movie.overview ?? "";
  const truncated = overview.length > 280 && !showOverview
    ? overview.slice(0, 280) + "…"
    : overview;

  return (
    <div className="min-h-screen bg-vanta-bg text-gray-200 selection:bg-vanta/30">
      <SEO
        title={`${movie.title}${year ? ` (${year})` : ''} — Vanta+`}
        description={
          movie.overview
            ? `${movie.overview.slice(0, 150).trim()}…`
            : `Detail film ${movie.title} di Vanta+.`
        }
        image={
          movie.backdrop_path
            ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`
            : movie.poster_path
            ? `https://image.tmdb.org/t/p/w780${movie.poster_path}`
            : undefined
        }
        type="video.movie"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Movie',
          name: movie.title,
          description: movie.overview,
          image: movie.poster_path ? `https://image.tmdb.org/t/p/w780${movie.poster_path}` : undefined,
          dateCreated: movie.release_date,
          ...(movie.vote_average > 0 && {
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: movie.vote_average.toFixed(1),
              bestRating: 10,
              ratingCount: movie.vote_count,
            },
          }),
          genre: (movie.genres ?? []).map(g => g.name),
        }}
      />

      <DetailHero
        title={movie.title}
        tagline={movie.tagline}
        backdropPath={movie.backdrop_path}
        posterPath={movie.poster_path}
        rating={rating ?? undefined}
        meta={[year, runtime]}
        genres={genres}
        inWatchlist={inWatchlist}
        onToggleWatchlist={toggleWatchlist}
        onBack={handleBack}
        onPlay={openPlayer}
      />

      {/* ── PEMUTAR ── */}
      <div ref={playerRef} className="scroll-mt-4">
        <AnimatePresence>
          {showPlayer && (
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-6xl mx-auto px-3 sm:px-6 md:px-12 pt-2 pb-8"
            >
              <MemoizedVideoPlayer key={movieId} movieId={movieId} title={movie.title} onClose={() => setShowPlayer(false)} />
              {/* Info pemblokir iklan */}
              <div className="mt-4 flex items-start gap-3 bg-white/[0.04] border border-white/[0.08] rounded-2xl p-4">
                <FaInfoCircle className="text-vanta text-lg shrink-0 mt-0.5" />
                <p className="text-gray-300 text-sm leading-relaxed">
                  Server pemutar dikelola pihak ketiga dan bisa menampilkan iklan. Untuk menonton lebih nyaman, gunakan{' '}
                  <a href="https://ublockorigin.com" target="_blank" rel="noopener noreferrer" className="text-white font-medium underline underline-offset-2">
                    uBlock Origin
                  </a>.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── TAB ── */}
      <Tabs
        key={movie.id}
        tabs={[
          { id: 'sinopsis', label: 'Sinopsis', content: (
            <div className="px-5 md:px-12 max-w-3xl">
              <p className="text-gray-300 text-[15px] md:text-base leading-relaxed">{truncated || 'Sinopsis belum tersedia.'}</p>
              {overview.length > 280 && (
                <button onClick={() => setShowOverview(p => !p)} className="min-h-[44px] text-white font-medium text-sm underline underline-offset-4">
                  {showOverview ? 'Tutup' : 'Baca selengkapnya'}
                </button>
              )}
            </div>
          ) },
          movie.credits?.cast?.length > 0 && { id: 'pemeran', label: 'Pemeran', content: <CastRow cast={movie.credits.cast} /> },
          related.length > 0 && { id: 'rekomendasi', label: 'Rekomendasi', content: (
            <div className="px-5 md:px-12 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 md:gap-4">
              {related.map((item) => (
                <ContentCard
                  key={item.id}
                  title={item.title || item.name}
                  poster={item.poster_path ? `${POSTER}${item.poster_path}` : '/placeholder.svg'}
                  rating={item.vote_average}
                  releaseDate={item.release_date || item.first_air_date}
                  onClick={() => handleRelatedSelect(item)}
                  mediaId={item.id}
                  mediaType="movie"
                  posterPath={item.poster_path}
                  voteAverage={item.vote_average}
                />
              ))}
            </div>
          ) },
        ].filter(Boolean)}
      />

      <SiteFooter />

      {/* Auth Modal Form */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

MovieDetails.propTypes = {
  movieId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export default memo(MovieDetails);


