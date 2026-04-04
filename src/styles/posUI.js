/**
 * POS billing — same retail orange + light cards as admin / storefront chrome.
 */
import { retail } from '../theme/storePageChrome.js'
import { sf } from '../theme/storefront.js'
import { borderRadiusSm, transition } from './storeUI.js'

export const pos = {
  white: sf.white,
  border: sf.border,
  text: sf.text,
  muted: sf.textMuted,
  accent: retail.orange,
  accentHover: retail.orangeHover,
  soft: retail.orangeSoft,
  gradient: retail.btnGradient,
  shadow: sf.shadowCard,
  shadowCta: '0 2px 14px rgba(230, 81, 0, 0.28)',
  radius: 12,
  radiusSm: borderRadiusSm,
  transition,
  listWell: '#f3f4f6',
  headerWash: 'linear-gradient(135deg, #fffbeb 0%, #ffffff 72%)',
  footerWash: 'linear-gradient(180deg, #fafafa 0%, #fff7ed 100%)',
  danger: '#B91C1C',
  dangerBg: '#FEF2F2',
}

export function posPanel() {
  return {
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: pos.white,
    borderRadius: pos.radius,
    border: `1px solid ${pos.border}`,
    overflow: 'hidden',
    boxShadow: pos.shadow,
  }
}

export function posHeader() {
  return {
    padding: '14px 18px',
    borderBottom: `3px solid ${pos.accent}`,
    background: pos.headerWash,
  }
}

export function posInputStyle() {
  return {
    width: '100%',
    boxSizing: 'border-box',
    padding: '12px 14px',
    fontSize: '0.95rem',
    border: `1px solid ${pos.border}`,
    borderRadius: pos.radiusSm,
    outline: 'none',
    backgroundColor: pos.white,
    color: pos.text,
    fontFamily: 'inherit',
  }
}
