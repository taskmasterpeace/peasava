"use client"

// User Menu Component
// Shows current user info and provides sign out option

import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { User, Settings, LogOut, Shield } from "lucide-react"
import Link from "next/link"

interface UserMenuProps {
  className?: string
}

export function UserMenu({ className }: UserMenuProps) {
  const { user, profile, signOut, isAuthenticated } = useAuth()
  const { currentUser } = useData()

  // Use auth profile if available, fall back to data context currentUser
  const displayUser = profile || currentUser

  if (!isAuthenticated || !displayUser) {
    return (
      <Link href="/login">
        <Button variant="ghost" size="sm" className={className}>
          <User className="h-4 w-4 mr-2" />
          Sign In
        </Button>
      </Link>
    )
  }

  // Get initials for avatar fallback
  const initials = displayUser.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  // Get role badge color
  const getRoleBadgeClass = () => {
    switch (displayUser.role) {
      case "BCBA":
        return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400"
      case "RBT":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
      case "Admin":
        return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={`relative h-9 w-9 rounded-full ${className}`}
        >
          <Avatar className="h-9 w-9">
            <AvatarImage
              src={displayUser.avatar || undefined}
              alt={displayUser.name}
            />
            <AvatarFallback className="bg-primary/10 text-primary text-sm">
              {initials}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{displayUser.name}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {user?.email || displayUser.email}
            </p>
            <div className="pt-1">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getRoleBadgeClass()}`}
              >
                <Shield className="h-3 w-3" />
                {displayUser.role}
              </span>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/settings" className="cursor-pointer">
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="cursor-pointer text-destructive focus:text-destructive"
          onClick={() => signOut()}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/**
 * Compact user display for mobile/small spaces
 */
export function UserAvatar({ className }: { className?: string }) {
  const { profile } = useAuth()
  const { currentUser } = useData()

  const displayUser = profile || currentUser

  if (!displayUser) {
    return (
      <Avatar className={`h-8 w-8 ${className}`}>
        <AvatarFallback>
          <User className="h-4 w-4" />
        </AvatarFallback>
      </Avatar>
    )
  }

  const initials = displayUser.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <Avatar className={`h-8 w-8 ${className}`}>
      <AvatarImage
        src={displayUser.avatar || undefined}
        alt={displayUser.name}
      />
      <AvatarFallback className="bg-primary/10 text-primary text-xs">
        {initials}
      </AvatarFallback>
    </Avatar>
  )
}
