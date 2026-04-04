import { memo, useCallback, useMemo, useState } from 'react'
import { isApiConfigured } from '../../api/config.js'
import { products } from '../../utils/data.js'
import POSApi from './POSApi.jsx'
import { formatRupee } from '../../styles/storeUI.js'
import { pos, posPanel, posHeader, posInputStyle } from '../../styles/posUI.js'

const isB2B = true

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
          l.productId === productId ? { ...l, qty: l.qty + delta } : l,
        )
        .filter((l) => l.qty >= 1),
    )
  }, [])

  const removeItem = useCallback((productId) => {
    setBillLines((prev) => prev.filter((l) => l.productId !== productId))
  }, [])

  const handleCheckout = useCallback(() => {
    if (billLines.length === 0) return
    window.alert(`Order placed: ${formatRupee(total)} (${billLines.length} line(s))`)
  }, [billLines.length, total])

  const inputBase = posInputStyle()

  return (
    <div
      style={{
        display: 'flex',
        gap: '18px',
        width: '100%',
        maxWidth: '1320px',
        margin: '0 auto',
        minHeight: 'calc(100vh - 120px)',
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
          ...posPanel(),
        }}
        className="pos-search-col"
      >
        <div style={posHeader()}>
          <h2
            className="br-display"
            style={{
              margin: '0 0 6px',
              fontSize: 'clamp(1.05rem, 2.2vw, 1.25rem)',
              fontWeight: 800,
              color: pos.text,
              letterSpacing: '-0.02em',
            }}
          >
            Product search
          </h2>
          <p
            style={{
              margin: '0 0 4px',
              fontSize: '0.65rem',
              fontWeight: 800,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: pos.muted,
            }}
          >
            Demo catalogue
          </p>
          {isB2B && (
            <p style={{ margin: '0 0 12px', fontSize: '0.8rem', fontWeight: 700, color: pos.accent }}>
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
            style={inputBase}
            onFocus={(e) => {
              e.target.style.borderColor = pos.accent
              e.target.style.boxShadow = '0 0 0 3px rgba(230, 81, 0, 0.18)'
            }}
            onBlur={(e) => {
              e.target.style.borderColor = pos.border
              e.target.style.boxShadow = 'none'
            }}
          />
        </div>
        <ul
          style={{
            listStyle: 'none',
            margin: 0,
            padding: '12px',
            overflowY: 'auto',
            flex: 1,
            maxHeight: 'min(70vh, 560px)',
            background: pos.listWell,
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
                padding: '28px 12px',
                textAlign: 'center',
                color: pos.muted,
                fontSize: '0.9rem',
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
          ...posPanel(),
        }}
      >
        <div style={posHeader()}>
          <h2
            className="br-display"
            style={{
              margin: 0,
              fontSize: 'clamp(1.05rem, 2.2vw, 1.25rem)',
              fontWeight: 800,
              color: pos.text,
              letterSpacing: '-0.02em',
            }}
          >
            Current bill
          </h2>
          <p style={{ margin: '6px 0 0', fontSize: '0.8rem', color: pos.muted }}>
            Adjust quantities or remove lines before checkout.
          </p>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', minHeight: '200px', background: pos.white }}>
          {billLines.length === 0 ? (
            <div
              style={{
                minHeight: '200px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: pos.muted,
                fontSize: '0.95rem',
                border: `1px dashed ${pos.border}`,
                borderRadius: pos.radiusSm,
                background: pos.listWell,
              }}
            >
              No items added yet — pick products on the left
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
                      padding: '12px 10px',
                      marginBottom: '8px',
                      borderRadius: pos.radiusSm,
                      border: `1px solid ${pos.border}`,
                      background: pos.white,
                      flexWrap: 'wrap',
                      transition: `box-shadow ${pos.transition}`,
                      boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                    }}
                  >
                    <span
                      style={{
                        flex: '1 1 120px',
                        fontWeight: 700,
                        color: pos.text,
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
                          minWidth: '28px',
                          textAlign: 'center',
                          fontWeight: 800,
                          fontSize: '0.9rem',
                          color: pos.text,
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
                        fontWeight: 800,
                        color: pos.accent,
                        minWidth: '88px',
                        textAlign: 'right',
                        fontSize: '0.9rem',
                        marginLeft: 'auto',
                      }}
                    >
                      {formatRupee(lineTotal)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(line.productId)}
                      style={{
                        padding: '8px 12px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: pos.danger,
                        backgroundColor: pos.dangerBg,
                        border: `1px solid #FECACA`,
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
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
            padding: '16px 18px',
            borderTop: `1px solid ${pos.border}`,
            background: pos.footerWash,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: '14px',
            }}
          >
            <span style={{ fontWeight: 700, color: pos.muted, fontSize: '0.8rem', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Total
            </span>
            <span
              style={{
                fontSize: 'clamp(1.5rem, 3vw, 1.85rem)',
                fontWeight: 800,
                color: pos.accent,
                letterSpacing: '-0.03em',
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
  width: '36px',
  height: '36px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: `1px solid ${pos.border}`,
  borderRadius: '10px',
  backgroundColor: pos.white,
  cursor: 'pointer',
  fontSize: '1.05rem',
  fontWeight: 800,
  color: pos.accent,
  fontFamily: 'inherit',
  transition: `transform ${pos.transition}, border-color ${pos.transition}, background ${pos.transition}`,
}

const ProductRow = memo(function ProductRow({ product, unitPrice, onAdd }) {
  const [hover, setHover] = useState(false)

  return (
    <li
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        padding: '12px 12px',
        marginBottom: '8px',
        borderRadius: pos.radiusSm,
        backgroundColor: pos.white,
        border: `1px solid ${hover ? pos.accent : pos.border}`,
        boxShadow: hover ? '0 4px 14px rgba(230, 81, 0, 0.12)' : '0 1px 2px rgba(0,0,0,0.04)',
        transition: `border-color ${pos.transition}, box-shadow ${pos.transition}`,
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 700, color: pos.text, fontSize: '0.9rem', lineHeight: 1.35 }}>
          {product.name}
        </div>
        <div style={{ fontSize: '0.82rem', color: pos.muted, marginTop: '4px' }}>
          <span style={{ color: pos.accent, fontWeight: 800 }}>{formatRupee(unitPrice)}</span>
          {isB2B && (
            <span style={{ textDecoration: 'line-through', marginLeft: '10px', color: pos.muted }}>
              {formatRupee(product.price)}
            </span>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={() => onAdd(product.id)}
        style={{
          flexShrink: 0,
          padding: '10px 16px',
          fontWeight: 800,
          fontSize: '0.75rem',
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          color: '#fff',
          background: pos.gradient,
          border: 'none',
          borderRadius: '10px',
          cursor: 'pointer',
          fontFamily: 'inherit',
          boxShadow: pos.shadowCta,
        }}
      >
        Add
      </button>
    </li>
  )
})

function CheckoutButton({ onClick, disabled }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      style={{
        width: '100%',
        padding: '14px 18px',
        fontSize: '1rem',
        fontWeight: 800,
        letterSpacing: '0.04em',
        color: '#fff',
        background: disabled ? pos.muted : pos.gradient,
        border: 'none',
        borderRadius: pos.radiusSm,
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit',
        boxShadow: disabled ? 'none' : pos.shadowCta,
        opacity: disabled ? 0.55 : 1,
        transition: `opacity ${pos.transition}, transform ${pos.transition}`,
      }}
      onMouseEnter={(e) => {
        if (!disabled) e.currentTarget.style.transform = 'translateY(-1px)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = ''
      }}
    >
      Checkout
    </button>
  )
}
