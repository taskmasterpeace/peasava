"use client"

import { AppShell } from "@/components/layouts/app-shell"
import { Settings, Database, Trash2, Sparkles, Info, Loader2, Download, Upload, HardDrive } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useData } from "@/lib/data-context"
import { USE_MOCK_DATA } from "@/lib/config"
import { useState, useEffect, useCallback, useRef } from "react"
import { Badge } from "@/components/ui/badge"
import { getStorageSize, exportData, importData } from "@/lib/storage"
import { toast } from "sonner"

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

export default function SettingsPage() {
  const { clients, isMockData, loadMockData, clearAllData, sessions, targets, staff, alerts, schedule, calendarEvents } =
    useData()

  const [isGenerating, setIsGenerating] = useState(false)
  const [storageSize, setStorageSize] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Update storage size on data changes
  useEffect(() => {
    setStorageSize(getStorageSize())
  }, [clients, sessions, targets, staff, alerts, schedule, calendarEvents])

  const handleGenerateData = () => {
    setIsGenerating(true)
    setTimeout(() => {
      loadMockData()
      setIsGenerating(false)
    }, 1500)
  }

  const handleClearData = () => {
    clearAllData()
    toast.success("All data cleared")
  }

  const handleExportData = useCallback(() => {
    const data = exportData()
    if (!data) {
      toast.error("No data to export")
      return
    }

    const blob = new Blob([data], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `aba-vantage-backup-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.success("Data exported successfully")
  }, [])

  const handleImportData = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      if (importData(content)) {
        toast.success("Data imported successfully. Refreshing...")
        // Reload the page to pick up new data
        setTimeout(() => window.location.reload(), 500)
      } else {
        toast.error("Failed to import data. Invalid file format.")
      }
    }
    reader.readAsText(file)

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }, [])

  return (
    <AppShell showAssistant={false}>
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Configure your ABA Vantage workspace</p>
        </div>

        {/* Developer Tools Section */}
        <Card className="border-dashed border-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-teal-600" />
              <CardTitle>Developer Tools</CardTitle>
              <Badge variant="outline" className="ml-2 border-amber-400 text-amber-600 bg-amber-50">
                Dev Only
              </Badge>
            </div>
            <CardDescription>
              Generate synthetic client data for testing and demonstration purposes. This creates 3 client archetypes:
              Mastery (upward trend), Stalled (flat progress), and High Variance (inconsistent data).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800">
              <Info className="w-4 h-4 flex-shrink-0" />
              <p className="text-sm">
                <span className="font-medium">Auto-load mock data:</span>{" "}
                <code className="px-1.5 py-0.5 bg-amber-100 rounded text-xs font-mono">
                  USE_MOCK_DATA = {USE_MOCK_DATA ? "true" : "false"}
                </code>
                <span className="text-amber-600 ml-1">
                  (Edit <code className="font-mono text-xs">lib/config.ts</code> to change)
                </span>
              </p>
            </div>

            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div>
                <p className="font-medium">Current Data Status</p>
                <p className="text-sm text-muted-foreground">
                  {clients.length > 0
                    ? `${clients.length} clients loaded${isMockData ? " (mock data)" : ""}`
                    : "No data loaded"}
                </p>
              </div>
              <Badge
                className={
                  clients.length > 0
                    ? isMockData
                      ? "bg-amber-500 hover:bg-amber-600 text-white"
                      : "bg-emerald-500 hover:bg-emerald-600 text-white"
                    : "bg-slate-200 text-slate-600"
                }
              >
                {clients.length > 0 ? (isMockData ? "Mock Data" : "Active") : "Empty"}
              </Badge>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleGenerateData}
                disabled={isGenerating}
                className="bg-teal-600 hover:bg-teal-700 min-w-[200px]"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating Data...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Synthetic Data
                  </>
                )}
              </Button>

              <Button
                variant="outline"
                onClick={handleClearData}
                disabled={clients.length === 0}
                className="text-red-600 border-red-300 hover:bg-red-50 hover:border-red-400 bg-transparent"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear All Data
              </Button>
            </div>

            {isGenerating && (
              <div className="p-4 bg-teal-50 border border-teal-200 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
                  <div>
                    <p className="text-sm font-medium text-teal-900">Creating synthetic data...</p>
                    <p className="text-xs text-teal-700">
                      Generating 3 clients, 30 days of sessions, alerts, and schedules
                    </p>
                  </div>
                </div>
              </div>
            )}

            <p className="text-xs text-muted-foreground">
              Generated data includes: 3 clients with different progress patterns, 30 days of session history,
              behavioral targets, alerts, and today's schedule.
            </p>
          </CardContent>
        </Card>

        {/* Data Management Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <HardDrive className="w-5 h-5 text-teal-600" />
              <CardTitle>Data Management</CardTitle>
            </div>
            <CardDescription>
              View storage usage and manage your data with export/import options.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Storage Usage */}
            <div className="p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <p className="font-medium">Storage Usage</p>
                <Badge variant="outline">{formatBytes(storageSize)}</Badge>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                {/* Assume 5MB localStorage limit */}
                <div
                  className="h-full bg-teal-500 rounded-full transition-all"
                  style={{ width: `${Math.min((storageSize / (5 * 1024 * 1024)) * 100, 100)}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {clients.length} clients, {sessions.length} sessions, {targets.length} targets, {staff.length} staff
              </p>
            </div>

            {/* Export/Import Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={handleExportData}
                disabled={clients.length === 0}
                className="gap-2"
              >
                <Download className="w-4 h-4" />
                Export All Data (JSON)
              </Button>
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="gap-2"
              >
                <Upload className="w-4 h-4" />
                Import Data (JSON)
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImportData}
                className="hidden"
              />
            </div>

            <p className="text-xs text-muted-foreground">
              Export creates a backup of all your data. Import will replace your current data with the imported file.
            </p>
          </CardContent>
        </Card>

        {/* General Settings - Coming Soon */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-muted-foreground" />
              <CardTitle>General Settings</CardTitle>
            </div>
            <CardDescription>
              Coming soon: Theme preferences, notification settings, and integration configurations.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    </AppShell>
  )
}
