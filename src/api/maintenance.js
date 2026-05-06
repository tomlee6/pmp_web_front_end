import client from './client'

export const getMntStats = () =>
  client.get('/maintenance/dashboard/stats')

export const getMntMonthlyTrend = () =>
  client.get('/maintenance/dashboard/monthly-trend')

export const getMntByLine = () =>
  client.get('/maintenance/dashboard/by-line')

export const getMntByProblem = () =>
  client.get('/maintenance/dashboard/by-problem')

export const getMntMonthlyBreakdowns = (month, year) =>
  client.get('/maintenance/dashboard/monthly-breakdowns', { params: { month, year } })
