import { corsHeaders, getClient, json } from '../_shared/admin.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  try {
    const { order } = await req.json()
    if (!order || typeof order !== 'object') return json({ error: 'Invalid order' }, 400)
    const id = String((order as { id?: unknown }).id || '').trim()
    const items = Array.isArray((order as { items?: unknown }).items) ? (order as { items: unknown[] }).items : []
    if (!/^AGS-[A-Z0-9-]+$/.test(id) || items.length === 0 || items.length > 50) return json({ error: 'Invalid order' }, 400)

    const clean = {
      id,
      createdAt: String((order as { createdAt?: unknown }).createdAt || new Date().toISOString()),
      customerName: String((order as { customerName?: unknown }).customerName || '').slice(0, 120),
      customerPhone: String((order as { customerPhone?: unknown }).customerPhone || '').slice(0, 40),
      state: String((order as { state?: unknown }).state || '').slice(0, 80),
      address: String((order as { address?: unknown }).address || '').slice(0, 240),
      note: String((order as { note?: unknown }).note || '').slice(0, 500),
      items: items.slice(0, 50).map((it) => {
        const i = (it ?? {}) as Record<string, unknown>
        return {
          id: String(i.id || '').slice(0, 80),
          name: String(i.name || '').slice(0, 160),
          quantity: Math.max(1, Math.min(999, Number(i.quantity) || 1)),
          price: Math.max(0, Number(i.price) || 0),
        }
      }),
      total: Math.max(0, Number((order as { total?: unknown }).total) || 0),
      status: 'New',
    }

    const db = getClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { error } = await db.from('orders').insert({ id: clean.id, status: 'New', data: clean, created_at: clean.createdAt })
    if (error) {
      // duplicate order id is fine for retries
      if ((error as { code?: string }).code === '23505') return json({ ok: true, duplicate: true })
      throw error
    }
    return json({ ok: true })
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : 'Failed to place order' }, 500)
  }
})
