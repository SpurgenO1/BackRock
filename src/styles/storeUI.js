/**
 * Storefront UI tokens — primary CTA uses brand blue (see theme/storefront.js).
 */
import { sf, fk } from '../theme/storefront.js'

export const borderRadius = '12px'
export const borderRadiusSm = '10px'
export const cardShadow = sf.shadowCard
export const transition = '0.22s cubic-bezier(0.22, 1, 0.36, 1)'

export const theme = {
  card: {
    background: sf.white,
    borderRadius,
    boxShadow: cardShadow,
    padding: '20px 22px',
    border: `1px solid ${fk.border}`,
    transition: `box-shadow ${transition}, transform ${transition}, border-color ${transition}`,
  },
  buttonPrimary: {
    background: fk.orange,
    color: fk.white,
    border: 'none',
    borderRadius: borderRadiusSm,
    padding: '12px 22px',
    cursor: 'pointer',
    fontSize: '0.9375rem',
    fontWeight: 700,
    fontFamily: 'inherit',
    textDecoration: 'none',
    display: 'inline-block',
    textAlign: 'center',
    boxSizing: 'border-box',
    boxShadow: '0 1px 2px rgba(40, 116, 240, 0.25)',
    transition: `background-color ${transition}, transform ${transition}, box-shadow ${transition}`,
  },
  buttonSecondary: {
    background: sf.white,
    color: fk.text,
    border: `1px solid ${fk.border}`,
    borderRadius: borderRadiusSm,
    padding: '11px 20px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: 600,
    fontFamily: 'inherit',
    transition: `background-color ${transition}, border-color ${transition}, box-shadow ${transition}`,
  },
  pageContainer: {
    maxWidth: '1080px',
    margin: '0 auto',
    padding: '16px 16px 48px',
  },
  pageTitle: {
    fontSize: '1.75rem',
    fontWeight: 700,
    color: sf.text,
    margin: '0 0 8px',
    letterSpacing: '-0.025em',
    lineHeight: 1.2,
  },
  pageSubtitle: {
    color: sf.textMuted,
    margin: '0 0 32px',
    fontSize: '0.9375rem',
    lineHeight: 1.55,
  },
}

export function formatRupee(amount) {
  const n = typeof amount === 'number' ? amount : Number(amount)
  if (Number.isNaN(n)) return '₹—'
  return `₹${n.toLocaleString('en-IN')}`
}
