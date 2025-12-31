#!/bin/bash
# ABA Vantage - Start Services (Mac/Linux)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "Starting ABA Vantage services..."

cd "$SCRIPT_DIR/docker"

if docker compose up -d; then
    echo ""
    echo "Services started successfully!"
    echo ""
    echo "  Application:     http://localhost:3001"
    echo "  Admin Dashboard: http://localhost:3000"
    echo "  API Gateway:     http://localhost:8000"
    echo ""
else
    echo "Failed to start services"
    exit 1
fi

cd "$SCRIPT_DIR"
