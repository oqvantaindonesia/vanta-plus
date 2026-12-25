import React, {
  useEffect,
  useLayoutEffect,
  useState,
  useCallback,
  memo,
  useRef,
} from "react";
import { useParams, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import PropTypes from "prop-types";
import { motion, AnimatePresence } from "framer-motion";
import { fetchSeriesDetails, fetchAllEpisodes, fetchRelatedSeries } from "../../../pages/Home/Fetcher";
import { getIdFromDetailSlug, toDetailPath } from "../../../pages/Home/urlUtils";
import { saveToContinueWatching } from "../../../utils/continueWatching";
import { FaRedo, FaStepBackward, FaStepForward, FaInfoCircle, FaPlay } from "react-icons/fa";
import { BiTv, BiSearch } from "react-icons/bi";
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

const POSTER = "https://image.tmdb.org/t/p/w342";
const STILL = "https://image.tmdb.org/t/p/w300";

const getValidParamNumber = (params, key) => {
  const raw = params.get(key);
  if (!raw) return null;
  const value = Number(raw);
  return Number.isInteger(value) && value > 0 ? value : null;
};

const TvDetails = ({ tvId: tvIdProp }) => {
  const { slug } = useParams();
  const location = useLocation();
  const [, setSearchParams] = useSearchParams();
  const tvId = tvIdProp ?? getIdFromDetailSlug(slug);
  const navigate = useNavigate();
  const [tv, setTv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retrying, setRetrying] = useState(false);
  const [allSeasons, setAllSeasons] = useState([]);
  const [viewingSeason, setViewingSeason] = useState(null);
  const [playingSeason, setPlayingSeason] = useState(null);
  const [playingEpisode, setPlayingEpisode] = useState(null);
  const [showOverview, setShowOverview] = useState(false);
  const [episodeQuery, setEpisodeQuery] = useState('');
  const [isDraggingEpisodes, setIsDraggingEpisodes] = useState(false);
  const [isDraggingSeasons, setIsDraggingSeasons] = useState(false);
  const [showPlayer, setShowPlayer] = useState(false);
  const playerRef = useRef(null);
  const [related, setRelated] = useState([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { user, watchlistIds, toggleWatchlist: ctxToggleWatchlist } = useWatchlist();
  const inWatchlist = tv?.id ? watchlistIds.has(String(tv.id)) : false;
  const numericTvId = Number(tvId);

  const handleBack = () => {
    if (location.state?.from) {
      navigate(location.state.from);
      return;
    }
    navigate(-1);
  };

  const activeEpisodeRef = useRef(null);
  const episodeListRef = useRef(null);
  const dragStateRef = useRef({ active: false, startX: 0, startScrollLeft: 0, moved: false });
  const suppressClickRef = useRef(false);
  const seasonListRef = useRef(null);
  const seasonDragStateRef = useRef({ active: false, startX: 0, startScrollLeft: 0, moved: false });
  const suppressSeasonClickRef = useRef(false);

  // Prevent one-frame stale detail flash when navigating between related titles.
  useLayoutEffect(() => {
    setLoading(true);
    setError(null);
    setTv(null);
    setAllSeasons([]);
    setViewingSeason(null);
    setPlayingSeason(null);
    setPlayingEpisode(null);
    setShowOverview(false);
    setEpisodeQuery('');
    setRelated([]);
    setIsDraggingEpisodes(false);
    setIsDraggingSeasons(false);
    setIsAuthModalOpen(false);
    suppressClickRef.current = false;
    suppressSeasonClickRef.current = false;
  }, [tvId]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setRetrying(true);
    try {
      const [seriesData, seasonsData, relatedData] = await Promise.all([
        fetchSeriesDetails(tvId),
        fetchAllEpisodes(tvId),
        fetchRelatedSeries(tvId),
      ]);
      setTv(seriesData);
      setRelated((relatedData ?? []).filter((item) => item?.id && item.id !== seriesData.id).slice(0, 18));
      const filtered = (seasonsData ?? [])
        .filter(s => s.season_number > 0)
        .sort((a, b) => a.season_number - b.season_number);
      setAllSeasons(filtered);

      if (filtered.length > 0) {
        // Read URL params at fetch time so the correct season/episode is set as the
        // initial state directly — prevents S1E1 flash before URL sync can override.
        const urlParams = new URLSearchParams(window.location.search);
        let urlSeason = getValidParamNumber(urlParams, 'season');
        let urlEpisode = getValidParamNumber(urlParams, 'episode');

        // ++ Progress Tracking: Resume from exact episode if found in Continue Watching cache ++
        if (urlSeason === null && urlEpisode === null) {
          try {
            const cwCache = JSON.parse(localStorage.getItem('vanta_cw_cache_items') || '[]');
            const cwMatch = cwCache.find(cw => cw.id === numericTvId);
            if (cwMatch && cwMatch.season && cwMatch.episode) {
              urlSeason = cwMatch.season;
              urlEpisode = cwMatch.episode;
            }
          } catch { /* ignore cache parse errors */ }
        }

        const selectedSeason =
          (urlSeason && filtered.find((s) => s.season_number === urlSeason))
          ?? filtered[0];
        const selectedEpisode =
          (urlEpisode && selectedSeason.episodes?.find((e) => e.episode_number === urlEpisode)?.episode_number)
          ?? selectedSeason.episodes?.find((e) => e.episode_number)?.episode_number
          ?? 1;

        setViewingSeason(selectedSeason.season_number);
        setPlayingSeason(selectedSeason.season_number);
        setPlayingEpisode(selectedEpisode);
      }
    } catch {
      setError("Serial gagal dimuat. Coba lagi.");
    } finally {
      setLoading(false);
      setRetrying(false);
    }
  }, [tvId]);

  useEffect(() => {
    load();
    return () => {
      setTv(null); setAllSeasons([]);
      setViewingSeason(null); setPlayingSeason(null); setPlayingEpisode(null);
    };
  }, [load]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [tvId]);

  useEffect(() => {
    if (!tv?.id) return;
    const isLegacyRoute = location.pathname.startsWith('/tv/');
    if (!isLegacyRoute) return;
    const canonicalPath = toDetailPath('tv', tv.id, tv.name);
    if (location.pathname !== canonicalPath) {
      navigate({ pathname: canonicalPath, search: location.search }, { replace: true, state: location.state });
    }
  }, [tv, location.pathname, location.search, location.state, navigate]);

  const toggleWatchlist = () => {
    if (!tv?.id) return;
    ctxToggleWatchlist(
      {
        mediaId: tv.id,
        type: 'tv',
        title: tv.name,
        poster_path: tv.poster_path,
        vote_average: tv.vote_average,
        release_date: tv.first_air_date,
      },
      () => setIsAuthModalOpen(true)
    );
  };

  useEffect(() => {
    if (!allSeasons.length) return;
    if (loading) return;
    if (!tv?.id || Number(tv.id) !== numericTvId) return;

    const params = new URLSearchParams(location.search);
    const urlSeason = getValidParamNumber(params, 'season');
    const urlEpisode = getValidParamNumber(params, 'episode');
    if (urlSeason === null && urlEpisode === null) return;

    const selectedSeason = allSeasons.find((s) => s.season_number === urlSeason) ?? allSeasons[0];
    const selectedEpisode =
      selectedSeason.episodes?.find((e) => e.episode_number === urlEpisode)?.episode_number
      ?? selectedSeason.episodes?.find((e) => e.episode_number)?.episode_number
      ?? 1;

    if (viewingSeason !== selectedSeason.season_number) {
      setViewingSeason(selectedSeason.season_number);
    }
    if (playingSeason !== selectedSeason.season_number) {
      setPlayingSeason(selectedSeason.season_number);
    }
    if (playingEpisode !== selectedEpisode) {
      setPlayingEpisode(selectedEpisode);
    }
  }, [allSeasons, location.search, loading, tv, numericTvId]);

  useEffect(() => {
    if (!allSeasons.length || playingSeason === null || playingEpisode === null) return;
    if (loading) return;
    if (!tv?.id || Number(tv.id) !== numericTvId) return;

    const params = new URLSearchParams(location.search);
    const currentSeason = getValidParamNumber(params, 'season');
    const currentEpisode = getValidParamNumber(params, 'episode');
    if (currentSeason === playingSeason && currentEpisode === playingEpisode) return;

    const nextParams = new URLSearchParams(location.search);
    nextParams.set('season', String(playingSeason));
    nextParams.set('episode', String(playingEpisode));
    setSearchParams(nextParams, { replace: true });
  }, [allSeasons.length, playingSeason, playingEpisode, location.search, setSearchParams, loading, tv, numericTvId]);

  // Save to "Continue Watching" tracking
  useEffect(() => {
    if (!tv || playingSeason === null || playingEpisode === null || !user?.uid) return;
    saveToContinueWatching(user.uid, {
      id: tv.id,
      mediaType: 'tv',
      title: `${tv.name} - S${playingSeason}E${playingEpisode}`,
      poster_path: tv.poster_path,
      vote_average: tv.vote_average,
      release_date: tv.first_air_date,
      season: playingSeason,
      episode: playingEpisode,
    });
  }, [tv, playingSeason, playingEpisode, user]);

  useEffect(() => {
    if (activeEpisodeRef.current && episodeListRef.current && viewingSeason === playingSeason) {
      const container = episodeListRef.current;
      const activeEl = activeEpisodeRef.current;
      const containerRect = container.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();

      const targetLeft =
        container.scrollLeft +
        (activeRect.left - containerRect.left) -
        (containerRect.width / 2 - activeRect.width / 2);

      container.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
    }
  }, [viewingSeason, playingSeason, playingEpisode]);

  const currentSeasonData = allSeasons.find(s => s.season_number === viewingSeason);
  const sortedEpisodes = [...(currentSeasonData?.episodes ?? [])].sort((a, b) => a.episode_number - b.episode_number);
  const filteredEpisodes = sortedEpisodes.filter((ep) => {
    const q = episodeQuery.trim().toLowerCase();
    if (!q) return true;
    const title = (ep.name || '').toLowerCase();
    return title.includes(q) || String(ep.episode_number).includes(q);
  });

  const activeEpisodeIndex = sortedEpisodes.findIndex((ep) => (
    ep.episode_number === playingEpisode && currentSeasonData?.season_number === playingSeason
  ));

  const jumpEpisode = (direction) => {
    if (!sortedEpisodes.length || activeEpisodeIndex < 0 || !currentSeasonData) return;
    const nextIndex = activeEpisodeIndex + direction;
    if (nextIndex < 0 || nextIndex >= sortedEpisodes.length) return;
    const nextEpisode = sortedEpisodes[nextIndex];
    setPlayingSeason(currentSeasonData.season_number);
    setPlayingEpisode(nextEpisode.episode_number);
  };

  const onEpisodeMouseDown = useCallback((e) => {
    const el = episodeListRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      startX: e.pageX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDraggingEpisodes(true);
  }, []);

  const onEpisodeMouseMove = useCallback((e) => {
    const el = episodeListRef.current;
    const drag = dragStateRef.current;
    if (!el || !drag.active) return;

    const delta = e.pageX - drag.startX;
    if (Math.abs(delta) > 4) drag.moved = true;
    el.scrollLeft = drag.startScrollLeft - delta;
  }, []);

  const endEpisodeDrag = useCallback(() => {
    const drag = dragStateRef.current;
    if (!drag.active) return;
    drag.active = false;
    suppressClickRef.current = drag.moved;
    setIsDraggingEpisodes(false);

    // Clear click suppression after the current event loop.
    setTimeout(() => {
      suppressClickRef.current = false;
    }, 0);
  }, []);

  // Buka langsung pemutar bila datang dari tombol "Putar" di Beranda
  useEffect(() => {
    setShowPlayer(!!location.state?.play);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tvId]);

  const openPlayer = () => {
    setShowPlayer(true);
    requestAnimationFrame(() => playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  };

  const onSeasonMouseDown = useCallback((e) => {
    if (e.button !== 0) return;
    const el = seasonListRef.current;
    if (!el) return;
    seasonDragStateRef.current = {
      active: true,
      startX: e.pageX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDraggingSeasons(true);
  }, []);

  const onSeasonMouseMove = useCallback((e) => {
    const el = seasonListRef.current;
    const drag = seasonDragStateRef.current;
    if (!el || !drag.active) return;

    const delta = e.pageX - drag.startX;
    if (Math.abs(delta) > 4) drag.moved = true;
    el.scrollLeft = drag.startScrollLeft - delta;
  }, []);

  const endSeasonDrag = useCallback(() => {
    const drag = seasonDragStateRef.current;
    if (!drag.active) return;
    drag.active = false;
    suppressSeasonClickRef.current = drag.moved;
    setIsDraggingSeasons(false);

    setTimeout(() => {
      suppressSeasonClickRef.current = false;
    }, 0);
  }, []);

  useEffect(() => {
    window.addEventListener('mouseup', endSeasonDrag);
    return () => window.removeEventListener('mouseup', endSeasonDrag);
  }, [endSeasonDrag]);

  useEffect(() => {
    window.addEventListener('mouseup', endEpisodeDrag);
    return () => window.removeEventListener('mouseup', endEpisodeDrag);
  }, [endEpisodeDrag]);

  if (loading) return (
    <DetailPageSkeleton type="tv" />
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

  if (!tv) return null;

  const rating = tv.vote_average > 0 ? tv.vote_average.toFixed(1) : null;
  const year = (tv.first_air_date ?? "").slice(0, 4);
  const genres = (tv.genres ?? []).slice(0, 3);
  const overview = tv.overview ?? "";
  const truncated = overview.length > 240 && !showOverview
    ? overview.slice(0, 240) + "…"
    : overview;

  const handleRelatedSelect = (item) => {
    navigate({ pathname: toDetailPath('tv', item.id, item.name || item.title), search: '' }, {
      state: { from: '/series' },
    });
  };

  return (
    <div className="min-h-screen bg-vanta-bg text-gray-200 selection:bg-vanta/30">
      <SEO
        title={`${tv.name}${year ? ` (${year})` : ''} — Vanta+`}
        description={
          tv.overview
            ? `${tv.overview.slice(0, 150).trim()}…`
            : `Detail serial ${tv.name} di Vanta+.`
        }
        image={
          tv.backdrop_path
            ? `https://image.tmdb.org/t/p/w1280${tv.backdrop_path}`
            : tv.poster_path
              ? `https://image.tmdb.org/t/p/w780${tv.poster_path}`
              : undefined
        }
        type="video.episode"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'TVSeries',
          name: tv.name,
          description: tv.overview,
          image: tv.poster_path ? `https://image.tmdb.org/t/p/w780${tv.poster_path}` : undefined,
          startDate: tv.first_air_date,
          numberOfSeasons: allSeasons.length || undefined,
          ...(tv.vote_average > 0 && {
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: tv.vote_average.toFixed(1),
              bestRating: 10,
              ratingCount: tv.vote_count,
            },
          }),
          genre: (tv.genres ?? []).map(g => g.name),
        }}
      />

      <DetailHero
        title={tv.name}
        tagline={tv.tagline}
        backdropPath={tv.backdrop_path}
        posterPath={tv.poster_path}
        rating={rating ?? undefined}
        meta={[year, allSeasons.length > 0 ? `${allSeasons.length} musim` : null]}
        genres={genres}
        inWatchlist={inWatchlist}
        onToggleWatchlist={toggleWatchlist}
        onBack={handleBack}
        onPlay={openPlayer}
        playLabel={playingEpisode !== null ? `Tonton S${playingSeason} E${playingEpisode}` : 'Tonton Sekarang'}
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
              {playingSeason !== null && playingEpisode !== null ? (
                <MemoizedVideoPlayer
                  tvId={tvId}
                  season={playingSeason}
                  episode={playingEpisode}
                  title={`${tv.name} · S${playingSeason} E${playingEpisode}`}
                  onClose={() => setShowPlayer(false)}
                  key={`${tvId}-${playingSeason}-${playingEpisode}`}
                />
              ) : (
                <div className="w-full aspect-video bg-black rounded-2xl flex items-center justify-center text-gray-300">
                  Belum ada episode yang bisa diputar
                </div>
              )}
              {playingSeason !== null && playingEpisode !== null && sortedEpisodes.length > 1 && (
                <div className="flex items-center justify-between mt-4 gap-3">
                  <button
                    onClick={() => jumpEpisode(-1)}
                    disabled={activeEpisodeIndex <= 0}
                    className="v-press h-12 px-5 flex items-center gap-2 rounded-2xl bg-white/[0.07] hover:bg-white/[0.14] text-white text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <FaStepBackward className="text-xs" />
                    Sebelumnya
                  </button>
                  <span className="text-sm text-gray-300 hidden sm:block truncate text-center max-w-sm">
                    S{playingSeason} E{playingEpisode}
                    {activeEpisodeIndex >= 0 && sortedEpisodes[activeEpisodeIndex]?.name ? ` · ${sortedEpisodes[activeEpisodeIndex].name}` : ''}
                  </span>
                  <button
                    onClick={() => jumpEpisode(1)}
                    disabled={activeEpisodeIndex < 0 || activeEpisodeIndex >= sortedEpisodes.length - 1}
                    className="v-press h-12 px-5 flex items-center gap-2 rounded-2xl bg-vanta hover:bg-white text-vanta-ink text-sm font-bold disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    Berikutnya
                    <FaStepForward className="text-xs" />
                  </button>
                </div>
              )}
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

      {/* ── EPISODES SELECTOR ── */}
      {allSeasons.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 pb-16">
          <section className="bg-vanta-card/50 backdrop-blur-md rounded-3xl border border-white/5 overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 md:px-8 border-b border-white/[0.04]">
              <div className="flex items-center gap-4 min-w-0 w-full sm:w-auto">
                <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-white/[0.06] border border-white/10 shrink-0">
                  <BiTv className="text-vanta text-lg" />
                </div>
                <div>
                  <h2 className="text-lg md:text-xl font-bold text-white mb-0.5">Episode</h2>
                  <p className="text-gray-400 text-xs font-medium">
                    {currentSeasonData?.episodes?.length ?? 0} episode di Musim {viewingSeason}
                  </p>
                </div>
              </div>

              {/* Search */}
              <div className="relative w-full sm:w-64">
                <BiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  type="text"
                  value={episodeQuery}
                  onChange={(e) => setEpisodeQuery(e.target.value)}
                  placeholder="Cari episode…"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-vanta/50 focus:bg-white/[0.05] transition-all"
                />
              </div>
            </div>

            {/* Seasons List */}
            {allSeasons.length > 1 && (
              <div className="px-5 md:px-8 pt-6 pb-2">
                <div
                  ref={seasonListRef}
                  onMouseDown={onSeasonMouseDown}
                  onMouseMove={onSeasonMouseMove}
                  onMouseLeave={endSeasonDrag}
                  className={`flex gap-3 overflow-x-auto hide-scrollbar ${isDraggingSeasons ? 'cursor-grabbing' : 'cursor-grab'}`}
                >
                  {allSeasons.map(season => {
                    const isViewing = viewingSeason === season.season_number;
                    return (
                      <button
                        key={season.id ?? season.season_number}
                        onClick={(e) => {
                          if (suppressSeasonClickRef.current) {
                            e.preventDefault();
                            e.stopPropagation();
                            return;
                          }
                          const defaultEpisode =
                            season.episodes?.find((ep) => ep.episode_number === 1)?.episode_number
                            ?? season.episodes?.[0]?.episode_number
                            ?? 1;
                          setViewingSeason(season.season_number);
                          setPlayingSeason(season.season_number);
                          setPlayingEpisode(defaultEpisode);
                        }}
                        className={`shrink-0 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 active:scale-95 ${isViewing ? 'bg-vanta text-vanta-ink' : 'bg-white/[0.04] text-gray-400 hover:bg-white/[0.08] hover:text-white border border-white/5'}`}
                      >
                        Musim {season.season_number}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Episodes List */}
            <div className="p-5 md:px-8 pt-4 pb-8">
              {filteredEpisodes.length > 0 ? (
                <div
                  ref={episodeListRef}
                  onMouseDown={onEpisodeMouseDown}
                  onMouseMove={onEpisodeMouseMove}
                  onMouseLeave={endEpisodeDrag}
                  className={`grid grid-flow-col auto-cols-[180px] sm:auto-cols-[220px] gap-4 overflow-x-auto hide-scrollbar pb-4 select-none ${isDraggingEpisodes ? 'cursor-grabbing' : 'cursor-grab'}`}
                >
                  {filteredEpisodes.map(ep => {
                    const isPlaying = playingSeason === viewingSeason && playingEpisode === ep.episode_number;
                    return (
                      <button
                        ref={isPlaying ? activeEpisodeRef : null}
                        key={ep.id ?? ep.episode_number}
                        onClick={() => {
                          if (suppressClickRef.current) return;
                          setPlayingSeason(currentSeasonData.season_number);
                          setPlayingEpisode(ep.episode_number);
                          openPlayer();
                        }}
                        className="group relative flex flex-col rounded-2xl overflow-hidden text-left bg-black hover:ring-2 hover:ring-white/20 transition-all duration-300 shrink-0"
                      >
                        <div className={`absolute inset-0 border-2 rounded-2xl pointer-events-none z-20 ${isPlaying ? 'border-vanta' : 'border-white/5 group-hover:border-white/20'} transition-colors`}></div>
                        
                        {/* Thumbnail */}
                        <div className="relative w-full aspect-video bg-vanta-card overflow-hidden">
                          {ep.still_path ? (
                            <img
                              src={`${STILL}${ep.still_path}`}
                              alt=""
                              className={`w-full h-full object-cover transition-transform duration-500 ${isPlaying ? 'scale-105' : 'group-hover:scale-110'}`}
                              draggable={false}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <BiTv className="text-gray-700 text-2xl" />
                            </div>
                          )}

                          <span className="absolute top-2 left-2 bg-black/80 backdrop-blur-md text-white/90 text-[10px] font-bold px-2 py-1 rounded-md border border-white/10 z-10">
                            E{ep.episode_number}
                          </span>

                          {isPlaying && (
                            <span className="absolute top-2 right-2 flex items-center gap-1.5 text-[10px] font-bold bg-vanta text-vanta-ink px-2.5 py-1 rounded-full z-10">
                              <span className="w-1.5 h-1.5 rounded-full bg-vanta-ink animate-pulse" />
                              Diputar
                            </span>
                          )}

                          {!isPlaying && (
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-10">
                              <div className="w-12 h-12 rounded-full bg-vanta text-vanta-ink flex items-center justify-center scale-90 group-hover:scale-100 transition-transform duration-300">
                                <FaPlay className="text-sm ml-0.5" />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Info */}
                        <div className={`px-4 py-3.5 flex-1 relative z-10 ${isPlaying ? 'bg-white/[0.1]' : 'bg-vanta-card'}`}>
                          <p className={`text-sm font-bold line-clamp-2 leading-snug ${isPlaying ? 'text-white' : 'text-gray-300 group-hover:text-white'}`}>
                            {ep.name || `Episode ${ep.episode_number}`}
                          </p>
                          {ep.runtime && (
                            <p className="text-[11px] text-gray-500 font-medium mt-1.5">{ep.runtime} menit</p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="py-10 text-center text-gray-500 bg-white/[0.02] rounded-2xl border border-white/5">
                  <p className="text-sm">{episodeQuery.trim() ? 'Tidak ada episode yang cocok.' : 'Belum ada episode di musim ini.'}</p>
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* ── TAB ── */}
      <Tabs
        key={tv.id}
        tabs={[
          { id: 'sinopsis', label: 'Sinopsis', content: (
            <div className="px-5 md:px-12 max-w-3xl">
              <p className="text-gray-300 text-[15px] md:text-base leading-relaxed">{truncated || 'Sinopsis belum tersedia.'}</p>
              {overview.length > 240 && (
                <button onClick={() => setShowOverview(p => !p)} className="min-h-[44px] text-white font-medium text-sm underline underline-offset-4">
                  {showOverview ? 'Tutup' : 'Baca selengkapnya'}
                </button>
              )}
            </div>
          ) },
          tv.credits?.cast?.length > 0 && { id: 'pemeran', label: 'Pemeran', content: <CastRow cast={tv.credits.cast} /> },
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
                  mediaType="tv"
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

TvDetails.propTypes = {
  tvId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export default memo(TvDetails);
