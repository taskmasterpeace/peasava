import { NextResponse } from "next/server"
import { exec } from "child_process"
import { promisify } from "util"
import { mkdir, access, rm } from "fs/promises"
import { homedir } from "os"
import { join } from "path"

const execAsync = promisify(exec)

export async function POST() {
  const projectDir = join(homedir(), "aba-vantage-backend")

  try {
    // Create project directory
    try {
      await access(projectDir)
      // Directory exists, clean it first
      await rm(projectDir, { recursive: true, force: true })
    } catch {
      // Directory doesn't exist, that's fine
    }
    await mkdir(projectDir, { recursive: true })

    // Clone Supabase docker setup using sparse checkout
    const commands = [
      `cd "${projectDir}"`,
      `git clone --filter=blob:none --no-checkout https://github.com/supabase/supabase temp-supabase`,
      `cd temp-supabase`,
      `git sparse-checkout set --cone docker`,
      `git checkout`,
    ].join(" && ")

    await execAsync(commands, { cwd: projectDir, timeout: 120000 })

    // Copy docker files to project root
    const isWindows = process.platform === "win32"
    const copyCmd = isWindows
      ? `xcopy /E /I /Y "${join(projectDir, "temp-supabase", "docker", "*")}" "${projectDir}"`
      : `cp -r "${join(projectDir, "temp-supabase", "docker")}"/* "${projectDir}/"`

    await execAsync(copyCmd)

    // Remove temp directory
    await rm(join(projectDir, "temp-supabase"), { recursive: true, force: true })

    return NextResponse.json({
      success: true,
      path: projectDir
    })
  } catch (error) {
    console.error("Download error:", error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to download Supabase files"
    }, { status: 500 })
  }
}
