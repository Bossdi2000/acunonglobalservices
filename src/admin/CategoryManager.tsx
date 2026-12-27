import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Edit3, Plus, Trash2, X } from 'lucide-react'
import { useStore } from '../lib/store'
import type { Category } from '../lib/types'
import { GlassCard, ShineButton } from '../components/ui'
import { ImageField } from './ImageField'

interface CatForm {
  name: string
  slug: string
  shortName: string
  badge: string
  subtitle: string
  icon: string
  accent: string
  image: string
}

const EMPTY: CatForm = {
  name: '',
  slug: '',
  shortName: '',
  badge: 'New',
  subtitle: '',
  icon: '☀',
  accent: '#f0b030',
  image: '',
}

function toForm(c: Category): CatForm {
  return {
    name: c.name,
    slug: c.slug,
    shortName: c.shortName,
    badge: c.badge,
    subtitle: c.subtitle,
    icon: c.icon,
    accent: c.accent,
    image: c.image,
  }
}

function fromForm(f: CatForm, slug?: string): Category {
  const cleanSlug =
    f.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') ||
    f.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') ||
    `category-${Date.now().toString(36)}`
  return {
    slug: slug ?? cleanSlug,
    name: f.name.trim() || 'Untitled Category',
    shortName: f.shortName.trim() || f.name.trim().slice(0, 14),
    badge: f.badge.trim() || 'Category',
    subtitle: f.subtitle.trim() || 'Quality solar equipment',
    icon: f.icon.trim() || '☀',
    accent: f.accent || '#f0b030',
    image: f.image || '/products/solar-300w.jpg',
  }
}

const EMOJI_CHOICES = ['☀', '⚡', '🔋', '🔌', '🌀', '💡', '🛡', '📦', '🎛', '🔥', '🧰', '🏠', '💧', '🪫', '⭐']
const ACCENTS = ['#f0b030', '#12b84a', '#8098d0', '#f87171', '#a78bfa', '#22d3ee']

export function CategoryManager() {
  const { data, addCategory, updateCategory, deleteCategory } = useStore()
  const [editing, setEditing] = useState<Category | 'new' | null>(null)
  const [form, setForm] = useState<CatForm>(EMPTY)
  const [notice, setNotice] = useState('')

  const flash = (msg: string) => {
    setNotice(msg)
    setTimeout(() => setNotice(''), 2500)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (editing === 'new') {
      const slug = fromForm(form).slug
      if (data.categories.some((c) => c.slug === slug)) {
        flash('A category with that slug already exists.')
        return
      }
      await addCategory(fromForm(form))
      flash('Category created')
    } else if (editing) {
      if (form.slug !== editing.slug && data.categories.some((c) => c.slug === form.slug)) {
        flash('A category with that slug already exists.')
        return
      }
      await updateCategory(editing.slug, fromForm(form, editing.slug))
      flash('Category updated')
    }
    setEditing(null)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-white">Categories</h2>
          <p className="text-xs text-white/55">{data.categories.length} categories shown in the storefront nav & homepage</p>
        </div>
        <ShineButton variant="gold" onClick={() => { setForm(EMPTY); setEditing('new') }}>
          <Plus className="h-4 w-4" /> New Category
        </ShineButton>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.categories.map((c) => {
          const count = data.products.filter((p) => p.category === c.slug).length
          return (
            <GlassCard key={c.slug} className="flex items-center gap-3 p-3.5" glow="none">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#141a12] text-2xl">
                {c.image ? <img src={c.image} alt={c.name} className="h-full w-full object-contain p-1" /> : c.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold text-white">{c.name}</div>
                <div className="text-[10px] text-white/50">/{c.slug} · {count} products</div>
                <span
                  className="mt-1 inline-block rounded-full px-2 py-0.5 text-[9px] font-bold"
                  style={{ background: `${c.accent}22`, color: c.accent, border: `1px solid ${c.accent}55` }}
                >
                  {c.badge}
                </span>
              </div>
              <div className="flex flex-col gap-1.5">
                <button onClick={() => { setForm(toForm(c)); setEditing(c) }} className="glass rounded-full p-2 text-[#f8c030]">
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`Delete category "${c.name}"? Products keep their records but may not appear in category filters.`)) {
                      deleteCategory(c.slug)
                    }
                  }}
                  className="glass rounded-full p-2 text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </GlassCard>
          )
        })}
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
              initial={{ scale: 0.96, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 20 }}
              className="glass-deep my-auto w-full max-w-xl rounded-[1.75rem] p-5 sm:p-7"
            >
              <div className="mb-5 flex items-center justify-between">
                <h3 className="font-display text-xl font-extrabold text-white">
                  {editing === 'new' ? 'Create Category' : 'Edit Category'}
                </h3>
                <button onClick={() => setEditing(null)} className="glass rounded-full p-2 text-white/70">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={submit} className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-white/75">Category Name *</span>
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="glass w-full rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-white/75">URL Slug (auto if blank)</span>
                    <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} disabled={editing !== 'new'} className="glass w-full rounded-xl px-3 py-2.5 text-sm text-white disabled:opacity-50 focus:outline-none" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-white/75">Short Label</span>
                    <input value={form.shortName} onChange={(e) => setForm({ ...form, shortName: e.target.value })} className="glass w-full rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-white/75">Badge</span>
                    <input value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} className="glass w-full rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none" />
                  </label>
                </div>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-white/75">Subtitle</span>
                  <input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="glass w-full rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none" />
                </label>

                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-white/75">Emoji / Icon</span>
                  <div className="flex flex-wrap gap-1.5">
                    {EMOJI_CHOICES.map((em) => (
                      <button
                        type="button"
                        key={em}
                        onClick={() => setForm({ ...form, icon: em })}
                        className={`glass flex h-9 w-9 items-center justify-center rounded-xl text-lg ${form.icon === em ? 'border-[#f0b030] bg-[#f0b030]/20' : ''}`}
                      >
                        {em}
                      </button>
                    ))}
                    <input
                      value={form.icon}
                      onChange={(e) => setForm({ ...form, icon: e.target.value })}
                      className="glass w-20 rounded-xl px-2 text-center text-sm text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-white/75">Accent Color</span>
                  <div className="flex flex-wrap items-center gap-2">
                    {ACCENTS.map((a) => (
                      <button
                        type="button"
                        key={a}
                        onClick={() => setForm({ ...form, accent: a })}
                        style={{ background: a }}
                        className={`h-8 w-8 rounded-full ${form.accent === a ? 'ring-2 ring-white ring-offset-2 ring-offset-[#10150e]' : ''}`}
                      />
                    ))}
                    <input type="color" value={form.accent} onChange={(e) => setForm({ ...form, accent: e.target.value })} className="h-8 w-10 cursor-pointer rounded-lg border border-white/20 bg-transparent" />
                  </div>
                </div>

                <ImageField label="Category Image" value={form.image} onChange={(v) => setForm({ ...form, image: v })} />

                <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 pt-4 sm:gap-3">
                  <ShineButton type="button" variant="glass" className="w-full sm:w-auto" onClick={() => setEditing(null)}>Cancel</ShineButton>
                  <ShineButton type="submit" variant="gold" className="w-full sm:w-auto">
                    <Check className="h-4 w-4" /> {editing === 'new' ? 'Create Category' : 'Save Changes'}
                  </ShineButton>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {notice && (
        <div className="fixed bottom-4 left-4 right-4 z-[80] rounded-2xl border border-[#f0b030]/40 bg-[#241a06] px-4 py-2 text-center text-xs font-bold text-[#f8c030] sm:bottom-24 sm:left-auto sm:max-w-sm sm:rounded-full">
          {notice}
        </div>
      )}
    </div>
  )
}
