"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertTriangle, Timer, X, CheckCircle2 } from "lucide-react"
import type { CrisisEvent } from "@/lib/types"

interface CrisisModeProps {
  isOpen: boolean
  onClose: () => void
  onSave: (event: CrisisEvent) => void
}

const BEHAVIOR_TYPES = [
  "Aggression",
  "Self-Injury",
  "Property Destruction",
  "Elopement",
  "Tantrum",
  "Non-Compliance",
  "Other",
]

const ANTECEDENT_OPTIONS = [
  "Demand placed",
  "Transition",
  "Denied access",
  "Attention removed",
  "Sensory overload",
  "Unknown",
  "Other",
]

const INTENSITY_LEVELS = [
  { value: "low", label: "Low", color: "bg-yellow-500" },
  { value: "moderate", label: "Moderate", color: "bg-orange-500" },
  { value: "high", label: "High", color: "bg-red-500" },
  { value: "severe", label: "Severe", color: "bg-red-700" },
] as const

export function CrisisMode({ isOpen, onClose, onSave }: CrisisModeProps) {
  const [elapsedTime, setElapsedTime] = useState(0)
  const [startTime] = useState(new Date())
  const [behaviorType, setBehaviorType] = useState("")
  const [antecedent, setAntecedent] = useState("")
  const [intensity, setIntensity] = useState<"low" | "moderate" | "high" | "severe">("moderate")
  const [notes, setNotes] = useState("")

  // Stopwatch timer
  useEffect(() => {
    if (!isOpen) return

    const interval = setInterval(() => {
      setElapsedTime((prev) => prev + 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [isOpen])

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
  }, [])

  const handleEnd = () => {
    const endTime = new Date()
    const event: CrisisEvent = {
      id: crypto.randomUUID(),
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      duration: elapsedTime,
      antecedent: antecedent || "Unknown",
      behaviorType: behaviorType || "Unknown",
      intensity,
      notes: notes || undefined,
    }
    onSave(event)
    // Reset state
    setElapsedTime(0)
    setBehaviorType("")
    setAntecedent("")
    setIntensity("moderate")
    setNotes("")
    onClose()
  }

  const handleCancel = () => {
    // Reset state
    setElapsedTime(0)
    setBehaviorType("")
    setAntecedent("")
    setIntensity("moderate")
    setNotes("")
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 bg-red-900/95 flex flex-col">
      {/* Header with Timer */}
      <header className="bg-red-950 text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-8 w-8 text-red-400 animate-pulse" />
          <div>
            <h1 className="text-xl font-bold">CRISIS MODE</h1>
            <p className="text-xs text-red-300">Recording incident</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-red-800 rounded-lg px-4 py-2">
            <Timer className="h-5 w-5" />
            <span className="text-3xl font-mono font-bold">{formatTime(elapsedTime)}</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCancel}
            className="text-red-300 hover:text-white hover:bg-red-800"
          >
            <X className="h-6 w-6" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 space-y-4">
        {/* Quick Select: Behavior Type */}
        <Card className="p-4 bg-white/10 border-red-700">
          <Label className="text-white text-sm font-semibold mb-2 block">Behavior Type</Label>
          <div className="flex flex-wrap gap-2">
            {BEHAVIOR_TYPES.map((type) => (
              <Button
                key={type}
                variant={behaviorType === type ? "default" : "outline"}
                size="sm"
                onClick={() => setBehaviorType(type)}
                className={
                  behaviorType === type
                    ? "bg-red-600 hover:bg-red-700 text-white"
                    : "bg-white/20 border-red-400 text-white hover:bg-white/30"
                }
              >
                {type}
              </Button>
            ))}
          </div>
        </Card>

        {/* Quick Select: Antecedent */}
        <Card className="p-4 bg-white/10 border-red-700">
          <Label className="text-white text-sm font-semibold mb-2 block">What Happened Before? (Antecedent)</Label>
          <div className="flex flex-wrap gap-2">
            {ANTECEDENT_OPTIONS.map((option) => (
              <Button
                key={option}
                variant={antecedent === option ? "default" : "outline"}
                size="sm"
                onClick={() => setAntecedent(option)}
                className={
                  antecedent === option
                    ? "bg-red-600 hover:bg-red-700 text-white"
                    : "bg-white/20 border-red-400 text-white hover:bg-white/30"
                }
              >
                {option}
              </Button>
            ))}
          </div>
        </Card>

        {/* Intensity Level */}
        <Card className="p-4 bg-white/10 border-red-700">
          <Label className="text-white text-sm font-semibold mb-2 block">Intensity Level</Label>
          <div className="grid grid-cols-4 gap-2">
            {INTENSITY_LEVELS.map((level) => (
              <Button
                key={level.value}
                variant="outline"
                onClick={() => setIntensity(level.value)}
                className={`h-12 ${
                  intensity === level.value
                    ? `${level.color} text-white border-white`
                    : "bg-white/20 border-red-400 text-white hover:bg-white/30"
                }`}
              >
                {level.label}
              </Button>
            ))}
          </div>
        </Card>

        {/* Notes */}
        <Card className="p-4 bg-white/10 border-red-700">
          <Label className="text-white text-sm font-semibold mb-2 block">Notes (Optional)</Label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe what happened, interventions used, etc."
            className="bg-white/20 border-red-400 text-white placeholder:text-red-200 min-h-[80px]"
          />
        </Card>
      </main>

      {/* Footer */}
      <footer className="p-4 bg-red-950">
        <Button
          size="lg"
          onClick={handleEnd}
          className="w-full h-14 bg-green-600 hover:bg-green-700 text-white text-lg font-bold gap-2"
        >
          <CheckCircle2 className="h-6 w-6" />
          End Crisis & Save ({formatTime(elapsedTime)})
        </Button>
      </footer>
    </div>
  )
}
