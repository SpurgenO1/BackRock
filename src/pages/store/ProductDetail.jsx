import { useState, useRef, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { products } from '../../utils/data.js'
import { theme, formatRupee, cardShadow, transition, borderRadiusSm } from '../../styles/storeUI.js'
import { getAvailabilityInfo } from '../../utils/availability.js'
import { colors } from '../../theme/colors.js'
import { useCart } from '../../context/CartContext.jsx'
import { Reveal } from '../../components/motion/index.js'

const detailCard = {
  ...theme.card,
  padding: '24px 22px 28px',
  maxWidth: '600px',
  margin: '0 auto',
  boxShadow: cardShadow,
}

const availabilityBanner = (info) => ({
  padding: '14px 18px',
  borderRadius: borderRadiusSm,
  background: info.background,
  color: info.color,
  fontWeight: 600,
  fontSize: '0.95rem',
  marginBottom: '24px',
  border: `1px solid ${colors.borderGray}`,
})

export default function ProductDetail() {
  const { id } = useParams()
  const product = products.find((p) => String(p.id) === String(id))
  const info = product ? getAvailabilityInfo(product.type) : null
  const { addToCart } = useCart()
  const mediaRef = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: mediaRef,
    offset: ['start end', 'end start'],
  })
  const mediaParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    [reduce ? 0 : 18, reduce ? 0 : -18]
  )

  const [addedFlash, setAddedFlash] = useState(false)
  const [btnHover, setBtnHover] = useState(false)
  const [btnActive, setBtnActive] = useState(false)
  const hideTimer = useRef(null)

  useEffect(() => {
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current)
    }
  }, [])

  const showAddedMessage = () => {
    setAddedFlash(true)
    if (hideTimer.current) clearTimeout(hideTimer.current)
    hideTimer.current = setTimeout(() => setAddedFlash(false), 2800)
  }

  const handleAddToCart = () => {
    if (!product) return
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
    })
    showAddedMessage()
  }

  const handlePrimaryAction = () => {
    if (!product) return
    if (product.type === 'custom_order') {
      window.alert('Thanks! We will contact you about your custom design.')
      return
    }
    handleAddToCart()
  }

  const addButtonStyle = {
    background: btnHover ? colors.primaryBlueHover : colors.primaryBlue,
    color: '#fff',
    border: 'none',
    borderRadius: borderRadiusSm,
    padding: '15px 22px',
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: 600,
    fontFamily: 'inherit',
    width: '100%',
    boxShadow: btnHover
      ? '0 6px 20px rgba(37, 99, 235, 0.35)'
      : '0 2px 10px rgba(37, 99, 235, 0.2)',
    transition: `transform ${transition}, background-color ${transition}, box-shadow ${transition}`,
    transform: btnActive ? 'scale(0.98)' : btnHover ? 'scale(1.02)' : 'scale(1)',
  }

  return (
    <div style={theme.pageContainer}>
      <Reveal y={12} amount={0.3}>
        <Link
          to="/products"
          style={{
            color: colors.darkGray,
            textDecoration: 'none',
            fontSize: '0.9rem',
            fontWeight: 600,
            display: 'inline-block',
            marginBottom: '22px',
            transition: `color ${transition}`,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = colors.primaryBlue
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = colors.darkGray
          }}
        >
          ← Back to shop
        </Link>
      </Reveal>

      {!product ? (
        <Reveal amount={0.25}>
          <div
            style={{
              ...theme.card,
              maxWidth: '480px',
              margin: '0 auto',
              textAlign: 'center',
              padding: '40px 24px',
            }}
          >
            <p style={{ color: colors.textSecondary, fontSize: '1.05rem', margin: 0 }}>
              No product found for this id.
            </p>
            <Link
              to="/products"
              style={{
                ...theme.buttonPrimary,
                marginTop: '20px',
                display: 'inline-block',
              }}
            >
              Browse products
            </Link>
          </div>
        </Reveal>
      ) : (
        <Reveal y={26} amount={0.15}>
          <div style={detailCard}>
          <div
            ref={mediaRef}
            style={{
              height: '220px',
              borderRadius: borderRadiusSm,
              overflow: 'hidden',
              marginBottom: '28px',
              border: `1px solid ${colors.borderGray}`,
            }}
          >
            <motion.div
              style={{
                height: '100%',
                background: `linear-gradient(160deg, ${colors.bgLight} 0%, ${colors.borderGray} 55%, ${colors.borderGray} 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: colors.textSecondary,
                fontSize: '3.5rem',
                fontWeight: 700,
                y: mediaParallaxY,
                willChange: reduce ? 'auto' : 'transform',
              }}
              aria-hidden
            >
              {product.name.trim().charAt(0).toUpperCase()}
            </motion.div>
          </div>

          <h1
            style={{
              margin: '0 0 14px',
              fontSize: '2rem',
              fontWeight: 700,
              color: colors.textPrimary,
              letterSpacing: '-0.03em',
              lineHeight: 1.2,
            }}
          >
            {product.name}
          </h1>

          <p
            style={{
              margin: '0 0 22px',
              fontSize: '1.85rem',
              fontWeight: 800,
              color: colors.primaryBlue,
              letterSpacing: '-0.02em',
            }}
          >
            {formatRupee(product.price)}
          </p>

          <div style={availabilityBanner(info)} role="status">
            {info.label}
          </div>

          {product.type === 'print_on_demand' && (
            <p
              style={{
                margin: '0 0 22px',
                color: colors.textSecondary,
                fontSize: '0.95rem',
                lineHeight: 1.55,
              }}
            >
              This item is printed when you order. Expect shipping in{' '}
              <strong style={{ color: colors.textPrimary }}>
                3–5 business days
              </strong>{' '}
              after purchase.
            </p>
          )}

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              marginTop: '10px',
            }}
          >
            {(product.type === 'in_stock' || product.type === 'print_on_demand') && (
              <>
                <button
                  type="button"
                  onClick={handlePrimaryAction}
                  onMouseEnter={() => setBtnHover(true)}
                  onMouseLeave={() => {
                    setBtnHover(false)
                    setBtnActive(false)
                  }}
                  onMouseDown={() => setBtnActive(true)}
                  onMouseUp={() => setBtnActive(false)}
                  style={addButtonStyle}
                >
                  Add to Cart
                </button>
                <div
                  role="status"
                  aria-live="polite"
                  style={{
                    minHeight: '24px',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    color: colors.primaryBlue,
                    textAlign: 'center',
                    opacity: addedFlash ? 1 : 0,
                    transform: addedFlash ? 'translateY(0)' : 'translateY(-4px)',
                    transition: `opacity ${transition}, transform ${transition}`,
                  }}
                >
                  {addedFlash ? 'Added to cart ✓' : '\u00a0'}
                </div>
              </>
            )}

            {product.type === 'custom_order' && (
              <button
                type="button"
                onClick={handlePrimaryAction}
                onMouseEnter={() => setBtnHover(true)}
                onMouseLeave={() => {
                  setBtnHover(false)
                  setBtnActive(false)
                }}
                onMouseDown={() => setBtnActive(true)}
                onMouseUp={() => setBtnActive(false)}
                style={addButtonStyle}
              >
                Request Custom Design
              </button>
            )}
          </div>
        </div>
        </Reveal>
      )}
    </div>
  )
}
