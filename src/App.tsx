import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AboutPage } from './pages/AboutPage';
import { DhikrDetailPage } from './pages/DhikrDetailPage';
import { HistoryPage } from './pages/HistoryPage';
import { HomePage } from './pages/HomePage';
import { LibraryPage } from './pages/LibraryPage';
import { QiblaPage } from './pages/QiblaPage';
import { QuranIndexPage } from './pages/QuranIndexPage';
import { QuranReaderPage } from './pages/QuranReaderPage';
import { QuranBookmarksPage, QuranSajdahPage, QuranSourcesPage } from './pages/QuranSubPages';
import { SettingsPage } from './pages/SettingsPage';
import { StatsPage } from './pages/StatsPage';

export default function App() {
  const useHash =
    typeof window !== 'undefined' &&
    (window.location.protocol === 'file:' ||
      window.location.protocol === 'blob:' ||
      window.location.pathname.endsWith('.html'));
  const Router = useHash ? HashRouter : BrowserRouter;

  return (
    <AppProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/quran" element={<QuranIndexPage />} />
          <Route path="/quran/bookmarks" element={<QuranBookmarksPage />} />
          <Route path="/quran/sajdah" element={<QuranSajdahPage />} />
          <Route path="/quran/sources" element={<QuranSourcesPage />} />
          <Route path="/quran/:slug" element={<QuranReaderPage />} />
          <Route path="/quran/:slug/:verse" element={<QuranReaderPage />} />
          <Route path="/qibla" element={<QiblaPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/dhikr/:slug" element={<DhikrDetailPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AppProvider>
  );
}
