import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Calculator,
  Check,
  ClipboardList,
  Copy,
  HelpCircle,
  Images,
  MapPin,
  Navigation,
  Phone,
  ShoppingBag,
} from 'lucide-react'
import { FEATURED_IDS } from '../lib/data'
import { useStore } from '../lib/store'
import { Link } from '../lib/router'
import { ProductRowCard } from '../components/ProductCard'
import { CategoryDropdown, GlassCard, Reveal, SectionHeader, ShineButton } from '../components/ui'
import { SolarCalculator } from '../components/SolarCalculator'

const CAT_ICON: Record<string, string> = {
  'solar-panels': '☀️',
  inverters: '⚡',
  batteries: '🔋',
  'power-stations': '🔌',
  'solar-fans': '🌀',
  lighting: '💡',
  'cctv-security': '📷',
  'complete-kits': '📦',
  'controllers-extras': '⚙️',
  appliances: '🏠',
}

export function Home() {
  const { data } = useStore()
  const products = data.products
  const categories = data.categories
  const s = data.settings
  const productMap = Object.fromEntries(products.map((p) => [p.id, p]))
  const [browseFilter, setBrowseFilter] = useState('all')
  const [copied, setCopied] = useState(false)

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

  return (
    <div className="pb-safe">
      <section className="relative mx-auto max-w-7xl overflow-hidden px-4 pt-8 sm:px-5 sm:pt-12">
        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="relative overflow-hidden rounded-[2rem] p-5 sm:p-8"
          >
            <video
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster="/products/solar-650w-a.jpg"
            >
              <source src="https://videos.pexels.com/video-files/8853517/8853517-hd_1920_1080_24fps.mp4" type="video/mp4" />
            </video>
            <div className="hero-video-overlay pointer-events-none absolute inset-0" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(240,176,48,0.18),transparent_55%)]" />
            <div className="hero-video-content relative">
              <h1 className="font-display break-words text-[1.9rem] font-black leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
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
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
                {s.heroSubtitle}
              </p>
              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                <Link to="/shop" className="min-w-0 flex-1">
                  <ShineButton variant="gold" className="w-full min-w-0 !px-3 !py-2 text-[11px] sm:!px-5 sm:!py-2.5 sm:text-xs">
                    <ShoppingBag className="h-3.5 w-3.5 shrink-0" /> Shop Now
                  </ShineButton>
                </Link>
                <Link to="/calculator" className="min-w-0 flex-1">
                  <ShineButton variant="gold" className="w-full min-w-0 !px-3 !py-2 text-[11px] sm:!px-5 sm:!py-2.5 sm:text-xs">
                    <Calculator className="h-3.5 w-3.5 shrink-0" /> Calculate Load
                  </ShineButton>
                </Link>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="relative"
          >
            <div className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(240,176,48,0.22),transparent_65%)] blur-2xl" />
            <GlassCard className="relative overflow-hidden p-3 sm:p-4" glow="gold">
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
          <SectionHeader eyebrow="Catalog" title="Browse Items" subtitle="Pick a category and browse matching products." />
          <div className="mb-6">
            <CategoryDropdown categories={categories} value={browseFilter} onChange={setBrowseFilter} />
          </div>
          <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-3 sm:-mx-5 sm:px-5">
            {browseProducts.map((p) => (
              <ProductRowCard key={p.id} product={p} />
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
                  <div className="mb-3 flex min-w-0 items-center justify-between gap-1">
                    <span
                      className="max-w-full truncate rounded-full px-2 py-1 text-[9px] font-bold sm:px-2.5 sm:text-[10px]"
                      style={{ background: `${c.accent}22`, color: c.accent, border: `1px solid ${c.accent}55` }}
                    >
                      {c.badge}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-white/40 transition-transform group-hover:translate-x-1 group-hover:text-[#f8c030]" />
                  </div>
                  <div className="relative mx-auto my-2 h-20 w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#1c2318] to-[#0b0f09] sm:h-24">
                    <img src={c.image} alt={c.name} loading="lazy" decoding="async" fetchPriority="low" className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-110" />
                    <span className="absolute bottom-1 right-2 text-xl opacity-70">{CAT_ICON[c.slug] ?? c.icon}</span>
                  </div>
                  <h3 className="mt-2 break-words font-display text-sm font-extrabold text-white sm:text-base">{c.name}</h3>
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
            eyebrow="Smart Sizing"
            title="Quick Load Calculator"
            subtitle="Pick a few appliances and get a simple system recommendation."
          />
          <SolarCalculator compact />
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-5">
        <Reveal>
          <SectionHeader
            eyebrow="Here To Help"
            title="See Our Work, Get an Estimate, Ask an Expert"
            subtitle="Real installations, a quick personal quote, and answers from our team on WhatsApp."
          />
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { to: '/installations', icon: Images, label: 'See Solar in Action', desc: 'Browse real installations and case studies.', glow: 'gold' as const },
              { to: '/estimate', icon: ClipboardList, label: 'Get My Estimate', desc: 'Tell us your monthly spend for a quick quote.', glow: 'green' as const },
              { to: '/faq', icon: HelpCircle, label: 'Ask an Expert', desc: 'Read answers or send your question directly.', glow: 'gold' as const },
            ].map((item) => {
              const Icon = item.icon
              return (
                <Link key={item.to} to={item.to}>
                  <GlassCard className="group h-full p-5 transition-transform hover:-translate-y-1" glow={item.glow}>
                    <div className="flex items-center justify-between">
                      <span className="glass flex h-11 w-11 items-center justify-center rounded-2xl text-[#f8c030]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <ArrowRight className="h-4 w-4 text-white/40 transition-transform group-hover:translate-x-1 group-hover:text-[#f8c030]" />
                    </div>
                    <h3 className="mt-4 font-display text-base font-extrabold text-white">{item.label}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-white/55">{item.desc}</p>
                  </GlassCard>
                </Link>
              )
            })}
          </div>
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
