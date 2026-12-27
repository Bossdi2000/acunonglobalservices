import { corsHeaders, getClient, json } from '../_shared/admin.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  try {
    const { id } = await req.json()
    const clean = String(id ?? '').trim()
    if (!/^AGS-[A-Za-z0-9-]{4,24}$/.test(clean)) return json({ order: null })

    const db = getClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data, error } = await db.from('orders').select('*').eq('id', clean).maybeSingle()
    if (error) throw error
    if (!data) return json({ order: null })

    const order = data.data as Record<string, unknown>
    return json({
      order: {
        id: data.id,
        status: data.status,
        createdAt: data.created_at,
        customerName: order.customerName ?? '',
        state: order.state ?? '',
        items: order.items ?? [],
        total: order.total ?? 0,
      },
    })
  } catch {
    return json({ order: null }, 500)
  }
})
