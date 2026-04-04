import { Link } from 'react-router-dom'
import AdminPageShell from '../../components/AdminPageShell.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { adminTheme as t } from '../../styles/adminUI.js'
import { retail } from '../../theme/storePageChrome.js'

const rolePill = (active) => ({
  fontSize: '0.7rem',
  fontWeight: 800,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  padding: '8px 12px',
  borderRadius: '999px',
  border: active ? 'none' : `1px solid ${t.border}`,
  background: active ? retail.btnGradient : t.pageBg,
  color: active ? t.white : t.muted,
})

const card = {
  borderRadius: t.radius,
  border: `1px solid ${t.border}`,
  background: t.surface,
  padding: '20px 18px',
  boxShadow: t.shadowSm,
}

const avatar = {
  width: 44,
  height: 44,
  borderRadius: 14,
  background: 'linear-gradient(135deg, #fed7aa 0%, #fdba74 50%, #c4b5fd 100%)',
  display: 'grid',
  placeItems: 'center',
  fontWeight: 800,
  fontSize: '1rem',
  color: '#431407',
  flexShrink: 0,
}

const row = {
  display: 'flex',
  alignItems: 'center',
  gap: '14px',
  padding: '14px 0',
  borderBottom: `1px solid ${t.border}`,
}

export default function UsersAdmin() {
  const { me } = useAuth()
  const email = me?.email ?? me?.username ?? null
  const initial = email ? String(email).slice(0, 1).toUpperCase() : '?'

  const roster = [
    { name: 'You (signed in)', sub: email ?? 'Session user', tag: 'Current' },
    { name: 'Staff invites', sub: 'Issue invites from your identity provider or Django admin.', tag: 'Planned' },
    { name: 'Roles & permissions', sub: 'Map API groups to POS, catalog, and fulfillment.', tag: 'Planned' },
  ]

  return (
    <AdminPageShell
      title="Users & access"
      subtitle="Who can open admin, POS, and sensitive reports. Wire this to your auth backend when ready."
      breadcrumb={[
        { to: '/admin', label: 'Admin' },
        { label: 'Users' },
      ]}
      actions={
        <Link
          to="/login"
          style={{
            display: 'inline-block',
            padding: '10px 18px',
            fontWeight: 700,
            fontSize: '0.8125rem',
            textDecoration: 'none',
            borderRadius: t.radiusSm,
            background: t.surface,
            color: t.text,
            border: `1px solid ${t.border}`,
          }}
        >
          Sign-in page
        </Link>
      }
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '24px' }}>
        <span style={rolePill(true)}>Staff</span>
        <span style={rolePill(false)}>B2B customer</span>
        <span style={rolePill(false)}>Storefront</span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <div style={{ ...card, background: 'linear-gradient(160deg, #fffbeb 0%, #ffffff 55%)' }}>
          <p style={{ margin: '0 0 6px', fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.12em', color: t.muted, textTransform: 'uppercase' }}>
            Session
          </p>
          <p style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800, color: t.text }}>{email ?? 'Not loaded'}</p>
          <p style={{ margin: '10px 0 0', fontSize: '0.85rem', color: t.muted, lineHeight: 1.5 }}>
            This row reflects the browser session from AuthContext. Hook staff APIs here when available.
          </p>
        </div>
        <div style={card}>
          <p style={{ margin: '0 0 6px', fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.12em', color: t.muted, textTransform: 'uppercase' }}>
            Next steps
          </p>
          <ul style={{ margin: 0, paddingLeft: '1.1rem', color: t.muted, fontSize: '0.875rem', lineHeight: 1.6 }}>
            <li>List staff users from your API</li>
            <li>Toggle active / suspended</li>
            <li>Assign POS vs catalog scopes</li>
          </ul>
        </div>
      </div>

      <div style={card}>
        <h2 style={{ margin: '0 0 16px', fontSize: '1rem', fontWeight: 800 }}>Roster preview</h2>
        {roster.map((r) => (
          <div key={r.name} style={{ ...row, borderBottom: r === roster[roster.length - 1] ? 'none' : row.borderBottom }}>
            <div style={avatar} aria-hidden>
              {r.name.startsWith('You') ? initial : r.name.slice(0, 1)}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 800 }}>{r.name}</span>
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                    color: t.accent,
                    textTransform: 'uppercase',
                  }}
                >
                  {r.tag}
                </span>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: t.muted, lineHeight: 1.45 }}>{r.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </AdminPageShell>
  )
}
