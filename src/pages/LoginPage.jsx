import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import getLandingRoute from '../utils/getLandingRoute'
import { getLoginErrorMessage } from '../api/errorMessage'
import amphenolLogo from '../assets/amphenol-logo.png'
import '../styles/login.css'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) {
      setError('Email and password are required')
      return
    }
    setError('')
    setLoading(true)
    try {
      const user = await login(email, password)
      const landing = getLandingRoute(user.permissions || {})
      if (landing === '/no-access') {
        setError('No web access for this account')
      } else {
        navigate(landing)
      }
    } catch (err) {
      setError(getLoginErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-wrapper">
        <div className="login-brand">
          <img src={amphenolLogo} alt="Amphenol" className="login-brand-logo" />
        </div>
        <p className="login-subtitle">Plant Management Platform</p>

        <div className="login-card">
          <h2 className="login-card-title">Sign in to your account</h2>
          <p className="login-card-subtitle">Enter your credentials to continue</p>
          <form onSubmit={handleSubmit}>
            {error && <div className="login-error">{error}</div>}
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="you@amphenol.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
