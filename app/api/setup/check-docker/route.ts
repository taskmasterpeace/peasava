import { NextResponse } from "next/server"
import { exec } from "child_process"
import { promisify } from "util"

const execAsync = promisify(exec)

export async function GET() {
  try {
    // Try to get Docker version
    const { stdout } = await execAsync("docker --version")
    const versionMatch = stdout.match(/Docker version ([\d.]+)/)
    const version = versionMatch ? versionMatch[1] : "unknown"

    // Also check if Docker daemon is running
    await execAsync("docker info")

    return NextResponse.json({
      installed: true,
      version,
      running: true
    })
  } catch (error) {
    // Check if Docker is installed but not running
    try {
      await execAsync("docker --version")
      return NextResponse.json({
        installed: true,
        version: "unknown",
        running: false,
        message: "Docker is installed but not running. Please start Docker Desktop."
      })
    } catch {
      return NextResponse.json({
        installed: false,
        running: false,
        message: "Docker is not installed."
      })
    }
  }
}
