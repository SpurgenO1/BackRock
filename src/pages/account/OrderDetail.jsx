import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import StorePageShell from '../../components/StorePageShell.jsx'
import { getOrder } from '../../api/ordersApi.js'
import { isApiConfigured } from '../../api/config.js'
import { sf } from '../../theme/storefront.js'
import { retail } from '../../theme/storePageChrome.js'
import { formatRupee } from '../../styles/storeUI.js'

function LinePodVendor({ line }) {
  const pj = line.print_job ?? line.printJob
  const vc = line.vendor_case ?? line.vendorCase ?? line.vendor_line_case
  if (!pj && !vc) return null
  return (
    <div style={{ marginTop: '10px', fontSize: '0.8rem', color: sf.textMuted }}>
      {pj ? (
        <div>
          <strong style={{ color: sf.text }}>Production</strong>:{' '}
          {String(pj.status ?? pj.state ?? '—')}
        </div>
      ) : null}
      {vc ? (
        <div style={{ marginTop: '4px' }}>
          <strong style={{ color: sf.text }}>Vendor</strong>:{' '}
          {String(vc.status ?? vc.state ?? '—')}
        </div>
      ) : null}
    </div>
  )
}

export default function OrderDetail() {
  const { id } = useParams()

  const q = useQuery({
    queryKey: ['order', id],
    queryFn: () => getOrder(id),
    enabled: isApiConfigured() && Boolean(id),
  })

  if (!isApiConfigured()) {
    return (
      <StorePageShell title="Order detail" tagline="API not configured." maxWidth="narrow">
        <Link to="/account/orders" style={{ fontWeight: 700, color: retail.orange }}>
          ← Your orders
        </Link>
      </StorePageShell>
    )
  }

  if (q.isLoading) {
    return (
      <StorePageShell title="Order detail" tagline="Loading…" maxWidth="narrow">
        <p style={{ color: sf.textMuted }}>Loading…</p>
      </StorePageShell>
    )
  }

  if (q.isError || !q.data) {
    return (
      <StorePageShell title="Order not found" tagline="We couldn't load this order." maxWidth="narrow">
        <p style={{ color: '#B91C1C' }}>Order not found.</p>
        <div style={{ marginTop: '16px' }}>
          <Link to="/account/orders" style={{ fontWeight: 700, color: retail.orange }}>
            ← Back to orders
          </Link>
        </div>
      </StorePageShell>
    )
  }

  const o = q.data
  const lines = o.lines ?? o.order_lines ?? o.items ?? []
  const ref = String(o.order_number ?? o.number ?? o.id)

  return (
    <StorePageShell
      title={`Order ${ref}`}
      tagline={o.status ? `Status: ${String(o.status)}` : 'Line items and totals'}
      maxWidth="narrow"
      breadcrumb={[
        { to: '/', label: 'Home' },
        { to: '/account/orders', label: 'Your orders' },
        { label: ref },
      ]}
    >
      <p style={{ margin: '0 0 20px' }}>
        <Link to="/account/orders" style={{ fontWeight: 700, color: retail.orange, textDecoration: 'none' }}>
          ← Your orders
        </Link>
      </p>

      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {Array.isArray(lines) &&
          lines.map((line, i) => (
            <li
              key={line.id ?? i}
              style={{
                border: `1px solid ${sf.border}`,
                padding: '16px 18px',
                marginBottom: '12px',
                background: sf.white,
                borderRadius: '12px',
                boxShadow: sf.shadowCard,
              }}
            >
              <div style={{ fontWeight: 700 }}>{String(line.title ?? line.name ?? `Line ${i + 1}`)}</div>
              <div style={{ fontSize: '0.9rem', color: sf.textMuted, marginTop: '6px' }}>
                Qty {line.quantity ?? 1}
                {line.unit_price != null || line.price != null ? (
                  <>
                    {' · '}
                    {formatRupee(Number(line.unit_price ?? line.price ?? 0))}
                  </>
                ) : null}
              </div>
              <LinePodVendor line={line} />
            </li>
          ))}
      </ul>

      {o.total != null || o.grand_total != null ? (
        <p style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: '24px', color: sf.text }}>
          Total {formatRupee(Number(o.total ?? o.grand_total ?? 0))}
        </p>
      ) : null}
    </StorePageShell>
  )
}
