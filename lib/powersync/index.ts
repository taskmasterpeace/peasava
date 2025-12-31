// PowerSync Module Exports
// Re-export all PowerSync utilities from a single entry point

// Schema and types
export { AppSchema } from "./schema"
export type {
  Database,
  StaffRecord,
  ClientRecord,
  BehaviorTargetRecord,
  SessionRecord,
  SessionTargetRecord,
  CrisisEventRecord,
  AlertRecord,
  ClinicalMessageRecord,
  CalendarEventRecord,
  AIInsightRecord,
} from "./schema"

// Connector
export { SupabaseConnector, isPowerSyncConfigured, getPowerSyncStatus } from "./connector"

// Provider and context hooks
export {
  PowerSyncProvider,
  usePowerSync,
  useOnlineStatus,
  useSyncStatus,
} from "./provider"

// Query hooks
export {
  useQuery,
  useStaff,
  useStaffById,
  useClients,
  useClientById,
  useClientsByStaff,
  useTargetsByClient,
  useActiveTargetsByClient,
  useSessionsByClient,
  useSessionsByDateRange,
  useSessionTargets,
  useCrisisEventsBySession,
  useAlertsByClient,
  useActiveAlerts,
  useMessagesByClient,
  useCalendarEvents,
  useCalendarEventsByDate,
  useInsightsByClient,
  useProgressData,
} from "./hooks"

// Mutation hooks
export {
  useMutation,
  useStaffMutations,
  useClientMutations,
  useSessionMutations,
  useSessionTargetMutations,
  useAlertMutations,
  useMessageMutations,
  useCalendarEventMutations,
} from "./mutations"
