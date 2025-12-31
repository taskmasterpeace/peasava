#!/bin/bash
# ABA Vantage - Stop Services (Mac/Linux)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "Stopping ABA Vantage services..."

cd "$SCRIPT_DIR/docker"

if docker compose down; then
    echo ""
    echo "Services stopped successfully!"
    echo ""
else
    echo "Failed to stop services"
    exit 1
fi

cd "$SCRIPT_DIR"
