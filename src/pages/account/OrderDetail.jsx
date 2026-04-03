import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getOrder } from '../../api/ordersApi.js'
import { isApiConfigured } from '../../api/config.js'
import { sf } from '../../theme/storefront.js'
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
      <div style={{ padding: '40px 20px' }}>
        <Link to="/account/orders">← Orders</Link>
        <p style={{ color: sf.textMuted }}>API not configured.</p>
      </div>
    )
  }

  if (q.isLoading) {
    return <div style={{ padding: '40px 20px' }}>Loading…</div>
  }

  if (q.isError || !q.data) {
    return (
      <div style={{ padding: '40px 20px', color: '#B91C1C' }}>
        Order not found.
        <div style={{ marginTop: '16px' }}>
          <Link to="/account/orders">← Back</Link>
        </div>
      </div>
    )
  }

  const o = q.data
  const lines = o.lines ?? o.order_lines ?? o.items ?? []

  return (
    <div style={{ padding: '24px 20px 48px', maxWidth: '720px', margin: '0 auto' }}>
      <Link to="/account/orders" style={{ fontWeight: 700, color: sf.textMuted }}>
        ← Your orders
      </Link>
      <h1 className="br-display" style={{ fontSize: '1.65rem', marginTop: '16px' }}>
        Order {String(o.order_number ?? o.number ?? o.id)}
      </h1>
      {o.status ? (
        <p style={{ color: sf.textMuted, fontWeight: 600 }}>Status: {String(o.status)}</p>
      ) : null}

      <ul style={{ listStyle: 'none', margin: '24px 0 0', padding: 0 }}>
        {Array.isArray(lines) && lines.map((line, i) => (
          <li
            key={line.id ?? i}
            style={{
              border: `1px solid ${sf.border}`,
              padding: '14px 16px',
              marginBottom: '10px',
              background: sf.white,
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
        <p style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: '20px' }}>
          Total {formatRupee(Number(o.total ?? o.grand_total ?? 0))}
        </p>
      ) : null}
    </div>
  )
}
