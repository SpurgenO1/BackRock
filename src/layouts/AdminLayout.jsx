import { Outlet } from 'react-router-dom'
import StoreHeader from '../components/StoreHeader.jsx'
import { colors } from '../theme/colors.js'

const shell = {
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: colors.bgLight,
}

const main = {
  flex: 1,
  minWidth: 0,
  maxWidth: '1280px',
  margin: '0 auto',
  width: '100%',
  padding: '24px 20px 48px',
  boxSizing: 'border-box',
}

export default function AdminLayout() {
  return (
    <div style={shell}>
      <StoreHeader variant="admin" />
      <main style={main}>
        <Outlet />
      </main>
    </div>
  )
}
