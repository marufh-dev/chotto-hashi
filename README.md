# ছোট্ট হাসি · Chotto Hashi

**Free personalized animated gift links — Bengali-first, English included.**

Chotto Hashi lets anyone create a personal animated gift page for someone they
care about: pick a template, add photos, music, a voice note or text-to-speech,
and a handwritten-style message — then share one link. The recipient opens a
tap-through story, can reply and react, and the sender sees it all in a
dashboard. No payment, accounts optional.

- **Live:** https://chotto-hashi.vercel.app
- **Author:** [MD Maruf Hossain](https://marufh-dev.vercel.app) ·
  GitHub [@marufh-dev](https://github.com/marufh-dev) ·
  Portfolio [marufh-dev.vercel.app](https://marufh-dev.vercel.app)

## Features

- **16 animated gift templates** (birthday, apology, promise, scratch-surprise
  and more), each with its own builder and recipient story flow
- **Personal media:** photo strip, background music, sender-recorded voice
  note, and Bangla/English/Banglish text-to-speech ("শুনো" button)
- **Two-way moments:** recipient replies, reactions, and condition-chip
  responses; sender gets opened / completed / replied / reacted tracking
- **Optional accounts:** dashboard, notifications, gift claiming, and a
  sender–recipient message thread. Guests can send and receive without one
- **Admin moderation:** hidden `/admin` with site settings, template toggles,
  maintenance mode, report queue, user ban/unban, gift revoke/delete
- **Bengali-first UI** with full English routes (`/en/...`), day mode,
  installable PWA, SEO-ready pages (sitemap, robots, Open Graph, JSON-LD)

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router) + React 19 + TypeScript |
| Database | Supabase (PostgreSQL) with Row Level Security |
| Hosting | Vercel (auto-deploy from `main`) |
| Shared core | `packages/core` — template definitions, types, validation |
| Mobile | `apps/mobile` — Expo shell reusing the shared core (early) |
| Tests | Node test runner + tsx (`npm test`) |

## Architecture overview

```
Browser ──► Next.js pages (app/) ──► API routes (app/api/)
                                          │
                                          ▼
                              Supabase Postgres (RLS on,
                              anon denied, service role
                              used server-side only)
```

- All data access goes through server API routes; the browser never uses
  privileged keys.
- Without Supabase env vars the app runs on a local in-memory fallback, so
  every flow works for development and tests. Data resets on restart.
- Template definitions live once in `packages/core`, shared by web + mobile.

More: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) ·
[docs/SECURITY.md](docs/SECURITY.md) · [CHANGELOG.md](CHANGELOG.md)

## Local setup

Requirements: Node.js ≥ 20.

```bash
npm install
cp .env.example .env.local   # fill in your own values, never commit them
npm run dev
```

Verify: `npm run typecheck && npm test && npm run build`

## Environment variables

Placeholders only — see [.env.example](.env.example). Never commit real
values; set them in Vercel project settings for production.

| Variable | Where | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Anon key (RLS protects data) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Privileged DB access from API routes |
| `ADMIN_SECRET` | Server only | Admin fallback auth header |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public | Cloudflare Turnstile (optional) |
| `TURNSTILE_SECRET_KEY` | Server only | Turnstile verification (optional) |
| `RESEND_API_KEY` | Server only | Email sending (optional) |
| `EMAIL_FROM` | Server only | Sender address, verified domain (optional) |
| `NEXT_PUBLIC_SITE_URL` | Public | Production URL for SEO/canonical links |

## Database setup (Supabase)

1. Create a Supabase project (production: South Asia / Mumbai `ap-south-1`).
   Save the database password in a password manager.
2. Run `supabase/migrations/001_init.sql`, then `002_phase2.sql`, in the SQL
   editor. Tables get RLS enabled with no anon policies — only the server
   (service role) can read/write.
3. Put the project URL and keys into your env vars (table above).

Free-tier note: low-activity Supabase projects pause after about a week.

## Deployment (Vercel)

1. Import this repo into Vercel, framework **Next.js**, root = repo root.
2. Add environment variables in Vercel project settings.
3. Every push to `main` auto-deploys. Vercel Hobby is non-commercial; ads or
   paid features need a plan change first.

## Project structure

```
app/            Next.js routes: pages (BN + /en), API routes, SEO files
components/     UI: home, catalog, builder, recipient story, dashboards, admin
lib/            Auth, store (Supabase/in-memory), settings, SEO, Banglish TTS
packages/core/  Shared template definitions, types, validation
apps/mobile/    Expo mobile shell (early, reuses packages/core)
supabase/       SQL migrations (001_init, 002_phase2)
tests/          Node test suites (core, privacy, settings, banglish, tz)
docs/           Architecture and security notes
```

## Security notes

- RLS on all tables, no anon policies; service-role key server-only.
- User passwords scrypt-hashed; sessions are random tokens in an httpOnly
  cookie, only the SHA-256 hash stored.
- Admin: first-run password setup (hash in DB, setup then locks), login
  lockout after repeated failures.
- One-time recovery code (stored hashed) is the only password-reset path.
- Banned accounts/emails cannot register, log in, or create gifts.

Full model: [docs/SECURITY.md](docs/SECURITY.md). Found a vulnerability?
Contact the author privately instead of opening a public issue.

## Limitations / roadmap

- Losing the recovery code means losing account access (by design).
- TTS voice availability varies by device; browser fallback included.
- Mobile app is an early shell, not yet published.
- Roadmap: more templates, published mobile app, richer analytics.

## Contributing

Issues and suggestions welcome. For code changes, open an issue first, keep
secrets out of commits (env vars only), and run
`npm run typecheck && npm test && npm run build` before submitting.

## License

All rights reserved © MD Maruf Hossain. Public for viewing and learning;
reuse of code, brand, copy, or artwork requires the author's written
permission. Contact: [marufh-dev.vercel.app](https://marufh-dev.vercel.app) ·
[@marufh-dev](https://github.com/marufh-dev)
