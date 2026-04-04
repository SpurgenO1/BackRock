import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { staffListOrders } from '../../api/adminApi.js'
import { extractList } from '../../api/normalize.js'
import { isApiConfigured } from '../../api/config.js'
import AdminPageShell from '../../components/AdminPageShell.jsx'
import { adminTheme as t } from '../../styles/adminUI.js'
import { formatRupee } from '../../styles/storeUI.js'

const shellSubtitle = 'Operations queue from staff-orders/. Open a row for lines, fulfillment updates, and links to POD / vendor work.'

export default function StaffOrders() {
  const q = useQuery({
    queryKey: ['staff-orders'],
    queryFn: () => staffListOrders({ page_size: 100 }),
    enabled: isApiConfigured(),
  })

  if (!isApiConfigured()) {
    return (
      <AdminPageShell title="Orders" subtitle={shellSubtitle}>
        <p style={{ color: t.muted }}>Set VITE_API_BASE_URL to load staff orders.</p>
        <Link to="/admin" style={{ fontWeight: 700, color: t.accent }}>
          ← Dashboard
        </Link>
      </AdminPageShell>
    )
  }

  if (q.isLoading) {
    return (
      <AdminPageShell title="Staff orders" subtitle={shellSubtitle}>
        <p style={{ color: t.muted }}>Loading…</p>
      </AdminPageShell>
    )
  }

  if (q.isError) {
    return (
      <AdminPageShell title="Staff orders" subtitle={shellSubtitle}>
        <p style={{ color: '#B91C1C' }}>
          Could not load staff orders. Confirm you are staff and <code>GET /staff-orders/</code> exists.
        </p>
      </AdminPageShell>
    )
  }

  const rows = extractList(q.data)

  return (
    <AdminPageShell title="Staff orders" subtitle={shellSubtitle}>
      {rows.length === 0 ? (
        <p>No orders returned.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0 }}>
          {rows.map((row) => {
            const o = /** @type {Record<string, unknown>} */ (row)
            const id = o.id ?? o.pk
            const ref = o.order_number ?? o.number ?? o.reference ?? id
            const total = o.total ?? o.grand_total
            return (
              <li
                key={String(id)}
                style={{
                  border: `1px solid ${t.border}`,
                  padding: '14px 16px',
                  marginBottom: '10px',
                  background: t.pageBg,
                  borderRadius: t.radiusSm,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                }}
              >
                <div>
                  <Link
                    to={`/admin/orders/${id}`}
                    style={{ fontWeight: 800, color: t.accent, textDecoration: 'none' }}
                  >
                    Order {String(ref)}
                  </Link>
                  {o.status != null ? (
                    <span style={{ marginLeft: '12px', fontSize: '0.85rem', color: t.muted }}>
                      {String(o.status)}
                    </span>
                  ) : null}
                </div>
                {total != null ? (
                  <span style={{ fontWeight: 700 }}>{formatRupee(Number(total))}</span>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </AdminPageShell>
  )
}
