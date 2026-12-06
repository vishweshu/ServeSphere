/**
 * ============================================================================
 * Source File: frontend/src/App.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Client application root router and React Query provider setup.
 * ============================================================================
 */

import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MainLayout from './layouts/MainLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/volunteer/DashboardPage';
import ProfilePage from './pages/volunteer/ProfilePage';
import MyCertificatesPage from './pages/volunteer/MyCertificatesPage';
import CertificateViewPage from './pages/certificates/CertificateViewPage';
import PublicVerifyPage from './pages/certificates/PublicVerifyPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminActivitiesPage from './pages/admin/AdminActivitiesPage';
import AdminRegistrationsPage from './pages/admin/AdminRegistrationsPage';
import AdminCertificatesPage from './pages/admin/AdminCertificatesPage';
import AdminProfilePage from './pages/admin/AdminProfilePage';
import AdminAttendancePage from './pages/admin/AdminAttendancePage';
import ActivitiesPage from './pages/public/ActivitiesPage';
import ActivityDetailsPage from './pages/public/ActivityDetailsPage';
import GroupsPage from './pages/groups/GroupsPage';
import GroupDetailsPage from './pages/groups/GroupDetailsPage';

const queryClient = new QueryClient();

function LegacyGroupRedirect() {
  const { id } = useParams();
  return <Navigate to={id ? `/communities/${id}` : '/communities'} replace />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<LandingPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="activities" element={<ActivitiesPage />} />
            <Route path="activities/:id" element={<ActivityDetailsPage />} />
            
            {/* Communities & Chapter Hubs */}
            <Route path="communities" element={<GroupsPage />} />
            <Route path="communities/:id" element={<GroupDetailsPage />} />
            <Route path="groups" element={<Navigate to="/communities" replace />} />
            <Route path="groups/:id" element={<LegacyGroupRedirect />} />

            {/* Volunteer Routes */}
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="my-certificates" element={<MyCertificatesPage />} />
            
            {/* Certificate & Public Verification Routes */}
            <Route path="certificates/:id" element={<CertificateViewPage />} />
            <Route path="verify" element={<PublicVerifyPage />} />
            <Route path="verify/:certificateId" element={<PublicVerifyPage />} />
            
            {/* Admin Routes */}
            <Route path="admin/login" element={<AdminLoginPage />} />
            <Route path="admin" element={<AdminDashboardPage />} />
            <Route path="admin/activities" element={<AdminActivitiesPage />} />
            <Route path="admin/activities/:id/attendance" element={<AdminAttendancePage />} />
            <Route path="admin/registrations" element={<AdminRegistrationsPage />} />
            <Route path="admin/certificates" element={<AdminCertificatesPage />} />
            <Route path="admin/profile" element={<AdminProfilePage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
