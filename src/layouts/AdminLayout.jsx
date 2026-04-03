import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import StoreHeader from '../components/StoreHeader.jsx'
import { adminTheme as t } from '../styles/adminUI.js'

const nav = [
  { to: '/admin', end: true, label: 'Dashboard' },
  { to: '/admin/products', end: false, label: 'Products' },
  { to: '/admin/products/add', end: false, label: 'Add product' },
  { to: '/admin/categories', end: false, label: 'Categories' },
  { to: '/admin/orders', end: false, label: 'Orders' },
  { to: '/admin/inventory', end: false, label: 'Inventory' },
  { to: '/admin/transfers', end: false, label: 'Transfers' },
  { to: '/admin/sales', end: false, label: 'Sales' },
  { to: '/admin/analytics', end: false, label: 'Analytics' },
  { to: '/admin/price-lists', end: false, label: 'Price lists' },
  { to: '/admin/pod-queue', end: false, label: 'POD queue' },
  { to: '/admin/vendor-cases', end: false, label: 'Vendor cases' },
]

const shell = {
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: t.pageBg,
}

const row = {
  flex: 1,
  display: 'flex',
  minWidth: 0,
  minHeight: 0,
}

const main = {
  flex: 1,
  minWidth: 0,
  maxWidth: '1100px',
  margin: '0 auto',
  width: '100%',
  padding: '24px 20px 48px',
  boxSizing: 'border-box',
}

function linkStyle({ isActive }) {
  return {
    display: 'block',
    padding: '10px 14px',
    borderRadius: t.radiusSm,
    fontSize: '0.875rem',
    fontWeight: isActive ? 700 : 500,
    color: isActive ? t.white : t.text,
    background: isActive ? t.accent : 'transparent',
    textDecoration: 'none',
    border: isActive ? 'none' : `1px solid transparent`,
    transition: `background ${t.transition}, color ${t.transition}, border-color ${t.transition}`,
  }
}

export default function AdminLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const loc = useLocation()

  useEffect(() => {
    const id = requestAnimationFrame(() => setMobileNavOpen(false))
    return () => cancelAnimationFrame(id)
  }, [loc.pathname])

  return (
    <div style={shell}>
      <StoreHeader variant="admin" />
      <button
        type="button"
        className="admin-nav-toggle"
        onClick={() => setMobileNavOpen((o) => !o)}
        aria-expanded={mobileNavOpen}
        style={{
          display: 'none',
          margin: '0 16px',
          padding: '10px 14px',
          fontWeight: 600,
          fontSize: '0.875rem',
          border: `1px solid ${t.border}`,
          borderRadius: t.radiusSm,
          background: t.surface,
          color: t.text,
          cursor: 'pointer',
          fontFamily: 'inherit',
          alignSelf: 'flex-start',
        }}
      >
        {mobileNavOpen ? 'Hide menu' : 'Admin menu'}
      </button>
      <div style={row} className="admin-layout-row">
        <aside
          className={`admin-sidebar${mobileNavOpen ? ' is-open' : ''}`}
          style={{
            width: '240px',
            flexShrink: 0,
            background: t.sidebarBg,
            borderRight: `1px solid ${t.sidebarBorder}`,
            padding: '16px 12px 32px',
            boxSizing: 'border-box',
          }}
        >
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }} aria-label="Admin">
            {nav.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} style={linkStyle}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main style={main}>
          <Outlet />
        </main>
      </div>
      <style>{`
        @media (max-width: 959px) {
          .admin-nav-toggle { display: block !important; margin-top: 8px !important; }
          .admin-layout-row { flex-direction: column; }
          .admin-sidebar {
            width: 100% !important;
            border-right: none !important;
            border-bottom: 1px solid ${t.sidebarBorder};
            padding: 12px 16px 16px !important;
            display: none;
          }
          .admin-sidebar.is-open { display: block !important; }
          .admin-sidebar nav {
            flex-direction: row !important;
            flex-wrap: wrap !important;
            gap: 8px !important;
          }
          .admin-sidebar nav a {
            flex: 1 1 auto;
            min-width: calc(50% - 4px);
            text-align: center;
          }
        }
        @media (min-width: 960px) {
          .admin-sidebar { display: block !important; }
        }
      `}</style>
    </div>
  )
}
