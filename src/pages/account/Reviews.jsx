import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createReview, listReviews } from '../../api/engagementApi.js'
import { extractList } from '../../api/normalize.js'
import { isApiConfigured } from '../../api/config.js'
import { fk, sf } from '../../theme/storefront.js'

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
    mutationFn: () =>
      createReview({
        product: Number(productId) || productId,
        rating: Number(rating) || 5,
        body: body.trim() || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews'] })
      setBody('')
    },
  })

  if (!isApiConfigured()) {
    return (
      <div style={{ padding: '40px 20px' }}>
        <p style={{ color: sf.textMuted }}>Set VITE_API_BASE_URL for reviews.</p>
        <Link to="/products">← Shop</Link>
      </div>
    )
  }

  const rows = extractList(q.data)

  return (
    <div style={{ padding: '24px 20px 48px', maxWidth: '640px', margin: '0 auto' }}>
      <h1 className="br-display" style={{ fontSize: '1.75rem', marginTop: 0 }}>Reviews</h1>

      <section
        style={{
          border: `1px solid ${sf.border}`,
          padding: '18px',
          marginBottom: '28px',
          background: sf.white,
        }}
      >
        <h2 style={{ fontSize: '1rem', marginTop: 0 }}>Write a review</h2>
        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
          Product id
        </label>
        <input
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          style={{ width: '100%', padding: '10px', marginBottom: '12px', boxSizing: 'border-box', fontFamily: 'inherit' }}
        />
        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
          Rating
        </label>
        <select
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          style={{ width: '100%', padding: '10px', marginBottom: '12px', fontFamily: 'inherit' }}
        >
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={String(r)}>{r} stars</option>
          ))}
        </select>
        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
          Comment
        </label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={4}
          style={{ width: '100%', padding: '10px', marginBottom: '12px', boxSizing: 'border-box', fontFamily: 'inherit' }}
        />
        {mut.isError ? (
          <p style={{ color: '#B91C1C', fontSize: '0.85rem' }}>Could not submit. Check product id and auth.</p>
        ) : null}
        <button
          type="button"
          onClick={() => mut.mutate()}
          disabled={!productId.trim() || mut.isPending}
          style={{
            padding: '12px 20px',
            background: fk.orange,
            color: fk.white,
            border: 'none',
            fontWeight: 700,
            cursor: mut.isPending ? 'wait' : 'pointer',
            fontFamily: 'inherit',
          }}
        >
          Submit
        </button>
      </section>

      <h2 style={{ fontSize: '1rem' }}>Recent (API list)</h2>
      {q.isLoading ? <p>Loading…</p> : null}
      {rows.length === 0 && !q.isLoading ? (
        <p style={{ color: sf.textMuted }}>No reviews returned.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {rows.map((r) => (
            <li
              key={String(r.id ?? r.pk)}
              style={{
                padding: '12px 0',
                borderBottom: `1px solid ${sf.border}`,
                fontSize: '0.9rem',
              }}
            >
              <strong>{String(r.rating ?? '—')}</strong> — {String(r.body ?? r.comment ?? '')}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
