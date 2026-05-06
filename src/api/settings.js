import client from './client'

/**
 * Factory for master-data CRUD endpoints.
 * Backend mounts each resource at /settings/<resource>.
 * Bulk upload endpoint: POST /settings/<resource>/bulk-upload with field 'csv'.
 */
export function createSettingsApi(resource) {
  const base = `/settings/${resource}`
  return {
    list:   ()        => client.get(base),
    create: (data)    => client.post(base, data),
    update: (id, data) => client.put(`${base}/${id}`, data),
    remove: (id)      => client.delete(`${base}/${id}`),
    bulk:   (file) => {
      const fd = new FormData()
      fd.append('csv', file)
      return client.post(`${base}/bulk-upload`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    },
  }
}
