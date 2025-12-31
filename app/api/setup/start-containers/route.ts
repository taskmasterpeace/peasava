import { NextResponse } from "next/server"
import { exec } from "child_process"
import { promisify } from "util"
import { homedir } from "os"
import { join } from "path"

const execAsync = promisify(exec)

export async function POST() {
  const projectDir = join(homedir(), "aba-vantage-backend")

  try {
    // Start Docker containers
    await execAsync("docker compose up -d", {
      cwd: projectDir,
      timeout: 120000 // 2 minute timeout
    })

    // Wait a moment for containers to start
    await new Promise(resolve => setTimeout(resolve, 5000))

    // Check if containers are running
    const { stdout } = await execAsync("docker compose ps --format json", {
      cwd: projectDir
    })

    return NextResponse.json({
      success: true,
      containers: stdout
    })
  } catch (error) {
    console.error("Start containers error:", error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to start containers"
    }, { status: 500 })
  }
}
