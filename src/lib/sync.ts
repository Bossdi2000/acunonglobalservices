import { supabase } from './supabase'
import { DEFAULT_SETTINGS, DEFAULT_STORE, type AdminOrder, type StoreData, type StoreSettings } from './store'
import type { Category, InstallationProject, Product } from './types'

type Row = { data: Record<string, unknown>; sort_order?: number }

function rowsToArray<T>(rows: Row[] | null | undefined): T[] {
  return (rows ?? [])
    .slice()
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((r) => r.data as unknown as T)
}

export async function fetchRemoteStore(): Promise<StoreData | null> {
  if (!supabase) return null

  const [settingsRes, categoriesRes, productsRes, ordersRes, installationsRes] = await Promise.all([
    supabase.from('settings').select('data').eq('id', 'main').maybeSingle(),
    supabase.from('categories').select('data, sort_order').order('sort_order'),
    supabase.from('products').select('data, sort_order').order('sort_order'),
    supabase.from('orders').select('data, created_at').order('created_at', { ascending: false }),
    supabase.from('installations').select('data, sort_order').order('sort_order'),
  ])

  for (const r of [settingsRes, categoriesRes, productsRes, ordersRes, installationsRes]) {
    if (r.error) throw r.error
  }

  if (!settingsRes.data) return null

  return {
    settings: { ...DEFAULT_SETTINGS, ...(settingsRes.data.data as unknown as Partial<StoreSettings>) },
    categories: rowsToArray<Category>(categoriesRes.data as Row[]),
    products: rowsToArray<Product>(productsRes.data as Row[]),
    orders: rowsToArray<AdminOrder>(ordersRes.data as Row[]),
    installations: rowsToArray<InstallationProject>(installationsRes.data as Row[]),
  }
}

export async function seedRemoteStore(data: StoreData = DEFAULT_STORE): Promise<void> {
  if (!supabase) return

  const { error: sErr } = await supabase.from('settings').upsert({ id: 'main', data: data.settings })
  if (sErr) throw sErr

  if (data.categories.length) {
    const { error } = await supabase.from('categories').upsert(
      data.categories.map((c, i) => ({ slug: c.slug, data: c, sort_order: i })),
    )
    if (error) throw error
  }
  if (data.products.length) {
    const { error } = await supabase.from('products').upsert(
      data.products.map((p, i) => ({ id: p.id, slug: p.slug, category: p.category, data: p, sort_order: i })),
    )
    if (error) throw error
  }
  if (data.orders.length) {
    const { error } = await supabase.from('orders').upsert(
      data.orders.map((o) => ({ id: o.id, status: o.status, data: o, created_at: o.createdAt })),
    )
    if (error) throw error
  }
  if (data.installations.length) {
    const { error } = await supabase.from('installations').upsert(
      data.installations.map((item, i) => ({ id: item.id, data: item, sort_order: i })),
    )
    if (error) throw error
  }
}

export async function replaceRemoteStore(data: StoreData): Promise<void> {
  if (!supabase) return

  await Promise.all([
    supabase.from('categories').delete().neq('slug', ''),
    supabase.from('products').delete().neq('id', ''),
    supabase.from('orders').delete().neq('id', ''),
    supabase.from('installations').delete().neq('id', ''),
  ])
  await seedRemoteStore(data)
}

export const sync = {
  async saveSettings(settings: StoreSettings): Promise<void> {
    if (!supabase) return
    const { error } = await supabase.from('settings').upsert({ id: 'main', data: settings })
    if (error) throw error
  },
  async upsertProduct(product: Product, sortOrder = 0): Promise<void> {
    if (!supabase) return
    const { error } = await supabase.from('products').upsert({
      id: product.id,
      slug: product.slug,
      category: product.category,
      data: product,
      sort_order: sortOrder,
    })
    if (error) throw error
  },
  async updateProductData(product: Product): Promise<void> {
    if (!supabase) return
    const { error } = await supabase
      .from('products')
      .update({ slug: product.slug, category: product.category, data: product, updated_at: new Date().toISOString() })
      .eq('id', product.id)
    if (error) throw error
  },
  async deleteProduct(id: string): Promise<void> {
    if (!supabase) return
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) throw error
  },
  async upsertCategory(category: Category, sortOrder = 0): Promise<void> {
    if (!supabase) return
    const { error } = await supabase.from('categories').upsert({
      slug: category.slug,
      data: category,
      sort_order: sortOrder,
    })
    if (error) throw error
  },
  async deleteCategory(slug: string): Promise<void> {
    if (!supabase) return
    const { error } = await supabase.from('categories').delete().eq('slug', slug)
    if (error) throw error
  },
  async upsertOrder(order: AdminOrder): Promise<void> {
    if (!supabase) return
    const { error } = await supabase.from('orders').upsert({
      id: order.id,
      status: order.status,
      data: order,
      created_at: order.createdAt,
    })
    if (error) throw error
  },
  async deleteOrder(id: string): Promise<void> {
    if (!supabase) return
    const { error } = await supabase.from('orders').delete().eq('id', id)
    if (error) throw error
  },
  async upsertInstallation(item: InstallationProject, sortOrder = -1): Promise<void> {
    if (!supabase) return
    const { error } = await supabase.from('installations').upsert({
      id: item.id,
      data: item,
      sort_order: sortOrder,
    })
    if (error) throw error
  },
  async deleteInstallation(id: string): Promise<void> {
    if (!supabase) return
    const { error } = await supabase.from('installations').delete().eq('id', id)
    if (error) throw error
  },
  async syncInstallations(items: InstallationProject[]): Promise<void> {
    if (!supabase) return
    const client = supabase
    const { data: existing, error: readErr } = await client.from('installations').select('id')
    if (readErr) throw readErr
    const keep = new Set(items.map((i) => i.id))
    const removed = ((existing ?? []) as { id: string }[]).map((r) => r.id).filter((id) => !keep.has(id))
    if (removed.length) {
      const { error } = await client.from('installations').delete().in('id', removed)
      if (error) throw error
    }
    if (items.length) {
      const { error } = await client.from('installations').upsert(
        items.map((item, i) => ({ id: item.id, data: item, sort_order: i })),
      )
      if (error) throw error
    }
  },
}

export function subscribeRemote(onChange: () => void): () => void {
  const client = supabase
  if (!client) return () => {}
  const tables = ['settings', 'categories', 'products', 'orders', 'installations']
  const channel = client.channel('ags-store-sync')
  for (const table of tables) {
    channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => onChange())
  }
  channel.subscribe()
  return () => {
    void client.removeChannel(channel)
  }
}
