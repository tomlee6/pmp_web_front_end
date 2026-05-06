import client from './client'

export const getHrStats = () =>
  client.get('/hr/dashboard/stats')

export const getHrMonthlyTrend = () =>
  client.get('/hr/dashboard/monthly-trend')

export const getHrMonthlyRequests = (month, year) =>
  client.get('/hr/dashboard/monthly-requests', { params: { month, year } })

export const approveHrL1 = (id, comments = '') =>
  client.put(`/hr/requests/${id}/approve`, { comments })

export const approveHrL2 = (id, comments = '') =>
  client.put(`/hr/requests/${id}/approve`, { comments })

export const rejectHrRequest = (id, _level, comments = '') =>
  client.put(`/hr/requests/${id}/reject`, { comments })
