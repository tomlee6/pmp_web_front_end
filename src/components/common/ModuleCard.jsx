import { Link } from 'react-router-dom'
import '../../styles/cards.css'

export default function ModuleCard({ to, title, description, linkText, color, bgColor, icon }) {
  return (
    <Link to={to} className="admin-module-card" style={{ '--amc-accent': color }}>
      <div className="amc-icon" style={{ background: bgColor, color }}>
        {icon}
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="amc-link" style={{ color }}>{linkText} {'\u2192'}</span>
    </Link>
  )
}
