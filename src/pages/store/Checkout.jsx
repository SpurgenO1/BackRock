import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useCart } from '../../context/CartContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { formatRupee, cardShadow, borderRadius, transition } from '../../styles/storeUI.js'
import { fk, sf } from '../../theme/storefront.js'
import { isApiConfigured, getDefaultStoreId } from '../../api/config.js'
import { listAddresses, createAddress } from '../../api/addressesApi.js'
import { postCheckout } from '../../api/checkoutApi.js'
import { ApiError } from '../../api/http.js'
import { extractList } from '../../api/normalize.js'

const CTA = fk.orange
const CTA_HOVER = fk.orangeHover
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
  border: `1px solid ${sf.border}`,
  outline: 'none',
  transition: `border-color ${transition}, box-shadow ${transition}`,
  backgroundColor: sf.white,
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
          color: sf.text,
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
          borderColor: error ? '#F87171' : focused ? fk.blue : sf.border,
          boxShadow: focused ? '0 0 0 3px rgba(40, 116, 240, 0.2)' : 'none',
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
  const { me, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const api = isApiConfigured()
  const storeId = getDefaultStoreId()

  const [mounted, setMounted] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [pincode, setPincode] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [placeHover, setPlaceHover] = useState(false)
  const [placeActive, setPlaceActive] = useState(false)
  const [coupon, setCoupon] = useState('')
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [checkoutError, setCheckoutError] = useState('')
  const [apiSubmitting, setApiSubmitting] = useState(false)

  const showCoupon =
    !api ||
    (!me?.is_b2b || me?.user_may_use_retail_coupons !== false)

  const addrQ = useQuery({
    queryKey: ['addresses'],
    queryFn: () => listAddresses(),
    enabled: api && isAuthenticated,
  })

  const addresses = useMemo(
    () => (addrQ.data ? extractList(addrQ.data) : []),
    [addrQ.data],
  )

  useEffect(() => {
    const t = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(t)
  }, [])

  const validate = useCallback(() => {
    const next = {}
    const usingSaved = api && isAuthenticated && selectedAddressId
    if (!usingSaved) {
      if (!name.trim()) next.name = 'Name is required'
      if (!phone.trim()) next.phone = 'Phone is required'
      if (!city.trim()) next.city = 'City is required'
      if (!pincode.trim()) next.pincode = 'Pincode is required'
    }
    setFieldErrors(next)
    return Object.keys(next).length === 0
  }, [api, isAuthenticated, selectedAddressId, name, phone, city, pincode])

  const createAddrMut = useMutation({
    mutationFn: () =>
      createAddress({
        full_name: name.trim(),
        phone: phone.trim(),
        city: city.trim(),
        postal_code: pincode.trim(),
      }),
  })

  const handlePlaceOrder = useCallback(async () => {
    if (!cartItems?.length) return
    setCheckoutError('')

    if (!api) {
      if (!validate()) {
        window.alert('Please complete your shipping address before placing the order.')
        return
      }
      const id = generateOrderId()
      clearCart()
      navigate(`/order-success/${encodeURIComponent(id)}`, { replace: true })
      return
    }

    if (!validate()) {
      window.alert('Please complete your shipping address before placing the order.')
      return
    }

    setApiSubmitting(true)
    try {
      let shippingAddressId = selectedAddressId ? Number(selectedAddressId) || selectedAddressId : null

      if (isAuthenticated && !shippingAddressId) {
        const created = await createAddrMut.mutateAsync()
        shippingAddressId = created?.id ?? created?.pk ?? null
      }

      const body = {
        store: storeId ?? undefined,
        shipping_address_id: shippingAddressId ?? undefined,
        shipping_address:
          !shippingAddressId
            ? {
                full_name: name.trim(),
                phone: phone.trim(),
                city: city.trim(),
                postal_code: pincode.trim(),
              }
            : undefined,
        coupon_code:
          showCoupon && coupon.trim() ? coupon.trim() : undefined,
      }

      const idem =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `idem_${Date.now()}_${Math.random().toString(36).slice(2)}`

      const data = await postCheckout(body, { idempotencyKey: idem })
      const orderRef =
        data?.order_number ?? data?.number ?? data?.id ?? data?.pk ?? generateOrderId()
      clearCart()
      navigate(`/order-success/${encodeURIComponent(String(orderRef))}`, { replace: true })
    } catch (e) {
      let msg = 'Checkout failed'
      if (e instanceof ApiError && e.payload && typeof e.payload === 'object') {
        const p = /** @type {Record<string, unknown>} */ (e.payload)
        msg = typeof p.detail === 'string' ? p.detail : JSON.stringify(p)
      } else if (e instanceof Error) msg = e.message
      setCheckoutError(msg)
    } finally {
      setApiSubmitting(false)
    }
  }, [
    api,
    cartItems?.length,
    validate,
    clearCart,
    navigate,
    isAuthenticated,
    selectedAddressId,
    storeId,
    name,
    phone,
    city,
    pincode,
    coupon,
    showCoupon,
    createAddrMut,
  ])

  const isEmpty = !cartItems?.length

  const lineItems = useMemo(
    () =>
      (cartItems || []).map((item) => ({
        ...item,
        lineTotal: (item.price || 0) * (item.quantity || 0),
      })),
    [cartItems],
  )

  const pageOpacity = mounted ? 1 : 0

  const cardStyle = {
    background: sf.white,
    borderRadius,
    padding: '22px 20px 24px',
    border: `1px solid ${sf.border}`,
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
          color: sf.text,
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
          color: sf.textMuted,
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
            background: sf.white,
            borderRadius,
            border: `1px solid ${sf.border}`,
            boxShadow: cardShadow,
          }}
        >
          <p
            style={{
              margin: '0 0 24px',
              fontSize: '1.2rem',
              fontWeight: 600,
              color: sf.text,
            }}
          >
            Your cart is empty 🛒
          </p>
          <Link
            to="/products"
            style={{
              display: 'inline-block',
              background: CTA,
              color: '#fff',
              fontWeight: 600,
              textDecoration: 'none',
              padding: '14px 28px',
              borderRadius: '10px',
              transition: `transform ${transition}, background-color ${transition}`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = CTA_HOVER
              e.currentTarget.style.transform = 'scale(1.02)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = CTA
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
                color: sf.text,
              }}
            >
              Shipping address
            </h2>

            {api && isAuthenticated && addresses.length > 0 ? (
              <div style={{ marginBottom: '20px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    marginBottom: '8px',
                  }}
                >
                  Saved address
                </label>
                <select
                  value={selectedAddressId}
                  onChange={(e) => setSelectedAddressId(e.target.value)}
                  style={{ ...inputBase, marginBottom: '16px' }}
                >
                  <option value="">Enter new address below</option>
                  {addresses.map((a) => {
                    const aid = a.id ?? a.pk
                    const label = [a.full_name, a.city].filter(Boolean).join(' · ') || String(aid)
                    return (
                      <option key={String(aid)} value={String(aid)}>
                        {label}
                      </option>
                    )
                  })}
                </select>
              </div>
            ) : null}

            <FormField
              id="checkout-name"
              label="Name"
              value={name}
              onChange={setName}
              error={fieldErrors.name}
              placeholder="Full name"
              autoComplete="name"
              required={!(api && isAuthenticated && selectedAddressId)}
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
              required={!(api && isAuthenticated && selectedAddressId)}
            />
            <FormField
              id="checkout-city"
              label="City"
              value={city}
              onChange={setCity}
              error={fieldErrors.city}
              placeholder="City"
              autoComplete="address-level2"
              required={!(api && isAuthenticated && selectedAddressId)}
            />
            <FormField
              id="checkout-pincode"
              label="Pincode"
              value={pincode}
              onChange={setPincode}
              error={fieldErrors.pincode}
              placeholder="Postal code"
              autoComplete="postal-code"
              required={!(api && isAuthenticated && selectedAddressId)}
            />

            {showCoupon ? (
              <FormField
                id="checkout-coupon"
                label="Coupon code"
                value={coupon}
                onChange={setCoupon}
                placeholder="Optional"
                required={false}
              />
            ) : (
              <p
                style={{
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: sf.textMuted,
                  marginBottom: '12px',
                }}
              >
                B2B account — retail coupons are hidden.
              </p>
            )}

            {checkoutError ? (
              <p style={{ color: '#B91C1C', fontSize: '0.9rem', fontWeight: 600 }}>{checkoutError}</p>
            ) : null}

            <p
              style={{
                margin: '8px 0 0',
                fontSize: '0.8rem',
                color: sf.textMuted,
                lineHeight: 1.5,
              }}
            >
              {api
                ? `API checkout${storeId ? ` · store ${storeId}` : ''}. Idempotency-Key sent per request.`
                : 'Demo checkout — payment and carrier integration are not connected.'}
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
                color: sf.text,
              }}
            >
              Order summary
            </h2>

            {me?.is_b2b ? (
              <p
                style={{
                  margin: '0 0 16px',
                  padding: '12px 14px',
                  background: sf.pageBg,
                  borderRadius: '10px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: sf.text,
                  border: `1px solid ${sf.border}`,
                }}
              >
                B2B pricing applied
              </p>
            ) : null}

            <div
              style={{
                borderRadius: '10px',
                border: `1px solid ${sf.border}`,
                overflow: 'hidden',
                marginBottom: '20px',
              }}
            >
              {lineItems.map((item, index) => (
                <div
                  key={String(item.lineId ?? item.id)}
                  style={{
                    padding: '14px 16px',
                    borderBottom:
                      index < lineItems.length - 1
                        ? `1px solid ${sf.border}`
                        : 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    background: sf.white,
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
                        color: sf.text,
                        fontSize: '0.95rem',
                        lineHeight: 1.35,
                      }}
                    >
                      {item.name}
                    </span>
                    <span
                      style={{
                        fontWeight: 700,
                        color: fk.text,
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
                      color: sf.textMuted,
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
                  color: sf.textMuted,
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
                borderBottom: `1px solid ${sf.border}`,
              }}
            >
              <span
                style={{
                  fontSize: '1.15rem',
                  fontWeight: 800,
                  color: sf.text,
                }}
              >
                Total
              </span>
              <span
                style={{
                  fontSize: '1.65rem',
                  fontWeight: 800,
                  color: fk.text,
                  letterSpacing: '-0.02em',
                }}
              >
                {formatRupee(totalPrice)}
              </span>
            </div>

            <button
              type="button"
              disabled={isEmpty || apiSubmitting}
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
                cursor: isEmpty || apiSubmitting ? 'not-allowed' : 'pointer',
                background: isEmpty || apiSubmitting ? '#94A3B8' : placeHover ? CTA_HOVER : CTA,
                color: '#fff',
                transition: `transform ${transition}, background-color ${transition}, opacity ${transition}`,
                transform:
                  isEmpty || apiSubmitting
                    ? 'scale(1)'
                    : placeActive
                      ? 'scale(0.98)'
                      : placeHover
                        ? 'scale(1.02)'
                        : 'scale(1)',
                opacity: isEmpty || apiSubmitting ? 0.75 : 1,
              }}
            >
              {apiSubmitting ? 'Placing order…' : 'Place order'}
            </button>

            <Link
              to="/cart"
              style={{
                display: 'block',
                textAlign: 'center',
                marginTop: '14px',
                color: sf.textMuted,
                fontWeight: 600,
                fontSize: '0.9rem',
                textDecoration: 'none',
                transition: `color ${transition}`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = fk.blue
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = sf.textMuted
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
