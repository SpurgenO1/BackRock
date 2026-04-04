import { Link } from 'react-router-dom'
import AdminPageShell from '../../components/AdminPageShell.jsx'
import { getApiBase, getDefaultStoreId, isApiConfigured } from '../../api/config.js'
import { adminTheme as t } from '../../styles/adminUI.js'
import { retail } from '../../theme/storePageChrome.js'

function Step({ done, title, detail, last }) {
  return (
    <div
      style={{
        display: 'flex',
        gap: '14px',
        alignItems: 'flex-start',
        padding: '14px 0',
        borderBottom: last ? 'none' : `1px solid ${t.border}`,
      }}
    >
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: 9,
          flexShrink: 0,
          display: 'grid',
          placeItems: 'center',
          fontWeight: 800,
          fontSize: '0.85rem',
          background: done ? retail.btnGradient : t.pageBg,
          color: done ? t.white : t.muted,
          border: done ? 'none' : `1px solid ${t.border}`,
        }}
        aria-hidden
      >
        {done ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: t.muted,
              opacity: 0.35,
              display: 'block',
            }}
          />
        )}
      </div>
      <div>
        <p style={{ margin: 0, fontWeight: 800, fontSize: '0.95rem', color: t.text }}>{title}</p>
        <p style={{ margin: '6px 0 0', fontSize: '0.85rem', color: t.muted, lineHeight: 1.5 }}>{detail}</p>
      </div>
    </div>
  )
}

export default function SetupAdmin() {
  const apiOk = isApiConfigured()
  const base = getApiBase()
  const store = getDefaultStoreId()
  const storeOk = store != null && String(store).trim() !== ''
  const creds = import.meta.env.VITE_API_WITH_CREDENTIALS === 'true'

  const coreReady = [apiOk, storeOk].filter(Boolean).length
  const pct = Math.round((coreReady / 2) * 100)

  return (
    <AdminPageShell
      title="Setup"
      subtitle="Environment checklist for this Vite build. Tune .env and redeploy when values change."
      breadcrumb={[
        { to: '/admin', label: 'Admin' },
        { label: 'Setup' },
      ]}
    >
      <div
        style={{
          marginBottom: '22px',
          padding: '16px 18px',
          borderRadius: t.radiusSm,
          background: 'linear-gradient(90deg, rgba(230, 81, 0, 0.12) 0%, rgba(124, 58, 237, 0.08) 100%)',
          border: `1px solid ${t.border}`,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: t.muted }}>
            Core readiness (API + store)
          </span>
          <span style={{ fontWeight: 800, color: t.accent }}>{pct}%</span>
        </div>
        <div
          style={{
            marginTop: '10px',
            height: 8,
            borderRadius: 999,
            background: t.border,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${pct}%`,
              borderRadius: 999,
              background: retail.btnGradient,
              transition: 'width 0.35s ease',
            }}
          />
        </div>
        <p style={{ margin: '10px 0 0', fontSize: '0.75rem', color: t.muted }}>
          Cookie/credentials below is optional for token-only APIs.
        </p>
      </div>

      <div
        style={{
          borderRadius: t.radius,
          border: `1px solid ${t.border}`,
          background: t.surface,
          padding: '8px 18px 6px',
          boxShadow: t.shadowSm,
          marginBottom: '22px',
        }}
      >
        <Step
          done={apiOk}
          title="API base URL"
          detail={
            apiOk
              ? `Configured: ${base}`
              : 'Set VITE_API_BASE_URL in .env (include /api/v1, no trailing slash).'
          }
        />
        <Step
          done={storeOk}
          title="Default store"
          detail={
            storeOk
              ? `VITE_DEFAULT_STORE_ID = ${String(store)}`
              : 'Optional but recommended for pricing, transfers, and reports that expect a store id.'
          }
        />
        <Step
          last
          done={creds}
          title="Cookie / credentials mode"
          detail={
            creds
              ? 'VITE_API_WITH_CREDENTIALS=true — fetch uses credentials.'
              : 'Leave off for token-only APIs; turn on for session cookies across origins.'
          }
        />
      </div>

      <p style={{ margin: '0 0 12px', fontSize: '0.85rem', color: t.muted }}>
        After changes, restart the dev server so import.meta.env refreshes.
      </p>
      <Link to="/admin/support" style={{ fontWeight: 700, color: t.accent, textDecoration: 'none' }}>
        Support hub →
      </Link>
    </AdminPageShell>
  )
}
