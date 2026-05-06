import '../../styles/charts.css'

export default function ChartCard({ title, children, fullWidth = false }) {
  return (
    <div className={`chart-card ${fullWidth ? 'full-width' : ''}`}>
      {title && <h3>{title}</h3>}
      {children}
    </div>
  )
}
