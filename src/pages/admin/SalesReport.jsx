import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getSalesByDay } from '../../api/adminApi.js'
import { extractList } from '../../api/normalize.js'
import { getDefaultStoreId, isApiConfigured } from '../../api/config.js'
import { adminTheme as t } from '../../styles/adminUI.js'
import { formatRupee } from '../../styles/storeUI.js'

export default function SalesReport() {
  const [storeId, setStoreId] = useState(() => {
    const s = getDefaultStoreId()
    return s != null ? String(s) : ''
  })

  const q = useQuery({
    queryKey: ['sales-by-day', storeId],
    queryFn: () =>
      getSalesByDay(
        storeId.trim()
          ? { store: storeId.trim(), store_id: storeId.trim() }
          : {},
      ),
    enabled: isApiConfigured(),
  })

  if (!isApiConfigured()) {
    return (
      <div>
        <p style={{ color: t.muted }}>Configure the API for sales reporting.</p>
        <Link to="/admin" style={{ fontWeight: 700 }}>← Dashboard</Link>
      </div>
    )
  }

  const rows = q.data ? extractList(q.data) : []
  const isObjectPayload =
    q.data &&
    typeof q.data === 'object' &&
    !Array.isArray(q.data) &&
    rows.length === 0

  return (
    <div>
      <h1 className="br-display" style={{ fontSize: '1.65rem', marginTop: 0 }}>Sales by day</h1>
      <p style={{ color: t.muted }}>
        <code>GET /reports/sales-by-day/</code> — shape varies; table below uses list or raw JSON.
      </p>
      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '16px', fontWeight: 600 }}>
        Store
        <input
          value={storeId}
          onChange={(e) => setStoreId(e.target.value)}
          placeholder="optional store id"
          style={{ padding: '8px 10px', fontFamily: 'inherit', border: `1px solid ${t.border}` }}
        />
      </label>

      {q.isLoading ? <p style={{ marginTop: '20px' }}>Loading…</p> : null}
      {q.isError ? (
        <p style={{ color: '#B91C1C', marginTop: '20px' }}>Endpoint missing or forbidden.</p>
      ) : null}

      {q.isSuccess && rows.length > 0 ? (
        <table
          style={{
            width: '100%',
            marginTop: '24px',
            borderCollapse: 'collapse',
            fontSize: '0.88rem',
          }}
        >
          <thead>
            <tr style={{ borderBottom: `2px solid ${t.accent}` }}>
              <th style={{ textAlign: 'left', padding: '8px' }}>Day</th>
              <th style={{ textAlign: 'right', padding: '8px' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const o = /** @type {Record<string, unknown>} */ (row)
              const day = o.date ?? o.day ?? o.period ?? i
              const amt = o.total ?? o.revenue ?? o.amount ?? o.sales
              return (
                <tr key={String(day)} style={{ borderBottom: `1px solid ${t.border}` }}>
                  <td style={{ padding: '8px' }}>{String(day)}</td>
                  <td style={{ padding: '8px', textAlign: 'right', fontWeight: 700 }}>
                    {amt != null && Number.isFinite(Number(amt))
                      ? formatRupee(Number(amt))
                      : String(amt ?? '—')}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      ) : null}

      {q.isSuccess && isObjectPayload ? (
        <pre
          style={{
            marginTop: '24px',
            padding: '16px',
            border: `1px solid ${t.border}`,
            background: t.surface,
            fontSize: '0.8rem',
            overflow: 'auto',
            maxHeight: '60vh',
          }}
        >
          {JSON.stringify(q.data, null, 2)}
        </pre>
      ) : null}
    </div>
  )
}
