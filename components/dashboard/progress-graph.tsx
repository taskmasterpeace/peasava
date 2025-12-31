"use client"

import type React from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Area,
  AreaChart,
  Line,
  LineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
  Tooltip,
} from "recharts"
import { useData } from "@/lib/data-context"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useMemo, useState, useCallback } from "react"
import { cn } from "@/lib/utils"
import { DOMAINS, type DomainCategory } from "@/lib/types"
import {
  ChevronDown,
  ChevronRight,
  MessageSquare,
  TrendingDown,
  Users,
  Wrench,
  Calendar,
  ListFilter,
  StickyNote,
  AlertTriangle,
  X,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const LINE_COLORS = ["#14b8a6", "#f97316", "#6366f1", "#f43f5e", "#10b981"]

const domainIcons: Record<DomainCategory, React.ReactNode> = {
  communication: <MessageSquare className="w-4 h-4" />,
  behavior: <TrendingDown className="w-4 h-4" />,
  social: <Users className="w-4 h-4" />,
  adaptive: <Wrench className="w-4 h-4" />,
}

type TimeRange = "1W" | "1M" | "3M" | "YTD" | "All"

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    const dataPoint = payload[0]?.payload
    const hasNotes = dataPoint?.hasNotes
    const noteCount = (dataPoint?.trialNotes?.length || 0) + (dataPoint?.note ? 1 : 0) + (dataPoint?.crisisCount || 0)

    return (
      <div className="bg-slate-900 border-0 rounded-lg p-3 shadow-xl">
        <div className="flex items-center gap-2">
          <p className="text-teal-400 font-medium text-sm">{label}</p>
          {hasNotes && (
            <div className="flex items-center gap-1 bg-amber-500/20 px-1.5 py-0.5 rounded">
              <StickyNote className="w-3 h-3 text-amber-400" />
              <span className="text-amber-400 text-[10px] font-medium">{noteCount}</span>
            </div>
          )}
        </div>
        <p className="text-slate-400 text-xs mb-1">{dataPoint?.date}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2 mt-1">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
            <p className="text-white text-sm">
              <span className="font-medium">{entry.name}:</span> {entry.value}
            </p>
          </div>
        ))}
        {hasNotes && (
          <p className="text-amber-300 text-[10px] mt-2 border-t border-slate-700 pt-2">
            Click point to view notes
          </p>
        )}
      </div>
    )
  }
  return null
}

// Custom dot component that shows indicator for points with notes
function CustomDot({ cx, cy, payload, color, onClick }: any) {
  const hasNotes = payload?.hasNotes
  const baseRadius = 4

  return (
    <g style={{ cursor: hasNotes ? "pointer" : "default" }} onClick={() => onClick?.(payload)}>
      {/* Outer ring for points with notes */}
      {hasNotes && (
        <circle
          cx={cx}
          cy={cy}
          r={baseRadius + 4}
          fill="none"
          stroke="#f59e0b"
          strokeWidth={2}
          opacity={0.6}
        />
      )}
      {/* Main dot */}
      <circle
        cx={cx}
        cy={cy}
        r={baseRadius}
        fill="#ffffff"
        stroke={color}
        strokeWidth={2}
      />
      {/* Note indicator dot */}
      {hasNotes && (
        <circle
          cx={cx + 6}
          cy={cy - 6}
          r={4}
          fill="#f59e0b"
          stroke="#ffffff"
          strokeWidth={1.5}
        />
      )}
    </g>
  )
}

// Custom active dot with larger size
function CustomActiveDot({ cx, cy, payload, color, onClick }: any) {
  const hasNotes = payload?.hasNotes

  return (
    <g style={{ cursor: hasNotes ? "pointer" : "default" }} onClick={() => onClick?.(payload)}>
      {hasNotes && (
        <circle
          cx={cx}
          cy={cy}
          r={10}
          fill="none"
          stroke="#f59e0b"
          strokeWidth={2}
          opacity={0.6}
        />
      )}
      <circle
        cx={cx}
        cy={cy}
        r={6}
        fill={color}
        stroke="#ffffff"
        strokeWidth={3}
      />
      {hasNotes && (
        <circle
          cx={cx + 8}
          cy={cy - 8}
          r={5}
          fill="#f59e0b"
          stroke="#ffffff"
          strokeWidth={2}
        />
      )}
    </g>
  )
}

function DomainExplorer({
  targetsByDomain,
  expandedDomains,
  toggleDomain,
  selectedTargetIds,
  handleTargetToggle,
}: {
  targetsByDomain: Map<DomainCategory, any[]>
  expandedDomains: Set<string>
  toggleDomain: (id: string) => void
  selectedTargetIds: string[]
  handleTargetToggle: (id: string) => void
}) {
  return (
    <div className="space-y-1 py-2">
      {DOMAINS.map((domain) => {
        const domainTargets = targetsByDomain.get(domain.category)
        if (!domainTargets || domainTargets.length === 0) return null

        const isExpanded = expandedDomains.has(domain.id)
        const selectedInDomain = domainTargets.filter((t) => selectedTargetIds.includes(t.id)).length

        return (
          <div key={domain.id} className="space-y-0.5">
            <button
              onClick={() => toggleDomain(domain.id)}
              className={cn(
                "w-full flex items-center gap-2 px-2 py-2 rounded-md text-sm font-medium transition-colors",
                "hover:bg-slate-100",
                selectedInDomain > 0 && !isExpanded ? "bg-slate-100" : "",
              )}
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
              )}
              <div
                className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: domain.color + "20", color: domain.color }}
              >
                {domainIcons[domain.category]}
              </div>
              <span className="text-slate-700 truncate flex-1 text-left">{domain.name}</span>
              <span className="text-xs text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-full">
                {selectedInDomain > 0 ? `${selectedInDomain}/` : ""}
                {domainTargets.length}
              </span>
            </button>

            {isExpanded && (
              <div className="ml-6 space-y-0.5">
                {domainTargets.map((target) => {
                  const isSelected = selectedTargetIds.includes(target.id)
                  const selectionIndex = selectedTargetIds.indexOf(target.id)
                  const lineColor = isSelected ? LINE_COLORS[selectionIndex % LINE_COLORS.length] : target.color

                  return (
                    <label
                      key={target.id}
                      className={cn(
                        "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors cursor-pointer",
                        isSelected ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50",
                      )}
                    >
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => handleTargetToggle(target.id)}
                        disabled={!isSelected && selectedTargetIds.length >= 5}
                        className={cn(
                          "border-slate-300",
                          isSelected &&
                            "border-white data-[state=checked]:bg-white data-[state=checked]:text-slate-900",
                        )}
                      />
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: lineColor }} />
                      <span className="truncate">{target.name}</span>
                    </label>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// Type for data point with notes
interface ChartDataPoint {
  session: string
  date: string
  phaseChange: boolean
  note: string | null
  hasNotes: boolean
  trialNotes: Array<{ timestamp: string; note: string }> | null
  crisisCount: number
  [key: string]: any
}

interface ProgressGraphProps {
  clientId?: string
}

export function ProgressGraph({ clientId }: ProgressGraphProps) {
  const { clients, targets, sessions, selectedClientId, selectClient } = useData()
  const [selectedTargetIds, setSelectedTargetIds] = useState<string[]>([])
  const [expandedDomains, setExpandedDomains] = useState<Set<string>>(new Set(["communication"]))
  const [timeRange, setTimeRange] = useState<TimeRange>("All")
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false)
  // Notes dialog state
  const [selectedDataPoint, setSelectedDataPoint] = useState<ChartDataPoint | null>(null)

  // Use provided clientId, or fall back to context/first client
  const activeClientId = clientId || selectedClientId || clients[0]?.id

  const clientTargets = useMemo(() => {
    return targets.filter((t) => t.clientId === activeClientId)
  }, [targets, activeClientId])

  const targetsByDomain = useMemo(() => {
    const grouped = new Map<DomainCategory, typeof clientTargets>()
    DOMAINS.forEach((domain) => {
      const domainTargets = clientTargets.filter((t) => t.domainId === domain.id)
      if (domainTargets.length > 0) {
        grouped.set(domain.category, domainTargets)
      }
    })
    return grouped
  }, [clientTargets])

  const activeTargets = useMemo(() => {
    if (selectedTargetIds.length > 0) {
      return clientTargets.filter((t) => selectedTargetIds.includes(t.id))
    }
    return clientTargets[0] ? [clientTargets[0]] : []
  }, [selectedTargetIds, clientTargets])

  const primaryTarget = activeTargets[0]
  const activeDomain = primaryTarget ? DOMAINS.find((d) => d.id === primaryTarget.domainId) : null

  const filteredSessions = useMemo(() => {
    const now = new Date()
    const clientSessions = sessions
      .filter((s) => s.clientId === activeClientId && s.status === "completed")
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    if (timeRange === "All") return clientSessions

    let cutoffDate: Date
    switch (timeRange) {
      case "1W":
        cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case "1M":
        cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        break
      case "3M":
        cutoffDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
        break
      case "YTD":
        cutoffDate = new Date(now.getFullYear(), 0, 1)
        break
      default:
        return clientSessions
    }

    return clientSessions.filter((s) => new Date(s.date) >= cutoffDate)
  }, [sessions, activeClientId, timeRange])

  const chartData = useMemo((): ChartDataPoint[] => {
    if (!activeClientId || activeTargets.length === 0) return []

    return filteredSessions.map((session, index) => {
      const isPhaseChange = index === Math.floor(filteredSessions.length / 2)

      // Collect all trial notes from targets
      const allTrialNotes: Array<{ timestamp: string; note: string }> = []
      session.targets.forEach((target) => {
        if (target.notes && target.notes.length > 0) {
          allTrialNotes.push(...target.notes)
        }
      })

      // Check if session has any notes
      const hasNotes =
        (session.notes && session.notes.trim().length > 0) ||
        allTrialNotes.length > 0 ||
        (session.crisisEvents && session.crisisEvents.length > 0)

      const dataPoint: ChartDataPoint = {
        session: `S${index + 1}`,
        date: session.date,
        phaseChange: isPhaseChange,
        note: session.notes || null,
        hasNotes: hasNotes || false,
        trialNotes: allTrialNotes.length > 0 ? allTrialNotes : null,
        crisisCount: session.crisisEvents?.length || 0,
      }

      activeTargets.forEach((target) => {
        const targetData = session.targets.find((t) => t.targetId === target.id)
        dataPoint[target.name] = targetData?.value || 0
      })

      return dataPoint
    })
  }, [activeClientId, activeTargets, filteredSessions])

  const yAxisConfig = useMemo(() => {
    if (activeTargets.length === 0 || chartData.length === 0) {
      return { domain: [0, 100], ticks: [0, 50, 100] }
    }

    const hasPercentageTarget = activeTargets.some((t) => t.measurementType === "percentage")

    if (hasPercentageTarget) {
      return { domain: [0, 100], ticks: [0, 50, 100] }
    }

    let dataMax = 0
    let dataMin = Number.POSITIVE_INFINITY

    chartData.forEach((point) => {
      activeTargets.forEach((target) => {
        const value = point[target.name]
        if (value !== undefined && value !== null) {
          dataMax = Math.max(dataMax, value)
          dataMin = Math.min(dataMin, value)
        }
      })
    })

    const padding = (dataMax - dataMin) * 0.1
    const yMax = Math.ceil(dataMax + padding)
    const yMin = Math.max(0, Math.floor(dataMin - padding))

    const range = yMax - yMin
    const tickCount = 5
    const tickInterval = Math.ceil(range / tickCount)
    const ticks = Array.from({ length: tickCount + 1 }, (_, i) => yMin + i * tickInterval)

    return { domain: [yMin, yMax], ticks }
  }, [activeTargets, chartData])

  const phaseChangeSession = chartData.find((d) => d.phaseChange)?.session

  const handleClientChange = (clientId: string) => {
    selectClient(clientId)
    setSelectedTargetIds([])
  }

  // Handle click on data point to show notes
  const handleDataPointClick = useCallback((data: any) => {
    if (data?.payload?.hasNotes) {
      setSelectedDataPoint(data.payload as ChartDataPoint)
    }
  }, [])

  const handleTargetToggle = (targetId: string) => {
    setSelectedTargetIds((prev) => {
      if (prev.includes(targetId)) {
        return prev.filter((id) => id !== targetId)
      }
      if (prev.length >= 5) return prev
      return [...prev, targetId]
    })
  }

  const toggleDomain = (domainId: string) => {
    setExpandedDomains((prev) => {
      const next = new Set(prev)
      if (next.has(domainId)) {
        next.delete(domainId)
      } else {
        next.add(domainId)
      }
      return next
    })
  }

  const graphTitle = useMemo(() => {
    if (activeTargets.length === 0) return "Select Goals"
    if (activeTargets.length === 1) {
      const domain = DOMAINS.find((d) => d.id === activeTargets[0].domainId)
      return `${domain?.name || ""} > ${activeTargets[0].name}`
    }
    return `Comparing ${activeTargets.length} Goals`
  }, [activeTargets])

  return (
    <Card className="flex-1 min-h-[400px] flex flex-col">
      <CardHeader className="pb-2 flex-shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
          <CardTitle className="text-base sm:text-lg font-semibold text-foreground truncate">{graphTitle}</CardTitle>
          <Select value={activeClientId || ""} onValueChange={handleClientChange}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Select client" />
            </SelectTrigger>
            <SelectContent>
              {clients.map((client) => (
                <SelectItem key={client.id} value={client.id}>
                  {client.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-3 pt-3 border-t border-slate-100">
          <Sheet open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="md:hidden h-8 gap-1.5 text-xs bg-transparent">
                <ListFilter className="w-3.5 h-3.5" />
                Select Goals
                {selectedTargetIds.length > 0 && (
                  <span className="bg-teal-500 text-white text-[10px] px-1.5 py-0.5 rounded-full ml-1">
                    {selectedTargetIds.length}
                  </span>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[70vh]">
              <SheetHeader>
                <SheetTitle>Select Goals to Track</SheetTitle>
              </SheetHeader>
              <div className="overflow-y-auto mt-4">
                <DomainExplorer
                  targetsByDomain={targetsByDomain}
                  expandedDomains={expandedDomains}
                  toggleDomain={toggleDomain}
                  selectedTargetIds={selectedTargetIds}
                  handleTargetToggle={handleTargetToggle}
                />
              </div>
            </SheetContent>
          </Sheet>

          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1 overflow-x-auto">
            {(["1W", "1M", "3M", "YTD", "All"] as TimeRange[]).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={cn(
                  "px-2 sm:px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap",
                  timeRange === range ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900",
                )}
              >
                {range}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs bg-transparent hidden sm:flex">
            <Calendar className="w-3.5 h-3.5" />
            Custom
          </Button>

          {selectedTargetIds.length > 0 && (
            <div className="ml-auto flex items-center gap-2">
              <span className="text-xs text-slate-500 hidden sm:inline">{selectedTargetIds.length}/5 selected</span>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-slate-500 hover:text-slate-700"
                onClick={() => setSelectedTargetIds([])}
              >
                Clear
              </Button>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 pt-0 flex gap-0 min-h-0">
        <div className="hidden md:block w-[25%] border-r border-slate-200 pr-3 overflow-y-auto">
          <DomainExplorer
            targetsByDomain={targetsByDomain}
            expandedDomains={expandedDomains}
            toggleDomain={toggleDomain}
            selectedTargetIds={selectedTargetIds}
            handleTargetToggle={handleTargetToggle}
          />
        </div>

        <div className="w-full md:w-[75%] md:pl-4 flex flex-col min-h-0">
          {activeTargets.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-3 pb-2 border-b border-slate-100">
              {activeTargets.map((target, idx) => (
                <div key={target.id} className="flex items-center gap-1.5">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: LINE_COLORS[idx % LINE_COLORS.length] }}
                  />
                  <span className="text-xs font-medium text-slate-600">{target.name}</span>
                </div>
              ))}
            </div>
          )}

          <div className="h-[220px] sm:h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {activeTargets.length > 1 ? (
                <LineChart data={chartData} margin={{ top: 20, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="session" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    domain={yAxisConfig.domain}
                    ticks={yAxisConfig.ticks}
                    width={45}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  {phaseChangeSession && (
                    <ReferenceLine
                      x={phaseChangeSession}
                      stroke="#64748b"
                      strokeDasharray="6 4"
                      strokeWidth={2}
                      label={{
                        value: "Phase Change: New Protocol",
                        position: "top",
                        fill: "#64748b",
                        fontSize: 10,
                        fontWeight: 600,
                      }}
                    />
                  )}
                  {activeTargets.map((target, idx) => (
                    <Line
                      key={target.id}
                      type="monotone"
                      dataKey={target.name}
                      stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                      strokeWidth={2.5}
                      dot={(props: any) => (
                        <CustomDot
                          {...props}
                          color={LINE_COLORS[idx % LINE_COLORS.length]}
                          onClick={(payload: any) => payload?.hasNotes && setSelectedDataPoint(payload)}
                        />
                      )}
                      activeDot={(props: any) => (
                        <CustomActiveDot
                          {...props}
                          color={LINE_COLORS[idx % LINE_COLORS.length]}
                          onClick={(payload: any) => payload?.hasNotes && setSelectedDataPoint(payload)}
                        />
                      )}
                    />
                  ))}
                </LineChart>
              ) : (
                <AreaChart data={chartData} margin={{ top: 30, right: 10, left: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={primaryTarget?.color || "#14b8a6"} stopOpacity={0.4} />
                      <stop offset="95%" stopColor={primaryTarget?.color || "#14b8a6"} stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="session" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    domain={yAxisConfig.domain}
                    ticks={yAxisConfig.ticks}
                    width={45}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  {phaseChangeSession && (
                    <ReferenceLine
                      x={phaseChangeSession}
                      stroke="#64748b"
                      strokeDasharray="6 4"
                      strokeWidth={2}
                      label={{
                        value: "Phase Change: New Protocol",
                        position: "top",
                        fill: "#0d9488",
                        fontSize: 10,
                        fontWeight: 600,
                      }}
                    />
                  )}
                  <Area
                    type="monotone"
                    dataKey={primaryTarget?.name || "value"}
                    stroke={primaryTarget?.color || "#14b8a6"}
                    strokeWidth={3}
                    fill="url(#colorValue)"
                    dot={(props: any) => (
                      <CustomDot
                        {...props}
                        color={primaryTarget?.color || "#14b8a6"}
                        onClick={(payload: any) => payload?.hasNotes && setSelectedDataPoint(payload)}
                      />
                    )}
                    activeDot={(props: any) => (
                      <CustomActiveDot
                        {...props}
                        color={primaryTarget?.color || "#14b8a6"}
                        onClick={(payload: any) => payload?.hasNotes && setSelectedDataPoint(payload)}
                      />
                    )}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>

      {/* Notes Dialog - Synergy Feature */}
      <Dialog open={!!selectedDataPoint} onOpenChange={() => setSelectedDataPoint(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <StickyNote className="h-5 w-5 text-amber-500" />
              Session Notes
              {selectedDataPoint && (
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  {selectedDataPoint.session} • {selectedDataPoint.date}
                </span>
              )}
            </DialogTitle>
          </DialogHeader>

          {selectedDataPoint && (
            <div className="space-y-4 max-h-[60vh] overflow-y-auto">
              {/* Session Note */}
              {selectedDataPoint.note && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-teal-500" />
                    Session Note
                  </h4>
                  <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-700">
                    {selectedDataPoint.note}
                  </div>
                </div>
              )}

              {/* Trial Notes */}
              {selectedDataPoint.trialNotes && selectedDataPoint.trialNotes.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <StickyNote className="h-4 w-4 text-amber-500" />
                    Trial Notes ({selectedDataPoint.trialNotes.length})
                  </h4>
                  <div className="space-y-2">
                    {selectedDataPoint.trialNotes.map((note, index) => (
                      <div
                        key={`${note.timestamp}-${index}`}
                        className="bg-amber-50 border border-amber-100 rounded-lg p-3"
                      >
                        <p className="text-xs text-amber-600 mb-1">
                          {new Date(note.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                        <p className="text-sm text-slate-700">{note.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Crisis Events */}
              {selectedDataPoint.crisisCount > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    Crisis Events ({selectedDataPoint.crisisCount})
                  </h4>
                  <div className="bg-red-50 border border-red-100 rounded-lg p-3 text-sm text-red-700">
                    {selectedDataPoint.crisisCount} crisis event{selectedDataPoint.crisisCount !== 1 ? "s" : ""} recorded during this session.
                    View full session details for more information.
                  </div>
                </div>
              )}

              {/* No notes message */}
              {!selectedDataPoint.note &&
                (!selectedDataPoint.trialNotes || selectedDataPoint.trialNotes.length === 0) &&
                selectedDataPoint.crisisCount === 0 && (
                  <div className="text-center py-4 text-sm text-muted-foreground">
                    No notes available for this session.
                  </div>
                )}
            </div>
          )}

          <div className="flex justify-end pt-2 border-t">
            <Button variant="outline" size="sm" onClick={() => setSelectedDataPoint(null)}>
              <X className="h-4 w-4 mr-1" />
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
