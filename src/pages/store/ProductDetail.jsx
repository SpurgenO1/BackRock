import { useState, useRef, useEffect, useMemo } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { products } from '../../utils/data.js'
import { theme, formatRupee, transition, borderRadiusSm } from '../../styles/storeUI.js'
import { getAvailabilityInfo } from '../../utils/availability.js'
import { fk, sf } from '../../theme/storefront.js'
import { useCart } from '../../context/CartContext.jsx'
import { getDefaultStoreId, isApiConfigured } from '../../api/config.js'
import { getProduct, listProducts, listVariants } from '../../api/catalog.js'
import {
  mapVariantFromApi,
  mapProductFromApi,
  availabilityToType,
  productsFromListResponse,
} from '../../api/catalogMappers.js'
import { extractList } from '../../api/normalize.js'
import { resolvePricing } from '../../api/pricing.js'
import { useAuth } from '../../context/AuthContext.jsx'
import ProductCard from '../../components/ProductCard.jsx'

function pickPriceFromResolve(p) {
  if (!p || typeof p !== 'object') return null
  const o = /** @type {Record<string, unknown>} */ (p)
  const n = Number(
    o.unit_price ?? o.price ?? o.effective_price ?? o.total ?? o.retail_price ?? NaN,
  )
  return Number.isFinite(n) ? n : null
}

/** @param {string | undefined} description */
function bulletsFromDescription(description) {
  if (!description || typeof description !== 'string') return []
  return description
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.replace(/^[-•*]\s*/, '').replace(/^\d+[\.)]\s*/, ''))
    .filter(Boolean)
    .slice(0, 12)
}

const PDP_SUGGESTION_CAP = 20

/**
 * @param {string|number} currentProductId
 * @param {Array<Record<string, unknown> & { id?: unknown }>} lists — priority order (e.g. same category, then brand, then browse)
 */
function mergeProductSuggestions(currentProductId, lists) {
  const seen = new Set([String(currentProductId)])
  const out = []
  for (const list of lists) {
    if (!list?.length) continue
    for (const p of list) {
      const sid = String(p.id)
      if (!sid || seen.has(sid)) continue
      seen.add(sid)
      out.push(p)
      if (out.length >= PDP_SUGGESTION_CAP) return out
    }
  }
  return out
}

function StarRow({ rating = 4.4, countLabel = '128 ratings' }) {
  const filled = Math.min(5, Math.round(rating))
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }} aria-hidden>
        {Array.from({ length: 5 }).map((_, i) => (
          <svg key={i} width="14" height="14" viewBox="0 0 24 24" aria-hidden>
            <path
              fill={i < filled ? '#FFA41C' : '#e0e0e0'}
              d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
            />
          </svg>
        ))}
      </span>
      <Link
        to="#about-item"
        style={{ fontSize: '0.875rem', color: sf.accentBlue, fontWeight: 600, textDecoration: 'none' }}
      >
        {rating.toFixed(1)} out of 5 stars
      </Link>
      <span style={{ fontSize: '0.875rem', color: sf.textMuted }}>({countLabel})</span>
    </div>
  )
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

  const rawDetail = api && productQ.data && typeof productQ.data === 'object' ? productQ.data : null
  const oRaw = /** @type {Record<string, unknown>} */ (rawDetail ?? {})

  const apiProduct = useMemo(() => {
    if (!api || !productQ.data) return null
    return mapProductFromApi(/** @type {Record<string, unknown>} */ (productQ.data))
  }, [api, productQ.data])

  const galleryImages = useMemo(() => {
    if (!api || !rawDetail) {
      return []
    }
    const imgs = Array.isArray(oRaw.images) ? oRaw.images : []
    const out = []
    for (const im of imgs) {
      const row = /** @type {Record<string, unknown>} */ (im)
      const url = row.image ?? row.url
      if (typeof url === 'string' && url.trim()) {
        out.push({ url: url.trim(), alt: String(row.alt_text ?? '') })
      }
    }
    if (out.length === 0 && apiProduct?.image) {
      out.push({ url: String(apiProduct.image), alt: '' })
    }
    return out
  }, [api, rawDetail, oRaw.images, apiProduct?.image])

  const [galleryIdx, setGalleryIdx] = useState(0)
  useEffect(() => {
    setGalleryIdx(0)
  }, [id, api, productQ.data])

  const variants = useMemo(() => {
    if (!api || !variantsQ.data) return []
    return extractList(variantsQ.data).map((v) =>
      mapVariantFromApi(/** @type {Record<string, unknown>} */ (v)),
    )
  }, [api, variantsQ.data])

  const [userPick, setUserPick] = useState(null)
  const [qty, setQty] = useState(1)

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
        store_id: storeId ?? undefined,
      }),
    enabled: api && selectedVariantId != null,
  })

  const categoryForRelated = useMemo(() => {
    if (!api || !rawDetail) return null
    const cats = oRaw.categories
    if (Array.isArray(cats) && cats.length > 0) {
      const c0 = cats[0]
      return typeof c0 === 'number' ? c0 : Number(c0) || null
    }
    return null
  }, [api, rawDetail, oRaw.categories])

  const brandIdForRelated = useMemo(() => {
    const b = oRaw.brand
    if (b == null || b === '') return null
    return typeof b === 'number' ? b : Number(b) || null
  }, [oRaw.brand])

  const relatedQ = useQuery({
    queryKey: ['products', 'related-pdp', categoryForRelated],
    queryFn: () => listProducts({ category: categoryForRelated ?? undefined, page_size: 48 }),
    enabled: api && categoryForRelated != null && Boolean(apiProduct),
  })

  const relatedBrandQ = useQuery({
    queryKey: ['products', 'related-pdp-brand', brandIdForRelated],
    queryFn: () => listProducts({ brand: brandIdForRelated ?? undefined, page_size: 36 }),
    enabled: api && brandIdForRelated != null && Boolean(apiProduct),
  })

  const relatedFallbackQ = useQuery({
    queryKey: ['products', 'related-pdp-fallback', id],
    queryFn: () => listProducts({ page_size: 36, is_featured: true }),
    enabled: api && Boolean(apiProduct) && categoryForRelated == null,
  })

  /** Broad catalogue slice so PDP always has enough cards after de-duping the current product. */
  const relatedBrowseQ = useQuery({
    queryKey: ['products', 'related-pdp-browse', id],
    queryFn: () => listProducts({ page_size: 48 }),
    enabled: api && Boolean(apiProduct),
  })

  const staticProduct = !api ? products.find((p) => String(p.id) === String(id)) : null

  const product = apiProduct || staticProduct
  const variantForType = selectedVariant || null
  const type = api
    ? variantForType?.type ||
      apiProduct?.type ||
      availabilityToType(
        /** @type {string|undefined} */ (oRaw.availability_type),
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

  const mrp = api
    ? apiProduct?.compareAtPrice != null && apiProduct.compareAtPrice > displayPrice
      ? apiProduct.compareAtPrice
      : null
    : staticProduct && staticProduct.price
      ? null
      : null

  const staticMrp =
    !api && staticProduct
      ? (() => {
          const seed = Number(staticProduct.id) || 0
          if (seed % 4 === 0) return Math.round(staticProduct.price * 1.1)
          return null
        })()
      : null
  const effectiveMrp = mrp ?? staticMrp
  const savingsPct =
    effectiveMrp != null && effectiveMrp > displayPrice
      ? Math.round((1 - displayPrice / effectiveMrp) * 100)
      : null

  const displayTitle =
    api && typeof oRaw.title === 'string' && oRaw.title.trim()
      ? oRaw.title.trim()
      : product?.name ?? 'Product'

  const aboutBullets = useMemo(() => {
    const fromDesc = bulletsFromDescription(
      typeof oRaw.description === 'string' ? oRaw.description : undefined,
    )
    if (fromDesc.length) return fromDesc
    if (type === 'print_on_demand') {
      return [
        'Made to order — production starts after you purchase.',
        'Typical dispatch in 3–5 business days.',
        'Quality-checked before shipping.',
      ]
    }
    if (type === 'custom_order') {
      return [
        'Custom specs — describe your requirements before checkout.',
        'Our team may confirm details after you order.',
        'Lead time depends on complexity.',
      ]
    }
    return [
      'Genuine catalogue item from Backroar.',
      'Secure checkout and order tracking.',
      'See availability above for dispatch details.',
    ]
  }, [oRaw.description, type])

  const specRows = useMemo(() => {
    const attrs = oRaw.attributes
    if (!attrs || typeof attrs !== 'object' || Array.isArray(attrs)) return []
    return Object.entries(/** @type {Record<string, unknown>} */ (attrs))
      .filter(([, v]) => v != null && String(v).trim() !== '')
      .slice(0, 16)
      .map(([k, v]) => [k.replace(/_/g, ' '), String(v)])
  }, [oRaw.attributes])

  const relatedProducts = useMemo(() => {
    if (api && apiProduct) {
      const fromCat =
        categoryForRelated != null && relatedQ.data
          ? productsFromListResponse(relatedQ.data)
          : []
      const fromBrand =
        brandIdForRelated != null && relatedBrandQ.data
          ? productsFromListResponse(relatedBrandQ.data)
          : []
      const fromFeatured =
        categoryForRelated == null && relatedFallbackQ.data
          ? productsFromListResponse(relatedFallbackQ.data)
          : []
      const fromBrowse = relatedBrowseQ.data
        ? productsFromListResponse(relatedBrowseQ.data)
        : []
      const lists =
        categoryForRelated != null
          ? [fromCat, fromBrand, fromBrowse]
          : [fromFeatured, fromBrand, fromBrowse]
      return mergeProductSuggestions(apiProduct.id, lists)
    }
    if (staticProduct) {
      const exclude = String(id)
      const sameCat = products.filter(
        (p) => p.categorySlug === staticProduct.categorySlug && String(p.id) !== exclude,
      )
      const others = products.filter(
        (p) =>
          String(p.id) !== exclude &&
          !sameCat.some((s) => String(s.id) === String(p.id)),
      )
      return [...sameCat, ...others].slice(0, PDP_SUGGESTION_CAP)
    }
    return []
  }, [
    api,
    relatedQ.data,
    relatedBrandQ.data,
    relatedFallbackQ.data,
    relatedBrowseQ.data,
    categoryForRelated,
    brandIdForRelated,
    apiProduct,
    staticProduct,
    id,
  ])

  const suggestionsLoading =
    api &&
    Boolean(apiProduct) &&
    relatedProducts.length === 0 &&
    (relatedBrowseQ.isPending ||
      (categoryForRelated != null && relatedQ.isPending) ||
      (brandIdForRelated != null && relatedBrandQ.isPending) ||
      (categoryForRelated == null && relatedFallbackQ.isPending))

  const { addToCart } = useCart()
  const hideTimer = useRef(null)
  const [addedFlash, setAddedFlash] = useState(false)
  const [btnHover, setBtnHover] = useState(false)
  const [btnActive, setBtnActive] = useState(false)
  const [buyNowHover, setBuyNowHover] = useState(false)
  const [buyNowActive, setBuyNowActive] = useState(false)
  const [customNote, setCustomNote] = useState('')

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
        ? `${displayTitle}${selectedVariant?.sku ? ` · ${selectedVariant.sku}` : ''}`
        : product.name,
      price: displayPrice,
      quantity: Math.min(10, Math.max(1, qty)),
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
    padding: '12px 18px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: 700,
    fontFamily: 'inherit',
    width: '100%',
    boxShadow: btnHover ? '0 4px 14px rgba(0, 0, 0, 0.12)' : '0 1px 3px rgba(0, 0, 0, 0.08)',
    transition: `transform ${transition}, background-color ${transition}, box-shadow ${transition}`,
    transform: btnActive ? 'scale(0.98)' : btnHover ? 'scale(1.01)' : 'scale(1)',
  }

  const loading = api && (productQ.isLoading || variantsQ.isLoading)
  const mainImageUrl =
    galleryImages[galleryIdx]?.url ||
    (apiProduct?.image ? String(apiProduct.image) : null)

  const shipsDays =
    typeof oRaw.ships_in_days === 'number' && oRaw.ships_in_days >= 0
      ? oRaw.ships_in_days
      : null

  const emiApprox =
    displayPrice > 0 ? Math.max(1, Math.ceil(displayPrice / 18)) : null

  if (api && productQ.isError) {
    return (
      <div style={{ ...theme.pageContainer, background: sf.pageBg }}>
        <Link to="/products" style={{ color: sf.accentBlue, fontWeight: 600 }}>
          ← Back to shop
        </Link>
        <p style={{ color: '#B91C1C', marginTop: '24px' }}>Product could not be loaded.</p>
      </div>
    )
  }

  return (
    <div style={{ ...theme.pageContainer, background: sf.pageBg, maxWidth: '1280px' }}>
      <style>{`
        @media (min-width: 900px) {
          .br-pdp-grid { display: grid; grid-template-columns: 72px minmax(280px, 1fr) minmax(300px, 380px); gap: 20px; align-items: start; }
        }
        @media (max-width: 899px) {
          .br-pdp-grid { display: flex; flex-direction: column; gap: 16px; }
        }
      `}</style>

      <nav style={{ fontSize: '0.8rem', color: sf.textMuted, marginBottom: '16px' }}>
        <Link to="/" style={{ color: sf.accentBlue, textDecoration: 'none', fontWeight: 600 }}>
          Home
        </Link>
        <span style={{ margin: '0 6px' }}>›</span>
        <Link to="/products" style={{ color: sf.accentBlue, textDecoration: 'none', fontWeight: 600 }}>
          Products
        </Link>
        <span style={{ margin: '0 6px' }}>›</span>
        <span style={{ color: sf.text, fontWeight: 600 }}>{displayTitle.slice(0, 48)}{displayTitle.length > 48 ? '…' : ''}</span>
      </nav>

      {loading ? (
        <p style={{ color: sf.textMuted }}>Loading product…</p>
      ) : !product ? (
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
      ) : (
        <>
          <div className="br-pdp-grid">
            {/* Thumbnails */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                gap: '8px',
                overflowX: 'auto',
                order: 2,
              }}
              className="br-pdp-thumbs"
            >
              <style>{`
                @media (min-width: 900px) {
                  .br-pdp-thumbs { flex-direction: column !important; overflow-x: visible !important; max-height: 520px; overflow-y: auto; order: 0 !important; }
                }
              `}</style>
              {(galleryImages.length ? galleryImages : [{ url: mainImageUrl, alt: '' }]).map(
                (im, i) =>
                  im.url ? (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setGalleryIdx(i)}
                      style={{
                        width: '64px',
                        height: '64px',
                        flexShrink: 0,
                        padding: 0,
                        border:
                          galleryIdx === i ? `2px solid ${sf.accentBlue}` : `1px solid ${sf.border}`,
                        borderRadius: '4px',
                        background: '#fff',
                        cursor: 'pointer',
                        overflow: 'hidden',
                      }}
                    >
                      <img src={im.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    </button>
                  ) : null,
              )}
            </div>

            {/* Main image */}
            <div
              style={{
                background: '#fff',
                border: `1px solid ${sf.border}`,
                borderRadius: '4px',
                minHeight: '320px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
                order: 1,
              }}
              className="br-pdp-main"
            >
              <style>{`
                @media (min-width: 900px) {
                  .br-pdp-main { order: 1 !important; min-height: 420px; }
                }
              `}</style>
              {mainImageUrl ? (
                <img
                  src={mainImageUrl}
                  alt=""
                  style={{ maxWidth: '100%', maxHeight: '480px', objectFit: 'contain' }}
                />
              ) : (
                <span style={{ fontSize: '4rem', fontWeight: 800, color: sf.border }}>
                  {displayTitle.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            {/* Buy box — Amazon-style column, our colours */}
            <div
              style={{
                background: '#fff',
                border: `1px solid ${sf.border}`,
                borderRadius: '4px',
                padding: '18px 20px',
                position: 'sticky',
                top: '16px',
                order: 3,
              }}
            >
              <Link
                to="/products"
                style={{
                  fontSize: '0.8rem',
                  color: sf.accentBlue,
                  fontWeight: 600,
                  textDecoration: 'none',
                  display: 'inline-block',
                  marginBottom: '10px',
                }}
              >
                Visit the Backroar store
              </Link>

              <h1
                style={{
                  margin: '0 0 12px',
                  fontSize: 'clamp(1.15rem, 2.5vw, 1.5rem)',
                  fontWeight: 600,
                  color: sf.text,
                  lineHeight: 1.35,
                }}
              >
                {displayTitle}
              </h1>

              <div style={{ marginBottom: '14px' }}>
                <StarRow rating={4.4} countLabel="Trusted purchases" />
              </div>

              <div style={{ borderTop: `1px solid ${sf.border}`, paddingTop: '14px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '10px' }}>
                  <span style={{ fontSize: '1.75rem', fontWeight: 700, color: sf.text }}>
                    {pricingQ.isFetching && api ? '…' : formatRupee(displayPrice)}
                  </span>
                  {savingsPct != null && effectiveMrp != null ? (
                    <>
                      <span style={{ fontSize: '0.9rem', fontWeight: 700, color: fk.saleRed }}>
                        {savingsPct}% off
                      </span>
                      <span style={{ fontSize: '0.85rem', color: sf.textMuted }}>
                        M.R.P.:{' '}
                        <span style={{ textDecoration: 'line-through' }}>{formatRupee(effectiveMrp)}</span>
                      </span>
                    </>
                  ) : null}
                </div>
                <p style={{ margin: '8px 0 0', fontSize: '0.8rem', color: sf.textMuted }}>
                  Inclusive of all taxes
                </p>
                {emiApprox ? (
                  <p style={{ margin: '10px 0 0', fontSize: '0.85rem', color: sf.text }}>
                    <strong style={{ color: sf.accentBlue }}>EMI</strong> from {formatRupee(emiApprox)}
                    /mo. No Cost EMI may be available on select cards.
                  </p>
                ) : null}
              </div>

              {me?.is_b2b ? (
                <p style={{ margin: '0 0 10px', fontSize: '0.8rem', fontWeight: 600, color: sf.textMuted }}>
                  B2B pricing
                  {me?.user_may_use_retail_coupons === false ? ' — retail coupons hidden' : ''}
                </p>
              ) : null}

              <p style={{ margin: '0 0 8px', fontSize: '0.9rem', color: fk.green, fontWeight: 700 }}>
                {type === 'in_stock'
                  ? 'In stock'
                  : type === 'print_on_demand'
                    ? shipsDays != null
                      ? `Usually ships in ${shipsDays}+ days`
                      : 'Made to order — ships soon'
                    : 'Available on request'}
              </p>
              <p style={{ margin: '0 0 14px', fontSize: '0.8rem', color: sf.textMuted }}>
                Ships from <strong style={{ color: sf.text }}>Backroar</strong> · Secure transaction
              </p>

              {info ? (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: borderRadiusSm,
                    background: info.background,
                    color: info.color,
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    marginBottom: '14px',
                    border: `1px solid ${info.border}`,
                  }}
                  role="status"
                >
                  {info.label}
                </div>
              ) : null}

              {api && variants.length > 1 ? (
                <label style={{ display: 'block', marginBottom: '14px', fontSize: '0.8rem', fontWeight: 700 }}>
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
                      padding: '10px',
                      fontFamily: 'inherit',
                      border: `1px solid ${sf.border}`,
                      borderRadius: '4px',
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

              <div style={{ marginBottom: '14px' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block', marginBottom: '6px' }}>
                  Quantity
                </label>
                <select
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value) || 1)}
                  style={{
                    padding: '8px 12px',
                    fontFamily: 'inherit',
                    border: `1px solid ${sf.border}`,
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                  }}
                >
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>

              {type === 'custom_order' && (
                <div style={{ marginBottom: '14px' }}>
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
                    rows={3}
                    placeholder="Describe case model, finish, artwork, or requirements."
                    style={{
                      width: '100%',
                      padding: '10px',
                      fontFamily: 'inherit',
                      border: `1px solid ${sf.border}`,
                      boxSizing: 'border-box',
                      borderRadius: '4px',
                    }}
                  />
                </div>
              )}

              {type === 'print_on_demand' && (
                <p style={{ margin: '0 0 14px', color: sf.textMuted, fontSize: '0.85rem', lineHeight: 1.5 }}>
                  Printed when you order. Typical dispatch in{' '}
                  <strong style={{ color: sf.text }}>3–5 business days</strong>.
                </p>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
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
                        border: `2px solid ${fk.orange}`,
                        boxShadow: buyNowHover
                          ? '0 4px 12px rgba(0, 0, 0, 0.08)'
                          : '0 1px 3px rgba(0, 0, 0, 0.06)',
                        transform: buyNowActive ? 'scale(0.98)' : buyNowHover ? 'scale(1.01)' : 'scale(1)',
                      }}
                    >
                      Buy Now
                    </button>
                    <div
                      role="status"
                      aria-live="polite"
                      style={{
                        minHeight: '22px',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        color: fk.green,
                        textAlign: 'center',
                        opacity: addedFlash ? 1 : 0,
                      }}
                    >
                      {addedFlash ? 'Added to cart' : '\u00a0'}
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

                <Link
                  to="/account/wishlist"
                  style={{
                    fontSize: '0.85rem',
                    color: sf.accentBlue,
                    fontWeight: 600,
                    textDecoration: 'none',
                    textAlign: 'center',
                    padding: '6px',
                  }}
                >
                  Add to Wish List
                </Link>
              </div>
            </div>
          </div>

          {/* Lower PDP — About + specs */}
          <div style={{ marginTop: '32px', display: 'grid', gap: '24px' }}>
            <section
              id="about-item"
              style={{
                background: '#fff',
                border: `1px solid ${sf.border}`,
                borderRadius: '4px',
                padding: '20px 22px',
              }}
            >
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 14px', color: sf.text }}>
                About this item
              </h2>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', color: sf.text, lineHeight: 1.6, fontSize: '0.9rem' }}>
                {aboutBullets.map((b, i) => (
                  <li key={i} style={{ marginBottom: '8px' }}>
                    {b}
                  </li>
                ))}
              </ul>
            </section>

            {specRows.length > 0 ? (
              <section
                style={{
                  background: '#fff',
                  border: `1px solid ${sf.border}`,
                  borderRadius: '4px',
                  padding: '20px 22px',
                }}
              >
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 14px', color: sf.text }}>
                  Product details
                </h2>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                  <tbody>
                    {specRows.map(([k, v]) => (
                      <tr key={k} style={{ borderBottom: `1px solid ${sf.border}` }}>
                        <th
                          style={{
                            textAlign: 'left',
                            padding: '10px 12px 10px 0',
                            color: sf.textMuted,
                            fontWeight: 600,
                            width: '40%',
                            verticalAlign: 'top',
                          }}
                        >
                          {k}
                        </th>
                        <td style={{ padding: '10px 0', color: sf.text, verticalAlign: 'top' }}>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            ) : null}

            {/* Related products — bottom of page */}
            <section style={{ paddingBottom: '32px' }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 16px', color: sf.text }}>
                Related products
              </h2>
              <p style={{ margin: '0 0 16px', fontSize: '0.85rem', color: sf.textMuted }}>
                Customers who viewed this item also viewed
              </p>
              {suggestionsLoading ? (
                <p style={{ color: sf.textMuted }}>Loading suggestions…</p>
              ) : relatedProducts.length === 0 ? (
                <p style={{ color: sf.textMuted }}>
                  <Link to="/products" style={{ color: sf.accentBlue, fontWeight: 600 }}>
                    Browse all products
                  </Link>
                </p>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(152px, 1fr))',
                    gap: '14px',
                    maxWidth: '100%',
                  }}
                >
                  {relatedProducts.map((p) => (
                    <ProductCard key={String(p.id)} product={p} variant="retail" />
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  )
}
