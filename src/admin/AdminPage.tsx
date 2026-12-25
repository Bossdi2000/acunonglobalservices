import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowLeft,
  Box,
  ClipboardList,
  Download,
  Images,
  LayoutDashboard,
  Lock,
  Package,
  Plus,
  Settings2,
  ShieldCheck,
  Tags,
  TrendingUp,
} from 'lucide-react'
import { formatNaira } from '../lib/config'
import { useStore } from '../lib/store'
import { Link } from '../lib/router'
import { GlassCard, ShineButton } from '../components/ui'
import { ThemeToggle } from '../components/ThemeToggle'
import { ProductManager } from './ProductManager'
import { CategoryManager } from './CategoryManager'
import { OrderManager } from './OrderManager'
import { SettingsManager } from './SettingsManager'
import { InstallationManager } from './InstallationManager'

type Tab = 'dashboard' | 'products' | 'categories' | 'orders' | 'installations' | 'settings'
const AUTH_KEY = 'ags_admin_unlocked'

const TABS: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: Tags },
  { id: 'orders', label: 'Orders', icon: ClipboardList },
  { id: 'installations', label: 'Installations', icon: Images },
  { id: 'settings', label: 'Settings', icon: Settings2 },
]

export function AdminPage() {
  const { data, saveError, exportData } = useStore()
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem(AUTH_KEY) === '1')
  const [pin, setPin] = useState('')
  const [pinError, setPinError] = useState('')
  const [tab, setTab] = useState<Tab>('dashboard')
  const [goto, setGoto] = useState('')

  const login = (e: FormEvent) => {
    e.preventDefault()
    if (pin === data.settings.adminPin) {
      sessionStorage.setItem(AUTH_KEY, '1')
      setUnlocked(true)
      setPinError('')
    } else {
      setPinError('Incorrect PIN. Default is 1234 unless changed in Settings.')
    }
  }

  if (!unlocked) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-20">
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-[#f0b030]/15 blur-[100px]" />
        <div className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-[#004008]/40 blur-[100px]" />
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <GlassCard className="p-7 sm:p-9" glow="gold">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#f0b030]/40 bg-[#f0b030]/10 shadow-[0_0_30px_rgba(240,176,48,0.25)]">
                <Lock className="h-7 w-7 text-[#f8c030]" />
              </div>
              <h1 className="font-display text-2xl font-extrabold text-white">Admin Access</h1>
              <p className="mt-1.5 text-xs text-white/55">{data.settings.name} · Store Manager</p>
            </div>
            <form onSubmit={login} className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-white/75">Enter Admin PIN</span>
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  autoFocus
                  placeholder="••••"
                  className="glass w-full rounded-xl px-4 py-3 text-center text-lg tracking-[0.4em] text-white placeholder:text-white/25 focus:border-[#f0b030]/60 focus:outline-none"
                />
              </label>
              {pinError && <div className="text-center text-xs text-red-300">{pinError}</div>}
              <ShineButton type="submit" variant="gold" className="w-full">
                <ShieldCheck className="h-4 w-4" /> Unlock Dashboard
              </ShineButton>
              <div className="text-center">
                <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-white/55 hover:text-[#f8c030]">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to Storefront
                </Link>
              </div>
            </form>
          </GlassCard>
        </motion.div>
      </div>
    )
  }

  const lowStock = data.products.filter((p) => p.stock <= 5).length
  const totalValue = data.products.reduce((sum, p) => sum + p.price * p.stock, 0)
  const revenue = data.orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0)
  const newOrders = data.orders.filter((o) => o.status === 'New').length

  const stats = [
    { label: 'Products', value: String(data.products.length), sub: `${lowStock} low stock`, icon: Package, glow: 'gold' as const },
    { label: 'Categories', value: String(data.categories.length), sub: 'Live in navigation', icon: Tags, glow: 'blue' as const },
    { label: 'Logged Orders', value: String(data.orders.length), sub: `${newOrders} new`, icon: ClipboardList, glow: 'green' as const },
    { label: 'Order Value', value: formatNaira(revenue), sub: 'Excludes cancelled', icon: TrendingUp, glow: 'gold' as const },
  ]

  return (
    <div className="min-h-screen pb-24">
      <header className="glass-deep site-header sticky top-0 z-40 border-b border-white/10 px-4 py-3 backdrop-blur-2xl sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <img src={data.settings.logo} alt={data.settings.name} className="glass h-10 w-10 shrink-0 rounded-full border border-[#f0b030]/40 object-contain p-1" />
            <div className="min-w-0">
              <div className="font-display text-base font-extrabold text-white sm:text-lg">
                {data.settings.shortName} <span className="text-[#f8c030]">Admin</span>
              </div>
              <div className="truncate text-[10px] text-white/45 sm:whitespace-normal">Store Manager · Changes appear live on the storefront</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <Link
              to="/"
              className="shine-btn inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-xs font-semibold text-white/80 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> View Store
            </Link>
            <button
              onClick={() => {
                sessionStorage.removeItem(AUTH_KEY)
                setUnlocked(false)
                setPin('')
              }}
              className="glass rounded-full px-3.5 py-2 text-xs font-semibold text-white/65 hover:text-white"
            >
              Lock
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        {saveError && (
          <div className="mb-5 flex items-center gap-2 rounded-2xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-xs font-semibold text-red-200">
            <AlertTriangle className="h-4 w-4 shrink-0" /> {saveError}
          </div>
        )}

        <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
          {TABS.map((t) => {
            const Icon = t.icon
            const active = tab === t.id
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`shine-btn inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition-all sm:text-sm ${
                  active
                    ? 'bg-gradient-to-r from-[#f8c030] to-[#d99512] text-[#141006] glow-gold border border-[#ffe9a3]/40'
                    : 'glass text-white/70 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" /> {t.label}
              </button>
            )
          })}
        </div>

        {tab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((st) => {
                const Icon = st.icon
                return (
                  <GlassCard key={st.label} className="p-5" glow={st.glow}>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-white/50">{st.label}</div>
                        <div className="mt-2 font-display text-2xl font-extrabold text-white">{st.value}</div>
                        <div className="mt-1 text-[11px] text-[#f8c030]/80">{st.sub}</div>
                      </div>
                      <div className="glass flex h-10 w-10 items-center justify-center rounded-xl text-[#f8c030]">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                  </GlassCard>
                )
              })}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <GlassCard className="p-6" glow="gold">
                <h2 className="font-display text-lg font-extrabold text-white">Quick Actions</h2>
                <p className="mt-1 text-xs text-white/55">Manage everything shown to customers on the storefront.</p>
                <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  <QuickButton icon={<Plus className="h-4 w-4" />} label="Add Product" onClick={() => setTab('products')} />
                  <QuickButton icon={<Tags className="h-4 w-4" />} label="New Category" onClick={() => setTab('categories')} />
                  <QuickButton icon={<ClipboardList className="h-4 w-4" />} label="Record Order" onClick={() => setTab('orders')} />
                  <QuickButton icon={<Download className="h-4 w-4" />} label="Export Backup" onClick={exportData} />
                </div>
              </GlassCard>

              <GlassCard className="p-6" glow="green">
                <h2 className="font-display text-lg font-extrabold text-white">Inventory Value</h2>
                <div className="mt-2 break-words font-display text-2xl font-extrabold text-[#f8c030] sm:text-3xl">{formatNaira(totalValue)}</div>
                <p className="mt-1 text-xs text-white/55">Based on current selling prices × stock on hand.</p>
                <div className="mt-5 space-y-2">
                  <div className="flex justify-between gap-3 text-xs text-white/70">
                    <span className="min-w-0">WhatsApp / Order Number</span>
                    <span className="min-w-0 break-all text-right font-bold text-white">{data.settings.phone}</span>
                  </div>
                  <div className="flex justify-between gap-3 text-xs text-white/70">
                    <span className="min-w-0">Active WhatsApp Link</span>
                    <span className="min-w-0 break-all text-right font-bold text-[#25d366]">wa.me/{data.settings.whatsapp}</span>
                  </div>
                  <div className="flex justify-between gap-3 text-xs text-white/70">
                    <span className="min-w-0">Business Location</span>
                    <span className="max-w-[60%] min-w-0 truncate text-right text-white">{data.settings.address}</span>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <input
                    value={goto}
                    onChange={(e) => setGoto(e.target.value)}
                    placeholder="Paste any store path (e.g. /products/solar-300w-a)"
                    className="glass min-w-0 flex-1 rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/35 focus:outline-none"
                  />
                  <ShineButton
                    variant="glass"
                    onClick={() => {
                      if (goto.trim()) window.location.assign(goto.trim().startsWith('/') ? goto.trim() : `/${goto.trim()}`)
                    }}
                  >
                    Go
                  </ShineButton>
                </div>
              </GlassCard>
            </div>

            <GlassCard className="p-6" glow="none">
              <div className="mb-3 flex items-center gap-2">
                <Box className="h-4 w-4 text-[#f8c030]" />
                <h2 className="font-display text-base font-extrabold text-white">Low Stock Alerts</h2>
              </div>
              {lowStock ? (
                <div className="flex flex-wrap gap-2">
                  {data.products.filter((p) => p.stock <= 5).map((p) => (
                    <span key={p.id} className="max-w-full break-words rounded-2xl border border-amber-400/35 bg-amber-400/10 px-3 py-1.5 text-left text-xs text-amber-200">
                      {p.name} · {p.stock} left
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-white/50">All products have healthy stock levels.</p>
              )}
            </GlassCard>
          </div>
        )}

        {tab === 'products' && <ProductManager />}
        {tab === 'categories' && <CategoryManager />}
        {tab === 'orders' && <OrderManager />}
        {tab === 'installations' && <InstallationManager />}
        {tab === 'settings' && <SettingsManager />}
      </div>
    </div>
  )
}

function QuickButton({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="glass shine-btn flex items-center gap-2.5 rounded-2xl px-4 py-3.5 text-left text-xs font-bold text-white/85 hover:border-[#f0b030]/50 hover:text-white"
    >
      <span className="text-[#f8c030]">{icon}</span> {label}
    </button>
  )
}
