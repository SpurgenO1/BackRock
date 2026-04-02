import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import ProductCard from '../../components/ProductCard.jsx'
import {
  products,
  categoryNav,
  productsInCategory,
  categoryCount,
} from '../../utils/data.js'
import { colors } from '../../theme/colors.js'
import { fonts } from '../../theme/monochrome.js'

const ease = [0.22, 1, 0.36, 1]

const wrap = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 260px) 1fr',
  gap: '28px',
  padding: '24px 20px 48px',
  alignItems: 'start',
  boxSizing: 'border-box',
}

const sidebar = {
  position: 'sticky',
  top: '88px',
  border: `1px solid ${colors.primaryBlack}`,
  background: colors.white,
  padding: '20px 18px',
  borderRadius: '2px',
}

const sideTitle = {
  fontFamily: fonts.display,
  fontSize: '0.85rem',
  letterSpacing: '0.08em',
  margin: '0 0 16px',
  color: colors.textPrimary,
}

const catLink = (active) => ({
  display: 'block',
  padding: '12px 10px',
  marginBottom: '4px',
  textDecoration: 'none',
  fontSize: '0.875rem',
  fontWeight: 600,
  color: active ? colors.white : colors.textPrimary,
  background: active ? colors.primaryBlack : 'transparent',
  border: `1px solid ${active ? colors.primaryBlack : colors.borderGray}`,
  borderRadius: '2px',
})

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
  gap: '20px',
  alignItems: 'stretch',
}

const toolbar = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  marginBottom: '20px',
}

const selectStyle = {
  padding: '10px 12px',
  fontSize: '0.875rem',
  border: `1px solid ${colors.primaryBlack}`,
  borderRadius: '2px',
  background: colors.white,
  fontFamily: 'inherit',
  fontWeight: 600,
}

function SkeletonCard() {
  return (
    <div
      style={{
        height: '320px',
        border: `1px solid ${colors.borderGray}`,
        background: `linear-gradient(90deg, ${colors.surface} 25%, ${colors.bgLight} 50%, ${colors.surface} 75%)`,
        backgroundSize: '200% 100%',
        animation: 'br-shimmer 1.2s ease-in-out infinite',
        borderRadius: '2px',
      }}
    />
  )
}

function ProductGridSection({ filtered, reduce }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const ms = reduce ? 0 : 420
    const t = window.setTimeout(() => setReady(true), ms)
    return () => window.clearTimeout(t)
  }, [reduce])

  const listVariants = {
    hidden: {},
    show: {
      transition: { staggerChildren: reduce ? 0 : 0.04, delayChildren: reduce ? 0 : 0.02 },
    },
  }

  const itemVariants = {
    hidden: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease } },
  }

  const hasProducts = filtered.length > 0

  if (!ready) {
    return (
      <div style={gridStyle}>
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  if (!hasProducts) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '48px 24px',
          border: `1px solid ${colors.borderGray}`,
          background: colors.white,
        }}
      >
        <p style={{ color: colors.textSecondary }}>No products in this category.</p>
        <Link to="/products" style={{ color: colors.textPrimary, fontWeight: 700 }}>
          View all
        </Link>
      </div>
    )
  }

  return (
    <motion.section
      style={gridStyle}
      aria-label="Product list"
      variants={listVariants}
      initial="hidden"
      animate="show"
    >
      {filtered.map((product) => (
        <motion.div key={product.id} variants={itemVariants} layout={false}>
          <ProductCard product={product} />
        </motion.div>
      ))}
    </motion.section>
  )
}

export default function Products() {
  const [searchParams] = useSearchParams()
  const category = searchParams.get('category') || ''
  const [sort, setSort] = useState('relevance')
  const reduce = useReducedMotion()

  const filtered = useMemo(() => {
    let list = productsInCategory(category)
    const copy = [...list]
    if (sort === 'price-asc') copy.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') copy.sort((a, b) => b.price - a.price)
    return copy
  }, [category, sort])

  return (
    <div style={{ width: '100%' }}>
      <style>{`
        @keyframes br-shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        @media (max-width: 900px) {
          .br-plp-grid {
            grid-template-columns: 1fr !important;
          }
          .br-plp-sidebar {
            position: relative !important;
            top: auto !important;
          }
        }
      `}</style>

      <div className="br-plp-grid" style={wrap}>
        <aside className="br-plp-sidebar" style={sidebar} aria-label="Shop by category">
          <h2 style={sideTitle}>Shop by Categories</h2>
          <Link to="/products" style={catLink(!category)}>
            All products
            <span style={{ float: 'right', opacity: 0.8 }}>({products.length})</span>
          </Link>
          {categoryNav.map((c) => (
            <Link
              key={c.slug}
              to={`/products?category=${c.slug}`}
              style={catLink(category === c.slug)}
            >
              {c.name}
              <span style={{ float: 'right', opacity: 0.85, fontWeight: 500 }}>
                ({c.count} items)
              </span>
            </Link>
          ))}
        </aside>

        <div style={{ minWidth: 0 }}>
          <div style={toolbar}>
            <p style={{ margin: 0, color: colors.textSecondary, fontSize: '0.9rem' }}>
              {category ? (
                <>
                  <strong style={{ color: colors.textPrimary }}>
                    {categoryNav.find((x) => x.slug === category)?.name ?? category}
                  </strong>
                  {' · '}
                  {categoryCount(category)} items
                </>
              ) : (
                <>All categories · {products.length} items</>
              )}
            </p>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', fontWeight: 600 }}>
              Sort
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                style={selectStyle}
                aria-label="Sort products"
              >
                <option value="relevance">Relevance</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </select>
            </label>
          </div>

          <ProductGridSection
            key={`${category}-${sort}`}
            filtered={filtered}
            reduce={reduce}
          />
        </div>
      </div>
    </div>
  )
}
