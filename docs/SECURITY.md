# Security — Chotto Hashi

Author: [MD Maruf Hossain](https://marufh-dev.vercel.app)

## Reporting

Found a vulnerability? Contact the author privately via
[marufh-dev.vercel.app](https://marufh-dev.vercel.app) — please do not open
a public issue with exploit details.

## Model

- **Secrets:** all credentials live in environment variables (Vercel /
  `.env.local`). `.env*` is gitignored except the placeholder
  `.env.example`. The service-role key and `ADMIN_SECRET` are server-only.
- **Database:** Supabase Row Level Security enabled on all tables, no anon
  policies. Only server API routes (service role) read/write data.
- **User auth:** passwords scrypt-hashed. Sessions are random tokens in an
  httpOnly cookie (30 days); only the SHA-256 hash is stored server-side.
- **Recovery:** one-time recovery code shown once at registration, stored
  hashed. Recovering rotates the code and invalidates all sessions. There
  is no email reset path.
- **Admin:** hidden `/admin`. First-run setup stores a scrypt password hash
  in the settings table, then setup locks permanently. Login locks out
  after 5 failures per IP for 15 minutes. `ADMIN_SECRET` header remains as
  an operator fallback.
- **Abuse controls:** report queue with admin dismiss/revoke/ban actions;
  banned accounts/emails cannot register, log in, or create gifts; optional
  Cloudflare Turnstile on sensitive forms.
- **Privacy:** gift content is reachable only via its unguessable link /
  manage token; admin views are privacy-minimized.

## Operator checklist

1. Never commit real env values; rotate any key that ever leaks.
2. Keep Supabase + Vercel accounts behind strong passwords and 2FA.
3. Set the admin password on first `/admin` visit before sharing the URL.
