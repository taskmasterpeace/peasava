// PowerSync Supabase Connector
// Handles authentication and backend connection for sync

import {
  AbstractPowerSyncDatabase,
  CrudEntry,
  PowerSyncBackendConnector,
  UpdateType,
} from "@powersync/web"
import { getSupabaseBrowserClient, TypedSupabaseClient } from "@/lib/supabase/client"
import { SUPABASE_URL, USE_MOCK_DATA } from "@/lib/config"

// PowerSync service URL (self-hosted or cloud)
// For self-hosted, this would be your PowerSync service endpoint
const POWERSYNC_URL = process.env.NEXT_PUBLIC_POWERSYNC_URL || ""

export class SupabaseConnector implements PowerSyncBackendConnector {
  private supabase: TypedSupabaseClient | null

  constructor() {
    this.supabase = USE_MOCK_DATA ? null : getSupabaseBrowserClient()
  }

  /**
   * Get credentials for PowerSync authentication
   * Returns the Supabase JWT token for authentication
   */
  async fetchCredentials() {
    if (!this.supabase) {
      throw new Error("Supabase not configured - running in mock mode")
    }

    const {
      data: { session },
    } = await this.supabase.auth.getSession()

    if (!session) {
      throw new Error("Not authenticated - please sign in")
    }

    return {
      endpoint: POWERSYNC_URL,
      token: session.access_token,
      expiresAt: session.expires_at
        ? new Date(session.expires_at * 1000)
        : undefined,
    }
  }

  /**
   * Upload local changes to Supabase
   * Called when there are pending local changes to sync
   */
  async uploadData(database: AbstractPowerSyncDatabase): Promise<void> {
    const transaction = await database.getNextCrudTransaction()

    if (!transaction) {
      return
    }

    try {
      // Process each CRUD operation
      for (const op of transaction.crud) {
        await this.processCrudEntry(op)
      }

      // Mark transaction as complete
      await transaction.complete()
    } catch (error) {
      console.error("Upload failed:", error)
      throw error
    }
  }

  /**
   * Process a single CRUD entry and apply to Supabase
   */
  private async processCrudEntry(entry: CrudEntry): Promise<void> {
    const { table, op, opData } = entry

    switch (op) {
      case UpdateType.PUT:
        // Insert or upsert
        await this.handlePut(table, entry.id, opData)
        break

      case UpdateType.PATCH:
        // Update existing record
        await this.handlePatch(table, entry.id, opData)
        break

      case UpdateType.DELETE:
        // Delete record
        await this.handleDelete(table, entry.id)
        break
    }
  }

  /**
   * Handle PUT (insert/upsert) operations
   */
  private async handlePut(
    table: string,
    id: string,
    data: Record<string, unknown> | undefined
  ): Promise<void> {
    if (!data || !this.supabase) return

    const record = { ...data, id }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (this.supabase.from(table) as any).upsert(record, {
      onConflict: "id",
    })

    if (error) {
      throw new Error(`Failed to upsert ${table}: ${error.message}`)
    }
  }

  /**
   * Handle PATCH (update) operations
   */
  private async handlePatch(
    table: string,
    id: string,
    data: Record<string, unknown> | undefined
  ): Promise<void> {
    if (!data || !this.supabase) return

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (this.supabase.from(table) as any)
      .update(data)
      .eq("id", id)

    if (error) {
      throw new Error(`Failed to update ${table}: ${error.message}`)
    }
  }

  /**
   * Handle DELETE operations
   */
  private async handleDelete(table: string, id: string): Promise<void> {
    if (!this.supabase) return

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (this.supabase.from(table) as any)
      .delete()
      .eq("id", id)

    if (error) {
      throw new Error(`Failed to delete from ${table}: ${error.message}`)
    }
  }
}

/**
 * Check if PowerSync is configured
 */
export function isPowerSyncConfigured(): boolean {
  return Boolean(POWERSYNC_URL && SUPABASE_URL && !USE_MOCK_DATA)
}

/**
 * Get PowerSync configuration status
 */
export function getPowerSyncStatus(): {
  configured: boolean
  powersyncUrl: string
  supabaseUrl: string
} {
  return {
    configured: isPowerSyncConfigured(),
    powersyncUrl: POWERSYNC_URL,
    supabaseUrl: SUPABASE_URL,
  }
}
