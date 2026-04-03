import { Outlet, useLocation, Link } from 'react-router-dom'
import StoreHeader from '../components/StoreHeader.jsx'
import StoreFooter from '../components/StoreFooter.jsx'
import { colors, gradients } from '../theme/colors.js'
import { sf } from '../theme/storefront.js'

const storeMain = {
  padding: '0',
  maxWidth: '1280px',
  margin: '0 auto',
  width: '100%',
  flex: 1,
  boxSizing: 'border-box',
}

const posShell = {
  minHeight: '100vh',
  background: gradients.darkPremium,
  color: colors.textPrimary,
  padding: '16px 18px 20px',
  boxSizing: 'border-box',
}

const posTopBar = {
  display: 'flex',
  justifyContent: 'flex-end',
  marginBottom: '16px',
}

const posExitLink = {
  color: colors.textSecondary,
  textDecoration: 'none',
  fontSize: '0.875rem',
  fontWeight: 600,
  padding: '8px 12px',
  borderRadius: '10px',
  border: '1px solid rgba(0, 245, 255, 0.2)',
  transition: 'background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease',
}

export default function MainLayout() {
  const { pathname } = useLocation()
  const isPOS = pathname.startsWith('/pos')

  if (isPOS) {
    return (
      <div style={posShell}>
        <div style={posTopBar}>
          <Link
            to="/"
            style={posExitLink}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = colors.softBlack
              e.currentTarget.style.color = colors.white
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent'
              e.currentTarget.style.color = colors.textSecondary
            }}
          >
            Exit to store
          </Link>
        </div>
        <Outlet />
      </div>
    )
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: sf.pageBg,
      }}
    >
      <StoreHeader variant="store" />
      <main style={storeMain}>
        <Outlet />
      </main>
      <StoreFooter />
    </div>
  )
}
