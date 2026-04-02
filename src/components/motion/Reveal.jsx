import { motion, useReducedMotion } from 'framer-motion'

const ease = [0.22, 1, 0.36, 1]

/**
 * Scroll-triggered fade + lift. `once` avoids re-running animations (better for perf).
 */
export function Reveal({
  children,
  className,
  style,
  delay = 0,
  y = 28,
  amount = 0.12,
  once = true,
}) {
  const reduce = useReducedMotion()

  return (
    <motion.div
      className={className}
      style={style}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount, margin: '0px 0px -32px 0px' }}
      transition={{
        duration: reduce ? 0.01 : 0.55,
        delay: reduce ? 0 : delay,
        ease,
      }}
    >
      {children}
    </motion.div>
  )
}
