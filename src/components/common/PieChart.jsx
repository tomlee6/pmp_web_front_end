import { PieChart as RePieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

const DEFAULT_COLORS = ['#1565C0', '#2E7D32', '#E65100', '#7B1FA2', '#00838F', '#C62828', '#F9A825']

export default function PieChart({ data, nameKey, valueKey, colors = DEFAULT_COLORS, height = 220 }) {
  const total = data.reduce((sum, item) => sum + (item[valueKey] || 0), 0)

  const renderLegend = (props) => {
    const { payload } = props
    return (
      <div style={{ fontSize: 13 }}>
        {payload.map((entry, index) => {
          const pct = total > 0 ? Math.round((entry.payload[valueKey] / total) * 100) : 0
          return (
            <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0' }}>
              <span style={{ width: 12, height: 12, borderRadius: 3, background: entry.color, flexShrink: 0 }} />
              <span style={{ flex: 1 }}>{entry.value}</span>
              <span style={{ fontWeight: 600 }}>{pct}%</span>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RePieChart>
        <Pie
          data={data}
          dataKey={valueKey}
          nameKey={nameKey}
          cx="35%"
          cy="50%"
          outerRadius={70}
          strokeWidth={2}
        >
          {data.map((entry, index) => (
            <Cell key={index} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend
          layout="vertical"
          verticalAlign="middle"
          align="right"
          content={renderLegend}
          wrapperStyle={{ right: 0, width: '50%' }}
        />
      </RePieChart>
    </ResponsiveContainer>
  )
}
