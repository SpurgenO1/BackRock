/**
 * Marketplace-style tokens (Flipkart / Amazon.in / Meesho-inspired).
 * Use for customer-facing store UI only — admin chrome is separate.
 */

/** Customer storefront — Flipkart-style blue CTAs, light neutral canvas */
export const brand = {
  /** Primary blue (header, search, links, all primary buttons) */
  header: '#2874f0',
  headerBorder: '#1c5fc9',
  /** Hover for blue controls (search button, etc.) */
  inkHover: '#1c5fc9',
  /** Muted label (Flipkart gray) */
  subline: '#878787',
  /** Page canvas */
  pageBg: '#f5f5f5',
  white: '#ffffff',
  border: '#e8eaed',
  text: '#212121',
  muted: '#878787',
  /** Rating / success green */
  success: '#388e3c',
  /** Deal / strikethrough accent */
  sale: '#c45500',
  saleDeep: '#b12704',
  headerHover: '#1c5fc9',
  hoverGray: '#f5f5f5',
  /** Primary CTA = same blue (legacy keys kept so imports don’t break) */
  ctaOrange: '#2874f0',
  ctaOrangeHover: '#1c5fc9',
  /** Meesho-style secondary accent (tags, optional highlights) */
  meeshoPurple: '#9c27b0',
  /** Dark footer band (Flipkart-style) */
  footerBg: '#172337',
  footerBorder: '#2a3f5f',
  footerMuted: 'rgba(255,255,255,0.75)',
}

/** Staff / admin header — separate from marketplace (no logic change to routes) */
export const adminChrome = {
  header: '#232f3e',
  headerBorder: '#131921',
  white: '#ffffff',
  text: '#ffffff',
  muted: '#cccccc',
  hoverBg: 'rgba(255,255,255,0.08)',
}

export const sf = {
  pageBg: brand.pageBg,
  white: brand.white,
  border: brand.border,
  text: brand.text,
  textMuted: brand.muted,
  accentBlue: brand.header,
  accentBlueHover: brand.headerHover,
  hoverGray: brand.hoverGray,
  shadowCard:
    '0 1px 2px rgba(0, 0, 0, 0.04), 0 2px 8px rgba(0, 0, 0, 0.06)',
  shadowCardHover:
    '0 4px 12px rgba(0, 0, 0, 0.08), 0 12px 28px rgba(0, 0, 0, 0.1)',
  imageBg: '#f8f9fa',
}

/**
 * Flipkart-style aliases + deal tags (used by Home, ProductCard, footer).
 */
export const fk = {
  ...brand,
  blue: brand.header,
  blueDark: brand.headerBorder,
  /** Primary buttons — blue (name kept for existing code) */
  orange: brand.ctaOrange,
  orangeHover: brand.ctaOrangeHover,
  yellowTag: '#ffc200',
  green: brand.success,
  saleRed: brand.sale,
  text: brand.text,
  muted: brand.muted,
  border: brand.border,
  white: brand.white,
  pageBg: brand.pageBg,
  footerBg: brand.footerBg,
  footerBorder: brand.footerBorder,
}
