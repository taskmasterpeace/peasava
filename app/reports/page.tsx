"use client"

import { AppShell } from "@/components/layouts/app-shell"
import { useData } from "@/lib/data-context"
import { EmptyState } from "@/components/ui/empty-state"
import {
  FileBarChart,
  Sparkles,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  AlignLeft,
  FileText,
  Lightbulb,
  TrendingUp,
  AlertCircle,
  ChevronUp,
  Printer,
  Download,
  FileSpreadsheet,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useState, useCallback } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { toast } from "sonner"

export default function ReportsPage() {
  const { clients, sessions, targets, getClientProgress, selectedClientId } = useData()
  const router = useRouter()
  const [isAutoDrafting, setIsAutoDrafting] = useState(false)
  const [documentContent, setDocumentContent] = useState(`Patient Name: Marcus Thompson
Date of Birth: 03/15/2018
Insurance ID: BCBS-2847591
Authorization Period: 01/01/2025 - 03/31/2025

CLINICAL SUMMARY

Marcus has been receiving Applied Behavior Analysis (ABA) therapy services for the treatment of Autism Spectrum Disorder (Level 2). Current treatment focuses on communication skills, social interaction, and reducing interfering behaviors.

PROGRESS TOWARD GOALS

Goal 1: Functional Communication
Baseline: 15% unprompted requests
Current: 67% unprompted requests
Status: Significant Progress

Goal 2: Social Reciprocity
Baseline: 2 peer interactions per session
Current: 8 peer interactions per session
Status: On Track

Goal 3: Reducing Self-Stimulatory Behavior
Baseline: 45 instances per hour
Current: 12 instances per hour
Status: Significant Improvement

MEDICAL NECESSITY JUSTIFICATION

Continued ABA services are medically necessary to...`)

  // Mock detected insights for the report
  const detectedInsights = [
    {
      id: "1",
      icon: TrendingUp,
      title: "Progress Trend Detected",
      content: "Goal 1 shows 347% improvement from baseline. Consider highlighting this metric prominently.",
      type: "success" as const,
    },
    {
      id: "2",
      icon: Lightbulb,
      title: "Missing Documentation",
      content: "Add specific session hours (current: 25hrs/week) to strengthen medical necessity argument.",
      type: "warning" as const,
    },
    {
      id: "3",
      icon: AlertCircle,
      title: "Insurance Requirement",
      content:
        "BCBS requires parent training hours to be documented separately. Add a section for caregiver involvement.",
      type: "info" as const,
    },
  ]

  const handleAutoDraft = () => {
    setIsAutoDrafting(true)
    setTimeout(() => {
      setDocumentContent(
        (prev) =>
          prev +
          `

[AI DRAFTED SECTION]

Continued ABA services are medically necessary to maintain and extend the significant gains Marcus has achieved. Without ongoing intervention, there is substantial risk of skill regression, particularly in the areas of functional communication and social reciprocity.

The data demonstrates a clear positive trajectory across all treatment domains. Marcus's 347% improvement in functional communication (from 15% to 67% unprompted requests) indicates strong response to the current treatment protocol. Similarly, the 73% reduction in self-stimulatory behaviors (from 45 to 12 instances per hour) has meaningfully improved his ability to participate in educational and community settings.

RECOMMENDED AUTHORIZATION

Based on the clinical evidence presented, we respectfully request authorization for continued ABA services:
- 25 hours per week of direct therapy (CPT 97153)
- 4 hours per month of supervision (CPT 97155)
- 2 hours per month of caregiver training (CPT 97156)

Authorization Period Requested: 04/01/2025 - 06/30/2025`,
      )
      setIsAutoDrafting(false)
    }, 2000)
  }

  // PDF Export - Uses browser print
  const handlePdfExport = useCallback(() => {
    // Create a printable version of the document
    const printWindow = window.open("", "_blank")
    if (!printWindow) {
      toast.error("Please allow pop-ups to export PDF")
      return
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>ABA Vantage - Report</title>
          <style>
            body {
              font-family: 'Courier New', monospace;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
              line-height: 1.6;
              white-space: pre-wrap;
            }
            @media print {
              body { padding: 20px; }
            }
          </style>
        </head>
        <body>${documentContent.replace(/\n/g, "<br>")}</body>
      </html>
    `)
    printWindow.document.close()
    printWindow.print()
    toast.success("Print dialog opened")
  }, [documentContent])

  // CSV Export - Export progress data for selected client
  const handleCsvExport = useCallback(() => {
    const clientId = selectedClientId || clients[0]?.id
    if (!clientId) {
      toast.error("No client selected for export")
      return
    }

    const client = clients.find((c) => c.id === clientId)
    const clientSessions = sessions.filter((s) => s.clientId === clientId && s.status === "completed")
    const clientTargets = targets.filter((t) => t.clientId === clientId)

    if (clientSessions.length === 0) {
      toast.error("No completed sessions to export")
      return
    }

    // Build CSV header
    const headers = ["Date", "Session", ...clientTargets.map((t) => t.name)]
    const rows: string[][] = []

    // Build data rows
    clientSessions
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .forEach((session, index) => {
        const row = [session.date, `S${index + 1}`]
        clientTargets.forEach((target) => {
          const targetData = session.targets.find((t) => t.targetId === target.id)
          row.push(targetData?.value?.toString() || "0")
        })
        rows.push(row)
      })

    // Generate CSV content
    const csvContent = [
      `# Progress Data Export - ${client?.name || "Unknown Client"}`,
      `# Exported: ${new Date().toLocaleString()}`,
      "",
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n")

    // Download file
    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `progress-data-${client?.name?.toLowerCase().replace(/\s+/g, "-") || "export"}-${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.success("CSV exported successfully")
  }, [selectedClientId, clients, sessions, targets])

  if (clients.length === 0) {
    return (
      <AppShell showAssistant={false}>
        <div className="flex-1 flex items-center justify-center">
          <EmptyState
            icon={FileBarChart}
            title="No Reports Available"
            description="Generate client data in Settings to create progress reports."
            actionLabel="Go to Settings"
            onAction={() => router.push("/settings")}
          />
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell showAssistant={false}>
      <div className="flex flex-col md:flex-row flex-1 gap-0 h-full overflow-hidden -m-6">
        {/* Document Editor - Full width on mobile, 70% on desktop */}
        <div className="flex-1 md:flex-[7] flex flex-col border-r border-border bg-slate-50">
          {/* Document Header */}
          <div className="p-2 md:p-4 border-b border-border bg-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 md:gap-3 min-w-0">
              <FileText className="w-4 h-4 md:w-5 md:h-5 text-teal-600 flex-shrink-0" />
              <h1 className="font-semibold text-sm md:text-lg truncate">Insurance Reauthorization Request</h1>
            </div>
            <Button
              className="bg-teal-600 hover:bg-teal-700 text-white gap-2 flex-shrink-0"
              onClick={handleAutoDraft}
              disabled={isAutoDrafting}
              size="sm"
            >
              <Sparkles className="w-4 h-4" />
              <span className="hidden sm:inline">{isAutoDrafting ? "Drafting..." : "Magic Wand"}</span>
            </Button>
          </div>

          {/* Toolbar */}
          <div className="px-2 md:px-4 py-2 border-b border-border bg-white flex items-center gap-1 overflow-x-auto">
            <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
              <Bold className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
              <Italic className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
              <Underline className="w-4 h-4" />
            </Button>
            <div className="w-px h-4 bg-border mx-2 flex-shrink-0" />
            <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
              <List className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
              <ListOrdered className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
              <AlignLeft className="w-4 h-4" />
            </Button>
            <div className="w-px h-4 bg-border mx-2 flex-shrink-0" />
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-1.5 text-xs flex-shrink-0"
              onClick={handlePdfExport}
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Print/PDF</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-1.5 text-xs flex-shrink-0"
              onClick={handleCsvExport}
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span className="hidden sm:inline">Export CSV</span>
            </Button>
          </div>

          {/* Document Content - Word/Notion style */}
          <div className="flex-1 overflow-auto p-3 md:p-8">
            <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-sm border border-border p-4 md:p-8 min-h-[600px] md:min-h-[800px]">
              <textarea
                value={documentContent}
                onChange={(e) => setDocumentContent(e.target.value)}
                className="w-full h-full min-h-[550px] md:min-h-[700px] resize-none border-0 outline-none text-xs md:text-sm leading-relaxed font-mono whitespace-pre-wrap"
                placeholder="Start typing your reauthorization request..."
              />
            </div>
          </div>
        </div>

        {/* AI Assistant Panel - Hidden on mobile, use Sheet drawer instead */}
        <div className="hidden md:flex flex-[3] flex-col bg-card">
          <div className="p-4 border-b border-border">
            <h2 className="font-semibold text-lg">AI Assistant</h2>
            <p className="text-sm text-muted-foreground">Detected insights for your document</p>
          </div>

          <div className="flex-1 overflow-auto p-4 space-y-4">
            {detectedInsights.map((insight) => (
              <Card
                key={insight.id}
                className={`border-l-4 ${
                  insight.type === "success"
                    ? "border-l-emerald-500 bg-emerald-50"
                    : insight.type === "warning"
                      ? "border-l-amber-500 bg-amber-50"
                      : "border-l-blue-500 bg-blue-50"
                }`}
              >
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <insight.icon
                      className={`w-4 h-4 ${
                        insight.type === "success"
                          ? "text-emerald-600"
                          : insight.type === "warning"
                            ? "text-amber-600"
                            : "text-blue-600"
                      }`}
                    />
                    <p
                      className={`font-medium text-sm ${
                        insight.type === "success"
                          ? "text-emerald-900"
                          : insight.type === "warning"
                            ? "text-amber-900"
                            : "text-blue-900"
                      }`}
                    >
                      {insight.title}
                    </p>
                  </div>
                  <p
                    className={`text-sm ${
                      insight.type === "success"
                        ? "text-emerald-700"
                        : insight.type === "warning"
                          ? "text-amber-700"
                          : "text-blue-700"
                    }`}
                  >
                    {insight.content}
                  </p>
                  <div className="flex gap-2 pt-1">
                    <Button variant="link" className="h-auto p-0 text-xs font-medium">
                      [Apply]
                    </Button>
                    <Button variant="link" className="h-auto p-0 text-xs font-medium text-muted-foreground">
                      [Dismiss]
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Loading state when auto-drafting */}
            {isAutoDrafting && (
              <Card className="border-teal-200 bg-teal-50">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm text-teal-700">Analyzing document and generating content...</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <div className="md:hidden fixed bottom-16 right-4 z-50">
          <Sheet>
            <SheetTrigger asChild>
              <Button size="lg" className="rounded-full shadow-lg bg-teal-600 hover:bg-teal-700 text-white h-14 w-14">
                <ChevronUp className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[70vh] overflow-auto">
              <SheetHeader>
                <SheetTitle>AI Assistant</SheetTitle>
              </SheetHeader>
              <div className="mt-4 space-y-4">
                {detectedInsights.map((insight) => (
                  <Card
                    key={insight.id}
                    className={`border-l-4 ${
                      insight.type === "success"
                        ? "border-l-emerald-500 bg-emerald-50"
                        : insight.type === "warning"
                          ? "border-l-amber-500 bg-amber-50"
                          : "border-l-blue-500 bg-blue-50"
                    }`}
                  >
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <insight.icon
                          className={`w-4 h-4 ${
                            insight.type === "success"
                              ? "text-emerald-600"
                              : insight.type === "warning"
                                ? "text-amber-600"
                                : "text-blue-600"
                          }`}
                        />
                        <p
                          className={`font-medium text-sm ${
                            insight.type === "success"
                              ? "text-emerald-900"
                              : insight.type === "warning"
                                ? "text-amber-900"
                                : "text-blue-900"
                          }`}
                        >
                          {insight.title}
                        </p>
                      </div>
                      <p
                        className={`text-sm ${
                          insight.type === "success"
                            ? "text-emerald-700"
                            : insight.type === "warning"
                              ? "text-amber-700"
                              : "text-blue-700"
                        }`}
                      >
                        {insight.content}
                      </p>
                      <div className="flex gap-2 pt-1">
                        <Button variant="link" className="h-auto p-0 text-xs font-medium">
                          [Apply]
                        </Button>
                        <Button variant="link" className="h-auto p-0 text-xs font-medium text-muted-foreground">
                          [Dismiss]
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {isAutoDrafting && (
                  <Card className="border-teal-200 bg-teal-50">
                    <CardContent className="p-4 flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
                      <p className="text-sm text-teal-700">Analyzing document and generating content...</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </AppShell>
  )
}
