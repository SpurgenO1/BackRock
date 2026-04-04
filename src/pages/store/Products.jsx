import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import ProductCard from '../../components/ProductCard.jsx'
import FlipkartFilters, {
  FlipkartFilterChips,
  FlipkartFilterMobileToggle,
} from '../../components/FlipkartFilters.jsx'
import {
  products,
  categoryNav,
  productsInCategory,
  categoryCount,
} from '../../utils/data.js'
import { listBrands, listCategories, listProducts } from '../../api/catalog.js'
import { extractList } from '../../api/normalize.js'
import { productsFromListResponse } from '../../api/catalogMappers.js'
import { isApiConfigured } from '../../api/config.js'
import MobileAccessoriesLanding from '../../components/MobileAccessoriesLanding.jsx'
import { sf } from '../../theme/storefront.js'

const ease = [0.22, 1, 0.36, 1]

/** Top ribbon — Lot Mobiles–style warm accent */
const brandBar = {
  background: 'linear-gradient(90deg, #e65100 0%, #f57c00 100%)',
  color: '#fff',
  padding: '10px 20px',
  fontSize: '0.8rem',
  fontWeight: 700,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
}

const canvas = {
  background: sf.pageBg,
  minHeight: '100%',
}

const inner = {
  maxWidth: '1320px',
  margin: '0 auto',
  padding: '0 16px 48px',
  boxSizing: 'border-box',
}

const breadcrumb = {
  fontSize: '0.8rem',
  color: sf.textMuted,
  padding: '12px 0',
  margin: 0,
}

const breadcrumbLink = {
  color: '#e65100',
  textDecoration: 'none',
  fontWeight: 600,
}

/** Light catalogue masthead (lotmobiles.com–style listing header) */
const lotMasthead = {
  background: sf.white,
  padding: 'clamp(18px, 2.8vw, 26px) clamp(18px, 2.5vw, 28px) 18px',
  borderBottom: '3px solid #e65100',
}

const lotTitleRow = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  gap: '14px',
}

const lotTitle = {
  margin: 0,
  fontSize: 'clamp(1.25rem, 2.8vw, 1.8rem)',
  fontWeight: 800,
  color: '#212121',
  letterSpacing: '-0.02em',
  textTransform: 'none',
  lineHeight: 1.2,
}

const lotTagline = {
  margin: '8px 0 0',
  fontSize: '0.875rem',
  lineHeight: 1.55,
  color: sf.textMuted,
  maxWidth: '42rem',
}

const lotCountPill = {
  display: 'inline-block',
  padding: '6px 14px',
  borderRadius: '4px',
  background: '#fff3e0',
  border: '1px solid #ffe0b2',
  color: '#e65100',
  fontSize: '0.8125rem',
  fontWeight: 700,
}

const lotTabBar = {
  display: 'flex',
  flexWrap: 'nowrap',
  gap: '6px',
  overflowX: 'auto',
  WebkitOverflowScrolling: 'touch',
  padding: '10px 12px',
  background: '#fafafa',
  borderBottom: `1px solid ${sf.border}`,
}

const lotTab = (active) => ({
  flex: '0 0 auto',
  padding: '10px 14px',
  fontSize: '0.8125rem',
  fontWeight: active ? 700 : 500,
  color: active ? '#e65100' : sf.text,
  textDecoration: 'none',
  borderRadius: '6px',
  background: active ? sf.white : 'transparent',
  border: active ? `1px solid ${sf.border}` : '1px solid transparent',
  boxShadow: active ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
  whiteSpace: 'nowrap',
  transition: 'color 0.2s ease, box-shadow 0.2s ease',
})

/** White listing body below masthead */
const catalogShell = {
  background: sf.white,
  border: `1px solid ${sf.border}`,
  borderRadius: '12px',
  boxShadow: sf.shadowCard,
  overflow: 'hidden',
}

const lotListingBody = {
  padding: 'clamp(18px, 2.4vw, 26px)',
}

const sectionHead = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  marginBottom: '16px',
  paddingBottom: '12px',
  borderBottom: `1px solid ${sf.border}`,
}

const sectionTitle = {
  margin: 0,
  fontSize: '1.05rem',
  fontWeight: 800,
  color: sf.text,
  letterSpacing: '-0.02em',
  textTransform: 'none',
}

const viewAllLink = {
  fontSize: '0.85rem',
  fontWeight: 700,
  color: '#e65100',
  textDecoration: 'none',
}

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
  gap: '14px',
  alignItems: 'stretch',
}

const toolbar = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  marginBottom: '18px',
  padding: '12px 0',
  background: 'transparent',
  borderBottom: `1px solid ${sf.border}`,
}

const selectStyle = {
  padding: '10px 14px',
  fontSize: '0.8125rem',
  border: `1px solid ${sf.border}`,
  borderRadius: '8px',
  background: sf.white,
  color: sf.text,
  fontFamily: 'inherit',
  fontWeight: 600,
}

const trustBar = {
  marginTop: '28px',
  padding: '16px 20px',
  background: sf.white,
  border: `1px solid ${sf.border}`,
  borderRadius: '12px',
  boxShadow: sf.shadowCard,
  fontSize: '0.8125rem',
  color: sf.textMuted,
  textAlign: 'center',
  fontWeight: 600,
}

function SkeletonCard() {
  return (
    <div
      style={{
        aspectRatio: '1 / 1.42',
        border: `1px solid ${sf.border}`,
        background: `linear-gradient(90deg, #eee 25%, #f8f9fa 50%, #eee 75%)`,
        backgroundSize: '200% 100%',
        animation: 'br-shimmer 1.2s ease-in-out infinite',
        borderRadius: '12px',
      }}
    />
  )
}

function ProductGridSection({ filtered, reduce, cardVariant = 'retail' }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const ms = reduce ? 0 : 320
    const t = window.setTimeout(() => setReady(true), ms)
    return () => window.clearTimeout(t)
  }, [reduce])

  const many = filtered.length > 10
  const listVariants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce || many ? 0 : 0.02,
        delayChildren: reduce || many ? 0 : 0.005,
      },
    },
  }

  const itemVariants = {
    hidden: reduce || many ? { opacity: 1, y: 0 } : { opacity: 1, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: 0.22, ease } },
  }

  const hasProducts = filtered.length > 0

  if (!ready) {
    return (
      <div style={gridStyle}>
        {Array.from({ length: 10 }).map((_, i) => (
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
            background: sf.pageBg,
            borderRadius: '12px',
            border: `1px solid ${sf.border}`,
          }}
        >
          <p style={{ color: sf.textMuted }}>No products match the current filters or view.</p>
          <Link to="/products" style={{ color: '#e65100', fontWeight: 700 }}>
          View all products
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
        <motion.div
          key={String(product.id)}
          variants={itemVariants}
          layout={false}
          style={{ display: 'flex', minWidth: 0, width: '100%' }}
        >
          <ProductCard product={product} variant={cardVariant} />
        </motion.div>
      ))}
    </motion.section>
  )
}

function mapApiBrands(raw) {
  return extractList(raw).map((b) => {
    const o = /** @type {Record<string, unknown>} */ (b)
    return {
      id: o.id ?? o.pk,
      name: String(o.name ?? 'Brand'),
    }
  })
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

/**
 * @param {Array<Record<string, unknown>>} items
 * @param {boolean} api
 */
/**
 * Client-side filters for mock catalogue (URL facets; API uses server params).
 * @param {Array<Record<string, unknown>>} list
 */
function applyClientPLPFilters(list, { minP, maxP, discountOnly, featuredOnly, availability, api }) {
  return list.filter((p) => {
    const minN = minP ? Number(minP) : NaN
    const maxN = maxP ? Number(maxP) : NaN
    if (Number.isFinite(minN) && Number(p.price) < minN) return false
    if (Number.isFinite(maxN) && Number(p.price) > maxN) return false
    if (discountOnly) {
      const c = p.compareAtPrice
      if (!(c != null && Number(c) > Number(p.price))) return false
    }
    if (!api) {
      if (featuredOnly && Number(p.id) % 5 !== 0) return false
      if (availability && p.type !== availability) return false
    }
    return true
  })
}

function enrichForRetail(items, api) {
  return items.map((p) => {
    const id = Number(p.id)
    const seed = Number.isFinite(id) ? id : 0
    const compareAtPrice =
      p.compareAtPrice != null
        ? p.compareAtPrice
        : !api && seed % 4 === 0
          ? Math.round(Number(p.price) * (1.08 + (seed % 5) * 0.04))
          : null
    const isNew = Boolean(p.isNew) || (!api && seed % 11 === 2)
    return { ...p, compareAtPrice, isNew }
  })
}

/**
 * @param {Array<Record<string, unknown>>} filtered
 * @param {boolean} api
 * @param {string} category
 * @param {string} search
 * @param {Array<{slug: string, name: string}>} apiCategories
 */
function buildSections(filtered, api, category, search, apiCategories) {
  if (search) {
    return [{ title: 'Search results', subtitle: `“${search}”`, items: filtered, slug: null }]
  }
  if (category) {
    const name = api
      ? apiCategories.find((x) => x.slug === category)?.name ?? category
      : categoryNav.find((x) => x.slug === category)?.name ?? category
    return [{ title: name, subtitle: null, items: filtered, slug: category }]
  }

  const by = new Map()
  for (const p of filtered) {
    const slug = /** @type {string} */ (p.categorySlug || '_other')
    if (!by.has(slug)) by.set(slug, [])
    by.get(slug).push(p)
  }

  if (by.size <= 1) {
    return [{ title: 'All products', subtitle: null, items: filtered, slug: null }]
  }

  if (api) {
    const order = apiCategories.map((c) => c.slug)
    const sections = []
    for (const slug of order) {
      if (!by.has(slug)) continue
      const name = apiCategories.find((c) => c.slug === slug)?.name ?? slug
      sections.push({ title: name, subtitle: null, items: by.get(slug), slug })
    }
    if (by.has('_other')) {
      sections.push({ title: 'More', subtitle: null, items: by.get('_other'), slug: null })
    }
    return sections
  }

  return categoryNav
    .filter((c) => by.has(c.slug))
    .map((c) => ({
      title: c.name,
      subtitle: null,
      items: by.get(c.slug),
      slug: c.slug,
    }))
}

/**
 * @param {string} category
 * @param {string} search
 * @param {string} categoryLabel
 */
function catalogTagline(category, search, categoryLabel) {
  if (search) return 'Search results from our catalogue — tap a product for full details and offers.'
  if (category === 'mobile-phones') {
    return 'Latest smartphones and bestsellers — EMI-friendly picks and fast delivery where available.'
  }
  if (category === 'mobile-backcases') {
    return 'Cases and back covers — find the right fit and finish for your handset.'
  }
  if (category === 'gadgets') return 'Cables, chargers, audio, and everyday tech add-ons.'
  if (category === 'tempered-glass') return 'Tempered glass and screen protection — clarity and durability.'
  if (category === 'skin') return 'Skins and wraps — including made-to-order options where available.'
  if (!category) {
    return 'Discover mobiles, accessories, and protection — browse by category below.'
  }
  return `Browse ${categoryLabel} — special prices and offers on select models.`
}

function SectionBlock({ sec, category, reduce, gridKey }) {
  const showViewAll = Boolean(sec.slug) && sec.slug !== category

  return (
    <section style={{ marginBottom: '36px' }}>
      <div style={sectionHead}>
        <h2 style={sectionTitle}>{sec.title}</h2>
        {showViewAll ? (
          <Link to={`/products?category=${encodeURIComponent(sec.slug)}`} style={viewAllLink}>
            View all →
          </Link>
        ) : null}
      </div>
      {sec.subtitle ? (
        <p style={{ margin: '0 0 14px', fontSize: '0.9rem', color: sf.textMuted }}>{sec.subtitle}</p>
      ) : null}
      <ProductGridSection
        key={gridKey}
        filtered={sec.items}
        reduce={reduce}
        cardVariant="retail"
      />
    </section>
  )
}

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const category = searchParams.get('category') || ''
  const search = searchParams.get('search') || ''
  const page = Number(searchParams.get('page') || '1') || 1
  const minPriceParam = searchParams.get('min_price') || ''
  const maxPriceParam = searchParams.get('max_price') || ''
  const availabilityParam = searchParams.get('availability') || ''
  const brandParam = searchParams.get('brand') || ''
  const discountOnly = searchParams.get('discount_only') === '1'
  const featuredOnly = searchParams.get('featured') === '1'

  const [sort, setSort] = useState('relevance')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const reduce = useReducedMotion()
  const api = isApiConfigured()

  const catQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => listCategories({ page_size: 500 }),
    enabled: api,
  })

  const brandsQuery = useQuery({
    queryKey: ['brands', 'plp'],
    queryFn: () => listBrands({ page_size: 200 }),
    enabled: api,
  })

  const productQuery = useQuery({
    queryKey: [
      'products',
      {
        category,
        search,
        page,
        sort,
        availability: availabilityParam,
        brand: brandParam,
        featured: featuredOnly,
      },
    ],
    queryFn: () =>
      listProducts({
        category: category || undefined,
        search: search || undefined,
        page,
        ordering:
          sort === 'price-asc' ? 'price' : sort === 'price-desc' ? '-price' : undefined,
        availability_type: availabilityParam || undefined,
        brand:
          brandParam && Number.isFinite(Number(brandParam)) ? Number(brandParam) : undefined,
        is_featured: featuredOnly ? true : undefined,
      }),
    enabled: api,
  })

  const apiCategories = useMemo(
    () => (api && catQuery.data ? mapApiCategories(catQuery.data) : []),
    [api, catQuery.data],
  )

  const apiBrands = useMemo(
    () => (api && brandsQuery.data ? mapApiBrands(brandsQuery.data) : []),
    [api, brandsQuery.data],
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

  const displayItems = useMemo(() => {
    const enriched = enrichForRetail(filtered, api)
    return applyClientPLPFilters(enriched, {
      minP: minPriceParam,
      maxP: maxPriceParam,
      discountOnly,
      featuredOnly,
      availability: availabilityParam,
      api,
    })
  }, [
    filtered,
    api,
    minPriceParam,
    maxPriceParam,
    discountOnly,
    featuredOnly,
    availabilityParam,
  ])

  const hasActiveFilters = Boolean(
    minPriceParam ||
      maxPriceParam ||
      availabilityParam ||
      brandParam ||
      discountOnly ||
      featuredOnly,
  )

  const sections = useMemo(
    () => buildSections(displayItems, api, category, search, apiCategories),
    [displayItems, api, category, search, apiCategories],
  )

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

  const visibleCount = displayItems.length

  const loadingGrid = api && (catQuery.isLoading || productQuery.isLoading)

  const pills = api ? apiCategories : categoryNav
  const showLanding = !category && !search

  const catalogueHeading =
    category
      ? pills.find((c) => c.slug === category)?.name ?? 'Products'
      : search
        ? 'Search results'
        : 'Mobiles & accessories'

  const catalogueTagline = catalogTagline(category, search, catalogueHeading)

  return (
    <div style={{ width: '100%', ...canvas }}>
      <style>{`
        @keyframes br-shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>

      <div style={brandBar}>Shop by category — mobiles, accessories &amp; more</div>

      <div style={inner}>
        <p style={breadcrumb}>
          <Link to="/" style={breadcrumbLink}>
            Home
          </Link>
          <span style={{ margin: '0 8px', color: '#9e9e9e' }}>/</span>
          <span style={{ fontWeight: 600, color: sf.text }}>Products</span>
        </p>

        {!category && !search ? (
          <MobileAccessoriesLanding categories={pills} brands={apiBrands} api={api} />
        ) : null}

        <div
          style={{
            ...catalogShell,
            marginTop: showLanding ? 28 : 12,
          }}
        >
          <header style={lotMasthead}>
            <div style={lotTitleRow}>
              <div style={{ minWidth: 0 }}>
                <h1 className="br-display" style={lotTitle}>
                  {catalogueHeading}
                </h1>
                <p style={lotTagline}>{catalogueTagline}</p>
              </div>
              <span style={lotCountPill}>{totalCount} products</span>
            </div>
          </header>

          <nav style={lotTabBar} aria-label="Shop categories">
            <Link to="/products" style={lotTab(!category && !search)}>
              All
            </Link>
            {pills.map((c) => (
              <Link
                key={String(c.slug)}
                to={`/products?category=${encodeURIComponent(c.slug)}`}
                style={lotTab(category === c.slug)}
              >
                {c.name}
              </Link>
            ))}
          </nav>

          <div style={lotListingBody}>
            <div style={toolbar}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '12px',
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <p style={{ margin: 0, color: sf.textMuted, fontSize: '0.85rem', lineHeight: 1.5 }}>
                  {search ? (
                    <>
                      Showing <strong style={{ color: sf.text }}>{visibleCount}</strong> of {filtered.length}{' '}
                      results
                    </>
                  ) : category ? (
                    <>
                      <strong style={{ color: sf.text }}>{visibleCount}</strong> items in this category
                      {visibleCount !== filtered.length ? ` (of ${filtered.length} loaded)` : ''}
                    </>
                  ) : (
                    <>
                      <strong style={{ color: sf.text }}>{visibleCount}</strong> products across categories
                      {visibleCount !== filtered.length ? ` (of ${filtered.length} loaded)` : ''}
                    </>
                  )}
                </p>
                <FlipkartFilterMobileToggle
                  onClick={() => setFiltersOpen(true)}
                  hasActive={hasActiveFilters}
                />
              </div>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: sf.text,
                  flexShrink: 0,
                }}
              >
                Sort by
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  style={selectStyle}
                  aria-label="Sort products"
                >
                  <option value="relevance">Popularity</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                </select>
              </label>
            </div>

            <div style={{ minWidth: 0 }}>
              <FlipkartFilterChips searchParams={searchParams} setSearchParams={setSearchParams} />
              {api && productQuery.isError ? (
                <p style={{ color: '#B91C1C', padding: '24px' }}>Could not load products from the API.</p>
              ) : loadingGrid ? (
                <div style={gridStyle}>
                  {Array.from({ length: 10 }).map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              ) : sections.length === 1 ? (
                <div>
                  {sections[0].slug && sections[0].slug !== category ? (
                    <div style={{ ...sectionHead, marginBottom: '14px' }}>
                      <h2 style={sectionTitle}>{sections[0].title}</h2>
                      <Link
                        to={`/products?category=${encodeURIComponent(sections[0].slug)}`}
                        style={viewAllLink}
                      >
                        View all →
                      </Link>
                    </div>
                  ) : null}
                  {sections[0].subtitle ? (
                    <p style={{ margin: '0 0 14px', fontSize: '0.9rem', color: sf.textMuted }}>
                      {sections[0].subtitle}
                    </p>
                  ) : null}
                  <ProductGridSection
                    key={`${category}-${sort}-${search}-${page}-${searchParams.toString()}`}
                    filtered={sections[0].items}
                    reduce={reduce}
                    cardVariant="retail"
                  />
                </div>
              ) : (
                sections.map((sec, idx) => (
                  <SectionBlock
                    key={`${sec.title}-${idx}`}
                    sec={sec}
                    category={category}
                    reduce={reduce}
                    gridKey={`${sec.title}-${category}-${sort}-${idx}-${searchParams.toString()}`}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        <FlipkartFilters
          searchParams={searchParams}
          setSearchParams={setSearchParams}
          api={api}
          brands={apiBrands}
          brandsLoading={brandsQuery.isLoading}
          mobileOpen={filtersOpen}
          onMobileClose={() => setFiltersOpen(false)}
        />

        <div style={trustBar}>
          Secure checkout · Easy returns ·{' '}
          <span style={{ color: '#e65100' }}>Store pickup available</span> on eligible orders
        </div>
      </div>
    </div>
  )
}
