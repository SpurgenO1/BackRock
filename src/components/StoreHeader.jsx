import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { isApiConfigured } from '../api/config.js'
import logoMono from '../assets/logo.jpeg'
import { brand, adminChrome } from '../theme/storefront.js'

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} fill={brand.white} aria-hidden>
      <path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
    </svg>
  )
}

function UserIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={brand.text} strokeWidth={2} aria-hidden>
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
      <circle cx={12} cy={7} r={4} />
    </svg>
  )
}

function CartIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={brand.text} strokeWidth={2} aria-hidden>
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
      <line x1={3} y1={6} x2={21} y2={6} />
      <path d="M16 10a4 4 0 01-8 0" />
    </svg>
  )
}

export default function StoreHeader({ variant = 'store' }) {
  const { totalItems } = useCart()
  const { me, isAuthenticated, logout, loading } = useAuth()
  const navigate = useNavigate()
  const loc = useLocation()
  const reduce = useReducedMotion()
  const debounceRef = useRef(null)
  const searchInputRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const searchDefault =
    loc.pathname === '/products'
      ? new URLSearchParams(loc.search).get('search') || ''
      : ''

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  useEffect(() => {
    const id = requestAnimationFrame(() => setMenuOpen(false))
    return () => cancelAnimationFrame(id)
  }, [loc.pathname])

  const runSearch = (value) => {
    const t = value.trim()
    const sp =
      loc.pathname === '/products'
        ? new URLSearchParams(loc.search)
        : new URLSearchParams()
    if (t) sp.set('search', t)
    else sp.delete('search')
    const qs = sp.toString()
    navigate(qs ? `/products?${qs}` : '/products')
  }

  const onSearchChange = (e) => {
    const v = e.target.value
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => runSearch(v), 350)
  }

  const onSearchSubmit = (e) => {
    e.preventDefault()
    if (debounceRef.current) clearTimeout(debounceRef.current)
    const v = searchInputRef.current?.value ?? ''
    runSearch(v)
  }

  const showAdminNav = !isApiConfigured() || me?.is_staff
  const displayName =
    me?.email || me?.username || (variant === 'admin' ? 'Staff' : null)

  const linkStyle = {
    color: brand.text,
    fontSize: '0.8125rem',
    fontWeight: 600,
    textDecoration: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    background: 'none',
    border: 'none',
    fontFamily: 'inherit',
    padding: 0,
  }

  if (variant === 'admin') {
    return (
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 80,
          background: adminChrome.header,
          borderBottom: `1px solid ${adminChrome.headerBorder}`,
        }}
      >
        <div
          style={{
            maxWidth: '1280px',
            margin: '0 auto',
            padding: '12px 16px',
            color: adminChrome.white,
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <span>{loading && isApiConfigured() ? '…' : displayName || 'Staff'}</span>
          {showAdminNav ? (
            <>
              <Link
                to="/pos"
                style={{ color: adminChrome.white, fontWeight: 600, textDecoration: 'underline' }}
              >
                POS billing
              </Link>
              <Link
                to="/admin/sales"
                style={{ color: adminChrome.white, fontWeight: 600, textDecoration: 'underline' }}
              >
                Sales
              </Link>
              <Link
                to="/admin"
                style={{ color: adminChrome.white, fontWeight: 600, textDecoration: 'underline' }}
              >
                Admin
              </Link>
            </>
          ) : null}
        </div>
      </header>
    )
  }

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 80,
        background: brand.white,
        borderBottom: `1px solid ${brand.border}`,
        boxSizing: 'border-box',
        paddingTop: 'env(safe-area-inset-top, 0px)',
      }}
    >
      <div
        className="fk-header-inner"
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '8px 16px 12px',
          boxSizing: 'border-box',
        }}
      >
        <div
          className="fk-nav-main"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
            minHeight: '56px',
            flexWrap: 'wrap',
          }}
        >
          <motion.button
            type="button"
            className="fk-menu-only-mobile"
            whileTap={reduce ? undefined : { scale: 0.95 }}
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="br-nav-sheet"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '8px',
              border: `1px solid ${brand.border}`,
              background: brand.hoverGray,
              color: brand.text,
              fontSize: '1.1rem',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            {menuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <rect x="4" y="6" width="16" height="2" rx="1" />
                <rect x="4" y="11" width="16" height="2" rx="1" />
                <rect x="4" y="16" width="16" height="2" rx="1" />
              </svg>
            )}
          </motion.button>

          <Link
            to="/"
            aria-label="BackRoar, home"
            style={{
              textDecoration: 'none',
              color: brand.text,
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              flexShrink: 0,
            }}
          >
            <img
              src={logoMono}
              width={32}
              height={32}
              alt=""
              style={{
                objectFit: 'cover',
                borderRadius: '4px',
                border: `1px solid ${brand.border}`,
              }}
            />
            <span className="br-wordmark">BACKROAR</span>
          </Link>

          <form
            className="fk-search-form"
            onSubmit={onSearchSubmit}
            style={{
              flex: '1 1 200px',
              minWidth: 'min(100%, 180px)',
              maxWidth: '560px',
              display: 'flex',
              borderRadius: '8px',
              overflow: 'hidden',
              background: brand.white,
              border: `1px solid ${brand.border}`,
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
            }}
          >
            <label htmlFor="br-search" className="visually-hidden">
              Search for products
            </label>
            <input
              ref={searchInputRef}
              id="br-search"
              key={`br-search-${loc.pathname}-${loc.search}`}
              type="search"
              placeholder="Search for back covers, cases, skins…"
              autoComplete="off"
              defaultValue={searchDefault}
              onChange={onSearchChange}
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                padding: '0 16px',
                fontSize: '0.875rem',
                height: '40px',
                color: brand.text,
                fontFamily: 'inherit',
                minWidth: 0,
                background: brand.white,
              }}
            />
            <button
              type="submit"
              aria-label="Search"
              style={{
                background: brand.header,
                border: 'none',
                borderLeft: `1px solid ${brand.headerBorder}`,
                padding: '0 16px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = brand.inkHover
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = brand.header
              }}
            >
              <SearchIcon />
            </button>
          </form>

          <div
            className="fk-nav-links"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'clamp(14px, 3vw, 24px)',
              marginLeft: 'auto',
            }}
          >
            <NavLink
              to="/products"
              style={({ isActive }) => ({
                ...linkStyle,
                fontWeight: isActive ? 700 : 600,
                textDecoration: isActive ? 'underline' : 'none',
                textUnderlineOffset: '3px',
              })}
            >
              Products
            </NavLink>
            {isAuthenticated ? (
              <>
                <NavLink to="/account/orders" style={linkStyle}>
                  <UserIcon />
                  Orders
                </NavLink>
                <button type="button" onClick={() => logout()} style={linkStyle}>
                  Log out
                </button>
              </>
            ) : (
              <Link to="/login" style={linkStyle}>
                <UserIcon />
                Login
              </Link>
            )}
            <Link to="/cart" style={linkStyle} aria-label={`Cart, ${totalItems} items`}>
              <CartIcon />
              Cart
              <span
                style={{
                  background: brand.hoverGray,
                  color: brand.text,
                  border: `1px solid ${brand.border}`,
                  borderRadius: '4px',
                  padding: '1px 6px',
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  marginLeft: '2px',
                }}
              >
                {totalItems}
              </span>
            </Link>
            {showAdminNav ? (
              <Link to="/admin" style={{ ...linkStyle, fontSize: '0.75rem' }}>
                Admin
              </Link>
            ) : null}
          </div>
        </div>

        {menuOpen ? (
          <div
            id="br-nav-sheet"
            className="fk-nav-sheet"
            style={{
              borderTop: `1px solid ${brand.border}`,
              padding: '12px 0 8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <SheetLink to="/" end onNavigate={() => setMenuOpen(false)}>
              Home
            </SheetLink>
            <SheetLink to="/products" onNavigate={() => setMenuOpen(false)}>
              Products
            </SheetLink>
            <SheetLink to="/about" onNavigate={() => setMenuOpen(false)}>
              Offers
            </SheetLink>
            <SheetLink to="/contact" onNavigate={() => setMenuOpen(false)}>
              Support
            </SheetLink>
            {isAuthenticated ? (
              <>
                <SheetLink to="/account/orders" onNavigate={() => setMenuOpen(false)}>
                  Orders
                </SheetLink>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    logout()
                  }}
                  style={sheetBtn}
                >
                  Log out
                </button>
              </>
            ) : (
              <SheetLink to="/login" onNavigate={() => setMenuOpen(false)}>
                Login
              </SheetLink>
            )}
            {showAdminNav ? (
              <SheetLink to="/admin" onNavigate={() => setMenuOpen(false)}>
                Admin
              </SheetLink>
            ) : null}
          </div>
        ) : null}

        <style>{`
          @media (min-width: 900px) {
            .fk-menu-only-mobile { display: none !important; }
            .fk-nav-sheet { display: none !important; }
          }
          @media (max-width: 899px) {
            .fk-nav-main { flex-wrap: wrap; }
            .fk-search-form {
              order: 3;
              flex: 1 1 100% !important;
              max-width: none !important;
              margin-top: 4px;
            }
            .fk-nav-links {
              margin-left: 0;
            }
          }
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
      </div>
    </header>
  )
}

const sheetBtn = {
  textAlign: 'left',
  padding: '12px 10px',
  background: brand.hoverGray,
  border: `1px solid ${brand.border}`,
  borderRadius: '6px',
  color: brand.text,
  fontSize: '0.95rem',
  fontWeight: 600,
  cursor: 'pointer',
  fontFamily: 'inherit',
}

function SheetLink({ to, end, children, onNavigate }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      style={({ isActive }) => ({
        textDecoration: 'none',
        color: isActive ? brand.text : brand.muted,
        fontSize: '0.95rem',
        fontWeight: isActive ? 700 : 600,
        padding: '12px 10px',
        borderRadius: '6px',
        background: isActive ? brand.hoverGray : 'transparent',
      })}
    >
      {children}
    </NavLink>
  )
}
