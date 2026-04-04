import { Outlet, useLocation, Link } from 'react-router-dom'
import StoreHeader from '../components/StoreHeader.jsx'
import StoreFooter from '../components/StoreFooter.jsx'
import { sf } from '../theme/storefront.js'
import { retail } from '../theme/storePageChrome.js'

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
  background: `linear-gradient(165deg, #fff7ed 0%, ${sf.pageBg} 48%, #faf5ff 100%)`,
  color: sf.text,
  padding: '16px 18px 28px',
  boxSizing: 'border-box',
}

const posTopBar = {
  display: 'flex',
  justifyContent: 'flex-end',
  marginBottom: '16px',
}

const posExitLink = {
  color: retail.orange,
  textDecoration: 'none',
  fontSize: '0.875rem',
  fontWeight: 700,
  padding: '10px 16px',
  borderRadius: '10px',
  border: `1px solid ${sf.border}`,
  background: sf.white,
  boxShadow: sf.shadowCard,
  transition: 'background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease',
}

export default function MainLayout() {
  const { pathname } = useLocation()
  const isPOS = pathname.startsWith('/pos')

  if (isPOS) {
    return (
      <div style={posShell}>
        <div style={{ ...posTopBar, gap: '10px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <Link
            to="/admin"
            style={posExitLink}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = retail.orangeSoft
              e.currentTarget.style.borderColor = retail.orange
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = sf.white
              e.currentTarget.style.borderColor = sf.border
            }}
          >
            Admin
          </Link>
          <Link
            to="/"
            style={posExitLink}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = retail.orangeSoft
              e.currentTarget.style.borderColor = retail.orange
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = sf.white
              e.currentTarget.style.borderColor = sf.border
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
