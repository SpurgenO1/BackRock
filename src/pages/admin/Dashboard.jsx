import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getDashboardSummary } from '../../api/adminApi.js'
import { isApiConfigured } from '../../api/config.js'
import { useAuth } from '../../context/AuthContext.jsx'
import AdminPageShell from '../../components/AdminPageShell.jsx'
import { adminTheme as t } from '../../styles/adminUI.js'
import { retail } from '../../theme/storePageChrome.js'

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

const markWrap = {
  width: 44,
  height: 44,
  borderRadius: 14,
  background: retail.btnGradient,
  color: t.white,
  display: 'grid',
  placeItems: 'center',
  fontWeight: 800,
  fontSize: '0.7rem',
  letterSpacing: '-0.02em',
  flexShrink: 0,
  boxShadow: '0 2px 10px rgba(230, 81, 0, 0.22)',
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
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

function KpiTile({ label, value }) {
  const [hover, setHover] = useState(false)
  return (
    <div
      style={{
        ...kpi,
        borderColor: hover ? t.accent : t.border,
        transform: hover ? 'translateY(-3px)' : 'translateY(0)',
        boxShadow: hover ? t.shadowMd : t.shadowSm,
        transition: `transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease`,
        cursor: 'default',
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <p style={kpiLabel}>{label}</p>
      <p style={{ ...kpiValue, fontSize: value.length > 18 ? '0.95rem' : '1.5rem' }}>{value}</p>
    </div>
  )
}

function deriveMark(heading, kicker) {
  const a = String(kicker || '')
    .split(/\s+/)
    .filter(Boolean)
  if (a.length >= 2) return `${a[0][0] ?? ''}${a[1][0] ?? ''}`.toUpperCase().slice(0, 3)
  const w = String(heading || '').replace(/[^a-zA-Z0-9]/g, '')
  return w.slice(0, 2).toUpperCase() || 'BR'
}

function ActionCard({ mark: markProp, badge, kicker, title: heading, sub: s, to, cta }) {
  const [hover, setHover] = useState(false)
  const mark = markProp ?? deriveMark(heading, kicker)
  const interactive = Boolean(to)

  const shell = {
    ...card,
    cursor: interactive ? 'pointer' : 'default',
    transform: interactive && hover ? 'translateY(-5px)' : 'translateY(0)',
    boxShadow: interactive && hover ? t.shadowMd : t.shadowSm,
    borderColor: interactive && hover ? t.accent : t.border,
  }

  const markStyle = {
    ...markWrap,
    transform: interactive && hover ? 'scale(1.06)' : 'scale(1)',
    boxShadow:
      interactive && hover
        ? '0 4px 16px rgba(230, 81, 0, 0.35)'
        : markWrap.boxShadow,
  }

  const body = (
    <>
      <div style={cardTop}>
        <span style={markStyle} aria-hidden>
          {mark}
        </span>
        {badge ? <span style={newBadge}>{badge}</span> : null}
      </div>
      <p style={cardKicker}>{kicker}</p>
      <h3 style={cardTitle}>{heading}</h3>
      <p style={cardSub}>{s}</p>
      <span
        style={{
          ...cardCta,
          color: interactive ? t.accent : t.muted,
          opacity: interactive ? 1 : 0.8,
        }}
      >
        {cta}
      </span>
    </>
  )

  if (to) {
    return (
      <Link
        to={to}
        style={shell}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
      >
        {body}
      </Link>
    )
  }

  return (
    <div style={shell} role="group">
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
      mark: 'POS',
      kicker: 'POS Billing',
      title: 'Sales',
      sub: 'Select shop and start billing with keyboard shortcuts.',
      to: '/pos',
      cta: 'Open POS',
    },
    {
      mark: 'HP',
      kicker: 'Help & Info',
      title: 'Support',
      sub: 'Read clear instructions for every admin button and workflow.',
      to: '/admin/support',
      cta: 'Open support',
    },
    {
      mark: 'US',
      kicker: 'Staff',
      title: 'Users',
      sub: 'Create and manage staff accounts.',
      to: '/admin/users',
      cta: 'Manage users',
    },
    {
      mark: 'ST',
      kicker: 'Environment',
      title: 'Setup',
      sub: 'Environment checklist, store defaults, and credentials.',
      to: '/admin/setup',
      cta: 'Open setup',
    },
    {
      mark: 'LO',
      kicker: 'Stores',
      title: 'Locations',
      sub: 'Manage store branches and details.',
      cta: 'Manage stores (API)',
    },
    {
      mark: 'MV',
      kicker: 'Stock Transfer',
      title: 'Moves',
      sub: 'Move stock between shops with logging and checks.',
      to: '/admin/transfers',
      cta: 'Transfers',
    },
    {
      mark: 'AN',
      badge: 'NEW',
      kicker: 'Analytics & Insights',
      title: 'Insights',
      sub: 'Sales trends, top products, and reporting payload from the API.',
      to: '/admin/analytics',
      cta: 'View analytics',
    },
    {
      mark: 'PQ',
      kicker: 'POD',
      title: 'Print queue',
      sub: 'Print-on-demand jobs and statuses.',
      to: '/admin/pod-queue',
      cta: 'Open queue',
    },
    {
      mark: 'VD',
      kicker: 'Vendor',
      title: 'Custom PO',
      sub: 'Partner / outsourced line cases.',
      to: '/admin/vendor-cases',
      cta: 'View cases',
    },
    {
      mark: 'B2',
      kicker: 'B2B',
      title: 'Price lists',
      sub: 'Lists, items, groups, and B2B customers.',
      to: '/admin/price-lists',
      cta: 'Open B2B',
    },
    {
      mark: 'CT',
      kicker: 'Products',
      title: 'Catalog',
      sub: 'Manage catalog, stock, pricing, and featured items.',
      to: '/admin/products',
      cta: 'Go to products',
    },
    {
      mark: 'OP',
      kicker: 'Orders',
      title: 'Operations',
      sub: 'Track new orders, update status, and handle issues.',
      to: '/admin/orders',
      cta: 'View orders',
    },
    {
      mark: 'SR',
      kicker: 'POS Orders',
      title: 'Sales report',
      sub: 'Browse and reprint POS bills with filters.',
      to: '/admin/sales',
      cta: 'Sales by day',
    },
    {
      mark: 'GS',
      kicker: 'GST Report',
      title: 'Compliance',
      sub: 'Daily/monthly GST summaries with CSV export.',
      cta: 'GST (API)',
    },
    {
      mark: 'RT',
      kicker: 'Returns',
      title: 'After-sales',
      sub: 'Process returns and update store stock.',
      cta: 'Returns (API)',
    },
    {
      mark: 'CA',
      kicker: 'Categories',
      title: 'Structure',
      sub: 'Add and reorganize top-level and nested categories.',
      to: '/admin/categories',
      cta: 'Edit categories',
    },
    {
      mark: 'SC',
      kicker: 'Subcategories',
      title: 'Structure',
      sub: 'Manage mobile case types, gadgets types and other subcategories.',
      cta: 'Subcategories (API)',
    },
    {
      mark: 'BR',
      kicker: 'Brands',
      title: 'Catalog',
      sub: 'Maintain brands, logos, and sort order.',
      cta: 'Brands (API)',
    },
    {
      mark: 'MD',
      kicker: 'Phone Models',
      title: 'Filters',
      sub: 'Map devices to brands for precise product filters.',
      cta: 'Models (API)',
    },
    {
      mark: 'CP',
      kicker: 'Coupons',
      title: 'Marketing',
      sub: 'Create and manage discount codes for promotions.',
      cta: 'Coupons (API)',
    },
    {
      mark: 'IM',
      kicker: 'Image Manager',
      title: 'Media',
      sub: 'Upload, sort, and mark primary product images.',
      cta: 'Media (API)',
    },
    {
      mark: 'RV',
      kicker: 'Reviews',
      title: 'Trust',
      sub: 'Approve, hide, or remove customer reviews.',
      cta: 'Reviews (API)',
    },
    {
      mark: 'AT',
      kicker: 'My Attendance',
      title: 'Personal',
      sub: 'View your attendance records and check in/out.',
      cta: 'Attendance (API)',
    },
    {
      mark: 'HR',
      kicker: 'Attendance Management',
      title: 'HR',
      sub: 'Mark attendance, view reports, and manage staff attendance records.',
      cta: 'HR attendance (API)',
    },
    {
      mark: 'SK',
      kicker: 'Stock Management',
      title: 'Inventory',
      sub: 'View inventory, adjust stock, track history, and manage low stock alerts.',
      to: '/admin/inventory',
      cta: 'Manage stock',
    },
    {
      mark: 'TH',
      kicker: 'Stock Transfer History',
      title: 'Logs',
      sub: 'View complete history of stock transfers between shops.',
      to: '/admin/transfers',
      cta: 'View history',
    },
    {
      mark: 'TD',
      kicker: 'Sales',
      title: 'Trends',
      sub: 'Daily sales from the reporting API.',
      to: '/admin/sales',
      cta: 'Sales by day',
    },
    {
      mark: 'RL',
      kicker: 'Roles & Permissions',
      title: 'Security',
      sub: 'Manage roles, assign permissions, and control access levels.',
      cta: 'Roles (API)',
    },
    {
      mark: 'FI',
      kicker: 'Income & Expense',
      title: 'Finance',
      sub: 'Track income, record expenses, and generate financial reports.',
      cta: 'Finance (API)',
    },
  ]

  const userLabel = me?.email ?? me?.username ?? 'there'

  return (
    <AdminPageShell
      title="Dashboard"
      subtitle={`Command center for catalog, orders, and in-store billing. Signed in as ${userLabel}.`}
      contain={false}
      actions={
        <div style={actions}>
          <Link to="/" style={{ ...btn, background: t.surface, color: t.text }}>
            View storefront
          </Link>
          <Link
            to="/admin/products/add"
            style={{ ...btn, background: t.accent, color: t.white, borderColor: t.accent }}
          >
            + New product
          </Link>
        </div>
      }
    >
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
          <KpiTile key={k.label} label={k.label} value={k.value} />
        ))}
      </div>

      <div style={cardGrid}>
        {cards.map((c, i) => (
          <ActionCard key={i} {...c} />
        ))}
      </div>
    </AdminPageShell>
  )
}
