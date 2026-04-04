import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import StorePageShell from '../../components/StorePageShell.jsx'
import { sf } from '../../theme/storefront.js'
import { retail } from '../../theme/storePageChrome.js'
import { cardShadow, transition, borderRadius } from '../../styles/storeUI.js'

export default function OrderSuccess() {
  const { id } = useParams()
  const [visible, setVisible] = useState(false)
  const [btnHover, setBtnHover] = useState(false)
  const [btnActive, setBtnActive] = useState(false)

  const orderId = id ? decodeURIComponent(id) : '—'

  useEffect(() => {
    const t = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(t)
  }, [])

  return (
    <StorePageShell
      title="Thank you"
      tagline="We've received your order and will process it shortly."
      breadcrumb={[
        { to: '/', label: 'Home' },
        { to: '/products', label: 'Products' },
        { label: 'Order confirmed' },
      ]}
    >
      <div
        style={{
          maxWidth: '480px',
          margin: '0 auto',
          textAlign: 'center',
          background: sf.pageBg,
          borderRadius,
          padding: '32px 28px 28px',
          border: `1px solid ${sf.border}`,
          boxShadow: cardShadow,
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(10px)',
          transition: `opacity ${transition}, transform ${transition}`,
        }}
      >
        <div
          style={{
            width: '56px',
            height: '56px',
            margin: '0 auto 16px',
            borderRadius: '50%',
            background: retail.orangeSoft,
            border: `2px solid ${retail.orange}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
            color: retail.orange,
            fontWeight: 800,
          }}
          aria-hidden
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={retail.orange} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <div
          style={{
            margin: '0 0 24px',
            padding: '16px 20px',
            background: sf.white,
            borderRadius: borderRadius,
            border: `1px solid ${sf.border}`,
          }}
        >
          <p
            style={{
              margin: '0 0 6px',
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: sf.textMuted,
            }}
          >
            Order ID
          </p>
          <p
            style={{
              margin: 0,
              fontSize: '1.1rem',
              fontWeight: 800,
              color: retail.orange,
              fontFamily: 'ui-monospace, monospace',
              wordBreak: 'break-all',
            }}
          >
            {orderId}
          </p>
        </div>

        <Link
          to="/products"
          onMouseEnter={() => setBtnHover(true)}
          onMouseLeave={() => {
            setBtnHover(false)
            setBtnActive(false)
          }}
          onMouseDown={() => setBtnActive(true)}
          onMouseUp={() => setBtnActive(false)}
          style={{
            display: 'inline-block',
            width: '100%',
            maxWidth: '320px',
            boxSizing: 'border-box',
            padding: '15px 24px',
            borderRadius: '12px',
            background: btnHover ? retail.orangeHover : retail.btnGradient,
            color: '#fff',
            fontWeight: 700,
            fontSize: '1rem',
            textDecoration: 'none',
            transition: `transform ${transition}, filter ${transition}`,
            transform: btnActive ? 'scale(0.98)' : btnHover ? 'scale(1.02)' : 'scale(1)',
            boxShadow: '0 4px 16px rgba(230, 81, 0, 0.28)',
          }}
        >
          Continue shopping
        </Link>
      </div>
    </StorePageShell>
  )
}
