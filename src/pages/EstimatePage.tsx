import { useMemo, useState, type FormEvent } from 'react'
import { ClipboardList, MessageCircle, Sparkles } from 'lucide-react'
import { formatNaira, openWhatsApp } from '../lib/config'
import { useStore } from '../lib/store'
import { GlassCard, SectionHeader, ShineButton } from '../components/ui'

export function EstimatePage() {
  const { data } = useStore()
  const s = data.settings
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [location, setLocation] = useState('')
  const [property, setProperty] = useState('Home')
  const [bill, setBill] = useState(80000)
  const [backup, setBackup] = useState('8-12 hours')
  const [appliances, setAppliances] = useState('Lights, fans, TV, fridge')
  const [notes, setNotes] = useState('')

  const rec = useMemo(() => {
    const panelsKw = Math.max(1, bill / 75000)
    const monthlySavings = Math.round(bill * 0.6)
    const inverterKva = Math.max(1.5, Math.ceil(panelsKw * 1.2 * 2) / 2)
    const batteryKwh = Math.max(2.5, panelsKw * 4)
    const low = inverterKva * 220000
    const high = inverterKva * 360000 + batteryKwh * 40000
    return { monthlySavings, inverterKva, panelsKw, batteryKwh, low, high }
  }, [bill])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const msg = [
      `Hello ${s.shortName}, I'd like a solar estimate.`,
      '',
      `Name: ${name || 'Not provided'}`,
      `Phone: ${phone || 'Not provided'}`,
      `Location: ${location || 'Not provided'}`,
      `Property: ${property}`,
      `Monthly power bill: ${formatNaira(bill)}`,
      `Estimated monthly savings: ${formatNaira(rec.monthlySavings)}`,
      `Backup needed: ${backup}`,
      `Appliances to power: ${appliances}`,
      notes ? `Notes: ${notes}` : '',
      '',
      'Quick estimate (from website):',
      `- Suggested inverter: ${rec.inverterKva.toFixed(1)} kVA`,
      `- Suggested solar array: ${rec.panelsKw.toFixed(1)} kW`,
      `- Suggested battery: ${rec.batteryKwh.toFixed(1)} kWh`,
      `- Estimated budget range: ${formatNaira(rec.low)} - ${formatNaira(rec.high)}`,
      '',
      'Please confirm the right setup and final quote.'
    ].filter(Boolean).join('\n')
    openWhatsApp(msg)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 pb-safe sm:px-5">
      <SectionHeader
        eyebrow="Personal Estimate"
        title="Get My Estimate"
        subtitle="Share your needs and get a quick budget range, then continue on WhatsApp for a confirmed quote."
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <GlassCard className="p-5 sm:p-7" glow="gold">
          <form onSubmit={submit} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none" />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location (e.g. Lekki, Lagos)" className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none" />
              <select value={property} onChange={(e) => setProperty(e.target.value)} className="glass w-full rounded-2xl px-4 py-3 text-sm text-white focus:border-[#f0b030]/50 focus:outline-none">
                {['Home','Shop/Business','Office','School/Church','Other'].map((o) => <option key={o} value={o} className="bg-[#11150e]">{o}</option>)}
              </select>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-white/70">Monthly electricity / fuel spend</span>
              <input type="range" min={20000} max={500000} step={5000} value={bill} onChange={(e) => setBill(Number(e.target.value))} className="w-full" />
              <div className="mt-1 text-sm font-bold text-[#f8c030]">{formatNaira(bill)}</div>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <select value={backup} onChange={(e) => setBackup(e.target.value)} className="glass w-full rounded-2xl px-4 py-3 text-sm text-white focus:border-[#f0b030]/50 focus:outline-none">
                {['4-6 hours','8-12 hours','18-24 hours'].map((o) => <option key={o} value={o} className="bg-[#11150e]">Backup: {o}</option>)}
              </select>
              <input value={appliances} onChange={(e) => setAppliances(e.target.value)} placeholder="Appliances to power" className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none" />
            </div>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} placeholder="Extra note (optional)" className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none" />
            <ShineButton type="submit" variant="gold" className="w-full !py-3.5">
              <MessageCircle className="h-4 w-4" /> Get My Estimate on WhatsApp
            </ShineButton>
          </form>
        </GlassCard>

        <GlassCard className="p-5 sm:p-7" glow="green">
          <div className="flex items-center gap-2 text-sm font-bold text-white"><Sparkles className="h-4 w-4 text-[#f8c030]" /> Quick Estimate</div>
          <p className="mt-2 text-xs text-white/55">This is a rough guide based on your monthly spend. Final sizing is confirmed by our team.</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="glass min-w-0 rounded-2xl p-3 sm:p-4"><div className="text-[10px] uppercase tracking-wider text-white/45">Inverter</div><div className="mt-1 break-words font-display text-base font-extrabold text-white sm:text-xl">{rec.inverterKva.toFixed(1)} kVA</div></div>
            <div className="glass min-w-0 rounded-2xl p-3 sm:p-4"><div className="text-[10px] uppercase tracking-wider text-white/45">Solar Panels</div><div className="mt-1 break-words font-display text-base font-extrabold text-white sm:text-xl">{rec.panelsKw.toFixed(1)} kW</div></div>
            <div className="glass min-w-0 rounded-2xl p-3 sm:p-4"><div className="text-[10px] uppercase tracking-wider text-white/45">Battery</div><div className="mt-1 break-words font-display text-base font-extrabold text-white sm:text-xl">{rec.batteryKwh.toFixed(1)} kWh</div></div>
            <div className="glass min-w-0 rounded-2xl p-3 sm:p-4"><div className="text-[10px] uppercase tracking-wider text-white/45">Monthly Savings</div><div className="mt-1 break-words font-display text-base font-extrabold text-[#5ee68d] sm:text-xl">{formatNaira(rec.monthlySavings)}</div></div>
          </div>
          <div className="mt-5 rounded-2xl border border-[#f0b030]/25 bg-[#f0b030]/10 p-4">
            <div className="text-xs text-white/60">Estimated budget range</div>
            <div className="mt-1 break-words font-display text-lg font-extrabold text-[#f8c030] sm:text-2xl">{formatNaira(rec.low)} - {formatNaira(rec.high)}</div>
            <div className="mt-1 text-[11px] text-white/45">Includes equipment estimate. Installation/site needs may affect final price.</div>
          </div>
          <div className="mt-5 flex items-start gap-2 text-xs text-white/60"><ClipboardList className="mt-0.5 h-4 w-4 shrink-0 text-[#5ee68d]" /><span>For the most accurate quote, tell us your exact appliances and how many hours you need backup.</span></div>
        </GlassCard>
      </div>
    </div>
  )
}
