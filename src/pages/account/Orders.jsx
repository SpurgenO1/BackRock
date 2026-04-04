import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import StorePageShell from '../../components/StorePageShell.jsx'
import { listOrders } from '../../api/ordersApi.js'
import { extractList } from '../../api/normalize.js'
import { isApiConfigured } from '../../api/config.js'
import { sf } from '../../theme/storefront.js'
import { retail } from '../../theme/storePageChrome.js'
import { formatRupee } from '../../styles/storeUI.js'

export default function Orders() {
  const q = useQuery({
    queryKey: ['orders'],
    queryFn: () => listOrders(),
    enabled: isApiConfigured(),
  })

  if (!isApiConfigured()) {
    return (
      <StorePageShell title="Your orders" tagline="Sign in with API configured to load orders." maxWidth="narrow">
        <p style={{ color: sf.textMuted, margin: '0 0 12px' }}>
          Set VITE_API_BASE_URL to load orders from the API.
        </p>
        <Link to="/products" style={{ fontWeight: 700, color: retail.orange }}>
          ← Shop
        </Link>
      </StorePageShell>
    )
  }

  if (q.isLoading) {
    return (
      <StorePageShell title="Your orders" tagline="Loading…" maxWidth="narrow">
        <p style={{ textAlign: 'center', color: sf.textMuted }}>Loading orders…</p>
      </StorePageShell>
    )
  }

  if (q.isError) {
    return (
      <StorePageShell title="Your orders" tagline="Something went wrong." maxWidth="narrow">
        <p style={{ color: '#B91C1C' }}>Could not load orders.</p>
      </StorePageShell>
    )
  }

  const rows = extractList(q.data)

  return (
    <StorePageShell
      title="Your orders"
      tagline={rows.length === 0 ? 'No orders yet — start shopping to see them here.' : `${rows.length} order${rows.length === 1 ? '' : 's'}`}
      maxWidth="narrow"
      breadcrumb={[{ to: '/', label: 'Home' }, { label: 'Your orders' }]}
    >
      {rows.length === 0 ? null : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {rows.map((o) => {
            const id = o.id ?? o.pk
            const ref = o.order_number ?? o.number ?? o.reference ?? id
            const total = o.total ?? o.grand_total ?? o.amount
            return (
              <li
                key={String(id)}
                style={{
                  border: `1px solid ${sf.border}`,
                  padding: '18px 20px',
                  background: sf.white,
                  borderRadius: '12px',
                  boxShadow: sf.shadowCard,
                }}
              >
                <Link
                  to={`/account/orders/${id}`}
                  style={{ fontWeight: 800, color: retail.orange, textDecoration: 'none' }}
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
    </StorePageShell>
  )
}
