import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { BRAND, setActiveWhatsapp } from './config'
import { CATEGORIES, INSTALLATIONS, PRODUCTS } from './data'
import { fetchAdminOrders, fetchRemoteStore, getAdminToken, replaceRemoteStore, subscribeRemote, sync } from './sync'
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
    'Genuine monocrystalline panels, hybrid pure sine wave inverters and long-life LiFePO4 batteries at honest prices â€” sized to your actual load with expert WhatsApp support and nationwide delivery.',
  announcement: 'Alaba International Market, Ojo, Lagos Â· Nationwide delivery',
  adminPin: '',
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
  syncStatus: 'loading' | 'live' | 'offline'
  saving: boolean
  addProduct: (product: Product) => Promise<void>
  updateProduct: (id: string, patch: Partial<Product>) => Promise<void>
  deleteProduct: (id: string) => Promise<void>
  addCategory: (category: Category) => Promise<void>
  updateCategory: (slug: string, patch: Partial<Category>) => Promise<void>
  deleteCategory: (slug: string) => Promise<void>
  updateSettings: (patch: Partial<StoreSettings>) => Promise<void>
  refreshAdminOrders: () => Promise<void>
  addInstallation: (item: InstallationProject) => Promise<void>
  updateInstallation: (item: InstallationProject) => Promise<void>
  deleteInstallation: (id: string) => Promise<void>
  setInstallations: (items: InstallationProject[]) => Promise<void>
  addOrder: (order: AdminOrder) => Promise<void>
  updateOrderStatus: (id: string, status: AdminOrder['status']) => Promise<void>
  deleteOrder: (id: string) => Promise<void>
  exportData: () => void
  importData: (json: string) => boolean
  resetData: () => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<StoreData>(loadStore)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [syncStatus, setSyncStatus] = useState<'loading' | 'live' | 'offline'>('loading')
  const [saving, setSaving] = useState(false)
  const dataRef = useRef(data)
  const busyRef = useRef(0)
  const epochRef = useRef(0)
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  dataRef.current = data

  const refreshRemote = useCallback(async () => {
    const epoch = epochRef.current
    try {
      const remote = await fetchRemoteStore()
      if (epochRef.current !== epoch) return
      if (remote) {
        setData((prev) => ({ ...remote, orders: prev.orders }))
        setSaveError(null)
        setSyncStatus('live')
      }
    } catch (e) {
      setSyncStatus('offline')
      setSaveError(`Cloud sync error: ${e instanceof Error ? e.message : 'offline'}`)
    }
  }, [])

  const refreshAdminOrders = useCallback(async () => {
    if (!getAdminToken()) {
      setData((prev) => (prev.orders.length ? { ...prev, orders: [] } : prev))
      return
    }
    if (busyRef.current > 0) return
    try {
      const orders = await fetchAdminOrders()
      setData((prev) => ({ ...prev, orders }))
    } catch {
      setSyncStatus('offline')
    }
  }, [])

  const runSync = useCallback(
    (task: () => Promise<void>) => {
      const epoch = ++epochRef.current
      busyRef.current += 1
      setSaving(true)
      return task()
        .then(() => {
          setSaveError(null)
          setSyncStatus('live')
        })
        .catch((e: unknown) => {
          setSyncStatus('offline')
          setSaveError(`Could not save to the cloud: ${e instanceof Error ? e.message : 'unknown error'}`)
        })
        .finally(() => {
          busyRef.current = Math.max(0, busyRef.current - 1)
          setSaving(busyRef.current > 0)
          if (busyRef.current === 0 && epoch === epochRef.current) {
            if (refreshTimer.current) clearTimeout(refreshTimer.current)
            refreshTimer.current = setTimeout(() => void refreshRemote(), 200)
          }
        })
    },
    [refreshRemote],
  )

  useEffect(() => {
    let active = true
    const epoch = epochRef.current
    fetchRemoteStore()
      .then((remote) => {
        if (!active || epochRef.current !== epoch) return
        if (remote) {
          setData((prev) => ({ ...remote, orders: prev.orders }))
          setSyncStatus('live')
          setSaveError(null)
        } else {
          setSyncStatus('offline')
          setSaveError('Store not connected to cloud. Please try again.')
        }
        if (getAdminToken()) void refreshAdminOrders()
      })
      .catch(() => {
        if (active) setSyncStatus('offline')
      })

    const unsubscribe = subscribeRemote(() => {
      if (busyRef.current > 0) return
      if (refreshTimer.current) clearTimeout(refreshTimer.current)
      refreshTimer.current = setTimeout(() => void refreshRemote(), 250)
    })

    return () => {
      active = false
      unsubscribe()
      if (refreshTimer.current) clearTimeout(refreshTimer.current)
    }
  }, [refreshRemote, refreshAdminOrders])

  useEffect(() => {
    setActiveWhatsapp(data.settings.whatsapp)
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data))
    } catch {
      setSaveError('Browser storage is full. Try smaller images or export a backup.')
    }
  }, [data])

  const productMap = useMemo(
    () => Object.fromEntries(data.products.map((p) => [p.id, p])),
    [data.products],
  )

  const addProduct = useCallback((product: Product) => {
    const next = [product, ...dataRef.current.products]
    setData((prev) => ({ ...prev, products: [product, ...prev.products] }))
    dataRef.current = { ...dataRef.current, products: next }
    return runSync(() => sync.upsertProduct(product, -1))
  }, [runSync])

  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    const existing = dataRef.current.products.find((p) => p.id === id)
    if (!existing) return Promise.resolve()
    const updated = { ...existing, ...patch }
    const next = dataRef.current.products.map((p) => (p.id === id ? updated : p))
    setData((prev) => ({ ...prev, products: next }))
    dataRef.current = { ...dataRef.current, products: next }
    return runSync(() => sync.updateProductData(updated))
  }, [runSync])

  const deleteProduct = useCallback((id: string) => {
    const next = dataRef.current.products.filter((p) => p.id !== id)
    setData((prev) => ({ ...prev, products: next }))
    dataRef.current = { ...dataRef.current, products: next }
    return runSync(() => sync.deleteProduct(id))
  }, [runSync])

  const addCategory = useCallback((category: Category) => {
    const next = [...dataRef.current.categories, category]
    setData((prev) => ({ ...prev, categories: next }))
    dataRef.current = { ...dataRef.current, categories: next }
    return runSync(() => sync.upsertCategory(category, next.length - 1))
  }, [runSync])

  const updateCategory = useCallback((slug: string, patch: Partial<Category>) => {
    const existing = dataRef.current.categories.find((c) => c.slug === slug)
    if (!existing) return Promise.resolve()
    const updated = { ...existing, ...patch }
    const idx = dataRef.current.categories.findIndex((c) => c.slug === slug)
    const next = dataRef.current.categories.map((c) => (c.slug === slug ? updated : c))
    setData((prev) => ({ ...prev, categories: next }))
    dataRef.current = { ...dataRef.current, categories: next }
    return runSync(() => sync.upsertCategory(updated, idx))
  }, [runSync])

  const deleteCategory = useCallback((slug: string) => {
    const next = dataRef.current.categories.filter((c) => c.slug !== slug)
    setData((prev) => ({ ...prev, categories: next }))
    dataRef.current = { ...dataRef.current, categories: next }
    return runSync(() => sync.deleteCategory(slug))
  }, [runSync])

  const updateSettings = useCallback((patch: Partial<StoreSettings>) => {
    const updated = { ...dataRef.current.settings, ...patch }
    setData((prev) => ({ ...prev, settings: updated }))
    return runSync(() => sync.saveSettings(updated))
  }, [runSync])

  const addInstallation = useCallback((item: InstallationProject) => {
    const next = [item, ...dataRef.current.installations]
    setData((prev) => ({ ...prev, installations: [item, ...prev.installations] }))
    dataRef.current = { ...dataRef.current, installations: next }
    return runSync(() => sync.upsertInstallation(item, -1))
  }, [runSync])

  const updateInstallation = useCallback((item: InstallationProject) => {
    const next = dataRef.current.installations.map((i) => (i.id === item.id ? item : i))
    setData((prev) => ({ ...prev, installations: next }))
    dataRef.current = { ...dataRef.current, installations: next }
    return runSync(() => sync.updateInstallation(item))
  }, [runSync])

  const deleteInstallation = useCallback((id: string) => {
    const next = dataRef.current.installations.filter((i) => i.id !== id)
    setData((prev) => ({ ...prev, installations: prev.installations.filter((i) => i.id !== id) }))
    dataRef.current = { ...dataRef.current, installations: next }
    return runSync(() => sync.deleteInstallation(id))
  }, [runSync])

  const setInstallations = useCallback((items: InstallationProject[]) => {
    setData((prev) => ({ ...prev, installations: items }))
    return runSync(() => sync.syncInstallations(items))
  }, [runSync])

  const addOrder = useCallback((order: AdminOrder) => {
    setData((prev) => ({ ...prev, orders: [order, ...prev.orders] }))
    return runSync(() => sync.upsertOrder(order))
  }, [runSync])

  const updateOrderStatus = useCallback((id: string, status: AdminOrder['status']) => {
    const existing = dataRef.current.orders.find((o) => o.id === id)
    if (!existing) return Promise.resolve()
    const updated = { ...existing, status }
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === id ? updated : o)),
    }))
    return runSync(() => sync.upsertOrder(updated))
  }, [runSync])

  const deleteOrder = useCallback((id: string) => {
    setData((prev) => ({ ...prev, orders: prev.orders.filter((o) => o.id !== id) }))
    return runSync(() => sync.deleteOrder(id))
  }, [runSync])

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
      const next: StoreData = {
        products: parsed.products,
        categories: parsed.categories,
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        installations: Array.isArray(parsed.installations) ? parsed.installations : INSTALLATIONS,
      }
      setData(next)
      void runSync(() => replaceRemoteStore(next))
      return true
    } catch {
      return false
    }
  }, [runSync])

  const resetData = useCallback(() => {
    setData(DEFAULT_STORE)
    void runSync(async () => {
      await replaceRemoteStore(DEFAULT_STORE)
    })
  }, [runSync])

  const value: StoreContextValue = {
    data,
    productMap,
    saveError,
    syncStatus,
    saving,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
    updateSettings,
    refreshAdminOrders,
    addInstallation,
    updateInstallation,
    deleteInstallation,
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
