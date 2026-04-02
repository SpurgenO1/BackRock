import { colors } from '../theme/colors.js'

const footerStyle = {
  marginTop: 'auto',
  padding: '20px 18px',
  backgroundColor: colors.bgLight,
  borderTop: `1px solid ${colors.borderGray}`,
  textAlign: 'center',
}

const textStyle = {
  margin: 0,
  fontSize: '0.875rem',
  color: colors.textSecondary,
  fontWeight: 500,
}

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer style={footerStyle}>
      <p style={textStyle}>
        © {year} Store · Demo storefront
      </p>
    </footer>
  )
}
