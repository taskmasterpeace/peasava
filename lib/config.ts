// =============================================================================
// APPLICATION CONFIGURATION
// =============================================================================

// -----------------------------------------------------------------------------
// DATA SOURCE CONFIGURATION
// -----------------------------------------------------------------------------
// USE_MOCK_DATA: Set to `true` for demo mode with localStorage
//                Set to `false` to use Supabase backend
// This can be overridden by NEXT_PUBLIC_USE_MOCK_DATA environment variable
// -----------------------------------------------------------------------------
export const USE_MOCK_DATA =
  process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true" ||
  (process.env.NEXT_PUBLIC_USE_MOCK_DATA === undefined && true) // Default to true for dev

// -----------------------------------------------------------------------------
// SUPABASE CONFIGURATION
// -----------------------------------------------------------------------------
// These are set via environment variables. See .env.local.example
// -----------------------------------------------------------------------------
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""

// Check if Supabase is properly configured
export const IS_SUPABASE_CONFIGURED =
  SUPABASE_URL.length > 0 && SUPABASE_ANON_KEY.length > 0

// Determine the data source
export type DataSource = "mock" | "supabase"
export const DATA_SOURCE: DataSource =
  USE_MOCK_DATA || !IS_SUPABASE_CONFIGURED ? "mock" : "supabase"

// -----------------------------------------------------------------------------
// APPLICATION SETTINGS
// -----------------------------------------------------------------------------
export const APP_NAME = "ABA Vantage"
export const APP_VERSION = "0.1.0-alpha"

// Session auto-save interval (in milliseconds)
export const AUTO_SAVE_INTERVAL = 30000 // 30 seconds

// Session time warnings (in minutes)
export const SESSION_TIME_WARNINGS = [45, 60, 90]

// Maximum undo history per target
export const MAX_UNDO_HISTORY = 10

// =============================================================================
