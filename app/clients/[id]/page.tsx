"use client"

import { useParams, useRouter } from "next/navigation"
import { AppShell } from "@/components/layouts/app-shell"
import { useData } from "@/lib/data-context"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CommLog } from "@/components/clinical/comm-log"
import { ArrowLeft, User, MessageSquare, Target, Calendar } from "lucide-react"

export default function ClientProfilePage() {
  const params = useParams()
  const router = useRouter()
  const clientId = params.id as string

  const { clients, targets, sessions, getUnreadMessageCount, currentUser, selectClient } = useData()

  const client = clients.find((c) => c.id === clientId)
  const clientTargets = targets.filter((t) => t.clientId === clientId)
  const clientSessions = sessions.filter((s) => s.clientId === clientId)
  const unreadCount = currentUser ? getUnreadMessageCount(clientId, currentUser.id) : 0

  if (!client) {
    return (
      <AppShell showAssistant={false}>
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <p className="text-muted-foreground">Client not found</p>
          <Button onClick={() => router.push("/clients")}>Back to Clients</Button>
        </div>
      </AppShell>
    )
  }

  const handleViewProgress = () => {
    selectClient(clientId)
    router.push("/")
  }

  return (
    <AppShell showAssistant={false}>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => router.push("/clients")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{client.name}</h1>
              <Badge variant={client.status === "active" ? "default" : "secondary"}>{client.status}</Badge>
              {client.archetype && (
                <Badge
                  variant="outline"
                  className={
                    client.archetype === "mastery"
                      ? "border-green-500 text-green-600"
                      : client.archetype === "stalled"
                        ? "border-red-500 text-red-600"
                        : "border-amber-500 text-amber-600"
                  }
                >
                  {client.archetype}
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground text-sm">
              DOB: {client.dateOfBirth} | {client.insuranceProvider}
            </p>
          </div>
          <Button onClick={handleViewProgress}>View Progress</Button>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="flex-1 flex flex-col min-h-0">
          <TabsList className="w-fit">
            <TabsTrigger value="overview" className="gap-2">
              <User className="h-4 w-4" />
              Overview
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

          <TabsContent value="overview" className="flex-1 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Client Info */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <User className="h-4 w-4 text-teal-500" />
                    Client Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Full Name</span>
                    <span className="font-medium">{client.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Date of Birth</span>
                    <span className="font-medium">{client.dateOfBirth}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Diagnosis</span>
                    <span className="font-medium">{client.diagnosis}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Insurance</span>
                    <span className="font-medium">{client.insuranceProvider}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <Badge variant={client.status === "active" ? "default" : "secondary"}>{client.status}</Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Targets Summary */}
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
                      .slice(0, 5)
                      .map((target) => (
                        <div key={target.id} className="flex items-center gap-2 text-sm">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: target.color }} />
                          <span className="flex-1 truncate">{target.name}</span>
                          <Badge variant="outline" className="text-[10px]">
                            {target.category}
                          </Badge>
                        </div>
                      ))}
                    {clientTargets.filter((t) => t.status === "active").length > 5 && (
                      <p className="text-xs text-muted-foreground">
                        +{clientTargets.filter((t) => t.status === "active").length - 5} more targets
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Sessions */}
              <Card className="md:col-span-2">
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
                          <div className="flex items-center gap-3">
                            <span className="font-medium">{session.date}</span>
                            <span className="text-muted-foreground">
                              {session.startTime} - {session.endTime}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">{session.therapistName}</span>
                            <Badge
                              variant="outline"
                              className={
                                session.status === "completed"
                                  ? "border-green-500 text-green-600"
                                  : session.status === "in-progress"
                                    ? "border-blue-500 text-blue-600"
                                    : "border-gray-300"
                              }
                            >
                              {session.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    {clientSessions.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">No sessions recorded</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="comms" className="flex-1 mt-4 min-h-0">
            <CommLog clientId={clientId} />
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  )
}
