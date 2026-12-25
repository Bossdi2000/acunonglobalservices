import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Calculator, Menu, Search, ShoppingBag, X } from 'lucide-react'
import { useStore } from '../lib/store'
import { Link, useRoute } from '../lib/router'
import { useCart } from '../lib/CartContext'
import { ThemeToggle } from './ThemeToggle'

export function Header() {
  const { data } = useStore()
  const s = data.settings
  const { path, navigate, goBack } = useRoute()
  const { count } = useCart()
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const isHome = path.split('?')[0].split('#')[0] === '/'

  const onSearch = (e: FormEvent) => {
    e.preventDefault()
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`)
    setMenuOpen(false)
  }

  return (
    <header className="site-header sticky top-0 z-40 border-b border-white/10 bg-[#080a07]/80 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-2.5 py-3 sm:gap-3 sm:px-5">
        {!isHome && (
          <button
            onClick={goBack}
            aria-label="Go back"
            className="glass flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#f0b030]/35 text-[#f8c030] hover:border-[#f0b030]/70 sm:h-10 sm:w-10"
          >
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        )}
        <Link to="/" className="flex min-w-0 shrink items-center gap-2.5">
          <div className="glass glow-gold h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#f0b030]/40 sm:h-11 sm:w-11">
                <img src={s.logo} alt={`${s.name} logo`} loading="eager" fetchPriority="high" decoding="async" className="h-full w-full rounded-full object-contain p-1" />
          </div>
          <div className={`min-w-0 leading-tight ${isHome ? '' : 'hidden sm:block'}`}>
            <div className="font-display truncate text-sm font-extrabold tracking-tight text-white sm:text-lg">
              <span className="text-gradient-gold">{s.shortName.toUpperCase()}</span>
            </div>
            <div className="hidden truncate text-[8px] font-semibold uppercase tracking-[0.18em] text-white/50 sm:block sm:text-[9px]">
              {s.name.replace(s.shortName, '').trim() || 'Global Services'}
            </div>
          </div>
        </Link>

        <form onSubmit={onSearch} className="glass hidden flex-1 items-center gap-2 rounded-full px-4 py-2 md:flex">
          <Search className="h-4 w-4 text-[#f8c030]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search solar panels, inverters, batteries..."
            className="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} className="text-white/40 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Link
            to="/calculator"
            className="shine-btn glass hidden items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-[#f8c030] hover:border-[#f0b030]/50 sm:inline-flex"
          >
            <Calculator className="h-4 w-4" /> Load Calculator
          </Link>
          <Link
            to="/cart"
            className="shine-btn glass glow-gold relative flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-white"
          >
            <ShoppingBag className="h-4 w-4 text-[#f8c030]" />
            <span className="hidden sm:inline">Cart</span>
            {count > 0 && (
              <motion.span
                key={count}
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f8c030] px-1 text-[10px] font-extrabold text-[#141006]"
              >
                {count}
              </motion.span>
            )}
          </Link>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="glass flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <nav className="no-scrollbar hidden overflow-x-auto border-t border-white/5 lg:block">
        <div className="mx-auto flex max-w-7xl items-center gap-1.5 px-5 py-2">
          <Link
            to="/shop"
            className={`shine-btn shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              path === '/shop' ? 'bg-[#f8c030] text-[#141006]' : 'text-white/70 hover:bg-white/10 hover:text-white'
            }`}
          >
            All Equipment
          </Link>
          {data.categories.slice(0, 8).map((c) => (
            <Link
              key={c.slug}
              to={`/categories/${c.slug}`}
              className={`shine-btn shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                path === `/categories/${c.slug}`
                  ? 'bg-[#f8c030] text-[#141006]'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              {c.name}
            </Link>
          ))}
          <Link
            to="/calculator"
            className="shine-btn shrink-0 rounded-full border border-[#f0b030]/35 bg-[#f0b030]/10 px-3.5 py-1.5 text-xs font-semibold text-[#f8c030]"
          >
            Solar Calculator
          </Link>
          <Link
            to="/installations"
            className="shine-btn shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white"
          >
            Installations
          </Link>
          <Link
            to="/estimate"
            className="shine-btn shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white"
          >
            Get Estimate
          </Link>
          <Link
            to="/faq"
            className="shine-btn shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white"
          >
            Ask Expert
          </Link>
          <Link
            to="/track-order"
            className="shine-btn shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white"
          >
            Track Order
          </Link>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-white/10 bg-[#0c0f0a]/95 backdrop-blur-2xl lg:hidden"
          >
            <div className="space-y-3 p-4">
              <form onSubmit={onSearch} className="glass flex items-center gap-2 rounded-full px-4 py-2.5">
                <Search className="h-4 w-4 text-[#f8c030]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
                />
              </form>
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/shop"
                  onClick={() => setMenuOpen(false)}
                  className="glass rounded-full px-3 py-1.5 text-xs font-semibold text-white"
                >
                  All Equipment
                </Link>
                <Link
                  to="/calculator"
                  onClick={() => setMenuOpen(false)}
                  className="glass rounded-full border border-[#f0b030]/35 px-3 py-1.5 text-xs font-semibold text-[#f8c030]"
                >
                  Load Calculator
                </Link>
                <Link
                  to="/installations"
                  onClick={() => setMenuOpen(false)}
                  className="glass rounded-full px-3 py-1.5 text-xs font-semibold text-white/80"
                >
                  Installations
                </Link>
                <Link
                  to="/estimate"
                  onClick={() => setMenuOpen(false)}
                  className="glass rounded-full px-3 py-1.5 text-xs font-semibold text-white/80"
                >
                  Get Estimate
                </Link>
                <Link
                  to="/faq"
                  onClick={() => setMenuOpen(false)}
                  className="glass rounded-full px-3 py-1.5 text-xs font-semibold text-white/80"
                >
                  Ask Expert
                </Link>
                <Link
                  to="/track-order"
                  onClick={() => setMenuOpen(false)}
                  className="glass rounded-full px-3 py-1.5 text-xs font-semibold text-white/80"
                >
                  Track Order
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setMenuOpen(false)}
                  className="glass rounded-full px-3 py-1.5 text-xs font-semibold text-white/80"
                >
                  Contact & Directions
                </Link>
                <a
                  href={s.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass rounded-full px-3 py-1.5 text-xs font-semibold text-white/80"
                >
                  Get Directions
                </a>
                {data.categories.map((c) => (
                  <Link
                    key={c.slug}
                    to={`/categories/${c.slug}`}
                    onClick={() => setMenuOpen(false)}
                    className="glass rounded-full px-3 py-1.5 text-xs font-semibold text-white/80"
                  >
                    {c.shortName}
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
