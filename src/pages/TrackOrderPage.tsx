import { useState, type FormEvent } from 'react'
import { CheckCircle2, MapPin, MessageCircle, PackageSearch, Search, ShoppingBag } from 'lucide-react'
import { formatNaira } from '../lib/config'
import { useStore } from '../lib/store'
import { lookupOrderStatus, type TrackedOrder } from '../lib/sync'
import { useCart } from '../lib/CartContext'
import { Link } from '../lib/router'
import { GlassCard, ShineButton } from '../components/ui'

export function TrackOrderPage() {
  const { orders, getOrderWaLink } = useCart()
  const { data } = useStore()
  const [lookup, setLookup] = useState('')
  const [showLookup, setShowLookup] = useState(false)
  const [cloudOrder, setCloudOrder] = useState<TrackedOrder | null>(null)
  const [checked, setChecked] = useState(false)
  const [checking, setChecking] = useState(false)

  const check = async (e: FormEvent) => {
    e.preventDefault()
    const id = lookup.trim().toUpperCase()
    if (!id) return
    setChecking(true)
    try {
      setCloudOrder(await lookupOrderStatus(id))
    } catch {
      setCloudOrder(null)
    } finally {
      setChecked(true)
      setChecking(false)
    }
  }

  const waLink = (id: string) => {
    const text = `Hello, I want to check the status of order ${id}.`
    return `https://wa.me/${data.settings.whatsapp}?text=${encodeURIComponent(text)}`
  }

  return (
    <div className="mx-auto max-w-4xl px-4 pt-8 pb-safe sm:px-5">
      <div className="mb-6 flex items-center gap-2 text-xs text-white/50">
        <Link to="/" className="hover:text-[#f8c030]">Home</Link>
        <span>/</span>
        <span className="text-white/85">Track Order</span>
      </div>
      <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">My Orders</h1>
      <p className="mt-2 text-sm text-white/60">
        Orders placed on this device appear here with live status. You can also look up any order by its ID.
      </p>

      <GlassCard className="mt-6 p-4 sm:p-5" glow="gold">
        <button
          onClick={() => setShowLookup((v) => !v)}
          className="flex w-full items-center justify-between text-sm font-bold text-white"
        >
          <span className="inline-flex items-center gap-2"><Search className="h-4 w-4 text-[#f8c030]" /> Look up an order by ID</span>
          <span className="text-[#f8c030]">{showLookup ? 'Hide' : 'Search'}</span>
        </button>
        {showLookup && (
          <div className="mt-4 space-y-3">
            <form onSubmit={check} className="flex flex-col gap-2 sm:flex-row">
              <input
                value={lookup}
                onChange={(e) => setLookup(e.target.value)}
                placeholder="e.g. AGS-12345678"
                className="glass min-w-0 flex-1 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none"
              />
              <ShineButton type="submit" variant="gold" className="!py-2.5" disabled={checking}>
                {checking ? 'Checking...' : 'Check Status'}
              </ShineButton>
            </form>
            {checked && !cloudOrder && (
              <p className="text-xs text-white/55">No order found with that ID. Double-check and try again.</p>
            )}
            {cloudOrder && (
              <div className="rounded-2xl border border-[#f0b030]/35 bg-[#f0b030]/10 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-display text-base font-extrabold text-[#f8c030]">{cloudOrder.id}</div>
                  <span className="rounded-full border border-[#f0b030]/35 bg-[#f0b030]/15 px-3 py-1 text-[11px] font-bold text-[#f8c030]">
                    {cloudOrder.status}
                  </span>
                </div>
                <div className="mt-2 text-xs text-white/65">
                  {new Date(cloudOrder.createdAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}
                  {' · '}{cloudOrder.customerName} · {cloudOrder.state}
                </div>
                <div className="mt-3 space-y-1.5 text-xs text-white/70">
                  {cloudOrder.items.map((i, idx) => (
                    <div key={idx} className="flex justify-between gap-3">
                      <span className="truncate">{i.quantity} × {i.name}</span>
                      <span className="shrink-0 font-semibold text-[#f8c030]">{formatNaira(i.price * i.quantity)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-extrabold text-white">
                    <span>Total</span>
                    <span className="text-[#f8c030]">{formatNaira(cloudOrder.total)}</span>
                  </div>
                </div>
                <a href={waLink(cloudOrder.id)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block">
                  <ShineButton variant="whatsapp" className="!py-2 text-xs">
                    <MessageCircle className="h-4 w-4" /> Ask About This Order
                  </ShineButton>
                </a>
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {!orders.length ? (
        <GlassCard className="mt-8 p-10 text-center" glow="gold">
          <PackageSearch className="mx-auto h-10 w-10 text-[#f8c030]" />
          <h2 className="mt-4 font-display text-xl font-bold text-white">No orders yet</h2>
          <p className="mt-2 text-sm text-white/55">Once you send an order on WhatsApp, it will appear here.</p>
          <Link to="/shop" className="mt-6 inline-block">
            <ShineButton variant="gold"><ShoppingBag className="h-4 w-4" /> Start Shopping</ShineButton>
          </Link>
        </GlassCard>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => (
            <GlassCard key={order.id} className="p-5 sm:p-6" glow="gold">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <div className="font-display text-lg font-extrabold text-white">{order.id}</div>
                  <div className="mt-0.5 text-xs text-white/50">
                    {new Date(order.createdAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f0b030]/35 bg-[#f0b030]/15 px-3 py-1 text-[11px] font-bold text-[#f8c030]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {order.status}
                </span>
              </div>
              <div className="mt-4 space-y-2">
                {order.items.map((i, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-sm">
                    <img src={i.image} alt={i.name} loading="lazy" decoding="async" fetchPriority="low" className="h-12 w-12 rounded-xl bg-[#161c14] object-contain p-1" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold text-white">{i.name}</div>
                      <div className="text-xs text-white/50">× {i.quantity} · {formatNaira(i.price)} each</div>
                    </div>
                    <span className="shrink-0 whitespace-nowrap text-right font-bold text-[#f8c030]">{formatNaira(i.price * i.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <div>
                  <div className="text-xs text-white/50">Order Total</div>
                  <div className="font-display text-xl font-extrabold text-[#f8c030]">{formatNaira(order.total)}</div>
                  {(order.state || order.customerName) && (
                    <div className="mt-1 flex items-center gap-1 text-[11px] text-white/55">
                      <MapPin className="h-3 w-3 text-[#f8c030]" />
                      {[order.customerName, order.state].filter(Boolean).join(' · ')}
                    </div>
                  )}
                </div>
                <a href={getOrderWaLink(order)} target="_blank" rel="noopener noreferrer">
                  <ShineButton variant="whatsapp" className="!py-2.5 text-xs">
                    <MessageCircle className="h-4 w-4" /> Follow Up on WhatsApp
                  </ShineButton>
                </a>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  )
}
