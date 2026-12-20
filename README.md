# ছোট্ট হাসি · Chotto Hashi

Free personalized animated gift links. Bengali-first, English routes, day mode only.
Original brand, copy and artwork. No payment, no account needed for senders or recipients.

## Stack
- Next.js + TypeScript (React), installable PWA
- Supabase Postgres + RLS (server API uses service role; anon denied)
- Vercel hosting, GitHub private repo, direct push to `main`, auto-deploy
- No GitHub Actions/workflows, no pull requests
- `packages/core`: shared types, 16 template definitions, validation, suggestions
  reused by web now and the Expo shell in `apps/mobile` later

## Run locally
```bash
npm install
npm run dev
```
Without Supabase env vars the site runs on a local in-memory fallback so every
flow works and tests pass. Data resets on restart in that mode.

## Verify
```bash
npm run typecheck
npm test
npm run build
```

## Supabase setup (free)
1. Create project `chotto-hashi` in Supabase dashboard, region South Asia
   (Mumbai) `ap-south-1`. Save the database password in your password manager.
2. Run `supabase/migrations/001_init.sql` in the SQL editor.
3. In Vercel project env vars set:
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (public, RLS protects data)
   - `SUPABASE_SERVICE_ROLE_KEY` (server only, never commit, never share in chat)
   - `ADMIN_SECRET` (long random value, server only)
   - Optional: `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
   - Optional email: `RESEND_API_KEY`, `EMAIL_FROM` (needs verified sending domain)
   - `NEXT_PUBLIC_SITE_URL` = production URL
4. Free limits to know: 2 active projects, low-activity projects pause after
   about a week. Plan a keep-alive or upgrade decision if traffic stays low.

## Deploy (Vercel, free Hobby)
1. Private GitHub repo `marufh-dev/chotto-hashi`, default branch `main`.
2. Import into Vercel, framework Next.js, root directory = repo root.
3. Every push to `main` auto-deploys. No Actions, no PRs.
4. Hobby is non-commercial; ads or paid features need a plan change first.

## Backup
Export Supabase tables (`gifts`, `gift_events`, `reports`) from the dashboard
or `pg_dump` on a schedule you control; test a restore before relying on it.

## Security notes
Unguessable public slugs, hashed manage tokens, server-side validation with
allowlisted fields, same-origin + rate limits on APIs, Turnstile when configured,
security headers, private pages `noindex`, OG tags never contain recipient data,
photo/voice type and size caps, report/revoke/delete flows.
