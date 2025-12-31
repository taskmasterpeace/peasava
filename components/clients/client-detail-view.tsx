"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, User, Target, Calendar, MessageSquare, TrendingUp } from "lucide-react"
import { useData } from "@/lib/data-context"
import { useRouter } from "next/navigation"
import { CommLog } from "@/components/clinical/comm-log"
import { ProgressGraph } from "@/components/dashboard/progress-graph"
import type { Client } from "@/lib/types"

interface ClientDetailViewProps {
  client: Client
  onBack: () => void
  isMobile?: boolean
}

export function ClientDetailView({ client, onBack, isMobile }: ClientDetailViewProps) {
  const { targets, sessions, getUnreadMessageCount, currentUser, selectClient } = useData()
  const router = useRouter()

  const clientTargets = targets.filter((t) => t.clientId === client.id)
  const clientSessions = sessions.filter((s) => s.clientId === client.id)
  const unreadCount = currentUser ? getUnreadMessageCount(client.id, currentUser.id) : 0

  const handleViewFullDashboard = () => {
    selectClient(client.id)
    router.push("/")
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-xl font-bold truncate">{client.name}</h2>
            <Badge
              variant="outline"
              className={
                client.archetype === "mastery"
                  ? "border-green-500 bg-green-500/10 text-green-700"
                  : client.archetype === "stalled"
                    ? "border-red-500 bg-red-500/20 text-red-700"
                    : "border-amber-500 bg-amber-500/20 text-amber-700"
              }
            >
              {client.archetype || "Active"}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {client.dateOfBirth} • {client.insuranceProvider}
          </p>
        </div>
        {!isMobile && (
          <Button onClick={handleViewFullDashboard} className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Full Dashboard
          </Button>
        )}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="flex-1 flex flex-col min-h-0">
        <TabsList className="w-fit">
          <TabsTrigger value="overview" className="gap-2">
            <User className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="progress" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Progress
          </TabsTrigger>
          <TabsTrigger value="comms" className="gap-2">
            <MessageSquare className="h-4 w-4" />
            Team Comms
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-[10px]">
                {unreadCount}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="flex-1 mt-4 overflow-auto">
          <div className="grid gap-4">
            {/* Client Info */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <User className="h-4 w-4 text-teal-500" />
                  Client Information
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Full Name</p>
                  <p className="font-medium">{client.name}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Date of Birth</p>
                  <p className="font-medium">{client.dateOfBirth}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Diagnosis</p>
                  <p className="font-medium">{client.diagnosis}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Insurance</p>
                  <p className="font-medium">{client.insuranceProvider}</p>
                </div>
              </CardContent>
            </Card>

            {/* Active Targets */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Target className="h-4 w-4 text-teal-500" />
                  Active Targets ({clientTargets.filter((t) => t.status === "active").length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {clientTargets
                    .filter((t) => t.status === "active")
                    .slice(0, 6)
                    .map((target) => (
                      <div key={target.id} className="flex items-center gap-2 text-sm py-1">
                        <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: target.color }} />
                        <span className="flex-1 truncate">{target.name}</span>
                        <Badge variant="outline" className="text-[10px]">
                          {target.category}
                        </Badge>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Sessions */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-teal-500" />
                  Recent Sessions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {clientSessions
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .slice(0, 5)
                    .map((session) => (
                      <div
                        key={session.id}
                        className="flex items-center justify-between text-sm py-2 border-b last:border-0"
                      >
                        <div>
                          <span className="font-medium">{session.date}</span>
                          <span className="text-muted-foreground ml-2">
                            {session.startTime} - {session.endTime}
                          </span>
                        </div>
                        <Badge
                          variant="outline"
                          className={
                            session.status === "completed"
                              ? "border-green-500 text-green-600"
                              : "border-blue-500 text-blue-600"
                          }
                        >
                          {session.status}
                        </Badge>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="progress" className="flex-1 mt-4 min-h-0">
          <ProgressGraph clientId={client.id} />
        </TabsContent>

        <TabsContent value="comms" className="flex-1 mt-4 min-h-0">
          <CommLog clientId={client.id} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
