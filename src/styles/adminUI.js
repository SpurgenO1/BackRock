/**
 * Admin UI — light neutral shell aligned with retail storefront (orange accent, same cards as shop).
 */
import { brand, sf } from '../theme/storefront.js'
import { retail } from '../theme/storePageChrome.js'

export const adminTheme = {
  pageBg: brand.pageBg,
  surface: brand.white,
  sidebarBg: brand.white,
  sidebarBorder: brand.border,
  pageMuted: brand.hoverGray,
  border: brand.border,
  text: brand.text,
  muted: brand.muted,
  accent: retail.orange,
  accentHover: retail.orangeHover,
  white: brand.white,
  danger: '#B91C1C',
  dangerBg: '#FEF2F2',
  success: brand.success,
  shadowSm: sf.shadowCard,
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
    background: retail.btnGradient,
    color: adminTheme.white,
    border: 'none',
    borderRadius: adminTheme.radiusSm,
    padding: '12px 20px',
    fontSize: '0.9375rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: `filter ${adminTheme.transition}, transform ${adminTheme.transition}`,
    fontFamily: 'inherit',
    boxShadow: '0 2px 12px rgba(230, 81, 0, 0.22)',
  },
}

/** Page chrome — hero strip + content card (used by AdminPageShell). */
export const adminChrome = {
  hero: {
    position: 'relative',
    borderRadius: adminTheme.radius,
    padding: '20px 22px 18px',
    marginBottom: '20px',
    background: 'linear-gradient(135deg, #fffbeb 0%, #ffffff 42%, #f5f3ff 100%)',
    border: `1px solid ${adminTheme.border}`,
    boxShadow: adminTheme.shadowSm,
    overflow: 'hidden',
  },
  heroAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '5px',
    background: retail.btnGradient,
    borderRadius: '4px 0 0 4px',
  },
  heroPattern: {
    position: 'absolute',
    right: '-40px',
    top: '-40px',
    width: '160px',
    height: '160px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(230, 81, 0, 0.08) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  contentCard: {
    background: adminTheme.surface,
    borderRadius: adminTheme.radius,
    border: `1px solid ${adminTheme.border}`,
    boxShadow: adminTheme.shadowSm,
    padding: '22px 22px 26px',
    boxSizing: 'border-box',
  },
  breadcrumb: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: adminTheme.muted,
    margin: '0 0 14px',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '6px',
  },
  pageTitle: {
    margin: 0,
    fontSize: 'clamp(1.35rem, 3vw, 1.85rem)',
    fontWeight: 800,
    color: adminTheme.text,
    letterSpacing: '-0.03em',
    lineHeight: 1.2,
  },
  pageSubtitle: {
    margin: '8px 0 0',
    fontSize: '0.9rem',
    lineHeight: 1.55,
    color: adminTheme.muted,
    maxWidth: '40rem',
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
