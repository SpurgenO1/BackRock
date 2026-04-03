import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { fk, sf } from '../../theme/storefront.js'
import { isApiConfigured } from '../../api/config.js'
import { ApiError } from '../../api/http.js'
import { useAuth } from '../../context/AuthContext.jsx'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/account/orders'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!isApiConfigured()) {
      setError('Set VITE_API_BASE_URL in .env to sign in against the API.')
      return
    }
    setPending(true)
    try {
      await login(email.trim(), password)
      navigate(next, { replace: true })
    } catch (err) {
      let msg = 'Sign in failed'
      if (err instanceof ApiError && err.payload && typeof err.payload === 'object') {
        const p = /** @type {Record<string, unknown>} */ (err.payload)
        const d = p.detail
        const nfe = p.non_field_errors
        msg =
          (typeof d === 'string' ? d : Array.isArray(d) ? d[0] : null) ||
          (Array.isArray(nfe) ? String(nfe[0]) : null) ||
          msg
      } else if (err instanceof Error) {
        msg = err.message
      }
      setError(String(msg))
    } finally {
      setPending(false)
    }
  }

  return (
    <div style={{ padding: '48px 20px', maxWidth: '400px', margin: '0 auto' }}>
      <h1 className="br-display" style={{ fontSize: '1.75rem', marginTop: 0, textAlign: 'center' }}>
        Sign in
      </h1>
      <p style={{ textAlign: 'center', color: sf.textMuted, fontSize: '0.9rem' }}>
        {isApiConfigured()
          ? 'Use your Django account (username or email + password).'
          : 'Configure VITE_API_BASE_URL to enable API login.'}
      </p>
      <form
        onSubmit={handleSubmit}
        style={{
          marginTop: '28px',
          padding: '24px',
          border: `1px solid ${sf.border}`,
          background: sf.white,
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        }}
      >
        {error ? (
          <p style={{ color: '#B91C1C', fontSize: '0.85rem', marginTop: 0 }}>{error}</p>
        ) : null}
        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px' }}>
          Email or username
        </label>
        <input
          type="text"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          required
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: '16px',
            border: `1px solid ${sf.border}`,
            fontFamily: 'inherit',
            boxSizing: 'border-box',
          }}
        />
        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px' }}>
          Password
        </label>
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: '20px',
            border: `1px solid ${sf.border}`,
            fontFamily: 'inherit',
            boxSizing: 'border-box',
          }}
        />
        <button
          type="submit"
          disabled={pending}
          style={{
            width: '100%',
            padding: '14px',
            background: fk.orange,
            color: fk.white,
            border: 'none',
            fontWeight: 700,
            cursor: pending ? 'wait' : 'pointer',
            fontFamily: 'inherit',
            opacity: pending ? 0.85 : 1,
          }}
        >
          {pending ? 'Signing in…' : 'Continue'}
        </button>
      </form>
      <p style={{ textAlign: 'center', marginTop: '20px' }}>
        <Link to="/products" style={{ color: fk.blue, fontSize: '0.875rem', fontWeight: 600 }}>
          ← Back to shop
        </Link>
      </p>
    </div>
  )
}
