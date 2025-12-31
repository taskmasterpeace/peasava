import { describe, it, expect, beforeEach } from "vitest"
import {
  generateSyntheticData,
  generateStaff,
  generateTodaySchedule,
  generateClinicalMessages,
  generateCalendarEvents,
} from "../synthetic-data"
import type {
  Client,
  BehaviorTarget,
  SessionData,
  StaffMember,
  Alert,
  ClinicalMessage,
  CalendarEvent,
  DomainCategory,
} from "../types"
import { DOMAINS } from "../types"

describe("Synthetic Data Generation", () => {
  let data: ReturnType<typeof generateSyntheticData>

  beforeEach(() => {
    data = generateSyntheticData()
  })

  describe("Overall Data Structure", () => {
    it("should generate all required data types", () => {
      expect(data.staff).toBeDefined()
      expect(data.clients).toBeDefined()
      expect(data.targets).toBeDefined()
      expect(data.sessions).toBeDefined()
      expect(data.alerts).toBeDefined()
      expect(data.schedule).toBeDefined()
      expect(data.messages).toBeDefined()
      expect(data.calendarEvents).toBeDefined()
      expect(data.currentUser).toBeDefined()
    })

    it("should generate non-empty arrays", () => {
      expect(data.staff.length).toBeGreaterThan(0)
      expect(data.clients.length).toBeGreaterThan(0)
      expect(data.targets.length).toBeGreaterThan(0)
      expect(data.sessions.length).toBeGreaterThan(0)
      expect(data.alerts.length).toBeGreaterThan(0)
    })

    it("should generate exactly 3 clients (mastery, stalled, variance)", () => {
      expect(data.clients.length).toBe(3)
      const archetypes = data.clients.map((c) => c.archetype)
      expect(archetypes).toContain("mastery")
      expect(archetypes).toContain("stalled")
      expect(archetypes).toContain("variance")
    })

    it("should generate exactly 3 staff members", () => {
      expect(data.staff.length).toBe(3)
    })

    it("should have current user as first staff member (BCBA)", () => {
      expect(data.currentUser).toBeDefined()
      expect(data.currentUser.role).toBe("BCBA")
      expect(data.currentUser.id).toBe(data.staff[0].id)
    })
  })

  describe("Staff Generation", () => {
    it("should have valid staff structure", () => {
      data.staff.forEach((staff) => {
        expect(staff.id).toBeTruthy()
        expect(staff.name).toBeTruthy()
        expect(staff.email).toBeTruthy()
        expect(["BCBA", "RBT", "Admin"]).toContain(staff.role)
        expect(Array.isArray(staff.caseload)).toBe(true)
      })
    })

    it("should have 1 BCBA and 2 RBTs", () => {
      const bcbas = data.staff.filter((s) => s.role === "BCBA")
      const rbts = data.staff.filter((s) => s.role === "RBT")
      expect(bcbas.length).toBe(1)
      expect(rbts.length).toBe(2)
    })

    it("should have BCBA with all clients in caseload", () => {
      const bcba = data.staff.find((s) => s.role === "BCBA")!
      expect(bcba.caseload.length).toBe(3)
      data.clients.forEach((client) => {
        expect(bcba.caseload).toContain(client.id)
      })
    })

    it("should have valid email format", () => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      data.staff.forEach((staff) => {
        expect(emailRegex.test(staff.email)).toBe(true)
      })
    })
  })

  describe("Client Generation", () => {
    it("should have valid client structure", () => {
      data.clients.forEach((client) => {
        expect(client.id).toBeTruthy()
        expect(client.name).toBeTruthy()
        expect(client.dateOfBirth).toBeTruthy()
        expect(client.diagnosis).toBeTruthy()
        expect(client.insuranceProvider).toBeTruthy()
        expect(client.assignedBCBA).toBeTruthy()
        expect(Array.isArray(client.assignedRBTs)).toBe(true)
        expect(["active", "inactive", "discharged"]).toContain(client.status)
        expect(client.createdAt).toBeTruthy()
      })
    })

    it("should have valid date format for dateOfBirth", () => {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/
      data.clients.forEach((client) => {
        expect(dateRegex.test(client.dateOfBirth)).toBe(true)
      })
    })

    it("should reference valid staff IDs", () => {
      const staffIds = data.staff.map((s) => s.id)
      data.clients.forEach((client) => {
        expect(staffIds).toContain(client.assignedBCBA)
        client.assignedRBTs.forEach((rbtId) => {
          expect(staffIds).toContain(rbtId)
        })
      })
    })

    it("should have all clients as active", () => {
      data.clients.forEach((client) => {
        expect(client.status).toBe("active")
      })
    })
  })

  describe("Behavior Target Generation", () => {
    it("should have valid target structure", () => {
      data.targets.forEach((target) => {
        expect(target.id).toBeTruthy()
        expect(target.clientId).toBeTruthy()
        expect(target.name).toBeTruthy()
        expect(target.definition).toBeTruthy()
        expect(["frequency", "duration", "percentage", "interval"]).toContain(
          target.measurementType
        )
        expect(typeof target.baseline).toBe("number")
        expect(typeof target.goal).toBe("number")
        expect(["active", "mastered", "on-hold"]).toContain(target.status)
        expect(target.category).toBeTruthy()
        expect(target.domainId).toBeTruthy()
        expect(target.color).toBeTruthy()
      })
    })

    it("should reference valid client IDs", () => {
      const clientIds = data.clients.map((c) => c.id)
      data.targets.forEach((target) => {
        expect(clientIds).toContain(target.clientId)
      })
    })

    it("should have targets for all 4 domains", () => {
      const domains = new Set(data.targets.map((t) => t.domainId))
      expect(domains.has("communication")).toBe(true)
      expect(domains.has("behavior")).toBe(true)
      expect(domains.has("social")).toBe(true)
      expect(domains.has("adaptive")).toBe(true)
    })

    it("should have valid color hex codes", () => {
      const hexRegex = /^#[0-9a-fA-F]{6}$/
      data.targets.forEach((target) => {
        expect(hexRegex.test(target.color)).toBe(true)
      })
    })

    it("should have each client with multiple targets", () => {
      data.clients.forEach((client) => {
        const clientTargets = data.targets.filter((t) => t.clientId === client.id)
        expect(clientTargets.length).toBeGreaterThan(0)
      })
    })

    it("should have baseline less than goal for increase targets", () => {
      // Communication, social, adaptive targets should increase
      const increaseTargets = data.targets.filter(
        (t) =>
          t.category === "communication" ||
          t.category === "social" ||
          t.category === "adaptive"
      )
      increaseTargets.forEach((target) => {
        expect(target.baseline).toBeLessThan(target.goal)
      })
    })

    it("should have baseline greater than goal for behavior reduction", () => {
      // Behavior targets should decrease (reduction)
      const behaviorTargets = data.targets.filter((t) => t.category === "behavior")
      behaviorTargets.forEach((target) => {
        expect(target.baseline).toBeGreaterThan(target.goal)
      })
    })
  })

  describe("Session Data Generation", () => {
    it("should have valid session structure", () => {
      data.sessions.forEach((session) => {
        expect(session.id).toBeTruthy()
        expect(session.clientId).toBeTruthy()
        expect(session.date).toBeTruthy()
        expect(session.startTime).toBeTruthy()
        expect(session.endTime).toBeTruthy()
        expect(session.therapistId).toBeTruthy()
        expect(session.therapistName).toBeTruthy()
        expect(Array.isArray(session.targets)).toBe(true)
        expect(["scheduled", "in-progress", "completed", "cancelled"]).toContain(
          session.status
        )
      })
    })

    it("should reference valid client IDs", () => {
      const clientIds = data.clients.map((c) => c.id)
      data.sessions.forEach((session) => {
        expect(clientIds).toContain(session.clientId)
      })
    })

    it("should reference valid therapist IDs", () => {
      const staffIds = data.staff.map((s) => s.id)
      data.sessions.forEach((session) => {
        expect(staffIds).toContain(session.therapistId)
      })
    })

    it("should have valid date format", () => {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/
      data.sessions.forEach((session) => {
        expect(dateRegex.test(session.date)).toBe(true)
      })
    })

    it("should have valid time format", () => {
      const timeRegex = /^\d{2}:\d{2}$/
      data.sessions.forEach((session) => {
        expect(timeRegex.test(session.startTime)).toBe(true)
        expect(timeRegex.test(session.endTime)).toBe(true)
      })
    })

    it("should have endTime after startTime", () => {
      data.sessions.forEach((session) => {
        expect(session.endTime > session.startTime).toBe(true)
      })
    })

    it("should have session targets with valid values", () => {
      data.sessions.forEach((session) => {
        session.targets.forEach((target) => {
          expect(target.targetId).toBeTruthy()
          expect(target.targetName).toBeTruthy()
          expect(typeof target.value).toBe("number")
          expect(target.value).toBeGreaterThanOrEqual(0)
          expect(target.value).toBeLessThanOrEqual(100)
        })
      })
    })

    it("should have all sessions as completed", () => {
      data.sessions.forEach((session) => {
        expect(session.status).toBe("completed")
      })
    })
  })

  describe("Alert Generation", () => {
    it("should have valid alert structure", () => {
      data.alerts.forEach((alert) => {
        expect(alert.id).toBeTruthy()
        expect(["error", "warning", "info"]).toContain(alert.type)
        expect(alert.title).toBeTruthy()
        expect(alert.description).toBeTruthy()
        expect(alert.createdAt).toBeTruthy()
        expect(typeof alert.dismissed).toBe("boolean")
      })
    })

    it("should have 2 alerts (stalled and variance)", () => {
      expect(data.alerts.length).toBe(2)
      const alertTypes = data.alerts.map((a) => a.type)
      expect(alertTypes).toContain("error") // stalled
      expect(alertTypes).toContain("warning") // variance
    })

    it("should reference valid client IDs", () => {
      const clientIds = data.clients.map((c) => c.id)
      data.alerts.forEach((alert) => {
        if (alert.clientId) {
          expect(clientIds).toContain(alert.clientId)
        }
      })
    })

    it("should have alerts not dismissed by default", () => {
      data.alerts.forEach((alert) => {
        expect(alert.dismissed).toBe(false)
      })
    })
  })

  describe("Schedule Generation", () => {
    it("should have valid schedule structure", () => {
      data.schedule.forEach((item) => {
        expect(item.id).toBeTruthy()
        expect(item.clientName).toBeTruthy()
        expect(item.startTime).toBeTruthy()
        expect(item.endTime).toBeTruthy()
        expect(["session", "meeting", "break", "admin"]).toContain(item.type)
        expect(["scheduled", "in-progress", "completed"]).toContain(item.status)
      })
    })

    it("should be sorted by start time", () => {
      for (let i = 1; i < data.schedule.length; i++) {
        expect(data.schedule[i].startTime >= data.schedule[i - 1].startTime).toBe(
          true
        )
      }
    })

    it("should include a lunch break", () => {
      const lunchBreak = data.schedule.find(
        (s) => s.type === "break" && s.clientName === "Lunch"
      )
      expect(lunchBreak).toBeDefined()
    })
  })

  describe("Clinical Messages Generation", () => {
    it("should have valid message structure", () => {
      data.messages.forEach((msg) => {
        expect(msg.id).toBeTruthy()
        expect(msg.clientId).toBeTruthy()
        expect(msg.authorId).toBeTruthy()
        expect(msg.authorName).toBeTruthy()
        expect(["BCBA", "RBT", "Admin", "Parent"]).toContain(msg.authorRole)
        expect(msg.content).toBeTruthy()
        expect(msg.timestamp).toBeTruthy()
        expect(typeof msg.isPinned).toBe("boolean")
        expect(Array.isArray(msg.readBy)).toBe(true)
      })
    })

    it("should reference valid client IDs", () => {
      const clientIds = data.clients.map((c) => c.id)
      data.messages.forEach((msg) => {
        expect(clientIds).toContain(msg.clientId)
      })
    })

    it("should reference valid author IDs", () => {
      const staffIds = data.staff.map((s) => s.id)
      data.messages.forEach((msg) => {
        expect(staffIds).toContain(msg.authorId)
      })
    })

    it("should have at least one pinned message", () => {
      const pinnedMessages = data.messages.filter((m) => m.isPinned)
      expect(pinnedMessages.length).toBeGreaterThan(0)
    })

    it("should have valid ISO timestamp", () => {
      data.messages.forEach((msg) => {
        const date = new Date(msg.timestamp)
        expect(date.toString()).not.toBe("Invalid Date")
      })
    })
  })

  describe("Calendar Events Generation", () => {
    it("should have valid event structure", () => {
      data.calendarEvents.forEach((event) => {
        expect(event.id).toBeTruthy()
        expect(event.title).toBeTruthy()
        expect(Array.isArray(event.staffIds)).toBe(true)
        expect(event.startTime).toBeTruthy()
        expect(event.endTime).toBeTruthy()
        expect([
          "session",
          "supervision",
          "meeting",
          "assessment",
          "training",
          "other",
        ]).toContain(event.type)
        expect(typeof event.isRecurring).toBe("boolean")
        expect(event.color).toBeTruthy()
        expect([
          "scheduled",
          "confirmed",
          "cancelled",
          "completed",
        ]).toContain(event.status)
      })
    })

    it("should have valid ISO datetime format", () => {
      data.calendarEvents.forEach((event) => {
        const startDate = new Date(event.startTime)
        const endDate = new Date(event.endTime)
        expect(startDate.toString()).not.toBe("Invalid Date")
        expect(endDate.toString()).not.toBe("Invalid Date")
      })
    })

    it("should have endTime after startTime", () => {
      data.calendarEvents.forEach((event) => {
        const startDate = new Date(event.startTime)
        const endDate = new Date(event.endTime)
        expect(endDate.getTime()).toBeGreaterThan(startDate.getTime())
      })
    })

    it("should reference valid staff IDs", () => {
      const staffIds = data.staff.map((s) => s.id)
      data.calendarEvents.forEach((event) => {
        event.staffIds.forEach((id) => {
          expect(staffIds).toContain(id)
        })
      })
    })

    it("should have valid color hex codes", () => {
      const hexRegex = /^#[0-9a-fA-F]{6}$/
      data.calendarEvents.forEach((event) => {
        expect(hexRegex.test(event.color)).toBe(true)
      })
    })

    it("should include supervision and team meetings", () => {
      const types = new Set(data.calendarEvents.map((e) => e.type))
      expect(types.has("supervision")).toBe(true)
      expect(types.has("meeting")).toBe(true)
    })
  })

  describe("Data Relationships and Integrity", () => {
    it("should have consistent client-target relationships", () => {
      data.clients.forEach((client) => {
        const clientTargets = data.targets.filter((t) => t.clientId === client.id)
        expect(clientTargets.length).toBeGreaterThan(0)
      })
    })

    it("should have consistent client-session relationships", () => {
      data.clients.forEach((client) => {
        const clientSessions = data.sessions.filter(
          (s) => s.clientId === client.id
        )
        expect(clientSessions.length).toBeGreaterThan(0)
      })
    })

    it("should have session targets match client targets", () => {
      data.sessions.forEach((session) => {
        const clientTargetIds = data.targets
          .filter((t) => t.clientId === session.clientId)
          .map((t) => t.id)

        session.targets.forEach((sessionTarget) => {
          expect(clientTargetIds).toContain(sessionTarget.targetId)
        })
      })
    })

    it("should have unique IDs across all entities", () => {
      const allIds = [
        ...data.clients.map((c) => c.id),
        ...data.targets.map((t) => t.id),
        ...data.sessions.map((s) => s.id),
        ...data.alerts.map((a) => a.id),
        ...data.schedule.map((s) => s.id),
        ...data.messages.map((m) => m.id),
        ...data.calendarEvents.map((e) => e.id),
      ]
      const uniqueIds = new Set(allIds)
      expect(uniqueIds.size).toBe(allIds.length)
    })
  })

  describe("Archetype-Specific Patterns", () => {
    it("mastery client should have consistent progress", () => {
      const masteryClient = data.clients.find((c) => c.archetype === "mastery")!
      const masteryTargets = data.targets.filter(
        (t) => t.clientId === masteryClient.id
      )
      const masterySessions = data.sessions.filter(
        (s) => s.clientId === masteryClient.id
      )

      // Mastery client should have 10 targets
      expect(masteryTargets.length).toBe(10)
      // Mastery client should have 16 sessions
      expect(masterySessions.length).toBe(16)
    })

    it("stalled client should have an error alert", () => {
      const stalledClient = data.clients.find((c) => c.archetype === "stalled")!
      const stalledAlert = data.alerts.find(
        (a) => a.clientId === stalledClient.id
      )
      expect(stalledAlert).toBeDefined()
      expect(stalledAlert!.type).toBe("error")
    })

    it("variance client should have a warning alert", () => {
      const varianceClient = data.clients.find((c) => c.archetype === "variance")!
      const varianceAlert = data.alerts.find(
        (a) => a.clientId === varianceClient.id
      )
      expect(varianceAlert).toBeDefined()
      expect(varianceAlert!.type).toBe("warning")
    })
  })

  describe("Edge Cases", () => {
    it("should handle empty staff list in schedule generation", () => {
      const schedule = generateTodaySchedule([], [])
      expect(schedule).toEqual([])
    })

    it("should handle empty clients in message generation", () => {
      const messages = generateClinicalMessages([], data.staff)
      expect(messages).toEqual([])
    })

    it("should handle empty staff in message generation", () => {
      const messages = generateClinicalMessages(data.clients, [])
      expect(messages).toEqual([])
    })

    it("should handle empty inputs in calendar generation", () => {
      const events = generateCalendarEvents([], [])
      expect(events).toEqual([])
    })

    it("should generate deterministic staff data", () => {
      const staff1 = generateStaff()
      const staff2 = generateStaff()
      // IDs are fixed
      expect(staff1[0].id).toBe(staff2[0].id)
      expect(staff1[0].name).toBe(staff2[0].name)
    })
  })
})
