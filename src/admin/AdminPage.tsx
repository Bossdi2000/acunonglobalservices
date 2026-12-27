import { useEffect, useState, type FormEvent } from 'react'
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
import { ADMIN_TOKEN_KEY, getAdminToken, verifyAdminPin } from '../lib/sync'
import { Link } from '../lib/router'
import { GlassCard, ShineButton } from '../components/ui'
import { ThemeToggle } from '../components/ThemeToggle'
import { ProductManager } from './ProductManager'
import { CategoryManager } from './CategoryManager'
import { OrderManager } from './OrderManager'
import { SettingsManager } from './SettingsManager'
import { InstallationManager } from './InstallationManager'

type Tab = 'dashboard' | 'products' | 'categories' | 'orders' | 'installations' | 'settings'
const AUTH_KEY = ADMIN_TOKEN_KEY

const TABS: { id: Tab; label: string; short: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard },
  { id: 'products', label: 'Products', short: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', short: 'Cats', icon: Tags },
  { id: 'orders', label: 'Orders', short: 'Orders', icon: ClipboardList },
  { id: 'installations', label: 'Installs', short: 'Installs', icon: Images },
  { id: 'settings', label: 'Settings', short: 'Settings', icon: Settings2 },
]

export function AdminPage() {
  const { data, saveError, syncStatus, saving, exportData, refreshAdminOrders } = useStore()
  const [unlocked, setUnlocked] = useState(() => Boolean(getAdminToken()))
  const [pin, setPin] = useState('')
  const [pinError, setPinError] = useState('')
  const [loginBusy, setLoginBusy] = useState(false)
  const [tab, setTab] = useState<Tab>('dashboard')
  const [goto, setGoto] = useState('')

  useEffect(() => {
    if (!saving) return
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [saving])

  useEffect(() => {
    if (!unlocked) return
    void refreshAdminOrders()
    const timer = window.setInterval(() => void refreshAdminOrders(), 8000)
    const onFocus = () => void refreshAdminOrders()
    window.addEventListener('focus', onFocus)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', onFocus)
    }
  }, [unlocked, refreshAdminOrders])

  const login = async (e: FormEvent) => {
    e.preventDefault()
    if (loginBusy) return
    setLoginBusy(true)
    setPinError('')
    try {
      const token = await verifyAdminPin(pin)
      sessionStorage.setItem(AUTH_KEY, token)
      setUnlocked(true)
      setPin('')
      void refreshAdminOrders()
    } catch (err) {
      setPinError(err instanceof Error ? err.message : 'Incorrect PIN. Default is 1234 unless changed in Settings.')
    } finally {
      setLoginBusy(false)
    }
  }

  if (!unlocked) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-[#f0b030]/15 blur-[100px]" />
        <div className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-[#004008]/40 blur-[100px]" />
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <GlassCard className="p-6 sm:p-9" glow="gold">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#f0b030]/40 bg-[#f0b030]/10 shadow-[0_0_30px_rgba(240,176,48,0.25)]">
                <Lock className="h-7 w-7 text-[#f8c030]" />
              </div>
              <h1 className="font-display text-2xl font-extrabold text-white">Admin Access</h1>
              <p className="mt-1.5 text-xs text-white/55">{data.settings.name} - Store Manager</p>
            </div>
            <form onSubmit={login} className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-white/75">Enter Admin PIN</span>
                <input
                  type="password"
                  inputMode="numeric"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  autoFocus
                  placeholder="****"
                  className="glass w-full rounded-xl px-4 py-3.5 text-center text-lg tracking-[0.4em] text-white placeholder:text-white/25 focus:border-[#f0b030]/60 focus:outline-none"
                />
              </label>
              {pinError && <div className="text-center text-xs text-red-300">{pinError}</div>}
              <ShineButton type="submit" variant="gold" className="w-full !py-3.5" disabled={loginBusy}>
                <ShieldCheck className="h-4 w-4" /> {loginBusy ? 'Unlocking...' : 'Unlock Dashboard'}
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
  const revenue = data.orders.filter((o) => o.status !== 'Cancelled').reduce((sum, o) => sum + o.total, 0)
  const newOrders = data.orders.filter((o) => o.status === 'New').length

  const stats = [
    { label: 'Products', value: String(data.products.length), sub: `${lowStock} low stock`, icon: Package, glow: 'gold' as const },
    { label: 'Categories', value: String(data.categories.length), sub: 'Live in navigation', icon: Tags, glow: 'blue' as const },
    { label: 'Orders', value: String(data.orders.length), sub: `${newOrders} new`, icon: ClipboardList, glow: 'green' as const },
    { label: 'Order Value', value: formatNaira(revenue), sub: 'Excludes cancelled', icon: TrendingUp, glow: 'gold' as const },
  ]

  return (
    <div className="min-h-screen bg-[#080a07] pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] sm:pb-10">
      <header className="glass-deep site-header sticky top-0 z-40 border-b border-white/10 px-3 py-3 backdrop-blur-2xl sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <img src={data.settings.logo} alt={data.settings.name} className="glass h-9 w-9 shrink-0 rounded-full border border-[#f0b030]/40 object-contain p-1 sm:h-10 sm:w-10" />
            <div className="min-w-0">
              <div className="font-display truncate text-sm font-extrabold text-white sm:text-lg">
                {data.settings.shortName} <span className="text-[#f8c030]">Admin</span>
              </div>
              <div className="truncate text-[9px] text-white/45 sm:text-[10px]">
                {saving ? 'Saving to cloud...' : syncStatus === 'live' ? 'Cloud synced - live changes' : syncStatus === 'offline' ? 'Offline - changes not saved' : 'Connecting to cloud...'}
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <ThemeToggle compact />
            <Link
              to="/"
              className="shine-btn inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-2 text-[11px] font-semibold text-white/80 hover:text-white sm:px-3.5 sm:text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> <span className="hidden sm:inline">View Store</span><span className="sm:hidden">Store</span>
            </Link>
            <button
              onClick={() => {
                sessionStorage.removeItem(AUTH_KEY)
                setUnlocked(false)
                setPin('')
                void refreshAdminOrders()
              }}
              className="glass rounded-full px-2.5 py-2 text-[11px] font-semibold text-white/65 hover:text-white sm:px-3.5 sm:text-xs"
            >
              Lock
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-3 pt-4 sm:px-6 sm:pt-6">
        {saveError && (
          <div className="mb-4 flex items-center gap-2 rounded-2xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-xs font-semibold text-red-200">
            <AlertTriangle className="h-4 w-4 shrink-0" /> {saveError}
          </div>
        )}

        <div className="mb-4 sm:mb-6">
          <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {TABS.map((t) => {
              const Icon = t.icon
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => { setTab(t.id); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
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
        </div>

        {tab === 'dashboard' && (
          <div className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
              {stats.map((st) => {
                const Icon = st.icon
                return (
                  <GlassCard key={st.label} className="p-3.5 sm:p-5" glow={st.glow}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] uppercase tracking-wider text-white/50 sm:text-[11px]">{st.label}</div>
                        <div className="mt-1.5 break-words font-display text-lg font-extrabold text-white sm:mt-2 sm:text-2xl">{st.value}</div>
                        <div className="mt-1 text-[10px] text-[#f8c030]/80 sm:text-[11px]">{st.sub}</div>
                      </div>
                      <div className="glass flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#f8c030] sm:h-10 sm:w-10">
                        <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                      </div>
                    </div>
                  </GlassCard>
                )
              })}
            </div>

            <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
              <GlassCard className="p-4 sm:p-6" glow="gold">
                <h2 className="font-display text-base font-extrabold text-white sm:text-lg">Quick Actions</h2>
                <p className="mt-1 text-xs text-white/55">Manage everything shown to customers.</p>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-2.5">
                  <QuickButton icon={<Plus className="h-4 w-4" />} label="Add Product" onClick={() => setTab('products')} />
                  <QuickButton icon={<Tags className="h-4 w-4" />} label="New Category" onClick={() => setTab('categories')} />
                  <QuickButton icon={<ClipboardList className="h-4 w-4" />} label="Record Order" onClick={() => setTab('orders')} />
                  <QuickButton icon={<Download className="h-4 w-4" />} label="Export Backup" onClick={exportData} />
                </div>
              </GlassCard>

              <GlassCard className="p-4 sm:p-6" glow="green">
                <h2 className="font-display text-base font-extrabold text-white sm:text-lg">Inventory Value</h2>
                <div className="mt-2 break-words font-display text-xl font-extrabold text-[#f8c030] sm:text-3xl">{formatNaira(totalValue)}</div>
                <p className="mt-1 text-xs text-white/55">Based on current selling prices x stock on hand.</p>
                <div className="mt-4 space-y-2 sm:mt-5">
                  <div className="flex justify-between gap-3 text-xs text-white/70">
                    <span className="min-w-0">Order Number</span>
                    <span className="min-w-0 break-all text-right font-bold text-white">{data.settings.phone}</span>
                  </div>
                  <div className="flex justify-between gap-3 text-xs text-white/70">
                    <span className="min-w-0">WhatsApp</span>
                    <span className="min-w-0 break-all text-right font-bold text-[#25d366]">wa.me/{data.settings.whatsapp}</span>
                  </div>
                  <div className="flex justify-between gap-3 text-xs text-white/70">
                    <span className="min-w-0 shrink-0">Location</span>
                    <span className="min-w-0 break-words text-right text-white">{data.settings.address}</span>
                  </div>
                </div>
                <div className="mt-4 flex flex-col gap-2 sm:mt-5 sm:flex-row">
                  <input
                    value={goto}
                    onChange={(e) => setGoto(e.target.value)}
                    placeholder="Go to path (e.g. /shop)"
                    className="glass min-w-0 flex-1 rounded-xl px-3 py-2.5 text-xs text-white placeholder:text-white/35 focus:outline-none"
                  />
                  <ShineButton
                    variant="glass"
                    className="!py-2.5"
                    onClick={() => {
                      if (goto.trim()) window.location.assign(goto.trim().startsWith('/') ? goto.trim() : `/${goto.trim()}`)
                    }}
                  >
                    Go
                  </ShineButton>
                </div>
              </GlassCard>
            </div>

            <GlassCard className="p-4 sm:p-6" glow="none">
              <div className="mb-3 flex items-center gap-2">
                <Box className="h-4 w-4 text-[#f8c030]" />
                <h2 className="font-display text-base font-extrabold text-white">Low Stock Alerts</h2>
              </div>
              {lowStock ? (
                <div className="flex flex-wrap gap-2">
                  {data.products.filter((p) => p.stock <= 5).map((p) => (
                    <span key={p.id} className="max-w-full break-words rounded-2xl border border-amber-400/35 bg-amber-400/10 px-3 py-1.5 text-left text-xs text-amber-200">
                      {p.name} - {p.stock} left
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

      <nav className="glass-deep fixed inset-x-0 bottom-0 z-50 border-t border-[#f0b030]/20 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom,0px))] pt-2 backdrop-blur-2xl sm:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-6 gap-1">
          {TABS.map((t) => {
            const Icon = t.icon
            const active = tab === t.id
            return (
              <button
                key={t.id}
                onClick={() => { setTab(t.id); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                className={`flex min-w-0 flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[9px] font-semibold transition ${
                  active ? 'bg-[#f0b030]/15 text-[#f8c030]' : 'text-white/55'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'drop-shadow-[0_0_8px_rgba(240,176,48,0.7)]' : ''}`} />
                <span className="truncate w-full text-center">{t.short}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}

function QuickButton({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="glass shine-btn flex min-w-0 items-center gap-2 rounded-2xl px-3 py-3 text-left text-[11px] font-bold text-white/85 hover:border-[#f0b030]/50 hover:text-white sm:px-4 sm:py-3.5 sm:text-xs"
    >
      <span className="shrink-0 text-[#f8c030]">{icon}</span> <span className="min-w-0 truncate">{label}</span>
    </button>
  )
}