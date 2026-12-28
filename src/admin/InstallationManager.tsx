import { useState, type FormEvent } from 'react'
import { Edit3, Image as ImageIcon, PlayCircle, Plus, Trash2, Upload } from 'lucide-react'
import { compressImage, fileToDataUrl, useStore } from '../lib/store'
import type { InstallationProject } from '../lib/types'
import { GlassCard, ShineButton } from '../components/ui'

function blank(): InstallationProject {
  return {
    id: `inst-${Date.now()}`,
    title: '',
    location: '',
    systemSize: '',
    summary: '',
    details: '',
    mediaType: 'image',
    mediaUrl: '',
    date: new Date().toISOString().slice(0, 10),
  }
}

export function InstallationManager() {
  const { data, addInstallation, updateInstallation, deleteInstallation, saving, saveError } = useStore()
  const items = data.installations ?? []
  const [draft, setDraft] = useState<InstallationProject>(blank)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [mediaError, setMediaError] = useState('')

  const set = (patch: Partial<InstallationProject>) => setDraft((p) => ({ ...p, ...patch }))

  const onImage = async (file?: File) => {
    if (!file) return
    setMediaError('')
    setBusy(true)
    try {
      const url = await compressImage(file, 960, 0.65)
      set({ mediaType: 'image', mediaUrl: url })
    } catch {
      setMediaError('Could not read that image. Try a different file.')
    } finally {
      setBusy(false)
    }
  }

  const onVideo = async (file?: File) => {
    if (!file) return
    setMediaError('')
    if (file.size > 1.5 * 1024 * 1024) {
      setMediaError('Video must be 1.5MB or smaller to save in this browser. Trim or shorten it first.')
      return
    }
    setBusy(true)
    try {
      const url = await fileToDataUrl(file)
      set({ mediaType: 'video', mediaUrl: url })
    } catch {
      setMediaError('Could not read that video. Try a different file.')
    } finally {
      setBusy(false)
    }
  }

  const add = (e: FormEvent) => {
    e.preventDefault()
    if (!draft.title.trim()) return
    if (editingId) {
      void updateInstallation(draft)
    } else {
      void addInstallation(draft)
    }
    setEditingId(null)
    setDraft(blank())
  }

  const edit = (item: InstallationProject) => {
    setDraft(item)
    setEditingId(item.id)
    setMediaError('')
  }

  const cancel = () => {
    setEditingId(null)
    setDraft(blank())
  }

  const remove = (id: string) => {
    if (editingId === id) cancel()
    void deleteInstallation(id)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <GlassCard className="p-5 sm:p-6" glow="gold">
        <h2 className="font-display text-lg font-extrabold text-white">{editingId ? 'Edit Installation Case Study' : 'Add Installation Case Study'}</h2>
        <p className="mt-1 text-xs text-white/55">Upload a photo or short video of work you have done, plus the details.</p>
        <form onSubmit={add} className="mt-4 space-y-3">
          <input value={draft.title} onChange={(e) => set({ title: e.target.value })} placeholder="Project title (e.g. 5kVA Home Solar)" className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none" />
          <div className="grid gap-3 sm:grid-cols-2">
            <input value={draft.location} onChange={(e) => set({ location: e.target.value })} placeholder="Location" className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none" />
            <input value={draft.systemSize} onChange={(e) => set({ systemSize: e.target.value })} placeholder="System size" className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none" />
          </div>
          <input value={draft.summary} onChange={(e) => set({ summary: e.target.value })} placeholder="Short summary" className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none" />
          <textarea value={draft.details} onChange={(e) => set({ details: e.target.value })} rows={4} placeholder="Case study details — what was installed and the result" className="glass w-full rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#f0b030]/50 focus:outline-none" />

          <div className="grid gap-2 sm:grid-cols-2">
            <label className="glass flex cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-semibold text-white/80 hover:border-[#f0b030]/50">
              <Upload className="h-4 w-4 text-[#f8c030]" /> {busy ? 'Processing...' : 'Upload Photo'}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => onImage(e.target.files?.[0])} />
            </label>
            <label className="glass flex cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-semibold text-white/80 hover:border-[#f0b030]/50">
              <PlayCircle className="h-4 w-4 text-[#5ee68d]" /> Upload Video (max 1.5MB)
              <input type="file" accept="video/*" className="hidden" onChange={(e) => onVideo(e.target.files?.[0])} />
            </label>
          </div>

          {mediaError && <div className="rounded-xl border border-red-400/35 bg-red-500/10 px-3 py-2 text-xs text-red-200">{mediaError}</div>}

          {draft.mediaUrl ? (
            <div className="relative overflow-hidden rounded-2xl border border-[#f0b030]/30 bg-[#11160f]">
              {draft.mediaType === 'video' ? (
                <video src={draft.mediaUrl} controls playsInline className="h-40 w-full object-cover" />
              ) : (
                <img src={draft.mediaUrl} alt="Preview" className="h-40 w-full object-cover" />
              )}
            </div>
          ) : (
            <div className="flex h-32 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#11160f] text-xs text-white/40">
              <ImageIcon className="h-4 w-4" /> Optional: upload a photo or video above
            </div>
          )}

          {(saving || saveError) && (
            <div className={`rounded-xl border px-3 py-2 text-xs ${saveError ? 'border-red-400/35 bg-red-500/10 text-red-200' : 'border-[#f0b030]/30 bg-[#f8c030]/10 text-[#f8c030]'}`}>
              {saveError || 'Saving to cloud...'}
            </div>
          )}

          <div className="flex gap-2">
            {editingId && (
              <ShineButton type="button" variant="glass" className="flex-1 !py-3" onClick={cancel}>Cancel</ShineButton>
            )}
            <ShineButton type="submit" variant="gold" className="flex-1 !py-3" disabled={busy || saving || !draft.title.trim()}>
              {editingId ? <Edit3 className="h-4 w-4" /> : <Plus className="h-4 w-4" />} {saving ? 'Saving to cloud...' : editingId ? 'Save Changes' : 'Publish Installation'}
            </ShineButton>
          </div>
        </form>
      </GlassCard>

      <GlassCard className="p-5 sm:p-6" glow="green">
        <h2 className="font-display text-lg font-extrabold text-white">Published Installations ({items.length})</h2>
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <div key={item.id} className="glass flex items-center gap-3 rounded-2xl p-3">
              <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-[#141a12]">
                {item.mediaType === 'video' ? (
                  <div className="flex h-full w-full items-center justify-center text-[#f8c030]"><PlayCircle className="h-6 w-6" /></div>
                ) : item.mediaUrl ? (
                  <img src={item.mediaUrl} alt={item.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#f8c030]/60"><ImageIcon className="h-5 w-5" /></div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#f8c030]/80">
                  {item.mediaType === 'video' ? <PlayCircle className="h-3 w-3" /> : <ImageIcon className="h-3 w-3" />} {item.mediaType}
                </div>
                <div className="truncate font-display text-sm font-bold text-white">{item.title}</div>
                <div className="truncate text-[11px] text-white/50">{item.location} • {item.systemSize}</div>
              </div>
              <button onClick={() => edit(item)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#f0b030]/30 bg-[#f8c030]/10 text-[#f8c030] hover:bg-[#f8c030]/20" aria-label="Edit">
                <Edit3 className="h-4 w-4" />
              </button>
              <button onClick={() => remove(item.id)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-red-400/30 bg-red-500/10 text-red-300 hover:bg-red-500/20" aria-label="Delete">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {!items.length && <p className="text-xs text-white/50">No case studies yet. Add one on the left.</p>}
        </div>
      </GlassCard>
    </div>
  )
}
