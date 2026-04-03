import { useQuery } from '@tanstack/react-query'
import { staffListPrintJobs } from '../../api/adminApi.js'
import { extractList } from '../../api/normalize.js'
import { isApiConfigured } from '../../api/config.js'
import { adminTheme as t } from '../../styles/adminUI.js'
import { Link } from 'react-router-dom'

export default function PodQueue() {
  const q = useQuery({
    queryKey: ['staff-print-jobs'],
    queryFn: () => staffListPrintJobs({ page_size: 100 }),
    enabled: isApiConfigured(),
  })

  if (!isApiConfigured()) {
    return (
      <div>
        <p style={{ color: t.muted }}>Set VITE_API_BASE_URL to load the POD queue.</p>
        <Link to="/admin" style={{ fontWeight: 700 }}>← Dashboard</Link>
      </div>
    )
  }

  if (q.isLoading) return <p>Loading…</p>
  if (q.isError) return <p style={{ color: '#B91C1C' }}>Could not load print jobs.</p>

  const rows = extractList(q.data)

  return (
    <div>
      <h1 className="br-display" style={{ fontSize: '1.65rem', marginTop: 0 }}>POD queue</h1>
      <p style={{ color: t.muted, maxWidth: '40rem' }}>
        Print-on-demand jobs from <code>staff-print-jobs/</code>. Columns follow the API response.
      </p>
      {rows.length === 0 ? (
        <p>No jobs in queue.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: '24px 0 0', padding: 0 }}>
          {rows.map((job) => {
            const o = /** @type {Record<string, unknown>} */ (job)
            const id = o.id ?? o.pk
            return (
              <li
                key={String(id)}
                style={{
                  border: `1px solid ${t.border}`,
                  padding: '14px 16px',
                  marginBottom: '10px',
                  background: t.surface,
                  fontSize: '0.9rem',
                }}
              >
                <strong>#{String(id)}</strong>
                {o.status != null ? (
                  <span style={{ marginLeft: '12px', color: t.muted }}>
                    {String(o.status)}
                  </span>
                ) : null}
                {o.order != null || o.order_id != null ? (
                  <div style={{ marginTop: '6px', color: t.muted }}>
                    Order:{' '}
                    <Link
                      to={`/admin/orders/${String(o.order ?? o.order_id)}`}
                      style={{ fontWeight: 700, color: t.accent }}
                    >
                      open #{String(o.order ?? o.order_id)}
                    </Link>
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
