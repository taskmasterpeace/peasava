import { NextResponse } from "next/server"
import { readFile, writeFile, copyFile } from "fs/promises"
import { homedir } from "os"
import { join } from "path"
import { randomBytes } from "crypto"

function generateSecret(length: number): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
  const bytes = randomBytes(length)
  let result = ""
  for (let i = 0; i < length; i++) {
    result += chars[bytes[i] % chars.length]
  }
  return result
}

export async function POST() {
  const projectDir = join(homedir(), "aba-vantage-backend")
  const envPath = join(projectDir, ".env")
  const envExamplePath = join(projectDir, ".env.example")
  const credentialsPath = join(projectDir, "CREDENTIALS.txt")

  try {
    // Generate secrets
    const jwtSecret = generateSecret(64)
    const anonKey = generateSecret(40)
    const serviceKey = generateSecret(40)
    const postgresPassword = generateSecret(32)
    const dashboardPassword = generateSecret(16)
    const secretKeyBase = generateSecret(64)
    const vaultEncKey = generateSecret(32)

    // Copy .env.example to .env
    await copyFile(envExamplePath, envPath)

    // Read and update .env
    let envContent = await readFile(envPath, "utf-8")

    // Replace placeholders with generated secrets
    const replacements: [RegExp, string][] = [
      [/POSTGRES_PASSWORD=.*/g, `POSTGRES_PASSWORD=${postgresPassword}`],
      [/JWT_SECRET=.*/g, `JWT_SECRET=${jwtSecret}`],
      [/ANON_KEY=.*/g, `ANON_KEY=${anonKey}`],
      [/SERVICE_ROLE_KEY=.*/g, `SERVICE_ROLE_KEY=${serviceKey}`],
      [/DASHBOARD_PASSWORD=.*/g, `DASHBOARD_PASSWORD=${dashboardPassword}`],
      [/SECRET_KEY_BASE=.*/g, `SECRET_KEY_BASE=${secretKeyBase}`],
      [/VAULT_ENC_KEY=.*/g, `VAULT_ENC_KEY=${vaultEncKey}`],
    ]

    for (const [pattern, replacement] of replacements) {
      envContent = envContent.replace(pattern, replacement)
    }

    await writeFile(envPath, envContent)

    // Save credentials to file
    const credentialsContent = `ABA Vantage Backend Credentials
================================
Generated: ${new Date().toISOString()}

Supabase Studio: http://localhost:3000
Dashboard Password: ${dashboardPassword}

API URL: http://localhost:8000
Anon Key: ${anonKey}
Service Key: ${serviceKey} (KEEP SECRET!)

Postgres Password: ${postgresPassword}
JWT Secret: ${jwtSecret}

IMPORTANT: Keep this file secure!
`

    await writeFile(credentialsPath, credentialsContent)

    return NextResponse.json({
      success: true,
      dashboardPassword,
      anonKey,
      credentialsPath
    })
  } catch (error) {
    console.error("Generate secrets error:", error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to generate secrets"
    }, { status: 500 })
  }
}
