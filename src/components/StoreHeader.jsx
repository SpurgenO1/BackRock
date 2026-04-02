import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { colors } from '../theme/colors.js'
import { fonts } from '../theme/monochrome.js'

const border = `1px solid ${colors.borderGray}`

const shell = {
  backgroundColor: colors.white,
  borderBottom: `1px solid ${colors.primaryBlack}`,
  position: 'sticky',
  top: 0,
  zIndex: 50,
}

const inner = {
  maxWidth: '1280px',
  margin: '0 auto',
  padding: '14px 20px',
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '12px 20px',
  boxSizing: 'border-box',
}

const logoBlock = {
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
  marginRight: 'auto',
  textDecoration: 'none',
  color: colors.primaryBlack,
  minWidth: '140px',
}

const logoTitle = {
  fontFamily: fonts.display,
  fontSize: '1.35rem',
  lineHeight: 1,
  letterSpacing: '0.02em',
}

const logoSub = {
  fontSize: '0.7rem',
  fontWeight: 600,
  letterSpacing: '0.28em',
  textTransform: 'uppercase',
  color: colors.textSecondary,
}

const navRow = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '4px',
}

function navLinkStyle({ isActive }) {
  return {
    textDecoration: 'none',
    fontSize: '0.875rem',
    fontWeight: 600,
    padding: '10px 12px',
    color: isActive ? colors.white : colors.textPrimary,
    backgroundColor: isActive ? colors.primaryBlack : 'transparent',
    border: `1px solid ${isActive ? colors.primaryBlack : 'transparent'}`,
    borderRadius: '2px',
    transition: 'background-color 0.15s ease, color 0.15s ease',
  }
}

const searchWrap = {
  flex: '1 1 200px',
  minWidth: 'min(100%, 220px)',
  maxWidth: '360px',
}

const searchInput = {
  width: '100%',
  padding: '11px 14px',
  fontSize: '0.875rem',
  border,
  borderRadius: '2px',
  background: colors.bgLight,
  fontFamily: 'inherit',
  boxSizing: 'border-box',
}

const actions = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  flexWrap: 'wrap',
}

const btnGhost = {
  textDecoration: 'none',
  fontSize: '0.875rem',
  fontWeight: 600,
  padding: '10px 14px',
  border,
  color: colors.textPrimary,
  background: colors.white,
  borderRadius: '2px',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px',
}

const btnSolid = {
  ...btnGhost,
  background: colors.primaryBlack,
  color: colors.white,
  borderColor: colors.primaryBlack,
}

const badge = {
  minWidth: '20px',
  height: '20px',
  padding: '0 6px',
  borderRadius: '2px',
  background: colors.white,
  color: colors.primaryBlack,
  fontSize: '0.7rem',
  fontWeight: 700,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: `1px solid ${colors.borderGray}`,
}

const userTag = {
  fontSize: '0.8rem',
  fontWeight: 600,
  color: colors.textSecondary,
  padding: '8px 0',
}

export default function StoreHeader({ variant = 'store' }) {
  const { totalItems } = useCart()

  return (
    <header style={shell}>
      <div style={inner}>
        <Link to="/" style={logoBlock}>
          <span style={logoTitle}>BackRoar</span>
          <span style={logoSub}>Back Roar</span>
        </Link>

        <nav style={navRow} aria-label="Primary">
          <NavLink to="/" end style={navLinkStyle}>
            Home
          </NavLink>
          <NavLink to="/products" style={navLinkStyle}>
            Categories
          </NavLink>
          <NavLink to="/about" style={navLinkStyle}>
            About
          </NavLink>
          <NavLink to="/contact" style={navLinkStyle}>
            Contact
          </NavLink>
        </nav>

        <div style={searchWrap}>
          <label htmlFor="br-search" className="visually-hidden">
            Search products
          </label>
          <input
            id="br-search"
            type="search"
            placeholder="Search products…"
            style={searchInput}
            autoComplete="off"
          />
        </div>

        <div style={actions}>
          <Link to="/cart" style={btnGhost}>
            Cart
            <span style={badge} aria-label={`${totalItems} in cart`}>
              {totalItems}
            </span>
          </Link>
          {variant === 'admin' ? (
            <>
              <span style={userTag}>TamilselvanAK</span>
              <Link to="/admin" style={btnSolid}>
                Admin
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" style={btnGhost}>
                Login
              </Link>
              <Link to="/admin" style={{ ...btnGhost, fontWeight: 700 }}>
                Admin
              </Link>
            </>
          )}
        </div>
      </div>
      <style>{`
        .visually-hidden {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
      `}</style>
    </header>
  )
}
