import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import StorePageShell from '../../components/StorePageShell.jsx'
import { listWishlist, removeWishlistItem } from '../../api/engagementApi.js'
import { extractList } from '../../api/normalize.js'
import { isApiConfigured } from '../../api/config.js'
import { sf } from '../../theme/storefront.js'
import { retail } from '../../theme/storePageChrome.js'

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
      <StorePageShell title="Wishlist" tagline="Connect the API to save items." maxWidth="narrow">
        <p style={{ color: sf.textMuted, margin: '0 0 12px' }}>Set VITE_API_BASE_URL to use wishlist.</p>
        <Link to="/products" style={{ fontWeight: 700, color: retail.orange }}>
          ← Shop
        </Link>
      </StorePageShell>
    )
  }

  if (q.isLoading) {
    return (
      <StorePageShell title="Wishlist" tagline="Loading…" maxWidth="narrow">
        <p style={{ color: sf.textMuted }}>Loading…</p>
      </StorePageShell>
    )
  }

  if (q.isError) {
    return (
      <StorePageShell title="Wishlist" tagline="Error" maxWidth="narrow">
        <p style={{ color: '#B91C1C' }}>Could not load wishlist.</p>
      </StorePageShell>
    )
  }

  const rows = extractList(q.data)

  return (
    <StorePageShell
      title="Wishlist"
      tagline={rows.length === 0 ? 'Save products you love from the shop.' : `${rows.length} saved item${rows.length === 1 ? '' : 's'}`}
      maxWidth="narrow"
      breadcrumb={[{ to: '/', label: 'Home' }, { label: 'Wishlist' }]}
    >
      {rows.length === 0 ? (
        <p style={{ color: sf.textMuted, margin: 0 }}>No saved items.</p>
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
                  padding: '16px 0',
                  borderBottom: `1px solid ${sf.border}`,
                }}
              >
                <Link to={href} style={{ fontWeight: 700, color: retail.orange, textDecoration: 'none' }}>
                  {String(label)}
                </Link>
                <button
                  type="button"
                  onClick={() => del.mutate(id)}
                  style={{
                    border: `1px solid ${sf.border}`,
                    background: sf.white,
                    padding: '8px 14px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontFamily: 'inherit',
                    fontSize: '0.8125rem',
                  }}
                >
                  Remove
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </StorePageShell>
  )
}
