"use client"

// Sync Status Indicator Component
// Shows the current sync status (online, offline, syncing, pending changes)

import { useSyncStatus } from "@/lib/powersync"
import { cn } from "@/lib/utils"
import {
  Cloud,
  CloudOff,
  RefreshCw,
  CloudUpload,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"
import { usePowerSync } from "@/lib/powersync"

interface SyncStatusProps {
  className?: string
  showLabel?: boolean
  size?: "sm" | "md" | "lg"
}

export function SyncStatus({
  className,
  showLabel = false,
  size = "md",
}: SyncStatusProps) {
  const {
    isOnline,
    isConnected,
    isSyncing,
    lastSyncedAt,
    pendingChanges,
    hasPendingChanges,
    status,
    error,
  } = useSyncStatus()
  const { sync } = usePowerSync()

  // Icon sizes based on size prop
  const iconSize = {
    sm: "h-3.5 w-3.5",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  }[size]

  // Get status icon and color
  const getStatusIcon = () => {
    if (!isOnline) {
      return <CloudOff className={cn(iconSize, "text-muted-foreground")} />
    }
    if (isSyncing) {
      return <RefreshCw className={cn(iconSize, "text-blue-500 animate-spin")} />
    }
    if (error) {
      return <AlertCircle className={cn(iconSize, "text-destructive")} />
    }
    if (hasPendingChanges) {
      return <CloudUpload className={cn(iconSize, "text-amber-500")} />
    }
    if (isConnected) {
      return <CheckCircle2 className={cn(iconSize, "text-green-500")} />
    }
    return <Cloud className={cn(iconSize, "text-muted-foreground")} />
  }

  // Get status label
  const getStatusLabel = () => {
    if (!isOnline) return "Offline"
    if (isSyncing) return "Syncing..."
    if (error) return "Sync Error"
    if (hasPendingChanges) return `${pendingChanges} pending`
    if (isConnected) return "Synced"
    return "Disconnected"
  }

  // Get tooltip content
  const getTooltipContent = () => {
    const lines: string[] = []

    if (!isOnline) {
      lines.push("You are currently offline")
      lines.push("Changes will sync when you're back online")
    } else if (isSyncing) {
      lines.push("Syncing data with server...")
    } else if (error) {
      lines.push("Failed to sync:")
      lines.push(error.message)
    } else if (hasPendingChanges) {
      lines.push(`${pendingChanges} change(s) waiting to sync`)
      lines.push("Click to sync now")
    } else if (isConnected) {
      lines.push("All data is synced")
      if (lastSyncedAt) {
        lines.push(`Last synced: ${formatRelativeTime(lastSyncedAt)}`)
      }
    } else {
      lines.push("Not connected to sync service")
    }

    return lines
  }

  // Handle click to sync
  const handleClick = async () => {
    if (isOnline && !isSyncing && (hasPendingChanges || isConnected)) {
      await sync()
    }
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "gap-1.5 px-2",
              !isOnline && "opacity-60",
              className
            )}
            onClick={handleClick}
            disabled={!isOnline || isSyncing}
          >
            {getStatusIcon()}
            {showLabel && (
              <span
                className={cn(
                  "text-xs",
                  !isOnline && "text-muted-foreground",
                  error && "text-destructive"
                )}
              >
                {getStatusLabel()}
              </span>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" align="end" className="max-w-[200px]">
          <div className="space-y-1">
            {getTooltipContent().map((line, i) => (
              <p key={i} className="text-xs">
                {line}
              </p>
            ))}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

/**
 * Offline Banner Component
 * Shows a prominent banner when the user is offline
 */
export function OfflineBanner({ className }: { className?: string }) {
  const { isOnline, hasPendingChanges, pendingChanges } = useSyncStatus()

  if (isOnline) return null

  return (
    <div
      className={cn(
        "bg-amber-500/10 border-b border-amber-500/20 px-4 py-2",
        className
      )}
    >
      <div className="flex items-center justify-center gap-2 text-amber-600 dark:text-amber-400">
        <CloudOff className="h-4 w-4" />
        <span className="text-sm font-medium">
          You&apos;re offline
          {hasPendingChanges && ` (${pendingChanges} changes pending)`}
        </span>
      </div>
    </div>
  )
}

/**
 * Sync Indicator Dot
 * A minimal dot indicator for sync status
 */
export function SyncDot({ className }: { className?: string }) {
  const { status, hasPendingChanges } = useSyncStatus()

  const dotColor = {
    offline: "bg-muted-foreground",
    syncing: "bg-blue-500 animate-pulse",
    pending: "bg-amber-500",
    synced: "bg-green-500",
    disconnected: "bg-muted-foreground",
  }[status]

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className={cn(
              "inline-block h-2 w-2 rounded-full",
              dotColor,
              className
            )}
          />
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-xs capitalize">{status}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

// Helper function to format relative time
function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)

  if (diffSecs < 60) return "just now"
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  return date.toLocaleDateString()
}
