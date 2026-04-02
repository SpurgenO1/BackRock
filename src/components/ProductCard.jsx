import { useState } from 'react'
import { Link } from 'react-router-dom'
import { theme, formatRupee, cardShadow, transition } from '../styles/storeUI.js'
import { getAvailabilityInfo } from '../utils/availability.js'
import { colors } from '../theme/colors.js'

export default function ProductCard({ product }) {
  const [hover, setHover] = useState(false)
  const info = getAvailabilityInfo(product.type)

  const cardBase = {
    ...theme.card,
    borderRadius: '2px',
    transform: hover ? 'translateY(-2px)' : 'translateY(0)',
    boxShadow: hover ? '0 12px 32px rgba(0,0,0,0.08)' : cardShadow,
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
    fontWeight: 700,
    padding: '6px 10px',
    borderRadius: '2px',
    color: info.color,
    background: info.background,
    marginBottom: '12px',
    border: `1px solid ${colors.borderGray}`,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
  }

  const thumbStyle = {
    height: '140px',
    borderRadius: '2px',
    background: colors.surface,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '14px',
    color: colors.textSecondary,
    border: `1px solid ${colors.borderGray}`,
    position: 'relative',
  }

  const initial = product.name?.trim()?.charAt(0)?.toUpperCase() || '?'

  return (
    <article
      style={cardBase}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div style={thumbStyle} aria-hidden>
        <span style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.15em', marginBottom: '8px' }}>
          No Image
        </span>
        <span style={{ fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.06em', color: colors.textPrimary }}>
          {initial}
        </span>
      </div>
      <h2
        style={{
          margin: '0 0 8px',
          fontSize: '1rem',
          fontWeight: 700,
          color: colors.textPrimary,
          lineHeight: 1.35,
        }}
      >
        {product.name}
      </h2>
      <p
        style={{
          margin: '0 0 12px',
          fontSize: '1.15rem',
          fontWeight: 800,
          color: colors.textPrimary,
          letterSpacing: '-0.02em',
        }}
      >
        {formatRupee(product.price)}
      </p>
      <span style={badgeStyle}>{info.label}</span>
      <div style={{ marginTop: 'auto', paddingTop: '4px' }}>
        <Link
          to={`/product/${product.id}`}
          style={{
            ...theme.buttonPrimary,
            width: '100%',
            borderRadius: '2px',
          }}
        >
          View
        </Link>
      </div>
    </article>
  )
}
