/**
 * Storefront UI tokens — built on theme/colors.js
 */
import { colors, accent } from '../theme/colors.js'

export const borderRadius = '2px'
export const borderRadiusSm = '2px'
export const cardShadow = '0 2px 10px rgba(0,0,0,0.1)'
export const transition = '0.2s ease'

export const theme = {
  card: {
    background: colors.white,
    borderRadius,
    boxShadow: cardShadow,
    padding: '18px 20px',
    border: `1px solid ${colors.borderGray}`,
    transition: `box-shadow ${transition}, transform ${transition}`,
  },
  buttonPrimary: {
    background: accent.buttonBg,
    color: accent.buttonText,
    border: 'none',
    borderRadius: borderRadiusSm,
    padding: '12px 20px',
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: 600,
    fontFamily: 'inherit',
    textDecoration: 'none',
    display: 'inline-block',
    textAlign: 'center',
    boxSizing: 'border-box',
    transition: `background-color ${transition}, transform ${transition}, box-shadow ${transition}`,
  },
  buttonSecondary: {
    background: 'transparent',
    color: colors.textPrimary,
    border: `1px solid ${colors.borderGray}`,
    borderRadius: borderRadiusSm,
    padding: '10px 18px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: 600,
    fontFamily: 'inherit',
    transition: `background-color ${transition}, border-color ${transition}`,
  },
  pageContainer: {
    maxWidth: '1080px',
    margin: '0 auto',
    padding: '8px 4px 40px',
  },
  pageTitle: {
    fontSize: '1.85rem',
    fontWeight: 700,
    color: colors.textPrimary,
    margin: '0 0 6px',
    letterSpacing: '-0.03em',
  },
  pageSubtitle: {
    color: colors.textSecondary,
    margin: '0 0 28px',
    fontSize: '1rem',
    lineHeight: 1.5,
  },
}

export function formatRupee(amount) {
  const n = typeof amount === 'number' ? amount : Number(amount)
  if (Number.isNaN(n)) return '₹—'
  return `₹${n.toLocaleString('en-IN')}`
}
