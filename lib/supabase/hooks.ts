// Supabase React Hooks
// Convenient hooks for using Supabase in React components

"use client"

import { useEffect, useState, useCallback } from "react"
import { getSupabaseBrowserClient } from "./client"
import { USE_MOCK_DATA } from "@/lib/config"
import type { User, Session, AuthChangeEvent } from "@supabase/supabase-js"

// Hook to get current user and session
export function useSupabaseAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // In mock mode, return mock data
    if (USE_MOCK_DATA) {
      setLoading(false)
      return
    }

    const supabase = getSupabaseBrowserClient()
    if (!supabase) {
      setLoading(false)
      return
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signIn = useCallback(
    async (email: string, password: string) => {
      const supabase = getSupabaseBrowserClient()
      if (!supabase) return { data: null, error: new Error("Supabase not configured") }
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      return { data, error }
    },
    []
  )

  const signUp = useCallback(
    async (email: string, password: string, metadata?: { name?: string; role?: string }) => {
      const supabase = getSupabaseBrowserClient()
      if (!supabase) return { data: null, error: new Error("Supabase not configured") }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata,
        },
      })
      return { data, error }
    },
    []
  )

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) return { error: new Error("Supabase not configured") }
    const { error } = await supabase.auth.signOut()
    return { error }
  }, [])

  const resetPassword = useCallback(async (email: string) => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) return { data: null, error: new Error("Supabase not configured") }
    const { data, error } = await supabase.auth.resetPasswordForEmail(email)
    return { data, error }
  }, [])

  return {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    resetPassword,
  }
}

// Hook to check if Supabase is properly configured
export function useSupabaseStatus() {
  const [isConfigured, setIsConfigured] = useState(false)
  const [isConnected, setIsConnected] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const checkConnection = async () => {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

      if (!url || !key || USE_MOCK_DATA) {
        setIsConfigured(false)
        setIsConnected(false)
        setChecking(false)
        return
      }

      setIsConfigured(true)

      try {
        const supabase = getSupabaseBrowserClient()
        if (!supabase) {
          setIsConnected(false)
          setChecking(false)
          return
        }
        // Try a simple query to test connection
        const { error } = await supabase.from("staff").select("id").limit(1)
        setIsConnected(!error)
      } catch {
        setIsConnected(false)
      }

      setChecking(false)
    }

    checkConnection()
  }, [])

  return { isConfigured, isConnected, checking }
}

// Generic hook for Supabase queries with real-time subscription
export function useSupabaseQuery<T>(
  tableName: string,
  options?: {
    filter?: { column: string; value: string | number | boolean | null }
    orderBy?: { column: string; ascending?: boolean }
    limit?: number
    realtime?: boolean
  }
) {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    // In mock mode, return empty data
    if (USE_MOCK_DATA) {
      setLoading(false)
      return
    }

    const supabase = getSupabaseBrowserClient()
    if (!supabase) {
      setError(new Error("Supabase not configured"))
      setLoading(false)
      return
    }

    const fetchData = async () => {
      setLoading(true)
      try {
        let query = supabase.from(tableName).select("*")

        if (options?.filter) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          query = query.eq(options.filter.column, options.filter.value as any)
        }

        if (options?.orderBy) {
          query = query.order(options.orderBy.column, {
            ascending: options.orderBy.ascending ?? true,
          })
        }

        if (options?.limit) {
          query = query.limit(options.limit)
        }

        const { data: result, error: queryError } = await query

        if (queryError) throw queryError
        setData(result as T[])
      } catch (err) {
        setError(err as Error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()

    // Set up real-time subscription if enabled
    if (options?.realtime && supabase) {
      const channel = supabase
        .channel(`${tableName}_changes`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: tableName },
          () => {
            fetchData() // Refetch on any change
          }
        )
        .subscribe()

      return () => {
        supabase.removeChannel(channel)
      }
    }
  }, [tableName, options?.filter?.value, options?.realtime])

  return { data, loading, error }
}
