import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { Calculator, Home, MessageCircle, PackageSearch, ShoppingBag } from 'lucide-react'
import { waLink } from '../lib/config'
import { useStore } from '../lib/store'
import { Link, useRoute } from '../lib/router'
import { useCart } from '../lib/CartContext'

export function BottomNav() {
  const { path } = useRoute()
  const { count } = useCart()
  const { data } = useStore()
  const isActive = (prefix: string) => path === prefix || path.startsWith(prefix + '/')

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(env(safe-area-inset-bottom,0px),0.5rem)] md:hidden">
      <motion.nav
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 28 }}
        className="glass-deep relative mx-auto grid max-w-md grid-cols-5 items-center gap-0.5 rounded-[1.5rem] border border-[#f0b030]/25 px-1.5 py-2 shadow-[0_-8px_32px_rgba(0,0,0,0.45),0_0_18px_rgba(240,176,48,0.1)]"
      >
        <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#f8c030]/70 to-transparent" />

        <NavItem to="/" icon={<Home className="h-[19px] w-[19px]" />} label="Home" active={path === '/'} />
        <NavItem
          to="/shop"
          icon={<PackageSearch className="h-[19px] w-[19px]" />}
          label="Shop"
          active={isActive('/shop') || isActive('/categories') || isActive('/products')}
        />
        <NavItem
          to="/calculator"
          icon={<Calculator className="h-[19px] w-[19px]" />}
          label="Calculate"
          active={path === '/calculator'}
          featured
        />
        <NavItem
          to="/cart"
          icon={<ShoppingBag className="h-[19px] w-[19px]" />}
          label="Cart"
          active={path === '/cart'}
          badge={count}
        />
        <a
          href={waLink(`Hello ${data.settings.name}, I need help choosing solar equipment.\n\nMy monthly electricity/fuel spend is about: \nLocation: \nWhat I want to power: `)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-1 rounded-2xl py-1 text-[#5ee68d] transition-opacity active:opacity-75"
        >
          <span className="flex h-9 w-11 items-center justify-center rounded-xl bg-[#25d366]/15 shadow-[0_0_14px_rgba(37,211,102,0.16)]">
            <MessageCircle className="h-[19px] w-[19px]" />
          </span>
          <span className="text-[10px] font-semibold tracking-tight">WhatsApp</span>
        </a>
      </motion.nav>
    </div>
  )
}

function NavItem({
  to,
  icon,
  label,
  active,
  badge,
  featured,
}: {
  to: string
  icon: ReactNode
  label: string
  active: boolean
  badge?: number
  featured?: boolean
}) {
  return (
    <Link
      to={to}
      className="flex flex-col items-center gap-1 rounded-2xl py-1 transition-colors"
      aria-current={active ? 'page' : undefined}
    >
      <span className="relative flex h-9 w-11 items-center justify-center rounded-xl">
        {active && (
          <motion.span
            layoutId="mobile-nav-active"
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className={`absolute inset-0 rounded-xl border ${
              featured
                ? 'border-[#ffe9a3]/50 bg-gradient-to-br from-[#f8c030] to-[#c88912] shadow-[0_0_16px_rgba(240,176,48,0.35)]'
                : 'border-[#f0b030]/40 bg-[#f0b030]/15 shadow-[0_0_14px_rgba(240,176,48,0.14)]'
            }`}
          />
        )}
        {!active && featured && (
          <span className="absolute inset-0 rounded-xl border border-[#f0b030]/30 bg-[#f0b030]/8" />
        )}
        <span className={`relative z-10 ${active && featured ? 'text-[#141006]' : active ? 'text-[#f8c030]' : featured ? 'text-[#f8c030]' : ''}`}>
          {icon}
          {!!badge && badge > 0 && (
            <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#f8c030] px-0.5 text-[9px] font-extrabold text-[#141006] ring-2 ring-[#10150e]">
              {badge}
            </span>
          )}
        </span>
      </span>
      <span className={`text-[10px] font-semibold tracking-tight ${active ? 'text-[#f8c030]' : 'text-white/65'}`}>
        {label}
      </span>
    </Link>
  )
}

export function WhatsAppFab() {
  const { data } = useStore()
  return (
    <motion.a
      href={waLink(`Hello ${data.settings.name}, I need help with a solar setup.\n\n1. Monthly electricity/fuel spend: \n2. Location: \n3. Appliances to power: \n4. Preferred backup hours: `)}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      className="fixed bottom-24 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-gradient-to-br from-[#25d366] to-[#128c7e] text-white shadow-[0_8px_28px_rgba(37,211,102,0.4)] md:bottom-6 md:right-6"
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle className="h-6 w-6" />
    </motion.a>
  )
}
