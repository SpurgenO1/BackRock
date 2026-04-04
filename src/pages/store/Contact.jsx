import { Link } from 'react-router-dom'
import StorePageShell from '../../components/StorePageShell.jsx'
import { sf } from '../../theme/storefront.js'
import { retail } from '../../theme/storePageChrome.js'

export default function Contact() {
  return (
    <StorePageShell
      title="Contact"
      tagline="We're here to help — reach us during business hours."
      breadcrumb={[{ to: '/', label: 'Home' }, { label: 'Contact' }]}
    >
      <div style={{ maxWidth: '36rem' }}>
        <p style={{ color: sf.textMuted, lineHeight: 1.75, fontSize: '1rem', margin: 0 }}>
          <strong style={{ color: sf.text }}>Contact@backroar.in</strong>
          <br />
          Support: 09.30 AM – 06.00 PM (Mon–Sat)
          <br />
          <br />
          503 Rhythm Plaza, Nikol Ringroad, Ahmedabad, Gujarat 382350
        </p>
        <p style={{ marginTop: '24px', fontSize: '0.9rem', color: sf.textMuted }}>
          For order questions, you can also visit{' '}
          <Link to="/account/orders" style={{ color: retail.orange, fontWeight: 700 }}>
            your orders
          </Link>{' '}
          after signing in.
        </p>
      </div>
    </StorePageShell>
  )
}
