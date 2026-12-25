import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Image as ImageIcon, MapPin, PlayCircle, Wrench } from 'lucide-react'
import { useStore } from '../lib/store'
import { GlassCard, SectionHeader } from '../components/ui'

export function InstallationsPage() {
  const { data } = useStore()
  const items = data.installations ?? []
  const [active, setActive] = useState(items[0]?.id ?? '')
  const selected = useMemo(() => items.find((i) => i.id === active) ?? items[0], [items, active])

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 pb-safe sm:px-5">
      <SectionHeader
        eyebrow="Our Work"
        title="Solar Installations & Case Studies"
        subtitle="Real installation examples with simple details on what was installed and the result."
      />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <GlassCard className="overflow-hidden p-3 sm:p-4" glow="gold">
          {selected ? (
            <>
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#11160f]">
                {selected.mediaType === 'video' ? (
                  <video src={selected.mediaUrl} controls playsInline preload="metadata" className="h-full w-full object-cover" />
                ) : (
                  <img src={selected.mediaUrl} alt={selected.title} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                )}
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#f0b030]/40 bg-black/60 px-3 py-1 text-[10px] font-bold text-[#f8c030] backdrop-blur">
                  {selected.mediaType === 'video' ? <PlayCircle className="h-3.5 w-3.5" /> : <ImageIcon className="h-3.5 w-3.5" />}
                  {selected.mediaType === 'video' ? 'Installation Video' : 'Installation Photo'}
                </span>
              </div>
              <div className="p-2 pt-4 sm:p-2 sm:pt-5">
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/55">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-[#f8c030]" />{selected.location}</span>
                  <span>•</span>
                  <span>{new Date(selected.date).toLocaleDateString()}</span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-white">{selected.title}</h2>
                <p className="mt-2 text-sm text-[#f8c030] font-semibold">{selected.systemSize}</p>
                <p className="mt-3 text-sm leading-relaxed text-white/70">{selected.summary}</p>
                <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/70"><Wrench className="h-4 w-4 text-[#5ee68d]" /> Case Study</div>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">{selected.details}</p>
                </div>
              </div>
            </>
          ) : (
            <div className="p-10 text-center text-sm text-white/60">No installations added yet.</div>
          )}
        </GlassCard>

        <div className="space-y-3">
          {items.map((item, idx) => (
            <motion.button
              key={item.id}
              whileHover={{ y: -2 }}
              onClick={() => setActive(item.id)}
              className={`glass flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors ${active === item.id ? 'border-[#f0b030]/60 shadow-[0_0_20px_rgba(240,176,48,0.15)]' : ''}`}
            >
              <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#141a12]">
                {item.mediaType === 'video' ? (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1f2619] to-[#10140d] text-[#f8c030]"><PlayCircle className="h-7 w-7" /></div>
                ) : (
                  <img src={item.mediaUrl} alt={item.title} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#f8c030]/80">Project {idx + 1}</div>
                <div className="truncate font-display text-sm font-bold text-white">{item.title}</div>
                <div className="mt-0.5 truncate text-[11px] text-white/50">{item.location} • {item.systemSize}</div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  )
}
