import client from './client'

export const listNotifications = (page = 1, limit = 20) =>
  client.get('/notifications', { params: { page, limit } })

export const markNotificationRead = (id) =>
  client.put(`/notifications/${id}/read`)

export const markAllNotificationsRead = () =>
  client.put('/notifications/read-all')
