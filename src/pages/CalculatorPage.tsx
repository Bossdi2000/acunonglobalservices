import { Calculator, ShieldCheck, Sparkles } from 'lucide-react'
import { SolarCalculator } from '../components/SolarCalculator'
import { GlassCard, SectionHeader } from '../components/ui'

export function CalculatorPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 pb-safe sm:px-5">
      <div className="mb-6 flex items-center gap-2 text-xs text-white/50">
        <span>Home</span>
        <span>/</span>
        <span className="text-white/85">Solar Load Calculator</span>
      </div>
      <SectionHeader
        eyebrow="Educate Before You Buy"
        title="Solar Load & Equipment Calculator"
        subtitle="Find the exact inverter, battery bank and solar panel array your home or business needs — with clear explanations of every component."
      />
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {[
          { icon: <Calculator className="h-5 w-5" />, title: '1. Add Your Load', text: 'Pick appliances, quantity and hours per day.' },
          { icon: <ShieldCheck className="h-5 w-5" />, title: '2. Get Exact Sizing', text: 'Inverter kVA, battery kWh/Ah, panel W & MPPT amps.' },
          { icon: <Sparkles className="h-5 w-5" />, title: '3. Order on WhatsApp', text: 'Send the full breakdown for a verified quote.' },
        ].map((s) => (
          <GlassCard key={s.title} className="flex items-start gap-3 p-4" glow="gold">
            <span className="text-[#f8c030]">{s.icon}</span>
            <div>
              <div className="font-display text-sm font-bold text-white">{s.title}</div>
              <div className="mt-0.5 text-xs text-white/55">{s.text}</div>
            </div>
          </GlassCard>
        ))}
      </div>
      <SolarCalculator />
    </div>
  )
}
