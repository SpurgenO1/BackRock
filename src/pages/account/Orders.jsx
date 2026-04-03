import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { listOrders } from '../../api/ordersApi.js'
import { extractList } from '../../api/normalize.js'
import { isApiConfigured } from '../../api/config.js'
import { fk, sf } from '../../theme/storefront.js'
import { formatRupee } from '../../styles/storeUI.js'

export default function Orders() {
  const q = useQuery({
    queryKey: ['orders'],
    queryFn: () => listOrders(),
    enabled: isApiConfigured(),
  })

  if (!isApiConfigured()) {
    return (
      <div style={{ padding: '40px 20px', maxWidth: '720px', margin: '0 auto' }}>
        <p style={{ color: sf.textMuted }}>Set VITE_API_BASE_URL to load orders from the API.</p>
        <Link to="/products" style={{ fontWeight: 700, color: fk.blue }}>← Shop</Link>
      </div>
    )
  }

  if (q.isLoading) {
    return (
      <div style={{ padding: '40px 20px', textAlign: 'center', color: sf.textMuted }}>
        Loading orders…
      </div>
    )
  }

  if (q.isError) {
    return (
      <div style={{ padding: '40px 20px', color: '#B91C1C' }}>
        Could not load orders.
      </div>
    )
  }

  const rows = extractList(q.data)

  return (
    <div style={{ padding: '24px 20px 48px', maxWidth: '800px', margin: '0 auto' }}>
      <h1 className="br-display" style={{ fontSize: '1.75rem', marginTop: 0 }}>Your orders</h1>
      {rows.length === 0 ? (
        <p style={{ color: sf.textMuted }}>No orders yet.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {rows.map((o) => {
            const id = o.id ?? o.pk
            const ref = o.order_number ?? o.number ?? o.reference ?? id
            const total = o.total ?? o.grand_total ?? o.amount
            return (
              <li
                key={String(id)}
                style={{
                  border: `1px solid ${sf.border}`,
                  padding: '16px 18px',
                  marginBottom: '12px',
                  background: sf.white,
                }}
              >
                <Link
                  to={`/account/orders/${id}`}
                  style={{ fontWeight: 800, color: fk.blue, textDecoration: 'none' }}
                >
                  Order {String(ref)}
                </Link>
                {total != null ? (
                  <span style={{ marginLeft: '12px', color: sf.textMuted, fontWeight: 600 }}>
                    {formatRupee(Number(total))}
                  </span>
                ) : null}
                {o.status ? (
                  <span style={{ display: 'block', marginTop: '8px', fontSize: '0.85rem', color: sf.textMuted }}>
                    Status: {String(o.status)}
                  </span>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
