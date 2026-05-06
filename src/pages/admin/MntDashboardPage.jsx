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
import useFetch from '../../hooks/useFetch'
import {
  getMntStats, getMntMonthlyTrend, getMntByLine,
  getMntByProblem, getMntMonthlyBreakdowns,
} from '../../api/maintenance'
import { getLoadErrorMessage } from '../../api/errorMessage'

const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const formatTrend = (rows) => (rows || []).map(r => {
  const [, m] = (r.month || '').split('-')
  return {
    month: MONTH_LABELS[parseInt(m, 10) - 1] || r.month,
    breakdowns: Number(r.breakdown_count) || 0,
    avgResolution: Math.round(Number(r.avg_resolution_time) || 0),
  }
})

const formatPie = (rows, nameField) => (rows || []).map(r => ({
  name: r[nameField] || 'Unknown',
  value: Number(r.breakdown_count) || 0,
}))

const formatMinutes = (mins) => {
  const n = Math.round(Number(mins) || 0)
  return n ? `${n} min` : '-'
}

const formatCurrencyK = (v) => {
  const n = Number(v) || 0
  if (n >= 100000) return `\u20B9${(n / 100000).toFixed(2)}L`
  if (n >= 1000) return `\u20B9${(n / 1000).toFixed(1)}K`
  return `\u20B9${n}`
}

const columns = [
  { key: 'ticket_number', label: 'ID' },
  { key: 'line_machine', label: 'Line / Machine',
    render: (_, row) => `${row.line_name || '-'} / ${row.machine_name || '-'}` },
  { key: 'problem_name', label: 'Problem', render: (v) => v || '-' },
  { key: 'engineer_name', label: 'Engineer', render: (v) => v || '-' },
  { key: 'resolution_time_minutes', label: 'Resolution', render: (v) => formatMinutes(v) },
  { key: 'status', label: 'Status', render: (v) => <Badge status={v} /> },
]

const excelColumns = [
  { key: 'ticket_number', label: 'ID' },
  { key: 'line_machine', label: 'Line / Machine',
    value: (r) => `${r.line_name || ''} / ${r.machine_name || ''}` },
  { key: 'problem_name', label: 'Problem', value: (r) => r.problem_name || '' },
  { key: 'engineer_name', label: 'Engineer', value: (r) => r.engineer_name || '' },
  { key: 'resolution_time_minutes', label: 'Resolution', value: (r) => formatMinutes(r.resolution_time_minutes) },
  { key: 'status', label: 'Status' },
]

export default function MntDashboardPage() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())

  const fetchBreakdowns = useCallback(() => getMntMonthlyBreakdowns(month, year), [month, year])

  const { data: stats, loading: l1, error: e1 } = useFetch(getMntStats, [])
  const { data: trend, loading: l2, error: e2 } = useFetch(getMntMonthlyTrend, [])
  const { data: byLine, loading: l3, error: e3 } = useFetch(getMntByLine, [])
  const { data: byProblem, loading: l4, error: e4 } = useFetch(getMntByProblem, [])
  const { data: breakdowns, loading: l5, error: e5 } = useFetch(fetchBreakdowns, [month, year])

  const loading = l1 || l2 || l3 || l4 || l5
  const error = e1 || e2 || e3 || e4 || e5
  const trendData = formatTrend(trend)
  const lineData = formatPie(byLine, 'line_name')
  const problemData = formatPie(byProblem, 'problem_name')

  return (
    <>
      <Header title="Maintenance Dashboard" />
      <div className="admin-content">
        {error && <div className="error-state">{getLoadErrorMessage(error, 'Failed to load dashboard data.')}</div>}
        {loading && !stats && <LoadingSpinner />}

        {stats && (
          <StatCardGrid>
            <StatCard value={stats.total ?? 0} label="Total Breakdowns" color="#E65100" />
            <StatCard value={stats.resolved ?? 0} label="Resolved" color="#2E7D32" />
            <StatCard value={formatMinutes(stats.avg_resolution_time)} label="Avg Resolution Time" color="#1565C0" />
            <StatCard value={formatCurrencyK(stats.spare_parts_cost)} label="Spare Parts Cost" color="#7B1FA2" />
          </StatCardGrid>
        )}

        <div className="charts-row">
          <ChartCard title="Monthly Breakdown Trend">
            <BarChart data={trendData} xKey="month" yKey="breakdowns" color="#E65100" />
          </ChartCard>
          <ChartCard title="By Production Line">
            <PieChart data={lineData} nameKey="name" valueKey="value" colors={['#E65100','#FF8F00','#F9A825','#00838F','#7B1FA2']} />
          </ChartCard>
        </div>

        <div className="charts-row">
          <ChartCard title="Avg Resolution Time (min)">
            <BarChart data={trendData} xKey="month" yKey="avgResolution" color="#FF8F00" />
          </ChartCard>
          <ChartCard title="By Problem Type">
            <PieChart data={problemData} nameKey="name" valueKey="value" colors={['#C62828','#E65100','#F9A825','#2E7D32','#1565C0','#757575']} />
          </ChartCard>
        </div>

        <div className="chart-card">
          <div className="table-header">
            <h3>Monthly Breakdowns</h3>
            <div className="table-actions">
              <MonthSelector month={month} year={year} onChange={(m, y) => { setMonth(m); setYear(y); }} />
              <ExcelButton
                rows={breakdowns || []}
                columns={excelColumns}
                filename={`Maintenance_Breakdowns_${MONTH_LABELS[month - 1]}_${year}`}
                sheetName="Breakdowns"
              />
            </div>
          </div>
          {l5 ? <LoadingSpinner /> : (
            <DataTable columns={columns} data={breakdowns || []} emptyMessage="No breakdowns for this month." />
          )}
        </div>
      </div>
    </>
  )
}
