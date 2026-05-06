import { useState, useCallback, useEffect } from 'react'
import { Plus } from 'lucide-react'
import Header from '../../components/layout/Header'
import DataTable from '../../components/common/DataTable'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Toast from '../../components/common/Toast'
import { listUsers, createUser } from '../../api/users'

const ACCENT = '#1565C0'

const formatDate = (v) => {
  if (!v) return '—'
  const d = new Date(v)
  return isNaN(d) ? v : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

const initialForm = { user_type: 'HR_ADMIN', email: '', password: '', full_name: '' }

const USER_TYPE_GROUPS = [
  {
    label: 'Web Users',
    options: [
      { value: 'HR_ADMIN',  label: 'HR Admin' },
      { value: 'NRM_ADMIN', label: 'NRM Store Admin' },
    ],
  },
  {
    label: 'Mobile Users',
    options: [
      { value: 'GENERAL_MANAGER',     label: 'General Manager' },
      { value: 'HR_STAFF',            label: 'HR Staff' },
      { value: 'DEPT_HEAD',           label: 'Department Head' },
      { value: 'MNT_MANAGER',         label: 'Maintenance Manager' },
      { value: 'MNT_ENGINEER',        label: 'Maintenance Engineer' },
      { value: 'PRODUCTION_STAFF',    label: 'Production Staff' },
      { value: 'DATA_ENTRY_OPERATOR', label: 'Data Entry Operator' },
    ],
  },
]

const USER_TYPE_LABELS = Object.fromEntries(
  USER_TYPE_GROUPS.flatMap(g => g.options.map(o => [o.value, o.label]))
)

const getLoadErrorMessage = (err) => {
  if (!err) return 'Failed to load users.'
  if (!err.response) return 'Cannot reach the server. Check your connection.'
  const status = err.response.status
  if (status === 403) return "You don't have permission. Only SYS_ADMIN can manage users."
  if (status >= 500) return 'Server error. Please try again.'
  return err.response.data?.message || 'Failed to load users.'
}

const mapFormError = (message) => {
  const raw = message || 'Failed to create user'
  const m = raw.toLowerCase()
  if (m.includes('email')) return { email: raw }
  if (m.includes('password')) return { password: raw }
  if (m.includes('full name')) return { full_name: raw }
  return { general: raw }
}

const inputStyle = (hasError) => ({
  width: '100%',
  padding: '8px 12px',
  border: `1px solid ${hasError ? '#C62828' : '#E0E0E0'}`,
  borderRadius: 6,
  fontSize: 13,
})

const fieldErrorStyle = {
  fontSize: 11,
  color: '#C62828',
  marginTop: 4,
}

export default function UsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)

  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [submitting, setSubmitting] = useState(false)
  const [formErrors, setFormErrors] = useState({})

  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' })
  const showToast = (message, type = 'success') => setToast({ visible: true, message, type })

  const refresh = useCallback(() => {
    setLoading(true)
    setLoadError(null)
    return listUsers()
      .then(res => setUsers(res.data?.data ?? []))
      .catch(err => setLoadError(err))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const closeAdd = () => {
    setAdding(false)
    setForm(initialForm)
    setFormErrors({})
  }

  const handleSubmit = async () => {
    const email = form.email.trim().toLowerCase()
    const full_name = form.full_name.trim()
    const nextErrors = {}
    if (!full_name) nextErrors.full_name = 'Full name is required'
    if (!email) nextErrors.email = 'Email is required'
    if (!form.password) nextErrors.password = 'Password is required'
    else if (form.password.length < 6) nextErrors.password = 'Password must be at least 6 characters'
    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors)
      return
    }
    setFormErrors({})
    setSubmitting(true)
    try {
      const res = await createUser({ ...form, email, full_name })
      const created = res.data?.data
      if (created) {
        const optimistic = {
          id: created.id,
          email: created.email,
          full_name: created.full_name,
          user_type: created.user_type,
          is_active: true,
          last_login_at: null,
          created_at: new Date().toISOString(),
        }
        setUsers(prev => [optimistic, ...prev])
      }
      closeAdd()
      showToast('User created')
    } catch (err) {
      if (!err.response) {
        setFormErrors({ general: 'Cannot reach the server. Check your connection.' })
      } else if (err.response.status >= 500) {
        setFormErrors({ general: 'Server error. Please try again.' })
      } else {
        setFormErrors(mapFormError(err.response.data?.message))
      }
    } finally {
      setSubmitting(false)
    }
  }

  const columns = [
    { key: '_idx', label: '#', render: (_, row) => users.indexOf(row) + 1 },
    { key: 'full_name', label: 'Full Name' },
    { key: 'email', label: 'Email' },
    {
      key: 'user_type',
      label: 'Type',
      render: (v) => {
        const code = v === 'HR' ? 'HR_ADMIN' : v === 'NRM' ? 'NRM_ADMIN' : v
        const isWeb = code === 'HR_ADMIN' || code === 'NRM_ADMIN'
        return (
          <span
            style={{
              padding: '2px 10px',
              borderRadius: 12,
              fontSize: 11,
              fontWeight: 600,
              background: isWeb ? '#E3F2FD' : '#FFF3E0',
              color: isWeb ? '#1565C0' : '#E65100',
            }}
          >
            {USER_TYPE_LABELS[code] || code}
          </span>
        )
      },
    },
    {
      key: 'is_active',
      label: 'Status',
      render: (v) => (
        <span className={`admin-badge ${v ? 'approved' : 'cancelled'}`}>
          {v ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    { key: 'last_login_at', label: 'Last Login', render: (v) => formatDate(v) },
    { key: 'created_at', label: 'Created', render: (v) => formatDate(v) },
  ]

  return (
    <>
      <Header title="User Management" />
      <div className="admin-content">
        {loadError && (
          <div
            className="error-state"
            role="alert"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
          >
            <span>{getLoadErrorMessage(loadError)}</span>
            <button
              className="btn btn-outline"
              onClick={refresh}
              disabled={loading}
              style={{ padding: '4px 12px', fontSize: 12 }}
            >
              {loading ? 'Retrying…' : 'Retry'}
            </button>
          </div>
        )}

        <div className="settings-section">
          <div className="settings-section-header">
            <h3 style={{ color: ACCENT }}>Users</h3>
            <div className="settings-section-actions">
              <button
                className="btn btn-primary"
                style={{ background: ACCENT }}
                onClick={() => setAdding(true)}
              >
                <Plus size={14} /> Add User
              </button>
            </div>
          </div>

          {loading ? <LoadingSpinner /> : (
            <DataTable columns={columns} data={users} emptyMessage="No users yet." />
          )}
        </div>
      </div>

      {adding && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: 12, padding: '24px 28px', maxWidth: 460, width: '90%', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
            <h3 style={{ marginBottom: 16, fontSize: 16 }}>Add User</h3>

            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#757575', marginBottom: 6 }}>User Type</label>
              <select
                value={form.user_type}
                onChange={(e) => setForm({ ...form, user_type: e.target.value })}
                style={inputStyle(false)}
              >
                {USER_TYPE_GROUPS.map(group => (
                  <optgroup key={group.label} label={group.label}>
                    {group.options.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#757575', marginBottom: 4 }}>Full Name</label>
              <input
                type="text"
                value={form.full_name}
                onChange={(e) => {
                  setForm({ ...form, full_name: e.target.value })
                  if (formErrors.full_name) setFormErrors({ ...formErrors, full_name: undefined })
                }}
                style={inputStyle(!!formErrors.full_name)}
                aria-invalid={!!formErrors.full_name}
              />
              {formErrors.full_name && <div style={fieldErrorStyle} role="alert">{formErrors.full_name}</div>}
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#757575', marginBottom: 4 }}>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value })
                  if (formErrors.email) setFormErrors({ ...formErrors, email: undefined })
                }}
                style={inputStyle(!!formErrors.email)}
                aria-invalid={!!formErrors.email}
              />
              {formErrors.email && <div style={fieldErrorStyle} role="alert">{formErrors.email}</div>}
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#757575', marginBottom: 4 }}>Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => {
                  setForm({ ...form, password: e.target.value })
                  if (formErrors.password) setFormErrors({ ...formErrors, password: undefined })
                }}
                style={inputStyle(!!formErrors.password)}
                aria-invalid={!!formErrors.password}
              />
              {formErrors.password ? (
                <div style={fieldErrorStyle} role="alert">{formErrors.password}</div>
              ) : (
                <div style={{ fontSize: 11, color: '#9E9E9E', marginTop: 4 }}>
                  Minimum 6 characters. User will be asked to change this on first login.
                </div>
              )}
            </div>

            {formErrors.general && (
              <div style={{ fontSize: 12, color: '#C62828', marginBottom: 12 }} role="alert">
                {formErrors.general}
              </div>
            )}

            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn btn-outline" onClick={closeAdd} disabled={submitting}>Cancel</button>
              <button
                className="btn btn-primary"
                style={{ background: ACCENT, opacity: submitting ? 0.6 : 1 }}
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? 'Creating…' : 'Create User'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onClose={() => setToast({ ...toast, visible: false })}
      />
    </>
  )
}
