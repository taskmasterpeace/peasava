// Next.js Middleware for Authentication
// Handles session refresh and route protection

import { type NextRequest } from "next/server"
import { updateSession } from "@/lib/supabase/middleware"
import { USE_MOCK_DATA } from "@/lib/config"

export async function middleware(request: NextRequest) {
  // Skip auth middleware in mock data mode
  if (USE_MOCK_DATA) {
    return
  }

  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     * Feel free to modify this pattern to include more paths.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
