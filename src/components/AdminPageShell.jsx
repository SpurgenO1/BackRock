import { Link } from 'react-router-dom'
import { adminTheme as t, adminChrome as c } from '../styles/adminUI.js'

/**
 * Consistent admin page header + optional content card (matches retail orange accent).
 *
 * @param {{
 *   title: string
 *   subtitle?: string | null
 *   breadcrumb?: Array<{ to?: string, label: string }>
 *   actions?: import('react').ReactNode
 *   children: import('react').ReactNode
 *   contain?: boolean
 * }} props
 * If contain is false, children render without the outer white card (e.g. dashboard grids).
 */
export default function AdminPageShell({
  title,
  subtitle,
  breadcrumb,
  actions,
  children,
  contain = true,
}) {
  const crumbs = breadcrumb ?? [{ to: '/admin', label: 'Admin' }, { label: title }]

  return (
    <div>
      <header style={c.hero}>
        <div style={c.heroAccent} aria-hidden />
        <div style={c.heroPattern} aria-hidden />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <nav style={c.breadcrumb} aria-label="Breadcrumb">
            {crumbs.map((cr, i) => (
              <span key={`${cr.label}-${i}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                {i > 0 ? <span style={{ color: '#c4c4c4' }}>/</span> : null}
                {cr.to ? (
                  <Link to={cr.to} style={{ color: t.accent, textDecoration: 'none', fontWeight: 700 }}>
                    {cr.label}
                  </Link>
                ) : (
                  <span style={{ color: t.text }}>{cr.label}</span>
                )}
              </span>
            ))}
          </nav>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '16px',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <h1 className="br-display" style={c.pageTitle}>
                {title}
              </h1>
              {subtitle ? <p style={c.pageSubtitle}>{subtitle}</p> : null}
            </div>
            {actions ? <div style={{ flexShrink: 0 }}>{actions}</div> : null}
          </div>
        </div>
      </header>
      {contain ? <div style={c.contentCard}>{children}</div> : children}
    </div>
  )
}
