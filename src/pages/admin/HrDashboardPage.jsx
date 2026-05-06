import { useState, useCallback } from 'react'
import Header from '../../components/layout/Header'
import StatCard from '../../components/common/StatCard'
import StatCardGrid from '../../components/common/StatCardGrid'
import ChartCard from '../../components/common/ChartCard'
import BarChart from '../../components/common/BarChart'
import DataTable from '../../components/common/DataTable'
import Badge from '../../components/common/Badge'
import MonthSelector from '../../components/common/MonthSelector'
import ExcelButton from '../../components/common/ExcelButton'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import RequestDetailDrawer from '../../components/common/RequestDetailDrawer'
import RowActions from '../../components/common/RowActions'
import useFetch from '../../hooks/useFetch'
import {
  getHrStats, getHrMonthlyTrend, getHrMonthlyRequests,
  approveHrL1, rejectHrRequest,
} from '../../api/hr'
import { getLoadErrorMessage } from '../../api/errorMessage'

const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const formatTrend = (rows) => (rows || []).map(r => {
  const [, m] = (r.month || '').split('-')
  return {
    month: MONTH_LABELS[parseInt(m, 10) - 1] || r.month,
    spending: Number(r.total_spending) || 0,
    count: Number(r.request_count) || 0,
  }
})

const formatDate = (d) => {
  if (!d) return '-'
  const dt = new Date(d)
  if (isNaN(dt)) return d
  return `${String(dt.getDate()).padStart(2, '0')} ${MONTH_LABELS[dt.getMonth()]}`
}

const formatCurrency = (val) =>
  val == null || val === '' ? '-' : `\u20B9${Number(val).toLocaleString('en-IN')}`

const summarizeItems = (itemsText) => {
  if (!itemsText) return '—'
  const names = itemsText
    .split(';')
    .map(s => s.trim())
    .filter(Boolean)
    .filter(s => !s.toLowerCase().startsWith('travel:'))
    .map(s => {
      const colonIdx = s.indexOf(':')
      if (colonIdx === -1) return s
      const value = s.slice(colonIdx + 1).trim()
      const dashIdx = value.indexOf(' - ')
      return dashIdx === -1 ? value : value.slice(0, dashIdx).trim()
    })
  return names.length === 0 ? '—' : names.join(', ')
}

const buildColumns = (actions) => [
  { key: 'ticket_number', label: 'ID' },
  { key: 'customer_name', label: 'Customer' },
  { key: 'items_text', label: 'Items', render: (v) => summarizeItems(v) },
  { key: 'requester_name', label: 'Requested By' },
  { key: 'visit_date', label: 'Date', render: (v) => formatDate(v) },
  { key: 'actual_amount', label: 'Actual Amount', render: (v) => formatCurrency(v) },
  { key: 'status', label: 'Status', render: (v) => <Badge status={v} /> },
  {
    key: '_actions',
    label: 'Actions',
    render: (_, row) => <RowActions request={row} {...actions} />,
  },
]

const excelColumns = [
  { key: 'ticket_number', label: 'ID' },
  { key: 'customer_name', label: 'Customer' },
  { key: 'items_text', label: 'Items', value: (r) => summarizeItems(r.items_text) },
  { key: 'requester_name', label: 'Requested By' },
  { key: 'visit_date', label: 'Date', value: (r) => formatDate(r.visit_date) },
  { key: 'actual_amount', label: 'Actual Amount', value: (r) => r.actual_amount ?? '' },
  { key: 'status', label: 'Status' },
]

export default function HrDashboardPage() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [selected, setSelected] = useState(null)

  const fetchRequests = useCallback(() => getHrMonthlyRequests(month, year), [month, year])

  const { data: stats, loading: lStats, error: eStats, refetch: refetchStats } = useFetch(getHrStats, [])
  const { data: trend, loading: lTrend, error: eTrend } = useFetch(getHrMonthlyTrend, [])
  const { data: requests, loading: lReq, error: eReq, refetch: refetchRequests } = useFetch(fetchRequests, [month, year])

  const reload = () => { refetchRequests(); refetchStats() }

  const rowActions = {
    accent: '#1565C0',
    onView: setSelected,
    onApproveL1: async (id, c) => { await approveHrL1(id, c); reload() },
    onReject: async (id, l, c) => { await rejectHrRequest(id, l, c); reload() },
  }
  const columns = buildColumns(rowActions)

  const loading = lStats || lTrend || lReq
  const error = eStats || eTrend || eReq
  const trendData = formatTrend(trend)

  return (
    <>
      <Header title="HR & Admin Dashboard" />
      <div className="admin-content">
        {error && <div className="error-state">{getLoadErrorMessage(error, 'Failed to load dashboard data.')}</div>}
        {loading && !stats && <LoadingSpinner />}

        {stats && (
          <StatCardGrid>
            <StatCard value={stats.total ?? 0} label="Total Requests" color="#1565C0" />
            <StatCard value={stats.closed ?? 0} label="Closed" color="#2E7D32" />
            <StatCard value={stats.pending ?? 0} label="Pending" color="#E65100" />
            <StatCard value={formatCurrency(stats.total_spending)} label="Total Spending" color="#7B1FA2" />
          </StatCardGrid>
        )}

        <div className="charts-row">
          <ChartCard title="Monthly Spending Trend">
            <BarChart data={trendData} xKey="month" yKey="spending" color="#1565C0" />
          </ChartCard>
          <ChartCard title="Monthly Request Count">
            <BarChart data={trendData} xKey="month" yKey="count" color="#42A5F5" />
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
                filename={`HR_Requests_${MONTH_LABELS[month - 1]}_${year}`}
                sheetName="HR Requests"
              />
            </div>
          </div>
          {lReq ? <LoadingSpinner /> : (
            <DataTable columns={columns} data={requests || []} emptyMessage="No requests for this month." />
          )}
        </div>
      </div>

      <RequestDetailDrawer
        open={!!selected}
        request={selected}
        onClose={() => setSelected(null)}
        accent="#1565C0"
        onApproveL1={async (id, c) => { await approveHrL1(id, c); setSelected(null); reload() }}
        onReject={async (id, l, c) => { await rejectHrRequest(id, l, c); setSelected(null); reload() }}
      />
    </>
  )
}
