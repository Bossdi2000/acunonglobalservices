import { useState, type FormEvent } from 'react'
import { Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react'
import { openWhatsApp, waLink } from '../lib/config'
import { useStore } from '../lib/store'
import { GlassCard, SectionHeader, ShineButton } from '../components/ui'

export function ContactPage() {
  const { data } = useStore()
  const s = data.settings
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')

  const onSend = (e: FormEvent) => {
    e.preventDefault()
    openWhatsApp(
      `Hello ${s.name},\n\nName: ${name.trim() || 'Not provided'}\nMessage: ${
        message.trim() || 'I would like to enquire about solar equipment.'
      }`,
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-safe sm:px-5">
      <SectionHeader
        eyebrow="Visit or Chat"
        title="Contact Acunon Global Services"
        subtitle="Find us at Alaba International Market or reach our solar experts instantly on WhatsApp."
      />
      <div className="grid gap-6 md:grid-cols-2">
        <GlassCard className="p-6 sm:p-8" glow="gold">
          <h2 className="font-display text-xl font-bold text-white">Our Store</h2>
          <div className="mt-5 space-y-4 text-sm text-white/75">
            <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 hover:text-[#f8c030]">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#f8c030]" />
              <span>{s.address}</span>
            </a>
            <a href={`tel:${s.phone}`} className="flex items-center gap-3 hover:text-[#f8c030]">
              <Phone className="h-5 w-5 shrink-0 text-[#f8c030]" /> {s.phone}
            </a>
            <a href={`mailto:${s.email}`} className="flex items-center gap-3 hover:text-[#f8c030]">
              <Mail className="h-5 w-5 shrink-0 text-[#f8c030]" /> {s.email}
            </a>
            <a
              href={waLink(`Hi ${s.name}, I need help choosing solar equipment.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 font-semibold text-[#5ee68d] hover:text-white"
            >
              <MessageCircle className="h-5 w-5 shrink-0" /> WhatsApp: {s.phone}
            </a>
          </div>
          <div className="mt-6">
            <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer">
              <ShineButton variant="gold" className="w-full">
                <MapPin className="h-4 w-4" /> Open in Google Maps
              </ShineButton>
            </a>
          </div>
        </GlassCard>

        <GlassCard className="p-6 sm:p-8" glow="green">
          <h2 className="font-display text-xl font-bold text-white">Send a WhatsApp Message</h2>
          <p className="mt-1 text-sm text-white/55">
            Tell us what you want to power and we'll recommend the right setup.
          </p>
          <form onSubmit={onSend} className="mt-5 space-y-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none"
            />
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              placeholder="e.g. I need to power 2 fans, 3 bulbs, a TV and a fridge for 12 hours daily..."
              className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none"
            />
            <ShineButton type="submit" variant="whatsapp" className="w-full !py-3.5">
              <Send className="h-4 w-4" /> Continue on WhatsApp
            </ShineButton>
          </form>
        </GlassCard>
      </div>
    </div>
  )
}
