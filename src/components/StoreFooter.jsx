import { Link, useLocation } from 'react-router-dom'
import { fonts } from '../theme/monochrome.js'
import { fk } from '../theme/storefront.js'

const inner = {
  maxWidth: '1280px',
  margin: '0 auto',
  padding: '32px 16px 24px',
  boxSizing: 'border-box',
}

const grid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: '28px 20px',
}

const colTitle = {
  fontFamily: fonts.display,
  fontSize: '0.75rem',
  letterSpacing: '0.12em',
  margin: '0 0 14px',
  color: 'rgba(255,255,255,0.95)',
}

const linkList = {
  listStyle: 'none',
  margin: 0,
  padding: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
}

const linkStyle = {
  color: 'rgba(255,255,255,0.82)',
  textDecoration: 'none',
  fontSize: '0.875rem',
  fontWeight: 500,
}

const trustGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
  gap: '16px',
  marginTop: '28px',
  paddingTop: '28px',
  borderTop: '1px solid rgba(255,255,255,0.22)',
}

const trustItem = {
  textAlign: 'center',
  padding: '14px 10px',
  border: '1px solid rgba(255,255,255,0.2)',
  background: 'rgba(255,255,255,0.08)',
  borderRadius: '4px',
}

const office = {
  marginTop: '28px',
  paddingTop: '24px',
  borderTop: '1px solid rgba(255,255,255,0.22)',
  fontSize: '0.8rem',
  lineHeight: 1.6,
  color: 'rgba(255,255,255,0.78)',
}

const copyright = {
  marginTop: '20px',
  paddingTop: '20px',
  borderTop: '1px solid rgba(255,255,255,0.22)',
  textAlign: 'center',
  fontSize: '0.75rem',
  color: 'rgba(255,255,255,0.85)',
}

function Col({ title, children }) {
  return (
    <div>
      <h3 style={colTitle}>{title}</h3>
      {children}
    </div>
  )
}

export default function StoreFooter() {
  const { pathname } = useLocation()
  const hideTrustOnHome = pathname === '/'

  return (
    <footer
      style={{
        background: fk.footerBg,
        color: fk.white,
        marginTop: 12,
        borderTop: `1px solid ${fk.footerBorder}`,
      }}
    >
      <div style={inner}>
        <div style={grid}>
          <Col title="USEFUL LINKS">
            <ul style={linkList}>
              <li>
                <Link to="/about" style={linkStyle}>
                  Love from the Customers
                </Link>
              </li>
              <li>
                <Link to="/about" style={linkStyle}>
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" style={linkStyle}>
                  Contact Us
                </Link>
              </li>
              <li>
                <span style={linkStyle}>Refund Policy</span>
              </li>
              <li>
                <span style={linkStyle}>Privacy Policy</span>
              </li>
              <li>
                <span style={linkStyle}>Shipping Policy</span>
              </li>
              <li>
                <span style={linkStyle}>Terms and Conditions</span>
              </li>
            </ul>
          </Col>
          <Col title="ACCOUNT">
            <ul style={linkList}>
              <li>
                <span style={linkStyle}>My Orders</span>
              </li>
              <li>
                <span style={linkStyle}>My Account</span>
              </li>
              <li>
                <span style={linkStyle}>Track Order</span>
              </li>
              <li>
                <Link to="/checkout" style={linkStyle}>
                  Checkout
                </Link>
              </li>
            </ul>
          </Col>
          <Col title="HELP CENTER">
            <p style={{ ...linkStyle, margin: '0 0 12px', lineHeight: 1.55 }}>
              Support time : 09.30 AM to 06.00 PM (Monday to Saturday)
            </p>
            <a
              href="mailto:Contact@backroar.in"
              style={{ ...linkStyle, color: fk.yellowTag, fontWeight: 600 }}
            >
              Contact@backroar.in
            </a>
            <p style={{ ...colTitle, marginTop: '18px', marginBottom: '10px' }}>Connect with us</p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <span
                style={{
                  ...linkStyle,
                  border: '1px solid rgba(255,255,255,0.35)',
                  padding: '6px 12px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  borderRadius: '4px',
                }}
              >
                FB
              </span>
              <span
                style={{
                  ...linkStyle,
                  border: '1px solid rgba(255,255,255,0.35)',
                  padding: '6px 12px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  borderRadius: '4px',
                }}
              >
                IG
              </span>
            </div>
          </Col>
        </div>

        {!hideTrustOnHome ? (
          <div style={trustGrid}>
            {[
              { icon: '🚚', title: 'Free Shipping', sub: 'On orders over ₹999' },
              { icon: '↩️', title: '7-Day Return', sub: 'Hassle-free exchanges' },
              { icon: '🔒', title: 'Secure Checkout', sub: 'Payments protected' },
              { icon: '⭐', title: 'Top Quality', sub: 'Premium materials' },
            ].map((t) => (
              <div key={t.title} style={trustItem}>
                <div style={{ fontSize: '1.4rem', marginBottom: '6px' }} aria-hidden>
                  {t.icon}
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: fk.white }}>{t.title}</div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.75)', marginTop: '4px' }}>
                  {t.sub}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        <div
          style={{
            ...office,
            ...(hideTrustOnHome ? { marginTop: '24px', paddingTop: '24px' } : {}),
          }}
        >
          <strong style={{ color: fk.white, display: 'block', marginBottom: '8px', fontSize: '0.875rem' }}>
            REGISTERED OFFICE ADDRESS:
          </strong>
          BackRoar
          <br />
          503 Rhythm Plaza
          <br />
          Nikol Ringroad
          <br />
          Ahmedabad Gujarat - 382350
        </div>

        <p style={copyright}>
          <strong style={{ display: 'block', fontSize: '0.875rem', marginBottom: 6, color: fk.white }}>
            BackRoar — Premium mobile covers &amp; accessories
          </strong>
          Free delivery · Secure payments · Easy returns · Copyright 2025 © BackRoar.in
        </p>
      </div>
    </footer>
  )
}
