# ABA Vantage Backend Installation Script (Windows)
# Run this ONCE to set up everything

param(
    [Parameter(Mandatory=$true)]
    [string]$CloudflareTunnelToken
)

$ErrorActionPreference = "Stop"
$PROJECT_DIR = "$HOME\aba-vantage-backend"

function Write-Step {
    param([string]$Message)
    Write-Host ""
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
    Write-Host "  $Message" -ForegroundColor Cyan
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
}

function Write-Success {
    param([string]$Message)
    Write-Host "  ✓ $Message" -ForegroundColor Green
}

function Write-Info {
    param([string]$Message)
    Write-Host "  → $Message" -ForegroundColor Yellow
}

function Write-Error-Custom {
    param([string]$Message)
    Write-Host "  ✗ $Message" -ForegroundColor Red
}

# Header
Write-Host ""
Write-Host "  ╔═══════════════════════════════════════════════════════╗" -ForegroundColor Teal
Write-Host "  ║                                                       ║" -ForegroundColor Teal
Write-Host "  ║           ABA Vantage Backend Installer               ║" -ForegroundColor Teal
Write-Host "  ║                                                       ║" -ForegroundColor Teal
Write-Host "  ╚═══════════════════════════════════════════════════════╝" -ForegroundColor Teal
Write-Host ""

# Check Docker
Write-Step "Checking Docker..."
try {
    $dockerVersion = docker --version 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "Docker not found"
    }
    Write-Success "Docker found: $dockerVersion"

    docker info 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) {
        throw "Docker daemon not running"
    }
    Write-Success "Docker daemon is running"
} catch {
    Write-Error-Custom "Docker is not installed or not running"
    Write-Host ""
    Write-Host "  Please install Docker Desktop from:" -ForegroundColor Yellow
    Write-Host "  https://docker.com/products/docker-desktop" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}

# Check Git
Write-Step "Checking Git..."
try {
    $gitVersion = git --version 2>&1
    Write-Success "Git found: $gitVersion"
} catch {
    Write-Error-Custom "Git is not installed"
    Write-Host ""
    Write-Host "  Please install Git from:" -ForegroundColor Yellow
    Write-Host "  https://git-scm.com/downloads" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}

# Create project directory
Write-Step "Creating project directory..."
if (Test-Path $PROJECT_DIR) {
    Write-Info "Removing existing directory..."
    Remove-Item -Recurse -Force $PROJECT_DIR
}
New-Item -ItemType Directory -Force -Path $PROJECT_DIR | Out-Null
Write-Success "Created $PROJECT_DIR"

# Clone Supabase Docker setup
Write-Step "Downloading Supabase Docker configuration..."
Set-Location $PROJECT_DIR

try {
    git clone --filter=blob:none --no-checkout https://github.com/supabase/supabase temp-supabase 2>&1 | Out-Null
    Set-Location temp-supabase
    git sparse-checkout set --cone docker 2>&1 | Out-Null
    git checkout 2>&1 | Out-Null

    Write-Success "Downloaded Supabase configuration"

    # Copy files
    Copy-Item -Recurse docker\* $PROJECT_DIR
    Set-Location $PROJECT_DIR
    Remove-Item -Recurse -Force temp-supabase

    Write-Success "Configured project files"
} catch {
    Write-Error-Custom "Failed to download Supabase: $_"
    exit 1
}

# Generate secrets
Write-Step "Generating secure credentials..."

function Get-RandomString {
    param([int]$Length)
    $chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
    -join ((1..$Length) | ForEach-Object { $chars[(Get-Random -Maximum $chars.Length)] })
}

$JWT_SECRET = Get-RandomString 64
$ANON_KEY = Get-RandomString 40
$SERVICE_KEY = Get-RandomString 40
$POSTGRES_PASSWORD = Get-RandomString 32
$DASHBOARD_PASSWORD = Get-RandomString 16
$SECRET_KEY_BASE = Get-RandomString 64
$VAULT_ENC_KEY = Get-RandomString 32

Write-Success "Generated all credentials"

# Configure .env
Write-Step "Configuring environment..."
Copy-Item .env.example .env

$envContent = Get-Content .env -Raw
$envContent = $envContent -replace 'POSTGRES_PASSWORD=.*', "POSTGRES_PASSWORD=$POSTGRES_PASSWORD"
$envContent = $envContent -replace 'JWT_SECRET=.*', "JWT_SECRET=$JWT_SECRET"
$envContent = $envContent -replace 'ANON_KEY=.*', "ANON_KEY=$ANON_KEY"
$envContent = $envContent -replace 'SERVICE_ROLE_KEY=.*', "SERVICE_ROLE_KEY=$SERVICE_KEY"
$envContent = $envContent -replace 'DASHBOARD_PASSWORD=.*', "DASHBOARD_PASSWORD=$DASHBOARD_PASSWORD"
$envContent = $envContent -replace 'SECRET_KEY_BASE=.*', "SECRET_KEY_BASE=$SECRET_KEY_BASE"
$envContent = $envContent -replace 'VAULT_ENC_KEY=.*', "VAULT_ENC_KEY=$VAULT_ENC_KEY"
Set-Content .env $envContent

Write-Success "Configured environment variables"

# Add Cloudflare Tunnel
Write-Step "Adding Cloudflare Tunnel..."
$tunnelConfig = @"

  # Cloudflare Tunnel for secure external access
  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: supabase-tunnel
    restart: unless-stopped
    command: tunnel --no-autoupdate run --token $CloudflareTunnelToken
    network_mode: host
"@

Add-Content docker-compose.yml $tunnelConfig
Write-Success "Added Cloudflare tunnel to docker-compose"

# Pull Docker images
Write-Step "Pulling Docker images (this may take 5-10 minutes)..."
Write-Info "Please wait..."

try {
    docker compose pull 2>&1 | ForEach-Object {
        if ($_ -match "Pulling|Downloaded|Downloading") {
            Write-Host "    $_" -ForegroundColor DarkGray
        }
    }
    Write-Success "All images pulled successfully"
} catch {
    Write-Error-Custom "Failed to pull images: $_"
    exit 1
}

# Start containers
Write-Step "Starting Supabase containers..."
try {
    docker compose up -d 2>&1 | Out-Null
    Start-Sleep -Seconds 10
    Write-Success "Containers started"
} catch {
    Write-Error-Custom "Failed to start containers: $_"
    exit 1
}

# Save credentials
Write-Step "Saving credentials..."
$credentialsContent = @"
ABA Vantage Backend Credentials
================================
Generated: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

Supabase Studio: http://localhost:3000
Dashboard Password: $DASHBOARD_PASSWORD

API URL: http://localhost:8000
Anon Key: $ANON_KEY
Service Key: $SERVICE_KEY (KEEP SECRET!)

Postgres Password: $POSTGRES_PASSWORD
JWT Secret: $JWT_SECRET

IMPORTANT: Keep this file secure!
"@

Set-Content "$PROJECT_DIR\CREDENTIALS.txt" $credentialsContent
Write-Success "Credentials saved to CREDENTIALS.txt"

# Done!
Write-Host ""
Write-Host "  ╔═══════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "  ║                                                       ║" -ForegroundColor Green
Write-Host "  ║          ✓ Installation Complete!                     ║" -ForegroundColor Green
Write-Host "  ║                                                       ║" -ForegroundColor Green
Write-Host "  ╚═══════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""
Write-Host "  Next steps:" -ForegroundColor Yellow
Write-Host ""
Write-Host "  1. Go to Cloudflare Dashboard → Networks → Tunnels" -ForegroundColor White
Write-Host "  2. Click your tunnel → Public Hostname tab" -ForegroundColor White
Write-Host "  3. Add hostname:" -ForegroundColor White
Write-Host "     • Subdomain: api" -ForegroundColor Cyan
Write-Host "     • Type: HTTP" -ForegroundColor Cyan
Write-Host "     • URL: localhost:8000" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Your URLs:" -ForegroundColor Yellow
Write-Host "  • Local Dashboard:  http://localhost:3001" -ForegroundColor Cyan
Write-Host "  • Supabase Studio:  http://localhost:3000" -ForegroundColor Cyan
Write-Host "  • API (local):      http://localhost:8000" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Credentials: $PROJECT_DIR\CREDENTIALS.txt" -ForegroundColor DarkGray
Write-Host ""
