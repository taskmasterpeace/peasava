// Supabase Browser Client
// Use this in Client Components ("use client")

import { createBrowserClient } from "@supabase/ssr"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "./types"
import { USE_MOCK_DATA } from "@/lib/config"

// Export the typed client type for reuse
export type TypedSupabaseClient = SupabaseClient<Database>

export function createClient(): TypedSupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // Don't create client if in mock mode or credentials missing
  if (USE_MOCK_DATA || !url || !key) {
    return null
  }

  return createBrowserClient<Database>(url, key)
}

// Singleton instance for browser
let browserClient: TypedSupabaseClient | null = null

export function getSupabaseBrowserClient(): TypedSupabaseClient | null {
  // In mock mode, don't create a client
  if (USE_MOCK_DATA) {
    return null
  }

  if (!browserClient) {
    browserClient = createClient()
  }
  return browserClient
}
