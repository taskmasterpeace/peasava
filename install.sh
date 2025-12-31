#!/bin/bash
# ABA Vantage Installation Script for Mac/Linux
# Run with: chmod +x install.sh && ./install.sh

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color

echo ""
echo -e "${CYAN}========================================"
echo "  ABA Vantage Installation Script"
echo "  Mac/Linux Bash"
echo -e "========================================${NC}"
echo ""

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Function to generate random string
generate_random_string() {
    local length=${1:-32}
    openssl rand -base64 $length | tr -dc 'a-zA-Z0-9' | head -c $length
}

# Function to generate JWT secret
generate_jwt_secret() {
    openssl rand -base64 64
}

# Check if Docker is installed
echo -e "${YELLOW}[1/10] Checking Docker installation...${NC}"
if command -v docker &> /dev/null; then
    DOCKER_VERSION=$(docker --version)
    echo -e "${GREEN}  Docker found: $DOCKER_VERSION${NC}"
else
    echo -e "${RED}  ERROR: Docker is not installed${NC}"
    echo -e "${YELLOW}  Please install Docker Desktop from https://docker.com/products/docker-desktop${NC}"
    exit 1
fi

# Check if Docker is running
echo -e "${YELLOW}[2/10] Checking if Docker is running...${NC}"
if docker info &> /dev/null; then
    echo -e "${GREEN}  Docker is running${NC}"
else
    echo -e "${RED}  ERROR: Docker is not running${NC}"
    echo -e "${YELLOW}  Please start Docker Desktop and try again${NC}"
    exit 1
fi

# Check for Docker Compose
echo -e "${YELLOW}[3/10] Checking Docker Compose...${NC}"
if docker compose version &> /dev/null; then
    COMPOSE_VERSION=$(docker compose version --short)
    echo -e "${GREEN}  Docker Compose found: $COMPOSE_VERSION${NC}"
elif command -v docker-compose &> /dev/null; then
    echo -e "${YELLOW}  Using docker-compose (legacy)${NC}"
    alias docker compose='docker-compose'
else
    echo -e "${RED}  ERROR: Docker Compose is not installed${NC}"
    exit 1
fi

# Prompt for Cloudflare Tunnel Token
echo ""
echo -e "${YELLOW}[4/10] Cloudflare Tunnel Configuration${NC}"
echo -e "${WHITE}  To enable mobile access, you need a Cloudflare Tunnel token.${NC}"
echo -e "${WHITE}  Get one from: https://one.dash.cloudflare.com -> Networks -> Tunnels${NC}"
echo ""
read -p "  Enter your Cloudflare Tunnel Token (or press Enter to skip): " TUNNEL_TOKEN

if [ -z "$TUNNEL_TOKEN" ]; then
    echo -e "${YELLOW}  Skipping Cloudflare Tunnel (mobile access will not be available)${NC}"
    TUNNEL_TOKEN="SKIP_TUNNEL"
fi

# Generate secure credentials
echo ""
echo -e "${YELLOW}[5/10] Generating secure credentials...${NC}"

POSTGRES_PASSWORD=$(generate_random_string 32)
JWT_SECRET=$(generate_jwt_secret)
SECRET_KEY_BASE=$(generate_random_string 64)

# Generate simplified Supabase keys
TIMESTAMP=$(date +%s)
EXPIRY=$((TIMESTAMP + 31536000))
ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.$(echo -n '{"role":"anon","iss":"supabase","iat":'$TIMESTAMP',"exp":'$EXPIRY'}' | base64 | tr -d '\n')"
SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.$(echo -n '{"role":"service_role","iss":"supabase","iat":'$TIMESTAMP',"exp":'$EXPIRY'}' | base64 | tr -d '\n')"

echo -e "${GREEN}  Credentials generated successfully${NC}"

# Create .env file
echo ""
echo -e "${YELLOW}[6/10] Creating environment configuration...${NC}"

ENV_PATH="$SCRIPT_DIR/docker/.env"
cat > "$ENV_PATH" << EOF
# ABA Vantage Environment Configuration
# Generated on $(date '+%Y-%m-%d %H:%M:%S')
# DO NOT COMMIT THIS FILE TO VERSION CONTROL

# Database
POSTGRES_PASSWORD=$POSTGRES_PASSWORD
POSTGRES_DB=postgres
POSTGRES_PORT=5432

# JWT
JWT_SECRET=$JWT_SECRET
JWT_EXP=3600

# Supabase Keys
ANON_KEY=$ANON_KEY
SERVICE_ROLE_KEY=$SERVICE_ROLE_KEY

# Realtime
SECRET_KEY_BASE=$SECRET_KEY_BASE

# Cloudflare Tunnel
CLOUDFLARE_TUNNEL_TOKEN=$TUNNEL_TOKEN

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
EOF

echo -e "${GREEN}  Environment file created at: $ENV_PATH${NC}"

# Save credentials to file
CREDENTIALS_PATH="$SCRIPT_DIR/CREDENTIALS.txt"
cat > "$CREDENTIALS_PATH" << EOF
========================================
ABA Vantage Credentials
Generated: $(date '+%Y-%m-%d %H:%M:%S')
========================================

IMPORTANT: Keep this file secure!

Database Password: $POSTGRES_PASSWORD

Supabase Studio (Admin Dashboard):
  URL: http://localhost:3000
  Login with the database credentials above

Application:
  URL: http://localhost:3001

API Gateway:
  URL: http://localhost:8000

Supabase Keys:
  Anon Key: $ANON_KEY
  Service Role Key: $SERVICE_ROLE_KEY

JWT Secret: $JWT_SECRET

========================================
EOF

chmod 600 "$CREDENTIALS_PATH"
echo -e "${GREEN}  Credentials saved to: $CREDENTIALS_PATH${NC}"

# Pull Docker images
echo ""
echo -e "${YELLOW}[7/10] Pulling Docker images (this may take a while)...${NC}"
cd "$SCRIPT_DIR/docker"

if docker compose pull; then
    echo -e "${GREEN}  Docker images pulled successfully${NC}"
else
    echo -e "${YELLOW}  WARNING: Some images may not have pulled correctly${NC}"
fi

# Build the Next.js app image
echo ""
echo -e "${YELLOW}[8/10] Building Next.js application...${NC}"
if docker compose build app; then
    echo -e "${GREEN}  Application built successfully${NC}"
else
    echo -e "${YELLOW}  WARNING: App build may have issues, will try to continue${NC}"
fi

# Start the services
echo ""
echo -e "${YELLOW}[9/10] Starting services...${NC}"
if docker compose up -d; then
    echo -e "${GREEN}  Services started successfully${NC}"
else
    echo -e "${RED}  ERROR: Failed to start services${NC}"
    exit 1
fi

# Wait for database to be ready
echo ""
echo -e "${YELLOW}[10/10] Waiting for database to be ready...${NC}"
sleep 10

MAX_ATTEMPTS=30
ATTEMPT=0
while [ $ATTEMPT -lt $MAX_ATTEMPTS ]; do
    if docker exec aba-vantage-db pg_isready -U postgres &> /dev/null; then
        echo -e "${GREEN}  Database is ready${NC}"
        break
    fi
    ATTEMPT=$((ATTEMPT + 1))
    echo -e "${YELLOW}  Waiting for database... ($ATTEMPT/$MAX_ATTEMPTS)${NC}"
    sleep 2
done

if [ $ATTEMPT -eq $MAX_ATTEMPTS ]; then
    echo -e "${YELLOW}  WARNING: Database may not be fully ready${NC}"
fi

# Print success message
echo ""
echo -e "${GREEN}========================================"
echo "  Installation Complete!"
echo -e "========================================${NC}"
echo ""
echo -e "${WHITE}  Access your ABA Vantage installation:${NC}"
echo ""
echo -e "${CYAN}  Application:     http://localhost:3001${NC}"
echo -e "${CYAN}  Admin Dashboard: http://localhost:3000${NC}"
echo -e "${CYAN}  API Gateway:     http://localhost:8000${NC}"
echo ""
echo -e "${YELLOW}  Credentials saved to: CREDENTIALS.txt${NC}"
echo ""

if [ "$TUNNEL_TOKEN" != "SKIP_TUNNEL" ]; then
    echo -e "${WHITE}  Next Steps for Mobile Access:${NC}"
    echo "  1. Go to Cloudflare Dashboard -> Your tunnel"
    echo "  2. Add Public Hostname for API: localhost:8000"
    echo "  3. Add Public Hostname for App: localhost:3001"
    echo ""
fi

echo -e "${WHITE}  Useful Commands:${NC}"
echo -e "    ./start.sh  - Start services"
echo -e "    ./stop.sh   - Stop services"
echo -e "    docker compose logs -f  - View logs"
echo ""

cd "$SCRIPT_DIR"
