import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import { createProvision, updateProvision, getProvisions } from '../api/consent'
import type { Provision, ProvisionItem, ConsentProvisionType, FHIRPeriod } from '../types'
import { useState, useMemo, useEffect } from 'react'

export default function ProvisionForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEdit = !!id

  const { data: existingProvisions } = useQuery({
    queryKey: ['provisions'],
    queryFn: getProvisions,
    enabled: isEdit
  })

  const initialProvision = useMemo(() => {
    if (!isEdit || !existingProvisions) return null
    return existingProvisions.find((p: Provision) => p.id === id)
  }, [isEdit, existingProvisions, id])

  const [formData, setFormData] = useState<Provision>({
    type: undefined,
    period: undefined,
    purpose: undefined,
    class: undefined,
    dataPeriod: undefined,
    provisionItems: []
  })

  const [items, setItems] = useState<ProvisionItem[]>([
    { type: 'code', code: '', system: '', display: '' }
  ])

  // Sync state if editing existing provision
  useEffect(() => {
    if (initialProvision) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData(initialProvision)
      if (initialProvision.provisionItems && initialProvision.provisionItems.length > 0) {
        setItems(initialProvision.provisionItems)
      }
    }
  }, [initialProvision])

  const mutation = useMutation({
    mutationFn: isEdit ? updateProvision : createProvision,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provisions'] })
      navigate('/provisions')
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const submitData = { ...formData, provisionItems: items }
    mutation.mutate(submitData)
  }

  const addItem = () => {
    setItems([...items, { type: 'code', code: '', system: '', display: '' }])
  }

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const updateItem = (index: number, field: keyof ProvisionItem, value: string) => {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], [field]: value }
    setItems(newItems)
  }

  const updatePeriod = (field: 'start' | 'end', value: string) => {
    setFormData({
      ...formData,
      period: {
        ...formData.period,
        [field]: value || undefined
      } as FHIRPeriod
    })
  }

  const updateDataPeriod = (field: 'start' | 'end', value: string) => {
    setFormData({
      ...formData,
      dataPeriod: {
        ...formData.dataPeriod,
        [field]: value || undefined
      } as FHIRPeriod
    })
  }

  return (
    <div className="container">
      <div className="page-header">
        <div className="header-content">
          <h1>{isEdit ? 'Edit Provision Rule' : 'Create Provision Rule'}</h1>
          <p className="subtitle">Configure FHIR rule sets for patient record access controls</p>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '32px', marginBottom: '32px' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-grid-modern">
            <div className="form-field">
              <label className="form-label">Parent Rule ID</label>
              <input
                type="text"
                className="form-input"
                value={formData.parentId || ''}
                onChange={(e) => setFormData({...formData, parentId: e.target.value || undefined})}
                placeholder="e.g. prov-001 (optional)"
              />
            </div>

            <div className="form-field">
              <label className="form-label">Provision Type *</label>
              <select
                className="form-select"
                value={formData.type || ''}
                onChange={(e) => setFormData({...formData, type: e.target.value as ConsentProvisionType || undefined})}
                required
              >
                <option value="">Select Type</option>
                <option value="deny">Deny (Opt Out / Block Access)</option>
                <option value="permit">Permit (Opt In / Grant Access)</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Consent Validity Start</label>
              <input
                type="datetime-local"
                className="form-input"
                value={formData.period?.start || ''}
                onChange={(e) => updatePeriod('start', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Consent Validity End</label>
              <input
                type="datetime-local"
                className="form-input"
                value={formData.period?.end || ''}
                onChange={(e) => updatePeriod('end', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Patient Record Data Period Start</label>
              <input
                type="datetime-local"
                className="form-input"
                value={formData.dataPeriod?.start || ''}
                onChange={(e) => updateDataPeriod('start', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Patient Record Data Period End</label>
              <input
                type="datetime-local"
                className="form-input"
                value={formData.dataPeriod?.end || ''}
                onChange={(e) => updateDataPeriod('end', e.target.value)}
              />
            </div>

            <div className="form-field grid-col-2">
              <label className="form-label" style={{ marginBottom: '8px', display: 'block' }}>Rules & Constraints Items</label>
              <div className="nested-items-card">
                {items.map((item, index) => (
                  <div key={index} className="nested-item-row">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', alignItems: 'end' }}>
                      <div className="form-field">
                        <label className="form-label" style={{ fontSize: '0.8rem' }}>Constraint Type</label>
                        <select
                          className="form-select"
                          value={item.type}
                          onChange={(e) => updateItem(index, 'type', e.target.value)}
                        >
                          <option value="actor_rule">Actor Rule</option>
                          <option value="action">Action</option>
                          <option value="security_label">Security Label</option>
                          <option value="purpose">Purpose</option>
                          <option value="class">Class</option>
                          <option value="code">Code</option>
                        </select>
                      </div>

                      <div className="form-field">
                        <label className="form-label" style={{ fontSize: '0.8rem' }}>System Identifier</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. http://loinc.org"
                          value={item.system || ''}
                          onChange={(e) => updateItem(index, 'system', e.target.value)}
                        />
                      </div>

                      <div className="form-field">
                        <label className="form-label" style={{ fontSize: '0.8rem' }}>Code</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. 57016-8"
                          value={item.code || ''}
                          onChange={(e) => updateItem(index, 'code', e.target.value)}
                        />
                      </div>

                      <div className="form-field">
                        <label className="form-label" style={{ fontSize: '0.8rem' }}>Display Value</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. Privacy policy"
                          value={item.display || ''}
                          onChange={(e) => updateItem(index, 'display', e.target.value)}
                        />
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', height: '100%', alignItems: 'center' }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => removeItem(index)}
                          disabled={items.length === 1}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                
                <button
                  type="button"
                  onClick={addItem}
                  className="btn btn-sm btn-outline-primary"
                  style={{ marginTop: '8px' }}
                >
                  + Add Constraint Item
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
            <button type="submit" disabled={mutation.isPending} className="btn btn-primary">
              {isEdit ? 'Update Rule' : 'Create Rule'}
            </button>
            <button type="button" onClick={() => navigate('/provisions')} className="btn btn-outline-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}