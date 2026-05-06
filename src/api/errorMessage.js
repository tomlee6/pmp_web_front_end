// Status-aware error message helper used everywhere we surface API failures
// to the user. Mirrors the patterns already in RequestDetailDrawer and
// RowActions; centralised here so dashboards, settings pages, and login can
// share the same wording.

export const getLoadErrorMessage = (err, fallback = 'Failed to load.') => {
  if (!err) return fallback
  if (!err.response) return 'Cannot reach the server. Check your connection.'
  const status = err.response.status
  const apiMsg = err.response.data?.message
  if (status === 401) return 'Your session has expired. Please sign in again.'
  if (status === 403) return apiMsg || "You don't have permission to view this."
  if (status === 404) return apiMsg || 'Not found.'
  if (status >= 500) return 'Server error. Please try again.'
  return apiMsg || fallback
}

export const getActionErrorMessage = (err, fallback = 'Action failed.') => {
  if (!err) return fallback
  if (!err.response) return 'Cannot reach the server. Check your connection.'
  const status = err.response.status
  const apiMsg = err.response.data?.message
  if (status === 401) return 'Your session has expired. Please sign in again.'
  if (status === 403) return "You don't have permission to perform this action."
  if (status === 404) return apiMsg || 'Request not found or not in the right state.'
  if (status >= 500) return 'Server error. Please try again.'
  return apiMsg || fallback
}

export const getLoginErrorMessage = (err) => {
  if (!err) return 'Login failed.'
  if (!err.response) return 'Cannot reach the server. Check your connection.'
  const status = err.response.status
  const apiMsg = err.response.data?.message
  if (status === 401) return apiMsg || 'Invalid email or password.'
  if (status === 403) return apiMsg || 'No access for this account.'
  if (status >= 500) return 'Server error. Please try again.'
  return apiMsg || 'Login failed.'
}
