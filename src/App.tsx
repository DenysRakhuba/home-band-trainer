import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { routes } from '@/routes';
import ProfileSelect from '@/screens/ProfileSelect';
import WorkoutSelect from '@/screens/WorkoutSelect';
import WorkoutOverview from '@/screens/WorkoutOverview';
import SessionPlayer from '@/screens/SessionPlayer';
import FigureGallery from '@/figure/FigureGallery';
import { PreferencesProvider } from '@/state/preferences';

/** Root component: preferences context + hash-based routing (works on GitHub Pages). */
export default function App() {
  return (
    <PreferencesProvider>
      <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path={routes.home} element={<ProfileSelect />} />
          <Route path={routes.figures} element={<FigureGallery />} />
          <Route path={routes.workouts} element={<WorkoutSelect />} />
          <Route path={routes.overview} element={<WorkoutOverview />} />
          <Route path={routes.session} element={<SessionPlayer />} />
          <Route path="*" element={<Navigate to={routes.home} replace />} />
        </Routes>
      </HashRouter>
    </PreferencesProvider>
  );
}
