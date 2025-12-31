import { NextResponse } from "next/server"
import { exec } from "child_process"
import { promisify } from "util"
import { readFile, writeFile } from "fs/promises"
import { homedir } from "os"
import { join } from "path"

const execAsync = promisify(exec)

export async function POST(request: Request) {
  const projectDir = join(homedir(), "aba-vantage-backend")
  const dockerComposePath = join(projectDir, "docker-compose.yml")

  try {
    const body = await request.json()
    const { tunnelToken } = body

    if (tunnelToken) {
      // Add Cloudflare tunnel to docker-compose
      let dockerCompose = await readFile(dockerComposePath, "utf-8")

      // Check if cloudflared service already exists
      if (!dockerCompose.includes("cloudflared:")) {
        const tunnelService = `
  # Cloudflare Tunnel for secure external access
  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: supabase-tunnel
    restart: unless-stopped
    command: tunnel --no-autoupdate run --token ${tunnelToken}
    network_mode: host
`
        // Append to docker-compose
        dockerCompose += tunnelService
        await writeFile(dockerComposePath, dockerCompose)
      }
    }

    // Pull Docker images
    await execAsync("docker compose pull", {
      cwd: projectDir,
      timeout: 600000 // 10 minute timeout for pulling
    })

    return NextResponse.json({
      success: true
    })
  } catch (error) {
    console.error("Pull images error:", error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to pull Docker images"
    }, { status: 500 })
  }
}
