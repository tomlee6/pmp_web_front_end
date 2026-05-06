import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, Users, Package, Wrench, Settings, LogOut, UserPlus, UserCog } from 'lucide-react'
import useAuth from '../../hooks/useAuth'
import amphenolLogo from '../../assets/amphenol-logo.png'
import '../../styles/sidebar.css'

const ADMIN_ROLE_CODES = ['PLANT_MGR', 'SYS_ADMIN']
const SYS_ADMIN_ROLE = 'SYS_ADMIN'

export default function Sidebar() {
  const location = useLocation()
  const { permissions, roles, logout } = useAuth()
  const isSettings = location.pathname.startsWith('/settings')
  const hasAnyDashboard =
    permissions.can_view_hr_dashboard ||
    permissions.can_view_nrm_dashboard ||
    permissions.can_view_mnt_dashboard
  const isAdmin = (roles || []).some((r) => ADMIN_ROLE_CODES.includes(r.role_code))
  const isSysAdmin = (roles || []).some((r) => r.role_code === SYS_ADMIN_ROLE)
  const showNrm = permissions.can_view_nrm_dashboard && (isAdmin || !permissions.can_view_hr_dashboard)

  return (
    <div className={`admin-sidebar ${isSettings ? 'settings' : ''}`}>
      <div className="sidebar-brand">
        <img src={amphenolLogo} alt="Amphenol" className="sidebar-brand-logo" />
      </div>
      <div className="sidebar-subtitle">Plant Management Platform</div>

      <nav className="sidebar-nav">
        {/* Reports Section */}
        {permissions.web_admin_access && hasAnyDashboard && (
          <div className="sidebar-section-label">Reports</div>
        )}
        {permissions.web_admin_access && hasAnyDashboard && (
          <>
            <NavLink to="/admin/overview" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={16} /> Overview
            </NavLink>
            {permissions.can_view_hr_dashboard && (
              <NavLink to="/admin/hr" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <Users size={16} /> HR & Admin
              </NavLink>
            )}
            {showNrm && (
              <NavLink to="/admin/nrm" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <Package size={16} /> NRM Store
              </NavLink>
            )}
            {/* {permissions.can_view_mnt_dashboard && (
              <NavLink to="/admin/mnt" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <Wrench size={16} /> Maintenance
              </NavLink>
            )} */}
            {/* {permissions.can_view_hr_dashboard && (
              <NavLink to="/admin/visitor" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <UserPlus size={16} /> Visitor Request
              </NavLink>
            )} */}
          </>
        )}

        {/* Settings Section */}
        {permissions.web_settings_access && (
          <>
            <div className="sidebar-divider" />
            <div className="sidebar-section-label">Settings</div>
            <NavLink to="/settings" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Settings size={16} /> Master Data
            </NavLink>
            <NavLink to="/settings/hr" className={({ isActive }) => `sidebar-link sub ${isActive ? 'active' : ''}`}>
              <Users size={14} /> HR & Admin
            </NavLink>
            {(isAdmin || !permissions.can_view_hr_dashboard) && (
              <NavLink to="/settings/nrm" className={({ isActive }) => `sidebar-link sub ${isActive ? 'active' : ''}`}>
                <Package size={14} /> NRM Store
              </NavLink>
            )}
            {isSysAdmin && (
              <NavLink to="/settings/users" className={({ isActive }) => `sidebar-link sub ${isActive ? 'active' : ''}`}>
                <UserCog size={14} /> Users
              </NavLink>
            )}
            {/* <NavLink to="/settings/mnt" className={({ isActive }) => `sidebar-link sub ${isActive ? 'active' : ''}`}>
              <Wrench size={14} /> Maintenance
            </NavLink> */}
          </>
        )}
      </nav>

      <div className="sidebar-footer">
        <a href="/login" className="sidebar-link" onClick={(e) => { e.preventDefault(); logout(); window.location.href = '/login'; }}>
          <LogOut size={16} /> Logout
        </a>
      </div>
    </div>
  )
}
