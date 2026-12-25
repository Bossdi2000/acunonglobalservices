import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react'
import { formatNaira } from '../lib/config'
import { useStore } from '../lib/store'
import { useCart } from '../lib/CartContext'
import { Link } from '../lib/router'
import { GlassCard, ShineButton } from '../components/ui'

const STATES = [
  'Lagos', 'Abuja (FCT)', 'Ogun', 'Oyo', 'Kano', 'Rivers', 'Delta', 'Edo', 'Kaduna',
  'Enugu', 'Anambra', 'Imo', 'Abia', 'Ebonyi', 'Plateau', 'Kwara', 'Niger', 'Osun', 'Ondo', 'Other',
]

export function CartPage() {
  const {
    items,
    count,
    subtotal,
    customer,
    setCustomer,
    updateQty,
    removeFromCart,
    clearCart,
    placeWhatsAppOrder,
  } = useCart()
  const { productMap } = useStore()
  const [placedId, setPlacedId] = useState<string | null>(null)

  const valid = items.filter((i) => productMap[i.productId])

  const submitOrder = () => {
    const order = placeWhatsAppOrder()
    if (order) {
      setPlacedId(order.id)
      clearCart()
    }
  }

  if (placedId) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 pb-safe">
        <GlassCard className="p-8 text-center" glow="green">
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#25d366]/20 text-[#5ee68d] shadow-[0_0_30px_rgba(37,211,102,0.35)]"
          >
            <CheckCircle2 className="h-9 w-9" />
          </motion.div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-white">Order Sent to WhatsApp!</h1>
          <p className="mt-2 text-sm text-white/65">
            Your order <strong className="text-[#f8c030]">{placedId}</strong> has been saved on this
            device. Continue the chat in WhatsApp so our team can confirm availability, delivery fee
            and payment details.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/track-order">
              <ShineButton variant="gold">Track My Order</ShineButton>
            </Link>
            <Link to="/shop">
              <ShineButton variant="glass">Continue Shopping</ShineButton>
            </Link>
          </div>
        </GlassCard>
      </div>
    )
  }

  if (!valid.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 pb-safe">
        <GlassCard className="p-10 text-center" glow="gold">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f0b030]/15 text-[#f8c030]">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-white">Cart is Empty</h1>
          <p className="mt-2 text-sm text-white/60">
            Start shopping to add solar equipment to your cart. Everything is saved automatically in
            your browser — no account needed.
          </p>
          <Link to="/shop" className="mt-6 inline-block">
            <ShineButton variant="gold">Continue Shopping</ShineButton>
          </Link>
        </GlassCard>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 pb-safe sm:px-5">
      <div className="mb-6 flex items-center gap-2 text-xs text-white/50">
        <Link to="/" className="hover:text-[#f8c030]">Home</Link>
        <span>/</span>
        <span className="text-white/85">Shopping Cart</span>
      </div>
      <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
        Shopping Cart <span className="text-[#f8c030]">({count})</span>
      </h1>
      <p className="mt-1 text-sm text-white/55">
        Saved automatically on this browser. No login required — checkout is on WhatsApp.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-3">
          {valid.map((item) => {
            const p = productMap[item.productId]
            return (
              <GlassCard key={item.productId} className="flex flex-wrap items-center gap-3 p-3.5 sm:gap-4 sm:p-4" glow="gold">
                <Link to={`/products/${p.slug}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-[#1a2016] to-[#0c0f0a] sm:h-24 sm:w-24">
                      <img src={p.image} alt={p.name} loading="lazy" decoding="async" fetchPriority="low" className="h-full w-full object-contain p-2" />
                </Link>
                <div className="min-w-0 flex-1 sm:min-w-[160px]">
                  <div className="text-[10px] uppercase tracking-wider text-[#f8c030]/80">{p.brand}</div>
                  <Link to={`/products/${p.slug}`} className="block break-words font-display text-sm font-bold text-white hover:text-[#f8c030]">
                    {p.name}
                  </Link>
                  <div className="mt-1 text-sm font-bold text-[#f8c030]">{formatNaira(p.price)}</div>
                </div>
                <div className="glass flex items-center gap-3 rounded-full px-3 py-1.5">
                  <button
                    onClick={() => updateQty(item.productId, item.quantity - 1)}
                    className="text-white/70 hover:text-[#f8c030]"
                    aria-label="Decrease"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-6 text-center font-bold text-white">{item.quantity}</span>
                  <button
                    onClick={() => updateQty(item.productId, item.quantity + 1)}
                    className="text-white/70 hover:text-[#f8c030]"
                    aria-label="Increase"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-display text-base font-extrabold text-white">
                    {formatNaira(p.price * item.quantity)}
                  </div>
                  <button
                    onClick={() => removeFromCart(item.productId)}
                    className="mt-1 inline-flex items-center gap-1 text-[11px] text-red-300/80 hover:text-red-300"
                  >
                    <Trash2 className="h-3 w-3" /> Remove
                  </button>
                </div>
              </GlassCard>
            )
          })}
        </div>

        <div className="space-y-4">
          <GlassCard className="p-5 sm:p-6" glow="green">
            <h2 className="font-display text-lg font-extrabold text-white">Your Details (Optional)</h2>
            <p className="mt-1 text-xs text-white/50">Pre-fills your WhatsApp order message and is saved on this device.</p>
            <div className="mt-4 space-y-3">
              <input
                value={customer.name}
                onChange={(e) => setCustomer({ name: e.target.value })}
                placeholder="Your full name"
                className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none"
              />
              <input
                value={customer.phone}
                onChange={(e) => setCustomer({ phone: e.target.value })}
                placeholder="Phone number"
                className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none"
              />
              <select
                value={customer.state}
                onChange={(e) => setCustomer({ state: e.target.value })}
                className="glass w-full rounded-2xl px-4 py-3 text-sm text-white focus:border-[#f0b030]/50 focus:outline-none"
              >
                <option value="" className="bg-[#11150e]">Select delivery state</option>
                {STATES.map((s) => (
                  <option key={s} value={s} className="bg-[#11150e]">{s}</option>
                ))}
              </select>
              <textarea
                value={customer.address}
                onChange={(e) => setCustomer({ address: e.target.value })}
                placeholder="Delivery address / landmark"
                rows={2}
                className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none"
              />
              <input
                value={customer.note}
                onChange={(e) => setCustomer({ note: e.target.value })}
                placeholder="Any note for us?"
                className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none"
              />
            </div>
          </GlassCard>

          <GlassCard className="p-5 sm:p-6" glow="gold">
            <h2 className="font-display text-lg font-extrabold text-white">Order Summary</h2>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-white/65">
                <span>Subtotal ({count} items)</span>
                <span className="font-semibold text-white">{formatNaira(subtotal)}</span>
              </div>
              <div className="flex justify-between text-white/65">
                <span className="flex items-center gap-1.5"><Truck className="h-4 w-4 text-[#f8c030]" /> Delivery</span>
                <span className="text-xs text-[#f8c030]">Confirmed on WhatsApp</span>
              </div>
              <div className="flex justify-between text-white/65">
                <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-[#5ee68d]" /> Payment</span>
                <span className="text-xs text-[#5ee68d]">Via WhatsApp</span>
              </div>
              <div className="flex items-baseline justify-between border-t border-white/10 pt-3">
                <span className="font-bold text-white">Estimated Total</span>
                <span className="font-display text-2xl font-black text-[#f8c030]">{formatNaira(subtotal)}</span>
              </div>
            </div>

            <ShineButton variant="whatsapp" onClick={submitOrder} className="mt-5 w-full !py-4 text-sm sm:text-base">
              <MessageCircle className="h-5 w-5" /> Order via WhatsApp
            </ShineButton>
            <p className="mt-3 text-center text-[11px] text-white/45">
              No card or online payment. We confirm stock, delivery and payment directly in chat.
            </p>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
