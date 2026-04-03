import { memo, useCallback, useMemo, useState } from 'react'
import { isApiConfigured } from '../../api/config.js'
import { products } from '../../utils/data.js'
import POSApi from './POSApi.jsx'
import { formatRupee, cardShadow, transition, borderRadiusSm } from '../../styles/storeUI.js'
import { colors } from '../../theme/colors.js'

const isB2B = true

const ACCENT = colors.primaryBlue
const ACCENT_HOVER = colors.primaryBlueHover
const PANEL_BORDER = colors.borderGray
const MUTED = colors.textSecondary

function getUnitPrice(product) {
  if (!product) return 0
  if (isB2B) {
    return Math.round(product.price * 0.88)
  }
  return product.price
}

function POSLocal() {
  const [search, setSearch] = useState('')
  const [billLines, setBillLines] = useState([])

  const productById = useMemo(() => {
    const m = new Map()
    for (const p of products) m.set(p.id, p)
    return m
  }, [])

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return products
    return products.filter((p) => p.name.toLowerCase().includes(q))
  }, [search])

  const total = useMemo(() => {
    let sum = 0
    for (const line of billLines) {
      const p = productById.get(line.productId)
      if (!p) continue
      sum += getUnitPrice(p) * line.qty
    }
    return sum
  }, [billLines, productById])

  const addToBill = useCallback((productId) => {
    setBillLines((prev) => {
      const i = prev.findIndex((l) => l.productId === productId)
      if (i >= 0) {
        const next = [...prev]
        next[i] = { ...next[i], qty: next[i].qty + 1 }
        return next
      }
      return [...prev, { productId, qty: 1 }]
    })
  }, [])

  const updateQty = useCallback((productId, delta) => {
    setBillLines((prev) =>
      prev
        .map((l) =>
          l.productId === productId ? { ...l, qty: l.qty + delta } : l
        )
        .filter((l) => l.qty >= 1)
    )
  }, [])

  const removeItem = useCallback((productId) => {
    setBillLines((prev) => prev.filter((l) => l.productId !== productId))
  }, [])

  const handleCheckout = useCallback(() => {
    if (billLines.length === 0) return
    window.alert(`Order placed: ${formatRupee(total)} (${billLines.length} line(s))`)
  }, [billLines.length, total])

  const panelBase = {
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: colors.softBlack,
    borderRadius: borderRadiusSm,
    border: `1px solid ${colors.darkGray}`,
    overflow: 'hidden',
    boxShadow: cardShadow,
  }

  const lightPanel = {
    ...panelBase,
    backgroundColor: colors.softBlack,
    border: `1px solid ${colors.darkGray}`,
  }

  return (
    <div
      style={{
        display: 'flex',
        gap: '14px',
        width: '100%',
        minHeight: 'calc(100vh - 56px)',
        boxSizing: 'border-box',
        alignItems: 'stretch',
      }}
      className="pos-layout"
    >
      <style>{`
        @media (max-width: 768px) {
          .pos-layout {
            flex-direction: column !important;
          }
          .pos-search-col {
            flex: 1 1 auto !important;
            max-width: 100% !important;
          }
        }
      `}</style>

      <section
        style={{
          flex: '0 0 38%',
          maxWidth: '38%',
          minWidth: 0,
          ...panelBase,
        }}
        className="pos-search-col"
      >
        <div
          style={{
            padding: '14px 16px',
            borderBottom: `1px solid ${colors.darkGray}`,
            backgroundColor: colors.primaryBlack,
          }}
        >
          <h2
            style={{
              margin: '0 0 8px',
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: MUTED,
              textTransform: 'uppercase',
            }}
          >
            Product search
          </h2>
          {isB2B && (
            <p style={{ margin: '0 0 10px', fontSize: '0.72rem', color: ACCENT }}>
              B2B pricing active
            </p>
          )}
          <input
            autoFocus
            type="search"
            placeholder="Search by name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search products"
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '10px 12px',
              fontSize: '0.95rem',
              border: `1px solid ${colors.darkGray}`,
              borderRadius: borderRadiusSm,
              outline: 'none',
              backgroundColor: colors.softBlack,
              color: colors.white,
              transition: `border-color ${transition}`,
            }}
            onFocus={(e) => {
              e.target.style.borderColor = ACCENT
              e.target.style.boxShadow = '0 0 0 2px rgba(37, 99, 235, 0.25)'
            }}
            onBlur={(e) => {
              e.target.style.borderColor = colors.darkGray
              e.target.style.boxShadow = 'none'
            }}
          />
        </div>
        <ul
          style={{
            listStyle: 'none',
            margin: 0,
            padding: '8px',
            overflowY: 'auto',
            flex: 1,
            maxHeight: 'min(70vh, 560px)',
          }}
        >
          {filteredProducts.map((p) => (
            <ProductRow
              key={p.id}
              product={p}
              unitPrice={getUnitPrice(p)}
              onAdd={addToBill}
            />
          ))}
          {filteredProducts.length === 0 && (
            <li
              style={{
                padding: '20px 12px',
                textAlign: 'center',
                color: MUTED,
                fontSize: '0.88rem',
              }}
            >
              No products match
            </li>
          )}
        </ul>
      </section>

      <section
        style={{
          flex: '1 1 62%',
          minWidth: 0,
          ...lightPanel,
        }}
      >
        <div
          style={{
            padding: '14px 16px',
            borderBottom: `1px solid ${colors.darkGray}`,
            backgroundColor: colors.primaryBlack,
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: '1.05rem',
              fontWeight: 700,
              color: colors.white,
            }}
          >
            Current bill
          </h2>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 10px', minHeight: '200px' }}>
          {billLines.length === 0 ? (
            <div
              style={{
                minHeight: '180px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: colors.textSecondary,
                fontSize: '0.9rem',
              }}
            >
              No items added yet
            </div>
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {billLines.map((line) => {
                const p = productById.get(line.productId)
                if (!p) return null
                const unit = getUnitPrice(p)
                const lineTotal = unit * line.qty
                return (
                  <li
                    key={line.productId}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 8px',
                      borderBottom: `1px solid ${colors.darkGray}`,
                      flexWrap: 'wrap',
                      transition: `background-color ${transition}`,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = colors.primaryBlack
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                  >
                    <span
                      style={{
                        flex: '1 1 120px',
                        fontWeight: 600,
                        color: colors.white,
                        fontSize: '0.9rem',
                        minWidth: 0,
                      }}
                    >
                      {p.name}
                    </span>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateQty(line.productId, -1)}
                        style={qtyBtnStyle}
                      >
                        −
                      </button>
                      <span
                        style={{
                          minWidth: '26px',
                          textAlign: 'center',
                          fontWeight: 700,
                          fontSize: '0.9rem',
                          color: colors.white,
                        }}
                      >
                        {line.qty}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateQty(line.productId, 1)}
                        style={qtyBtnStyle}
                      >
                        +
                      </button>
                    </div>
                    <span
                      style={{
                        fontWeight: 700,
                        color: ACCENT,
                        minWidth: '80px',
                        textAlign: 'right',
                        fontSize: '0.88rem',
                        marginLeft: 'auto',
                      }}
                    >
                      {formatRupee(lineTotal)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(line.productId)}
                      style={{
                        padding: '6px 10px',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        color: colors.white,
                        backgroundColor: '#DC2626',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        transition: `opacity ${transition}`,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.opacity = '0.9'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.opacity = '1'
                      }}
                    >
                      Remove
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div
          style={{
            padding: '14px 16px',
            borderTop: `1px solid ${colors.darkGray}`,
            backgroundColor: colors.primaryBlack,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: '12px',
            }}
          >
            <span style={{ fontWeight: 600, color: colors.textSecondary, fontSize: '0.9rem' }}>
              Total
            </span>
            <span
              style={{
                fontSize: '1.45rem',
                fontWeight: 800,
                color: ACCENT,
                letterSpacing: '-0.02em',
              }}
            >
              {formatRupee(total)}
            </span>
          </div>
          <CheckoutButton onClick={handleCheckout} disabled={billLines.length === 0} />
        </div>
      </section>
    </div>
  )
}

export default function POS() {
  return isApiConfigured() ? <POSApi /> : <POSLocal />
}

const qtyBtnStyle = {
  width: '34px',
  height: '34px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: `1px solid ${colors.borderGray}`,
  borderRadius: '8px',
  backgroundColor: colors.white,
  cursor: 'pointer',
  fontSize: '1rem',
  fontWeight: 700,
  color: colors.primaryBlue,
  fontFamily: 'inherit',
  transition: `transform ${transition}, border-color ${transition}`,
}

const ProductRow = memo(function ProductRow({ product, unitPrice, onAdd }) {
  const [hover, setHover] = useState(false)
  const [btnHover, setBtnHover] = useState(false)

  return (
    <li
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
        padding: '8px 10px',
        marginBottom: '4px',
        borderRadius: borderRadiusSm,
        backgroundColor: hover ? 'rgba(37, 99, 235, 0.12)' : colors.primaryBlack,
        border: `1px solid ${hover ? ACCENT : colors.darkGray}`,
        transition: `background-color ${transition}, border-color ${transition}`,
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 600, color: colors.white, fontSize: '0.88rem' }}>
          {product.name}
        </div>
        <div style={{ fontSize: '0.8rem', color: MUTED, marginTop: '2px' }}>
          <span style={{ color: ACCENT, fontWeight: 700 }}>{formatRupee(unitPrice)}</span>
          {isB2B && (
            <span style={{ textDecoration: 'line-through', marginLeft: '8px', color: MUTED }}>
              {formatRupee(product.price)}
            </span>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={() => onAdd(product.id)}
        onMouseEnter={() => setBtnHover(true)}
        onMouseLeave={() => setBtnHover(false)}
        onMouseDown={(e) => {
          e.currentTarget.style.transform = 'scale(0.96)'
        }}
        onMouseUp={(e) => {
          e.currentTarget.style.transform = btnHover ? 'scale(1.02)' : 'scale(1)'
        }}
        style={{
          flexShrink: 0,
          padding: '8px 12px',
          fontWeight: 700,
          fontSize: '0.75rem',
          color: '#0F172A',
          backgroundColor: '#FFFFFF',
          border: `1px solid ${btnHover ? '#FFFFFF' : '#E2E8F0'}`,
          borderRadius: '8px',
          cursor: 'pointer',
          fontFamily: 'inherit',
          transform: btnHover ? 'scale(1.02)' : 'scale(1)',
          transition: `transform ${transition}, background-color ${transition}, opacity ${transition}`,
          opacity: btnHover ? 0.92 : 1,
        }}
      >
        Add
      </button>
    </li>
  )
})

function CheckoutButton({ onClick, disabled }) {
  const [hover, setHover] = useState(false)

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onMouseDown={(e) => {
        if (!disabled) e.currentTarget.style.transform = 'scale(0.98)'
      }}
      onMouseUp={(e) => {
        e.currentTarget.style.transform =
          disabled ? 'scale(1)' : hover ? 'scale(1.02)' : 'scale(1)'
      }}
      style={{
        width: '100%',
        padding: '12px 16px',
        fontSize: '0.95rem',
        fontWeight: 700,
        color: '#0F172A',
        backgroundColor: disabled ? '#CBD5E1' : '#FFFFFF',
        border: `1px solid ${disabled ? '#CBD5E1' : '#E2E8F0'}`,
        borderRadius: borderRadiusSm,
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit',
        transform: hover && !disabled ? 'scale(1.02)' : 'scale(1)',
        transition: `transform ${transition}, background-color ${transition}, opacity ${transition}`,
        opacity: disabled ? 0.75 : 1,
      }}
    >
      Checkout
    </button>
  )
}
