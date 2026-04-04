import { Link } from 'react-router-dom'
import { sf } from '../theme/storefront.js'
import { storeChrome } from '../theme/storePageChrome.js'

/**
 * @param {{
 *   title: string
 *   tagline?: string | null
 *   children: import('react').ReactNode
 *   maxWidth?: 'wide' | 'narrow'
 *   breadcrumb?: Array<{ to?: string, label: string }>
 *   showBrandBar?: boolean
 * }} props
 */
export default function StorePageShell({
  title,
  tagline,
  children,
  maxWidth = 'wide',
  breadcrumb,
  showBrandBar = true,
}) {
  const innerStyle = maxWidth === 'narrow' ? storeChrome.innerNarrow : storeChrome.inner

  const crumbs = breadcrumb ?? [{ to: '/', label: 'Home' }, { label: title }]

  return (
    <div style={{ width: '100%', background: sf.pageBg }}>
      {showBrandBar ? (
        <div style={storeChrome.brandBar}>Shop by category — mobiles, accessories &amp; more</div>
      ) : null}

      <div style={innerStyle}>
        <p style={storeChrome.breadcrumb}>
          {crumbs.map((c, i) => (
            <span key={`${c.label}-${i}`}>
              {i > 0 ? <span style={{ margin: '0 8px', color: '#9e9e9e' }}>/</span> : null}
              {c.to ? (
                <Link to={c.to} style={storeChrome.breadcrumbLink}>
                  {c.label}
                </Link>
              ) : (
                <span style={{ fontWeight: 600, color: sf.text }}>{c.label}</span>
              )}
            </span>
          ))}
        </p>

        <div style={storeChrome.catalogShell}>
          <header style={storeChrome.masthead}>
            <h1 className="br-display" style={storeChrome.mastheadTitle}>
              {title}
            </h1>
            {tagline ? <p style={storeChrome.mastheadTagline}>{tagline}</p> : null}
          </header>
          <div style={storeChrome.body}>{children}</div>
        </div>
      </div>
    </div>
  )
}
