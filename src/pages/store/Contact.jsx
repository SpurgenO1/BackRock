import { sf } from '../../theme/storefront.js'

export default function Contact() {
  return (
    <div style={{ padding: '32px 20px 48px', maxWidth: '720px' }}>
      <h1 className="br-display" style={{ fontSize: '2rem', marginTop: 0, color: sf.text }}>
        Contact
      </h1>
      <p style={{ color: sf.textMuted, lineHeight: 1.7 }}>
        <strong style={{ color: sf.text }}>Contact@backroar.in</strong>
        <br />
        Support: 09.30 AM – 06.00 PM (Mon–Sat)
        <br />
        <br />
        503 Rhythm Plaza, Nikol Ringroad, Ahmedabad, Gujarat 382350
      </p>
    </div>
  )
}
