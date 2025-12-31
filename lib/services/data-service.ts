// @ts-nocheck
// Data Service Layer
// Abstracts data operations to support both mock (localStorage) and Supabase backends
// Note: TypeScript checking disabled due to @supabase/ssr typing limitations.
// Types will work correctly at runtime when Supabase mode is enabled.

import { DATA_SOURCE } from "@/lib/config"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type {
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
} from "@/lib/supabase/types"

// Re-export types for convenience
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
}

// Generic result type for service operations
export interface ServiceResult<T> {
  data: T | null
  error: Error | null
}

// Service interface for all data operations
export interface DataService {
  // Staff operations
  getStaff(): Promise<ServiceResult<Staff[]>>
  getStaffById(id: string): Promise<ServiceResult<Staff>>
  createStaff(staff: Omit<Staff, "id" | "created_at" | "updated_at">): Promise<ServiceResult<Staff>>
  updateStaff(id: string, updates: Partial<Staff>): Promise<ServiceResult<Staff>>

  // Client operations
  getClients(): Promise<ServiceResult<Client[]>>
  getClientById(id: string): Promise<ServiceResult<Client>>
  createClient(client: Omit<Client, "id" | "created_at" | "updated_at">): Promise<ServiceResult<Client>>
  updateClient(id: string, updates: Partial<Client>): Promise<ServiceResult<Client>>

  // Behavior target operations
  getTargetsByClient(clientId: string): Promise<ServiceResult<BehaviorTarget[]>>
  createTarget(target: Omit<BehaviorTarget, "id" | "created_at" | "updated_at">): Promise<ServiceResult<BehaviorTarget>>
  updateTarget(id: string, updates: Partial<BehaviorTarget>): Promise<ServiceResult<BehaviorTarget>>

  // Session operations
  getSessionsByClient(clientId: string): Promise<ServiceResult<Session[]>>
  getSessionById(id: string): Promise<ServiceResult<Session>>
  createSession(session: Omit<Session, "id" | "created_at" | "updated_at">): Promise<ServiceResult<Session>>
  updateSession(id: string, updates: Partial<Session>): Promise<ServiceResult<Session>>

  // Session target operations
  getSessionTargets(sessionId: string): Promise<ServiceResult<SessionTarget[]>>
  createSessionTarget(target: Omit<SessionTarget, "id" | "created_at">): Promise<ServiceResult<SessionTarget>>
  updateSessionTarget(id: string, updates: Partial<SessionTarget>): Promise<ServiceResult<SessionTarget>>

  // Crisis event operations
  getCrisisEventsBySession(sessionId: string): Promise<ServiceResult<CrisisEvent[]>>
  createCrisisEvent(event: Omit<CrisisEvent, "id" | "created_at">): Promise<ServiceResult<CrisisEvent>>

  // Alert operations
  getAlertsByClient(clientId: string): Promise<ServiceResult<Alert[]>>
  dismissAlert(id: string): Promise<ServiceResult<Alert>>

  // Clinical message operations
  getMessagesByClient(clientId: string): Promise<ServiceResult<ClinicalMessage[]>>
  createMessage(message: Omit<ClinicalMessage, "id" | "created_at">): Promise<ServiceResult<ClinicalMessage>>
  markMessageAsRead(id: string, userId: string): Promise<ServiceResult<ClinicalMessage>>

  // Calendar event operations
  getCalendarEvents(startDate?: string, endDate?: string): Promise<ServiceResult<CalendarEvent[]>>
  createCalendarEvent(event: Omit<CalendarEvent, "id" | "created_at" | "updated_at">): Promise<ServiceResult<CalendarEvent>>
  updateCalendarEvent(id: string, updates: Partial<CalendarEvent>): Promise<ServiceResult<CalendarEvent>>
  deleteCalendarEvent(id: string): Promise<ServiceResult<void>>

  // AI Insight operations
  getInsightsByClient(clientId: string): Promise<ServiceResult<AIInsight[]>>
  dismissInsight(id: string): Promise<ServiceResult<AIInsight>>
  acceptInsight(id: string): Promise<ServiceResult<AIInsight>>
}

// Supabase implementation of the data service
class SupabaseDataService implements DataService {
  private get supabase() {
    return getSupabaseBrowserClient()
  }

  // Staff operations
  async getStaff(): Promise<ServiceResult<Staff[]>> {
    const { data, error } = await this.supabase.from("staff").select("*").order("name")
    return { data: data as Staff[] | null, error: error ? new Error(error.message) : null }
  }

  async getStaffById(id: string): Promise<ServiceResult<Staff>> {
    const { data, error } = await this.supabase.from("staff").select("*").eq("id", id).single()
    return { data: data as Staff | null, error: error ? new Error(error.message) : null }
  }

  async createStaff(staff: Omit<Staff, "id" | "created_at" | "updated_at">): Promise<ServiceResult<Staff>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase.from("staff").insert(staff as any).select().single()
    return { data: data as Staff | null, error: error ? new Error(error.message) : null }
  }

  async updateStaff(id: string, updates: Partial<Staff>): Promise<ServiceResult<Staff>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase
      .from("staff")
      .update({ ...updates, updated_at: new Date().toISOString() } as any)
      .eq("id", id)
      .select()
      .single()
    return { data: data as Staff | null, error: error ? new Error(error.message) : null }
  }

  // Client operations
  async getClients(): Promise<ServiceResult<Client[]>> {
    const { data, error } = await this.supabase.from("clients").select("*").order("name")
    return { data: data as Client[] | null, error: error ? new Error(error.message) : null }
  }

  async getClientById(id: string): Promise<ServiceResult<Client>> {
    const { data, error } = await this.supabase.from("clients").select("*").eq("id", id).single()
    return { data: data as Client | null, error: error ? new Error(error.message) : null }
  }

  async createClient(client: Omit<Client, "id" | "created_at" | "updated_at">): Promise<ServiceResult<Client>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase.from("clients").insert(client as any).select().single()
    return { data: data as Client | null, error: error ? new Error(error.message) : null }
  }

  async updateClient(id: string, updates: Partial<Client>): Promise<ServiceResult<Client>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase
      .from("clients")
      .update({ ...updates, updated_at: new Date().toISOString() } as any)
      .eq("id", id)
      .select()
      .single()
    return { data: data as Client | null, error: error ? new Error(error.message) : null }
  }

  // Behavior target operations
  async getTargetsByClient(clientId: string): Promise<ServiceResult<BehaviorTarget[]>> {
    const { data, error } = await this.supabase
      .from("behavior_targets")
      .select("*")
      .eq("client_id", clientId)
      .order("name")
    return { data: data as BehaviorTarget[] | null, error: error ? new Error(error.message) : null }
  }

  async createTarget(target: Omit<BehaviorTarget, "id" | "created_at" | "updated_at">): Promise<ServiceResult<BehaviorTarget>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase.from("behavior_targets").insert(target as any).select().single()
    return { data: data as BehaviorTarget | null, error: error ? new Error(error.message) : null }
  }

  async updateTarget(id: string, updates: Partial<BehaviorTarget>): Promise<ServiceResult<BehaviorTarget>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase
      .from("behavior_targets")
      .update({ ...updates, updated_at: new Date().toISOString() } as any)
      .eq("id", id)
      .select()
      .single()
    return { data: data as BehaviorTarget | null, error: error ? new Error(error.message) : null }
  }

  // Session operations
  async getSessionsByClient(clientId: string): Promise<ServiceResult<Session[]>> {
    const { data, error } = await this.supabase
      .from("sessions")
      .select("*")
      .eq("client_id", clientId)
      .order("date", { ascending: false })
    return { data: data as Session[] | null, error: error ? new Error(error.message) : null }
  }

  async getSessionById(id: string): Promise<ServiceResult<Session>> {
    const { data, error } = await this.supabase.from("sessions").select("*").eq("id", id).single()
    return { data: data as Session | null, error: error ? new Error(error.message) : null }
  }

  async createSession(session: Omit<Session, "id" | "created_at" | "updated_at">): Promise<ServiceResult<Session>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase.from("sessions").insert(session as any).select().single()
    return { data: data as Session | null, error: error ? new Error(error.message) : null }
  }

  async updateSession(id: string, updates: Partial<Session>): Promise<ServiceResult<Session>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase
      .from("sessions")
      .update({ ...updates, updated_at: new Date().toISOString() } as any)
      .eq("id", id)
      .select()
      .single()
    return { data: data as Session | null, error: error ? new Error(error.message) : null }
  }

  // Session target operations
  async getSessionTargets(sessionId: string): Promise<ServiceResult<SessionTarget[]>> {
    const { data, error } = await this.supabase
      .from("session_targets")
      .select("*")
      .eq("session_id", sessionId)
    return { data: data as SessionTarget[] | null, error: error ? new Error(error.message) : null }
  }

  async createSessionTarget(target: Omit<SessionTarget, "id" | "created_at">): Promise<ServiceResult<SessionTarget>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase.from("session_targets").insert(target as any).select().single()
    return { data: data as SessionTarget | null, error: error ? new Error(error.message) : null }
  }

  async updateSessionTarget(id: string, updates: Partial<SessionTarget>): Promise<ServiceResult<SessionTarget>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase
      .from("session_targets")
      .update(updates as any)
      .eq("id", id)
      .select()
      .single()
    return { data: data as SessionTarget | null, error: error ? new Error(error.message) : null }
  }

  // Crisis event operations
  async getCrisisEventsBySession(sessionId: string): Promise<ServiceResult<CrisisEvent[]>> {
    const { data, error } = await this.supabase
      .from("crisis_events")
      .select("*")
      .eq("session_id", sessionId)
      .order("start_time")
    return { data: data as CrisisEvent[] | null, error: error ? new Error(error.message) : null }
  }

  async createCrisisEvent(event: Omit<CrisisEvent, "id" | "created_at">): Promise<ServiceResult<CrisisEvent>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase.from("crisis_events").insert(event as any).select().single()
    return { data: data as CrisisEvent | null, error: error ? new Error(error.message) : null }
  }

  // Alert operations
  async getAlertsByClient(clientId: string): Promise<ServiceResult<Alert[]>> {
    const { data, error } = await this.supabase
      .from("alerts")
      .select("*")
      .eq("client_id", clientId)
      .eq("dismissed", false)
      .order("created_at", { ascending: false })
    return { data: data as Alert[] | null, error: error ? new Error(error.message) : null }
  }

  async dismissAlert(id: string): Promise<ServiceResult<Alert>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase
      .from("alerts")
      .update({ dismissed: true } as any)
      .eq("id", id)
      .select()
      .single()
    return { data: data as Alert | null, error: error ? new Error(error.message) : null }
  }

  // Clinical message operations
  async getMessagesByClient(clientId: string): Promise<ServiceResult<ClinicalMessage[]>> {
    const { data, error } = await this.supabase
      .from("clinical_messages")
      .select("*")
      .eq("client_id", clientId)
      .order("created_at", { ascending: false })
    return { data: data as ClinicalMessage[] | null, error: error ? new Error(error.message) : null }
  }

  async createMessage(message: Omit<ClinicalMessage, "id" | "created_at">): Promise<ServiceResult<ClinicalMessage>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase.from("clinical_messages").insert(message as any).select().single()
    return { data: data as ClinicalMessage | null, error: error ? new Error(error.message) : null }
  }

  async markMessageAsRead(id: string, userId: string): Promise<ServiceResult<ClinicalMessage>> {
    // First get the current message to append to read_by array
    const { data: current } = await this.supabase
      .from("clinical_messages")
      .select("read_by")
      .eq("id", id)
      .single()

    const readBy = current?.read_by || []
    if (!readBy.includes(userId)) {
      readBy.push(userId)
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase
      .from("clinical_messages")
      .update({ read_by: readBy } as any)
      .eq("id", id)
      .select()
      .single()
    return { data: data as ClinicalMessage | null, error: error ? new Error(error.message) : null }
  }

  // Calendar event operations
  async getCalendarEvents(startDate?: string, endDate?: string): Promise<ServiceResult<CalendarEvent[]>> {
    let query = this.supabase.from("calendar_events").select("*")

    if (startDate) {
      query = query.gte("date", startDate)
    }
    if (endDate) {
      query = query.lte("date", endDate)
    }

    const { data, error } = await query.order("date").order("start_time")
    return { data: data as CalendarEvent[] | null, error: error ? new Error(error.message) : null }
  }

  async createCalendarEvent(event: Omit<CalendarEvent, "id" | "created_at" | "updated_at">): Promise<ServiceResult<CalendarEvent>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase.from("calendar_events").insert(event as any).select().single()
    return { data: data as CalendarEvent | null, error: error ? new Error(error.message) : null }
  }

  async updateCalendarEvent(id: string, updates: Partial<CalendarEvent>): Promise<ServiceResult<CalendarEvent>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase
      .from("calendar_events")
      .update({ ...updates, updated_at: new Date().toISOString() } as any)
      .eq("id", id)
      .select()
      .single()
    return { data: data as CalendarEvent | null, error: error ? new Error(error.message) : null }
  }

  async deleteCalendarEvent(id: string): Promise<ServiceResult<void>> {
    const { error } = await this.supabase.from("calendar_events").delete().eq("id", id)
    return { data: null, error: error ? new Error(error.message) : null }
  }

  // AI Insight operations
  async getInsightsByClient(clientId: string): Promise<ServiceResult<AIInsight[]>> {
    const { data, error } = await this.supabase
      .from("ai_insights")
      .select("*")
      .eq("client_id", clientId)
      .eq("dismissed", false)
      .order("created_at", { ascending: false })
    return { data: data as AIInsight[] | null, error: error ? new Error(error.message) : null }
  }

  async dismissInsight(id: string): Promise<ServiceResult<AIInsight>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase
      .from("ai_insights")
      .update({ dismissed: true } as any)
      .eq("id", id)
      .select()
      .single()
    return { data: data as AIInsight | null, error: error ? new Error(error.message) : null }
  }

  async acceptInsight(id: string): Promise<ServiceResult<AIInsight>> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await this.supabase
      .from("ai_insights")
      .update({ accepted: true } as any)
      .eq("id", id)
      .select()
      .single()
    return { data: data as AIInsight | null, error: error ? new Error(error.message) : null }
  }
}

// Factory function to get the appropriate data service
let dataServiceInstance: DataService | null = null

export function getDataService(): DataService {
  if (DATA_SOURCE === "mock") {
    // For mock mode, the DataContext handles everything via localStorage
    // This service is primarily for Supabase mode
    throw new Error(
      "DataService is not available in mock mode. Use DataContext instead."
    )
  }

  if (!dataServiceInstance) {
    dataServiceInstance = new SupabaseDataService()
  }

  return dataServiceInstance
}

// Check if we're in Supabase mode
export function isSupabaseMode(): boolean {
  return DATA_SOURCE === "supabase"
}

// Check if we're in mock mode
export function isMockMode(): boolean {
  return DATA_SOURCE === "mock"
}
