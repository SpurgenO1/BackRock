import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext.jsx'
import { formatRupee, cardShadow, borderRadius, transition } from '../../styles/storeUI.js'
import { fk, sf } from '../../theme/storefront.js'

const CTA = fk.orange
const CTA_HOVER = fk.orangeHover
const GAP = '18px'
const PAD = '18px'

function EmptyCartCTA() {
  const [hover, setHover] = useState(false)
  const [active, setActive] = useState(false)

  return (
    <div
      style={{
        textAlign: 'center',
        padding: '48px 24px',
        background: sf.white,
        borderRadius,
        boxShadow: cardShadow,
        border: `1px solid ${sf.border}`,
      }}
    >
      <p
        style={{
          margin: '0 0 24px',
          fontSize: '1.25rem',
          fontWeight: 600,
          color: sf.text,
        }}
      >
        Your cart is empty 🛒
      </p>
      <Link
        to="/products"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => {
          setHover(false)
          setActive(false)
        }}
        onMouseDown={() => setActive(true)}
        onMouseUp={() => setActive(false)}
        style={{
          ...btnBase,
          background: hover ? CTA_HOVER : CTA,
          color: '#fff',
          textDecoration: 'none',
          display: 'inline-block',
          transform: active ? 'scale(0.97)' : hover ? 'scale(1.02)' : 'scale(1)',
        }}
      >
        Go to Products
      </Link>
    </div>
  )
}

const btnBase = {
  border: 'none',
  borderRadius: '10px',
  padding: '12px 20px',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: '0.9rem',
  fontFamily: 'inherit',
  transition: `transform ${transition}, background-color ${transition}, box-shadow ${transition}`,
}

function ActionButton({ children, onClick, disabled, variant = 'primary', style = {} }) {
  const [hover, setHover] = useState(false)
  const [active, setActive] = useState(false)

  const isPrimary = variant === 'primary'
  const bg = isPrimary
    ? hover
      ? CTA_HOVER
      : CTA
    : 'transparent'
  const color = isPrimary ? '#fff' : sf.text
  const border = isPrimary ? 'none' : `1px solid ${sf.border}`

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => {
        setHover(false)
        setActive(false)
      }}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
      style={{
        ...btnBase,
        background: disabled ? '#94A3B8' : bg,
        color,
        border: disabled ? 'none' : border,
        transform: active && !disabled ? 'scale(0.97)' : hover && !disabled ? 'scale(1.02)' : 'scale(1)',
        opacity: disabled ? 0.7 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        ...style,
      }}
    >
      {children}
    </button>
  )
}

function IconQtyButton({ children, onClick, disabled, ariaLabel }) {
  const [hover, setHover] = useState(false)
  const [active, setActive] = useState(false)

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => {
        setHover(false)
        setActive(false)
      }}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
      style={{
        width: '40px',
        height: '40px',
        borderRadius: '10px',
        border: `1px solid ${sf.border}`,
        background: hover ? sf.hoverGray : sf.white,
        color: sf.text,
        fontSize: '1.1rem',
        fontWeight: 700,
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: `transform ${transition}, background-color ${transition}`,
        transform: active && !disabled ? 'scale(0.95)' : hover && !disabled ? 'scale(1.05)' : 'scale(1)',
        opacity: disabled ? 0.45 : 1,
        lineHeight: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'inherit',
      }}
    >
      {children}
    </button>
  )
}

export default function Cart() {
  const {
    cartItems,
    removeFromCart,
    incrementQuantity,
    decrementQuantity,
    totalPrice,
    totalItems,
    cartLoading,
  } = useCart()
  const navigate = useNavigate()

  const isEmpty = !cartItems || cartItems.length === 0

  if (cartLoading) {
    return (
      <div
        style={{
          maxWidth: '920px',
          margin: '0 auto',
          padding: '48px 20px',
          textAlign: 'center',
          color: sf.textMuted,
          fontWeight: 600,
        }}
      >
        Loading cart…
      </div>
    )
  }

  return (
    <>
      <style>{`
        @keyframes cartItemFadeIn {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .cart-item-animate {
          animation: cartItemFadeIn 0.4s ease forwards;
        }
        .cart-item-card-hover {
          transition: transform ${transition}, box-shadow ${transition};
        }
        .cart-item-card-hover:hover {
          transform: scale(1.01);
          box-shadow: 0 8px 24px rgba(0,0,0,0.12);
        }
      `}</style>

      <div
        style={{
          maxWidth: '920px',
          margin: '0 auto',
          padding: `${PAD} 12px 40px`,
          boxSizing: 'border-box',
        }}
      >
        <h1
          style={{
            margin: '0 0 8px',
            fontSize: '1.85rem',
            fontWeight: 700,
            color: sf.text,
            letterSpacing: '-0.03em',
            textAlign: 'center',
          }}
        >
          Your cart
        </h1>
        <p
          style={{
            margin: '0 0 28px',
            textAlign: 'center',
            color: sf.textMuted,
            fontSize: '0.95rem',
          }}
        >
          {isEmpty
            ? 'Add items from the shop to see them here.'
            : `${totalItems} item${totalItems === 1 ? '' : 's'} in your cart`}
        </p>

        {isEmpty ? (
          <EmptyCartCTA />
        ) : (
          <>
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: GAP,
              }}
            >
              {cartItems.map((item, index) => {
                const lineTotal = (item.price || 0) * (item.quantity || 0)

                return (
                  <li
                    key={String(item.lineId ?? item.id)}
                    className="cart-item-animate cart-item-card-hover"
                    style={{
                      background: sf.white,
                      borderRadius,
                      boxShadow: cardShadow,
                      padding: PAD,
                      border: `1px solid ${sf.border}`,
                      animationDelay: `${index * 0.07}s`,
                      opacity: 0,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '16px',
                      }}
                    >
                      <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                        <h2
                          style={{
                            margin: '0 0 6px',
                            fontSize: '1.1rem',
                            fontWeight: 700,
                            color: sf.text,
                          }}
                        >
                          {item.name}
                        </h2>
                        <p
                          style={{
                            margin: 0,
                            fontSize: '1rem',
                            fontWeight: 600,
                            color: sf.textMuted,
                          }}
                        >
                          {formatRupee(item.price)} each ·{' '}
                          <span style={{ color: fk.blue, fontWeight: 700 }}>
                            {formatRupee(lineTotal)}
                          </span>{' '}
                          line total
                        </p>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            background: sf.pageBg,
                            padding: '8px 12px',
                            borderRadius: '12px',
                            border: `1px solid ${sf.border}`,
                          }}
                        >
                          <IconQtyButton
                            ariaLabel={
                              (item.quantity || 0) <= 1
                                ? 'Remove item from cart'
                                : 'Decrease quantity'
                            }
                            onClick={() => decrementQuantity(item.id)}
                          >
                            −
                          </IconQtyButton>
                          <span
                            style={{
                              minWidth: '28px',
                              textAlign: 'center',
                              fontWeight: 700,
                              fontSize: '1rem',
                              color: sf.text,
                            }}
                          >
                            {item.quantity}
                          </span>
                          <IconQtyButton
                            ariaLabel="Increase quantity"
                            onClick={() => incrementQuantity(item.id)}
                          >
                            +
                          </IconQtyButton>
                        </div>

                        <ActionButton
                          variant="secondary"
                          onClick={() => removeFromCart(item.id)}
                          style={{ padding: '10px 14px' }}
                        >
                          Remove
                        </ActionButton>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            <div
              style={{
                marginTop: GAP,
                padding: PAD,
                background: sf.white,
                borderRadius,
                boxShadow: cardShadow,
                border: `1px solid ${sf.border}`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                }}
              >
                <div>
                  <p
                    style={{
                      margin: '0 0 4px',
                      fontSize: '0.9rem',
                      color: sf.textMuted,
                      fontWeight: 600,
                    }}
                  >
                    Total
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: '1.85rem',
                      fontWeight: 800,
                      color: fk.text,
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {formatRupee(totalPrice)}
                  </p>
                </div>
                <ActionButton
                  onClick={() => {
                    if (isEmpty || totalItems < 1) return
                    navigate('/checkout')
                  }}
                  disabled={isEmpty || totalItems < 1}
                  style={{ padding: '14px 28px', fontSize: '1rem' }}
                >
                  Proceed to Checkout
                </ActionButton>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  )
}
