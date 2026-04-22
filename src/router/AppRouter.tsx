import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);
  return null;
}

// Pages
import HomePage from '../pages/HomePage';
import ExplorePage from '../pages/ExplorePage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import PublicProfilePage from '../pages/PublicProfilePage';
import EditProfilePage from '../pages/EditProfilePage';
import PortfolioFeedPage from '../pages/PortfolioFeedPage';
import PortfolioItemPage from '../pages/PortfolioItemPage';
import NewPortfolioItemPage from '../pages/NewPortfolioItemPage';
import EditPortfolioItemPage from '../pages/EditPortfolioItemPage';
import ProjectsPage from '../pages/ProjectsPage';
import NewProjectPage from '../pages/NewProjectPage';
import EditProjectPage from '../pages/EditProjectPage';
import ProjectDashboardPage from '../pages/ProjectDashboardPage';
import TaskBoardPage from '../pages/TaskBoardPage';
import EventsPage from '../pages/EventsPage';
import EventDetailPage from '../pages/EventDetailPage';
import NewEventPage from '../pages/NewEventPage';
import EditEventPage from '../pages/EditEventPage';
import NotificationsPage from '../pages/NotificationsPage';
import AchievementsPage from '../pages/AchievementsPage';
import CosplayStudioPage from '../pages/CosplayStudioPage';
import ThreeDPreviewPage from '../pages/ThreeDPreviewPage';
import SearchPage from '../pages/SearchPage';
import AdminDashboardPage from '../pages/AdminDashboardPage';
import AdminUsersPage from '../pages/AdminUsersPage';
import AdminContentPage from '../pages/AdminContentPage';
import AdminRegistrationsPage from '../pages/AdminRegistrationsPage';
import NotFoundPage from '../pages/NotFoundPage';

export default function AppRouter() {
  return (
    <>
    <ScrollToTop />
    <Routes>
      {/* Public */}
      <Route path="/" element={<HomePage />} />
      <Route path="/explore" element={<ExplorePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/profile/:username" element={<PublicProfilePage />} />
      <Route path="/portfolio" element={<PortfolioFeedPage />} />
      <Route path="/portfolio/:id" element={<PortfolioItemPage />} />
      <Route path="/events" element={<EventsPage />} />
      <Route path="/events/:id" element={<EventDetailPage />} />
      <Route path="/studio" element={<CosplayStudioPage />} />
      <Route path="/studio/3d" element={<ThreeDPreviewPage />} />
      <Route path="/search" element={<SearchPage />} />

      {/* Protected - User */}
      <Route path="/profile/edit" element={<ProtectedRoute><EditProfilePage /></ProtectedRoute>} />
      <Route path="/portfolio/new" element={<ProtectedRoute><NewPortfolioItemPage /></ProtectedRoute>} />
      <Route path="/portfolio/:id/edit" element={<ProtectedRoute><EditPortfolioItemPage /></ProtectedRoute>} />
      <Route path="/projects" element={<ProtectedRoute><ProjectsPage /></ProtectedRoute>} />
      <Route path="/projects/new" element={<ProtectedRoute><NewProjectPage /></ProtectedRoute>} />
      <Route path="/projects/:id" element={<ProtectedRoute><ProjectDashboardPage /></ProtectedRoute>} />
      <Route path="/projects/:id/edit" element={<ProtectedRoute><EditProjectPage /></ProtectedRoute>} />
      <Route path="/projects/:id/tasks" element={<ProtectedRoute><TaskBoardPage /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
      <Route path="/achievements" element={<ProtectedRoute><AchievementsPage /></ProtectedRoute>} />
      <Route path="/ai" element={<ProtectedRoute><CosplayStudioPage /></ProtectedRoute>} />

      {/* Protected - Admin */}
      <Route path="/events/new" element={<ProtectedRoute roles={['admin']}><NewEventPage /></ProtectedRoute>} />
      <Route path="/events/:id/edit" element={<ProtectedRoute roles={['admin']}><EditEventPage /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboardPage /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsersPage /></ProtectedRoute>} />
      <Route path="/admin/content" element={<ProtectedRoute roles={['admin']}><AdminContentPage /></ProtectedRoute>} />
      <Route path="/admin/registrations" element={<ProtectedRoute roles={['admin']}><AdminRegistrationsPage /></ProtectedRoute>} />

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    </>
  );
}
