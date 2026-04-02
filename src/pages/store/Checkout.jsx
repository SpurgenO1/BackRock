import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext.jsx'
import { formatRupee, cardShadow, borderRadius, transition } from '../../styles/storeUI.js'
import { colors } from '../../theme/colors.js'

const isB2B = true

const PRIMARY = colors.primaryBlue
const PRIMARY_HOVER = colors.primaryBlueHover
const MAX_WIDTH = '1080px'

function generateOrderId() {
  const part = Math.random().toString(36).slice(2, 10).toUpperCase()
  return `ORD-${Date.now().toString(36).toUpperCase()}-${part}`
}

const inputBase = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '14px 16px',
  fontSize: '1rem',
  fontFamily: 'inherit',
  borderRadius: '10px',
  border: `1px solid ${colors.borderGray}`,
  outline: 'none',
  transition: `border-color ${transition}, box-shadow ${transition}`,
  backgroundColor: colors.white,
}

function FormField({
  id,
  label,
  value,
  onChange,
  error,
  type = 'text',
  placeholder,
  autoComplete,
  required,
}) {
  const [focused, setFocused] = useState(false)

  return (
    <div style={{ marginBottom: '18px' }}>
      <label
        htmlFor={id}
        style={{
          display: 'block',
          marginBottom: '8px',
          fontSize: '0.875rem',
          fontWeight: 600,
          color: colors.textPrimary,
        }}
      >
        {label}
        {required ? (
          <span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>
        ) : null}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        style={{
          ...inputBase,
          borderColor: error ? '#F87171' : focused ? PRIMARY : colors.borderGray,
          boxShadow: focused ? '0 0 0 3px rgba(37, 99, 235, 0.15)' : 'none',
        }}
      />
      {error ? (
        <p style={{ margin: '8px 0 0', fontSize: '0.8rem', color: '#DC2626' }}>
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default function Checkout() {
  const { cartItems, totalPrice, clearCart, totalItems } = useCart()
  const navigate = useNavigate()
  const isEmpty = !cartItems?.length

  const [mounted, setMounted] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [pincode, setPincode] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [placeHover, setPlaceHover] = useState(false)
  const [placeActive, setPlaceActive] = useState(false)

  useEffect(() => {
    const t = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(t)
  }, [])

  const validate = useCallback(() => {
    const next = {}
    if (!name.trim()) next.name = 'Name is required'
    if (!phone.trim()) next.phone = 'Phone is required'
    if (!city.trim()) next.city = 'City is required'
    if (!pincode.trim()) next.pincode = 'Pincode is required'
    setFieldErrors(next)
    return Object.keys(next).length === 0
  }, [name, phone, city, pincode])

  const handlePlaceOrder = useCallback(() => {
    if (isEmpty) return
    if (!validate()) {
      window.alert('Please complete your shipping address before placing the order.')
      return
    }
    const id = generateOrderId()
    clearCart()
    navigate(`/order-success/${encodeURIComponent(id)}`, { replace: true })
  }, [isEmpty, validate, clearCart, navigate])

  const lineItems = useMemo(
    () =>
      (cartItems || []).map((item) => ({
        ...item,
        lineTotal: (item.price || 0) * (item.quantity || 0),
      })),
    [cartItems]
  )

  const pageOpacity = mounted ? 1 : 0

  const cardStyle = {
    background: colors.white,
    borderRadius,
    padding: '22px 20px 24px',
    border: `1px solid ${colors.borderGray}`,
    boxShadow: cardShadow,
  }

  return (
    <div
      style={{
        maxWidth: MAX_WIDTH,
        margin: '0 auto',
        padding: '20px 18px 48px',
        boxSizing: 'border-box',
        opacity: pageOpacity,
        transition: `opacity ${transition}`,
      }}
    >
      <h1
        style={{
          fontSize: '1.85rem',
          fontWeight: 800,
          color: colors.textPrimary,
          margin: '0 0 8px',
          letterSpacing: '-0.03em',
          textAlign: 'center',
        }}
      >
        Checkout
      </h1>
      <p
        style={{
          margin: '0 0 32px',
          textAlign: 'center',
          color: colors.textSecondary,
          fontSize: '0.95rem',
        }}
      >
        Review your order and enter delivery details
      </p>

      {isEmpty ? (
        <div
          style={{
            textAlign: 'center',
            padding: '56px 28px',
            background: colors.white,
            borderRadius,
            border: `1px solid ${colors.borderGray}`,
            boxShadow: cardShadow,
          }}
        >
          <p
            style={{
              margin: '0 0 24px',
              fontSize: '1.2rem',
              fontWeight: 600,
              color: colors.textPrimary,
            }}
          >
            Your cart is empty 🛒
          </p>
          <Link
            to="/products"
            style={{
              display: 'inline-block',
              background: PRIMARY,
              color: '#fff',
              fontWeight: 600,
              textDecoration: 'none',
              padding: '14px 28px',
              borderRadius: '10px',
              transition: `transform ${transition}, background-color ${transition}`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = PRIMARY_HOVER
              e.currentTarget.style.transform = 'scale(1.02)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = PRIMARY
              e.currentTarget.style.transform = 'scale(1)'
            }}
          >
            Go to Products
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) minmax(280px, 380px)',
            gap: '24px',
            alignItems: 'start',
          }}
          className="checkout-grid"
        >
          <style>{`
            @media (max-width: 840px) {
              .checkout-grid {
                grid-template-columns: 1fr !important;
              }
            }
          `}</style>

          <section style={cardStyle}>
            <h2
              style={{
                margin: '0 0 20px',
                fontSize: '1.1rem',
                fontWeight: 700,
                color: colors.textPrimary,
              }}
            >
              Shipping address
            </h2>

            <FormField
              id="checkout-name"
              label="Name"
              value={name}
              onChange={setName}
              error={fieldErrors.name}
              placeholder="Full name"
              autoComplete="name"
              required
            />
            <FormField
              id="checkout-phone"
              label="Phone"
              value={phone}
              onChange={setPhone}
              error={fieldErrors.phone}
              type="tel"
              placeholder="Mobile number"
              autoComplete="tel"
              required
            />
            <FormField
              id="checkout-city"
              label="City"
              value={city}
              onChange={setCity}
              error={fieldErrors.city}
              placeholder="City"
              autoComplete="address-level2"
              required
            />
            <FormField
              id="checkout-pincode"
              label="Pincode"
              value={pincode}
              onChange={setPincode}
              error={fieldErrors.pincode}
              placeholder="Postal code"
              autoComplete="postal-code"
              required
            />

            <p
              style={{
                margin: '8px 0 0',
                fontSize: '0.8rem',
                color: colors.textSecondary,
                lineHeight: 1.5,
              }}
            >
              Demo checkout — payment and carrier integration are not connected.
            </p>
          </section>

          <aside
            style={{
              ...cardStyle,
              position: 'sticky',
              top: '16px',
            }}
          >
            <h2
              style={{
                margin: '0 0 16px',
                fontSize: '1.1rem',
                fontWeight: 700,
                color: colors.textPrimary,
              }}
            >
              Order summary
            </h2>

            {isB2B ? (
              <p
                style={{
                  margin: '0 0 16px',
                  padding: '12px 14px',
                  background: colors.surface,
                  borderRadius: '10px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: colors.textPrimary,
                  border: `1px solid ${colors.borderGray}`,
                }}
              >
                B2B pricing applied
              </p>
            ) : null}

            <div
              style={{
                borderRadius: '10px',
                border: `1px solid ${colors.borderGray}`,
                overflow: 'hidden',
                marginBottom: '20px',
              }}
            >
              {lineItems.map((item, index) => (
                <div
                  key={String(item.id)}
                  style={{
                    padding: '14px 16px',
                    borderBottom:
                      index < lineItems.length - 1
                        ? `1px solid ${colors.borderGray}`
                        : 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    background: colors.white,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '12px',
                    }}
                  >
                    <span
                      style={{
                        fontWeight: 600,
                        color: colors.textPrimary,
                        fontSize: '0.95rem',
                        lineHeight: 1.35,
                      }}
                    >
                      {item.name}
                    </span>
                    <span
                      style={{
                        fontWeight: 700,
                        color: PRIMARY,
                        fontSize: '0.95rem',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {formatRupee(item.lineTotal)}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: '0.85rem',
                      color: colors.textSecondary,
                      fontWeight: 500,
                    }}
                  >
                    Qty {item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginBottom: '8px',
                paddingTop: '4px',
              }}
            >
              <span
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  color: colors.textSecondary,
                }}
              >
                Items ({totalItems})
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '22px',
                paddingBottom: '18px',
                borderBottom: `1px solid ${colors.borderGray}`,
              }}
            >
              <span
                style={{
                  fontSize: '1.15rem',
                  fontWeight: 800,
                  color: colors.textPrimary,
                }}
              >
                Total
              </span>
              <span
                style={{
                  fontSize: '1.65rem',
                  fontWeight: 800,
                  color: PRIMARY,
                  letterSpacing: '-0.02em',
                }}
              >
                {formatRupee(totalPrice)}
              </span>
            </div>

            <button
              type="button"
              disabled={isEmpty}
              onClick={handlePlaceOrder}
              onMouseEnter={() => setPlaceHover(true)}
              onMouseLeave={() => {
                setPlaceHover(false)
                setPlaceActive(false)
              }}
              onMouseDown={() => setPlaceActive(true)}
              onMouseUp={() => setPlaceActive(false)}
              style={{
                width: '100%',
                padding: '16px 20px',
                border: 'none',
                borderRadius: '10px',
                fontSize: '1rem',
                fontWeight: 700,
                fontFamily: 'inherit',
                cursor: isEmpty ? 'not-allowed' : 'pointer',
                background: isEmpty ? '#94A3B8' : placeHover ? PRIMARY_HOVER : PRIMARY,
                color: '#fff',
                transition: `transform ${transition}, background-color ${transition}, opacity ${transition}`,
                transform:
                  isEmpty
                    ? 'scale(1)'
                    : placeActive
                      ? 'scale(0.98)'
                      : placeHover
                        ? 'scale(1.02)'
                        : 'scale(1)',
                opacity: isEmpty ? 0.75 : 1,
              }}
            >
              Place order
            </button>

            <Link
              to="/cart"
              style={{
                display: 'block',
                textAlign: 'center',
                marginTop: '14px',
                color: colors.textSecondary,
                fontWeight: 600,
                fontSize: '0.9rem',
                textDecoration: 'none',
                transition: `color ${transition}`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = PRIMARY
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = colors.textSecondary
              }}
            >
              ← Back to cart
            </Link>
          </aside>
        </div>
      )}
    </div>
  )
}
