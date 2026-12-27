import { corsHeaders, getClient, json } from '../_shared/admin.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'GET') return json({ error: 'Method not allowed' }, 405)

  try {
    const db = getClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data, error } = await db.from('settings').select('data').eq('id', 'main').maybeSingle()
    if (error) throw error
    const settings = { ...((data?.data as Record<string, unknown>) ?? {}) }
    const adminPinSet = Boolean(settings.adminPin)
    delete settings.adminPin
    return json({ data: settings, adminPinSet })
  } catch {
    return json({ error: 'Failed to load settings' }, 500)
  }
})
