import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { fk, sf } from '../theme/storefront.js'

const ease = [0.22, 1, 0.36, 1]

/** Curated Unsplash URLs — phones, accessories, retail mood (no API keys). */
export const plpStockImages = {
  heroMain:
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=720&q=82',
  heroSecondary:
    'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=560&q=82',
  promoWide:
    'https://images.unsplash.com/photo-1556656793-08538906a9f8?auto=format&fit=crop&w=1200&q=80',
  promoMid:
    'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80',
  promoDeal:
    'https://images.unsplash.com/photo-1616348436168-de43ad0db179?auto=format&fit=crop&w=800&q=80',
  catPhone:
    'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=480&q=82',
  /** Phone cases / backcovers — stable Picsum seed (Unsplash case IDs often 404 or block hotlinks). */
  catCase: 'https://picsum.photos/seed/backroar-mobile-case/800/600',
  catGadget:
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=480&q=82',
  catGlass:
    'https://images.unsplash.com/photo-1611472173362-3f53dbd65d80?auto=format&fit=crop&w=480&q=82',
  /** Skins / wraps — distinct seed from backcases */
  catSkin: 'https://picsum.photos/seed/backroar-device-skin/800/600',
  catDefault:
    'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=480&q=82',
}

const slugToImage = {
  'mobile-phones': plpStockImages.catPhone,
  'mobile-backcases': plpStockImages.catCase,
  gadgets: plpStockImages.catGadget,
  'tempered-glass': plpStockImages.catGlass,
  skin: plpStockImages.catSkin,
}

/** Normalize API vs mock slugs: casing, underscores. */
function normalizeCategorySlug(slug) {
  if (slug == null) return ''
  return String(slug).trim().toLowerCase().replace(/_/g, '-')
}

/** Map alternate backend slugs to the same tile image as our mock keys. */
const categorySlugAliases = {
  'mobile-backcase': 'mobile-backcases',
  'mobile-backcases': 'mobile-backcases',
  backcases: 'mobile-backcases',
  backcase: 'mobile-backcases',
  'phone-cases': 'mobile-backcases',
  'cases-covers': 'mobile-backcases',
  'cases-and-covers': 'mobile-backcases',
  'case-cover': 'mobile-backcases',
  covers: 'mobile-backcases',
  skins: 'skin',
  'device-skin': 'skin',
  'device-skins': 'skin',
  'phone-skin': 'skin',
  'phone-skins': 'skin',
  wraps: 'skin',
}

/**
 * @param {string | undefined | null} slug
 */
export function imageForCategorySlug(slug) {
  const n = normalizeCategorySlug(slug)
  const canonical = categorySlugAliases[n] ?? n
  if (slugToImage[canonical]) return slugToImage[canonical]
  if (
    n.includes('backcase') ||
    (n.includes('case') && !n.includes('glass') && !n.includes('show') && !n.includes('briefcase'))
  )
    return plpStockImages.catCase
  if (n.includes('skin') || n.includes('wrap')) return plpStockImages.catSkin
  if (slugToImage[n]) return slugToImage[n]
  return plpStockImages.catDefault
}

function CategoryTileImage({ slug }) {
  const primary = imageForCategorySlug(slug)
  const [src, setSrc] = useState(primary)
  const [tried, setTried] = useState(0)

  const chain = useMemo(() => {
    const n = normalizeCategorySlug(slug)
    const out = [primary]
    if (
      n.includes('backcase') ||
      (n.includes('case') && !n.includes('glass') && !n.includes('show')) ||
      canonicalIsCase(slug)
    ) {
      out.push(
        'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?auto=format&fit=crop&w=640&q=82',
        'https://picsum.photos/seed/backroar-case-alt/800/600',
      )
    }
    if (n.includes('skin') || n.includes('wrap') || canonicalIsSkin(slug)) {
      out.push(
        'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=640&q=82',
        'https://picsum.photos/seed/backroar-skin-alt/800/600',
      )
    }
    out.push(plpStockImages.catDefault)
    return [...new Set(out)]
  }, [slug, primary])

  useEffect(() => {
    setSrc(imageForCategorySlug(slug))
    setTried(0)
  }, [slug])

  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      onError={() => {
        setTried((i) => {
          const next = chain[i + 1]
          if (next) setSrc(next)
          return next ? i + 1 : i
        })
      }}
    />
  )
}

function canonicalIsCase(slug) {
  const c = categorySlugAliases[normalizeCategorySlug(slug)] ?? normalizeCategorySlug(slug)
  return c === 'mobile-backcases'
}

function canonicalIsSkin(slug) {
  const c = categorySlugAliases[normalizeCategorySlug(slug)] ?? normalizeCategorySlug(slug)
  return c === 'skin'
}

const mockBrandNames = ['Samsung', 'Apple', 'OnePlus', 'Google', 'vivo', 'OPPO', 'realme', 'Nothing']

/**
 * @param {{ categories: Array<{ slug: string, name: string }>, brands?: Array<{ id?: unknown, name: string }>, api?: boolean }} props
 */
export default function MobileAccessoriesLanding({ categories, brands = [], api = false }) {
  const reduce = useReducedMotion()

  const brandPills = api && brands.length ? brands.slice(0, 14) : mockBrandNames.map((name, i) => ({ id: i, name }))

  return (
    <div style={{ marginBottom: '28px' }}>
      <style>{`
        @media (max-width: 400px) {
          .br-plp-hero-second { display: none !important; }
        }
      `}</style>
      {/* Hero — inspired by category landings like Poorvika mobiles & accessories */}
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease }}
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '12px',
          background: `linear-gradient(135deg, ${sf.accentBlue} 0%, #1a4dad 48%, #0d3d8c 100%)`,
          color: '#fff',
          padding: 'clamp(20px, 4vw, 40px)',
          marginBottom: '22px',
          boxShadow: '0 12px 40px rgba(40, 116, 240, 0.25)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 80% 60% at 90% 20%, rgba(255,255,255,0.12) 0%, transparent 55%)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) minmax(200px, 38%)',
            gap: '24px',
            alignItems: 'center',
            position: 'relative',
            zIndex: 1,
          }}
          className="br-plp-hero-grid"
        >
          <style>{`
            @media (max-width: 768px) {
              .br-plp-hero-grid { grid-template-columns: 1fr !important; }
            }
          `}</style>
          <div>
            <p
              style={{
                margin: '0 0 10px',
                fontSize: '0.75rem',
                fontWeight: 800,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                opacity: 0.92,
              }}
            >
              Mobiles &amp; accessories
            </p>
            <h2
              className="br-display"
              style={{
                margin: '0 0 14px',
                fontSize: 'clamp(1.5rem, 4vw, 2.25rem)',
                fontWeight: 800,
                lineHeight: 1.2,
                letterSpacing: '-0.02em',
              }}
            >
              Upgrade your digital life — phones, gear &amp; protection in one place
            </h2>
            <p style={{ margin: '0 0 20px', fontSize: '0.95rem', lineHeight: 1.55, opacity: 0.94, maxWidth: '36rem' }}>
              From everyday smartphones to cases, glass, and add-ons — browse with rich imagery, sharp filters, and
              offers that make upgrading feel easy.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {['No-cost EMI on select items', 'Fast dispatch', 'Secure checkout'].map((label) => (
                <span
                  key={label}
                  style={{
                    display: 'inline-block',
                    padding: '8px 14px',
                    borderRadius: '999px',
                    background: 'rgba(255,255,255,0.18)',
                    border: '1px solid rgba(255,255,255,0.35)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                  }}
                >
                  {label}
                </span>
              ))}
            </div>
            <Link
              to="/products?discount_only=1"
              style={{
                display: 'inline-block',
                marginTop: '20px',
                padding: '12px 22px',
                borderRadius: '8px',
                background: '#fff',
                color: sf.accentBlue,
                fontWeight: 800,
                fontSize: '0.9rem',
                textDecoration: 'none',
                boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
              }}
            >
              Shop deals
            </Link>
          </div>
          <div
            style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'center',
              alignItems: 'flex-end',
              minHeight: '200px',
            }}
          >
            <motion.img
              src={plpStockImages.heroMain}
              alt=""
              initial={reduce ? false : { opacity: 0, y: 24, rotate: -4 }}
              animate={{ opacity: 1, y: 0, rotate: -4 }}
              transition={{ delay: 0.08, duration: 0.5, ease }}
              style={{
                width: 'min(100%, 220px)',
                borderRadius: '20px',
                boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
                objectFit: 'cover',
                aspectRatio: '3/4',
              }}
            />
            <motion.img
              className="br-plp-hero-second"
              src={plpStockImages.heroSecondary}
              alt=""
              initial={reduce ? false : { opacity: 0, y: 32, rotate: 6 }}
              animate={{ opacity: 1, y: 0, rotate: 6 }}
              transition={{ delay: 0.15, duration: 0.5, ease }}
              style={{
                width: 'min(100%, 180px)',
                borderRadius: '16px',
                boxShadow: '0 16px 40px rgba(0,0,0,0.3)',
                objectFit: 'cover',
                aspectRatio: '3/4',
                marginBottom: '12px',
              }}
            />
          </div>
        </div>
      </motion.section>

      {/* Shop by category — horizontal scroll */}
      <section style={{ marginBottom: '26px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '14px' }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: sf.text }}>Shop by category</h3>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: sf.textMuted }}>Swipe for more →</span>
        </div>
        <div
          style={{
            display: 'flex',
            gap: '14px',
            overflowX: 'auto',
            paddingBottom: '8px',
            scrollSnapType: 'x mandatory',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {categories.map((c) => {
            return (
              <Link
                key={String(c.slug)}
                to={`/products?category=${encodeURIComponent(c.slug ?? '')}`}
                style={{
                  flex: '0 0 auto',
                  width: 'min(200px, 72vw)',
                  scrollSnapAlign: 'start',
                  textDecoration: 'none',
                  color: 'inherit',
                }}
              >
                <motion.div
                  whileHover={reduce ? {} : { y: -4 }}
                  whileTap={reduce ? {} : { scale: 0.98 }}
                  style={{
                    borderRadius: '12px',
                    overflow: 'hidden',
                    background: sf.white,
                    border: `1px solid ${sf.border}`,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                  }}
                >
                  <div style={{ aspectRatio: '4/3', overflow: 'hidden', background: sf.imageBg }}>
                    <CategoryTileImage slug={c.slug ?? ''} />
                  </div>
                  <div style={{ padding: '12px 14px' }}>
                    <div style={{ fontWeight: 800, fontSize: '0.88rem', color: sf.text }}>{c.name}</div>
                    <div style={{ fontSize: '0.72rem', color: sf.accentBlue, fontWeight: 700, marginTop: '6px' }}>
                      Explore
                    </div>
                  </div>
                </motion.div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Promo banners */}
      <section style={{ marginBottom: '26px' }}>
        <h3 style={{ margin: '0 0 14px', fontSize: '1.05rem', fontWeight: 800, color: sf.text }}>Featured picks</h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)',
            gap: '14px',
          }}
          className="br-plp-promo-grid"
        >
          <style>{`
            @media (max-width: 700px) {
              .br-plp-promo-grid { grid-template-columns: 1fr !important; }
            }
          `}</style>
          <Link
            to="/products?category=mobile-phones"
            style={{ textDecoration: 'none', color: 'inherit', borderRadius: '12px', overflow: 'hidden', display: 'block' }}
          >
            <motion.div
              whileHover={reduce ? {} : { scale: 1.01 }}
              style={{
                position: 'relative',
                minHeight: '200px',
                background: `url(${plpStockImages.promoWide}) center/cover`,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(90deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.2) 70%)',
                }}
              />
              <div style={{ position: 'relative', zIndex: 1, padding: '24px', maxWidth: '280px' }}>
                <div style={{ color: fk.yellowTag, fontWeight: 800, fontSize: '0.75rem', letterSpacing: '0.06em' }}>
                  NEW ARRIVALS
                </div>
                <div style={{ color: '#fff', fontSize: '1.35rem', fontWeight: 800, marginTop: '8px', lineHeight: 1.25 }}>
                  Latest smartphones
                </div>
                <div style={{ color: 'rgba(255,255,255,0.88)', fontSize: '0.85rem', marginTop: '10px' }}>
                  Power, cameras &amp; battery for every budget
                </div>
                <span
                  style={{
                    display: 'inline-block',
                    marginTop: '16px',
                    padding: '8px 16px',
                    background: sf.accentBlue,
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: '0.8rem',
                    borderRadius: '6px',
                  }}
                >
                  Shop phones
                </span>
              </div>
            </motion.div>
          </Link>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { img: plpStockImages.promoMid, title: 'Cases & covers', to: '/products?category=mobile-backcases' },
              { img: plpStockImages.promoDeal, title: 'Glass & protection', to: '/products?category=tempered-glass' },
            ].map((b) => (
              <Link key={b.title} to={b.to} style={{ textDecoration: 'none', color: 'inherit', flex: 1 }}>
                <motion.div
                  whileHover={reduce ? {} : { x: 4 }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    background: sf.white,
                    border: `1px solid ${sf.border}`,
                    borderRadius: '12px',
                    overflow: 'hidden',
                    minHeight: '92px',
                  }}
                >
                  <img src={b.img} alt="" style={{ width: '120px', height: '100%', objectFit: 'cover', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontWeight: 800, color: sf.text, fontSize: '0.95rem' }}>{b.title}</div>
                    <div style={{ color: sf.accentBlue, fontWeight: 700, fontSize: '0.8rem', marginTop: '6px' }}>View range →</div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Brands */}
      <section style={{ marginBottom: '26px' }}>
        <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem', fontWeight: 800, color: sf.text }}>Popular brands</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {brandPills.map((b) => {
            const name = 'name' in b ? b.name : String(b)
            const href =
              api && typeof b === 'object' && b.id != null
                ? `/products?brand=${encodeURIComponent(String(b.id))}`
                : `/products?search=${encodeURIComponent(name)}`
            return (
              <Link
                key={String(b.id != null ? b.id : name)}
                to={href}
                style={{
                  padding: '10px 16px',
                  borderRadius: '999px',
                  background: sf.white,
                  border: `1px solid ${sf.border}`,
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: sf.text,
                  textDecoration: 'none',
                  transition: 'background 0.2s, border-color 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = sf.hoverGray
                  e.currentTarget.style.borderColor = sf.accentBlue
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = sf.white
                  e.currentTarget.style.borderColor = sf.border
                }}
              >
                {name}
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
