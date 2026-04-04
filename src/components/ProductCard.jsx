import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { theme, formatRupee, transition } from '../styles/storeUI.js'
import { getAvailabilityInfo } from '../utils/availability.js'
import { useCart } from '../context/CartContext.jsx'
import { fk, sf } from '../theme/storefront.js'

/** Lot Mobiles–style primary CTA (warm orange) */
const RETAIL_DEAL = '#e65100'
const RETAIL_DEAL_HOVER = '#ef6c00'
const RETAIL_MRP = '#757575'
/** Discount ribbon — green % tag common on Indian retail PLPs */
const RETAIL_PCT_OFF_BG = '#2e7d32'

/** @param {number} seed */
function fallbackSwatchColors(seed) {
  const palette = ['#2c4a3e', '#5c6b7a', '#8b6914', '#4a3728', '#1a3a52', '#6b4c6b']
  const out = []
  for (let i = 0; i < 3; i++) {
    out.push(palette[(seed + i * 7) % palette.length])
  }
  return out
}

function discountPercent(price, compare) {
  if (compare == null || compare <= price || price <= 0) return null
  return Math.max(1, Math.min(99, Math.round((1 - price / compare) * 100)))
}

/**
 * @param {{ product: Record<string, unknown> & { id?: unknown, slug?: string, name?: string, price?: number, compareAtPrice?: number|null, type?: string, image?: unknown, isNew?: boolean, swatches?: string[], categorySlug?: string|null }, variant?: 'default' | 'collection' | 'retail' }}
 */
export default function ProductCard({ product, variant = 'default' }) {
  const [hover, setHover] = useState(false)
  const { addToCart } = useCart()
  const info = getAvailabilityInfo(product.type)
  const collection = variant === 'collection'
  const retail = variant === 'retail'

  const swatchColors = useMemo(() => {
    if (product.swatches && product.swatches.length > 0) {
      return product.swatches.slice(0, 6).map((label, i) => ({
        label,
        color: fallbackSwatchColors(Number(product.id) + i)[0],
      }))
    }
    return fallbackSwatchColors(Number(product.id) || 0).map((color, i) => ({
      label: `Option ${i + 1}`,
      color,
    }))
  }, [product.id, product.swatches])

  const productPath = `/product/${product.id}`

  let cardBase
  if (retail) {
    cardBase = {
      background: sf.white,
      border: `1px solid ${sf.border}`,
      borderRadius: '12px',
      transform: hover ? 'translateY(-2px)' : 'translateY(0)',
      boxShadow: hover ? sf.shadowCardHover : sf.shadowCard,
      transition: `transform ${transition}, box-shadow ${transition}`,
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      minWidth: 0,
      height: '100%',
      minHeight: 'min-content',
      overflow: 'hidden',
    }
  } else if (collection) {
    cardBase = {
      background: sf.white,
      borderRadius: '16px',
      transform: hover ? 'translateY(-3px)' : 'translateY(0)',
      boxShadow: hover
        ? '0 8px 32px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)'
        : '0 1px 3px rgba(0,0,0,0.06)',
      transition: `transform ${transition}, box-shadow ${transition}`,
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      minHeight: 0,
      overflow: 'hidden',
    }
  } else {
    cardBase = {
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

  const newBadge = {
    position: 'absolute',
    top: '12px',
    left: '12px',
    zIndex: 1,
    fontSize: '0.65rem',
    fontWeight: 700,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    padding: '6px 10px',
    borderRadius: '4px',
    background: '#111',
    color: '#fff',
  }

  let thumbStyle
  if (retail) {
    thumbStyle = {
      height: 168,
      minHeight: 168,
      flexShrink: 0,
      background: sf.imageBg,
      borderBottom: `1px solid ${sf.border}`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      color: sf.textMuted,
      position: 'relative',
      overflow: 'hidden',
    }
  } else if (collection) {
    thumbStyle = {
      aspectRatio: '1 / 1.08',
      borderRadius: '0',
      background: '#f3f2f0',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      color: sf.textMuted,
      position: 'relative',
      overflow: 'hidden',
    }
  } else {
    thumbStyle = {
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
  }

  const initial = product.name?.trim()?.charAt(0)?.toUpperCase() || '?'
  const rawImg = product.image
  const imgUrl =
    typeof rawImg === 'string' &&
    rawImg.trim() &&
    (rawImg.startsWith('http') || rawImg.startsWith('/'))
      ? rawImg.trim()
      : null

  const compare = product.compareAtPrice
  const offPct = discountPercent(product.price, compare)

  const bodyPad = collection
    ? { padding: '16px 18px 20px' }
    : retail
      ? { padding: '12px 14px 14px' }
      : {}

  const titleClampRetail = retail
    ? {
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
        minHeight: '2.75em',
      }
    : {}

  return (
    <article
      style={cardBase}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Link to={productPath} style={{ textDecoration: 'none', color: 'inherit' }}>
        <div style={thumbStyle} aria-hidden>
          {collection && product.isNew ? <span style={newBadge}>New</span> : null}
          {retail && offPct != null ? (
            <span
              style={{
                position: 'absolute',
                top: '8px',
                left: '8px',
                zIndex: 1,
                background: RETAIL_PCT_OFF_BG,
                color: '#fff',
                fontSize: '0.65rem',
                fontWeight: 800,
                padding: '4px 7px',
                borderRadius: '2px',
                letterSpacing: '0.02em',
              }}
            >
              -{offPct}%
            </span>
          ) : null}
          {imgUrl ? (
            <img
              src={imgUrl}
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'contain', padding: retail ? '8px' : undefined }}
            />
          ) : (
            <>
              {!collection && !retail ? (
                <span style={{ fontSize: '0.65rem', fontWeight: 600, marginBottom: '6px' }}>Preview</span>
              ) : null}
              <span
                style={{
                  fontSize: collection ? '2.5rem' : retail ? '2rem' : '2rem',
                  fontWeight: 800,
                  letterSpacing: '-0.04em',
                  color: retail ? '#bdbdbd' : '#c4c2be',
                }}
              >
                {initial}
              </span>
            </>
          )}
        </div>
        <div style={bodyPad}>
          {retail ? (
            <p
              style={{
                margin: '0 0 6px',
                fontSize: '0.72rem',
                fontWeight: 600,
                color: info.color,
                letterSpacing: '0.01em',
              }}
            >
              {info.label}
            </p>
          ) : null}
          <h2
            style={{
              margin: retail ? '0 0 8px' : collection ? '0 0 10px' : '0 0 8px',
              fontSize: retail ? '0.875rem' : collection ? '0.95rem' : '1rem',
              fontWeight: retail ? 700 : collection ? 600 : 700,
              color: retail ? '#212121' : '#1a1a1a',
              lineHeight: retail ? 1.35 : 1.4,
              letterSpacing: collection ? '-0.01em' : undefined,
              ...titleClampRetail,
            }}
          >
            {product.name}
          </h2>
        </div>
      </Link>
      <div
        style={{
          ...bodyPad,
          paddingTop: 0,
          marginTop: collection ? '-4px' : retail ? '-2px' : 0,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
        }}
      >
        <p
          style={{
            margin: retail ? '0 0 10px' : '0 0 12px',
            fontSize: retail ? '0.95rem' : collection ? '1rem' : '1.1rem',
            fontWeight: 800,
            color: '#212121',
            letterSpacing: retail ? 'normal' : '-0.02em',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'baseline',
            gap: '6px',
            lineHeight: 1.45,
          }}
        >
          {retail && compare != null && compare > product.price ? (
            <span
              style={{
                fontSize: '0.7rem',
                fontWeight: 700,
                color: RETAIL_MRP,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              Special Price
            </span>
          ) : null}
          <span>{formatRupee(product.price)}</span>
          {retail && offPct != null && compare != null && compare > product.price ? (
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: RETAIL_PCT_OFF_BG }}>
              {offPct}% off
            </span>
          ) : null}
          {compare != null && compare > product.price ? (
            <span
              style={{
                fontSize: retail ? '0.75rem' : '0.85rem',
                fontWeight: 500,
                color: RETAIL_MRP,
                textDecoration: 'line-through',
              }}
            >
              {formatRupee(compare)}
            </span>
          ) : null}
        </p>

        {collection ? (
          <ul
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              listStyle: 'none',
              margin: '0 0 16px',
              padding: 0,
            }}
            aria-label="Color options"
          >
            {swatchColors.map((s, i) => (
              <li key={`${s.label}-${i}`}>
                <span
                  title={s.label}
                  style={{
                    display: 'block',
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    background: s.color,
                    border: '2px solid #fff',
                    boxShadow: '0 0 0 1px rgba(0,0,0,0.12)',
                  }}
                />
              </li>
            ))}
          </ul>
        ) : retail ? null : (
          <span style={badgeStyle}>{info.label}</span>
        )}

        <div
          style={{
            marginTop: 'auto',
            paddingTop: retail ? '6px' : collection ? '4px' : '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: retail ? '8px' : '10px',
          }}
        >
          <Link
            to={productPath}
            style={{
              display: 'block',
              width: '100%',
              textAlign: 'center',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: retail ? '0.8rem' : '0.8rem',
              letterSpacing: retail ? '0.04em' : '0.06em',
              textTransform: 'uppercase',
              padding: retail ? '10px 12px' : collection ? '14px 16px' : '12px 16px',
              borderRadius: retail ? '3px' : collection ? '999px' : '10px',
              background: retail ? RETAIL_DEAL : collection ? '#111' : fk.orange,
              color: '#fff',
              border: collection ? 'none' : undefined,
              boxSizing: 'border-box',
            }}
            onMouseEnter={(e) => {
              if (retail) e.currentTarget.style.background = RETAIL_DEAL_HOVER
            }}
            onMouseLeave={(e) => {
              if (retail) e.currentTarget.style.background = RETAIL_DEAL
            }}
          >
            {retail ? 'BUY NOW' : 'Shop now'}
          </Link>
          <button
            type="button"
            onClick={() => addToCart(product)}
            style={{
              ...(collection
                ? {
                    width: '100%',
                    background: 'transparent',
                    border: 'none',
                    color: '#5c5a55',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    textDecoration: 'underline',
                    textUnderlineOffset: '3px',
                    cursor: 'pointer',
                    padding: '4px',
                    fontFamily: 'inherit',
                  }
                : retail
                  ? {
                      width: '100%',
                      background: '#fff',
                      border: '1px solid #bdbdbd',
                      color: '#424242',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      padding: '8px 10px',
                      borderRadius: '3px',
                      fontFamily: 'inherit',
                    }
                  : { ...theme.buttonPrimary, width: '100%', borderRadius: '10px', minHeight: '44px' }),
            }}
            onMouseEnter={(e) => {
              if (!collection && !retail) e.currentTarget.style.background = fk.orangeHover
            }}
            onMouseLeave={(e) => {
              if (!collection && !retail) e.currentTarget.style.background = fk.orange
            }}
          >
            Add to cart
          </button>
          {!collection && !retail ? (
            <Link
              to={productPath}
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
          ) : null}
        </div>
      </div>
    </article>
  )
}
