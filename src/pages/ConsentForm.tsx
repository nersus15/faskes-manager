import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import { createConsent, updateConsent, getConsents, getProvisions } from '../api/consent'
import { useAppSelector } from '../hooks'
import type { Consent, Provision } from '../types'
import { useState, useMemo, useRef, useEffect } from 'react'

export default function ConsentForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEdit = !!id
  const { organization, env } = useAppSelector(state => state.auth)

  const { data: existingConsents } = useQuery({
    queryKey: ['consents'],
    queryFn: () => getConsents(),
    enabled: isEdit
  })

  const { data: provisions } = useQuery({
    queryKey: ['provisions'],
    queryFn: getProvisions
  })

  const [formData, setFormData] = useState<Consent>({
    organization: [{ reference: `Organization/${organization?.id}` }],
    env: env ?? 'dev',
    status: undefined,
    patient: undefined,
    provision: undefined
  })

  const [showProvisionModal, setShowProvisionModal] = useState(false)
  const [patientError, setPatientError] = useState<string | null>(null)
  const initializedRef = useRef(false)

  const initialConsent = useMemo(() => {
    if (!isEdit || !existingConsents) return null
    return existingConsents.find((c: Consent) => c.id === id)
  }, [isEdit, existingConsents, id])

  useEffect(() => {
    if (initialConsent && !initializedRef.current) {
      setFormData(initialConsent)
      initializedRef.current = true
    }
  }, [initialConsent])

  const mutation = useMutation({
    mutationFn: isEdit ? updateConsent : createConsent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consents'] })
      navigate('/')
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (patientError) {
      alert('Please fix validation errors before submitting.')
      return
    }
    mutation.mutate(formData)
  }

  const selectProvision = (provision: Provision) => {
    setFormData({...formData, provision})
    setShowProvisionModal(false)
  }

  const handlePatientChange = (value: string) => {
    const rawVal = value.trim()
    const hasNonDigits = /\D/.test(rawVal)

    if (rawVal === '') {
      setPatientError(null)
    } else if (hasNonDigits) {
      setPatientError('IHS Patient Number must contain only digits.')
    } else if (rawVal.length !== 10) {
      setPatientError('IHS Patient Number must be exactly 10 digits.')
    } else {
      setPatientError(null)
    }

    setFormData({...formData, patient: { reference: rawVal ? `Patient/${rawVal}` : undefined }})
  }

  return (
    <>
      <div className="page-header">
        <div className="header-content">
          <h1>{isEdit ? 'Edit Consent Record' : 'Create Consent Record'}</h1>
          <p className="subtitle">Configure FHIR privacy consent parameters for SATUSEHAT</p>
        </div>
      </div>

      {/* Session Context Info — read-only, from auth credentials */}
      <div className="glass-card" style={{ padding: '16px 32px', marginBottom: '16px', display: 'flex', gap: '32px', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '18px' }}>🏥</span>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Custodian Organization</div>
            <div style={{ fontWeight: 700, color: 'var(--color-text-primary)', fontSize: '14px' }}>
              {organization?.name || 'Unknown'}
              <span style={{ marginLeft: '8px', fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 400 }}>
                (ID: {organization?.id ?? '-'})
              </span>
            </div>
          </div>
        </div>
        <div style={{ width: '1px', height: '32px', background: 'var(--color-border)' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '18px' }}>{env === 'prod' ? '🚀' : '🔧'}</span>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Environment</div>
            <div style={{ fontWeight: 700, color: env === 'prod' ? 'var(--color-success)' : 'var(--color-warning)', fontSize: '14px', textTransform: 'capitalize' }}>
              {env === 'prod' ? 'Production' : 'Development'}
            </div>
          </div>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <small style={{ color: 'var(--color-text-muted)', fontSize: '11px' }}>
            ℹ️ Organization &amp; environment are set from your login session and cannot be changed here.
          </small>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '32px', marginBottom: '32px' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-grid-modern">
            <div className="form-field">
              <label className="form-label">Status *</label>
              <select
                className="form-select"
                value={formData.status || ''}
                onChange={(e) => setFormData({...formData, status: e.target.value as Consent['status'] || undefined})}
                required
              >
                <option value="">Select Status</option>
                <option value="draft">Draft</option>
                <option value="proposed">Proposed</option>
                <option value="active">Active</option>
                <option value="rejected">Rejected</option>
                <option value="inactive">Inactive</option>
                <option value="entered-in-error">Entered in Error</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Patient IHS ID *</label>
              <input
                type="text"
                className="form-input"
                value={formData.patient?.reference?.replace('Patient/', '') || ''}
                onChange={(e) => handlePatientChange(e.target.value)}
                placeholder="e.g. 1000000001"
                required
              />
              <small className="form-hint">Must be 10-digit number representing SATUSEHAT Patient IHS number</small>
              {patientError && (
                <span className="validation-error">{patientError}</span>
              )}
            </div>

            <div className="form-field grid-col-2">
              <label className="form-label">Associated Access Provision *</label>
              <div style={{ display: 'flex', gap: '12px' }}>
                <input
                  type="text"
                  className="form-input"
                  value={formData.provision?.id || ''}
                  placeholder="No provision rule selected"
                  readOnly
                  required
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowProvisionModal(true)}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  Select Rule
                </button>
              </div>
              {formData.provision?.id && (
                <div style={{ marginTop: '8px', padding: '12px 16px', background: 'rgba(13,148,136,0.05)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(13,148,136,0.1)' }}>
                  <small style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>
                    Type: <span style={{ color: formData.provision.type === 'permit' ? 'var(--color-success)' : 'var(--color-danger)' }}>{formData.provision.type?.toUpperCase()}</span> |{' '}
                    Period: {formData.provision.period?.start ? new Date(formData.provision.period.start).toLocaleDateString() : '-'} to {formData.provision.period?.end ? new Date(formData.provision.period.end).toLocaleDateString() : '-'}
                  </small>
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
            <button type="submit" disabled={mutation.isPending || !!patientError} className="btn btn-primary">
              {isEdit ? 'Update Consent' : 'Create Consent'}
            </button>
            <button type="button" onClick={() => navigate('/')} className="btn btn-outline-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>

      {/* Provision Selection Custom Glassmorphic Modal */}
      {showProvisionModal && (
        <div className="custom-modal-overlay" onClick={() => setShowProvisionModal(false)}>
          <div className="custom-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="custom-modal-header">
              <h5>Select Provision Rule</h5>
              <button type="button" className="custom-modal-close-btn" onClick={() => setShowProvisionModal(false)}>
                &times;
              </button>
            </div>
            <div className="custom-modal-body">
              <div className="table-container">
                <table className="modern-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Type</th>
                      <th>Period</th>
                      <th>Items count</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {provisions?.map((p: Provision) => (
                      <tr key={p.id}>
                        <td><span className="cell-id">{p.id}</span></td>
                        <td>
                          <span className={`status-badge ${p.type === 'permit' ? 'status-active' : p.type === 'deny' ? 'status-rejected' : 'status-inactive'}`}>
                            {p.type || '-'}
                          </span>
                        </td>
                        <td className="period-cell">
                          {p.period?.start ? new Date(p.period.start).toLocaleDateString() : '-'} - {p.period?.end ? new Date(p.period.end).toLocaleDateString() : '-'}
                        </td>
                        <td>{p.provisionItems?.length || 0}</td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => selectProvision(p)}
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                    {provisions?.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: 'var(--color-text-muted)' }}>
                          No provisions rules found. Please create one first.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="custom-modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={() => setShowProvisionModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}