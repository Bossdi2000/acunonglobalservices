import { CheckCircle2, MapPin, MessageCircle, PackageSearch, ShoppingBag } from 'lucide-react'
import { formatNaira } from '../lib/config'
import { useCart } from '../lib/CartContext'
import { Link } from '../lib/router'
import { GlassCard, ShineButton } from '../components/ui'

export function TrackOrderPage() {
  const { orders, getOrderWaLink } = useCart()

  return (
    <div className="mx-auto max-w-4xl px-4 pt-8 pb-safe sm:px-5">
      <div className="mb-6 flex items-center gap-2 text-xs text-white/50">
        <Link to="/" className="hover:text-[#f8c030]">Home</Link>
        <span>/</span>
        <span className="text-white/85">Track Order</span>
      </div>
      <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">My Orders</h1>
      <p className="mt-2 text-sm text-white/60">
        Orders you place are saved right here in your browser — no account or login needed. Chat with us
        on WhatsApp for live delivery updates.
      </p>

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
