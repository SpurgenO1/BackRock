import { Link } from 'react-router-dom'
import AdminPageShell from '../../components/AdminPageShell.jsx'
import { adminTheme as t } from '../../styles/adminUI.js'
import { retail } from '../../theme/storePageChrome.js'

const tileBase = {
  position: 'relative',
  borderRadius: t.radius,
  padding: '20px 18px 22px',
  border: `1px solid ${t.border}`,
  background: t.surface,
  boxShadow: t.shadowSm,
  overflow: 'hidden',
  textDecoration: 'none',
  color: t.text,
  display: 'block',
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  boxSizing: 'border-box',
}

const accentBar = (deg) => ({
  position: 'absolute',
  left: 0,
  top: 0,
  bottom: 0,
  width: '5px',
  background: deg === 'orange' ? retail.btnGradient : 'linear-gradient(180deg, #7c3aed 0%, #4f46e5 100%)',
})

const kicker = {
  fontSize: '0.65rem',
  fontWeight: 800,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: t.muted,
  margin: '0 0 8px',
}

const h3 = {
  margin: '0 0 10px',
  fontSize: '1.1rem',
  fontWeight: 800,
  letterSpacing: '-0.02em',
}

const body = {
  margin: 0,
  fontSize: '0.875rem',
  lineHeight: 1.55,
  color: t.muted,
}

const grid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
  gap: '16px',
}

const pillRow = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '8px',
  marginTop: '14px',
}

const pill = {
  fontSize: '0.7rem',
  fontWeight: 700,
  padding: '6px 10px',
  borderRadius: '999px',
  border: `1px solid ${t.border}`,
  background: t.pageBg,
  color: t.text,
}

const strip = {
  marginTop: '28px',
  padding: '18px 20px',
  borderRadius: t.radius,
  border: `1px solid ${t.border}`,
  background: 'linear-gradient(135deg, #fff7ed 0%, #faf5ff 100%)',
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '14px',
}

export default function SupportAdmin() {
  return (
    <AdminPageShell
      title="Support & help"
      subtitle="Shortcuts for staff workflows, API context, and where to go when something breaks."
      breadcrumb={[
        { to: '/admin', label: 'Admin' },
        { label: 'Support' },
      ]}
    >
      <div style={grid}>
        <Link
          to="/pos"
          style={tileBase}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)'
            e.currentTarget.style.boxShadow = t.shadowMd
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = ''
            e.currentTarget.style.boxShadow = t.shadowSm
          }}
        >
          <span style={accentBar('orange')} aria-hidden />
          <div style={{ position: 'relative', paddingLeft: '12px' }}>
            <p style={kicker}>POS</p>
            <h3 style={h3}>POS billing</h3>
            <p style={body}>Open the register: line items, shortcuts, and in-store checkout.</p>
            <div style={pillRow}>
              <span style={pill}>/pos</span>
              <span style={pill}>Staff only</span>
            </div>
          </div>
        </Link>

        <Link
          to="/admin/sales"
          style={tileBase}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)'
            e.currentTarget.style.boxShadow = t.shadowMd
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = ''
            e.currentTarget.style.boxShadow = t.shadowSm
          }}
        >
          <span style={{ ...accentBar('violet'), background: 'linear-gradient(180deg, #0f766e 0%, #115e59 100%)' }} aria-hidden />
          <div style={{ position: 'relative', paddingLeft: '12px' }}>
            <p style={kicker}>Reporting</p>
            <h3 style={h3}>Sales by day</h3>
            <p style={body}>Daily totals from the reporting API — filter by store when needed.</p>
            <div style={pillRow}>
              <span style={pill}>sales-by-day</span>
            </div>
          </div>
        </Link>

        <Link to="/admin/orders" style={tileBase} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = t.shadowMd }} onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = t.shadowSm }}>
          <span style={accentBar('orange')} aria-hidden />
          <div style={{ position: 'relative', paddingLeft: '12px' }}>
            <p style={kicker}>Operations</p>
            <h3 style={h3}>Order queue</h3>
            <p style={body}>Open the staff orders list, drill into a single order, and update line fulfillment.</p>
            <div style={pillRow}>
              <span style={pill}>staff-orders</span>
              <span style={pill}>Fulfillment</span>
            </div>
          </div>
        </Link>

        <Link to="/admin/setup" style={tileBase} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = t.shadowMd }} onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = t.shadowSm }}>
          <span style={accentBar('violet')} aria-hidden />
          <div style={{ position: 'relative', paddingLeft: '12px' }}>
            <p style={kicker}>Environment</p>
            <h3 style={h3}>Setup checklist</h3>
            <p style={body}>Confirm API URL, default store, and credentials before debugging endpoints.</p>
            <div style={pillRow}>
              <span style={pill}>.env</span>
              <span style={pill}>Health</span>
            </div>
          </div>
        </Link>

        <a
          href="/contact"
          style={tileBase}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)'
            e.currentTarget.style.boxShadow = t.shadowMd
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = ''
            e.currentTarget.style.boxShadow = t.shadowSm
          }}
        >
          <span style={{ ...accentBar('orange'), background: 'linear-gradient(180deg, #0d9488 0%, #0f766e 100%)' }} aria-hidden />
          <div style={{ position: 'relative', paddingLeft: '12px' }}>
            <p style={kicker}>Storefront</p>
            <h3 style={h3}>Contact page</h3>
            <p style={body}>Public contact form and store details customers see on the site.</p>
            <div style={pillRow}>
              <span style={pill}>Customers</span>
            </div>
          </div>
        </a>

        <div style={{ ...tileBase, cursor: 'default' }}>
          <span style={{ ...accentBar('violet'), background: 'linear-gradient(180deg, #ea580c 0%, #c2410c 100%)' }} aria-hidden />
          <div style={{ position: 'relative', paddingLeft: '12px' }}>
            <p style={kicker}>Reference</p>
            <h3 style={h3}>Common fixes</h3>
            <p style={body}>
              401/403 usually means session or staff role. Empty lists often mean wrong store filter or pagination.
              Check browser network tab for the failing path.
            </p>
            <div style={pillRow}>
              <span style={pill}>Auth</span>
              <span style={pill}>CORS</span>
              <span style={pill}>Store scope</span>
            </div>
          </div>
        </div>
      </div>

      <div style={strip}>
        <div>
          <p style={{ margin: '0 0 4px', fontWeight: 800, fontSize: '0.95rem', color: t.text }}>Need backend help?</p>
          <p style={{ margin: 0, fontSize: '0.85rem', color: t.muted }}>
            Escalate with request path, status code, and the store id you used.
          </p>
        </div>
        <Link
          to="/admin"
          style={{
            ...pill,
            textDecoration: 'none',
            background: retail.btnGradient,
            color: t.white,
            border: 'none',
            padding: '10px 18px',
            fontSize: '0.8rem',
            boxShadow: '0 2px 10px rgba(230, 81, 0, 0.25)',
          }}
        >
          Back to dashboard
        </Link>
      </div>
    </AdminPageShell>
  )
}
