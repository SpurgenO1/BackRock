import { useRef, useState } from 'react'
import {
  motion,
  useScroll,
  useMotionValueEvent,
  useReducedMotion,
  AnimatePresence,
} from 'framer-motion'
import { colors } from '../../theme/colors.js'
import { cardShadow, borderRadius } from '../../styles/storeUI.js'

const ease = [0.22, 1, 0.36, 1]

/**
 * Sticky panel whose copy cross-fades as the user scrolls through tall segments.
 */
export function StickyScrollFeatures({ steps, title = 'How it works' }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const [step, setStep] = useState(0)

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  })

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const n = steps.length
    if (n === 0) return
    const idx = Math.min(n - 1, Math.max(0, Math.floor(latest * n)))
    setStep((s) => (s !== idx ? idx : s))
  })

  const current = steps[step] ?? steps[0]

  return (
    <section
      ref={ref}
      style={{ marginTop: '48px', marginBottom: '8px' }}
      aria-label={title}
    >
      <motion.h2
        style={{
          fontSize: '1.35rem',
          fontWeight: 700,
          color: colors.textPrimary,
          margin: '0 0 24px',
          letterSpacing: '-0.02em',
        }}
        initial={reduce ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.45, ease }}
      >
        {title}
      </motion.h2>

      <div
        className="sticky-features-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(240px, 1fr) minmax(0, 1.15fr)',
          gap: 'clamp(20px, 4vw, 40px)',
          alignItems: 'start',
        }}
      >
        <div
          className="sticky-features-panel"
          style={{
            position: 'sticky',
            top: 'max(24px, 12vh)',
            minHeight: '200px',
          }}
        >
          <div
            style={{
              background: colors.white,
              borderRadius,
              boxShadow: cardShadow,
              border: `1px solid ${colors.borderGray}`,
              padding: 'clamp(20px, 4vw, 28px)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: colors.primaryBlue,
                marginBottom: '12px',
              }}
            >
              Step {step + 1} / {steps.length}
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={reduce ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: reduce ? 0.05 : 0.38, ease }}
              >
                <h3
                  style={{
                    margin: '0 0 12px',
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    color: colors.textPrimary,
                    lineHeight: 1.25,
                  }}
                >
                  {current.title}
                </h3>
                <p
                  style={{
                    margin: 0,
                    fontSize: '0.95rem',
                    lineHeight: 1.6,
                    color: colors.textSecondary,
                  }}
                >
                  {current.body}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div
          className="sticky-features-track"
          style={{ display: 'flex', flexDirection: 'column' }}
          aria-hidden="true"
        >
          {steps.map((s, i) => (
            <div
              key={s.id ?? i}
              className="sticky-features-spacer"
              style={{
                minHeight: 'clamp(280px, 62vh, 520px)',
                paddingTop: i === 0 ? 0 : '8px',
                borderLeft:
                  step === i
                    ? `3px solid ${colors.primaryBlue}`
                    : `3px solid ${colors.borderGray}`,
                paddingLeft: '20px',
                marginLeft: '2px',
                transition: 'border-color 0.25s ease',
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: step === i ? colors.textPrimary : colors.textSecondary,
                  paddingTop: '8px',
                }}
              >
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 720px) {
          .sticky-features-grid {
            grid-template-columns: 1fr !important;
          }
          .sticky-features-panel {
            position: relative !important;
            top: auto !important;
          }
          .sticky-features-spacer {
            min-height: clamp(200px, 48vh, 360px) !important;
          }
        }
      `}</style>
    </section>
  )
}
