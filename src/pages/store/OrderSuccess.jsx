import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { colors } from '../../theme/colors.js'
import { cardShadow, transition, borderRadius } from '../../styles/storeUI.js'

const PRIMARY = colors.primaryBlue
const PRIMARY_HOVER = colors.primaryBlueHover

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
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px 56px',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          maxWidth: '520px',
          width: '100%',
          textAlign: 'center',
          background: colors.white,
          borderRadius,
          padding: '44px 32px 40px',
          border: `1px solid ${colors.borderGray}`,
          boxShadow: cardShadow,
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(12px)',
          transition: `opacity ${transition}, transform ${transition}`,
        }}
      >
        <p
          style={{
            margin: '0 0 12px',
            fontSize: '3rem',
            lineHeight: 1,
          }}
          aria-hidden
        >
          🎉
        </p>
        <h1
          style={{
            margin: '0 0 12px',
            fontSize: '1.75rem',
            fontWeight: 800,
            color: colors.textPrimary,
            letterSpacing: '-0.03em',
          }}
        >
          Thank you for your order
        </h1>
        <p
          style={{
            margin: '0 0 28px',
            fontSize: '1.05rem',
            color: colors.textSecondary,
            lineHeight: 1.55,
          }}
        >
          We’ve received your order and will process it shortly.
        </p>

        <div
          style={{
            margin: '0 0 28px',
            padding: '16px 20px',
            background: colors.bgLight,
            borderRadius: borderRadius,
            border: `1px solid ${colors.borderGray}`,
          }}
        >
          <p
            style={{
              margin: '0 0 6px',
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: colors.textSecondary,
            }}
          >
            Order ID
          </p>
          <p
            style={{
              margin: 0,
              fontSize: '1.15rem',
              fontWeight: 800,
              color: PRIMARY,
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
            borderRadius: borderRadius,
            background: btnHover ? PRIMARY_HOVER : PRIMARY,
            color: '#fff',
            fontWeight: 700,
            fontSize: '1rem',
            textDecoration: 'none',
            transition: `transform ${transition}, background-color ${transition}`,
            transform: btnActive ? 'scale(0.98)' : btnHover ? 'scale(1.02)' : 'scale(1)',
          }}
        >
          Continue shopping
        </Link>
      </div>
    </div>
  )
}
