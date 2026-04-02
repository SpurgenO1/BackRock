import { colors } from '../../theme/colors.js'

export default function About() {
  return (
    <div style={{ padding: '32px 20px 48px', maxWidth: '720px' }}>
      <h1 className="br-display" style={{ fontSize: '2rem', marginTop: 0 }}>
        About BackRoar
      </h1>
      <p style={{ color: colors.textSecondary, lineHeight: 1.7, fontSize: '1rem' }}>
        Premium mobile accessories and gadgets — cases, tempered glass, skins, and more. We focus on
        clarity, quality, and a calm shopping experience. This page is a placeholder until your CMS
        content is connected.
      </p>
    </div>
  )
}
