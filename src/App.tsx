import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { useAppDispatch } from './hooks'
import { logout } from './store'
import type { RootState } from './store'
import './App.css'
import ConsentList from './pages/ConsentList'
import ConsentForm from './pages/ConsentForm'
import ProvisionList from './pages/ProvisionList'
import ProvisionForm from './pages/ProvisionForm'
import HealthInfo from './pages/HealthInfo'
import LoginPage from './pages/LoginPage'

const queryClient = new QueryClient()

function Navbar() {
  const location = useLocation()
  const dispatch = useAppDispatch()
  const { organization, env, user } = useSelector((state: RootState) => state.auth)
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    dispatch(logout())
    setMenuOpen(false)
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-icon">🏥</span>
          <span>FASKES Consent</span>
        </Link>
        
        <button 
          type="button"
          className={`navbar-toggle-btn ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`navbar-menu ${menuOpen ? 'menu-open' : ''}`}>
          <div className="navbar-nav">
            <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
              <span className="nav-icon">📋</span> Consents
            </Link>
            <Link to="/provisions" className={`nav-link ${location.pathname.startsWith('/provisions') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
              <span className="nav-icon">⚙️</span> Provisions
            </Link>
            
            <Link to="/health" className={`nav-link ${location.pathname === '/health' ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
              <span className="nav-icon">💓</span> Health
            </Link>
          </div>
          
          <div className="navbar-user">
            <span className="user-info">{user?.email}</span>
            <span className="env-badge">{env}</span>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </div>
    </nav>
  )
}

function App() {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth)

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        {!isAuthenticated ? (
          <LoginPage />
        ) : (
          <>
            <Navbar />
            <main className="main-content">
              <div className="content-container">
                <Routes>
                  <Route path="/" element={<ConsentList />} />
                  <Route path="/consent/new" element={<ConsentForm />} />
                  <Route path="/consent/:id" element={<ConsentForm />} />
                  <Route path="/provisions" element={<ProvisionList />} />
                  <Route path="/provisions/new" element={<ProvisionForm />} />
                  <Route path="/provisions/:id" element={<ProvisionForm />} />
                  <Route path="/health" element={<HealthInfo />} />
                </Routes>
              </div>
            </main>
          </>
        )}
      </Router>
    </QueryClientProvider>
  )
}

export default App