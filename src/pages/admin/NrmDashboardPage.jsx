import { useState, useCallback } from 'react'
import Header from '../../components/layout/Header'
import StatCard from '../../components/common/StatCard'
import StatCardGrid from '../../components/common/StatCardGrid'
import ChartCard from '../../components/common/ChartCard'
import BarChart from '../../components/common/BarChart'
import PieChart from '../../components/common/PieChart'
import DataTable from '../../components/common/DataTable'
import Badge from '../../components/common/Badge'
import MonthSelector from '../../components/common/MonthSelector'
import ExcelButton from '../../components/common/ExcelButton'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import RequestDetailDrawer from '../../components/common/RequestDetailDrawer'
import RowActions from '../../components/common/RowActions'
import useFetch from '../../hooks/useFetch'
import {
  getNrmStats, getNrmMonthlyTrend, getNrmByCategory,
  getNrmByDepartment, getNrmMonthlyRequests,
  approveNrmL1, rejectNrmRequest, issueNrmRequest,
} from '../../api/nrm'
import { getLoadErrorMessage } from '../../api/errorMessage'

const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const formatTrend = (rows) => (rows || []).map(r => {
  const [, m] = (r.month || '').split('-')
  return {
    month: MONTH_LABELS[parseInt(m, 10) - 1] || r.month,
    issued: Number(r.issued_count) || 0,
    count: Number(r.request_count) || 0,
  }
})

const formatPie = (rows, nameField) => (rows || []).map(r => ({
  name: r[nameField] || 'Unknown',
  value: Number(r.request_count) || 0,
}))

const formatDate = (d) => {
  if (!d) return '-'
  const dt = new Date(d)
  if (isNaN(dt)) return d
  return `${String(dt.getDate()).padStart(2, '0')} ${MONTH_LABELS[dt.getMonth()]}`
}

const itemsSummary = (items) =>
  !items || items.length === 0 ? '-' : items.map(i => i.item_name).join(', ')

const buildColumns = (actions) => [
  { key: 'ticket_number', label: 'ID' },
  { key: 'category_name', label: 'Category', render: (v) => v || '—' },
  { key: 'items', label: 'Items', render: (v) => itemsSummary(v) },
  { key: 'department_name', label: 'Department', render: (v) => v || '-' },
  { key: 'requester_name', label: 'Requested By' },
  { key: 'created_at', label: 'Date', render: (v) => formatDate(v) },
  { key: 'status', label: 'Status', render: (v) => <Badge status={v} /> },
  {
    key: '_actions',
    label: 'Actions',
    render: (_, row) => <RowActions request={row} {...actions} />,
  },
]

const excelColumns = [
  { key: 'ticket_number', label: 'ID' },
  { key: 'category_name', label: 'Category', value: (r) => r.category_name || '' },
  { key: 'items', label: 'Items', value: (r) => itemsSummary(r.items) },
  { key: 'department_name', label: 'Department', value: (r) => r.department_name || '' },
  { key: 'requester_name', label: 'Requested By' },
  { key: 'created_at', label: 'Date', value: (r) => formatDate(r.created_at) },
  { key: 'status', label: 'Status' },
]

export default function NrmDashboardPage() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [selected, setSelected] = useState(null)

  const fetchRequests = useCallback(() => getNrmMonthlyRequests(month, year), [month, year])

  const { data: stats, loading: l1, error: e1, refetch: refetchStats } = useFetch(getNrmStats, [])
  const { data: trend, loading: l2, error: e2 } = useFetch(getNrmMonthlyTrend, [])
  const { data: byCat, loading: l3, error: e3 } = useFetch(getNrmByCategory, [])
  const { data: byDept, loading: l4, error: e4 } = useFetch(getNrmByDepartment, [])
  const { data: requests, loading: l5, error: e5, refetch: refetchRequests } = useFetch(fetchRequests, [month, year])

  const reload = () => { refetchRequests(); refetchStats() }

  const rowActions = {
    accent: '#2E7D32',
    onView: setSelected,
    onApproveL1: async (id, c) => { await approveNrmL1(id, c); reload() },
    onIssue: async (id, c) => { await issueNrmRequest(id, c); reload() },
    onReject: async (id, l, c) => { await rejectNrmRequest(id, l, c); reload() },
  }
  const columns = buildColumns(rowActions)

  const loading = l1 || l2 || l3 || l4 || l5
  const error = e1 || e2 || e3 || e4 || e5
  const trendData = formatTrend(trend)
  const catData = formatPie(byCat, 'category_name')
  const deptData = formatPie(byDept, 'department_name')

  return (
    <>
      <Header title="NRM Store Dashboard" />
      <div className="admin-content">
        {error && <div className="error-state">{getLoadErrorMessage(error, 'Failed to load dashboard data.')}</div>}
        {loading && !stats && <LoadingSpinner />}

        {stats && (
          <StatCardGrid>
            <StatCard value={stats.total ?? 0} label="Total Requests" color="#2E7D32" />
            <StatCard value={stats.issued ?? 0} label="Issued" color="#1565C0" />
            <StatCard value={stats.pending ?? 0} label="Pending" color="#E65100" />
            <StatCard value={stats.cancelled ?? 0} label="Cancelled" color="#C62828" />
          </StatCardGrid>
        )}

        <div className="charts-row">
          <ChartCard title="Monthly Issuance Trend">
            <BarChart data={trendData} xKey="month" yKey="issued" color="#2E7D32" />
          </ChartCard>
          <ChartCard title="By Category">
            <PieChart data={catData} nameKey="name" valueKey="value" colors={['#1565C0','#2E7D32','#E65100','#7B1FA2','#00838F']} />
          </ChartCard>
        </div>

        <div className="charts-row">
          <ChartCard title="Monthly Request Count">
            <BarChart data={trendData} xKey="month" yKey="count" color="#66BB6A" />
          </ChartCard>
          <ChartCard title="By Department">
            <PieChart data={deptData} nameKey="name" valueKey="value" colors={['#E65100','#1565C0','#2E7D32','#7B1FA2']} />
          </ChartCard>
        </div>

        <div className="chart-card">
          <div className="table-header">
            <h3>Monthly Requests</h3>
            <div className="table-actions">
              <MonthSelector month={month} year={year} onChange={(m, y) => { setMonth(m); setYear(y); }} />
              <ExcelButton
                rows={requests || []}
                columns={excelColumns}
                filename={`NRM_Requests_${MONTH_LABELS[month - 1]}_${year}`}
                sheetName="NRM Requests"
              />
            </div>
          </div>
          {l5 ? <LoadingSpinner /> : (
            <DataTable columns={columns} data={requests || []} emptyMessage="No requests for this month." />
          )}
        </div>
      </div>

      <RequestDetailDrawer
        open={!!selected}
        request={selected}
        onClose={() => setSelected(null)}
        accent="#2E7D32"
        onApproveL1={async (id, c) => { await approveNrmL1(id, c); setSelected(null); reload() }}
        onIssue={async (id, c) => { await issueNrmRequest(id, c); setSelected(null); reload() }}
        onReject={async (id, l, c) => { await rejectNrmRequest(id, l, c); setSelected(null); reload() }}
      />
    </>
  )
}
