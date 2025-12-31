"use client"

// Authentication Context
// Provides authentication state and methods throughout the app

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from "react"
import { useRouter } from "next/navigation"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { USE_MOCK_DATA } from "@/lib/config"
import type { User, Session, AuthError } from "@supabase/supabase-js"

// Staff role type
export type StaffRole = "BCBA" | "RBT" | "Admin"

// User profile type (from staff table)
export interface UserProfile {
  id: string
  authId: string
  name: string
  email: string
  role: StaffRole
  avatar: string | null
}

// Auth context type
interface AuthContextType {
  // User state
  user: User | null
  session: Session | null
  profile: UserProfile | null
  // Loading states
  isLoading: boolean
  isAuthenticated: boolean
  // Auth methods
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signUp: (
    email: string,
    password: string,
    metadata?: { name?: string; role?: StaffRole }
  ) => Promise<{ error: AuthError | null }>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>
  updatePassword: (newPassword: string) => Promise<{ error: AuthError | null }>
  // Profile methods
  refreshProfile: () => Promise<void>
}

// Create context
const AuthContext = createContext<AuthContextType | null>(null)

// Mock user for demo mode
const MOCK_USER: User = {
  id: "mock-user-id",
  email: "demo@abavantage.com",
  app_metadata: {},
  user_metadata: { name: "Demo User", role: "BCBA" },
  aud: "authenticated",
  created_at: new Date().toISOString(),
}

const MOCK_PROFILE: UserProfile = {
  id: "staff-1",
  authId: "mock-user-id",
  name: "Demo User",
  email: "demo@abavantage.com",
  role: "BCBA",
  avatar: null,
}

// Provider props
interface AuthProviderProps {
  children: ReactNode
}

/**
 * Authentication Provider
 * Wraps the app to provide authentication state and methods
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Only create Supabase client when not in mock mode
  const supabase = useMemo(() => (USE_MOCK_DATA ? null : getSupabaseBrowserClient()), [])

  // Fetch user profile from staff table
  const fetchProfile = useCallback(
    async (userId: string): Promise<UserProfile | null> => {
      if (USE_MOCK_DATA) {
        return MOCK_PROFILE
      }

      try {
        if (!supabase) return null
        const { data, error } = await supabase
          .from("staff")
          .select("*")
          .eq("auth_id", userId)
          .single()

        if (error || !data) {
          console.error("Failed to fetch profile:", error)
          return null
        }

        // Cast data to expected shape (Supabase SSR typing limitation)
        const staffData = data as {
          id: string
          auth_id: string
          name: string
          email: string
          role: string
          avatar: string | null
        }

        return {
          id: staffData.id,
          authId: staffData.auth_id,
          name: staffData.name,
          email: staffData.email,
          role: staffData.role as StaffRole,
          avatar: staffData.avatar,
        }
      } catch (err) {
        console.error("Error fetching profile:", err)
        return null
      }
    },
    [supabase]
  )

  // Initialize auth state
  useEffect(() => {
    if (USE_MOCK_DATA) {
      // In mock mode, simulate authenticated user
      setUser(MOCK_USER)
      setProfile(MOCK_PROFILE)
      setIsLoading(false)
      return
    }

    // Get initial session
    const initAuth = async () => {
      try {
        if (!supabase) {
          setIsLoading(false)
          return
        }
        const {
          data: { session: initialSession },
        } = await supabase.auth.getSession()

        setSession(initialSession)
        setUser(initialSession?.user ?? null)

        if (initialSession?.user) {
          const userProfile = await fetchProfile(initialSession.user.id)
          setProfile(userProfile)
        }
      } catch (err) {
        console.error("Error initializing auth:", err)
      } finally {
        setIsLoading(false)
      }
    }

    initAuth()

    // Listen for auth changes (only if supabase client exists)
    if (!supabase) return

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      setSession(newSession)
      setUser(newSession?.user ?? null)

      if (newSession?.user) {
        const userProfile = await fetchProfile(newSession.user.id)
        setProfile(userProfile)
      } else {
        setProfile(null)
      }

      // Handle sign out
      if (event === "SIGNED_OUT") {
        router.push("/login")
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [supabase, fetchProfile, router])

  // Sign in with email/password
  const signIn = useCallback(
    async (email: string, password: string) => {
      if (USE_MOCK_DATA) {
        setUser(MOCK_USER)
        setProfile(MOCK_PROFILE)
        return { error: null }
      }

      if (!supabase) return { error: null }

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      return { error }
    },
    [supabase]
  )

  // Sign up with email/password
  const signUp = useCallback(
    async (
      email: string,
      password: string,
      metadata?: { name?: string; role?: StaffRole }
    ) => {
      if (USE_MOCK_DATA || !supabase) {
        return { error: null }
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata,
        },
      })

      // If signup successful and we have user data, create staff record
      if (!error && data.user && metadata) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (supabase.from("staff") as any).insert({
          auth_id: data.user.id,
          name: metadata.name || email.split("@")[0],
          email: email,
          role: metadata.role || "RBT",
        })
      }

      return { error }
    },
    [supabase]
  )

  // Sign out
  const signOut = useCallback(async () => {
    if (USE_MOCK_DATA || !supabase) {
      // In mock mode, just redirect to login
      router.push("/login")
      return
    }

    await supabase.auth.signOut()
  }, [supabase, router])

  // Reset password
  const resetPassword = useCallback(
    async (email: string) => {
      if (USE_MOCK_DATA || !supabase) {
        return { error: null }
      }

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })

      return { error }
    },
    [supabase]
  )

  // Update password
  const updatePassword = useCallback(
    async (newPassword: string) => {
      if (USE_MOCK_DATA || !supabase) {
        return { error: null }
      }

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      })

      return { error }
    },
    [supabase]
  )

  // Refresh profile
  const refreshProfile = useCallback(async () => {
    if (user) {
      const userProfile = await fetchProfile(user.id)
      setProfile(userProfile)
    }
  }, [user, fetchProfile])

  // Context value
  const value = useMemo(
    () => ({
      user,
      session,
      profile,
      isLoading,
      isAuthenticated: !!user,
      signIn,
      signUp,
      signOut,
      resetPassword,
      updatePassword,
      refreshProfile,
    }),
    [
      user,
      session,
      profile,
      isLoading,
      signIn,
      signUp,
      signOut,
      resetPassword,
      updatePassword,
      refreshProfile,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/**
 * Hook to access auth context
 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

/**
 * Hook to require authentication
 * Redirects to login if not authenticated
 */
export function useRequireAuth(redirectTo = "/login") {
  const { isAuthenticated, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push(redirectTo)
    }
  }, [isAuthenticated, isLoading, router, redirectTo])

  return { isAuthenticated, isLoading }
}

/**
 * Hook to check if user has a specific role
 */
export function useHasRole(requiredRole: StaffRole | StaffRole[]) {
  const { profile } = useAuth()

  if (!profile) return false

  const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole]
  return roles.includes(profile.role)
}
