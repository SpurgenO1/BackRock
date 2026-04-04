import { useId, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { sf } from '../../theme/storefront.js'
import { isApiConfigured } from '../../api/config.js'
import { ApiError } from '../../api/http.js'
import { useAuth } from '../../context/AuthContext.jsx'
import symbolImg from '../../assets/symbol.jpeg'

const shell = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 'min(calc(100dvh - 180px), 640px)',
  width: '100%',
  padding: 'clamp(20px, 4vw, 40px)',
  boxSizing: 'border-box',
}

const card = {
  width: '100%',
  maxWidth: '400px',
  background: sf.white,
  borderRadius: '20px',
  padding: 'clamp(24px, 4vw, 36px)',
  boxShadow: sf.shadowCard,
  border: `1px solid ${sf.border}`,
  boxSizing: 'border-box',
}

const inputBase = {
  width: '100%',
  padding: '14px 16px',
  marginBottom: '4px',
  border: `1px solid ${sf.border}`,
  borderRadius: '12px',
  fontFamily: 'inherit',
  fontSize: '0.9375rem',
  boxSizing: 'border-box',
  background: '#f4f4f6',
  transition: 'border-color 0.2s ease, background 0.2s ease',
}

const primaryBtn = {
  width: '100%',
  padding: '15px 18px',
  marginTop: '8px',
  border: 'none',
  borderRadius: '12px',
  fontWeight: 700,
  fontSize: '0.95rem',
  fontFamily: 'inherit',
  cursor: 'pointer',
  color: '#fff',
  background: 'linear-gradient(135deg, #e65100 0%, #f57c00 100%)',
  boxShadow: '0 8px 24px rgba(230, 81, 0, 0.28)',
}

const socialBtn = {
  flex: 1,
  minWidth: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  padding: '12px 14px',
  borderRadius: '12px',
  border: `1px solid ${sf.border}`,
  background: sf.white,
  fontFamily: 'inherit',
  fontSize: '0.8125rem',
  fontWeight: 600,
  color: sf.text,
  cursor: 'pointer',
}

export default function Login() {
  const emailId = useId()
  const passId = useId()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/account/orders'

  const accent = '#e65100'
  const focusBorder = '#fb923c'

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
    <div style={shell}>
      <section style={{ width: '100%', maxWidth: '400px' }} aria-labelledby="login-heading">
        <div style={card}>
          <div style={{ textAlign: 'center', marginBottom: '22px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                margin: '0 auto 14px',
                borderRadius: '50%',
                overflow: 'hidden',
                border: `3px solid rgba(230, 81, 0, 0.2)`,
                boxShadow: '0 4px 16px rgba(230, 81, 0, 0.12)',
              }}
            >
              <img src={symbolImg} alt="" width={56} height={56} style={{ display: 'block', objectFit: 'cover' }} />
            </div>
            <h1 id="login-heading" className="br-display" style={{ fontSize: '1.5rem', margin: 0, fontWeight: 800 }}>
              Sign in
            </h1>
            <p style={{ margin: '8px 0 0', color: sf.textMuted, fontSize: '0.875rem', lineHeight: 1.5 }}>
              Log in and keep shopping with Backroar.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {error ? (
              <p
                role="alert"
                style={{
                  color: '#B91C1C',
                  fontSize: '0.8125rem',
                  margin: '0 0 14px',
                  padding: '10px 12px',
                  background: '#FEF2F2',
                  borderRadius: '10px',
                  border: '1px solid #FECACA',
                }}
              >
                {error}
              </p>
            ) : null}

            <label
              htmlFor={emailId}
              style={{
                display: 'block',
                fontSize: '0.72rem',
                fontWeight: 700,
                marginBottom: '8px',
                color: sf.textMuted,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              Email
            </label>
            <input
              id={emailId}
              type="email"
              autoComplete="username"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              style={inputBase}
              onFocus={(e) => {
                e.target.style.background = sf.white
                e.target.style.borderColor = focusBorder
              }}
              onBlur={(e) => {
                e.target.style.background = '#f4f4f6'
                e.target.style.borderColor = sf.border
              }}
            />

            <label
              htmlFor={passId}
              style={{
                display: 'block',
                fontSize: '0.72rem',
                fontWeight: 700,
                marginBottom: '8px',
                marginTop: '14px',
                color: sf.textMuted,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              Password
            </label>
            <div style={{ position: 'relative', marginBottom: '6px' }}>
              <input
                id={passId}
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                style={{ ...inputBase, paddingRight: '48px', marginBottom: 0 }}
                onFocus={(e) => {
                  e.target.style.background = sf.white
                  e.target.style.borderColor = focusBorder
                }}
                onBlur={(e) => {
                  e.target.style.background = '#f4f4f6'
                  e.target.style.borderColor = sf.border
                }}
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPassword((v) => !v)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: '6px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: sf.textMuted,
                  fontFamily: 'inherit',
                }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <p style={{ fontSize: '0.75rem', color: sf.textMuted, margin: '12px 0 0', lineHeight: 1.45 }}>
              By signing in you agree to our{' '}
              <Link to="/about" style={{ color: accent, fontWeight: 600 }}>
                terms
              </Link>{' '}
              and store policies.
            </p>

            {!isApiConfigured() ? (
              <p style={{ fontSize: '0.75rem', color: '#b45309', margin: '10px 0 0' }}>
                Configure <code style={{ fontSize: '0.7rem' }}>VITE_API_BASE_URL</code> to enable API login.
              </p>
            ) : null}

            <button
              type="submit"
              disabled={pending}
              style={{
                ...primaryBtn,
                opacity: pending ? 0.88 : 1,
                cursor: pending ? 'wait' : 'pointer',
              }}
            >
              {pending ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '22px 0 16px' }}>
            <div style={{ flex: 1, height: '1px', background: sf.border }} />
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: sf.textMuted, whiteSpace: 'nowrap' }}>
              or continue with
            </span>
            <div style={{ flex: 1, height: '1px', background: sf.border }} />
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              style={{ ...socialBtn, opacity: 0.55, cursor: 'not-allowed' }}
              title="Coming soon"
              aria-disabled="true"
            >
              <span aria-hidden style={{ fontSize: '1rem', fontWeight: 800 }}>
                G
              </span>
              Google
            </button>
            <button
              type="button"
              style={{ ...socialBtn, opacity: 0.55, cursor: 'not-allowed' }}
              title="Coming soon"
              aria-disabled="true"
            >
              <span aria-hidden style={{ fontSize: '0.95rem', fontWeight: 800 }}>
                A
              </span>
              Apple
            </button>
          </div>
          <p style={{ fontSize: '0.7rem', color: sf.textMuted, margin: '10px 0 0', textAlign: 'center' }}>
            Social sign-in is not connected yet — use email and password above.
          </p>

          <p style={{ textAlign: 'center', marginTop: '22px', marginBottom: 0, fontSize: '0.875rem', color: sf.textMuted }}>
            Need help?{' '}
            <Link to="/contact" style={{ color: accent, fontWeight: 700 }}>
              Contact us
            </Link>
          </p>
          <p style={{ textAlign: 'center', marginTop: '12px', marginBottom: 0 }}>
            <Link to="/products" style={{ color: sf.textMuted, fontSize: '0.8125rem', fontWeight: 600 }}>
              ← Back to shop
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}
