import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BatteryCharging,
  Calculator,
  CheckCircle2,
  Cpu,
  Info,
  Lightbulb,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sun,
  Zap,
} from 'lucide-react'
import {
  calculateSolar,
  DEFAULT_APPLIANCES,
  DEFAULT_INPUTS,
  type BatteryTech,
  type CalculatorInputs,
  type CustomAppliance,
  type SystemVoltage,
} from '../lib/calculator'
import { formatNaira, openWhatsApp } from '../lib/config'
import { useCart } from '../lib/CartContext'
import { useStore } from '../lib/store'
import { Link, useRoute } from '../lib/router'
import { GlassCard, Pill, ShineButton } from './ui'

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
  const [mode, setMode] = useState<'appliances' | 'watts'>('appliances')
  const [inputs, setInputs] = useState<CalculatorInputs>(() => loadInputs(calcState))
  const [directWatts, setDirectWatts] = useState(500)
  const [customName, setCustomName] = useState('')
  const [customWatts, setCustomWatts] = useState('')
  const [customs, setCustoms] = useState<CustomAppliance[]>(() => loadInputs(calcState).customAppliances ?? [])
  const [showResults, setShowResults] = useState(true)

  const update = (patch: Partial<CalculatorInputs>) => {
    setInputs((prev) => {
      const next = { ...prev, ...patch }
      setCalcState(JSON.stringify(next))
      return next
    })
  }

  const saveCustoms = (next: CustomAppliance[]) => {
    setCustoms(next)
    update({ customAppliances: next })
  }

  const setAppliance = (id: string, patch: { qty?: number; hours?: number }) => {
    update({
      appliances: inputs.appliances.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    })
  }

  const applyBackup = (hours: 6 | 12 | 24) => {
    update({
      backupHours: hours,
      appliances: inputs.appliances.map((a) => ({ ...a, hours })),
    })
    saveCustoms(customs.map((c) => ({ ...c, hours })))
  }

  const result = useMemo(() => calculateSolar(inputs, productMap), [inputs, productMap])

  const directResult = useMemo(() => {
    const dailyKwh = (directWatts * inputs.backupHours) / 1000
    const arrayWatts = Math.ceil((dailyKwh * 1000) / (inputs.peakSunHours * 0.95 * 0.85))
    const nominalWh = Math.ceil(((dailyKwh * 1000 * inputs.autonomyDays) / 0.9) / (inputs.batteryTech === 'lithium' ? 0.9 : 0.5))
    return { dailyKwh, arrayWatts, nominalWh, inverterVa: Math.ceil((directWatts * 1.3) / 500) * 500 }
  }, [directWatts, inputs.backupHours, inputs.peakSunHours, inputs.autonomyDays, inputs.batteryTech])

  const addCustom = (e: FormEvent) => {
    e.preventDefault()
    const watts = Number(customWatts)
    if (!customName.trim() || !watts || watts <= 0) return
    saveCustoms([
      ...customs,
      { id: `custom-${Date.now()}`, name: customName.trim(), watts, hours: inputs.backupHours, qty: 1 },
    ])
    setCustomName('')
    setCustomWatts('')
  }

  const orderBundle = () => {
    result.checklist.forEach((item) => {
      if (item.productId) addToCart(item.productId, item.quantity)
    })
    navigate('/cart')
  }

  return (
    <section id="calculator" className={compact ? '' : 'py-6'}>
      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <GlassCard className="p-5 sm:p-7" glow="gold">
          <div className="flex flex-wrap items-center gap-2">
            <Pill active={mode === 'appliances'} onClick={() => setMode('appliances')}>
              1. Calculate by Appliances
            </Pill>
            <Pill active={mode === 'watts'} onClick={() => setMode('watts')}>
              2. Enter Total Watts Directly
            </Pill>
          </div>

          <AnimatePresence mode="wait">
            {mode === 'appliances' ? (
              <motion.div
                key="appliances"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="mt-6"
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-white">Your Appliances</h3>
                  <button
                    onClick={() => {
                      const reset = {
                        ...DEFAULT_INPUTS,
                        backupHours: inputs.backupHours,
                        autonomyDays: inputs.autonomyDays,
                        batteryTech: inputs.batteryTech,
                        voltage: inputs.voltage,
                        peakSunHours: inputs.peakSunHours,
                      }
                      setInputs(reset)
                      setCustoms([])
                      setCalcState(JSON.stringify(reset))
                    }}
                    className="text-xs font-semibold text-[#f8c030] hover:underline"
                  >
                    Reset
                  </button>
                </div>

                <div className="max-h-[430px] space-y-2.5 overflow-y-auto pr-1">
                  {DEFAULT_APPLIANCES.map((def) => {
                    const state = inputs.appliances.find((a) => a.id === def.id)
                    const qty = state?.qty ?? 0
                    const hours = state?.hours ?? def.hours
                    return (
                      <div
                        key={def.id}
                        className={`glass flex flex-wrap items-center gap-3 rounded-2xl px-3.5 py-3 transition-colors ${
                          qty > 0 ? 'border-[#f0b030]/30' : 'opacity-60'
                        }`}
                      >
                        <div className="min-w-[140px] flex-1">
                          <div className="text-sm font-semibold text-white">{def.name}</div>
                          <div className="text-[11px] text-white/45">
                            {def.watts}W each · {def.group}
                            {def.inductive && <span className="ml-1 text-[#f8c030]">· High surge</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setAppliance(def.id, { qty: Math.max(0, qty - 1) })}
                            className="glass flex h-7 w-7 items-center justify-center rounded-full text-white hover:border-[#f0b030]/50"
                            aria-label={`Decrease ${def.name}`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm font-bold text-[#f8c030]">{qty}</span>
                          <button
                            onClick={() => setAppliance(def.id, { qty: Math.min(20, qty + 1) })}
                            className="glass flex h-7 w-7 items-center justify-center rounded-full text-white hover:border-[#f0b030]/50"
                            aria-label={`Increase ${def.name}`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] text-white/45">hrs/day</span>
                          <input
                            type="number"
                            min={0}
                            max={24}
                            step={0.5}
                            value={hours}
                            onChange={(e) => setAppliance(def.id, { hours: Math.min(24, Number(e.target.value) || 0) })}
                            className="glass w-14 rounded-xl px-2 py-1 text-center text-xs font-semibold text-white focus:border-[#f0b030]/60 focus:outline-none"
                          />
                        </div>
                      </div>
                    )
                  })}

                  {customs.map((c) => (
                    <div key={c.id} className="glass flex flex-wrap items-center gap-3 rounded-2xl px-3.5 py-3 border-[#8098d0]/30">
                      <div className="min-w-[140px] flex-1">
                        <div className="text-sm font-semibold text-white">{c.name}</div>
                        <div className="text-[11px] text-white/45">Custom · {c.watts}W each</div>
                      </div>
                      <span className="text-xs font-bold text-[#f8c030]">×{c.qty}</span>
                      <input
                        type="number"
                        min={0}
                        max={24}
                        step={0.5}
                        value={c.hours}
                        onChange={(e) =>
                          saveCustoms(customs.map((x) => (x.id === c.id ? { ...x, hours: Number(e.target.value) || 0 } : x)))
                        }
                        className="glass w-14 rounded-xl px-2 py-1 text-center text-xs text-white focus:outline-none"
                      />
                      <button
                        onClick={() => saveCustoms(customs.filter((x) => x.id !== c.id))}
                        className="text-xs text-red-300 hover:text-white"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                <form onSubmit={addCustom} className="mt-4 flex flex-wrap gap-2">
                  <input
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Add custom appliance name"
                    className="glass min-w-[150px] flex-1 rounded-full px-4 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none"
                  />
                  <input
                    type="number"
                    value={customWatts}
                    onChange={(e) => setCustomWatts(e.target.value)}
                    placeholder="Watts"
                    className="glass w-24 rounded-full px-4 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none"
                  />
                  <ShineButton type="submit" variant="glass" className="!px-4 !py-2 text-xs">
                    <Plus className="h-3.5 w-3.5" /> Add
                  </ShineButton>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="watts"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="mt-8 space-y-5"
              >
                <label className="block">
                  <span className="text-sm font-semibold text-white">Enter your total load (Watts)</span>
                  <input
                    type="number"
                    min={50}
                    max={30000}
                    value={directWatts}
                    onChange={(e) => setDirectWatts(Math.max(0, Number(e.target.value) || 0))}
                    className="glass mt-2 w-full rounded-2xl px-5 py-4 font-display text-3xl font-extrabold text-[#f8c030] focus:border-[#f0b030]/60 focus:outline-none"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="glass rounded-2xl p-4">
                    <div className="text-xs text-white/50">Daily energy</div>
                    <div className="mt-1 font-display text-xl font-bold text-white">{directResult.dailyKwh.toFixed(1)} kWh</div>
                  </div>
                  <div className="glass rounded-2xl p-4">
                    <div className="text-xs text-white/50">Recommended inverter</div>
                    <div className="mt-1 font-display text-xl font-bold text-[#f8c030]">{(directResult.inverterVa / 1000).toFixed(1)}kVA</div>
                  </div>
                  <div className="glass rounded-2xl p-4">
                    <div className="text-xs text-white/50">Battery storage</div>
                    <div className="mt-1 font-display text-xl font-bold text-white">{(directResult.nominalWh / 1000).toFixed(1)} kWh</div>
                  </div>
                  <div className="glass rounded-2xl p-4">
                    <div className="text-xs text-white/50">Solar array</div>
                    <div className="mt-1 font-display text-xl font-bold text-white">{directResult.arrayWatts.toLocaleString()}W</div>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-white/55">
                  Want more accurate results that account for fridge/pump starting surge and how many hours each
                  appliance runs? Switch to <strong className="text-[#f8c030]">Calculate by Appliances</strong>.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-6 space-y-5 border-t border-white/10 pt-6">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-white/80">Desired Daily Backup</span>
                <span className="text-[#f8c030]">{inputs.backupHours} Hours / Day</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {([6, 12, 24] as const).map((h) => (
                  <Pill key={h} active={inputs.backupHours === h} onClick={() => applyBackup(h)}>
                    {h === 6 ? '6h Daytime' : h === 12 ? '12h Evening' : '24h Off-grid'}
                  </Pill>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-white/75">Battery Technology</span>
                <select
                  value={inputs.batteryTech}
                  onChange={(e) => update({ batteryTech: e.target.value as BatteryTech })}
                  className="glass w-full rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="lithium" className="bg-[#11150e]">LiFePO4 Lithium (90% DoD)</option>
                  <option value="tubular" className="bg-[#11150e]">Tubular Lead-Acid (50% DoD)</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-white/75">System Voltage</span>
                <select
                  value={inputs.voltage}
                  onChange={(e) => update({ voltage: Number(e.target.value) as SystemVoltage })}
                  className="glass w-full rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                >
                  <option value={12} className="bg-[#11150e]">12V (Small 1kVA)</option>
                  <option value={24} className="bg-[#11150e]">24V (3.5–5kVA)</option>
                  <option value={48} className="bg-[#11150e]">48V (5kVA+ / Large)</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-white/75">Days of Autonomy (No Sun/Grid)</span>
                <select
                  value={inputs.autonomyDays}
                  onChange={(e) => update({ autonomyDays: Number(e.target.value) as 1 | 2 })}
                  className="glass w-full rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                >
                  <option value={1} className="bg-[#11150e]">1 Day</option>
                  <option value={2} className="bg-[#11150e]">2 Days (Cloudy-day cover)</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 flex justify-between text-xs font-semibold text-white/75">
                  <span>Peak Sun Hours / Day</span>
                  <span className="text-[#f8c030]">{inputs.peakSunHours}h</span>
                </span>
                <input
                  type="range"
                  min={3.5}
                  max={6.5}
                  step={0.5}
                  value={inputs.peakSunHours}
                  onChange={(e) => update({ peakSunHours: Number(e.target.value) })}
                  className="mt-2 w-full"
                />
              </label>
            </div>
          </div>
        </GlassCard>

        <div className="space-y-4">
          <GlassCard className="p-5 sm:p-7" glow="green">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#5ee68d]">
                  Your Recommended Setup
                </span>
                <h3 className="mt-1 font-display text-xl font-extrabold text-white sm:text-2xl">
                  {result.recommendedPackageName}
                </h3>
              </div>
              <Calculator className="h-7 w-7 text-[#f8c030]" />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <Metric icon={<Zap className="h-4 w-4" />} label="Total Load" value={`${result.totalWatts.toLocaleString()}W`} sub={`${Math.round(result.surgeWatts).toLocaleString()}W surge`} />
              <Metric icon={<Sun className="h-4 w-4" />} label="Daily Energy" value={`${result.dailyKwh.toFixed(1)} kWh`} sub={`${inputs.backupHours}h/day`} />
              <Metric icon={<BatteryCharging className="h-4 w-4" />} label="Inverter" value={`${(result.inverterVa / 1000).toFixed(1)}kVA`} sub={`${result.inverterWatts.toLocaleString()}W pure sine`} />
              <Metric icon={<BatteryCharging className="h-4 w-4" />} label="Battery Bank" value={`${(result.nominalWh / 1000).toFixed(1)}kWh`} sub={`${result.batteryAh.toLocaleString()}Ah @ ${inputs.voltage}V`} />
              <Metric icon={<Sun className="h-4 w-4" />} label="Solar Panels" value={`${result.arrayWatts.toLocaleString()}W`} sub={`${Math.ceil(result.arrayWatts / 550)} × 550W`} />
              <Metric icon={<Cpu className="h-4 w-4" />} label="Controller" value={`${result.controllerAmps}A`} sub="MPPT" />
            </div>

            <div className="mt-6 rounded-2xl border border-[#f0b030]/25 bg-[#f0b030]/10 p-4">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <div className="text-xs text-white/65">Estimated Complete Bundle</div>
                  <div className="font-display text-2xl font-extrabold text-[#f8c030] sm:text-3xl">
                    {formatNaira(result.totalPrice)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-white/50">
                    Equipment, delivery & installation estimate · confirmed on WhatsApp
                  </div>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <ShineButton
                  variant="whatsapp"
                  className="w-full sm:w-auto sm:flex-1"
                  onClick={() => openWhatsApp(result.summaryText)}
                >
                  <MessageCircle className="h-4 w-4" /> Send Setup to WhatsApp
                </ShineButton>
                <ShineButton variant="gold" onClick={orderBundle} className="w-full sm:w-auto">
                  <ShoppingBag className="h-4 w-4" /> Add Bundle to Cart
                </ShineButton>
              </div>
            </div>

            <button
              onClick={() => setShowResults((v) => !v)}
              className="mt-4 flex w-full items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-left text-xs font-semibold text-white/80 hover:border-[#f0b030]/40 sm:rounded-full"
            >
              <span>Complete Equipment Set for Your {result.totalWatts}W Load</span>
              <span className="shrink-0 text-[#f8c030]">{showResults ? 'Hide' : 'View'}</span>
            </button>

            <AnimatePresence>
              {showResults && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 space-y-2">
                    {result.checklist.map((item, idx) => (
                      <div key={item.label} className="glass flex items-start gap-3 rounded-2xl p-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f0b030]/20 text-[11px] font-bold text-[#f8c030]">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-white">{item.quantity} × {item.label}</div>
                          <div className="text-[11px] text-white/50">{item.detail}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold text-[#f8c030]">
                            {formatNaira(item.price * item.quantity)}
                          </div>
                          {item.productId && (
                            <button
                              onClick={() => addToCart(item.productId!, item.quantity)}
                              className="mt-1 text-[10px] font-semibold text-[#5ee68d] hover:underline"
                            >
                              + Add
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </GlassCard>

          <GlassCard className="p-5" glow="blue">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <Lightbulb className="h-4 w-4 text-[#f8c030]" /> Learn Before You Buy
            </div>
            <div className="space-y-2.5">
              {result.insights.map((insight) => (
                <div
                  key={insight.title}
                  className={`rounded-2xl border p-3 ${
                    insight.tone === 'warn'
                      ? 'border-[#f0b030]/35 bg-[#f0b030]/10'
                      : insight.tone === 'tip'
                        ? 'border-[#12b84a]/30 bg-[#12b84a]/10'
                        : 'border-white/10 bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    {insight.tone === 'warn' ? <Info className="h-3.5 w-3.5 text-[#f8c030]" /> : <CheckCircle2 className="h-3.5 w-3.5 text-[#5ee68d]" />}
                    {insight.title}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-white/65">{insight.body}</p>
                </div>
              ))}
            </div>
            {!compact && (
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/categories/complete-kits" className="text-xs font-semibold text-[#f8c030] hover:underline">
                  Browse complete kits →
                </Link>
                <span className="text-white/25">|</span>
                <Link to="/contact" className="text-xs font-semibold text-[#5ee68d] hover:underline">
                  Ask an engineer on WhatsApp →
                </Link>
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </section>
  )
}

function Metric({
  icon,
  label,
  value,
  sub,
}: {
  icon: ReactNode
  label: string
  value: string
  sub: string
}) {
  return (
    <div className="glass rounded-2xl p-3">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-white/50">
        <span className="text-[#f8c030]">{icon}</span> {label}
      </div>
      <div className="mt-1 font-display text-lg font-extrabold text-white">{value}</div>
      <div className="text-[10px] text-white/45">{sub}</div>
    </div>
  )
}
