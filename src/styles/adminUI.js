/**
 * Admin UI — light neutral shell aligned with storefront `brand` (no neon/dark shell).
 */
import { brand } from '../theme/storefront.js'

export const adminTheme = {
  pageBg: brand.pageBg,
  surface: brand.white,
  sidebarBg: brand.white,
  sidebarBorder: brand.border,
  pageMuted: brand.hoverGray,
  border: brand.border,
  text: brand.text,
  muted: brand.muted,
  accent: brand.header,
  accentHover: brand.inkHover,
  white: brand.white,
  danger: '#B91C1C',
  dangerBg: '#FEF2F2',
  success: brand.success,
  shadowSm: '0 1px 3px rgba(0, 0, 0, 0.06)',
  shadowMd: '0 8px 24px rgba(0, 0, 0, 0.08)',
  radius: '12px',
  radiusSm: '8px',
  transition: '0.2s ease',
}

/** Light panel (replaces glass neon panel). */
export const adminPanel = {
  background: adminTheme.surface,
  border: `1px solid ${adminTheme.border}`,
  borderRadius: adminTheme.radius,
  boxShadow: adminTheme.shadowSm,
  padding: '20px',
  boxSizing: 'border-box',
}

export const admin = {
  sidebarBg: adminTheme.sidebarBg,
  sidebarText: adminTheme.text,
  sidebarMuted: adminTheme.muted,
  primaryBlue: adminTheme.accent,
  primaryBlueHover: adminTheme.accentHover,
  pageBg: adminTheme.pageBg,

  radius: adminTheme.radius,
  radiusSm: adminTheme.radiusSm,
  shadow: adminTheme.shadowMd,
  pad: '18px',
  padLg: '20px',
  transition: adminTheme.transition,

  card: {
    backgroundColor: adminTheme.surface,
    borderRadius: adminTheme.radius,
    boxShadow: adminTheme.shadowSm,
    padding: '20px',
    boxSizing: 'border-box',
    border: `1px solid ${adminTheme.border}`,
  },

  primaryButton: {
    backgroundColor: adminTheme.accent,
    color: adminTheme.white,
    border: 'none',
    borderRadius: adminTheme.radiusSm,
    padding: '12px 20px',
    fontSize: '0.9375rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: `background-color ${adminTheme.transition}, transform ${adminTheme.transition}`,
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
