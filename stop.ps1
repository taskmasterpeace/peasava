# ABA Vantage - Stop Services (Windows)

$ErrorActionPreference = "Stop"

Write-Host "Stopping ABA Vantage services..." -ForegroundColor Cyan

Set-Location (Join-Path $PSScriptRoot "docker")

try {
    docker compose down
    Write-Host ""
    Write-Host "Services stopped successfully!" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "Failed to stop services: $_" -ForegroundColor Red
    exit 1
}

Set-Location $PSScriptRoot
