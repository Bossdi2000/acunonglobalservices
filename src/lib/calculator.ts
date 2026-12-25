import { PRODUCT_MAP } from './data'
import type { Product } from './types'

export interface ApplianceDef {
  id: string
  name: string
  watts: number
  qty: number
  hours: number
  inductive?: boolean
  group: string
  tip?: string
}

export interface ApplianceInput {
  id: string
  qty: number
  hours: number
}

export type BatteryTech = 'lithium' | 'tubular'
export type SystemVoltage = 12 | 24 | 48

export interface CustomAppliance {
  id: string
  name: string
  watts: number
  hours: number
  qty: number
}

export interface CalculatorInputs {
  appliances: ApplianceInput[]
  customAppliances?: CustomAppliance[]
  backupHours: 6 | 12 | 24
  autonomyDays: 1 | 2
  batteryTech: BatteryTech
  voltage: SystemVoltage
  peakSunHours: number
}

export interface ChecklistItem {
  label: string
  detail: string
  quantity: number
  price: number
  productId?: string
}

export interface SizingResult {
  totalWatts: number
  surgeWatts: number
  dailyKwh: number
  usableWh: number
  nominalWh: number
  batteryAh: number
  inverterWatts: number
  inverterVa: number
  arrayWatts: number
  controllerAmps: number
  recommendedPackageName: string
  checklist: ChecklistItem[]
  totalPrice: number
  insights: { title: string; body: string; tone: 'info' | 'warn' | 'tip' }[]
  summaryText: string
}

export const DEFAULT_APPLIANCES: ApplianceDef[] = [
  { id: 'bulbs', name: 'LED Bulbs', watts: 9, qty: 6, hours: 12, group: 'Lighting', tip: 'Each bulb uses ~9W. LED beats incandescent by 8×.' },
  { id: 'fans', name: 'Standing / Ceiling Fan', watts: 45, qty: 3, hours: 12, group: 'Cooling', tip: 'DC solar fans use only 28–45W vs 65W for AC fans.' },
  { id: 'tv', name: 'Smart TV + Decoder', watts: 120, qty: 1, hours: 6, group: 'Entertainment' },
  { id: 'fridge', name: 'Inverter Refrigerator', watts: 180, qty: 1, hours: 24, inductive: true, group: 'Kitchen', tip: 'Fridge compressors need 3× surge capacity when starting.' },
  { id: 'laptop', name: 'Laptop / Router', watts: 65, qty: 1, hours: 6, group: 'Office' },
  { id: 'phones', name: 'Phone Charging', watts: 20, qty: 2, hours: 3, group: 'Office' },
  { id: 'pump', name: 'Water Pump (0.5HP)', watts: 750, qty: 0, hours: 2, inductive: true, group: 'Utility', tip: 'Pumps have very high starting surge — size the inverter generously.' },
  { id: 'ac', name: 'Air Conditioner (1HP)', watts: 1000, qty: 0, hours: 6, inductive: true, group: 'Cooling', tip: '1HP AC needs at least a 3.5kVA–5kVA inverter and large battery bank.' },
  { id: 'blender', name: 'Blender / Microwave', watts: 900, qty: 0, hours: 0.5, inductive: true, group: 'Kitchen' },
  { id: 'cctv', name: 'Solar CCTV / Security', watts: 25, qty: 1, hours: 24, group: 'Security' },
]

export const DEFAULT_INPUTS: CalculatorInputs = {
  appliances: DEFAULT_APPLIANCES.map((a) => ({ id: a.id, qty: a.qty, hours: a.hours })),
  backupHours: 12,
  autonomyDays: 1,
  batteryTech: 'lithium',
  voltage: 24,
  peakSunHours: 5,
}

const INVERTER_SIZES = [1200, 2200, 3000, 3500, 4200, 5000, 8000, 10000, 15000]
const CONTROLLER_SIZES = [30, 60, 100, 150]
const BATTERY_UNITS = [
  { id: 'bat-7-68', wh: 7680, label: '7.68kWh 25.6V LiFePO4' },
  { id: 'bat-15kwh', wh: 15000, label: '15kWh 51.2V LiFePO4' },
]
const PANEL_UNITS = [
  { id: 'panel-550', watts: 550, label: '550W Monocrystalline' },
  { id: 'panel-650-a', watts: 650, label: '650W Monocrystalline' },
  { id: 'panel-300', watts: 300, label: '300W Monocrystalline' },
]

function ceilTo(value: number, options: number[]): number {
  return options.find((o) => o >= value) ?? Math.ceil(value / 1000) * 1000
}

export function calculateSolar(
  inputs: CalculatorInputs,
  catalog: Record<string, Product> = PRODUCT_MAP,
): SizingResult {
  const defs = DEFAULT_APPLIANCES
  let totalWatts = 0
  let surgeWatts = 0
  let dailyWh = 0

  for (const def of defs) {
    const state = inputs.appliances.find((a) => a.id === def.id)
    const qty = Math.max(0, state?.qty ?? 0)
    const hours = Math.max(0, state?.hours ?? def.hours)
    if (!qty || !hours) continue
    const load = def.watts * qty
    totalWatts += load
    surgeWatts += load * (def.inductive ? 3 : 1)
    dailyWh += load * hours
  }

  for (const custom of inputs.customAppliances ?? []) {
    const qty = Math.max(0, custom.qty)
    const hours = Math.max(0, custom.hours)
    const load = Math.max(0, custom.watts) * qty
    totalWatts += load
    surgeWatts += load
    dailyWh += load * hours
  }

  const dailyKwh = dailyWh / 1000
  const inverterEfficiency = 0.9
  const mpptEfficiency = 0.95
  const panelDerate = 0.85
  const dod = inputs.batteryTech === 'lithium' ? 0.9 : 0.5

  const usableWh = Math.ceil((dailyKwh * 1000 * inputs.autonomyDays) / inverterEfficiency)
  const nominalWh = Math.ceil(usableWh / dod)
  const batteryAh = Math.ceil(nominalWh / inputs.voltage)

  const continuousNeed = totalWatts * 1.25
  const surgeNeed = surgeWatts / 2
  const inverterVa = ceilTo(Math.max(continuousNeed, surgeNeed), INVERTER_SIZES)
  const inverterWatts = Math.round(inverterVa * 0.9)

  const arrayWatts = Math.ceil(
    dailyKwh * 1000 / (Math.max(3, inputs.peakSunHours) * mpptEfficiency * panelDerate),
  )
  const controllerAmps = ceilTo((arrayWatts / inputs.voltage) * 1.25, CONTROLLER_SIZES)

  const checklist: ChecklistItem[] = []

  const invProduct =
    inverterVa >= 4200 ? catalog['inv-4-2'] : undefined
  checklist.push({
    label: `${(inverterVa / 1000).toFixed(inverterVa % 1000 === 0 ? 0 : 1)}kVA / ${inverterWatts.toLocaleString()}W ${
      inputs.batteryTech === 'lithium' ? 'Hybrid' : 'Pure Sine'
    } Inverter`,
    detail: invProduct
      ? `${invProduct.name} — inbuilt MPPT`
      : 'Pure sine wave with automatic grid changeover & built-in charger',
    quantity: 1,
    price: invProduct?.price ?? Math.round(inverterVa * 145),
    productId: invProduct?.id,
  })

  if (inputs.batteryTech === 'lithium') {
    const preferred = arrayWatts > 3000 ? BATTERY_UNITS[1] : BATTERY_UNITS[0]
    const unitWh = preferred.id === 'bat-15kwh' ? 15000 : 7680
    let count = Math.ceil(nominalWh / unitWh)
    if (preferred.id === 'bat-7-68' && count > 3) {
      count = Math.ceil(nominalWh / 15000)
      checklist.push({
        label: `${count} × SMS Sunmate 15kWh 51.2V LiFePO4 Battery`,
        detail: '6,000+ cycles, 90% usable depth of discharge, smart BMS',
        quantity: count,
        price: catalog['bat-15kwh'].price,
        productId: 'bat-15kwh',
      })
    } else {
      checklist.push({
        label: `${count} × SMS Sunmate ${preferred.label} Battery`,
        detail: '6,000+ cycles, 90% usable depth of discharge, smart BMS',
        quantity: count,
        price: catalog[preferred.id].price,
        productId: preferred.id,
      })
    }
  } else {
    const unitWh = 220 * 12
    const count = Math.ceil(nominalWh / unitWh)
    checklist.push({
      label: `${count} × 220Ah 12V Deep-Cycle Tubular Battery`,
      detail: 'Only 50% safe discharge — confirm exact brand on WhatsApp',
      quantity: count,
      price: 285000,
    })
  }

  const panelUnit = arrayWatts > 2200 ? PANEL_UNITS[0] : PANEL_UNITS[2]
  const panelCount = Math.ceil(arrayWatts / panelUnit.watts)
  checklist.push({
    label: `${panelCount} × ${panelUnit.label} Solar Panel`,
    detail: `${(panelCount * panelUnit.watts).toLocaleString()}W total array (after 15% real-world derate)`,
    quantity: panelCount,
    price: catalog[panelUnit.id].price,
    productId: panelUnit.id,
  })

  const controllerProduct = controllerAmps >= 60 ? 'mppt-60a' : undefined
  checklist.push({
    label: `${controllerAmps}A MPPT Solar Charge Controller`,
    detail: controllerProduct
      ? '60A MPPT with LCD display (upgrade to 100A for larger arrays)'
      : 'MPPT auto battery regulation with LCD status screen',
    quantity: 1,
    price: controllerProduct ? catalog[controllerProduct].price : Math.round(controllerAmps * 2200),
    productId: controllerProduct,
  })

  checklist.push({
    label: 'DC Cables, MC4 Connectors, Breakers & Roof Mounting',
    detail: '6mm solar cables, DC breaker, battery links, aluminium racking',
    quantity: 1,
    price: 85000,
  })

  checklist.push({
    label: 'Delivery & Certified Installation',
    detail: 'System testing, demonstration and handover',
    quantity: 1,
    price: 60000,
  })

  const totalPrice = checklist.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const packageName =
    inverterVa <= 1200
      ? '1kVA / 12V Starter Solar Package'
      : inverterVa <= 3500
        ? '3.5kVA Home & Office Solar Package'
        : inverterVa <= 5000
          ? '5kVA Whole-Home Solar Package'
          : '10kVA+ Commercial Solar Package'

  const insights: SizingResult['insights'] = []

  if (surgeWatts > totalWatts * 1.8) {
    insights.push({
      title: 'High starting surge detected',
      body: `Fridges, pumps and AC units pull up to 3× their running watts for a split second at startup (${Math.round(
        surgeWatts,
      ).toLocaleString()}W peak). Your inverter is sized to handle this so lights don't flicker when they kick in.`,
      tone: 'warn',
    })
  }

  if (totalWatts === 0) {
    insights.push({
      title: 'Add at least one appliance',
      body: 'Switch on the appliances you actually use to see your recommended inverter, battery and panel sizes.',
      tone: 'info',
    })
  }

  insights.push({
    title:
      inputs.batteryTech === 'lithium'
        ? 'Why lithium lasts longer'
        : 'Why tubular needs more units',
    body:
      inputs.batteryTech === 'lithium'
        ? `LiFePO4 batteries allow ~90% depth of discharge and 6,000+ cycles, so you need about ${Math.round(
            nominalWh / 1000,
          ).toLocaleString()}kWh nominal storage for ${Math.round(
            usableWh / 1000,
          ).toLocaleString()}kWh usable backup.`
        : `Tubular lead-acid batteries should only be drained to 50% for long life, which means roughly double the nameplate capacity (${Math.round(
            nominalWh / 1000,
          ).toLocaleString()}kWh) to safely deliver ${Math.round(
            usableWh / 1000,
          ).toLocaleString()}kWh.`,
    tone: 'info',
  })

  insights.push({
    title: 'How your panel array was sized',
    body: `Using ${inputs.peakSunHours} peak sun hours/day with 95% MPPT efficiency and 15% heat/dust derate, you need about ${arrayWatts.toLocaleString()}W of panels to recharge ${dailyKwh.toFixed(
      1,
    )}kWh every day.`,
    tone: 'tip',
  })

  if (inputs.autonomyDays === 2) {
    insights.push({
      title: '2-day autonomy included',
      body: 'Your battery bank is sized to carry two cloudy days without grid power. Panels recharge it once the sun returns.',
      tone: 'tip',
    })
  }

  const summaryText = [
    `Hello Acunon Global Services, I used your solar calculator and need a quote.`,
    ``,
    `• Total running load: ${totalWatts.toLocaleString()}W (peak surge ${Math.round(surgeWatts).toLocaleString()}W)`,
    `• Daily energy: ${dailyKwh.toFixed(1)} kWh/day • Backup target: ${inputs.backupHours} hours/day`,
    `• Autonomy: ${inputs.autonomyDays} day(s) • Battery tech: ${inputs.batteryTech === 'lithium' ? 'LiFePO4 Lithium' : 'Tubular Lead-Acid'} • System: ${inputs.voltage}V`,
    `• Recommended inverter: ${(inverterVa / 1000).toFixed(inverterVa % 1000 === 0 ? 0 : 1)}kVA / ${inverterWatts.toLocaleString()}W`,
    `• Battery bank: ${Math.round(nominalWh / 1000).toLocaleString()}kWh nominal (${batteryAh.toLocaleString()}Ah @ ${inputs.voltage}V)`,
    `• Solar array: ${arrayWatts.toLocaleString()}W • Controller: ${controllerAmps}A MPPT`,
    `• Estimated bundle: ₦${Math.round(totalPrice).toLocaleString('en-NG')}`,
    ``,
    `Please confirm the right equipment and availability.`,
  ].join('\n')

  return {
    totalWatts,
    surgeWatts,
    dailyKwh,
    usableWh,
    nominalWh,
    batteryAh,
    inverterWatts,
    inverterVa,
    arrayWatts,
    controllerAmps,
    recommendedPackageName: packageName,
    checklist,
    totalPrice,
    insights,
    summaryText,
  }
}
