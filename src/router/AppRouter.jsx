import { Routes, Route, Navigate } from 'react-router-dom'
import AdminLayout from '../components/layout/AdminLayout'
import ProtectedRoute from './ProtectedRoute'
import LandingRedirect from './LandingRedirect'
import LoginPage from '../pages/LoginPage'
import NoAccessPage from '../pages/NoAccessPage'
import OverviewPage from '../pages/admin/OverviewPage'
import HrDashboardPage from '../pages/admin/HrDashboardPage'
import NrmDashboardPage from '../pages/admin/NrmDashboardPage'
import MntDashboardPage from '../pages/admin/MntDashboardPage'
import VisitorRequestPage from '../pages/admin/VisitorRequestPage'
import SettingsLandingPage from '../pages/settings/SettingsLandingPage'
import HrSettingsPage from '../pages/settings/HrSettingsPage'
import NrmSettingsPage from '../pages/settings/NrmSettingsPage'
import MntSettingsPage from '../pages/settings/MntSettingsPage'
import UsersPage from '../pages/settings/UsersPage'

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/no-access" element={<NoAccessPage />} />

      {/* Admin Dashboard Routes */}
      <Route path="/admin" element={
        <ProtectedRoute permission="web_admin_access">
          <AdminLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<OverviewPage />} />
        <Route path="hr" element={
          <ProtectedRoute permission="can_view_hr_dashboard">
            <HrDashboardPage />
          </ProtectedRoute>
        } />
        <Route path="nrm" element={
          <ProtectedRoute permission="can_view_nrm_dashboard">
            <NrmDashboardPage />
          </ProtectedRoute>
        } />
        <Route path="mnt" element={
          <ProtectedRoute permission="can_view_mnt_dashboard">
            <MntDashboardPage />
          </ProtectedRoute>
        } />
        {/* <Route path="visitor" element={
          <ProtectedRoute permission="can_view_hr_dashboard">
            <VisitorRequestPage />
          </ProtectedRoute>
        } /> */}
      </Route>

      {/* Settings Routes */}
      <Route path="/settings" element={
        <ProtectedRoute permission="web_settings_access">
          <AdminLayout />
        </ProtectedRoute>
      }>
        <Route index element={<SettingsLandingPage />} />
        <Route path="hr" element={<HrSettingsPage />} />
        <Route path="nrm" element={<NrmSettingsPage />} />
        <Route path="mnt" element={<MntSettingsPage />} />
        <Route path="users" element={<UsersPage />} />
      </Route>

      {/* Default redirect — sends user to their role-appropriate landing page */}
      <Route path="/" element={<LandingRedirect />} />
      <Route path="*" element={<LandingRedirect />} />
    </Routes>
  )
}
