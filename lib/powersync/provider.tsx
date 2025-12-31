"use client"

// PowerSync React Provider
// Provides PowerSync database context to React components

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from "react"
import { PowerSyncDatabase, SyncStatus } from "@powersync/web"
import { AppSchema } from "./schema"
import { SupabaseConnector, isPowerSyncConfigured } from "./connector"

// Context type definition
interface PowerSyncContextType {
  // Database instance
  db: PowerSyncDatabase | null
  // Connection status
  isConnected: boolean
  isConnecting: boolean
  isSyncing: boolean
  // Sync status details
  syncStatus: SyncStatus | null
  lastSyncedAt: Date | null
  // Pending changes count
  pendingChanges: number
  // Actions
  connect: () => Promise<void>
  disconnect: () => Promise<void>
  sync: () => Promise<void>
  // Error state
  error: Error | null
}

// Create context with default values
const PowerSyncContext = createContext<PowerSyncContextType>({
  db: null,
  isConnected: false,
  isConnecting: false,
  isSyncing: false,
  syncStatus: null,
  lastSyncedAt: null,
  pendingChanges: 0,
  connect: async () => {},
  disconnect: async () => {},
  sync: async () => {},
  error: null,
})

// Provider props
interface PowerSyncProviderProps {
  children: ReactNode
}

// Database instance (singleton)
let dbInstance: PowerSyncDatabase | null = null

/**
 * Get or create the PowerSync database instance
 */
async function getDatabase(): Promise<PowerSyncDatabase> {
  if (dbInstance) {
    return dbInstance
  }

  // Create new database instance
  dbInstance = new PowerSyncDatabase({
    schema: AppSchema,
    database: {
      dbFilename: "aba-vantage.db",
    },
  })

  return dbInstance
}

/**
 * PowerSync Provider Component
 * Wraps the app to provide PowerSync database access
 */
export function PowerSyncProvider({ children }: PowerSyncProviderProps) {
  const [db, setDb] = useState<PowerSyncDatabase | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null)
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null)
  const [pendingChanges, setPendingChanges] = useState(0)
  const [error, setError] = useState<Error | null>(null)

  // Initialize database on mount
  useEffect(() => {
    let mounted = true

    const initDb = async () => {
      try {
        const database = await getDatabase()
        if (mounted) {
          setDb(database)
        }
      } catch (err) {
        console.error("Failed to initialize PowerSync database:", err)
        if (mounted) {
          setError(err as Error)
        }
      }
    }

    initDb()

    return () => {
      mounted = false
    }
  }, [])

  // Subscribe to sync status changes
  useEffect(() => {
    if (!db) return

    const unsubscribe = db.registerListener({
      statusChanged: (status: SyncStatus) => {
        setSyncStatus(status)
        setIsConnected(status.connected)

        // Check if dataFlowStatus exists and has the expected properties
        const dataFlow = status.dataFlowStatus
        if (dataFlow) {
          setIsSyncing(Boolean(dataFlow.uploading) || Boolean(dataFlow.downloading))
        }

        if (status.lastSyncedAt) {
          setLastSyncedAt(new Date(status.lastSyncedAt))
        }
      },
    })

    return () => {
      unsubscribe?.()
    }
  }, [db])

  // Track pending changes
  useEffect(() => {
    if (!db) return

    const checkPending = async () => {
      try {
        const tx = await db.getNextCrudTransaction()
        setPendingChanges(tx?.crud.length || 0)
      } catch {
        // Ignore errors when checking pending changes
      }
    }

    // Check initially and periodically
    checkPending()
    const interval = setInterval(checkPending, 5000)

    return () => clearInterval(interval)
  }, [db])

  // Connect to PowerSync backend
  const connect = useCallback(async () => {
    if (!db || isConnecting || isConnected) return

    if (!isPowerSyncConfigured()) {
      console.warn("PowerSync not configured - skipping connection")
      return
    }

    setIsConnecting(true)
    setError(null)

    try {
      const connector = new SupabaseConnector()
      await db.connect(connector)
      setIsConnected(true)
    } catch (err) {
      console.error("Failed to connect to PowerSync:", err)
      setError(err as Error)
    } finally {
      setIsConnecting(false)
    }
  }, [db, isConnecting, isConnected])

  // Disconnect from PowerSync backend
  const disconnect = useCallback(async () => {
    if (!db || !isConnected) return

    try {
      await db.disconnect()
      setIsConnected(false)
    } catch (err) {
      console.error("Failed to disconnect from PowerSync:", err)
      setError(err as Error)
    }
  }, [db, isConnected])

  // Trigger manual sync
  const sync = useCallback(async () => {
    if (!db || !isConnected || isSyncing) return

    setIsSyncing(true)
    try {
      // Wait for any pending uploads
      await db.waitForFirstSync()
      setLastSyncedAt(new Date())
    } catch (err) {
      console.error("Sync failed:", err)
      setError(err as Error)
    } finally {
      setIsSyncing(false)
    }
  }, [db, isConnected, isSyncing])

  // Memoize context value
  const contextValue = useMemo(
    () => ({
      db,
      isConnected,
      isConnecting,
      isSyncing,
      syncStatus,
      lastSyncedAt,
      pendingChanges,
      connect,
      disconnect,
      sync,
      error,
    }),
    [
      db,
      isConnected,
      isConnecting,
      isSyncing,
      syncStatus,
      lastSyncedAt,
      pendingChanges,
      connect,
      disconnect,
      sync,
      error,
    ]
  )

  return (
    <PowerSyncContext.Provider value={contextValue}>
      {children}
    </PowerSyncContext.Provider>
  )
}

/**
 * Hook to access PowerSync context
 */
export function usePowerSync() {
  const context = useContext(PowerSyncContext)
  if (!context) {
    throw new Error("usePowerSync must be used within a PowerSyncProvider")
  }
  return context
}

/**
 * Hook to check if we're online/offline
 */
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  )

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  return isOnline
}

/**
 * Hook to get sync status summary
 */
export function useSyncStatus() {
  const { isConnected, isSyncing, lastSyncedAt, pendingChanges, error } =
    usePowerSync()
  const isOnline = useOnlineStatus()

  return {
    isOnline,
    isConnected,
    isSyncing,
    lastSyncedAt,
    pendingChanges,
    hasPendingChanges: pendingChanges > 0,
    error,
    status: !isOnline
      ? "offline"
      : isSyncing
        ? "syncing"
        : pendingChanges > 0
          ? "pending"
          : isConnected
            ? "synced"
            : "disconnected",
  }
}
