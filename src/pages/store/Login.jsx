import { Link } from 'react-router-dom'
import { colors } from '../../theme/colors.js'

export default function Login() {
  return (
    <div style={{ padding: '48px 20px', maxWidth: '400px', margin: '0 auto' }}>
      <h1 className="br-display" style={{ fontSize: '1.75rem', marginTop: 0, textAlign: 'center' }}>
        Sign in
      </h1>
      <p style={{ textAlign: 'center', color: colors.textSecondary, fontSize: '0.9rem' }}>
        Trade pricing &amp; accounts — UI only. Connect Django auth when ready.
      </p>
      <div
        style={{
          marginTop: '28px',
          padding: '24px',
          border: `1px solid ${colors.primaryBlack}`,
          background: colors.white,
        }}
      >
        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px' }}>
          Email
        </label>
        <input
          type="email"
          placeholder="you@company.com"
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: '16px',
            border: `1px solid ${colors.borderGray}`,
            fontFamily: 'inherit',
            boxSizing: 'border-box',
          }}
        />
        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px' }}>
          Password
        </label>
        <input
          type="password"
          placeholder="••••••••"
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: '20px',
            border: `1px solid ${colors.borderGray}`,
            fontFamily: 'inherit',
            boxSizing: 'border-box',
          }}
        />
        <button
          type="button"
          style={{
            width: '100%',
            padding: '14px',
            background: colors.primaryBlack,
            color: colors.white,
            border: 'none',
            fontWeight: 700,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          Continue (mock)
        </button>
      </div>
      <p style={{ textAlign: 'center', marginTop: '20px' }}>
        <Link to="/products" style={{ color: colors.textSecondary, fontSize: '0.875rem' }}>
          ← Back to shop
        </Link>
      </p>
    </div>
  )
}
