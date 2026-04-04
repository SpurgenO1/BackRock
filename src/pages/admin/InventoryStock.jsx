import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { listStockItems } from '../../api/inventoryApi.js'
import { extractList } from '../../api/normalize.js'
import { isApiConfigured } from '../../api/config.js'
import AdminPageShell from '../../components/AdminPageShell.jsx'
import { adminTheme as t } from '../../styles/adminUI.js'

const sub = 'Low-stock thresholds and per-store quantities follow your API fields.'

export default function InventoryStock() {
  const q = useQuery({
    queryKey: ['stock-items'],
    queryFn: () => listStockItems({ page_size: 200 }),
    enabled: isApiConfigured(),
  })

  if (!isApiConfigured()) {
    return (
      <AdminPageShell title="Inventory" subtitle={sub}>
        <p style={{ color: t.muted }}>Set VITE_API_BASE_URL for stock.</p>
        <Link to="/admin" style={{ fontWeight: 700, color: t.accent }}>
          ← Dashboard
        </Link>
      </AdminPageShell>
    )
  }

  if (q.isLoading) {
    return (
      <AdminPageShell title="Stock items" subtitle={sub}>
        <p style={{ color: t.muted }}>Loading…</p>
      </AdminPageShell>
    )
  }

  if (q.isError) {
    return (
      <AdminPageShell title="Stock items" subtitle={sub}>
        <p style={{ color: '#B91C1C' }}>
          Could not load <code>stock-items/</code>. Confirm the endpoint exists.
        </p>
      </AdminPageShell>
    )
  }

  const rows = extractList(q.data)

  return (
    <AdminPageShell title="Stock items" subtitle={sub}>
      <div style={{ marginTop: '8px', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${t.accent}` }}>
              <th style={{ textAlign: 'left', padding: '10px 8px' }}>ID</th>
              <th style={{ textAlign: 'left', padding: '10px 8px' }}>Variant / SKU</th>
              <th style={{ textAlign: 'right', padding: '10px 8px' }}>Qty</th>
              <th style={{ textAlign: 'left', padding: '10px 8px' }}>Store</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const o = /** @type {Record<string, unknown>} */ (row)
              const id = o.id ?? o.pk
              const v =
                o.variant && typeof o.variant === 'object'
                  ? /** @type {Record<string, unknown>} */ (o.variant)
                  : null
              const label = String(v?.sku ?? v?.name ?? o.sku ?? id)
              const qty = o.quantity_on_hand ?? o.qty ?? o.quantity
              const store = o.store ?? o.store_id
              const low =
                o.low_stock_threshold != null && Number(qty) <= Number(o.low_stock_threshold)
              return (
                <tr
                  key={String(id)}
                  style={{
                    borderBottom: `1px solid ${t.border}`,
                    background: low ? '#FEF2F2' : undefined,
                  }}
                >
                  <td style={{ padding: '10px 8px' }}>{String(id)}</td>
                  <td style={{ padding: '10px 8px', fontWeight: 600 }}>{label}</td>
                  <td style={{ padding: '10px 8px', textAlign: 'right' }}>{String(qty ?? '—')}</td>
                  <td style={{ padding: '10px 8px', color: t.muted }}>
                    {store != null ? String(store) : '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </AdminPageShell>
  )
}
