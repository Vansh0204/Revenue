import { createClient } from '@supabase/supabase-js'

// Browser client (lazy — safe for build time)
export function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Missing Supabase env vars. Fill in .env.local')
  return createClient(url, key)
}

// Server-side client with service role (for API routes)
export function createServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Missing Supabase server env vars. Fill in .env.local')
  return createClient(url, key)
}
