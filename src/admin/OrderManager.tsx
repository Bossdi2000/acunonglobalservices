import { useState, type FormEvent } from 'react'
import { Check, MessageCircle, Plus, Trash2, X } from 'lucide-react'
import { formatNaira, waLink } from '../lib/config'
import { useStore, type AdminOrder } from '../lib/store'
import { GlassCard, ShineButton } from '../components/ui'

const STATUSES: AdminOrder['status'][] = ['New', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled']

interface Line {
  productId: string
  name: string
  price: number
  quantity: number
}

export function OrderManager() {
  const { data, addOrder, updateOrderStatus, deleteOrder } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [state, setState] = useState('')
  const [note, setNote] = useState('')
  const [lines, setLines] = useState<Line[]>([])
  const [pickId, setPickId] = useState(data.products[0]?.id ?? '')
  const [pickQty, setPickQty] = useState(1)
  const [notice, setNotice] = useState('')

  const flash = (msg: string) => {
    setNotice(msg)
    setTimeout(() => setNotice(''), 2500)
  }

  const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0)

  const addLine = () => {
    const p = data.products.find((x) => x.id === pickId)
    if (!p) return
    setLines((prev) => {
      const existing = prev.find((l) => l.productId === p.id)
      if (existing) {
        return prev.map((l) => (l.productId === p.id ? { ...l, quantity: l.quantity + pickQty } : l))
      }
      return [...prev, { productId: p.id, name: p.name, price: p.price, quantity: pickQty }]
    })
    setPickQty(1)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!lines.length) {
      flash('Add at least one product to the order.')
      return
    }
    const order: AdminOrder = {
      id: `AGS-${Date.now().toString(36).toUpperCase().slice(-7)}`,
      createdAt: new Date().toISOString(),
      customerName: customerName.trim() || 'Walk-in Customer',
      customerPhone: customerPhone.trim(),
      state: state.trim() || 'Lagos',
      items: lines.map((l) => ({ name: l.name, quantity: l.quantity, price: l.price })),
      total,
      note: note.trim(),
      status: 'New',
    }
    addOrder(order)
    setCustomerName('')
    setCustomerPhone('')
    setState('')
    setNote('')
    setLines([])
    setShowForm(false)
    flash(`Order ${order.id} saved`)
  }

  const orderWhatsApp = (o: AdminOrder) => {
    const text = [
      `Hello ${o.customerName}, your Acunon Global Services order ${o.id} is ${o.status.toLowerCase()}.`,
      '',
      ...o.items.map((i) => `• ${i.quantity} × ${i.name} — ${formatNaira(i.price * i.quantity)}`),
      '',
      `Total: ${formatNaira(o.total)}`,
      o.note ? `Note: ${o.note}` : '',
    ]
      .filter(Boolean)
      .join('\n')
    window.open(waLink(text), '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-white">Orders</h2>
          <p className="text-xs text-white/55">
            Log WhatsApp/phone orders manually and track their status. Customer carts in their own browsers do not sync here without a backend.
          </p>
        </div>
        <ShineButton variant="gold" onClick={() => setShowForm((v) => !v)}>
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? 'Close' : 'Record Order'}
        </ShineButton>
      </div>

      {showForm && (
        <GlassCard className="p-5" glow="gold">
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <Input label="Customer Name" value={customerName} onChange={setCustomerName} />
              <Input label="Phone / WhatsApp" value={customerPhone} onChange={setCustomerPhone} />
              <Input label="State / Delivery Area" value={state} onChange={setState} />
            </div>

            <div className="glass rounded-2xl p-4">
              <div className="mb-3 text-xs font-bold text-[#f8c030]">Order Items</div>
              <div className="flex flex-wrap items-end gap-2">
                <label className="min-w-0 w-full flex-1 sm:w-auto sm:min-w-[200px]">
                  <span className="mb-1 block text-[11px] text-white/60">Product</span>
                  <select
                    value={pickId}
                    onChange={(e) => setPickId(e.target.value)}
                    className="glass w-full rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  >
                    {data.products.map((p) => (
                      <option key={p.id} value={p.id} className="bg-[#11150e]">{p.name} — {formatNaira(p.price)}</option>
                    ))}
                  </select>
                </label>
                <label className="w-24">
                  <span className="mb-1 block text-[11px] text-white/60">Qty</span>
                  <input
                    type="number"
                    min={1}
                    value={pickQty}
                    onChange={(e) => setPickQty(Math.max(1, Number(e.target.value) || 1))}
                    className="glass w-full rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </label>
                <button type="button" onClick={addLine} className="shine-btn rounded-full border border-[#f0b030]/40 bg-[#f0b030]/15 px-4 py-2 text-xs font-bold text-[#f8c030]">
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>

              <div className="mt-3 space-y-1.5">
                {lines.map((l) => (
                  <div key={l.productId} className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-xs">
                    <span className="truncate text-white/85">
                      {l.quantity} × {l.name}
                    </span>
                    <span className="shrink-0 font-bold text-[#f8c030]">{formatNaira(l.price * l.quantity)}</span>
                    <button
                      type="button"
                      onClick={() => setLines((prev) => prev.filter((x) => x.productId !== l.productId))}
                      className="text-red-300"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                {!lines.length && <div className="py-2 text-center text-[11px] text-white/40">No items added yet</div>}
              </div>
              <div className="mt-3 flex justify-end text-sm font-extrabold text-[#f8c030]">
                Total: {formatNaira(total)}
              </div>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-white/75">Notes / Delivery Instructions</span>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="glass w-full rounded-xl px-3 py-2 text-xs text-white focus:outline-none" />
            </label>

            <div className="flex justify-end">
              <ShineButton type="submit" variant="gold"><Check className="h-4 w-4" /> Save Order</ShineButton>
            </div>
          </form>
        </GlassCard>
      )}

      <div className="space-y-3">
        {data.orders.map((o) => (
          <GlassCard key={o.id} className="p-4" glow="none">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-extrabold text-[#f8c030]">{o.id}</span>
                  <span className="text-xs text-white/55">{o.customerName} · {o.state}</span>
                  {o.customerPhone && <span className="break-all text-xs text-white/40">{o.customerPhone}</span>}
                </div>
                <div className="mt-1 text-[11px] text-white/45">
                  {new Date(o.createdAt).toLocaleString()} · {o.items.length} line item{o.items.length === 1 ? '' : 's'}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={o.status}
                  onChange={(e) => updateOrderStatus(o.id, e.target.value as AdminOrder['status'])}
                  className="glass min-w-0 flex-1 rounded-full px-3 py-2 text-xs font-bold text-white focus:outline-none sm:flex-none"
                >
                  {STATUSES.map((s) => <option key={s} value={s} className="bg-[#11150e]">{s}</option>)}
                </select>
                <button onClick={() => orderWhatsApp(o)} title="Message customer on WhatsApp" className="glass shrink-0 rounded-full p-2.5 text-[#25d366]">
                  <MessageCircle className="h-4 w-4" />
                </button>
                <button
                  onClick={() => { if (window.confirm(`Delete order ${o.id}?`)) deleteOrder(o.id) }}
                  title="Delete order"
                  className="glass shrink-0 rounded-full p-2.5 text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="mt-3 border-t border-white/10 pt-2.5">
              {o.items.map((i, idx) => (
                <div key={idx} className="flex items-start justify-between gap-3 text-[11px] text-white/65">
                  <span className="min-w-0 break-words">{i.quantity} × {i.name}</span>
                  <span className="shrink-0 whitespace-nowrap">{formatNaira(i.price * i.quantity)}</span>
                </div>
              ))}
              <div className="mt-2 flex justify-between text-xs font-extrabold text-[#f8c030]">
                <span>Total</span>
                <span>{formatNaira(o.total)}</span>
              </div>
              {o.note && <div className="mt-1 text-[11px] text-white/45">Note: {o.note}</div>}
            </div>
          </GlassCard>
        ))}
        {!data.orders.length && (
          <GlassCard className="p-10 text-center">
            <p className="text-sm text-white/60">No orders recorded yet.</p>
            <p className="mt-1 text-xs text-white/40">Use “Record Order” to log orders received by WhatsApp or phone.</p>
          </GlassCard>
        )}
      </div>

      {notice && (
        <div className="fixed bottom-4 left-4 right-4 z-[80] rounded-2xl border border-[#25d366]/40 bg-[#0e2416] px-4 py-2 text-center text-xs font-bold text-[#5ee68d] sm:bottom-24 sm:left-auto sm:max-w-sm sm:rounded-full">
          {notice}
        </div>
      )}
    </div>
  )
}

function Input({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-white/75">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="glass w-full rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none" />
    </label>
  )
}
