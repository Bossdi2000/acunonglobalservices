import { corsHeaders, equal, getAdminPin, issueToken, json } from '../_shared/admin.ts'

const attempts = new Map<string, { count: number; reset: number }>()

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  const now = Date.now()
  const entry = attempts.get(ip) ?? { count: 0, reset: now + 60_000 }
  if (entry.reset < now) {
    entry.count = 0
    entry.reset = now + 60_000
  }
  entry.count += 1
  attempts.set(ip, entry)
  if (entry.count > 15) return json({ error: 'Too many attempts. Try again in a minute.' }, 429)

  try {
    const { pin } = await req.json()
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const secret = Deno.env.get('ADMIN_JWT_SECRET')!
    const expected = await getAdminPin(supabaseUrl, serviceRoleKey)
    if (!equal(String(pin ?? ''), expected)) return json({ error: 'Wrong PIN' }, 401)
    return json({ token: await issueToken(secret) })
  } catch {
    return json({ error: 'Admin login failed' }, 500)
  }
})
