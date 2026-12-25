import { motion, type HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'

export function GlassCard({
  children,
  className = '',
  glow = 'gold',
}: {
  children: ReactNode
  className?: string
  glow?: 'gold' | 'green' | 'blue' | 'none'
}) {
  const glowClass =
    glow === 'green'
      ? 'glow-green'
      : glow === 'gold'
        ? 'glow-gold'
        : glow === 'blue'
          ? 'shadow-[0_0_24px_rgba(128,152,208,0.2)]'
          : ''
  return (
    <div className={`glass glass-card ${glowClass} rounded-[1.5rem] ${className}`}>{children}</div>
  )
}

export function ShineButton({
  children,
  variant = 'gold',
  className = '',
  ...rest
}: {
  children: ReactNode
  variant?: 'gold' | 'green' | 'glass' | 'whatsapp'
  className?: string
} & HTMLMotionProps<'button'>) {
  const styles = {
    gold: 'bg-gradient-to-r from-[#f8c030] via-[#f0b030] to-[#d99512] text-[#141006] font-bold glow-gold border border-[#ffe9a3]/40',
    green: 'bg-gradient-to-r from-[#13963d] via-[#0b7a2f] to-[#004008] text-white font-semibold glow-green border border-[#69e391]/30',
    whatsapp:
      'bg-gradient-to-r from-[#25d366] to-[#128c7e] text-white font-bold shadow-[0_8px_28px_rgba(37,211,102,0.3)] border border-white/25',
    glass: 'glass text-[#f6f3e8] font-semibold hover:border-[#f0b030]/50',
  }
  return (
    <motion.button
      whileHover={{ scale: 1.025, y: -2 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 380, damping: 22 }}
      className={`shine-btn inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  )
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
  center = false,
}: {
  eyebrow?: string
  title: string
  subtitle?: string
  action?: ReactNode
  center?: boolean
}) {
  return (
    <div className={`mb-8 flex flex-col gap-4 ${center ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'}`}>
      <div className={center ? 'max-w-2xl' : ''}>
        {eyebrow && (
          <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#f0b030]/30 bg-[#f0b030]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f8c030]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#f8c030] shadow-[0_0_10px_#f8c030]" />
            {eyebrow}
          </span>
        )}
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl md:text-4xl">
          {title}
        </h2>
        {subtitle && <p className="mt-2 text-sm text-white/60 sm:text-base">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function Pill({
  active,
  children,
  onClick,
}: {
  active?: boolean
  children: ReactNode
  onClick?: () => void
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className={`shine-btn relative rounded-full px-3 py-2 text-center text-[11px] font-semibold leading-tight transition-all duration-300 sm:px-4 sm:text-sm sm:whitespace-nowrap ${
        active
          ? 'bg-gradient-to-r from-[#f8c030] to-[#d99512] text-[#141006] glow-gold border border-[#ffe9a3]/40'
          : 'glass text-white/75 hover:text-white hover:border-[#f0b030]/40'
      }`}
    >
      {children}
    </motion.button>
  )
}
