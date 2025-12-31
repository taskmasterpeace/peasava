"use client"

import { cn } from "@/lib/utils"
import { LayoutDashboard, Users, FileBarChart, UserCog, Settings, Calendar, Clipboard } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: Users, label: "Clients", href: "/clients" },
  { icon: Clipboard, label: "Session", href: "/session" },
  { icon: Calendar, label: "Schedule", href: "/schedule" },
  { icon: FileBarChart, label: "Reports", href: "/reports" },
  { icon: UserCog, label: "Staff", href: "/staff" },
  { icon: Settings, label: "Settings", href: "/settings" },
]

export function MobileNav() {
  const pathname = usePathname()

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 safe-area-inset-bottom">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-colors",
                isActive ? "text-teal-400" : "text-slate-500",
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
