import { supabase } from './supabase'
import { DEFAULT_SETTINGS, DEFAULT_STORE, type AdminOrder, type StoreData, type StoreSettings } from './store'
import type { Category, InstallationProject, Product } from './types'

type Row = { data: Record<string, unknown>; sort_order?: number; created_at?: string; status?: string; id?: string }

export const ADMIN_TOKEN_KEY = 'ags_admin_token'

export function getAdminToken(): string {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

function fnUrl(path: string): string {
  return `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${path}`
}

async function fnRequest<T>(path: string, body?: unknown, token = ''): Promise<T> {
  const headers: Record<string, string> = {
    apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
  }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(fnUrl(path), {
    method: body === undefined ? 'GET' : 'POST',
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`)
  return json as T
}

async function adminInvoke(action: string, payload?: unknown): Promise<void> {
  if (!supabase) return
  const token = getAdminToken()
  if (!token) throw new Error('Admin session expired. Unlock again.')
  await fnRequest('admin-action', { action, payload }, token)
}

export async function verifyAdminPin(pin: string): Promise<string> {
  const { token } = await fnRequest<{ token: string }>('admin-auth', { pin })
  return token
}

export async function fetchAdminOrders(): Promise<AdminOrder[]> {
  if (!supabase || !getAdminToken()) return []
  const { orders } = await fnRequest<{ orders: Row[] }>('admin-action', { action: 'get_orders' }, getAdminToken())
  return (orders ?? []).map((r) => ({
    ...(r.data as unknown as AdminOrder),
    id: String(r.id ?? (r.data as { id?: string }).id ?? ''),
    status: (r.status as AdminOrder['status']) ?? 'New',
    createdAt: String(r.created_at ?? (r.data as { createdAt?: string }).createdAt ?? ''),
  }))
}

export type TrackedOrder = {
  id: string
  status: string
  createdAt: string
  customerName: string
  state: string
  items: AdminOrder['items']
  total: number
}

export async function lookupOrderStatus(id: string): Promise<TrackedOrder | null> {
  if (!supabase) return null
  const { order } = await fnRequest<{ order: TrackedOrder | null }>('track-order', { id })
  return order
}

export async function placeOrder(order: AdminOrder): Promise<void> {
  if (!supabase) return
  await fnRequest('place-order', { order })
}

function rowsToArray<T>(rows: Row[] | null | undefined): T[] {
  return (rows ?? [])
    .slice()
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((r) => r.data as unknown as T)
}

export async function fetchRemoteStore(): Promise<StoreData | null> {
  if (!supabase) return null

  const [settingsRes, categoriesRes, productsRes, installationsRes] = await Promise.all([
    fnRequest<{ data: Partial<StoreSettings> | null }>('public-settings'),
    supabase.from('categories').select('data, sort_order').order('sort_order'),
    supabase.from('products').select('data, sort_order').order('sort_order'),
    supabase.from('installations').select('data, sort_order').order('sort_order'),
  ])

  for (const r of [categoriesRes, productsRes, installationsRes]) {
    if (r.error) throw r.error
  }

  if (!settingsRes.data) return null

  return {
    settings: { ...DEFAULT_SETTINGS, ...settingsRes.data },
    categories: rowsToArray<Category>(categoriesRes.data as Row[]),
    products: rowsToArray<Product>(productsRes.data as Row[]),
    orders: [],
    installations: rowsToArray<InstallationProject>(installationsRes.data as Row[]),
  }
}

export async function seedRemoteStore(data: StoreData = DEFAULT_STORE): Promise<void> {
  if (!supabase) return
  await adminInvoke('seed_store', { data })
}

export async function replaceRemoteStore(data: StoreData): Promise<void> {
  if (!supabase) return
  await adminInvoke('replace_store', { data })
}

export const sync = {
  async saveSettings(settings: StoreSettings): Promise<void> {
    await adminInvoke('save_settings', { settings })
  },
  async upsertProduct(product: Product, sortOrder = 0): Promise<void> {
    await adminInvoke('upsert_product', { product, sortOrder })
  },
  async updateProductData(product: Product): Promise<void> {
    await adminInvoke('update_product_data', { product })
  },
  async deleteProduct(id: string): Promise<void> {
    await adminInvoke('delete_product', { id })
  },
  async upsertCategory(category: Category, sortOrder = 0): Promise<void> {
    await adminInvoke('upsert_category', { category, sortOrder })
  },
  async deleteCategory(slug: string): Promise<void> {
    await adminInvoke('delete_category', { slug })
  },
  async upsertOrder(order: AdminOrder): Promise<void> {
    await adminInvoke('upsert_order', { order })
  },
  async deleteOrder(id: string): Promise<void> {
    await adminInvoke('delete_order', { id })
  },
  async upsertInstallation(item: InstallationProject, sortOrder = -1): Promise<void> {
    await adminInvoke('upsert_installation', { item, sortOrder })
  },
  async updateInstallation(item: InstallationProject): Promise<void> {
    await adminInvoke('update_installation', { item })
  },
  async deleteInstallation(id: string): Promise<void> {
    await adminInvoke('delete_installation', { id })
  },
  async syncInstallations(items: InstallationProject[]): Promise<void> {
    await adminInvoke('sync_installations', { items })
  },
}

export function subscribeRemote(onChange: () => void): () => void {
  const client = supabase
  if (!client) return () => {}
  const tables = ['categories', 'products', 'installations']
  const channel = client.channel('ags-store-sync')
  for (const table of tables) {
    channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => onChange())
  }
  channel.subscribe()
  return () => {
    void client.removeChannel(channel)
  }
}
