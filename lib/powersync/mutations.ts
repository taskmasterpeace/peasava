"use client"

// PowerSync Mutation Hooks
// Hooks for creating, updating, and deleting data in PowerSync

import { useCallback } from "react"
import { usePowerSync } from "./provider"

// Generate a UUID v4
function generateId(): string {
  return crypto.randomUUID()
}

// Get current ISO timestamp
function now(): string {
  return new Date().toISOString()
}

/**
 * Generic mutation hook for executing SQL statements
 */
export function useMutation() {
  const { db } = usePowerSync()

  const execute = useCallback(
    async (sql: string, params: unknown[] = []) => {
      if (!db) {
        throw new Error("Database not initialized")
      }
      return db.execute(sql, params)
    },
    [db]
  )

  const executeTransaction = useCallback(
    async (statements: Array<{ sql: string; params?: unknown[] }>) => {
      if (!db) {
        throw new Error("Database not initialized")
      }
      return db.writeTransaction(async (tx) => {
        for (const { sql, params } of statements) {
          await tx.execute(sql, params || [])
        }
      })
    },
    [db]
  )

  return { execute, executeTransaction }
}

// ============================================================================
// Staff Mutations
// ============================================================================

export function useStaffMutations() {
  const { execute } = useMutation()

  const createStaff = useCallback(
    async (data: {
      name: string
      email: string
      role: "BCBA" | "RBT" | "Admin"
      authId?: string
      avatar?: string
    }) => {
      const id = generateId()
      const timestamp = now()

      await execute(
        `INSERT INTO staff (id, auth_id, name, email, role, avatar, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          data.authId || null,
          data.name,
          data.email,
          data.role,
          data.avatar || null,
          timestamp,
          timestamp,
        ]
      )

      return id
    },
    [execute]
  )

  const updateStaff = useCallback(
    async (id: string, data: Partial<{ name: string; email: string; role: string; avatar: string }>) => {
      const sets: string[] = []
      const params: unknown[] = []

      if (data.name !== undefined) {
        sets.push("name = ?")
        params.push(data.name)
      }
      if (data.email !== undefined) {
        sets.push("email = ?")
        params.push(data.email)
      }
      if (data.role !== undefined) {
        sets.push("role = ?")
        params.push(data.role)
      }
      if (data.avatar !== undefined) {
        sets.push("avatar = ?")
        params.push(data.avatar)
      }

      sets.push("updated_at = ?")
      params.push(now())
      params.push(id)

      await execute(`UPDATE staff SET ${sets.join(", ")} WHERE id = ?`, params)
    },
    [execute]
  )

  const deleteStaff = useCallback(
    async (id: string) => {
      await execute("DELETE FROM staff WHERE id = ?", [id])
    },
    [execute]
  )

  return { createStaff, updateStaff, deleteStaff }
}

// ============================================================================
// Client Mutations
// ============================================================================

export function useClientMutations() {
  const { execute } = useMutation()

  const createClient = useCallback(
    async (data: {
      name: string
      dateOfBirth: string
      diagnosis?: string
      insuranceProvider?: string
      archetype?: "mastery" | "stalled" | "high-variance"
    }) => {
      const id = generateId()
      const timestamp = now()

      await execute(
        `INSERT INTO clients (id, name, date_of_birth, diagnosis, insurance_provider, archetype, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          data.name,
          data.dateOfBirth,
          data.diagnosis || null,
          data.insuranceProvider || null,
          data.archetype || null,
          timestamp,
          timestamp,
        ]
      )

      return id
    },
    [execute]
  )

  const updateClient = useCallback(
    async (
      id: string,
      data: Partial<{
        name: string
        dateOfBirth: string
        diagnosis: string
        insuranceProvider: string
        archetype: string
      }>
    ) => {
      const sets: string[] = []
      const params: unknown[] = []

      if (data.name !== undefined) {
        sets.push("name = ?")
        params.push(data.name)
      }
      if (data.dateOfBirth !== undefined) {
        sets.push("date_of_birth = ?")
        params.push(data.dateOfBirth)
      }
      if (data.diagnosis !== undefined) {
        sets.push("diagnosis = ?")
        params.push(data.diagnosis)
      }
      if (data.insuranceProvider !== undefined) {
        sets.push("insurance_provider = ?")
        params.push(data.insuranceProvider)
      }
      if (data.archetype !== undefined) {
        sets.push("archetype = ?")
        params.push(data.archetype)
      }

      sets.push("updated_at = ?")
      params.push(now())
      params.push(id)

      await execute(`UPDATE clients SET ${sets.join(", ")} WHERE id = ?`, params)
    },
    [execute]
  )

  const deleteClient = useCallback(
    async (id: string) => {
      await execute("DELETE FROM clients WHERE id = ?", [id])
    },
    [execute]
  )

  return { createClient, updateClient, deleteClient }
}

// ============================================================================
// Session Mutations
// ============================================================================

export function useSessionMutations() {
  const { execute, executeTransaction } = useMutation()

  const createSession = useCallback(
    async (data: {
      clientId: string
      therapistId?: string
      therapistName?: string
      date: string
      startTime: string
      endTime?: string
      status?: "scheduled" | "in-progress" | "completed" | "cancelled"
      notes?: string
    }) => {
      const id = generateId()
      const timestamp = now()

      await execute(
        `INSERT INTO sessions (id, client_id, therapist_id, therapist_name, date, start_time, end_time, status, notes, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          data.clientId,
          data.therapistId || null,
          data.therapistName || null,
          data.date,
          data.startTime,
          data.endTime || null,
          data.status || "scheduled",
          data.notes || null,
          timestamp,
          timestamp,
        ]
      )

      return id
    },
    [execute]
  )

  const updateSession = useCallback(
    async (
      id: string,
      data: Partial<{
        endTime: string
        status: string
        notes: string
      }>
    ) => {
      const sets: string[] = []
      const params: unknown[] = []

      if (data.endTime !== undefined) {
        sets.push("end_time = ?")
        params.push(data.endTime)
      }
      if (data.status !== undefined) {
        sets.push("status = ?")
        params.push(data.status)
      }
      if (data.notes !== undefined) {
        sets.push("notes = ?")
        params.push(data.notes)
      }

      sets.push("updated_at = ?")
      params.push(now())
      params.push(id)

      await execute(`UPDATE sessions SET ${sets.join(", ")} WHERE id = ?`, params)
    },
    [execute]
  )

  const deleteSession = useCallback(
    async (id: string) => {
      await execute("DELETE FROM sessions WHERE id = ?", [id])
    },
    [execute]
  )

  return { createSession, updateSession, deleteSession }
}

// ============================================================================
// Session Target Mutations
// ============================================================================

export function useSessionTargetMutations() {
  const { execute } = useMutation()

  const recordTargetData = useCallback(
    async (data: {
      sessionId: string
      targetId: string
      targetName: string
      value: number
      trials?: number
      successfulTrials?: number
      notes?: Array<{ timestamp: string; note: string }>
    }) => {
      const id = generateId()
      const timestamp = now()

      await execute(
        `INSERT INTO session_targets (id, session_id, target_id, target_name, value, trials, successful_trials, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          data.sessionId,
          data.targetId,
          data.targetName,
          data.value,
          data.trials || null,
          data.successfulTrials || null,
          data.notes ? JSON.stringify(data.notes) : null,
          timestamp,
        ]
      )

      return id
    },
    [execute]
  )

  const updateTargetData = useCallback(
    async (
      id: string,
      data: Partial<{
        value: number
        trials: number
        successfulTrials: number
        notes: Array<{ timestamp: string; note: string }>
      }>
    ) => {
      const sets: string[] = []
      const params: unknown[] = []

      if (data.value !== undefined) {
        sets.push("value = ?")
        params.push(data.value)
      }
      if (data.trials !== undefined) {
        sets.push("trials = ?")
        params.push(data.trials)
      }
      if (data.successfulTrials !== undefined) {
        sets.push("successful_trials = ?")
        params.push(data.successfulTrials)
      }
      if (data.notes !== undefined) {
        sets.push("notes = ?")
        params.push(JSON.stringify(data.notes))
      }

      params.push(id)

      await execute(`UPDATE session_targets SET ${sets.join(", ")} WHERE id = ?`, params)
    },
    [execute]
  )

  return { recordTargetData, updateTargetData }
}

// ============================================================================
// Alert Mutations
// ============================================================================

export function useAlertMutations() {
  const { execute } = useMutation()

  const dismissAlert = useCallback(
    async (id: string, acknowledgedBy?: string) => {
      await execute(
        "UPDATE alerts SET dismissed = 1, acknowledged_by = ? WHERE id = ?",
        [acknowledgedBy || null, id]
      )
    },
    [execute]
  )

  return { dismissAlert }
}

// ============================================================================
// Message Mutations
// ============================================================================

export function useMessageMutations() {
  const { execute } = useMutation()

  const createMessage = useCallback(
    async (data: {
      clientId: string
      authorId?: string
      authorName: string
      authorRole?: string
      content: string
      pinned?: boolean
    }) => {
      const id = generateId()
      const timestamp = now()

      await execute(
        `INSERT INTO clinical_messages (id, client_id, author_id, author_name, author_role, content, pinned, read_by, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          data.clientId,
          data.authorId || null,
          data.authorName,
          data.authorRole || null,
          data.content,
          data.pinned ? 1 : 0,
          "[]",
          timestamp,
        ]
      )

      return id
    },
    [execute]
  )

  const togglePinMessage = useCallback(
    async (id: string, pinned: boolean) => {
      await execute("UPDATE clinical_messages SET pinned = ? WHERE id = ?", [
        pinned ? 1 : 0,
        id,
      ])
    },
    [execute]
  )

  return { createMessage, togglePinMessage }
}

// ============================================================================
// Calendar Event Mutations
// ============================================================================

export function useCalendarEventMutations() {
  const { execute } = useMutation()

  const createEvent = useCallback(
    async (data: {
      clientId?: string
      clientName?: string
      therapistId?: string
      therapistName?: string
      title: string
      type: "session" | "meeting" | "assessment" | "training" | "other"
      date: string
      startTime: string
      endTime: string
      location?: string
      notes?: string
      recurring?: boolean
      recurrencePattern?: string
    }) => {
      const id = generateId()
      const timestamp = now()

      await execute(
        `INSERT INTO calendar_events (id, client_id, client_name, therapist_id, therapist_name, title, type, date, start_time, end_time, location, notes, recurring, recurrence_pattern, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          data.clientId || null,
          data.clientName || null,
          data.therapistId || null,
          data.therapistName || null,
          data.title,
          data.type,
          data.date,
          data.startTime,
          data.endTime,
          data.location || null,
          data.notes || null,
          data.recurring ? 1 : 0,
          data.recurrencePattern || null,
          timestamp,
          timestamp,
        ]
      )

      return id
    },
    [execute]
  )

  const updateEvent = useCallback(
    async (
      id: string,
      data: Partial<{
        title: string
        date: string
        startTime: string
        endTime: string
        location: string
        notes: string
      }>
    ) => {
      const sets: string[] = []
      const params: unknown[] = []

      if (data.title !== undefined) {
        sets.push("title = ?")
        params.push(data.title)
      }
      if (data.date !== undefined) {
        sets.push("date = ?")
        params.push(data.date)
      }
      if (data.startTime !== undefined) {
        sets.push("start_time = ?")
        params.push(data.startTime)
      }
      if (data.endTime !== undefined) {
        sets.push("end_time = ?")
        params.push(data.endTime)
      }
      if (data.location !== undefined) {
        sets.push("location = ?")
        params.push(data.location)
      }
      if (data.notes !== undefined) {
        sets.push("notes = ?")
        params.push(data.notes)
      }

      sets.push("updated_at = ?")
      params.push(now())
      params.push(id)

      await execute(`UPDATE calendar_events SET ${sets.join(", ")} WHERE id = ?`, params)
    },
    [execute]
  )

  const deleteEvent = useCallback(
    async (id: string) => {
      await execute("DELETE FROM calendar_events WHERE id = ?", [id])
    },
    [execute]
  )

  return { createEvent, updateEvent, deleteEvent }
}
