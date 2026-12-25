import { motion } from 'framer-motion'
import { MessageCircle, Plus, ShoppingBag, Star } from 'lucide-react'
import { formatNaira, waLink } from '../lib/config'
import { useStore } from '../lib/store'
import { Link } from '../lib/router'
import type { Product } from '../lib/types'
import { useCart } from '../lib/CartContext'

export function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { addToCart } = useCart()
  const { data } = useStore()
  const cat = data.categories.find((c) => c.slug === product.category)
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0
  const askText = `Hello ${data.settings.name}, I'm interested in "${product.name}" (${formatNaira(
    product.price,
  )}). Is it available? Please share details and delivery cost.`

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.4 }}
      className="glass glass-card glow-gold group flex h-full flex-col overflow-hidden rounded-[1.5rem]"
    >
      <Link to={`/products/${product.slug}`} className="relative block overflow-hidden">
        <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#1a2016] via-[#0d110b] to-[#14120a]">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            fetchPriority="low"
            className="h-full w-full object-contain p-4 transition-transform duration-700 group-hover:scale-110"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        </div>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/90 backdrop-blur-md">
            {cat?.shortName ?? product.category}
          </span>
          {product.badge && (
            <span className="rounded-full border border-[#f8c030]/40 bg-[#f0b030]/90 px-2.5 py-1 text-[10px] font-bold text-[#141006]">
              {product.badge}
            </span>
          )}
        </div>
        {discount > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-[#0b7a2f] px-2.5 py-1 text-[10px] font-bold text-white shadow-[0_0_14px_rgba(18,184,74,0.5)]">
            -{discount}%
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center gap-1 text-[11px] text-[#f8c030]">
          <Star className="h-3 w-3 fill-current" />
          <span className="font-semibold">{product.rating.toFixed(1)}</span>
          <span className="text-white/40">({product.reviews})</span>
          <span className="ml-auto text-[10px] text-white/40">{product.stock} in stock</span>
        </div>
        <Link to={`/products/${product.slug}`}>
          <h3 className={`font-display font-semibold leading-snug text-white transition-colors group-hover:text-[#f8c030] ${compact ? 'line-clamp-1 text-sm' : 'line-clamp-2 text-[15px]'}`}>
            {product.name}
          </h3>
        </Link>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-display text-lg font-extrabold text-[#f8c030]">{formatNaira(product.price)}</span>
          {product.originalPrice && (
            <span className="text-xs text-white/40 line-through">{formatNaira(product.originalPrice)}</span>
          )}
        </div>

        <div className="mt-4 flex gap-2">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => addToCart(product.id)}
            className="shine-btn flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#f8c030] to-[#d99512] px-3 py-2.5 text-xs font-bold text-[#141006] glow-gold border border-[#ffe9a3]/40"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add to Cart
          </motion.button>
          <a
            href={waLink(askText)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Ask about ${product.name} on WhatsApp`}
            className="shine-btn flex items-center justify-center rounded-full border border-[#25d366]/35 bg-[#25d366]/15 px-3 py-2.5 text-[#5ee68d] transition-colors hover:bg-[#25d366]/25"
          >
            <MessageCircle className="h-4 w-4" />
          </a>
        </div>
      </div>
    </motion.article>
  )
}

export function ProductRowCard({ product }: { product: Product }) {
  const { addToCart } = useCart()
  const { data } = useStore()
  const cat = data.categories.find((c) => c.slug === product.category)
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="glass glass-card glow-gold flex w-[min(72vw,230px)] shrink-0 flex-col overflow-hidden rounded-[1.4rem] sm:w-[210px] sm:max-w-[230px]"
    >
      <Link to={`/products/${product.slug}`} className="relative block">
        <div className="aspect-[4/3] bg-gradient-to-br from-[#192016] to-[#0c0f0a]">
          <img src={product.image} alt={product.name} loading="lazy" decoding="async" fetchPriority="low" className="h-full w-full object-contain p-3" />
        </div>
        {discount > 0 && (
          <span className="absolute right-2 top-2 rounded-full bg-[#0b7a2f] px-2 py-0.5 text-[10px] font-bold text-white">
            -{discount}%
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-3">
        <span className="text-[10px] uppercase tracking-wider text-[#f8c030]/80">
          {cat?.shortName ?? product.brand}
        </span>
        <Link to={`/products/${product.slug}`}>
          <h3 className="mt-0.5 line-clamp-2 font-display text-sm font-semibold text-white">{product.name}</h3>
        </Link>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="font-bold text-[#f8c030]">{formatNaira(product.price)}</span>
          {product.originalPrice && (
            <span className="text-[11px] text-white/40 line-through">{formatNaira(product.originalPrice)}</span>
          )}
        </div>
        <button
          onClick={() => addToCart(product.id)}
          className="shine-btn mt-3 flex items-center justify-center gap-1 rounded-full border border-[#f0b030]/40 bg-[#f0b030]/15 py-2 text-xs font-semibold text-[#f8c030] hover:bg-[#f0b030]/25"
        >
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
      </div>
    </motion.div>
  )
}
