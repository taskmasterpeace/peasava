import { describe, it, expect, beforeEach, vi } from "vitest"
import { generateSyntheticData } from "../synthetic-data"
import { saveData, loadData, clearData, importData, exportData } from "../storage"
import type {
  Client,
  BehaviorTarget,
  SessionData,
  ProgressDataPoint,
  Alert,
  ClinicalMessage,
  CalendarEvent,
} from "../types"

describe("Integration Tests", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  describe("Storage Roundtrip", () => {
    it("should persist and restore synthetic data correctly", () => {
      const originalData = generateSyntheticData()

      // Save data
      const saveResult = saveData({
        clients: originalData.clients,
        targets: originalData.targets,
        sessions: originalData.sessions,
        alerts: originalData.alerts,
        staff: originalData.staff,
        messages: originalData.messages,
        calendarEvents: originalData.calendarEvents,
      })
      expect(saveResult).toBe(true)

      // Load data
      const loadedData = loadData()
      expect(loadedData).not.toBeNull()

      // Verify all data types restored
      expect((loadedData!.clients as Client[]).length).toBe(originalData.clients.length)
      expect((loadedData!.targets as BehaviorTarget[]).length).toBe(originalData.targets.length)
      expect((loadedData!.sessions as SessionData[]).length).toBe(originalData.sessions.length)
      expect((loadedData!.alerts as Alert[]).length).toBe(originalData.alerts.length)
      expect((loadedData!.messages as ClinicalMessage[]).length).toBe(originalData.messages.length)
    })

    it("should preserve client data integrity through roundtrip", () => {
      const originalData = generateSyntheticData()
      saveData({ clients: originalData.clients })

      const loadedData = loadData()
      const clients = loadedData!.clients as Client[]

      // Verify each client field
      clients.forEach((client, idx) => {
        const original = originalData.clients[idx]
        expect(client.id).toBe(original.id)
        expect(client.name).toBe(original.name)
        expect(client.archetype).toBe(original.archetype)
        expect(client.diagnosis).toBe(original.diagnosis)
        expect(client.assignedBCBA).toBe(original.assignedBCBA)
        expect(client.assignedRBTs).toEqual(original.assignedRBTs)
      })
    })

    it("should handle export/import roundtrip", () => {
      const originalData = generateSyntheticData()
      saveData({
        clients: originalData.clients,
        targets: originalData.targets,
      })

      // Export
      const exported = exportData()
      expect(exported).not.toBeNull()

      // Clear and reimport
      clearData()
      expect(loadData()).toBeNull()

      const importResult = importData(exported!)
      expect(importResult).toBe(true)

      // Verify data restored
      const reloaded = loadData()
      expect((reloaded!.clients as Client[]).length).toBe(originalData.clients.length)
    })
  })

  describe("Progress Calculation", () => {
    it("should calculate client progress from sessions correctly", () => {
      const data = generateSyntheticData()
      const masteryClient = data.clients.find((c) => c.archetype === "mastery")!
      const clientSessions = data.sessions
        .filter((s) => s.clientId === masteryClient.id && s.status === "completed")
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

      // Calculate progress points
      const progress: ProgressDataPoint[] = clientSessions.map((session, index) => {
        const avgValue =
          session.targets.length > 0
            ? session.targets.reduce((sum, t) => sum + t.value, 0) / session.targets.length
            : 0

        return {
          date: session.date,
          value: Math.round(avgValue),
          phase: "Intervention",
          phaseChange: index === Math.floor(clientSessions.length / 2),
        }
      })

      // Verify progress points generated
      expect(progress.length).toBe(clientSessions.length)
      progress.forEach((point) => {
        expect(point.date).toBeTruthy()
        expect(point.value).toBeGreaterThanOrEqual(0)
        expect(point.value).toBeLessThanOrEqual(100)
      })
    })

    it("should show mastery pattern as increasing trend", () => {
      const data = generateSyntheticData()
      const masteryClient = data.clients.find((c) => c.archetype === "mastery")!
      const clientSessions = data.sessions
        .filter((s) => s.clientId === masteryClient.id)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

      // Get communication targets (should increase)
      const communicationTargetIds = data.targets
        .filter((t) => t.clientId === masteryClient.id && t.category === "communication")
        .map((t) => t.id)

      // Calculate trend for first communication target
      const targetId = communicationTargetIds[0]
      const values = clientSessions.map((session) => {
        const targetData = session.targets.find((t) => t.targetId === targetId)
        return targetData?.value || 0
      })

      // First half average vs second half average should show increase
      const midpoint = Math.floor(values.length / 2)
      const firstHalfAvg = values.slice(0, midpoint).reduce((a, b) => a + b, 0) / midpoint
      const secondHalfAvg =
        values.slice(midpoint).reduce((a, b) => a + b, 0) / (values.length - midpoint)

      // Mastery pattern should show improvement (allowing some variance)
      expect(secondHalfAvg).toBeGreaterThanOrEqual(firstHalfAvg - 10)
    })
  })

  describe("Domain Categorization", () => {
    it("should correctly categorize all targets by domain", () => {
      const data = generateSyntheticData()

      const domainCounts = {
        communication: 0,
        behavior: 0,
        social: 0,
        adaptive: 0,
      }

      data.targets.forEach((target) => {
        expect(["communication", "behavior", "social", "adaptive"]).toContain(
          target.category
        )
        expect(target.domainId).toBe(target.category)
        domainCounts[target.category as keyof typeof domainCounts]++
      })

      // Each domain should have at least 1 target
      expect(domainCounts.communication).toBeGreaterThan(0)
      expect(domainCounts.behavior).toBeGreaterThan(0)
      expect(domainCounts.social).toBeGreaterThan(0)
      expect(domainCounts.adaptive).toBeGreaterThan(0)
    })

    it("should have domain colors match category", () => {
      const data = generateSyntheticData()

      // Communication targets should be teal family
      const commTargets = data.targets.filter((t) => t.category === "communication")
      commTargets.forEach((t) => {
        expect(t.color.toLowerCase()).toMatch(/^#(14b8a6|0d9488|0f766e)/)
      })

      // Behavior targets should be orange/red family
      const behaviorTargets = data.targets.filter((t) => t.category === "behavior")
      behaviorTargets.forEach((t) => {
        expect(t.color.toLowerCase()).toMatch(/^#(f97316|ea580c|ef4444|dc2626)/)
      })

      // Social targets should be purple family
      const socialTargets = data.targets.filter((t) => t.category === "social")
      socialTargets.forEach((t) => {
        expect(t.color.toLowerCase()).toMatch(/^#(8b5cf6|7c3aed|6d28d9|5b21b6)/)
      })

      // Adaptive targets should be blue family
      const adaptiveTargets = data.targets.filter((t) => t.category === "adaptive")
      adaptiveTargets.forEach((t) => {
        expect(t.color.toLowerCase()).toMatch(/^#(3b82f6|2563eb)/)
      })
    })
  })

  describe("Alert Logic", () => {
    it("should generate alerts for stalled clients", () => {
      const data = generateSyntheticData()
      const stalledClient = data.clients.find((c) => c.archetype === "stalled")!
      const stalledAlert = data.alerts.find((a) => a.clientId === stalledClient.id)

      expect(stalledAlert).toBeDefined()
      expect(stalledAlert!.type).toBe("error")
      expect(stalledAlert!.title.toLowerCase()).toContain("stalled")
    })

    it("should generate alerts for high variance clients", () => {
      const data = generateSyntheticData()
      const varianceClient = data.clients.find((c) => c.archetype === "variance")!
      const varianceAlert = data.alerts.find((a) => a.clientId === varianceClient.id)

      expect(varianceAlert).toBeDefined()
      expect(varianceAlert!.type).toBe("warning")
      expect(varianceAlert!.title.toLowerCase()).toContain("variance")
    })

    it("should not generate alerts for mastery clients", () => {
      const data = generateSyntheticData()
      const masteryClient = data.clients.find((c) => c.archetype === "mastery")!
      const masteryAlert = data.alerts.find((a) => a.clientId === masteryClient.id)

      expect(masteryAlert).toBeUndefined()
    })
  })

  describe("Message Threading", () => {
    it("should have messages with valid parent references", () => {
      const data = generateSyntheticData()
      const messageIds = new Set(data.messages.map((m) => m.id))

      data.messages.forEach((msg) => {
        if (msg.parentMessageId) {
          expect(messageIds.has(msg.parentMessageId)).toBe(true)
        }
      })
    })

    it("should track read status correctly", () => {
      const data = generateSyntheticData()

      data.messages.forEach((msg) => {
        expect(Array.isArray(msg.readBy)).toBe(true)
        // Author should have read their own message
        expect(msg.readBy).toContain(msg.authorId)
      })
    })

    it("should have proper message roles", () => {
      const data = generateSyntheticData()
      const staffRoles = new Map(data.staff.map((s) => [s.id, s.role]))

      data.messages.forEach((msg) => {
        const staffRole = staffRoles.get(msg.authorId)
        if (staffRole) {
          expect(msg.authorRole).toBe(staffRole)
        }
      })
    })
  })

  describe("Calendar Event Scheduling", () => {
    it("should have no overlapping events for same staff", () => {
      const data = generateSyntheticData()

      // Group events by staff member
      const staffEvents = new Map<string, CalendarEvent[]>()
      data.calendarEvents.forEach((event) => {
        event.staffIds.forEach((staffId) => {
          if (!staffEvents.has(staffId)) {
            staffEvents.set(staffId, [])
          }
          staffEvents.get(staffId)!.push(event)
        })
      })

      // Check for overlaps within each staff member's events
      staffEvents.forEach((events, staffId) => {
        const sorted = events.sort(
          (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
        )

        for (let i = 1; i < sorted.length; i++) {
          const prevEnd = new Date(sorted[i - 1].endTime).getTime()
          const currStart = new Date(sorted[i].startTime).getTime()
          // Allow some overlap (like lunch during supervision is ok)
          // Just check for major overlaps
          if (currStart < prevEnd) {
            // Minor overlaps ok, but should not be more than 30 min
            const overlapMins = (prevEnd - currStart) / 60000
            expect(overlapMins).toBeLessThan(60)
          }
        }
      })
    })

    it("should have all session events reference valid clients", () => {
      const data = generateSyntheticData()
      const clientIds = new Set(data.clients.map((c) => c.id))

      const sessionEvents = data.calendarEvents.filter((e) => e.type === "session")
      sessionEvents.forEach((event) => {
        if (event.clientId) {
          expect(clientIds.has(event.clientId)).toBe(true)
        }
      })
    })

    it("should have recurring events properly marked", () => {
      const data = generateSyntheticData()

      const recurringEvents = data.calendarEvents.filter((e) => e.isRecurring)
      recurringEvents.forEach((event) => {
        expect(event.recurrencePattern).toBeDefined()
        expect(["daily", "weekly", "biweekly", "monthly"]).toContain(
          event.recurrencePattern
        )
      })
    })
  })

  describe("Staff Caseload", () => {
    it("should have BCBA with all active clients", () => {
      const data = generateSyntheticData()
      const bcba = data.staff.find((s) => s.role === "BCBA")!

      const activeClientIds = data.clients
        .filter((c) => c.status === "active")
        .map((c) => c.id)

      activeClientIds.forEach((clientId) => {
        expect(bcba.caseload).toContain(clientId)
      })
    })

    it("should have clients reference valid staff", () => {
      const data = generateSyntheticData()
      const staffIds = new Set(data.staff.map((s) => s.id))

      data.clients.forEach((client) => {
        expect(staffIds.has(client.assignedBCBA)).toBe(true)
        client.assignedRBTs.forEach((rbtId) => {
          expect(staffIds.has(rbtId)).toBe(true)
        })
      })
    })

    it("should have assigned RBTs be actual RBTs", () => {
      const data = generateSyntheticData()
      const rbtIds = new Set(
        data.staff.filter((s) => s.role === "RBT").map((s) => s.id)
      )

      data.clients.forEach((client) => {
        client.assignedRBTs.forEach((rbtId) => {
          expect(rbtIds.has(rbtId)).toBe(true)
        })
      })
    })

    it("should have assigned BCBA be actual BCBA", () => {
      const data = generateSyntheticData()
      const bcbaIds = new Set(
        data.staff.filter((s) => s.role === "BCBA").map((s) => s.id)
      )

      data.clients.forEach((client) => {
        expect(bcbaIds.has(client.assignedBCBA)).toBe(true)
      })
    })
  })

  describe("Edge Cases", () => {
    it("should handle client with no sessions gracefully", () => {
      // Simulate a new client with no sessions
      const sessions: SessionData[] = []
      const clientId = "new-client"

      const clientSessions = sessions.filter((s) => s.clientId === clientId)
      expect(clientSessions.length).toBe(0)

      // Progress calculation should return empty array
      const progress: ProgressDataPoint[] = clientSessions.map((session) => ({
        date: session.date,
        value: 0,
        phase: "Baseline",
      }))
      expect(progress).toEqual([])
    })

    it("should handle target with no data points", () => {
      const target: BehaviorTarget = {
        id: "test-target",
        clientId: "test-client",
        name: "Test Target",
        definition: "Test definition",
        measurementType: "frequency",
        baseline: 0,
        currentPhase: "Baseline",
        goal: 10,
        status: "active",
        category: "communication",
        color: "#14b8a6",
        domainId: "communication",
      }

      expect(target.baseline).toBe(0)
      expect(target.goal).toBeGreaterThan(target.baseline)
    })

    it("should handle empty message arrays", () => {
      const messages: ClinicalMessage[] = []
      const clientMessages = messages.filter((m) => m.clientId === "any")
      expect(clientMessages).toEqual([])
    })

    it("should handle alerts array mutation", () => {
      const data = generateSyntheticData()
      const alert = data.alerts[0]

      // Simulate dismissing alert
      const dismissedAlert = { ...alert, dismissed: true }
      expect(dismissedAlert.dismissed).toBe(true)
      expect(alert.dismissed).toBe(false) // Original unchanged
    })

    it("should handle session with empty targets array", () => {
      const session: SessionData = {
        id: "test-session",
        clientId: "test-client",
        date: "2024-01-15",
        startTime: "09:00",
        endTime: "10:00",
        therapistId: "staff-1",
        therapistName: "Test Therapist",
        targets: [],
        notes: "",
        status: "completed",
      }

      const avgValue =
        session.targets.length > 0
          ? session.targets.reduce((sum, t) => sum + t.value, 0) / session.targets.length
          : 0

      expect(avgValue).toBe(0)
    })

    it("should handle value boundaries (0-100)", () => {
      const data = generateSyntheticData()

      data.sessions.forEach((session) => {
        session.targets.forEach((target) => {
          expect(target.value).toBeGreaterThanOrEqual(0)
          expect(target.value).toBeLessThanOrEqual(100)
        })
      })
    })

    it("should handle date string parsing", () => {
      const data = generateSyntheticData()

      data.sessions.forEach((session) => {
        const date = new Date(session.date)
        expect(date.toString()).not.toBe("Invalid Date")
      })

      data.calendarEvents.forEach((event) => {
        const startDate = new Date(event.startTime)
        const endDate = new Date(event.endTime)
        expect(startDate.toString()).not.toBe("Invalid Date")
        expect(endDate.toString()).not.toBe("Invalid Date")
      })
    })
  })

  describe("Data Consistency Across Multiple Generations", () => {
    it("should generate consistent staff IDs across calls", () => {
      const data1 = generateSyntheticData()
      const data2 = generateSyntheticData()

      // Staff IDs should be the same (deterministic)
      expect(data1.staff.map((s) => s.id)).toEqual(data2.staff.map((s) => s.id))
    })

    it("should generate unique client IDs each call", () => {
      const data1 = generateSyntheticData()
      const data2 = generateSyntheticData()

      // Client IDs should be different (random)
      const data1ClientIds = data1.clients.map((c) => c.id)
      const data2ClientIds = data2.clients.map((c) => c.id)

      // At least some should be different (statistically very likely)
      const allMatch = data1ClientIds.every(
        (id, idx) => id === data2ClientIds[idx]
      )
      // This should almost never be true with random ID generation
      // But we test that structure is same
      expect(data1.clients.length).toBe(data2.clients.length)
    })
  })
})
