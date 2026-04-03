import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import ProductCard from '../../components/ProductCard.jsx'
import {
  products,
  categoryNav,
  productsInCategory,
  categoryCount,
} from '../../utils/data.js'
import { listCategories, listProducts } from '../../api/catalog.js'
import { extractList } from '../../api/normalize.js'
import { productsFromListResponse } from '../../api/catalogMappers.js'
import { isApiConfigured } from '../../api/config.js'
import { fonts } from '../../theme/monochrome.js'
import { fk, sf } from '../../theme/storefront.js'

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
  border: `1px solid ${fk.border}`,
  background: sf.white,
  padding: '20px 18px',
  borderRadius: '4px',
  boxShadow: sf.shadowCard,
}

const sideTitle = {
  fontFamily: fonts.display,
  fontSize: '0.85rem',
  letterSpacing: '0.08em',
  margin: '0 0 16px',
  color: fk.text,
}

const catLink = (active) => ({
  display: 'block',
  padding: '12px 10px',
  marginBottom: '4px',
  textDecoration: 'none',
  fontSize: '0.875rem',
  fontWeight: 600,
  color: active ? sf.white : fk.text,
  background: active ? fk.blue : 'transparent',
  border: `1px solid ${active ? fk.blue : fk.border}`,
  borderRadius: '4px',
})

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
  gap: '16px',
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
  border: `1px solid ${fk.border}`,
  borderRadius: '4px',
  background: sf.white,
  color: fk.text,
  fontFamily: 'inherit',
  fontWeight: 600,
}

function SkeletonCard() {
  return (
    <div
      style={{
        height: '320px',
        border: `1px solid ${fk.border}`,
        background: `linear-gradient(90deg, ${sf.pageBg} 25%, ${sf.hoverGray} 50%, ${sf.pageBg} 75%)`,
        backgroundSize: '200% 100%',
        animation: 'br-shimmer 1.2s ease-in-out infinite',
        borderRadius: '12px',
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
          border: `1px solid ${fk.border}`,
          background: sf.white,
          borderRadius: '12px',
          boxShadow: sf.shadowCard,
        }}
      >
        <p style={{ color: sf.textMuted }}>No products match your filters.</p>
        <Link to="/products" style={{ color: fk.blue, fontWeight: 700 }}>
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
        <motion.div key={String(product.id)} variants={itemVariants} layout={false}>
          <ProductCard product={product} />
        </motion.div>
      ))}
    </motion.section>
  )
}

function mapApiCategories(raw) {
  return extractList(raw).map((c) => {
    const o = /** @type {Record<string, unknown>} */ (c)
    const id = o.id ?? o.pk
    return {
      slug: o.slug != null ? String(o.slug) : String(id),
      id,
      name: String(o.name ?? o.title ?? 'Category'),
      count: o.product_count ?? o.products_count ?? o.count,
    }
  })
}

export default function Products() {
  const [searchParams] = useSearchParams()
  const category = searchParams.get('category') || ''
  const search = searchParams.get('search') || ''
  const page = Number(searchParams.get('page') || '1') || 1
  const [sort, setSort] = useState('relevance')
  const reduce = useReducedMotion()
  const api = isApiConfigured()

  const catQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => listCategories({ page_size: 500 }),
    enabled: api,
  })

  const productQuery = useQuery({
    queryKey: ['products', { category, search, page, sort }],
    queryFn: () =>
      listProducts({
        category: category || undefined,
        search: search || undefined,
        page,
        ordering:
          sort === 'price-asc' ? 'price' : sort === 'price-desc' ? '-price' : undefined,
      }),
    enabled: api,
  })

  const apiCategories = useMemo(
    () => (api && catQuery.data ? mapApiCategories(catQuery.data) : []),
    [api, catQuery.data],
  )

  const apiProducts = useMemo(() => {
    if (!api || !productQuery.data) return []
    return productsFromListResponse(productQuery.data)
  }, [api, productQuery.data])

  const filtered = useMemo(() => {
    if (api) {
      const copy = [...apiProducts]
      if (sort === 'price-asc') copy.sort((a, b) => a.price - b.price)
      if (sort === 'price-desc') copy.sort((a, b) => b.price - a.price)
      return copy
    }
    let list = productsInCategory(category)
    const copy = [...list]
    if (sort === 'price-asc') copy.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') copy.sort((a, b) => b.price - a.price)
    return copy
  }, [api, apiProducts, category, sort])

  const apiTotalCount =
    api &&
    productQuery.data &&
    typeof productQuery.data === 'object' &&
    productQuery.data != null &&
    'count' in productQuery.data
      ? Number(/** @type {{ count?: number }} */ (productQuery.data).count)
      : null

  const totalCount = api
    ? apiTotalCount != null && !Number.isNaN(apiTotalCount)
      ? apiTotalCount
      : filtered.length
    : category
      ? categoryCount(category)
      : products.length

  const loadingGrid = api && (catQuery.isLoading || productQuery.isLoading)

  return (
    <div style={{ width: '100%', background: sf.pageBg }}>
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
            <span style={{ float: 'right', opacity: 0.8 }}>
              ({api ? '—' : products.length})
            </span>
          </Link>
          {api
            ? apiCategories.map((c) => (
                <Link
                  key={String(c.id ?? c.slug)}
                  to={`/products?category=${encodeURIComponent(c.slug)}`}
                  style={catLink(category === c.slug)}
                >
                  {c.name}
                  {c.count != null ? (
                    <span style={{ float: 'right', opacity: 0.85, fontWeight: 500 }}>
                      ({c.count} items)
                    </span>
                  ) : null}
                </Link>
              ))
            : categoryNav.map((c) => (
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
            <p style={{ margin: 0, color: sf.textMuted, fontSize: '0.9rem' }}>
              {search ? (
                <>
                  <strong style={{ color: fk.text }}>Search:</strong> {search} · {filtered.length} results
                </>
              ) : category ? (
                <>
                  <strong style={{ color: fk.text }}>
                    {api
                      ? apiCategories.find((x) => x.slug === category)?.name ?? category
                      : categoryNav.find((x) => x.slug === category)?.name ?? category}
                  </strong>
                  {' · '}
                  {totalCount} items
                </>
              ) : (
                <>All categories · {api ? `${filtered.length} loaded` : `${products.length} items`}</>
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

          {api && productQuery.isError ? (
            <p style={{ color: '#B91C1C', padding: '24px' }}>Could not load products from the API.</p>
          ) : loadingGrid ? (
            <div style={gridStyle}>
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : (
            <ProductGridSection
              key={`${category}-${sort}-${search}-${page}`}
              filtered={filtered}
              reduce={reduce}
            />
          )}
        </div>
      </div>
    </div>
  )
}
