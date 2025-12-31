#!/bin/bash
# ABA Vantage Backend Installation Script (Mac/Linux)
# Run this ONCE to set up everything

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color
BOLD='\033[1m'

PROJECT_DIR="$HOME/aba-vantage-backend"

# Functions
print_step() {
    echo ""
    echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "  ${CYAN}$1${NC}"
    echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

print_success() {
    echo -e "  ${GREEN}✓${NC} $1"
}

print_info() {
    echo -e "  ${YELLOW}→${NC} $1"
}

print_error() {
    echo -e "  ${RED}✗${NC} $1"
}

generate_random() {
    local length=$1
    cat /dev/urandom | LC_ALL=C tr -dc 'a-zA-Z0-9' | fold -w $length | head -n 1
}

# Check for tunnel token argument
if [ -z "$1" ]; then
    echo ""
    echo -e "${RED}Error: Cloudflare tunnel token required${NC}"
    echo ""
    echo "Usage: ./install-backend.sh <CLOUDFLARE_TUNNEL_TOKEN>"
    echo ""
    echo "To get your token:"
    echo "  1. Go to https://one.dash.cloudflare.com"
    echo "  2. Navigate to Networks → Tunnels"
    echo "  3. Create a tunnel named 'aba-vantage'"
    echo "  4. Select Docker as connector type"
    echo "  5. Copy the token (starts with eyJ...)"
    echo ""
    exit 1
fi

CLOUDFLARE_TUNNEL_TOKEN="$1"

# Header
echo ""
echo -e "${CYAN}╔═══════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║                                                       ║${NC}"
echo -e "${CYAN}║           ABA Vantage Backend Installer               ║${NC}"
echo -e "${CYAN}║                                                       ║${NC}"
echo -e "${CYAN}╚═══════════════════════════════════════════════════════╝${NC}"
echo ""

# Check Docker
print_step "Checking Docker..."
if command -v docker &> /dev/null; then
    DOCKER_VERSION=$(docker --version)
    print_success "Docker found: $DOCKER_VERSION"

    if docker info &> /dev/null; then
        print_success "Docker daemon is running"
    else
        print_error "Docker daemon is not running"
        echo ""
        echo -e "  ${YELLOW}Please start Docker Desktop and try again${NC}"
        echo ""
        exit 1
    fi
else
    print_error "Docker is not installed"
    echo ""
    echo -e "  ${YELLOW}Please install Docker Desktop from:${NC}"
    echo -e "  ${CYAN}https://docker.com/products/docker-desktop${NC}"
    echo ""
    exit 1
fi

# Check Git
print_step "Checking Git..."
if command -v git &> /dev/null; then
    GIT_VERSION=$(git --version)
    print_success "Git found: $GIT_VERSION"
else
    print_error "Git is not installed"
    echo ""
    echo -e "  ${YELLOW}Please install Git:${NC}"
    echo -e "  ${CYAN}Mac: brew install git${NC}"
    echo -e "  ${CYAN}Linux: sudo apt install git${NC}"
    echo ""
    exit 1
fi

# Create project directory
print_step "Creating project directory..."
if [ -d "$PROJECT_DIR" ]; then
    print_info "Removing existing directory..."
    rm -rf "$PROJECT_DIR"
fi
mkdir -p "$PROJECT_DIR"
print_success "Created $PROJECT_DIR"

# Clone Supabase Docker setup
print_step "Downloading Supabase Docker configuration..."
cd "$PROJECT_DIR"

git clone --filter=blob:none --no-checkout https://github.com/supabase/supabase temp-supabase 2>/dev/null
cd temp-supabase
git sparse-checkout set --cone docker 2>/dev/null
git checkout 2>/dev/null

print_success "Downloaded Supabase configuration"

# Copy files
cp -r docker/* "$PROJECT_DIR/"
cd "$PROJECT_DIR"
rm -rf temp-supabase

print_success "Configured project files"

# Generate secrets
print_step "Generating secure credentials..."

JWT_SECRET=$(generate_random 64)
ANON_KEY=$(generate_random 40)
SERVICE_KEY=$(generate_random 40)
POSTGRES_PASSWORD=$(generate_random 32)
DASHBOARD_PASSWORD=$(generate_random 16)
SECRET_KEY_BASE=$(generate_random 64)
VAULT_ENC_KEY=$(generate_random 32)

print_success "Generated all credentials"

# Configure .env
print_step "Configuring environment..."
cp .env.example .env

if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    sed -i '' "s/POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$POSTGRES_PASSWORD/" .env
    sed -i '' "s/JWT_SECRET=.*/JWT_SECRET=$JWT_SECRET/" .env
    sed -i '' "s/ANON_KEY=.*/ANON_KEY=$ANON_KEY/" .env
    sed -i '' "s/SERVICE_ROLE_KEY=.*/SERVICE_ROLE_KEY=$SERVICE_KEY/" .env
    sed -i '' "s/DASHBOARD_PASSWORD=.*/DASHBOARD_PASSWORD=$DASHBOARD_PASSWORD/" .env
    sed -i '' "s/SECRET_KEY_BASE=.*/SECRET_KEY_BASE=$SECRET_KEY_BASE/" .env
    sed -i '' "s/VAULT_ENC_KEY=.*/VAULT_ENC_KEY=$VAULT_ENC_KEY/" .env
else
    # Linux
    sed -i "s/POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$POSTGRES_PASSWORD/" .env
    sed -i "s/JWT_SECRET=.*/JWT_SECRET=$JWT_SECRET/" .env
    sed -i "s/ANON_KEY=.*/ANON_KEY=$ANON_KEY/" .env
    sed -i "s/SERVICE_ROLE_KEY=.*/SERVICE_ROLE_KEY=$SERVICE_KEY/" .env
    sed -i "s/DASHBOARD_PASSWORD=.*/DASHBOARD_PASSWORD=$DASHBOARD_PASSWORD/" .env
    sed -i "s/SECRET_KEY_BASE=.*/SECRET_KEY_BASE=$SECRET_KEY_BASE/" .env
    sed -i "s/VAULT_ENC_KEY=.*/VAULT_ENC_KEY=$VAULT_ENC_KEY/" .env
fi

print_success "Configured environment variables"

# Add Cloudflare Tunnel
print_step "Adding Cloudflare Tunnel..."
cat >> docker-compose.yml << EOF

  # Cloudflare Tunnel for secure external access
  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: supabase-tunnel
    restart: unless-stopped
    command: tunnel --no-autoupdate run --token $CLOUDFLARE_TUNNEL_TOKEN
    network_mode: host
EOF

print_success "Added Cloudflare tunnel to docker-compose"

# Pull Docker images
print_step "Pulling Docker images (this may take 5-10 minutes)..."
print_info "Please wait..."

docker compose pull

print_success "All images pulled successfully"

# Start containers
print_step "Starting Supabase containers..."
docker compose up -d
sleep 10
print_success "Containers started"

# Save credentials
print_step "Saving credentials..."
cat > "$PROJECT_DIR/CREDENTIALS.txt" << EOF
ABA Vantage Backend Credentials
================================
Generated: $(date)

Supabase Studio: http://localhost:3000
Dashboard Password: $DASHBOARD_PASSWORD

API URL: http://localhost:8000
Anon Key: $ANON_KEY
Service Key: $SERVICE_KEY (KEEP SECRET!)

Postgres Password: $POSTGRES_PASSWORD
JWT Secret: $JWT_SECRET

IMPORTANT: Keep this file secure!
EOF

chmod 600 "$PROJECT_DIR/CREDENTIALS.txt"
print_success "Credentials saved to CREDENTIALS.txt"

# Done!
echo ""
echo -e "${GREEN}╔═══════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                                                       ║${NC}"
echo -e "${GREEN}║          ✓ Installation Complete!                     ║${NC}"
echo -e "${GREEN}║                                                       ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "  ${YELLOW}Next steps:${NC}"
echo ""
echo -e "  1. Go to Cloudflare Dashboard → Networks → Tunnels"
echo -e "  2. Click your tunnel → Public Hostname tab"
echo -e "  3. Add hostname:"
echo -e "     ${CYAN}• Subdomain: api${NC}"
echo -e "     ${CYAN}• Type: HTTP${NC}"
echo -e "     ${CYAN}• URL: localhost:8000${NC}"
echo ""
echo -e "  ${YELLOW}Your URLs:${NC}"
echo -e "  • Local Dashboard:  ${CYAN}http://localhost:3001${NC}"
echo -e "  • Supabase Studio:  ${CYAN}http://localhost:3000${NC}"
echo -e "  • API (local):      ${CYAN}http://localhost:8000${NC}"
echo ""
echo -e "  Credentials: $PROJECT_DIR/CREDENTIALS.txt"
echo ""
