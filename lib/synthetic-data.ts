// Synthetic Data Generator - 3 Archetypes from PRD

import type {
  Client,
  BehaviorTarget,
  SessionData,
  ProgressDataPoint,
  Alert,
  ScheduleItem,
  StaffMember,
  ClinicalMessage,
  CalendarEvent,
} from "./types"

function generateId(): string {
  return Math.random().toString(36).substring(2, 15)
}

function randomDate(daysAgo: number): string {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  return date.toISOString().split("T")[0]
}

// Generate staff members
export function generateStaff(): StaffMember[] {
  return [
    {
      id: "staff-1",
      name: "Dr. Sarah Chen",
      role: "BCBA",
      email: "sarah.chen@abavantage.com",
      caseload: [],
    },
    {
      id: "staff-2",
      name: "Marcus Johnson",
      role: "RBT",
      email: "marcus.j@abavantage.com",
      caseload: [],
    },
    {
      id: "staff-3",
      name: "Emily Rodriguez",
      role: "RBT",
      email: "emily.r@abavantage.com",
      caseload: [],
    },
  ]
}

function generateProgressData(
  pattern: "mastery" | "stalled" | "variance" | "inverse",
  baseValue: number,
  goalValue: number,
  sessions: number,
): number[] {
  const values: number[] = []

  for (let i = 0; i < sessions; i++) {
    let value: number
    const progress = i / sessions

    switch (pattern) {
      case "mastery":
        value = baseValue + (goalValue - baseValue) * progress + (Math.random() * 10 - 5)
        break
      case "stalled":
        if (progress < 0.5) {
          value = baseValue + (goalValue - baseValue) * 0.3 * (progress * 2) + (Math.random() * 6 - 3)
        } else {
          value = baseValue + (goalValue - baseValue) * 0.3 + (Math.random() * 4 - 2)
        }
        break
      case "variance":
        value = baseValue + Math.random() * (goalValue - baseValue) + (Math.random() > 0.5 ? 15 : -15)
        break
      case "inverse":
        value = baseValue - (baseValue - goalValue) * progress + (Math.random() * 8 - 4)
        break
    }

    values.push(Math.min(100, Math.max(0, Math.round(value))))
  }

  return values
}

function generateMasteryClient(): {
  client: Client
  targets: BehaviorTarget[]
  sessions: SessionData[]
  progress: Map<string, ProgressDataPoint[]>
} {
  const clientId = generateId()
  const client: Client = {
    id: clientId,
    name: "Alex Thompson",
    dateOfBirth: "2018-03-15",
    diagnosis: "Autism Spectrum Disorder",
    insuranceProvider: "Blue Cross",
    assignedBCBA: "staff-1",
    assignedRBTs: ["staff-2"],
    status: "active",
    createdAt: randomDate(90),
    archetype: "mastery",
  }

  const targets: BehaviorTarget[] = [
    // Communication Domain (3 goals)
    {
      id: generateId(),
      clientId,
      name: "Mand Requests",
      definition: "Client independently requests desired items using verbal communication",
      measurementType: "frequency",
      baseline: 5,
      currentPhase: "Intervention Phase 2",
      goal: 25,
      status: "active",
      category: "communication",
      domainId: "communication",
      color: "#14b8a6",
    },
    {
      id: generateId(),
      clientId,
      name: "Echoics",
      definition: "Client repeats words or phrases accurately after verbal model",
      measurementType: "percentage",
      baseline: 30,
      currentPhase: "Intervention Phase 2",
      goal: 90,
      status: "active",
      category: "communication",
      domainId: "communication",
      color: "#0d9488",
    },
    {
      id: generateId(),
      clientId,
      name: "Tacts",
      definition: "Client labels items, actions, or properties in environment",
      measurementType: "percentage",
      baseline: 20,
      currentPhase: "Intervention Phase 1",
      goal: 80,
      status: "active",
      category: "communication",
      domainId: "communication",
      color: "#0f766e",
    },
    // Behavior Reduction Domain (2 goals)
    {
      id: generateId(),
      clientId,
      name: "Aggression Frequency",
      definition: "Instances of hitting, kicking, or biting per session",
      measurementType: "frequency",
      baseline: 12,
      currentPhase: "Intervention Phase 2",
      goal: 2,
      status: "active",
      category: "behavior",
      domainId: "behavior",
      color: "#f97316",
    },
    {
      id: generateId(),
      clientId,
      name: "Tantrum Duration",
      definition: "Total minutes of tantrum behavior per session",
      measurementType: "duration",
      baseline: 15,
      currentPhase: "Intervention Phase 1",
      goal: 3,
      status: "active",
      category: "behavior",
      domainId: "behavior",
      color: "#ea580c",
    },
    // Social Skills Domain (4 goals)
    {
      id: generateId(),
      clientId,
      name: "Social Play",
      definition: "Duration of appropriate parallel or cooperative play with peers",
      measurementType: "duration",
      baseline: 5,
      currentPhase: "Intervention Phase 1",
      goal: 20,
      status: "active",
      category: "social",
      domainId: "social",
      color: "#8b5cf6",
    },
    {
      id: generateId(),
      clientId,
      name: "Eye Contact",
      definition: "Seconds of appropriate eye contact during conversation",
      measurementType: "duration",
      baseline: 2,
      currentPhase: "Intervention Phase 1",
      goal: 10,
      status: "active",
      category: "social",
      domainId: "social",
      color: "#7c3aed",
    },
    {
      id: generateId(),
      clientId,
      name: "Turn Taking",
      definition: "Successful turn-taking exchanges during structured activities",
      measurementType: "frequency",
      baseline: 3,
      currentPhase: "Intervention Phase 1",
      goal: 12,
      status: "active",
      category: "social",
      domainId: "social",
      color: "#6d28d9",
    },
    {
      id: generateId(),
      clientId,
      name: "Greetings",
      definition: "Appropriate greetings to peers and adults",
      measurementType: "frequency",
      baseline: 2,
      currentPhase: "Intervention Phase 1",
      goal: 8,
      status: "active",
      category: "social",
      domainId: "social",
      color: "#5b21b6",
    },
    // Adaptive Skills Domain (1 goal)
    {
      id: generateId(),
      clientId,
      name: "Hand Washing",
      definition: "Independent completion of hand washing routine",
      measurementType: "percentage",
      baseline: 20,
      currentPhase: "Baseline",
      goal: 100,
      status: "active",
      category: "adaptive",
      domainId: "adaptive",
      color: "#3b82f6",
    },
  ]

  const sessionCount = 16
  const sessions: SessionData[] = []
  const progress = new Map<string, ProgressDataPoint[]>()

  // Generate progress patterns for each target
  const patterns: Array<"mastery" | "stalled" | "variance" | "inverse"> = [
    "mastery",
    "mastery",
    "mastery", // communication
    "inverse",
    "inverse", // behavior (decreasing is good)
    "mastery",
    "mastery",
    "mastery",
    "mastery", // social
    "mastery", // adaptive
  ]

  targets.forEach((target, idx) => {
    progress.set(target.id, [])
  })

  for (let i = 0; i < sessionCount; i++) {
    const daysAgo = (sessionCount - i - 1) * 2
    const date = randomDate(daysAgo)
    const isPhaseChange = i === Math.floor(sessionCount / 2)

    const sessionTargets = targets.map((target, idx) => {
      const pattern = patterns[idx]
      const values = generateProgressData(pattern, target.baseline, target.goal, sessionCount)

      progress.get(target.id)!.push({
        date,
        value: values[i],
        phase: i < sessionCount / 2 ? "Baseline" : "Intervention",
        phaseChange: isPhaseChange,
      })

      return {
        targetId: target.id,
        targetName: target.name,
        value: values[i],
      }
    })

    sessions.push({
      id: generateId(),
      clientId,
      date,
      startTime: "09:00",
      endTime: "11:00",
      therapistId: "staff-2",
      therapistName: "Marcus Johnson",
      targets: sessionTargets,
      notes: i === 2 ? "Client tired. Low engagement today." : i === 8 ? "Great progress on mands!" : "",
      status: "completed",
    })
  }

  return { client, targets, sessions, progress }
}

function generateStalledClient(): {
  client: Client
  targets: BehaviorTarget[]
  sessions: SessionData[]
  progress: Map<string, ProgressDataPoint[]>
  alert: Alert
} {
  const clientId = generateId()
  const client: Client = {
    id: clientId,
    name: "Jordan Martinez",
    dateOfBirth: "2017-08-22",
    diagnosis: "Autism Spectrum Disorder",
    insuranceProvider: "Aetna",
    assignedBCBA: "staff-1",
    assignedRBTs: ["staff-3"],
    status: "active",
    createdAt: randomDate(120),
    archetype: "stalled",
  }

  const targets: BehaviorTarget[] = [
    // Communication (2 goals)
    {
      id: generateId(),
      clientId,
      name: "Following Instructions",
      definition: "Client follows 2-step instructions within 5 seconds",
      measurementType: "percentage",
      baseline: 30,
      currentPhase: "Intervention Phase 1",
      goal: 80,
      status: "active",
      category: "communication",
      domainId: "communication",
      color: "#14b8a6",
    },
    {
      id: generateId(),
      clientId,
      name: "Receptive ID",
      definition: "Client correctly identifies named objects",
      measurementType: "percentage",
      baseline: 40,
      currentPhase: "Intervention Phase 1",
      goal: 90,
      status: "active",
      category: "communication",
      domainId: "communication",
      color: "#0d9488",
    },
    // Behavior (2 goals)
    {
      id: generateId(),
      clientId,
      name: "Self-Injurious Behavior",
      definition: "Instances of head-banging or self-hitting",
      measurementType: "frequency",
      baseline: 8,
      currentPhase: "Intervention Phase 1",
      goal: 0,
      status: "active",
      category: "behavior",
      domainId: "behavior",
      color: "#ef4444",
    },
    {
      id: generateId(),
      clientId,
      name: "Elopement",
      definition: "Attempts to leave designated area",
      measurementType: "frequency",
      baseline: 5,
      currentPhase: "Intervention Phase 1",
      goal: 0,
      status: "active",
      category: "behavior",
      domainId: "behavior",
      color: "#dc2626",
    },
    // Social (1 goal)
    {
      id: generateId(),
      clientId,
      name: "Peer Interaction",
      definition: "Appropriate interactions with same-age peers",
      measurementType: "frequency",
      baseline: 2,
      currentPhase: "Baseline",
      goal: 10,
      status: "active",
      category: "social",
      domainId: "social",
      color: "#8b5cf6",
    },
    // Adaptive (1 goal)
    {
      id: generateId(),
      clientId,
      name: "Toileting",
      definition: "Independent bathroom routine completion",
      measurementType: "percentage",
      baseline: 10,
      currentPhase: "Baseline",
      goal: 90,
      status: "active",
      category: "adaptive",
      domainId: "adaptive",
      color: "#3b82f6",
    },
  ]

  const sessionCount = 16
  const sessions: SessionData[] = []
  const progress = new Map<string, ProgressDataPoint[]>()

  targets.forEach((target) => {
    progress.set(target.id, [])
  })

  for (let i = 0; i < sessionCount; i++) {
    const daysAgo = (sessionCount - i - 1) * 2
    const date = randomDate(daysAgo)

    const sessionTargets = targets.map((target, idx) => {
      const pattern = idx < 2 ? "stalled" : idx < 4 ? "stalled" : "mastery"
      const values = generateProgressData(pattern as any, target.baseline, target.goal, sessionCount)

      progress.get(target.id)!.push({
        date,
        value: values[i],
        phase: "Intervention",
        phaseChange: false,
      })

      return {
        targetId: target.id,
        targetName: target.name,
        value: values[i],
      }
    })

    sessions.push({
      id: generateId(),
      clientId,
      date,
      startTime: "11:00",
      endTime: "13:00",
      therapistId: "staff-3",
      therapistName: "Emily Rodriguez",
      targets: sessionTargets,
      notes: "",
      status: "completed",
    })
  }

  const alert: Alert = {
    id: generateId(),
    type: "error",
    title: "Client Stalled",
    description: `${client.name} - 14 days without progress on Following Instructions`,
    clientId,
    clientName: client.name,
    createdAt: new Date().toISOString(),
    dismissed: false,
  }

  return { client, targets, sessions, progress, alert }
}

function generateVarianceClient(): {
  client: Client
  targets: BehaviorTarget[]
  sessions: SessionData[]
  progress: Map<string, ProgressDataPoint[]>
  alert: Alert
} {
  const clientId = generateId()
  const client: Client = {
    id: clientId,
    name: "Riley Kim",
    dateOfBirth: "2019-01-10",
    diagnosis: "Autism Spectrum Disorder",
    insuranceProvider: "United Healthcare",
    assignedBCBA: "staff-1",
    assignedRBTs: ["staff-2", "staff-3"],
    status: "active",
    createdAt: randomDate(60),
    archetype: "variance",
  }

  const targets: BehaviorTarget[] = [
    // Communication (1 goal)
    {
      id: generateId(),
      clientId,
      name: "Intraverbals",
      definition: "Answers WH questions appropriately",
      measurementType: "percentage",
      baseline: 25,
      currentPhase: "Intervention Phase 1",
      goal: 75,
      status: "active",
      category: "communication",
      domainId: "communication",
      color: "#14b8a6",
    },
    // Behavior (1 goal)
    {
      id: generateId(),
      clientId,
      name: "Stereotypy",
      definition: "Duration of repetitive motor movements",
      measurementType: "duration",
      baseline: 20,
      currentPhase: "Intervention Phase 1",
      goal: 5,
      status: "active",
      category: "behavior",
      domainId: "behavior",
      color: "#f97316",
    },
    // Social (2 goals)
    {
      id: generateId(),
      clientId,
      name: "Social Greetings",
      definition: "Initiates greetings with peers and adults",
      measurementType: "frequency",
      baseline: 2,
      currentPhase: "Intervention Phase 1",
      goal: 10,
      status: "active",
      category: "social",
      domainId: "social",
      color: "#8b5cf6",
    },
    {
      id: generateId(),
      clientId,
      name: "Joint Attention",
      definition: "Shares attention with others on objects/events",
      measurementType: "frequency",
      baseline: 3,
      currentPhase: "Intervention Phase 1",
      goal: 15,
      status: "active",
      category: "social",
      domainId: "social",
      color: "#7c3aed",
    },
    // Adaptive (2 goals)
    {
      id: generateId(),
      clientId,
      name: "Dressing",
      definition: "Independent dressing routine completion",
      measurementType: "percentage",
      baseline: 30,
      currentPhase: "Baseline",
      goal: 90,
      status: "active",
      category: "adaptive",
      domainId: "adaptive",
      color: "#3b82f6",
    },
    {
      id: generateId(),
      clientId,
      name: "Feeding",
      definition: "Independent use of utensils during meals",
      measurementType: "percentage",
      baseline: 50,
      currentPhase: "Intervention Phase 1",
      goal: 95,
      status: "active",
      category: "adaptive",
      domainId: "adaptive",
      color: "#2563eb",
    },
  ]

  const sessionCount = 12
  const sessions: SessionData[] = []
  const progress = new Map<string, ProgressDataPoint[]>()

  targets.forEach((target) => {
    progress.set(target.id, [])
  })

  for (let i = 0; i < sessionCount; i++) {
    const daysAgo = (sessionCount - i - 1) * 2
    const date = randomDate(daysAgo)

    const sessionTargets = targets.map((target) => {
      const values = generateProgressData("variance", target.baseline, target.goal, sessionCount)

      progress.get(target.id)!.push({
        date,
        value: values[i],
        phase: "Intervention",
        phaseChange: false,
      })

      return {
        targetId: target.id,
        targetName: target.name,
        value: values[i],
      }
    })

    sessions.push({
      id: generateId(),
      clientId,
      date,
      startTime: "14:00",
      endTime: "16:00",
      therapistId: i % 2 === 0 ? "staff-2" : "staff-3",
      therapistName: i % 2 === 0 ? "Marcus Johnson" : "Emily Rodriguez",
      targets: sessionTargets,
      notes: "",
      status: "completed",
    })
  }

  const alert: Alert = {
    id: generateId(),
    type: "warning",
    title: "High Variance Detected",
    description: `${client.name} - Check Internal Validity`,
    clientId,
    clientName: client.name,
    createdAt: new Date().toISOString(),
    dismissed: false,
  }

  return { client, targets, sessions, progress, alert }
}

export function generateTodaySchedule(clients: Client[], targets: BehaviorTarget[]): ScheduleItem[] {
  if (clients.length === 0) return []

  const schedule: ScheduleItem[] = []
  const times = ["09:00", "11:00", "14:00", "16:00"]
  const endTimes = ["11:00", "13:00", "16:00", "18:00"]

  clients.slice(0, 3).forEach((client, index) => {
    const clientTargets = targets.filter((t) => t.clientId === client.id)

    schedule.push({
      id: generateId(),
      clientId: client.id,
      clientName: client.name,
      startTime: times[index],
      endTime: endTimes[index],
      type: "session",
      status: index === 0 ? "completed" : index === 1 ? "in-progress" : "scheduled",
      targetGoals: clientTargets.slice(0, 3).map((t) => ({
        id: t.id,
        name: t.name,
        color: t.color,
      })),
    })
  })

  schedule.push({
    id: generateId(),
    clientId: "",
    clientName: "Lunch",
    startTime: "12:00",
    endTime: "13:00",
    type: "break",
    status: "scheduled",
  })

  return schedule.sort((a, b) => a.startTime.localeCompare(b.startTime))
}

export function generateClinicalMessages(clients: Client[], staff: StaffMember[]): ClinicalMessage[] {
  const messages: ClinicalMessage[] = []

  if (clients.length === 0 || staff.length === 0) return messages

  const bcba = staff.find((s) => s.role === "BCBA")
  const rbts = staff.filter((s) => s.role === "RBT")

  // Generate messages for first client (Alex Thompson - mastery)
  const client1 = clients[0]
  if (client1 && bcba) {
    // Pinned instruction from BCBA
    messages.push({
      id: generateId(),
      clientId: client1.id,
      authorId: bcba.id,
      authorName: bcba.name,
      authorRole: "BCBA",
      content:
        "PROTOCOL UPDATE: When targeting mand requests, wait 3 seconds before prompting. Document any spontaneous mands separately.",
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      isPinned: true,
      isInstruction: true,
      readBy: [bcba.id, ...(rbts[0] ? [rbts[0].id] : [])],
    })

    // RBT session note
    if (rbts[0]) {
      messages.push({
        id: generateId(),
        clientId: client1.id,
        authorId: rbts[0].id,
        authorName: rbts[0].name,
        authorRole: "RBT",
        content:
          "Great session today! Alex initiated 3 unprompted mand requests for 'juice' and 'crackers'. Also noticed increased eye contact during play activities.",
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        isPinned: false,
        isInstruction: false,
        readBy: [rbts[0].id],
      })

      // BCBA reply
      messages.push({
        id: generateId(),
        clientId: client1.id,
        authorId: bcba.id,
        authorName: bcba.name,
        authorRole: "BCBA",
        content:
          "Excellent progress! Let's increase the reinforcement delay to 5 seconds next week. Please track the latency between SD and response.",
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        isPinned: false,
        isInstruction: false,
        readBy: [bcba.id],
        parentMessageId: messages[messages.length - 1].id,
      })
    }
  }

  // Generate messages for second client (Jordan Martinez - stalled)
  const client2 = clients[1]
  if (client2 && bcba && rbts[1]) {
    messages.push({
      id: generateId(),
      clientId: client2.id,
      authorId: bcba.id,
      authorName: bcba.name,
      authorRole: "BCBA",
      content:
        "URGENT: We need to discuss Jordan's stalled progress on following instructions. Let's schedule a team meeting to review the intervention plan.",
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      isPinned: true,
      isInstruction: false,
      readBy: [bcba.id],
    })

    messages.push({
      id: generateId(),
      clientId: client2.id,
      authorId: rbts[1].id,
      authorName: rbts[1].name,
      authorRole: "RBT",
      content:
        "I've noticed Jordan responds better in the morning sessions. Could we try shifting the target instruction trials to the first 30 minutes?",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      isPinned: false,
      isInstruction: false,
      readBy: [rbts[1].id],
    })
  }

  return messages
}

export function generateCalendarEvents(clients: Client[], staff: StaffMember[]): CalendarEvent[] {
  const events: CalendarEvent[] = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  if (clients.length === 0 || staff.length === 0) return events

  const colors = {
    session: "#14b8a6",
    supervision: "#8b5cf6",
    meeting: "#3b82f6",
    assessment: "#f97316",
    training: "#ec4899",
    other: "#6b7280",
  }

  // Generate sessions for current week
  for (let day = 0; day < 7; day++) {
    const date = new Date(today)
    date.setDate(today.getDate() + day)
    const isWeekend = date.getDay() === 0 || date.getDay() === 6

    if (!isWeekend) {
      // Morning session - Client 1
      if (clients[0]) {
        const startTime = new Date(date)
        startTime.setHours(9, 0, 0, 0)
        const endTime = new Date(date)
        endTime.setHours(11, 0, 0, 0)

        events.push({
          id: generateId(),
          title: `Session: ${clients[0].name}`,
          clientId: clients[0].id,
          clientName: clients[0].name,
          staffIds: [staff[1]?.id || staff[0].id],
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          type: "session",
          location: "Room A",
          isRecurring: true,
          recurrencePattern: "weekly",
          color: colors.session,
          status: day === 0 ? "completed" : "scheduled",
        })
      }

      // Afternoon session - Client 2
      if (clients[1]) {
        const startTime = new Date(date)
        startTime.setHours(14, 0, 0, 0)
        const endTime = new Date(date)
        endTime.setHours(16, 0, 0, 0)

        events.push({
          id: generateId(),
          title: `Session: ${clients[1].name}`,
          clientId: clients[1].id,
          clientName: clients[1].name,
          staffIds: [staff[2]?.id || staff[0].id],
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          type: "session",
          location: "Room B",
          isRecurring: true,
          recurrencePattern: "weekly",
          color: colors.session,
          status: "scheduled",
        })
      }
    }
  }

  // Add supervision meeting (Wednesday)
  const wednesday = new Date(today)
  wednesday.setDate(today.getDate() + ((3 - today.getDay() + 7) % 7))
  const supervisionStart = new Date(wednesday)
  supervisionStart.setHours(12, 0, 0, 0)
  const supervisionEnd = new Date(wednesday)
  supervisionEnd.setHours(13, 0, 0, 0)

  events.push({
    id: generateId(),
    title: "RBT Supervision",
    staffIds: staff.map((s) => s.id),
    startTime: supervisionStart.toISOString(),
    endTime: supervisionEnd.toISOString(),
    type: "supervision",
    location: "Conference Room",
    notes: "Weekly supervision meeting - bring session notes",
    isRecurring: true,
    recurrencePattern: "weekly",
    color: colors.supervision,
    status: "scheduled",
  })

  // Add team meeting (Friday)
  const friday = new Date(today)
  friday.setDate(today.getDate() + ((5 - today.getDay() + 7) % 7))
  const meetingStart = new Date(friday)
  meetingStart.setHours(16, 0, 0, 0)
  const meetingEnd = new Date(friday)
  meetingEnd.setHours(17, 0, 0, 0)

  events.push({
    id: generateId(),
    title: "Team Meeting",
    staffIds: staff.map((s) => s.id),
    startTime: meetingStart.toISOString(),
    endTime: meetingEnd.toISOString(),
    type: "meeting",
    location: "Conference Room",
    notes: "Weekly team sync - discuss client progress and upcoming assessments",
    isRecurring: true,
    recurrencePattern: "weekly",
    color: colors.meeting,
    status: "scheduled",
  })

  // Add assessment (next Tuesday)
  const tuesday = new Date(today)
  tuesday.setDate(today.getDate() + ((2 - today.getDay() + 7) % 7) + 7)
  const assessmentStart = new Date(tuesday)
  assessmentStart.setHours(10, 0, 0, 0)
  const assessmentEnd = new Date(tuesday)
  assessmentEnd.setHours(12, 0, 0, 0)

  if (clients[2]) {
    events.push({
      id: generateId(),
      title: `Assessment: ${clients[2].name}`,
      clientId: clients[2].id,
      clientName: clients[2].name,
      staffIds: [staff[0].id],
      startTime: assessmentStart.toISOString(),
      endTime: assessmentEnd.toISOString(),
      type: "assessment",
      location: "Room A",
      notes: "Quarterly progress assessment",
      isRecurring: false,
      color: colors.assessment,
      status: "scheduled",
    })
  }

  return events
}

export function generateSyntheticData() {
  const staff = generateStaff()
  const mastery = generateMasteryClient()
  const stalled = generateStalledClient()
  const variance = generateVarianceClient()

  const clients = [mastery.client, stalled.client, variance.client]
  const targets = [...mastery.targets, ...stalled.targets, ...variance.targets]
  const sessions = [...mastery.sessions, ...stalled.sessions, ...variance.sessions]
  const alerts = [stalled.alert, variance.alert]
  const schedule = generateTodaySchedule(clients, targets)
  const messages = generateClinicalMessages(clients, staff)
  const calendarEvents = generateCalendarEvents(clients, staff)

  staff[0].caseload = clients.map((c) => c.id)

  return {
    staff,
    clients,
    targets,
    sessions,
    alerts,
    schedule,
    messages,
    calendarEvents,
    currentUser: staff[0],
  }
}
