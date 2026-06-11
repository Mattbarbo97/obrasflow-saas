import { createClient } from '@supabase/supabase-js'

// Usar apenas em API routes (server-side) — nunca expor no cliente
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)
