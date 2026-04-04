import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import StorePageShell from '../../components/StorePageShell.jsx'
import { createReview, listReviews } from '../../api/engagementApi.js'
import { extractList } from '../../api/normalize.js'
import { isApiConfigured } from '../../api/config.js'
import { sf } from '../../theme/storefront.js'
import { retail } from '../../theme/storePageChrome.js'

const field = {
  width: '100%',
  padding: '12px 14px',
  marginBottom: '12px',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
  borderRadius: '10px',
  border: `1px solid ${sf.border}`,
  fontSize: '0.9375rem',
}

export default function Reviews() {
  const qc = useQueryClient()
  const [productId, setProductId] = useState('')
  const [rating, setRating] = useState('5')
  const [body, setBody] = useState('')

  const q = useQuery({
    queryKey: ['reviews', 'mine'],
    queryFn: () => listReviews(),
    enabled: isApiConfigured(),
  })

  const mut = useMutation({
    mutationFn: () => {
      const text = body.trim()
      if (!text) throw new Error('Review comment is required.')
      return createReview({
        product: Number(productId) || productId,
        rating: Number(rating) || 5,
        body: text,
      })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews'] })
      setBody('')
    },
  })

  if (!isApiConfigured()) {
    return (
      <StorePageShell title="Reviews" tagline="API required for reviews." maxWidth="narrow">
        <p style={{ color: sf.textMuted, margin: '0 0 12px' }}>Set VITE_API_BASE_URL for reviews.</p>
        <Link to="/products" style={{ fontWeight: 700, color: retail.orange }}>
          ← Shop
        </Link>
      </StorePageShell>
    )
  }

  const rows = extractList(q.data)

  return (
    <StorePageShell
      title="Reviews"
      tagline="Share feedback on products you've purchased."
      maxWidth="narrow"
      breadcrumb={[{ to: '/', label: 'Home' }, { label: 'Reviews' }]}
    >
      <section
        style={{
          border: `1px solid ${sf.border}`,
          padding: '20px',
          marginBottom: '28px',
          background: sf.pageBg,
          borderRadius: '12px',
        }}
      >
        <h2 style={{ fontSize: '1.05rem', marginTop: 0, marginBottom: '16px', fontWeight: 800 }}>Write a review</h2>
        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px', color: sf.textMuted }}>
          Product id
        </label>
        <input value={productId} onChange={(e) => setProductId(e.target.value)} style={field} />
        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px', color: sf.textMuted }}>
          Rating
        </label>
        <select value={rating} onChange={(e) => setRating(e.target.value)} style={field}>
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={String(r)}>
              {r} stars
            </option>
          ))}
        </select>
        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px', color: sf.textMuted }}>
          Comment
        </label>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} style={field} />
        {mut.isError ? (
          <p style={{ color: '#B91C1C', fontSize: '0.85rem' }}>Could not submit. Check product id and auth.</p>
        ) : null}
        <button
          type="button"
          onClick={() => mut.mutate()}
          disabled={!productId.trim() || mut.isPending}
          style={{
            padding: '12px 22px',
            background: retail.btnGradient,
            color: '#fff',
            border: 'none',
            fontWeight: 700,
            cursor: mut.isPending ? 'wait' : 'pointer',
            fontFamily: 'inherit',
            borderRadius: '10px',
            boxShadow: '0 4px 14px rgba(230, 81, 0, 0.25)',
          }}
        >
          Submit
        </button>
      </section>

      <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Your reviews</h2>
      {q.isLoading ? <p style={{ color: sf.textMuted }}>Loading…</p> : null}
      {rows.length === 0 && !q.isLoading ? (
        <p style={{ color: sf.textMuted }}>No reviews returned.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {rows.map((r) => (
            <li
              key={String(r.id ?? r.pk)}
              style={{
                padding: '14px 0',
                borderBottom: `1px solid ${sf.border}`,
                fontSize: '0.9rem',
              }}
            >
              <strong style={{ color: retail.orange }}>{String(r.rating ?? '—')}</strong> —{' '}
              {String(r.body ?? r.comment ?? '')}
            </li>
          ))}
        </ul>
      )}
    </StorePageShell>
  )
}
