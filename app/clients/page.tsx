"use client"

import { AppShell } from "@/components/layouts/app-shell"
import { useData } from "@/lib/data-context"
import { EmptyState } from "@/components/ui/empty-state"
import { Users, Search, Plus, MessageSquare } from "lucide-react"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { NewClientWizard } from "@/components/clients/new-client-wizard"
import { ClientDetailView } from "@/components/clients/client-detail-view"
import { cn } from "@/lib/utils"

export default function ClientsPage() {
  const { clients, getUnreadMessageCount, currentUser } = useData()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null)
  const [isWizardOpen, setIsWizardOpen] = useState(false)

  if (clients.length === 0) {
    return (
      <AppShell showAssistant={false}>
        <div className="flex-1 flex items-center justify-center p-4">
          <EmptyState
            icon={Users}
            title="No Clients"
            description="Generate synthetic client data in Settings or add your first client."
            actionLabel="Go to Settings"
            onAction={() => router.push("/settings")}
          />
        </div>
      </AppShell>
    )
  }

  const filteredClients = clients.filter((client) => client.name.toLowerCase().includes(searchQuery.toLowerCase()))

  const selectedClient = selectedClientId ? clients.find((c) => c.id === selectedClientId) : null

  return (
    <AppShell showAssistant={false}>
      <div className="flex h-full gap-3 sm:gap-4">
        {/* Left Column: Client List (30%) - Hidden on mobile when client selected */}
        <div className={cn("w-full md:w-[30%] flex flex-col gap-3 sm:gap-4", selectedClientId && "hidden md:flex")}>
          {/* Search Bar */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search caseload..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-9 text-sm"
              />
            </div>
            <Button onClick={() => setIsWizardOpen(true)} className="gap-1.5 h-9 px-3">
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline text-sm">New</span>
            </Button>
          </div>

          {/* Client List */}
          <div className="flex-1 overflow-auto space-y-2">
            {filteredClients.map((client) => {
              const unreadCount = currentUser ? getUnreadMessageCount(client.id, currentUser.id) : 0
              const isSelected = selectedClientId === client.id

              return (
                <div
                  key={client.id}
                  onClick={() => setSelectedClientId(client.id)}
                  className={cn(
                    "p-3 rounded-lg border cursor-pointer transition-all",
                    isSelected
                      ? "border-teal-500 bg-teal-500/10"
                      : "border-border hover:border-teal-500/50 hover:bg-accent",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-semibold text-sm text-foreground truncate">{client.name}</h3>
                        {unreadCount > 0 && (
                          <Badge variant="destructive" className="h-4 px-1 text-[10px] gap-0.5">
                            <MessageSquare className="h-2.5 w-2.5" />
                            {unreadCount}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {client.dateOfBirth} • {client.insuranceProvider}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn(
                        "shrink-0 font-semibold text-[10px] px-1.5 py-0.5",
                        client.archetype === "mastery" && "border-green-500 bg-green-500/10 text-green-700",
                        client.archetype === "stalled" && "border-red-500 bg-red-500/20 text-red-700",
                        client.archetype === "variance" && "border-amber-500 bg-amber-500/20 text-amber-700",
                      )}
                    >
                      {client.archetype || "Active"}
                    </Badge>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right Column: Detail View (70%) */}
        <div className="flex-1 hidden md:block">
          {selectedClient ? (
            <ClientDetailView client={selectedClient} onBack={() => setSelectedClientId(null)} />
          ) : (
            <div className="h-full flex items-center justify-center border border-dashed rounded-lg">
              <div className="text-center p-4">
                <Users className="h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground mx-auto mb-2 sm:mb-3" />
                <h3 className="text-base sm:text-lg font-semibold mb-1">Select a client</h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Choose a client from the list to view details
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Mobile: Full-screen detail view */}
        {selectedClientId && (
          <div className="md:hidden w-full">
            <ClientDetailView client={selectedClient!} onBack={() => setSelectedClientId(null)} isMobile />
          </div>
        )}
      </div>

      {/* New Client Wizard Modal */}
      <NewClientWizard open={isWizardOpen} onClose={() => setIsWizardOpen(false)} />
    </AppShell>
  )
}
