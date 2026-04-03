import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { isApiConfigured } from '../api/config.js'
import { sf } from '../theme/storefront.js'

export default function ProtectedRoute({ children }) {
  const { loading, isAuthenticated } = useAuth()
  const loc = useLocation()

  if (!isApiConfigured()) {
    return children
  }

  if (loading) {
    return (
      <div
        style={{
          padding: '48px 20px',
          textAlign: 'center',
          color: sf.textMuted,
          fontWeight: 600,
        }}
      >
        Loading…
      </div>
    )
  }

  if (!isAuthenticated) {
    const next = `${loc.pathname}${loc.search}`
    return (
      <Navigate
        to={`/login?next=${encodeURIComponent(next)}`}
        replace
      />
    )
  }

  return children
}
