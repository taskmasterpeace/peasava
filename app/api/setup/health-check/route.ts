import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { url } = body

    if (!url) {
      return NextResponse.json({
        healthy: false,
        error: "No URL provided"
      }, { status: 400 })
    }

    // Try to reach the backend
    // First try the local URL
    try {
      const localResponse = await fetch("http://localhost:8000/rest/v1/", {
        method: "GET",
        headers: {
          "Accept": "application/json"
        },
        signal: AbortSignal.timeout(5000)
      })

      if (localResponse.ok || localResponse.status === 401) {
        // 401 is expected without auth header, but means the server is running
        return NextResponse.json({
          healthy: true,
          local: true,
          status: localResponse.status
        })
      }
    } catch {
      // Local check failed, try the public URL
    }

    // Try the public URL
    try {
      const publicResponse = await fetch(`${url}/rest/v1/`, {
        method: "GET",
        headers: {
          "Accept": "application/json"
        },
        signal: AbortSignal.timeout(10000)
      })

      if (publicResponse.ok || publicResponse.status === 401) {
        return NextResponse.json({
          healthy: true,
          public: true,
          status: publicResponse.status
        })
      }
    } catch {
      // Public check also failed
    }

    return NextResponse.json({
      healthy: false,
      error: "Could not reach backend at local or public URL"
    })
  } catch (error) {
    console.error("Health check error:", error)
    return NextResponse.json({
      healthy: false,
      error: error instanceof Error ? error.message : "Health check failed"
    }, { status: 500 })
  }
}
