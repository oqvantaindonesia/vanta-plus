import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import ParentComponent from './design/Home/ParentComponent';
import HomePage from './design/Home/HomePage';
import Movie from './design/Home/Movie/Movie';
import Series from './design/Home/TV/Series';
import SearchPage from './design/Home/SearchPage';
import MovieDetails from './design/Home/Movie/MovieDetails';
import TvDetails from './design/Home/TV/TvDetails';
import WatchlistPage from './design/Home/WatchlistPage';
import ProfilePage from './design/Home/ProfilePage';
import HistoryPage from './design/Home/HistoryPage';
import ResetPasswordPage from './login/ResetPasswordPage';
import EmailVerificationPage from './login/EmailVerificationPage';
import PersonPage from './design/Home/Person/PersonPage';
import AuthActionPage from './login/AuthActionPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route element={<ParentComponent />}>
          <Route index element={<HomePage />} />
          <Route path="/movies" element={<Movie />} />
          <Route path="/movies/:genreSlug" element={<Movie />} />
          <Route path="/movies/:genreSlug/:sortSlug" element={<Movie />} />
          <Route path="/series" element={<Series />} />
          <Route path="/series/:genreSlug" element={<Series />} />
          <Route path="/series/:genreSlug/:sortSlug" element={<Series />} />
          <Route path="/movies/watch/:slug" element={<MovieDetails />} />
          <Route path="/series/watch/:slug" element={<TvDetails />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/person/:id/:slug" element={<PersonPage />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<EmailVerificationPage />} />
          <Route path="/auth-action" element={<AuthActionPage />} />
          {/* Legacy detail URLs (auto-canonicalized in page components) */}
          <Route path="/movie/:slug" element={<MovieDetails />} />
          <Route path="/tv/:slug" element={<TvDetails />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
