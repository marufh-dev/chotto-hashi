# Architecture — Chotto Hashi

Author: [MD Maruf Hossain](https://marufh-dev.vercel.app) ·
Live: https://chotto-hashi.vercel.app

## Overview

Next.js 15 (App Router) + React 19 + TypeScript, deployed on Vercel.
Supabase PostgreSQL is the production database; an in-memory store mirrors
the same interface for local development and tests.

```
Browser
  │  pages (BN default, /en English), PWA
  ▼
app/ ── page routes ──────────────┐
  └── app/api/ ── route handlers ─┤
                                  ▼
                        lib/store.ts (data layer)
                          ├─ Supabase (service role, server only)
                          └─ in-memory fallback (no env vars)
packages/core ── 16 template definitions, types, validation (web + mobile)
apps/mobile ──── Expo shell reusing packages/core (early)
```

## Key decisions

- **Server-only data access.** RLS is enabled on every table with no anon
  policies. API routes use the service-role key; the browser never holds a
  privileged key.
- **One template source.** `packages/core` defines all 16 templates once;
  catalog, builders, recipient stories, and the mobile shell consume it.
- **Accounts optional.** Guests create/receive gifts via manage tokens;
  accounts add dashboard, notifications, claiming, and message threads.
- **Events drive status.** Opened/completed/replied/reacted/claimed are
  recorded as gift events; dashboard status and notifications derive from
  them.
- **Settings in DB.** Site name, hero copy, announcement, colors, template
  toggles, and maintenance mode live in a settings table, edited via the
  admin panel with safe defaults in code.
- **Bilingual by route.** Bengali at `/`, English at `/en/...`, shared
  components with locale dictionaries.

## Data model (summary)

Migrations: `supabase/migrations/001_init.sql`, `002_phase2.sql`.
Core entities: gifts, gift events, users, sessions, messages, reports,
notifications, settings. See the SQL files for exact schema and RLS setup.

## Deployment

Push to `main` → Vercel builds and deploys production automatically.
Environment variables are configured in Vercel, never committed.
