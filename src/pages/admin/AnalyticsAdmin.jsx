import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getDashboardSummary } from '../../api/adminApi.js'
import { isApiConfigured } from '../../api/config.js'
import AdminPageShell from '../../components/AdminPageShell.jsx'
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

  const sub = 'Raw dashboard summary payload — shape depends on your API.'

  if (!isApiConfigured()) {
    return (
      <AdminPageShell title="Analytics" subtitle={sub}>
        <p style={{ color: t.muted }}>Set VITE_API_BASE_URL and optional VITE_DEFAULT_STORE_ID.</p>
        <Link to="/admin" style={{ fontWeight: 700, color: t.accent }}>
          ← Dashboard
        </Link>
      </AdminPageShell>
    )
  }

  return (
    <AdminPageShell title="Analytics" subtitle={sub}>
      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontWeight: 600,
          marginBottom: '20px',
          flexWrap: 'wrap',
        }}
      >
        Store filter
        <input
          value={storeId}
          onChange={(e) => setStoreId(e.target.value)}
          placeholder="store id (optional)"
          style={{
            padding: '8px 10px',
            fontFamily: 'inherit',
            border: `1px solid ${t.border}`,
            borderRadius: t.radiusSm,
          }}
        />
      </label>
      {q.isLoading ? (
        <p style={{ color: t.muted }}>Loading…</p>
      ) : q.isError ? (
        <p style={{ color: '#B91C1C' }}>No analytics endpoint or access denied.</p>
      ) : (
        <pre
          style={{
            fontSize: '0.8rem',
            overflow: 'auto',
            padding: '16px',
            border: `1px solid ${t.border}`,
            background: t.pageBg,
            borderRadius: t.radiusSm,
            maxHeight: '70vh',
          }}
        >
          {JSON.stringify(q.data, null, 2)}
        </pre>
      )}
    </AdminPageShell>
  )
}
