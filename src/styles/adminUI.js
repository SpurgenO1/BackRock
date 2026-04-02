/**
 * Admin dashboard styles — aligned with theme/colors.js
 */
import { colors } from '../theme/colors.js'

export const admin = {
  sidebarBg: colors.softBlack,
  sidebarText: colors.white,
  sidebarMuted: '#D1D5DB',
  primaryBlue: colors.primaryBlue,
  primaryBlueHover: colors.primaryBlueHover,
  pageBg: colors.bgLight,

  radius: '12px',
  radiusSm: '10px',
  shadow: '0 2px 10px rgba(0,0,0,0.1)',
  pad: '18px',
  padLg: '20px',
  transition: '0.2s ease',

  card: {
    backgroundColor: colors.white,
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    padding: '20px',
    boxSizing: 'border-box',
    border: `1px solid ${colors.borderGray}`,
  },

  primaryButton: {
    backgroundColor: colors.primaryBlue,
    color: colors.white,
    border: 'none',
    borderRadius: '10px',
    padding: '12px 20px',
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s ease, transform 0.2s ease',
    fontFamily: 'inherit',
  },
}

export function typeLabel(type) {
  const map = {
    in_stock: 'In stock',
    custom_order: 'Custom order',
    print_on_demand: 'Print on demand',
  }
  return map[type] || type
}
