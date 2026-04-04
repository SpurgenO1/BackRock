import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import StoreHeader from '../components/StoreHeader.jsx'
import { adminTheme as t } from '../styles/adminUI.js'
import { retail } from '../theme/storePageChrome.js'

const navGroups = [
  {
    label: 'Overview',
    items: [
      { to: '/admin', end: true, label: 'Dashboard' },
      { to: '/admin/analytics', label: 'Analytics' },
    ],
  },
  {
    label: 'POS & sales',
    items: [
      { to: '/pos', label: 'POS billing' },
      { to: '/admin/sales', label: 'Sales by day' },
    ],
  },
  {
    label: 'Workspace',
    items: [
      { to: '/admin/support', label: 'Support' },
      { to: '/admin/users', label: 'Users' },
      { to: '/admin/setup', label: 'Setup' },
    ],
  },
  {
    label: 'Catalog',
    items: [
      { to: '/admin/products', label: 'Products' },
      { to: '/admin/products/add', label: 'Add product' },
      { to: '/admin/categories', label: 'Categories' },
    ],
  },
  {
    label: 'Fulfillment',
    items: [
      { to: '/admin/orders', label: 'Orders' },
      { to: '/admin/inventory', label: 'Inventory' },
      { to: '/admin/transfers', label: 'Transfers' },
      { to: '/admin/pod-queue', label: 'POD queue' },
      { to: '/admin/vendor-cases', label: 'Vendor cases' },
    ],
  },
  {
    label: 'B2B',
    items: [{ to: '/admin/price-lists', label: 'Price lists' }],
  },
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
  maxWidth: '1200px',
  margin: '0 auto',
  width: '100%',
  padding: '24px 20px 48px',
  boxSizing: 'border-box',
}

function linkStyle({ isActive }) {
  return {
    display: 'block',
    padding: '9px 12px',
    borderRadius: t.radiusSm,
    fontSize: '0.8125rem',
    fontWeight: isActive ? 700 : 500,
    color: isActive ? t.white : t.text,
    background: isActive ? t.accent : 'transparent',
    textDecoration: 'none',
    border: isActive ? 'none' : '1px solid transparent',
    transition: `background ${t.transition}, color ${t.transition}, border-color ${t.transition}`,
  }
}

const groupLabel = {
  fontSize: '0.65rem',
  fontWeight: 800,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: t.muted,
  margin: '14px 10px 6px',
  padding: '0 4px',
}

const brandStripe = {
  height: '4px',
  borderRadius: '4px',
  margin: '0 10px 14px',
  background: retail.btnGradient,
  opacity: 0.95,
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
            width: '252px',
            flexShrink: 0,
            background: t.sidebarBg,
            borderRight: `1px solid ${t.sidebarBorder}`,
            padding: '18px 10px 32px',
            boxSizing: 'border-box',
            backgroundImage:
              'linear-gradient(180deg, rgba(255, 251, 235, 0.55) 0%, transparent 38%)',
          }}
        >
          <div style={brandStripe} aria-hidden />
          <p
            style={{
              margin: '0 10px 12px',
              fontSize: '0.7rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: t.text,
            }}
          >
            Backroar admin
          </p>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '2px' }} aria-label="Admin">
            {navGroups.map((g, gi) => (
              <div key={g.label}>
                <p style={{ ...groupLabel, marginTop: gi === 0 ? '4px' : groupLabel.margin }}>
                  {g.label}
                </p>
                {g.items.map((item) => (
                  <NavLink key={item.to} to={item.to} end={item.end} style={linkStyle}>
                    {item.label}
                  </NavLink>
                ))}
              </div>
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
          .admin-sidebar nav > div {
            display: contents;
          }
          .admin-sidebar nav p {
            flex: 1 1 100%;
            margin-top: 10px !important;
            margin-bottom: 4px !important;
          }
          .admin-sidebar nav a {
            flex: 1 1 calc(50% - 4px);
            min-width: calc(50% - 4px);
            text-align: center;
          }
          .admin-sidebar nav {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: wrap !important;
            gap: 6px !important;
          }
        }
        @media (min-width: 960px) {
          .admin-sidebar { display: block !important; }
        }
      `}</style>
    </div>
  )
}
