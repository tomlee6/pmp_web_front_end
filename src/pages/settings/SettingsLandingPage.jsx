import { Users, Package, Wrench } from 'lucide-react'
import Header from '../../components/layout/Header'
import ModuleCard from '../../components/common/ModuleCard'
import useAuth from '../../hooks/useAuth'

const ADMIN_ROLE_CODES = ['PLANT_MGR', 'SYS_ADMIN']

export default function SettingsLandingPage() {
  const { permissions, roles } = useAuth()
  const isAdmin = (roles || []).some((r) => ADMIN_ROLE_CODES.includes(r.role_code))
  const showNrm = isAdmin || !permissions.can_view_hr_dashboard
  const canMnt = !!permissions.can_view_mnt_dashboard
  return (
    <>
      <Header title="Master Data Settings" />
      <div className="admin-content">
        <div style={{ background: 'white', borderRadius: 8, padding: 20, marginBottom: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <p style={{ fontSize: 14, color: '#616161' }}>
            Manage dropdown options and master data that appear in the mobile application.
            You can add items individually or bulk upload via CSV file.
          </p>
        </div>

        <div className="admin-grid">
          <ModuleCard
            to="/settings/hr"
            title="HR & Admin"
            description="Purpose types for visit requests"
            linkText="Manage"
            color="#1565C0"
            bgColor="#E3F2FD"
            icon={<Users size={24} />}
          />
          {showNrm && (
            <ModuleCard
              to="/settings/nrm"
              title="NRM Store"
              description="NRM item catalog, categories, departments"
              linkText="Manage"
              color="#2E7D32"
              bgColor="#E8F5E9"
              icon={<Package size={24} />}
            />
          )}
          {/* {canMnt && (
            <ModuleCard
              to="/settings/mnt"
              title="Maintenance"
              description="Production lines, machines, problem types"
              linkText="Manage"
              color="#E65100"
              bgColor="#FFF3E0"
              icon={<Wrench size={24} />}
            />
          )} */}
        </div>
      </div>
    </>
  )
}
