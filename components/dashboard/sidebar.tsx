"use client"

import { cn } from "@/lib/utils"
import { LayoutDashboard, Users, FileBarChart, UserCog, Settings, Calendar, Clipboard, HelpCircle } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useData } from "@/lib/data-context"

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: Users, label: "Clients", href: "/clients" },
  { icon: Clipboard, label: "Session", href: "/session" },
  { icon: Calendar, label: "Schedule", href: "/schedule" },
  { icon: FileBarChart, label: "Reports", href: "/reports" },
  { icon: UserCog, label: "Staff", href: "/staff" },
  { icon: Settings, label: "Settings", href: "/settings" },
  { icon: HelpCircle, label: "Help", href: "/help" },
]

export function Sidebar() {
  const pathname = usePathname()
  const { currentUser } = useData()

  return (
    <aside className="w-56 h-full bg-sidebar-dark text-sidebar-dark-foreground flex flex-col">
      {/* Logo - Rebrand to ABA Vantage */}
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg">
          <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-white" strokeWidth="2" stroke="currentColor">
            <path d="M12 3L4 21h4l4-10 4 10h4L12 3z" fill="currentColor" stroke="none" />
            <path d="M12 3v6" strokeLinecap="round" />
            <path d="M9 6l3-3 3 3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-medium text-teal-400 tracking-wider">ABA</span>
          <span className="text-lg font-semibold tracking-tight -mt-1">Vantage</span>
        </div>
      </div>

      {/* Navigation - Use Link components with active state based on pathname */}
      <nav className="flex-1 px-3 py-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
            return (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200",
                    isActive ? "bg-teal-500/20 text-teal-400" : "text-slate-400 hover:text-slate-200 hover:bg-white/5",
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* User Profile - Use currentUser from data context */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 ring-2 ring-teal-500/30">
            <AvatarImage src={currentUser?.avatar || "/placeholder.svg"} />
            <AvatarFallback className="bg-teal-600 text-white">
              {currentUser?.name
                ?.split(" ")
                .map((n) => n[0])
                .join("") || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">{currentUser?.name || "No User"}</p>
            <p className="text-xs text-slate-500">{currentUser?.role || "Not signed in"}</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-2 border-t border-white/10">
        <p className="text-xs text-slate-500 text-center">ABA Vantage v0.1 (Alpha)</p>
      </div>
    </aside>
  )
}
