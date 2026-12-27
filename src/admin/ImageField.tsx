import { useRef, useState } from 'react'
import { ImagePlus, Loader2 } from 'lucide-react'
import { compressImage } from '../lib/store'

export function ImageField({
  value,
  onChange,
  label = 'Image',
}: {
  value: string
  onChange: (url: string) => void
  label?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const onFile = async (file?: File) => {
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const dataUrl = await compressImage(file)
      onChange(dataUrl)
    } catch {
      setError('Could not process that image. Try a JPG or PNG.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-white/75">{label}</label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="glass flex h-24 w-24 shrink-0 items-center justify-center self-start overflow-hidden rounded-2xl bg-[#141a12] sm:h-20 sm:w-20">
          {value ? (
            <img src={value} alt="Preview" className="h-full w-full object-contain p-1" />
          ) : (
            <ImagePlus className="h-6 w-6 text-white/35" />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <input
            value={value.startsWith('data:') ? '' : value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste an image URL (/products/... or https://...)"
            className="glass w-full rounded-xl px-3 py-2.5 text-xs text-white placeholder:text-white/35 focus:border-[#f0b030]/50 focus:outline-none"
          />
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              void onFile(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="shine-btn inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#f0b030]/35 bg-[#f0b030]/10 px-3 py-2.5 text-[11px] font-bold text-[#f8c030] disabled:opacity-60 sm:w-auto sm:justify-start sm:py-1.5"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
            Upload Image
          </button>
          {error && <div className="text-[11px] text-red-300">{error}</div>}
        </div>
      </div>
    </div>
  )
}
