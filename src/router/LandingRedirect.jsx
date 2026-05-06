import { Navigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import getLandingRoute from '../utils/getLandingRoute'

// Used by "/" and "*" routes to send the user to the right place
// based on their permissions, instead of a hardcoded /admin/overview.
export default function LandingRedirect() {
  const { isAuthenticated, isLoading, permissions } = useAuth()

  if (isLoading) {
    return <div className="admin-content"><p>Loading...</p></div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Navigate to={getLandingRoute(permissions)} replace />
}
