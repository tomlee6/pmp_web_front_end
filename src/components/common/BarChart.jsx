import { BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts'

export default function BarChart({ data, xKey, yKey, color, height = 200 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ReBarChart data={data} margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
        <XAxis dataKey={xKey} tick={{ fontSize: 12, fill: '#757575' }} />
        <YAxis tick={{ fontSize: 12, fill: '#757575' }} />
        <Tooltip />
        <Bar dataKey={yKey} fill={color} radius={[4, 4, 0, 0]} maxBarSize={40}>
          <LabelList dataKey={yKey} position="top" fontSize={11} fontWeight={600} />
        </Bar>
      </ReBarChart>
    </ResponsiveContainer>
  )
}
