/**
 * BackRoar monochrome palette — no color accents; black/white/gray only.
 */
export const colors = {
  primaryBlack: '#0a0a0a',
  softBlack: '#18181b',
  darkGray: '#3f3f46',
  bgLight: '#fafafa',
  surface: '#f4f4f5',
  white: '#ffffff',
  borderGray: '#e4e4e7',
  textPrimary: '#0a0a0a',
  textSecondary: '#71717a',
  /** Legacy name — maps to black CTA (not blue). */
  primaryBlue: '#0a0a0a',
  primaryBlueHover: '#27272a',
}

export const accent = {
  primary: colors.primaryBlack,
  primaryHover: colors.primaryBlueHover,
  buttonBg: colors.primaryBlack,
  buttonText: colors.white,
  link: colors.darkGray,
  linkHover: colors.textPrimary,
}
