import { describe, it, expect, beforeEach, vi } from "vitest"
import {
  saveData,
  loadData,
  clearData,
  hasStoredData,
  getStorageSize,
  exportData,
  importData,
  saveSessionDraft,
  loadSessionDraft,
  clearSessionDraft,
} from "../storage"

describe("storage", () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
    vi.clearAllMocks()
  })

  describe("saveData", () => {
    it("should save data to localStorage", () => {
      const testData = { clients: [], sessions: [] }
      const result = saveData(testData)

      expect(result).toBe(true)
      expect(localStorage.setItem).toHaveBeenCalled()
    })

    it("should store data with version and timestamp", () => {
      const testData = { clients: [{ id: "1", name: "Test" }] }
      saveData(testData)

      const stored = JSON.parse(localStorage.getItem("aba-vantage-data") || "{}")
      expect(stored.version).toBe(1)
      expect(stored.timestamp).toBeDefined()
      expect(stored.data).toEqual(testData)
    })

    it("should return false on error", () => {
      vi.mocked(localStorage.setItem).mockImplementationOnce(() => {
        throw new Error("Storage full")
      })

      const result = saveData({ test: "data" })
      expect(result).toBe(false)
    })
  })

  describe("loadData", () => {
    it("should return null when no data exists", () => {
      const result = loadData()
      expect(result).toBeNull()
    })

    it("should load and return stored data", () => {
      const testData = { clients: [{ id: "1" }], sessions: [] }
      saveData(testData)

      const result = loadData()
      expect(result).toEqual(testData)
    })

    it("should handle invalid JSON gracefully", () => {
      vi.mocked(localStorage.getItem).mockReturnValueOnce("invalid json{")

      const result = loadData()
      expect(result).toBeNull()
    })

    it("should warn on version mismatch", () => {
      const consoleSpy = vi.spyOn(console, "warn").mockImplementation(() => {})

      localStorage.setItem(
        "aba-vantage-data",
        JSON.stringify({
          version: 999,
          timestamp: new Date().toISOString(),
          data: { test: true },
        })
      )

      loadData()
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("version mismatch"))

      consoleSpy.mockRestore()
    })
  })

  describe("clearData", () => {
    it("should remove stored data", () => {
      saveData({ test: "data" })
      expect(hasStoredData()).toBe(true)

      const result = clearData()

      expect(result).toBe(true)
      expect(localStorage.removeItem).toHaveBeenCalledWith("aba-vantage-data")
    })

    it("should return false on error", () => {
      vi.mocked(localStorage.removeItem).mockImplementationOnce(() => {
        throw new Error("Error")
      })

      const result = clearData()
      expect(result).toBe(false)
    })
  })

  describe("hasStoredData", () => {
    it("should return false when no data exists", () => {
      expect(hasStoredData()).toBe(false)
    })

    it("should return true when data exists", () => {
      saveData({ test: "data" })
      expect(hasStoredData()).toBe(true)
    })
  })

  describe("getStorageSize", () => {
    it("should return 0 when no data exists", () => {
      expect(getStorageSize()).toBe(0)
    })

    it("should return approximate size in bytes", () => {
      saveData({ clients: [{ id: "1", name: "Test Client" }] })
      const size = getStorageSize()

      expect(size).toBeGreaterThan(0)
    })
  })

  describe("exportData", () => {
    it("should return null when no data exists", () => {
      expect(exportData()).toBeNull()
    })

    it("should return raw JSON string", () => {
      saveData({ test: "export" })

      const exported = exportData()

      expect(exported).toBeTruthy()
      expect(typeof exported).toBe("string")
      expect(JSON.parse(exported!).data).toEqual({ test: "export" })
    })
  })

  describe("importData", () => {
    it("should import valid JSON data", () => {
      const importJson = JSON.stringify({
        version: 1,
        timestamp: new Date().toISOString(),
        data: { imported: true },
      })

      const result = importData(importJson)

      expect(result).toBe(true)
      expect(loadData()).toEqual({ imported: true })
    })

    it("should reject invalid JSON", () => {
      const result = importData("not valid json")
      expect(result).toBe(false)
    })

    it("should reject data without proper structure", () => {
      const result = importData(JSON.stringify({ version: 1, timestamp: "now" }))
      expect(result).toBe(false)
    })

    it("should reject non-object data", () => {
      const result = importData(
        JSON.stringify({
          version: 1,
          timestamp: "now",
          data: "string instead of object",
        })
      )
      expect(result).toBe(false)
    })
  })

  describe("session draft", () => {
    describe("saveSessionDraft", () => {
      it("should save draft to localStorage", () => {
        const draft = { clientId: "1", targets: [] }
        const result = saveSessionDraft(draft)

        expect(result).toBe(true)
        expect(localStorage.setItem).toHaveBeenCalledWith(
          "aba-vantage-session-draft",
          expect.any(String)
        )
      })
    })

    describe("loadSessionDraft", () => {
      it("should return null when no draft exists", () => {
        expect(loadSessionDraft()).toBeNull()
      })

      it("should load saved draft with timestamp", () => {
        const draft = { clientId: "1", notes: "test" }
        saveSessionDraft(draft)

        const loaded = loadSessionDraft()

        expect(loaded).toBeTruthy()
        expect(loaded!.draft).toEqual(draft)
        expect(loaded!.timestamp).toBeDefined()
      })
    })

    describe("clearSessionDraft", () => {
      it("should remove draft from localStorage", () => {
        saveSessionDraft({ test: true })
        clearSessionDraft()

        expect(localStorage.removeItem).toHaveBeenCalledWith("aba-vantage-session-draft")
      })

      it("should not throw on error", () => {
        vi.mocked(localStorage.removeItem).mockImplementationOnce(() => {
          throw new Error("Error")
        })

        // Should not throw
        expect(() => clearSessionDraft()).not.toThrow()
      })
    })
  })
})
