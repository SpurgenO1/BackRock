/**
 * Shared storefront page shell — matches catalogue (Lot / retail orange, white cards).
 */
import { sf } from './storefront.js'

export const retail = {
  orange: '#e65100',
  orangeHover: '#ef6c00',
  orangeSoft: '#fff3e0',
  brandBarGradient: 'linear-gradient(90deg, #e65100 0%, #f57c00 100%)',
  btnGradient: 'linear-gradient(135deg, #e65100 0%, #f57c00 100%)',
}

export const storeChrome = {
  brandBar: {
    background: retail.brandBarGradient,
    color: '#fff',
    padding: '10px 20px',
    fontSize: '0.8rem',
    fontWeight: 700,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
  },
  inner: {
    maxWidth: '1320px',
    margin: '0 auto',
    padding: '0 16px 48px',
    boxSizing: 'border-box',
  },
  breadcrumb: {
    fontSize: '0.8rem',
    color: sf.textMuted,
    padding: '12px 0',
    margin: 0,
  },
  breadcrumbLink: {
    color: retail.orange,
    textDecoration: 'none',
    fontWeight: 600,
  },
  catalogShell: {
    background: sf.white,
    border: `1px solid ${sf.border}`,
    borderRadius: '12px',
    boxShadow: sf.shadowCard,
    overflow: 'hidden',
  },
  masthead: {
    background: sf.white,
    padding: 'clamp(18px, 2.8vw, 26px) clamp(18px, 2.5vw, 28px) 18px',
    borderBottom: `3px solid ${retail.orange}`,
  },
  mastheadTitle: {
    margin: 0,
    fontSize: 'clamp(1.25rem, 2.8vw, 1.75rem)',
    fontWeight: 800,
    color: '#212121',
    letterSpacing: '-0.02em',
    lineHeight: 1.2,
  },
  mastheadTagline: {
    margin: '8px 0 0',
    fontSize: '0.875rem',
    lineHeight: 1.55,
    color: sf.textMuted,
    maxWidth: '42rem',
  },
  body: {
    padding: 'clamp(18px, 2.4vw, 26px)',
  },
  /** Narrower inner for cart-style pages */
  innerNarrow: {
    maxWidth: '960px',
    margin: '0 auto',
    padding: '0 16px 48px',
    boxSizing: 'border-box',
  },
}
