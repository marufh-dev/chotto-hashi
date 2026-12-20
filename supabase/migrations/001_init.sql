-- Chotto Hashi schema. RLS denies anon/authenticated; server uses service role.
create extension if not exists pgcrypto;
create table if not exists public.gifts (
  id uuid primary key default gen_random_uuid(),
  public_slug text unique not null,
  manage_token_hash text not null,
  template_slug text not null,
  locale text not null default 'bn',
  sender_name text not null,
  recipient_name text not null,
  relationship text not null default 'other',
  message text not null,
  theme text not null default 'sunrise',
  music text not null default 'none',
  photo_data_url text,
  voice_data_url text,
  unlock_at timestamptz,
  creator_email text,
  creator_mobile text,
  config jsonb not null default '{}'::jsonb,
  status text not null default 'active' check (status in ('active','revoked','reported','expired')),
  open_count integer not null default 0,
  no_attempts integer not null default 0,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index if not exists gifts_public_slug_idx on public.gifts (public_slug);
create index if not exists gifts_manage_hash_idx on public.gifts (manage_token_hash);
create table if not exists public.gift_events (
  id uuid primary key default gen_random_uuid(),
  gift_slug text not null references public.gifts(public_slug) on delete cascade,
  type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  gift_slug text not null,
  reason text not null,
  details text not null default '',
  status text not null default 'open',
  created_at timestamptz not null default now()
);
alter table public.gifts enable row level security;
alter table public.gift_events enable row level security;
alter table public.reports enable row level security;
-- No anon policies: all access goes through server API with service role.
