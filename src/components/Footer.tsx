import { MapPin, MessageCircle, Phone } from 'lucide-react'
import { waLink } from '../lib/config'
import { useStore } from '../lib/store'
import { Link } from '../lib/router'
import { ThemeToggle } from './ThemeToggle'

export function Footer() {
  const { data } = useStore()
  const s = data.settings

  return (
    <footer className="site-footer glass-deep mt-16 rounded-t-[2rem] border-t border-[#f0b030]/25 px-4 pb-32 pt-10 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3.5">
            <img
              src={s.logo}
              alt={s.name}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              className="glass glow-gold h-14 w-14 shrink-0 rounded-full border border-[#f0b030]/40 object-contain p-1.5"
            />
            <div className="min-w-0">
              <div className="font-display text-lg font-extrabold text-gradient-gold sm:text-xl">
                {s.shortName.toUpperCase()}
              </div>
              <p className="mt-0.5 max-w-sm text-xs leading-relaxed text-white/55">
                {s.tagline} · Genuine solar equipment, expert sizing and nationwide delivery.
              </p>
            </div>
          </div>

          <nav className="no-scrollbar flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-white/70">
            <Link to="/shop" className="hover:text-[#f8c030]">Shop</Link>
            <Link to="/calculator" className="hover:text-[#f8c030]">Calculator</Link>
            <Link to="/installations" className="hover:text-[#f8c030]">Installations</Link>
            <Link to="/estimate" className="hover:text-[#f8c030]">Get Estimate</Link>
            <Link to="/faq" className="hover:text-[#f8c030]">Ask Expert</Link>
            <Link to="/track-order" className="hover:text-[#f8c030]">Track Order</Link>
            <Link to="/contact" className="hover:text-[#f8c030]">Contact</Link>
            <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#f8c030]">
              Directions
            </a>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href={`tel:${s.phone}`} className="flex items-center gap-1.5 hover:text-[#f8c030]">
              <Phone className="h-3.5 w-3.5 text-[#f8c030]" /> {s.phone}
            </a>
            <a
              href={waLink(`Hello ${s.name}, I need help with a solar setup.\n\n1. Monthly electricity/fuel spend: \n2. Location: \n3. Appliances to power: \n4. Preferred backup hours: `)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[#5ee68d] hover:opacity-80"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
            <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-[#f8c030]">
              <MapPin className="h-3.5 w-3.5 text-[#f8c030]" /> Alaba International Market, Lagos
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span>© {new Date().getFullYear()} {s.name}</span>
            <Link to="/admin" className="hover:text-[#f8c030]">Admin</Link>
            <ThemeToggle compact />
          </div>
        </div>
      </div>
    </footer>
  )
}
