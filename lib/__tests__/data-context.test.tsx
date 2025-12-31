import { describe, it, expect, beforeEach, vi } from "vitest"
import { render, screen, act, waitFor } from "@testing-library/react"
import { DataProvider, useData } from "../data-context"
import type { Client, BehaviorTarget, SessionData, StaffMember, ClinicalMessage } from "../types"

// Mock the config
vi.mock("../config", () => ({
  USE_MOCK_DATA: false,
}))

// Mock storage
vi.mock("../storage", () => ({
  saveData: vi.fn(() => true),
  loadData: vi.fn(() => null),
  clearData: vi.fn(() => true),
}))

// Mock synthetic data generation
vi.mock("../synthetic-data", () => ({
  generateSyntheticData: vi.fn(() => ({
    clients: [],
    targets: [],
    sessions: [],
    alerts: [],
    schedule: [],
    staff: [],
    messages: [],
    calendarEvents: [],
    currentUser: null,
  })),
}))

// Test component that uses the data context
function TestConsumer({ onData }: { onData: (data: ReturnType<typeof useData>) => void }) {
  const data = useData()
  onData(data)
  return <div data-testid="consumer">Loaded</div>
}

describe("DataContext", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  describe("DataProvider", () => {
    it("should render children", async () => {
      render(
        <DataProvider>
          <div data-testid="child">Child Content</div>
        </DataProvider>
      )

      expect(screen.getByTestId("child")).toBeInTheDocument()
    })

    it("should provide initial empty state", async () => {
      let capturedData: ReturnType<typeof useData> | null = null

      render(
        <DataProvider>
          <TestConsumer onData={(data) => (capturedData = data)} />
        </DataProvider>
      )

      await waitFor(() => {
        expect(capturedData).toBeTruthy()
        expect(capturedData!.clients).toEqual([])
        expect(capturedData!.sessions).toEqual([])
        expect(capturedData!.staff).toEqual([])
      })
    })

    it("should mark as hydrated after initialization", async () => {
      let capturedData: ReturnType<typeof useData> | null = null

      render(
        <DataProvider>
          <TestConsumer onData={(data) => (capturedData = data)} />
        </DataProvider>
      )

      await waitFor(() => {
        expect(capturedData!.isHydrated).toBe(true)
      })
    })
  })

  describe("Client operations", () => {
    it("should add a client", async () => {
      let capturedData: ReturnType<typeof useData> | null = null

      render(
        <DataProvider>
          <TestConsumer onData={(data) => (capturedData = data)} />
        </DataProvider>
      )

      await waitFor(() => expect(capturedData!.isHydrated).toBe(true))

      const newClient: Client = {
        id: "test-1",
        name: "Test Client",
        dateOfBirth: "2019-03-15",
        archetype: "mastery",
        diagnosis: "Autism",
        insuranceProvider: "BCBS",
        assignedBCBA: "staff-1",
        assignedRBTs: ["staff-2"],
        status: "active",
        createdAt: "2024-01-01",
      }

      act(() => {
        capturedData!.addClient(newClient)
      })

      await waitFor(() => {
        expect(capturedData!.clients).toHaveLength(1)
        expect(capturedData!.clients[0].name).toBe("Test Client")
      })
    })

    it("should select a client", async () => {
      let capturedData: ReturnType<typeof useData> | null = null

      render(
        <DataProvider>
          <TestConsumer onData={(data) => (capturedData = data)} />
        </DataProvider>
      )

      await waitFor(() => expect(capturedData!.isHydrated).toBe(true))

      act(() => {
        capturedData!.selectClient("client-123")
      })

      await waitFor(() => {
        expect(capturedData!.selectedClientId).toBe("client-123")
      })
    })

    it("should set multiple clients", async () => {
      let capturedData: ReturnType<typeof useData> | null = null

      render(
        <DataProvider>
          <TestConsumer onData={(data) => (capturedData = data)} />
        </DataProvider>
      )

      await waitFor(() => expect(capturedData!.isHydrated).toBe(true))

      const clients: Client[] = [
        {
          id: "1",
          name: "Client 1",
          dateOfBirth: "2020-01-01",
          archetype: "mastery",
          diagnosis: "ASD",
          insuranceProvider: "BCBS",
          assignedBCBA: "staff-1",
          assignedRBTs: [],
          status: "active",
          createdAt: "2024-01-01",
        },
        {
          id: "2",
          name: "Client 2",
          dateOfBirth: "2018-06-15",
          archetype: "stalled",
          diagnosis: "ASD",
          insuranceProvider: "Aetna",
          assignedBCBA: "staff-1",
          assignedRBTs: [],
          status: "active",
          createdAt: "2024-02-01",
        },
      ]

      act(() => {
        capturedData!.setClients(clients)
      })

      await waitFor(() => {
        expect(capturedData!.clients).toHaveLength(2)
      })
    })
  })

  describe("Session operations", () => {
    it("should add a session", async () => {
      let capturedData: ReturnType<typeof useData> | null = null

      render(
        <DataProvider>
          <TestConsumer onData={(data) => (capturedData = data)} />
        </DataProvider>
      )

      await waitFor(() => expect(capturedData!.isHydrated).toBe(true))

      const session: SessionData = {
        id: "session-1",
        clientId: "client-1",
        date: "2024-01-15",
        startTime: "09:00",
        endTime: "10:00",
        status: "completed",
        therapistId: "therapist-1",
        therapistName: "Dr. Smith",
        targets: [],
        notes: "Test session",
      }

      act(() => {
        capturedData!.addSession(session)
      })

      await waitFor(() => {
        expect(capturedData!.sessions).toHaveLength(1)
        expect(capturedData!.sessions[0].notes).toBe("Test session")
      })
    })
  })

  describe("Staff operations", () => {
    it("should add staff member", async () => {
      let capturedData: ReturnType<typeof useData> | null = null

      render(
        <DataProvider>
          <TestConsumer onData={(data) => (capturedData = data)} />
        </DataProvider>
      )

      await waitFor(() => expect(capturedData!.isHydrated).toBe(true))

      const staff: StaffMember = {
        id: "staff-1",
        name: "Dr. Smith",
        role: "BCBA",
        email: "smith@clinic.com",
        avatar: "",
        caseload: [],
      }

      act(() => {
        capturedData!.addStaff(staff)
      })

      await waitFor(() => {
        expect(capturedData!.staff).toHaveLength(1)
        expect(capturedData!.staff[0].name).toBe("Dr. Smith")
      })
    })

    it("should update staff member", async () => {
      let capturedData: ReturnType<typeof useData> | null = null

      render(
        <DataProvider>
          <TestConsumer onData={(data) => (capturedData = data)} />
        </DataProvider>
      )

      await waitFor(() => expect(capturedData!.isHydrated).toBe(true))

      const staff: StaffMember = {
        id: "staff-1",
        name: "Dr. Smith",
        role: "BCBA",
        email: "smith@clinic.com",
        avatar: "",
        caseload: [],
      }

      act(() => {
        capturedData!.addStaff(staff)
      })

      const updatedStaff: StaffMember = {
        ...staff,
        name: "Dr. Jane Smith",
      }

      act(() => {
        capturedData!.updateStaff(updatedStaff)
      })

      await waitFor(() => {
        expect(capturedData!.staff[0].name).toBe("Dr. Jane Smith")
      })
    })

    it("should set current user", async () => {
      let capturedData: ReturnType<typeof useData> | null = null

      render(
        <DataProvider>
          <TestConsumer onData={(data) => (capturedData = data)} />
        </DataProvider>
      )

      await waitFor(() => expect(capturedData!.isHydrated).toBe(true))

      const user: StaffMember = {
        id: "user-1",
        name: "Current User",
        role: "RBT",
        email: "user@clinic.com",
        avatar: "",
        caseload: [],
      }

      act(() => {
        capturedData!.setCurrentUser(user)
      })

      await waitFor(() => {
        expect(capturedData!.currentUser).toBeTruthy()
        expect(capturedData!.currentUser!.name).toBe("Current User")
      })
    })
  })

  describe("Alert operations", () => {
    it("should dismiss an alert", async () => {
      let capturedData: ReturnType<typeof useData> | null = null

      render(
        <DataProvider>
          <TestConsumer onData={(data) => (capturedData = data)} />
        </DataProvider>
      )

      await waitFor(() => expect(capturedData!.isHydrated).toBe(true))

      act(() => {
        capturedData!.setAlerts([
          {
            id: "alert-1",
            type: "error",
            title: "Progress Stalled",
            description: "Client progress has stalled",
            clientId: "client-1",
            clientName: "Test Client",
            createdAt: "2024-01-15",
            dismissed: false,
          },
        ])
      })

      act(() => {
        capturedData!.dismissAlert("alert-1")
      })

      await waitFor(() => {
        expect(capturedData!.alerts[0].dismissed).toBe(true)
      })
    })
  })

  describe("Message operations", () => {
    it("should add a message", async () => {
      let capturedData: ReturnType<typeof useData> | null = null

      render(
        <DataProvider>
          <TestConsumer onData={(data) => (capturedData = data)} />
        </DataProvider>
      )

      await waitFor(() => expect(capturedData!.isHydrated).toBe(true))

      const message: ClinicalMessage = {
        id: "msg-1",
        clientId: "client-1",
        authorId: "user-1",
        authorName: "Dr. Smith",
        authorRole: "BCBA",
        content: "Test message",
        timestamp: new Date().toISOString(),
        readBy: [],
        isPinned: false,
        isInstruction: false,
      }

      act(() => {
        capturedData!.addMessage(message)
      })

      await waitFor(() => {
        expect(capturedData!.messages).toHaveLength(1)
      })
    })

    it("should mark message as read", async () => {
      let capturedData: ReturnType<typeof useData> | null = null

      render(
        <DataProvider>
          <TestConsumer onData={(data) => (capturedData = data)} />
        </DataProvider>
      )

      await waitFor(() => expect(capturedData!.isHydrated).toBe(true))

      const message: ClinicalMessage = {
        id: "msg-1",
        clientId: "client-1",
        authorId: "user-1",
        authorName: "Dr. Smith",
        authorRole: "BCBA",
        content: "Test message",
        timestamp: new Date().toISOString(),
        readBy: [],
        isPinned: false,
        isInstruction: false,
      }

      act(() => {
        capturedData!.setMessages([message])
      })

      act(() => {
        capturedData!.markMessageRead("msg-1", "user-2")
      })

      await waitFor(() => {
        expect(capturedData!.messages[0].readBy).toContain("user-2")
      })
    })

    it("should toggle pin on message", async () => {
      let capturedData: ReturnType<typeof useData> | null = null

      render(
        <DataProvider>
          <TestConsumer onData={(data) => (capturedData = data)} />
        </DataProvider>
      )

      await waitFor(() => expect(capturedData!.isHydrated).toBe(true))

      const message: ClinicalMessage = {
        id: "msg-1",
        clientId: "client-1",
        authorId: "user-1",
        authorName: "Dr. Smith",
        authorRole: "BCBA",
        content: "Test message",
        timestamp: new Date().toISOString(),
        readBy: [],
        isPinned: false,
        isInstruction: false,
      }

      act(() => {
        capturedData!.setMessages([message])
      })

      act(() => {
        capturedData!.togglePinMessage("msg-1")
      })

      await waitFor(() => {
        expect(capturedData!.messages[0].isPinned).toBe(true)
      })
    })
  })

  describe("Helper functions", () => {
    it("should get client messages", async () => {
      let capturedData: ReturnType<typeof useData> | null = null

      render(
        <DataProvider>
          <TestConsumer onData={(data) => (capturedData = data)} />
        </DataProvider>
      )

      await waitFor(() => expect(capturedData!.isHydrated).toBe(true))

      const messages: ClinicalMessage[] = [
        {
          id: "msg-1",
          clientId: "client-1",
          authorId: "user-1",
          authorName: "Dr. Smith",
          authorRole: "BCBA",
          content: "Message for client 1",
          timestamp: new Date().toISOString(),
          readBy: [],
          isPinned: false,
          isInstruction: false,
        },
        {
          id: "msg-2",
          clientId: "client-2",
          authorId: "user-1",
          authorName: "Dr. Smith",
          authorRole: "BCBA",
          content: "Message for client 2",
          timestamp: new Date().toISOString(),
          readBy: [],
          isPinned: false,
          isInstruction: false,
        },
      ]

      act(() => {
        capturedData!.setMessages(messages)
      })

      await waitFor(() => {
        const client1Messages = capturedData!.getClientMessages("client-1")
        expect(client1Messages).toHaveLength(1)
        expect(client1Messages[0].content).toBe("Message for client 1")
      })
    })

    it("should get unread message count", async () => {
      let capturedData: ReturnType<typeof useData> | null = null

      render(
        <DataProvider>
          <TestConsumer onData={(data) => (capturedData = data)} />
        </DataProvider>
      )

      await waitFor(() => expect(capturedData!.isHydrated).toBe(true))

      const messages: ClinicalMessage[] = [
        {
          id: "msg-1",
          clientId: "client-1",
          authorId: "user-1",
          authorName: "Dr. Smith",
          authorRole: "BCBA",
          content: "Unread",
          timestamp: new Date().toISOString(),
          readBy: [],
          isPinned: false,
          isInstruction: false,
        },
        {
          id: "msg-2",
          clientId: "client-1",
          authorId: "user-1",
          authorName: "Dr. Smith",
          authorRole: "BCBA",
          content: "Read",
          timestamp: new Date().toISOString(),
          readBy: ["user-2"],
          isPinned: false,
          isInstruction: false,
        },
      ]

      act(() => {
        capturedData!.setMessages(messages)
      })

      await waitFor(() => {
        const unreadCount = capturedData!.getUnreadMessageCount("client-1", "user-2")
        expect(unreadCount).toBe(1)
      })
    })
  })

  describe("Clear all data", () => {
    it("should reset to initial state", async () => {
      let capturedData: ReturnType<typeof useData> | null = null

      render(
        <DataProvider>
          <TestConsumer onData={(data) => (capturedData = data)} />
        </DataProvider>
      )

      await waitFor(() => expect(capturedData!.isHydrated).toBe(true))

      // Add some data
      act(() => {
        capturedData!.addClient({
          id: "1",
          name: "Test",
          dateOfBirth: "2020-01-01",
          archetype: "mastery",
          diagnosis: "ASD",
          insuranceProvider: "BCBS",
          assignedBCBA: "staff-1",
          assignedRBTs: [],
          status: "active",
          createdAt: "2024-01-01",
        })
      })

      await waitFor(() => expect(capturedData!.clients).toHaveLength(1))

      // Clear all data
      act(() => {
        capturedData!.clearAllData()
      })

      await waitFor(() => {
        expect(capturedData!.clients).toEqual([])
        expect(capturedData!.sessions).toEqual([])
        expect(capturedData!.isHydrated).toBe(true)
      })
    })
  })

  describe("useData hook", () => {
    it("should throw when used outside provider", () => {
      // Suppress console.error for this test
      const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {})

      expect(() => {
        render(<TestConsumer onData={() => {}} />)
      }).toThrow("useData must be used within a DataProvider")

      consoleSpy.mockRestore()
    })
  })
})
