/**
 * Premium dark + neon palette (deep space base, cyan/violet accents).
 * Use neon sparingly — mostly backgrounds + glass; accents for CTAs and focus.
 */

export const neon = {
  electricCyan: '#00F5FF',
  neonBlueGlow: '#00AEEF',
  purpleNeon: '#8A2BE2',
  violetGlow: '#C44DFF',
  aquaGlass: '#4FFFE0',
  softMagenta: '#FF4FD8',
  crystalBlue: '#6EEBFF',
}

export const base = {
  deepSpace: '#0A0F1C',
  darkTealBlack: '#071A1F',
  midnight: '#0D1B2A',
  glassWhite: '#E6F1FF',
  softGreyBlue: '#9FB3C8',
}

export const gradients = {
  /** Buttons / key CTAs */
  neonTech: 'linear-gradient(135deg, #00F5FF 0%, #8A2BE2 100%)',
  /** Dividers, subtle highlights */
  glowRing: 'linear-gradient(90deg, #00AEEF, #C44DFF, #00F5FF)',
  /** Page shell */
  darkPremium: 'linear-gradient(180deg, #0A0F1C 0%, #071A1F 45%, #0D1B2A 100%)',
}

/** Glass / border tokens (rgba) */
export const glass = {
  border: 'rgba(0, 245, 255, 0.14)',
  borderStrong: 'rgba(0, 245, 255, 0.28)',
  panel: 'rgba(13, 27, 42, 0.55)',
  panelDeep: 'rgba(7, 26, 31, 0.72)',
  nav: 'rgba(10, 15, 28, 0.78)',
  highlight: 'rgba(0, 245, 255, 0.06)',
}

/**
 * Semantic tokens — used across storefront components.
 */
export const colors = {
  primaryBlack: base.deepSpace,
  softBlack: base.midnight,
  darkGray: '#1a3344',
  bgLight: base.darkTealBlack,
  surface: 'rgba(13, 27, 42, 0.88)',
  white: '#ffffff',
  borderGray: 'rgba(159, 179, 200, 0.22)',
  textPrimary: base.glassWhite,
  textSecondary: base.softGreyBlue,
  primaryBlue: neon.electricCyan,
  primaryBlueHover: neon.crystalBlue,
  purpleNeon: neon.purpleNeon,
  violetGlow: neon.violetGlow,
  neonBlueGlow: neon.neonBlueGlow,
}

export const accent = {
  primary: colors.primaryBlue,
  primaryHover: colors.primaryBlueHover,
  buttonBg: gradients.neonTech,
  buttonText: base.deepSpace,
  link: neon.neonBlueGlow,
  linkHover: neon.electricCyan,
}
