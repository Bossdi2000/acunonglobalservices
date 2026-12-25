import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { BRAND, setActiveWhatsapp } from './config'
import { CATEGORIES, INSTALLATIONS, PRODUCTS } from './data'
import type { Category, InstallationProject, Product } from './types'

const STORE_KEY = 'ags_store_v1'

export interface StoreSettings {
  name: string
  shortName: string
  tagline: string
  phone: string
  whatsapp: string
  email: string
  address: string
  mapsUrl: string
  logo: string
  heroTitle: string
  heroSubtitle: string
  announcement: string
  adminPin: string
}

export interface AdminOrder {
  id: string
  createdAt: string
  customerName: string
  customerPhone: string
  state: string
  items: { name: string; quantity: number; price: number }[]
  total: number
  note: string
  status: 'New' | 'Confirmed' | 'Dispatched' | 'Delivered' | 'Cancelled'
}

export interface StoreData {
  products: Product[]
  categories: Category[]
  settings: StoreSettings
  orders: AdminOrder[]
  installations: InstallationProject[]
}

export const DEFAULT_SETTINGS: StoreSettings = {
  name: BRAND.name,
  shortName: BRAND.shortName,
  tagline: BRAND.tagline,
  phone: BRAND.phone,
  whatsapp: BRAND.whatsapp,
  email: BRAND.email,
  address: BRAND.address,
  mapsUrl: BRAND.mapsUrl,
  logo: BRAND.logo,
  heroTitle: 'Power your world with reliable solar equipment',
  heroSubtitle:
    'Genuine monocrystalline panels, hybrid pure sine wave inverters and long-life LiFePO4 batteries at honest prices — sized to your actual load with expert WhatsApp support and nationwide delivery.',
  announcement: 'Alaba International Market, Ojo, Lagos · Nationwide delivery',
  adminPin: '1234',
}

export const DEFAULT_STORE: StoreData = {
  products: PRODUCTS,
  categories: CATEGORIES,
  settings: DEFAULT_SETTINGS,
  orders: [],
  installations: INSTALLATIONS,
}

function loadStore(): StoreData {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return DEFAULT_STORE
    const parsed = JSON.parse(raw) as Partial<StoreData>
    return {
      products: Array.isArray(parsed.products) ? parsed.products : PRODUCTS,
      categories: Array.isArray(parsed.categories) ? parsed.categories : CATEGORIES,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      installations: Array.isArray(parsed.installations) ? parsed.installations : INSTALLATIONS,
    }
  } catch {
    return DEFAULT_STORE
  }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.onload = () => resolve(String(reader.result))
    reader.readAsDataURL(file)
  })
}

export function compressImage(file: File, maxDim = 720, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Invalid image'))
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) return reject(new Error('Canvas unavailable'))
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

interface StoreContextValue {
  data: StoreData
  productMap: Record<string, Product>
  saveError: string | null
  addProduct: (product: Product) => void
  updateProduct: (id: string, patch: Partial<Product>) => void
  deleteProduct: (id: string) => void
  addCategory: (category: Category) => void
  updateCategory: (slug: string, patch: Partial<Category>) => void
  deleteCategory: (slug: string) => void
  updateSettings: (patch: Partial<StoreSettings>) => void
  setInstallations: (items: InstallationProject[]) => void
  addOrder: (order: AdminOrder) => void
  updateOrderStatus: (id: string, status: AdminOrder['status']) => void
  deleteOrder: (id: string) => void
  exportData: () => void
  importData: (json: string) => boolean
  resetData: () => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<StoreData>(loadStore)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    setActiveWhatsapp(data.settings.whatsapp)
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data))
      setSaveError(null)
    } catch {
      setSaveError('Browser storage is full. Try smaller images or export a backup.')
    }
  }, [data])

  const productMap = useMemo(
    () => Object.fromEntries(data.products.map((p) => [p.id, p])),
    [data.products],
  )

  const addProduct = useCallback((product: Product) => {
    setData((prev) => ({ ...prev, products: [product, ...prev.products] }))
  }, [])

  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    setData((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }))
  }, [])

  const deleteProduct = useCallback((id: string) => {
    setData((prev) => ({ ...prev, products: prev.products.filter((p) => p.id !== id) }))
  }, [])

  const addCategory = useCallback((category: Category) => {
    setData((prev) => ({ ...prev, categories: [...prev.categories, category] }))
  }, [])

  const updateCategory = useCallback((slug: string, patch: Partial<Category>) => {
    setData((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.slug === slug ? { ...c, ...patch } : c)),
    }))
  }, [])

  const deleteCategory = useCallback((slug: string) => {
    setData((prev) => ({ ...prev, categories: prev.categories.filter((c) => c.slug !== slug) }))
  }, [])

  const updateSettings = useCallback((patch: Partial<StoreSettings>) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
  }, [])

  const setInstallations = useCallback((items: InstallationProject[]) => {
    setData((prev) => ({ ...prev, installations: items }))
  }, [])

  const addOrder = useCallback((order: AdminOrder) => {
    setData((prev) => ({ ...prev, orders: [order, ...prev.orders] }))
  }, [])

  const updateOrderStatus = useCallback((id: string, status: AdminOrder['status']) => {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === id ? { ...o, status } : o)),
    }))
  }, [])

  const deleteOrder = useCallback((id: string) => {
    setData((prev) => ({ ...prev, orders: prev.orders.filter((o) => o.id !== id) }))
  }, [])

  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `acunon-store-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [data])

  const importData = useCallback((json: string) => {
    try {
      const parsed = JSON.parse(json) as Partial<StoreData>
      if (!Array.isArray(parsed.products) || !Array.isArray(parsed.categories)) return false
      setData({
        products: parsed.products,
        categories: parsed.categories,
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        installations: Array.isArray(parsed.installations) ? parsed.installations : INSTALLATIONS,
      })
      return true
    } catch {
      return false
    }
  }, [])

  const resetData = useCallback(() => setData(DEFAULT_STORE), [])

  const value: StoreContextValue = {
    data,
    productMap,
    saveError,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
    updateSettings,
    setInstallations,
    addOrder,
    updateOrderStatus,
    deleteOrder,
    exportData,
    importData,
    resetData,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
