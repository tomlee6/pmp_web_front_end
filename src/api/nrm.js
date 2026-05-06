import client from './client'

export const getNrmStats = () =>
  client.get('/nrm/dashboard/stats')

export const getNrmMonthlyTrend = () =>
  client.get('/nrm/dashboard/monthly-trend')

export const getNrmByCategory = () =>
  client.get('/nrm/dashboard/by-category')

export const getNrmByDepartment = () =>
  client.get('/nrm/dashboard/by-department')

export const getNrmMonthlyRequests = (month, year) =>
  client.get('/nrm/dashboard/monthly-requests', { params: { month, year } })

export const approveNrmL1 = (id, comments = '') =>
  client.put(`/nrm/requests/${id}/approve`, { comments })

export const rejectNrmRequest = (id, _level, comments = '') =>
  client.put(`/nrm/requests/${id}/reject`, { comments })

export const issueNrmRequest = (id, comments = '') =>
  client.put(`/nrm/requests/${id}/issue`, { comments })
