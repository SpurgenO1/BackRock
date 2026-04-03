import { useState, useRef, useEffect, useMemo } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { products } from '../../utils/data.js'
import { theme, formatRupee, cardShadow, transition, borderRadiusSm } from '../../styles/storeUI.js'
import { getAvailabilityInfo } from '../../utils/availability.js'
import { fk, sf } from '../../theme/storefront.js'
import { useCart } from '../../context/CartContext.jsx'
import { Reveal } from '../../components/motion/index.js'
import { getDefaultStoreId, isApiConfigured } from '../../api/config.js'
import { getProduct, listVariants } from '../../api/catalog.js'
import { mapVariantFromApi, mapProductFromApi, availabilityToType } from '../../api/catalogMappers.js'
import { extractList } from '../../api/normalize.js'
import { resolvePricing } from '../../api/pricing.js'
import { useAuth } from '../../context/AuthContext.jsx'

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
  border: `1px solid ${info.border}`,
})

function pickPriceFromResolve(p) {
  if (!p || typeof p !== 'object') return null
  const o = /** @type {Record<string, unknown>} */ (p)
  const n = Number(
    o.unit_price ?? o.price ?? o.effective_price ?? o.total ?? o.retail_price ?? NaN,
  )
  return Number.isFinite(n) ? n : null
}

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { me } = useAuth()
  const api = isApiConfigured()
  const storeId = getDefaultStoreId()

  const productQ = useQuery({
    queryKey: ['product', id],
    queryFn: () => getProduct(id),
    enabled: api && Boolean(id),
  })

  const variantsQ = useQuery({
    queryKey: ['variants', { product: id }],
    queryFn: () => listVariants({ product: id, page_size: 200 }),
    enabled: api && Boolean(id),
  })

  const apiProduct = useMemo(() => {
    if (!api || !productQ.data) return null
    return mapProductFromApi(/** @type {Record<string, unknown>} */ (productQ.data))
  }, [api, productQ.data])

  const variants = useMemo(() => {
    if (!api || !variantsQ.data) return []
    return extractList(variantsQ.data).map((v) =>
      mapVariantFromApi(/** @type {Record<string, unknown>} */ (v)),
    )
  }, [api, variantsQ.data])

  const [userPick, setUserPick] = useState(null)

  const fallbackVariantId = useMemo(() => {
    if (!api || !productQ.data) return null
    const o = /** @type {Record<string, unknown>} */ (productQ.data)
    return o.default_variant ?? o.default_variant_id ?? o.primary_variant ?? null
  }, [api, productQ.data])

  const selectedVariantId = useMemo(() => {
    if (
      userPick != null &&
      variants.some((v) => String(v.id) === String(userPick))
    ) {
      return userPick
    }
    if (variants.length) return variants[0].id
    if (fallbackVariantId != null) return fallbackVariantId
    if (api && id) return Number(id) || id
    return null
  }, [userPick, variants, fallbackVariantId, api, id])

  const selectedVariant = variants.find((v) => String(v.id) === String(selectedVariantId)) || null
  const selectedVariantListPrice = selectedVariant?.price

  const pricingQ = useQuery({
    queryKey: ['pricing', selectedVariantId, storeId],
    queryFn: () =>
      resolvePricing({
        variant: /** @type {string|number} */ (selectedVariantId),
        store: storeId ?? undefined,
      }),
    enabled: api && selectedVariantId != null,
  })

  const staticProduct = !api ? products.find((p) => String(p.id) === String(id)) : null

  const product = apiProduct || staticProduct
  const variantForType = selectedVariant || null
  const type = api
    ? variantForType?.type ||
      apiProduct?.type ||
      availabilityToType(
        /** @type {string|undefined} */ (
          productQ.data &&
          typeof productQ.data === 'object' &&
          (/** @type {Record<string, unknown>} */ (productQ.data).availability_type)
        ),
      )
    : staticProduct?.type

  const info = product ? getAvailabilityInfo(type || 'in_stock') : null

  const apiProductPrice = apiProduct?.price
  const staticProductPrice = staticProduct?.price

  let displayPrice = staticProductPrice ?? 0
  if (api && selectedVariantId != null) {
    const r = pickPriceFromResolve(pricingQ.data)
    displayPrice = r != null ? r : selectedVariantListPrice ?? apiProductPrice ?? 0
  }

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
    [reduce ? 0 : 18, reduce ? 0 : -18],
  )

  const [addedFlash, setAddedFlash] = useState(false)
  const [btnHover, setBtnHover] = useState(false)
  const [btnActive, setBtnActive] = useState(false)
  const [buyNowHover, setBuyNowHover] = useState(false)
  const [buyNowActive, setBuyNowActive] = useState(false)
  const [customNote, setCustomNote] = useState('')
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
    const variantId = api ? selectedVariantId : product.id
    if (api && variantId == null) return
    addToCart({
      id: variantId,
      variantId,
      name: api
        ? `${apiProduct?.name ?? 'Item'}${selectedVariant?.sku ? ` · ${selectedVariant.sku}` : ''}`
        : product.name,
      price: displayPrice,
      quantity: 1,
      ...(type === 'custom_order' && customNote.trim()
        ? { design_notes: customNote.trim() }
        : {}),
    })
    showAddedMessage()
  }

  const handleBuyNow = () => {
    if (api && selectedVariantId == null) return
    handleAddToCart()
    navigate('/checkout')
  }

  const handlePrimaryAction = () => {
    if (!product) return
    if (type === 'custom_order') {
      if (!customNote.trim()) {
        window.alert('Please describe your design or specs before continuing.')
        return
      }
      handleAddToCart()
      return
    }
    handleAddToCart()
  }

  const addButtonStyle = {
    background: btnHover ? fk.orangeHover : fk.orange,
    color: sf.white,
    border: 'none',
    borderRadius: borderRadiusSm,
    padding: '15px 22px',
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: 600,
    fontFamily: 'inherit',
    width: '100%',
    boxShadow: btnHover ? '0 4px 14px rgba(0, 0, 0, 0.12)' : '0 1px 3px rgba(0, 0, 0, 0.08)',
    transition: `transform ${transition}, background-color ${transition}, box-shadow ${transition}`,
    transform: btnActive ? 'scale(0.98)' : btnHover ? 'scale(1.01)' : 'scale(1)',
  }

  const loading = api && (productQ.isLoading || variantsQ.isLoading)

  if (api && productQ.isError) {
    return (
      <div style={theme.pageContainer}>
        <Link to="/products" style={{ color: sf.textMuted, fontWeight: 600 }}>
          ← Back to shop
        </Link>
        <p style={{ color: '#B91C1C', marginTop: '24px' }}>Product could not be loaded.</p>
      </div>
    )
  }

  return (
    <div style={theme.pageContainer}>
      <Reveal y={12} amount={0.3}>
        <Link
          to="/products"
          style={{
            color: sf.textMuted,
            textDecoration: 'none',
            fontSize: '0.9rem',
            fontWeight: 600,
            display: 'inline-block',
            marginBottom: '22px',
            transition: `color ${transition}`,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = sf.accentBlue
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = sf.textMuted
          }}
        >
          ← Back to shop
        </Link>
      </Reveal>

      {loading ? (
        <p style={{ color: sf.textMuted }}>Loading product…</p>
      ) : !product ? (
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
            <p style={{ color: sf.textMuted, fontSize: '1.05rem', margin: 0 }}>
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
                border: `1px solid ${sf.border}`,
              }}
            >
              {api && apiProduct?.image ? (
                <img
                  src={String(apiProduct.image)}
                  alt=""
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <motion.div
                  style={{
                    height: '100%',
                    background: sf.imageBg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: sf.textMuted,
                    fontSize: '3.5rem',
                    fontWeight: 700,
                    y: mediaParallaxY,
                    willChange: reduce ? 'auto' : 'transform',
                  }}
                  aria-hidden
                >
                  {String(product.name).trim().charAt(0).toUpperCase()}
                </motion.div>
              )}
            </div>

            <h1
              style={{
                margin: '0 0 14px',
                fontSize: '2rem',
                fontWeight: 700,
                color: sf.text,
                letterSpacing: '-0.03em',
                lineHeight: 1.2,
              }}
            >
              {product.name}
            </h1>

            {api && variants.length > 1 ? (
              <label style={{ display: 'block', marginBottom: '16px', fontSize: '0.85rem', fontWeight: 700 }}>
                Variant
                <select
                  value={String(selectedVariantId ?? '')}
                  onChange={(e) =>
                    setUserPick(
                      e.target.value ? Number(e.target.value) || e.target.value : null,
                    )
                  }
                  style={{
                    display: 'block',
                    width: '100%',
                    marginTop: '8px',
                    padding: '12px',
                    fontFamily: 'inherit',
                    border: `1px solid ${sf.border}`,
                  }}
                >
                  {variants.map((v) => (
                    <option key={String(v.id)} value={String(v.id)}>
                      {v.name} {v.sku ? `(${v.sku})` : ''}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            <p
              style={{
                margin: '0 0 22px',
                fontSize: '1.85rem',
                fontWeight: 800,
                color: sf.text,
                letterSpacing: '-0.02em',
              }}
            >
              {pricingQ.isFetching && api ? '…' : formatRupee(displayPrice)}
            </p>

            {me?.is_b2b ? (
              <p
                style={{
                  margin: '0 0 16px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: sf.textMuted,
                }}
              >
                B2B pricing{me?.user_may_use_retail_coupons === false ? ' — retail coupons hidden' : ''}
              </p>
            ) : null}

            {info ? (
              <div style={availabilityBanner(info)} role="status">
                {info.label}
              </div>
            ) : null}

            {type === 'print_on_demand' && (
              <p
                style={{
                  margin: '0 0 22px',
                  color: sf.textMuted,
                  fontSize: '0.95rem',
                  lineHeight: 1.55,
                }}
              >
                This item is printed when you order. Expect shipping in{' '}
                <strong style={{ color: sf.text }}>3–5 business days</strong> after purchase.
              </p>
            )}

            {type === 'custom_order' && (
              <div style={{ marginBottom: '20px' }}>
                <label
                  htmlFor="br-custom-spec"
                  style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '8px' }}
                >
                  Design / specs
                </label>
                <textarea
                  id="br-custom-spec"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  rows={4}
                  placeholder="Describe case model, finish, artwork, or partner requirements."
                  style={{
                    width: '100%',
                    padding: '12px',
                    fontFamily: 'inherit',
                    border: `1px solid ${sf.border}`,
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            )}

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                marginTop: '10px',
              }}
            >
              {(type === 'in_stock' || type === 'print_on_demand') && (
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
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    onMouseEnter={() => setBuyNowHover(true)}
                    onMouseLeave={() => {
                      setBuyNowHover(false)
                      setBuyNowActive(false)
                    }}
                    onMouseDown={() => setBuyNowActive(true)}
                    onMouseUp={() => setBuyNowActive(false)}
                    style={{
                      ...addButtonStyle,
                      background: buyNowHover ? sf.hoverGray : sf.white,
                      color: sf.text,
                      border: `1px solid ${sf.border}`,
                      boxShadow: buyNowHover
                        ? '0 4px 12px rgba(0, 0, 0, 0.08)'
                        : '0 1px 3px rgba(0, 0, 0, 0.06)',
                      transform: buyNowActive ? 'scale(0.98)' : buyNowHover ? 'scale(1.01)' : 'scale(1)',
                    }}
                  >
                    Buy now
                  </button>
                  <div
                    role="status"
                    aria-live="polite"
                    style={{
                      minHeight: '24px',
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      color: sf.text,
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

              {type === 'custom_order' && (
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
                  Add custom request to cart
                </button>
              )}
            </div>
          </div>
        </Reveal>
      )}
    </div>
  )
}
