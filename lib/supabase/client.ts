
import { createBrowserClient } from '@supabase/ssr'

export const createClient = () =>
  createBrowserClient(
    '/supabase-proxy',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
