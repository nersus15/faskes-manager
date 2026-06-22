import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getConsents, deleteConsent } from '../api/consent'
import { useAppSelector } from '../hooks'
import type { Consent, SearchParams } from '../types'
import { useState, useMemo } from 'react'

export default function ConsentList() {
  const queryClient = useQueryClient()
  const { organization, env } = useAppSelector(state => state.auth)
  const defaultSearchParams = useMemo(() => ({
    organizationId: organization?.id,
    env: env
  }), [organization, env])
  
  const [searchParams, setSearchParams] = useState<SearchParams>(defaultSearchParams)
  const [showSearch, setShowSearch] = useState(false)

  const { data: consents, isLoading, refetch } = useQuery({
    queryKey: ['consents', searchParams],
    queryFn: () => getConsents(searchParams)
  })

  const deleteMutation = useMutation({
    mutationFn: deleteConsent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['consents'] })
  })

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this consent?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    refetch()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'status-active'
      case 'draft': return 'status-draft'
      case 'proposed': return 'status-proposed'
      case 'rejected': return 'status-rejected'
      case 'inactive': return 'status-inactive'
      default: return 'status-error'
    }
  }

  const getProvisionColor = (type: string) => {
    switch (type) {
      case 'permit': return 'status-active'
      case 'deny': return 'status-rejected'
      default: return ''
    }
  }

  // Calculate statistics from current consents list
  const stats = useMemo(() => {
    const totalConsents = consents?.length || 0
    const optIn = consents?.filter((c: Consent) => c.provision?.type === 'permit').length || 0
    const optOut = consents?.filter((c: Consent) => c.provision?.type === 'deny').length || 0
    const active = consents?.filter((c: Consent) => c.status === 'active').length || 0
    return { totalConsents, optIn, optOut, active }
  }, [consents])

  return (
    <>
      <div className="page-header">
        <div className="header-content">
          <h1>Consent Management</h1>
          <p className="subtitle">Manage patient consent records</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-outline-secondary" onClick={() => setShowSearch(!showSearch)}>
            <span>🔍</span> {showSearch ? 'Hide Search' : 'Search'}
          </button>
          <Link to="/consent/new" className="btn btn-primary">
            <span>+</span> New Consent
          </Link>
        </div>
      </div>

      {/* Stats Summary Widgets */}
      <div className="stats-grid">
        <div className="stat-widget glass-card">
          <div className="stat-icon-wrapper">📋</div>
          <div className="stat-info">
            <span className="stat-label">Total Consents</span>
            <span className="stat-value">{isLoading ? '...' : stats.totalConsents}</span>
          </div>
        </div>
        <div className="stat-widget glass-card success">
          <div className="stat-icon-wrapper">✅</div>
          <div className="stat-info">
            <span className="stat-label">Opt-In (Permit)</span>
            <span className="stat-value">{isLoading ? '...' : stats.optIn}</span>
          </div>
        </div>
        <div className="stat-widget glass-card secondary">
          <div className="stat-icon-wrapper">🚫</div>
          <div className="stat-info">
            <span className="stat-label">Opt-Out (Deny)</span>
            <span className="stat-value">{isLoading ? '...' : stats.optOut}</span>
          </div>
        </div>
        <div className="stat-widget glass-card">
          <div className="stat-icon-wrapper">⚡</div>
          <div className="stat-info">
            <span className="stat-label">Active Status</span>
            <span className="stat-value">{isLoading ? '...' : stats.active}</span>
          </div>
        </div>
      </div>

      {showSearch && (
        <div className="search-form-wrapper glass-card">
          <form className="search-form" onSubmit={handleSearch}>
            <div className="form-grid">
              <div className="form-field">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Patient ID"
                  value={searchParams.patientId || ''}
                  onChange={(e) => setSearchParams({...searchParams, patientId: e.target.value || undefined})}
                />
              </div>
              <div className="form-field">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Organization ID"
                  value={searchParams.organizationId || ''}
                  onChange={(e) => setSearchParams({...searchParams, organizationId: e.target.value || undefined})}
                />
              </div>
              <div className="form-field">
                <select
                  className="form-select"
                  value={searchParams.env || ''}
                  onChange={(e) => setSearchParams({...searchParams, env: e.target.value || undefined})}
                >
                  <option value="">All Env</option>
                  <option value="dev">Development</option>
                  <option value="prod">Production</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">Search</button>
                <button type="button" className="btn btn-outline-secondary" onClick={() => { setSearchParams(defaultSearchParams); refetch(); }}>Reset</button>
              </div>
            </div>
          </form>
        </div>
      )}

      {isLoading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
        </div>
      ) : (
        <div className="table-card">
          <div className="table-container">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Status</th>
                  <th>Patient</th>
                  <th>Organization</th>
                  <th>Provision Type</th>
                  <th>Period</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {consents?.map((consent: Consent) => (
                  <tr key={consent.id}>
                    <td><span className="cell-id">{consent.id}</span></td>
                    <td>
                      <span className={`status-badge ${getStatusColor(consent.status || '')}`}>
                        {consent.status || '-'}
                      </span>
                    </td>
                    <td>{consent.patient?.reference?.replace('Patient/', '') || '-'}</td>
                    <td>{consent.organization?.[0]?.reference?.replace('Organization/', '') || '-'}</td>
                    <td>
                      <span className={`status-badge ${getProvisionColor(consent.provision?.type || '')}`}>
                        {consent.provision?.type || '-'}
                      </span>
                    </td>
                    <td className="period-cell">
                      {consent.provision?.period?.start ? new Date(consent.provision.period.start).toLocaleDateString() : '-'} - {consent.provision?.period?.end ? new Date(consent.provision.period.end).toLocaleDateString() : '-'}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <Link to={`/consent/${consent.id}`} className="btn-icon btn-edit" title="Edit">✏️</Link>
                        <button onClick={() => handleDelete(consent.id!)} className="btn-icon btn-delete" title="Delete">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {consents?.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '32px', color: 'var(--color-text-muted)' }}>
                      No consent records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  )
}