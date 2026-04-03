import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listWishlist, removeWishlistItem } from '../../api/engagementApi.js'
import { extractList } from '../../api/normalize.js'
import { isApiConfigured } from '../../api/config.js'
import { fk, sf } from '../../theme/storefront.js'

export default function Wishlist() {
  const qc = useQueryClient()
  const q = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => listWishlist(),
    enabled: isApiConfigured(),
  })

  const del = useMutation({
    mutationFn: (wid) => removeWishlistItem(wid),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['wishlist'] }),
  })

  if (!isApiConfigured()) {
    return (
      <div style={{ padding: '40px 20px' }}>
        <p style={{ color: sf.textMuted }}>Set VITE_API_BASE_URL to use wishlist.</p>
        <Link to="/products" style={{ fontWeight: 700 }}>← Shop</Link>
      </div>
    )
  }

  if (q.isLoading) return <div style={{ padding: '40px 20px' }}>Loading…</div>
  if (q.isError) return <div style={{ padding: '40px 20px', color: '#B91C1C' }}>Could not load wishlist.</div>

  const rows = extractList(q.data)

  return (
    <div style={{ padding: '24px 20px 48px', maxWidth: '640px', margin: '0 auto' }}>
      <h1 className="br-display" style={{ fontSize: '1.75rem', marginTop: 0 }}>Wishlist</h1>
      {rows.length === 0 ? (
        <p style={{ color: sf.textMuted }}>No saved items.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {rows.map((w) => {
            const id = w.id ?? w.pk
            const v = w.variant ?? w.product
            const label = v?.name ?? w.name ?? `Item ${id}`
            const pid = v?.product ?? v?.product_id ?? w.product_id
            const href = pid ? `/product/${pid}` : '/products'
            return (
              <li
                key={String(id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  padding: '14px 0',
                  borderBottom: `1px solid ${sf.border}`,
                }}
              >
                <Link to={href} style={{ fontWeight: 700, color: fk.blue, textDecoration: 'none' }}>
                  {String(label)}
                </Link>
                <button
                  type="button"
                  onClick={() => del.mutate(id)}
                  style={{
                    border: `1px solid ${sf.border}`,
                    background: sf.white,
                    padding: '8px 12px',
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontFamily: 'inherit',
                  }}
                >
                  Remove
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
