import { useEffect } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { toDetailPath } from '../../../pages/Home/urlUtils';
import ContentGrid from '../ContentGrid';
import ChipRow from '../../ui/ChipRow';
import { GENRES, SPECIAL_CATEGORIES } from '../../../pages/Home/tmdb';
import { BiMoviePlay, BiSortAlt2 } from 'react-icons/bi';
import { buildBrowsePath, getCategoryBySlug, getSortByFromSlug } from '../../../pages/Home/urlFilters';
import SEO from '../../../pages/Home/SEO';

const SORT_OPTIONS = [
  { value: 'popularity.desc',          label: 'Terpopuler' },
  { value: 'vote_average.desc',         label: 'Rating Tertinggi' },
  { value: 'primary_release_date.desc', label: 'Terbaru' },
  { value: 'primary_release_date.asc',  label: 'Terlama' },
  { value: 'revenue.desc',              label: 'Pendapatan Tertinggi' },
];

function Movie() {
  const navigate = useNavigate();
  const location = useLocation();
  const { genreSlug, sortSlug } = useParams();
  const [searchParams] = useSearchParams();

  const genreFromPath = getCategoryBySlug('movie', genreSlug);
  const queryGenreId = searchParams.get('genre') ? Number(searchParams.get('genre')) : null;
  const genreId = genreFromPath?.id ?? queryGenreId;

  const sortFromPath = getSortByFromSlug('movie', sortSlug);
  const querySortBy = searchParams.get('sort');
  const sortBy = sortSlug ? sortFromPath : (querySortBy || 'popularity.desc');

  const allCategories = [
    { id: null, name: 'Trending' },
    ...[...GENRES.movie, ...SPECIAL_CATEGORIES.movie].sort((a, b) => a.name.localeCompare(b.name)),
  ];

  const genre =
    GENRES.movie.find(g => g.id === genreId) ||
    SPECIAL_CATEGORIES.movie.find(g => g.id === genreId);

  const handleSelect = (item) => {
    navigate(toDetailPath('movie', item.id, item.title || item.name), {
      state: { from: location.pathname + location.search },
    });
  };

  useEffect(() => {
    const cleanPath = buildBrowsePath('movie', genreId, sortBy);
    const hasLegacyQuery = searchParams.has('genre') || searchParams.has('sort');
    const shouldReplace = hasLegacyQuery || location.pathname !== cleanPath;
    if (shouldReplace) {
      navigate(cleanPath, { replace: true });
    }
  }, [genreId, sortBy, searchParams, location.pathname, navigate]);

  const handleSort = (value) => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    navigate(buildBrowsePath('movie', genreId, value));
  };

  const handleGenreChip = (id) => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    navigate(buildBrowsePath('movie', id, 'popularity.desc'));
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [genreId, sortBy]);

  return (
    <div className="flex flex-col min-h-screen">
      <SEO
        title={genre ? `Film ${genre.name}` : 'Film'}
        description={
          genre
            ? `Jelajahi film ${genre.name} terpopuler, terbaru, dan rating tertinggi di Vanta+.`
            : 'Jelajahi film yang sedang trending dari semua genre di Vanta+.'
        }
        url={buildBrowsePath('movie', genreId)}
      />
      {/* Sticky context header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-vanta-bg/80 border-b border-white/[0.06]">
        <div className="px-4 sm:px-6 pt-[calc(env(safe-area-inset-top)+1rem)] md:pt-4 pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.08] shadow-sm">
              <BiMoviePlay className="text-vanta text-xl" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-none">
                Film
              </h1>
              <p className="text-gray-300 text-sm mt-1.5 leading-none">{genre ? genre.name : 'Trending minggu ini'}</p>
            </div>
          </div>
          {/* Sort selector — hidden on trending (no genre selected) */}
          {genreId && (
            <div className="flex items-center gap-2">
              <BiSortAlt2 className="text-gray-500 text-lg shrink-0" />
              <select
                value={sortBy}
                onChange={e => handleSort(e.target.value)}
                className="bg-white/[0.07] border border-white/10 text-sm text-gray-300 rounded-xl px-3 h-11 max-w-[150px] focus:outline-none focus:ring-1 focus:ring-vanta cursor-pointer"
              >
                {SORT_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value} className="bg-vanta-bg">{opt.label}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <ChipRow options={allCategories} activeId={genreId} onSelect={handleGenreChip} />
        </div>
      </div>

      <main className="flex-grow">
        <ContentGrid
          genreId={genreId}
          type="movie"
          onSelect={handleSelect}
          sortBy={sortBy}
          onReset={() => navigate('/movies')}
        />
      </main>
    </div>
  );
}

export default Movie;
