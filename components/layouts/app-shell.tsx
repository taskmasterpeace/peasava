"use client"

import { Sidebar } from "@/components/dashboard/sidebar"
import { AssistantRail } from "@/components/dashboard/assistant-rail"
import { MobileNav } from "@/components/layouts/mobile-nav"
import { USE_MOCK_DATA } from "@/lib/config"
import { AlertTriangle } from "lucide-react"
import type { ReactNode } from "react"

interface AppShellProps {
  children: ReactNode
  showAssistant?: boolean
}

export function AppShell({ children, showAssistant = true }: AppShellProps) {
  return (
    <div className="flex flex-col h-screen bg-background">
      {USE_MOCK_DATA && (
        <div className="bg-amber-500 text-amber-950 px-3 sm:px-4 py-2 flex items-center justify-center gap-2 text-xs sm:text-sm font-medium flex-shrink-0">
          <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
          <span className="hidden sm:inline">SIMULATION MODE: Viewing Synthetic Client Data</span>
          <span className="sm:hidden">SIMULATION MODE</span>
          <span className="text-amber-800 text-xs ml-2 hidden lg:inline">
            (Set USE_MOCK_DATA = false in lib/config.ts to disable)
          </span>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        <div className="hidden md:block h-full">
          <Sidebar />
        </div>

        {/* Center Stage */}
        <main className="flex-1 flex flex-col overflow-auto p-3 sm:p-4 md:p-6 gap-3 sm:gap-4 md:gap-6 pb-20 md:pb-6">
          {children}
        </main>

        {/* Right Rail - hidden on mobile */}
        {showAssistant && (
          <div className="hidden lg:block">
            <AssistantRail />
          </div>
        )}
      </div>

      <MobileNav />
    </div>
  )
}
