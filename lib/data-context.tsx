"use client"

import { createContext, useContext, useState, useCallback, useEffect, useRef, type ReactNode } from "react"
import { USE_MOCK_DATA } from "./config"
import { generateSyntheticData } from "./synthetic-data"
import { saveData, loadData, clearData } from "./storage"
import type {
  Client,
  BehaviorTarget,
  SessionData,
  ProgressDataPoint,
  Alert,
  ScheduleItem,
  StaffMember,
  AIInsight,
  ClinicalMessage,
  CalendarEvent,
} from "./types"

interface DataState {
  clients: Client[]
  targets: BehaviorTarget[]
  sessions: SessionData[]
  alerts: Alert[]
  schedule: ScheduleItem[]
  staff: StaffMember[]
  insights: AIInsight[]
  messages: ClinicalMessage[]
  calendarEvents: CalendarEvent[]
  selectedClientId: string | null
  currentUser: StaffMember | null
  isMockData: boolean
  isHydrated: boolean
}

interface DataContextType extends DataState {
  setClients: (clients: Client[]) => void
  addClient: (client: Client) => void
  selectClient: (clientId: string | null) => void
  setTargets: (targets: BehaviorTarget[]) => void
  setSessions: (sessions: SessionData[]) => void
  addSession: (session: SessionData) => void
  setAlerts: (alerts: Alert[]) => void
  dismissAlert: (alertId: string) => void
  setSchedule: (schedule: ScheduleItem[]) => void
  setStaff: (staff: StaffMember[]) => void
  addStaff: (staff: StaffMember) => void
  updateStaff: (staff: StaffMember) => void
  setCurrentUser: (user: StaffMember) => void
  setInsights: (insights: AIInsight[]) => void
  acceptInsight: (insightId: string) => void
  dismissInsight: (insightId: string) => void
  setMessages: (messages: ClinicalMessage[]) => void
  addMessage: (message: ClinicalMessage) => void
  markMessageRead: (messageId: string, userId: string) => void
  togglePinMessage: (messageId: string) => void
  setCalendarEvents: (calendarEvents: CalendarEvent[]) => void
  addCalendarEvent: (event: CalendarEvent) => void
  updateCalendarEvent: (event: CalendarEvent) => void
  deleteCalendarEvent: (eventId: string) => void
  clearAllData: () => void
  getClientProgress: (clientId: string) => ProgressDataPoint[]
  getClientMessages: (clientId: string) => ClinicalMessage[]
  getUnreadMessageCount: (clientId: string, userId: string) => number
  loadMockData: () => void
}

const initialState: DataState = {
  clients: [],
  targets: [],
  sessions: [],
  alerts: [],
  schedule: [],
  staff: [],
  insights: [],
  messages: [],
  calendarEvents: [],
  selectedClientId: null,
  currentUser: null,
  isMockData: false,
  isHydrated: false,
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DataState>(initialState)
  const isInitialized = useRef(false)
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Load data from localStorage on mount (or generate mock data if none exists)
  useEffect(() => {
    if (isInitialized.current) return
    isInitialized.current = true

    const storedData = loadData()

    if (storedData && storedData.clients && (storedData.clients as Client[]).length > 0) {
      // Restore from localStorage
      setState({
        clients: (storedData.clients as Client[]) || [],
        targets: (storedData.targets as BehaviorTarget[]) || [],
        sessions: (storedData.sessions as SessionData[]) || [],
        alerts: (storedData.alerts as Alert[]) || [],
        schedule: (storedData.schedule as ScheduleItem[]) || [],
        staff: (storedData.staff as StaffMember[]) || [],
        insights: (storedData.insights as AIInsight[]) || [],
        messages: (storedData.messages as ClinicalMessage[]) || [],
        calendarEvents: (storedData.calendarEvents as CalendarEvent[]) || [],
        selectedClientId: (storedData.selectedClientId as string) || null,
        currentUser: (storedData.currentUser as StaffMember) || null,
        isMockData: (storedData.isMockData as boolean) || false,
        isHydrated: true,
      })
    } else if (USE_MOCK_DATA) {
      // Generate mock data if no stored data and mock is enabled
      const data = generateSyntheticData()
      const newState = {
        clients: data.clients,
        targets: data.targets,
        sessions: data.sessions,
        alerts: data.alerts,
        schedule: data.schedule,
        staff: data.staff,
        insights: [],
        messages: data.messages,
        calendarEvents: data.calendarEvents,
        selectedClientId: data.clients[0]?.id || null,
        currentUser: data.currentUser,
        isMockData: true,
        isHydrated: true,
      }
      setState(newState)
      // Save initial mock data to localStorage
      saveData(newState)
    } else {
      // No data, mark as hydrated
      setState((prev) => ({ ...prev, isHydrated: true }))
    }
  }, [])

  // Save state to localStorage when it changes (debounced)
  useEffect(() => {
    // Don't save until hydrated (prevents saving empty state)
    if (!state.isHydrated) return

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }

    // Debounce save by 500ms
    saveTimeoutRef.current = setTimeout(() => {
      saveData({
        clients: state.clients,
        targets: state.targets,
        sessions: state.sessions,
        alerts: state.alerts,
        schedule: state.schedule,
        staff: state.staff,
        insights: state.insights,
        messages: state.messages,
        calendarEvents: state.calendarEvents,
        selectedClientId: state.selectedClientId,
        currentUser: state.currentUser,
        isMockData: state.isMockData,
      })
    }, 500)

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
    }
  }, [state])

  const setClients = useCallback((clients: Client[]) => {
    setState((prev) => ({ ...prev, clients }))
  }, [])

  const addClient = useCallback((client: Client) => {
    setState((prev) => ({ ...prev, clients: [...prev.clients, client] }))
  }, [])

  const selectClient = useCallback((clientId: string | null) => {
    setState((prev) => ({ ...prev, selectedClientId: clientId }))
  }, [])

  const setTargets = useCallback((targets: BehaviorTarget[]) => {
    setState((prev) => ({ ...prev, targets }))
  }, [])

  const setSessions = useCallback((sessions: SessionData[]) => {
    setState((prev) => ({ ...prev, sessions }))
  }, [])

  const addSession = useCallback((session: SessionData) => {
    setState((prev) => ({ ...prev, sessions: [...prev.sessions, session] }))
  }, [])

  const setAlerts = useCallback((alerts: Alert[]) => {
    setState((prev) => ({ ...prev, alerts }))
  }, [])

  const dismissAlert = useCallback((alertId: string) => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => (a.id === alertId ? { ...a, dismissed: true } : a)),
    }))
  }, [])

  const setSchedule = useCallback((schedule: ScheduleItem[]) => {
    setState((prev) => ({ ...prev, schedule }))
  }, [])

  const setStaff = useCallback((staff: StaffMember[]) => {
    setState((prev) => ({ ...prev, staff }))
  }, [])

  const addStaff = useCallback((staff: StaffMember) => {
    setState((prev) => ({ ...prev, staff: [...prev.staff, staff] }))
  }, [])

  const updateStaff = useCallback((staff: StaffMember) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === staff.id ? staff : s)),
    }))
  }, [])

  const setCurrentUser = useCallback((user: StaffMember) => {
    setState((prev) => ({ ...prev, currentUser: user }))
  }, [])

  const setInsights = useCallback((insights: AIInsight[]) => {
    setState((prev) => ({ ...prev, insights }))
  }, [])

  const acceptInsight = useCallback((insightId: string) => {
    setState((prev) => ({
      ...prev,
      insights: prev.insights.map((i) => (i.id === insightId ? { ...i, accepted: true } : i)),
    }))
  }, [])

  const dismissInsight = useCallback((insightId: string) => {
    setState((prev) => ({
      ...prev,
      insights: prev.insights.map((i) => (i.id === insightId ? { ...i, dismissed: true } : i)),
    }))
  }, [])

  const setMessages = useCallback((messages: ClinicalMessage[]) => {
    setState((prev) => ({ ...prev, messages }))
  }, [])

  const addMessage = useCallback((message: ClinicalMessage) => {
    setState((prev) => ({ ...prev, messages: [...prev.messages, message] }))
  }, [])

  const markMessageRead = useCallback((messageId: string, userId: string) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((m) =>
        m.id === messageId && !m.readBy.includes(userId) ? { ...m, readBy: [...m.readBy, userId] } : m,
      ),
    }))
  }, [])

  const togglePinMessage = useCallback((messageId: string) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => (m.id === messageId ? { ...m, isPinned: !m.isPinned } : m)),
    }))
  }, [])

  const setCalendarEvents = useCallback((calendarEvents: CalendarEvent[]) => {
    setState((prev) => ({ ...prev, calendarEvents }))
  }, [])

  const addCalendarEvent = useCallback((event: CalendarEvent) => {
    setState((prev) => ({ ...prev, calendarEvents: [...prev.calendarEvents, event] }))
  }, [])

  const updateCalendarEvent = useCallback((event: CalendarEvent) => {
    setState((prev) => ({
      ...prev,
      calendarEvents: prev.calendarEvents.map((e) => (e.id === event.id ? event : e)),
    }))
  }, [])

  const deleteCalendarEvent = useCallback((eventId: string) => {
    setState((prev) => ({
      ...prev,
      calendarEvents: prev.calendarEvents.filter((e) => e.id !== eventId),
    }))
  }, [])

  const clearAllData = useCallback(() => {
    clearData()
    setState({ ...initialState, isHydrated: true })
  }, [])

  const getClientProgress = useCallback(
    (clientId: string): ProgressDataPoint[] => {
      const clientSessions = state.sessions
        .filter((s) => s.clientId === clientId && s.status === "completed")
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

      if (clientSessions.length === 0) return []

      return clientSessions.map((session, index) => {
        const avgValue =
          session.targets.length > 0 ? session.targets.reduce((sum, t) => sum + t.value, 0) / session.targets.length : 0

        // Collect all trial notes from targets in this session
        const allTrialNotes: Array<{ timestamp: string; note: string }> = []
        session.targets.forEach((target) => {
          if (target.notes && target.notes.length > 0) {
            allTrialNotes.push(...target.notes)
          }
        })

        // Check if there are any notes attached (session notes, trial notes, or crisis events)
        const hasNotes =
          (session.notes && session.notes.trim().length > 0) ||
          allTrialNotes.length > 0 ||
          (session.crisisEvents && session.crisisEvents.length > 0)

        return {
          date: session.date,
          value: Math.round(avgValue),
          phase: "Intervention",
          phaseChange: index === Math.floor(clientSessions.length / 2), // Mark midpoint as phase change
          // Synergy fields - notes attached to this data point
          sessionNote: session.notes || undefined,
          trialNotes: allTrialNotes.length > 0 ? allTrialNotes : undefined,
          hasNotes: hasNotes || undefined,
        }
      })
    },
    [state.sessions],
  )

  const getClientMessages = useCallback(
    (clientId: string): ClinicalMessage[] => {
      return state.messages
        .filter((m) => m.clientId === clientId)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    },
    [state.messages],
  )

  const getUnreadMessageCount = useCallback(
    (clientId: string, userId: string): number => {
      return state.messages.filter((m) => m.clientId === clientId && !m.readBy.includes(userId)).length
    },
    [state.messages],
  )

  const loadMockData = useCallback(() => {
    const data = generateSyntheticData()
    setState({
      clients: data.clients,
      targets: data.targets,
      sessions: data.sessions,
      alerts: data.alerts,
      schedule: data.schedule,
      staff: data.staff,
      insights: [],
      messages: data.messages,
      calendarEvents: data.calendarEvents,
      selectedClientId: data.clients[0]?.id || null,
      currentUser: data.currentUser,
      isMockData: true,
      isHydrated: true,
    })
  }, [])

  const value: DataContextType = {
    ...state,
    setClients,
    addClient,
    selectClient,
    setTargets,
    setSessions,
    addSession,
    setAlerts,
    dismissAlert,
    setSchedule,
    setStaff,
    addStaff,
    updateStaff,
    setCurrentUser,
    setInsights,
    acceptInsight,
    dismissInsight,
    setMessages,
    addMessage,
    markMessageRead,
    togglePinMessage,
    setCalendarEvents,
    addCalendarEvent,
    updateCalendarEvent,
    deleteCalendarEvent,
    clearAllData,
    getClientProgress,
    getClientMessages,
    getUnreadMessageCount,
    loadMockData,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider")
  }
  return context
}
