-- Chotto Hashi phase 2: accounts, sessions, admin, settings, messages,
-- notifications, email bans. Run after 001_init.sql in the Supabase SQL
-- editor. RLS enabled on every new table with NO anon/authenticated
-- policies: all access goes through the server API with the service role.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- users
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null, -- stored lowercased by the API
  password_hash text not null, -- scrypt, salted (lib/auth.ts)
  recovery_hash text not null, -- sha256 of the one-time recovery code
  banned boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists users_email_idx on public.users (email);

-- ------------------------------------------------------------- sessions
-- Only sha256(token) is stored; the raw token lives in the httpOnly cookie.
create table if not exists public.sessions (
  token_hash text primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists sessions_user_idx on public.sessions (user_id);
create index if not exists sessions_expires_idx on public.sessions (expires_at);

create table if not exists public.admin_sessions (
  token_hash text primary key,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists admin_sessions_expires_idx on public.admin_sessions (expires_at);

-- ------------------------------------------------------------- settings
-- Key/value jsonb. Keys: "site" (public site settings), "admin_auth"
-- ({hash} scrypt of the admin password, set on first /admin visit).
create table if not exists public.settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------- email bans
create table if not exists public.email_bans (
  email text primary key, -- lowercased
  reason text not null default '',
  created_at timestamptz not null default now()
);

-- ------------------------------------------------- gifts: account links
alter table public.gifts
  add column if not exists sender_user_id uuid references public.users(id) on delete set null;
alter table public.gifts
  add column if not exists recipient_user_id uuid references public.users(id) on delete set null;
create index if not exists gifts_sender_user_idx on public.gifts (sender_user_id);
create index if not exists gifts_recipient_user_idx on public.gifts (recipient_user_id);
create index if not exists gifts_created_idx on public.gifts (created_at desc);

-- ------------------------------------------------------------- messages
-- Sender/recipient thread on a gift. author_user_id is null when the sender
-- writes via the manage token instead of an account.
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  gift_slug text not null references public.gifts(public_slug) on delete cascade,
  author_user_id uuid references public.users(id) on delete set null,
  role text not null check (role in ('sender', 'recipient')),
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists messages_gift_idx on public.messages (gift_slug, created_at asc);

-- -------------------------------------------------------- notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  kind text not null,
  text text not null,
  gift_slug text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);

-- --------------------------------------------------------------- reports
alter table public.reports add column if not exists note text not null default '';
create index if not exists reports_created_idx on public.reports (created_at desc);
create index if not exists gift_events_gift_idx on public.gift_events (gift_slug, created_at asc);

-- ------------------------------------------------------------------ RLS
alter table public.users enable row level security;
alter table public.sessions enable row level security;
alter table public.admin_sessions enable row level security;
alter table public.settings enable row level security;
alter table public.email_bans enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
-- No anon policies anywhere: server API (service role) is the only reader.

-- ------------------------------------------------------------ TTS cache
-- Public bucket for cached MP3s keyed by sha256(text+locale). The API also
-- creates it on demand via the Storage API if this insert was skipped.
insert into storage.buckets (id, name, public)
values ('tts', 'tts', true)
on conflict (id) do nothing;
