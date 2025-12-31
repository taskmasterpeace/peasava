"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Bold, Italic, Underline, Link, List, ListOrdered, AlignLeft, Sparkles, X } from "lucide-react"
import { useData } from "@/lib/data-context"
import { useState } from "react"
import { Textarea } from "@/components/ui/textarea"

export function AssistantRail() {
  const { insights, acceptInsight, dismissInsight, selectedClientId, clients } = useData()
  const [notes, setNotes] = useState("")
  const [isEnhancing, setIsEnhancing] = useState(false)

  // Filter to only show non-dismissed, non-accepted insights
  const activeInsights = insights.filter((i) => !i.dismissed && !i.accepted)
  const selectedClient = clients.find((c) => c.id === selectedClientId)

  const handleEnhance = () => {
    if (!notes.trim()) return
    setIsEnhancing(true)
    // Simulate AI enhancement
    setTimeout(() => {
      setNotes(
        (prev) =>
          `${prev}\n\n[Enhanced]: Consider reviewing antecedent conditions and implementing a structured break schedule to address the observed behaviors.`,
      )
      setIsEnhancing(false)
    }, 1000)
  }

  return (
    <aside className="w-80 border-l border-border bg-card flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h2 className="font-semibold text-lg">Assistant Rail</h2>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Session Notes */}
      <div className="flex-1 flex flex-col p-4 gap-4 overflow-auto">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Session Notes {selectedClient ? `- ${selectedClient.name}` : ""}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Toolbar */}
            <div className="flex items-center gap-1 pb-2 border-b border-border">
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Bold className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Italic className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Underline className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Link className="w-4 h-4" />
              </Button>
              <div className="w-px h-4 bg-border mx-1" />
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <List className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <ListOrdered className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <AlignLeft className="w-4 h-4" />
              </Button>
            </div>

            {/* Notes Content - Now editable */}
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter session notes here..."
              className="min-h-[120px] text-sm leading-relaxed resize-none border-0 p-0 focus-visible:ring-0"
            />

            {/* Magic Wand Button */}
            <Button
              className="w-full bg-teal-500 hover:bg-teal-600 text-white gap-2"
              onClick={handleEnhance}
              disabled={isEnhancing || !notes.trim()}
            >
              <Sparkles className="w-4 h-4" />
              {isEnhancing ? "Enhancing..." : "Magic Wand"}
              <span className="text-xs opacity-80 ml-1">Auto-Enhance Note</span>
            </Button>
          </CardContent>
        </Card>

        {/* AI Suggestion Cards - Dynamic from context */}
        {activeInsights.length > 0 ? (
          activeInsights.map((insight) => (
            <Card key={insight.id} className="border-teal-200 bg-teal-50">
              <CardContent className="p-4 space-y-3">
                <p className="font-medium text-sm text-teal-900">AI Suggestion</p>
                <p className="text-sm text-teal-700">{insight.content}</p>
                <div className="flex gap-2">
                  <Button
                    variant="link"
                    className="h-auto p-0 text-teal-700 font-medium"
                    onClick={() => acceptInsight(insight.id)}
                  >
                    [Accept]
                  </Button>
                  <Button
                    variant="link"
                    className="h-auto p-0 text-slate-500 font-medium"
                    onClick={() => dismissInsight(insight.id)}
                  >
                    [Dismiss]
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="border-dashed">
            <CardContent className="p-4 text-center text-muted-foreground text-sm">
              <p>No AI suggestions at this time.</p>
              <p className="text-xs mt-1">Start typing notes to receive intelligent recommendations.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </aside>
  )
}
