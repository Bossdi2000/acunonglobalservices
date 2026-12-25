import { useMemo, useState, type FormEvent } from 'react'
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
  const [mode, setMode] = useState<'appliances' | 'bill'>('appliances')
  const [inputs, setInputs] = useState<CalculatorInputs>(() => loadInputs(calcState))
  const [monthlyBill, setMonthlyBill] = useState(80000)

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

  const billEstimate = useMemo(() => {
    const panelsKw = Math.max(1, monthlyBill / 75000)
    const monthlySavings = Math.round(monthlyBill * 0.6)
    const inverterKva = Math.max(1.5, Math.ceil(panelsKw * 1.2 * 2) / 2)
    const batteryKwh = Math.max(2.5, panelsKw * 4)
    return { panelsKw, monthlySavings, inverterKva, batteryKwh }
  }, [monthlyBill])

  const orderBundle = () => {
    result.checklist.forEach((item) => {
      if (item.productId) addToCart(item.productId, item.quantity)
    })
    navigate('/cart')
  }

  const billMessage = [
    "Hello Acunon Global Services, I used your quick solar estimate.",
    "",
    `Monthly electricity/fuel spend: ${formatNaira(monthlyBill)}`,
    `Estimated system size: ${billEstimate.panelsKw.toFixed(1)} kW`,
    `Estimated monthly savings: ${formatNaira(billEstimate.monthlySavings)}`,
    `Suggested inverter: ${billEstimate.inverterKva.toFixed(1)} kVA`,
    `Suggested battery: ${billEstimate.batteryKwh.toFixed(1)} kWh`,
    "",
    "Please recommend the right setup and full quote."
  ].join('\n')

  const sendBillEstimate = (e: FormEvent) => {
    e.preventDefault()
    openWhatsApp(billMessage)
  }

  const view = mode === 'bill'
    ? { load: `${formatNaira(billEstimate.monthlySavings)}/mo`, inverter: `${billEstimate.inverterKva.toFixed(1)} kVA`, battery: `${billEstimate.batteryKwh.toFixed(1)} kWh`, panels: `${billEstimate.panelsKw.toFixed(1)} kW`, price: null as number | null }
    : { load: `${result.totalWatts.toLocaleString()}W`, inverter: `${(result.inverterVa / 1000).toFixed(1)}kVA`, battery: `${(result.nominalWh / 1000).toFixed(1)}kWh`, panels: `${result.arrayWatts.toLocaleString()}W`, price: result.totalPrice }

  return (
    <section id="calculator" className={compact ? '' : 'py-6'}>
      <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <GlassCard className="p-5 sm:p-7" glow="gold">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Pill active={mode === 'appliances'} onClick={() => setMode('appliances')}>By Appliances</Pill>
            <Pill active={mode === 'bill'} onClick={() => setMode('bill')}>By Monthly Bill</Pill>
          </div>

          {mode === 'appliances' ? (
            <>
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
                    <Pill key={h} active={inputs.backupHours === h} onClick={() => applyBackup(h)}>{h} hours</Pill>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <form onSubmit={sendBillEstimate} className="space-y-5">
              <div>
                <h3 className="font-display text-lg font-bold text-white">Estimate from your monthly spend</h3>
                <p className="mt-1 text-xs text-white/55">Move the slider to your average monthly electricity/fuel cost.</p>
              </div>
              <div className="glass rounded-2xl p-4">
                <div className="flex items-center justify-between text-xs text-white/55"><span>Monthly spend</span><span className="font-bold text-[#f8c030]">{formatNaira(monthlyBill)}</span></div>
                <input type="range" min={20000} max={500000} step={5000} value={monthlyBill} onChange={(e) => setMonthlyBill(Number(e.target.value))} className="mt-4 w-full" />
                <div className="mt-2 flex justify-between text-[10px] text-white/40"><span>{formatNaira(20000)}</span><span>{formatNaira(500000)}</span></div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Metric icon={<Sun className="h-4 w-4" />} label="System Size" value={`${billEstimate.panelsKw.toFixed(1)} kW`} />
                <Metric icon={<Zap className="h-4 w-4" />} label="Monthly Savings" value={formatNaira(billEstimate.monthlySavings)} />
                <Metric icon={<BatteryCharging className="h-4 w-4" />} label="Inverter" value={`${billEstimate.inverterKva.toFixed(1)} kVA`} />
                <Metric icon={<BatteryCharging className="h-4 w-4" />} label="Battery" value={`${billEstimate.batteryKwh.toFixed(1)} kWh`} />
              </div>
              <ShineButton type="submit" variant="whatsapp" className="w-full !px-3 !py-3 text-xs sm:!px-5 sm:!py-3.5 sm:text-sm"><MessageCircle className="h-4 w-4 shrink-0" /> Send This Estimate on WhatsApp</ShineButton>
            </form>
          )}
        </GlassCard>

        <GlassCard className="p-5 sm:p-7" glow="green">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#5ee68d]">Recommended Setup</span>
          <h3 className="mt-2 font-display text-xl font-extrabold text-white">Simple estimate for your needs</h3>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Metric icon={<Zap className="h-4 w-4" />} label={mode === 'bill' ? 'Monthly Savings' : 'Total Load'} value={view.load} />
            <Metric icon={<BatteryCharging className="h-4 w-4" />} label="Inverter" value={view.inverter} />
            <Metric icon={<BatteryCharging className="h-4 w-4" />} label="Battery" value={view.battery} />
            <Metric icon={<Sun className="h-4 w-4" />} label="Solar Panels" value={view.panels} />
          </div>

          {view.price !== null ? (
            <div className="mt-5 rounded-2xl border border-[#f0b030]/25 bg-[#f0b030]/10 p-4">
              <div className="text-xs text-white/65">Estimated bundle price</div>
              <div className="mt-1 font-display text-2xl font-extrabold text-[#f8c030]">{formatNaira(view.price)}</div>
              <p className="mt-1 text-[11px] text-white/50">Rough estimate. Final quote is confirmed on WhatsApp.</p>
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-[#f0b030]/25 bg-[#f0b030]/10 p-4">
              <div className="text-xs font-semibold text-white/80">Want the exact setup and price?</div>
              <p className="mt-1 text-[11px] text-white/55">Send your monthly spend to our team on WhatsApp for a tailored quote.</p>
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <ShineButton variant="whatsapp" className="w-full sm:flex-1" onClick={() => openWhatsApp(mode === 'bill' ? billMessage : result.summaryText)}>
              <MessageCircle className="h-4 w-4" /> Send to WhatsApp
            </ShineButton>
            {mode === 'appliances' && (
              <ShineButton variant="gold" className="w-full sm:w-auto" onClick={orderBundle}>
                <ShoppingBag className="h-4 w-4" /> Add to Cart
              </ShineButton>
            )}
          </div>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-[11px] leading-relaxed text-white/50">
            Tip: Use “By Monthly Bill” for a quick budget estimate, or “By Appliances” for a more accurate load.
          </motion.p>
        </GlassCard>
      </div>
    </section>
  )
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="glass min-w-0 rounded-2xl p-2.5 sm:p-3">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-white/50">
        <span className="shrink-0 text-[#f8c030]">{icon}</span> <span className="truncate">{label}</span>
      </div>
      <div className="mt-1 break-words font-display text-sm font-extrabold text-white sm:text-lg">{value}</div>
    </div>
  )
}
