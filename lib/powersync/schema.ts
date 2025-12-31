// PowerSync Schema Definition
// Defines the local SQLite schema that mirrors our Supabase tables

import { column, Schema, Table } from "@powersync/web"

// Staff table
const staff = new Table({
  id: column.text,
  auth_id: column.text,
  name: column.text,
  email: column.text,
  role: column.text, // 'BCBA' | 'RBT' | 'Admin'
  avatar: column.text,
  created_at: column.text,
  updated_at: column.text,
})

// Clients table
const clients = new Table({
  id: column.text,
  name: column.text,
  date_of_birth: column.text,
  diagnosis: column.text,
  insurance_provider: column.text,
  archetype: column.text, // 'mastery' | 'stalled' | 'high-variance'
  created_at: column.text,
  updated_at: column.text,
})

// Staff-Client assignments (junction table)
const staff_clients = new Table({
  id: column.text,
  staff_id: column.text,
  client_id: column.text,
  assigned_at: column.text,
})

// Behavior targets
const behavior_targets = new Table({
  id: column.text,
  client_id: column.text,
  name: column.text,
  definition: column.text,
  category: column.text,
  domain_id: column.text,
  measurement_type: column.text, // 'frequency' | 'duration' | 'percentage'
  baseline: column.real,
  goal: column.real,
  status: column.text, // 'active' | 'mastered' | 'on-hold'
  color: column.text,
  created_at: column.text,
  updated_at: column.text,
})

// Sessions
const sessions = new Table({
  id: column.text,
  client_id: column.text,
  therapist_id: column.text,
  therapist_name: column.text,
  date: column.text,
  start_time: column.text,
  end_time: column.text,
  status: column.text, // 'scheduled' | 'in-progress' | 'completed' | 'cancelled'
  notes: column.text,
  created_at: column.text,
  updated_at: column.text,
})

// Session targets (data collected during sessions)
const session_targets = new Table({
  id: column.text,
  session_id: column.text,
  target_id: column.text,
  target_name: column.text,
  value: column.real,
  trials: column.integer,
  successful_trials: column.integer,
  notes: column.text, // JSON string
  created_at: column.text,
})

// Crisis events
const crisis_events = new Table({
  id: column.text,
  session_id: column.text,
  start_time: column.text,
  end_time: column.text,
  duration: column.integer,
  antecedent: column.text,
  behavior_type: column.text,
  intensity: column.text, // 'low' | 'moderate' | 'high' | 'severe'
  interventions_used: column.text, // JSON array as string
  notes: column.text,
  created_at: column.text,
})

// Alerts
const alerts = new Table({
  id: column.text,
  client_id: column.text,
  type: column.text, // 'plateau' | 'regression' | 'missing-data' | 'auth-expiring' | 'milestone' | 'crisis'
  title: column.text,
  message: column.text,
  priority: column.text, // 'low' | 'medium' | 'high' | 'urgent'
  dismissed: column.integer, // boolean as 0/1
  acknowledged_by: column.text,
  created_at: column.text,
})

// Clinical messages
const clinical_messages = new Table({
  id: column.text,
  client_id: column.text,
  author_id: column.text,
  author_name: column.text,
  author_role: column.text,
  content: column.text,
  pinned: column.integer, // boolean as 0/1
  read_by: column.text, // JSON array as string
  created_at: column.text,
})

// Calendar events
const calendar_events = new Table({
  id: column.text,
  client_id: column.text,
  client_name: column.text,
  therapist_id: column.text,
  therapist_name: column.text,
  title: column.text,
  type: column.text, // 'session' | 'meeting' | 'assessment' | 'training' | 'other'
  date: column.text,
  start_time: column.text,
  end_time: column.text,
  location: column.text,
  notes: column.text,
  recurring: column.integer, // boolean as 0/1
  recurrence_pattern: column.text,
  created_at: column.text,
  updated_at: column.text,
})

// AI insights
const ai_insights = new Table({
  id: column.text,
  client_id: column.text,
  type: column.text,
  title: column.text,
  content: column.text,
  priority: column.text, // 'low' | 'medium' | 'high'
  accepted: column.integer, // boolean as 0/1
  dismissed: column.integer, // boolean as 0/1
  created_at: column.text,
})

// Export the complete schema
export const AppSchema = new Schema({
  staff,
  clients,
  staff_clients,
  behavior_targets,
  sessions,
  session_targets,
  crisis_events,
  alerts,
  clinical_messages,
  calendar_events,
  ai_insights,
})

// Type exports for use in queries
export type Database = (typeof AppSchema)["types"]
export type StaffRecord = Database["staff"]
export type ClientRecord = Database["clients"]
export type StaffClientRecord = Database["staff_clients"]
export type BehaviorTargetRecord = Database["behavior_targets"]
export type SessionRecord = Database["sessions"]
export type SessionTargetRecord = Database["session_targets"]
export type CrisisEventRecord = Database["crisis_events"]
export type AlertRecord = Database["alerts"]
export type ClinicalMessageRecord = Database["clinical_messages"]
export type CalendarEventRecord = Database["calendar_events"]
export type AIInsightRecord = Database["ai_insights"]
