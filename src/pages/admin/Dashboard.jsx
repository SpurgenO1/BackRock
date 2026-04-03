import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getDashboardSummary } from '../../api/adminApi.js'
import { isApiConfigured } from '../../api/config.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { adminTheme as t } from '../../styles/adminUI.js'
import { fonts } from '../../theme/monochrome.js'

const welcome = {
  marginBottom: '28px',
}

const greet = {
  fontSize: '0.95rem',
  color: t.muted,
  margin: '0 0 6px',
}

const title = {
  fontFamily: fonts.display,
  fontSize: 'clamp(1.5rem, 4vw, 2rem)',
  margin: '0 0 10px',
  color: t.text,
}

const sub = {
  margin: '0 0 20px',
  color: t.muted,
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
  borderRadius: t.radiusSm,
  border: `1px solid ${t.border}`,
}

const kpiGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
  gap: '14px',
  marginBottom: '36px',
}

const kpi = {
  border: `1px solid ${t.border}`,
  background: t.surface,
  padding: '18px 16px',
  borderRadius: t.radiusSm,
  boxShadow: t.shadowSm,
}

const kpiLabel = {
  fontSize: '0.7rem',
  fontWeight: 700,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: t.muted,
  margin: '0 0 8px',
}

const kpiValue = {
  fontSize: '1.5rem',
  fontWeight: 800,
  margin: 0,
  color: t.text,
}

const cardGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
  gap: '16px',
}

const card = {
  border: `1px solid ${t.border}`,
  background: t.surface,
  padding: '20px 18px',
  borderRadius: t.radiusSm,
  textDecoration: 'none',
  color: t.text,
  display: 'block',
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  boxShadow: t.shadowSm,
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
  color: t.muted,
  margin: '0 0 6px',
}

const cardTitle = {
  fontSize: '1.05rem',
  fontWeight: 800,
  margin: '0 0 6px',
}

const cardSub = {
  fontSize: '0.8rem',
  color: t.muted,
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
  border: `1px solid ${t.accent}`,
  background: t.accent,
  color: t.white,
  borderRadius: '4px',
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

function fmtMoney(v) {
  if (v == null || v === '') return '—'
  const n = Number(v)
  if (Number.isFinite(n)) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n)
  }
  return String(v)
}

export default function Dashboard() {
  const { me } = useAuth()
  const [storeId, setStoreId] = useState('')

  const dashQ = useQuery({
    queryKey: ['dashboard-summary', storeId],
    queryFn: () =>
      getDashboardSummary(
        storeId.trim() ? { store: storeId.trim(), store_id: storeId.trim() } : {},
      ),
    enabled: isApiConfigured(),
  })

  const staticKpis = [
    { label: 'Total Products', value: '76' },
    { label: 'Open Orders', value: '4' },
    { label: 'Total Reviews', value: '0' },
    { label: 'POS Bills Today', value: '0' },
    { label: 'POS Revenue Today', value: '₹0.00' },
    { label: 'GST Collected Today', value: '₹0.00' },
  ]

  let kpis = staticKpis
  if (isApiConfigured() && dashQ.isSuccess && dashQ.data && typeof dashQ.data === 'object') {
    const d = /** @type {Record<string, unknown>} */ (dashQ.data)
    const gst = d.gst_today ?? d.gst ?? d.tax_today
    const gstObj = gst && typeof gst === 'object' ? /** @type {Record<string, unknown>} */ (gst) : null
    kpis = [
      {
        label: 'Total Products',
        value: String(d.products_count ?? d.product_count ?? d.products ?? '—'),
      },
      {
        label: 'Open Orders',
        value: String(d.open_orders ?? d.orders_open ?? d.pending_orders ?? '—'),
      },
      {
        label: 'Reviews (pending)',
        value: String(d.reviews_pending ?? d.pending_reviews ?? d.moderation_queue ?? '—'),
      },
      {
        label: 'POS Bills Today',
        value: String(d.pos_bills_today ?? d.bills_today ?? '—'),
      },
      {
        label: 'POS Revenue Today',
        value: fmtMoney(d.pos_revenue_today ?? d.revenue_today),
      },
      {
        label: 'GST Today',
        value:
          gstObj && (gstObj.cgst != null || gstObj.igst != null)
            ? `CGST ${fmtMoney(gstObj.cgst)} · SGST ${fmtMoney(gstObj.sgst)} · IGST ${fmtMoney(gstObj.igst)}`
            : fmtMoney(typeof gst === 'number' || typeof gst === 'string' ? gst : d.gst_collected_today),
      },
    ]
  }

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
      sub: 'Sales trends, top products, and reporting payload from the API.',
      to: '/admin/analytics',
      cta: 'View Dashboard →',
    },
    {
      emoji: '🖨️',
      kicker: 'POD',
      title: 'Print queue',
      sub: 'Print-on-demand jobs and statuses.',
      to: '/admin/pod-queue',
      cta: 'Open queue →',
    },
    {
      emoji: '🏭',
      kicker: 'Vendor',
      title: 'Custom PO',
      sub: 'Partner / outsourced line cases.',
      to: '/admin/vendor-cases',
      cta: 'View cases →',
    },
    {
      emoji: '💼',
      kicker: 'B2B',
      title: 'Price lists',
      sub: 'Lists, items, groups, and B2B customers.',
      to: '/admin/price-lists',
      cta: 'Open B2B →',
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
      to: '/admin/orders',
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
      to: '/admin/categories',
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
      to: '/admin/inventory',
      cta: 'Manage stock →',
    },
    {
      emoji: '📜',
      kicker: 'Stock Transfer History',
      title: 'Logs',
      sub: 'View complete history of stock transfers between shops.',
      to: '/admin/transfers',
      cta: 'View history →',
    },
    {
      emoji: '📈',
      kicker: 'Sales',
      title: 'Trends',
      sub: 'Daily sales from the reporting API.',
      to: '/admin/sales',
      cta: 'Sales by day →',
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
        <p style={greet}>
          Welcome back{me?.email || me?.username ? `, ${me.email ?? me.username}` : ', TamilselvanAK'}!
        </p>
        <h1 style={title}>Admin Panel</h1>
        <p style={sub}>
          Dashboard — manage products, orders, categories and more from one place.
        </p>
        <div style={actions}>
          <Link
            to="/"
            style={{ ...btn, background: t.surface, color: t.text }}
          >
            View storefront
          </Link>
          <Link
            to="/admin/products/add"
            style={{ ...btn, background: t.accent, color: t.white, borderColor: t.accent }}
          >
            + New product
          </Link>
        </div>
      </div>

      {isApiConfigured() ? (
        <div style={{ marginBottom: '16px', maxWidth: '360px' }}>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px' }}>
            Store (dashboard + GST cards)
          </label>
          <input
            value={storeId}
            onChange={(e) => setStoreId(e.target.value)}
            placeholder="store id — optional"
            style={{
              width: '100%',
              padding: '10px 12px',
              border: `1px solid ${t.border}`,
              borderRadius: t.radiusSm,
              fontFamily: 'inherit',
              boxSizing: 'border-box',
            }}
          />
          {dashQ.isFetching ? (
            <p style={{ fontSize: '0.8rem', color: t.muted, margin: '8px 0 0' }}>
              Refreshing summary…
            </p>
          ) : null}
          {dashQ.isError ? (
            <p style={{ fontSize: '0.8rem', color: '#B91C1C', margin: '8px 0 0' }}>
              Using static KPIs — API summary unavailable.
            </p>
          ) : null}
        </div>
      ) : null}

      <div style={kpiGrid}>
        {kpis.map((k) => (
          <div key={k.label} style={kpi}>
            <p style={kpiLabel}>{k.label}</p>
            <p style={{ ...kpiValue, fontSize: k.value.length > 18 ? '0.95rem' : '1.5rem' }}>{k.value}</p>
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
