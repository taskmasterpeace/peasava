// localStorage persistence utility for ABA Vantage
// Provides a simple API for saving/loading app state

const STORAGE_KEY = "aba-vantage-data"
const STORAGE_VERSION = 1

interface StorageData {
  version: number
  timestamp: string
  data: Record<string, unknown>
}

/**
 * Save data to localStorage
 */
export function saveData(data: Record<string, unknown>): boolean {
  try {
    const storageData: StorageData = {
      version: STORAGE_VERSION,
      timestamp: new Date().toISOString(),
      data,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storageData))
    return true
  } catch (error) {
    console.error("Failed to save data to localStorage:", error)
    return false
  }
}

/**
 * Load data from localStorage
 */
export function loadData(): Record<string, unknown> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null

    const storageData: StorageData = JSON.parse(raw)

    // Version check for future migrations
    if (storageData.version !== STORAGE_VERSION) {
      console.warn(`Storage version mismatch: ${storageData.version} vs ${STORAGE_VERSION}`)
      // Future: add migration logic here
    }

    return storageData.data
  } catch (error) {
    console.error("Failed to load data from localStorage:", error)
    return null
  }
}

/**
 * Clear all stored data
 */
export function clearData(): boolean {
  try {
    localStorage.removeItem(STORAGE_KEY)
    return true
  } catch (error) {
    console.error("Failed to clear localStorage:", error)
    return false
  }
}

/**
 * Check if there is stored data
 */
export function hasStoredData(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null
  } catch {
    return false
  }
}

/**
 * Get storage size in bytes (approximate)
 */
export function getStorageSize(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? new Blob([raw]).size : 0
  } catch {
    return 0
  }
}

/**
 * Export all data as JSON string (for backup)
 */
export function exportData(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

/**
 * Import data from JSON string (for restore)
 */
export function importData(jsonString: string): boolean {
  try {
    // Validate it's proper JSON with expected structure
    const parsed = JSON.parse(jsonString) as StorageData
    if (!parsed.data || typeof parsed.data !== "object") {
      throw new Error("Invalid data structure")
    }
    localStorage.setItem(STORAGE_KEY, jsonString)
    return true
  } catch (error) {
    console.error("Failed to import data:", error)
    return false
  }
}

// Session draft storage (separate from main data)
const DRAFT_KEY = "aba-vantage-session-draft"

/**
 * Save session draft (auto-save during active session)
 */
export function saveSessionDraft(draft: Record<string, unknown>): boolean {
  try {
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({
        timestamp: new Date().toISOString(),
        draft,
      })
    )
    return true
  } catch {
    return false
  }
}

/**
 * Load session draft
 */
export function loadSessionDraft(): { timestamp: string; draft: Record<string, unknown> } | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

/**
 * Clear session draft
 */
export function clearSessionDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY)
  } catch {
    // Ignore errors
  }
}
