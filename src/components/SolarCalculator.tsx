import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { BatteryCharging, Calculator, MessageCircle, Minus, Plus, ShoppingBag, Sun, Zap } from 'lucide-react'
import { calculateSolar, DEFAULT_APPLIANCES, DEFAULT_INPUTS, type CalculatorInputs } from '../lib/calculator'
import { formatNaira, openWhatsApp } from '../lib/config'
import { useCart } from '../lib/CartContext'
import { useStore } from '../lib/store'
import { useRoute } from '../lib/router'
import { GlassCard, Pill, ShineButton } from './ui'

const QUICK_IDS = ['led-bulb', 'fan', 'tv', 'fridge', 'laptop', 'router']

function loadInputs(calcState: string | null): CalculatorInputs {
  if (calcState) {
    try {
      const parsed = JSON.parse(calcState) as CalculatorInputs
      if (Array.isArray(parsed.appliances) && parsed.appliances.length) return parsed
    } catch {
      return DEFAULT_INPUTS
    }
  }
  return DEFAULT_INPUTS
}

export function SolarCalculator({ compact = false }: { compact?: boolean }) {
  const { calcState, setCalcState, addToCart } = useCart()
  const { productMap } = useStore()
  const { navigate } = useRoute()
  const [inputs, setInputs] = useState<CalculatorInputs>(() => loadInputs(calcState))

  const update = (patch: Partial<CalculatorInputs>) => {
    setInputs((prev) => {
      const next = { ...prev, ...patch }
      setCalcState(JSON.stringify(next))
      return next
    })
  }

  const setQty = (id: string, qty: number) => {
    update({ appliances: inputs.appliances.map((a) => (a.id === id ? { ...a, qty: Math.max(0, Math.min(20, qty)) } : a)) })
  }

  const applyBackup = (hours: 6 | 12 | 24) => {
    update({
      backupHours: hours,
      autonomyDays: hours === 24 ? 2 : 1,
      voltage: hours === 6 ? 12 : hours === 12 ? 24 : 48,
      appliances: inputs.appliances.map((a) => ({ ...a, hours })),
    })
  }

  const result = useMemo(() => calculateSolar(inputs, productMap), [inputs, productMap])
  const quickAppliances = DEFAULT_APPLIANCES.filter((a) => QUICK_IDS.includes(a.id))

  const orderBundle = () => {
    result.checklist.forEach((item) => {
      if (item.productId) addToCart(item.productId, item.quantity)
    })
    navigate('/cart')
  }

  return (
    <section id="calculator" className={compact ? '' : 'py-6'}>
      <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <GlassCard className="p-5 sm:p-7" glow="gold">
          <div className="mb-4 flex items-center gap-2">
            <Calculator className="h-5 w-5 text-[#f8c030]" />
            <h3 className="font-display text-lg font-bold text-white">What do you want to power?</h3>
          </div>
          <p className="text-xs text-white/55">Tap + to add appliances. We’ll estimate the right solar setup.</p>

          <div className="mt-5 space-y-2.5">
            {quickAppliances.map((def) => {
              const state = inputs.appliances.find((a) => a.id === def.id)
              const qty = state?.qty ?? 0
              return (
                <div key={def.id} className={`glass flex items-center gap-3 rounded-2xl px-3.5 py-3 ${qty > 0 ? 'border-[#f0b030]/35' : ''}`}>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-white">{def.name}</div>
                    <div className="text-[11px] text-white/45">{def.watts}W each</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setQty(def.id, qty - 1)} className="glass flex h-8 w-8 items-center justify-center rounded-full text-white hover:border-[#f0b030]/50" aria-label={`Decrease ${def.name}`}>
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-bold text-[#f8c030]">{qty}</span>
                    <button onClick={() => setQty(def.id, qty + 1)} className="glass flex h-8 w-8 items-center justify-center rounded-full text-white hover:border-[#f0b030]/50" aria-label={`Increase ${def.name}`}>
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-6 border-t border-white/10 pt-5">
            <div className="mb-2 text-xs font-semibold text-white/80">How long do you need backup?</div>
            <div className="grid grid-cols-3 gap-2">
              {([6, 12, 24] as const).map((h) => (
                <Pill key={h} active={inputs.backupHours === h} onClick={() => applyBackup(h)}>
                  {h} hours
                </Pill>
              ))}
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5 sm:p-7" glow="green">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#5ee68d]">Recommended Setup</span>
          <h3 className="mt-2 font-display text-xl font-extrabold text-white">Simple estimate for your load</h3>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Metric icon={<Zap className="h-4 w-4" />} label="Total Load" value={`${result.totalWatts.toLocaleString()}W`} />
            <Metric icon={<BatteryCharging className="h-4 w-4" />} label="Inverter" value={`${(result.inverterVa / 1000).toFixed(1)}kVA`} />
            <Metric icon={<BatteryCharging className="h-4 w-4" />} label="Battery" value={`${(result.nominalWh / 1000).toFixed(1)}kWh`} />
            <Metric icon={<Sun className="h-4 w-4" />} label="Solar Panels" value={`${result.arrayWatts.toLocaleString()}W`} />
          </div>

          <div className="mt-5 rounded-2xl border border-[#f0b030]/25 bg-[#f0b030]/10 p-4">
            <div className="text-xs text-white/65">Estimated bundle price</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-[#f8c030]">{formatNaira(result.totalPrice)}</div>
            <p className="mt-1 text-[11px] text-white/50">Final quote confirmed on WhatsApp.</p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <ShineButton variant="whatsapp" className="w-full sm:flex-1" onClick={() => openWhatsApp(result.summaryText)}>
              <MessageCircle className="h-4 w-4" /> Send to WhatsApp
            </ShineButton>
            <ShineButton variant="gold" className="w-full sm:w-auto" onClick={orderBundle}>
              <ShoppingBag className="h-4 w-4" /> Add to Cart
            </ShineButton>
          </div>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-[11px] leading-relaxed text-white/50">
            Tip: For fridges/freezers we already include startup surge in this estimate.
          </motion.p>
        </GlassCard>
      </div>
    </section>
  )
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="glass rounded-2xl p-3">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-white/50">
        <span className="text-[#f8c030]">{icon}</span> {label}
      </div>
      <div className="mt-1 font-display text-lg font-extrabold text-white">{value}</div>
    </div>
  )
}
