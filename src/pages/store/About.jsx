import StorePageShell from '../../components/StorePageShell.jsx'
import { sf } from '../../theme/storefront.js'

export default function About() {
  return (
    <StorePageShell
      title="About BackRoar"
      tagline="Premium mobile accessories and a calm shopping experience."
      breadcrumb={[{ to: '/', label: 'Home' }, { label: 'About' }]}
    >
      <div style={{ maxWidth: '40rem' }}>
        <p style={{ color: sf.textMuted, lineHeight: 1.75, fontSize: '1rem', margin: '0 0 16px' }}>
          Premium mobile accessories and gadgets — cases, tempered glass, skins, and more. We focus on
          clarity, quality, and a straightforward shopping experience. This page is a placeholder until your CMS
          content is connected.
        </p>
      </div>
    </StorePageShell>
  )
}
