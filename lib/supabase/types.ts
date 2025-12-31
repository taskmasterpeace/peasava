// Database types for Supabase
// Generated based on the database schema

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      staff: {
        Row: {
          id: string
          auth_id: string | null
          name: string
          email: string
          role: "BCBA" | "RBT" | "Admin"
          avatar: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          auth_id?: string | null
          name: string
          email: string
          role: "BCBA" | "RBT" | "Admin"
          avatar?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          auth_id?: string | null
          name?: string
          email?: string
          role?: "BCBA" | "RBT" | "Admin"
          avatar?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      clients: {
        Row: {
          id: string
          name: string
          date_of_birth: string
          diagnosis: string | null
          insurance_provider: string | null
          archetype: "mastery" | "stalled" | "high-variance" | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          date_of_birth: string
          diagnosis?: string | null
          insurance_provider?: string | null
          archetype?: "mastery" | "stalled" | "high-variance" | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          date_of_birth?: string
          diagnosis?: string | null
          insurance_provider?: string | null
          archetype?: "mastery" | "stalled" | "high-variance" | null
          created_at?: string
          updated_at?: string
        }
      }
      staff_clients: {
        Row: {
          id: string
          staff_id: string
          client_id: string
          assigned_at: string
        }
        Insert: {
          id?: string
          staff_id: string
          client_id: string
          assigned_at?: string
        }
        Update: {
          id?: string
          staff_id?: string
          client_id?: string
          assigned_at?: string
        }
      }
      behavior_targets: {
        Row: {
          id: string
          client_id: string
          name: string
          definition: string | null
          category: string | null
          domain_id: string | null
          measurement_type: "frequency" | "duration" | "percentage"
          baseline: number | null
          goal: number | null
          status: "active" | "mastered" | "on-hold"
          color: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          name: string
          definition?: string | null
          category?: string | null
          domain_id?: string | null
          measurement_type: "frequency" | "duration" | "percentage"
          baseline?: number | null
          goal?: number | null
          status?: "active" | "mastered" | "on-hold"
          color?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          name?: string
          definition?: string | null
          category?: string | null
          domain_id?: string | null
          measurement_type?: "frequency" | "duration" | "percentage"
          baseline?: number | null
          goal?: number | null
          status?: "active" | "mastered" | "on-hold"
          color?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      sessions: {
        Row: {
          id: string
          client_id: string
          therapist_id: string | null
          therapist_name: string | null
          date: string
          start_time: string
          end_time: string | null
          status: "scheduled" | "in-progress" | "completed" | "cancelled"
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          therapist_id?: string | null
          therapist_name?: string | null
          date: string
          start_time: string
          end_time?: string | null
          status?: "scheduled" | "in-progress" | "completed" | "cancelled"
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          therapist_id?: string | null
          therapist_name?: string | null
          date?: string
          start_time?: string
          end_time?: string | null
          status?: "scheduled" | "in-progress" | "completed" | "cancelled"
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      session_targets: {
        Row: {
          id: string
          session_id: string
          target_id: string
          target_name: string
          value: number
          trials: number | null
          successful_trials: number | null
          notes: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          session_id: string
          target_id: string
          target_name: string
          value?: number
          trials?: number | null
          successful_trials?: number | null
          notes?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          target_id?: string
          target_name?: string
          value?: number
          trials?: number | null
          successful_trials?: number | null
          notes?: Json | null
          created_at?: string
        }
      }
      crisis_events: {
        Row: {
          id: string
          session_id: string
          start_time: string
          end_time: string
          duration: number
          antecedent: string | null
          behavior_type: string | null
          intensity: "low" | "moderate" | "high" | "severe" | null
          interventions_used: string[] | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          session_id: string
          start_time: string
          end_time: string
          duration: number
          antecedent?: string | null
          behavior_type?: string | null
          intensity?: "low" | "moderate" | "high" | "severe" | null
          interventions_used?: string[] | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          start_time?: string
          end_time?: string
          duration?: number
          antecedent?: string | null
          behavior_type?: string | null
          intensity?: "low" | "moderate" | "high" | "severe" | null
          interventions_used?: string[] | null
          notes?: string | null
          created_at?: string
        }
      }
      alerts: {
        Row: {
          id: string
          client_id: string
          type: "plateau" | "regression" | "missing-data" | "auth-expiring" | "milestone" | "crisis"
          title: string
          message: string | null
          priority: "low" | "medium" | "high" | "urgent"
          dismissed: boolean
          acknowledged_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          client_id: string
          type: "plateau" | "regression" | "missing-data" | "auth-expiring" | "milestone" | "crisis"
          title: string
          message?: string | null
          priority?: "low" | "medium" | "high" | "urgent"
          dismissed?: boolean
          acknowledged_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          type?: "plateau" | "regression" | "missing-data" | "auth-expiring" | "milestone" | "crisis"
          title?: string
          message?: string | null
          priority?: "low" | "medium" | "high" | "urgent"
          dismissed?: boolean
          acknowledged_by?: string | null
          created_at?: string
        }
      }
      clinical_messages: {
        Row: {
          id: string
          client_id: string
          author_id: string | null
          author_name: string
          author_role: string | null
          content: string
          pinned: boolean
          read_by: string[]
          created_at: string
        }
        Insert: {
          id?: string
          client_id: string
          author_id?: string | null
          author_name: string
          author_role?: string | null
          content: string
          pinned?: boolean
          read_by?: string[]
          created_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          author_id?: string | null
          author_name?: string
          author_role?: string | null
          content?: string
          pinned?: boolean
          read_by?: string[]
          created_at?: string
        }
      }
      calendar_events: {
        Row: {
          id: string
          client_id: string | null
          client_name: string | null
          therapist_id: string | null
          therapist_name: string | null
          title: string
          type: "session" | "meeting" | "assessment" | "training" | "other"
          date: string
          start_time: string
          end_time: string
          location: string | null
          notes: string | null
          recurring: boolean
          recurrence_pattern: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id?: string | null
          client_name?: string | null
          therapist_id?: string | null
          therapist_name?: string | null
          title: string
          type: "session" | "meeting" | "assessment" | "training" | "other"
          date: string
          start_time: string
          end_time: string
          location?: string | null
          notes?: string | null
          recurring?: boolean
          recurrence_pattern?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string | null
          client_name?: string | null
          therapist_id?: string | null
          therapist_name?: string | null
          title?: string
          type?: "session" | "meeting" | "assessment" | "training" | "other"
          date?: string
          start_time?: string
          end_time?: string
          location?: string | null
          notes?: string | null
          recurring?: boolean
          recurrence_pattern?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      ai_insights: {
        Row: {
          id: string
          client_id: string
          type: string
          title: string
          content: string
          priority: "low" | "medium" | "high"
          accepted: boolean
          dismissed: boolean
          created_at: string
        }
        Insert: {
          id?: string
          client_id: string
          type: string
          title: string
          content: string
          priority?: "low" | "medium" | "high"
          accepted?: boolean
          dismissed?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          type?: string
          title?: string
          content?: string
          priority?: "low" | "medium" | "high"
          accepted?: boolean
          dismissed?: boolean
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// Helper types for easier usage
export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"]
export type InsertTables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"]
export type UpdateTables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"]

// Convenience type aliases
export type Staff = Tables<"staff">
export type Client = Tables<"clients">
export type BehaviorTarget = Tables<"behavior_targets">
export type Session = Tables<"sessions">
export type SessionTarget = Tables<"session_targets">
export type CrisisEvent = Tables<"crisis_events">
export type Alert = Tables<"alerts">
export type ClinicalMessage = Tables<"clinical_messages">
export type CalendarEvent = Tables<"calendar_events">
export type AIInsight = Tables<"ai_insights">
