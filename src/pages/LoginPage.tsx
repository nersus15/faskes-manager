import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { login } from '../store'
import type { AppDispatch } from '../store'

export default function LoginPage() {
  const navigate = useNavigate()
  const dispatch = useDispatch<AppDispatch>()
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    if (credentials.email) {
      const orgId = credentials.email.includes('prod') ? 'org-prod-001' : 'org-dev-001'
      const orgName = credentials.email.includes('prod') ? 'Production Organization' : 'Development Organization'
      const env = credentials.email.includes('prod') ? 'prod' : 'dev'
      
      dispatch(login({
        user: {
          id: 'user-' + Date.now(),
          name: credentials.email.split('@')[0],
          email: credentials.email
        },
        organization: {
          id: orgId,
          name: orgName
        },
        env: env
      }))
      
      navigate('/')
    }
    
    setLoading(false)
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">🏥</div>
          <h2>FASKES Consent Manager</h2>
          <p className="login-subtitle">Sign in to manage your consents</p>
        </div>
        <div className="login-body">
          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                value={credentials.email}
                onChange={(e) => setCredentials({...credentials, email: e.target.value})}
                placeholder="user@organization.com"
                required
              />
            </div>
            <div className="form-field mt-4">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                value={credentials.password}
                onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                required
              />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary w-100 mt-4">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}