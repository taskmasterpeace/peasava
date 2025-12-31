"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useData } from "@/lib/data-context"
import { cn } from "@/lib/utils"
import { Calendar } from "lucide-react"
import Link from "next/link"

export function TodaySchedule() {
  const { schedule } = useData()

  // Sort schedule by start time
  const sortedSchedule = [...schedule].sort((a, b) => a.startTime.localeCompare(b.startTime))

  // Format time for display
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":")
    const hour = Number.parseInt(hours)
    const ampm = hour >= 12 ? "PM" : "AM"
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
    return `${displayHour}:${minutes} ${ampm}`
  }

  return (
    <Card>
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-base font-semibold">Today&apos;s Schedule</CardTitle>
        <Link
          href="/schedule"
          className="text-sm text-teal-600 hover:text-teal-700 font-medium flex items-center gap-1 transition-colors"
        >
          <Calendar className="w-4 h-4" />
          View Full Calendar
        </Link>
      </CardHeader>
      <CardContent>
        <div className="flex gap-3">
          {sortedSchedule.map((item) => {
            const isBreak = item.type === "break"
            const isCompleted = item.status === "completed"
            const isInProgress = item.status === "in-progress"

            return (
              <div
                key={item.id}
                className={cn(
                  "flex-1 rounded-lg p-4 transition-all",
                  isBreak
                    ? "bg-slate-100 text-slate-600"
                    : isCompleted
                      ? "bg-teal-600 text-white"
                      : isInProgress
                        ? "bg-teal-500 text-white ring-2 ring-teal-300 ring-offset-2"
                        : "bg-teal-400 text-white",
                )}
              >
                <p className="text-sm font-medium opacity-90">{formatTime(item.startTime)}</p>
                <p className="font-semibold">{item.clientName}</p>
                {!isBreak && (
                  <p className="text-xs opacity-75 mt-1">
                    {isCompleted ? "Completed" : isInProgress ? "In Progress" : "Scheduled"}
                  </p>
                )}
                {!isBreak && item.targetGoals && item.targetGoals.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {item.targetGoals.map((goal) => (
                      <span
                        key={goal.id}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-white/20 backdrop-blur-sm"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: goal.color }}
                        />
                        <span className="truncate max-w-[80px]">{goal.name}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
