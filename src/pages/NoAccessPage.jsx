import { ShieldAlert } from 'lucide-react'
import useAuth from '../hooks/useAuth'

export default function NoAccessPage() {
  const { user, logout } = useAuth()

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#F5F5F5',
      padding: '24px',
    }}>
      <div style={{
        background: '#fff',
        padding: '40px',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        maxWidth: '480px',
        textAlign: 'center',
      }}>
        <ShieldAlert size={48} color="#E65100" />
        <h2 style={{ marginTop: '16px' }}>No Web Access</h2>
        <p style={{ color: '#666', marginBottom: '24px' }}>
          {user?.full_name ? `Hi ${user.full_name}, your` : 'Your'} account
          does not have permission to use the web platform. Please contact
          your System Administrator if you believe this is a mistake.
        </p>
        <button
          onClick={() => { logout(); window.location.href = '/login' }}
          style={{
            padding: '10px 20px',
            background: '#1565C0',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Back to Login
        </button>
      </div>
    </div>
  )
}
