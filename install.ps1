# ABA Vantage Installation Script for Windows
# Run this script in PowerShell with Administrator privileges

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ABA Vantage Installation Script" -ForegroundColor Cyan
Write-Host "  Windows PowerShell" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Function to generate random string
function New-RandomString {
    param([int]$Length = 32)
    $chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    $result = -join ((1..$Length) | ForEach-Object { $chars[(Get-Random -Maximum $chars.Length)] })
    return $result
}

# Function to generate JWT
function New-JwtSecret {
    $bytes = New-Object byte[] 64
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($bytes)
    return [Convert]::ToBase64String($bytes)
}

# Check if Docker is installed
Write-Host "[1/10] Checking Docker installation..." -ForegroundColor Yellow
try {
    $dockerVersion = docker --version
    Write-Host "  Docker found: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "  ERROR: Docker is not installed or not in PATH" -ForegroundColor Red
    Write-Host "  Please install Docker Desktop from https://docker.com/products/docker-desktop" -ForegroundColor Yellow
    exit 1
}

# Check if Docker is running
Write-Host "[2/10] Checking if Docker is running..." -ForegroundColor Yellow
try {
    docker info | Out-Null
    Write-Host "  Docker is running" -ForegroundColor Green
} catch {
    Write-Host "  ERROR: Docker is not running" -ForegroundColor Red
    Write-Host "  Please start Docker Desktop and try again" -ForegroundColor Yellow
    exit 1
}

# Check for Git
Write-Host "[3/10] Checking Git installation..." -ForegroundColor Yellow
try {
    $gitVersion = git --version
    Write-Host "  Git found: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "  WARNING: Git is not installed (optional)" -ForegroundColor Yellow
}

# Prompt for Cloudflare Tunnel Token
Write-Host ""
Write-Host "[4/10] Cloudflare Tunnel Configuration" -ForegroundColor Yellow
Write-Host "  To enable mobile access, you need a Cloudflare Tunnel token." -ForegroundColor White
Write-Host "  Get one from: https://one.dash.cloudflare.com -> Networks -> Tunnels" -ForegroundColor White
Write-Host ""
$tunnelToken = Read-Host "  Enter your Cloudflare Tunnel Token (or press Enter to skip)"

if ([string]::IsNullOrWhiteSpace($tunnelToken)) {
    Write-Host "  Skipping Cloudflare Tunnel (mobile access will not be available)" -ForegroundColor Yellow
    $tunnelToken = "SKIP_TUNNEL"
}

# Generate secure credentials
Write-Host ""
Write-Host "[5/10] Generating secure credentials..." -ForegroundColor Yellow

$postgresPassword = New-RandomString -Length 32
$jwtSecret = New-JwtSecret
$secretKeyBase = New-RandomString -Length 64

# Generate Supabase keys (simplified for self-hosting)
$anonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." + [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('{"role":"anon","iss":"supabase","iat":' + [int][double]::Parse((Get-Date -UFormat %s)) + ',"exp":' + ([int][double]::Parse((Get-Date -UFormat %s)) + 31536000) + '}'))
$serviceRoleKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." + [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('{"role":"service_role","iss":"supabase","iat":' + [int][double]::Parse((Get-Date -UFormat %s)) + ',"exp":' + ([int][double]::Parse((Get-Date -UFormat %s)) + 31536000) + '}'))

Write-Host "  Credentials generated successfully" -ForegroundColor Green

# Create .env file
Write-Host ""
Write-Host "[6/10] Creating environment configuration..." -ForegroundColor Yellow

$envContent = @"
# ABA Vantage Environment Configuration
# Generated on $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
# DO NOT COMMIT THIS FILE TO VERSION CONTROL

# Database
POSTGRES_PASSWORD=$postgresPassword
POSTGRES_DB=postgres
POSTGRES_PORT=5432

# JWT
JWT_SECRET=$jwtSecret
JWT_EXP=3600

# Supabase Keys
ANON_KEY=$anonKey
SERVICE_ROLE_KEY=$serviceRoleKey

# Realtime
SECRET_KEY_BASE=$secretKeyBase

# Cloudflare Tunnel
CLOUDFLARE_TUNNEL_TOKEN=$tunnelToken

# URLs (update after configuring Cloudflare tunnel)
API_EXTERNAL_URL=http://localhost:8000
SITE_URL=http://localhost:3001

# Ports
KONG_HTTP_PORT=8000
KONG_HTTPS_PORT=8443
STUDIO_PORT=3000
APP_PORT=3001

# Auth Settings
DISABLE_SIGNUP=false
ENABLE_EMAIL_AUTOCONFIRM=true
ENABLE_EMAIL_SIGNUP=true
"@

$envPath = Join-Path $PSScriptRoot "docker\.env"
$envContent | Out-File -FilePath $envPath -Encoding UTF8
Write-Host "  Environment file created at: $envPath" -ForegroundColor Green

# Save credentials to file
$credentialsContent = @"
========================================
ABA Vantage Credentials
Generated: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
========================================

IMPORTANT: Keep this file secure!

Database Password: $postgresPassword

Supabase Studio (Admin Dashboard):
  URL: http://localhost:3000
  Login with the database credentials above

Application:
  URL: http://localhost:3001

API Gateway:
  URL: http://localhost:8000

Supabase Keys:
  Anon Key: $anonKey
  Service Role Key: $serviceRoleKey

JWT Secret: $jwtSecret

========================================
"@

$credentialsPath = Join-Path $PSScriptRoot "CREDENTIALS.txt"
$credentialsContent | Out-File -FilePath $credentialsPath -Encoding UTF8
Write-Host "  Credentials saved to: $credentialsPath" -ForegroundColor Green

# Pull Docker images
Write-Host ""
Write-Host "[7/10] Pulling Docker images (this may take a while)..." -ForegroundColor Yellow
Set-Location (Join-Path $PSScriptRoot "docker")

try {
    docker compose pull
    Write-Host "  Docker images pulled successfully" -ForegroundColor Green
} catch {
    Write-Host "  WARNING: Some images may not have pulled correctly" -ForegroundColor Yellow
}

# Build the Next.js app image
Write-Host ""
Write-Host "[8/10] Building Next.js application..." -ForegroundColor Yellow
try {
    docker compose build app
    Write-Host "  Application built successfully" -ForegroundColor Green
} catch {
    Write-Host "  WARNING: App build may have issues, will try to continue" -ForegroundColor Yellow
}

# Start the services
Write-Host ""
Write-Host "[9/10] Starting services..." -ForegroundColor Yellow
try {
    docker compose up -d
    Write-Host "  Services started successfully" -ForegroundColor Green
} catch {
    Write-Host "  ERROR: Failed to start services" -ForegroundColor Red
    exit 1
}

# Wait for database to be ready
Write-Host ""
Write-Host "[10/10] Waiting for database to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

$maxAttempts = 30
$attempt = 0
while ($attempt -lt $maxAttempts) {
    try {
        $result = docker exec aba-vantage-db pg_isready -U postgres 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  Database is ready" -ForegroundColor Green
            break
        }
    } catch {}
    $attempt++
    Write-Host "  Waiting for database... ($attempt/$maxAttempts)" -ForegroundColor Yellow
    Start-Sleep -Seconds 2
}

if ($attempt -eq $maxAttempts) {
    Write-Host "  WARNING: Database may not be fully ready" -ForegroundColor Yellow
}

# Print success message
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Installation Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Access your ABA Vantage installation:" -ForegroundColor White
Write-Host ""
Write-Host "  Application:     http://localhost:3001" -ForegroundColor Cyan
Write-Host "  Admin Dashboard: http://localhost:3000" -ForegroundColor Cyan
Write-Host "  API Gateway:     http://localhost:8000" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Credentials saved to: CREDENTIALS.txt" -ForegroundColor Yellow
Write-Host ""

if ($tunnelToken -ne "SKIP_TUNNEL") {
    Write-Host "  Next Steps for Mobile Access:" -ForegroundColor White
    Write-Host "  1. Go to Cloudflare Dashboard -> Your tunnel" -ForegroundColor White
    Write-Host "  2. Add Public Hostname for API: localhost:8000" -ForegroundColor White
    Write-Host "  3. Add Public Hostname for App: localhost:3001" -ForegroundColor White
    Write-Host ""
}

Write-Host "  Useful Commands:" -ForegroundColor White
Write-Host "    .\start.ps1  - Start services" -ForegroundColor Gray
Write-Host "    .\stop.ps1   - Stop services" -ForegroundColor Gray
Write-Host "    docker compose logs -f  - View logs" -ForegroundColor Gray
Write-Host ""

Set-Location $PSScriptRoot
