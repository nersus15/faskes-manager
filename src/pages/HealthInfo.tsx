import { useQuery } from '@tanstack/react-query'
import { getHealth, getInfo } from '../api/consent'

export default function HealthInfo() {
  const { data: health, isLoading: healthLoading } = useQuery({
    queryKey: ['health'],
    queryFn: getHealth
  })

  const { data: info, isLoading: infoLoading } = useQuery({
    queryKey: ['info'],
    queryFn: getInfo
  })

  return (
    <div className="container" style={{ maxWidth: '900px' }}>
      <div className="page-header">
        <div className="header-content">
          <h1>System Health & Info</h1>
          <p className="subtitle">Monitor SATUSEHAT FHIR integration services status</p>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '28px', marginBottom: '28px' }}>
        <h3 style={{ marginBottom: '20px', fontSize: '1.2rem', fontWeight: 800 }}>API Gateway Connection</h3>
        {healthLoading ? (
          <div className="loading-state" style={{ padding: '20px 0' }}>
            <div className="loading-spinner" style={{ width: '32px', height: '32px' }}></div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className={`status-badge ${health?.status === 'ok' ? 'status-active' : 'status-rejected'}`} style={{ fontSize: '0.9rem', padding: '8px 18px' }}>
              Status: {health?.status === 'ok' ? 'Connected (OK)' : 'Disconnected (Error)'}
            </span>
            <small style={{ color: 'var(--color-text-muted)' }}>Last pinged just now</small>
          </div>
        )}
      </div>

      <div className="glass-card" style={{ padding: '28px' }}>
        <h3 style={{ marginBottom: '20px', fontSize: '1.2rem', fontWeight: 800 }}>Metadata Environment Info</h3>
        {infoLoading ? (
          <div className="loading-state" style={{ padding: '20px 0' }}>
            <div className="loading-spinner" style={{ width: '32px', height: '32px' }}></div>
          </div>
        ) : (
          <pre style={{ 
            background: 'rgba(15, 23, 42, 0.03)', 
            padding: '20px', 
            borderRadius: 'var(--radius-sm)', 
            maxHeight: '400px', 
            overflow: 'auto',
            border: '1px solid var(--color-border)',
            fontFamily: 'monospace',
            fontSize: '0.85rem',
            lineHeight: 1.5,
            color: 'var(--color-text)'
          }}>
            {JSON.stringify(info, null, 2)}
          </pre>
        )}
      </div>
    </div>
  )
}