import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaCrown, FaFire } from 'react-icons/fa';
import { toDetailPath } from '../../pages/Home/urlUtils';
import HeroBanner from './HeroBanner';
import TrendingRow from './TrendingRow';
import ContinueWatchingRow from './ContinueWatchingRow';
import PersonalizedRow from './PersonalizedRow';
import SEO from '../../pages/Home/SEO';

const SectionDivider = ({ label }) => (
  <div className="flex items-center gap-4 px-4 sm:px-6 mb-8 mt-4">
    <div className="flex-1 h-px bg-white/[0.08]" />
    <span className="text-gray-400 text-sm font-medium">{label}</span>
    <div className="flex-1 h-px bg-white/[0.08]" />
  </div>
);

export default function HomePage() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleSelect = (item, type) => {
    const mediaType = item.media_type ?? type;
    const pathname = toDetailPath(mediaType === 'tv' ? 'tv' : 'movie', item.id, item.title || item.name);
    
    let search = '';
    if (mediaType === 'tv' && item.season && item.episode) {
      search = `?season=${item.season}&episode=${item.episode}`;
    }

    navigate(
      { pathname, search },
      { state: { from: location.pathname + location.search } }
    );
  };

  const goMovies = () => navigate('/movies');
  const goSeries = () => navigate('/series');

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className="bg-vanta-bg min-h-screen"
    >
      <SEO
        title="Vanta+ — Streaming Film & Serial TV"
        description="Jelajahi film dan serial TV yang sedang trending, cari berdasarkan genre, dan simpan ke daftarmu di Vanta+."
        noSuffix
      />
      
      {/* ── H1 tersembunyi untuk SEO ── */}
      <h1 className="sr-only">Vanta+ - Streaming Film & Serial TV</h1>

      <HeroBanner />

      <div className="pt-3 pb-4">
        <ContinueWatchingRow onSelect={handleSelect} />
        <TrendingRow
          title="Sedang Trending"
          type="movie"
          variant="trending"
          showRank
          icon={FaFire}
          iconClass="text-[#ff4d4d]"
          onSelect={handleSelect}
          onSeeAll={goMovies}
        />
        <PersonalizedRow
          onSelect={handleSelect}
          fallback={
            <TrendingRow
              title="Pilihan Untukmu"
              type="movie"
              variant="top_rated"
              icon={FaCrown}
              iconClass="text-vanta-gold"
              onSelect={handleSelect}
              onSeeAll={goMovies}
            />
          }
        />
        <TrendingRow
          title="Top 10 Film Minggu Ini"
          type="movie"
          variant="popular"
          showRank
          originalLanguage={['en', 'zh', 'ko', 'ja']}
          onSelect={handleSelect}
          onSeeAll={goMovies}
        />
        <TrendingRow
          title="Sedang Tayang di Bioskop"
          type="movie"
          variant="now_playing"
          onSelect={handleSelect}
          onSeeAll={goMovies}
        />

        <SectionDivider label="Serial TV" />

        <TrendingRow
          title="Serial Asia"
          type="tv"
          variant="popular"
          originalLanguage={['ko', 'ja', 'zh']}
          sinceYear={2020}
          onSelect={handleSelect}
          onSeeAll={goSeries}
        />
        <TrendingRow
          title="Serial Trending"
          type="tv"
          variant="trending"
          onSelect={handleSelect}
          onSeeAll={goSeries}
        />
        <TrendingRow
          title="Top 10 Serial Minggu Ini"
          type="tv"
          variant="trending"
          showRank
          onSelect={handleSelect}
          onSeeAll={goSeries}
        />
      </div>
    </motion.div>
  );
}
