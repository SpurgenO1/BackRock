import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import ScrollDrivenProductShowcase from '../../components/ScrollDrivenProductShowcase.jsx'
import { categoryNav } from '../../mocks/categories.js'
import { products } from '../../utils/data.js'
import { formatRupee } from '../../styles/storeUI.js'
import { useCart } from '../../context/CartContext.jsx'
import { fk } from '../../theme/storefront.js'

const ease = [0.22, 1, 0.36, 1]

const HERO_THUMB_URLS = [
  'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=200&h=100&fit=crop',
  'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=200&h=100&fit=crop',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=100&fit=crop',
  'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=200&h=100&fit=crop',
]

const CAT_CIRCLE_IMGS = [
  'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=80&h=80&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=80&h=80&fit=crop',
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=80&h=80&fit=crop',
  'https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=80&h=80&fit=crop',
  'https://images.unsplash.com/photo-1523206489230-c012c64b2b48?w=80&h=80&fit=crop',
]

const pageMargin = { marginLeft: '16px', marginRight: '16px' }

function HomeProductCard({ product, badgeType, rating, reviewLabel, oldPrice, offPct }) {
  const { addToCart } = useCart()
  const [added, setAdded] = useState(false)
  const timerRef = useRef(null)

  const badge =
    badgeType === 'best'
      ? { className: 'best', label: 'BESTSELLER' }
      : badgeType === 'new'
        ? { className: 'new', label: 'NEW' }
        : { className: 'hot', label: 'HOT' }

  const initial = product.name?.trim()?.charAt(0)?.toUpperCase() || '?'
  const rawImg = product.image
  const imgUrl =
    typeof rawImg === 'string' &&
    rawImg.trim() &&
    (rawImg.startsWith('http') || rawImg.startsWith('/'))
      ? rawImg.trim()
      : null

  const onAdd = useCallback(() => {
    addToCart(product)
    setAdded(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setAdded(false), 2000)
  }, [addToCart, product])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const badgeBg =
    badge.className === 'best'
      ? fk.meeshoPurple
      : badge.className === 'new'
        ? fk.blue
        : fk.saleRed
  const badgeColor = fk.white

  return (
    <div
      style={{
        background: fk.white,
        cursor: 'pointer',
        padding: '12px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        transition: 'box-shadow 0.2s, transform 0.2s',
      }}
      className="fk-home-prod-card"
    >
      <div
        style={{
          position: 'absolute',
          top: 8,
          left: 8,
          fontSize: '0.625rem',
          fontWeight: 700,
          padding: '3px 8px',
          borderRadius: '2px',
          letterSpacing: '0.03em',
          background: badgeBg,
          color: badgeColor,
        }}
      >
        {badge.label}
      </div>
      <Link to={`/product/${product.id}`} style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}>
        <div
          style={{
            width: '100%',
            height: 160,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 10,
            overflow: 'hidden',
            borderRadius: '2px',
            background: '#fafafa',
          }}
        >
          {imgUrl ? (
            <img
              src={imgUrl}
              alt=""
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
              className="fk-home-prod-img"
            />
          ) : (
            <span style={{ fontSize: '2.5rem', fontWeight: 800, color: fk.muted }}>{initial}</span>
          )}
        </div>
        <div
          style={{
            fontSize: '0.8125rem',
            color: fk.text,
            fontWeight: 500,
            textAlign: 'center',
            marginBottom: 4,
            lineHeight: 1.35,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {product.name}
        </div>
      </Link>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
        <span
          style={{
            background: fk.green,
            color: fk.white,
            fontSize: '0.6875rem',
            fontWeight: 700,
            padding: '2px 5px',
            borderRadius: '2px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 2,
          }}
        >
          {rating}{' '}
          <svg viewBox="0 0 24 24" width={10} height={10} fill={fk.white} aria-hidden>
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </span>
        <span style={{ fontSize: '0.6875rem', color: fk.muted }}>({reviewLabel})</span>
      </div>
      <div style={{ marginBottom: 4, textAlign: 'center' }}>
        <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: fk.text }}>{formatRupee(product.price)}</span>{' '}
        <span style={{ fontSize: '0.75rem', color: fk.muted, textDecoration: 'line-through' }}>
          {formatRupee(oldPrice)}
        </span>{' '}
        <span style={{ fontSize: '0.75rem', color: fk.green, fontWeight: 600 }}>{offPct}% off</span>
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault()
          onAdd()
        }}
        style={{
          width: '100%',
          padding: '8px 0',
          background: added ? fk.green : fk.orange,
          border: 'none',
          borderRadius: '2px',
          fontSize: '0.8125rem',
          fontWeight: 700,
          color: fk.white,
          cursor: 'pointer',
          marginTop: 4,
          fontFamily: 'inherit',
          transition: 'background 0.15s',
        }}
      >
        {added ? '✓ ADDED' : 'ADD TO CART'}
      </button>
    </div>
  )
}

function PromoHoverCard({ to, title, summary, details, cta, variant, reduceMotion }) {
  return (
    <Link
      to={to}
      className={`fk-promo-card fk-promo-card--${variant}${reduceMotion ? ' fk-promo-card--static' : ''}`}
    >
      <span className="fk-promo-card__shine" aria-hidden />
      <span className="fk-promo-card__veil" aria-hidden />
      <div className="fk-promo-card__body">
        <h3 className="fk-promo-card__title">{title}</h3>
        <p className="fk-promo-card__summary">{summary}</p>
        <div className="fk-promo-card__grow">
          <div className="fk-promo-card__grow-inner">
            <ul className="fk-promo-card__details">
              {details.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <span className="fk-promo-card__cta">{cta}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default function Home() {
  const reduce = useReducedMotion()
  const productsRef = useRef(null)
  const homeProducts = useMemo(() => products.slice(0, 8), [])

  const metaFor = useMemo(() => {
    const reviews = ['12,340', '8,210', '5,890', '3,120', '9,450', '6,670', '4,230', '7,890']
    const ratings = [4.5, 4.3, 4.6, 4.4, 4.2, 4.5, 4.7, 4.3]
    const badges = ['best', 'new', 'hot', 'best', 'new', 'hot', 'best', 'new']
    return homeProducts.map((p, i) => {
      const oldPrice = Math.round(p.price * (1.4 + (i % 3) * 0.05))
      const offPct = Math.min(90, Math.round(((oldPrice - p.price) / oldPrice) * 100))
      return {
        badgeType: badges[i % badges.length],
        rating: ratings[i % ratings.length],
        reviewLabel: reviews[i % reviews.length],
        oldPrice,
        offPct,
      }
    })
  }, [homeProducts])

  const scrollToProducts = () => {
    productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div style={{ width: '100%', background: fk.pageBg }}>
      <ScrollDrivenProductShowcase
        reducedMotion={reduce}
        reserveHeaderSpace
        captionTitle="iPhone 15 Pro"
        captionMeta="From ₹1,09,900 · Scroll to rotate"
      />

      <style>{`
        .fk-cat-row::-webkit-scrollbar { display: none; }
        .fk-cat-row { scrollbar-width: none; }
      `}</style>

      {/* Offer strip */}
      <div
        style={{
          background: fk.white,
          margin: '4px 16px',
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          fontSize: '0.8125rem',
          border: `1px solid ${fk.border}`,
          borderRadius: '2px',
          flexWrap: 'wrap',
          color: fk.text,
        }}
      >
        <svg width={14} height={14} viewBox="0 0 24 24" fill={fk.blue} aria-hidden>
          <path d="M20 7h-1V5a3 3 0 00-6 0v2H7a1 1 0 00-1 1v11a3 3 0 003 3h8a3 3 0 003-3V8a1 1 0 00-1-1zm-5-2a1 1 0 012 0v2h-2V5zM9 5a1 1 0 012 0v2H9V5z" />
        </svg>
        <strong style={{ color: fk.blue }}>FREE DELIVERY</strong> on orders above ₹299
        <span style={{ color: '#ccc', margin: '0 8px' }}>|</span>
        <strong style={{ color: fk.blue }}>Use code CASE10</strong> — Extra 10% off
        <span style={{ color: '#ccc', margin: '0 8px' }}>|</span>
        Easy 30-day returns
      </div>

      {/* Flipkart-style hero (scroll showcase stays separate above) */}
      <div
        style={{
          ...pageMargin,
          marginTop: 8,
          background: fk.white,
          borderRadius: '4px',
          overflow: 'hidden',
          position: 'relative',
          minHeight: 200,
          display: 'flex',
          alignItems: 'stretch',
          border: `1px solid ${fk.border}`,
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(127deg, #5C5C66 0%, #3F3F46 55%, #2E2E33 100%)',
            width: 'min(100%, 42%)',
            minWidth: 'min(100%, 260px)',
            flex: '1 1 260px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '24px 28px',
            color: fk.white,
            boxSizing: 'border-box',
          }}
        >
          <h2 style={{ fontSize: '1.375rem', fontWeight: 700, lineHeight: 1.2, margin: '0 0 8px' }}>
            Premium Back Covers
            <br />
            for Every Phone
          </h2>
          <p style={{ fontSize: '0.8125rem', opacity: 0.9, margin: '0 0 16px' }}>
            Shockproof · Stylish · Slim fit designs
          </p>
          <button
            type="button"
            onClick={scrollToProducts}
            style={{
              background: fk.orange,
              color: fk.white,
              border: 'none',
              padding: '10px 20px',
              fontWeight: 700,
              fontSize: '0.8125rem',
              borderRadius: '2px',
              cursor: 'pointer',
              width: 'fit-content',
              fontFamily: 'inherit',
            }}
          >
            Shop Now →
          </button>
        </div>
        <div
          style={{
            flex: '1 1 200px',
            minHeight: 200,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gridTemplateRows: '1fr 1fr',
            gap: 2,
            background: fk.pageBg,
          }}
        >
          {HERO_THUMB_URLS.map((src) => (
            <div
              key={src}
              style={{
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: fk.white,
              }}
            >
              <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
            </div>
          ))}
        </div>
        <div
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            background: fk.saleRed,
            color: fk.white,
            fontSize: '0.6875rem',
            fontWeight: 700,
            padding: '4px 10px',
            borderRadius: '2px',
            letterSpacing: '0.03em',
          }}
        >
          SALE UP TO 60% OFF
        </div>
      </div>

      {/* Categories */}
      <div
        style={{
          ...pageMargin,
          marginTop: 8,
          background: fk.white,
          border: `1px solid ${fk.border}`,
          borderRadius: '4px',
          padding: 16,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: fk.text, margin: 0 }}>Shop by category</h2>
          <Link
            to="/products"
            style={{
              color: fk.blue,
              fontSize: '0.8125rem',
              fontWeight: 600,
              textDecoration: 'none',
              border: `1px solid ${fk.blue}`,
              padding: '6px 14px',
              borderRadius: '2px',
            }}
          >
            View all
          </Link>
        </div>
        <div
          className="fk-cat-row"
          style={{
            display: 'flex',
            gap: 4,
            overflowX: 'auto',
            paddingBottom: 4,
          }}
        >
          {categoryNav.map((c, i) => (
            <Link
              key={c.slug}
              to={`/products?category=${c.slug}`}
              style={{
                flexShrink: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                padding: '8px 12px',
                borderRadius: '4px',
                textDecoration: 'none',
                border: '1.5px solid transparent',
                transition: 'background 0.15s, border-color 0.15s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = fk.blue
                e.currentTarget.style.background = '#e8f0fe'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'transparent'
                e.currentTarget.style.background = 'transparent'
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: `2px solid ${fk.border}`,
                }}
              >
                <img
                  src={CAT_CIRCLE_IMGS[i % CAT_CIRCLE_IMGS.length]}
                  alt=""
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  loading="lazy"
                />
              </div>
              <span style={{ fontSize: '0.75rem', color: fk.text, fontWeight: 600, textAlign: 'center' }}>
                {c.name}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Product grid */}
      <div
        ref={productsRef}
        id="fk-home-products"
        style={{
          ...pageMargin,
          marginTop: 8,
          background: fk.white,
          border: `1px solid ${fk.border}`,
          borderRadius: '4px',
          padding: 16,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: fk.text, margin: 0 }}>
            Best selling picks
          </h2>
          <Link
            to="/products"
            style={{
              color: fk.blue,
              fontSize: '0.8125rem',
              fontWeight: 600,
              textDecoration: 'none',
              border: `1px solid ${fk.blue}`,
              padding: '6px 14px',
              borderRadius: '2px',
            }}
          >
            View all
          </Link>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: 1,
            background: fk.border,
            border: `1px solid ${fk.border}`,
            borderRadius: '2px',
            overflow: 'hidden',
          }}
        >
          {homeProducts.map((p, i) => (
            <HomeProductCard key={p.id} product={p} {...metaFor[i]} />
          ))}
        </div>

        <div className="fk-promo-grid">
          <PromoHoverCard
            to="/products?category=skin"
            title="Designer skins"
            summary="Marble, floral & artistic finishes"
            details={['Matte & glossy prints', 'Precision cutouts']}
            cta="Browse skins →"
            variant="cool"
            reduceMotion={reduce}
          />
          <PromoHoverCard
            to="/products?category=mobile-backcases"
            title="Tough armor series"
            summary="Drop protection & grip"
            details={['Raised bumper edges', 'Non-slip texture']}
            cta="Shop armor →"
            variant="warm"
            reduceMotion={reduce}
          />
        </div>
      </div>

      <style>{`
        /* align-items: start — otherwise the non-hovered card stretches to the row height and looks "opened" */
        .fk-promo-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 12px;
          margin-top: 20px;
          padding-top: 4;
          align-items: start;
        }

        .fk-promo-card {
          position: relative;
          display: block;
          overflow: hidden;
          box-sizing: border-box;
          width: 100%;
          max-width: 100%;
          border-radius: 12px;
          min-height: 120px;
          padding: 20px 22px;
          text-decoration: none;
          color: #18181b;
          background: #ffffff;
          border: 1px solid #e4e4e7;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
          isolation: isolate;
          transition:
            transform 0.45s cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 0.45s cubic-bezier(0.22, 1, 0.36, 1),
            border-color 0.35s ease;
        }

        .fk-promo-card--cool {
          border-left: 4px solid #52525b;
        }

        .fk-promo-card--warm {
          border-left: 4px solid #78716c;
        }

        .fk-promo-card__veil {
          position: absolute;
          inset: 0;
          background: radial-gradient(120% 90% at 0% 0%, rgba(0, 0, 0, 0.04), transparent 55%);
          opacity: 0;
          transition: opacity 0.45s ease;
          pointer-events: none;
          z-index: 0;
        }

        .fk-promo-card:hover .fk-promo-card__veil,
        .fk-promo-card:focus-visible .fk-promo-card__veil {
          opacity: 1;
        }

        .fk-promo-card__shine {
          position: absolute;
          top: -60%;
          left: -50%;
          width: 55%;
          height: 220%;
          background: linear-gradient(105deg, transparent 0%, rgba(255, 255, 255, 0.85) 45%, transparent 72%);
          transform: translateX(-130%) skewX(-16deg);
          transition: transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
          z-index: 1;
        }

        .fk-promo-card:hover .fk-promo-card__shine,
        .fk-promo-card:focus-visible .fk-promo-card__shine {
          transform: translateX(320%) skewX(-16deg);
        }

        .fk-promo-card__body {
          position: relative;
          z-index: 2;
        }

        .fk-promo-card__title {
          font-size: 1.0625rem;
          font-weight: 700;
          line-height: 1.25;
          margin: 0;
          letter-spacing: -0.02em;
          color: #18181b;
        }

        .fk-promo-card__summary {
          font-size: 0.8125rem;
          margin: 8px 0 0;
          line-height: 1.45;
          color: #71717a;
        }

        .fk-promo-card__grow {
          display: grid;
          grid-template-rows: 0fr;
          transition: grid-template-rows 0.48s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .fk-promo-card:hover .fk-promo-card__grow,
        .fk-promo-card:focus-visible .fk-promo-card__grow {
          grid-template-rows: 1fr;
        }

        .fk-promo-card__grow-inner {
          overflow: hidden;
          min-height: 0;
        }

        .fk-promo-card__details {
          margin: 14px 0 0;
          padding: 0;
          list-style: none;
          font-size: 0.75rem;
          line-height: 1.55;
          color: #3f3f46;
          opacity: 0;
          transform: translateY(10px);
          transition:
            opacity 0.4s ease 0.05s,
            transform 0.4s cubic-bezier(0.22, 1, 0.36, 1) 0.05s;
        }

        .fk-promo-card__details li {
          position: relative;
          padding-left: 14px;
          margin-bottom: 4px;
        }

        .fk-promo-card__details li::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0.55em;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #a1a1aa;
        }

        .fk-promo-card:hover .fk-promo-card__details,
        .fk-promo-card:focus-visible .fk-promo-card__details {
          opacity: 1;
          transform: translateY(0);
        }

        .fk-promo-card__cta {
          display: inline-block;
          margin-top: 12px;
          font-size: 0.8125rem;
          font-weight: 700;
          letter-spacing: 0.03em;
          color: #18181b;
          opacity: 0;
          transform: translateY(8px);
          transition:
            opacity 0.38s ease 0.1s,
            transform 0.38s cubic-bezier(0.22, 1, 0.36, 1) 0.1s;
        }

        .fk-promo-card:hover .fk-promo-card__cta,
        .fk-promo-card:focus-visible .fk-promo-card__cta {
          opacity: 1;
          transform: translateY(0);
        }

        .fk-promo-card:hover,
        .fk-promo-card:focus-visible {
          transform: translateY(-4px);
          border-color: #d4d4d8;
          box-shadow: 0 14px 36px rgba(0, 0, 0, 0.08);
          outline: none;
        }

        .fk-promo-card:focus-visible {
          box-shadow:
            0 0 0 2px #ffffff,
            0 0 0 4px #18181b,
            0 14px 36px rgba(0, 0, 0, 0.08);
        }

        .fk-promo-card--static .fk-promo-card__grow {
          grid-template-rows: 1fr;
        }

        .fk-promo-card--static .fk-promo-card__details,
        .fk-promo-card--static .fk-promo-card__cta {
          opacity: 1;
          transform: none;
        }

        .fk-promo-card--static:hover,
        .fk-promo-card--static:focus-visible {
          transform: none;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
        }

        .fk-promo-card--static .fk-promo-card__shine {
          transform: translateX(-130%) skewX(-16deg);
        }

        @media (prefers-reduced-motion: reduce) {
          .fk-promo-card,
          .fk-promo-card__veil,
          .fk-promo-card__shine,
          .fk-promo-card__grow,
          .fk-promo-card__details,
          .fk-promo-card__cta {
            transition: none !important;
          }

          .fk-promo-card__grow {
            grid-template-rows: 1fr;
          }

          .fk-promo-card__details,
          .fk-promo-card__cta {
            opacity: 1;
            transform: none;
          }

          .fk-promo-card:hover,
          .fk-promo-card:focus-visible {
            transform: none;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
          }

          .fk-promo-card__shine {
            transform: translateX(-130%) skewX(-16deg) !important;
          }
        }
      `}</style>

      {/* Business strip — compact */}
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.35, ease }}
        style={{
          ...pageMargin,
          marginBottom: 24,
          padding: '18px 20px',
          border: `1px solid ${fk.border}`,
          background: fk.white,
          borderRadius: '4px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div>
          <strong style={{ display: 'block', marginBottom: 4, color: fk.text, fontSize: '0.9375rem' }}>
            Business pricing
          </strong>
          <span style={{ color: fk.muted, fontSize: '0.875rem' }}>
            Sign in for trade prices — preview only.
          </span>
        </div>
        <Link
          to="/login"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '40px',
            padding: '0 16px',
            borderRadius: '2px',
            textDecoration: 'none',
            background: fk.blue,
            color: fk.white,
            border: 'none',
            fontWeight: 700,
            fontSize: '0.8125rem',
          }}
        >
          Trade login
        </Link>
      </motion.section>
    </div>
  )
}
