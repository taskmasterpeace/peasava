"use client"

import { useState, useMemo } from "react"
import { AppShell } from "@/components/layouts/app-shell"
import { useData } from "@/lib/data-context"
import { EmptyState } from "@/components/ui/empty-state"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  MapPin,
  Users,
  LayoutGrid,
  List,
  CalendarDays,
  Play,
} from "lucide-react"
import { useRouter } from "next/navigation"
import type { CalendarEvent } from "@/lib/types"

type ViewMode = "month" | "week" | "agenda"

export default function SchedulePage() {
  const { calendarEvents, clients, staff, addCalendarEvent } = useData()
  const router = useRouter()

  const [viewMode, setViewMode] = useState<ViewMode>("week")
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newEvent, setNewEvent] = useState({
    title: "",
    clientId: "",
    type: "session" as CalendarEvent["type"],
    date: "",
    startTime: "09:00",
    endTime: "10:00",
    location: "",
    notes: "",
  })

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const hours = Array.from({ length: 12 }, (_, i) => i + 7) // 7 AM to 6 PM

  // Get week dates
  const getWeekDates = (date: Date) => {
    const start = new Date(date)
    start.setDate(start.getDate() - start.getDay())
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      return d
    })
  }

  const weekDates = useMemo(() => getWeekDates(currentDate), [currentDate])

  // Get month dates
  const getMonthDates = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startDate = new Date(firstDay)
    startDate.setDate(startDate.getDate() - startDate.getDay())

    const dates: Date[] = []
    const current = new Date(startDate)
    while (current <= lastDay || current.getDay() !== 0) {
      dates.push(new Date(current))
      current.setDate(current.getDate() + 1)
      if (dates.length >= 42) break
    }
    return dates
  }

  const monthDates = useMemo(() => getMonthDates(currentDate), [currentDate])

  const navigatePrev = () => {
    const newDate = new Date(currentDate)
    if (viewMode === "week") {
      newDate.setDate(newDate.getDate() - 7)
    } else {
      newDate.setMonth(newDate.getMonth() - 1)
    }
    setCurrentDate(newDate)
  }

  const navigateNext = () => {
    const newDate = new Date(currentDate)
    if (viewMode === "week") {
      newDate.setDate(newDate.getDate() + 7)
    } else {
      newDate.setMonth(newDate.getMonth() + 1)
    }
    setCurrentDate(newDate)
  }

  const goToToday = () => setCurrentDate(new Date())

  const formatDateHeader = () => {
    if (viewMode === "week") {
      const start = weekDates[0]
      const end = weekDates[6]
      if (start.getMonth() === end.getMonth()) {
        return `${start.toLocaleDateString("en-US", { month: "long" })} ${start.getDate()} - ${end.getDate()}, ${start.getFullYear()}`
      }
      return `${start.toLocaleDateString("en-US", { month: "short" })} ${start.getDate()} - ${end.toLocaleDateString("en-US", { month: "short" })} ${end.getDate()}, ${start.getFullYear()}`
    }
    return currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })
  }

  const getEventsForDate = (date: Date) => {
    return calendarEvents.filter((event) => {
      const eventDate = new Date(event.startTime)
      return (
        eventDate.getFullYear() === date.getFullYear() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getDate() === date.getDate()
      )
    })
  }

  const getEventPosition = (event: CalendarEvent) => {
    const start = new Date(event.startTime)
    const end = new Date(event.endTime)
    const startHour = start.getHours() + start.getMinutes() / 60
    const endHour = end.getHours() + end.getMinutes() / 60
    const top = (startHour - 7) * 60 // 60px per hour, starting at 7 AM
    const height = (endHour - startHour) * 60
    return { top, height }
  }

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    )
  }

  const handleCreateEvent = () => {
    if (!newEvent.title || !newEvent.date) return

    const startDateTime = new Date(`${newEvent.date}T${newEvent.startTime}`)
    const endDateTime = new Date(`${newEvent.date}T${newEvent.endTime}`)

    const eventColors: Record<string, string> = {
      session: "#14b8a6",
      supervision: "#8b5cf6",
      meeting: "#3b82f6",
      assessment: "#f97316",
      training: "#ec4899",
      other: "#6b7280",
    }

    const client = clients.find((c) => c.id === newEvent.clientId)

    const event: CalendarEvent = {
      id: Math.random().toString(36).substring(2, 15),
      title: newEvent.title,
      clientId: newEvent.clientId || undefined,
      clientName: client?.name,
      staffIds: staff.length > 0 ? [staff[0].id] : [],
      startTime: startDateTime.toISOString(),
      endTime: endDateTime.toISOString(),
      type: newEvent.type,
      location: newEvent.location || undefined,
      notes: newEvent.notes || undefined,
      isRecurring: false,
      color: eventColors[newEvent.type],
      status: "scheduled",
    }

    addCalendarEvent(event)
    setIsCreateDialogOpen(false)
    setNewEvent({
      title: "",
      clientId: "",
      type: "session",
      date: "",
      startTime: "09:00",
      endTime: "10:00",
      location: "",
      notes: "",
    })
  }

  if (calendarEvents.length === 0) {
    return (
      <AppShell showAssistant={false}>
        <div className="flex-1 flex items-center justify-center">
          <EmptyState
            icon={Calendar}
            title="No Events Scheduled"
            description="Generate synthetic data in Settings to see your calendar."
            actionLabel="Go to Settings"
            onAction={() => router.push("/settings")}
          />
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell showAssistant={false}>
      <div className="flex flex-col h-full gap-3 sm:gap-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-bold">Schedule</h1>
            <div className="flex items-center gap-1 bg-muted rounded-lg p-0.5 sm:p-1">
              <Button
                variant={viewMode === "month" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setViewMode("month")}
                className="gap-1 h-7 sm:h-8 text-xs px-2"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Month</span>
              </Button>
              <Button
                variant={viewMode === "week" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setViewMode("week")}
                className="gap-1 h-7 sm:h-8 text-xs px-2"
              >
                <CalendarDays className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Week</span>
              </Button>
              <Button
                variant={viewMode === "agenda" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setViewMode("agenda")}
                className="gap-1 h-7 sm:h-8 text-xs px-2"
              >
                <List className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Agenda</span>
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-start gap-2">
            <Button variant="outline" size="sm" onClick={goToToday} className="h-8 text-xs bg-transparent">
              Today
            </Button>
            <div className="flex items-center gap-0.5 sm:gap-1">
              <Button variant="ghost" size="icon" onClick={navigatePrev} className="h-8 w-8">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="font-medium text-xs sm:text-sm min-w-[140px] sm:min-w-[200px] text-center">
                {formatDateHeader()}
              </span>
              <Button variant="ghost" size="icon" onClick={navigateNext} className="h-8 w-8">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <Button onClick={() => setIsCreateDialogOpen(true)} className="gap-1.5 h-8 text-xs">
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New</span>
            </Button>
          </div>
        </div>

        {/* Calendar Views */}
        <Card className="flex-1 overflow-hidden">
          <CardContent className="p-0 h-full overflow-auto">
            {viewMode === "week" && (
              <div className="min-w-[800px]">
                {/* Week Header */}
                <div className="grid grid-cols-8 border-b sticky top-0 bg-background z-10">
                  <div className="p-2 border-r w-16" />
                  {weekDates.map((date, idx) => (
                    <div key={idx} className={`p-2 text-center border-r ${isToday(date) ? "bg-teal-50" : ""}`}>
                      <div className="text-xs text-muted-foreground">{weekDays[date.getDay()]}</div>
                      <div className={`text-lg font-semibold ${isToday(date) ? "text-teal-600" : ""}`}>
                        {date.getDate()}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Time Grid */}
                <div className="grid grid-cols-8">
                  {/* Time Column */}
                  <div className="border-r">
                    {hours.map((hour) => (
                      <div key={hour} className="h-[60px] border-b text-xs text-muted-foreground pr-2 text-right pt-1">
                        {hour > 12 ? `${hour - 12} PM` : hour === 12 ? "12 PM" : `${hour} AM`}
                      </div>
                    ))}
                  </div>

                  {/* Day Columns */}
                  {weekDates.map((date, dayIdx) => (
                    <div key={dayIdx} className={`relative border-r ${isToday(date) ? "bg-teal-50/30" : ""}`}>
                      {hours.map((hour) => (
                        <div key={hour} className="h-[60px] border-b" />
                      ))}

                      {/* Events */}
                      {getEventsForDate(date).map((event) => {
                        const { top, height } = getEventPosition(event)
                        return (
                          <div
                            key={event.id}
                            className="absolute left-1 right-1 rounded px-1.5 py-0.5 text-xs cursor-pointer overflow-hidden hover:opacity-90 transition-opacity"
                            style={{
                              top: `${top}px`,
                              height: `${Math.max(height, 20)}px`,
                              backgroundColor: event.color,
                              color: "white",
                            }}
                            onClick={() => setSelectedEvent(event)}
                          >
                            <div className="font-medium truncate">{event.title}</div>
                            {height > 30 && <div className="truncate opacity-80">{formatTime(event.startTime)}</div>}
                          </div>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {viewMode === "month" && (
              <div className="grid grid-cols-7 h-full">
                {/* Day Headers */}
                {weekDays.map((day) => (
                  <div key={day} className="p-2 text-center text-sm font-medium border-b border-r bg-muted/30">
                    {day}
                  </div>
                ))}

                {/* Date Cells */}
                {monthDates.map((date, idx) => {
                  const events = getEventsForDate(date)
                  const isCurrentMonth = date.getMonth() === currentDate.getMonth()

                  return (
                    <div
                      key={idx}
                      className={`min-h-[100px] p-1 border-b border-r ${!isCurrentMonth ? "bg-muted/20" : ""} ${isToday(date) ? "bg-teal-50" : ""}`}
                    >
                      <div
                        className={`text-sm font-medium mb-1 ${!isCurrentMonth ? "text-muted-foreground" : ""} ${isToday(date) ? "text-teal-600" : ""}`}
                      >
                        {date.getDate()}
                      </div>
                      <div className="space-y-0.5">
                        {events.slice(0, 3).map((event) => (
                          <div
                            key={event.id}
                            className="text-[10px] px-1 py-0.5 rounded truncate cursor-pointer"
                            style={{ backgroundColor: event.color, color: "white" }}
                            onClick={() => setSelectedEvent(event)}
                          >
                            {event.title}
                          </div>
                        ))}
                        {events.length > 3 && (
                          <div className="text-[10px] text-muted-foreground">+{events.length - 3} more</div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {viewMode === "agenda" && (
              <div className="p-4 space-y-4">
                {Array.from({ length: 14 }, (_, i) => {
                  const date = new Date()
                  date.setDate(date.getDate() + i)
                  const events = getEventsForDate(date)
                  if (events.length === 0) return null

                  return (
                    <div key={i}>
                      <div
                        className={`text-sm font-medium mb-2 ${isToday(date) ? "text-teal-600" : "text-muted-foreground"}`}
                      >
                        {isToday(date)
                          ? "Today"
                          : date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                      </div>
                      <div className="space-y-2">
                        {events
                          .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
                          .map((event) => (
                            <Card
                              key={event.id}
                              className="cursor-pointer hover:border-teal-500/50 transition-colors"
                              onClick={() => setSelectedEvent(event)}
                            >
                              <CardContent className="p-3 flex items-start gap-3">
                                <div
                                  className="w-1 h-full self-stretch rounded"
                                  style={{ backgroundColor: event.color }}
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="font-medium">{event.title}</div>
                                  <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                                    <span className="flex items-center gap-1">
                                      <Clock className="h-3 w-3" />
                                      {formatTime(event.startTime)} - {formatTime(event.endTime)}
                                    </span>
                                    {event.location && (
                                      <span className="flex items-center gap-1">
                                        <MapPin className="h-3 w-3" />
                                        {event.location}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <Badge variant="outline" className="text-[10px]">
                                  {event.type}
                                </Badge>
                              </CardContent>
                            </Card>
                          ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Event Detail Dialog */}
        <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
          <DialogContent>
            {selectedEvent && (
              <>
                <DialogHeader>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: selectedEvent.color }} />
                    <DialogTitle>{selectedEvent.title}</DialogTitle>
                  </div>
                  <DialogDescription>
                    <Badge variant="outline" className="mt-2">
                      {selectedEvent.type}
                    </Badge>
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {new Date(selectedEvent.startTime).toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                    <span className="text-muted-foreground">
                      {formatTime(selectedEvent.startTime)} - {formatTime(selectedEvent.endTime)}
                    </span>
                  </div>
                  {selectedEvent.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedEvent.location}</span>
                    </div>
                  )}
                  {selectedEvent.clientName && (
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>Client: {selectedEvent.clientName}</span>
                    </div>
                  )}
                  {selectedEvent.notes && (
                    <div className="pt-2 border-t">
                      <p className="text-muted-foreground">{selectedEvent.notes}</p>
                    </div>
                  )}
                </div>
                {/* Start Session button - only show for session-type events with a client */}
                {selectedEvent.type === "session" && selectedEvent.clientId && (
                  <DialogFooter className="mt-4">
                    <Button
                      onClick={() => {
                        setSelectedEvent(null)
                        router.push(`/session?clientId=${selectedEvent.clientId}`)
                      }}
                      className="w-full bg-teal-600 hover:bg-teal-700 gap-2"
                    >
                      <Play className="h-4 w-4" />
                      Start Session
                    </Button>
                  </DialogFooter>
                )}
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Create Event Dialog */}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Event</DialogTitle>
              <DialogDescription>Add a new event to your schedule.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Event Title</Label>
                <Input
                  id="title"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  placeholder="e.g., Session: Alex Thompson"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Event Type</Label>
                  <Select
                    value={newEvent.type}
                    onValueChange={(value: CalendarEvent["type"]) => setNewEvent({ ...newEvent, type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="session">Session</SelectItem>
                      <SelectItem value="supervision">Supervision</SelectItem>
                      <SelectItem value="meeting">Meeting</SelectItem>
                      <SelectItem value="assessment">Assessment</SelectItem>
                      <SelectItem value="training">Training</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="client">Client (optional)</Label>
                  <Select
                    value={newEvent.clientId}
                    onValueChange={(value) => setNewEvent({ ...newEvent, clientId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select client" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {clients.map((client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={newEvent.date}
                  onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startTime">Start Time</Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={newEvent.startTime}
                    onChange={(e) => setNewEvent({ ...newEvent, startTime: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endTime">End Time</Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={newEvent.endTime}
                    onChange={(e) => setNewEvent({ ...newEvent, endTime: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location (optional)</Label>
                <Input
                  id="location"
                  value={newEvent.location}
                  onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                  placeholder="e.g., Room A"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (optional)</Label>
                <Textarea
                  id="notes"
                  value={newEvent.notes}
                  onChange={(e) => setNewEvent({ ...newEvent, notes: e.target.value })}
                  placeholder="Add any additional notes..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateEvent} disabled={!newEvent.title || !newEvent.date}>
                Create Event
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  )
}
