import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { DashboardPage } from '../pages/dashboard/DashboardPage';
import { MovieEditorPage } from '../pages/editor/MovieEditorPage';
import { MediaLibraryPage } from '../pages/media/MediaLibraryPage';
import { CreateMoviePage } from '../pages/movies/CreateMoviePage';
import { MovieDetailPage } from '../pages/movies/MovieDetailPage';
import { MoviesLibraryPage } from '../pages/movies/MoviesLibraryPage';
import { HelpSupportPage } from '../pages/settings/HelpSupportPage';
import { SettingsPage } from '../pages/settings/SettingsPage';
import { StoryboardPage } from '../pages/storyboard/StoryboardPage';
import { StoryboardsHubPage } from '../pages/storyboard/StoryboardsHubPage';
import { TemplatesPage } from '../pages/templates/TemplatesPage';
import { UploadsPage } from '../pages/uploads/UploadsPage';
import { UsagePage } from '../pages/usage/UsagePage';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicRoute } from './PublicRoute';

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public authentication routes */}
        <Route element={<PublicRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>
        </Route>

        {/* Protected studio workspace routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/movies/create" element={<CreateMoviePage />} />
            <Route path="/movies" element={<MoviesLibraryPage />} />
            <Route path="/movies/:movieId" element={<MovieDetailPage />} />
            <Route path="/movies/:movieId/storyboard" element={<StoryboardPage />} />
            <Route path="/movies/:movieId/editor" element={<MovieEditorPage />} />
            <Route path="/storyboards" element={<StoryboardsHubPage />} />
            <Route path="/uploads" element={<UploadsPage />} />
            <Route path="/media" element={<MediaLibraryPage />} />
            <Route path="/templates" element={<TemplatesPage />} />
            <Route path="/usage" element={<UsagePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/help" element={<HelpSupportPage />} />
          </Route>
        </Route>

        {/* Default & fallback redirects */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
