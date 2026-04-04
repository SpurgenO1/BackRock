import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { sf } from '../theme/storefront.js'

/** PLP filters — aligned with storefront cards (same tokens as products landing) */
const FK_BLUE = sf.accentBlue
const FK_TEXT = sf.text
const FK_MUTED = sf.textMuted
const FK_BORDER = sf.border
const FK_SECTION_BG = sf.pageBg

const sidebar = {
  background: sf.white,
  border: `1px solid ${FK_BORDER}`,
  borderRadius: '12px',
  overflow: 'hidden',
  boxShadow: sf.shadowCard,
}

const sectionHeader = {
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '14px 18px',
  fontSize: '0.8125rem',
  fontWeight: 700,
  color: FK_TEXT,
  textTransform: 'none',
  background: FK_SECTION_BG,
  border: 'none',
  borderTop: `1px solid ${FK_BORDER}`,
  cursor: 'pointer',
  fontFamily: 'inherit',
  textAlign: 'left',
}

const sectionBody = {
  padding: '10px 18px 18px',
  borderBottom: `1px solid ${FK_BORDER}`,
}

const checkboxRow = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  marginBottom: '10px',
  fontSize: '0.8125rem',
  color: FK_TEXT,
  cursor: 'pointer',
}

const inputNum = {
  width: '100%',
  padding: '10px 12px',
  fontSize: '0.8125rem',
  border: `1px solid ${FK_BORDER}`,
  borderRadius: '8px',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
}

const chipBtn = {
  display: 'inline-block',
  margin: '0 8px 8px 0',
  padding: '8px 12px',
  fontSize: '0.75rem',
  fontWeight: 600,
  border: `1px solid ${FK_BORDER}`,
  borderRadius: '8px',
  background: sf.white,
  cursor: 'pointer',
  fontFamily: 'inherit',
  color: FK_TEXT,
}

const clearBtn = {
  marginTop: '12px',
  padding: '12px 16px',
  width: '100%',
  fontSize: '0.8125rem',
  fontWeight: 700,
  color: FK_BLUE,
  background: sf.white,
  border: `1px solid ${FK_BLUE}`,
  borderRadius: '10px',
  cursor: 'pointer',
  fontFamily: 'inherit',
}

/** Opens optional filter drawer — matches catalogue orange accent */
const filterTriggerBase = {
  flex: '0 0 auto',
  padding: '10px 18px',
  fontSize: '0.8125rem',
  fontWeight: 700,
  color: '#fff',
  background: '#e65100',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontFamily: 'inherit',
  boxShadow: '0 2px 8px rgba(230, 81, 0, 0.28)',
}

/**
 * @param {URLSearchParams} params
 * @param {Record<string, string | undefined | null>} updates
 */
function mergeSearchParams(params, updates) {
  const next = new URLSearchParams(params)
  for (const [k, v] of Object.entries(updates)) {
    if (v === '' || v == null || v === false) next.delete(k)
    else next.set(k, String(v))
  }
  next.delete('page')
  return next
}

const PRICE_BUCKETS = [
  { label: 'Min', min: '', max: '' },
  { label: 'Under ₹10,000', min: '0', max: '10000' },
  { label: '₹10,000 – ₹25,000', min: '10000', max: '25000' },
  { label: '₹25,000 – ₹50,000', min: '25000', max: '50000' },
  { label: 'Above ₹50,000', min: '50000', max: '999999999' },
]

const AVAIL_OPTIONS = [
  { value: '', label: 'Any' },
  { value: 'in_stock', label: 'In stock' },
  { value: 'print_on_demand', label: 'Print on demand' },
  { value: 'custom_order', label: 'Custom order' },
]

/**
 * @param {{
 *   searchParams: URLSearchParams
 *   setSearchParams: (u: URLSearchParams | ((prev: URLSearchParams) => URLSearchParams), opts?: { replace?: boolean }) => void
 *   api: boolean
 *   brands: Array<{ id: unknown, name: string }>
 *   brandsLoading?: boolean
 *   mobileOpen?: boolean
 *   onMobileClose?: () => void
 * }} props
 */
export default function FlipkartFilters({
  searchParams,
  setSearchParams,
  api,
  brands,
  brandsLoading,
  mobileOpen,
  onMobileClose,
}) {
  const [open, setOpen] = useState(() => ({
    price: true,
    brand: true,
    discount: true,
    availability: true,
    more: true,
  }))

  const minP = searchParams.get('min_price') || ''
  const maxP = searchParams.get('max_price') || ''
  const availability = searchParams.get('availability') || ''
  const brand = searchParams.get('brand') || ''
  const discountOnly = searchParams.get('discount_only') === '1'
  const featuredOnly = searchParams.get('featured') === '1'

  const minRef = useRef(null)
  const maxRef = useRef(null)
  const priceFieldsKey = `${minP}-${maxP}`

  const apply = useCallback(
    (updates) => {
      setSearchParams((prev) => mergeSearchParams(prev, updates), { replace: false })
      onMobileClose?.()
    },
    [setSearchParams, onMobileClose],
  )

  const clearAll = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        ;['min_price', 'max_price', 'availability', 'brand', 'discount_only', 'featured'].forEach((k) =>
          next.delete(k),
        )
        next.delete('page')
        return next
      },
      { replace: false },
    )
    onMobileClose?.()
  }, [setSearchParams, onMobileClose])

  const hasFilters =
    Boolean(minP || maxP || availability || brand || discountOnly || featuredOnly)

  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') onMobileClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileOpen, onMobileClose])

  const toggle = (key) => () => setOpen((o) => ({ ...o, [key]: !o[key] }))

  const chevron = (isOpen) => (isOpen ? '▾' : '▸')

  const drawerAsideStyle = {
    ...sidebar,
    position: 'fixed',
    left: 0,
    top: 0,
    bottom: 0,
    width: 'min(100%, 340px)',
    zIndex: 201,
    overflowY: 'auto',
    borderRadius: 0,
    maxWidth: '100vw',
    maxHeight: '100dvh',
  }

  if (!mobileOpen) return null

  return (
    <div className="fk-filter-wrap" style={{ position: 'relative' }}>
      <div
        role="presentation"
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.45)',
          zIndex: 200,
        }}
        onClick={onMobileClose}
        aria-hidden
      />
      <aside
        style={drawerAsideStyle}
        className="fk-filter-aside fk-filter-aside--open"
        aria-label="Filters"
        role="dialog"
        aria-modal="true"
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 16px',
            borderBottom: `1px solid ${FK_BORDER}`,
            position: 'sticky',
            top: 0,
            background: '#fff',
            zIndex: 1,
          }}
        >
          <span style={{ fontWeight: 800, fontSize: '1rem' }}>Filters</span>
          <button
            type="button"
            onClick={onMobileClose}
            style={{
              border: 'none',
              background: 'transparent',
              fontSize: '1.25rem',
              cursor: 'pointer',
              lineHeight: 1,
            }}
            aria-label="Close filters"
          >
            ×
          </button>
        </div>

      {/* Price */}
      <div>
        <button type="button" style={sectionHeader} onClick={toggle('price')}>
          <span>Price</span>
          <span aria-hidden>{chevron(open.price)}</span>
        </button>
        {open.price ? (
          <div style={sectionBody}>
            <div
              key={priceFieldsKey}
              style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}
            >
              <div>
                <label style={{ fontSize: '0.65rem', color: FK_MUTED, display: 'block', marginBottom: '4px' }}>
                  Min
                </label>
                <input
                  ref={minRef}
                  type="number"
                  min={0}
                  placeholder="Min"
                  defaultValue={minP}
                  style={inputNum}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.65rem', color: FK_MUTED, display: 'block', marginBottom: '4px' }}>
                  Max
                </label>
                <input
                  ref={maxRef}
                  type="number"
                  min={0}
                  placeholder="Max"
                  defaultValue={maxP}
                  style={inputNum}
                />
              </div>
            </div>
            <button
              type="button"
              style={{
                ...clearBtn,
                marginTop: 0,
                marginBottom: '12px',
                background: FK_BLUE,
                color: '#fff',
                borderColor: FK_BLUE,
              }}
              onClick={() =>
                apply({
                  min_price: minRef.current?.value?.trim() || null,
                  max_price: maxRef.current?.value?.trim() || null,
                })
              }
            >
              Go
            </button>
            <div style={{ marginTop: '4px' }}>
              {PRICE_BUCKETS.filter((b) => b.label !== 'Min').map((b) => (
                <button
                  key={b.label}
                  type="button"
                  style={{
                    ...chipBtn,
                    borderColor:
                      minP === b.min && maxP === b.max ? FK_BLUE : FK_BORDER,
                    color: minP === b.min && maxP === b.max ? FK_BLUE : FK_TEXT,
                    background: minP === b.min && maxP === b.max ? 'rgba(40,116,240,0.06)' : '#fff',
                  }}
                  onClick={() => apply({ min_price: b.min, max_price: b.max })}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Brand — API only */}
      {api ? (
        <div>
          <button type="button" style={sectionHeader} onClick={toggle('brand')}>
            <span>Brand</span>
            <span aria-hidden>{chevron(open.brand)}</span>
          </button>
          {open.brand ? (
            <div style={sectionBody}>
              {brandsLoading ? (
                <p style={{ fontSize: '0.8rem', color: FK_MUTED }}>Loading brands…</p>
              ) : brands.length === 0 ? (
                <p style={{ fontSize: '0.75rem', color: FK_MUTED }}>No brands listed.</p>
              ) : (
                <>
                  <label style={checkboxRow}>
                    <input
                      type="radio"
                      name="fk-brand"
                      checked={brand === ''}
                      onChange={() => apply({ brand: null })}
                    />
                    <span>All brands</span>
                  </label>
                  {brands.slice(0, 24).map((b) => (
                    <label key={String(b.id)} style={checkboxRow}>
                      <input
                        type="radio"
                        name="fk-brand"
                        checked={String(brand) === String(b.id)}
                        onChange={() => apply({ brand: String(b.id) })}
                      />
                      <span>{b.name}</span>
                    </label>
                  ))}
                </>
              )}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Discount & offers */}
      <div>
        <button type="button" style={sectionHeader} onClick={toggle('discount')}>
          <span>Discount &amp; offers</span>
          <span aria-hidden>{chevron(open.discount)}</span>
        </button>
        {open.discount ? (
          <div style={sectionBody}>
            <label style={checkboxRow}>
              <input
                type="checkbox"
                checked={discountOnly}
                onChange={(e) => apply({ discount_only: e.target.checked ? '1' : null })}
              />
              <span>Special price &amp; offers</span>
            </label>
            <label style={checkboxRow}>
              <input
                type="checkbox"
                checked={featuredOnly}
                onChange={(e) => apply({ featured: e.target.checked ? '1' : null })}
              />
              <span>Trending / featured</span>
            </label>
          </div>
        ) : null}
      </div>

      {/* Availability */}
      <div>
        <button type="button" style={sectionHeader} onClick={toggle('availability')}>
          <span>Availability</span>
          <span aria-hidden>{chevron(open.availability)}</span>
        </button>
        {open.availability ? (
          <div style={sectionBody}>
            {AVAIL_OPTIONS.map((opt) => (
              <label key={opt.value || 'any'} style={checkboxRow}>
                <input
                  type="radio"
                  name="fk-avail"
                  checked={availability === opt.value}
                  onChange={() => apply({ availability: opt.value || null })}
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        ) : null}
      </div>

      {hasFilters ? (
        <div style={{ padding: '16px' }}>
          <button type="button" style={clearBtn} onClick={clearAll}>
            Clear all filters
          </button>
        </div>
      ) : null}
      </aside>
    </div>
  )
}

/**
 * @param {{ onClick: () => void, hasActive?: boolean }} props
 */
export function FlipkartFilterMobileToggle({ onClick, hasActive }) {
  return (
    <button
      type="button"
      style={{
        ...filterTriggerBase,
        ...(hasActive
          ? { boxShadow: '0 0 0 2px #fff, 0 0 0 4px #e65100, 0 2px 8px rgba(230, 81, 0, 0.35)' }
          : {}),
      }}
      onClick={onClick}
    >
      Filters{hasActive ? ' · on' : ''}
    </button>
  )
}

/**
 * Active filter chips for toolbar (Flipkart-style removable tags).
 */
export function FlipkartFilterChips({ searchParams, setSearchParams }) {
  const chips = useMemo(() => {
    const list = []
    const minP = searchParams.get('min_price')
    const maxP = searchParams.get('max_price')
    if (minP || maxP) {
      list.push({
        key: 'price',
        label: `₹${minP || '0'} – ₹${maxP || '∞'}`,
        clear: () => ['min_price', 'max_price'],
      })
    }
    const av = searchParams.get('availability')
    if (av) {
      list.push({
        key: 'av',
        label: AVAIL_OPTIONS.find((o) => o.value === av)?.label ?? av,
        clear: () => ['availability'],
      })
    }
    const br = searchParams.get('brand')
    if (br) {
      list.push({ key: 'brand', label: `Brand #${br}`, clear: () => ['brand'] })
    }
    if (searchParams.get('discount_only') === '1') {
      list.push({ key: 'disc', label: 'Offers', clear: () => ['discount_only'] })
    }
    if (searchParams.get('featured') === '1') {
      list.push({ key: 'feat', label: 'Trending', clear: () => ['featured'] })
    }
    return list
  }, [searchParams])

  if (chips.length === 0) return null

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginBottom: '12px' }}>
      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: FK_MUTED }}>Applied:</span>
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          onClick={() =>
            setSearchParams((prev) => {
              const next = new URLSearchParams(prev)
              for (const k of c.clear()) next.delete(k)
              next.delete('page')
              return next
            })
          }
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 10px',
            fontSize: '0.75rem',
            fontWeight: 600,
            border: `1px solid ${FK_BLUE}`,
            borderRadius: '999px',
            background: 'rgba(40,116,240,0.08)',
            color: FK_BLUE,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          {c.label}
          <span aria-hidden>×</span>
        </button>
      ))}
    </div>
  )
}
