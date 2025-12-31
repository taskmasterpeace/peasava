# ABA Vantage - Start Services (Windows)

$ErrorActionPreference = "Stop"

Write-Host "Starting ABA Vantage services..." -ForegroundColor Cyan

Set-Location (Join-Path $PSScriptRoot "docker")

try {
    docker compose up -d
    Write-Host ""
    Write-Host "Services started successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "  Application:     http://localhost:3001" -ForegroundColor Cyan
    Write-Host "  Admin Dashboard: http://localhost:3000" -ForegroundColor Cyan
    Write-Host "  API Gateway:     http://localhost:8000" -ForegroundColor Cyan
    Write-Host ""
} catch {
    Write-Host "Failed to start services: $_" -ForegroundColor Red
    exit 1
}

Set-Location $PSScriptRoot
