import { corsHeaders, getClient, json, verifyToken } from '../_shared/admin.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  try {
    const auth = req.headers.get('authorization') || ''
    const token = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : ''
    const secret = Deno.env.get('ADMIN_JWT_SECRET')!
    if (!token || !(await verifyToken(token, secret))) return json({ error: 'Admin session expired' }, 401)

    const { action, payload } = await req.json()
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const db = getClient(supabaseUrl, serviceRoleKey)

    const check = (error: { message: string } | null) => {
      if (error) throw error
    }

    switch (action) {
      case 'get_orders': {
        const { data, error } = await db.from('orders').select('*').order('created_at', { ascending: false })
        check(error)
        return json({ orders: data ?? [] })
      }
      case 'upsert_product': {
        const { product, sortOrder } = payload
        const { data, error } = await db.from('products').upsert({ id: product.id, slug: product.slug, category: product.category, data: product, sort_order: sortOrder ?? 0 }).select('id')
        check(error)
        return json({ ok: true, rows: data ?? [] })
      }
      case 'update_product_data': {
        const { product } = payload
        const { data, error } = await db.from('products').update({ slug: product.slug, category: product.category, data: product, updated_at: new Date().toISOString() }).eq('id', product.id).select('id')
        check(error)
        if (!data?.length) return json({ error: 'Product not found' }, 404)
        return json({ ok: true, rows: data })
      }
      case 'delete_product': {
        const { data, error } = await db.from('products').delete().eq('id', payload.id).select('id')
        check(error)
        if (!data?.length) return json({ error: 'Product not found' }, 404)
        return json({ ok: true, rows: data })
      }
      case 'upsert_category': {
        const { category, sortOrder } = payload
        const { data, error } = await db.from('categories').upsert({ slug: category.slug, data: category, sort_order: sortOrder ?? 0 }).select('slug, sort_order')
        check(error)
        return json({ ok: true, rows: data ?? [] })
      }
      case 'update_category': {
        const { category, sortOrder, slug } = payload
        const { data, error } = await db.from('categories').update({ data: category, sort_order: sortOrder ?? 0, updated_at: new Date().toISOString() }).eq('slug', slug).select('slug')
        check(error)
        if (!data?.length) return json({ error: 'Category not found' }, 404)
        return json({ ok: true, rows: data })
      }
      case 'delete_category': {
        const { data, error } = await db.from('categories').delete().eq('slug', payload.slug).select('slug')
        check(error)
        if (!data?.length) return json({ error: 'Category not found' }, 404)
        return json({ ok: true, rows: data })
      }
      case 'save_settings': {
        const { data: existing, error: readErr } = await db.from('settings').select('data').eq('id', 'main').maybeSingle()
        check(readErr)
        const current = (existing?.data as Record<string, unknown>) ?? {}
        const incoming = payload.settings as Record<string, unknown>
        const next = { ...current, ...incoming }
        if (!incoming.adminPin) next.adminPin = current.adminPin ?? '1234'
        const { data: up, error: upErr } = await db.from('settings').upsert({ id: 'main', data: next, updated_at: new Date().toISOString() }).select('id, updated_at').maybeSingle()
        check(upErr)
        return json({ ok: true, id: up?.id ?? null, updated_at: up?.updated_at ?? null })
      }
      case 'upsert_installation': {
        const { item, sortOrder } = payload
        const { data, error } = await db.from('installations').upsert({ id: item.id, data: item, sort_order: sortOrder ?? -1 }).select('id')
        check(error)
        return json({ ok: true, rows: data ?? [] })
      }
      case 'update_installation': {
        const { item } = payload
        const { data, error } = await db.from('installations').update({ data: item }).eq('id', item.id).select('id')
        check(error)
        if (!data?.length) return json({ error: 'Installation not found' }, 404)
        return json({ ok: true, rows: data })
      }
      case 'delete_installation': {
        const { data, error } = await db.from('installations').delete().eq('id', payload.id).select('id')
        check(error)
        if (!data?.length) return json({ error: 'Installation not found' }, 404)
        return json({ ok: true, rows: data })
      }
      case 'sync_installations': {
        const items = payload.items ?? []
        const { data: existing, error: readErr } = await db.from('installations').select('id')
        check(readErr)
        const keep = new Set(items.map((i: { id: string }) => i.id))
        const removed = ((existing ?? []) as { id: string }[]).map((r) => r.id).filter((id) => !keep.has(id))
        if (removed.length) check(await db.from('installations').delete().in('id', removed).error)
        if (items.length) check(await db.from('installations').upsert(items.map((item: Record<string, unknown>, i: number) => ({ id: item.id, data: item, sort_order: i }))).error)
        return json({ ok: true })
      }
      case 'upsert_order': {
        const { order } = payload
        const { data, error } = await db.from('orders').upsert({ id: order.id, status: order.status ?? 'New', data: order, created_at: order.createdAt ?? new Date().toISOString() }).select('id')
        check(error)
        return json({ ok: true, rows: data ?? [] })
      }
      case 'delete_order': {
        const { data, error } = await db.from('orders').delete().eq('id', payload.id).select('id')
        check(error)
        if (!data?.length) return json({ error: 'Order not found' }, 404)
        return json({ ok: true, rows: data })
      }
      case 'seed_store': {
        const store = payload.data
        const { data: current, error: readErr } = await db.from('settings').select('id').maybeSingle()
        check(readErr)
        if (current) return json({ ok: true, seeded: false })
        check(await db.from('settings').upsert({ id: 'main', data: store.settings }).error)
        if (store.categories?.length) check(await db.from('categories').upsert(store.categories.map((c: Record<string, unknown>, i: number) => ({ slug: c.slug, data: c, sort_order: i }))).error)
        if (store.products?.length) check(await db.from('products').upsert(store.products.map((p: Record<string, unknown>, i: number) => ({ id: p.id, slug: p.slug, category: p.category, data: p, sort_order: i }))).error)
        if (store.installations?.length) check(await db.from('installations').upsert(store.installations.map((it: Record<string, unknown>, i: number) => ({ id: it.id, data: it, sort_order: i }))).error)
        return json({ ok: true, seeded: true })
      }
      case 'replace_store': {
        const store = payload.data
        await Promise.all([
          db.from('categories').delete().neq('slug', ''),
          db.from('products').delete().neq('id', ''),
          db.from('orders').delete().neq('id', ''),
          db.from('installations').delete().neq('id', ''),
        ].map(async (p) => check((await p).error)))
        const { data: existingSettings, error: settingsErr } = await db.from('settings').select('data').eq('id', 'main').maybeSingle()
        check(settingsErr)
        const currentSettings = (existingSettings?.data as Record<string, unknown>) ?? {}
        const nextSettings = { ...store.settings }
        if (!nextSettings.adminPin) nextSettings.adminPin = currentSettings.adminPin ?? '1234'
        check(await db.from('settings').upsert({ id: 'main', data: nextSettings }).error)
        if (store.categories?.length) check(await db.from('categories').upsert(store.categories.map((c: Record<string, unknown>, i: number) => ({ slug: c.slug, data: c, sort_order: i }))).error)
        if (store.products?.length) check(await db.from('products').upsert(store.products.map((p: Record<string, unknown>, i: number) => ({ id: p.id, slug: p.slug, category: p.category, data: p, sort_order: i }))).error)
        if (store.orders?.length) check(await db.from('orders').upsert(store.orders.map((o: Record<string, unknown>) => ({ id: o.id, status: o.status ?? 'New', data: o, created_at: o.createdAt ?? new Date().toISOString() }))).error)
        if (store.installations?.length) check(await db.from('installations').upsert(store.installations.map((it: Record<string, unknown>, i: number) => ({ id: it.id, data: it, sort_order: i }))).error)
        return json({ ok: true })
      }
      default:
        return json({ error: 'Unknown action' }, 400)
    }
  } catch (e) {
    const message = e && typeof e === 'object' && 'message' in e ? String(e.message) : String(e)
    return json({ error: message || 'Admin action failed' }, 500)
  }
})
