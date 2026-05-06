import useAuth from '../../hooks/useAuth'
import '../../styles/header.css'

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export default function Header({ title, subtitle }) {
  const { user, roles } = useAuth()
  const roleName = roles.length > 0 ? roles[0].role_name : ''
  const fullName = user?.full_name || ''

  return (
    <div className="admin-header">
      <div className="admin-header-titles">
        <h1>{title}</h1>
        {subtitle && <p className="admin-header-subtitle">{subtitle}</p>}
      </div>
      <div className="admin-header-user">
        <div className="admin-header-user-text">
          <div className="admin-header-user-name">{fullName}</div>
          {roleName && <div className="admin-header-user-role">{roleName}</div>}
        </div>
        <div className="admin-header-avatar" aria-hidden="true">
          {getInitials(fullName)}
        </div>
      </div>
    </div>
  )
}
