import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Check,
  MessageCircle,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from 'lucide-react'
import { formatNaira, waLink } from '../lib/config'
import { useStore } from '../lib/store'
import { Link, useRoute } from '../lib/router'
import { useCart } from '../lib/CartContext'
import { ProductCard } from '../components/ProductCard'
import { GlassCard, ShineButton } from '../components/ui'

const STATES = [
  'Lagos', 'Abuja (FCT)', 'Ogun', 'Oyo', 'Kano', 'Rivers', 'Delta', 'Edo', 'Kaduna',
  'Enugu', 'Anambra', 'Imo', 'Abia', 'Ebonyi', 'Plateau', 'Bauchi', 'Benue', 'Kwara',
  'Niger', 'Sokoto', 'Katsina', 'Jigawa', 'Yobe', 'Borno', 'Adamawa', 'Taraba',
  'Gombe', 'Nasarawa', 'Kebbi', 'Zamfara', 'Ekiti', 'Osun', 'Ondo', 'Cross River',
  'Akwa Ibom', 'Bayelsa', 'Other',
]

export function ProductPage({ slug }: { slug: string }) {
  const { data } = useStore()
  const product = data.products.find((p) => p.slug === slug)
  const { addToCart } = useCart()
  const { navigate } = useRoute()
  const [qty, setQty] = useState(1)
  const [selectedImg, setSelectedImg] = useState(0)
  const [tab, setTab] = useState<'description' | 'specs' | 'reviews'>('description')
  const [state, setState] = useState('')

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center pb-safe">
        <GlassCard className="p-10">
          <h1 className="font-display text-2xl font-bold text-white">Product not found</h1>
          <Link to="/shop" className="mt-4 inline-block text-sm font-bold text-[#f8c030] hover:underline">
            Back to shop →
          </Link>
        </GlassCard>
      </div>
    )
  }

  const category = data.categories.find((c) => c.slug === product.category)
  const gallery = product.gallery?.length ? product.gallery : [product.image]
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0
  const similar = data.products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4)

  const askText = `Hello ${data.settings.name}, I'm interested in "${product.name}" (${formatNaira(
    product.price,
  )}${qty > 1 ? ` × ${qty}` : ''}). Is it available? Please confirm delivery cost to my location.`

  const buyNow = () => {
    addToCart(product.id, qty)
    navigate('/cart')
  }

  const deliveryEstimate = state
    ? state === 'Lagos'
      ? 'Same-day or next-day delivery in Lagos (confirm fee on WhatsApp)'
      : 'Nationwide delivery in 2–5 business days (confirm fee on WhatsApp)'
    : 'Select your state to get an estimated delivery timeline'

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 pb-safe sm:px-5">
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-white/50">
        <Link to="/" className="hover:text-[#f8c030]">Home</Link>
        <span>/</span>
        <Link to={`/categories/${product.category}`} className="hover:text-[#f8c030]">
          {category?.name ?? product.category}
        </Link>
        <span>/</span>
        <span className="text-white/85">{product.name}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="p-4 sm:p-6" glow="gold">
          <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-[#1c2418] via-[#0c110a] to-[#1a1609]">
            <motion.img
              key={selectedImg}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              src={gallery[selectedImg] ?? product.image}
              alt={`${product.name} - Image ${selectedImg + 1}`}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-contain p-7"
            />
            {discount > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-[#0b7a2f] px-3 py-1 text-xs font-bold text-white shadow-[0_0_16px_rgba(18,184,74,0.5)]">
                -{discount}% OFF
              </span>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-2 sm:gap-2.5">
              {gallery.map((img, i) => (
                <button
                  key={img + i}
                  onClick={() => setSelectedImg(i)}
                  className={`glass h-16 w-16 overflow-hidden rounded-2xl p-1.5 transition-all sm:h-20 sm:w-20 ${
                    selectedImg === i ? 'border-[#f8c030] shadow-[0_0_20px_rgba(240,176,48,0.35)]' : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Thumbnail ${i + 1}`} loading="lazy" decoding="async" fetchPriority="low" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </GlassCard>

        <div className="space-y-4">
          <GlassCard className="p-5 sm:p-7" glow="green">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#f0b030]/35 bg-[#f0b030]/10 px-3 py-1 text-[11px] font-bold text-[#f8c030]">
                {product.brand}
              </span>
              {product.badge && (
                <span className="rounded-full border border-[#12b84a]/35 bg-[#12b84a]/15 px-3 py-1 text-[11px] font-bold text-[#5ee68d]">
                  {product.badge}
                </span>
              )}
              {product.warranty && (
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/70">
                  {product.warranty} Warranty
                </span>
              )}
            </div>

            <h1 className="mt-4 font-display text-2xl font-extrabold leading-tight text-white sm:text-3xl">
              {product.name}
            </h1>
            <div className="mt-2 flex items-center gap-2 text-xs text-white/55">
              <span className="flex items-center gap-1 text-[#f8c030]">
                <Star className="h-3.5 w-3.5 fill-current" /> {product.rating.toFixed(1)}
              </span>
              <span>({product.reviews} reviews)</span>
              <span>·</span>
              <span>SKU: {product.sku}</span>
            </div>

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-3xl font-black text-[#f8c030] sm:text-4xl">
                {formatNaira(product.price)}
              </span>
              {product.originalPrice && (
                <>
                  <span className="text-base text-white/40 line-through">{formatNaira(product.originalPrice)}</span>
                  <span className="rounded-full bg-[#0b7a2f] px-2.5 py-1 text-xs font-bold text-white">Save {discount}%</span>
                </>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {Object.entries(product.specs).slice(0, 6).map(([k, v]) => (
                <div key={k} className="glass min-w-0 rounded-2xl p-2.5 sm:p-3">
                  <div className="break-words text-[10px] uppercase tracking-wider text-white/45">{k}</div>
                  <div className="mt-0.5 break-words text-xs font-bold text-white">{v}</div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center gap-2 text-sm">
              <span className="flex h-2 w-2 rounded-full bg-[#25d366] shadow-[0_0_10px_#25d366]" />
              <span className="font-semibold text-[#5ee68d]">In Stock ({product.stock} available)</span>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4">
              <div>
                <div className="mb-1.5 text-xs font-semibold text-white/65">Quantity</div>
                <div className="glass inline-flex items-center gap-3 rounded-full px-3 py-1.5">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="text-white/70 hover:text-[#f8c030]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-6 text-center font-display text-base font-bold text-white">{qty}</span>
                  <button
                    onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                    className="text-white/70 hover:text-[#f8c030]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-white/45">Line total</div>
                <div className="font-display text-xl font-extrabold text-[#f8c030]">
                  {formatNaira(product.price * qty)}
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
              <ShineButton variant="gold" onClick={() => addToCart(product.id, qty)} className="w-full">
                <ShoppingBag className="h-4 w-4" /> Add to Cart
              </ShineButton>
              <ShineButton variant="green" onClick={buyNow} className="w-full">
                <Zap className="h-4 w-4" /> Buy Now
              </ShineButton>
              <motion.a
                whileHover={{ scale: 1.025, y: -2 }}
                whileTap={{ scale: 0.97 }}
                href={waLink(askText)}
                target="_blank"
                rel="noopener noreferrer"
                className="shine-btn inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#25d366] to-[#128c7e] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_28px_rgba(37,211,102,0.3)] border border-white/25"
              >
                <MessageCircle className="h-4 w-4" /> Order on WhatsApp
              </motion.a>
            </div>
          </GlassCard>

          <GlassCard className="p-5" glow="blue">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Truck className="h-4 w-4 text-[#f8c030]" /> Calculate Delivery
            </div>
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="glass mt-3 w-full rounded-2xl px-4 py-3 text-sm text-white focus:border-[#f0b030]/50 focus:outline-none"
            >
              <option value="" className="bg-[#11150e]">Select Your State</option>
              {STATES.map((s) => (
                <option key={s} value={s} className="bg-[#11150e]">{s}</option>
              ))}
            </select>
            <p className="mt-2.5 text-xs text-white/60">{deliveryEstimate}</p>
          </GlassCard>
        </div>
      </div>

      <GlassCard className="mt-8 p-5 sm:p-7" glow="gold">
        <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-white/10 pb-4">
          {(['description', 'specs', 'reviews'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`shine-btn rounded-full px-4 py-2 text-xs font-bold capitalize transition-colors ${
                tab === t
                  ? 'bg-gradient-to-r from-[#f8c030] to-[#d99512] text-[#141006]'
                  : 'glass text-white/65 hover:text-white'
              }`}
            >
              {t === 'specs' ? 'Specifications' : t === 'reviews' ? `Reviews (${product.reviews})` : 'Description'}
            </button>
          ))}
        </div>
        <div className="pt-5 text-sm leading-relaxed text-white/75">
          {tab === 'description' && <p>{product.description}</p>}
          {tab === 'specs' && (
            <div className="grid gap-2 sm:grid-cols-2">
              {Object.entries(product.specs).map(([k, v]) => (
                <div key={k} className="glass flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 rounded-2xl px-3 py-3 text-xs sm:px-4">
                  <span className="min-w-0 break-words text-white/50">{k}</span>
                  <span className="min-w-0 break-words font-semibold text-white">{v}</span>
                </div>
              ))}
            </div>
          )}
          {tab === 'reviews' && (
            <div className="space-y-3">
              <div className="glass rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[#f8c030]">
                  <Star className="h-4 w-4 fill-current" /> {product.rating.toFixed(1)} / 5
                  <span className="font-normal text-white/50">· Verified Acunon quality standard</span>
                </div>
                <p className="mt-2 text-xs text-white/65">
                  Genuine product, verified warranty and direct WhatsApp support after purchase.
                </p>
              </div>
            </div>
          )}
        </div>
        <div className="mt-5 flex flex-wrap gap-3 border-t border-white/10 pt-4 text-xs text-white/60">
          <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-[#5ee68d]" /> Verified warranty</span>
          <span className="flex items-center gap-1.5"><Package className="h-4 w-4 text-[#f8c030]" /> Secure packaging</span>
          <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-[#5ee68d]" /> WhatsApp-confirmed delivery</span>
        </div>
      </GlassCard>

      {similar.length > 0 && (
        <div className="mt-14">
          <h2 className="mb-6 font-display text-2xl font-extrabold text-white">Similar Products</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

    </div>
  )
}
