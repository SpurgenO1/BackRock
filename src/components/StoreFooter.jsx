import { Link } from 'react-router-dom'
import { colors } from '../theme/colors.js'
import { fonts } from '../theme/monochrome.js'

const section = {
  borderTop: `1px solid ${colors.primaryBlack}`,
  backgroundColor: colors.white,
}

const inner = {
  maxWidth: '1280px',
  margin: '0 auto',
  padding: '48px 20px 32px',
  boxSizing: 'border-box',
}

const grid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: '32px 24px',
}

const colTitle = {
  fontFamily: fonts.display,
  fontSize: '0.75rem',
  letterSpacing: '0.12em',
  margin: '0 0 16px',
  color: colors.textPrimary,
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
  color: colors.textSecondary,
  textDecoration: 'none',
  fontSize: '0.875rem',
  fontWeight: 500,
}

const trustGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
  gap: '20px',
  marginTop: '40px',
  paddingTop: '36px',
  borderTop: `1px solid ${colors.borderGray}`,
}

const trustItem = {
  textAlign: 'center',
  padding: '16px 12px',
  border: `1px solid ${colors.borderGray}`,
  background: colors.bgLight,
}

const office = {
  marginTop: '40px',
  paddingTop: '32px',
  borderTop: `1px solid ${colors.borderGray}`,
  fontSize: '0.8rem',
  lineHeight: 1.6,
  color: colors.textSecondary,
}

const copyright = {
  marginTop: '28px',
  paddingTop: '24px',
  borderTop: `1px solid ${colors.borderGray}`,
  textAlign: 'center',
  fontSize: '0.8rem',
  color: colors.textSecondary,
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
  return (
    <footer style={section}>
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
            <a href="mailto:Contact@backroar.in" style={{ ...linkStyle, color: colors.textPrimary }}>
              Contact@backroar.in
            </a>
            <p style={{ ...colTitle, marginTop: '20px', marginBottom: '10px' }}>Connect with us</p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <span
                style={{
                  ...linkStyle,
                  border: `1px solid ${colors.borderGray}`,
                  padding: '6px 12px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                }}
              >
                FB
              </span>
              <span
                style={{
                  ...linkStyle,
                  border: `1px solid ${colors.borderGray}`,
                  padding: '6px 12px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                }}
              >
                IG
              </span>
            </div>
          </Col>
        </div>

        <div style={trustGrid}>
          {[
            { icon: '🚚', title: 'Free Shipping', sub: 'On orders over ₹999' },
            { icon: '↩️', title: '7-Day Return', sub: 'Hassle-free exchanges' },
            { icon: '🔒', title: 'Secure Checkout', sub: 'Payments protected' },
            { icon: '⭐', title: 'Top Quality', sub: 'Premium materials' },
          ].map((t) => (
            <div key={t.title} style={trustItem}>
              <div style={{ fontSize: '1.5rem', marginBottom: '8px' }} aria-hidden>
                {t.icon}
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: colors.textPrimary }}>{t.title}</div>
              <div style={{ fontSize: '0.8rem', color: colors.textSecondary, marginTop: '4px' }}>{t.sub}</div>
            </div>
          ))}
        </div>

        <div style={office}>
          <strong style={{ color: colors.textPrimary, display: 'block', marginBottom: '8px' }}>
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

        <p style={copyright}>Copyright 2025 © Backroar.in</p>
      </div>
    </footer>
  )
}
