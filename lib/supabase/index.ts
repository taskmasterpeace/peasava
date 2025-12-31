// Supabase Client Exports
// Re-export all Supabase utilities from a single entry point

export { createClient as createBrowserClient, getSupabaseBrowserClient } from "./client"
export { createClient as createServerClient, createServiceClient } from "./server"
export { updateSession } from "./middleware"
export type { Database, Tables, InsertTables, UpdateTables } from "./types"
export type {
  Staff,
  Client,
  BehaviorTarget,
  Session,
  SessionTarget,
  CrisisEvent,
  Alert,
  ClinicalMessage,
  CalendarEvent,
  AIInsight,
} from "./types"
