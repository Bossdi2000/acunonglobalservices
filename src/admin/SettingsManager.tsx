import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Check, Download, RotateCcw, Upload } from 'lucide-react'
import { useStore } from '../lib/store'
import { GlassCard, ShineButton } from '../components/ui'
import { ImageField } from './ImageField'

export function SettingsManager() {
  const { data, updateSettings, exportData, importData, resetData } = useStore()
  const [form, setForm] = useState(data.settings)
  const [notice, setNotice] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => setForm(data.settings), [data.settings])

  const flash = (msg: string) => {
    setNotice(msg)
    setTimeout(() => setNotice(''), 3000)
  }

  const save = async (e: FormEvent) => {
    e.preventDefault()
    await updateSettings(form)
    flash('Store settings saved')
  }

  const onImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    if (importData(text)) {
      flash('Backup restored successfully')
    } else {
      flash('Invalid backup file — expected a JSON export from this admin.')
    }
    e.target.value = ''
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-white">Store Settings</h2>
        <p className="text-xs text-white/55">Business details, WhatsApp number, hero text, logo and admin access.</p>
      </div>

      <form onSubmit={save} className="space-y-5">
        <GlassCard className="p-5" glow="gold">
          <h3 className="mb-4 text-sm font-extrabold text-[#f8c030]">Business Information</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Business Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
            <Input label="Short Name" value={form.shortName} onChange={(v) => setForm({ ...form, shortName: v })} />
            <Input label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
            <Input label="WhatsApp Number (digits only, e.g. 2348149978070)" value={form.whatsapp} onChange={(v) => setForm({ ...form, whatsapp: v })} />
            <Input label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
            <Input label="Google Maps Link" value={form.mapsUrl} onChange={(v) => setForm({ ...form, mapsUrl: v })} />
          </div>
          <div className="mt-3">
            <Input label="Store Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} />
          </div>
          <div className="mt-3">
            <Input label="Tagline" value={form.tagline} onChange={(v) => setForm({ ...form, tagline: v })} />
          </div>
        </GlassCard>

        <GlassCard className="p-5" glow="blue">
          <h3 className="mb-4 text-sm font-extrabold text-[#a0d0f8]">Storefront Content</h3>
          <div className="space-y-3">
            <Input label="Top Announcement Bar" value={form.announcement} onChange={(v) => setForm({ ...form, announcement: v })} />
            <Input label="Homepage Hero Headline" value={form.heroTitle} onChange={(v) => setForm({ ...form, heroTitle: v })} />
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-white/75">Homepage Hero Description</span>
              <textarea
                value={form.heroSubtitle}
                onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
                rows={3}
                className="glass w-full rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none"
              />
            </label>
            <ImageField label="Business Logo" value={form.logo} onChange={(v) => setForm({ ...form, logo: v })} />
          </div>
        </GlassCard>

        <GlassCard className="p-5" glow="green">
          <h3 className="mb-4 text-sm font-extrabold text-[#5ee68d]">Admin Access</h3>
          <Input
            label="Admin PIN (change from default 1234)"
            value={form.adminPin}
            onChange={(v) => setForm({ ...form, adminPin: v })}
          />
          <p className="mt-2 text-[11px] text-white/45">
            This PIN protects this browser&apos;s admin view only. It is not a server-side login; use a backend before exposing real customer data.
          </p>
        </GlassCard>

        <div className="flex justify-end">
          <ShineButton type="submit" variant="gold"><Check className="h-4 w-4" /> Save Settings</ShineButton>
        </div>
      </form>

      <GlassCard className="p-5" glow="none">
        <h3 className="mb-2 text-sm font-extrabold text-white">Backup & Restore</h3>
        <p className="mb-4 text-xs text-white/55">
          All products, categories, settings and logged orders live in this browser. Export a JSON backup regularly, especially if uploading many images.
        </p>
        <div className="flex flex-wrap gap-3">
          <ShineButton variant="glass" onClick={exportData}><Download className="h-4 w-4" /> Export JSON Backup</ShineButton>
          <ShineButton variant="glass" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Import Backup</ShineButton>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onImport} />
          <ShineButton
            variant="glass"
            onClick={() => {
              if (window.confirm('Reset ALL products, categories, settings and orders back to demo data? Export a backup first.')) {
                resetData()
                flash('Demo data restored')
              }
            }}
          >
            <RotateCcw className="h-4 w-4" /> Reset Demo Data
          </ShineButton>
        </div>
      </GlassCard>

      {notice && (
        <div className="fixed bottom-4 left-4 right-4 z-[80] rounded-2xl border border-[#f0b030]/40 bg-[#241a06] px-4 py-2 text-center text-xs font-bold text-[#f8c030] sm:bottom-24 sm:left-auto sm:max-w-sm sm:rounded-full">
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
