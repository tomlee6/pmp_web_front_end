import { Navigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import getLandingRoute from '../utils/getLandingRoute'

export default function ProtectedRoute({ children, permission }) {
  const { isAuthenticated, isLoading, permissions } = useAuth()

  if (isLoading) {
    return <div className="admin-content"><p>Loading...</p></div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (permission && !permissions[permission]) {
    return <Navigate to={getLandingRoute(permissions)} replace />
  }

  return children
}
