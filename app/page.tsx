"use client"

import { AppShell } from "@/components/layouts/app-shell"
import { AlertBanners } from "@/components/dashboard/alert-banners"
import { ProgressGraph } from "@/components/dashboard/progress-graph"
import { TodaySchedule } from "@/components/dashboard/today-schedule"
import { useData } from "@/lib/data-context"
import { EmptyState } from "@/components/ui/empty-state"
import { LayoutDashboard } from "lucide-react"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
  const { clients } = useData()
  const router = useRouter()

  if (clients.length === 0) {
    return (
      <AppShell showAssistant={false}>
        <div className="flex-1 flex items-center justify-center p-4">
          <EmptyState
            icon={LayoutDashboard}
            title="No Data Yet"
            description="Generate synthetic client data to explore the dashboard features. Head to Settings to get started."
            actionLabel="Go to Settings"
            onAction={() => router.push("/settings")}
          />
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <div className="space-y-3 sm:space-y-4">
        <AlertBanners />
        <ProgressGraph />
        <TodaySchedule />
      </div>
    </AppShell>
  )
}
