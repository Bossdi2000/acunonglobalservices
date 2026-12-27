import { createClient } from 'jsr:@supabase/supabase-js@2'

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

export function equal(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

export function getClient(supabaseUrl: string, serviceRoleKey: string) {
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

export async function getAdminPin(supabaseUrl: string, serviceRoleKey: string): Promise<string> {
  const client = getClient(supabaseUrl, serviceRoleKey)
  const { data, error } = await client.from('settings').select('data').eq('id', 'main').maybeSingle()
  if (error) throw error
  const pin = (data?.data as { adminPin?: unknown } | null)?.adminPin
  return String(pin || '1234')
}

async function hmac(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message))
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function issueToken(secret: string): Promise<string> {
  const exp = String(Math.floor(Date.now() / 1000) + 12 * 3600)
  const message = `ags-admin.${exp}`
  return `${exp}.${await hmac(message, secret)}`
}

export async function verifyToken(token: string, secret: string): Promise<boolean> {
  const parts = token.split('.')
  if (parts.length !== 2) return false
  const [exp, sig] = parts
  if (!/^\d+$/.test(exp) || !/^[a-f0-9]{64}$/.test(sig)) return false
  if (Number(exp) < Math.floor(Date.now() / 1000)) return false
  const expected = await hmac(`ags-admin.${exp}`, secret)
  return equal(sig, expected)
}
