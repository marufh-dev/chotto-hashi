# ছোট্ট হাসি · Chotto Hashi

Free personalized animated gift links. Bengali-first, English routes, day mode only.
Original brand, copy and artwork. No payment. Accounts are optional: guests can
still send and receive; an account adds a dashboard, notifications and chat.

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
2. Run `supabase/migrations/001_init.sql`, then `002_phase2.sql`, in the SQL editor.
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

## Phase 2: accounts, dashboard, admin, settings, TTS

- **Accounts (optional):** `POST /api/auth/register|login|logout|recover`,
  `GET /api/auth/me`. Passwords are scrypt-hashed; sessions are random tokens
  in an httpOnly `ch_session` cookie (30 days), only the sha256 is stored.
  Registration returns a one-time **recovery code** (shown once, stored
  hashed) — that is the only password-reset path, there is no reset email.
  Recovering rotates the code and kills all sessions. Banned accounts/emails
  cannot register, log in, or create gifts.
- **Dashboard:** `GET /api/dashboard` (sent / received / notifications,
  statuses derived from gift events), `POST {action:"mark-read"}`.
  Recipients claim a gift into their account
  (`POST /api/gifts/[slug]/claim`), which unlocks the sender/recipient
  message thread (`GET|POST /api/gifts/[slug]/messages`; the sender can also
  write with the `x-manage-token` header). Opened/completed/replied/reacted/
  condition/claimed events notify the sender's account.
- **Admin first-run setup:** visit `/admin` before anyone else. With no admin
  password stored, the API reports `setupNeeded` and the first
  `POST /api/admin {action:"setup",password}` (min 10 chars) stores its
  scrypt hash in the `settings` table under key `admin_auth` and logs you in
  (`ch_admin` cookie, 7 days). Setup then locks permanently
  (`409 setup_locked`). Login locks out after 5 failures per IP for 15
  minutes. The old `x-admin-secret` header (`ADMIN_SECRET` env) still works
  as a fallback. **If the admin password is lost:** delete the `admin_auth`
  row from the `settings` table in Supabase (or use `ADMIN_SECRET`), then run
  setup again. Admin actions cover site settings, template toggles,
  maintenance mode, user ban/unban, deleting a user's gifts, gift
  revoke/delete, and report dismiss/revoke/ban/note.
- **Site settings:** `GET /api/settings` is public (site name, hero copy,
  announcement, contact email, footer, colors, maintenance, disabled
  templates; defaults match the shipped site). Edited only via the admin
  API; the admin password hash is under a different key and never returned.
  Maintenance mode blocks gift creation with `503` (admin exempt).
- **TTS:** `POST /api/tts {text, locale}` (or `GET ?text=&locale=` for an
  `<audio>` src) returns `audio/mpeg` Bangla/English speech. Disclosure: the
  upstream is Google Translate's **unofficial** `translate_tts` endpoint
  (`client=tw-ob`) — free and keyless, but undocumented; it can rate-limit or
  break without notice, in which case the API returns `502 tts_failed` and
  the frontend falls back to the browser's built-in speechSynthesis. Text is
  capped at 1200 chars, chunked under 180 chars on sentence boundaries, rate
  limited to 30/min/IP, and cached by `sha256(text+locale)` in memory plus
  the public Supabase Storage bucket `tts` when Supabase is configured.
- **Migration:** run `supabase/migrations/002_phase2.sql` before deploying
  phase 2 (users, sessions, admin_sessions, messages, notifications,
  settings, email_bans, gift account columns, report notes, `tts` bucket;
  RLS on, no anon policies). Without Supabase env everything above runs on
  the in-memory fallback for local testing.

## Backup
Export Supabase tables (`gifts`, `gift_events`, `reports`, `users`,
`sessions`, `messages`, `notifications`, `settings`, `email_bans`) from the
dashboard or `pg_dump` on a schedule you control; test a restore before
relying on it.

## Security notes
Unguessable public slugs, hashed manage tokens, server-side validation with
allowlisted fields, same-origin + rate limits on APIs, Turnstile when configured,
security headers, private pages `noindex`, OG tags never contain recipient data,
photo/voice type and size caps, report/revoke/delete flows. Phase 2 adds
scrypt password hashes, hashed session tokens, one-time recovery codes,
admin login lockout, and ban enforcement on register/login/gift-create.
Public gift responses never include creator email/mobile or account ids.
