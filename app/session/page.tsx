"use client"

import { useState, useEffect, useCallback, useRef, Suspense } from "react"
import { useData } from "@/lib/data-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { AlertTriangle, Plus, Minus, Play, Square, CheckCircle2, XCircle, BarChart3, StickyNote, X, RotateCcw, Clock } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import type { SessionData, TargetDataPoint } from "@/lib/types"
import { toast } from "sonner"
import { AppShell } from "@/components/layouts/app-shell"
import { CrisisMode } from "@/components/session/crisis-mode"
import type { CrisisEvent } from "@/lib/types"
import { saveSessionDraft, loadSessionDraft, clearSessionDraft } from "@/lib/storage"

// Wrapper component to handle Suspense for useSearchParams
export default function SessionPage() {
  return (
    <Suspense fallback={
      <AppShell showAssistant={false}>
        <div className="h-full flex items-center justify-center">
          <div className="animate-pulse text-slate-500">Loading session...</div>
        </div>
      </AppShell>
    }>
      <SessionPageContent />
    </Suspense>
  )
}

function SessionPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { clients, targets, selectedClientId, selectClient, addSession, currentUser } = useData()
  const [sessionTime, setSessionTime] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [dataPoints, setDataPoints] = useState<Record<string, any>>({})
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null)
  // Note dialog state
  const [noteDialogOpen, setNoteDialogOpen] = useState(false)
  const [activeNoteTarget, setActiveNoteTarget] = useState<string | null>(null)
  const [noteText, setNoteText] = useState("")
  // Crisis mode state
  const [isCrisisModeOpen, setIsCrisisModeOpen] = useState(false)
  const [crisisEvents, setCrisisEvents] = useState<CrisisEvent[]>([])
  // Draft recovery state
  const [showDraftRecovery, setShowDraftRecovery] = useState(false)
  const [draftData, setDraftData] = useState<{ timestamp: string; draft: Record<string, unknown> } | null>(null)
  // Undo history for each target
  const [undoHistory, setUndoHistory] = useState<Record<string, any[]>>({})
  // Time warning state
  const [showTimeWarning, setShowTimeWarning] = useState(false)
  const [timeWarningShown, setTimeWarningShown] = useState<Record<number, boolean>>({})
  // Auto-save indicator
  const [lastAutoSave, setLastAutoSave] = useState<Date | null>(null)

  // Check for draft on mount
  useEffect(() => {
    const draft = loadSessionDraft()
    if (draft && draft.draft.isRunning) {
      setDraftData(draft)
      setShowDraftRecovery(true)
    }
  }, [])

  // Auto-save draft every 30 seconds when session is running
  useEffect(() => {
    if (!isRunning) return

    const saveInterval = setInterval(() => {
      const draftState = {
        isRunning,
        sessionTime,
        dataPoints,
        crisisEvents,
        selectedClientId,
        sessionStartTime: sessionStartTime?.toISOString(),
      }
      saveSessionDraft(draftState)
      setLastAutoSave(new Date())
    }, 30000) // Save every 30 seconds

    return () => clearInterval(saveInterval)
  }, [isRunning, sessionTime, dataPoints, crisisEvents, selectedClientId, sessionStartTime])

  // Session time warnings (45 min, 60 min)
  useEffect(() => {
    const warningMinutes = [45, 60, 90]
    warningMinutes.forEach((minutes) => {
      if (sessionTime === minutes * 60 && !timeWarningShown[minutes]) {
        setTimeWarningShown((prev) => ({ ...prev, [minutes]: true }))
        toast.warning(`Session has been running for ${minutes} minutes`, {
          duration: 5000,
          icon: <Clock className="h-4 w-4" />,
        })
      }
    })
  }, [sessionTime, timeWarningShown])

  // Restore draft function
  const restoreDraft = useCallback(() => {
    if (!draftData?.draft) return

    const draft = draftData.draft
    if (draft.selectedClientId) {
      selectClient(draft.selectedClientId as string)
    }
    if (draft.sessionTime) {
      setSessionTime(draft.sessionTime as number)
    }
    if (draft.dataPoints) {
      setDataPoints(draft.dataPoints as Record<string, any>)
    }
    if (draft.crisisEvents) {
      setCrisisEvents(draft.crisisEvents as CrisisEvent[])
    }
    if (draft.sessionStartTime) {
      setSessionStartTime(new Date(draft.sessionStartTime as string))
    }
    setIsRunning(true)
    setShowDraftRecovery(false)
    clearSessionDraft()
    toast.success("Session restored from draft")
  }, [draftData, selectClient])

  // Discard draft function
  const discardDraft = useCallback(() => {
    clearSessionDraft()
    setShowDraftRecovery(false)
    setDraftData(null)
  }, [])

  // Push to undo history before modifying data
  const pushToUndoHistory = useCallback((targetId: string, currentData: any) => {
    setUndoHistory((prev) => {
      const history = prev[targetId] || []
      // Keep only last 10 entries per target
      const newHistory = [...history, currentData].slice(-10)
      return { ...prev, [targetId]: newHistory }
    })
  }, [])

  // Undo last action for a target
  const undoLastAction = useCallback((targetId: string) => {
    const history = undoHistory[targetId]
    if (!history || history.length === 0) {
      toast.error("Nothing to undo")
      return
    }

    const previousState = history[history.length - 1]
    setDataPoints((prev) => ({
      ...prev,
      [targetId]: previousState,
    }))
    setUndoHistory((prev) => ({
      ...prev,
      [targetId]: history.slice(0, -1),
    }))
    toast.success("Action undone")
  }, [undoHistory])

  // Check if target has undo history
  const hasUndoHistory = useCallback((targetId: string) => {
    return (undoHistory[targetId]?.length || 0) > 0
  }, [undoHistory])

  // Pre-populate client from URL params (e.g., /session?clientId=xxx)
  useEffect(() => {
    const clientIdFromUrl = searchParams.get("clientId")
    if (clientIdFromUrl && clients.some((c) => c.id === clientIdFromUrl)) {
      selectClient(clientIdFromUrl)
    }
  }, [searchParams, clients, selectClient])

  const selectedClient = clients.find((c) => c.id === selectedClientId)
  const clientTargets = targets.filter((t) => t.clientId === selectedClientId && t.status === "active")

  // Session timer
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isRunning) {
      interval = setInterval(() => {
        setSessionTime((prev) => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isRunning])

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
  }

  const handleStartSession = () => {
    setSessionStartTime(new Date())
    setIsRunning(true)
  }

  // Note handling functions
  const openNoteDialog = (targetId: string) => {
    setActiveNoteTarget(targetId)
    setNoteText("")
    setNoteDialogOpen(true)
  }

  const addNoteToTarget = () => {
    if (!activeNoteTarget || !noteText.trim()) return

    setDataPoints((prev) => {
      const targetData = prev[activeNoteTarget] || {}
      const existingNotes = targetData.notes || []
      return {
        ...prev,
        [activeNoteTarget]: {
          ...targetData,
          notes: [...existingNotes, { timestamp: new Date().toISOString(), note: noteText.trim() }],
        },
      }
    })

    setNoteDialogOpen(false)
    setActiveNoteTarget(null)
    setNoteText("")
    toast.success("Note added")
  }

  const getTargetNoteCount = (targetId: string) => {
    return dataPoints[targetId]?.notes?.length || 0
  }

  // Crisis mode handler
  const handleCrisisEventSave = (event: CrisisEvent) => {
    setCrisisEvents((prev) => [...prev, event])
    toast.success("Crisis event recorded")
  }

  const handleEndSession = () => {
    setIsRunning(false)
    const endTime = new Date()

    if (!selectedClientId || !sessionStartTime) {
      toast.error("Cannot save session: missing client or start time")
      return
    }

    // Build target data points from collected data
    const targetDataPoints: TargetDataPoint[] = clientTargets.map((target) => {
      const data = dataPoints[target.id] || {}
      let value = 0
      let trials: number | undefined
      let successfulTrials: number | undefined

      if (target.measurementType === "frequency") {
        value = data.count || 0
      } else if (target.measurementType === "duration") {
        value = data.duration || 0
      } else if (target.measurementType === "percentage") {
        const correct = data.correct || 0
        const incorrect = data.incorrect || 0
        const total = correct + incorrect
        value = total > 0 ? Math.round((correct / total) * 100) : 0
        trials = total
        successfulTrials = correct
      }

      return {
        targetId: target.id,
        targetName: target.name,
        value,
        trials,
        successfulTrials,
        notes: data.notes || undefined,
      }
    })

    // Create session data
    const session: SessionData = {
      id: crypto.randomUUID(),
      clientId: selectedClientId,
      date: sessionStartTime.toISOString().split("T")[0],
      startTime: sessionStartTime.toTimeString().slice(0, 5),
      endTime: endTime.toTimeString().slice(0, 5),
      therapistId: currentUser?.id || "unknown",
      therapistName: currentUser?.name || "Unknown Therapist",
      targets: targetDataPoints,
      notes: "",
      status: "completed",
      crisisEvents: crisisEvents.length > 0 ? crisisEvents : undefined,
    }

    // Save session
    addSession(session)
    toast.success("Session saved successfully!")

    // Clear draft
    clearSessionDraft()

    // Reset state
    setSessionTime(0)
    setSessionStartTime(null)
    setDataPoints({})
    setCrisisEvents([])
    setUndoHistory({})
    setTimeWarningShown({})

    // Navigate to dashboard to see results
    router.push("/")
  }

  // Initialize data points for each target
  useEffect(() => {
    const initialData: Record<string, any> = {}
    clientTargets.forEach((target) => {
      if (target.measurementType === "frequency") {
        initialData[target.id] = { count: 0 }
      } else if (target.measurementType === "duration") {
        initialData[target.id] = { duration: 0, isActive: false }
      } else if (target.measurementType === "percentage") {
        initialData[target.id] = { correct: 0, incorrect: 0 }
      }
    })
    setDataPoints(initialData)
  }, [selectedClientId]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!selectedClient) {
    return (
      <AppShell showAssistant={false}>
        <div className="h-full flex items-center justify-center">
          <Card className="p-6 max-w-md w-full">
            <h2 className="text-xl font-semibold mb-4">Select a Client</h2>
            <Select value={selectedClientId || ""} onValueChange={selectClient}>
              <SelectTrigger className="w-full h-12">
                <SelectValue placeholder="Choose client..." />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Card>
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell showAssistant={false}>
      <div className="h-full flex flex-col -m-3 sm:-m-4 md:-m-6">
        {/* Header */}
        <header className="bg-teal-600 text-white shadow-lg sticky top-0 z-10">
          <div className="px-4 py-3 flex items-center justify-between gap-4">
            {/* Client Name */}
            <div className="flex-1 min-w-0">
              <h1 className="font-semibold text-base sm:text-lg truncate">{selectedClient.name}</h1>
              <p className="text-xs text-teal-100">Session Data Collection</p>
            </div>

            {/* Session Timer */}
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-mono font-bold tracking-tight">{formatTime(sessionTime)}</div>
              {!isRunning && sessionTime === 0 && (
                <Button
                  onClick={handleStartSession}
                  size="sm"
                  className="mt-1 bg-white text-teal-600 hover:bg-teal-50 h-8 text-xs"
                >
                  Start Session
                </Button>
              )}
              {isRunning && lastAutoSave && (
                <p className="text-[10px] text-teal-200 mt-0.5">
                  Auto-saved {lastAutoSave.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </p>
              )}
            </div>

            {/* CRISIS Button */}
            <Button
              size="sm"
              onClick={() => setIsCrisisModeOpen(true)}
              className="bg-red-600 hover:bg-red-700 text-white font-bold h-10 px-4 shadow-lg flex-shrink-0 relative"
            >
              <AlertTriangle className="w-4 h-4 mr-1" />
              CRISIS
              {crisisEvents.length > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-white text-red-600 text-[10px] font-bold flex items-center justify-center">
                  {crisisEvents.length}
                </span>
              )}
            </Button>
          </div>
        </header>

        {/* Goal Stream - Scrollable Data Cards */}
        <main className="flex-1 overflow-auto p-4 space-y-4 pb-24">
        {clientTargets.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-slate-600">No active targets for this client.</p>
          </Card>
        ) : (
          clientTargets.map((target) => {
            const data = dataPoints[target.id] || {}

            // Note button component for reuse
            const noteCount = getTargetNoteCount(target.id)
            const NoteButton = () => (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => openNoteDialog(target.id)}
                className="h-8 w-8 p-0 relative"
              >
                <StickyNote className="h-4 w-4 text-slate-500" />
                {noteCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-amber-500 text-white text-[10px] flex items-center justify-center">
                    {noteCount}
                  </span>
                )}
              </Button>
            )

            // Card Type A: Frequency
            if (target.measurementType === "frequency") {
              return (
                <Card key={target.id} className="p-4 border-2 border-slate-200 shadow-md bg-white">
                  <div className="mb-3 flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{target.name}</h3>
                      <p className="text-xs text-slate-500">{target.definition}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => undoLastAction(target.id)}
                        disabled={!hasUndoHistory(target.id)}
                        className="h-8 w-8 p-0"
                        title="Undo last action"
                      >
                        <RotateCcw className="h-4 w-4 text-slate-400" />
                      </Button>
                      <NoteButton />
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Button
                      size="lg"
                      onClick={() => {
                        pushToUndoHistory(target.id, dataPoints[target.id])
                        setDataPoints((prev) => ({
                          ...prev,
                          [target.id]: { ...prev[target.id], count: Math.max(0, (prev[target.id]?.count || 0) - 1) },
                        }))
                      }}
                      className="h-16 w-16 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl flex-shrink-0"
                    >
                      <Minus className="w-6 h-6" />
                    </Button>

                    <div className="flex-1 text-center">
                      <div className="text-5xl font-bold text-slate-900">{data.count || 0}</div>
                      <div className="text-xs text-slate-500 mt-1">Count</div>
                    </div>

                    <Button
                      size="lg"
                      onClick={() => {
                        pushToUndoHistory(target.id, dataPoints[target.id])
                        setDataPoints((prev) => ({
                          ...prev,
                          [target.id]: { ...prev[target.id], count: (prev[target.id]?.count || 0) + 1 },
                        }))
                      }}
                      className="h-16 w-16 bg-green-500 hover:bg-green-600 text-white rounded-xl flex-shrink-0"
                    >
                      <Plus className="w-6 h-6" />
                    </Button>
                  </div>
                </Card>
              )
            }

            // Card Type B: Duration
            if (target.measurementType === "duration") {
              const isActive = data.isActive || false
              const duration = data.duration || 0

              return (
                <Card key={target.id} className="p-4 border-2 border-slate-200 shadow-md bg-white">
                  <div className="mb-3 flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{target.name}</h3>
                      <p className="text-xs text-slate-500">{target.definition}</p>
                    </div>
                    <NoteButton />
                  </div>
                  <div className="space-y-3">
                    <div className="text-center">
                      <div className="text-4xl font-mono font-bold text-slate-900">{formatTime(duration)}</div>
                      <div className="text-xs text-slate-500 mt-1">Duration</div>
                    </div>
                    <Button
                      size="lg"
                      onClick={() => {
                        if (isActive) {
                          setDataPoints((prev) => ({
                            ...prev,
                            [target.id]: { ...prev[target.id], isActive: false },
                          }))
                        } else {
                          setDataPoints((prev) => ({
                            ...prev,
                            [target.id]: { ...prev[target.id], isActive: true },
                          }))
                          const interval = setInterval(() => {
                            setDataPoints((prev) => {
                              if (prev[target.id]?.isActive) {
                                return {
                                  ...prev,
                                  [target.id]: { ...prev[target.id], duration: (prev[target.id].duration || 0) + 1 },
                                }
                              }
                              clearInterval(interval)
                              return prev
                            })
                          }, 1000)
                        }
                      }}
                      className={`h-14 w-full text-lg font-semibold ${
                        isActive
                          ? "bg-red-500 hover:bg-red-600 text-white"
                          : "bg-green-500 hover:bg-green-600 text-white"
                      }`}
                    >
                      {isActive ? (
                        <>
                          <Square className="w-5 h-5 mr-2" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Play className="w-5 h-5 mr-2" />
                          Start
                        </>
                      )}
                    </Button>
                  </div>
                </Card>
              )
            }

            // Card Type C: Opportunity/Percentage
            if (target.measurementType === "percentage") {
              const correct = data.correct || 0
              const incorrect = data.incorrect || 0
              const total = correct + incorrect
              const percentage = total > 0 ? Math.round((correct / total) * 100) : 0

              return (
                <Card key={target.id} className="p-4 border-2 border-slate-200 shadow-md bg-white">
                  <div className="mb-3 flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{target.name}</h3>
                      <p className="text-xs text-slate-500">{target.definition}</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="text-right">
                        <div className="text-2xl font-bold text-teal-600">{percentage}%</div>
                        <div className="text-xs text-slate-500">{total} trials</div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => undoLastAction(target.id)}
                        disabled={!hasUndoHistory(target.id)}
                        className="h-8 w-8 p-0"
                        title="Undo last action"
                      >
                        <RotateCcw className="h-4 w-4 text-slate-400" />
                      </Button>
                      <NoteButton />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      size="lg"
                      onClick={() => {
                        pushToUndoHistory(target.id, dataPoints[target.id])
                        setDataPoints((prev) => ({
                          ...prev,
                          [target.id]: { ...prev[target.id], correct: (prev[target.id]?.correct || 0) + 1 },
                        }))
                      }}
                      className="h-16 bg-green-500 hover:bg-green-600 text-white rounded-xl text-lg font-semibold"
                    >
                      <CheckCircle2 className="w-5 h-5 mr-2" />
                      Correct
                    </Button>
                    <Button
                      size="lg"
                      onClick={() => {
                        pushToUndoHistory(target.id, dataPoints[target.id])
                        setDataPoints((prev) => ({
                          ...prev,
                          [target.id]: { ...prev[target.id], incorrect: (prev[target.id]?.incorrect || 0) + 1 },
                        }))
                      }}
                      className="h-16 bg-red-500 hover:bg-red-600 text-white rounded-xl text-lg font-semibold"
                    >
                      <XCircle className="w-5 h-5 mr-2" />
                      Incorrect
                    </Button>
                  </div>
                </Card>
              )
            }

            return null
          })
        )}
        </main>

        {/* Footer - Fixed bottom bar */}
        <footer className="bg-white border-t border-slate-200 shadow-lg sticky bottom-0 safe-area-inset-bottom">
          <div className="p-4 flex gap-3">
            <Button
              size="lg"
              variant="outline"
              onClick={() => router.push("/")}
              className="flex-1 h-12 text-base font-semibold"
            >
              <BarChart3 className="w-5 h-5 mr-2" />
              View Graph
            </Button>
            <Button
              size="lg"
              onClick={handleEndSession}
              disabled={!isRunning}
              className="flex-1 h-12 bg-teal-600 hover:bg-teal-700 text-white text-base font-semibold"
            >
              End Session
            </Button>
          </div>
        </footer>
      </div>

      {/* Note Dialog */}
      <Dialog open={noteDialogOpen} onOpenChange={setNoteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <StickyNote className="h-5 w-5 text-amber-500" />
              Add Note
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Enter your observation or note..."
              className="min-h-[100px]"
              autoFocus
            />
            <p className="text-xs text-muted-foreground">
              This note will be attached to the current data point with a timestamp.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNoteDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={addNoteToTarget} disabled={!noteText.trim()}>
              Add Note
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Crisis Mode Overlay */}
      <CrisisMode
        isOpen={isCrisisModeOpen}
        onClose={() => setIsCrisisModeOpen(false)}
        onSave={handleCrisisEventSave}
      />

      {/* Draft Recovery Dialog */}
      <Dialog open={showDraftRecovery} onOpenChange={setShowDraftRecovery}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RotateCcw className="h-5 w-5 text-teal-600" />
              Recover Session
            </DialogTitle>
            <DialogDescription>
              A session was interrupted. Would you like to restore your previous progress?
            </DialogDescription>
          </DialogHeader>
          {draftData && (
            <div className="bg-slate-50 rounded-lg p-3 text-sm">
              <p className="text-slate-600">
                Last saved: {new Date(draftData.timestamp).toLocaleString()}
              </p>
              <p className="text-slate-600">
                Session time: {formatTime((draftData.draft.sessionTime as number) || 0)}
              </p>
            </div>
          )}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={discardDraft}>
              Start Fresh
            </Button>
            <Button onClick={restoreDraft} className="bg-teal-600 hover:bg-teal-700">
              Restore Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  )
}
