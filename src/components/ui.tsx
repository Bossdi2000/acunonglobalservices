import { AnimatePresence, motion, type HTMLMotionProps } from 'framer-motion'
import { Check, ChevronDown, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'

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


export function CategoryDropdown({
  categories,
  value,
  onChange,
}: {
  categories: { slug: string; name: string; shortName?: string; badge?: string }[]
  value: string
  onChange: (slug: string) => void
}) {
  const [open, setOpen] = useState(false)
  const selected = categories.find((c) => c.slug === value)

  const pick = (slug: string) => {
    onChange(slug)
    setOpen(false)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="shine-btn relative flex w-full items-center justify-between gap-3 rounded-2xl border border-[#f0b030]/45 bg-gradient-to-r from-[#f0b030]/20 via-[#f0b030]/10 to-[#0b7a2f]/10 px-4 py-3.5 text-left shadow-[0_0_24px_rgba(240,176,48,0.12)] sm:max-w-md"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#f8c030] to-[#d99512] text-[#141006] shadow-[0_0_16px_rgba(240,176,48,0.4)]">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
          </span>
          <span className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#f8c030]">Category</span>
            <span className="block truncate text-sm font-bold text-white">{selected?.name ?? 'All Equipment'}</span>
          </span>
        </span>
        <ChevronDown className="h-5 w-5 shrink-0 text-[#f8c030]" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="category-overlay fixed inset-0 z-[60] flex flex-col bg-[#080a07]/95 backdrop-blur-2xl"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_40rem_at_50%_-10%,rgba(240,176,48,0.18),transparent_60%),radial-gradient(40rem_30rem_at_80%_100%,rgba(0,96,16,0.22),transparent_60%)]" />

            <div className="relative mx-auto flex w-full max-w-7xl items-center justify-between border-b border-[#f0b030]/25 px-4 py-4 sm:px-6">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#f8c030]">Browse</span>
                <h3 className="font-display text-xl font-extrabold text-white sm:text-2xl">Select a Category</h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close categories"
                className="glass flex h-10 w-10 items-center justify-center rounded-full border border-[#f0b030]/40 text-[#f8c030] hover:bg-[#f0b030]/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative mx-auto w-full max-w-7xl flex-1 overflow-y-auto px-4 pb-28 pt-6 sm:px-6 md:pb-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <button
                  type="button"
                  onClick={() => pick('all')}
                  className={`flex items-center gap-3 rounded-2xl border px-4 py-4 text-left transition-all ${
                    value === 'all'
                      ? 'border-[#f8c030] bg-gradient-to-r from-[#f8c030]/25 to-[#f0b030]/10 shadow-[0_0_24px_rgba(240,176,48,0.2)]'
                      : 'border-[#f0b030]/20 bg-white/5 hover:border-[#f0b030]/50 hover:bg-[#f0b030]/10'
                  }`}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#f8c030] to-[#d99512] text-[#141006] font-extrabold shadow-[0_0_16px_rgba(240,176,48,0.35)]">All</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-sm font-bold text-white">All Equipment</span>
                    <span className="block text-[11px] text-white/50">Browse everything in store</span>
                  </span>
                  {value === 'all' && <Check className="h-5 w-5 shrink-0 text-[#f8c030]" />}
                </button>

                {categories.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => pick(c.slug)}
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-4 text-left transition-all ${
                      value === c.slug
                        ? 'border-[#f8c030] bg-gradient-to-r from-[#f8c030]/25 to-[#f0b030]/10 shadow-[0_0_24px_rgba(240,176,48,0.2)]'
                        : 'border-[#f0b030]/20 bg-white/5 hover:border-[#f0b030]/50 hover:bg-[#f0b030]/10'
                    }`}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#f0b030]/35 bg-[#f0b030]/10 text-[#f8c030] font-bold">
                      {c.shortName?.slice(0, 2).toUpperCase() ?? c.name.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-sm font-bold text-white">{c.name}</span>
                      {c.badge && <span className="block text-[11px] text-[#f8c030]/80">{c.badge}</span>}
                    </span>
                    {value === c.slug && <Check className="h-5 w-5 shrink-0 text-[#f8c030]" />}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}