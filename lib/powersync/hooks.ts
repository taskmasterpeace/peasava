"use client"

// PowerSync Query Hooks
// Reactive hooks for querying the local PowerSync database

import { useEffect, useState, useCallback } from "react"
import { usePowerSync } from "./provider"
import type {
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

/**
 * Generic hook for watching a PowerSync query
 * Automatically re-renders when data changes
 */
export function useQuery<T>(
  query: string,
  params: unknown[] = []
): { data: T[]; loading: boolean; error: Error | null; refresh: () => void } {
  const { db } = usePowerSync()
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchData = useCallback(async () => {
    if (!db) return

    try {
      setLoading(true)
      const result = await db.getAll<T>(query, params)
      setData(result)
      setError(null)
    } catch (err) {
      console.error("Query failed:", err)
      setError(err as Error)
    } finally {
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, query, JSON.stringify(params)])

  useEffect(() => {
    fetchData()

    // Set up polling for changes (PowerSync watch API varies by version)
    // In production, use PowerSync's reactive queries
    const pollInterval = setInterval(() => {
      if (db) {
        fetchData()
      }
    }, 5000) // Poll every 5 seconds

    return () => {
      clearInterval(pollInterval)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, fetchData])

  return { data, loading, error, refresh: fetchData }
}

// ============================================================================
// Table-specific hooks
// ============================================================================

/**
 * Get all staff members
 */
export function useStaff() {
  return useQuery<StaffRecord>("SELECT * FROM staff ORDER BY name")
}

/**
 * Get a single staff member by ID
 */
export function useStaffById(id: string) {
  const { data, ...rest } = useQuery<StaffRecord>(
    "SELECT * FROM staff WHERE id = ?",
    [id]
  )
  return { staff: data[0] || null, ...rest }
}

/**
 * Get all clients
 */
export function useClients() {
  return useQuery<ClientRecord>("SELECT * FROM clients ORDER BY name")
}

/**
 * Get a single client by ID
 */
export function useClientById(id: string) {
  const { data, ...rest } = useQuery<ClientRecord>(
    "SELECT * FROM clients WHERE id = ?",
    [id]
  )
  return { client: data[0] || null, ...rest }
}

/**
 * Get clients assigned to a staff member
 */
export function useClientsByStaff(staffId: string) {
  return useQuery<ClientRecord>(
    `SELECT c.* FROM clients c
     INNER JOIN staff_clients sc ON c.id = sc.client_id
     WHERE sc.staff_id = ?
     ORDER BY c.name`,
    [staffId]
  )
}

/**
 * Get behavior targets for a client
 */
export function useTargetsByClient(clientId: string) {
  return useQuery<BehaviorTargetRecord>(
    "SELECT * FROM behavior_targets WHERE client_id = ? ORDER BY name",
    [clientId]
  )
}

/**
 * Get active targets for a client
 */
export function useActiveTargetsByClient(clientId: string) {
  return useQuery<BehaviorTargetRecord>(
    "SELECT * FROM behavior_targets WHERE client_id = ? AND status = 'active' ORDER BY name",
    [clientId]
  )
}

/**
 * Get sessions for a client
 */
export function useSessionsByClient(clientId: string) {
  return useQuery<SessionRecord>(
    "SELECT * FROM sessions WHERE client_id = ? ORDER BY date DESC, start_time DESC",
    [clientId]
  )
}

/**
 * Get sessions for a date range
 */
export function useSessionsByDateRange(startDate: string, endDate: string) {
  return useQuery<SessionRecord>(
    "SELECT * FROM sessions WHERE date >= ? AND date <= ? ORDER BY date, start_time",
    [startDate, endDate]
  )
}

/**
 * Get session targets for a session
 */
export function useSessionTargets(sessionId: string) {
  return useQuery<SessionTargetRecord>(
    "SELECT * FROM session_targets WHERE session_id = ?",
    [sessionId]
  )
}

/**
 * Get crisis events for a session
 */
export function useCrisisEventsBySession(sessionId: string) {
  return useQuery<CrisisEventRecord>(
    "SELECT * FROM crisis_events WHERE session_id = ? ORDER BY start_time",
    [sessionId]
  )
}

/**
 * Get active alerts for a client
 */
export function useAlertsByClient(clientId: string) {
  return useQuery<AlertRecord>(
    "SELECT * FROM alerts WHERE client_id = ? AND dismissed = 0 ORDER BY created_at DESC",
    [clientId]
  )
}

/**
 * Get all active alerts
 */
export function useActiveAlerts() {
  return useQuery<AlertRecord>(
    "SELECT * FROM alerts WHERE dismissed = 0 ORDER BY priority DESC, created_at DESC"
  )
}

/**
 * Get clinical messages for a client
 */
export function useMessagesByClient(clientId: string) {
  return useQuery<ClinicalMessageRecord>(
    "SELECT * FROM clinical_messages WHERE client_id = ? ORDER BY created_at DESC",
    [clientId]
  )
}

/**
 * Get calendar events for a date range
 */
export function useCalendarEvents(startDate?: string, endDate?: string) {
  if (startDate && endDate) {
    return useQuery<CalendarEventRecord>(
      "SELECT * FROM calendar_events WHERE date >= ? AND date <= ? ORDER BY date, start_time",
      [startDate, endDate]
    )
  }
  return useQuery<CalendarEventRecord>(
    "SELECT * FROM calendar_events ORDER BY date, start_time"
  )
}

/**
 * Get calendar events for a specific date
 */
export function useCalendarEventsByDate(date: string) {
  return useQuery<CalendarEventRecord>(
    "SELECT * FROM calendar_events WHERE date = ? ORDER BY start_time",
    [date]
  )
}

/**
 * Get AI insights for a client
 */
export function useInsightsByClient(clientId: string) {
  return useQuery<AIInsightRecord>(
    "SELECT * FROM ai_insights WHERE client_id = ? AND dismissed = 0 ORDER BY created_at DESC",
    [clientId]
  )
}

/**
 * Get progress data for graphing (session targets over time)
 */
export function useProgressData(clientId: string, targetId?: string) {
  const query = targetId
    ? `SELECT st.*, s.date, s.therapist_name
       FROM session_targets st
       INNER JOIN sessions s ON st.session_id = s.id
       WHERE s.client_id = ? AND st.target_id = ?
       ORDER BY s.date ASC`
    : `SELECT st.*, s.date, s.therapist_name
       FROM session_targets st
       INNER JOIN sessions s ON st.session_id = s.id
       WHERE s.client_id = ?
       ORDER BY s.date ASC`

  const params = targetId ? [clientId, targetId] : [clientId]

  return useQuery<SessionTargetRecord & { date: string; therapist_name: string }>(
    query,
    params
  )
}
