import { Users, Package, Wrench } from 'lucide-react'
import Header from '../../components/layout/Header'
import StatCard from '../../components/common/StatCard'
import StatCardGrid from '../../components/common/StatCardGrid'
import ModuleCard from '../../components/common/ModuleCard'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import useAuth from '../../hooks/useAuth'
import useFetch from '../../hooks/useFetch'
import { getAdminOverview } from '../../api/admin'
import { getLoadErrorMessage } from '../../api/errorMessage'

export default function OverviewPage() {
  const { permissions } = useAuth()
  const canHr = !!permissions.can_view_hr_dashboard
  const canNrm = !!permissions.can_view_nrm_dashboard
  const canMnt = !!permissions.can_view_mnt_dashboard

  const { data, loading, error } = useFetch(getAdminOverview, [])

  return (
    <>
      <Header title="Overview Dashboard" />
      <div className="admin-content">
        {loading && <LoadingSpinner />}
        {error && <div className="error-state">{getLoadErrorMessage(error, 'Failed to load overview data.')}</div>}
        {data && (
          <StatCardGrid>
            {canHr && (
              <StatCard value={data.hr_requests ?? 0} label="HR Requests (This Month)" color="#1565C0" />
            )}
            {canNrm && (
              <StatCard value={data.nrm_requests ?? 0} label="NRM Requests (This Month)" color="#2E7D32" />
            )}
            {/* {canMnt && (
              <StatCard value={data.breakdowns ?? 0} label="Breakdowns (This Month)" color="#E65100" />
            )} */}
            <StatCard value={data.pending_approvals ?? 0} label="Pending Approvals" color="#7B1FA2" />
          </StatCardGrid>
        )}

        <div className="admin-grid">
          {canHr && (
            <ModuleCard
              to="/admin/hr"
              title="HR & Admin Reports"
              description="Spending trends, category breakdown, monthly reports"
              linkText="View Reports"
              color="#1565C0"
              bgColor="#E3F2FD"
              icon={<Users size={24} />}
            />
          )}
          {canNrm && (
            <ModuleCard
              to="/admin/nrm"
              title="NRM Store Reports"
              description="Issuance trends, department usage, inventory status"
              linkText="View Reports"
              color="#2E7D32"
              bgColor="#E8F5E9"
              icon={<Package size={24} />}
            />
          )}
          {/* {canMnt && (
            <ModuleCard
              to="/admin/mnt"
              title="Maintenance Reports"
              description="Breakdown trends, resolution time, engineer performance"
              linkText="View Reports"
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
