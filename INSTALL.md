# ABA Vantage Installation Guide

This guide will help you set up ABA Vantage as a self-hosted application on your computer or server.

## Prerequisites

Before you begin, you need to install and set up the following:

### 1. Install Docker Desktop

Docker runs all the backend services (database, authentication, etc.).

1. Download Docker Desktop: https://docker.com/products/docker-desktop
2. Install and **start Docker Desktop**
3. Verify it's running (look for the whale icon in your system tray/menu bar)

**System Requirements:**
- Windows 10/11 (64-bit) with WSL2, or macOS 10.15+, or Linux
- 8GB RAM minimum (16GB recommended)
- 10GB free disk space

### 2. Create Cloudflare Account & Tunnel (Optional - for Mobile Access)

If you want to access ABA Vantage from your phone or other devices, you need a Cloudflare Tunnel.

1. Sign up at https://dash.cloudflare.com/sign-up (FREE)
2. Go to https://one.dash.cloudflare.com
3. Navigate to: **Networks → Tunnels → Create a tunnel**
4. Name it: `aba-vantage`
5. Select **Docker** as the connector type
6. **Copy the tunnel token** (starts with `eyJ...`)

> **Note:** If you skip this step, the app will only be accessible from your computer (localhost).

---

## Installation

### Windows

1. Open PowerShell as Administrator
2. Navigate to the ABA Vantage folder:
   ```powershell
   cd path\to\aba-vantage
   ```
3. Run the installation script:
   ```powershell
   .\install.ps1
   ```
4. When prompted, paste your Cloudflare tunnel token (or press Enter to skip)
5. Wait for installation to complete (~5-10 minutes)

### Mac/Linux

1. Open Terminal
2. Navigate to the ABA Vantage folder:
   ```bash
   cd path/to/aba-vantage
   ```
3. Make the script executable and run it:
   ```bash
   chmod +x install.sh
   ./install.sh
   ```
4. When prompted, paste your Cloudflare tunnel token (or press Enter to skip)
5. Wait for installation to complete (~5-10 minutes)

---

## After Installation

### Configure Public Access (Required for Mobile)

If you provided a Cloudflare tunnel token, you need to configure the public hostnames:

1. Go back to Cloudflare Dashboard → Your tunnel
2. Click the **Public Hostname** tab
3. Add these two hostnames:

   **For API:**
   - Subdomain: `api` (or your choice)
   - Domain: Select your domain
   - Type: HTTP
   - URL: `localhost:8000`

   **For App:**
   - Subdomain: `app` (or your choice)
   - Domain: Select your domain
   - Type: HTTP
   - URL: `localhost:3001`

4. Update the `.env` file in the `docker` folder with your new URLs:
   ```
   API_EXTERNAL_URL=https://api.yourdomain.com
   SITE_URL=https://app.yourdomain.com
   ```

5. Restart the services:
   ```bash
   ./stop.sh  # or .\stop.ps1 on Windows
   ./start.sh # or .\start.ps1 on Windows
   ```

### Access Your App

| Service | Local URL | Description |
|---------|-----------|-------------|
| **Application** | http://localhost:3001 | Main ABA Vantage app |
| **Admin Dashboard** | http://localhost:3000 | Supabase Studio for database management |
| **API Gateway** | http://localhost:8000 | REST API endpoint |

Your credentials are saved in `CREDENTIALS.txt`.

### Install on Phone (PWA)

Once you have mobile access configured:

1. Open your mobile URL (e.g., `https://app.yourdomain.com`) in your browser
2. **iPhone:** Safari → Share button → "Add to Home Screen"
3. **Android:** Chrome → Menu (three dots) → "Install app" or "Add to Home Screen"

The app will appear on your home screen like a native app!

---

## Managing the Application

### Start Services
```bash
# Mac/Linux
./start.sh

# Windows
.\start.ps1
```

### Stop Services
```bash
# Mac/Linux
./stop.sh

# Windows
.\stop.ps1
```

### View Logs
```bash
cd docker
docker compose logs -f
```

### View Specific Service Logs
```bash
cd docker
docker compose logs -f app      # Application logs
docker compose logs -f db       # Database logs
docker compose logs -f auth     # Authentication logs
```

### Restart Services
```bash
cd docker
docker compose restart
```

### Check Service Status
```bash
cd docker
docker compose ps
```

---

## Troubleshooting

### Docker Not Running
**Error:** "Docker is not running"
**Solution:** Start Docker Desktop and wait for it to fully load (whale icon should be stable).

### Port Already in Use
**Error:** "Port 3000 is already in use"
**Solution:** Either stop the other service using that port, or edit `docker/.env` to use different ports.

### Database Connection Failed
**Error:** "Connection refused" or "Database not ready"
**Solution:** Wait a few minutes for the database to fully initialize, then try again.

### Services Won't Start
**Solution:** Check Docker logs for errors:
```bash
cd docker
docker compose logs
```

### Reset Everything
If you need to start fresh:
```bash
cd docker
docker compose down -v  # This deletes all data!
cd ..
./install.sh  # or .\install.ps1 on Windows
```

---

## Backup & Restore

### Backup Database
```bash
cd docker
docker exec aba-vantage-db pg_dump -U postgres postgres > backup.sql
```

### Restore Database
```bash
cd docker
docker exec -i aba-vantage-db psql -U postgres postgres < backup.sql
```

---

## Updating

To update to a new version:

1. Stop the services:
   ```bash
   ./stop.sh
   ```

2. Pull the latest changes (if using Git):
   ```bash
   git pull
   ```

3. Rebuild and restart:
   ```bash
   cd docker
   docker compose build
   docker compose up -d
   ```

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        YOUR PHONE                                │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │              ABA Vantage PWA                             │    │
│  │  ┌─────────────┐    ┌──────────────────────────────┐    │    │
│  │  │ Local-First │────│  IndexedDB (offline data)    │    │    │
│  │  │   Storage   │    └──────────────────────────────┘    │    │
│  │  └──────┬──────┘                                        │    │
│  └─────────┼────────────────────────────────────────────────┘    │
└────────────┼─────────────────────────────────────────────────────┘
             │ HTTPS (via Cloudflare Tunnel)
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                     CLOUDFLARE TUNNEL                            │
│         (Secure connection without port forwarding)              │
└────────────────────────────────┬────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                      YOUR PC (Docker)                            │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                   Supabase Stack                          │   │
│  │  ┌─────────┐  ┌──────────┐  ┌─────────┐  ┌────────────┐  │   │
│  │  │  Kong   │──│ PostgREST│──│ GoTrue  │──│  Realtime  │  │   │
│  │  │ Gateway │  │  (REST)  │  │ (Auth)  │  │ (WebSocket)│  │   │
│  │  └────┬────┘  └────┬─────┘  └────┬────┘  └─────┬──────┘  │   │
│  │       └────────────┴─────────────┴─────────────┘         │   │
│  │                          │                                │   │
│  │                   ┌──────▼──────┐                        │   │
│  │                   │ PostgreSQL  │                        │   │
│  │                   │  Database   │                        │   │
│  │                   └─────────────┘                        │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Support

If you encounter issues:

1. Check the [Troubleshooting](#troubleshooting) section above
2. View the logs: `docker compose logs -f`
3. Check Docker Desktop is running and has sufficient resources

---

## Security Notes

- **CREDENTIALS.txt** contains sensitive passwords - keep it secure!
- The `.env` file should never be committed to version control
- Consider changing default ports if running on a shared server
- Enable `DISABLE_SIGNUP=true` in `.env` for private deployments
