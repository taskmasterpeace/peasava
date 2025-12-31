# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ABA Vantage is a clinical ABA (Applied Behavior Analysis) management platform built for BCBAs and RBTs to track client progress, manage sessions, and collaborate on treatment plans. It supports both offline-first local storage and Supabase backend modes.

## Commands

```bash
# Development
pnpm dev              # Start development server (Next.js)
pnpm build            # Production build
pnpm lint             # Run ESLint
pnpm start            # Start production server

# Testing
pnpm test             # Run tests in watch mode (Vitest)
pnpm test:run         # Run tests once
pnpm test:coverage    # Run tests with coverage report
pnpm test:e2e         # Run Playwright E2E tests
pnpm test:e2e:ui      # Run Playwright with UI
pnpm test:all         # Run all tests (unit + E2E)
```

## Architecture

### Tech Stack
- **Framework**: Next.js 16 with App Router (React 19)
- **Styling**: Tailwind CSS v4 with shadcn/ui components (new-york style)
- **State**: React Context (`DataProvider` in `lib/data-context.tsx`)
- **Auth**: Supabase Auth with `AuthProvider` in `lib/auth-context.tsx`
- **Icons**: Lucide React
- **Charts**: Recharts
- **Testing**: Vitest (unit/component) + Playwright (E2E)
- **PWA**: Serwist service worker for offline support
- **Offline Sync**: PowerSync for local-first data sync

### Data Modes

The app supports two data modes controlled by `DATA_SOURCE` in `lib/config.ts`:

1. **Mock Mode** (default): Uses localStorage with synthetic data
   - Set `NEXT_PUBLIC_USE_MOCK_DATA=true`
   - Data persisted via `lib/storage.ts`
   - Synthetic data generated via `lib/synthetic-data.ts`

2. **Supabase Mode**: Uses Supabase backend
   - Set `NEXT_PUBLIC_USE_MOCK_DATA=false`
   - Requires Supabase URL and anon key in `.env.local`
   - Data service layer in `lib/services/data-service.ts`
   - Optional PowerSync for offline-first sync

### Data Flow

All application state flows through `DataProvider` which wraps the app in `app/layout.tsx`. The context manages:
- Clients with archetypes: `mastery`, `stalled`, `variance`
- Behavior targets across 4 domains: communication, behavior, social, adaptive
- Sessions with target data points and crisis events
- Alerts (auto-generated based on client progress patterns)
- Staff members with roles (BCBA, RBT, Admin)
- Clinical messages with threading and read status
- Calendar events with scheduling

### Key Directories

```
app/
├── page.tsx              # Dashboard
├── clients/              # Client list and detail views
├── session/              # Session data collection runner
├── schedule/             # Calendar with week/month/agenda views
├── reports/              # AI-assisted report writer
├── staff/                # Staff management
├── settings/             # App settings, data management
├── login/                # Authentication
├── signup/               # User registration
├── forgot-password/      # Password reset
└── offline/              # PWA offline fallback page

components/
├── ui/                   # shadcn/ui primitives
├── dashboard/            # Dashboard widgets (sidebar, alerts, progress graph)
├── layouts/              # AppShell (main layout), MobileNav
├── clients/              # Client detail view, new client wizard
├── session/              # Crisis mode overlay
└── clinical/             # Communication log

lib/
├── types.ts              # Core TypeScript interfaces
├── config.ts             # App configuration and feature flags
├── storage.ts            # localStorage persistence layer
├── synthetic-data.ts     # Mock data generator
├── data-context.tsx      # Main state management
├── auth-context.tsx      # Authentication state
├── supabase/             # Supabase client, hooks, middleware
├── powersync/            # Offline-first sync (schema, hooks, mutations)
└── services/             # Data service abstraction layer

e2e/                      # Playwright E2E tests
```

### Layout Structure

`AppShell` provides the 3-column layout:
1. Left sidebar (desktop only) - navigation
2. Center stage - main content
3. Right rail (desktop only) - AI assistant panel

Mobile uses bottom navigation via `MobileNav`.

### Authentication

Authentication is handled by `AuthProvider` wrapping the app:
- Supabase Auth for real backend mode
- Mock auth for demo mode (any email/password works)
- Route protection via Next.js middleware (`middleware.ts`)
- Public routes: `/login`, `/signup`, `/forgot-password`, `/offline`

### Session Runner Features

The session page (`app/session/page.tsx`) includes:
- Real-time data collection for frequency, duration, percentage targets
- Crisis mode overlay for behavioral incidents
- Per-target notes with timestamps
- Undo history (last 10 actions per target)
- Auto-save draft every 30 seconds
- Session recovery on page reload
- Time warnings at 45, 60, 90 minutes

### PWA Support

The app is a Progressive Web App:
- `public/manifest.json` - App manifest
- `app/sw.ts` - Service worker (Serwist)
- `app/offline/page.tsx` - Offline fallback
- Installable on mobile and desktop

### Path Aliases

`@/*` maps to project root (configured in `tsconfig.json`)

### Domain Types

Core entities in `lib/types.ts`:
- `Client` - includes archetype for progress pattern classification
- `BehaviorTarget` - goals with measurement types (frequency, duration, percentage, interval)
- `SessionData` - session records with target data points
- `CrisisEvent` - behavioral incident tracking
- `ClinicalMessage` - team communication with threading
- `CalendarEvent` - scheduling with recurrence support
- `Domain` - categorization (communication, behavior, social, adaptive)

### Environment Variables

Copy `.env.local.example` to `.env.local` and configure:

```bash
# Required for Supabase mode
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# Optional
NEXT_PUBLIC_USE_MOCK_DATA=true    # Set false for Supabase mode
NEXT_PUBLIC_POWERSYNC_URL=        # For offline-first sync
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Testing

Test files are located in:
- `lib/__tests__/` - Unit tests for storage, data-context, synthetic-data
- `components/__tests__/` - Component tests for UI primitives
- `e2e/` - Playwright E2E tests for user flows

Run tests:
```bash
pnpm test:run           # All unit/component tests
pnpm test:e2e           # E2E tests (requires dev server)
```
