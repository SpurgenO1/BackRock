import { useState } from 'react'
import { Link } from 'react-router-dom'
import { theme, formatRupee, transition } from '../styles/storeUI.js'
import { getAvailabilityInfo } from '../utils/availability.js'
import { useCart } from '../context/CartContext.jsx'
import { fk, sf } from '../theme/storefront.js'

export default function ProductCard({ product }) {
  const [hover, setHover] = useState(false)
  const { addToCart } = useCart()
  const info = getAvailabilityInfo(product.type)

  const cardBase = {
    ...theme.card,
    borderRadius: '12px',
    transform: hover ? 'translateY(-4px)' : 'translateY(0)',
    boxShadow: hover ? sf.shadowCardHover : sf.shadowCard,
    transition: `transform ${transition}, box-shadow ${transition}`,
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    minHeight: 0,
  }

  const badgeStyle = {
    display: 'inline-block',
    alignSelf: 'flex-start',
    fontSize: '0.7rem',
    fontWeight: 600,
    padding: '4px 8px',
    borderRadius: '6px',
    color: info.color,
    background: info.background,
    marginBottom: '10px',
    border: `1px solid ${info.border}`,
  }

  const thumbStyle = {
    height: '160px',
    borderRadius: '10px',
    background: sf.imageBg,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '14px',
    color: sf.textMuted,
    border: `1px solid ${fk.border}`,
    position: 'relative',
    overflow: 'hidden',
  }

  const initial = product.name?.trim()?.charAt(0)?.toUpperCase() || '?'
  const rawImg = product.image
  const imgUrl =
    typeof rawImg === 'string' &&
    rawImg.trim() &&
    (rawImg.startsWith('http') || rawImg.startsWith('/'))
      ? rawImg.trim()
      : null

  return (
    <article
      style={cardBase}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Link
        to={`/product/${product.id}`}
        style={{ textDecoration: 'none', color: 'inherit' }}
      >
        <div style={thumbStyle} aria-hidden>
          {imgUrl ? (
            <img
              src={imgUrl}
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <>
              <span style={{ fontSize: '0.65rem', fontWeight: 600, marginBottom: '6px' }}>Preview</span>
              <span
                style={{
                  fontSize: '2rem',
                  fontWeight: 800,
                  letterSpacing: '-0.04em',
                  color: fk.text,
                }}
              >
                {initial}
              </span>
            </>
          )}
        </div>
        <h2
          style={{
            margin: '0 0 8px',
            fontSize: '1rem',
            fontWeight: 700,
            color: fk.text,
            lineHeight: 1.35,
          }}
        >
          {product.name}
        </h2>
      </Link>
      <p
        style={{
          margin: '0 0 10px',
          fontSize: '1.1rem',
          fontWeight: 800,
          color: fk.text,
          letterSpacing: '-0.02em',
        }}
      >
        {formatRupee(product.price)}
      </p>
      <span style={badgeStyle}>{info.label}</span>
      <div style={{ marginTop: 'auto', paddingTop: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <button
          type="button"
          onClick={() => addToCart(product)}
          style={{
            ...theme.buttonPrimary,
            width: '100%',
            borderRadius: '10px',
            minHeight: '44px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = fk.orangeHover
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = fk.orange
          }}
        >
          Add to cart
        </button>
        <Link
          to={`/product/${product.id}`}
          style={{
            ...theme.buttonSecondary,
            width: '100%',
            borderRadius: '10px',
            textAlign: 'center',
            textDecoration: 'none',
            minHeight: '42px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = sf.hoverGray
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = sf.white
          }}
        >
          View details
        </Link>
      </div>
    </article>
  )
}
