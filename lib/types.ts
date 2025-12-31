// ABA Vantage Core Types - Based on PRD Schema

export interface Client {
  id: string
  name: string
  dateOfBirth: string
  diagnosis: string
  insuranceProvider: string
  assignedBCBA: string
  assignedRBTs: string[]
  status: "active" | "inactive" | "discharged"
  createdAt: string
  archetype?: "mastery" | "stalled" | "variance"
}

export type DomainCategory = "communication" | "behavior" | "social" | "adaptive"

export interface Domain {
  id: string
  name: string
  category: DomainCategory
  color: string
  icon?: string
}

export const DOMAINS: Domain[] = [
  { id: "communication", name: "Communication", category: "communication", color: "#14b8a6" },
  { id: "behavior", name: "Behavior Reduction", category: "behavior", color: "#f97316" },
  { id: "social", name: "Social Skills", category: "social", color: "#8b5cf6" },
  { id: "adaptive", name: "Adaptive Skills", category: "adaptive", color: "#3b82f6" },
]

export interface BehaviorTarget {
  id: string
  clientId: string
  name: string
  definition: string
  measurementType: "frequency" | "duration" | "percentage" | "interval"
  baseline: number
  currentPhase: string
  goal: number
  status: "active" | "mastered" | "on-hold"
  category: DomainCategory
  color: string
  domainId: string // Added domainId to link to Domain
}

export interface SessionData {
  id: string
  clientId: string
  date: string
  startTime: string
  endTime: string
  therapistId: string
  therapistName: string
  targets: TargetDataPoint[]
  notes: string
  status: "scheduled" | "in-progress" | "completed" | "cancelled"
  crisisEvents?: CrisisEvent[] // Crisis mode events during session
}

export interface TargetDataPoint {
  targetId: string
  targetName: string
  value: number
  trials?: number
  successfulTrials?: number
  notes?: Array<{ timestamp: string; note: string }> // Per-data-point notes
}

// Crisis Mode event tracking
export interface CrisisEvent {
  id: string
  startTime: string
  endTime: string
  duration: number // in seconds
  antecedent: string
  behaviorType: string
  intensity?: "low" | "moderate" | "high" | "severe"
  interventionsUsed?: string[]
  notes?: string
}

export interface ProgressDataPoint {
  date: string
  value: number
  phase: string
  phaseChange?: boolean
  // Synergy: notes attached to graph points
  sessionNote?: string
  trialNotes?: Array<{ timestamp: string; note: string }>
  hasNotes?: boolean // For styling points with attached notes
}

export interface Alert {
  id: string
  type: "error" | "warning" | "info"
  title: string
  description: string
  clientId?: string
  clientName?: string
  createdAt: string
  dismissed: boolean
}

export interface ScheduleItem {
  id: string
  clientId: string
  clientName: string
  startTime: string
  endTime: string
  type: "session" | "meeting" | "break" | "admin"
  status: "scheduled" | "in-progress" | "completed"
  targetGoals?: {
    id: string
    name: string
    color: string
  }[]
}

export interface StaffMember {
  id: string
  name: string
  role: "BCBA" | "RBT" | "Admin"
  email: string
  avatar?: string
  caseload: string[]
}

export interface AIInsight {
  id: string
  type: "suggestion" | "alert" | "recommendation"
  content: string
  context?: string
  accepted: boolean
  dismissed: boolean
  createdAt: string
}

export interface ClinicalMessage {
  id: string
  clientId: string
  authorId: string
  authorName: string
  authorRole: "BCBA" | "RBT" | "Admin" | "Parent"
  content: string
  timestamp: string
  isPinned: boolean
  isInstruction: boolean
  readBy: string[] // Array of staff IDs who have read
  parentMessageId?: string // For threaded replies
}

export interface CalendarEvent {
  id: string
  title: string
  clientId?: string
  clientName?: string
  staffIds: string[]
  startTime: string // ISO datetime
  endTime: string // ISO datetime
  type: "session" | "supervision" | "meeting" | "assessment" | "training" | "other"
  location?: string
  notes?: string
  isRecurring: boolean
  recurrencePattern?: "daily" | "weekly" | "biweekly" | "monthly"
  color: string
  status: "scheduled" | "confirmed" | "cancelled" | "completed"
}
