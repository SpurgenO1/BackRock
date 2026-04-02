import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { colors } from '../../theme/colors.js'
import { fonts } from '../../theme/monochrome.js'
import { categoryNav } from '../../mocks/categories.js'

const ease = [0.22, 1, 0.36, 1]

const hero = {
  backgroundColor: colors.primaryBlack,
  color: colors.white,
  padding: 'clamp(48px, 10vw, 88px) clamp(20px, 5vw, 48px)',
  marginBottom: '0',
  borderBottom: `1px solid ${colors.primaryBlack}`,
}

const heroKicker = {
  fontFamily: fonts.display,
  fontSize: 'clamp(0.7rem, 2vw, 0.8rem)',
  letterSpacing: '0.35em',
  margin: '0 0 20px',
  opacity: 0.85,
}

const heroTitle = {
  fontFamily: fonts.display,
  fontSize: 'clamp(2rem, 6vw, 3.75rem)',
  lineHeight: 1.02,
  margin: '0 0 20px',
  maxWidth: '14ch',
}

const heroSub = {
  fontSize: 'clamp(1rem, 2.4vw, 1.15rem)',
  lineHeight: 1.65,
  maxWidth: '36rem',
  opacity: 0.88,
  margin: '0 0 28px',
  fontWeight: 400,
}

const btnWhite = {
  display: 'inline-block',
  padding: '14px 28px',
  background: colors.white,
  color: colors.primaryBlack,
  textDecoration: 'none',
  fontWeight: 700,
  fontSize: '0.9rem',
  letterSpacing: '0.04em',
  border: `1px solid ${colors.white}`,
  borderRadius: '2px',
}

const btnOutline = {
  ...btnWhite,
  background: 'transparent',
  color: colors.white,
  marginLeft: '12px',
}

const section = {
  padding: '48px 20px 56px',
  maxWidth: '1280px',
  margin: '0 auto',
  boxSizing: 'border-box',
}

const sectionTitle = {
  fontFamily: fonts.display,
  fontSize: 'clamp(1.25rem, 3vw, 1.65rem)',
  margin: '0 0 8px',
  color: colors.textPrimary,
}

const sectionSub = {
  margin: '0 0 28px',
  color: colors.textSecondary,
  fontSize: '0.95rem',
  maxWidth: '36rem',
}

const catGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
  gap: '16px',
}

const catTile = {
  display: 'block',
  padding: '28px 22px',
  border: `1px solid ${colors.primaryBlack}`,
  background: colors.white,
  textDecoration: 'none',
  color: colors.textPrimary,
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  borderRadius: '2px',
}

const arrivals = {
  marginTop: '48px',
  padding: '40px 24px',
  border: `1px dashed ${colors.borderGray}`,
  background: colors.surface,
  textAlign: 'center',
  color: colors.textSecondary,
  fontSize: '0.95rem',
}

const b2bStrip = {
  marginTop: '40px',
  padding: '20px 22px',
  border: `1px solid ${colors.primaryBlack}`,
  background: colors.white,
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '16px',
}

export default function Home() {
  const reduce = useReducedMotion()

  return (
    <div style={{ width: '100%' }}>
      <section style={hero}>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease }}
        >
          <p style={heroKicker}>BLACKROAR HERO</p>
          <h1 style={heroTitle}>Hardware that speaks in silence.</h1>
          <p style={heroSub}>
            Premium mobile accessories — cases, glass, skins, and gadgets. Editorial
            quality, monochrome clarity, built for people who care how things feel.
          </p>
          <div>
            <Link to="/products" style={btnWhite}>
              Shop categories
            </Link>
            <Link to="/login" style={btnOutline}>
              Sign in for trade prices
            </Link>
          </div>
        </motion.div>
      </section>

      <section style={section}>
        <h2 style={sectionTitle}>Shop by categories</h2>
        <p style={sectionSub}>Browse by device, finish, and fulfillment type — all in one place.</p>
        <div style={catGrid}>
          {categoryNav.map((c, i) => (
            <motion.div
              key={c.slug}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: reduce ? 0 : i * 0.05, duration: 0.45, ease }}
            >
              <Link to={`/products?category=${c.slug}`} style={catTile}>
                <div style={{ fontFamily: fonts.display, fontSize: '1.05rem', marginBottom: '8px' }}>
                  {c.name}
                </div>
                <div style={{ fontSize: '0.8rem', color: colors.textSecondary, fontWeight: 600 }}>
                  {c.name}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <div style={arrivals}>No featured products available.</div>

        <div style={b2bStrip}>
          <div>
            <strong style={{ display: 'block', marginBottom: '6px', color: colors.textPrimary }}>
              Business pricing
            </strong>
            <span style={{ color: colors.textSecondary, fontSize: '0.9rem' }}>
              Sign in for trade prices and net terms — UI preview only.
            </span>
          </div>
          <Link
            to="/login"
            style={{
              ...btnWhite,
              background: colors.primaryBlack,
              color: colors.white,
              borderColor: colors.primaryBlack,
            }}
          >
            Trade login
          </Link>
        </div>
      </section>
    </div>
  )
}
