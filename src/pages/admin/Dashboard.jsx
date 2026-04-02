import { Link } from 'react-router-dom'
import { colors } from '../../theme/colors.js'
import { fonts } from '../../theme/monochrome.js'

const welcome = {
  marginBottom: '28px',
}

const greet = {
  fontSize: '0.95rem',
  color: colors.textSecondary,
  margin: '0 0 6px',
}

const title = {
  fontFamily: fonts.display,
  fontSize: 'clamp(1.5rem, 4vw, 2rem)',
  margin: '0 0 10px',
  color: colors.textPrimary,
}

const sub = {
  margin: '0 0 20px',
  color: colors.textSecondary,
  fontSize: '0.95rem',
  maxWidth: '36rem',
  lineHeight: 1.55,
}

const actions = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '12px',
  marginBottom: '32px',
}

const btn = {
  display: 'inline-block',
  padding: '12px 20px',
  fontWeight: 700,
  fontSize: '0.875rem',
  textDecoration: 'none',
  borderRadius: '2px',
  border: `1px solid ${colors.primaryBlack}`,
}

const kpiGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
  gap: '14px',
  marginBottom: '36px',
}

const kpi = {
  border: `1px solid ${colors.borderGray}`,
  background: colors.white,
  padding: '18px 16px',
  borderRadius: '2px',
}

const kpiLabel = {
  fontSize: '0.7rem',
  fontWeight: 700,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: colors.textSecondary,
  margin: '0 0 8px',
}

const kpiValue = {
  fontSize: '1.5rem',
  fontWeight: 800,
  margin: 0,
  color: colors.textPrimary,
}

const cardGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
  gap: '16px',
}

const card = {
  border: `1px solid ${colors.primaryBlack}`,
  background: colors.white,
  padding: '20px 18px',
  borderRadius: '2px',
  textDecoration: 'none',
  color: colors.textPrimary,
  display: 'block',
  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
}

const cardTop = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: '12px',
  marginBottom: '10px',
}

const cardEmoji = {
  fontSize: '1.35rem',
  lineHeight: 1,
}

const cardKicker = {
  fontSize: '0.65rem',
  fontWeight: 800,
  letterSpacing: '0.14em',
  color: colors.textSecondary,
  margin: '0 0 6px',
}

const cardTitle = {
  fontSize: '1.05rem',
  fontWeight: 800,
  margin: '0 0 6px',
}

const cardSub = {
  fontSize: '0.8rem',
  color: colors.textSecondary,
  margin: '0 0 12px',
  lineHeight: 1.45,
}

const cardCta = {
  fontSize: '0.8rem',
  fontWeight: 700,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
}

const newBadge = {
  fontSize: '0.6rem',
  fontWeight: 800,
  letterSpacing: '0.12em',
  padding: '4px 8px',
  border: `1px solid ${colors.primaryBlack}`,
  background: colors.primaryBlack,
  color: colors.white,
}

function ActionCard({ emoji, badge, kicker, title: t, sub: s, to, cta }) {
  const body = (
    <>
      <div style={cardTop}>
        <span style={cardEmoji} aria-hidden>
          {emoji}
        </span>
        {badge ? <span style={newBadge}>{badge}</span> : null}
      </div>
      <p style={cardKicker}>{kicker}</p>
      <h3 style={cardTitle}>{t}</h3>
      <p style={cardSub}>{s}</p>
      <span style={{ ...cardCta, opacity: to ? 1 : 0.75 }}>{cta}</span>
    </>
  )

  if (to) {
    return (
      <Link to={to} style={card}>
        {body}
      </Link>
    )
  }

  return (
    <div style={{ ...card, cursor: 'default' }} role="group">
      {body}
    </div>
  )
}

export default function Dashboard() {
  const totalProducts = 76
  const openOrders = 4

  const kpis = [
    { label: 'Total Products', value: String(totalProducts) },
    { label: 'Open Orders', value: String(openOrders) },
    { label: 'Total Reviews', value: '0' },
    { label: 'POS Bills Today', value: '0' },
    { label: 'POS Revenue Today', value: '₹0.00' },
    { label: 'GST Collected Today', value: '₹0.00' },
  ]

  const cards = [
    {
      emoji: '🧾',
      kicker: 'POS Billing',
      title: 'Sales',
      sub: 'Select shop and start billing with keyboard shortcuts.',
      to: '/pos',
      cta: 'Open POS →',
    },
    {
      emoji: '❓',
      kicker: 'Help & Info',
      title: 'Support',
      sub: 'Read clear instructions for every admin button and workflow.',
      cta: 'View Help →',
    },
    {
      emoji: '👤',
      kicker: 'Staff',
      title: 'Users',
      sub: 'Create and manage staff accounts.',
      cta: 'Manage staff →',
    },
    {
      emoji: '🔢',
      kicker: 'Counters',
      title: 'Setup',
      sub: 'Manage store counters with PINs and activation.',
      cta: 'Manage counters →',
    },
    {
      emoji: '🏪',
      kicker: 'Stores',
      title: 'Locations',
      sub: 'Manage store branches and details.',
      cta: 'Manage stores →',
    },
    {
      emoji: '📦',
      kicker: 'Stock Transfer',
      title: 'Inventory',
      sub: 'Move stock between shops with logging and checks.',
      cta: 'Transfer stock →',
    },
    {
      emoji: '📊',
      badge: 'NEW',
      kicker: 'Analytics & Insights',
      title: 'Dashboard',
      sub: 'Sales trends, top products, and interactive charts.',
      cta: 'View Dashboard →',
    },
    {
      emoji: '🛒',
      kicker: 'Products',
      title: 'Catalog',
      sub: 'Manage catalog, stock, pricing, and featured items.',
      to: '/admin/products',
      cta: 'Go to products →',
    },
    {
      emoji: '📋',
      kicker: 'Orders',
      title: 'Operations',
      sub: 'Track new orders, update status, and handle issues.',
      cta: 'View orders →',
    },
    {
      emoji: '🖨️',
      kicker: 'POS Orders',
      title: 'Sales',
      sub: 'Browse and reprint POS bills with filters.',
      cta: 'POS orders →',
    },
    {
      emoji: '🧾',
      kicker: 'GST Report',
      title: 'Compliance',
      sub: 'Daily/monthly GST summaries with CSV export.',
      cta: 'View GST →',
    },
    {
      emoji: '↩️',
      kicker: 'Returns',
      title: 'After‑sales',
      sub: 'Process returns and update store stock.',
      cta: 'Create return →',
    },
    {
      emoji: '📁',
      kicker: 'Categories',
      title: 'Structure',
      sub: 'Add and reorganize top‑level and nested categories.',
      cta: 'Edit categories →',
    },
    {
      emoji: '📂',
      kicker: 'Subcategories',
      title: 'Structure',
      sub: 'Manage mobile case types, gadgets types and other subcategories.',
      cta: 'Manage subcategories →',
    },
    {
      emoji: '🏷️',
      kicker: 'Brands',
      title: 'Catalog',
      sub: 'Maintain brands, logos, and sort order.',
      cta: 'Manage brands →',
    },
    {
      emoji: '📱',
      kicker: 'Phone Models',
      title: 'Filters',
      sub: 'Map devices to brands for precise product filters.',
      cta: 'Configure models →',
    },
    {
      emoji: '🎟️',
      kicker: 'Coupons',
      title: 'Marketing',
      sub: 'Create and manage discount codes for promotions.',
      cta: 'Manage coupons →',
    },
    {
      emoji: '🖼️',
      kicker: 'Image Manager',
      title: 'Media',
      sub: 'Upload, sort, and mark primary product images.',
      cta: 'Open media →',
    },
    {
      emoji: '⭐',
      kicker: 'Reviews',
      title: 'Trust',
      sub: 'Approve, hide, or remove customer reviews.',
      cta: 'Moderate reviews →',
    },
    {
      emoji: '🕐',
      kicker: 'My Attendance',
      title: 'Personal',
      sub: 'View your attendance records and check in/out.',
      cta: 'My attendance →',
    },
    {
      emoji: '📅',
      kicker: 'Attendance Management',
      title: 'HR',
      sub: 'Mark attendance, view reports, and manage staff attendance records.',
      cta: 'Manage attendance →',
    },
    {
      emoji: '📊',
      kicker: 'Stock Management',
      title: 'Inventory',
      sub: 'View inventory, adjust stock, track history, and manage low stock alerts.',
      cta: 'Manage stock →',
    },
    {
      emoji: '📜',
      kicker: 'Stock Transfer History',
      title: 'Logs',
      sub: 'View complete history of stock transfers between shops.',
      cta: 'View history →',
    },
    {
      emoji: '🔐',
      kicker: 'Roles & Permissions',
      title: 'Security',
      sub: 'Manage roles, assign permissions, and control access levels.',
      cta: 'Manage roles →',
    },
    {
      emoji: '💰',
      kicker: 'Income & Expense',
      title: 'Finance',
      sub: 'Track income, record expenses, and generate financial reports.',
      cta: 'View finances →',
    },
  ]

  return (
    <div>
      <div style={welcome}>
        <p style={greet}>Welcome back, TamilselvanAK!</p>
        <h1 style={title}>Admin Panel</h1>
        <p style={sub}>
          Dashboard — manage products, orders, categories and more from one place.
        </p>
        <div style={actions}>
          <Link
            to="/"
            style={{ ...btn, background: colors.white, color: colors.textPrimary }}
          >
            View storefront
          </Link>
          <Link
            to="/admin/products/add"
            style={{ ...btn, background: colors.primaryBlack, color: colors.white }}
          >
            + New product
          </Link>
        </div>
      </div>

      <div style={kpiGrid}>
        {kpis.map((k) => (
          <div key={k.label} style={kpi}>
            <p style={kpiLabel}>{k.label}</p>
            <p style={kpiValue}>{k.value}</p>
          </div>
        ))}
      </div>

      <div style={cardGrid}>
        {cards.map((c, i) => (
          <ActionCard key={i} {...c} />
        ))}
      </div>

    </div>
  )
}
