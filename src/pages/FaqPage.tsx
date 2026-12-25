import { useState, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, HelpCircle, MessageCircle } from 'lucide-react'
import { openWhatsApp } from '../lib/config'
import { useStore } from '../lib/store'
import { GlassCard, SectionHeader, ShineButton } from '../components/ui'

const FAQS = [
  { q: 'How do I know the right solar system size?', a: 'Start with the appliances you want to power and how many hours you need backup. Use our calculator for a quick estimate, then chat with us on WhatsApp for a confirmed size.' },
  { q: 'Can solar power my fridge and freezer?', a: 'Yes. Fridges and freezers work well on solar when the inverter and battery are sized correctly for their startup surge and daily usage.' },
  { q: 'How long do lithium batteries last?', a: 'Quality LiFePO4 batteries can last many years (often 6,000+ cycles depending on brand and usage). Proper sizing and settings help them last longer.' },
  { q: 'Do you deliver outside Lagos?', a: 'Yes, we deliver nationwide. Delivery cost and timeline depend on your location and order size.' },
  { q: 'Do you offer installation?', a: 'Yes. We can guide you and also arrange professional installation depending on your location and project needs.' },
  { q: 'What do I need to get a quote?', a: 'Your location, the appliances you want to power, and your preferred backup hours. A photo/video of your space or current setup also helps.' },
]

export function FaqPage() {
  const { data } = useStore()
  const [open, setOpen] = useState<number | null>(0)
  const [question, setQuestion] = useState('')

  const ask = (e: FormEvent) => {
    e.preventDefault()
    openWhatsApp(`Hello ${data.settings.shortName}, I have a question about solar:\n\n${question.trim() || 'I need expert advice on the right solar setup for me.'}`)
    setQuestion('')
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pt-8 pb-safe sm:px-5">
      <SectionHeader
        eyebrow="Ask an Expert"
        title="Questions & Answers"
        subtitle="Quick answers to common solar questions. If you still need help, ask us directly on WhatsApp."
      />
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-3">
          {FAQS.map((item, i) => {
            const isOpen = open === i
            return (
              <GlassCard key={item.q} className="overflow-hidden p-0" glow={isOpen ? 'gold' : 'none'}>
                <button onClick={() => setOpen(isOpen ? null : i)} className="flex w-full items-center gap-3 px-4 py-4 text-left sm:px-5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f0b030]/15 text-[#f8c030]"><HelpCircle className="h-4 w-4" /></span>
                  <span className="min-w-0 flex-1 break-words font-display text-sm font-bold text-white sm:text-base">{item.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-[#f8c030] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <p className="px-5 pb-5 pl-5 text-sm leading-relaxed text-white/65 sm:pl-16">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </GlassCard>
            )
          })}
        </div>

        <GlassCard className="h-fit p-6" glow="green">
          <h3 className="font-display text-xl font-bold text-white">Still have a question?</h3>
          <p className="mt-2 text-sm text-white/60">Send it to our team and we’ll guide you on the right setup.</p>
          <form onSubmit={ask} className="mt-4 space-y-3">
            <textarea value={question} onChange={(e) => setQuestion(e.target.value)} rows={5} placeholder="Type your question here..." className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none" />
            <ShineButton type="submit" variant="whatsapp" className="w-full !py-3.5">
              <MessageCircle className="h-4 w-4" /> Ask on WhatsApp
            </ShineButton>
          </form>
        </GlassCard>
      </div>
    </div>
  )
}
