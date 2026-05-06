import '../../styles/cards.css'

export default function StatCard({ value, label, color }) {
  return (
    <div className="admin-stat-card" style={{ '--asc-accent': color }}>
      <div className="asc-num">{value}</div>
      <div className="asc-label">{label}</div>
    </div>
  )
}
