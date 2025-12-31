import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen } from "@testing-library/react"

// Mock the PowerSync hooks before importing components
const mockUseSyncStatus = vi.fn()
const mockUsePowerSync = vi.fn()

vi.mock("@/lib/powersync", () => ({
  useSyncStatus: () => mockUseSyncStatus(),
  usePowerSync: () => mockUsePowerSync(),
}))

// Import after mocking
import { SyncStatus, OfflineBanner, SyncDot } from "../ui/sync-status"

describe("SyncStatus", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Default mock values
    mockUseSyncStatus.mockReturnValue({
      isOnline: true,
      isConnected: true,
      isSyncing: false,
      lastSyncedAt: new Date(),
      pendingChanges: 0,
      hasPendingChanges: false,
      status: "synced",
      error: null,
    })
    mockUsePowerSync.mockReturnValue({
      sync: vi.fn(),
    })
  })

  describe("SyncStatus component", () => {
    it("should render connected state with label", () => {
      render(<SyncStatus showLabel />)
      expect(screen.getByText(/synced/i)).toBeInTheDocument()
    })

    it("should render syncing state", () => {
      mockUseSyncStatus.mockReturnValue({
        isOnline: true,
        isConnected: true,
        isSyncing: true,
        lastSyncedAt: null,
        pendingChanges: 0,
        hasPendingChanges: false,
        status: "syncing",
        error: null,
      })

      render(<SyncStatus showLabel />)
      expect(screen.getByText(/syncing/i)).toBeInTheDocument()
    })

    it("should render offline state", () => {
      mockUseSyncStatus.mockReturnValue({
        isOnline: false,
        isConnected: false,
        isSyncing: false,
        lastSyncedAt: null,
        pendingChanges: 0,
        hasPendingChanges: false,
        status: "offline",
        error: null,
      })

      render(<SyncStatus showLabel />)
      expect(screen.getByText(/offline/i)).toBeInTheDocument()
    })

    it("should show pending changes count", () => {
      mockUseSyncStatus.mockReturnValue({
        isOnline: true,
        isConnected: true,
        isSyncing: false,
        lastSyncedAt: null,
        pendingChanges: 5,
        hasPendingChanges: true,
        status: "pending",
        error: null,
      })

      render(<SyncStatus showLabel />)
      expect(screen.getByText(/5 pending/i)).toBeInTheDocument()
    })

    it("should show error state", () => {
      mockUseSyncStatus.mockReturnValue({
        isOnline: true,
        isConnected: false,
        isSyncing: false,
        lastSyncedAt: null,
        pendingChanges: 0,
        hasPendingChanges: false,
        status: "error",
        error: new Error("Connection failed"),
      })

      render(<SyncStatus showLabel />)
      expect(screen.getByText(/sync error/i)).toBeInTheDocument()
    })
  })

  describe("OfflineBanner component", () => {
    it("should not render when online", () => {
      const { container } = render(<OfflineBanner />)
      expect(container.firstChild).toBeNull()
    })

    it("should render when offline", () => {
      mockUseSyncStatus.mockReturnValue({
        isOnline: false,
        isConnected: false,
        isSyncing: false,
        lastSyncedAt: null,
        pendingChanges: 0,
        hasPendingChanges: false,
        status: "offline",
        error: null,
      })

      render(<OfflineBanner />)
      expect(screen.getByText(/you're offline/i)).toBeInTheDocument()
    })

    it("should show pending changes when offline", () => {
      mockUseSyncStatus.mockReturnValue({
        isOnline: false,
        isConnected: false,
        isSyncing: false,
        lastSyncedAt: null,
        pendingChanges: 3,
        hasPendingChanges: true,
        status: "offline",
        error: null,
      })

      render(<OfflineBanner />)
      expect(screen.getByText(/3 changes pending/i)).toBeInTheDocument()
    })
  })

  describe("SyncDot component", () => {
    it("should render synced dot", () => {
      const { container } = render(<SyncDot />)
      const dot = container.querySelector("span")
      expect(dot).toBeInTheDocument()
      expect(dot).toHaveClass("bg-green-500")
    })

    it("should render offline dot", () => {
      mockUseSyncStatus.mockReturnValue({
        isOnline: false,
        isConnected: false,
        isSyncing: false,
        lastSyncedAt: null,
        pendingChanges: 0,
        hasPendingChanges: false,
        status: "offline",
        error: null,
      })

      const { container } = render(<SyncDot />)
      const dot = container.querySelector("span")
      expect(dot).toHaveClass("bg-muted-foreground")
    })

    it("should render syncing dot with animation", () => {
      mockUseSyncStatus.mockReturnValue({
        isOnline: true,
        isConnected: true,
        isSyncing: true,
        lastSyncedAt: null,
        pendingChanges: 0,
        hasPendingChanges: false,
        status: "syncing",
        error: null,
      })

      const { container } = render(<SyncDot />)
      const dot = container.querySelector("span")
      expect(dot).toHaveClass("bg-blue-500")
      expect(dot).toHaveClass("animate-pulse")
    })

    it("should render pending dot", () => {
      mockUseSyncStatus.mockReturnValue({
        isOnline: true,
        isConnected: true,
        isSyncing: false,
        lastSyncedAt: null,
        pendingChanges: 2,
        hasPendingChanges: true,
        status: "pending",
        error: null,
      })

      const { container } = render(<SyncDot />)
      const dot = container.querySelector("span")
      expect(dot).toHaveClass("bg-amber-500")
    })

    it("should apply custom className", () => {
      const { container } = render(<SyncDot className="custom-class" />)
      const dot = container.querySelector("span")
      expect(dot).toHaveClass("custom-class")
    })
  })
})
