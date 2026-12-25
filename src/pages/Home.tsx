import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Calculator,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import { formatNaira } from '../lib/config'
import { FEATURED_IDS } from '../lib/data'
import { useStore } from '../lib/store'
import { Link } from '../lib/router'
import { ProductCard, ProductRowCard } from '../components/ProductCard'
import { GlassCard, Pill, Reveal, SectionHeader, ShineButton } from '../components/ui'
import { SolarCalculator } from '../components/SolarCalculator'
import { useCart } from '../lib/CartContext'

const CAT_ICON: Record<string, string> = {
  'solar-panels': '☀',
  inverters: '⚡',
  batteries: '🔋',
  'power-stations': '🔌',
  'solar-fans': '🌀',
  lighting: '💡',
  'cctv-security': '🛡',
  'complete-kits': '📦',
  'controllers-extras': '🎛',
  appliances: '🔥',
}

export function Home() {
  const { data } = useStore()
  const products = data.products
  const categories = data.categories
  const s = data.settings
  const productMap = Object.fromEntries(products.map((p) => [p.id, p]))
  const [browseFilter, setBrowseFilter] = useState('all')
  const [dealsTab, setDealsTab] = useState<'popular' | 'new'>('popular')
  const [copied, setCopied] = useState(false)
  const { addToCart } = useCart()

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(s.address)}`
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(s.address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(s.address)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      window.open(directionsUrl, '_blank', 'noopener,noreferrer')
    }
  }

  const featured = FEATURED_IDS.map((id) => productMap[id]).filter(Boolean)
  const browseProducts =
    browseFilter === 'all' ? products.filter((p) => p.category === 'solar-panels' || p.category === 'inverters').slice(0, 8) : products.filter((p) => p.category === browseFilter).slice(0, 8)
  const dealProducts = dealsTab === 'popular' ? products.filter((p) => p.popular).slice(0, 8) : products.filter((p) => p.isNew).slice(0, 8)
  const recommended = products.filter((p) => p.popular).slice(0, 6)
  const heroProduct = productMap['panel-650-a'] ?? products[0]

  return (
    <div className="pb-safe">
      <section className="relative mx-auto max-w-7xl px-4 pt-8 sm:px-5 sm:pt-12">
        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
          >
            <h1 className="font-display text-[2.1rem] font-black leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {(() => {
                const words = s.heroTitle.split(' ')
                const goldStart = Math.max(0, words.length - 2)
                return words.map((w, i) => (
                  <span key={i} className={i >= goldStart ? 'text-gradient-gold' : ''}>
                    {w}{i < words.length - 1 ? ' ' : ''}
                  </span>
                ))
              })()}
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
              {s.heroSubtitle}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/shop" className="w-full min-[420px]:w-auto">
                <ShineButton variant="gold" className="w-full !px-7 !py-3.5">
                  <ShoppingBag className="h-4 w-4" /> Shop Now <ArrowRight className="h-4 w-4" />
                </ShineButton>
              </Link>
              <Link to="/calculator" className="w-full min-[420px]:w-auto">
                <ShineButton variant="glass" className="w-full !px-7 !py-3.5">
                  <Calculator className="h-4 w-4 text-[#f8c030]" /> Calculate My Load
                </ShineButton>
              </Link>
            </div>
            <div className="mt-8 grid max-w-lg grid-cols-1 gap-2.5 min-[420px]:grid-cols-3">
              {[
                { icon: <ShieldCheck className="h-4 w-4" />, title: 'Genuine Brands', sub: 'Verified warranty' },
                { icon: <Truck className="h-4 w-4" />, title: 'Nationwide', sub: 'Fast delivery' },
                { icon: <MessageCircle className="h-4 w-4" />, title: 'WhatsApp Only', sub: 'Direct expert help' },
              ].map((f) => (
                <div key={f.title} className="glass flex items-center gap-2.5 rounded-2xl p-2.5 min-[420px]:block min-[420px]:p-3">
                  <span className="text-[#f8c030]">{f.icon}</span>
                  <div>
                    <div className="text-xs font-bold text-white">{f.title}</div>
                    <div className="text-[10px] text-white/50">{f.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="relative"
          >
            <div className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(240,176,48,0.22),transparent_65%)] blur-2xl" />
            <GlassCard className="relative overflow-hidden p-5 sm:p-7" glow="gold">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-[#f8c030]">Featured Deal</span>
                <span className="rounded-full border border-[#12b84a]/40 bg-[#12b84a]/15 px-3 py-1 text-[10px] font-bold text-[#5ee68d]">
                  In Stock
                </span>
              </div>
              <div className="relative mx-auto flex aspect-[4/3] items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-[#1a2116] via-[#0d130b] to-[#1a1609]">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(240,176,48,0.22),transparent_65%)]" />
                <motion.img
                  src="/solar-mascot-clean.png"
                  alt="Volt solar mascot holding a solar panel"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative h-full w-full object-contain p-2"
                />
              </div>
              <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="text-xs text-white/55">{heroProduct?.name ?? 'Featured Solar Product'}</div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-display text-2xl font-extrabold text-[#f8c030]">
                      {formatNaira(heroProduct?.price ?? 0)}
                    </span>
                    {heroProduct?.originalPrice && (
                      <span className="text-xs text-white/40 line-through">
                        {formatNaira(heroProduct.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => heroProduct && addToCart(heroProduct.id)}
                  className="shine-btn rounded-full bg-gradient-to-r from-[#f8c030] to-[#d99512] px-4 py-2.5 text-xs font-bold text-[#141006] glow-gold"
                >
                  + Add to Cart
                </motion.button>
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[#25d366]/25 bg-[#25d366]/10 p-3 text-xs text-white/80">
                <MessageCircle className="h-4 w-4 shrink-0 text-[#5ee68d]" />
                <span>Order & pay directly on WhatsApp — no account needed.</span>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-5">
        <SectionHeader
          eyebrow="Top Picks"
          title={`Featured Solar Equipment (${featured.length} Available)`}
          subtitle="Hand-picked panels, inverters, batteries and DC essentials ready to ship."
          action={
            <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#f8c030] hover:underline">
              View all equipment <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-3 sm:-mx-5 sm:px-5">
          {featured.map((p) => (
            <ProductRowCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-5">
        <Reveal>
          <SectionHeader eyebrow="Catalog" title="Browse Items" subtitle="Filter by category and find exactly what your setup needs." />
          <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
            {[
              { slug: 'all', name: 'All Equipment' },
              ...categories.slice(0, 7).map((c) => ({ slug: c.slug, name: c.name })),
            ].map((f) => (
              <Pill key={f.slug} active={browseFilter === f.slug} onClick={() => setBrowseFilter(f.slug)}>
                {f.name}
              </Pill>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {browseProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-5">
        <Reveal>
          <SectionHeader
            eyebrow="Explore"
            title="Equipment Categories"
            subtitle="From a single bulb to a whole-home off-grid system."
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((c, idx) => (
              <motion.div key={c.slug} whileHover={{ y: -6 }} transition={{ delay: idx * 0.02 }}>
                <Link
                  to={`/categories/${c.slug}`}
                  className="glass glass-card glow-gold group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] p-3 sm:p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span
                      className="rounded-full px-2.5 py-1 text-[10px] font-bold"
                      style={{ background: `${c.accent}22`, color: c.accent, border: `1px solid ${c.accent}55` }}
                    >
                      {c.badge}
                    </span>
                    <ArrowRight className="h-4 w-4 text-white/40 transition-transform group-hover:translate-x-1 group-hover:text-[#f8c030]" />
                  </div>
                  <div className="relative mx-auto my-2 h-20 w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#1c2318] to-[#0b0f09] sm:h-24">
                    <img src={c.image} alt={c.name} loading="lazy" decoding="async" fetchPriority="low" className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-110" />
                    <span className="absolute bottom-1 right-2 text-xl opacity-70">{CAT_ICON[c.slug] ?? c.icon}</span>
                  </div>
                  <h3 className="mt-2 font-display text-sm font-extrabold text-white sm:text-base">{c.name}</h3>
                  <p className="mt-0.5 text-[11px] leading-snug text-white/50">{c.subtitle}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-5">
        <Reveal>
          <SectionHeader
            eyebrow="Curated"
            title="Recommended For Your Setup"
            subtitle="Popular picks to get you started with confidence."
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recommended.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-5">
        <Reveal>
          <SectionHeader
            eyebrow="Offers"
            title="Featured Deals & New Equipment"
            action={
              <div className="flex gap-2">
                <Pill active={dealsTab === 'popular'} onClick={() => setDealsTab('popular')}>Popular</Pill>
                <Pill active={dealsTab === 'new'} onClick={() => setDealsTab('new')}>New Arrivals</Pill>
              </div>
            }
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {dealProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-5">
        <Reveal>
          <SectionHeader
            eyebrow="Smart Sizing"
            title="Calculate Load before buying"
            subtitle="Add your appliances or enter your watts — we size your inverter, battery bank and solar panels and explain why."
          />
          <SolarCalculator compact />
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-5">
        <Reveal>
          <SectionHeader
            eyebrow="Find Us"
            title="Visit Our Store in Alaba"
            subtitle="Come inspect panels, inverters and batteries in person, or get turn-by-turn directions on Google Maps."
          />
          <GlassCard className="overflow-hidden p-3 sm:p-4" glow="gold">
            <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="flex flex-col justify-between p-3 sm:p-5">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#f0b030]/35 bg-[#f0b030]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#f8c030]">
                    <MapPin className="h-3.5 w-3.5" /> Showroom & Pickup
                  </span>
                  <h3 className="mt-4 font-display text-xl font-extrabold text-white sm:text-2xl">
                    {s.name}
                  </h3>
                  <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-white/70">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#f8c030]" />
                    <span>{s.address}</span>
                  </p>
                  <a
                    href={`tel:${s.phone}`}
                    className="mt-3 flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-[#f8c030]"
                  >
                    <Phone className="h-4 w-4 text-[#f8c030]" /> {s.phone}
                  </a>
                </div>

                <div className="mt-6 space-y-2.5">
                  <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="block">
                    <ShineButton variant="gold" className="w-full !py-3.5">
                      <Navigation className="h-4 w-4" /> Get Google Maps Directions
                    </ShineButton>
                  </a>
                  <div className="flex flex-wrap gap-2.5">
                    <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex-1 min-w-[140px]">
                      <ShineButton variant="glass" className="w-full !py-3 text-xs">
                        <MapPin className="h-4 w-4 text-[#f8c030]" /> Open Map Pin
                      </ShineButton>
                    </a>
                    <ShineButton variant="glass" onClick={copyAddress} className="flex-1 min-w-[140px] !py-3 text-xs">
                      {copied ? <Check className="h-4 w-4 text-[#5ee68d]" /> : <Copy className="h-4 w-4 text-[#f8c030]" />}
                      {copied ? 'Address Copied' : 'Copy Address'}
                    </ShineButton>
                  </div>
                </div>
              </div>

              <div className="glass relative aspect-[4/3] overflow-hidden rounded-[1.25rem] border border-[#f0b030]/25 bg-[#10150e] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[340px]">
                <iframe
                  title={`Google Map showing ${s.name} location`}
                  src={mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shine-btn absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-[#ffe9a3]/40 bg-[#f8c030] px-3.5 py-2 text-[11px] font-bold text-[#141006] shadow-[0_0_22px_rgba(240,176,48,0.45)]"
                >
                  <Navigation className="h-3.5 w-3.5" /> Directions
                </a>
              </div>
            </div>
          </GlassCard>
        </Reveal>
      </section>

    </div>
  )
}
