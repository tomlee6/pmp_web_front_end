import '../../styles/badges.css'

export default function Badge({ status }) {
  const display = status ? status.replace(/_/g, ' ') : ''
  return <span className={`admin-badge ${status || ''}`}>{display}</span>
}
