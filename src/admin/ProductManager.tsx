import { useMemo, useState, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Edit3, Plus, Search, Trash2, X } from 'lucide-react'
import { formatNaira } from '../lib/config'
import { compressImage, useStore } from '../lib/store'
import type { Product } from '../lib/types'
import { GlassCard, ShineButton } from '../components/ui'
import { ImageField } from './ImageField'

interface FormState {
  name: string
  slug: string
  category: string
  brand: string
  price: string
  originalPrice: string
  stock: string
  sku: string
  badge: string
  warranty: string
  wattage: string
  capacityWh: string
  description: string
  specsText: string
  image: string
  gallery: string[]
  popular: boolean
  isNew: boolean
}

const EMPTY_FORM: FormState = {
  name: '',
  slug: '',
  category: 'solar-panels',
  brand: '',
  price: '',
  originalPrice: '',
  stock: '10',
  sku: '',
  badge: '',
  warranty: '',
  wattage: '',
  capacityWh: '',
  description: '',
  specsText: '',
  image: '',
  gallery: [],
  popular: false,
  isNew: true,
}

function toForm(p: Product): FormState {
  return {
    name: p.name,
    slug: p.slug,
    category: p.category,
    brand: p.brand,
    price: String(p.price),
    originalPrice: p.originalPrice ? String(p.originalPrice) : '',
    stock: String(p.stock),
    sku: p.sku,
    badge: p.badge ?? '',
    warranty: p.warranty ?? '',
    wattage: p.wattage ? String(p.wattage) : '',
    capacityWh: p.capacityWh ? String(p.capacityWh) : '',
    description: p.description,
    specsText: Object.entries(p.specs)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n'),
    image: p.image,
    gallery: p.gallery ?? [],
    popular: Boolean(p.popular),
    isNew: Boolean(p.isNew),
  }
}

function fromForm(f: FormState, categories: { slug: string }[], id?: string): Product {
  const specs: Record<string, string> = {}
  f.specsText.split('\n').forEach((line) => {
    const idx = line.indexOf(':')
    if (idx > 0) {
      const k = line.slice(0, idx).trim()
      const v = line.slice(idx + 1).trim()
      if (k) specs[k] = v
    }
  })
  const slug =
    f.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') ||
    f.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') ||
    `item-${Date.now()}`
  const cat = categories.some((c) => c.slug === f.category) ? f.category : categories[0]?.slug ?? 'solar-panels'
  return {
    id: id ?? `p-${Date.now().toString(36)}`,
    slug,
    name: f.name.trim() || 'Untitled Product',
    category: cat,
    brand: f.brand.trim() || 'Acunon',
    price: Math.max(0, Number(f.price) || 0),
    originalPrice: f.originalPrice ? Math.max(0, Number(f.originalPrice) || 0) : undefined,
    image: f.image || '/products/solar-300w.jpg',
    gallery: f.gallery.length ? f.gallery : undefined,
    sku: f.sku.trim() || `AGS-${Date.now().toString().slice(-6)}`,
    stock: Math.max(0, Number(f.stock) || 0),
    badge: f.badge.trim() || undefined,
    warranty: f.warranty.trim() || undefined,
    wattage: f.wattage ? Number(f.wattage) : undefined,
    capacityWh: f.capacityWh ? Number(f.capacityWh) : undefined,
    description: f.description.trim() || 'Genuine solar equipment from Acunon Global Services.',
    specs,
    rating: 4.8,
    reviews: 0,
    popular: f.popular,
    isNew: f.isNew,
  }
}

export function ProductManager() {
  const { data, addProduct, updateProduct, deleteProduct, saving } = useStore()
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [editing, setEditing] = useState<Product | 'new' | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({})
  const [savedId, setSavedId] = useState<string | null>(null)

  const list = useMemo(() => {
    const q = search.toLowerCase()
    return data.products.filter(
      (p) =>
        (catFilter === 'all' || p.category === catFilter) &&
        (!q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)),
    )
  }, [data.products, search, catFilter])

  const openNew = () => {
    setForm({ ...EMPTY_FORM, category: data.categories[0]?.slug ?? 'solar-panels' })
    setEditing('new')
  }

  const openEdit = (p: Product) => {
    setForm(toForm(p))
    setEditing(p)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (editing === 'new') {
      const product = fromForm(form, data.categories)
      await addProduct(product)
      setSavedId(product.id)
    } else if (editing) {
      await updateProduct(editing.id, fromForm(form, data.categories, editing.id))
      setSavedId(editing.id)
    }
    setEditing(null)
    setTimeout(() => setSavedId(null), 2500)
  }

  const savePrice = (p: Product) => {
    const raw = priceDrafts[p.id]
    if (raw === undefined) return
    const value = Number(raw)
    if (!Number.isFinite(value) || value < 0) return
    updateProduct(p.id, { price: value })
    setPriceDrafts((prev) => {
      const next = { ...prev }
      delete next[p.id]
      return next
    })
    setSavedId(p.id)
    setTimeout(() => setSavedId(null), 2000)
  }

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-white">Products</h2>
          <p className="text-xs text-white/55">{data.products.length} products in your catalog</p>
        </div>
        <ShineButton variant="gold" onClick={openNew}>
          <Plus className="h-4 w-4" /> Add Product
        </ShineButton>
      </div>

      <GlassCard className="p-4" glow="gold">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="glass flex flex-1 items-center gap-2 rounded-full px-4 py-2.5">
            <Search className="h-4 w-4 text-[#f8c030]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name, brand or SKU..."
              className="w-full bg-transparent text-xs text-white placeholder:text-white/40 focus:outline-none"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="glass rounded-full px-4 py-2.5 text-xs text-white focus:outline-none"
          >
            <option value="all" className="bg-[#11150e]">All Categories</option>
            {data.categories.map((c) => (
              <option key={c.slug} value={c.slug} className="bg-[#11150e]">{c.name}</option>
            ))}
          </select>
        </div>
      </GlassCard>

      <div className="space-y-2.5">
        {list.map((p) => {
          const cat = data.categories.find((c) => c.slug === p.category)
          return (
            <GlassCard key={p.id} className="p-3 sm:p-3.5" glow="none">
              <div className="flex items-start gap-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#141a12] sm:h-16 sm:w-16">
                  <img src={p.image} alt={p.name} className="h-full w-full object-contain p-1" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] uppercase tracking-wider text-[#f8c030]/75">
                    {cat?.name ?? p.category} · {p.brand}
                  </div>
                  <div className="truncate text-sm font-bold text-white">{p.name}</div>
                  <div className="mt-0.5 flex flex-wrap gap-1.5 text-[10px] text-white/45">
                    <span>Stock: {p.stock}</span>
                    {p.popular && <span className="text-[#f8c030]">• Popular</span>}
                    {p.isNew && <span className="text-[#5ee68d]">• New</span>}
                  </div>
                </div>
                <div className="hidden shrink-0 gap-1.5 sm:flex">
                  <button onClick={() => openEdit(p)} className="glass rounded-full p-2 text-[#f8c030] hover:border-[#f0b030]/50" title="Edit product"><Edit3 className="h-4 w-4" /></button>
                  <button onClick={() => { if (window.confirm(`Delete "${p.name}"?`)) deleteProduct(p.id) }} className="glass rounded-full p-2 text-red-300 hover:border-red-400/50" title="Delete product"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                <div className="flex min-w-0 flex-1 items-center gap-1.5">
                  <span className="shrink-0 text-[11px] text-white/45">Price</span>
                  <input
                    type="number"
                    value={priceDrafts[p.id] ?? String(p.price)}
                    onChange={(e) => setPriceDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))}
                    className="glass w-full max-w-[9rem] rounded-xl px-2.5 py-2 text-xs font-bold text-[#f8c030] focus:border-[#f0b030]/60 focus:outline-none"
                  />
                  {priceDrafts[p.id] !== undefined && priceDrafts[p.id] !== String(p.price) && (
                    <button onClick={() => savePrice(p)} title="Save price" className="shrink-0 rounded-full bg-[#12b84a]/20 p-2 text-[#5ee68d] hover:bg-[#12b84a]/35">
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <div className="text-xs font-bold text-white/75">{formatNaira(p.price)}</div>
                <div className="flex gap-1.5 sm:hidden">
                  <button onClick={() => openEdit(p)} className="glass rounded-full p-2 text-[#f8c030] hover:border-[#f0b030]/50" title="Edit product"><Edit3 className="h-4 w-4" /></button>
                  <button onClick={() => { if (window.confirm(`Delete "${p.name}"?`)) deleteProduct(p.id) }} className="glass rounded-full p-2 text-red-300 hover:border-red-400/50" title="Delete product"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </GlassCard>
          )
        })}
        {!list.length && (
          <GlassCard className="p-10 text-center text-sm text-white/55">No products match your filter.</GlassCard>
        )}
      </div>

      <AnimatePresence>
        {editing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-md sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.96, y: 24 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 24 }}
              className="glass-deep my-auto w-full max-w-3xl rounded-[1.75rem] p-5 sm:p-7"
            >
              <div className="mb-5 flex items-center justify-between">
                <h3 className="font-display text-xl font-extrabold text-white">
                  {editing === 'new' ? 'Add New Product' : 'Edit Product'}
                </h3>
                <button onClick={() => setEditing(null)} className="glass rounded-full p-2 text-white/70 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={submit} className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Product Name *" value={form.name} onChange={(v) => setField('name', v)} required />
                  <Field label="URL Slug (auto if blank)" value={form.slug} onChange={(v) => setField('slug', v)} />
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-white/75">Category *</span>
                    <select
                      value={form.category}
                      onChange={(e) => setField('category', e.target.value)}
                      className="glass w-full rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none"
                    >
                      {data.categories.map((c) => (
                        <option key={c.slug} value={c.slug} className="bg-[#11150e]">{c.name}</option>
                      ))}
                    </select>
                  </label>
                  <Field label="Brand" value={form.brand} onChange={(v) => setField('brand', v)} />
                  <Field label="Selling Price (₦) *" type="number" value={form.price} onChange={(v) => setField('price', v)} required />
                  <Field label="Original Price (₦) — for discount" type="number" value={form.originalPrice} onChange={(v) => setField('originalPrice', v)} />
                  <Field label="Stock Quantity" type="number" value={form.stock} onChange={(v) => setField('stock', v)} />
                  <Field label="SKU" value={form.sku} onChange={(v) => setField('sku', v)} />
                  <Field label="Badge (e.g. Best Seller)" value={form.badge} onChange={(v) => setField('badge', v)} />
                  <Field label="Warranty (e.g. 2 Years)" value={form.warranty} onChange={(v) => setField('warranty', v)} />
                  <Field label="Wattage (W)" type="number" value={form.wattage} onChange={(v) => setField('wattage', v)} />
                  <Field label="Capacity (Wh)" type="number" value={form.capacityWh} onChange={(v) => setField('capacityWh', v)} />
                </div>

                <ImageField label="Main Product Image" value={form.image} onChange={(v) => setField('image', v)} />

                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-white/75">Gallery Images (optional)</span>
                  <div className="flex flex-wrap gap-2">
                    {form.gallery.map((img, i) => (
                      <div key={i} className="glass relative h-16 w-16 overflow-hidden rounded-xl">
                        <img src={img} alt={`Gallery ${i + 1}`} className="h-full w-full object-contain p-1" />
                        <button
                          type="button"
                          onClick={() => setField('gallery', form.gallery.filter((_, idx) => idx !== i))}
                          className="absolute right-0 top-0 rounded-bl-lg bg-black/75 p-1 text-red-300"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                    <label className="glass flex h-16 w-16 cursor-pointer items-center justify-center rounded-xl text-[#f8c030] hover:border-[#f0b030]/50">
                      <Plus className="h-5 w-5" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const files = Array.from(e.target.files ?? [])
                          const urls = await Promise.all(files.map((f) => compressImage(f)))
                          setField('gallery', [...form.gallery, ...urls])
                          e.target.value = ''
                        }}
                      />
                    </label>
                  </div>
                </div>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-white/75">Description</span>
                  <textarea
                    value={form.description}
                    onChange={(e) => setField('description', e.target.value)}
                    rows={3}
                    className="glass w-full rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-white/75">
                    Key Specs (one per line as <code className="text-[#f8c030]">Key: Value</code>)
                  </span>
                  <textarea
                    value={form.specsText}
                    onChange={(e) => setField('specsText', e.target.value)}
                    rows={4}
                    placeholder={'Wattage: 550W\nEfficiency: 23.4%\nWarranty: 25 Years'}
                    className="glass w-full rounded-xl px-3 py-2.5 font-mono text-xs text-white placeholder:text-white/30 focus:outline-none"
                  />
                </label>

                <div className="flex flex-wrap gap-5 text-xs text-white/75">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={form.popular} onChange={(e) => setField('popular', e.target.checked)} className="accent-[#f0b030]" />
                    Show in Popular / Recommended
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={form.isNew} onChange={(e) => setField('isNew', e.target.checked)} className="accent-[#f0b030]" />
                    Mark as New Arrival
                  </label>
                </div>

                <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 pt-4 sm:gap-3">
                  <ShineButton type="button" variant="glass" className="w-full sm:w-auto" onClick={() => setEditing(null)}>Cancel</ShineButton>
                  <ShineButton type="submit" variant="gold" disabled={saving} className="w-full sm:w-auto">
                    <Check className="h-4 w-4" /> {saving ? 'Saving to cloud...' : editing === 'new' ? 'Create Product' : 'Save Changes'}
                  </ShineButton>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {savedId && (
        <div className="fixed bottom-4 left-4 right-4 z-[80] rounded-2xl border border-[#25d366]/40 bg-[#0e2416] px-4 py-2 text-center text-xs font-bold text-[#5ee68d] shadow-[0_0_24px_rgba(37,211,102,0.3)] sm:bottom-24 sm:left-auto sm:max-w-sm sm:rounded-full">
          Saved — storefront updated live
        </div>
      )}
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  required,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  required?: boolean
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-white/75">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="glass w-full rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-[#f0b030]/50 focus:outline-none"
      />
    </label>
  )
}
