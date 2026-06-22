import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getProvisions, deleteProvision } from '../api/consent'
import type { Provision } from '../types'

export default function ProvisionList() {
  const queryClient = useQueryClient()

  const { data: provisions, isLoading } = useQuery({
    queryKey: ['provisions'],
    queryFn: getProvisions
  })

  const deleteMutation = useMutation({
    mutationFn: deleteProvision,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['provisions'] })
  })

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this provision?')) {
      deleteMutation.mutate(id)
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div className="header-content">
          <h1>Provision Management</h1>
          <p className="subtitle">Manage FHIR privacy and consent provision rules</p>
        </div>
        <div className="header-actions">
          <Link to="/provisions/new" className="btn btn-primary">
            <span>+</span> New Provision
          </Link>
        </div>
      </div>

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
                  <th>Parent ID</th>
                  <th>Type</th>
                  <th>Period</th>
                  <th>Data Period</th>
                  <th>Items Count</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {provisions?.map((provision: Provision) => (
                  <tr key={provision.id}>
                    <td><span className="cell-id">{provision.id}</span></td>
                    <td>{provision.parentId || '-'}</td>
                    <td>
                      <span className={`status-badge ${provision.type === 'permit' ? 'status-active' : provision.type === 'deny' ? 'status-rejected' : 'status-inactive'}`}>
                        {provision.type || '-'}
                      </span>
                    </td>
                    <td className="period-cell">
                      {provision.period?.start ? new Date(provision.period.start).toLocaleDateString() : '-'} - {provision.period?.end ? new Date(provision.period.end).toLocaleDateString() : '-'}
                    </td>
                    <td className="period-cell">
                      {provision.dataPeriod?.start ? new Date(provision.dataPeriod.start).toLocaleDateString() : '-'} - {provision.dataPeriod?.end ? new Date(provision.dataPeriod.end).toLocaleDateString() : '-'}
                    </td>
                    <td style={{ fontWeight: 600 }}>{provision.provisionItems?.length || 0}</td>
                    <td>
                      <div className="action-buttons">
                        <Link to={`/provisions/${provision.id}`} className="btn-icon btn-edit" title="Edit">✏️</Link>
                        <button onClick={() => handleDelete(provision.id!)} className="btn-icon btn-delete" title="Delete">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {provisions?.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '32px', color: 'var(--color-text-muted)' }}>
                      No provision records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}