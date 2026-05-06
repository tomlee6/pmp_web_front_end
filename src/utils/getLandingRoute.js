// Decides where a user should land after login (and where to bounce
// them when they hit a route they don't have permission for).
//
// Order of preference:
//   1. If they have admin access AND only ONE dashboard, go straight to it.
//   2. If they have admin access with multiple dashboards, go to Overview.
//   3. If they only have settings access, go to Settings.
//   4. Otherwise, no access.
export default function getLandingRoute(permissions = {}) {
  const hasAdmin = !!permissions.web_admin_access
  const hasSettings = !!permissions.web_settings_access

  if (hasAdmin) {
    const dashboards = []
    if (permissions.can_view_hr_dashboard) dashboards.push('/admin/hr')
    if (permissions.can_view_nrm_dashboard) dashboards.push('/admin/nrm')
    if (permissions.can_view_mnt_dashboard) dashboards.push('/admin/mnt')

    if (dashboards.length === 1) return dashboards[0]
    if (dashboards.length === 0 && hasSettings) return '/settings'
    return '/admin/overview'
  }

  if (hasSettings) return '/settings'

  return '/no-access'
}
