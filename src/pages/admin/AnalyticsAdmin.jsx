import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getDashboardSummary } from '../../api/adminApi.js'
import { isApiConfigured } from '../../api/config.js'
import { adminTheme as t } from '../../styles/adminUI.js'

export default function AnalyticsAdmin() {
  const [storeId, setStoreId] = useState('')

  const q = useQuery({
    queryKey: ['dashboard-summary', storeId],
    queryFn: () =>
      getDashboardSummary(
        storeId ? { store: storeId, store_id: storeId } : {},
      ),
    enabled: isApiConfigured(),
  })

  if (!isApiConfigured()) {
    return (
      <div>
        <p style={{ color: t.muted }}>Set VITE_API_BASE_URL and optional VITE_DEFAULT_STORE_ID.</p>
        <Link to="/admin" style={{ fontWeight: 700 }}>← Dashboard</Link>
      </div>
    )
  }

  return (
    <div>
      <h1 className="br-display" style={{ fontSize: '1.65rem', marginTop: 0 }}>Analytics</h1>
      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 600, marginBottom: '20px' }}>
        Store filter
        <input
          value={storeId}
          onChange={(e) => setStoreId(e.target.value)}
          placeholder="store id (optional)"
          style={{ padding: '8px 10px', fontFamily: 'inherit', border: `1px solid ${t.border}` }}
        />
      </label>
      {q.isLoading ? <p>Loading…</p> : q.isError ? (
        <p style={{ color: '#B91C1C' }}>No analytics endpoint or access denied.</p>
      ) : (
        <pre
          style={{
            fontSize: '0.8rem',
            overflow: 'auto',
            padding: '16px',
            border: `1px solid ${t.border}`,
            background: t.surface,
            maxHeight: '70vh',
          }}
        >
          {JSON.stringify(q.data, null, 2)}
        </pre>
      )}
    </div>
  )
}
